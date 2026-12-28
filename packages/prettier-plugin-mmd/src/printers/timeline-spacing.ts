import type {
  TimelineLiteral,
  TimelinePeriodStatement,
  TimelineEventStatement,
  Token,
} from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import { findAlignedColons } from "./timeline-columns.ts"
import type { TimelineColon, TimelinePlace } from "./timeline-columns.ts"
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
import { isReachedByWhiteSpace, spaceRunEdits } from "./text-runs.ts"

/** What the printer does with the periods and events. */
export interface TimelineSpacing {
  /** The edits of the runs and of the blanks, by the start of the statement. */
  readonly edits: ReadonlyMap<number, readonly TextEdit[]>
  /** The colons of the events whose line is kept as written up to them. */
  readonly keptColons: ReadonlySet<number>
  /**
   * The colons of them that another follows on their line: what stands between
   * a colon and its event stays as written there too.
   */
  readonly keptSeparators: ReadonlySet<number>
}

const spacingBySource = new WeakMap<Source, TimelineSpacing>()

/**
 * The edits of the texts of periods and events (docs/timeline.md, Periods and
 * events). A run of spaces and tabs inside a text is one space, an event starts
 * after the one space behind its colon, and one space stands before a colon. A
 * line that the author lined up (`findAlignedColons`) is kept as written up to
 * the last colon of it that stands in a column.
 */
export function findTimelineSpacing(source: Source): TimelineSpacing {
  const cached = spacingBySource.get(source)
  if (cached !== undefined) return cached
  const body = source.root.body
  if (body.type !== "TimelineDiagram") {
    throw new Error("prettier-plugin-mmd: spacing of a non-timeline diagram")
  }
  const kept = findTimelineKeptLines(source)
  const edits = new Map<number, TextEdit[]>()
  const colons: TimelineColon[] = []
  let section = 0
  let period = 0
  for (const statement of body.body) {
    if (statement.type === "TimelineSectionStatement") section++
    if (statement.type === "TimelinePeriodStatement") period++
    if (
      statement.type !== "TimelinePeriodStatement" &&
      statement.type !== "TimelineEventStatement"
    ) {
      continue
    }
    const onHeaderLine = staysOnTimelineHeaderLine(source, statement)
    const first = lineStartOf(source, statement.range[0])
    // A line that is printed as written keeps its texts and blanks.
    const isVerbatim = kept.verbatim.has(first)
    const texts = readTexts(statement)
    /** The nodes whose blanks printing can change, by their start. */
    const changed = new Set<number>()
    const own: TextEdit[] = []
    for (const [index, node] of isVerbatim || onHeaderLine
      ? []
      : texts.entries()) {
      const content = readContent(source, node)
      if (content === null) continue
      changed.add(node.range[0])
      appendItems(own, textEdits(source, node, content, index === 0, statement))
    }
    /** The first colon of the period, where later lines stand under it. */
    let anchor: number | null = null
    /**
     * The start of the line that the loop stands on, and its first colon; no
     * line starts at -1.
     */
    let lineReference = { start: -1, from: -1 }
    for (const [index, event] of statement.events.entries()) {
      const colon = findColonBefore(source, event)
      if (colon === undefined) continue
      const before =
        index > 0
          ? statement.events[index - 1]
          : statement.type === "TimelinePeriodStatement"
            ? statement.period
            : null
      const lineStart = lineStartOf(source, colon.range[0])
      const textStart = skipBlanks(source, lineStart, colon.range[0])
      const end = skipBlanksBack(source, colon.range[0])
      const startsLine = end <= textStart
      const blanks = startsLine ? 0 : colon.range[0] - end
      const isTitle =
        statement.type === "TimelinePeriodStatement" &&
        index === 0 &&
        toAsciiLowerCase(statement.period.value) === "title"
      // A directive before the colon on its line stays with its whitespace,
      // and where a tab reaches depends on the editor.
      const adjustable =
        !startsLine &&
        !isTitle &&
        before !== null &&
        changed.has(before.range[0]) &&
        !source.text.slice(end, colon.range[0]).includes("\t") &&
        !findTriviaBetween(source, before.range[0], colon.range[0]).some(
          (item) => item.range[1] > textStart,
        )
      // A colon with no blank before it gets its space from the gap rule.
      if (adjustable && blanks > 1)
        own.push({ range: [end, colon.range[0]], replacement: " " })
      const isFirstLine = lineStart === first
      const statementStart = skipBlanks(source, first, statement.range[0])
      // A line that starts with the text of an event, which moves to the line
      // of its colon, holds no column of its own.
      const joins =
        !isVerbatim &&
        textStart !== statementStart &&
        source.text[textStart] !== ":"
      if (!joins) {
        if (lineReference.start !== lineStart)
          lineReference = { start: lineStart, from: colon.range[0] }
        const places: TimelinePlace[] = []
        if (isFirstLine && statement.type === "TimelinePeriodStatement") {
          places.push({
            group: `section ${section}`,
            before: source.text.slice(statement.range[0], colon.range[0]),
            onHeaderLine,
          })
          if (index === 0 && alignsLaterColons(source, statement, colon))
            anchor = colon.range[0]
        }
        // The colon that starts a line stands where the printer puts it.
        const from =
          isFirstLine && statement.type === "TimelinePeriodStatement"
            ? anchor
            : lineReference.from
        if (!startsLine && from !== null && from < colon.range[0]) {
          places.push({
            group: `period ${period}`,
            before: source.text.slice(from, colon.range[0]),
          })
        }
        colons.push({ offset: colon.range[0], textStart, places, blanks })
      }
    }
    if (own.length > 0)
      edits.set(
        statement.range[0],
        own.sort((a, b) => a.range[0] - b.range[0]),
      )
  }
  const spacing = keepAlignedLines(edits, colons)
  spacingBySource.set(source, spacing)
  return spacing
}

/**
 * The edits without those of a line up to the last colon of it that is lined
 * up, and the colons of that stretch.
 */
function keepAlignedLines(
  edits: ReadonlyMap<number, readonly TextEdit[]>,
  colons: readonly TimelineColon[],
): TimelineSpacing {
  const aligned = findAlignedColons(colons)
  /** The stretch that stays of each line, by where its text starts. */
  const stretches = new Map<number, number>()
  for (const { offset, textStart } of colons)
    if (aligned.has(offset)) stretches.set(textStart, offset)
  const kept = [...stretches]
  const keptColons = new Set(
    colons
      .filter(
        ({ offset, textStart }) => offset <= (stretches.get(textStart) ?? -1),
      )
      .map(({ offset }) => offset),
  )
  const left = new Map<number, readonly TextEdit[]>()
  for (const [start, own] of edits) {
    left.set(
      start,
      own.filter(
        ({ range }) =>
          !kept.some(([from, to]) => range[0] >= from && range[1] <= to),
      ),
    )
  }
  const keptSeparators = new Set(
    colons
      .filter(
        ({ offset, textStart }) => offset < (stretches.get(textStart) ?? -1),
      )
      .map(({ offset }) => offset),
  )
  return { edits: left, keptColons, keptSeparators }
}

/** The `:` of an event, before the directives that stand between them. */
function findColonBefore(
  source: Source,
  event: TimelineLiteral,
): Token | undefined {
  let colon = findTokenEndingBefore(source, event.range[0])
  while (colon !== undefined && colon.value !== ":")
    colon = findTokenEndingBefore(source, colon.range[0])
  return colon
}

/**
 * Whether the later lines of a period stand under its first colon: that colon
 * follows the period on its line (docs/timeline.md, Periods and events). A `;`
 * that the line rule ignores between them is printed, so it is part of the
 * text before the colon.
 */
export function alignsLaterColons(
  source: Source,
  statement: TimelinePeriodStatement | TimelineEventStatement,
  colon: { readonly range: readonly [number, number] },
): boolean {
  if (statement.type !== "TimelinePeriodStatement") return false
  if (staysOnTimelineHeaderLine(source, statement)) return false
  let periodEnd = statement.period.range[1]
  while (source.ignoredSemicolons.has(periodEnd)) periodEnd++
  const written = source.text.slice(statement.period.range[0], periodEnd)
  return (
    colon.range[0] === periodEnd &&
    !written.includes("\n") &&
    !written.includes("\u2028") &&
    !written.includes("\u2029")
  )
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
