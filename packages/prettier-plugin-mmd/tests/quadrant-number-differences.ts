import type { DbSummary } from "@mmd-toolkit/tests"

interface PointsDb {
  readonly points?: readonly Readonly<Record<string, unknown>>[]
}

/**
 * The Db of a formatted quadrant chart with the written spelling of the
 * coordinates put back where both spellings are the same number: the Db holds a
 * coordinate as text, and the printer writes it in the shortest form
 * (docs/compatibility.md, Numbers in the shortest form).
 */
export function quadrantNumberDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  const written = (before as PointsDb | null)?.points
  const printed = (after as PointsDb | null)?.points
  if (written === undefined || printed === undefined) return after
  const points = printed.map((point, index) => {
    const restored = { ...point }
    for (const key of ["x", "y"]) {
      const value = written[index]?.[key]
      if (value !== undefined && Number(value) === Number(point[key])) {
        restored[key] = value
      }
    }
    return restored
  })
  return { ...after, points } as unknown as DbSummary
}
