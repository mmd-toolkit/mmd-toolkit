import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"
import { withoutRuns } from "./text-run-margins.ts"

/** The line without the spaces, tabs, and form feeds at its end. */
function withoutLineEndBlank(line: string): string {
  let end = line.length
  while (end > 0 && " \t\f".includes(line[end - 1])) end--
  return line.slice(0, end)
}

/**
 * The text with the spaces, tabs, and form feeds at the end of each of its lines
 * removed.
 */
export function withoutLineEndBlanks(text: string): string {
  return text.split("\n").map(withoutLineEndBlank).join("\n")
}

/**
 * Whether `line` is `original` with some of those blanks at its end removed, or
 * with them as one space, as they are printed before a directive.
 */
function dropsBlanksAtTheEnd(original: string, line: string): boolean {
  const text = withoutLineEndBlank(original)
  return (
    (original.startsWith(line) &&
      withoutLineEndBlank(original.slice(line.length)) === "") ||
    (text !== original && line === `${text} `)
  )
}

/**
 * Whether the printed description is the written one, with spaces, tabs, and
 * form feeds at the end of some of its lines removed. Those that a directive or
 * a `;` leaves at the end of a line in the Db may stay in part, so each line is
 * compared on its own.
 */
function dropsOnlyLineEndBlanks(written: string, printed: string): boolean {
  const writtenLines = written.split("\n")
  const printedLines = printed.split("\n")
  return (
    writtenLines.length === printedLines.length &&
    printedLines.every(
      (line, index) =>
        dropsBlanksAtTheEnd(writtenLines[index], line) ||
        dropsBlanksAtTheEnd(withoutRuns(writtenLines[index]), line),
    )
  )
}

/**
 * Checks the description of a formatted diagram even though the spaces, tabs,
 * and form feeds at the end of its lines are gone. mermaid.js keeps them in the
 * Db of most diagram types and draws the description without them
 * (docs/compatibility.md, Whitespace at the end of a line of a description
 * block). A description that differs from the written one only by those
 * characters, also with the runs of the exception that precedes this one, is
 * restored from the written Db. Every other difference stays, a no-break space
 * and a U+3000 among them.
 */
export function descriptionLineEndDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  return restoreStrings(before, after, (written, printed, path) => {
    if (path.join(".") !== "accDescr") return printed
    return dropsOnlyLineEndBlanks(written, printed) ? written : printed
  }) as DbSummary
}
