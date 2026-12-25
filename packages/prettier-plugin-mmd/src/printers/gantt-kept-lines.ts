import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineStartOf,
} from "./kept-lines.ts"
import { endsWithNeededWhitespace, findBlankRemainder } from "./gantt-layout.ts"
import type { Source } from "./source.ts"

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * Finds the kept lines of a Gantt chart, whose statements stay together
 * (docs/gantt.md, Statements one per line): the lines that hold a `;` (see
 * `findLinesWithOwnSemicolons`; no `;` separates statements in a Gantt chart,
 * so every `;` is a character of a text or one that the line rule ignores).
 * A line that a `;` decides the end of is printed as written (see
 * `findLinesEndedBySemicolon`). A line with whitespace-only task data or
 * list text on the same line as the colon or keyword can also need to stay
 * as written (see `findLinesReadByTheirWhitespace`).
 */
export function findGanttKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const kept: KeptLines = {
    joined: findLinesWithOwnSemicolons(source),
    verbatim: new Set([
      ...findLinesEndedBySemicolon(source),
      ...findLinesReadByTheirWhitespace(source),
    ]),
    ownIndentation: new Set(),
  }
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * When whitespace-only data follows the colon or keyword on the same line,
 * keep that line as written if a directive, a comment, or whitespace other
 * than spaces and tabs follows the colon or keyword. A line feed can
 * separate the keyword from the list even after a directive, as in
 * `includes%%{x}%%` followed by a line of one space. `findBlankRemainder`
 * handles that list without keeping the keyword line.
 */
function findLinesReadByTheirWhitespace(source: Source): number[] {
  const body = source.root.body
  if (body.type !== "GanttDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-Gantt diagram")
  }
  return body.body
    .filter(
      (statement) =>
        endsWithNeededWhitespace(source, statement) &&
        findBlankRemainder(source, statement) === null,
    )
    .map((statement) => lineStartOf(source, statement.range[0]))
}
