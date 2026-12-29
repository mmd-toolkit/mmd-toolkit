import type { EventmodelingDiagram } from "@mmd-toolkit/ast"
import { parse } from "@mmd-toolkit/parser"
import type { DbSummary, JsonValue } from "@mmd-toolkit/tests"
import { isDirectiveMove } from "./data-block-margins.ts"
import { embeddedRangesOf } from "./db-reading.ts"
import { leadingSpaces, objectOf } from "./db-values.ts"

/**
 * Exposes the formatter's permitted block-margin difference without changing
 * either raw Db. Every other field remains the formatted text's actual value.
 */
export function eventmodelingDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (!Array.isArray(before?.frames) || !Array.isArray(after?.frames))
    return after
  const framesBefore: readonly JsonValue[] = before.frames
  const framesAfter: readonly JsonValue[] = after.frames
  return {
    ...after,
    frames: framesAfter.map((frame, index) => {
      const previous = objectOf(framesBefore[index])
      const current = objectOf(frame)
      const dataBefore = objectOf(previous?.data)
      const dataAfter = objectOf(current?.data)
      if (
        current === undefined ||
        dataBefore?.kind !== "block" ||
        dataAfter?.kind !== "block" ||
        typeof dataBefore.value !== "string" ||
        typeof dataAfter.value !== "string" ||
        !isAllowedMarginChange(dataBefore.value, dataAfter.value)
      )
        return frame
      return { ...current, data: { ...dataAfter, value: dataBefore.value } }
    }),
  }
}

/**
 * Compares every authored block, including unused declarations and notes.
 * Directives and all changes beyond the permitted margin remain observable,
 * but in a block that no frame of `input`, the written text, reads: that one
 * draws nothing and can change as `isUndrawnBodyChange` says. Without the
 * input, every block is compared as one that is drawn.
 */
export function eventmodelingEmbeddedForFormattingComparison(
  before: readonly string[],
  after: readonly string[],
  input?: string,
): readonly string[] {
  const unread = input === undefined ? undefined : unreadPiecesOf(input)
  return after.map((value, index) => {
    const previous = before[index]
    return previous !== undefined &&
      (isAllowedMarginChange(previous, value) ||
        (unread?.[index] === true &&
          (isUndrawnBodyChange(previous, value) ||
            isSpacedOpening(previous, value))))
      ? previous
      : value
  })
}

/**
 * Whether the only change is the space that a directive takes where it ends the
 * line of the `{`.
 */
function isSpacedOpening(before: string, after: string): boolean {
  if (!before.startsWith("{") || !after.startsWith("{ %%{")) return false
  let start = 1
  while (before[start] === " " || before[start] === "\t") start++
  return before.slice(start) === after.slice(2)
}

/**
 * Whether a block changed only as a body that draws nothing may: its nonblank
 * rows keep their words and their depth beside one another, while the margin
 * they share, the spaces and tabs at the ends of the rows, and blank rows can
 * change. A body whose nonblank rows are all comment rows keeps a blank row
 * where it has one.
 */
function isUndrawnBodyChange(before: string, after: string): boolean {
  const [rowsBefore, rowsAfter] = [before, after].map((value) => {
    const opening = value.indexOf("\n")
    if (
      opening < 0 ||
      value.slice(0, opening).trimEnd() !== "{" ||
      value.includes("%%{")
    )
      return undefined
    const close = value.lastIndexOf("\n}")
    const lines =
      close > opening
        ? value
            .slice(opening + 1, close)
            .split("\n")
            .map((row) => row.trimEnd())
        : []
    const rows = lines.filter((row) => row !== "")
    const keepsBlank =
      rows.every((row) => row.trimStart().startsWith("%%")) &&
      lines.at(-1) === ""
    const margins = rows.map((row) => row.slice(0, -row.trimStart().length))
    const shared = margins.reduce(sharedStart, margins.at(0) ?? "")
    return [
      value.slice(close),
      String(keepsBlank),
      ...rows.map((row) => row.slice(shared.length)),
    ]
  })
  return (
    rowsBefore !== undefined &&
    rowsAfter !== undefined &&
    rowsBefore.length === rowsAfter.length &&
    rowsBefore.every((row, index) => row === rowsAfter[index])
  )
}

/**
 * Which pieces of embedded data of `input`, in source order, no frame reads:
 * those outside the first declaration of each name that a frame refers to.
 */
function unreadPiecesOf(input: string): readonly boolean[] {
  const root = parse(input)
  const declarations = new Map<string, readonly [number, number]>()
  const names: string[] = []
  for (const statement of (root.body as EventmodelingDiagram).body) {
    if (statement.type === "EventmodelingDataEntityStatement") {
      const { name } = statement.name
      if (!declarations.has(name)) declarations.set(name, statement.range)
    } else if (
      (statement.type === "EventmodelingTimeFrameStatement" ||
        statement.type === "EventmodelingResetFrameStatement") &&
      statement.dataReference !== null
    )
      names.push(statement.dataReference.name.name)
  }
  const read = names.map((name) => declarations.get(name))
  return embeddedRangesOf(root).map(
    ([start]) =>
      !read.some(
        (range) => range !== undefined && range[0] <= start && start < range[1],
      ),
  )
}

/** The start that two margins share. */
function sharedStart(margin: string, other: string): string {
  let length = 0
  while (length < margin.length && margin[length] === other[length]) length++
  return margin.slice(0, length)
}

/**
 * Checks that the nonblank rows are shifted by one number of ASCII spaces and
 * that each keeps a margin, independently of how the printer plans them.
 * Content and the renderer's ASCII-space-separated words stay the same.
 * Protected semicolons also exclude Mermaid's native entity spellings.
 */
function isAllowedMarginChange(before: string, after: string): boolean {
  if (before === after) return true
  // The closer takes the line feed that ends its line, which the renderer does
  // not read: it reads the body no further than the `}`.
  if (before.endsWith("}") && after.endsWith("}\n"))
    return isAllowedMarginChange(before, after.slice(0, -1))
  if (before.startsWith("%%{")) return isDirectiveMove(before, after)
  // A directive that touches the closing `}` leaves a line break after it in the
  // value, which the one space before the directive takes away.
  if (before === `${after}\n` && after.endsWith("}")) return true
  if (
    !before.startsWith("{\n") ||
    !after.startsWith("{\n") ||
    [before, after].some(
      (value) =>
        value.includes("<") ||
        value.includes("&") ||
        value.includes("%%{") ||
        value.includes(";"),
    )
  )
    return false
  const beforeClose = before.lastIndexOf("\n}")
  const afterClose = after.lastIndexOf("\n}")
  const suffix = before.slice(beforeClose)
  if (
    (suffix !== "\n}" && suffix !== "\n}\n") ||
    after.slice(afterClose) !== suffix
  )
    return false
  const rowsBefore = before.slice(0, beforeClose).split("\n").slice(1)
  const rowsAfter = after.slice(0, afterClose).split("\n").slice(1)
  if (rowsBefore.length !== rowsAfter.length) return false
  let shift: number | undefined
  for (const [index, row] of rowsBefore.entries()) {
    const printed = rowsAfter[index]
    if (row.trim() === "" || printed.trim() === "") {
      if (printed !== row) return false
      continue
    }
    const writtenSpaces = leadingSpaces(row)
    const printedSpaces = leadingSpaces(printed)
    const content = row.slice(writtenSpaces)
    if (content[0].trim() === "" || content !== printed.slice(printedSpaces))
      return false
    if (printedSpaces === 0) return false
    shift ??= printedSpaces - writtenSpaces
    if (printedSpaces - writtenSpaces !== shift) return false
  }
  const beforeWords = rowsBefore.join("\n").split(" ").filter(Boolean)
  const afterWords = rowsAfter.join("\n").split(" ").filter(Boolean)
  return (
    beforeWords.length === afterWords.length &&
    beforeWords.every((word, index) => word === afterWords[index])
  )
}
