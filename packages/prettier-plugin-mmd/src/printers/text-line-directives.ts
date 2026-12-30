/**
 * The blanks beside the directives and the comment of a title or a one-line
 * `accTitle` or `accDescr`, and at the end of such a line (docs/compatibility.md,
 * Blanks beside directives in titles and accessibility lines).
 */

import type { Node, Range } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import type { Atom } from "./atoms.ts"
import { printWithEdits, type TextEdit } from "./layout.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findFirstIndex,
  findStructuralToken,
  findTriviaBetween,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  skipRemoved,
  textRead,
  type Source,
} from "./source.ts"
import { collapseRuns, isReachedByWhiteSpace } from "./text-runs.ts"
import { lineEndOf } from "./kept-lines.ts"

/**
 * The diagram types whose lines this reaches. `"any"` says that the drawing is
 * also the same with any whitespace at the ends of a value; `"spaces"`, that it
 * is the same with spaces and tabs only.
 */
const lineBlanks: ReadonlyMap<string, "any" | "spaces"> = new Map([
  ["ArchitectureDiagram", "any"],
  ["C4Diagram", "spaces"],
  ["CynefinDiagram", "any"],
  ["GanttDiagram", "spaces"],
  ["GitgraphDiagram", "any"],
  ["InfoDiagram", "any"],
  ["JourneyDiagram", "spaces"],
  ["PacketDiagram", "any"],
  ["PieDiagram", "any"],
  ["QuadrantDiagram", "any"],
  ["RadarDiagram", "any"],
  ["RailroadDiagram", "any"],
  ["SequenceDiagram", "spaces"],
  ["TimelineDiagram", "spaces"],
  ["TreemapDiagram", "any"],
  ["TreeviewDiagram", "any"],
  ["UsecaseDiagram", "any"],
  ["VennDiagram", "spaces"],
  ["WardleyDiagram", "any"],
])

/**
 * The diagram types where a version that counts reads the `%%` of a comment on
 * such a line as a part of its text, so that a comment is content there. In a
 * gitGraph that holds for the accessibility lines only.
 */
const commentsReadAsText: ReadonlySet<string> = new Set([
  "C4Diagram",
  "GanttDiagram",
  "JourneyDiagram",
  "PieDiagram",
  "QuadrantDiagram",
  "SequenceDiagram",
  "TimelineDiagram",
  "VennDiagram",
])

/** The diagram types that draw no title. */
const titlesNotDrawn: ReadonlySet<string> = new Set([
  "ArchitectureDiagram",
  "RailroadDiagram",
])

/**
 * The diagram types whose layout prints a space before a directive of a title
 * where it touches the keyword or the directive before it.
 */
const spacedApartBodies: ReadonlySet<string> = new Set([
  "GanttDiagram",
  "JourneyDiagram",
  "TimelineDiagram",
  "VennDiagram",
])

/**
 * The diagram types where a version that counts shows the runs inside an
 * `accTitle` to a reader, in the tooltip of the figure, so that only the runs at
 * the ends of its value are changed (docs/compatibility.md, Runs of whitespace
 * in a text that are drawn the same).
 */
const keptAccTitleRuns: ReadonlySet<string> = new Set([
  "GanttDiagram",
  "GitgraphDiagram",
  "JourneyDiagram",
  "PieDiagram",
  "QuadrantDiagram",
  "SequenceDiagram",
  "UsecaseDiagram",
])

/**
 * The diagram types where a tab alone inside an `accTitle` is drawn as a space
 * is; elsewhere the tooltip shows it.
 */
const tabAsSpaceAccTitles: ReadonlySet<string> = new Set([
  "C4Diagram",
  "InfoDiagram",
  "TimelineDiagram",
])

/** A title or a one-line accessibility statement: from after its keyword or colon to the end of its line. */
interface TextLine {
  readonly range: Range
  /** Where the line breaks of a block start that are not printed. */
  readonly textEnd?: number
  readonly isAcc: boolean
  readonly isAccTitle: boolean
}

const linesOfSource = new WeakMap<Source, readonly TextLine[]>()

/** The atoms with the blanks of the titles and accessibility lines changed. */
export function spaceTextLineDirectives(
  source: Source,
  atoms: readonly Atom[],
): readonly Atom[] {
  const blanks = lineBlanks.get(source.root.body.type)
  if (blanks === undefined || atoms.length === 0) return atoms
  const from = atoms[0].start
  const to = atoms.at(-1)!.end
  const edits = findTextLines(source)
    .filter(({ range }) => range[0] < to && from < range[1])
    .flatMap((line) => lineEdits(source, line, blanks))
  return edits.length === 0
    ? atoms
    : atoms.map((atom) => withEdits(source, atom, edits))
}

/**
 * Whether a version that counts reads the `%%` of a comment on such a line of
 * the diagram as a part of its text.
 */
export function readsCommentAsText(source: Source, isAcc: boolean): boolean {
  const { type } = source.root.body
  return commentsReadAsText.has(type) || (isAcc && type === "GitgraphDiagram")
}

/**
 * Whether a title or an accessibility line holds a run of blanks that ends at
 * `offset` and is printed as one space.
 */
export function holdsTextLineBlank(source: Source, offset: number): boolean {
  const blanks = lineBlanks.get(source.root.body.type)
  if (blanks === undefined) return false
  return findTextLines(source)
    .filter(({ range }) => range[0] <= offset && offset <= range[1])
    .flatMap((line) => lineEdits(source, line, blanks))
    .some(
      ({ range: [start, end], replacement }) =>
        start < end && end === offset && replacement === " ",
    )
}

/**
 * The edits of the blanks of the text of a description block at `range` that is
 * printed as an `accDescr:` line, which are those of that line, so that a
 * second formatting changes nothing more. The line breaks from `textEnd` on,
 * between the directives that follow the text, are not printed.
 */
export function findBlockLineEdits(
  source: Source,
  range: Range,
  textEnd: number,
): TextEdit[] {
  const blanks = lineBlanks.get(source.root.body.type)
  return blanks === undefined
    ? []
    : lineEdits(
        source,
        { range, textEnd, isAcc: true, isAccTitle: false },
        blanks,
      )
}

/** The title and one-line accessibility statements of the diagram. */
function findTextLines(source: Source): readonly TextLine[] {
  let lines = linesOfSource.get(source)
  if (lines === undefined) {
    const found: TextLine[] = []
    traverseNodes(source.root, {
      enterNode(node: Node) {
        const line = readTextLine(source, node)
        if (line !== null) found.push(line)
      },
      leaveNode() {
        // The lines are collected on the way down.
      },
    })
    lines = found
    linesOfSource.set(source, lines)
  }
  return lines
}

/** The line of `node`, where it is a title or a one-line accessibility statement. */
function readTextLine(source: Source, node: Node): TextLine | null {
  const { type } = node
  const isTitle = type.endsWith("TitleStatement")
  if (!isTitle && !type.endsWith("AccDescrStatement")) return null
  const isAccTitle = type.endsWith("AccTitleStatement")
  const keyword = findStructuralToken(source, node.range[0])
  if (keyword === undefined) return null
  let start = keyword.range[1]
  if (!isTitle || isAccTitle) {
    const colon = findStructuralToken(source, start)
    if (colon === undefined) return null
    start = colon.range[1]
  }
  let end = Math.max(start, node.range[1])
  const limit = findSeparatingSemicolon(source, start) ?? source.text.length
  // A directive that holds a line break does not end the line.
  while (end < limit && !"\r\n".includes(source.text[end])) {
    const directive = findClosedDirectiveRangeStartingAt(source, end)
    end = directive === undefined ? end + 1 : directive[1]
  }
  const isAcc = isAccTitle || !isTitle
  return { range: [start, end], isAcc, isAccTitle }
}

/**
 * The offset of the first `;` after `start` on its line that separates a
 * statement from the next one, as one after a title of a sequence diagram does:
 * what follows it is no part of the line.
 */
function findSeparatingSemicolon(
  source: Source,
  start: number,
): number | undefined {
  const { tokens } = source.root
  const end = lineEndOf(source, start)
  // Walked from `start` and left at the first such `;`, so that a line of many
  // titles is not walked to its end from each of them.
  for (
    let index = findFirstIndex(tokens, ({ range }) => range[0] >= start);
    index < tokens.length && tokens[index].range[0] < end;
    index++
  ) {
    const { value, type, range } = tokens[index]
    if (
      value === ";" &&
      type === "Punctuator" &&
      !source.ignoredSemicolons.has(range[0])
    )
      return range[0]
  }
  return undefined
}

/** The edits of the blanks of one line. */
function lineEdits(
  source: Source,
  { range: [from, to], textEnd = to, isAcc, isAccTitle }: TextLine,
  blanks: "any" | "spaces",
): TextEdit[] {
  const trivia = findTriviaBetween(source, from, to)
  const unclosed = trivia.find((item) => "closed" in item && !item.closed)
  const end = unclosed === undefined ? to : unclosed.range[0]
  const read = textRead(source, from, Math.min(end, textEnd))
  const { type } = source.root.body
  const separatorRuns = findSeparatorRuns(source, trivia, from, end)
  if (
    trivia.length === 0 ||
    ["\n", "\r", "<"].some((c) => read.includes(c)) ||
    trivia.some((item) => isKeptDirective(source, item)) ||
    separatorRuns.some(
      (run) => !isPrintedAsSpace(source, trivia, run, [from, to]),
    ) ||
    holdsIgnoredSemicolon(source, from, to) ||
    isReachedByWhiteSpace(source, from, to)
  )
    return []
  const comments = readsCommentAsText(source, isAcc)
  // What the drawing reads nothing in: the directives that mermaid.js removes,
  // and a comment where no version reads it as text.
  const unread = trivia.filter((item) =>
    item.type === "Directive" ? item !== unclosed || !comments : !comments,
  )

  /** Whether nothing that is drawn stands at `[start, stop)`. */
  function holdsNothing(start: number, stop: number): boolean {
    return holdsOnlyTrivia(source, unread, start, stop)
  }

  // Whitespace other than spaces and tabs before a title is drawn in the types
  // that are the same with spaces and tabs only.
  const isBlankBesideLeading =
    blanks === "any" || isAcc ? isInlineWhitespace : isSpaceOrTab

  /** Whether the tooltip shows the run, so that it stays as written. */
  function isShown([start, stop]: Range): boolean {
    return (
      isAccTitle &&
      !holdsNothing(from, start) &&
      !holdsNothing(stop, to) &&
      (keptAccTitleRuns.has(type) ||
        (source.text.slice(start, stop) === "\t" &&
          !tabAsSpaceAccTitles.has(type)))
    )
  }

  // A U+2028 or a U+2029 between the text and the directives that end the line
  // is one space, whatever stands between those directives.
  const edits: TextEdit[] = separatorRuns
    .filter(
      ([start, stop]) =>
        blanks === "any" &&
        start !== from &&
        source.text.startsWith("%%{", stop) &&
        !trivia.some(({ range }) => range[1] === start),
    )
    .map((range) => ({ range, replacement: " " }))
  // The end of the line is read as one more item after the last one.
  const items = [...trivia.map((item) => item.range), [to, to] as Range]
  for (const [index, [start, stop]] of items.entries()) {
    const item = trivia.at(index)
    const runs: Range[] = []
    // A directive that is not closed takes the next line into the text, so the
    // whitespace before it is inside the text where the title is drawn.
    const before = findRun(
      source,
      from,
      start,
      -1,
      blanks,
      item !== undefined &&
        item === unclosed &&
        !isAcc &&
        titlesNotDrawn.has(type)
        ? () => true
        : holdsNothing,
      to,
    )
    if (before !== null) runs.push(before)
    // Nothing inside a comment changes, nor after a directive that is not
    // closed.
    const goesOn =
      item !== undefined && item.type === "Directive" && item !== unclosed
    if (goesOn) {
      // A comment that only directives stand before is one space after them,
      // whatever whitespace is written between.
      let next = stop
      while (next < to && isBlankBesideLeading(source.text[next])) next++
      const isLeading = holdsOnlyTrivia(source, trivia, from, start, (c) =>
        isBlankBesideLeading(c),
      )
      if (isLeading && startsComment(source, next))
        edits.push({ range: [stop, next], replacement: " " })
      else {
        const after = findRun(source, to, stop, 1, blanks, holdsNothing, from)
        if (after !== null) runs.push(after)
        // The layout of the line takes wide whitespace before a directive for
        // the start of the text, so it puts no space after such a directive.
        // Where that whitespace is removed, the directive starts the text and
        // the space is put here.
        else if (
          blanks === "any" &&
          isLeading &&
          holdsWideBlank(source, trivia, from, start) &&
          !holdsOnlyTrivia(source, trivia, stop, to) &&
          source.text.charAt(stop) !== ";"
        )
          edits.push({ range: [stop, stop], replacement: " " })
      }
    }
    for (const run of runs) {
      // A run beside a U+2028 or a U+2029 is printed by the layout of the line.
      if (isShown(run) || separatorRuns.some((other) => meets(run, other)))
        continue
      edits.push({ range: run, replacement: run[1] === to ? "" : " " })
    }
    if (item !== undefined && !goesOn) break
  }
  const found = merge(edits)
  // A line of directives only whose drawing needs the blanks at its end keeps
  // them, unless two blanks are left without them: one separates the keyword,
  // and the text needs another.
  // Where the layout puts a space before every directive of a title, two
  // directives are printed with two blanks however they are written.
  const printedBlanks = spacedApartBodies.has(type)
    ? trivia.length
    : found.filter(({ replacement }) => replacement === " ").length
  const keepsEnd =
    blanks === "spaces" &&
    holdsOnlyTrivia(source, trivia, from, to) &&
    printedBlanks < 2
  return keepsEnd ? found.filter(({ range }) => range[1] !== to) : found
}

/** Whether a `;` that the line rule ignores stands at `[from, to)`. */
function holdsIgnoredSemicolon(
  source: Source,
  from: number,
  to: number,
): boolean {
  // Only the line is walked: the `;` of the whole text, walked for each line,
  // would take time in the square of its length.
  for (let offset = from; offset < to; offset++) {
    if (source.ignoredSemicolons.has(offset)) return true
  }
  return false
}

/**
 * Whether whitespace other than spaces and tabs stands at `[from, to)` outside
 * `trivia`.
 */
function holdsWideBlank(
  source: Source,
  trivia: readonly { readonly range: Range }[],
  from: number,
  to: number,
): boolean {
  return !holdsOnlyTrivia(source, trivia, from, to, isSpaceOrTab)
}

/** Whether a comment starts at `offset`. */
function startsComment(source: Source, offset: number): boolean {
  return (
    source.text.startsWith("%%", offset) &&
    !source.text.startsWith("%%{", offset)
  )
}

/**
 * The runs of whitespace of `[from, to)` outside `trivia` that hold a U+2028 or
 * a U+2029.
 */
function findSeparatorRuns(
  source: Source,
  trivia: readonly { readonly range: Range }[],
  from: number,
  to: number,
): Range[] {
  const runs: Range[] = []
  let position = from
  while (position < to) {
    const start = position
    const item = trivia.find(({ range }) => range[0] === start)
    if (item !== undefined) {
      position = item.range[1]
      continue
    }
    let end = position
    while (end < to && isWhitespace(source.text[end])) end++
    if (source.text.slice(position, end).split("").some(isLineSeparator))
      runs.push([position, end])
    position = Math.max(end, position + 1)
  }
  return runs
}

/**
 * Whether the run that holds a U+2028 or a U+2029 is one that the layout of the
 * line prints as one space or leaves out: the run at the start of the text, and
 * a run that only directives and whitespace follow.
 */
function isPrintedAsSpace(
  source: Source,
  trivia: readonly { readonly range: Range }[],
  [start, stop]: Range,
  [from, to]: Range,
): boolean {
  return (
    start === from ||
    (holdsOnlyTrivia(source, trivia, stop, to) &&
      !trivia.some(
        ({ range }) => range[0] >= stop && startsComment(source, range[0]),
      ))
  )
}

/** Whether two ranges overlap or touch. */
function meets(a: Range, b: Range): boolean {
  return a[0] <= b[1] && b[0] <= a[1]
}

/**
 * Whether only whitespace and the directives and comments of `trivia` stand at
 * `[start, stop)`.
 */
function holdsOnlyTrivia(
  source: Source,
  trivia: readonly { readonly range: Range }[],
  start: number,
  stop: number,
  isBlank: (character: string) => boolean = isWhitespace,
): boolean {
  /** Whether only characters that `isBlank` takes stand at `[from, to)`. */
  function holdsBlanks(from: number, to: number): boolean {
    return source.text.slice(from, to).split("").every(isBlank)
  }

  let position = start
  for (const { range } of trivia) {
    if (range[1] <= position || range[0] >= stop) continue
    if (!holdsBlanks(position, range[0])) return false
    position = range[1]
  }
  return holdsBlanks(position, stop)
}

/**
 * Whether the item is a closed `%%{` that mermaid.js does not remove, such as
 * `%%{}%%`, which the oldest version that counts reads as text.
 */
function isKeptDirective(
  source: Source,
  item: { readonly type: string; readonly range: Range; closed?: boolean },
): boolean {
  return (
    item.type === "Directive" &&
    item.closed === true &&
    skipRemoved(source, item.range[0]) === item.range[0]
  )
}

/**
 * The run of blanks that starts at `at` and goes in `direction` up to `limit`,
 * or null where there is none. Whitespace other than spaces and tabs is in the
 * run only where the run reaches an end of the value and the drawing is the
 * same with any whitespace there.
 */
function findRun(
  source: Source,
  limit: number,
  at: number,
  direction: 1 | -1,
  blanks: "any" | "spaces",
  holdsNothing: (start: number, stop: number) => boolean,
  otherEnd: number,
): Range | null {
  /** The run of the characters that `isBlank` takes, from `at`. */
  function walk(isBlank: (character: string) => boolean): Range {
    let position = at
    while (
      position !== limit &&
      isBlank(source.text.charAt(direction === 1 ? position : position - 1))
    )
      position += direction
    return direction === 1 ? [at, position] : [position, at]
  }

  const whole = walk(isInlineWhitespace)
  const [start, stop] = whole
  const atEnd =
    direction === 1
      ? holdsNothing(otherEnd, start) || holdsNothing(stop, limit)
      : holdsNothing(limit, start) || holdsNothing(stop, otherEnd)
  const run = blanks === "any" && atEnd ? whole : walk(isSpaceOrTab)
  return run[0] === run[1] ? null : run
}

/**
 * The edits in source order, with those that overlap or repeat a range as one
 * edit.
 */
function merge(edits: readonly TextEdit[]): TextEdit[] {
  const merged: TextEdit[] = []
  for (const edit of edits.toSorted(
    (a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1],
  )) {
    const last = merged.at(-1)
    if (
      last !== undefined &&
      (edit.range[0] < last.range[1] || edit.range.join() === last.range.join())
    )
      merged[merged.length - 1] = {
        range: [last.range[0], Math.max(last.range[1], edit.range[1])],
        replacement: edit.replacement === "" ? "" : last.replacement,
      }
    else merged.push(edit)
  }
  return merged
}

/** The atom with the edits that lie in it in place of its own edits there. */
function withEdits(
  source: Source,
  atom: Atom,
  edits: readonly TextEdit[],
): Atom {
  if (atom.protectedPrefix === true) return atom
  // A doc with no edits is printed again from the source only where it is the
  // source with its runs as one space, which `collapseTextAtoms` prints again.
  if (
    atom.doc !== undefined &&
    atom.edits === undefined &&
    atom.doc !== collapseRuns(source.text.slice(atom.start, atom.end))
  )
    return atom
  // A removal of the blanks that end a line also reaches an atom that starts
  // among them; the rest of the run is in the gap before the atom.
  const inside = edits
    .map((edit) =>
      edit.replacement === "" &&
      edit.range[0] < atom.start &&
      atom.start < edit.range[1]
        ? { ...edit, range: [atom.start, edit.range[1]] as Range }
        : edit,
    )
    .filter(
      ({ range }) =>
        atom.start <= range[0] &&
        range[1] <= atom.end &&
        !(
          range[0] === range[1] &&
          !startsComment(source, range[0]) &&
          putsSpaceAt(atom, range[0])
        ),
    )
  if (inside.length === 0) return atom
  const kept = (atom.edits ?? []).filter(
    ({ range }) =>
      !inside.some(
        (edit) => range[0] < edit.range[1] && edit.range[0] < range[1],
      ),
  )
  const merged = [...kept, ...inside].sort(
    (a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1],
  )
  return {
    ...atom,
    doc: printWithEdits(source, [atom.start, atom.end], merged),
    edits: merged,
  }
}

/**
 * Whether the layout of the line puts the space before the text at `offset`
 * itself: in the gap before the atom, or by an insertion of the atom. No layout
 * puts one before a comment that touches a directive.
 */
function putsSpaceAt(atom: Atom, offset: number): boolean {
  return (
    offset === atom.start ||
    (atom.edits ?? []).some(
      ({ range }) => range[0] === offset && range[1] === offset,
    )
  )
}
