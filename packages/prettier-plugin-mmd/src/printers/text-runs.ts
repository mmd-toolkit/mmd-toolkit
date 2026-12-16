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
import type { TextEdit } from "./layout.ts"
import { canWrapText } from "./sequence-wrap.ts"
import {
  agentflowDrawsSwimlanes,
  settingsDeclareWhiteSpace,
  settingsDisableHtmlLabels,
} from "./settings.ts"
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
  c4UnreachedTextFields,
  classAttributeSlots,
  endTextSlots,
  inheritingDiagrams,
  inheritingTextSlots,
  keptTextSlots,
  textSlots,
  unreachedTextSlots,
} from "./text-slots.ts"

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
 * The text with each run of spaces and tabs replaced by one space, except the
 * runs of tabs alone between two characters of the text. mermaid.js breaks a
 * text that wraps at its spaces and reads a run of tabs alone as part of a
 * word, so that the tabs decide where a long word is cut, while it reads a run
 * that holds a space as one space and drops the whitespace at the ends of the
 * text (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function collapseRunsKeepingTabs(text: string): string {
  const characters = [...text]
  return replaceRuns(
    characters,
    (start, end) =>
      start > 0 &&
      end < characters.length &&
      characters.slice(start, end).every((character) => character === "\t"),
  )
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
 * are drawn the same). `markdown` tells that the text is a markdown string,
 * whose ends are those of the text between its backquotes: a run between the
 * quote and a backquote is no run of the text, and a text of backquotes and
 * whitespace only stays as written.
 */
function collapseEndRuns(text: string, markdown: boolean): string {
  const characters = [...text]
  let [from, to] = findWords(characters, false)
  if (markdown && characters[from] === "`" && characters[to - 1] === "`") {
    const [markdownFrom, markdownTo] = trimmed(characters, from + 1, to - 1)
    if (markdownFrom < markdownTo) {
      from = markdownFrom
      to = markdownTo
    }
  }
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
 * text are printed as one space (see `collapseEndRuns`), and `markdown` that the
 * text is a markdown string. `endsDrawnTheSame` tells that a declared
 * `white-space` does not keep the text as written: it keeps the runs between the
 * words, which `ends` is then set for, and the runs at the ends are drawn as one
 * space with it too (see `FoundText.endsDrawnTheSame`). `tabs` tells that the
 * runs of tabs alone stay (see `collapseRunsKeepingTabs`).
 */
export function collapsedRunsAtom(
  source: Source,
  atom: Atom,
  options: {
    readonly printsBlankAsOne?: boolean
    readonly label?: boolean
    readonly ends?: boolean
    readonly markdown?: boolean
    readonly endsDrawnTheSame?: boolean
    readonly tabs?: boolean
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
  if (
    options.endsDrawnTheSame === true
      ? staysAsWrittenApartFromWhiteSpace(source, atom.start, atom.end)
      : staysAsWritten(source, atom.start, atom.end)
  ) {
    return atom
  }
  const doc = collapseDoc(
    atom.doc ?? text,
    options.label === true
      ? (part) => collapseLabelRuns(part, true)
      : options.ends === true
        ? (part) => collapseEndRuns(part, options.markdown === true)
        : options.tabs === true
          ? collapseRunsKeepingTabs
          : collapseRuns,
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
  return (
    isReachedByWhiteSpace(source, start, end) ||
    staysAsWrittenApartFromWhiteSpace(source, start, end)
  )
}

/**
 * Whether the text at `[start, end)` stays as written for a reason other than a
 * declared `white-space` (see `staysAsWritten`).
 */
function staysAsWrittenApartFromWhiteSpace(
  source: Source,
  start: number,
  end: number,
): boolean {
  const text = source.text.slice(start, end)
  return (
    text.includes("<") ||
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
 * a directive declares it in a rule (see `settingsDeclareWhiteSpace`), or a
 * `classDef` closes its rule and declares it in a rule of its own, which reach
 * every text that mermaid.js draws, or the settings declare it directly in the
 * rule of the figure and the text inherits it (see `isInheritingText`), or a
 * statement that names it reaches the text (see `findStyledTexts`). A text of an
 * accessibility statement is drawn by none of them (see
 * `accessibilityTextSlots`), and no more is a text that no declared
 * `white-space` shows (see `unreachedTextSlots`).
 */
export function isReachedByWhiteSpace(
  source: Source,
  start: number,
  end: number,
): boolean {
  const styled = findStyledTexts(source)
  const declaredIn = settingsDeclareWhiteSpace(source)
  const declared = declaredIn === "everywhere" || styled.everywhere
  if (!declared && declaredIn === "none" && styled.texts.length === 0) {
    return false
  }
  const texts = findTexts(source)
  if (findCoveringRange(texts.unreachedOnly, start, end) !== undefined) {
    return false
  }
  const text = findCoveringRange(texts.ranges, start, end)
  if (text !== undefined && texts.unreached.has(text[0])) return false
  return (
    declared ||
    (declaredIn === "figure" && isInheritingText(source, texts, text)) ||
    findCoveringRange(styled.texts, start, end) !== undefined
  )
}

/**
 * Whether a declaration of `white-space` directly in the rule of the figure
 * reaches the text, which is the text of `ranges` that covers it, if there is
 * one: every text of a diagram type of `inheritingDiagrams`, and the texts of
 * the fields of `inheritingTextSlots` in the other types.
 */
function isInheritingText(
  source: Source,
  texts: Texts,
  text: Range | undefined,
): boolean {
  return (
    inheritingDiagrams.has(source.root.diagramType) ||
    (text !== undefined && texts.inheriting.has(text[0]))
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

/**
 * Which runs of a text stay although the text is not written as it is: those
 * between its words, so that only the runs at the ends are printed as one space
 * (`"between words"`), the runs of tabs alone, so that every other run is
 * printed as one space (`"tabs"`), or all of them (`"all"`).
 */
type KeptRuns = "between words" | "tabs" | "all"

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
   * no setting reaches (see `accessibilityTextSlots`), or one that no declared
   * `white-space` shows (see `unreachedTextSlots`).
   */
  readonly unreached?: boolean
  /**
   * Whether the text is no text whose runs this module prints as one space, and
   * it is found to tell that no declared `white-space` reaches it: the field is
   * one of `unreachedTextSlots` only, and no text of `textSlots`, or the text is
   * a class text that the CSS of the diagram can read (`classAttributeSlots`),
   * which stays as written.
   */
  readonly unreachedOnly?: boolean
  /**
   * Whether the field is one of `inheritingTextSlots`: a declaration of
   * `white-space` directly in the rule of the figure reaches the text, in a
   * diagram type that `inheritingDiagrams` does not list.
   */
  readonly inheriting?: boolean
  /**
   * Which of its runs stay although the text is not written as it is (see
   * `KeptRuns`). Without it, each run is printed as one space.
   */
  readonly keeps?: KeptRuns
  /**
   * Whether the text is a markdown string, whose runs at the ends are those
   * inside its backquotes (see `collapseEndRuns`).
   */
  readonly markdown?: boolean
  /**
   * Whether a declared `white-space` leaves the runs at the ends of the text
   * alone: mermaid.js draws them as one space with it too, and only the runs
   * between the words are drawn otherwise. The runs between the words then stay
   * where a declared `white-space` reaches the text, and the runs at its ends
   * are printed as one space.
   */
  readonly endsDrawnTheSame?: boolean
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
  /** The starts of the ranges of the texts that no `white-space` reaches. */
  readonly unreached: ReadonlySet<number>
  /**
   * The ranges of the texts that no `white-space` reaches and that are no text
   * of `ranges` (`FoundText.unreachedOnly`), in source order.
   */
  readonly unreachedOnly: readonly Range[]
  /**
   * The starts of the ranges of the texts that a declaration of `white-space`
   * directly in the rule of the figure reaches in a diagram type that
   * `inheritingDiagrams` does not list (`FoundText.inheriting`).
   */
  readonly inheriting: ReadonlySet<number>
  /** The `keeps` of the texts that keep runs, by the starts of their ranges. */
  readonly keeps: ReadonlyMap<number, KeptRuns>
  /** The starts of the ranges of the texts that are markdown strings. */
  readonly markdowns: ReadonlySet<number>
  /** The starts of the ranges of the texts whose ends a `white-space` leaves. */
  readonly endsDrawnTheSame: ReadonlySet<number>
}

const textsOfSource = new WeakMap<Source, Texts>()

/**
 * The texts of the tree that `textSlots`, `accessibilityTextSlots`,
 * `blankTextSlots`, `endTextSlots`, and `keptTextSlots` list: of two nested
 * texts, the outer one, and none over several lines, whose lines keep their
 * columns. The fields that only `unreachedTextSlots` lists, and the class texts
 * that the CSS of the diagram can read, are kept apart, as `unreachedOnly`, and
 * so are the ranges of the texts that no declared `white-space` reaches and
 * that this list leaves out for being over several lines or in another text.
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
    const unreached = new Set<number>()
    const unreachedOnly: Range[] = []
    const inheriting = new Set<number>()
    const keeps = new Map<number, KeptRuns>()
    const markdowns = new Set<number>()
    const endsDrawnTheSame = new Set<number>()
    for (const {
      range,
      blank,
      label,
      unreached: isUnreached,
      unreachedOnly: isUnreachedOnly,
      inheriting: isInheriting,
      keeps: kept,
      markdown,
      endsDrawnTheSame: isEndsDrawnTheSame,
    } of found) {
      if (isUnreachedOnly === true) {
        unreachedOnly.push(range)
      } else if (
        (ranges.length === 0 || range[0] >= ranges[ranges.length - 1][1]) &&
        !source.text.slice(range[0], range[1]).includes("\n")
      ) {
        ranges.push(range)
        if (blank) blanks.add(range[0])
        if (label === true) labels.add(range[0])
        if (isUnreached === true) unreached.add(range[0])
        if (isInheriting === true) inheriting.add(range[0])
        if (kept !== undefined) keeps.set(range[0], kept)
        if (markdown === true) markdowns.add(range[0])
        if (isEndsDrawnTheSame === true) endsDrawnTheSame.add(range[0])
      } else if (
        isUnreached === true &&
        (unreachedOnly.length === 0 ||
          range[0] >= unreachedOnly[unreachedOnly.length - 1][1])
      ) {
        // A text that no declared `white-space` reaches stays unreached where
        // it lies over several lines or in another text: the block of a
        // treeView description holds the lines between its braces.
        unreachedOnly.push(range)
      }
    }
    texts = {
      ranges,
      blanks,
      labels,
      unreached,
      unreachedOnly,
      inheriting,
      keeps,
      markdowns,
      endsDrawnTheSame,
    }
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
    const unreached = c4UnreachedTextFields[node.type]?.includes(field) ?? false
    if (
      (argument.type === "StringLiteral" || argument.type === "C4Literal") &&
      c4TextFields.has(field)
    ) {
      found.push({ range: argument.range, blank: false, unreached })
    } else if (
      argument.type === "C4NamedAttribute" &&
      c4NamedTextFields.has(field) &&
      argument.key?.value === field
    ) {
      found.push({ range: argument.value.range, blank: false, unreached })
    }
  })
}

interface FlowFacts {
  /** The ids that a data block (`S@{ … }`) is written for. */
  readonly dataIds: ReadonlySet<string>
  /** Whether a data block is written for an id that mermaid.js generates. */
  readonly generatedId: boolean
  /** Whether the diagram can draw the lanes of a swimlane diagram. */
  readonly swimlane: boolean
}

const flowFactsOfSource = new WeakMap<Source, FlowFacts>()

/**
 * What decides how mermaid.js draws the titles of the flows of an agentflow
 * diagram (docs/compatibility.md, Runs of whitespace in a text that are drawn
 * the same): a data block written for the id of a flow (`S@{ view: collapsed }`
 * draws it as a collapsed group, and mermaid.js names a flow whose name holds
 * whitespace `subGraph0`, `subGraph1`, and so on), and whether the diagram draws
 * lanes (see `agentflowDrawsSwimlanes`).
 */
function findFlowFacts(source: Source): FlowFacts {
  let facts = flowFactsOfSource.get(source)
  if (facts === undefined) {
    const dataIds = new Set<string>()
    collectDataIds(source, source.root, dataIds)
    facts = {
      dataIds,
      generatedId: [...dataIds].some(isGeneratedSubgraphId),
      swimlane: agentflowDrawsSwimlanes(source),
    }
    flowFactsOfSource.set(source, facts)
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

/** Records the ids of the vertices of an agentflow diagram that carry a data block. */
function collectDataIds(source: Source, node: Node, ids: Set<string>): void {
  traverseNodes(node, {
    enterNode(item) {
      if (item.type === "AgentflowVertex") {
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
 * Records the range of the title of a subgraph of a flowchart, or of a flow of
 * an agentflow diagram. The title of a subgraph keeps the runs between its
 * words in every case: some versions that count draw them once the title wraps,
 * and only the runs at its ends are printed as one space. The title of a flow
 * keeps them where mermaid.js passes a width to `createText`, which wraps the
 * title and draws its runs there: a markdown title, a flow with a data block, a
 * collapsed group, and a lane (see `agentflowDrawsSwimlanes`), and where a
 * declared `white-space` reaches it. None of them keeps the runs at the ends of
 * a title, which every version that counts draws as one space. The title of a
 * flow is not recorded where a data block is written for an id that mermaid.js
 * generates, which stays as written.
 */
function collectSubgraphTexts(
  source: Source,
  node: AgentflowFlowStatement | FlowchartSubgraphStatement,
  found: FoundText[],
): void {
  if (node.type === "FlowchartSubgraphStatement") {
    const title = node.title ?? node.name
    if (title !== null) {
      found.push({
        range: title.range,
        blank: false,
        keeps: "between words",
        markdown: title.kind === "markdown",
        endsDrawnTheSame: true,
      })
    }
    return
  }
  const facts = findFlowFacts(source)
  const title = node.title
  if (title === null || facts.generatedId) return
  const isWrapped =
    facts.swimlane ||
    title.kind === "markdown" ||
    node.data.length > 0 ||
    (node.name !== null && facts.dataIds.has(subgraphId(source, node.name)))
  found.push({
    range: title.range,
    blank: false,
    ...(isWrapped ? { keeps: "between words" } : {}),
    markdown: title.kind === "markdown",
    endsDrawnTheSame: true,
  })
}

/**
 * The fields of `node` whose runs are all printed as one space, and those of
 * which only the runs at the ends are. A diagram whose settings set
 * `flowchart.htmlLabels` to false can make mermaid.js draw the runs between the
 * words of a block label and the whitespace after the visibility mark of a
 * class attribute (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same).
 */
function findSlots(
  source: Source,
  node: Node,
): { all: readonly string[]; ends: readonly string[] } {
  const all = textSlots[node.type] ?? []
  const ends = endTextSlots[node.type] ?? []
  if (!settingsDisableHtmlLabels(source)) return { all, ends }
  if (node.type === "BlockShape") return { all: [], ends: all }
  if (node.type === "ClassAttribute") return { all, ends: [] }
  return { all, ends }
}

/**
 * Records the ranges of the texts below `node` in the fields of the slots.
 * `wrapped` tells that `node` is a text of a sequence diagram that mermaid.js
 * can wrap, which the statement that holds it decides (see `canWrapText`): the
 * runs of tabs alone in the text stay.
 */
function collectTexts(
  source: Source,
  node: Node,
  found: FoundText[],
  wrapped = false,
): void {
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
  const unreachedFields = unreachedTextSlots[node.type] ?? []
  const inheritingFields = inheritingTextSlots[node.type] ?? []
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      const itemWraps = canWrapText(source, node, key, item)
      // A class text that the CSS of the diagram can read is no text of the
      // slots: it stays as written, and no declared `white-space` reaches it,
      // since it is the value of an attribute and no text that is drawn.
      if (classFields.includes(key) && canReadClassAttribute(source))
        found.push({
          range: item.range,
          blank: false,
          unreached: true,
          unreachedOnly: true,
        })
      else if (all.includes(key))
        found.push({
          range: item.range,
          blank: false,
          label: item.type === "ArchitectureLabel",
          unreached:
            accessibilityFields.includes(key) || unreachedFields.includes(key),
          inheriting: inheritingFields.includes(key),
          ...(wrapped || itemWraps ? { keeps: "tabs" } : {}),
        })
      else if (accessibilityFields.includes(key))
        found.push({ range: item.range, blank: false, unreached: true })
      else if (unreachedFields.includes(key))
        found.push({
          range: item.range,
          blank: false,
          unreached: true,
          unreachedOnly: true,
        })
      else if (ends.includes(key))
        found.push({
          range: item.range,
          blank: false,
          keeps: "between words",
          endsDrawnTheSame: node.type === "ClassMethod",
        })
      else if (keptFields.includes(key))
        found.push({ range: item.range, blank: false, keeps: "all" })
      else if (blankFields.includes(key))
        found.push({ range: item.range, blank: true })
      collectTexts(source, item, found, itemWraps)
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
 *   quotes whatever its runs are, and is printed as it is written. That holds
 *   where the text stays as written (see `staysAsWritten`) too: a declared
 *   `white-space` keeps its runs and its ends, and the ends still need quotes.
 * - `"written"`: any other text that stays as written, and one of
 *   `blankTextSlots`, are read as written.
 */
export function findRunsForm(
  source: Source,
  start: number,
  end: number,
): "collapsed" | "kept" | "written" {
  const texts = findTexts(source)
  const text = findCoveringRange(texts.ranges, start, end)
  if (text === undefined || texts.blanks.has(text[0])) return "written"
  if (findKeptRuns(source, texts, text, start, end) !== undefined) return "kept"
  return staysAsWritten(source, start, end) ? "written" : "collapsed"
}

/**
 * Which runs of the text at `[start, end)` stay as written, as `text`, the range
 * of the text that covers it, gives them (see `FoundText.keeps`): the runs
 * between the words of a text whose ends a declared `white-space` leaves alone
 * (see `FoundText.endsDrawnTheSame`) also where the declaration reaches it.
 */
function findKeptRuns(
  source: Source,
  texts: Texts,
  text: Range,
  start: number,
  end: number,
): KeptRuns | undefined {
  const kept = texts.keeps.get(text[0])
  if (kept !== undefined) return kept
  return texts.endsDrawnTheSame.has(text[0]) &&
    isReachedByWhiteSpace(source, start, end)
    ? "between words"
    : undefined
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
  const texts = findTexts(source)
  if (texts.ranges.length === 0) return atoms
  return atoms.map((atom) => {
    if (atom.protectedPrefix === true) return atom
    const text = findCoveringRange(texts.ranges, atom.start, atom.end)
    if (text === undefined) return atom
    const kept = findKeptRuns(source, texts, text, atom.start, atom.end)
    return kept === "all"
      ? atom
      : collapsedRunsAtom(source, atom, {
          printsBlankAsOne: texts.blanks.has(text[0]),
          label: texts.labels.has(text[0]),
          ends: kept === "between words",
          markdown: texts.markdowns.has(text[0]),
          endsDrawnTheSame: texts.endsDrawnTheSame.has(text[0]),
          tabs: kept === "tabs",
        })
  })
}
