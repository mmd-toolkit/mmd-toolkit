import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import type { BlockRules, Positioned } from "./blocks.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import type { Source } from "./source.ts"
import { findTriviaBetween, isSpaceOrTab, isWhitespace } from "./source.ts"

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
 * The lines of `text` without the spaces and tabs at their ends, with each run
 * of empty lines as one and none at the end.
 */
function trimmedLines(text: string): string[] {
  const lines: string[] = []
  for (const line of text.split("\n")) {
    let end = line.length
    while (end > 0 && isSpaceOrTab(line[end - 1])) end--
    const trimmed = line.slice(0, end)
    if (trimmed !== "" || lines.at(-1) !== "") lines.push(trimmed)
  }
  if (lines.at(-1) === "") lines.pop()
  return lines
}

/**
 * The end of the word `error` and the comments after it that the tree holds as
 * text of the body (the specification's Detection), each from its `%%` to the
 * last character of its line that is no space or tab; a `%%` line can stand
 * before the word too, where it is part of the lines that are kept. Directives
 * split neither the word nor a line.
 *
 * Where no word stands outside comments and directives, or something else than
 * whitespace follows it there, as where leaving out the directives brings
 * another one together, the whole body is the word, with no comments
 * (docs/compatibility.md, The error pseudo-diagram).
 */
export function readErrorBody(
  source: Source,
  start: number,
  end: number,
): { wordEnd: number; comments: Positioned[] } {
  let wordEnd: number | null = null
  let comments: Positioned[] = []
  let followed = false
  // The last five characters outside comments and directives.
  let read = ""
  let position = start
  while (position < end) {
    const directiveEnd = findDirectiveEnd(source, position)
    if (directiveEnd !== null) {
      position = directiveEnd
      continue
    }
    if (source.text.startsWith("%%", position)) {
      const to = findLineBreak(source, position)
      let trimmed = to
      while (
        isSpaceOrTab(source.text[trimmed - 1]) ||
        source.text[trimmed - 1] === "\r"
      ) {
        trimmed--
      }
      comments.push({ range: [position, trimmed] })
      position = to
      continue
    }
    const character = source.text[position]
    read = (read + character.toLowerCase()).slice(-5)
    position++
    if (read === "error") {
      wordEnd = position
      comments = []
      followed = false
    } else if (!isWhitespace(character)) {
      followed = true
    }
  }
  return wordEnd === null || followed
    ? { wordEnd: end, comments: [] }
    : { wordEnd, comments }
}

/** The next line feed at or after `offset` that no directive holds. */
function findLineBreak(source: Source, offset: number): number {
  let position = offset
  while (position < source.text.length && source.text[position] !== "\n") {
    position = findDirectiveEnd(source, position) ?? position + 1
  }
  return position
}

/** The end of the directive that starts at `offset`, if one does. */
function findDirectiveEnd(source: Source, offset: number): number | null {
  const [item] = findTriviaBetween(source, offset, offset + 1)
  return item?.type === "Directive" ? item.range[1] : null
}

/** A text of the source, line by line. */
function sourceText(
  source: Source,
  [from, to]: readonly [number, number],
): Doc {
  return builders.join(
    builders.literalline,
    source.text.slice(from, to).split("\n"),
  )
}

/**
 * Whether the body is more than one line, as where lines of it stand before the
 * word `error`: a block there is no frontmatter, and it stays none only while
 * the text before the body is as written.
 */
export function keepsErrorPrefix(source: Source): boolean {
  const [start, end] = source.root.body.range
  return source.text.slice(start, end).includes("\n")
}

/**
 * Prints the `error` pseudo-diagram: the word `error` as written, and the
 * comments and directives after it as those of any diagram, those that the tree
 * holds as text among them. mermaid.js reads nothing of the body; the lines of
 * it before the word are printed as written but for the whitespace at their
 * ends and the runs of empty lines, and so is the whole body where the word
 * cannot be told apart from what follows it (docs/compatibility.md, The error
 * pseudo-diagram).
 */
export function printError(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const [start, end] = path.node.range
  const { wordEnd, comments } = readErrorBody(source, start, end)
  const lines = trimmedLines(source.text.slice(start, wordEnd))
  // A directive after the word on its line is in the header.
  let after = wordEnd
  let header: Doc = builders.join(builders.literalline, lines)
  const [first] = comments
  if (first !== undefined && findLineBreak(source, wordEnd) > first.range[0]) {
    const before = trimmedLines(source.text.slice(start, first.range[0])).join(
      "\n",
    )
    header = [
      builders.join(builders.literalline, before.trimEnd().split("\n")),
      " ",
      sourceText(source, first.range),
    ]
    comments.shift()
    after = first.range[1]
  }
  const block = printBlock(
    comments.map((comment) => sourceText(source, comment.range)),
    source,
    {
      statements: comments,
      start: after,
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
