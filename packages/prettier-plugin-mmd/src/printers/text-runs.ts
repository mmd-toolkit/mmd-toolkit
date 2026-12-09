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
import type { Atom } from "./atoms.ts"
import type { TextEdit } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findCoveringRange,
  findTriviaBetween,
  holdsRemoved,
  isSpaceOrTab,
  textRead,
} from "./source.ts"
import { writtenWithRespellings } from "./spelling.ts"
import {
  blankTextSlots,
  c4ArgumentFields,
  c4NamedTextFields,
  c4TextFields,
  endTextSlots,
  entityStyleTypes,
  keptTextSlots,
  styleValueSlots,
  textSlots,
} from "./text-slots.ts"

/**
 * Whether the text holds a `\` that can write another character. A `\` before a
 * quotation mark writes the mark, is no escape, or stays a `\`, and none of
 * these is a letter or a hyphen, so it cannot write a character of a key or a
 * value that a setting names.
 */
function holdsEscape(text: string): boolean {
  for (
    let index = text.indexOf("\\");
    index !== -1;
    index = text.indexOf("\\", index + 1)
  ) {
    const next = text[index + 1]
    if (next !== '"' && next !== "'") return true
  }
  return false
}

/**
 * Whether the frontmatter or a directive holds an escape. mermaid.js reads them
 * as YAML and JSON, so it can read there a key or a value that the text of the
 * diagram does not spell (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same).
 */
function holdsEscapeInSettings(source: Source): boolean {
  const { frontmatter, directives } = source.root
  return (
    (frontmatter !== null && holdsEscape(frontmatter.value)) ||
    directives.some((directive) => holdsEscape(directive.value))
  )
}

const htmlLabelsBySource = new WeakMap<Source, boolean>()

/**
 * Whether mermaid.js can read `htmlLabels`, a key that it reads in this case
 * only, from the diagram.
 */
export function canNameHtmlLabels(source: Source): boolean {
  let can = htmlLabelsBySource.get(source)
  if (can === undefined) {
    can = source.text.includes("htmlLabels") || holdsEscapeInSettings(source)
    htmlLabelsBySource.set(source, can)
  }
  return can
}

const whiteSpaceBySource = new WeakMap<Source, boolean>()

/**
 * Whether the diagram can give a text the CSS property `white-space`: the word
 * stands in its text, in any case, also as mermaid.js reads the text, or an
 * escape can write it, in the settings, or in the styles of a statement that
 * gives them to CSS, or an entity can, there (`styleValueSlots`). The unit is
 * the statement of the tree and its styles, not a line and not the diagram:
 * formatting puts the statements that a `;` joins on lines of their own and
 * moves none into another, so the answer is the same for the written text and
 * for the printed text.
 */
export function canSetWhiteSpace(source: Source): boolean {
  let can = whiteSpaceBySource.get(source)
  if (can === undefined) {
    can =
      source.text.toLowerCase().includes("white-space") ||
      textRead(source, 0, source.text.length)
        .toLowerCase()
        .includes("white-space") ||
      holdsEscapeInSettings(source) ||
      holdsSpellingInStyles(source)
    whiteSpaceBySource.set(source, can)
  }
  return can
}

/**
 * Whether the styles of a statement of `styleValueSlots` spell `white-space`
 * with an escape or an entity, outside the comments and the directives.
 * mermaid.js reads no statement in a comment or in a directive, and a `\` in a
 * directive counts as the settings say. A statement that writes the word
 * itself needs no reading: the diagram holds the word, which `canSetWhiteSpace`
 * asks first.
 */
function holdsSpellingInStyles(source: Source): boolean {
  let holds = false
  traverseNodes(source.root, {
    enterNode(node) {
      for (const key of styleValueSlots[node.type] ?? []) {
        const value = (node as unknown as Record<string, unknown>)[key]
        for (const style of Array.isArray(value) ? value : [value]) {
          if (style === null || style === undefined) continue
          const styles = textRead(source, ...(style as Node).range)
          if (spellsWhiteSpace(styles, entityStyleTypes.has(node.type)))
            holds = true
        }
      }
    },
    leaveNode() {
      // The styles are read on the way down.
    },
  })
  return holds
}

/**
 * Whether the styles, read as a style sheet is read, hold the word
 * `white-space`, in either case: an entity is replaced by its character where
 * `readsEntities` is set (`entityStyleTypes`), and then CSS replaces each escape
 * by its character. `stroke\-width`, `fill:red\,`, `\31 `, and `w\xhite-space`
 * are drawn the same with and without a run in a label in every version that
 * counts, and `white\-space`, `w\hite-space`, `\77hite-space`, and
 * `white#45;space` are not (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same).
 */
function spellsWhiteSpace(styles: string, readsEntities: boolean): boolean {
  const written = readsEntities ? decodeEntities(styles) : styles
  return decodeCssEscapes(written).toLowerCase().includes("white-space")
}

/**
 * The text with each entity replaced by its character: `#`, the decimal digits
 * of a character or `bsol`, and `;`. An entity of another name stays as
 * written. A hexadecimal color that ends a style (`fill:#333;`) is read as the
 * character of that number, which is no character of the word.
 */
function decodeEntities(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] === "#") {
      let end = index + 1
      while (isCharacterOfEntityName(text.charAt(end))) end++
      const character =
        text.charAt(end) === ";"
          ? characterOfEntity(text.slice(index + 1, end))
          : undefined
      if (character !== undefined) {
        decoded += character
        index = end + 1
        continue
      }
    }
    decoded += text[index]
    index++
  }
  return decoded
}

/** Whether the character is a letter, a digit, or `_`, as the name of an entity is. */
function isCharacterOfEntityName(character: string): boolean {
  return (
    (character >= "0" && character <= "9") ||
    (character >= "a" && character <= "z") ||
    (character >= "A" && character <= "Z") ||
    character === "_"
  )
}

/**
 * The character that the name of an entity writes, or undefined where it
 * writes none that the formatter knows: `bsol` is the `\`, and decimal digits
 * are the code of the character.
 */
function characterOfEntity(name: string): string | undefined {
  if (name === "bsol") return "\\"
  if (name === "") return undefined
  for (const digit of name) if (digit < "0" || digit > "9") return undefined
  const code = Number(name)
  return code <= 0x10ffff ? String.fromCodePoint(code) : undefined
}

/**
 * The text with each escape of CSS replaced by the character it writes: one to
 * six hexadecimal digits and one whitespace after them are the code of a
 * character, and any other character after a `\` is itself. A `\` before a line
 * break, or at the end of the text, stays.
 */
function decodeCssEscapes(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] !== "\\") {
      decoded += text[index]
      index++
      continue
    }
    const next = text.charAt(index + 1)
    let digitsEnd = index + 1
    while (digitsEnd < index + 7 && isHexDigit(text.charAt(digitsEnd)))
      digitsEnd++
    if (digitsEnd > index + 1) {
      const code = Number.parseInt(text.slice(index + 1, digitsEnd), 16)
      decoded +=
        code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
          ? "�"
          : String.fromCodePoint(code)
      index = digitsEnd
      if (text.startsWith("\r\n", index)) index += 2
      else if (isWhitespaceOfCss(text.charAt(index))) index++
    } else if (next === "" || next === "\n" || next === "\r" || next === "\f") {
      decoded += "\\"
      index++
    } else {
      decoded += next
      index += 2
    }
  }
  return decoded
}

/** Whether the character is a hexadecimal digit. */
function isHexDigit(character: string): boolean {
  return character !== "" && "0123456789abcdefABCDEF".includes(character)
}

/** Whether the character is whitespace in CSS, a line break included. */
function isWhitespaceOfCss(character: string): boolean {
  return character !== "" && " \t\n\r\f".includes(character)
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
 * for every text of a diagram that can set `white-space`. An atom that has a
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
 * directive, or a `;` that the line rule ignores, a line break, or a U+2028 or U+2029, which are characters of the
 * text and mark where a rule of mermaid.js reads the line, or a `<`, which may
 * start an HTML tag that keeps the whitespace (`<pre>`), or the diagram can set
 * `white-space`.
 */
export function staysAsWritten(
  source: Source,
  start: number,
  end: number,
): boolean {
  const text = source.text.slice(start, end)
  return (
    text.includes("<") ||
    canSetWhiteSpace(source) ||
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
  /** The `keeps` of the texts that keep runs, by the starts of their ranges. */
  readonly keeps: ReadonlyMap<number, "between words" | "all">
}

const textsOfSource = new WeakMap<Source, Texts>()

/**
 * The texts of the tree that `textSlots`, `blankTextSlots`, `endTextSlots`, and
 * `keptTextSlots` list: of two nested texts, the outer one, and none over
 * several lines, whose lines keep their columns.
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
    const keeps = new Map<number, "between words" | "all">()
    for (const { range, blank, label, keeps: kept } of found) {
      if (
        (ranges.length === 0 || range[0] >= ranges[ranges.length - 1][1]) &&
        !source.text.slice(range[0], range[1]).includes("\n")
      ) {
        ranges.push(range)
        if (blank) blanks.add(range[0])
        if (label === true) labels.add(range[0])
        if (kept !== undefined) keeps.set(range[0], kept)
      }
    }
    texts = { ranges, blanks, labels, keeps }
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
 * written in the frontmatter and in a directive. A setting that writes the value
 * with an escape needs no check here: such a diagram keeps every text (see
 * `canSetWhiteSpace`).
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
  const { all, ends } = findSlots(source, node)
  const keptFields = keptTextSlots[node.type] ?? []
  const blankFields = blankTextSlots[node.type] ?? []
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      if (all.includes(key))
        found.push({
          range: item.range,
          blank: false,
          label: item.type === "ArchitectureLabel",
        })
      else if (ends.includes(key))
        found.push({
          range: item.range,
          blank: false,
          keeps: "between words",
        })
      else if (keptFields.includes(key))
        found.push({ range: item.range, blank: false, keeps: "all" })
      else if (blankFields.includes(key))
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
