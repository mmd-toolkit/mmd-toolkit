import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import type { BlockRules, Positioned } from "./blocks.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import type { Source } from "./source.ts"
import { isSpaceOrTab } from "./source.ts"

/** The body has no statements: only comments and directives follow the word. */
const rules: BlockRules<Positioned> = {
  kept: { joined: new Set(), verbatim: new Set(), ownIndentation: new Set() },
  printedEnd: (statement) => statement.range[1],
  holdsStatements: () => false,
  isDroppedAtTopLevel: () => false,
  keepsWhitespaceLineAfterComment: false,
  keepsDirectiveLinesUnindented: false,
}

/**
 * The lines of `text` without the spaces and tabs at their ends and with each
 * run of empty lines as one.
 */
function trimmedLines(text: string): string[] {
  const lines: string[] = []
  for (const line of text.split("\n")) {
    let end = line.length
    while (end > 0 && isSpaceOrTab(line[end - 1])) end--
    const trimmed = line.slice(0, end)
    if (trimmed !== "" || lines.at(-1) !== "") lines.push(trimmed)
  }
  return lines
}

/**
 * Whether lines of the body stand before the word `error`: a block there is no
 * frontmatter, and it stays none only while the text before the body is as
 * written.
 */
export function keepsErrorPrefix(source: Source): boolean {
  const [start, end] = source.root.body.range
  return source.text.slice(start, end).includes("\n")
}

/**
 * Prints the `error` pseudo-diagram: the word `error` as written, and the
 * comments and directives after it as those of any diagram. mermaid.js reads
 * nothing of the body; the lines of it before the word, which are a block that
 * is no frontmatter, are printed as written but for the whitespace at their ends
 * and the runs of empty lines (docs/compatibility.md, The error pseudo-diagram).
 */
export function printError(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const [start, end] = path.node.range
  const header: Doc = builders.join(
    builders.literalline,
    trimmedLines(source.text.slice(start, end)),
  )
  const block = printBlock(
    [],
    source,
    {
      statements: [],
      start: end,
      end: source.text.length,
      isTopLevel: true,
    },
    rules,
  )
  return printDiagramBlock(
    source,
    openingLine(header, block, false),
    block,
    options,
  )
}
