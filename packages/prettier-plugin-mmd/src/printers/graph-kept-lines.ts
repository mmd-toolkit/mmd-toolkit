import {
  descriptionFormOf,
  isEmptyStatementInBlock,
} from "./accessibility-form.ts"
import { appendItems, findNodes } from "./collections.ts"
import type {
  AgentflowAccDescrBlockStatement,
  FlowchartAccDescrBlockStatement,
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
} from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import {
  compareEdits,
  nodesAt,
  completeKeptLines,
  editsChangeSemicolons,
  findSemicolonsReadAfterEdits,
  editsChangeIgnoredSemicolons,
  findDirectionValueEnd,
  gapsInMatchingRuns,
  holdsKeptSemicolon,
  isDroppedBeforeSeparator,
  isIgnoredByLineRule,
  joinsNextLine,
  lineEndOf,
  findSemicolonsIgnoredAfterEdits,
  lineStartOf,
  splitsClosing,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import type { TextEdit } from "./layout.ts"
import { replaceInAtoms } from "./layout.ts"
import type { AtomLayout } from "./atoms.ts"
import { gapEditsOnLine } from "./atoms.ts"
import {
  agentflowValueNodeTypes,
  keepsNameTerminator,
  agentflowStatements,
} from "./agentflow-layout.ts"
import { findLineStartBetween } from "./data-blocks.ts"
import { printsSeparator } from "./gap.ts"
import { changesMemberLists } from "./flowchart-clusters.ts"
import type { MemberEffect } from "./flowchart-clusters.ts"
import {
  flowchartStatements,
  valueNodeTypes as flowchartValueNodeTypes,
} from "./flowchart-layout.ts"
import { keptHeaderSpace } from "./flowchart-kept-lines.ts"
import { findGraphEndKeyword } from "./graph-layout.ts"
import { findSemicolonTail } from "./text-runs.ts"
import {
  findCoveringRange,
  findDirectiveEndingAt,
  findFirstIndex,
  findTokenStartingAt,
  isInlineWhitespace,
  isWhitespace,
  readDiagramText,
  findStructuralToken,
  findTokensBetween,
  findTriviaBetween,
  textRead,
} from "./source.ts"

export type GraphStatement = FlowchartStatement | AgentflowStatement

/** The statements of a graph and the separators needed before a line break. */
export interface GraphKeptLines<
  Statement extends GraphStatement,
> extends KeptLines {
  readonly statements: readonly Statement[]
  readonly afterWords: ReadonlySet<number>
  readonly splitClosings: readonly number[]
  /**
   * The `;` after empty description blocks that move to lines of their own,
   * printed as empty statements: one of a `global` where there is one, since it
   * takes `;` from every flow, and otherwise all of them.
   */
  readonly blockTerminators: readonly number[]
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
 * The token index of the `;` after an empty description block and any
 * directives on its last line, where it ends what stands before the block: the
 * header of the container, or the statement before. A `;` that is already a
 * member of the container is a statement of its own.
 */
export function findTerminatorAfterBlockIndex(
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
  return at
}

/**
 * A block that moves to a line of its own leaves the header's `;` behind
 * where only `end`, directives, comments, and ignored `;` follow it on the
 * line. Otherwise it would be a statement of the container. An ignored `;`
 * before an `end` would keep the line only until the `end` moves to a line
 * of its own. Comments are not tokens.
 */
export function findSemicolonLeftByBlock(
  source: Source,
  block: { readonly range: Range },
  members: readonly GraphStatement[],
): number | undefined {
  const index = findTerminatorAfterBlockIndex(source, block, members)
  if (index === undefined) return undefined
  const { tokens } = source.root
  const lineEnd = lineEndOf(source, block.range[1] - 1)
  for (
    let at = index + 1;
    at < tokens.length && tokens[at].range[0] < lineEnd;
    at++
  ) {
    const { type, value, range } = tokens[at]
    if (
      type !== "Directive" &&
      value !== "end" &&
      !source.ignoredSemicolons.has(range[0])
    )
      return undefined
  }
  return tokens[index].range[0]
}

/**
 * Whether the printer keeps the `;` at `offset`, which follows the empty
 * description block `block`, so that it is an empty statement once the block
 * is printed on a line of its own.
 */
function printsTerminator(
  source: Source,
  block: { readonly range: Range },
  offset: number,
  kept: Pick<KeptLines, "joined" | "verbatim">,
): boolean {
  if (source.ignoredSemicolons.has(offset)) return false
  const line = lineStartOf(source, offset)
  // A verbatim line keeps every separator. On a joined line printInlineGap
  // keeps them together only where the line has a semicolon of its own.
  if (kept.verbatim.has(line)) return true
  if (kept.joined.has(line))
    return holdsKeptSemicolon(source, line, lineEndOf(source, offset))
  // On a line that is split, the gap after the block prints it or drops it,
  // as before a comment or a statement.
  const statements =
    source.root.body.type === "AgentflowDiagram"
      ? agentflowStatements(source)
      : flowchartStatements(source)
  return printsSeparator(
    source,
    block.range[1],
    offset,
    findLineStartBetween(source, statements, offset, lineEndOf(source, offset)),
    statements.dropsSeparatorsBeforeComments,
  )
}

/**
 * Whether the `;` at `offset`, which follows the empty description block
 * `block` that is printed on a line of its own, adds a member there: the
 * printer keeps it, and mermaid.js then lists other members.
 */
export function addsMemberAfterMovedBlock(
  source: Source,
  block: { readonly range: Range },
  offset: number,
  kept: Pick<KeptLines, "joined" | "verbatim">,
): boolean {
  return (
    printsTerminator(source, block, offset, kept) &&
    changesMemberLists(source, [{ lost: [], gained: [offset] }])
  )
}

/** Empty description blocks, one after the other, and the `;` after them. */
interface BlockRun {
  readonly blocks: readonly GraphStatement[]
  readonly semicolon: number
}

/**
 * The runs of empty description blocks among the statements of a container
 * that a `;` follows which is no statement as written: it ends the header or
 * the statement before the run.
 */
function findBlockRunsBeforeSemicolon(
  source: Source,
  members: readonly GraphStatement[],
): BlockRun[] {
  const runs: BlockRun[] = []
  let blocks: GraphStatement[] = []
  for (const member of members) {
    if (
      (member.type !== "FlowchartAccDescrBlockStatement" &&
        member.type !== "AgentflowAccDescrBlockStatement") ||
      member.value !== null
    ) {
      blocks = []
      continue
    }
    blocks.push(member)
    const { tokens } = source.root
    let at = findFirstIndex(
      tokens,
      (token) => token.range[0] >= member.range[1],
    )
    while (tokens[at]?.type === "Directive") at++
    if (tokens[at]?.value !== ";") continue
    const index = findTerminatorAfterBlockIndex(source, member, members)
    if (index !== undefined)
      runs.push({ blocks, semicolon: tokens[index].range[0] })
    blocks = []
  }
  return runs
}

/**
 * Adds to `joined`, the set of `kept`, the lines of each run of empty
 * description blocks that stays on the line of what precedes it: where the
 * printer breaks the line before one of them and keeps the `;` after them, the
 * `;` becomes an empty statement, which can add a `;` member
 * (docs/flowchart.md, Statements one per line, and docs/agentflow.md,
 * Semicolons). `joinOthers` adds the other lines whose decision reads the kept
 * lines. A line that one decision keeps can hold the `;` of another, which the
 * printer then keeps there, so all are made again until none adds a line,
 * which ends since lines are only added. Returns the `;` that the runs which
 * move leave as empty statements and that can change the members.
 */
export function joinBlocksBeforeMemberSemicolons(
  source: Source,
  kept: KeptLines,
  joined: Set<number>,
  joinOthers?: (lines: KeptLines, join: (line: number) => void) => void,
): number[] {
  const globalRuns: BlockRun[] = []
  const otherRuns: BlockRun[] = []
  const containers = findNodes(source.root.body, holdsStatements) as (
    | FlowchartSubgraphStatement
    | AgentflowFlowStatement
    | AgentflowGlobalStatement
  )[]
  for (const container of containers) {
    appendItems(
      container.type === "AgentflowGlobalStatement" ? globalRuns : otherRuns,
      findBlockRunsBeforeSemicolon(source, container.body),
    )
  }
  globalRuns.sort((a, b) => b.semicolon - a.semicolon)
  otherRuns.sort((a, b) => b.semicolon - a.semicolon)

  /** The lines that are kept as far as they are decided. */
  let lines = kept
  let decided = new Set<number>()

  /** The lines that stay only for the blocks that are kept on them. */
  const heldForBlocks = new Set<number>()

  /** Keeps the line that starts at `line`. */
  function join(line: number): void {
    if (!isKept(line)) heldForBlocks.add(line)
    joined.add(line)
    decided.add(line)
  }

  /** Whether the line of `offset` keeps its statements together. */
  function isKept(offset: number): boolean {
    const line = lineStartOf(source, offset)
    return decided.has(line) || lines.verbatim.has(line)
  }

  /** Whether the blocks of the run move away and leave the `;` after them. */
  function leavesStatement({ blocks, semicolon }: BlockRun): boolean {
    return (
      !blocks.every((block) => isKept(block.range[0])) &&
      printsTerminator(source, blocks[blocks.length - 1], semicolon, {
        joined: decided,
        verbatim: lines.verbatim,
      })
    )
  }

  /**
   * Keeps the blocks of each run on the line of what precedes it where its `;`
   * would be printed on a line that is split, or would change the members
   * beside the `;` at the offsets `taking`. A run of a `global` also stays
   * where its `;` is printed only because the line stays for blocks.
   */
  function joinMemberRuns(
    runs: readonly BlockRun[],
    taking: readonly number[],
  ): void {
    for (const run of runs) {
      if (!leavesStatement(run)) continue
      // On a line that is split, the printed `;` is a statement, which the next
      // formatting puts on a line of its own, so the blocks stay whatever the
      // members are.
      // A `;` of a `global` that is printed only since the line stays for blocks
      // was not there when those blocks were decided. The next formatting
      // would read it as a statement, which takes `;` out of the flows, and
      // decide them otherwise, so its own blocks stay too.
      const printedForOtherBlocks =
        runs === globalRuns &&
        heldForBlocks.has(lineStartOf(source, run.semicolon))
      const gained = [...taking, run.semicolon]
      if (
        isKept(run.semicolon) &&
        !printedForOtherBlocks &&
        !changesMemberLists(source, [{ lost: [], gained }])
      )
        continue
      for (
        let line = lineStartOf(source, run.blocks[0].range[0]);
        line <= run.semicolon;
        line = lineEndOf(source, line) + 1
      )
        join(line)
    }
  }

  let size: number
  do {
    size = joined.size
    lines = completeKeptLines(source, kept)
    decided = new Set(lines.joined)
    // A `;` of a `global` takes `;` from every flow (docs/agentflow.md, Kept
    // lines), so the runs of the `global` blocks are decided first, and those
    // of the flows beside the `;` that one of them leaves where it moves.
    joinMemberRuns(globalRuns, [])
    const taking = globalRuns.find(leavesStatement)
    joinMemberRuns(otherRuns, taking === undefined ? [] : [taking.semicolon])
    joinOthers?.({ ...lines, joined: decided }, join)
  } while (joined.size > size)

  // The spacing of a line is compared with the `;` that the runs leave. That of
  // a `global` stands for all of them.
  const taking = globalRuns.find(leavesStatement)
  const left =
    taking === undefined ? otherRuns.filter(leavesStatement) : [taking]
  return left.map(({ semicolon }) => semicolon)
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
 * Whether a text ends with one of `words` as a word of its
 * own, or with `direction`: the direction line takes `direction` after any
 * run of characters (diagrams/flowchart.md, The statement context), so
 * `directiondirection ; TB` is two vertices, while `directiondirection` and
 * `TB` on two lines is a direction statement. A word of its own starts the
 * text, or follows a character that is no letter or digit: `fill:click`
 * ends with `click`, and `xclick` does not.
 */
export function endsWithWordReadWithLineBreaks(
  text: string,
  words: readonly string[],
): boolean {
  if (text.endsWith(DIRECTION)) return true
  return words.some((word) => {
    if (!text.endsWith(word)) return false
    const before = text.at(-word.length - 1)
    return before === undefined || !isLetterOrDigit(before)
  })
}

/** Whether a character is an ASCII letter or digit. */
function isLetterOrDigit(character: string): boolean {
  return (
    (character >= "a" && character <= "z") ||
    (character >= "A" && character <= "Z") ||
    (character >= "0" && character <= "9")
  )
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

/** The text of a range up to the end of its last word (see `findWordEnd`). */
export function textUpToLastWord(source: Source, range: Range): string {
  return textRead(source, range[0], findWordEnd(source, range))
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
    const text = textUpToLastWord(source, range)
    if (!endsWithWordReadWithLineBreaks(text, words)) continue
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
        followsDirection: text.endsWith(DIRECTION),
      })
  }
  return separators
}

/**
 * A gap or a description can be printed before the block that ends its line.
 * Decide where each `end` starts a line with the block printer's kept lines,
 * for subgraphs, flows and globals alike (docs/flowchart.md, Statements one
 * per line, and docs/agentflow.md, Kept lines).
 */
export function completeGraphKeptLines<Statement extends GraphStatement>(
  source: Source,
  statements: readonly Statement[],
  kept: KeptLines,
  separators: readonly WordSeparator[],
  blockTerminators: readonly number[],
): GraphKeptLines<Statement> {
  const lines = completeKeptLines(source, kept)
  const splitClosings: number[] = []
  for (const container of findNodes(source.root.body, holdsStatements)) {
    const start = findGraphEndKeyword(source, container).range[0]
    if (splitsClosing(source, lines, start)) splitClosings.push(start)
  }
  return {
    ...kept,
    statements,
    afterWords: findSeparatorsBeforeLineBreaks(source, separators, lines),
    splitClosings: splitClosings.sort((a, b) => a - b),
    blockTerminators,
  }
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
  /**
   * What else changes from `from` to `to` on a line that starts at `lineStart`
   * and ends at `lineEnd` once a description block that takes the `:` before
   * layout has split the source line: the `;` that the printed line ignores or
   * reads otherwise than the written one, in source order.
   */
  readonly editsOnSplitLine?: (
    source: Source,
    lineStart: number,
    from: number,
    to: number,
    lineEnd: number,
  ) => readonly TextEdit[]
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
  /**
   * The joined lines whose spacing changes which `;` are members, keeping the
   * members of the diagram as they are together with the changes of other
   * lines.
   */
  readonly memberSpacing: (source: Source) => ReadonlyMap<number, MemberSpacing>
}

/** The spacing of a joined line and what it does to the members. */
export interface MemberSpacing {
  readonly effect: MemberEffect
  /**
   * What the layouts write on the line, in source order: the whitespace that
   * they add or drop, and the `:` of its blocks.
   */
  readonly edits: readonly TextEdit[]
}

/** The layouts and the spacing left after protecting each joined line. */
interface JoinedGraphLines {
  readonly layouts: Map<GraphStatement, AtomLayout>
  readonly edits: Map<number, readonly TextEdit[]>
  readonly spacing: Map<number, MemberSpacing>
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
    const spacing = new Map<number, MemberSpacing>()
    const result = { layouts, edits, spacing }
    const protectedGaps = new Set<number>()
    const read = new Set<number>()
    const decisions = decideByMembers([...lines.keys()], (line, others) =>
      protectJoinedLine(source, line, lines.get(line)!, layouts, kept, others),
    )
    for (const [line, members] of lines) {
      const decision = decisions.get(line)!
      for (const gap of decision.protectedGaps) protectedGaps.add(gap)
      if (decision.protectedGaps.size > 0) {
        for (const statement of members) {
          const layout = layouts.get(statement)!
          layouts.set(
            statement,
            protect(source, layout, decision.protectedGaps),
          )
        }
      }
      if (decision.edits !== undefined) edits.set(line, decision.edits)
      const { styles, gaps, colons } = findEditsOnLine(
        source,
        line,
        members,
        layouts,
        kept,
      )
      const { effect } = decision
      if (effect.lost.length > 0 || effect.gained.length > 0) {
        spacing.set(line, {
          effect,
          edits: [...styles, ...gaps, ...colons].toSorted(compareEdits),
        })
      }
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
    bySource.set(source, result)
    return result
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
    spacingChangesIgnored,
    memberSpacing: (source) => joinedLines(source).spacing,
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

/** A description block without text gives no unit. */
function isDescriptionBlockNode(
  node: Node | undefined,
): node is FlowchartAccDescrBlockStatement | AgentflowAccDescrBlockStatement {
  return (
    node?.type === "FlowchartAccDescrBlockStatement" ||
    node?.type === "AgentflowAccDescrBlockStatement"
  )
}

/**
 * The innermost node before the `;` at `offset` on its line, past the empty
 * description blocks, which give no unit, the offset where it ends, and
 * whether such a block stands between; null where nothing stands before the
 * `;`. A block can start on an earlier line.
 * Only a line break outside the blocks separates statements
 * (diagrams/flowchart.md, Empty description blocks before a separator).
 */
function findUnitBefore(
  source: Source,
  offset: number,
): {
  readonly node: Node | undefined
  readonly end: number
  readonly beforeBlock: boolean
} | null {
  let before = offset
  for (;;) {
    const start = lineStartOf(source, before)
    const end = findWordEnd(source, [start, before])
    if (end === start) return null
    const [node] = nodesAt(source, end - 1)
    if (!isDescriptionBlockNode(node) || node.value !== null)
      return { node, end, beforeBlock: before !== offset }
    before = node.range[0]
  }
}

/**
 * Whether the `;` at `offset`, which the line rule ignores, is an empty
 * statement of a subgraph, a flow, or a `global` once it is read, which gives
 * it the member `;`.
 */
function readsAsEmptyStatement(source: Source, offset: number): boolean {
  const [container] = nodesAt(source, offset)
  if (
    container?.type !== "FlowchartSubgraphStatement" &&
    container?.type !== "AgentflowFlowStatement" &&
    container?.type !== "AgentflowGlobalStatement"
  )
    return false
  const before = findUnitBefore(source, offset)
  if (before === null) return true
  // A separator belongs to the container. After the header, a `;` ends it.
  if (before.node === container)
    return findTokenStartingAt(source, before.end - 1)?.value === ";"
  // A subgraph or a flow that ends before a block leaves the `;` after the
  // block to start a statement too.
  if (
    before.node?.type === "FlowchartSubgraphStatement" ||
    before.node?.type === "AgentflowFlowStatement" ||
    before.node?.type === "AgentflowGlobalStatement"
  )
    return before.beforeBlock
  return isDescriptionBlockNode(before.node)
}

/**
 * What the line that starts at `line` adds to or takes from the members once
 * `edits` apply to it.
 */
export function findMemberEffect(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
): MemberEffect {
  const written = findSemicolonsIgnoredAfterEdits(source, line, [])
  const printed = new Set(findSemicolonsIgnoredAfterEdits(source, line, edits))
  return {
    lost: [...printed].filter((offset) => {
      const type = nodesAt(source, offset).at(0)?.type
      return (
        !written.includes(offset) &&
        (type === "FlowchartEmptyStatement" ||
          type === "AgentflowEmptyStatement")
      )
    }),
    gained: written.filter(
      (offset) =>
        !printed.has(offset) &&
        !edits.some(({ range }) => range[0] <= offset && offset < range[1]) &&
        readsAsEmptyStatement(source, offset),
    ),
  }
}

/** What was decided about the changes of a line. */
interface MemberDecision {
  /** What the changes that the line gets add to or take from the members. */
  readonly effect: MemberEffect
  /** Whether the members keep the line from some of its changes. */
  readonly blocked: boolean
}

/**
 * Decides each line, from the last, against the changes of the lines decided
 * before it, and then again each one that the members blocked, while that lets
 * another through: a line that is printed with its changes can allow those of a
 * line decided before it, which a second formatting would otherwise find.
 */
export function decideByMembers<Decision extends MemberDecision>(
  lines: readonly number[],
  decide: (line: number, others: readonly MemberEffect[]) => Decision,
): ReadonlyMap<number, Decision> {
  const decisions = new Map<number, Decision>()
  // Only the few lines that change the members, not every joined line.
  const effects = new Map<number, MemberEffect>()

  /** Decides the line, and returns whether the members block it. */
  function isBlocked(line: number): boolean {
    effects.delete(line)
    const decision = decide(line, [...effects.values()])
    decisions.set(line, decision)
    const { lost, gained } = decision.effect
    if (lost.length > 0 || gained.length > 0) effects.set(line, decision.effect)
    return decision.blocked
  }

  let pending = lines.toSorted((a, b) => b - a).filter(isBlocked)
  for (;;) {
    const blocked = pending.filter(isBlocked)
    if (blocked.length === pending.length) return decisions
    pending = blocked
  }
}

/** The changes of a joined line that are printed. */
interface LineDecision extends MemberDecision {
  /** The gaps that are printed as written. */
  readonly protectedGaps: ReadonlySet<number>
  /** The spacing that a line with a description block is left with. */
  readonly edits: readonly TextEdit[] | undefined
}

/**
 * Compare all the changes together first. One gap can let a different colon
 * reach a hash when another gap would break the only written match. Where the
 * styles alone are safe, print them and keep the gaps needed for that reading.
 * Otherwise the style lists stay as written and the gaps are judged with them.
 * `others` are the changes of the other lines to the members.
 */
function protectJoinedLine(
  source: Source,
  line: number,
  statements: readonly GraphStatement[],
  layouts: ReadonlyMap<GraphStatement, AtomLayout>,
  kept: GraphKeptLines<GraphStatement>,
  others: readonly MemberEffect[],
): LineDecision {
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
  let blocked = false

  /** Would the members be other than written with these changes? */
  function changesMembers(edits: readonly TextEdit[]): boolean {
    // A line that is printed as written changes nothing.
    if (kept.verbatim.has(line)) return false
    const effects = [
      ...others,
      findMemberEffect(source, line, [...edits, ...colons]),
    ]
    // The `;` that the moved blocks leave changes no members on its own, but
    // can change what losing or reading another `;` does, as beside that of a
    // `global`.
    if (effects.some(({ lost, gained }) => lost.length + gained.length > 0)) {
      effects.push({ lost: [], gained: kept.blockTerminators })
    }
    const changed = changesMemberLists(source, effects)
    blocked ||= changed
    return changed
  }

  /** The decision that keeps the gaps at `protectedGaps` as written. */
  function decide(protectedGaps: ReadonlySet<number>): LineDecision {
    const left = spacing.filter((edit) => !protectedGaps.has(edit.range[1]))
    if (changesMembers(left)) {
      // Keeping some gaps was not enough.
      const all = new Set(spacing.map((edit) => edit.range[1]))
      if (all.size > protectedGaps.size) return decide(all)
    }
    return {
      protectedGaps,
      edits: holdsBlock ? left : undefined,
      effect: kept.verbatim.has(line)
        ? { lost: [], gained: [] }
        : findMemberEffect(source, line, [...left, ...colons]),
      blocked,
    }
  }

  if (spacing.length === 0) return decide(new Set())

  /**
   * A subgraph or flow counts an empty statement as a member, so each one
   * stays. A `;` that ends a subgraph header with blanks after its empty
   * blocks decides the id of the subgraph: the blanks before it stay in the
   * name and those after it leave it, and some version reads another id either
   * way (docs/flowchart.md, Subgraph header).
   */
  function affectsNameOrStatement(offset: number): boolean {
    const [node, parent] = nodesAt(source, offset)
    if (
      node?.type === "FlowchartEmptyStatement" ||
      node?.type === "AgentflowEmptyStatement"
    ) {
      return (
        parent?.type === "FlowchartSubgraphStatement" ||
        parent?.type === "AgentflowFlowStatement"
      )
    }
    return (
      node?.type === "FlowchartSubgraphStatement" &&
      node.name !== null &&
      source.ignoredSemicolons.has(offset) &&
      findUnitBefore(source, offset)?.node === node.name &&
      keptHeaderSpace(source, node) === "after-blocks"
    )
  }

  /**
   * Accessibility text reads to the end of the line, past its written range.
   * A block that is printed with a `:` reads in the same way a `;` that is
   * ignored as written.
   */
  function readsAsContent(offset: number): boolean {
    return (
      (accessibility !== undefined && accessibility.range[0] < offset) ||
      (block !== undefined &&
        block.range[0] < offset &&
        source.ignoredSemicolons.has(offset)) ||
      findValueHolder(source, offset) !== undefined ||
      affectsNameOrStatement(offset)
    )
  }

  /**
   * A word can take the line break, and a comment the whitespace that an
   * agentflow name needs.
   */
  function needsTerminator(offset: number): boolean {
    return kept.afterWords.has(offset) || keepsNameTerminator(source, offset)
  }

  /** Would the proposed spacing change the reading of the line? */
  function changes(edits: readonly TextEdit[]): boolean {
    return (
      editsChangeSemicolons(
        source,
        line,
        [...edits, ...colons],
        readsAsContent,
        needsTerminator,
      ) || changesMembers(edits)
    )
  }

  if (!changes(spacing)) return decide(new Set())
  const keepStyles = styles.length > 0 && (gaps.length === 0 || changes(styles))
  const protectedGaps =
    keepStyles && (gaps.length === 0 || !changes(gaps))
      ? new Set<number>()
      : gapsInMatchingRuns(source, line, keepStyles ? [] : styles, gaps)
  if (keepStyles) {
    for (const edit of styles) protectedGaps.add(edit.range[1])
  }
  return decide(protectedGaps)
}

/** Whether a statement is `accTitle:` or `accDescr:`, which read their line. */
function isAccessibilityLineStatement(statement: GraphStatement): boolean {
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
