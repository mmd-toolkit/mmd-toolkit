import type { AstPath, Doc, ParserOptions } from "prettier"
import type {
  AgentflowDiagram,
  AgentflowStatement,
  AgentflowFlowStatement,
  AgentflowGlobalStatement,
  Range,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import {
  type GraphLayouts,
  graphStatementLayout,
  holdsCommentDirectionOnLaterLine,
} from "./graph-kept-lines.ts"
import { printAtoms } from "./atoms.ts"
import { formatDataBlocks, writtenIndentationRule } from "./data-blocks.ts"
import {
  findAgentflowCompleteKeptLines,
  findAgentflowKeptLines,
} from "./agentflow-kept-lines.ts"
import {
  lineEndOf,
  lineStartOf,
  separatorsDecideLineRule,
} from "./kept-lines.ts"
import type { BlockRules } from "./blocks.ts"
import {
  openingLine,
  printBlock,
  printClosedBlock,
  printDiagramBlock,
} from "./blocks.ts"
import {
  agentflowDropsSeparatorsBeforeComments,
  agentflowStatements,
  classifyAgentflowStatement,
  endsWithBlankName,
  needsSpaceAfterName,
  findHeadingNameEnd,
  findSemicolonsIgnoredUpTo,
  findSemicolonsReadFrom,
  findNeededEndAfterSemicolon,
  isDroppedAtTopLevel,
  isEmptyDescriptionBlock,
  layoutStatement,
  layoutContainerHeader,
  statementListsOf,
} from "./agentflow-layout.ts"
import { endsWithSpaceOrTab, includesLineSeparator } from "./gap.ts"
import {
  type TextEdit,
  expectToken,
  isLineBreak,
  keptAsWritten,
} from "./layout.ts"
import {
  layoutGraphHeader as layoutHeader,
  findGraphHeaderEnd as findHeaderEnd,
  findGraphTitleEnd as findTitleEnd,
  findGraphEndKeyword as findEndKeyword,
  findStyleStatementEnd,
} from "./graph-layout.ts"
import { narrowPath } from "./paths.ts"
import {
  indentationOf,
  significantIndentationWidth,
  withSignificantIndentation,
} from "./lines.ts"
import type { Source } from "./source.ts"
import {
  findTokenStartingAt,
  findTriviaBetween,
  isSpaceOrTab,
} from "./source.ts"

/** A flow or global contributes its header to the layout of a joined line. */
export const agentflowLayouts: GraphLayouts<AgentflowStatement> = {
  // The text with the `:` must parse as the printed lines do. A `;` that the
  // line rule would ignore once the line ends after the block separates its
  // statements by a line break, and one that it ignored as written and reads
  // on the split line is left out (docs/agentflow.md, Names and headings).
  editsOnSplitLine: (source, lineStart, from, to, lineEnd) =>
    [
      ...findSemicolonsIgnoredUpTo(source, lineStart, from, to, lineEnd).map(
        (offset): TextEdit => ({
          range: [offset, offset + 1],
          replacement: "\n",
        }),
      ),
      ...findSemicolonsReadFrom(source, lineStart, from, to, lineEnd).map(
        (offset): TextEdit => ({
          range: [offset, offset + 1],
          replacement: "",
        }),
      ),
    ].toSorted((a, b) => a.range[0] - b.range[0]),
  ...graphStatementLayout<AgentflowStatement>(
    findAgentflowKeptLines,
    (source, statement, nested, read) => {
      const classified = classifyAgentflowStatement(statement)
      if (classified.kind === "container") {
        const container = classified.statement
        return layoutContainerHeader(
          source,
          container,
          findContainerHeaderEnd(source, container),
          read,
        )
      }
      const end = findPrintedEnd(source, statement)
      if (
        holdsCommentDirectionOnLaterLine(
          source,
          [statement.range[0], end],
          findAgentflowKeptLines(source).verbatim,
        )
      ) {
        return keptAsWritten(statement.range[0], end)
      }
      return layoutStatement(source, classified.statement, end, nested, read)
    },
  ),
}

/**
 * Prints the body of an agentflow and the nodes below it, to the end of the
 * text.
 *
 * Each statement stands on a line of its own, one level deeper than the
 * header or the `flow` or `global` line that contains it. The `;` that separate
 * statements are dropped; EmptyStatements stay structurally in both flow
 * and global bodies, including after nested end, and drop at the top level
 * (docs/agentflow.md, Semicolons). Comments and directives on their own stand at
 * the level of the statements around them. Runs of empty lines become one,
 * and empty lines at the start and the end of a block are dropped.
 *
 * After a click statement that holds an erased `click`, mermaid.js rejects
 * some lines that these rules would print, and the printer keeps what it needs
 * there: a line of only a directive or of only an empty description block
 * stands at the first column, the whitespace at the end of the statement stays
 * where a statement or the end of a container follows, a line of only a `;`
 * stays at the first column where the statement ends its line without
 * whitespace, and an empty line before the end of a container stays
 * (docs/agentflow.md, Click statements).
 *
 * Within a statement, see `layoutStatement` and `printAtoms`.
 */
export function printAgentflow(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  // Indented direction lines can become accessibility or rejected statements
  // at column one. Use the shared positive step for every body level, including
  // tabWidth zero (diagrams/agentflow.md, Direction and accessibility statements;
  // docs/agentflow.md, Indentation). The diagram boundary adapts Prettier's
  // indent commands to the same step.
  const bodyOptions = {
    ...options,
    tabWidth: significantIndentationWidth(options.tabWidth),
  }
  const node = path.node
  if (node.type === "AgentflowDiagram") {
    return withSignificantIndentation(
      printDiagram(path, bodyOptions, print, source, node),
      options,
    )
  }
  const classified = classifyAgentflowStatement(node)
  if (classified === null)
    throw new Error("prettier-plugin-mmd: an unexpected Agentflow node")
  if (classified.kind === "container")
    return printContainer(
      path,
      bodyOptions,
      print,
      source,
      classified.statement,
      options.tabWidth,
    )
  const statement = classified.statement
  const depth = depthOf(path)
  const layout = formatDataBlocks(
    source,
    agentflowLayouts.layout(source, statement, depth > 1),
    statement.range,
    {
      kept: findAgentflowKeptLines(source),
      statement: indentationOf(bodyOptions, depth),
      tabWidth: options.tabWidth,
      useTabs: options.useTabs,
      diagramStatements: agentflowStatements(source),
    },
  )
  return printAtoms(source, layout, {
    statement: indentationOf(bodyOptions, depth),
    continuation: indentationOf(bodyOptions, depth + 1),
  }).doc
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
  diagram: AgentflowDiagram,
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
    agentflowBlockRules(source, options),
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

/** Whether the node holds statements of its own. */
function holdsStatements(node: MermaidAst): boolean {
  return statementListsOf(node).length > 0
}

/**
 * Prints a container: the `flow` or `global` line, the statements one level deeper,
 * and the `end` line.
 */
function printContainer(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  container: AgentflowFlowStatement | AgentflowGlobalStatement,
  tabWidth: number,
): Doc {
  const depth = depthOf(path)
  const headerEnd = findContainerHeaderEnd(source, container)
  const endKeyword = findEndKeyword(source, container)
  const block = printBlock(
    narrowPath(path, container.type).map(print, "body"),
    source,
    {
      statements: container.body,
      start: headerEnd,
      end: endKeyword.range[0],
      isTopLevel: false,
    },
    {
      ...agentflowBlockRules(source, options),
      // Where only whitespace follows the header on its line, nothing is there
      // to keep, and a kept line of its own would drop the space that the name
      // of the header needs (docs/agentflow.md, Names and headings).
      keepsOpeningLine:
        source.text.slice(headerEnd, lineEndOf(source, headerEnd)).trim() !==
        "",
    },
  )
  const headerDoc = printAtoms(
    source,
    formatDataBlocks(
      source,
      agentflowLayouts.layout(source, container, depth > 1),
      [container.range[0], headerEnd],
      {
        kept: findAgentflowKeptLines(source),
        statement: indentationOf(options, depth),
        tabWidth,
        useTabs: options.useTabs,
        decidesIndentation: true,
        diagramStatements: agentflowStatements(source),
      },
    ),
    {
      statement: indentationOf(options, depth),
      continuation: indentationOf(options, depth + 1),
    },
  ).doc
  const header = openingLine(
    headerDoc,
    block,
    endsWithSpaceOrTab(source.text.slice(container.range[0], headerEnd)) ||
      endsWithBlankName(source, container),
  )
  return printClosedBlock(header, block, endKeyword.value, depth, options)
}

/**
 * The block rules of an agentflow (see `BlockRules`): a container holds
 * statements, and a `;` of its own is dropped at the top level, where the
 * Db does not list it.
 */
function agentflowBlockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
): BlockRules<AgentflowStatement> {
  return {
    kept: findAgentflowKeptLines(source),
    editsBefore: agentflowLayouts.editsBefore,
    printedEnd: (statement) => findPrintedEnd(source, statement),
    endsWithPrintedSpace: (statement) => endsWithBlankName(source, statement),
    needsSpaceBeforeSemicolon: (statement) =>
      needsSpaceAfterName(source, statement),
    holdsStatements,
    writtenIndentationOf: writtenIndentationRule(
      source,
      options.useTabs,
      agentflowStatements(source),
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
    // The statements before a `flow` or a `global` on a verbatim line stay as
    // written where spacing them would change which `;` the line rule ignores
    // (docs/agentflow.md, Kept lines).
    writtenBeforeBlock: (from, to) =>
      findAgentflowCompleteKeptLines(source).verbatim.has(
        lineStartOf(source, from),
      ) && agentflowLayouts.spacingChangesIgnored(source, from, to),
    neededEndAfterSemicolon: (statement) =>
      findNeededEndAfterSemicolon(source, statement),
    // A statement printed as written can start on a line that is split, whose
    // `;` mermaid.js then reads (docs/agentflow.md, Names and headings).
    writtenReplacements: (statement, stretchStart) =>
      findSemicolonsReadFrom(
        source,
        stretchStart,
        Math.max(stretchStart, statement.range[0]),
        findPrintedEnd(source, statement),
      ).map((offset) => ({ range: [offset, offset + 1], text: "" })),
    keepsWhitespaceLineAfterComment: false,
    // A real comment after a separator needs no retained semicolon, unlike
    // flowchart's percent-as-vertex text (docs/agentflow.md, Comments).
    dropsSeparatorsBeforeComments: agentflowDropsSeparatorsBeforeComments,
    keepsDirectiveLinesUnindented: false,
    rejectsLineRightAfter: holdsErasedClick,
    removedBeforeLines: isEmptyDescriptionBlock,
  }
}

/**
 * Whether a click statement holds an erased `click`: mermaid.js rejects the
 * text if the line right after it holds a statement, the `end` of a container,
 * or whitespace only, unless one whitespace character, or one whitespace
 * character and a `;`, ends the statement on its line. It removes a directive
 * and a closed empty description block before it reads the lines, so a line of
 * only a directive or of only such a block that stands indented right after it
 * would be a line of whitespace only (docs/agentflow.md, Click statements).
 */
function holdsErasedClick(statement: AgentflowStatement): boolean {
  switch (statement.type) {
    case "AgentflowClickUrlStatement":
      return [...statement.textBeforeUrl, ...statement.textBeforeTooltip].some(
        (text) => text.kind === "click",
      )
    case "AgentflowClickCallbackStatement":
      return statement.textBeforeTooltip.some((text) => text.kind === "click")
    default:
      return false
  }
}

/**
 * Reuse flowchart's null-style end rule: required whitespace can lie outside
 * the AST range (docs/agentflow.md, Trailing whitespace).
 */
function findPrintedEnd(source: Source, statement: AgentflowStatement): number {
  switch (statement.type) {
    case "AgentflowConnectorStatement":
      return statement.title === null && statement.data.length === 0
        ? findHeadingNameEnd(source, statement.name, false)
        : statement.range[1]
    case "AgentflowStyleStatement":
    case "AgentflowClassDefStatement":
    case "AgentflowLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement": {
      return findStyleStatementEnd(source, statement)
    }
    case "AgentflowAccDescrBlockStatement":
      return statement.closed
        ? statement.range[1]
        : findOpenDescriptionEnd(source, statement.range)
    default:
      return statement.range[1]
  }
}

/**
 * Where the printed text of a description block that no `}` closes ends: its
 * range runs to the end of the text, but the spaces, the line ends, the
 * comments, and the directives there are no part of the statement's layout, so the block around
 * the statement prints them, as after such a block of a flowchart.
 */
function findOpenDescriptionEnd(source: Source, range: Range): number {
  const triviaByEnd = new Map(
    findTriviaBetween(source, ...range).map((item) => [item.range[1], item]),
  )
  let end = range[1]
  for (;;) {
    while (
      isSpaceOrTab(source.text[end - 1]) ||
      isLineBreak(source.text[end - 1])
    )
      end--
    const item = triviaByEnd.get(end)
    if (item === undefined) return end
    end = item.range[0]
  }
}

/**
 * A global or unnamed flow has only its keyword; otherwise the last written
 * data block, title closer, or complete Name ends the heading. Unlike
 * flowchart, end/global never take LF (diagrams/agentflow.md, Shared units;
 * docs/agentflow.md, Containers and Names and headings).
 */
function findContainerHeaderEnd(
  source: Source,
  container: AgentflowFlowStatement | AgentflowGlobalStatement,
): number {
  if (
    container.type === "AgentflowGlobalStatement" ||
    container.name === null
  ) {
    return expectToken(
      findTokenStartingAt(source, container.range[0]),
      "the container keyword",
    ).range[1]
  }
  const lastData = container.data.at(-1)
  if (lastData !== undefined) return lastData.range[1]
  if (container.title !== null) return findTitleEnd(source, container.title)
  // Agentflow end/global take ASCII spaces and tabs only, never LF. Names
  // with erased click/empty parts keep their entire span and continuation
  // columns (diagrams/agentflow.md, Names; docs/agentflow.md, Names and headings).
  return findHeadingNameEnd(
    source,
    container.name,
    container.type === "AgentflowFlowStatement",
  )
}

/**
 * The level of the lines of the statement at `path`: 1 at the top level, one
 * more inside each container. Membership follows the AST; direction priority
 * still requires a positive body step (docs/agentflow.md, Indentation).
 */
function depthOf(path: AstPath<MermaidAst>): number {
  return (
    1 +
    path.ancestors.filter(
      (ancestor) => classifyAgentflowStatement(ancestor)?.kind === "container",
    ).length
  )
}
