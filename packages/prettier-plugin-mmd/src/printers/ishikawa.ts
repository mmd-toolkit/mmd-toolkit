import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import type { BlockRules } from "./blocks.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import type { KeptLines } from "./kept-lines.ts"
import { findSeparatorBeforeLastComment, lineStartOf } from "./kept-lines.ts"
import { findIshikawaKeptLines } from "./ishikawa-kept-lines.ts"
import type { IshikawaLine } from "./ishikawa-layout.ts"
import {
  indentationShowsTree,
  ishikawaLines,
  layoutIshikawaLine,
} from "./ishikawa-layout.ts"
import { findNodeLineEnd, placeLeadingDirectives } from "./indentation-lines.ts"
import { expectToken, layoutKeywordHeader } from "./layout.ts"
import { indentationOf, significantIndentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import {
  findCommentEndingAt,
  findFirstIndex,
  findTokenStartingAt,
  isAtLineEnd,
  isCommentLine,
  isSpaceOrTab,
  skipIgnoredSemicolons,
  textRead,
} from "./source.ts"

/**
 * Where the printed line of a node ends, for the text from `start` that the
 * line of the source, or a diagram comment, ends at `end`: at the U+2028 or
 * U+2029 of a comment line that goes to a line of its own, where one stands
 * before `end`, and without the spaces and tabs at the end of the printed line
 * (docs/ishikawa.md, Trailing whitespace).
 */
function findPrintedLineEnd(
  source: Source,
  start: number,
  end: number,
): number {
  const separator = findSeparatorBeforeLastComment(source, start)
  const lineEnd = Math.min(end, separator ?? Infinity)
  return lineEnd === separator || isAtLineEnd(source, lineEnd)
    ? endWithoutBlanks(source, start, lineEnd)
    : lineEnd
}

/**
 * The end of the text of a node line that ends at `end`, without the spaces and
 * tabs at its end, also on a line that is printed as written, as one that a
 * comment region joins to the lines before it. `end` itself where an unclosed
 * directive ends before the spaces and tabs, which the directive takes, and
 * where a comment holds them.
 */
function endWithoutBlanks(source: Source, start: number, end: number): number {
  let trimmed = end
  while (trimmed > start && isSpaceOrTab(source.text[trimmed - 1])) trimmed--
  return source.root.directives.some(
    (directive) => !directive.closed && directive.range[1] === trimmed,
  ) || source.root.comments.some((comment) => comment.range[1] === end)
    ? end
    : trimmed
}

/** Prints Ishikawa's nested tree with one configured step per depth. */
export function printIshikawa(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "IshikawaDiagram")
    throw new Error(
      `prettier-plugin-mmd: ${diagram.type} is no ishikawa diagram`,
    )
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the ishikawa header",
  )
  const lines = ishikawaLines(source, diagram, keyword.range[1])
  // Where a version that counts reads another tree from the written
  // indentation, the nodes keep it (see `indentationShowsTree`).
  const keepsWrittenIndentation = !indentationShowsTree(lines)
  const placements = new Map(
    lines.map((line) => {
      const column = significantIndentationOf(options, line.depth)
      // A separator that stays counts as a character of the indentation.
      const width = column.length - (line.joinsSeparator ? 1 : 0)
      const character = options.useTabs ? "\t" : " "
      // A separator that ends a comment before the line is printed as a line
      // break (see `triviaLineBreak`). mermaid.js counts it as a character of
      // the indentation of the line, so a space stands for it where the written
      // indentation is kept.
      const written =
        keepsWrittenIndentation && line.indentation !== null
          ? line.joinsSeparator
            ? line.indentation
            : " ".repeat(line.separatorWidth) +
              line.indentation.slice(line.separatorWidth)
          : undefined
      if (line.leading === null) {
        const indentation = written ?? character.repeat(width)
        return [
          line,
          { indentation, head: "", column, gapIndentation: written },
        ]
      }
      const placed = placeLeadingDirectives(
        source,
        line.leading,
        keepsWrittenIndentation
          ? line.column - (line.joinsSeparator ? 1 : 0)
          : width,
        character,
      )
      return [
        line,
        {
          ...placed,
          column,
          // The column of the node, not of the directive before it.
          gapIndentation: keepsWrittenIndentation ? placed.column : undefined,
        },
      ]
    }),
  )

  /** Every line has been placed before the block reads it. */
  function placement(line: IshikawaLine): {
    indentation: string
    head: Doc
    column: string
    gapIndentation: string | undefined
  } {
    const placed = placements.get(line)
    if (placed === undefined)
      throw new Error("prettier-plugin-mmd: an unplaced ishikawa node")
    return placed
  }

  /**
   * The kept lines, and the lines that take the indentation of their placement:
   * the ones that keep their written indentation, and the ones after a
   * separator that stays.
   */
  function keptLinesOf(): KeptLines {
    const kept = findIshikawaKeptLines(source, lines)
    return {
      ...kept,
      ownIndentation: new Set([
        ...kept.ownIndentation,
        ...lines
          .filter(
            (line) =>
              line.joinsSeparator ||
              (keepsWrittenIndentation &&
                line.indentation !== null &&
                line.leading === null),
          )
          .map((line) => lineStartOf(source, line.range[0])),
      ]),
    }
  }

  const rules: BlockRules<IshikawaLine> = {
    kept: keptLinesOf(),
    lineEndStatementOf: (line) => line.node,
    // The literal can hold the U+2028 or U+2029 before a comment line that
    // goes to a line of its own.
    printedEnd: (line) => findPrintedLineEnd(source, ...line.range),
    blankBeforeStatement: (line, gap) => {
      if (line !== lines[0]) return gap.blankAfter
      return (
        gap.blankAfter &&
        source.root.comments.some(
          (comment) =>
            keyword.range[1] <= comment.range[0] &&
            comment.range[1] <= line.range[0] &&
            (!isCommentLine(source.text, source.root, comment) ||
              !textRead(source, keyword.range[1], comment.range[0]).includes(
                "\n",
              )),
        )
      )
    },
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    keepsInlineDirectivesWithPrevious: true,
    keepsTrailingWhitespaceInKeptTrivia: true,
    extraIndentationOf: (line) =>
      placement(line).column.slice(indentationOf(options, 1).length),
    // Comments and directives align with the node that follows them, also
    // where the nodes keep their written indentation. Only its spaces and tabs
    // are copied: a U+2028 there would show as a line break that the source
    // does not have (docs/ishikawa.md, Comments).
    gapIndentationOf: (line) => {
      const written = placement(line).gapIndentation
      return written === undefined
        ? undefined
        : [...written].filter(isSpaceOrTab).join("")
    },
    writtenIndentationOf: (line) => placement(line).indentation,
    keptIndentationOf: (line) => placement(line).indentation,
    // Only actual diagram-comment endings cut kept stretches, never value
    // LS/PS.
    diagramLineEnd: (offset) =>
      findPrintedLineEnd(source, offset, findNodeLineEnd(source, offset)),
    keptInlineGapEnd: (start) => findNodeLineEnd(source, start),
    triviaLineBreak: (start, end, terminal) => {
      const separatorStart = skipIgnoredSemicolons(source, start)
      const comment = findCommentEndingAt(source, separatorStart)
      if (comment === undefined) return undefined
      const separator = source.text[separatorStart]
      // The output ends with one line break (docs/ishikawa.md, Final newline).
      if (terminal && !isCommentLine(source.text, source.root, comment))
        return undefined
      if (separator !== "\u2028" && separator !== "\u2029") return undefined
      const breaks =
        source.text.slice(separatorStart, end).split("\n").length - 1
      const { joiningRegions } = source
      const joins =
        joiningRegions[
          findFirstIndex(joiningRegions, (it) => it.start > separatorStart)
        ]?.start ===
        separatorStart + 1
      // A diagram comment ends at the separator as at a line feed, and a line
      // break there is visible. A comment line after it is removed with the
      // line feed that follows it, which joins the lines around them from the
      // separator, so it stays there (docs/ishikawa.md, Line separators).
      return [
        joins ? separator : builders.literalline,
        breaks > 0 ? builders.literalline : "",
        joins && breaks > 1 ? builders.literalline : "",
      ]
    },
  }

  /** Whether the line of `line` keeps a `;` of its own. */
  function isJoined(line: IshikawaLine): boolean {
    return rules.kept.joined.has(lineStartOf(source, line.range[0]))
  }

  const block = printBlock(
    lines.map((line) => [
      placement(line).head,
      printAtoms(source, layoutIshikawaLine(source, line, isJoined(line)), {
        statement: "",
        continuation: "",
      }).doc,
    ]),
    source,
    {
      statements: lines,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    rules,
  )
  const header = openingLine(
    printAtoms(source, layoutKeywordHeader(source, keyword), {
      statement: "",
      continuation: "",
    }).doc,
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}
