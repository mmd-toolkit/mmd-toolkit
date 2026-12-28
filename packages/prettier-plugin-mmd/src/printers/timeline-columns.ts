import { util } from "prettier"

/** The `:` of an event, as the columns of the colons see it. */
export interface TimelineColon {
  readonly offset: number
  /** Where what its line holds starts: the colon is kept from there on. */
  readonly textStart: number
  /** The columns it can share, each with the text that is counted. */
  readonly places: readonly TimelinePlace[]
  /** The blanks written before it. */
  readonly blanks: number
}

/** A column in a group of lines whose colons can be lined up. */
export interface TimelinePlace {
  /**
   * The group: the lines of the periods of one section, counted from the
   * period, or the lines of one period, counted from its first colon.
   */
  readonly group: string
  /** The text of the line from where the group counts to the colon. */
  readonly before: string
  /**
   * Whether `before` does not say where the colon stands beside the others:
   * it is on the line of the header, after the keyword.
   */
  readonly onHeaderLine?: boolean
}

/**
 * The colons that the author lined up, by their offset: those that stand, as
 * written, in the column of a colon of another line of their group, where more
 * than one blank is written before one of the two. Lines between the two do not
 * matter. Every colon of a group counts as lined up where a tab stands before
 * one of them, whose width depends on the editor, and where one stands on the
 * line of the header, after the keyword (docs/timeline.md, Periods and
 * events).
 */
export function findAlignedColons(
  colons: readonly TimelineColon[],
): ReadonlySet<number> {
  /** The groups whose columns the text does not say. */
  const unmeasured = new Set<string>()
  /** The colons of each column of each group. */
  const columns = new Map<string, TimelineColon[]>()
  for (const colon of colons) {
    for (const { group, before, onHeaderLine } of colon.places) {
      if (onHeaderLine === true || before.includes("\t")) unmeasured.add(group)
      const key = `${group} ${util.getStringWidth(before)}`
      const found = columns.get(key)
      if (found === undefined) columns.set(key, [colon])
      else found.push(colon)
    }
  }
  const aligned = new Set<number>()
  for (const colon of colons) {
    if (colon.places.some(({ group }) => unmeasured.has(group)))
      aligned.add(colon.offset)
  }
  for (const column of columns.values()) {
    if (column.length < 2 || !column.some(({ blanks }) => blanks > 1)) continue
    for (const { offset } of column) aligned.add(offset)
  }
  return aligned
}
