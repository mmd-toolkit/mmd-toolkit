import type {
  ErClassDefStatement,
  ErStyleStatement,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import { findNodes } from "./collections.ts"
import {
  findBreaksBesideTrivia,
  findKeptBreaks,
  holdsJoiningRegion,
  isDroppedSemicolon,
  joinsIntoUnreadDirectionLine,
  lineEndOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findTokenEndingBefore,
  findTriviaAt,
  findTriviaBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"
import type { Respelling } from "./spelling.ts"
import {
  standsBetweenCommaAndColon,
  styleUnitEdits,
  styleUnitsCanCompact,
} from "./statement-rules.ts"

/**
 * The first U+2028 or U+2029 outside comments and directives after the styles
 * of a `classDef` or `style` statement of an ER diagram start, where what
 * stands before it is spaced on a line that a comment line after such a
 * character joins, or undefined where the statement stays as it is: also where
 * the same statement without the character would keep its styles as they are
 * read, with a comment between two of them, or stay as written for a direction
 * line. The character stays, with what follows it, since mermaid.js reads the
 * next line as more of the style (docs/er.md, Attribute spacing).
 */
export function findJoinedStylesSeparator(
  source: Source,
  statement: ErClassDefStatement | ErStyleStatement,
): number | undefined {
  const [start, end] = statement.range
  if (
    // Also a region inside a style, which leaves the statement around the
    // styles laid out as any other.
    !holdsJoiningRegion(source, start, end, () => true) ||
    holdsKeptSemicolon(source, start, end)
  )
    return undefined
  let separator = statement.styles.at(0)?.range[0] ?? end
  // One in a comment or a directive is none of the text that runs on into the
  // next line.
  while (separator < end) {
    const item = findTriviaAt(source, separator)
    if (item !== undefined) separator = item.range[1]
    else if (isLineSeparator(source.text[separator])) break
    else separator++
  }
  if (separator >= end) return undefined
  const stylesStart = statement.styles[0].range[0]
  const lastStart = statement.styles[statement.styles.length - 1].range[0]
  if (
    findTriviaBetween(source, stylesStart, Math.min(separator, lastStart)).some(
      (trivia) => trivia.type === "Comment",
    ) ||
    // The same question as the layout asks before it joins the lines.
    joinsIntoUnreadDirectionLine(
      source,
      [start, separator],
      stylesBefore(statement, separator),
      findKeptBreaks(source, start, separator),
      lineEndOf(source, start),
    )
  )
    return undefined
  // A directive between the `,` that starts a style and its `:`, with only
  // spaces, tabs, and removed text around it, leaves the styles as written, as
  // on any line (docs/er.md, Styles and classes).
  if (
    findTriviaBetween(source, stylesStart, separator).some(
      (trivia) =>
        trivia.type === "Directive" &&
        standsBetweenCommaAndColon(
          source,
          trivia.range,
          findBreaksBesideTrivia(source, stylesStart, separator),
        ),
    )
  )
    return undefined
  // Each is asked about alone, without the character, since a comment can
  // stand between two of them.
  return stylesBefore(statement, separator).every((style) => {
    const [from, to] = style.range
    const until = Math.min(to, separator)
    // A directive inside a style stays with its whitespace.
    return (
      findTriviaBetween(source, from, until).every(
        (trivia) => trivia.type !== "Directive",
      ) &&
      styleUnitsCanCompact(source, from, until, [
        { ...style, range: [from, until] },
      ])
    )
  })
    ? separator
    : undefined
}

/**
 * The styles that start before the character, which is read with the style
 * that holds it, so that a run of spaces and tabs before it is one between two
 * words of the style.
 */
function stylesBefore(
  statement: ErClassDefStatement | ErStyleStatement,
  separator: number,
) {
  return statement.styles
    .filter((style) => style.range[0] < separator)
    .map((style) => ({
      ...style,
      range: [
        style.range[0],
        Math.min(style.range[1], separator + 1),
      ] satisfies Range,
    }))
}

/**
 * Records the spacing of the styles before the first U+2028 or U+2029 of the
 * statements that `findJoinedStylesSeparator` finds: inside each style as on
 * any other line, and, for a statement that is printed as written, one space
 * after each `,` between two styles where only whitespace and the `,` stand
 * between them (docs/er.md, Attribute spacing).
 */
export function findErJoinedStyleRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  for (const statement of findNodes(source.root, isStyled)) {
    const separator = findJoinedStylesSeparator(source, statement)
    if (separator === undefined) continue
    const styles = stylesBefore(statement, separator)
    for (const [index, { range }] of styles.entries()) {
      for (const edit of styleUnitEdits(source, range)) {
        const [editStart, editEnd] = edit.range
        // No space is added before the character where none is written.
        const adds =
          editEnd === separator && !isSpaceOrTab(source.text[editEnd - 1])
        record(
          editStart,
          editEnd,
          adds ? edit.replacement.trimEnd() : edit.replacement,
        )
      }
      const next = statement.styles[index + 1]
      if (next === undefined) continue
      // The `,` after the style, whose next style can stand past the
      // character.
      const to = Math.min(next.range[0], separator)
      let commas = 0
      let offset = range[1]
      for (; offset < to; offset++)
        if (source.text[offset] === ",") commas++
        else if (!isWhitespace(source.text[offset])) break
      if (offset < to || commas !== 1) continue
      const followed = to === next.range[0] || isSpaceOrTab(source.text[to - 1])
      record(range[1], to, followed ? ", " : ",")
    }
  }

  /** Records one respelling where no other one, of a color, stands in it. */
  function record(from: number, to: number, text: string): void {
    for (let offset = from; offset < to; offset++) if (found.has(offset)) return
    if (source.text.slice(from, to) !== text) found.set(from, { end: to, text })
  }
}

/** Whether `node` is a statement that holds styles. */
function isStyled(node: Node): node is ErClassDefStatement | ErStyleStatement {
  return node.type === "ErClassDefStatement" || node.type === "ErStyleStatement"
}

/**
 * Whether the text of a `classDef` or `style` statement at `[start, end)`
 * holds a `;` other than an ending one that the printer drops.
 */
export function holdsKeptSemicolon(
  source: Source,
  start: number,
  end: number,
): boolean {
  const last = findTokenEndingBefore(source, end)
  const printedEnd =
    last?.value === ";" && isDroppedSemicolon(source, last.range[0])
      ? last.range[0]
      : end
  return source.text.slice(start, printedEnd).includes(";")
}
