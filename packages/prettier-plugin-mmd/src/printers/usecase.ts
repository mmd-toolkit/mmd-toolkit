import type { AstPath, Doc, ParserOptions } from "prettier"
import type { UsecaseStatement } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { AtomLayout } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import type { DiagramStatements, StatementListsOf } from "./data-blocks.ts"
import { formatDataBlocks, writtenIndentationRule } from "./data-blocks.ts"
import type { BlockBounds, BlockRules, PrintedBlock } from "./blocks.ts"
import {
  openingLine,
  printBlock,
  printClosedBlock,
  printDiagramBlock,
} from "./blocks.ts"
import { expectToken, layoutKeywordHeader } from "./layout.ts"
import { indentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import { findTokenEndingBefore, findTokenStartingAt } from "./source.ts"
import { findUsecaseKeptLines } from "./usecase-kept-lines.ts"
import {
  classifyUsecaseStatement,
  findUsecaseLineEnd,
  findUsecasePrintedEnd,
  findUsecaseTextEnds,
  layoutUsecaseStatement,
  usecaseBoundaryHeaderEnd,
} from "./usecase-layout.ts"

/** Prints the authored usecase tree using ordinary structural indentation. */
export function printUsecase(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "UsecaseDiagram")
    throw new Error(
      `prettier-plugin-mmd: ${diagram.type} is no usecase diagram`,
    )
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the usecase header",
  )
  const block = printStatements(source, options, diagram.body, 1, {
    start: keyword.range[1],
    end: source.text.length,
    isTopLevel: true,
  })
  return printDiagramBlock(
    source,
    openingLine(
      printLine(source, options, layoutKeywordHeader(source, keyword), 0),
      block,
      false,
    ),
    block,
    options,
  )
}

/** Uses the configured step unchanged: columns do not select usecase syntax. */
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

/** The lists of statements that the node holds, the diagram included. */
function statementListsOf(node: MermaidAst): ReturnType<StatementListsOf> {
  if (node.type === "UsecaseDiagram") {
    return [{ head: node.range[0], statements: node.body }]
  }
  const classified = classifyUsecaseStatement(node)
  return classified?.kind === "boundary"
    ? [{ head: node.range[0], statements: classified.statement.body }]
    : []
}

/** Whether the node holds statements of its own. */
function holdsStatements(node: MermaidAst): boolean {
  return statementListsOf(node).length > 0
}

/**
 * The statements of a use case diagram (see `DiagramStatements`): no
 * statement is dropped.
 */
const usecaseStatements: DiagramStatements = {
  listsOf: statementListsOf,
  isDroppedAtTopLevel: () => false,
}

/** Only system boundaries contain declaration bodies (docs/usecase.md). */
function printStatements(
  source: Source,
  options: ParserOptions<MermaidAst>,
  statements: readonly UsecaseStatement[],
  depth: number,
  bounds: Omit<BlockBounds<UsecaseStatement>, "statements">,
): PrintedBlock {
  const textEnds = findUsecaseTextEnds(source, statements)
  const rules: BlockRules<UsecaseStatement> = {
    kept: findUsecaseKeptLines(source),
    printedEnd: (statement) => findUsecasePrintedEnd(source, statement),
    lineEndStatementOf: (statement) => statement,
    holdsStatements,
    writtenIndentationOf: writtenIndentationRule(
      source,
      options.useTabs,
      usecaseStatements,
    ),
    isDroppedAtTopLevel: usecaseStatements.isDroppedAtTopLevel,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    diagramLineEnd: (offset) => findUsecaseLineEnd(source, textEnds, offset),
    keepsTrailingWhitespaceInKeptTrivia: true,
    joiningRegionsPrintedAsWritten: true,
    joiningRegionPrintedByLayout: (region) => region.joinsText,
  }
  return printBlock(
    statements.map((statement) => {
      const classified = classifyUsecaseStatement(statement)
      if (classified.kind === "simple")
        return printLine(
          source,
          options,
          formatDataBlocks(
            source,
            layoutUsecaseStatement(source, statement, statement.range[1]),
            statement.range,
            {
              kept: rules.kept,
              statement: indentationOf(options, depth),
              tabWidth: options.tabWidth,
              useTabs: options.useTabs,
              diagramStatements: usecaseStatements,
            },
          ),
          depth,
        )
      const boundary = classified.statement
      const end = usecaseBoundaryHeaderEnd(source, boundary)
      const closing = expectToken(
        findTokenEndingBefore(source, boundary.range[1]),
        "the end of a system boundary",
      )
      const block = printStatements(source, options, boundary.body, depth + 1, {
        start: end,
        end: closing.range[0],
        isTopLevel: false,
      })
      return printClosedBlock(
        openingLine(
          printLine(
            source,
            options,
            layoutUsecaseStatement(source, boundary, end),
            depth,
          ),
          block,
          false,
        ),
        block,
        closing.value,
        depth,
        options,
      )
    }),
    source,
    { statements, ...bounds },
    rules,
  )
}
