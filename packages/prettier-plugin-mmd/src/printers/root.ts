import type { Doc } from "prettier"
import { utils } from "prettier/doc"
import type { Frontmatter, Root } from "@mmd-toolkit/ast"
import { readGap } from "./gap.ts"
import {
  readFrontmatterText,
  startsTagInFrontmatter,
} from "./frontmatter-yaml.ts"
import type { Line } from "./lines.ts"
import {
  joinLines,
  printAsWritten,
  printVerbatim,
  withLeading,
  withTrailing,
} from "./lines.ts"
import type { Source } from "./source.ts"
import { isSpaceOrTab } from "./source.ts"

const { replaceEndOfLine } = utils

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
      printAsWritten(source, offset, root.body.range[0]),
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
