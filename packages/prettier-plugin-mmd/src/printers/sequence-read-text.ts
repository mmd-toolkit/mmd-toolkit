import type { Range } from "@mmd-toolkit/ast"

/**
 * The part of `text` between `from` and `to` without the whitespace at its
 * ends, as `String.prototype.trim` takes it off: mermaid.js trims the name and
 * the URL of a link with it. An empty part has the start `from` at both ends.
 */
function trimmedPart(text: string, from: number, to: number): Range {
  const part = text.slice(from, to)
  if (part.trim() === "") return [from, from]
  const start = from + part.length - part.trimStart().length
  return [start, to - (part.length - part.trimEnd().length)]
}

/**
 * The parts of the text of a `link` statement that mermaid.js keeps as the
 * name of the link and as its URL, as ranges of UTF-16 code units of `text`:
 * mermaid.js cuts the text there. The name is the text before the first `@`
 * without the code unit just before the `@`, and the URL the text after that
 * `@`, each without the whitespace at its ends. When the `@` is the first
 * character, the name is the text without its last code unit, and without an
 * `@` it is the text without its last two code units, and the URL the whole
 * text (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same; tests, docs/db-from-tree/sequence.md, Links and properties).
 */
export function findLinkParts(text: string): readonly Range[] {
  const at = text.indexOf("@")
  if (at === -1) {
    return [
      trimmedPart(text, 0, Math.max(0, text.length - 2)),
      trimmedPart(text, 0, text.length),
    ]
  }
  const nameEnd = at === 0 ? text.length - 1 : at - 1
  return [trimmedPart(text, 0, nameEnd), trimmedPart(text, at + 1, text.length)]
}

/**
 * The strings of the JSON that mermaid.js reads from the text of a `links` or
 * a `properties` statement, as ranges of UTF-16 code units of `text` from the
 * opening `"` to the closing one: the characters between two `"`, where a `\`
 * takes the character after it, so that `\"` closes no string. A `"` that no
 * `"` closes starts no string, and nor does what stands after it (see
 * docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same). The scan reads the text as written, not as JSON: a string is a place
 * where whitespace is part of what mermaid.js reads, also in a text that is no
 * JSON.
 */
export function findJsonStrings(text: string): readonly Range[] {
  const strings: Range[] = []
  let position = 0
  while (position < text.length) {
    if (text[position] !== '"') {
      position++
      continue
    }
    let end = position + 1
    while (end < text.length && text[end] !== '"') {
      end += text[end] === "\\" ? 2 : 1
    }
    if (end >= text.length) break
    strings.push([position, end + 1])
    position = end + 1
  }
  return strings
}
