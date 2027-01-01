import type {
  TimelineLiteral,
  TimelinePeriodStatement,
  TimelineEventStatement,
  Token,
} from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import { findAlignedColons } from "./timeline-columns.ts"
import { findDirectiveSpacesBeforeColon } from "./gap.ts"
import type { TimelineColon } from "./timeline-columns.ts"
import { lineStartOf } from "./kept-lines.ts"
import { toAsciiLowerCase } from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import { util } from "prettier"
import { parse } from "@mmd-toolkit/parser"
import type { Source } from "./source.ts"
import {
  createSource,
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

/** A colon of an event as written, before its column is known. */
type WrittenColon = Omit<
  TimelineColon,
  "column" | "unmeasured" | "leastColumn"
> & {
  readonly statement: number
}

/** What the printer reads of the periods and events as they are written. */
export interface TimelineReading {
  /** The edits of the runs and of the blanks, by the start of the statement. */
  readonly edits: ReadonlyMap<number, readonly TextEdit[]>
  readonly colons: readonly WrittenColon[]
  /**
   * Whether a line may be one that the author lined up: more than one blank is
   * written before a colon, or a tab before one on its line.
   */
  readonly mayAlign: boolean
}

/**
 * The edits of the texts of periods and events (docs/timeline.md, Periods and
 * events). A run of spaces and tabs inside a text is one space, an event starts
 * after the one space behind its colon, and one space stands before a colon.
 * `keepAlignedLines` leaves out those of the lines that the author lined up.
 */
export function readTimelineSpacing(source: Source): TimelineReading {
  const body = source.root.body
  if (body.type !== "TimelineDiagram") {
    throw new Error("prettier-plugin-mmd: spacing of a non-timeline diagram")
  }
  const kept = findTimelineKeptLines(source)
  const edits = new Map<number, TextEdit[]>()
  const colons: WrittenColon[] = []
  let mayAlign = false
  for (const statement of body.body) {
    if (
      statement.type !== "TimelinePeriodStatement" &&
      statement.type !== "TimelineEventStatement"
    ) {
      continue
    }
    const onHeaderLine = staysOnTimelineHeaderLine(source, statement)
    // A line that is printed as written keeps its texts and blanks.
    const isVerbatim = kept.verbatim.has(
      lineStartOf(source, statement.range[0]),
    )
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
    // The spaces between the directives of a text, which the columns count.
    if (!isVerbatim) {
      for (const offset of findDirectiveSpacesBeforeColon(
        source,
        ...statement.range,
      )) {
        own.push({ range: [offset, offset], replacement: " " })
      }
    }
    /** The first colon of the period, where later lines stand under it. */
    let anchor: (TimelineColon["anchor"] & { lineStart: number }) | null = null
    /** The line that the loop stands on; no line starts at -1. */
    let line = { start: -1, textStart: 0, tabEnd: 0 }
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
      if (line.start !== lineStart) {
        const textStart = skipBlanks(source, lineStart, colon.range[0])
        line = { start: lineStart, textStart, tabEnd: textStart }
      }
      const { textStart } = line
      const end = skipBlanksBack(source, colon.range[0])
      const startsLine = end <= textStart
      const blanks = startsLine ? 0 : colon.range[0] - end
      // Only the part of the line after the colon before is read for a tab.
      if (
        blanks > 1 ||
        source.text.slice(line.tabEnd, colon.range[0]).includes("\t")
      ) {
        mayAlign = true
      }
      line.tabEnd = colon.range[0]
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
      colons.push({
        offset: colon.range[0],
        textStart,
        lineStart,
        anchor:
          anchor !== null && anchor.lineStart !== lineStart ? anchor : null,
        onHeaderLine,
        blanks,
        statement: statement.range[0],
      })
      if (index === 0 && alignsLaterColons(source, statement, colon)) {
        anchor = { colon: colon.range[0], textStart, lineStart }
      }
    }
    if (own.length > 0)
      edits.set(
        statement.range[0],
        own.sort((a, b) => a.range[0] - b.range[0]),
      )
  }
  return { edits, colons, mayAlign }
}

/**
 * The spacing that changes nothing: every colon and what stands around it as
 * written. The columns of the colons are read from what it prints.
 */
export function unalignedSpacing({ colons }: TimelineReading): TimelineSpacing {
  const keptColons = new Set<number>()
  const keptSeparators = new Set<number>()
  for (const [index, { offset, textStart }] of colons.entries()) {
    keptColons.add(offset)
    if (colons[index + 1]?.textStart === textStart) keptSeparators.add(offset)
  }
  return { edits: new Map(), keptColons, keptSeparators }
}

/** A colon as it stands in the printed text. */
interface PrintedColon {
  /** The width of its line before it, or null where it starts its line. */
  readonly column: number | null
  /** Whether a tab that is no indentation stands before it on its line. */
  readonly holdsTab: boolean
  /** The least column that it can stand in, whatever the width of a tab. */
  readonly leastColumn: number
}

/**
 * The colons of the events of a printed timeline, in their order, which is that
 * of the colons of the text that it was printed from.
 */
function readPrintedColons(
  printed: string,
  {
    tabWidth,
    useTabs,
  }: { readonly tabWidth: number; readonly useTabs?: boolean | undefined },
): PrintedColon[] {
  const source = createSource(printed, parse(printed))
  const body = source.root.body
  if (body.type !== "TimelineDiagram") {
    throw new Error(
      "prettier-plugin-mmd: a timeline printed as another diagram",
    )
  }
  const found: PrintedColon[] = []
  /** The line that the loop stands on, measured up to `offset`. */
  let line = { start: -1, offset: 0, width: 0, least: 0, holdsTab: false }
  for (const statement of body.body) {
    if (
      statement.type !== "TimelinePeriodStatement" &&
      statement.type !== "TimelineEventStatement"
    ) {
      continue
    }
    for (const event of statement.events) {
      const colon = findColonBefore(source, event)
      if (colon === undefined) continue
      // A line break inside a directive ends a printed line, though not a
      // line of the source.
      const lineStart = Math.max(
        lineStartOf(source, colon.range[0]),
        printed.lastIndexOf("\n", colon.range[0]) + 1,
      )
      if (line.start !== lineStart) {
        let offset = lineStart
        // The tabs that start a line are its indentation, of a known width.
        if (useTabs) {
          while (printed[offset] === "\t") offset++
        }
        const width = (offset - lineStart) * tabWidth
        line = {
          start: lineStart,
          offset,
          width,
          least: width,
          holdsTab: false,
        }
      }
      const passed = printed.slice(line.offset, colon.range[0])
      const width = util.getStringWidth(passed)
      const tabs = passed.split("\t").length - 1
      line.holdsTab ||= tabs > 0
      line.offset = colon.range[0]
      line.width += width
      // `getStringWidth` gives a tab no width, and a tab takes one at least.
      line.least += width + tabs
      found.push({
        column:
          skipBlanksBack(source, colon.range[0]) <= lineStart
            ? null
            : line.width,
        holdsTab: line.holdsTab,
        leastColumn: line.least,
      })
    }
  }
  return found
}

/**
 * The edits without those of a line up to the last colon of it that is lined
 * up, and the colons of that stretch. `unaligned` is the text that
 * `unalignedSpacing` prints, where a line may be lined up.
 */
export function keepAlignedLines(
  source: Source,
  { edits, colons }: TimelineReading,
  unaligned: string | null,
  options: {
    readonly tabWidth: number
    readonly useTabs?: boolean | undefined
  },
): TimelineSpacing {
  const printed =
    unaligned === null ? null : readPrintedColons(unaligned, options)
  if (printed !== null && printed.length !== colons.length) {
    throw new Error("prettier-plugin-mmd: a timeline printed with other colons")
  }
  /** The statements whose first colon has a tab before it. */
  const tabbed = new Set<number>()
  const measured = colons.map((colon, index): TimelineColon => {
    const found = printed?.[index]
    if (found?.holdsTab === true && colon.anchor === null)
      tabbed.add(colon.statement)
    // The indentation under a colon holds the tabs written before it.
    const unmeasured =
      found !== undefined &&
      found.column !== null &&
      (found.holdsTab || (colon.anchor !== null && tabbed.has(colon.statement)))
    return {
      ...colon,
      column: found?.column ?? null,
      unmeasured,
      leastColumn: found?.leastColumn ?? 0,
    }
  })
  const aligned = findAlignedColons(measured)
  /** The stretch that stays of each line, by where its text starts. */
  const stretches = new Map<number, number>()
  /** Where the text of each line with a colon starts. */
  const textStarts = new Map<number, number>()
  for (const { offset, textStart, lineStart, anchor } of measured) {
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
  for (const { offset, textStart } of measured) {
    const last = stretches.get(textStart) ?? -1
    if (offset <= last) keptColons.add(offset)
    if (offset < last) keptSeparators.add(offset)
  }
  const left = new Map<number, readonly TextEdit[]>()
  for (const [start, own] of edits) {
    left.set(
      start,
      own.filter(({ range: [, to] }) => {
        // The line of the end of the edit: the whitespace before an event
        // that moves to the line of its colon reaches to the text of a line.
        const textStart = textStarts.get(lineStartOf(source, to))
        if (textStart === undefined || to < textStart) return true
        return to > (stretches.get(textStart) ?? -1)
      }),
    )
  }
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
