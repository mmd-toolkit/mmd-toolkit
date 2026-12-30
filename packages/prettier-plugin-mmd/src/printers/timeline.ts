import type { AstPath, Doc, ParserOptions } from "prettier"
import { doc } from "prettier"
import type { TimelineStatement } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { SectionedDiagram } from "./sectioned.ts"
import { printSectionedDiagram } from "./sectioned.ts"
import { breakGroups } from "./directive-interior.ts"
import { lineStartOf } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import { findClosedDirectiveRangeStartingAt } from "./source.ts"
import { staysOnTimelineHeaderLine } from "./timeline-header-line.ts"
import { findTimelineKeptLines } from "./timeline-kept-lines.ts"
import {
  isBareKeywordPeriod,
  layoutTimelineHeader,
  layoutTimelineStatement,
} from "./timeline-layout.ts"
import {
  keepAlignedLines,
  readTimelineSpacing,
  unalignedSpacing,
} from "./timeline-spacing.ts"
import type { TimelineSpacing } from "./timeline-spacing.ts"

const { printDocToString } = doc.printer

/** The timeline as a diagram that a `section` groups, but for its statements. */
const timelineDiagram: Omit<
  SectionedDiagram<TimelineStatement>,
  "layoutStatement"
> = {
  name: "timeline",
  statementsOf: (node) => (node.type === "TimelineDiagram" ? node.body : null),
  isSection: (statement) => statement.type === "TimelineSectionStatement",
  keptLines: findTimelineKeptLines,
  printedEnd: (_source, statement) => statement.range[1],
  layoutHeader: layoutTimelineHeader,
  readsCommentsByWhitespaceBefore: false,
  // A directive on the line of the period is printed after a space, so the
  // word is no longer bare in the printed text, unless the line is one that
  // stays as written (docs/compatibility.md, Directives at the end of a line).
  readsDirectiveLineWhitespaceAfter: (source, statement) =>
    isBareKeywordPeriod(statement) &&
    (findClosedDirectiveRangeStartingAt(source, statement.range[1]) ===
      undefined ||
      findTimelineKeptLines(source).joined.has(
        lineStartOf(source, statement.range[0]),
      )),
  staysOnHeaderLine: staysOnTimelineHeaderLine,
  opensBlockOnHeaderLine: (source, statement) =>
    statement.type === "TimelineAccDescrBlockStatement" &&
    staysOnTimelineHeaderLine(source, statement),
}

/**
 * Prints the body of a timeline and the nodes below it, to the end of the
 * text (docs/timeline.md). Which lines the author lined up is judged by the
 * columns of the colons as they are printed, so where a line may be one, the
 * timeline is printed first with every colon and what stands around it as
 * written.
 */
export function printTimeline(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  /** The timeline printed with a spacing. */
  function printWith(spacing: TimelineSpacing): Doc {
    return printSectionedDiagram(
      {
        ...timelineDiagram,
        layoutStatement: (_source, statement, end) =>
          layoutTimelineStatement(source, statement, end, spacing),
      },
      path,
      options,
      source,
    )
  }

  const reading = readTimelineSpacing(source)
  const unaligned = reading.mayAlign
    ? printDocToString(breakGroups(printWith(unalignedSpacing(reading))), {
        printWidth: options.printWidth,
        tabWidth: options.tabWidth,
        useTabs: options.useTabs,
      }).formatted
    : null
  return printWith(keepAlignedLines(source, reading, unaligned, options))
}
