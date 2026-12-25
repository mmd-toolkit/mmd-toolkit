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

/** The closing quote of each written attribute value, by its opening quote. */
const pairsBySource = new WeakMap<Source, ReadonlyMap<number, number>>()

/** The pairs of the written text, read once for each source. */
function writtenPairs(source: Source): ReadonlyMap<number, number> {
  const pairs = pairsBySource.get(source)
  if (pairs !== undefined) return pairs
  const found = new Map<number, number>()
  const from = source.root.frontmatter?.range[1] ?? 0
  for (const tag of findTags(source.text, from)) {
    readAttributeQuotes(source.text, tag, (opening, closing) =>
      found.set(opening, closing),
    )
  }
  pairsBySource.set(source, found)
  return found
}

/** The offsets of the written `"` that mermaid.js reads as `'`. */
export function findQuotesReadAsSingle(source: Source): ReadonlySet<number> {
  const quotes = new Set<number>()
  for (const [opening, closing] of writtenPairs(source))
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
  const closing = writtenPairs(source).get(end)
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

/**
 * Keep the written quotes, and the link labels that hold them, throughout the
 * diagram if removing or moving a `"` would change a pair
 * (docs/compatibility.md, Strings between `"`). Each such respelling is tried
 * alone, since a line printed as written skips some of them, on the text with
 * the added quotes, which can pair with a quote that stays in such a line. The
 * added quotes are decided after that.
 */
export function keepQuotesOfTags(
  source: Source,
  respellings: Map<number, Respelling>,
): void {
  if (!source.text.includes("<") || !source.text.includes(">")) return
  const body = source.root.frontmatter?.range[1] ?? 0
  const spaces = spacesAfterMarks(source, body)
  const additions: Edit[] = []
  const movesOrRemovals: Edit[] = []
  for (const [start, { end, text }] of respellings) {
    const before = marksOf(source.text.slice(start, end))
    const after = marksOf(text)
    if (after.quotes.length > before.quotes.length)
      additions.push({ start, end, text })
    else if (before.quotes.length > 0 || before.marks !== after.marks)
      movesOrRemovals.push({ start, end, text })
  }
  if (
    changesSomePair(source, body, [...spaces, ...additions], movesOrRemovals)
  ) {
    for (const edit of movesOrRemovals) respellings.delete(edit.start)
  }
  if (additions.length === 0) return
  const edits = [...spaces]
  for (const [start, { end, text }] of respellings)
    edits.push({ start, end, text })
  const { printed, added } = printRespellings(source, edits)
  keepAddedQuotes(printed, findTags(printed, body), added, respellings)
}

/** Whether one of the edits, alone beside the base edits, changes a pair. */
function changesSomePair(
  source: Source,
  body: number,
  base: readonly Edit[],
  edits: readonly Edit[],
): boolean {
  if (edits.length === 0) return false
  const { printed, pairs } = readPairs(source, body, base)
  // No removal or move makes the first `="`.
  if (!printed.includes('="')) return false
  return edits.some((edit) => {
    const changed = readPairs(source, body, [...base, edit]).pairs
    return (
      changed.size !== pairs.size ||
      [...changed].some((pair) => !pairs.has(pair))
    )
  })
}

/** The text with the edits and the quotes that mermaid.js pairs in it. */
function readPairs(
  source: Source,
  body: number,
  edits: readonly Edit[],
): { printed: string; pairs: ReadonlySet<string> } {
  const { printed, origins } = printRespellings(source, edits)
  const pairs = new Set<string>()
  for (const tag of findTags(printed, body)) {
    readAttributeQuotes(printed, tag, (opening, closing) =>
      pairs.add(`${origins.get(opening)} ${origins.get(closing)}`),
    )
  }
  return { printed, pairs }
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
 * The spaces of the printer that decide how mermaid.js reads a quote or a `<`:
 * after a mark that ends with `=`, as given by `gapAfterMark`, and after a
 * Wardley arrow that ends with `<`, which then starts no tag.
 */
function spacesAfterMarks(source: Source, body: number): Edit[] {
  const wardley = source.root.body.type === "WardleyDiagram"
  const spaces: Edit[] = []
  for (const { type, value, range } of source.root.tokens) {
    if (type !== "Punctuator") continue
    if (!value.endsWith("=") && !(wardley && value.endsWith("<"))) continue
    const [, end] = range
    if (end > body && gapAfterMark(source, { value, range }) === "space")
      spaces.push({ start: end, end, text: " " })
  }
  return spaces
}

/**
 * `origins` names each printed `"`: by its written offset, or by a negative
 * number for an added one, the same in every text with the same additions.
 * `added` holds the start of the respelling that adds a `"`.
 */
function printRespellings(
  source: Source,
  edits: readonly Edit[],
): {
  printed: string
  added: ReadonlyMap<number, number>
  origins: ReadonlyMap<number, number>
} {
  // A space stands before a respelling at the same offset.
  const ordered = edits.toSorted((a, b) => a.start - b.start || a.end - b.end)

  let printed = ""
  let copied = 0
  const added = new Map<number, number>()
  const origins = new Map<number, number>()

  /** Copies the text between edits, including the quotes of comments. */
  function copyTo(end: number): void {
    for (let at = copied; at < end; at++) {
      if (source.text[at] === '"') origins.set(printed.length + at - copied, at)
    }
    printed += source.text.slice(copied, end)
  }

  for (const edit of ordered) {
    if (edit.start < copied) continue
    copyTo(edit.start)
    const before = marksOf(source.text.slice(edit.start, edit.end))
    const after = marksOf(edit.text)
    const start = printed.length
    if (after.quotes.length > before.quotes.length) {
      for (const offset of after.quotes) {
        added.set(start + offset, edit.start)
        origins.set(start + offset, -added.size)
      }
    } else {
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
  return { printed, added, origins }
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
