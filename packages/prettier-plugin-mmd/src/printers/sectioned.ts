import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { Node, Token } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { AtomLayout } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import type { BlockRules, PrintedBlock } from "./blocks.ts"
import {
  keptLinesOfBlock,
  openingLine,
  printBlock,
  printDiagramBlock,
} from "./blocks.ts"
import type { KeptLines } from "./kept-lines.ts"
import { expectToken, findLayoutEnd } from "./layout.ts"
import { indentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import { findTokenStartingAt } from "./source.ts"

const { dedent, indent } = builders

/**
 * What differs between the diagram types whose body is a flat list of
 * statements that a `section` groups: a Gantt chart and a user journey. The
 * printer of such a diagram type is `printSectionedDiagram` with its own
 * `SectionedDiagram`.
 */
export interface SectionedDiagram<Statement extends Node> {
  /** What the diagram is called in a message: `Gantt chart`. */
  readonly name: string
  /** The statements of a diagram body, or null for any other node. */
  readonly statementsOf: (node: MermaidAst) => readonly Statement[] | null
  /** Whether a statement is a `section`. */
  readonly isSection: (statement: Statement) => boolean
  /** The kept lines of a source (see `KeptLines`). */
  readonly keptLines: (source: Source) => KeptLines
  /** Where the printed text of a statement ends (see `BlockRules`). */
  readonly printedEnd: (source: Source, statement: Statement) => number
  /**
   * What is replaced in a statement that is printed as written (see
   * `BlockRules.writtenReplacements`). Without it, nothing is.
   */
  readonly writtenReplacements?: (
    source: Source,
    statement: Statement,
  ) => ReturnType<NonNullable<BlockRules<Statement>["writtenReplacements"]>>
  /**
   * Whether the printed line of a statement ends with a space where the source
   * ends it with another whitespace character (see
   * `BlockRules.endsWithPrintedSpace`). Without it, no statement does.
   */
  readonly endsWithPrintedSpace?: (
    source: Source,
    statement: Statement,
  ) => boolean
  /**
   * The layout of the line of the header: the keyword, and what the header
   * holds after it, such as a direction.
   */
  readonly layoutHeader: (source: Source, keyword: Token) => AtomLayout
  /**
   * The layout of a statement, up to `end`. `stays` is the kept lines of the
   * block as `printBlock` takes them (see `keptLinesOfBlock`): the lines that
   * the block prints as written. `lineOf` is the line that the block prints for
   * a statement where no colon is moved (`layoutUnaligned`).
   */
  readonly layoutStatement: (
    source: Source,
    statement: Statement,
    end: number,
    options: ParserOptions<MermaidAst>,
    stays: KeptLines,
    lineOf: (statement: Statement) => Doc | undefined,
  ) => AtomLayout
  /**
   * The layout of a statement where no colon is moved, for a diagram type that
   * lines up colons: what a line holds from a colon on is measured on the lines
   * that these print.
   */
  readonly layoutUnaligned?: (
    source: Source,
    statement: Statement,
  ) => AtomLayout
  /**
   * Whether the comments that the diagram reads by the whitespace before them
   * stand after one whitespace character (see
   * `BlockRules.oneCharacterIndentation`).
   */
  readonly readsCommentsByWhitespaceBefore: boolean
  /**
   * Whether the whitespace before a directive on a line right after the
   * statement is read as its text (see
   * `BlockRules.readsDirectiveLineWhitespaceAfter`). Without it, no statement
   * is.
   */
  readonly readsDirectiveLineWhitespaceAfter?: (
    source: Source,
    statement: Statement,
  ) => boolean
  /**
   * Whether a statement stays on a line of the header, which a version of
   * mermaid.js draws as a text, instead of going to a line of its own: its gap
   * is printed as the whitespace of a text (see `BlockRules.textGapBefore`),
   * and a description block there is not written with the `:`. Without it,
   * none does.
   */
  readonly staysOnHeaderLine?: (source: Source, statement: Statement) => boolean
  /**
   * Whether the statement is a block that stays on a line of the header: the
   * line of its `{` is the header's, so its lines stand one level deeper than
   * that line and its `}` at the header's level (docs/printed-form.md, Lines
   * inside a block). Without it, none is.
   */
  readonly opensBlockOnHeaderLine?: (
    source: Source,
    statement: Statement,
  ) => boolean
  /**
   * Whether the lines inside the statement stand at the level of the next
   * statement: they are the comments and directives before a Gantt list of
   * whitespace only, which is no line that can be indented.
   */
  readonly indentsLikeNext?: (source: Source, statement: Statement) => boolean
}

/**
 * Prints the body of a diagram whose statements a `section` groups, and the
 * nodes below it, to the end of the text (docs/gantt.md and docs/journey.md).
 *
 * Each statement stands on a line of its own, one level deeper than the
 * header, and the statements after a `section`, up to the next `section`, one
 * level deeper still: the tree is flat, so the levels come from the place of
 * a statement among the others. Comments and directives on lines of their own
 * stand at the level of the statement after them, and at the end of the text
 * at that of the last statement; runs of empty lines become one, and empty
 * lines at the start and the end of the body are dropped (see `printBlock`).
 *
 * The statements are printed here, with the statements that stand deeper
 * known, and not by `print` one by one.
 */
export function printSectionedDiagram<Statement extends Node>(
  diagram: SectionedDiagram<Statement>,
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  source: Source,
): Doc {
  const statements = diagram.statementsOf(path.node)
  if (statements === null) {
    throw new Error(
      `prettier-plugin-mmd: ${path.node.type} is no node of a ${diagram.name} that is printed on its own`,
    )
  }
  const keyword = expectToken(
    findTokenStartingAt(source, path.node.range[0]),
    "the header keyword",
  )
  const headerLayout = diagram.layoutHeader(source, keyword)
  const deeper = findStatementsAfterSection(statements, diagram.isSection)
  const rules = statementBlockRules(diagram, source, options, deeper)
  const stays = keptLinesOfBlock(source, rules)
  const bounds = {
    statements,
    start: findLayoutEnd(headerLayout),
    end: source.text.length,
    isTopLevel: true,
  }

  /** Prints the statements as a block, each laid out by `layOut`. */
  function printStatements(
    layOut: (statement: Statement) => AtomLayout,
  ): PrintedBlock {
    return printBlock(
      bounds.statements.map((statement, index) => {
        const likeNext = diagram.indentsLikeNext?.(source, statement) === true
        const indentLike = likeNext
          ? (bounds.statements[index + 1] ?? statement)
          : statement
        return diagram.opensBlockOnHeaderLine?.(source, statement) === true
          ? dedent(printLine(source, options, layOut(statement), 0))
          : printStatement(
              source,
              options,
              layOut(statement),
              deeper.has(indentLike),
            )
      }),
      source,
      bounds,
      rules,
    )
  }

  let unalignedLines: ReadonlyMap<object, Doc> | undefined

  /** The line of a statement, where the diagram type lines up colons. */
  function lineOf(statement: Statement): Doc | undefined {
    const { layoutUnaligned } = diagram
    if (layoutUnaligned === undefined) return undefined
    unalignedLines ??= findStatementLines(
      printStatements((other) => layoutUnaligned(source, other)),
    )
    return unalignedLines.get(statement)
  }

  const block = printStatements((statement) =>
    diagram.layoutStatement(
      source,
      statement,
      statement.range[1],
      options,
      stays,
      lineOf,
    ),
  )
  const header = openingLine(
    printLine(source, options, headerLayout, 0),
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}

/**
 * The statements that stand after a `section`, up to the end: one level
 * deeper than the statements before the first `section` and the `section`
 * statements themselves.
 */
function findStatementsAfterSection<Statement extends Node>(
  statements: readonly Statement[],
  isSection: (statement: Statement) => boolean,
): ReadonlySet<Statement> {
  const found = new Set<Statement>()
  let afterSection = false
  for (const statement of statements) {
    if (isSection(statement)) afterSection = true
    else if (afterSection) found.add(statement)
  }
  return found
}

/** The line of the block that starts with each statement that has one. */
function findStatementLines(block: PrintedBlock): ReadonlyMap<object, Doc> {
  const found = new Map<object, Doc>()
  for (const line of block.lines)
    if (line.statement !== undefined) found.set(line.statement, line.doc)
  return found
}

/** Prints a statement on its lines, at the level that the section decides. */
function printStatement(
  source: Source,
  options: ParserOptions<MermaidAst>,
  layout: AtomLayout,
  isDeeper: boolean,
): Doc {
  const printed = printLine(source, options, layout, isDeeper ? 2 : 1)
  // The line breaks inside the statement stand at the level of the statement,
  // or of the next one (see `indentsLikeNext`), which is one more than the
  // block's under a section; its first line gets its level from the line break
  // before it (see `BlockRules.extraIndentationOf`).
  return isDeeper ? indent(printed) : printed
}

/** Prints a statement laid out on its lines at `depth`. */
function printLine(
  source: Source,
  options: ParserOptions<MermaidAst>,
  layout: AtomLayout,
  depth: number,
): Doc {
  return printAtoms(source, layout, {
    statement: indentationOf(options, depth),
    continuation: indentationOf(options, depth + 1),
  }).doc
}

/**
 * The block rules of the statements (see `BlockRules`): no statement holds
 * others or is dropped. A diagram comment takes the rest of its line and no
 * line break, so no line of only whitespace is kept after one
 * (docs/gantt.md, Comments).
 */
function statementBlockRules<Statement extends Node>(
  diagram: SectionedDiagram<Statement>,
  source: Source,
  options: ParserOptions<MermaidAst>,
  deeper: ReadonlySet<Statement>,
): BlockRules<Statement> {
  /** Whether the printed line ends with the space that stands for its data. */
  function endsWithPrintedSpace(statement: Statement): boolean {
    return diagram.endsWithPrintedSpace?.(source, statement) === true
  }

  return {
    kept: diagram.keptLines(source),
    lineEndStatementOf: (statement) => statement,
    printedEnd: (statement) => diagram.printedEnd(source, statement),
    holdsStatements: () => false,
    writtenReplacements: (statement) =>
      diagram.writtenReplacements?.(source, statement) ?? [],
    endsWithPrintedSpace,
    endsWithSpaceBeforeItems: endsWithPrintedSpace,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    extraIndentationOf: (statement) =>
      deeper.has(statement) ? indentationOf(options, 1) : "",
    readsDirectiveLineWhitespaceAfter: (statement) =>
      diagram.readsDirectiveLineWhitespaceAfter?.(source, statement) === true,
    textGapBefore: (statement) =>
      diagram.staysOnHeaderLine?.(source, statement) === true,
    onlyStatementOf: (statement) =>
      diagram.staysOnHeaderLine?.(source, statement) === true
        ? undefined
        : { statement, head: "" },
    oneCharacterIndentation: diagram.readsCommentsByWhitespaceBefore
      ? options.useTabs
        ? "\t"
        : " "
      : undefined,
  }
}
