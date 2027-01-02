import type { KeptLines } from "./kept-lines.ts"
import {
  endOfLastStartingIn,
  findIndentationStart,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineEndOf,
  lastKeptSemicolonBefore,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findTokensBetween,
  holdsRemoved,
  isCommentLine,
  isStructural,
} from "./source.ts"

/**
 * Venn has no separating semicolons. A swallowed header fragment also
 * stays on its header line (docs/venn.md, Comments and Line rule and kept lines).
 */
export function findVennKeptLines(source: Source): KeptLines {
  const diagram = source.root.body
  if (diagram.type !== "VennDiagram")
    throw new Error("prettier-plugin-mmd: kept lines of a non-venn diagram")
  const joined = new Set(findLinesWithOwnSemicolons(source))
  // A directive touching a following statement cannot move to another line
  // without losing that relation. Keep its authored line when another
  // statement or the header precedes it (docs/venn.md, Directives).
  for (const directive of source.root.directives) {
    const line = lineStartOf(source, directive.range[0])
    if (
      diagram.body.some(
        (statement) => statement.range[0] === directive.range[1],
      ) &&
      findTokensBetween(source, line, directive.range[0]).some((token) =>
        isStructural(source, token),
      )
    )
      joined.add(line)
  }
  const first = diagram.body[0]
  if (
    first?.type === "VennIgnoredText" &&
    lineStartOf(source, first.range[0]) ===
      lineStartOf(source, diagram.range[0])
  )
    joined.add(lineStartOf(source, first.range[0]))
  // Whole values and every semicolon already stay in the prefix. Only an
  // unclosed directive that a line follows needs the shared verbatim path:
  // its stopping point depends on that line (docs/venn.md, Directives).
  const verbatim = new Set(
    [...findLinesEndedBySemicolon(source)].filter((line) =>
      source.root.directives.some(
        (directive) =>
          !directive.closed &&
          lineStartOf(source, directive.range[1]) === line &&
          source.text.slice(directive.range[1]).trim() !== "",
      ),
    ),
  )
  return {
    joined,
    verbatim,
    ownIndentation: new Set([...joined, ...verbatim]),
  }
}

/**
 * The printer's protected stretches keep whole comments and directives, even
 * across a shared line-rule segment boundary inside a diagram comment.
 * Exterior padding is printer whitespace (docs/venn.md, Line rule and kept lines).
 */
export function vennDiagramLineEnd(source: Source, offset: number): number {
  let end = lineEndOf(source, offset, true)
  // The removed ranges are merged, so the last that starts on this stretch ends
  // last.
  const removed =
    source.removed[findFirstIndex(source.removed, ([from]) => from >= end) - 1]
  const protectedEnd = Math.max(
    endOfLastStartingIn(source.root.tokens, offset, end),
    endOfLastStartingIn(source.trivia, offset, end),
    // The whitespace that a directive that is not closed takes is read with
    // it, so it is no padding.
    removed !== undefined && removed[0] >= offset
      ? Math.min(removed[1], end)
      : offset,
  )
  while (
    end > protectedEnd &&
    (source.text[end - 1] === " " || source.text[end - 1] === "\t")
  )
    end--
  return end
}

/** The protected semicolon prefix includes inline gaps between statements. */
export function vennKeptPrefixEnd(source: Source, offset: number): number {
  const end = vennDiagramLineEnd(source, offset)
  const last = lastKeptSemicolonBefore(source, end)
  return last >= offset ? last + 1 : offset
}

/**
 * Diagram-comment gaps protect the line-start context, notably an empty
 * braces percent line after an empty versus a whitespace-only line. No
 * recovery-line or post-Unicode indentation rule is imported from C4/kanban
 * (diagrams/venn.md, Text and implicit text mode; docs/venn.md, Blank lines).
 */
export function vennKeptGapEnd(
  source: Source,
  start: number,
  end: number,
  beforeStatement: boolean,
): number | undefined {
  const comments = source.root.comments.filter(
    (comment) =>
      start <= comment.range[1] &&
      comment.range[0] < end &&
      !isCommentLine(source.text, source.root, comment),
  )
  if (comments.length === 0) return undefined
  const gap = source.text.slice(start, end)
  if (gap.indexOf("\n") === gap.lastIndexOf("\n")) return undefined
  if (!beforeStatement) return end
  return findIndentationStart(
    start,
    end,
    (offset) =>
      (source.text[offset] === " " || source.text[offset] === "\t") &&
      !holdsRemoved(source, offset, offset + 1),
  )
}
