import type { DbSummary } from "@mmd-toolkit/tests"

/**
 * The Db of a formatted eventmodeling text with the written spellings of the
 * entity types and of the frame numbers restored (docs/eventmodeling.md,
 * Authored spellings): a value takes the written form where the two are two
 * spellings of one word or of one number.
 */
export function eventmodelingSpellingDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  return restoreSpellings(before, after) as DbSummary | null
}

/** The short spelling that the formatter prints for each long word. */
const shortWords: Readonly<Record<string, string>> = {
  command: "cmd",
  event: "evt",
  processor: "pcr",
  readmodel: "rmo",
}

/** The after value with each respelled string replaced by the written one. */
function restoreSpellings(before: unknown, after: unknown): unknown {
  if (typeof before === "string" && typeof after === "string")
    return formOf(before) === after ? before : after
  if (Array.isArray(before) && Array.isArray(after))
    return after.map((value, index) => restoreSpellings(before[index], value))
  if (isRecord(before) && isRecord(after))
    return Object.fromEntries(
      Object.entries(after).map(([key, value]) => [
        key,
        restoreSpellings(before[key], value),
      ]),
    )
  return after
}

/** The printed form of a word or of a frame number. */
function formOf(value: string): string {
  if (Object.hasOwn(shortWords, value)) return shortWords[value]
  let start = 0
  while (value[start] === "0") start++
  return isDigits(value) ? value.slice(start).padStart(2, "0") : value
}

/** Whether the text is a run of ASCII digits. */
function isDigits(value: string): boolean {
  return (
    value.length > 0 &&
    [...value].every((character) => character >= "0" && character <= "9")
  )
}

/** Whether the value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
