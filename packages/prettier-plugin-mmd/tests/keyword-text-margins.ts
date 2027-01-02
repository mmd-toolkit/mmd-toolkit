import type { Root } from "@mmd-toolkit/ast"
import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"
import { withoutBlanks } from "./db-values.ts"

/**
 * The spaces and tabs of a text that mermaid.js keeps in the Db and draws
 * without, and that the formatter leaves out: at both ends, or at the end; or
 * one space that the formatter adds at the end of a text that has none; or the
 * spaces and tabs at the end, together with
 * the spaces that the formatter adds at the start of a text that has none, each
 * after a directive; or the spaces that the formatter adds after the
 * directives that start a description written after a space or a tab; or, for
 * a description of an eventmodeling diagram, those directive spaces, or the
 * spaces and tabs at the end with each other run of them as one space.
 */
type Ends =
  | "both"
  | "both-of-title"
  | "end"
  | "space"
  | "end-and-start-space"
  | "added-after-directive"
  | "end-and-start-blanks"
  | "eventmodeling-description"
  | "c4-description"
  | "both-of-axis-format"
  | "both-of-date-format"
  | "both-of-today-marker"

/**
 * The keys of the Db that hold a text after a keyword, for each diagram type: a
 * title, and the date format, the axis format, and the today marker of a Gantt
 * chart, whose whitespace at both ends the formatter leaves out; the events of
 * a timeline whose whitespace at the end it leaves out, since the whitespace at
 * their start is the padding that aligns colons, and to which it adds spaces at
 * the start of a text that has none, each after a directive; the second
 * description of a state, whose whitespace at the end it leaves out and whose
 * whitespace at the start it makes one space, the space after the `:`; the
 * periods of a timeline, to which it adds one space at the end where there is
 * none, before a colon; and the name of a task of a Gantt chart and the
 * description of a task of a user journey, whose whitespace at the end, before
 * the first colon, the formatter sets so that the colons of the tasks of a
 * section stand in one column, or leaves out. The name of a section is not one:
 * two sections that differ by their whitespace are two sections; and the
 * description of an `accDescr:` line of an eventmodeling diagram, which
 * mermaid.js reads with the keyword and to which the formatter adds spaces
 * after the directives that start the text, or leaves out the spaces and tabs
 * at its end and prints each other run as one space (docs/eventmodeling.md,
 * Title). The formatter also leaves out the form feeds at the ends of the
 * description of a C4 diagram, which the browser drops from the description
 * that it computes.
 */
const keywordTextKeys: ReadonlyMap<string, ReadonlyMap<string, Ends>> = new Map(
  [
    [
      "gantt",
      new Map<string, Ends>([
        ["axisFormat", "both-of-axis-format"],
        ["dateFormat", "both-of-date-format"],
        ["task", "end"],
        ["title", "both-of-title"],
        ["todayMarker", "both-of-today-marker"],
      ]),
    ],
    [
      "journey",
      new Map<string, Ends>([
        ["task", "end"],
        ["title", "both-of-title"],
      ]),
    ],
    ["sequence", new Map<string, Ends>([["title", "both-of-title"]])],
    ["venn", new Map<string, Ends>([["title", "both-of-title"]])],
    [
      "timeline",
      new Map<string, Ends>([
        ["events", "end-and-start-space"],
        ["task", "space"],
        ["title", "both-of-title"],
      ]),
    ],
    [
      "c4",
      new Map<string, Ends>([
        ["accDescr", "c4-description"],
        ["title", "both-of-title"],
      ]),
    ],
    [
      "stateDiagram",
      new Map<string, Ends>([["description", "end-and-start-blanks"]]),
    ],
    [
      "eventmodeling",
      new Map<string, Ends>([["accDescr", "eventmodeling-description"]]),
    ],
  ],
)

/**
 * The texts whose spaces and tabs a declared `white-space` draws, so that every
 * difference in them stays where the written text can declare one that keeps
 * them: a title, the name of a task of a Gantt chart or of a user journey, the
 * axis format of a Gantt chart, and the second description of a state. The
 * events and the periods of a timeline are drawn without the blanks at their
 * end, and no drawing shows an accessibility description.
 */
const drawnUnderWhiteSpace: ReadonlySet<Ends> = new Set([
  "both-of-title",
  "end",
  "both-of-axis-format",
  "end-and-start-blanks",
])

/**
 * Whether the text can declare a `white-space` that keeps spaces: it holds
 * `white-space`, and `pre` or `break-spaces`, one of which every value of
 * `white-space` and `white-space-collapse` that keeps spaces holds; in any
 * case. A `\` before a hexadecimal digit, as in CSS, or a `u`, as in JSON, can
 * write any of these characters. The text is read more widely than the
 * formatter reads a declaration, and not with its functions, so that a
 * declaration that the formatter misses shows as a difference.
 */
function canKeepBlanks(source: string): boolean {
  const text = source.toLowerCase()
  const holdsEscape = text
    .split("\\")
    .slice(1)
    .some((after) => after !== "" && "0123456789abcdefu".includes(after[0]))
  return (
    holdsEscape ||
    (text.includes("white-space") &&
      (text.includes("pre") || text.includes("break-spaces")))
  )
}

/** The diagram types whose texts after a keyword the formatter trims. */
export const keywordTextDiagramTypes: ReadonlySet<string> = new Set(
  keywordTextKeys.keys(),
)

/** Whether the text starts with a space or a tab. */
function startsWithBlank(text: string): boolean {
  return text.startsWith(" ") || text.startsWith("\t")
}

/** The text without the spaces and tabs at its end. */
function withoutTrailingBlanks(text: string): string {
  let end = text.length
  while (end > 0 && (text[end - 1] === " " || text[end - 1] === "\t")) end--
  return text.slice(0, end)
}

/** The text without the spaces at its start. A tab stays. */
function withoutLeadingSpaces(text: string): string {
  let start = 0
  while (text[start] === " ") start++
  return text.slice(start)
}

/**
 * Whether the printed description of an eventmodeling diagram is the written
 * one with spaces added before its text, where a space or a tab stands after
 * the colon of the written one.
 */
function addsSpacesBeforeText(written: string, printed: string): boolean {
  let start = written.indexOf(":") + 1
  if (start === 0 || !startsWithBlank(written.slice(start))) return false
  while (written[start] === " " || written[start] === "\t") start++
  return (
    printed.startsWith(written.slice(0, start)) &&
    withoutLeadingSpaces(printed.slice(start)) === written.slice(start)
  )
}

/**
 * The text with each run of spaces and tabs after its first other character as
 * one space: the run at its start stands before the keyword.
 */
function withRunsAsOneSpace(text: string): string {
  let start = 0
  while (text[start] === " " || text[start] === "\t") start++
  let result = text.slice(0, start)
  while (start < text.length) {
    let end = start
    while (text[end] === " " || text[end] === "\t") end++
    result += end > start ? " " : text[start]
    start = Math.max(end, start + 1)
  }
  return result
}

/**
 * Whether the printed text is the written one with each run of spaces and tabs
 * after its start as one or two spaces, never longer than written, and with or
 * without the blanks at its end. The run at its start stands before the
 * keyword and is as written. Two spaces stay where mermaid.js removes a
 * directive and leaves the spaces printed on its two sides together.
 */
function shortensRuns(written: string, printed: string): boolean {
  let from = skipBlanks(written, 0)
  let to = from
  if (printed.slice(0, to) !== written.slice(0, from)) return false
  while (to < printed.length) {
    const writtenEnd = skipBlanks(written, from)
    const printedEnd = skipBlanks(printed, to)
    if (writtenEnd === from && printedEnd === to) {
      if (written[from] !== printed[to]) return false
      from++
      to++
      continue
    }
    const run = printed.slice(to, printedEnd)
    if ((run !== " " && run !== "  ") || run.length > writtenEnd - from)
      return false
    from = writtenEnd
    to = printedEnd
  }
  return withoutTrailingBlanks(written.slice(from)) === ""
}

/** The offset of the first character from `offset` that is no space or tab. */
function skipBlanks(text: string, offset: number): number {
  let end = offset
  while (text[end] === " " || text[end] === "\t") end++
  return end
}

/** The text without the blanks and line separators at its end. */
function withoutTrailingSeparators(text: string): string {
  let end = text.length
  while (end > 0 && " \t\u2028\u2029".includes(text[end - 1])) end--
  return text.slice(0, end)
}

/** Whether the character is a space, a tab, or a form feed. */
function isSpaceTabOrFormFeed(character: string): boolean {
  return character === " " || character === "\t" || character === "\f"
}

/** The text without the spaces, tabs, and form feeds at its ends. */
function withoutOuterFormFeeds(text: string): string {
  let start = 0
  let end = text.length
  while (start < end && isSpaceTabOrFormFeed(text[start])) start++
  while (end > start && isSpaceTabOrFormFeed(text[end - 1])) end--
  return text.slice(start, end)
}

/** Whether the printed text differs from the written one only as `ends` permits. */
function isSameText(ends: Ends, written: string, printed: string): boolean {
  if (
    ends === "both" ||
    ends === "both-of-title" ||
    ends === "both-of-axis-format"
  )
    return withoutBlanks(written) === withoutBlanks(printed)
  if (ends === "c4-description") {
    if (withoutBlanks(written) === withoutBlanks(printed)) return true
    // The runs of a text that lost form feeds are compared here: the functions
    // that run before do not restore them across a form feed.
    const inside = withoutOuterFormFeeds(written)
    // A description of form feeds, spaces, and tabs only stays as written.
    return (
      inside !== "" &&
      inside !== withoutBlanks(written) &&
      withRunsAsOneSpace(inside) === withRunsAsOneSpace(withoutBlanks(printed))
    )
  }
  // A date format of `D` and a today marker of `off` are read otherwise with
  // whitespace around them, and a blank value is printed as written. A U+2028
  // or U+2029 at the end of a date format is left out too.
  if (ends === "both-of-date-format" || ends === "both-of-today-marker") {
    const value = withoutBlanks(
      ends === "both-of-date-format"
        ? withoutTrailingSeparators(written)
        : written,
    )
    const meaningful = ends === "both-of-date-format" ? "D" : "off"
    return (
      value !== "" && value !== meaningful && value === withoutBlanks(printed)
    )
  }
  if (ends === "end")
    return withoutTrailingBlanks(written) === withoutTrailingBlanks(printed)
  if (ends === "end-and-start-space") {
    const trimmed = withoutTrailingBlanks(written)
    const printedTrimmed = withoutTrailingBlanks(printed)
    return (
      printedTrimmed === trimmed ||
      (!startsWithBlank(written) &&
        withoutLeadingSpaces(printedTrimmed) === trimmed)
    )
  }
  if (ends === "eventmodeling-description") {
    return (
      shortensRuns(written, printed) || addsSpacesBeforeText(written, printed)
    )
  }
  if (ends === "end-and-start-blanks") {
    const trimmed = withoutTrailingBlanks(written)
    const printedTrimmed = withoutTrailingBlanks(printed)
    return (
      printedTrimmed === trimmed ||
      (printedTrimmed.startsWith(" ") &&
        withoutBlanks(printedTrimmed) === withoutBlanks(trimmed))
    )
  }
  if (ends === "added-after-directive")
    return addsSpacesBeforeText(written, printed)
  return (
    printed === written ||
    (written === withoutTrailingBlanks(written) && printed === `${written} `)
  )
}

/** The text without the U+2028 and U+2029 at its end. */
function withoutSeparatorsAtEnd(text: string): string {
  let end = text.length
  while (text[end - 1] === "\u2028" || text[end - 1] === "\u2029") end--
  return text.slice(0, end)
}

/**
 * Restores the U+2028 and U+2029 at the end of the last section name or date
 * format that the formatter leaves out before a last comment line
 * (docs/compatibility.md, A comment line after U+2028 or U+2029). The section
 * or the date format has to be the last statement of the written text, with
 * comments and no directive after it. A space or a tab of it stays. A date
 * format that holds more than blanks is restored with the texts after a keyword.
 */
export function lastTextSeparatorDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  { body, comments, directives }: Root,
): DbSummary | null {
  if (before === null || after === null) return after
  if (body.type !== "GanttDiagram" && body.type !== "JourneyDiagram")
    return after
  const statement = body.body.at(-1)
  if (
    statement?.type !== "GanttSectionStatement" &&
    statement?.type !== "JourneySectionStatement" &&
    statement?.type !== "GanttDateFormatStatement"
  )
    return after
  const [, textEnd] = statement.range
  // The tree also holds a directive that is written in a comment.
  if (
    !comments.some(({ range }) => range[0] >= textEnd) ||
    directives.some(
      ({ range: [from, to] }) =>
        from >= textEnd &&
        !comments.some(({ range }) => range[0] <= from && to <= range[1]),
    )
  )
    return after
  if (statement.type === "GanttDateFormatStatement") {
    const format = before.dateFormat
    // The `D` alone is another format than with a character after it.
    return typeof format === "string" &&
      after.dateFormat !== "D" &&
      withoutSeparatorsAtEnd(format) === after.dateFormat
      ? { ...after, dateFormat: format }
      : after
  }
  const written = before.sections
  const printed = after.sections
  if (!Array.isArray(written) || !Array.isArray(printed)) return after
  const name = written.at(-1)
  if (typeof name !== "string" || written.length !== printed.length)
    return after
  return withoutSeparatorsAtEnd(name) === printed.at(-1)
    ? { ...after, sections: [...printed.slice(0, -1), name] }
    : after
}

/**
 * Checks the texts after a keyword of a formatted diagram even though the
 * whitespace at their ends changed. mermaid.js reads one whitespace character
 * after the keyword and keeps the rest in the Db, and draws the same text
 * without it (docs/compatibility.md, Texts after a keyword that are drawn the
 * same). A text that differs from the written one only by the spaces and tabs
 * at the ends that the formatter leaves out is restored from the written Db.
 * Every other difference stays, as does every difference in a text whose blanks
 * a `white-space` of the written text `source` can keep in the drawing.
 */
export function keywordTextDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  diagramType: string,
  source: string,
): DbSummary | null {
  const keys = keywordTextKeys.get(diagramType)
  if (before === null || after === null || keys === undefined) return after
  const isDrawn = canKeepBlanks(source)
  return restoreStrings(before, after, (written, printed, path) => {
    const key = path.at(-1)
    const ends = key === undefined ? undefined : keys.get(key)
    if (ends === undefined || (isDrawn && drawnUnderWhiteSpace.has(ends)))
      return printed
    const same = isSameText(ends, written, printed)
    return same ? written : printed
  }) as DbSummary
}
