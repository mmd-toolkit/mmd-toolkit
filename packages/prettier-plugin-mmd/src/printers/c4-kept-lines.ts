import type {
  C4BoundaryStatement,
  C4Statement,
  Comment,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import type { BlockRules } from "./blocks.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findIndentationStart,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineEndOf,
  lineStartOf,
  semicolonSegmentEnd,
  takesDirectivesOnOwnLine,
} from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import { expectToken } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findCoveringRange,
  findFirstIndex,
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokensBetween,
  findTriviaAt,
  findTriviaBetween,
  isCommentLine,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  isStructural,
} from "./source.ts"

/**
 * The last structural token before the first child follows every empty
 * description block between the call and the body (ast/c4.md,
 * C4BoundaryStatement).
 */
export function c4BoundaryOpening(
  source: Source,
  statement: C4BoundaryStatement,
): Token {
  return expectToken(
    findStructuralTokenEndingBefore(source, statement.body[0].range[0]),
    "the opening brace of a C4 boundary",
  )
}

/**
 * A closing brace that stays on a joined line has the one space before it that
 * it has in the other diagram types (docs/c4.md, Boundary bodies).
 */
export function c4StatementLines(
  source: Source,
  indents: boolean,
): Pick<BlockRules<C4Statement>, "kept" | "keptClosingJoin"> {
  return { kept: findC4KeptLines(source, indents), keptClosingJoin: " " }
}

/**
 * Semicolons never separate C4 statements. Empty description blocks supply
 * neither a statement separator nor a newline, so their neighbours stay on
 * their written line (diagrams/c4.md, Empty description blocks;
 * docs/c4.md, Empty description blocks and Line rule and semicolons).
 */
export function findC4KeptLines(source: Source, indents: boolean): KeptLines {
  const diagram = source.root.body
  if (diagram.type !== "C4Diagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-C4 diagram")
  }
  const joined = new Set(findLinesWithOwnSemicolons(source))
  /** The statements other than boundaries. */
  const leaves: C4Statement[] = []
  /**
   * The parts of the text that a directive can stand inside of: each call and
   * text, and each boundary up to its `{`.
   */
  const units: Range[] = []

  /** Keeps a null block attached to the closing brace on its written line. */
  function visit(statements: readonly C4Statement[]): void {
    for (const statement of statements) {
      if (statement.type !== "C4BoundaryStatement") {
        units.push(statement.range)
        leaves.push(statement)
      } else {
        // Up to the first structural `{`, which can open an empty description
        // block before the body: a directive after that brace stands between
        // statements, not inside one.
        const brace = findTokensBetween(source, ...statement.range).find(
          (token) => token.value === "{" && isStructural(source, token),
        )
        units.push([statement.range[0], brace?.range[1] ?? statement.range[1]])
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
  const unjoined = findC4LinesEndedAfterBraces(source, indents)
  const verbatim = findLinesEndedBySemicolon(
    source,
    undefined,
    new Set([
      ...unjoined,
      ...findC4LinesEndedBeforeComments(source, leaves, indents),
    ]),
  )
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
    // The directives between the `{` of a boundary and its first statement, on
    // one line, are printed on a line of their own (docs/compatibility.md,
    // Directives between two statements), so they keep nothing together.
    const previous =
      nonDirectiveTokens[
        findFirstIndex(
          nonDirectiveTokens,
          (token) => token.range[1] > directive.range[0],
        ) - 1
      ]
    if (
      previous !== undefined &&
      previous.range[1] > line &&
      previous.value === "{" &&
      opensBoundary(source, diagram.body, previous) &&
      takesDirectivesOnOwnLine(source, directive.range[0])
    )
      continue
    // Directive removal supplies no separator. Keep same-line neighbours
    // together while their layouts still format ordinary structural gaps
    // (docs/c4.md, Directives and Argument spacing). A directive that only
    // directives follow on its line, and that stands inside no statement, has
    // no neighbour to keep.
    if (
      next !== undefined &&
      next.range[0] < end &&
      !(
        onlyTriviaFollows(
          source,
          Math.max(line, findTokenEndBefore(nonDirectiveTokens, directive)),
        ) &&
        units.every(
          ([start, unitEnd]) =>
            directive.range[0] < start || directive.range[0] >= unitEnd,
        )
      )
    )
      joined.add(line)
  }
  return {
    joined,
    unjoined,
    verbatim,
    ownIndentation: new Set(),
  }
}

const c4CallsAndTextsBySource = new WeakMap<Source, readonly Range[]>()

/**
 * Whether the diagram is a C4 and the line break at `offset` stands inside no
 * call and no text. The printer leaves out the whitespace at the end of such a
 * line, a U+2028 or U+2029 included, or prints one space for it before a
 * directive (docs/compatibility.md, Lines that hold a `;`).
 */
export function endsC4StatementLine(source: Source, offset: number): boolean {
  const diagram = source.root.body
  if (diagram.type !== "C4Diagram") return false
  let ranges = c4CallsAndTextsBySource.get(source)
  if (ranges === undefined) {
    ranges = findC4CallsAndTexts(source, diagram.body)
    c4CallsAndTextsBySource.set(source, ranges)
  }
  return findCoveringRange(ranges, offset) === undefined
}

/** The range of each call, that of a boundary up to its `)`, and each text. */
function findC4CallsAndTexts(
  source: Source,
  statements: readonly C4Statement[],
): readonly Range[] {
  const found: Range[] = []

  /** Adds the statements, and those that the boundaries hold. */
  function visit(inner: readonly C4Statement[]): void {
    for (const statement of inner) {
      if (statement.type !== "C4BoundaryStatement") {
        found.push(statement.range)
        continue
      }
      const [start, end] = statement.range
      // The first `{` opens an empty description block or the body, and stands
      // after the `)`.
      const brace = findTokensBetween(source, start, end).find(
        (token) => token.value === "{" && isStructural(source, token),
      )
      const closing = findStructuralTokenEndingBefore(
        source,
        statement.beforeBody.at(0)?.range[0] ?? brace?.range[0] ?? end,
      )
      found.push([start, closing?.range[1] ?? end])
      visit(statement.body)
    }
  }

  visit(statements)
  return found
}

/**
 * The comments that can stand on a line of their own after a U+2028 or U+2029,
 * each with where that line starts: those that start a joining region, and those
 * that mermaid.js does not remove, which are only `%%` or start with `%%{` once
 * their directives are removed (docs/c4.md, Comments).
 */
export function c4CommentLines(
  source: Source,
): readonly { readonly comment: Comment; readonly start: number }[] {
  const others = source.root.comments.flatMap((comment) => {
    if (isCommentLine(source.text, source.root, comment)) return []
    let start = comment.range[0]
    for (;;) {
      while (isSpaceOrTab(source.text[start - 1])) start--
      const directive = findClosedDirectiveRangeEndingAt(source, start)
      if (directive === undefined) break
      start = directive[0]
    }
    if (!isLineSeparator(source.text[start - 1])) return []
    // At the start of a line, the character is indentation of the comment.
    const lineStart = source.text.lastIndexOf("\n", start - 1) + 1
    return source.text.slice(lineStart, start).trim() === ""
      ? []
      : [{ comment, start }]
  })
  return [...source.joiningRegions, ...others].sort((a, b) => a.start - b.start)
}

/**
 * The lines where the printer ends the segment before the comment or keeps
 * the gap after a boundary opener. The statement after the gap is then
 * formatted on its own line (docs/c4.md, Comments).
 */
function findC4LinesEndedAfterBraces(
  source: Source,
  indents: boolean,
): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const { comment, start } of c4CommentLines(source)) {
    if (
      c4SeparatorBeforeComment(source, comment.range[0], indents) !== undefined
    )
      lines.add(lineStartOf(source, start))
  }
  return lines
}

/**
 * The lines of the statements where the printer prints a line break in place of
 * the U+2028 or U+2029 that ends the statement before a comment, so the line
 * ends as printed where the character stands (docs/compatibility.md, Lines that
 * hold a `;`).
 */
function findC4LinesEndedBeforeComments(
  source: Source,
  statements: readonly C4Statement[],
  indents: boolean,
): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const statement of statements) {
    const end = semicolonSegmentEnd(source, statement.range[1] - 1)
    let separator = end
    while (isInlineWhitespace(source.text[separator])) separator++
    if (!isLineSeparator(source.text[separator])) continue
    const next = findStructuralToken(source, end)
    const beforeStatement = next !== undefined
    const nextStart = next?.range[0] ?? source.text.length
    if (
      findTriviaBetween(source, separator, nextStart).some(
        (item) => item.type !== "Directive",
      ) &&
      c4KeptGapEnd(source, end, nextStart, beforeStatement, indents) ===
        undefined
    )
      lines.add(lineStartOf(source, statement.range[1] - 1))
  }
  return lines
}

/**
 * The last structural token before `offset`, or the `{` before the empty
 * description blocks that end there and stand on its line: after the `{` of a
 * boundary such blocks stay with it (see `layoutC4BoundaryHead`).
 */
function findBraceBeforeEmptyBlocks(
  source: Source,
  offset: number,
): Token | undefined {
  const last = findStructuralTokenEndingBefore(source, offset)
  let token = last
  while (token?.value === "}") {
    const opening = findStructuralTokenEndingBefore(source, token.range[0])
    if (opening?.value !== "{") break
    const keyword = findStructuralTokenEndingBefore(source, opening.range[0])
    if (keyword?.value !== "accDescr") break
    token = findStructuralTokenEndingBefore(source, keyword.range[0])
  }
  return last !== undefined &&
    token?.value === "{" &&
    findEndOfEmptyBlocks(source, token) >= last.range[1]
    ? token
    : last
}

/**
 * The decision of `separatorAfterBrace` for the gap before a comment. An
 * ignored `;` belongs to the printed line. Where the gap after that segment
 * stays as written after a `}`, the ordinary comment rules apply (docs/c4.md,
 * Comments). The line of a `{` ends at the character in any case (see
 * `layoutC4Call`). Where the next statement takes the directives at the start
 * of its line, `gapEnd` is the start of those directives.
 */
export function c4SeparatorBeforeComment(
  source: Source,
  offset: number,
  indents: boolean,
  gapEnd?: number,
): "breaks-line" | "takes-space" | undefined {
  const brace = findBraceBeforeEmptyBlocks(source, offset)
  if (brace === undefined) return undefined
  const after = separatorAfterBrace(source, brace)
  if (after !== "breaks-line") return after
  const gapStart = semicolonSegmentEnd(source, brace.range[1])
  if (brace.value === "{" || gapStart === brace.range[1]) return after
  const next = findStructuralToken(source, brace.range[1])
  // The comments stand after the line break that is printed for the character,
  // so none of them takes the line break of the line before it.
  return c4KeptGapEnd(
    source,
    gapStart,
    gapEnd ?? next?.range[0] ?? source.text.length,
    next !== undefined,
    indents,
    true,
  ) === undefined
    ? after
    : undefined
}

/**
 * What the printer does where a U+2028 or U+2029 follows `brace`, the `{` of a
 * boundary or the `}` of a description block with a text, before the first
 * comment after it (docs/c4.md, Comments).
 *
 * - "breaks-line": the character is printed as a line break.
 * - "takes-space": after a `{`, the next unit is an empty description block on a
 *   later line, so the comments stay on the line of the `{` and the character is
 *   printed as a space.
 * - undefined: no such character, so the ordinary comment rules apply.
 */
export function separatorAfterBrace(
  source: Source,
  brace: Token,
): "breaks-line" | "takes-space" | undefined {
  const diagram = source.root.body
  if (diagram.type !== "C4Diagram" || !isStructural(source, brace))
    return undefined
  const opens =
    brace.value === "{" && opensBoundary(source, diagram.body, brace)
  if (!opens && !(brace.value === "}" && endsTextBlock(source, brace.range[1])))
    return undefined
  const head = findEndOfEmptyBlocks(source, brace)
  const end = findStructuralToken(source, head)?.range[0] ?? source.text.length
  const { comments } = source.root
  const first = findFirstIndex(
    comments,
    (comment) => comment.range[0] >= brace.range[1],
  )
  const last = findFirstIndex(comments, (comment) => comment.range[0] >= end)
  if (last === first) return undefined
  for (let position = head; position < comments[first].range[0]; position++) {
    // A character inside a directive is text of the directive.
    if (
      isLineSeparator(source.text[position]) &&
      findTriviaAt(source, position) === undefined
    ) {
      if (opens && isEmptyBlockOnALaterLine(source, head, comments[first]))
        return "takes-space"
      return "breaks-line"
    }
  }
  return undefined
}

/**
 * Where the empty description blocks that follow the `{` of a boundary on its
 * line end, or `brace` ends where none does. They stay with the `{` (see
 * `layoutC4BoundaryHead`), so what follows them is what follows the `{`.
 */
export function findEndOfEmptyBlocks(source: Source, brace: Token): number {
  let next = findStructuralToken(source, brace.range[1])
  let end = brace.range[1]
  while (
    brace.value === "{" &&
    next?.value === "accDescr" &&
    !breaksLineOutsideDirectives(source, end, next.range[0])
  ) {
    const opening = findStructuralToken(source, next.range[1])
    const closing = opening && findStructuralToken(source, opening.range[1])
    if (closing?.value !== "}") break
    end = closing.range[1]
    next = findStructuralToken(source, end)
  }
  return end
}

/**
 * Whether the next unit after `head`, the end of the `{` of a boundary and the
 * empty blocks on its line, is an empty description block, and `comment`,
 * before it, stands on the line of the `{`. A line break before the comment
 * would put the block on a line of its own, which mermaid.js rejects.
 */
function isEmptyBlockOnALaterLine(
  source: Source,
  head: number,
  comment: Comment,
): boolean {
  const keyword = findStructuralToken(source, head)
  const opening = keyword && findStructuralToken(source, keyword.range[1])
  const closing = opening && findStructuralToken(source, opening.range[1])
  return (
    keyword?.value === "accDescr" &&
    closing?.value === "}" &&
    !breaksLineOutsideDirectives(source, head, comment.range[0])
  )
}

/**
 * Whether a line ends between `from` and `to` outside the directives there. A
 * line break inside a directive stays with the directive, so the whitespace
 * beside it is that of a gap on one line (docs/c4.md, Directives).
 */
export function breaksLineOutsideDirectives(
  source: Source,
  from: number,
  to: number,
): boolean {
  let at = from
  for (const item of findTriviaBetween(source, from, to)) {
    if (item.type !== "Directive") continue
    if (source.text.slice(at, item.range[0]).includes("\n")) return true
    at = item.range[1]
  }
  return source.text.slice(at, to).includes("\n")
}

/** Whether `brace` is the `{` of a boundary among the statements, or of one inside them. */
function opensBoundary(
  source: Source,
  statements: readonly C4Statement[],
  brace: { readonly range: Range },
): boolean {
  return statements.some(
    (statement) =>
      statement.type === "C4BoundaryStatement" &&
      statement.range[0] < brace.range[0] &&
      brace.range[1] <= statement.range[1] &&
      (brace.range[0] === c4BoundaryOpening(source, statement).range[0] ||
        opensBoundary(source, statement.body, brace)),
  )
}

/** Where the last of `tokens` before `item` ends, or 0 where none does. */
function findTokenEndBefore(
  tokens: readonly { readonly range: Range }[],
  item: { readonly range: Range },
): number {
  const index = findFirstIndex(
    tokens,
    (token) => token.range[1] > item.range[0],
  )
  return tokens[index - 1]?.range[1] ?? 0
}

/**
 * Whether nothing but whitespace and directives follows on the printed line. A
 * comment after a U+2028 or a U+2029 is printed on a line of its own.
 */
function onlyTriviaFollows(source: Source, offset: number): boolean {
  let position = offset
  let separated = false
  while (position < source.text.length && source.text[position] !== "\n") {
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) position = directive[1]
    else if (isWhitespace(source.text[position])) {
      separated ||= isLineSeparator(source.text[position])
      position++
    } else
      return separated && findTriviaAt(source, position)?.type === "Comment"
  }
  return true
}

/**
 * Keeps the complete gap after a diagram comment, including recovery lines
 * and terminal gaps. Common standalone comment lines use ordinary alignment
 * (diagrams/c4.md, Comments; docs/c4.md, Blank lines and Comments). Before a
 * statement, or the closing brace of a boundary, the gap stops where the
 * indentation of that line starts (see `findIndentationStart`). The gap is the
 * ordinary one where it holds only lines of directives, and where it holds only
 * spaces, tabs, and line breaks at the end of the diagram or after the `}` of a
 * description block with a text. `indents` says whether the block indents its
 * lines: where it does not, a gap with lines of directives stays as written.
 */
export function c4KeptGapEnd(
  source: Source,
  start: number,
  end: number,
  beforeStatement: boolean,
  indents: boolean,
  commentsBroken = false,
): number | undefined {
  const keptEnd = beforeStatement
    ? findIndentationStart(
        start,
        end,
        (offset) =>
          source.text[offset] !== "\n" && isWhitespace(source.text[offset]),
      )
    : end
  const all = source.root.tokens
  let beforeGap = findFirstIndex(all, (token) => token.range[0] >= start) - 1
  while (all[beforeGap]?.type === "Directive") beforeGap--
  if (all[beforeGap]?.value === "}") {
    const brace = findBraceBeforeEmptyBlocks(source, all[beforeGap].range[1])
    if (brace?.value === "{")
      beforeGap = findFirstIndex(
        all,
        (token) => token.range[0] >= brace.range[0],
      )
  }
  const afterBrace =
    beforeGap >= 0 ? separatorAfterBrace(source, all[beforeGap]) : undefined
  if (afterBrace === "breaks-line") return undefined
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
      // Where a level has no width, the block has no indentation to give such
      // a line.
      indents &&
      !following.includes("\u2028") &&
      !following.includes("\u2029") &&
      holdsOnlyDirectiveLines(source, comment.range[1], keptEnd)
    )
      return false
    const line = lineStartOf(source, comment.range[0])
    const tokens = findTokensBetween(source, line, comment.range[0])
    const previous = tokens.findLast((token) => token.type !== "Directive")
    // The printer can ask up to a directive before the statement, so the text
    // is read up to the next unit of the statement itself.
    const statementStart =
      findStructuralToken(source, end)?.range[0] ?? source.text.length
    if (
      [...source.text.slice(comment.range[1], statementStart)].every(
        (character) => " \t\r\n".includes(character),
      ) &&
      (!beforeStatement ||
        (previous !== undefined && endsTextBlock(source, previous.range[1])))
    )
      return false
    const standalone = tokens.every((token) => token.type === "Directive")
    return !standalone || !isCommentLine(source.text, source.root, comment)
  })
  // The closing brace of a boundary is no statement, so no whitespace is needed
  // before it, and none is needed after the `}` of a description block with a
  // text, or after a `{` on a line below its call with no
  // comment between the two (see `isFollowedByCommentOnItsLine` of
  // c4-layout.ts).
  const next = findStructuralToken(source, end)
  const previous = findStructuralTokenEndingBefore(source, start)
  const needsSpaces =
    next !== undefined &&
    source.text[next.range[0]] !== "}" &&
    !(previous !== undefined && endsTextBlock(source, previous.range[1])) &&
    !(beforeGap >= 0 && isBraceOnLaterLine(source, all, beforeGap))
  return takesBreak &&
    !holdsCommentLines(
      source,
      start,
      keptEnd,
      needsSpaces,
      indents,
      commentsBroken,
    )
    ? keptEnd
    : undefined
}

/**
 * Whether the token at `index` is the `{` of a boundary below its call: a line
 * feed follows the token before it, before any comment. mermaid.js removes the
 * directives first.
 */
function isBraceOnLaterLine(
  source: Source,
  tokens: readonly Token[],
  index: number,
): boolean {
  const diagram = source.root.body
  const brace = tokens[index]
  if (
    diagram.type !== "C4Diagram" ||
    brace.value !== "{" ||
    !opensBoundary(source, diagram.body, brace)
  )
    return false
  let before = index - 1
  while (tokens[before].type === "Directive") before--
  let position = tokens[before].range[1]
  while (position < brace.range[0]) {
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) position = directive[1]
    else if (source.text[position] === "\n") return true
    else if (isWhitespace(source.text[position])) position++
    else return false
  }
  return false
}

/**
 * Whether the lines after the line of `start`, up to `keptEnd`, hold a comment
 * line or a line of only `%%` and, beside comments and directives, whitespace
 * alone. mermaid.js removes a comment line whole with its indentation, so it is
 * indented as any comment line (docs/c4.md, Comments). It also removes the
 * lines of whitespace before a comment line with it, so one that follows the
 * last comment before a statement is whitespace that the statement needs, and
 * the lines then do not count (docs/c4.md, Trailing whitespace).
 */
function holdsCommentLines(
  source: Source,
  start: number,
  keptEnd: number,
  needsSpaces: boolean,
  indents: boolean,
  commentsBroken: boolean,
): boolean {
  const lineBreak = source.text.indexOf("\n", start)
  if (lineBreak === -1 || lineBreak >= keptEnd) return false
  let position = lineBreak
  let comments = false
  /** Whether a line holds a comment that mermaid.js does not remove. */
  let unremoved = false
  /** Whether a line of whitespace follows the last comment. */
  let spacesLine = false
  /** Whether the line holds whitespace, a comment, and a directive. */
  let spaced = false
  let commented = false
  let directed = false
  while (position < keptEnd) {
    const trivia = findTriviaAt(source, position)
    if (trivia === undefined) {
      const character = source.text[position]
      if (!isWhitespace(character)) return false
      position++
      if (character === "\n") {
        // The indentation of a directive line is such whitespace too, which
        // the ordinary gap writes only where the block indents its lines.
        spacesLine ||= spaced && !commented && !(indents && directed)
        spaced = false
        commented = false
        directed = false
      } else spaced = true
      continue
    }
    if (trivia.type === "Comment") {
      commented = true
      comments = true
      // mermaid.js removes a comment line with the lines of whitespace before
      // it, and keeps a line of only `%%` and one that starts with `%%{`.
      if (isCommentLine(source.text, source.root, trivia)) spacesLine = false
      else unremoved = true
    } else directed = true
    position = trivia.range[1]
  }
  // The line break of the line of code separates the statements, unless a
  // comment on that line takes it.
  const takesLineBreak =
    !commentsBroken &&
    findTriviaBetween(source, lineStartOf(source, start), lineBreak).some(
      (item) => item.type === "Comment",
    )
  return (
    comments && !(needsSpaces && takesLineBreak && (spacesLine || unremoved))
  )
}

/**
 * Whether the lines from the first line break at or after `start` to the line
 * that `end` stands on, both of which are left out, each hold an indented
 * directive and nothing else but spaces and tabs. mermaid.js can reject a line
 * of a directive without indentation there, so such a line stays as written
 * (docs/compatibility.md, C4 argument units and physical lines).
 */
function holdsOnlyDirectiveLines(
  source: Source,
  start: number,
  end: number,
): boolean {
  // Each directive becomes one mark that no text holds, with the line breaks
  // that it holds.
  const directive = "\u0000"
  let text = ""
  let at = start
  for (const item of findTriviaBetween(source, start, end)) {
    if (item.type !== "Directive") continue
    text += source.text.slice(at, item.range[0]) + directive
    at = item.range[1]
  }
  const lines = (text + source.text.slice(at, end)).split("\n")
  // Before a statement or a closing brace the last line is only its
  // indentation. At the end of the text it can be a line of directives, which
  // is printed with a line break after it.
  const endsBlank = lines.at(-1)?.trim() === ""
  if (!endsBlank && end !== source.text.length) return false
  return lines
    .slice(1, endsBlank ? -1 : lines.length)
    .every(
      (line) =>
        !line.startsWith(directive) &&
        line.includes(directive) &&
        line.replaceAll(directive, "").trim() === "",
    )
}

/** Whether a description block with a text of the diagram ends at `end`. */
function endsTextBlock(source: Source, end: number): boolean {
  const diagram = source.root.body
  return diagram.type === "C4Diagram" && holdsTextBlockEnd(diagram.body, end)
}

/** Whether a description block with a text among the statements, or in a boundary of them, ends at `end`. */
function holdsTextBlockEnd(
  statements: readonly C4Statement[],
  end: number,
): boolean {
  return statements.some((statement) =>
    statement.type === "C4BoundaryStatement"
      ? holdsTextBlockEnd(statement.body, end)
      : statement.type === "C4AccDescrBlockStatement" &&
        statement.value !== null &&
        statement.range[1] === end,
  )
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
