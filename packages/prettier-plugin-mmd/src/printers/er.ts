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
  erStretchRules,
  findErClassNameGaps,
  findErKeptLines,
  isDirectionBroughtToTheColon,
  printedErEnd,
  startsBlockAfterJoinedLine,
  findLinesKeptOnlyForNumberNames,
  followsSplitKeyword,
} from "./er-kept-lines.ts"
import {
  classifyErStatement,
  findAttributeBraces,
  findEmptyBlockClosingGap,
  findSubgraphEnd,
  findSubgraphHeaderEnd,
  hasAttributeBlock,
  keepsEmptyBlockLines,
  isEmptyAttributeBlock,
  touchesKeywordWithDash,
  joinsAttribute,
  layoutAttribute,
  layoutBlockOpening,
  opensJoinedLine,
  layoutErStatement,
  layoutSubgraphOpening,
} from "./er-layout.ts"
import { keepsEndWhitespace } from "./gap.ts"
import { expectToken, layoutKeywordHeader } from "./layout.ts"
import {
  changesIgnoredSemicolonsAsOneLine,
  changesIgnoredSemicolonsWithout,
  holdsJoiningRegion,
  isDroppedSemicolon,
  joinsIntoUnreadDirectionLine,
  lineEndOf,
  lineStartOf,
  nodesAt,
  withDirectionBreaks,
} from "./kept-lines.ts"
import { indentationOf, printAsWritten } from "./lines.ts"
import { trimBlanksEnd, trimBlanksStart } from "./padded-text.ts"
import { narrowPath } from "./paths.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findStructuralTokenEndingBefore,
  findTokensBetween,
  findTokenStartingAt,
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
      return printIgnoredText(
        source,
        node.range,
        indentationOf(options, depthOf(path) + 1),
      )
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
    withDirectionBreaks(
      source,
      classified.statement,
      layoutErStatement(source, classified.statement, node.range[1]),
    ),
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
        printedErEnd(source, statement, findErKeptLines(source)),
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
    return [opened, emptyBlockSemicolons(source, statement), closing.value]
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
 * lines (see `keepsEmptyBlockLines`): the line up to its `{` as the opening
 * line of any block, and spaces, tabs, and line feeds between the braces as one
 * line break before the `}` at the indentation of the entity. Otherwise what
 * follows the `{` stays as written, except that the `}` stands at that
 * indentation where only spaces and tabs precede it on its line (docs/er.md,
 * Attribute blocks).
 */
function printEmptyBlockOverLines(
  options: ParserOptions<MermaidAst>,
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
  const gap = findEmptyBlockClosingGap(source, statement)
  if (gap === null) {
    return [
      opened,
      printAsWritten(source, opening.range[1], statement.range[1]),
    ]
  }
  return [
    opened,
    printAsWritten(source, opening.range[1], gap.range[0]),
    gap.startsWithLineBreak ? literalline : "",
    indentationOf(options, depth),
    closing.value,
  ]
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
    lineEndStatementOf: (statement) => statement,
    ...erStretchRules(source, findErKeptLines(source)),
    writtenReplacements: (statement) => {
      if (statement.type === "ErSubgraphStatement") {
        return subgraphEmptyBlockReplacements(source, statement)
      }
      if (statement.type !== "ErEntityStatement") return []
      return [
        openingGapReplacement(source, statement),
        emptyBlockReplacement(source, statement, indentation),
      ].filter((replacement) => replacement !== null)
    },
    writtenGapBefore: (statement) =>
      touchesKeywordWithDash(source, statement.range[0]) ||
      followsSplitKeyword(source, statement.range[0]) ||
      findErClassNameGaps(source).has(statement.range[0]) ||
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
 * The gap before the `{` of an entity's block in a statement that is printed as
 * written because a region joins one of its lines: one space, as before the `{`
 * of any block (docs/er.md, Multi-line statements). Null where the region lies
 * in the gap, where a directive touches the `{`, and where the line is kept for
 * another reason too.
 */
function openingGapReplacement(
  source: Source,
  statement: ErEntityStatement,
): { readonly range: Range; readonly text: string } | null {
  if (statement.attributes === null) return null
  const { opening } = findAttributeBraces(source, statement)
  const line = lineStartOf(source, statement.range[0])
  const end = lineEndOf(source, statement.range[1])
  if (!holdsJoiningRegion(source, line, end)) return null
  const kept = findErKeptLines(source)
  if (kept.joined.has(line) || kept.verbatim.has(line)) return null
  const headEnd = findStructuralTokenEndingBefore(source, opening.range[0])
    ?.range[1]
  if (
    headEnd === undefined ||
    holdsJoiningRegion(source, headEnd, opening.range[0])
  ) {
    return null
  }
  let start = opening.range[0]
  while (isSpaceOrTab(source.text.charAt(start - 1))) start--
  if (
    start === opening.range[0] &&
    findTriviaBetween(source, headEnd, start).length > 0
  ) {
    return null
  }
  return { range: [start, opening.range[0]], text: " " }
}

/**
 * What the `{}` of an empty attribute block holds: the `;` between the braces
 * that the line rule ignores, where taking them out would make it ignore
 * another `;` of their line, and nothing otherwise (docs/er.md, Attribute
 * blocks).
 */
function emptyBlockSemicolons(
  source: Source,
  statement: ErEntityStatement,
): string {
  const { opening, closing } = findAttributeBraces(source, statement)
  const semicolons = findTokensBetween(
    source,
    opening.range[1],
    closing.range[0],
  )
  return semicolons.some(({ range }) =>
    changesIgnoredSemicolonsWithout(source, range[0]),
  )
    ? ";".repeat(semicolons.length)
    : ""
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
  if (
    !hasAttributeBlock(source, statement) ||
    !isEmptyAttributeBlock(source, statement)
  )
    return null
  // The `{}` takes the whitespace between the braces, of whatever kind.
  if (joinsBeforeDirectiveJoinedLine(source, statement)) {
    const { opening, closing } = findAttributeBraces(source, statement)
    return {
      range: [opening.range[1], closing.range[0]],
      text: emptyBlockSemicolons(source, statement),
    }
  }
  const gap = findEmptyBlockClosingGap(source, statement)
  if (gap === null) return null
  return {
    range: gap.range,
    text: (gap.startsWithLineBreak ? "\n" : "") + indentation,
  }
}

/**
 * Whether the two lines of an empty block become `{}` in a stretch that is
 * printed as written because a directive after the `}` takes the line feed of
 * its line: the joined line is read the same beside the directive, which stays
 * where it was written (docs/er.md, Attribute blocks).
 */
function joinsBeforeDirectiveJoinedLine(
  source: Source,
  statement: ErEntityStatement,
): boolean {
  if (keepsEmptyBlockLines(source, statement)) return false
  const { opening, closing } = findAttributeBraces(source, statement)
  const { verbatim } = findErKeptLines(source)
  const forNumberNames = findLinesKeptOnlyForNumberNames(source)
  const staysWritten = [opening, closing].some(({ range }) => {
    const line = lineStartOf(source, range[0])
    return verbatim.has(line) && !forNumberNames.has(line)
  })
  if (staysWritten) return false
  const end = lineEndOf(source, closing.range[0])
  // The body of a block that opens on the joined line is laid out once the
  // line of the `{` is the first of the stretch, so the stretch stays written.
  const opensBlock = findTokensBetween(source, closing.range[1], end).some(
    ({ range }) =>
      nodesAt(source, range[0]).some(
        (node) =>
          node.range[0] === range[0] &&
          (node.type === "ErSubgraphStatement" ||
            (node.type === "ErEntityStatement" && node.attributes !== null)),
      ),
  )
  if (opensBlock) return false
  // The joined line holds the next line too, so the line rule can ignore
  // another `;` in it than in the written lines. It is read without what the
  // `{}` takes: everything between the braces but the `;` that it keeps.
  const keepsSemicolons = emptyBlockSemicolons(source, statement) !== ""
  const leftOut = new Set<number>()
  for (let offset = opening.range[1]; offset < closing.range[0]; offset++) {
    if (!keepsSemicolons || source.text.charAt(offset) !== ";")
      leftOut.add(offset)
  }
  if (changesIgnoredSemicolonsAsOneLine(source, opening.range[0], end, leftOut))
    return false
  for (let offset = closing.range[1]; offset < end; offset++) {
    // A comment region that takes the line feed keeps its lines as written.
    if (source.removedLineFeeds.has(offset))
      return !holdsJoiningRegion(source, closing.range[1], offset)
  }
  return false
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
    keepsNoSeparatorForDirection: true,
    printedEnd: (item) => item.range[1],
    lineEndStatementOf: (item) => item,
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    // The lines after a character that a type or a name holds are formatted
    // (see `joinsAttribute`); every other line that a comment line joins stays
    // as written.
    joiningRegionsPrintedAsWritten: true,
    joiningRegionPrintedByLayout: (region) => {
      const items = statement.attributes ?? []
      const before = region.start - 1
      const item =
        items[findFirstIndex(items, ({ range }) => range[1] > before)]
      return (
        item?.type === "ErAttribute" && !joinsAttribute(source, item, region)
      )
    },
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

/**
 * An item of an attribute block that mermaid.js does not read, as written, with
 * each of its lines at the depth of the block, `indentation`, and without the
 * spaces and tabs that end it. The blanks of a line that starts or ends inside
 * a directive are part of that and stay, and so do those that make a `%%` alone
 * a comment (docs/er.md, Attribute blocks).
 */
function printIgnoredText(
  source: Source,
  [start, end]: Range,
  indentation: string,
): Doc {
  const trivia = findTriviaBetween(source, start, end)
  const printed: Doc[] = []
  let lineStart = start
  let followsEmptyLine = false
  for (const line of source.text.slice(start, end).split("\n")) {
    const from = lineStart
    const lineEnd = from + line.length
    const startsInside = trivia.some(
      ({ range }) => range[0] < from && from < range[1],
    )
    const endsInside = trivia.some(
      (item) =>
        item.range[0] < lineEnd &&
        (lineEnd < item.range[1] ||
          (lineEnd === item.range[1] && keepsEndWhitespace(source, item))),
    )
    let text = startsInside ? line : trimBlanksStart(line)
    if (!endsInside) text = trimBlanksEnd(text)
    lineStart = lineEnd + 1
    // Empty lines are one, as between statements.
    const isEmptyLine = text === "" && !startsInside
    if (isEmptyLine && followsEmptyLine) continue
    followsEmptyLine = isEmptyLine
    // A literal line break, since the other one trims the blanks before it.
    if (printed.length > 0) {
      printed.push(
        builders.literalline,
        isEmptyLine || startsInside ? "" : indentation,
      )
    }
    printed.push(text)
  }
  return printed
}
