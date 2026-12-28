import { widthOf } from "./timeline-spacing.ts"
import type { TimelineColon } from "./timeline-spacing.ts"

/** Where a colon stands in the printed text that no column has been added to. */
interface PrintedColon {
  /** The width of its line before it. */
  readonly column: number
  /** The width of the indentation of its line. */
  readonly indentation: number
}

/**
 * The spaces that the columns add before each colon, by its offset, from the
 * text printed with `mark` and the offset of a colon and `mark` again before
 * each colon that a layout printed. Colons of adjacent lines that stand in one
 * column, with more than one blank written before one of them, stand in one
 * column as printed too: the written one, or the first one to the right of it
 * where the text of each line fits. The column of a colon is counted as it is
 * printed, from the indentation of its line on. The columns are read from left
 * to right, so that what moves a column is known when it is read
 * (docs/timeline.md, Periods and events).
 */
export function findTimelineColumns(
  colons: readonly TimelineColon[],
  printed: string,
  mark: string,
  tabWidth: number,
): ReadonlyMap<number, number> {
  const measured = readMarks(printed, mark, tabWidth)
  /** The colons of each column, and where each stands before the columns. */
  const columns: Member[][] = []
  /** Each colon that others follow, with its column. */
  const anchors = new Map<number, { column: number; adjustable: boolean }>()
  /** The colons of the lines under a colon, which are read once it is. */
  const under = new Map<number, Member[]>()

  /** Puts a colon in a column. */
  function add(column: number, member: Member): void {
    ;(columns[column] ??= []).push(member)
  }

  for (const colon of colons) {
    if (colon.joins) continue
    let at = measured.get(colon.offset)
    if (colon.writtenLevel !== null) {
      const indentation = colon.writtenLevel * tabWidth
      at = { column: indentation + colon.width, indentation }
    }
    if (at === undefined) continue
    const member = { colon, ...at }
    // A colon on the line of the header stays where it is printed.
    const written = colon.onHeaderLine
      ? at.column
      : at.indentation + colon.width
    if (colon.anchor === null) {
      add(written, member)
      anchors.set(colon.offset, {
        column: written,
        adjustable: colon.adjustable,
      })
    } else if (colon.width === 0) {
      // It stands under the first colon of the period, in its column.
      const anchor = anchors.get(colon.anchor)
      add(anchor?.column ?? written, {
        ...member,
        movesAlong: anchor?.adjustable === true,
      })
    } else {
      const waiting = under.get(colon.anchor) ?? []
      waiting.push(member)
      under.set(colon.anchor, waiting)
    }
  }
  const added = new Map<number, number>()
  /** What the columns read so far add to each line. */
  const shifts = new Map<number, number>()
  for (let column = 0; column < columns.length; column++) {
    const members = (columns[column] ?? []).sort(
      (a, b) => a.colon.line - b.colon.line,
    )
    for (const run of adjacentRuns(members))
      placeRun(run, column, added, shifts)
    for (const { colon } of members) {
      const shift = added.get(colon.offset) ?? 0
      for (const member of under.get(colon.offset) ?? []) {
        if (!shifts.has(member.colon.line)) shifts.set(member.colon.line, shift)
        add(member.indentation + shift + member.colon.width, member)
      }
      under.delete(colon.offset)
    }
  }
  return added
}

/** A colon in a column. */
interface Member extends PrintedColon {
  readonly colon: TimelineColon
  /** Whether it stands under a colon that can move, and moves with that. */
  readonly movesAlong?: boolean
}

/** The colons of adjacent lines, of members in the order of their lines. */
function adjacentRuns(members: readonly Member[]): Member[][] {
  const runs: Member[][] = []
  for (const member of members) {
    const run = runs.at(-1)
    if (run !== undefined && member.colon.line <= run.at(-1)!.colon.line + 1)
      run.push(member)
    else runs.push([member])
  }
  return runs
}

/**
 * Places the colons of adjacent lines that were written in one column. A colon
 * that cannot move and stands left of where the column goes is not one of
 * them, and the lines on each side of it are no longer adjacent, as the second
 * formatting finds them.
 */
function placeRun(
  run: readonly Member[],
  column: number,
  added: Map<number, number>,
  shifts: Map<number, number>,
): void {
  const positions = run.map(
    (member) => member.column + (shifts.get(member.colon.line) ?? 0),
  )
  // The text of a line that does not fit, also of one whose colon cannot move,
  // moves the column to the right.
  const target = positions.reduce(
    (found, position) => Math.max(found, position),
    column,
  )
  const standing = run.filter(
    (member, index) =>
      member.colon.adjustable ||
      member.movesAlong === true ||
      positions[index] === target,
  )
  if (standing.length < run.length) {
    for (const part of adjacentRuns(standing))
      placeRun(part, column, added, shifts)
    return
  }
  if (run.length < 2 || !run.some(({ colon }) => colon.blanks > 1)) return
  for (const [index, { colon }] of run.entries()) {
    if (!colon.adjustable) continue
    const spaces = target - positions[index]
    added.set(colon.offset, spaces)
    shifts.set(colon.line, (shifts.get(colon.line) ?? 0) + spaces)
  }
}

/** Where the marked colons stand in the printed text. */
function readMarks(
  printed: string,
  mark: string,
  tabWidth: number,
): ReadonlyMap<number, PrintedColon> {
  const found = new Map<number, PrintedColon>()
  for (const line of printed.split("\n")) {
    const parts = line.split(mark)
    if (parts.length === 1) continue
    let start = 0
    while (line[start] === " " || line[start] === "\t") start++
    const indentation = widthOf(
      line.slice(0, start).replaceAll("\t", " ".repeat(tabWidth)),
    )
    let column = indentation
    for (const [index, part] of parts.entries()) {
      if (index % 2 === 1) found.set(Number(part), { column, indentation })
      else column += widthOf(index === 0 ? part.slice(start) : part)
    }
  }
  return found
}
