import type { Doc, ParserOptions } from "prettier"
import { utils } from "prettier/doc"
import type { Frontmatter, Root } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { placeDirectiveLines } from "./directive-interior.ts"
import { readErrorBody } from "./error.ts"
import { readGap } from "./gap.ts"
import {
  readFrontmatterText,
  mayRewriteTextAfterFrontmatter,
} from "./frontmatter-yaml.ts"
import { isSpacesAndTabs } from "./hidden-forms.ts"
import type { Line } from "./lines.ts"
import {
  joinLines,
  printAsWritten,
  printVerbatim,
  withLineStart,
  withTrailing,
} from "./lines.ts"
import type { Source } from "./source.ts"
import { findTokensBetween, isSpaceOrTab, isWhitespace } from "./source.ts"

const { replaceEndOfLine } = utils

/**
 * A diagram's constraint on the completed layout, before it is applied.
 * The callback defers ordinary layout construction when the source must stay
 * whole, so that the plan also owns that choice. A plan that chooses the
 * ordinary layout returns the very document that `print` returned, which tells
 * it from a kept text.
 */
export type RootTextPlan = (
  print: () => Doc,
  frontmatterEnd: number,
  frontmatterDoc: Doc | undefined,
) => Doc

/**
 * Prints what every diagram type shares: the frontmatter and the comments
 * and directives before the diagram, then the diagram body, which its
 * diagram printer prints to the end of the text.
 *
 * `yamlDoc` is the frontmatter body formatted as YAML, or undefined to print
 * it as written; see `printFrontmatter`. The lines before the diagram start
 * at the first column; empty lines at the start of the text are dropped, and
 * runs of empty lines between the lines become one.
 *
 * The lines of a directive are placed in what is laid out here, and in none of
 * the text that is printed as written (see `placeDirectiveLines`).
 */
export function printRoot(
  root: Root,
  printBody: () => Doc,
  source: Source,
  options: ParserOptions<MermaidAst>,
  yamlDoc?: Doc,
  planText?: RootTextPlan,
  keepsPrefix = false,
): Doc {
  const lines: Line[] = []
  let offset = 0
  let frontmatterDoc: Doc | undefined, laidOut: Doc | undefined
  if (root.frontmatter !== null) {
    const end = findFrontmatterEnd(source, root.frontmatter)
    frontmatterDoc = [
      printFrontmatter(source, root.frontmatter, yamlDoc),
      source.quoteMarks?.frontmatterEnd ?? "",
    ]
    lines.push({
      doc: frontmatterDoc,
      blankBefore: false,
      endsWithWhitespace: false,
    })
    offset = end
    // mermaid.js may read the text after the frontmatter with a tag that starts
    // there, so it then stays as written (docs/compatibility.md, HTML tags that
    // start in the frontmatter).
    if (mayRewriteTextAfterFrontmatter(source, root.frontmatter)) {
      return [frontmatterDoc, printVerbatim(source, offset, source.text.length)]
    }
  }
  // A detection-skipped prefix must not become leading frontmatter after
  // ordinary root blank/comment cleanup (docs/pie.md, Frontmatter yaml).
  if (keepsPrefix) {
    // The `error` pseudo-diagram prints the lines before its word itself.
    const bodyStart =
      root.body.type === "ErrorDiagram"
        ? root.body.range[0]
        : findHeaderStart(source)
    return [
      frontmatterDoc ?? "",
      printRetainedPrefix(source, offset, bodyStart),
      placeDirectiveLines(
        printBody(),
        source,
        options,
        bodyStart,
        findHeaderStart(source),
      ),
    ]
  }
  const gap = readGap(source, offset, root.body.range[0], false)
  if (gap.trailing !== null) {
    // Without frontmatter, nothing precedes the first line of the text, so
    // its comments and directives are a line of their own.
    const last = lines.pop()
    lines.push(
      last === undefined
        ? {
            doc: gap.trailing.standingApart().doc,
            blankBefore: false,
            endsWithWhitespace: gap.trailing.endsWithWhitespace,
          }
        : {
            ...last,
            doc: withTrailing(last.doc, gap.trailing),
            endsWithWhitespace: gap.trailing.endsWithWhitespace,
          },
    )
  }
  for (const line of gap.lines) {
    lines.push({
      doc: line.run.doc,
      blankBefore: lines.length > 0 && line.blankBefore,
      endsWithWhitespace: line.run.endsWithWhitespace,
    })
  }

  /** Build the ordinary root only if its text plan requests that layout. */
  function print(): Doc {
    laidOut = joinLines(
      [
        ...lines,
        {
          doc: withLineStart(gap.leading, printBody()),
          blankBefore: lines.length > 0 && gap.blankAfter,
          endsWithWhitespace: false,
        },
      ],
      "",
    )
    return laidOut
  }

  const chosen =
    planText === undefined ? print() : planText(print, offset, frontmatterDoc)
  // A plan that keeps the diagram as written gives back another document.
  return chosen === laidOut
    ? placeDirectiveLines(
        chosen,
        source,
        options,
        offset,
        offset,
        frontmatterDoc,
      )
    : chosen
}

/**
 * Where the header keyword starts, after the lines before it that hold a hidden
 * form. Those lines are part of the body. The `error` pseudo-diagram has no
 * token for its word, so it is where the word ends: the lines before it are
 * kept.
 */
function findHeaderStart(source: Source): number {
  const { body } = source.root
  if (body.type === "ErrorDiagram")
    return readErrorBody(source, ...body.range).wordEnd
  const hidden =
    "textBeforeHeader" in body ? body.textBeforeHeader.at(-1) : undefined
  const header = findTokensBetween(
    source,
    hidden?.range[1] ?? body.range[0],
    body.range[1],
  ).find((token) => token.type === "Keyword")
  return header?.range[0] ?? body.range[0]
}

/**
 * The prefix of a diagram whose text before the header holds a hidden form: as
 * written, but with the lines around the hidden forms laid out as those around
 * any comment (docs/compatibility.md, Lines before a header with a hidden
 * form). A run of blank lines is one blank line, a comment stands at column
 * one, as does a header that only spaces and tabs stand before, and no blank
 * line starts the text unless the next line starts with `---`, which would then
 * be read as frontmatter. The lines of a hidden form and of a directive stay as
 * written.
 */
function printRetainedPrefix(source: Source, start: number, end: number): Doc {
  const { root, text } = source
  const kept = [
    ...("textBeforeHeader" in root.body ? root.body.textBeforeHeader : []),
    ...root.directives,
  ].map((item) => item.range)
  const commentStarts = new Set(root.comments.map((item) => item.range[0]))
  /** The ranges of the source that are not printed, in order. */
  const leftOut: [number, number][] = []
  let previousIsBlank = false
  let line = start
  while (line < end) {
    const lineFeed = text.indexOf("\n", line)
    const next = lineFeed === -1 || lineFeed >= end ? end : lineFeed + 1
    let content = line
    while (content < next && isWhitespace(text[content])) content++
    const lineStart = line
    const isKept = kept.some(([from, to]) => from < lineStart && lineStart < to)
    // The rest of the closing line of a frontmatter is no line of its own.
    const isRest = line === start && start > 0
    if (!isKept && !isRest) {
      const isBlank = content === next && text[next - 1] === "\n"
      if (isBlank) {
        let following = next
        while (following < end && isWhitespace(text[following])) following++
        const startsText = line === 0 && !text.startsWith("---", following)
        // A blank line that stays is empty.
        const terminator = text[next - 2] === "\r" ? next - 2 : next - 1
        if (startsText || previousIsBlank) leftOut.push([line, next])
        else if (isSpacesAndTabs(text.slice(line, terminator)))
          leftOut.push([line, terminator])
      } else if (
        content > line &&
        (commentStarts.has(content) ||
          (content === end && isSpacesAndTabs(text.slice(line, content))))
      ) {
        leftOut.push([line, content])
      }
      previousIsBlank = isBlank
    }
    line = next
  }
  return [[start, start] as const, ...leftOut].map(([, from], index) =>
    printAsWritten(source, from, leftOut[index]?.[0] ?? end),
  )
}

/**
 * Where the frontmatter ends for the printer: after the closing `---` and the
 * spaces and tabs that follow it on its line, which are not printed
 * (docs/flowchart.md, Frontmatter YAML).
 */
function findFrontmatterEnd(source: Source, frontmatter: Frontmatter): number {
  let end = frontmatter.range[1]
  while (isSpaceOrTab(source.text[end])) end++
  return end
}

/**
 * Prints the frontmatter without the indent of its delimiter lines (see
 * `readFrontmatterText`) and without the spaces and tabs at their ends, with
 * its body formatted as YAML (`yamlDoc`) or as written.
 */
function printFrontmatter(
  source: Source,
  frontmatter: Frontmatter,
  yamlDoc: Doc | undefined,
): Doc {
  const { head, value, tail } = readFrontmatterText(source, frontmatter)
  // Blank lines can stand between the opening line and the body.
  const openingNewline = head.indexOf("\n")
  let openingEnd = openingNewline
  while (isSpaceOrTab(head[openingEnd - 1])) openingEnd--
  return [
    replaceEndOfLine(head.slice(0, openingEnd)),
    replaceEndOfLine(head.slice(openingNewline)),
    yamlDoc ?? replaceEndOfLine(value),
    replaceEndOfLine(tail),
  ]
}
