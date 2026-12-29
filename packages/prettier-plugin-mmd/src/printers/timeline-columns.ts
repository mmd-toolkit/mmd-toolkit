/** The `:` of an event, as the columns of the colons see it. */
export interface TimelineColon {
  readonly offset: number
  /** Where what its line holds starts: the colon is kept from there on. */
  readonly textStart: number
  readonly lineStart: number
  /**
   * The first colon of the period, under which its line stands: its offset and
   * where the text of its line starts; null on the first line of a statement.
   */
  readonly anchor: {
    readonly colon: number
    readonly textStart: number
  } | null
  /**
   * The column it stands in on the line that the printer prints with its text
   * and blanks as written; null for the colon that starts its line, which the
   * printer places.
   */
  readonly column: number | null
  /**
   * Whether the column is not known: a tab stands before the colon, whose width
   * depends on the editor.
   */
  readonly unmeasured: boolean
  /** The least column that it can stand in, whatever the width of a tab. */
  readonly leastColumn: number
  /**
   * Whether it is on the line of the header, which stays as written since a
   * version that reads no direction draws it as a text.
   */
  readonly onHeaderLine: boolean
  /** The blanks written before it. */
  readonly blanks: number
}

/**
 * The colons that the author lined up, by their offset: those that stand in a
 * column where the colon of another line stands too, and before one of the
 * colons of that column more than one blank is written. A colon whose column is
 * not known counts as lined up, and then so does every colon with more than one
 * blank before it that is not left of the columns it can stand in. A colon on
 * the line of the header counts as lined up too (docs/timeline.md, Periods and
 * events).
 */
export function findAlignedColons(
  colons: readonly TimelineColon[],
): ReadonlySet<number> {
  /** The number of colons of each column, and whether one of them is padded. */
  const columns = new Map<number, { count: number; padded: boolean }>()
  /** The least column that a colon whose column is not known can stand in. */
  let unmeasuredFrom = Number.POSITIVE_INFINITY
  for (const { column, unmeasured, leastColumn, blanks } of colons) {
    if (unmeasured) unmeasuredFrom = Math.min(unmeasuredFrom, leastColumn)
    if (column === null || unmeasured) continue
    const found = columns.get(column) ?? { count: 0, padded: false }
    columns.set(column, {
      count: found.count + 1,
      padded: found.padded || blanks > 1,
    })
  }
  const aligned = new Set<number>()
  for (const colon of colons) {
    const { offset, column, unmeasured, blanks } = colon
    const found = column === null ? undefined : columns.get(column)
    if (
      unmeasured ||
      colon.onHeaderLine ||
      (column !== null && column >= unmeasuredFrom && blanks > 1) ||
      (found !== undefined && found.count > 1 && found.padded)
    ) {
      aligned.add(offset)
    }
  }
  return aligned
}
