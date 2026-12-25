/**
 * The HTML tags that mermaid.js finds in a text before it reads it, and the
 * quotes that it rewrites in them (common.md, HTML attribute quotes): each
 * `="…"` of a tag becomes `='…'`, also where the tag reaches over several
 * statements.
 */
import type { RailroadBodyItem, Token } from "@mmd-toolkit/ast"
import { findNodes } from "./collections.ts"
import { railroadRuleLines } from "./railroad-layout.ts"
import { findFirstIndex, isWordCharacter } from "./source.ts"
import type { Source } from "./source.ts"
import type { Respelling } from "./spelling.ts"

/** Where a tag stands: from its `<` to after its `>`. */
interface Tag {
  readonly start: number
  readonly end: number
}

/**
 * The tags of the text from `from`: a `<`, a word, and the characters up to the
 * first `>`, found from left to right without overlapping.
 */
export function findTags(text: string, from: number): readonly Tag[] {
  const tags: Tag[] = []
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
  tag: Tag,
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

/**
 * The gap after a mark that ends with `=`, or a space after any other mark: as
 * `gapAfterMarkForQuotes` gives it, and none in a railroad rule kept as written,
 * which keeps its gaps even where `::=` becomes `=` (docs/railroad.md,
 * Semicolons).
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
  if (
    railroadStatement?.type === "RailroadRule" &&
    railroadRuleLines(source, railroadStatement).keptAsWritten
  )
    return "none"
  return gapAfterMarkForQuotes(source, mark.range[1], railroadStatement)
}

/**
 * A space after the last `=` of a mark would stop mermaid.js from reading
 * the quotes of an HTML attribute as `'` (common.md, HTML attribute quotes).
 * This changes a link text or target id (docs/flowchart.md, Arrow spacing;
 * docs/block.md, Edges) or the ends of EBNF strings, unless the two quotes
 * enclose just one string and the closing one cannot open a value
 * (docs/railroad.md, Assignment).
 */
export function gapAfterMarkForQuotes(
  source: Source,
  end: number,
  railroadStatement: RailroadBodyItem | undefined,
): "space" | "none" {
  if (source.text[end] !== '"') return "space"
  let pairs = pairsBySource.get(source)
  if (pairs === undefined) {
    const found = new Map<number, number>()
    const from = source.root.frontmatter?.range[1] ?? 0
    for (const tag of findTags(source.text, from)) {
      readAttributeQuotes(source.text, tag, (opening, closing) =>
        found.set(opening, closing),
      )
    }
    pairsBySource.set(source, found)
    pairs = found
  }
  const closing = pairs.get(end)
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
interface Edit {
  readonly start: number
  readonly end: number
  readonly text: string
  /** Whether it is a respelling that adds a `"`. */
  readonly addsQuote: boolean
}

/**
 * Removes the respellings that add a `"` that mermaid.js would read as `'`
 * (docs/compatibility.md, Strings between `"`): of each pair that holds an
 * added `"`, the respelling of its `="`, or, where that `"` is written, of the
 * other `"`. The text read is the one that the printer writes, as far as quotes
 * go: the respellings and the gaps after marks that end with `=`, as given by
 * `gapAfterMark`.
 */
export function keepQuotesOfTags(
  source: Source,
  respellings: Map<number, Respelling>,
): void {
  if (!source.text.includes("<")) return
  const body = source.root.frontmatter?.range[1] ?? 0
  const { printed, added } = printRespellings(source, respellings, body)

  /** A `"` of a removed respelling is not in the printed text. */
  function stands(offset: number): boolean {
    const respelling = added.get(offset)
    return respelling === undefined || respellings.has(respelling)
  }

  // A text can end one tag and start another. Decide added `="` from the
  // right, so a later one that loses its quotes supplies no partner to an
  // earlier one. Any surviving quote to the right suffices. If both quotes
  // belong to the same respelling and it goes, neither survives.
  for (const tag of findTags(printed, body).toReversed()) {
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
 * (`=`, `::=`, a thick arrow), and, for each `"` that a respelling adds, the
 * start of that respelling in the source.
 */
function printRespellings(
  source: Source,
  respellings: ReadonlyMap<number, Respelling>,
  body: number,
): { printed: string; added: ReadonlyMap<number, number> } {
  const edits: Edit[] = []
  for (const [start, { end, text }] of respellings) {
    const addsQuote =
      countQuotes(text) > countQuotes(source.text.slice(start, end))
    edits.push({ start, end, text, addsQuote })
  }
  for (const token of source.root.tokens) {
    if (token.type !== "Punctuator" || !token.value.endsWith("=")) continue
    const [, end] = token.range
    if (end > body && gapAfterMark(source, token) === "space")
      edits.push({ start: end, end, text: " ", addsQuote: false })
  }
  // A space stands before a respelling at the same offset.
  edits.sort((a, b) => a.start - b.start || a.end - b.end)

  let printed = ""
  let copied = 0
  const added = new Map<number, number>()
  for (const edit of edits) {
    if (edit.start < copied) continue
    printed += source.text.slice(copied, edit.start)
    if (edit.addsQuote) {
      for (let index = 0; index < edit.text.length; index++) {
        if (edit.text[index] === '"') {
          added.set(printed.length + index, edit.start)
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
