import type { AstPath, Doc, ParserOptions } from "prettier"
import type { MermaidAst } from "../parser.ts"
import { findColonSpaces } from "./gantt-alignment.ts"
import { findGanttKeptLines } from "./gantt-kept-lines.ts"
import {
  commentColumnEdits,
  findBlankRemainder,
  endsWithValueWhitespace,
  findGanttPrintedEnd,
  layoutGanttStatement,
} from "./gantt-layout.ts"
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
  printedEnd: findGanttPrintedEnd,
  layoutHeader: layoutKeywordHeader,
  layoutStatement: (source, statement, end, options, stays, lineOf) =>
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
        lineOf,
      ),
    ),
  layoutUnaligned: (source, statement) =>
    layoutGanttStatement(source, statement, statement.range[1], new Map()),
  // The comment lines of a statement that a `;` keeps as written still move to
  // the column of the value (docs/gantt.md, Multi-line statements).
  writtenReplacements: (source, statement) =>
    commentColumnEdits(source, ...statement.range).map(
      ({ range, replacement }) => ({ range, text: replacement }),
    ),
  readsCommentsByWhitespaceBefore: true,
  endsWithPrintedSpace: endsWithValueWhitespace,
  indentsLikeNext: (source, statement) =>
    (findBlankRemainder(source, statement)?.start ?? 0) > statement.range[1],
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
