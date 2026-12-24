import type { AstPath, Doc, ParserOptions } from "prettier"
import type { MermaidAst } from "../parser.ts"
import { findColonSpaces } from "./gantt-alignment.ts"
import { findGanttKeptLines } from "./gantt-kept-lines.ts"
import { findGanttPrintedEnd, layoutGanttStatement } from "./gantt-layout.ts"
import { layoutKeywordHeader } from "./layout.ts"
import type { SectionedDiagram } from "./sectioned.ts"
import { printSectionedDiagram } from "./sectioned.ts"
import type { Source } from "./source.ts"
import type { GanttStatement } from "@mmd-toolkit/ast"

/**
 * The Gantt chart as a diagram that a `section` groups. mermaid.js reads its
 * comments with the mark `%` and its `%%{` that start no directive by the
 * whitespace before them (diagrams/gantt.md, Comments).
 */
const ganttDiagram: SectionedDiagram<GanttStatement> = {
  name: "Gantt chart",
  statementsOf: (node) => (node.type === "GanttDiagram" ? node.body : null),
  isSection: (statement) => statement.type === "GanttSectionStatement",
  keptLines: findGanttKeptLines,
  spacesLineEndDirectives,
  printedEnd: findGanttPrintedEnd,
  layoutHeader: layoutKeywordHeader,
  layoutStatement: (source, statement, end, options, stays) =>
    layoutGanttStatement(
      source,
      statement,
      end,
      findColonSpaces(
        source,
        source.root.body.type === "GanttDiagram" ? source.root.body.body : [],
        findGanttKeptLines(source),
        stays,
        options,
      ),
    ),
  readsCommentsByWhitespaceBefore: true,
}

/**
 * Whether one space before a directive after the statement draws the same
 * (docs/compatibility.md, Directives at the end of a line).
 */
function spacesLineEndDirectives(statement: GanttStatement): boolean {
  switch (statement.type) {
    case "GanttSectionStatement":
    case "GanttTickIntervalStatement":
      return false
    case "GanttTodayMarkerStatement":
      return !["", "off"].includes(statement.value.value.trim())
    case "GanttDateFormatStatement":
      // `D ` is read as another format than `D`, which draws another axis.
      return !["", "D"].includes(statement.value.value.trim())
    case "GanttTitleStatement":
    case "GanttAxisFormatStatement":
      return statement.value.value.trim() !== ""
    case "GanttIncludesStatement":
    case "GanttExcludesStatement":
      return statement.items.length > 0
    default:
      return true
  }
}

/**
 * Prints the body of a Gantt chart and the nodes below it, to the end of the
 * text (docs/gantt.md).
 */
export function printGantt(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  return printSectionedDiagram(ganttDiagram, path, options, source)
}
