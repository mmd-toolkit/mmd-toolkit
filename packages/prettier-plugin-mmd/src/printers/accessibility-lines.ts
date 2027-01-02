import type { Node, Range } from "@mmd-toolkit/ast"
import {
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
  findCoveringRange,
  findStructuralToken,
  findTokensBetween,
  findTriviaBetween,
  isWhitespace,
  mergeRanges,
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
 * The description blocks that take the text beside their `{` to the line below
 * it: the start of each, by the start of its line. No other block that goes on
 * over later lines starts on the same line.
 */
export type MovedDescriptions = ReadonlyMap<number, number>

/**
 * The blocks of `blocks` with a direction beside their `{` that is printed on
 * the line below it, since the braces go to lines of their own. In a block that
 * is printed as written, or whose first line is, the direction stays beside the
 * `{`. `printedWith` says what is printed as written, lines and stretches,
 * where all of the given blocks move their text.
 */
export function findMovedDirections(
  source: Source,
  blocks: readonly Omit<AccDescrBlock, "closed">[],
  printedWith: (moved: MovedDescriptions) => {
    readonly verbatim: ReadonlySet<number>
    readonly written: readonly Range[]
  },
): MovedDescriptions {
  const candidates = blocks.filter(
    (block) =>
      // A block that the parser accepts here is closed. The `leavesLine` of an
      // ER `end` after the `}` asks for the kept lines, which are being found.
      putsBracesOnOwnLines(source, { ...block, closed: true }, () => false) &&
      holdsDirection(source, {
        range: [block.range[0], lineEndOf(source, block.range[1])],
        text: null,
      }),
  )
  const moved = new Map(
    candidates.map(({ range: [start] }) => [lineStartOf(source, start), start]),
  )
  if (moved.size === 0) return moved
  const { verbatim, written } = printedWith(moved)
  const stretches = mergeRanges(written)
  const staying = new Set<number>()
  // A block that stays keeps the statements of its first line together, so a
  // block that closes on that line stays with it.
  for (const { range } of candidates.toReversed()) {
    const line = lineStartOf(source, range[0])
    if (
      verbatim.has(line) ||
      findCoveringRange(stretches, range[0]) !== undefined ||
      staying.has(lineStartOf(source, range[1]))
    ) {
      staying.add(line)
      moved.delete(line)
    }
  }
  return moved
}

/**
 * Where the text ends that `holdsDirection` reads for a statement: before the
 * block on its line that takes its text to the line below, and otherwise at the
 * end of the line that the statement ends on.
 */
export function findDirectionTextEnd(
  source: Source,
  { range: [start, end] }: { readonly range: Range },
  moved: MovedDescriptions,
): number {
  const block = moved.get(lineStartOf(source, start))
  return block !== undefined && start <= block ? block : lineEndOf(source, end)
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
