import type { KeptLines } from "./kept-lines.ts"
import {
  completeKeptLines,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  joinsNextLine,
  lineStartOf,
} from "./kept-lines.ts"
import { endsWithNeededWhitespace, findBlankRemainder } from "./gantt-layout.ts"
import type { Source } from "./source.ts"

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/** The kept lines of each source as `printBlock` takes them, found once. */
const completeKeptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * The kept lines of the Gantt chart as `printBlock` takes them: what the layout
 * asks whether a line is printed as written or with its statements together.
 */
export function findGanttCompleteKeptLines(source: Source): KeptLines {
  let kept = completeKeptLinesBySource.get(source)
  if (kept === undefined) {
    kept = completeKeptLines(source, findGanttKeptLines(source))
    completeKeptLinesBySource.set(source, kept)
  }
  return kept
}

/**
 * Finds the kept lines of a Gantt chart, whose statements stay together
 * (docs/gantt.md, Statements one per line): the lines that hold a `;` (see
 * `findLinesWithOwnSemicolons`; no `;` separates statements in a Gantt chart,
 * so every `;` is a character of a text or one that the line rule ignores).
 * A line that a `;` decides the end of is printed as written (see
 * `findLinesEndedBySemicolon`). A line with whitespace-only task data or
 * list text on the same line as the colon or keyword can also need to stay
 * as written (see `findStartsReadByTheirWhitespace`).
 */
export function findGanttKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const joined = findLinesWithOwnSemicolons(source)
  const endedBySemicolon = findLinesEndedBySemicolon(source)
  const readFrom = findStartsReadByTheirWhitespace(source)
  const kept: KeptLines = {
    joined,
    verbatim: new Set([...endedBySemicolon, ...readFrom.keys()]),
    ownIndentation: new Set(),
    // What stands before a list that keeps its line is formatted as any other
    // statement, unless a `;` keeps the line or mermaid.js reads it with the
    // next one (docs/gantt.md, Lists).
    releases: (position) => {
      const line = lineStartOf(source, position)
      const start = readFrom.get(line)
      return (
        start !== undefined &&
        position < start &&
        !joined.has(line) &&
        !endedBySemicolon.has(line) &&
        !joinsNextLine(source, position)
      )
    },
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
 * handles that list without keeping the keyword line. Gives, for each such
 * line, where what stays as written starts: at the first such list, or at the
 * start of the line where a task keeps it (docs/gantt.md, Task data).
 */
function findStartsReadByTheirWhitespace(
  source: Source,
): ReadonlyMap<number, number> {
  const body = source.root.body
  if (body.type !== "GanttDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-Gantt diagram")
  }
  const starts = new Map<number, number>()
  for (const statement of body.body) {
    if (
      !endsWithNeededWhitespace(source, statement) ||
      findBlankRemainder(source, statement) !== null
    ) {
      continue
    }
    const line = lineStartOf(source, statement.range[0])
    if (statement.type === "GanttTaskStatement") starts.set(line, line)
    else if (!starts.has(line)) starts.set(line, statement.range[0])
  }
  return starts
}
