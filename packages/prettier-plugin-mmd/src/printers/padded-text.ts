import type { Range } from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import type { TextEdit } from "./layout.ts"
import { isLineBreak } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findDirectiveRangeStartingAt,
  isSpaceOrTab,
  isWhitespace,
  skipBlanks,
} from "./source.ts"
import { joiningChangesIgnoredSemicolon } from "./kept-lines.ts"
import {
  findRespellings,
  printedStretch,
  writtenWithRespellings,
} from "./spelling.ts"

/**
 * The printing of the texts of a mindmap or a kanban board where the spaces and
 * tabs at their ends are no part of what is drawn: the whitespace before and
 * after a shape, an icon, a class, and a shape text of nothing but whitespace
 * (docs/compatibility.md, Mindmap texts that are drawn the same). The padding
 * of a shape text and the whitespace at the end of a node text are drawn, so
 * they stay as written.
 */

/** The shape of a node, with the part that carries its text. */
export interface PaddedShape {
  readonly range: Range
  readonly label: {
    readonly kind: "text" | "string" | "markdown"
    readonly range: Range
  }
}

/** The text without the spaces and tabs at its ends. */
export function trimBlanks(text: string): string {
  return trimBlanksEnd(trimBlanksStart(text))
}

/** The text without the spaces and tabs at its end. */
export function trimBlanksEnd(text: string): string {
  let end = text.length
  while (end > 0 && isSpaceOrTab(text[end - 1])) end--
  return text.slice(0, end)
}

/**
 * The text of the range of a node text that a shape follows, without the `;`
 * that the line rule ignores at its end and the spaces and tabs around it:
 * mermaid.js removes the `;`, and the text is the same as where the `;`
 * stands between the text and the shape. A text that does not end so is
 * returned as written.
 */
export function withoutIgnoredSemicolonsEnd(
  source: Source,
  range: Range,
): string {
  let end = range[1]
  let crossed = false
  while (end > range[0]) {
    if (source.ignoredSemicolons.has(end - 1)) crossed = true
    else if (!isSpaceOrTab(source.text[end - 1])) break
    end--
  }
  return source.text.slice(range[0], crossed ? end : range[1])
}

/** The text without the spaces and tabs at its start. */
export function trimBlanksStart(text: string): string {
  let start = 0
  while (start < text.length && isSpaceOrTab(text[start])) start++
  return text.slice(start)
}

/**
 * Whether the text of a line from `start` to `end` can be printed without the
 * padding of its texts: it stands on one line, holds no comment and no
 * directive, and nothing but whitespace follows it on its line, up to its end
 * or to a comment line that starts after a U+2028 or a U+2029, which is printed
 * on a line of its own. Every whitespace character there is dropped from the
 * printed line, U+2028 and U+2029 too, so the next formatting reads the line
 * without it.
 */
export function isPlainLine(
  source: Source,
  start: number,
  end: number,
): boolean {
  const lineFeed = source.text.indexOf("\n", end)
  const lineEnd = lineFeed === -1 ? source.text.length : lineFeed
  const next = skipBlanks(source, end, lineEnd, isWhitespace)
  const written = source.text.slice(start, end)
  return (
    (next === lineEnd ||
      source.commentRegions.some(([from]) => from >= end && from <= next)) &&
    !written.includes("\n") &&
    !written.includes("\u2028") &&
    !written.includes("\u2029") &&
    !written.includes("%%")
  )
}

/**
 * A line of an icon or a class: the text of the range `whole` with the part
 * `inner` trimmed; where `inner` holds nothing but spaces and tabs, it is one
 * space, which is the least that keeps the text (an empty one is rejected), and
 * undefined where it is one space already.
 */
export function printPaddedLiteral(
  source: Source,
  whole: Range,
  inner: Range,
): string | undefined {
  const written = source.text.slice(...inner)
  const text = trimBlanks(written) === "" ? " " : trimBlanks(written)
  if (text === written) return undefined
  return (
    source.text.slice(whole[0], inner[0]) +
    text +
    source.text.slice(inner[1], whole[1])
  )
}

/**
 * The shape with its text as written, except that a string whose quotes the
 * printer takes off is printed as the text, and a text of nothing but spaces
 * and tabs is printed as one space: the padding of a text is drawn once the
 * text reaches its maximum width (docs/compatibility.md, Mindmap texts that are
 * drawn the same).
 */
export function printShapeText(source: Source, shape: PaddedShape): string {
  const { label } = shape
  // A string whose quotes the printer takes off is printed as the text.
  const respelling = findRespellings(source).get(label.range[0])
  const text =
    respelling?.end === label.range[1]
      ? respelling.text
      : source.text.slice(...label.range)
  return (
    source.text.slice(shape.range[0], label.range[0]) +
    (label.kind === "text" && trimBlanks(text) === "" ? " " : text) +
    writtenWithRespellings(source, label.range[1], shape.range[1])
  )
}

/**
 * The text of an icon or a class with its words one space apart, without the
 * spaces and tabs at its ends: the words are read as a list of classes, so a
 * run draws as one space does (docs/compatibility.md, Mindmap texts that are
 * drawn the same). A text of nothing but spaces and tabs is one space.
 */
export function joinDecorationWords(written: string): string {
  const words = written
    .split("\t")
    .join(" ")
    .split(" ")
    .filter((word) => word !== "")
  return words.length === 0 ? " " : words.join(" ")
}

/**
 * The text of `whole` with the icon or the class at `inner` as
 * `joinDecorationWords` gives it, or undefined where it is written so.
 */
export function printDecoration(
  source: Source,
  whole: Range,
  inner: Range,
): string | undefined {
  const written = source.text.slice(...inner)
  const text = joinDecorationWords(written)
  if (text === written) return undefined
  return (
    source.text.slice(whole[0], inner[0]) +
    text +
    source.text.slice(inner[1], whole[1])
  )
}

/**
 * The edits of `collectDecorationWordEdits` for the icon at `range`, with one
 * space between the directives right after the `(` and the first word that they
 * touch (docs/compatibility.md, Mindmap texts that are drawn the same), and,
 * where `spacesDirectives`, those of `collectSpacesBesideDirectives`.
 */
export function collectIconWordEdits(
  source: Source,
  range: Range,
  spacesDirectives: boolean,
): TextEdit[] {
  const [from] = range
  const edits = collectDecorationWordEdits(source, range)
  if (spacesDirectives)
    appendItems(edits, collectSpacesBesideDirectives(source, range, true))
  let start = from
  let directive = findClosedDirectiveRangeEndingAt(source, start)
  while (directive !== undefined) {
    start = directive[0]
    directive = findClosedDirectiveRangeEndingAt(source, start)
  }
  if (
    start < from &&
    source.text[start - 1] === "(" &&
    !isWhitespace(source.text[from])
  )
    edits.push({ range: [from, from], replacement: " " })
  return edits.sort((a, b) => a.range[0] - b.range[0])
}

/**
 * The edits of `collectDecorationWordEdits` for the class at `range`, and those
 * of `collectSpacesBesideDirectives`.
 */
export function collectClassWordEdits(
  source: Source,
  range: Range,
): TextEdit[] {
  return [
    ...collectSpacesBesideDirectives(source, range, false),
    ...collectDecorationWordEdits(source, range),
  ]
}

/**
 * One space for the spaces and tabs beside the closed directives that stand
 * before the first word of the class or the icon at `[from, to)`, and, in an
 * icon, beside those after its last word too, where the run before the `)` goes
 * unless nothing else of the icon is left (docs/mindmap.md, Directives;
 * docs/kanban.md, Icons and classes). A run beside a line break stays, as
 * between two words. The runs between two words are those of
 * `collectDecorationWordEdits`, and the end of a class line has a rule of its
 * own (see `keptWithDirectiveEnd`).
 */
function collectSpacesBesideDirectives(
  source: Source,
  [from, to]: Range,
  isIcon: boolean,
): TextEdit[] {
  const edits: TextEdit[] = []
  // The edits since the last word: a word that follows takes them over.
  let pending: TextEdit[] = []
  let holdsWord = false
  let holdsBlank = false
  let followsDirective =
    findClosedDirectiveRangeEndingAt(source, from) !== undefined
  let offset = from
  while (offset < to) {
    const directive = findClosedDirectiveRangeStartingAt(source, offset)
    if (directive !== undefined) {
      followsDirective = true
      offset = directive[1]
      continue
    }
    // A directive that is not closed takes the rest of the text, and the run
    // before it stays.
    if (findDirectiveRangeStartingAt(source, offset) !== undefined) {
      if (pending.at(-1)?.range[1] === offset) pending.pop()
      break
    }
    if (!isWhitespace(source.text[offset])) {
      if (!holdsWord) appendItems(edits, pending)
      pending = []
      holdsWord = true
      followsDirective = false
      offset++
      continue
    }
    const end = skipBlanks(source, offset, to)
    if (end === offset) {
      holdsBlank = true
      offset++
      continue
    }
    const precedesDirective =
      findClosedDirectiveRangeStartingAt(source, end) !== undefined
    const endsText = end === to && !precedesDirective
    if (
      (followsDirective || precedesDirective) &&
      (isIcon || !endsText) &&
      !isLineBreak(source.text[offset - 1]) &&
      !isLineBreak(source.text[end])
    ) {
      const replacement = endsText && (holdsWord || holdsBlank) ? "" : " "
      if (source.text.slice(offset, end) !== replacement)
        pending.push({ range: [offset, end], replacement })
    }
    holdsBlank = true
    offset = end
  }
  if (isIcon || !holdsWord) appendItems(edits, pending)
  return edits
}

/**
 * The edits that print the words of the icon or the class at `[from, to)` one
 * space apart on a line that stays as written otherwise, such as one with a
 * comment or a directive (see `joinDecorationWords`). A run beside a closed
 * directive between two words is one space too, since mermaid.js reads the
 * words without the directive. The runs before the first word and after the last
 * one, those beside a line break, and what follows the start of a directive that
 * is not closed stay, but for the spaces and tabs that end the line after a
 * directive between two words (see `findEndBlanksAfterDirective`).
 */
export function collectDecorationWordEdits(
  source: Source,
  [from, to]: Range,
): TextEdit[] {
  const edits: TextEdit[] = []
  let afterWord: TextEdit[] = []
  let holdsWord = false
  let offset = from
  while (offset < to) {
    const directive = findClosedDirectiveRangeStartingAt(source, offset)
    if (directive !== undefined) {
      offset = directive[1]
      continue
    }
    if (findDirectiveRangeStartingAt(source, offset) !== undefined) break
    const character = source.text[offset]
    if (!isWhitespace(character)) {
      appendItems(edits, afterWord)
      afterWord = []
      holdsWord = true
      offset++
      continue
    }
    const end = skipBlanks(source, offset, to)
    if (
      holdsWord &&
      end > offset &&
      source.text.slice(offset, end) !== " " &&
      !isLineBreak(source.text[offset - 1]) &&
      !isLineBreak(source.text[end])
    ) {
      afterWord.push({ range: [offset, end], replacement: " " })
    }
    offset = Math.max(end, offset + 1)
  }
  const blanks = findEndBlanksAfterDirective(source, [from, to])
  if (blanks !== undefined) edits.push({ range: blanks, replacement: "" })
  return edits
}

/**
 * The spaces and tabs that end the line of the class at `[from, to)` where a
 * directive stands between two of its words. A directive that ends the line
 * leaves its own end to `keptWithDirectiveEnd`, which does not reach such a
 * line: the blanks are dropped as after a class without a directive
 * (docs/kanban.md, Trailing whitespace). Undefined where the line stays as
 * written for another reason: a `%%` outside the directives, a directive that
 * is not closed or holds a `;` or a line break, or a whitespace character that
 * is no space or tab before the blanks.
 */
function findEndBlanksAfterDirective(
  source: Source,
  [from, to]: Range,
): Range | undefined {
  if (to !== source.text.length && !isLineBreak(source.text[to]))
    return undefined
  let start = to
  while (start > from && isSpaceOrTab(source.text[start - 1])) start--
  if (start === to || isWhitespace(source.text[start - 1])) return undefined
  let holdsWord = false
  let afterDirective = false
  let isBetweenWords = false
  let offset = from
  while (offset < start) {
    const directive = findClosedDirectiveRangeStartingAt(source, offset)
    if (directive !== undefined) {
      const text = source.text.slice(...directive)
      if (text.includes(";") || [...text].some(isLineBreak)) return undefined
      afterDirective = holdsWord
      offset = directive[1]
      continue
    }
    if (source.text.startsWith("%%", offset)) return undefined
    if (!isWhitespace(source.text[offset])) {
      if (afterDirective) isBetweenWords = true
      holdsWord = true
    }
    offset++
  }
  return isBetweenWords ? [start, to] : undefined
}

/**
 * The line of an icon whose value runs over lines that can be one line, its
 * words one space apart: the value holds no `%%`, whose line would become
 * classes of the icon, and no U+2028 or U+2029, and nothing follows the line
 * of the icon on its last line. Undefined otherwise (docs/kanban.md,
 * Multi-line values, and docs/mindmap.md, Multi-line texts).
 */
export function joinDecorationLines(
  source: Source,
  whole: Range,
  inner: Range,
): string | undefined {
  const written = source.text.slice(...whole)
  if (
    !written.includes("\n") ||
    written.includes("%%") ||
    joiningChangesIgnoredSemicolon(source, ...whole) ||
    written.includes("\u2028") ||
    written.includes("\u2029") ||
    !isPlainLine(source, whole[1], whole[1])
  )
    return undefined
  const value = source.text
    .slice(...inner)
    .split("\r")
    .join(" ")
    .split("\n")
    .join(" ")
  return printedStretch(
    source,
    ...whole,
    source.text.slice(whole[0], inner[0]) +
      joinDecorationWords(value) +
      source.text.slice(inner[1], whole[1]),
  )
}
