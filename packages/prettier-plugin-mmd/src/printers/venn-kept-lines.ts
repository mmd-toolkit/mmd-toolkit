import type { KeptLines } from "./kept-lines.ts"
import { maxOf } from "./collections.ts"
import {
  findIndentationStart,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  findSemicolonsToLeaveOutOnSplit,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findTokensBetween,
  holdsRemoved,
  isCommentLine,
  isStructural,
} from "./source.ts"
import { groupVennUnits } from "./venn-layout.ts"

/**
 * Venn has no separating semicolons. A line that holds a `;` keeps its
 * statements together only where a line break between them would change which
 * `;` the line rule ignores; the other kept lines are those of
 * `findVennQuoteKeptLines` (docs/venn.md, Comments and Line rule and kept
 * lines).
 */
export function findVennKeptLines(source: Source): KeptLines {
  const diagram = source.root.body
  if (diagram.type !== "VennDiagram")
    throw new Error("prettier-plugin-mmd: kept lines of a non-venn diagram")
  const { joined: other, verbatim } = findVennQuoteKeptLines(source)
  const joined = new Set(other)
  const unitStarts = findVennUnitStarts(source)
  for (const line of findLinesWithOwnSemicolons(source)) {
    const breaks = breaksOf(source, unitStarts, line)
    if (findSemicolonsToLeaveOutOnSplit(source, line, [], breaks)?.length !== 0)
      joined.add(line)
  }
  return {
    joined,
    verbatim,
    ownIndentation: new Set([...joined, ...verbatim]),
  }
}

/**
 * Where the printer puts line breaks inside the lines that hold a `;`. The line
 * rule reads each printed line by itself, so what may stand in a stretch of it
 * is judged on these lines (see `findPrintedLineCuts`).
 */
export function findVennLineCuts(source: Source): readonly number[] {
  const { joined, verbatim } = findVennKeptLines(source)
  const unitStarts = findVennUnitStarts(source)
  return [...findLinesWithOwnSemicolons(source)]
    .filter((line) => !joined.has(line) && !verbatim.has(line))
    .flatMap((line) => breaksOf(source, unitStarts, line))
}

/** Where each unit of statements of a venn diagram starts. */
function findVennUnitStarts(source: Source): readonly number[] {
  const diagram = source.root.body
  if (diagram.type !== "VennDiagram")
    throw new Error("prettier-plugin-mmd: units of a non-venn diagram")
  return groupVennUnits(source, diagram.body).map((unit) => unit.range[0])
}

/** The units that text comes before on the line from `line`. */
function breaksOf(
  source: Source,
  unitStarts: readonly number[],
  line: number,
): readonly number[] {
  const end = lineEndOf(source, line)
  return unitStarts.filter(
    (start) =>
      line < start &&
      start < end &&
      source.text.slice(line, start).trim() !== "",
  )
}

/**
 * The kept lines that also keep the quotes of their texts as written. A line
 * that holds a `;` is none: quotes around a label or a name of it change no
 * `;` that the line rule ignores. A swallowed header fragment stays on its
 * header line.
 */
export function findVennQuoteKeptLines(source: Source): KeptLines {
  const diagram = source.root.body
  if (diagram.type !== "VennDiagram")
    throw new Error("prettier-plugin-mmd: kept lines of a non-venn diagram")
  const joined = new Set<number>()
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
  return { joined, verbatim, ownIndentation: new Set([...joined, ...verbatim]) }
}

/**
 * The printer's protected stretches keep whole comments and directives, even
 * across a shared line-rule segment boundary inside a diagram comment.
 * Exterior padding is printer whitespace (docs/venn.md, Line rule and kept lines).
 */
export function vennDiagramLineEnd(source: Source, offset: number): number {
  let end = lineEndOf(source, offset, true)
  const protectedEnd = Math.max(
    offset,
    maxOf(
      findTokensBetween(source, offset, end).map((token) => token.range[1]),
    ),
    maxOf(
      source.trivia
        .filter((item) => offset <= item.range[0] && item.range[0] < end)
        .map((item) => item.range[1]),
    ),
    // The whitespace that a directive that is not closed takes is read with
    // it, so it is no padding.
    maxOf(
      source.removed
        .filter(([from]) => offset <= from && from < end)
        .map(([, to]) => Math.min(to, end)),
    ),
  )
  while (
    end > protectedEnd &&
    (source.text[end - 1] === " " || source.text[end - 1] === "\t")
  )
    end--
  return end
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
