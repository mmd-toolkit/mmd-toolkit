import type { AstPath, Doc, ParserOptions } from "prettier"
import type {
  C4BoundaryStatement,
  C4Diagram,
  C4Statement,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { printAccessibilityLine } from "./accessibility-form.ts"
import { findStatementAfter } from "./accessibility-lines.ts"
import { printAtoms } from "./atoms.ts"
import type { AtomLayout } from "./atoms.ts"
import {
  findContentStart,
  keptLinesOfBlock,
  openingLine,
  findDroppedDescriptionLineEnd,
  printBlock,
  printInlineGap,
  startsKeptStretch,
  printClosedBlock,
  printDiagramBlock,
} from "./blocks.ts"
import type { BlockBounds, BlockRules, PrintedBlock } from "./blocks.ts"
import {
  c4KeptGapEnd,
  c4CommentLines,
  c4SeparatorBeforeComment,
  c4StatementLines,
  findC4DirectiveEndEdits,
} from "./c4-kept-lines.ts"
import {
  lineStartOf,
  semicolonSegmentEnd,
  styleRuleStretchEnd,
} from "./kept-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  c4BoundaryBraces,
  classifyC4Statement,
  layoutC4Call,
  layoutC4Text,
  layoutC4Header,
  groupC4Units,
  keepsC4NullBlock,
  layoutC4BoundaryHead,
} from "./c4-layout.ts"
import type { C4Unit } from "./c4-layout.ts"
import { findCommentEndEdits, findLayoutEnd } from "./layout.ts"
import { indentationOf, printAsWritten } from "./lines.ts"
import { findTouchingCommentSpaces } from "./kept-comment-space.ts"
import type { Source } from "./source.ts"
import {
  isCommentLine,
  findFirstIndex,
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokenAt,
  findTokensBetween,
  findTriviaAt,
  isLineSeparator,
  findTriviaBetween,
  isWhitespace,
} from "./source.ts"
import { readGapElement } from "./gap.ts"

/** Whether the `}` of the boundary stands on the line where `unit` ends. */
function closesOnLineOf(
  source: Source,
  boundary: C4BoundaryStatement,
  unit: C4Unit,
): boolean {
  return (
    lineStartOf(source, unit.range[1] - 1) ===
    lineStartOf(source, boundary.range[1] - 1)
  )
}

/**
 * Read a separator that the layout prints as a line break as a line feed
 * before deciding what stays on either line: one that starts a printed comment
 * line (docs/c4.md, Comments and Empty description blocks), and one after a
 * description block on the line of the next statement (see
 * `separatorAfterBlock`). Only gaps that the layout formats count: inside an
 * empty block before a boundary body, or after a description that ends its
 * unit. An empty block attached to the description keeps the gap inside it.
 */
export function breakC4DescriptionLines(
  source: Source,
  options?: ParserOptions<MermaidAst>,
): string | undefined {
  const diagram = source.root.body
  if (diagram.type !== "C4Diagram") return undefined
  const regions = c4CommentLines(source)
  if (regions.length === 0 && source.ignoredSemicolons.size === 0) {
    return undefined
  }
  const indents = options === undefined || indentationOf(options, 1) !== ""
  const breaks: number[] = []
  const spaces: number[] = []
  const rules = blockRules(source, indents)
  const kept = keptLinesOfBlock(source, rules)

  /**
   * The directives that start the line of the next statement go with it where
   * that statement starts a kept stretch (see `startsKeptStretch`). Only its
   * indentation can lie beyond the first segment: a separator between
   * directives stays in the gap.
   */
  function gapEndBefore(next: C4Unit, offset: number): number {
    const [start] = next.range
    if (
      lineStartOf(source, start) <= offset ||
      !startsKeptStretch(source, kept, rules, next)
    )
      return start
    const content = findContentStart(source, start)
    const segmentEnd = semicolonSegmentEnd(source, content)
    return source.text.slice(segmentEnd, start).trim() === "" ? content : start
  }

  /** The separator before the first comment in a gap, if it prints a break. */
  function printedBreakIn(start: number, end: number): number | undefined {
    const region =
      regions[findFirstIndex(regions, (item) => item.start > start)]
    if (region === undefined || region.comment.range[0] >= end) return undefined
    const offset = region.start - 1
    const { element } = readGapElement(source, offset)
    return element.kind === "whitespace" && element.breaksLine
      ? offset
      : undefined
  }

  /**
   * The first U+2028 or U+2029 after `block`, a description block with a text
   * that shares its line with the statement at `next`, where the line up to it
   * holds a `;` that the line rule ignores and no comment stands before that
   * statement. It is printed as a line break, so the block is judged on the
   * line that it is printed on (docs/compatibility.md, A description block on
   * one line). A line feed between the two, outside a directive, ends the line
   * of the block already.
   */
  function separatorAfterBlock(
    block: C4Statement,
    next: number,
  ): number | undefined {
    const [start, end] = block.range
    const { comments } = source.root
    const comment =
      comments[findFirstIndex(comments, ({ range }) => range[0] >= end)]
    if (comment !== undefined && comment.range[0] < next) return undefined
    let separator: number | undefined
    let offset = end
    while (offset < next) {
      // A character inside a directive is text of the directive.
      const { element, end: after } = readGapElement(source, offset)
      if (element.kind === "lineTerminator") return undefined
      if (isLineSeparator(source.text[offset])) separator ??= offset
      offset = after
    }
    if (separator === undefined) return undefined
    const holdsIgnored = findTokensBetween(source, start, separator).some(
      (token) => source.ignoredSemicolons.has(token.range[0]),
    )
    return holdsIgnored ? separator : undefined
  }

  /**
   * Reads each U+2028 or U+2029 of the gap after the statement that ends at
   * `end` as the gap prints it, a line break or a space, where the character
   * puts a comment line on the line of that statement: the statement, and the
   * directives between two of the characters, are then judged on the lines that
   * they are printed on (docs/c4.md, Comments). Only the ordinary gap with
   * directives after that comment line, before the next statement, the `}` of a
   * boundary, or the end of the text, prints them so.
   */
  function readDirectiveGap(end: number): void {
    const start = semicolonSegmentEnd(source, end - 1)
    const next = findStructuralToken(source, start)
    // The directives at the start of the line of the next statement go with it.
    const nextStart =
      next === undefined
        ? source.text.length
        : lineStartOf(source, next.range[0]) > end
          ? findContentStart(source, next.range[0])
          : next.range[0]
    const region = regions[findFirstIndex(regions, (item) => item.start > end)]
    if (
      region === undefined ||
      region.comment.range[0] >= nextStart ||
      !isCommentLine(source.text, source.root, region.comment) ||
      !findTriviaBetween(source, region.comment.range[1], nextStart).some(
        (item) => item.type === "Directive",
      ) ||
      c4KeptGapEnd(source, start, nextStart, next !== undefined, indents) !==
        undefined
    )
      return
    let sharesLine = false
    // Several characters in a row are one line break.
    let startsLine = false
    let offset = start
    while (offset < nextStart) {
      const { element, end: after } = readGapElement(source, offset)
      if (element.kind === "lineTerminator") {
        if (!sharesLine) return
        startsLine = true
      } else if (isLineSeparator(source.text[offset])) {
        sharesLine = true
        if (
          element.kind === "whitespace" &&
          element.breaksLine &&
          !startsLine
        ) {
          breaks.push(offset)
          startsLine = true
        } else spaces.push(offset)
      } else if (element.kind === "item") startsLine = false
      offset = after
    }
  }

  /** Visit the same units and boundary headers that the C4 printer lays out. */
  function visit(parent: C4Diagram | C4BoundaryStatement): void {
    if (parent.type === "C4BoundaryStatement") {
      for (const block of parent.beforeBody) {
        if (keepsC4NullBlock(source, block)) continue
        const offset = printedBreakIn(...block.range)
        if (offset !== undefined) breaks.push(offset)
      }
    }
    const units = groupC4Units(source, parent.body)
    for (const [index, unit] of units.entries()) {
      for (const statement of unit.statements) {
        if (statement.type === "C4BoundaryStatement") visit(statement)
      }
      const last = unit.statements.at(-1)
      const next = units[index + 1]
      if (last?.type !== "C4AccDescrBlockStatement" || last.value === null) {
        if (last !== undefined) readDirectiveGap(last.range[1])
        continue
      }
      if (next !== undefined) {
        const separator = separatorAfterBlock(last, next.range[0])
        if (separator !== undefined) breaks.push(separator)
      }
      // A closing brace keeps the lines before it as written where it follows
      // the comment at once, or stands on the line of the statement after the
      // comment (docs/c4.md, Comments). Only a gap before another unit or at
      // the end of the diagram is independent.
      if (
        parent.type === "C4BoundaryStatement" &&
        (next === undefined || closesOnLineOf(source, parent, next))
      )
        continue
      const offset = printedBreakIn(
        last.range[1],
        next?.range[0] ?? source.text.length,
      )
      if (offset === undefined) continue
      const gapEnd = next === undefined ? undefined : gapEndBefore(next, offset)
      if (
        c4SeparatorBeforeComment(source, offset, indents, gapEnd) ===
        "breaks-line"
      )
        breaks.push(offset)
    }
  }

  visit(diagram)
  // A line of only `%%`, and one that starts with `%%{`, are no comment lines,
  // so the gap would leave them on the line of what stands before them. Each is
  // printed on a line of its own where a comment line is: before a `{`, at the
  // end of the text, and after a brace where `separatorAfterBrace` breaks the
  // line (docs/c4.md, Comments).
  for (const { comment, start } of regions) {
    const offset = start - 1
    if (
      isCommentLine(source.text, source.root, comment) ||
      !isLineSeparator(source.text[offset]) ||
      findTokenAt(source, offset) !== undefined
    ) {
      continue
    }
    const next = findStructuralToken(source, comment.range[1])
    if (
      next === undefined ||
      next.value === "{" ||
      c4SeparatorBeforeComment(source, offset, indents) === "breaks-line"
    ) {
      breaks.push(offset)
    }
  }
  // Where the next unit after a `{` is an empty block on a later line, the
  // comment stays on the line of the `{`, as it does without the character
  // before it (docs/c4.md, Boundary bodies).
  for (const { comment } of regions) {
    const brace = findStructuralTokenEndingBefore(source, comment.range[0])
    if (
      brace === undefined ||
      c4SeparatorBeforeComment(source, comment.range[0], indents) !==
        "takes-space"
    ) {
      continue
    }
    for (let offset = brace.range[1]; offset < comment.range[0]; offset++) {
      const trivia = findTriviaAt(source, offset)
      // A character inside a directive is text of the directive, and the
      // comments after the first one stay on their lines.
      if (trivia?.type === "Comment") break
      if (trivia === undefined && isLineSeparator(source.text[offset]))
        spaces.push(offset)
    }
  }
  if (breaks.length === 0 && spaces.length === 0) return undefined
  const characters = source.text.split("")
  for (const offset of spaces) characters[offset] = " "
  for (const offset of breaks) {
    for (const position of findBlanksAfterKeptComment(source, offset))
      characters[position] = ""
  }
  for (const offset of breaks) characters[offset] = "\n"
  return characters.join("")
}

/**
 * The whitespace at the start and at the end of each line between a comment that
 * mermaid.js does not remove, one of only `%%` or one that starts with `%%{`,
 * and the line of the next unit after `offset`. Such a comment takes the line
 * feeds right after it, and a line feed after whitespace would count as another
 * line break, which mermaid.js rejects there. The printer leaves the whitespace
 * out, so the text with the line break is read without it too (docs/c4.md,
 * Trailing whitespace).
 */
function findBlanksAfterKeptComment(
  source: Source,
  offset: number,
): readonly number[] {
  const { text, root } = source
  const next = findStructuralToken(source, offset)
  const end = next?.range[0] ?? text.length
  const comment = findTriviaBetween(source, offset, end).find(
    (item) => item.type === "Comment" && !isCommentLine(text, root, item),
  )
  if (comment === undefined) return []
  // The indentation of the next unit is no such whitespace.
  const readEnd = next === undefined ? end : text.lastIndexOf("\n", end - 1) + 1
  const positions: number[] = []
  let position = comment.range[1]
  while (position < readEnd) {
    const trivia = findTriviaAt(source, position)
    if (trivia !== undefined) {
      position = trivia.range[1]
      continue
    }
    const start = position
    while (
      position < readEnd &&
      text[position] !== "\n" &&
      isWhitespace(text[position])
    )
      position++
    if (
      text[start - 1] === "\n" ||
      text[position] === "\n" ||
      position === text.length
    ) {
      for (let blank = start; blank < position; blank++) positions.push(blank)
    }
    if (text[position] === "\n") position++
  }
  return positions
}

/** Prints C4's braced statement tree with the shared block machinery. */
export function printC4(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "C4Diagram")
    throw new Error(`prettier-plugin-mmd: ${diagram.type} is no C4 diagram`)
  const headerLayout = layoutC4Header(source, diagram)
  const rules = blockRules(source, indentationOf(options, 1) !== "")
  const block = printStatements(source, options, rules, diagram.body, 1, {
    start: findLayoutEnd(headerLayout),
    end: source.text.length,
    isTopLevel: true,
  })
  return printDiagramBlock(
    source,
    openingLine(printLine(source, options, headerLayout, 0), block, false),
    block,
    options,
  )
}

/** Prints a statement's layout at its structural depth. */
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

/** Recurses only through boundary bodies; null blocks remain statements. */
function printStatements(
  source: Source,
  options: ParserOptions<MermaidAst>,
  rules: BlockRules<C4Unit>,
  statements: readonly C4Statement[],
  depth: number,
  bounds: Omit<BlockBounds<C4Unit>, "statements">,
): PrintedBlock {
  const units = groupC4Units(source, statements)
  return printBlock(
    units.map((unit) =>
      unit.statements.map((statement, index) => {
        const previous = unit.statements[index - 1]
        const before =
          previous === undefined
            ? ""
            : source.text
                  .slice(previous.range[1], statement.range[0])
                  .includes("\n")
              ? printAsWritten(source, previous.range[1], statement.range[0])
              : printInlineGap(
                  source,
                  previous.range[1],
                  statement.range[0],
                  { atLineStart: false, atLineEnd: false },
                  (start) => styleRuleStretchEnd(source, start),
                )
        const classified = classifyC4Statement(statement)
        // The last statement of a line that holds an empty block and a block
        // before it (`accDescr {}accDescr {D}`) is printed with the colon too.
        const line =
          unit.statements.length > 1 && index === unit.statements.length - 1
            ? printAccessibilityLine(source, statement, [], {
                start: unit.range[0],
                keepsFollowing: keepsFollowingOnC4Line(
                  source,
                  rules.kept,
                  statement,
                ),
              })
            : undefined
        if (line !== undefined) return [before, line]
        if (classified.kind !== "boundary")
          return [
            before,
            printLine(
              source,
              options,
              classified.kind === "call"
                ? layoutC4Call(source, classified.statement, statement.range[1])
                : layoutC4Text(source, classified.statement),
              depth,
            ),
          ]
        const { opening, closing } = c4BoundaryBraces(
          source,
          classified.statement,
        )
        const head = layoutC4BoundaryHead(source, classified.statement)
        const headerLayout = head.layout
        const block = printStatements(
          source,
          options,
          {
            ...rules,
            keepsOpeningLine:
              headerLayout.joinedBefore?.has(opening.range[0]) !== true,
          },
          classified.statement.body.slice(head.blocks),
          depth + 1,
          {
            start: head.end,
            end: closing.range[0],
            isTopLevel: false,
          },
        )
        const header = openingLine(
          printLine(source, options, headerLayout, depth),
          block,
          false,
        )
        return [
          before,
          printClosedBlock(header, block, closing.value, depth, options),
        ]
      }),
    ),
    source,
    { statements: units, ...bounds },
    rules,
  )
}

/**
 * Whether what follows the last statement of a C4 unit stays on its printed
 * line: the shared block printer extends the stretch through the rest of the
 * segment that the unit ends on when that line is kept. Otherwise, following
 * units go to lines of their own; C4 has no rule that attaches them by their
 * gaps (docs/compatibility.md, A description block on one line).
 */
function keepsFollowingOnC4Line(
  source: Source,
  kept: KeptLines,
  statement: C4Statement,
): boolean {
  const end = statement.range[1]
  const line = lineStartOf(source, end - 1)
  if (!kept.joined.has(line) && !kept.verbatim.has(line)) return false
  if (!kept.unjoined?.has(line)) return true
  const after = findStatementAfter(source, end)
  return after !== undefined && after < semicolonSegmentEnd(source, end)
}

/** C4 drops no statements or semicolons; protected gaps keep recovery lines. */
function blockRules(source: Source, indents: boolean): BlockRules<C4Unit> {
  return {
    ...c4StatementLines(source, indents),
    printedEnd: (unit) => unit.range[1],
    lineEndStatementOf: (unit) => unit.statements[unit.statements.length - 1],
    holdsStatements: (unit) =>
      unit.statements.some(
        (statement) => classifyC4Statement(statement).kind === "boundary",
      ),
    isDroppedAtTopLevel: () => false,
    onlyStatementOf: (unit) =>
      unit.statements.length === 1
        ? { statement: unit.statements[0], head: "" }
        : undefined,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: true,
    keptGapEnd: (start, end, before) =>
      c4KeptGapEnd(source, start, end, before, indents),
    keptGapEdits: (range) =>
      [
        ...findCommentEndEdits(source, range),
        ...findC4DirectiveEndEdits(source, range),
        ...findTouchingCommentSpaces(source, range[0]).map((edit) => ({
          range: edit.range,
          replacement: edit.text,
        })),
      ].sort((a, b) => a.range[0] - b.range[0]),
    keptInlineGapEnd: (start) => styleRuleStretchEnd(source, start),
    diagramLineEnd: (offset) => semicolonSegmentEnd(source, offset),
    // A block over several lines that holds a `;` keeps the whitespace at the
    // ends of its lines (docs/c4.md, Description blocks).
    writtenReplacements: (unit) =>
      unit.statements.flatMap((statement) =>
        source.text.slice(...statement.range).includes(";")
          ? []
          : findDroppedDescriptionLineEnd(source, statement),
      ),
  }
}
