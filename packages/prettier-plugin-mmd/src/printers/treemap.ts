import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { Range, TreemapBodyItem } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  findUnsplittableLines,
  lineStartOf,
  withJoinedLines,
} from "./kept-lines.ts"
import {
  isUnclosedDirective,
  printsDescriptionLine,
  rangesAroundDirectiveCommentLines,
} from "./gap.ts"
import { expectToken, layoutKeywordHeader } from "./layout.ts"
import {
  indentationOfKeptLine,
  placeLeadingDirectives,
} from "./indentation-lines.ts"
import { printAsWritten, significantIndentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import { findTokenStartingAt, findTriviaBetween } from "./source.ts"
import {
  findTreemapPrintedEnd,
  hasTrailingIndentation,
  layoutTreemapStatement,
  treemapLines,
  treemapDirectivesWithPrevious,
  treemapPrintedDepth,
  treemapRelocatedWhitespaceStart,
  treemapStatementRange,
  movesOffHeaderLine,
  withLeadingDirectives,
  findFittedDirectiveGaps,
} from "./treemap-layout.ts"

/**
 * The lines where a description block that is printed as an `accDescr:` line
 * (see `printsDescriptionLine`) is followed by a statement, with a directive
 * that is not closed last between them. The formatter breaks the line before
 * that statement, the directive would take the break, and the `accDescr:` line
 * is read to the end of its line, so such a line keeps its statements together
 * (docs/treemap.md, Directives).
 */
function findLinesJoinedByPrintingBlocks(
  source: Source,
  statements: readonly TreemapBodyItem[],
): number[] {
  return statements.flatMap((statement, index) => {
    const next = statements[index + 1]
    if (next === undefined || !printsDescriptionLine(source, statement))
      return []
    const [, end] = treemapStatementRange(statement)
    const [start] = treemapStatementRange(next)
    const line = lineStartOf(source, end - 1)
    const last = findTriviaBetween(source, end, start).at(-1)
    return lineStartOf(source, start) === line &&
      last !== undefined &&
      isUnclosedDirective(last)
      ? [line]
      : []
  })
}

/** Prints the nested section forest and named gaps in source order. */
export function printTreemap(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "TreemapDiagram")
    throw new Error(
      `prettier-plugin-mmd: ${diagram.type} is no treemap diagram`,
    )
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the treemap header",
  )
  let lines = treemapLines(source, diagram, keyword.range[1])
  const kept = {
    joined: findUnsplittableLines(
      source,
      new Set([
        ...findLinesWithOwnSemicolons(source),
        ...findLinesJoinedByPrintingBlocks(
          source,
          lines.flatMap((line) => line.statements),
        ),
      ]),
      lines
        .flatMap((line) => line.statements)
        .map((item) => ({
          range: treemapStatementRange(item),
          isRow: item.type === "TreemapSection" || item.type === "TreemapLeaf",
        })),
    ),
    verbatim: findLinesEndedBySemicolon(source),
    ownIndentation: new Set(
      lines.map((line) => lineStartOf(source, line.range[0])),
    ),
  }
  // The lines that a directive that is not closed joins are kept lines too:
  // the rows on such a line are read with the indentation of the first one.
  const keptWithJoinedLines = withJoinedLines(source, kept, false)
  // A kept semicolon line, or a line that a directive that is not closed
  // joins, that contains a row boundary constrains its logical indentation.
  // Preserve the body together, rather than fixing some rows and moving others
  // (docs/treemap.md, Semicolons and Directives; diagrams/treemap.md, Headers
  // and indentation). This is a source constraint, not output reparsing.
  const items = lines.flatMap((line) => line.statements)
  const protectedRows = items.some(
    (item) =>
      (item.type === "TreemapSection" || item.type === "TreemapLeaf") &&
      items.some(
        (other) =>
          other !== item &&
          (lineStartOf(source, treemapStatementRange(other)[0]) ===
            lineStartOf(source, treemapStatementRange(item)[0]) ||
            lineStartOf(source, treemapStatementRange(other)[1] - 1) ===
              lineStartOf(source, treemapStatementRange(item)[0])) &&
          (keptWithJoinedLines.joined.has(
            lineStartOf(source, treemapStatementRange(item)[0]),
          ) ||
            keptWithJoinedLines.verbatim.has(
              lineStartOf(source, treemapStatementRange(item)[0]),
            ) ||
            // A directive that is not closed between two rows of a line takes
            // the whitespace after its argument, which is the indentation of
            // the second row.
            ((other.type === "TreemapSection" ||
              other.type === "TreemapLeaf") &&
              findTriviaBetween(
                source,
                Math.min(
                  treemapStatementRange(item)[1],
                  treemapStatementRange(other)[1],
                ),
                Math.max(
                  treemapStatementRange(item)[0],
                  treemapStatementRange(other)[0],
                ),
              ).some(isUnclosedDirective))),
      ),
  )
  // A description line kept as written can supply the next row's indentation
  // before a comment. Moving it would change the line, and indenting the row
  // again would give it two runs (docs/treemap.md, Carried indentation).
  const keptIndentation = lines.some(
    (line, index) =>
      index + 1 < lines.length &&
      source.verbatimDescriptionLines?.has(
        lineStartOf(source, line.range[1] - 1),
      ) &&
      hasTrailingIndentation(source, line.range[1], lines[index + 1].range[0]),
  )
  if (protectedRows || keptIndentation)
    return printAsWritten(source, diagram.range[0], source.text.length)
  const movesFirstSection = movesOffHeaderLine(
    source,
    lines,
    keyword.range[1],
    keptWithJoinedLines,
    (line) =>
      significantIndentationOf(options, treemapPrintedDepth(source, line)),
  )
  // Closed directives before a moved section stand on a line of their own, as
  // other directives between the header and a statement do. They touch each
  // other, since mermaid.js rejects a space between them before an indented
  // row. One that is not closed takes what follows it, and moves with the
  // section (docs/treemap.md, Header).
  const headerDirectives = movesFirstSection
    ? findTriviaBetween(
        source,
        keyword.range[1],
        treemapStatementRange(lines[0].statements[0])[0],
      )
    : []
  const ownLineDirectives = headerDirectives.every(
    (item) => item.type === "Directive" && item.closed,
  )
    ? headerDirectives
    : []
  const movedLine = movesFirstSection
    ? ownLineDirectives.length > 0
      ? lines[0]
      : withLeadingDirectives(source, lines[0], keyword.range[1])
    : undefined
  if (movedLine !== undefined) lines = [movedLine, ...lines.slice(1)]
  // A moved line starts at its text, so that the whitespace written before it
  // on the line of the header is not printed.
  const bodyStart = movedLine?.range[0] ?? keyword.range[1]
  const placements = new Map(
    lines.map((line) => {
      const column = significantIndentationOf(
        options,
        treemapPrintedDepth(source, line),
      )
      return [
        line,
        line.leading === null
          ? { indentation: column, head: "" }
          : placeLeadingDirectives(
              source,
              line.leading,
              column.length,
              options.useTabs ? "\t" : " ",
            ),
      ]
    }),
  )
  const relocatedWhitespace: Range[] = lines.flatMap((line, index) => {
    const start =
      index === 0
        ? keyword.range[1]
        : treemapRelocatedWhitespaceStart(
            source,
            lines[index - 1].statements.at(-1)!,
            lines[index - 1].range[1],
            line.range[0],
            keptWithJoinedLines,
          )
    return rangesAroundDirectiveCommentLines(source, start, line.range[0])
  })
  const block = printBlock(
    lines.map((line) => {
      const depth = treemapPrintedDepth(source, line)
      const column = significantIndentationOf(options, depth)
      return [
        placements.get(line)!.head,
        ...line.statements.flatMap((statement, index) => {
          const descriptionIndentation =
            statement.type === "TreemapAccDescrBlockStatement"
              ? significantIndentationOf(options, depth + 1)
              : ""
          return [
            index === 0
              ? ""
              : printAsWritten(
                  source,
                  treemapStatementRange(line.statements[index - 1])[1],
                  treemapStatementRange(statement)[0],
                ),
            printAtoms(
              source,
              layoutTreemapStatement(
                source,
                statement,
                column,
                significantIndentationOf(options, 1),
              ),
              {
                statement: column,
                continuation: descriptionIndentation,
                // A comment line between the components of a row stands
                // where the row does.
                trivia:
                  statement.type === "TreemapSection" ||
                  statement.type === "TreemapLeaf"
                    ? column
                    : descriptionIndentation,
                // mermaid.js rejects an indented line of a directive, of a `%%`
                // alone, or of a `%%{` that is no directive there
                // (docs/treemap.md, Component newlines).
                otherTriviaLines: descriptionIndentation,
              },
            ).doc,
          ]
        }),
      ]
    }),
    source,
    {
      statements: lines,
      start: bodyStart,
      end: source.text.length,
      isTopLevel: true,
    },
    {
      kept,
      keepsOpeningLine: movedLine === undefined,
      writtenReplacements: (line) =>
        line === movedLine && line.leading !== null
          ? findFittedDirectiveGaps(
              source,
              line.leading,
              significantIndentationOf(
                options,
                treemapPrintedDepth(source, line),
              ).length,
              options.useTabs ? "\t" : " ",
            )
          : [],
      relocatedWhitespace,
      indentsOnlyCommentLines: true,
      extraIndentationOf: (line) => placements.get(line)!.indentation,
      printedEnd: (line) => findTreemapPrintedEnd(source, line),
      lineEndStatementOf: (line) => line.statements[line.statements.length - 1],
      holdsStatements: () => false,
      isDroppedAtTopLevel: () => false,
      onlyStatementOf: (line) =>
        line.statements.length === 1
          ? {
              statement: line.statements[0],
              head: placements.get(line)!.head,
            }
          : undefined,
      joiningRegionsPrintedAsWritten: true,
      keepsWhitespaceLineAfterComment: false,
      keepsDirectiveLinesUnindented: false,
      keepsInlineDirectivesWithPrevious: treemapDirectivesWithPrevious,
      keepsTrailingWhitespaceInKeptTrivia: true,
      writtenIndentationOf: (line) => placements.get(line)!.indentation,
      keptIndentationOf: (line, asWritten) =>
        indentationOfKeptLine(placements.get(line)!, asWritten),
    },
  )
  const keywordLine = printAtoms(source, layoutKeywordHeader(source, keyword), {
    statement: "",
    continuation: "",
  }).doc
  const header = openingLine(
    ownLineDirectives.length > 0
      ? [
          keywordLine,
          builders.hardline,
          ownLineDirectives.map((directive) =>
            printAsWritten(source, ...directive.range),
          ),
        ]
      : keywordLine,
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options, 0)
}
