import type { AstPath, Doc, ParserOptions } from "prettier"
import type {
  RequirementAccDescrBlockStatement,
  RequirementDiagram,
  RequirementStatement,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { AtomLayout } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import type { BlockRules } from "./blocks.ts"
import {
  openingLine,
  printBlock,
  printClosedBlock,
  printDiagramBlock,
} from "./blocks.ts"
import {
  expectToken,
  layoutKeywordHeader,
  findEndOfTitleLine,
} from "./layout.ts"
import { narrowPath } from "./paths.ts"
import { indentationOf } from "./lines.ts"
import {
  findRequirementKeptLines,
  isDirectionBroughtToTheColon,
  requirementStretchRules,
} from "./requirement-kept-lines.ts"
import { keepsLineTerminator } from "./accessibility-form.ts"
import {
  holdsLineTerminator,
  printsBlockAtFirstColumn,
  withDirectionBreaks,
} from "./kept-lines.ts"
import type {
  RequirementBlockStatement,
  RequirementBodyItem,
} from "./requirement-layout.ts"
import {
  classifyRequirementStatement,
  findBlockBraces,
  layoutBlockOpening,
  layoutBodyItem,
  layoutRequirementStatement,
} from "./requirement-layout.ts"
import type { Source } from "./source.ts"
import {
  findTokensBetween,
  findTokenStartingAt,
  findTriviaBetween,
} from "./source.ts"

/** The level of the lines of the statements, one deeper than the header. */
const statementDepth = 1

/** The level of the lines of the fields of a body, one deeper than their statement. */
const itemDepth = statementDepth + 1

/**
 * Prints the body of a requirement diagram and the nodes below it, to the end
 * of the text (docs/requirement.md).
 *
 * Each statement stands on a line of its own, one level deeper than the
 * header. The fields of a requirement or an element stand one level deeper
 * than the line of the statement, one on each line, and the `}` that closes
 * the body stands on a line of its own, at the level of that line. The rest
 * is as in an ER diagram: comments and directives on lines of their own stand
 * at the level of the statements around them, runs of empty lines become one,
 * and empty lines at the start and the end of a block are dropped, except
 * where mermaid.js would read a title without one (see `printBlock`).
 */
export function printRequirement(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const node = path.node
  if (node.type === "RequirementDiagram") {
    return printDiagram(path, options, print, source, node)
  }
  if (isBodyItem(node)) {
    return printLine(source, options, layoutBodyItem(source, node), itemDepth)
  }
  const classified = classifyRequirementStatement(node)
  if (classified === null) {
    throw new Error(
      `prettier-plugin-mmd: ${node.type} is no node of a requirement diagram that is printed`,
    )
  }
  switch (classified.kind) {
    case "block":
      return printBody(path, options, print, source, classified.statement)
    case "simple":
      return printLine(
        source,
        options,
        withDirectionBreaks(
          source,
          classified.statement,
          layoutRequirementStatement(
            source,
            classified.statement,
            node.range[1],
          ),
        ),
        statementDepth,
      )
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown kind of statement ${JSON.stringify(classified satisfies never)}`,
      )
  }
}

/** Whether a node is an item of the body of a requirement or an element. */
function isBodyItem(node: MermaidAst): node is RequirementBodyItem {
  switch (node.type) {
    case "RequirementValueField":
    case "RequirementRiskField":
    case "RequirementVerifyMethodField":
    case "RequirementElementField":
    case "RequirementIgnoredText":
      return true
    default:
      return false
  }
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

/** Prints the header and the statements of the diagram, and the end of the text. */
function printDiagram(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  diagram: RequirementDiagram,
): Doc {
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const block = printBlock<RequirementStatement>(
    narrowPath(path, diagram.type).map(print, "body"),
    source,
    {
      statements: diagram.body,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    statementBlockRules(source, options),
  )
  const header = openingLine(
    printLine(source, options, layoutKeywordHeader(source, keyword), 0),
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}

/**
 * Prints a requirement or an element: the line with its keyword, name,
 * classes, and `{`, its fields one level deeper, one on each line, and the
 * `}` (docs/requirement.md, Bodies). A body without items is the `{` and
 * the `}` on two lines: mermaid.js needs the line break after the `{`.
 */
function printBody(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  statement: RequirementBlockStatement,
): Doc {
  const { opening, closing } = findBlockBraces(source, statement)
  const block = printBlock<RequirementBodyItem>(
    narrowPath(path, statement.type).map(print, "body"),
    source,
    {
      statements: statement.body,
      start: opening.range[1],
      end: closing.range[0],
      isTopLevel: false,
    },
    bodyBlockRules(source, options),
  )
  const header = openingLine(
    printLine(
      source,
      options,
      layoutBlockOpening(source, statement, opening),
      statementDepth,
    ),
    block,
    false,
  )
  return printClosedBlock(header, block, closing.value, statementDepth, options)
}

/** Whether a statement is an `accDescr` block without a text. */
function isEmptyBlock(statement: RequirementStatement): boolean {
  return (
    statement.type === "RequirementAccDescrBlockStatement" &&
    statement.value === null
  )
}

/**
 * Whether the printed `accDescr` block holds a line terminator that mermaid.js
 * reads. One inside a directive is none, nor is one that the printer drops, as
 * between the braces of an empty block.
 */
function runsOverLines(
  source: Source,
  statement: RequirementAccDescrBlockStatement,
): boolean {
  if (
    isEmptyBlock(statement) &&
    findTriviaBetween(source, ...statement.range).length === 0
  )
    return false
  const tokens = findTokensBetween(source, ...statement.range)
  return tokens.some(
    (token, index) =>
      (token.type === "RawText" && holdsLineTerminator(token.value)) ||
      (index > 0 &&
        keepsLineTerminator(
          source,
          tokens[index - 1].range[1],
          token.range[0],
        )),
  )
}

/**
 * The block rules of the statements of a requirement diagram (see
 * `BlockRules`): a requirement and an element hold a body of their own, and
 * no statement is dropped. A diagram comment takes the rest of its line and
 * no line break, so no line of only whitespace is kept after one
 * (docs/requirement.md, Comments).
 */
function statementBlockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
): BlockRules<RequirementStatement> {
  return {
    indentationAfterTitle: indentationOf(options, statementDepth),
    kept: findRequirementKeptLines(source),
    ...requirementStretchRules,
    lineEndStatementOf: (statement) => statement,
    // No direction line takes an `accDescr` block at the first column, where the
    // lexer tries `accDescr {` first (specification, requirement.md, the rules
    // of the statement context), or one that runs over lines, and one that takes
    // only blocks without a text changes nothing.
    spacesBeforeDirectionLine(before, statement) {
      const last = before.at(-1)
      return (
        last?.type === "RequirementAccDescrBlockStatement" &&
        statement.type === "RequirementDirectionStatement" &&
        (runsOverLines(source, last) ||
          printsBlockAtFirstColumn(source, last.range[0], false) ||
          before.every(isEmptyBlock))
      )
    },
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    readsDirectiveLineWhitespaceAfter: (statement) =>
      readsWhitespaceAfterTitleName(source, statement),
    keptIndentationOf: (statement) =>
      isDirectionBroughtToTheColon(source, statement) ? "" : undefined,
    writtenIndentationOf: (statement) =>
      isDirectionBroughtToTheColon(source, statement) ? "" : undefined,
  }
}

/** The block rules of the items of a body: each ends at its last token, and none holds others or is dropped. */
function bodyBlockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
): BlockRules<RequirementBodyItem> {
  return {
    indentationAfterTitle: indentationOf(options, itemDepth),
    kept: findRequirementKeptLines(source),
    printedEnd: (item) => item.range[1],
    lineEndStatementOf: (item) => item,
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    readsDirectiveLineWhitespaceAfter: (item) =>
      readsWhitespaceAfterTitleName(source, item),
  }
}

/**
 * Whether the statement or field ends its line with the unquoted name or value
 * `title`. The lexer reads `title`, one whitespace character, a line feed
 * included, and more characters on the next line as a title, which the grammar
 * rejects, so the directive lines after it stand at the first column where the
 * printed lines let mermaid.js read them so (docs/requirement.md, Directives).
 * The names of a `class`, `classDef`, or `style` statement are read in another
 * context.
 */
function readsWhitespaceAfterTitleName(
  source: Source,
  statement: RequirementStatement | RequirementBodyItem,
): boolean {
  const last = findClosingName(statement)
  if (last === undefined) return false
  const text =
    last.type === "RequirementIdentifier"
      ? last.name
      : last.type === "RequirementLiteral"
        ? last.value
        : ""
  return findEndOfTitleLine(source, text, last.range[1]) !== undefined
}

/** The name or value that the statement context reads at the end of the statement or field. */
function findClosingName(
  statement: RequirementStatement | RequirementBodyItem,
) {
  switch (statement.type) {
    case "RequirementRelationshipStatement":
      return statement.right
    case "RequirementClassShorthandStatement":
      return statement.cssClasses.at(-1)
    case "RequirementValueField":
    case "RequirementElementField":
      return statement.value
    default:
      return undefined
  }
}
