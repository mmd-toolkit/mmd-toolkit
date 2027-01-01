import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import { findNodeLineEnd, findNodeLineStart } from "./indentation-lines.ts"
import { findLeadingDirectiveRuns } from "./mindmap-layout.ts"
import { withoutClosedDirectives, type Source } from "./source.ts"

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * Finds the kept lines of a mindmap, whose statements stay together
 * (docs/mindmap.md, Comments): the lines that hold a `;` (see
 * `findLinesWithOwnSemicolons`; no `;` separates statements in a mindmap, so
 * every `;` is a character of a text or one that the line rule ignores), and
 * the lines that a `;` decides the end of, which are printed as written (see
 * `findLinesEndedBySemicolon`). A mindmap has one statement on a line, so
 * the lines keep a comment after it on the line.
 */
export function findMindmapKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const directiveLines = findLinesStartingWithDirective(source)
  const kept: KeptLines = {
    joined: findLinesWithOwnSemicolons(source),
    verbatim: new Set([
      ...findLinesEndedBySemicolon(source),
      ...directiveLines,
    ]),
    ownIndentation: directiveLines,
    releases: findReleasedParts(source),
  }
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * The lines of the nodes that start with a directive, whose indentation
 * counts the whitespace after the directive (see `findLeadingDirectiveRuns`):
 * they are printed as written from the directive, with the indentation before
 * it, and the characters of the whitespace after the directives, decided by
 * the printer.
 */
function findLinesStartingWithDirective(source: Source): ReadonlySet<number> {
  return new Set(
    [...findLeadingDirectiveRuns(source).values()].map((run) =>
      lineStartOf(source, run.start),
    ),
  )
}

/**
 * Whether the printed line of a position is a part of a kept line of the source
 * that holds nothing to keep it: the printer writes the text after a separator
 * that ends a diagram comment on a line of its own, also where the line of the
 * source is kept (docs/mindmap.md, Line separators). A `;` outside a closed
 * directive keeps such a part, and so does a directive at its start, and a line
 * feed that mermaid.js removes in it (see `joinsNextLine`).
 */
function findReleasedParts(source: Source): (position: number) => boolean {
  const directiveParts = new Set(
    [...findLeadingDirectiveRuns(source).values()].map((run) =>
      findNodeLineStart(source, run.start),
    ),
  )
  const removedLineFeeds = [...source.removedLineFeeds]
  return (position) => {
    const start = findNodeLineStart(source, position)
    const end = findNodeLineEnd(source, position)
    return (
      (start !== lineStartOf(source, position) ||
        end !== lineEndOf(source, position)) &&
      !directiveParts.has(start) &&
      !withoutClosedDirectives(source, start, end).includes(";") &&
      !removedLineFeeds.some((lineFeed) => start <= lineFeed && lineFeed < end)
    )
  }
}
