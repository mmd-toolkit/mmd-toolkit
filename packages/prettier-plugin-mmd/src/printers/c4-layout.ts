import type {
  C4AccDescrBlockStatement,
  C4NamedAttribute,
  C4BoundaryStatement,
  C4Diagram,
  C4Statement,
  Node,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  alignBlockOpeningLine,
  collectAtoms,
  collectValueNodes,
  expectToken,
  indentDescriptionLines,
  keepFirstGapLineTails,
  keptAsWritten,
  breakBeforeClosingAfterDirectives,
  holdsUnbrokenJoiningRegion,
  layoutCompactEmptyDescriptionBlock,
  protectSemicolonPrefixes,
  replaceInAtoms,
  spansLinesThatCannotJoin,
  spaceDescriptionOpening,
} from "./layout.ts"
import { layoutDescriptionBlockEndingInSemicolon } from "./common-layout.ts"
import { isReachedByWhiteSpace } from "./text-runs.ts"
import {
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  lineEndOf,
  lineStartOf,
  findLineFeedAfterDirective,
} from "./kept-lines.ts"
import { findC4Adjacency } from "./c4-commas.ts"
import type { C4Call } from "./c4-commas.ts"
import { c4BoundaryOpening, separatorAfterBrace } from "./c4-kept-lines.ts"
import type { Source } from "./source.ts"
import {
  isAtLineEnd,
  findTokenEndingBefore,
  findTokenStartingAt,
  findTokensBetween,
  findTriviaBetween,
  hasTriviaBesidesTrailingDirectives,
  findClosedDirectiveRangeStartingAt,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  textRead,
} from "./source.ts"
import {
  accessibilityRules,
  indentsTitleLines,
  keptTextEdits,
  spaceDirectivesEndingText,
  trimmedTextDirectiveEdits,
  trimTextAfterKeyword,
} from "./statement-rules.ts"

/** Written leaves, including number-looking text (docs/c4.md, Argument forms). */
export const c4ValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "C4Literal",
  "StringLiteral",
])

/** Title and accessibility statements. */
type C4Text = Exclude<C4Statement, C4Call>

/** Statements whose null-block adjacency keeps them on their written lines. */
export interface C4Unit {
  readonly range: Range
  readonly statements: readonly C4Statement[]
}

/**
 * Empty blocks introduce no separator. Group their authored adjacency before
 * the shared block printer chooses statement lines (diagrams/c4.md, Empty
 * description blocks; docs/c4.md, Empty description blocks). A block with a
 * text ends its line where a statement follows the empty blocks after it: they
 * then stand on the line of that statement (docs/c4.md, Statements one per
 * line).
 */
export function groupC4Units(
  source: Source,
  statements: readonly C4Statement[],
): C4Unit[] {
  const units: C4Unit[] = []
  for (const statement of statements) {
    const previous = units.at(-1)
    const last = previous?.statements.at(-1)
    if (
      previous !== undefined &&
      last !== undefined &&
      (isEmptyC4Block(last) || isEmptyC4Block(statement)) &&
      lineStartOf(source, last.range[1] - 1) ===
        lineStartOf(source, statement.range[0])
    ) {
      units[units.length - 1] = {
        range: [previous.range[0], statement.range[1]],
        statements: [...previous.statements, statement],
      }
    } else units.push({ range: statement.range, statements: [statement] })
  }
  return units.flatMap(splitAfterTextBlocks)
}

/** Splits a unit after each description block with a text that a statement follows. */
function splitAfterTextBlocks(unit: C4Unit): C4Unit[] {
  const { statements } = unit
  const last = statements.findLastIndex(
    (statement) => !isEmptyC4Block(statement),
  )
  const units: C4Unit[] = []
  let from = 0
  for (let index = 0; index < statements.length; index++) {
    const statement = statements[index]
    const splits =
      index < last &&
      statement.type === "C4AccDescrBlockStatement" &&
      !isEmptyC4Block(statement)
    if (!splits && index < statements.length - 1) continue
    units.push({
      range: [statements[from].range[0], statement.range[1]],
      statements: statements.slice(from, index + 1),
    })
    from = index + 1
  }
  return units
}

/** Whether a statement supplies neither a significant statement nor a newline. */
function isEmptyC4Block(statement: C4Statement): boolean {
  return (
    statement.type === "C4AccDescrBlockStatement" && statement.value === null
  )
}

/** The call and body kinds are decided here, exhaustively. */
export function classifyC4Statement(statement: C4Statement):
  | { readonly kind: "boundary"; readonly statement: C4BoundaryStatement }
  | {
      readonly kind: "call"
      readonly statement: Exclude<C4Call, C4BoundaryStatement>
    }
  | {
      readonly kind: "text"
      readonly statement: C4Text
    } {
  switch (statement.type) {
    case "C4BoundaryStatement":
      return { kind: "boundary", statement }
    case "C4ElementStatement":
    case "C4RelationshipStatement":
    case "C4UpdateStatement":
      return { kind: "call", statement }
    case "C4TitleStatement":
    case "C4AccDescriptionStatement":
    case "C4AccTitleStatement":
    case "C4AccDescrStatement":
    case "C4AccDescrBlockStatement":
      return { kind: "text", statement }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown C4 statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/** The header and its null blocks stay before the required header newline. */
export function layoutC4Header(source: Source, diagram: C4Diagram): AtomLayout {
  const start = diagram.range[0]
  const keyword = expectToken(
    findTokenStartingAt(source, start),
    "the C4 header",
  )
  const end = diagram.beforeBody.at(-1)?.range[1] ?? keyword.range[1]
  const layout: AtomLayout =
    findTriviaBetween(source, start, end).length > 0
      ? keptAsWritten(start, end)
      : {
          atoms: collectAtoms(source, start, end, [], []),
          rules: new Map(),
          outdented: new Set(),
          lineBreaks: "joined",
        }
  // A header where a comment joins lines is kept whole, unless the comment
  // goes to a line of its own. In a boundary the same comment is a gap and the
  // closing brace has its own indentation.
  return indentC4BeforeBody(
    source,
    diagram.beforeBody.filter(
      (block) =>
        !holdsUnbrokenJoiningRegion(source, {
          range: block.range,
          value: block.value,
          closed: true,
        }),
    ),
    layout,
  )
}

/**
 * Null blocks before a body use ordinary description columns without changing
 * their adjacency, and an empty interior is compacted as in any description
 * block. Protected source stays written (ast/c4.md, C4Diagram and
 * C4BoundaryStatement; docs/c4.md, Empty description blocks).
 */
function indentC4BeforeBody(
  source: Source,
  blocks: readonly C4AccDescrBlockStatement[],
  layout: AtomLayout,
): AtomLayout {
  let aligned = layout
  for (const block of blocks) {
    const text = source.text.slice(...block.range)
    if (keepsC4NullBlock(source, block)) continue
    aligned = spaceDescriptionOpening(source, block.range[0], aligned)
    const compacted = compactEmptyInterior(source, block, aligned)
    if (compacted !== null) {
      aligned = compacted
      continue
    }
    if (!text.includes("\n")) continue
    const closedBlock = {
      range: block.range,
      value: block.value,
      closed: true,
    }
    aligned = breakBeforeClosingAfterDirectives(
      source,
      closedBlock,
      indentDescriptionLines(source, closedBlock, aligned),
    )
  }
  return aligned
}

/**
 * The layout with nothing between the braces of a null block whose interior is
 * only whitespace, as `layoutCompactEmptyDescriptionBlock` prints it elsewhere;
 * null where the block holds text or trivia, or cannot join its lines.
 */
function compactEmptyInterior(
  source: Source,
  block: C4AccDescrBlockStatement,
  layout: AtomLayout,
): AtomLayout | null {
  const compact = layoutCompactEmptyDescriptionBlock(source, ...block.range)
  if (block.value !== null || compact === null) return null
  return {
    ...layout,
    rules: new Map([...layout.rules, ...compact.rules]),
    joinedBefore: new Set([
      ...(layout.joinedBefore ?? []),
      ...(compact.joinedBefore ?? []),
    ]),
  }
}

/**
 * The head of a boundary up to its `{`, with the empty description blocks that
 * follow the `{` on its line, where the head ends, and how many statements of
 * the body those blocks are. As the header keeps its empty blocks, they stay
 * on the line of the `{`: after the `{` of a call mermaid.js needs a line break,
 * and it rejects a line that holds only such a block (docs/c4.md, Boundary
 * bodies).
 */
export function layoutC4BoundaryHead(
  source: Source,
  statement: C4BoundaryStatement,
): {
  readonly layout: AtomLayout
  readonly end: number
  readonly blocks: number
} {
  const { opening } = c4BoundaryBraces(source, statement)
  const head = layoutC4Call(source, statement, opening.range[1])
  const blocks = c4BoundaryHeadBlocks(source, statement, opening)
  const end = blocks.at(-1)?.range[1] ?? opening.range[1]
  if (blocks.length === 0) return { layout: head, end, blocks: 0 }
  const tail = collectAtoms(source, opening.range[1], end, [], [])
  return {
    layout: indentC4BeforeBody(source, blocks, {
      ...head,
      atoms: [...head.atoms, ...tail],
    }),
    end,
    blocks: blocks.length,
  }
}

/** The empty description blocks that follow the `{` of a boundary on its line. */
function c4BoundaryHeadBlocks(
  source: Source,
  statement: C4BoundaryStatement,
  opening: Token,
): C4AccDescrBlockStatement[] {
  const blocks: C4AccDescrBlockStatement[] = []
  let end = opening.range[1]
  for (const child of statement.body) {
    if (
      child.type !== "C4AccDescrBlockStatement" ||
      child.value !== null ||
      breaksLineOutsideDirectives(source, end, child.range[0])
    )
      break
    blocks.push(child)
    end = child.range[1]
  }
  return blocks
}

/** The boundary braces, outside arguments and beforeBody blocks. */
export function c4BoundaryBraces(
  source: Source,
  statement: C4BoundaryStatement,
): { readonly opening: Token; readonly closing: Token } {
  const opening = c4BoundaryOpening(source, statement)
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the closing brace of a C4 boundary",
  )
  return { opening, closing }
}

/**
 * Whether the printer writes the `{` of a boundary at `offset` after its call,
 * from a line below it, so that what follows the `{` starts a printed line of
 * its own even where the line of the source is kept.
 */
export function movesC4BoundaryBrace(source: Source, offset: number): boolean {
  /** Asks the boundaries of `statements` for the one that the `{` opens. */
  function visit(statements: readonly C4Statement[]): boolean {
    return statements.some((statement) => {
      if (statement.type !== "C4BoundaryStatement") return false
      const { opening } = c4BoundaryBraces(source, statement)
      return opening.range[0] === offset
        ? layoutC4Call(source, statement, opening.range[1]).joinedBefore?.has(
            offset,
          ) === true
        : visit(statement.body)
    })
  }

  const diagram = source.root.body
  return diagram.type === "C4Diagram" && visit(diagram.body)
}

/**
 * Whether a comment follows `offset`, the end of the `{` of a boundary, on its
 * line. mermaid.js reads the comment with the line break after it, which the
 * grammar requires after a `{` on the line of its call and not after one on a
 * line of its own (docs/c4.md, Boundary bodies). The line is the one that
 * mermaid.js reads (see `lineEndOf`): no U+2028 or U+2029 ends it.
 */
function isFollowedByCommentOnItsLine(source: Source, offset: number): boolean {
  const comment = findTriviaBetween(
    source,
    offset,
    lineEndOf(source, offset),
  ).find((item) => item.type === "Comment")
  return (
    comment !== undefined &&
    textRead(source, offset, comment.range[0]).trim() === ""
  )
}

/**
 * Where the text starts that stays on its written lines with the `{` at
 * `offset`: the start of the line of the `{`, or of the line where a
 * description block starts that reaches that line.
 */
function findKeptBraceLineStart(
  source: Source,
  blocks: readonly C4AccDescrBlockStatement[],
  offset: number,
): number {
  let start = lineStartOf(source, offset)
  for (const block of blocks.toReversed()) {
    if (block.range[0] < start && start < block.range[1])
      start = lineStartOf(source, block.range[0])
  }
  return start
}

/**
 * Lays out a call or boundary head from AST argument units. A bare prefix
 * can select bare rather than string/named lexing; whitespace-only bare
 * units have no node but still occupy a slot. Keep both facts through the
 * spacing decision (diagrams/c4.md, The keyword and argument contexts;
 * docs/c4.md, Argument spacing and Empty entries).
 */
export function layoutC4Call(
  source: Source,
  statement: C4Call,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  const opening = findTokenEndingBefore(source, end)
  let keptFrom: number | undefined
  if (statement.type === "C4BoundaryStatement" && opening?.value === "{") {
    // Joining even the first empty block on this line would take the brace
    // and its comment up to the call's line (docs/c4.md, Comments). The empty
    // blocks after the `{` stand between the two without ending its line.
    const headEnd =
      c4BoundaryHeadBlocks(source, statement, opening).at(-1)?.range[1] ??
      opening.range[1]
    if (
      isFollowedByCommentOnItsLine(source, headEnd) &&
      separatorAfterBrace(source, opening) !== "breaks-line"
    )
      keptFrom = findKeptBraceLineStart(
        source,
        statement.beforeBody,
        opening.range[0],
      )
    const previous = expectToken(
      findTokensBetween(source, start, opening.range[0]).findLast(
        (token) => token.type !== "Directive",
      ),
      "the end of a C4 boundary call",
    )
    const gap = source.text.slice(previous.range[1], opening.range[0])
    const onLaterLine =
      gap.includes("\n") &&
      gap.trim() === "" &&
      !gap.includes("\u2028") &&
      !gap.includes("\u2029")
    if (
      keptFrom === undefined &&
      (onLaterLine ||
        findLineFeedAfterDirective(
          source,
          previous.range[1],
          opening.range[0],
        ) !== undefined)
    ) {
      // The brace is structural whitespace after the complete call, even
      // when a semicolon keeps the call's own text or the first child line.
      const head = layoutC4Call(source, statement, previous.range[1])
      return alignBlockOpeningLine(
        source,
        {
          ...head,
          atoms: [...head.atoms, { start: opening.range[0], end }],
          rules: new Map([...head.rules, [opening.range[0], "space"]]),
          joinedBefore: new Set([
            ...(head.joinedBefore ?? []),
            opening.range[0],
          ]),
        },
        previous.range[0],
      )
    }
  }
  const values = collectValueNodes(statement, c4ValueNodeTypes).filter(
    (value) => value.range[1] <= end,
  )
  const namedAttributes = statement.arguments.filter(
    (argument) => argument?.type === "C4NamedAttribute",
  )
  const { atoms, innerKeyStarts, keyEnds } = splitC4KeyWords(
    source,
    splitC4EmptyEntryTokens(
      source,
      protectSemicolonPrefixes(
        source,
        start,
        end,
        collectAtoms(
          source,
          start,
          end,
          values,
          findC4NullBlocks(source, statement),
        ),
      ),
    ),
    namedAttributes,
  )
  const rules = new Map<number, GapRule>()
  const outdented = new Set<number>()
  const joinedBefore = new Set<number>()
  const keptBreaksBefore = new Set<number>()
  const { ends: adjacent } = findC4Adjacency(source, statement)
  const bareStarts = new Set<number>()
  const bareEnds = new Set<number>()
  for (const argument of statement.arguments) {
    if (argument?.type !== "C4Literal") continue
    bareStarts.add(argument.range[0])
    bareEnds.add(argument.range[1])
  }
  for (let index = 1; index < atoms.length; index++) {
    const previous = atoms[index - 1]
    const atom = atoms[index]
    // The last word of a key is no delimiter of the call, whatever it holds.
    const before = keyEnds.has(previous.end)
      ? ""
      : source.text.slice(previous.start, previous.end)
    const text = source.text.slice(atom.start, atom.end)
    const gap = source.text.slice(previous.end, atom.start)
    const sensitivePrefix =
      bareStarts.has(atom.start) &&
      (text.startsWith('"') || text.startsWith("$"))
    const afterDelimiter =
      before === "(" || before.endsWith(",") || adjacent.has(previous.end)
    const beforeComma = text.startsWith(",")
    // Preserve null units, adjacent-unit gaps and physical-line shielding.
    const inBeforeBody =
      statement.type === "C4BoundaryStatement" &&
      statement.beforeBody.some(
        (block) => block.range[0] <= atom.start && atom.end <= block.range[1],
      )
    const afterCall =
      statement.type === "C4BoundaryStatement" &&
      atom.start >= (statement.beforeBody[0]?.range[0] ?? end - 1)
    // Named keys and strings remain values. Their exterior gaps retain LF
    // without retaining columns or moving direction text onto the call line
    // (diagrams/c4.md, Direction rejection; docs/c4.md, Named attributes).
    const namedGap = namedAttributes.some(
      (argument) =>
        argument.range[0] <= previous.start && atom.end <= argument.range[1],
    )
    const breaksLine = breaksLineOutsideDirectives(
      source,
      previous.end,
      atom.start,
    )
    if (namedGap && breaksLine) keptBreaksBefore.add(atom.start)
    // Within a named attribute these are the words of its key, and no
    // delimiter of the call, whatever characters they hold.
    if (innerKeyStarts.has(atom.start)) {
      rules.set(atom.start, "space")
      continue
    }
    // A `;` that the line rule ignores between a named key or value and what
    // is beside it, other than `=`, touches it: mermaid.js reads neither the
    // `;` nor whitespace there (docs/c4.md, Named attributes).
    if (
      namedGap &&
      !breaksLine &&
      before !== "=" &&
      text !== "=" &&
      (source.ignoredSemicolons.has(atom.start) ||
        source.ignoredSemicolons.has(previous.start)) &&
      findTriviaBetween(source, previous.end, atom.start).length === 0
    ) {
      rules.set(atom.start, "none")
      continue
    }
    const keepsPhysicalLine = breaksLine && !afterCall && !namedGap
    const keepsCommaGap =
      beforeComma && !bareEnds.has(previous.end) && before !== "("
    const keepsAdjacentUnits =
      !inBeforeBody &&
      !afterCall &&
      !afterDelimiter &&
      !beforeComma &&
      before !== "$" &&
      text !== "=" &&
      before !== "=" &&
      text !== "{"
    if (
      keepsPhysicalLine ||
      sensitivePrefix ||
      keepsCommaGap ||
      keepsAdjacentUnits
    ) {
      if (gap !== "") atoms[index] = { start: previous.end, end: atom.end }
      rules.set(previous.end, "none")
      continue
    }
    if (
      afterCall &&
      (keptFrom === undefined || atom.start < keptFrom) &&
      findTriviaBetween(source, previous.end, atom.start).length === 0
    )
      joinedBefore.add(atom.start)
    if (text === "{" && atom.end === end) {
      outdented.add(atom.start)
      rules.set(atom.start, "space")
    } else if (afterDelimiter)
      rules.set(
        atom.start,
        before !== "(" && text !== ")" && !beforeComma ? "space" : "none",
      )
    else if (namedGap && (text === "=" || before === "="))
      rules.set(atom.start, "space")
    else if (
      beforeComma ||
      text === ")" ||
      before === "$" ||
      text === "=" ||
      before === "="
    )
      rules.set(atom.start, "none")
  }
  const layout = indentC4BeforeBody(
    source,
    statement.type === "C4BoundaryStatement" ? statement.beforeBody : [],
    {
      atoms,
      rules,
      outdented,
      lineBreaks: "kept",
      joinedBefore,
      keptBreaksBefore,
    },
  )
  return statement.type === "C4BoundaryStatement" && opening?.value === "{"
    ? alignBlockOpeningLine(source, layout, opening.range[0])
    : layout
}

/**
 * Whether a line ends between `from` and `to` outside the directives there. A
 * line break inside a directive stays with the directive, so the whitespace
 * beside it is that of a gap on one line (docs/c4.md, Directives).
 */
function breaksLineOutsideDirectives(
  source: Source,
  from: number,
  to: number,
): boolean {
  let at = from
  for (const item of findTriviaBetween(source, from, to)) {
    if (item.type !== "Directive") continue
    if (source.text.slice(at, item.range[0]).includes("\n")) return true
    at = item.range[1]
  }
  return source.text.slice(at, to).includes("\n")
}

/** The layout keeps a whole empty block where it holds a semicolon. */
export function keepsC4NullBlock(
  source: Source,
  block: C4AccDescrBlockStatement,
): boolean {
  return source.text.slice(...block.range).includes(";")
}

/**
 * Preserve semicolon-bearing null blocks. The text of the line is protected
 * where formatting it could change which `;` the line rule ignores (common.md,
 * Style and classDef lines; docs/c4.md, Line rule and semicolons), by
 * `protectSemicolonPrefixes`.
 */
function findC4NullBlocks(source: Source, statement: C4Call): Atom[] {
  if (statement.type !== "C4BoundaryStatement") return []
  return statement.beforeBody
    .filter((block) => keepsC4NullBlock(source, block))
    .map((block) => ({ start: block.range[0], end: block.range[1] }))
}

/**
 * The atom of the key of a named attribute as one atom for each of its words,
 * so that the gaps between them are printed as those of a call are: one space,
 * or the line break with the indentation of the call. mermaid.js draws no key:
 * a key that names a field holds no whitespace, and any other stores a value
 * that nothing reads (docs/c4.md, Named attributes). A key that holds a
 * comment or a directive stays whole. With the atoms come where each word but
 * the first of a split key starts, and where each key ends.
 */
function splitC4KeyWords(
  source: Source,
  atoms: readonly Atom[],
  namedAttributes: readonly C4NamedAttribute[],
): {
  readonly atoms: Atom[]
  readonly innerKeyStarts: ReadonlySet<number>
  readonly keyEnds: ReadonlySet<number>
} {
  const keys = new Map(
    namedAttributes.flatMap(({ key }) =>
      key === null ? [] : [[key.range[0], key.range[1]] as const],
    ),
  )
  const innerKeyStarts = new Set<number>()
  const keyEnds = new Set<number>()
  const split = atoms.flatMap((atom) => {
    const isKey = keys.get(atom.start) === atom.end
    if (isKey) keyEnds.add(atom.end)
    if (
      !isKey ||
      atom.protectedPrefix === true ||
      findTriviaBetween(source, atom.start, atom.end).length > 0
    )
      return [atom]
    const words: Atom[] = []
    let from = atom.start
    for (let at = atom.start; at <= atom.end; at++) {
      if (
        at < atom.end &&
        !isSpaceOrTab(source.text[at]) &&
        source.text[at] !== "\n"
      )
        continue
      if (from < at) words.push({ start: from, end: at })
      from = at + 1
    }
    for (const word of words.slice(1)) innerKeyStarts.add(word.start)
    return words
  })
  return { atoms: split, innerKeyStarts, keyEnds }
}

/** Expose the padding in an opening empty-entry token (tokens/c4.md). */
function splitC4EmptyEntryTokens(
  source: Source,
  atoms: readonly Atom[],
): Atom[] {
  const split: Atom[] = []
  for (const atom of atoms) {
    const token = findTokenStartingAt(source, atom.start)
    if (
      token?.type === "Punctuator" &&
      token.value.startsWith("(") &&
      token.value.endsWith(",")
    ) {
      split.push({ start: atom.start, end: atom.start + 1 })
      split.push({ start: atom.end - 1, end: atom.end })
    } else split.push(atom)
  }
  return split
}

/**
 * Title separators consume one character, unlike colon text. A multiline
 * text statement keeps its physical lines if joining would expose a
 * direction lookahead; keeping all such continuations avoids rescanning
 * values (diagrams/c4.md, Direction rejection; docs/c4.md, Direction rejection).
 */
export function layoutC4Text(source: Source, statement: C4Text): AtomLayout {
  const [start, end] = statement.range
  if (statement.type === "C4AccDescrBlockStatement") {
    // A block over several lines that holds a `;` stays as written (fixture
    // c4/description-blocks/multiline-semicolon-text); one on a line is
    // formatted like the block of any other diagram type, with its `;` where
    // the line rule reads it (docs/compatibility.md, A description block on one
    // line). A line break inside a directive is none of the lines of the block,
    // since mermaid.js removes the directive before it reads the lines.
    if (
      source.text.slice(start, end).includes(";") &&
      [...textRead(source, start, end)].some(
        (character) =>
          character === "\n" ||
          character === "\r" ||
          isLineSeparator(character),
      )
    )
      return keptAsWritten(start, end)
    // Ordinary block spacing and closing-brace alignment follow the sibling
    // diagrams. The shared layout aligns body lines and the closer while
    // preserving interior edge contacts (diagrams/c4.md, Title
    // and accessibility statements; docs/c4.md, Description blocks).
    return layoutDescriptionBlockEndingInSemicolon(
      source,
      statement,
      end,
      c4ValueNodeTypes,
      { keepsTrailingTrivia: true },
    )
  }
  if (
    source.text.slice(start, end).includes("\n") &&
    c4DirectionIn(statement.value?.value ?? "")
  )
    return keptAsWritten(start, end)
  if (
    statement.type === "C4AccTitleStatement" ||
    statement.type === "C4AccDescrStatement" ||
    (statement.type === "C4TitleStatement" &&
      statement.value !== null &&
      indentsTitleLines(source, start, statement.value))
  ) {
    const keptBreaks = findKeptBreaks(source, start, end)
    // Colon forms trim exterior whitespace; their structural trivia gaps
    // can align while retained LF still shields direction text. So can those
    // of a title that `indentsTitleLines` names; the other title forms below
    // own their additional separator whitespace (diagrams/c4.md, Title and
    // accessibility contexts; docs/c4.md, Accessibility lines and Direction
    // rejection).
    if (holdsJoiningRegion(source, start, end)) return keptAsWritten(start, end)
    const atoms = collectAtoms(
      source,
      start,
      end,
      collectValueNodes(statement, c4ValueNodeTypes),
      [],
    )
    // The whitespace at the ends of the text of a title goes, as on one line.
    if (statement.type === "C4TitleStatement" && statement.value !== null)
      trimTextAfterKeyword(
        source,
        atoms,
        statement.value.range,
        "collapsed",
        undefined,
        true,
      )
    let rules: AtomLayout["rules"] = new Map()
    if (statement.value !== null)
      rules =
        statement.type === "C4TitleStatement"
          ? new Map([[statement.value.range[0], "space"]])
          : accessibilityRules(source, {
              range: statement.range,
              value: statement.value,
            })
    return {
      atoms: keepFirstGapLineTails(source, atoms, (from, to) =>
        gapKeepsLineBreak(source, keptBreaks, from, to),
      ),
      rules,
      outdented: new Set(),
      lineBreaks: "joined",
    }
  }
  const keyword = expectToken(
    findTokenStartingAt(source, start),
    "a C4 title keyword",
  )
  const separator = keyword.range[1]
  if (
    hasTriviaBesidesTrailingDirectives(source, start, end) ||
    spansLinesThatCannotJoin(source, start, end)
  ) {
    // The text stays as written, and the directives that start it have one
    // space on each side, except in a `title` where a declared `white-space`
    // draws the blanks around them; an `accDescription` is read by the browser,
    // which drops them (docs/c4.md, Title and accDescription).
    const atoms: Atom[] = [{ start, end }]
    const { value } = statement
    if (value !== null) {
      // A title that a declared `white-space` reaches shows the blanks of the
      // text in the drawing, so nothing before its directives changes.
      const showsBlanks =
        statement.type === "C4TitleStatement" &&
        isReachedByWhiteSpace(source, ...value.range)
      replaceInAtoms(
        source,
        atoms,
        keptTextEdits(
          source,
          statement.range,
          [separator, value.range[1]],
          (line) =>
            showsBlanks
              ? []
              : trimmedTextDirectiveEdits(line, [separator, value.range[1]]),
          showsBlanks,
        ),
      )
      if (!showsBlanks && isAtLineEnd(source, end))
        spaceDirectivesEndingText(source, atoms, statement, separator + 1, end)
    }
    return { ...keptAsWritten(start, end), atoms }
  }
  // A directive against the keyword, with only directives and whitespace after
  // it, leaves no separator to split at.
  if (findClosedDirectiveRangeStartingAt(source, separator) !== undefined)
    return keptAsWritten(start, end)
  if (
    source.text[separator] === "\u2028" ||
    source.text[separator] === "\u2029"
  )
    return keptAsWritten(start, end)
  const atoms: Atom[] = [
    { start, end: separator },
    { start: separator + 1, end },
  ]
  // The whitespace after the separator is in the Db, and mermaid.js draws the
  // same text without it (docs/compatibility.md, Texts after a keyword that
  // are drawn the same).
  trimTextAfterKeyword(
    source,
    atoms,
    [separator + 1, end],
    "collapsed",
    undefined,
    true,
  )
  if (isAtLineEnd(source, end))
    spaceDirectivesEndingText(source, atoms, statement, separator + 1, end)
  return {
    atoms,
    rules: new Map([[separator + 1, "space"]]),
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/**
 * C4's lookahead uses exact case and no word boundaries, with whitespace
 * allowed before the direction (diagrams/c4.md, Direction rejection).
 */
function c4DirectionIn(text: string): boolean {
  let from = text.indexOf("direction")
  while (from !== -1) {
    const after = from + "direction".length
    let next = after
    while (next < text.length && isWhitespace(text[next])) next++
    if (
      next > after &&
      ["TB", "BT", "RL", "LR"].includes(text.slice(next, next + 2))
    )
      return true
    from = text.indexOf("direction", from + 1)
  }
  return false
}
