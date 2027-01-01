import { lineEndOf } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findTriviaAt,
  isAtLineEnd,
  isInlineWhitespace,
  skipBlanks,
  skipBlanksAndRemoved,
} from "./source.ts"

/** A line of a statement that holds only comments and directives. */
export interface CommentLine {
  /** Where the line starts. */
  readonly start: number
  /** Where its first comment or directive starts. */
  readonly textStart: number
  /** Where the next line starts that holds a part of the statement. */
  readonly nextStart: number
  /** The spaces and tabs that start that line. */
  readonly column: string
}

/**
 * The lines of `[start, end)`, which starts with a statement, that hold only
 * comments and directives and stand before a line that holds a part of the
 * statement. mermaid.js removes such a line with the whitespace before it, so
 * it can take the column of that next line, while the whitespace of the next
 * line can be part of a value. The last line always holds a part: where it is
 * a directive alone, the blanks before the directive are the value. A line
 * that starts a directive over lines holds what follows the directive on its
 * last line too. An empty line, and a line that goes on inside a directive, are
 * none of these lines.
 */
export function findCommentLines(
  source: Source,
  start: number,
  end: number,
): CommentLine[] {
  const found: CommentLine[] = []
  let waiting: { start: number; textStart: number }[] = []
  for (
    let line = lineEndOf(source, start) + 1;
    line < end;
    line = lineEndOf(source, line) + 1
  ) {
    const textStart = skipBlanks(source, line, end, isInlineWhitespace)
    if (isAtLineEnd(source, textStart) || findTriviaAt(source, line - 1))
      continue
    const textEnd = endOfLineOverDirectives(source, line)
    if (
      textEnd < end &&
      skipBlanksAndRemoved(source, textStart, textEnd) === textEnd
    ) {
      waiting.push({ start: line, textStart })
      continue
    }
    const column = source.text.slice(line, skipBlanks(source, line, end))
    for (const before of waiting)
      found.push({ ...before, nextStart: line, column })
    waiting = []
  }
  return found
}

/**
 * The end of the line that starts at `line`, or of the one where the last
 * directive that goes on over its end is closed.
 */
function endOfLineOverDirectives(source: Source, line: number): number {
  let lineEnd = lineEndOf(source, line)
  let directive = findTriviaAt(source, lineEnd)
  while (directive !== undefined) {
    lineEnd = lineEndOf(source, directive.range[1])
    directive = findTriviaAt(source, lineEnd)
  }
  return lineEnd
}
