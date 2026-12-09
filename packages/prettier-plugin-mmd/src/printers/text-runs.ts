import type {
  AgentflowFlowStatement,
  C4BoundaryStatement,
  C4ElementStatement,
  C4RelationshipStatement,
  FlowchartSubgraphStatement,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { traverseNodes, visitorKeys } from "@mmd-toolkit/parser"
import type { Atom } from "./atoms.ts"
import { canReadClassAttribute } from "./class-attribute.ts"
import {
  declaresWhiteSpaceProperty,
  decodeCssEscapes,
  isHexDigit,
} from "./css-reading.ts"
import type { TextEdit } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findCoveringRange,
  findTriviaBetween,
  holdsRemoved,
  isSpaceOrTab,
} from "./source.ts"
import { findEqualRangeDash, writtenWithRespellings } from "./spelling.ts"
import { findStyledTexts, subgraphId } from "./styled-texts.ts"
import {
  accessibilityTextSlots,
  blankTextSlots,
  c4ArgumentFields,
  c4NamedTextFields,
  c4TextFields,
  classAttributeSlots,
  endTextSlots,
  keptTextSlots,
  textSlots,
} from "./text-slots.ts"

/** The number of hexadecimal digits after the letter of an escape of a string. */
const hexDigitsOfStringEscapes: Readonly<Record<string, number | undefined>> = {
  x: 2,
  u: 4,
  U: 8,
}

/**
 * The character that the letter after a `\` writes in a JSON or YAML string:
 * the escapes of the two formats together.
 */
const charactersOfStringEscapes: Readonly<Record<string, string | undefined>> =
  {
    "0": "\0",
    a: "\u0007",
    b: "\b",
    t: "\t",
    "\t": "\t",
    n: "\n",
    v: "\v",
    f: "\f",
    r: "\r",
    e: "\u001b",
    " ": " ",
    '"': '"',
    "'": "'",
    "/": "/",
    "\\": "\\",
    N: "\u0085",
    _: "\u00a0",
    L: "\u2028",
    P: "\u2029",
  }

/**
 * The text with each escape of a JSON or YAML string replaced by the character
 * it writes: `\n`, `\t`, `\"`, `\\`, and the others of the two formats, and
 * `\x`, `\u`, and `\U` with their hexadecimal digits. A `\` before a line break
 * is dropped with the break and the whitespace after it, as in a YAML string. A
 * `\` that writes nothing in either format stays as written, for the reading of
 * CSS to take (see `settingsDeclareWhiteSpace`).
 */
function decodeStringEscapes(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    const next = text.charAt(index + 1)
    if (text[index] !== "\\" || next === "") {
      decoded += text[index]
      index++
      continue
    }
    const digits = hexDigitsOfStringEscapes[next]
    if (digits !== undefined) {
      const code = text.slice(index + 2, index + 2 + digits)
      if (code.length === digits && [...code].every(isHexDigit)) {
        decoded += String.fromCodePoint(
          Math.min(Number.parseInt(code, 16), 0x10ffff),
        )
        index += 2 + digits
        continue
      }
    }
    if (next === "\n" || next === "\r") {
      index += next === "\r" && text.charAt(index + 2) === "\n" ? 3 : 2
      while (isSpaceOrTab(text.charAt(index))) index++
      continue
    }
    decoded += charactersOfStringEscapes[next] ?? `\\${next}`
    index += 2
  }
  return decoded
}

/** The text of the frontmatter and of each directive, as written. */
function writtenSettings(source: Source): readonly string[] {
  const { frontmatter, directives } = source.root
  return [
    ...(frontmatter === null ? [] : [frontmatter.value]),
    ...directives.map((directive) => directive.value),
  ]
}

const settingsBySource = new WeakMap<Source, string>()

/**
 * The text of the frontmatter and of the directives of the diagram with the
 * escapes of its strings replaced by the characters they write, as mermaid.js
 * reads a key or a value in a double-quoted string (`"html\u004cabels"` is
 * `htmlLabels`). The parser does not read YAML and JSON (common.md,
 * `embedded-data-opaque`), so a setting that the text of the diagram does not
 * spell can be read only here, and the formatter does not read which kind of
 * scalar a string of the frontmatter is: it replaces the escapes wherever they
 * stand, also in a plain, a single-quoted, or a block scalar, where YAML has
 * none (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function readSettings(source: Source): string {
  let settings = settingsBySource.get(source)
  if (settings === undefined) {
    settings = writtenSettings(source).map(decodeStringEscapes).join("\n")
    settingsBySource.set(source, settings)
  }
  return settings
}

const htmlLabelsBySource = new WeakMap<Source, boolean>()

/**
 * Whether mermaid.js can read `htmlLabels`, a key that it reads in this case
 * only, from the diagram.
 */
export function canNameHtmlLabels(source: Source): boolean {
  let can = htmlLabelsBySource.get(source)
  if (can === undefined) {
    can =
      source.text.includes("htmlLabels") ||
      readSettings(source).includes("htmlLabels")
    htmlLabelsBySource.set(source, can)
  }
  return can
}

const settingsDeclarationBySource = new WeakMap<Source, boolean>()

/**
 * Whether the frontmatter or a directive declares `white-space`: a string of a
 * setting holds the property as a declaration of a style sheet (see
 * `declaresWhiteSpaceProperty`), however it is spelled. The theme CSS that a
 * setting holds is a style sheet, which reads the escapes of a JSON or YAML
 * string first (`readSettings`) and then its own (`decodeCssEscapes`). A
 * directive is JSON, whose strings have escapes; the frontmatter is YAML, where
 * only a double-quoted scalar has them and a plain, a single-quoted, or a block
 * scalar keeps each `\` for CSS, so its text as written is read with the
 * escapes of CSS only as well. The formatter does not read which key holds a
 * string, nor which kind of scalar it is, nor whether mermaid.js reads the
 * directive that holds it: a value of any setting can reach the style sheet
 * (`themeCSS`, a value of `themeVariables`), so a string that declares the
 * property counts wherever it stands, and the word without a `:` after it, such
 * as the value of a `title` or the name of a key, does not
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same). The declaration reaches every text that the diagram draws; the styles
 * of a statement reach some texts only (see `findStyledTexts`), and no
 * accessibility statement reaches a text that is drawn (see
 * `accessibilityTextSlots`).
 */
export function settingsDeclareWhiteSpace(source: Source): boolean {
  let declares = settingsDeclarationBySource.get(source)
  if (declares === undefined) {
    declares = settingsAsStyleSheets(source).some((text) =>
      declaresWhiteSpaceProperty(decodeCssEscapes(text), true),
    )
    settingsDeclarationBySource.set(source, declares)
  }
  return declares
}

/**
 * The texts that a style sheet of the settings can be read from: the settings
 * with the escapes of JSON and YAML strings replaced (`readSettings`), and the
 * frontmatter as written, whose plain, single-quoted, and block scalars keep
 * each `\` for the escapes of CSS (see `settingsDeclareWhiteSpace`).
 */
export function settingsAsStyleSheets(source: Source): readonly string[] {
  const { frontmatter } = source.root
  return [
    readSettings(source),
    ...(frontmatter === null ? [] : [frontmatter.value]),
  ]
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
 * The text with each run of spaces and tabs at its ends, inside its outer
 * quotes if it has them, replaced by one space. The runs between its words stay:
 * mermaid.js draws them, at least when the text wraps, but not the ones at the
 * ends of these texts (docs/compatibility.md, Runs of whitespace in a text that
 * are drawn the same).
 */
function collapseEndRuns(text: string): string {
  const characters = [...text]
  const [from, to] = findWords(characters, false)
  return replaceRuns(characters, (start, end) => start > from && end < to)
}

/**
 * The atom of a text with its runs of spaces and tabs printed as one space,
 * or the atom itself where it has none, or where the text is nothing but
 * spaces and tabs, or where the text stays as written (see
 * `staysAsWritten`), which a style that keeps the runs of a label can need
 * for a text that `white-space` can reach. An atom that has a
 * planned layout keeps it, with the runs of its text printed as one space.
 * `label` tells that the atom is the label of a group, a service, or an edge of
 * an architecture diagram, with its brackets, whose words are drawn one by one
 * (see `collapseLabelRuns`). `ends` tells that only the runs at the ends of the
 * text are printed as one space (see `collapseEndRuns`).
 */
export function collapsedRunsAtom(
  source: Source,
  atom: Atom,
  options: {
    readonly printsBlankAsOne?: boolean
    readonly label?: boolean
    readonly ends?: boolean
  } = {},
): Atom {
  const text = writtenWithRespellings(source, atom.start, atom.end)
  if (collapseRuns(text) === " ") {
    return options.printsBlankAsOne === true &&
      text !== " " &&
      atom.doc === undefined
      ? { ...atom, doc: " " }
      : atom
  }
  if (staysAsWritten(source, atom.start, atom.end)) return atom
  const collapse = options.ends === true ? collapseEndRuns : collapseRuns
  const doc = collapseDoc(
    atom.doc ?? text,
    options.label === true ? (part) => collapseLabelRuns(part, true) : collapse,
  )
  return doc === (atom.doc ?? text) ? atom : { ...atom, doc }
}

/**
 * Whether the text at `[start, end)` stays as written: it holds a comment, a
 * directive, or a `;` that the line rule ignores, a line break, or a U+2028 or
 * U+2029, which are characters of the text and mark where a rule of mermaid.js
 * reads the line, or a `<`, which may start an HTML tag that keeps the
 * whitespace (`<pre>`), or a setting or a style declares `white-space` for it
 * (see `isReachedByWhiteSpace`).
 */
export function staysAsWritten(
  source: Source,
  start: number,
  end: number,
): boolean {
  const text = source.text.slice(start, end)
  return (
    text.includes("<") ||
    isReachedByWhiteSpace(source, start, end) ||
    holdsRemoved(source, start, end) ||
    [...text].some(
      (character) =>
        character === "\n" ||
        character === "\r" ||
        character === "\u2028" ||
        character === "\u2029",
    ) ||
    findTriviaBetween(source, start, end).length > 0
  )
}

/**
 * Whether `white-space` can reach the text at `[start, end)`: the frontmatter or
 * a directive declares it (see `settingsDeclareWhiteSpace`), or a `classDef`
 * closes its rule and declares it in a rule of its own, which reach every text
 * that mermaid.js draws, or a statement that names it reaches the text (see
 * `findStyledTexts`). A text of an accessibility statement is drawn by none of
 * them (see `accessibilityTextSlots`).
 */
function isReachedByWhiteSpace(
  source: Source,
  start: number,
  end: number,
): boolean {
  const styled = findStyledTexts(source)
  const declared = settingsDeclareWhiteSpace(source) || styled.everywhere
  if (!declared && styled.texts.length === 0) return false
  const { ranges, accessibility } = findTexts(source)
  const text = findCoveringRange(ranges, start, end)
  if (text !== undefined && accessibility.has(text[0])) return false
  return declared || findCoveringRange(styled.texts, start, end) !== undefined
}

/**
 * The edits that print each run of spaces and tabs at `[start, end)` as one
 * space, or none where the text stays as written (see `collapsedRunsAtom`). A
 * layout that makes its own edits to a text uses them for the part of the text
 * that the atom-wide collapse cannot reach: a text that a directive ends.
 */
export function collapseRunEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  if (staysAsWritten(source, start, end)) return []
  const edits: TextEdit[] = []
  let position = start
  while (position < end) {
    if (!isSpaceOrTab(source.text[position])) {
      position++
      continue
    }
    let runEnd = position
    while (runEnd < end && isSpaceOrTab(source.text[runEnd])) runEnd++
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
  /**
   * Whether the text is one of an accessibility statement, which no style and
   * no setting reaches (see `accessibilityTextSlots`).
   */
  readonly accessibility?: boolean
  /**
   * Which of its runs stay although the text is not written as it is: those
   * between its words, so that only the runs at the ends are printed as one
   * space (`"between words"`), or all of them (`"all"`). Without it, each run
   * is printed as one space.
   */
  readonly keeps?: "between words" | "all"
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
  /** The starts of the ranges of the texts of the accessibility statements. */
  readonly accessibility: ReadonlySet<number>
  /** The `keeps` of the texts that keep runs, by the starts of their ranges. */
  readonly keeps: ReadonlyMap<number, "between words" | "all">
}

const textsOfSource = new WeakMap<Source, Texts>()

/**
 * The texts of the tree that `textSlots`, `accessibilityTextSlots`,
 * `blankTextSlots`, `endTextSlots`, and `keptTextSlots` list: of two nested
 * texts, the outer one, and none over several lines, whose lines keep their
 * columns.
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
    const accessibility = new Set<number>()
    const keeps = new Map<number, "between words" | "all">()
    for (const {
      range,
      blank,
      label,
      accessibility: isAccessibility,
      keeps: kept,
    } of found) {
      if (
        (ranges.length === 0 || range[0] >= ranges[ranges.length - 1][1]) &&
        !source.text.slice(range[0], range[1]).includes("\n")
      ) {
        ranges.push(range)
        if (blank) blanks.add(range[0])
        if (label === true) labels.add(range[0])
        if (isAccessibility === true) accessibility.add(range[0])
        if (kept !== undefined) keeps.set(range[0], kept)
      }
    }
    texts = { ranges, blanks, labels, accessibility, keeps }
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
 * written in the frontmatter and in a directive, and its value with an escape
 * (see `readSettings`).
 */
function findSubgraphFacts(source: Source): SubgraphFacts {
  let facts = subgraphFactsOfSource.get(source)
  if (facts === undefined) {
    const dataIds = new Set<string>()
    collectDataIds(source, source.root, dataIds)
    facts = {
      dataIds,
      generatedId: [...dataIds].some(isGeneratedSubgraphId),
      swimlane:
        source.text.toLowerCase().includes("swimlane") ||
        readSettings(source).toLowerCase().includes("swimlane"),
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
 * and draws its runs there. The title of a subgraph of a flowchart keeps the
 * runs between its words in every case: some versions that count draw them once
 * the title wraps.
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
  found.push({
    range: title.range,
    blank: false,
    keeps:
      node.type === "FlowchartSubgraphStatement" ? "between words" : undefined,
  })
}

/**
 * The fields of `node` whose runs are all printed as one space, and those of
 * which only the runs at the ends are. A diagram that can name `htmlLabels` can
 * make mermaid.js draw the runs between the words of a block label and the
 * whitespace after the visibility mark of a class attribute
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function findSlots(
  source: Source,
  node: Node,
): { all: readonly string[]; ends: readonly string[] } {
  const all = textSlots[node.type] ?? []
  const ends = endTextSlots[node.type] ?? []
  if (!canNameHtmlLabels(source)) return { all, ends }
  if (node.type === "BlockShape") return { all: [], ends: all }
  if (node.type === "ClassAttribute") return { all, ends: [] }
  return { all, ends }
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
  const { all, ends } = findSlots(source, node)
  const keptFields = keptTextSlots[node.type] ?? []
  const blankFields = blankTextSlots[node.type] ?? []
  const accessibilityFields = accessibilityTextSlots[node.type] ?? []
  const classFields = classAttributeSlots[node.type] ?? []
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      // A class text that the CSS of the diagram can read is no text of the
      // slots: it stays as written.
      const read = classFields.includes(key) && canReadClassAttribute(source)
      if (!read && all.includes(key))
        found.push({
          range: item.range,
          blank: false,
          label: item.type === "ArchitectureLabel",
        })
      else if (accessibilityFields.includes(key))
        found.push({ range: item.range, blank: false, accessibility: true })
      else if (ends.includes(key))
        found.push({
          range: item.range,
          blank: false,
          keeps: "between words",
        })
      else if (keptFields.includes(key))
        found.push({ range: item.range, blank: false, keeps: "all" })
      else if (!read && blankFields.includes(key))
        found.push({ range: item.range, blank: true })
      collectTexts(source, item, found)
    }
  }
}

/**
 * What a decision about the text at `[start, end)` reads, such as whether it is
 * read the same without quotes, and what is then printed of its runs of spaces
 * and tabs:
 *
 * - `"collapsed"`: the text lies in a text of `textSlots`, or of the C4 and
 *   agentflow texts, so each run is read and printed as one space.
 * - `"kept"`: it lies in a text that keeps runs (`FoundText.keeps`), so each run
 *   is read as one space, as mermaid.js reads the text the same with and without
 *   quotes whatever its runs are, and is printed as it is written.
 * - `"written"`: any other text, one of `blankTextSlots`, and one that stays as
 *   written (see `staysAsWritten`) are read as written.
 */
export function findRunsForm(
  source: Source,
  start: number,
  end: number,
): "collapsed" | "kept" | "written" {
  const { ranges, blanks, keeps } = findTexts(source)
  const text = findCoveringRange(ranges, start, end)
  if (
    text === undefined ||
    blanks.has(text[0]) ||
    staysAsWritten(source, start, end)
  ) {
    return "written"
  }
  return keeps.has(text[0]) ? "kept" : "collapsed"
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
  const { ranges, blanks, labels, keeps } = findTexts(source)
  if (ranges.length === 0) return atoms
  return atoms.map((atom) => {
    const text = findCoveringRange(ranges, atom.start, atom.end)
    return text === undefined || keeps.get(text[0]) === "all"
      ? atom
      : collapsedRunsAtom(source, atom, {
          printsBlankAsOne: blanks.has(text[0]),
          label: labels.has(text[0]),
          ends: keeps.get(text[0]) === "between words",
        })
  })
}
