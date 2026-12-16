import type {
  AgentflowFlowStatement,
  AgentflowName,
  C4BoundaryStatement,
  C4ElementStatement,
  C4RelationshipStatement,
  FlowchartLabel,
  FlowchartSubgraphStatement,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { traverseNodes, visitorKeys } from "@mmd-toolkit/parser"
import type { Atom, GapRule } from "./atoms.ts"
import type { TextEdit } from "./layout.ts"
import { printWithEdits, replaceInAtoms } from "./layout.ts"
import { printAsWritten } from "./lines.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findCoveringRange,
  findDirectiveEndingAt,
  findTriviaBetween,
  holdsRemoved,
  isSpaceOrTab,
  textRead,
} from "./source.ts"
import { findEqualRangeDash, writtenWithRespellings } from "./spelling.ts"
import {
  blankTextSlots,
  c4ArgumentFields,
  c4NamedTextFields,
  c4TextFields,
  textSlots,
} from "./text-slots.ts"

const holdsProperty = new WeakMap<Source, boolean>()

/** Whether the text of the diagram holds `white-space`, in any case. */
export function holdsWhiteSpaceProperty(source: Source): boolean {
  let holds = holdsProperty.get(source)
  if (holds === undefined) {
    holds =
      source.text.toLowerCase().includes("white-space") ||
      textRead(source, 0, source.text.length)
        .toLowerCase()
        .includes("white-space")
    holdsProperty.set(source, holds)
  }
  return holds
}

/**
 * Whether a run of spaces and tabs that stands between two words of a label
 * that mermaid.js splits at single spaces is drawn as one space: it holds a
 * space and no tab stands between two of its spaces. A run of tabs alone is
 * part of a word, and a tab between two spaces is a word of its own
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function isDrawnAsOneSpace(run: string): boolean {
  const parts = run.split(" ")
  return parts.length > 1 && parts.slice(1, -1).every((part) => part === "")
}

/**
 * Where the words of a label of an architecture diagram are in its characters,
 * as `[from, to)`: the part that mermaid.js draws, which it reads as
 * `ARCH_TITLE` is converted (`valueConverter.ts`): it takes the brackets off,
 * trims, takes one pair of outer quotes off where the text starts and ends with
 * the same quote, and trims again. A quote inside the text is a character of a
 * word, whatever stands beside it. `bracketed` tells that the characters hold
 * the brackets of the label (`[A B]`, `["A B"]`); otherwise they are the text
 * between them, which the string of a label in quotes holds.
 */
function findWords(
  characters: readonly string[],
  bracketed: boolean,
): readonly [number, number] {
  const opening = bracketed && characters[0] === "[" ? 1 : 0
  const closing =
    bracketed && characters[characters.length - 1] === "]"
      ? characters.length - 1
      : characters.length
  const [from, to] = trimmed(characters, opening, Math.max(opening, closing))
  if (
    from < to &&
    (characters[from] === '"' || characters[from] === "'") &&
    characters[to - 1] === characters[from]
  ) {
    return trimmed(characters, from + 1, Math.max(from + 1, to - 1))
  }
  return [from, to]
}

/**
 * The range `[from, to)` of the characters without the characters at its ends
 * that `String#trim` takes off.
 */
function trimmed(
  characters: readonly string[],
  from: number,
  to: number,
): readonly [number, number] {
  let start = from
  let end = to
  while (start < end && characters[start].trim() === "") start++
  while (end > start && characters[end - 1].trim() === "") end--
  return [start, end]
}

/**
 * The characters with each run of spaces and tabs replaced by one space, except
 * the runs that `keeps` tells to leave as written, given the start and the end
 * of the run.
 */
function replaceRuns(
  characters: readonly string[],
  keeps: (start: number, end: number) => boolean,
): string {
  let replaced = ""
  let index = 0
  while (index < characters.length) {
    if (!isSpaceOrTab(characters[index])) {
      replaced += characters[index]
      index++
      continue
    }
    let end = index
    while (end < characters.length && isSpaceOrTab(characters[end])) end++
    replaced += keeps(index, end) ? characters.slice(index, end).join("") : " "
    index = end
  }
  return replaced
}

/**
 * The text with each run of spaces and tabs replaced by one space. mermaid.js
 * keeps the runs of a text in the Db and draws the text without them
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function collapseRuns(text: string): string {
  return replaceRuns([...text], () => false)
}

/**
 * The label of a group, a service, or an edge of an architecture diagram with
 * each run of spaces and tabs replaced by one space, except a run between two
 * words that is not drawn as one space. mermaid.js draws a label word by word,
 * split at single spaces (see `isDrawnAsOneSpace`), and the words are what
 * stands between the brackets and the outer quotes (see `findWords`):
 * `bracketed` tells that the label is given with them.
 */
export function collapseLabelRuns(label: string, bracketed: boolean): string {
  const characters = [...label]
  const [from, to] = findWords(characters, bracketed)
  return replaceRuns(
    characters,
    (start, end) =>
      start > from &&
      end < to &&
      !isDrawnAsOneSpace(characters.slice(start, end).join("")),
  )
}

/**
 * The atom of a text with its runs of spaces and tabs printed as one space,
 * or the atom itself where it has none, or where the text is nothing but
 * spaces and tabs, or where the text stays as written (see
 * `staysAsWritten`), which a style that keeps the runs of a label can need
 * for every text of a diagram that holds `white-space`. An atom that has a
 * planned layout keeps it, with the runs of its text printed as one space.
 * What stands after the end of the text (see `findTextEnd`) stays as written:
 * the runs of the text are printed as one space by edits, so that the layout of
 * an atom that has edits (see `replaceInAtoms`) keeps them, and an atom that
 * has another layout, or is the label of an architecture diagram, stays as it
 * is. `label` tells that the atom is the label of a group, a service, or an
 * edge of an architecture diagram, with its brackets, whose words are drawn
 * one by one (see `collapseLabelRuns`).
 */
export function collapsedRunsAtom(
  source: Source,
  atom: Atom,
  options: {
    readonly printsBlankAsOne?: boolean
    readonly label?: boolean
  } = {},
): Atom {
  const textEnd = findTextEnd(source, atom.start, atom.end)
  if (textEnd.end < atom.end)
    return collapsedTextOfAtom(source, atom, textEnd, options)
  const text = writtenWithRespellings(source, atom.start, atom.end)
  if (collapseRuns(text) === " ") {
    return options.printsBlankAsOne === true &&
      text !== " " &&
      atom.doc === undefined
      ? { ...atom, doc: " " }
      : atom
  }
  if (staysAsWritten(source, atom.start, atom.end)) return atom
  const doc = collapseDoc(
    atom.doc ?? text,
    options.label === true
      ? (part) => collapseLabelRuns(part, true)
      : collapseRuns,
  )
  return doc === (atom.doc ?? text) ? atom : { ...atom, doc }
}

/**
 * `collapsedRunsAtom` for an atom with something after the end of its text at
 * `textEnd`: the edits of the runs inside the text are added to the edits that
 * the atom has, except those that reach a run that an edit of the atom
 * prints already.
 */
function collapsedTextOfAtom(
  source: Source,
  atom: Atom,
  { end: textEnd }: ReturnType<typeof findTextEnd>,
  options: { readonly printsBlankAsOne?: boolean; readonly label?: boolean },
): Atom {
  const text = source.text.slice(atom.start, textEnd)
  if (collapseRuns(text) === " ") {
    return options.printsBlankAsOne === true &&
      text !== " " &&
      atom.doc === undefined
      ? {
          ...atom,
          doc: [" ", printAsWritten(source, textEnd, atom.end)],
        }
      : atom
  }
  if (
    options.label === true ||
    (atom.doc !== undefined && atom.edits === undefined)
  )
    return atom
  const edits = atom.edits ?? []
  const collapses = editsBesides(
    edits,
    semicolonEndedTextEdits(source, atom.start, atom.end, true),
  )
  if (collapses.length === 0) return atom
  const all = [...edits, ...collapses].sort((a, b) => a.range[0] - b.range[0])
  return {
    ...atom,
    doc: printWithEdits(source, [atom.start, atom.end], all),
    edits: all,
  }
}

/**
 * Where the text at `[start, end)` ends, and what stands between its end and
 * the `;` that the line rule ignores and that ends it. The `;` ends the text
 * where only spaces, tabs, and directives stand after it: mermaid.js reads the
 * text without it, and no run of the text reaches it (docs/compatibility.md,
 * Runs of whitespace in a text that are drawn the same). The text then ends at
 * its last character that is no space or tab, and the spaces and tabs between
 * that character and the `;` are left out, whatever stands after the `;`, as
 * they are where nothing does (docs/compatibility.md, Lines that hold a `;`).
 * This is the one place that decides it.
 *
 * `semicolon` is the offset of that `;` and `blanks` the spaces and tabs before
 * it that are left out, none where the `;` touches the text or where nothing
 * but spaces and tabs stands before it. Where no such `;` ends the text, the
 * text ends at `end`, and `semicolon` and `blanks` are null. `isBlank` says
 * which characters stand as blanks after the `;`: spaces and tabs, and the
 * whitespace of a line that the diagram type leaves out at the end of a text
 * (a no-break space) where its printer does.
 */
export function findTextEnd(
  source: Source,
  start: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): {
  readonly end: number
  readonly semicolon: number | null
  readonly blanks: Range | null
} {
  let position = end
  for (;;) {
    while (position > start && isBlank(source.text[position - 1])) position--
    if (position > start && source.ignoredSemicolons.has(position - 1)) {
      const semicolon = position - 1
      let textEnd = semicolon
      while (textEnd > start && isSpaceOrTab(source.text[textEnd - 1]))
        textEnd--
      return textEnd === start || textEnd === semicolon
        ? { end: semicolon, semicolon, blanks: null }
        : { end: textEnd, semicolon, blanks: [textEnd, semicolon] }
    }
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] < start)
      return { end, semicolon: null, blanks: null }
    position = directive.range[0]
  }
}

/**
 * The `;` that the line rule ignores and that ends the text of a value at
 * `range`, and where the value ends, which is where what follows the `;` ends:
 * blanks and directives (see `findTextEnd`). The tree holds that tail in the
 * value where whitespace follows the last directive, and leaves it out where
 * nothing does, so a layout that decides how the text is printed on the text
 * alone, `[range[0], semicolon)`, prints the line the same with and without
 * the whitespace at its end (docs/compatibility.md, Lines that hold a `;`).
 * Null where no such `;` ends the text.
 */
export function findSemicolonTail(
  source: Source,
  [from, to]: Range,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): { readonly semicolon: number; readonly end: number } | null {
  const { semicolon } = findTextEnd(source, from, to, isBlank)
  return semicolon === null ? null : { semicolon, end: to }
}

/**
 * Whether the statement is a `title`, an `accTitle:`, or an `accDescr:` line: a
 * keyword and a text that runs to the end of its line, which the formatter
 * trims at its end (see `findTextEnd`). A unit that a diagram printer makes of
 * several statements has no type and is none.
 */
export function isTextLine(statement: { readonly type?: string }): boolean {
  return (
    statement.type?.endsWith("TitleStatement") === true ||
    statement.type?.endsWith("AccDescrStatement") === true
  )
}

/**
 * The edits of `added` that reach no range that an edit of `edits` replaces.
 */
export function editsBesides(
  edits: readonly TextEdit[],
  added: readonly TextEdit[],
): TextEdit[] {
  return added.filter(
    (edit) =>
      !edits.some(
        (other) =>
          other.range[0] < edit.range[1] && edit.range[0] < other.range[1],
      ),
  )
}

/**
 * The edits that print a text at `[start, end)` that a `;` that the line rule
 * ignores may end (see `findTextEnd`): the blanks before the `;` and what
 * stands after it as `ignoredSemicolonEdits` says, and the runs of spaces and
 * tabs inside the text as `collapseRunEdits` says. `collapsesRuns` is false
 * for a text whose runs stay as written, which still has the runs before the
 * directives that end it printed as one space. This is the one place that
 * decides what a text that the `;` ends prints, in a line and in a block.
 */
export function semicolonEndedTextEdits(
  source: Source,
  start: number,
  end: number,
  collapsesRuns: boolean,
): TextEdit[] {
  return [
    ...ignoredSemicolonEdits(source, start, end),
    ...collapseRunEdits(
      source,
      start,
      end,
      collapsesRuns ? "all" : "beforeEnd",
    ),
  ]
}

/**
 * The edits that print the blanks around the `;` that the line rule ignores and
 * that ends the text at `[start, end)` (see `findTextEnd`) as they are printed
 * where nothing but that `;` follows the text: the spaces and tabs before it
 * are left out, and what stands after it, up to `end`, is printed as
 * `semicolonTailEdits` says. None where no such `;` ends the text. A layout
 * whose text keeps its runs uses them for what stands outside the text.
 */
export function ignoredSemicolonEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  const { semicolon, blanks } = findTextEnd(source, start, end)
  return [
    ...(blanks === null ? [] : [{ range: blanks, replacement: "" }]),
    ...(semicolon === null ? [] : semicolonTailEdits(source, semicolon, end)),
  ]
}

/**
 * The edits that print what stands from the `;` at `semicolon` that ends a
 * text (see `findTextEnd`) to `end` as it is printed where nothing but that
 * `;` follows the text: a run of blanks before a directive is one space, and
 * the run at the end of the range is left out where the line ends there and is
 * one space where a directive or a comment starts there (`isBlank` is the one
 * of `findTextEnd`). A character of another kind that follows the range, such as
 * a U+2028 or a U+2029 that is part of the text, leaves the run as written.
 */
export function semicolonTailEdits(
  source: Source,
  semicolon: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): TextEdit[] {
  const edits: TextEdit[] = []
  let position = semicolon + 1
  while (position < end) {
    let blanksEnd = position
    while (blanksEnd < end && isBlank(source.text[blanksEnd])) blanksEnd++
    if (blanksEnd === end) {
      const next = source.text[end]
      const replacement =
        next === undefined || next === "\n" || next === "\r"
          ? ""
          : source.text.startsWith("%%", end)
            ? " "
            : null
      if (replacement !== null && blanksEnd > position)
        edits.push({ range: [position, blanksEnd], replacement })
      break
    }
    if (blanksEnd > position)
      edits.push({ range: [position, blanksEnd], replacement: " " })
    const directive =
      findTriviaBetween(source, blanksEnd, blanksEnd + 1).find(
        (item) => item.type === "Directive" && item.range[0] === blanksEnd,
      )?.range ?? findClosedDirectiveRangeStartingAt(source, blanksEnd)
    if (directive === undefined) break
    position = directive[1]
  }
  return edits
}

/**
 * The nodes of `nodes` with each one that ends after `end` cut there: the node
 * that holds the text of a statement, where the `;` that ends the text stands
 * at `end` and what follows it is printed apart (see `appendSemicolonTail`).
 */
export function cutNodesAt(nodes: readonly Node[], end: number): Node[] {
  return nodes.map((node) =>
    node.range[1] > end ? { ...node, range: [node.range[0], end] } : node,
  )
}

/**
 * Ends the atoms of a statement, or of a line of an ishikawa diagram, with the
 * `;` that the line rule ignores and that ends its text, and what follows it up
 * to `tail.end` (see `findSemicolonTail`): the `;` stands against the text, and
 * what follows it is printed as `semicolonTailEdits` says. The layout makes the
 * atoms of the text before the `;` alone, so that the text is printed as it is
 * where nothing follows the `;`.
 */
export function appendSemicolonTail(
  source: Source,
  atoms: Atom[],
  rules: Map<number, GapRule>,
  tail: { readonly semicolon: number; readonly end: number },
): void {
  atoms.push({ start: tail.semicolon, end: tail.end })
  replaceInAtoms(
    source,
    atoms,
    semicolonTailEdits(source, tail.semicolon, tail.end),
  )
  rules.set(tail.semicolon, "none")
}

/**
 * Where the part of the text at `[start, end)` ends that the directives at its
 * end do not end: the offset after the last character that is no space or tab
 * before the first of the directives that touch the end of the text with only
 * spaces and tabs between them, or `end` where none does. A directive at the
 * start of the text is no such directive.
 */
function findHeadEnd(source: Source, start: number, end: number): number {
  let headEnd = end
  let position = end
  for (;;) {
    while (position > start && isSpaceOrTab(source.text[position - 1]))
      position--
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] <= start) break
    position = directive.range[0]
    headEnd = position
  }
  while (headEnd > start && isSpaceOrTab(source.text[headEnd - 1])) headEnd--
  return headEnd
}

/**
 * What decides the runs of the text at `[start, end)`, which a `;` that the
 * line rule ignores may end (see `findTextEnd`): where the text ends, where its
 * head ends, and whether the text keeps its runs as written. The head is the
 * text without the directives that end it where a `;` ends it: mermaid.js
 * removes a directive before it reads the line, so the text is printed as the
 * line without the `;` and what follows it is, which ends with those
 * directives, and they are no mark of the text (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same). `keeps` is true where the text
 * holds a character that keeps its runs or a mark in its head, `keepsHead`
 * where it holds a mark in its head only.
 */
function readRunsOfText(
  source: Source,
  start: number,
  end: number,
): {
  readonly textEnd: number
  readonly headEnd: number
  readonly keeps: boolean
  readonly keepsHead: boolean
} {
  const { end: textEnd, semicolon } = findTextEnd(source, start, end)
  const headEnd =
    semicolon === null ? textEnd : findHeadEnd(source, start, textEnd)
  const text = source.text.slice(start, textEnd)
  const keepsHead =
    holdsRemoved(source, start, headEnd) ||
    findTriviaBetween(source, start, headEnd).length > 0
  const keepsCharacters =
    text.includes("<") ||
    holdsWhiteSpaceProperty(source) ||
    [...text].some(
      (character) =>
        character === "\n" ||
        character === "\r" ||
        character === "\u2028" ||
        character === "\u2029",
    )
  return {
    textEnd,
    headEnd,
    keeps: keepsCharacters || keepsHead,
    keepsHead: !keepsCharacters && keepsHead,
  }
}

/**
 * Whether the text at `[start, end)` stays as written: it holds a comment, a
 * directive, or a `;` that the line rule ignores, a line break, or a U+2028 or
 * U+2029, which are characters of the text and mark where a rule of
 * mermaid.js reads the line, or a `<`, which may start an HTML tag that keeps
 * the whitespace (`<pre>`), or the diagram holds `white-space`. What stands
 * after the end of the text (see `findTextEnd`) is no mark of it, and nor is a
 * directive that ends it where a `;` ends it (see `readRunsOfText`).
 */
export function staysAsWritten(
  source: Source,
  start: number,
  end: number,
): boolean {
  return readRunsOfText(source, start, end).keeps
}

/**
 * The edits that print each run of spaces and tabs at `[start, end)` as one
 * space, or none where the text stays as written (see `collapsedRunsAtom`). A
 * layout that makes its own edits to a text uses them for the part of the text
 * that the atom-wide collapse cannot reach: a text that a directive ends. Where
 * a `;` that the line rule ignores ends the text, the runs before the
 * directives that end it are one space also where the text stays as written
 * for a mark in its head (see `readRunsOfText`), and `runs` `"beforeEnd"` tells
 * that these are the only runs that are printed as one space, for a text whose
 * runs stay as written.
 */
export function collapseRunEdits(
  source: Source,
  start: number,
  end: number,
  runs: "all" | "beforeEnd" = "all",
): TextEdit[] {
  const { textEnd, headEnd, keeps, keepsHead } = readRunsOfText(
    source,
    start,
    end,
  )
  if (keeps && !keepsHead) return []
  const edits: TextEdit[] = []
  let position = keeps || runs === "beforeEnd" ? headEnd : start
  while (position < textEnd) {
    if (!isSpaceOrTab(source.text[position])) {
      position++
      continue
    }
    let runEnd = position
    while (runEnd < textEnd && isSpaceOrTab(source.text[runEnd])) runEnd++
    edits.push({ range: [position, runEnd], replacement: " " })
    position = runEnd
  }
  return edits
}

/**
 * The doc with the runs of spaces and tabs in its strings printed as one. It
 * reaches the strings and the arrays of the doc only, and not the contents of
 * its commands, which `utils.mapDoc` of `prettier/doc` would also reach: a
 * layout puts text that stays as written inside a command, such as the text
 * that a railroad-beta call ignores: `r = terminal(%%{!  }%% "a");` keeps both
 * spaces of `%%{!  }%%`, which `mapDoc` would print as one.
 */
function collapseDoc(doc: Doc, collapse: (text: string) => string): Doc {
  if (typeof doc === "string") {
    const collapsed = collapse(doc)
    return collapsed === doc ? doc : collapsed
  }
  if (Array.isArray(doc)) {
    const parts = doc.map((part) => collapseDoc(part, collapse))
    return parts.every((part, index) => part === doc[index]) ? doc : parts
  }
  return doc
}

/**
 * The fields of the nodes of a diagram that hold a text whose runs of spaces
 * and tabs are printed as one space, by the type of the node that has the
 * field (see `textSlots`).
 */
export type TextSlots = Readonly<Record<string, readonly string[]>>

/** A text found in the tree: its range, and what decides how it is collapsed. */
interface FoundText {
  readonly range: Range
  /** Whether a text of spaces and tabs only is one space. */
  readonly blank: boolean
  /**
   * Whether the text is the label of an architecture diagram, which mermaid.js
   * draws word by word.
   */
  readonly label?: boolean
}

interface Texts {
  /** The ranges of the texts, in source order and disjoint. */
  readonly ranges: readonly Range[]
  /**
   * The starts of the ranges where a text of spaces and tabs only is one
   * space.
   */
  readonly blanks: ReadonlySet<number>
  /**
   * The starts of the ranges of the labels of an architecture diagram, whose
   * runs of spaces and tabs between words may stay (see `collapseLabelRuns`).
   */
  readonly labels: ReadonlySet<number>
}

const textsOfSource = new WeakMap<Source, Texts>()

/**
 * The texts of the tree that `textSlots` and `blankTextSlots` list: of two
 * nested texts, the outer one, and none over several lines, whose lines keep
 * their columns.
 */
function findTexts(source: Source): Texts {
  let texts = textsOfSource.get(source)
  if (texts === undefined) {
    const found: FoundText[] = []
    collectTexts(source, source.root, found)
    found.sort((a, b) => a.range[0] - b.range[0] || b.range[1] - a.range[1])
    const ranges: Range[] = []
    const blanks = new Set<number>()
    const labels = new Set<number>()
    for (const { range, blank, label } of found) {
      if (
        (ranges.length === 0 || range[0] >= ranges[ranges.length - 1][1]) &&
        !source.text
          .slice(range[0], findTextEnd(source, range[0], range[1]).end)
          .includes("\n")
      ) {
        ranges.push(range)
        if (blank) blanks.add(range[0])
        if (label === true) labels.add(range[0])
      }
    }
    texts = { ranges, blanks, labels }
    textsOfSource.set(source, texts)
  }
  return texts
}

/**
 * Records the ranges of the texts among the arguments of a C4 statement: a
 * string or a bare literal at the place of a text, and a named attribute of a
 * text at its own place (see `c4ArgumentFields`).
 */
function collectC4Texts(
  node: C4BoundaryStatement | C4ElementStatement | C4RelationshipStatement,
  found: FoundText[],
): void {
  const fields = c4ArgumentFields[node.keyword]
  node.arguments.forEach((argument, index) => {
    const field = fields[index]
    if (argument === null || field === undefined) return
    if (
      (argument.type === "StringLiteral" || argument.type === "C4Literal") &&
      c4TextFields.has(field)
    ) {
      found.push({ range: argument.range, blank: false })
    } else if (
      argument.type === "C4NamedAttribute" &&
      c4NamedTextFields.has(field) &&
      argument.key?.value === field
    ) {
      found.push({ range: argument.value.range, blank: false })
    }
  })
}

interface SubgraphFacts {
  /** The ids that a data block (`S@{ … }`) is written for. */
  readonly dataIds: ReadonlySet<string>
  /** Whether a data block is written for an id that mermaid.js generates. */
  readonly generatedId: boolean
  /** Whether the diagram can draw the lanes of a swimlane diagram. */
  readonly swimlane: boolean
}

const subgraphFactsOfSource = new WeakMap<Source, SubgraphFacts>()

/**
 * What decides how mermaid.js draws the titles of the subgraphs of a diagram
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same): a data block written for the id of a subgraph (`S@{ view: collapsed }`
 * draws it as a collapsed group, and mermaid.js names a subgraph whose name
 * holds whitespace `subGraph0`, `subGraph1`, and so on), and a diagram that
 * names `swimlane`, which is the header of a swimlane diagram and the value of
 * the `layout` setting that draws the lanes of any flowchart; a setting can be
 * written in the frontmatter and in a directive.
 */
function findSubgraphFacts(source: Source): SubgraphFacts {
  let facts = subgraphFactsOfSource.get(source)
  if (facts === undefined) {
    const dataIds = new Set<string>()
    collectDataIds(source, source.root, dataIds)
    facts = {
      dataIds,
      generatedId: [...dataIds].some(isGeneratedSubgraphId),
      swimlane: source.text.toLowerCase().includes("swimlane"),
    }
    subgraphFactsOfSource.set(source, facts)
  }
  return facts
}

/** Whether the id is one that mermaid.js generates for a subgraph: `subGraph0`. */
function isGeneratedSubgraphId(id: string): boolean {
  const digits = id.slice("subGraph".length)
  return (
    id.startsWith("subGraph") &&
    digits.length > 0 &&
    [...digits].every((character) => character >= "0" && character <= "9")
  )
}

/** Records the ids of the vertices that carry a data block. */
function collectDataIds(source: Source, node: Node, ids: Set<string>): void {
  traverseNodes(node, {
    enterNode(item) {
      if (item.type === "FlowchartVertex" || item.type === "AgentflowVertex") {
        const data = (item as { readonly data?: unknown }).data
        if (Array.isArray(data) ? data.length > 0 : data != null) {
          ids.add(source.text.slice(...item.id.range))
        }
      }
    },
    leaveNode() {
      // The ids are collected on the way down.
    },
  })
}

/**
 * Records the range of the title of a subgraph, or of a flow of an agentflow
 * diagram, where mermaid.js draws it without a width: a title that is not a
 * markdown string, of a subgraph with no data block, in a diagram that does not
 * name `swimlane`. The three others, a markdown title, a collapsed group, and a
 * lane, pass the width of the subgraph to `createText`, which wraps the title
 * and draws its runs there.
 */
function collectSubgraphTexts(
  source: Source,
  node: AgentflowFlowStatement | FlowchartSubgraphStatement,
  found: FoundText[],
): void {
  const facts = findSubgraphFacts(source)
  if (facts.swimlane || facts.generatedId) return
  const title =
    node.type === "FlowchartSubgraphStatement"
      ? (node.title ?? node.name)
      : node.title
  if (title === null || title.kind === "markdown") return
  if (node.type === "AgentflowFlowStatement" && node.data.length > 0) return
  if (node.name !== null && facts.dataIds.has(subgraphId(source, node.name))) {
    return
  }
  found.push({ range: title.range, blank: false })
}

/**
 * The id that mermaid.js reads from the name of a subgraph or of a flow: the
 * name without the whitespace at its ends, and the text between the quotes
 * where the name is a string or a markdown string (`"S"`, `" S "`, and
 * `"`S`"` are the id `S`).
 */
function subgraphId(
  source: Source,
  name: FlowchartLabel | AgentflowName,
): string {
  const label =
    name.type === "AgentflowName"
      ? name.parts.length === 1
        ? name.parts[0]
        : undefined
      : name
  return label !== undefined && label.kind !== "text"
    ? label.value.trim()
    : textRead(source, ...name.range).trim()
}

/** Records the ranges of the texts below `node` in the fields of the slots. */
function collectTexts(source: Source, node: Node, found: FoundText[]): void {
  if (
    node.type === "FlowchartSubgraphStatement" ||
    node.type === "AgentflowFlowStatement"
  ) {
    collectSubgraphTexts(source, node, found)
  }
  if (
    node.type === "C4BoundaryStatement" ||
    node.type === "C4ElementStatement" ||
    node.type === "C4RelationshipStatement"
  ) {
    collectC4Texts(node, found)
  }
  if (
    node.type === "PacketRangeBlockStatement" &&
    findEqualRangeDash(source, node) !== undefined
  ) {
    found.push({ range: node.label.range, blank: false })
  }
  const fields = textSlots[node.type] ?? []
  const blankFields = blankTextSlots[node.type] ?? []
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      if (fields.includes(key))
        found.push({
          range: item.range,
          blank: false,
          label: item.type === "ArchitectureLabel",
        })
      else if (blankFields.includes(key))
        found.push({ range: item.range, blank: true })
      collectTexts(source, item, found)
    }
  }
}

/**
 * Whether the printer writes the runs of spaces and tabs of the text at
 * `[start, end)` as one space: the text lies in a text of `textSlots`, or of
 * the C4 and subgraph texts, and does not stay as written (see
 * `staysAsWritten`). A text of `blankTextSlots` keeps its inner runs. A
 * decision about the text, such as whether it is read the same without quotes,
 * is about the text as it is printed.
 */
export function printsRunsAsOne(
  source: Source,
  start: number,
  end: number,
): boolean {
  const { ranges, blanks } = findTexts(source)
  const text = findCoveringRange(ranges, start, end)
  return (
    text !== undefined &&
    !blanks.has(text[0]) &&
    !staysAsWritten(source, start, end)
  )
}

/**
 * The atoms with the runs of spaces and tabs of the texts printed as one
 * space, for the atoms that lie in a text of the slots: the atom of a text
 * may be the text without the whitespace that its range takes.
 */
export function collapseTextAtoms(
  source: Source,
  atoms: readonly Atom[],
): readonly Atom[] {
  const { ranges, blanks, labels } = findTexts(source)
  if (ranges.length === 0) return atoms
  return atoms.map((atom) => {
    const text = findCoveringRange(ranges, atom.start, atom.end)
    return text === undefined
      ? atom
      : collapsedRunsAtom(source, atom, {
          printsBlankAsOne: blanks.has(text[0]),
          label: labels.has(text[0]),
        })
  })
}
