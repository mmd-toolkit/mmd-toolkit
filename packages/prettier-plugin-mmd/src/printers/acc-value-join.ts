import type { Source } from "./source.ts"
import {
  findHiddenFormStartingAt,
  findReadStart,
  findTokensBetween,
  findTriviaAt,
  isAtLineEnd,
  isLineSeparator,
  isSeparatorGapCharacter,
  isWhitespace,
  skipBlanksAndRemoved,
  skipRemoved,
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
 * the next statement, after the blank lines and the comments and directives
 * that mermaid.js removes first, is the value. The text of that statement is
 * the title or the description there, so it stays as written. The pinned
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
    let afterReadAcc = false
    for (const item of items) {
      if (item.type.endsWith("IgnoredText")) continue
      if (afterEmptyAcc || afterReadAcc) kept.add(item)
      if (afterReadAcc) values.add(item)
      // A line taken as a value starts no statement in that reading.
      const empty =
        (item.type.endsWith("AccTitleStatement") ||
          item.type.endsWith("AccDescrStatement")) &&
        hasNoValue(item)
      afterEmptyAcc = !afterEmptyAcc && empty
      afterReadAcc =
        !afterReadAcc &&
        empty &&
        !takesNoLaterAccValue(source, item) &&
        !readsNoStatementNext(source, item.range[1])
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
 * to the end). An ignored `;` beside the colon means that a `%%{` block
 * that is no directive put `style:#` before the keyword. 10.9.8 reads no
 * accessibility statement there (docs/compatibility.md, A line of `%%`
 * alone). The `;` can stand before the `:` or be the first character read
 * after it, inside the range of the statement or outside it.
 */
export function takesNoLaterAccValue(
  source: Source,
  statement: BodyItem,
): boolean {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)) {
    return false
  }
  const [start, end] = statement.range
  const colon = findTokensBetween(source, start, end).find(
    (token) => token.value === ":",
  )
  const valueStart = colon?.range[1] ?? end
  let next = skipRemoved(source, valueStart)
  while (isSeparatorGapCharacter(source.text[next]))
    next = skipRemoved(source, next + 1)
  if (source.text.startsWith("%%", next)) return true
  const after = findReadStart(source, valueStart)
  return findTokensBetween(source, start, after + 1).some((token) =>
    source.ignoredSemicolons.has(token.range[0]),
  )
}

/**
 * Whether the first line after `offset` that 10.9.8 reads holds no statement of
 * the tree: a `%%` and nothing else, or a hidden `%%{` block and nothing else.
 * It removes blank lines, directives, and comments with a character after their
 * `%%` first, and leaves those two, so such a line is the value of an empty
 * accessibility line (docs/compatibility.md, A line of `%%` alone).
 */
function readsNoStatementNext(source: Source, offset: number): boolean {
  let position = offset
  while (position < source.text.length) {
    const trivia = findTriviaAt(source, position)
    if (trivia !== undefined) {
      if (isBarePercentLine(source, position)) return true
      position = trivia.range[1]
    } else if (isWhitespace(source.text[position])) position++
    else break
  }
  const form = findHiddenFormStartingAt(source, position)
  if (form === undefined) return false
  const rest = skipBlanksAndRemoved(source, form.range[1], source.text.length)
  return isAtLineEnd(source, rest)
}

/** Whether a `%%` with nothing after it on its line starts at `offset`. */
function isBarePercentLine(source: Source, offset: number): boolean {
  if (!source.text.startsWith("%%", offset)) return false
  const after = source.text[offset + 2]
  return after === undefined || after === "\n" || after === "\r"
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
  if (position === valueEnd) return undefined
  return isBarePercentLine(source, position) ? position + 2 : undefined
}
