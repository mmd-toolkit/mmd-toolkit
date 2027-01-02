/**
 * The blanks beside the directives and the comment of a title or a one-line
 * `accTitle` or `accDescr`, and at the end of such a line (docs/compatibility.md,
 * Blanks beside directives in titles and accessibility lines).
 */

import type { Node, Range } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import {
  findPercentLineReadByOlderVersions,
  isReadAsAccValueByOlderVersions,
} from "./acc-value-join.ts"
import type { Atom } from "./atoms.ts"
import { rangeBeforeCommentLine } from "./common-layout.ts"
import { keepsSeparatorOfLine } from "./gap.ts"
import { printWithEdits, type TextEdit } from "./layout.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findFirstIndex,
  findStructuralToken,
  findTriviaBetween,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  skipRemoved,
  skipRemovedBeforeLineRule,
  textRead,
  type Source,
} from "./source.ts"
import { collapseRuns, isReachedByWhiteSpace } from "./text-runs.ts"
import { isDroppedSemicolon, lineEndOf } from "./kept-lines.ts"
import { holdsKeptMemberText } from "./member-descriptions.ts"

/**
 * The diagram types whose lines this reaches. `"any"` says that the drawing is
 * also the same with any whitespace at the ends of a value; `"spaces"`, that it
 * is the same with spaces and tabs only.
 */
const lineBlanks: ReadonlyMap<string, "any" | "spaces"> = new Map([
  ["AgentflowDiagram", "spaces"],
  ["ArchitectureDiagram", "any"],
  ["C4Diagram", "spaces"],
  ["ClassDiagram", "spaces"],
  ["CynefinDiagram", "any"],
  ["ErDiagram", "spaces"],
  ["FlowchartDiagram", "spaces"],
  ["GanttDiagram", "spaces"],
  ["GitgraphDiagram", "any"],
  ["InfoDiagram", "any"],
  ["JourneyDiagram", "spaces"],
  ["PacketDiagram", "any"],
  ["PieDiagram", "any"],
  ["QuadrantDiagram", "any"],
  ["RadarDiagram", "any"],
  ["RailroadDiagram", "any"],
  ["RequirementDiagram", "spaces"],
  ["SequenceDiagram", "spaces"],
  ["StateDiagram", "spaces"],
  ["TimelineDiagram", "spaces"],
  ["TreemapDiagram", "any"],
  ["TreeviewDiagram", "any"],
  ["UsecaseDiagram", "any"],
  ["VennDiagram", "spaces"],
  ["WardleyDiagram", "any"],
  ["XychartDiagram", "spaces"],
])

/**
 * The diagram types where a version that counts reads the `%%` of a comment on
 * such a line as a part of its text, so that a comment is content there. In a
 * gitGraph that holds for the accessibility lines only.
 */
const commentsReadAsText: ReadonlySet<string> = new Set([
  "C4Diagram",
  "GanttDiagram",
  "JourneyDiagram",
  "PieDiagram",
  "QuadrantDiagram",
  "SequenceDiagram",
  "TimelineDiagram",
  "VennDiagram",
])

/** The diagram types that draw no title. */
const titlesNotDrawn: ReadonlySet<string> = new Set([
  "ArchitectureDiagram",
  "RailroadDiagram",
])

/**
 * The diagram types whose layout prints a space before a directive of a title
 * where it touches the keyword or the directive before it.
 */
const spacedApartBodies: ReadonlySet<string> = new Set([
  "GanttDiagram",
  "JourneyDiagram",
  "TimelineDiagram",
  "VennDiagram",
])

/**
 * The diagram types where a version that counts shows the runs inside an
 * `accTitle` to a reader, in the tooltip of the figure, so that only the runs at
 * the ends of its value are changed (docs/compatibility.md, Runs of whitespace
 * in a text that are drawn the same).
 */
const keptAccTitleRuns: ReadonlySet<string> = new Set([
  "AgentflowDiagram",
  "ClassDiagram",
  "ErDiagram",
  "FlowchartDiagram",
  "GanttDiagram",
  "GitgraphDiagram",
  "JourneyDiagram",
  "PieDiagram",
  "QuadrantDiagram",
  "RequirementDiagram",
  "SequenceDiagram",
  "StateDiagram",
  "UsecaseDiagram",
  "XychartDiagram",
])

/**
 * The diagram types where a tab alone inside an `accTitle` is drawn as a space
 * is; elsewhere the tooltip shows it.
 */
const tabAsSpaceAccTitles: ReadonlySet<string> = new Set([
  "C4Diagram",
  "InfoDiagram",
  "TimelineDiagram",
])

/** A title or a one-line accessibility statement: from after its keyword or colon to the end of its line. */
interface TextLine {
  readonly range: Range
  /**
   * The value where the figure draws it, so that a declared `white-space` can
   * reach it: none for an accessibility line or a description block, but for
   * the `accTitle` of a C4 diagram, which is drawn as a text of the figure.
   */
  readonly drawn?: Range
  /** Where the line breaks of a block start that are not printed. */
  readonly textEnd?: number
  readonly isAcc: boolean
  readonly isAccTitle: boolean
}

const linesOfSource = new WeakMap<Source, readonly TextLine[]>()
/** The edits of each line that `editsOfLines` was asked for. */
const editsOfLine = new WeakMap<TextLine, readonly TextEdit[]>()

/**
 * The atoms with the blanks of the titles and accessibility lines changed.
 * `keepsBreak` says whether the layout keeps the line break at an offset.
 */
export function spaceTextLineDirectives(
  source: Source,
  atoms: readonly Atom[],
  keepsBreak: (offset: number) => boolean,
): readonly Atom[] {
  const blanks = lineBlanks.get(source.root.body.type)
  if (blanks === undefined || atoms.length === 0) return atoms
  const from = atoms[0].start
  const to = atoms.at(-1)!.end
  // A line that stays on two lines or more is left as written. One whose line
  // breaks are all joined is changed as the next formatting would change it.
  const edits = editsOfLines(
    source,
    from,
    to,
    blanks,
    (line) =>
      !keepsLineBreakOfLine(
        source,
        line,
        (offset) => keepsBreak(offset) && !isEditedOut(atoms, offset),
      ),
  )
  return edits.length === 0
    ? atoms
    : atoms.map((atom) => withEdits(source, atom, edits))
}

/**
 * Whether a version that counts reads the `%%` of a comment on such a line of
 * the diagram as a part of its text.
 */
export function readsCommentAsText(source: Source, isAcc: boolean): boolean {
  const { type } = source.root.body
  return commentsReadAsText.has(type) || (isAcc && type === "GitgraphDiagram")
}

/**
 * Whether a title or an accessibility line holds a run of blanks that ends at
 * `offset` and is printed as one space, also one that holds a line break after
 * the directives that start the text, which the layout joins.
 */
export function holdsTextLineBlank(source: Source, offset: number): boolean {
  const blanks = lineBlanks.get(source.root.body.type)
  if (blanks === undefined) return false
  if (startsTextAfterLineBreak(source, offset)) return true
  const edits = editsOfLines(source, offset, offset, blanks)
  const edit = edits[findFirstIndex(edits, ({ range }) => range[1] >= offset)]
  return (
    edit !== undefined &&
    edit.range[0] < offset &&
    edit.range[1] === offset &&
    edit.replacement === " "
  )
}

/**
 * Whether the text of a title or an accessibility line starts at `offset`, on
 * the line after the directives that stand before it.
 */
function startsTextAfterLineBreak(source: Source, offset: number): boolean {
  const lines = findTextLines(source)
  const line = lines[findFirstIndex(lines, ({ range }) => range[1] >= offset)]
  if (line === undefined || line.range[0] >= offset) return false
  // The line break may stand between two of those directives.
  const before = textRead(source, line.range[0], offset)
  return before.includes("\n") && before.trim() === ""
}

/**
 * The edits, in source order, of the lines that hold or touch `[from, to]`. The
 * lines are in source order, and each is asked for from every part of it that
 * is printed, so they are searched and their edits are kept.
 */
function editsOfLines(
  source: Source,
  from: number,
  to: number,
  blanks: "any" | "spaces",
  isPrintedOnOneLine: (line: TextLine) => boolean = () => true,
): readonly TextEdit[] {
  const lines = findTextLines(source)
  return lines
    .slice(
      findFirstIndex(lines, ({ range }) => range[1] >= from),
      findFirstIndex(lines, ({ range }) => range[0] > to),
    )
    .filter(isPrintedOnOneLine)
    .flatMap((line) => {
      let edits = editsOfLine.get(line)
      if (edits === undefined) {
        edits = lineEdits(source, line, blanks)
        editsOfLine.set(line, edits)
      }
      return edits
    })
}

/**
 * Whether the edits of an atom replace the character at `offset`, as those of
 * the title of a C4 or a Venn diagram replace a line break inside it.
 */
function isEditedOut(atoms: readonly Atom[], offset: number): boolean {
  const atom = atoms[findFirstIndex(atoms, ({ end }) => end > offset)]
  return (
    atom?.edits?.some(
      ({ range }) => range[0] <= offset && offset < range[1],
    ) === true
  )
}

/**
 * Whether the layout keeps a line break of the line that stands outside its
 * directives and comments. One that only whitespace follows splits no text.
 */
function keepsLineBreakOfLine(
  source: Source,
  { range: [from, to] }: TextLine,
  keepsBreak: (offset: number) => boolean,
): boolean {
  const trivia = findTriviaBetween(source, from, to)
  let stop = to
  while (stop > from && isWhitespace(source.text[stop - 1])) stop--
  for (
    let at = source.text.indexOf("\n", from);
    at !== -1 && at < stop;
    at = source.text.indexOf("\n", at + 1)
  ) {
    const item = trivia[findFirstIndex(trivia, ({ range }) => range[1] > at)]
    // A line break that a comment line removes joins no lines.
    if (
      (item === undefined || item.range[0] > at) &&
      !source.removedLineFeeds.has(at) &&
      keepsBreak(at)
    )
      return true
  }
  return false
}

/**
 * The edits of the blanks of the text of a description block at `range` that is
 * printed as an `accDescr:` line, which are those of that line, so that a
 * second formatting changes nothing more. The line breaks from `textEnd` on,
 * between the directives that follow the text, are not printed.
 */
export function findBlockLineEdits(
  source: Source,
  range: Range,
  textEnd: number,
): TextEdit[] {
  const blanks = lineBlanks.get(source.root.body.type)
  return blanks === undefined
    ? []
    : lineEdits(
        source,
        { range, textEnd, isAcc: true, isAccTitle: false },
        blanks,
      )
}

/** The title and one-line accessibility statements of the diagram. */
function findTextLines(source: Source): readonly TextLine[] {
  let lines = linesOfSource.get(source)
  if (lines === undefined) {
    const found: TextLine[] = []
    traverseNodes(source.root, {
      enterNode(node: Node) {
        const line = readTextLine(source, node)
        if (line !== null) found.push(line)
      },
      leaveNode() {
        // The lines are collected on the way down.
      },
    })
    lines = found
    linesOfSource.set(source, lines)
  }
  return lines
}

/** The line of `node`, where it is a title or a one-line accessibility statement. */
function readTextLine(source: Source, node: Node): TextLine | null {
  const { type } = node
  const isTitle = type.endsWith("TitleStatement")
  if (!isTitle && !type.endsWith("AccDescrStatement")) return null
  // The title of an xychart is a string or a run of units, which the rules of
  // the diagram type print (docs/xychart.md, Quotes).
  if (type === "XychartTitleStatement") return null
  // The line that a version that counts reads as the value of an empty
  // accessibility line before it stays as written.
  if (isReadAsAccValueByOlderVersions(source, node)) return null
  // So does one whose text goes on in the `%%` of a later line there.
  if (findPercentLineReadByOlderVersions(source, node) !== undefined)
    return null
  const isAccTitle = type.endsWith("AccTitleStatement")
  const keyword = findStructuralToken(source, node.range[0])
  if (keyword === undefined) return null
  let start = keyword.range[1]
  if (!isTitle || isAccTitle) {
    const colon = findStructuralToken(source, start)
    if (colon === undefined) return null
    start = colon.range[1]
  }
  let end = Math.max(start, node.range[1])
  // Where another statement follows on the line with no `;` between them, as a
  // node of a treeView does that a no-break space starts, the blanks before it
  // are not of this statement alone, and the line stays.
  const following = findStructuralToken(source, end)
  const limit = findSeparatingSemicolon(source, start) ?? source.text.length
  // A directive that holds a line break does not end the line.
  while (end < limit && !"\r\n".includes(source.text[end])) {
    const directive = findClosedDirectiveRangeStartingAt(source, end)
    end = directive === undefined ? end + 1 : directive[1]
  }
  if (following !== undefined && following.range[0] < end) return null
  // Where the drawing is the same with any whitespace, a comment line that a
  // U+2028 or a U+2029 starts goes to a line of its own, and the line ends
  // before that character.
  if (lineBlanks.get(source.root.body.type) === "any")
    end = rangeBeforeCommentLine(source, [start, end])[1]
  const isAcc = isAccTitle || !isTitle
  const drawn =
    !isAcc || type === "C4AccTitleStatement"
      ? (node as Node & { readonly value?: Node | null }).value?.range
      : undefined
  return { range: [start, end], drawn, isAcc, isAccTitle }
}

/**
 * Whether a U+2028 or a U+2029 in `[from, to)` starts a comment line after
 * which mermaid.js reads more text.
 */
function startsCommentLineBeforeText(
  source: Source,
  from: number,
  to: number,
): boolean {
  return source.joiningRegions.some(
    ({ start, hasTextAfter }) =>
      hasTextAfter &&
      from < start &&
      start <= to &&
      isLineSeparator(source.text[start - 1]),
  )
}

/**
 * The offset of the first `;` after `start` on its line that separates a
 * statement from the next one, as one after a title of a sequence diagram does:
 * what follows it is no part of the line.
 */
function findSeparatingSemicolon(
  source: Source,
  start: number,
): number | undefined {
  const { tokens } = source.root
  const end = lineEndOf(source, start)
  // Walked from `start` and left at the first such `;`, so that a line of many
  // titles is not walked to its end from each of them.
  for (
    let index = findFirstIndex(tokens, ({ range }) => range[0] >= start);
    index < tokens.length && tokens[index].range[0] < end;
    index++
  ) {
    const { value, type, range } = tokens[index]
    if (
      value === ";" &&
      type === "Punctuator" &&
      !source.ignoredSemicolons.has(range[0])
    )
      return range[0]
  }
  return undefined
}

/** The edits of the blanks of one line. */
function lineEdits(
  source: Source,
  { range: [from, to], drawn, textEnd = to, isAcc, isAccTitle }: TextLine,
  blanks: "any" | "spaces",
): TextEdit[] {
  const trivia = findTriviaBetween(source, from, to)
  const unclosed = trivia.find((item) => "closed" in item && !item.closed)
  const end = unclosed === undefined ? to : unclosed.range[0]
  const read = textRead(source, from, Math.min(end, textEnd))
  const { type } = source.root.body
  // Where the text starts and ends outside the items, found once: every item
  // and every run is asked whether it stands before or after it.
  const [textStart, textStop] = findTextSpan(source, trivia, [from, to])
  // The layout of the line leaves out the U+2028 and U+2029 beside the
  // directives before the text, so that they are blanks of the line, as the next
  // formatting finds it without them.
  const dropsSeparators = !keepsSeparatorOfLine(source, from)
  const separatorRuns = findSeparatorRuns(source, trivia, from, end).filter(
    ([start]) => !dropsSeparators || start >= textStart,
  )
  // The line breaks before the text are joined by the layout, or it keeps the
  // line as written (see `keepsLineBreakOfLine`). Those inside it stay.
  const inText = textRead(
    source,
    Math.min(textStart, end),
    Math.min(end, textEnd),
  )
  if (
    trivia.length === 0 ||
    read.includes("<") ||
    ["\n", "\r"].some((c) => inText.includes(c)) ||
    trivia.some((item) => isKeptDirective(source, item)) ||
    // The layout of the line prints as one space, or leaves out, a run with a
    // U+2028 or a U+2029 at the start of the text, and one that only directives
    // and whitespace follow.
    separatorRuns.some(([start, stop]) => start !== from && stop < textStop) ||
    // A comment line that text follows would join it to this line without the
    // character that starts the comment line.
    startsCommentLineBeforeText(source, textStart, to) ||
    holdsKeptIgnoredSemicolon(source, from, to) ||
    // A description inside a subgraph or a flow that can be a name there.
    holdsKeptMemberText(source, from, to) ||
    (textStart === to &&
      trivia.some(({ range }) => source.text[range[0]] === "#")) ||
    (drawn !== undefined && isReachedByWhiteSpace(source, ...drawn))
  )
    return []
  const comments = readsCommentAsText(source, isAcc)
  // What the drawing reads nothing in: the directives that mermaid.js removes,
  // and a comment where no version reads it as text.
  const unread = trivia.filter((item) =>
    item.type === "Directive" ? item !== unclosed || !comments : !comments,
  )

  const [drawnStart, drawnStop] = findTextSpan(source, unread, [from, to])

  /** Whether nothing that is drawn stands before the run or after it. */
  function isAtEnd([start, stop]: Range): boolean {
    return start <= drawnStart || stop >= drawnStop
  }

  // Whitespace other than spaces and tabs before a title is drawn in the types
  // that are the same with spaces and tabs only.
  const isInlineBlank =
    blanks === "any" || isAcc ? isInlineWhitespace : isSpaceOrTab

  /** Whether the character before the text is a blank of the line. */
  function isBlankBesideLeading(character: string): boolean {
    return (
      isInlineBlank(character) ||
      (dropsSeparators && isLineSeparator(character))
    )
  }

  // Where directives touch the keyword or the `:`, the first whitespace after
  // them is what separates it from the text, whichever character it is, and the
  // layout leaves it out.
  let touchedStop = from
  for (const item of trivia) {
    if (item.type !== "Directive" || item.range[0] !== touchedStop) break
    touchedStop = item.range[1]
  }
  const separates =
    touchedStop > from && isInlineWhitespace(source.text.charAt(touchedStop))
  const [leadingStop] = findTextSpan(
    source,
    trivia,
    [separates ? touchedStop + 1 : from, to],
    isBlankBesideLeading,
  )
  const [wideStart] = findTextSpan(source, trivia, [from, to], isSpaceOrTab)

  /** Whether the run is a tab with no blank beside it where it is read. */
  function isTabAlone([start, stop]: Range): boolean {
    if (source.text.slice(start, stop) !== "\t") return false
    // A directive that holds a U+2028 or a U+2029 can be cut there, so a line
    // with one of them is judged by the written run alone.
    const line = source.text.slice(from, to)
    if (line.includes("\u2028") || line.includes("\u2029")) return true
    let before = start
    for (const { range } of unread.toReversed())
      if (range[1] === before) before = range[0]
    let after = stop
    for (const { range } of unread) if (range[0] === after) after = range[1]
    return (
      !isSpaceOrTab(source.text[before - 1]) &&
      !isSpaceOrTab(source.text[after])
    )
  }

  /** Whether the tooltip shows the run, so that it stays as written. */
  function isShown(run: Range): boolean {
    return (
      isAccTitle &&
      !isAtEnd(run) &&
      (keptAccTitleRuns.has(type) ||
        (isTabAlone(run) && !tabAsSpaceAccTitles.has(type)))
    )
  }

  // A U+2028 or a U+2029 between the text and the directives that end the line
  // is one space, whatever stands between those directives.
  const edits: TextEdit[] = separatorRuns
    .filter(
      ([start, stop]) =>
        blanks === "any" &&
        start !== from &&
        source.text.startsWith("%%{", stop) &&
        trivia[findFirstIndex(trivia, ({ range }) => range[1] >= start)]
          ?.range[1] !== start,
    )
    .map((range) => ({ range, replacement: " " }))
  // The end of the line is read as one more item after the last one.
  const items = [...trivia.map((item) => item.range), [to, to] as Range]
  for (const [index, [start, stop]] of items.entries()) {
    const item = trivia.at(index)
    const runs: Range[] = []
    // A directive that is not closed takes the next line into the text, so the
    // whitespace before it is inside the text where the title is drawn.
    const before = findRun(
      source,
      from,
      start,
      -1,
      blanks,
      item !== undefined &&
        item === unclosed &&
        !isAcc &&
        titlesNotDrawn.has(type)
        ? () => true
        : isAtEnd,
    )
    if (before !== null) runs.push(before)
    // Nothing inside a comment changes, nor after a directive that is not
    // closed.
    const goesOn =
      item !== undefined && item.type === "Directive" && item !== unclosed
    if (goesOn) {
      // A comment that only directives stand before is one space after them,
      // whatever whitespace is written between.
      let next = separates && stop === touchedStop ? stop + 1 : stop
      while (next < to && isBlankBesideLeading(source.text[next])) next++
      const isLeading = start <= leadingStop
      if (isLeading && startsComment(source, next))
        edits.push({ range: [stop, next], replacement: " " })
      else {
        const after = findRun(source, to, stop, 1, blanks, isAtEnd)
        if (after !== null) runs.push(after)
        // The layout of the line takes wide whitespace before a directive for
        // the start of the text, so it puts no space after such a directive.
        // Where that whitespace is removed, the directive starts the text and
        // the space is put here.
        else if (
          blanks === "any" &&
          isLeading &&
          start > wideStart &&
          stop < textStop &&
          source.text.charAt(stop) !== ";"
        )
          edits.push({ range: [stop, stop], replacement: " " })
      }
    }
    for (const run of runs) {
      // A run beside a U+2028 or a U+2029 is printed by the layout of the line.
      if (isShown(run) || meetsOne(separatorRuns, run)) continue
      edits.push({ range: run, replacement: run[1] === to ? "" : " " })
    }
    if (item !== undefined && !goesOn) break
  }
  const found = merge(edits)
  // A line of directives only whose drawing needs the blanks at its end keeps
  // them, unless two blanks are left without them: one separates the keyword,
  // and the text needs another.
  // Where the layout puts a space before every directive of a title, two
  // directives are printed with two blanks however they are written.
  const printedBlanks = spacedApartBodies.has(type)
    ? trivia.length
    : found.filter(({ replacement }) => replacement === " ").length
  const keepsEnd = blanks === "spaces" && textStart === to && printedBlanks < 2
  return keepsEnd ? found.filter(({ range }) => range[1] !== to) : found
}

/**
 * Whether a `;` that the line rule ignores stands in the text at `[from, to)`
 * and the line keeps its `;`: this one, or another one of the text, which the
 * others then stay with. A `;` in a directive is none of the text. A line whose
 * `;` the printer drops is changed as the next formatting would change it.
 */
function holdsKeptIgnoredSemicolon(
  source: Source,
  from: number,
  to: number,
): boolean {
  let holdsIgnored = false
  let holdsKept = false
  // Only the line is walked: the `;` of the whole text, walked for each line,
  // would take time in the square of its length.
  for (
    let offset = skipRemovedBeforeLineRule(source, from);
    offset < to;
    offset = skipRemovedBeforeLineRule(source, offset + 1)
  ) {
    if (source.text[offset] !== ";") continue
    holdsIgnored ||= source.ignoredSemicolons.has(offset)
    holdsKept ||= !isDroppedSemicolon(source, offset)
  }
  return holdsIgnored && holdsKept
}

/** Whether a comment starts at `offset`. */
function startsComment(source: Source, offset: number): boolean {
  return (
    source.text.startsWith("%%", offset) &&
    !source.text.startsWith("%%{", offset)
  )
}

/**
 * The runs of whitespace of `[from, to)` outside `trivia` that hold a U+2028 or
 * a U+2029.
 */
function findSeparatorRuns(
  source: Source,
  trivia: readonly { readonly range: Range }[],
  from: number,
  to: number,
): Range[] {
  const runs: Range[] = []
  let position = from
  while (position < to) {
    const start = position
    const item =
      trivia[findFirstIndex(trivia, ({ range }) => range[0] >= start)]
    if (item?.range[0] === start) {
      position = item.range[1]
      continue
    }
    let end = position
    while (end < to && isWhitespace(source.text[end])) end++
    if (source.text.slice(position, end).split("").some(isLineSeparator))
      runs.push([position, end])
    position = Math.max(end, position + 1)
  }
  return runs
}

/** Whether `run` overlaps or touches one of `ranges`, which are in order. */
function meetsOne(ranges: readonly Range[], [start, stop]: Range): boolean {
  const range = ranges[findFirstIndex(ranges, ([, end]) => end >= start)]
  return range !== undefined && range[0] <= stop
}

/**
 * Where the first character of `[from, to)` that stands outside `trivia` and
 * that `isBlank` does not take starts, and where the last one ends, or `to` and
 * `from` where there is none.
 */
function findTextSpan(
  source: Source,
  trivia: readonly { readonly range: Range }[],
  [from, to]: Range,
  isBlank: (character: string) => boolean = isWhitespace,
): Range {
  let first = to
  let last = from
  let position = from
  let next = 0
  while (position < to) {
    const item = trivia.at(next)
    if (item !== undefined && item.range[0] <= position) {
      position = Math.max(position, item.range[1])
      next++
    } else {
      if (!isBlank(source.text[position])) {
        first = Math.min(first, position)
        last = position + 1
      }
      position++
    }
  }
  return [first, last]
}

/**
 * Whether the item is a closed `%%{` that mermaid.js does not remove, such as
 * `%%{}%%`, which the oldest version that counts reads as text.
 */
function isKeptDirective(
  source: Source,
  item: { readonly type: string; readonly range: Range; closed?: boolean },
): boolean {
  return (
    item.type === "Directive" &&
    item.closed === true &&
    skipRemoved(source, item.range[0]) === item.range[0]
  )
}

/**
 * The run of blanks that starts at `at` and goes in `direction` up to `limit`,
 * or null where there is none. Whitespace other than spaces and tabs is in the
 * run only where the run is at an end of the value (`isAtEnd`) and the drawing
 * is the same with any whitespace there.
 */
function findRun(
  source: Source,
  limit: number,
  at: number,
  direction: 1 | -1,
  blanks: "any" | "spaces",
  isAtEnd: (run: Range) => boolean,
): Range | null {
  /** The run of the characters that `isBlank` takes, from `at`. */
  function walk(isBlank: (character: string) => boolean): Range {
    let position = at
    while (
      position !== limit &&
      isBlank(source.text.charAt(direction === 1 ? position : position - 1))
    )
      position += direction
    return direction === 1 ? [at, position] : [position, at]
  }

  const whole = walk(isInlineWhitespace)
  const run = blanks === "any" && isAtEnd(whole) ? whole : walk(isSpaceOrTab)
  return run[0] === run[1] ? null : run
}

/**
 * The edits in source order, with those that overlap or repeat a range as one
 * edit.
 */
function merge(edits: readonly TextEdit[]): TextEdit[] {
  const merged: TextEdit[] = []
  for (const edit of edits.toSorted(
    (a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1],
  )) {
    const last = merged.at(-1)
    if (
      last !== undefined &&
      (edit.range[0] < last.range[1] || edit.range.join() === last.range.join())
    )
      merged[merged.length - 1] = {
        range: [last.range[0], Math.max(last.range[1], edit.range[1])],
        replacement: edit.replacement === "" ? "" : last.replacement,
      }
    else merged.push(edit)
  }
  return merged
}

/** The atom with the edits that lie in it in place of its own edits there. */
function withEdits(
  source: Source,
  atom: Atom,
  edits: readonly TextEdit[],
): Atom {
  if (atom.protectedPrefix === true) return atom
  // A doc with no edits is printed again from the source only where it is the
  // source with its runs as one space, which `collapseTextAtoms` prints again.
  if (
    atom.doc !== undefined &&
    atom.edits === undefined &&
    atom.doc !== collapseRuns(source.text.slice(atom.start, atom.end))
  )
    return atom
  // The edits are in order and apart, so those of the atom are searched.
  const near = edits.slice(
    findFirstIndex(edits, ({ range }) => range[1] >= atom.start),
    findFirstIndex(edits, ({ range }) => range[0] > atom.end),
  )
  const insertions = new Set(
    (atom.edits ?? [])
      .filter(({ range }) => range[0] === range[1])
      .map(({ range }) => range[0]),
  )
  // A removal of the blanks that end a line also reaches an atom that starts
  // among them; the rest of the run is in the gap before the atom.
  const inside = near
    .map((edit) =>
      edit.replacement === "" &&
      edit.range[0] < atom.start &&
      atom.start < edit.range[1]
        ? { ...edit, range: [atom.start, edit.range[1]] as Range }
        : edit,
    )
    .filter(
      ({ range }) =>
        atom.start <= range[0] &&
        range[1] <= atom.end &&
        !(
          range[0] === range[1] &&
          !startsComment(source, range[0]) &&
          // The layout of the line puts that space itself: in the gap before
          // the atom, or by an insertion of the atom. No layout puts one before
          // a comment that touches a directive.
          (range[0] === atom.start || insertions.has(range[0]))
        ),
    )
  if (inside.length === 0) return atom
  const kept = (atom.edits ?? []).filter(({ range }) => {
    const next =
      inside[findFirstIndex(inside, (edit) => edit.range[1] > range[0])]
    return next === undefined || next.range[0] >= range[1]
  })
  const merged = [...kept, ...inside].sort(
    (a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1],
  )
  return {
    ...atom,
    doc: printWithEdits(source, [atom.start, atom.end], merged),
    edits: merged,
  }
}
