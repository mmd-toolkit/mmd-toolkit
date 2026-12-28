import type { AstPath, Doc, ParserOptions } from "prettier"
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

/** The timeline as a diagram that a `section` groups. */
const timelineDiagram: SectionedDiagram<TimelineStatement> = {
  name: "timeline",
  statementsOf: (node) => (node.type === "TimelineDiagram" ? node.body : null),
  isSection: (statement) => statement.type === "TimelineSectionStatement",
  keptLines: findTimelineKeptLines,
  printedEnd: (_source, statement) => statement.range[1],
  layoutHeader: layoutTimelineHeader,
  layoutStatement: layoutTimelineStatement,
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
 * text (docs/timeline.md).
 */
export function printTimeline(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  return printSectionedDiagram(timelineDiagram, path, options, source)
}
