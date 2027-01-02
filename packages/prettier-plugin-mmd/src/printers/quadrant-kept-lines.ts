import type { Node, QuadrantStatement, Range } from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  findSemicolonLines,
  lineStartOf,
} from "./kept-lines.ts"
import {
  findDirectiveEndingAt,
  isLineSeparator,
  findTokensBetween,
  type Source,
} from "./source.ts"

/**
 * Whether the character draws nothing at the end of a text or a name of a
 * quadrant chart: a space, a tab, a vertical tab, a form feed, or a character of
 * a word that is no more than a space there (docs/quadrant.md, Line
 * separators).
 */
export function isBlankAtWordEnd(character: string): boolean {
  return (
    character === " " ||
    character === "\t" ||
    character === "\v" ||
    character === "\f" ||
    character === "\u00a0" ||
    character === "\u2028" ||
    character === "\u2029" ||
    character === "\u3000" ||
    character === "\ufeff"
  )
}

/**
 * Whether the character at `position`, at an end of a text or a name, is left
 * out: one that draws nothing there, but for a U+2028 or U+2029 from
 * `keptFrom` on (see `findKeptSeparatorStart`).
 */
export function isLeftOut(
  source: Source,
  position: number,
  keptFrom: number,
): boolean {
  const character = source.text[position]
  return (
    isBlankAtWordEnd(character) &&
    !(position >= keptFrom && isLineSeparator(character))
  )
}

/**
 * Where the text or the name from `start` to `end` of a quadrant chart ends
 * without the characters that draw nothing and the directives that only such
 * characters part from its end. A U+2028 or U+2029 from `keptFrom` on stays.
 * The ranges of those directives are added to `directives`, in source order.
 */
export function findQuadrantWordEnd(
  source: Source,
  start: number,
  end: number,
  directives: Range[] = [],
  keptFrom: number = Number.POSITIVE_INFINITY,
): number {
  let position = end
  for (;;) {
    while (position > start && isLeftOut(source, position - 1, keptFrom))
      position--
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] < start) return position
    directives.unshift(directive.range)
    position = directive.range[0]
  }
}

/**
 * Whether the text that starts at `start` is the text of an axis that has the
 * arrow and no second text: mermaid.js puts an arrow after that text, so its
 * end is not the end of what is drawn (docs/quadrant.md, Line separators).
 */
export function isTextBeforeLoneArrow(node: Node, start: number): boolean {
  return (
    node.type === "QuadrantAxisStatement" &&
    node.arrow &&
    node.end === null &&
    start === node.start.range[0]
  )
}

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * Finds the kept lines of a quadrant chart, as in the other diagram types: the
 * lines that hold a `;` other than one that separates statements (see
 * `findLinesWithOwnSemicolons`: a `;` that is a character of a title or of an
 * accessibility text, or one that the line rule ignores and that does not end
 * its line), whose statements stay together with their `;`, and the lines
 * that a `;` decides the end of, which are printed as written (see
 * `findLinesEndedBySemicolon`). A `;` that separates statements is dropped
 * with the line break that replaces it (docs/quadrant.md, Statements one per
 * line).
 */
export function findQuadrantKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const kept: KeptLines = {
    joined: findLinesWithOwnSemicolons(source),
    verbatim: findLinesEndedBySemicolon(source),
    ownIndentation: new Set(),
  }
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * Whether the first statement leaves the line of the header although a `;`
 * keeps the statements of that line together: the header word holds nothing
 * that the line rule reads. A `;` between the header and the statement stays
 * where it is written, and with it the statement (docs/quadrant.md, Statements
 * one per line).
 */
export function leavesSemicolonLine(
  source: Source,
  headerEnd: number,
  first: QuadrantStatement | undefined,
): boolean {
  if (first === undefined) return false
  const lineStart = lineStartOf(source, headerEnd)
  return (
    lineStartOf(source, first.range[0]) === lineStart &&
    findSemicolonLines(source).has(lineStart) &&
    !findTokensBetween(source, headerEnd, first.range[0]).some(
      (token) => token.value === ";",
    )
  )
}
