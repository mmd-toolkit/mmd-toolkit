import type { DbSummary } from "@mmd-toolkit/tests"
import { withoutRuns } from "./text-run-margins.ts"

/**
 * The Db of a formatted eventmodeling text with the written whitespace of its
 * description restored (docs/eventmodeling.md, Description blocks): the value
 * holds the keyword and the braces, and a browser reads each run of whitespace
 * as one space. A description may differ in the length and the kind of its
 * runs, and a run that one side does not have is a difference.
 */
export function eventmodelingDescriptionDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  const written = (before as unknown as Record<string, unknown>).accDescr
  const compared = { ...(after as unknown as Record<string, unknown>) }
  const printed = compared.accDescr
  if (
    typeof written === "string" &&
    typeof printed === "string" &&
    collapsed(written) === collapsed(printed)
  )
    compared.accDescr = written
  return compared as unknown as DbSummary
}

/** The text with each run of spaces, tabs, and line breaks as one space. */
function collapsed(text: string): string {
  return withoutRuns(text.replaceAll("\n", " "))
}
