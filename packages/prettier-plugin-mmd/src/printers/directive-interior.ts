import type { Range } from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { builders, utils } from "prettier/doc"
import { minOf } from "./collections.ts"
import { walk } from "./layout.ts"
import type { Source } from "./source.ts"

const { align, dedentToRoot, indent, literalline, markAsRoot } = builders
const { mapDoc, replaceEndOfLine } = utils

/**
 * A moved directive whose lines are placed from the indentation that Prettier
 * has at its `%%{`, until `placeDirectives` gives it the indentation of a line
 * that a printer writes as text.
 */
type MovedDirective = Doc & { readonly isMovedDirective?: boolean }

/**
 * A directive as printed. Its lines keep their source columns, except where
 * every line after the first starts with spaces and `*`, which rule 1 gives no
 * form (docs/flowchart.md, Directives): those lines move by one number of
 * spaces, so that the shallowest stands one level inside the line that holds
 * the `%%{`, and a `}%%` alone on its line stands at the level of that line,
 * as the lines of a data block and their `}` do. mermaid.js reads the argument
 * of a directive as JSON, whose strings hold no line break, so the whitespace
 * that starts a line is part of no value.
 *
 * A directive stays as written where a line after the first, a `}%%` alone
 * aside, starts with anything but spaces and a `*`, and where it has no
 * closing `}%%`, as where U+2028 or U+2029 ends its argument with more text
 * after it. A `}%%` alone counts as a line that starts with `*`, as the closing
 * line of a block comment does where Prettier aligns its lines.
 */
export function printDirective(text: string): Doc {
  return printStarDirective(text) ?? replaceEndOfLine(text)
}

/** The moved form of a directive, or undefined where it stays as written. */
function printStarDirective(text: string): Doc | undefined {
  if (!text.endsWith("}%%")) return undefined
  const rows = text.split("\n")
  if (rows.length < 2) return undefined
  const last = rows[rows.length - 1].slice(0, -"}%%".length)
  const closesAlone = [...last].every((character) => character === " ")
  const body = rows.slice(1, closesAlone ? -1 : undefined)
  if (!closesAlone) body[body.length - 1] = last
  const margins: number[] = []
  for (const row of body) {
    let margin = 0
    while (row[margin] === " ") margin++
    if (row[margin] !== "*") return undefined
    margins.push(margin)
  }
  // With no line but a `}%%` alone, nothing sets a depth and only it moves.
  const shallowest = body.length === 0 ? 0 : minOf(margins)
  // Literal lines inside two marks of the indentation, so that the spaces and
  // tabs at the end of a line stay: the first mark is the level of the line
  // that holds the `%%{`, the second one level inside it.
  const lines: Doc[] = body.map((row, index) => [
    literalline,
    " ".repeat(margins[index] - shallowest),
    row.slice(margins[index]),
  ])
  if (!closesAlone) lines.push("}%%")
  const moved = markAsRoot([
    rows[0],
    indent(markAsRoot(lines)),
    closesAlone ? [literalline, "}%%"] : "",
  ])
  return Object.assign(moved, { isMovedDirective: true as const })
}

/**
 * Places the moved directives of the line `doc` where the printer of the
 * diagram type writes the indentation of the line as text, which Prettier does
 * not count: `written` is the whole indentation of the line, from the first
 * column, and `extra` what stands after the indentation that Prettier gives.
 */
export function placeDirectives(
  doc: Doc,
  written: string | undefined,
  extra: string | undefined,
): Doc {
  if (written === undefined && extra === undefined) return doc
  return mapDoc(doc, (part: MovedDirective) => {
    if (typeof part === "string" || Array.isArray(part)) return part
    if (!part.isMovedDirective) return part
    return written === undefined
      ? align(extra!, part)
      : dedentToRoot(align(written, part))
  })
}

const rangesBySource = new WeakMap<Source, readonly Range[]>()

/**
 * The ranges of the directives of the tree, in source order: the root's
 * directives and the hidden ones that a diagram type keeps as ignored text of
 * kind `directive`. The same characters in a comment or a string are not
 * among them.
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
  rangesBySource.set(source, ranges)
  return ranges
}

/**
 * Prints `text`, what is printed for the source from `start` to `end`, with
 * its line breaks as they are, except for the directives of that stretch,
 * which `printDirective` prints.
 */
export function printWrittenText(
  source: Source,
  start: number,
  end: number,
  text: string,
): Doc {
  const parts: Doc[] = []
  let printed = 0
  for (const range of directiveRangesOf(source)) {
    if (range[0] < start || end < range[1]) continue
    const directive = source.text.slice(range[0], range[1])
    const at = text.indexOf(directive, printed)
    if (at === -1) continue
    const moved = printStarDirective(directive)
    if (moved === undefined) continue
    const before = text.slice(0, at)
    const lineStart = before.lastIndexOf("\n") + 1
    parts.push(
      replaceEndOfLine(text.slice(printed, at)),
      // After a line break of the text, the line of the `%%{` keeps its
      // written indentation, which starts at the first column.
      lineStart === 0 ? moved : atWrittenColumn(before.slice(lineStart), moved),
    )
    printed = at + directive.length
  }
  parts.push(replaceEndOfLine(text.slice(printed)))
  return parts.length === 1 ? parts[0] : parts
}

/** The moved directive on a line of a text that keeps its written columns. */
function atWrittenColumn(line: string, moved: Doc): Doc {
  let end = 0
  while (line[end] === " " || line[end] === "\t") end++
  return dedentToRoot(align(line.slice(0, end), keepDirectivesPlaced(moved)))
}

/**
 * The line `doc` with its moved directives left at the indentation that
 * Prettier has at them, for a line that `placeDirectives` is not to move: one
 * that Prettier indents itself, beside the text that the line break writes.
 */
export function keepDirectivesPlaced(doc: Doc): Doc {
  return mapDoc(doc, (part: MovedDirective) =>
    typeof part !== "string" && !Array.isArray(part) && part.isMovedDirective
      ? Object.assign({}, part, { isMovedDirective: false })
      : part,
  )
}
