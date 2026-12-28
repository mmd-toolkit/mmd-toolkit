import type {
  GanttAccDescrBlockStatement,
  GanttClickStatement,
  GanttExcludesStatement,
  GanttIncludesStatement,
  GanttStatement,
  GanttTaskStatement,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import type { MermaidAst } from "../parser.ts"
import { alignColon } from "./colon-columns.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutDescriptionBlock,
} from "./layout.ts"
import {
  isFollowedByDirectivesOnly,
  readsSpaceAfterSettingValue,
} from "./gap.ts"
import {
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  lineStartOf,
  spansKeptBreaks,
  staysOnOneLine,
  takesDirectivesOnOwnLine,
} from "./kept-lines.ts"
import {
  accessibilityRules,
  findCallRangeWithTrivia,
  normalizeCallArguments,
  spaceDirectivesEndingText,
  trimTextAfterKeyword,
  titleGapRule,
} from "./statement-rules.ts"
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
  isAtLineEnd,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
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
    findDirectivesBeforeNextStatement(source, statement) ?? statement.range[1]
  )
}

/**
 * Where a date format, an axis format, or a tick interval ends without the
 * directives that end it, where another statement follows on its line: they go
 * on a line of their own (docs/gantt.md, Statements one per line). The
 * whitespace before them is left out too, except where the whitespace beside
 * them is part of the value (see `keepsWhitespaceBesideDirectives`). Null
 * where they stay, as on a line that keeps its statements together.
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
  if (
    first === null ||
    staysOnOneLine(source, lineStartOf(source, first)) ||
    !takesDirectivesOnOwnLine(source, first)
  )
    return null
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
 * statement. A list on a later line keeps its first character on that line,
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
  // The lexer needs one character of whitespace after the colon of a task.
  return isAtLineEnd(source, end) ? { start, end: start + 1 } : null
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
 * The layout of a statement, from its start to `end` (the end of its range).
 *
 * - A statement written over several lines stands on one line where the
 *   lexer reads the line break as whitespace, which it does only right after
 *   a keyword and before a part of a statement (diagrams/gantt.md, The
 *   statement context). Trivia keeps structural click/day/list/accessibility
 *   gaps broken, with ordinary continuation columns; raw line values,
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
    return layoutGanttText(source, statement, statementEnd, colonSpaces)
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
  const formatsTriviaLines =
    statement.type === "GanttClickStatement" ||
    statement.type === "GanttWeekdayStatement" ||
    statement.type === "GanttWeekendStatement" ||
    statement.type === "GanttIncludesStatement" ||
    statement.type === "GanttExcludesStatement" ||
    statement.type === "GanttAccTitleStatement" ||
    statement.type === "GanttAccDescrStatement"
  // Trivia prevents joining, but ordinary structural gaps still use atoms.
  // Value columns, semicolon lines and removed-line regions stay written.
  if (
    (keepsLineBreaks &&
      (!formatsTriviaLines || holdsJoiningRegion(source, start, end))) ||
    holdsCaseIgnoredSeparator(source, statement, end)
  ) {
    return keptAsWritten(start, end)
  }
  const atoms = collectAtoms(
    source,
    start,
    textEnd,
    cutNodesAt(collectValueNodes(statement, ganttValueNodeTypes), textEnd),
    findCallArgumentsStretches(source, statement),
  )
  const text = textAfterKeyword(source, statement)
  trimTextAfterKeyword(
    source,
    atoms,
    text === null ? null : [text.range[0], Math.min(text.range[1], textEnd)],
    statement.type === "GanttTitleStatement" ? "collapsed" : "kept",
    undefined,
    statement.type !== "GanttDateFormatStatement",
  )
  // A statement that follows a date format or an axis format on its line moves
  // to a line of its own; what follows a title stays on its line.
  if (
    text !== null &&
    (statement.type !== "GanttTitleStatement" || isAtLineEnd(source, textEnd))
  )
    spaceDirectivesEndingText(source, atoms, statement, text.range[0], textEnd)
  if (statement.type === "GanttClickStatement") {
    normalizeCallArguments(source, atoms, statement.call?.args?.range ?? null)
  }
  if (statement.type === "GanttTaskStatement") {
    alignColon(source, statement, atoms, colonSpaces)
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
    outdented: new Set(),
    lineBreaks: listOnLaterLine ? "kept" : "joined",
  }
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
 * with whitespace around it (ganttRenderer.ts, `makeGrid`).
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
    default:
      return null
  }
}

/**
 * The arguments of a call with a comment or a directive among them, from the
 * `(` through the `)`, printed as written (see `findCallRangeWithTrivia`).
 */
function findCallArgumentsStretches(
  source: Source,
  statement: GanttStatement,
): Atom[] {
  const args =
    statement.type === "GanttClickStatement" ? statement.call?.args : null
  if (args === null || args === undefined) return []
  const call = findCallRangeWithTrivia(source, args)
  return call === null ? [] : [{ start: call[0], end: call[1] }]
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
 * The rules of a list of `includes` or `excludes`: the first item stands
 * after one space, a `,` touches what is before it, and an item stands after
 * one space, also after a `,` (docs/gantt.md, Lists). A list of whitespace
 * only keeps its separator and one character (see `findBlankRemainder`).
 */
function listRules(
  source: Source,
  statement: GanttIncludesStatement | GanttExcludesStatement,
  atoms: readonly Atom[],
  remainder: Atom | null,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const itemStarts = new Set(statement.items.map((item) => item.range[0]))
  for (const [index, atom] of atoms.slice(1).entries()) {
    if (remainder !== null && atom.start === remainder.start) {
      rules.set(atom.start, "none")
    } else if (itemStarts.has(atom.start) || index === 0) {
      rules.set(atom.start, "space")
    } else {
      const token = expectToken(
        findTokensBetween(source, atom.start, atom.end).at(0),
        "a `,` of a list",
      )
      expectValue(token, ",")
      rules.set(atom.start, "none")
    }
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
  const argsStart = statement.call?.args?.range[0]
  let previousIsComma = false
  for (const [index, atom] of atoms.slice(1).entries()) {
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
    } else if (atom.start === argsStart) {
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
