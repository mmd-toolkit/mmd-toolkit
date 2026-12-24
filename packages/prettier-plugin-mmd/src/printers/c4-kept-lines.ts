import type { C4Statement, Range } from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import {
  findIndentationStart,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findClosedDirectiveRangeStartingAt,
  findStructuralToken,
  findTokensBetween,
  findTriviaBetween,
  isCommentLine,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
} from "./source.ts"

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * Semicolons never separate C4 statements. Empty description blocks supply
 * neither a statement separator nor a newline, so their neighbours stay on
 * their written line (diagrams/c4.md, Empty description blocks;
 * docs/c4.md, Empty description blocks and Line rule and semicolons).
 */
export function findC4KeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const diagram = source.root.body
  if (diagram.type !== "C4Diagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-C4 diagram")
  }
  const joined = new Set(findLinesWithOwnSemicolons(source))
  /** The lines of an `accTitle:` and an `accDescr:`, which drop their last whitespace. */
  const textLines = new Set<number>()
  /**
   * The parts of the text that a directive can stand inside of: each call and
   * text, and each boundary up to its `{`.
   */
  const units: Range[] = []

  /** Keeps a null block attached to the closing brace on its written line. */
  function visit(statements: readonly C4Statement[]): void {
    for (const statement of statements) {
      if (
        statement.type === "C4AccTitleStatement" ||
        statement.type === "C4AccDescrStatement"
      )
        textLines.add(lineStartOf(source, statement.range[0]))
      if (statement.type !== "C4BoundaryStatement") units.push(statement.range)
      else {
        const opening = findTokensBetween(source, ...statement.range).find(
          (token) => token.value === "{" && isStructural(source, token),
        )
        units.push([
          statement.range[0],
          opening?.range[1] ?? statement.range[1],
        ])
        visit(statement.body)
        const last = statement.body.at(-1)
        if (
          last?.type === "C4AccDescrBlockStatement" &&
          last.value === null &&
          lineStartOf(source, last.range[1] - 1) ===
            lineStartOf(source, statement.range[1] - 1)
        )
          joined.add(lineStartOf(source, last.range[1] - 1))
      }
    }
  }

  visit(diagram.body)
  const verbatim = new Set(findLinesEndedBySemicolon(source, textLines))
  const nonDirectiveTokens = source.root.tokens.filter(
    (token) => token.type !== "Directive",
  )
  for (const directive of source.trivia.filter(
    (item) => item.type === "Directive",
  )) {
    if (directive.range[0] < diagram.range[0]) continue
    const line = lineStartOf(source, directive.range[0])
    const end = lineEndOf(source, directive.range[1])
    const first = findFirstIndex(
      nonDirectiveTokens,
      (token) => token.range[0] >= line,
    )
    const next = nonDirectiveTokens[first]
    // Directive removal supplies no separator. Keep same-line neighbours
    // together while their layouts still format ordinary structural gaps
    // (docs/c4.md, Directives and Argument spacing). A directive that only
    // directives follow on its line, and that stands inside no statement, has
    // no neighbour to keep.
    if (
      next !== undefined &&
      next.range[0] < end &&
      !(
        onlyTriviaFollows(source, directive.range[1]) &&
        units.every(
          ([start, unitEnd]) =>
            directive.range[0] < start || directive.range[0] >= unitEnd,
        )
      )
    )
      joined.add(line)
  }
  const kept: KeptLines = {
    joined,
    verbatim,
    ownIndentation: new Set(),
  }
  keptLinesBySource.set(source, kept)
  return kept
}

/** Whether nothing but spaces, tabs, and directives follows on the line. */
function onlyTriviaFollows(source: Source, offset: number): boolean {
  let position = offset
  while (position < source.text.length && source.text[position] !== "\n") {
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) position = directive[1]
    else if (isSpaceOrTab(source.text[position])) position++
    else return false
  }
  return true
}

/**
 * Keeps the complete gap after a diagram comment, including recovery lines
 * and terminal gaps. Common standalone comment lines use ordinary alignment
 * (diagrams/c4.md, Comments; docs/c4.md, Blank lines and Comments). Before a
 * statement, or the closing brace of a boundary, the gap stops where the
 * indentation of that line starts (see `findIndentationStart`).
 */
export function c4KeptGapEnd(
  source: Source,
  start: number,
  end: number,
  beforeStatement: boolean,
): number | undefined {
  const keptEnd = beforeStatement
    ? findIndentationStart(
        start,
        end,
        (offset) =>
          source.text[offset] !== "\n" && isWhitespace(source.text[offset]),
      )
    : end
  const takesBreak = source.root.comments.some((comment) => {
    if (comment.range[1] > end) return false
    if (
      comment.range[0] < start &&
      (comment.range[1] > start ||
        source.text.slice(comment.range[1], start).includes("\n"))
    )
      return false
    const following = source.text.slice(comment.range[1], keptEnd)
    const firstBreak = following.indexOf("\n")
    if (firstBreak === -1) return false
    if (
      firstBreak === following.lastIndexOf("\n") &&
      following.slice(firstBreak + 1).trim() === "" &&
      !following.includes("\u2028") &&
      !following.includes("\u2029")
    )
      return false
    const line = lineStartOf(source, comment.range[0])
    const standalone = findTokensBetween(source, line, comment.range[0]).every(
      (token) => token.type === "Directive",
    )
    return !standalone || !isCommentLine(source.text, source.root, comment)
  })
  return takesBreak ? keptEnd : undefined
}

/**
 * The edits that leave out the spaces and tabs after the directives of a kept
 * gap that end their lines. Where a statement follows the gap, mermaid.js needs
 * whitespace after the last comment of the gap: where no line of whitespace, no
 * indentation of a directive, and no space between two directives on a line
 * gives it, the first directive after that comment keeps what follows it
 * (docs/c4.md, Trailing whitespace).
 */
export function findC4DirectiveEndEdits(
  source: Source,
  [start, end]: Range,
): TextEdit[] {
  const trivia = [...findTriviaBetween(source, start, end)]
  const lastComment = trivia.findLast((item) => item.type === "Comment")
  const needed = lastComment?.range[1] ?? start
  const next = findStructuralToken(source, end)
  let hasWhitespace =
    next === undefined ||
    source.text[next.range[0]] === "}" ||
    source.text
      .slice(needed, end)
      .split("\n")
      .slice(1, -1)
      .some((line) => line !== "" && line.trim() === "")
  const edits: TextEdit[] = []
  for (const item of trivia) {
    if (item.type !== "Directive") continue
    let after = item.range[1]
    while (source.text[after] === " " || source.text[after] === "\t") after++
    const endsLine =
      after > item.range[1] &&
      (after === source.text.length || source.text[after] === "\n")
    if (endsLine) edits.push({ range: [item.range[1], after], replacement: "" })
    if (item.range[0] < needed) continue
    if (after > item.range[1] && !endsLine) hasWhitespace = true
    const line = source.text.slice(
      lineStartOf(source, item.range[0]),
      item.range[0],
    )
    if (line !== "" && line.trim() === "") hasWhitespace = true
  }
  if (hasWhitespace) return edits
  const kept = edits.findIndex((edit) => edit.range[0] > needed)
  return edits.filter((_, index) => index !== kept)
}
