import type { Parser, ParserOptions } from "prettier"
import { format } from "prettier"
import type { Root } from "@mmd-toolkit/ast"
import { parse } from "@mmd-toolkit/parser"
import { parseDocument } from "./parser.ts"
import type { MermaidAst } from "./parser.ts"
import { mermaidPrinter } from "./printer.ts"
import { forEachNode } from "./printers/accessibility-form.ts"
import {
  findLinesWithIgnoredSemicolonNextToSemicolon,
  lineEndOf,
  lineStartOf,
} from "./printers/kept-lines.ts"
import { findFirstIndex } from "./printers/source.ts"
import type { Source } from "./printers/source.ts"

/**
 * The parser of the plugin. Where a line holds an ignored `;` next to another
 * `;`, the text is formatted once with no such line kept, and that layout is
 * taken only if it formats stably (see `formatsStably`). The lines stay as
 * written otherwise, and where one of them goes on past its end (see
 * `holdsSpanningStatement`) (docs/compatibility.md, Lines that hold a `;`).
 */
export const mermaidParser: Parser<MermaidAst> = {
  async parse(text, options) {
    const document = parseDocument(text, options)
    const written = document.writtenSource ?? document.source
    const lines = findLinesWithIgnoredSemicolonNextToSemicolon(written)
    return lines.size === 0 ||
      (!holdsSpanningStatement(written, lines) &&
        (await formatsStably(text, document.source, options)))
      ? document
      : parseDocument(text, options, true)
  },
  astFormat: "mermaid",
  locStart: (node) => node.range[0],
  locEnd: (node) => node.range[1],
}

/**
 * Whether one of the `lines` holds the end of a description block, or the start
 * of a statement that ends on a later line. Rewriting such a line can change
 * what mermaid.js reads although the result formats stably.
 */
function holdsSpanningStatement(
  source: Source,
  lines: ReadonlySet<number>,
): boolean {
  let holds = false
  forEachNode(source.root.body, (node) => {
    if (!node.type.endsWith("Statement")) return
    const [start, end] = node.range
    if (node.type.endsWith("AccDescrBlockStatement"))
      holds ||= lines.has(lineStartOf(source, end - 1))
    const line = lineStartOf(source, start)
    holds ||= lines.has(line) && end > lineEndOf(source, line)
  })
  return holds
}

/** The plugin that formats without the check of `mermaidParser`. */
const uncheckedPlugin = {
  parsers: { mermaid: { ...mermaidParser, parse: parseDocument } },
  printers: { mermaid: mermaidPrinter },
}

/**
 * Whether `text`, formatted with no line kept for its `;`, formats to itself
 * again and ignores the same `;` of the lines with an ignored `;` next to
 * another `;` in `laidOut`, the text as it is laid out.
 */
async function formatsStably(
  text: string,
  laidOut: Source,
  options: ParserOptions<MermaidAst>,
): Promise<boolean> {
  const { printWidth, tabWidth, useTabs } = options

  /** `input` formatted by `uncheckedPlugin`. */
  function formatUnchecked(input: string): Promise<string> {
    return format(input, {
      parser: "mermaid",
      plugins: [uncheckedPlugin],
      printWidth,
      tabWidth,
      useTabs,
    })
  }

  const formatted = await formatUnchecked(text)
  let root: Root
  try {
    root = parse(formatted)
  } catch (error) {
    if (error instanceof Error && error.name === "ParseError") return false
    throw error
  }
  return (
    keepsIgnoredSemicolons(laidOut, root) &&
    (await formatUnchecked(formatted)) === formatted
  )
}

/**
 * Whether `printed` has as many statements as `laidOut` and, at each place
 * where a line with an ignored `;` next to another `;` has one, as many ignored
 * `;`. A place is the number of statements that start before it.
 */
function keepsIgnoredSemicolons(laidOut: Source, printed: Root): boolean {
  const written = statementStartsOf(laidOut.root)
  const read = statementStartsOf(printed)
  if (written.length !== read.length) return false
  const before = countIgnoredSemicolons(laidOut.root, written)
  const after = countIgnoredSemicolons(printed, read)
  const lines = findLinesWithIgnoredSemicolonNextToSemicolon(laidOut)
  return [...laidOut.ignoredSemicolons].every((offset) => {
    if (!lines.has(lineStartOf(laidOut, offset))) return true
    const place = findFirstIndex(written, (start) => start > offset)
    return before.get(place) === after.get(place)
  })
}

/** Where the statements of `root` start, in order. */
function statementStartsOf(root: Root): number[] {
  const starts: number[] = []
  forEachNode(root.body, (node) => {
    const { type } = node
    // A printer can leave out an empty statement. A railroad diagram has rules
    // for statements.
    if (
      (type.endsWith("Statement") && !type.endsWith("EmptyStatement")) ||
      type === "RailroadRule"
    )
      starts.push(node.range[0])
  })
  return starts.sort((a, b) => a - b)
}

/** How many ignored `;` of `root` there are at each place among `starts`. */
function countIgnoredSemicolons(
  root: Root,
  starts: readonly number[],
): ReadonlyMap<number, number> {
  const counts = new Map<number, number>()
  for (const token of root.tokens) {
    if (token.type !== "IgnoredSemicolon") continue
    const place = findFirstIndex(starts, (start) => start > token.range[0])
    counts.set(place, (counts.get(place) ?? 0) + 1)
  }
  return counts
}
