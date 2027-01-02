import type { Doc, ParserOptions } from "prettier"
import { doc, util } from "prettier"
import type { MermaidAst } from "../parser.ts"
import type { Atom } from "./atoms.ts"
import { maxOf } from "./collections.ts"
import { placeInPrinted } from "./directive-interior.ts"
import {
  findDirectiveSpacesBeforeColon,
  takesSpaceBetweenDirectives,
} from "./gap.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  holdsJoiningRegion,
  lineStartOf,
  takesDirectivesOnOwnLine,
} from "./kept-lines.ts"
import { significantIndentationWidth } from "./lines.ts"
import { replaceInAtoms } from "./layout.ts"
import type { TextEdit } from "./layout.ts"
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
  /** The width of the name as printed. */
  readonly nameWidth: number
  /**
   * The column of the colon as written, which says whether sections share a
   * column, and the width of the blanks before it.
   */
  readonly column: number
  readonly padding: number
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

/** What differs between the diagram types in which tasks share a column. */
export interface TaskRules {
  /**
   * Whether the diagram reads the text of a name, from `from` to `nameEnd`, as
   * something else once whitespace follows it.
   */
  readonly isNoName: (from: number, nameEnd: number) => boolean
  /**
   * Whether a task with a directive before it on its line, or at the end of its
   * name, is one of the tasks of its section.
   */
  readonly countsDirectives: boolean
  /** A name as printed, where the diagram changes it. */
  readonly printed?: (name: string) => string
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
  return section.every((row) => row.padding === 1)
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
 * The width of what is printed before a task on its line, or null where the
 * task does not start its printed line. A statement before it on its line, with
 * the directives and the comments around it, is printed on a line of its own,
 * unless the line is one whose statements stay together (see
 * `findGanttKeptLines`). With no statement before it, a directive that stands
 * before it on the line stays on its line, with one space after it where
 * whitespace follows it: its width is counted where `countsDirectives` says so.
 */
function widthBeforeOnPrintedLine(
  source: Source,
  offset: number,
  kept: KeptLines,
  countsDirectives: boolean,
): number | null {
  const lineStart = lineStartOf(source, offset)
  const before = findTokensBetween(source, lineStart, offset).filter((token) =>
    isStructural(source, token),
  )
  if (before.length > 0) {
    // A directive between the statement before it and the task goes on a line
    // of its own, or else moves to the line of the task, which then starts with
    // it.
    if (kept.joined.has(lineStart)) return null
    const directive = findTriviaBetween(
      source,
      before.at(-1)!.range[1],
      offset,
    ).find((item) => item.type === "Directive")
    return directive === undefined ||
      takesDirectivesOnOwnLine(source, directive.range[0])
      ? 0
      : null
  }
  let width = 0
  for (const item of findTriviaBetween(source, lineStart, offset)) {
    const text = source.text.slice(...item.range)
    if (!countsDirectives || item.type !== "Directive" || text.includes("\n"))
      return null
    width += util.getStringWidth(text)
    // One space follows it where whitespace does, or where it touches another
    // directive and a space is put between them.
    const end = item.range[1]
    if (
      isSpaceOrTab(source.text[end]) ||
      takesSpaceBetweenDirectives(source, end)
    )
      width++
  }
  return width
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
 * `line`, the last line of the name from `from` to the `:` at `colon`, with
 * the spaces that are added between the directives of the name.
 */
function withDirectiveSpaces(
  source: Source,
  line: string,
  from: number,
  colon: number,
): string {
  let nameEnd = colon
  while (nameEnd > from && isSpaceOrTab(source.text[nameEnd - 1])) nameEnd--
  // A directive of the name may hold a line feed, which ends the printed line.
  const lineStart = source.text.lastIndexOf("\n", nameEnd - 1) + 1
  let spaced = line
  // From the last one, so that a space does not move the places before it.
  for (const offset of findDirectiveSpacesBeforeColon(
    source,
    from,
    colon,
  ).toReversed()) {
    if (offset < lineStart) break
    const at = line.length - (nameEnd - offset)
    spaced = `${spaced.slice(0, at)} ${spaced.slice(at)}`
  }
  return spaced
}

/** The last line of a name with its text as `printed` prints it. */
function respellName(line: string, printed: (name: string) => string): string {
  const text = line.trimStart()
  return line.slice(0, line.length - text.length) + printed(text)
}

/**
 * The row of a task whose line the printer may align, or null. `indentWidth` is
 * the width of the indentation that the first line of the task gets, and
 * `lineOf` is the line that the block prints for the task where no colon is
 * moved, or undefined where the task does not start a line of the block.
 */
export function readColonRow<Statement extends Task>(
  source: Source,
  task: Statement,
  kept: KeptLines,
  stays: KeptLines,
  indentWidth: number,
  options: ParserOptions<MermaidAst>,
  { isNoName, countsDirectives, printed }: TaskRules,
  lineOf: (task: Statement) => Doc | undefined,
): ColonRow<Statement> | null {
  // A task whose name does not stand at the start of its printed line is left,
  // since its colon would not line up with the others. This also leaves the
  // whitespace that the line rule of mermaid.js may read (docs/gantt.md, Task
  // data): the rule reads the whitespace after a `:` that follows `style` or
  // `classDef`, a name holds no `:`, so a `:` before the colon of the task can
  // only come from a statement before it on the line.
  if (kept.verbatim.has(lineStartOf(source, task.range[0]))) return null
  const widthBefore = widthBeforeOnPrintedLine(
    source,
    task.range[0],
    kept,
    countsDirectives,
  )
  if (widthBefore === null) return null
  const [from, colon] = task.description.range
  // A directive that touches the colon ends the description before it.
  if (source.text[colon] !== ":") return null
  let nameEnd = colon
  while (nameEnd > from && isSpaceOrTab(source.text[nameEnd - 1])) nameEnd--
  if (
    nameEnd === from ||
    (!countsDirectives &&
      findTriviaBetween(source, from, nameEnd).some(
        (item) => item.range[1] === nameEnd,
      ))
  )
    return null
  if (isNoName(from, nameEnd)) return null
  const printedLine = lineOf(task)
  if (printedLine === undefined) return null
  const padding = source.text.slice(nameEnd, colon)
  const name = printedName(source, from, nameEnd, indentWidth, options.tabWidth)
  // The colon stands after the last line of the name.
  const written = name[name.length - 1]
  const spaced = withDirectiveSpaces(source, written, from, colon)
  const lastLine = printed === undefined ? spaced : respellName(spaced, printed)
  const nameWidth = widthBefore + util.getStringWidth(lastLine) - indentWidth
  // A task that goes on over a comment line is printed as written too.
  const staysAsWritten =
    stays.verbatim.has(lineStartOf(source, task.range[0])) ||
    holdsJoiningRegion(source, task.range[0], task.range[1], () => true)
  return {
    task,
    nameWidth,
    column:
      widthBefore + util.getStringWidth(written) - indentWidth + padding.length,
    padding: padding.length,
    padded: padding !== "" && padding !== " ",
    holdsTab: name.some((line) => (printed?.(line) ?? line).includes("\t")),
    // The line that the block prints, with whatever it puts after the data,
    // from the colon on.
    widthFromColon: widthFromColonOfLine(
      printedLine,
      name.length,
      lastLine,
      options,
    ),
    staysAsWritten,
  }
}

/**
 * The width of a line of the block that starts with a task, from the colon of
 * the task on: the colon is the first one after `lastNameLine`, the last line of
 * its name, which stands on line `nameLineCount`. The line of the block is not
 * indented as that line of the name is, so the name is looked for without the
 * whitespace before it.
 */
function widthFromColonOfLine(
  line: Doc,
  nameLineCount: number,
  lastNameLine: string,
  options: ParserOptions<MermaidAst>,
): number {
  const { formatted } = printDocToString(line, {
    printWidth: Number.POSITIVE_INFINITY,
    tabWidth: options.tabWidth,
    useTabs: options.useTabs,
  })
  const colonLine = formatted.split("\n")[nameLineCount - 1]
  const name = lastNameLine.trimStart()
  const nameEnd = colonLine.indexOf(name) + name.length
  return util.getStringWidth(colonLine.slice(colonLine.indexOf(":", nameEnd)))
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
  replaceInAtoms(source, atoms, colonEdits(source, task, colonSpaces))
}

/** The edit that `alignColon` makes, for a caller that has more of them. */
export function colonEdits<Statement extends Task>(
  source: Source,
  task: Statement,
  colonSpaces: ReadonlyMap<Statement, number>,
): TextEdit[] {
  const spaces = colonSpaces.get(task)
  if (spaces === undefined) return []
  const [from, colon] = task.description.range
  let nameEnd = colon
  while (nameEnd > from && isSpaceOrTab(source.text[nameEnd - 1])) nameEnd--
  return [{ range: [nameEnd, colon], replacement: " ".repeat(spaces) }]
}
