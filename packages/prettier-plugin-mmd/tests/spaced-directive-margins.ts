import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"

/** The diagram types where a value can end with the space between directives. */
export const spacedDirectiveDiagramTypes: ReadonlySet<string> = new Set([
  "gantt",
  "timeline",
])

/**
 * Takes away the spaces that the formatter puts between directives that touch
 * each other and follow a value: mermaid.js reads each space into the value,
 * and draws the same figure (docs/compatibility.md, Directives that touch each
 * other). The other differences of the same text stay, for the functions of
 * their kinds.
 */
export function spacedDirectiveDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
): DbSummary | null {
  if (before === null || after === null) return after
  return restoreStrings(before, after, (written, printed) =>
    printed.startsWith(written) &&
    printed.slice(written.length).split(" ").join("") === "" &&
    beforeSource.includes(`${written}%%{`) &&
    beforeSource.includes("}%%%%{")
      ? written
      : printed,
  ) as DbSummary
}
