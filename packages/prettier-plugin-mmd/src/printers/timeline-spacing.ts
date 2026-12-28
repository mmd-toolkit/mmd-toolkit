import type {
  TimelineLiteral,
  TimelinePeriodStatement,
  TimelineEventStatement,
  Token,
} from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import { findAlignedColons } from "./timeline-columns.ts"
import type { TimelineColon } from "./timeline-columns.ts"
import { lineStartOf } from "./kept-lines.ts"
import { toAsciiLowerCase } from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import { util } from "prettier"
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
  const tabWidth = source.blockIndentation?.tabWidth ?? 2
  let section = 0
  /** Where the name of the last section starts. */
  let sectionName = 0
  for (const statement of body.body) {
    if (statement.type === "TimelineSectionStatement") {
      section++
      sectionName = statement.name.range[0]
    }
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
    /** The indentation of the first line of the statement. */
    const indent = (section === 0 ? 1 : 2) * tabWidth
    const statementStart = skipBlanks(source, first, statement.range[0])
    // Events on the line of a section stand after its name.
    const followsSection =
      sectionName >= first && sectionName < statement.range[0]
    /** The first colon of the period, where later lines stand under it. */
    let anchor: Anchor | null = null
    /** The line that the loop stands on; no line starts at -1. */
    let line = {
      start: -1,
      textStart: 0,
      measured: { column: 0, offset: 0 },
      hasTab: false,
    }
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
      // Read once for each line, however many colons it holds.
      const textStart =
        line.start === lineStart
          ? line.textStart
          : skipBlanks(source, lineStart, colon.range[0])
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
      // A line that starts with the text of an event, which moves to the line
      // of its colon, holds no column of its own.
      const joins =
        !isVerbatim &&
        textStart !== statementStart &&
        source.text[textStart] !== ":"
      if (joins) continue
      if (line.start !== lineStart) {
        // Where the printer starts the line: under the first colon of the
        // period, or one level deeper than the statement, or for a statement of
        // events alone at its level. A line of the header starts with the
        // keyword, at the first column.
        const underPeriod =
          !isFirstLine && statement.type === "TimelinePeriodStatement"
        const position = onHeaderLine
          ? { column: 0, offset: lineStart }
          : isFirstLine && followsSection
            ? { column: tabWidth + "section ".length, offset: sectionName }
            : {
                column: underPeriod
                  ? (anchor?.column ?? indent + tabWidth)
                  : indent,
                offset: isFirstLine ? statement.range[0] : textStart,
              }
        line = {
          start: lineStart,
          textStart,
          measured: position,
          // The indentation under a colon holds the tabs written before it.
          hasTab: underPeriod && (anchor?.hasTab ?? false),
        }
      }
      const passed = source.text.slice(line.measured.offset, colon.range[0])
      line.hasTab ||= passed.includes("\t")
      line.measured = {
        column: line.measured.column + util.getStringWidth(passed),
        offset: colon.range[0],
      }
      if (
        index === 0 &&
        isFirstLine &&
        alignsLaterColons(source, statement, colon)
      ) {
        anchor = {
          column: line.measured.column,
          hasTab: line.hasTab,
          colon: colon.range[0],
          textStart,
        }
      }
      colons.push({
        offset: colon.range[0],
        textStart,
        lineStart,
        anchor: isFirstLine ? null : anchor,
        column: startsLine ? null : line.measured.column,
        unmeasured: !startsLine && line.hasTab,
        onHeaderLine,
        blanks,
      })
    }
    if (own.length > 0)
      edits.set(
        statement.range[0],
        own.sort((a, b) => a.range[0] - b.range[0]),
      )
  }
  const spacing = keepAlignedLines(source, edits, colons)
  spacingBySource.set(source, spacing)
  return spacing
}

/**
 * The edits without those of a line up to the last colon of it that is lined
 * up, and the colons of that stretch.
 */
function keepAlignedLines(
  source: Source,
  edits: ReadonlyMap<number, readonly TextEdit[]>,
  colons: readonly TimelineColon[],
): TimelineSpacing {
  const aligned = findAlignedColons(colons)
  /** The stretch that stays of each line, by where its text starts. */
  const stretches = new Map<number, number>()
  /** Where the text of each line with a colon starts. */
  const textStarts = new Map<number, number>()
  for (const { offset, textStart, lineStart, anchor } of colons) {
    textStarts.set(lineStart, textStart)
    if (!aligned.has(offset)) continue
    stretches.set(textStart, offset)
    // A later line of a period stands under its first colon, which stays where
    // it is written with it, so that the column is the same once printed.
    if (anchor !== null && !stretches.has(anchor.textStart))
      stretches.set(anchor.textStart, anchor.colon)
  }
  const keptColons = new Set<number>()
  const keptSeparators = new Set<number>()
  for (const { offset, textStart } of colons) {
    const last = stretches.get(textStart) ?? -1
    if (offset <= last) keptColons.add(offset)
    if (offset < last) keptSeparators.add(offset)
  }
  const left = new Map<number, readonly TextEdit[]>()
  for (const [start, own] of edits) {
    left.set(
      start,
      own.filter(({ range: [from, to] }) => {
        const textStart = textStarts.get(lineStartOf(source, from))
        if (textStart === undefined || from < textStart) return true
        return to > (stretches.get(textStart) ?? -1)
      }),
    )
  }
  return { edits: left, keptColons, keptSeparators }
}

/** The first colon of a period, under which its later lines stand. */
interface Anchor {
  readonly column: number
  /** Whether a tab stands before it. */
  readonly hasTab: boolean
  readonly colon: number
  /** Where the text of its line starts. */
  readonly textStart: number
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
