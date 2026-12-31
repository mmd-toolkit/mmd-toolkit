/**
 * The Db differences of the arrows of an agentflow and a use case diagram that
 * are printed as the examples write them (docs/compatibility.md, The length of
 * an arrow).
 */
import { parse } from "@mmd-toolkit/parser"
import type { DbSummary } from "@mmd-toolkit/tests"
import { settingsSelectArrowLengths } from "../src/printers/settings.ts"
import { createSource } from "../src/printers/source.ts"

/** The list of the Db of a diagram type that holds its arrows, and the field of an arrow that holds its length. */
const lengthFields: ReadonlyMap<string, { list: string; field: string }> =
  new Map([
    ["agentflow", { list: "edges", field: "length" }],
    ["usecase", { list: "relationships", field: "minlen" }],
  ])

export const arrowLengthDiagramTypes: ReadonlySet<string> = new Set(
  lengthFields.keys(),
)

/**
 * `after` with the written length of each arrow that is printed with the length
 * of an example, 1, where the settings of `beforeSource` select no layout that
 * reads it.
 */
export function arrowLengthDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  diagramType: string,
  beforeSource: string,
): DbSummary | null {
  const lengths = lengthFields.get(diagramType)
  if (before === null || after === null || lengths === undefined) return after
  const source = createSource(beforeSource, parse(beforeSource))
  if (
    settingsSelectArrowLengths(source, diagramType as "agentflow" | "usecase")
  )
    return after
  const { list, field } = lengths
  const written = (
    before as unknown as Record<string, readonly Record<string, unknown>[]>
  )[list]
  const printed = (
    after as unknown as Record<string, readonly Record<string, unknown>[]>
  )[list]
  if (written === undefined || printed === undefined) return after
  return {
    ...after,
    [list]: printed.map((arrow, index) =>
      arrow[field] === 1 && written[index]?.[field] !== undefined
        ? { ...arrow, [field]: written[index][field] }
        : arrow,
    ),
  } as DbSummary
}
