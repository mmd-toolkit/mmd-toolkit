import type { JsonObject, JsonValue } from "@mmd-toolkit/tests"

/** A JSON record, excluding arrays, primitives, null and an absent value. */
export function objectOf(value: JsonValue | undefined): JsonObject | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : undefined
}

/** The number of ASCII spaces that start a text; tabs and others are text. */
export function leadingSpaces(value: string): number {
  let end = 0
  while (value[end] === " ") end++
  return end
}

/** The text without the spaces and tabs at its ends. */
export function withoutBlanks(text: string): string {
  let start = 0
  let end = text.length
  while (start < end && (text[start] === " " || text[start] === "\t")) start++
  while (end > start && (text[end - 1] === " " || text[end - 1] === "\t")) end--
  return text.slice(start, end)
}

/**
 * The words of an icon or a class, one space apart: what two texts share that
 * differ only by spaces and tabs at their ends and in runs between words.
 */
export function decorationWords(text: unknown): unknown {
  if (typeof text !== "string") return text
  return text
    .split("\t")
    .join(" ")
    .split(" ")
    .filter((word) => word !== "")
    .join(" ")
}

/**
 * Whether the printed value of an icon holds the words of the written one, on
 * the lines that it has or joined into one.
 */
export function holdsIconWords(written: string, printed: unknown): boolean {
  const words = decorationWords(printed)
  return [written, joinedIconLines(written)].some(
    (value) => decorationWords(value) === words,
  )
}

/** The value of an icon over lines as one line, but for one that holds `%%`. */
function joinedIconLines(value: string): string {
  return value.includes("%%")
    ? value
    : value.split("\r").join(" ").split("\n").join(" ")
}
