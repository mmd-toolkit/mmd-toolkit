import type { Node, Range } from "@mmd-toolkit/ast"
import { maxOf } from "./collections.ts"
import {
  canIgnoreSemicolon,
  findStartWithTrivia,
  holdsLineRulePart,
  isClosingToken,
  lineEndOf,
  lineStartOf,
  nodesAt,
} from "./kept-lines.ts"
import type { AccDescrBlock } from "./layout.ts"
import {
  putsBracesOnOwnLines,
  spansLinesThatCannotJoin,
  toAsciiLowerCase,
} from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findStructuralToken,
  findTokensBetween,
  findTriviaBetween,
  isHiddenForm,
  isLineSeparator,
  isStructural,
  isWhitespace,
  skipRemoved,
  textRead,
} from "./source.ts"

/**
 * Whether anything but whitespace, comments, and directives follows `end` on
 * its line: another statement, or a `;` that the line rule does not remove.
 */
export function holdsStatementAfter(source: Source, end: number): boolean {
  return findStatementAfter(source, end) !== undefined
}

/**
 * Where the first thing but whitespace, comments, and directives after `end` on
 * its line is, as the offset after the last comment or directive that comes
 * before it (`end` where none does), or undefined where nothing but whitespace,
 * comments, and directives follows (see `holdsStatementAfter`).
 */
export function findStatementAfter(
  source: Source,
  end: number,
): number | undefined {
  const lineEnd = lineEndOf(source, end)
  let position = end
  for (const item of findTriviaBetween(source, end, lineEnd)) {
    if (![...textRead(source, position, item.range[0])].every(isWhitespace))
      return position
    position = Math.max(position, item.range[1])
  }
  return [...textRead(source, position, lineEnd)].every(isWhitespace)
    ? undefined
    : position
}

/**
 * Whether the first line that is printed for an accessibility statement holds
 * `direction` and, after whitespace (line feeds included) and the comment
 * lines and directives that the lexer does not read, one of the directions
 * `TB`, `BT`, `RL`, and `LR`, in any case and not necessarily ending at a word
 * boundary (the direction line of the diagram type, in its specification). The line is judged as the
 * lexer reads it, without the directives and the comment lines. The direction
 * may stand after the line, in the source that follows it.
 * `caseSensitive` follows a lexer that requires the written keyword and values
 * in exactly this case, rather than the default case-insensitive rule.
 */
export function holdsDirection(
  source: Source,
  statement: {
    readonly range: Range
    /**
     * The text of an `accTitle` or `accDescr:` statement, as the lexer reads
     * it; null for an `accDescr { ... }` block, whose first line is read
     * from the source.
     */
    readonly text: string | null
    /**
     * Where the value starts, for a statement with a `text`: the line break
     * before it joins unless a comment or a directive stands in the gap after
     * the `:`.
     */
    readonly valueStart?: number
  },
  options: { readonly caseSensitive?: boolean } = {},
): boolean {
  const caseSensitive = options.caseSensitive === true
  const [start, end] = statement.range
  let view: string
  if (
    statement.text !== null &&
    !spansLinesThatCannotJoin(source, start, end, { ignoresTrivia: true }) &&
    (statement.valueStart === undefined ||
      !spansLinesThatCannotJoin(
        source,
        findValueGapStart(source, start),
        statement.valueStart,
      ))
  ) {
    // The value of the tree is the text that the lexer reads, without the
    // directives inside it. A directive inside the value does not keep the
    // line break before it: the first line is printed with the value.
    const keyword = findStructuralToken(source, start)
    view = `${keyword?.value ?? ""}: ${statement.text}`
  } else {
    view = textRead(source, start, end)
  }
  let headEnd = 0
  while (headEnd < view.length && !isLineEnd(view[headEnd])) headEnd++
  const head = caseSensitive
    ? view.slice(0, headEnd)
    : toAsciiLowerCase(view.slice(0, headEnd))
  const remainder = view.slice(headEnd)
  let from = head.indexOf("direction")
  while (from !== -1) {
    const afterKeyword = from + "direction".length
    let position = afterKeyword
    while (position < head.length && isWhitespace(head[position])) position++
    if (position < head.length) {
      if (
        position > afterKeyword &&
        isDirection(head.slice(position, position + 2), caseSensitive)
      ) {
        return true
      }
    } else if (
      isDirectionAfterHead(
        source,
        remainder,
        end,
        position > afterKeyword,
        caseSensitive,
      )
    ) {
      return true
    }
    from = head.indexOf("direction", from + 1)
  }
  return false
}

/**
 * Where the gap before the value of an `accTitle` or `accDescr:` statement
 * starts: after the `:`, or at the start of the statement where the lexer reads
 * the `:` on a later line, since the first line then ends before the value.
 */
function findValueGapStart(source: Source, start: number): number {
  const keyword = findStructuralToken(source, start)
  const colon =
    keyword === undefined
      ? undefined
      : findStructuralToken(source, keyword.range[1])
  if (colon === undefined) return start
  const beforeColon = textRead(source, start, colon.range[0])
  return beforeColon.includes("\n") || beforeColon.includes("\r")
    ? start
    : colon.range[1]
}

/**
 * Whether the first line that is printed for an accessibility statement holds
 * a direction only because the printer brings the text of a later line to the
 * `:`: the line as written does not hold it (see `holdsDirection`).
 */
export function holdsDirectionOnlyWhenJoined(
  source: Source,
  statement: Parameters<typeof holdsDirection>[1],
  options: Parameters<typeof holdsDirection>[2] = {},
): boolean {
  return (
    holdsDirection(source, statement, options) &&
    !holdsDirection(source, { range: statement.range, text: null }, options)
  )
}

/**
 * Whether a direction follows the first line of an accessibility statement,
 * after whitespace: in the rest of the statement, or, where only whitespace
 * is left of it, in the source after the statement. `separated` says whether
 * whitespace stands between `direction` and the end of the first line.
 */
function isDirectionAfterHead(
  source: Source,
  remainder: string,
  statementEnd: number,
  separated: boolean,
  caseSensitive: boolean,
): boolean {
  let index = 0
  while (index < remainder.length && isWhitespace(remainder[index])) index++
  if (index < remainder.length) {
    return (
      (separated || index > 0) &&
      isDirection(remainder.slice(index, index + 2), caseSensitive)
    )
  }
  const next = skipWhitespaceAndRemoved(source, statementEnd)
  const second = skipRemoved(source, next + 1)
  const hasWhitespace = [...textRead(source, statementEnd, next)].some(
    isWhitespace,
  )
  return (
    (separated || index > 0 || hasWhitespace) &&
    isDirection(
      textRead(source, next, Math.min(second + 1, source.text.length)),
      caseSensitive,
    )
  )
}

/** Whether two characters match the direction values under the selected case rule. */
function isDirection(text: string, caseSensitive: boolean): boolean {
  const candidate = caseSensitive ? text : toAsciiLowerCase(text)
  return ["TB", "BT", "RL", "LR"].some(
    (value) => candidate === (caseSensitive ? value : value.toLowerCase()),
  )
}

/**
 * The offset of the first character from `offset` on that the lexer reads and
 * that is no whitespace (see `skipRemoved`), or the end of the text.
 */
function skipWhitespaceAndRemoved(source: Source, offset: number): number {
  let position = skipRemoved(source, offset)
  while (position < source.text.length && isWhitespace(source.text[position])) {
    position = skipRemoved(source, position + 1)
  }
  return position
}

/**
 * Whether a character ends a line for the run before `direction`: a line feed,
 * a carriage return (the lexer reads a lone `\r` as a line feed), U+2028, or
 * U+2029.
 */
function isLineEnd(character: string): boolean {
  return (
    character === "\n" ||
    character === "\r" ||
    character === "\u2028" ||
    character === "\u2029"
  )
}

/**
 * Whether a line of the statement, from the line it starts on to the line its
 * text ends on, holds a `;` or a `%%`. Such a statement cannot be moved to a
 * line of its own: a `;` is read by the whole line, and a directive is kept on
 * the line of the statement, where mermaid.js removes it and leaves the
 * statement after an indentation. The directives before a `}` or an `end` that
 * starts the line are not on that line where the last of them is closed: they
 * are printed before the closing, whatever whitespace stands between them. The
 * text before the `}` of a description block is not on that line either where
 * the `}` goes to a line of its own (see `putsBracesOnOwnLines`).
 */
export function sharesLinesWithSemicolonOrPercents(
  source: Source,
  statement: { readonly range: Range },
): boolean {
  const lineEnd = source.text.indexOf("\n", statement.range[1])
  const line = lineStartOf(source, statement.range[0])
  let start = findMovedBrace(source, line, statement.range[0]) ?? line
  const first = findStructuralToken(source, start)
  const beforeFirst =
    first === undefined
      ? undefined
      : findTriviaBetween(source, start, first.range[0]).at(-1)
  if (
    first !== undefined &&
    first.range[0] < statement.range[0] &&
    isClosingToken(first) &&
    [...textRead(source, start, first.range[0])].every(isWhitespace) &&
    (beforeFirst?.type !== "Directive" || beforeFirst.closed)
  )
    start = first.range[0]
  const lines = source.text.slice(
    start,
    lineEnd < 0 ? source.text.length : lineEnd,
  )
  return lines.includes(";") || lines.includes("%%")
}

/**
 * The `}` between `start`, the start of a line, and `end` that closes a
 * description block of an earlier line and goes to a line of its own, if there
 * is one.
 */
function findMovedBrace(
  source: Source,
  start: number,
  end: number,
): number | undefined {
  return findTokensBetween(source, start, end).find((token) => {
    if (token.value !== "}") return false
    const block = nodesAt(source, token.range[0]).find(
      (node): node is Extract<Node, AccDescrBlock> =>
        node.type.endsWith("AccDescrBlockStatement") &&
        node.range[1] === token.range[1],
    )
    return (
      block !== undefined &&
      block.range[0] < start &&
      // The lines of the diagram are being found, so they are not asked for.
      putsBracesOnOwnLines(source, { ...block, closed: true }, () => false)
    )
  })?.range[0]
}

/**
 * Whether the description block of the statement at `range` stays as written,
 * with its line breaks and braces: it lies on several lines, a comment or a
 * hidden form before the keyword on its line holds a part that the line rule
 * looks for, and the line that is printed, from there to what goes to a line of
 * its own after the block, holds a `;` that the line rule can ignore. None of
 * these depends on how the text is spaced, so the printed text, which keeps the
 * lines, is judged the same (docs/compatibility.md, A description block on one
 * line).
 */
export function keepsDescriptionBlockAsWritten(
  source: Source,
  [from, end]: Readonly<Range>,
  start: number,
): boolean {
  const closer = findTokensBetween(source, from, end).findLast(
    (token) => isStructural(source, token) && token.value === "}",
  )
  // A block on one line has no lines to join.
  if (closer === undefined || lineEndOf(source, from, true) >= closer.range[1])
    return false
  const marksStart = findStartOfMarks(source, start)
  const marks = [
    ...findTriviaBetween(source, marksStart, from),
    ...findTokensBetween(source, marksStart, from).flatMap((token) =>
      nodesAt(source, token.range[0]).filter(isHiddenForm),
    ),
  ].filter((mark) => mark.type !== "Directive")
  // The line rule reads the last line of a mark over lines with the keyword.
  const lineStart = maxOf([
    marksStart,
    ...marks.map(({ range }) => findStartOfLastLine(source, range)),
  ])
  const lineEnd = lineEndOf(source, closer.range[1])
  // A statement that follows the block goes to a line of its own, with the
  // comments and directives right before it.
  const next = findTokensBetween(source, closer.range[1], lineEnd).find(
    (token) =>
      isStructural(source, token) && !isInHiddenForm(source, token.range[0]),
  )
  const printedEnd =
    next === undefined ? lineEnd : findStartWithTrivia(source, next.range[0])
  return (
    marks.some(
      ({ range }) =>
        range[1] > lineStart &&
        holdsLineRulePart(source, Math.max(range[0], lineStart), range[1]),
    ) && canIgnoreSemicolon(source, lineStart, printedEnd)
  )
}

/**
 * Where the last line of the comment or hidden form at `range` starts. U+2028
 * and U+2029 end a line as a line feed does; a directive inside ends none.
 */
function findStartOfLastLine(
  source: Source,
  [start, end]: Readonly<Range>,
): number {
  let found = start
  for (let at = start; at < end; at = skipRemoved(source, at + 1)) {
    const character = source.text[at]
    if (character === "\n" || isLineSeparator(character)) found = at + 1
  }
  return found
}

/**
 * Where the comments, directives, and hidden forms that stand right before
 * `offset` on its line start, or `offset` where none does.
 */
function findStartOfMarks(source: Source, offset: number): number {
  const line = lineStartOf(source, offset)
  let start = findStartWithTrivia(source, offset)
  for (;;) {
    let end = start
    while (end > line && isWhitespace(source.text[end - 1])) end--
    const form =
      end > line
        ? nodesAt(source, end - 1).find(
            (node) => isHiddenForm(node) && node.range[1] === end,
          )
        : undefined
    if (form === undefined) return start
    start = findStartWithTrivia(source, Math.max(form.range[0], line))
  }
}

/** Whether the character at the offset is part of a hidden form. */
function isInHiddenForm(source: Source, offset: number): boolean {
  return nodesAt(source, offset).some(isHiddenForm)
}
