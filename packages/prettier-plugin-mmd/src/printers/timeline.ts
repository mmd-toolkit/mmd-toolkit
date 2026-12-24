import type { AstPath, Doc, ParserOptions } from "prettier"
import type { TimelineStatement } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { SectionedDiagram } from "./sectioned.ts"
import { printSectionedDiagram } from "./sectioned.ts"
import type { Source } from "./source.ts"
import { staysOnTimelineHeaderLine } from "./timeline-header-line.ts"
import { findTimelineKeptLines } from "./timeline-kept-lines.ts"
import {
  isBareKeywordPeriod,
  layoutTimelineHeader,
  layoutTimelineStatement,
} from "./timeline-layout.ts"

/**
 * Whether one space before a directive after the statement draws the same
 * (docs/compatibility.md, Directives at the end of a line).
 */
function spacesLineEndDirectives(statement: TimelineStatement): boolean {
  switch (statement.type) {
    case "TimelineSectionStatement":
      return false
    case "TimelineTitleStatement":
      return statement.value.value.trim() !== ""
    case "TimelineEventStatement":
      return statement.events.some((event) => event.value.trim() !== "")
    default:
      return true
  }
}

/** The timeline as a diagram that a `section` groups. */
const timelineDiagram: SectionedDiagram<TimelineStatement> = {
  name: "timeline",
  statementsOf: (node) => (node.type === "TimelineDiagram" ? node.body : null),
  isSection: (statement) => statement.type === "TimelineSectionStatement",
  keptLines: findTimelineKeptLines,
  spacesLineEndDirectives,
  printedEnd: (_source, statement) => statement.range[1],
  layoutHeader: layoutTimelineHeader,
  layoutStatement: layoutTimelineStatement,
  readsCommentsByWhitespaceBefore: false,
  readsDirectiveLineWhitespaceAfter: isBareKeywordPeriod,
  staysOnHeaderLine: staysOnTimelineHeaderLine,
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
