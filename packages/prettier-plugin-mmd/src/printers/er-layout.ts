import type {
  ErAttribute,
  ErClassDefStatement,
  ErDirectionStatement,
  ErEntityReference,
  ErEntityStatement,
  ErLiteral,
  ErRelationshipStatement,
  ErStatement,
  ErStyleStatement,
  ErSubgraphStatement,
  Node,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { gapEditsOnLine } from "./atoms.ts"
import {
  changesIgnoredSemicolonsWithout,
  findKeptBreaks,
  findStyleTerminator,
  gapKeepsLineBreak,
  findSeparatorDroppedWithTerminator,
  findSeparatorEndingStyle,
  findSeparatorRunStart,
  holdsJoiningRegion,
  isDroppedSemicolon,
  isFirstOnItsLine,
  joinsIntoUnreadDirectionLine,
  lineEndOf,
  lineStartOf,
  spansKeptBreaks,
  keepsBreakBetweenBraces,
  spansLines,
} from "./kept-lines.ts"
import {
  collectAtoms,
  collectValueNodes,
  emptyBracesRule,
  expectToken,
  expectValue,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutDescriptionBlock,
  spansLinesThatCannotJoin,
  toAsciiLowerCase,
} from "./layout.ts"
import { printAsWritten } from "./lines.ts"
import {
  followsSplitKeyword,
  holdsAttributeTildeBefore,
  isDirectionBroughtToTheColon,
  isErLineKept,
  gapEndsTildeWord,
} from "./er-kept-lines.ts"
import { sharesLinesWithSemicolonOrPercents } from "./accessibility-lines.ts"
import { findNodes, readOnce, readOnceEach } from "./collections.ts"
import type { Source } from "./source.ts"
import { findQuotesReadAsSingle } from "./tag-attributes.ts"
import { isWordKeptAfterNumber, printedToken } from "./spelling.ts"
import {
  accessibilityRules,
  addClassListRules,
  classStatementRules,
  directionRules,
  findStyleAtomEnd,
  printStyleUnitSpacing,
  styleStatementRules,
  styleUnitsCanCompact,
  printsEveryColonSpaced,
} from "./statement-rules.ts"
import {
  findFirstIndex,
  isDigit,
  findStructuralToken,
  findStructuralTokenEndingBefore,
  previousRead,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
  findTriviaAt,
  isLineSeparator,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  isWordCharacter,
  findCoveringRange,
} from "./source.ts"

/**
 * The node types of an ER diagram whose text is a value, printed as written:
 * the names, the keys, the strings, the texts of styles and accessibility
 * statements, and the text that mermaid.js does not read. They have no child
 * fields; `tests/value-nodes.test.ts` checks that every other such node type
 * is left out on purpose.
 */
export const erValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "ErIdentifier",
  "ErLiteral",
  "ErIgnoredText",
])

/** A statement that holds no other statement and no attribute block. */
export type ErSimpleStatement = Exclude<
  ErStatement,
  ErSubgraphStatement | ErEntityStatement
>

/** A statement, with the kind of statement it is. */
export type ClassifiedErStatement =
  | { readonly kind: "subgraph"; readonly statement: ErSubgraphStatement }
  | { readonly kind: "entity"; readonly statement: ErEntityStatement }
  | { readonly kind: "simple"; readonly statement: ErSimpleStatement }

/**
 * Which kind of statement a node is: a subgraph, whose body holds
 * statements; an entity statement, which may have a block of attributes; or
 * a statement that holds neither; null for a node that is no statement of an
 * ER diagram. The kinds are decided here only. Every statement type is
 * listed, the node of each case is checked against the type of its kind, and
 * the check after the cases fails when a statement type of the tree is not
 * listed.
 */
export function classifyErStatement(node: ErStatement): ClassifiedErStatement
export function classifyErStatement(
  node: MermaidAst,
): ClassifiedErStatement | null
export function classifyErStatement(
  node: MermaidAst,
): ClassifiedErStatement | null {
  switch (node.type) {
    case "ErSubgraphStatement":
      return { kind: "subgraph", statement: node }
    case "ErEntityStatement":
      return { kind: "entity", statement: node }
    case "ErRelationshipStatement":
    case "ErDirectionStatement":
    case "ErClassDefStatement":
    case "ErClassStatement":
    case "ErStyleStatement":
    case "ErAccTitleStatement":
    case "ErAccDescrStatement":
    case "ErAccDescrBlockStatement":
      return { kind: "simple", statement: node }
    default:
      node satisfies Exclude<MermaidAst, ErStatement>
      return null
  }
}

/**
 * Whether an entity statement is printed with its attribute block as a
 * block: the block holds an attribute or an item that mermaid.js does not
 * read, or a line break between its braces, whether it holds a comment or a
 * directive or nothing but whitespace. So an empty block over several lines is
 * a block too, and where the line of the entity stays as written, it is
 * printed as any block is: the entity stays on its line, and the `}` follows
 * the `{` with one space (see `isEmptyAttributeBlock`; docs/er.md, Attribute
 * blocks). A block without attributes on one line keeps its comments and
 * directives on that line, and is printed as one statement.
 */
export function hasAttributeBlock(
  source: Source,
  statement: ErEntityStatement,
): boolean {
  if (statement.attributes === null) return false
  if (statement.attributes.length > 0) return true
  const { opening, closing } = findAttributeBraces(source, statement)
  return keepsBreakBetweenBraces(source, opening, closing)
}

/**
 * Where the text starts that the line rule reads together with the `{` at
 * `brace` on its printed line: at the statement, or at the start of its line
 * where the line keeps its statements, and after the last U+2028 or U+2029
 * before the `{`, which ends what the rule reads. One that mermaid.js removes
 * with a directive or a comment line ends nothing.
 */
function findStartReadWithBrace(
  source: Source,
  statement: ErEntityStatement,
  brace: number,
): number {
  const start = isErLineKept(source, brace)
    ? lineStartOf(source, brace)
    : statement.range[0]
  for (
    let offset = previousRead(source, brace);
    offset >= start;
    offset = previousRead(source, offset)
  ) {
    if (isLineSeparator(source.text[offset])) return offset + 1
  }
  return start
}

/** An entity statement with an empty attribute block, and its braces. */
type EmptyBlock = ReturnType<typeof findAttributeBraces> & {
  readonly statement: ErEntityStatement
}

/**
 * The empty attribute blocks of a diagram, those that come to one printed line
 * where they are printed as `{}` together: the later one opens on the line of
 * the `}` of the earlier one, and that line keeps its statements.
 */
function groupBlocksByPrintedLine(
  source: Source,
  statements: readonly ErStatement[],
): EmptyBlock[][] {
  const lines: EmptyBlock[][] = []
  for (const statement of statements) {
    if (
      statement.type !== "ErEntityStatement" ||
      !isEmptyAttributeBlock(source, statement)
    ) {
      continue
    }
    const block = { statement, ...findAttributeBraces(source, statement) }
    const line = lines.at(-1)
    const previous = line?.at(-1)
    const opening = block.opening.range[0]
    if (
      previous !== undefined &&
      isErLineKept(source, opening) &&
      lineStartOf(source, opening) ===
        lineStartOf(source, previous.closing.range[0])
    ) {
      line?.push(block)
    } else lines.push([block])
  }
  return lines
}

/**
 * The spacing that the printer gives the statements from `start` to `end`,
 * where the empty attribute blocks `blocks` are printed as `{}`: the offsets
 * before which it adds a space, and those of the spaces and tabs that it takes
 * out, in the gaps of the statements and between the braces.
 */
function findPrintedSpacing(
  source: Source,
  statements: readonly ErStatement[],
  blocks: readonly EmptyBlock[],
  start: number,
  end: number,
): { readonly spaced: Set<number>; readonly unspaced: Set<number> } {
  const spaced = new Set<number>()
  const unspaced = new Set<number>()

  /** Adds the spaces and tabs from `from` to `to` to those taken out. */
  function takeOut(from: number, to: number): void {
    for (let offset = from; offset < to; offset++) {
      if (isSpaceOrTab(source.text[offset])) unspaced.add(offset)
    }
  }

  for (const { opening, closing } of blocks) {
    takeOut(opening.range[1], closing.range[0])
  }
  // The statements are in source order, and the one before the first that
  // starts from `start` on can reach into the text.
  const first = findFirstIndex(statements, ({ range }) => range[0] >= start)
  for (let index = Math.max(first - 1, 0); index < statements.length; index++) {
    const statement = statements[index]
    const [from, to] = statement.range
    if (from >= end) break
    if (to <= start) continue
    const layout = layoutOnPrintedLine(source, statement)
    for (
      let line = lineStartOf(source, Math.max(start, from));
      line < Math.min(end, to);
      line = lineEndOf(source, line) + 1
    ) {
      for (const { range, replacement } of gapEditsOnLine(
        source,
        layout,
        line,
      )) {
        if (replacement === "") takeOut(...range)
        else if (range[0] === range[1]) spaced.add(range[1])
      }
    }
  }
  return { spaced, unspaced }
}

/**
 * The layout of the part of a statement that can stand on a line with other
 * statements: the line that opens a subgraph or an attribute block, or the
 * whole statement.
 */
function layoutOnPrintedLine(
  source: Source,
  statement: ErStatement,
): AtomLayout {
  const classified = classifyErStatement(statement)
  if (classified.kind === "subgraph") {
    return layoutSubgraphOpening(
      source,
      classified.statement,
      findSubgraphHeaderEnd(source, classified.statement),
    )
  }
  if (
    classified.kind === "entity" &&
    hasAttributeBlock(source, classified.statement)
  ) {
    return layoutBlockOpening(
      source,
      classified.statement,
      findAttributeBraces(source, classified.statement).opening,
    )
  }
  return layoutErStatement(source, classified.statement, statement.range[1])
}

/**
 * The statements of one printed line whose empty attribute block stays over its
 * lines because, printed as that line, the line rule of mermaid.js would ignore
 * another `;`. The line is read from `findStartReadWithBrace` to the end of the
 * line of the last `}`, with the spacing that the printer gives it (see
 * `findPrintedSpacing`) and with the space before the `{` of each block that
 * stands over lines (`spansLinesThatCannotJoin`, the one decision about
 * joining lines).
 */
function findBlocksKeptByLineRule(
  source: Source,
  statements: readonly ErStatement[],
  blocks: readonly EmptyBlock[],
): ErEntityStatement[] {
  const overLines = blocks.filter(({ opening, closing }) =>
    spansLines(source, opening.range[0], closing.range[1]),
  )
  // Blocks that stand on one line stay on it.
  if (overLines.length === 0) return []
  const [first] = blocks
  const start = findStartReadWithBrace(
    source,
    first.statement,
    first.opening.range[0],
  )
  const end = blocks[blocks.length - 1].closing.range[1]
  const { spaced, unspaced } = findPrintedSpacing(
    source,
    statements,
    blocks,
    start,
    lineEndOf(source, end - 1),
  )
  for (const { opening } of overLines) spaced.add(opening.range[0])
  const changes = spansLinesThatCannotJoin(source, start, end, {
    // The blocks hold no comment or directive, and those around them stay.
    ignoresTrivia: true,
    spaced,
    unspaced,
  })
  return changes ? overLines.map(({ statement }) => statement) : []
}

/** `findBlocksKeptByLineRule` of every printed line, found once for a diagram. */
const findStatementsKeptByLineRule = readOnceEach(
  (source: Source, diagram: Node): ReadonlySet<ErEntityStatement> => {
    const statements = findNodes(
      diagram,
      (node): node is ErStatement => classifyErStatement(node) !== null,
    )
    return new Set(
      groupBlocksByPrintedLine(source, statements).flatMap((blocks) =>
        findBlocksKeptByLineRule(source, statements, blocks),
      ),
    )
  },
)

/**
 * Whether an entity statement has an empty attribute block over several lines
 * that stays over them. The `{}` that it is otherwise printed as puts the `}`
 * and what follows it on the closing line on the line of the `{`, and the
 * joined line is not read as the two lines were:
 *
 * - The line rule of mermaid.js ignores the last `;` of a line that matches
 *   it, so in the joined line it can ignore another `;` than it does in each of
 *   the lines on their own (`findBlocksKeptByLineRule`; common.md, The `style`
 *   and `classDef` lines).
 * - A direction line takes the whole line that it stands on, so one that stays
 *   on the line of the `}` would take the entity with it once the two lines are
 *   one (diagrams/er.md, The statement context).
 * - The oldest versions that count read the text after a `~` in an attribute
 *   block with a rule that takes the longer, the longer the line is, so a line
 *   that stays as written and holds such a `~` before the `{` could become one
 *   that they do not draw (`holdsAttributeTildeBefore`).
 * - A `~` word of an attribute before the block can run on to a `~` after the
 *   `}` (`gapEndsTildeWord`).
 *
 * The statement is then printed as written (docs/er.md, Attribute blocks).
 */
export function keepsEmptyBlockLines(
  source: Source,
  statement: ErEntityStatement,
): boolean {
  if (!hasAttributeBlock(source, statement)) return false
  if (!isEmptyAttributeBlock(source, statement)) return false
  const { opening, closing } = findAttributeBraces(source, statement)
  return (
    findStatementsKeptByLineRule(source, source.root).has(statement) ||
    gapEndsTildeWord(source, opening.range[1], closing.range[0]) ||
    keepsDirectionLineAfter(source, closing) ||
    (isErLineKept(source, opening.range[0]) &&
      holdsAttributeTildeBefore(source, opening.range[0]))
  )
}

/** Where the direction statements of an ER diagram start, in source order. */
const findDirectionStarts = readOnce((diagram) =>
  findNodes(diagram, (node) => node.type === "ErDirectionStatement").map(
    ({ range }) => range[0],
  ),
)

/**
 * Whether a direction line follows the `}` `closing` on its line and stays
 * there, the line being one that is kept.
 */
function keepsDirectionLineAfter(source: Source, closing: Token): boolean {
  if (!isErLineKept(source, closing.range[0])) return false
  const starts = findDirectionStarts(source.root)
  const next = starts.at(
    findFirstIndex(starts, (start) => start >= closing.range[1]),
  )
  return next !== undefined && next < lineEndOf(source, closing.range[0])
}

/**
 * Whether an entity statement has an attribute block whose `}` lies on a later
 * line than its `{`, after text that a joining region cuts: mermaid.js reads
 * the text up to the `{` as one line, which is printed as written up to the gap
 * before the `{`, and the attributes and the `}` lie outside that line, so they
 * are printed as the block of any entity, also where the entity stands after
 * another statement on the line (docs/er.md, Multi-line statements).
 */
export function isBlockAfterJoinedLine(
  source: Source,
  statement: ErEntityStatement,
): boolean {
  if (statement.attributes === null) return false
  const { opening, closing } = findAttributeBraces(source, statement)
  return (
    lineStartOf(source, closing.range[0]) !==
      lineStartOf(source, opening.range[0]) &&
    holdsJoiningRegion(
      source,
      lineStartOf(source, statement.range[0]),
      opening.range[0],
    )
  )
}

/**
 * Whether an entity statement has an empty attribute block: nothing but
 * whitespace and line breaks between its braces. One is printed as `{}` unless
 * it stays over its lines (`keepsEmptyBlockLines`; docs/er.md, Attribute
 * blocks).
 */
export function isEmptyAttributeBlock(
  source: Source,
  statement: ErEntityStatement,
): boolean {
  if (statement.attributes === null || statement.attributes.length > 0) {
    return false
  }
  const { opening, closing } = findAttributeBraces(source, statement)
  return (
    findTriviaBetween(source, opening.range[1], closing.range[0]).length === 0
  )
}

/**
 * The range before the `}` of an empty attribute block over several lines,
 * and whether its replacement starts with a line break. Spaces, tabs, and line
 * feeds, and every other whitespace character but U+2028 and U+2029, between
 * the braces become one line break: whitespace and empty lines in a block do
 * not decide why a stretch stays as written. Otherwise only spaces and tabs
 * before the `}` on its line are replaced, or null when another character
 * precedes it. Replacing this range aligns the `}` with the entity
 * (docs/er.md, Attribute blocks).
 */
export function findEmptyBlockClosingGap(
  source: Source,
  statement: ErEntityStatement,
): { readonly range: Range; readonly startsWithLineBreak: boolean } | null {
  if (
    !hasAttributeBlock(source, statement) ||
    !isEmptyAttributeBlock(source, statement)
  ) {
    return null
  }
  const { opening, closing } = findAttributeBraces(source, statement)
  const between = source.text.slice(opening.range[1], closing.range[0])
  if (
    [...between].every(
      (character) =>
        isWhitespace(character) &&
        character !== "\u2028" &&
        character !== "\u2029",
    )
  ) {
    return {
      range: [opening.range[1], closing.range[0]],
      startsWithLineBreak: true,
    }
  }
  const indentation = between.slice(between.lastIndexOf("\n") + 1)
  return [...indentation].every(isSpaceOrTab)
    ? {
        range: [closing.range[0] - indentation.length, closing.range[0]],
        startsWithLineBreak: false,
      }
    : null
}

/** The `{` and the `}` of the attribute block of an entity statement. */
export function findAttributeBraces(
  source: Source,
  statement: ErEntityStatement,
): { readonly opening: Token; readonly closing: Token } {
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `}` of an attribute block",
  )
  expectValue(closing, "}")
  const opening = expectToken(
    findTokensBetween(source, statement.range[0], closing.range[0]).find(
      (token) => isStructural(source, token) && token.value === "{",
    ),
    "the `{` of an attribute block",
  )
  return { opening, closing }
}

/**
 * Whether a unit that starts with a `-` touches the keyword before it, as in
 * `class-A a`, `subgraph-x`, and `end-x`. The lexer of the pinned version ends a
 * keyword at a `-`, so these are `class` and the id `-A`, and so on; a version
 * that counts reads `class-A` as one name and rejects `class -A a`, and some
 * read `subgraph-x` and `end-x` as entities and draw them differently from
 * `subgraph -x` and `end` with `-x`, so no space is set between them (the
 * statements `class`, `subgraph`, and `end` only: no version tells `classDef-x`
 * from `classDef -x`; docs/compatibility.md, Forms kept for versions of
 * mermaid.js that count; docs/er.md, Whitespace between tokens).
 */
export function touchesKeywordWithDash(source: Source, start: number): boolean {
  if (source.text[start] !== "-") return false
  const keywordEnd = previousRead(source, start) + 1
  const before = findTokenEndingBefore(source, keywordEnd)
  return before?.type === "Keyword" && before.range[1] === keywordEnd
}

/** Sets no gap before the units that `touchesKeywordWithDash` finds. */
function keepKeywordDashTouching(
  source: Source,
  atoms: readonly Atom[],
  rules: Map<number, GapRule>,
): void {
  for (const atom of atoms) {
    if (touchesKeywordWithDash(source, atom.start))
      rules.set(atom.start, "none")
  }
}

/**
 * The layout of the line that opens a subgraph: its keyword, name, and title
 * with its brackets, up to the end of the title or of the name. The empty
 * description blocks that may follow stand on the line as statements of the
 * body (see `findErKeptLines`).
 *
 * The name stands after one space, the `[` of the title touches it, with
 * nothing inside its brackets, and its names are separated by one space,
 * written touching or not: mermaid.js joins them with one space
 * (docs/er.md, Subgraphs).
 */
export function layoutSubgraphOpening(
  source: Source,
  statement: ErSubgraphStatement,
  end: number,
): AtomLayout {
  if (holdsJoiningRegion(source, statement.range[0], end)) {
    // A comment line cuts in, after a U+2028 or U+2029, and the line goes on
    // after it. The line is kept as written (docs/compatibility.md, A
    // comment line after U+2028 or U+2029).
    return keptAsWritten(statement.range[0], end)
  }
  // The keyword and a name that a whitespace character that is no space or
  // tab (a U+2028, a U+2029, a U+00A0, ...) or a character outside ASCII
  // separates from it are one name to a version that counts, so no space is
  // set between them (docs/er.md, Subgraphs).
  const rules = new Map<number, GapRule>([
    [
      statement.id.range[0],
      followsSplitKeyword(source, statement.id.range[0]) ? "none" : "space",
    ],
  ])
  if (statement.title !== null) {
    const opening = expectToken(
      findStructuralToken(source, statement.id.range[1]),
      "the `[` of a subgraph title",
    )
    expectValue(opening, "[")
    rules.set(opening.range[0], "none")
    for (const [index, name] of statement.title.entries()) {
      rules.set(name.range[0], index === 0 ? "none" : "space")
    }
    const closing = expectToken(
      findStructuralToken(source, statement.title.at(-1)?.range[1] ?? end),
      "the `]` of a subgraph title",
    )
    expectValue(closing, "]")
    rules.set(closing.range[0], "none")
  }
  const atoms = collectAtoms(
    source,
    statement.range[0],
    end,
    collectValueNodes(statement, erValueNodeTypes).filter(
      (value) => value.range[1] <= end,
    ),
    [],
  )
  keepKeywordDashTouching(source, atoms, rules)
  return {
    atoms,
    rules,
    outdented: new Set(),
    lineBreaks: "kept",
    writtenGapsBefore: ignoredKeywordGaps(source, atoms),
  }
}

/**
 * The gap after `class` or `subgraph` when it holds an ignored `;`.
 * The line rule removes that character before the lexer tests the keyword
 * boundary, so the whole gap keeps its contacts (diagrams/er.md, The
 * statement context; docs/er.md, Statements one per line).
 */
function ignoredKeywordGaps(
  source: Source,
  atoms: readonly Atom[],
): ReadonlySet<number> {
  const [keyword, name] = atoms
  if (keyword === undefined || name === undefined) return new Set()
  return findTokensBetween(source, keyword.end, name.start).some((token) =>
    source.ignoredSemicolons.has(token.range[0]),
  )
    ? new Set([name.start])
    : new Set()
}

/** The `end` that closes a subgraph: its last token. */
export function findSubgraphEnd(
  source: Source,
  statement: ErSubgraphStatement,
): Token {
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `end` of a subgraph",
  )
  if (toAsciiLowerCase(closing.value) !== "end") {
    throw new Error(
      `prettier-plugin-mmd: expected the \`end\` of a subgraph, found ${JSON.stringify(closing.value)} at offset ${closing.range[0]}`,
    )
  }
  return closing
}

/**
 * Where the line that opens a subgraph ends: at its title, or at its name.
 * The body of the subgraph starts there.
 */
export function findSubgraphHeaderEnd(
  source: Source,
  statement: ErSubgraphStatement,
): number {
  if (statement.title === null) return statement.id.range[1]
  const closing = expectToken(
    findStructuralToken(source, statement.title.at(-1)?.range[1] ?? 0),
    "the `]` of a subgraph title",
  )
  expectValue(closing, "]")
  return closing.range[1]
}

/**
 * Whether a joining region joins the line that opens an attribute block, from
 * the start of that line to the `{`.
 */
export function opensJoinedLine(
  source: Source,
  statement: ErEntityStatement,
  opening: Token,
): boolean {
  return holdsJoiningRegion(
    source,
    lineStartOf(source, statement.range[0]),
    opening.range[1],
  )
}

/**
 * The layout of the line that opens an attribute block, from the start of
 * the entity statement to the end of its `{`: its name, alias, and classes.
 * One space stands before the `{` (docs/er.md, Attribute blocks).
 */
export function layoutBlockOpening(
  source: Source,
  statement: ErEntityStatement,
  opening: Token,
): AtomLayout {
  // On a line that a region joins, the name, the alias, and the classes are
  // printed as written: the whitespace between them is inside what mermaid.js
  // reads as one line. The gap before the `{` is no part of them, unless a
  // region lies in it.
  const headEnd = opensJoinedLine(source, statement, opening)
    ? findStructuralTokenEndingBefore(source, opening.range[0])?.range[1]
    : undefined
  if (
    headEnd !== undefined &&
    holdsJoiningRegion(source, headEnd, opening.range[0])
  ) {
    return keptAsWritten(statement.range[0], opening.range[1])
  }
  const rules = entityHeaderRules(source, statement)
  rules.set(opening.range[0], "space")
  return {
    atoms: collectAtoms(
      source,
      statement.range[0],
      opening.range[1],
      collectValueNodes(statement, erValueNodeTypes).filter(
        (value) => value.range[1] <= opening.range[0],
      ),
      headEnd === undefined
        ? []
        : [
            {
              start: statement.range[0],
              end: headEnd,
              doc: printAsWritten(source, statement.range[0], headEnd),
            },
          ],
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * The line on which the styles of the statement that starts at `start` begin,
 * where they stay as written for a `;`: one on the statement's lines that the
 * line rule ignores and that the printer keeps, which the rule could ignore no
 * longer with a space added after a `:`. A `;` that stays on a line of which
 * the rule ignores none is read the same whatever spaces the styles get
 * (docs/er.md, Styles and classes).
 */
function findLinesKeepingStyles(
  source: Source,
  start: number,
  styles: readonly Node[],
): ReadonlySet<number> {
  const end = lineEndOf(source, styles[styles.length - 1].range[1])
  for (let at = lineStartOf(source, start); at < end; at++) {
    // One whose removal would let the rule ignore another `;` stays, too.
    if (
      source.ignoredSemicolons.has(at) &&
      (!isDroppedSemicolon(source, at) ||
        changesIgnoredSemicolonsWithout(source, at))
    )
      return new Set([lineStartOf(source, styles[0].range[0])])
  }
  return new Set()
}

/**
 * The layout of a statement that is printed on one line, from its start to
 * `end` (the end of its range): a statement that holds no other, and an
 * entity statement without an attribute block (see `hasAttributeBlock`).
 *
 * - A statement written over several lines stands on one line where the
 *   lexer reads the line break as whitespace, which it does only after the
 *   `:` of `accTitle` and `accDescr`, between `direction` and its value, and
 *   inside the statements of the style context (diagrams/er.md, The
 *   statement context); comments and directives keep line breaks while
 *   structural continuations align. The lines of an `accDescr`
 *   block keep their line breaks and align one level inside the statement,
 *   except the lines of a text that can name what a subgraph holds
 *   (`holdsKeptMemberText`).
 * - A relationship has one space around its three units and its `:`
 *   (docs/er.md, Relationship spacing).
 * - The classes after `:::` and in the lists of `class`, `classDef`, and
 *   `style` statements are separated by `,` without whitespace
 *   (docs/er.md, Entities and Styles and classes).
 */
export function layoutErStatement(
  source: Source,
  statement: ErSimpleStatement | ErEntityStatement,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  if (statement.type === "ErAccDescrBlockStatement") {
    return layoutDescriptionBlock(source, statement, end, erValueNodeTypes)
  }
  // The line breaks after a U+2028 or U+2029 that the printer drops from the
  // end of the last style are no line breaks of the statement: only whitespace
  // and comment lines that mermaid.js removes follow it (`findDroppedSeparator`).
  // Neither are those that go with a dropped `;` after directives.
  const written =
    statement.type === "ErStyleStatement" ||
    statement.type === "ErClassDefStatement"
      ? statement.styles
      : []
  const last = written.at(-1)
  const separator =
    last === undefined
      ? -1
      : findDroppedSeparator(source, last, statement.range[1])
  const readEnd =
    separator < 0
      ? (findDirectivesEndBeforeDroppedSemicolon(source, statement) ?? end)
      : separator
  const styles = withoutDroppedSeparator(source, written, statement.range[1])
  const printsColonsSpaced = printsEveryColonSpaced(
    source,
    start,
    readEnd,
    styles,
  )
  const keptBreaks = findKeptBreaks(source, start, readEnd, printsColonsSpaced)
  const keepsLineBreaks = spansKeptBreaks(source, keptBreaks, start, readEnd)
  if (keepsLineBreaks && holdsJoiningRegion(source, start, readEnd)) {
    return keptAsWritten(start, end)
  }
  if (
    (statement.type === "ErStyleStatement" ||
      statement.type === "ErClassDefStatement") &&
    joinsIntoUnreadDirectionLine(
      source,
      [start, readEnd],
      styles,
      keptBreaks,
      // The styles of the lines after the first are read as styles there.
      lineEndOf(source, start),
    )
  ) {
    return keptAsWritten(start, end)
  }
  // The text of a statement that is brought to its `:` makes a direction line
  // when it is read after an indentation (see `isDirectionBroughtToTheColon`).
  // A statement that follows another on its line stays as written where it
  // cannot take a line of its own at the first column.
  if (
    isDirectionBroughtToTheColon(source, statement) &&
    !isFirstOnItsLine(source, start) &&
    sharesLinesWithSemicolonOrPercents(source, statement)
  ) {
    return keptAsWritten(start, end)
  }
  const kept = findKeptStretches(source, statement)
  // A statement with a kept line break and a `;` keeps its styles as written:
  // printing them changes whether joining its lines is safe, so a second pass
  // would join them. Without a `;`, the line rule ignores nothing, and the
  // line breaks beside comments and directives are kept either way.
  const printsStyles =
    styles.length > 0 &&
    (!keepsLineBreaks || !holdsKeptSemicolon(source, start, end)) &&
    // Lines that are joined because the printed colons are spaced need them
    // spaced; a comment or a directive before the first style, or between two
    // of them, leaves the styles as they are read.
    ((printsColonsSpaced && spansLines(source, start, readEnd)) ||
      styleUnitsCanCompact(
        source,
        styles[0].range[0],
        styles[styles.length - 1].range[1],
        styles,
        false,
        undefined,
        findLinesKeepingStyles(source, start, styles),
      ))
  if (printsStyles)
    for (const [index, style] of styles.entries()) {
      const unitEnd = findStyleAtomEnd(source, written[index])
      kept.push({
        start: style.range[0],
        end: unitEnd,
        doc: [
          printStyleUnitSpacing(source, style),
          unitEnd === written[index].range[1]
            ? ""
            : printAsWritten(source, written[index].range[1], unitEnd),
        ],
      })
    }
  const atoms = collectAtoms(
    source,
    start,
    end,
    // A U+2028 or a U+2029 that is dropped with the `;` is left out of the last
    // style also where the styles stay as written.
    collectValueNodes(
      !("styles" in statement) ||
        separator < 0 ||
        findStyleTerminator(source, statement.range[1]) < 0
        ? statement
        : { ...statement, styles },
      erValueNodeTypes,
    ),
    kept,
  )
  const rules = statementRules(source, statement, printsStyles)
  if (statement.type === "ErClassStatement")
    keepKeywordDashTouching(source, atoms, rules)
  return {
    atoms: keepFirstGapLineTails(source, atoms, (from, to) =>
      gapKeepsLineBreak(source, keptBreaks, from, to),
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "joined",
    printsColonsSpaced,
    writtenGapsBefore:
      statement.type === "ErClassStatement"
        ? ignoredKeywordGaps(source, atoms)
        : statement.type === "ErDirectionStatement"
          ? quotedDirectionGaps(source, statement, atoms)
          : undefined,
  }
}

/**
 * The pairs of `"` on one line of an ER diagram as the oldest version that
 * counts reads it: `all` of them, which hold a name, an alias, a role, or a
 * comment of an attribute, and the `names` among them, outside an attribute
 * block and after neither `:` nor `[`. It pairs the
 * `"` in order from the start of the diagram, except those that it reads into
 * something longer: the value of `accTitle:` and of `accDescr:`, which runs to
 * the end of the line, an `accDescr {` block, which runs to its `}`, and in an
 * attribute block a word of two `~` or more, which runs through the last `~` of
 * its line. A `"` that is read as `'` pairs with none (docs/er.md, Direction).
 */
const findOneLinePairsOfOldest = readOnceEach(
  (
    source: Source,
    diagram: Node,
  ): { readonly all: readonly Range[]; readonly names: readonly Range[] } => {
    const single = findQuotesReadAsSingle(source)
    const offsets: number[] = []
    for (let at = diagram.range[0]; at < source.text.length; at++)
      if (findCoveringRange(source.removed, at) === undefined) offsets.push(at)
    const text = offsets
      .map((at) => (single.has(at) ? "'" : source.text.charAt(at)))
      .join("")
    const all: Range[] = []
    const names: Range[] = []
    // The last unit outside an attribute block that is not whitespace.
    let previous = ""
    let inBlock = false
    // Where the part of a line of an attribute block that is left to read
    // starts: its start, or what follows a `{` or a comment on it.
    let blockLine = 0
    let at = 0
    while (at < text.length) {
      const character = text.charAt(at)
      // A word of `~` matters here only where it takes a `"` or a `}`.
      if (
        inBlock &&
        (character === '"' || character === "}") &&
        isInTildeWord(text, blockLine, at)
      ) {
        at++
      } else if (character === '"') {
        const close = text.indexOf('"', at + 1)
        // The oldest version rejects a `"` that pairs with none, and so
        // draws no name.
        if (close < 0) return { all: [], names: [] }
        if (!text.slice(at, close).includes("\n")) {
          const pair: Range = [offsets[at], offsets[close] + 1]
          all.push(pair)
          if (!inBlock && previous !== ":" && previous !== "[") names.push(pair)
        }
        if (inBlock) blockLine = close + 1
        else previous = character
        at = close + 1
      } else if (inBlock) {
        if (character === "}") inBlock = false
        at++
        if (endsOldestLine(character)) blockLine = at
      } else {
        const end = endOfOldestUnit(text, at)
        const unit = text.slice(at, end)
        if (unit === "{") {
          inBlock = true
          blockLine = end
        }
        if (!isWhitespace(character)) previous = unit
        at = end
      }
    }
    return { all, names }
  },
)

/**
 * Whether the character at `at` of an attribute block belongs to a word that
 * the oldest version that counts reads through the last `~` of its line, which
 * needs two `~` from `from` on.
 */
function isInTildeWord(text: string, from: number, at: number): boolean {
  let end = at
  while (end < text.length && !endsOldestLine(text.charAt(end))) end++
  const line = text.slice(from, end)
  const last = line.lastIndexOf("~")
  return last > at - from && line.indexOf("~") < last
}

/** Whether a word of an attribute block stops before a character. */
function endsOldestLine(character: string): boolean {
  return character === "\n" || character === "\r" || isLineSeparator(character)
}

/**
 * The units of two characters that the oldest version that counts reads before
 * a word and that hold or end before a `{`, which alone opens an attribute
 * block.
 */
const oldestMarks = ["}|", "||", "o|", "o{", "|{"]

/**
 * The cardinalities and relationship types that the oldest version that counts
 * reads before a word, where no ASCII letter, digit, or `_` follows: it reads
 * `one--o{` as `one`, `--`, and `o{`, not as a word and a `{`. A longer one
 * stands before a shorter one that it starts with.
 */
const oldestKeywords = [
  "one or zero",
  "one or more",
  "one or many",
  "zero or one",
  "zero or more",
  "zero or many",
  "only one",
  "optionally to",
  "many",
  "one",
  "to",
  "u",
  "}o",
  "|o",
]

/**
 * Where the unit that the oldest version that counts reads at `at`, outside an
 * attribute block and a pair of `"`, ends: an accessibility statement with its
 * value, a mark or a keyword of a relationship, a word, or one character.
 */
function endOfOldestUnit(text: string, at: number): number {
  const keyword = toAsciiLowerCase(text.slice(at, at + "accTitle".length))
  if (keyword === "acctitle" || keyword === "accdescr") {
    let mark = at + keyword.length
    while (mark < text.length && isWhitespace(text.charAt(mark))) mark++
    if (text.charAt(mark) === ":") {
      let value = mark + 1
      while (value < text.length && isWhitespace(text.charAt(value))) value++
      const end = text.indexOf("\n", value)
      return end < 0 ? text.length : end
    }
    if (keyword === "accdescr" && text.charAt(mark) === "{") {
      const close = text.indexOf("}", mark + 1)
      return close < 0 ? text.length : close + 1
    }
  }
  const head = toAsciiLowerCase(text.slice(at, at + "optionally to".length))
  const unit =
    oldestMarks.find((mark) => head.startsWith(mark)) ??
    oldestKeywords.find(
      (word) =>
        head.startsWith(word) && !isWordCharacter(text[at + word.length]),
    )
  if (unit !== undefined) return at + unit.length
  const first = text.charAt(at)
  if (!isWordCharacter(first) || isDigit(first)) return at + 1
  let end = at + 1
  while (isWordCharacter(text[end]) || text[end] === "-") end++
  return end
}

/**
 * Whether the stretch from `from` to `to` of a direction line of an ER diagram,
 * which the oldest version that counts reads as entities, lies between two `"`
 * there, so that a run of its text stays as written (see
 * `findOneLinePairsOfOldest`).
 */
export function isInQuotedDirectionText(
  source: Source,
  statement: Node,
  from: number,
  to: number,
): boolean {
  if (statement.type !== "ErDirectionStatement") return false
  const { all } = findOneLinePairsOfOldest(source, source.root.body)
  return findCoveringRange(all, from, to) !== undefined
}

/**
 * Whether the stretch is part of a name there. Beside `direction` and beside
 * its value, whitespace stays only in a name.
 */
export function isInQuotedDirectionName(
  source: Source,
  statement: Node,
  from: number,
  to: number,
): boolean {
  if (statement.type !== "ErDirectionStatement") return false
  const { names } = findOneLinePairsOfOldest(source, source.root.body)
  return findCoveringRange(names, from, to) !== undefined
}

/** The gaps of a direction line that can be part of a name. */
function quotedDirectionGaps(
  source: Source,
  statement: ErDirectionStatement,
  atoms: readonly Atom[],
): ReadonlySet<number> {
  // The first atom is the text before `direction`.
  return new Set(
    atoms
      .slice(1)
      .filter(({ start }, index) =>
        isInQuotedDirectionName(source, statement, atoms[index].end, start),
      )
      .map(({ start }) => start),
  )
}

/**
 * Whether the text of a `classDef` or `style` statement at `[start, end)`
 * holds a `;` other than an ending one that the printer drops.
 */
function holdsKeptSemicolon(
  source: Source,
  start: number,
  end: number,
): boolean {
  const last = findTokenEndingBefore(source, end)
  const printedEnd =
    last?.value === ";" && isDroppedSemicolon(source, last.range[0])
      ? last.range[0]
      : end
  return source.text.slice(start, printedEnd).includes(";")
}

/**
 * Where the printed text of a `classDef` or `style` statement ends where a
 * U+2028 or U+2029 stands between the statement and a comment or a directive
 * on its line: right before that comment or directive. The characters stay
 * with the style, since mermaid.js keeps them in its text and the style
 * attribute of the figure holds them, which no whitespace of CSS is, so the
 * gap that holds them is printed as written with the statement (docs/er.md,
 * Semicolons at the end of a style statement).
 */
export function endBeforeTriviaAfterSeparators(
  source: Source,
  statement: ErStyleStatement | ErClassDefStatement,
): number {
  const from = statement.range[1]
  const first = findTriviaBetween(source, from, lineEndOf(source, from))[0]
  if (first === undefined) return from
  const gap = [...source.text.slice(from, first.range[0])]
  return gap.every(isWhitespace) && gap.some(isLineSeparator)
    ? first.range[0]
    : from
}

/**
 * The stretches of a statement that are printed as written: the `;` that
 * ends a `classDef` or `style` statement, with what lies before it, the gap
 * between such a statement and the comment or the directive that a U+2028 or
 * U+2029 in it joins to its line, and the whitespace between the entity `only`
 * and a cardinality `one`.
 */
function findKeptStretches(
  source: Source,
  statement: ErSimpleStatement | ErEntityStatement,
): Atom[] {
  switch (statement.type) {
    case "ErRelationshipStatement":
      return findOnlyOneStretches(source, statement)
    case "ErClassDefStatement":
    case "ErStyleStatement":
      return [
        ...findEndingSemicolonStretches(source, statement),
        ...findGapBeforeTriviaStretches(source, statement),
      ]
    default:
      return []
  }
}

/**
 * The gap after a `classDef` or `style` statement that holds a U+2028 or
 * U+2029 and ends at a comment or a directive of its line, as written (see
 * `endBeforeTriviaAfterSeparators`).
 */
function findGapBeforeTriviaStretches(
  source: Source,
  statement: Extract<
    ErSimpleStatement,
    { type: "ErClassDefStatement" | "ErStyleStatement" }
  >,
): Atom[] {
  const start = statement.range[1]
  const end = endBeforeTriviaAfterSeparators(source, statement)
  return end > start ? [{ start, end }] : []
}

/**
 * Where the last of the directives between the last style of `statement` and
 * its dropped `;` ends, or `undefined` where the `;` is kept or no directive
 * stands there. What follows it goes with the `;`: left at the end of the
 * line, whitespace makes the next line a part of the style.
 */
function findDirectivesEndBeforeDroppedSemicolon(
  source: Source,
  statement: ErSimpleStatement | ErEntityStatement,
): number | undefined {
  if (
    statement.type !== "ErClassDefStatement" &&
    statement.type !== "ErStyleStatement"
  )
    return undefined
  const from = statement.styles.at(-1)?.range[1]
  const last = findTokenEndingBefore(source, statement.range[1])
  if (
    from === undefined ||
    last?.value !== ";" ||
    !isDroppedSemicolon(source, last.range[0]) ||
    findTriviaAt(source, from)?.type !== "Directive"
  )
    return undefined
  return findTriviaBetween(source, from, last.range[0]).at(-1)?.range[1]
}

/**
 * The `;` that ends a `classDef` or `style` statement, after the last
 * style, as written: it is in the range of the statement, and no token of
 * the structure of the statement (docs/er.md, Styles and classes). The `;`
 * that the line rule ignores lies outside the statement.
 */
function findEndingSemicolonStretches(
  source: Source,
  statement: Extract<
    ErSimpleStatement,
    { type: "ErClassDefStatement" | "ErStyleStatement" }
  >,
): Atom[] {
  const last = findTokenEndingBefore(source, statement.range[1])
  if (last?.value !== ";") return []
  if (isDroppedSemicolon(source, last.range[0])) {
    // Directives between the last style and a dropped `;` are in the range of
    // the statement, and are printed as written where they stand.
    const end = findDirectivesEndBeforeDroppedSemicolon(source, statement)
    const from = statement.styles.at(-1)?.range[1]
    return end === undefined || from === undefined ? [] : [{ start: from, end }]
  }
  return [
    {
      start: statement.styles.at(-1)?.range[1] ?? last.range[0],
      end: statement.range[1],
    },
  ]
}

/**
 * The offset of the first U+2028 or U+2029 that the printer drops from the end
 * of the last style `last` of a `classDef` or `style` statement that ends at
 * `statementEnd`, or -1. The character is a character of the last style only
 * where no whitespace stands before it, and it is dropped where it ends the
 * style: with the `;` that ends the statement, which the printer drops (see
 * `findSeparatorDroppedWithTerminator`), also where other whitespace stands
 * between them, and where no `;` ends the statement (see
 * `findSeparatorEndingStyle`; docs/er.md, Semicolons at the end of a style
 * statement). The color rule asks the same, so that a color before the dropped
 * character is printed as a color at once.
 */
export function findDroppedSeparator(
  source: Source,
  last: Node,
  statementEnd: number,
): number {
  const semicolon = findStyleTerminator(source, statementEnd)
  if (semicolon < 0)
    return findSeparatorEndingStyle(source, last.range[0], last.range[1])
  const separator = findSeparatorDroppedWithTerminator(source, semicolon)
  return separator >= 0 || !isDroppedSemicolon(source, semicolon)
    ? separator
    : findSeparatorRunStart(source, last.range[0], last.range[1])
}

/**
 * The styles of a `classDef` or `style` statement that ends at `statementEnd`,
 * the last one without the whitespace from the first U+2028 or U+2029 on, where
 * the printer drops them (see `findDroppedSeparator`).
 */
function withoutDroppedSeparator(
  source: Source,
  styles: readonly ErLiteral[],
  statementEnd: number,
): readonly ErLiteral[] {
  const last = styles.at(-1)
  if (last === undefined) return styles
  const separator = findDroppedSeparator(source, last, statementEnd)
  if (separator < 0) return styles
  let end = Math.min(last.range[1], separator)
  while (isSpaceOrTab(source.text[end - 1])) end--
  return [...styles.slice(0, -1), { ...last, range: [last.range[0], end] }]
}

/**
 * The layout of an attribute: its type, `?`, name, keys, and comment on one
 * line (docs/er.md, Attribute spacing). Comments and directives keep the line
 * breaks, while structural gaps still take continuation indentation. Joining
 * regions and textual semicolon boundaries retain their complete source.
 */
export function layoutAttribute(
  source: Source,
  attribute: ErAttribute,
): AtomLayout {
  const [start, end] = attribute.range
  const breaks = decideAttributeBreaks(source, attribute.range)
  if (breaks.asWritten) return keptAsWritten(start, end)
  const rules = new Map<number, GapRule>([[attribute.name.range[0], "space"]])
  for (const token of findTokensBetween(source, start, end)) {
    if (isStructural(source, token) && token.value === "?") {
      rules.set(token.range[0], "none")
    }
  }
  for (const [index, key] of attribute.keys.entries()) {
    rules.set(key.range[0], "space")
    const comma = findStructuralTokenBefore(source, key.range[0], start)
    if (index > 0 && comma?.value === ",") rules.set(comma.range[0], "none")
  }
  if (attribute.comment !== null) {
    rules.set(attribute.comment.range[0], "space")
  }
  return {
    atoms: keepFirstGapLineTails(
      source,
      collectAtoms(
        source,
        start,
        end,
        collectValueNodes(attribute, erValueNodeTypes),
        [],
      ),
      breaks.keeps,
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/**
 * Which line breaks of an attribute, which is printed on one line where nothing
 * keeps them, stay: all of them where it is printed as written, and else those
 * of the gaps that `keeps` answers true for. The attribute is printed by this,
 * and a `~` word of the diagram ends at a break that stays
 * (`separatorEndsTildeWord`).
 */
export function decideAttributeBreaks(
  source: Source,
  [start, end]: Range,
): {
  readonly asWritten: boolean
  readonly keeps: (from: number, to: number) => boolean
} {
  const keptBreaks = findKeptBreaks(source, start, end)
  return {
    asWritten:
      spansKeptBreaks(source, keptBreaks, start, end) &&
      holdsJoiningRegion(source, start, end),
    keeps: (from, to) => gapKeepsLineBreak(source, keptBreaks, from, to),
  }
}

/**
 * The last structural token that ends at or before `offset` and starts at or
 * after `lowerBound`, or undefined.
 */
function findStructuralTokenBefore(
  source: Source,
  offset: number,
  lowerBound: number,
): Token | undefined {
  return findTokensBetween(source, lowerBound, offset)
    .filter((token) => isStructural(source, token))
    .at(-1)
}

/** The gap rules of a statement. */
function statementRules(
  source: Source,
  statement: ErSimpleStatement | ErEntityStatement,
  compactStyles = false,
): Map<number, GapRule> {
  switch (statement.type) {
    case "ErEntityStatement": {
      const rules = entityHeaderRules(source, statement)
      if (statement.attributes !== null) {
        // An empty attribute block, or one with a comment or a directive on
        // a line (see `hasAttributeBlock`).
        const { opening, closing } = findAttributeBraces(source, statement)
        rules.set(opening.range[0], "space")
        const inside =
          statement.attributes.length === 0
            ? emptyBracesRule(source, opening, closing)
            : undefined
        if (inside !== undefined) rules.set(closing.range[0], inside)
      }
      return rules
    }
    case "ErRelationshipStatement":
      return relationshipRules(source, statement)
    case "ErDirectionStatement":
      return directionRules(source, statement)
    case "ErClassDefStatement":
      return styleStatementRules(
        source,
        statement.cssClasses,
        statement.styles,
        compactStyles,
      )
    case "ErStyleStatement":
      return styleStatementRules(
        source,
        statement.entities,
        statement.styles,
        compactStyles,
      )
    case "ErClassStatement":
      return classStatementRules(
        source,
        statement.entities,
        statement.cssClasses,
      )
    case "ErAccTitleStatement":
    case "ErAccDescrStatement":
      return accessibilityRules(source, statement)
    case "ErAccDescrBlockStatement":
      return new Map()
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/**
 * The rules of the name, alias, and classes of an entity statement: the alias stands touching the name, with nothing inside its
 * brackets, and the classes touch their `:::` and the `,` between them
 * (docs/er.md, Entities).
 */
function entityHeaderRules(
  source: Source,
  statement: ErEntityStatement,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const { alias } = statement
  if (alias !== null) {
    const opening = expectToken(
      findStructuralToken(source, statement.name.range[1]),
      "the `[` of an alias",
    )
    expectValue(opening, "[")
    const closing = expectToken(
      findStructuralToken(source, alias.range[1]),
      "the `]` of an alias",
    )
    expectValue(closing, "]")
    rules.set(opening.range[0], "none")
    rules.set(alias.range[0], "none")
    rules.set(closing.range[0], "none")
  }
  addClassListRules(
    source,
    statement.cssClasses,
    alias?.range[1] ?? statement.name.range[1],
    rules,
  )
  return rules
}

/**
 * The spellings of a cardinality or of a relationship line that are made of
 * symbols, in lower case. A unit spelled with letters is separated from the
 * units next to it by a space; the symbols touch (docs/er.md, Relationship
 * spacing). `many(0)` and `many(1)` hold letters, but a space inside them
 * would make the input rejected, and `u` is the cardinality `md-parent`,
 * which touches the line (`u--`) and the right entity (`u-B`).
 */
const symbolSpellings: ReadonlySet<string> = new Set([
  "|o",
  "}o",
  "}|",
  "||",
  "o|",
  "o{",
  "|{",
  "1+",
  "0+",
  "1",
  "many(0)",
  "many(1)",
  "u",
  "..",
  "--",
  ".-",
  "-.",
])

/** Whether a unit of a relationship is printed with symbols. */
function isSymbolSpelling(source: Source, unit: Token): boolean {
  return symbolSpellings.has(toAsciiLowerCase(printedToken(source, unit)))
}

/**
 * The rules of a relationship: one space between the left entity and the
 * relationship, between the relationship and the right entity, and around
 * the `:` of the role; the three units of the relationship touch each other
 * where both are symbols and are otherwise separated by one space; the right
 * entity touches a cardinality `u`, which is read as `md-parent` only
 * directly before the name (docs/er.md, Relationship spacing).
 */
function relationshipRules(
  source: Source,
  statement: ErRelationshipStatement,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  addReferenceRules(source, statement.left, rules)
  addReferenceRules(source, statement.right, rules)
  const units = findRelationshipUnits(source, statement)
  for (const [index, unit] of units.entries()) {
    const previous = units[index - 1]
    rules.set(
      unit.range[0],
      previous === undefined ||
        !isSymbolSpelling(source, previous) ||
        !isSymbolSpelling(source, unit)
        ? "space"
        : "none",
    )
  }
  if (
    (isBareOne(statement.left) &&
      startsLikeWord(printedToken(source, units[0]))) ||
    isWordKeptAfterNumber(source, statement.left, units[0])
  ) {
    // `1`, whitespace, and a letter, a digit, or `_` is the cardinality
    // `only-one` and a name (diagrams/er.md, The cardinalities, numbers, and
    // relationship lines, rule 11), so a `1a` that was written touching, the
    // entity `1` and a unit, stays touching.
    rules.set(units[0].range[0], "none")
  }
  rules.set(
    statement.right.range[0],
    toAsciiLowerCase(units[2].value) === "u" ? "none" : "space",
  )
  const colon = expectToken(
    findStructuralToken(source, statement.right.range[1]),
    "the `:` of a relationship",
  )
  expectValue(colon, ":")
  rules.set(colon.range[0], "space")
  rules.set(statement.role.range[0], "space")
  return rules
}

/** The three units of a relationship: a cardinality, a line, and a cardinality. */
function findRelationshipUnits(
  source: Source,
  statement: ErRelationshipStatement,
): readonly [Token, Token, Token] {
  const units = findTokensBetween(
    source,
    statement.relationship.range[0],
    statement.relationship.range[1],
  ).filter((token) => isStructural(source, token))
  const [first, line, last] = units
  if (units.length !== 3) {
    throw new Error(
      `prettier-plugin-mmd: the relationship at offset ${statement.relationship.range[0]} has ${units.length} units, not 3`,
    )
  }
  return [first, line, last]
}

/** Whether the entity of a relationship is the name `1` with no classes. */
function isBareOne(reference: ErEntityReference): boolean {
  return (
    reference.cssClasses.length === 0 &&
    reference.name.type === "ErIdentifier" &&
    reference.name.name === "1"
  )
}

/** Whether a text starts with an ASCII letter, an ASCII digit, or `_`. */
function startsLikeWord(text: string): boolean {
  const first = text[0]
  return (
    (first >= "a" && first <= "z") ||
    (first >= "A" && first <= "Z") ||
    (first >= "0" && first <= "9") ||
    first === "_"
  )
}

/**
 * The stretch from the entity `only` to a first unit that starts with
 * `one`, as written: `only one` with exactly one space is the cardinality
 * `only one`, while `only`, two spaces or a tab, and `one to one` are an
 * entity and a relationship (diagrams/er.md, The statement context,
 * keywords and what follows them), so the whitespace between them is kept
 * as written (docs/er.md, Relationship spacing). A unit that is printed as
 * symbols starts with no `one`, and the whitespace before it is an ordinary
 * gap.
 */
function findOnlyOneStretches(
  source: Source,
  statement: ErRelationshipStatement,
): Atom[] {
  const { left } = statement
  const [first] = findRelationshipUnits(source, statement)
  if (
    left.cssClasses.length !== 0 ||
    left.name.type !== "ErIdentifier" ||
    toAsciiLowerCase(left.name.name) !== "only" ||
    !toAsciiLowerCase(printedToken(source, first)).startsWith("one")
  ) {
    return []
  }
  return [{ start: left.name.range[0], end: first.range[1] }]
}

/** Adds the rules of the classes of an end of a relationship. */
function addReferenceRules(
  source: Source,
  reference: ErEntityReference,
  rules: Map<number, GapRule>,
): void {
  addClassListRules(
    source,
    reference.cssClasses,
    reference.name.range[1],
    rules,
  )
}
