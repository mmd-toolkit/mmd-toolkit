import type { Range } from "@mmd-toolkit/ast"
import type { Doc, ParserOptions } from "prettier"
import { doc as prettierDoc } from "prettier"
import type { MermaidAst } from "../parser.ts"
import { walk } from "./layout.ts"
import { significantIndentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import { isSpaceOrTab } from "./source.ts"

const { mapDoc, replaceEndOfLine, willBreak } = prettierDoc.utils
const { printDocToString } = prettierDoc.printer

const rangesBySource = new WeakMap<Source, readonly Range[]>()

/**
 * The lines of a directive whose interior has no form of rule 1: the text
 * after the `%%{` on its line, the lines after it without the spaces and tabs
 * that all of them that start with `*` share, and the `}%%` alone on its line
 * where there is one (docs/flowchart.md, Directives).
 */
export interface StarDirective {
  readonly first: string
  readonly rows: readonly string[]
  readonly closer: string | undefined
}

/**
 * The lines of the directive `text` where the printer moves them: every line
 * after the first starts with spaces, tabs, and `*`, a `}%%` alone aside,
 * which rule 1 gives no form. A directive stays as written where another line
 * stands among them, where no `}%%` closes it, and where U+2028 or U+2029
 * stands anywhere but before that `}%%`: the line that it starts would stay.
 *
 * mermaid.js reads the argument of a directive as JSON, whose strings hold no
 * line break, so the whitespace that starts a line is part of no value.
 */
export function readStarDirective(text: string): StarDirective | undefined {
  if (!text.endsWith("}%%")) return undefined
  if (separatesLines(text)) return undefined
  const lines = text.split("\n")
  if (lines.length < 2) return undefined
  const last = lines[lines.length - 1]
  const closesAlone = countMargin(last) === last.length - "}%%".length
  const body = lines.slice(1, closesAlone ? -1 : undefined)
  const margins = body.map((line) => line.slice(0, countMargin(line)))
  if (body.some((line, index) => line[margins[index].length] !== "*"))
    return undefined
  const shared = sharedStart(margins)
  return {
    first: lines[0],
    rows: body.map((line) => line.slice(shared)),
    closer: closesAlone ? "}%%" : undefined,
  }
}

/**
 * Whether U+2028 or U+2029 in the directive `text` has anything but its closing
 * `}%%` after it, spaces and tabs aside.
 */
function separatesLines(text: string): boolean {
  for (let index = 0; index < text.length; index++) {
    if (text[index] !== "\u2028" && text[index] !== "\u2029") continue
    let next = index + 1
    while (isSpaceOrTab(text[next])) next++
    if (next !== text.length - "}%%".length) return true
  }
  return false
}

/** The number of spaces and tabs that start `line`. */
function countMargin(line: string): number {
  let end = 0
  while (isSpaceOrTab(line[end])) end++
  return end
}

/** The length of the start that every one of `margins` has. */
function sharedStart(margins: readonly string[]): number {
  // With no line but a `}%%` alone, nothing sets a depth and only it moves.
  if (margins.length === 0) return 0
  for (let length = 0; ; length++) {
    const character = margins[0][length]
    if (
      character === undefined ||
      !margins.every((margin) => margin[length] === character)
    )
      return length
  }
}

/**
 * The ranges of the directives of the tree, in source order: the root's
 * directives and the hidden ones that a diagram type keeps as ignored text of
 * kind `directive`, one of each that starts at a place. The same characters in
 * a comment or a string are not among them.
 */
function directiveRangesOf(source: Source): readonly Range[] {
  const cached = rangesBySource.get(source)
  if (cached !== undefined) return cached
  const ranges: Range[] = source.root.directives.map(
    (directive) => directive.range,
  )
  walk(source.root.body, (node) => {
    if (
      node.type.endsWith("IgnoredText") &&
      "kind" in node &&
      node.kind === "directive"
    )
      ranges.push(node.range)
  })
  ranges.sort((a, b) => a[0] - b[0])
  const unique = ranges.filter(
    (range, index) => ranges[index - 1]?.[0] !== range[0],
  )
  rangesBySource.set(source, unique)
  return unique
}

/**
 * `printed`, what is printed for the source from `from` to `to`, with the lines
 * of the directives that `readStarDirective` reads placed: the shallowest
 * stands one `unit` inside the line that holds the `%%{`, each keeps its depth
 * beside the others, and a `}%%` alone on its line stands at the level of that
 * line, as the lines of a data block and their `}` do.
 *
 * Every directive of the stretch is found in turn, the ones that stay too, so
 * that none is taken for another that reads the same. The ones before
 * `movesFrom` stay.
 */
export function placeInPrinted(
  printed: string,
  source: Source,
  from: number,
  to: number,
  unit: string,
  movesFrom: number,
): string {
  const ranges = directiveRangesOf(source).filter(
    (range) => from <= range[0] && range[0] < to,
  )
  let placed = ""
  let offset = 0
  for (const [index, range] of ranges.entries()) {
    const text = source.text.slice(...range)
    const at = printed.indexOf(text, offset)
    if (at === -1) continue
    placed += printed.slice(offset, at)
    offset = at
    const directive = range[0] < movesFrom ? undefined : readStarDirective(text)
    if (directive === undefined) {
      // One that stays is passed over whole, unless a directive stands inside
      // it, which is looked for next.
      const next = ranges[index + 1]
      if (next === undefined || next[0] >= range[1]) {
        placed += text
        offset += text.length
      }
      continue
    }
    const line = placed.slice(placed.lastIndexOf("\n") + 1)
    const level = line.slice(0, countMargin(line))
    const lines = [
      directive.first,
      ...directive.rows.map((row) => level + unit + row),
    ]
    if (directive.closer !== undefined) lines.push(level + directive.closer)
    placed += lines.join("\n")
    offset += text.length
  }
  return placed + printed.slice(offset)
}

/**
 * Places the lines of the directives in `doc`, which prints the source from
 * `from` on, after `before`, which holds no directive to look for. The
 * directives before `movesFrom` are printed as written there and stay.
 *
 * The level is read from the printed text, since a line stands where the
 * printer of the diagram type, a kept line, or the alignment before it put it.
 * `doc` is therefore printed here, only where a directive can move.
 */
export function placeDirectiveLines(
  doc: Doc,
  source: Source,
  options: ParserOptions<MermaidAst>,
  from: number,
  movesFrom: number,
  before?: Doc,
): Doc {
  const moves = directiveRangesOf(source).some(
    (range) =>
      movesFrom <= range[0] &&
      readStarDirective(source.text.slice(...range)) !== undefined,
  )
  if (!moves) return doc
  // `printDocToString` reads `endOfLine`, which the type of its options leaves
  // out.
  const lineFeedOptions = { ...options, endOfLine: "lf" }

  /** The text that Prettier prints for `part`. */
  function print(part: Doc): string {
    return printDocToString(breakGroups(part), lineFeedOptions).formatted
  }

  const printed = print(doc)
  const skipped = before === undefined ? 0 : print(before).length
  return replaceEndOfLine(
    printed.slice(0, skipped) +
      placeInPrinted(
        printed.slice(skipped),
        source,
        from,
        source.text.length,
        significantIndentationOf(options, 1),
        movesFrom,
      ),
  )
}

/**
 * Marks groups that hold a line break as broken so that a layout rendered
 * inside the printer breaks the same way as the final document.
 */
export function breakGroups(doc: Doc): Doc {
  return mapDoc(doc, (part) =>
    typeof part !== "string" &&
    !Array.isArray(part) &&
    part.type === "group" &&
    part.expandedStates === undefined &&
    willBreak(part.contents)
      ? { ...part, break: true }
      : part,
  )
}
