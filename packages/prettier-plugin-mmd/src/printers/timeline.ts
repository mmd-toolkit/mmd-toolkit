import type { AstPath, Doc, ParserOptions } from "prettier"
import { doc } from "prettier"
import type { TimelineStatement } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { SectionedDiagram } from "./sectioned.ts"
import { printSectionedDiagram } from "./sectioned.ts"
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
import type { TimelineColumns } from "./timeline-layout.ts"
import { findTimelineColumns } from "./timeline-columns.ts"
import { findTimelineSpacing } from "./timeline-spacing.ts"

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
}

/**
 * Prints the body of a timeline and the nodes below it, to the end of the
 * text (docs/timeline.md). The columns of the colons are read from what is
 * printed, so the diagram is printed once to measure them and then with them.
 */
export function printTimeline(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  /** The diagram printed with what `columns` puts before its colons. */
  function printWith(columns: TimelineColumns): Doc {
    return printSectionedDiagram(
      {
        ...timelineDiagram,
        layoutStatement: (_source, statement, end) =>
          layoutTimelineStatement(source, statement, end, columns),
      },
      path,
      options,
      source,
    )
  }

  const { colons } = findTimelineSpacing(source)
  // Without two blanks before some colon there is no column to keep.
  if (!colons.some((colon) => colon.blanks > 1))
    return printWith({ added: new Map() })
  // A character that the text does not hold.
  let mark = "\uE000"
  while (source.text.includes(mark)) mark += "\uE001"
  const measured = doc.printer.printDocToString(
    printWith({ added: new Map(), mark }),
    options,
  ).formatted
  return printWith({
    added: findTimelineColumns(colons, measured, mark, options.tabWidth),
  })
}
