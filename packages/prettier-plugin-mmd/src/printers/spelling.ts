import type {
  ErEntityReference,
  Node,
  PacketRangeBlockStatement,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import { findKeptTailStart } from "./acc-value-join.ts"
import { visitorKeys } from "@mmd-toolkit/parser"
import type { Atom } from "./atoms.ts"
import { findArrowLengthRespellings } from "./arrow-length.ts"
import { findC4CommaRespellings } from "./c4-commas.ts"
import { findClassTagAnnotationRespellings } from "./class-layout.ts"
import { appendItems, findNodes } from "./collections.ts"
import { findColorRespellings } from "./color-form.ts"
import { findErNumberLineRespellings } from "./er-kept-lines.ts"
import { isInQuotedDirectionText } from "./er-layout.ts"
import {
  isDirectionRespelledAsTB,
  hasSubgraphWithoutOuterLink,
} from "./flowchart-clusters.ts"
import { findGanttKeptLines } from "./gantt-kept-lines.ts"
import { includesLineSeparator } from "./gap.ts"
import { ishikawaLines } from "./ishikawa-layout.ts"
import { keepsRootOnHeaderLine } from "./ishikawa-kept-lines.ts"
import {
  editsChangeIgnoredSemicolons,
  findTextLineSemicolons,
  editsChangeSemicolons,
  isAfterUnclosedDirective,
  joinsNextLine,
  lineStartOf,
  omittedEbnfColonsOf,
} from "./kept-lines.ts"
import {
  erClassKeywordSpellings,
  erStyleKeywordSpellings,
  keywordSpellings,
} from "./keyword-spellings.ts"
import { childrenOf, toAsciiLowerCase, wouldOpenDirective } from "./layout.ts"
import { findLinkLabelRespellings } from "./link-label-form.ts"
import { numberWithoutLeadingZeros, shortestNumber } from "./number-form.ts"
import { trimBlanksEnd, trimBlanksStart } from "./padded-text.ts"
import { findQuoteFormRespellings } from "./quote-form.ts"
import { findCutDirectiveGapRespellings } from "./text-runs.ts"
import { keepQuotesOfTags, markRespelledQuotes } from "./tag-attributes.ts"
import { collapseRuns } from "./text-runs.ts"
import type { Source } from "./source.ts"
import { settingsKeepHeaderName } from "./settings.ts"
import {
  findDirectiveRangesBetween,
  findFirstIndex,
  findStructuralToken,
  findTokensBetween,
  findTokenStartingAt,
  findTriviaAt,
  findTriviaBetween,
  indexOutsideDirectives,
  isSpaceOrTab,
  isWhitespace,
  isWordCharacter,
  previousRead,
  skipBlanksAndDirectives,
  skipRemovedBeforeLineRule,
  textRead,
  textReadBeforeLineRule,
} from "./source.ts"

/**
 * The text to print in place of what stands from an offset to `end`, which is
 * at least one character.
 */
export interface Respelling {
  readonly end: number
  readonly text: string
  /**
   * Whether it applies only where the text is formatted, not where it is
   * printed as written, which keeps the whitespace around it: it is applied to
   * a text of exactly its own range, as an atom of a formatted line is, and not
   * inside a longer text.
   */
  readonly formattedOnly?: boolean
}

/**
 * The header directions that name the top-to-bottom direction another way, by
 * the diagram type and the direction as written (docs/compatibility.md,
 * Spellings that are drawn the same). The diagram types listed appeared in a
 * version of mermaid.js that makes `TD` behave as `TB`. The header of a
 * flowchart is not listed: some versions that count draw it differently with
 * `TD` than with `TB` (docs/compatibility.md, Forms kept for versions of
 * mermaid.js that count).
 */
const directionSpellings: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  agentflow: { TD: "TB" },
  swimlane: { TD: "TB" },
}

/**
 * The words for which the direction symbols of the header of a flowchart, a
 * swimlane diagram, and an agentflow diagram stand, which mermaid.js reads the
 * same (docs/flowchart.md, Direction).
 */
const directionSymbols: Readonly<Record<string, string>> = {
  "<": "RL",
  ">": "LR",
  "^": "BT",
  v: "TB",
}

/**
 * The diagram types whose header is printed as this name, in lower case and
 * without the `-beta` that the header may have: every version that counts and
 * has the diagram reads and draws the names the same (docs/compatibility.md,
 * The names of a header).
 */
const shortHeaderNames: Readonly<Record<string, string>> = {
  ishikawa: "ishikawa",
  treemap: "treemap",
}

/**
 * The names of a header with `-beta` that are printed in lower case, as the
 * examples write them, by the diagram type: every version that counts that
 * reads the name in another case reads it the same in lower case
 * (docs/compatibility.md, The names of a header).
 */
const betaHeaderNames: Readonly<Record<string, string>> = {
  sankey: "sankey-beta",
  xychart: "xychart-beta",
}

/**
 * The spelling of the direction of a header: the word for a symbol, the one
 * that `directionSpellings` gives, and `TD` for the `TB` of a flowchart that
 * every version that counts draws the same with `TD` (docs/flowchart.md,
 * Direction).
 */
function headerDirectionSpelling(
  source: Source,
  type: string,
  text: string,
): string | undefined {
  const word = directionSymbols[text] ?? text
  const spelled = isFlowchartType(type)
    ? word === "TB" && isHeaderTBDrawnAsTD(source)
      ? "TD"
      : word
    : (directionSpellings[type]?.[word] ?? word)
  return spelled === text ? undefined : spelled
}

/**
 * The direction that is written into a header without one: the one that the
 * examples in the documentation of mermaid.js write, where every version that
 * counts draws the header the same with and without it (docs/flowchart.md,
 * Direction; docs/agentflow.md, Header).
 */
function absentDirectionSpelling(source: Source): string | undefined {
  const { body } = source.root
  if (body.type === "AgentflowDiagram") {
    return body.direction === null ? "TB" : undefined
  }
  if (body.type !== "FlowchartDiagram" || body.direction !== null) {
    return undefined
  }
  return isFlowchartType(source.root.diagramType) && isHeaderTBDrawnAsTD(source)
    ? "TD"
    : undefined
}

/** A flowchart, which a swimlane diagram is not. */
function isFlowchartType(type: string): boolean {
  return type === "flowchart-v2" || type === "flowchart-elk"
}

/**
 * Whether the figure of a flowchart is drawn the same with the header `TB` and
 * with `TD` by every version that counts.
 */
function isHeaderTBDrawnAsTD(source: Source): boolean {
  const { body } = source.root
  return (
    body.type === "FlowchartDiagram" &&
    !hasSubgraphWithoutOuterLink(source, body)
  )
}

/**
 * Whether `-beta`, in any case and followed by no word character, stands at
 * the offset after the directives and the comment lines that start there,
 * which mermaid.js removes before it reads the header. The `;` that the line
 * rule ignores are not removed yet: diagram detection reads the header.
 */
function startsWithBetaWord(source: Source, offset: number): boolean {
  const text = textReadBeforeLineRule(source, offset, source.text.length)
  if (toAsciiLowerCase(text.slice(0, 5)) !== "-beta") return false
  return !isWordCharacter(text.charAt(5))
}

/** Whether the root of an ishikawa diagram stays on the line of the header. */
function keepsRootOnHeaderLineOf(source: Source): boolean {
  const { body } = source.root
  if (body.type !== "IshikawaDiagram") return false
  const header = findTokenStartingAt(source, body.range[0])
  return (
    header !== undefined &&
    keepsRootOnHeaderLine(source, ishikawaLines(source, body, header.range[1]))
  )
}

/**
 * The keywords that mermaid.js reads as another keyword, by the diagram type
 * and the keyword as written; the other keyword is the one of the examples in
 * the documentation of the pinned mermaid.js (docs/compatibility.md, Spellings
 * that are drawn the same).
 */
const keywordAliases: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  c4: {
    Rel_Down: "Rel_D",
    Rel_Left: "Rel_L",
    Rel_Right: "Rel_R",
    Rel_Up: "Rel_U",
  },
  eventmodeling: {
    command: "cmd",
    event: "evt",
    processor: "pcr",
    readmodel: "rmo",
    resetframe: "rf",
    timeframe: "tf",
  },
  gitGraph: { switch: "checkout" },
}

/**
 * The punctuation that mermaid.js reads as other punctuation, by the diagram
 * type and the punctuation as written: the assignment of a rule of the EBNF
 * notation of a railroad diagram.
 */
const punctuationAliases: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  railroadEbnf: { "::=": "=" },
}

/**
 * The diagram types whose header can be followed by a `:`, which they read as
 * no `:` (a gitGraph needs it after a direction, which is no part of this).
 */
const headerColonTypes: ReadonlySet<string> = new Set([
  "cynefin",
  "gitGraph",
  "radar",
])

/**
 * The cardinalities of a relationship of an ER diagram as symbols, by their
 * name and the side of the relationship; the line is `--` for an identifying
 * relationship and `..` for another (docs/compatibility.md, Spellings that
 * are drawn the same).
 */
const leftCardinalitySymbols: Readonly<Record<string, string>> = {
  "one-or-more": "}|",
  "only-one": "||",
  "zero-or-more": "}o",
  "zero-or-one": "|o",
}
const rightCardinalitySymbols: Readonly<Record<string, string>> = {
  "one-or-more": "|{",
  "only-one": "||",
  "zero-or-more": "o{",
  "zero-or-one": "o|",
}
const lineSymbols: Readonly<Record<string, string>> = {
  identifying: "--",
  "non-identifying": "..",
}

/** The diagram types whose strings can be written between `'` as well. */
const singleQuoteTypes: ReadonlySet<string> = new Set([
  "cynefin",
  "gitGraph",
  "packet",
  "pie",
  "radar",
  "railroad",
  "railroadEbnf",
  "railroadPeg",
  "treeView",
  "treemap",
  "usecase",
  "wardley",
])

/**
 * The numbers that are printed in the shortest form, by the type of the node
 * that holds the number and the field: a value, a size, a limit of an axis. A
 * number that mermaid.js reads as text, such as the one in a `text` statement
 * of a Venn diagram, is not one.
 */
const numberFields: Readonly<Record<string, readonly string[]>> = {
  JourneyTaskStatement: ["score"],
  PieSectionStatement: ["value"],
  QuadrantPointStatement: ["x", "y"],
  RadarMaxOption: ["value"],
  RadarMinOption: ["value"],
  RadarNumberEntry: ["value"],
  RadarTicksOption: ["value"],
  SankeyLinkStatement: ["value"],
  TreemapLeaf: ["value"],
  VennSubsetStatement: ["size"],
  XychartRange: ["end", "start"],
  XychartValue: ["value"],
}

/**
 * The types of the node that holds a number written as a number: the value of
 * a link of a sankey diagram is a field of text that mermaid.js reads with
 * `parseFloat`, so its node has a type of its own.
 */
const numberLiteralTypes: ReadonlySet<string> = new Set([
  "JourneyLiteral",
  "NumericLiteral",
  "QuadrantLiteral",
  "SankeyLiteral",
])

/**
 * Whether the value of a treemap leaf has no sign, so that it is printed in
 * the shortest form: the value of a leaf with a sign stays as written.
 */
function isUnsigned(text: string): boolean {
  return !text.startsWith("+") && !text.startsWith("-")
}

/**
 * What a number is printed as: its shortest form where mermaid.js reads it as
 * a number, and for the coordinates of a Wardley map the form without the zeros
 * at the start only, since the examples write zeros at the end of their
 * fractions (docs/compatibility.md, Numbers in the shortest form).
 */
function numberFormOf(
  node: Node,
  key: string,
  text: string,
  next: string,
): string | undefined {
  if (node.type === "WardleyCoordinates") {
    return numberWithoutLeadingZeros(text)
  }
  // The counts of an ABNF repeat lose the zeros at their start, and a lower
  // bound of zero is left out where the `*` follows it: without it, a directive
  // between the two would stand before the repeat (docs/railroad.md, Repeats).
  if (node.type === "RailroadRepeatExpression") {
    return numberWithoutLeadingZeros(text)
  }
  if (node.type === "RailroadRepeatRange") {
    const count = numberWithoutLeadingZeros(text)
    return key === "minimum" && count === "0" && next === "*" ? "" : count
  }
  if (numberFields[node.type]?.includes(key) !== true) return undefined
  if (node.type !== "TreemapLeaf") return shortestNumber(text)
  // mermaid.js takes every `,` out of the value of a treemap leaf before it
  // reads it (docs/treemap.md, Numbers).
  // A value with `_` stays as written, its `,` too.
  if (!isUnsigned(text) || text.includes("_")) return undefined
  // A `,` that does not group thousands may be a slip for the decimal point,
  // which only its author can correct (docs/treemap.md, Numbers).
  if (hasMisplacedComma(text)) return undefined
  const read = text.split(",").join("")
  return shortestNumber(read) ?? (read === text ? undefined : read)
}

/**
 * Whether a `,` of a treemap value stands where no thousands are grouped: the
 * last group before the point has not three digits, or a digit follows a `,`
 * after the point. A `,` with no digit after it groups nothing.
 */
function hasMisplacedComma(text: string): boolean {
  const point = text.indexOf(".")
  if (point !== -1 && withoutTrailingCommas(text.slice(point)).includes(",")) {
    return true
  }
  const whole = withoutTrailingCommas(
    point === -1 ? text : text.slice(0, point),
  )
  const lastComma = whole.lastIndexOf(",")
  return lastComma !== -1 && whole.length - lastComma - 1 !== 3
}

/** `text` without the `,` at its end. */
function withoutTrailingCommas(text: string): string {
  let end = text.length
  while (text[end - 1] === ",") end--
  return text.slice(0, end)
}

/** The characters in a string that another reading of it could use. */
const quoteSensitive = "'\"\n\r\u2028\u2029`#<"

interface SourceRespellings {
  readonly byStart: ReadonlyMap<number, Respelling>
  /** The offsets of `byStart` in source order. */
  readonly starts: readonly number[]
  /** Whether a text with a tag needs a second layout with its written quotes. */
  readonly movesOrRemovesQuotes: boolean
}

const respellingsOfSource = new WeakMap<Source, SourceRespellings>()

/**
 * The string between `"` that reads the same as the string between `'`, or
 * undefined where the string is not between `'` or holds a character that could
 * be read in another way.
 */
function doubleQuoted(text: string): string | undefined {
  if (text.length < 2 || !text.startsWith("'") || !text.endsWith("'")) {
    return undefined
  }
  const content = text.slice(1, -1)
  return [...content].some((character) => quoteSensitive.includes(character))
    ? undefined
    : `"${content}"`
}

/**
 * The spaces and tabs at the end of the line that opens a hidden `---` block,
 * which are left out (docs/compatibility.md, Spaces and tabs after a hidden
 * form). A line break inside a directive does not end that line.
 */
function findHiddenOpeningRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const forms: Range[] = []
  collectRanges(source.root, (name) => name.endsWith("IgnoredText"), forms)
  for (const [start, end] of forms) {
    if (!source.text.startsWith("---", start)) continue
    const offset = indexOutsideDirectives(source, "\n", start)
    if (offset >= end) continue
    const lineEnd = source.text[offset - 1] === "\r" ? offset - 1 : offset
    let blanks = lineEnd
    while (isSpaceOrTab(source.text[blanks - 1])) blanks--
    if (blanks < lineEnd) found.set(blanks, { end: lineEnd, text: "" })
  }
}

/** The fields of the statements of a Wardley map that hold a name. */
const wardleyNameFields: readonly string[] = [
  "component",
  "from",
  "name",
  "parent",
  "secondName",
  "to",
]

/**
 * A name of a Wardley map between `'`, printed between `"`: unless its text
 * holds a `"`, which would need an escape. The `\'` of the text needs no escape
 * between `"` (docs/wardley.md, Names and quotes).
 */
function doubleQuotedName(text: string): string | undefined {
  if (text.length < 2 || !text.startsWith("'") || !text.endsWith("'")) {
    return undefined
  }
  const content = text.slice(1, -1)
  if (content.includes('"')) return undefined
  let printed = ""
  for (let index = 0; index < content.length; index++) {
    if (content[index] !== "\\") {
      printed += content[index]
      continue
    }
    index++
    printed += content[index] === "'" ? "'" : `\\${content[index]}`
  }
  return `"${printed}"`
}

/**
 * The offset after which the strings of a Wardley map keep their quotes: the
 * first `="` after a `<`, or the end of the text. mermaid.js rewrites a `="…"`
 * between a `<` and a `>` to `='…'`, also across statements, so another quote
 * after it can change what a map draws (docs/wardley.md, Names and quotes).
 */
function quotesKeptAfter(text: string): number {
  const tag = text.indexOf("<")
  const attribute = tag < 0 ? -1 : text.indexOf('="', tag)
  return attribute < 0 ? text.length : attribute
}

/** Records the starts of the strings below `node` that are a name of a map. */
function collectWardleyNames(node: Node, found: Set<number>): void {
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      if (item.type === "StringLiteral" && wardleyNameFields.includes(key)) {
        found.add(item.range[0])
      }
      collectWardleyNames(item, found)
    }
  }
}

/** Records the ranges of the outermost nodes below `node` of a wanted type. */
function collectRanges(
  node: Node,
  isWanted: (type: string) => boolean,
  found: Range[],
): void {
  for (const child of childrenOf(node)) {
    if (isWanted(child.type)) found.push(child.range)
    else collectRanges(child, isWanted, found)
  }
}

/**
 * Whether mermaid.js 10.9.8 rejects an ER diagram for a `:` that no
 * relationship stands before: one of a `:::`, or one of a style of a `classDef`
 * or a `style` statement.
 */
function isRejectedByVersionsWithoutStyling(source: Source): boolean {
  return (
    source.root.tokens.some(
      (token) => source.text.slice(...token.range) === ":::",
    ) || holdsColonInStyles(source, source.root)
  )
}

/** Whether a style below `node` holds a `:`. */
function holdsColonInStyles(source: Source, node: Node): boolean {
  if (node.type !== "ErClassDefStatement" && node.type !== "ErStyleStatement") {
    return childrenOf(node).some((child) => holdsColonInStyles(source, child))
  }
  return node.styles.some((style) =>
    source.text.slice(...style.range).includes(":"),
  )
}

/** Records the respelling of the numbers below `node` that have a field above. */
function collectNumbers(
  source: Source,
  node: Node,
  found: Map<number, Respelling>,
): void {
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      if (key === "styles" && item.type === "QuadrantLiteral") {
        addRadiusForm(source, item, found)
      } else if (!numberLiteralTypes.has(item.type)) {
        collectNumbers(source, item, found)
      } else {
        const text = source.text.slice(...item.range)
        const next = source.text.charAt(item.range[1])
        const printed = numberFormOf(node, key, text, next)
        if (printed !== undefined && printed !== text) {
          found.set(item.range[0], { end: item.range[1], text: printed })
        }
      }
    }
  }
}

/**
 * Records the respelling of the number of the `radius` style of a quadrant
 * chart, without the zeros at the start of its integer part: the style is one
 * literal, and only the number after its `:` changes.
 */
function addRadiusForm(
  source: Source,
  style: Node,
  found: Map<number, Respelling>,
): void {
  const text = source.text.slice(...style.range)
  const colon = text.indexOf(":")
  if (colon < 0 || text.slice(0, colon).trim() !== "radius") return
  const value = text.slice(colon + 1).trim()
  const printed = numberWithoutLeadingZeros(value)
  if (printed === undefined || printed === value) return
  const end = style.range[0] + text.trimEnd().length
  found.set(end - value.length, { end, text: printed })
}

/** The closer that answers each opener of a shape of a kanban board. */
const kanbanClosers = {
  "(": ")",
  "((": "))",
  "[": "]",
  "{{": "}}",
  ")": "(",
  "))": "((",
  "(-": "-)",
  "-)": "(-",
} as const

/**
 * The closer of a shape of a kanban board that does not match its opener is the
 * matching one, as the examples of the pinned mermaid.js write shapes. It stays
 * after `(-` and a text without quotes, since the text takes the `-` of the
 * matching closer, and where the id takes the dash of the opener, as in
 * `F-)bang(-` (docs/kanban.md, Shapes).
 */
function findCloserRespellings(
  source: Source,
  node: Node,
  found: Map<number, Respelling>,
): void {
  if (node.type === "KanbanShape") {
    const { opener, closer, label, range } = node
    // `-)` and `(-` pair too, though the id of a card takes the first dash.
    const pairsWithIdDash =
      opener === ")" && closer === "(-" && source.text[range[0] - 1] === "-"
    const matching = kanbanClosers[opener]
    const takesDash =
      opener === "(-" && (label.kind === "text" || found.has(label.range[0]))
    if (closer !== matching && !takesDash && !pairsWithIdDash) {
      const start = range[1] - closer.length
      found.set(start, { end: range[1], text: matching })
    }
    return
  }
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child !== null && child !== undefined)
        findCloserRespellings(source, child as Node, found)
    }
  }
}

/**
 * A bare `inertia` of a component of a Wardley map is `(inertia)`, as the
 * examples of the pinned mermaid.js write it (docs/wardley.md, Decorations).
 */
function findInertiaRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "WardleyDiagram") return
  for (const statement of body.body) {
    // A component of a pipeline has no decorations.
    if (statement.type !== "WardleyComponentStatement") continue
    for (const decoration of statement.decorations) {
      if (decoration.type !== "WardleyInertiaDecoration") continue
      const [start, end] = decoration.range
      const keyword = findTokensBetween(source, start, end).findLast(
        (token) => token.value === "inertia",
      )!
      found.set(keyword.range[0], {
        end: keyword.range[1],
        text: "(inertia)",
      })
    }
  }
}

/**
 * The names of a Wardley map that are only drawn, of an accelerator, a
 * deaccelerator, and a stage of an evolution, without the spaces and tabs that
 * the drawing does not show (docs/wardley.md, Names and quotes). Those after
 * `tailStart` stay as written.
 */
function findDrawnNameRespellings(
  source: Source,
  found: Map<number, Respelling>,
  tailStart = Number.POSITIVE_INFINITY,
): void {
  const { body } = source.root
  if (body.type !== "WardleyDiagram") return
  for (const statement of body.body) {
    const names =
      statement.type === "WardleyAcceleratorStatement" ||
      statement.type === "WardleyDeacceleratorStatement"
        ? [statement.name]
        : statement.type === "WardleyEvolutionStatement"
          ? statement.stages.flatMap((stage) =>
              stage.secondName === null
                ? [stage.name]
                : [stage.name, stage.secondName],
            )
          : []
    for (const { range } of names) {
      const [start, end] = range
      // A comment or a directive inside a name keeps the name as written.
      if (
        start >= tailStart ||
        findTriviaBetween(source, start, end).length > 0
      )
        continue
      const respelling = found.get(start)
      const written = withoutUndrawnBlanks(source.text.slice(start, end))
      const text = respelling?.text ?? source.text.slice(start, end)
      // A string that ends with a `=` without its blanks stays between `'`.
      const printed = written.endsWith("='")
        ? written
        : withoutUndrawnBlanks(text)
      if (printed !== text)
        found.set(start, { ...respelling, end, text: printed })
    }
  }
}

/**
 * A name with each run of spaces and tabs as one space, and between quotes with
 * none at its ends. A string of blanks only is one space, and an empty one stays
 * empty. The last blank of a string stays, as one space, after a `\`, which
 * would escape the quote, and between `"` after a `=`, which mermaid.js reads as
 * an attribute with the quote.
 */
function withoutUndrawnBlanks(name: string): string {
  const quote = name[0]
  if (quote !== '"' && quote !== "'") return collapseRuns(name)
  const written = collapseRuns(name.slice(1, -1))
  const content = trimBlanksStart(written)
  const trimmed = trimBlanksEnd(content)
  if (trimmed === "") return `${quote}${written}${quote}`
  let escapes = 0
  while (trimmed.at(-1 - escapes) === "\\") escapes++
  const needsBlank =
    escapes % 2 === 1 || (quote === '"' && trimmed.endsWith("="))
  const ends = needsBlank ? content : trimmed
  return `${quote}${ends}${quote}`
}

/**
 * The frame numbers of an eventmodeling diagram with two digits, as the
 * examples of the pinned mermaid.js write them: zeros are added or left out at
 * the start. mermaid.js reads two spellings of one number as two names, so the
 * numbers that the text writes with different counts of zeros stay as written
 * (docs/eventmodeling.md, Authored spellings).
 */
function findFrameNumberRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "EventmodelingDiagram") return
  const frames = body.body.flatMap((statement) => {
    switch (statement.type) {
      case "EventmodelingTimeFrameStatement":
      case "EventmodelingResetFrameStatement":
        return [
          statement.name,
          ...statement.sourceFrames.map((reference) => reference.frame),
        ]
      case "EventmodelingNoteStatement":
      case "EventmodelingGwtStatement":
        return [statement.sourceFrame]
      default:
        return []
    }
  })
  /** The spellings of each number that the text writes. */
  const spellings = new Map<string, Set<string>>()
  for (const { range } of frames) {
    const written = source.text.slice(...range)
    const number = numberWithoutLeadingZeros(written) ?? written
    spellings.set(number, (spellings.get(number) ?? new Set()).add(written))
  }
  for (const { range } of frames) {
    const written = source.text.slice(...range)
    const number = numberWithoutLeadingZeros(written)
    if (number === undefined || spellings.get(number)!.size > 1) continue
    const text = number.padStart(2, "0")
    if (text !== written) found.set(range[0], { end: range[1], text })
  }
}

/**
 * Records one space for the spaces and tabs before an `accTitle` or an
 * `accDescr` that follows something on its line: the `eventmodeling` header, or
 * the `}` of an `accDescr` block (docs/eventmodeling.md, Accessibility lines).
 */
function findEventmodelingPaddingRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "EventmodelingDiagram") return
  for (const [index, statement] of body.body.entries()) {
    if (
      statement.type !== "EventmodelingAccTitleStatement" &&
      statement.type !== "EventmodelingAccDescrStatement" &&
      statement.type !== "EventmodelingAccDescrBlockStatement"
    )
      continue
    const end = statement.range[0]
    let start = end
    while (start > 0 && isSpaceOrTab(source.text[start - 1])) start--
    if (start === end || source.text.slice(start, end) === " ") continue
    const previous = body.body[index - 1]
    if (
      previous === undefined
        ? source.text
            .slice(source.text.lastIndexOf("\n", start - 1) + 1, start)
            .trim() === "eventmodeling"
        : previous.type === "EventmodelingAccDescrBlockStatement" &&
          previous.range[1] === start
    )
      found.set(start, { end, text: " " })
  }
}

/**
 * A named entry of a radar curve takes its `:`, but for the axes named
 * `accTitle` and `accDescr`, whose name with a `:` mermaid.js reads as the
 * start of an accessibility line (docs/radar.md, Named entries).
 */
function findRadarColonRespellings(
  source: Source,
  map: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "RadarDiagram") return
  for (const statement of body.body) {
    if (statement.type !== "RadarCurveStatement") continue
    for (const curve of statement.curves) {
      for (const entry of curve.entries) {
        if (entry.type !== "RadarNamedEntry") continue
        const { name, range } = entry.axis
        // A written `:` follows the hidden forms after the name.
        const colonFrom = entry.textBeforeColon.at(-1)?.range[1] ?? range[1]
        if (
          name === "accTitle" ||
          name === "accDescr" ||
          findStructuralToken(source, colonFrom)?.value === ":"
        )
          continue
        map.set(range[0], { end: range[1], text: `${name}:` })
      }
    }
  }
}

/**
 * What the printer writes in place of a spelling that is printed in one form
 * (docs/compatibility.md, Spellings that are drawn the same): a keyword in the
 * case of the examples of the pinned mermaid.js, the direction of a header,
 * a string between `"`, a number in its shortest form, and a color of a style
 * in lower case.
 */
export function findRespellings(
  source: Source,
): ReadonlyMap<number, Respelling> {
  return respellingsOf(source).byStart
}

/**
 * A copy of the source whose layout writes every spelling as written, for a
 * step before layout that changes only where lines end. The spelling of the
 * text it writes is then decided once, when that text is printed.
 */
export function withWrittenSpellings(source: Source): Source {
  const written = { ...source }
  respellingsOfSource.set(written, {
    byStart: new Map(),
    starts: [],
    movesOrRemovesQuotes: false,
  })
  return written
}

/** The respellings of a source, found once, with their offsets in order. */
export function respellingsOf(source: Source): SourceRespellings {
  let found = respellingsOfSource.get(source)
  if (found === undefined) {
    const map = new Map<number, Respelling>()
    findTokenRespellings(source, map)
    findHiddenOpeningRespellings(source, map)
    findDirectionStatementRespellings(source, map)
    findDirectionTextRespellings(source, map)
    if (source.root.diagramType === "er") {
      findRelationshipRespellings(source, map)
      findErNumberLineRespellings(source, map)
    }
    if (source.root.diagramType === "packet") {
      findEqualRangeRespellings(source, map)
    }
    if (source.root.diagramType === "classDiagram") {
      findClassTagAnnotationRespellings(source, map)
    }
    findRadarColonRespellings(source, map)
    if (source.root.diagramType === "stateDiagram") {
      findRightOfRespellings(source, map)
    }
    if (source.root.diagramType === "wardley") {
      findInertiaRespellings(source, map)
    }
    // A link respells its label in the form of the diagram type, also a label
    // in quotes that the printer writes without them, so the quotes come first.
    findQuoteFormRespellings(source, map)
    // The closer after `(-` depends on whether the text keeps its quotes.
    if (source.root.diagramType === "kanban") {
      findCloserRespellings(source, source.root, map)
    }
    // The form of a link label is chosen for the arrow as it is printed.
    findArrowLengthRespellings(source, map)
    findLinkLabelRespellings(source, map)
    collectNumbers(source, source.root, map)
    findFrameNumberRespellings(source, map)
    findEventmodelingPaddingRespellings(source, map)
    findColorRespellings(source, map)
    for (const offset of findTextLineSemicolons(source))
      map.set(offset, { end: offset + 1, text: "" })
    findGanttListRespellings(source, map)
    findAgentflowClassListRespellings(source, map)
    findCutDirectiveGapRespellings(source, map)
    findBareMessageRespellings(source, map)
    findArchitectureMarkerRespellings(source, map)
    // No spelling is replaced in the text that is kept to its end (see
    // `findKeptTailStart`).
    const tailStart = findKeptTailStart(source)
    if (tailStart !== undefined)
      for (const start of map.keys()) if (start >= tailStart) map.delete(start)
    // Decide added quotes with all the other respellings in place.
    const movesOrRemovesQuotes = keepQuotesOfTags(source, map)
    // The commas of a C4 call are decided for the printed quotes.
    findC4CommaRespellings(source, map)
    // The blanks of a name are decided for its printed quotes.
    findDrawnNameRespellings(source, map, tailStart)
    if (source.quoteMarks !== undefined)
      markRespelledQuotes(source, map, source.quoteMarks)
    found = {
      byStart: map,
      starts: [...map.keys()].sort((a, b) => a - b),
      movesOrRemovesQuotes,
    }
    respellingsOfSource.set(source, found)
  }
  return found
}

/** Records `msg:` before each message that `introducedMessagesOf` lists. */
function findBareMessageRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  for (const [start, end] of introducedMessagesOf(source)) {
    const written = found.get(start)?.text ?? source.text.slice(start, end)
    found.set(start, { end, text: `msg: ${written}`, formattedOnly: true })
  }
}

/** The messages that `introducedMessagesOf` lists, of each source. */
const introducedMessages = new WeakMap<Source, ReadonlyMap<number, number>>()

/**
 * The commit messages of a gitGraph written as a bare string before which
 * `msg:` is printed, which says what the string is (docs/printed-form.md,
 * Forms decided under rule 4), as the end of each by its start. A line keeps
 * its bare strings where the line rule would ignore another `;` on it with
 * `msg:` added (docs/gitgraph.md, Messages).
 */
export function introducedMessagesOf(
  source: Source,
): ReadonlyMap<number, number> {
  let found = introducedMessages.get(source)
  if (found !== undefined) return found
  const { body } = source.root
  const lines = new Map<number, Range[]>()
  if (body.type === "GitgraphDiagram") {
    for (const statement of body.body) {
      if (statement.type !== "GitgraphCommitStatement") continue
      for (const option of statement.options) {
        if (
          option.type !== "GitgraphMessageOption" ||
          option.keyword !== null
        ) {
          continue
        }
        const line = lineStartOf(source, option.value.range[0])
        const values = lines.get(line)
        if (values === undefined) lines.set(line, [option.value.range])
        else values.push(option.value.range)
      }
    }
  }
  found = new Map(
    [...lines].flatMap(([line, values]) =>
      editsChangeIgnoredSemicolons(
        source,
        line,
        values.map(([start]) => ({
          range: [start, start],
          replacement: "msg: ",
        })),
      )
        ? []
        : values,
    ),
  )
  introducedMessages.set(source, found)
  return found
}

/** The items of a list of a Gantt chart that the printer writes in lower case. */
const ganttListWords: ReadonlySet<string> = new Set([
  "friday",
  "monday",
  "saturday",
  "sunday",
  "thursday",
  "tuesday",
  "wednesday",
  "weekends",
])

/**
 * Records the respellings of the lists of `includes` and `excludes`: the case
 * of a word that the examples write, and nothing for a `,`, since the items are
 * separated by spaces (docs/gantt.md, Lists). A list of commas alone keeps one,
 * since the statement needs a list.
 */
function findGanttListRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "GanttDiagram") return
  for (const statement of body.body) {
    if (
      statement.type !== "GanttIncludesStatement" &&
      statement.type !== "GanttExcludesStatement"
    )
      continue
    for (const item of statement.items) {
      const text = source.text.slice(...item.range)
      const lower = text.toLowerCase()
      if (text !== lower && ganttListWords.has(lower))
        found.set(item.range[0], {
          end: item.range[1],
          text: lower,
        })
    }
    const commas = findCommas(source, statement.range)
    recordEmptyItemCommas(source, commas, statement.items, found)
    // The items are printed with spaces alone, unless a list has none, it
    // stands on a line that holds a `;` or stays as written (see
    // `findGanttKeptLines`), or a directive that is not closed stands right
    // before a `,`.
    const keepsCommas =
      statement.items.length === 0 ||
      commas.some(([start]) => {
        const { joined, verbatim } = findGanttKeptLines(source)
        const line = lineStartOf(source, start)
        return (
          joined.has(line) ||
          verbatim.has(line) ||
          isAfterUnclosedDirective(source, start)
        )
      })
    if (!keepsCommas)
      for (const [start, end] of commas)
        found.set(start, { end, text: "", formattedOnly: true })
    // Without the `,` right after a `%%{`, the `%%{` would take the word that
    // follows as a directive (docs/compatibility.md, A `%%{` that would open a
    // directive).
    const { items, range } = statement
    for (const [start, end] of commas) {
      const next = items[findFirstIndex(items, (item) => item.range[0] >= end)]
      if (wouldOpenDirective(source, start, next?.range[0] ?? range[1]))
        found.delete(start)
    }
  }
}

/**
 * Records nothing for the `,` of the empty items of the list of a `class`
 * statement of an agentflow diagram (docs/agentflow.md, Vertices and lists).
 */
function findAgentflowClassListRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  if (source.root.body.type !== "AgentflowDiagram") return
  for (const statement of findNodes(
    source.root,
    (node) => node.type === "AgentflowClassStatement",
  )) {
    const { ids, range, cssClass } = statement
    recordEmptyItemCommas(
      source,
      findCommas(source, [range[0], cssClass.range[0]]),
      ids.filter((id) => id !== null),
      found,
    )
  }
}

/** The `,` tokens between `start` and `end`. */
function findCommas(source: Source, [start, end]: Range): readonly Range[] {
  const commas: Range[] = []
  for (
    let token = findStructuralToken(source, start);
    token !== undefined && token.range[0] < end;
    token = findStructuralToken(source, token.range[1])
  ) {
    if (token.value === ",") commas.push(token.range)
  }
  return commas
}

/**
 * Records nothing for each of the `commas` of a list that separates none of its
 * items: an empty item is left out with its comma. A list of commas alone keeps
 * one, since the statement needs a list. A comma that ends a directive that is
 * not closed stays: without it the directive takes the item after it.
 */
function recordEmptyItemCommas(
  source: Source,
  commas: readonly Range[],
  items: readonly { readonly range: Range }[],
  found: Map<number, Respelling>,
): void {
  // A comma separates something where an item follows it and one stands
  // before it, after the comma that was kept last.
  let itemIndex = 0
  let separated = 0
  const kept = commas.filter(([comma]) => {
    while (itemIndex < items.length && items[itemIndex].range[0] < comma)
      itemIndex++
    const separates = itemIndex > separated && itemIndex < items.length
    if (separates) separated = itemIndex
    return separates
  })
  if (items.length === 0) appendItems(kept, commas.slice(0, 1))
  const keptStarts = new Set(kept.map(([comma]) => comma))
  for (const [from, to] of commas) {
    if (!keptStarts.has(from) && !isAfterUnclosedDirective(source, from))
      found.set(from, { end: to, text: "", formattedOnly: true })
  }
}

/**
 * Records `TB` for the `TD` of a direction statement: of a use case diagram
 * (docs/usecase.md, Direction and accessibility), and of a flowchart, a
 * swimlane diagram, and an agentflow diagram, except where some versions that
 * count draw the two differently (docs/flowchart.md, Direction).
 */
function findDirectionStatementRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const statements = findNodes(
    source.root,
    (node) =>
      node.type === "FlowchartDirectionStatement" ||
      node.type === "AgentflowDirectionStatement" ||
      node.type === "UsecaseDirectionStatement",
  )
  if (statements.length === 0) return
  for (const statement of statements) {
    const respelled =
      statement.type === "UsecaseDirectionStatement"
        ? statement.direction === "TD"
        : (statement.type === "FlowchartDirectionStatement" ||
            statement.type === "AgentflowDirectionStatement") &&
          isDirectionRespelledAsTB(source, statement)
    if (!respelled) continue
    // The value is the first token `TD` after the text that mermaid.js does
    // not read before the statement, which can be `TD` itself.
    let token = findStructuralToken(
      source,
      ("textBefore" in statement
        ? statement.textBefore?.range[1]
        : undefined) ?? statement.range[0],
    )
    while (token !== undefined && token.value !== "TD")
      token = findStructuralToken(source, token.range[1])
    if (token !== undefined && token.range[1] <= statement.range[1])
      found.set(token.range[0], { end: token.range[1], text: "TB" })
  }
}

/**
 * Records one space for each run of spaces and tabs in the text of a direction
 * line that mermaid.js does not read, outside its directives and comments
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same). The oldest version that counts reads the line of an ER diagram as
 * entities, so a run between two `"` is read in quotes there and stays
 * (docs/er.md, Direction).
 */
function findDirectionTextRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  for (const statement of findNodes(source.root, (node) =>
    node.type.endsWith("DirectionStatement"),
  )) {
    for (const text of childrenOf(statement)) {
      const [start, end] = text.range
      const triviaEnds = new Map(
        findTriviaBetween(source, start, end).map((item) => item.range),
      )
      let from = start
      while (from < end) {
        const skipped = triviaEnds.get(from)
        if (skipped !== undefined) {
          from = skipped
          continue
        }
        let to = from
        while (to < end && isSpaceOrTab(source.text[to])) to++
        const run = source.text.slice(from, to)
        if (
          run !== "" &&
          run !== " " &&
          !isInQuotedDirectionText(source, statement, from, to)
        )
          found.set(from, { end: to, text: " " })
        from = Math.max(to, from + 1)
      }
    }
  }
}

/**
 * Records `<` for the marker at the start of an architecture edge and `>` for
 * the one at its end, however each is written: mermaid.js reads only whether a
 * marker is there (docs/architecture.md, Arrow lines).
 */
function findArchitectureMarkerRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "ArchitectureDiagram") return
  for (const statement of body.body) {
    if (statement.type !== "ArchitectureEdgeStatement") continue
    let pastLine = false
    for (const { type, range } of findTokensBetween(
      source,
      ...statement.arrow.range,
    )) {
      // The title and the hidden forms of the arrow are `RawText`; only its
      // own marks are `Punctuator`s.
      if (type !== "Punctuator") continue
      const written = source.text.slice(...range)
      if (written.startsWith("-")) pastLine = true
      if (written !== "<" && written !== ">") continue
      const text = pastLine ? ">" : "<"
      if (written !== text) found.set(range[0], { end: range[1], text })
    }
  }
}

/**
 * Whether the raw token is a closed `%%{ … }%%` form on the line of the header,
 * which can stand between a header and its colon as a directive does, and the
 * `:` after it is not followed by a comment. Without the `:`, a form on a
 * later line would be read as a line of the body, and a comment would join the
 * line of the header (docs/radar.md, Header).
 */
function isHiddenFormOfHeaderLine(
  source: Source,
  headerLineEnd: number,
  token: Token,
): boolean {
  if (token.range[0] > headerLineEnd) return false
  const text = source.text.slice(...token.range)
  if (!text.startsWith("%%{") || !text.endsWith("}%%")) return false
  const colon = findStructuralToken(source, token.range[1])
  if (colon?.value !== ":") return true
  // A comment or a directive between the form and the colon keeps it: the line
  // break that leaving out the colon takes along cannot be joined beside one.
  if (findTriviaBetween(source, token.range[1], colon.range[0]).length > 0)
    return false
  const next = skipBlanksAndDirectives(source, colon.range[1])
  return !source.text.startsWith("%%", next)
}

/**
 * The name that the keyword of the header `text`, which ends at `end`, is
 * printed with, or undefined where it stays as written.
 */
function respellHeader(
  source: Source,
  end: number,
  text: string,
): string | undefined {
  const type = source.root.diagramType
  // The keyword of the header stays as written, since some versions that count
  // do not read every name of a header, except for the diagram types that every
  // version reads and draws alike with the short name. A root that starts with
  // `-beta` and stands on the line of the header keeps the header as written:
  // the short name followed by it would be read as the long name, and the root
  // would be lost. mermaid.js removes the directives before it reads the header,
  // so they do not separate the two (docs/ishikawa.md, Header).
  const shortName = shortHeaderNames[type]
  if (
    shortName !== undefined &&
    toAsciiLowerCase(text).startsWith(shortName) &&
    !(startsWithBetaWord(source, end) && keepsRootOnHeaderLineOf(source))
  ) {
    return shortName
  }
  if (text === "graph" && !settingsKeepHeaderName(source, "flowchart")) {
    return "flowchart"
  }
  if (text === "stateDiagram" && !settingsKeepHeaderName(source, "state")) {
    return "stateDiagram-v2"
  }
  return betaHeaderNames[type] === toAsciiLowerCase(text)
    ? betaHeaderNames[type]
    : undefined
}

/**
 * Records the respelling of the tokens that are respelled one by one: a
 * keyword, the direction of a header, the assignment of the EBNF notation, the
 * colon after the header of a cynefin, a gitGraph, or a radar diagram, and a
 * string.
 */
function findTokenRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const type = source.root.diagramType
  const spellings = keywordSpellings[type] ?? {}
  // mermaid.js 10.9.8 reads the words of these statements as entities, so their
  // keywords are respelled only in a text that it rejects. In the body of a
  // subgraph, mermaid.js lists the keyword as a node of the subgraph, as
  // written, and an entity of that name is drawn inside it (docs/er.md,
  // Subgraphs).
  const stylingSpellings: Readonly<Record<string, string>> =
    type === "er" && isRejectedByVersionsWithoutStyling(source)
      ? {
          ...erClassKeywordSpellings,
          ...(source.text.includes("#") ? {} : erStyleKeywordSpellings),
        }
      : {}
  const subgraphs: Range[] = []
  collectRanges(
    source.root,
    (name) => name === "ErSubgraphStatement",
    subgraphs,
  )
  const tokens = source.root.tokens
  const omittedColons = omittedEbnfColonsOf(source)
  const headerIndex = tokens.findIndex((token) => token.type === "Keyword")
  // The direction of a header is the keyword that follows it.
  const headerEnd = tokens[headerIndex]?.range[1]
  const direction =
    headerEnd === undefined ? undefined : findStructuralToken(source, headerEnd)
  const directionIndex =
    (directionSpellings[type] !== undefined ||
      type === "flowchart-v2" ||
      type === "flowchart-elk") &&
    headerIndex !== -1 &&
    direction?.type === "Keyword" &&
    textRead(
      source,
      tokens[headerIndex].range[1],
      direction.range[0],
    ).trim() === ""
      ? tokens.indexOf(direction)
      : -1
  const lineBreak = source.text.indexOf("\n", headerEnd)
  const headerLineEnd = lineBreak === -1 ? source.text.length : lineBreak
  // The colon of a header follows it, with closed directives between them, and
  // in a gitGraph a hidden YAML block too. The colon of a gitGraph stays after
  // a directive, since a version that counts rejects `gitGraph %%{x}%%` that a
  // statement follows on the next line, and accepts it with the colon
  // (docs/compatibility.md, The colon after a header; Forms kept for versions
  // of mermaid.js that count). A hidden YAML block between them does not keep
  // it: the versions that count read the header the same with the colon and
  // without it, or reject both. Where 10.9.8 reads the block as text, the text
  // is compared as a whole (see `readOpenYaml`).
  const afterHeader = tokens.findIndex(
    (token, index) =>
      index > headerIndex &&
      token.type !== "Directive" &&
      (token.type !== "RawText" ||
        headerEnd === undefined ||
        (type !== "gitGraph" &&
          !isHiddenFormOfHeaderLine(source, headerLineEnd, token))),
  )
  const between = tokens.slice(headerIndex + 1, afterHeader)
  const colonIndex =
    type === "gitGraph" &&
    between.some((token) => token.type === "Directive") &&
    !between.some((token) => token.type === "RawText")
      ? -1
      : afterHeader

  const names = new Set<number>()
  if (type === "wardley") collectWardleyNames(source.root, names)
  const keptAfter =
    type === "wardley" ? quotesKeptAfter(source.text) : source.text.length

  // The label of a flow of a Wardley map is between `'` only (`+'moving'>`).
  const arrows: Range[] = []
  collectRanges(source.root, (name) => name === "WardleyArrow", arrows)
  tokens.forEach((token, index) => {
    const text = source.text.slice(...token.range)
    let respelled: string | undefined
    if (token.type === "Keyword" && index === headerIndex) {
      const name = respellHeader(source, token.range[1], text)
      const absent = absentDirectionSpelling(source)
      respelled = absent === undefined ? name : `${name ?? text} ${absent}`
    } else if (token.type === "Keyword") {
      respelled =
        index === directionIndex
          ? headerDirectionSpelling(source, type, text)
          : (keywordAliases[type]?.[text] ??
            spellings[text.toLowerCase()] ??
            (subgraphs.some(
              ([from, to]) => from <= token.range[0] && token.range[1] <= to,
            )
              ? undefined
              : stylingSpellings[text.toLowerCase()]))
    } else if (token.type === "Punctuator") {
      respelled =
        headerColonTypes.has(type) &&
        index === colonIndex &&
        text === ":" &&
        !isTouchedAfter(source, token.range[1]) &&
        (type === "gitGraph" ||
          !(
            keepsColonAfterUnclosedDirective(source, token.range[0]) ||
            keepsColonOnKeptLine(source, token.range[0])
          ))
          ? ""
          : // A `::=` whose colons the line rule needs stays as written.
            text === "::=" && !omittedColons.has(token.range[0])
            ? undefined
            : punctuationAliases[type]?.[text]
    } else if (
      token.type === "String" &&
      singleQuoteTypes.has(type) &&
      token.range[0] < keptAfter &&
      // Between `"`, a `=` at the end of a string of a Wardley map would make a
      // `="` of its own.
      !(type === "wardley" && text.endsWith("='")) &&
      !arrows.some(
        ([from, to]) => from <= token.range[0] && token.range[1] <= to,
      )
    ) {
      respelled = names.has(token.range[0])
        ? doubleQuotedName(text)
        : doubleQuoted(text)
    }
    if (respelled !== undefined && respelled !== text) {
      found.set(token.range[0], { end: token.range[1], text: respelled })
    }
  })
}

/**
 * Whether the `;` that takes the place of the colon, or the `---` of a hidden
 * YAML block, follows the offset directly: the header without its colon would
 * not read the same before them, and the printer keeps them where they are.
 */
function isTouchedAfter(source: Source, offset: number): boolean {
  const position = skipRemovedBeforeLineRule(source, offset)
  return (
    source.keepsHeaderColon === true ||
    // A radar header is read the same before a `;` with the colon and without.
    (source.text[position] === ";" &&
      source.root.body.type !== "RadarDiagram" &&
      !isDecidedAfterPrinting(source, offset)) ||
    source.text[position] === "-" ||
    // A directive that is not closed takes the line break, so the next
    // statement follows the colon directly, and the line cannot be split.
    (joinsNextLine(source, offset) && !isCommentNext(source, offset))
  )
}

/**
 * Whether a comment is the first thing after the offset in a radar, cynefin,
 * or gitGraph diagram, the directives that are not closed left out: no
 * statement would join the header, so its colon needs no keeping. A cynefin
 * header before a comment that holds a U+2028 or a U+2029 is rejected without
 * the colon by some versions that count (docs/compatibility.md, The colon after
 * a header).
 */
function isCommentNext(source: Source, offset: number): boolean {
  const type = source.root.body.type
  if (
    type !== "RadarDiagram" &&
    type !== "CynefinDiagram" &&
    type !== "GitgraphDiagram"
  ) {
    return false
  }
  let position = offset
  while (position < source.text.length) {
    const item = findTriviaAt(source, position)
    if (item?.type === "Directive" && !item.closed) position = item.range[1]
    else if (item === undefined && isWhitespace(source.text[position]))
      position++
    else
      return (
        item?.type === "Comment" &&
        !(
          type === "CynefinDiagram" &&
          includesLineSeparator(source.text.slice(...item.range))
        )
      )
  }
  return false
}

/**
 * Whether the printed text decides a header colon that a directive parts from
 * the `;` after it: in a cynefin diagram a space may be printed before the
 * directive. The header printer keeps the colon where the `;` still follows
 * the header word (`keepsHeaderColon`, docs/compatibility.md, The colon after
 * a header).
 */
function isDecidedAfterPrinting(source: Source, offset: number): boolean {
  return (
    source.root.body.type === "CynefinDiagram" &&
    source.text.startsWith("%%{", offset)
  )
}

/**
 * Records the respelling of the position of a note on the right, `RIGHT OF` as
 * `right of`. mermaid.js compares the position of a note with `left of` as
 * written and draws every other one on the right, so another case of `left of`
 * stays (docs/state.md, Keyword case).
 */
function findRightOfRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const tokens = source.root.tokens
  for (const [index, token] of tokens.entries()) {
    if (token.type !== "Keyword" || token.value.toLowerCase() !== "right") {
      continue
    }
    const next = tokens[index + 1]
    if (next?.type !== "Keyword" || next.value.toLowerCase() !== "of") continue
    for (const keyword of [token, next]) {
      const text = keyword.value.toLowerCase()
      if (keyword.value !== text) {
        found.set(keyword.range[0], { text, end: keyword.range[1] })
      }
    }
  }
}

/**
 * Whether the colon of a radar or cynefin header at `offset` stays because its
 * line would read otherwise without it: the line rule would read a `;` that it
 * ignores (common.md, The `style` and `classDef` lines), which neither diagram
 * type accepts, or a statement could join the header where a directive that is
 * not closed stands before the colon, with at most whitespace and other
 * directives between them, on a line kept as written
 * (docs/compatibility.md, The colon after a header).
 */
function keepsColonOnKeptLine(source: Source, offset: number): boolean {
  const line = lineStartOf(source, offset)
  let previous = previousRead(source, offset)
  while (isWhitespace(source.text[previous]))
    previous = previousRead(source, previous)
  return (
    (source.verbatimDescriptionLines?.has(line) === true &&
      source.root.directives.some(
        ({ range, closed }) =>
          !closed && range[0] > previous && range[1] <= offset,
      )) ||
    editsChangeSemicolons(
      source,
      line,
      [{ range: [offset, offset + 1], replacement: "" }],
      () => true,
      () => false,
    )
  )
}

/**
 * Whether the colon of a radar or cynefin header at `offset` stays because only
 * whitespace separates it from a directive that is not closed before it on its
 * line (docs/compatibility.md, The colon after a header). It stays where that
 * whitespace holds a character other than a space or a tab, which a second
 * formatting would drop without the colon, and where a statement is the first
 * thing after the colon, the directives that are not closed left out: without
 * the colon the directive would take the whitespace or the line break after it,
 * and the statement would join the header. The colon of a cynefin header stays
 * also where that first thing is a comment that holds a U+2028 or a U+2029: some
 * versions that count reject the header without the colon (docs/compatibility.md,
 * Forms kept for versions of mermaid.js that count).
 */
function keepsColonAfterUnclosedDirective(
  source: Source,
  offset: number,
): boolean {
  if (!isAfterUnclosedDirective(source, offset)) return false
  const before = source.text.slice(0, offset)
  const gap = before.slice(before.trimEnd().length)
  if ([...gap].some((character) => !isSpaceOrTab(character))) return true
  let position = offset + 1
  while (position < source.text.length) {
    const item = findTriviaAt(source, position)
    if (item?.type === "Directive" && !item.closed) position = item.range[1]
    else if (item === undefined && isWhitespace(source.text[position]))
      position++
    else
      return (
        item === undefined ||
        (source.root.body.type === "CynefinDiagram" &&
          item.type === "Comment" &&
          includesLineSeparator(source.text.slice(...item.range)))
      )
  }
  return false
}

/**
 * The word cardinalities that some versions that count read otherwise where a
 * number touches them: they read the number and the first word as one name, so
 * `2only one` is the entity `2only` to them.
 */
const wordsReadWithNumber: ReadonlySet<string> = new Set([
  "only one",
  "zero or one",
  "one or many",
  "zero or many",
])

/**
 * Whether the left cardinality of the relationship from `left` is a word that
 * stays as written, against the entity: a number touches it, so another
 * spelling or a space is rejected by some of the versions that count or drawn
 * otherwise (docs/er.md, Relationship spacing).
 */
export function isWordKeptAfterNumber(
  source: Source,
  left: ErEntityReference,
  word: Token,
): boolean {
  if (left.cssClasses.length > 0 || left.name.type !== "ErIdentifier")
    return false
  if (![...left.name.name].every((char) => char >= "0" && char <= "9"))
    return false
  // mermaid.js removes the directives before it reads the text.
  let position = left.range[1]
  for (const directive of findDirectiveRangesBetween(
    source,
    position,
    word.range[0],
  )) {
    if (directive[0] !== position) return false
    position = directive[1]
  }
  return (
    position === word.range[0] &&
    wordsReadWithNumber.has(toAsciiLowerCase(source.text.slice(...word.range)))
  )
}

/**
 * Records the respelling of the three units of each relationship of an ER
 * diagram as symbols: `only one to zero or more` is `||--o{`.
 */
function findRelationshipRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  // A statement of a relationship holds no other one, so a match cannot
  // contain another match.
  const statements = findNodes(
    source.root,
    (node) => node.type === "ErRelationshipStatement",
  )
  for (const statement of statements) {
    if (statement.type !== "ErRelationshipStatement") continue
    const { relationship } = statement
    const units = source.root.tokens.filter(
      (token) =>
        token.range[0] >= relationship.range[0] &&
        token.range[1] <= relationship.range[1],
    )
    const symbols = [
      leftCardinalitySymbols[relationship.leftCardinality],
      lineSymbols[relationship.line],
      rightCardinalitySymbols[relationship.rightCardinality],
    ]
    if (units.length !== 3) continue
    units.forEach((unit, index) => {
      const symbol = symbols[index]
      // `u`, the cardinality `md-parent`, has no symbol and stays as written.
      if (
        symbol !== undefined &&
        source.text.slice(...unit.range) !== symbol &&
        !(index === 0 && isWordKeptAfterNumber(source, statement.left, unit))
      ) {
        found.set(unit.range[0], { end: unit.range[1], text: symbol })
      }
    })
  }
}

/**
 * The offset of the `-` of a range of a packet diagram that starts and ends at
 * the same position, with nothing but whitespace and the `-` between its ends:
 * the printer writes such a range as the position alone. Undefined for another
 * range.
 */
function findEqualRangeDash(
  source: Source,
  range: PacketRangeBlockStatement,
): number | undefined {
  const { start, end } = range
  const between = source.text.slice(start.range[1], end.range[0])
  if (
    source.text.slice(...start.range) !== source.text.slice(...end.range) ||
    between.trim() !== "-"
  ) {
    return undefined
  }
  return start.range[1] + between.indexOf("-")
}

/**
 * Records the respelling of a range of a packet diagram that starts and ends
 * at the same position as the position alone: `4-4` is `4`.
 */
function findEqualRangeRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  // A packet range has only literal and ignored-text leaves as children, so
  // traversing below a match cannot select another range.
  const ranges = findNodes(
    source.root,
    (node) => node.type === "PacketRangeBlockStatement",
  )
  for (const child of ranges) {
    if (child.type !== "PacketRangeBlockStatement") continue
    const dash = findEqualRangeDash(source, child)
    if (dash === undefined) continue
    found.set(dash, { end: dash + 1, text: "" })
    found.set(child.end.range[0], { end: child.end.range[1], text: "" })
  }
}

/**
 * The text that a printer writes for a stretch that starts with a token, with
 * the token in the form it prints: `printed` is the stretch as the printer
 * writes it, or undefined where it writes the stretch as written.
 */
export function printedStretch(
  source: Source,
  start: number,
  end: number,
  printed: string | undefined,
): string | undefined {
  const respelling = findRespellings(source).get(start)
  if (respelling === undefined) return printed
  const text = printed ?? source.text.slice(start, end)
  const token = source.text.slice(start, respelling.end)
  return text.startsWith(token)
    ? respelling.text + text.slice(token.length)
    : text
}

/** The text of a token that a printer writes itself, in the form it prints. */
export function printedToken(source: Source, token: Token): string {
  return findRespellings(source).get(token.range[0])?.text ?? token.value
}

/**
 * The source text between two offsets with the spellings that are printed in
 * one form replaced: the text a printer writes for a stretch that it prints as
 * written. A token that the stretch holds in part keeps its spelling.
 */
export function writtenWithRespellings(
  source: Source,
  start: number,
  end: number,
): string {
  const { byStart, starts } = respellingsOf(source)
  // The first respelling that starts at or after `start`.
  let low = 0
  let high = starts.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (starts[middle] < start) low = middle + 1
    else high = middle
  }
  let text = ""
  let at = start
  for (let index = low; index < starts.length && starts[index] < end; index++) {
    const respelling = byStart.get(starts[index])!
    if (respelling.formattedOnly === true) {
      // A label printed as an atom of its own gets the spaces of the
      // formatted link. Inside a larger stretch it keeps its written gaps.
      if (starts[index] === start && respelling.end === end)
        return respelling.text
      continue
    }
    if (respelling.end > end) break
    text += source.text.slice(at, starts[index]) + respelling.text
    at = respelling.end
  }
  return text + source.text.slice(at, end)
}

/**
 * The atoms with each respelling that spans several atoms (a label of a link
 * written in the other form) replaced by one atom that holds the respelled
 * text, for the atoms that have no planned layout of their own.
 */
export function mergeRespelledAtoms(
  source: Source,
  atoms: readonly Atom[],
): readonly Atom[] {
  const { byStart } = respellingsOf(source)
  const merged: Atom[] = []
  for (let index = 0; index < atoms.length; index++) {
    const respelling = byStart.get(atoms[index].start)
    let last = index
    while (last < atoms.length && atoms[last].end < (respelling?.end ?? 0)) {
      last++
    }
    const spanned = atoms.slice(index, last + 1)
    if (
      respelling !== undefined &&
      last > index &&
      atoms[last].end === respelling.end &&
      spanned.every((atom) => atom.doc === undefined)
    ) {
      merged.push({
        start: atoms[index].start,
        end: respelling.end,
        doc: respelling.text,
      })
      index = last
    } else {
      merged.push(atoms[index])
    }
  }
  return merged
}
