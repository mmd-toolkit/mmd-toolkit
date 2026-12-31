import type { AstPath, Doc, ParserOptions } from "prettier"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import { formatDataBlocks } from "./data-blocks.ts"
import type { BlockRules } from "./blocks.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import { findKanbanKeptLines } from "./kanban-kept-lines.ts"
import type { KanbanLine } from "./kanban-layout.ts"
import {
  findKeptGapEnd,
  findPrintedEnd,
  kanbanLines,
  layoutKanbanLine,
} from "./kanban-layout.ts"
import { expectToken, layoutKeywordHeader } from "./layout.ts"
import { significantIndentationOf } from "./lines.ts"
import {
  findCommentEndInLine,
  indentationOfKeptLine,
  placeLeadingDirectives,
} from "./indentation-lines.ts"
import { findTouchingCommentSpaces } from "./kept-comment-space.ts"
import type { Source } from "./source.ts"
import { findTokenStartingAt } from "./source.ts"

/**
 * Prints the column/card tree (docs/kanban.md, Indentation). A section stands one
 * step deeper than the header and an item two steps, with the characters of
 * the options, and an icon or a class line stands where its node does; the
 * AST identifies sections in body and items in their children. The printed
 * columns preserve these roles. The shared block machinery
 * places comments/directives and keeps semicolon lines; protected comment
 * gaps and inline-directive lines keep their written text apart from the
 * indentation, which counts the same.
 */
export function printKanban(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "KanbanDiagram") {
    throw new Error(
      `prettier-plugin-mmd: ${diagram.type} is no node of a kanban that is printed on its own`,
    )
  }
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const lines = kanbanLines(source)
  const placements = new Map(
    lines.map((line) => [line, placeLine(source, options, line)]),
  )
  const block = printBlock(
    lines.map((line) => [
      placements.get(line)?.head ?? "",
      printAtoms(
        source,
        formatDataBlocks(
          source,
          layoutKanbanLine(source, line),
          [line.range[0], findPrintedEnd(source, line)],
          {
            kept: findKanbanKeptLines(source),
            statement: (options.useTabs ? "\t" : " ").repeat(
              significantIndentationOf(options, 1).length * line.depth,
            ),
            tabWidth: options.tabWidth,
            useTabs: options.useTabs,
            decidesIndentation: true,
            diagramStatements: {
              listsOf: () => [],
              isDroppedAtTopLevel: () => false,
            },
            wholeLine: true,
          },
        ),
        {
          statement: "",
          continuation: "",
        },
      ).doc,
    ]),
    source,
    {
      statements: lines,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    lineBlockRules(source, placements),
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

/** What a line prints before its text. */
interface Placement {
  /** The indentation of the line, the whitespace before its first directive. */
  readonly indentation: string
  /** The directives of the line that lead its text, with their gaps. */
  readonly head: Doc
  /** The indentation that a comment above the line is aligned with. */
  readonly column: string
  /** The indentation of a kept line that starts with directives. */
  readonly keptIndentation?: string
}

/**
 * Where a line stands (docs/kanban.md, Indentation). The line has the
 * indentation of its depth, one step for a section and two for an item, in
 * the characters of the options, less what the gap before it prints already (a
 * U+2028 or U+2029 that ends a diagram comment). All the whitespace before the
 * text of a node is its indentation, the whitespace after a directive that
 * leads the text too, and a directive is not counted. So the printer writes the
 * whitespace before the first directive, keeps the gaps after the directives
 * as many characters as they were while they fit, and shortens them from the
 * last when they do not.
 */
function placeLine(
  source: Source,
  options: ParserOptions<MermaidAst>,
  line: KanbanLine,
): Placement {
  const character = options.useTabs ? "\t" : " "
  const step = significantIndentationOf(options, 1).length
  const column = step * line.depth - line.separatorWidth
  const { leading } = line
  if (leading === null) {
    return {
      indentation: character.repeat(column),
      head: "",
      column: character.repeat(column),
    }
  }
  return placeLeadingDirectives(source, leading, column, character)
}

/**
 * The block rules of the lines of a board (see `BlockRules`): no line holds
 * others or is dropped, and each stands where `placeLine` says.
 */
function lineBlockRules(
  source: Source,
  placements: ReadonlyMap<KanbanLine, Placement>,
): BlockRules<KanbanLine> {
  const kept = findKanbanKeptLines(source)

  /** Where a line stands. */
  function placementOf(line: KanbanLine): Placement {
    const placement = placements.get(line)
    if (placement === undefined) {
      throw new Error("prettier-plugin-mmd: a kanban line that is not placed")
    }
    return placement
  }

  return {
    kept,
    // A comment region that follows a separator lies in a gap that
    // `keptGapEnd` keeps as written; the line after it is placed by
    // `placeLine`, also when its inline directives need their gaps shortened
    // (docs/kanban.md, Directives and Whitespace characters).
    joiningRegionsPrintedAsWritten: true,
    // The space or tab after a `%%` alone makes it a comment line, which
    // joins the lines (docs/compatibility.md, A comment line after U+2028 or
    // U+2029).
    keepsTrailingWhitespaceInKeptTrivia: true,
    printedEnd: (line) => line.range[1],
    lineEndStatementOf: (line) => line.node,
    // A class of whitespace only is printed as one space (kanban-layout.ts).
    endsWithPrintedSpace: ({ cssClass }) =>
      cssClass !== null && source.text.slice(...cssClass.range).trim() === "",
    spacesCommentsBeforeSeparators: true,
    writtenReplacements: (line) =>
      findTouchingCommentSpaces(source, line.range[1]),
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    extraIndentationOf: (line) => placementOf(line).column,
    writtenIndentationOf: (line) =>
      line.leading === null ? undefined : placementOf(line).indentation,
    keptIndentationOf: (line, asWritten) =>
      indentationOfKeptLine(placementOf(line), asWritten),
    diagramLineEnd: (offset) => findCommentEndInLine(source, offset),
    keptInlineGapEnd: (offset) =>
      findCommentEndInLine(source, offset) ?? offset,
    keptGapEnd: (start, end, beforeStatement) =>
      findKeptGapEnd(source, start, end, beforeStatement),
    keptGapEdits: ([start]) =>
      findTouchingCommentSpaces(source, start).map(({ range, text }) => ({
        range,
        replacement: text,
      })),
  }
}
