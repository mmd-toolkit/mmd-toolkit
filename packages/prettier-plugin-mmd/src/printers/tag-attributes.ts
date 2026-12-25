/**
 * The HTML tags that mermaid.js finds in a text before it reads it, and the
 * quotes that it rewrites in them (common.md, HTML attribute quotes): each
 * `="…"` of a tag becomes `='…'`, also where the tag reaches over several
 * statements.
 */
import type { Token } from "@mmd-toolkit/ast"
import { isWordCharacter } from "./source.ts"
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

/**
 * Calls `read` with the offsets of each pair of `"` that mermaid.js reads as
 * `'` in the tag: a `="` and the next `"`. `stands` tells whether a `"` is in
 * the text. `read` may take the `"` of a pair out of it: a `="` that stays then
 * waits for another `"`, and a `"` that stays without its `="` is read anew.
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
      if (stands(opening) && !stands(offset)) continue
      const isPair = stands(opening)
      opening = undefined
      if (isPair || !stands(offset)) continue
    }
    if (text[offset - 1] === "=") opening = offset
  }
}

/** The opening quotes of the attribute values in each source, found once. */
const openingsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The gap that the printer writes between a mark that ends with `=` and what
 * follows it. A `"` written against the `=` that ends a thick arrow stays
 * against it where mermaid.js reads the two as the start of an attribute value.
 * It reads a `'` there, a part of the link text or of the target id, and after
 * a space the `"` would start a string (common.md, HTML attribute quotes;
 * docs/flowchart.md, Arrow spacing; docs/block.md, Edges). The other marks keep
 * their space because a string of railroad EBNF that either pair of quotes
 * holds is the same between them, and the other inputs that put a `'` there
 * are rejected.
 */
export function gapAfterMark(
  source: Source,
  mark: Pick<Token, "value" | "range">,
): "space" | "none" {
  const end = mark.range[1]
  if (!mark.value.endsWith("==") || source.text[end] !== '"') return "space"
  let openings = openingsBySource.get(source)
  if (openings === undefined) {
    const found = new Set<number>()
    const body = source.root.frontmatter?.range[1] ?? 0
    for (const tag of findTags(source.text, body)) {
      readAttributeQuotes(source.text, tag, (opening) => found.add(opening))
    }
    openingsBySource.set(source, found)
    openings = found
  }
  return openings.has(end) ? "none" : "space"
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

  for (const tag of findTags(printed, body)) {
    readAttributeQuotes(
      printed,
      tag,
      (opening, closing) => {
        const respelling = added.get(opening) ?? added.get(closing)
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
