import type { ParserOptions } from "prettier"
import { doc, util } from "prettier"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import { maxOf } from "./collections.ts"
import { placeInPrinted } from "./directive-interior.ts"
import type { KeptLines } from "./kept-lines.ts"
import { lineEndOf, lineStartOf } from "./kept-lines.ts"
import { significantIndentationWidth } from "./lines.ts"
import { replaceInAtoms } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findTokensBetween,
  findTriviaBetween,
  isSpaceOrTab,
  isStructural,
} from "./source.ts"

const { printDocToString } = doc.printer

/**
 * The colons of the tasks of a section, lined up in one column: the judgment
 * that a Gantt chart and a user journey share (docs/gantt.md and
 * docs/journey.md, Task data).
 */

/** A task: a name, its colon, and its data. */
interface Task {
  readonly range: readonly [number, number]
  /** The name and the whitespace before the colon. */
  readonly description: { readonly range: readonly [number, number] }
}

/**
 * A task line whose colon the printer may move: the width of its name, the
 * column of its colon, whether its name is followed by more than one
 * whitespace character (or a tab) as padding, and the width of the line from
 * the colon on, as printed.
 */
export interface ColonRow<Statement> {
  readonly task: Statement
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

/**
 * The number of spaces before each colon that the printer moves, which put it
 * in its column, in the sections where a name has padding before its colon.
 * The first of `sections` is the tasks before the first `section`, empty or
 * not, and `columnOf` is the column that the colons of the rows that share one
 * go to.
 */
export function lineUpColons<Statement>(
  sections: readonly (readonly ColonRow<Statement>[])[],
  options: ParserOptions<MermaidAst>,
  columnOf: (rows: readonly ColonRow<Statement>[]) => number,
): Map<Statement, number> {
  const spaces = new Map<Statement, number>()

  /** Sets the column of the tasks of the sections, where every line fits. */
  function align(
    aligned: readonly (readonly ColonRow<Statement>[])[],
    column: number,
    depth: number,
  ): void {
    const indentWidth = depth * options.tabWidth
    const fits = aligned.every((section) =>
      section.every((row) => {
        const longer = indentWidth + column + row.widthFromColon
        return (
          longer <= options.printWidth ||
          longer <= indentWidth + row.column + row.widthFromColon
        )
      }),
    )
    if (!fits) return
    for (const section of aligned)
      for (const row of section) spaces.set(row.task, column - row.nameWidth)
  }

  // The tasks before the first section stand one level less deep.
  const [before, ...after] = withoutUnalignableSections(sections)
  if (isPadded(before)) align([before], columnOf(before), 1)
  const padded = after.filter(isPadded)
  const grouped = new Set<readonly ColonRow<Statement>[]>()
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
      const target = columnOf([...group, ...unchanged].flat())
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
    const members = [...group, ...unchanged]
    align(members, columnOf(members.flat()), 2)
  }
  return spaces
}

/**
 * Whether a section holds a line that stays as written with its colon not at
 * `column`, so that the colons of the section are not all in `column` once the
 * printer has moved the others.
 */
function holdsColonApartFrom<Statement>(
  section: readonly ColonRow<Statement>[],
  column: number,
): boolean {
  return section.some((row) => row.staysAsWritten && row.column !== column)
}

/** Whether a name of a section has padding before its colon. */
export function isPadded<Statement>(
  section: readonly ColonRow<Statement>[],
): boolean {
  return section.some((row) => row.padded)
}

/** Whether every name of a section is followed by one space. */
function isSingleSpaced<Statement>(
  section: readonly ColonRow<Statement>[],
): boolean {
  return section.every((row) => row.column - row.nameWidth === 1)
}

/** The width of the longest name of a section. */
export function longestName<Statement>(
  section: readonly ColonRow<Statement>[],
): number {
  return maxOf(section.map((row) => row.nameWidth))
}

/** The column that every row has for its colon, or null. */
function commonColumn<Statement>(
  rows: readonly ColonRow<Statement>[],
): number | null {
  const first = rows.at(0)
  return first !== undefined && rows.every((row) => row.column === first.column)
    ? first.column
    : null
}

/**
 * The groups whose colons the printer may line up: a group with no such task,
 * or where a name holds a tab, is left out, but the first group is kept in its
 * place, empty.
 */
function withoutUnalignableSections<Statement>(
  sections: readonly (readonly ColonRow<Statement>[])[],
): (readonly ColonRow<Statement>[])[] {
  return sections
    .map((rows) => (rows.some((row) => row.holdsTab) ? [] : rows))
    .filter((rows, index) => index === 0 || rows.length > 0)
}

/**
 * Whether a task starts its line once the diagram is printed. A statement before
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
 * The name from `from` to `nameEnd` as printed after `indentWidth` columns, the
 * indentation of the first line of the task, one item per line. A line break in
 * a name is in a directive, whose lines move or stay (docs/flowchart.md,
 * Directives).
 */
function printedName(
  source: Source,
  from: number,
  nameEnd: number,
  indentWidth: number,
  tabWidth: number,
): string[] {
  return placeInPrinted(
    " ".repeat(indentWidth) + source.text.slice(from, nameEnd),
    source,
    from,
    nameEnd,
    " ".repeat(significantIndentationWidth(tabWidth)),
    from,
  ).split("\n")
}

/**
 * The row of a task whose line the printer may align, or null. `indentWidth` is
 * the width of the indentation that the first line of the task gets,
 * `isNoName` says whether the diagram reads the text of the name, from `from`
 * to `nameEnd`, as something else once whitespace follows it, and `layOut`
 * lays out the task with the given spaces before its colon.
 */
export function readColonRow<Statement extends Task>(
  source: Source,
  task: Statement,
  kept: KeptLines,
  stays: KeptLines,
  indentWidth: number,
  options: ParserOptions<MermaidAst>,
  isNoName: (from: number, nameEnd: number) => boolean,
  layOut: (colonSpaces: ReadonlyMap<Statement, number>) => AtomLayout,
): ColonRow<Statement> | null {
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
  if (isNoName(from, nameEnd)) return null
  const padding = source.text.slice(nameEnd, colon)
  const name = printedName(source, from, nameEnd, indentWidth, options.tabWidth)
  // The colon stands after the last line of the name.
  const nameWidth = util.getStringWidth(name[name.length - 1]) - indentWidth
  const staysAsWritten = stays.verbatim.has(lineStartOf(source, task.range[0]))
  const dataEnd = findDataEnd(source, task, colon, kept)
  return {
    task,
    nameWidth,
    column: nameWidth + padding.length,
    padded: padding !== "" && padding !== " ",
    holdsTab: name.some((line) => line.includes("\t")),
    widthFromColon: staysAsWritten
      ? util.getStringWidth(source.text.slice(colon, dataEnd))
      : // The task with one space before its colon, less its name and that space,
        // and the comment or the directive after the data, as written.
        printedLineWidth(source, layOut(new Map([[task, 1]])), name, options) -
        nameWidth -
        1 +
        util.getStringWidth(source.text.slice(task.range[1], dataEnd)),
    staysAsWritten,
  }
}

/**
 * Where the text that is printed on the line of a task ends: the statements
 * after it on its line are printed on lines of their own, unless the line is one
 * whose statements stay together.
 */
function findDataEnd(
  source: Source,
  task: Task,
  colon: number,
  kept: KeptLines,
): number {
  let dataEnd = lineEndOf(source, colon)
  if (!kept.joined.has(lineStartOf(source, task.range[0]))) {
    const next = findTokensBetween(source, task.range[1], dataEnd).find(
      (token) => isStructural(source, token),
    )
    if (next !== undefined) dataEnd = next.range[0]
  }
  while (dataEnd > colon && isSpaceOrTab(source.text[dataEnd - 1])) dataEnd--
  return Math.max(dataEnd, task.range[1])
}

/**
 * The width of the printed line of a task that holds its colon, without the
 * indentation of the task: the line at which the last line of the name stands.
 */
function printedLineWidth(
  source: Source,
  layout: AtomLayout,
  name: readonly string[],
  options: ParserOptions<MermaidAst>,
): number {
  const { doc: printed } = printAtoms(source, layout, {
    statement: "",
    continuation: " ".repeat(significantIndentationWidth(options.tabWidth)),
  })
  const { formatted } = printDocToString(printed, {
    printWidth: Number.POSITIVE_INFINITY,
    tabWidth: options.tabWidth,
    useTabs: options.useTabs,
  })
  return util.getStringWidth(formatted.split("\n")[name.length - 1])
}

/**
 * Prints the whitespace between the name of a task and its colon as the spaces
 * that put the colon in its column, where `colonSpaces` has a number of them
 * for the task (docs/gantt.md and docs/journey.md, Task data).
 */
export function alignColon<Statement extends Task>(
  source: Source,
  task: Statement,
  atoms: Atom[],
  colonSpaces: ReadonlyMap<Statement, number>,
): void {
  const spaces = colonSpaces.get(task)
  if (spaces === undefined) return
  const [from, colon] = task.description.range
  let nameEnd = colon
  while (nameEnd > from && isSpaceOrTab(source.text[nameEnd - 1])) nameEnd--
  replaceInAtoms(source, atoms, [
    { range: [nameEnd, colon], replacement: " ".repeat(spaces) },
  ])
}
