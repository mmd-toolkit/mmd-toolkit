import type { JourneyStatement, JourneyTaskStatement } from "@mmd-toolkit/ast"
import type { Doc, ParserOptions } from "prettier"
import type { MermaidAst } from "../parser.ts"
import type { ColonRow } from "./colon-columns.ts"
import {
  isPadded,
  lineUpColons,
  longestName,
  readColonRow,
} from "./colon-columns.ts"
import type { KeptLines } from "./kept-lines.ts"
import { toAsciiLowerCase } from "./layout.ts"
import { settingsDeclareWhiteSpace } from "./settings.ts"
import type { Source } from "./source.ts"
import { findTriviaBetween, isSpaceOrTab, textRead } from "./source.ts"
import { collapseRuns } from "./text-runs.ts"

/** What the printer does with the whitespace before the colons of a journey. */
export interface JourneyColons {
  /** The spaces before the colon of each task whose colon the printer sets. */
  readonly spaces: ReadonlyMap<JourneyTaskStatement, number>
  /** The tasks whose whitespace before the colon is printed as written. */
  readonly asWritten: ReadonlySet<JourneyTaskStatement>
}

/** The colons of each source, for the options used. */
const colonsBySource = new WeakMap<
  Source,
  JourneyColons & { readonly printWidth: number; readonly tabWidth: number }
>()

/**
 * The words that start a statement once whitespace follows them, so that a task
 * named by one of them has its colon against it: `title:5` is a task, and
 * `title :5` is a title (diagrams/journey.md, The statement context).
 */
const keywordsThatTakeText: ReadonlySet<string> = new Set(["title", "section"])

/**
 * Whether a space before the colon would make the task whose description stands
 * from `from` to `to` another statement. mermaid.js reads the description
 * without its directives, and any whitespace ends the keyword.
 */
export function isNamedByKeyword(
  source: Source,
  from: number,
  to: number,
): boolean {
  const name = textRead(source, from, to).trimEnd()
  return keywordsThatTakeText.has(toAsciiLowerCase(name))
}

/**
 * Whether the runs of spaces and tabs inside the description of a task are
 * printed as one space: mermaid.js keeps a run in the Db and draws the task
 * without it. They stay where the description holds a directive or a comment,
 * and in a journey that declares `white-space` (docs/journey.md, Task data).
 */
export function collapsesDescriptionRuns(
  source: Source,
  task: JourneyTaskStatement,
): boolean {
  const [from, to] = task.description.range
  return (
    settingsDeclareWhiteSpace(source) === "none" &&
    findTriviaBetween(source, from, to + 1).length === 0
  )
}

/**
 * Where the printer puts the colons of the tasks of a journey: as in a Gantt
 * chart, in the sections where a name has padding before its colon (see
 * `lineUpColons`), except that names that share a column and all have one width
 * have their colons touching them, since a journey writes its colon so
 * (docs/journey.md, Task data). The whitespace stays as written in a section
 * with padding whose colons are not moved, and before the colon of a task with
 * padding that is no part of its section's tasks. In a journey that declares
 * `white-space`, it stays as written before the colon of every task, since its
 * CSS may draw the whitespace.
 */
export function findJourneyColons(
  source: Source,
  statements: readonly JourneyStatement[],
  kept: KeptLines,
  stays: KeptLines,
  options: ParserOptions<MermaidAst>,
  lineOf: (task: JourneyTaskStatement) => Doc | undefined,
): JourneyColons {
  const cached = colonsBySource.get(source)
  if (
    cached !== undefined &&
    cached.printWidth === options.printWidth &&
    cached.tabWidth === options.tabWidth
  )
    return cached
  const sections = findSections(
    source,
    statements,
    kept,
    stays,
    options,
    lineOf,
  )
  const declaresWhiteSpace = settingsDeclareWhiteSpace(source) !== "none"
  const spaces = declaresWhiteSpace
    ? new Map<JourneyTaskStatement, number>()
    : lineUpColons(sections, options, columnOf)
  const asWritten = new Set<JourneyTaskStatement>()
  for (const section of sections.filter(isPadded))
    for (const row of section)
      if (!spaces.has(row.task)) asWritten.add(row.task)
  const rowTasks = new Set(sections.flat().map((row) => row.task))
  for (const statement of statements) {
    if (
      statement.type === "JourneyTaskStatement" &&
      (declaresWhiteSpace ||
        (!rowTasks.has(statement) && hasPadding(source, statement)))
    )
      asWritten.add(statement)
  }
  const colons = {
    spaces,
    asWritten,
    printWidth: options.printWidth,
    tabWidth: options.tabWidth,
  }
  colonsBySource.set(source, colons)
  return colons
}

/**
 * The column of the colons of rows that share one: one space after the longest
 * name, or touching the names where they all have one width.
 */
function columnOf(rows: readonly ColonRow<JourneyTaskStatement>[]): number {
  const width = longestName(rows)
  return rows.every((row) => row.nameWidth === width) ? width : width + 1
}

/**
 * The task lines of the journey that the printer may set the whitespace of, in
 * groups: the tasks before the first `section`, and the tasks of each
 * `section`.
 */
function findSections(
  source: Source,
  statements: readonly JourneyStatement[],
  kept: KeptLines,
  stays: KeptLines,
  options: ParserOptions<MermaidAst>,
  lineOf: (task: JourneyTaskStatement) => Doc | undefined,
): ColonRow<JourneyTaskStatement>[][] {
  const sections: ColonRow<JourneyTaskStatement>[][] = [[]]
  for (const statement of statements) {
    if (statement.type === "JourneySectionStatement") sections.push([])
    else if (
      statement.type === "JourneyTaskStatement" &&
      !runsOverLines(source, statement)
    ) {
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
          isNoName: (from, to) => isNamedByKeyword(source, from, to),
          countsDirectives: false,
          // The name as printed (see `collapsesDescriptionRuns`).
          printed: collapsesDescriptionRuns(source, statement)
            ? collapseRuns
            : undefined,
        },
        lineOf,
      )
      if (row !== null) sections.at(-1)!.push(row)
    }
  }
  return sections
}

/**
 * Whether a task runs over lines as an editor shows it: a line break in the
 * task, or a U+2028 or U+2029 in its description.
 */
function runsOverLines(source: Source, task: JourneyTaskStatement): boolean {
  const description = source.text.slice(...task.description.range)
  return (
    source.text.slice(...task.range).includes("\n") ||
    description.includes("\u2028") ||
    description.includes("\u2029")
  )
}

/**
 * Whether the description of a task has padding before its colon: two spaces or
 * tabs at least, or a tab. The whitespace before a directive that stands
 * between the description and the colon is not before the colon.
 */
function hasPadding(source: Source, task: JourneyTaskStatement): boolean {
  const [from, to] = task.description.range
  if (source.text[to] !== ":") return false
  let start = to
  while (start > from && isSpaceOrTab(source.text[start - 1])) start--
  const padding = source.text.slice(start, to)
  return padding !== "" && padding !== " "
}
