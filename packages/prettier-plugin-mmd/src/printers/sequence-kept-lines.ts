import { appendItems } from "./collections.ts"
import type { Range, SequenceStatement } from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesWithOwnSemicolons,
  findLinesEndedBySemicolon,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findCoveringRange,
  findFirstIndex,
  findTokensBetween,
  isWhitespace,
  readOffset,
  textRead,
} from "./source.ts"
import { toAsciiLowerCase } from "./layout.ts"
import type { SequenceSimpleStatement } from "./sequence-statements.ts"
import { classifySequenceStatement } from "./sequence-statements.ts"
import { readsItsColonWhitespace } from "./sequence-layout.ts"

/**
 * The statements that are printed on their line after a character that
 * mermaid.js ignores, with the text between the two as written: a message, and
 * the ignored characters before it on the line. Some versions that count read
 * `(`, `)`, `/`, `\`, or `<` and what follows it up to an arrow as the name of
 * a participant, so a line break after the character would leave them a line
 * that they reject. They reject `>` anywhere in a name. What else they read as
 * a message after such a character is found by `findReadAsMessages`
 * (docs/sequence.md, Statements one per line).
 */
export function findStatementsAfterIgnoredCharacters(
  source: Source,
  statements: readonly SequenceStatement[],
): ReadonlySet<SequenceStatement> {
  const found = new Set<SequenceStatement>()
  // From the last statement, so that a run of ignored characters asks about
  // the statement after it first.
  for (let index = statements.length - 1; index > 0; index--) {
    const statement = statements[index]
    const before = statements[index - 1]
    if (
      before.type === "SequenceIgnoredStatement" &&
      before.value !== ">" &&
      standsOnOneLine(source, before.range[1], statement.range[0]) &&
      (statement.type === "SequenceIgnoredStatement"
        ? found.has(statements[index + 1])
        : statement.type === "SequenceMessageStatement")
    ) {
      found.add(statement)
    }
  }
  return found
}

/**
 * Whether the gap from `start` to `end` between two statements is part of one
 * line and holds no `;` of its own, which ends the name as those versions read
 * it. A `;` of a directive is part of its token.
 */
function standsOnOneLine(source: Source, start: number, end: number): boolean {
  return (
    lineStartOf(source, start) === lineStartOf(source, end) &&
    findTokensBetween(source, start, end).every(
      (token) => source.text.slice(...token.range) !== ";",
    )
  )
}

/** The arrows that hold no `>`, and then all that every version reads. */
const halfArrows = ["--x", "-x", "--)", "-)"]
const arrows = ["-->>", "->>", "-->", "->", ...halfArrows]

/** The one of `candidates` that stands at `offset`, in either letter case. */
function findArrowAt(
  text: string,
  offset: number,
  candidates: readonly string[],
): string | undefined {
  return candidates.find(
    (arrow) =>
      toAsciiLowerCase(text.slice(offset, offset + arrow.length)) === arrow,
  )
}

/** Whether a name ends at `offset`, whatever stands before it. */
function endsName(text: string, offset: number): boolean {
  return offset === text.length || ",+>:;\n".includes(text[offset])
}

/**
 * Where the name of a participant that starts at `start` ends, as some versions
 * that count read it: before a `,`, `+`, `>`, `:`, `;`, or line break, and
 * before a `-` that starts an arrow or that none of the name follows. `text` is
 * the diagram without its directives.
 */
function findNameEnd(text: string, start: number): number {
  let end = start
  while (!endsName(text, end)) {
    let afterHyphens = end
    while (text[afterHyphens] === "-") afterHyphens++
    if (
      afterHyphens > end &&
      (end === start ||
        endsName(text, afterHyphens) ||
        findArrowAt(text, end, halfArrows) !== undefined)
    )
      break
    end = Math.max(afterHyphens, end + 1)
  }
  return end
}

/** The first offset from `start` on that holds no whitespace of its line. */
function skipWhitespaceOnLine(text: string, start: number): number {
  let end = start
  while (end < text.length && text[end] !== "\n" && isWhitespace(text[end]))
    end++
  return end
}

/**
 * Whether the versions of `findNameEnd` read what stands at `nameEnd`, where a
 * name ends, as the rest of a message: an arrow, an activation mark or none,
 * another name, and `:`.
 */
function isRestOfMessage(text: string, nameEnd: number): boolean {
  const arrow = findArrowAt(text, nameEnd, arrows)
  if (arrow === undefined) return false
  let start = skipWhitespaceOnLine(text, nameEnd + arrow.length)
  // A `-x` or a `-)` there is an arrow, and no activation mark.
  if (
    text[start] === "+" ||
    (text[start] === "-" && findArrowAt(text, start, halfArrows) === undefined)
  )
    start = skipWhitespaceOnLine(text, start + 1)
  const end = findNameEnd(text, start)
  return end > start && text[end] === ":"
}

/**
 * The next `;` from `offset` on that is a token of its own, or the end of the
 * line: the names of a message and its `:` stand before it, so that a line of
 * many `;` is not read to its end for each of them.
 */
function nextSemicolonOrLineEnd(source: Source, offset: number): number {
  const end = lineEndOf(source, offset)
  const { tokens } = source.root
  const first = findFirstIndex(tokens, (token) => token.range[0] >= offset)
  for (let index = first; index < tokens.length; index++) {
    const { range, value } = tokens[index]
    if (range[0] >= end) break
    if (value === ";") return range[0]
  }
  return end
}

/** A part of one line that some versions that count read as one message. */
interface MessagePart {
  readonly start: number
  /** Where its arrow stands in the text that the lexer reads. */
  readonly arrow: number
  readonly end: number
}

/**
 * The line on which `statement`, a description block that goes on after `end`,
 * ends, up to the `;` after the block, where some versions that count read it
 * as a message too. They end a statement at a `;` of the text of the block as
 * well, so the name starts after the last of them. `text` is the diagram as the
 * lexer reads it.
 */
function findPartAfterBlock(
  source: Source,
  text: string,
  statement: SequenceSimpleStatement,
  end: number,
): MessagePart | undefined {
  const blockEnd = statement.range[1]
  if (blockEnd <= end) return undefined
  const start = lineStartOf(source, blockEnd - 1)
  const line = readOffset(source, start)
  const beforeEnd = text.slice(line, readOffset(source, blockEnd))
  const arrow = findNameEnd(
    text,
    skipWhitespaceOnLine(text, line + beforeEnd.lastIndexOf(";") + 1),
  )
  return isRestOfMessage(text, arrow)
    ? { start, arrow, end: nextSemicolonOrLineEnd(source, blockEnd) }
    : undefined
}

/** The last of `statements` from `index` on that starts before `end`. */
function findLastStartingBefore(
  statements: readonly SequenceSimpleStatement[],
  index: number,
  end: number,
): number {
  let last = index
  while (last + 1 < statements.length && statements[last + 1].range[0] < end)
    last++
  return last
}

/**
 * Where the text of `part` that is printed as written ends: before `last`, the
 * last statement in it, where it is a message whose arrow is the one that those
 * versions read. A message that stands after their arrow is part of a name or
 * of the text that they draw.
 */
function findWrittenEnd(
  source: Source,
  last: SequenceSimpleStatement,
  part: MessagePart,
): number {
  const [start] = last.range
  return last.type === "SequenceMessageStatement" &&
    readOffset(source, start) < part.arrow
    ? start
    : part.end
}

/** What some versions that count read as messages, and mermaid.js does not. */
interface ReadAsMessages {
  /**
   * From the character that mermaid.js ignores to the next `;` or the end of
   * the line, in source order. Where a description block in one of them goes on
   * over later lines, its last line to there is another. A message that is
   * formatted is not in them.
   */
  readonly ranges: readonly Range[]
  /** The ends of the gaps in them, which are printed as written. */
  readonly gapEnds: ReadonlySet<number>
}

/**
 * Where a character that mermaid.js ignores starts what some versions that
 * count read as a message, and no message of the same block follows it there,
 * but such as a title, a section, a description block, or an `end`. The printer
 * would break the line before what follows, or print it in a form of its own,
 * which the name or the text of the message of those versions holds. So it is
 * printed as written (docs/sequence.md, Statements one per line; see
 * `findWrittenEnd` for a message of the tree at its end).
 */
function findReadAsMessages(
  source: Source,
  statements: readonly SequenceStatement[],
): ReadAsMessages {
  const ranges: Range[] = []
  const gapEnds = new Set<number>()
  const simple = findSimpleStatements(statements)
  const text = textRead(source, 0, source.text.length)
  // Every name that starts before `nameEnd` ends there, so what follows it is
  // read once for all of them.
  let nameEnd = 0
  let isMessage = false
  for (let index = 0; index < simple.length; index++) {
    if (simple[index].type !== "SequenceIgnoredStatement") continue
    const [start] = simple[index].range
    // To the last character of the run on this line.
    while (
      simple[index + 1]?.type === "SequenceIgnoredStatement" &&
      standsOnOneLine(
        source,
        simple[index].range[1],
        simple[index + 1].range[0],
      )
    )
      index++
    const nameStart = readOffset(source, start)
    if (nameStart >= nameEnd) {
      nameEnd = findNameEnd(text, nameStart)
      isMessage = isRestOfMessage(text, nameEnd)
    }
    if (!isMessage) continue
    const firstEnd = nextSemicolonOrLineEnd(source, simple[index].range[1])
    const next = simple.at(index + 1)
    const joinsMessage =
      next?.type === "SequenceMessageStatement" &&
      next.range[0] < firstEnd &&
      findTokensBetween(source, start, next.range[0]).every(
        ({ type }) => type !== "Keyword",
      )
    if (joinsMessage) continue
    let part = { start, arrow: nameEnd, end: firstEnd }
    for (;;) {
      index = findLastStartingBefore(simple, index, part.end)
      const writtenEnd = findWrittenEnd(source, simple[index], part)
      ranges.push([part.start, writtenEnd])
      for (const { range } of findTokensBetween(source, part.start, part.end))
        if (range[0] > part.start && range[0] <= writtenEnd)
          gapEnds.add(range[0])
      const lastPart = findPartAfterBlock(source, text, simple[index], part.end)
      if (lastPart === undefined) break
      part = lastPart
    }
  }
  return { ranges, gapEnds }
}

const readAsMessagesBySource = new WeakMap<Source, ReadAsMessages>()

/** What `findReadAsMessages` gives, found once per source. */
function readAsMessagesOf(source: Source): ReadAsMessages {
  let found = readAsMessagesBySource.get(source)
  if (found === undefined) {
    const { body } = source.root
    found = findReadAsMessages(
      source,
      body.type === "SequenceDiagram" ? body.body : [],
    )
    readAsMessagesBySource.set(source, found)
  }
  return found
}

/**
 * Where the part that is printed as written ends, of what some versions read as
 * a message, where `offset` is in one (see `findReadAsMessages`).
 */
export function findEndReadInMessage(
  source: Source,
  offset: number,
): number | undefined {
  return findCoveringRange(readAsMessagesOf(source).ranges, offset)?.[1]
}

/** Whether what starts at `offset` is in such a part. */
export function isReadInMessage(source: Source, offset: number): boolean {
  return findEndReadInMessage(source, offset) !== undefined
}

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/** The ends that `printedEndAfterSemicolons` gives, by the end of the statement, found with the kept lines. */
const extendedEndsBySource = new WeakMap<Source, ReadonlyMap<number, number>>()

/**
 * Finds the kept lines of a sequence diagram: the lines that hold a `;`
 * other than one that separates statements (see
 * `findLinesWithOwnSemicolons`), and the lines of a statement that ends
 * with a unit that reads no whitespace, which a directive and a `;` follow
 * (see `findStatementsThatEndWithUnitsThatReadNoWhitespace`). The lines that hold a
 * `;` that the line rule ignores and a U+2028 or U+2029 after it are printed
 * as written (see `findLinesEndedBySemicolon`), over the `;` that follow on
 * the lines after it (see `printedEndAfterSemicolons`), and so are the lines
 * of a statement with an empty text whose `:` is followed by whitespace in one
 * of the cases that keep it (see `readsItsColonWhitespace`). The lines of what
 * some versions that count read as messages keep their statements too (see
 * `findReadAsMessages`).
 */
export function findSequenceKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const { root } = source
  if (root.body.type !== "SequenceDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-sequence")
  }
  const statementsOfUnits = findStatementsThatEndWithUnitsThatReadNoWhitespace(
    root.body.body,
  )
  const linesAfterUnits = statementsOfUnits
    .filter((statement) =>
      isFollowedByDirectiveAndSemicolon(source, statement.range[1]),
    )
    .map((statement) => lineStartOf(source, statement.range[1]))
  const readAsMessages = readAsMessagesOf(source)
  const verbatimLines = new Set([
    ...findLinesEndedBySemicolon(source),
    ...findSimpleStatements(root.body.body)
      .filter((statement) => readsItsColonWhitespace(source, statement))
      .map((statement) => lineStartOf(source, statement.range[1])),
    ...linesAfterUnits.filter((line) =>
      holdsLineSeparator(source.text.slice(line, lineEndOf(source, line))),
    ),
  ])
  const extendedEnds = new Map<number, number>()
  const linesOfExtendedEnds = new Set<number>()
  for (const statement of statementsOfUnits) {
    const line = lineStartOf(source, statement.range[1])
    const end = findEndOfSemicolonsAfter(source, statement.range[1])
    if (verbatimLines.has(line)) {
      if (end > lineEndOf(source, line)) {
        extendedEnds.set(statement.range[1], end)
        verbatimLines.add(lineStartOf(source, end - 1))
        linesOfExtendedEnds.add(lineStartOf(source, end - 1))
      }
    } else if (isFollowedByDirectiveAndSemicolon(source, statement.range[1])) {
      extendedEnds.set(statement.range[1], end)
    }
  }
  const kept: KeptLines = {
    joined: new Set([
      ...findLinesWithOwnSemicolons(source),
      ...readAsMessages.ranges.map(([start]) => lineStartOf(source, start)),
      ...linesOfExtendedEnds,
      ...linesAfterUnits.filter((line) => verbatimLines.has(line)),
    ]),
    verbatim: verbatimLines,
    ownIndentation: new Set(),
    protectedGaps: readAsMessages.gapEnds,
  }
  keptLinesBySource.set(source, kept)
  extendedEndsBySource.set(source, extendedEnds)
  return kept
}

/**
 * Where a statement that ends a line with whitespace and a U+2028 or U+2029
 * is printed to: over the `;` that follow it, which may stand on the lines
 * after it. The unit that ends it reads no whitespace, so the whitespace at
 * the end of its line hides the line break, and the `;` that follows ends
 * the statement: dropping it would leave a statement that needs a `newline`
 * (see `findStatementsThatEndWithUnitsThatReadNoWhitespace`). Undefined when the
 * statement is not one.
 */
export function printedEndAfterSemicolons(
  source: Source,
  statement: SequenceStatement,
): number | undefined {
  if (!extendedEndsBySource.has(source)) findSequenceKeptLines(source)
  return extendedEndsBySource.get(source)?.get(statement.range[1])
}

/**
 * The end of the `;` that follow `offset` in the tokens, with directives
 * between them, or `offset` when none does.
 */
function findEndOfSemicolonsAfter(source: Source, offset: number): number {
  let end = offset
  const { tokens } = source.root
  const first = findFirstIndex(tokens, (token) => token.range[0] >= offset)
  for (let index = first; index < tokens.length; index++) {
    const token = tokens[index]
    if (token.type === "Directive") continue
    if (token.value !== ";") break
    end = token.range[1]
  }
  return end
}

/**
 * Whether a text holds a U+2028 or U+2029. On a line of a unit that reads no
 * whitespace, with a directive and a `;` after it, the character is no
 * whitespace to the `}` that ends the unit, so the line is printed as written
 * (a space in its place would end the line with whitespace).
 */
function holdsLineSeparator(text: string): boolean {
  return text.includes("\u2028") || text.includes("\u2029")
}

/**
 * The statements whose last unit does not read the whitespace after it: the
 * data block of a `participant` or an `actor`, and `autonumber`
 * (diagrams/sequence.md, Empty description blocks before a separator). The
 * last unit of most of the others reads the whitespace with it, a text, an
 * id, or a description after `as`. mermaid.js removes a directive, and
 * whitespace at the end of the line then hides the line break from the
 * statement, which needs one (diagrams/sequence.md, The statement context,
 * rule 2): a statement that needs a `newline` unit is rejected when its line
 * ends with whitespace. `autonumber`, a space, a directive, and `;` are
 * accepted, while the same without the `;` is rejected, and dropping the `;`
 * would make the printed text rejected. So the line of such a statement that
 * a `;` follows after a directive keeps the `;`, and so does one that ends
 * with whitespace and a U+2028 or U+2029 (see `findSequenceKeptLines`).
 */
function findStatementsThatEndWithUnitsThatReadNoWhitespace(
  statements: readonly SequenceStatement[],
): SequenceSimpleStatement[] {
  return findSimpleStatements(statements).filter(
    endsWithUnitThatReadsNoWhitespace,
  )
}

/** The statements that hold no statements, at any depth, in source order. */
function findSimpleStatements(
  statements: readonly SequenceStatement[],
): SequenceSimpleStatement[] {
  const found: SequenceSimpleStatement[] = []
  for (const statement of statements) {
    const classified = classifySequenceStatement(statement)
    if (classified.kind === "body") {
      appendItems(found, findSimpleStatements(classified.statement.body))
    } else if (classified.kind === "sections") {
      for (const section of classified.statement.sections) {
        appendItems(found, findSimpleStatements(section.body))
      }
    } else found.push(classified.statement)
  }
  return found
}

/**
 * Whether the last unit of a statement does not read the whitespace after
 * it: an `autonumber`, and a `participant` or an `actor` with a data block
 * (see `findStatementsThatEndWithUnitsThatReadNoWhitespace`).
 */
function endsWithUnitThatReadsNoWhitespace(
  statement: SequenceSimpleStatement,
): boolean {
  return (
    statement.type === "SequenceAutonumberStatement" ||
    (statement.type === "SequenceParticipantStatement" &&
      statement.data !== null &&
      statement.alias === null)
  )
}

/**
 * Whether one or more directives, and then a `;` that more than directives
 * follows, come right after `offset` in the tokens. Where nothing but
 * directives and comments follows the `;` to the end of the text, the
 * statement is read the same without it (docs/sequence.md, Statements one per
 * line).
 */
function isFollowedByDirectiveAndSemicolon(
  source: Source,
  offset: number,
): boolean {
  const { tokens } = source.root
  const first = findFirstIndex(tokens, (token) => token.range[0] >= offset)
  let after = first
  while (tokens[after]?.type === "Directive") after++
  return (
    after > first &&
    tokens[after]?.value === ";" &&
    tokens.slice(after + 1).some((token) => token.type !== "Directive")
  )
}
