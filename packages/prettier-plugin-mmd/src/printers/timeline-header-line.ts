import type { Node, TimelineStatement } from "@mmd-toolkit/ast"
import { lineStartOf } from "./kept-lines.ts"
import { expectToken } from "./layout.ts"
import type { Source } from "./source.ts"
import { findFirstIndex, findStructuralToken, skipRemoved } from "./source.ts"

/** The statements on the lines of the header, found once per source. */
const headerLineStatementsBySource = new WeakMap<
  Source,
  readonly TimelineStatement[]
>()

/**
 * The statements that stand on a line whose text a version of mermaid.js that
 * reads no direction draws as the text of a period: the statements that start
 * on the line of the header of a timeline that has a direction, and those that
 * start on the line where a description block of that line ends, since that
 * version reads each line of the block as such a text (docs/timeline.md, Header
 * and direction).
 */
export function findTimelineHeaderLineStatements(
  source: Source,
): readonly TimelineStatement[] {
  const cached = headerLineStatementsBySource.get(source)
  if (cached !== undefined) return cached
  const found: TimelineStatement[] = []
  const { body } = source.root
  if (body.type === "TimelineDiagram" && body.direction !== null) {
    const keyword = expectToken(
      findStructuralToken(source, body.range[0]),
      "the header keyword",
    )
    const direction = expectToken(
      findStructuralToken(source, keyword.range[1]),
      "the direction of the header",
    )
    // The line breaks that count are the ones mermaid.js reads: a line break
    // inside a directive is removed with it. The first one is found once: a
    // header line can hold thousands of blocks, and reading from the direction
    // for each takes time in the square of their number.
    let lineBreak = skipRemoved(source, direction.range[1])
    while (lineBreak < source.text.length && source.text[lineBreak] !== "\n")
      lineBreak = skipRemoved(source, lineBreak + 1)
    let blockEndLine: number | undefined
    for (const statement of body.body) {
      const onLine =
        statement.range[0] <= lineBreak ||
        (blockEndLine !== undefined &&
          lineStartOf(source, statement.range[0]) === blockEndLine)
      if (!onLine) break
      found.push(statement)
      if (statement.type !== "TimelineAccDescrBlockStatement") break
      blockEndLine = lineStartOf(source, statement.range[1] - 1)
    }
  }
  headerLineStatementsBySource.set(source, found)
  return found
}

/**
 * Whether one of the statements of `findTimelineHeaderLineStatements` starts
 * at `offset`.
 */
export function startsOnTimelineHeaderLine(
  source: Source,
  offset: number,
): boolean {
  // They stand in source order, and there can be as many as blocks that ask.
  const statements = findTimelineHeaderLineStatements(source)
  const first = findFirstIndex(statements, ({ range }) => range[0] >= offset)
  return statements[first]?.range[0] === offset
}

/**
 * Whether a statement stays on a line of the header, with the whitespace of
 * its gap printed as the whitespace of a text that an old version draws
 * (`BlockRules.textGapBefore`).
 */
export function staysOnTimelineHeaderLine(
  source: Source,
  statement: Node,
): boolean {
  // Those statements are the first of the body, in source order, and each
  // statement of a header line asks, so the one of the same start is searched.
  const found = findTimelineHeaderLineStatements(source)
  const index = findFirstIndex(
    found,
    (other) => other.range[0] >= statement.range[0],
  )
  return found[index] === statement
}
