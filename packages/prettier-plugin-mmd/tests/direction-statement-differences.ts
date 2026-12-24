import type { DbSummary } from "@mmd-toolkit/tests"
import { objectOf } from "./db-values.ts"

/** The diagram types whose direction statements the formatter respells. */
export const directionStatementDiagramTypes: ReadonlySet<string> = new Set([
  "agentflow",
  "flowchart-elk",
  "flowchart-v2",
  "swimlane",
])

/**
 * Checks the subgraphs and flows of a formatted diagram even though the `TD`
 * of a direction statement is printed `TB`. mermaid.js keeps the written word
 * in the Db and draws the two the same except where the formatter keeps `TD`
 * (docs/compatibility.md, The direction of a header or a `direction`
 * statement), so a direction that was `TD` and is `TB` is restored from the
 * written Db. Every other difference stays.
 */
export function directionStatementDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  const written = before.subgraphs
  const printed = after.subgraphs
  if (!Array.isArray(written) || !Array.isArray(printed)) return after
  if (written.length !== printed.length) return after
  return {
    ...after,
    subgraphs: printed.map((subgraph, index) => {
      const printedSubgraph = objectOf(subgraph)
      if (
        printedSubgraph?.dir !== "TB" ||
        objectOf(written[index])?.dir !== "TD"
      )
        return subgraph
      return { ...printedSubgraph, dir: "TD" }
    }),
  }
}
