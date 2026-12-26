import {
  descriptionFormOf,
  isEmptyStatementInBlock,
  readDescriptionBlock,
} from "./accessibility-form.ts"
import { appendItems, findNodes } from "./collections.ts"
import { nameText, subgraphId } from "./flowchart-clusters.ts"
import type {
  FlowchartStyleStatement,
  AgentflowStyleStatement,
  FlowchartClassDefStatement,
  AgentflowClassDefStatement,
  FlowchartLinkStyleStatement,
  AgentflowLinkStyleStatement,
  FlowchartDefaultLinkStyleStatement,
  AgentflowDefaultLinkStyleStatement,
  AgentflowFlowStatement,
  AgentflowGlobalStatement,
  AgentflowStatement,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  Node,
  Range,
  Root,
  Token,
} from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import {
  nodesAt,
  completeKeptLines,
  editsChangeSemicolons,
  findSemicolonsReadAfterEdits,
  editsChangeIgnoredSemicolons,
  findDirectionValueEnd,
  gapsInMatchingRuns,
  isDroppedBeforeSeparator,
  isIgnoredByLineRule,
  joinsNextLine,
  lineEndOf,
  lineStartOf,
  splitsClosing,
  isInEmptyDescriptionBlock,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import type { TextEdit } from "./layout.ts"
import { replaceInAtoms } from "./layout.ts"
import type { AtomLayout } from "./atoms.ts"
import { gapEditsOnLine } from "./atoms.ts"
import {
  agentflowValueNodeTypes,
  endsWithClickFragment,
  keepsNameTerminator,
} from "./agentflow-layout.ts"
import {
  AGENTFLOW_KEYWORDS,
  endsWithUnit,
  FLOWCHART_KEYWORDS,
} from "./graph-units.ts"
import { valueNodeTypes as flowchartValueNodeTypes } from "./flowchart-layout.ts"
import { findGraphEndKeyword } from "./graph-layout.ts"
import { findSemicolonTail } from "./text-runs.ts"
import {
  findCoveringRange,
  findDirectiveEndingAt,
  findFirstIndex,
  isInlineWhitespace,
  isWhitespace,
  readDiagramText,
  findStructuralToken,
  findTokensBetween,
  findTriviaBetween,
  textRead,
  findTokenEndingBefore,
  isDigit,
} from "./source.ts"

export type GraphStatement = FlowchartStatement | AgentflowStatement

/**
 * The words that read a line break only where a `:` or `{` follows it, which no
 * break of the printer puts after them (diagrams/flowchart.md, The statement
 * context, rules 1 to 3).
 */
const ACCESSIBILITY_WORDS: ReadonlySet<string> = new Set([
  "accTitle",
  "accDescr",
])

/** The statements of a graph and the separators needed before a line break. */
export interface GraphKeptLines<
  Statement extends GraphStatement,
> extends KeptLines {
  readonly statements: readonly Statement[]
  /** The words that read a line break after them. */
  readonly words: readonly string[]
  readonly afterWords: ReadonlySet<number>
  readonly splitClosings: readonly number[]
}

type FlowchartStyles =
  | FlowchartStyleStatement
  | FlowchartClassDefStatement
  | FlowchartLinkStyleStatement
  | FlowchartDefaultLinkStyleStatement

type StyleStatement =
  | FlowchartStyles
  | AgentflowStyleStatement
  | AgentflowClassDefStatement
  | AgentflowLinkStyleStatement
  | AgentflowDefaultLinkStyleStatement

/**
 * The `;` after an empty description block and any directives on the line
 * where the block ends, where mermaid.js reads it as no member of the container
 * that holds the block, and only `end`, directives, comments, and `;` that the
 * line rule ignores follow it on the line; otherwise undefined. A block that
 * moves to a line of its own leaves such a `;` behind: after the block it would
 * be a statement of the container, and a `;` that the line rule ignores before
 * an `end` would keep the line only until the `end` has moved to a line of its
 * own. Comments are not tokens.
 */
export function findSemicolonLeftByBlock(
  source: Source,
  block: { readonly range: Range },
  members: readonly GraphStatement[],
): number | undefined {
  const { tokens } = source.root
  let at = findFirstIndex(tokens, (token) => token.range[0] >= block.range[1])
  while (tokens[at]?.type === "Directive") at++
  const lineEnd = lineEndOf(source, block.range[1] - 1)
  const semicolon = tokens[at]
  if (semicolon?.value !== ";" || semicolon.range[0] >= lineEnd)
    return undefined
  const offset = semicolon.range[0]
  if (
    !source.ignoredSemicolons.has(offset) &&
    members.some(
      (member) =>
        (member.type === "FlowchartEmptyStatement" ||
          member.type === "AgentflowEmptyStatement") &&
        member.range[0] === offset,
    )
  )
    return undefined
  for (at++; at < tokens.length && tokens[at].range[0] < lineEnd; at++) {
    const { type, value, range } = tokens[at]
    if (
      type !== "Directive" &&
      value !== "end" &&
      !source.ignoredSemicolons.has(range[0])
    )
      return undefined
  }
  return offset
}

/** The style-bearing family shared by both graph line rules. */
export function isStyleStatement(statement: Node): statement is StyleStatement {
  return (
    isFlowchartStyleStatement(statement) ||
    statement.type === "AgentflowStyleStatement" ||
    statement.type === "AgentflowClassDefStatement" ||
    statement.type === "AgentflowLinkStyleStatement" ||
    statement.type === "AgentflowDefaultLinkStyleStatement"
  )
}

/** A statement whose styles use the flowchart layout, also in swimlane. */
export function isFlowchartStyleStatement(
  statement: Node,
): statement is FlowchartStyles {
  return (
    statement.type === "FlowchartStyleStatement" ||
    statement.type === "FlowchartClassDefStatement" ||
    statement.type === "FlowchartLinkStyleStatement" ||
    statement.type === "FlowchartDefaultLinkStyleStatement"
  )
}

const DIRECTION = "direction"
const DIRECTION_VALUES: readonly string[] = ["TB", "BT", "RL", "LR", "TD"]

/** The graph containers whose body is visited by the shared line rules. */
export function holdsStatements(
  statement: Node,
): statement is
  | FlowchartSubgraphStatement
  | AgentflowFlowStatement
  | AgentflowGlobalStatement {
  return (
    statement.type === "FlowchartSubgraphStatement" ||
    statement.type === "AgentflowFlowStatement" ||
    statement.type === "AgentflowGlobalStatement"
  )
}

/**
 * The lines of a `style`, `classDef`, or `linkStyle` statement that hold a
 * U+2028 or U+2029 and a `;`, from the start of the statement to the end of
 * the line: the line is printed as written, from where its statement starts,
 * so a U+2028 or U+2029 before the statement is not printed and does not
 * count. The line rule
 * of mermaid.js, which ignores the last `;` of such a line (common.md, The
 * `style` and `classDef` lines), reads the text up to the character, and the
 * style that is all whitespace after an empty description block reads it as
 * something other than whitespace, so with the character printed as a space
 * the `;` would be read otherwise: `classDef c fill:#f96;`, U+2028, and `;`
 * is accepted, and with a space in place of the U+2028 it is rejected.
 */
export function findStyleLinesWithLineSeparators(
  source: Source,
  statements: readonly GraphStatement[],
): number[] {
  const lines: number[] = []
  for (const statement of statements) {
    if (holdsStatements(statement)) {
      appendItems(
        lines,
        findStyleLinesWithLineSeparators(source, statement.body),
      )
      continue
    }
    if (!isStyleStatement(statement)) continue
    const line = source.text.slice(
      statement.range[0],
      lineEndOf(source, statement.range[1]),
    )
    if (
      holdsOtherSemicolon(source, statement.range[0], line) &&
      (line.includes("\u2028") || line.includes("\u2029"))
    ) {
      lines.push(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}

/**
 * Whether `line`, the text from `start`, holds a `;` that the printer writes:
 * one that it leaves out before a U+2028 or U+2029 changes nothing in how the
 * line is read (see `isDroppedBeforeSeparator`).
 */
function holdsOtherSemicolon(
  source: Source,
  start: number,
  line: string,
): boolean {
  let at = line.indexOf(";")
  while (at >= 0 && isDroppedBeforeSeparator(source, start + at))
    at = line.indexOf(";", at + 1)
  return at >= 0
}

/**
 * Whether a text, which begins where a unit starts, ends with one of `words`
 * as a unit of its own, or with `direction`: the direction line takes
 * `direction` after any run of characters (diagrams/flowchart.md, The
 * statement context), so `directiondirection ; TB` is two vertices, while
 * `directiondirection` and `TB` on two lines is a direction statement.
 * `fill:click` and `v*click` end with a `click` unit; `xclick`, `x-click`, and
 * `_click` do not. After a number, as in `1accDescr`, `accTitle` and
 * `accDescr` take the line break only where a `:` follows the text, which ends
 * at `end`: with the lines `1accDescr` and `B` the line break ends a statement
 * as the `;` did. Nor do they take it inside an `accTitle:` or `accDescr:`
 * value, which mermaid.js reads to the end of its line.
 */
export function endsWithWordReadWithLineBreaks(
  source: Source,
  last: LastText,
  words: readonly string[],
  end: number,
): boolean {
  if (last.text.endsWith(DIRECTION)) return true
  return words.some((word) => {
    if (!endsWithLastUnit(source, last, word)) return false
    return (
      (word !== "accTitle" && word !== "accDescr") ||
      !isDigit(last.text[last.text.length - word.length - 1]) ||
      (!nodesAt(source, end - 1).some(isAccessibilityLineStatement) &&
        isFollowedByColon(source, end))
    )
  })
}

/**
 * The text that the last node of a range ends with (see `textOfLastNode`), and
 * whether it is a click id, which the click context reads as one unit
 * (diagrams/flowchart.md, Click and callbacks).
 */
export interface LastText {
  readonly text: string
  readonly isClickId: boolean
}

/** Whether the last text of a range ends with a `word` unit. */
function endsWithLastUnit(
  source: Source,
  { text, isClickId }: LastText,
  word: string,
): boolean {
  if (isClickId) return text === word
  const keywords =
    source.root.body.type === "AgentflowDiagram"
      ? AGENTFLOW_KEYWORDS
      : FLOWCHART_KEYWORDS
  return endsWithUnit(text, word, keywords)
}

/**
 * Whether the first token from `offset`, the end of a word, that is no `;` and
 * no directive begins with a `:`. A `;` that is an empty statement of a block
 * stays printed, so it is that first token. Nor does a `:` follow where a
 * directive on the line of the word stands between two `;`: it stays on the
 * printed line with the first. A directive on a later line does not stay on the
 * line of the word, so the `;` there change nothing.
 */
function isFollowedByColon(source: Source, offset: number): boolean {
  const { tokens }: Root = source.root
  let followsSemicolon = false
  let directiveStaysOnLine = false
  let index = findFirstIndex(tokens, (token) => token.range[0] >= offset)
  for (; index < tokens.length; index++) {
    const { type, value, range } = tokens[index]
    if (type === "Directive") {
      directiveStaysOnLine ||=
        followsSemicolon &&
        lineStartOf(source, offset) === lineStartOf(source, range[0])
    } else if (value === ";" && !isEmptyStatementInBlock(source, range)) {
      if (directiveStaysOnLine) return false
      followsSemicolon = true
    } else return source.text[range[0]] === ":"
  }
  return false
}

/**
 * Where the last word of a range ends, before the whitespace and what
 * mermaid.js removes at its end: the name of a subgraph without a title runs
 * over the whitespace after it (ast/flowchart.md, FlowchartSubgraphStatement),
 * and mermaid.js removes the comments, the directives, and the `;` that the
 * line rule ignores before it reads the text, so none of them is part of the
 * word that the range ends with.
 */
export function findWordEnd(source: Source, range: Range): number {
  let end = range[1]
  while (end > range[0]) {
    const removed = findCoveringRange(source.removed, end - 1)
    if (removed !== undefined) end = Math.max(removed[0], range[0])
    else if (isWhitespace(source.text[end - 1])) end--
    else break
  }
  return end
}

/**
 * The text of the node that holds the last word of a range, the innermost one,
 * up to the end of that word (see `findWordEnd`), as mermaid.js reads it,
 * without the strings at its start: it begins where a unit starts. A node
 * does, so in `--x1click` the arrow `--x` ends before the id `1click`, and so
 * does what follows a string, which is one unit: `end` in the name `"a"end`.
 * A node also holds a word that a directive cuts in two. Where a name of
 * agentflow ends in the click context, the text is its last click id, which
 * begins after a `,` of that context (see `endsInClickContext`).
 */
export function textOfLastNode(source: Source, range: Range): LastText {
  const end = findWordEnd(source, range)
  const nodes = nodesAt(source, end - 1)
  const node = nodes.at(0)
  const start = Math.max(node?.range[0] ?? range[0], range[0])
  const text = textRead(source, findStringsEnd(source, start, end), end)
  const isClickId = endsInClickContext(source, nodes, end)
  return {
    text: isClickId ? text.slice(text.lastIndexOf(",") + 1) : text,
    isClickId,
  }
}

/**
 * Whether the part of an agentflow name that ends at `end` is read by the
 * click context, `nodes` being those that hold its last character.
 */
function endsInClickContext(
  source: Source,
  nodes: readonly Node[],
  end: number,
): boolean {
  const name = nodes.find((node) => node.type === "AgentflowName")
  if (name === undefined) return false
  const { parts } = name
  const last = parts.findIndex((part) => part.range[1] >= end)
  return endsWithClickFragment(source, parts.slice(0, last + 1))
}

/** Where the last string between `start` and `end` ends; `start` without one. */
function findStringsEnd(source: Source, start: number, end: number): number {
  const { tokens }: Root = source.root
  let index = findFirstIndex(tokens, (token) => token.range[1] > end) - 1
  for (; index >= 0 && tokens[index].range[0] >= start; index--) {
    const { type, range } = tokens[index]
    if (type === "String" || type === "StringFragment") return range[1]
  }
  return start
}

/** The `;` after a word that keeps its line together. */
interface WordSeparator {
  readonly range: Range
  /** Whether the word is `direction`. */
  readonly followsDirection: boolean
}

/**
 * A separator after a statement or subgraph name that ends with one of
 * `words` or with `direction` keeps its line together.
 *
 * Pass over strings and their fragments (ast.md, Comment) and directives
 * between the word and the `;`. mermaid.js removes directives before it
 * reads the text, so `A-->click%%{init: {}}%%;B` is read as `A-->click;B`
 * (common.md, Directives).
 */
export function findSeparatorsAfterWords(
  source: Source,
  statements: readonly GraphStatement[],
  words: readonly string[],
): readonly WordSeparator[] {
  const { tokens }: Root = source.root
  const separators: WordSeparator[] = []
  for (const range of collectLineRanges(statements)) {
    const lastText = textOfLastNode(source, range)
    const end = findWordEnd(source, range)
    if (!endsWithWordReadWithLineBreaks(source, lastText, words, end)) continue
    const last = findFirstIndex(tokens, (token) => token.range[1] >= range[1])
    let after = tokens[last]?.range[1] === range[1] ? last + 1 : 0
    while (
      tokens[after]?.type === "String" ||
      tokens[after]?.type === "StringFragment" ||
      tokens[after]?.type === "Directive" ||
      tokens[after]?.type === "IgnoredSemicolon"
    )
      after++
    const separator = tokens[after]
    if (separator?.value === ";")
      separators.push({
        range: separator.range,
        followsDirection: lastText.text.endsWith(DIRECTION),
      })
  }
  return separators
}

/**
 * A gap or a description can be printed before the block that ends its line.
 * List where an `end` can start a line with the block printer's kept lines,
 * for subgraphs, flows and globals alike (docs/flowchart.md, Statements one
 * per line, and docs/agentflow.md, Kept lines). `judgeClosings` decides which
 * of them do.
 */
export function completeGraphKeptLines<Statement extends GraphStatement>(
  source: Source,
  statements: readonly Statement[],
  kept: KeptLines,
  separators: readonly WordSeparator[],
  words: readonly string[],
): GraphKeptLines<Statement> {
  const lines = completeKeptLines(source, kept)
  const splitClosings = findNodes(source.root.body, holdsStatements)
    .map((container) => findGraphEndKeyword(source, container).range[0])
    .filter((start) => splitsClosing(source, lines, start))
    .sort((a, b) => a - b)
  const afterWords = findSeparatorsBeforeLineBreaks(source, separators, lines)
  return { ...kept, statements, words, afterWords, splitClosings }
}

/**
 * The closings that start a new line. A closing on a joined line stays on it
 * where breaking the line would change how a `;` is read. Each line is judged
 * once, as it is printed: `printed` holds the edits of its statements, and
 * every break of the line goes with them (docs/flowchart.md, Statements one
 * per line).
 */
function judgeClosings(
  source: Source,
  kept: GraphKeptLines<GraphStatement>,
  printed: ReadonlyMap<number, readonly TextEdit[]>,
): readonly number[] {
  const closings = new Map<number, number[]>()
  for (const start of kept.splitClosings) {
    const line = lineStartOf(source, start)
    const starts = closings.get(line) ?? []
    starts.push(start)
    closings.set(line, starts)
  }
  const split: number[] = []
  for (const [line, starts] of closings) {
    if (kept.joined.has(line)) {
      const breaks = starts.map((at): TextEdit => ({
        range: [at, at],
        replacement: "\n",
      }))
      const edits = [...(printed.get(line) ?? []), ...breaks]
      if (changesGraphSemicolons(source, line, edits, kept)) continue
    }
    appendItems(split, starts)
  }
  return split
}

/**
 * Whether the edits of a line, line breaks included, change which `;` the line
 * rule ignores so that the graph is read differently: a `;` that separates
 * statements or is a member of a subgraph or flow, or a `;` of a value.
 * `rereads` says that the edited text is read anew, so that a `;` after an
 * `end` can become a member too: the printer otherwise drops it.
 */
function changesGraphSemicolons(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
  kept: GraphKeptLines<GraphStatement>,
  rereads = false,
): boolean {
  const breaks = edits.flatMap(({ range, replacement }) =>
    replacement === "\n" ? [range[0]] : [],
  )

  /** Whether an `accTitle:` or `accDescr:` before it takes the `;` as text. */
  function followsAccessibilityLine(offset: number): boolean {
    let from = line
    for (const at of breaks) if (at <= offset && at > from) from = at
    return findTokensBetween(source, from, offset).some((token) =>
      nodesAt(source, token.range[0]).some(isAccessibilityLineStatement),
    )
  }

  /**
   * Whether an earlier `;` of the printed line of `offset` cannot be dropped:
   * one in a value, or one after a word that reads the line break.
   */
  function followsStayingSemicolon(offset: number): boolean {
    let from = line
    for (const at of breaks) if (at <= offset && at > from) from = at
    for (let at = from; at < offset; at++) {
      if (
        source.text[at] === ";" &&
        (findValueHolder(source, at) !== undefined ||
          readsWordBefore(source, at, kept))
      )
        return true
    }
    return false
  }

  return editsChangeSemicolons(
    source,
    line,
    edits,
    (offset) =>
      findValueHolder(source, offset) !== undefined ||
      (source.ignoredSemicolons.has(offset) &&
        (followsAccessibilityLine(offset) ||
          becomesMember(source, offset, rereads, kept))),
    (offset) =>
      readsWordBefore(source, offset, kept) ||
      // The printer keeps a `;` after a text that ends like a word. Where the
      // lexer reads no word there, a second formatting would drop it, unless
      // the printed line has an earlier `;` that stays, for which the line
      // rule would then take this one. Before an empty description block it
      // stays.
      (kept.afterWords.has(offset) &&
        !followsStayingSemicolon(offset) &&
        !precedesEmptyBlock(source, offset)) ||
      keepsNameTerminator(source, offset) ||
      (isMemberSemicolon(source, offset) &&
        !repeatsMember(source, offset, kept)),
    (offset, block) => endsBeforeEmptyBlock(source, offset, block),
  )
}

/**
 * The range of the last token before `offset` that is no directive or ignored
 * `;`, up to the end of its last word (see `findWordEnd`).
 */
function findLastWordBefore(source: Source, offset: number): Range {
  let token = findTokenEndingBefore(source, offset)!
  while (token.type === "Directive" || token.type === "IgnoredSemicolon")
    token = findTokenEndingBefore(source, token.range[0])!
  return [token.range[0], findWordEnd(source, token.range)]
}

/**
 * Whether the statement before the `;` at `offset` ends without it before an
 * empty description block that starts at `block`, of which mermaid.js reads
 * nothing. A style reads on to the next separator, unless whitespace stands
 * right after its value. With whitespace left
 * between, a statement that reads on past it needs the `;`. Touching, a text
 * that would run into the keyword of the block needs it (`review-accDescr`).
 * A `;` also counts as needed where the line that `end` leaves would not be
 * printed the same again (see `isSpacedAsIgnored`).
 */
function endsBeforeEmptyBlock(
  source: Source,
  offset: number,
  block: number,
): boolean {
  const word = findLastWordBefore(source, offset)
  const [, to] = word
  if (
    nodesAt(source, to - 1).some(isStyleStatement) &&
    !isWhitespace(source.text[to])
  )
    return false
  if (!isSpacedAsIgnored(source, offset, block)) return false
  if ([...textRead(source, to, block)].some(isWhitespace))
    return !readsOnPastSpace(source, to - 1)
  // Touching, the keyword of the block has to stay a unit of its own.
  const last = textOfLastNode(source, word)
  return endsWithLastUnit(
    source,
    { ...last, text: `${last.text}accDescr` },
    "accDescr",
  )
}

/**
 * Whether the `;` at `offset` and what follows it up to the block at `block`
 * are spaced as formatting prints an ignored `;`, which this one becomes when
 * `end` moves. Directives beside it touch each other and the `;`, with
 * whitespace only before the first; without one before the `;`, the `;` touches
 * the statement, and whitespace can follow it.
 */
function isSpacedAsIgnored(
  source: Source,
  offset: number,
  block: number,
): boolean {
  let previous = findTokenEndingBefore(source, offset)!
  while (previous.type === "Directive")
    previous = findTokenEndingBefore(source, previous.range[0])!
  const before = source.text.slice(previous.range[1], offset)
  const after = source.text.slice(offset + 1, block)
  const leading = joinDirectives(source, previous.range[1], offset)
  return (
    !isWhitespace(source.text[offset - 1]) &&
    before.trimStart() === leading &&
    (leading === "" ? after.trimStart() : after) ===
      joinDirectives(source, offset + 1, block)
  )
}

/** The directives from `from` to `to`, without what stands between them. */
function joinDirectives(source: Source, from: number, to: number): string {
  return findTokensBetween(source, from, to)
    .filter((token) => token.type === "Directive")
    .map((token) => source.text.slice(...token.range))
    .join("")
}

/**
 * Whether the statement that ends at `offset` takes whitespace after it as part
 * of itself, so that no other statement can follow it without a `;` or a line
 * break: a `class` or `click` statement, the header of a subgraph, the title of
 * a flow or connector, and in agentflow a data block (diagrams/flowchart.md,
 * Diagram and statements).
 */
function readsOnPastSpace(source: Source, offset: number): boolean {
  const [node, parent] = nodesAt(source, offset)
  switch (node?.type) {
    case "AgentflowDataBlock":
    case "FlowchartSubgraphStatement":
      return true
    case "AgentflowFlowStatement":
    case "AgentflowConnectorStatement":
      return source.text[offset] === "]"
    case "FlowchartLabel":
      if (parent?.type === "FlowchartSubgraphStatement") return true
      break
    default:
  }
  return nodesAt(source, offset).some(
    ({ type }) =>
      type === "FlowchartClassStatement" ||
      type === "FlowchartClickCallbackStatement" ||
      type === "FlowchartClickUrlStatement" ||
      type === "AgentflowClassStatement" ||
      type === "AgentflowClickCallbackStatement" ||
      type === "AgentflowClickUrlStatement",
  )
}

/**
 * Whether the `;` at `offset` follows a word that takes a line break in its
 * place, as the last token before it says. `accTitle` and `accDescr` take no
 * break of the printer (see `ACCESSIBILITY_WORDS`).
 * `direction` is read after any characters, and takes the break only where a
 * direction value follows (see `findSeparatorsBeforeLineBreaks`).
 */
function readsWordBefore(
  source: Source,
  offset: number,
  { words, afterWords }: GraphKeptLines<GraphStatement>,
): boolean {
  const last = textOfLastNode(source, findLastWordBefore(source, offset))
  if (last.text.endsWith(DIRECTION)) return afterWords.has(offset)
  return endsWithWordReadWithLineBreaks(
    source,
    last,
    words.filter((word) => !ACCESSIBILITY_WORDS.has(word)),
    offset,
  )
}

/** Whether an empty description block follows the `;` at `offset` on its line. */
function precedesEmptyBlock(source: Source, offset: number): boolean {
  const next = findTokensBetween(
    source,
    offset + 1,
    lineEndOf(source, offset),
  ).find(
    (token) => token.type !== "Directive" && token.type !== "IgnoredSemicolon",
  )
  return next !== undefined && isInEmptyDescriptionBlock(source, next)
}

/**
 * The last token before `offset` that mermaid.js reads: it removes a directive
 * before it reads, and reads nothing of an empty description block.
 */
function findReadTokenBefore(
  source: Source,
  offset: number,
): Token | undefined {
  let token = findTokenEndingBefore(source, offset)
  while (
    token !== undefined &&
    (token.type === "Directive" || isInEmptyDescriptionBlock(source, token))
  )
    token = findTokenEndingBefore(source, token.range[0])
  return token
}

/** The description block whose `}` is `token`. */
function findDescriptionBlockClosedBy(
  source: Source,
  token: Token,
): Node | undefined {
  if (token.value !== "}") return undefined
  return nodesAt(source, token.range[0]).find((node) =>
    node.type.endsWith("AccDescrBlockStatement"),
  )
}

/**
 * The subgraph or flow whose members the `;` at `offset` counts among, as a
 * statement of its own. A `global` adds no members to its flow.
 */
function findMemberBlock(
  source: Source,
  offset: number,
): FlowchartSubgraphStatement | AgentflowFlowStatement | undefined {
  const block = nodesAt(source, offset).find(
    (node) =>
      node.type === "FlowchartSubgraphStatement" ||
      node.type === "AgentflowFlowStatement" ||
      node.type === "AgentflowGlobalStatement",
  )
  return block?.type === "AgentflowGlobalStatement" ? undefined : block
}

/** Where the members `;` of the subgraphs and flows of a diagram stand. */
interface MemberSemicolons {
  /** The first of the statements of a block itself that is such a member. */
  readonly first: ReadonlyMap<Node, number>
  /** Where the first block that holds one closes; 0 where a `global` does. */
  readonly firstClosing: number
}

/** The members `;` of each source, by its kept lines. */
const memberSemicolonsByKept = new WeakMap<KeptLines, MemberSemicolons>()

/**
 * Whether the id of a statement is `;`: a subgraph, a flow, or a connector can
 * be written so.
 */
function hasSemicolonId(source: Source, node: Node): boolean {
  switch (node.type) {
    case "FlowchartSubgraphStatement":
      return subgraphId(source, node, 0) === ";"
    case "AgentflowFlowStatement":
    case "AgentflowConnectorStatement": {
      const { name } = node
      return name !== null && nameText(name) === ";"
    }
    default:
      return false
  }
}

/**
 * Find the statements of the printed text that add the member `;`: an empty
 * statement, written or made by the printed text (see
 * `findUnwrittenEmptyStatement`),
 * an accessibility statement whose text is `;`, and a subgraph, flow, or
 * connector whose id is `;`. mermaid.js leaves the id of a subgraph or flow out
 * of its own members, and the members of a `global` out of every flow
 * (diagrams/flowchart.md, Subgraph members).
 */
function findMemberSemicolons(
  source: Source,
  kept: KeptLines,
): MemberSemicolons {
  let found = memberSemicolonsByKept.get(kept)
  if (found !== undefined) return found
  const first = new Map<Node, number>()
  let firstClosing = Infinity
  const blocks = findNodes(
    source.root.body,
    (node) =>
      node.type === "FlowchartSubgraphStatement" ||
      node.type === "AgentflowFlowStatement" ||
      node.type === "AgentflowGlobalStatement",
  ) as (
    | FlowchartSubgraphStatement
    | AgentflowFlowStatement
    | AgentflowGlobalStatement
  )[]
  for (const block of blocks) {
    if (hasSemicolonId(source, block)) continue
    const written = block.body.find(
      (statement) =>
        hasSemicolonId(source, statement) ||
        statement.type === "FlowchartEmptyStatement" ||
        statement.type === "AgentflowEmptyStatement" ||
        (isAccessibilityStatement(statement) &&
          statement.value !== null &&
          textRead(source, ...statement.value.range).trim() === ";"),
    )
    const member = Math.min(
      written?.range[0] ?? Infinity,
      findUnwrittenEmptyStatement(source, block, kept) ?? Infinity,
    )
    if (member === Infinity) continue
    first.set(block, member)
    firstClosing = Math.min(
      firstClosing,
      block.type === "AgentflowGlobalStatement" ? 0 : block.range[1],
    )
  }
  found = { first, firstClosing }
  memberSemicolonsByKept.set(kept, found)
  return found
}

/**
 * The first `;` that is an empty statement of a block in the printed text and
 * none as written: it follows a run of empty description blocks, where it ends
 * the header or the statement before the run, and the printer breaks the line
 * before one of them and keeps the line of the `;`, as it does where a
 * statement follows the `;` there. A `;` that the block leaves behind is not
 * printed (see `findSemicolonLeftByBlock`).
 */
function findUnwrittenEmptyStatement(
  source: Source,
  container:
    | FlowchartSubgraphStatement
    | AgentflowFlowStatement
    | AgentflowGlobalStatement,
  kept: KeptLines,
): number | undefined {
  /** Whether the line of the offset is printed as it was written together. */
  function isKept(offset: number): boolean {
    const line = lineStartOf(source, offset)
    return kept.joined.has(line) || kept.verbatim.has(line)
  }

  const { tokens } = source.root
  /** Whether the printer breaks the line before a block of the run. */
  let breaks = false
  for (const [index, block] of container.body.entries()) {
    if (
      (block.type !== "FlowchartAccDescrBlockStatement" &&
        block.type !== "AgentflowAccDescrBlockStatement") ||
      block.value !== null
    ) {
      breaks = false
      continue
    }
    breaks ||= !isKept(block.range[0])
    let at = findFirstIndex(tokens, (token) => token.range[0] >= block.range[1])
    while (tokens[at]?.type === "Directive") at++
    const semicolon = tokens[at]
    if (semicolon?.value !== ";") continue
    const offset = semicolon.range[0]
    if (
      breaks &&
      container.body[index + 1]?.range[0] !== offset &&
      isKept(offset) &&
      findSemicolonLeftByBlock(source, block, container.body) === undefined
    )
      return offset
    breaks = false
  }
  return undefined
}

/**
 * Whether reading the `;` at `offset` as a member would change nothing: the
 * member stands earlier in its subgraph or flow, in a subgraph or flow that
 * closes before it, or in a `global`, and mermaid.js then leaves it out of this
 * one, as it does where `;` is the id of this one.
 */
function repeatsMember(
  source: Source,
  offset: number,
  kept: KeptLines,
): boolean {
  const block = findMemberBlock(source, offset)
  if (block === undefined) return false
  if (hasSemicolonId(source, block)) return true
  const { first, firstClosing } = findMemberSemicolons(source, kept)
  return firstClosing < block.range[1] || (first.get(block) ?? offset) < offset
}

/**
 * Whether the `;` at `offset`, ignored as written, would add a member to a
 * subgraph or flow if it were read: it follows a `;`, the `}` of a description
 * block, or, where the text is read anew, an `end`, so it ends no statement,
 * and `;` is no member already (a member stands once).
 */
function becomesMember(
  source: Source,
  offset: number,
  rereads: boolean,
  kept: KeptLines,
): boolean {
  const previous = findReadTokenBefore(source, offset)
  if (previous === undefined) return false
  return (
    (previous.value === ";" ||
      (rereads && previous.value === "end") ||
      findDescriptionBlockClosedBy(source, previous) !== undefined) &&
    findMemberBlock(source, offset) !== undefined &&
    !repeatsMember(source, offset, kept)
  )
}

/** Whether the `;` at `offset` is an empty statement of a subgraph or flow. */
function isMemberSemicolon(source: Source, offset: number): boolean {
  const [node, parent] = nodesAt(source, offset)
  return (
    (node?.type === "FlowchartEmptyStatement" ||
      node?.type === "AgentflowEmptyStatement") &&
    (parent?.type === "FlowchartSubgraphStatement" ||
      parent?.type === "AgentflowFlowStatement")
  )
}

/**
 * Whether the `;` ends the line of a `global` header after a description block
 * on one line. On other lines the form with the `:` is printed in the same pass
 * (`printDescriptionBeforeSemicolon`), but not on the opening line of a
 * container, where the block takes it only once the `;` is ignored, so a second
 * formatting would write the block differently. In a `subgraph` or `flow` the
 * `;` is a member and stays read. A comment after the `;` would enter the text
 * of that form, so the block keeps its braces there.
 */
function decidesOpeningBlockForm(source: Source, offset: number): boolean {
  const [, parent] = nodesAt(source, offset)
  if (
    parent?.type !== "AgentflowGlobalStatement" ||
    lineStartOf(source, parent.range[0]) !== lineStartOf(source, offset) ||
    findTokensBetween(source, offset + 1, lineEndOf(source, offset)).length > 0
  )
    return false
  const rest = findTriviaBetween(source, offset, lineEndOf(source, offset))
  if (rest.some((item) => item.type === "Comment")) return false
  let previous = findTokenEndingBefore(source, offset)
  while (previous?.type === "Directive")
    previous = findTokenEndingBefore(source, previous.range[0])
  if (previous === undefined) return false
  const description = findDescriptionBlockClosedBy(source, previous)
  return (
    description !== undefined &&
    readDescriptionBlock(source, description, []) !== undefined &&
    !source.text.slice(...description.range).includes("\n")
  )
}

/**
 * The separators after words that the lexer needs before a line break. A final
 * `direction` takes the break only when a direction value follows it
 * (diagrams/flowchart.md, The direction line). The printer drops a `;` that
 * stands on a later line outside a subgraph, unless it keeps that line, so the
 * value may follow one. `lines` are the completed kept lines.
 */
function findSeparatorsBeforeLineBreaks(
  source: Source,
  separators: readonly WordSeparator[],
  lines: KeptLines,
): ReadonlySet<number> {
  return new Set(
    separators
      .filter(
        ({ range, followsDirection }) =>
          !followsDirection ||
          findDirectionValueEnd(
            source,
            range[1],
            { values: DIRECTION_VALUES, ignoresCase: false },
            (offset) => {
              const line = lineStartOf(source, offset)
              return (
                source.text[offset] === ";" &&
                line >= range[1] &&
                !lines.joined.has(line) &&
                !lines.verbatim.has(line) &&
                !isEmptyStatementInBlock(source, [offset, offset + 1])
              )
            },
          ) !== undefined,
      )
      .map(({ range }) => range[0]),
  )
}

/**
 * The ranges of the lines that a `;` may follow: each statement that holds
 * no other statement, and the name of a subgraph without a title.
 */
function collectLineRanges(statements: readonly GraphStatement[]): Range[] {
  const ranges: Range[] = []
  for (const statement of statements) {
    if (holdsStatements(statement)) {
      if (
        statement.type !== "AgentflowGlobalStatement" &&
        statement.title === null &&
        statement.name !== null
      )
        ranges.push(statement.name.range)
      appendItems(ranges, collectLineRanges(statement.body))
    } else if (
      statement.type !== "FlowchartEmptyStatement" &&
      statement.type !== "AgentflowEmptyStatement"
    ) {
      ranges.push(statement.range)
    }
  }
  return ranges
}

/**
 * The statement whose printed value holds the `;` at `offset`. The values are
 * the leaves that the layouts print as written, so a data block counts on a
 * flow heading too, and a `;` of a block body is in no value. Spaces after an
 * ignored `;` at the end of an agentflow name can put it in the name's range.
 * It is no part of the name's text, so it does not keep the statements
 * together (docs/agentflow.md, Kept lines).
 */
function findValueHolder(source: Source, offset: number): Node | undefined {
  const nodes = nodesAt(source, offset)
  const [value, parent] = nodes
  if (
    value === undefined ||
    !(
      flowchartValueNodeTypes.has(value.type) ||
      agentflowValueNodeTypes.has(value.type)
    )
  )
    return undefined
  if (
    parent?.type === "AgentflowName" &&
    findSemicolonTail(source, value.range)?.semicolon === offset
  )
    return undefined
  return nodes.find((node) => node.type.endsWith("Statement"))
}

/**
 * The lines with an ignored `;` inside a value that would be read if the line
 * were split before the statement of that value: a string, a markdown string,
 * the text of an edge, or a title that goes on to the next line holds the `;`,
 * and the `style` or `classDef` that makes the rule ignore it stands in an
 * earlier statement (docs/flowchart.md, Statements one per line;
 * docs/agentflow.md, Kept lines).
 */
export function findLinesWithIgnoredSemicolonsInValues(
  source: Source,
): number[] {
  const lines: number[] = []
  for (const offset of source.ignoredSemicolons) {
    const holder = findValueHolder(source, offset)
    if (holder === undefined) continue
    const line = lineStartOf(source, offset)
    const start = Math.max(line, holder.range[0])
    if (!isIgnoredByLineRule(source, offset, start)) lines.push(line)
  }
  return lines
}

/** A graph statement's layout and the spacing printed on a joined line. */
export interface GraphLayouts<Statement extends GraphStatement> {
  readonly layout: (
    source: Source,
    statement: Statement,
    nested: boolean,
  ) => AtomLayout
  readonly keptLines: (source: Source) => KeptLines
  /** The kept lines of the block printer, with the closings that it moves. */
  readonly blockKeptLines: (source: Source) => GraphKeptLines<Statement>
  /** `changesGraphSemicolons` on a line. */
  readonly changesSemicolons: (
    source: Source,
    line: number,
    edits: readonly TextEdit[],
    rereads?: boolean,
  ) => boolean
  /**
   * Whether the spacing that the layouts give the statements from `from` to
   * `to`, which stand on one line, changes which `;` the line rule ignores.
   */
  readonly spacingChangesIgnored: (
    source: Source,
    from: number,
    to: number,
  ) => boolean
  /** Printing a block with a colon replaces its own layout. */
  readonly editsBefore: (source: Source, offset: number) => readonly TextEdit[]
}

/** The layouts and the spacing left after protecting each joined line. */
interface JoinedGraphLines {
  readonly layouts: Map<GraphStatement, AtomLayout>
  readonly edits: Map<number, readonly TextEdit[]>
  /** The closings that start a new line (see `judgeClosings`). */
  readonly splitClosings: readonly number[]
}

/**
 * Lay out the statements of a joined line together. A gap in one statement
 * can change how the line rule reads a `;` in another (docs/flowchart.md,
 * Statements one per line, and docs/agentflow.md, Kept lines). Use the same
 * atoms and rules here and when printing the individual statements.
 */
export function graphStatementLayout<
  Statement extends GraphStatement & { readonly body?: readonly Statement[] },
>(
  keptLinesOf: (source: Source) => GraphKeptLines<Statement>,
  layoutOf: (
    source: Source,
    statement: Statement,
    nested: boolean,
    read?: ReadonlySet<number>,
  ) => AtomLayout,
): GraphLayouts<Statement> {
  const bySource = new WeakMap<Source, JoinedGraphLines>()

  /** Share the protected spacing between description blocks and layout. */
  function joinedLines(source: Source): JoinedGraphLines {
    const cached = bySource.get(source)
    if (cached !== undefined) return cached
    const kept = keptLinesOf(source)
    const { joined, statements } = kept
    const edits = new Map<number, readonly TextEdit[]>()
    const layouts = new Map<GraphStatement, AtomLayout>()
    const lines = new Map<number, GraphStatement[]>()
    const collected: {
      readonly item: Statement
      readonly inside: boolean
    }[] = []

    /**
     * A container contributes its header. A multiline statement can end
     * on a joined line even when it starts on a line of its own.
     */
    function collect(items: readonly Statement[], inside: boolean): void {
      for (const item of items) {
        const first = lineStartOf(source, item.range[0])
        if (joined.has(first) || item.range[1] > lineEndOf(source, first)) {
          const layout = layoutOf(source, item, inside)
          layouts.set(item, layout)
          collected.push({ item, inside })
          const end = layout.atoms.at(-1)?.end ?? first
          for (
            let line = first;
            line < end;
            line = lineEndOf(source, line) + 1
          ) {
            if (!joined.has(line)) continue
            const members = lines.get(line) ?? []
            members.push(item)
            lines.set(line, members)
          }
        }
        if (item.body !== undefined) collect(item.body, true)
      }
    }

    if (joined.size > 0) collect(statements, false)
    const protectedGaps = new Set<number>()
    const read = new Set<number>()
    for (const [line, members] of lines) {
      for (const gap of protectJoinedLine(
        source,
        line,
        members,
        { layouts, edits },
        kept,
      )) {
        protectedGaps.add(gap)
      }
      const { styles, gaps, colons } = findEditsOnLine(
        source,
        line,
        members,
        layouts,
        kept,
      )
      for (const offset of findSemicolonsReadAfterEdits(source, line, [
        ...styles,
        ...gaps,
        ...colons,
      ])) {
        read.add(offset)
      }
    }
    // The styles are decided first, from the `;` as written. A statement is
    // then laid out again where the printed line reads a `;` of it that the
    // line rule ignored as written, as when a style of the line is spaced
    // (docs/agentflow.md, Names and headings).
    for (const { item, inside } of collected) {
      const [from, to] = item.range
      if (![...read].some((offset) => from <= offset && offset < to)) continue
      const layout = layoutOf(source, item, inside, read)
      layouts.set(item, protect(source, layout, protectedGaps))
    }
    const printed = new Map<number, readonly TextEdit[]>()
    for (const [line, members] of lines) {
      const { styles, gaps, colons } = findEditsOnLine(
        source,
        line,
        members,
        layouts,
        kept,
      )
      printed.set(line, [...styles, ...gaps, ...colons])
    }
    const splitClosings = judgeClosings(source, kept, printed)
    const result = { layouts, edits, splitClosings }
    bySource.set(source, result)
    return result
  }

  /** The kept lines of the block printer. */
  function blockKeptLines(source: Source): GraphKeptLines<Statement> {
    const { splitClosings } = joinedLines(source)
    return { ...keptLinesOf(source), splitClosings }
  }

  /**
   * The statements of the range are the ones at any depth, each in its own
   * layout, with the edits of its line (docs/agentflow.md, Kept lines).
   */
  function spacingChangesIgnored(
    source: Source,
    from: number,
    to: number,
  ): boolean {
    const kept = keptLinesOf(source)
    const members: Statement[] = []
    const layouts = new Map<GraphStatement, AtomLayout>()

    /** The statements in the range, at any depth. */
    function collect(items: readonly Statement[], inside: boolean): void {
      for (const item of items) {
        if (from <= item.range[0] && item.range[1] <= to) {
          members.push(item)
          layouts.set(item, layoutOf(source, item, inside))
        } else if (item.body !== undefined) collect(item.body, true)
      }
    }

    collect(kept.statements, false)
    const { styles, gaps, colons } = findEditsOnLine(
      source,
      lineStartOf(source, from),
      members,
      layouts,
      kept,
    )
    return editsChangeIgnoredSemicolons(source, from, [
      ...styles,
      ...gaps,
      ...colons,
    ])
  }

  return {
    layout: (source, statement, nested) =>
      joinedLines(source).layouts.get(statement) ??
      layoutOf(source, statement, nested),
    keptLines: (source) => completeKeptLines(source, keptLinesOf(source)),
    blockKeptLines,
    changesSemicolons: (source, line, edits, rereads) =>
      changesGraphSemicolons(source, line, edits, keptLinesOf(source), rereads),
    spacingChangesIgnored,
    editsBefore: (source, offset) => {
      const line = lineStartOf(source, offset)
      const edits = joinedLines(source).edits.get(line) ?? []
      return edits.filter((edit) => edit.range[0] < offset)
    },
  }
}

/** The changes that a joined line gets when it is printed. */
interface EditsOnLine {
  /** Those of the style statements. */
  readonly styles: TextEdit[]
  /** The whitespace that the other statements add or drop. */
  readonly gaps: TextEdit[]
  /** Those of the description blocks that take the colon form. */
  readonly colons: TextEdit[]
  /** The last of these blocks, whose text reads to the end of the line. */
  readonly block: GraphStatement | undefined
}

/** The changes that the layouts make on the line from `line`. */
function findEditsOnLine(
  source: Source,
  line: number,
  statements: readonly GraphStatement[],
  layouts: ReadonlyMap<GraphStatement, AtomLayout>,
  kept: GraphKeptLines<GraphStatement>,
): EditsOnLine {
  const styles: TextEdit[] = []
  const gaps: TextEdit[] = []
  const end = lineEndOf(source, line)
  // The gaps are judged on the line as it is printed: a block that takes the
  // colon form is written so, in place of its own layout.
  const colons: TextEdit[] = []
  let printedStart = line
  let block: GraphStatement | undefined
  for (const statement of statements) {
    const form = descriptionFormOf(source, statement, printedStart, kept)
    if (form !== undefined) {
      appendItems(colons, form.edits)
      printedStart = form.split ?? printedStart
      block = form.print === "defer" ? undefined : statement
      continue
    }
    const layout = layouts.get(statement)!
    // A gap can also be inside an atom, as between two call arguments.
    for (const atom of layout.atoms) {
      for (const edit of atom.edits ?? []) {
        const [from, to] = edit.range
        if (from < line || to > end) continue
        if (isStyleStatement(statement)) styles.push(edit)
        else if (
          (from === to) !== (edit.replacement === "") &&
          [...source.text.slice(from, to)].every(isInlineWhitespace) &&
          [...edit.replacement].every(isInlineWhitespace)
        )
          gaps.push(edit)
      }
    }
    appendItems(gaps, gapEditsOnLine(source, layout, line))
  }
  return { styles, gaps, colons, block }
}

/** The layout with the gaps at `protectedGaps` printed as written. */
function protect(
  source: Source,
  layout: AtomLayout,
  protectedGaps: ReadonlySet<number>,
): AtomLayout {
  const rules = new Map(layout.rules)
  // Without a rule, the gap keeps whether whitespace was written there.
  for (const start of rules.keys()) {
    if (protectedGaps.has(start)) rules.delete(start)
  }
  const remaining: TextEdit[] = []
  const atoms = layout.atoms.map((atom) => {
    if (!atom.edits?.some((edit) => protectedGaps.has(edit.range[1])))
      return atom
    for (const edit of atom.edits) {
      if (!protectedGaps.has(edit.range[1])) remaining.push(edit)
    }
    return { ...atom, doc: undefined, edits: undefined }
  })
  replaceInAtoms(source, atoms, remaining)
  return { ...layout, rules, atoms }
}

/**
 * Compare all the changes together first. One gap can let a different colon
 * reach a hash when another gap would break the only written match. Where the
 * styles alone are safe, print them and keep the gaps needed for that reading.
 * Otherwise the style lists stay as written and the gaps are judged with them.
 * The gaps that are printed as written are returned.
 */
function protectJoinedLine(
  source: Source,
  line: number,
  statements: readonly GraphStatement[],
  { layouts, edits: lineEdits }: Pick<JoinedGraphLines, "layouts" | "edits">,
  kept: GraphKeptLines<GraphStatement>,
): ReadonlySet<number> {
  const { styles, gaps, colons, block } = findEditsOnLine(
    source,
    line,
    statements,
    layouts,
    kept,
  )
  const accessibility = statements.find(isAccessibilityLineStatement)
  // A block printed with a colon replaces its own layout. Its other
  // statements contribute their ordinary spacing to the same comparison.
  const spacing = [...styles, ...gaps]
  const holdsBlock = statements.some((item) =>
    item.type.endsWith("AccDescrBlockStatement"),
  )
  if (holdsBlock) lineEdits.set(line, spacing)
  if (spacing.length === 0) return new Set()

  /**
   * Accessibility text reads to the end of the line, past its written range.
   * A block that is printed with a `:` reads in the same way a `;` that is
   * ignored as written.
   */
  function readsAsValue(offset: number): boolean {
    return (
      becomesMember(source, offset, false, kept) ||
      (accessibility !== undefined && accessibility.range[0] < offset) ||
      (block !== undefined &&
        block.range[0] < offset &&
        source.ignoredSemicolons.has(offset)) ||
      findValueHolder(source, offset) !== undefined
    )
  }

  /**
   * A word can take the line break, and a comment the whitespace that an
   * agentflow name needs. Only subgraphs and flows count empty statements as
   * members (diagrams/flowchart.md and diagrams/agentflow.md, Rejections
   * outside the grammar).
   */
  function needsTerminator(offset: number): boolean {
    return (
      kept.afterWords.has(offset) ||
      keepsNameTerminator(source, offset) ||
      isMemberSemicolon(source, offset) ||
      decidesOpeningBlockForm(source, offset)
    )
  }

  /** Would the proposed spacing change the reading of the line? */
  function changes(edits: readonly TextEdit[]): boolean {
    return editsChangeSemicolons(
      source,
      line,
      [...edits, ...colons],
      readsAsValue,
      needsTerminator,
    )
  }

  if (!changes(spacing)) return new Set()
  const keepStyles = styles.length > 0 && (gaps.length === 0 || changes(styles))
  const protectedGaps =
    keepStyles && (gaps.length === 0 || !changes(gaps))
      ? new Set<number>()
      : gapsInMatchingRuns(source, line, keepStyles ? [] : styles, gaps)
  if (keepStyles) {
    for (const edit of styles) protectedGaps.add(edit.range[1])
  }
  for (const statement of statements) {
    layouts.set(
      statement,
      protect(source, layouts.get(statement)!, protectedGaps),
    )
  }
  if (holdsBlock) {
    lineEdits.set(
      line,
      spacing.filter((edit) => !protectedGaps.has(edit.range[1])),
    )
  }
  return protectedGaps
}

/** Whether a statement holds an accessibility text, on a line or in a block. */
function isAccessibilityStatement(
  statement: GraphStatement,
): statement is Extract<
  GraphStatement,
  {
    type:
      | "FlowchartAccTitleStatement"
      | "FlowchartAccDescrStatement"
      | "FlowchartAccDescrBlockStatement"
      | "AgentflowAccTitleStatement"
      | "AgentflowAccDescrStatement"
      | "AgentflowAccDescrBlockStatement"
  }
> {
  return (
    isAccessibilityLineStatement(statement) ||
    statement.type === "FlowchartAccDescrBlockStatement" ||
    statement.type === "AgentflowAccDescrBlockStatement"
  )
}

/** Whether a statement is `accTitle:` or `accDescr:`, which read their line. */
function isAccessibilityLineStatement(statement: Node): boolean {
  return (
    statement.type === "FlowchartAccTitleStatement" ||
    statement.type === "FlowchartAccDescrStatement" ||
    statement.type === "AgentflowAccTitleStatement" ||
    statement.type === "AgentflowAccDescrStatement"
  )
}

/**
 * The lines of a style, class definition, or link style statement that
 * ends with a style that is all whitespace and is followed by empty
 * description blocks: the whitespace between the last block and the `;`.
 * The blocks read no token, so for mermaid.js the whitespace before them
 * ends the last unit of the statement, and the whitespace after them is the
 * style that is all whitespace: `linkStyle 0 interpolate basis accDescr {} ;`
 * and `classDef c accDescr {} ;` are accepted, while the same statements
 * followed by a space and a line break are rejected, and so are they with
 * the blocks on the next line. So the statement and the blocks stay together
 * with the `;`, on every line that they lie on (diagrams/flowchart.md, Empty
 * description blocks before a separator; docs/flowchart.md, Statements one
 * per line). A block that starts on the line where the one before it ends
 * belongs to the chain.
 */
export function findLinesAfterEmptyStyle(
  source: Source,
  statements: readonly GraphStatement[],
): number[] {
  const lines: number[] = []
  for (const [index, statement] of statements.entries()) {
    if (holdsStatements(statement)) {
      appendItems(lines, findLinesAfterEmptyStyle(source, statement.body))
      continue
    }
    if (!isStyleStatement(statement) || statement.styles.at(-1) !== null) {
      continue
    }
    const statementLine = lineStartOf(source, statement.range[0])
    const chainLines = [statementLine]
    let previousLine = statementLine
    for (const next of statements.slice(index + 1)) {
      if (
        (next.type !== "FlowchartAccDescrBlockStatement" &&
          next.type !== "AgentflowAccDescrBlockStatement") ||
        next.value !== null ||
        lineStartOf(source, next.range[0]) !== previousLine
      ) {
        break
      }
      previousLine = lineStartOf(source, next.range[1] - 1)
      chainLines.push(previousLine)
    }
    if (chainLines.length > 1) appendItems(lines, chainLines)
  }
  return lines
}

/**
 * The lines that keep their written indentation (`ownIndentation`) where it
 * would change what a description block says: a line that the printer keeps
 * together, that starts at the first column with a block that has a text, and
 * that holds a direction statement after it in the same lexer segment, also
 * where a semicolon requires verbatim printing. The lexer reads the block
 * at the first column, and the direction line, which
 * takes the rest of its segment, starts after it; after an indentation the
 * first whitespace character starts a direction line that takes the block too,
 * and the description is empty (diagrams/flowchart.md, The statement context,
 * rule 14, and The direction line; docs/flowchart.md, Indentation;
 * docs/agentflow.md, Direction). The segment is read after the removal of
 * directives and comment lines, with the whitespace that an unclosed directive
 * takes, and ends at a line feed, U+2028, or U+2029; the line is the first line
 * of the stretch, as `blocks.ts` asks for `ownIndentation`. A block without a
 * text reads the same description with and without the indentation, and a line
 * that is not kept together is split, so neither is listed.
 */
export function findLinesBeforeDirectionStatement(
  source: Source,
  statements: readonly GraphStatement[],
  kept: Pick<KeptLines, "joined" | "verbatim">,
): number[] {
  const lines: number[] = []
  let first: GraphStatement | undefined, description: GraphStatement | undefined
  let firstLine = -1
  for (const statement of statements) {
    const line = lineStartOf(source, statement.range[0])
    if (line !== firstLine) {
      first = statement
      description = undefined
      firstLine = line
    }
    if (
      (statement.type === "FlowchartAccDescrBlockStatement" ||
        statement.type === "AgentflowAccDescrBlockStatement") &&
      statement.value !== null &&
      textRead(source, ...statement.value.range).trim() !== ""
    ) {
      description = statement
    }
    if (
      (statement.type === "FlowchartDirectionStatement" ||
        statement.type === "AgentflowDirectionStatement") &&
      first?.range[0] === line &&
      description !== undefined &&
      (kept.joined.has(line) ||
        kept.verbatim.has(line) ||
        joinsNextLine(source, line))
    ) {
      const between = textRead(source, description.range[0], statement.range[0])
      if (
        !between.includes("\n") &&
        !between.includes("\u2028") &&
        !between.includes("\u2029")
      ) {
        lines.push(line)
      }
    }
    if (holdsStatements(statement)) {
      appendItems(
        lines,
        findLinesBeforeDirectionStatement(source, statement.body, kept),
      )
    }
  }
  return lines
}

/**
 * The lines that hold a direction text but are not a direction statement:
 * `direction`, then whitespace, line feeds included, then `TB`, `BT`, `RL`,
 * `LR`, or `TD`, outside comments and directives. They are printed as
 * written, and keep their written indentation.
 *
 * At a position where a unit starts, the lexer tries the direction line
 * before whitespace (diagrams/flowchart.md, The statement context, rules 14
 * and 26). A line holds such a text without being a direction line only
 * where something before it read it in another way, which can only start at
 * the first column, such as `accTitle:` followed by the rest of the line:
 * `accTitle: t;direction TB` has the title `t;direction TB`. Indented, the
 * line starts with whitespace, the direction line comes first, and the
 * line becomes a direction statement.
 */
export function findDirectionTextLines(
  source: Source,
  statements: readonly GraphStatement[],
): ReadonlySet<number> {
  // mermaid.js takes the directives, the comment lines, and the `;` that the
  // line rule ignores away before the lexer reads the text, so a `direction`
  // that one of them splits (`direc%%{init: {}}%%tion RL`) is read as the
  // direction text, and so is one with a comment line between it and its
  // value. `offsetOf` gives the offset in the source of a character of `text`.
  const { text, offsetOf } = readDiagramText(source)
  const excluded: Range[] = [
    ...collectDirectionStatementRanges(statements),
    ...source.trivia
      .filter((item) => !makesDirectionLine(source, item))
      .map((item) => item.range),
  ].sort((a, b) => a[0] - b[0])
  const lines = new Set<number>()
  let nextExcluded = 0
  let excludedEnd = -Infinity
  let index = text.indexOf(DIRECTION)
  // Keyword hits and excluded ranges advance together, visiting each range
  // once instead of testing all direction statements for every keyword.
  while (index !== -1) {
    const start = offsetOf(index)
    while (
      nextExcluded < excluded.length &&
      excluded[nextExcluded][0] <= start
    ) {
      excludedEnd = Math.max(excludedEnd, excluded[nextExcluded][1])
      nextExcluded++
    }
    const valueStart = findDirectionValueStart(text, index + DIRECTION.length)
    if (valueStart !== -1 && start >= excludedEnd) {
      lines.add(lineStartOf(source, start))
      lines.add(lineStartOf(source, offsetOf(valueStart)))
    }
    index = text.indexOf(DIRECTION, index + 1)
  }
  return lines
}

/**
 * Whether the printer makes a direction line of the comment: the gap before it
 * holds a U+2028 or a U+2029, which is printed as a space, so that the comment
 * follows the text on its line, and the comment holds a `direction` before its
 * first U+2028 or U+2029 that whitespace and a direction value follow. The
 * lexer reads no direction line inside the brackets of a shape, a link, or a
 * heading, so a comment there makes none where a line break, or a U+2028 or a
 * U+2029 of a label, stands between the opening mark and the comment. A comment
 * inside a label is part of the label, which is printed as written
 * (docs/agentflow.md, Direction).
 */
export function makesDirectionLine(
  source: Source,
  item: Source["trivia"][number],
): boolean {
  return (
    item.type === "Comment" &&
    followsSeparatorGap(source, item.range[0]) &&
    holdsDirectionAndValue(source, item.range) &&
    !nodesAt(source, item.range[0]).some(
      (node) => node.type === "AgentflowLabel",
    ) &&
    !isOutOfDirectionReach(source, item.range[0])
  )
}

/**
 * Whether whitespace and directives with a U+2028 or a U+2029 among them stand
 * right before `offset`, with no line break between.
 */
function followsSeparatorGap(source: Source, offset: number): boolean {
  for (let position = offset; position > 0; position--) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined) {
      position = directive.range[0] + 1
      continue
    }
    const character = source.text[position - 1]
    if (character === "\u2028" || character === "\u2029") return true
    if (character === "\n" || !isWhitespace(character)) return false
  }
  return false
}

/**
 * Whether the comment holds a `direction` before its first U+2028 or U+2029,
 * followed by whitespace and a direction value, which may follow the comment.
 */
function holdsDirectionAndValue(source: Source, [start, end]: Range): boolean {
  const comment = textRead(source, start, end)
    .split("\u2028")[0]
    .split("\u2029")[0]
  const next = findStructuralToken(source, end)
  const text = textRead(source, start, next?.range[1] ?? source.text.length)
  for (
    let index = comment.indexOf(DIRECTION);
    index !== -1;
    index = comment.indexOf(DIRECTION, index + 1)
  ) {
    if (findDirectionValueStart(text, index + DIRECTION.length) !== -1) {
      return true
    }
  }
  return false
}

/**
 * Whether `offset` stands in brackets that open before the place where a
 * direction line can last start on its line: after a line break, or after a
 * U+2028 or a U+2029 of a label, which is printed as written.
 */
function isOutOfDirectionReach(source: Source, offset: number): boolean {
  let reach = source.text.lastIndexOf("\n", offset) + 1
  for (const token of findTokensBetween(source, reach, offset)) {
    if (token.type !== "String" && token.type !== "RawText") continue
    const text = source.text.slice(...token.range)
    const separator = Math.max(
      text.lastIndexOf("\u2028"),
      text.lastIndexOf("\u2029"),
    )
    if (separator !== -1) reach = token.range[0] + separator + 1
  }
  return nodesAt(source, offset).some((node) => {
    if (node.range[0] >= reach) return false
    switch (node.type) {
      case "AgentflowShape":
        return true
      case "AgentflowLink":
        return offset < node.target.range[0]
      case "AgentflowFlowStatement":
      case "AgentflowConnectorStatement": {
        if (node.title === null) return false
        const closing = findStructuralToken(source, node.title.range[1])
        return closing !== undefined && offset < closing.range[0]
      }
      default:
        return false
    }
  })
}

/**
 * Whether a comment of `makesDirectionLine` in the statement would make a
 * direction line on a later line of the statement than its first one: the
 * lexer reads that line as a statement, so the statement stays as written
 * (docs/agentflow.md, Direction).
 */
export function holdsCommentDirectionOnLaterLine(
  source: Source,
  [start, end]: Range,
  directionLines: ReadonlySet<number>,
): boolean {
  return findTriviaBetween(source, start, end).some((item) => {
    const line = lineStartOf(source, item.range[0])
    return (
      line !== lineStartOf(source, start) &&
      directionLines.has(line) &&
      makesDirectionLine(source, item)
    )
  })
}

/**
 * Where the direction value starts after one or more whitespace characters
 * from `offset`, or -1 when no whitespace and value follow.
 */
function findDirectionValueStart(text: string, offset: number): number {
  let position = offset
  while (position < text.length && isWhitespace(text[position])) position++
  if (position === offset) return -1
  return DIRECTION_VALUES.some((value) => text.startsWith(value, position))
    ? position
    : -1
}

/** The ranges of the direction statements, at every depth. */
function collectDirectionStatementRanges(
  statements: readonly GraphStatement[],
): Range[] {
  const ranges: Range[] = []
  for (const statement of statements) {
    if (holdsStatements(statement)) {
      appendItems(ranges, collectDirectionStatementRanges(statement.body))
    } else if (
      statement.type === "FlowchartDirectionStatement" ||
      statement.type === "AgentflowDirectionStatement"
    ) {
      ranges.push(statement.range)
    }
  }
  return ranges
}

/** The graph direction rule's keyword must begin before the first segment ends. */
export function hasDirectionTextOnFirstLine(text: string): boolean {
  let end = 0
  while (
    end < text.length &&
    text[end] !== "\n" &&
    text[end] !== "\u2028" &&
    text[end] !== "\u2029"
  )
    end++
  let start = text.indexOf(DIRECTION)
  while (start !== -1 && start < end) {
    if (findDirectionValueStart(text, start + DIRECTION.length) !== -1)
      return true
    start = text.indexOf(DIRECTION, start + 1)
  }
  return false
}
