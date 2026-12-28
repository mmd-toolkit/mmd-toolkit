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
import { isReachedByWhiteSpace, collapseRuns } from "./text-runs.ts"

/** A colon of a line, with the text that stands before it. */
interface Colon {
  /** Where the text before the colon ends, without its blanks. */
  readonly contentEnd: number
  readonly colon: number
  /** The width of the text before the colon as printed. */
  readonly textWidth: number
  /** The blanks written before the colon. */
  readonly written: number
  /** The blanks that the colon gets where no column keeps more. */
  readonly least: number
  /** Whether the text and the blanks of the colon are printed as written. */
  readonly fixed: boolean
}

/** A printed line of periods and events. */
interface Line {
  readonly section: number
  /**
   * Whether the line starts with a colon, which the printer puts under the
   * first colon of the period, `anchor`, and which `colons` leaves out.
   */
  readonly startsWithColon: boolean
  readonly anchor: Line | undefined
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
  const pads = choosePads(lines)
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
        period.text + " ".repeat(period.colon.written > 0 ? pad : 0),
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
  const lines = new Map<string, Line>()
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
    const isKept = kept.joined.has(first) || kept.verbatim.has(first)
    const own: Colon[] = []
    let anchor: Line | undefined
    statements.set(statement.range[0], own)
    const texts = readTexts(statement)
    const inner: TextEdit[] = []
    for (const [index, node] of isKept ? [] : texts.entries()) {
      const content = readContent(source, node)
      if (content === null) continue
      appendItems(
        inner,
        textEdits(source, node, content, index === 0, statement),
      )
    }
    if (inner.length > 0) edits.set(statement.range[0], inner)
    for (const [index, event] of statement.events.entries()) {
      const colon = findTokenEndingBefore(source, event.range[0])
      if (colon === undefined) continue
      const before =
        index > 0
          ? statement.events[index - 1]
          : statement.type === "TimelinePeriodStatement"
            ? statement.period
            : null
      const lineStart = lineStartOf(source, colon.range[0])
      const key = `${section}:${lineStart}`
      let line = lines.get(key)
      if (line === undefined) {
        const startsWithColon =
          before === null || lineStartOf(source, before.range[0]) !== lineStart
        line = { section, startsWithColon, anchor, colons: [] }
        lines.set(key, line)
        if (index === 0 && !startsWithColon) anchor = line
        if (startsWithColon) continue
      }
      if (before === null || before.range[1] !== colon.range[0]) continue
      const content = readContent(source, before)
      const end = skipBlanksBack(source, colon.range[0])
      // Where a tab reaches depends on the editor, so blanks that hold one stay.
      if (source.text.slice(end, colon.range[0]).includes("\t")) continue
      const fixed = isKept || content === null
      const start = skipBlanks(source, before.range[0], end)
      const text = source.text.slice(start, end)
      const printed = fixed ? text : collapseRuns(text)
      const written = colon.range[0] - end
      const isTitle =
        statement.type === "TimelinePeriodStatement" &&
        index === 0 &&
        toAsciiLowerCase(statement.period.value) === "title"
      const entry: Colon = {
        contentEnd: end,
        colon: colon.range[0],
        textWidth: util.getStringWidth(printed),
        written,
        least: isTitle ? 0 : 1,
        fixed,
      }
      line.colons.push(entry)
      own.push(entry)
      if (
        !fixed &&
        index === 0 &&
        statement.type === "TimelinePeriodStatement"
      ) {
        periods.set(statement.range[0], { text: printed, colon: entry })
      }
    }
  }
  return { lines: [...lines.values()], statements, periods }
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
 * the node stays as written: it is blank, or holds a directive, a comment, a
 * `;`, or a tab that a column may hang on, or a declared `white-space` reaches
 * it.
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
  if (start === end || source.text.slice(start, end).includes(";")) return null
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
  for (let position = start; position < end;) {
    let next = position
    while (isSpaceOrTab(source.text[next])) next++
    if (next > position && source.text.slice(position, next) !== " ")
      edits.push({ range: [position, next], replacement: " " })
    position = Math.max(next, position + 1)
  }
  return edits
}

/**
 * The columns of the colons of each line with the blanks of `pads`, counted
 * from the start of the line. The lines that start with a colon start under the
 * first colon of their period.
 */
function columnsOf(
  lines: readonly Line[],
  pads: ReadonlyMap<number, number>,
): Map<Line, readonly number[]> {
  const columns = new Map<Line, readonly number[]>()
  for (const line of lines) {
    const anchored = line.anchor && columns.get(line.anchor)
    const under = line.startsWithColon ? anchored?.[0] : undefined
    let column = under === undefined ? 0 : under + ": ".length
    columns.set(
      line,
      line.colons.map((colon) => {
        const at = column + colon.textWidth + pads.get(colon.colon)!
        column = at + ": ".length
        return at
      }),
    )
  }
  return columns
}

/**
 * The blanks before each colon, by the offset of the colon: as written where
 * more than one is written and another line of the section has a colon in the
 * same column, and the least otherwise. A colon that loses its blanks moves the
 * colons after it, so the columns are read again until none loses more.
 */
function choosePads({
  lines,
}: {
  readonly lines: readonly Line[]
}): Map<number, number> {
  const pads = new Map<number, number>()
  for (const line of lines) {
    for (const colon of line.colons) {
      pads.set(colon.colon, Math.max(colon.written, colon.least))
    }
  }
  let changed = true
  while (changed) {
    changed = false
    const columns = columnsOf(lines, pads)
    /** The number of lines of a section that have a colon in a column. */
    const counts = new Map<string, number>()
    for (const [line, list] of columns) {
      for (const column of new Set(list)) {
        const key = `${line.section}:${column}`
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
    for (const [line, list] of columns) {
      for (const [index, colon] of line.colons.entries()) {
        if (colon.fixed || pads.get(colon.colon) === colon.least) continue
        const shared = counts.get(`${line.section}:${list[index]}`)! > 1
        if (colon.written > 1 && shared) continue
        pads.set(colon.colon, colon.least)
        changed = true
      }
    }
  }
  return pads
}
