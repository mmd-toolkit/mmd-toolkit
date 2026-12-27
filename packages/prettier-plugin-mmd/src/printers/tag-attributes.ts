/**
 * The HTML tags that mermaid.js finds in a text before it reads it, and the
 * quotes that it rewrites in them (common.md, HTML attribute quotes): each
 * `="…"` of a tag becomes `='…'`, also where the tag reaches over several
 * statements.
 */
import type { Token } from "@mmd-toolkit/ast"
import { findNodes } from "./collections.ts"
import { railroadRuleLines } from "./railroad-layout.ts"
import {
  findFirstIndex,
  findTriviaAt,
  isHiddenForm,
  isWhitespace,
  isWordCharacter,
} from "./source.ts"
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

/** The pairs of the tags of a text from `from`, the opening quote first. */
function findPairs(text: string, from: number): [number, number][] {
  const pairs: [number, number][] = []
  for (const tag of findTags(text, from)) {
    readAttributeQuotes(text, tag, (opening, closing) =>
      pairs.push([opening, closing]),
    )
  }
  return pairs
}

/** The closing quote of each written attribute value, by its opening quote. */
const pairsBySource = new WeakMap<Source, ReadonlyMap<number, number>>()

/** The pairs of the written text, read once for each source. */
function writtenPairs(source: Source): ReadonlyMap<number, number> {
  const pairs = pairsBySource.get(source)
  if (pairs !== undefined) return pairs
  const from = source.root.frontmatter?.range[1] ?? 0
  const found = new Map(findPairs(source.text, from))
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

/**
 * The marks with which a printed text tells where each of its `"` is from.
 * The characters are not in the written text, and the printer writes none of
 * them.
 */
export interface QuoteMarks {
  /** Stands for a written `"` that a respelling leaves out. */
  readonly removed: string
  /** Follows a `"` that a respelling adds. */
  readonly added: string
  /** Follows the frontmatter. */
  readonly frontmatterEnd: string
}

/** The marks for a text whose `"` mermaid.js can pair in a tag. */
export function chooseQuoteMarks(text: string): QuoteMarks | undefined {
  if (!text.includes("=") || !text.includes("<") || !text.includes(">"))
    return undefined
  const marks: string[] = []
  // Control characters take no width. Where the text holds them all, the
  // characters for private use follow.
  for (let code = 1; marks.length < 3; code++) {
    if (code === 0x20) code = 0x7f
    else if (code === 0xa0) code = 0xe000
    const character = String.fromCharCode(code)
    if (!isWhitespace(character) && !text.includes(character))
      marks.push(character)
  }
  const [removed, added, frontmatterEnd] = marks
  return { removed, added, frontmatterEnd }
}

/**
 * Marks where the `"` of each respelling are from. A respelling that changes
 * their number quotes or unquotes a text, so the `"` that it adds or leaves out
 * are the outermost ones, and those inside stay. The marks stand at the ends
 * of the text, so what reads its first or last character or counts its
 * characters removes them first (`removeQuoteMarks`).
 */
export function markRespelledQuotes(
  source: Source,
  respellings: Map<number, Respelling>,
  marks: QuoteMarks,
): void {
  for (const [start, respelling] of respellings) {
    const { end, text } = respelling
    const quotes = findQuotes(text)
    const change =
      quotes.length - findQuotes(source.text.slice(start, end)).length
    if (change === 0) continue
    /** How many of them stand before and after the ones that stay. */
    const before = Math.ceil(Math.abs(change) / 2)
    const after = Math.abs(change) - before
    let marked = ""
    if (change < 0) {
      marked = marks.removed.repeat(before) + text + marks.removed.repeat(after)
    } else {
      let copied = 0
      for (const [index, quote] of quotes.entries()) {
        if (index >= before && index < quotes.length - after) continue
        marked += text.slice(copied, quote + 1) + marks.added
        copied = quote + 1
      }
      marked += text.slice(copied)
    }
    respellings.set(start, { ...respelling, text: marked })
  }
}

/** The text without the marks of its quotes. */
export function removeQuoteMarks(
  text: string,
  marks: QuoteMarks | undefined,
): string {
  if (marks === undefined) return text
  return text
    .replaceAll(marks.removed, "")
    .replaceAll(marks.added, "")
    .replaceAll(marks.frontmatterEnd, "")
}

/**
 * Whether mermaid.js reads each `"` of a printed text as it reads it in the
 * written one (docs/compatibility.md, Strings between `"`). It reads the `"`
 * of a pair in a tag as `'`, so what counts is which written `"` it reads so.
 * In a comment or a directive it reads nothing else for a `'`: it removes
 * comment lines after it rewrites the quotes, and reads a `'` of a directive
 * as `"`. It reads nothing of a YAML block in the body, or of a form of a
 * directive's shape that is no directive.
 */
export function keepsQuoteReading(
  source: Source,
  printed: string,
  marks: QuoteMarks,
): boolean {
  let text = ""
  let body = 0
  /** The offset in `text` of each written `"`, undefined where it is left out. */
  const stands: (number | undefined)[] = []
  for (const character of printed) {
    if (character === marks.removed) stands.push(undefined)
    else if (character === marks.added) stands.pop()
    else if (character === marks.frontmatterEnd) body = text.length
    else {
      if (character === '"') stands.push(text.length)
      text += character
    }
  }

  // The two lists are matched from their ends, since what is printed of the
  // frontmatter can hold another number of `"`.
  const written = findQuotes(source.text)
  const origins = new Map(
    stands.map((offset, index) => [
      offset,
      written[written.length - stands.length + index],
    ]),
  )
  /** The written offsets of the printed `"` read as `'`, none for an added one. */
  const read = new Set(
    findPairs(text, body)
      .flat()
      .map((offset) => origins.get(offset)),
  )
  const expected = findQuotesReadAsSingle(source)
  const freed = findFreedPairs(source)
  const freedQuotes = new Set(freed.flat())
  const unread = findNodes(
    source.root,
    (node) =>
      isHiddenForm(node) || ("kind" in node && node.kind === "yaml-block"),
  )
  return (
    !read.has(undefined) &&
    freed.every(
      ([opening, closing]) => read.has(opening) === read.has(closing),
    ) &&
    written.every(
      (offset) =>
        read.has(offset) === expected.has(offset) ||
        freedQuotes.has(offset) ||
        findTriviaAt(source, offset) !== undefined ||
        unread.some(({ range }) => offset >= range[0] && offset < range[1]),
    )
  )
}

/**
 * The pairs that a space after a mark frees on purpose (`gapAfterMark`): the
 * two quotes of one string of a railroad rule, which reads the same between
 * them as between `'`.
 */
function findFreedPairs(source: Source): [number, number][] {
  return source.root.tokens.flatMap(({ type, value, range }) => {
    const [, end] = range
    const closing =
      type === "Punctuator" && value.endsWith("=")
        ? writtenPairs(source).get(end)
        : undefined
    return closing !== undefined &&
      gapAfterMark(source, { value, range }) === "space"
      ? [[end, closing] as [number, number]]
      : []
  })
}

/** The offsets of the `"` of a text. */
function findQuotes(text: string): number[] {
  const offsets: number[] = []
  for (
    let offset = text.indexOf('"');
    offset !== -1;
    offset = text.indexOf('"', offset + 1)
  )
    offsets.push(offset)
  return offsets
}

/** A change of the text, with the offsets of any double quotes it adds. */
interface Edit extends Span {
  readonly text: string
  readonly addedQuotes?: readonly number[]
}

/**
 * Report whether any respelling would move or remove a double quote and
 * omit those respellings in the layout that keeps the written quotes. In
 * each layout, decide separately which strings can take added double quotes
 * (docs/compatibility.md, Strings between `"`).
 */
export function keepQuotesOfTags(
  source: Source,
  respellings: Map<number, Respelling>,
): boolean {
  if (!source.text.includes("<") || !source.text.includes(">")) return false
  const edits: Edit[] = []
  let addsQuotes = false
  let movesOrRemovesQuotes = false
  for (const [start, { end, text }] of respellings) {
    const before = marksOf(source.text.slice(start, end))
    const after = marksOf(text)
    if (after.quotes.length > before.quotes.length) {
      addsQuotes = true
      edits.push({ start, end, text, addedQuotes: after.quotes })
      continue
    }
    if (before.quotes.length > 0 || before.marks !== after.marks) {
      movesOrRemovesQuotes = true
      if (source.keepsWrittenQuotes) {
        respellings.delete(start)
        continue
      }
    }
    edits.push({ start, end, text })
  }
  if (addsQuotes) {
    const body = source.root.frontmatter?.range[1] ?? 0
    const { printed, added } = printRespellings(source, [
      ...spacesAfterMarks(source, body),
      ...edits,
    ])
    keepAddedQuotes(printed, findTags(printed, body), added, respellings)
  }
  return movesOrRemovesQuotes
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
 * The spaces used to decide which strings can take added quotes:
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
 * Apply the edits and record the start of the respelling that adds each `"`.
 */
function printRespellings(
  source: Source,
  edits: readonly Edit[],
): { printed: string; added: ReadonlyMap<number, number> } {
  // A space stands before a respelling at the same offset.
  const ordered = edits.toSorted((a, b) => a.start - b.start || a.end - b.end)
  let printed = ""
  let copied = 0
  const added = new Map<number, number>()
  for (const edit of ordered) {
    if (edit.start < copied) continue
    printed += source.text.slice(copied, edit.start)
    for (const offset of edit.addedQuotes ?? [])
      added.set(printed.length + offset, edit.start)
    printed += edit.text
    copied = edit.end
  }
  printed += source.text.slice(copied)
  return { printed, added }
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
