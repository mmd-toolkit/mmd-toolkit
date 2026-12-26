import { findSemicolonsLeftByContainerBlocks } from "./agentflow-kept-lines.ts"
import { appendItems, findNodes } from "./collections.ts"
import type {
  FlowchartAccDescrBlockStatement,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  Token,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import {
  hasSpaceBeforeOneWordName,
  namesSubgraphId,
  holdsSemicolonMember,
} from "./flowchart-clusters.ts"
import type { GraphKeptLines } from "./graph-kept-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  completeKeptLines,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  holdsKeptSemicolon,
  lineEndOf,
  lineStartOf,
  findSemicolonsIgnoredBeforeMovedClosings,
} from "./kept-lines.ts"
import { findGraphTitleEnd } from "./graph-layout.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findTokenStartingAt,
  isWhitespace,
  textRead,
} from "./source.ts"

import {
  findStyleLinesWithLineSeparators,
  findSeparatorsAfterWords,
  completeGraphKeptLines,
  findLinesAfterEmptyStyle,
  findLinesWithIgnoredSemicolonsInValues,
  findDirectionTextLines,
  findLinesBeforeDirectionStatement,
  textOfLastNode,
  findWordEnd,
  endsWithWordReadWithLineBreaks,
  findHeaderSemicolonIndex,
  findSemicolonLeftByBlock,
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

/**
 * The lines of a flowchart that are printed as written, without those that
 * `completeKeptLines` adds, and those of them that hold direction text.
 */
export function findFlowchartVerbatimLines(
  source: Source,
  statements: readonly FlowchartStatement[],
): { directionText: ReadonlySet<number>; verbatim: ReadonlySet<number> } {
  const directionText = findDirectionTextLines(source, statements)
  const verbatim = new Set([
    ...directionText,
    ...findStyleLinesWithLineSeparators(source, statements),
    ...findLinesEndedBySemicolon(source),
    ...findLinesOfPercentStatements(source, statements),
  ])
  return { directionText, verbatim }
}

/** Finds the kept lines of a flowchart. */
export function findFlowchartKeptLines(source: Source): FlowchartKeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const { root } = source
  if (root.body.type !== "FlowchartDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-flowchart")
  }
  const statements = root.body.body
  const { directionText, verbatim } = findFlowchartVerbatimLines(
    source,
    statements,
  )
  const ignored = findSemicolonsIgnoredBeforeMovedClosings(source)
  const separators = findSeparatorsAfterWords(
    source,
    statements,
    wordsReadWithLineBreaks,
  ).filter(({ range }) => !ignored.has(range[0]))
  const joined = new Set([
    ...findLinesWithOwnSemicolons(source),
    ...findLinesWithIgnoredSemicolonsInValues(source),
    ...separators.map(({ range }) => lineStartOf(source, range[0])),
    ...findLinesAfterEmptyStyle(source, statements),
  ])
  const ownIndentation = new Set(directionText)
  const kept = { joined, verbatim, ownIndentation }
  const lines = completeKeptLines(source, kept)
  // A nested header can keep the line of its parent's separator.
  const headerBlocks = new Map<FlowchartSubgraphStatement, number | "move">()
  const subgraphs = findNodes(
    root.body,
    (node) => node.type === "FlowchartSubgraphStatement",
  )
  for (const subgraph of subgraphs.reverse()) {
    if (subgraph.type !== "FlowchartSubgraphStatement") continue
    const blocks = findBlockRun(source, subgraph)
    if (blocks.length === 0) continue
    const end = findKeptHeaderEnd(source, subgraph, blocks, lines)
    headerBlocks.set(subgraph, end ?? "move")
    if (end === undefined) continue
    // The block can start on the last line of a multiline name or title. The
    // lines before it are not joined, so that the statements before the
    // subgraph are split as elsewhere.
    for (
      let line = lineStartOf(source, blocks[0].range[0]);
      line < end;
      line = lineEndOf(source, line) + 1
    )
      joined.add(line)
  }
  for (const line of findLinesBeforeDirectionStatement(
    source,
    statements,
    kept,
  ))
    ownIndentation.add(line)
  const result: FlowchartKeptLines = {
    headerBlocks,
    ...completeGraphKeptLines(source, statements, kept, separators),
  }
  keptLinesBySource.set(source, result)
  return result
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
  const text = textOfLastNode(source, range)
  const end = findWordEnd(source, range)
  if (
    !endsWithWordReadWithLineBreaks(source, text, wordsReadWithLineBreaks, end)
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
    const at = findHeaderSemicolonIndex(source, block, subgraph.body)
    if (at === undefined) continue
    const offset = source.root.tokens[at].range[0]
    if (source.ignoredSemicolons.has(offset)) continue
    // A verbatim line keeps every separator. On a joined line printInlineGap
    // keeps them together only where the line has a semicolon of its own.
    if (
      kept.verbatim.has(line) ||
      holdsKeptSemicolon(source, line, lineEndOf(source, offset))
    ) {
      // The header's `;` would stand before the statements of the body.
      return holdsSemicolonMember(source, subgraph, offset)
        ? undefined
        : keptEnd
    }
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
      else if (diagramType !== "swimlane" && hasBlanksAfterBlocks(source, node))
        headers.set(node, "after-blocks")
    },
    leaveNode() {
      // The headers are collected on the way down.
    },
  })
  if (headers.size > 0 && !namesSubgraphId(source, body, headers.keys()))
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

/**
 * The lines of the statements that start with a token that starts with `%%`,
 * as in `A;%%x`, `A; %%x`, and `accDescr {y}%%z`. mermaid.js reads a `%%` as
 * a comment only at the start of a line or after whitespace that follows a
 * unit that takes no such text, so after a `;` or the `}` of a block the token
 * is the id of a vertex statement, `%%x`, and a statement printed on a line of
 * its own would start with a comment. The line keeps its tokens as written.
 */
function findLinesOfPercentStatements(
  source: Source,
  statements: readonly FlowchartStatement[],
): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const statement of statements) {
    if (statement.type === "FlowchartSubgraphStatement") {
      for (const line of findLinesOfPercentStatements(source, statement.body)) {
        lines.add(line)
      }
    }
    const first = findTokenStartingAt(source, statement.range[0])
    if (first?.type !== "Directive" && first?.value.startsWith("%%") === true) {
      lines.add(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}
