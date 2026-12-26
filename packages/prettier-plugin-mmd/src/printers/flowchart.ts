import type { AstPath, Doc, ParserOptions } from "prettier"
import type {
  FlowchartDiagram,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  Node,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { type GraphLayouts, graphStatementLayout } from "./graph-kept-lines.ts"
import { printAtoms } from "./atoms.ts"
import type { DiagramStatements, StatementListsOf } from "./data-blocks.ts"
import { formatDataBlocks, writtenIndentationRule } from "./data-blocks.ts"
import { keepsStyleTerminator, separatorsDecideLineRule } from "./kept-lines.ts"
import type { BlockRules } from "./blocks.ts"
import {
  openingLine,
  printBlock,
  printClosedBlock,
  printDiagramBlock,
} from "./blocks.ts"
import {
  findFlowchartKeptLines,
  findPrintedEnd,
  findSubgraphHeaderEnd,
  flowchartStretchRules,
  keepsSubgraphOpeningLine,
} from "./flowchart-kept-lines.ts"
import { layoutStatement, layoutSubgraphHeader } from "./flowchart-layout.ts"
import { endsWithSpaceOrTab, includesLineSeparator } from "./gap.ts"
import {
  layoutGraphHeader as layoutHeader,
  findGraphHeaderEnd as findHeaderEnd,
  findGraphEndKeyword as findEndKeyword,
} from "./graph-layout.ts"
import { narrowPath } from "./paths.ts"
import {
  indentationOf,
  significantIndentationWidth,
  withSignificantIndentation,
} from "./lines.ts"
import type { Source } from "./source.ts"

/** A subgraph contributes its header to the layout of a joined line. */
export const flowchartLayouts: GraphLayouts<FlowchartStatement> =
  graphStatementLayout<FlowchartStatement>(
    findFlowchartKeptLines,
    (source, statement, nested) =>
      statement.type === "FlowchartSubgraphStatement"
        ? layoutSubgraphHeader(
            source,
            statement,
            findSubgraphHeaderEnd(source, statement),
          )
        : layoutStatement(
            source,
            statement,
            findPrintedEnd(source, statement),
            nested,
          ),
  )

/**
 * Prints the body of a flowchart and the nodes below it, to the end of the
 * text.
 *
 * Each statement stands on a line of its own, one level deeper than the
 * header or the `subgraph` line that contains it. The `;` that separate
 * statements are dropped; a `;` that is a statement of its own is dropped
 * at the top level and kept, on a line of its own, inside a subgraph, where
 * the Db lists it. Comments and directives on lines of their own stand at
 * the level of the statements around them. Runs of empty lines become one,
 * and empty lines at the start and the end of a block are dropped.
 *
 * Within a statement, see `layoutStatement` and `printAtoms`.
 */
export function printFlowchart(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  // An indented direction statement can become accessibility text or rejected
  // syntax at column one. Use the shared positive step for the whole body,
  // including tabWidth zero (diagrams/flowchart.md, The statement context;
  // docs/flowchart.md, Indentation).
  const bodyOptions = {
    ...options,
    tabWidth: significantIndentationWidth(options.tabWidth),
  }
  const node = path.node
  switch (node.type) {
    case "FlowchartDiagram":
      return withSignificantIndentation(
        printDiagram(path, bodyOptions, print, source, node),
        options,
      )
    case "FlowchartSubgraphStatement":
      return printSubgraph(path, bodyOptions, print, source, node)
    default: {
      const statement = node as Exclude<
        FlowchartStatement,
        FlowchartSubgraphStatement
      >
      const depth = depthOf(path)
      const layout = formatDataBlocks(
        source,
        flowchartLayouts.layout(source, statement, depth > 1),
        statement.range,
        {
          kept: findFlowchartKeptLines(source),
          statement: indentationOf(bodyOptions, depth),
          tabWidth: options.tabWidth,
          useTabs: options.useTabs,
          diagramStatements: flowchartStatements(source),
        },
      )
      return printAtoms(source, layout, {
        statement: indentationOf(bodyOptions, depth),
        continuation: indentationOf(bodyOptions, depth + 1),
      }).doc
    }
  }
}

/**
 * Prints the header and the statements of the diagram, and the end of the
 * text. The statements run to the end of the text, so comments and
 * directives after the last one stand at its level.
 */
function printDiagram(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  diagram: FlowchartDiagram,
): Doc {
  const headerEnd = findHeaderEnd(source, diagram)
  const block = printBlock(
    narrowPath(path, diagram.type).map(print, "body"),
    source,
    {
      statements: diagram.body,
      start: headerEnd,
      end: source.text.length,
      isTopLevel: true,
    },
    flowchartBlockRules(source, options),
  )
  const header = openingLine(
    printAtoms(source, layoutHeader(source, diagram, headerEnd), {
      statement: "",
      continuation: indentationOf(options, 1),
    }).doc,
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}

/**
 * Prints a subgraph: the `subgraph` line, the statements one level deeper,
 * and the `end` line.
 */
function printSubgraph(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): Doc {
  const depth = depthOf(path)
  const headerEnd = findSubgraphHeaderEnd(source, subgraph)
  const endKeyword = findEndKeyword(source, subgraph)
  const block = printBlock(
    narrowPath(path, subgraph.type).map(print, "body"),
    source,
    {
      statements: subgraph.body,
      start: headerEnd,
      end: endKeyword.range[0],
      isTopLevel: false,
    },
    {
      ...flowchartBlockRules(source, options),
      openingStatement: subgraph,
      keepsOpeningLine: keepsSubgraphOpeningLine(source, subgraph),
    },
  )
  const headerDoc = printAtoms(
    source,
    flowchartLayouts.layout(source, subgraph, depth > 1),
    {
      statement: indentationOf(options, depth),
      continuation: indentationOf(options, depth + 1),
    },
  ).doc
  const header = openingLine(
    headerDoc,
    block,
    endsWithSpaceOrTab(source.text.slice(subgraph.range[0], headerEnd)),
  )
  return printClosedBlock(header, block, endKeyword.value, depth, options)
}

/** The lists of statements that the node holds, the diagram included. */
function statementListsOf(node: MermaidAst): ReturnType<StatementListsOf> {
  return node.type === "FlowchartDiagram" ||
    node.type === "FlowchartSubgraphStatement"
    ? [{ head: node.range[0], statements: node.body }]
    : []
}

/**
 * Whether a statement of the diagram is dropped: a `;` of its own, where the
 * Db does not list it, unless a style terminator on a later line still ends
 * the style before a removed comment (docs/flowchart.md, Semicolons).
 */
function isDroppedAtTopLevel(source: Source, statement: Node): boolean {
  return (
    statement.type === "FlowchartEmptyStatement" &&
    !keepsStyleTerminator(source, statement.range[0])
  )
}

/** The statements of a flowchart (see `DiagramStatements`). */
function flowchartStatements(source: Source): DiagramStatements {
  return {
    listsOf: statementListsOf,
    isDroppedAtTopLevel: (statement) => isDroppedAtTopLevel(source, statement),
  }
}

/**
 * The block rules of a flowchart (see `BlockRules`): a subgraph holds
 * statements, and a `;` of its own is dropped at the top level, where the
 * Db does not list it.
 */
function flowchartBlockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
): BlockRules<FlowchartStatement> {
  const kept = findFlowchartKeptLines(source)
  return {
    kept: flowchartLayouts.blockKeptLines(source),
    editsBefore: flowchartLayouts.editsBefore,
    lineEndStatementOf: (statement) => statement,
    ...flowchartStretchRules(source, kept.headerBlocks),
    writtenIndentationOf: writtenIndentationRule(
      source,
      options.useTabs,
      flowchartStatements(source),
    ),
    isDroppedAtTopLevel: (statement) => isDroppedAtTopLevel(source, statement),
    dropsTrailingLineSeparators: true,
    // Use the same rule as for gaps within a statement (docs/flowchart.md,
    // Semicolons).
    keptInlineGapEnd: (start, end) =>
      includesLineSeparator(source.text.slice(start, end)) &&
      separatorsDecideLineRule(source, start)
        ? end
        : start,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
  }
}

/**
 * The level of the lines of the statement at `path`: 1 at the top level, one
 * more inside each subgraph.
 */
function depthOf(path: AstPath<MermaidAst>): number {
  return (
    1 +
    path.ancestors.filter(
      (ancestor) => ancestor.type === "FlowchartSubgraphStatement",
    ).length
  )
}
