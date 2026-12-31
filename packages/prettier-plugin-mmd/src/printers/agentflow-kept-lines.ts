import type {
  AgentflowFlowStatement,
  AgentflowGlobalStatement,
  AgentflowStatement,
  Range,
} from "@mmd-toolkit/ast"
import { appendItems, findNodes } from "./collections.ts"
import type { GraphKeptLines } from "./graph-kept-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  completeKeptLines,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  createGraphJoinedLines,
  lineEndOf,
  lineStartOf,
  findSemicolonsIgnoredBeforeMovedClosings,
} from "./kept-lines.ts"
import {
  findDirectionTextLines,
  findClosingsBeforeDirectionStatements,
  findDirectionTitleLines,
  findLinesBeforeDirectionStatement,
  findSeparatorsAfterWords,
  completeGraphKeptLines,
  findLinesAfterEmptyStyle,
  findLinesWithIgnoredSemicolonsInValues,
  findStyleLinesWithLineSeparators,
  hasDirectionTextOnFirstLine,
  findSemicolonLeftByBlock,
  holdsStatements,
  joinBlocksBeforeMemberSemicolons,
} from "./graph-kept-lines.ts"
import { findHeadingNameEnd } from "./agentflow-layout.ts"
import { findWrittenStretches } from "./blocks.ts"
import type { WrittenStretchRules } from "./blocks.ts"
import {
  findGraphEndKeyword,
  findGraphHeaderEnd,
  findGraphTitleEnd,
  findStyleStatementEnd,
} from "./graph-layout.ts"
import { expectToken, isLineBreak, walk } from "./layout.ts"
import {
  findTokenEndingBefore,
  findTokenStartingAt,
  findTriviaBetween,
  isSpaceOrTab,
  textRead,
} from "./source.ts"
import type { Source } from "./source.ts"

const keptLinesBySource = new WeakMap<
  Source,
  GraphKeptLines<AgentflowStatement>
>()

/**
 * The words that take a line break after them. `end` and `global` never take
 * one, and `%%` after a separator is a real comment (diagrams/agentflow.md,
 * Shared units and Preserved comments; docs/agentflow.md, Kept lines and
 * Comments).
 */
export const agentflowWordsReadWithLineBreaks: readonly string[] = [
  "accTitle",
  "accDescr",
  "click",
  "call",
  "href",
]

/** The kept lines of each source as `printBlock` takes them, found once. */
const completeKeptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * The kept lines of the agentflow as `printBlock` takes them: what the printer
 * asks whether a line is printed as written or with its statements together.
 */
export function findAgentflowCompleteKeptLines(source: Source): KeptLines {
  let kept = completeKeptLinesBySource.get(source)
  if (kept === undefined) {
    kept = completeKeptLines(source, findAgentflowKeptLines(source))
    completeKeptLinesBySource.set(source, kept)
  }
  return kept
}

/** Flowchart's textual selection and priority rules, with Agentflow's vocabulary. */
export function findAgentflowKeptLines(
  source: Source,
): GraphKeptLines<AgentflowStatement> {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  if (source.root.body.type !== "AgentflowDiagram")
    throw new Error("Expected Agentflow")
  // Before anything here reads the printed `;` (see `createGraphJoinedLines`).
  const joined = createGraphJoinedLines(source)
  const statements = source.root.body.body
  const directionText = new Set(findDirectionTextLines(source, statements))
  // Directive removal can reconstruct direction text within an accessibility
  // value. Judge its planned first line too; indentation must not turn that
  // value into a greedy direction statement (diagrams/agentflow.md, Direction
  // and accessibility; docs/agentflow.md, Direction).
  walk(source.root.body, (statement) => {
    if (
      statement.type !== "AgentflowAccTitleStatement" &&
      statement.type !== "AgentflowAccDescrStatement" &&
      statement.type !== "AgentflowAccDescrBlockStatement"
    )
      return
    const value = statement.value
    const joinsValue =
      statement.type !== "AgentflowAccDescrBlockStatement" &&
      value !== null &&
      findTriviaBetween(source, statement.range[0], value.range[0]).length === 0
    const text = joinsValue
      ? textRead(source, ...value.range).trimStart()
      : textRead(source, ...statement.range)
    if (hasDirectionTextOnFirstLine(text))
      directionText.add(lineStartOf(source, statement.range[0]))
  })
  const directionTitles = findDirectionTitleLines(source, directionText)
  const ignored = findSemicolonsIgnoredBeforeMovedClosings(source)
  const separators = findSeparatorsAfterWords(
    source,
    statements,
    agentflowWordsReadWithLineBreaks,
  ).filter(
    ({ range, endsAtLineBreak }) => !(endsAtLineBreak && ignored.has(range[0])),
  )
  for (const line of [
    ...findLinesWithOwnSemicolons(source),
    ...findLinesWithIgnoredSemicolonsInValues(source),
    ...separators.map(({ range }) => lineStartOf(source, range[0])),
    ...findLinesAfterEmptyStyle(source, statements),
    ...directionTitles,
  ])
    joined.add(line)
  const closings = findClosingsBeforeDirectionStatements(source, statements)
  for (const line of closings.writtenLines) directionText.add(line)
  const verbatim = new Set([
    ...[...directionText].filter((line) => !directionTitles.has(line)),
    ...findStyleLinesWithLineSeparators(source, statements),
    ...findLinesEndedBySemicolon(source),
  ])
  const { releases } = closings
  const movedRuns = joinBlocksBeforeMemberSemicolons(
    source,
    { joined, verbatim, ownIndentation: new Set(directionText), releases },
    joined,
  )
  const beforeDirection = findLinesBeforeDirectionStatement(
    source,
    statements,
    { joined, verbatim },
  )
  const kept: KeptLines = {
    joined,
    verbatim,
    releases,
    ownIndentation: new Set([...directionText, ...beforeDirection]),
  }
  // Cached before the member effects are counted, since that asks for it: where
  // a statement's printed text ends depends on the kept lines (`isOnKeptLine`).
  completeKeptLinesBySource.set(source, completeKeptLines(source, kept))
  const result = completeGraphKeptLines(
    source,
    statements,
    kept,
    separators,
    agentflowWordsReadWithLineBreaks,
    movedRuns,
    (lines) => findWrittenRanges(source, lines),
  )
  keptLinesBySource.set(source, result)
  return result
}

/**
 * The ranges that the printer prints as written in the diagram and in its
 * flows and globals, with the lines that `lines` keeps.
 */
function findWrittenRanges(source: Source, lines: KeptLines): Range[] {
  const { body } = source.root
  if (body.type !== "AgentflowDiagram") return []
  const rules = agentflowStretchRules(source)
  const ranges = findWrittenStretches(source, lines, rules, {
    statements: body.body,
    start: findGraphHeaderEnd(source, body),
    end: source.text.length,
  })
  for (const container of findNodes(body, holdsStatements)) {
    if (
      container.type !== "AgentflowFlowStatement" &&
      container.type !== "AgentflowGlobalStatement"
    )
      continue
    const headerEnd = findContainerHeaderEnd(source, container)
    appendItems(
      ranges,
      findWrittenStretches(
        source,
        lines,
        {
          ...rules,
          keepsOpeningLine: keepsContainerOpeningLine(source, headerEnd),
        },
        {
          statements: container.body,
          start: headerEnd,
          end: findGraphEndKeyword(source, container).range[0],
        },
      ),
    )
  }
  return ranges
}

/**
 * The rules of an agentflow that decide the stretches of its blocks (see
 * `WrittenStretchRules`).
 */
export function agentflowStretchRules(
  source: Source,
): WrittenStretchRules<AgentflowStatement> {
  return {
    printedEnd: (statement) => findPrintedEnd(source, statement),
    holdsStatements,
  }
}

/**
 * Whether a flow or a global keeps its opening line: where only whitespace
 * follows the header on its line, nothing is there to keep, and a kept line of
 * its own would drop the space that the name of the header needs
 * (docs/agentflow.md, Names and headings).
 */
export function keepsContainerOpeningLine(
  source: Source,
  headerEnd: number,
): boolean {
  return (
    source.text.slice(headerEnd, lineEndOf(source, headerEnd)).trim() !== ""
  )
}

/**
 * Reuse flowchart's null-style end rule: required whitespace can lie outside
 * the AST range (docs/agentflow.md, Trailing whitespace).
 */
export function findPrintedEnd(
  source: Source,
  statement: AgentflowStatement,
): number {
  switch (statement.type) {
    case "AgentflowConnectorStatement":
      return statement.title === null && statement.data.length === 0
        ? findHeadingNameEnd(source, statement.name, false)
        : statement.range[1]
    case "AgentflowStyleStatement":
    case "AgentflowClassDefStatement":
    case "AgentflowLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement": {
      return findStyleStatementEnd(source, statement)
    }
    case "AgentflowAccDescrBlockStatement":
      return statement.closed
        ? statement.range[1]
        : findOpenDescriptionEnd(source, statement.range)
    default:
      return statement.range[1]
  }
}

/**
 * Where the printed text of a description block that no `}` closes ends: its
 * range runs to the end of the text, but the spaces, the line ends, the
 * comments, and the directives there are no part of the statement's layout, so the block around
 * the statement prints them, as after such a block of a flowchart.
 */
function findOpenDescriptionEnd(source: Source, range: Range): number {
  const triviaByEnd = new Map(
    findTriviaBetween(source, ...range).map((item) => [item.range[1], item]),
  )
  let end = range[1]
  for (;;) {
    while (
      isSpaceOrTab(source.text[end - 1]) ||
      isLineBreak(source.text[end - 1])
    )
      end--
    const item = triviaByEnd.get(end)
    if (item === undefined) return end
    end = item.range[0]
  }
}

/**
 * A global or unnamed flow has only its keyword; otherwise the last written
 * data block, title closer, or complete Name ends the heading. Unlike
 * flowchart, end/global never take LF (diagrams/agentflow.md, Shared units;
 * docs/agentflow.md, Containers and Names and headings).
 */
export function findContainerHeaderEnd(
  source: Source,
  container: AgentflowFlowStatement | AgentflowGlobalStatement,
): number {
  if (
    container.type === "AgentflowGlobalStatement" ||
    container.name === null
  ) {
    return expectToken(
      findTokenStartingAt(source, container.range[0]),
      "the container keyword",
    ).range[1]
  }
  const lastData = container.data.at(-1)
  if (lastData !== undefined) return lastData.range[1]
  if (container.title !== null)
    return findGraphTitleEnd(source, container.title)
  // Agentflow end/global take ASCII spaces and tabs only, never LF. Names
  // with erased click/empty parts keep their entire span and continuation
  // columns (diagrams/agentflow.md, Names; docs/agentflow.md, Names and headings).
  return findHeadingNameEnd(
    source,
    container.name,
    container.type === "AgentflowFlowStatement",
  )
}

/**
 * The `;` that `findSemicolonLeftByBlock` finds after the empty description
 * blocks that follow, on its line, the header of a `global`, or of a `flow`
 * with a title or a data block, among the statements. Those blocks move to
 * lines of their own (docs/agentflow.md, Semicolons). After the name alone the
 * block stays on the line of the header.
 */
export function findSemicolonsLeftByContainerBlocks(
  source: Source,
  statements: readonly AgentflowStatement[],
): number[] {
  const found: number[] = []
  for (const container of statements) {
    if (
      container.type !== "AgentflowFlowStatement" &&
      container.type !== "AgentflowGlobalStatement"
    )
      continue
    appendItems(
      found,
      findSemicolonsLeftByContainerBlocks(source, container.body),
    )
    if (
      container.type === "AgentflowFlowStatement" &&
      container.title === null &&
      container.data.length === 0
    )
      continue
    // The line where the header or the previous block ends.
    let line: number | undefined
    for (const block of container.body) {
      if (
        block.type !== "AgentflowAccDescrBlockStatement" ||
        block.value !== null
      )
        break
      line ??= lineStartOf(
        source,
        findTokenEndingBefore(source, block.range[0])!.range[1] - 1,
      )
      if (lineStartOf(source, block.range[0]) !== line) break
      line = lineStartOf(source, block.range[1] - 1)
      const semicolon = findSemicolonLeftByBlock(source, block, container.body)
      if (semicolon !== undefined) found.push(semicolon)
    }
  }
  return found
}
