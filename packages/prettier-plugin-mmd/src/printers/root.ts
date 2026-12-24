import type { Doc } from "prettier"
import type { Frontmatter, Root } from "@mmd-toolkit/ast"
import { readGap } from "./gap.ts"
import { startsTagInFrontmatter } from "./frontmatter-yaml.ts"
import type { Line } from "./lines.ts"
import {
  joinLines,
  printAsWritten,
  printVerbatim,
  withLeading,
  withTrailing,
} from "./lines.ts"
import type { Source } from "./source.ts"
import { isSpaceOrTab, isWhitespace } from "./source.ts"

/**
 * A diagram's constraint on the completed layout, before it is applied.
 * The callback defers ordinary layout construction when the source must stay
 * whole, so that the plan also owns that choice.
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
 */
export function printRoot(
  root: Root,
  printBody: () => Doc,
  source: Source,
  yamlDoc?: Doc,
  planText?: RootTextPlan,
  keepsPrefix = false,
): Doc {
  const lines: Line[] = []
  let offset = 0
  let frontmatterDoc: Doc | undefined
  if (root.frontmatter !== null) {
    const end = findFrontmatterEnd(source, root.frontmatter)
    frontmatterDoc = printFrontmatter(source, root.frontmatter, yamlDoc)
    lines.push({
      doc: frontmatterDoc,
      blankBefore: false,
      endsWithWhitespace: false,
    })
    offset = end
    // The text after the frontmatter is read with a tag that starts there, so
    // it stays as written (docs/compatibility.md, HTML tags that start in the
    // frontmatter).
    if (startsTagInFrontmatter(source, root.frontmatter)) {
      return [frontmatterDoc, printVerbatim(source, offset, source.text.length)]
    }
  }
  // A detection-skipped prefix must not become leading frontmatter after
  // ordinary root blank/comment cleanup (docs/pie.md, Frontmatter yaml).
  if (keepsPrefix) {
    return [
      frontmatterDoc ?? "",
      printRetainedPrefix(source, offset, root.body.range[0]),
      printBody(),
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
            doc: gap.trailing.doc,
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
    return joinLines(
      [
        ...lines,
        {
          doc: withLeading(gap.leading, printBody()),
          blankBefore: lines.length > 0 && gap.blankAfter,
          endsWithWhitespace: false,
        },
      ],
      "",
    )
  }

  return planText === undefined
    ? print()
    : planText(print, offset, frontmatterDoc)
}

/**
 * The prefix of a diagram whose text before the header holds a hidden form: as
 * written, but with the lines around the hidden forms laid out as those around
 * any comment (docs/compatibility.md, Lines before a header with a hidden
 * form). A run of blank lines is one blank line, a comment stands at column
 * one, and no blank line starts the text unless the next line starts with
 * `---`, which would then be read as frontmatter. The lines of a hidden form
 * and of a directive stay as written.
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
        if (startsText || previousIsBlank) leftOut.push([line, next])
      } else if (content > line && commentStarts.has(content)) {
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
 * Prints the frontmatter: its delimiter lines with the indent before them,
 * since the closing line must repeat the opening line's indent character for
 * character (common.md, Frontmatter), and without the spaces and tabs at their
 * ends; and its body, formatted as YAML (`yamlDoc`) or as written. The
 * frontmatter starts the text, and its range starts at the opening `---`, after
 * the indent (ast.md, Frontmatter), so the text is printed as written from its
 * start.
 */
function printFrontmatter(
  source: Source,
  frontmatter: Frontmatter,
  yamlDoc: Doc | undefined,
): Doc {
  const [valueStart, valueEnd] = frontmatter.valueRange
  // Blank lines can stand between the opening line and the body.
  const openingNewline = source.text.indexOf("\n", frontmatter.range[0])
  let openingEnd = openingNewline
  while (isSpaceOrTab(source.text[openingEnd - 1])) openingEnd--
  return [
    printAsWritten(source, 0, openingEnd),
    printAsWritten(source, openingNewline, valueStart),
    yamlDoc ?? printAsWritten(source, valueStart, valueEnd),
    printAsWritten(source, valueEnd, frontmatter.range[1]),
  ]
}
