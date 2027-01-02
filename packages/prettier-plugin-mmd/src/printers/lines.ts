import type { Doc, ParserOptions } from "prettier"
import { builders, utils } from "prettier/doc"
import type { Node, Range, StringLiteral } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { ItemRun } from "./gap.ts"
import { readGapElement } from "./gap.ts"
import { holdsKeptSemicolon } from "./kept-lines.ts"
import { minOf } from "./collections.ts"
import { findCommentLines } from "./comment-columns.ts"
import { childrenOf, walk } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  endBeforeTakenWhitespace,
  findCoveringRange,
  findFirstIndex,
  findTokenAt,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaAt,
  isSpaceOrTab,
  isWhitespace,
  skipRemoved,
} from "./source.ts"
import { writtenWithRespellings } from "./spelling.ts"

const { align, dedent, hardline, indent, literalline, markAsRoot } = builders
const { mapDoc, replaceEndOfLine } = utils

/** One printed line. */
export interface Line {
  readonly doc: Doc
  /**
   * An exact source gap before this line, up to its indentation, overriding an
   * ordinary line break.
   */
  readonly writtenBreakBefore?: Doc
  /** Whether an empty line comes before it. */
  readonly blankBefore: boolean
  /**
   * Whether the line ends with spaces or tabs that must be kept, such as
   * the space of the comment `%% `.
   */
  readonly endsWithWhitespace: boolean
  /**
   * Whether the items that follow on the line take one space before them: the
   * first of them is a directive that ends a line split after a closing (see
   * `findSplitLineEndDirective` in blocks.ts).
   */
  readonly spacesTrailing?: boolean
  /**
   * The indentation that the line keeps as written, or undefined when it is
   * indented as its block (see `findDirectionTextLines`).
   */
  readonly writtenIndentation?: string
  /** Whether the line is a stretch of the source that is printed as written. */
  readonly asWritten?: boolean
  /**
   * Whether the empty line before it holds one space, which a line of only
   * whitespace in the source stands for (see `BlockRules`). Such a line
   * comes before it also where `blankBefore` is false.
   */
  readonly spaceLineBefore?: boolean
  /**
   * The statement whose text the line starts with, where it starts with one.
   */
  readonly statement?: object
  /**
   * Indentation added to the line after the one of its block, for a line of
   * a statement that stands deeper than the others of the flat body that it
   * belongs to (see `BlockRules.extraIndentationOf`). A line that keeps its
   * written indentation has none.
   */
  readonly extraIndentation?: string
  /**
   * Whether the printed line ends with a word after which mermaid.js reads a
   * title (see `endsWithTitleWord`), with nothing after it that mermaid.js
   * reads.
   */
  readonly endsAtTitleWord?: boolean
  /**
   * What a line of items is: a comment line, which mermaid.js removes with the
   * empty lines and the lines of directives before it, or a line of
   * directives.
   */
  readonly itemLine?: "comment" | "directives"
  /**
   * Whether the line holds only directives and takes the first column where it
   * is the line that mermaid.js reads after a word that starts a title (see
   * `findBreaksAfterTitle` in blocks.ts).
   */
  readonly firstColumnAfterTitle?: boolean
  /**
   * Whether the line, at the first column, is not read as the title of a word
   * on the line before it: it starts with a `#` comment or a `;`, or holds
   * only directives that touch each other.
   */
  readonly stopsTitle?: boolean
}

/**
 * Joins lines with line breaks, with one empty line where a line has
 * `blankBefore`. See `lineBreakBetween`.
 */
export function joinLines(lines: readonly Line[], indentation: string): Doc {
  return lines.map((line, index) =>
    index === 0
      ? line.doc
      : [lineBreakBetween(lines[index - 1], line, indentation), line.doc],
  )
}

/**
 * The line break between two lines, with one empty line when the next line
 * has `blankBefore`.
 *
 * Prettier removes spaces and tabs at the end of a line when it breaks the
 * line with `hardline`. After a line that ends with whitespace to keep, the
 * break is a `literalline`, which keeps them but starts the next line at the
 * indentation of the root; `indentation` then gives the next line the
 * indentation it should have. A line that keeps its written indentation
 * always follows a literal line.
 */
export function lineBreakBetween(
  previous: Line,
  next: Pick<
    Line,
    | "writtenBreakBefore"
    | "blankBefore"
    | "writtenIndentation"
    | "spaceLineBefore"
    | "extraIndentation"
  >,
  indentation: string,
): Doc {
  const deeper = next.extraIndentation ?? ""
  if (next.writtenBreakBefore !== undefined) {
    return [
      next.writtenBreakBefore,
      next.writtenIndentation ?? indentation + deeper,
    ]
  }
  if (next.spaceLineBefore === true) {
    // Literal lines keep the end of the previous line and the space of the
    // line between, and start the next line at the first column.
    return [
      literalline,
      " ",
      literalline,
      next.writtenIndentation ?? indentation + deeper,
    ]
  }
  if (next.writtenIndentation !== undefined) {
    // A literal line starts at the first column, where the written
    // indentation follows; it keeps the end of the previous line too.
    const lineBreak = next.blankBefore
      ? [literalline, literalline]
      : literalline
    return [lineBreak, next.writtenIndentation]
  }
  if (!previous.endsWithWhitespace) {
    return next.blankBefore ? [hardline, hardline, deeper] : [hardline, deeper]
  }
  return next.blankBefore
    ? [literalline, hardline, deeper]
    : [literalline, indentation + deeper]
}

/**
 * Breaks the line after `last` and starts the next line at `indentation`,
 * keeping whitespace at the end of `last`.
 */
export function breakAfter(last: Line, indentation: string): Doc {
  return lineBreakBetween(last, { blankBefore: false }, indentation)
}

/**
 * The indentation of `depth` levels, as Prettier's `indent` writes it.
 */
export function indentationOf(
  options: ParserOptions<MermaidAst>,
  depth: number,
): string {
  return (options.useTabs ? "\t" : " ".repeat(options.tabWidth)).repeat(depth)
}

/**
 * The step width for indentation that carries meaning: diagram node levels,
 * graph direction priority, class member syntax, and YAML block scalars or
 * nested values. One character is the smallest width that preserves the
 * reading and Db when tabWidth is zero
 * (docs/compatibility.md, Frontmatter; docs/mindmap.md, docs/kanban.md,
 * docs/venn.md, docs/ishikawa.md, docs/flowchart.md, docs/agentflow.md and
 * docs/class.md, Indentation).
 */
export function significantIndentationWidth(tabWidth: number): number {
  return Math.max(1, tabWidth)
}

/**
 * Adapts the shared block printer's indent commands once, at the diagram
 * boundary. Graph and class printers use the significant width for explicit
 * columns; Prettier still renders these commands with its original options,
 * so a zero-width body needs the same positive alignment (docs/flowchart.md,
 * docs/agentflow.md and docs/class.md, Indentation). Literal lines keep their
 * written columns.
 */
export function withSignificantIndentation(
  doc: Doc,
  options: ParserOptions<MermaidAst>,
): Doc {
  const width = significantIndentationWidth(options.tabWidth)
  if (options.tabWidth === width || options.useTabs) return doc
  return mapDoc(doc, (part) =>
    typeof part !== "string" && !Array.isArray(part) && part.type === "indent"
      ? align(width, part.contents)
      : part,
  )
}

/**
 * Indentation whose width mermaid.js reads as syntax or a node's level,
 * using the minimum step width of `significantIndentationWidth`.
 */
export function significantIndentationOf(
  options: ParserOptions<MermaidAst>,
  depth: number,
): string {
  return (
    options.useTabs
      ? "\t"
      : " ".repeat(significantIndentationWidth(options.tabWidth))
  ).repeat(depth)
}

/**
 * Prints the source between two offsets as written, with the spellings that
 * are printed in one form replaced (docs/compatibility.md, Spellings that are
 * drawn the same). Its inner lines keep their source columns, but for the
 * later lines of a statement that a `;` keeps as written (docs/compatibility.md,
 * A line that a `;` ends).
 */
export function printAsWritten(
  source: Source,
  start: number,
  end: number,
): Doc {
  return printWrittenLines(
    source,
    start,
    end,
    writtenWithRespellings(source, start, end),
  )
}

/**
 * Prints the source between two offsets as `printAsWritten` does, with every
 * line at its source column: for a statement whose first line stays at its
 * column, so that no later line can take a level of it.
 */
export function printAtWrittenColumns(
  source: Source,
  start: number,
  end: number,
): Doc {
  return replaceEndOfLine(writtenWithRespellings(source, start, end))
}

/**
 * The lines of `written`, the text printed for `[start, end)`, which stays as
 * written. The later lines of one statement that a `;` keeps take the
 * indentation of a statement over lines (docs/compatibility.md, "A line that a
 * `;` ends"). The `}` of an empty description block takes the level of the line
 * with its `{`, and no empty line stays between the two
 * (docs/compatibility.md, Description block indentation). `followsOpening`
 * says that the first line is the rest of the line that opens a block, which
 * stands one level outside the lines of the block.
 */
export function printWrittenLines(
  source: Source,
  start: number,
  end: number,
  written: string,
  followsOpening = false,
): Doc {
  const statementEnd = findEndOfSemicolonStatement(source, start, end)
  // A `;` keeps one statement alone, which is no description block and holds
  // none.
  if (statementEnd === undefined) {
    const blocks = readEmptyBlockLines(source, start, end)
    return blocks.levelLines.size === 0
      ? replaceEndOfLine(written)
      : printWithBlockClosers(written.split("\n"), blocks, followsOpening)
  }
  const [first, ...later] = written.split("\n")
  let lineBreak = source.text.indexOf("\n", start)
  let previous = withoutTrailingBlanks(source, first, lineBreak)
  const parts: Doc[] = [replaceEndOfLine(previous)]
  const openerAt = openerReader(source, start, end)
  // Where each line so far starts, and how many levels it takes.
  const lineStarts = [start]
  const levels = [0]
  // The columns of the comment lines before a value whose column is part of it.
  const columnsBeforeValues = new Map(
    findCommentLines(source, start, end)
      .filter(({ nextStart, column }) =>
        isColumnOfValue(source, nextStart, column.length),
      )
      .map((line) => [line.start, line.column]),
  )
  for (const [index, writtenLine] of later.entries()) {
    const lineStart = lineBreak + 1
    const nextBreak = source.text.indexOf("\n", lineStart)
    // The end of the last line is what follows the statement.
    const line =
      index === later.length - 1
        ? writtenLine
        : withoutTrailingBlanks(source, writtenLine, nextBreak)
    let from = 0
    while (isSpaceOrTab(line[from])) from++
    const rest = line.slice(from)
    let level = 1
    // A line that goes on inside a token, a string, or a comment stands where
    // the line that started it does.
    const covering = findCoveringStart(source, lineBreak)
    // A line after the statement is none of its lines.
    const isAfterStatement =
      lineStart + from >= statementEnd && !isOnlySemicolons(rest)
    const columnBeforeValue = columnsBeforeValues.get(lineStart)
    if (columnBeforeValue !== undefined) {
      parts.push(literalline, replaceEndOfLine(columnBeforeValue + rest))
    } else if (
      rest === "" ||
      isAfterStatement ||
      covering !== undefined ||
      isColumnOfValue(source, lineStart, from)
    ) {
      if (covering !== undefined)
        level = levels[findFirstIndex(lineStarts, (at) => at > covering) - 1]
      parts.push(literalline, replaceEndOfLine(line))
    } else {
      // A line of `;` stands with the first line, and a closing with the line
      // that opens its bracket.
      if (isOnlySemicolons(rest)) level = 0
      else if (startsWithClosing(rest)) {
        const opener = openerAt(lineStart + from) ?? start
        level = levels[findFirstIndex(lineStarts, (at) => at > opener) - 1]
      }
      // Prettier removes the whitespace before a `hardline`, so after a line
      // that ends with some the break is a literal one at the same level.
      const printed =
        previous.endsWith(" ") || previous.endsWith("\t")
          ? markAsRoot([literalline, replaceEndOfLine(rest)])
          : [hardline, replaceEndOfLine(rest)]
      parts.push(level === 0 ? printed : indent(printed))
    }
    lineStarts.push(lineStart)
    levels.push(level)
    previous = line
    lineBreak = nextBreak
  }
  return parts
}

/** The lines of a text that its empty description blocks over lines concern. */
interface EmptyBlockLines {
  /** For the line of each `}`, the line whose level it takes. */
  readonly levelLines: ReadonlyMap<number, number>
  /** The lines between the two braces of a block. */
  readonly linesBetween: ReadonlySet<number>
}

/**
 * The empty description blocks over lines whose braces both stand in
 * `[start, end)`, by the numbers of the lines of that range. A `}` takes the
 * level of the line of its `{`, or of the line that started it where it goes on
 * inside a token or a comment, or the level that this line takes where it holds
 * the `}` of another block.
 */
function readEmptyBlockLines(
  source: Source,
  start: number,
  end: number,
): EmptyBlockLines {
  // The blocks stand in source order and apart, so those of the range are
  // next to each other.
  const all = findEmptyBlocks(source)
  const blocks = all.slice(
    findFirstIndex(all, ([open]) => open >= start),
    findFirstIndex(all, ([, close]) => close >= end),
  )
  const levelLines = new Map<number, number>()
  const linesBetween = new Set<number>()
  if (blocks.length === 0) return { levelLines, linesBetween }
  const lineBreaks: number[] = []
  for (let at = start; at < end; at++)
    if (source.text[at] === "\n") lineBreaks.push(at)

  /** The number of the line of the range that holds `offset`. */
  function lineOf(offset: number): number {
    return findFirstIndex(lineBreaks, (at) => at >= offset)
  }

  for (const [open, close] of blocks) {
    let at = open
    let lineBreak = source.text.lastIndexOf("\n", at)
    while (lineBreak >= start) {
      const covering = findCoveringStart(source, lineBreak)
      if (covering === undefined) break
      at = covering
      lineBreak = source.text.lastIndexOf("\n", at)
    }
    const line = lineOf(at)
    const closeLine = lineOf(close)
    levelLines.set(closeLine, levelLines.get(line) ?? line)
    for (let between = lineOf(open) + 1; between < closeLine; between++)
      linesBetween.add(between)
  }
  return { levelLines, linesBetween }
}

/** The blocks that `findEmptyBlocks` finds in each source. */
const emptyBlocks = new WeakMap<Source, readonly Range[]>()

/**
 * The offsets of the `{` and the `}` of each description block that holds only
 * spaces, tabs, and line feeds, over more than one line, in source order.
 */
function findEmptyBlocks(source: Source): readonly Range[] {
  let found = emptyBlocks.get(source)
  if (found === undefined) {
    const blocks: Range[] = []
    walk(source.root.body, ({ type, range }) => {
      if (!type.endsWith("AccDescrBlockStatement")) return
      const close = range[1] - 1
      const brace = findTokenEndingBefore(source, close)
      if (source.text[close] !== "}" || brace?.type !== "Punctuator") return
      const inside = source.text.slice(brace.range[1], close)
      if (
        inside.includes("\n") &&
        [...inside].every((character) => " \t\n".includes(character))
      )
        blocks.push([brace.range[0], close])
    })
    found = blocks.sort(([first], [second]) => first - second)
    emptyBlocks.set(source, found)
  }
  return found
}

/**
 * `lines`, each at its source column but for the `}` of an empty description
 * block, which takes the level of another line (see `EmptyBlockLines`): the
 * level of the first line, or the column of a later one. `followsOpening` is as
 * for `printWrittenLines`.
 */
function printWithBlockClosers(
  lines: readonly string[],
  { levelLines, linesBetween }: EmptyBlockLines,
  followsOpening: boolean,
): Doc {
  const parts: Doc[] = []
  for (const [index, line] of lines.entries()) {
    if (linesBetween.has(index)) continue
    // The blanks after the `{` of such a block go with those inside it.
    const written =
      linesBetween.has(index + 1) || levelLines.has(index + 1)
        ? line.slice(0, line.lastIndexOf("{") + 1)
        : line
    const levelLine = levelLines.get(index)
    if (levelLine === undefined) {
      if (index > 0) parts.push(literalline)
      parts.push(replaceEndOfLine(written))
      continue
    }
    let from = 0
    while (isSpaceOrTab(written[from])) from++
    const rest = written.slice(from)
    if (levelLine === 0) {
      const closing = [hardline, replaceEndOfLine(rest)]
      parts.push(followsOpening ? dedent(closing) : closing)
    } else {
      let column = 0
      while (isSpaceOrTab(lines[levelLine][column])) column++
      parts.push(
        literalline,
        replaceEndOfLine(lines[levelLine].slice(0, column) + rest),
      )
    }
  }
  return parts
}

/**
 * `line`, which ends at the line feed at `lineBreak`, without the spaces and
 * tabs at its end that no token, comment, or directive holds.
 */
function withoutTrailingBlanks(
  source: Source,
  line: string,
  lineBreak: number,
): string {
  let length = line.length
  let at = lineBreak - 1
  while (isSpaceOrTab(line[length - 1]) && !isCovered(source, at)) {
    length--
    at--
  }
  return line.slice(0, length)
}

/** Whether a line holds only `;` and the blanks between them. */
function isOnlySemicolons(rest: string): boolean {
  return [...rest].every((char) => char === ";" || isSpaceOrTab(char))
}

/** Whether a line starts with a mark that closes a bracket. */
function startsWithClosing(rest: string): boolean {
  return ["}", ")", "]", "/]", "\\]"].some((mark) => rest.startsWith(mark))
}

/** The characters of a token that only opens or closes brackets. */
const bracketMarks = "()[]{}<>/\\@"

/**
 * Reads the brackets of the tokens of `[start, end)` as far as the offset that
 * it is asked about, which only grows: where the bracket that a closing there
 * closes is opened, or undefined where no token opens one.
 */
function openerReader(
  source: Source,
  start: number,
  end: number,
): (at: number) => number | undefined {
  const tokens = findTokensBetween(source, start, end)
  const openers: number[] = []
  let next = 0
  return (at) => {
    for (; next < tokens.length && tokens[next].range[0] < at; next++) {
      const { value: text, range } = tokens[next]
      if (![...text].every((char) => bracketMarks.includes(char))) continue
      for (const char of text) {
        // A `>` alone opens the asymmetric shape of a flowchart, `A>one]`.
        if (text === ">" || "([{".includes(char)) openers.push(range[0])
        else if (")]}".includes(char)) openers.pop()
      }
    }
    return openers.at(-1)
  }
}

/** The statements that hold no other statement, by start: where each ends. */
const simpleStatements = new WeakMap<Source, ReadonlyMap<number, number>>()

/**
 * Where the statement that `[start, end)` starts with ends, or undefined where
 * it holds another one, has no `;` that stays, or has later lines that cannot
 * take another column. A treemap reads the columns, mermaid.js draws another
 * figure where the line after a `title;` of a Venn diagram moves, and the lines
 * of an `accDescr` block and of a note have rules of their own.
 */
function findEndOfSemicolonStatement(
  source: Source,
  start: number,
  end: number,
): number | undefined {
  if (!source.text.slice(start, end).includes("\n")) return undefined
  // The `;` that keeps the statement can stand after it on its last line.
  const lineBreak = source.text.indexOf("\n", end)
  const lineEnd = lineBreak < 0 ? source.text.length : lineBreak
  if (!holdsKeptSemicolon(source, start, lineEnd)) return undefined
  let found = simpleStatements.get(source)
  if (found === undefined) {
    const statements: Node[] = []
    walk(source.root.body, (node) => {
      if (node.type.endsWith("Statement") || node.type.endsWith("Rule"))
        statements.push(node)
    })
    const starts = statements.map((node) => node.range[0]).sort((a, b) => a - b)
    found = new Map(
      statements
        .filter(({ type, range }) => {
          const next = starts[findFirstIndex(starts, (at) => at > range[0])]
          return (
            !type.startsWith("Treemap") &&
            type !== "VennTitleStatement" &&
            !type.endsWith("AccDescrBlockStatement") &&
            !type.endsWith("NoteStatement") &&
            (next === undefined || next >= range[1])
          )
        })
        .map((node) => node.range),
    )
    simpleStatements.set(source, found)
  }
  const statementEnd = found.get(start)
  if (statementEnd === undefined || statementEnd > end) return undefined
  // The range can hold more than the statement, as the lines that stay whole do.
  let at = statementEnd
  while (at < end) {
    const trivia = findTriviaAt(source, at)
    if (trivia !== undefined) at = trivia.range[1]
    else if (isSeparator(source.text[at])) at++
    else return undefined
  }
  return statementEnd
}

/** Whether `char` can follow a statement without being another one. */
function isSeparator(char: string): boolean {
  return char === ";" || char === "\r" || char === "\n" || isSpaceOrTab(char)
}

/**
 * The statements whose values hold the blanks that they start with, so that a
 * value on a line of its own takes the whole line.
 */
const columnValueStatements = new Set([
  "C4TitleStatement",
  "GanttAxisFormatStatement",
  "GanttDateFormatStatement",
  "GanttSectionStatement",
  "GanttTickIntervalStatement",
  "GanttTitleStatement",
  "GanttTodayMarkerStatement",
  "JourneySectionStatement",
  "JourneyTitleStatement",
  "SequenceTitleStatement",
  "TimelineEventStatement",
  "TimelinePeriodStatement",
  "TimelineSectionStatement",
  "TimelineTitleStatement",
])

/**
 * The nodes, other than statements, that hold no other node: their ranges in
 * source order. And where the values of `columnValueStatements` start.
 */
interface Leaves {
  readonly ranges: readonly Range[]
  readonly valueStarts: ReadonlySet<number>
}

const leavesBySource = new WeakMap<Source, Leaves>()

/** The leaves of `source`, found once. */
function leavesOf(source: Source): Leaves {
  let leaves = leavesBySource.get(source)
  if (leaves === undefined) {
    const ranges: Range[] = []
    const valueStarts = new Set<number>()
    walk(source.root.body, (node) => {
      if (columnValueStatements.has(node.type))
        for (const value of childrenOf(node)) valueStarts.add(value.range[0])
      if (node.type.endsWith("Statement") || node.type.endsWith("Rule")) return
      if (childrenOf(node).length === 0) ranges.push(node.range)
    })
    ranges.sort(([a], [b]) => a - b)
    leaves = { ranges, valueStarts }
    leavesBySource.set(source, leaves)
  }
  return leaves
}

/**
 * Whether a token, a comment, a directive, or a node inside a statement that
 * holds no other node holds the character at `at`. Such a node, a string for
 * one, can go over lines also where a comment stands in its value.
 */
function isCovered(source: Source, at: number): boolean {
  return findCoveringStart(source, at) !== undefined
}

/**
 * Where what holds the character at `at` starts: the first of the token, the
 * comment or directive, and the node that do, as `isCovered` says.
 */
function findCoveringStart(source: Source, at: number): number | undefined {
  const starts = [
    findTokenAt(source, at)?.range[0],
    findTriviaAt(source, at)?.range[0],
    findCoveringRange(leavesOf(source).ranges, at)?.[0],
  ].filter((start) => start !== undefined)
  return starts.length === 0 ? undefined : minOf(starts)
}

/**
 * Whether the column of the line that starts at `lineStart`, with `from` blanks,
 * is part of a value: the value starts with the line, as a title does after
 * `title` and a line break, or after a directive that starts the line, or it
 * holds the blanks.
 */
function isColumnOfValue(
  source: Source,
  lineStart: number,
  from: number,
): boolean {
  const { valueStarts } = leavesOf(source)
  return (
    valueStarts.has(lineStart) ||
    valueStarts.has(skipRemoved(source, lineStart)) ||
    (from > 0 && isCovered(source, lineStart))
  )
}

/**
 * Prints the source between two offsets exactly as it is written, with no
 * spelling replaced: for a text that must not change at all.
 */
export function printVerbatim(source: Source, start: number, end: number): Doc {
  return replaceEndOfLine(source.text.slice(start, end))
}

/**
 * Prints the source between two offsets as written, without the whitespace at
 * its end.
 */
export function printAsWrittenTrimmed(
  source: Source,
  start: number,
  end: number,
): Doc {
  let trimmed = end
  while (trimmed > start && isWhitespace(source.text[trimmed - 1])) trimmed--
  return printAsWritten(source, start, trimmed)
}

/**
 * Prints the gap between two tokens of text that a version of mermaid.js draws
 * as it is: each run of spaces and tabs is one space, and every other
 * whitespace character stays where it is, since that version draws it. A
 * comment, a directive, and a `;` that the line rule ignores stay as written,
 * and the whitespace on each side of them is printed in the same way. Null
 * when the gap holds a line break or anything else, which the ordinary rules
 * of the gap print (docs/timeline.md, Header and direction).
 */
export function printTextGap(
  source: Source,
  start: number,
  end: number,
): Doc | null {
  const printed: Doc[] = []
  let whitespace = ""
  let inRun = false
  for (let offset = start; offset < end;) {
    const { element, end: next } = readGapElement(source, offset)
    if (element.kind === "item") {
      printed.push(whitespace, printAsWritten(source, offset, next))
      whitespace = ""
      inRun = false
    } else if (element.kind === "whitespace") {
      const character = source.text[offset]
      if (!isSpaceOrTab(character)) whitespace += character
      else if (!inRun) whitespace += " "
      inRun = isSpaceOrTab(character)
    } else {
      return null
    }
    offset = next
  }
  printed.push(whitespace)
  return printed
}

/**
 * Prints the items of a run as written, with the whitespace that stays after
 * them (`ItemRun.tail`): for a line that is kept as written. The line ends
 * after them, so a last directive that is not closed is printed without the
 * whitespace that it takes (see `ItemRun.docBeforeLineBreak`).
 */
export function printRunAsWritten(source: Source, run: ItemRun): Doc {
  const last = run.printedParts.at(-1)!.item
  const end =
    last.type === "Directive"
      ? endBeforeTakenWhitespace(source.root, last.range)
      : run.range[1]
  return [printAsWritten(source, run.range[0], end), run.tail]
}

/** Prints items that stand after `doc` on its line. */
export function withTrailing(doc: Doc, run: ItemRun | null): Doc {
  if (run === null) return doc
  return [doc, run.spaceBefore ? " " : "", run.doc]
}

/**
 * The space between a run of items and a text that follows it on its line.
 * `atFirstColumn` says that the line stands at the first column since
 * mermaid.js rejects whitespace before it, which a space after a directive
 * that starts it would be too.
 */
export function spaceAfterLeading(
  run: ItemRun,
  atFirstColumn: boolean,
): string {
  return run.spaceAfter || (!atFirstColumn && run.takesSpaceBeforeText)
    ? " "
    : ""
}

/**
 * `withLeading` for items that start a printed line: the line start stands
 * before the run also where nothing does in the source.
 */
export function withLineStart(
  run: ItemRun | null,
  doc: Doc,
  atFirstColumn = false,
): Doc {
  return withLeading(run?.standingApart() ?? null, doc, atFirstColumn)
}

/** Prints items that stand before `doc` on its line. */
export function withLeading(
  run: ItemRun | null,
  doc: Doc,
  atFirstColumn = false,
): Doc {
  if (run === null) return doc
  // Where `doc` is empty, the caller prints what follows, and only the space of
  // the source counts, as at the first column.
  return [run.doc, spaceAfterLeading(run, atFirstColumn || doc === ""), doc]
}

// The tree does not change while printing. Find its open string once rather
// than walking the whole diagram again for every statement's printed end.
const openStringsBySource = new WeakMap<Source, StringLiteral | null>()

/**
 * The string that is not closed, or null: a StringLiteral whose `closed` is
 * false (ast.md, StringLiteral). A class backquoted name can be one;
 * usecase plain strings, including single-quoted metadata strings, must be
 * closed (diagrams/usecase.md, Ordered default-context rules). The class
 * name runs to the end of the text. Its range ends at its
 * last character that is not whitespace, while mermaid.js reads the name to
 * the end of the text, the whitespace and line breaks after that character
 * included (diagrams/class.md, Strings, backquoted names, and generic
 * types), so a printer prints that text as written, with no line break
 * after it.
 */
export function findOpenString(source: Source): StringLiteral | null {
  const cached = openStringsBySource.get(source)
  if (cached !== undefined) return cached
  const open: StringLiteral[] = []
  walk(source.root.body, (node) => {
    if (node.type === "StringLiteral" && !node.closed) open.push(node)
  })
  const first = open.at(0) ?? null
  openStringsBySource.set(source, first)
  return first
}
