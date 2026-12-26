import type { Doc, ParserOptions } from "prettier"
import { printer } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import { printAsWritten } from "./lines.ts"
import type { RootTextPlan } from "./root.ts"
import type { Source } from "./source.ts"
import { removeQuoteMarks } from "./tag-attributes.ts"

const DEFAULT_MAX_TEXT_SIZE = 50000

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
      printAsWritten(source, frontmatterEnd, source.text.length),
    ]
  }
}

/** Size after the same frontmatter, directive and CR/LF removal in either text. */
function diagramTextSize(
  text: string,
  frontmatterEnd: number,
  directives: readonly string[],
): number {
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
  return (
    normalizedLength(text.slice(start)) -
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
