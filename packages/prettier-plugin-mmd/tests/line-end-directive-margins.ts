import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"

/** The diagram types that set a directive at the end of a line apart. */
export const lineEndDirectiveDiagramTypes: ReadonlySet<string> = new Set([
  "c4",
  "flowchart-v2",
  "gantt",
  "journey",
  "sequence",
  "swimlane",
  "timeline",
])

/**
 * Takes away the space that the formatter puts before a directive at the end of
 * a line, where the written directive touches the text before it: mermaid.js
 * reads that space into the text, and draws the same figure
 * (docs/compatibility.md, Directives at the end of a line). The other
 * differences of the same text stay, for the functions of their kinds.
 */
export function lineEndDirectiveDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
): DbSummary | null {
  if (before === null || after === null) return after
  return restoreStrings(before, after, (written, printed) =>
    printed.endsWith(" ") &&
    !written.endsWith(" ") &&
    beforeSource.includes(`${written}%%{`)
      ? printed.slice(0, -1)
      : printed,
  ) as DbSummary
}
