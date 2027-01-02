import type { VennStatement } from "@mmd-toolkit/ast"
import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import type { BlockRules } from "./blocks.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  expectToken,
  layoutKeywordHeader,
  readsIndentationAfterTitle,
} from "./layout.ts"
import {
  holdsKeptSemicolon,
  isDroppedSemicolon,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import {
  indentationOf,
  significantIndentationOf,
  printAsWritten,
} from "./lines.ts"
import { indentsTitleLines } from "./statement-rules.ts"
import type { Source } from "./source.ts"
import {
  findTokenEndingBefore,
  findTokenStartingAt,
  findTokensBetween,
  findTriviaBetween,
} from "./source.ts"
import {
  findVennKeptLines,
  findVennLineCuts,
  vennDiagramLineEnd,
  vennKeptGapEnd,
} from "./venn-kept-lines.ts"
import type { VennUnit } from "./venn-layout.ts"
import {
  groupVennUnits,
  isExplicitVennTextUnit,
  isImplicitVennUnit,
  layoutVennStatement,
} from "./venn-layout.ts"

const { indent } = builders

/**
 * Prints a flat Venn body one configured step deeper than the header, with
 * the implicit markers one more step deeper and the explicit text statements
 * at the level of the header (docs/venn.md, Indentation).
 */
export function printVenn(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  written: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "VennDiagram")
    throw new Error(`prettier-plugin-mmd: ${diagram.type} is no venn diagram`)
  const keyword = expectToken(
    findTokenStartingAt(written, diagram.range[0]),
    "the venn header",
  )
  const units = groupVennUnits(written, diagram.body)
  const kept = findVennKeptLines(written)
  // The statements and the gaps are laid out for the lines that are printed.
  const source = { ...written, printedBreaks: findVennLineCuts(written) }

  /**
   * Where the printed line of a statement of the unit at `position` ends in the
   * source: at the next unit of its line, which goes to a line of its own
   * unless the line is kept.
   */
  function printedLineEnd(position: number, start: number): number {
    const next = units[position + 1]
    const end = lineEndOf(source, start)
    if (next === undefined) return end
    const line = lineStartOf(source, next.range[0])
    return kept.joined.has(line) || kept.verbatim.has(line)
      ? end
      : Math.min(end, next.range[0])
  }

  /**
   * The statement `doc`, one level deeper on the later lines of a title: the
   * indentation of a unit is a text before its first line, so those lines need
   * one level of their own to stand deeper than the keyword.
   */
  function indentTitleLines(statement: VennStatement, doc: Doc): Doc {
    return statement.type === "VennTitleStatement" &&
      indentsTitleLines(source, statement.range[0], statement.value)
      ? indent(doc)
      : doc
  }

  const block = printBlock(
    units.map((unit, position) =>
      unit.statements.map((statement, index) => {
        const previous = unit.statements[index - 1]
        const start = previous?.range[1] ?? statement.range[0]
        const gap = source.text.slice(start, statement.range[0])
        const before =
          previous === undefined
            ? ""
            : holdsKeptSemicolon(source, start, statement.range[0]) ||
                findTriviaBetween(source, start, statement.range[0]).length >
                  0 ||
                gap.includes("\n")
              ? printAsWritten(source, start, statement.range[0])
              : gap === ""
                ? ""
                : " "
        return [
          before,
          indentTitleLines(
            statement,
            printAtoms(
              source,
              layoutVennStatement(
                source,
                statement,
                printedLineEnd(position, statement.range[0]),
              ),
              { statement: "", continuation: "" },
            ).doc,
          ),
        ]
      }),
    ),
    source,
    {
      statements: units,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    blockRules(source, options, kept),
  )
  return printDiagramBlock(
    source,
    openingLine(
      printAtoms(source, layoutKeywordHeader(source, keyword), {
        statement: "",
        continuation: "",
      }).doc,
      block,
      false,
    ),
    block,
    options,
    0,
  )
}

/** Shared hooks retain comments and semicolons without diagram-specific branches. */
function blockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
  kept: KeptLines,
): BlockRules<VennUnit> {
  /**
   * The indentation of a unit: one configured step for an ordinary statement,
   * none for an explicit text statement, whose indentation can make it an
   * implicit one, and one more step, which is a positive marker and no
   * nesting, for an implicit text statement (docs/venn.md, Indentation).
   */
  function indentationOfUnit(unit: VennUnit): string {
    if (isExplicitVennTextUnit(unit)) return ""
    const step = indentationOf(options, 1)
    return isImplicitVennUnit(unit)
      ? step + significantIndentationOf(options, 1)
      : step
  }

  /** Indentation before the first directive, after accounting for all its gaps. */
  function leadingIndentation(unit: VennUnit): string | undefined {
    const start = lineStartOf(source, unit.range[0])
    const leading = findTriviaBetween(source, start, unit.range[0])
    if (leading.length === 0) return undefined
    const hasMarkerGap = leading.some((item, index) => {
      const next = leading[index + 1]?.range[0] ?? unit.range[0]
      return next > item.range[1]
    })
    return isImplicitVennUnit(unit) && hasMarkerGap
      ? indentationOf(options, 1)
      : indentationOfUnit(unit)
  }

  return {
    kept,
    printedEnd: (unit) => unit.range[1],
    lineEndStatementOf: (unit) => unit.statements[unit.statements.length - 1],
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    // The lexer reads `title`, one whitespace character, a line feed included,
    // and more characters on the next line as a title, which the grammar
    // rejects after `set` or in a list of names, so the directive lines after
    // a unit that ends with the name `title` stand at the first column
    // (docs/venn.md, Indentation).
    readsDirectiveLineWhitespaceAfter: (unit) => {
      const last = findTokenEndingBefore(source, unit.range[1])
      return (
        last?.type === "Identifier" &&
        readsIndentationAfterTitle(source, last.value, last.range[1])
      )
    },
    keepsInlineDirectivesWithPrevious: true,
    keepsTrailingWhitespaceInKeptTrivia: true,
    // A statement before a gap that stays as written is printed without the
    // `;` that is dropped, so the gap leaves it out too: the whitespace beside
    // it stays, which a title at the end of the line needs (docs/venn.md,
    // Semicolons at the end of a style statement).
    keptGapEdits: ([start, end]) =>
      findTokensBetween(source, start, end)
        .filter(
          (token) =>
            token.value === ";" && isDroppedSemicolon(source, token.range[0]),
        )
        .map((token) => ({ range: token.range, replacement: "" })),
    indentationAfterTitle: "",
    extraIndentationOf: indentationOfUnit,
    // A leading directive's gaps already supply a positive marker. Preserve
    // them and choose only the whitespace before the first directive
    // (diagrams/venn.md, Text and implicit text mode; docs/venn.md, Directives).
    writtenIndentationOf: leadingIndentation,
    keptIndentationOf: (unit) =>
      leadingIndentation(unit) ?? indentationOfUnit(unit),
    diagramLineEnd: (offset) => vennDiagramLineEnd(source, offset),
    keptGapEnd: (start, end, before) =>
      vennKeptGapEnd(source, start, end, before),
  }
}
