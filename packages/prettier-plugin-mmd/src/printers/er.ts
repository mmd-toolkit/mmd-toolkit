import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type {
  ErAttribute,
  ErDiagram,
  ErEntityStatement,
  ErIgnoredText,
  ErStatement,
  ErSubgraphStatement,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { printedToken } from "./spelling.ts"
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
  erStatementLines,
  findErClassNameGaps,
  findErKeptLines,
  isDirectionBroughtToTheColon,
  isNameWhitespace,
  followsSplitKeyword,
} from "./er-kept-lines.ts"
import {
  classifyErStatement,
  findAttributeBraces,
  endBeforeTriviaAfterSeparators,
  findDroppedSeparator,
  findEmptyBlockClosingGap,
  findSubgraphHeaderEnd,
  hasAttributeBlock,
  isBlockAfterJoinedLine,
  keepsEmptyBlockLines,
  isEmptyAttributeBlock,
  touchesKeywordWithDash,
  layoutAttribute,
  layoutBlockOpening,
  opensJoinedLine,
  layoutErStatement,
  layoutSubgraphOpening,
} from "./er-layout.ts"
import { expectToken, layoutKeywordHeader, toAsciiLowerCase } from "./layout.ts"
import {
  findCommentAfter,
  isDroppedSemicolon,
  isFirstOnItsLine,
  joinsIntoUnreadDirectionLine,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import { indentationOf, printAsWritten } from "./lines.ts"
import { narrowPath } from "./paths.ts"
import type { Source } from "./source.ts"
import {
  findTokenEndingBefore,
  findTokenStartingAt,
  findTriviaAt,
  findTriviaBetween,
  isSpaceOrTab,
  isLineSeparator,
  isWhitespace,
  skipRemoved,
} from "./source.ts"

const { literalline } = builders

/**
 * Prints the body of an ER diagram and the nodes below it, to the end of the
 * text (docs/er.md).
 *
 * Each statement stands on a line of its own, one level deeper than the
 * header or the line that opens its subgraph. The attributes of an entity
 * stand one level deeper than the line of the entity, one on each line, and
 * the `}` that closes the block, like the `end` that closes a subgraph,
 * stands on a line of its own, at the level of the line that opens it. The
 * rest is as in a class diagram: comments and directives on lines of their
 * own stand at the level of the statements around them, runs of empty lines
 * become one, and empty lines at the start and the end of a block are dropped
 * (see `printBlock`).
 */
export function printEr(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const node = path.node
  switch (node.type) {
    case "ErDiagram":
      return printDiagram(path, options, print, source, node)
    case "ErAttribute":
      return printLine(
        source,
        options,
        layoutAttribute(source, node),
        depthOf(path) + 1,
      )
    case "ErIgnoredText":
      // An item of an attribute block that mermaid.js does not read, kept as
      // written (docs/er.md, Attribute blocks).
      return printAsWritten(source, node.range[0], node.range[1])
    default:
      break
  }
  const classified = classifyErStatement(node)
  if (classified === null) {
    throw new Error(
      `prettier-plugin-mmd: ${node.type} is no node of an ER diagram that is printed`,
    )
  }
  const depth = depthOf(path)
  switch (classified.kind) {
    case "subgraph":
      return printSubgraph(
        path,
        options,
        print,
        source,
        classified.statement,
        depth,
      )
    case "entity":
      if (keepsEmptyBlockLines(source, classified.statement)) {
        return printEmptyBlockOverLines(
          options,
          source,
          classified.statement,
          depth,
        )
      }
      if (hasAttributeBlock(source, classified.statement)) {
        return printAttributeBlock(
          path,
          options,
          print,
          source,
          classified.statement,
          depth,
        )
      }
      break
    case "simple":
      break
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown kind of statement ${JSON.stringify(classified satisfies never)}`,
      )
  }
  return printLine(
    source,
    options,
    layoutErStatement(source, classified.statement, node.range[1], depth > 1),
    depth,
  )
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
 * Prints the header and the statements of the diagram, and the end of the
 * text.
 */
function printDiagram(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  diagram: ErDiagram,
): Doc {
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const block = printBlock(
    narrowPath(path, diagram.type).map(print, "body"),
    source,
    {
      statements: diagram.body,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    statementBlockRules(source, indentationOf(options, 1)),
  )
  const header = openingLine(
    printLine(source, options, layoutKeywordHeader(source, keyword), 0),
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}

/**
 * Prints a subgraph: its keyword, name, and title, its statements one level
 * deeper, and its `end` (docs/er.md, Subgraphs).
 */
function printSubgraph(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  statement: ErSubgraphStatement,
  depth: number,
): Doc {
  const headerEnd = findSubgraphHeaderEnd(source, statement)
  const closing = findSubgraphEnd(source, statement)
  const block = printBlock<ErStatement>(
    narrowPath(path, statement.type).map(print, "body"),
    source,
    {
      statements: statement.body,
      start: headerEnd,
      end: closing.range[0],
      isTopLevel: false,
    },
    statementBlockRules(source, indentationOf(options, depth + 1)),
  )
  const header = openingLine(
    printLine(
      source,
      options,
      layoutSubgraphOpening(source, statement, headerEnd),
      depth,
    ),
    block,
    false,
  )
  return printClosedBlock(
    header,
    block,
    [
      printedToken(source, closing),
      printAfterErEnd(
        source,
        closing.range[1],
        printedErEnd(source, statement),
      ),
    ],
    depth,
    options,
  )
}

/**
 * The text after the `end` of a subgraph up to `end` (see `printedErEnd`), as
 * written, without a `;` that the printer drops: the line rule ignores it on
 * the line as written only, and the line that the `end` goes to need not be one
 * that the rule reads so (docs/er.md, Statements one per line). The whitespace on both sides of it stays.
 */
function printAfterErEnd(source: Source, from: number, end: number): Doc {
  for (let at = from; at < end; at++) {
    if (source.ignoredSemicolons.has(at) && isDroppedSemicolon(source, at)) {
      return [
        printAsWritten(source, from, at),
        printAsWritten(source, at + 1, end),
      ]
    }
  }
  return printAsWritten(source, from, end)
}

/**
 * The end of the printed statement, including the whitespace characters that
 * are no space or tab (`isNameWhitespace`: a U+2028, a U+2029, a U+00A0, and
 * the others) after the `end` of a subgraph, through the last of them before a
 * comment or a directive, or no extension where another statement follows on
 * the line. The block consumes exactly what the closing prints, so a following
 * written gap cannot print them again. `end` followed by a U+2028 is the
 * keyword to the pinned lexer, and one name to a version that counts
 * (docs/er.md, Line separators). A `classDef` or `style` statement ends right
 * before the comment or the directive that follows it on its line, where the
 * gap between them holds a U+2028 or a U+2029 (see
 * `endBeforeTriviaAfterSeparators`), and at the end of its last style where a
 * comment line stands between that and a `;` that is dropped: the block then
 * prints the comment lines as between two statements (docs/er.md, Semicolons
 * at the end of a style statement).
 */
function printedErEnd(source: Source, statement: ErStatement): number {
  const from = statement.range[1]
  if (
    statement.type === "ErStyleStatement" ||
    statement.type === "ErClassDefStatement"
  ) {
    const last = statement.styles.at(-1)
    // A line that is printed as written keeps the character, so the statement
    // does not end before it (docs/er.md, Semicolons at the end of a style
    // statement).
    const kept = findErKeptLines(source)
    const line = lineStartOf(source, statement.range[0])
    const separator =
      last === undefined || kept.joined.has(line) || kept.verbatim.has(line)
        ? -1
        : findDroppedSeparator(source, last, from)
    if (separator >= 0 && findCommentAfter(source, separator) !== undefined)
      return separator
    const semicolon = findTokenEndingBefore(source, from)
    if (
      last !== undefined &&
      semicolon?.value === ";" &&
      isDroppedSemicolon(source, semicolon.range[0]) &&
      findTriviaBetween(source, last.range[1], semicolon.range[0]).some(
        (item) => item.type === "Comment",
      )
    )
      return last.range[1]
    return endBeforeTriviaAfterSeparators(source, statement)
  }
  if (statement.type !== "ErSubgraphStatement") return from
  const lineEnd = lineEndOf(source, from)
  let end = from
  for (let position = from; position < lineEnd; position++) {
    position = skipRemoved(source, position)
    if (
      position >= lineEnd ||
      findTriviaAt(source, position)?.type === "Comment"
    )
      break
    const character = source.text.charAt(position)
    if (!isWhitespace(character)) return from
    if (isNameWhitespace(character)) end = position + 1
  }
  return end
}

/**
 * Prints an entity statement with its attribute block: the line of the
 * entity with its `{`, the attributes one level deeper, one on each line, and
 * the `}` (docs/er.md, Attribute blocks). An empty block over several lines,
 * which `hasAttributeBlock` takes for a block, is printed as `{}` after the
 * line up to the `{`, whatever stands between the braces, as every empty block
 * is, also where its line stays as written, unless its lines stay over several
 * lines (`keepsEmptyBlockLines`, which `printEr` asks first; docs/er.md,
 * Attribute blocks and Multi-line statements).
 */
function printAttributeBlock(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
  statement: ErEntityStatement,
  depth: number,
): Doc {
  const { opening, closing } = findAttributeBraces(source, statement)
  const opened = printLine(
    source,
    options,
    layoutBlockOpening(source, statement, opening),
    depth,
  )
  if (isEmptyAttributeBlock(source, statement)) {
    return [opened, closing.value]
  }
  const block = printBlock<ErAttribute | ErIgnoredText>(
    narrowPath(path, statement.type).map(print, "attributes"),
    source,
    {
      statements: statement.attributes ?? [],
      start: opening.range[1],
      end: closing.range[0],
      isTopLevel: false,
    },
    attributeBlockRules(source, statement),
  )
  // An attribute on the line of its `{` stands after one space, as Prettier
  // prints the inside of braces on one line, also where the source has none,
  // directly or after directives, unless a joining region keeps that line
  // (docs/er.md, Attribute blocks). Whitespace after the directives gives the
  // space by itself, but a U+2028 or a U+2029 there stays where it stands and
  // gives none before the directives.
  let content = opening.range[1]
  while (skipRemoved(source, content) > content)
    content = skipRemoved(source, content)
  let contentEnd = content
  while (
    contentEnd < closing.range[0] &&
    isWhitespace(source.text.charAt(contentEnd))
  )
    contentEnd++
  const run = source.text.slice(content, contentEnd)
  const separatesAfterDirectives =
    content > opening.range[1] &&
    !run.includes("\n") &&
    [...run].some(isLineSeparator)
  const touchesBrace =
    block.continuesOpeningLine &&
    (!isWhitespace(source.text.charAt(content)) || separatesAfterDirectives) &&
    !opensJoinedLine(source, statement, opening)
  return printClosedBlock(
    openingLine(touchesBrace ? [opened, " "] : opened, block, false),
    block,
    closing.value,
    depth,
    options,
  )
}

/**
 * Prints an entity statement whose empty attribute block stays over several
 * lines (see `keepsEmptyBlockLines`): spaces, tabs, and line feeds between the
 * braces become one line break before the `}` at the indentation of the entity.
 * Otherwise it stays as written, except that the `}` stands at that indentation
 * where only spaces and tabs precede it on its line (docs/er.md, Attribute
 * blocks).
 */
function printEmptyBlockOverLines(
  options: ParserOptions<MermaidAst>,
  source: Source,
  statement: ErEntityStatement,
  depth: number,
): Doc {
  const gap = findEmptyBlockClosingGap(source, statement)
  if (gap === null) {
    return printAsWritten(source, statement.range[0], statement.range[1])
  }
  const { closing } = findAttributeBraces(source, statement)
  return [
    printAsWritten(source, statement.range[0], gap.range[0]),
    gap.startsWithLineBreak ? literalline : "",
    indentationOf(options, depth),
    closing.value,
  ]
}

/** The `end` that closes a subgraph: its last token. */
function findSubgraphEnd(
  source: Source,
  statement: ErSubgraphStatement,
): Token {
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `end` of a subgraph",
  )
  if (toAsciiLowerCase(closing.value) !== "end") {
    throw new Error(
      `prettier-plugin-mmd: expected the \`end\` of a subgraph, found ${JSON.stringify(closing.value)} at offset ${closing.range[0]}`,
    )
  }
  return closing
}

/**
 * Whether a statement is an entity whose attribute block lies outside the line
 * that a joining region joins, and that stands after another statement on that
 * line: the line up to it is printed as written, and it is printed after the
 * gap before it as written, with its block as any entity does (see
 * `isBlockAfterJoinedLine`).
 */
function startsBlockAfterJoinedLine(
  source: Source,
  statement: ErStatement,
): boolean {
  return (
    statement.type === "ErEntityStatement" &&
    isBlockAfterJoinedLine(source, statement) &&
    !isFirstOnItsLine(source, statement.range[0])
  )
}

/**
 * The block rules of the statements of an ER diagram and of a subgraph (see
 * `BlockRules`): a subgraph and an entity statement with an attribute block
 * hold lines of their own, and no statement is dropped. A comment line is
 * the only comment of the diagram, and it takes no line break after it, so
 * no line of only whitespace is kept after one (docs/er.md, Comments). Where
 * a stretch is printed as written, an empty attribute block uses the same
 * closing gap as where the statement is printed on its own, with the `}` at
 * `indentation`, the indentation of the statements of the block. Inside a
 * subgraph that stays as written, its body's lines keep their written
 * indentation, including the `}` of each empty block (docs/er.md, Attribute
 * blocks).
 */
function statementBlockRules(
  source: Source,
  indentation: string,
): BlockRules<ErStatement> {
  return {
    ...erStatementLines(source),
    printedEnd: (statement) => printedErEnd(source, statement),
    writtenReplacements: (statement) => {
      if (statement.type === "ErSubgraphStatement") {
        return subgraphEmptyBlockReplacements(source, statement)
      }
      if (statement.type !== "ErEntityStatement") return []
      const replacement = emptyBlockReplacement(source, statement, indentation)
      return replacement === null ? [] : [replacement]
    },
    writtenGapBefore: (statement) =>
      touchesKeywordWithDash(source, statement.range[0]) ||
      followsSplitKeyword(source, statement.range[0]) ||
      findErClassNameGaps(source).has(statement.range[0]) ||
      startsBlockAfterJoinedLine(source, statement),
    endsStretchBefore: (statement) =>
      startsBlockAfterJoinedLine(source, statement),
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    keptIndentationOf: (statement) =>
      isDirectionBroughtToTheColon(source, statement) ? "" : undefined,
    writtenIndentationOf: (statement) =>
      isDirectionBroughtToTheColon(source, statement) ? "" : undefined,
  }
}

/**
 * The closing gap of an empty block at the indentation of its entity, whether
 * the kept stretch covers the entity or a subgraph that holds it (docs/er.md,
 * Attribute blocks).
 */
function emptyBlockReplacement(
  source: Source,
  statement: ErEntityStatement,
  indentation: string,
): { readonly range: Range; readonly text: string } | null {
  const gap = findEmptyBlockClosingGap(source, statement)
  return gap === null
    ? null
    : {
        range: gap.range,
        text: (gap.startsWithLineBreak ? "\n" : "") + indentation,
      }
}

/**
 * The empty blocks inside a subgraph printed as written, in source order. Its
 * body keeps its written lines, so each `}` uses the spaces and tabs at the
 * start of its entity's line, also after another statement on that line
 * (docs/er.md, Attribute blocks). That line starts after a line feed, and not
 * where `lineStartOf` puts it: a line that a comment line or an unclosed
 * directive joins to the line before still has its own written indentation.
 */
function subgraphEmptyBlockReplacements(
  source: Source,
  statement: ErSubgraphStatement,
): readonly { readonly range: Range; readonly text: string }[] {
  return statement.body.flatMap((child) => {
    if (child.type === "ErSubgraphStatement") {
      return subgraphEmptyBlockReplacements(source, child)
    }
    if (child.type !== "ErEntityStatement") return []
    const start = source.text.lastIndexOf("\n", child.range[0] - 1) + 1
    let end = start
    while (isSpaceOrTab(source.text.charAt(end))) end++
    const replacement = emptyBlockReplacement(
      source,
      child,
      source.text.slice(start, end),
    )
    return replacement === null ? [] : [replacement]
  })
}

/**
 * The block rules of the items of an attribute block: each ends at its last
 * token, and none holds others or is dropped.
 */
function attributeBlockRules(
  source: Source,
  statement: ErEntityStatement,
): BlockRules<ErAttribute | ErIgnoredText> {
  const { opening } = findAttributeBraces(source, statement)
  const braceLine = lineStartOf(source, opening.range[0])
  const beside = (statement.attributes ?? []).filter(
    (attribute) => lineStartOf(source, attribute.range[0]) === braceLine,
  )
  const last = beside.at(-1)
  return {
    kept: findErKeptLines(source),
    // Attributes leave the line of the `{` where printing them on it would
    // make a direction line of it (docs/er.md, Attribute blocks).
    keepsOpeningLine:
      last === undefined ||
      !joinsIntoUnreadDirectionLine(
        source,
        [statement.range[0], last.range[1]],
        beside,
        new Set(),
        opening.range[1],
      ),
    printedEnd: (item) => item.range[1],
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
  }
}

/**
 * The level of the lines of the statement at `path`: 1 at the top level,
 * one more inside each subgraph. The attributes of an entity stand one level
 * deeper than its line.
 */
function depthOf(path: AstPath<MermaidAst>): number {
  return (
    1 +
    path.ancestors.filter(
      (ancestor) => classifyErStatement(ancestor)?.kind === "subgraph",
    ).length
  )
}
