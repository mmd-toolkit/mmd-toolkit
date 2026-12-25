/**
 * The HTML tags that mermaid.js finds in a text before it reads it, and the
 * quotes that it rewrites in them (common.md, HTML attribute quotes): each
 * `="…"` of a tag becomes `='…'`, also where the tag reaches over several
 * statements.
 */
import type { Token } from "@mmd-toolkit/ast"
import { findNodes } from "./collections.ts"
import { railroadRuleLines } from "./railroad-layout.ts"
import { findFirstIndex, isWordCharacter } from "./source.ts"
import type { Source } from "./source.ts"
import type { Respelling } from "./spelling.ts"

/** The part of the written or printed text from `start` up to `end`. */
interface Span {
  readonly start: number
  readonly end: number
}

/**
 * The tags of the text from `from`: a `<`, a word, and the characters up to the
 * first `>`, found from left to right without overlapping.
 */
export function findTags(text: string, from: number): readonly Span[] {
  const tags: Span[] = []
  let start = text.indexOf("<", from)
  while (start !== -1) {
    let index = start + 1
    while (isWordCharacter(text[index])) index++
    if (index === start + 1) {
      start = text.indexOf("<", index)
      continue
    }
    const end = text.indexOf(">", index) + 1
    if (end === 0) break
    tags.push({ start, end })
    start = text.indexOf("<", end)
  }
  return tags
}

/** A `"` right after `=` can open a value unless it closes an earlier one. */
function canOpenAttribute(text: string, quote: number): boolean {
  return text[quote - 1] === "="
}

/**
 * Calls `read` with the offsets of each pair of `"` that mermaid.js reads as
 * `'` in the tag: a `="` and the next `"`. `stands` tells whether a `"` is in
 * the text. When `read` removes the closing `"`, the `="` waits for another.
 */
export function readAttributeQuotes(
  text: string,
  tag: Span,
  read: (opening: number, closing: number) => void,
  stands: (offset: number) => boolean = () => true,
): void {
  /** The offset of a `"` after a `=` that waits for the next `"`. */
  let opening: number | undefined
  for (let offset = tag.start; offset < tag.end; offset++) {
    if (text[offset] !== '"' || !stands(offset)) continue
    if (opening !== undefined) {
      read(opening, offset)
      if (stands(offset)) opening = undefined
    } else if (canOpenAttribute(text, offset)) opening = offset
  }
}

/** A pair of written quotes, indexed by the offset of its opening quote. */
interface Attribute {
  readonly closing: number
  readonly tag: Span
}

const pairsBySource = new WeakMap<Source, ReadonlyMap<number, Attribute>>()

/** The same pairs decide the gaps after marks and which respellings stay. */
function writtenPairs(source: Source): ReadonlyMap<number, Attribute> {
  const pairs = pairsBySource.get(source)
  if (pairs !== undefined) return pairs
  const found = new Map<number, Attribute>()
  const from = source.root.frontmatter?.range[1] ?? 0
  for (const tag of findTags(source.text, from)) {
    readAttributeQuotes(source.text, tag, (opening, closing) =>
      found.set(opening, { closing, tag }),
    )
  }
  pairsBySource.set(source, found)
  return found
}

/** The offsets of the written `"` that mermaid.js reads as `'`. */
export function findQuotesReadAsSingle(source: Source): ReadonlySet<number> {
  const quotes = new Set<number>()
  for (const [opening, { closing }] of writtenPairs(source))
    quotes.add(opening).add(closing)
  return quotes
}

/**
 * A space after the last `=` of a mark would stop mermaid.js from reading
 * the quotes of an HTML attribute as `'` (common.md, HTML attribute quotes).
 * This changes a link text or target id (docs/flowchart.md, Arrow spacing;
 * docs/block.md, Edges) or the ends of EBNF strings, unless the two quotes
 * enclose just one string and the closing one cannot open a value
 * (docs/railroad.md, Assignment).
 */
export function gapAfterMark(
  source: Source,
  mark: Pick<Token, "value" | "range">,
): "space" | "none" {
  if (!mark.value.endsWith("=")) return "space"
  const { body } = source.root
  const railroadStatement =
    body.type === "RailroadDiagram"
      ? body.body[
          findFirstIndex(body.body, (item) => item.range[1] > mark.range[0])
        ]
      : undefined
  // A rule kept as written keeps its gaps even where `::=` becomes `=`
  // (docs/railroad.md, Semicolons).
  if (
    railroadStatement?.type === "RailroadRule" &&
    railroadRuleLines(source, railroadStatement).keptAsWritten
  )
    return "none"
  const end = mark.range[1]
  if (source.text[end] !== '"') return "space"
  const closing = writtenPairs(source).get(end)?.closing
  if (closing === undefined) return "space"
  if (railroadStatement === undefined || canOpenAttribute(source.text, closing))
    return "none"
  const strings = findNodes(
    railroadStatement,
    ({ type, range }) =>
      type === "StringLiteral" && range[0] === end && range[1] === closing + 1,
  )
  return strings.length > 0 ? "space" : "none"
}

/** A change of the text, as the printer writes it. */
interface Edit extends Span {
  readonly text: string
}

/** Where a respelling changes the order or number of `"`, `<`, and `>`. */
interface Change {
  readonly written: Span
  readonly printed: Span
}

/**
 * Removes the respellings that would change which `"` mermaid.js reads as `'`
 * (docs/compatibility.md, Strings between `"`): those that take a written pair
 * apart or out, also by moving the end of a tag, and those that add a `"` to a
 * pair. The text read is the one that the printer writes, as far as `"`, `<`,
 * and `>` go: the respellings and the gaps after marks that end with `=`, as
 * given by `gapAfterMark`. A spelling that crosses two tags can change the
 * pairs of the other one, so the text is read again after one is removed.
 */
export function keepQuotesOfTags(
  source: Source,
  respellings: Map<number, Respelling>,
): void {
  if (!source.text.includes("<") || !source.text.includes(">")) return
  const body = source.root.frontmatter?.range[1] ?? 0
  for (;;) {
    const { printed, added, origins, changes } = printRespellings(
      source,
      respellings,
      body,
    )

    /** Restore just the respellings that overlap this tag in this text. */
    function restore(tag: Span, side: keyof Change): void {
      let index = findFirstIndex(changes, (edit) => edit[side].end > tag.start)
      while (index < changes.length && changes[index][side].start < tag.end) {
        respellings.delete(changes[index].written.start)
        index++
      }
    }

    const tags = findTags(printed, body)
    const size = respellings.size
    if (changes.length > 0) {
      const unmatched = new Map(writtenPairs(source))
      for (const tag of tags) {
        let changed = false
        // Added quotes are decided separately below. None may form a pair.
        readAttributeQuotes(
          printed,
          tag,
          (opening, closing) => {
            const start = origins.get(opening)!
            if (unmatched.get(start)?.closing === origins.get(closing))
              unmatched.delete(start)
            else changed = true
          },
          (offset) => origins.has(offset),
        )
        if (changed) restore(tag, "printed")
      }
      // A pair that is no longer there was read as `'`, also where both its
      // quotes are removed: without them, the `'` go too.
      const lost = new Set([...unmatched.values()].map(({ tag }) => tag))
      for (const tag of lost) restore(tag, "written")
    }
    if (respellings.size === size) {
      keepAddedQuotes(printed, tags, added, respellings)
      return
    }
  }
}

/**
 * Of each pair that holds an added `"`, remove the respelling of its `="`,
 * or, where that `"` is written, of the other `"`.
 */
function keepAddedQuotes(
  printed: string,
  tags: readonly Span[],
  added: ReadonlyMap<number, number>,
  respellings: Map<number, Respelling>,
): void {
  if (added.size === 0) return

  /** A `"` of a removed respelling is not in the printed text. */
  function stands(offset: number): boolean {
    const respelling = added.get(offset)
    return respelling === undefined || respellings.has(respelling)
  }

  // A text can end one tag and start another. Decide added `="` from the
  // right, so a later one that loses its quotes supplies no partner to an
  // earlier one. Any surviving quote to the right suffices. If both quotes
  // belong to the same respelling and it goes, neither survives.
  for (const tag of tags.toReversed()) {
    let lastQuote: number | undefined
    for (let offset = tag.end - 1; offset >= tag.start; offset--) {
      if (printed[offset] !== '"' || !stands(offset)) continue
      const respelling = added.get(offset)
      if (lastQuote === undefined) lastQuote = offset
      else if (respelling !== undefined && canOpenAttribute(printed, offset)) {
        respellings.delete(respelling)
        if (!stands(lastQuote)) lastQuote = undefined
      }
    }
    // Written openings consume quotes from the left. Removing an added
    // closing quote leaves the written opening itself as a partner.
    readAttributeQuotes(
      printed,
      tag,
      (_opening, closing) => {
        const respelling = added.get(closing)
        if (respelling !== undefined) respellings.delete(respelling)
      },
      stands,
    )
  }
}

/**
 * The text with the respellings and the spaces after marks that end with `=`
 * (`=`, `::=`, a thick arrow). Each printed `"` has either its written offset
 * or the start of the respelling that adds it.
 */
function printRespellings(
  source: Source,
  respellings: ReadonlyMap<number, Respelling>,
  body: number,
): {
  printed: string
  added: ReadonlyMap<number, number>
  origins: ReadonlyMap<number, number>
  changes: readonly Change[]
} {
  const edits: Edit[] = []
  for (const [start, { end, text }] of respellings)
    edits.push({ start, end, text })
  for (const token of source.root.tokens) {
    if (token.type !== "Punctuator" || !token.value.endsWith("=")) continue
    const [, end] = token.range
    if (end > body && gapAfterMark(source, token) === "space")
      edits.push({ start: end, end, text: " " })
  }
  // A space stands before a respelling at the same offset.
  edits.sort((a, b) => a.start - b.start || a.end - b.end)

  let printed = ""
  let copied = 0
  const added = new Map<number, number>()
  const origins = new Map<number, number>()
  const changes: Change[] = []

  /** Copies the text between edits, including the quotes of comments. */
  function copyTo(end: number): void {
    for (let at = copied; at < end; at++) {
      if (source.text[at] === '"') origins.set(printed.length + at - copied, at)
    }
    printed += source.text.slice(copied, end)
  }

  for (const edit of edits) {
    if (edit.start < copied) continue
    copyTo(edit.start)
    const before = marksOf(source.text.slice(edit.start, edit.end))
    const after = marksOf(edit.text)
    const start = printed.length
    if (after.quotes.length > before.quotes.length) {
      for (const offset of after.quotes) added.set(start + offset, edit.start)
    } else {
      if (before.marks !== after.marks) {
        changes.push({
          written: edit,
          printed: { start, end: start + edit.text.length },
        })
      }
      // A label moves with its quotes in order. Removing the outer quotes
      // leaves the inner ones, for example those of a directive.
      const first = after.quotes.length < before.quotes.length ? 1 : 0
      for (const [index, offset] of after.quotes.entries())
        origins.set(start + offset, edit.start + before.quotes[first + index])
    }
    printed += edit.text
    copied = edit.end
  }
  copyTo(source.text.length)
  return { printed, added, origins, changes }
}

/** The marks in order in one spelling and the offsets of its double quotes. */
function marksOf(text: string): { marks: string; quotes: number[] } {
  let marks = ""
  const quotes: number[] = []
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (character === '"') quotes.push(index)
    if ('"<>'.includes(character)) marks += character
  }
  return { marks, quotes }
}
