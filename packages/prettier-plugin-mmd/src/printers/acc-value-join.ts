import { lineStartOf } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findTokensBetween,
  isLineSeparator,
  isSeparatorGapCharacter,
  skipRemoved,
  textRead,
} from "./source.ts"

/**
 * The diagram types whose accessibility lines the oldest version that counts
 * reads with a lexer built with jison, and the pinned version with a grammar
 * that ends the value before a `%%` or at the end of its line. Both lexers
 * take what follows `accTitle`, `\s*`, `:`, and `\s*` up to the end of the
 * line as the value, a `%%` included, and the whitespace after an empty `:`
 * reaches over the line breaks (see `isReadAsAccValueByOlderVersions`).
 */
export const diagramTypesWithJisonAccessibilityLines: ReadonlySet<string> =
  new Set(["gitGraph", "pie"])

/** The statements of a body that have a `type`, as far as this module reads them. */
interface BodyItem {
  readonly type: string
  readonly range: readonly [number, number]
  readonly value?: unknown
}

/** The statements kept as written and those read as values by 10.9.8. */
const joinedBySource = new WeakMap<
  Source,
  { kept: ReadonlySet<BodyItem>; values: ReadonlySet<BodyItem> }
>()

/**
 * Whether the statement is read by a version that counts as the value of an
 * `accTitle:` or an `accDescr:` that has none before it. Their lexer, built
 * with jison, takes `accTitle`, `\s*`, `:`, and `\s*` before it reads the
 * value, so the whitespace after an empty `:` includes the line breaks, and
 * the value is the first line that holds more than whitespace once mermaid.js
 * has removed the directives and the comment lines. Where the next statement
 * starts on that line, its text is the title or the description there, so it
 * stays as written. The pinned
 * grammar ends the value at the end of its line and reads the next line as a
 * statement (docs/pie.md, Accessibility lines). Only a pie chart and a gitGraph
 * are read so by a version that counts: the other diagram types whose grammar
 * ends the value at the end of its line have no such version.
 *
 * Statements paired with an empty value in the tree stay as written too.
 * Only the actual reading decides whether a later line of `%%` can be a
 * value (`onlyReadLines`).
 */
export function isReadAsAccValueByOlderVersions(
  source: Source,
  statement: BodyItem,
  { onlyReadLines = false }: { onlyReadLines?: boolean } = {},
): boolean {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)) {
    return false
  }
  let joined = joinedBySource.get(source)
  if (joined === undefined) {
    const kept = new Set<BodyItem>()
    const values = new Set<BodyItem>()
    const { body } = source.root
    const items = "body" in body ? (body.body as readonly BodyItem[]) : []
    let afterEmptyAcc = false
    /** The end of an empty accessibility line that can take a later value. */
    let valueFrom: number | undefined
    for (const item of items) {
      if (item.type.endsWith("IgnoredText")) continue
      // Only a statement that starts on the first line that 10.9.8 reads after
      // an empty one is its value: a line with no statement can be the value
      // too (docs/compatibility.md, Accessibility lines that the oldest
      // version reads to the end).
      const isValue =
        valueFrom !== undefined &&
        !textRead(source, valueFrom, item.range[0]).trimStart().includes("\n")
      if (afterEmptyAcc || isValue) kept.add(item)
      if (isValue) values.add(item)
      // A line taken as a value starts no statement in that reading.
      const empty =
        (item.type.endsWith("AccTitleStatement") ||
          item.type.endsWith("AccDescrStatement")) &&
        hasNoValue(item)
      afterEmptyAcc = !afterEmptyAcc && empty
      valueFrom =
        !isValue && empty && !takesNoLaterAccValue(source, item)
          ? item.range[1]
          : undefined
    }
    joined = { kept, values }
    joinedBySource.set(source, joined)
  }
  return (onlyReadLines ? joined.values : joined.kept).has(statement)
}

/**
 * Whether an empty accessibility line of pie or gitGraph takes no later value.
 * A `%%` left on the line after directive removal is already a value
 * (docs/compatibility.md, Accessibility lines that the oldest version reads
 * to the end). One left before the keyword on its line, as of a `%%{` block
 * that is no directive, makes 10.9.8 read the rest of the line as a comment,
 * so it reads no accessibility statement there (the same section).
 */
export function takesNoLaterAccValue(
  source: Source,
  statement: BodyItem,
): boolean {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)) {
    return false
  }
  const [start, end] = statement.range
  if (textRead(source, lineStartOf(source, start), start).includes("%%")) {
    return true
  }
  const colon = findTokensBetween(source, start, end).find(
    (token) => token.value === ":",
  )
  let next = skipRemoved(source, colon?.range[1] ?? end)
  while (isSeparatorGapCharacter(source.text[next]))
    next = skipRemoved(source, next + 1)
  return source.text.startsWith("%%", next)
}

/** Whether an `accTitle:` or `accDescr:` statement has no value, or whitespace only. */
export function hasNoValue(item: BodyItem): boolean {
  const { value } = item
  if (value === null || value === undefined) return true
  return (
    typeof value === "object" &&
    "value" in value &&
    typeof value.value === "string" &&
    value.value.trim() === ""
  )
}

/**
 * Where a `%%` ends that the oldest version that counts reads as part of the
 * value of a title, an `accTitle:`, or an `accDescr:` line, or undefined. A
 * value that ends at a U+2028 or U+2029 is followed by a comment region, which
 * mermaid.js removes with the line feed that ends it; the line after the
 * region then goes on the line of the value. A line of `%%` and nothing else
 * is no comment line, so it stays, and the oldest version reads it as the
 * text of the value (a title), or as the text of the value that the drawing
 * shows (an accessibility line), while the pinned grammar reads it as a
 * comment. The statement and the text up to that `%%` stay as written:
 * printing the comment region and the `%%` on lines of their own gives the
 * value and a `%%` line there (docs/pie.md, Title and Accessibility lines).
 */
export function findPercentLineReadByOlderVersions(
  source: Source,
  statement: BodyItem,
): number | undefined {
  // The oldest version that counts reads the title of a pie chart with that
  // lexer; it rejects the title of a gitGraph, which has no such reading.
  const isTitle =
    statement.type.endsWith("TitleStatement") &&
    !statement.type.endsWith("AccTitleStatement")
  const readsValue =
    statement.type.endsWith("AccTitleStatement") ||
    statement.type.endsWith("AccDescrStatement") ||
    (isTitle && source.root.diagramType === "pie")
  if (
    !diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType) ||
    !readsValue
  )
    return undefined
  const { value } = statement
  if (typeof value !== "object" || value === null || !("range" in value))
    return undefined
  const valueEnd = (value.range as readonly [number, number])[1]
  if (!isLineSeparator(source.text[valueEnd - 1])) return undefined
  const position = skipRemoved(source, valueEnd)
  if (
    position === valueEnd ||
    !source.text.startsWith("%%", position) ||
    source.text.startsWith("%%{", position)
  )
    return undefined
  const after = source.text[position + 2]
  return after === undefined || after === "\n" || after === "\r"
    ? position + 2
    : undefined
}
