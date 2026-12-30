import type { AstPath, Doc, ParserOptions } from "prettier"
import type { Range } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  findSemicolonsIgnoredAfterEdits,
  lineEndOf,
  lineStartOf,
  withJoinedLines,
} from "./kept-lines.ts"
import { followsOnlyDirectivesOnItsLine } from "./gap.ts"
import { expectToken, layoutKeywordHeader } from "./layout.ts"
import { placeLeadingDirectives } from "./indentation-lines.ts"
import { printAsWritten, significantIndentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import {
  findTokenStartingAt,
  findTriviaBetween,
  holdsRemoved,
} from "./source.ts"
import {
  findTreemapPrintedEnd,
  hasTrailingIndentation,
  layoutTreemapStatement,
  treemapLines,
  treemapPrintedDepth,
  treemapRelocatedWhitespaceStart,
  treemapStatementRange,
  type TreemapLine,
  movesOffHeaderLine,
  withLeadingDirectives,
  findFittedDirectiveGaps,
} from "./treemap-layout.ts"

/**
 * The lines with a `;` of their own that stay as written: all but those that
 * hold only rows and can give each row its own line with mermaid.js ignoring
 * the same `;` (docs/treemap.md, Statements one per line).
 */
function findLinesThatCannotSplit(
  source: Source,
  lines: readonly TreemapLine[],
): ReadonlySet<number> {
  const starts = lines.map((line) => line.range[0])
  return new Set(
    [...findLinesWithOwnSemicolons(source)].filter((line) => {
      const end = lineEndOf(source, line)
      const onLine = lines
        .flatMap((item) => item.statements)
        .filter((item) => {
          const [from, to] = treemapStatementRange(item)
          return from < end && to > line
        })
      const holdsOnlyRows =
        onLine.length > 0 &&
        onLine.every(
          (item) =>
            item.type === "TreemapSection" || item.type === "TreemapLeaf",
        )
      if (!holdsOnlyRows) return true
      // Both readings count the `;` of a comment too.
      const written = new Set(
        findSemicolonsIgnoredAfterEdits(source, line, [], []),
      )
      const split = findSemicolonsIgnoredAfterEdits(
        source,
        line,
        [],
        starts.filter((start) => line < start && start < end),
      )
      return (
        split.length !== written.size ||
        split.some((offset) => !written.has(offset))
      )
    }),
  )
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
    joined: findLinesThatCannotSplit(source, lines),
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
            // A directive between two rows of a line takes the whitespace
            // after it, which is the indentation of the second row.
            ((other.type === "TreemapSection" ||
              other.type === "TreemapLeaf") &&
              holdsRemoved(
                source,
                Math.min(
                  treemapStatementRange(item)[1],
                  treemapStatementRange(other)[1],
                ),
                Math.max(
                  treemapStatementRange(item)[0],
                  treemapStatementRange(other)[0],
                ),
              ))),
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
  const movedLine = movesFirstSection
    ? withLeadingDirectives(source, lines[0], keyword.range[1])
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
  const relocatedWhitespace: Range[] = lines.map((line, index) => {
    const start =
      index === 0
        ? keyword.range[1]
        : treemapRelocatedWhitespaceStart(
            source,
            lines[index - 1].statements.at(-1)!,
            lines[index - 1].range[1],
            keptWithJoinedLines,
          )
    // mermaid.js removes the directives and the comment of such a line with
    // what stands between them, so no indentation is carried from before the
    // comment (docs/treemap.md, Carried indentation).
    const comment = findTriviaBetween(source, start, line.range[0]).findLast(
      (item) =>
        item.type === "Comment" &&
        followsOnlyDirectivesOnItsLine(source, item.range[0]),
    )
    return [comment?.range[1] ?? start, line.range[0]]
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
      keepsInlineDirectivesWithPrevious: true,
      keepsTrailingWhitespaceInKeptTrivia: true,
      writtenIndentationOf: (line) => placements.get(line)!.indentation,
      keptIndentationOf: (line) => placements.get(line)!.indentation,
    },
  )
  const header = openingLine(
    printAtoms(source, layoutKeywordHeader(source, keyword), {
      statement: "",
      continuation: "",
    }).doc,
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options, 0)
}
