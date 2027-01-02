import type { AstPath, Doc, ParserOptions } from "prettier"
import type {
  Node,
  Range,
  SequenceDiagram,
  SequenceParticipantStatement,
  SequenceStatement,
  Token,
} from "@mmd-toolkit/ast"
import { utils } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import { printedToken } from "./spelling.ts"
import type { AtomLayout } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import { formatDataBlocks, writtenIndentationRule } from "./data-blocks.ts"
import type { BlockRules, PrintedBlock } from "./blocks.ts"
import {
  openingLine,
  printBlock,
  printClosedBlock,
  printDiagramBlock,
} from "./blocks.ts"
import { movesBelowHeader, nodesAt } from "./kept-lines.ts"
import { expectToken } from "./layout.ts"
import { narrowPath } from "./paths.ts"
import type { Line } from "./lines.ts"
import { indentationOf } from "./lines.ts"
import {
  findSequenceKeptLines,
  findStatementsAfterIgnoredCharacters,
  printedEndAfterSemicolons,
  isReadInMessage,
} from "./sequence-kept-lines.ts"
import type {
  SequenceBodyBlockStatement,
  SequenceSectionBlockStatement,
  SequenceSimpleStatement,
} from "./sequence-statements.ts"
import {
  classifySequenceStatement,
  sequenceStatements,
  statementListsOf,
} from "./sequence-statements.ts"
import {
  findColonWhitespaceEnd,
  findEndOfCommentAfterNameBlock,
  findTitleText,
  layoutBlockHeader,
  layoutSequenceHeader,
  layoutSequenceStatement,
} from "./sequence-layout.ts"
import type { Source } from "./source.ts"
import { findTokenEndingBefore, findTokenStartingAt } from "./source.ts"

const { replaceEndOfLine } = utils

/**
 * Prints the body of a sequence diagram and the nodes below it, to the end
 * of the text (docs/sequence.md).
 *
 * Each statement stands on a line of its own, one level deeper than the
 * header or the line that opens its block. A block's `else`, `and`,
 * `option`, and `end` stand at the level of the block. The rest is as in a
 * flowchart: the `;` that separate statements are dropped, comments and
 * directives on lines of their own stand at the level of the statements
 * around them, runs of empty lines become one, and empty lines at the start
 * and the end of a block are dropped, except where mermaid.js would read a
 * title without one (see `printBlock`).
 */
export function printSequence(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const node = path.node
  if (node.type === "SequenceDiagram") {
    return printDiagram(path, options, print, source, node)
  }
  const classified = classifySequenceStatement(node)
  if (classified === null) {
    throw new Error(
      `prettier-plugin-mmd: ${node.type} is no node of a sequence diagram that is printed`,
    )
  }
  switch (classified.kind) {
    case "body":
      return printBodyBlock(path, options, print, source, classified.statement)
    case "sections":
      return printSectionBlock(
        path,
        options,
        print,
        source,
        classified.statement,
      )
    case "simple": {
      const { statement } = classified
      if (
        statement.type !== "SequenceMessageStatement" &&
        isReadInMessage(source, statement.range[0])
      )
        return replaceEndOfLine(
          source.text.slice(
            statement.range[0],
            findSequencePrintedEnd(source, statement),
          ),
        )
      const depth = depthOf(path)
      return printAtoms(
        source,
        formatDataBlocks(
          source,
          layoutSimpleStatement(source, statement),
          statement.range,
          {
            kept: findSequenceKeptLines(source),
            statement: indentationOf(options, depth),
            tabWidth: options.tabWidth,
            useTabs: options.useTabs,
            diagramStatements: sequenceStatements,
          },
        ),
        {
          statement: indentationOf(options, depth),
          continuation: indentationOf(options, depth + 1),
        },
      ).doc
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown kind of statement ${JSON.stringify(classified satisfies never)}`,
      )
  }
}

/**
 * Prints the header and the statements of the diagram, and the end of the
 * text.
 */
function printDiagram(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  diagram: SequenceDiagram,
): Doc {
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const headerEnd = keyword.range[1]
  const rules = sequenceBlockRules(source, options, diagram.body, 1)
  const block = printBlock(
    narrowPath(path, diagram.type).map(print, "body"),
    source,
    {
      statements: diagram.body,
      start: headerEnd,
      end: source.text.length,
      isTopLevel: true,
    },
    { ...rules, keepsOpeningLine: !movesBelowHeader(source) },
  )
  const header = openingLine(
    printAtoms(source, layoutSequenceHeader(source, keyword), {
      statement: "",
      continuation: indentationOf(options, 1),
    }).doc,
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}

/**
 * Prints a block with one body: its keyword and text, its statements one
 * level deeper, and its `end` (docs/sequence.md, Blocks).
 */
function printBodyBlock(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  statement: SequenceBodyBlockStatement,
): Doc {
  const depth = depthOf(path)
  const text =
    statement.type === "SequenceRectStatement"
      ? statement.color
      : statement.text
  const endKeyword = findEndKeyword(source, statement)
  const opened = openBlock(
    source,
    options,
    narrowPath(path, statement.type).map(print, "body"),
    statement.body,
    { start: statement.range[0], text, end: endKeyword.range[0] },
    depth,
  )
  return printClosedBlock(
    opened.header,
    opened.block,
    printedToken(source, endKeyword),
    depth,
    options,
  )
}

/**
 * Prints a block of sections: each section's keyword and text, its
 * statements one level deeper, and the block's `end` (docs/sequence.md,
 * Blocks). Each section is closed by the next one, and the last by `end`,
 * all at the level of the block.
 */
function printSectionBlock(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  statement: SequenceSectionBlockStatement,
): Doc {
  const depth = depthOf(path)
  const endKeyword = findEndKeyword(source, statement)
  const { sections } = statement
  const opened = narrowPath(path, statement.type).map((anyPath, index) => {
    const sectionPath = narrowPath(anyPath, "SequenceSection")
    const section = sectionPath.node
    return openBlock(
      source,
      options,
      sectionPath.map(print, "body"),
      section.body,
      {
        start: section.range[0],
        text: section.text,
        end: sections[index + 1]?.range[0] ?? endKeyword.range[0],
      },
      depth,
    )
  }, "sections")
  let closing: Doc = printedToken(source, endKeyword)
  for (const { header, block } of opened.toReversed()) {
    closing = printClosedBlock(header, block, closing, depth, options)
  }
  return closing
}

/** Where the line that opens a block lies, and its text. */
interface BlockOpening {
  /** The start of its keyword. */
  readonly start: number
  /** The text after the keyword, or null. */
  readonly text: Node | null
  /** The start of what closes the block: the next section, or `end`. */
  readonly end: number
}

/**
 * The line that opens a block or a section, and the block of its
 * statements, at `depth`.
 */
function openBlock(
  source: Source,
  options: ParserOptions<MermaidAst>,
  docs: readonly Doc[],
  statements: readonly SequenceStatement[],
  opening: BlockOpening,
  depth: number,
): { readonly header: Line; readonly block: PrintedBlock } {
  const keyword = expectToken(
    findTokenStartingAt(source, opening.start),
    "the keyword of a block",
  )
  const headerEnd = opening.text?.range[1] ?? keyword.range[1]
  const block = printBlock(
    docs,
    source,
    { statements, start: headerEnd, end: opening.end, isTopLevel: false },
    sequenceBlockRules(source, options, statements, depth + 1),
  )
  // In what some versions read as a message, the keyword and the whitespace
  // after it are part of that message (docs/sequence.md, Statements one per
  // line).
  const header = openingLine(
    isReadInMessage(source, opening.start)
      ? replaceEndOfLine(source.text.slice(opening.start, headerEnd))
      : printAtoms(
          source,
          layoutBlockHeader(source, opening.start, headerEnd, opening.text),
          {
            statement: indentationOf(options, depth),
            continuation: indentationOf(options, depth + 1),
          },
        ).doc,
    block,
    false,
  )
  return { header, block }
}

/** Whether the node holds statements of its own. */
function holdsStatements(node: MermaidAst): boolean {
  return statementListsOf(node).length > 0
}

/**
 * The block rules of a sequence diagram (see `BlockRules`) for the statements
 * of one block: the blocks and boxes hold statements, and no statement is
 * dropped.
 */
function sequenceBlockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
  statements: readonly SequenceStatement[],
  depth: number,
): BlockRules<SequenceStatement> {
  const afterIgnored = findStatementsAfterIgnoredCharacters(source, statements)
  const kept = findSequenceKeptLines(source)
  return {
    writtenGapBefore: (statement) => afterIgnored.has(statement),
    indentationAfterTitle: indentationOf(options, depth),
    lineEndStatementOf: (statement) => statement,
    kept,
    keptInlineGapEnd: (start, end) =>
      kept.protectedGaps?.has(end) === true ? end : start,
    printedEnd: (statement) => findSequencePrintedEnd(source, statement),
    // The whitespace character that stays after a `:` with no text is printed
    // as a space, also where another character is written.
    endsWithPrintedSpace: (statement) =>
      findColonWhitespaceEnd(source, statement) !== null,
    holdsStatements,
    writtenIndentationOf: writtenIndentationRule(
      source,
      options.useTabs,
      sequenceStatements,
    ),
    isDroppedAtTopLevel: sequenceStatements.isDroppedAtTopLevel,
    dropsTrailingLineSeparators: true,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
  }
}

/** The layout of a statement that holds no other, before its data block. */
function layoutSimpleStatement(
  source: Source,
  statement: SequenceSimpleStatement,
): AtomLayout {
  return layoutSequenceStatement(
    source,
    statement,
    findSequencePrintedEnd(source, statement),
  )
}

/**
 * The participant statement that holds `offset`, and its layout as the printer
 * builds it, for what is asked before the statement is printed (see
 * `findMovedClosing`). Building a layout prints no gap, so it asks for the start
 * of no printed line.
 */
export function layoutParticipantAt(
  source: Source,
  offset: number,
): { readonly range: Range; readonly layout: AtomLayout } {
  const statement = nodesAt(source, offset).find(
    (node): node is SequenceParticipantStatement =>
      node.type === "SequenceParticipantStatement",
  )
  if (statement === undefined) {
    throw new Error(
      `prettier-plugin-mmd: no participant statement holds offset ${offset}`,
    )
  }
  return {
    range: statement.range,
    layout: layoutSimpleStatement(source, statement),
  }
}

/**
 * Where the printed text of a statement ends: at its last token, except for
 * a participant whose data block a version that counts reads as a part of its
 * name, which reaches the `%%` comment after it, and a title, whose text in the Db keeps the whitespace at its end (see
 * `findTitleText`), and for a statement with an empty text, which keeps one
 * whitespace character after its `:` (see `findColonWhitespaceEnd`).
 */
function findSequencePrintedEnd(
  source: Source,
  statement: SequenceStatement,
): number {
  const afterSemicolons = printedEndAfterSemicolons(source, statement)
  if (afterSemicolons !== undefined) return afterSemicolons
  const afterComment = findEndOfCommentAfterNameBlock(source, statement)
  if (afterComment !== undefined) return afterComment
  if (statement.type !== "SequenceTitleStatement")
    return findColonWhitespaceEnd(source, statement) ?? statement.range[1]
  return findTitleText(source, statement).end
}

/** The `end` keyword that closes a block: its last token. */
function findEndKeyword(source: Source, statement: Node): Token {
  const token = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the end of a block",
  )
  if (token.range[1] !== statement.range[1] || token.type !== "Keyword") {
    throw new Error(
      `prettier-plugin-mmd: the block at offset ${statement.range[0]} does not end with a keyword`,
    )
  }
  return token
}

/**
 * The level of the lines of the statement at `path`: 1 at the top level,
 * one more inside each block with one body and each section of a block of
 * sections (see `classifySequenceStatement`).
 */
function depthOf(path: AstPath<MermaidAst>): number {
  return (
    1 +
    path.ancestors.filter(
      (ancestor) =>
        ancestor.type === "SequenceSection" ||
        classifySequenceStatement(ancestor)?.kind === "body",
    ).length
  )
}
