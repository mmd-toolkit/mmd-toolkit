import type { Node, Range, Token } from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { canReadStyleColor } from "./attribute-selectors.ts"
import { appendItems, minOf } from "./collections.ts"
import type { FillOfLabel } from "./flowchart-link-styles.ts"
import type { TextEdit } from "./layout.ts"
import {
  editsBesides,
  expectToken,
  expectValue,
  keptAsWritten,
  replaceInAtoms,
  spansLinesThatCannotJoin,
} from "./layout.ts"
import {
  includesLineSeparator,
  takesSpaceAtLineEnd,
  takesSpaceBetweenDirectives,
} from "./gap.ts"
import type { StyleReading } from "./style-text.ts"
import {
  endsStyle,
  findStyleColon,
  holdsSeparatorBesideComma,
  holdsSeparatorsAtEndsOnly,
  holdsSeparatorsBesideColonOnly,
  isSpaceTabOrSeparator,
  isHexDigit,
  isInStyleRegion,
  readStyles,
  trimStyle,
  paddingBeforeParenthesisEdit,
  styleRunEdits,
} from "./style-text.ts"
import {
  collapseRunEdits,
  findTextEnd,
  isReachedByWhiteSpace,
  staysAsWritten,
  findTextStart,
  type TextStart,
} from "./text-runs.ts"
import {
  findBreaksBesideTrivia,
  isBlankBesideJoin,
  findLinesWithOwnSemicolons,
  isInsideStyleRuleStretch,
  lineEndOf,
  lineStartOf,
  endingSemicolonOf,
  isDroppedSemicolon,
  findLineFeedAfterDirective,
  holdsDirectionLineText,
  joiningChangesIgnoredSemicolon,
  printsSeparatorGapAsSpaces,
  holdsIgnoredSemicolon,
} from "./kept-lines.ts"
import { printAsWritten } from "./lines.ts"
import type { Source, Trivia } from "./source.ts"
import {
  findDirectiveEndingAt,
  findFirstIndex,
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokensBetween,
  findTriviaAt,
  findTriviaBetween,
  hasTriviaBesidesTrailingDirectives,
  holdsRemoved,
  previousRead,
  isAtLineEnd,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  skipRemoved,
  skipBlanksAndRemoved,
  skipBlanks,
  standsAgainst,
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  textRead,
} from "./source.ts"

/**
 * The gap rules of the statements that more than one diagram type has in
 * the same form: the lists of classes and names of the style context, the
 * direction line, and the accessibility statements. An ER diagram and a
 * requirement diagram read them with the same units, so they are printed
 * with the same rules (docs/er.md and docs/requirement.md). A rule is
 * stated by the start of the atom after the gap (see `GapRule`).
 */

/**
 * Adds the rules of a list of classes after `:::`: the `:::`, the first class,
 * and each `,` touch what is before them, and each class after a `,` stands
 * after one space. The list lies after `start`.
 */
export function addClassListRules(
  source: Source,
  classes: readonly Node[],
  start: number,
  rules: Map<number, GapRule>,
): void {
  const last = classes.at(-1)
  if (last === undefined) return
  for (const [index, name] of classes.entries())
    rules.set(name.range[0], index === 0 ? "none" : "space")
  for (const token of findTokensBetween(source, start, last.range[1])) {
    if (
      isStructural(source, token) &&
      (token.value === ":::" || token.value === ",")
    ) {
      rules.set(token.range[0], "none")
    }
  }
}

/**
 * Adds the rules of the class after a `:::`: the `:::` touches what is before
 * it, and the class touches the `:::`, as in `A:::c`.
 */
export function addCssClassRules(
  source: Source,
  cssClass: Node,
  rules: Map<number, GapRule>,
): void {
  const separator = expectToken(
    findStructuralTokenEndingBefore(source, cssClass.range[0]),
    "the `:::` before a class",
  )
  expectValue(separator, ":::")
  rules.set(separator.range[0], "none")
  rules.set(cssClass.range[0], "none")
}

/**
 * Adds the rules of a list of names separated by `,`: the first name stands
 * after one space, each `,` touches the name before it, and each other name
 * stands after one space, as Prettier prints a comma.
 */
export function addNameListRules(
  source: Source,
  names: readonly Node[],
  rules: Map<number, GapRule>,
): void {
  const first = names.at(0)
  const last = names.at(-1)
  if (first === undefined || last === undefined) return
  rules.set(first.range[0], "space")
  for (const name of names.slice(1)) rules.set(name.range[0], "space")
  for (const token of findTokensBetween(
    source,
    first.range[1],
    last.range[0],
  )) {
    if (isStructural(source, token) && token.value === ",") {
      rules.set(token.range[0], "none")
    }
  }
}

/**
 * The rules of a `classDef` or `style` statement: its names are separated by
 * `,` followed by one space, and the first style stands after one space. The
 * default style/comma gaps follow the source. Safe ER and requirement units
 * instead use no space before a comma and one after it (docs/er.md and
 * docs/requirement.md, Styles and classes).
 */
export function styleStatementRules(
  source: Source,
  names: readonly Node[],
  styles: readonly Node[],
  compactStyles = false,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  addNameListRules(source, names, rules)
  rules.set(styles[0].range[0], "space")
  if (compactStyles) {
    for (let index = 1; index < styles.length; index++) {
      const comma = expectToken(
        findStructuralToken(source, styles[index - 1].range[1]),
        "the comma between styles",
      )
      rules.set(comma.range[0], "none")
      rules.set(styles[index].range[0], "space")
    }
  }
  return rules
}

/**
 * Where the atom of a style ends: its end, or, where the style ends with its
 * `:` and directives start its value before the `,`, the end of the last of
 * them, so that the whitespace between the `:` and them stays as written
 * (docs/er.md, Styles and classes).
 */
export function findStyleAtomEnd(source: Source, style: Node): number {
  let end = style.range[1]
  if (source.text[end - 1] !== ":") return end
  for (;;) {
    const next = skipBlanks(source, end, source.text.length)
    const trivia = findTriviaAt(source, next)
    if (trivia?.type !== "Directive") {
      return source.text[next] === "," ? end : style.range[1]
    }
    end = trivia.range[1]
  }
}

/**
 * Keep property and value text, changing only the first colon's padding and
 * the runs of spaces and tabs between the words of a style, which are printed
 * as one space (docs/er.md and docs/requirement.md, Styles and classes). A
 * style with a `:` at its start has no padding to set before it.
 */
export function printStyleUnitSpacing(source: Source, style: Node): Doc {
  const [start, end] = style.range
  const gap = findColonGap(source, start, end)
  if (gap === undefined) {
    // The whitespace beside a `:` that stays as written stays, as
    // `addWordGapEdits` leaves it.
    return printWordGaps(source, start, end, findStyleColon(source, start, end))
  }
  return [
    printWordGaps(source, start, gap.nameEnd),
    ":",
    gap.valueStart < end
      ? [" ", printWordGaps(source, gap.valueStart, end)]
      : "",
  ]
}

/**
 * The text at `[start, end)`, with each run of spaces and tabs that
 * `styleRunEdits` lists printed as one space, except a run beside `colon`.
 */
function printWordGaps(
  source: Source,
  start: number,
  end: number,
  colon = -1,
): Doc {
  const parts: Doc[] = []
  let position = start
  for (const { range, replacement } of styleRunEdits(source, start, end)) {
    if (colon !== -1 && (range[1] === colon || range[0] === colon + 1)) continue
    parts.push(printAsWritten(source, position, range[0]), replacement)
    position = range[1]
  }
  parts.push(printAsWritten(source, position, end))
  return parts
}

/**
 * Adds the edits that print each run of spaces and tabs between the words of a
 * style as one space, where the Db of mermaid.js either does not hold the
 * whitespace (it joins the words of a style that has no `:`) or holds it and
 * draws the figure without it (docs/compatibility.md, Styles that are drawn
 * the same). The whitespace next to the first `:` is the business of
 * `addColonEdit`, called before this, and stays as that edit leaves it. The
 * runs inside `keptParentheses` stay as written because an attribute selector can
 * read them. Other runs that `styleRunEdits` lists change, also where that edit
 * leaves the colon as written, as in one that starts with the `:`. Not the
 * whitespace at the ends of `range`, which is the business of the caller, which
 * keeps the whitespace after a backslash that ends a style.
 */
export function addWordGapEdits(
  source: Source,
  range: Range,
  edits: TextEdit[],
  keptParentheses: readonly Range[],
  joinsFormFeeds = false,
  reading?: StyleReading,
  keepsPadding = false,
): void {
  // The start of a style that goes on with a string, a comment, or `url(` of
  // the style before it lies inside it, and the runs there are characters of
  // it.
  const start = Math.max(range[0], reading?.continuedUntil ?? range[0])
  const end = range[1]
  const colon = reading?.colon ?? findStyleColon(source, start, end)
  const hasColon = colon !== -1
  const startsAfterWord = start > range[0]
  // A style that goes on with the `url(` of the style before it holds the
  // `)` of that `url(`.
  const closing =
    !keepsPadding &&
    reading?.startsInKeptRegion &&
    source.text[start - 1] === ")"
      ? paddingBeforeParenthesisEdit(source, range[0], start - 1)
      : undefined
  if (closing !== undefined && !inKeptParentheses(closing.range[0]))
    edits.push(closing)
  for (const edit of styleRunEdits(
    source,
    start,
    end,
    joinsFormFeeds,
    startsAfterWord,
    keepsPadding,
  )) {
    const [from, to] = edit.range
    if (inKeptParentheses(from)) continue
    if (hasColon && (to === colon || from === colon + 1)) continue
    if (!edits.some((other) => other.range[0] < to && from < other.range[1]))
      edits.push(edit)
  }

  /** Whether the whitespace at `offset` stands in kept parentheses. */
  function inKeptParentheses(offset: number): boolean {
    return keptParentheses.some(
      ([open, close]) => open < offset && offset < close,
    )
  }
}

/** Whether the printer drops the `;` that ends the statement after its styles. */
function endsWithDroppedSemicolon(
  source: Source,
  range: Range,
  styles: readonly Node[],
): boolean {
  const last = styles.at(-1)
  if (last === undefined) return false
  const semicolon = endingSemicolonOf(source, range, last)
  return semicolon !== undefined && isDroppedSemicolon(source, semicolon)
}

/**
 * Whether the printer puts a space after every `:` of a `classDef` or a `style`
 * statement from `start` to `end`: each style is spaced at the `:` of its key,
 * and no other `:` stands in the statement. On a line printed so, no `:` is
 * followed by a `#` before whitespace, so the line rule ignores no `;` of it
 * (see `findKeptBreaks`).
 */
export function printsEveryColonSpaced(
  source: Source,
  start: number,
  end: number,
  styles: readonly (Node | null)[],
): boolean {
  const written = styles.filter((style) => style !== null)
  if (written.length === 0 || written.length !== styles.length) return false
  let colons = 0
  for (
    let at = source.text.indexOf(":", start);
    at >= 0 && at < end;
    at = source.text.indexOf(":", at + 1)
  ) {
    colons++
  }
  // A directive can stand where a `:` is then not spaced.
  return (
    !holdsRemoved(source, start, written[written.length - 1].range[1]) &&
    colons === written.length &&
    written.every((style) =>
      source.text.slice(style.range[0], style.range[1]).includes(":"),
    ) &&
    styleUnitsCanCompact(source, start, end, written)
  )
}

/**
 * ER and requirement discard simple same-line style-unit padding. Keep
 * comments, a directive between a `,` and its `:` with only spaces, tabs, and
 * line breaks that are joined around it, physical/Unicode line
 * boundaries and complete semicolon-sensitive lines (a line that holds a `;` of
 * its own, not one that separates statements and is dropped) on their original
 * path (diagrams/er.md and diagrams/requirement.md, Style context). `ownLines`
 * is the lines that hold such a `;`, where the caller has read them.
 */
export function styleUnitsCanCompact(
  source: Source,
  start: number,
  end: number,
  styles: readonly Node[],
  formatsBesideDirectiveOrSemicolon = false,
  // Whether the U+2028 and U+2029 of a style let it be printed.
  readsSeparatorsOf?: (source: Source, style: Range) => boolean,
  ownLines?: ReadonlySet<number>,
): boolean {
  // The line breaks that stay beside a directive, found only where one is.
  let keptBreaks: ReadonlySet<number> | undefined
  // The line rule reads the whitespace between a `:` and a later `#`, so a `;`
  // that the printer keeps matters for the styles of a line that holds a `#`.
  // One that the printer drops from the end of the statement is none.
  const keptSemicolonCounts =
    !formatsBesideDirectiveOrSemicolon ||
    (source.text
      .slice(lineStartOf(source, start), lineEndOf(source, start))
      .includes("#") &&
      !endsWithDroppedSemicolon(source, [start, end], styles))
  return (
    styles.every((style) => {
      // A line break or a separator inside a directive is none of the style.
      const text = textRead(source, ...style.range)
      return (
        !text.includes("\n") &&
        ((!text.includes("\u2028") && !text.includes("\u2029")) ||
          readsSeparatorsOf?.(source, style.range) === true)
      )
    }) &&
    !(
      keptSemicolonCounts &&
      (ownLines ?? findLinesWithOwnSemicolons(source)).has(
        lineStartOf(source, start),
      )
    ) &&
    findTriviaBetween(
      source,
      formatsBesideDirectiveOrSemicolon
        ? (styles.at(0)?.range[0] ?? start)
        : start,
      formatsBesideDirectiveOrSemicolon
        ? (styles.at(-1)?.range[1] ?? end)
        : end,
    ).every(
      (trivia) =>
        trivia.type === "Directive" &&
        !standsBetweenCommaAndColon(
          source,
          trivia.range,
          (keptBreaks ??= findBreaksBesideTrivia(source, start, end)),
        ),
    )
  )
}

/**
 * Whether the directive at `range` stands between the `,` that starts a style
 * and the `:` of that style on the printed line, with only spaces, tabs, and
 * other removed text around it. A line break that is not in `keptBreaks` is
 * joined, so it is a space there.
 */
function standsBetweenCommaAndColon(
  source: Source,
  range: Range,
  keptBreaks: ReadonlySet<number>,
): boolean {
  let before = previousRead(source, range[0])
  while (isBlankOnPrintedLine(before)) before = previousRead(source, before)
  let after = skipRemoved(source, range[1])
  while (isBlankOnPrintedLine(after)) after = skipRemoved(source, after + 1)
  return source.text[before] === "," && source.text[after] === ":"

  /**
   * Whether the character at `offset` is a blank of the printed line: a space
   * or a tab, a line break that is joined, or the indentation after one.
   */
  function isBlankOnPrintedLine(offset: number): boolean {
    const character = source.text.charAt(offset)
    if (isSpaceOrTab(character)) return true
    if (character === "\n") return !keptBreaks.has(offset)
    // Only the side after a line feed is asked, which reads no gap.
    if (!isBlankBesideJoin(source, offset, offset, offset, true)) return false
    let lineFeed = previousRead(source, offset)
    while (isInlineWhitespace(source.text.charAt(lineFeed))) {
      lineFeed = previousRead(source, lineFeed)
    }
    return source.text[lineFeed] === "\n" && !keptBreaks.has(lineFeed)
  }
}

/** What the styles of a statement reach: what stays as written follows. */
export interface StyleListUse {
  /**
   * The styles are printed also where a directive stands outside them on their
   * line, and, on a line without a `#`, where the line holds a `;` that the
   * printer keeps (see `styleUnitsCanCompact`).
   */
  readonly formatsBesideDirectiveOrSemicolon?: boolean
  /** The statement is a `linkStyle` with link numbers. */
  readonly keepsSpaceBeforeFill?: boolean
  /**
   * The statement is a `linkStyle`, with link numbers or `default`: its styles
   * are the styles of links, which mermaid.js reads in more ways than the
   * styles of a node.
   */
  readonly isLinkStyle?: boolean
  /**
   * mermaid.js joins the styles of the statement with `;` as they are: a
   * `linkStyle`, the `style` of a block diagram, and the `style` and the
   * `classDef` of a class diagram.
   */
  readonly joinsStyles?: boolean
  /**
   * The names of the styles that mermaid.js puts in the style of the label of
   * a node by how they start: `color` and `text-align` in the `style` of a
   * block diagram, of a flowchart, and of a class diagram (see below). A style that starts with one of them keeps whether whitespace
   * stands before it, and whether whitespace stands between the name and the
   * `:`.
   */
  readonly labelStyleNames?: readonly string[]
  /**
   * Which of those styles keep whether whitespace stands between their name
   * and the `:`: `all`, the default; `first`, the first style of the statement
   * only; or `none`. A style after a `,` is printed with a space before it
   * unless it starts with a label name and the `:` (see `touchesWord`), and a
   * style that has whitespace before it is no style of the label, with the gap
   * before its `:` or without it. The first style of the statement has no `,`
   * before it to print a space after, so the gap decides whether it starts with
   * a label name and the `:`; in a class diagram it has whitespace before it
   * already.
   */
  readonly labelStyleGaps?: "all" | "first" | "none"
  /** The styles can reach a link: a `linkStyle`, a `classDef`. */
  readonly keepsGapAfterStroke?: boolean
  /**
   * The statement is a `linkStyle` of a flowchart whose styles some versions
   * that count put in the style of the label of a link, and which part of them
   * (see `keepsGapAfterFill` below).
   */
  readonly fillOfLabel?: FillOfLabel | null
  /**
   * A backslash escapes a `,`: `a\,b` is one style, and a space between the
   * backslash and a `,` decides that. Only the `classDef` of flowchart,
   * swimlane, agentflow, and treemap reads it so; the `style` and `linkStyle`
   * of the first three end a style at every `,`.
   */
  readonly escapesComma?: boolean
  /**
   * A run of spaces and tabs between the words of a style is printed as one
   * space (see `addWordGapEdits`): the `style`, `classDef`, and `linkStyle` of
   * class, block, state, flowchart, swimlane, agentflow, and treemap.
   */
  readonly collapsesWordGaps?: boolean
  /**
   * A form feed before a comment on the line belongs to the run of whitespace
   * there, which is printed as one space: every version of mermaid.js that
   * counts draws the same figure with it and without it. Not where a version
   * that counts reads the text as the words of another statement (the
   * `classDef` of a class diagram and the `style` of a state diagram in
   * 10.9.8; docs/compatibility.md, Whitespace at the end of a style).
   */
  readonly joinsFormFeeds?: boolean
  /**
   * The spaces and tabs just inside a parenthesis stay: the `style` of a state
   * diagram, which 10.9.8 reads as states and the description of one, and draws
   * as it is (docs/compatibility.md, Styles that are drawn the same).
   */
  readonly keepsParenthesisPadding?: boolean
  /**
   * The text of the last style reaches over the whitespace after it, as in a
   * treemap, where the style runs to the end of the line: that whitespace is
   * left out too.
   */
  readonly trimsEnd?: boolean
  /**
   * Whether the spaces and tabs before the first style are left out: set where
   * they are text of that style and the figure is drawn the same without them.
   * `keepsSpaceBeforeFill` and `isLinkStyle` hold for them too.
   */
  readonly trimsStart?: boolean
  /**
   * mermaid.js puts the styles of the statement in the style sheet of the
   * figure, where a style whose first `:` ends the selector of a rule is a
   * rule, and the text before the `{` is its selector: the `classDef` of a
   * block, a state, a treemap, and a class diagram, and the `style` of a class
   * diagram.
   * Whether whitespace stands before and after the `:` of such a style stays,
   * not the whitespace itself: a run of whitespace there is printed as one
   * space (`classDef k a  :  hover {color:red}` is printed
   * `classDef k a : hover {color:red}`). The styles are read as one text (see
   * `readStyles` and `addColonEdit`).
   */
  readonly readsRules?: boolean
  /**
   * mermaid.js keeps the whitespace around a `,` that a string holds, in the
   * text that reaches the figure, so that whitespace is a character of the
   * string and stays as written where this is set. Where it is not set, the
   * whitespace around such a `,` is printed as around any other, as mermaid.js
   * takes the whitespace at the ends of each style away: the `classDef` of a
   * block and a state diagram, and the `style` of a swimlane, an agentflow, and
   * a state diagram, which mermaid.js cuts at the `,`. The one exception is a
   * `style` of a state diagram that mermaid.js 10.9.8 reads as a state with a
   * description (see `readsStyleAsDescription`): it draws the `,` there as a
   * character of the description, so whether whitespace stands before and
   * after each `,` stays, a run becoming one space
   * (`style A content:'a ,  b   c'   x   y` is printed
   * `style A content: 'a , b   c' x y`). The runs and the `:` that the string
   * holds in the style after that `,` are characters of the string
   * and stay as written whether or not this is set; the text after the end of
   * such a string is outside it, so a run there is printed as one space. A
   * statement that reads no rules (see `readsRules`) is read for its strings,
   * comments, and `url(` (see `readWithoutRules`). The whitespace around a
   * `,` inside a comment, a `url(`, or parentheses kept for an attribute
   * stays as written whether or not this is set (docs/class.md, Whitespace
   * between tokens, and docs/compatibility.md, Colors that are drawn the same).
   */
  readonly keepsStringGaps?: boolean
  /**
   * mermaid.js 10.9.8 reads the statement as a class and its member where the
   * styles hold one `:`, and draws the text after the `:` as the member, so the
   * whitespace around every `,` of that text is drawn: the `classDef` of a
   * class diagram. Whether whitespace stands before a `,` and after it stays,
   * and a run of spaces and tabs is printed as one space, which 10.9.8 draws
   * the same. Not where the styles hold a second `:`, which 10.9.8 rejects (see
   * `holdsOneColon`).
   */
  readonly readsMemberText?: boolean
  /**
   * mermaid.js takes the whitespace before the `:` of the first style away
   * before it puts the style in the style sheet: the `style` of a class
   * diagram. No whitespace before the `:` of the first style belongs to a
   * selector, and a rule is drawn there only where no whitespace follows the
   * `:`, so the first style is printed as any other where whitespace follows
   * its `:` (see `addColonEdit`). Only with `readsRules`.
   */
  readonly dropsGapBeforeFirstColon?: boolean
  /**
   * The statement is a `style` of a state diagram: a U+2028 or U+2029 beside
   * the `:` of a style goes away with the spaces and tabs there, and does not
   * keep the styles as written (see `holdsSeparatorsBesideColonOnly`).
   */
  readonly readsSeparators?: boolean
  /**
   * The statement is a `classDef` of a block diagram: a U+2028 or U+2029 at an
   * end of a style goes away with the spaces and tabs there, and does not keep
   * the styles as written (see `holdsSeparatorsAtEndsOnly`).
   */
  readonly trimsSeparators?: boolean
}

/**
 * Whether a style keeps whether whitespace stands between its label name and
 * the `:` (see `StyleListUse.labelStyleGaps`).
 */
function keepsLabelStyleGap(
  gaps: NonNullable<StyleListUse["labelStyleGaps"]>,
  isFirst: boolean,
): boolean {
  return gaps === "all" || (gaps === "first" && isFirst)
}

/**
 * Reads the styles of a statement, keeping the whitespace in the parentheses
 * whose text an attribute selector can compare, as it keeps the case of a hex
 * color there (see `canReadStyleColor`). The `(` belongs to one style of the
 * tree even when a `,` in the parentheses starts another.
 */
export function readStyleList(
  source: Source,
  statement: Node["type"],
  styles: readonly Node[],
  escapesComma = false,
): readonly StyleReading[] {
  const first = styles.at(0)
  const last = styles.at(-1)
  if (first === undefined || last === undefined) return []
  const [from, to] = [first.range[0], last.range[1]]
  return readStyles(source, from, to, escapesComma, (open) => {
    const index = findFirstIndex(styles, (style) => style.range[1] > open)
    return canReadStyleColor(source, statement, styles[index].range[0], open)
  })
}

/**
 * Prints the styles of a `classDef`, `style`, or `linkStyle` statement in the
 * form of ER and requirement: no whitespace before the first `:` of a style,
 * one space after it where the value is not empty, no whitespace before a `,`
 * and one space after it. mermaid.js draws the same figure whatever the
 * whitespace there: it takes the whitespace around the name and the value of a
 * style away before it makes the CSS of the figure (docs/flowchart.md,
 * Whitespace between tokens), except in the selector of a rule (see
 * `readsRules` below), around a `,` that a string, a comment, or `url(` holds
 * (see `keepsStringGaps`), and around the `,` of a `classDef` of a class
 * diagram whose styles hold one `:` (see `readsMemberText`). The Db keeps the
 * whitespace in the styles, so it changes (see
 * `styleDbForFormattingComparison`). The styles lie in the atoms as written,
 * and the edits are made in the atoms that hold them: where the layout makes
 * each style an atom of its own, the commas between them are the business of
 * the gap rules (see `replaceInAtoms`).
 *
 * `keepsSpaceBeforeFill` is set for a `linkStyle` with link numbers. Where no
 * style of such a statement starts with `fill`, mermaid.js adds `fill:none` to
 * the styles of the link, and a style that starts with whitespace does not
 * start with `fill`, so a style that starts with `fill` keeps whether
 * whitespace stands before it, a run of whitespace becoming one space.
 *
 * `keepsGapAfterStroke` is set for the statements whose styles can reach a
 * link. mermaid.js looks for `stroke:` in the styles of a link to colour its
 * arrowheads, so a name that ends with `stroke` keeps whether whitespace stands
 * between it and the `:`, a run of whitespace becoming one space
 * (docs/compatibility.md, Styles that are drawn the same).
 *
 * `isLinkStyle` is set for a `linkStyle`, whose styles mermaid.js reads as the
 * styles of a link in two more ways (docs/compatibility.md, Styles that are
 * drawn the same):
 *
 * - Where the look is `handDrawn`, it takes the first style of a link that
 *   starts with `stroke:` as the colour of its arrowheads and defines an
 *   arrowhead of that colour; a style that starts with whitespace does not
 *   start with `stroke:`. So a style that starts with `stroke:` keeps whether
 *   whitespace stands before it, as for `fill`, a run of whitespace becoming
 *   one space.
 * - It takes the colour of an arrowhead from the first `stroke:` of the styles
 *   of a link and the characters after it up to a `;`, and draws no colour
 *   where they are whitespace only: the next `stroke:` is not tried. So a
 *   style with a name that ends with `stroke` and a value of spaces and tabs
 *   only keeps that value, as one space (see `hasBlankStrokeValue` and
 *   `blankValueEdits`), and the value reaches up to the `,` after it. The gap
 *   after that `,` follows the rules above.
 *
 * `fillOfLabel` is set for a `linkStyle` of a flowchart. Some versions that
 * count make the style of the label of a link from the styles of the link and
 * put `color:` in the place of the first `fill:` in it (`first-fill`), or in
 * the first style only (`first-style`, in a swimlane diagram), so a name that
 * ends with `fill` keeps whether whitespace stands between it and the `:`, a
 * run of whitespace becoming one space: with the gap, the label keeps the
 * `fill`, and without it, the label has `color`. Where the part is the first
 * `fill:`, a style after a style that has `fill:` in its text uses the one
 * form, and where it is the first style, so does every style but the first.
 *
 * `labelStyleNames` is set for the `style` of a block diagram, of a flowchart,
 * and of a class diagram. mermaid.js puts a style that starts with `color:` or
 * `text-align:` in the style of the label of a node and every other style in
 * the style of its shape (a block arrow takes the style of its label as it
 * is), in a block diagram, and, in a version that counts, in a flowchart (both
 * names) and in a class diagram (both). A style that starts with whitespace, or has
 * whitespace between its name and the `:`, does not start so. So such a style
 * keeps whether whitespace stands before it, and between the name and the `:`,
 * a run of whitespace becoming one space (docs/compatibility.md, Styles that
 * are drawn the same; Forms kept for versions of mermaid.js that count).
 *
 * `readsRules` is set for the statements whose styles reach the style sheet of
 * the figure as one text. A style whose first `:` ends the selector of a rule
 * keeps whether whitespace stands before the `:` and after it, a run of
 * whitespace becoming one space, and every other style is printed as above (see
 * `readStyles`; docs/compatibility.md, Styles that are drawn the same).
 * `dropsGapBeforeFirstColon` adds the statement whose first style loses the
 * whitespace before its `:` in mermaid.js, so that such a first style is
 * printed as above where whitespace follows its `:`.
 *
 * `readsMemberText` is set for the `classDef` of a class diagram. mermaid.js
 * 10.9.8 draws the text after the `:` of a `classDef` whose styles hold one `:`
 * as the member of a class, so the whitespace around each `,` of it is drawn:
 * whether whitespace stands before a `,` and after it stays, a run of spaces
 * and tabs becoming one space (docs/class.md, Whitespace between tokens; see
 * `holdsOneColon`).
 *
 * `joinsStyles` is set for the statements whose styles mermaid.js joins with
 * `;` into one CSS text without taking their whitespace away: a `linkStyle`
 * (the path of a link), the `style` of a block diagram (a block arrow and a
 * group), and the `style` and the `classDef` of a class diagram (the box of a
 * class: a `classDef` that stands after the class it is put on adds its styles
 * to those of the class as they are). A backslash at the end of a style
 * escapes the `;` that follows, and the styles after it are lost. So a style
 * that ends with a backslash (see `endsWithEscape`) keeps whether whitespace
 * stands after it, a run of whitespace becoming its first character. The
 * `style` of a node of the other diagram types and their `classDef` are not
 * joined so: mermaid.js takes the whitespace at their ends away first.
 *
 * Where `collapsesWordGaps` is set, a run of spaces and tabs between the words
 * of a style is printed as one space, whether the style has a `:` or not
 * (`addWordGapEdits`). Where `trimsStart` is set, the spaces and tabs before
 * the first style are left out, except where mermaid.js reads them
 * (`readsSpaceBefore`). Where `trimsEnd` is set, the whitespace after the last
 * style is left out.
 *
 * Where `escapesComma` is set, a `,` after a backslash is part of a style, and
 * so is a space after a backslash at the end of one: taking that space away
 * would make the `,` part of the style. A space after a backslash before the
 * `:` stays as well, since CSS reads the escaped space as part of the name. A
 * statement with a style that is all whitespace, with a line break outside a
 * directive, a comment, or a directive between a `,` and its `:` with only
 * spaces and tabs around it, or on a line with a kept `;` stays as written, as
 * in ER (see `styleUnitsCanCompact`).
 *
 * Returns the edits that are made in `atoms`.
 */
export function normalizeStyleList(
  source: Source,
  atoms: Atom[],
  statement: StyleListStatement,
  use: StyleListUse = {},
): readonly TextEdit[] {
  // An insertion at the edge of an atom is the business of the gap rules.
  const applied = styleListEdits(source, statement, use).filter((edit) => {
    const [from, to] = edit.range
    // The atoms are in source order and do not overlap.
    const atom = atoms.at(findFirstIndex(atoms, (item) => item.end >= to))
    if (atom === undefined) return false
    return from === to
      ? atom.start < from && from < atom.end
      : atom.start <= from && to <= atom.end
  })
  replaceInAtoms(source, atoms, applied)
  return applied
}

/** A statement whose styles `normalizeStyleList` prints. */
interface StyleListStatement {
  readonly type: Node["type"]
  readonly range: Range
  readonly styles: readonly (Node | null)[]
}

/**
 * The edits that `normalizeStyleList` makes in a statement, none where its
 * styles stay as written. `ownLines` is as for `styleUnitsCanCompact`.
 */
export function styleListEdits(
  source: Source,
  statement: StyleListStatement,
  {
    keepsSpaceBeforeFill = false,
    isLinkStyle = false,
    joinsStyles = false,
    labelStyleNames = [],
    labelStyleGaps = "all",
    keepsGapAfterStroke = false,
    fillOfLabel = null,
    escapesComma = false,
    collapsesWordGaps = false,
    joinsFormFeeds = false,
    keepsParenthesisPadding = false,
    trimsStart = false,
    trimsEnd = false,
    readsRules = false,
    keepsStringGaps = false,
    readsMemberText = false,
    dropsGapBeforeFirstColon = false,
    formatsBesideDirectiveOrSemicolon = false,
    readsSeparators = false,
    trimsSeparators = false,
  }: StyleListUse,
  ownLines?: ReadonlySet<number>,
): readonly TextEdit[] {
  const styles = statement.styles.filter((style) => style !== null)
  const first = styles.at(0)
  const last = styles.at(-1)
  if (
    styles.length !== statement.styles.length ||
    first === undefined ||
    last === undefined ||
    !styleUnitsCanCompact(
      source,
      statement.range[0],
      statement.range[1],
      styles,
      formatsBesideDirectiveOrSemicolon,
      readsSeparators
        ? holdsSeparatorsBesideColonOnly
        : trimsSeparators
          ? holdsSeparatorsAtEndsOnly
          : undefined,
      ownLines,
    )
  ) {
    return []
  }
  // The styles are the text between the commas that no backslash escapes.
  const edits: TextEdit[] = []
  const [from, to] = [first.range[0], last.range[1]]
  const readings = readStyleList(source, statement.type, styles, escapesComma)
  const keptParentheses = readings.flatMap((read) => read.keptParentheses)
  // A `,` that a comment or `url(` holds ends no style for CSS, so a U+2028 or
  // U+2029 beside it is inside one, and keeps the styles as written.
  if (
    trimsSeparators &&
    readings.some(
      (read) =>
        read.startsInKeptRegion &&
        holdsSeparatorBesideComma(source, read.start - 1),
    )
  ) {
    return []
  }
  const keepsGapKinds = readsMemberText && holdsOneColon(source, from, to)
  const isBlank = trimsSeparators ? isSpaceTabOrSeparator : isSpaceOrTab
  // The ends of the style before the `,`, with and without its directives.
  let previousEnd = -1
  let previousWordsEnd = -1
  let hasFillColonBefore = false
  for (let start = from, index = 0; start <= to; index++) {
    let comma = start
    while (comma < to && !endsStyle(source, comma, escapesComma)) comma++
    const keepsValue =
      isLinkStyle && hasBlankStrokeValue(textRead(source, start, comma))
    let core: Range = keepsValue
      ? [skipBlanks(source, start, comma), comma]
      : trimStyle(source, [start, comma], {
          keepsEscapedSpace: escapesComma,
          isBlank,
        })
    if (core[0] === core[1]) return []
    if (
      joinsStyles &&
      !keepsValue &&
      core[1] < comma &&
      endsWithEscape(textRead(source, core[0], core[1]))
    ) {
      core = [core[0], core[1] + 1]
    }
    // The words of the style, without the directives at its ends: those stand
    // in the gaps beside the `,`. A blank value holds the ones at its end.
    let [wordsStart, wordsEnd] = core
    const directives = findTriviaBetween(source, ...core)
    for (const { range } of directives) {
      if (range[0] !== wordsStart) break
      wordsStart = trimStyle(source, [range[1], core[1]], { isBlank })[0]
    }
    // A value of directives alone stays with the words, so that the whitespace
    // between the `:` and the directives stays as written.
    const isDirectiveValue =
      directives.length > 0 &&
      textRead(source, ...core)
        .trimEnd()
        .endsWith(":")
    for (const { range } of isDirectiveValue ? [] : directives.toReversed()) {
      if (keepsValue || range[1] !== wordsEnd) break
      wordsEnd = trimStyle(source, [wordsStart, range[0]], {
        keepsEscapedSpace: escapesComma,
        isBlank,
      })[1]
      // A space after a backslash stays, as where no directive follows it.
      if (
        joinsStyles &&
        wordsEnd < range[0] &&
        endsWithEscape(textRead(source, core[0], wordsEnd))
      ) {
        wordsEnd++
      }
    }
    // A style of directives alone is all whitespace as mermaid.js reads it.
    if (wordsStart >= wordsEnd) return []
    if (keepsValue) {
      appendItems(edits, blankValueEdits(source, from, comma))
    } else {
      const read = readings[index]
      // A style that goes on with a string, a comment, or `url(` of the style
      // before it is read once, from where that string, comment, or `url(`
      // ends, whether or not the statement keeps the whitespace around the `,`
      // that it holds (see `StyleListUse.keepsStringGaps`): what stands inside
      // is characters of it, and only what stands after its end is outside.
      const reading = readsRules
        ? read
        : read?.startsInString || read?.startsInKeptRegion
          ? readWithoutRules(source, core, read)
          : undefined
      addColonEdit(source, core, edits, {
        keepsGapAfterStroke,
        keepsGapAfterFill:
          fillOfLabel === "first-style"
            ? previousEnd === -1
            : fillOfLabel === "first-fill" && !hasFillColonBefore,
        labelStyleNames: keepsLabelStyleGap(labelStyleGaps, previousEnd === -1)
          ? labelStyleNames
          : [],
        reading,
        dropsGapBeforeColon: dropsGapBeforeFirstColon && previousEnd === -1,
        readsSeparators,
      })
      if (collapsesWordGaps) {
        addWordGapEdits(
          source,
          [wordsStart, wordsEnd],
          edits,
          keptParentheses,
          joinsFormFeeds,
          reading,
          keepsParenthesisPadding,
        )
      }
    }
    if (
      trimsStart &&
      previousEnd === -1 &&
      !readsSpaceBefore(source, core[0], { keepsSpaceBeforeFill, isLinkStyle })
    ) {
      edits.push({ range: [start, core[0]], replacement: "" })
    }
    if (trimsEnd && comma === to && core[1] < comma) {
      // A directive right after the whitespace keeps whether whitespace stands
      // before it, a run becoming one space, as at the end of any line.
      const beforeDirective =
        findTriviaBetween(source, comma, comma + 1).length > 0
      edits.push({
        range: [core[1], comma],
        replacement: beforeDirective ? " " : "",
      })
    }
    if (
      previousEnd !== -1 &&
      !(keepsStringGaps && readings[index]?.startsInString) &&
      !readings[index]?.startsInKeptRegion
    ) {
      if (keepsGapKinds) {
        addGapKindEdit(edits, [previousEnd, start - 1])
        addGapKindEdit(edits, [start, core[0]])
      } else {
        const touchesWord =
          textRead(source, start, wordsStart) === "" &&
          (readsSpaceBefore(source, wordsStart, {
            keepsSpaceBeforeFill,
            isLinkStyle,
          }) ||
            labelStyleNames.some((name) =>
              startsReadWith(source, wordsStart, `${name}:`),
            ))
        addGapEdits(source, edits, [previousWordsEnd, start - 1], "")
        addGapEdits(source, edits, [start, wordsStart], touchesWord ? "" : " ")
      }
    }
    previousEnd = core[1]
    previousWordsEnd = wordsEnd
    hasFillColonBefore ||= textRead(source, start, comma).includes("fill:")
    start = comma + 1
  }
  // The blank value that ends a `linkStyle` has its whitespace after the range
  // of the statement (see `findStyleStatementEnd`).
  if (isLinkStyle) {
    const end = skipBlanks(source, to, source.text.length)
    if (hasBlankStrokeValue(textRead(source, last.range[0], end))) {
      appendItems(edits, blankValueEdits(source, from, end))
    }
  }
  return edits
}

/**
 * Adds the edits that print the gap at `[from, to]`, beside the `,` between two
 * styles, with `replacement`. A directive in it stays, and `replacement` is
 * printed on each side of it, as a gap prints as its ordinary rule prints it
 * without the directive (docs/flowchart.md, Directives).
 */
function addGapEdits(
  source: Source,
  edits: TextEdit[],
  [from, to]: Range,
  replacement: string,
): void {
  let at = from
  for (const { range } of findTriviaBetween(source, from, to)) {
    edits.push({ range: [at, range[0]], replacement })
    at = range[1]
  }
  edits.push({ range: [at, to], replacement })
}

/**
 * The edits that print each run of spaces and tabs of a blank value that ends
 * at `end`, before and after a directive in it, as one space (rule 1):
 * mermaid.js reads the value as blank with one space as with more. In a string
 * or a comment of the styles, which start at `from`, they are characters of it
 * and stay.
 */
function blankValueEdits(
  source: Source,
  from: number,
  end: number,
): readonly TextEdit[] {
  const edits: TextEdit[] = []
  let runEnd: number | undefined = end
  while (runEnd !== undefined) {
    let start: number = runEnd
    while (isSpaceOrTab(source.text[start - 1])) start--
    if (start < runEnd) edits.push({ range: [start, runEnd], replacement: " " })
    runEnd = findClosedDirectiveRangeEndingAt(source, start)?.[0]
  }
  const start = edits.at(-1)?.range[0] ?? end
  return isInStyleRegion(source, from, start, end) ? [] : edits.toReversed()
}

/**
 * Whether mermaid.js draws another figure with whitespace before the style that
 * starts at `offset` than without it: before a `fill` where
 * `keepsSpaceBeforeFill` is set, and before a `stroke:` of a link style
 * (docs/flowchart.md, Whitespace between tokens; docs/agentflow.md, Single
 * space gaps).
 */
export function readsSpaceBefore(
  source: Source,
  offset: number,
  {
    keepsSpaceBeforeFill,
    isLinkStyle,
  }: { keepsSpaceBeforeFill: boolean; isLinkStyle: boolean },
): boolean {
  return (
    (keepsSpaceBeforeFill && startsReadWith(source, offset, "fill")) ||
    (isLinkStyle && startsReadWith(source, offset, "stroke:"))
  )
}

/**
 * Whether the text that mermaid.js reads from `offset` on starts with `prefix`:
 * it removes a directive before it reads a style.
 */
function startsReadWith(
  source: Source,
  offset: number,
  prefix: string,
): boolean {
  let at = skipRemoved(source, offset)
  for (const character of prefix) {
    if (source.text[at] !== character) return false
    at = skipRemoved(source, at + 1)
  }
  return true
}

/**
 * The reading of a style that starts inside a string, a comment, or the
 * parentheses of `url(` that the style before it opens, in a statement that
 * reads no rules (see `StyleListUse.readsRules`): what stands before the end of
 * the string, the comment, or the parentheses is characters of it, and stays as
 * written; the first `:` is the first one after that end, and it is a colon
 * between a name and a value, never the end of a selector. The whitespace
 * around the `,` that starts the style is no part of this reading: whether it
 * stays is the business of `StyleListUse.keepsStringGaps`.
 */
function readWithoutRules(
  source: Source,
  core: Range,
  reading: StyleReading,
): StyleReading {
  return {
    ...reading,
    colon: findStyleColon(
      source,
      Math.max(core[0], reading.continuedUntil),
      core[1],
    ),
    role: "declaration",
  }
}

/**
 * Whether the styles at `[from, to)` hold one `:`, wherever it stands: in a
 * string, a comment, parentheses, or an escape too. mermaid.js 10.9.8 reads a
 * `classDef` of a class diagram as a class and its member, and takes the text
 * after the first `:` up to the next `:` as the member, so it rejects the line
 * where a second `:` stands (docs/class.md, Whitespace between tokens).
 */
function holdsOneColon(source: Source, from: number, to: number): boolean {
  const text = textRead(source, from, to)
  const first = text.indexOf(":")
  return first !== -1 && !text.includes(":", first + 1)
}

/**
 * Adds the edit that prints the whitespace in `range` as one space, and none
 * where there is none (see `StyleListUse.readsMemberText`).
 */
function addGapKindEdit(edits: TextEdit[], range: Range): void {
  if (range[0] < range[1]) edits.push({ range, replacement: " " })
}

/**
 * The end that a text-trimming rule reads before an ignored `;` with only
 * blanks to the physical line end (docs/compatibility.md, Lines that hold a
 * `;`). The rule supplies its own blanks. Look beyond `end` too: the text's
 * last token need not hold the blanks after the `;`. A Unicode line separator
 * leaves the run inside the text, as do comments and directives after it.
 * `trailingBlanks` is the part after the `;` that the text holds and removes.
 */
export function trimmedTextEnd(
  source: Source,
  start: number,
  end: number,
  isBlank: (character: string) => boolean,
): { readonly end: number; readonly trailingBlanks: Range | null } {
  let position = end
  while (
    position > start &&
    !["\n", "\r", "\u2028", "\u2029"].includes(source.text[position - 1]) &&
    isBlank(source.text[position - 1])
  )
    position--
  const semicolon = position - 1
  if (semicolon < start || !source.ignoredSemicolons.has(semicolon))
    return { end, trailingBlanks: null }
  let after = position
  while (
    after < source.text.length &&
    !["\n", "\r", "\u2028", "\u2029"].includes(source.text[after]) &&
    isBlank(source.text[after])
  )
    after++
  if (after < source.text.length && !["\n", "\r"].includes(source.text[after]))
    return { end, trailingBlanks: null }
  return { end: semicolon, trailingBlanks: [position, end] }
}

/**
 * Whether the text in `range` ends with directives: its content, then
 * directives with blanks between them and after the last, and nothing else, no
 * `;` or line break. `isBlank` says which characters are the blanks: spaces and
 * tabs by default, so that a U+2028 or U+2029 anywhere in the text, and any
 * other whitespace between the directives or after the last, ends the text
 * for this function; a predicate that takes a U+2028 or U+2029 for a blank
 * lets one stand in the blanks around the directives, and nowhere else. The
 * last directive may start at the end of the range, where the directives of a
 * line that end with a directive, with no whitespace after it, stand. A text
 * printed so leaves out the whitespace at its end, and prints the whitespace
 * around the directives as the end of a line (see `trimTextAfterKeyword`).
 *
 * `allowsSemicolonInText` tells that a `;` before the first directive is a
 * character of the text, as it is in the lines of the diagram types of
 * `common-layout.ts`, so it does not stop the text; a `;` after it does.
 *
 * `allowsSeparatorBeforeDirectives` tells that a U+2028 or U+2029 among the
 * whitespace right before the first directive does not stop the text either, as
 * in the lines of the diagram types of `common-layout.ts`: mermaid.js reads
 * them up to a line feed or a carriage return, and trims the text. One inside
 * the text still does.
 *
 * What stands inside a directive is no character of the text: mermaid.js removes
 * the directive whole before it reads the text, so a directive that holds a line
 * break, a `;`, a U+2028, or a U+2029 ends the text as any other does.
 * `openSeparator` says what a U+2028 or U+2029 in the range of a directive that
 * is not closed does: `"ends"` takes it for the end of the text, so that the
 * line stays as written where whitespace follows the directive, and `"removed"`
 * takes the directive for an ordinary one (see `collectLineEndEdits`).
 */
export function endsWithDirectives(
  source: Source,
  [from, to]: Range,
  isBlank: (character: string) => boolean = isSpaceOrTab,
  allowsSemicolonInText = false,
  openSeparator: "ends" | "removed" = "ends",
  allowsSeparatorBeforeDirectives = false,
): boolean {
  if (hasTriviaBesidesTrailingDirectives(source, from, to, isBlank))
    return false
  const trivia = findTriviaBetween(source, from, to)
  const first = trivia[0]
  const contentEnd = first?.range[0] ?? to
  const content = source.text.slice(from, contentEnd)
  const afterContent = textRead(source, contentEnd, to)
  if (
    ["\n", "\r"].some((c) => content.includes(c) || afterContent.includes(c)) ||
    (!allowsSemicolonInText && content.includes(";")) ||
    afterContent.includes(";")
  )
    return false
  const follows = findTriviaBetween(source, to, to + 1).some(
    (item) => item.type === "Directive" && item.range[0] === to,
  )
  if (first === undefined && !follows) return false
  // A U+2028 or U+2029 that stands in the text ends it for mermaid.js; one in
  // the blanks around the directives does not where `isBlank` takes it for a
  // blank.
  let blanksStart = contentEnd
  while (blanksStart > from && isBlank(source.text[blanksStart - 1]))
    blanksStart--
  let textEnd = blanksStart
  if (allowsSeparatorBeforeDirectives)
    while (textEnd > from && isWhitespace(source.text[textEnd - 1])) textEnd--
  if (
    [...source.text.slice(from, textEnd)].some(isLineSeparator) ||
    (openSeparator === "ends" &&
      trivia.some(
        (item) =>
          item.type === "Directive" &&
          "closed" in item &&
          !item.closed &&
          [...source.text.slice(item.range[0], item.range[1])].some(
            isLineSeparator,
          ),
      ))
  )
    return false
  return content.trim() !== ""
}

/**
 * What the edits of a text print of the runs of spaces and tabs inside it,
 * where directives may precede it and end it. The rule of the texts
 * (`collapsedRunsAtom`) prints each run as one space, but it does not reach a
 * text that holds a directive or stays as written (see `staysAsWritten`). So a
 * layout whose text holds directives decides which of its runs the edits print
 * as one space, and each layout keeps the form it has released. A text that
 * holds a directive between its words keeps the runs around it, whatever the
 * value:
 *
 * - `"kept"`: none. The runs stay as written (a date format).
 * - `"collapsed"`: all of them, those after the directives that precede the
 *   text and those before the directives that end it included. The parser
 *   starts the value of the title of a Gantt chart, a user journey, or a
 *   timeline after the first directive that follows the keyword and its
 *   whitespace, so the second printing, with the directives touching the text,
 *   has its runs printed as one space by the rule of the texts, and the first
 *   printing has to print them so too. The titles of a Venn diagram and a C4
 *   diagram and the accessibility lines take a directive before the text too,
 *   but their printers keep that line as written, so they never reach the trim
 *   with a directive before the text, and have only the rule of the texts and
 *   the runs before the directives that end it to print, which is the same
 *   here.
 * - `"collapsedBeforeEndingDirectives"`: all of them where no directive
 *   precedes the text; where one does, only those before the directives that
 *   end it, and the runs after the directive that precedes it stay. The title
 *   of a sequence diagram is read from the keyword on, so the directives that
 *   precede it are in its text whichever form is printed, and the rule of the
 *   texts does not reach it.
 * - `"collapsedWithoutLeadingDirectives"`: all of them where no directive
 *   precedes the text, and none where one does, those before the directives
 *   that end it included (the `accDescr:` line of a usecase diagram, the
 *   literal of an ishikawa node).
 */
export type TextRuns =
  | "kept"
  | "collapsed"
  | "collapsedBeforeEndingDirectives"
  | "collapsedWithoutLeadingDirectives"

/**
 * Whether the edits print the runs of spaces and tabs before the directives
 * that end a text as one space, for a text that directives do
 * (`skipsDirective`) or do not precede (see `TextRuns`).
 */
function collapsesBeforeEnd(runs: TextRuns, skipsDirective: boolean): boolean {
  return runs === "collapsedWithoutLeadingDirectives"
    ? !skipsDirective
    : runs !== "kept"
}

/**
 * What a layout tells of the line that `collectLineEndEdits` reads. `isBlank`
 * says which characters are blanks to the line: spaces and tabs by default,
 * every whitespace character for a text that is trimmed of whitespace as a
 * usecase value is.
 * `isDroppedAtLineEnd` says which characters the layout drops after the range,
 * where they are more than the blanks: the line ends where only they follow.
 * `runs` tells what the layout prints of the runs of spaces and tabs in the
 * text. `gapBeforePlace` tells how the layout prints the gap before the last
 * place after a text that holds a `;`, a line break or separator, or a
 * directive of its own, which the line without the blanks after it prints as
 * one space or as the runs of that text: as one space whatever the text holds
 * (`"oneSpace"`), or as one space where the text collapses and as written where
 * it stays as written (`"likeRuns"`; see `staysAsWritten`). Without it, such a
 * text stays as written.
 */
export interface LineEndRules {
  readonly isBlank?: (character: string) => boolean
  readonly isDroppedAtLineEnd?: (character: string) => boolean
  readonly runs: Extract<TextRuns, "kept" | "collapsedWithoutLeadingDirectives">
  readonly gapBeforePlace?: "oneSpace" | "likeRuns"
  /**
   * The line keeps a `;` of its own, so that no space is added before the
   * directives that end it (docs/ishikawa.md, Line rule and kept lines).
   */
  readonly keepsTouching?: boolean
}

/**
 * The edits that print the end of a line whose text, in `[from, to)`, ends with
 * directives and blanks, or null where it does not. mermaid.js removes a
 * directive before it reads the lines, so the line with and without the blanks
 * after its last directive differs only in blanks at its end, and is printed
 * the same, though the value of the tree holds that directive only where blanks
 * follow it: the blanks after the directive are left out, and the gaps before
 * the directives are printed as the same line without them has them. The one
 * exception is a text that stays as written (see `staysAsWritten`) and holds
 * no `;`, line break, or directive of its own, in an ishikawa literal. The
 * text without the blanks ends before its last directive, and the layout
 * prints that gap as it prints the runs of the text, as written; the text with
 * the blanks holds the directive, and these edits print its gap as one space.
 * Both forms are the ones of the released versions, and both stay
 * (docs/ishikawa.md, Trailing whitespace). The directives and the blanks that
 * precede the text are no part of it, and `runs` says which of its runs are
 * printed as one space (see `TextRuns`). The gaps between the directives at
 * its end stay, but the one before the last place (see
 * `endsWithPlaceAfterText`). A directive that holds a U+2028 or U+2029 and is
 * closed is an ordinary directive here (see `endsWithDirectives`), so that the
 * line is printed the same with and without the blanks after it. The edits
 * reach `editsEnd`, which is `to` unless
 * the layout reads the line further. This is the one place that decides it for
 * the lines of an ishikawa literal, a usecase accessibility line, and a
 * treeView node.
 */
export function collectLineEndEdits(
  source: Source,
  [from, to]: Range,
  {
    isBlank = isSpaceOrTab,
    isDroppedAtLineEnd = isBlank,
    runs,
    gapBeforePlace,
    keepsTouching = false,
  }: LineEndRules,
  editsEnd: number = to,
): TextEdit[] | null {
  const { start, skipsDirective } = findTextStart(source, [from, to], isBlank)
  const text: Range = [start, to]
  if (
    !skipsDirective &&
    endsWithDirectives(source, text, isBlank, false, "removed")
  )
    return collectTextEndEdits(source, start, editsEnd, runs, false, isBlank)
  if (!endsWithPlaceAfterText(source, text, isBlank, isDroppedAtLineEnd))
    return null
  const { placeStart, afterPlace, headEnd } = findPlace(source, text, isBlank)
  if (
    gapBeforePlace === "oneSpace" ||
    (gapBeforePlace === "likeRuns" && !staysAsWritten(source, start, headEnd))
  )
    return collectPlaceEdits(
      source,
      [start, editsEnd],
      collapsesBeforeEnd(runs, skipsDirective),
      isBlank,
      keepsTouching,
    )
  // Another text stays as written but for the space before the directives that
  // touch it, which the line without the blanks after them has too (see
  // `takesSpaceAtLineEnd`).
  if (headEnd !== placeStart || keepsTouching) return null
  const space = lineEndDirectiveEdits(source, placeStart, afterPlace)
  if (space.length === 0) return null
  return afterPlace < editsEnd
    ? [...space, { range: [afterPlace, editsEnd], replacement: "" }]
    : space
}

/** Whether only blanks stand between `to` and the end of its line. */
function holdsOnlyBlanksToLineEnd(
  source: Source,
  to: number,
  isBlank: (character: string) => boolean,
): boolean {
  const lineEnd = lineEndOf(source, to, true)
  return skipBlanks(source, to, lineEnd, isBlank) === lineEnd
}

/**
 * `holdsOnlyBlanksToLineEnd`, also where a `;` that the line rule ignores and
 * that ends the text follows the blanks: mermaid.js removes that `;` and what
 * follows it before it reads the text, so the text ends where the line would
 * end without them (see `findTextEnd`).
 */
function endsLineOrAtIgnoredSemicolon(
  source: Source,
  to: number,
  isBlank: (character: string) => boolean,
): boolean {
  if (holdsOnlyBlanksToLineEnd(source, to, isBlank)) return true
  const lineEnd = lineEndOf(source, to, true)
  const semicolon = skipBlanks(source, to, lineEnd, isBlank)
  return (
    source.ignoredSemicolons.has(semicolon) &&
    findTextEnd(source, to, lineEnd, isBlank).semicolon === semicolon
  )
}

/**
 * The place at the end of `[from, to)`: the directives that touch each other
 * after the spaces and tabs at its end. `afterPlace` is where the place ends,
 * `placeStart` where it starts, the same offset where there is none, and
 * `headEnd` where the text before it ends, without the blanks that stand before
 * the place (`isBlank` says which characters are blanks, as in
 * `collectLineEndEdits`).
 */
function findPlace(
  source: Source,
  [from, to]: Range,
  isBlank: (character: string) => boolean,
): {
  readonly placeStart: number
  readonly afterPlace: number
  readonly headEnd: number
} {
  let afterPlace = to
  while (afterPlace > from && isSpaceOrTab(source.text[afterPlace - 1]))
    afterPlace--
  let placeStart = afterPlace
  for (;;) {
    const directive = findDirectiveEndingAt(source, placeStart)
    if (directive === undefined || directive.range[0] <= from) break
    placeStart = directive.range[0]
  }
  let headEnd = placeStart
  while (headEnd > from && isBlank(source.text[headEnd - 1])) headEnd--
  return { placeStart, afterPlace, headEnd }
}

/**
 * Whether the line in `range` ends with a place, after a text that
 * `endsWithDirectives` leaves out because it holds a `;`, a line break or
 * separator, or a directive of its own. The value of the tree holds the last
 * directive only where whitespace follows it, so the same line without that
 * whitespace has the place after its text, and the gap before it is printed as
 * one space, which the line with the whitespace must print too (see
 * `collectPlaceEdits`). The text before the place, and the directives in it
 * that whitespace separates from the place, stay as written. The place is the end of
 * the text where a `;` that the line rule ignores follows it, as it is where
 * the line ends there (see `endsLineOrAtIgnoredSemicolon`): the tree holds that
 * `;` in the value where blanks follow the last directive, and leaves it out
 * where none do.
 */
function endsWithPlaceAfterText(
  source: Source,
  [from, to]: Range,
  isBlank: (character: string) => boolean,
  isDroppedAtLineEnd: (character: string) => boolean,
): boolean {
  if (!endsLineOrAtIgnoredSemicolon(source, to, isDroppedAtLineEnd))
    return false
  const { placeStart, afterPlace, headEnd } = findPlace(
    source,
    [from, to],
    isBlank,
  )
  return placeStart !== afterPlace && headEnd > from
}

/**
 * The edits that print the end of a line that `endsWithPlaceAfterText` accepts:
 * the blanks after the place are left out, and those before it are printed as
 * one space, as the gap before a directive that ends a line is (`isBlank` says
 * which characters are blanks, as in `collectLineEndEdits`).
 * `collapsesRuns` tells that the runs of spaces and tabs in the text before the
 * place are printed as one space too, which the collapse of the runs in the
 * texts prints for the same text when the place stands after it, and which it
 * does not reach while the place is in the text (see `collapsesBeforeEnd`).
 * `keepsTouching` is that of `LineEndRules`.
 */
function collectPlaceEdits(
  source: Source,
  range: Range,
  collapsesRuns: boolean,
  isBlank: (character: string) => boolean,
  keepsTouching: boolean,
): TextEdit[] {
  const [from, to] = range
  const { placeStart, afterPlace, headEnd } = findPlace(source, range, isBlank)
  const edits: TextEdit[] = []
  if (afterPlace < to) edits.push({ range: [afterPlace, to], replacement: "" })
  if (headEnd < placeStart)
    edits.push({ range: [headEnd, placeStart], replacement: " " })
  else if (!keepsTouching)
    appendItems(edits, lineEndDirectiveEdits(source, placeStart, afterPlace))
  const { blanks } = findTextEnd(source, from, headEnd)
  if (blanks !== null) edits.push({ range: blanks, replacement: "" })
  if (collapsesRuns) appendItems(edits, collapseRunEdits(source, from, headEnd))
  return edits
}

/**
 * The layout of a line that stays as written, apart from the end of its text
 * where directives end it: the whitespace after the last directive is left out,
 * and each directive keeps whether whitespace precedes it, a run becoming one
 * space (see `collectTextEndEdits`). The runs inside the text stay. The end,
 * from the first whitespace that an edit replaces, is an atom of its own: an
 * atom that has a replacement is not formatted further, so the text before it,
 * which may hold a data block (see `formatDataBlocks`), stays in an atom that
 * has none (docs/kanban.md, Data blocks).
 */
export function keptWithDirectiveEnd(
  source: Source,
  start: number,
  end: number,
  gapBeforeFirstDirective: "kept" | "oneSpace" = "kept",
  textEdits: readonly TextEdit[] = [],
): AtomLayout {
  const layout = keptWithEdits(source, start, end, textEdits)
  if (!endsWithDirectives(source, [start, end])) return layout
  let edits = collectTextEndEdits(source, start, end, "kept")
  if (gapBeforeFirstDirective === "oneSpace") {
    // A no-break space and the like looks like a space, so the gap before the
    // first directive is one space also where it holds one.
    const gap = findGapBeforeFirstDirective(source, [start, end])
    if (gap !== undefined) {
      edits = edits.filter(
        (edit) => edit.range[1] <= gap[0] || edit.range[0] >= gap[1],
      )
      edits.push({ range: gap, replacement: " " })
      edits.sort((a, b) => a.range[0] - b.range[0])
    }
  }
  if (edits.length === 0) return layout
  const endStart = minOf(edits.map((edit) => edit.range[0]))
  // Each atom takes its own edits, so that a space put where the two meet
  // goes to the second.
  const sorted = [...textEdits, ...edits].sort(
    (a, b) => a.range[0] - b.range[0],
  )
  const head: Atom[] = [{ start, end: endStart }]
  replaceInAtoms(
    source,
    head,
    sorted.filter((edit) => edit.range[0] < endStart),
  )
  const tail: Atom[] = [{ start: endStart, end }]
  replaceInAtoms(
    source,
    tail,
    sorted.filter((edit) => edit.range[0] >= endStart),
  )
  return { ...layout, atoms: [...head, ...tail] }
}

/** The text from `start` to `end` as written, but for `edits`. */
export function keptWithEdits(
  source: Source,
  start: number,
  end: number,
  edits: readonly TextEdit[],
): AtomLayout {
  const layout = keptAsWritten(start, end)
  if (edits.length === 0) return layout
  const atoms = [...layout.atoms]
  replaceInAtoms(source, atoms, edits)
  return { ...layout, atoms }
}

/**
 * The whitespace before the first directive in `[from, to)`, where it holds a
 * character that is no space or tab.
 */
function findGapBeforeFirstDirective(
  source: Source,
  [from, to]: Range,
): Range | undefined {
  const directive = findTriviaBetween(source, from, to).find(
    (item) => item.type === "Directive",
  )
  if (directive === undefined) return undefined
  const end = directive.range[0]
  let start = end
  while (start > from && isWhitespace(source.text[start - 1])) start--
  const holdsOtherWhitespace = [...source.text.slice(start, end)].some(
    (character) => !isSpaceOrTab(character),
  )
  return holdsOtherWhitespace ? [start, end] : undefined
}

/**
 * Puts one space before the directives that end a text of `statement` in
 * `[from, end)` and the printed line with it, where they touch the text
 * (docs/compatibility.md, Directives at the end of a line). The spaces and tabs
 * after them are left out by the caller or are outside the printed text. A text
 * of directives only gets none, since the line then holds a keyword with no
 * text.
 */
export function spaceDirectivesEndingText(
  source: Source,
  atoms: Atom[],
  statement: Node,
  from: number,
  end: number,
): void {
  let position = end
  while (position > from && isSpaceOrTab(source.text[position - 1])) position--
  const endOfDirectives = position
  // The first of the directives that end the text, with spaces and tabs
  // between them or not.
  let before = position
  for (
    let directive = findClosedDirectiveRangeEndingAt(source, before);
    directive !== undefined && directive[0] >= from;
    directive = findClosedDirectiveRangeEndingAt(source, before)
  ) {
    position = directive[0]
    before = position
    while (before > from && isSpaceOrTab(source.text[before - 1])) before--
  }
  if (
    position === endOfDirectives ||
    !takesSpaceAtLineEnd(
      source,
      { range: [position, endOfDirectives] },
      { statement, opensBlock: false },
    ) ||
    source.text.slice(from, position).trim() === ""
  )
    return
  // Beside an atom that ends before the directives, the gap rule puts the space.
  if (!atoms.some((atom) => atom.start < position && position < atom.end))
    return
  replaceInAtoms(source, atoms, [
    { range: [position, position], replacement: " " },
  ])
}

/**
 * Leaves the spaces and tabs at the start of the text that a statement holds
 * after its keyword out of what is printed, and those at its end: a title, a
 * setting. The keyword takes one whitespace character, and mermaid.js keeps the
 * rest in the Db, but draws the same text without it (docs/compatibility.md,
 * Texts after a keyword that are drawn the same). A directive among those
 * spaces and tabs is removed from the text before it is read, so the spaces and
 * tabs after it count too, and it stays where it is: `title  %%{x}%%  T` and
 * `title %%{x}%% T` are read as the title `T` with the same blanks before it.
 * The spaces and tabs at its end are left out too: mermaid.js keeps them in the
 * Db, and draws the same text without them. A text of spaces and tabs and
 * directives only stays as written. Where directives stand after the text,
 * each keeps whether whitespace precedes it, a run becoming one space, and the
 * whitespace after the last one is left out, whether the last one is read as
 * part of the statement or not: the figure is the same whatever the whitespace
 * at the end of the line, and a directive at the end of a line is printed so
 * elsewhere (docs/flowchart.md, Directives). The exception is a text that
 * stays as written (see `staysAsWritten`): where no whitespace follows its last
 * directive, the text ends before it and the gap stays as written, and where
 * whitespace follows, the directive is in the text and its gap is one space;
 * both are the forms of the released versions, and both stay
 * (docs/compatibility.md, Texts after a keyword that are drawn the same).
 * `runs` tells which of the runs of spaces and tabs inside the text are printed
 * as one space (see `TextRuns`). `isBlank` is the one of `collectTextEndEdits`.
 * `drawnByWhiteSpace` says that a declared `white-space` that reaches the text
 * makes the drawing show the blanks at its start and at its end: nothing of it
 * is changed there. A text of a statement that does not pass it is drawn the
 * same without them (docs/compatibility.md, Texts after a keyword that are
 * drawn the same).
 */
export function trimTextAfterKeyword(
  source: Source,
  atoms: Atom[],
  text: Range | null,
  runs: TextRuns,
  isBlank: (character: string) => boolean = isSpaceOrTab,
  drawnByWhiteSpace = false,
  besides: readonly TextEdit[] = [],
): void {
  if (text === null) return
  const [from, to] = text
  const textStart = findTextStart(source, text, isSpaceOrTab)
  if (textStart.start >= to) return
  const { start, skipsDirective } = textStart
  // Where a declared `white-space` keeps the blanks of the text in the drawing,
  // the text stays as written.
  if (drawnByWhiteSpace && isReachedByWhiteSpace(source, from, to)) return
  const edits = leadingBlankEdits(source, textStart)
  appendItems(
    edits,
    collectTextEndEdits(source, start, to, runs, skipsDirective, isBlank),
  )
  // A space that `besides` puts where the end of the text has one already is
  // one space (see `collectTextEndEdits`).
  appendItems(
    edits,
    besides.filter(
      (other) =>
        !edits.some(
          ({ range }) =>
            range[0] === other.range[0] && range[1] === other.range[1],
        ),
    ),
  )
  replaceInAtoms(source, atoms, edits)
}

/**
 * The edits for a text that starts after its keyword at `range[0]` and is
 * printed as written otherwise: the spaces and tabs between the keyword and the
 * directives that start the text, between those directives, and after the last
 * of them are one space each, and a space is put where a directive touches the
 * next directive or the text. A directive between two spaces is rule 1 for a
 * comment between two things. Nothing is changed where the first directive
 * touches the keyword, since mermaid.js reads the directive there as part of
 * the keyword, nor before a whitespace character, which is the first character
 * of the text (see `leadingBlankEdits`), nor where a declared `white-space`
 * draws the blanks of the text.
 */
export function spaceAfterLeadingDirectivesEdits(
  source: Source,
  range: Range,
): TextEdit[] {
  const textStart = findTextStart(source, range, isSpaceOrTab)
  if (
    textStart.blanks[0]?.[0] !== range[0] ||
    isReachedByWhiteSpace(source, textStart.start, range[1])
  )
    return []
  return leadingBlankEdits(source, textStart, " ")
}

/**
 * The edits of `spaceAfterLeadingDirectivesEdits` for a text that a layout
 * prints as written from the end of its keyword or colon at `range[0]`, and
 * whose blanks at the start no drawing shows, since mermaid.js or the browser
 * drops them, whatever `white-space` the diagram declares. They are those of a
 * text that directives start and that more than directives and blanks follow,
 * and none of any other text, whose whitespace after the keyword stays. A colon
 * ends before a directive that touches it, so the space is put there too; a
 * directive that touches a keyword is left as it is. `isBlank` says which
 * characters are blanks there.
 */
export function trimmedTextDirectiveEdits(
  source: Source,
  range: Range,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): TextEdit[] {
  const textStart = findTextStart(source, range, isBlank)
  if (!textStart.skipsDirective || textStart.start >= range[1]) return []
  if (textStart.blanks[0]?.[0] === range[0])
    return leadingBlankEdits(source, textStart, " ")
  if (source.text.charAt(range[0] - 1) !== ":") return []
  return [
    { range: [range[0], range[0]], replacement: " " },
    ...leadingBlankEdits(source, textStart, " "),
  ]
}

/**
 * The edits for a text that starts with a closed directive that touches its
 * keyword at `range[0]`, which more than directives and blanks follow on the
 * line: one space is put before that directive, and each directive that starts
 * the text is followed by one space. Where `drawsBlanks`, a declared
 * `white-space` shows the blanks of the text, and the blank after the directive
 * goes instead, so that mermaid.js reads the same text (docs/compatibility.md,
 * Texts after a keyword that are drawn the same).
 */
export function keywordTouchingEdits(
  source: Source,
  range: Range,
  drawsBlanks: boolean,
  keepsSeparator: (separator: number) => boolean = () => false,
): TextEdit[] {
  const [from, to] = range
  let separator = from
  for (;;) {
    const directive = findClosedDirectiveRangeStartingAt(source, separator)
    if (directive === undefined) break
    separator = directive[1]
  }
  if (separator === from) return []
  const textStart = findTextStart(source, range, isSpaceOrTab)
  // A text on a later line stays against the keyword, since its line break
  // stays.
  if (textStart.start >= to || "\r\n".includes(source.text[textStart.start]))
    return []
  const space: TextEdit = { range: [from, from], replacement: " " }
  // Another whitespace character right after the directives is what mermaid.js
  // reads as the separator, which the added space becomes.
  const character = source.text.charAt(separator)
  if (isWhitespace(character) && !" \t\r\n".includes(character)) {
    // Where the separator has to stay, no space is put before the directives,
    // which would make the separator a part of the text.
    if (keepsSeparator(separator)) return []
    if (drawsBlanks)
      return [space, { range: [separator, separator + 1], replacement: "" }]
    let end = separator + 1
    while (isSpaceOrTab(source.text.charAt(end))) end++
    // The directives on both sides of it start the printed text.
    return [
      space,
      ...leadingBlankEdits(
        source,
        findTextStart(source, [from, separator], isSpaceOrTab),
        " ",
      ),
      { range: [separator, end], replacement: " " },
      ...leadingBlankEdits(
        source,
        findTextStart(source, [end, to], isSpaceOrTab),
        " ",
      ),
    ]
  }
  if (!drawsBlanks) return [space, ...leadingBlankEdits(source, textStart, " ")]
  const blank = textStart.blanks.at(0)
  return blank === undefined
    ? []
    : [space, { range: [blank[0], blank[0] + 1], replacement: "" }]
}

/**
 * The line feed after directives that start a text kept as written, after
 * `from`, the end of its keyword, that the printer joins (see
 * `findLineFeedAfterDirective`). Undefined where the text starts on the line of
 * the directives.
 */
function findJoinedLeadingLineFeed(
  source: Source,
  from: number,
  to: number,
): number | undefined {
  const trivia = findTriviaBetween(source, from, to)
  let textStart = from
  let index = 0
  while (textStart < to) {
    const item = trivia.at(index)
    if (item?.range[0] === textStart) {
      textStart = item.range[1]
      index++
    } else if (isWhitespace(source.text[textStart])) textStart++
    else break
  }
  return textStart < to
    ? findLineFeedAfterDirective(source, from, textStart)
    : undefined
}

/**
 * The edit that prints the line feed at `lineFeed` as one space, with the
 * spaces and tabs around it, those after it unless `keepsIndentation`.
 */
function joinedLineFeedEdit(
  source: Source,
  from: number,
  lineFeed: number,
  keepsIndentation: boolean,
): TextEdit {
  let start = lineFeed
  while (
    start > from &&
    (isSpaceOrTab(source.text[start - 1]) || source.text[start - 1] === "\r")
  )
    start--
  let end = lineFeed + 1
  if (!keepsIndentation) while (isSpaceOrTab(source.text[end])) end++
  return { range: [start, end], replacement: " " }
}

/**
 * The edits of a text kept as written from `from`, the end of its keyword, to
 * `to`, that directives can start, in the statement at `statement`: those of
 * `afterKeyword`, the whitespace beside those directives, and one space for each
 * run of the text (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same). Where the statement can join without the directives, the
 * line feed after them is joined, and both are decided for the statement
 * written on one line: `source` with a space for the line feed, so that the
 * offsets stay (docs/compatibility.md, Line breaks after a directive).
 */
export function keptTextEdits(
  source: Source,
  statement: Range,
  [from, to]: Range,
  afterKeyword: (line: Source) => readonly TextEdit[],
  keepsIndentation: boolean,
): TextEdit[] {
  const lineFeed = spansLinesThatCannotJoin(source, ...statement, {
    ignoresTrivia: true,
  })
    ? undefined
    : findJoinedLeadingLineFeed(source, from, to)
  const line =
    lineFeed === undefined
      ? source
      : {
          ...source,
          text: `${source.text.slice(0, lineFeed)} ${source.text.slice(lineFeed + 1)}`,
        }
  const beside = afterKeyword(line)
  const edits = [
    ...beside,
    ...editsBesides(beside, collapseRunEdits(line, from, to)),
  ]
  if (
    lineFeed !== undefined &&
    !edits.some(({ range }) => range[0] <= lineFeed && lineFeed < range[1])
  ) {
    const joined = joinedLineFeedEdit(source, from, lineFeed, keepsIndentation)
    return [joined, ...editsBesides([joined], edits)].sort(
      (a, b) => a.range[0] - b.range[0],
    )
  }
  return edits.sort((a, b) => a.range[0] - b.range[0])
}

/**
 * The edits that put a space after each directive that touches what follows it
 * among the directives that start a text whose written whitespace stays. None
 * where nothing but the directives stands before the text, since the space would
 * then be the only whitespace there, and none where only directives and blanks
 * stand in the text.
 */
export function touchingDirectiveEdits(
  source: Source,
  range: Range,
): TextEdit[] {
  const textStart = findTextStart(source, range, isSpaceOrTab)
  return textStart.blanks[0]?.[0] === range[0] && textStart.start < range[1]
    ? leadingBlankEdits(source, textStart, " ").filter(
        ({ range: [from, to] }) => from === to,
      )
    : []
}

/**
 * The `spacedSeparatorGaps` of a title or an accDescription whose separator, at
 * `separator`, is a U+2028 or U+2029. mermaid.js reads any text there after a
 * space as after the separator, whatever it starts with, so the separator is
 * printed as one space, as before a word (docs/sequence.md, Line separators).
 * It stays before a text of whitespace only, before `%%` that would then start
 * no comment, and before a directive right after it.
 */
export function spacedTitleSeparator(
  source: Source,
  separator: number,
  end: number,
): ReadonlySet<number> {
  const textStart = separator + 1
  let first = textStart
  while (first < end && isWhitespace(source.text.charAt(first))) first++
  if (
    !isLineSeparator(source.text.charAt(separator)) ||
    first >= end ||
    source.text.charAt(first) === ";"
  )
    return new Set()
  const directive = findClosedDirectiveRangeStartingAt(source, first)
  if (
    directive === undefined
      ? source.text.startsWith("%%", first)
      : first === textStart
  )
    return new Set()
  return printsSeparatorGapAsSpaces(source, separator, textStart, "x")
    ? new Set([textStart])
    : new Set()
}

/**
 * The rule of the gap before a title that is a node of its own: one space on
 * each side of a directive there, except where a declared `white-space` draws
 * the blanks at the start of the title, so that the directive keeps touching
 * what follows it and no blank is added to the drawing
 * (docs/compatibility.md, A directive at the start of one of the texts).
 */
export function titleGapRule(source: Source, title: Node): GapRule {
  return isReachedByWhiteSpace(source, ...title.range) ? "single" : "space"
}

/**
 * Whether the title statement that starts at `start` is printed with its text
 * on a later line than its keyword, one level deeper than the statement, as an
 * `accTitle:` value is: only comment lines that hold text, and no further
 * `%%`, stand between them, the value holds text outside directives, and no
 * `white-space` is declared, which draws the indentation. A value of blanks
 * stays written, so an indentation before it would grow with each formatting.
 * Any other title is printed by the title rules of its diagram type
 * (docs/compatibility.md, Structural continuations around comments and
 * directives).
 */
export function indentsTitleLines(
  source: Source,
  start: number,
  title: Node,
): boolean {
  if (!source.text.slice(start, title.range[0]).includes("\n")) return false
  const items = findTriviaBetween(source, start, title.range[0])
  return (
    items.length > 0 &&
    items.every((item) => {
      const text = source.text.slice(item.range[0] + 2, item.range[1]).trim()
      return item.type === "Comment" && text !== "" && !text.includes("%%")
    }) &&
    textRead(source, ...title.range).trim() !== "" &&
    !isReachedByWhiteSpace(source, ...title.range)
  )
}

/**
 * The edits of the whitespace that precedes a text and of the gaps after the
 * directives that precede it. The spaces and tabs before the first directive
 * are left out, and each directive that starts the text is followed by one
 * space: the spaces and tabs after it become one space, and a space is put
 * where it touches the next directive or the text. A directive between two
 * spaces is rule 1 for a comment between two things, and mermaid.js removes
 * the directive before it reads the text, so the text after it is the same
 * with and without that space, apart from the whitespace at its start, which
 * it draws the same (docs/compatibility.md, A directive at the start of one of
 * the texts). A character after the directive that is whitespace but no space
 * or tab stays the first character of the text, and nothing is put before it.
 * `firstBlank` is what the spaces and tabs before the first directive become.
 */
export function leadingBlankEdits(
  source: Source,
  { blanks, directiveEnds, followsDirective, end }: TextStart,
  firstBlank = "",
): TextEdit[] {
  const edits: TextEdit[] = blanks.map((range) => ({
    range,
    replacement:
      (directiveEnds.includes(range[0]) ||
        (followsDirective && range === blanks[0])) &&
      !standsAgainst(source, range[1])
        ? " "
        : firstBlank,
  }))
  for (const offset of directiveEnds) {
    if (
      offset < end &&
      !blanks.some((range) => range[0] === offset) &&
      !isWhitespace(source.text.charAt(offset)) &&
      !standsAgainst(source, offset)
    )
      edits.push({ range: [offset, offset], replacement: " " })
  }
  return edits.sort((a, b) => a.range[0] - b.range[0])
}

/**
 * The edits that print the end of a text that holds its last line of spaces and
 * tabs and directives: the spaces and tabs at its end are left out, and each
 * directive that ends it keeps whether whitespace precedes it, a run becoming
 * one space. `offset` is where the text starts, after the spaces, tabs and
 * directives that precede its content, and `skipsDirective` tells that there
 * are some. `runs` tells which of the runs of spaces and tabs in the text are
 * printed as one space as well (see `TextRuns`), where the general rule of the
 * texts does not reach them: the runs before the directives that end the text,
 * and with `"collapsed"` the runs of a text that directives precede, and the
 * gap before a directive that follows it, whatever ends it.
 *
 * mermaid.js removes a directive from the text before it reads it, so the
 * spaces and tabs before a directive that ends the text are at the end too, and
 * the figure is the same whatever they are. The last directive of the line is
 * read as part of the text only where whitespace follows it; where it does not,
 * it starts at the end of the text, and its gap is that of a directive at the
 * end of a line, the same as in the other case (docs/flowchart.md, Directives).
 *
 * `isBlank` says which characters are blanks after the last directive and in
 * the run before it, where that directive ends its line: spaces and tabs, or,
 * for a text that mermaid.js draws the same whatever whitespace ends it,
 * `isInlineWhitespace`, or `isWhitespace` where a U+2028 or U+2029 is a blank
 * too, so that the run before the last directive is one space whatever it
 * holds, and the line is printed the same whether or not blanks follow it. The
 * runs before the directives that come earlier hold spaces and tabs only, but
 * for one with a U+2028 or a U+2029 that `isBlank` takes (docs/compatibility.md,
 * Texts after a keyword that are drawn the same).
 */
export function collectTextEndEdits(
  source: Source,
  offset: number,
  end: number,
  runs: TextRuns,
  skipsDirective = false,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): TextEdit[] {
  const collapsesRuns = collapsesBeforeEnd(runs, skipsDirective)
  const collapsesWholeText = runs === "collapsed" && skipsDirective
  const edits: TextEdit[] = []
  const textEnd = trimmedTextEnd(source, offset, end, isSpaceOrTab)
  if (textEnd.trailingBlanks !== null)
    edits.push({ range: textEnd.trailingBlanks, replacement: "" })
  const to = textEnd.end
  const directiveFollows = findTriviaBetween(source, to, to + 1).some(
    (item) => item.type === "Directive" && item.range[0] === to,
  )
  if (directiveFollows && collapsesRuns) {
    // With no directive among the spaces and tabs at the end of the text, the
    // gap before the directive is the only one, and the rules of the texts
    // print it.
    let blanks = to
    while (blanks > offset && isSpaceOrTab(source.text[blanks - 1])) blanks--
    const last = findDirectiveEndingAt(source, blanks)
    if (last === undefined || last.range[0] <= offset) {
      if (collapsesWholeText)
        appendItems(edits, collapseRunEdits(source, offset, to))
      return edits
    }
  }
  // A comment that starts right after the text stays on its line, one space
  // after it.
  const commentFollows =
    directiveFollows ||
    source.root.comments.some((comment) => comment.range[0] === to)
  let position = to
  let headEnd = to
  const endsLine = holdsOnlyBlanksToLineEnd(source, to, isBlank)
  // The runs are read from the end of the text. The first is the one after
  // the last directive. The directives that touch each other and end the
  // line are one place for the text without blanks after it, so the run
  // before the first of them is the run before the last place, and the runs
  // before the directives before that are runs of spaces and tabs.
  let afterLastDirective = true
  let inLastPlace = endsLine
  for (;;) {
    let blanks = findRunStart(
      source,
      offset,
      position,
      afterLastDirective || inLastPlace ? isBlank : isSpaceOrTab,
    )
    // A run that holds a U+2028 or a U+2029 is one space before every one of
    // the directives, as before the only one.
    const separated = findRunStart(source, offset, position, isBlank)
    if (includesLineSeparator(source.text.slice(separated, blanks)))
      blanks = separated
    headEnd = blanks
    if (blanks < position) {
      // The blanks before a directive that ends the text are the run that the
      // same text has when the directive stands after it: one space.
      edits.push({
        range: [blanks, position],
        replacement: position !== to || commentFollows ? " " : "",
      })
      if (!afterLastDirective) inLastPlace = false
    }
    const directive = findDirectiveEndingAt(source, blanks)
    if (directive === undefined || directive.range[0] <= offset) break
    position = directive.range[0]
    afterLastDirective = false
  }
  // A `;` that the line rule ignores ends the text, and the blanks before it are
  // left out, whatever stands after it (see `findTextEnd`).
  if (position !== to && headEnd > offset) {
    const { blanks } = findTextEnd(source, offset, headEnd)
    if (blanks !== null) edits.push({ range: blanks, replacement: "" })
  }
  // A text that directives end holds them, so the collapse of the runs in the
  // texts does not reach it; the runs before them are the same as when the
  // directives stand after the text.
  if (collapsesRuns && (position !== to || collapsesWholeText)) {
    appendItems(edits, collapseRunEdits(source, offset, headEnd))
  }
  // The directives that end the line take one space where they touch what
  // precedes them, also where blanks that are left out follow them.
  let printedEnd = to
  while (printedEnd > offset && isBlank(source.text[printedEnd - 1]))
    printedEnd--
  // Each run of directives that only blanks part from the end takes them: once
  // the blanks at the end are left out, a later formatting reads an earlier run
  // as the last one.
  let first = printedEnd
  for (;;) {
    for (
      let directive = findDirectiveEndingAt(source, first);
      directive !== undefined && directive.range[0] > offset;
      directive = findDirectiveEndingAt(source, first)
    ) {
      first = directive.range[0]
    }
    if (first === printedEnd) break
    appendItems(edits, lineEndDirectiveEdits(source, first, printedEnd))
    printedEnd = first
    while (printedEnd > offset && isBlank(source.text[printedEnd - 1]))
      printedEnd--
    first = printedEnd
  }
  return edits.sort((a, b) => a.range[0] - b.range[0])
}

/**
 * The spaces before the directives in `[first, end)`, which end a printed line:
 * before the first where it touches what precedes it and `takesSpaceAtLineEnd`,
 * and between those that touch each other where `takesSpaceBetweenDirectives`.
 */
function lineEndDirectiveEdits(
  source: Source,
  first: number,
  end: number,
): TextEdit[] {
  const starts = findTriviaBetween(source, first, end)
    .filter(
      (item) =>
        item.type === "Directive" &&
        takesSpaceBetweenDirectives(source, item.range[0]),
    )
    .map((item) => item.range[0])
  if (takesSpaceAtLineEnd(source, { range: [first, end] }))
    starts.unshift(first)
  return starts.map((start) => ({ range: [start, start], replacement: " " }))
}

/** Whether `character` is dropped at the ends of a call argument. */
function isTrimmedFromArgument(character: string): boolean {
  return isSpaceOrTab(character) || character === "\n"
}

/** The `(` and the `)` of a call. */
export interface CallParentheses {
  readonly opening: Token
  readonly closing: Token
}

/**
 * The parentheses of a call whose name ends at `nameEnd`: around its arguments
 * `args`, which a flowchart and an agentflow diagram may give in the
 * parentheses of a second `call`, and without arguments the first after the
 * name. Null where no `(` follows the name before `end`, the end of the
 * statement.
 */
export function findCallParentheses(
  source: Source,
  nameEnd: number,
  args: Node | null,
  end: number,
): CallParentheses | null {
  const opening =
    args === null
      ? findStructuralToken(source, nameEnd)
      : findStructuralTokenEndingBefore(source, args.range[0])
  if (opening?.value !== "(" || opening.range[0] >= end) return null
  const closing = expectToken(
    findStructuralToken(source, args?.range[1] ?? opening.range[1]),
    "the `)` of a call",
  )
  expectValue(closing, ")")
  return { opening, closing }
}

/** The arguments of a call as the printer reads them. */
export interface CallArguments {
  /** From the `(` through the `)`. */
  readonly call: Range
  /** The range of the arguments. */
  readonly range: Range
  /** The comments and directives between the parentheses. */
  readonly trivia: readonly Trivia[]
  /** The offsets of the `,` that split the arguments. */
  readonly commas: readonly number[]
  /** The gaps of comment and directive lines (see `findCallTriviaGaps`). */
  readonly gaps: readonly Range[] | null
}

/**
 * Reads the arguments `args` of the call between the parentheses once, for the
 * stretches of the layout and for the form that is printed.
 */
export function readCallArguments(
  source: Source,
  { opening, closing }: CallParentheses,
  args: Node,
): CallArguments {
  const inside: Range = [opening.range[1], closing.range[0]]
  const trivia = findTriviaBetween(source, ...inside)
  const commas = findSeparatingCommas(source.text, inside, trivia)
  return {
    call: [opening.range[0], closing.range[1]],
    range: args.range,
    trivia,
    commas,
    gaps: findCallTriviaGaps(source, inside, trivia, commas),
  }
}

/**
 * The offsets of the `,` from `from` to `to` that split the arguments of a
 * call: mermaid.js splits them at a `,` only where an even number of `"`
 * follows it, and reads no comment or directive among them.
 */
function findSeparatingCommas(
  text: string,
  [from, to]: Range,
  trivia: readonly Trivia[],
): number[] {
  const commas: number[] = []
  let quotesAfter = 0
  let previous = trivia.length - 1
  for (let offset = to - 1; offset >= from; offset--) {
    if (previous >= 0 && offset < trivia[previous].range[1]) {
      offset = trivia[previous--].range[0]
    } else if (text[offset] === '"') {
      quotesAfter++
    } else if (text[offset] === "," && quotesAfter % 2 === 0) {
      commas.push(offset)
    }
  }
  return commas.reverse()
}

/**
 * The gaps among the arguments of a call that hold only comments, directives,
 * and whitespace, on lines of their own between two arguments or beside a
 * parenthesis, from the end of the text before to the start of the text after.
 * Null where a comment or a directive stands elsewhere: inside an argument or
 * beside other text on its line. mermaid.js trims each argument, so what is
 * written before such a line and before what follows it is part of none.
 */
function findCallTriviaGaps(
  source: Source,
  inside: Range,
  trivia: readonly Trivia[],
  commas: readonly number[],
): Range[] | null {
  const { text } = source
  const separators = new Set(commas)
  const gaps: Range[] = []
  for (let index = 0; index < trivia.length;) {
    const [first] = trivia[index].range
    let from = first
    while (from > inside[0] && isTrimmedFromArgument(text[from - 1])) from--
    let to = first
    for (;;) {
      if (index < trivia.length && trivia[index].range[0] === to) {
        const [start, end] = trivia[index].range
        const before = text.slice(lineStartOf(source, start), start)
        let after = end
        while (isSpaceOrTab(text[after])) after++
        if (![...before].every(isSpaceOrTab) || !isAtLineEnd(source, after))
          return null
        to = end
        index++
      } else if (to < inside[1] && isTrimmedFromArgument(text[to])) to++
      else break
    }
    // A `,` on either side of the gap splits the arguments there.
    const isBetweenArguments =
      from === inside[0] ||
      to === inside[1] ||
      separators.has(from - 1) ||
      separators.has(to)
    if (!isBetweenArguments) return null
    gaps.push([from, to])
  }
  return gaps
}

/**
 * The stretches from the `(` through the `)` of a call with a comment or a
 * directive among its arguments that are printed as written; null without one.
 * Where the comments and directives stand on lines of their own between two
 * arguments or beside a parenthesis, a stretch ends before those lines and the
 * next starts after them, so that the lines are indented as the other lines of
 * the statement (docs/compatibility.md, Call arguments that are drawn the
 * same). Elsewhere one stretch holds the whole.
 */
export function findCallTriviaStretches({
  call,
  trivia,
  gaps,
}: CallArguments): Atom[] | null {
  if (trivia.length === 0) return null
  const stretches: Atom[] = []
  let [start] = call
  for (const [from, to] of gaps ?? []) {
    stretches.push({ start, end: from })
    start = to
  }
  stretches.push({ start, end: call[1] })
  return stretches
}

/**
 * The stretches of a call that are printed as written: those of its arguments,
 * `argumentStretches`, and, where a line break stands between the name, which
 * ends at `nameEnd`, and the `(` after it, as after a comment line, everything
 * from the name through that `(`: mermaid.js reads the name up to the `(`,
 * whitespace at the start of a line included. The first stretch of the
 * arguments starts at that `(` unless a second `call` holds them.
 */
export function findCallStretches(
  source: Source,
  nameEnd: number,
  end: number,
  argumentStretches: Atom[],
): Atom[] {
  const opening = findStructuralToken(source, nameEnd)
  if (
    opening?.value !== "(" ||
    opening.range[0] >= end ||
    !source.text.slice(nameEnd, opening.range[0]).includes("\n")
  )
    return argumentStretches
  const [first, ...rest] = argumentStretches
  return first?.start === opening.range[0]
    ? [{ start: nameEnd, end: first.end }, ...rest]
    : [{ start: nameEnd, end: opening.range[1] }, ...argumentStretches]
}

/**
 * The edits that print as one space the run of spaces and tabs before a U+2028
 * or a U+2029 that ends a text, as a run inside a text is printed
 * (docs/c4.md, Title and accDescription). The text starts at `from`, and `end`
 * is where it ends.
 */
export function runBeforeEndingSeparatorEdits(
  source: Source,
  from: number,
  end: number,
): TextEdit[] {
  const after = findEndingSeparatorEnd(source, from, end)
  if (after === undefined) return []
  const before = findRunStart(source, from, after - 1, isSpaceOrTab)
  return before > from && before < after - 1
    ? [{ range: [before, after - 1], replacement: " " }]
    : []
}

/**
 * The edits that leave out the spaces and tabs after a U+2028 or a U+2029 that
 * ends a text (docs/c4.md, Title and accDescription). The text starts at
 * `from`, and `end` is where it ends.
 */
export function blanksAfterEndingSeparatorEdits(
  source: Source,
  from: number,
  end: number,
): TextEdit[] {
  const after = findEndingSeparatorEnd(source, from, end)
  return after === undefined || after === end
    ? []
    : [{ range: [after, end], replacement: "" }]
}

/**
 * The offset after the U+2028 or U+2029 that only spaces and tabs follow up to
 * `end`, in the text that starts at `from`.
 */
function findEndingSeparatorEnd(
  source: Source,
  from: number,
  end: number,
): number | undefined {
  const after = findRunStart(source, from, end, isSpaceOrTab)
  return after > from && isLineSeparator(source.text[after - 1])
    ? after
    : undefined
}

/** Where the run of characters that `isBlank` takes and that ends at `end` starts. */
function findRunStart(
  source: Source,
  from: number,
  end: number,
  isBlank: (character: string) => boolean,
): number {
  let start = end
  while (start > from && isBlank(source.text[start - 1])) start--
  return start
}

/**
 * Prints the arguments of a `click` call in one form: no whitespace at their
 * ends or before a `,`, and one space after it. mermaid.js splits the text at
 * every `,` that has an even number of `"` after it, trims each part, and
 * takes a part in quotes without them, so it calls the function with the same
 * arguments whatever the whitespace around the parts. The Db keeps the text,
 * so it changes (see `clickCallDbForFormattingComparison`). A `,` inside
 * quotes is no part of the split, and the whitespace beside it stays. An empty
 * part keeps the space after the `,` before it, except at the end of the
 * arguments. A line break at the ends of a part goes with the whitespace there,
 * unless one line would be read otherwise: as a direction line of a class
 * diagram, or with a `;` that the line rule ignores. Arguments with a comment
 * or a directive inside one of them or beside other text on its line, or with
 * nothing but whitespace stay as written (docs/compatibility.md, Call
 * arguments that are drawn the same). A part that holds only a `;` that the
 * line rule ignores is spaced as an empty one.
 */
export function normalizeCallArguments(
  source: Source,
  atoms: Atom[],
  args: CallArguments | null,
): void {
  if (args === null) return
  const { range, gaps } = args
  // In the gaps of comment and directive lines, a token of only whitespace, as
  // the rest of the arguments after the last comment line, is no atom: it
  // belongs to the gap, also where the arguments stay as written.
  for (const [from, to] of gaps ?? []) {
    const first = findFirstIndex(atoms, (atom) => atom.start >= from)
    let last = first
    while (last < atoms.length && atoms[last].end <= to) last++
    atoms.splice(first, last - first)
  }
  const written = source.text.slice(...range)
  if (written.includes("\u2028") || written.includes("\u2029")) return
  if (
    gaps === null ||
    (written.includes("\n") &&
      // In a class diagram a `direction` and its value on the joined line are a
      // direction line; the other types read them as the argument.
      ((source.root.body.type === "ClassDiagram" &&
        holdsDirectionLineText(source, ...range)) ||
        // The line rule reads the whole line, also what stands before the `(`.
        joiningChangesIgnoredSemicolon(
          source,
          atoms[0].start,
          atoms[atoms.length - 1].end,
        )))
  )
    return
  // A comment or a directive among the arguments is no part of them.
  let text = ""
  let copied = range[0]
  for (const {
    range: [start, end],
  } of args.trivia) {
    if (start < range[0] || end > range[1]) continue
    text += source.text.slice(copied, start) + " ".repeat(end - start)
    copied = end
  }
  text += source.text.slice(copied, range[1])
  const parts: Range[] = []
  let partStart = 0
  for (const comma of args.commas) {
    if (comma < range[0] || comma >= range[1]) continue
    parts.push([partStart, comma - range[0]])
    partStart = comma - range[0] + 1
  }
  parts.push([partStart, text.length])
  const trimmed = parts.map(([start, end]): Range => {
    let [from, to] = [start, end]
    while (from < to && isTrimmedFromArgument(text[from])) from++
    while (to > from && isTrimmedFromArgument(text[to - 1])) to--
    return [from, to]
  })
  // A single empty part is no list: nothing stands between the parentheses.
  if (trimmed.length === 1 && trimmed[0][0] === trimmed[0][1]) return
  const edits: TextEdit[] = []
  const [offset] = range
  for (const [index, [from, to]] of trimmed.entries()) {
    const [start, end] = parts[index]
    const isLast = index === trimmed.length - 1
    // The last argument is empty also where it holds only a `;` that the line
    // rule ignores.
    const space =
      index === 0 ||
      (isLast && textRead(source, offset + from, offset + to) === "")
        ? ""
        : " "
    edits.push(callArgumentsGap(source, [offset + start, offset + from], space))
    // The gap after an empty part is empty: the one before it holds the part.
    if (from < to)
      edits.push(callArgumentsGap(source, [offset + to, offset + end], ""))
  }
  // No edit takes a comment or a directive with the whitespace it replaces.
  replaceInAtoms(
    source,
    atoms,
    edits.filter(
      (edit) => findTriviaBetween(source, ...edit.range).length === 0,
    ),
  )
}

/**
 * The edit of a gap between the arguments of a `click` call, which holds
 * `range` and takes `replacement`. The line rule of mermaid.js reads the line
 * of the call: it ignores the last `;` of the line where only characters that
 * are not whitespace lie between a `:` and a `#` (see
 * `isInsideStyleRuleStretch`), so `click A call f(style:x,#b;c)` calls `f`
 * with `#bc`, and `f(style:x, #b;c)` with another text. A gap that the rule
 * may read keeps whether it holds whitespace: one space where it holds some,
 * and nothing where the arguments touch.
 */
function callArgumentsGap(
  source: Source,
  range: Range,
  replacement: string,
): TextEdit {
  if (!isInsideStyleRuleStretch(source, range[0], range[1]))
    return { range, replacement }
  return { range, replacement: range[0] === range[1] ? "" : " " }
}

/**
 * Prints the label without quotes of a shape or a link that holds nothing but
 * spaces and tabs as one space: mermaid.js reads the same empty text for any
 * number of them, draws the same figure, and rejects a label of no character
 * (docs/flowchart.md, Label inner whitespace). A label with a line break or a
 * comment in it stays as written.
 */
export function normalizeBlankLabels(
  source: Source,
  atoms: Atom[],
  values: readonly Node[],
): void {
  const edits: TextEdit[] = []
  for (const value of values) {
    if (
      (value.type !== "FlowchartLabel" && value.type !== "AgentflowLabel") ||
      value.kind !== "text"
    )
      continue
    const text = source.text.slice(...value.range)
    if (text !== " " && text !== "" && [...text].every(isSpaceOrTab))
      edits.push({ range: value.range, replacement: " " })
  }
  replaceInAtoms(source, atoms, edits)
}

/**
 * Prints the text of a style, from `range[0]` to `range[1]`, with the
 * whitespace around its first `:` as `normalizeStyleList` puts it. `use` is
 * what `normalizeStyleList` gives `addColonEdit` for the style.
 */
export function printStyleWithColon(
  source: Source,
  range: Range,
  use: ColonEditUse = {},
): Doc {
  const edits: TextEdit[] = []
  addColonEdit(source, trimStyle(source, range), edits, use)
  const [edit] = edits
  if (edit === undefined) return printAsWritten(source, ...range)
  return [
    printAsWritten(source, range[0], edit.range[0]),
    edit.replacement,
    printAsWritten(source, edit.range[1], range[1]),
  ]
}

/**
 * The text from `start` to `end`, which holds whitespace and directives only:
 * a run of spaces and tabs is one space, and a directive is as written.
 */
export function printStylesTail(
  source: Source,
  start: number,
  end: number,
): Doc {
  const parts: Doc[] = []
  let position = start
  while (position < end) {
    const directive = findTriviaAt(source, position)
    if (directive?.type === "Directive" && directive.range[0] === position) {
      parts.push(printAsWritten(source, position, directive.range[1]))
      position = directive.range[1]
      continue
    }
    let runEnd = position
    while (runEnd < end && isWhitespace(source.text[runEnd])) runEnd++
    const run = source.text.slice(position, runEnd)
    parts.push([...run].every(isSpaceOrTab) ? " " : run)
    position = Math.max(runEnd, position + 1)
  }
  return parts
}

/**
 * Where the styles end before the `;` at `semicolon`: before the whitespace
 * and the directives that stand between them.
 */
export function findEndOfStylesBefore(
  source: Source,
  start: number,
  semicolon: number,
): number {
  let position = semicolon
  for (;;) {
    while (position > start && isWhitespace(source.text[position - 1])) {
      position--
    }
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined) return position
    position = directive.range[0]
  }
}

/**
 * Whether a style of a link has a `stroke:` with a value of spaces and tabs
 * only, which mermaid.js reads as a colour that is blank and so draws no
 * colour (see `StyleListUse`, `isLinkStyle`): the style ends with `stroke:`
 * and at least one space or tab, and nothing else, follows. The `stroke:` is
 * the one that mermaid.js looks for in the text of the styles, wherever it
 * stands in the style (`x\:stroke: ` and `x: stroke: ` hold one), so it is no
 * colon of a key that decides. `text` is the style with the whitespace after
 * it.
 */
export function hasBlankStrokeValue(text: string): boolean {
  let end = text.length
  while (end > 0 && isSpaceOrTab(text[end - 1])) end--
  return end < text.length && text.slice(0, end).endsWith("stroke:")
}

/**
 * Whether the text of a style ends with a backslash that escapes the next
 * character: an odd number of backslashes lie at its end (`4px\` escapes, and
 * `4px\\` does not). `text` is the style without the whitespace after it.
 */
export function endsWithEscape(text: string): boolean {
  let backslashes = 0
  while (text[text.length - 1 - backslashes] === "\\") backslashes++
  return backslashes % 2 === 1
}

/**
 * Whether the text of a name ends with an escape of hexadecimal digits: a
 * backslash that no other backslash escapes, and one to six hexadecimal digits
 * after it (`fil\6c`). CSS reads one whitespace after such an escape as part of
 * the escape (docs/compatibility.md, Styles that are drawn the same).
 */
function endsWithHexEscape(text: string): boolean {
  let digits = 0
  while (digits < 6 && isHexDigit(text[text.length - 1 - digits])) digits++
  return digits > 0 && endsWithEscape(text.slice(0, text.length - digits))
}

/**
 * The end of the printed text of the last style of a statement whose styles
 * mermaid.js joins as they are (see `StyleListUse`, `joinsStyles`): `range` is
 * the style, and its end moves one character where a backslash that escapes
 * ends the style and a space or tab follows, since that character stays.
 */
export function endOfJoinedStyle(source: Source, range: Range): number {
  const [start, end] = range
  // The character after the style is the one that the lexer reads next, past a
  // directive that stands between them.
  const next = skipRemoved(source, end)
  return isSpaceOrTab(source.text[next]) &&
    endsWithEscape(textRead(source, start, end))
    ? next + 1
    : end
}

/**
 * Adds the edit that takes the whitespace before the first `:` of a style away
 * and puts one space after it, where the value is not empty. A style without
 * a name before the `:` has no whitespace before it to take away. The space
 * that a backslash before the `:` escapes stays, and the whitespace after it
 * goes: CSS reads the escaped space as part of the name. Where
 * `keepsGapAfterStroke` is set and the name ends with `stroke`, or
 * `keepsGapAfterFill` is set and the name ends with `fill`, one space stays
 * before the `:` if whitespace stood there. Where the style has a `reading`
 * (see `StyleListUse.readsRules`), its first `:` is the one that the reading
 * names, and a `:` that is the end of a selector of a rule keeps whether
 * whitespace stands before it and after it, a run becoming one space; a `:`
 * inside parentheses or brackets is left as written.
 */
export function addColonEdit(
  source: Source,
  [start, end]: Range,
  edits: TextEdit[],
  {
    keepsGapAfterStroke = false,
    keepsGapAfterFill = false,
    labelStyleNames = [],
    reading,
    dropsGapBeforeColon = false,
    readsSeparators = false,
  }: ColonEditUse = {},
): void {
  if (reading?.role === "inside") return
  const gap = findColonGap(
    source,
    start,
    end,
    reading?.colon,
    readsSeparators ? isSpaceTabOrSeparator : isSpaceOrTab,
  )
  if (gap === undefined) return
  const { nameEnd, colon, valueStart } = gap
  if (
    reading?.role === "selector" &&
    !(dropsGapBeforeColon && valueStart > colon + 1)
  ) {
    edits.push({
      range: [nameEnd, valueStart],
      replacement: `${nameEnd < colon ? " " : ""}:${valueStart > colon + 1 ? " " : ""}`,
    })
    return
  }
  const name = textRead(
    source,
    skipBlanksAndRemoved(source, start, nameEnd),
    nameEnd,
  )
  const spaceBeforeColon =
    nameEnd < colon &&
    ((keepsGapAfterStroke && name.endsWith("stroke")) ||
      (keepsGapAfterFill && name.endsWith("fill")) ||
      labelStyleNames.includes(name))
  edits.push({
    range: [nameEnd, valueStart],
    replacement: `${spaceBeforeColon ? " " : ""}:${valueStart < end ? " " : ""}`,
  })
}

/** What decides the edit that `addColonEdit` makes for a style. */
export interface ColonEditUse {
  readonly keepsGapAfterStroke?: boolean
  readonly keepsGapAfterFill?: boolean
  readonly labelStyleNames?: readonly string[]
  /** How the style sheet reads the style (see `readStyles`). */
  readonly reading?: StyleReading
  /**
   * mermaid.js takes the whitespace before the `:` of the style away (see
   * `StyleListUse.dropsGapBeforeFirstColon`).
   */
  readonly dropsGapBeforeColon?: boolean
  /**
   * U+2028 and U+2029 beside the `:` go away with the spaces and tabs (see
   * `StyleListUse.readsSeparators`).
   */
  readonly readsSeparators?: boolean
}

/** Where the first `:` of a style stands, and the text around it. */
interface ColonGap {
  /**
   * The end of the name that stays: where the whitespace before the `:` that
   * goes away starts, after the space that a backslash escapes.
   */
  readonly nameEnd: number
  /** The offset of the `:`. */
  readonly colon: number
  /** The offset of the first character after the whitespace after the `:`. */
  readonly valueStart: number
}

/**
 * The first `:` of the style at `[start, end)` that no escape, comment,
 * string, or `url(` holds (see `findStyleColon`) and the whitespace around it,
 * or undefined where the style has none. A style that starts with the `:` has no name before it.
 * A backslash directly before the whitespace before the `:` escapes its first
 * space, and CSS reads the first whitespace after the digits of an escape of
 * hexadecimal digits (`\6c `) as part of the escape, so that whitespace stays
 * and the whitespace after it goes (see `endsWithHexEscape`).
 */
function findColonGap(
  source: Source,
  start: number,
  end: number,
  colon = findStyleColon(source, start, end),
  isBlank = isSpaceOrTab,
): ColonGap | undefined {
  const { text } = source
  if (colon === -1) return undefined
  // A U+2028 or U+2029 before a style is no part of its name.
  let nameStart = start
  while (nameStart < colon && isBlank(text[nameStart])) nameStart++
  let valueStart = colon + 1
  while (valueStart < end && isBlank(text[valueStart])) valueStart++
  let nameEnd = colon
  while (nameEnd > nameStart && isBlank(text[nameEnd - 1])) nameEnd--
  if (nameEnd === nameStart && colon > nameStart) return undefined
  // The colon's padding cannot replace an indivisible removed item. Where a
  // directive ends the name, stands beside the `:`, or starts the value, or the
  // style holds a `;` that the line rule ignores, the colon stays as written,
  // with an escape before it (docs/state.md, Semicolons at the end of a style
  // statement).
  if (
    holdsIgnoredSemicolon(source, start, end) ||
    holdsRemoved(
      source,
      Math.max(nameEnd - 1, start),
      Math.min(valueStart + 1, end),
    )
  )
    return undefined
  const name = textRead(source, nameStart, nameEnd)
  const keepsSpace =
    nameEnd < colon && (endsWithEscape(name) || endsWithHexEscape(name))
  return { nameEnd: keepsSpace ? nameEnd + 1 : nameEnd, colon, valueStart }
}

/**
 * The rules of a `class` statement: the names of the entities and the
 * classes are lists separated by `,` followed by one space, and the first
 * class stands after one space.
 */
export function classStatementRules(
  source: Source,
  names: readonly Node[],
  classes: readonly Node[],
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  addNameListRules(source, names, rules)
  addNameListRules(source, classes, rules)
  return rules
}

/**
 * The rules of a direction line: the text before and after, kept as written,
 * is separated from `direction` by one space where it was written apart, and
 * the value stands after one space.
 */
export function directionRules(
  source: Source,
  statement: { readonly range: Range; readonly textBefore: Node | null },
): Map<number, GapRule> {
  const keyword = expectToken(
    findStructuralToken(
      source,
      statement.textBefore?.range[1] ?? statement.range[0],
    ),
    "`direction`",
  )
  const value = expectToken(
    findStructuralToken(source, keyword.range[1]),
    "the value of a direction line",
  )
  return new Map<number, GapRule>([[value.range[0], "space"]])
}

/**
 * The rules of a direction line of a class or a state diagram: where only
 * whitespace and a `;` that the line rule ignores stand between `direction` and
 * the value, those of `directionRules`, since mermaid.js reads a value that
 * touches that `;`, as in `direction;LR`, as part of the word (docs/class.md and
 * docs/state.md, Multi-line statements). Elsewhere they give no rule, so the
 * whitespace around a directive there stays as it is written.
 */
export function ignoredSemicolonDirectionRules(
  source: Source,
  statement: { readonly range: Range; readonly textBefore: Node | null },
): Map<number, GapRule> {
  const rules = directionRules(source, statement)
  let ignored = false
  for (const value of rules.keys()) {
    const keyword = expectToken(
      findStructuralTokenEndingBefore(source, value),
      "`direction`",
    )
    for (let offset = keyword.range[1]; offset < value; offset++) {
      if (source.ignoredSemicolons.has(offset)) ignored = true
      else if (!isWhitespace(source.text[offset])) return new Map()
    }
  }
  return ignored ? rules : new Map()
}

/**
 * The rules of an `accTitle` or `accDescr` line: the `:` touches the keyword,
 * also after the directives that stand between them, which take one space before
 * the first, and the text stands after one space (docs/compatibility.md, A
 * description block on one line).
 */
export function accessibilityRules(
  source: Source,
  statement: { readonly range: Range; readonly value: Node | null },
  rules: Map<number, GapRule> = new Map(),
): Map<number, GapRule> {
  const keyword = expectToken(
    findStructuralToken(source, statement.range[0]),
    "`accTitle` or `accDescr`",
  )
  const colon = expectToken(
    findStructuralToken(source, keyword.range[1]),
    "the `:` after `accTitle` or `accDescr`",
  )
  expectValue(colon, ":")
  const directive =
    findTriviaBetween(source, keyword.range[1], colon.range[0]).length > 0
  rules.set(colon.range[0], directive ? "single" : "none")
  if (statement.value !== null) rules.set(statement.value.range[0], "space")
  return rules
}

/** Where the text of a title or an event starts that a later line holds. */
export function findContinuedTextStart(source: Source, value: Range): number {
  let [position] = value
  for (;;) {
    const [trivia] = findTriviaBetween(source, position, position + 1)
    if (trivia?.range[0] === position) position = trivia.range[1]
    else if (isBreakOrBlank(source.text[position])) position++
    else return position
  }
}

/** Whether a character is a space, a tab, or a part of a line break. */
function isBreakOrBlank(character: string): boolean {
  return isSpaceOrTab(character) || character === "\n" || character === "\r"
}

/** Whether an atom at or after `from` holds spaces and tabs only. */
export function isIndentation(
  source: Source,
  atom: Atom,
  from: number,
): boolean {
  if (atom.start < from) return false
  for (let position = atom.start; position < atom.end; position++) {
    if (!isSpaceOrTab(source.text[position])) return false
  }
  return true
}
