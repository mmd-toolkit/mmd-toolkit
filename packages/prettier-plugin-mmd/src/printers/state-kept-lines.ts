import { appendItems } from "./collections.ts"
import type {
  Range,
  StateClassDefStatement,
  StateStatement,
  StateLiteral,
  StateStyleStatement,
} from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import {
  findPercentDirectionLines,
  findKeptBreaks,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  directionStretchesOf,
  holdsDirectionLine,
  keepsDirectionReading,
  lineEndOf,
  linesHoldKeptSemicolon,
  lineStartOf,
  separatorsDecideLineRule,
  spansKeptBreaks,
} from "./kept-lines.ts"
import {
  layoutCompactEmptyDescriptionBlock,
  toAsciiLowerCase,
  walk,
} from "./layout.ts"
import type { Source } from "./source.ts"
import {
  printsEveryColonSpaced,
  readStyleList,
  styleUnitsCanCompact,
} from "./statement-rules.ts"
import {
  holdsSeparatorsAtEndsOnly,
  holdsSeparatorsBesideColonOnly,
  readsStyleAsDescription,
  type StyleReading,
} from "./style-text.ts"
import {
  findFirstIndex,
  findSeparatorGapAround,
  findStructuralToken,
  findTokenStartingAt,
  findTriviaAt,
  isSeparatorGapBeforeMark,
  isSeparatorGapReadAsSpaces,
  isWhitespace,
  skipRemoved,
  textRead,
} from "./source.ts"

/** The lines that hold a `;`, of each source, found once per source. */
const semicolonLinesBySource = new WeakMap<Source, ReadonlySet<number>>()

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/** The marks of a pseudostate, which the state context looks for. */
const pseudostateMarks = [
  "<<fork>>",
  "<<join>>",
  "<<choice>>",
  "[[fork]]",
  "[[join]]",
  "[[choice]]",
]

/**
 * The lines of a state diagram that hold a `;` (see
 * `findLinesWithOwnSemicolons`), by line start offset. No `;` separates
 * statements in a state diagram: it is a character of an id
 * (diagrams/state.md, The statement context), so every `;` in the diagram
 * is one that the line rule ignores or a character of a token.
 */
export function findStateSemicolonLines(source: Source): ReadonlySet<number> {
  const cached = semicolonLinesBySource.get(source)
  if (cached !== undefined) return cached
  const lines = findLinesWithOwnSemicolons(source)
  semicolonLinesBySource.set(source, lines)
  return lines
}

/**
 * Finds the kept lines of a state diagram, whose statements stay together
 * (docs/state.md, Statements one per line): the lines that hold a `;` (see
 * `findStateSemicolonLines`), and the lines of a statement that the state
 * context reads on from the statement before it (see
 * `findStateContextLines`). The lines that hold U+2028 or U+2029 are
 * printed as written (see `findLineSeparatorLines`).
 */
export function findStateKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const kept = stateKeptLinesWith(
    source,
    findStatePercentDirectionLines(source),
  )
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * The kept lines of a state diagram where the `%%` direction statements of
 * `percentLines` stay on their lines.
 */
function stateKeptLinesWith(
  source: Source,
  percentLines: Iterable<number>,
): KeptLines {
  return {
    joined: new Set([...findStateJoinedLines(source), ...percentLines]),
    verbatim: findStateVerbatimLines(source),
    ownIndentation: findLinesStartingWithSeparator(source),
  }
}

/** The joined lines, without those of the direction statements. */
function findStateJoinedLines(source: Source): ReadonlySet<number> {
  return new Set([
    ...findStateSemicolonLines(source),
    ...findStateContextLines(source, diagramOf(source).body),
  ])
}

/** The lines of a state diagram that are printed as written. */
export function findStateVerbatimLines(source: Source): ReadonlySet<number> {
  return new Set([
    ...findLineSeparatorLines(source),
    ...findLinesEndedBySemicolon(source),
    ...findLinesReadAsCommentsByOlderVersions(source, diagramOf(source).body),
  ])
}

/**
 * `findPercentDirectionLines` of a state diagram. The stretches given are the
 * lines printed as written; the printer leaves the whole of a statement that
 * holds such a line as written. The difference changes no direction: the printer
 * prints no gap as a space where a direction would be read differently (see
 * `separatorGapReadAsSpacesEnd`).
 */
export function findStatePercentDirectionLines(
  source: Source,
  split: ReadonlySet<number> = new Set(),
): ReadonlySet<number> {
  return new Set(
    findPercentDirectionLines(
      source,
      diagramOf(source).body,
      (percentLines) => ({
        rules: { kept: stateKeptLinesWith(source, percentLines) },
        writtenStretches: ({ verbatim }) =>
          [...verbatim].map((line): Range => [line, lineEndOf(source, line)]),
      }),
      split,
    ),
  )
}

/**
 * The lines of the text that hold U+2028 or U+2029, also after the last
 * statement, where the comments that the diagram does not reach lie. In a
 * state diagram, these characters end the text in which the lexer looks for
 * a pseudostate mark, a direction line, and a second word before a `{`, while
 * the printer reads them as whitespace: `state a`, U+2028, and
 * `b <<fork>>` is the state name `a` and the fork `b`, and with a space in
 * place of the U+2028, the fork `a b` (diagrams/state.md, The state
 * context). A line is printed as written where it holds such a character
 * that is not printed as spaces and tabs are (see
 * `separatorGapReadAsSpacesEnd`), and so is a `classDef` line that holds one
 * (docs/state.md, Line separators). A U+2028 or U+2029 before a comment line
 * that nothing but comments, directives, and whitespace follow is left out,
 * and the comment line stands on a line of its own (see
 * `findSeparatorsBeforeLastComments`).
 */
function findLineSeparatorLines(source: Source): ReadonlySet<number> {
  const lines = new Set<number>()
  // The stretches of description blocks whose separators keep no line.
  const descriptionStretches: Range[] = []
  const classDefLines = new Map<number, StateClassDefStatement>()
  const styleLines = new Map<number, StateStyleStatement>()
  // A description with a text is printed as in the other diagram types,
  // whose layout decides what a separator in its block is printed as. Empty
  // descriptions have no text whose reading a separator can change. Keep other
  // separators on the same line protected (docs/state.md, Line separators and
  // Multi-line values).
  walk(source.root.body, (node) => {
    if (node.type === "StateClassDefStatement")
      classDefLines.set(lineStartOf(source, node.range[0]), node)
    if (node.type === "StateStyleStatement") {
      let line = lineStartOf(source, node.range[0])
      while (line < node.range[1]) {
        styleLines.set(line, node)
        line = lineEndOf(source, line) + 1
      }
    }
    if (node.type !== "StateAccDescrBlockStatement" || !node.closed) return
    if (node.value !== null) {
      descriptionStretches.push(node.range)
      return
    }
    const compact = layoutCompactEmptyDescriptionBlock(
      source,
      node.range[0],
      node.range[1],
    )
    const opening = compact?.atoms.at(-2)
    const closing = compact?.atoms.at(-1)
    if (opening !== undefined && closing !== undefined)
      descriptionStretches.push([opening.end, closing.start])
  })
  const leftOut = findSeparatorsBeforeLastComments(source)
  for (let offset = 0; offset < source.text.length; offset++) {
    const character = source.text[offset]
    if (
      (character === "\u2028" || character === "\u2029") &&
      !leftOut.some(([start, end]) => start <= offset && offset < end) &&
      !descriptionStretches.some(
        ([start, end]) => start <= offset && offset < end,
      )
    ) {
      const line = lineStartOf(source, offset)
      const gapEnd = separatorGapReadAsSpacesEnd(
        source,
        line,
        offset,
        styleLines.get(line),
        classDefLines.get(line),
      )
      if (gapEnd === undefined) lines.add(line)
      else offset = gapEnd
    }
  }
  return lines
}

/**
 * The ranges, from the last character of a line to the end of its comment, of
 * the comment lines that a U+2028 or U+2029 starts and that nothing that the
 * lexer reads follows. Such a comment line joins no lines: mermaid.js removes
 * it with what follows, so it goes to a line of its own and the separators
 * before it are left out (docs/compatibility.md, A comment line after U+2028
 * or U+2029).
 */
function findSeparatorsBeforeLastComments(source: Source): readonly Range[] {
  return source.joiningRegions
    .filter((region) => !region.hasTextAfter)
    .map((region) => {
      let start = region.start
      while (start > 0 && isWhitespace(source.text[start - 1])) start--
      // A U+2028 or U+2029 inside the comment is a character of it, since
      // mermaid.js reads the line as one comment line.
      return [start, region.comment.range[1]]
    })
}

/**
 * Where the gap of the U+2028 or U+2029 at `offset` ends, when the gap is
 * printed as spaces and tabs are, and no text of the line can read the
 * character differently. The line rule does not read the line segment by segment
 * (`separatorsDecideLineRule`), and the gap
 *
 * - stands beside the `:` of a style, in a `style` statement
 *   (`holdsSeparatorsBesideColonOnly`), or before a `,` between two styles
 *   (`standsBeforeStyleComma`), outside a text, with no direction line that can
 *   start after it; or
 * - stands before a mark (`isSeparatorGapBeforeMark`), with no direction line
 *   that can start after it (`holdsDirectionLine`). A character inside a text
 *   that stands so stays with the text, and the other gaps of its line are
 *   printed as spaces and tabs are; or
 * - ends its line, outside a text, with no `%` as the next character, which
 *   could start a comment line that joins the lines; or
 * - stands before a word, outside a text, with no direction line on the line,
 *   and, in a `style` statement, not where 10.9.8 draws what follows it.
 *
 * Before a mark or a word, no text may end at the separator for the lexer
 * (`readsAcrossGap`).
 *
 * On the line of a `classDef` statement, only a gap beside a `,` between two of
 * its styles is printed so, since mermaid.js takes the whitespace at the ends of
 * each style away and draws the other places differently.
 *
 * See docs/state.md, Line separators.
 */
function separatorGapReadAsSpacesEnd(
  source: Source,
  line: number,
  offset: number,
  style: StateStyleStatement | undefined,
  classDef: StateClassDefStatement | undefined,
): number | undefined {
  const { start, end } = findSeparatorGapAround(
    source,
    offset,
    offset + 1,
    line,
  )
  if (separatorsDecideLineRule(source, end)) return undefined
  const next = source.text.charAt(end)
  const before = source.text.slice(line, start).trim()
  if (classDef !== undefined) {
    const comma = source.text.charAt(end) === "," ? end : start - 1
    return source.text.charAt(comma) === "," &&
      standsBeforeStyleComma(source, classDef, comma) &&
      !holdsDirectionLine(source, end) &&
      !readsAcrossGap(source, before, end)
      ? end
      : undefined
  }
  const value = style?.styles.find(
    (item) =>
      item !== null && item.range[0] <= offset && offset < item.range[1],
  )
  if (value) {
    return holdsSeparatorsBesideColonOnly(source, value.range) &&
      !holdsDirectionLine(source, end) &&
      !readsAcrossGap(source, before, end)
      ? offset
      : undefined
  }
  if (next === "," && style !== undefined) {
    return !standsInText(source, offset) &&
      standsBeforeStyleComma(source, style, end) &&
      !holdsDirectionLine(source, end) &&
      !readsAcrossGap(source, before, end)
      ? end
      : undefined
  }
  if (isSeparatorGapBeforeMark(source, start, end)) {
    return (holdsDirectionLine(source, end) &&
      !keepsDirectionReading(source, start, end)) ||
      readsAcrossGap(source, before, end)
      ? undefined
      : end
  }
  if (standsInText(source, offset)) return undefined
  if (next === "" || next === "\n") {
    return source.text.slice(end).trimStart().startsWith("%") ? undefined : end
  }
  // mermaid.js 10.9.8 draws a `style` whose styles after the first hold no
  // `:` as a state with a description (see `readsStyleAsDescription`), so what
  // stands after the first `:` of such a line is drawn.
  if (
    style !== undefined &&
    before.includes(":") &&
    !source.text.slice(end, lineEndOf(source, end)).includes(":")
  )
    return undefined
  return isSeparatorGapReadAsSpaces(source, start, end) &&
    directionStretchesOf(source, end).length === 0 &&
    !readsAcrossGap(source, before, end)
    ? end
    : undefined
}

/**
 * Whether the printer spaces the `,` between the `styles` of `statement`. A
 * comment or a directive on a line of its own before the styles leaves them to
 * be printed, as in `layoutStateStatement`. mermaid.js 10.9.8 draws the `,` of a
 * `style` that it reads as a description as characters of the text, so a space
 * after one changes the drawing there.
 */
export function printsStyleCommas(
  source: Source,
  statement: StateClassDefStatement | StateStyleStatement,
  styles: readonly StateLiteral[],
): boolean {
  const [start, end] = statement.range
  const isStyle = statement.type === "StateStyleStatement"
  const keptBreaks = findKeptBreaks(
    source,
    start,
    end,
    printsEveryColonSpaced(source, start, end, styles),
  )
  return (
    styleUnitsCanCompact(
      source,
      start,
      end,
      styles,
      spansKeptBreaks(source, keptBreaks, start, end) &&
        !linesHoldKeptSemicolon(source, start, end),
      isStyle ? holdsSeparatorsBesideColonOnly : holdsSeparatorsAtEndsOnly,
    ) && !(isStyle && readsStyleAsDescription(source, styles))
  )
}

/** The styles of a statement whose commas the printer spaces, and their readings. */
interface PrintedStyles {
  readonly styles: readonly StateLiteral[]
  readonly readings: readonly StyleReading[]
}

// Read once for each statement: a line can hold many separators, and both
// readings walk the whole statement.
const printedStylesByStatement = new WeakMap<
  StateClassDefStatement | StateStyleStatement,
  PrintedStyles
>()

/** Reads the styles of a statement, none where its commas stay as written. */
function readPrintedStyles(
  source: Source,
  statement: StateClassDefStatement | StateStyleStatement,
): PrintedStyles {
  const known = printedStylesByStatement.get(statement)
  if (known !== undefined) return known
  const styles = statement.styles.filter((item) => item !== null)
  const printed =
    styles.length === statement.styles.length &&
    styles.length > 0 &&
    printsStyleCommas(source, statement, styles)
      ? {
          styles,
          readings: readStyleList(source, statement.type, styles),
        }
      : { styles: [], readings: [] }
  printedStylesByStatement.set(statement, printed)
  return printed
}

/**
 * Whether the `,` at `comma` stands between two styles of a `classDef` or a
 * `style` statement where the printer removes the whitespace before it: every
 * style is there, the line holds two `:` at least (see
 * `readsStyleAsDescription`), and no string, comment, `url(`, or parentheses
 * kept for an attribute hold the `,`.
 */
export function standsBeforeStyleComma(
  source: Source,
  style: StateClassDefStatement | StateStyleStatement,
  comma: number,
): boolean {
  const { styles, readings } = readPrintedStyles(source, style)
  const next = findFirstIndex(styles, (item) => item.range[0] > comma)
  const previous = styles[next - 1]
  if (
    previous === undefined ||
    findStructuralToken(source, previous.range[1])?.range[0] !== comma
  ) {
    return false
  }
  const reading = readings[next]
  return (
    reading !== undefined &&
    !reading.startsInString &&
    !reading.startsInKeptRegion
  )
}

/** Whether a token, a comment, or a directive holds the character at `offset`. */
function standsInText(source: Source, offset: number): boolean {
  const { tokens } = source.root
  const token = tokens[findFirstIndex(tokens, (item) => item.range[1] > offset)]
  return (
    (token !== undefined && token.range[0] <= offset) ||
    findTriviaAt(source, offset) !== undefined
  )
}

/**
 * Whether a text that the state context looks for ends at the separator of
 * the gap that ends at `end`, so that a space there would let it go on: a
 * pseudostate mark after the gap, or a `{` after it where two names or more
 * stand before it on the line. `before` is the text of the line before the
 * gap; where it is empty, nothing stands to be read with the mark.
 */
function readsAcrossGap(source: Source, before: string, end: number): boolean {
  if (before === "") return false
  const rest = source.text.slice(end, lineEndOf(source, end))
  // A line can hold many separators, so the rest of it is put in lower case
  // only where a mark can stand in it.
  const lowered =
    rest.includes("<<") || rest.includes("[[") ? toAsciiLowerCase(rest) : ""
  return (
    pseudostateMarks.some((mark) => lowered.includes(mark)) ||
    (rest.includes("{") && countNames(before) >= 2)
  )
}

/** The number of words of `text`, a `state` keyword that starts it left out. */
function countNames(text: string): number {
  let count = 0
  let start = 0
  for (let offset = 0; offset <= text.length; offset++) {
    if (offset < text.length && !isWhitespace(text[offset])) continue
    const word = text.slice(start, offset)
    start = offset + 1
    if (word === "" || (count === 0 && toAsciiLowerCase(word) === "state"))
      continue
    count++
  }
  return count
}

/**
 * The lines of the diagram that hold U+2028 or U+2029 in the whitespace
 * before their first statement. That whitespace is part of what the lexer
 * reads, so the line keeps it as written, and not the indentation that a
 * printed line gets: with the separator dropped, a second formatting would
 * read the line as any other (docs/state.md, Line separators).
 */
function findLinesStartingWithSeparator(source: Source): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const line of findLineSeparatorLines(source)) {
    let offset = line
    while (offset < source.text.length) {
      offset = skipRemoved(source, offset)
      if (offset >= source.text.length || !isWhitespace(source.text[offset]))
        break
      if (source.text[offset] === "\n") break
      if (
        source.text[offset] === "\u2028" ||
        source.text[offset] === "\u2029"
      ) {
        lines.add(line)
        break
      }
      offset++
    }
  }
  return lines
}

/**
 * The lines on which a version that counts reads the text after a statement
 * as a comment or as a part of it, which the formatter prints as written
 * (docs/state.md, Statements one per line):
 *
 * - A statement of the top level that starts with a `%` word, with another
 *   statement after it on its line that does not start with a `%` word (see
 *   `startsWithPercentWord`): the oldest versions that count read the `%`
 *   where a token starts as the start of a comment, and the comment runs to
 *   the end of the line. A statement after it that starts with a `%` word is
 *   a comment on a line of its own as well.
 * - A `click` statement that holds a `:`, with another statement after it on
 *   its line: the oldest version that counts has no `click` statement, and
 *   reads the `:` as the start of a description that runs on over the
 *   statements after it (see `holdsColon`). The directives are left out,
 *   since mermaid.js removes them before it reads the text.
 */
function findLinesReadAsCommentsByOlderVersions(
  source: Source,
  statements: readonly StateStatement[],
  topLevel = true,
): number[] {
  const lines: number[] = []
  for (const [index, statement] of statements.entries()) {
    const line = lineStartOf(source, statement.range[0])
    const later: StateStatement[] = []
    for (
      let next = index + 1;
      next < statements.length &&
      lineStartOf(source, statements[next].range[0]) === line;
      next++
    ) {
      later.push(statements[next])
    }
    if (
      topLevel &&
      later.some((next) => !startsWithPercentWord(source, next)) &&
      startsWithPercentWord(source, statement)
    ) {
      lines.push(line)
    }
    if (
      later.length > 0 &&
      statement.type === "StateClickStatement" &&
      holdsColon(source, statement.range)
    ) {
      lines.push(line)
    }
    if (
      (statement.type === "StateCompositeStatement" ||
        statement.type === "StateAliasDefinitionStatement") &&
      statement.body !== null
    ) {
      appendItems(
        lines,
        findLinesReadAsCommentsByOlderVersions(source, statement.body, false),
      )
    }
  }
  return lines
}

/**
 * Whether a state or a transition starts with a word that starts with `%` but
 * is no `%%` comment: `%`, `%a`, `% --> b`. The words after the `state`
 * keyword and the words in braces are read in other contexts of the lexer of
 * the oldest versions that count, which do not read the `%` as a comment.
 */
function startsWithPercentWord(
  source: Source,
  statement: StateStatement,
): boolean {
  if (
    statement.type !== "StateDefinitionStatement" &&
    statement.type !== "StateTransitionStatement"
  )
    return false
  const first = findTokenStartingAt(source, statement.range[0])
  return (
    first?.type === "Identifier" &&
    first.value.startsWith("%") &&
    !first.value.startsWith("%%")
  )
}

/** Whether the text of a range, without its directives, holds a `:`. */
function holdsColon(source: Source, range: Range): boolean {
  return textRead(source, range[0], range[1]).includes(":")
}

/** The body of the state diagram of a source. */
function diagramOf(
  source: Source,
): Extract<Source["root"]["body"], { type: "StateDiagram" }> {
  const { body } = source.root
  if (body.type !== "StateDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-state")
  }
  return body
}

/**
 * The lines on which a statement starts that the state context reads on
 * from the statement before it, without a `state` keyword of its own: the
 * second name of `state a b`, the `""` of `state x ""`, and the names and
 * `""` after them. A line break leaves the state context, so on a line of
 * its own such a statement would be read in the statement context:
 * `state a` followed by a line `b` adds the state b, which `state a b`
 * does not (diagrams/state.md, The state context).
 */
function findStateContextLines(
  source: Source,
  statements: readonly StateStatement[],
): number[] {
  const lines: number[] = []
  for (const statement of statements) {
    if (
      (statement.type === "StateCompositeStatement" ||
        statement.type === "StateAliasDefinitionStatement") &&
      statement.body !== null
    ) {
      appendItems(lines, findStateContextLines(source, statement.body))
    }
    if (isReadOnInStateContext(source, statement)) {
      lines.push(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}

/**
 * Whether a statement comes from the state context without a `state`
 * keyword of its own (see `findStateContextLines`).
 */
function isReadOnInStateContext(
  source: Source,
  statement: StateStatement,
): boolean {
  switch (statement.type) {
    case "StateCompositeStatement":
    case "StateAliasDefinitionStatement":
    case "StatePseudostateDefinitionStatement":
    case "StateIgnoredStatement": {
      const first = findStructuralToken(source, statement.range[0])
      return !(
        first?.type === "Keyword" && first.value.toLowerCase() === "state"
      )
    }
    default:
      return false
  }
}
