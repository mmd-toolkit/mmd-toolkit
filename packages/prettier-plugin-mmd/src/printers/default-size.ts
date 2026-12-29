import { parse } from "@mmd-toolkit/parser"
import type { Doc, ParserOptions } from "prettier"
import { printer } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import { printVerbatim } from "./lines.ts"
import type { RootTextPlan } from "./root.ts"
import type { Source } from "./source.ts"
import { removeQuoteMarks } from "./tag-attributes.ts"

const DEFAULT_MAX_TEXT_SIZE = 50000

/**
 * Whether mermaid.js draws the figure of `written` and, for the formatted text,
 * the message that the text is too long (docs/compatibility.md, The default
 * size limit). The formatted text is printed only where `written` is within the
 * limit.
 */
export function formattingExceedsSizeLimit(
  written: string,
  printFormatted: () => string,
): boolean {
  return !isOverSizeLimit(written) && isOverSizeLimit(printFormatted())
}

/** Whether mermaid.js draws the message that `text` is too long. */
function isOverSizeLimit(text: string): boolean {
  // The drawn size is never more than the length, so a short text is not read.
  return (
    text.length > DEFAULT_MAX_TEXT_SIZE &&
    drawnSize(text) > DEFAULT_MAX_TEXT_SIZE
  )
}

/**
 * Choose the complete root layout in one place, for the diagram types whose Db
 * keeps comment lines at or below the default `maxTextSize` and removes them
 * above it (agentflow and eventmodeling). The written and planned body must
 * both stay strictly below the default UTF-16 boundary; otherwise keep the
 * diagram and its ending. The host may restore a removed BOM. This uses
 * recorded directive spans and the Doc, never an output parse
 * (common.md, mermaid.js and this specification; diagrams/agentflow.md,
 * Preserved comments and the default size limit; docs/agentflow.md and
 * docs/eventmodeling.md, Default size branches).
 */
export function defaultSizeTextPlan(
  source: Source,
  options: ParserOptions<MermaidAst>,
): RootTextPlan {
  const directives = source.root.directives.map((directive) =>
    source.text.slice(...directive.range),
  )
  const writtenSize = diagramTextSize(
    source.text,
    source.root.frontmatter?.range[1] ?? 0,
    directives,
  )

  /**
   * Render with the same resolved widths used by ordinary layout, without the
   * marks of the quotes, which are no characters of the diagram.
   */
  function render(doc: Doc): string {
    const { formatted } = printer.printDocToString(doc, {
      printWidth: options.printWidth,
      tabWidth: options.tabWidth,
      useTabs: options.useTabs,
    })
    return removeQuoteMarks(formatted, source.quoteMarks)
  }

  return (print, frontmatterEnd, frontmatterDoc) => {
    // A retained-size source needs no ordinary statement layout. This only
    // defers that work; the complete-layout choice below is the size decision.
    const doc = writtenSize < DEFAULT_MAX_TEXT_SIZE ? print() : undefined
    const plannedSize =
      doc === undefined
        ? writtenSize
        : diagramTextSize(
            render(doc),
            frontmatterDoc === undefined ? 0 : render(frontmatterDoc).length,
            directives,
          )
    if (
      doc !== undefined &&
      Math.max(writtenSize, plannedSize) < DEFAULT_MAX_TEXT_SIZE
    )
      return doc
    return [
      frontmatterDoc ?? "",
      printVerbatim(source, frontmatterEnd, source.text.length),
    ]
  }
}

/**
 * The length of `text` that mermaid.js compares with `maxTextSize` when it
 * draws: without the frontmatter, the directives, the comment lines, and the
 * whitespace at its start. Prettier has already made every line break of the
 * text a line feed.
 */
function drawnSize(text: string): number {
  const { frontmatter, directives } = parse(text)
  let at = bodyStart(text, frontmatter?.range[1] ?? 0)
  let body = ""
  for (const directive of directives) {
    body += text.slice(at, directive.range[0])
    at = directive.range[1]
    // An unclosed directive also takes the whitespace after its argument,
    // which its range leaves out.
    if (!directive.closed)
      while (at < text.length && text[at].trim() === "") at++
  }
  return withoutCommentLines(body + text.slice(at)).trimStart().length
}

/**
 * `text` without the lines that mermaid.js removes as comments. Such a line
 * starts, after whitespace that may span lines, with `%%` followed by a
 * character that is neither `{` nor a line feed; it is removed with its line
 * feed.
 */
function withoutCommentLines(text: string): string {
  let kept = ""
  let from = 0
  let at = 0
  while (at < text.length) {
    let mark = at
    while (mark < text.length && text[mark].trim() === "") mark++
    const next = text.at(mark + 2)
    if (
      text.startsWith("%%", mark) &&
      next !== undefined &&
      next !== "{" &&
      next !== "\n"
    ) {
      const lineFeed = text.indexOf("\n", mark + 2)
      kept += text.slice(from, at)
      at = from = lineFeed === -1 ? text.length : lineFeed + 1
    } else {
      // A line that starts before `mark` holds only whitespace up to it.
      at = mark
      while (at < text.length && !"\n\u2028\u2029".includes(text[at])) at++
      at++
    }
  }
  return kept + text.slice(from)
}

/** Where the diagram starts after the frontmatter and its blank lines. */
function bodyStart(text: string, frontmatterEnd: number): number {
  let start = frontmatterEnd
  if (start !== 0) {
    const lf = text.indexOf("\n", start)
    start = lf === -1 ? text.length : lf + 1
    for (;;) {
      const end = text.indexOf("\n", start)
      if (end === -1 || text.slice(start, end).trim() !== "") break
      start = end + 1
    }
  }
  return start
}

/** Size after the same frontmatter, directive and CR/LF removal in either text. */
function diagramTextSize(
  text: string,
  frontmatterEnd: number,
  directives: readonly string[],
): number {
  return (
    normalizedLength(text.slice(bodyStart(text, frontmatterEnd))) -
    directives.reduce(
      (size, directive) => size + normalizedLength(directive),
      0,
    )
  )
}

/** Mermaid counts a normalized CRLF or CR as one UTF-16 unit. */
function normalizedLength(text: string): number {
  return text.split("\r\n").join("\n").split("\r").join("\n").length
}
