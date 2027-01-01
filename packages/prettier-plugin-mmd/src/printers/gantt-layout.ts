import type {
  GanttAccDescrBlockStatement,
  GanttClickStatement,
  GanttExcludesStatement,
  GanttIncludesStatement,
  GanttSectionStatement,
  GanttStatement,
  GanttTaskStatement,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import type { MermaidAst } from "../parser.ts"
import { findGanttCompleteKeptLines } from "./gantt-kept-lines.ts"
import { alignColon } from "./colon-columns.ts"
import { findGanttKeptLines } from "./gantt-kept-lines.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutDescriptionBlock,
  replaceInAtoms,
} from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import {
  isFollowedByDirectivesOnly,
  readsSpaceAfterSettingValue,
} from "./gap.ts"
import {
  findEndBeforeSeparatorOfLastComment,
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  lineStartOf,
  spansKeptBreaks,
  takesDirectivesOnOwnLine,
} from "./kept-lines.ts"
import { trimBlanksStart, trimBlanks } from "./padded-text.ts"
import {
  accessibilityRules,
  findCallParentheses,
  findCallStretches,
  findCallTriviaStretches,
  readCallArguments,
  normalizeCallArguments,
  spaceDirectivesEndingText,
  trimTextAfterKeyword,
  indentsTitleLines,
  startsWithOtherWhitespace,
  titleGapRule,
  findContinuedTextStart,
  isIndentation,
} from "./statement-rules.ts"
import { mayMisreadSettings } from "./settings.ts"
import { respellingsOf } from "./spelling.ts"
import type { Source } from "./source.ts"
import {
  appendSemicolonTail,
  cutNodesAt,
  findSemicolonTail,
  isReachedByWhiteSpace,
} from "./text-runs.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaAt,
  isAtLineEnd,
  isCommentLine,
  skipBlanks,
  skipBlanksAndDirectives,
  isInlineWhitespace,
  isLineSeparator,
  findDirectiveEndingAt,
  findDirectiveStartingAt,
  isSpaceOrTab,
  isWordCharacter,
  skipRemoved,
  textRead,
} from "./source.ts"

/**
 * The node types of a Gantt chart whose text is a value, printed as written:
 * the texts of the statements (descriptions, items of task data, settings,
 * titles, sections, callbacks, accessibility texts), the ids and the list
 * items, and the string of a link. They have no child fields;
 * `tests/value-nodes.test.ts` checks that every other such node type is left
 * out on purpose.
 */
export const ganttValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "GanttLiteral",
])

/**
 * The statements that are printed on one line, the lines of an `accDescr`
 * block excepted: every statement of a Gantt chart. A chart has no block of
 * statements, `section` included, so no statement holds others.
 */
export type GanttPrintedStatement = GanttStatement

/** Which statements a node of the tree is: its statement types, or null. */
export function isGanttStatement(node: MermaidAst): node is GanttStatement {
  switch (node.type) {
    case "GanttTaskStatement":
    case "GanttClickStatement":
    case "GanttDateFormatStatement":
    case "GanttAxisFormatStatement":
    case "GanttTickIntervalStatement":
    case "GanttTodayMarkerStatement":
    case "GanttIncludesStatement":
    case "GanttExcludesStatement":
    case "GanttInclusiveEndDatesStatement":
    case "GanttWeekdayStatement":
    case "GanttWeekendStatement":
    case "GanttTitleStatement":
    case "GanttSectionStatement":
    case "GanttAccTitleStatement":
    case "GanttAccDescrStatement":
    case "GanttAccDescrBlockStatement":
      return true
    default:
      node satisfies Exclude<MermaidAst, GanttStatement>
      return false
  }
}

/**
 * Where the printed text of a statement ends: at its last token, or, for a
 * statement whose keyword or colon needs whitespace after it that its range
 * leaves out, after the required whitespace (see `findBlankRemainder`).
 */
export function findGanttPrintedEnd(
  source: Source,
  statement: GanttStatement,
): number {
  const remainder = findBlankRemainder(source, statement)
  if (remainder !== null) return remainder.end
  return (
    findSeparatedEnd(source, statement) ??
    findDirectivesBeforeNextStatement(source, statement) ??
    statement.range[1]
  )
}

/**
 * Where a section or a date format ends before the U+2028 or U+2029 that a last
 * comment line follows. Their texts draw nothing with it, unlike a title or an
 * axis format. A date format of `D` reads another format with it.
 */
function findSeparatedEnd(
  source: Source,
  statement: GanttStatement,
): number | undefined {
  return statement.type === "GanttSectionStatement" ||
    (statement.type === "GanttDateFormatStatement" &&
      textAfterKeyword(source, statement) !== null)
    ? findEndBeforeSeparatorOfLastComment(source, statement.range)
    : undefined
}

/**
 * Where a date format, an axis format, or a tick interval ends without the
 * directives that end it, where another statement follows on its line: they go
 * on a line of their own (docs/gantt.md, Statements one per line). The
 * whitespace before them is left out too, except where the whitespace beside
 * them is part of the value (see `keepsWhitespaceBesideDirectives`). Null
 * where they stay, as on a line that keeps its statements together (see
 * `findGanttKeptLines`).
 */
function findDirectivesBeforeNextStatement(
  source: Source,
  statement: GanttStatement,
): number | null {
  if (
    statement.type !== "GanttDateFormatStatement" &&
    statement.type !== "GanttAxisFormatStatement" &&
    statement.type !== "GanttTickIntervalStatement"
  )
    return null
  const [start, end] = statement.range
  // The statement ends before the last directive of the line, which may be all
  // that follows it.
  if (isFollowedByDirectivesOnly(source, end)) return null
  let first: number | null = null
  for (let position = end; ;) {
    while (position > start && isSpaceOrTab(source.text[position - 1]))
      position--
    const directive = findClosedDirectiveRangeEndingAt(source, position)
    if (directive === undefined || directive[0] < start) break
    position = directive[0]
    first = position
  }
  if (first === null || !takesDirectivesOnOwnLine(source, first)) return null
  const kept = findGanttKeptLines(source)
  const line = lineStartOf(source, first)
  if (kept.joined.has(line) || kept.verbatim.has(line)) return null
  if (keepsWhitespaceBesideDirectives(source, statement)) return first
  let cut = first
  while (cut > start && isSpaceOrTab(source.text[cut - 1])) cut--
  return cut
}

/**
 * Whether the whitespace before and after the directives that end a setting is
 * part of its value: where the whole value is matched or compared (see
 * `readsSpaceAfterSettingValue`), and in an axis format that a declared
 * `white-space` draws.
 */
function keepsWhitespaceBesideDirectives(
  source: Source,
  statement: GanttStatement,
): boolean {
  return (
    readsSpaceAfterSettingValue(statement) ||
    (statement.type === "GanttAxisFormatStatement" &&
      isReachedByWhiteSpace(source, ...statement.value.range))
  )
}

/**
 * The directives from `cut` to `end`, and the stretches of whitespace after and
 * between them.
 */
function splitAtDirectives(
  source: Source,
  cut: number,
  end: number,
): { readonly directives: Range[]; readonly whitespace: Range[] } {
  const directives: Range[] = []
  const whitespace: Range[] = []
  for (let position = cut; position < end;) {
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) {
      directives.push(directive)
      position = directive[1]
      continue
    }
    const start = position
    while (position < end && isSpaceOrTab(source.text[position])) position++
    whitespace.push([start, position])
  }
  return { directives, whitespace }
}

/**
 * The layout of a setting whose directives go on a line of their own, with the
 * whitespace after and between them, which is part of its value, at the end of
 * the statement: mermaid.js reads the value as it read it with the directives
 * in it.
 */
function appendValueWhitespace(
  source: Source,
  layout: AtomLayout,
  cut: number,
  end: number,
): AtomLayout {
  const { directives, whitespace } = splitAtDirectives(source, cut, end)
  // A value of which nothing stands before `cut` leaves an atom with no text.
  const atoms = layout.atoms.filter((atom) => atom.start < atom.end)
  // Where the last atom ends before the whitespace after the keyword, as in
  // such a date format, that space is printed before the rest.
  const textEnd = atoms.at(-1)?.end ?? cut
  const rules = new Map(layout.rules)
  whitespace.forEach(([start], index) => {
    const separated =
      index === 0 && textEnd < cut && isSpaceOrTab(source.text[textEnd])
    rules.set(start, separated ? "space" : "none")
  })
  return {
    ...layout,
    atoms: [
      ...atoms,
      ...whitespace.map(([start, stretchEnd]) => ({ start, end: stretchEnd })),
    ],
    rules,
    omittedRanges: directives,
  }
}

/**
 * Whether the printed text of a setting whose directives go on a line of their
 * own ends with whitespace of its value that stands after or between them.
 */
export function endsWithValueWhitespace(
  source: Source,
  statement: GanttStatement,
): boolean {
  const cut = findDirectivesBeforeNextStatement(source, statement)
  return (
    cut !== null &&
    keepsWhitespaceBesideDirectives(source, statement) &&
    splitAtDirectives(source, cut, statement.range[1]).whitespace.length > 0
  )
}

/**
 * The whitespace that is printed after a statement that ends with a keyword
 * or a colon that needs whitespace after it, and holds nothing after it but
 * that whitespace: the `:` of a task whose data is whitespace only (`a : ` is
 * a task with an empty item, `a :` is rejected, and one character is enough)
 * and the keyword of an `includes` or `excludes` statement whose list is
 * whitespace only (the keyword takes one whitespace character, and the list
 * text another one at least). The whitespace is outside the range of the
 * statement. A directive after the whitespace of a task touches its one
 * character. A list on a later line keeps its first character on that line,
 * with the line break in the gap before it (docs/gantt.md, Task data and
 * Lists). On the line of the colon or keyword, the whitespace ends the line, or,
 * for a list, the next statement follows it, which starts with a `#`, also
 * after directives (docs/gantt.md, Statements one per line). Null when the
 * statement is not of that kind, or when something else follows the whitespace
 * on the same line, which is then kept (see `findGanttKeptLines`).
 */
export function findBlankRemainder(
  source: Source,
  statement: GanttStatement,
): Atom | null {
  if (!endsWithNeededWhitespace(source, statement)) return null
  const start = statement.range[1]
  if (statement.type !== "GanttTaskStatement") {
    // The keyword takes one whitespace character (diagrams/gantt.md, The
    // statement context, rules 16 and 17). The list can start on a later
    // line even when a comment region takes the line feed (common.md,
    // Comment lines). A list on the line of the keyword is handled below.
    const separator = skipRemoved(source, start)
    const listStart = skipRemoved(source, separator + 1)
    const listLine = lineStartOf(source, listStart)
    if (listLine > separator) {
      // The list supplies its own whitespace. Let printAtoms align the
      // intervening lines with the next statement (see printSectionedDiagram).
      return {
        start: listLine,
        end: listStart + 1,
        writtenIndentation: "",
        statementPadding: "",
      }
    }
  }
  if (statement.type !== "GanttTaskStatement")
    return findBlankListRemainder(source, start)
  const first = source.text[start]
  if (first !== " " && first !== "\t") return null
  let end = start
  while (source.text[end] === " " || source.text[end] === "\t") end++
  // The lexer needs one character of whitespace after the colon of a task. A
  // directive after it touches that character.
  if (isAtLineEnd(source, end)) return { start, end: start + 1 }
  const rest = skipBlanksAndDirectives(source, end)
  return rest > end && isAtLineEnd(source, rest)
    ? { start, end, doc: first }
    : null
}

/**
 * The remainder of a list of whitespace only on the line of its keyword, which
 * ends at `start`: up to the second character of whitespace, the one that
 * follows the keyword and one of the list text, with the directives before and
 * between them, which mermaid.js removes first (docs/gantt.md, Lists). Null
 * where there are not two, something other than a statement that starts with
 * `#` follows them on the line, or a directive among them holds a line feed, so
 * that indenting its lines would change it. Before such a statement, any
 * whitespace of a list counts, U+2028 and U+2029 included; where nothing
 * follows on the line, only whitespace that ends no line, followed by spaces
 * and tabs.
 */
function findBlankListRemainder(source: Source, start: number): Atom | null {
  let end = start
  let holdsSeparator = false
  for (let needed = 2; needed > 0; needed--) {
    end = skipRemoved(source, end)
    const character = source.text[end]
    if (!isListWhitespace(character)) return null
    holdsSeparator ||= isLineSeparator(character)
    end++
  }
  if (source.text.slice(start, end).includes("\n")) return null
  let next = skipRemoved(source, end)
  while (isListWhitespace(source.text[next])) {
    next = skipRemoved(source, next + 1)
  }
  if (source.text[next] === "#") return { start, end }
  let rest = end
  while (isSpaceOrTab(source.text.charAt(rest))) rest++
  return isAtLineEnd(source, rest) && !holdsSeparator ? { start, end } : null
}

/**
 * Whether a character is whitespace of the list text of `includes` or
 * `excludes`: any that is no line break (diagrams/gantt.md, The statement
 * context, rule 16).
 */
function isListWhitespace(character: string | undefined): boolean {
  return isInlineWhitespace(character) || isLineSeparator(character)
}

/**
 * Whether a statement ends with a keyword or a colon that needs whitespace
 * after it, with nothing in its data: see `findBlankRemainder`.
 */
export function endsWithNeededWhitespace(
  source: Source,
  statement: GanttStatement,
): boolean {
  switch (statement.type) {
    case "GanttTaskStatement":
      return (
        statement.tags.length === 0 &&
        statement.items.length === 1 &&
        statement.items[0] === null
      )
    case "GanttIncludesStatement":
    case "GanttExcludesStatement": {
      const last = findTokenEndingBefore(source, statement.range[1])
      return (
        statement.items.length === 0 &&
        last !== undefined &&
        last.range[0] === statement.range[0]
      )
    }
    default:
      return false
  }
}

/**
 * What puts each comment line of a statement kept in its lines, from `start` to
 * `end`, at the column of the next line that is neither empty nor a comment
 * line
 * (docs/gantt.md, Multi-line statements). mermaid.js removes a comment line
 * with the whitespace before it, but the whitespace before a value stays part
 * of the value, so the comment line moves and not the value.
 */
export function commentColumnEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  const edits: TextEdit[] = []
  let waiting: Range[] = []
  for (
    let line = source.text.indexOf("\n", start) + 1;
    line > 0 && line < end;
    line = source.text.indexOf("\n", line) + 1
  ) {
    // mermaid.js removes a comment line with any whitespace before it.
    const first = skipBlanks(source, line, end, isInlineWhitespace)
    const comment = findTriviaAt(source, first)
    if (
      comment?.type === "Comment" &&
      comment.range[0] === first &&
      isCommentLine(source.text, source.root, comment)
    ) {
      waiting.push([line, first])
      continue
    }
    if (isAtLineEnd(source, first)) continue
    const replacement = source.text.slice(line, skipBlanks(source, line, end))
    for (const range of waiting) edits.push({ range, replacement })
    waiting = []
  }
  return edits
}

/**
 * The layout of a statement, from its start to `end` (the end of its range).
 *
 * - A statement written over several lines stands on one line where the
 *   lexer reads the line break as whitespace, which it does only right after
 *   a keyword and before a part of a statement (diagrams/gantt.md, The
 *   statement context). Trivia keeps structural click/day/list/accessibility
 *   gaps broken, with ordinary continuation columns; so does the value of a
 *   title, a date format, or an axis format after a comment line, and a section
 *   name where the indentation changes no section. Other line values,
 *   semicolon lines and joining regions keep their original layout
 *   (docs/gantt.md, Multi-line statements).
 * - The rules of the gaps are those of docs/gantt.md: Task data, Settings,
 *   Lists, Click statements, and Accessibility statements.
 * - The whitespace after the name of a task is printed so that its colon
 *   stands in its column, as many spaces as `colonSpaces` gives (see
 *   `findColonSpaces`).
 */
export function layoutGanttStatement(
  source: Source,
  statement: GanttStatement,
  statementEnd: number,
  colonSpaces: ReadonlyMap<GanttTaskStatement, number>,
): AtomLayout {
  // Directives that go on a line of their own are no part of the statement.
  const cut = findDirectivesBeforeNextStatement(source, statement)
  if (cut === null)
    return layoutGanttText(
      source,
      statement,
      findSeparatedEnd(source, statement) ?? statementEnd,
      colonSpaces,
    )
  const layout = layoutGanttText(source, statement, cut, colonSpaces)
  return keepsWhitespaceBesideDirectives(source, statement)
    ? appendValueWhitespace(source, layout, cut, statement.range[1])
    : layout
}

/** The layout of the text of a statement up to `end`. */
function layoutGanttText(
  source: Source,
  statement: GanttStatement,
  end: number,
  colonSpaces: ReadonlyMap<GanttTaskStatement, number>,
): AtomLayout {
  const start = statement.range[0]
  if (statement.type === "GanttAccDescrBlockStatement") {
    return layoutDescriptionBlock(source, statement, end, ganttValueNodeTypes)
  }
  // The `;` that the line rule ignores and that ends a title, with the
  // directives and blanks after it, is what follows the text (see
  // `layoutTimelineStatement`).
  const tail =
    statement.type === "GanttTitleStatement" &&
    !isReachedByWhiteSpace(source, ...statement.value.range)
      ? findSemicolonTail(source, statement.value.range)
      : null
  const textEnd = tail?.semicolon ?? end
  const keptBreaks = findKeptBreaks(source, start, end)
  const keepsLineBreaks = spansKeptBreaks(source, keptBreaks, start, textEnd)
  // Where the value of a date format or an axis format starts that a
  // later line holds, and its text after the indentation that was written.
  let continuedValue = keepsLineBreaks
    ? findContinuedValue(source, statement)
    : null
  if (
    statement.type === "GanttSectionStatement" &&
    continuedValue !== null &&
    changesSectionGroups(source, statement)
  )
    continuedValue = null
  const formatsTriviaLines =
    continuedValue !== null ||
    (statement.type === "GanttTitleStatement" &&
      !mayMisreadSettings(source) &&
      indentsTitleLines(source, start, statement.value)) ||
    statement.type === "GanttClickStatement" ||
    statement.type === "GanttWeekdayStatement" ||
    statement.type === "GanttWeekendStatement" ||
    statement.type === "GanttIncludesStatement" ||
    statement.type === "GanttExcludesStatement" ||
    statement.type === "GanttAccTitleStatement" ||
    statement.type === "GanttAccDescrStatement"
  // Trivia prevents joining, but ordinary structural gaps still use atoms.
  // Value columns, semicolon lines and removed-line regions stay written.
  const joins = holdsJoiningRegion(source, start, end)
  if (
    (keepsLineBreaks && (!formatsTriviaLines || joins)) ||
    holdsCaseIgnoredSeparator(source, statement, end)
  ) {
    const atoms: Atom[] = [{ start, end }]
    if (!joins) {
      replaceInAtoms(source, atoms, commentColumnEdits(source, start, end))
    }
    return { ...keptAsWritten(start, end), atoms }
  }
  const call = statement.type === "GanttClickStatement" ? statement.call : null
  const parentheses =
    call === null
      ? null
      : findCallParentheses(
          source,
          call.name.range[1],
          call.args,
          statement.range[1],
        )
  const args =
    parentheses === null || call === null || call.args === null
      ? null
      : readCallArguments(source, parentheses, call.args)
  // The arguments of a call with a comment or a directive among them are
  // printed in stretches, not as one value.
  const argumentStretches =
    args === null ? [] : (findCallTriviaStretches(args) ?? [])
  const callStretches =
    call === null
      ? []
      : findCallStretches(
          source,
          call.name.range[1],
          statement.range[1],
          argumentStretches,
        )
  const atoms = collectAtoms(
    source,
    start,
    textEnd,
    cutNodesAt(collectValueNodes(statement, ganttValueNodeTypes), textEnd)
      .filter((value) => argumentStretches.length === 0 || value !== call?.args)
      .map((value) =>
        continuedValue === null
          ? value
          : { ...value, range: [continuedValue.text, value.range[1]] },
      ),
    callStretches,
  ).filter(
    // A directive that starts such a value leaves the indentation before it as
    // a token of the value, which the printed line has of its own.
    (atom) =>
      continuedValue === null ||
      atom.start >= continuedValue.text ||
      !isIndentation(source, atom, continuedValue.from),
  )
  const text = textAfterKeyword(source, statement)
  const separatorEnd = findDateFormatSeparatorEnd(source, statement, end)
  trimTextAfterKeyword(
    source,
    atoms,
    text === null
      ? null
      : [
          continuedValue?.text ?? text.range[0],
          separatorEnd?.contentEnd ?? Math.min(text.range[1], textEnd),
        ],
    statement.type === "GanttTitleStatement" ? "collapsed" : "kept",
    undefined,
    statement.type !== "GanttDateFormatStatement" &&
      statement.type !== "GanttTodayMarkerStatement",
    separatorEnd?.edits,
  )
  // A statement that follows a date format or an axis format on its line moves
  // to a line of its own; what follows a title stays on its line.
  if (
    text !== null &&
    separatorEnd === null &&
    (statement.type !== "GanttTitleStatement" || isAtLineEnd(source, textEnd))
  )
    spaceDirectivesEndingText(source, atoms, statement, text.range[0], textEnd)
  if (statement.type === "GanttClickStatement") {
    normalizeCallArguments(source, atoms, args)
  }
  if (statement.type === "GanttTaskStatement") {
    alignColon(source, statement, atoms, colonSpaces)
    replaceInAtoms(source, atoms, dependencyRunEdits(source, statement))
  }
  const remainder = findBlankRemainder(source, statement)
  const listOnLaterLine = remainder !== null && remainder.start > end
  if (remainder !== null) atoms.push(remainder)
  const rules = statementRules(source, statement, atoms, remainder)
  if (tail !== null) appendSemicolonTail(source, atoms, rules, tail)
  return {
    atoms: keepFirstGapLineTails(
      source,
      atoms,
      (from, to) =>
        listOnLaterLine || gapKeepsLineBreak(source, keptBreaks, from, to),
    ),
    rules,
    // A `)` that starts a line, as after a comment line, closes the bracket,
    // and stands at the level of the first line of the statement.
    outdented: new Set(
      parentheses === null ? [] : [parentheses.closing.range[0]],
    ),
    lineBreaks: listOnLaterLine ? "kept" : "joined",
    droppedSeparatorGaps:
      statement.type === "GanttIncludesStatement" ||
      statement.type === "GanttExcludesStatement"
        ? findGapsBesideLeftOutCommas(source, atoms)
        : undefined,
  }
}

/**
 * The value of a date format, an axis format, or a section name that
 * stands on a later line than its keyword and is printed one level deeper,
 * without the indentation that was written: where it starts, and where its text
 * does.
 */
function findContinuedValue(
  source: Source,
  statement: GanttStatement,
): { from: number; text: number } | null {
  if (
    statement.type !== "GanttDateFormatStatement" &&
    statement.type !== "GanttAxisFormatStatement" &&
    statement.type !== "GanttSectionStatement"
  )
    return null
  // A date format of `D` reads another format with whitespace around it.
  if (
    statement.type === "GanttDateFormatStatement" &&
    textAfterKeyword(source, statement) === null
  )
    return null
  const value =
    statement.type === "GanttSectionStatement"
      ? statement.name
      : statement.value
  const [from] = value.range
  const text = findContinuedTextStart(source, value.range)
  const start = statement.range[0]
  if (
    !source.text.slice(start, text).includes("\n") ||
    // Not after a `;` of the line, which the value keeps on its line.
    findTokensBetween(source, start, text).some(
      (token) => token.value === ";",
    ) ||
    value.value.trim() === "" ||
    startsWithOtherWhitespace(source, text) ||
    // The drawing shows the indentation that a declared `white-space` reaches,
    // which settings that are not read here may declare. The date format is not
    // drawn.
    (statement.type !== "GanttDateFormatStatement" &&
      (mayMisreadSettings(source) ||
        isReachedByWhiteSpace(source, ...value.range))) ||
    // The statement is printed as written.
    holdsJoiningRegion(source, ...statement.range)
  )
    return null
  return { from, text }
}

/**
 * Whether the indentation of a section name on a later line would change which
 * tasks share a section: the chart groups the tasks by the names of their
 * sections (docs/gantt.md, Titles and sections). The sections that hold a task
 * and have the same name apart from the spaces and tabs at its start are
 * indented together, and only where each of them can be and two of them read
 * the same name before exactly where they do after.
 */
function changesSectionGroups(
  source: Source,
  section: GanttSectionStatement,
): boolean {
  const { body } = source.root
  if (body.type !== "GanttDiagram") return false
  const holdingTasks = new Set<GanttSectionStatement>()
  let current: GanttSectionStatement | null = null
  for (const statement of body.body) {
    if (statement.type === "GanttSectionStatement") current = statement
    else if (statement.type === "GanttTaskStatement" && current !== null)
      holdingTasks.add(current)
  }
  if (!holdingTasks.has(section)) return false
  const name = trimBlanksStart(section.name.value)
  // The name that each written name gives once indented, and the reverse: the
  // indentation is the same for all, so the rest of the name is compared.
  const indented = new Map<string, string>()
  const written = new Map<string, string>()
  for (const other of holdingTasks) {
    if (trimBlanksStart(other.name.value) !== name) continue
    if (!isOnLaterLine(source, other)) return true
    const read = readIndentedName(source, other)
    if (
      (indented.get(other.name.value) ?? read) !== read ||
      (written.get(read) ?? other.name.value) !== other.name.value
    )
      return true
    indented.set(other.name.value, read)
    written.set(read, other.name.value)
  }
  return false
}

/**
 * The name of a section on a later line as mermaid.js reads it once indented,
 * but for the indentation, which replaces the spaces and tabs that start the
 * line of the name. Where the name starts after a directive on its line, the
 * whitespace after the directive stays part of it.
 */
function readIndentedName(
  source: Source,
  { name }: GanttSectionStatement,
): string {
  const [from] = name.range
  if (source.text[from - 1] !== "\n") return name.value
  let start = from
  while (isSpaceOrTab(source.text[start])) start++
  return name.value.slice(start - from)
}

/**
 * Whether a section name is one that stands on a later line and would be
 * printed one level deeper, if the groups of the tasks allowed it.
 */
function isOnLaterLine(
  source: Source,
  section: GanttSectionStatement,
): boolean {
  const [start, end] = section.range
  return (
    spansKeptBreaks(source, findKeptBreaks(source, start, end), start, end) &&
    findContinuedValue(source, section) !== null
  )
}

/**
 * What leaves out the U+2028 and U+2029 at the end of a date format, which
 * draw nothing there, unlike those at the end of a title or an axis format:
 * where the value ends, and the edits of what follows it in the statement, in
 * which one space stands before each directive and the last run is left out.
 * Null where they stay: something other than directives, blanks, and a task
 * that starts with `#` and goes to a line of its own (see `movesTaskAtHash`)
 * follows the statement on its line, the value is `D`, which is read otherwise
 * with whitespace after it, or nothing but blanks, and directives, is written,
 * so that the next line would be read as the value (docs/gantt.md, Line
 * separators).
 */
function findDateFormatSeparatorEnd(
  source: Source,
  statement: GanttStatement,
  end: number,
): { contentEnd: number; edits: TextEdit[] } | null {
  if (statement.type !== "GanttDateFormatStatement") return null
  const [from, to] = statement.value.range
  const read = textRead(source, from, to)
  let readEnd = read.length
  while (readEnd > 0 && isSpaceOrLineSeparator(read[readEnd - 1])) readEnd--
  const value = read.slice(0, readEnd).trimStart()
  if (value === "" || value === "D") return null
  let lineEnd = end
  for (;;) {
    const directive = findDirectiveStartingAt(source, lineEnd)
    if (directive !== undefined) lineEnd = directive.range[1]
    else if (isSpaceOrLineSeparator(source.text.charAt(lineEnd))) lineEnd++
    else break
  }
  if (!isAtLineEnd(source, lineEnd) && !movesTaskAtHash(source, lineEnd))
    return null
  let contentEnd = end
  let holdsSeparator = false
  while (contentEnd > from) {
    const directive = findDirectiveEndingAt(source, contentEnd)
    if (directive !== undefined) contentEnd = directive.range[0]
    else if (isSpaceOrLineSeparator(source.text[contentEnd - 1])) {
      holdsSeparator ||= isLineSeparator(source.text[contentEnd - 1])
      contentEnd--
    } else break
  }
  if (!holdsSeparator) return null
  const edits: TextEdit[] = []
  let position = contentEnd
  while (position < end) {
    let runEnd = position
    while (isSpaceOrLineSeparator(source.text.charAt(runEnd))) runEnd++
    const directive = findDirectiveStartingAt(source, runEnd)
    // One space stands before each directive, also before one that touches.
    if (runEnd > position || directive !== undefined) {
      edits.push({
        range: [position, runEnd],
        replacement: directive === undefined ? "" : " ",
      })
    }
    position = directive?.range[1] ?? runEnd
  }
  return { contentEnd, edits }
}

/**
 * Whether a task that starts with `#` at `offset` goes to a line of its own, so
 * that the line of the statement before it ends there too: on a line that is
 * kept it stays where it is written.
 */
function movesTaskAtHash(source: Source, offset: number): boolean {
  if (source.text[offset] !== "#") return false
  const { joined, verbatim } = findGanttCompleteKeptLines(source)
  const line = lineStartOf(source, offset)
  return !joined.has(line) && !verbatim.has(line)
}

/** Whether a character is a space, a tab, a U+2028, or a U+2029. */
function isSpaceOrLineSeparator(character: string): boolean {
  return isSpaceOrTab(character) || isLineSeparator(character)
}

/**
 * The text after the keyword of a statement whose whitespace at the start
 * mermaid.js leaves out of the figure (docs/compatibility.md, Texts after a
 * keyword that are drawn the same): a title, a date format, an axis format. Of
 * a title and an axis format, which are drawn, not where a declared
 * `white-space` draws it.
 * The name of a section is not one: texts that differ by their whitespace are
 * two sections, and not once they are printed alike. A tick interval is
 * matched against its whole text, so a space before it turns the ticks into
 * the default ones. A date format of `D` has another axis than the same text
 * with whitespace around it (ganttRenderer.ts, `makeGrid`), and a today marker
 * of `off` with whitespace around it draws the line of today. Another value of
 * a today marker is a style, which is applied the same without that
 * whitespace.
 */
function textAfterKeyword(
  source: Source,
  statement: GanttStatement,
): Node | null {
  switch (statement.type) {
    case "GanttTitleStatement":
    case "GanttAxisFormatStatement":
      return statement.value
    case "GanttDateFormatStatement":
      return textRead(source, ...statement.value.range).trim() === "D"
        ? null
        : statement.value
    case "GanttTodayMarkerStatement":
      return trimBlanks(textRead(source, ...statement.value.range)) === "off"
        ? null
        : statement.value
    default:
      return null
  }
}

/**
 * The edits that print the runs inside a dependency of a task as one space: the
 * `after` of a start and the `until` of an end, which mermaid.js reads as the
 * keyword and ids between spaces, so that the runs name the same tasks. A run
 * between two ids that holds a tab stays: a tab is no separator of ids
 * (docs/gantt.md, Task data).
 */
function dependencyRunEdits(
  source: Source,
  { items }: GanttTaskStatement,
): TextEdit[] {
  const { text } = source
  const edits: TextEdit[] = []
  // A task of more items has no start and no end.
  if (items.length > 3) return edits
  for (const [keyword, item] of [
    ["after", items.at(-2)],
    ["until", items.at(-1)],
  ] as const) {
    if (!item) continue
    const [from, to] = item.range
    if (!namesTasks(textRead(source, from, to), keyword)) continue
    // The characters that mermaid.js reads before `position`, without the runs.
    let read = 0
    for (let position = from; position < to;) {
      const next = skipRemoved(source, position)
      if (next > position) {
        position = next
        continue
      }
      let end = position
      while (end < to && isSpaceOrTab(text[end])) end++
      if (end === position) {
        read++
        position++
        continue
      }
      if (read <= keyword.length || !text.slice(position, end).includes("\t"))
        edits.push({ range: [position, end], replacement: " " })
      position = end
    }
  }
  return edits
}

/**
 * Whether the text of an item is the keyword of a dependency, whitespace, and
 * an id. Without an id the whitespace decides what mermaid.js reads: `after   !`
 * is a dependency on no task, and `after !` is a date.
 */
function namesTasks(read: string, keyword: string): boolean {
  if (!read.startsWith(keyword)) return false
  let first = keyword.length
  while (isSpaceOrTab(read[first])) first++
  return (
    first > keyword.length &&
    (isWordCharacter(read[first]) || read[first] === "-")
  )
}

/**
 * Whether the list of an `includes` or `excludes` statement has a U+FEFF
 * between its items. mermaid.js lowers the case of the whole list text before
 * it splits it, and a capital sigma becomes the final `ς` when the character
 * before it, skipping the characters that the conversion ignores, is a
 * letter: U+FEFF is ignored, so `ΑΒ` + U+FEFF + `Σ` ends in `ς`, while with a
 * space, or any other whitespace, the `Σ` stands alone and becomes `σ`. So a
 * list with a U+FEFF is printed as written (docs/gantt.md, Lists).
 */
function holdsCaseIgnoredSeparator(
  source: Source,
  statement: GanttStatement,
  end: number,
): boolean {
  if (
    statement.type !== "GanttIncludesStatement" &&
    statement.type !== "GanttExcludesStatement"
  ) {
    return false
  }
  const first = statement.items.at(0)
  if (first === undefined) return false
  return source.text.slice(first.range[0], end).includes("\uFEFF")
}

/** The gap rules of a statement, by the start of the atom after the gap. */
function statementRules(
  source: Source,
  statement: Exclude<GanttStatement, GanttAccDescrBlockStatement>,
  atoms: readonly Atom[],
  remainder: Atom | null,
): Map<number, GapRule> {
  switch (statement.type) {
    case "GanttTaskStatement":
      return taskRules(source, statement, atoms, remainder)
    case "GanttClickStatement":
      return clickRules(source, statement, atoms)
    case "GanttIncludesStatement":
    case "GanttExcludesStatement":
      return listRules(source, statement, atoms, remainder)
    case "GanttDateFormatStatement":
      return afterKeywordRules(statement.value.range[0], "space")
    case "GanttAxisFormatStatement":
    case "GanttTitleStatement":
      return afterKeywordRules(
        statement.value.range[0],
        titleGapRule(source, statement.value),
      )
    case "GanttTickIntervalStatement":
    case "GanttTodayMarkerStatement":
      return afterKeywordRules(statement.value.range[0], "single")
    case "GanttSectionStatement":
      return afterKeywordRules(statement.name.range[0], "single")
    case "GanttWeekdayStatement":
    case "GanttWeekendStatement":
      // The day is the last token of the statement.
      return afterKeywordRules(
        expectToken(
          findTokenEndingBefore(source, statement.range[1]),
          "the day of a `weekday` or `weekend` statement",
        ).range[0],
        "space",
      )
    case "GanttInclusiveEndDatesStatement":
      return new Map()
    case "GanttAccTitleStatement":
    case "GanttAccDescrStatement":
      return accessibilityRules(source, statement)
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/** The one rule of a statement of a keyword and its value or day: one space. */
function afterKeywordRules(
  valueStart: number,
  rule: GapRule,
): Map<number, GapRule> {
  return new Map<number, GapRule>([[valueStart, rule]])
}

/**
 * The rules of the line of a task: the `:` touches the description, whose
 * range keeps the whitespace before it, what follows the `:` stands after one
 * space, and a `,` touches what is before it and is followed by one space
 * where an item follows (docs/gantt.md, Task data). The whitespace of data
 * that holds only whitespace is one character (see `findBlankRemainder`).
 */
function taskRules(
  source: Source,
  statement: GanttTaskStatement,
  atoms: readonly Atom[],
  remainder: Atom | null,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const valueStarts = new Set(
    collectValueNodes(statement, ganttValueNodeTypes).map(
      (value) => value.range[0],
    ),
  )
  let afterComma = false
  let colonSeen = false
  let afterColon = false
  for (const atom of atoms.slice(1)) {
    if (remainder !== null && atom.start === remainder.start) {
      rules.set(atom.start, "none")
    } else if (afterColon) {
      // The first item, or the `,` of an empty first item.
      rules.set(atom.start, "space")
      afterColon = false
      afterComma =
        !valueStarts.has(atom.start) && source.text[atom.start] === ","
    } else if (valueStarts.has(atom.start)) {
      rules.set(atom.start, afterComma ? "space" : "none")
      afterComma = false
    } else {
      // The `:` and the `,` units of the data. A `,` after a `,` follows an
      // empty item, which keeps the space after the first of the two.
      rules.set(atom.start, afterComma ? "space" : "none")
      afterComma = source.text[atom.start] === ","
      if (!colonSeen) {
        colonSeen = true
        afterColon = true
        afterComma = false
      }
    }
  }
  return rules
}

/**
 * The starts of the atoms of a list before which a gap lies beside a `,` that
 * is left out. A U+2028 or U+2029 there goes with the `,`: once the `,` is
 * gone, the second formatting reads it as whitespace before an item or at the
 * end of the line (docs/gantt.md, Lists).
 */
function findGapsBesideLeftOutCommas(
  source: Source,
  atoms: readonly Atom[],
): ReadonlySet<number> {
  const { byStart } = respellingsOf(source)
  const starts = new Set<number>()
  let afterLeftOut = false
  for (const atom of atoms) {
    const leftOut = byStart.get(atom.start)?.text === ""
    if (leftOut || afterLeftOut) starts.add(atom.start)
    afterLeftOut = leftOut
  }
  return starts
}

/**
 * The rules of a list of `includes` or `excludes`: what is printed first after
 * the keyword stands after one space, a `,` touches the item before it, and an
 * item stands after one space, also after a `,` (docs/gantt.md, Lists). Nothing
 * stands before the place of a `,` that is left out. A list of whitespace only
 * keeps its separator and one character (see `findBlankRemainder`).
 */
function listRules(
  source: Source,
  statement: GanttIncludesStatement | GanttExcludesStatement,
  atoms: readonly Atom[],
  remainder: Atom | null,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const itemStarts = new Set(statement.items.map((item) => item.range[0]))
  // A `,` that is left out prints nothing, so one gap on its two sides holds
  // the space. Where a directive stands before it, the gap before it does (see
  // `findGanttListRespellings`).
  let afterDirective = false
  let isFirstPrinted = true
  for (const [index, atom] of atoms.slice(1).entries()) {
    const holdsDirective = source.text
      .slice(atoms[index].end, atom.start)
      .includes("%%")
    if (remainder !== null && atom.start === remainder.start) {
      rules.set(atom.start, "none")
    } else if (respellingsOf(source).byStart.get(atom.start)?.text === "") {
      rules.set(
        atom.start,
        holdsDirective ? (afterDirective ? "after" : "space") : "none",
      )
      afterDirective ||= holdsDirective
      continue
    } else if (afterDirective) {
      rules.set(atom.start, holdsDirective ? "after" : "none")
    } else if (itemStarts.has(atom.start) || isFirstPrinted) {
      rules.set(atom.start, "space")
    } else {
      const token = expectToken(
        findTokensBetween(source, atom.start, atom.end).at(0),
        "a `,` of a list",
      )
      expectValue(token, ",")
      rules.set(atom.start, "none")
    }
    afterDirective = false
    isFirstPrinted = false
  }
  return rules
}

/**
 * The rules of a click statement: its ids stand after one space, a `,`
 * touches the id before it and the id after it touches the `,`, since a space
 * ends the id text; each part stands after one space, and so does the name
 * of a call and the string of a link; the `(` touches the name, whose range
 * keeps the whitespace before it, and the arguments touch the parentheses,
 * which touch each other where the arguments are blank (docs/gantt.md, Click
 * statements).
 */
function clickRules(
  source: Source,
  statement: GanttClickStatement,
  atoms: readonly Atom[],
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const idStarts = new Set(
    statement.ids.filter((id) => id !== null).map((id) => id.range[0]),
  )
  const args = statement.call?.args
  let previousIsComma = false
  for (const [index, atom] of atoms.slice(1).entries()) {
    // The parts of the arguments, which comment lines split, take no space; a
    // part may start inside a token.
    if (args && args.range[0] <= atom.start && atom.start < args.range[1]) {
      rules.set(atom.start, "none")
      previousIsComma = false
      continue
    }
    const token = expectToken(
      findTokensBetween(source, atom.start, atom.end).at(0),
      "a token of a click statement",
    )
    const isPunctuator = token.type === "Punctuator"
    let rule: GapRule | undefined
    if (idStarts.has(atom.start)) {
      rule = previousIsComma ? "none" : "space"
    } else if (isPunctuator && token.value === ",") {
      rule = index === 0 ? "space" : "none"
    } else if (isPunctuator && (token.value === "(" || token.value === ")")) {
      rule = "none"
    } else {
      // A keyword (`call`, `href`), the name of a call, or the string of a link.
      rule = "space"
    }
    if (rule !== undefined) rules.set(atom.start, rule)
    previousIsComma = isPunctuator && token.value === ","
  }
  return rules
}
