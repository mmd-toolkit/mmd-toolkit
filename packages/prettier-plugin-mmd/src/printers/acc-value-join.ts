import type { Node } from "@mmd-toolkit/ast"
import { parse } from "@mmd-toolkit/parser"
import type { AtomLayout } from "./atoms.ts"
import { lineEndOf, lineStartOf } from "./kept-lines.ts"
import { keptAsWritten } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  createSource,
  findTokensBetween,
  isLineSeparator,
  isWhitespace,
  isWordCharacter,
  skipRemoved,
  textRead,
  textReadBeforeLineRule,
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

/**
 * The statements kept as written, those read as values by 10.9.8, and those
 * kept to their end for an empty value in the tree or a failed second reading.
 */
const joinedBySource = new WeakMap<
  Source,
  Record<"kept" | "values" | "paired", ReadonlySet<BodyItem>> & {
    /**
     * Where a value that the second reading cannot tell can stand: from the
     * end of each empty accessibility line to the next statement.
     */
    readonly openGaps: readonly (readonly [number, number])[]
  }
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
 * Statements paired with an empty value in the tree stay as written too, as do
 * the statements that can be the value after each empty line where the second
 * reading fails.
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
  return joinedOf(source)[onlyReadLines ? "values" : "kept"].has(statement)
}

/**
 * Whether a statement that is kept for an accessibility value is kept to its
 * end: one paired with an empty value in the tree or kept after a failed second
 * reading, a description block, and a string whose later line starts another
 * accessibility value or a pie title in 10.9.8 (docs/pie.md, Accessibility
 * lines; docs/gitgraph.md, Title and common values).
 * Of any other, only the first line stays as written (see `keepValueLine`).
 */
export function isKeptToItsEnd(
  source: Source,
  statement: BodyItem,
  values: readonly Node[],
): boolean {
  return (
    statement.type.endsWith("AccDescrBlockStatement") ||
    joinedOf(source).paired.has(statement) ||
    values.some(
      (value) =>
        value.type === "StringLiteral" &&
        startsLaterStatement(
          source.root.diagramType,
          readByOldestVersion(source, ...value.range),
        ),
    )
  )
}

/**
 * Whether 10.9.8 can start an accessibility statement, or in a pie chart a
 * title, at a later line of `read`. Its lexer takes whitespace, line breaks
 * included, between `accTitle` or `accDescr` and the `:` or the `{`, and ends
 * `title` before any character that is no word character.
 */
function startsLaterStatement(diagramType: string, read: string): boolean {
  const text = read.toLowerCase()
  for (
    let end = text.indexOf("\n");
    end !== -1;
    end = text.indexOf("\n", end + 1)
  ) {
    const rest = text.slice(end + 1).trimStart()
    if (
      startsAccStatement(rest, "acctitle", [":"]) ||
      startsAccStatement(rest, "accdescr", [":", "{"]) ||
      (diagramType === "pie" &&
        rest.startsWith("title") &&
        !isWordCharacter(rest[5]))
    )
      return true
  }
  return false
}

/** Whether `text` starts with `keyword` and one of `marks` after whitespace. */
function startsAccStatement(
  text: string,
  keyword: string,
  marks: readonly string[],
): boolean {
  if (!text.startsWith(keyword)) return false
  const rest = text.slice(keyword.length).trimStart()
  return marks.some((mark) => rest.startsWith(mark))
}

/** The statements of `joinedBySource`, found once for each source. */
function joinedOf(source: Source) {
  let joined = joinedBySource.get(source)
  if (joined === undefined) {
    const kept = new Set<BodyItem>()
    const values = new Set<BodyItem>()
    const paired = new Set<BodyItem>()
    const { body } = source.root
    const items = "body" in body ? (body.body as readonly BodyItem[]) : []
    const failed =
      diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType) &&
      readOnceMore(source).failed
    const openGaps: [number, number][] = []
    let afterEmptyAcc = false
    // Where the reading failed, what one removal leaves and the directives
    // that the second removal takes from it.
    const once = failed
      ? textReadBeforeLineRule(source, 0, source.text.length)
      : ""
    const takenAgain = findDirectiveRanges(once)
    /** The end of the `:` of an empty accessibility line that 10.9.8 reads. */
    let valueFrom: number | undefined,
      /** The end of an empty accessibility line, where the reading failed. */
      openFrom: number | undefined
    for (const item of items) {
      if (item.type.endsWith("IgnoredText")) continue
      // A failed second reading gives no value line to identify. An empty line
      // takes one line as its value, so keep the statements after each up to
      // one with no `%%` before it on its line that no directive of what one
      // removal leaves takes whole (docs/pie.md, Accessibility lines).
      if (failed) {
        if (openFrom !== undefined) {
          kept.add(item)
          paired.add(item)
          openGaps.push([openFrom, item.range[0]])
        }
        const [start, end] = item.range
        const canBeRemoved =
          openFrom !== undefined &&
          (source.text
            .slice(lineStartOf(source, start), start)
            .includes("%%") ||
            isTaken(
              takenAgain,
              textReadBeforeLineRule(source, 0, start).length,
              textReadBeforeLineRule(source, 0, end).length,
            ))
        openFrom = canBeRemoved || isEmptyAccLine(item) ? end : undefined
        continue
      }
      // A statement that the second removal takes is none in the reading of
      // 10.9.8, while the pinned grammar still pairs it.
      const isRemoved = leavesOnlyWhitespace(
        source,
        item.range[0],
        item.range[1],
      )
      // Only a statement that starts on the first line that 10.9.8 reads after
      // an empty one is its value: a line with no statement can be the value
      // too (docs/compatibility.md, Accessibility lines that the oldest
      // version reads to the end).
      const isValue =
        !isRemoved &&
        valueFrom !== undefined &&
        !readByOldestVersion(source, valueFrom, item.range[0])
          .trimStart()
          .includes("\n")
      if (afterEmptyAcc || isValue) kept.add(item)
      if (afterEmptyAcc) paired.add(item)
      if (isValue) values.add(item)
      // A line taken as a value starts no statement in that reading.
      const empty = isEmptyAccLine(item)
      afterEmptyAcc = !afterEmptyAcc && empty
      // A value that stands on the line of the `:` ends before any later
      // line, so `isValue` needs no test of its own for it.
      if (isRemoved) continue
      valueFrom =
        !isValue && empty && !isUnreadStatement(source, item)
          ? findColonEnd(source, item)
          : undefined
    }
    if (openFrom !== undefined) openGaps.push([openFrom, source.text.length])
    joined = { kept, values, paired, openGaps }
    joinedBySource.set(source, joined)
  }
  return joined
}

/** Whether one of `ranges` starts before `from` and reaches `to`. */
function isTaken(
  ranges: readonly (readonly [number, number])[],
  from: number,
  to: number,
): boolean {
  return ranges.some(([start, end]) => start < from && to <= end)
}

/**
 * The directives of `text` as the removal of mermaid.js reads them, from left
 * to right (common.md, Where a directive is). One that is not closed and whose
 * argument is no word runs over line feeds, up to a U+2028, a U+2029, or the
 * end of the text, and takes the whitespace there.
 */
function findDirectiveRanges(text: string): [number, number][] {
  const ranges: [number, number][] = []

  /** The offset of the first character from `from` on that fails `holds`. */
  function skip(from: number, holds: (character: string) => boolean): number {
    let at = from
    while (at < text.length && holds(text[at])) at++
    return at
  }

  for (
    let start = text.indexOf("%%{");
    start !== -1;
    start = text.indexOf("%%{", start)
  ) {
    const name = skip(start + 3, isWhitespace)
    let at = skip(name, isWordCharacter)
    if (at === name) {
      start++
      continue
    }
    const colon = skip(at, isWhitespace)
    if (text[colon] === ":") at = colon + 1
    at = skip(at, isWhitespace)
    if (isWordCharacter(text[at])) at = skip(at, isWordCharacter)
    else {
      while (
        at < text.length &&
        !isLineSeparator(text[at]) &&
        !text.startsWith("}%%", at)
      )
        at++
    }
    at = skip(at, isWhitespace)
    if (text.startsWith("}%%", at)) at += 3
    ranges.push([start, at])
    start = at
  }
  return ranges
}

/** Whether the statement is an `accTitle:` or `accDescr:` line with no value. */
function isEmptyAccLine(item: BodyItem): boolean {
  return (
    (item.type.endsWith("AccTitleStatement") ||
      item.type.endsWith("AccDescrStatement")) &&
    hasNoValue(item)
  )
}

/**
 * Whether `offset` stands where a value that the failed second reading cannot
 * tell can stand (docs/compatibility.md, Accessibility lines that the oldest
 * version reads to the end).
 */
export function canStandInUnreadAccValue(
  source: Source,
  offset: number,
): boolean {
  return (
    diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType) &&
    readOnceMore(source).failed &&
    joinedOf(source).openGaps.some(
      ([from, to]) => offset >= from && offset < to,
    )
  )
}

/**
 * Whether an empty accessibility line of pie or gitGraph takes no later value:
 * 10.9.8 reads no statement there, or reads a value on the line of the `:`
 * (docs/compatibility.md, Accessibility lines that the oldest version reads
 * to the end).
 */
export function takesNoLaterAccValue(
  source: Source,
  statement: BodyItem,
): boolean {
  if (!diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)) {
    return false
  }
  if (isUnreadStatement(source, statement)) return true
  const colonEnd = findColonEnd(source, statement)
  return readRestOfLine(source, colonEnd, statement.range[1]).trim() !== ""
}

/**
 * Whether 10.9.8 reads no accessibility statement where this one stands: the
 * removal of directives and comment lines takes its keyword, or a `%%` stays
 * before it on its line, as of a `%%{` block that is no directive, so that the
 * line is a comment from there.
 */
function isUnreadStatement(source: Source, statement: BodyItem): boolean {
  const [start] = statement.range
  const colonEnd = findColonEnd(source, statement)
  return (
    !readByOldestVersion(source, start, colonEnd).startsWith("acc") ||
    readLineUpTo(source, start).includes("%%")
  )
}

/**
 * The line of `offset` up to it, as 10.9.8 reads it. The second removal can
 * join lines, so where the text is read once more, the line is found in all
 * that stands before `offset`.
 */
function readLineUpTo(source: Source, offset: number): string {
  const joinsLines = readOnceMore(source).source !== undefined
  const from = joinsLines ? 0 : lineStartOf(source, offset)
  const read = readByOldestVersion(source, from, offset)
  return read.slice(read.lastIndexOf("\n") + 1)
}

/**
 * The text from `offset` to the end of its line, as 10.9.8 reads it, where the
 * statement that holds `offset` ends at `end` (see `readLineUpTo`).
 */
function readRestOfLine(source: Source, offset: number, end: number): string {
  const joinsLines = readOnceMore(source).source !== undefined
  const to = joinsLines ? source.text.length : lineEndOf(source, end)
  return readByOldestVersion(source, offset, to).split("\n", 1)[0]
}

/** Where the `:` of an accessibility line ends. */
function findColonEnd(source: Source, statement: BodyItem): number {
  const [start, end] = statement.range
  const colon = findTokensBetween(source, start, end).find(
    (token) => token.value === ":",
  )
  return colon?.range[1] ?? end
}

/**
 * The text from `from` to `to` as 10.9.8 reads it. It removes the directives
 * and the comment lines twice, so where a `%%{` is left after one removal, as
 * `%%{y}%%` of `%%{%%{x}%%y}%%`, the text that is left is read once more: the
 * second removal can take a `%%`, a line break, or the `style:#` that makes a
 * `;` of a line ignored. Where the second reading fails, the statements that
 * can be a value are kept instead of identified from the text that one removal
 * leaves.
 */
function readByOldestVersion(source: Source, from: number, to: number): string {
  const { source: again } = readOnceMore(source)
  if (again === undefined) return textRead(source, from, to)
  return textRead(
    again,
    textReadBeforeLineRule(source, 0, from).length,
    textReadBeforeLineRule(source, 0, to).length,
  )
}

/**
 * Whether the second removal of 10.9.8 leaves only whitespace from `from` to
 * `to` (see `readByOldestVersion`), so that a value taken at `from` can stand
 * at `to`.
 */
export function leavesOnlyWhitespace(
  source: Source,
  from: number,
  to: number,
): boolean {
  return (
    readOnceMore(source).source !== undefined &&
    readByOldestVersion(source, from, to).trim() === ""
  )
}

/** The second reading of a document, or why it has none. */
interface SecondReading {
  readonly source: Source | undefined
  /** Whether what one removal leaves does not parse. */
  readonly failed: boolean
}

const readOnceMoreBySource = new WeakMap<Source, SecondReading>()

/**
 * The text that one removal leaves of the document, read as a document, found
 * once for each source; no `source` where it holds no `%%{` or does not parse.
 */
function readOnceMore(source: Source): SecondReading {
  const cached = readOnceMoreBySource.get(source)
  if (cached !== undefined) return cached
  const once = textReadBeforeLineRule(source, 0, source.text.length)
  let again: Source | undefined
  let failed = false
  if (once.includes("%%{")) {
    try {
      again = createSource(once, parse(once))
    } catch {
      failed = true
    }
  }
  const read = { source: again, failed }
  readOnceMoreBySource.set(source, read)
  return read
}

/**
 * The layout of a statement that 10.9.8 reads as a value, made from `layout`,
 * its layout as any other statement. That version takes one line, so the
 * statement stays as written up to the end of its first line, and the gaps
 * after it, as after a label that runs over several lines, are printed as in
 * any statement (docs/compatibility.md, Accessibility lines that the oldest
 * version reads to the end).
 */
export function keepValueLine(
  source: Source,
  [start, end]: readonly [number, number],
  layout: AtomLayout,
): AtomLayout {
  const next = layout.atoms.findIndex((atom) =>
    readByOldestVersion(source, start, atom.start).includes("\n"),
  )
  if (next < 0) return keptAsWritten(start, end)
  const kept = { start, end: layout.atoms[next - 1].end }
  return { ...layout, atoms: [kept, ...layout.atoms.slice(next)] }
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
