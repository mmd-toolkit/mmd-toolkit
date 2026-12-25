import type { AgentflowStatement } from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import {
  findDirectionTextLines,
  findLinesBeforeDirectionStatement,
  findLinesAfterWords,
  findLinesAfterEmptyStyle,
  findStyleLinesWithLineSeparators,
  hasDirectionTextOnFirstLine,
} from "./graph-kept-lines.ts"
import { walk } from "./layout.ts"
import {
  findFirstIndex,
  findTokenEndingBefore,
  findTriviaBetween,
  textRead,
} from "./source.ts"
import type { Source } from "./source.ts"

const keptLinesBySource = new WeakMap<Source, KeptLines>()

/** Flowchart's textual selection and priority rules, with Agentflow's vocabulary. */
export function findAgentflowKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  if (source.root.body.type !== "AgentflowDiagram")
    throw new Error("Expected Agentflow")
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
  const joined = new Set([
    ...findLinesWithOwnSemicolons(source),
    // end/global never take LF, and %% after a separator is a real comment
    // (diagrams/agentflow.md, Shared units and Preserved comments;
    // docs/agentflow.md, Kept lines and Comments).
    ...findLinesAfterWords(source, statements, [
      "accTitle",
      "accDescr",
      "click",
      "call",
      "href",
    ]),
    ...findLinesAfterEmptyStyle(source, statements),
  ])
  const verbatim = new Set([
    ...directionText,
    ...findStyleLinesWithLineSeparators(source, statements),
    ...findLinesEndedBySemicolon(source),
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
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * The `;` of the containers among the statements that follow an empty
 * description block on the line of the header of a `global`, or of a
 * `flow` with a title or a data block, and that no statement follows on the
 * line, only directives and `end`. The block moves to a line of its own, and
 * after it the `;` would be a statement of the container (docs/agentflow.md,
 * Semicolons). After the name alone the block stays on the line of the header.
 */
export function findSemicolonsLeftByContainerBlocks(
  source: Source,
  statements: readonly AgentflowStatement[],
): number[] {
  const found: number[] = []
  const { tokens } = source.root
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
      let after = findFirstIndex(
        tokens,
        (token) => token.range[0] >= block.range[1],
      )
      while (tokens[after]?.type === "Directive") after++
      const token = tokens[after]
      const lineEnd = lineEndOf(source, block.range[1] - 1)
      if (token?.value !== ";" || token.range[0] >= lineEnd) continue
      const offset = token.range[0]
      // A `;` that mermaid.js reads is a member of the container.
      const isStatement =
        !source.ignoredSemicolons.has(offset) &&
        container.body.some(
          (statement) =>
            statement.type === "AgentflowEmptyStatement" &&
            statement.range[0] === offset,
        )
      const rest = textRead(source, token.range[1], lineEnd).trim()
      if (
        !isStatement &&
        (rest === "" || rest.split(" ").every((word) => word === "end"))
      )
        found.push(offset)
    }
  }
  return found
}
