import {
  addBlockRewrite,
  decideSemicolons,
  descriptionFormOf,
  type DescriptionLine,
  isEmptyStatementInBlock,
  readDescriptionBlock,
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
  Token,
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
  precedesDirectionValue,
  gapsInMatchingRuns,
  holdsIgnoredSemicolon,
  holdsKeptSemicolon,
  isDroppedBeforeSeparator,
  writtenReadingOf,
  isIgnoredByLineRule,
  joinsNextLine,
  lineEndOf,
  findSemicolonsIgnoredAfterEdits,
  isKeptTogetherAfterBreaks,
  isClosingToken,
  isJudgedCopy,
  isStartReadAfter,
  judgedCopyOf,
  lineStartOf,
  splitsClosing,
  isLastOnItsLine,
  startsWithPercents,
  findLinesWithOwnSemicolons,
  findSemicolonsIgnoredBeforeMovedClosings,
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
  agentflowStatements,
} from "./agentflow-layout.ts"
import { findLineStartBetween } from "./data-blocks.ts"
import { includesLineSeparator, printsSeparator } from "./gap.ts"
import {
  changesMemberLists,
  drawsSemicolonMembers,
  findMembersClosing,
} from "./flowchart-clusters.ts"
import type { MemberEffect } from "./flowchart-clusters.ts"
import {
  flowchartStatements,
  valueNodeTypes as flowchartValueNodeTypes,
  isOneWord,
} from "./flowchart-layout.ts"
import {
  keptHeaderSpace,
  wordsReadWithLineBreaks,
} from "./flowchart-kept-lines.ts"
import { agentflowWordsReadWithLineBreaks } from "./agentflow-kept-lines.ts"
import {
  AGENTFLOW_KEYWORDS,
  endsWithUnit,
  FLOWCHART_KEYWORDS,
} from "./graph-units.ts"
import { findGraphEndKeyword } from "./graph-layout.ts"
import { findSemicolonTail } from "./text-runs.ts"
import {
  findCoveringRange,
  findDirectiveEndingAt,
  findFirstIndex,
  findTokenStartingAt,
  isInlineWhitespace,
  isSpaceOrTab,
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
  /**
   * The closings that can start a new line. Where one would change the
   * members, the layouts leave it on its line (see `protectJoinedLine`).
   */
  readonly splitClosings: readonly number[]
  /** The ranges that the printer prints as written. */
  readonly writtenRanges: readonly Range[]
  /**
   * The ends of those ranges inside a line where the line can break: those
   * inside no other range.
   */
  readonly writtenEnds: readonly number[]
  /**
   * The closings that are written with no whitespace before them, in source
   * order. One that stays on its line gets a space there where the line is
   * read the same (see `findEditsOnLine`).
   */
  readonly unspacedClosings: readonly number[]
  /**
   * The members that the `;` after empty description blocks that move add,
   * printed as empty statements outside what is printed as written (see
   * `joinBlocksBeforeMemberSemicolons`).
   */
  readonly unwrittenMembers: MemberEffect
  /** Where the printed text makes the breaks that add `unwrittenMembers`. */
  readonly unwrittenBreaks: readonly number[]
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
 * Whether a break at `end` makes the line rule ignore no other `;` than one
 * that follows the `end` of a block which whitespace still parts from what
 * comes after. Such a `;` separates nothing: mermaid.js reads `end end` as it
 * reads `end; end`.
 */
function losesOnlyClosingSeparators(
  source: Source,
  line: number,
  end: number,
): boolean {
  const lost = findSemicolonsIgnoredAfterEdits(source, line, [], [end]).filter(
    (offset) => offset < end && !source.ignoredSemicolons.has(offset),
  )

  /** Whether the `;` at `offset` follows such an `end`. */
  function followsBlockEnd(offset: number): boolean {
    const before = findTokenEndingBefore(source, offset)
    if (before?.type !== "Keyword" || !isClosingToken(before)) return false
    // What mermaid.js reads after the `end` once the `;` is gone.
    const rest =
      textRead(source, before.range[1], offset) +
      textRead(source, offset + 1, lineEndOf(source, offset))
    return isWhitespace(rest.charAt(0))
  }

  return lost.every(followsBlockEnd)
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

/** A run of empty description blocks that moves and leaves its `;`. */
export interface MovedRun {
  /** The `;` that the run leaves as an empty statement. */
  readonly semicolon: number
  /** Where the printed text breaks the line before the run. */
  readonly break: number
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
export function findBlockRunsBeforeSemicolon(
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
 * which ends since lines are only added. Returns the runs which move and leave
 * their `;` as empty statements, and the lines that the blocks keep together
 * (see `KeptLines.blockLines`). The decision is the same for a run on a line
 * that is joined for another reason, where the printer can still break the
 * line around its blocks.
 */
export function joinBlocksBeforeMemberSemicolons(
  source: Source,
  kept: KeptLines,
  joined: Set<number>,
  joinOthers?: (lines: KeptLines, join: (line: number) => void) => void,
): { movedRuns: MovedRun[]; blockLines: ReadonlySet<number> } {
  const globalRuns: BlockRun[] = []
  const otherRuns: BlockRun[] = []
  // The runs of the container of each run whose `;`, added to it, rejects
  // nothing (see `findMembersClosing`).
  const openRuns = new Map<BlockRun, readonly BlockRun[]>()
  for (const container of findNodes(source.root.body, holdsStatements)) {
    const runs = findBlockRunsBeforeSemicolon(source, container.body)
    const closing = findMembersClosing(source, container)
    const open = runs.filter(({ semicolon }) => semicolon < closing)
    for (const run of open) openRuns.set(run, open)
    appendItems(
      container.type === "AgentflowGlobalStatement" ? globalRuns : otherRuns,
      runs,
    )
  }
  const drawsMembers = drawsSemicolonMembers(source)
  globalRuns.sort((a, b) => b.semicolon - a.semicolon)
  otherRuns.sort((a, b) => b.semicolon - a.semicolon)

  /** The lines that are kept as far as they are decided. */
  let lines = kept
  let decided = new Set<number>()

  /** The lines that stay only for the blocks that are kept on them. */
  const heldForBlocks = new Set<number>()

  /** The lines of `KeptLines.blockLines`. */
  const blockLines = new Set<number>()

  /** Keeps the line that starts at `line`. */
  function join(line: number): void {
    if (!isKept(line)) heldForBlocks.add(line)
    blockLines.add(line)
    joined.add(line)
    decided.add(line)
  }

  /** Whether the line of `offset` keeps its statements together. */
  function isKept(offset: number): boolean {
    const line = lineStartOf(source, offset)
    return decided.has(line) || lines.verbatim.has(line)
  }

  /**
   * Whether the `;` after the run is printed once its blocks move away. Where a
   * line that stays is broken around them, the `;` ends the line of the last
   * block, and is dropped there unless a `;` member draws
   * (docs/flowchart.md, Statements one per line).
   */
  function printsRunTerminator(run: BlockRun): boolean {
    const { blocks, semicolon } = run
    return (
      (drawsMembers ||
        isSplit(run) ||
        lines.verbatim.has(lineStartOf(source, semicolon))) &&
      printsTerminator(source, blocks[blocks.length - 1], semicolon, {
        joined: decided,
        verbatim: lines.verbatim,
      })
    )
  }

  /** Whether the lines of the run are not kept yet. */
  function isSplit({ blocks }: BlockRun): boolean {
    return !blocks.every((block) => isKept(block.range[0]))
  }

  /** Whether the blocks of the run move away and leave the `;` after them. */
  function leavesStatement(run: BlockRun): boolean {
    return isSplit(run) && printsRunTerminator(run)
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
    // By the open runs of a container: the `;` of the first of them that does
    // not change the members, or `Infinity`.
    const unchangedFrom = new Map<readonly BlockRun[], number>()

    /**
     * Whether the `;` of the run changes the members. An earlier `;` of a
     * container is listed before more of its members, so the runs that change
     * them come first, and are found by bisection: each question makes the
     * lists of the whole diagram.
     */
    function changesMembers(run: BlockRun): boolean {
      const open = openRuns.get(run)
      if (open === undefined) return true
      let from = unchangedFrom.get(open)
      if (from === undefined) {
        const first = findFirstIndex(open, ({ semicolon }) => {
          const gained = [...taking, semicolon]
          return !changesMemberLists(source, [{ lost: [], gained }])
        })
        from = open[first]?.semicolon ?? Infinity
        unchangedFrom.set(open, from)
      }
      return run.semicolon < from
    }

    for (const run of runs) {
      if (!printsRunTerminator(run)) continue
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
      if (
        isKept(run.semicolon) &&
        !printedForOtherBlocks &&
        !changesMembers(run)
      )
        continue
      const split = isSplit(run)
      for (
        let line = lineStartOf(source, run.blocks[0].range[0]);
        line <= run.semicolon;
        line = lineEndOf(source, line) + 1
      ) {
        if (split) join(line)
        else blockLines.add(line)
      }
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

  const movedRuns = [...globalRuns, ...otherRuns]
    .filter(leavesStatement)
    .map(({ blocks, semicolon }) => ({
      semicolon,
      break: findBreakBeforeBlock(source, blocks[0]),
    }))
  return { movedRuns, blockLines }
}

/**
 * Where the printed text breaks the line before the block: after the header or
 * the statement before it. Directives between them go with the block.
 */
function findBreakBeforeBlock(
  source: Source,
  block: { readonly range: Range },
): number {
  const { tokens } = source.root
  let at = findFirstIndex(tokens, (token) => token.range[0] >= block.range[0])
  while (tokens[at - 1].type === "Directive") at--
  return tokens[at - 1].range[1]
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

/**
 * The line breaks of a flowchart or an agentflow statement, or heading, from
 * `start` to `end` that a direction text keeps: the last one before each
 * `direction`. With it joined, the `direction` would be on a line with the text
 * before, which mermaid.js can read as a direction line, and the other line
 * breaks do not put it there (docs/flowchart.md, Multi-line statements).
 */
export function findDirectionTextBreaks(
  source: Source,
  start: number,
  end: number,
): number[] {
  const { type } = source.root.body
  if (type !== "FlowchartDiagram" && type !== "AgentflowDiagram") return []
  const texts = findDirectionTexts(source)
  const breaks: number[] = []
  for (
    let index = findFirstIndex(texts, (text) => text.start >= start);
    index < texts.length && texts[index].start < end;
    index++
  ) {
    const { lineBreak } = texts[index]
    if (lineBreak >= start) breaks.push(lineBreak)
  }
  return breaks
}

/** A `direction` and a value, at their offsets in the source. */
interface DirectionText {
  readonly start: number
  readonly valueStart: number
  /**
   * The line feed before `direction` in the text that mermaid.js reads, or -1
   * where none is.
   */
  readonly lineBreak: number
}

const directionTextsBySource = new WeakMap<Source, readonly DirectionText[]>()

/**
 * Each `direction` that whitespace and a direction value follow, in source
 * order, found once for a source. mermaid.js takes the directives, the comment
 * lines, and the `;` that the line rule ignores away before the lexer reads
 * the text, so a `direction` that one of them splits
 * (`direc%%{init: {}}%%tion RL`) is one, and so is one with a comment line
 * between it and its value.
 */
function findDirectionTexts(source: Source): readonly DirectionText[] {
  let found = directionTextsBySource.get(source)
  if (found === undefined) {
    const { text, offsetOf } = readDiagramText(source)
    const texts: DirectionText[] = []
    let lineFeed = -1
    let nextLineFeed = text.indexOf("\n")
    for (
      let index = text.indexOf(DIRECTION);
      index !== -1;
      index = text.indexOf(DIRECTION, index + 1)
    ) {
      while (nextLineFeed !== -1 && nextLineFeed < index) {
        lineFeed = nextLineFeed
        nextLineFeed = text.indexOf("\n", lineFeed + 1)
      }
      const valueStart = findDirectionValueStart(text, index + DIRECTION.length)
      if (valueStart !== -1) {
        texts.push({
          start: offsetOf(index),
          valueStart: offsetOf(valueStart),
          lineBreak: lineFeed === -1 ? -1 : offsetOf(lineFeed),
        })
      }
    }
    directionTextsBySource.set(source, (found = texts))
  }
  return found
}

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
  // The lines that are split follow from this one, so it is read as written.
  while (
    at >= 0 &&
    isDroppedBeforeSeparator(source, start + at, writtenReadingOf(source))
  )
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
 * and is printed (see `isEmptyStatementInBlock`) is that first token. Nor does
 * a `:` follow where a directive on the line of the word stands between two `;`:
 * it stays on the printed line with the first. A directive on a later line does
 * not stay on the line of the word, so the `;` there change nothing.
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
export function textOfLastNode(
  source: Source,
  range: Range,
  readsClickContext = true,
): LastText {
  const end = findWordEnd(source, range)
  const nodes = nodesAt(source, end - 1)
  const node = nodes.at(0)
  const start = Math.max(node?.range[0] ?? range[0], range[0])
  const text = textRead(source, findStringsEnd(source, start, end), end)
  const isClickId = readsClickContext && endsInClickContext(source, nodes, end)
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
  /**
   * Whether a line break before an `end` ends the word as the `;` does: after
   * `direction` and the accessibility words (see `ACCESSIBILITY_WORDS`), but
   * not after a word that reads the line break.
   */
  readonly endsAtLineBreak: boolean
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
  readsClickContext = true,
): readonly WordSeparator[] {
  const { tokens }: Root = source.root
  const separators: WordSeparator[] = []
  for (const range of collectLineRanges(statements)) {
    const lastText = textOfLastNode(source, range, readsClickContext)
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
    if (separator?.value === ";") {
      const followsDirection = lastText.text.endsWith(DIRECTION)
      // `direction` reads a line break only where a value follows it.
      if (
        followsDirection &&
        !precedesDirectionValue(source, separator.range[0], {
          values: DIRECTION_VALUES,
          ignoresCase: false,
        })
      ) {
        continue
      }
      separators.push({
        range: separator.range,
        followsDirection,
        endsAtLineBreak:
          followsDirection ||
          !endsWithWordReadWithLineBreaks(
            source,
            lastText,
            words.filter((word) => !ACCESSIBILITY_WORDS.has(word)),
            end,
          ),
      })
    }
  }
  return separators
}

/**
 * A gap or a description can be printed before the block that ends its line.
 * List where an `end` can start a line with the block printer's kept lines,
 * for subgraphs, flows and globals alike (docs/flowchart.md, Statements one
 * per line, and docs/agentflow.md, Kept lines). `graphStatementLayout` decides
 * which of them do.
 */
export function completeGraphKeptLines<Statement extends GraphStatement>(
  source: Source,
  statements: readonly Statement[],
  kept: KeptLines,
  separators: readonly WordSeparator[],
  words: readonly string[],
  movedRuns: readonly MovedRun[],
  findWrittenRanges: (lines: KeptLines) => readonly Range[],
): GraphKeptLines<Statement> {
  const lines = completeKeptLines(source, kept)
  const splitClosings: number[] = []
  const unspacedClosings: number[] = []
  const containers = findNodes(source.root.body, holdsStatements)
  // Nothing is broken or counted in what is printed as written.
  const writtenRanges = findWrittenRanges(lines)
  let unwritten = movedRuns
  for (const container of containers) {
    const [from, to] = container.range
    if (writtenRanges.some(([start, end]) => start <= from && to <= end)) {
      unwritten = unwritten.filter(
        ({ semicolon }) => semicolon < from || to <= semicolon,
      )
      continue
    }
    const start = findGraphEndKeyword(source, container).range[0]
    if (splitsClosing(source, lines, start)) splitClosings.push(start)
    if (!isWhitespace(source.text[start - 1])) unspacedClosings.push(start)
  }
  // What is printed as written can end before its line does, and a line can
  // break there. An end inside another such part is no such place, since the
  // outer part is printed as one.
  const writtenEnds = writtenRanges
    .map(([, end]) => end)
    .filter(
      (end) =>
        lineStartOf(source, end) < end &&
        end < lineEndOf(source, end) &&
        !writtenRanges.some(([from, to]) => from < end && end < to),
    )
  return {
    ...kept,
    statements,
    words,
    afterWords: findSeparatorsBeforeLineBreaks(source, separators, lines),
    splitClosings: splitClosings.sort((a, b) => a - b),
    unspacedClosings: unspacedClosings.sort((a, b) => a - b),
    writtenRanges,
    writtenEnds,
    unwrittenMembers: {
      lost: [],
      gained: unwritten.map(({ semicolon }) => semicolon),
    },
    unwrittenBreaks: unwritten.map((run) => run.break),
  }
}

/**
 * Whether line breaks before the closings of the line that starts at `line`
 * change how a `;` is read, with the line printed as its statements are laid
 * out and with `protectedGaps` as written. A line that is not joined is split
 * whatever its `;` are.
 */
function breaksChangeGraphSemicolons(
  source: Source,
  line: number,
  statements: readonly GraphStatement[],
  layouts: ReadonlyMap<GraphStatement, AtomLayout>,
  protectedGaps: ReadonlySet<number>,
  kept: GraphKeptLines<GraphStatement>,
  editsOnSplitLine: GraphLayouts<GraphStatement>["editsOnSplitLine"],
): boolean {
  if (!kept.joined.has(line)) return false
  const printed = new Map(
    statements.map((statement) => [
      statement,
      protect(source, layouts.get(statement)!, protectedGaps),
    ]),
  )
  const { styles, gaps, colons } = findEditsOnLine(
    source,
    line,
    statements,
    printed,
    kept,
    editsOnSplitLine,
  )
  const breaks = kept.splitClosings
    .filter((start) => lineStartOf(source, start) === line)
    .map((at): TextEdit => ({ range: [at, at], replacement: "\n" }))
  return changesGraphSemicolons(
    source,
    line,
    [...styles, ...gaps, ...colons, ...breaks],
    kept,
  )
}

/**
 * Whether the edits of a line, line breaks included, change which `;` the line
 * rule ignores so that a `;` that separates statements, or a `;` of a value, is
 * read differently.
 */
function changesGraphSemicolons(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
  kept: GraphKeptLines<GraphStatement>,
): boolean {
  const breaks = edits
    .flatMap(({ range, replacement }) =>
      replacement === "\n" ? [range[0]] : [],
    )
    .sort((a, b) => a - b)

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
        followsAccessibilityLine(offset)),
    (offset) =>
      readsWordBefore(source, offset, kept) ||
      // The printer keeps a `;` after a text that ends like a word. Where the
      // lexer reads no word there, a second formatting would drop it if
      // nothing follows it on its printed line, unless that line has an
      // earlier `;` that stays, for which the line rule would then take this
      // one.
      (kept.afterWords.has(offset) &&
        !followsStayingSemicolon(offset) &&
        isLastOnItsLine(
          source,
          offset,
          breaks.find((at) => at > offset) ?? lineEndOf(source, line),
        )) ||
      keepsNameTerminator(source, offset) ||
      // Whitespace or a directive before a break can leave the statement
      // before the `;` without an end.
      (breaks.some((at) => at > offset) &&
        !isStartReadAfter(source, offset, breaks)),
    breaks,
    (offset, block, endsLine) =>
      endsBeforeEmptyBlock(source, offset, block, endsLine),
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
 * Whether the text before the `;` at `offset` ends with one of `words` or with
 * `direction`, as a unit of its own, after which the lexer can read a line
 * break with the word.
 */
export function followsWord(
  source: Source,
  offset: number,
  words: readonly string[],
): boolean {
  const last = textOfLastNode(source, findLastWordBefore(source, offset))
  return (
    last.text.endsWith(DIRECTION) ||
    words.some((word) => endsWithLastUnit(source, last, word))
  )
}

/**
 * Whether the statement before the `;` at `offset` ends without it before an
 * empty description block that starts at `block`, of which mermaid.js reads
 * nothing. With whitespace left between, a statement that reads on past it needs
 * the `;`. Touching, a style reads on into the block, and a text that would run
 * into the keyword of the block needs it too (`review-accDescr`).
 * A `;` also counts as needed where the line that `end` leaves would not be
 * printed the same again (see `isSpacedAsIgnored`), but not one that ends its
 * printed line (`endsLine`): the line rule ignores it there, and it is spaced
 * as ignored at once.
 */
function endsBeforeEmptyBlock(
  source: Source,
  offset: number,
  block: number,
  endsLine: boolean,
): boolean {
  const word = findLastWordBefore(source, offset)
  const [, to] = word
  if (!endsLine && !isSpacedAsIgnored(source, offset, block)) return false
  if ([...textRead(source, to, block)].some(isWhitespace))
    return !readsOnPastSpace(source, to - 1)
  if (nodesAt(source, to - 1).some(isStyleStatement)) return false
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
 * break: a `class` or `click` statement, a link style with an `interpolate`
 * name and no style, the header of a subgraph, the title of a flow or
 * connector, and in agentflow a data block (diagrams/flowchart.md, Diagram and
 * statements).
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
    (holder) =>
      holder.type === "FlowchartClassStatement" ||
      holder.type === "FlowchartClickCallbackStatement" ||
      holder.type === "FlowchartClickUrlStatement" ||
      holder.type === "AgentflowClassStatement" ||
      holder.type === "AgentflowClickCallbackStatement" ||
      holder.type === "AgentflowClickUrlStatement" ||
      (isStyleStatement(holder) && holder.styles.length === 0),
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
 * The text without the blanks at the ends of lines after a `;` that the line
 * rule ignores and that a title holds, or `undefined` where there are none. The
 * tree holds such a `;` in the title only where blanks follow it, and the
 * blanks are not printed, so the lines are decided as the next formatting reads
 * them (docs/flowchart.md, Statements one per line). A name of one word without
 * a title is left as written, since the blanks after it decide whether it is
 * the id of the subgraph (docs/flowchart.md, Subgraph header).
 */
export function trimLineEndsAfterTitleSemicolons(
  source: Source,
): string | undefined {
  // An agentflow name already leaves such a `;` out of its text.
  if (source.root.body.type !== "FlowchartDiagram") return undefined
  let text = ""
  let copied = 0
  for (const offset of [...source.ignoredSemicolons].toSorted(
    (a, b) => a - b,
  )) {
    if (findValueHolder(source, offset) === undefined) continue
    const [value, statement] = nodesAt(source, offset)
    const end = lineEndOf(source, offset)
    if (
      value.range[1] !== end ||
      (statement.type === "FlowchartSubgraphStatement" &&
        statement.title === null &&
        isOneWord(statement.name)) ||
      findSemicolonTail(source, value.range)?.semicolon !== offset
    )
      continue
    let start = end
    while (isSpaceOrTab(source.text[start - 1])) start--
    text += source.text.slice(copied, start)
    copied = end
  }
  return copied === 0 ? undefined : text + source.text.slice(copied)
}

/**
 * The statement whose printed value holds the `;` at `offset`. The values are
 * the leaves that the layouts print as written, so a data block counts on a
 * flow heading too, and the text of a description block, which the block holds
 * itself. A `;` of a subgraph or flow body is in no value. Whitespace after an
 * ignored `;` at the end of an agentflow name can put it in the name's range.
 * It is no part of the name's text, so it does not keep the statements
 * together (docs/agentflow.md, Kept lines).
 */
function findValueHolder(source: Source, offset: number): Node | undefined {
  const nodes = nodesAt(source, offset)
  const [value, parent] = nodes
  if (value?.type.endsWith("AccDescrBlockStatement") === true) return value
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
    findSemicolonTail(source, value.range, isWhitespace)?.semicolon === offset
  )
    return undefined
  return nodes.find((node) => node.type.endsWith("Statement"))
}

/** The lines of each graph that a `;` joins, found once per source. */
const semicolonLinesBySource = new WeakMap<Source, SemicolonLines>()

/** The lines of a graph that a `;` joins, and the `;` after words on them. */
interface SemicolonLines {
  readonly lines: ReadonlySet<number>
  readonly separators: readonly WordSeparator[]
}

/**
 * The lines of a flowchart or an agentflow diagram that a `;` joins whatever
 * the layouts of the statements decide (docs/flowchart.md, Semicolons;
 * docs/agentflow.md, Kept lines). The kept lines of the printers and where a
 * statement starts a line of its own (`statementBreaksOf`) both ask here.
 */
export function findLinesJoinedBySemicolons(source: Source): SemicolonLines {
  const cached = semicolonLinesBySource.get(source)
  if (cached !== undefined) return cached
  const { body }: Root = source.root
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram") {
    throw new Error("prettier-plugin-mmd: joined lines of a non-graph")
  }
  const ignored = findSemicolonsIgnoredBeforeMovedClosings(source)
  const separators = findSeparatorsAfterWords(
    source,
    body.body,
    body.type === "AgentflowDiagram"
      ? agentflowWordsReadWithLineBreaks
      : wordsReadWithLineBreaks,
  ).filter(
    ({ range, endsAtLineBreak }) => !(endsAtLineBreak && ignored.has(range[0])),
  )
  const found = {
    lines: new Set([
      ...findLinesWithOwnSemicolons(source),
      ...findLinesWithIgnoredSemicolonsInValues(source),
      ...separators.map(({ range }) => lineStartOf(source, range[0])),
      ...findLinesAfterEmptyStyle(source, body.body),
    ]),
    separators,
  }
  semicolonLinesBySource.set(source, found)
  return found
}

/**
 * The lines with an ignored `;` inside a value that would be read if the line
 * were split before the statement of that value: a string, a markdown string,
 * the text of an edge, or a title that goes on to the next line, or the text of
 * a description block holds the `;`, and the `style` or `classDef` that makes the rule ignore it stands in an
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
  readonly layout: (source: Source, statement: Statement) => AtomLayout
  readonly keptLines: (source: Source) => GraphKeptLines<Statement>
  /** `changesGraphSemicolons` on a line. */
  readonly changesSemicolons: (
    source: Source,
    line: number,
    edits: readonly TextEdit[],
  ) => boolean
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
  /**
   * The starts of the joined lines whose blocks that need their `:` before
   * layout stay as written (see `keepsBraces`).
   */
  readonly bracedLines: (source: Source) => ReadonlySet<number>
  /** Printing a block with a colon replaces its own layout. */
  readonly editsBefore: (source: Source, offset: number) => readonly TextEdit[]
  /**
   * The kept lines of the block printer, with the closings that start a new
   * line (see `protectJoinedLine`).
   */
  readonly blockKeptLines: (source: Source) => GraphKeptLines<Statement>
  /**
   * The joined lines whose spacing changes which `;` are members, keeping the
   * members of the diagram as they are together with the changes of other
   * lines.
   */
  readonly memberSpacing: (source: Source) => ReadonlyMap<number, MemberSpacing>
  /**
   * What the breaks of the printed text add to the members, whatever else
   * changes.
   */
  readonly addedMembers: (source: Source) => MemberEffect
  /** Where the printed text makes the breaks that add `addedMembers`. */
  readonly addedBreaks: (source: Source) => readonly number[]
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
  /** The lines whose blocks stay as written (see `keepsBraces`). */
  readonly braced: ReadonlySet<number>
  /** The closings that start a new line. */
  readonly splitClosings: readonly number[]
  /** See `KeptLines.protectedGaps`. */
  readonly protectedGaps: ReadonlySet<number>
  /** The lines whose statements stay together for their `;`. */
  readonly together: ReadonlySet<number>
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
    read?: ReadonlySet<number>,
  ) => AtomLayout,
  editsOnSplitLine: GraphLayouts<Statement>["editsOnSplitLine"],
): GraphLayouts<Statement> {
  const bySource = new WeakMap<Source, JoinedGraphLines>()

  /** Share the protected spacing between description blocks and layout. */
  function joinedLines(source: Source): JoinedGraphLines {
    const cached = bySource.get(source)
    if (cached !== undefined) return cached
    // Where every closing that can move does, the copy that judged it has the
    // layouts of the source (see `judgedCopyOf`).
    if (!isJudgedCopy(source)) {
      const judged = joinedLines(judgedCopyOf(source))
      const moved = new Set(judged.splitClosings)
      if (keptLinesOf(source).splitClosings.every((at) => moved.has(at))) {
        bySource.set(source, judged)
        return judged
      }
    }
    const written = keptLinesOf(source)
    // A line that only the completion keeps is printed as written too.
    const kept = {
      ...written,
      verbatim: completeKeptLines(source, written).verbatim,
    }
    const { joined, statements } = kept
    const edits = new Map<number, readonly TextEdit[]>()
    const layouts = new Map<GraphStatement, AtomLayout>()
    const lines = new Map<number, GraphStatement[]>()
    const collected: Statement[] = []

    /**
     * A container contributes its header. A multiline statement can end
     * on a joined line even when it starts on a line of its own.
     */
    function collect(items: readonly Statement[]): void {
      for (const item of items) {
        const first = lineStartOf(source, item.range[0])
        if (joined.has(first) || item.range[1] > lineEndOf(source, first)) {
          const layout = layoutOf(source, item)
          layouts.set(item, layout)
          collected.push(item)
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
        if (item.body !== undefined) collect(item.body)
      }
    }

    if (joined.size > 0) collect(statements)
    // A closing that can start a new line is judged with its line, also
    // where nothing else stands on it.
    const closing = new Set<number>()
    for (const offset of kept.splitClosings) {
      const line = lineStartOf(source, offset)
      closing.add(line)
      if (!lines.has(line)) lines.set(line, [])
    }
    // So is a line that goes on after what is printed as written.
    const goingOn = new Set<number>()
    // A break there can also lose a `;` that ends a statement of that part.
    const separated = new Set<number>()
    for (const end of kept.writtenEnds) {
      const line = lineStartOf(source, end)
      if (joined.has(line)) continue
      goingOn.add(line)
      if (
        changesGraphSemicolons(
          source,
          line,
          [{ range: [end, end], replacement: "\n" }],
          kept,
        ) &&
        !losesOnlyClosingSeparators(source, line, end)
      )
        separated.add(line)
      if (!lines.has(line)) lines.set(line, [])
    }
    const spacing = new Map<number, MemberSpacing>()
    const protectedGaps = new Set<number>()
    const read = new Set<number>()
    const staying = new Set<number>()
    const together = new Set<number>()
    const decisions = decideByMembers([...lines.keys()], (line, others) => {
      const members = lines.get(line)!

      /** The decision of the line with the kept lines `lineKept`. */
      function decide(lineKept: GraphKeptLines<GraphStatement>): LineDecision {
        return protectJoinedLine(
          source,
          line,
          members,
          layouts,
          lineKept,
          others,
          editsOnSplitLine,
        )
      }

      /** The kept lines without the closings of the line. */
      function unsplit(): GraphKeptLines<GraphStatement> {
        const splitClosings = kept.splitClosings.filter(
          (offset) => lineStartOf(source, offset) !== line,
        )
        return { ...kept, splitClosings }
      }

      /** Keeps the statements of the line together. */
      function keepTogether(): LineDecision {
        staying.add(line)
        together.add(line)
        return decide({ ...unsplit(), joined: new Set(joined).add(line) })
      }

      staying.delete(line)
      together.delete(line)
      if (separated.has(line)) return keepTogether()
      const decision = decide(kept)
      const canStay = closing.has(line) || goingOn.has(line)
      if (
        !canStay ||
        (!decision.movesChangeMembers &&
          !breaksChangeGraphSemicolons(
            source,
            line,
            members,
            layouts,
            decision.protectedGaps,
            kept,
            editsOnSplitLine,
          ))
      )
        return decision
      // The closings of the line stay on it, and the rest is decided again.
      staying.add(line)
      const rest = decide(unsplit())
      if (!rest.movesChangeMembers || !goingOn.has(line))
        return { ...rest, blocked: decision.movesChangeMembers }
      // A `;` after what is printed as written would still be left out.
      return { ...keepTogether(), blocked: true }
    })
    const splitClosings = kept.splitClosings.filter(
      (offset) => !staying.has(lineStartOf(source, offset)),
    )
    const braced = new Set<number>()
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
      const { styles, gaps, closings, colons, leavesBlock } = findEditsOnLine(
        source,
        line,
        members,
        layouts,
        { ...kept, splitClosings },
        editsOnSplitLine,
      )
      if (leavesBlock) braced.add(line)
      // The layouts give no edit at a protected gap; a closing still does.
      const spaced = [
        ...gaps,
        ...closings.filter(
          (edit) => !decision.protectedGaps.has(edit.range[1]),
        ),
      ]
      const { effect } = decision
      if (effect.lost.length > 0 || effect.gained.length > 0) {
        spacing.set(line, {
          effect,
          edits: [...styles, ...spaced, ...colons].toSorted(compareEdits),
        })
      }
      for (const offset of findSemicolonsReadAfterEdits(source, line, [
        ...styles,
        ...spaced,
        ...colons,
      ])) {
        read.add(offset)
      }
    }
    // The styles are decided first, from the `;` as written. A statement is
    // then laid out again where the printed line reads a `;` of it that the
    // line rule ignored as written, as when a style of the line is spaced
    // (docs/agentflow.md, Names and headings).
    for (const item of collected) {
      const [from, to] = item.range
      if (![...read].some((offset) => from <= offset && offset < to)) continue
      const layout = layoutOf(source, item, read)
      layouts.set(item, protect(source, layout, protectedGaps))
    }
    const result = {
      layouts,
      edits,
      braced,
      splitClosings,
      protectedGaps,
      together,
      spacing,
    }
    bySource.set(source, result)
    return result
  }

  /** The kept lines of the block printer. */
  function blockKeptLines(source: Source): GraphKeptLines<Statement> {
    const { splitClosings, protectedGaps, together } = joinedLines(source)
    const kept = keptLinesOf(source)
    // A `;` after a closing is kept, and no statement starts a line, where the
    // statements stay together.
    const joined = new Set([...kept.joined, ...together])
    return { ...kept, joined, splitClosings, protectedGaps }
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
    function collect(items: readonly Statement[]): void {
      for (const item of items) {
        if (from <= item.range[0] && item.range[1] <= to) {
          members.push(item)
          layouts.set(item, layoutOf(source, item))
        } else if (item.body !== undefined) collect(item.body)
      }
    }

    collect(kept.statements)
    const { styles, gaps, colons } = findEditsOnLine(
      source,
      lineStartOf(source, from),
      members,
      layouts,
      kept,
      editsOnSplitLine,
    )
    return editsChangeIgnoredSemicolons(source, from, [
      ...styles,
      ...gaps,
      ...colons,
    ])
  }

  return {
    layout: (source, statement) =>
      joinedLines(source).layouts.get(statement) ?? layoutOf(source, statement),
    keptLines(source) {
      const kept = keptLinesOf(source)
      return { ...kept, ...completeKeptLines(source, kept) }
    },
    blockKeptLines,
    editsOnSplitLine,
    bracedLines: (source) => joinedLines(source).braced,
    changesSemicolons: (source, line, edits) =>
      changesGraphSemicolons(source, line, edits, keptLinesOf(source)),
    spacingChangesIgnored,
    memberSpacing: (source) => joinedLines(source).spacing,
    addedMembers: (source) => keptLinesOf(source).unwrittenMembers,
    addedBreaks: (source) => keptLinesOf(source).unwrittenBreaks,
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
  /**
   * The spaces before the closings that stay on the line. No layout holds
   * them; the block printer writes them (see `KeptLines.protectedGaps`).
   */
  readonly closings: TextEdit[]
  /** Those of the description blocks that take the colon form. */
  readonly colons: TextEdit[]
  /** The last of these blocks, whose text reads to the end of the line. */
  readonly block: GraphStatement | undefined
  /** Whether a block of the line stays as written for the reading of its `;`. */
  readonly leavesBlock: boolean
}

/**
 * Whether the blocks that start on a joined line and need their `:` before
 * layout stay as written: together, their rewrites would change how the `;` of
 * the line are read. The layouts space the line. A line that they move a
 * closing from is not left so, as that break would leave the blocks for the
 * next formatting to rewrite (docs/flowchart.md, Statements one per line).
 */
function keepsBraces(
  source: Source,
  line: number,
  statements: readonly GraphStatement[],
  kept: GraphKeptLines<GraphStatement>,
  editsOnSplitLine: GraphLayouts<GraphStatement>["editsOnSplitLine"],
): boolean {
  if (
    !kept.joined.has(line) ||
    kept.splitClosings.some((start) => lineStartOf(source, start) === line)
  )
    return false
  const changes: DescriptionLine = {
    spacing: [],
    rewrites: [],
    start: line,
    decided: line,
  }
  for (const statement of statements) {
    if (lineStartOf(source, statement.range[0]) !== line) continue
    const form = descriptionFormOf(source, statement, changes.start, kept)
    if (form === undefined) continue
    addBlockRewrite(source, line, changes, statement, form, editsOnSplitLine)
  }
  const end = lineEndOf(source, line)
  decideSemicolons(source, changes, end, end, editsOnSplitLine)
  const { rewrites, semicolon } = changes
  const broken = rewrites.some(({ replacement }) => replacement === "\n")
  if (
    (semicolon !== undefined || broken) &&
    changesGraphSemicolons(source, line, rewrites, kept)
  )
    return true
  // A break can let mermaid.js read the `;` after a later block, which would
  // then be a part of the text that the block takes after its `:`.
  return (
    broken &&
    semicolon?.mustStayIgnored === true &&
    editsChangeSemicolons(
      source,
      line,
      rewrites,
      (offset) => offset === semicolon.offset,
      () => false,
    )
  )
}

/** The changes that the layouts make on the line from `line`. */
function findEditsOnLine(
  source: Source,
  line: number,
  statements: readonly GraphStatement[],
  layouts: ReadonlyMap<GraphStatement, AtomLayout>,
  kept: GraphKeptLines<GraphStatement>,
  editsOnSplitLine: GraphLayouts<GraphStatement>["editsOnSplitLine"],
): EditsOnLine {
  const styles: TextEdit[] = []
  const gaps: TextEdit[] = []
  const end = lineEndOf(source, line)
  // The gaps are judged on the line as it is printed: a block that takes the
  // colon form is written so, in place of its own layout.
  const colons: TextEdit[] = []
  let printedStart = line
  let block: GraphStatement | undefined
  let leavesBlock = false
  const braced = keepsBraces(source, line, statements, kept, editsOnSplitLine)
  for (const statement of statements) {
    const form = descriptionFormOf(source, statement, printedStart, kept)
    // A block that stays as written is spaced around, as other statements are.
    const staysAsWritten = braced && form?.print === "rewrite"
    leavesBlock ||= staysAsWritten
    if (form !== undefined && !staysAsWritten) {
      appendItems(colons, form.edits)
      printedStart = form.split ?? printedStart
      block = form.print === "defer" ? undefined : statement
      continue
    }
    const layout = layouts.get(statement)!
    const { atoms } = layout
    // A gap can also be inside an atom, as between two call arguments. Only the
    // atoms that reach the line can hold one of its gaps, so a statement of
    // many lines is not walked whole for each of them.
    for (
      let index = findFirstIndex(atoms, (atom) => atom.end >= line);
      index < atoms.length && atoms[index].start <= end;
      index++
    ) {
      for (const edit of atoms[index].edits ?? []) {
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
  const closings: TextEdit[] = []
  const { unspacedClosings, splitClosings } = kept
  for (
    let index = findFirstIndex(unspacedClosings, (start) => start > line);
    unspacedClosings[index] < end;
    index++
  ) {
    const closing = unspacedClosings[index]
    const split = findFirstIndex(splitClosings, (start) => start >= closing)
    if (splitClosings[split] !== closing) {
      closings.push({ range: [closing, closing], replacement: " " })
    }
  }
  return { styles, gaps, closings, colons, block, leavesBlock }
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
 * description blocks, which give no unit, and the offset where it ends; null
 * where nothing stands before the `;`. A block can start on an earlier line.
 * Only a line break outside the blocks separates statements
 * (diagrams/flowchart.md, Empty description blocks before a separator).
 */
function findUnitBefore(
  source: Source,
  offset: number,
): { readonly node: Node | undefined; readonly end: number } | null {
  let before = offset
  for (;;) {
    const start = lineStartOf(source, before)
    const end = findWordEnd(source, [start, before])
    if (end === start) return null
    const [node] = nodesAt(source, end - 1)
    if (!isDescriptionBlockNode(node) || node.value !== null)
      return { node, end }
    before = node.range[0]
  }
}

/**
 * Whether the `;` at `offset`, which the line rule ignores, is an empty
 * statement of a subgraph, a flow, or a `global` once it is read, which gives
 * it the member `;`. `breaks` are the offsets at which the line is split: a
 * line break takes the place of a `;` that follows what is printed as written
 * or a closing that goes to a line of its own.
 */
export function readsAsEmptyStatement(
  source: Source,
  offset: number,
  breaks: readonly number[],
): boolean {
  const [container] = nodesAt(source, offset)
  if (
    container?.type !== "FlowchartSubgraphStatement" &&
    container?.type !== "AgentflowFlowStatement" &&
    container?.type !== "AgentflowGlobalStatement"
  )
    return false
  const before = findUnitBefore(source, offset)
  if (before === null) return true
  if (breaks.includes(before.end)) return false
  // A separator belongs to the container. After the header, a `;` ends it.
  if (before.node === container)
    return findTokenStartingAt(source, before.end - 1)?.value === ";"
  // Neither a block nor the `end` of a subgraph or a flow takes a separator.
  if (
    before.node?.type === "FlowchartSubgraphStatement" ||
    before.node?.type === "AgentflowFlowStatement" ||
    before.node?.type === "AgentflowGlobalStatement"
  )
    return !breaks.includes(findGraphEndKeyword(source, before.node).range[0])
  // A block with a value on a line that a break starts is printed without the
  // `;`.
  const { node } = before
  return (
    isDescriptionBlockNode(node) &&
    !breaks.some((start) => start <= node.range[0])
  )
}

/**
 * What the line that starts at `line` adds to or takes from the members once
 * `edits` apply to it, the closings that `kept` splits off it start lines of
 * their own, and the line ends after what is printed as written, each of which
 * the line rule reads apart. A `;` that the line rule then ignores on a line of
 * its own stays a member.
 */
export function findMemberEffect(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
  kept: GraphKeptLines<GraphStatement> | undefined,
): MemberEffect {
  const end = lineEndOf(source, line)

  /** Whether `offset` is inside the line, past its start. */
  function isWithinLine(offset: number): boolean {
    return offset > line && offset < end
  }

  const closings = (kept?.splitClosings ?? []).filter(isWithinLine)
  // What is printed as written can end before its line does. A line break
  // there, or a `;` left out after it, ends the line for the line rule too.
  const written = kept?.writtenRanges ?? []
  const writtenEnds = kept?.joined.has(line)
    ? []
    : (kept?.writtenEnds ?? []).filter(isWithinLine)
  const starts = [...closings, ...writtenEnds].sort((a, b) => a - b)
  // Where only the closings cut the line, the rest of it can be printed one
  // statement to a line. The pieces that `edits` cut are read as joined lines.
  const splits = edits.some(({ replacement }) => replacement.includes("\n"))
  const onlyClosingsCut = starts.length > 0 && !splits
  // A `;` that a line break replaces is not printed. Where the split stage
  // rewrites the text, the `;` stays and is read anew.
  const breaks = splits ? [] : starts
  const ignored = findSemicolonsIgnoredAfterEdits(source, line, [])
  const printed = new Set(
    findSemicolonsIgnoredAfterEdits(source, line, edits, starts),
  )
  return {
    lost: [...printed].filter((offset) => {
      const type = nodesAt(source, offset).at(0)?.type
      return (
        !ignored.includes(offset) &&
        (type === "FlowchartEmptyStatement" ||
          type === "AgentflowEmptyStatement") &&
        (!onlyClosingsCut ||
          written.some(([from, to]) => from <= offset && offset < to) ||
          isKeptTogetherAfterBreaks(source, offset, starts, kept!.joined))
      )
    }),
    gained: ignored.filter(
      (offset) =>
        !printed.has(offset) &&
        !edits.some(({ range }) => range[0] <= offset && offset < range[1]) &&
        readsAsEmptyStatement(source, offset, breaks),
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
  /**
   * Whether the closings of the line, on lines of their own, change the
   * members with and without the spacing.
   */
  readonly movesChangeMembers: boolean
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
  editsOnSplitLine: GraphLayouts<GraphStatement>["editsOnSplitLine"],
): LineDecision {
  const {
    styles,
    gaps: statementGaps,
    closings,
    colons,
    block,
    leavesBlock,
  } = findEditsOnLine(source, line, statements, layouts, kept, editsOnSplitLine)
  // The space before a closing is judged with the other gaps.
  const gaps = [...statementGaps, ...closings]
  const accessibility = statements.find(isAccessibilityLineStatement)
  // A block printed with a colon replaces its own layout. Its other
  // statements contribute their ordinary spacing to the same comparison.
  const spacing = [...styles, ...gaps]
  const holdsBlock = statements.some((item) =>
    item.type.endsWith("AccDescrBlockStatement"),
  )
  let blocked = false
  const lineEnd = lineEndOf(source, line)
  // The closings that start lines of their own, which the line rule reads apart.
  const starts = kept.splitClosings.filter(
    (start) => start > line && start < lineEnd,
  )

  /** Would the members be other than written with these changes? */
  function changesMembers(edits: readonly TextEdit[]): boolean {
    // A line that is printed as written changes nothing.
    if (kept.verbatim.has(line)) return false
    const changed = changesMemberLists(
      source,
      [...others, findMemberEffect(source, line, [...edits, ...colons], kept)],
      kept.unwrittenMembers,
    )
    blocked ||= changed
    return changed
  }

  /** Would the members change with the blocks in their written form? */
  function changesAsBlock(edits: readonly TextEdit[]): boolean {
    return changesMemberLists(
      source,
      [...others, findMemberEffect(source, line, edits, kept)],
      kept.unwrittenMembers,
    )
  }

  /** The decision that keeps the gaps at `protectedGaps` as written. */
  function decide(protectedGaps: ReadonlySet<number>): LineDecision {
    const left = spacing.filter((edit) => !protectedGaps.has(edit.range[1]))
    let movesChangeMembers = false
    if (changesMembers(left)) {
      // Keeping some gaps was not enough.
      const all = new Set(spacing.map((edit) => edit.range[1]))
      if (all.size > protectedGaps.size) return decide(all)
      // Nor is keeping them all. A description block stays as it is written
      // here; the split stage judges its other forms.
      movesChangeMembers = [[], spacing].every((edits) => changesAsBlock(edits))
    }
    return {
      movesChangeMembers,
      protectedGaps,
      edits: holdsBlock ? left : undefined,
      effect: kept.verbatim.has(line)
        ? { lost: [], gained: [] }
        : findMemberEffect(source, line, [...left, ...colons], kept),
      blocked,
    }
  }

  if (spacing.length === 0) return decide(new Set())

  /**
   * A `;` that ends a subgraph header with blanks after its empty blocks
   * decides the id of the subgraph: the blanks before it stay in the name and
   * those after it leave it, and some version reads another id either way
   * (docs/flowchart.md, Subgraph header).
   */
  function affectsSubgraphName(offset: number): boolean {
    const [node] = nodesAt(source, offset)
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
      affectsSubgraphName(offset)
    )
  }

  /**
   * A word can take the line break, and a comment the whitespace that an
   * agentflow name needs. A line break before a closing has to end the
   * statement in the place of the `;`.
   */
  function needsTerminator(offset: number): boolean {
    return (
      kept.afterWords.has(offset) ||
      keepsNameTerminator(source, offset) ||
      decidesOpeningBlockForm(source, offset) ||
      (starts.some((start) => start > offset) &&
        !isStartReadAfter(source, offset, starts))
    )
  }

  /**
   * Would the proposed spacing change the reading of the line? Beside a block
   * that stays as written, the line rule also has to ignore the same `;`, since
   * the next formatting decides the block on the spaced line.
   */
  function changes(edits: readonly TextEdit[]): boolean {
    return (
      (leavesBlock && editsChangeIgnoredSemicolons(source, line, edits)) ||
      editsChangeSemicolons(
        source,
        line,
        [...edits, ...colons],
        readsAsContent,
        needsTerminator,
        starts,
      ) ||
      changesMembers(edits)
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
  for (const { statement, blocks } of findEmptyStyleChains(source, statements))
    appendItems(lines, [
      lineStartOf(source, statement.range[0]),
      ...blocks.map((block) => lineStartOf(source, block.range[1] - 1)),
    ])
  return lines
}

/**
 * The statements that end with a style that is all whitespace and are followed
 * by empty description blocks, each with those blocks.
 */
function findEmptyStyleChains(
  source: Source,
  statements: readonly GraphStatement[],
): { statement: StyleStatement; blocks: GraphStatement[] }[] {
  const chains: { statement: StyleStatement; blocks: GraphStatement[] }[] = []
  for (const [index, statement] of statements.entries()) {
    if (holdsStatements(statement)) {
      appendItems(chains, findEmptyStyleChains(source, statement.body))
      continue
    }
    if (!isStyleStatement(statement) || statement.styles.at(-1) !== null) {
      continue
    }
    const blocks: GraphStatement[] = []
    let previousLine = lineStartOf(source, statement.range[0])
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
      blocks.push(next)
    }
    if (blocks.length > 0) chains.push({ statement, blocks })
  }
  return chains
}

/**
 * The text without the `;` and blanks that end a line after the empty
 * description blocks of a statement whose styles are not all whitespace, or
 * `undefined` where there are none: mermaid.js draws the same without them
 * (docs/flowchart.md, Statements one per line). Of the `;` that the line rule
 * does not ignore, the first ends the statement, and each other is a statement
 * of its own, which the Db of a subgraph lists: those are left after a line
 * break. Where no style has a text, the `;` stays, since the last unit of the
 * statement needs it. The line keeps a `;` that the line rule ignores where an
 * earlier `;` would be ignored in its place.
 */
export function trimSemicolonsAfterEmptyStyles(
  source: Source,
): string | undefined {
  const { body } = source.root
  if (
    !source.text.includes(";") ||
    (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
  )
    return undefined
  let text = ""
  let copied = 0
  for (const { statement, blocks } of findEmptyStyleChains(source, body.body)) {
    if (statement.styles.every((style) => style === null)) continue
    const start = blocks[blocks.length - 1].range[1]
    let end = start
    let semicolons = 0
    let read = 0
    let ignored = false
    while (
      isSpaceOrTab(source.text[end]) ||
      source.text[end] === ";" ||
      source.text[end] === "\r"
    ) {
      if (source.text[end] === ";") {
        semicolons++
        if (source.ignoredSemicolons.has(end)) ignored = true
        else read++
      }
      end++
    }
    if (
      semicolons === 0 ||
      (end < source.text.length && source.text[end] !== "\n") ||
      (ignored &&
        source.text.slice(lineStartOf(source, start), start).includes(";"))
    )
      continue
    text += source.text.slice(copied, start)
    if (read > 1) text += `\n${";".repeat(read - 1)}`
    copied = source.text[end - 1] === "\r" ? end - 1 : end
  }
  return copied === 0 ? undefined : text + source.text.slice(copied)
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
  const excluded: Range[] = [
    ...collectDirectionStatementRanges(statements),
    ...source.trivia
      .filter((item) => !makesDirectionLine(source, item))
      .map((item) => item.range),
  ].sort((a, b) => a[0] - b[0])
  const lines = new Set<number>()
  let nextExcluded = 0
  let excludedEnd = -Infinity
  // Keyword hits and excluded ranges advance together, visiting each range
  // once instead of testing all direction statements for every keyword.
  for (const { start, valueStart } of findDirectionTexts(source)) {
    while (
      nextExcluded < excluded.length &&
      excluded[nextExcluded][0] <= start
    ) {
      excludedEnd = Math.max(excludedEnd, excluded[nextExcluded][1])
      nextExcluded++
    }
    if (start >= excludedEnd) {
      lines.add(lineStartOf(source, start))
      lines.add(lineStartOf(source, valueStart))
    }
  }
  return lines
}

/**
 * The lines of `lines` that an `accTitle:` or `accDescr:` statement starts and
 * ends on. Such a line keeps its indentation alone, and the gaps beside its `:`
 * are formatted (docs/flowchart.md, Indentation).
 */
export function findDirectionTitleLines(
  source: Source,
  lines: ReadonlySet<number>,
): ReadonlySet<number> {
  const titles = new Set<number>()
  for (const statement of findNodes(
    source.root.body,
    isAccessibilityLineStatement,
  )) {
    const [start, end] = statement.range
    if (lines.has(start) && end <= lineEndOf(source, start)) titles.add(start)
  }
  return titles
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

/** What the printer does with a line of a closing and a direction statement. */
export interface ClosingsBeforeDirectionStatements {
  /** `KeptLines.releases` for the lines that are split. */
  readonly releases: (position: number) => boolean
  /** The lines that stay as written, with their indentation. */
  readonly writtenLines: readonly number[]
}

/**
 * Where a direction statement starts on the line of the closing word of a
 * subgraph, a flow, or a global. mermaid.js reads an indented line of the two
 * as one direction statement, which leaves the block open, so the part of the
 * line up to the direction statement is released: a `;` on that line does not
 * keep the two together. After a U+2028 or a U+2029 that stands between other
 * text of the line and the closing word, mermaid.js starts a line there, which
 * is not indented. A `%%` direction statement would be a comment on a line of
 * its own. A direction text before the direction statement, which a description
 * block holds, is read as a direction statement once indented. Where the line
 * rule ignores a `;` of the line, before or after the direction statement, a
 * split can make the rule ignore another one or format the parts otherwise the
 * second time. Such a line is written as the source has it (docs/flowchart.md,
 * Statements one per line).
 */
export function findClosingsBeforeDirectionStatements(
  source: Source,
  statements: readonly GraphStatement[],
): ClosingsBeforeDirectionStatements {
  const released: Range[] = []
  const writtenLines: number[] = []
  collectClosingsBeforeDirectionStatements(
    source,
    statements,
    released,
    writtenLines,
  )
  return {
    releases: (position) => findCoveringRange(released, position) !== undefined,
    writtenLines,
  }
}

/** The lists of `findClosingsBeforeDirectionStatements`, at every depth. */
function collectClosingsBeforeDirectionStatements(
  source: Source,
  statements: readonly GraphStatement[],
  released: Range[],
  writtenLines: number[],
): void {
  let closingEnd: number | undefined
  for (const statement of statements) {
    if (holdsStatements(statement)) {
      collectClosingsBeforeDirectionStatements(
        source,
        statement.body,
        released,
        writtenLines,
      )
      closingEnd = statement.range[1]
    } else if (
      closingEnd !== undefined &&
      (statement.type === "FlowchartDirectionStatement" ||
        statement.type === "AgentflowDirectionStatement")
    ) {
      if (textRead(source, closingEnd, statement.range[0]).includes("\n")) {
        // No later statement stands on the line of this closing either.
        closingEnd = undefined
        continue
      }
      const start = lineStartOf(source, closingEnd - 1)
      if (
        // One with no text of the line before it, directives aside, is left
        // out with the indentation.
        includesLineSeparator(
          textRead(source, start, closingEnd).trimStart(),
        ) ||
        (statement.type === "FlowchartDirectionStatement" &&
          startsWithPercents(source, statement))
      )
        continue
      const before = textRead(source, start, statement.range[0])
      if (
        hasDirectionTextBefore(before, before.length) ||
        holdsIgnoredSemicolon(
          source,
          start,
          lineEndOf(source, statement.range[0], true),
        )
      )
        writtenLines.push(start)
      else released.push([start, statement.range[0]])
    }
  }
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
  return hasDirectionTextBefore(text, end)
}

/** Whether a direction text starts before `end`. */
function hasDirectionTextBefore(text: string, end: number): boolean {
  let start = text.indexOf(DIRECTION)
  while (start !== -1 && start < end) {
    if (findDirectionValueStart(text, start + DIRECTION.length) !== -1)
      return true
    start = text.indexOf(DIRECTION, start + 1)
  }
  return false
}
