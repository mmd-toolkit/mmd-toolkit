import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"

/**
 * The places of the Db that hold a value that can end with the space between
 * directives, by diagram type: the three settings of a Gantt chart, and a
 * period and an event of a timeline.
 */
export const spacedValuePaths: ReadonlyMap<
  string,
  ReadonlySet<string>
> = new Map([
  ["gantt", new Set(["dateFormat", "tickInterval", "todayMarker"])],
  ["timeline", new Set(["tasks.task", "tasks.events"])],
])

/**
 * Takes away the spaces that the formatter puts between directives that touch
 * each other and follow a value: mermaid.js reads each space into the value,
 * and draws the same figure (docs/compatibility.md, Directives that touch each
 * other). The other differences of the same text stay, for the functions of
 * their kinds.
 */
export function spacedDirectiveDbForFormattingComparison(
  paths: ReadonlySet<string>,
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
): DbSummary | null {
  if (before === null || after === null) return after
  return restoreStrings(before, after, (written, printed, path) =>
    paths.has(path.join(".")) &&
    printed.startsWith(written) &&
    printed.slice(written.length).split(" ").join("") === "" &&
    beforeSource.includes(`${written}%%{`) &&
    beforeSource.includes("}%%%%{")
      ? written
      : printed,
  ) as DbSummary
}
