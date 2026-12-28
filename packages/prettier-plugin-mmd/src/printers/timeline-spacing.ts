import type {
  TimelineLiteral,
  TimelinePeriodStatement,
  TimelineEventStatement,
} from "@mmd-toolkit/ast"
import { util } from "prettier"
import { appendItems } from "./collections.ts"
import { lineStartOf } from "./kept-lines.ts"
import { toAsciiLowerCase } from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findTokenEndingBefore,
  findTriviaBetween,
  isSpaceOrTab,
} from "./source.ts"
import { staysOnTimelineHeaderLine } from "./timeline-header-line.ts"
import { findTimelineKeptLines } from "./timeline-kept-lines.ts"
import {
  collapseRuns,
  isReachedByWhiteSpace,
  spaceRunEdits,
} from "./text-runs.ts"

/** A colon that a column of its section can hold. */
interface Colon {
  /** Where the text before the colon ends, without its blanks. */
  readonly contentEnd: number
  readonly colon: number
  /**
   * The place of the colon in its line as written: the width of what stands
   * before it, from the first character that is no space or tab.
   */
  readonly column: number
  /** The blanks written before the colon. */
  readonly written: number
  /** The blanks that the colon gets where it stands in no column. */
  readonly least: number
  /** Whether the blanks of the colon are printed as written. */
  readonly fixed: boolean
  /**
   * The width that printing adds between the colon before this one in the
   * line, or the start of the line, and the blanks of this colon.
   */
  readonly added: number
}

/** The colons of a printed line of periods and events, from left to right. */
interface Line {
  readonly section: number
  /**
   * Whether a statement starts the line, so that its colons can stand in a
   * column: a line that joins the one before it is printed on that line.
   */
  readonly hasColumns: boolean
  readonly colons: Colon[]
}

/** What the printer does with the whitespace of the periods and events. */
export interface TimelineSpacing {
  /** The edits of the runs and of the blanks, by the start of the statement. */
  readonly edits: ReadonlyMap<number, readonly TextEdit[]>
  /** The period of a statement and the blanks before its colon, as printed. */
  readonly periods: ReadonlyMap<number, string>
}

const spacingBySource = new WeakMap<Source, TimelineSpacing>()

/**
 * The edits of the texts and colons of periods and events (docs/timeline.md,
 * Periods and events). A run of spaces and tabs inside a text is one space, an
 * event starts after the one space behind its colon, and one space stands
 * before a colon, except where the written blanks put the colon in the column
 * of a colon of another line of its section.
 */
export function findTimelineSpacing(source: Source): TimelineSpacing {
  const cached = spacingBySource.get(source)
  if (cached !== undefined) return cached
  const edits = new Map<number, TextEdit[]>()
  const lines = readLines(source, edits)
  const periods = new Map<number, string>()
  const pads = choosePads(lines.lines)
  for (const [statement, list] of lines.statements) {
    for (const colon of list) {
      const pad = pads.get(colon.colon)
      if (pad === undefined || colon.fixed) continue
      // A colon with no blank before it gets its space from the gap rule.
      if (colon.written > 0 && pad !== colon.written) {
        const own = edits.get(statement) ?? []
        own.push({
          range: [colon.contentEnd, colon.colon],
          replacement: " ".repeat(pad),
        })
        edits.set(statement, own)
      }
    }
  }
  for (const [statement, period] of lines.periods) {
    const pad = pads.get(period.colon.colon)
    // A colon with no blank before it gets its space from the gap rule.
    if (pad !== undefined)
      periods.set(
        statement,
        period.text +
          (period.colon.fixed
            ? source.text.slice(period.colon.contentEnd, period.colon.colon)
            : " ".repeat(period.colon.written > 0 ? pad : 0)),
      )
  }
  const spacing = { edits, periods }
  spacingBySource.set(source, spacing)
  return spacing
}

/** The lines of the periods and events, and the edits inside their texts. */
function readLines(
  source: Source,
  edits: Map<number, TextEdit[]>,
): {
  readonly lines: Line[]
  readonly statements: Map<number, Colon[]>
  readonly periods: Map<number, { text: string; colon: Colon }>
} {
  const body = source.root.body
  if (body.type !== "TimelineDiagram") {
    throw new Error("prettier-plugin-mmd: spacing of a non-timeline diagram")
  }
  const kept = findTimelineKeptLines(source)
  const lines = new Map<number, Line>()
  const statements = new Map<number, Colon[]>()
  const periods = new Map<number, { text: string; colon: Colon }>()
  let section = 0
  for (const statement of body.body) {
    if (statement.type === "TimelineSectionStatement") section++
    if (
      statement.type !== "TimelinePeriodStatement" &&
      statement.type !== "TimelineEventStatement"
    ) {
      continue
    }
    if (staysOnTimelineHeaderLine(source, statement)) continue
    const first = lineStartOf(source, statement.range[0])
    // A line that is printed as written keeps its texts and blanks.
    const isVerbatim = kept.verbatim.has(first)
    const own: Colon[] = []
    statements.set(statement.range[0], own)
    const texts = readTexts(statement)
    /** The edits of each text, by its start. */
    const textChanges = new Map<number, readonly TextEdit[]>()
    for (const [index, node] of isVerbatim ? [] : texts.entries()) {
      const content = readContent(source, node)
      if (content === null) continue
      textChanges.set(
        node.range[0],
        textEdits(source, node, content, index === 0, statement),
      )
    }
    const inner = [...textChanges.values()].flat()
    if (inner.length > 0) edits.set(statement.range[0], inner)
    for (const [index, event] of statement.events.entries()) {
      // The `:` of the event, before the directives that stand between them.
      let colon = findTokenEndingBefore(source, event.range[0])
      while (colon !== undefined && colon.value !== ":")
        colon = findTokenEndingBefore(source, colon.range[0])
      if (colon === undefined) continue
      const before =
        index > 0
          ? statement.events[index - 1]
          : statement.type === "TimelinePeriodStatement"
            ? statement.period
            : null
      const lineStart = lineStartOf(source, colon.range[0])
      const textStart = skipBlanks(source, lineStart, colon.range[0])
      let line = lines.get(lineStart)
      if (line === undefined) {
        const hasColumns =
          textStart === colon.range[0] ||
          textStart === skipBlanks(source, first, statement.range[0])
        line = { section, hasColumns, colons: [] }
        lines.set(lineStart, line)
      }
      const end = skipBlanksBack(source, colon.range[0])
      // A colon that starts a line has the indentation before it.
      if (end <= textStart) continue
      const previous = line.colons.at(-1)
      const gapStart = previous?.colon ?? textStart
      const holdsDirective =
        before !== null &&
        findTriviaBetween(source, before.range[0], colon.range[0]).some(
          (item) => item.range[1] > gapStart,
        )
      const isTitle =
        statement.type === "TimelinePeriodStatement" &&
        index === 0 &&
        toAsciiLowerCase(statement.period.value) === "title"
      const least = isTitle ? 0 : 1
      const written = colon.range[0] - end
      // Where a tab reaches depends on the editor, so blanks that hold one stay.
      const fixed =
        isVerbatim ||
        holdsDirective ||
        source.text.slice(end, colon.range[0]).includes("\t")
      let added = 0
      for (const change of before === null
        ? []
        : (textChanges.get(before.range[0]) ?? [])) {
        added += change.replacement.length - (change.range[1] - change.range[0])
      }
      // The gap rule adds the space that is not written before a colon.
      if (written === 0 && !holdsDirective && !isVerbatim) added += least
      const entry: Colon = {
        contentEnd: end,
        colon: colon.range[0],
        column: widthOf(source.text.slice(textStart, colon.range[0])),
        written,
        least: written === 0 ? 0 : least,
        fixed,
        added,
      }
      line.colons.push(entry)
      own.push(entry)
      if (index === 0 && statement.type === "TimelinePeriodStatement") {
        const content = readContent(source, statement.period)
        const text = source.text.slice(
          skipBlanks(source, statement.period.range[0], end),
          end,
        )
        if (!isVerbatim && content !== null)
          periods.set(statement.range[0], {
            text: collapseRuns(text),
            colon: entry,
          })
      }
    }
  }
  return { lines: [...lines.values()], statements, periods }
}

/** The width of a text as an editor shows it, with a tab as one space. */
function widthOf(text: string): number {
  return util.getStringWidth(text.replaceAll("\t", " "))
}

/** The offset before the spaces and tabs that end at `offset`. */
function skipBlanksBack(source: Source, offset: number): number {
  let position = offset
  while (position > 0 && isSpaceOrTab(source.text[position - 1])) position--
  return position
}

/** The offset after the spaces and tabs that start at `offset`, up to `end`. */
function skipBlanks(source: Source, offset: number, end: number): number {
  let position = offset
  while (position < end && isSpaceOrTab(source.text[position])) position++
  return position
}

/** The period and the events of a statement, in source order. */
function readTexts(
  statement: TimelinePeriodStatement | TimelineEventStatement,
): TimelineLiteral[] {
  return statement.type === "TimelinePeriodStatement"
    ? [statement.period, ...statement.events]
    : [...statement.events]
}

/**
 * Where the text of a node starts and ends without its blanks, or null where
 * the node stays as written: it is blank, or holds a directive or a comment, or
 * a declared `white-space` reaches it.
 */
function readContent(
  source: Source,
  node: TimelineLiteral,
): readonly [number, number] | null {
  const [from, to] = node.range
  if (
    findTriviaBetween(source, from, to + 1).some(
      (item) => item.range[0] < to,
    ) ||
    isReachedByWhiteSpace(source, from, to)
  ) {
    return null
  }
  let start = from
  while (start < to && isSpaceOrTab(source.text[start])) start++
  let end = to
  while (end > start && isSpaceOrTab(source.text[end - 1])) end--
  if (start === end) return null
  return [start, end]
}

/** The edits of the blanks inside a text and at the start of an event. */
function textEdits(
  source: Source,
  node: TimelineLiteral,
  [start, end]: readonly [number, number],
  isFirst: boolean,
  statement: TimelinePeriodStatement | TimelineEventStatement,
): TextEdit[] {
  const edits: TextEdit[] = []
  const isPeriod = isFirst && statement.type === "TimelinePeriodStatement"
  if (!isPeriod && node.range[0] < start)
    edits.push({ range: [node.range[0], start], replacement: "" })
  appendItems(edits, spaceRunEdits(source, start, end))
  return edits
}

/**
 * The blanks before each colon, by the offset of the colon. Where two or more
 * lines of a section have a colon in one column, and more than one blank is
 * written before one of them, the column is kept: each of these colons is put
 * in it, and one that cannot be, since the text before it takes more room as
 * printed, is not counted. Every other colon gets the least. The columns are
 * read from left to right, so that the colons that stand before a column in its
 * lines are placed when it is read (docs/timeline.md, Periods and events).
 */
function choosePads(lines: readonly Line[]): Map<number, number> {
  const pads = new Map<number, number>()
  const columns = new Map<string, { line: Line; colon: Colon }[]>()
  for (const line of lines) {
    for (const colon of line.colons) {
      const key = line.hasColumns
        ? `${line.section}:${colon.column}`
        : `none:${colon.colon}`
      const column = columns.get(key) ?? []
      column.push({ line, colon })
      columns.set(key, column)
    }
  }
  /** The width that printing adds to a line before the colons placed. */
  const shifts = new Map<Line, number>()
  const ordered = [...columns.values()].sort(
    (a, b) => a[0].colon.column - b[0].colon.column,
  )
  for (const column of ordered) {
    const members = column.map(({ line, colon }) => {
      const shift = (shifts.get(line) ?? 0) + colon.added
      // The blanks that put the colon in the column.
      const blanks = colon.written - shift
      const fits = colon.fixed
        ? shift === 0
        : colon.written > 0 && blanks >= colon.least
      return { line, colon, shift, blanks, fits }
    })
    const placed = members.filter((member) => member.fits)
    const isKept =
      placed.length > 1 && placed.some(({ colon }) => colon.written > 1)
    for (const { line, colon, shift, blanks, fits } of members) {
      // A colon with no blank before it gets its space from the gap rule.
      const otherwise = colon.fixed ? colon.written : colon.least
      const pad = isKept && fits ? blanks : otherwise
      pads.set(colon.colon, pad)
      shifts.set(line, shift + pad - colon.written)
    }
  }
  return pads
}
