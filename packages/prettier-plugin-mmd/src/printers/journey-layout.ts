import type {
  JourneyAccDescrBlockStatement,
  JourneyStatement,
  JourneyTitleStatement,
  JourneyTaskStatement,
  Node,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  collectAtoms,
  collectValueNodes,
  editsBesides,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutDescriptionBlock,
  replaceInAtoms,
  type TextEdit,
} from "./layout.ts"
import {
  findEndBeforeSeparatorOfLastComment,
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  isIgnoredByLineRule,
  spansKeptBreaks,
} from "./kept-lines.ts"
import {
  spaceDirectivesEndingText,
  accessibilityRules,
  titleGapRule,
  trimTextAfterKeyword,
} from "./statement-rules.ts"
import { colonEdits } from "./colon-columns.ts"
import {
  collapsesDescriptionRuns,
  isNamedByKeyword,
} from "./journey-alignment.ts"
import type { JourneyColons } from "./journey-alignment.ts"
import {
  cutNodesAt,
  isReachedByWhiteSpace,
  semicolonTailEdits,
  spaceRunEdits,
} from "./text-runs.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findDirectiveRangeStartingAt,
  findTriviaBetween,
  isAtLineEnd,
  skipBlanksAndDirectives,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"

/**
 * The node types of a user journey whose text is a value, printed as written:
 * the texts of the statements (descriptions, scores, people, titles,
 * sections, accessibility texts) and the data that mermaid.js does not read.
 * They have no child fields; `tests/value-nodes.test.ts` checks that every
 * other such node type is left out on purpose.
 */
export const journeyValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "JourneyLiteral",
  "JourneyIgnoredText",
])

/** Whether a node of the tree is a statement of a user journey. */
export function isJourneyStatement(node: MermaidAst): node is JourneyStatement {
  switch (node.type) {
    case "JourneyTaskStatement":
    case "JourneyTitleStatement":
    case "JourneySectionStatement":
    case "JourneyAccTitleStatement":
    case "JourneyAccDescrStatement":
    case "JourneyAccDescrBlockStatement":
      return true
    default:
      node satisfies Exclude<MermaidAst, JourneyStatement>
      return false
  }
}

/**
 * Where the printed text of a statement ends: at its last token, or, for a
 * task whose data is whitespace only, after what `findBlankRemainder` gives of
 * that whitespace: the first character of spaces and tabs, and otherwise the
 * whole run, which is printed as one space.
 */
export function findJourneyPrintedEnd(
  source: Source,
  statement: JourneyStatement,
): number {
  const remainder = findBlankRemainder(source, statement)
  if (remainder !== null) return remainder.end
  return (
    findSeparatedEnd(source, statement) ??
    findTitleTail(source, statement)?.end ??
    statement.range[1]
  )
}

/**
 * Where a section ends before the U+2028 or U+2029 that a last comment line
 * follows. Its name draws nothing with it.
 */
function findSeparatedEnd(
  source: Source,
  statement: JourneyStatement,
): number | undefined {
  return statement.type === "JourneySectionStatement"
    ? findEndBeforeSeparatorOfLastComment(source, statement.range)
    : undefined
}

/**
 * The part of the line of a `title` that follows its value where the value
 * ends at a `#`, which starts a diagram comment, and a `;` that the line rule
 * ignores ends the text of the line, with only spaces, tabs, and directives
 * after it, and a comment of the line (`%% c`) after them where there is one
 * (`title a style:#x  ;`, `title a style:#x  ;  %% c`): the `;`, where the line
 * ends, and where what stands after the `;` ends, which is where that comment
 * starts. The tree has the `;` as a token after the comment where nothing
 * follows it, and inside the comment where anything does, so the line is read
 * the same in both. Null where the title has no such `;`. It ends the text of
 * the line, so what stands around it is printed as it is around the `;` of any
 * other text (see `titleTailEdits`; docs/compatibility.md, Lines that hold a
 * `;`).
 */
export function findTitleTail(
  source: Source,
  statement: JourneyStatement,
): {
  readonly semicolon: number
  readonly tailEnd: number
  readonly end: number
} | null {
  if (statement.type !== "JourneyTitleStatement") return null
  const from = statement.range[1]
  const comment = findTriviaBetween(source, from, from + 1).find(
    (item) => item.type === "Comment" && item.range[0] === from,
  )
  if (comment === undefined) return null
  if (source.ignoredSemicolons.has(comment.range[1])) {
    let end = comment.range[1] + 1
    while (isSpaceOrTab(source.text[end])) end++
    return isAtLineEnd(source, end)
      ? { semicolon: comment.range[1], tailEnd: end, end }
      : null
  }
  // The last `;` of the comment that only spaces, tabs, and directives follow,
  // up to the end of the comment or to a `%%` that starts a comment of the line.
  // A directive that is not closed is one of them: it ends before the `;`, or
  // before the U+2028 or U+2029 that stands before the `;`.
  let semicolon = -1
  let tailEnd = comment.range[1]
  for (let position = from; position < comment.range[1];) {
    const directive = source.text.startsWith("%%{", position)
      ? findDirectiveRangeStartingAt(source, position)
      : undefined
    if (directive !== undefined) {
      position = directive[1]
    } else if (semicolon !== -1 && source.text.startsWith("%%", position)) {
      tailEnd = position
      break
    } else {
      if (source.text[position] === ";") semicolon = position
      else if (!isSpaceOrTab(source.text[position])) semicolon = -1
      position++
    }
  }
  return semicolon !== -1 && isIgnoredByLineRule(source, semicolon)
    ? { semicolon, tailEnd, end: comment.range[1] }
    : null
}

/**
 * The edits that print what stands around the `;` that ends a title (see
 * `findTitleTail`) as it is printed around the `;` of any other text: the
 * spaces and tabs before it are left out, and the run before each directive
 * that ends the text is one space, as the same directives are at the end of a
 * line; what follows the `;` is printed as `semicolonTailEdits` says. The
 * comment that the `#` starts holds the directives, so the tree has no trivia
 * for them.
 */
function titleTailEdits(
  source: Source,
  from: number,
  {
    semicolon,
    tailEnd,
  }: { readonly semicolon: number; readonly tailEnd: number },
): TextEdit[] {
  const edits: TextEdit[] = []
  let position = semicolon
  for (;;) {
    let blanks = position
    while (blanks > from && isSpaceOrTab(source.text[blanks - 1])) blanks--
    if (blanks < position)
      edits.push({
        range: [blanks, position],
        replacement: position === semicolon ? "" : " ",
      })
    const directive = findClosedDirectiveRangeEndingAt(source, blanks)
    if (directive === undefined || directive[0] <= from) break
    position = directive[0]
  }
  return [...edits, ...semicolonTailEdits(source, semicolon, tailEnd)]
}

/**
 * The whitespace that is printed after a task whose data is whitespace only:
 * `A: ` is a task, with the score and the people empty, while `A:` is
 * rejected, since the data text has a character at least. The whitespace is
 * outside the range of the task. Of spaces and tabs, the first is printed as
 * written; whitespace with another character is printed as one space
 * (docs/journey.md, Task data). A `#` comment or a directive after the
 * whitespace touches that character. Null when the task is not of that kind, or
 * when anything else follows on the line, which is read by the line (see
 * `findJourneyKeptLines`).
 */
export function findBlankRemainder(
  source: Source,
  statement: JourneyStatement,
): Atom | null {
  if (!endsWithNeededWhitespace(statement)) return null
  const start = statement.range[1]
  let end = start
  while (isDataWhitespace(source.text[end])) end++
  // Another whitespace character than a space or a tab, and what stands around
  // it, is read as one space is.
  // The data goes on after the directives of the line.
  let rest = skipBlanksAndDirectives(source, end)
  let written = source.text.slice(start, end)
  while (isDataWhitespace(source.text[rest])) {
    written += source.text[rest]
    rest = skipBlanksAndDirectives(source, rest + 1)
  }
  const isSpacesAndTabs = [...written].every(isSpaceOrTab)
  // Spaces and tabs that a directive separates from the colon stay as written.
  if (end === start && isSpacesAndTabs) return null
  const first = isSpacesAndTabs ? written.slice(0, 1) : " "
  const printed = isSpacesAndTabs
    ? { start, end: start + 1 }
    : { start, end, doc: first }
  if (isAtLineEnd(source, end)) return printed
  // A comment or a directive after the whitespace touches the one character.
  return source.text[rest] === "#" || (rest > end && isAtLineEnd(source, rest))
    ? { start, end, doc: first }
    : null
}

/** Whether a character is whitespace that the data of a task can hold. */
function isDataWhitespace(character: string | undefined): boolean {
  return (
    character !== undefined &&
    character !== "\n" &&
    character !== "\r" &&
    isWhitespace(character)
  )
}

/**
 * Whether a statement is a task whose data holds no score, no person, and no
 * text after the third colon: see `findBlankRemainder`.
 */
export function endsWithNeededWhitespace(statement: JourneyStatement): boolean {
  return (
    statement.type === "JourneyTaskStatement" &&
    statement.score === null &&
    statement.people.length === 0 &&
    statement.textAfter === null
  )
}

/**
 * The layout of a statement, from its start to `end` (the end of its range).
 *
 * - A statement written over several lines stands on one line where the
 *   lexer reads the line break as whitespace, which it does only right after
 *   a keyword (diagrams/journey.md, The statement context). Accessibility
 *   line trivia and a title on a later line keep their breaks with ordinary
 *   continuation columns; sections, protected regions, and a title that has
 *   no text or that a declared `white-space` reaches keep their original
 *   layout (docs/journey.md, Multi-line statements).
 * - The rules of the gaps are those of docs/journey.md: Task data, Titles and
 *   sections, and Accessibility statements.
 */
export function layoutJourneyStatement(
  source: Source,
  statement: JourneyStatement,
  statementEnd: number,
  colons: JourneyColons,
): AtomLayout {
  const start = statement.range[0]
  const end = findSeparatedEnd(source, statement) ?? statementEnd
  if (statement.type === "JourneyAccDescrBlockStatement") {
    return layoutDescriptionBlock(source, statement, end, journeyValueNodeTypes)
  }
  const keptBreaks = findKeptBreaks(source, start, end)
  const keepsLineBreaks = spansKeptBreaks(source, keptBreaks, start, end)
  // The indentation of a continuation line becomes part of the value. A
  // section compares its name, and a title that a declared `white-space`
  // reaches draws its blanks, so both keep theirs (docs/journey.md, Multi-line
  // statements).
  const formatsTriviaLines =
    statement.type === "JourneyAccTitleStatement" ||
    statement.type === "JourneyAccDescrStatement" ||
    (statement.type === "JourneyTitleStatement" &&
      // A title of spaces and tabs only has no text to indent.
      ![...statement.value.value].every(isSpaceOrTab) &&
      !isReachedByWhiteSpace(source, ...statement.value.range))
  // Trivia prevents joining, but ordinary structural gaps still use atoms.
  // Value columns, semicolon lines and removed-line regions stay written.
  if (
    keepsLineBreaks &&
    (!formatsTriviaLines || holdsJoiningRegion(source, start, end))
  ) {
    return keptAsWritten(start, end)
  }
  const collected = collectAtoms(
    source,
    start,
    end,
    // The line breaks, comments, and directives that start a title on a later
    // line stand between it and its keyword, as before an accessibility title.
    cutNodesAt(
      collectValueNodes(statement, journeyValueNodeTypes).map((value) =>
        statement.type === "JourneyTitleStatement" && keepsLineBreaks
          ? {
              ...value,
              range: [findTitleTextStart(source, statement), value.range[1]],
            }
          : value,
      ),
      end,
    ),
    [],
  )
  // A directive that starts such a title leaves the indentation before it as a
  // token of the value, which the printed line has of its own.
  const atoms = collected.filter(
    (atom) =>
      statement.type !== "JourneyTitleStatement" ||
      !keepsLineBreaks ||
      !isIndentation(source, atom, statement.value.range[0]),
  )
  trimTextAfterKeyword(
    source,
    atoms,
    statement.type === "JourneyTitleStatement"
      ? [
          keepsLineBreaks
            ? findTitleTextStart(source, statement)
            : statement.value.range[0],
          statement.value.range[1],
        ]
      : null,
    "collapsed",
    undefined,
    true,
  )
  if (
    statement.type === "JourneyTitleStatement" &&
    isAtLineEnd(source, statement.range[1])
  )
    spaceDirectivesEndingText(
      source,
      atoms,
      statement,
      statement.value.range[0],
      statement.range[1],
    )
  // The `;` that ends the line stands against what is before it, and what
  // follows it is printed as it is after the `;` of any other text (see
  // `findTitleTail`).
  const titleTail = findTitleTail(source, statement)
  if (titleTail !== null) {
    const from = statement.range[1]
    atoms.push(
      { start: from, end: titleTail.semicolon },
      { start: titleTail.semicolon, end: titleTail.end },
    )
    replaceInAtoms(source, atoms, titleTailEdits(source, from, titleTail))
  }
  if (statement.type === "JourneyTaskStatement") {
    const colonChanges = colons.spaces.has(statement)
      ? colonEdits(source, statement, colons.spaces)
      : colons.asWritten.has(statement)
        ? []
        : descriptionBlankEdits(source, statement, atoms)
    // A run that the edits of the colon remove or replace is left to them.
    const runs = editsBesides(
      colonChanges,
      descriptionRunEdits(source, statement),
    )
    replaceInAtoms(source, atoms, [...runs, ...colonChanges])
  }
  const remainder = findBlankRemainder(source, statement)
  if (remainder !== null) atoms.push(remainder)
  return {
    atoms: keepFirstGapLineTails(source, atoms, (from, to) =>
      gapKeepsLineBreak(source, keptBreaks, from, to),
    ),
    rules: statementRules(source, statement, atoms, remainder),
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/**
 * The number of spaces and tabs at the end of the description of a task, which
 * is the whitespace before its first colon (the range of the description keeps
 * it).
 */
function countDescriptionBlanks(
  source: Source,
  task: JourneyTaskStatement,
): number {
  const [from, to] = task.description.range
  let count = 0
  while (to - count > from && isSpaceOrTab(source.text[to - count - 1])) count++
  return count
}

/**
 * Leaves the spaces and tabs before the first colon of a task out of what is
 * printed: the Db keeps them as the end of the description and mermaid.js
 * draws the same task without them, and the examples in its documentation
 * write the colon touching the description (docs/journey.md, Task data). The
 * directives that end a description stand like block comments: one space
 * before each, and the colon touching the last. Where the description is
 * `title` or `section` to mermaid.js, they stay as written. The
 * whitespace also stays after a whitespace character other than a space and a
 * tab, in a description of whitespace only, and in a description that holds a
 * directive and does not end with one.
 */
function descriptionBlankEdits(
  source: Source,
  task: JourneyTaskStatement,
  atoms: Atom[],
): TextEdit[] {
  const [from, to] = task.description.range
  const blanks = countDescriptionBlanks(source, task)
  const contentEnd = to - blanks
  // The range of the description ends before the last directive where nothing
  // follows it, so the directives are looked for up to the colon.
  const nameEnd = skipBlanksAndDirectives(source, to)
  let end = nameEnd
  while (end > from && isSpaceOrTab(source.text[end - 1])) end--
  let directive = findClosedDirectiveRangeEndingAt(source, end)
  if (directive !== undefined && directive[0] > from) {
    if (isNamedByKeyword(source, from, nameEnd)) return []
    const spacings: TextEdit[] =
      end < nameEnd ? [{ range: [end, nameEnd], replacement: "" }] : []
    while (directive !== undefined && directive[0] > from) {
      let gapStart: number = directive[0]
      while (gapStart > from && isSpaceOrTab(source.text[gapStart - 1]))
        gapStart--
      spacings.unshift({ range: [gapStart, directive[0]], replacement: " " })
      directive = findClosedDirectiveRangeEndingAt(source, gapStart)
    }
    // The directives that the range leaves out are printed with the
    // description, so that the spaces between them can be set.
    const index = atoms.findIndex((atom) => atom.start === from)
    atoms[index] = { ...atoms[index], end: nameEnd }
    return spacings
  }
  if (
    blanks === 0 ||
    contentEnd === from ||
    isWhitespace(source.text[contentEnd - 1]) ||
    findTriviaBetween(source, from, to + 1).length > 0
  ) {
    return []
  }
  const edits: TextEdit[] = [{ range: [contentEnd, to], replacement: "" }]
  // A `;` that the line rule ignores at the end of the description is read as
  // not there, so the whitespace before it goes as well, as it does when the
  // `;` stands outside the description (`A ;:` and `A ;` + tab + `:` are
  // printed alike).
  if (source.ignoredSemicolons.has(contentEnd - 1)) {
    let semicolonStart = contentEnd - 1
    while (
      semicolonStart > from &&
      isSpaceOrTab(source.text[semicolonStart - 1])
    )
      semicolonStart--
    if (semicolonStart > from && semicolonStart < contentEnd - 1)
      edits.unshift({
        range: [semicolonStart, contentEnd - 1],
        replacement: "",
      })
  }
  return edits
}

/** The edits of the runs inside the description of a task. */
function descriptionRunEdits(
  source: Source,
  task: JourneyTaskStatement,
): TextEdit[] {
  if (!collapsesDescriptionRuns(source, task)) return []
  const [from, to] = task.description.range
  const end = to - countDescriptionBlanks(source, task)
  return spaceRunEdits(source, from, end)
}

/** The gap rules of a statement, by the start of the atom after the gap. */
function statementRules(
  source: Source,
  statement: Exclude<JourneyStatement, JourneyAccDescrBlockStatement>,
  atoms: readonly Atom[],
  remainder: Atom | null,
): Map<number, GapRule> {
  switch (statement.type) {
    case "JourneyTaskStatement":
      return taskRules(statement, atoms, remainder)
    case "JourneyTitleStatement": {
      const rules = new Map<number, GapRule>([
        [statement.value.range[0], titleGapRule(source, statement.value)],
      ])
      const tail = findTitleTail(source, statement)
      if (tail !== null) {
        rules.set(statement.range[1], "none")
        rules.set(tail.semicolon, "none")
      }
      return rules
    }
    case "JourneySectionStatement":
      return new Map<number, GapRule>([[statement.name.range[0], "single"]])
    case "JourneyAccTitleStatement":
    case "JourneyAccDescrStatement":
      return accessibilityRules(source, statement)
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/**
 * The rules of the line of a task: the first `:` touches the description,
 * whose range keeps the whitespace before it; a value, the score or a person,
 * stands after one space, after a `:` and after a `,` alike, and a `:` and a
 * `,` touch what is before them, except a `:` or a `,`, after which one space
 * stands for the empty score or person between the two; the text after the
 * third colon, which starts with that colon, stands as the other colons do
 * (docs/journey.md, Task data and Ignored data). The whitespace of data that
 * holds only whitespace is one character (see `findBlankRemainder`).
 */
function taskRules(
  statement: JourneyTaskStatement,
  atoms: readonly Atom[],
  remainder: Atom | null,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const valueStarts = new Set(
    collectValueNodes(statement, journeyValueNodeTypes).map(
      (value) => value.range[0],
    ),
  )
  const ignoredStart = statement.textAfter?.range[0]
  let afterMark = false
  for (const atom of atoms.slice(1)) {
    if (remainder !== null && atom.start === remainder.start) {
      rules.set(atom.start, "none")
    } else if (atom.start === ignoredStart) {
      rules.set(atom.start, afterMark ? "space" : "none")
    } else if (valueStarts.has(atom.start)) {
      rules.set(atom.start, "space")
      afterMark = false
    } else {
      // The `:` and `,` units of the data.
      rules.set(atom.start, afterMark ? "space" : "none")
      afterMark = true
    }
  }
  return rules
}

/** Where the text of a title starts that a later line holds. */
function findTitleTextStart(
  source: Source,
  statement: JourneyTitleStatement,
): number {
  let [position] = statement.value.range
  for (;;) {
    const [trivia] = findTriviaBetween(source, position, position + 1)
    if (trivia?.range[0] === position) position = trivia.range[1]
    else if (isBreakOrBlank(source.text[position])) position++
    else return position
  }
}

/** Whether a character is a space, a tab, or a part of a line break. */
function isBreakOrBlank(character: string): boolean {
  return isSpaceOrTab(character) || character === "\n" || character === "\r"
}

/** Whether an atom at or after `from` holds spaces and tabs only. */
function isIndentation(source: Source, atom: Atom, from: number): boolean {
  if (atom.start < from) return false
  for (let position = atom.start; position < atom.end; position++) {
    if (!isSpaceOrTab(source.text[position])) return false
  }
  return true
}
