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
 * kind `directive`. The same characters in a comment or a string are not
 * among them.
 */
function directiveRangesOf(source: Source): readonly Range[] {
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
  return ranges.sort((a, b) => a[0] - b[0])
}

/**
 * Places the lines of the directives that `readStarDirective` reads: the
 * shallowest stands one level inside the line that holds the `%%{`, each keeps
 * its depth beside the others, and a `}%%` alone on its line stands at the
 * level of that line, as the lines of a data block and their `}` do.
 *
 * The level is read from the printed text, since a line stands where the
 * printer of the diagram type, a kept line, or the alignment before it put it.
 * `doc` is therefore printed here, only where a directive can move.
 */
export function placeDirectiveLines(
  doc: Doc,
  source: Source,
  options: ParserOptions<MermaidAst>,
): Doc {
  // Only the ones that move are looked for, so that one inside a hidden form
  // that stays is found too.
  const moving = directiveRangesOf(source).flatMap((range) => {
    const text = source.text.slice(range[0], range[1])
    const directive = readStarDirective(text)
    return directive === undefined ? [] : [{ text, directive }]
  })
  if (moving.length === 0) return doc
  // `printDocToString` reads `endOfLine`, which the type of its options leaves
  // out.
  const lineFeedOptions = { ...options, endOfLine: "lf" }
  const printed = printDocToString(breakGroups(doc), lineFeedOptions).formatted
  const unit = significantIndentationOf(options, 1)
  let placed = ""
  let offset = 0
  // The frontmatter holds no directive, but its text can hold the same
  // characters.
  if (source.root.frontmatter !== null) {
    const closing = printed.indexOf("\n---", "---".length)
    offset = closing + "\n---".length
    placed = printed.slice(0, offset)
  }
  for (const { text, directive } of moving) {
    const at = printed.indexOf(text, offset)
    if (at === -1) continue
    placed += printed.slice(offset, at)
    offset = at + text.length
    const line = placed.slice(placed.lastIndexOf("\n") + 1)
    const level = line.slice(0, countMargin(line))
    const rows = directive.rows.map((row) => level + unit + row)
    const lines = [directive.first, ...rows]
    if (directive.closer !== undefined) lines.push(level + directive.closer)
    placed += lines.join("\n")
  }
  return replaceEndOfLine(placed + printed.slice(offset))
}

/**
 * Marks the groups that hold a line break as broken, which Prettier does to the
 * document it prints and `printDocToString` does not.
 */
function breakGroups(doc: Doc): Doc {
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
