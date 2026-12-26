import type { AgentflowStatement } from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import type { GraphKeptLines } from "./graph-kept-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  completeKeptLines,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineStartOf,
  findSemicolonsIgnoredBeforeMovedClosings,
} from "./kept-lines.ts"
import {
  findDirectionTextLines,
  findLinesBeforeDirectionStatement,
  findSeparatorsAfterWords,
  completeGraphKeptLines,
  findLinesAfterEmptyStyle,
  findLinesWithIgnoredSemicolonsInValues,
  findStyleLinesWithLineSeparators,
  hasDirectionTextOnFirstLine,
  findSemicolonLeftByBlock,
} from "./graph-kept-lines.ts"
import { walk } from "./layout.ts"
import { findTokenEndingBefore, findTriviaBetween, textRead } from "./source.ts"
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

/**
 * The lines of an agentflow diagram that are printed as written, without those
 * that `completeKeptLines` adds, and those of them that hold direction text.
 */
export function findAgentflowVerbatimLines(
  source: Source,
  statements: readonly AgentflowStatement[],
): { directionText: ReadonlySet<number>; verbatim: ReadonlySet<number> } {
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
  const verbatim = new Set([
    ...directionText,
    ...findStyleLinesWithLineSeparators(source, statements),
    ...findLinesEndedBySemicolon(source),
  ])
  return { directionText, verbatim }
}

/** Flowchart's textual selection and priority rules, with Agentflow's vocabulary. */
export function findAgentflowKeptLines(
  source: Source,
): GraphKeptLines<AgentflowStatement> {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  if (source.root.body.type !== "AgentflowDiagram")
    throw new Error("Expected Agentflow")
  const statements = source.root.body.body
  const { directionText, verbatim } = findAgentflowVerbatimLines(
    source,
    statements,
  )
  const ignored = findSemicolonsIgnoredBeforeMovedClosings(source)
  const separators = findSeparatorsAfterWords(
    source,
    statements,
    agentflowWordsReadWithLineBreaks,
  ).filter(({ range }) => !ignored.has(range[0]))
  const joined = new Set([
    ...findLinesWithOwnSemicolons(source),
    ...findLinesWithIgnoredSemicolonsInValues(source),
    ...separators.map(({ range }) => lineStartOf(source, range[0])),
    ...findLinesAfterEmptyStyle(source, statements),
  ])
  const beforeDirection = findLinesBeforeDirectionStatement(
    source,
    statements,
    { joined, verbatim },
  )
  const kept: KeptLines = {
    joined,
    verbatim,
    ownIndentation: new Set([...directionText, ...beforeDirection]),
  }
  const result = completeGraphKeptLines(source, statements, kept, separators)
  keptLinesBySource.set(source, result)
  return result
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
