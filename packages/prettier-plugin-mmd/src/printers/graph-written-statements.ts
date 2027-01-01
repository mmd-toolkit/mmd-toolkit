/**
 * The statements of a flowchart, a swimlane, and an agentflow diagram that are
 * printed as written as a whole. The statement layouts and the label forms,
 * which join no line break of such a statement, both ask here.
 */
import type { AgentflowStatement, FlowchartStatement } from "@mmd-toolkit/ast"
import {
  findAgentflowKeptLines,
  findContainerHeaderEnd,
  findPrintedEnd as findAgentflowPrintedEnd,
} from "./agentflow-kept-lines.ts"
import {
  agentflowStatements,
  classifyAgentflowStatement,
} from "./agentflow-layout.ts"
import { keepsStatementAsWritten } from "./data-blocks.ts"
import {
  findPrintedEnd as findFlowchartPrintedEnd,
  findSubgraphHeaderEnd,
  keptHeaderSpace,
} from "./flowchart-kept-lines.ts"
import { flowchartStatements } from "./flowchart-layout.ts"
import {
  holdsCommentDirectionOnLaterLine,
  makesDirectionLine,
} from "./graph-kept-lines.ts"
import {
  holdsJoiningRegion,
  joinsStatement,
  lineStartOf,
} from "./kept-lines.ts"
import { findTriviaBetween, type Source } from "./source.ts"

/**
 * Where the text that the layout of a statement covers ends: the line that
 * opens a subgraph, a flow, or a global block, and otherwise the printed end
 * of the statement.
 */
export function findLayoutEnd(
  source: Source,
  statement: AgentflowStatement | FlowchartStatement,
): number {
  if (source.root.diagramType !== "agentflow") {
    const flowchart = statement as FlowchartStatement
    return flowchart.type === "FlowchartSubgraphStatement"
      ? findSubgraphHeaderEnd(source, flowchart)
      : findFlowchartPrintedEnd(source, flowchart)
  }
  const classified = classifyAgentflowStatement(statement as AgentflowStatement)
  return classified.kind === "container"
    ? findContainerHeaderEnd(source, classified.statement)
    : findAgentflowPrintedEnd(source, classified.statement)
}

const writtenStatements = new WeakMap<Source, Map<object, boolean>>()

/**
 * Whether the printer prints a statement, or the line that opens a block of
 * statements, as written as a whole, apart from the lines that are kept:
 *
 * - one that holds a comment line that joins lines (`holdsJoiningRegion`);
 * - a subgraph line whose whitespace decides an id (`keptHeaderSpace`);
 * - an agentflow statement with a comment that names a direction on a later
 *   line, and a `flow` or `connector` line with trivia that would make a
 *   direction line;
 * - a statement with a data block of several lines where the printer indents
 *   with tabs (`keepsStatementAsWritten`).
 */
export function printsStatementAsWritten(
  source: Source,
  statement: AgentflowStatement | FlowchartStatement,
): boolean {
  let statements = writtenStatements.get(source)
  if (statements === undefined) {
    statements = new Map()
    writtenStatements.set(source, statements)
  }
  let written = statements.get(statement)
  if (written === undefined) {
    written = decidesAsWritten(source, statement)
    statements.set(statement, written)
  }
  return written
}

/** See `printsStatementAsWritten`, which keeps the answer. */
function decidesAsWritten(
  source: Source,
  statement: AgentflowStatement | FlowchartStatement,
): boolean {
  const start = statement.range[0]
  const end = findLayoutEnd(source, statement)
  if (holdsJoiningRegion(source, start, end, joinsStatement)) return true
  const isAgentflow = source.root.diagramType === "agentflow"
  const diagramStatements = isAgentflow
    ? agentflowStatements(source)
    : flowchartStatements(source)
  const holdsStatements = diagramStatements.listsOf(statement).length > 0
  if (isAgentflow) {
    if (
      !holdsStatements &&
      holdsCommentDirectionOnLaterLine(
        source,
        [start, end],
        findAgentflowKeptLines(source).verbatim,
      )
    )
      return true
    // A heading whose title would make a direction line stays as written (see
    // `makesDirectionLine`).
    if (
      (statement.type === "AgentflowConnectorStatement" ||
        statement.type === "AgentflowFlowStatement") &&
      statement.name !== null &&
      findAgentflowKeptLines(source).verbatim.has(lineStartOf(source, start)) &&
      findTriviaBetween(source, start, end).some((item) =>
        makesDirectionLine(source, item),
      )
    )
      return true
  } else if (
    statement.type === "FlowchartSubgraphStatement" &&
    keptHeaderSpace(source, statement) !== undefined
  ) {
    return true
  }
  // The printer decides the indentation of a line that opens a block, so its
  // data block moves with it (see `formatDataBlocks`).
  return (
    !holdsStatements &&
    keepsStatementAsWritten(
      source,
      statement.range,
      source.blockIndentation?.useTabs,
      diagramStatements,
    )
  )
}
