/**
 * The HTML tags that mermaid.js finds in a text before it reads it, and the
 * quotes that it rewrites in them (common.md, HTML attribute quotes): each
 * `="…"` of a tag becomes `='…'`, also where the tag reaches over several
 * statements.
 */
import { isWordCharacter } from "./source.ts"
import type { Source } from "./source.ts"
import type { Respelling } from "./spelling.ts"

/** A tag, with the offsets of the `"` that mermaid.js reads as `'` in it. */
interface Tag {
  readonly start: number
  readonly end: number
  readonly quotes: readonly number[]
}

/**
 * The tags of the text from `from`: a `<`, a word, and the characters up to the
 * first `>`, found from left to right without overlapping.
 */
export function findTags(text: string, from: number): readonly Tag[] {
  const tags: Tag[] = []
  const lastClose = text.lastIndexOf(">")
  let start = text.indexOf("<", from)
  while (start !== -1 && start < lastClose) {
    let index = start + 1
    while (isWordCharacter(text[index])) index++
    if (index === start + 1) {
      start = text.indexOf("<", index)
      continue
    }
    const end = text.indexOf(">", index) + 1
    if (end === 0) break
    tags.push({ start, end, quotes: findAttributeQuotes(text, start, end) })
    start = text.indexOf("<", end)
  }
  return tags
}

/** The offsets of the two `"` of each `="…"` of the tag from `start` to `end`. */
function findAttributeQuotes(
  text: string,
  start: number,
  end: number,
): number[] {
  const tag = text.slice(start, end)
  const quotes: number[] = []
  let opening = tag.indexOf('="')
  while (opening !== -1) {
    const closing = tag.indexOf('"', opening + 2)
    if (closing === -1) break
    quotes.push(start + opening + 1, start + closing)
    opening = tag.indexOf('="', closing + 1)
  }
  return quotes
}

/** A change of the text, as the printer writes it. */
interface Edit {
  readonly start: number
  readonly end: number
  readonly text: string
  /** Whether it is a respelling that adds a `"`. */
  readonly addsQuote: boolean
}

/** A `"` of the printed text that a respelling adds. */
interface AddedQuote {
  readonly offset: number
  /** The start of the respelling in the source. */
  readonly start: number
}

/**
 * Removes the respellings that add a `"` to a tag in which mermaid.js would
 * read one of the added `"` as `'` (docs/compatibility.md, Strings between
 * `"`). The tags are those of the printed text: the respellings, and the space
 * that the printer writes after a `=`, so that the printed text gets the same
 * answer.
 */
export function keepQuotesOfTags(
  source: Source,
  respellings: Map<number, Respelling>,
): void {
  if (!source.text.includes("<")) return
  const body = source.root.frontmatter?.range[1] ?? 0
  const { printed, added } = printRespellings(source, respellings, body)
  let next = 0
  for (const tag of findTags(printed, body)) {
    while (next < added.length && added[next].offset < tag.start) next++
    const inTag: AddedQuote[] = []
    while (next < added.length && added[next].offset < tag.end) {
      inTag.push(added[next++])
    }
    if (inTag.some((quote) => tag.quotes.includes(quote.offset))) {
      for (const quote of inTag) respellings.delete(quote.start)
    }
  }
}

/**
 * The text with the respellings, and with a space after each `=` from `body`,
 * and the `"` that the respellings add, in order.
 */
function printRespellings(
  source: Source,
  respellings: ReadonlyMap<number, Respelling>,
  body: number,
): { printed: string; added: readonly AddedQuote[] } {
  const edits: Edit[] = []
  for (const [start, { end, text }] of respellings) {
    const addsQuote =
      countQuotes(text) > countQuotes(source.text.slice(start, end))
    edits.push({ start, end, text, addsQuote })
  }
  for (const token of source.root.tokens) {
    if (token.type !== "Punctuator" || token.value !== "=") continue
    const [, end] = token.range
    if (end > body) edits.push({ start: end, end, text: " ", addsQuote: false })
  }
  // A space stands before a respelling at the same offset.
  edits.sort((a, b) => a.start - b.start || a.end - b.end)

  let printed = ""
  let copied = 0
  const added: AddedQuote[] = []
  for (const edit of edits) {
    if (edit.start < copied) continue
    printed += source.text.slice(copied, edit.start)
    if (edit.addsQuote) {
      for (let index = 0; index < edit.text.length; index++) {
        if (edit.text[index] === '"') {
          added.push({ offset: printed.length + index, start: edit.start })
        }
      }
    }
    printed += edit.text
    copied = edit.end
  }
  return { printed: printed + source.text.slice(copied), added }
}

/** The number of `"` in the text. */
function countQuotes(text: string): number {
  return text.split('"').length - 1
}
