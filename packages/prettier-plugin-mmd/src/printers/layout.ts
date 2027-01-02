import type { Comment, DiagramType, Node, Range, Token } from "@mmd-toolkit/ast"
import { traverseNodes, visitorKeys } from "@mmd-toolkit/parser"
import type { Doc } from "prettier"
import { keepsSeparatorGap } from "./atoms.ts"
import type { Atom, AtomLayout, BlankLineLimit, GapRule } from "./atoms.ts"
import {
  includesLineSeparator,
  isAfterKeptLineSeparator,
  keepsEndWhitespace,
  readGapElement,
} from "./gap.ts"
import { printAsWritten } from "./lines.ts"
import { findErTildeBreaks, separatorEndsTildeWord } from "./er-kept-lines.ts"
import { findTimelineHeaderLineStatements } from "./timeline-header-line.ts"
import {
  keepsLineTogether,
  findDescriptionBlockBraces,
  findDescriptionBlockAt,
  findLinesEndedBySemicolon,
  findSemicolonLines,
  isDroppedSemicolon,
  isInsideStyleRuleStretch,
  findBreaksBesideTrivia,
  joiningChangesIgnoredSemicolon,
  joinsDescriptionIntoDirectionLine,
  lineEndOf,
  lineStartOf,
  semicolonRulesOf,
  nodesAt,
  semicolonSegmentEnd,
  spansLines,
  findLineBreakCandidates,
  findLineFeedAfterDirective,
  findKeptBreaks,
  gapKeepsLineBreak,
  editsChangeIgnoredSemicolons,
  findLinesWithOwnSemicolons,
  printsClosingOnOwnLine,
  findBreaksBelowHeader,
  statementBreaksOf,
  holdsOwnSemicolonIn,
  holdsIgnoredSemicolon,
  holdsJoiningRegion,
  isIgnoredByLineRule,
  partsFromStatementsBefore,
} from "./kept-lines.ts"
import { appendItems } from "./collections.ts"
import { isHeldByColonForm } from "./accessibility-form.ts"
import { holdsKeptMemberText } from "./member-descriptions.ts"
import type { Source, Trivia } from "./source.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  commentWithoutDirectives,
  findDirectiveRangeEndingAt,
  findDirectiveStartingAt,
  isCommentLine,
  isInlineWhitespace,
  isLineSeparator,
  findCoveringRange,
  findDirectiveRangeAt,
  findDirectiveRangesBetween,
  findFirstIndex,
  findStructuralToken,
  findTokenEndingBefore,
  findTokenStartingAt,
  findTokensBetween,
  findTriviaAt,
  isWordCharacter,
  findTriviaBetween,
  isBracketPadding,
  isLineEndBlank,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  skipRemoved,
  textRead,
  indexOutsideDirectives,
} from "./source.ts"

/**
 * The nodes below a statement whose text is a value, of one of
 * `valueTypes`: each is printed as written.
 */
export function collectValueNodes(
  statement: Node,
  valueTypes: ReadonlySet<Node["type"]>,
): Node[] {
  const values: Node[] = []
  walk(statement, (node) => {
    if (valueTypes.has(node.type)) values.push(node)
  })
  return values
}

/** The children of a node, in the order of its visitor keys. */
export function childrenOf(node: Node): Node[] {
  return visitorKeys[node.type].flatMap((key) => {
    const value = (node as unknown as Record<string, unknown>)[key]
    return (Array.isArray(value) ? value : [value]).filter(
      (child) => child !== null && child !== undefined,
    ) as Node[]
  })
}

/**
 * Calls `visit` for every node below `node`, not for `node` itself, in the
 * order of the parser's `visitorKeys`. Value nodes have no child fields.
 */
export function walk(node: Node, visit: (node: Node) => void): void {
  traverseNodes(node, {
    enterNode(child, parent) {
      if (parent !== null) visit(child)
    },
    leaveNode() {
      // The caller visits descendants on the way down only.
    },
  })
}

/**
 * The atoms in `[start, end)`: the kept stretches, the value nodes outside
 * them, and the structural tokens outside both, in source order. The other
 * tokens outside them, the `;` tokens, separate statements or are items of
 * the gaps (see `isStructural` and gap.ts).
 */
export function collectAtoms(
  source: Source,
  start: number,
  end: number,
  values: readonly Node[],
  kept: readonly Atom[],
): Atom[] {
  const covered: Atom[] = [...kept]
  for (const value of values) {
    if (kept.some((stretch) => overlapsPartly(stretch, value.range))) {
      throw new Error(
        `prettier-plugin-mmd: a kept stretch cuts the ${value.type} at offset ${value.range[0]}`,
      )
    }
    if (!kept.some((stretch) => contains(stretch, value.range))) {
      covered.push({ start: value.range[0], end: value.range[1] })
    }
  }
  const atoms = [...covered]
  covered.sort((a, b) => a.start - b.start)
  let nextCovered = 0
  let coveredEnd = -Infinity
  // Tokens and covered ranges advance in source order, so each value or kept
  // stretch is visited once instead of being tested against every token.
  for (const token of findTokensBetween(source, start, end)) {
    while (
      nextCovered < covered.length &&
      covered[nextCovered].start < token.range[1]
    ) {
      coveredEnd = Math.max(coveredEnd, covered[nextCovered].end)
      nextCovered++
    }
    if (
      isStructural(source, token) &&
      // A common literal can own exterior padding beyond its printed range.
      // Such a token already contributes its printed part through the value.
      token.range[0] >= coveredEnd
    ) {
      atoms.push(toAtom(token))
    }
  }
  return atoms.sort((a, b) => a.start - b.start)
}

/**
 * Whether a stretch and a range share text without one containing the
 * other: the shared text would be printed twice.
 */
function overlapsPartly(stretch: Atom, range: Range): boolean {
  const shares = stretch.start < range[1] && range[0] < stretch.end
  return (
    shares &&
    !contains(stretch, range) &&
    !(range[0] <= stretch.start && stretch.end <= range[1])
  )
}

/** Whether `outer` contains the range. */
function contains(outer: Atom, range: Range): boolean {
  return outer.start <= range[0] && range[1] <= outer.end
}

/** The atom of a token. */
function toAtom(token: Token): Atom {
  return { start: token.range[0], end: token.range[1] }
}

/**
 * Whether the text of a statement from `start` to `end` lies on several
 * lines and cannot be joined into one: it holds a comment or a directive, or
 * joining its lines could change which `;` the line rule ignores
 * (`joiningChangesIgnoredSemicolon`), or its last line is one that a `;`
 * decides the end of (see `findLinesEndedBySemicolon`). Where the lexer reads
 * the line breaks inside a statement as whitespace, a printer joins the lines
 * of the statement; a comment would then take the rest of the line, and a `;`
 * could come to a line that matches the line rule (common.md, `style` and
 * `classDef` lines) while it did not on its own line, so the rule would ignore
 * it and the text would change: `classDef`, a line break, and `c fill:#f00;`
 * has the entity `#f00;` in its style, and `classDef c fill:#f00;` has the
 * style `fill:#f00`. The same holds when the `;` is in another statement on
 * the last line of the statement: the joined line takes the text before the
 * `;` from the first line, and the rule reads the text of the whole line.
 * `"style:#q" - satisfies`, a line break, and `-> "b" e - satisfies -> f;g`
 * has the target `f;g`, and the joined line has the target `fg`. Such a
 * statement is kept as written (docs/sequence.md and docs/class.md,
 * Multi-line statements). A statement with a `;` whose lines can be joined
 * without that change is joined as any other. This is the one decision about
 * joining lines that every layout takes. A caller that keeps line breaks
 * between its structural tokens can ignore trivia in this check; the
 * protections of the line rule still apply.
 */
export function spansLinesThatCannotJoin(
  source: Source,
  start: number,
  end: number,
  options: {
    readonly ignoresTrivia?: boolean
    // The offsets before which the printer prints a space that it adds.
    readonly spaced?: ReadonlySet<number>
  } = {},
): boolean {
  if (!spansLines(source, start, end)) return false
  if (
    !options.ignoresTrivia &&
    findTriviaBetween(source, start, end).length > 0
  ) {
    return true
  }
  return (
    findLinesEndedBySemicolon(source).has(lineStartOf(source, end - 1)) ||
    joiningChangesIgnoredSemicolon(source, start, end, options.spaced)
  )
}

/** A layout of one atom, the text from `start` to `end` as written. */
export function keptAsWritten(start: number, end: number): AtomLayout {
  return {
    atoms: [{ start, end }],
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * The printed line that completes a block header aligns with its statement,
 * so the body remains one level deeper. A value spanning that line stays whole
 * (docs/state.md, Composite states; docs/requirement.md, Bodies). Where the
 * layout joins the line break before a line, the two are one printed line.
 */
export function alignBlockOpeningLine(
  source: Source,
  layout: AtomLayout,
  opening: number,
): AtomLayout {
  let start = lineStartOf(source, opening)
  const kept =
    layout.lineBreaks === "joined" && layout.atoms.length > 0
      ? findKeptBreaks(
          source,
          layout.atoms[0].start,
          layout.atoms.at(-1)!.end,
          layout.printsColonsSpaced,
          layout.statementEndingGapsBefore,
        )
      : undefined
  for (let index = layout.atoms.length - 1; index > 0; index--) {
    const previous = layout.atoms[index - 1]
    const next = layout.atoms[index]
    // Only the first atom of the printed line may be joined to one before it.
    if (previous.start >= start || next.start < start) continue
    const joins =
      kept === undefined
        ? layout.joinedBefore?.has(next.start) === true
        : !gapKeepsLineBreak(
            source,
            kept,
            previous.end,
            next.start,
            layout.statementEndingGapsBefore,
          )
    if (!joins) break
    start = lineStartOf(source, previous.start)
  }
  if (layout.atoms.some((atom) => atom.start < start && start < atom.end))
    return layout
  const first = layout.atoms.find(
    (atom) => start <= atom.start && atom.start <= opening,
  )
  return first === undefined
    ? layout
    : { ...layout, outdented: new Set([...layout.outdented, first.start]) }
}

/**
 * Keeps each first gap-line tail, including complete trivia, with the atom
 * before a line break that stays, so that the tail is printed as written up to
 * its last spaces and tabs, which are printed as `space` (diagrams/
 * requirement.md, Whitespace; docs/class.md, docs/requirement.md, and
 * docs/xychart.md, Multi-line statements). Later lines use ordinary
 * continuation columns. `keepsBreak` says, for the gap from `from` to `to`,
 * whether its line break stays: a layout that joins the other line breaks
 * leaves the atoms before them whole. Where `space` is undefined, the tail is
 * kept whole, as a grammar that reads the run needs, and so is that of an atom
 * for which `trims` does not hold.
 */
export function keepFirstGapLineTails(
  source: Source,
  atoms: readonly Atom[],
  keepsBreak: (from: number, to: number) => boolean = () => true,
  space?: "" | " ",
  trims: (atom: Atom) => boolean = () => true,
): Atom[] {
  return atoms.map((atom, index) => {
    const next = atoms[index + 1]
    if (next === undefined) return atom
    for (let end = atom.end; end < next.start;) {
      const part = readGapElement(source, end)
      if (part.element.kind === "lineTerminator") {
        if (!keepsBreak(atom.end, next.start)) return atom
        let from = end
        while (from > atom.end && isSpaceOrTab(source.text[from - 1])) from--
        const trimmed = space !== undefined && from < end && trims(atom)
        // A doc of its own holds nothing past the atom, so the tail follows it.
        const tailed = [
          atom.doc === undefined
            ? { ...atom, end }
            : {
                ...atom,
                end,
                doc: [
                  atom.doc,
                  trimmed
                    ? [printAsWritten(source, atom.end, from), space]
                    : printAsWritten(source, atom.end, end),
                ],
              },
        ]
        if (trimmed)
          replaceInAtoms(source, tailed, [
            { range: [from, end], replacement: space },
          ])
        return tailed[0]
      }
      end = part.end
    }
    return atom
  })
}

/**
 * Where a layout ends: the end of its last atom. The statements of the body
 * start after the header, which holds more than the keyword where the header
 * has a direction or an orientation.
 */
export function findLayoutEnd(layout: AtomLayout): number {
  const last = layout.atoms.at(-1)
  if (last === undefined) {
    throw new Error("prettier-plugin-mmd: a header layout without atoms")
  }
  return last.end
}

/** The layout of the line of a header that is a keyword alone. */
export function layoutKeywordHeader(
  source: Source,
  keyword: Token,
): AtomLayout {
  return {
    atoms: collectAtoms(source, keyword.range[0], keyword.range[1], [], []),
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * The layout of an `accDescr {}` block without text, which changes nothing: a
 * statement of its own, or an item of the body of a block. Without
 * `formatsTriviaLines` it is joined on one line, for a block that can be. With
 * it, the line breaks stay, and the tokens and trivia take the caller's
 * statement and continuation indentation.
 */
export function layoutEmptyDescriptionBlock(
  source: Source,
  start: number,
  end: number,
  formatsTriviaLines: boolean,
  opening?: number,
): AtomLayout {
  return {
    atoms: collectAtoms(source, start, end, [], []).filter(
      (atom) => source.text.slice(atom.start, atom.end).trim() !== "",
    ),
    rules: descriptionBraceRules(source, start, opening),
    outdented: new Set(),
    lineBreaks: formatsTriviaLines ? "kept" : "joined",
  }
}

/**
 * A closed empty block without trivia prints `{}`: no text needs surrounding
 * whitespace. Every diagram follows the same Db-equal form. Null leaves
 * each caller's previous trivia or nonjoining layout in charge (their rules
 * documents, Accessibility lines or Multi-line values).
 * A non-null layout ends with two atoms: the opening `{` and closing `}`,
 * whose ranges are exactly those of the brace tokens. Their intervening gap
 * is the compacted interior, also used by state-kept-lines.ts.
 */
export function layoutCompactEmptyDescriptionBlock(
  source: Source,
  start: number,
  end: number,
  opening?: number,
): AtomLayout | null {
  if (
    findTriviaBetween(source, start, end).length > 0 ||
    spansLinesThatCannotJoin(source, start, end)
  )
    return null
  const closing = expectToken(
    findTokenEndingBefore(source, end),
    "the closing empty description brace",
  )
  expectValue(closing, "}")
  const layout = layoutEmptyDescriptionBlock(source, start, end, false, opening)
  // In an ER and a requirement diagram, a separator of the gap between the
  // braces stays where a space, or nothing, in its place would make a direction
  // line of the printed line (docs/sequence.md, Line separators). In a state
  // diagram it stays so where the block follows text on a line that a `;`
  // keeps together: the direction line would take that text. In an ER diagram
  // it also stays where it ends a `~` word (docs/er.md, Line separators).
  const [openingBrace, closingBrace] = layout.atoms.slice(-2)
  if (
    keepsSeparatorBetweenBraces(
      source,
      start,
      openingBrace.end,
      closingBrace.start,
    )
  )
    return null
  return {
    ...layout,
    rules: new Map([...layout.rules, [closing.range[0], "none"]]),
    joinedBefore: new Set([closing.range[0]]),
  }
}

/**
 * Whether what stands between the braces of a description block without text,
 * from `from` to `to`, stays as written for what it holds in an ER diagram, or
 * for what a space, or nothing, in place of a U+2028 or U+2029 would make of the
 * printed line.
 */
function keepsSeparatorBetweenBraces(
  source: Source,
  start: number,
  from: number,
  to: number,
): boolean {
  if (findErTildeBreaks(source, from, to).length > 0) return true
  if (!includesLineSeparator(source.text.slice(from, to))) return false
  // Without a separator, the line rule reads what stands before it and after it
  // as one line, and can come to ignore another `;` of that line.
  if (
    editsChangeIgnoredSemicolons(
      source,
      lineStartOf(source, from),
      findSeparatorRemovals(source, from, to),
    )
  )
    return true
  const type = source.root.body.type
  return (
    separatorEndsTildeWord(source, from, to) ||
    ((type === "ErDiagram" ||
      type === "RequirementDiagram" ||
      (type === "StateDiagram" && followsTextOnSemicolonLine(source, start))) &&
      joinsDescriptionIntoDirectionLine(source, from, to))
  )
}

/**
 * The edits that take out each U+2028 and U+2029 from `from` to `to` that no
 * directive holds.
 */
function findSeparatorRemovals(
  source: Source,
  from: number,
  to: number,
): TextEdit[] {
  const directives = findDirectiveRangesBetween(source, from, to)
  const removals: TextEdit[] = []
  for (let offset = from; offset < to; offset++) {
    if (
      isLineSeparator(source.text[offset]) &&
      !directives.some(([start, end]) => start <= offset && offset < end)
    )
      removals.push({ range: [offset, offset + 1], replacement: "" })
  }
  return removals
}

/** Whether text stands before `offset` on a line that holds a `;`. */
function followsTextOnSemicolonLine(source: Source, offset: number): boolean {
  const line = lineStartOf(source, offset)
  return (
    textRead(source, line, offset).trim() !== "" &&
    findLinesWithOwnSemicolons(source).has(line)
  )
}

/**
 * Tries the compact layout of a closed empty description, otherwise builds
 * its original layout. Keeping the fallback lazy preserves the caller's
 * trivia and continuation layout without building it for a compact block.
 */
export function layoutCompactEmptyDescriptionBlockWithFallback(
  source: Source,
  start: number,
  end: number,
  originalLayout: () => AtomLayout,
  opening?: number,
): AtomLayout {
  return (
    layoutCompactEmptyDescriptionBlock(source, start, end, opening) ??
    originalLayout()
  )
}

/** A statement that holds an `accDescr { ... }` block. */
export type DescriptionBlockStatement = Node & {
  readonly value: Node | null
  readonly closed?: boolean
}

export interface DescriptionBlockOptions {
  /**
   * The lines of text keep their columns: the box reading of treeview, where
   * an indented plain line is an error.
   */
  readonly keepsColumns?: boolean
  readonly keepsTrailingTrivia?: boolean
  /** Common converters trim literal edges even when the AST owns them. */
  readonly trimValueEdges?: boolean
  /** Authored opener after structural forms that the caller replaces. */
  readonly opening?: number
  /** Where the text ends where the tree stops its range before that. */
  readonly textEnd?: number
}

/**
 * The layout of an `accDescr { ... }` statement: its text stands one level
 * inside the statement and its `}` stands at the statement's level (the
 * rules document of the diagram type, Accessibility statements). A closed block
 * without text prints `{}` unless trivia requires its existing layout. The
 * text is a value of `valueTypes`. The block is closed unless the statement
 * says that it is not, as in an XY chart, where a block that is not closed
 * runs to the end of the text and is printed without a `}`.
 */
export function layoutDescriptionBlock(
  source: Source,
  statement: DescriptionBlockStatement,
  end: number,
  valueTypes: ReadonlySet<Node["type"]>,
  options: DescriptionBlockOptions = {},
): AtomLayout {
  const start = statement.range[0]
  let valueRange = statement.value?.range ?? null
  if (options.textEnd !== undefined && valueRange !== null)
    valueRange = [valueRange[0], Math.max(valueRange[1], options.textEnd)]
  if (options.trimValueEdges && valueRange !== null) {
    let [from, to] = valueRange
    while (from < to && source.text[from].trim() === "") from++
    while (to > from && source.text[to - 1].trim() === "") to--
    const trivia = findTriviaBetween(source, ...valueRange)
    let hasText = false
    for (
      let offset = skipRemoved(source, from);
      offset < to;
      offset = skipRemoved(source, offset + 1)
    ) {
      const item = trivia.find(
        (entry) => entry.range[0] <= offset && offset < entry.range[1],
      )
      if (item !== undefined) offset = item.range[1] - 1
      else if (source.text[offset].trim() !== "") hasText = true
    }
    for (const item of trivia) {
      from = Math.min(from, item.range[0])
      to = Math.max(to, item.range[1])
    }
    valueRange = hasText ? [from, to] : null
  }
  const block = {
    range: statement.range,
    value: statement.value,
    closed: statement.closed ?? true,
    ...(options.opening === undefined ? {} : { opening: options.opening }),
  }
  let layout: AtomLayout
  if (valueRange === null) {
    /** Keeps the existing empty-block trivia and continuation layout. */
    function originalLayout(): AtomLayout {
      return layoutEmptyDescriptionBlock(
        source,
        start,
        end,
        true,
        options.opening,
      )
    }

    layout =
      statement.closed !== false
        ? layoutCompactEmptyDescriptionBlockWithFallback(
            source,
            start,
            end,
            originalLayout,
            options.opening,
          )
        : originalLayout()
  } else {
    const closing = findAccDescrBlockClosing(source, block)
    layout = {
      atoms: collectAtoms(
        source,
        start,
        end,
        collectValueNodes(statement, valueTypes).map((value) =>
          value === statement.value ? { ...value, range: valueRange } : value,
        ),
        findAccDescrBlockStretches(
          source,
          block,
          valueRange,
          options.keepsTrailingTrivia,
        ),
      ),
      rules: descriptionBraceRules(source, start, options.opening),
      outdented: closing === null ? new Set() : new Set([closing]),
      lineBreaks: "kept",
    }
  }
  return formatDescriptionBlock(source, block, layout, options.keepsColumns)
}

/**
 * The rule of the `}` of braces that hold no statement: nothing stands inside
 * braces that hold nothing, and no space inside braces that hold only
 * directives, as `{/*c*\/}` is printed (docs/printed-form.md, rule 1); undefined
 * where they hold a comment.
 */
export function emptyBracesRule(
  source: Source,
  opening: Token,
  closing: Token,
): GapRule | undefined {
  const inside = findTriviaBetween(source, opening.range[1], closing.range[0])
  if (!inside.every((item) => item.type === "Directive")) return undefined
  return inside.length === 0 ? "none" : "braced-directives"
}

/**
 * The rules of the braces of a description block. The keyword and the `{` are
 * apart in ordinary whitespace. A directive is the same kind of mark as a
 * block comment, so braces on one line that hold directives and no text are
 * printed as `{/*c*\/}` is (docs/printed-form.md, rule 1); beside a text, the
 * whitespace remains authored (docs/info.md, Description blocks).
 */
export function descriptionBraceRules(
  source: Source,
  start: number,
  opening?: number,
): Map<number, GapRule> {
  const keyword = expectToken(
    findTokenStartingAt(source, start),
    "the description keyword",
  )
  const brace = expectToken(
    findDescriptionOpening(source, keyword, opening),
    "the description opener",
  )
  expectValue(brace, "{")
  const rules = new Map<number, GapRule>([[brace.range[0], "space"]])
  const { tokens } = source.root
  let index = findFirstIndex(
    tokens,
    (token) => token.range[0] >= brace.range[1],
  )
  // The tree of some diagram types holds a text between the braces, which is
  // empty or of whitespace where the braces hold no other. The braces are on one
  // line where no line break stands outside the directives, or only the line
  // feed that is joined after a directive.
  let holdsDirective = false
  let previousEnd = brace.range[1]
  let holdsLineBreak = false
  while (
    tokens[index]?.type === "Directive" ||
    tokens[index]?.value.trim() === ""
  ) {
    const token = tokens[index]
    if (token.type === "Directive") {
      holdsDirective = true
      holdsLineBreak ||= source.text
        .slice(previousEnd, token.range[0])
        .includes("\n")
      previousEnd = token.range[1]
    }
    index++
  }
  const next = tokens[index]
  if (
    holdsDirective &&
    next?.value === "}" &&
    ((!holdsLineBreak &&
      !source.text.slice(previousEnd, next.range[0]).includes("\n")) ||
      (findLineFeedAfterDirective(source, brace.range[1], next.range[0]) !==
        undefined &&
        !spansLinesThatCannotJoin(source, start, next.range[1], {
          ignoresTrivia: true,
        })))
  )
    rules.set(next.range[0], "braced-directives")
  return rules
}

/**
 * Expose only a plain same-line keyword/brace gap inside a retained header.
 * The rest of its atom stays whole, including empty-body trivia. Protected
 * line readings take precedence (docs/c4.md, Empty description blocks).
 */
export function spaceDescriptionOpening(
  source: Source,
  start: number,
  layout: AtomLayout,
  opening?: number,
): AtomLayout {
  const keyword = expectToken(findTokenStartingAt(source, start), "accDescr")
  const brace = expectToken(
    findDescriptionOpening(source, keyword, opening),
    "the description opener",
  )
  if (
    brace.value !== "{" ||
    // Whitespace that breaks no line is printed as a space is.
    ![...source.text.slice(keyword.range[1], brace.range[0])].every(
      (character) => character.trim() === "" && !isLineBreak(character),
    )
  )
    return layout
  const atoms: Atom[] = []
  for (const atom of layout.atoms) {
    if (
      atom.doc !== undefined ||
      atom.start > keyword.range[0] ||
      atom.end < brace.range[1] ||
      spansLinesThatCannotJoin(source, atom.start, atom.end, {
        ignoresTrivia: true,
      })
    ) {
      atoms.push(atom)
      continue
    }
    atoms.push(
      { ...atom, end: keyword.range[1] },
      { ...atom, start: brace.range[0] },
    )
  }
  return {
    ...layout,
    atoms,
    rules: new Map([...layout.rules, [brace.range[0], "space"]]),
  }
}

/** The authored opener, or the next structural token after the keyword. */
export function findDescriptionOpening(
  source: Source,
  keyword: Token,
  opening?: number,
): Token | undefined {
  return opening === undefined
    ? findStructuralToken(source, keyword.range[1])
    : findTokenStartingAt(source, opening)
}

/**
 * The rule of the gap before the colon of a radar or cynefin header, which
 * takes no space before it. A colon that is left out changes nothing around it
 * (docs/compatibility.md, The colon after a header).
 */
export function headerColonRules(
  colon: Token | undefined,
): ReadonlyMap<number, GapRule> {
  return colon?.value === ":" ? new Map([[colon.range[0], "none"]]) : new Map()
}

/** Fails when a token that the tree implies is missing. */
export function expectToken(token: Token | undefined, what: string): Token {
  if (token === undefined) {
    throw new Error(`prettier-plugin-mmd: no token for ${what}`)
  }
  return token
}

/** Fails when a token is not the one that the tree implies. */
export function expectValue(token: Token, value: string): void {
  if (token.value !== value) {
    throw new Error(
      `prettier-plugin-mmd: expected the token ${JSON.stringify(value)}, found ${JSON.stringify(token.value)} at offset ${token.range[0]}`,
    )
  }
}

/**
 * An `accDescr { ... }` block statement, of any diagram type: its text, and
 * whether a `}` closes it.
 */
export interface AccDescrBlock {
  readonly range: Range
  readonly value: Node | null
  readonly closed: boolean
  /** Explicit opener when authored structural forms precede it. */
  readonly opening?: number
}

/** Whether a character ends a line: LF, CR, U+2028, or U+2029. */
export function isLineBreak(character: string): boolean {
  return ["\n", "\r", "\u2028", "\u2029"].includes(character)
}

/**
 * Pad the text of an `accDescr { ... }` block on one line with one space
 * inside each brace, `{ a b }`: mermaid.js trims the text, so the whitespace
 * at its ends carries no meaning, as in the data blocks of
 * docs/flowchart.md, Data blocks. The block is padded only if it is closed
 * and the layout holds its text as one atom between the braces, with
 * nothing but whitespace on one line around it: a comment or a directive in
 * the block (a `%%{` in the text, whose `}` would be read as the closing
 * brace), a line break (a U+2028 or U+2029 before the text that is printed
 * as spaces is none), a line that keeps its `;` (see
 * `findLinesWithOwnSemicolons`: the line rule of mermaid.js reads its whole
 * text) where not every `;` of the line is a character of the text that the
 * rule reads as one, or a layout that holds the text
 * in a longer stretch (a kept line, a hidden form) leaves it as it is.
 */
function padOneLineDescription(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
): AtomLayout {
  const closing = findAccDescrBlockClosing(source, block)
  if (closing === null || closing !== block.range[1] - 1) return layout
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  const inside = layout.atoms.filter(
    (atom) => atom.start >= opening.range[1] && atom.end <= closing,
  )
  if (
    inside.length !== 1 ||
    !layout.atoms.some((atom) => atom.end === opening.range[1]) ||
    !layout.atoms.some((atom) => atom.start === closing)
  )
    return layout
  const [text] = inside
  const between = source.text.slice(opening.range[1], closing)
  const leading = source.text.slice(opening.range[1], text.start)
  // A U+2028 or U+2029 before the text that is printed as spaces leaves the
  // text on the line of the `{`.
  const printsLeadingAsSpaces =
    includesLineSeparator(leading) &&
    !leading.includes("\n") &&
    !keepsSeparatorGap(source, layout, opening.range[1], text)
  if (
    text.doc !== undefined ||
    [
      ...source.text.slice(
        printsLeadingAsSpaces ? text.start : opening.range[1],
        closing,
      ),
    ].some(isLineBreak) ||
    between.includes("%%{") ||
    (findSemicolonLines(source).has(lineStartOf(source, closing)) &&
      !holdsSemicolonsOfTextOnly(source, lineStartOf(source, closing), [
        opening.range[1],
        closing,
      ])) ||
    findTriviaBetween(source, opening.range[1], closing).length > 0
  )
    return layout
  return {
    ...layout,
    rules: new Map([
      ...layout.rules,
      [text.start, "space"],
      [closing, "space"],
    ]),
  }
}

/**
 * Whether every `;` of the line that starts at `line` stands in the text of a
 * block, at `[from, to)`, and is one that the line rule reads.
 */
function holdsSemicolonsOfTextOnly(
  source: Source,
  line: number,
  [from, to]: Range,
): boolean {
  const end = lineEndOf(source, line)
  const directives = findDirectiveRangesBetween(source, line, end)
  for (let offset = line; offset < end; offset++)
    if (
      source.text[offset] === ";" &&
      (offset < from || offset >= to || source.ignoredSemicolons.has(offset)) &&
      !directives.some(([start, stop]) => start <= offset && offset < stop)
    )
      return false
  return true
}

/**
 * Format the text of an `accDescr { ... }` block: align its lines (see
 * `indentDescriptionLines`) and pad its text on one line (see
 * `padOneLineDescription`). The box reading of treeview keeps the columns of
 * the lines of text instead (`keepsColumns`; docs/treeview.md, Description
 * blocks), and pads the text on one line all the same: there are no columns to
 * keep in it.
 */
export function formatDescriptionBlock(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
  keepsColumns = false,
): AtomLayout {
  const described = padOneLineDescription(
    source,
    block,
    dropOpeningLineWhitespace(
      source,
      block,
      editBlockLineEnds(
        source,
        block,
        indentDescriptionLines(
          source,
          block,
          joinBlockOpening(source, block, layout),
          keepsColumns,
        ),
        keepsColumns,
      ),
    ),
  )
  return breakBeforeClosingAfterDirectives(
    source,
    block,
    dropSeparatorsBesideDirectives(source, block, described),
  )
}

/**
 * A closed block on one line that holds nothing but directives prints no
 * U+2028 or U+2029 between its braces, as it prints no space there.
 */
export function dropSeparatorsBesideDirectives(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
): AtomLayout {
  const closing = findAccDescrBlockClosing(source, block)
  if (closing === null) return layout
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  const from = opening.range[1]
  if (
    findDirectiveRangesBetween(source, from, closing).length === 0 ||
    // A line break inside a directive is none between the braces.
    textRead(source, from, closing).includes("\n") ||
    textRead(source, from, closing).trim() !== "" ||
    keepsSeparatorBetweenBraces(source, block.range[0], from, closing)
  )
    return layout
  return {
    ...layout,
    droppedSeparatorGaps: new Set([
      ...(layout.droppedSeparatorGaps ?? []),
      closing,
    ]),
  }
}

/** The `;` that the line rule ignores from `from` to the end of its line. */
function findIgnoredSemicolonsOfLine(source: Source, from: number): number[] {
  const end = lineEndOf(source, from)
  return [...source.ignoredSemicolons].filter(
    (offset) => from <= offset && offset < end,
  )
}

/**
 * Whether the braces of a closed block with text over lines go on lines of
 * their own (docs/printed-form.md, rule 4). They stay where they are written
 * where moving them changes what is drawn: on the header line of a timeline,
 * where a text that starts with `%%` on the line of the `{` would become a
 * comment, where the line rule would ignore another `;`, and where a line
 * break would become part of a directive that is not closed. `leavesLine`
 * says whether the block printer puts an `end` or a divider after the `}` on a
 * line of its own.
 */
export function putsBracesOnOwnLines(
  source: Source,
  block: AccDescrBlock,
  leavesLine: (closingStart: number) => boolean = (closingStart) =>
    printsClosingOnOwnLine(source, closingStart),
): boolean {
  const closing = findAccDescrBlockClosing(source, block)
  if (
    closing === null ||
    block.value === null ||
    !textRead(source, ...block.value.range)
      .trim()
      .includes("\n")
  )
    return false
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  // mermaid.js removes the directives before it reads the comments, so a `%%`
  // behind directives stands at the start of the text too.
  let textStart = opening.range[1]
  for (;;) {
    // `\s` after the `{` covers more than spaces and tabs.
    while (
      textStart < source.text.length &&
      source.text[textStart] !== "\n" &&
      source.text[textStart].trim() === ""
    )
      textStart++
    const trivia = findTriviaAt(source, textStart)
    if (trivia?.type !== "Directive") break
    textStart = trivia.range[1]
  }
  // What stands on the line of a directive that is not closed stays as written:
  // a line break after its word would become part of it.
  const touchesUnclosedDirective = findTriviaBetween(
    source,
    opening.range[1],
    closing,
  ).some(
    (trivia) =>
      trivia.type === "Directive" &&
      !trivia.closed &&
      (lineStartOf(source, trivia.range[0]) ===
        lineStartOf(source, opening.range[1]) ||
        lineStartOf(source, trivia.range[1]) === lineStartOf(source, closing)),
  )
  return !(
    touchesUnclosedDirective ||
    isOnTimelineHeaderLine(source, block) ||
    (source.root.body.type !== "AgentflowDiagram" &&
      source.text.startsWith("%%", textStart) &&
      findTriviaAt(source, textStart) === undefined) ||
    // Moving a brace changes which text stands on a line with it, and so which
    // `;` the line rule ignores. A `;` after the `}` that is not dropped, as on
    // a line that is kept together, would leave the line of the text, but not
    // one in a statement that goes to a line of its own anyway.
    findIgnoredSemicolonsOfLine(source, closing).some(
      (offset) =>
        offset > closing &&
        offset < findSplitStretch(source, closing)[1] &&
        (!isDroppedSemicolon(source, offset) ||
          keepsLineTogether(source, lineStartOf(source, offset)) ||
          // One in the text of a later block is never dropped.
          nodesAt(source, offset).some(({ type }) =>
            type.endsWith("AccDescrBlockStatement"),
          )),
    ) ||
    leavesStatementsWithoutSemicolon(
      source,
      block,
      opening,
      closing,
      leavesLine,
    ) ||
    // A statement before the keyword leaves the line of the text after the `{`.
    followsIgnoredSemicolon(source, block, opening.range[1])
  )
}

/** Whether the block stands between the header of a C4 diagram and its body. */
function isOnC4HeaderLine(source: Source, block: AccDescrBlock): boolean {
  const { body } = source.root
  return (
    body.type === "C4Diagram" &&
    body.beforeBody.some(({ range }) => range[0] === block.range[0])
  )
}

/**
 * Whether the block stands after the direction on the header line of a
 * timeline, which draws its lines.
 */
function isOnTimelineHeaderLine(source: Source, block: AccDescrBlock): boolean {
  return findTimelineHeaderLineStatements(source).some(
    (statement) => statement.range[0] === block.range[0],
  )
}

/**
 * Whether a statement that stays before the keyword on its line, and cannot
 * leave that line (see `partsFromStatementsBefore`), stands before it and the
 * line rule ignores a `;` on the line of `from`: the lines stay as they are
 * there. A statement that goes to a line of its own does not count.
 */
function followsIgnoredSemicolon(
  source: Source,
  block: AccDescrBlock,
  from: number,
): boolean {
  const [start] = findSplitStretch(source, block.range[0])
  return (
    textRead(source, start, block.range[0]).trim() !== "" &&
    !partsFromStatementsBefore(source, block.range[0]) &&
    findIgnoredSemicolonsOfLine(source, from).length > 0
  )
}

/**
 * The stretch of the line of `offset` that stays on one line with it: a
 * statement that goes to a line of its own starts another one, as a `;` decides
 * it (see `statementBreaksOf`) or as the printer breaks the line of the header
 * (`printedBreaks` and `findBreaksBelowHeader`: that line is split also where a
 * `;` stands in the text of a block on it).
 */
function findSplitStretch(
  source: Source,
  offset: number,
): readonly [number, number] {
  const line = lineStartOf(source, offset)
  const end = lineEndOf(source, offset)
  const breaks = statementBreaksOf(source, line)
  const printed = source.printedBreaks ?? findBreaksBelowHeader(source)
  return [
    Math.max(
      breaks.findLast((at) => at <= offset) ?? line,
      printed.findLast((at) => at <= offset) ?? line,
    ),
    Math.min(
      breaks.find((at) => at > offset) ?? end,
      printed.find((at) => at > offset) ?? end,
    ),
  ]
}

/**
 * Whether moving a brace would take a `;` off a line that holds other
 * statements and no `;` that keeps them together: the next format would then
 * split them (docs/compatibility.md, Lines that hold a `;`).
 */
function leavesStatementsWithoutSemicolon(
  source: Source,
  block: AccDescrBlock,
  opening: Token,
  closing: number,
  leavesLine: (closingStart: number) => boolean,
): boolean {
  // An `end`, or a divider of a sequence diagram, that the block printer takes
  // off the line, and what follows it, are no statements that stay with the `}`,
  // and neither are the statements that go to lines of their own as where the
  // line holds no `;`.
  const next = findTokensBetween(
    source,
    closing + 1,
    lineEndOf(source, closing),
  ).find((token) => isStructural(source, token))
  const afterClosing =
    next !== undefined &&
    findLineBreakCandidates(source)
      .get(lineStartOf(source, next.range[0]))
      ?.includes(next) === true &&
    leavesLine(next.range[0])
      ? next.range[0]
      : findSplitStretch(source, closing)[1]
  const sides = [
    // The statements after the `}` stay on a line with the `}` alone.
    {
      statements: [closing + 1, afterClosing],
      moved: [lineStartOf(source, closing), closing],
    },
    // The statements before the keyword stay on a line with the `{` alone.
    {
      statements: [findSplitStretch(source, block.range[0])[0], block.range[0]],
      moved: [opening.range[1], lineEndOf(source, opening.range[1])],
    },
  ] as const
  return sides.some(({ statements: [start, end], moved: [from, to] }) => {
    // Statements before the keyword that can leave its line leave it in any
    // case.
    if (end === block.range[0] && partsFromStatementsBefore(source, end))
      return false
    return (
      textRead(source, start, end).trim() !== "" &&
      // A `;` that only separates them does not keep them together.
      !holdsOwnSemicolonIn(source, start, end) &&
      !continuesValueWithSemicolon(source, start) &&
      (textRead(source, from, to).includes(";") ||
        // A `;` that the line rule ignores keeps a line together too.
        holdsIgnoredSemicolon(source, from, to))
    )
  })
}

/** Whether a value begun on an earlier line brings a `;` to the one at `start`. */
function continuesValueWithSemicolon(source: Source, start: number): boolean {
  const { tokens } = source.root
  const token = tokens[findFirstIndex(tokens, (item) => item.range[1] > start)]
  return (
    token !== undefined &&
    token.range[0] < start &&
    source.text.slice(start, token.range[1]).includes(";")
  )
}

/**
 * Puts the `}` of an `accDescr` block on the line after directives that stand
 * before it with no text on their line, as where the block holds no text: they
 * are a line of the block (docs/compatibility.md, Description block
 * indentation). Not where the braces hold only directives and their line is
 * joined to the line of the `{` (see `descriptionBraceRules`).
 */
export function breakBeforeClosingAfterDirectives(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
): AtomLayout {
  const closing = findAccDescrBlockClosing(source, block)
  if (closing === null || layout.rules.get(closing) === "braced-directives")
    return layout
  const directives = findDirectiveRangesBetween(source, block.range[0], closing)
  const startsByEnd = new Map(directives.map(([start, end]) => [end, start]))
  let position = closing
  for (;;) {
    while (isSpaceOrTab(source.text[position - 1])) position--
    const start = startsByEnd.get(position)
    if (start === undefined) break
    position = start
  }
  const followsDirectivesOnly =
    source.text[position - 1] === "\n" &&
    directives.some(([start, end]) => start >= position && end <= closing)
  if (!followsDirectivesOnly) return layout
  // The line of the directives ends before the `}` now, so it is printed up to
  // the end of the last one: the whitespace after it, which a directive that
  // is not closed takes, would end the line.
  const [, written] = directives.at(-1)!
  return {
    ...layout,
    atoms: layout.atoms.flatMap((atom) => {
      if (atom.end === closing && written < closing)
        return [{ ...atom, end: written }]
      // A part that is kept as written holds the `}` too.
      if (atom.start < closing && closing < atom.end)
        return [
          { start: atom.start, end: written },
          { ...atom, start: closing },
        ]
      return [atom]
    }),
    breaksBefore: new Set([...(layout.breaksBefore ?? []), closing]),
  }
}

/**
 * Sets the spaces and tabs before each directive that ends a line of text of an
 * `accDescr` block to one space: mermaid.js removes the directive, so they are
 * whitespace at the end of a line of the description, which it draws the same
 * (docs/compatibility.md, Whitespace at the end of a line of a description
 * block). A directive that touches the text stays touching it, and the lines
 * that keep their columns stay as written.
 */
function editBlockLineEnds(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
  keepsColumns: boolean,
): AtomLayout {
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  const bodyEnd = findAccDescrBlockClosing(source, block) ?? block.range[1]
  // A block on one line is laid out as a whole (docs/compatibility.md, A
  // description block on one line), so only the blanks before a `;` are edited
  // here.
  const openingLineEnd = source.text.indexOf("\n", opening.range[1])
  const onOneLine = openingLineEnd === -1 || openingLineEnd >= bodyEnd
  const { atoms, rules, edits, omitted } = trimBeforeBlockSemicolons(
    source,
    layout,
    [opening.range[1], bodyEnd],
  )
  // The box reading of treeview keeps the columns of its lines.
  if (!onOneLine && !keepsColumns) {
    appendItems(
      edits,
      findLineEndDirectiveEdits(source, opening.range[1], bodyEnd),
    )
  }
  replaceInAtoms(source, atoms, edits)
  return {
    ...layout,
    atoms,
    rules,
    omittedRanges: [...(layout.omittedRanges ?? []), ...omitted].sort(
      (a, b) => a[0] - b[0],
    ),
  }
}

/**
 * Leaves out the blanks before each `;` that ends a line of the block after the
 * `{`, or its text before the `}`, and stays: `isLeftOutBlockSemicolon` says
 * which do. The other `;` there are taken out before the
 * layouts (`removeLeftOutBlockSemicolons`; docs/compatibility.md, A `;` at the
 * end of a line of a description block). What a gap holds of the blanks is
 * omitted there, and what an atom holds is edited in it. A `;` that no atom
 * holds is printed as one of its own, against what stands before it, so that
 * `protectSemicolonPrefixes` does not add the text before it again as written.
 */
function trimBeforeBlockSemicolons(
  source: Source,
  layout: AtomLayout,
  [start, end]: Range,
): {
  atoms: Atom[]
  rules: Map<number, GapRule>
  edits: TextEdit[]
  omitted: Range[]
} {
  let atoms = [...layout.atoms]
  const rules = new Map(layout.rules)
  const edits: TextEdit[] = []
  const omitted: Range[] = []
  for (const offset of source.ignoredSemicolons) {
    if (offset < start || offset >= end || !endsBlockLine(source, offset))
      continue
    const from = findBlanksLeftOutBefore(source, offset, end)
    if (from < offset) {
      atoms = atoms.filter((atom) => atom.start < from || atom.end > offset)
      for (const atom of atoms) {
        const range: Range = [
          Math.max(from, atom.start),
          Math.min(offset, atom.end),
        ]
        if (range[0] < range[1]) edits.push({ range, replacement: "" })
      }
      omitted.push([from, offset])
    }
    const next = findFirstIndex(atoms, (atom) => atom.end > offset)
    if (next === atoms.length || atoms[next].start > offset) {
      atoms.splice(next, 0, { start: offset, end: offset + 1 })
      rules.set(offset, "none")
    }
  }
  return { atoms, rules, edits, omitted }
}

/**
 * Where the whitespace starts that is left out before the `;` at `offset`,
 * which ends its line, in the block whose text ends at `bodyEnd`. Whitespace
 * that stays at the end of a line and follows the `;` keeps what stands before
 * it, and at the end of the text all of it is left out.
 */
function findBlanksLeftOutBefore(
  source: Source,
  offset: number,
  bodyEnd: number,
): number {
  const endsText = source.text.slice(offset + 1, bodyEnd).trim() === ""
  let after = offset + 1
  while (isLineEndBlank(source, source.text[after])) after++
  if (!endsText && isInlineWhitespace(source.text[after])) return offset
  let from = offset
  while (
    endsText
      ? isInlineWhitespace(source.text[from - 1])
      : isLineEndBlank(source, source.text[from - 1])
  )
    from--
  return from
}

/**
 * The offset of the first character after the `;` at `offset` that is neither
 * whitespace within the line, nor part of a closed directive, nor a later `;`
 * that the line rule ignores and that can be left out on its own, which is left
 * out with this one. Whitespace that stays at the end of a line counts too:
 * without the `;`, it ends the line there.
 */
function findLineEndAfterSemicolon(source: Source, offset: number): number {
  let after = offset + 1
  for (;;) {
    while (isInlineWhitespace(source.text[after])) after++
    const directive = findClosedDirectiveRangeStartingAt(source, after)
    if (directive !== undefined) after = directive[1]
    else if (isAloneIgnoredSemicolon(source, after)) after++
    else return after
  }
}

/**
 * The text without the `;` that the description blocks leave out
 * (`isLeftOutBlockSemicolon`), or undefined where there is none.
 */
export function removeLeftOutBlockSemicolons(
  source: Source,
): string | undefined {
  const marks = findDirectiveMarks(source)
  let text = ""
  let at = 0
  for (const offset of source.ignoredSemicolons) {
    if (!isLeftOutBlockSemicolon(source, marks, offset)) continue
    text += source.text.slice(at, offset)
    at = offset + 1
  }
  return at === 0 ? undefined : text + source.text.slice(at)
}

/**
 * Whether a `;` that the line rule ignores ends a line of the block, or its
 * text, once `removeLeftOutBlockSemicolons` has run: it stays for a directive
 * that could take its place. On one line with the `:` it would end that line,
 * and the next formatting would leave it out there. An event modeling diagram
 * keeps every `;`.
 */
export function keepsBlockLineEndSemicolon(
  source: Source,
  [start, end]: readonly [number, number],
): boolean {
  if (source.root.body.type === "EventmodelingDiagram") return false
  for (let offset = start; offset < end; offset++)
    if (
      isAloneIgnoredSemicolon(source, offset) &&
      endsBlockLine(source, offset)
    )
      return true
  return false
}

/** Whether the block stands before the body of a C4 diagram or boundary. */
function standsBeforeBody(source: Source, block: Node): boolean {
  return (
    source.root.body.type === "C4Diagram" &&
    nodesAt(source, block.range[0]).some(
      (node) =>
        (node.type === "C4Diagram" || node.type === "C4BoundaryStatement") &&
        node.beforeBody.some(({ range }) => range[0] === block.range[0]),
    )
  )
}

/**
 * Whether the `;` at `offset` is left out of a description block: the line rule
 * ignores it, would ignore no other `;` of its line without it, and it stands
 * before the `{`, or ends its line or the text before the `}`. It stays where
 * a directive could take the place it leaves (`holdsBackDirective`). One after
 * the `}` is no part of the block. A block in a C4 header, or between a boundary
 * call and its body, stays as written (docs/c4.md, Description blocks), and an
 * event modeling diagram keeps every `;` (docs/eventmodeling.md, Semicolons).
 */
function isLeftOutBlockSemicolon(
  source: Source,
  marks: readonly DirectiveMark[],
  offset: number,
): boolean {
  if (
    source.root.body.type === "EventmodelingDiagram" ||
    !isAloneIgnoredSemicolon(source, offset)
  )
    return false
  const block = findDescriptionBlockAt(source, offset)
  if (
    block === undefined ||
    standsBeforeBody(source, block) ||
    holdsBackDirective(marks, block.range[0], offset)
  )
    return false
  const { open, close } = findDescriptionBlockBraces(source, block)
  if (close !== undefined && offset > close.range[0]) return false
  return (
    (open !== undefined && offset < open.range[0]) ||
    endsBlockLine(source, offset)
  )
}

/** A `%%{`, which may start a directive, or a `}%%`, which closes one. */
interface DirectiveMark {
  /** The offset of its last character. */
  offset: number
  opens: boolean
}

/**
 * Each `%%{` and `}%%` that is left of the text without its closed directives,
 * in order: a `%%{` before one can become a directive once it is taken out
 * (`%%{%%{z}%%` and a line break in mermaid.js 10.9.8). So is a `%%{` that
 * forms where a directive that is not closed is taken out, as of `%%%{z:x`, a
 * U+2028, and `%{`.
 */
function findDirectiveMarks(source: Source): readonly DirectiveMark[] {
  const { text } = source
  const marks: DirectiveMark[] = []
  let lastThree = ""
  // The same without the directives that are not closed.
  let lastThreeLeft = ""
  let unclosedEnd = 0
  for (let offset = 0; offset < text.length; offset++) {
    const directive = findDirectiveStartingAt(source, offset)
    if (directive?.closed) {
      offset = directive.range[1] - 1
      continue
    }
    // mermaid.js 10.9.8 takes the whitespace after it with it.
    if (directive !== undefined) {
      unclosedEnd = directive.range[1]
      while (unclosedEnd < text.length && text[unclosedEnd].trim() === "")
        unclosedEnd++
    }
    lastThree = (lastThree + text[offset]).slice(-3)
    const isLeft = offset >= unclosedEnd
    if (isLeft) lastThreeLeft = (lastThreeLeft + text[offset]).slice(-3)
    if (lastThree === "%%{" || (isLeft && lastThreeLeft === "%%{"))
      marks.push({ offset, opens: true })
    else if (lastThree === "}%%") marks.push({ offset, opens: false })
  }
  return marks
}

/**
 * Whether 10.9.8 counts for the diagram type. It takes out the directives and
 * then the comment lines twice, the other versions that count once
 * (docs/compatibility.md, A `%%{` that would open a directive). So only in
 * these diagram types can a `%%{` take a word that a directive or a comment
 * line parts from it, and only in these is a `%%{` that forms where a directive
 * is taken out read at all.
 */
const isReadTwice = {
  "flowchart-v2": true,
  "flowchart-elk": true,
  sequence: true,
  classDiagram: true,
  stateDiagram: true,
  er: true,
  gantt: true,
  pie: true,
  gitGraph: true,
  journey: true,
  mindmap: true,
  timeline: true,
  requirement: true,
  c4: true,
  sankey: true,
  xychart: true,
  quadrantChart: true,
  block: true,
  info: true,
  packet: false,
  architecture: false,
  kanban: false,
  radar: false,
  treemap: false,
  ishikawa: false,
  venn: false,
  wardley: false,
  treeView: false,
  eventmodeling: false,
  cynefin: false,
  railroad: false,
  railroadEbnf: false,
  railroadAbnf: false,
  railroadPeg: false,
  swimlane: false,
  agentflow: false,
  usecase: false,
  error: false,
} satisfies Record<DiagramType, boolean>

/**
 * Whether the `%%{` that ends at `offset` is whole only once directives are
 * taken out, so that the first reading of the directives does not see it: its
 * three characters are not written together, or a closed directive ends at one
 * of the `%`, as in `%%%%{z}%%{`.
 */
function formsByRemoval(source: Source, offset: number): boolean {
  return (
    !source.text.startsWith("%%{", offset - 2) ||
    findClosedDirectiveRangeEndingAt(source, offset) !== undefined ||
    findClosedDirectiveRangeEndingAt(source, offset - 1) !== undefined
  )
}

/** A `%%{` of the text, as a word after it would make a directive of it. */
interface Opening {
  /**
   * From right after the `%%{` to the first character that a printed line or
   * mermaid.js 10.9.8 cannot leave out.
   */
  readonly range: Range
  /** The offset after what can be left out from an offset on. */
  readonly skip: (source: Source, offset: number) => LeftOut
  /**
   * The first `;` that the range passes over and that no comment does without,
   * on a line where the line rule ignores none: it stays, and holds the `%%{`
   * back for each later `;`.
   */
  readonly holding: number | undefined
}

/**
 * Where what can be left out ends, and the first `;` in it that no comment does
 * without.
 */
interface LeftOut {
  readonly end: number
  readonly semicolon: number | undefined
}

/** The `%%{` of the text, by where they stand in the printed text. */
interface Openings {
  readonly inText: readonly Opening[]
  readonly inCommentLines: readonly Opening[]
}

/** What `findOpenings` gives, found once for a source. */
const openingsBySource = new WeakMap<Source, Openings>()

/**
 * For each `%%{` of the text, what a word would have to follow to make a
 * directive of it. In a comment line, which mermaid.js removes, and in a
 * diagram type that is not read twice (`isReadTwice`), only whitespace and `;`
 * can stand between them: a directive or a comment line there parts them for
 * good, and a `%%{` that forms by removal (`formsByRemoval`) is none. A `%%{`
 * of a comment line is one of its own also where the range of an earlier one of
 * the text passes over that line. Elsewhere one inside an earlier range is
 * none, and neither is one that a directive that is not closed holds as its
 * text. A comment that does without the `;` before it (`findCommentSemicolons`)
 * is printed as a comment line, and read as one.
 */
function findOpenings(source: Source): Openings {
  let openings = openingsBySource.get(source)
  if (openings === undefined) {
    const ignored = [...source.ignoredSemicolons]
    const { comments } = findCommentSemicolons(source)

    /** Whether the line rule ignores no `;` on the line of `offset`. */
    function staysOnItsLine(offset: number): boolean {
      const start = lineStartOf(source, offset)
      const first = ignored[findFirstIndex(ignored, (at) => at >= start)]
      return first === undefined || first >= lineEndOf(source, offset)
    }

    const readTwice = isReadTwice[source.root.diagramType]
    const inText: Opening[] = []
    const inCommentLines: Opening[] = []
    for (const { offset, opens } of findDirectiveMarks(source)) {
      if (!opens || isInUnclosedDirective(source, offset)) continue
      const from = offset + 1
      const trivia = findTriviaAt(source, offset)
      // Whether the `;` of the comment that holds it stay, if any keep it from
      // a line of its own.
      const stays = trivia && comments.get(trivia.range[0])
      // The comment regions are those of the comment lines.
      const isInCommentLine =
        findCoveringRange(source.commentRegions, offset) !== undefined ||
        stays === false
      const isReadOnce = isInCommentLine || !readTwice
      if (isReadOnce && formsByRemoval(source, offset)) continue
      const found = isInCommentLine ? inCommentLines : inText
      const earlier = found.at(-1)
      const isInEarlier = earlier !== undefined && from <= earlier.range[1]
      // A `%%{` of a comment that keeps its `;` needs a `;` of its own, also
      // inside the range of an earlier one, which ends where its range does.
      if (isInEarlier && stays !== true) continue
      const skip = isReadOnce ? skipGaps : skipLeftOut
      // The walk stops at the first `;` there, so that a run of such comments
      // is not walked once for each of them.
      const { end, semicolon } = isInEarlier
        ? { ...skipLeftOut(source, from, true), end: earlier.range[1] }
        : skip(source, from)
      found.push({
        range: [from, end],
        skip,
        holding:
          semicolon !== undefined && staysOnItsLine(semicolon)
            ? semicolon
            : undefined,
      })
    }
    openings = { inText, inCommentLines }
    openingsBySource.set(source, openings)
  }
  return openings
}

/**
 * The comments that end in a `%%{` and that only `;` keep from being comment
 * lines, which mermaid.js removes, with those `;`.
 */
interface CommentSemicolons {
  /** Whether a `;` of each stays, by where the comment starts. */
  readonly comments: ReadonlyMap<number, boolean>
  /** The `;` that stay: without it the `%%{` would take no word. */
  readonly kept: ReadonlySet<number>
  /** The `;` that can be left out, as their comments then do without them. */
  readonly doneWithout: ReadonlySet<number>
}

/** What `findCommentSemicolons` gives, found once for a source. */
const commentSemicolonsBySource = new WeakMap<Source, CommentSemicolons>()

/**
 * The `;` of such a comment stay where leaving them out would change how its
 * own `%%{` is read (`takesWordInSecondReading`). An earlier `%%{` does not
 * need them: of the `;` between it and a word, the last one that matters is
 * before no such comment.
 */
function findCommentSemicolons(source: Source): CommentSemicolons {
  let found = commentSemicolonsBySource.get(source)
  if (found === undefined) {
    const comments = new Map<number, boolean>()
    const kept = new Set<number>()
    const doneWithout = new Set<number>()
    const readTwice = isReadTwice[source.root.diagramType]
    for (const comment of source.root.comments) {
      const opening = findOpeningAtEnd(source, comment)
      if (opening === undefined) continue
      const semicolons = semicolonsBeforeComment(source, comment)
      if (semicolons.length === 0) continue
      const stays =
        readTwice &&
        takesWordInSecondReading(
          source,
          opening + 1,
          formsByRemoval(source, opening),
        )
      comments.set(comment.range[0], stays)
      // One keeps the comment from a line of its own: the first of the line,
      // which the walk back from the comment finds last.
      const held = stays ? semicolons.at(-1) : undefined
      for (const at of semicolons) (at === held ? kept : doneWithout).add(at)
    }
    found = { comments, kept, doneWithout }
    commentSemicolonsBySource.set(source, found)
  }
  return found
}

/**
 * The `;` before a comment that only they keep from being a comment line
 * (`isCommentLine`, which reads it without its directives): only whitespace and
 * `;` stand before it on its line once the directives are taken out, and the
 * `;` of the diagram type separate statements, so that they can be left out.
 * mermaid.js takes out every directive before it removes the comment lines,
 * also one that is not closed with the whitespace it takes, so nothing of one
 * is text of the line or starts a line. Those before a U+2028 or U+2029, which
 * starts a line for that removal, are none of them. The comment has none either
 * where one of them stays whatever it says: the first `;` of the line after a
 * directive that is not closed, and one after a directive that ends in a U+2028
 * or U+2029 (gap.ts, `isAfterKeptLineSeparator`).
 */
function semicolonsBeforeComment(
  source: Source,
  comment: Comment,
): readonly number[] {
  const { text } = source
  const [start] = comment.range
  if (
    semicolonRulesOf(source).kind !== "separators" ||
    !isCommentLine(text, source.root, comment) ||
    findCoveringRange(source.commentRegions, start) !== undefined
  )
    return []
  const lineStart = lineStartOf(source, start)
  const semicolons: number[] = []
  let separated = false
  let position = start
  while (position > lineStart) {
    // The range of a directive that is not closed holds the whitespace that it
    // takes.
    const trivia = findTriviaAt(source, position - 1)
    if (trivia?.type === "Directive") position = trivia.range[0]
    else if (text[position - 1] === ";") {
      position--
      if (!separated) semicolons.push(position)
    } else if (text[position - 1].trim() === "") {
      position--
      separated ||= isLineSeparator(text[position])
    } else return []
  }
  const first = semicolons.at(-1)
  return (first !== undefined && followsUnclosedDirective(source, first)) ||
    // A U+2028 or U+2029 outside a directive ends the walk above, so no gap
    // has to start before one.
    semicolons.some((at) => isAfterKeptLineSeparator(source, 0, at))
    ? []
    : semicolons
}

/** Whether `offset` follows a directive that is not closed, blanks aside. */
function followsUnclosedDirective(source: Source, offset: number): boolean {
  for (let at = offset - 1; at >= 0; at--) {
    const trivia = findTriviaAt(source, at)
    if (trivia?.type === "Directive") return !trivia.closed
    if (source.text[at].trim() !== "") break
  }
  return false
}

/**
 * Whether the `%%{` that ends right before `offset`, in a comment after a `;`,
 * takes a word only because of that `;`: the first reading of the directives
 * does not take it, since a directive or a comment line stands between them or
 * the `%%{` forms by removal (`formed`), and the second one does. Where only
 * whitespace stands between a written `%%{` and the word, the first reading
 * takes the word, before the comment would be removed. A `;` stops it.
 */
function takesWordInSecondReading(
  source: Source,
  offset: number,
  formed: boolean,
): boolean {
  const { text } = source
  let end = offset
  let removed = formed
  while (end < text.length) {
    const directive = findDirectiveStartingAt(source, end)
    const trivia = findTriviaAt(source, end)
    if (directive !== undefined) {
      end = directive.range[1]
      removed = true
    } else if (
      trivia?.range[0] === end &&
      findCoveringRange(source.commentRegions, end) !== undefined
    ) {
      end = trivia.range[1]
      removed = true
    } else if (text[end].trim() === "") end++
    else return removed && isWordCharacter(text[end])
  }
  return false
}

/**
 * Whether a directive that is not closed starts before the `%%{` that ends at
 * `offset` and holds it. Closed ones leave no mark (`findDirectiveMarks`).
 */
function isInUnclosedDirective(source: Source, offset: number): boolean {
  const { directives } = source.root
  const start = offset - 2
  const index = findFirstIndex(directives, ({ range }) => range[0] >= start)
  const directive = directives[index - 1]
  return (
    directive !== undefined && !directive.closed && offset < directive.range[1]
  )
}

/** What is left out of the whitespace and `;` that start at `offset`. */
function skipGaps(source: Source, offset: number): LeftOut {
  const { text } = source
  let end = offset
  let semicolon: number | undefined
  for (; end < text.length; end++) {
    if (text[end] === ";") semicolon ??= end
    else if (text[end].trim() !== "") break
  }
  return { end, semicolon }
}

/**
 * The offset of the `{` of the `%%{` that the comment ends in as mermaid.js
 * reads it, without its directives, which the text after it can follow.
 */
function findOpeningAtEnd(source: Source, comment: Trivia): number | undefined {
  const read = commentWithoutDirectives(source.text, source.root, comment)
  if (!read.trimEnd().endsWith("%%{")) return undefined
  const [start] = comment.range
  let position = comment.range[1]
  while (position > start) {
    const directive = findDirectiveRangeEndingAt(source, position)
    if (directive !== undefined) position = directive[0]
    else if (source.text[position - 1].trim() === "") position--
    else break
  }
  return position - 1
}

/**
 * What is left out of the whitespace, `;`, directives, and comments that start
 * at `offset`, up to the first `;` where `stopsAtSemicolon` is set, in a
 * diagram type that is read twice (`isReadTwice`). A directive that is not
 * closed is passed over as far as it extends, like a closed one: mermaid.js
 * 10.9.8 removes each before it reads a `%%{` with the word that then follows.
 * So it does a comment line, and one that only `;` keep from a line of its own
 * (`findCommentSemicolons`) is one, or can be read as what stands before one.
 * Another comment that ends in a `%%{` is not passed over.
 */
function skipLeftOut(
  source: Source,
  offset: number,
  stopsAtSemicolon = false,
): LeftOut {
  const { text } = source
  const { comments, doneWithout } = findCommentSemicolons(source)
  let end = offset
  let semicolon: number | undefined
  while (end < text.length) {
    const directive = findDirectiveStartingAt(source, end)
    const trivia = findTriviaAt(source, end)
    if (directive !== undefined) end = directive.range[1]
    else if (
      trivia?.type === "Comment" &&
      trivia.range[0] === end &&
      (findCoveringRange(source.commentRegions, end) !== undefined ||
        findOpeningAtEnd(source, trivia) === undefined ||
        comments.has(end))
    )
      end = trivia.range[1]
    else if (text[end] === ";") {
      if (!doneWithout.has(end)) semicolon ??= end
      if (stopsAtSemicolon && semicolon !== undefined) break
      end++
    } else if (text[end].trim() === "") end++
    else break
  }
  return { end, semicolon }
}

/**
 * Whether a `%%{` of `openings` would take what stands from `from` on as a
 * directive, once only whitespace were between it and the end `end` (see
 * `wouldOpenDirective`). The last one that starts before `end` answers: one
 * inside the range of an earlier one ends where that one does, and holds back
 * no more.
 */
function opensOver(
  source: Source,
  openings: readonly Opening[],
  end: number,
  from: number,
): boolean {
  const opening =
    openings[findFirstIndex(openings, ({ range }) => range[0] > end) - 1]
  if (opening === undefined) return false
  const { range, skip, holding } = opening
  if (
    range[1] < end ||
    (source.text[end] === ";" && holding !== undefined && holding !== end)
  )
    return false
  // Where `from` lies in the range, its end is the next character already, so
  // a long run of `;` is not walked once for each of them.
  const next = from <= range[1] ? range[1] : skip(source, from).end
  return next < source.text.length && isWordCharacter(source.text[next])
}

/**
 * Whether a `%%{` that ends the text before `end` would take what stands from
 * `from` as a directive once only whitespace were between them (common.md,
 * Where a directive is): a word starts there, neither before it nor before
 * `end` is anything but what can be left out, and where `end` is a `;`, no
 * other `;` that stays holds the `%%{` back. The answer is yes also for a `;`
 * that keeps a comment from a line of its own, and no for one that a comment
 * does without (`findCommentSemicolons`).
 */
export function wouldOpenDirective(
  source: Source,
  end: number,
  from: number,
): boolean {
  const { kept, doneWithout } = findCommentSemicolons(source)
  if (doneWithout.has(end)) return false
  const { inText, inCommentLines } = findOpenings(source)
  return (
    kept.has(end) ||
    [inText, inCommentLines].some((openings) =>
      opensOver(source, openings, end, from),
    )
  )
}

/**
 * Whether a directive could take the place of the `;` at `offset`: a `%%{`
 * between `from` and the `;` has no `}%%` before it, closed directives left
 * out. Without the `;`, a directive could go on over what follows, also the
 * next line where the block is printed on one, or the `%%{` could become one
 * where the `;` kept a name from it (common.md, Where a directive is).
 */
function holdsBackDirective(
  marks: readonly DirectiveMark[],
  from: number,
  offset: number,
): boolean {
  // The nearest mark decides: a `}%%` closes each `%%{` before it.
  const last = marks[findFirstIndex(marks, (mark) => mark.offset >= offset) - 1]
  return last !== undefined && last.opens && last.offset >= from
}

/**
 * Whether the `;` at `offset` ends its line, or the text before the `}`, with
 * only blanks and closed directives after it. The whitespace before the `}`, a
 * U+2028 or a U+2029 included, is no part of the text, and so neither is a
 * closed directive among it.
 */
function endsBlockLine(source: Source, offset: number): boolean {
  let after = findLineEndAfterSemicolon(source, offset)
  if (source.text[after] === "\n") return true
  for (;;) {
    while (after < source.text.length && source.text[after].trim() === "")
      after++
    const directive = findClosedDirectiveRangeStartingAt(source, after)
    if (directive === undefined) return source.text[after] === "}"
    after = directive[1]
  }
}

/**
 * Whether the line rule ignores the `;` at `offset` and would ignore no other
 * `;` of its line without it: it takes the last one that stands after what it
 * looks for, so the nearest `;` before decides. It reads no further than a
 * U+2028 or a U+2029, so one before such a character does not count.
 */
function isAloneIgnoredSemicolon(source: Source, offset: number): boolean {
  if (!source.ignoredSemicolons.has(offset)) return false
  const start = lineStartOf(source, offset)
  for (let earlier = offset - 1; earlier >= start; earlier--) {
    const character = textRead(source, earlier, earlier + 1)
    if (isLineSeparator(character)) break
    if (character === ";")
      return !isIgnoredByLineRule(source, earlier, start, earlier + 1)
  }
  return true
}

/**
 * The runs of blanks before a closed directive that only directives or the `}`
 * follow on its line, each as one space.
 */
function findLineEndDirectiveEdits(
  source: Source,
  start: number,
  bodyEnd: number,
): TextEdit[] {
  // `dropOpeningLineWhitespace` sets the gaps of the comments and directives
  // that follow the `{`.
  let textStart = start
  for (;;) {
    let position = textStart
    while (isSpaceOrTab(source.text[position])) position++
    const item = findTriviaAt(source, position)
    if (item === undefined) break
    textStart = item.range[1]
  }
  const edits: TextEdit[] = []
  for (const [offset] of findDirectiveRangesBetween(
    source,
    textStart,
    bodyEnd,
  )) {
    let from = offset
    while (isLineEndBlank(source, source.text[from - 1])) from--
    if (
      from === offset ||
      // Indentation is set by the alignment of the lines.
      source.text[from - 1] === "\n" ||
      // A text that stays as written keeps these blanks.
      holdsKeptMemberText(source, from, offset) ||
      source.text.slice(from, offset) === " " ||
      !endsLineWithDirectives(source, offset, bodyEnd) ||
      // As where blanks end a line (`endWithoutLineEndBlanks`). A comment line
      // before the first text of the block joins it to nothing: what stands
      // before that comment line is left out, so the lines join no more.
      holdsJoiningRegion(
        source,
        lineStartOf(source, offset),
        lineEndOf(source, offset),
        ({ comment }) =>
          textRead(source, start, comment.range[0]).trim() !== "",
      )
    )
      continue
    edits.push({ range: [from, offset], replacement: " " })
  }
  return edits
}

/**
 * Whether closed directives, with such blanks between them, fill the line from
 * `offset` to its end or to `bodyEnd`.
 */
function endsLineWithDirectives(
  source: Source,
  offset: number,
  bodyEnd: number,
): boolean {
  let position = offset
  for (;;) {
    const range = findClosedDirectiveRangeStartingAt(source, position)
    if (range === undefined) return false
    position = range[1]
    while (isLineEndBlank(source, source.text[position])) position++
    if (position >= bodyEnd || source.text[position] === "\n") return true
  }
}

/**
 * `layout` with the line feed after directives at the end of the keyword's line
 * joined, for a block that without the directives is written on that line: one
 * without a text, or one whose text the form with the `:` holds (see
 * `findLineFeedAfterDirective`). The `{` of another block stays on its line, as
 * without them.
 */
function joinBlockOpening(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
): AtomLayout {
  if (block.value !== null && !isHeldByColonForm(source, block)) return layout
  const [start] = block.range
  const keyword = expectToken(
    findTokenStartingAt(source, start),
    "the description keyword",
  )
  const brace = findDescriptionOpening(source, keyword, block.opening)
  if (
    brace === undefined ||
    findLineFeedAfterDirective(source, keyword.range[1], brace.range[0]) ===
      undefined ||
    spansLinesThatCannotJoin(source, start, brace.range[1], {
      ignoresTrivia: true,
    })
  )
    return layout
  return {
    ...layout,
    joinedBefore: new Set([...(layout.joinedBefore ?? []), brace.range[0]]),
  }
}

/**
 * Sets the whitespace on the line of the `{` of an `accDescr` block whose text
 * starts on a later line. The whitespace at the end of the line is left out,
 * after the `{` or after a directive that follows it: mermaid.js reads the
 * whitespace after the `{`, line feeds included, with the `{`, so the text
 * starts after it and the Db is the same. The whitespace before a comment or a
 * directive on the line is one space where it is a run or a tab, as a gap
 * before a directive at the end of a printed line is (docs/compatibility.md,
 * Description block indentation and Directives between tokens). The spaces and
 * tabs after a comment are left to `dropSpacesAfterComments`, and a removed
 * line feed stays.
 */
function dropOpeningLineWhitespace(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
): AtomLayout {
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  const edits: TextEdit[] = []
  let lineEnd = opening.range[1]
  let itemEnd = opening.range[1]
  for (;;) {
    const runStart = lineEnd
    while (isSpaceOrTab(source.text[lineEnd])) lineEnd++
    const item = findTriviaAt(source, lineEnd)
    if (item === undefined) break
    if (lineEnd > runStart && source.text.slice(runStart, lineEnd) !== " ")
      edits.push({ range: [runStart, lineEnd], replacement: " " })
    lineEnd = itemEnd = item.range[1]
  }
  let dropFrom = lineEnd
  while (dropFrom > itemEnd && isSpaceOrTab(source.text[dropFrom - 1]))
    dropFrom--
  if (dropFrom < lineEnd)
    edits.push({ range: [dropFrom, lineEnd], replacement: "" })
  if (source.text[lineEnd] !== "\n" || source.removedLineFeeds.has(lineEnd))
    return layout
  const inAtoms = edits.filter((edit) =>
    layout.atoms.some(
      (atom) => atom.start <= edit.range[0] && edit.range[1] <= atom.end,
    ),
  )
  if (inAtoms.length === 0) return layout
  const atoms = [...layout.atoms]
  replaceInAtoms(source, atoms, inAtoms)
  return { ...layout, atoms }
}

/**
 * Whether a comment of the block joins lines that `indentDescriptionLines`
 * does not break again. It breaks those that the comment after the `{` joins,
 * and those of the comment lines that stand next with no text between.
 */
export function holdsUnbrokenJoiningRegion(
  source: Source,
  block: AccDescrBlock,
): boolean {
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  const moved = findItemsForOwnLine(source, block, opening.range[1])
  return holdsJoiningRegion(source, ...block.range, (region) => {
    const [start] = region.comment.range
    return (
      moved === undefined ||
      start < moved.start ||
      (start >= moved.end && textRead(source, moved.end, start).trim() !== "")
    )
  })
}

/**
 * `atoms` with one atom that starts with what goes on a line of its own and
 * holds the atoms from there to the end of that line: some trees hold the
 * whitespace and the directives after a `{` as texts, and others as gaps.
 */
function gatherItemsForOwnLine(
  atoms: readonly Atom[],
  from: number,
  moved: ItemsForOwnLine,
): readonly Atom[] {
  const before = atoms.filter((atom) => atom.end <= from)
  const after = atoms.filter((atom) => atom.start > moved.lineFeed)
  const gathered = atoms.slice(before.length, atoms.length - after.length)
  const [first] = gathered
  return [
    ...before,
    ...(first !== undefined && first.start < from
      ? [{ start: first.start, end: from }]
      : []),
    {
      start: moved.start,
      end: Math.max(moved.end, gathered.at(-1)?.end ?? moved.end),
    },
    ...after,
  ]
}

/**
 * The closed directives and the comment after a `{` that go on a line of their
 * own: from `start` to `end`, on the line that `lineFeed` ends. Where a comment
 * is among them, `joins` sets what holds a U+2028 or a U+2029 between two of
 * them to one space, as between items written on the next line. On the header
 * line of a C4 diagram, such items keep those characters there too.
 */
interface ItemsForOwnLine {
  readonly start: number
  readonly end: number
  readonly lineFeed: number
  readonly joins: readonly TextEdit[]
}

/**
 * What stands after the `{` on its line and goes on a line of its own
 * (docs/printed-form.md, rule 1): closed directives that nothing else follows
 * there, and a comment that a U+2028 or a U+2029 puts on a line. `end` is the
 * end of the last of them, and `lineFeed` is the line break after them. A block
 * with neither text nor a comment can be printed on one line, and the header
 * line of a timeline draws the lines.
 */
export function findItemsForOwnLine(
  source: Source,
  block: AccDescrBlock,
  from: number,
): ItemsForOwnLine | undefined {
  let position = from
  let start: number | undefined
  let end = from
  let separated = false
  let comment = false
  const joins: TextEdit[] = []
  for (;;) {
    while (
      position < source.text.length &&
      source.text[position] !== "\n" &&
      source.text[position].trim() === ""
    ) {
      separated ||= isLineSeparator(source.text[position])
      position++
    }
    // A block whose `}` a comment takes ends before that comment: what stands
    // after its end is printed as what follows the statement.
    if (position >= block.range[1]) break
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    const item = findTriviaAt(source, position)
    let to: number
    if (directive !== undefined) to = directive[1]
    else if (separated && item?.type === "Comment") {
      comment = true
      to = item.range[1]
    } else break
    if (start === undefined) start = position
    else if (includesLineSeparator(source.text.slice(end, position)))
      joins.push({ range: [end, position], replacement: " " })
    end = position = to
  }
  if (
    start === undefined ||
    source.text[position] !== "\n" ||
    (!comment &&
      (source.removedLineFeeds.has(position) ||
        block.value === null ||
        textRead(source, ...block.value.range).trim() === "")) ||
    followsIgnoredSemicolon(source, block, lineStartOf(source, from)) ||
    isOnTimelineHeaderLine(source, block)
  )
    return undefined
  return {
    start,
    end,
    lineFeed: position,
    joins: comment && !isOnC4HeaderLine(source, block) ? joins : [],
  }
}

/**
 * Align ordinary description text after LF without changing its contents or
 * line breaks. The Db setter drops this indentation. Directives and removed
 * line feeds keep their source, and atoms outside the body stay untouched
 * (docs/timeline.md, Multi-line values; docs/pie.md, Description blocks).
 * The empty lines among the lines follow Blank lines: a run is one empty
 * line, and none stands at the start or at the end of the block
 * (docs/printed-form.md, Lines inside a block).
 *
 * `keepsColumns` keeps each line of text at its column, where an indented plain
 * line is an error: the box reading of treeview (docs/treeview.md, Description
 * blocks). Its comment lines and directive lines are aligned all the same.
 */
export function indentDescriptionLines(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
  keepsColumns = false,
): AtomLayout {
  const keyword = expectToken(
    findTokenStartingAt(source, block.range[0]),
    "the description keyword",
  )
  const opening = expectToken(
    findDescriptionOpening(source, keyword, block.opening),
    "the description opener",
  )
  const closing = findAccDescrBlockClosing(source, block)
  const bodyEnd = closing ?? block.range[1]
  const atoms: Atom[] = []
  const keptBreaksBefore = new Set(layout.keptBreaksBefore)
  const breaksBefore = new Set(layout.breaksBefore)
  const outdented = new Set(layout.outdented)
  const blankLineLimits = new Map<number, BlankLineLimit>(
    layout.blankLineLimits,
  )
  const moved = findItemsForOwnLine(source, block, opening.range[1])
  // Where the braces go on lines of their own, the text on the line of the `{`
  // starts a line of the block.
  const bracesOnOwnLines = putsBracesOnOwnLines(source, block)
  // What moves to a line of its own is no text of that line.
  const textOnOpeningLine = holdsTextOnOpeningLine(
    source,
    moved?.end ?? opening.range[1],
  )
  let movesOpeningLineText = bracesOnOwnLines && textOnOpeningLine
  if (closing !== null) {
    if (bracesOnOwnLines) breaksBefore.add(closing)
    outdented.add(closing)
    // A block with no text has no empty line at its start either, as Prettier
    // prints a function body that holds only a comment.
    blankLineLimits.set(closing, {
      first: holdsTextBetween(source, opening.range[1], closing) ? 1 : 0,
      last: 0,
    })
  }
  // The lines that keep their columns, by the start of their atom.
  const writtenColumns = new Map<number, string>()
  let atBodyStart = !textOnOpeningLine || movesOpeningLineText
  const bodyAtoms =
    moved === undefined
      ? layout.atoms
      : gatherItemsForOwnLine(layout.atoms, opening.range[1], moved)
  for (const atom of bodyAtoms) {
    if (atom.end <= opening.range[1] || atom.start >= bodyEnd) {
      atoms.push(atom)
      continue
    }
    // The whitespace before the `}` is neither in the text nor in the Db; a
    // diagram type that makes it a token of its own leaves it out, so that the
    // `}` is aligned the same in every pass.
    if (
      atom.doc === undefined &&
      atom.end === bodyEnd &&
      source.text.slice(atom.start, atom.end).trim() === ""
    )
      continue
    const trivia = findTriviaBetween(source, atom.start, atom.end)
    let start = atom.start
    if (start === moved?.start) {
      breaksBefore.add(start)
      keptBreaksBefore.add(start)
      blankLineLimits.set(start, { first: 0, last: 1 })
      atBodyStart = false
    }
    if (movesOpeningLineText && start >= opening.range[1]) {
      while (isSpaceOrTab(source.text[start])) start++
      breaksBefore.add(start)
      keptBreaksBefore.add(start)
      blankLineLimits.set(start, { first: 0, last: 1 })
      // In the box reading the column of a line is read; this one had none.
      if (keepsColumns) writtenColumns.set(start, "")
      movesOpeningLineText = false
      atBodyStart = false
    }
    for (
      let offset = Math.max(start, opening.range[1]);
      offset < Math.min(atom.end, bodyEnd);
      offset++
    ) {
      if (source.text[offset] !== "\n") continue
      // The lines of a text that stays as written are one stretch.
      if (holdsKeptMemberText(source, offset, offset + 1)) continue
      // The line feed that ends the moved items breaks the line, also where
      // the comment among them takes it, and so do those of the comment lines
      // that stand next with no text between.
      const followsMoved =
        moved !== undefined &&
        offset >= moved.lineFeed &&
        textRead(source, moved.end, offset).trim() === ""
      if (
        trivia.some(
          (item) => item.range[0] <= offset && offset < item.range[1],
        ) ||
        (source.removedLineFeeds.has(offset) && !followsMoved)
      )
        continue
      if (start < offset) {
        const end =
          offset === moved?.lineFeed
            ? moved.end
            : endWithoutLineEndBlanks(source, trivia, start, offset)
        if (start < end) atoms.push({ start, end })
      }
      start = offset + 1
      while (
        start < atom.end &&
        (source.text[start] === " " || source.text[start] === "\t")
      )
        start++
      if (start < atom.end && source.text[start] !== "\n") {
        // In the box reading a comment line or a directive line is no line of
        // text, wherever it stands: the empty lines and the ends of the lines
        // are printed as in any block, and only the column is kept.
        const lineEnd = endOfLine(source, trivia, start, atom.end, bodyEnd)
        if (keepsColumns && findTriviaOfLine(source, start, lineEnd) === null)
          writtenColumns.set(start, source.text.slice(offset + 1, start))
        keptBreaksBefore.add(start)
        blankLineLimits.set(start, { first: atBodyStart ? 0 : 1, last: 1 })
        atBodyStart = false
      }
      offset = start - 1
    }
    if (start < atom.end) atoms.push({ ...atom, start })
  }
  return dropSpacesAfterComments(
    source,
    block,
    {
      ...layout,
      atoms: atoms.map((atom) => {
        const column = writtenColumns.get(atom.start)
        return column === undefined
          ? atom
          : { ...atom, writtenIndentation: column }
      }),
      keptBreaksBefore,
      outdented,
      blankLineLimits,
      breaksBefore,
      descriptionBraces: {
        opening: opening.range[0],
        ...(closing === null ? {} : { closing }),
      },
    },
    moved?.joins,
  )
}

/**
 * The edits that leave out the spaces and tabs at the end of each comment of
 * the range that ends its line, in a text that is otherwise printed as written
 * (docs/printed-form.md, rule 1).
 */
export function findCommentEndEdits(source: Source, range: Range): TextEdit[] {
  const edits: TextEdit[] = []
  for (const item of findTriviaBetween(source, ...range)) {
    const [, to] = item.range
    if (item.type !== "Comment" || keepsEndWhitespace(source, item)) continue
    if (to < source.text.length && source.text[to] !== "\n") continue
    let trimmed = to
    while (
      source.text[trimmed - 1] === " " ||
      source.text[trimmed - 1] === "\t"
    )
      trimmed--
    if (trimmed < to) edits.push({ range: [trimmed, to], replacement: "" })
  }
  return edits
}

/**
 * Leaves out the spaces and tabs at the end of each comment of the block that
 * ends its line: mermaid.js removes a comment line before it reads the text,
 * also in a block whose other lines are kept as written
 * (docs/printed-form.md, rule 1).
 */
function dropSpacesAfterComments(
  source: Source,
  block: AccDescrBlock,
  layout: AtomLayout,
  joins: readonly TextEdit[] = [],
): AtomLayout {
  const atoms = [...layout.atoms]
  // An atom takes its edits at once, so both kinds are made here.
  replaceInAtoms(source, atoms, [
    ...joins,
    ...findCommentEndEdits(source, block.range),
  ])
  return { ...layout, atoms }
}

/**
 * The end of the text of the line from `start` to `end` without the spaces and
 * tabs at its end, where they are no part of a comment or a directive
 * (docs/printed-form.md, Lines inside a block).
 */
function endWithoutLineEndBlanks(
  source: Source,
  trivia: readonly { range: Range }[],
  start: number,
  end: number,
): number {
  // A line that a comment line joins to the line before it stays as written
  // (docs/compatibility.md, A comment line after U+2028 or U+2029).
  if (holdsJoiningRegion(source, start, end)) return end
  let trimmed = end
  while (
    trimmed > start &&
    isLineEndBlank(source, source.text[trimmed - 1]) &&
    !holdsEndOf(trivia, trimmed)
  )
    trimmed--
  return trimmed
}

/** Whether a comment or a directive covers the character before `end`. */
function holdsEndOf(trivia: readonly { range: Range }[], end: number): boolean {
  return trivia.some((item) => item.range[0] < end && end <= item.range[1])
}

/**
 * The end of the line that starts at `from` in an atom that ends at `atomEnd`:
 * the next line feed that no trivia holds and no comment region removes, or
 * the end of the atom.
 */
function endOfLine(
  source: Source,
  trivia: readonly { range: Range }[],
  from: number,
  atomEnd: number,
  bodyEnd: number,
): number {
  for (let offset = from; offset < Math.min(atomEnd, bodyEnd); offset++) {
    if (
      source.text[offset] === "\n" &&
      !source.removedLineFeeds.has(offset) &&
      !trivia.some((item) => item.range[0] <= offset && offset < item.range[1])
    )
      return offset
  }
  return atomEnd
}

/**
 * The comments and directives of the line that starts at `start`, or null when
 * the line does not start with one or holds text too.
 */
function findTriviaOfLine(
  source: Source,
  start: number,
  lineEnd: number,
): Trivia[] | null {
  if (findTriviaAt(source, start) === undefined) return null
  const items: Trivia[] = []
  for (let offset = start; offset < lineEnd; offset++) {
    const item = findTriviaAt(source, offset)
    if (item !== undefined) {
      items.push(item)
      offset = item.range[1] - 1
      continue
    }
    if (source.text[offset].trim() !== "") return null
  }
  return items
}

/** Whether text, and not only whitespace and trivia, stands in the range. */
function holdsTextBetween(source: Source, start: number, end: number): boolean {
  for (let offset = start; offset < end; offset++) {
    const item = findTriviaAt(source, offset)
    if (item !== undefined) {
      offset = item.range[1] - 1
      continue
    }
    if (source.text[offset].trim() !== "") return true
  }
  return false
}

/**
 * Whether the line of the `{` of an `accDescr` block holds text after it, and
 * not only whitespace, comments, and directives.
 */
function holdsTextOnOpeningLine(source: Source, openingEnd: number): boolean {
  for (let offset = openingEnd; offset < source.text.length; offset++) {
    const item = findTriviaAt(source, offset)
    if (item !== undefined) {
      offset = item.range[1] - 1
      continue
    }
    const character = source.text[offset]
    if (character === "\n") return false
    if (!isSpaceOrTab(character)) return true
  }
  return false
}

/**
 * The retained stretch of an `accDescr { ... }` block: from the `{` to the
 * end of its text and following trivia when text starts on a later line.
 * Initially retain the complete interior, including margins and comment lines.
 * `indentDescriptionLines` then aligns safe lines (docs/flowchart.md,
 * Multi-line values). The whitespace after `{` is read with `{`, so text on
 * the line of the `{` is spaced as any other token. `valueRange` supplies the
 * printed bounds when a Literal's AST range includes exterior whitespace.
 * `keepsTrailingTrivia` also keeps trivia lines after an opener-line value,
 * without absorbing the closing brace (docs/c4.md, Description blocks).
 */
export function findAccDescrBlockStretches(
  source: Source,
  statement: AccDescrBlock,
  valueRange: Range | null = statement.value?.range ?? null,
  keepsTrailingTrivia = false,
): Atom[] {
  const brace = expectToken(
    statement.opening === undefined
      ? findDescriptionOpening(
          source,
          expectToken(
            findTokenStartingAt(source, statement.range[0]),
            "`accDescr`",
          ),
        )
      : findTokenStartingAt(source, statement.opening),
    "the `{` of an accDescr block",
  )
  expectValue(brace, "{")
  if (valueRange === null) return []
  const lastTrivia = findTriviaBetween(
    source,
    valueRange[1],
    statement.range[1],
  ).at(-1)
  // mermaid.js removes the directives, so a line feed inside one starts no line
  // of the text.
  const startsLater = spansLines(source, brace.range[1], valueRange[0])
  if (!startsLater && (!keepsTrailingTrivia || lastTrivia === undefined))
    return []
  return [
    {
      start: startsLater ? brace.range[0] : valueRange[0],
      end: Math.max(valueRange[1], lastTrivia?.range[1] ?? 0),
    },
  ]
}

/**
 * The start of the `}` that closes an `accDescr` block, whose line starts
 * at the statement's indentation, or null when the block is not closed. The
 * text range keeps its written limits (see `findAccDescrBlockStretches`),
 * and the whitespace before the `}` is neither in the text nor in the Db,
 * so the `}` lines up with the `accDescr` that it closes.
 */
export function findAccDescrBlockClosing(
  source: Source,
  statement: AccDescrBlock,
): number | null {
  if (!statement.closed) return null
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `}` of an accDescr block",
  )
  expectValue(closing, "}")
  return closing.range[0]
}

/**
 * The text with its ASCII letters in lower case. The lexer compares
 * keywords case-insensitively (common.md, Notation), and with an ASCII word
 * only the ASCII letters of either case match: a character outside ASCII
 * whose uppercase would be an ASCII letter keeps itself.
 */
export function toAsciiLowerCase(text: string): string {
  return [...text]
    .map((character) =>
      character >= "A" && character <= "Z"
        ? character.toLowerCase()
        : character,
    )
    .join("")
}

/**
 * The line feed that ends the line of `name`, which ends at `end`, where the
 * name is `title` in any letter case and at most directives, each touching what
 * precedes it, and then spaces and tabs, which are not printed there, stand
 * after it.
 */
export function findEndOfTitleLine(
  source: Source,
  name: string,
  end: number,
): number | undefined {
  if (toAsciiLowerCase(name) !== "title") return undefined
  let offset = end
  for (;;) {
    const directive = findClosedDirectiveRangeStartingAt(source, offset)
    if (directive === undefined) break
    offset = directive[1]
  }
  while (isSpaceOrTab(source.text[offset] ?? "")) offset++
  return source.text[offset] === "\n" ? offset : undefined
}

/**
 * Whether mermaid.js reads the whitespace before a directive on a later line as
 * what follows the name `title` at `end`: the name ends its line (see
 * `findEndOfTitleLine`), and the line that mermaid.js then reads is not empty.
 * A comment region takes the empty lines and the lines of directives before its
 * comment with it (common.md, Comment lines).
 */
export function readsIndentationAfterTitle(
  source: Source,
  name: string,
  end: number,
): boolean {
  // mermaid.js removes the `;` that the line rule ignores after the name, also
  // after a directive there, and they are not printed.
  let after = end
  for (;;) {
    const directive = findClosedDirectiveRangeStartingAt(source, after)
    if (directive !== undefined) after = directive[1]
    else if (
      isSpaceOrTab(source.text[after] ?? "") ||
      source.ignoredSemicolons.has(after)
    )
      after++
    else break
  }
  const lineFeed = findEndOfTitleLine(source, name, after)
  if (lineFeed === undefined) return false
  let position = lineFeed + 1
  for (;;) {
    const region = findCoveringRange(source.commentRegions, position)
    if (region === undefined) break
    position = region[1]
  }
  return position < source.text.length && source.text[position] !== "\n"
}

/**
 * Keeps as written the text of a segment with a kept `;` where formatting it
 * could change which `;` the line rule of mermaid.js ignores (common.md, The
 * `style` and `classDef` lines).
 *
 * - A statement on one line is formatted as anywhere else. The gaps and the
 *   padding inside the stretch that the rule reads, from the `:` after
 *   `style` or `classDef` to the `#` after it, keep whether they hold
 *   whitespace (see `isInsideStyleRuleStretch`), and the rest of the line may
 *   change. Text that no atom holds stays as written, as the layout left it to
 *   this function.
 * - A statement over several lines whose lines, joined, could change which
 *   `;` the rule ignores (`joiningChangesIgnoredSemicolon`) keeps the whole
 *   text of each segment up to its last kept `;` (`protectWholePrefixes`).
 *   Any other statement over several lines is formatted like a statement on
 *   one line. With `keepsBreaksBesideTrivia`, for a layout that joins no line
 *   break that stays beside a comment or a directive (see
 *   `findBreaksBesideTrivia`), so is a statement that has no other line break
 *   (docs/eventmodeling.md, Semicolons).
 *
 * `spaced` are the offsets before which the caller prints a space that the
 * source does not hold, which the joined lines are read with.
 *
 * Callers can exclude required grammatical terminators, which are separate
 * atoms rather than protected text (docs/railroad.md, Semicolons). A kept range
 * includes source indentation; later lines add none before it (docs/radar.md,
 * Multi-line statements and Semicolons).
 */
export function protectSemicolonPrefixes(
  source: Source,
  start: number,
  end: number,
  atoms: readonly Atom[],
  structuralSemicolons: ReadonlySet<number> = new Set(),
  spaced: ReadonlySet<number> = new Set(),
  {
    keepsBreaksBesideTrivia = false,
  }: { readonly keepsBreaksBesideTrivia?: boolean } = {},
): Atom[] {
  if (
    keepsLinesForLineRule(source, start, end, {
      spaced,
      keepsBreaksBesideTrivia,
    })
  ) {
    return protectWholePrefixes(source, start, end, atoms, structuralSemicolons)
  }
  const kept: Atom[] = []
  for (let position = start; position < end;) {
    const stop = printedSegmentEnd(source, position)
    const semicolon = findLastKeptSemicolonIn(
      source,
      position,
      stop,
      structuralSemicolons,
    )
    if (semicolon < position) {
      position = stop + 1
      continue
    }
    appendItems(
      kept,
      findUncoveredText(source, position, Math.min(end, semicolon + 1), atoms),
    )
    position = stop + 1
  }
  return withKept(atoms, kept)
}

/**
 * Whether the statement from `start` to `end` keeps its lines for the line
 * rule: joining them, with a space at each offset of `spaced`, could change
 * which `;` the rule ignores. With `keepsBreaksBesideTrivia`, a statement
 * without a line break that can be joined is never joined, so it keeps nothing.
 */
export function keepsLinesForLineRule(
  source: Source,
  start: number,
  end: number,
  {
    spaced,
    keepsBreaksBesideTrivia = false,
  }: {
    readonly spaced?: ReadonlySet<number>
    readonly keepsBreaksBesideTrivia?: boolean
  } = {},
): boolean {
  return (
    (!keepsBreaksBesideTrivia || hasBreakThatCanJoin(source, start, end)) &&
    joiningChangesIgnoredSemicolon(source, start, end, spaced)
  )
}

/**
 * Whether a line break of the statement from `start` to `end` can be joined:
 * the breaks beside a comment or a directive stay.
 */
function hasBreakThatCanJoin(
  source: Source,
  start: number,
  end: number,
): boolean {
  const staying = findBreaksBesideTrivia(source, start, end)
  for (
    let at = indexOutsideDirectives(source, "\n", start);
    at < end;
    at = indexOutsideDirectives(source, "\n", at + 1)
  )
    if (!staying.has(at)) return true
  return false
}

/** `semicolonSegmentEnd`, or the printed break before it. */
function printedSegmentEnd(source: Source, offset: number): number {
  const breaks = source.printedBreaks ?? []
  return Math.min(
    semicolonSegmentEnd(source, offset),
    breaks[findFirstIndex(breaks, (at) => at > offset)] ?? Infinity,
  )
}

/** The offset of the last `;` of the segment that the printer keeps, or -1. */
function findLastKeptSemicolonIn(
  source: Source,
  position: number,
  stop: number,
  structuralSemicolons: ReadonlySet<number>,
): number {
  const segment = source.text.slice(position, stop)
  let index = segment.lastIndexOf(";")
  while (
    index !== -1 &&
    (findDirectiveRangeAt(source, position + index) !== undefined ||
      structuralSemicolons.has(position + index) ||
      isDroppedSemicolon(source, position + index))
  )
    index = index === 0 ? -1 : segment.lastIndexOf(";", index - 1)
  return index === -1 ? -1 : position + index
}

/**
 * The whole text of each segment from its start through its last kept `;`,
 * with the values and comments that cross it, kept as written.
 */
function protectWholePrefixes(
  source: Source,
  start: number,
  end: number,
  atoms: readonly Atom[],
  structuralSemicolons: ReadonlySet<number>,
): Atom[] {
  const kept: Atom[] = []
  for (let position = start; position < end;) {
    const stop = printedSegmentEnd(source, position)
    const semicolon = findLastKeptSemicolonIn(
      source,
      position,
      stop,
      structuralSemicolons,
    )
    if (semicolon < position) {
      position = stop + 1
      continue
    }
    let from = position
    let through = Math.min(end, semicolon + 1)
    for (const atom of atoms) {
      if (atom.start < through && from < atom.end) {
        from = Math.min(from, atom.start)
        through = Math.max(through, atom.end)
      }
    }
    for (const item of findTriviaBetween(source, position, through))
      through = Math.min(end, Math.max(through, item.range[1]))
    const previous = kept.at(-1)
    if (previous !== undefined && from <= previous.end)
      kept[kept.length - 1] = {
        start: previous.start,
        end: through,
        writtenIndentation: "",
        protectedPrefix: true,
      }
    else
      kept.push({
        start: from,
        end: through,
        writtenIndentation: "",
        protectedPrefix: true,
      })
    position = through
  }
  return withKept(atoms, kept)
}

/** The atoms outside a kept range, and the kept ranges, in order. */
function withKept(atoms: readonly Atom[], kept: readonly Atom[]): Atom[] {
  return [
    ...kept,
    ...atoms.filter(
      (atom) =>
        !kept.some(
          (stretch) => stretch.start <= atom.start && atom.end <= stretch.end,
        ),
    ),
  ].sort((a, b) => a.start - b.start)
}

/**
 * The runs of text between `start` and `end` that no atom holds, as atoms:
 * the characters that are neither whitespace nor in a comment or a directive.
 * A layout may leave such text to the protection of a `;` prefix.
 */
function findUncoveredText(
  source: Source,
  start: number,
  end: number,
  atoms: readonly Atom[],
): Atom[] {
  const trivia = findTriviaBetween(source, start, end)

  /** Whether an atom, a comment, or a directive holds the character. */
  function covered(offset: number): boolean {
    return (
      atoms.some((atom) => atom.start <= offset && offset < atom.end) ||
      trivia.some((item) => item.range[0] <= offset && offset < item.range[1])
    )
  }

  const runs: Atom[] = []
  let runStart = -1
  for (let offset = start; offset <= end; offset++) {
    const text =
      offset < end && !isWhitespace(source.text[offset]) && !covered(offset)
    if (text && runStart === -1) runStart = offset
    if (!text && runStart !== -1) {
      runs.push({ start: runStart, end: offset, writtenIndentation: "" })
      runStart = -1
    }
  }
  return runs
}

/**
 * Drops the whitespace of the text in brackets, `[ API ]` (the range holds the
 * brackets), next to the brackets: the characters of `isPadding`, which
 * mermaid.js trims, so `[ API ]` and `["x" ]` read as `[API]` and `["x"]`
 * (docs/architecture.md, Label content; docs/venn.md, Labels). It is dropped
 * also beside a comment or a directive, which mermaid.js removes before it
 * trims. Something has to be left between the brackets, since mermaid.js
 * rejects `[]`: a text of only padding loses only the characters of
 * `isBracketPadding`, and one that would be empty even so stays as written.
 * `keepsLeading` keeps the whitespace after the `[`, for a text that would be
 * read otherwise without it.
 * The whitespace is dropped wherever an atom holds it, also inside a protected
 * `;` prefix (see `protectSemicolonPrefixes` and `dropPaddings`).
 */
export function trimBracketedText(
  source: Source,
  atoms: Atom[],
  range: Range,
  {
    keepsLeading = false,
    isPadding = isBracketPadding,
  }: {
    readonly keepsLeading?: boolean
    /** Which characters next to the brackets are padding. */
    readonly isPadding?: (character: string) => boolean
  } = {},
): void {
  const text = textRead(source, range[0] + 1, range[1] - 1)
  const isDropped = [...text].every(isPadding) ? isBracketPadding : isPadding
  let from = range[0] + 1
  let to = range[1] - 1
  while (from < to && isDropped(source.text[from])) from++
  while (to > from && isDropped(source.text[to - 1])) to--
  if (textRead(source, from, to) === "") return
  const trailing: Range = [to, range[1] - 1]
  dropPaddings(
    source,
    atoms,
    keepsLeading ? [trailing] : [[range[0] + 1, from], trailing],
    isDropped,
  )
}

/**
 * Drops the whitespace of each range in `pads` that an atom holds, by giving
 * that atom a replacement that leaves it out. A pad is the characters of
 * `isPadding` between a bracket and the text, which mermaid.js trims; a range
 * with anything else in it is left as written. A gap between two atoms is not
 * held by one, and is dropped by a rule of its own. Where the whitespace lies
 * between a `:` and a `#` of a line that the line rule of mermaid.js may read
 * (see `isInsideStyleRuleStretch`), one space stays: whether it is there
 * decides which `;` of the line is ignored, as for a gap in flowchart. The
 * atoms are those of `collectAtoms` and `protectSemicolonPrefixes`, which hold
 * no replacement yet.
 */
export function dropPaddings(
  source: Source,
  atoms: Atom[],
  pads: readonly Range[],
  isPadding: (character: string) => boolean = isBracketPadding,
): void {
  const edits: TextEdit[] = []
  for (const pad of pads) {
    if (pad[0] >= pad[1]) continue
    // A line terminator, a comment, or a directive between the bracket and the
    // text is no padding, and stays.
    if (!Array.from(source.text.slice(pad[0], pad[1])).every(isPadding))
      continue
    edits.push({
      range: pad,
      replacement: isInsideStyleRuleStretch(source, pad[0], pad[1]) ? " " : "",
    })
  }
  replaceInAtoms(source, atoms, edits)
}

/** A range of the source and the text that is printed in its place. */
export interface TextEdit {
  readonly range: Range
  readonly replacement: string
}

/**
 * The edits of `added` that reach no range that an edit of `edits` replaces,
 * and that stand at no range that one stands at, as a second insertion at an
 * offset would.
 */
export function editsBesides(
  edits: readonly TextEdit[],
  added: readonly TextEdit[],
): TextEdit[] {
  return added.filter(
    (edit) =>
      !edits.some(
        ({ range: [start, end] }) =>
          (start < edit.range[1] && edit.range[0] < end) ||
          (start === edit.range[0] && end === edit.range[1]),
      ),
  )
}

/**
 * Prints the replacement of each edit in place of its range, in the atom that
 * holds the range: the atom is given a replacement that leaves the rest of its
 * text as written. An edit that no atom holds whole (a gap between two atoms,
 * which a rule of its own handles), an edit in an atom that has a planned
 * layout, and one that changes nothing are left out. The atoms are those of
 * `collectAtoms` and `protectSemicolonPrefixes`. An atom that has the edits of
 * an earlier call keeps them and gets the new ones beside them (see
 * `editsBesides`): of two edits of the same text, the earlier one stands. The
 * edits of one atom are applied in the order of the text; an insertion comes
 * before an edit that starts at the same offset, so that the text that the
 * insertion goes before is not printed twice. The ranges of the edits of one
 * call do not otherwise overlap.
 */
export function replaceInAtoms(
  source: Source,
  atoms: Atom[],
  edits: readonly TextEdit[],
): void {
  const byAtom = new Map<number, TextEdit[]>()
  for (const edit of edits) {
    // The atoms are in source order and do not overlap.
    const index = findFirstIndex(atoms, (atom) => atom.end >= edit.range[1])
    const found = atoms.at(index)
    if (
      found === undefined ||
      found.start > edit.range[0] ||
      (found.doc !== undefined && found.edits === undefined)
    )
      continue
    if (edit.replacement === source.text.slice(...edit.range)) continue
    const list = byAtom.get(index) ?? []
    list.push(edit)
    byAtom.set(index, list)
  }
  for (const [index, list] of byAtom) {
    const atom = atoms[index]
    const earlier = atom.edits ?? []
    const sorted = [...earlier, ...editsBesides(earlier, list)].sort(
      (a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1],
    )
    atoms[index] = {
      ...atom,
      doc: printWithEdits(source, [atom.start, atom.end], sorted),
      edits: sorted,
    }
  }
}

/**
 * The source between the offsets of `range` as written, with the replacement of
 * each edit printed in place of its range. The edits are disjoint and in source
 * order.
 */
export function printWithEdits(
  source: Source,
  range: Range,
  edits: readonly TextEdit[],
): Doc[] {
  const parts: Doc[] = []
  let at = range[0]
  for (const edit of edits) {
    parts.push(printAsWritten(source, at, edit.range[0]), edit.replacement)
    at = edit.range[1]
  }
  parts.push(printAsWritten(source, at, range[1]))
  return parts
}
