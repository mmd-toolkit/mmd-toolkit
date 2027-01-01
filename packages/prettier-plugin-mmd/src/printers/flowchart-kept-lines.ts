import { findSemicolonsLeftByContainerBlocks } from "./agentflow-kept-lines.ts"
import { appendItems, findNodes } from "./collections.ts"
import type {
  FlowchartAccDescrBlockStatement,
  FlowchartDirectionStatement,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import {
  directionsTaken,
  isDirectionRespelledAsTB,
  hasSpaceBeforeOneWordName,
  namesObjectProperty,
  namesSubgraphId,
} from "./flowchart-clusters.ts"
import type { GraphKeptLines } from "./graph-kept-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  createGraphJoinedLines,
  lineEndOf,
  startsAsComment,
  lineStartOf,
  startsWithPercents,
} from "./kept-lines.ts"
import {
  findGraphEndKeyword,
  findGraphHeaderEnd,
  findGraphTitleEnd,
  findStyleStatementEnd,
} from "./graph-layout.ts"
import { findWrittenStretches } from "./blocks.ts"
import type { WrittenStretchRules } from "./blocks.ts"
import { findSeveralWordsHeaderEnd } from "./flowchart-layout.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findTokensBetween,
  findTokenStartingAt,
  isWhitespace,
  textRead,
} from "./source.ts"

import {
  findStyleLinesWithLineSeparators,
  completeGraphKeptLines,
  findDirectionTextLines,
  findClosingsBeforeDirectionStatements,
  findDirectionTitleLines,
  findLinesBeforeDirectionStatement,
  textOfLastNode,
  findWordEnd,
  endsWithWordReadWithLineBreaks,
  findTerminatorAfterBlockIndex,
  findSemicolonLeftByBlock,
  holdsStatements,
  addsMemberAfterMovedBlock,
  joinBlocksBeforeMemberSemicolons,
  findLinesJoinedBySemicolons,
} from "./graph-kept-lines.ts"

/** Placement of the blocks is shared by the line and name printers. */
interface FlowchartKeptLines extends GraphKeptLines<FlowchartStatement> {
  /** Where the last block ends, for the blocks kept with their header. */
  readonly headerBlocks: ReadonlyMap<
    FlowchartSubgraphStatement,
    number | "move"
  >
}

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, FlowchartKeptLines>()

/**
 * Words after which the lexer reads the whitespace that follows, line
 * breaks included, with the word (diagrams/flowchart.md, The statement
 * context, Click and callbacks, and Subgraphs). After one of them, a line
 * break does not separate statements the way a `;` does: `accTitle ; :` is
 * the vertices `accTitle` and `:`, while `accTitle` and `:` on two lines is
 * an accessibility title, and `A-->direction; TB` becomes a direction
 * statement. After `click`, a line break makes it a `click` unit, which may
 * only start a click statement (known-divergences/click-reserved-word.md):
 * `A-->click; B` is accepted, and `A-->click` and `B` on two lines are
 * rejected. `end` takes the line break in a subgraph name and in the text of
 * a style: `subgraph Front end ;` has members, and `subgraph Front end` and
 * `A` on two lines has the name `Front end`, a line feed, and `A`.
 */
export const wordsReadWithLineBreaks: readonly string[] = [
  "accTitle",
  "accDescr",
  "click",
  "call",
  "href",
  "end",
]

/** Finds the kept lines of a flowchart. */
export function findFlowchartKeptLines(source: Source): FlowchartKeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const { root } = source
  if (root.body.type !== "FlowchartDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-flowchart")
  }
  // Before anything here reads the printed `;` (see `createGraphJoinedLines`).
  const joined = createGraphJoinedLines(source)
  const statements = root.body.body
  const directionText = findDirectionTextLines(source, statements)
  const directionTitles = findDirectionTitleLines(source, directionText)
  const { lines: semicolonLines, separators } =
    findLinesJoinedBySemicolons(source)
  for (const line of [...semicolonLines, ...directionTitles]) joined.add(line)
  const closings = findClosingsBeforeDirectionStatements(source, statements)
  const verbatim = new Set([
    ...[...directionText].filter((line) => !directionTitles.has(line)),
    ...closings.writtenLines,
    ...findStyleLinesWithLineSeparators(source, statements),
    ...findLinesEndedBySemicolon(source),
    ...findLinesOfPercentDirectionStatements(source, statements),
  ])
  const ownIndentation = new Set([...directionText, ...closings.writtenLines])
  const { releases } = closings
  const kept = { joined, verbatim, ownIndentation, releases }
  // A nested header can keep the line of its parent's separator.
  const headerBlocks = new Map<FlowchartSubgraphStatement, number | "move">()
  const subgraphs = findNodes(
    root.body,
    (node) => node.type === "FlowchartSubgraphStatement",
  ).reverse()
  const movedRuns = joinBlocksBeforeMemberSemicolons(
    source,
    kept,
    joined,
    (lines, join) => {
      for (const subgraph of subgraphs) {
        if (subgraph.type !== "FlowchartSubgraphStatement") continue
        const blocks = findBlockRun(source, subgraph)
        if (blocks.length === 0) continue
        const end = findKeptHeaderEnd(source, subgraph, blocks, lines)
        headerBlocks.set(subgraph, end ?? "move")
        if (end === undefined) continue
        // The block can start on the last line of a multiline name or title.
        // The lines before it are not joined, so that the statements before
        // the subgraph are split as elsewhere.
        for (
          let line = lineStartOf(source, blocks[0].range[0]);
          line < end;
          line = lineEndOf(source, line) + 1
        )
          join(line)
      }
    },
  )
  for (const line of findLinesBeforeDirectionStatement(
    source,
    statements,
    kept,
  ))
    ownIndentation.add(line)
  const result: FlowchartKeptLines = {
    headerBlocks,
    ...completeGraphKeptLines(
      source,
      statements,
      kept,
      separators,
      wordsReadWithLineBreaks,
      movedRuns,
      (completed) => findWrittenRanges(source, completed, headerBlocks),
    ),
  }
  keptLinesBySource.set(source, result)
  return result
}

/**
 * The ranges that the printer prints as written in the diagram and in its
 * subgraphs, with the lines that `lines` keeps.
 */
function findWrittenRanges(
  source: Source,
  lines: KeptLines,
  headerBlocks: FlowchartKeptLines["headerBlocks"],
): Range[] {
  const { body } = source.root
  if (body.type !== "FlowchartDiagram") return []
  const rules = flowchartStretchRules(source, headerBlocks)
  const ranges = findWrittenStretches(source, lines, rules, {
    statements: body.body,
    start: findGraphHeaderEnd(source, body),
    end: source.text.length,
  })
  for (const subgraph of findNodes(body, holdsStatements)) {
    if (subgraph.type !== "FlowchartSubgraphStatement") continue
    appendItems(
      ranges,
      findWrittenStretches(
        source,
        lines,
        {
          ...rules,
          keepsOpeningLine: keepsSubgraphOpeningLine(source, subgraph),
        },
        {
          statements: subgraph.body,
          start: findSubgraphHeaderEnd(source, subgraph),
          end: findGraphEndKeyword(source, subgraph).range[0],
        },
      ),
    )
  }
  return ranges
}

/**
 * The rules of a flowchart that decide the stretches of its blocks (see
 * `WrittenStretchRules`). `headerBlocks` are those of the kept lines.
 */
export function flowchartStretchRules(
  source: Source,
  headerBlocks: FlowchartKeptLines["headerBlocks"],
): WrittenStretchRules<FlowchartStatement> {
  return {
    printedEnd: (statement) => findPrintedEnd(source, statement),
    holdsStatements,
    keptHeaders: {
      keepsOnlyItsLine: (statement) =>
        statement.type === "FlowchartSubgraphStatement" &&
        typeof headerBlocks.get(statement) === "number",
      // Only a subgraph holds statements. Its name, its title, and the blocks
      // kept with them can span lines.
      headerEndOf: (statement) => {
        if (statement.type !== "FlowchartSubgraphStatement") {
          return statement.range[0]
        }
        const blocksEnd = headerBlocks.get(statement)
        return typeof blocksEnd === "number"
          ? blocksEnd
          : findSubgraphHeaderEnd(source, statement)
      },
    },
  }
}

/** What a subgraph keeps of its opening line (`BlockRules.keepsOpeningLine`). */
export function keepsSubgraphOpeningLine(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): true | "verbatim" {
  return keptHeaderSpace(source, subgraph) === "after-blocks"
    ? "verbatim"
    : true
}

/**
 * Where the printed text of a statement ends.
 *
 * A statement ends at its last token, except for a list of styles whose
 * last style is all whitespace, or whose text ends with a `,`: the grammar
 * needs a style after every `,` it reads, and the whitespace after the last
 * `,` is that style (diagrams/flowchart.md, Style, class, and link style
 * statements). `style A fill:red, ` is accepted and `style A fill:red,` is
 * rejected. A style that is all whitespace is null in the tree, so the
 * whitespace lies after the range. The `,` may end the last token of the
 * tree's last style: in `classDef c fill:x\, ` the `,` after the `\` belongs
 * to the style `fill:x\,`, yet the grammar reads it and needs the whitespace
 * after it. That whitespace belongs to the statement: it ends where the
 * whitespace written after it ends (see `findWrittenWhitespaceEnd`). A
 * subgraph ends at its `end`.
 */
export function findPrintedEnd(
  source: Source,
  statement: FlowchartStatement,
): number {
  switch (statement.type) {
    case "FlowchartStyleStatement":
    case "FlowchartClassDefStatement":
    case "FlowchartLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement": {
      return findStyleStatementEnd(source, statement)
    }
    default:
      return statement.range[1]
  }
}

/**
 * Where the `subgraph` line ends: after the `]` of its title, or else after
 * its name, whose tokens and value run over the whitespace after it (ast/
 * flowchart.md, FlowchartSubgraphStatement). A subgraph without a title
 * whose name is followed by whitespace does not get its name as its id:
 * `subgraph S ` has the id `subGraph0`. The empty description blocks after
 * the name are statements of the subgraph, and the line ends before the
 * first of them, or before the line feed that the name may reach over: after
 * a name that ends with `end`, which takes the line feed after it. A `;` that
 * stands on a later line after such a name is part of the line (see
 * `findSemicolonOnLaterLine`).
 */
export function findSubgraphHeaderEnd(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): number {
  if (subgraph.title !== null) return findGraphTitleEnd(source, subgraph.title)
  const semicolon = findSemicolonOnLaterLine(source, subgraph)
  if (semicolon !== undefined) return semicolon.range[1]
  const { range } = subgraph.name
  return findSeveralWordsHeaderEnd(
    source,
    subgraph,
    Math.min(range[1], lineEndOf(source, range[1] - 1)),
  )
}

/**
 * The `;` that follows the name of a subgraph without a title on a later line,
 * when the name ends with one of `wordsReadWithLineBreaks`: the word reads the
 * line break after it, so the `;` still ends the name, and without it the
 * next line would be read as part of the name (`subgraph a end`, a line
 * break, `;`, and `B`: the name is `a end`, while without the `;` it holds a
 * line break and `B`). The `;` is kept where it is, with the whitespace
 * before it as written, as part of the `subgraph` line. A `;` that is a
 * statement of its own, as after the name `a accTitle`, is printed as one.
 */
export function findSemicolonOnLaterLine(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): Token | undefined {
  if (subgraph.title !== null) return undefined
  const { range } = subgraph.name
  const last = textOfLastNode(source, range)
  const end = findWordEnd(source, range)
  if (
    !endsWithWordReadWithLineBreaks(source, last, wordsReadWithLineBreaks, end)
  )
    return undefined
  const { tokens } = source.root
  let after = findFirstIndex(tokens, (token) => token.range[0] >= range[1])
  while (tokens[after]?.type === "Directive") after++
  const separator = tokens[after]
  if (separator?.value !== ";" || separator.range[0] >= subgraph.range[1]) {
    return undefined
  }
  const isStatement = subgraph.body.some(
    (statement) =>
      statement.type === "FlowchartEmptyStatement" &&
      statement.range[0] === separator.range[0],
  )
  if (isStatement) return undefined
  const between = textRead(source, end, separator.range[0])
  return between.includes("\n") || between.includes("\r")
    ? separator
    : undefined
}

/**
 * The end of the last empty description block kept with the header. Whitespace
 * around the blocks can be part of the name (see `canMoveHeaderBlocks`).
 * Even where the name allows a split, moving a block whose line keeps the
 * header's `;` would make it a new member unless the first member of the body
 * is already a `;` (diagrams/flowchart.md, Empty description blocks
 * before a separator; docs/flowchart.md, Subgraph header).
 */
function findKeptHeaderEnd(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  blocks: readonly FlowchartAccDescrBlockStatement[],
  kept: KeptLines,
): number | undefined {
  const keptEnd = blocks.at(-1)?.range[1]
  if (!canMoveHeaderBlocks(source, subgraph, blocks)) return keptEnd

  for (const block of blocks) {
    const line = lineStartOf(source, block.range[1] - 1)
    if (!kept.verbatim.has(line) && !kept.joined.has(line)) continue
    const at = findTerminatorAfterBlockIndex(source, block, subgraph.body)
    if (at === undefined) continue
    // The header's `;` would stand before the statements of the body.
    const offset = source.root.tokens[at].range[0]
    if (addsMemberAfterMovedBlock(source, block, offset, kept)) return keptEnd
  }
  return undefined
}

/** A name can lose its quotes without touching a block that moves away. */
export function movesHeaderBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  return (
    subgraph.title === null &&
    findFlowchartKeptLines(source).headerBlocks.get(subgraph) === "move"
  )
}

/**
 * Whether the name allows the empty description blocks after it to move to
 * lines of their own: the header, which ends at its first `;`, holds nothing
 * after the name outside the blocks, so mermaid.js reads the name alone
 * (docs/flowchart.md, Subgraph header). Whitespace that only a line break
 * follows does not count, except where the header stays as written.
 */
function canMoveHeaderBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  blocks: readonly FlowchartAccDescrBlockStatement[],
): boolean {
  if (subgraph.title !== null) return true
  if (keptHeaderSpace(source, subgraph) === "after-blocks") return false
  const { between, after } = readHeaderAroundBlocks(source, subgraph, blocks)
  const header = between + after.trimEnd()
  return header === "" || header.startsWith(";")
}

/**
 * The text that is read on the line of the header from the end of the name,
 * outside its blocks: up to the last block, and after it.
 */
function readHeaderAroundBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  blocks: readonly FlowchartAccDescrBlockStatement[],
): { between: string; after: string } {
  // The range of the name runs over the whitespace after it.
  const { range } = subgraph.name
  let offset = range[0] + source.text.slice(...range).trimEnd().length
  let between = ""
  for (const block of blocks) {
    between += textRead(source, offset, block.range[0])
    offset = block.range[1]
  }
  return { between, after: textRead(source, offset, lineEndOf(source, offset)) }
}

/**
 * Where a subgraph header has whitespace that gives it a generated id in
 * place of its name in some versions (docs/flowchart.md, Subgraph header).
 */
type HeaderSpace = "before-name" | "after-blocks"

const keptHeaderSpaces = new WeakMap<
  Source,
  ReadonlyMap<FlowchartSubgraphStatement, HeaderSpace>
>()

/**
 * Decide all such headers together. Moving just one of them can give two
 * subgraphs the same id. The layout of the name and the placement of the
 * blocks both need the decision, even before the kept lines are known.
 */
export function keptHeaderSpace(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): HeaderSpace | undefined {
  const cached = keptHeaderSpaces.get(source)
  if (cached !== undefined) return cached.get(subgraph)
  const { body, diagramType } = source.root
  if (body.type !== "FlowchartDiagram") return undefined
  const headers = new Map<FlowchartSubgraphStatement, HeaderSpace>()
  traverseNodes(body, {
    enterNode(node) {
      if (node.type !== "FlowchartSubgraphStatement") return
      if (hasSpaceBeforeOneWordName(source, node))
        headers.set(node, "before-name")
      else if (
        hasBlanksAfterBlocks(source, node) &&
        (diagramType !== "swimlane" ||
          hasIgnoredSemicolonAfterBlocks(source, node))
      )
        headers.set(node, "after-blocks")
    },
    leaveNode() {
      // The headers are collected on the way down.
    },
  })
  if (
    headers.size > 0 &&
    !namesSubgraphId(source, body, headers.keys()) &&
    !namesObjectProperty(source, headers.keys())
  )
    headers.clear()
  keptHeaderSpaces.set(source, headers)
  return headers.get(subgraph)
}

/**
 * Whether only the whitespace after the last block gives a one-word name
 * a generated id in 10.9.8. Directives and ignored `;` do not count.
 */
function hasBlanksAfterBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  if (subgraph.title !== null || [...subgraph.name.value].some(isWhitespace))
    return false
  const blocks = findBlockRun(source, subgraph)
  if (blocks.length === 0) return false
  const { between, after } = readHeaderAroundBlocks(source, subgraph, blocks)
  return between === "" && after !== "" && after.trimEnd() === ""
}

/**
 * Whether the line rule ignores a `;` after the last block on its line. The
 * rule can read that `;` once the styles before it are spaced, and the blanks
 * before it then give a generated id in every version.
 */
function hasIgnoredSemicolonAfterBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  const end = findBlockRun(source, subgraph).at(-1)!.range[1]
  return [...source.ignoredSemicolons].some(
    (semicolon) => semicolon >= end && semicolon < lineEndOf(source, end),
  )
}

/**
 * Whether the text that mermaid.js reads as a name holds whitespace around the
 * empty description blocks after it: from the name to the last block, and on
 * to a `;` that follows, without the blocks and up to the first `;`
 * (diagrams/flowchart.md, Subgraphs).
 */
export function hasSpaceAroundBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  const blocks = findBlockRun(source, subgraph)
  if (blocks.length === 0) return false
  const { between, after } = readHeaderAroundBlocks(source, subgraph, blocks)
  const header = between + after.trimEnd()
  return header !== "" && isWhitespace(header[0])
}

/** The `;` that moved blocks leave behind in each source, found once. */
const semicolonsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * Whether the `;` at `offset` is left behind by an empty description block that
 * moves to a line of its own, so that it is not printed (see
 * `findSemicolonLeftByBlock`): a block that leaves the line of a subgraph
 * header, because it moves from a name (see `canMoveHeaderBlocks`) or follows a
 * title (docs/flowchart.md, Subgraph header), or a block that leaves the line
 * of a `global` or `flow` header (see `findSemicolonsLeftByContainerBlocks`;
 * docs/agentflow.md, Semicolons).
 */
export function isLeftByMovedBlocks(source: Source, offset: number): boolean {
  let semicolons = semicolonsBySource.get(source)
  if (semicolons === undefined) {
    const { body } = source.root
    semicolons = new Set(
      body.type === "FlowchartDiagram"
        ? findSemicolonsLeftByBlocks(source, body.body)
        : body.type === "AgentflowDiagram"
          ? findSemicolonsLeftByContainerBlocks(source, body.body)
          : [],
    )
    semicolonsBySource.set(source, semicolons)
  }
  return semicolons.has(offset)
}

/** The `;` of `isLeftByMovedBlocks` in the subgraphs among the statements. */
function findSemicolonsLeftByBlocks(
  source: Source,
  statements: readonly FlowchartStatement[],
): number[] {
  const found: number[] = []
  for (const subgraph of statements) {
    if (subgraph.type !== "FlowchartSubgraphStatement") continue
    appendItems(found, findSemicolonsLeftByBlocks(source, subgraph.body))
    const blocks = findBlockRun(source, subgraph)
    if (blocks.length === 0 || !canMoveHeaderBlocks(source, subgraph, blocks))
      continue
    for (const block of blocks) {
      const semicolon = findSemicolonLeftByBlock(source, block, subgraph.body)
      if (semicolon !== undefined) found.push(semicolon)
    }
  }
  return found
}

/**
 * The empty description blocks at the start of the body, one after the other,
 * as far as they are written on the line where what precedes them ends: the
 * header, which ends at `headerEnd`, or the previous block.
 */
function findBlockRun(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): FlowchartAccDescrBlockStatement[] {
  const headerEnd =
    subgraph.title === null
      ? subgraph.name.range[1]
      : findGraphTitleEnd(source, subgraph.title)
  const blocks: FlowchartAccDescrBlockStatement[] = []
  let previousLine = lineStartOf(source, headerEnd - 1)
  for (const next of subgraph.body) {
    if (
      next.type !== "FlowchartAccDescrBlockStatement" ||
      next.value !== null ||
      lineStartOf(source, next.range[0]) !== previousLine
    ) {
      break
    }
    blocks.push(next)
    previousLine = lineStartOf(source, next.range[1] - 1)
  }
  return blocks
}

/** Whether the statement starts with a token that starts with `%%`. */
function startsWithPercentToken(
  source: Source,
  statement: FlowchartStatement,
): boolean {
  const first = findTokenStartingAt(source, statement.range[0])
  return first?.type !== "Directive" && first?.value.startsWith("%%") === true
}

/**
 * Whether the statement starts with `%%`, or is a `;` before one, and stays on
 * the line of the text before it. mermaid.js reads a `%%` as a comment only at
 * the start of a line or after whitespace that follows a unit that takes no
 * such text, so after a `;` or the `}` of a block the token is the id of a
 * vertex statement, `%%x`, and a statement printed on a line of its own would
 * start with a comment. The `;` between such a token and a block is a statement
 * of its own, which goes with it (docs/flowchart.md, Statements one per line).
 */
export function joinsPercentStatement(
  source: Source,
  statement: FlowchartStatement,
): boolean {
  if (statement.type === "FlowchartDirectionStatement") return false
  if (
    !startsWithPercentToken(source, statement) &&
    !(
      statement.type === "FlowchartEmptyStatement" &&
      precedesPercentStatement(source, statement.range[0])
    )
  )
    return false
  const line = lineStartOf(source, statement.range[0])
  return findTokensBetween(source, line, statement.range[0]).some(
    (token) => token.type !== "Directive",
  )
}

/**
 * Whether a statement of a flowchart that starts with `%%` follows the `;` at
 * `offset` on its line, which keeps that `;` before it (see
 * `joinsPercentStatement`).
 */
export function precedesPercentStatement(
  source: Source,
  offset: number,
): boolean {
  if (source.root.body.type !== "FlowchartDiagram") return false
  const next = findTokensBetween(
    source,
    offset + 1,
    lineEndOf(source, offset),
  ).find((token) => token.type !== "Directive" && token.value !== ";")
  return next !== undefined && startsAsComment(next.value)
}

/**
 * The lines of the `%% direction` statements, which keep their tokens as
 * written: mermaid.js reads such a line whole, so nothing moves off it. Every
 * other statement that starts with `%%` has a text before it on its line, a `;`
 * at least, and stays beside it (see `joinsPercentStatement`).
 */
function findLinesOfPercentDirectionStatements(
  source: Source,
  statements: readonly FlowchartStatement[],
): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const statement of statements) {
    if (statement.type === "FlowchartSubgraphStatement") {
      for (const line of findLinesOfPercentDirectionStatements(
        source,
        statement.body,
      )) {
        lines.add(line)
      }
    }
    if (
      statement.type === "FlowchartDirectionStatement" &&
      startsWithPercentToken(source, statement)
    ) {
      lines.add(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}

/**
 * The lines of the `%% direction` statements of a flowchart or a swimlane
 * diagram that stay as written. Moved to a line of its own, such a statement is
 * a comment, so the one whose direction mermaid.js takes stays, unless the last
 * direction statement before it in the subgraph that does not start with `%%`
 * gives the same direction. The directions are compared as they are printed: a
 * `TD` that is printed as `TB` gives the direction `TB`.
 */
export function findFlowchartPercentDirectionLines(
  source: Source,
): ReadonlySet<number> {
  const taken = directionsTaken(source)
  const lines = new Set<number>()
  for (const subgraph of findNodes(
    source.root.body,
    (node): node is FlowchartSubgraphStatement =>
      node.type === "FlowchartSubgraphStatement",
  )) {
    const directions = subgraph.body.filter(
      (statement): statement is FlowchartDirectionStatement =>
        statement.type === "FlowchartDirectionStatement",
    )
    const last = directions.at(-1)
    if (
      last === undefined ||
      !startsWithPercents(source, last) ||
      !taken.has(last.range[0])
    )
      continue
    const given = directions.findLast(
      (statement) =>
        statement !== last && !startsWithPercents(source, statement),
    )
    if (
      given === undefined ||
      printedDirection(source, given) !== printedDirection(source, last)
    )
      lines.add(lineStartOf(source, last.range[0]))
  }
  return lines
}

/** The direction of `statement` as it is printed. */
function printedDirection(
  source: Source,
  statement: FlowchartDirectionStatement,
): string {
  return isDirectionRespelledAsTB(source, statement)
    ? "TB"
    : statement.direction
}
