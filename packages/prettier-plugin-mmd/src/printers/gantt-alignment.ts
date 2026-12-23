import type { GanttStatement, GanttTaskStatement } from "@mmd-toolkit/ast"
import type { ParserOptions } from "prettier"
import { util } from "prettier"
import type { MermaidAst } from "../parser.ts"
import { maxOf } from "./collections.ts"
import type { KeptLines } from "./kept-lines.ts"
import { lineEndOf, lineStartOf } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findTokensBetween,
  findTriviaBetween,
  isSpaceOrTab,
  isStructural,
} from "./source.ts"
import { toAsciiLowerCase } from "./layout.ts"
import { settingsDeclareWhiteSpace } from "./settings.ts"

/**
 * A task line whose colon the printer may move: the width of its name, the
 * column of its colon, whether its name is followed by more than one
 * whitespace character (or a tab) as padding, and the width of the line from
 * the colon on.
 */
interface TaskRow {
  readonly task: GanttTaskStatement
  readonly nameWidth: number
  readonly column: number
  readonly padded: boolean
  /** Whether the name holds a tab, whose width is up to the editor. */
  readonly holdsTab: boolean
  readonly widthFromColon: number
  /**
   * Whether the printer prints the line as written, as it prints a line that
   * mermaid.js reads over several lines: its colon stays where it is.
   */
  readonly staysAsWritten: boolean
}

/** The places of the colons of the tasks of a chart, for the options used. */
interface Alignment {
  readonly printWidth: number
  readonly tabWidth: number
  /** The spaces before the colon of each task whose colon the printer sets. */
  readonly spaces: ReadonlyMap<GanttTaskStatement, number>
}

const alignmentBySource = new WeakMap<Source, Alignment>()

/**
 * The number of spaces that the printer puts before the colon of a task, which
 * put it in its column, for the tasks whose colons it moves: the tasks of a
 * section where a name has padding before its colon (more than one whitespace
 * character, or a tab), whether the colons are in one column or not
 * (docs/gantt.md, Task data). Mermaid keeps the whitespace before the colon in
 * the name of the task, and draws the same figure (docs/compatibility.md,
 * Texts after a keyword that are drawn the same).
 *
 * The column of such a section is one space after its longest name. The
 * sections with padding whose colons are all in one and the same column go
 * together: they share the column of one space after the longest of their
 * longest names, and a section whose colons are not all in one column is alone.
 * A section whose names are all followed by one space, with its colons in the
 * column of a group, is part of the group's longest name too, since it is what
 * a section with padding becomes when its padding goes, but its lines are not
 * changed. The tasks before the first `section` are a section of their own and
 * share nothing, as they stand one level less deep. A section is left as it is
 * where the aligned lines would be longer than `printWidth` and longer than
 * they are, which only a section whose colons are not all in one column can
 * come to: the colons of a group stand at least one space after its longest
 * name, so its lines only get shorter. A chart whose frontmatter or directives
 * declare `white-space` is left as it is, since its CSS may draw the
 * whitespace.
 *
 * A task is no part of a section's tasks where the diagram keeps its line as
 * written (`kept.verbatim`), where it does not start its printed line (see
 * `startsItsPrintedLine`), where its name ends with a directive, or where its
 * name is a keyword once the directives are taken out of it. A task whose line a comment region joins to the next line is a task of
 * its section too, but the printer prints its line as written, so its colon
 * stays where it is; the colons of a section that holds one in another column
 * than the others get are lined up apart from the sections of that column (see
 * `holdsColonApartFrom`). A section where a name holds a tab is left as it is:
 * a tab reaches the next tab stop of the editor, so no width that Prettier
 * counts lines the colons up. The width of a name, and of the rest of the task
 * up to the next statement on its line, is the width as written, so a directive
 * in the name counts, as the colons are lined up in the text. A directive in a name can hold line breaks: the lines
 * inside it are printed as written, so the width of such a name is counted from
 * the start of the line that holds the colon, less the indentation that the
 * first line of a task has (see `findNameWidth`).
 *
 * A name that touches its colon, and is in no section whose colons are moved,
 * gets one space before it: its column is one more than the width of its name.
 * Whether the colons of its section are lined up is no matter to it, since the
 * space neither moves another colon nor depends on a width (docs/gantt.md, Task
 * data). The tasks that are left as written, and the charts that declare
 * `white-space`, are left out as above.
 */
export function findColonSpaces(
  source: Source,
  statements: readonly GanttStatement[],
  kept: KeptLines,
  stays: KeptLines,
  options: ParserOptions<MermaidAst>,
): ReadonlyMap<GanttTaskStatement, number> {
  const cached = alignmentBySource.get(source)
  if (
    cached !== undefined &&
    cached.printWidth === options.printWidth &&
    cached.tabWidth === options.tabWidth
  )
    return cached.spaces
  const spaces = new Map<GanttTaskStatement, number>()
  alignmentBySource.set(source, {
    printWidth: options.printWidth,
    tabWidth: options.tabWidth,
    spaces,
  })
  if (settingsDeclareWhiteSpace(source) !== "none") return spaces

  /** Sets the column of the tasks of the sections, where every line fits. */
  function align(
    sections: readonly (readonly TaskRow[])[],
    column: number,
    depth: number,
  ): void {
    const indentWidth = depth * options.tabWidth
    const fits = sections.every((section) =>
      section.every((row) => {
        const longer = indentWidth + column + row.widthFromColon
        return (
          longer <= options.printWidth ||
          longer <= indentWidth + row.column + row.widthFromColon
        )
      }),
    )
    if (!fits) return
    for (const section of sections)
      for (const row of section) spaces.set(row.task, column - row.nameWidth)
  }

  const taskSections = findSections(
    source,
    statements,
    kept,
    stays,
    options.tabWidth,
  )
  // The tasks before the first section stand one level less deep.
  const [before, ...after] = withoutUnalignableSections(taskSections)
  if (isPadded(before)) align([before], longestName(before) + 1, 1)
  const padded = after.filter(isPadded)
  const grouped = new Set<readonly TaskRow[]>()
  for (const section of padded) {
    if (grouped.has(section)) continue
    const column = commonColumn(section)
    let group =
      column === null
        ? [section]
        : padded.filter((other) => commonColumn(other) === column)
    let unchanged =
      column === null
        ? []
        : after.filter(
            (other) =>
              !isPadded(other) &&
              isSingleSpaced(other) &&
              commonColumn(other) === column,
          )
    // A section with a line that stays as written, whose colon is not at the
    // column of the group, has its colons in more than one column once the
    // others are moved, so it is alone, as the second formatting finds it.
    for (;;) {
      const target = maxOf([...group, ...unchanged].map(longestName)) + 1
      const apart = group.filter((member) =>
        holdsColonApartFrom(member, target),
      )
      if (apart.length === 0) break
      group = group.filter((member) => !apart.includes(member))
      if (apart.includes(section)) {
        group = [section]
        unchanged = []
        break
      }
    }
    for (const member of group) grouped.add(member)
    align(group, maxOf([...group, ...unchanged].map(longestName)) + 1, 2)
  }
  for (const row of taskSections.flat())
    if (touchesItsColon(row) && !spaces.has(row.task)) spaces.set(row.task, 1)
  return spaces
}

/**
 * Whether a section holds a line that stays as written with its colon not at
 * `column`, so that the colons of the section are not all in `column` once the
 * printer has moved the others.
 */
function holdsColonApartFrom(
  section: readonly TaskRow[],
  column: number,
): boolean {
  return section.some((row) => row.staysAsWritten && row.column !== column)
}

/** Whether the colon of a row stands right after its name. */
function touchesItsColon(row: TaskRow): boolean {
  return row.column === row.nameWidth
}

/** Whether a name of a section has padding before its colon. */
function isPadded(section: readonly TaskRow[]): boolean {
  return section.some((row) => row.padded)
}

/** Whether every name of a section is followed by one space. */
function isSingleSpaced(section: readonly TaskRow[]): boolean {
  return section.every((row) => row.column - row.nameWidth === 1)
}

/** The width of the longest name of a section. */
function longestName(section: readonly TaskRow[]): number {
  return maxOf(section.map((row) => row.nameWidth))
}

/** The column that every row has for its colon, or null. */
function commonColumn(rows: readonly TaskRow[]): number | null {
  const first = rows.at(0)
  return first !== undefined && rows.every((row) => row.column === first.column)
    ? first.column
    : null
}

/**
 * The task lines of the chart that the printer may set the whitespace of, in
 * groups: the tasks before the first `section`, and the tasks of each `section`
 * (the first group is kept in its place, empty or not).
 */
function findSections(
  source: Source,
  statements: readonly GanttStatement[],
  kept: KeptLines,
  stays: KeptLines,
  tabWidth: number,
): TaskRow[][] {
  const sections: TaskRow[][] = [[]]
  for (const statement of statements) {
    if (statement.type === "GanttSectionStatement") sections.push([])
    else if (statement.type === "GanttTaskStatement") {
      // The tasks before the first section stand one level deep, the others two.
      const indentWidth = (sections.length === 1 ? 1 : 2) * tabWidth
      const row = toRow(source, statement, kept, stays, indentWidth)
      if (row !== null) sections.at(-1)!.push(row)
    }
  }
  return sections
}

/**
 * The groups whose colons the printer may line up: a group with no such task,
 * or where a name holds a tab, is left out, but the first group is kept in its
 * place, empty.
 */
function withoutUnalignableSections(
  sections: readonly (readonly TaskRow[])[],
): (readonly TaskRow[])[] {
  return sections
    .map((rows) => (rows.some((row) => row.holdsTab) ? [] : rows))
    .filter((rows, index) => index === 0 || rows.length > 0)
}

/**
 * The words that are keywords once whitespace follows them, so that a task
 * named by one of them has its colon against it: `title:T` is a task, and
 * `title :T` is a title (diagrams/gantt.md, Keywords and what follows them).
 * The lexer reads them in any case, and `href`, which needs a `"` after it, is
 * no such word.
 */
const keywordsThatTakeText: ReadonlySet<string> = new Set([
  "dateformat",
  "axisformat",
  "tickinterval",
  "includes",
  "excludes",
  "todaymarker",
  "title",
  "accdescription",
  "section",
  "click",
  "call",
])

/**
 * Whether a task starts its line once the chart is printed. A statement before
 * it on its line, with the directives and the comments around it, is printed on
 * a line of its own, unless the line is one whose statements stay together (see
 * `findGanttKeptLines`). With no statement before it, a comment or a directive
 * that stands before it on the line stays on its line.
 */
function startsItsPrintedLine(
  source: Source,
  offset: number,
  kept: KeptLines,
): boolean {
  const lineStart = lineStartOf(source, offset)
  const before = findTokensBetween(source, lineStart, offset).filter((token) =>
    isStructural(source, token),
  )
  if (before.length > 0) {
    // A directive between the statement before it and the task moves to the
    // line of the task, which then starts with it.
    return (
      !kept.joined.has(lineStart) &&
      !findTriviaBetween(source, before.at(-1)!.range[1], offset).some(
        (item) => item.type === "Directive",
      )
    )
  }
  return findTriviaBetween(source, lineStart, offset).length === 0
}

/**
 * The text of a name without its directives, which mermaid.js removes before it
 * reads the name (docs/gantt.md, Directives).
 */
function withoutDirectives(source: Source, from: number, to: number): string {
  let text = ""
  let at = from
  for (const item of findTriviaBetween(source, from, to)) {
    if (item.type !== "Directive" || item.range[1] > to) continue
    text += source.text.slice(at, item.range[0])
    at = item.range[1]
  }
  return text + source.text.slice(at, to)
}

/**
 * The width that puts a colon where it stands: that of the name from `from` to
 * `nameEnd`, or, where a directive in the name holds a line break, that of the
 * line of the colon up to `nameEnd`, which is printed as written, less the
 * indentation of the first line of the task.
 */
function findNameWidth(
  source: Source,
  from: number,
  nameEnd: number,
  indentWidth: number,
): number {
  const name = source.text.slice(from, nameEnd)
  const lastBreak = name.lastIndexOf("\n")
  return lastBreak === -1
    ? util.getStringWidth(name)
    : util.getStringWidth(name.slice(lastBreak + 1)) - indentWidth
}

/** The row of a task whose line the printer may align, or null. */
function toRow(
  source: Source,
  task: GanttTaskStatement,
  kept: KeptLines,
  stays: KeptLines,
  indentWidth: number,
): TaskRow | null {
  // A task whose name does not stand at the start of its printed line is left,
  // since its colon would not line up with the others. This also leaves the
  // whitespace that the line rule of mermaid.js may read (docs/gantt.md, Task
  // data): the rule reads the whitespace after a `:` that follows `style` or
  // `classDef`, a name holds no `:`, so a `:` before the colon of the task can
  // only come from a statement before it on the line.
  if (
    kept.verbatim.has(lineStartOf(source, task.range[0])) ||
    !startsItsPrintedLine(source, task.range[0], kept)
  )
    return null
  const [from, colon] = task.description.range
  // A directive that touches the colon ends the description before it.
  if (source.text[colon] !== ":") return null
  let nameEnd = colon
  while (nameEnd > from && isSpaceOrTab(source.text[nameEnd - 1])) nameEnd--
  // The whitespace beside a directive stays as it is (docs/gantt.md,
  // Directives).
  if (
    nameEnd === from ||
    findTriviaBetween(source, from, nameEnd).some(
      (item) => item.range[1] === nameEnd,
    )
  )
    return null
  // The name is a word that starts a statement once whitespace follows it:
  // with whitespace before the colon, the line would be that statement.
  if (
    keywordsThatTakeText.has(
      toAsciiLowerCase(withoutDirectives(source, from, nameEnd)),
    )
  )
    return null
  const padding = source.text.slice(nameEnd, colon)
  const nameWidth = findNameWidth(source, from, nameEnd, indentWidth)
  // The statements after the task on its line are printed on lines of their
  // own, unless the line is one whose statements stay together.
  let dataEnd = lineEndOf(source, colon)
  const lineStart = lineStartOf(source, task.range[0])
  if (!kept.joined.has(lineStart)) {
    const next = findTokensBetween(source, task.range[1], dataEnd).find(
      (token) => isStructural(source, token),
    )
    if (next !== undefined) dataEnd = next.range[0]
  }
  while (dataEnd > colon && isSpaceOrTab(source.text[dataEnd - 1])) dataEnd--
  return {
    task,
    nameWidth,
    column: nameWidth + padding.length,
    padded: padding !== "" && padding !== " ",
    holdsTab: source.text.slice(from, nameEnd).includes("\t"),
    widthFromColon: util.getStringWidth(source.text.slice(colon, dataEnd)),
    staysAsWritten: stays.verbatim.has(lineStartOf(source, task.range[0])),
  }
}
