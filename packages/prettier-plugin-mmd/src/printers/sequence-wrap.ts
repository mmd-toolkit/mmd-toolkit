import type { Node, SequenceBoxText } from "@mmd-toolkit/ast"
import { answerAboutColor } from "./color-reading.ts"
import { settingsEnableWrap } from "./settings.ts"
import type { Source } from "./source.ts"
import { textRead } from "./source.ts"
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
 * text after the color candidate, where the browser says that the candidate is
 * a color, and takes the whole text where it is none (ast/sequence.md,
 * SequenceBoxText). A prefix at the start of the whole text decides, since
 * `wrap` and `nowrap` are no colors. Otherwise the answer about the candidate
 * decides which reading counts (see `answerAboutColor`): the text after a
 * color wraps where a `wrap:` starts it, or where no prefix starts it and the
 * settings make the diagram wrap; the whole text wraps where the settings do.
 * Where the answer depends on the browser, the text wraps if it does in either
 * reading (docs/compatibility.md, Runs of whitespace in a text that are drawn
 * the same).
 */
function canWrapBoxText(source: Source, text: SequenceBoxText): boolean {
  const prefix = readWrapPrefix(text.value)
  if (prefix !== null) return prefix === "wrap"
  const wrapsAsWhole = settingsEnableWrap(source)
  if (text.colorCandidate === null) return wrapsAsWhole
  const remainderPrefix = readWrapPrefix(text.remainder?.value ?? "")
  const wrapsAfterColor =
    remainderPrefix === "wrap" || (remainderPrefix === null && wrapsAsWhole)
  const [start, end] = text.colorCandidate.range
  const answer = answerAboutColor(textRead(source, start, end))
  switch (answer) {
    case "color":
      return wrapsAfterColor
    case "not a color":
      return wrapsAsWhole
    case "depends on the browser":
      return wrapsAfterColor || wrapsAsWhole
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown answer about a color ${JSON.stringify(answer satisfies never)}`,
      )
  }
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
