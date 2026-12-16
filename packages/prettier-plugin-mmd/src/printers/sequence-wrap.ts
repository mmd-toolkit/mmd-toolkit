import type { Node, SequenceBoxText } from "@mmd-toolkit/ast"
import { settingsEnableWrap } from "./settings.ts"
import type { Source } from "./source.ts"
import { wrappableTextSlots, wrappedTextSlots } from "./text-slots.ts"

/**
 * The wrap prefix that mermaid.js reads at the start of a text, after the
 * whitespace at its start: `wrap:` or `nowrap:`, with a `:` before it or
 * without (`parseMessage`).
 */
function readWrapPrefix(text: string): "wrap" | "nowrap" | null {
  const start = text.trimStart()
  const unprefixed = start.startsWith(":") ? start.slice(1) : start
  if (unprefixed.startsWith("wrap:")) return "wrap"
  if (unprefixed.startsWith("nowrap:")) return "nowrap"
  return null
}

/**
 * Whether mermaid.js can wrap the text of a `box`. It reads the prefix from the
 * text after the colour, and takes the whole text where the first word is no
 * colour, which the browser decides (ast/sequence.md, SequenceBoxText). A
 * prefix at the start of the whole text decides, since `wrap` and `nowrap` are
 * no colours. A `wrap:` after the first word wraps where that word is a colour,
 * and a `nowrap:` after it leaves the settings to decide where it is none, so
 * the text can be wrapped there, and the settings decide where there is no
 * prefix.
 */
function canWrapBoxText(source: Source, text: SequenceBoxText): boolean {
  const prefix = readWrapPrefix(text.value)
  if (prefix !== null) return prefix === "wrap"
  return (
    readWrapPrefix(text.remainder?.value ?? "") === "wrap" ||
    settingsEnableWrap(source)
  )
}

/**
 * Whether mermaid.js can wrap `text`, which the field `key` of `statement`
 * holds: the text of a block and of a section whatever a prefix and the
 * settings say (see `wrappedTextSlots`), the text of a message, a note, and the
 * description after `as` where a `wrap:` prefix or the settings make it wrap
 * and no `nowrap:` prefix stops it (see `wrappableTextSlots`), and the text of
 * a `box` (see `canWrapBoxText`). No other text of a sequence diagram wraps: the
 * title is drawn on one line, and the colour of a `rect`, the text of a `link`,
 * and the JSON of `links` and `properties` are no text that is drawn
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function canWrapText(
  source: Source,
  statement: Node,
  key: string,
  text: Node,
): boolean {
  if (statement.type === "SequenceBoxStatement") {
    return text.type === "SequenceBoxText" && canWrapBoxText(source, text)
  }
  if (wrappedTextSlots[statement.type]?.includes(key)) return true
  return (
    text.type === "SequenceText" &&
    (wrappableTextSlots[statement.type]?.includes(key) ?? false) &&
    (text.wrap === "wrap" || (text.wrap === null && settingsEnableWrap(source)))
  )
}
