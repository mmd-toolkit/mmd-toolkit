import type { GanttStatement, GanttTaskStatement } from "@mmd-toolkit/ast"
import type { Doc, ParserOptions } from "prettier"
import type { MermaidAst } from "../parser.ts"
import type { ColonRow } from "./colon-columns.ts"
import { lineUpColons, longestName, readColonRow } from "./colon-columns.ts"
import type { KeptLines } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import { findTriviaBetween } from "./source.ts"
import { toAsciiLowerCase } from "./layout.ts"
import { settingsDeclareWhiteSpace } from "./settings.ts"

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
 * written (`kept.verbatim`), where it does not start its printed line (a
 * directive before it on the same line stays on that line, and its width counts
 * in the name), where a directive touches its colon from the description's end,
 * or where its name is a keyword once the directives are taken out of it. A
 * task whose line a comment region joins to the next line is a task of its
 * section too, but the printer prints its line as written, so its colon stays
 * where it is; the colons of a section that holds one in another column
 * than the others get are lined up apart from the sections of that column (see
 * `holdsColonApartFrom`). A section where a printed name holds a tab is left as
 * it is: a tab reaches the next tab stop of the editor, so no width that
 * Prettier counts lines the colons up. The width of a name is the width as
 * printed, so a directive in the name counts, as the colons are lined up in the
 * text; the width of the line from the colon on is taken from the line that the
 * block prints where no colon is moved (see `readColonRow`). A
 * directive in a name can hold line breaks: the width of such a name is that of
 * its last printed line, less the indentation that the first line of a task has
 * (see `readColonRow`).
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
  lineOf: (task: GanttTaskStatement) => Doc | undefined,
): ReadonlyMap<GanttTaskStatement, number> {
  const cached = alignmentBySource.get(source)
  if (
    cached !== undefined &&
    cached.printWidth === options.printWidth &&
    cached.tabWidth === options.tabWidth
  )
    return cached.spaces
  const spaces =
    settingsDeclareWhiteSpace(source) === "none"
      ? alignTasks(
          findSections(source, statements, kept, stays, options, lineOf),
          options,
        )
      : new Map<GanttTaskStatement, number>()
  alignmentBySource.set(source, {
    printWidth: options.printWidth,
    tabWidth: options.tabWidth,
    spaces,
  })
  return spaces
}

/**
 * The spaces before the colons of a Gantt chart: in the sections with padding,
 * those that put each colon one space after the longest name that shares its
 * column, and one space after a name that touches its colon.
 */
function alignTasks(
  sections: readonly (readonly ColonRow<GanttTaskStatement>[])[],
  options: ParserOptions<MermaidAst>,
): Map<GanttTaskStatement, number> {
  const spaces = lineUpColons(
    sections,
    options,
    (rows) => longestName(rows) + 1,
  )
  for (const row of sections.flat())
    if (row.column === row.nameWidth && !spaces.has(row.task))
      spaces.set(row.task, 1)
  return spaces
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
  options: ParserOptions<MermaidAst>,
  lineOf: (task: GanttTaskStatement) => Doc | undefined,
): ColonRow<GanttTaskStatement>[][] {
  const sections: ColonRow<GanttTaskStatement>[][] = [[]]
  for (const statement of statements) {
    if (statement.type === "GanttSectionStatement") sections.push([])
    else if (statement.type === "GanttTaskStatement") {
      // The tasks before the first section stand one level deep, the others two.
      const indentWidth = (sections.length === 1 ? 1 : 2) * options.tabWidth
      const row = readColonRow(
        source,
        statement,
        kept,
        stays,
        indentWidth,
        options,
        {
          isNoName: (from, to) => isKeywordName(source, from, to),
          countsDirectives: true,
        },
        lineOf,
      )
      if (row !== null) sections.at(-1)!.push(row)
    }
  }
  return sections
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
 * Whether a name is a word that starts a statement once whitespace follows it:
 * with whitespace before the colon, the line would be that statement.
 */
function isKeywordName(source: Source, from: number, to: number): boolean {
  return keywordsThatTakeText.has(
    toAsciiLowerCase(withoutDirectives(source, from, to)),
  )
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
