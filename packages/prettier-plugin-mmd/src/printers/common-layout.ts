import type {
  Node,
  Range,
  CynefinTitleStatement,
  CynefinAccTitleStatement,
  CynefinAccDescrStatement,
  CynefinAccDescrBlockStatement,
  WardleyTitleStatement,
  WardleyAccTitleStatement,
  WardleyAccDescrStatement,
  WardleyAccDescrBlockStatement,
  RailroadTitleStatement,
  RailroadAccTitleStatement,
  RailroadAccDescrStatement,
  RailroadAccDescrBlockStatement,
  RadarTitleStatement,
  RadarAccTitleStatement,
  RadarAccDescrStatement,
  RadarAccDescrBlockStatement,
  ArchitectureTitleStatement,
  ArchitectureAccTitleStatement,
  ArchitectureAccDescrStatement,
  ArchitectureAccDescrBlockStatement,
  InfoTitleStatement,
  InfoAccTitleStatement,
  InfoAccDescrStatement,
  InfoAccDescrBlockStatement,
  PieTitleStatement,
  PieAccTitleStatement,
  PieAccDescrStatement,
  PieAccDescrBlockStatement,
  GitgraphTitleStatement,
  GitgraphAccTitleStatement,
  GitgraphAccDescrStatement,
  GitgraphAccDescrBlockStatement,
  PacketTitleStatement,
  PacketAccTitleStatement,
  PacketAccDescrStatement,
  PacketAccDescrBlockStatement,
  TreeviewTitleStatement,
  TreeviewAccTitleStatement,
  TreeviewAccDescrStatement,
  TreeviewAccDescrBlockStatement,
  TreemapTitleStatement,
  TreemapAccTitleStatement,
  TreemapAccDescrStatement,
  TreemapAccDescrBlockStatement,
} from "@mmd-toolkit/ast"
import { diagramTypesWithJisonAccessibilityLines } from "./acc-value-join.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import type {
  DescriptionBlockOptions,
  DescriptionBlockStatement,
  TextEdit,
} from "./layout.ts"
import {
  collectAtoms,
  editsBesides,
  expectToken,
  findAccDescrBlockClosing,
  findDescriptionOpening,
  layoutDescriptionBlock,
  replaceInAtoms,
} from "./layout.ts"
import {
  accessibilityRules,
  endsWithDirectives,
  trimmedTextDirectiveEdits,
  trimTextAfterKeyword,
  trimmedTextEnd,
} from "./statement-rules.ts"
import {
  findTextStart,
  collapsedRunsAtom,
  findSemicolonTail,
  findTextEnd,
  semicolonEndedTextEdits,
  semicolonTailEdits,
  blockSemicolonEndedTextEdits,
} from "./text-runs.ts"
import { singleTabTextSlots } from "./text-slots.ts"
import {
  findSeparatorBeforeLastComment,
  findValueLineEnd,
  gapKeepsLineBreak,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import { readsCommentAsText } from "./text-line-directives.ts"
import {
  includesLineSeparator,
  isFollowedByComment,
  isSeparatedComment,
  printsDescriptionLine,
  takesSpaceAtLineEnd,
} from "./gap.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findDirectiveEndingAt,
  findDirectiveRangesBetween,
  findStructuralToken,
  findTokensBetween,
  findTokenStartingAt,
  findTriviaBetween,
  isInlineWhitespace,
  isLineSeparator,
  isSeparatorGapCharacter,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  skipBlanks,
  skipRemoved,
  textRead,
} from "./source.ts"

type CommonStatement = (
  | CynefinTitleStatement
  | CynefinAccTitleStatement
  | CynefinAccDescrStatement
  | CynefinAccDescrBlockStatement
  | WardleyTitleStatement
  | WardleyAccTitleStatement
  | WardleyAccDescrStatement
  | WardleyAccDescrBlockStatement
  | RailroadTitleStatement
  | RailroadAccTitleStatement
  | RailroadAccDescrStatement
  | RailroadAccDescrBlockStatement
  | RadarTitleStatement
  | RadarAccTitleStatement
  | RadarAccDescrStatement
  | RadarAccDescrBlockStatement
  | ArchitectureTitleStatement
  | ArchitectureAccTitleStatement
  | ArchitectureAccDescrStatement
  | ArchitectureAccDescrBlockStatement
  | InfoTitleStatement
  | InfoAccTitleStatement
  | InfoAccDescrStatement
  | InfoAccDescrBlockStatement
  | PieTitleStatement
  | PieAccTitleStatement
  | PieAccDescrStatement
  | PieAccDescrBlockStatement
  | GitgraphTitleStatement
  | GitgraphAccTitleStatement
  | GitgraphAccDescrStatement
  | GitgraphAccDescrBlockStatement
  | PacketTitleStatement
  | PacketAccTitleStatement
  | PacketAccDescrStatement
  | PacketAccDescrBlockStatement
  | TreeviewTitleStatement
  | TreeviewAccTitleStatement
  | TreeviewAccDescrStatement
  | TreeviewAccDescrBlockStatement
  | TreemapTitleStatement
  | TreemapAccTitleStatement
  | TreemapAccDescrStatement
  | TreemapAccDescrBlockStatement
) & {
  readonly textAfter?: readonly Node[]
  readonly textBeforeOpen?: readonly Node[]
}

/**
 * Those of the types above where a version that counts shows the runs inside an
 * `accTitle` in a tooltip, so that its line keeps the whitespace written there.
 * The other types of this layout print each run inside an `accTitle` as one
 * space.
 */
const tooltipRunsBodies: ReadonlySet<string> = new Set([
  "GitgraphDiagram",
  "PieDiagram",
])

/**
 * Whether a `%%` starts at `offset`: that of a comment, or that of a `%%{` that
 * mermaid.js does not remove as a directive, which is one that no word
 * character follows after the whitespace behind the `%%{` (`%%{}%%`), and which
 * the pinned grammar hides as a directive of its own. The caller has skipped
 * the directives that mermaid.js removes (`skipRemoved`), so a `%%{` found here
 * is of the second kind, and the oldest version that counts reads its `%%` as
 * text, as it does the `%%` of a comment (docs/compatibility.md, Accessibility
 * lines that the oldest version reads to the end).
 */
function startsPercent(source: Source, offset: number): boolean {
  return source.text.startsWith("%%", offset)
}

/**
 * The diagram type whose `title` the oldest version that counts reads with a
 * lexer built with jison, which takes a whitespace character that is no space
 * or tab before a `%%` as a part of the title, where the later versions trim
 * it (docs/pie.md, Title). That version rejects the `title` of a gitGraph
 * (docs/gitgraph.md, Title and common values).
 */
const diagramTypeWithJisonTitle = "pie"

/**
 * Whether a whitespace character that is no space or tab stands between the
 * text of a value and the `%%` comment at `commentStart`, with or without
 * directives, which mermaid.js removes first, among the whitespace.
 */
function holdsOtherWhitespaceBeforeComment(
  source: Source,
  valueStart: number,
  commentStart: number,
): boolean {
  let position = commentStart
  for (;;) {
    while (position > valueStart && isWhitespace(source.text[position - 1])) {
      if (!isSpaceOrTab(source.text[position - 1])) return true
      position--
    }
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] <= valueStart)
      return false
    position = directive.range[0]
  }
}

/** Whether the statement is an `accTitle:` line. */
function isAccTitle(statement: CommonStatement): boolean {
  return statement.type.includes("AccTitle")
}

/**
 * Whether the value of a common line holds a directive or a comment, which
 * `layoutCommonLine` prints as written unless the value ends with directives.
 */
export function valueHoldsTrivia(source: Source, value: Node): boolean {
  return findTriviaBetween(source, ...value.range).length > 0
}

/**
 * Whether the value at `range` ends its line and nothing but whitespace
 * follows its last `;`, which the line rule ignores. A U+2028 or U+2029 in
 * that whitespace is left out, as where no `;` stands. Before anything else on
 * the line it stays: the line rule reads the text up to it as the line, which
 * ends with the `;`.
 */
function endsLineAfterSemicolon(source: Source, [start, end]: Range): boolean {
  const next = source.text[end]
  return (
    (next === undefined || next === "\n" || next === "\r") &&
    source.ignoredSemicolons.has(commonValueTextEnd(source, start, end) - 1)
  )
}

/**
 * The end of the value of a common line without its trailing whitespace: where
 * the printed text of the line ends, and where the whitespace that follows it,
 * a U+2028 or U+2029 included, is a gap.
 */
export function commonValueTextEnd(
  source: Source,
  start: number,
  end: number,
): number {
  let textEnd = end
  while (textEnd > start && isWhitespace(source.text[textEnd - 1])) textEnd--
  return textEnd
}

/**
 * Where the whitespace that the planned indentation of the next line supplies
 * starts, after a line that ends with `statement`. A `title` with no text ends
 * where its keyword ends, and the whitespace after it is no part of its range,
 * unlike the whitespace after a title with text. That whitespace, when a
 * directive or a comment follows it on the line, is a gap of the line, which a
 * gap rule prints as one space, and no indentation of the next line, so the
 * run starts after the last of those items (docs/treemap.md and
 * docs/treeview.md, Title). A title or an accessibility line that ends before a
 * U+2028 or U+2029 (see `findValueLineEnd`) has the run start there, as at a
 * line break, or after the directives that follow the character.
 */
export function relocatedWhitespaceStart(
  source: Source,
  statement: Node,
  end: number,
): number {
  const valueLineEnd = findValueLineEnd(source, statement.range[0])
  const endsAtSeparator = valueLineEnd !== undefined && valueLineEnd < end
  if (
    !endsAtSeparator &&
    !statement.type.endsWith("TitleStatement") &&
    !printsDescriptionLine(source, statement)
  )
    return end
  const isBlank = endsAtSeparator ? isSeparatorGapCharacter : isSpaceOrTab
  let position = endsAtSeparator ? valueLineEnd : end
  let after = position
  for (;;) {
    while (isBlank(source.text.charAt(position))) position++
    const item = findTriviaBetween(source, position, position + 1)[0]
    // A comment after the character goes on a line of its own.
    if (item === undefined || (endsAtSeparator && item.type !== "Directive"))
      return after
    position = item.range[1]
    after = position
  }
}

/**
 * The space before each directive that ends a text and touches what precedes
 * it, in a diagram that prints one there (see `takesSpaceAtLineEnd`).
 */
function spaceBeforeEndDirectives(
  source: Source,
  text: Range,
): readonly TextEdit[] {
  return findTriviaBetween(source, ...text)
    .filter(
      (item) => item.type === "Directive" && takesSpaceAtLineEnd(source, item),
    )
    .map(({ range }) => ({ range: [range[0], range[0]], replacement: " " }))
}

/**
 * The first offset from `offset` on that holds neither whitespace, line breaks
 * included, nor a closed directive: where a comment that follows `offset`
 * starts once mermaid.js has removed the directives.
 */
function skipToCommentPlace(source: Source, offset: number): number {
  let position = offset
  while (position < source.text.length) {
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) position = directive[1]
    else if (isWhitespace(source.text[position])) position++
    else break
  }
  return position
}

/**
 * The edits that print as one space each run of whitespace in `[from, to)` that
 * holds a U+2028 or a U+2029: every such run where only whitespace and
 * directives stand there, and otherwise the run that starts at `from`, unless a
 * closed directive follows it. Where a comment follows such a run, the line is
 * one that a comment line joins, and none is returned (docs/compatibility.md, A
 * comment line after U+2028 or U+2029).
 */
function separatorRunEdits(
  source: Source,
  from: number,
  to: number,
): TextEdit[] {
  const holdsText = textRead(source, from, to).trim() !== ""
  const edits: TextEdit[] = []
  // No comment follows a run that ends before this offset: it was looked for
  // once from an earlier run, and each run does not read to the end again.
  let searched = from
  let position = from
  while (position < to) {
    let end = position
    while (end < to && isWhitespace(source.text[end])) end++
    if (includesLineSeparator(source.text.slice(position, end))) {
      if (end >= searched) {
        searched = skipToCommentPlace(source, end)
        if (
          source.text.startsWith("%%", searched) &&
          source.text[searched + 2] !== "{"
        )
          return []
      }
      edits.push({ range: [position, end], replacement: " " })
    }
    const directive = findClosedDirectiveRangeStartingAt(source, end)
    // Where text follows a closed directive, the run before it stays; what
    // follows a directive that a U+2028 cuts is text itself.
    if (holdsText) return directive === undefined ? edits : []
    position = directive === undefined ? end + 1 : directive[1]
  }
  return edits
}

/**
 * The value of the title whose keyword ends at `keywordEnd`, as the printed
 * line holds it. The tree holds a directive that two or more spaces or tabs
 * lead to in the value, and one that a single one leads to before it. Where
 * text follows that directive, the keyword is printed with one space after it,
 * so the value starts after the directive here too: what stands beside the text
 * is then decided as on the printed line, and a second formatting changes
 * nothing. A line of directives and comments only keeps the blanks as written,
 * and a U+2028 or U+2029 before the text keeps what stands before it as written.
 */
function titleValue(
  source: Source,
  keywordEnd: number,
  value: NonNullable<CommonStatement["value"]>,
): NonNullable<CommonStatement["value"]> {
  const [start, end] = value.range
  let position = keywordEnd
  while (isSpaceOrTab(source.text.charAt(position))) position++
  const directive = findTriviaBetween(source, position, end).at(0)
  if (start >= position || directive?.range[0] !== position) return value
  let text = directive.range[1]
  while (text < end && isInlineWhitespace(source.text[text])) text++
  return text < end &&
    !startsPercent(source, text) &&
    !isLineSeparator(source.text[text])
    ? { ...value, range: [directive.range[1], end] }
    : value
}

/**
 * The range without what follows a U+2028 or U+2029 that starts a comment line
 * which joins nothing, the character included: the comment goes on a line of its
 * own (docs/compatibility.md, A comment line after U+2028 or U+2029). The
 * directives that then end the line are left out too, as the tree leaves them
 * outside a value that a line break follows, and so are the spaces and tabs
 * after a `;` that the line rule ignores, which would end the line.
 */
export function rangeBeforeCommentLine(
  source: Source,
  [start, end]: Range,
): [number, number] {
  const separator = findSeparatorBeforeLastComment(source, start)
  if (separator === undefined || separator >= end) return [start, end]
  let cut = separator
  for (;;) {
    let position = cut
    while (position > start && isSpaceOrTab(source.text[position - 1]))
      position--
    if (source.ignoredSemicolons.has(position - 1)) return [start, position]
    const directive = findClosedDirectiveRangeEndingAt(source, position)
    if (directive === undefined || directive[0] <= start) return [start, cut]
    cut = directive[0]
  }
}

/**
 * Shared compact line forms never read the next physical line (docs/pie.md,
 * Accessibility lines; docs/gitgraph.md, Title and common values).
 */
export function layoutCommonLine(
  source: Source,
  statement: CommonStatement,
  isTitle: boolean,
): AtomLayout {
  const [start, end] = rangeBeforeCommentLine(source, statement.range)
  const keyword = expectToken(
    findStructuralToken(source, start),
    "the common keyword",
  )
  const delimiter = isTitle
    ? keyword
    : expectToken(
        findStructuralToken(source, keyword.range[1]),
        "the accessibility colon",
      )
  const written =
    isTitle && statement.value !== null
      ? titleValue(source, delimiter.range[1], statement.value)
      : statement.value
  const value =
    written === null
      ? null
      : {
          ...written,
          range: [
            Math.min(written.range[0], end),
            Math.min(written.range[1], end),
          ] as [number, number],
        }
  const hasTrivia = value !== null && valueHoldsTrivia(source, value)
  const diagramType = source.root.diagramType
  const commentStart =
    value === null ? null : skipRemoved(source, value.range[1])
  const commentFollows =
    commentStart !== null && startsPercent(source, commentStart)
  // A `%%` right after the value of an `accTitle`, also after the directives
  // that mermaid.js removes first, and the `%%` of a `%%{}%%` that it does not
  // remove, is a part of the title to the oldest version that counts, with the
  // whitespace before it, so the line stays as written (docs/pie.md,
  // Accessibility lines).
  const accTitleReachesComment =
    commentFollows &&
    isAccTitle(statement) &&
    diagramTypesWithJisonAccessibilityLines.has(diagramType)
  // For the `title` of a pie chart and the `accDescr` line of a pie chart and a
  // gitGraph, that version draws only a whitespace character that is no space
  // or tab before the `%%` as a part of the text, where the later versions trim
  // it, so only that character stays; spaces and tabs are drawn the same, and
  // a value with a directive inside it is printed as in the other diagrams
  // (docs/pie.md, Title and Accessibility lines).
  const gapReachesComment =
    value !== null &&
    commentStart !== null &&
    commentFollows &&
    !hasTrivia &&
    !isAccTitle(statement) &&
    (isTitle
      ? diagramType === diagramTypeWithJisonTitle
      : diagramTypesWithJisonAccessibilityLines.has(diagramType)) &&
    holdsOtherWhitespaceBeforeComment(source, value.range[0], commentStart)
  const valueReachesComment = accTitleReachesComment || gapReachesComment
  // The `;` that the line rule ignores and that ends the text, with the
  // directives and blanks after it, is what follows the text. The tree holds it
  // in the value where whitespace follows the last directive and leaves it out
  // where nothing does, and the text is printed as it is in the second case, so
  // that the line is printed the same with and without the whitespace at its end
  // (docs/compatibility.md, Lines that hold a `;`).
  const isTailBlank =
    value !== null && endsLineAfterSemicolon(source, value.range)
      ? isWhitespace
      : isInlineWhitespace
  const tail =
    value === null ||
    valueReachesComment ||
    (statement.textAfter?.length ?? 0) > 0
      ? null
      : findSemicolonTail(source, value.range, isTailBlank)
  const textHasTrivia =
    tail === null
      ? hasTrivia
      : findTriviaBetween(source, value!.range[0], tail.semicolon).length > 0
  const endsInDirectives =
    textHasTrivia &&
    !valueReachesComment &&
    (statement.textAfter?.length ?? 0) === 0 &&
    endsWithDirectives(
      source,
      [
        // Whitespace before the text of a title is none of it, a U+2028 or
        // U+2029 too.
        isTitle
          ? skipBlanks(source, ...value!.range, isWhitespace)
          : value!.range[0],
        tail?.semicolon ?? value!.range[1],
      ],
      // Before a comment that a version reads as text, whitespace other than
      // spaces and tabs stays.
      commentFollows && readsCommentAsText(source, !isTitle)
        ? isSpaceOrTab
        : isInlineWhitespace,
      true,
      "ends",
      true,
    )
  let valueStart = value?.range[0] ?? delimiter.range[1]
  let valueEnd = tail?.semicolon ?? value?.range[1] ?? valueStart
  const valueTextEnd = trimmedTextEnd(
    source,
    valueStart,
    valueEnd,
    isWhitespace,
  )
  const trimsEnd = !valueReachesComment && (!textHasTrivia || endsInDirectives)
  if (trimsEnd) valueEnd = valueTextEnd.end
  if (!textHasTrivia) {
    // The text of a value that follows a second whitespace character starts
    // at that character, so a `;` that the line rule ignores can come before
    // the first character that is read. It is a gap item, as it is when one
    // whitespace character stands before it.
    while (
      valueStart < valueEnd &&
      (source.text[valueStart].trim() === "" ||
        source.ignoredSemicolons.has(valueStart))
    )
      valueStart++
    // A `%%` right after the value of an `accTitle` is a comment to the
    // pinned grammar and the end of the title to the later versions, and a part
    // of the title to the oldest version that counts, which shows the title as
    // a tooltip: the whitespace before the `%%` stays (docs/pie.md,
    // Accessibility lines).
    if (!valueReachesComment)
      valueEnd = commonValueTextEnd(source, valueStart, valueEnd)
  } else if (endsInDirectives) {
    while (valueStart < valueEnd && source.text[valueStart].trim() === "")
      valueStart++
  }
  const holdsTrivia = textHasTrivia && !endsInDirectives
  // The `:` of an accessibility line, and the keyword of a title line, take
  // their one space also where the text holds a directive, so the text starts
  // after the spaces and tabs that follow. One that has only whitespace before
  // its first directive starts at the `:` or the keyword, and
  // `trimmedTextDirectiveEdits` spaces the directives.
  let startsAtColon = holdsTrivia
  if (holdsTrivia) {
    valueStart = delimiter.range[1]
    const text: Range = [valueStart, valueEnd]
    if (
      (statement.type?.endsWith("AccDescrStatement") === true ||
        findDirectiveRangesBetween(source, ...text).length > 0) &&
      !findTextStart(source, text, isWhitespace).skipsDirective
    ) {
      valueStart = findTextStart(source, text, isSpaceOrTab).start
      startsAtColon = false
    }
  }
  // A text that holds a directive stays as written, but the blanks before a
  // `;` that the line rule ignores and that ends it are left out whatever
  // stands after the `;` (see `findTextEnd`): the value of the tree ends before
  // that `;` where nothing but blanks follows it.
  if (
    holdsTrivia &&
    !valueReachesComment &&
    value !== null &&
    source.ignoredSemicolons.has(valueEnd)
  )
    valueEnd = commonValueTextEnd(source, value.range[0], valueEnd)
  const printedValue =
    valueStart < valueEnd
      ? { ...value!, range: [valueStart, valueEnd] as [number, number] }
      : null
  const lineRules = isTitle
    ? new Map<number, GapRule>()
    : accessibilityRules(source, {
        range: statement.range,
        value: printedValue,
      })
  if (printedValue !== null)
    lineRules.set(valueStart, startsAtColon ? "none" : "space")
  if (tail !== null) lineRules.set(tail.semicolon, "none")
  // Collect only the keyword/delimiter and the trimmed value. The original
  // RawText token includes padding and must not be collected a second time.
  const atoms: Atom[] = [
    ...collectAtoms(source, start, delimiter.range[1], [], []),
    ...(printedValue === null ? [] : [{ start: valueStart, end: valueEnd }]),
    ...(tail === null ? [] : [{ start: tail.semicolon, end: tail.end }]),
    ...(statement.textAfter ?? []).map((item) => ({
      start: item.range[0],
      end: item.range[1],
    })),
  ]
  if (tail !== null)
    replaceInAtoms(
      source,
      atoms,
      semicolonTailEdits(source, tail.semicolon, tail.end, isTailBlank),
    )
  // A U+2028 or a U+2029 before the text of a title, and among the whitespace
  // around the directives of a title of directives only, is no part of a drawn
  // text, so it is printed as one space with the whitespace beside it
  // (docs/compatibility.md, Texts after a keyword that are drawn the same).
  if (holdsTrivia && isTitle && value !== null)
    replaceInAtoms(
      source,
      atoms,
      separatorRunEdits(source, delimiter.range[1], valueEnd),
    )
  // A text that stays as written for a directive in it has one space on each
  // side of the directives that start it, as the texts of the other diagram
  // types do (docs/compatibility.md, A directive at the start of one of the
  // texts).
  if (holdsTrivia)
    replaceInAtoms(
      source,
      atoms,
      trimmedTextDirectiveEdits(source, [delimiter.range[1], valueEnd]),
    )
  // A text that ends with directives prints them as at the end of a line, and
  // leaves out the whitespace at its end (docs/compatibility.md, Texts after a
  // keyword that are drawn the same). The runs inside an `accTitle` that the
  // browser shows as a tooltip stay. The run before the last directive holds
  // any whitespace, a U+2028 or U+2029 too,
  // which the line without blanks after the directive prints as one space too.
  if (endsInDirectives) {
    trimTextAfterKeyword(
      source,
      atoms,
      [valueStart, valueEnd],
      isAccTitle(statement) && tooltipRunsBodies.has(source.root.body.type)
        ? "kept"
        : "collapsed",
      isWhitespace,
      undefined,
      spaceBeforeEndDirectives(source, [valueStart, valueEnd]),
    )
  }
  // A line with no text ends in its directives, and one that touches the `:`
  // stands before the value, which is what is between the directives. It takes
  // its space as one that ends a line does (docs/compatibility.md, Directives
  // at the end of a line). Where a comment follows on the line, it stays
  // touching.
  if (
    value !== null &&
    findTextStart(source, [delimiter.range[1], value.range[1]], isWhitespace)
      .start === value.range[1] &&
    !isFollowedByComment(source, value.range[1])
  )
    replaceInAtoms(
      source,
      atoms,
      spaceBeforeEndDirectives(source, [delimiter.range[1], value.range[0]]),
    )
  // The runs inside the text are drawn as one space (docs/compatibility.md,
  // Runs of whitespace in a text that are drawn the same), except in an
  // `accTitle` that the browser shows as a tooltip, and whose text still ends
  // before the blanks that stand before an ignored `;` (see `findTextEnd`),
  // unless a `%%` follows the `;`: the oldest version that counts reads that
  // `%%` as a part of the title, with the blanks before the `;` that the line
  // rule leaves in it (docs/pie.md, Accessibility lines). The edits of the end
  // of the line come first, so that the atom keeps them (see `replaceInAtoms`).
  const valueIndex = atoms.findIndex(
    (atom) => atom.start === valueStart && atom.end === valueEnd,
  )
  if (printedValue !== null && valueIndex !== -1) {
    if (!isAccTitle(statement) || !tooltipRunsBodies.has(source.root.body.type))
      atoms[valueIndex] = collapsedRunsAtom(source, atoms[valueIndex], {
        singleTabs: singleTabTextSlots[statement.type] !== undefined,
      })
    else if (!accTitleReachesComment)
      replaceInAtoms(
        source,
        atoms,
        semicolonEndedTextEdits(source, valueStart, valueEnd, false),
      )
  }
  // An ignored `;` at the trimmed end stays against the text, as when its
  // trailing blanks lie outside the value (docs/pie.md, Accessibility lines).
  if (trimsEnd && valueTextEnd.trailingBlanks !== null) {
    atoms.push({ start: valueTextEnd.end, end: valueTextEnd.end + 1 })
    lineRules.set(valueTextEnd.end, "none")
  }
  let layout: AtomLayout = {
    atoms,
    rules: lineRules,
    outdented: new Set(),
    lineBreaks: "kept",
    // Common line-value edges trim Unicode whitespace too. These forms never
    // read a next-line value (docs/pie.md and docs/gitgraph.md).
    joinedBefore: new Set(
      printedValue !== null && !holdsTrivia ? [valueStart] : [],
    ),
  }
  // Null values can still contain common directives outside their range.
  let textEnd = statement.textAfter?.at(0)?.range[0] ?? end
  // The blanks before a comment line that goes on a line of its own would end
  // the line.
  if (end < statement.range[1])
    while (isSpaceOrTab(source.text.charAt(textEnd - 1))) textEnd--
  if (
    printedValue === null &&
    delimiter.range[1] < textEnd &&
    findTriviaBetween(source, delimiter.range[1], textEnd).length > 0
  ) {
    const atomsWithGap: Atom[] = [
      ...layout.atoms,
      { start: delimiter.range[1], end: textEnd },
    ].sort((a, b) => a.start - b.start)
    // One space is printed before a comment that a directive touches, and the
    // value of that printed line holds the directive, with the whitespace
    // before it as the text. So the directives before that whitespace are
    // spaced as before any other text.
    if (commentStart !== null && isSeparatedComment(source, commentStart))
      replaceInAtoms(
        source,
        atomsWithGap,
        trimmedTextDirectiveEdits(source, [delimiter.range[1], textEnd]),
      )
    layout = {
      ...layout,
      atoms: atomsWithGap,
      rules: new Map([...lineRules, [delimiter.range[1], "none"]]),
    }
  }

  return layout
}

/**
 * The layout of a block whose text may end with a `;` that the line rule
 * ignores, with directives after it (docs/compatibility.md, A description block
 * on one line). The text of such a block runs to the `}`, as the text of a line
 * runs to its end, and it is printed as the text of a line is, by the same edits
 * (`semicolonEndedTextEdits`): the runs inside it are one space, except where a
 * directive stands in it, the `;` stands against the text, and a run before a
 * directive that follows the `;` is one space. A diagram type whose tree stops
 * the range of the text before the `;` has no node for what follows it, so the
 * range is extended here.
 */
export function layoutDescriptionBlockEndingInSemicolon(
  source: Source,
  statement: DescriptionBlockStatement,
  end: number,
  valueTypes: ReadonlySet<Node["type"]>,
  options: DescriptionBlockOptions = {},
): AtomLayout {
  const value = statement.value
  const closer = findAccDescrBlockClosing(source, {
    range: statement.range,
    value,
    closed: statement.closed ?? true,
  })
  if (value === null || closer === null)
    return layoutDescriptionBlock(source, statement, end, valueTypes, options)
  // The whitespace before the `}` that is no line break is trimmed from the
  // text by mermaid.js, so it ends no part of it; a line break stops the text,
  // and no `;` then ends it.
  let textEnd = closer
  while (
    textEnd > value.range[0] &&
    isInlineWhitespace(source.text[textEnd - 1])
  )
    textEnd--
  const { semicolon } = findTextEnd(source, value.range[0], textEnd)
  if (semicolon === null)
    return layoutDescriptionBlock(source, statement, end, valueTypes, options)
  const layout = layoutDescriptionBlock(source, statement, end, valueTypes, {
    ...options,
    textEnd,
  })
  // An atom can already hold the edits of the runs before a directive that
  // ends a line of the block. The edits of the `;` go before them where they
  // meet, so they are taken out and applied again below, after those.
  const earlier = layout.atoms.flatMap((atom) => atom.edits ?? [])
  const atoms = layout.atoms.map((atom) => {
    if (atom.edits === undefined) return atom
    const { doc: _doc, edits: _edits, ...unedited } = atom
    return unedited
  })
  const keyword = expectToken(
    findTokenStartingAt(source, statement.range[0]),
    "the description keyword",
  )
  const brace = expectToken(
    findDescriptionOpening(source, keyword, options.opening),
    "the description opener",
  )
  // The text starts after the `{`, so that a directive before its first word is
  // among its marks, as it is in a line (docs/compatibility.md, Runs of
  // whitespace in a text that are drawn the same).
  const edits = blockSemicolonEndedTextEdits(
    source,
    value.range[0],
    brace.range[1],
    textEnd,
  )
  replaceInAtoms(source, atoms, [...edits, ...editsBesides(edits, earlier)])
  return { ...layout, atoms }
}

/**
 * Shared block edges and aligned closer, followed by retained hidden suffixes
 * (docs/pie.md, Description blocks; docs/gitgraph.md, Title and common values).
 */
export function layoutCommonDescription(
  source: Source,
  statement: CommonStatement,
  valueTypes: ReadonlySet<Node["type"]>,
  options: {
    readonly keepsColumns?: boolean
    /** The `{` stays at the column of the statement, as box syntax needs. */
    readonly keepsOpeningAtStatement?: boolean
    /** Keep the gap where joining it changes the reading of the diagram. */
    readonly keepsOpeningGap?: boolean
  } = {},
): AtomLayout {
  const [start, end] = statement.range
  const after = statement.textAfter?.at(0)?.range[0] ?? end
  const closing = findTokensBetween(source, start, after).findLast(
    (token) => isStructural(source, token) && token.value === "}",
  )
  const closer = expectToken(closing, "the description closer")
  const blockEnd = closer.range[1]
  const block = {
    ...statement,
    range: [start, blockEnd] as [number, number],
    textAfter: [],
  }
  const opener = expectToken(findStructuralToken(source, start), "accDescr")
  const brace = expectToken(
    findStructuralToken(
      source,
      statement.textBeforeOpen?.at(-1)?.range[1] ?? opener.range[1],
    ),
    "the description opener",
  )
  let layout = layoutDescriptionBlockEndingInSemicolon(
    source,
    block,
    blockEnd,
    valueTypes,
    {
      ...options,
      keepsTrailingTrivia: true,
      trimValueEdges: true,
      opening: brace.range[0],
    },
  )
  const gapKeepsBreak = gapKeepsLineBreak(
    source,
    new Set(),
    opener.range[1],
    brace.range[0],
  )
  // Plain whitespace before the opener is consumed by the block terminal;
  // real trivia keeps its authored break (docs/pie.md, Description blocks).
  layout = {
    ...layout,
    outdented: new Set(
      options.keepsOpeningAtStatement === true
        ? [brace.range[0], closer.range[0]]
        : [closer.range[0]],
    ),
    joinedBefore: new Set([
      ...(layout.joinedBefore ?? []),
      ...(gapKeepsBreak || options.keepsOpeningGap ? [] : [brace.range[0]]),
    ]),
    ...(options.keepsOpeningGap
      ? { writtenGapsBefore: new Set([brace.range[0]]) }
      : {}),
    atoms: [
      ...layout.atoms,
      ...(statement.textAfter ?? []).map((item) => ({
        start: item.range[0],
        end: item.range[1],
      })),
    ],
  }

  return layout
}
