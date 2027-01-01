import type {
  ClassDirectionStatement,
  ClassStatement,
  Directive,
  ErDirectionStatement,
  FlowchartDirectionStatement,
  ErStatement,
  Node,
  Range,
  RequirementDirectionStatement,
  RequirementStatement,
  Root,
  Token,
  StateDiagram,
  StateDirectionStatement,
  StateStatement,
  VennDiagram,
} from "@mmd-toolkit/ast"
import { parse } from "@mmd-toolkit/parser"
import {
  agentflowWordsReadWithLineBreaks,
  findAgentflowKeptLines,
} from "./agentflow-kept-lines.ts"
import { agentflowLayouts } from "./agentflow.ts"
import {
  agentflowStatements,
  endsWithSpaceTakingKeyword,
  keepsNameTerminator,
} from "./agentflow-layout.ts"
import { keepsLineBreakBefore, type AtomLayout } from "./atoms.ts"
import { findBlockKeptLines } from "./block-kept-lines.ts"
import { findContentStart, holdsVerbatimLine } from "./blocks.ts"
import { c4StatementLines } from "./c4-kept-lines.ts"
import { classStatementLines } from "./class-kept-lines.ts"
import { findMemberBraces, findNamespaceOpening } from "./class-layout.ts"
import { followingOf, forEachNode } from "./accessibility-form.ts"
import { findStatementAfter } from "./accessibility-lines.ts"
import {
  appendItems,
  findNodes,
  minOf,
  maxOf,
  readOnceEach,
} from "./collections.ts"
import type { DiagramStatements } from "./data-blocks.ts"
import {
  findMovedClosing,
  readPrintedRunAfter,
  statementStretchesOf,
} from "./data-blocks.ts"
import {
  erStatementLines,
  isErLineKept,
  findErTildeBreaks,
  separatorEndsTildeWord,
  withoutTildeWords,
} from "./er-kept-lines.ts"
import { isInQuotedDirectionName, layoutErStatement } from "./er-layout.ts"
import { directionsKeptAsTD, directionsTaken } from "./flowchart-clusters.ts"
import {
  canMoveHeaderBlocks,
  findBlockRun,
  findFlowchartKeptLines,
  isLeftByMovedBlocks,
  wordsReadWithLineBreaks as flowchartWordsReadWithLineBreaks,
} from "./flowchart-kept-lines.ts"
import { flowchartLayouts } from "./flowchart.ts"
import {
  findDirectionTextBreaks,
  findBlockRunsBeforeSemicolon,
  findLinesAfterEmptyStyle,
  findDirectionTextLines,
  findStyleLinesWithLineSeparators,
  findLinesWithIgnoredSemicolonsInValues,
  holdsStatements as holdsGraphStatements,
  findLinesJoinedBySemicolons,
  followsWord,
  findSeparatorsAfterWords,
  isFlowchartStyleStatement,
  isStyleStatement,
} from "./graph-kept-lines.ts"
import { agentflowStyleListUse, flowchartStyleListUse } from "./graph-layout.ts"
import {
  includesLineSeparator,
  isDroppedBeforeComment,
  isDroppedBeforeDirectives,
  printsBarePercentsBetween,
} from "./gap.ts"
import type { TextEdit } from "./layout.ts"
import {
  childrenOf,
  expectToken,
  toAsciiLowerCase,
  spansLinesThatCannotJoin,
  walk,
} from "./layout.ts"
import {
  findQuadrantKeptLines,
  leavesSemicolonLine,
} from "./quadrant-kept-lines.ts"
import {
  findRequirementKeptLines,
  isRequirementLineKept,
} from "./requirement-kept-lines.ts"
import { layoutRequirementStatement } from "./requirement-layout.ts"
import { findSequenceKeptLines } from "./sequence-kept-lines.ts"
import { findStateKeptLines } from "./state-kept-lines.ts"
import { layoutParticipantAt } from "./sequence.ts"
import {
  classifySequenceStatement,
  sequenceStatements,
} from "./sequence-statements.ts"
import { findRespellings } from "./spelling.ts"
import { findStateVerbatimLines } from "./state-kept-lines.ts"
import {
  findStatePrintedEnd,
  isStateNameStatement,
  layoutStateStatement,
} from "./state-layout.ts"
import {
  findCommentEndingAt,
  findDirectiveEndingAt,
  findDirectiveStartingAt,
  findDirectiveRunStart,
  isHeldByComment,
  findDirectiveRangeStartingAt,
  findFirstIndex,
  findTextEndBefore,
  findTriviaAt,
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokenEndingBefore,
  findTokenStartingAt,
  diagramBodiesWithSeparatingSemicolons,
  findClosedDirectiveRangeStartingAt,
  findDirectiveRangeEndingAt,
  findDirectiveRangesBetween,
  findTokensBetween,
  findTriviaBetween,
  findClosedDirectiveRangeEndingAt,
  indexOutsideDirectives,
  isAtLineEnd,
  isClosedDirective,
  isCssWhitespace,
  isSeparatorGapReadAsSpaces,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  isWordCharacter,
  previousRead,
  skipBlanks,
  skipRemoved,
  startsMark,
  textRead,
  findCoveringRange,
  type JoiningRegion,
  type Source,
} from "./source.ts"
import { styleListEdits } from "./statement-rules.ts"
import { collapseRuns, isTextLine } from "./text-runs.ts"
import { findUsecaseKeptLines } from "./usecase-kept-lines.ts"
import { findVennKeptLines } from "./venn-kept-lines.ts"
import { findXychartKeptLines } from "./xychart-kept-lines.ts"
import { xychartBlockStatements } from "./xychart-layout.ts"
import { treeviewBoxCharacters } from "./treeview-characters.ts"

/**
 * The lines of a diagram whose statements are not split into lines of
 * their own (docs/flowchart.md, Statements one per line), by line start
 * offset. Each diagram printer finds its own.
 */
export interface KeptLines {
  /**
   * Lines whose statements stay together, with the `;` that they hold, but are
   * formatted otherwise (see `findLinesWithOwnSemicolons`). In a diagram where
   * no `;` separates statements, such as a mindmap or a kanban board, a line
   * holds one statement, and its `;` are characters of its text or ones that
   * the line rule ignores.
   */
  readonly joined: ReadonlySet<number>
  /**
   * Lines printed as written, from their first statement, or the directives
   * that start it, to their end.
   */
  readonly verbatim: ReadonlySet<number>
  /**
   * The lines whose first stretch stands at an indentation of its own: where a
   * stretch of a kept line starts such a line, `printBlock` places it at the
   * indentation that `BlockRules.keptIndentationOf` gives, or at the
   * whitespace written before it where the hook gives none, and not at the
   * indentation of the block. A line of this set that is not kept changes
   * nothing. What each printer puts in it:
   *
   * - no line: block, C4, class, Gantt, journey, quadrant, sankey, sequence,
   *   timeline, use case, XY chart, and the hidden forms.
   * - the lines of the direction text: flowchart and agentflow.
   * - the lines of accessibility statements: ER and requirement.
   * - the lines that start with a U+2028 or U+2029 in their whitespace:
   *   state.
   * - the `joined` and `verbatim` lines: Ishikawa and Venn; and kanban, with
   *   the lines of the nodes that start with a directive.
   * - the lines of the nodes that start with a directive: mindmap.
   * - the line of every statement: treemap and treeview.
   */
  readonly ownIndentation: ReadonlySet<number>
  /**
   * Lines that a comment region joins to nothing, and that the printer ends at
   * the U+2028 or U+2029 before the region: they are no joined lines, and are
   * not printed as written for that reason (see `withJoinedLines`). Absent for
   * a diagram that has none.
   */
  readonly unjoined?: ReadonlySet<number>
  /**
   * Of a graph, the lines whose statements stay together for its empty
   * description blocks, also the ones that are joined for another reason (see
   * `joinBlocksBeforeMemberSemicolons`).
   */
  readonly blockLines?: ReadonlySet<number>
  /**
   * The starts of graph closings printed on lines of their own, in source
   * order. Gaps and descriptions need these before the block prints.
   */
  readonly splitClosings?: readonly number[]
  /**
   * Where the gaps of graph lines that are printed as written end, so that
   * the line is read the same. A closing at one of them gets no space before
   * it.
   */
  readonly protectedGaps?: ReadonlySet<number>
  /**
   * The starts of closings that go on lines of their own because the closing
   * right before them moves to one (see `findErKeptLines`). Absent for a
   * diagram that decides every closing from its source line.
   */
  readonly closingsAfterMoved?: ReadonlySet<number>
  /**
   * Whether nothing keeps the printed line of `position`, although its line of
   * the source is joined or verbatim, in a diagram type whose printer splits
   * such a line (see `findMindmapKeptLines`). Absent for a diagram that keeps a
   * line of the source whole.
   */
  readonly releases?: (position: number) => boolean
}

/** Grammatical punctuation and whether statement semicolons are optional. */
interface SemicolonRules {
  readonly kind: "separators" | "required" | "text"
  readonly grammatical: ReadonlySet<number>
}

const semicolonRulesBySource = new WeakMap<Source, SemicolonRules>()

/**
 * Decide grammar ownership once per source. Railroad keeps required rule
 * terminators and native ABNF comment marks; selected semicolons still stay
 * written. Caching the rule/comment scan avoids repeating a whole-diagram
 * scan for each statement (diagrams/railroad.md, Native comments and Layout
 * and metadata; docs/railroad.md, Semicolons).
 */
function semicolonRulesOf(source: Source): SemicolonRules {
  const cached = semicolonRulesBySource.get(source)
  if (cached !== undefined) return cached
  const body = source.root.body
  let rules: SemicolonRules
  switch (body.type) {
    case "RailroadDiagram": {
      const terminators = new Set(
        body.body
          .filter((item) => item.type === "RailroadRule")
          .map((item) => item.range[1] - 1),
      )
      rules = {
        kind: "required",
        grammatical: new Set([
          ...terminators,
          ...source.root.comments
            .filter((comment) => comment.mark === ";")
            .map((comment) => comment.range[0]),
        ]),
      }
      break
    }
    case "WardleyDiagram": {
      // Link-label openers are grammatical punctuation, not text prefixes
      // (diagrams/wardley.md, Strings and link labels; docs/wardley.md,
      // Semicolon labels). Selected semicolons remain ordinary protected text.
      const grammatical = new Set<number>()
      for (const item of body.body) {
        if (item.type !== "WardleyLinkStatement" || item.label === null)
          continue
        const mark = findTokensBetween(
          source,
          item.to.range[1],
          item.label.range[0],
        ).findLast(
          (token) =>
            token.value === ";" &&
            !source.ignoredSemicolons.has(token.range[0]),
        )
        if (mark !== undefined) grammatical.add(mark.range[0])
      }
      rules = {
        kind: "text",
        grammatical,
      }
      break
    }
    case "ErDiagram":
      rules = {
        kind: "text",
        grammatical: new Set(),
      }
      break
    default:
      rules = {
        kind: diagramBodiesWithSeparatingSemicolons.has(body.type)
          ? "separators"
          : "text",
        grammatical: new Set(),
      }
  }
  semicolonRulesBySource.set(source, rules)
  return rules
}

/** Offsets owned by grammar rather than textual-prefix protection. */
export function grammaticalSemicolonsOf(source: Source): ReadonlySet<number> {
  return semicolonRulesOf(source).grammatical
}

/** Offsets that are only asked about, one at a time. */
type OffsetLookup = Pick<ReadonlySet<number>, "has">

/**
 * The lines that a decision about a `;` reads: the `;` that the line rule
 * ignores in them, and where the line of each offset starts and ends.
 */
export interface LineReading {
  readonly ignored: OffsetLookup
  readonly startOf: (offset: number) => number
  readonly endOf: (offset: number) => number
}

/** The lines of the source as written, of each source. */
const writtenReadings = new WeakMap<Source, LineReading>()

/** The lines of the source as written. */
export function writtenReadingOf(source: Source): LineReading {
  let reading = writtenReadings.get(source)
  if (reading === undefined) {
    reading = {
      ignored: source.ignoredSemicolons,
      startOf: (offset) => lineStartOf(source, offset),
      endOf: (offset) => lineEndOf(source, offset),
    }
    writtenReadings.set(source, reading)
  }
  return reading
}

/** The lines that the printer prints, of each source. */
const printedReadings = new WeakMap<Source, LineReading>()

/**
 * The lines that the printer prints: the lines of the source, cut where a
 * closing or a divider goes to a line of its own (see
 * `findMovedStartsOfLine`). A line also starts where a line is split (see
 * `splitBreaksOf`), and the split itself drops the `;` before that place.
 */
function printedReadingOf(source: Source): LineReading {
  let reading = printedReadings.get(source)
  if (reading === undefined) {
    reading = {
      ignored: printedIgnoredSemicolonsOf(source),
      startOf: (offset) => startOfSplitPart(source, offset),
      endOf: (offset) => printedLineEndOf(source, offset),
    }
    printedReadings.set(source, reading)
  }
  return reading
}

const ownSemicolonLinesByReading = new WeakMap<
  LineReading,
  ReadonlySet<number>
>()

/**
 * The lines that hold a `;` other than a `;` that separates statements or
 * is a statement of its own. Such a `;` is in a token, as in `A[x;]`,
 * `accTitle: a;b`, or a directive, or in a comment, or it is a `;` that the
 * line rule ignores (`ignoredSemicolons`), also one that stands after a
 * statement. Optional separating tokens count only when selected and not
 * last on their line. Required terminators do not protect ordinary layout,
 * but every selected semicolon remains protected. Native comment marks are
 * grammatical punctuation; their contents still count. In text-only diagram
 * types every nongrammatical `;` token counts (see `semicolonRulesOf`). A
 * line that is split at a closing is none of these lines (see
 * `removeLinesSplitAtClosing`).
 *
 * The line rule (common.md, `style` and `classDef` lines) ignores the last
 * `;` of a line that matches it, and it reads the text of the line. Removing
 * a separating `;`, or moving a statement to a line of its own, can make
 * the rule ignore another `;`, or stop it from ignoring this one:
 * `A[style:#x;];` has the label `style:` with the entity `#x;`, and
 * `A[style:#x;]` the label `style:#x`. So every line that holds such a `;`
 * keeps its statements and its `;`, whether the rule matches it or not. The
 * rule matches only when no whitespace lies between a `:` and a later `#`, so
 * the whitespace between those two keeps whether it is there (see
 * `isInsideStyleRuleStretch`); elsewhere on the line, whitespace between
 * tokens may change as anywhere else.
 *
 * Not the lines whose statements go to lines of their own as where they hold
 * no `;` (see `splitsAsWithoutSemicolon`).
 */
export function findLinesWithOwnSemicolons(
  source: Source,
  reading: LineReading = printedReadingOf(source),
): ReadonlySet<number> {
  let lines = ownSemicolonLinesByReading.get(reading)
  if (lines === undefined) {
    lines = new Set(
      [...findLinesHoldingSemicolons(source, reading)].filter(
        (line) => splitBreaksOf(source, line) === undefined,
      ),
    )
    ownSemicolonLinesByReading.set(reading, lines)
  }
  return lines
}

/**
 * Whether the line that starts at `line`, of a treeView, holds a character of a
 * box drawing after a description block. mermaid.js does not look for these
 * characters on the line of the block, and on a line of its own they are read as
 * branches, so what follows the block stays on the line (docs/treeview.md,
 * Statements one per line).
 */
export function holdsBoxTextAfterBlock(source: Source, line: number): boolean {
  if (source.root.body.type !== "TreeviewDiagram") return false
  const ends = statementsByLineOf(source).blockEnds.get(line)
  return (
    ends !== undefined &&
    [...textRead(source, ends[0], lineEndOf(source, line))].some((character) =>
      treeviewBoxCharacters.includes(character),
    )
  )
}

/**
 * Where the statement at `offset` follows another on its line and goes to a line
 * of its own as where the line holds no `;` (see `splitBreaksOf`), the removal
 * of the `;` that the split drops before it. Undefined otherwise.
 */
export function findEditsOfSplitBefore(
  source: Source,
  offset: number,
): readonly TextEdit[] | undefined {
  const line = lineStartOf(source, offset)
  if (!splitBreaksOf(source, line)?.includes(offset)) return undefined
  return findTokensBetween(source, line, offset)
    .filter((token) => isDroppedBeforeBreak(source, token, offset))
    .map(({ range }) => ({ range, replacement: "" }))
}

/**
 * Whether `token` is a `;` that only ends what goes to a line of its own at
 * `at`, so that the printer drops it.
 */
function isDroppedBeforeBreak(
  source: Source,
  token: Token,
  at: number,
): boolean {
  return (
    token.value === ";" &&
    [...textRead(source, token.range[1], at)].every(isWhitespace)
  )
}

/**
 * The offsets of the `;` of the run of two or more that ends the line, up to
 * `end`, where the printer drops each of them that only ends a statement (see
 * `endsGraphLine`), and none otherwise. In a subgraph, one that is a statement
 * of its own stays. The run starts after the last of `tokens` that is no `;`,
 * and outside comments and directives.
 */
function findLineEndRun(
  source: Source,
  tokens: readonly Token[],
  end: number,
): ReadonlySet<number> {
  const run = new Set<number>()
  let first = end
  const from = tokens.findLast((token) => token.value !== ";")?.range[1] ?? end
  for (let at = end - 1; at >= from; at--) {
    const character = source.text[at]
    if (character === ";" && findTriviaAt(source, at) === undefined) {
      run.add(at)
      first = at
    } else if (!isWhitespace(character) || isLineSeparator(character)) break
  }
  // A single `;` is decided with those that stand before a break.
  return run.size > 1 &&
    endsGraphLine(source, first, end) &&
    !followsComment(source, first) &&
    !followsLineSeparator(source, first) &&
    !separatesDirectionFromValue(source, first)
    ? run
    : new Set()
}

/**
 * Whether the last of `tokens` that ends at or before `offset`, directives
 * apart, is a `;` that the line rule ignores.
 */
function followsIgnoredSemicolon(
  source: Source,
  tokens: readonly Token[],
  offset: number,
): boolean {
  let at = findFirstIndex(tokens, ({ range }) => range[1] > offset) - 1
  while (tokens[at]?.type === "Directive") at--
  const before = tokens[at]
  return before !== undefined && source.ignoredSemicolons.has(before.range[0])
}

/**
 * `findSplitBreaks` for each line of a source, found once, since every text of
 * the line asks; null stands for undefined, which would not be held.
 */
const splitBreaks = readOnceEach(
  (source: Source, line: number) => findSplitBreaks(source, line) ?? null,
)

/**
 * Where the statements of the line that starts at `line` go to lines of their
 * own as where it holds no `;`, the offsets that start those lines: a statement
 * follows a description block, or, in a flowchart or an agentflow diagram, a
 * `;` separates two statements or a run of `;` that the printer drops ends the
 * line, and the line breaks change no reading (docs/compatibility.md, Lines
 * that hold a `;`). Undefined otherwise, and on the `unsplitLines`.
 */
export function splitBreaksOf(
  source: Source,
  line: number,
): readonly number[] | undefined {
  return splitBreaks(source, line) ?? undefined
}

/** What `splitBreaksOf` returns, found anew. */
function findSplitBreaks(
  source: Source,
  line: number,
): readonly number[] | undefined {
  const { starts, blockEnds, unsplitLines } = statementsByLineOf(source)
  const ends = blockEnds.get(line) ?? []
  const following =
    ends.length === 0 ? undefined : findStatementAfter(source, ends[0])
  const { type } = source.root.body
  const graph = type === "FlowchartDiagram" || type === "AgentflowDiagram"
  if (
    (following === undefined && !graph) ||
    holdsBoxTextAfterBlock(source, line) ||
    unsplitLines.has(line)
  )
    return undefined
  const end = lineEndOf(source, line)
  const contentStart = findContentStart(source, end)
  const found = new Set(
    starts.slice(
      findFirstIndex(starts, (start) => start > contentStart),
      findFirstIndex(starts, (start) => start >= end),
    ),
  )
  // What follows a block goes to a line of its own, a statement or not: the
  // `;` that stands there, or a rule of a railroad diagram.
  for (let at of following === undefined ? [] : [following, ...ends]) {
    while (at < end && isWhitespace(source.text[at])) at++
    if (at < end) found.add(at)
  }
  const tokens = findTokensBetween(source, line, end)
  const run = findLineEndRun(source, tokens, end)
  const breaks = [...found].filter((at) => !run.has(at)).sort((a, b) => a - b)
  // Two statements written alone on a line with a `;` that the rule ignores
  // between them stay on it: a line break there would leave the `;` at the end
  // of a line, or at the start of the next one, where it is read otherwise.
  if (breaks.some((at) => followsIgnoredSemicolon(source, tokens, at)))
    return undefined
  if (
    following === undefined &&
    run.size === 0 &&
    !breaks.some((at) => textRead(source, line, at).trimEnd().endsWith(";"))
  )
    return undefined
  // The printer drops a `;` that only ends what goes to a line of its own, and
  // those of a run that ends the line, and the line rule may then ignore
  // another one.
  const drops = [
    ...tokens
      .filter(
        (token) =>
          !run.has(token.range[0]) &&
          isDroppedBeforeBreak(
            source,
            token,
            breaks[findFirstIndex(breaks, (at) => at > token.range[0])] ?? end,
          ),
      )
      .map(({ range }) => range),
    ...[...run].map((at): Range => [at, at + 1]),
  ]
    .sort(([a], [b]) => a - b)
    .map((range) => ({ range, replacement: "" }))
  // Where `;` separate statements, the one after `end` is dropped wherever the
  // `end` goes, so it may as well be read.
  const separates = semicolonRulesOf(source).kind === "separators"
  // A run that ends the line goes whatever the breaks are, so where the line
  // has one, the reading is compared with every drop made.
  const leftOut = findSemicolonsToLeaveOutOnSplit(
    source,
    line,
    run.size > 0 ? drops : [],
    breaks,
    [],
  )
  const dropped = new Set(drops.map(({ range }) => range[0]))
  const splits =
    leftOut !== undefined &&
    leftOut.every((at) => {
      if (run.has(at)) return true
      const before =
        tokens[findFirstIndex(tokens, ({ range }) => range[0] >= at) - 1]
      return (
        separates &&
        before?.value === "end" &&
        [...source.text.slice(before.range[1], at)].every(isWhitespace) &&
        dropped.has(at)
      )
    }) &&
    findSemicolonsReadOtherwise(source, line, drops, breaks, []).ignored
      .length === 0
  return splits ? breaks : undefined
}

/**
 * The offset after the `}` of `block`, a closed description block. Its node can
 * end later, since it also holds hidden YAML that follows the `}`. No text of a
 * block holds a `}`, so the first one closes it.
 */
export function findBlockClosingEnd(source: Source, block: Node): number {
  const closing = findTokensBetween(source, ...block.range).find(
    (token) => isStructural(source, token) && token.value === "}",
  )
  return expectToken(closing, "the description closer").range[1]
}

/** Whether `token` is a `;` of its own, not the start of another token. */
function isPunctuatorSemicolon(token: Token | undefined): boolean {
  return token?.type === "Punctuator" && token.value === ";"
}

/** Whether the text from `start` to `end` is read as more than `;`. */
function holdsText(source: Source, start: number, end: number): boolean {
  return [...textRead(source, start, end)].some(
    (unit) => unit !== ";" && !isWhitespace(unit),
  )
}

/**
 * Where the directives that stand right before `offset` on the line that
 * starts at `line` start, or undefined where none does.
 */
function findDirectiveRunBefore(
  source: Source,
  line: number,
  offset: number,
): number | undefined {
  let found = offset
  for (const [from, to] of findDirectiveRangesBetween(
    source,
    line,
    offset,
  ).toReversed()) {
    if (![...source.text.slice(to, found)].every(isWhitespace)) break
    found = from
  }
  return found === offset ? undefined : found
}

/**
 * The line breaks of the line that starts at `line`, whose statements stay
 * together, so that `blocks`, the empty description blocks that start on it in
 * the order of the text, of which mermaid.js reads nothing, stand on lines of
 * their own: before a block that follows a statement, and before the statement
 * that follows a block on the line where it ends. The directives beside a block
 * are broken off too, save one between a block and the row of a treemap after
 * it, where the spaces and tabs on both sides of it indent the row. A break of
 * a treemap before anything but a row takes the place of the spaces and tabs
 * there, since at the end of a line they would indent the next line, which
 * rejects where that line is no row (diagrams/treemap.md, Headers and
 * indentation). None on a line of a graph that its statements keep, or one
 * with a box drawing after a block, which `splitBreaksOf` leaves whole too;
 * where a break would follow a `;` that the line rule ignores, or go into a
 * directive that is not closed; or where `findSemicolonsToLeaveOutOnSplit`
 * does not split each line so with every `;` where it is
 * (docs/compatibility.md, Lines that hold a `;`).
 */
export function findBreaksAroundEmptyBlocks(
  source: Source,
  line: number,
  blocks: readonly Node[],
): readonly TextEdit[] {
  const { starts, rowStarts, graphLines } = statementsByLineOf(source)
  const breaks = new Set<number>()
  const beforeRows = new Set<number>()
  let end = lineEndOf(source, line)
  for (const [index, block] of blocks.entries()) {
    const [from] = block.range
    const to = findBlockClosingEnd(source, block)
    // Only the first block can be the first thing on the line.
    if (index > 0 || holdsText(source, line, from)) {
      breaks.add(from)
      const directive = findDirectiveRunBefore(source, line, from)
      if (directive !== undefined && holdsText(source, line, directive))
        breaks.add(directive)
    }
    end = lineEndOf(source, to - 1)
    // A `;` right after the block that ends a statement stays with it. A name
    // of a treeView can start with `;`, and is broken off.
    let next = findFirstIndex(starts, (start) => start >= to)
    while (isPunctuatorSemicolon(findTokenStartingAt(source, starts[next])))
      next++
    const row = rowStarts[findFirstIndex(rowStarts, (start) => start >= to)]
    const following = Math.min(starts[next] ?? Infinity, row ?? Infinity)
    if (following < end) {
      breaks.add(following)
      const [directive] = findDirectiveRangesBetween(source, to, following)
      if (following === row) beforeRows.add(row)
      else if (directive !== undefined) breaks.add(directive[0])
    }
  }
  const found = [...breaks].sort((a, b) => a - b)
  const byLine = new Map<number, number[]>()
  for (const at of found) {
    const start = lineStartOf(source, at)
    const onLine = byLine.get(start)
    if (onLine === undefined) byLine.set(start, [at])
    else onLine.push(at)
  }
  if (
    [line, ...byLine.keys()].some(
      (start) => graphLines.has(start) || holdsBoxTextAfterBlock(source, start),
    )
  )
    return []
  const tokens = findTokensBetween(source, line, end)
  // A break inside a directive that is not closed can change where it ends.
  const open = findOpenDirectiveOpening(source)
  const splits =
    !found.some(
      (at) => at > open || followsIgnoredSemicolon(source, tokens, at),
    ) &&
    [...byLine].every(
      ([start, onLine]) =>
        findSemicolonsToLeaveOutOnSplit(source, start, [], onLine)?.length ===
        0,
    )
  if (!splits) return []
  const treemap = source.root.body.type === "TreemapDiagram"
  return found.map((at): TextEdit => {
    let from = at
    if (treemap && !beforeRows.has(at))
      while (isSpaceOrTab(source.text[from - 1])) from--
    return { range: [from, at], replacement: "\n" }
  })
}

/**
 * Where the statements of the line that starts at `line` start lines of their
 * own as far as a `;` decides it: as `splitBreaksOf` says, at none of them where
 * a `;` keeps the line together (see `keepsLineTogether`) or the line rule
 * would ignore another `;`, and at each of them otherwise.
 */
export function statementBreaksOf(
  source: Source,
  line: number,
): readonly number[] {
  const breaks = splitBreaksOf(source, line)
  if (breaks !== undefined) return breaks
  if (keepsLineTogether(source, line)) return []
  const { starts } = statementsByLineOf(source)
  const found = starts.slice(
    findFirstIndex(starts, (start) => start >= line),
    findFirstIndex(starts, (start) => start >= lineEndOf(source, line)),
  )
  return findSemicolonsReadOtherwise(source, line, [], found).ignored.length ===
    0
    ? found
    : []
}

/**
 * Whether a `;` keeps the line that starts at `line` together, so that every
 * `;` on it stays, also one that the line rule ignores at its end.
 */
export function keepsLineTogether(source: Source, line: number): boolean {
  const { type } = source.root.body
  return type === "FlowchartDiagram" || type === "AgentflowDiagram"
    ? findLinesJoinedBySemicolons(source).lines.has(line)
    : findLinesWithOwnSemicolons(source).has(line)
}

/**
 * The `;` to leave out where the line that starts at `line`, spaced by `edits`,
 * is broken before each of `breaks`, which are in the order of the text, so
 * that mermaid.js reads it as spaced by `editsBefore` alone, or undefined where
 * the line stays together: where a statement would start with `%%`, and so be a
 * comment on a line of its own, where the line rule would ignore a `;` that it
 * reads, or where it would read one inside a text that mermaid.js does not
 * read, which stays as written. A `;` in a comment counts too: read again, as
 * after `#12`, it can end an entity. A U+2028 or U+2029 ends a segment for the
 * line rule. The line also stays together where leaving the `;` out may not
 * give that reading: where a step before the line rule may read the line
 * otherwise without it (see `mayChangeEarlierSteps`), or where the line rule
 * would ignore a `;` of the lines so printed, as where `sty;le` becomes
 * `style`.
 */
export function findSemicolonsToLeaveOutOnSplit(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
  breaks: readonly number[],
  editsBefore: readonly TextEdit[] = edits,
): readonly number[] | undefined {
  const end = lineEndOf(source, line)
  // The text up to the next break tells how the line before it starts.
  if (
    breaks.some((at, index) =>
      startsAsComment(textRead(source, at, breaks[index + 1] ?? end).trim()),
    )
  )
    return undefined
  const { ignored, read } = findSemicolonsReadOtherwise(
    source,
    line,
    edits,
    breaks,
    editsBefore,
  )

  /** Whether the `;` at `offset` lies in text that is printed as written. */
  function staysAsWritten(offset: number): boolean {
    return nodesAt(source, offset).some((node) =>
      node.type.endsWith("IgnoredText"),
    )
  }

  if (ignored.length > 0 || read.some(staysAsWritten)) return undefined
  // An edit may leave one of them out already.
  const edited = new Set<number>()
  for (const {
    range: [from, to],
  } of edits)
    for (let offset = from; offset < to; offset++) edited.add(offset)
  const leftOut = read.filter((offset) => !edited.has(offset))
  if (leftOut.length === 0) return read
  const printed = findSemicolonsReadOtherwise(
    source,
    line,
    [
      ...edits,
      ...leftOut.map((offset): TextEdit => ({
        range: [offset, offset + 1],
        replacement: "",
      })),
    ],
    breaks,
    editsBefore,
  )
  const expected = new Set(read)
  return mayChangeEarlierSteps(source, line, leftOut) ||
    printed.ignored.length > 0 ||
    printed.read.some((offset) => !expected.has(offset))
    ? undefined
    : read
}

/**
 * The names that make mermaid.js read a text as a C4 diagram wherever they stand
 * (detection.md, The detectors, entry 7 in mermaid.js).
 */
const c4NamesReadAnywhere: readonly string[] = [
  "C4Container",
  "C4Component",
  "C4Dynamic",
  "C4Deployment",
]

const openDirectiveOpenings = new WeakMap<Source, number>()

/**
 * The offset of the first `%%{` after the frontmatter that starts no closed
 * directive, or the length of the text where every one starts one.
 */
function findOpenDirectiveOpening(source: Source): number {
  let found = openDirectiveOpenings.get(source)
  if (found === undefined) {
    const { frontmatter } = source.root
    let at = source.text.indexOf("%%{", frontmatter?.range[1] ?? 0)
    // One that stands inside a closed directive is a part of its argument.
    while (at !== -1 && isInClosedDirective(source, at))
      at = source.text.indexOf("%%{", at + 1)
    found = at === -1 ? source.text.length : at
    openDirectiveOpenings.set(source, found)
  }
  return found
}

/** Whether `offset` lies inside a directive that is closed. */
function isInClosedDirective(source: Source, offset: number): boolean {
  const { directives } = source.root
  const directive =
    directives[findFirstIndex(directives, ({ range }) => range[1] > offset)]
  return directive?.closed === true && directive.range[0] <= offset
}

/**
 * Whether a step before the line rule (common.md, Reading a source) may read
 * the line that starts at `line` otherwise without the `;` at `offsets`. Such a
 * `;` keeps two `%`, or a `%` and a `{`, from touching and starting a comment
 * or a directive; a `<` from starting a tag of HTML, and a `=` and a `"` from
 * starting a quoted value; and a name of C4 from being read. After a `%%{` that
 * starts no closed directive, it may be what keeps the directive from starting
 * or ends it.
 */
function mayChangeEarlierSteps(
  source: Source,
  line: number,
  offsets: readonly number[],
): boolean {
  const end = lineEndOf(source, line)
  if (findOpenDirectiveOpening(source) < end) return true
  const leftOut = new Set(offsets)
  const joins = offsets.some((offset) => {
    let before = offset - 1
    while (leftOut.has(before)) before--
    let after = offset + 1
    while (leftOut.has(after)) after++
    const left = source.text[before]
    const right = source.text[after]
    return (
      (left === "<" && isWordCharacter(right)) ||
      (left === "=" && right === '"') ||
      (left === "%" && (right === "%" || right === "{"))
    )
  })
  if (joins) return true
  const written = source.text.slice(line, end)
  let without = ""
  // mermaid.js looks for the names after it has removed the directives.
  for (let at = line; at < end; at++)
    if (!leftOut.has(at) && !isInClosedDirective(source, at))
      without += source.text[at]
  return c4NamesReadAnywhere.some(
    (name) => without.includes(name) && !written.includes(name),
  )
}

/** What tells whether the statements of a line can go to lines of their own. */
interface StatementsByLine {
  /**
   * The starts of what a line break can be put before: the statements, the
   * other elements that are printed one to a line, such as the rules of a
   * railroad diagram and the attributes of an ER entity, and the `end`
   * keywords, in the order of the text.
   */
  readonly starts: readonly number[]
  /**
   * Of a treemap, where the rows are written, in the order of the text: the
   * range of a row starts at the statements before it.
   */
  readonly rowStarts: readonly number[]
  /** By line start: the ends of the description blocks that end there. */
  readonly blockEnds: ReadonlyMap<number, readonly number[]>
  /**
   * The lines that are not split so: those of
   * `findLinesWithIgnoredSemicolonNextToSemicolon` and the `graphLines`.
   */
  readonly unsplitLines: ReadonlySet<number>
  /** Of a graph, the lines of `findGraphLinesKeptByStatements`. */
  readonly graphLines: ReadonlySet<number>
}

const statementsByLineBySource = new WeakMap<Source, StatementsByLine>()

/** The `StatementsByLine` of the diagram, found once. */
function statementsByLineOf(source: Source): StatementsByLine {
  let found = statementsByLineBySource.get(source)
  if (found !== undefined) return found
  const starts = new Set<number>()
  const rowStarts: number[] = []
  const blockEnds = new Map<number, number[]>()
  forEachNode(source.root.body, (node) => {
    for (const element of elementsPrintedOnLines(node))
      starts.add(element.range[0])
    if (node.type === "TreemapSection" || node.type === "TreemapLeaf")
      rowStarts.push(node.name.range[0])
    if (!node.type.endsWith("Statement")) return
    const [start, end] = node.range
    starts.add(start)
    if (!node.type.endsWith("AccDescrBlockStatement")) return
    const line = lineStartOf(source, end - 1)
    const ends = blockEnds.get(line)
    if (ends === undefined) blockEnds.set(line, [end])
    else ends.push(end)
  })
  for (const token of source.root.tokens)
    if (token.type === "Keyword" && token.value === "end")
      starts.add(token.range[0])
  const graphLines = new Set(findGraphLinesKeptByStatements(source))
  found = {
    starts: [...starts].sort((a, b) => a - b),
    rowStarts: rowStarts.sort((a, b) => a - b),
    blockEnds,
    unsplitLines: new Set([
      ...findLinesWithIgnoredSemicolonNextToSemicolon(source),
      ...graphLines,
    ]),
    graphLines,
  }
  statementsByLineBySource.set(source, found)
  return found
}

/**
 * The lines of a flowchart or an agentflow diagram that its statements can keep
 * together for another reason than a `;` of their own: a `;` after a word that
 * reads the line break, an ignored `;` in a value, empty description blocks
 * after an empty style, before a `;`, or on a subgraph header that they cannot
 * leave, or a line that is printed as written for a direction text or for what
 * ends a style or stands on its line. The kept lines
 * of the diagram type decide which of them they join; they read the printed
 * lines, which the split decides, so this reads the source alone and takes
 * every such line. A line that it takes and they do not join is printed as any
 * other that keeps a `;`.
 */
function findGraphLinesKeptByStatements(source: Source): readonly number[] {
  const { body } = source.root
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return []
  // Without the click context, which reads the printed `;`, a word before a `;`
  // is found wherever it is found with it, and in more places.
  const separators = findSeparatorsAfterWords(
    source,
    body.body,
    body.type === "FlowchartDiagram"
      ? flowchartWordsReadWithLineBreaks
      : agentflowWordsReadWithLineBreaks,
    false,
  )
  const lines = [
    ...findLinesWithIgnoredSemicolonsInValues(source),
    ...findLinesAfterEmptyStyle(source, body.body),
    ...separators.map(({ range }) => lineStartOf(source, range[0])),
    // Printed as written.
    ...findDirectionTextLines(source, body.body),
    ...findStyleLinesWithLineSeparators(source, body.body),
    ...findLinesWithUnusualStyleEnd(source),
  ]
  for (const container of findNodes(body, holdsGraphStatements)) {
    for (const { blocks, semicolon } of findBlockRunsBeforeSemicolon(
      source,
      container.body,
    )) {
      if (!staysOnSplitLine(source, semicolon)) continue
      for (const block of blocks)
        lines.push(lineStartOf(source, block.range[0]))
      lines.push(lineStartOf(source, semicolon))
    }
    if (container.type !== "FlowchartSubgraphStatement") continue
    const blocks = findBlockRun(source, container)
    if (blocks.length === 0 || canMoveHeaderBlocks(source, container, blocks))
      continue
    // From the line of the first block, as the kept lines join them: the lines
    // of a multiline name or title before it can be split.
    for (
      let line = lineStartOf(source, blocks[0].range[0]);
      line < blocks.at(-1)!.range[1];
      line = lineEndOf(source, line) + 1
    )
      lines.push(line)
  }
  return lines
}

/**
 * Whether the `;` at `offset` can be printed where its line is split: where a
 * comment, a directive, or a `;` that the line rule ignores follows it before
 * the next statement. Another one is dropped, so it holds no block on the
 * line before it.
 */
function staysOnSplitLine(source: Source, offset: number): boolean {
  const end = lineEndOf(source, offset)
  let at = offset + 1
  while (
    at < end &&
    (isWhitespace(source.text[at]) ||
      (source.text[at] === ";" && !source.ignoredSemicolons.has(at)))
  )
    at++
  return source.text.startsWith("%%", at) || source.ignoredSemicolons.has(at)
}

/**
 * The fields of the tree whose elements are printed one to a line. The `items`
 * of a node are so only where they are items of a list, as of a cynefin domain.
 */
const fieldsPrintedOnLines = [
  "body",
  "attributes",
  "members",
  "sections",
  "children",
  "items",
] as const

/** The elements of `node` that the printer puts on lines of their own. */
function elementsPrintedOnLines(node: Node): readonly Node[] {
  const fields = node as unknown as Partial<
    Record<(typeof fieldsPrintedOnLines)[number], readonly (Node | null)[]>
  >
  return fieldsPrintedOnLines.flatMap((field) => {
    const elements = fields[field]
    if (!Array.isArray(elements)) return []
    return (elements as readonly (Node | null)[]).filter(
      (element): element is Node =>
        element !== null &&
        (field !== "items" || element.type.endsWith("Item")),
    )
  })
}

/**
 * The lines that hold a `;` that can keep their statements on them: one that
 * ends the line, that stands before a U+2028 or U+2029, or that is not dropped.
 */
function findLinesHoldingSemicolons(
  source: Source,
  reading: LineReading,
): ReadonlySet<number> {
  const lines = new Set<number>()
  visitOwnSemicolons(
    source,
    [0, source.text.length],
    (offset) =>
      isLastOnItsLine(source, offset, reading.endOf(offset)) ||
      isDroppedBeforeSeparator(source, offset, reading) ||
      isDroppedSemicolon(source, offset, reading),
    (offset) => lines.add(lineStartOf(source, offset)),
    reading,
  )
  removeLinesSplitAtClosing(source, lines)
  return lines
}

/** Where the first `{` token of the statement at `start` stands. */
function findOpeningBrace(source: Source, start: number): number | undefined {
  const { tokens } = source.root
  let index = findFirstIndex(tokens, (token) => token.range[0] >= start)
  while (index < tokens.length && tokens[index].value !== "{") index++
  return tokens[index]?.range[0]
}

/** The offsets of those of `characters` that mermaid.js reads. */
function findReadOffsets(source: Source, characters: string): number[] {
  const offsets: number[] = []
  for (let offset = 0; offset < source.text.length; offset++) {
    if (
      characters.includes(source.text.charAt(offset)) &&
      findCoveringRange(source.removed, offset) === undefined
    )
      offsets.push(offset)
  }
  return offsets
}

/**
 * Whether 10.9.8 reads an attribute word across the `}` at `closing` of the
 * block that opens at `opening`: it reads a word from any unit of a block
 * through the last `~` of the line, where the line holds another before that
 * one. A U+2028 and a U+2029 end the line, as a line feed does.
 */
function holdsTildeWordAcross(
  tildes: readonly number[],
  lineEnds: readonly number[],
  opening: number,
  closing: number,
): boolean {
  const next = findFirstIndex(lineEnds, (at) => at > closing)
  const start = Math.max(opening, lineEnds[next - 1] ?? 0)
  const end = lineEnds[next] ?? Infinity
  const last = findFirstIndex(tildes, (at) => at >= end) - 1
  return tildes[last] > closing && tildes[last - 1] > start
}

/**
 * Removes from `lines` those of an ER or a state diagram that are split at a
 * closing: a `}` or an `end` of a block follows other text on the printed line,
 * and the line rule can ignore no `;` of it. The closing and each statement of
 * such a line go to lines of their own (docs/er.md and docs/state.md,
 * Statements one per line); an empty block stays `{}` on the line of its `{`.
 * An ER line on which a version that counts reads an attribute word across a
 * `}` stays (see `holdsTildeWordAcross`).
 */
function removeLinesSplitAtClosing(source: Source, lines: Set<number>): void {
  const { type } = source.root.body
  if (lines.size === 0) return
  if (type !== "ErDiagram" && type !== "StateDiagram") return
  const split = new Set<number>()
  // The lines that stay for an attribute word across a `}` of theirs.
  const held = new Set<number>()
  // A line is read once, however many closings it holds.
  const ignorable = new Map<string, boolean>()
  const tildes = type === "ErDiagram" ? findReadOffsets(source, "~") : []
  const lineEnds =
    tildes.length > 1 ? findReadOffsets(source, "\n\u2028\u2029") : []
  for (const node of nodesOf(source)) {
    if (
      node.type !== "StateCompositeStatement" &&
      node.type !== "StateAliasDefinitionStatement" &&
      node.type !== "ErSubgraphStatement" &&
      node.type !== "ErEntityStatement"
    )
      continue
    // An entity statement that ends with no `}` has no attribute block.
    const closing = findTokenEndingBefore(source, node.range[1])
    if (closing?.value !== "}" && closing?.value !== "end") continue
    const start = closing.range[0]
    const lineStart = lineStartOf(source, start)
    // An empty block is printed as `{}` on the line of its `{`.
    const before = findStructuralTokenEndingBefore(source, start)
    const opening = before?.value === "{" ? before.range[0] : undefined
    const first = lineStartOf(source, opening ?? start)
    if (!lines.has(first) && !lines.has(lineStart)) continue
    // `isFirstOnItsLine` reads all that precedes on the line, so it is asked
    // only where no token does.
    if (
      opening === undefined &&
      (findTokenEndingBefore(source, start)?.range[1] ?? 0) <= lineStart &&
      isFirstOnItsLine(source, start)
    )
      continue
    const end = lineEndOf(source, start)
    const brace =
      closing.value === "}"
        ? findOpeningBrace(source, node.range[0])
        : undefined
    // A `{` on a line below the start of its statement joins that line.
    const from =
      brace !== undefined && lineStartOf(source, brace) === first
        ? lineStartOf(source, node.range[0])
        : first
    const key = `${from} ${end}`
    const ignores = ignorable.get(key) ?? canIgnoreSemicolon(source, from, end)
    ignorable.set(key, ignores)
    if (ignores) continue
    // A word ends with its line, so only a `;` on the line of the `}` keeps
    // that line. Any other line of the `}` is printed by the ordinary rules,
    // and keeping the line of the `{` for it would not last a second pass.
    const holds =
      brace !== undefined &&
      lines.has(lineStart) &&
      holdsTildeWordAcross(tildes, lineEnds, brace, start)
    const found = holds ? held : split
    found.add(first)
    found.add(lineStart)
  }
  for (const line of split) if (!held.has(line)) lines.delete(line)
}

/**
 * Whether the text from `start` to `end`, printed on a line of its own, holds a
 * `;` of the kind that `findLinesWithOwnSemicolons` finds: a `;` that the line
 * rule ignores counts only where something stands after it in the range.
 * Where the whole line stays together because of such a `;` that lies after
 * the range, the range alone keeps its statements together only if it holds
 * one itself. Without `countsCutValues`, a `;` of a value that directives cut
 * from the rest of it (see `isValueSemicolonAtRisk`) is none of these.
 */
export function holdsOwnSemicolonIn(
  source: Source,
  start: number,
  end: number,
  reading: LineReading = printedReadingOf(source),
  countsCutValues = true,
): boolean {
  let found = false
  visitOwnSemicolons(
    source,
    [start, end],
    (offset) =>
      findTokensBetween(source, offset + 1, end).every(
        (token) => source.text.slice(...token.range).trim() === "",
      ) && findTriviaBetween(source, offset + 1, end).length === 0,
    () => {
      found = true
    },
    reading,
    countsCutValues,
  )
  return found
}

/**
 * Whether the line that is printed from `start` to `end`, a part of a line that
 * is split (see `splitBreaksOf`), keeps a `;` of the kind that
 * `holdsOwnSemicolonIn` finds: one that the printer drops is not on the printed
 * line.
 */
export function keepsOwnSemicolonIn(
  source: Source,
  start: number,
  end: number,
): boolean {
  let found = false
  visitOwnSemicolons(
    source,
    [start, end],
    (offset) =>
      findTokensBetween(source, offset + 1, end).every(
        (token) => source.text.slice(...token.range).trim() === "",
      ) && findTriviaBetween(source, offset + 1, end).length === 0,
    (offset) => {
      found ||= !isDroppedSemicolon(source, offset)
    },
    printedReadingOf(source),
  )
  return found
}

/**
 * Calls `visit` with the offset of every `;` of the kind that
 * `findLinesWithOwnSemicolons` describes that lies in `range`. `isLast` says
 * whether a `;` that the line rule ignores is the last one of its line.
 * `reading` is the lines that are read (see `isDroppedSemicolon`).
 */
function visitOwnSemicolons(
  source: Source,
  range: Range,
  isLast: (offset: number) => boolean,
  visit: (offset: number) => void,
  reading: LineReading,
  countsCutValues = true,
): void {
  const { root, text } = source
  const rules = semicolonRulesOf(source)

  /** Whether the offset lies in the range. */
  function inRange(offset: number): boolean {
    return range[0] <= offset && offset < range[1]
  }

  /** Visits the `;` characters in a range. */
  function visitSemicolonsIn(from: number, to: number): void {
    for (
      let offset = Math.max(from, range[0]);
      offset < Math.min(to, range[1]);
      offset++
    ) {
      if (
        text[offset] === ";" &&
        !rules.grammatical.has(offset) &&
        !isDroppedSemicolon(source, offset, reading)
      )
        visit(offset)
    }
  }

  for (const token of findTokensBetween(source, range[0], range[1])) {
    // mermaid.js removes a closed directive before the line rule reads the
    // text, so no `;` of one counts.
    if (
      token.type === "Directive" &&
      isClosedDirective(findDirectiveEndingAt(source, token.range[1]))
    )
      continue
    if (
      token.value !== ";" ||
      (countsCutValues && isValueSemicolonAtRisk(source, token))
    ) {
      visitSemicolonsIn(token.range[0], token.range[1])
    } else if (
      !rules.grammatical.has(token.range[0]) &&
      ((rules.kind === "text" &&
        !isDroppedSemicolon(source, token.range[0], reading)) ||
        (source.ignoredSemicolons.has(token.range[0]) &&
          (rules.kind === "required" || !isLast(token.range[0]))))
    ) {
      visit(token.range[0])
    }
  }
  for (const comment of root.comments) {
    if (comment.range[1] <= range[0] || range[1] <= comment.range[0]) continue
    // mermaid.js removes a comment line before the line rule reads the text,
    // so the `;` of one that ends a title or an accessibility line keeps
    // nothing on that line (see `JoiningRegion.endsValueLine`).
    if (
      source.joiningRegions.some(
        (region) => region.endsValueLine && region.comment === comment,
      )
    )
      continue
    visitSemicolonsIn(
      comment.range[0],
      ignoredSemicolonAtCommentEnd(source, comment.range) ?? comment.range[1],
    )
  }
  for (const offset of source.ignoredSemicolons) {
    if (!inRange(offset)) continue
    const comment = root.comments.find((item) => item.range[1] === offset)
    if (
      rules.kind === "required" ||
      !isLast(offset) ||
      (comment !== undefined &&
        !staysIgnoredAlone(source, offset, comment.range[0])) ||
      isReadWhereBlockMoves(source, offset)
    )
      visit(offset)
  }
}

/**
 * Whether the `;` at `offset`, which the line rule ignores, stands in a
 * description block on the line where the block starts and would be read if the
 * block started a line of its own (docs/compatibility.md, Lines that hold a
 * `;`). A flowchart or an agentflow diagram holds such a line by the value that
 * the block is (see `findLinesWithIgnoredSemicolonsInValues`).
 */
function isReadWhereBlockMoves(source: Source, offset: number): boolean {
  const block = nodesAt(source, offset).find(({ type }) =>
    type.endsWith("AccDescrBlockStatement"),
  )
  const { type } = source.root.body
  if (
    block === undefined ||
    type === "FlowchartDiagram" ||
    type === "AgentflowDiagram"
  )
    return false
  const line = lineStartOf(source, offset)
  if (line !== lineStartOf(source, block.range[0])) return false
  return !isIgnoredByLineRule(source, offset, block.range[0])
}

/**
 * Whether the token, a `;`, is a character of a value that directives cut from
 * the rest of it, as in `style:#x%%{a}%%;`, and the line rule would ignore it
 * in a printed line that held its statement and ended after it: the line then
 * keeps what follows it, as a line that holds the value in one token does. A
 * `style:#x` of a statement before it does not count, since that statement
 * goes to a line of its own where the statements are split. Where no statement,
 * divider, or closing follows it on its line, splitting the line takes nothing
 * from behind it, and it keeps nothing.
 */
function isValueSemicolonAtRisk(source: Source, token: Token): boolean {
  const [start, end] = token.range
  return (
    token.type !== "Punctuator" &&
    token.type !== "IgnoredSemicolon" &&
    ignoredSemicolonsIn(
      readSegments(source, findStatementStartOnLine(source, start), end),
    ).includes(start) &&
    isFollowedByUnitOnItsLine(source, end)
  )
}

/**
 * Whether a statement, a divider, or a closing starts at or after `offset` on
 * its line.
 */
function isFollowedByUnitOnItsLine(source: Source, offset: number): boolean {
  const starts = statementStartsOf(source)
  const next = starts[findFirstIndex(starts, (start) => start >= offset)]
  return (
    (next !== undefined && next < lineEndOf(source, offset)) ||
    (
      findLineBreakCandidates(source).get(lineStartOf(source, offset)) ?? []
    ).some((token) => token.range[0] >= offset)
  )
}

/** Where the statements and the dividers of each source start, found once. */
const statementStartsBySource = new WeakMap<Source, readonly number[]>()

/** Where the statements and the dividers of the source start, in order. */
function statementStartsOf(source: Source): readonly number[] {
  let starts = statementStartsBySource.get(source)
  if (starts === undefined) {
    const found: number[] = []
    for (const node of nodesOf(source)) {
      const statements = [
        ...("body" in node && Array.isArray(node.body) ? node.body : []),
        ...("sections" in node && Array.isArray(node.sections)
          ? node.sections
          : []),
        ...("members" in node && Array.isArray(node.members)
          ? node.members
          : []),
      ] as readonly Node[]
      appendItems(
        found,
        statements.map((statement) => statement.range[0]),
      )
    }
    starts = found.sort((a, b) => a - b)
    statementStartsBySource.set(source, starts)
  }
  return starts
}

/**
 * Where the last statement or divider of the line of `offset` that starts at or
 * before `offset` starts, or the start of the line.
 */
function findStatementStartOnLine(source: Source, offset: number): number {
  const starts = statementStartsOf(source)
  const next = findFirstIndex(starts, (start) => start > offset)
  return Math.max(lineStartOf(source, offset), starts[next - 1] ?? 0)
}

/**
 * The ignored `;` at a comment's printed end, or undefined. Spaces and tabs
 * after it disappear at a hard line break, so it keeps neither the line nor
 * that whitespace, just like the IgnoredSemicolon token in the printed text.
 * Other comment characters remain as written (common.md, `style` and
 * `classDef` lines; docs/sequence.md, Statements one per line).
 */
export function ignoredSemicolonAtCommentEnd(
  source: Source,
  range: Range,
): number | undefined {
  const semicolon = ignoredSemicolonEndingComment(source, range)
  return semicolon !== undefined &&
    staysIgnoredAlone(source, semicolon, range[0])
    ? semicolon
    : undefined
}

/**
 * Whether the line rule ignores the `;` at `offset` on its line as written
 * (common.md, The `style` and `classDef` lines), whether or not the tree has it
 * as a token: a `;` inside a comment that the line rule ignores is read through,
 * as one after it is. With `start` or `end`, read just that part of the line.
 * With `edits`, use the spacing of the printed line.
 */
export function isIgnoredByLineRule(
  source: Source,
  offset: number,
  start: number = lineStartOf(source, offset),
  end: number = lineEndOf(source, offset),
  edits: readonly TextEdit[] = [],
): boolean {
  return ignoredSemicolonsIn(
    readSegments(source, start, end, { edits: edits.toSorted(compareEdits) }),
  ).includes(offset)
}

/**
 * The `;` in the text from `start` to `end` that the line rule ignores, reading
 * that text without what stands around it.
 */
export function findIgnoredByLineRule(
  source: Source,
  [start, end]: Range,
): readonly number[] {
  return ignoredSemicolonsIn(readSegments(source, start, end))
}

/**
 * Whether the comment at `range` holds a `;` that the line rule ignores and
 * that must stay with the text that makes the rule ignore it. A directive or
 * U+2028 after the entity does not prevent it from being read on a line of
 * its own (common.md, Entities; docs/sequence.md, Comments).
 */
export function commentHasIgnoredSemicolonThatNeedsItsLine(
  source: Source,
  range: Range,
): boolean {
  if (semicolonRulesOf(source).kind !== "separators") return false
  const ending = ignoredSemicolonEndingComment(source, range)
  if (ending !== undefined) return !staysIgnoredAlone(source, ending, range[0])
  return ignoredSemicolonsIn(
    readSegments(
      source,
      lineStartOf(source, range[0]),
      lineEndOf(source, range[0]),
    ),
  ).some(
    (semicolon) =>
      range[0] <= semicolon &&
      semicolon < range[1] &&
      endsEntityName(source, semicolon, range[0]) &&
      !staysIgnoredAlone(source, semicolon, range[0]),
  )
}

/**
 * The `;` that the line rule ignores and that ends the comment at `range`, with
 * only spaces and tabs after it, or undefined. The line is read as written, save
 * for the spaces and tabs that the printer takes from before the comment of an
 * agentflow (see `findBlanksTakenBeforeComment`).
 */
function ignoredSemicolonEndingComment(
  source: Source,
  range: Range,
): number | undefined {
  if (semicolonRulesOf(source).kind !== "separators") return undefined
  let end = range[1]
  while (end > range[0] && isSpaceOrTab(source.text[end - 1])) end--
  const semicolon = end - 1
  return source.text[semicolon] === ";" &&
    isLastOnItsLine(source, semicolon) &&
    ignoredSemicolonsIn(
      readSegments(
        source,
        lineStartOf(source, semicolon),
        lineEndOf(source, semicolon),
        { edits: findBlanksTakenBeforeComment(source, range[0]) },
      ),
    ).includes(semicolon)
    ? semicolon
    : undefined
}

/**
 * The removals of the spaces and tabs that the printer takes from the line of an
 * agentflow before the comment at `commentStart`, in source order: those before
 * a `;`, save between two `;`, and those after a name of one part that ends with
 * `end` or `global`.
 * They can part a `:` of a statement from a `#` of the comment, so the line rule
 * is asked about the line without them; mermaid.js reads no comment, so the
 * answer changes only where the line breaks and what is spaced
 * (docs/agentflow.md, Semicolons).
 */
function findBlanksTakenBeforeComment(
  source: Source,
  commentStart: number,
): TextEdit[] {
  if (source.root.body.type !== "AgentflowDiagram") return []
  const edits: TextEdit[] = []
  const lineStart = lineStartOf(source, commentStart)
  for (let end = lineStart; end <= commentStart; end++) {
    if (!isSpaceOrTab(source.text[end - 1]) || isSpaceOrTab(source.text[end]))
      continue
    let start = end - 1
    while (start > lineStart && isSpaceOrTab(source.text[start - 1])) start--
    if (
      (source.text[end] === ";" && source.text[start - 1] !== ";") ||
      (end === commentStart && endsNameWithSpaceTakingKeyword(source, end))
    )
      edits.push({ range: [start, end], replacement: "" })
  }
  return edits
}

/**
 * Whether a name of one part that ends with `end` or `global` ends at `offset`,
 * with the spaces and tabs after its keyword.
 */
function endsNameWithSpaceTakingKeyword(
  source: Source,
  offset: number,
): boolean {
  return nodesAt(source, offset - 1).some(
    (node) =>
      node.type === "AgentflowName" &&
      node.range[1] === offset &&
      node.parts.length === 1 &&
      endsWithSpaceTakingKeyword(
        source.text.slice(node.range[0], offset).trimEnd(),
      ),
  )
}

/**
 * Whether the text before `offset` ends with an entity name: a `#` and one
 * or more word characters, which a `;` there would complete (common.md,
 * Entities). Only then does the line rule
 * that ignores the `;` decide how mermaid.js reads the text before it. The
 * name is read as mermaid.js reads it, without the directives in it:
 * `#a%%{init: {}}%%;` ends the entity `#a;`. When `start` is given,
 * the `#` must stand at that exact offset, as when it starts a comment.
 */
export function endsEntityName(
  source: Source,
  offset: number,
  start?: number,
): boolean {
  let at = previousRead(source, offset)
  let words = 0
  while (at >= 0 && isWordCharacter(source.text[at])) {
    words++
    at = previousRead(source, at)
  }
  return (
    words > 0 &&
    at >= 0 &&
    source.text[at] === "#" &&
    (start === undefined || at === start)
  )
}

/**
 * Whether the line rule still ignores the `;` at `semicolon`, which ends the
 * comment that starts at `commentStart`, when the statement that holds the
 * comment or stands before it, the last that starts on the line, stands on a
 * line of its own with it, as the printer puts it where the line does not keep
 * its statements together. A trigger in another statement of the
 * line (`accDescr {style:#x}`) is no longer on that line then, and the `;`,
 * which the printer prints with the comment, is read: `x #a;` has the entity
 * `#a;` (common.md, `style` and `classDef` lines; docs/sequence.md, Statements
 * one per line). With another end of the comment (`#;`, `# a;`, `%% #a;`) the
 * reading does not change, and the line is split.
 */
function staysIgnoredAlone(
  source: Source,
  semicolon: number,
  commentStart: number,
): boolean {
  if (!endsEntityName(source, semicolon)) return true
  // The entity changes what is read only where its `#` starts the comment: a
  // `;` inside a comment of another mark is a character of the comment.
  const comment = source.root.comments.find(
    (item) => item.range[0] === commentStart,
  )
  if (comment?.mark !== "#") return true
  const lineStart = lineStartOf(source, semicolon)
  // The item that the printer puts on a line of its own with the comment: the
  // last statement or divider (a section of a block: `else`, `and`, `option`)
  // that starts on the line before the comment, or the closing of a block
  // there.
  let holderStart = -1
  for (const node of nodesOf(source)) {
    if (
      isLineItem(node) &&
      node.range[0] < commentStart &&
      lineStartOf(source, node.range[0]) === lineStart
    )
      holderStart = Math.max(holderStart, node.range[0])
  }
  for (const closing of findBlockClosings(source)) {
    if (lineStart <= closing.range[0] && closing.range[1] <= commentStart)
      holderStart = Math.max(holderStart, closing.range[0])
  }
  if (holderStart < 0) return true
  return ignoredSemicolonsIn(
    readSegments(source, holderStart, lineEndOf(source, semicolon)),
  ).includes(semicolon)
}

/**
 * Whether a line break before `start` makes mermaid.js read a comment after it
 * as an entity: a `;` that the line rule ignores on the written line, and reads
 * once the text from `start` stands on a line of its own, ends `#name` where
 * the `#` starts a comment, as in `style} as x:#59;` (common.md, `style` and
 * `classDef` lines).
 */
export function readsCommentAsEntityFrom(
  source: Source,
  start: number,
): boolean {
  const end = lineEndOf(source, start)
  const alone = ignoredSemicolonsIn(readSegments(source, start, end))
  const comments = findTriviaBetween(source, start, end).filter(
    (item) => item.type === "Comment",
  )
  return ignoredSemicolonsIn(
    readSegments(source, lineStartOf(source, start), end),
  ).some(
    (semicolon) =>
      semicolon > start &&
      !alone.includes(semicolon) &&
      comments.some((comment) =>
        endsEntityName(source, semicolon, comment.range[0]),
      ),
  )
}

/**
 * Whether the line of the `;` at `semicolon`, which the line rule ignores, must
 * stay together with the text that makes the rule ignore it: the `;` ends a
 * comment whose end is read as an entity on a line of its own (see
 * `staysIgnoredAlone`). A `;` that follows no comment stays with the line
 * either way.
 */
export function ignoredSemicolonNeedsItsLine(
  source: Source,
  semicolon: number,
): boolean {
  const comment = source.root.comments.find(
    (item) => item.range[1] === semicolon,
  )
  return (
    comment === undefined ||
    !staysIgnoredAlone(source, semicolon, comment.range[0])
  )
}

/**
 * The lines that a `;` keeps together, of each source. They are found once per
 * source and remembered because `spansLinesThatCannotJoin` asks for them for
 * every statement that lies on several lines, and each time the whole source
 * would otherwise be read again.
 */
const semicolonLinesByReading = new WeakMap<LineReading, ReadonlySet<number>>()

/**
 * The lines whose statements the formatter does not move to other lines:
 * the lines that hold a `;` (see `findLinesWithOwnSemicolons`) and the lines
 * that a `;` decides the end of (see `findLinesEndedBySemicolon`). The line
 * rule of mermaid.js reads the text of a line, so a statement that is joined
 * with the lines before or after it, or split from them, can make the rule
 * ignore another `;` or stop it from ignoring this one. The one decision
 * about whether a statement may be joined into one line takes these lines
 * into account (see `spansLinesThatCannotJoin`).
 */
export function findSemicolonLines(
  source: Source,
  reading: LineReading = printedReadingOf(source),
): ReadonlySet<number> {
  const cached = semicolonLinesByReading.get(reading)
  if (cached !== undefined) return cached
  const lines = new Set([
    ...findLinesWithOwnSemicolons(source, reading),
    ...findLinesEndedBySemicolon(source),
  ])
  semicolonLinesByReading.set(reading, lines)
  return lines
}

/**
 * Whether a hidden form keeps its line wherever it stands on it: 10.9.8 reads
 * what follows such a form on a line of a pie chart or a gitGraph as a comment
 * (docs/compatibility.md, Where a hidden form stands).
 */
export function keepsHiddenFormLines(source: Source): boolean {
  const { type } = source.root.body
  return type === "PieDiagram" || type === "GitgraphDiagram"
}

/**
 * Of the hidden forms, those that start their line, also behind other forms and
 * closed directives: such a line stays together with what follows them on it,
 * and a form that follows text holds nothing together.
 */
export function findFormsThatStartLines(
  source: Source,
  hidden: readonly Node[],
): readonly Node[] {
  const byEnd = new Map<number, Range>(
    hidden.map((item) => [item.range[1], item.range]),
  )
  return hidden.filter((item) => {
    let at = item.range[0]
    for (;;) {
      while (isSpaceOrTab(source.text[at - 1])) at--
      if (at === lineStartOf(source, at)) return true
      const directive = findDirectiveEndingAt(source, at)
      const before =
        byEnd.get(at) ??
        (isClosedDirective(directive) ? directive?.range : undefined)
      if (before === undefined) return false
      at = before[0]
    }
  })
}

/**
 * Of the hidden forms, those that keep their line together: all of them in a
 * pie chart and a gitGraph (see `keepsHiddenFormLines`), and otherwise those
 * that start it and those on a line that holds a `;` that is not left out
 * (docs/compatibility.md, Where a hidden form stands).
 */
export function findFormsKeepingLines(
  source: Source,
  hidden: readonly Node[],
): readonly Node[] {
  if (keepsHiddenFormLines(source)) return hidden
  const starting = new Set(findFormsThatStartLines(source, hidden))
  const semicolonLines = new Set<number>()
  for (
    let at = source.text.indexOf(";");
    at !== -1;
    at = source.text.indexOf(";", at + 1)
  )
    // mermaid.js removes directives and comments before it reads a `;`.
    if (
      findCoveringRange(source.removedBeforeLineRule, at) === undefined &&
      !isDroppedSemicolon(source, at)
    )
      semicolonLines.add(lineStartOf(source, at))
  return hidden.filter(
    (item) =>
      starting.has(item) ||
      semicolonLines.has(lineStartOf(source, item.range[0])) ||
      semicolonLines.has(lineStartOf(source, item.range[1] - 1)),
  )
}

/**
 * The lines and, with them, the lines where a hidden form of the body opens
 * and closes, which keep what is written together on them.
 */
export function withHiddenFormLines(
  source: Source,
  lines: ReadonlySet<number>,
  hidden: readonly Node[],
): ReadonlySet<number> {
  const joined = new Set(lines)
  for (const item of hidden) {
    joined.add(lineStartOf(source, item.range[0]))
    joined.add(lineStartOf(source, item.range[1] - 1))
  }
  return joined
}

/**
 * The lines that hold a `;` that the line rule ignores and, after it on the
 * line, a U+2028 or U+2029: the line keeps its statements and every `;`. The
 * line rule of mermaid.js (common.md, The `style` and `classDef` lines) reads
 * the text up to the character as the line, which ends with that `;`, so with
 * the character printed as a space the line would end elsewhere, and the `;`
 * that follows it would be read otherwise. A title or an accessibility line
 * that ends before the character is none: a line break stands in its place (see
 * `findValueLineEnd`). Nor is a line of a graph with no `;` after the
 * character: the ignored `;` stays the last of its line with the character
 * printed as a space. Not before the title of a heading, where the `;` is
 * dropped only if no such character follows it (see `isBeforeHeadingSuffix`).
 */
function findLinesWithSeparatorAfterIgnoredSemicolon(
  source: Source,
  trimmedLines: ReadonlySet<number>,
  unjoined?: ReadonlySet<number>,
): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const offset of source.ignoredSemicolons) {
    const line = lineStartOf(source, offset)
    // The printed lines follow from the lines that are kept, so these are read
    // as written.
    if (
      unjoined?.has(line) ||
      isDroppedBeforeSeparator(source, offset, writtenReadingOf(source)) ||
      findValueLineEnd(source, offset) !== undefined
    )
      continue
    const end = lineEndOf(source, offset)
    const rest = source.text.slice(offset + 1, end)
    if (
      (rest.includes("\u2028") || rest.includes("\u2029")) &&
      !(
        isGraphSource(source) &&
        !rest.includes(";") &&
        !followsUnclosedDirectiveOnItsLine(source, offset) &&
        findHeadingSuffixAfter(source, offset) === undefined
      ) &&
      !(
        (trimmedLines.has(line) ||
          endsCommonStatement(source, offset) ||
          endsSequenceStatements(source, offset, end)) &&
        holdsSeparatorsOnlyAtItsEnd(source, offset + 1, end)
      )
    ) {
      lines.add(line)
    }
  }
  return lines
}

/** Whether the diagram is a flowchart, a swimlane diagram, or an agentflow. */
function isGraphSource({ root }: Source): boolean {
  const { type } = root.body
  return type === "FlowchartDiagram" || type === "AgentflowDiagram"
}

/**
 * Whether the diagram is a graph and only `;` and whitespace other than U+2028
 * and U+2029 follow `offset` on its line, up to `end`: the printer can then leave out every `;` of the run
 * that ends the line, so that the line rule selects no other one
 * (docs/flowchart.md, Semicolons).
 */
function endsGraphLine(
  source: Source,
  offset: number,
  end: number = lineEndOf(source, offset),
): boolean {
  if (!isGraphSource(source)) return false
  let last = offset
  for (let at = offset + 1; at < end; at++) {
    const character = source.text[at]
    if (character === ";") last = at
    else if (!isWhitespace(character) || isLineSeparator(character)) {
      return false
    }
  }
  // Not `isLastOnItsLine`, which reads the whole of a token that goes on past
  // the line, as the text of an `accDescr` block does: what stands on the line
  // was read here.
  return (
    !statementContinuesAfter(source, last) &&
    !followsKeptSeparator(source, offset)
  )
}

/**
 * Whether a directive that is not closed stands on the line of `offset` before
 * it, or from `lineStart` on. The `;` after one stays, or the directive would
 * take what follows.
 */
function followsUnclosedDirectiveOnItsLine(
  source: Source,
  offset: number,
  lineStart: number = lineStartOf(source, offset),
): boolean {
  return source.root.directives.some(
    ({ closed, range }) => !closed && range[1] > lineStart && range[0] < offset,
  )
}

/** Whether `character` is a `;` or whitespace that ends no line. */
function isSemicolonOrGap(character: string): boolean {
  return character === ";" || (character !== "\n" && isWhitespace(character))
}

/**
 * Whether the `;` at `offset` stands in a graph in a run of `;` and whitespace
 * after a statement that ends its line and holds a U+2028 or U+2029, on a line
 * with no other `;`. The end of the line ends the statement as the `;` did, and
 * with each `;` of the run dropped the line rule ignores none. Not before a
 * comment line, which mermaid.js removes with the character before it
 * (docs/flowchart.md, Semicolons).
 */
function isInLineEndRunWithSeparator(source: Source, offset: number): boolean {
  if (
    !isGraphSource(source) ||
    followsUnclosedDirectiveOnItsLine(source, offset)
  )
    return false
  const end = lineEndOf(source, offset)
  for (let at = offset; at < end; at++) {
    if (!isSemicolonOrGap(source.text[at])) return false
  }
  let from = offset
  while (from > 0 && isSemicolonOrGap(source.text[from - 1])) from--
  const line = lineStartOf(source, offset)
  if (from === line || source.text.slice(line, from).includes(";")) return false
  return (
    Array.from(source.text.slice(from, end)).some(isLineSeparator) &&
    findTriviaAt(source, offset) === undefined &&
    !followsComment(source, from) &&
    !source.root.comments.some(
      (comment) =>
        comment.range[0] > end &&
        source.text.slice(end, comment.range[0]).trim() === "",
    )
  )
}

/**
 * Whether a `;` that stays before closed directives stands before the one at
 * `offset` on its line, with only those between them, so that the line rule
 * would ignore it without the later `;`.
 */
function followsKeptSeparator(source: Source, offset: number): boolean {
  for (let at = lineStartOf(source, offset); at < offset; at++) {
    if (
      source.text[at] === ";" &&
      holdsNoStatement(source, at, offset) &&
      findTriviaBetween(source, at + 1, offset).some(
        ({ type }) => type === "Directive",
      ) &&
      !isDroppedBeforeDirectives(source, at)
    )
      return true
  }
  return false
}

/**
 * Whether the `;` at `offset`, one that the line rule ignores, ends a `style`
 * or `classDef` statement right before a U+2028 or U+2029 and is left out of
 * its line: mermaid.js removes it before it reads the line, and takes no other
 * `;` in its place (docs/compatibility.md, A line that a `;` ends). Before a
 * comment line the `;` stays: mermaid.js removes such a line with the
 * character before it, so the line is read as written with its `;`.
 */
export function isDroppedBeforeSeparator(
  source: Source,
  offset: number,
  reading: LineReading = printedReadingOf(source),
): boolean {
  if (!source.ignoredSemicolons.has(offset)) return false
  let after = offset + 1
  while (isSpaceOrTab(source.text[after])) after++
  return (
    isLineSeparator(source.text[after]) &&
    !source.root.comments.some(
      (comment) =>
        comment.range[0] > after &&
        source.text.slice(after, comment.range[0]).trim() === "",
    ) &&
    endsStyleStatement(source, offset) &&
    !changesIgnoredSemicolonsWithout(source, offset, reading)
  )
}

/** The `title` and accessibility statements and closed blocks of each source. */
const commonStatementsBySource = new WeakMap<Source, readonly Node[]>()

/**
 * Whether no statement stands in `[start, end)` of a line: it holds only
 * whitespace, `;`, and closed directives. A directive is no statement, since
 * mermaid.js removes it before it reads the line.
 */
export function holdsNoStatement(
  source: Source,
  start: number,
  end: number,
): boolean {
  let at = start
  while (at < end) {
    const character = source.text[at]
    const directive =
      character === "%"
        ? findClosedDirectiveRangeStartingAt(source, at)
        : undefined
    if (directive !== undefined) at = directive[1]
    else if (character === ";" || isWhitespace(character)) at++
    else return false
  }
  return true
}

/**
 * Whether the `;` at `offset` stands at the end of a `title`, `accTitle`, or
 * `accDescr` statement, or of the text of a closed `accDescr {` block on one
 * line: no other statement lies between the statement and it on its line, or
 * only the `}` of the block follows it. The text ends before it, so the printer
 * of the text leaves out the whitespace of the line as without the `;`
 * (docs/compatibility.md, Lines that hold a `;`).
 */
function endsCommonStatement(source: Source, offset: number): boolean {
  let statements = commonStatementsBySource.get(source)
  if (statements === undefined) {
    statements = findNodes(
      source.root,
      (node) =>
        node.type.endsWith("TitleStatement") ||
        node.type.endsWith("AccDescrStatement") ||
        (node.type.endsWith("AccDescrBlockStatement") &&
          !("closed" in node && node.closed === false)),
    )
    commonStatementsBySource.set(source, statements)
  }
  const line = lineStartOf(source, offset)
  return statements.some((statement) => {
    const [start, end] = statement.range
    if (statement.type.endsWith("AccDescrBlockStatement"))
      return (
        start < offset &&
        offset < end &&
        !source.text.slice(start, end).includes("\n") &&
        holdsNoStatement(source, offset, end - 1)
      )
    return (
      start < offset &&
      lineStartOf(source, start) === line &&
      holdsNoStatement(source, end, offset)
    )
  })
}

/**
 * Whether the statements of the line of a sequence diagram end before the `;`
 * at `offset`, so that the printer leaves out the whitespace from it to the end
 * of the line at `end`. The text of a `box` goes on after an ignored `;`, and
 * its token holds the U+2028 or U+2029 (docs/sequence.md, Line separators).
 */
function endsSequenceStatements(
  source: Source,
  offset: number,
  end: number,
): boolean {
  return (
    source.root.diagramType === "sequence" &&
    findTokensBetween(source, offset + 1, end).every(
      ({ type }) => type === "Directive",
    )
  )
}

/**
 * Whether the U+2028 and U+2029 in `[start, end)` all stand in the whitespace
 * and the directives at its end, none of them inside a directive, with no
 * comment in the range. Text before that run, which holds no U+2028 or U+2029
 * and no comment (`;` followed by a U+200B and a U+2028), does not keep the
 * line: the printer that leaves out the whitespace at the end of the line
 * leaves out the character, and the line rule reads the same line without it.
 */
function holdsSeparatorsOnlyAtItsEnd(
  source: Source,
  start: number,
  end: number,
): boolean {
  let blanksStart = end
  for (;;) {
    while (blanksStart > start && isWhitespace(source.text[blanksStart - 1]))
      blanksStart--
    const directive = findDirectiveEndingAt(source, blanksStart)
    if (directive === undefined || directive.range[0] < start) break
    const text = source.text.slice(directive.range[0], directive.range[1])
    if (text.includes("\u2028") || text.includes("\u2029")) return false
    blanksStart = directive.range[0]
  }
  const head = source.text.slice(start, blanksStart)
  return (
    !head.includes("\u2028") &&
    !head.includes("\u2029") &&
    findTriviaBetween(source, start, end).every(
      (item) => item.type !== "Comment",
    )
  )
}

/**
 * The lines that a `;` decides the end of: a printer that can drop a `;` drops
 * none on them and keeps their statements together. The `;` that the line rule
 * ignores is removed from the text before mermaid.js reads it, but the line
 * ends where it ends the text of the line (common.md, The `style` and
 * `classDef` lines), and the scan of a directive takes the whitespace after
 * its argument, line breaks included, until a `;` stops it (common.md, Where
 * a directive is). Dropping a `;` changes where a line ends, or which `;` the
 * line rule ignores, on a line that holds
 *
 * - a `;` after a directive that is not closed, with only whitespace between
 *   them: without it, the directive takes the line break and the next line,
 *   except where the text is read alike so (see
 *   `isSpareAfterUnclosedDirective`);
 * - a `;` that the line rule ignores, with only whitespace and directives
 *   between it and another `;`: without the last `;`, the one before it is the
 *   one that the rule ignores;
 * - a `;` that the line rule ignores and, after it, a U+2028 or U+2029: the
 *   rule reads the text up to the character as the line, so the `;` that ends
 *   it is another one when the character is printed as a space.
 *
 * Whether the rule applies to a line also depends on the statements on it, so
 * the line keeps them together.
 *
 * `trimmedLines` are the lines whose printer leaves out the whitespace at the
 * end of the line, a U+2028 or U+2029 included, as the printer of a C4 and of a
 * use case `accTitle:` or `accDescr:` does: a U+2028 or U+2029 that stands, with
 * whitespace and directives, at the end of the line after the `;` is no
 * character that keeps the line, since the line without it is read as the line
 * up to it (docs/compatibility.md, Lines that hold a `;`).
 *
 * On an `unjoined` line the printer replaces the separator with a line break,
 * or keeps the gap that holds it as written, so the `;` still ends the same
 * segment (docs/c4.md, Comments).
 */
export function findLinesEndedBySemicolon(
  source: Source,
  trimmedLines: ReadonlySet<number> = new Set(),
  unjoined?: ReadonlySet<number>,
): ReadonlySet<number> {
  const lines = new Set(
    findLinesWithEndDecidedBySemicolon(source, trimmedLines, unjoined),
  )
  for (const line of findLinesWithIgnoredSemicolonNextToSemicolon(source))
    lines.add(line)
  // A line whose `;` the printer drops with its separators is printed as any.
  for (const line of lines) {
    const first = source.text.indexOf(";", line)
    if (
      first >= 0 &&
      first < lineEndOf(source, line) &&
      isInLineEndRunWithSeparator(source, first)
    )
      lines.delete(line)
  }
  return lines
}

/**
 * The lines of `findLinesEndedBySemicolon` where a `;` decides where the line
 * ends, which the first and the third item of its list name. A printer that
 * never drops a `;`, as those of an ishikawa, a sankey, and a use case
 * diagram, has no
 * reason to print a line as written for the second item: it protects a `;` that
 * dropping would make another `;` the ignored one, and such a printer keeps
 * both of them. Such a printer may keep a line as written for another reason,
 * which is no part of this list (a use case one-line `accDescr { }` block that
 * holds the second item, see `findUsecaseKeptLines`).
 */
export function findLinesWithEndDecidedBySemicolon(
  source: Source,
  trimmedLines: ReadonlySet<number> = new Set(),
  unjoined?: ReadonlySet<number>,
): ReadonlySet<number> {
  const lines = new Set(
    findLinesWithSeparatorAfterIgnoredSemicolon(source, trimmedLines, unjoined),
  )
  for (const token of source.root.tokens) {
    if (token.value !== ";") continue
    const offset = token.range[0]
    if (
      isAfterUnclosedDirective(source, offset) &&
      !isSpareAfterUnclosedDirective(source, offset)
    )
      lines.add(lineStartOf(source, offset))
  }
  return lines
}

const semicolonsInStringsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The `;` that the line rule ignores inside a string: it cuts the string, so
 * the `;`, with those and the directives next to it, stand between two of its
 * fragments, within one node that has no child nodes, such as a string literal
 * or a label. The node, not a quote at the end of a fragment, tells that the two
 * belong together: such a quote need not close the string, as that of an HTML
 * attribute in a flowchart label.
 */
function findSemicolonsInStrings(source: Source): ReadonlySet<number> {
  const cached = semicolonsInStringsBySource.get(source)
  if (cached !== undefined) return cached
  const found = new Set<number>()
  semicolonsInStringsBySource.set(source, found)
  if (source.ignoredSemicolons.size === 0) return found
  for (const { range } of findNodes(
    source.root.body,
    (node) => childrenOf(node).length === 0,
  )) {
    let run: number[] = []
    let followsFragment = false
    for (const token of findTokensBetween(source, range[0], range[1])) {
      if (token.type === "Directive") continue
      if (token.type === "IgnoredSemicolon") {
        if (followsFragment) run.push(token.range[0])
        continue
      }
      followsFragment = token.type === "StringFragment"
      if (followsFragment) for (const offset of run) found.add(offset)
      run = []
    }
  }
  return found
}

/**
 * The lines that hold a `;` that the line rule ignores with only whitespace and
 * directives between it and another `;` before it: without the last `;`, the
 * one before it is the one that the rule ignores, so a printer that can drop
 * the `;` drops none on the line (see `findLinesEndedBySemicolon`).
 */
export function findLinesWithIgnoredSemicolonNextToSemicolon(
  source: Source,
): ReadonlySet<number> {
  const inStrings = findSemicolonsInStrings(source)
  const lines = new Set<number>()
  for (const offset of source.ignoredSemicolons)
    if (
      isNextToSemicolon(source, offset) &&
      !endsCommonStatement(source, offset) &&
      !endsGraphLine(source, offset) &&
      // The whole run goes before the directives that end the line.
      !precedesOnlyHiddenText(source, offset, writtenReadingOf(source)) &&
      // No printer drops a `;` of a string.
      !inStrings.has(offset)
    )
      lines.add(lineStartOf(source, offset))
  return lines
}

/**
 * Whether the text is read without the `;` at `offset`, which follows a
 * directive that is not closed, as it is read with it: the `;` ends its line, a
 * word is the argument of the directive, and either the directive stands alone
 * on its line (flowchart, swimlane, and agentflow diagrams) or the diagram is a
 * venn diagram that reads what follows alike without the line break
 * (docs/flowchart.md, Semicolons; docs/venn.md, Semicolons at the end of a
 * style statement).
 */
function isSpareAfterUnclosedDirective(
  source: Source,
  offset: number,
): boolean {
  const diagram = source.root.body
  if (
    diagram.type !== "FlowchartDiagram" &&
    diagram.type !== "AgentflowDiagram" &&
    diagram.type !== "VennDiagram"
  )
    return false
  if (!isLastOnItsLine(source, offset)) return false
  const directive = source.root.directives.find(
    ({ range }) =>
      range[1] <= offset && source.text.slice(range[1], offset).trim() === "",
  )
  if (directive === undefined || !hasWordArgument(directive)) return false
  if (diagram.type === "VennDiagram")
    return isReadAlikeWithoutLineBreak(source, diagram, offset)
  return (
    source.text
      .slice(lineStartOf(source, directive.range[0]), directive.range[0])
      .trim() === ""
  )
}

/**
 * Whether a venn diagram reads what follows the `;` at `offset` alike on the
 * line of the `;`, where the text without the `;` puts it. It does not where
 * what follows is a `text` without targets, which only the indentation at the
 * start of a line marks, nor where a value on that line holds a `;`, which the
 * line rule would then read on the line of the `;` (docs/venn.md, Semicolons at
 * the end of a style statement).
 */
function isReadAlikeWithoutLineBreak(
  source: Source,
  diagram: VennDiagram,
  offset: number,
): boolean {
  // A word `title` that ends the line takes what follows as its title.
  const last = findTokensBetween(source, lineStartOf(source, offset), offset)
    .filter(
      (token) =>
        token.type !== "Directive" && token.type !== "IgnoredSemicolon",
    )
    .at(-1)
  if (last?.value.toLowerCase() === "title") return false
  const { length } = source.text
  const next = skipBlanks(source, offset + 1, length, isWhitespace)
  // The directives that start there leave no line of their own either: a
  // closed one takes nothing after it, and one that is not closed takes the
  // whitespace after it too.
  let read = next
  for (
    let directive = findDirectiveStartingAt(source, read);
    directive !== undefined;
    directive = findDirectiveStartingAt(source, read)
  ) {
    read = skipBlanks(
      source,
      directive.range[1],
      length,
      directive.closed ? isSpaceOrTab : isWhitespace,
    )
  }
  if (
    diagram.body.some(
      (statement) =>
        statement.range[0] === read &&
        statement.type === "VennTextStatement" &&
        statement.targets === null,
    )
  )
    return false
  return findTokensBetween(source, next, lineEndOf(source, read)).every(
    (token) =>
      token.type === "IgnoredSemicolon" ||
      token.type === "Directive" ||
      !token.value.includes(";"),
  )
}

/** Whether a directive holds one word of ASCII after its name. */
function hasWordArgument({ name, value }: Directive): boolean {
  let rest = value.slice(value.indexOf(name) + name.length).trim()
  if (rest.startsWith(":")) rest = rest.slice(1).trim()
  return rest !== "" && [...rest].every(isWordCharacter)
}

/**
 * Whether only whitespace lies between a directive that is not closed and
 * the character at `offset` on their line.
 */
export function isAfterUnclosedDirective(
  source: Source,
  offset: number,
): boolean {
  let position = offset
  while (position > 0) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined) {
      return source.root.directives.some(
        (candidate) =>
          candidate.range[0] === directive.range[0] && !candidate.closed,
      )
    }
    const character = source.text[position - 1]
    if (character === "\n" || character === "\r" || !isWhitespace(character)) {
      return false
    }
    position--
  }
  return false
}

/**
 * Whether only whitespace and directives lie between the `;` at `offset` and
 * another `;` before it on its line. The directives are removed before the
 * line rule reads the text, so the two `;` are next to each other for it.
 */
export function isNextToSemicolon(source: Source, offset: number): boolean {
  let position = offset
  while (position > 0) {
    const directive = findDirectiveRangeEndingAt(source, position)
    if (directive !== undefined) {
      position = directive[0]
      continue
    }
    const character = source.text[position - 1]
    if (character === ";") return true
    if (character === "\n" || character === "\r" || !isWhitespace(character)) {
      return false
    }
    position--
  }
  return false
}

/**
 * Whether nothing but whitespace precedes `offset` on its line: no token,
 * comment, or directive starts between the start of the line and `offset`. A
 * line also starts where a title or an accessibility line ends before a U+2028
 * or U+2029 (see `JoiningRegion.endsValueLine`).
 */
export function isFirstOnItsLine(source: Source, offset: number): boolean {
  const lineStart = source.joiningRegions.reduce(
    (start, region) =>
      region.endsValueLine && start < region.start && region.start <= offset
        ? region.start
        : start,
    lineStartOf(source, offset),
  )
  return (
    findTokensBetween(source, lineStart, offset).length === 0 &&
    findTriviaBetween(source, lineStart, offset).length === 0
  )
}

/**
 * The comment that starts after `offset`, with only whitespace (line breaks
 * included) and directives between: the `%%` satisfies the second condition of
 * common.md, Comment lines (a character after it that is not `{` or a line
 * terminator). `crossesLineBreak` says whether a line feed, a U+2028, or a
 * U+2029 lies between: the comment starts right after it, whatever the text
 * before it is.
 */
export function findCommentAfter(
  source: Source,
  offset: number,
): { readonly at: number; readonly crossesLineBreak: boolean } | undefined {
  let at = offset
  let crossesLineBreak = false
  while (at < source.text.length) {
    const directive = findTriviaBetween(source, at, at + 1).find(
      (item) => item.type === "Directive",
    )
    if (directive !== undefined) at = directive.range[1]
    else if (isWhitespace(source.text.charAt(at))) {
      if ("\n\r\u2028\u2029".includes(source.text.charAt(at))) {
        crossesLineBreak = true
      }
      at++
    } else break
  }
  const after = source.text.charAt(at + 2)
  return source.text.startsWith("%%", at) &&
    after !== "" &&
    after !== "{" &&
    after !== "\n" &&
    after !== "\r"
    ? { at, crossesLineBreak }
    : undefined
}

/** Whether a comment starts after `offset` (see `findCommentAfter`). */
export function isFollowedByComment(source: Source, offset: number): boolean {
  return findCommentAfter(source, offset) !== undefined
}

/**
 * Whether the text at `offset`, after other text on its line, would be taken
 * by a comment line on a line of its own: a whitespace character that is not a
 * space or a tab (a U+2028, a U+2029, a no-break space, and the others of
 * `isWhitespace`), then whitespace, line breaks, and directives, then a comment
 * (see `isFollowedByComment`). The comment line of mermaid.js starts at the
 * start of a line and takes the whitespace before its `%%`, line breaks
 * included. Where the text stands, after other text, it is read: a U+2028 or
 * U+2029 starts a comment of its own, so the whitespace before it is a name,
 * and any other whitespace character is a name, with the `%%` after it, or a
 * name that ends its line. On a line of its own the text is whitespace before
 * the comment line and no name is read. So a statement that starts there stays
 * on its line (docs/er.md and docs/treeview.md, Statements one per line).
 */
export function becomesCommentLineOnItsOwnLine(
  source: Source,
  offset: number,
): boolean {
  return (
    isWhitespace(source.text.charAt(offset)) &&
    !isFirstOnItsLine(source, offset) &&
    isFollowedByComment(source, offset)
  )
}

/**
 * Whether nothing but whitespace follows the `;` at `offset` on its line, up to
 * `lineEnd`, where the line that is read ends: no
 * token that holds more than whitespace, comment, or directive starts after it
 * before the line ends (a style holds the whitespace after an ignored `;`), and
 * the statement that holds it does not go on with text of its own on a later
 * line (see `statementContinuesAfter`). A `;` that the line rule ignores and
 * that ends its line can be dropped only where it is optional (see
 * `isDroppedSemicolon`).
 */
export function isLastOnItsLine(
  source: Source,
  offset: number,
  lineEnd: number = lineEndOf(source, offset),
): boolean {
  return (
    findTokensBetween(source, offset + 1, lineEnd).every(
      (token) => source.text.slice(...token.range).trim() === "",
    ) &&
    findTriviaBetween(source, offset + 1, lineEnd).length === 0 &&
    !statementContinuesAfter(source, offset)
  )
}

/** The nodes of each source, found once. */
const nodesBySource = new WeakMap<Source, readonly Node[]>()

/**
 * Whether a node is an item that the printer puts on a line of its own: a
 * statement, or a divider of a block (a section: `else`, `and`, `option`).
 */
function isLineItem(node: Node): boolean {
  return node.type.endsWith("Statement") || node.type.endsWith("Section")
}

/** The nodes of the source. */
function nodesOf(source: Source): readonly Node[] {
  let nodes = nodesBySource.get(source)
  if (nodes === undefined) {
    nodes = findNodes(source.root, () => true)
    nodesBySource.set(source, nodes)
  }
  return nodes
}

/** A node and the closest node whose range holds its range. */
interface HeldNode {
  readonly node: Node
  readonly holder: HeldNode | undefined
}

/** The nodes of each source in the order of their starts, found once. */
const heldNodesBySource = new WeakMap<Source, readonly HeldNode[]>()

/**
 * The nodes of the source in the order of their starts, a node before those
 * that it holds, each with its holder.
 */
function heldNodesOf(source: Source): readonly HeldNode[] {
  let heldNodes = heldNodesBySource.get(source)
  if (heldNodes === undefined) {
    const open: HeldNode[] = []
    heldNodes = nodesOf(source)
      .toSorted((a, b) => a.range[0] - b.range[0] || b.range[1] - a.range[1])
      .map((node) => {
        let holder = open.at(-1)
        while (holder !== undefined && holder.node.range[1] <= node.range[0]) {
          open.pop()
          holder = open.at(-1)
        }
        const held = { node, holder }
        open.push(held)
        return held
      })
    heldNodesBySource.set(source, heldNodes)
  }
  return heldNodes
}

/**
 * The nodes whose ranges hold `offset`, the innermost first. They are the last
 * node that starts at or before `offset` and its holders, so that a `;` costs
 * no walk over the whole tree.
 */
export function nodesAt(source: Source, offset: number): Node[] {
  const heldNodes = heldNodesOf(source)
  const after = findFirstIndex(heldNodes, ({ node }) => node.range[0] > offset)
  const found: Node[] = []
  let held = after === 0 ? undefined : heldNodes[after - 1]
  while (held !== undefined) {
    if (offset < held.node.range[1]) found.push(held.node)
    held = held.holder
  }
  return found
}

/** The innermost statement that holds `offset`, if one does. */
export function findHoldingStatement(
  source: Source,
  offset: number,
): Node | undefined {
  return nodesAt(source, offset).find((node) => node.type.endsWith("Statement"))
}

/**
 * Whether the statement that holds the `;` at `offset` goes on after the end
 * of its line, with a value of its own: a value that stands on a later line,
 * as the text of `accTitle:;` and of `title;` does. The `;` then is not at the
 * end of its statement: the printer joins the later line, or keeps it, so the
 * `;` stands between the text of the statement, on the line of the trigger
 * that makes the line rule ignore it, and is no `;` to drop. What follows the
 * line may also be a statement of its own (the body of a block) or the word
 * that closes the statement (`end`), which are no values of the statement.
 */
function statementContinuesAfter(source: Source, offset: number): boolean {
  const holder = findHoldingStatement(source, offset)
  if (holder === undefined) return false
  const lineEnd = lineEndOf(source, offset)
  if (holder.range[1] <= lineEnd) return false
  let next = lineEnd
  while (next < holder.range[1]) {
    const read = skipRemoved(source, next)
    if (read !== next) next = read
    else if (isWhitespace(source.text[next])) next++
    else break
  }
  if (next >= holder.range[1]) return false
  const start = holder.range[0]
  const end = holder.range[1]
  const reached = nodesAt(source, next).filter(
    (node) => node !== holder && node.range[1] <= end,
  )
  // A statement of its own, or a divider of a block (`else`, `and`, `option`),
  // that holds the next text is no value of the holder.
  if (reached.some((node) => isLineItem(node) && start <= node.range[0]))
    return false
  // A value of the holder that starts on a later line and reaches the text:
  // its range may begin with the whitespace before the text.
  return reached.some((node) => lineEnd <= node.range[0])
}

/**
 * Whether a U+2028 or U+2029 stands before the `;` at `offset`, with at most
 * spaces and tabs between them and some text that mermaid.js removes (a
 * comment line, say). The character ends no line for the line rule, and the
 * `;` stays where it is: with the `;` and the character dropped, a second
 * formatting would read the line differently. A `;` right after the
 * character is dropped with it (docs/treemap.md, Semicolons).
 */
function followsLineSeparator(source: Source, offset: number): boolean {
  let position = offset
  let crossedRemoved = false
  while (position > 0) {
    const before = previousRead(source, position)
    if (before < 0) return false
    if (before !== position - 1) crossedRemoved = true
    const character = source.text[before]
    if (character === "\u2028" || character === "\u2029") return crossedRemoved
    if (!isSpaceOrTab(character)) return false
    position = before
  }
  return false
}

/**
 * Whether a character is part of the whitespace before a `;` of a `classDef`
 * or `style` statement: whitespace, and a line feed only where the statement
 * reads through line feeds.
 */
function continuesWhitespaceRun(
  character: string,
  readsLineFeeds: boolean,
): boolean {
  return isWhitespace(character) && (readsLineFeeds || character !== "\n")
}

/**
 * Whether whitespace that stands after a U+2028 or U+2029 before the `;` of a
 * `classDef` or `style` statement is no text of the style: a space or a tab,
 * and in an ER diagram a vertical tab and a form feed too, which its Db leaves
 * out there.
 */
function isTrimmedAfterSeparator(character: string, bodyType: string): boolean {
  return (
    isSpaceOrTab(character) ||
    (bodyType === "ErDiagram" &&
      (character === "\u000b" || character === "\u000c"))
  )
}

/** A U+2028 or U+2029 before the `;` of a `classDef` or `style` statement. */
interface SeparatorBeforeTerminator {
  /** The offset of the first U+2028 or U+2029 of the whitespace before the `;`. */
  readonly separator: number
  /**
   * Whether nothing but U+2028, U+2029, spaces, and tabs stands between that
   * character and the `;`.
   */
  readonly narrow: boolean
  /** Whether text that mermaid.js reads follows the removed comment line. */
  readonly followed: boolean
}

/**
 * The first U+2028 or U+2029 of the whitespace right before the `;` at
 * `offset`, where a removed comment line follows the line of that `;` and the
 * `;` ends a `classDef` or `style` statement, or undefined. The `^` that
 * removes a comment line matches after such a character, and its `\s*` takes
 * the whitespace up to the line feed, so without the `;` the comment line, the
 * whitespace, and the line feed go: the style continues with the text after
 * them, and it loses the whitespace that it held after the character
 * (diagrams/er.md, The style context; common.md, Comment lines). Where no text
 * follows the comment line, nothing continues, and the `;` is needed only for
 * the whitespace after the character that is no space or tab and stands on the
 * line of the style. The character must stand on that line too: a line feed
 * before it ends the style.
 * Use the source's comment regions, which already distinguish indentation,
 * blank lines, directives, and a bare `%%`. A directive before the comment, on
 * its line or on lines of its own after the style, belongs to that region:
 * the directive lines are removed with it.
 */
function findSeparatorBeforeCommentTerminator(
  source: Source,
  offset: number,
): SeparatorBeforeTerminator | undefined {
  const bodyType = source.root.body.type
  const lineFeed = source.text.indexOf("\n", offset)
  if (lineFeed < 0) return undefined
  const region = source.commentRegions.find(([start]) => start === lineFeed + 1)
  if (region === undefined) return undefined
  const comment = findTriviaBetween(source, region[0], region[1]).find(
    (item) => item.type === "Comment",
  )
  if (comment === undefined) return undefined
  const readsLineFeeds =
    bodyType === "FlowchartDiagram" || bodyType === "AgentflowDiagram"
  let runStart = offset
  while (
    runStart > 0 &&
    continuesWhitespaceRun(source.text[runStart - 1], readsLineFeeds)
  )
    runStart--
  let separator = -1
  for (let at = runStart; at < offset && separator < 0; at++) {
    const character = source.text[at]
    if (character === "\u2028" || character === "\u2029") separator = at
    else if (character === "\n") return undefined
  }
  if (separator < 0 || !endsStyleStatement(source, offset)) return undefined
  let narrow = true
  let loses = false
  let endsStyle = false
  for (let at = separator + 1; at < offset; at++) {
    const character = source.text[at]
    if (character === "\n") endsStyle = true
    if (
      character !== "\u2028" &&
      character !== "\u2029" &&
      !isTrimmedAfterSeparator(character, bodyType)
    )
      narrow = false
    // What stands after a line feed is no text of the style.
    if (!endsStyle && !isTrimmedAfterSeparator(character, bodyType))
      loses = true
  }
  const followed = textRead(source, region[1], source.text.length).trim() !== ""
  return followed || loses ? { separator, narrow, followed } : undefined
}

/**
 * Whether a `;` stands from `from` to `to` outside the closed directives, which
 * are removed before the line rule is applied.
 */
function holdsSemicolonOutsideDirectives(
  source: Source,
  from: number,
  to: number,
): boolean {
  let at = from
  while (at < to) {
    const directive =
      source.text[at] === "%"
        ? findClosedDirectiveRangeStartingAt(source, at)
        : undefined
    if (directive !== undefined) at = directive[1]
    else if (source.text[at] === ";") return true
    else at++
  }
  return false
}

/**
 * The first and the last `;` of those that only spaces and tabs part from the
 * `;` at `offset`.
 */
function findRun({ text }: Source, offset: number): [number, number] {
  let first = offset
  for (let at = offset - 1; at >= 0; at--) {
    if (text[at] === ";") first = at
    else if (!isSpaceOrTab(text[at])) break
  }
  let last = offset
  for (let at = offset + 1; at < text.length; at++) {
    if (text[at] === ";") last = at
    else if (!isSpaceOrTab(text[at])) break
  }
  return [first, last]
}

/** Whether the line rule ignores every `;` of `[from, to]`. */
function ignoresEverySemicolon(
  { text, ignoredSemicolons }: Source,
  from: number,
  to: number,
): boolean {
  for (let at = from; at <= to; at++)
    if (text[at] === ";" && !ignoredSemicolons.has(at)) return false
  return true
}

/**
 * Whether only hidden text follows the ignored `;` at `offset`, and mermaid.js
 * reads the same text without it (common.md, The `style` and `classDef`
 * lines): closed directives after nodes and links in a graph, and closed
 * directives or a `%%` comment after a `classDef` or `style` statement. The
 * `;` is the only one of its line but, in a graph, for a run that only spaces
 * and tabs part, which goes as a whole: the `;` before it, and those after it
 * that the line rule ignores too. A run is counted outside the directives,
 * which are removed before the line rule is applied; beside a single `;`, one
 * inside a directive keeps it (docs/compatibility.md, Lines that hold a `;`).
 * Not in an ER diagram, where the style goes on over the next line without the
 * `;` (docs/er.md). The line is that of `reading`.
 */
function precedesOnlyHiddenText(
  source: Source,
  offset: number,
  reading: LineReading,
): boolean {
  const start = reading.startOf(offset)
  const end = reading.endOf(offset)
  // A run of `;` that only spaces and tabs part ends the statement as one.
  const [first, last] = findRun(source, offset)
  const isRun = first < last
  const rest = source.text.slice(last + 1, end).trim()

  /** Whether a `;` that counts stands from `from` to `to`. */
  function holdsSemicolon(from: number, to: number): boolean {
    return isRun
      ? holdsSemicolonOutsideDirectives(source, from, to)
      : source.text.slice(from, to).includes(";")
  }

  return (
    source.root.body.type !== "ErDiagram" &&
    rest.startsWith("%%") &&
    ignoresEverySemicolon(source, offset, last) &&
    !holdsSemicolon(last + 1, end) &&
    !holdsSemicolon(start, first) &&
    ((isGraphSource(source) &&
      endsVertexStatement(source, first) &&
      !followsWordReadWithLineBreaks(source, first) &&
      holdsNoStatement(source, offset, end)) ||
      (!isRun && endsStyleStatement(source, offset)))
  )
}

/**
 * Whether the text before the `;` at `offset` in a graph ends with a word after
 * which the lexer can read a line break with the word (see
 * `wordsReadWithLineBreaks`). The `end` that closes a block is no such word.
 */
export function followsWordReadWithLineBreaks(
  source: Source,
  offset: number,
): boolean {
  const statement = findStatementEndingOnLine(source, offset)
  if (statement !== undefined && "body" in statement) return false
  return followsWord(
    source,
    offset,
    source.root.body.type === "AgentflowDiagram"
      ? agentflowWordsReadWithLineBreaks
      : flowchartWordsReadWithLineBreaks,
  )
}

/** Whether a statement of nodes and links ends before the `;` at `offset`. */
function endsVertexStatement(source: Source, offset: number): boolean {
  const statement = findStatementEndingOnLine(source, offset)
  return statement?.type.endsWith("VertexStatement") === true
}

/**
 * The statement that ends on the line of `offset` with only whitespace and
 * closed directives between its end and `offset`, or undefined where no
 * statement does. The whitespace can be any that does not end the line with a
 * line feed, such as a U+2028, which the printer prints as a space before a
 * `;`. mermaid.js removes the directives before it reads the line.
 */
function findStatementEndingOnLine(source: Source, offset: number) {
  let end = offset
  for (;;) {
    const directive = findDirectiveEndingAt(source, end)
    if (directive?.type === "Directive" && directive.closed)
      end = directive.range[0]
    else if (
      source.text[end - 1] !== "\n" &&
      isWhitespace(source.text[end - 1])
    )
      end--
    else break
  }
  const statement = findHoldingStatement(source, end - 1)
  return statement?.range[1] === end ? statement : undefined
}

/**
 * Keep the style terminator when removing it would change what mermaid.js
 * reads after a removed comment line (see
 * `findSeparatorBeforeCommentTerminator`), with the characters before it kept
 * as written. An ER diagram drops a U+2028 or U+2029 with the terminator where
 * text follows the comment line and nothing but U+2028, U+2029, spaces, and
 * tabs stands after the first of them, and keeps the terminator otherwise (see
 * `findSeparatorDroppedWithTerminator`).
 */
function keepsStyleTerminatorBeforeComment(
  source: Source,
  offset: number,
): boolean {
  const bodyType = source.root.body.type
  if (
    bodyType !== "ErDiagram" &&
    bodyType !== "FlowchartDiagram" &&
    bodyType !== "AgentflowDiagram" &&
    bodyType !== "TreemapDiagram"
  )
    return false
  const found = findSeparatorBeforeCommentTerminator(source, offset)
  return (
    found !== undefined &&
    (bodyType !== "ErDiagram" || !found.narrow || !found.followed)
  )
}

/**
 * The offset of the first U+2028 or U+2029 that an ER diagram drops with the
 * `;` at `offset`, which ends a `classDef` or `style` statement and stands
 * before a removed comment line, or -1: the `;` alone cannot be dropped there
 * (see `findSeparatorBeforeCommentTerminator`), and the character alone cannot,
 * since it would end the style (docs/er.md, Semicolons at the end of a style
 * statement). Where other whitespace stands after the character, the `;` stays.
 */
export function findSeparatorDroppedWithTerminator(
  source: Source,
  offset: number,
): number {
  return source.root.body.type === "ErDiagram" &&
    isDroppedSemicolon(source, offset)
    ? (findSeparatorBeforeCommentTerminator(source, offset)?.separator ??
        findSeparatorBeforeTerminator(source, offset))
    : -1
}

/**
 * The first U+2028 or U+2029 of the whitespace right before the `;` at
 * `offset` of an ER `classDef` or `style` statement, or -1: where nothing but
 * U+2028, U+2029, spaces, tabs, vertical tabs, and form feeds stands between it
 * and the `;`, and no line feed lies in the whitespace. The `;` is dropped, no
 * comment line that mermaid.js removes follows it (see
 * `findSeparatorBeforeCommentTerminator`), and the character is no text of the
 * style that the figure needs: it is dropped with the `;` (docs/er.md,
 * Semicolons at the end of a style statement).
 */
function findSeparatorBeforeTerminator(source: Source, offset: number): number {
  let separator = -1
  for (let at = offset - 1; at >= 0; at--) {
    const character = source.text[at]
    if (character === "\u2028" || character === "\u2029") separator = at
    else if (!isTrimmedAfterSeparator(character, "ErDiagram")) break
  }
  return separator
}

/**
 * The first U+2028 or U+2029 of the whitespace that ends the line of the last
 * style, which runs from `start` to `end`, of an ER `classDef` or `style`
 * statement that no `;` ends, or -1: nothing but U+2028, U+2029, spaces, tabs,
 * vertical tabs, and form feeds stands between it and the line feed. mermaid.js
 * keeps the character in the text of the style, and the figure is the same
 * without it, so it is dropped where it ends the style. The line stays as
 * written where dropping the character could change what mermaid.js reads: the
 * style takes text after the line feed (a comment line with a statement after
 * it, or whitespace between the character and the line feed, joins the next
 * line to the style), and where a directive, or a comment other than one that
 * `leavesNoTextOfTheStyleAfter` names, follows the character on its line.
 * Other whitespace, such as a no-break space, is text of the style, and so is a
 * `;` that the style holds: the line rule may read it (docs/er.md, Semicolons
 * at the end of a style statement).
 */
export function findSeparatorEndingStyle(
  source: Source,
  start: number,
  end: number,
): number {
  if (source.text.slice(start, end).includes(";")) return -1
  let lineEnd = start
  while (lineEnd < source.text.length && !isAtLineEnd(source, lineEnd))
    lineEnd++
  if (lineEnd > end && !leavesNoTextOfTheStyleAfter(source, end, lineEnd))
    return -1
  if (lineEnd < end && textRead(source, lineEnd, end).trim() !== "") return -1
  return findSeparatorRunStart(source, start, Math.min(end, lineEnd))
}

/**
 * Whether the character can be dropped from a style that text follows on its
 * line, from `end` to the end of the line at `lineEnd`: whitespace only, or one
 * character followed by a comment that only comment lines and blank lines
 * follow, or a closed directive that touches the character and ends its line,
 * in a statement that names no entity with attributes. Any other comment or
 * directive stays where it is written, with the character: mermaid.js keeps
 * the character in the text of the style, and the style attribute of the
 * figure can hold it (docs/er.md, Semicolons at the end of a style statement).
 */
function leavesNoTextOfTheStyleAfter(
  source: Source,
  end: number,
  lineEnd: number,
): boolean {
  if (source.text.slice(end, lineEnd).trim() === "") return true
  const leaves =
    holdsOneTouchingDirective(source, end) ||
    source.joiningRegions.some(
      (region) =>
        !region.hasTextAfter &&
        end <= region.comment.range[0] &&
        source.text.slice(end, region.comment.range[0]).trim() === "" &&
        holdsOneSeparator(source, end, region.comment.range[0]),
    )
  if (!leaves) return false
  // The ranges are those of statements, in the order of the text, so the only
  // one that can hold `end` is the first that does not end before it. A search
  // keeps many such statements from taking time in the square of their number.
  const ranges = findStylesOfEntitiesWithAttributes(source)
  const range = ranges[findFirstIndex(ranges, ([, to]) => to >= end)]
  return range === undefined || range[0] >= end
}

/**
 * Whether one closed directive stands right after the U+2028 or U+2029 before
 * `end` and ends its line, with no whitespace before the characters and no
 * comment after it. mermaid.js removes the directive, so the style ends right
 * before the line break with the characters and without them. Two directives
 * are printed with a space between them, and a comment after the directive is
 * printed with one before it, and either would end the style in whitespace,
 * which takes the next line into it.
 */
function holdsOneTouchingDirective(source: Source, end: number): boolean {
  const last = source.text[end - 1]
  if (last !== "\u2028" && last !== "\u2029") return false
  const separator = findSeparatorRunStart(source, 0, end)
  if (isWhitespace(source.text.charAt(separator - 1))) return false
  const item = findTriviaAt(source, end)
  return (
    isClosedDirective(item) &&
    item?.range[0] === end &&
    isAtLineEnd(source, item.range[1]) &&
    findCommentAfter(source, end) === undefined
  )
}

/**
 * Whether one U+2028 or U+2029, not two, stands in the whitespace that runs
 * from before `end` to the comment at `comment`.
 */
function holdsOneSeparator(
  source: Source,
  end: number,
  comment: number,
): boolean {
  const first = findSeparatorRunStart(source, 0, end)
  if (first < 0) return false
  const run = source.text.slice(first, comment)
  const rest = run.slice(1)
  return !rest.includes("\u2028") && !rest.includes("\u2029")
}

/** The ranges of `findStylesOfEntitiesWithAttributes` of each source. */
const stylesOfAttributesBySource = new WeakMap<Source, readonly Range[]>()

/**
 * The ranges of the `style` statements of an ER diagram that name an entity
 * with attributes. mermaid.js holds a U+2028 or U+2029 that ends such a style
 * in the style of the groups around the box of the entity, also where the text
 * ends after it, so the character changes what the SVG holds (docs/er.md,
 * Semicolons at the end of a style statement).
 */
function findStylesOfEntitiesWithAttributes(source: Source): readonly Range[] {
  const cached = stylesOfAttributesBySource.get(source)
  if (cached !== undefined) return cached
  const names = new Set<string>()
  for (const node of nodesOf(source)) {
    if (
      node.type === "ErEntityStatement" &&
      node.attributes?.some((item) => item.type === "ErAttribute") === true
    ) {
      names.add(
        node.name.type === "ErIdentifier" ? node.name.name : node.name.value,
      )
    }
  }
  const ranges = nodesOf(source)
    .filter(
      (node) =>
        node.type === "ErStyleStatement" &&
        node.entities.some((entity) => names.has(entity.name)),
    )
    .map((node) => node.range)
  stylesOfAttributesBySource.set(source, ranges)
  return ranges
}

/**
 * The `;` that ends the ER `classDef` or `style` statement that ends at
 * `statementEnd`: a `;` of the statement, or one that the line rule ignores
 * right after it; -1 where no `;` ends it.
 */
export function findStyleTerminator(
  source: Source,
  statementEnd: number,
): number {
  const unit = findTokenEndingBefore(source, statementEnd)
  if (unit?.value === ";") return unit.range[0]
  return source.ignoredSemicolons.has(statementEnd) ? statementEnd : -1
}

/**
 * The first U+2028 or U+2029 of the run of U+2028, U+2029, spaces, tabs,
 * vertical tabs, and form feeds that ends at `end`, or -1. The last style of
 * an ER `classDef` or `style` statement whose `;` the printer drops ends in
 * such a run where no other whitespace follows the character in its range, and
 * the printer drops the character with it (see `findSeparatorEndingStyle`).
 */
export function findSeparatorRunStart(
  source: Source,
  start: number,
  end: number,
): number {
  let separator = -1
  for (let at = end - 1; at >= start; at--) {
    const character = source.text[at]
    if (character === "\u2028" || character === "\u2029") separator = at
    else if (!isTrimmedAfterSeparator(character, "ErDiagram")) break
  }
  return separator
}

/**
 * Whether the printer drops the `;` at `offset`: one that the line rule ignores
 * at the end of its line, or right before a U+2028 or U+2029 (see
 * `isDroppedBeforeSeparator`), which is dropped as a `;` that separates
 * statements is, since mermaid.js removes it from the text, and the `;` that
 * ends a `classDef` or `style` statement (see `styleSemicolonsOf`). A `;` that
 * `findTextLineSemicolons` finds is dropped also where one of the following
 * holds. Not one right after a comment: with whitespace after it, the `;` lies
 * inside the comment, which is printed as written, and a `;` that was dropped
 * only when it stands outside the comment would make a second formatting differ
 * from the first (ast.md, Comment). Not one in a diagram type where no `;`
 * separates statements, unless it ends such a statement: there the line that
 * holds it is kept as written, with the `;`. Required punctuation is never
 * dropped, including selected semicolons in a diagram with required terminators
 * (see `semicolonRulesOf`). A style terminator after U+2028 or U+2029 stays
 * before a removed comment line with text after it: otherwise the style takes
 * that text (diagrams/er.md, The style context). `reading` is the lines that
 * are read: those that the printer prints, unless the caller decides what those
 * are (see `keepsClosingOnItsLine`).
 */
export function isDroppedSemicolon(
  source: Source,
  offset: number,
  reading: LineReading = printedReadingOf(source),
): boolean {
  // Gaps ask about every item: a comment or a directive is answered here,
  // without reading its line.
  if (source.text[offset] !== ";") return false
  if (isLeftByMovedBlocks(source, offset)) return true
  const { ignored } = reading
  if (findTextLineSemicolons(source).has(offset)) return true
  if (isSemicolonBetweenTreeviewRows(source, offset)) return true
  if (
    !(
      isLastOnItsLine(source, offset, reading.endOf(offset)) ||
      isDroppedBeforeSeparator(source, offset, reading) ||
      (ignored.has(offset) &&
        (precedesOnlyHiddenText(source, offset, reading) ||
          endsGraphLine(source, offset, reading.endOf(offset)) ||
          isInLineEndRunWithSeparator(source, offset) ||
          isBeforeHeadingSuffix(source, offset, reading)))
    ) ||
    followsComment(source, offset) ||
    followsLineSeparator(source, offset) ||
    separatesDirectionFromValue(source, offset) ||
    keepsStyleTerminatorBeforeComment(source, offset)
  ) {
    return false
  }
  if (staysForEarlierSemicolon(source, offset, reading)) return false
  const { kind } = semicolonRulesOf(source)
  if (ignored.has(offset)) {
    return (
      kind === "separators" ||
      (kind === "text" &&
        (endsStyleStatement(source, offset) ||
          closesBlock(source, offset, reading) ||
          isLoneRemovedAtLineEnd(source, offset, reading.endOf(offset))))
    )
  }
  return kind === "text" && styleSemicolonsOf(source).terminators.has(offset)
}

const typesDroppingLoneRemoved = new Set<Node["type"]>([
  "ClassDiagram",
  "PacketDiagram",
  "RadarDiagram",
  "StateDiagram",
])

/**
 * Whether, in a diagram of one of `typesDroppingLoneRemoved`, only spaces and
 * tabs follow the `;` at `offset`, which the line rule ignores, up to `end`,
 * and no other `;` stands on its line. mermaid.js removes it before it reads
 * the line, so the line without it is what it reads. Not one that ends a title,
 * an accessibility line, or a description block, and not one after a state alias
 * whose second description holds a `#` (docs/compatibility.md, Lines that hold a
 * `;`).
 */
function isLoneRemovedAtLineEnd(
  source: Source,
  offset: number,
  end: number,
): boolean {
  const { body } = source.root
  if (!typesDroppingLoneRemoved.has(body.type)) return false
  const line = lineStartOf(source, offset)
  const tokens = findTokensBetween(source, body.range[0], offset)
  // The last token of the statement: directives after it are not part of it.
  const before = tokens.findLast(({ type }) => type !== "Directive")
  if (
    before !== undefined &&
    nodesAt(source, before.range[0]).some(
      (node) =>
        // A title, an accessibility line, and a description block, also on
        // the line of its `}`, have rules of their own for this `;`
        // (docs/compatibility.md, Lines that hold a `;`).
        node.type.endsWith("TitleStatement") ||
        node.type.includes("AccDescr") ||
        // A space before a `#` in the second description of an alias is
        // drawn (docs/state.md, Aliases), so that `;` keeps the line as
        // written.
        (node.type === "StateAliasDefinitionStatement" &&
          node.secondDescription !== null &&
          source.text.slice(...node.secondDescription.range).includes("#")),
    )
  )
    return false
  for (let at = offset + 1; at < end; at++) {
    if (source.text[at] !== " " && source.text[at] !== "\t") return false
  }
  for (let at = line; at < offset; at++) {
    // The `;` of a description block stays on a line of the block, so it is
    // not on the line of this statement as printed.
    if (
      source.text[at] === ";" &&
      !nodesAt(source, at).some(({ type }) =>
        type.endsWith("AccDescrBlockStatement"),
      )
    )
      return false
  }
  // The statements after the colon of a radar header start on a line below it,
  // so a directive before the colon is not on the line of this `;` as printed.
  const colon = tokens.find(({ type }) => type === "Punctuator")
  const lineStart =
    body.type === "RadarDiagram" && colon?.value === ":"
      ? Math.max(line, colon.range[1])
      : line
  return (
    !followsUnclosedDirectiveOnItsLine(source, offset, lineStart) &&
    !changesIgnoredSemicolonsWithout(source, offset)
  )
}

/**
 * Whether the `;` at `offset` is one that the line rule ignores, the only one
 * of its line, after a closed directive and between two nodes of a treeView:
 * the split form with it is drawn differently, and mermaid.js removes it before
 * it reads the line, so it is left out and the nodes go to lines of their own
 * (docs/treeview.md, Statements one per line).
 */
function isSemicolonBetweenTreeviewRows(
  source: Source,
  offset: number,
): boolean {
  if (
    source.root.body.type !== "TreeviewDiagram" ||
    !source.ignoredSemicolons.has(offset)
  )
    return false
  const start = lineStartOf(source, offset)
  const end = lineEndOf(source, offset)
  const line = source.text.slice(start, end)
  if (
    line.indexOf(";") !== line.lastIndexOf(";") ||
    line.includes("\u2028") ||
    line.includes("\u2029")
  )
    return false
  let before = offset
  while (isSpaceOrTab(source.text[before - 1])) before--
  const directive = findDirectiveEndingAt(source, before)
  if (directive === undefined || !isClosedDirective(directive)) return false
  let after = offset + 1
  while (isSpaceOrTab(source.text[after])) after++
  return (
    after < end && source.text.slice(start, directive.range[0]).trim() !== ""
  )
}

/**
 * The `;` between the keyword of the accessibility line `node` and its `:`,
 * which the line rule ignores and which is the only one of its line: mermaid.js
 * removes it before it reads the line, and without it no `;` is left that the
 * rule could read otherwise (docs/compatibility.md, Lines that hold a `;`).
 */
function findSemicolonBeforeColon(
  source: Source,
  node: Node,
): number | undefined {
  const keyword = ["accTitle", "accDescr"].find((word) =>
    source.text.startsWith(word, node.range[0]),
  )
  if (keyword === undefined) return undefined
  let semicolon = node.range[0] + keyword.length
  while (isSpaceOrTab(source.text[semicolon])) semicolon++
  if (!source.ignoredSemicolons.has(semicolon)) return undefined
  let colon = semicolon + 1
  while (isSpaceOrTab(source.text[colon])) colon++
  const line = source.text.slice(
    lineStartOf(source, semicolon),
    lineEndOf(source, semicolon),
  )
  return source.text[colon] === ":" &&
    line.indexOf(";") === line.lastIndexOf(";")
    ? semicolon
    : undefined
}

/**
 * The titles that keep a whitespace character other than a space or a tab at
 * their end, where the other title and accessibility lines leave it out
 * (docs/compatibility.md, Texts after a keyword that are drawn the same).
 */
const titlesKeepingEndWhitespace = new Set<Node["type"]>([
  "GanttTitleStatement",
  "JourneyTitleStatement",
  "SequenceTitleStatement",
  "TimelineTitleStatement",
])

/** The diagram types whose lines a U+2028 or U+2029 ends. */
const bodiesEndingLinesAtSeparators = new Set<Node["type"]>([
  "C4Diagram",
  "UsecaseDiagram",
])

const findLastBeforeWhitespace = lastOffsetReader(isWhitespace)

const findLastBeforeSpacesAndTabs = lastOffsetReader(isSpaceOrTab)

/**
 * A reader of the offset of the last character before `end` that `isLeftOut`
 * does not tell and that is no part of a closed directive. Each statement of a
 * line asks about the end of that line, so the characters before one end are
 * walked once: walking them for each statement would take time in the square of
 * the length of a line with many statements and a long stretch at its end.
 */
function lastOffsetReader(
  isLeftOut: (character: string) => boolean,
): (source: Source, end: number) => number {
  return readOnceEach((source: Source, end: number) => {
    let offset = end - 1
    for (;;) {
      while (isLeftOut(source.text[offset])) offset--
      const directive = findClosedDirectiveRangeEndingAt(source, offset + 1)
      if (directive === undefined) return offset
      offset = directive[0] - 1
    }
  })
}

/** The `;` that `findTextLineSemicolons` found, of each source. */
const textLineSemicolonsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The `;` that the line rule ignores at the end of a title or accessibility
 * line, which are not printed (docs/compatibility.md, A `;` at the end of a
 * title or accessibility line): the rule matches within the statement, it
 * ignores no other `;` of the line without this one, and no `%%` stands before
 * it within the statement. The rule is read from the text, since the tree holds
 * such a `;` in a comment where a `#` starts one before it and whitespace
 * follows it. A description block on one line is printed as such a line, so the
 * `;` that ends its text is decided here too, or by the printer of the block
 * with `isLeftOutSemicolon`.
 */
export function findTextLineSemicolons(source: Source): ReadonlySet<number> {
  let found = textLineSemicolonsBySource.get(source)
  if (found === undefined) {
    const semicolons = new Set<number>()
    walk(source.root.body, (node) => {
      // A C4 `accDescription` is an accessibility line under another name.
      const isLine =
        isTextLine(node) ||
        node.type === "C4AccDescriptionStatement" ||
        (node.type.endsWith("AccDescrBlockStatement") &&
          endsOnTheLineOfItsText(source.text.slice(...node.range)))
      if (!isLine) return
      const start = lineStartOf(source, node.range[1])
      const beforeColon = findSemicolonBeforeColon(source, node)
      if (beforeColon !== undefined) semicolons.add(beforeColon)
      if (node.type === "ErAccDescrBlockStatement") {
        // A block after a statement on its line is printed on a line of its
        // own, which the `;` in it must not stop. A `;` that the line rule
        // reads in the line as written is part of the text and stays.
        const last = findLastBeforeWhitespace(source, node.range[1] - 1)
        if (
          source.ignoredSemicolons.has(last) &&
          holdsStatementBefore(source, node.range[0]) &&
          isLeftOutSemicolon(source, node.range[0], last, node.range[0])
        )
          semicolons.add(last)
      }
      // C4 and use case end a line at a U+2028 or U+2029, which they can print
      // as a line break, so the line ends there as printed. A use case
      // statement can hold that character as its last one. In every type the
      // line ends before a comment line that goes to a line of its own.
      const end =
        findSeparatorBeforeLastComment(source, start) ??
        (bodiesEndingLinesAtSeparators.has(source.root.body.type)
          ? lineEndOf(source, node.range[1] - 1, true)
          : lineEndOf(source, node.range[1]))
      const keepsEnd = titlesKeepingEndWhitespace.has(node.type)
      const isLeftOut = keepsEnd ? isSpaceOrTab : isWhitespace
      const findLast = keepsEnd
        ? findLastBeforeSpacesAndTabs
        : findLastBeforeWhitespace
      // Closed directives, which mermaid.js removes before it applies the
      // rule, may follow the `;` on its line.
      let offset = findLast(source, end)
      // A `;` ends the block, and the title of an xychart, which the printed
      // line can end after.
      if (
        node.type.endsWith("AccDescrBlockStatement") ||
        node.type === "XychartTitleStatement"
      )
        offset =
          findSeparatorBeforeDirectives(source, node, isLeftOut) ?? offset
      // The `;` ends this statement, not a later one of the line, and it does
      // not stand after a comment: it is in the statement, or right after it.
      const between = source.text.slice(node.range[1], offset).trimStart()
      if (
        between === "" &&
        isLeftOutSemicolon(source, node.range[0], offset, start)
      )
        semicolons.add(offset)
    })
    found = semicolons
    textLineSemicolonsBySource.set(source, found)
  }
  return found
}

/** Whether anything but directives stands before `offset` on its line. */
function holdsStatementBefore(source: Source, offset: number): boolean {
  return findTokensBetween(source, lineStartOf(source, offset), offset).some(
    (token) => token.type !== "Directive",
  )
}

/**
 * Whether the `;` at `offset`, which ends the statement that starts at
 * `statementStart` on the line that starts at `lineStart`, is not printed (see
 * `findTextLineSemicolons`). The printer of a description block asks it of the
 * `;` that ends its text, where the block is printed as such a line.
 */
export function isLeftOutSemicolon(
  source: Source,
  statementStart: number,
  offset: number,
  lineStart: number,
): boolean {
  return (
    source.text[offset] === ";" &&
    offset >= statementStart &&
    !source.text.slice(statementStart, offset).includes("%%") &&
    // The rule matches in the statement itself: a `style` of an earlier
    // statement, or in a directive, leaves the `;` as written.
    ignoredSemicolonsIn(
      readSegments(source, statementStart, offset + 1),
    ).includes(offset) &&
    !followsLineSeparator(source, offset) &&
    !separatesDirectionFromValue(source, offset) &&
    !keepsStyleTerminatorBeforeComment(source, offset) &&
    !canIgnoreSemicolonBefore(source, lineStart, offset)
  )
}

/**
 * The `;` right after `node` that separates it from what follows and ends the
 * printed line although a further `;` follows it, with only closed directives,
 * and what `isLeftOut` says is not printed, between them. The line is printed
 * so where the further `;` separates statements, so that what follows it goes
 * to a line of its own, and, for an xychart title, where nothing follows the
 * further `;`. In a state, a timeline, and a treeView diagram the first `;` is
 * a name or a part of one, which no line leaves out.
 */
function findSeparatorBeforeDirectives(
  source: Source,
  node: Node,
  isLeftOut: (character: string) => boolean,
): number | undefined {
  /**
   * Whether the character at `offset` is passed over. A line break ends the
   * line, and a line separator keeps it as written, so neither is.
   */
  function isGap(offset: number): boolean {
    return (
      !"\n\r".includes(source.text[offset] ?? "\n") &&
      !isLineSeparator(source.text[offset]) &&
      isLeftOut(source.text[offset])
    )
  }

  let semicolon = node.range[1]
  while (isGap(semicolon)) semicolon++
  const token = findTokenStartingAt(source, semicolon)
  if (token?.type !== "Punctuator" || token.value !== ";") return undefined
  let position = semicolon + 1
  let holdsDirective = false
  let further: number | undefined
  for (;;) {
    while (isGap(position)) position++
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) {
      position = directive[1]
      holdsDirective = true
    } else if (source.text[position] === ";" && holdsDirective) {
      further ??= position
      position++
    } else break
  }
  if (further === undefined) return undefined
  if ("\n\r".includes(source.text[position] ?? "\n"))
    return node.type === "XychartTitleStatement" ? semicolon : undefined
  // A further `;` that the line rule ignores keeps the statements together.
  return source.text.startsWith("%%", position) ||
    source.ignoredSemicolons.has(further)
    ? undefined
    : semicolon
}

/** Whether no line break follows the start of the text of a block. */
function endsOnTheLineOfItsText(block: string): boolean {
  return !block
    .slice(block.indexOf("{") + 1)
    .trimStart()
    .includes("\n")
}

/**
 * Whether the `;` at `offset` stands before the title or the data block of the
 * heading of a flow, a connector, or a subgraph, has no directive or comment
 * before it on its line, and can be taken out without another `;` being
 * ignored in its place: mermaid.js reads the heading without one that the line
 * rule ignores (docs/agentflow.md, Names and headings).
 */
export function isBeforeHeadingSuffix(
  source: Source,
  offset: number,
  reading: LineReading = printedReadingOf(source),
): boolean {
  const next = findHeadingSuffixAfter(source, offset)
  return (
    next !== undefined &&
    findTriviaBetween(source, reading.startOf(offset), offset).length === 0 &&
    // A line where a U+2028 or U+2029 follows this `;` is printed as written.
    // Before the title, the separator keeps the gap that holds the `;` as it is;
    // in or after the title, the `;` stays, or the title would be formatted
    // only the second time.
    !includesLineSeparator(source.text.slice(next, reading.endOf(offset))) &&
    !changesIgnoredSemicolonsWithout(source, offset, reading)
  )
}

/**
 * Where the title or the data block of the heading that holds the `;` at
 * `offset` starts, after whitespace, or undefined.
 */
function findHeadingSuffixAfter(
  source: Source,
  offset: number,
): number | undefined {
  // The statement itself, not one of its body.
  const type = findHoldingStatement(source, offset)?.type
  let next = offset + 1
  while (
    isInlineWhitespace(source.text[next]) ||
    isLineSeparator(source.text[next])
  )
    next++
  return (source.text[next] === "[" || source.text.startsWith("@{", next)) &&
    (type === "FlowchartSubgraphStatement" ||
      type === "AgentflowFlowStatement" ||
      type === "AgentflowConnectorStatement")
    ? next
    : undefined
}

/**
 * Whether a `;` that the line rule ignores before the title or the data block of
 * a heading stands between `start` and `offset`. A `;` of a directive is none
 * of those.
 */
function followsHeadingSemicolon(
  source: Source,
  start: number,
  offset: number,
): boolean {
  for (let at = start; at <= offset; at++) {
    if (
      source.ignoredSemicolons.has(at) &&
      findHeadingSuffixAfter(source, at) !== undefined
    )
      return true
  }
  return false
}

/** Whether a comment ends at `offset`. */
function followsComment(source: Source, offset: number): boolean {
  const { comments } = source.root
  const index = findFirstIndex(
    comments,
    (comment) => comment.range[1] >= offset,
  )
  return comments[index]?.range[1] === offset
}

const accDescrBlocks = new WeakMap<Source, readonly Node[]>()

/** The `accDescr` blocks, found once per source. */
function accDescrBlocksOf(source: Source): readonly Node[] {
  let blocks = accDescrBlocks.get(source)
  if (blocks === undefined) {
    blocks = nodesOf(source).filter((node) =>
      node.type.endsWith("AccDescrBlockStatement"),
    )
    accDescrBlocks.set(source, blocks)
  }
  return blocks
}

/**
 * Whether the `;` at `offset`, which the line rule ignores, follows the `}` or
 * the `end` that closes a block and is the only `;` token from the start of its
 * line to where the printed line ends, so that dropping it makes the line rule
 * ignore no other `;` (docs/state.md, Composite states; docs/er.md, Statements
 * one per line). A `;` of a directive counts too: it keeps that line as it is.
 * The `}` of an `accDescr` block closes no block here:
 * `findTextLineSemicolons` decides about the `;` after it.
 */
function closesBlock(
  source: Source,
  offset: number,
  reading: LineReading,
): boolean {
  const line = reading.startOf(offset)
  const semicolons = findTokensBetween(
    source,
    line,
    reading.endOf(offset),
  ).filter((token) => token.value.includes(";"))
  if (semicolons.length !== 1) return false
  const closer = findTokenEndingBefore(source, offset)
  return (
    closer !== undefined &&
    !accDescrBlocksOf(source).some(
      ({ range }) => range[0] < closer.range[0] && closer.range[1] <= range[1],
    ) &&
    closer.range[0] >= line &&
    isClosingToken(closer)
  )
}

/** Whether the token is written as the closing of a block. */
export function isClosingToken(token: Token): boolean {
  return (
    (token.type === "Punctuator" && token.value === "}") ||
    (token.type === "Keyword" && token.value.toLowerCase() === "end")
  )
}

/**
 * Whether the printer keeps the `;` at `offset` that separates statements and
 * ends a `classDef` or `style` statement, which the printer drops otherwise as
 * it drops a `;` that separates statements: one after U+2028 or U+2029 that
 * stays before a removed comment line with text after it, since the style
 * would take that text without it (see `keepsStyleTerminatorBeforeComment`).
 */
export function keepsStyleTerminator(source: Source, offset: number): boolean {
  return (
    source.text[offset] === ";" &&
    semicolonRulesOf(source).kind === "separators" &&
    !source.ignoredSemicolons.has(offset) &&
    endsStyleStatement(source, offset) &&
    keepsStyleTerminatorBeforeComment(source, offset)
  )
}

/**
 * Whether the text from `start` to `end` holds a `;` that the printer keeps:
 * every `;` but one that it drops (see `isDroppedSemicolon`). A decision that
 * the printed text would make again on a second formatting reads the text as
 * it is printed, without the dropped `;`.
 */
export function holdsKeptSemicolon(
  source: Source,
  start: number,
  end: number,
): boolean {
  for (
    let offset = source.text.indexOf(";", start);
    offset !== -1 && offset < end;
    offset = source.text.indexOf(";", offset + 1)
  ) {
    if (!isDroppedSemicolon(source, offset)) return true
  }
  return false
}

/**
 * Whether the gaps of a kept line keep every `;` of the line: where one of
 * them stays, the others stay with it, so that the line rule still selects the
 * one it selects (docs/class.md, Semicolons at the end of a style statement).
 * A `;` of a directive counts too, though the line rule does not read it. The
 * line is the printed one, which starts at `start` and ends where a closing or
 * a divider next goes to a line of its own (see `printedLineEndOf`). A second
 * formatting reads a part of a written line as any other line, so a part keeps
 * its `;` only where it holds one that keeps a line (see
 * `holdsOwnSemicolonIn`), or where a comment or a directive follows the `;`,
 * which keeps it on any line.
 */
export function keepsLineSemicolons(
  source: Source,
  offset: number,
  splitClosings?: readonly number[],
  start: number = printedLineStartOf(source, offset, splitClosings),
): boolean {
  const end = printedLineEndOf(source, offset, splitClosings)
  return start > lineStartOf(source, offset) &&
    !isFollowedByTriviaInGap(source, offset)
    ? holdsOwnSemicolonIn(source, start, end)
    : holdsKeptSemicolon(source, start, end)
}

/**
 * Whether the printed line of `offset` is a part of its written line, after a
 * closing or a divider that goes to a line of its own, that holds no `;` that
 * keeps a line: a second formatting reads it as any other line.
 */
export function isPlainPartOfLine(
  source: Source,
  offset: number,
  splitClosings?: readonly number[],
): boolean {
  const start = printedLineStartOf(source, offset, splitClosings)
  return (
    start > lineStartOf(source, offset) &&
    !holdsOwnSemicolonIn(
      source,
      start,
      printedLineEndOf(source, offset, splitClosings),
    )
  )
}

/**
 * Whether a comment or a directive stands after the first `;` from `offset` on,
 * before the next token of the line that is neither a `;` nor a directive.
 */
function isFollowedByTriviaInGap(source: Source, offset: number): boolean {
  const end = lineEndOf(source, offset)
  const tokens = findTokensBetween(source, offset, end)
  const semicolon = tokens.find((token) => token.value === ";")
  if (semicolon === undefined) return false
  const next = tokens.find(
    (token) => token.value !== ";" && token.type !== "Directive",
  )
  return (
    findTriviaBetween(source, semicolon.range[1], next?.range[0] ?? end)
      .length > 0
  )
}

/**
 * Whether the `;` at `offset` stays in a treemap because an earlier one of its
 * line stays: the line rule ignores it, as `reading` records, and without it
 * would ignore that earlier one instead (docs/treemap.md, Semicolons).
 */
export function staysForEarlierSemicolon(
  source: Source,
  offset: number,
  reading: LineReading = printedReadingOf(source),
): boolean {
  return (
    source.root.body.type === "TreemapDiagram" &&
    reading.ignored.has(offset) &&
    holdsKeptSemicolon(source, reading.startOf(offset), offset)
  )
}

/**
 * The offset of the `;` that ends a treemap `classDef` statement with a style,
 * or undefined: the `;` that the line rule ignores right after the statement;
 * or the last character of the statement, ignoring whitespace, which is the `;`
 * unit of the statement, or a `;` that the line rule ignores and that the style
 * holds together with the whitespace after it.
 */
export function endingSemicolonOf(
  source: Source,
  range: Range,
  style: Node | null,
): number | undefined {
  if (style === null) return undefined
  const [, end] = range
  if (source.ignoredSemicolons.has(end)) return end
  let last = end
  while (last > style.range[0] && isWhitespace(source.text[last - 1])) last--
  return source.text[last - 1] === ";" ? last - 1 : undefined
}

/**
 * The `;` that end `classDef` and `style` statements, where dropping the `;`
 * leaves the Db as it is, found once per source: `ends` holds the offsets
 * where the statements end, after which a `;` that the line rule ignores
 * stands, and the offsets of such a `;` that a treemap style holds, with only
 * whitespace after it in the statement (see `endingSemicolonOf`), and
 * `terminators` the offsets of a `;` that is in the range of a statement:
 *
 * - the `;` unit that ends an ER statement, when no `#` lies in it (mermaid.js
 *   reads `#f00;` as an entity, so with a `#` the `;` is part of it) and no
 *   directive stands right before the `;`.
 * - the `;` unit that ends a treemap `classDef` statement, when it has a style
 *   and no directive stands right before the `;`. A `#` does not matter there:
 *   an entity `#f00;` holds its `;` in the style, so the `;` is no unit then.
 * - the last character of the last style of a state statement or a block
 *   `classDef` statement, when it is the only `;` of that style, something
 *   else than a `;` stands in it, and no `#` lies in the statement: mermaid.js
 *   removes the first `;` of each style from its text.
 */
interface StyleSemicolons {
  readonly ends: ReadonlySet<number>
  readonly terminators: ReadonlySet<number>
}

/**
 * The node types of the `classDef` and `style` statements whose `;` may be
 * dropped.
 */
const styleStatementTypes: ReadonlySet<string> = new Set([
  "FlowchartClassDefStatement",
  "FlowchartStyleStatement",
  "AgentflowClassDefStatement",
  "AgentflowStyleStatement",
  "QuadrantClassDefStatement",
  "ClassClassDefStatement",
  "ClassStyleStatement",
  "StateClassDefStatement",
  "StateStyleStatement",
  "ErClassDefStatement",
  "ErStyleStatement",
  "RequirementClassDefStatement",
  "RequirementStyleStatement",
  "BlockClassDefStatement",
  "BlockStyleStatement",
  "VennStyleStatement",
  "UsecaseClassDefStatement",
  "UsecaseStyleStatement",
  "TreemapClassDefStatement",
])

const styleSemicolonsBySource = new WeakMap<Source, StyleSemicolons>()

/**
 * Whether both a comment and a directive stand between the style `style` and
 * the end of `statement`.
 */
function holdsCommentAndDirective(
  source: Source,
  style: Node | undefined,
  statement: Node,
): boolean {
  if (style === undefined) return false
  const trivia = findTriviaBetween(source, style.range[1], statement.range[1])
  return (
    trivia.some((item) => item.type === "Comment") &&
    trivia.some((item) => item.type === "Directive")
  )
}

/** The `;` of the style statements of a source. */
function styleSemicolonsOf(source: Source): StyleSemicolons {
  const cached = styleSemicolonsBySource.get(source)
  if (cached !== undefined) return cached
  const ends = new Set<number>()
  const terminators = new Set<number>()

  /**
   * Adds the `;` unit that ends a statement, when the statement has a style
   * and no directive stands right before the `;`, with at most whitespace
   * between: it is printed with the style as written, with the `;`. With
   * `dropsAfterDirectives`, it is added also after directives that touch the
   * style and each other (docs/er.md, Semicolons at the end of a style
   * statement).
   */
  function addUnitTerminator(
    statement: Node,
    style: Node | null | undefined,
    dropsAfterDirectives = false,
  ): void {
    const last = findTokenEndingBefore(source, statement.range[1])
    if (
      last?.value !== ";" ||
      last.type !== "Punctuator" ||
      style === undefined ||
      style === null
    )
      return
    let before = last.range[0]
    while (before > style.range[0] && isWhitespace(source.text[before - 1]))
      before--
    if (
      findDirectiveEndingAt(source, before) === undefined ||
      (dropsAfterDirectives &&
        directivesTouch(source, style.range[1], last.range[0]))
    )
      terminators.add(last.range[0])
  }

  for (const node of findNodes(source.root.body, (candidate) =>
    styleStatementTypes.has(candidate.type),
  )) {
    ends.add(node.range[1])
    if (node.type === "TreemapClassDefStatement") {
      addUnitTerminator(node, node.style)
      const semicolon = endingSemicolonOf(source, node.range, node.style)
      if (semicolon !== undefined && source.ignoredSemicolons.has(semicolon))
        ends.add(semicolon)
      continue
    }
    // The `#` and the `;` that count are those of the text that mermaid.js
    // reads: a directive in the statement holds neither.
    if (textRead(source, ...node.range).includes("#")) continue
    if (
      node.type === "ErClassDefStatement" ||
      node.type === "ErStyleStatement"
    ) {
      // Where a comment line and a directive stand between the last style and
      // the `;`, the gap stays as written with the `;`
      // (docs/er.md, Semicolons at the end of a style statement).
      if (!holdsCommentAndDirective(source, node.styles.at(-1), node))
        addUnitTerminator(node, node.styles.at(-1), true)
    } else if (
      // The `;` that ends a `style` of a state diagram stays: 10.9.8 reads it
      // as a state of its own (docs/compatibility.md, Forms kept for versions
      // of mermaid.js that count).
      node.type === "StateClassDefStatement" ||
      node.type === "BlockClassDefStatement"
    ) {
      const style = node.styles.findLast((item) => item !== null)
      if (style === undefined || style === null) continue
      const text = textRead(source, ...style.range)
      if (
        text.endsWith(";") &&
        text.indexOf(";") === text.length - 1 &&
        text.slice(0, -1).trim() !== "" &&
        source.text[style.range[1] - 1] === ";"
      )
        terminators.add(style.range[1] - 1)
    }
  }
  const found = { ends, terminators }
  styleSemicolonsBySource.set(source, found)
  return found
}

/**
 * Whether only directives that touch the text before `from` and each other,
 * and whitespace after them, stand in `[from, to)`.
 */
function directivesTouch(source: Source, from: number, to: number): boolean {
  if (isWhitespace(source.text[from - 1])) return false
  let position = from
  let directive = findDirectiveRangeStartingAt(source, position)
  while (directive !== undefined) {
    position = directive[1]
    directive = findDirectiveRangeStartingAt(source, position)
  }
  return position > from && source.text.slice(position, to).trim() === ""
}

/**
 * Whether the `;` at `offset` ends a `classDef` or `style` statement: a
 * terminator in its range, or one after it with only whitespace and directives
 * between. Flowchart and agentflow styles read through line feeds too
 * (diagrams/flowchart.md, Style, class, and link style statements).
 */
export function endsStyleStatement(source: Source, offset: number): boolean {
  const { ends, terminators } = styleSemicolonsOf(source)
  if (terminators.has(offset)) return true
  const readsLineFeeds =
    source.root.body.type === "FlowchartDiagram" ||
    source.root.body.type === "AgentflowDiagram"
  let position = offset
  while (position > 0) {
    if (ends.has(position)) return true
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined) {
      position = directive.range[0]
      continue
    }
    const character = source.text[position - 1]
    if ((!readsLineFeeds && character === "\n") || !isWhitespace(character))
      return false
    position--
  }
  return false
}

/**
 * The offset where the line that holds `offset` starts: after the last line
 * feed before it that no comment or directive spans, and that no comment
 * region that joins lines removes (`Source.removedLineFeeds`). A directive, an
 * unclosed one in a comment, and a diagram comment that a comment line cuts
 * (see `createSource`) may span lines, and the printers keep them whole, so
 * their line feeds do not end a line. A line is the text that mermaid.js
 * reads as one line, which may run over several lines of the source.
 */
export function lineStartOf(source: Source, offset: number): number {
  const { lineFeeds } = lineBreaksOf(source)
  // The line feeds before `offset` end the lines before it; for an offset of 0
  // the line feed at position 0 counts too, so the search starts at 1.
  const after = findFirstIndex(lineFeeds, (at) => at >= Math.max(1, offset))
  return after === 0 ? 0 : lineFeeds[after - 1] + 1
}

/**
 * Where the written indentation of the statement that follows a gap starts,
 * for the gap from `start` to `end` before the statement: the first offset from
 * which every character up to `end` is indentation, as `isIndentation` says for
 * the character at an offset. The block prints that indentation, so what the
 * source has there is no part of the gap that is kept as written, and does not
 * make the gap a kept one: the printed text has none, and a second formatting
 * would read a gap that is not kept. Each diagram type says which characters
 * are indentation.
 */
export function findIndentationStart(
  start: number,
  end: number,
  isIndentation: (offset: number) => boolean,
): number {
  let offset = end
  while (offset > start && isIndentation(offset - 1)) offset--
  return offset
}

/**
 * The offset of the line feed that ends the line holding `offset`, or the
 * end of the text: the first line feed from it that no comment or directive
 * spans and that no comment region that joins lines removes (see
 * `lineStartOf`). With `unicodeSeparators`, the first U+2028 or U+2029
 * outside trivia also ends the printer's protected segment (docs/venn.md,
 * Line rule and kept lines). Unlike a shared line-rule segment, it keeps a
 * whole crossing diagram comment rather than cutting that item.
 */
export function lineEndOf(
  source: Source,
  offset: number,
  unicodeSeparators = false,
): number {
  const { lineFeeds, separators } = lineBreaksOf(source)
  const lineFeed = findFirstIndex(lineFeeds, (at) => at >= offset)
  const end = lineFeeds[lineFeed] ?? source.text.length
  if (!unicodeSeparators) return end
  const separator = findFirstIndex(separators, (at) => at >= offset)
  return Math.min(end, separators[separator] ?? end)
}

const lineFeedsOutsideDirectivesBySource = new WeakMap<Source, number[]>()

/**
 * Whether the line breaks before `lineBreaks` change no `;` that the line rule
 * ignores on the line that starts at `line`, from which the `:` at `colon` is
 * left out.
 */
export function keepsIgnoredSemicolons(
  source: Source,
  line: number,
  colon: number | undefined,
  lineBreaks: readonly number[],
): boolean {
  const edits: readonly TextEdit[] =
    colon === undefined ? [] : [{ range: [colon, colon + 1], replacement: "" }]
  const changed = findSemicolonsReadOtherwise(source, line, edits, lineBreaks)
  return changed.ignored.length === 0 && changed.read.length === 0
}

/**
 * Whether the statement that shares the line of the header, which ends at
 * `headerEnd`, starts a line of its own although that line keeps its
 * statements together or is printed as written: mermaid.js ignores the same
 * `;` with the line break after the header as without it
 * (docs/compatibility.md, Lines that hold a `;`). `firstStart` is where the
 * statement starts.
 */
function splitsKeptHeaderLine(
  source: Source,
  kept: KeptLines,
  headerEnd: number,
  firstStart: number,
): boolean {
  const line = lineStartOf(source, headerEnd - 1)
  return (
    (kept.joined.has(line) || kept.verbatim.has(line)) &&
    !spansLines(source, headerEnd, firstStart) &&
    keepsIgnoredSemicolons(source, line, undefined, [headerEnd, firstStart])
  )
}

/**
 * Whether the printer of a sequence diagram, a quadrant chart, or an XY chart
 * takes the first statement off the line of the header although that line
 * keeps its statements together or is printed as written (see
 * `splitsKeptHeaderLine`, and for a quadrant chart `leavesSemicolonLine`). A
 * statement on a line that nothing keeps goes below the header without it.
 */
export function movesBelowHeader(source: Source): boolean {
  const { body } = source.root
  const headerEnd = findHeaderEnd(source)
  if (headerEnd === undefined) return false
  if (body.type === "QuadrantDiagram")
    return leavesSemicolonLine(source, headerEnd, body.body[0])
  const first = findFirstStatement(source)
  return splitsKeptHeaderLine(
    source,
    body.type === "XychartDiagram"
      ? findXychartKeptLines(source)
      : findSequenceKeptLines(source),
    headerEnd,
    first?.range[0] ?? source.text.length,
  )
}

/**
 * The first statement of a sequence diagram, a quadrant chart, or an XY chart;
 * undefined where there is none and for another diagram type.
 */
function findFirstStatement(source: Source): Node | undefined {
  const { body } = source.root
  if (body.type === "XychartDiagram") return xychartBlockStatements(body)[0]
  return body.type === "SequenceDiagram" || body.type === "QuadrantDiagram"
    ? body.body[0]
    : undefined
}

/**
 * Where the printer breaks a kept line of the header before the first statement
 * (see `movesBelowHeader`), as a list of no or one offset. A `;` between the
 * header and the statement goes below with it, so the statement does not start
 * its line and there is none (see `movesFromRightAfterHeader`).
 */
export function findBreaksBelowHeader(source: Source): readonly number[] {
  const first = findFirstStatement(source)
  return first !== undefined &&
    movesBelowHeader(source) &&
    movesFromRightAfterHeader(source, first.range[0])
    ? [first.range[0]]
    : []
}

/**
 * Whether the statement that starts at `start` stands right after the header
 * on its line and goes below it: the line is one that nothing keeps, or the
 * printer takes the statement off it (see `movesBelowHeader`). A `;` that
 * stays between them keeps standing before the statement, and a header written
 * again is a statement.
 */
export function movesFromRightAfterHeader(
  source: Source,
  start: number,
): boolean {
  const line = lineStartOf(source, start)
  const before = findTokensBetween(source, line, start)
    .filter((token) => token.type !== "Directive")
    .at(-1)
  if (before === undefined || before.range[1] !== findHeaderEnd(source))
    return false
  const { type } = source.root.body
  const kept =
    type === "SequenceDiagram"
      ? findSequenceKeptLines(source)
      : type === "QuadrantDiagram"
        ? findQuadrantKeptLines(source)
        : findXychartKeptLines(source)
  return (
    (!kept.joined.has(line) && !kept.verbatim.has(line)) ||
    movesBelowHeader(source)
  )
}

/**
 * Where the header of a sequence diagram, a quadrant chart, or an XY chart
 * ends; undefined for another diagram type.
 */
function findHeaderEnd(source: Source): number | undefined {
  const { body } = source.root
  if (body.type === "XychartDiagram") return body.headers[0].range[1]
  if (body.type !== "SequenceDiagram" && body.type !== "QuadrantDiagram")
    return undefined
  return findStructuralToken(source, body.range[0])?.range[1]
}

/**
 * Whether the text from `start` to `end` lies on several of the lines that
 * mermaid.js reads: a line break inside a directive ends none (see
 * `indexOutsideDirectives`).
 */
export function spansLines(
  source: Source,
  start: number,
  end: number,
): boolean {
  // A search from `start` would read the rest of a long line once for each
  // statement on it, so the line feeds are found once.
  let lineFeeds = lineFeedsOutsideDirectivesBySource.get(source)
  if (lineFeeds === undefined) {
    lineFeeds = []
    for (
      let at = indexOutsideDirectives(source, "\n", 0);
      at < source.text.length;
      at = indexOutsideDirectives(source, "\n", at + 1)
    )
      lineFeeds.push(at)
    lineFeedsOutsideDirectivesBySource.set(source, lineFeeds)
  }
  const first = findFirstIndex(lineFeeds, (at) => at >= start)
  return first < lineFeeds.length && lineFeeds[first] < end
}

interface LineBreaks {
  readonly lineFeeds: readonly number[]
  readonly separators: readonly number[]
}

const lineBreaksBySource = new WeakMap<Source, LineBreaks>()

/**
 * Find logical boundaries once: repeatedly searching a long line from each
 * atom or directive would reread the same text. Trivia stays indivisible and
 * removed line feeds stay absent, as in the line-start and line-end rules.
 */
function lineBreaksOf(source: Source): LineBreaks {
  const cached = lineBreaksBySource.get(source)
  if (cached !== undefined) return cached
  const lineFeeds: number[] = []
  const separators: number[] = []
  let nextTrivia = 0
  for (let offset = 0; offset < source.text.length; offset++) {
    while (
      nextTrivia < source.trivia.length &&
      source.trivia[nextTrivia].range[1] <= offset
    ) {
      nextTrivia++
    }
    const item = source.trivia[nextTrivia]
    if (item !== undefined && item.range[0] < offset) {
      offset = item.range[1] - 1
      continue
    }
    const character = source.text[offset]
    if (character === "\n" && !source.removedLineFeeds.has(offset))
      lineFeeds.push(offset)
    else if (character === "\u2028" || character === "\u2029")
      separators.push(offset)
  }
  const found = { lineFeeds, separators }
  lineBreaksBySource.set(source, found)
  return found
}

/**
 * Whether a comment line of a region that joins lines starts in the range
 * from `start` to `end`. mermaid.js reads the text before and after the
 * region as one line (`Source.joiningRegions`), so the range cannot be
 * printed with its parts on lines of their own, and is printed as written
 * (docs/compatibility.md, A comment line after U+2028 or U+2029).
 */
export function holdsJoiningRegion(
  source: Source,
  start: number,
  end: number,
  only: (region: JoiningRegion) => boolean = () => true,
): boolean {
  return source.joiningRegions.some(
    (region) =>
      start <= region.comment.range[0] &&
      region.comment.range[0] < end &&
      only(region),
  )
}

/**
 * Where the text that the last region that joins lines takes ends, among the
 * regions whose comment starts at or after `offset` on its line and before
 * `gapEnd`, the end of the gap that is asked about, or `offset` where there is
 * none: the end of the region, and of the removed text (a directive line, say)
 * that follows it. A gap that ends before the comment, such as the branch
 * prefix of a treeView line before its text, holds no region and stays with the
 * layout of its line. `printBlock` keeps the gap up to there
 * as written for a layout that prints its joining regions as written
 * (`BlockRules.joiningRegionsPrintedAsWritten`): the region starts after a
 * U+2028 or U+2029, which the gap holds, so the gap cannot be laid out again
 * (docs/compatibility.md, A comment line after U+2028 or U+2029).
 *
 * `printInlineGap` keeps the other gaps of a kept line as written, those whose
 * comment line cannot go to a line of its own, so that the formatter does not
 * stop. The two are decisions of their own, and neither can take over the gaps
 * of the other: without this one, the spaces between the U+2028 and a comment
 * that ends in a `;` would be laid out again, and with those gaps added to it,
 * the lines whose U+2028 stands between two directives would no longer be
 * printed as they are (the tests of A comment line after U+2028 or U+2029 in
 * docs/compatibility.md).
 */
export function findJoiningRegionEndInLine(
  source: Source,
  offset: number,
  gapEnd: number,
): number {
  const lineEnd = lineEndOf(source, offset)
  const afterDirective = holdsDirectiveBefore(
    source,
    lineStartOf(source, offset),
    offset,
  )
  let end = offset
  for (const region of source.joiningRegions) {
    if (
      offset <= region.comment.range[0] &&
      region.comment.range[0] < Math.min(lineEnd, gapEnd) &&
      !(afterDirective && !endsWithSemicolon(source, region.comment.range))
    )
      end = Math.max(end, skipRemoved(source, region.end))
  }
  return end
}

/** Whether a directive lies within the text from `start` to `end`. */
function holdsDirectiveBefore(
  source: Source,
  start: number,
  end: number,
): boolean {
  return source.root.directives.some(
    (directive) => start <= directive.range[0] && directive.range[1] <= end,
  )
}

/** Whether the text at `range`, a comment, ends with a `;`. */
function endsWithSemicolon(source: Source, range: Range): boolean {
  return source.text[range[1] - 1] === ";"
}

/**
 * The kept lines with the lines that hold a removed line feed added as
 * verbatim lines: a line that mermaid.js reads over several lines of the
 * source is printed as written, from its first line to its end. A layout that
 * prints its joining regions itself leaves out the lines that the regions join
 * (`joinsByRegions` is false; see `BlockRules.joiningRegionsPrintedAsWritten`),
 * except the regions that it does not print (`printedByLayout`, see
 * `BlockRules.joiningRegionPrintedByLayout`), and keeps the ones that a
 * directive that is not closed joins.
 */
export function withJoinedLines(
  source: Source,
  kept: KeptLines,
  joinsByRegions = true,
  printedByLayout: (region: JoiningRegion) => boolean = () => true,
): KeptLines {
  const joinedLines = findJoiningLineFeeds(source)
    .filter(
      (lineFeed) =>
        joinsByRegions ||
        !source.joiningRegions.some(
          (region) =>
            region.start <= lineFeed &&
            lineFeed < region.end &&
            printedByLayout(region),
        ),
    )
    .map((lineFeed) => lineStartOf(source, lineFeed))
    .filter((line) => kept.unjoined?.has(line) !== true)
  const printedByBlocks = findLinesPrintedByDescriptionBlocks(
    source,
    joinedLines,
  )
  return {
    ...kept,
    verbatim: new Set([
      ...kept.verbatim,
      ...joinedLines.filter((line) => !printedByBlocks.has(line)),
    ]),
  }
}

/**
 * The lines among `joinedLines` that the layout of an `accDescr {` block
 * prints: those that a directive joins after the line where the block starts,
 * where nothing but whitespace follows the block on its last line. The layout
 * keeps what such a directive joins, so the other lines of the block are
 * indented as in any block (docs/compatibility.md, A line that a directive
 * that is not closed joins).
 */
function findLinesPrintedByDescriptionBlocks(
  source: Source,
  joinedLines: readonly number[],
): ReadonlySet<number> {
  const printed = new Set<number>()
  if (joinedLines.length === 0) return printed
  const blocks = findNodes(source.root, (node) =>
    node.type.endsWith("AccDescrBlockStatement"),
  )
  const joinedByRegions = new Set(
    [...source.removedLineFeeds]
      .filter((lineFeed) =>
        source.joiningRegions.some(
          (region) => region.start <= lineFeed && lineFeed < region.end,
        ),
      )
      .map((lineFeed) => lineStartOf(source, lineFeed)),
  )
  for (const block of blocks) {
    const [start, end] = block.range
    let offset = end
    while (offset < source.text.length && isSpaceOrTab(source.text[offset]))
      offset++
    if (!isAtLineEnd(source, offset)) continue
    const openingLine = lineStartOf(source, start)
    for (const line of joinedLines)
      if (openingLine < line && line < end && !joinedByRegions.has(line))
        printed.add(line)
  }
  return printed
}

/**
 * Where the U+2028 or U+2029 stands that starts a comment line that no
 * statement follows, after `offset` on its line: the comment line goes to a
 * line of its own, so the line that is kept together ends before it
 * (docs/compatibility.md, A comment line after U+2028 or U+2029).
 */
export function findSeparatorBeforeLastComment(
  source: Source,
  offset: number,
): number | undefined {
  const lineEnd = lineEndOf(source, offset)
  const regions = source.joiningRegions
  // The regions are in source order: find the first one after `offset` by
  // halving, since a chart asks this for every section.
  let low = 0
  let high = regions.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (regions[middle].start <= offset) low = middle + 1
    else high = middle
  }
  for (let at = low; at < regions.length; at++) {
    const { start, hasTextAfter } = regions[at]
    if (start > lineEnd) break
    if (!hasTextAfter && isLineSeparator(source.text[start - 1]))
      return start - 1
  }
  return undefined
}

/**
 * Where the text of a statement ends before the U+2028 and U+2029 at its end
 * that stand before a comment line that no statement follows, for a text that
 * draws nothing with them: the comment line then goes to a line of its own.
 * Undefined where no such comment line follows the statement, where a
 * directive or other text stands between, and where mermaid.js rejects the
 * statement without the characters (docs/compatibility.md, A comment line
 * after U+2028 or U+2029). A line that a `;` keeps is printed as written
 * (see `findLinesWithOwnSemicolons`).
 */
export function findEndBeforeSeparatorOfLastComment(
  source: Source,
  [start, end]: Range,
): number | undefined {
  // The value may start on a later line than the statement.
  const separator = findSeparatorBeforeLastComment(
    source,
    lineStartOf(source, end),
  )
  if (separator === undefined || separator >= end) return undefined
  for (let position = separator; position < end; position++) {
    const character = source.text[position]
    if (!isLineSeparator(character) && !isSpaceOrTab(character))
      return undefined
  }
  let textEnd = separator
  while (textEnd > start && isLineSeparator(source.text[textEnd - 1])) textEnd--
  // The keyword takes one whitespace character, and mermaid.js rejects the
  // statement where nothing that it reads is left after that one.
  const read = [...textRead(source, start, textEnd)]
  const keywordEnd = read.findIndex(isWhitespace)
  return keywordEnd !== -1 && read.length > keywordEnd + 1 ? textEnd : undefined
}

/**
 * Where a title or an accessibility line ends after `offset`, where that is
 * before a U+2028 or U+2029 that starts a comment line (see
 * `JoiningRegion.endsValueLine`): a kept line ends there too, so that the
 * comment line goes to a line of its own. The end stands before the spaces and
 * tabs that would else end the printed line.
 */
export function findValueLineEnd(
  source: Source,
  offset: number,
): number | undefined {
  const separator = findSeparatorBeforeLastComment(source, offset)
  if (
    !source.joiningRegions.some(
      (region) => region.endsValueLine && region.start - 1 === separator,
    )
  )
    return undefined
  let end = separator!
  while (end > offset && isSpaceOrTab(source.text[end - 1])) end--
  return end
}

/**
 * The line feeds that mermaid.js removes and that keep their lines as
 * written: those of a comment region, and those of a directive that is not
 * closed, except in a class and a state diagram, which format the lines that
 * a directive joins as any other.
 */
function findJoiningLineFeeds(source: Source): number[] {
  const { type } = source.root.body
  const lineFeeds = [...source.removedLineFeeds]
  if (type !== "ClassDiagram" && type !== "StateDiagram") return lineFeeds
  return lineFeeds.filter((lineFeed) =>
    source.joiningRegions.some(
      (region) => region.start <= lineFeed && lineFeed < region.end,
    ),
  )
}

/**
 * Whether the line that holds `offset` is printed as written for a line feed
 * of it that mermaid.js removes (see `findJoiningLineFeeds`), so its parts
 * cannot move to a line of their own.
 */
export function joinsNextLine(source: Source, offset: number): boolean {
  const line = lineStartOf(source, offset)
  return findJoiningLineFeeds(source).some(
    (lineFeed) => lineStartOf(source, lineFeed) === line,
  )
}

/**
 * The whitespace characters at the end of a statement that a version of
 * mermaid.js that counts draws a figure differently for, with the character
 * and without it, by the type of the statement. The statements are the
 * `style`, `classDef`, and `linkStyle` of the diagram types that keep the
 * character in the value of the last style. CSS reads a space, a tab, and a
 * form feed as whitespace, so the figure is the same without them, except for
 * the `classDef` of an ER diagram, where a vertical tab and a form feed change
 * it. The statements that are not here, such as those of a block diagram, a
 * state diagram, and an agentflow `style`, draw the same figure without the
 * character, and the text that a requirement, use case, or Venn diagram or a
 * quadrant chart rejects with the character is accepted without it
 * (docs/compatibility.md, Whitespace at the end of a style).
 */
const styleEndCharactersKept: ReadonlyMap<
  string,
  (character: string) => boolean
> = new Map([
  ["ErClassDefStatement", (c) => c === "\u000b" || c === "\u000c"],
  ["TreemapClassDefStatement", (c) => !isCssWhitespace(c)],
  ["ClassStyleStatement", (c) => !isCssWhitespace(c)],
  ["ClassClassDefStatement", (c) => !isCssWhitespace(c)],
  ["FlowchartStyleStatement", (c) => !isCssWhitespace(c)],
  ["FlowchartClassDefStatement", (c) => !isCssWhitespace(c)],
  ["FlowchartLinkStyleStatement", (c) => !isCssWhitespace(c)],
  ["FlowchartDefaultLinkStyleStatement", (c) => !isCssWhitespace(c)],
  ["AgentflowClassDefStatement", (c) => !isCssWhitespace(c)],
  ["AgentflowLinkStyleStatement", (c) => !isCssWhitespace(c)],
  ["AgentflowDefaultLinkStyleStatement", (c) => !isCssWhitespace(c)],
])

/**
 * Whether a character at the end of the style of a statement of that type is
 * one that `styleEndCharactersKept` selects.
 */
export function keepsStyleEndCharacter(
  type: string,
  character: string,
): boolean {
  return styleEndCharactersKept.get(type)?.(character) === true
}

const unusualStyleEndsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The lines of a `style`, `classDef`, or `linkStyle` statement whose end is
 * followed, before the end of the line, by a whitespace character that
 * `styleEndCharactersKept` selects, also after a `;` that the line rule
 * ignores and after a directive. The statement holds the styles up to its
 * last token, and the printer leaves out the whitespace after it, which these
 * lines keep as written.
 */
export function findLinesWithUnusualStyleEnd(
  source: Source,
): ReadonlySet<number> {
  const cached = unusualStyleEndsBySource.get(source)
  if (cached !== undefined) return cached
  const lines = new Set<number>()
  for (const statement of findNodes(source.root, (node) =>
    styleEndCharactersKept.has(node.type),
  )) {
    const keeps = styleEndCharactersKept.get(statement.type)
    let end = statement.range[1]
    let kept = false
    // The line rule of mermaid.js removes the last `;` of the line before it
    // reads the styles, and so does it with a directive, so the whitespace
    // after them is at the end of the last style too.
    while (end < source.text.length) {
      end = skipRemoved(source, end)
      if (isAtLineEnd(source, end)) break
      const character = source.text.charAt(end)
      if (!isWhitespace(character)) break
      if (keeps?.(character) === true) kept = true
      end++
    }
    if (kept) lines.add(lineStartOf(source, statement.range[1]))
  }
  unusualStyleEndsBySource.set(source, lines)
  return lines
}

/**
 * Whether the whitespace after a kept statement holds a line separator, which
 * stays as written (docs/state.md, Line separators). The color rule uses this
 * same printed suffix when deciding where a color word ends.
 */
export function keepsTrailingLineSeparators(
  source: Source,
  start: number,
  end: number,
): boolean {
  const written = source.text.slice(start, end)
  return (
    written.trim() === "" &&
    (written.includes("\u2028") || written.includes("\u2029"))
  )
}

/**
 * The kept lines with the lines of the statements that end in whitespace other
 * than a space or a tab added as verbatim lines (see
 * `findLinesWithUnusualStyleEnd`).
 */
export function withUnusualStyleEnds(
  source: Source,
  kept: KeptLines,
): KeptLines {
  const lines = findLinesWithUnusualStyleEnd(source)
  if (lines.size === 0) return kept
  return { ...kept, verbatim: new Set([...kept.verbatim, ...lines]) }
}

/**
 * The kept lines of a block as `printBlock` takes them: the lines of the rules
 * of the diagram type, the lines that hold a removed line feed (see
 * `withJoinedLines`), and the lines of the statements that end in whitespace
 * that is kept (see `withUnusualStyleEnds`).
 */
export function completeKeptLines(
  source: Source,
  kept: KeptLines,
  joinsByRegions = true,
  printedByLayout?: (region: JoiningRegion) => boolean,
): KeptLines {
  const lines = withUnusualStyleEnds(
    source,
    withJoinedLines(source, kept, joinsByRegions, printedByLayout),
  )
  const descriptions = source.verbatimDescriptionLines
  return descriptions === undefined
    ? lines
    : { ...lines, verbatim: new Set([...lines.verbatim, ...descriptions]) }
}

/**
 * Whether the whitespace between `start` and `end`, which lies between two
 * pieces of a line, may be what the line rule of mermaid.js reads (common.md,
 * The `style` and `classDef` lines): the line holds `style` or `classDef`,
 * later a `:`, later a `#`, and later a `;`, and the whitespace lies after
 * the first such `:` and before the last such `#`. The rule matches when only
 * characters that are not whitespace lie between a `:` and a `#`, so dropping
 * whitespace there, or writing some, decides whether the last `;` of the line
 * is ignored. Such a gap keeps whether it holds whitespace: it is printed as
 * one space where it holds some, and as nothing where the tokens touch.
 * Whitespace elsewhere in the line may change as anywhere else.
 */
export function isInsideStyleRuleStretch(
  source: Source,
  start: number,
  end: number,
): boolean {
  return findStyleRuleStretches(source).some(
    ([first, last]) => first < start && end <= last,
  )
}

const touchingColonHashRunsBySource = new WeakMap<
  Source,
  readonly (readonly [number, number])[]
>()

/**
 * Whether the gap from `start` to `end` keeps whether it holds whitespace for
 * the line rule: it lies in a stretch of the rule (see
 * `isInsideStyleRuleStretch`). Where `spaced` says that the gap takes its space
 * also there, it keeps it only while a `:` before it and a `#` after it touch
 * each other through characters that are no whitespace, in the line as the rule
 * reads it: a space there would part them, and can change which `;` the rule
 * ignores; elsewhere in a stretch it changes nothing.
 */
export function keepsRuleStretchWhitespace(
  source: Source,
  start: number,
  end: number,
  spaced: boolean,
): boolean {
  if (!isInsideStyleRuleStretch(source, start, end)) return false
  if (!spaced) return true
  let runs = touchingColonHashRunsBySource.get(source)
  if (runs === undefined) {
    runs = findTouchingColonHashRuns(source)
    touchingColonHashRunsBySource.set(source, runs)
  }
  // The runs do not overlap and stand in the order of the text.
  const run = runs.at(findFirstIndex(runs, ([, hash]) => hash >= end))
  return run !== undefined && run[0] < end
}

/**
 * The first `:` and the last `#` after it of each run of characters that are no
 * whitespace, in the lines that hold a `;`.
 */
function findTouchingColonHashRuns(
  source: Source,
): readonly (readonly [number, number])[] {
  const runs: (readonly [number, number])[] = []
  for (let start = 0; start <= source.text.length;) {
    const end = lineEndOf(source, start)
    const segments = source.text.slice(start, end).includes(";")
      ? readSegments(source, start, end, { asLineRule: true })
      : []
    for (const { text, offsets } of segments) {
      let colon = -1
      let hash = -1
      for (let index = 0; index <= text.length; index++) {
        const character = text.charAt(index)
        if (character === "" || isWhitespace(character)) {
          if (hash !== -1) runs.push([offsets[colon], offsets[hash]])
          colon = -1
          hash = -1
        } else if (character === ":" && colon === -1) {
          colon = index
        } else if (character === "#" && colon !== -1) {
          hash = index
        }
      }
    }
    start = end + 1
  }
  return runs
}

/**
 * Whether a stretch of the line rule (see `isInsideStyleRuleStretch`) lies in
 * part between `start` and `end`. `lineFrom` is where the printed line of
 * `start` starts, where a step before layout ends a line that the source does
 * not end.
 */
export function touchesStyleRuleStretch(
  source: Source,
  start: number,
  end: number,
  lineFrom = 0,
): boolean {
  const stretches =
    lineFrom > lineStartOf(source, start)
      ? findPotentialStyleRuleStretches(
          source,
          start,
          end,
          [...findPrintedLineCuts(source), lineFrom].sort((a, b) => a - b),
          printedReadingOf(source),
          omittedEbnfColonsOf(source),
        )
      : findStyleRuleStretches(source)
  return stretches.some(([first, last]) => first < end && start < last)
}

/**
 * Whether the edits change the reading by changing which `;` the line rule
 * ignores (common.md, The `style` and `classDef` lines). A newly read separator
 * is harmless unless it completes an entity, enters a value, or becomes a
 * member. A gap can lose a U+2028 or U+2029 and join two segments. Compare the
 * remaining text with the same proposed spacing before checking the source
 * offsets: ignoring another `;` changes nothing when both omissions leave the
 * same text.
 * The printed text starts a new line at each offset in `lineBreaks`: a
 * separator that is newly ignored before one of them is harmless where the line
 * break ends the statement in its place, which `needsTerminator` denies.
 * `endsBeforeEmptyBlock` is given for a graph, where the line breaks are edits
 * and end a statement, so that no `;` is needed before them. It says whether
 * the statement before the `;` at `offset` also ends without it before an
 * empty description block that starts at `block`.
 */
export function editsChangeSemicolons(
  source: Source,
  start: number,
  edits: readonly TextEdit[],
  readsAsContent: (offset: number) => boolean,
  needsTerminator: (offset: number) => boolean,
  lineBreaks: readonly number[] = [],
  endsBeforeEmptyBlock?: (
    offset: number,
    block: number,
    endsLine: boolean,
  ) => boolean,
): boolean {
  const end = lineEndOf(source, start)
  const before = new Set(ignoredSemicolonsIn(readSegments(source, start, end)))
  const sorted = edits.toSorted(compareEdits)
  const printed = cutSegments(
    readSegments(source, start, end, { edits: sorted }),
    lineBreaks,
  )

  /**
   * Whether a printed line break follows the `;` before any other token than
   * those of empty description blocks, before which the statement also ends
   * without the `;`. Without `endsBeforeEmptyBlock`, `needsTerminator` answers
   * for those blocks.
   */
  function isLastBeforeLineBreak(offset: number): boolean {
    const next = lineBreaks.find((at) => at > offset)
    if (next === undefined) return false
    const following = findTokensBetween(source, offset + 1, next).filter(
      (token) =>
        token.type !== "Directive" &&
        token.type !== "IgnoredSemicolon" &&
        token.value.trim() !== "",
    )
    return (
      following.every((token) => isInEmptyDescriptionBlock(source, token)) &&
      (following.length === 0 ||
        endsBeforeEmptyBlock?.(offset, following[0].range[0], true) !== false)
    )
  }

  /**
   * Does losing this `;` change the reading? Only tokens that the lexer
   * reads need separating. Comments and directives need no separator, and an
   * empty statement, as after a description block, separates only two words.
   */
  function changesIfLost(offset: number): boolean {
    if (isHeldByComment(source, offset)) return false
    const next = endsBeforeEmptyBlock
      ? sorted.find(
          ({ range, replacement }) => replacement === "\n" && range[0] > offset,
        )
      : undefined
    const limit = next?.range[0] ?? end
    if (
      readsAsContent(offset) ||
      endsEntityName(source, offset) ||
      needsTerminator(offset)
    )
      return true
    if (isLastBeforeLineBreak(offset)) return false
    const [node] = nodesAt(source, offset)
    if (
      (node?.type === "FlowchartEmptyStatement" ||
        node?.type === "AgentflowEmptyStatement") &&
      !isWordCharacter(source.text[previousRead(source, offset)])
    )
      return false
    const following = findTokensBetween(source, offset + 1, limit)
    const nextRead = following.find(
      (token) =>
        token.type !== "Directive" && token.type !== "IgnoredSemicolon",
    )
    const endsWithoutIt =
      endsBeforeEmptyBlock?.(offset, nextRead?.range[0] ?? limit, false) ===
      true
    return (
      following.some(
        (token) =>
          token.type !== "Directive" &&
          token.type !== "IgnoredSemicolon" &&
          token.value.trim() !== "" &&
          !(endsWithoutIt && isInEmptyDescriptionBlock(source, token)),
      ) || statementContinuesAfter(source, offset)
    )
  }

  for (const segment of printed) {
    const after = ignoredSemicolonsIn([segment])
    if (
      withoutOffsets(segment, before).text ===
      withoutOffsets(segment, new Set(after)).text
    )
      continue
    for (const offset of after) {
      if (!before.has(offset) && changesIfLost(offset)) return true
    }
    if (before.size === 0) continue
    for (const [index, offset] of segment.offsets.entries()) {
      if (
        !before.has(offset) ||
        after.includes(offset) ||
        isHeldByComment(source, offset)
      )
        continue
      if (readsAsContent(offset)) return true
      // Whitespace alone before a kept `;` can disappear, leaving `#word;`
      // (common.md, Entities). Whitespace beside a directive there stays.
      const text = segment.text.slice(0, index)
      const value = text.trimEnd()
      const gap = source.text.slice(
        segment.offsets[value.length - 1] + 1,
        offset,
      )
      const prefix = gap.trim() === "" ? value : text
      let word = prefix.length
      while (isWordCharacter(prefix[word - 1])) word--
      if (word < prefix.length && prefix[word - 1] === "#") return true
    }
  }
  return false
}

/**
 * The lines of `kept` that stay as written: all but those that hold only rows
 * of a treemap or a tree view and can give each row its own line with
 * mermaid.js ignoring the same `;` (docs/treemap.md and docs/treeview.md,
 * Statements one per line).
 */
export function findUnsplittableLines(
  source: Source,
  kept: ReadonlySet<number>,
  statements: readonly { readonly range: Range; readonly isRow: boolean }[],
): ReadonlySet<number> {
  return new Set(
    [...kept].filter((line) => {
      const end = lineEndOf(source, line)
      const onLine = statements.filter(
        ({ range: [from, to] }) => from < end && to > line,
      )
      if (onLine.length === 0 || !onLine.every(({ isRow }) => isRow))
        return true
      const first = onLine[0].range[0]
      const last = onLine.at(-1)!.range[0]
      // A `;` between two rows would not stay with either of them.
      for (let at = first; at < last; at++) {
        if (
          source.text[at] === ";" &&
          !onLine.some(({ range }) => range[0] <= at && at < range[1])
        )
          return true
      }
      // Both readings count the `;` of a comment too.
      const written = new Set(
        findSemicolonsIgnoredAfterEdits(source, line, [], []),
      )
      const split = findSemicolonsIgnoredAfterEdits(
        source,
        line,
        [],
        onLine
          .map(({ range }) => range[0])
          .filter((start) => line < start && start < end),
      )
      return (
        split.length !== written.size ||
        split.some((offset) => !written.has(offset))
      )
    }),
  )
}

/**
 * The offsets of the `;` that the line rule ignores in the line that starts at
 * `line` once it is spaced by `edits`. With `asLineRule`, a U+2028 or U+2029
 * inside a comment ends a segment too.
 */
export function findSemicolonsIgnoredAfterEdits(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
  lineBreaks: readonly number[] = [],
  asLineRule = false,
): readonly number[] {
  const segments = readSegments(source, line, lineEndOf(source, line), {
    edits: edits.toSorted(compareEdits),
    asLineRule,
  })
  return ignoredSemicolonsIn(cutSegments(segments, lineBreaks))
}

/**
 * The `;` that the line rule reads otherwise on the line that starts at `line`,
 * spaced by `edits` and broken before each of `lineBreaks`, than spaced by
 * `editsBefore` alone: those that it then ignores, and those that it then
 * reads. A U+2028 or U+2029 inside a comment ends a segment for it.
 */
export function findSemicolonsReadOtherwise(
  source: Source,
  line: number,
  edits: readonly TextEdit[],
  lineBreaks: readonly number[],
  editsBefore: readonly TextEdit[] = edits,
): {
  readonly ignored: readonly number[]
  readonly read: readonly number[]
} {
  const before = findSemicolonsIgnoredAfterEdits(
    source,
    line,
    editsBefore,
    [],
    true,
  )
  const after = findSemicolonsIgnoredAfterEdits(
    source,
    line,
    edits,
    lineBreaks,
    true,
  )
  const beforeSet = new Set(before)
  const afterSet = new Set(after)
  return {
    ignored: after.filter((offset) => !beforeSet.has(offset)),
    read: before.filter((offset) => !afterSet.has(offset)),
  }
}

/**
 * Whether a token is in an empty description block, of which mermaid.js reads
 * nothing.
 */
function isInEmptyDescriptionBlock(source: Source, token: Token): boolean {
  return nodesAt(source, token.range[0]).some(isEmptyDescriptionBlock)
}

/**
 * Whether the directives that start at `directives`, between the header or a
 * statement on their line and a statement after them, go on a line of their
 * own: where the first of them is closed (docs/compatibility.md, Directives
 * between two statements). The lines that keep their statements together (see
 * `staysOnOneLine`) are not asked about.
 */
export function takesDirectivesOnOwnLine(
  source: Source,
  directives: number,
): boolean {
  return findClosedDirectiveRangeStartingAt(source, directives) !== undefined
}

/**
 * Whether the edits change which `;` the line rule ignores in the text from
 * `start` to the end of its line, broken before each of `lineBreaks`: one that
 * it ignores without them is read, or one that is read is ignored.
 */
export function editsChangeIgnoredSemicolons(
  source: Source,
  start: number,
  edits: readonly TextEdit[],
  lineBreaks: readonly number[] = [],
): boolean {
  return differInIgnoredSemicolons(
    findSemicolonsIgnoredAfterEdits(source, start, [], lineBreaks),
    findSemicolonsIgnoredAfterEdits(source, start, edits, lineBreaks),
  )
}

/** Whether two readings, each in source order, ignore different `;`. */
function differInIgnoredSemicolons(
  written: readonly number[],
  printed: readonly number[],
): boolean {
  return (
    printed.length !== written.length ||
    printed.some((offset, index) => offset !== written[index])
  )
}

/**
 * The `;` on the line of `start` that the line rule ignores as written and no
 * longer ignores once the edits are made.
 */
export function findSemicolonsReadAfterEdits(
  source: Source,
  start: number,
  edits: readonly TextEdit[],
): ReadonlySet<number> {
  const end = lineEndOf(source, start)
  const printed = new Set(
    ignoredSemicolonsIn(
      readSegments(source, start, end, {
        edits: edits.toSorted(compareEdits),
      }),
    ),
  )
  return new Set(
    ignoredSemicolonsIn(readSegments(source, start, end)).filter(
      (offset) => !printed.has(offset),
    ),
  )
}

/**
 * Gaps inside a colon/hash pair whose match the gap rules can change. Read
 * through the gaps that would lose their whitespace, and leave out the spaces
 * that would be added. A blank that neither rule changes still stops a match.
 * The innermost pair suffices: a later colon reaches the same hash.
 */
export function gapsInMatchingRuns(
  source: Source,
  start: number,
  styles: readonly TextEdit[],
  gapEdits: readonly TextEdit[],
): Set<number> {
  const gaps = gapEdits.toSorted(compareEdits)
  const edits = [...styles, ...gaps.filter((gap) => gap.replacement === "")]
  const protectedGaps = new Set<number>()
  let next = 0
  for (const { text, offsets } of readSegments(
    source,
    start,
    lineEndOf(source, start),
    { edits: edits.sort(compareEdits) },
  )) {
    const word = findStyleWord(text)
    if (word === -1) continue
    const last = text.lastIndexOf(";")
    let match = findColonAndHash(text, word, last)
    while (match !== undefined) {
      const [colon, hash] = match
      while (next < gaps.length && gaps[next].range[1] <= offsets[hash]) {
        const gap = gaps[next++]
        if (offsets[colon] < gap.range[0]) protectedGaps.add(gap.range[1])
      }
      match = findColonAndHash(text, hash + 1, last)
    }
  }
  return protectedGaps
}

/** Insertions precede a replacement at the same offset, as in `replaceInAtoms`. */
export function compareEdits(a: TextEdit, b: TextEdit): number {
  return a.range[0] - b.range[0] || a.range[1] - b.range[1]
}

/**
 * Whether the line rule ignores a `;` on the line of `offset` after it: a `;`
 * token that it ignores, or the `;` that ends a comment with only spaces and
 * tabs after it.
 */
function ignoresSemicolonAfter(source: Source, offset: number): boolean {
  const lineEnd = lineEndOf(source, offset)
  return (
    [...source.ignoredSemicolons].some(
      (semicolon) => offset <= semicolon && semicolon < lineEnd,
    ) ||
    source.root.comments.some(
      (comment) =>
        offset <= comment.range[0] &&
        comment.range[0] < lineEnd &&
        ignoredSemicolonEndingComment(source, comment.range) !== undefined,
    )
  )
}

/**
 * Whether the token at `range` lies in a stretch of the line rule (see
 * `isInsideStyleRuleStretch`) that holds whitespace between its start and the
 * token. The whitespace before the token in the stretch keeps whether it is
 * there only while the `#` that ends the stretch stands on the line of the
 * token: printed with that `#` on a line of its own, the line rule ends the
 * stretch earlier, and a second formatting would print the whitespace as
 * anywhere else.
 */
export function followsGapsOfStyleRuleStretch(
  source: Source,
  range: Range,
): boolean {
  const stretch = findSourceStyleRuleStretches(source).find(
    ([first, last]) => first < range[0] && range[1] <= last,
  )
  if (stretch === undefined || !ignoresSemicolonAfter(source, range[1])) {
    return false
  }
  let end = range[0]
  while (end > stretch[0] && isSpaceOrTab(source.text[end - 1])) end--
  for (let at = stretch[0]; at < end; at++) {
    if (isSpaceOrTab(source.text[at])) return true
  }
  return false
}

/**
 * The end of the stretch that the line rule may read (see
 * `isInsideStyleRuleStretch`) that holds the whitespace after `offset`, or
 * `offset` when no stretch does.
 */
export function styleRuleStretchEnd(source: Source, offset: number): number {
  const stretch = findStyleRuleStretches(source).find(
    ([first, last]) => first < offset && offset < last,
  )
  return stretch === undefined ? offset : stretch[1]
}

/** The stretches of each source, found once per source. */
const styleRuleStretchesBySource = new WeakMap<
  Source,
  readonly (readonly [number, number])[]
>()

/** The stretches that the line rule reads in the source as written. */
const sourceStyleRuleStretchesBySource = new WeakMap<
  Source,
  readonly (readonly [number, number])[]
>()

/** The offsets of the closings that go to a line of their own, of each source. */
const closingStartsBySource = new WeakMap<Source, readonly number[]>()

/** The `;` that end a comment and that the line rule ignores, of each source. */
const commentEndSemicolonsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets of the `;` that end a comment and that the line rule ignores,
 * with only spaces and tabs after them (see `ignoredSemicolonAtCommentEnd`).
 * Where whitespace follows, the comment holds the `;`, so no token starts
 * there, but the printer prints the `;` without that whitespace, as the token
 * that it is where nothing follows.
 */
function commentEndSemicolonsOf(source: Source): ReadonlySet<number> {
  let found = commentEndSemicolonsBySource.get(source)
  if (found === undefined) {
    found = new Set(
      source.root.comments
        .map((comment) => ignoredSemicolonAtCommentEnd(source, comment.range))
        .filter((offset) => offset !== undefined),
    )
    commentEndSemicolonsBySource.set(source, found)
  }
  return found
}

/**
 * Whether the `;` at `offset` completes the start of a comment into an entity,
 * as in `#59;`: the printer prints such a `;` also where the line rule ignores
 * it, and mermaid.js reads an entity there once the rule no longer does
 * (common.md, Entities).
 */
function completesComment(source: Source, offset: number): boolean {
  const { comments } = source.root
  const next = findFirstIndex(comments, ({ range }) => range[0] >= offset)
  return next > 0 && endsEntityName(source, offset, comments[next - 1].range[0])
}

/**
 * The index in `segment` of its last `;` kept by the shared rules, or -1.
 * A graph can keep more separators, as after `click`. For those lines
 * `protectJoinedLine` compares the proposed spacing with the written line.
 * The shared rules drop the `;` ignored at the end of the line (see
 * `isDroppedSemicolon`) and the `;` tokens that separate statements on a line
 * that keeps no `;` of its own (see `findSemicolonLines`). A `;` inside a token
 * stays, except one that ends a comment without completing an entity and that
 * the line rule ignores, which the printer prints as the token that it is where
 * no whitespace follows. The
 * line that it prints has the rule only through the `;` that stay, so a stretch
 * is decided by those, or a second formatting would find none. `lineStart` is
 * the start of the line that holds the segment.
 */
function findLastKeptSemicolon(
  source: Source,
  lineStart: number,
  segment: ReadableSegment,
  reading: LineReading,
): number {
  const keepsSeparators = findSemicolonLines(source, reading).has(lineStart)
  for (let index = segment.text.lastIndexOf(";"); index !== -1;) {
    const offset = segment.offsets[index]
    const isToken =
      findTokenStartingAt(source, offset)?.value === ";" ||
      commentEndSemicolonsOf(source).has(offset)
    // A grammatical `;` is printed, so the line rule may still take it.
    if (
      !isToken ||
      grammaticalSemicolonsOf(source).has(offset) ||
      completesComment(source, offset) ||
      (keepsSeparators && !isDroppedSemicolon(source, offset, reading))
    ) {
      return index
    }
    index = index === 0 ? -1 : segment.text.lastIndexOf(";", index - 1)
  }
  return -1
}

const omittedEbnfColonsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets of the two `:` of each EBNF `::=` that is printed `=`. Where
 * dropping the colons changes which `;` the line rule ignores and the text
 * without them does not read as written (see `readsAsWritten`), each `::=` on
 * a line that needs it stays (see `neededKeeps`). The spelling and the layout
 * ask this before the other respellings are known
 * (common.md, The `style` and `classDef` lines; docs/railroad.md, Assignment).
 */
export function omittedEbnfColonsOf(source: Source): ReadonlySet<number> {
  const cached = omittedEbnfColonsBySource.get(source)
  if (cached !== undefined) return cached
  const omitted = new Set<number>()
  for (const token of source.root.tokens) {
    if (token.type !== "Punctuator" || token.value !== "::=") continue
    omitted.add(token.range[0])
    omitted.add(token.range[0] + 1)
  }
  if (omitted.size > 0) {
    const written = readSegments(source, 0, source.text.length, {
      asLineRule: true,
    })
    const shortened = readSegments(source, 0, source.text.length, {
      omitted,
      asLineRule: true,
    })
    const changed = changedRailroadSemicolons(written, shortened)
    if (changed.size > 0) {
      /** Whether the text reads as written with the colons of `lines`. */
      function reads(lines: ReadonlySet<ReadableSegment>): boolean {
        const rest = new Set(omitted)
        for (const { offsets } of lines) {
          for (const at of offsets) rest.delete(at)
        }
        let text = ""
        let from = 0
        for (const colon of rest) {
          text += source.text.slice(from, colon)
          from = colon + 1
        }
        return readsAsWritten(source, text + source.text.slice(from))
      }

      const changedLines = written.filter(({ offsets }) =>
        offsets.some((at) => changed.has(at)),
      )
      for (const { offsets } of neededKeeps(changedLines, reads)) {
        for (const at of offsets) omitted.delete(at)
      }
    }
  }
  omittedEbnfColonsBySource.set(source, omitted)
  return omitted
}

/**
 * The colons that the printer leaves out of the lines it prints: those of a
 * `::=` (see `omittedEbnfColonsOf`) and the one of a radar or cynefin header.
 */
function printedOmittedColonsOf(source: Source): ReadonlySet<number> {
  const omitted = omittedEbnfColonsOf(source)
  const { type } = source.root.body
  if (type !== "CynefinDiagram" && type !== "RadarDiagram") return omitted
  const respellings = findRespellings(source)
  const headerColons = source.root.tokens
    .filter(
      (token) =>
        token.value === ":" && respellings.get(token.range[0])?.text === "",
    )
    .map((token) => token.range[0])
  return new Set([...omitted, ...headerColons])
}

/**
 * The units of `kept` that have to stay as written: in order, those are given
 * up that the text still reads as written without (docs/railroad.md,
 * Semicolons). `reads` prints the whole diagram, so units are given up
 * together: all at first, and then one, and twice as many after each time that
 * none of them has to stay.
 */
export function neededKeeps<T>(
  kept: readonly T[],
  reads: (kept: ReadonlySet<T>) => boolean,
): Set<T> {
  let needed = new Set(kept)
  let size = kept.length
  for (let start = 0; start < kept.length;) {
    const rest = new Set(needed)
    for (const unit of kept.slice(start, start + size)) rest.delete(unit)
    if (reads(rest)) {
      needed = rest
      start += size
      size *= 2
    } else {
      if (size === 1) start++
      size = 1
    }
  }
  return needed
}

/**
 * Whether the diagram with its body printed as `formatted` reads as written
 * (see `readsAsWritten`).
 */
export function printedBodyReadsAsWritten(
  source: Source,
  formatted: string,
): boolean {
  const prefix = source.text.slice(0, source.root.body.range[0])
  return readsAsWritten(source, `${prefix}${formatted}\n`)
}

/**
 * The `;` of the written segments that the line rule ignores on only one side
 * of a change. The written segments already leave out what mermaid.js removes
 * before the line rule.
 */
function changedRailroadSemicolons(
  written: readonly ReadableSegment[],
  printed: readonly ReadableSegment[],
): Set<number> {
  const before = new Set(ignoredSemicolonsIn(written))
  const after = new Set(ignoredSemicolonsIn(printed))
  return new Set(
    written.flatMap(({ text, offsets }) =>
      offsets.filter(
        (offset, index) =>
          text[index] === ";" && before.has(offset) !== after.has(offset),
      ),
    ),
  )
}

/**
 * Whether `printed` parses to the same reading. Comments, ignored `;`, hidden
 * directive contents, description delimiters, quote kinds, `::=` for `=`, and
 * the ordinary spacing of texts are not compared (docs/railroad.md, Semicolons).
 */
export function readsAsWritten(source: Source, printed: string): boolean {
  let root: Root
  try {
    root = parse(printed)
  } catch (error) {
    if (error instanceof Error && error.name === "ParseError") return false
    throw error
  }
  const written = comparedTokens(source.root)
  const read = comparedTokens(root)
  return (
    written.length === read.length &&
    written.every((token, index) => token === read[index])
  )
}

/** The tokens of `root` that `readsAsWritten` compares, one string each. */
function comparedTokens(root: Root): string[] {
  const units = findNodes(
    root,
    (node) =>
      (node.type === "RailroadIgnoredText" && node.kind === "directive") ||
      node.type === "RailroadAccDescrStatement" ||
      node.type === "RailroadAccDescrBlockStatement",
  ).map((node) => ({
    range: node.range,
    reading:
      node.type === "RailroadAccDescrStatement" ||
      node.type === "RailroadAccDescrBlockStatement"
        ? `description ${collapseRuns(
            (node.value?.value ?? "")
              .split("\n")
              .map((line) => line.trim())
              .join(" "),
          ).trim()}`
        : "hidden directive",
  }))
  let next = 0
  const found: string[] = []
  for (const { type, value, range } of root.tokens) {
    if (type === "IgnoredSemicolon") continue
    while (next < units.length && units[next].range[1] <= range[0]) next++
    if (next < units.length && units[next].range[0] <= range[0]) {
      // Compare each hidden directive or description once, in tree order.
      if (units[next].range[0] === range[0]) found.push(units[next].reading)
    } else if (type === "String") {
      found.push(`String ${collapseRuns(value.slice(1, -1))}`)
    } else if (type === "RawText") {
      found.push(`RawText ${collapseRuns(value.trim())}`)
    } else {
      found.push(`${type} ${value === "::=" ? "=" : value}`)
    }
  }
  return found
}

const printedLineCutsBySource = new WeakMap<Source, readonly number[]>()

/**
 * The offsets where the printer starts a new line. In a railroad diagram a
 * rule or description block starts one unless a `;` or a hidden form keeps
 * its line together (docs/railroad.md, Semicolons and Hidden boundaries).
 * The comments before the statement go with it, also where a directive stands
 * between them and the statement, so the cut follows its last preceding token
 * that is no directive.
 */
export function findPrintedLineCuts(source: Source): readonly number[] {
  const cached = printedLineCutsBySource.get(source)
  if (cached !== undefined) return cached
  const cuts = readPrintedLineCuts(source)
  printedLineCutsBySource.set(source, cuts)
  return cuts
}

/** The offsets of `findPrintedLineCuts`, without the cache. */
function readPrintedLineCuts(source: Source): readonly number[] {
  const { body } = source.root
  if (body.type !== "RailroadDiagram") {
    const { starts, blockEnds } = statementsByLineOf(source)
    // Only a line with a description block is split in the other diagrams
    // (see `splitBreaksOf`).
    const lines = new Set(blockEnds.keys())
    if (body.type === "FlowchartDiagram" || body.type === "AgentflowDiagram")
      for (const start of starts) lines.add(lineStartOf(source, start))
    const cuts = [...lines].flatMap((line) => splitBreaksOf(source, line) ?? [])
    appendItems(cuts, findMovedClosingStarts(source))
    return cuts.sort((a, b) => a - b)
  }
  const kept = withHiddenFormLines(
    source,
    findSemicolonLines(source),
    findFormsKeepingLines(
      source,
      body.body.filter((item) => item.type === "RailroadIgnoredText"),
    ),
  )
  const cuts: number[] = []
  for (const item of body.body) {
    if (
      item.type !== "RailroadRule" &&
      item.type !== "RailroadAccDescrBlockStatement"
    )
      continue
    const line = lineStartOf(source, item.range[0])
    let previous = findTokenEndingBefore(source, item.range[0])
    while (previous?.type === "Directive")
      previous = findTokenEndingBefore(source, previous.range[0])
    if (!kept.has(line) && previous !== undefined && previous.range[1] > line)
      cuts.push(previous.range[1])
  }
  return cuts
}

/**
 * The stretch of each printed line-rule segment that holds `style` or
 * `classDef`, later a `:`, later a `#`, and later a `;`: from the first `:`
 * after the word to the last `#` before the last `;`. Only whitespace in
 * that stretch can decide the rule (see `isInsideStyleRuleStretch`).
 */
function findStyleRuleStretches(
  source: Source,
): readonly (readonly [number, number])[] {
  const cached = styleRuleStretchesBySource.get(source)
  if (cached !== undefined) return cached
  const stretches = findStretchesOfLines(
    source,
    findPrintedLineCuts(source),
    printedReadingOf(source),
    printedOmittedColonsOf(source),
  )
  styleRuleStretchesBySource.set(source, stretches)
  return stretches
}

/**
 * The stretches that the line rule reads in the source as written, where no
 * closing goes to a line of its own. A closing stays on its line where one of
 * them holds whitespace before it (see `followsGapsOfStyleRuleStretch`), so
 * this is the set that decides where a closing goes.
 */
function findSourceStyleRuleStretches(
  source: Source,
): readonly (readonly [number, number])[] {
  const cached = sourceStyleRuleStretchesBySource.get(source)
  if (cached !== undefined) return cached
  const stretches = findStretchesOfLines(source, [], writtenReadingOf(source))
  sourceStyleRuleStretchesBySource.set(source, stretches)
  return stretches
}

/**
 * The stretches of every line of the source, with the segments of the line
 * rule cut at the offsets in `cuts`, where the printer starts a new line.
 * `reading` is those lines (see `isDroppedSemicolon`), `omitted` the characters
 * lost to respelling.
 */
function findStretchesOfLines(
  source: Source,
  cuts: readonly number[],
  reading: LineReading,
  omitted?: ReadonlySet<number>,
): readonly (readonly [number, number])[] {
  const stretches: (readonly [number, number])[] = []
  let start = 0
  while (start <= source.text.length) {
    const end = lineEndOf(source, start)
    appendItems(
      stretches,
      findPotentialStyleRuleStretches(
        source,
        start,
        end,
        cuts,
        reading,
        omitted,
      ),
    )
    start = end + 1
  }
  return stretches
}

/** The diagrams in whose printed lines a closing ends the line before it. */
const cutLineDiagrams: ReadonlySet<string> = new Set([
  "AgentflowDiagram",
  "FlowchartDiagram",
  "SequenceDiagram",
])

/** The copies of the graphs on which their closings are judged. */
const judgedCopies = new WeakSet<Source>()

/** The judged copy of each graph. */
const judgedCopiesBySource = new WeakMap<Source, Source>()

/**
 * The offsets of the closings and dividers that the printer puts on a line of
 * its own: those that nothing keeps on the line before them (see
 * `findMovedStartsOfLine`), of a sequence, flowchart, or agentflow diagram. A
 * closing that a statement follows on its line is not among them, although it
 * moves as well where the layout prints each statement of that line on a line
 * of its own (`end;B-->accTitle;end;`).
 *
 * The `#` of a comment after such a closing leaves the line that it ended a
 * stretch of, so the line that the printer prints holds the stretches of the
 * text before the closing only, and the whitespace that lay in the longer
 * stretch is printed as anywhere else (docs/sequence.md, Semicolons). The last
 * `;` before the closing can be the one that the line rule ignores there
 * (docs/flowchart.md, Semicolons).
 */
function findMovedClosingStarts(source: Source): readonly number[] {
  const cached = closingStartsBySource.get(source)
  if (cached !== undefined) return cached
  const starts: number[] = []
  if (cutLineDiagrams.has(source.root.body.type)) {
    for (const line of findLineBreakCandidates(source).keys())
      appendItems(starts, findMovedStartsOfLine(source, line))
    starts.sort((a, b) => a - b)
  }
  const moved =
    starts.length === 0 || judgedCopies.has(source)
      ? starts
      : findJudgedClosings(source, starts)
  closingStartsBySource.set(source, moved)
  return moved
}

/**
 * A copy of a graph that is read with every closing that can move on a line of
 * its own. The layouts decide which closings do by what that changes, so they
 * judge the copy: what is cached for the source itself reads only the closings
 * that do move.
 */
export function judgedCopyOf(source: Source): Source {
  let copy = judgedCopiesBySource.get(source)
  if (copy === undefined) {
    copy = { ...source }
    judgedCopies.add(copy)
    judgedCopiesBySource.set(source, copy)
  }
  return copy
}

/** Whether `source` is a copy of `judgedCopyOf`. */
export function isJudgedCopy(source: Source): boolean {
  return judgedCopies.has(source)
}

/**
 * The closings of `starts` that go to lines of their own: a flowchart or an
 * agentflow diagram keeps those that its layouts do not move.
 */
function findJudgedClosings(
  source: Source,
  starts: readonly number[],
): readonly number[] {
  const { type } = source.root.body
  if (type === "SequenceDiagram") return starts
  const layouts =
    type === "AgentflowDiagram" ? agentflowLayouts : flowchartLayouts
  const { splitClosings } = layouts.blockKeptLines(judgedCopyOf(source))
  const moved = new Set(splitClosings)
  return starts.filter((at) => moved.has(at))
}

/** The closings of the blocks of each source, found once. */
const blockClosingsBySource = new WeakMap<Source, readonly Token[]>()

/** Whether a node is a block statement of a sequence diagram, which `end` closes. */
function isSequenceBlock(node: Node): boolean {
  const kind = classifySequenceStatement(node)?.kind
  return kind === "body" || kind === "sections"
}

/**
 * The closings of the blocks of a sequence diagram, none for another diagram:
 * the last token of each block statement. A closing is judged by the node that
 * it ends and not by its spelling, here and wherever a closing is looked for.
 */
function findBlockClosings(source: Source): readonly Token[] {
  const cached = blockClosingsBySource.get(source)
  if (cached !== undefined) return cached
  const closings: Token[] = []
  if (source.root.body.type === "SequenceDiagram") {
    for (const node of findNodes(source.root.body, isSequenceBlock)) {
      const closing = findTokenEndingBefore(source, node.range[1])
      if (closing !== undefined) closings.push(closing)
    }
  }
  blockClosingsBySource.set(source, closings)
  return closings
}

/** The `;` that the line rule ignores in the lines that the printer prints, of each source. */
const printedIgnoredSemicolonsBySource = new WeakMap<Source, OffsetLookup>()

/** The `joined` lines of each graph (see `KeptLines`), while and once decided. */
const graphJoinedLines = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The set that the `joined` lines of a graph are decided into. The decision
 * itself asks which `;` the line rule ignores in the printed lines, which the
 * lines that it has joined so far answer, so it takes the set before it fills
 * it.
 */
export function createGraphJoinedLines(source: Source): Set<number> {
  const joined = new Set<number>()
  graphJoinedLines.set(source, joined)
  return joined
}

/** The `joined` lines of a graph, as far as they are decided. */
function graphJoinedLinesOf(source: Source): ReadonlySet<number> {
  if (!graphJoinedLines.has(source)) {
    if (source.root.body.type === "AgentflowDiagram")
      findAgentflowKeptLines(source)
    else findFlowchartKeptLines(source)
  }
  return graphJoinedLines.get(source)!
}

/**
 * The offsets of the `;` that the line rule ignores in the lines that the
 * printer prints, which are the lines of the source cut where a closing goes to
 * a line of its own (see `findMovedClosingStarts`): the `;` that the rule
 * ignores in the source, which mermaid.js removes from the text, and the `;`
 * that it ignores in the text before the closing without them, whose last `;`
 * is then the one that the rule ignores in the line that the printer prints
 * (docs/sequence.md and docs/flowchart.md, Semicolons). In a flowchart or an
 * agentflow diagram, a `;` that the rule would not ignore once its line is
 * split is ignored only where the line stays together.
 */
export function printedIgnoredSemicolonsOf(source: Source): OffsetLookup {
  const cached = printedIgnoredSemicolonsBySource.get(source)
  if (cached !== undefined) return cached
  const cuts = findMovedClosingStarts(source)
  let printed: OffsetLookup = source.ignoredSemicolons
  if (cuts.length > 0) {
    const set = new Set(source.ignoredSemicolons)
    const whereKept = new Set<number>()
    for (const [offset, segments] of findSemicolonsIgnoredOnCutLines(source)) {
      if (staysIgnoredWhereSplit(source, offset, segments)) set.add(offset)
      else whereKept.add(offset)
    }
    printed =
      whereKept.size === 0
        ? set
        : {
            has: (offset) =>
              set.has(offset) ||
              (whereKept.has(offset) && staysWithItsLine(source, offset)),
          }
  }
  printedIgnoredSemicolonsBySource.set(source, printed)
  return printed
}

/**
 * The `;` that the line rule ignores and that end the printed line before a
 * closing that goes to a line of its own, with only whitespace after them: such
 * a `;` does not separate the word before it from the next statement
 * (docs/flowchart.md, Statements one per line).
 */
export function findSemicolonsIgnoredBeforeMovedClosings(
  source: Source,
): ReadonlySet<number> {
  const cuts = findMovedClosingStarts(source)
  return new Set(
    [...findSemicolonsIgnoredOnCutLines(source).keys()].filter((offset) => {
      const cut = cuts[findFirstIndex(cuts, (start) => start > offset)]
      return (
        cut !== undefined && source.text.slice(offset + 1, cut).trim() === ""
      )
    }),
  )
}

/**
 * The `;` that the line rule ignores on the lines that are cut where a closing
 * goes to a line of its own, each with the segments that its line was read in.
 */
function findSemicolonsIgnoredOnCutLines(
  source: Source,
): ReadonlyMap<number, ReturnType<typeof readSegments>> {
  const cuts = findMovedClosingStarts(source)
  const found = new Map<number, ReturnType<typeof readSegments>>()
  const lines = new Set(cuts.map((cut) => lineStartOf(source, cut)))
  const edits = findStyleEditsOnCutLines(source, lines)
  for (const first of lines) {
    const segments = readSegments(source, first, lineEndOf(source, first), {
      edits: edits.slice(
        findFirstIndex(edits, ({ range }) => range[0] >= first),
      ),
    }).map((segment) =>
      withoutOffsets(segment, findSemicolonsLeavingLine(source, first, cuts)),
    )
    for (const offset of ignoredSemicolonsIn(cutSegments(segments, cuts))) {
      if (offset >= 0) found.set(offset, segments)
    }
  }
  return found
}

/**
 * The edits that the printer makes in the styles of a flowchart or an agentflow
 * diagram on `lines`, which start at those offsets, in source order: the line
 * rule matches `fill:#f00 ;` and not the printed `fill: #f00 ;`, whose `;` ends
 * the statement (docs/flowchart.md, Semicolons).
 */
function findStyleEditsOnCutLines(
  source: Source,
  lines: ReadonlySet<number>,
): readonly TextEdit[] {
  const statements = findNodes(source.root.body, isStyleStatement).filter(
    (statement) => lines.has(lineStartOf(source, statement.range[0])),
  )
  if (statements.length === 0) return []
  // The `;` that the rule ignores on the printed lines follow from these edits,
  // so the lines are read with those that it ignores as written.
  const ownLines = findLinesWithOwnSemicolons(source, {
    ignored: source.ignoredSemicolons,
    startOf: (offset) => printedLineStartOf(source, offset),
    endOf: (offset) => printedLineEndOf(source, offset),
  })
  return statements
    .flatMap((statement) =>
      styleListEdits(
        source,
        statement,
        isFlowchartStyleStatement(statement)
          ? flowchartStyleListUse(source, statement)
          : agentflowStyleListUse(statement),
        ownLines,
      ),
    )
    .sort(compareEdits)
}

/**
 * The `;` that the line rule ignores on the line that starts at `first` and
 * that the printed lines before it are read without. A sequence diagram drops
 * each of them. A flowchart or an agentflow diagram reads without those that
 * go to another line with a closing: one that stays before the closing is
 * still the one that the rule ignores there (docs/flowchart.md, Semicolons).
 */
function findSemicolonsLeavingLine(
  source: Source,
  first: number,
  cuts: readonly number[],
): ReadonlySet<number> {
  if (source.root.body.type === "SequenceDiagram")
    return source.ignoredSemicolons
  const cut = cuts.find((start) => start > first)
  return new Set(
    [...source.ignoredSemicolons].filter(
      (offset) => cut !== undefined && offset > cut,
    ),
  )
}

/**
 * Whether the statements of the line of `offset` stay together once the closings
 * that move are on lines of their own (see `isKeptTogetherAfterBreaks`).
 */
function staysWithItsLine(source: Source, offset: number): boolean {
  const line = lineStartOf(source, offset)
  const end = lineEndOf(source, offset)
  return isKeptTogetherAfterBreaks(
    source,
    offset,
    findMovedClosingStarts(source).filter(
      (start) => start > line && start < end,
    ),
    graphJoinedLinesOf(source),
  )
}

/**
 * Whether the `;` at `offset`, which the line rule ignores in the line of
 * `segments` cut at the closings, is ignored in the line that the printer prints
 * it on whether or not that line stays together. A flowchart or an agentflow
 * diagram prints each statement of a line on a line of its own unless the line
 * is kept together, so for the `;` to be ignored where it is split, it has to
 * end its line and the rule has to match from the start of the statement before
 * it (docs/flowchart.md, Semicolons).
 */
function staysIgnoredWhereSplit(
  source: Source,
  offset: number,
  segments: ReturnType<typeof readSegments>,
): boolean {
  const { type } = source.root.body
  if (
    source.ignoredSemicolons.has(offset) ||
    (type !== "FlowchartDiagram" && type !== "AgentflowDiagram")
  )
    return true
  const cuts = findMovedClosingStarts(source)
  const end =
    cuts[findFirstIndex(cuts, (start) => start > offset)] ??
    lineEndOf(source, offset)
  // What follows the `;` on a line that is split is printed after it on a line
  // of its own, where the rule does not match and the `;` would be read.
  if (
    findTriviaBetween(source, offset + 1, end).length > 0 ||
    findTokensBetween(source, offset + 1, end).some(
      (token) => source.text.slice(...token.range).trim() !== "",
    )
  )
    return false
  const last = findUnitEnd(source, end, offset)
  const statement = findHoldingStatement(source, last - 1)
  if (statement === undefined) return true
  const starts = [...cuts, statement.range[0]].sort((a, b) => a - b)
  return ignoredSemicolonsIn(cutSegments(segments, starts)).includes(offset)
}

/**
 * Whether the line rule ignores the `;` at `offset` on a printed line that ends
 * at `end`: as `printedIgnoredSemicolonsOf`, also where the printer starts a new
 * line at `end` for another reason than a closing, as before a section keyword.
 * The rule reads the line with every `;` that it holds, once.
 */
export function isIgnoredOnPrintedLineEndingAt(
  source: Source,
  offset: number,
  end: number,
): boolean {
  if (printedIgnoredSemicolonsOf(source).has(offset)) return true
  const first = lineStartOf(source, offset)
  const segments = readSegments(source, first, lineEndOf(source, first))
  const cuts = [...findMovedClosingStarts(source), end].sort((a, b) => a - b)
  return ignoredSemicolonsIn(cutSegments(segments, cuts)).includes(offset)
}

/**
 * Whether the line rule ignores a `;` that stands after `printed`, the printed
 * text of a line without its directives. For a line that the printer ends where
 * the written line goes on, since the written text does not say how the printer
 * spaces it: `fill:#f00` printed as `fill: #f00` keeps the `;`.
 */
export function isIgnoredAfterPrintedText(printed: string): boolean {
  const text = `${printed};`
  const offsets = Array.from({ length: text.length }, (_, index) => index)
  // The rule reads one line, and the printed text can hold earlier lines, of a
  // string or of a nested block.
  const start =
    Math.max(
      text.lastIndexOf("\n"),
      text.lastIndexOf("\r"),
      text.lastIndexOf("\u2028"),
      text.lastIndexOf("\u2029"),
    ) + 1
  return ignoredSemicolonsIn([
    { text: text.slice(start), offsets: offsets.slice(start) },
  ]).includes(printed.length)
}

/**
 * Whether taking the `;` at `offset`, one that the line rule ignores, out of
 * its line changes which `;` the rule ignores there (common.md, The `style` and
 * `classDef` lines): the rule takes the last `;` of a segment, so without this
 * one it can take an earlier `;` of the line, and mermaid.js then reads another
 * text (docs/mindmap.md, Node text).
 */
export function changesIgnoredSemicolonsWithout(
  source: Source,
  offset: number,
  reading: LineReading = printedReadingOf(source),
): boolean {
  return changesIgnoredSemicolonsBetween(
    source,
    reading.startOf(offset),
    reading.endOf(offset),
    new Set([offset]),
  )
}

/**
 * Whether the line rule ignores other `;` in the text from the start of the
 * line of `start` to `end`, read as one line without the characters at the
 * offsets in `leftOut`, than it ignores there as written.
 */
export function changesIgnoredSemicolonsAsOneLine(
  source: Source,
  start: number,
  end: number,
  leftOut: ReadonlySet<number>,
): boolean {
  return changesIgnoredSemicolonsBetween(
    source,
    lineStartOf(source, start),
    end,
    leftOut,
  )
}

/** `changesIgnoredSemicolonsAsOneLine` for the text from `first` itself. */
function changesIgnoredSemicolonsBetween(
  source: Source,
  first: number,
  end: number,
  leftOut: ReadonlySet<number>,
): boolean {
  // A U+2028 or a U+2029 that is left out ends no segment.
  const segments = readSegments(source, first, end, { omitted: leftOut })
  const ignored = ignoredSemicolonsIn(segments).filter((other) => other >= 0)
  const before = [...source.ignoredSemicolons].filter(
    (other) => !leftOut.has(other) && first <= other && other < end,
  )
  return (
    ignored.length !== before.length ||
    ignored.some((other) => !source.ignoredSemicolons.has(other))
  )
}

/** The segments of the lines that hold a separator in a gap, by line start. */
const writtenSegmentsBySource = new WeakMap<
  Source,
  Map<number, readonly ReadableSegment[]>
>()

/** The segments of the line as written, read once. */
function writtenSegmentsOf(
  source: Source,
  line: number,
): readonly ReadableSegment[] {
  let lines = writtenSegmentsBySource.get(source)
  if (lines === undefined) {
    lines = new Map()
    writtenSegmentsBySource.set(source, lines)
  }
  let segments = lines.get(line)
  if (segments === undefined) {
    segments = readSegments(source, line, lineEndOf(source, line))
    lines.set(line, segments)
  }
  return segments
}

/**
 * Whether `[start, end)` holds a U+2028 or U+2029 in whose place spaces change
 * which `;` of the line the line rule of mermaid.js ignores: the character ends
 * what the rule reads, so without it the rule can take another `;`, or one
 * where it took none. The characters of a gap are replaced together. A gap that
 * holds one stays as written (docs/sequence.md, Line separators).
 */
export function holdsSeparatorTheLineRuleNeeds(
  source: Source,
  start: number,
  end: number,
): boolean {
  let holds = false
  for (let offset = start; offset < end && !holds; offset++)
    holds = isLineSeparator(source.text[offset])
  if (!holds) return false
  // Only the segments that the separators of the gap stand between change.
  const segments = writtenSegmentsOf(source, lineStartOf(source, start))
  const from = findFirstIndex(
    segments,
    ({ separator }) => separator === undefined || separator >= start,
  )
  const to = findFirstIndex(
    segments,
    ({ separator }) => separator === undefined || separator >= end,
  )
  const parts = segments.slice(from, to + 1)
  return differInIgnoredSemicolons(
    ignoredSemicolonsIn(parts),
    ignoredSemicolonsIn([joinSegments(parts, " ")]),
  )
}

/**
 * Whether the statements before the statement that starts at `start` can leave
 * its line: nothing keeps the line together (see `keepsLineTogether`), and the
 * line rule ignores the same `;` from `start` to the end of the line without
 * them as with them.
 */
export function partsFromStatementsBefore(
  source: Source,
  start: number,
): boolean {
  const end = lineEndOf(source, start)
  const ignored = [...source.ignoredSemicolons].filter(
    (offset) => start <= offset && offset < end,
  )
  if (
    ignored.length === 0 ||
    keepsLineTogether(source, lineStartOf(source, start))
  )
    return false
  const alone = ignoredSemicolonsIn(readSegments(source, start, end))
  return (
    alone.length === ignored.length &&
    ignored.every((offset) => alone.includes(offset))
  )
}

/** The segment without the characters at the offsets in `removed`. */
function withoutOffsets(
  segment: ReadableSegment,
  removed: ReadonlySet<number>,
): ReadableSegment {
  const kept = segment.offsets.flatMap((offset, index) =>
    removed.has(offset) ? [] : [index],
  )
  return {
    ...segment,
    text: kept.map((index) => segment.text[index]).join(""),
    offsets: kept.map((index) => segment.offsets[index]),
  }
}

/** The start of the earliest node that ends at each offset, of each source. */
const earliestNodeStartsBySource = new WeakMap<
  Source,
  ReadonlyMap<number, number>
>()

/**
 * Whether the token closes a block around the block that `closing` closes: a
 * node that starts before `closing` ends with the token. The token is judged
 * by the node that it ends and not by its spelling, since a node or a state
 * named `end` or `End` stands where a closing stands and is no closing.
 */
export function closesEnclosingBlock(
  source: Source,
  closing: Token,
  token: Token,
): boolean {
  let starts = earliestNodeStartsBySource.get(source)
  if (starts === undefined) {
    const found = new Map<number, number>()
    // The body of the diagram is no block that a closing closes: it ends with
    // its last token, whatever that is.
    for (const node of findNodes(
      source.root.body,
      (candidate) => candidate !== source.root.body,
    )) {
      const start = found.get(node.range[1])
      if (start === undefined || node.range[0] < start)
        found.set(node.range[1], node.range[0])
    }
    starts = found
    earliestNodeStartsBySource.set(source, starts)
  }
  return (starts.get(token.range[1]) ?? Infinity) < closing.range[0]
}

/**
 * Whether the block printer puts the closing at `closingStart` on its own
 * line (see `PrintedBlock.closingJoin`). Before the body is printed, look
 * back over the whitespace before the closing to find its last line.
 */
export function splitsClosing(
  source: Source,
  kept: KeptLines,
  closingStart: number,
  keptClosingJoin?: string,
  printedEnd?: number,
): boolean {
  if (kept.splitClosings !== undefined) {
    const { first } = printedLineOf(source, closingStart, { kept })
    // Where only directives stand before the closing on its line, it joins
    // nothing.
    return (
      first === closingStart ||
      (printedEnd !== undefined && printedEnd <= first)
    )
  }
  if (kept.closingsAfterMoved?.has(closingStart)) return true
  const line = lineStartOf(source, closingStart)
  if (
    (!kept.joined.has(line) && !kept.verbatim.has(line)) ||
    kept.releases?.(closingStart) === true
  )
    return true
  let end = printedEnd ?? closingStart
  if (printedEnd === undefined) {
    while (
      end > line &&
      isWhitespace(source.text[end - 1]) &&
      source.text[end - 1] !== "\n"
    )
      end--
  }
  if (lineStartOf(source, end - 1) !== line) return true
  if (kept.verbatim.has(line) || keptClosingJoin !== undefined) return false
  const closing = findTokenStartingAt(source, closingStart)
  if (closing === undefined) return true
  // The closings that may start a line are decided once per line, each with
  // the others. Those of an ER and a C4 diagram are not among them.
  const candidates = findLineBreakCandidates(source).get(
    lineStartOf(source, closingStart),
  )
  return candidates?.includes(closing)
    ? findMovedStartsOfLine(source, closingStart).includes(closingStart)
    : !keepsClosingOnItsLine(
        source,
        closing,
        printedLineEndOf(source, closingStart),
      )
}

/** The closings and dividers of each line of each source, found once. */
const lineBreakCandidatesBySource = new WeakMap<
  Source,
  ReadonlyMap<number, readonly Token[]>
>()

/**
 * The tokens that may start a line of their own, by the start of their line, in
 * source order: the closings of the blocks, and the keywords that open the
 * sections of a block of a sequence diagram but the first (`else`, `and`,
 * `option`). The closings of an ER diagram and of a C4 diagram stay on a kept
 * line (see `BlockRules.keptClosingJoin`).
 */
export function findLineBreakCandidates(
  source: Source,
): ReadonlyMap<number, readonly Token[]> {
  const cached = lineBreakCandidatesBySource.get(source)
  if (cached !== undefined) return cached
  const { type } = source.root.body
  const found: Token[] = []
  if (type === "SequenceDiagram") {
    appendItems(found, findBlockClosings(source))
    for (const node of findNodes(source.root.body, isSequenceBlock)) {
      const block = classifySequenceStatement(node)
      if (block?.kind !== "sections") continue
      for (const section of block.statement.sections.slice(1)) {
        const keyword = findTokenStartingAt(source, section.range[0])
        if (keyword !== undefined) found.push(keyword)
      }
    }
  } else if (type !== "ErDiagram" && type !== "C4Diagram") {
    for (const node of nodesOf(source)) {
      const holdsBlock =
        ("body" in node && Array.isArray(node.body)) ||
        ("members" in node && Array.isArray(node.members))
      if (!holdsBlock || node === source.root.body) continue
      const closing = findTokenEndingBefore(source, node.range[1])
      if (closing !== undefined && isClosingToken(closing)) found.push(closing)
    }
  }
  const lines = new Map<number, Token[]>()
  for (const token of found.sort((a, b) => a.range[0] - b.range[0])) {
    const line = lineStartOf(source, token.range[0])
    const tokens = lines.get(line)
    if (tokens === undefined) lines.set(line, [token])
    else tokens.push(token)
  }
  lineBreakCandidatesBySource.set(source, lines)
  return lines
}

/** The starts that `findMovedStartsOfLine` found, by the start of the line. */
const movedStartsBySource = new WeakMap<
  Source,
  Map<number, readonly number[]>
>()

/** The lines that a `;` keeps as written, of each source. */
const linesEndedBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The starts of the closings and dividers of the line of `offset` that go to
 * lines of their own, in source order. They are decided once per line, from the
 * last to the first: each one reads the line up to the next one after it that
 * goes to a line of its own, as a second formatting reads the printed line. A
 * line that a `;` keeps as written keeps them all.
 */
function findMovedStartsOfLine(
  source: Source,
  offset: number,
): readonly number[] {
  let lines = movedStartsBySource.get(source)
  if (lines === undefined) {
    lines = new Map()
    movedStartsBySource.set(source, lines)
  }
  const line = lineStartOf(source, offset)
  const cached = lines.get(line)
  if (cached !== undefined) return cached
  const found = findStartsToMove(source, line)
  lines.set(line, found)
  return found
}

/**
 * The starts that go to lines of their own on the line that starts at `line`
 * (see `findMovedStartsOfLine`). A flowchart or an agentflow diagram then
 * judges the members of its subgraphs and flows (see `protectJoinedLine` in
 * graph-kept-lines.ts).
 */
function findStartsToMove(source: Source, line: number): readonly number[] {
  let asWritten = linesEndedBySource.get(source)
  if (asWritten === undefined) {
    asWritten = findLinesEndedBySemicolon(source)
    linesEndedBySource.set(source, asWritten)
  }
  const candidates = asWritten.has(line)
    ? []
    : (findLineBreakCandidates(source).get(line) ?? [])
  const starts: number[] = []
  let end = lineEndOf(source, line)
  for (const candidate of candidates.toReversed()) {
    if (keepsClosingOnItsLine(source, candidate, end)) continue
    end = candidate.range[0]
    starts.push(end)
  }
  starts.reverse()
  return breaksChangeSemicolons(source, line, starts) ? [] : starts
}

/** The written line that ends at `end`, cut at `starts`. */
function readingCutAt(
  source: Source,
  end: number,
  starts: readonly number[],
): LineReading {
  return {
    ignored: source.ignoredSemicolons,
    startOf: (offset) =>
      Math.max(
        lineStartOf(source, offset),
        starts[findFirstIndex(starts, (start) => start > offset) - 1] ?? 0,
      ),
    endOf: (offset) =>
      starts[findFirstIndex(starts, (start) => start > offset)] ?? end,
  }
}

/**
 * Whether line breaks before `starts` change how mermaid.js reads the line that
 * starts at `line`: a `;` of a value is read otherwise, or the statement before
 * a separator no longer ends. The printed text is the line without the `;` that
 * the printer drops in the lines that the line breaks make. A flowchart and an
 * agentflow diagram are not judged here but on the line as it is printed, where
 * the spacing can change which `;` the line rule ignores (see
 * `changesGraphSemicolons` in graph-kept-lines.ts).
 */
export function breaksChangeSemicolons(
  source: Source,
  line: number,
  starts: readonly number[],
): boolean {
  const end = lineEndOf(source, line)
  const { type: diagram } = source.root.body
  if (
    diagram === "FlowchartDiagram" ||
    diagram === "AgentflowDiagram" ||
    starts.length === 0 ||
    !source.text.slice(line, end).includes(";")
  )
    return false
  const reading = readingCutAt(source, end, starts)
  const drops: TextEdit[] = []
  for (
    let offset = source.text.indexOf(";", line);
    offset !== -1 && offset < end;
    offset = source.text.indexOf(";", offset + 1)
  ) {
    if (
      findTriviaAt(source, offset)?.type !== "Directive" &&
      isDroppedSemicolon(source, offset, reading)
    )
      drops.push({ range: [offset, offset + 1], replacement: "" })
  }
  return editsChangeSemicolons(
    source,
    line,
    drops,
    (offset) => {
      const type = findTokenStartingAt(source, offset)?.type
      return type !== "Punctuator" && type !== "IgnoredSemicolon"
    },
    (offset) => !isLineBreakReadAfter(source, offset, reading),
    starts,
  )
}

/**
 * Whether mermaid.js still ends a statement, once the `;` at `offset` is gone,
 * at the line break that the next of `starts` puts after it (see
 * `isLineBreakReadAfter`).
 */
export function isStartReadAfter(
  source: Source,
  offset: number,
  starts: readonly number[],
): boolean {
  const end = lineEndOf(source, offset)
  return isLineBreakReadAfter(source, offset, readingCutAt(source, end, starts))
}

/**
 * Whether mermaid.js still ends a statement at the line break that `reading`
 * puts after `offset` once the `;` there is gone, removed by the line rule or
 * dropped. It does not where a word of a flowchart or an agentflow diagram
 * takes the break or an agentflow name needs the `;`, or where the printed line keeps whitespace before the break after a statement
 * that takes none there (see `takesWhitespaceBeforeLineBreak`). In a flowchart
 * or an agentflow diagram the whitespace after a `}` is read with the line
 * break (diagrams/flowchart.md, Whitespace after `}`), so a statement whose
 * last style is that whitespace loses it.
 */
function isLineBreakReadAfter(
  source: Source,
  offset: number,
  reading: LineReading,
): boolean {
  const lineEnd = reading.endOf(offset)
  if (
    separatorsAfterWordsOf(source).has(offset) ||
    keepsNameTerminator(source, offset)
  )
    return false
  // The statement before the `;`. An empty description block after a
  // statement, with no `;` between them, leaves the line break to it.
  const last = findUnitEnd(source, lineEnd, offset)
  let statement = findHoldingStatement(source, last - 1)
  while (statement !== undefined && isEmptyDescriptionBlock(statement)) {
    const before = findUnitEnd(source, statement.range[0], offset)
    if (
      before <= lineStartOf(source, statement.range[0]) ||
      source.text[before - 1] === ";"
    )
      break
    statement = findHoldingStatement(source, before - 1)
  }
  if (statement === undefined) return true
  const trivia = findTriviaBetween(source, last, lineEnd)
  const stop = Math.max(offset, trivia.at(-1)?.range[1] ?? offset)
  let keepsWhitespace = false
  for (let position = last; position < stop; position++) {
    keepsWhitespace ||=
      isWhitespace(source.text[position]) &&
      trivia.every(({ range }) => position < range[0] || range[1] <= position)
  }
  const { type } = source.root.body
  if (
    (type === "FlowchartDiagram" || type === "AgentflowDiagram") &&
    source.text[last - 1] === "}"
  )
    return !(
      keepsWhitespace &&
      isStyleStatement(statement) &&
      statement.styles.at(-1) === null
    )
  // The printer removes the whitespace before a `;`, but not beside a directive
  // or a comment.
  const unit = findTokenStartingAt(source, last - 1)
  return (
    trivia.length === 0 ||
    !keepsWhitespace ||
    // Whitespace after a `;` belongs to no statement.
    (unit?.type === "Punctuator" && unit.value === ";") ||
    takesWhitespaceBeforeLineBreak(statement, last)
  )
}

/**
 * Whether the `;` at `offset` stays on a line with other statements once line
 * breaks before `starts` cut its line. On a line of its own a `;` stays a
 * member. The statements stay together where the part of the line that is
 * read holds a `;` of its own, and on the `joined` lines of the printer (see
 * `KeptLines`).
 */
export function isKeptTogetherAfterBreaks(
  source: Source,
  offset: number,
  starts: readonly number[],
  joined: ReadonlySet<number>,
): boolean {
  const line = lineStartOf(source, offset)
  const reading = readingCutAt(source, lineEndOf(source, offset), starts)
  return (
    joined.has(line) ||
    holdsOwnSemicolonIn(source, line, reading.endOf(offset), reading)
  )
}

/**
 * Where the last unit that ends before `from` ends, without comments,
 * directives, whitespace, the `;` that the line rule ignores, and the `;` at
 * `semicolon`.
 */
function findUnitEnd(source: Source, from: number, semicolon: number): number {
  let end = from
  while (end > 0) {
    const trivia =
      findDirectiveEndingAt(source, end) ?? findCommentEndingAt(source, end)
    if (trivia !== undefined) end = trivia.range[0]
    else if (
      end - 1 === semicolon ||
      source.ignoredSemicolons.has(end - 1) ||
      isWhitespace(source.text[end - 1])
    )
      end--
    else break
  }
  return end
}

/** Whether the statement is `accDescr {}`, which mermaid.js reads nothing of. */
function isEmptyDescriptionBlock(statement: Node): boolean {
  return (
    statement.type.endsWith("AccDescrBlockStatement") &&
    "value" in statement &&
    statement.value === null
  )
}

/**
 * Whether the statement still ends at a line break that whitespace stands
 * before; the statement ends at `last`. A class and a click statement, a title
 * of a connector, a subgraph, or a flow, and a link style that ends with the
 * name of its interpolation, need more after whitespace
 * (diagrams/flowchart.md and diagrams/agentflow.md, the statements). In a
 * sequence diagram the whitespace hides the line break after `autonumber` and
 * after the data block of a participant (diagrams/sequence.md, The statement
 * context).
 */
function takesWhitespaceBeforeLineBreak(
  statement: Node,
  last: number,
): boolean {
  switch (statement.type) {
    case "FlowchartClassStatement":
    case "AgentflowClassStatement":
    case "FlowchartClickCallbackStatement":
    case "AgentflowClickCallbackStatement":
    case "FlowchartClickUrlStatement":
    case "AgentflowClickUrlStatement":
    case "SequenceAutonumberStatement":
      return false
    case "AgentflowConnectorStatement":
      // A bare name holds the whitespace after it; a title does not.
      return statement.title === null
    case "FlowchartSubgraphStatement":
      // The `end` of a block takes the whitespace; its heading does not: a
      // name without a title runs over it (ast/flowchart.md,
      // FlowchartSubgraphStatement).
      return statement.range[1] === last
    case "AgentflowFlowStatement":
      // The `end` of a block takes the whitespace; the title of its heading
      // does not.
      return statement.title === null || statement.range[1] === last
    case "FlowchartLinkStyleStatement":
    case "AgentflowLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement":
      return statement.styles.length > 0
    case "SequenceParticipantStatement":
      // The data block ends the statement where no description follows it.
      return statement.data === null || statement.alias !== null
    default:
      return true
  }
}

/** The words of `words` that take a line break before a closing. */
function wordsBeforeClosing(words: readonly string[]): readonly string[] {
  return words.filter((word) => word !== "accTitle" && word !== "accDescr")
}

/** The separators after words that take a line break, of each source. */
const separatorsAfterWordsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets of the separators after the statements and the subgraph names of
 * a flowchart or an agentflow diagram that end with a word that takes a line
 * break before a closing. `accTitle` and `accDescr` take it only before their
 * `:` or `{`, and `direction` only before a direction value, which no closing
 * is.
 */
function separatorsAfterWordsOf(source: Source): ReadonlySet<number> {
  let found = separatorsAfterWordsBySource.get(source)
  if (found === undefined) {
    const { body } = source.root
    found = new Set(
      (body.type === "FlowchartDiagram"
        ? findSeparatorsAfterWords(
            source,
            body.body,
            wordsBeforeClosing(flowchartWordsReadWithLineBreaks),
          )
        : body.type === "AgentflowDiagram"
          ? findSeparatorsAfterWords(
              source,
              body.body,
              wordsBeforeClosing(agentflowWordsReadWithLineBreaks),
            )
          : []
      )
        .filter((separator) => !separator.followsDirection)
        .map((separator) => separator.range[0]),
    )
    separatorsAfterWordsBySource.set(source, found)
  }
  return found
}

/**
 * Where the printed line of `offset` starts: at the start of its line, or at
 * the last closing or divider up to it that goes to a line of its own.
 * `splitClosings` are those that the block printer puts there, where they are
 * decided (see `KeptLines.splitClosings`): a graph diagram keeps some on their
 * line for the members of its subgraphs and flows. Without them,
 * `findMovedStartsOfLine` answers.
 */
function printedLineStartOf(
  source: Source,
  offset: number,
  splitClosings = findMovedStartsOfLine(source, offset),
): number {
  const line = lineStartOf(source, offset)
  const next = findFirstIndex(splitClosings, (start) => start > offset)
  const start = Math.max(line, splitClosings[next - 1] ?? 0)
  // A closing with only its indentation before it already starts the line.
  return skipBlanks(source, line, start, isWhitespace) === start ? line : start
}

/** Where the printed line of `offset` ends (see `printedLineStartOf`). */
function printedLineEndOf(
  source: Source,
  offset: number,
  splitClosings = findMovedStartsOfLine(source, offset),
): number {
  const next = findFirstIndex(splitClosings, (start) => start > offset)
  return Math.min(
    lineEndOf(source, offset),
    splitClosings[next] ?? source.text.length,
  )
}

/**
 * `printedLineStartOf`, or, where the line is split (see `splitBreaksOf`), the
 * start of the part that holds `offset`: a second formatting reads that part as
 * a line of its own.
 */
function startOfSplitPart(source: Source, offset: number): number {
  const breaks = splitBreaksOf(source, lineStartOf(source, offset)) ?? []
  return Math.max(
    printedLineStartOf(source, offset),
    breaks[findFirstIndex(breaks, (at) => at > offset) - 1] ?? 0,
  )
}

/**
 * Whether the closing keeps the line before it, which the block of the closing
 * ends on, as the line of the closing: something follows the closing on its
 * line, or the text before it needs the closing on its line. The line is read
 * up to `end`, where the next closing or divider goes to a line of its own (see
 * `findMovedStartsOfLine`). A `;` that the line rule ignores stays with the
 * text on the line that makes it ignored
 * (`style:#x` before the closing) where a line of its own would make it read:
 * it ends a comment as an entity (`end #a;`, see `ignoredSemicolonNeedsItsLine`),
 * also where whitespace follows it and it has no token of its own
 * (`commentHasIgnoredSemicolonThatNeedsItsLine`). The `#` of a comment after
 * the closing also keeps the closing on the line where it ends a stretch of the
 * line rule that holds whitespace of the line before the closing: a line break
 * would end the stretch earlier (see `followsGapsOfStyleRuleStretch`). A line
 * that stays together because of a `;` after the closing, with a `;` before the
 * closing that only separates statements, keeps the closing too: the part
 * before it holds no `;` of its own, so a second formatting would not keep its
 * statements and its `;` together (see `holdsOwnSemicolonIn`). A `;` of a value
 * that directives cut from the rest of it is no `;` that keeps that part (see
 * `isValueSemicolonAtRisk`). The closing of
 * a block around this one is on a line of its own after this block, unless
 * something follows it, so it does not keep the closing of this block on the
 * line: the second formatting would move it (see `closesEnclosingBlock`). The
 * decision reads the `;`
 * that the line rule ignores in the source as written, not in the lines that
 * the printer prints, which the decisions of all closings make (see
 * `printedIgnoredSemicolonsOf`).
 */
function keepsClosingOnItsLine(
  source: Source,
  closing: Token,
  end: number,
): boolean {
  const closingStart = closing.range[0]
  const closingLine = lineStartOf(source, closingStart)
  const reading: LineReading = {
    ignored: source.ignoredSemicolons,
    startOf: (offset) => lineStartOf(source, offset),
    endOf: () => end,
  }
  return (
    findTokensBetween(source, closing.range[1], end).some(
      (token) =>
        isStructural(source, token) &&
        !closesEnclosingBlock(source, closing, token),
    ) ||
    [...source.ignoredSemicolons].some(
      (semicolon) =>
        closing.range[1] <= semicolon &&
        semicolon < end &&
        !isDroppedSemicolon(source, semicolon, reading) &&
        ignoredSemicolonNeedsItsLine(source, semicolon),
    ) ||
    source.root.comments.some(
      (comment) =>
        closing.range[1] <= comment.range[0] &&
        comment.range[0] < end &&
        commentHasIgnoredSemicolonThatNeedsItsLine(source, comment.range),
    ) ||
    followsGapsOfStyleRuleStretch(source, closing.range) ||
    (findTokensBetween(source, closingLine, closingStart).some(
      (token) => token.value === ";",
    ) &&
      !holdsOwnSemicolonIn(source, closingLine, closingStart, reading, false) &&
      holdsOwnSemicolonIn(source, closingStart, end, reading))
  )
}

/** The first of the two literal words used by the common line rule. */
function findStyleWord(text: string): number {
  const style = text.indexOf("style")
  const classDef = text.indexOf("classDef")
  if (style === -1) return classDef
  return classDef === -1 ? style : Math.min(style, classDef)
}

/**
 * The first colon after `style` or `classDef` and the last hash before
 * `semicolon`, in that order, regardless of the whitespace between them.
 */
function styleRuleStretch(
  text: string,
  semicolon: number,
  hashEnd: number = semicolon,
): Range | undefined {
  if (semicolon < 0) return undefined
  const word = findStyleWord(text)
  if (word === -1) return undefined
  const colon = text.indexOf(":", word)
  const hash = text.lastIndexOf("#", Math.min(semicolon, hashEnd))
  return colon !== -1 && colon < hash ? [colon, hash] : undefined
}

/**
 * Whether the line rule can ignore a `;` of the text from `start` to `end`,
 * wherever its lines are broken and its gaps are spaced: the text holds `style`
 * or `classDef`, later a `:`, later a `#`, and later a `;`.
 */
export function canIgnoreSemicolon(
  source: Source,
  start: number,
  end: number,
): boolean {
  const { text } = joinSegments(readSegments(source, start, end), " ")
  return styleRuleStretch(text, text.lastIndexOf(";")) !== undefined
}

/**
 * The offset of the first `;` from `start` to the end of its line that
 * `canIgnoreSemicolon` finds ignorable, or `Infinity`.
 */
const findFirstIgnorableSemicolon = readOnceEach(
  (source: Source, start: number): number => {
    const { text, offsets } = joinSegments(
      readSegments(source, start, lineEndOf(source, start)),
      " ",
    )
    const word = findStyleWord(text)
    const colon = word === -1 ? -1 : text.indexOf(":", word)
    const hash = colon === -1 ? -1 : text.indexOf("#", colon + 1)
    const semicolon = hash === -1 ? -1 : text.indexOf(";", hash + 1)
    return semicolon === -1 ? Infinity : offsets[semicolon]
  },
)

/**
 * `canIgnoreSemicolon` of the text from `start` to `offset`, read on the line
 * of `offset` only. The line is read once, since it can hold many statements
 * that ask.
 */
export function canIgnoreSemicolonBefore(
  source: Source,
  start: number,
  offset: number,
): boolean {
  const from = Math.max(start, lineStartOf(source, offset))
  return findFirstIgnorableSemicolon(source, from) < offset
}

/**
 * The colon/hash stretches of the line from `start` to `end`, one for each
 * line-rule segment that has one, used for ordinary gaps. The rule reads a
 * segment without its directives and without the comment regions that
 * mermaid.js removes (see `readSegments`), and a segment ends at a U+2028 or
 * U+2029 that no directive or comment holds (common.md, The `style` and
 * `classDef` lines).
 */
export function findPotentialStyleRuleStretches(
  source: Source,
  start: number,
  end: number,
  cuts: readonly number[],
  reading: LineReading,
  omitted?: ReadonlySet<number>,
): readonly (readonly [number, number])[] {
  const first = lineStartOf(source, start)
  const lineEnd = lineEndOf(source, end)
  if (!source.text.slice(first, lineEnd).includes(";")) return []
  const stretches: (readonly [number, number])[] = []
  for (const segment of cutSegments(
    readSegments(source, first, lineEnd, { omitted }),
    cuts,
  )) {
    const semicolon = findLastKeptSemicolon(source, first, segment, reading)
    const stretch = styleRuleStretch(
      segment.text,
      semicolon,
      findSpacedComment(source, segment),
    )
    if (stretch !== undefined) {
      const [colon, hash] = stretch
      stretches.push([segment.offsets[colon], segment.offsets[hash]])
    }
  }
  return stretches
}

/**
 * Where a `%%` comment that follows whitespace starts in the text of a segment
 * of an agentflow. The whitespace parts a `#` of the comment from a `:` of the
 * statement; where the printer or mermaid.js does away with it, the `;` that the
 * line rule can ignore for that `#` is still one of the comment
 * (docs/agentflow.md, Semicolons).
 */
function findSpacedComment(
  source: Source,
  { offsets }: ReadableSegment,
): number | undefined {
  if (source.root.body.type !== "AgentflowDiagram") return undefined
  for (const { range } of source.root.comments) {
    if (range[0] === 0 || !isWhitespace(source.text[range[0] - 1])) continue
    const index = offsets.indexOf(range[0])
    if (index !== -1) return index
  }
  return undefined
}

/**
 * Whether a space written at `offset` changes which `;` the line rule ignores in
 * the line of `offset`, read from `start` on, where its printed line starts.
 */
export function spaceChangesIgnoredSemicolons(
  source: Source,
  start: number,
  offset: number,
): boolean {
  const line = lineStartOf(source, offset)
  const written = findSemicolonsIgnoredAfterEdits(
    source,
    line,
    [],
    [start],
    true,
  )
  const spaced = findSemicolonsIgnoredAfterEdits(
    source,
    line,
    [{ range: [offset, offset], replacement: " " }],
    [start],
    true,
  )
  return (
    written.length !== spaced.length ||
    written.some((semicolon, index) => semicolon !== spaced[index])
  )
}

/**
 * The offsets of the `;` that the line rule ignores in the segments of a line
 * (common.md, The `style` and `classDef` lines): in each segment the last `;`
 * when the segment holds `style`, later a `:` followed by characters that are
 * not whitespace and then a `#`, and later a `;`, and then the same with
 * `classDef` on the segment without that `;`. An offset of -1 stands for a
 * character that the source does not hold.
 */
function ignoredSemicolonsIn(segments: readonly ReadableSegment[]): number[] {
  const ignored: number[] = []
  for (const segment of segments) {
    let { text, offsets } = segment
    for (const word of ["style", "classDef"]) {
      const semicolon = findSemicolonIgnoredByWord(text, word)
      if (semicolon === -1) continue
      ignored.push(offsets[semicolon])
      text = text.slice(0, semicolon) + text.slice(semicolon + 1)
      offsets = [
        ...offsets.slice(0, semicolon),
        ...offsets.slice(semicolon + 1),
      ]
    }
  }
  return ignored.sort((a, b) => a - b)
}

/**
 * The index of the last `;` of a segment when it matches the line rule for
 * `word`, and -1 otherwise: the segment holds the word, later a `:`, then
 * characters that are not whitespace and a `#`, and later than that `#` a `;`.
 * The first `#` of the characters after the first `:` that reaches one is the
 * earliest that the rule can take, so no other `#` need be tried.
 */
function findSemicolonIgnoredByWord(text: string, word: string): number {
  const first = text.indexOf(word)
  const semicolon = text.lastIndexOf(";")
  if (first === -1 || semicolon === -1) return -1
  return findColonAndHash(text, first + word.length, semicolon) === undefined
    ? -1
    : semicolon
}

/** The first `#` reached without whitespace and the last `:` that reaches it. */
function findColonAndHash(
  text: string,
  start: number,
  end: number,
): Range | undefined {
  // The run before each `#` is walked back, so that a long text, as that of the
  // lines of a statement joined into one, is walked only where it holds a `#`.
  for (
    let hash = text.indexOf("#", start);
    hash !== -1 && hash < end;
    hash = text.indexOf("#", hash + 1)
  ) {
    for (let index = hash - 1; index >= start; index--) {
      const character = text[index]
      if (character === ":") return [index, hash]
      // An earlier `#` has no `:` before it, or it would have been returned.
      if (character === "#" || isWhitespace(character)) break
    }
  }
  return undefined
}

/** A physical line of a statement, and what the line rule reads in it. */
interface StatementLine {
  /** The line feed that ends the line before it; null for the first line. */
  readonly breakBefore: number | null
  readonly segments: readonly ReadableSegment[]
}

/**
 * The lines of the statement from `start` to `end` as the line rule of
 * mermaid.js reads them. The first and the last line hold the text of the
 * other statements on them where the line keeps its statements together (see
 * `findSemicolonLines`), and otherwise only the statement, since the printer
 * puts each statement on a line of its own. An EBNF assignment contributes
 * only the characters it prints (docs/railroad.md, Semicolons).
 */
function readStatementLines(
  source: Source,
  start: number,
  end: number,
): StatementLine[] {
  const keptTogether = findSemicolonLines(source)
  const omitted = omittedEbnfColonsOf(source)
  const firstLine = lineStartOf(source, start)
  const lastLine = lineStartOf(source, end - 1)
  const lines: StatementLine[] = []
  for (let lineStart = firstLine; lineStart <= lastLine;) {
    const from =
      lineStart === firstLine && !keptTogether.has(firstLine)
        ? start
        : lineStart
    const lineEnd = lineEndOf(source, lineStart)
    const to =
      lineEnd >= end && !keptTogether.has(lastLine)
        ? Math.min(end, lineEnd)
        : lineEnd
    lines.push({
      breakBefore: lineStart === firstLine ? null : lineStart - 1,
      segments: readSegments(source, from, to, { omitted }),
    })
    lineStart = lineEnd + 1
  }
  return lines
}

/**
 * Whether joining the lines of the statement from `start` to `end` into one
 * can change which `;` the line rule ignores (common.md, The `style` and
 * `classDef` lines). The rule reads each line, and a segment of it that a
 * U+2028 or U+2029 ends, so a `;` can come to a line that matches the rule
 * while it did not on its own line, and the rule would ignore it, or the rule
 * can come to ignore another `;` of the line. The `;` that the rule ignores in
 * the joined line, read in each way of `readingsOfJoinedLines`, must be those
 * that it ignores in the segments on their own (see `readStatementLines`).
 * This is the one decision about whether the line breaks of a statement can
 * go. `spaced` holds the offsets before which the printer prints a space that
 * the source does not hold.
 */
export function joiningChangesIgnoredSemicolon(
  source: Source,
  start: number,
  end: number,
  spaced: ReadonlySet<number> = new Set(),
): boolean {
  if (!spansLines(source, start, end)) return false
  const segments: ReadableSegment[] = []
  for (const line of readStatementLines(source, start, end)) {
    appendItems(segments, line.segments)
  }
  const alone = ignoredSemicolonsIn(segments)
  const printed = asPrintedWhenJoined(segments, spaced, false, false)
  return readingsOfJoinedLines(source).some(({ joint, read }) => {
    const together = ignoredSemicolonsIn([joinSegments(read(printed), joint)])
    return (
      together.length !== alone.length ||
      together.some((offset, index) => offset !== alone[index])
    )
  })
}

/**
 * The ways in which the decision about joining lines reads them: what stands
 * between two of them once joined, and the segments of a line as the line rule
 * then reads them. They are joined with nothing and with one space, whichever a
 * layout prints between them. A flowchart, a swimlane, or an agentflow diagram
 * is also read with no whitespace, as one segment: the printer adds and removes
 * whitespace there, so what the rule could ignore however the text is spaced is
 * what it ignores then (docs/flowchart.md, Multi-line statements). The last way
 * holds every match of the others.
 */
function readingsOfJoinedLines(source: Source): readonly {
  readonly joint: "" | " "
  readonly read: (
    segments: readonly ReadableSegment[],
  ) => readonly ReadableSegment[]
}[] {
  /** The segments as they are. */
  function asWritten(
    segments: readonly ReadableSegment[],
  ): readonly ReadableSegment[] {
    return segments
  }

  const readings = [
    { joint: "", read: asWritten },
    { joint: " ", read: asWritten },
  ] as const
  const { type } = source.root.body
  return type === "FlowchartDiagram" || type === "AgentflowDiagram"
    ? [
        ...readings,
        { joint: "", read: (segments) => [withoutWhitespace(segments)] },
      ]
    : readings
}

/** The segments as one, without their whitespace. */
function withoutWhitespace(
  segments: readonly ReadableSegment[],
): ReadableSegment {
  let text = ""
  const offsets: number[] = []
  for (const segment of segments) {
    for (const [index, offset] of segment.offsets.entries()) {
      if (isWhitespace(segment.text[index])) continue
      text += segment.text[index]
      offsets.push(offset)
    }
  }
  return { text, offsets }
}

/**
 * Whether writing `edit` beside `others` changes which `;` the line rule
 * ignores in the statement of several lines from `start` to `end`, whose
 * lines are joined where their line breaks are in `joined`; the others stay.
 * The form of a link label is decided with this (docs/flowchart.md, Link label
 * form).
 */
export function changesSemicolonsOfJoinedLines(
  source: Source,
  start: number,
  end: number,
  joined: ReadonlySet<number>,
  others: readonly TextEdit[],
  edit: TextEdit,
): boolean {
  const read = readStatementLines(source, start, end)
  return (["", " "] as const).some((joint) => {
    const printed: GrowingSegment[] = []
    for (const [index, line] of read.entries()) {
      const segments = asPrintedWhenJoined(
        line.segments,
        new Set(),
        index > 0,
        index < read.length - 1,
      )
      if (line.breakBefore !== null && joined.has(line.breakBefore))
        appendLine(printed, segments, joint)
      else appendItems(printed, copySegments(segments))
    }
    const before = others.reduce<readonly ReadableSegment[]>(
      replaceInSegments,
      printed,
    )
    const after = replaceInSegments(before, edit)
    return (
      ignoredSemicolonsIn(before).join() !== ignoredSemicolonsIn(after).join()
    )
  })
}

/**
 * The segments with the characters of the range of `edit`, which can reach
 * over several of them, replaced by its replacement. The replacement has no
 * source offset, and its line ends end segments as those of the source do.
 */
function replaceInSegments(
  segments: readonly ReadableSegment[],
  { range: [start, end], replacement }: TextEdit,
): readonly ReadableSegment[] {
  /** Whether the range of the edit holds the character at `offset`. */
  function isReplaced(offset: number): boolean {
    return offset >= start && offset < end
  }

  const first = segments.findIndex(({ offsets }) => offsets.some(isReplaced))
  if (first === -1) return segments
  const last = segments.findLastIndex(({ offsets }) => offsets.some(isReplaced))
  const head = segments[first]
  const tail = segments[last]
  const from = head.offsets.findIndex(isReplaced)
  const to = tail.offsets.findLastIndex(isReplaced) + 1
  return [
    ...segments.slice(0, first),
    ...splitAtReplacedLineEnds({
      text: head.text.slice(0, from) + replacement + tail.text.slice(to),
      offsets: [
        ...head.offsets.slice(0, from),
        ...Array.from({ length: replacement.length }, () => -1),
        ...tail.offsets.slice(to),
      ],
    }),
    ...segments.slice(last + 1),
  ]
}

/**
 * A segment split at the line feeds, U+2028, and U+2029 of the replacements in
 * it, the characters without a source offset, which end the text that the line
 * rule reads; they are in none of the parts. Those of the source have been read
 * by `readSegments`, which keeps the ones inside a comment.
 */
function splitAtReplacedLineEnds({
  text,
  offsets,
}: ReadableSegment): readonly ReadableSegment[] {
  const parts: ReadableSegment[] = []
  let start = 0
  for (let index = 0; index <= text.length; index++) {
    const endsLine =
      offsets[index] === -1 &&
      (text[index] === "\n" || isLineSeparator(text[index]))
    if (index < text.length && !endsLine) continue
    parts.push({
      text: text.slice(start, index),
      offsets: offsets.slice(start, index),
    })
    start = index + 1
  }
  return parts
}

/**
 * The `;` of `findSemicolonsReadAfterEdits` that `edits` keep: one that they
 * replace is no longer there to be read.
 */
export function findKeptSemicolonsReadAfterEdits(
  source: Source,
  start: number,
  edits: readonly TextEdit[],
): readonly number[] {
  return [...findSemicolonsReadAfterEdits(source, start, edits)].filter(
    (offset) =>
      !edits.some(({ range }) => range[0] <= offset && offset < range[1]),
  )
}

/**
 * The line feeds of the statement from `start` to `end` that stay next to a
 * comment or a directive (see `findKeptBreaks`). They are read from the source
 * alone, not from the line rule, so that `separatesDirectionFromValue` can ask
 * them while the `;` of the statement are being decided.
 */
export function findBreaksBesideTrivia(
  source: Source,
  start: number,
  end: number,
  dropsEmptyLinesBefore?: ReadonlySet<number>,
): Set<number> {
  const found = new Set<number>()
  for (
    let at = indexOutsideDirectives(source, "\n", start);
    at < end;
    at = indexOutsideDirectives(source, "\n", at + 1)
  ) {
    if (
      isNextToTrivia(source, at, start, end) &&
      !isInGapJoinedAfterDirective(
        source,
        at,
        start,
        end,
        dropsEmptyLinesBefore,
      )
    )
      found.add(at)
  }
  return found
}

/**
 * The line feeds of the statement from `start` to `end` that a printer cannot
 * turn into whitespace, each decided on its own, from the first to the last
 * (docs/flowchart.md, Semicolons; the line breaks of a gap that holds a
 * comment or a directive are decided where the gap is printed):
 *
 * - The line break before a line joins the lines before it only if the `;`
 *   that the line rule ignores in the joined line, read in each way of
 *   `readingsOfJoinedLines`, are those that it ignores in the lines on their
 *   own. A line that does not join starts the next join.
 * - The line break before the last line stays where a `;` decides the end of
 *   that line (see `findLinesEndedBySemicolon`).
 * - A line break stays next to a comment or a directive: only whitespace lies
 *   between them. A comment takes the rest of its line, and a directive that a
 *   joined line keeps beside other text changes the whitespace that remains
 *   when mermaid.js removes it. The line break after a directive that ends a
 *   line of the statement is joined all the same (see
 *   `findLineFeedAfterDirective`).
 * - The line break before the `{` of a body of a state diagram stays where a
 *   comment touches the `{` (see `isBraceReadWithComment`).
 *
 * These are the line breaks of `findKeptBreaks` without those that a `~` word
 * of an ER diagram keeps, which are decided after these.
 */
function findKeptBreaksWithoutTildeWords(
  source: Source,
  start: number,
  end: number,
  printsColonsSpaced = false,
  dropsEmptyLinesBefore?: ReadonlySet<number>,
): Set<number> {
  if (!spansLines(source, start, end)) return new Set()
  const kept = findBreaksBesideTrivia(source, start, end, dropsEmptyLinesBefore)
  const lines = readStatementLines(source, start, end)
  const readings = readingsOfJoinedLines(source)
  // The line rule reads the printed line: with a space after every `:`, it
  // ignores no `;` of the joined line, so lines that hold none it ignores now
  // can be joined. So can lines that do not hold what the rule needs, in that
  // order, even joined with nothing, which can make its word.
  const joined = lines
    .flatMap((line) => readings.at(-1)!.read(line.segments))
    .map((segment) => segment.text)
    .join("")
  const ignoresNoneWhenJoined =
    styleRuleStretch(joined, joined.lastIndexOf(";")) === undefined ||
    (printsColonsSpaced &&
      lines.every((line) => ignoredSemicolonsIn(line.segments).length === 0))
  // The lines joined so far, read in each way. They grow in place, so that a
  // statement of many lines is not copied once for each.
  let merged = readings.map(({ read }) => copySegments(read(lines[0].segments)))
  let mergedAlone = ignoredSemicolonsIn(lines[0].segments)
  for (const line of ignoresNoneWhenJoined ? [] : lines.slice(1)) {
    for (const [index, { joint, read }] of readings.entries())
      appendLine(merged[index], read(line.segments), joint)
    // A line without a `;` cannot change which `;` are ignored: the last `;`
    // of the joined line, and what stands before it, are those of the lines
    // before. So the joined lines are not read again for it.
    if (!line.segments.some((segment) => segment.text.includes(";"))) continue
    const alone = ignoredSemicolonsIn(line.segments)
    const expected = [...mergedAlone, ...alone]
    const joins = merged.every((segments) => {
      const ignored = ignoredSemicolonsIn(segments)
      return (
        ignored.length === expected.length &&
        ignored.every((offset, index) => offset === expected[index])
      )
    })
    if (joins) {
      mergedAlone = expected
    } else {
      kept.add(line.breakBefore!)
      merged = readings.map(({ read }) => copySegments(read(line.segments)))
      mergedAlone = alone
    }
  }
  if (
    findLinesEndedBySemicolon(source).has(lineStartOf(source, end - 1)) ||
    isBraceReadWithComment(source, end - 1)
  ) {
    const last = lines.at(-1)!.breakBefore
    if (last !== null) kept.add(last)
  }
  return kept
}

/**
 * The line feeds of the statement from `start` to `end` that a printer cannot
 * turn into whitespace: those of `findKeptBreaksWithoutTildeWords`, in an ER
 * diagram those that a `~` word would run on over (see `findErTildeBreaks`),
 * and in a flowchart or an agentflow diagram those that a direction text keeps
 * (see `findDirectionTextBreaks`). The layout of a statement and the rewriting
 * of its links both ask this.
 */
export function findKeptBreaks(
  source: Source,
  start: number,
  end: number,
  printsColonsSpaced = false,
  dropsEmptyLinesBefore?: ReadonlySet<number>,
): ReadonlySet<number> {
  const kept = findKeptBreaksWithoutTildeWords(
    source,
    start,
    end,
    printsColonsSpaced,
    dropsEmptyLinesBefore,
  )
  for (const at of findErTildeBreaks(source, start, end)) kept.add(at)
  for (const at of findDirectionTextBreaks(source, start, end)) kept.add(at)
  return kept
}

/**
 * Whether `offset` is the `{` of a body of a state diagram that is the first
 * character of its line that mermaid.js reads, and a `%%` comment touches it.
 * Versions that count skip such a `{` together with the comment, and read it as
 * the start of the body where something stands before it on its line or a space
 * stands after it (docs/state.md, Composite states).
 */
export function isBraceReadWithComment(
  source: Source,
  offset: number,
): boolean {
  if (
    source.root.body.type !== "StateDiagram" ||
    source.text[offset] !== "{" ||
    textRead(source, lineStartOf(source, offset), offset).trim() !== ""
  )
    return false
  const next = findTriviaAt(source, skipRemoved(source, offset + 1))
  return next?.type === "Comment" && next.mark === "%%"
}

/**
 * Whether only whitespace lies between the line feed at `at` and a comment or
 * a directive of the statement from `start` to `end` that ends before it or
 * starts after it.
 */
function isNextToTrivia(
  source: Source,
  at: number,
  start: number,
  end: number,
): boolean {
  const { text } = source
  let before = at - 1
  while (before >= start && isInlineWhitespace(text[before])) before--
  let after = at + 1
  while (after < end && isInlineWhitespace(text[after])) after++
  const earlier = before >= start ? findTriviaAt(source, before) : undefined
  const later = after < end ? findTriviaAt(source, after) : undefined
  return (
    (earlier !== undefined && earlier.range[0] >= start) ||
    (later !== undefined && later.range[1] <= end)
  )
}

/**
 * Whether a line that holds part of the statement from `start` to `end` holds
 * a `;` that the printer keeps (see `holdsKeptSemicolon`). Without one the
 * line rule ignores nothing in the printed text, so the whitespace that is
 * printed inside the statement cannot change which of its lines join.
 */
export function linesHoldKeptSemicolon(
  source: Source,
  start: number,
  end: number,
): boolean {
  const last = source.text.indexOf("\n", end)
  return holdsKeptSemicolon(
    source,
    lineStartOf(source, start),
    last < 0 ? source.text.length : last,
  )
}

/**
 * The line feed between `from` and `to`, two units of a statement, that the
 * directive before it does not keep, in a gap of closed directives and
 * whitespace, after a closed directive on the line of the first unit: the only
 * line feed of the gap, or the first of those before a unit where no empty line
 * is printed, a `}` or one that `dropsEmptyLinesBefore` holds the start of. A
 * directive within a line is a mark like a block comment, so the line feed
 * after it is joined where it would be joined without the directive
 * (docs/compatibility.md, Line breaks after a directive). Undefined for every
 * other gap: a directive on a line of its own, a `%%` comment, a `;`, or a
 * U+2028 or a U+2029, which is printed as written (but see
 * `spaceSeparatorsBeforeJoins`, and `findLineFeedAfterDirectionSemicolon` for a
 * `;` of a direction statement). Undefined too where mermaid.js would not read
 * the joined line the same (see `joinsIntoDirectionLine` and
 * `joinsTimelineComment`). `isBlank` says whether the character at `offset`,
 * beside the line feed and the directives, leaves the line joined;
 * `isAfterLineFeed` is true for those after the line feed.
 */
export function findLineFeedAfterDirective(
  source: Source,
  from: number,
  to: number,
  isBlank: (offset: number, isAfterLineFeed: boolean) => boolean = (
    offset,
    isAfterLineFeed,
  ) => isBlankBesideJoin(source, from, to, offset, isAfterLineFeed),
  dropsEmptyLinesBefore?: ReadonlySet<number>,
  percentLines?: ReadonlySet<number>,
): number | undefined {
  let lineFeed: number | undefined
  let position = from
  const trivia = findTriviaBetween(source, from, to)
  const afterSemicolon = findLineFeedAfterDirectionSemicolon(source, from, to)
  if (afterSemicolon !== undefined) return afterSemicolon
  for (let index = 0; index <= trivia.length; index++) {
    const item = trivia.at(index)
    const itemStart = item?.range[0] ?? to
    for (let offset = position; offset < itemStart; offset++) {
      const character = source.text[offset]
      if (character === "\n") {
        // Before the `{` of a state body the empty lines go also where a
        // directive starts the line of the brace. Before a `}` only the last
        // stretch of whitespace loses its empty lines.
        const droppedEmptyLine =
          lineFeed !== undefined &&
          lineFeed >= position &&
          (dropsEmptyLinesBefore?.has(to) === true ||
            (source.text[to] === "}" && index === trivia.length))
        if (index === 0 || (lineFeed !== undefined && !droppedEmptyLine))
          return undefined
        lineFeed ??= offset
      } else if (!isBlank(offset, lineFeed !== undefined)) {
        return undefined
      }
    }
    if (item === undefined) break
    if (!isClosedDirective(item)) return undefined
    position = item.range[1]
  }
  return lineFeed === undefined ||
    joinsIntoDirectionLine(source, lineFeed, percentLines) ||
    joinsTimelineComment(source, lineFeed)
    ? undefined
    : lineFeed
}

/**
 * The first line feed of a gap between `direction` and the value of a direction
 * statement of a class, an ER, a requirement, or a state diagram, where closed
 * directives on the line of `direction` are followed by a `;` that the line rule
 * ignores. The layouts of these statements hold the rest of that line with
 * `direction` where its line break stays (`keepFirstGapLineTails`), and the
 * break alone would then be joined, so the gap is joined whole, as on one line
 * (docs/class.md, Multi-line statements).
 */
export function findLineFeedAfterDirectionSemicolon(
  source: Source,
  from: number,
  to: number,
): number | undefined {
  const trivia = findTriviaBetween(source, from, to)
  const last = trivia.at(-1)
  if (last === undefined || !trivia.every(isClosedDirective)) return undefined
  const statement = nodesAt(source, from).find(
    (node) =>
      node.type === "ClassDirectionStatement" ||
      node.type === "ErDirectionStatement" ||
      node.type === "RequirementDirectionStatement" ||
      node.type === "StateDirectionStatement",
  )
  if (statement === undefined) return undefined
  const [gapStart, gapEnd] = directionValueGap(source, statement)
  if (from < gapStart || to > gapEnd) return undefined
  let lineFeed: number | undefined
  let ignored = false
  let position = from
  for (const item of [...trivia, undefined]) {
    for (let offset = position; offset < (item?.range[0] ?? to); offset++) {
      const character = source.text[offset]
      if (character === "\n") lineFeed ??= offset
      else if (
        lineFeed === undefined &&
        offset >= last.range[1] &&
        source.ignoredSemicolons.has(offset)
      )
        ignored = true
      else if (
        lineFeed === undefined
          ? !isInlineWhitespace(character) && character !== "\r"
          : !isWhitespace(character)
      )
        return undefined
    }
    if (item === undefined) break
    // A directive after the line feed stands on a line of its own.
    if (lineFeed !== undefined) return undefined
    position = item.range[1]
  }
  return ignored ? lineFeed : undefined
}

/**
 * Whether the character at `offset` beside a line feed that is joined after a
 * directive, in the gap from `from` to `to`, leaves the line joined. Whitespace
 * other than a space or a tab does so after the line feed, where it is
 * indentation that is not printed; where a token holds it there, it is a
 * character of the text, and the line break stays. Before the line feed it
 * does so where the printed form has a space for it: before a brace, in an
 * eventmodeling, and on an accessibility line of a flowchart or an agentflow.
 * Elsewhere the line before the line feed is printed as written, with that
 * character, and stays a line of its own (docs/compatibility.md, Line breaks
 * after a directive).
 */
export function isBlankBesideJoin(
  source: Source,
  from: number,
  to: number,
  offset: number,
  isAfterLineFeed: boolean,
): boolean {
  const character = source.text[offset]
  if (isSpaceOrTab(character) || character === "\r") return true
  if (!isInlineWhitespace(character)) return false
  if (isAfterLineFeed) {
    const { tokens } = source.root
    const token =
      tokens[findFirstIndex(tokens, (item) => item.range[1] > offset)]
    return token === undefined || token.range[0] > offset
  }
  const next = findTokenStartingAt(source, to)?.value
  return (
    next === "{" ||
    next === "}" ||
    source.root.body.type === "EventmodelingDiagram" ||
    isInGraphAccessibilityLine(source, from)
  )
}

/**
 * Whether the gap at `from` follows the keyword of an accessibility line of a
 * flowchart or an agentflow, or the `:` after that keyword.
 */
function isInGraphAccessibilityLine(source: Source, from: number): boolean {
  const { type } = source.root.body
  if (type !== "FlowchartDiagram" && type !== "AgentflowDiagram") return false
  const { tokens } = source.root
  let index = findFirstIndex(tokens, (token) => token.range[1] > from)
  // The keyword and its `:` can stand on two lines, with directives between
  // them.
  let text: string | undefined
  do {
    const token = tokens[--index]
    if (token === undefined) return false
    if (token.type !== "Directive") text = source.text.slice(...token.range)
  } while (text === undefined || text === ":")
  return text === "accTitle" || text === "accDescr"
}

/**
 * Whether `offset`, a line feed or the start of a comment or a directive in the
 * statement from `start` to `end`, lies in a gap whose line feed a directive
 * does not keep (see `findLineFeedAfterDirective`).
 */
export function isInGapJoinedAfterDirective(
  source: Source,
  offset: number,
  start: number,
  end: number,
  dropsEmptyLinesBefore?: ReadonlySet<number>,
): boolean {
  // Every whitespace character is walked over, so that the gap is judged whole.
  const { trivia } = source
  let from = offset
  while (from > start) {
    if (isWhitespace(source.text[from - 1])) from--
    else {
      const edge = from
      const item =
        trivia[findFirstIndex(trivia, (other) => other.range[1] >= edge)]
      if (item?.range[1] !== edge) break
      from = item.range[0]
    }
  }
  let to = offset
  while (to < end) {
    if (isWhitespace(source.text[to])) to++
    else {
      const edge = to
      const item =
        trivia[findFirstIndex(trivia, (other) => other.range[0] >= edge)]
      if (item?.range[0] !== edge) break
      to = item.range[1]
    }
  }
  return (
    from > start &&
    to < end &&
    findLineFeedAfterDirective(
      source,
      from,
      to,
      undefined,
      dropsEmptyLinesBefore,
    ) !== undefined
  )
}

/**
 * Whether a line break stays between `opening` and `closing`, two braces that
 * hold no statement: there is one, and it is not the line feed that the
 * printer joins after a directive (see `findLineFeedAfterDirective`).
 */
export function keepsBreakBetweenBraces(
  source: Source,
  opening: Token,
  closing: Token,
): boolean {
  const from = opening.range[1]
  const to = closing.range[0]
  return (
    source.text.slice(from, to).includes("\n") &&
    (findLineFeedAfterDirective(source, from, to) === undefined ||
      spansLinesThatCannotJoin(source, opening.range[0], closing.range[1], {
        ignoresTrivia: true,
      }))
  )
}

/**
 * Whether the statement from `start` to `end` lies on several lines and has a
 * line break that stays: a line feed of `kept` (see `findKeptBreaks`), or a
 * comment or a directive in the statement, other than one in a gap whose line
 * feed a directive does not keep.
 */
export function spansKeptBreaks(
  source: Source,
  kept: ReadonlySet<number>,
  start: number,
  end: number,
  dropsEmptyLinesBefore?: ReadonlySet<number>,
): boolean {
  return (
    spansLines(source, start, end) &&
    (kept.size > 0 ||
      findTriviaBetween(source, start, end).some(
        (item) =>
          !isInGapJoinedAfterDirective(
            source,
            item.range[0],
            start,
            end,
            dropsEmptyLinesBefore,
          ),
      ))
  )
}

/**
 * Whether a line feed of the statement from `start` to `end` stays: one of
 * `kept`, or one that is not joined after a directive. `spansKeptBreaks`
 * also says yes for a directive within a line, though a title with such a
 * directive is printed on one line and has to be decided as that line.
 */
export function keepsLineFeed(
  source: Source,
  kept: ReadonlySet<number>,
  start: number,
  end: number,
): boolean {
  if (kept.size > 0) return true
  for (
    let at = source.text.indexOf("\n", start);
    at !== -1 && at < end;
    at = source.text.indexOf("\n", at + 1)
  ) {
    if (!isInGapJoinedAfterDirective(source, at, start, end)) return true
  }
  return false
}

/**
 * Whether any line feed of the gap stays. The line rule and a comment touching
 * a brace can keep the last line feed even where a directive allows the first
 * one to join (docs/state.md, Composite states).
 */
export function gapHasKeptBreak(
  kept: ReadonlySet<number>,
  from: number,
  to: number,
): boolean {
  if (kept.size === 0) return false
  for (let offset = from; offset < to; offset++) {
    if (kept.has(offset)) return true
  }
  return false
}

/**
 * Whether the gap from `from` to `to`, which holds a line break, stays broken
 * where the layout joins its line breaks: it holds a line feed of `kept` (see
 * `findKeptBreaks`), or a comment or a directive, other than directives that
 * end the line of the unit before (see `findLineFeedAfterDirective`).
 */
export function gapKeepsLineBreak(
  source: Source,
  kept: ReadonlySet<number>,
  from: number,
  to: number,
  dropsEmptyLinesBefore?: ReadonlySet<number>,
): boolean {
  return (
    gapHasKeptBreak(kept, from, to) ||
    (findTriviaBetween(source, from, to).length > 0 &&
      findLineFeedAfterDirective(
        source,
        from,
        to,
        undefined,
        dropsEmptyLinesBefore,
      ) === undefined)
  )
}

/** A segment that `appendLine` adds the text of later lines to. */
interface GrowingSegment extends ReadableSegment {
  text: string
  readonly offsets: number[]
}

/** The segments of a line, copied so that later lines can be added to them. */
function copySegments(segments: readonly ReadableSegment[]): GrowingSegment[] {
  return segments.map(({ text, offsets }) => ({
    text,
    offsets: offsets.slice(),
  }))
}

/**
 * Adds a line to `lines`: the last segment of `lines` and the first segment of
 * the line are joined by `joint`; an offset of -1 stands for the characters of
 * the joint, which the source does not hold.
 */
function appendLine(
  lines: GrowingSegment[],
  line: readonly ReadableSegment[],
  joint: "" | " ",
): void {
  const last = lines.at(-1)
  const next = line.at(0)
  if (last === undefined || next === undefined) {
    appendItems(lines, copySegments(line))
    return
  }
  last.text += joint + next.text
  if (joint === " ") last.offsets.push(-1)
  appendItems(last.offsets, next.offsets)
  appendItems(lines, copySegments(line.slice(1)))
}

/**
 * The segments cut where the printer starts a new line, at the offsets in
 * `cuts`: the characters of a segment from a cut on are a segment of their own.
 */
function cutSegments(
  segments: readonly ReadableSegment[],
  cuts: readonly number[],
): readonly ReadableSegment[] {
  if (cuts.length === 0) return segments
  const cut: ReadableSegment[] = []
  for (const segment of segments) {
    let from = 0
    let index = 0
    const last = segment.offsets.at(-1) ?? -1
    // The cuts are in source order, as are the offsets of the source in the
    // segment; a -1, of a character that an edit puts in, lies before every
    // cut. So both are walked once, from the last cut before the segment.
    const first = segment.offsets.find((offset) => offset >= 0) ?? -1
    for (
      let cutIndex = Math.max(findFirstIndex(cuts, (at) => at >= first) - 1, 0);
      cutIndex < cuts.length && cuts[cutIndex] <= last;
      cutIndex++
    ) {
      const at = cuts[cutIndex]
      while (index < segment.offsets.length && segment.offsets[index] < at)
        index++
      if (index > from) {
        cut.push({
          text: segment.text.slice(from, index),
          offsets: segment.offsets.slice(from, index),
        })
        from = index
      }
    }
    cut.push({
      text: segment.text.slice(from),
      offsets: segment.offsets.slice(from),
    })
  }
  return cut
}

/**
 * The segments of lines to be joined, as the line rule reads them once
 * printed. The printer prints the gap of a joined line break, with the spaces
 * and tabs at the end of the one line and the start of the next, as the joint,
 * so those are left out: between the segments, before the first where a line
 * is joined before it (`joinedBefore`), and after the last likewise
 * (`joinedAfter`). `spaced` holds the offsets before which the printer prints
 * a space that the source does not hold.
 */
function asPrintedWhenJoined(
  segments: readonly ReadableSegment[],
  spaced: ReadonlySet<number>,
  joinedBefore: boolean,
  joinedAfter: boolean,
): ReadableSegment[] {
  return segments.map((segment, index) =>
    addSpaces(
      trimSegment(
        segment,
        joinedBefore || index > 0,
        joinedAfter || index < segments.length - 1,
      ),
      spaced,
    ),
  )
}

/** The segment without its spaces and tabs at the start and at the end. */
function trimSegment(
  segment: ReadableSegment,
  atStart: boolean,
  atEnd: boolean,
): ReadableSegment {
  let from = 0
  let to = segment.text.length
  if (atStart) while (from < to && isSpaceOrTab(segment.text[from])) from++
  if (atEnd) while (from < to && isSpaceOrTab(segment.text[to - 1])) to--
  return {
    text: segment.text.slice(from, to),
    offsets: segment.offsets.slice(from, to),
  }
}

/** The segment with a space before each character whose offset is `spaced`. */
function addSpaces(
  segment: ReadableSegment,
  spaced: ReadonlySet<number>,
): ReadableSegment {
  if (!segment.offsets.some((offset) => spaced.has(offset))) return segment
  let text = ""
  const offsets: number[] = []
  for (const [index, offset] of segment.offsets.entries()) {
    if (spaced.has(offset)) {
      text += " "
      offsets.push(-1)
    }
    text += segment.text[index]
    offsets.push(offset)
  }
  return { text, offsets }
}

/**
 * The segments as one, with `joint`, nothing or a space, which the source does
 * not hold, between them.
 */
function joinSegments(
  segments: readonly ReadableSegment[],
  joint: "" | " ",
): ReadableSegment {
  let text = ""
  const offsets: number[] = []
  for (const [index, segment] of segments.entries()) {
    if (index > 0 && joint !== "") {
      text += joint
      offsets.push(-1)
    }
    text += segment.text
    appendItems(offsets, segment.offsets)
  }
  return { text, offsets }
}

/**
 * The segments of the line as printed: without a `;` dropped right before a
 * U+2028 or U+2029, and without the others that the printer drops where it
 * drops each `;` on its own, which a joined line does not where it keeps them
 * all (`keepsLineSemicolons`), except the `;` that is part of a `classDef` or
 * `style` statement and ends it (docs/sequence.md, Line separators). With
 * `asLineRule`, the segments are those that the line rule reads.
 */
function withoutDroppedSemicolons(
  source: Source,
  { first, end, semicolons }: PrintedLine,
  asLineRule = false,
): readonly ReadableSegment[] {
  const segments = readSegments(source, first, end, { asLineRule })
  const dropsEach =
    semicolons === "separate" ||
    (semicolons === "joined" &&
      !keepsLineSemicolons(source, first, undefined, first))
  const dropped = new Set<number>()
  for (const { offsets } of segments) {
    for (const offset of offsets) {
      if (
        source.text[offset] === ";" &&
        (isDroppedBeforeSeparator(source, offset) ||
          findTextLineSemicolons(source).has(offset) ||
          ((dropsEach || styleSemicolonsOf(source).terminators.has(offset)) &&
            isDroppedSemicolon(source, offset)) ||
          (dropsEach && isDroppedBeforeDirectives(source, offset)) ||
          (dropsEach &&
            source.root.body.type === "AgentflowDiagram" &&
            isDroppedBeforeComment(source, offset)))
      )
        dropped.add(offset)
    }
  }
  return segments.map((segment) => withoutOffsets(segment, dropped))
}

/**
 * The segments of the text from `start` to `end` that a direction line is
 * searched in: without the `;` that the line rule ignores, through which the
 * lexer reads, so that a `direction` or a value that one of them splits is one.
 */
function readDirectionSegments(
  source: Source,
  start: number,
  end: number,
): ReadableSegment[] {
  return readSegments(source, start, end).map((segment) =>
    withoutOffsets(segment, source.ignoredSemicolons),
  )
}

/** The characters of a line-rule segment, with their offsets in the source. */
interface ReadableSegment {
  readonly text: string
  readonly offsets: readonly number[]
  /** The U+2028 or U+2029 that ends the segment, where one does. */
  readonly separator?: number
}

/**
 * The ranges of the joining regions that overlap the text from `start` to
 * `end`. The regions stand apart and in source order, and only those that
 * overlap are walked, since a caller reads a source line by line.
 */
function findJoiningRegionRanges(
  source: Source,
  start: number,
  end: number,
): Range[] {
  const regions = source.joiningRegions
  const found: Range[] = []
  for (
    let index = findFirstIndex(regions, (region) => region.end > start);
    index < regions.length && regions[index].start < end;
    index++
  )
    found.push([regions[index].start, regions[index].end])
  return found
}

/**
 * The segments that the line rule reads in the line from `start` to `end`: the
 * characters outside every directive and outside every comment region that
 * mermaid.js removes (`Source.joiningRegions`), split at the U+2028 and U+2029
 * that lie outside all comments and directives (common.md, The `style` and
 * `classDef` lines). A `%%` in the middle of a line is no comment region and
 * stays in the text, which the rule reads, and so does a comment of a diagram
 * that reads its comment lines. For a line as printed, the spacing `edits` in
 * source order apply, and the characters at the offsets in `omitted` are
 * skipped. A line break inserted after a description starts a new segment.
 * An edit can include the colon between two gaps, which keeps its
 * offset for the gaps it can reach. The replacement whitespace has no source
 * offset and is marked with -1. With `asLineRule`, split also at line breaks
 * and separators inside comments and omit all comment regions, so the
 * comparison sees each line as the line rule does.
 */
function readSegments(
  source: Source,
  start: number,
  end: number,
  {
    edits = [],
    omitted,
    asLineRule = false,
  }: {
    edits?: readonly TextEdit[]
    omitted?: ReadonlySet<number>
    asLineRule?: boolean
  } = {},
): ReadableSegment[] {
  const trivia = findTriviaBetween(source, start, end)
  const removed: readonly Range[] = asLineRule
    ? source.removedBeforeLineRule
    : [
        ...findDirectiveRangesBetween(source, start, end),
        ...findJoiningRegionRanges(source, start, end),
      ].sort((a, b) => a[0] - b[0])
  const segments: ReadableSegment[] = []
  let text = ""
  let offsets: number[] = []
  let nextRemoved = findFirstIndex(removed, ([, to]) => to > start)
  let nextTrivia = 0
  let nextEdit = 0

  /** A line break or a line separator ends the reach of both rules. */
  function endSegment(separator?: number): void {
    segments.push({ text, offsets, separator })
    text = ""
    offsets = []
  }

  for (let offset = start; offset < end; offset++) {
    const edit = edits[nextEdit]
    if (edit !== undefined && edit.range[0] === offset) {
      if (edit.replacement === "\n") endSegment()
      else {
        text += edit.replacement
        // One offset for each UTF-16 unit, as the positions in `text` count.
        for (let unit = 0; unit < edit.replacement.length; unit++)
          offsets.push(
            edit.replacement[unit] === ":"
              ? source.text.indexOf(":", offset)
              : -1,
          )
      }
      nextEdit++
      offset = edit.range[1] - 1
      continue
    }
    if (omitted?.has(offset)) continue
    while (nextRemoved < removed.length && removed[nextRemoved][1] <= offset) {
      nextRemoved++
    }
    const gone = removed[nextRemoved]
    if (gone !== undefined && gone[0] <= offset) {
      // An edit inside a removed range is passed over with it.
      while (nextEdit < edits.length && edits[nextEdit].range[0] < gone[1])
        nextEdit++
      offset = gone[1] - 1
      continue
    }
    while (
      nextTrivia < trivia.length &&
      trivia[nextTrivia].range[1] <= offset
    ) {
      nextTrivia++
    }
    const item = trivia[nextTrivia]
    const character = source.text[offset]
    if (
      asLineRule
        ? character === "\n" || isLineSeparator(character)
        : isLineSeparator(character) &&
          (item === undefined || item.range[0] > offset)
    ) {
      endSegment(isLineSeparator(character) ? offset : undefined)
      continue
    }
    text += character
    offsets.push(offset)
  }
  segments.push({ text, offsets })
  return segments
}

/**
 * Where the printed text of a statement that ends at `statementEnd` ends,
 * when a text that starts at `textStart` ends at `textEnd`: the end of the
 * text, but not past the line that it starts on. After an unclosed
 * directive, the range of the text reaches the lines after it, which the
 * printer prints as lines of their own, not as part of the statement.
 */
export function printedEndOf(
  source: Source,
  statementEnd: number,
  textStart: number,
  textEnd: number,
): number {
  return Math.max(statementEnd, Math.min(textEnd, lineEndOf(source, textStart)))
}

/**
 * The shared line rule ends its segments at Unicode separators too. They
 * remain characters, rather than becoming LF statement separators
 * (common.md, Style and classDef lines; docs/c4.md, Line terminators).
 * A kept segment excludes exterior trailing whitespace; token and trivia
 * ranges protect whitespace belonging to values (docs/c4.md, Trailing whitespace).
 */
export function semicolonSegmentEnd(source: Source, offset: number): number {
  const end = lineEndOf(source, offset)
  // Search only this segment: an absent separator must not scan the remaining
  // diagram again for every line (the same bounds apply to its semicolons).
  const text = source.text.slice(offset, end)
  const separators = ["\u2028", "\u2029"].map((character) => {
    let index = text.indexOf(character)
    // As in kanban's comment-end decision, trivia ranges are indivisible:
    // a separator inside a comment or directive does not end that item.
    while (index !== -1) {
      const at = offset + index
      const item = findTriviaAt(source, at)
      if (item === undefined || item.range[0] === at) break
      index = text.indexOf(character, item.range[1] - offset)
    }
    return index === -1 ? end : offset + index
  })
  let stop = Math.min(end, minOf(separators))
  const protectedEnd = Math.max(
    offset,
    maxOf(
      findTokensBetween(source, offset, stop).map((token) => token.range[1]),
    ),
    maxOf(findTriviaBetween(source, offset, stop).map((item) => item.range[1])),
  )
  while (stop > protectedEnd && isWhitespace(source.text[stop - 1])) stop--
  return stop
}

/**
 * The offset of the last `;` that the printer keeps (see `isDroppedSemicolon`)
 * before `end`, or -1 where there is none.
 */
export function lastKeptSemicolonBefore(source: Source, end: number): number {
  for (
    let offset = source.text.lastIndexOf(";", end - 1);
    offset !== -1;
    offset = offset === 0 ? -1 : source.text.lastIndexOf(";", offset - 1)
  ) {
    if (!isDroppedSemicolon(source, offset)) return offset
  }
  return -1
}

/**
 * How a direction line reads in each diagram type where it takes a whole line
 * that holds `direction` and a value, also in place of the statement that the
 * line starts with: the values after the keyword, and whether the keyword and
 * the values are read in any case (the specification of each, The direction
 * line; c4.md, Direction rejection). ER and requirement diagrams read their
 * accessibility lines and attribute comments before the direction line, and a
 * flowchart keeps such a line as a whole (`graph-kept-lines.ts`).
 */
const directionLineRules: ReadonlyMap<string, DirectionLineRule> = new Map([
  [
    "C4Diagram",
    {
      values: ["TB", "BT", "RL", "LR"],
      ignoresCase: false,
      readBeforeMarks: true,
    },
  ],
  [
    "ClassDiagram",
    {
      values: ["TB", "BT", "RL", "LR"],
      ignoresCase: false,
      readBeforeMarks: true,
    },
  ],
  [
    "ErDiagram",
    {
      values: ["TB", "BT", "RL", "LR"],
      ignoresCase: true,
      readBeforeMarks: false,
    },
  ],
  [
    "FlowchartDiagram",
    {
      values: ["TB", "BT", "RL", "LR", "TD"],
      ignoresCase: false,
      readBeforeMarks: false,
    },
  ],
  [
    "RequirementDiagram",
    {
      values: ["TB", "BT", "RL", "LR"],
      ignoresCase: true,
      readBeforeMarks: false,
    },
  ],
  [
    "StateDiagram",
    {
      values: ["TB", "BT", "RL", "LR"],
      ignoresCase: true,
      readBeforeMarks: true,
    },
  ],
])

interface DirectionLineRule {
  readonly values: readonly string[]
  readonly ignoresCase: boolean
  /**
   * Whether a direction line keeps a gap before a mark, as it keeps a gap
   * before a word: false where mermaid.js reads the marks before the direction
   * line, or the printer keeps the whole line (docs/sequence.md, Line
   * separators).
   */
  readonly readBeforeMarks: boolean
}

/**
 * For each line, by its start, what a direction line rule may read in it: for
 * each segment that holds a `direction` with a value, the range from the start
 * of the segment to the last such keyword.
 */
const directionStretchesBySource = new WeakMap<Source, Map<number, Range[]>>()

/** A direction statement whose text before `direction` can start with `%%`. */
export type PercentDirectionStatement =
  ErDirectionStatement | RequirementDirectionStatement | StateDirectionStatement

/**
 * How the printer reads an ER, a requirement, or a state diagram where the
 * `%%` direction statements of the lines given to it stay on their lines and no
 * other does.
 */
export interface DirectionLinePrinting {
  /** The kept lines and statements by which the separator rule reads a line. */
  readonly rules: SeparatorLineRules & { readonly kept: KeptLines }
  /** The stretches that are printed as written, with the completed `kept`. */
  readonly writtenStretches: (kept: KeptLines) => readonly Range[]
}

/** A `DirectionLinePrinting` with what is read from it, each read once. */
interface ReadPrinting {
  readonly rules: DirectionLinePrinting["rules"]
  /** The completed kept lines. */
  readonly kept: KeptLines
  readonly written: () => readonly Range[]
  /** Apart from those of the printer, which has other kept lines. */
  readonly closings: WeakMap<Source, readonly number[]>
}

/**
 * The lines of the direction statements among `statements`, and in their ER
 * subgraphs, that the printer keeps as written because the text before them
 * starts with `%%`: moved to a line of its own, such a statement is a comment.
 * A statement printed over several lines is kept, since only its first line
 * would be the comment, and so is the last direction statement of a diagram or
 * subgraph where the direction would change without it (docs/er.md, Statements
 * one per line, docs/requirement.md, Statements one per line, and
 * docs/state.md, Statements one per line): the other direction statements give
 * its value neither as written nor as printed (`directionWhereFree`).
 * The body of a composite state holds no such statement, since mermaid.js reads
 * a `%%` there as a comment before the direction line. Without a direction
 * statement the direction of the diagram is `TB`, and a subgraph has none. The
 * statements on the lines of `split` go to lines of their own whatever these
 * statements say. A `%%{` starts a directive.
 */
export function findPercentDirectionLines(
  source: Source,
  statements: readonly (ErStatement | RequirementStatement | StateStatement)[],
  printingWith: (percentLines: readonly number[]) => DirectionLinePrinting,
  split: ReadonlySet<number>,
): number[] {
  /** The direction statements of the diagram and of each subgraph. */
  const levels: {
    directions: PercentDirectionStatement[]
    /** The direction without a direction statement: none in a subgraph. */
    unset: string | null
  }[] = []

  /** Adds the levels of a list of statements, those of its subgraphs first. */
  function addLevels(
    list: readonly (ErStatement | RequirementStatement | StateStatement)[],
    unset: string | null,
  ): void {
    for (const statement of list) {
      if (statement.type === "ErSubgraphStatement")
        addLevels(statement.body, null)
    }
    levels.push({
      directions: list.filter(
        (statement) =>
          statement.type === "ErDirectionStatement" ||
          statement.type === "RequirementDirectionStatement" ||
          statement.type === "StateDirectionStatement",
      ),
      unset,
    })
  }

  addLevels(statements, "TB")

  /** The line on which the statement starts. */
  function lineOf(direction: PercentDirectionStatement): number {
    return lineStartOf(source, direction.range[0])
  }

  /**
   * Whether a line of the printed statement would stay behind where its first
   * line is a comment.
   */
  function isSplitByItsComment(direction: PercentDirectionStatement): boolean {
    return (
      startsWithPercents(source, direction) &&
      isDirectionPrintedOverLines(source, direction)
    )
  }

  const lines = levels.flatMap(({ directions }) =>
    directions.filter(isSplitByItsComment).map(lineOf),
  )
  const linesOfSplit = new Set(lines)
  let printing: ReadPrinting | undefined

  /**
   * The diagram as it is printed where the last statement of each level goes to
   * a line of its own, read once for the diagram.
   */
  function printedWithoutLasts(): ReadPrinting {
    if (printing === undefined) {
      const { rules, writtenStretches } = printingWith([...linesOfSplit])
      const kept = completeKeptLines(source, rules.kept)
      let written: readonly Range[] | undefined
      printing = {
        rules,
        kept,
        written: () => (written ??= writtenStretches(kept)),
        closings: new WeakMap(),
      }
    }
    return printing
  }

  for (const { directions, unset } of levels) {
    const last = directions.at(-1)
    if (last === undefined || !startsWithPercents(source, last)) continue
    const others = directions.findLast((statement) => {
      if (statement === last) return false
      const line = lineOf(statement)
      if (!startsWithPercents(source, statement) || linesOfSplit.has(line))
        return true
      if (split.has(line)) return false
      const { kept } = printedWithoutLasts()
      return kept.joined.has(line) || kept.verbatim.has(line)
    })
    const given =
      others === undefined
        ? [unset]
        : [
            directionAsPrinted(source, others, printedWithoutLasts),
            directionWhereFree(source, others, printedWithoutLasts),
          ]
    if (!given.includes(last.direction)) lines.push(lineOf(last))
  }
  return lines
}

/**
 * Whether a direction statement is printed over several lines: a comment line
 * stands in it, or a line break between `direction` and the value stays, on a
 * line that is printed as written or where the printer of the statement keeps
 * it. A line break inside a directive is none, since mermaid.js removes the
 * directive before it reads the lines. One that only a `~` word keeps is not
 * asked for, nor is one that stays for the value (`withDirectionBreaks`).
 */
export function isDirectionPrintedOverLines(
  source: Source,
  statement: PercentDirectionStatement,
): boolean {
  if (
    findTriviaBetween(source, ...statement.range).some(
      (item) => item.type === "Comment",
    )
  )
    return true
  const [from, to] = directionValueGap(source, statement)
  // Which line breaks stay for a `~` word of an ER diagram depends on the kept
  // lines, and those ask this.
  const wordless = withoutTildeWords(source)
  return (
    holdsLineBreakReadAsOne(source, from, to) &&
    (holdsLinePrintedAsWritten(source, statement) ||
      keepsLineBreakBefore(
        wordless,
        layoutDirectionStatement(wordless, statement),
        to,
      ))
  )
}

/**
 * Whether one line would let the `direction` that ends the line of the value of
 * a direction statement take a later line: that line starts with a value that
 * the lexer tries no later than the value of the statement, so the direction
 * line would end with it, and the text of that line with it (the specification
 * of the class diagram, The direction line; ER and requirement diagrams read the
 * same line).
 */
function takesLaterLine(
  source: Source,
  statement: PercentDirectionStatement | ClassDirectionStatement,
): boolean {
  const [, value] = keywordAndValueOf(source, statement)
  const from = value.range[1]
  const end = lineEndOf(source, from)
  const { values, ignoresCase } = directionRuleOf(source)!
  // Only the last `direction` before a U+2028 or a U+2029 can be followed by a
  // value on a later line, and a direction line reaches no further back.
  const [{ text, offsets }] = readDirectionSegments(source, from, end)
  const read = ignoresCase ? toAsciiLowerCase(text) : text
  const at = read.lastIndexOf("direction")
  if (at === -1) return false
  const taken = findDirectionValueEnd(
    source,
    offsets[at + "direction".length - 1] + 1,
    {
      ignoresCase,
      values: values.slice(0, values.indexOf(statement.direction) + 1),
    },
  )
  return taken !== undefined && taken > end
}

/**
 * Whether a line of a direction statement is printed as written, whichever
 * direction statements stay on their lines (see `findPercentDirectionLines`,
 * which asks while it finds those). In ER and requirement diagrams only the
 * lines whose end a `;` decides are read: finding the other lines that they
 * print as written asks how the statements on them are printed, which asks
 * this again.
 */
function holdsLinePrintedAsWritten(
  source: Source,
  statement: PercentDirectionStatement,
): boolean {
  const verbatim =
    statement.type === "StateDirectionStatement"
      ? findStateVerbatimLines(source)
      : findLinesEndedBySemicolon(source)
  const kept = completeKeptLines(source, {
    joined: new Set(),
    verbatim,
    ownIndentation: new Set(),
  })
  return holdsVerbatimLine(source, kept, ...statement.range)
}

/**
 * The layout by which the printer of the diagram prints the statement. It
 * reads no kept line of the diagram: the kept lines ask this.
 */
function layoutDirectionStatement(
  source: Source,
  statement: PercentDirectionStatement,
): AtomLayout {
  const [, end] = statement.range
  if (statement.type === "ErDirectionStatement")
    return layoutErStatement(source, statement, end)
  if (statement.type === "RequirementDirectionStatement")
    return layoutRequirementStatement(source, statement, end)
  // The body of a composite state holds no direction statement that starts
  // with `%%`, so the statement is one of the diagram.
  const { body } = source.root.body as StateDiagram
  return layoutStateStatement(
    source,
    statement,
    findStatePrintedEnd(source, statement),
    isStateNameStatement(body[body.indexOf(statement) - 1] ?? null),
    "",
    false,
  )
}

/** The text between the `direction` of a direction statement and its value. */
export function directionValueGap(source: Source, statement: Node): Range {
  const [keyword, value] = keywordAndValueOf(source, statement)
  return [keyword.range[1], value.range[0]]
}

/** The `direction` of a direction statement, and its value. */
function keywordAndValueOf(source: Source, statement: Node): Token[] {
  return findTokensBetween(source, ...statement.range).filter(
    (token) => token.type === "Keyword",
  )
}

/**
 * Whether the line break of the gap from `from` to `to`, which holds one,
 * inside the ER, requirement, or state statement at `statement`, stays where
 * the statement is printed on a line of its own, which no `~` word of an
 * earlier line reaches. The kept lines ask this, so the breaks that a `~` word
 * keeps, which ask the kept lines, are not asked for.
 */
function keepsLineBreakOf(
  source: Source,
  statement: Range,
  from: number,
  to: number,
): boolean {
  return gapKeepsLineBreak(
    source,
    findKeptBreaksWithoutTildeWords(source, ...statement),
    from,
    to,
  )
}

/**
 * Whether the text between `from` and `to` holds a line break once its
 * directives are removed.
 */
function holdsLineBreakReadAsOne(
  source: Source,
  from: number,
  to: number,
): boolean {
  const read = textRead(source, from, to)
  return read.includes("\n") || read.includes("\r")
}

/**
 * The value that mermaid.js takes from a direction statement that is not the
 * last of its list, as it is printed: its line breaks are joined where nothing
 * else keeps them (`withDirectionBreaks`), such as a stretch that is printed as
 * written, which can start at a statement before it, or a `~` word of an ER
 * diagram. Both depend on the kept lines, which ask this, so the lines are
 * given.
 */
function directionAsPrinted(
  source: Source,
  statement: PercentDirectionStatement,
  printed: () => ReadPrinting,
): string {
  const joined = directionOnOneLine(source, statement)
  if (
    joined === undefined ||
    takesLaterLine(source, statement) ||
    splitsDirectionOnOneLine(source, statement) ||
    isDirectionPrintedOverLines(source, statement)
  )
    return statement.direction
  const { kept, written } = printed()
  const [from, to] = directionValueGap(source, statement)
  // A line break is answered for above and by the two below.
  const separatorStays =
    !holdsLineBreakReadAsOne(source, from, to) &&
    staysBeforeValue(source, statement.range, from, to, false)
  return written().some(([start, end]) => start <= from && to <= end) ||
    separatorStays ||
    findErTildeBreaks(source, from, to, kept).length > 0
    ? statement.direction
    : joined
}

/**
 * `directionAsPrinted` where the value need not stay: a U+2028 or U+2029 after
 * it can be printed as a space then (`lastDirections`), and the lexer takes the
 * first of the values that the space brings to it.
 */
function directionWhereFree(
  source: Source,
  statement: PercentDirectionStatement,
  printed: () => ReadPrinting,
): string {
  const given = [
    directionAsPrinted(source, statement, printed),
    spacedDirection(source, statement, printed),
  ]
  return directionRuleOf(source)!.values.find((value) => given.includes(value))!
}

/**
 * The value that mermaid.js would take from a direction statement whose value
 * stands on a later line, if both were on one line: that of another `direction`
 * on the line of the value, where the lexer tries it before the value that is
 * written. `undefined` where the value stays the same.
 */
export function directionOnOneLine(
  source: Source,
  statement: PercentDirectionStatement | ClassDirectionStatement,
): string | undefined {
  const [, to] = directionValueGap(source, statement)
  const { values } = directionRuleOf(source)!
  return values
    .slice(0, values.indexOf(statement.direction))
    .find((value) =>
      startsDirectionSegment(source, to, lineEndOf(source, to), [value]),
    )
}

/**
 * Whether a `;` that the line rule ignores splits the `direction` or the value
 * of the direction line that one line would make of a direction statement: the
 * lexer reads through the `;`, but the formatted text would be rejected (spec,
 * known divergence ignored-semicolon-as-token-boundary). The lexer tries the
 * values in order, each with its last `direction`, and the statement's own line
 * holds no such `;`, so only what follows its value is searched.
 */
export function splitsDirectionOnOneLine(
  source: Source,
  statement: PercentDirectionStatement | ClassDirectionStatement,
): boolean {
  const [, written] = keywordAndValueOf(source, statement)
  const from = written.range[1]
  const { values, ignoresCase } = directionRuleOf(source)!
  const [{ text, offsets }] = readDirectionSegments(
    source,
    from,
    lineEndOf(source, from),
  )
  const read = ignoresCase ? toAsciiLowerCase(text) : text
  const starts: number[] = []
  for (
    let at = read.indexOf("direction");
    at !== -1;
    at = read.indexOf("direction", at + 1)
  )
    starts.push(at)
  for (const value of values.slice(
    0,
    values.indexOf(statement.direction) + 1,
  )) {
    for (const at of starts.toReversed()) {
      const keywordEnd = offsets[at + "direction".length - 1] + 1
      const end = findDirectionValueEnd(source, keywordEnd, {
        ignoresCase,
        values: [value],
      })
      if (end === undefined) continue
      let start = skipRemoved(source, keywordEnd)
      while (isWhitespace(source.text[start]))
        start = skipRemoved(source, start + 1)
      return (
        holdsIgnoredSemicolon(source, offsets[at], keywordEnd) ||
        holdsIgnoredSemicolon(source, start, end)
      )
    }
  }
  return false
}

/** Whether a `;` that the line rule ignores lies from `from` to `to`. */
export function holdsIgnoredSemicolon(
  source: Source,
  from: number,
  to: number,
): boolean {
  for (let offset = from; offset < to; offset++)
    if (source.ignoredSemicolons.has(offset)) return true
  return false
}

/**
 * The value that mermaid.js takes from a direction statement where a space is
 * printed after its value (`lastDirections`): a space in place of the
 * U+2028 or U+2029 after the value lets a value that the lexer tries before it
 * take the line. In an ER or a requirement diagram the space is printed where
 * the printer prints the gap as spaces by all that it reads of the line, the
 * direction that is taken aside: it asks that of the kept lines, which ask this,
 * so the lines are given. In a state diagram the value stays the same (see
 * `findStatePercentDirectionLines`).
 */
function spacedDirection(
  source: Source,
  statement: PercentDirectionStatement,
  printed: () => ReadPrinting,
): string {
  const { direction, textAfter, range } = statement
  if (textAfter === null) return direction
  const [keyword, value] = keywordAndValueOf(source, statement)
  const from = value.range[1]
  const to = textAfter.range[0]
  // A gap without such a character is printed as no space, and the diagram is
  // not read for it.
  if (!isSeparatorGapReadAsSpaces(source, from, to)) return direction
  const { rules, kept, written, closings } = printed()
  if (
    !printsSeparatorGapOnLine(
      source,
      from,
      to,
      source.text.charAt(to),
      (_, offset) => readsSegmentsForLineRule(source, offset, rules, closings),
      kept,
    ) ||
    written().some(([start, end]) => start <= from && to <= end) ||
    isInQuotedDirectionName(source, statement, from, to) ||
    staysBeforeValue(source, range, keyword.range[1], value.range[0], false)
  ) {
    return direction
  }
  const { values } = directionRuleOf(source)!
  const read = values
    .slice(0, values.indexOf(direction))
    .find((tried) =>
      startsDirectionSegment(source, to, lineEndOf(source, to), [tried]),
    )
  return read ?? direction
}

/** Whether the text before `direction` starts with `%%` and no directive. */
export function startsWithPercents(
  source: Source,
  {
    textBefore,
  }:
    | FlowchartDirectionStatement
    | ErDirectionStatement
    | RequirementDirectionStatement
    | StateDirectionStatement,
): boolean {
  if (textBefore === null) return false
  return startsAsComment(textRead(source, ...textBefore.range).trimStart())
}

/** Whether a line that starts with `text` is a comment: `%%` and no directive. */
export function startsAsComment(text: string): boolean {
  return text.startsWith("%%") && !text.startsWith("%%{")
}

/**
 * Whether a `direction` that the direction line of the diagram type reads
 * follows `offset` with no U+2028 or U+2029 between, on the line that `offset`
 * is printed on: the keyword, also inside a word, whitespace, and a direction
 * value. The line is read without its
 * directives and comment regions, as the lexer reads it. In a `style` or a
 * `classDef` statement of an ER diagram, mermaid.js reads the marks after the
 * direction line, so a gap before a mark counts there too (docs/er.md, Line
 * separators).
 */
export function holdsDirectionLine(source: Source, offset: number): boolean {
  if (
    !directionLineRules.get(source.root.body.type)?.readBeforeMarks &&
    !nodesAt(source, offset).some(
      (node) =>
        node.type === "ErStyleStatement" || node.type === "ErClassDefStatement",
    )
  ) {
    return false
  }
  const stretches = printedDirectionStretchesOf(source, offset)
  const stretch = stretches[findFirstIndex(stretches, ([, to]) => to >= offset)]
  return stretch !== undefined && stretch[0] <= offset
}

/**
 * Whether the `;` at `offset` is all that keeps a `direction` before it and a
 * direction value after it from being read as a direction line, which takes
 * the whole line (docs/er.md, Semicolons at the end of a style statement). The
 * `;` can stand on a later line than the `direction`. A
 * U+2028 or a U+2029 before the `direction` that stays in print ends the reach
 * of that line, also on an earlier line of a `style` or a `classDef` statement;
 * one inside a directive or a comment is removed before the line is read. In an
 * ER diagram so does a line break of the statement that stays in print beside a
 * comment or a directive.
 */
function separatesDirectionFromValue(source: Source, offset: number): boolean {
  const rule = directionLineRules.get(source.root.body.type)
  if (rule === undefined) return false
  // Most `;` have no value after them, so the line is read only where one does.
  const value = findDirectionValueEnd(
    source,
    offset + 1,
    rule,
    (at) => source.text[at] === ";",
  )
  if (value === undefined) return false
  const end = findTextEndBefore(source, offset, (at) => source.text[at] === ";")
  const read = textRead(source, lineStartOf(source, end), end).trimEnd()
  if (!(rule.ignoresCase ? toAsciiLowerCase(read) : read).endsWith("direction"))
    return false
  const from = findStyleLinesStart(source, end)
  // In an ER diagram a line break of the statement that stays in print ends
  // that reach too: the line after the break goes on in the style context,
  // where no direction line is read (diagrams/er.md, The style context).
  if (
    source.root.body.type === "ErDiagram" &&
    findBreaksBesideTrivia(source, from, end).size > 0
  )
    return false
  const directives = findDirectiveRangesBetween(source, from, end)
  for (let index = from; index < end; index++) {
    if (
      !isLineSeparator(source.text[index]) ||
      findTriviaAt(source, index) !== undefined ||
      directives.some(([opens, closes]) => opens <= index && index < closes)
    )
      continue
    const after = textRead(source, index, end)
    if (
      (rule.ignoresCase ? toAsciiLowerCase(after) : after).includes(
        "direction",
      ) &&
      !isDroppedByStyleSpacing(source, from, index)
    )
      return false
  }
  return true
}

/**
 * Where the lines start that the lexer reads up to the `;` at `offset`: the
 * start of the `style` or `classDef` statement that the last token before the
 * `;` stands in, which can go over lines, or else the start of its line.
 */
function findStyleLinesStart(source: Source, offset: number): number {
  const lineStart = lineStartOf(source, offset)
  const last = findTokensBetween(source, lineStart, offset).at(-1)
  const statement =
    last === undefined ? undefined : findHoldingStatement(source, last.range[0])
  return statement !== undefined &&
    (statement.type.endsWith("StyleStatement") ||
      statement.type.endsWith("ClassDefStatement"))
    ? statement.range[0]
    : lineStart
}

/**
 * Whether the spacing of styles drops the separator at `offset`, in the lines
 * that start at `from`: it stands in whitespace right after a `,`, or in the
 * whitespace before the first style of an ER `style` or `classDef` statement
 * with no comment or directive before it there, and no comment or directive
 * follows it there.
 */
function isDroppedByStyleSpacing(
  source: Source,
  from: number,
  offset: number,
): boolean {
  if (source.text.slice(offset).trimStart().startsWith("%%")) return false
  const before = source.text.slice(from, offset).trimEnd()
  return (
    before.endsWith(",") ||
    (!before.endsWith("%%") && standsBeforeFirstStyle(source, from, offset))
  )
}

/**
 * Whether `offset` stands before the first style of the ER `style` or
 * `classDef` statement that starts at `from`, outside its names.
 */
function standsBeforeFirstStyle(
  source: Source,
  from: number,
  offset: number,
): boolean {
  const statement = findHoldingStatement(source, from)
  if (
    statement?.type !== "ErStyleStatement" &&
    statement?.type !== "ErClassDefStatement"
  )
    return false
  const names =
    statement.type === "ErStyleStatement"
      ? statement.entities
      : statement.cssClasses
  return (
    offset < statement.styles[0].range[0] &&
    !names.some(({ range }) => range[0] <= offset && offset < range[1])
  )
}

/**
 * The first line feed inside a token from `start` to `end`, such as that of a
 * quoted text, or `end` where there is none. A line feed of a directive inside
 * a token does not count.
 */
function findWrittenBreak(source: Source, start: number, end: number): number {
  const directives = findDirectiveRangesBetween(source, start, end)
  for (const { range } of findTokensBetween(source, start, end)) {
    for (let offset = range[0]; offset < Math.min(range[1], end); offset++) {
      if (
        source.text[offset] === "\n" &&
        !directives.some(([from, to]) => from <= offset && offset < to)
      )
        return offset
    }
  }
  return end
}

/**
 * Whether putting the text from `start` to `end`, whose line breaks at
 * `keptBreaks` stay, on one line makes a direction line of it: a `direction`
 * and a value at or after `unreadFrom`, which mermaid.js does not read as a
 * direction where they are written, and reads as one from the first character
 * of their line once they are on it (docs/er.md, Attribute blocks and
 * Multi-line statements). A U+2028 or a U+2029 ends the reach of the direction
 * line, but not one right before one of the `items`, which printing drops
 * where no comment or directive stands in the whitespace before the item. A
 * line break inside a token stays, as the kept breaks do.
 */
export function joinsIntoUnreadDirectionLine(
  source: Source,
  [start, end]: Range,
  items: readonly { readonly range: Range }[],
  keptBreaks: ReadonlySet<number>,
  unreadFrom: number,
): boolean {
  const rule = directionLineRules.get(source.root.body.type)
  if (rule === undefined) return false
  const itemStarts = new Set(
    items.flatMap(({ range }) => {
      let offset = range[0]
      while (isWhitespace(source.text[offset])) offset++
      let before = offset
      while (isWhitespace(source.text[before - 1])) before--
      return findTriviaAt(source, before - 1) === undefined ? [offset] : []
    }),
  )
  const joinedEnd = Math.min(
    findWrittenBreak(source, start, end),
    minOf([...keptBreaks].filter((at) => at > start)),
  )
  for (const [index, segment] of readDirectionSegments(
    source,
    start,
    joinedEnd,
  ).entries()) {
    const { text, offsets } = segment
    const first = offsets[text.length - text.trimStart().length]
    if (index > 0 && text.trim() !== "" && !itemStarts.has(first)) break
    const read = rule.ignoresCase ? toAsciiLowerCase(text) : text
    for (
      let at = read.indexOf("direction");
      at !== -1;
      at = read.indexOf("direction", at + 1)
    ) {
      const after = offsets[at + "direction".length - 1] + 1
      if (
        offsets[at] >= unreadFrom &&
        findDirectionValueEnd(source, after, rule) !== undefined
      )
        return true
    }
  }
  return false
}

/**
 * Whether a line that joining the line feed at `lineFeed` makes can hold a
 * `direction` and a value, which mermaid.js reads as a direction line that
 * takes the whole line, with the statements that stand on it
 * (docs/compatibility.md, Line breaks after a directive). The printer joins
 * other line breaks of a statement too, such as the one after a `:` on a line
 * of its own, so every line of the statement is read (see
 * `findJoinableRange`), with the lines around that closed directives end. The
 * last of these lines ends at a block whose follower moves to a line of its own
 * (see `findBreakAfterStatement`).
 */
function joinsIntoDirectionLine(
  source: Source,
  lineFeed: number,
  percentLines: ReadonlySet<number> | undefined,
): boolean {
  const rule = directionLineRules.get(source.root.body.type)
  if (rule === undefined) return false
  const lines = findDirectionLines(source, rule)
  const { directions, runStarts, runEnds } = lines
  const [from, to] = findJoinableRange(source, lineFeed, lines.openingBraces)
  const breaksAt = findBreakAfterStatement(source, lineFeed, percentLines)
  const { lineFeeds } = lineBreaksOf(source)
  const start = runStarts[findFirstIndex(lineFeeds, (at) => at >= from)]
  const end = Math.min(
    runEnds[findFirstIndex(lineFeeds, (at) => at >= to)],
    breaksAt,
  )
  const direction =
    directions[findFirstIndex(directions, ([first]) => first >= start)]
  return direction !== undefined && direction[1] < end
}

/** What `joinsIntoDirectionLine` asks of the lines of a source. */
interface DirectionLines {
  /**
   * The offsets of the `{` punctuators, where a block can start, which ends
   * the lines that a statement joins.
   */
  readonly openingBraces: readonly number[]
  /**
   * The offsets of the first and last characters of each `direction` with a
   * value, every line read on its own, in source order.
   */
  readonly directions: readonly (readonly [number, number])[]
  /**
   * For each line, by its number, the offset where its run of lines starts:
   * the lines that closed directives at their ends join.
   */
  readonly runStarts: readonly number[]
  /** For each line, by its number, the offset where its run of lines ends. */
  readonly runEnds: readonly number[]
}

/**
 * The direction lines are read once for a source: asking about each line break
 * of a long run of joined lines must not read the run again every time.
 */
const directionLinesBySource = new WeakMap<Source, DirectionLines>()

/** The direction lines of a source (see `DirectionLines`). */
function findDirectionLines(
  source: Source,
  rule: DirectionLineRule,
): DirectionLines {
  const found = directionLinesBySource.get(source)
  if (found !== undefined) return found
  const directions: (readonly [number, number])[] = []
  const runStarts: number[] = []
  const runEnds: number[] = []
  let start = 0
  let runStart = 0
  for (const end of [...lineBreaksOf(source).lineFeeds, source.text.length]) {
    runStarts.push(runStart)
    for (const { text, offsets } of readSegments(source, start, end)) {
      const read = rule.ignoresCase ? toAsciiLowerCase(text) : text
      for (
        let at = read.indexOf("direction");
        at !== -1;
        at = read.indexOf("direction", at + 1)
      ) {
        const last = offsets[at + "direction".length - 1]
        if (findDirectionValueEnd(source, last + 1, rule) !== undefined)
          directions.push([offsets[at], last])
      }
    }
    if (end === source.text.length || !endsWithClosedDirective(source, end)) {
      while (runEnds.length < runStarts.length) runEnds.push(end)
      runStart = end + 1
    }
    start = end + 1
  }
  const openingBraces = source.root.tokens
    .filter((token) => token.type === "Punctuator" && token.value === "{")
    .map((token) => token.range[0])
  const lines = { openingBraces, directions, runStarts, runEnds }
  directionLinesBySource.set(source, lines)
  return lines
}

/**
 * The part of the statement around the line feed at `lineFeed` whose lines the
 * printer can put on one line: the innermost statement that holds it, up to the
 * `{` of its block where one follows the line feed, since the statements of a
 * block stand on lines of their own. The line feed alone where no statement
 * holds it.
 */
function findJoinableRange(
  source: Source,
  lineFeed: number,
  openingBraces: readonly number[],
): Range {
  const found = findHoldingStatement(source, lineFeed)?.range
  if (found === undefined) return [lineFeed, lineFeed + 1]
  const opening =
    openingBraces[findFirstIndex(openingBraces, (at) => at >= lineFeed)]
  return [found[0], Math.min(opening ?? found[1], found[1])]
}

/**
 * Where the printer breaks the line after the statement at `offset`: at the
 * `}` of a description block, or of an ER attribute block, that another
 * statement follows on its line, and nowhere (`Infinity`) otherwise. The
 * statements stay together on a line that holds a `;`, in a C4 diagram, and in
 * a class diagram, where only an empty block has a follower on its line. Text
 * that starts with `%%` is a comment on a line of its own, so the rewriting of
 * the blocks is asked whether it moves it (`followingOf`, which takes
 * `percentLines`).
 */
function findBreakAfterStatement(
  source: Source,
  offset: number,
  percentLines: ReadonlySet<number> | undefined,
): number {
  const statement = findHoldingStatement(source, offset)
  if (
    !(
      statement?.type.endsWith("AccDescrBlockStatement") ||
      statement?.type === "ErEntityStatement"
    ) ||
    source.text[statement.range[1] - 1] !== "}" ||
    source.root.body.type === "C4Diagram" ||
    source.root.body.type === "ClassDiagram" ||
    findSemicolonLines(source).has(lineStartOf(source, statement.range[1] - 1))
  )
    return Infinity
  const [, end] = statement.range
  const follower = textRead(source, end, lineEndOf(source, end)).trim()
  if (
    follower === "" ||
    (startsAsComment(follower) &&
      followingOf(source, statement, undefined, undefined, percentLines) ===
        undefined)
  )
    return Infinity
  return end
}

/**
 * Whether only spaces and tabs stand between a closed directive and `offset`,
 * a line feed.
 */
function endsWithClosedDirective(source: Source, offset: number): boolean {
  let end = offset
  while (
    end > 0 &&
    (isSpaceOrTab(source.text[end - 1]) || source.text[end - 1] === "\r")
  )
    end--
  return isClosedDirective(findDirectiveEndingAt(source, end))
}

/**
 * Whether the line feed at `lineFeed` stands before a line of a timeline that
 * starts with `#`. A version of mermaid.js that counts reads the keyword before
 * it otherwise once the two are on one line (docs/compatibility.md, Line breaks
 * after a directive).
 */
function joinsTimelineComment(source: Source, lineFeed: number): boolean {
  return (
    source.root.body.type === "TimelineDiagram" &&
    textRead(source, lineFeed + 1, lineEndOf(source, lineFeed + 1))
      .trimStart()
      .startsWith("#")
  )
}

/**
 * Whether a space in place of the U+2028 or U+2029 of the gap from `from` to
 * `to` leaves which direction line a state diagram reads (the specification's
 * state.md, The direction line), though a `direction` follows the gap. Either
 * the gap stands before or in the text after the value of a direction line, and
 * no value that the lexer tries before that value follows the gap, nor, where
 * the gap ends at the text, the same value right before another U+2028 or U+2029
 * (`repeatsDirectionBeforeSeparator`); or it stands before the quoted name of a
 * `state` statement that only spaces, tabs, and directives precede on its line
 * in the body of a composite state, where the lexer reads `state` first.
 */
export function keepsDirectionReading(
  source: Source,
  from: number,
  to: number,
): boolean {
  if (source.root.body.type !== "StateDiagram") return false
  const values = directionLineRules.get("StateDiagram")!.values
  const nodes = nodesOf(source)
  for (const node of nodes) {
    if (node.range[0] > from || node.range[1] < to) continue
    if (node.type === "StateDirectionStatement") {
      const statement = node
      return (
        statement.textAfter !== null &&
        to >= statement.textAfter.range[0] &&
        (statement.textBefore?.range[1] ?? node.range[0]) <= from &&
        !holdsDirectionWithValue(source, to, {
          values: values.slice(0, values.indexOf(statement.direction)),
          ignoresCase: true,
          readBeforeMarks: true,
        }) &&
        !(
          to === statement.textAfter.range[0] &&
          repeatsDirectionBeforeSeparator(source, to, statement.direction)
        )
      )
    }
    if (node.type === "StateAliasDefinitionStatement") {
      const statement = node
      return (
        statement.description.range[0] === to &&
        standsFirstOnLine(source, node.range[0]) &&
        nodes.some(
          (outer) =>
            outer.type === "StateCompositeStatement" &&
            outer.range[0] < node.range[0] &&
            outer.range[1] >= node.range[1],
        )
      )
    }
  }
  return false
}

/**
 * Whether only spaces, tabs, and directives lie between the line feed before
 * `offset`, or the start of the text, and `offset`. A U+2028 or U+2029 does not
 * end the line here: a direction line takes the statements before it with it.
 */
function standsFirstOnLine(source: Source, offset: number): boolean {
  let position = offset
  while (position > 0) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined) {
      position = directive.range[0]
      continue
    }
    const character = source.text[position - 1]
    if (character === "\n" && !source.removedLineFeeds.has(position - 1))
      return true
    if (!isSpaceOrTab(character)) return false
    position--
  }
  return true
}

/**
 * Whether the last `direction` with `value` that starts between `offset` and the
 * next U+2028 or U+2029 has such a character right after its value, whitespace
 * that ends no line and directives aside. With a space before `offset`, the
 * direction line takes that keyword, and a second formatting would print the
 * character after its value as a space as well.
 */
function repeatsDirectionBeforeSeparator(
  source: Source,
  offset: number,
  value: string,
): boolean {
  const [segment] = readSegments(source, offset, lineEndOf(source, offset))
  if (segment === undefined) return false
  const read = toAsciiLowerCase(segment.text)
  const rule = {
    values: [value],
    ignoresCase: true,
    readBeforeMarks: true,
  }
  let at = read.lastIndexOf("direction")
  while (at !== -1) {
    const after = segment.offsets[at + "direction".length - 1] + 1
    let end = findDirectionValueEnd(source, after, rule)
    if (end !== undefined) {
      end = skipRemoved(source, end)
      while (isInlineWhitespace(source.text[end]))
        end = skipRemoved(source, end + 1)
      return isLineSeparator(source.text[end])
    }
    at = at === 0 ? -1 : read.lastIndexOf("direction", at - 1)
  }
  return false
}

/**
 * Whether a `direction` with a value of `rule` follows `offset` on its line,
 * also past a U+2028 or U+2029.
 */
function holdsDirectionWithValue(
  source: Source,
  offset: number,
  rule: DirectionLineRule,
): boolean {
  return readSegments(source, offset, lineEndOf(source, offset)).some(
    (segment) => segmentHoldsDirection(source, segment, rule),
  )
}

/** Whether a `direction` with a value of `rule` starts in `segment`. */
function segmentHoldsDirection(
  source: Source,
  { text, offsets }: ReadableSegment,
  rule: DirectionLineRule,
): boolean {
  const read = rule.ignoresCase ? toAsciiLowerCase(text) : text
  for (
    let at = read.indexOf("direction");
    at !== -1;
    at = read.indexOf("direction", at + 1)
  ) {
    const after = offsets[at + "direction".length - 1] + 1
    if (findDirectionValueEnd(source, after, rule) !== undefined) return true
  }
  return false
}

/** Whether a text holds an LF, a CR, a U+2028, or a U+2029. */
export function holdsLineTerminator(text: string): boolean {
  return [...text].some((character) => "\n\r\u2028\u2029".includes(character))
}

/**
 * The direction line of the diagram type. An agentflow diagram has the
 * direction line of a flowchart, which the other separator rules of this
 * module do not read in it.
 */
function directionRuleOf(source: Source): DirectionLineRule | undefined {
  const type = source.root.body.type
  return directionLineRules.get(
    type === "AgentflowDiagram" ? "FlowchartDiagram" : type,
  )
}

/**
 * Whether a space in place of the U+2028 or U+2029 of the gap from `from` to
 * `to` makes a direction line of a line of an `accDescr` block: the gap stands
 * in the block, and a direction line follows `to` on the printed line with no
 * other such character between. On an indented line the lexer tries the
 * direction line first, also in the diagram types whose marks it reads before a
 * direction line elsewhere; a block that is printed at the first column is read
 * before any direction line. A line terminator before the `{` stays, so a
 * direction line that starts before it does not reach the gap.
 */
export function joinsDescriptionIntoDirectionLine(
  source: Source,
  from: number,
  to: number,
): boolean {
  const block = findHoldingStatement(source, from)
  if (!block?.type.endsWith("AccDescrBlockStatement")) return false
  const read = textRead(source, block.range[0], from)
  const brace = read.indexOf("{")
  if (brace !== -1 && holdsLineTerminator(read.slice(0, brace))) return false
  if (printsBlockAtFirstColumn(source, block.range[0], false)) return false
  const [, end] = findPrintedLine(source, block, to)
  return startsDirectionSegment(source, to, end)
}

/**
 * Whether a direction line can be read in the segment that starts at `to`, the
 * end of a gap that holds a U+2028 or U+2029, up to the next such character or
 * to `end`. With a space in place of the character, that direction line would
 * take what is printed before the gap as well. `values` narrows the direction
 * lines to those with one of these values.
 */
export function startsDirectionSegment(
  source: Source,
  to: number,
  end: number = lineEndOf(source, to),
  values?: readonly string[],
): boolean {
  const rule = directionRuleOf(source)
  if (rule === undefined) return false
  const [segment] = readDirectionSegments(source, to, end)
  return segmentHoldsDirection(source, segment, {
    ...rule,
    values: values ?? rule.values,
  })
}

const lastDirectionsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets of the direction statements whose value the printed text must
 * keep, asked for those of an ER and a requirement diagram: in the diagram, and
 * in each subgraph of an ER diagram, the last one that stays a statement, since
 * mermaid.js takes its value (db-from-tree/er.md, Direction and Subgraphs;
 * db-from-tree/requirement.md). Which statements become comment lines is decided
 * first (`findPercentDirectionLines`). Where the last statement becomes one and
 * has another value than the one found here, it was moved for the value that a
 * space gives the one found here (`directionWhereFree`), which need not stay as
 * written then.
 */
function lastDirections(source: Source): ReadonlySet<number> {
  const cached = lastDirectionsBySource.get(source)
  if (cached !== undefined) return cached
  const found = new Set<number>()
  for (const directions of directionLists(source)) {
    const kept = directions.findLast(
      (statement) => !isPrintedAsComment(source, statement),
    )
    if (kept !== undefined && kept.direction === directions.at(-1)!.direction) {
      found.add(kept.range[0])
    }
  }
  lastDirectionsBySource.set(source, found)
  return found
}

/**
 * The direction statements of a class, an ER, or a requirement diagram, those
 * of the diagram and those of each subgraph of an ER diagram apart: mermaid.js
 * takes the last value of each.
 */
function directionLists(
  source: Source,
): readonly (readonly (
  ClassDirectionStatement | ErDirectionStatement | RequirementDirectionStatement
)[])[] {
  return findNodes(source.root.body, () => true).flatMap((node) => {
    if (
      node.type !== "ClassDiagram" &&
      node.type !== "ErDiagram" &&
      node.type !== "RequirementDiagram" &&
      node.type !== "ErSubgraphStatement"
    )
      return []
    const statements: readonly (
      ClassStatement | ErStatement | RequirementStatement
    )[] = node.body
    return [
      statements.filter(
        (statement) =>
          statement.type === "ClassDirectionStatement" ||
          statement.type === "ErDirectionStatement" ||
          statement.type === "RequirementDirectionStatement",
      ),
    ]
  })
}

/**
 * Whether the printer puts a direction statement on a line of its own where it
 * is a comment: its text before `direction` starts with `%%`, and its line is
 * not one that stays. In a class diagram no such line goes to a line of its own.
 */
function isPrintedAsComment(
  source: Source,
  statement:
    | ClassDirectionStatement
    | ErDirectionStatement
    | RequirementDirectionStatement,
): boolean {
  if (statement.type === "ClassDirectionStatement") return false
  const isLineKept =
    statement.type === "ErDirectionStatement"
      ? isErLineKept
      : isRequirementLineKept
  return (
    startsWithPercents(source, statement) &&
    !isLineKept(source, statement.range[0])
  )
}

/** The last direction statement of each list of a source, found once. */
const directionListEndsBySource = new WeakMap<Source, ReadonlySet<Node>>()

/**
 * Whether the statement is the last direction statement of its list, whose value
 * mermaid.js takes (see `directionLists`).
 */
function endsDirectionList(source: Source, statement: Node): boolean {
  let ends = directionListEndsBySource.get(source)
  if (ends === undefined) {
    ends = new Set(directionLists(source).flatMap((list) => list.slice(-1)))
    directionListEndsBySource.set(source, ends)
  }
  return ends.has(statement)
}

/**
 * Whether the statement is a direction statement whose line breaks stay, since
 * one line would let it take a later line (`takesLaterLine`), would split its
 * direction line (`splitsDirectionOnOneLine`), or would give the diagram
 * another direction (docs/class.md, Multi-line statements; docs/er.md
 * and docs/requirement.md, Direction). Only the last statement of a list gives
 * the direction. A statement that is printed as a comment takes nothing.
 */
export function keepsDirectionBreaks(
  source: Source,
  statement: ClassStatement | ErStatement | RequirementStatement,
): boolean {
  return (
    (statement.type === "ClassDirectionStatement" ||
      statement.type === "ErDirectionStatement" ||
      statement.type === "RequirementDirectionStatement") &&
    (takesLaterLine(source, statement) ||
      splitsDirectionOnOneLine(source, statement) ||
      (endsDirectionList(source, statement) &&
        directionOnOneLine(source, statement) !== undefined)) &&
    !isPrintedAsComment(source, statement)
  )
}

/**
 * The layout of a class, an ER, or a requirement statement as it is printed:
 * `layout`, with the line breaks that `keepsDirectionBreaks` keeps. The
 * functions that lay a statement out do not ask this, since the kept lines ask
 * them (`layoutDirectionStatement`), and which statements are printed as comments
 * depends on the kept lines.
 */
export function withDirectionBreaks(
  source: Source,
  statement: ClassStatement | ErStatement | RequirementStatement,
  layout: AtomLayout,
): AtomLayout {
  return keepsDirectionBreaks(source, statement)
    ? { ...layout, lineBreaks: "kept" }
    : layout
}

/**
 * Whether what stands between `direction` and the value, from `from` to `to`,
 * keeps the line from being read across it: a line break, a U+2028, or a U+2029
 * that stays. A flowchart and an agentflow diagram print a line break as
 * written. An ER and a requirement diagram print the statement that holds the
 * two on one line, save where the line break stays (`gapKeepsLineBreak`).
 * Without a line break, the gap answers for itself.
 */
function staysBeforeValue(
  source: Source,
  statement: Range,
  from: number,
  to: number,
  isGraph: boolean,
): boolean {
  if (holdsLineBreakReadAsOne(source, from, to)) {
    return isGraph || keepsLineBreakOf(source, statement, from, to)
  }
  // The value is a word. On a direction line of an ER and a requirement diagram,
  // a separator before it stays where a `direction` follows later on the line.
  // An agentflow diagram, whose direction line the other separator rules do not
  // read, can print one as a space.
  return (
    includesLineSeparator(textRead(source, from, to)) &&
    !(isGraph && printsSeparatorGapAsSpaces(source, from, to))
  )
}

/**
 * Whether a space in place of the U+2028 or U+2029 of the gap from `from` to
 * `to`, in a direction line, changes the direction that mermaid.js takes. Only
 * the statements whose value is taken count (`directionsTaken`,
 * `lastDirections`): a direction line elsewhere changes nothing. The lexer
 * tries the values in their order, so a direction line after the gap takes the
 * whole line where its value is tried before the printed one (the
 * specification of each diagram type, The direction line). It does not where a
 * line break, a U+2028, or a U+2029 stays between `direction` and the value,
 * which the line cannot be read across. A `TD` of a flowchart or an agentflow
 * diagram is printed `TB`, which no value is tried before, except where it
 * stays (docs/flowchart.md, Direction).
 */
function changesDirectionValue(
  source: Source,
  from: number,
  to: number,
): boolean {
  const statement = nodesAt(source, from).find(
    (node) =>
      node.type === "FlowchartDirectionStatement" ||
      node.type === "AgentflowDirectionStatement" ||
      node.type === "ErDirectionStatement" ||
      node.type === "RequirementDirectionStatement",
  )
  if (statement === undefined) return false
  const isGraph =
    statement.type === "FlowchartDirectionStatement" ||
    statement.type === "AgentflowDirectionStatement"
  const taken = isGraph ? directionsTaken(source) : lastDirections(source)
  if (!taken.has(statement.range[0])) return false
  const [keyword, value] = keywordAndValueOf(source, statement)
  if (
    from >= value.range[1] &&
    staysBeforeValue(
      source,
      statement.range,
      keyword.range[1],
      value.range[0],
      isGraph,
    )
  )
    return false
  const { values } = directionRuleOf(source)!
  const { direction } = statement
  const followsEarlierValue = startsDirectionSegment(
    source,
    to,
    lineEndOf(source, to),
    values.slice(0, values.indexOf(direction)),
  )
  if (direction !== "TD") return followsEarlierValue
  return (
    followsEarlierValue && directionsKeptAsTD(source).has(statement.range[0])
  )
}

/**
 * Whether a direction line keeps the gap from `from` to `to`, which a word
 * follows: the `direction` of one starts after the gap, so that a space there
 * would give the line the text before the gap too. A direction line that
 * starts before the gap reads a space as it reads the U+2028 or U+2029 there.
 * A statement that follows an `accDescr` block on its line moves away with the
 * direction lines that it holds, so for a gap of the block only the printed
 * line counts. In a state diagram, that is so for a block that holds a text; a
 * line that keeps a U+2028 or U+2029 is printed as written, so for any other
 * gap every direction line of the line counts.
 */
function holdsDirectionLineBeforeWord(
  source: Source,
  from: number,
  to: number,
): boolean {
  const type = source.root.body.type
  const rule = directionLineRules.get(type)
  const block =
    rule === undefined ? undefined : findHoldingStatement(source, from)
  if (
    rule === undefined ||
    !block?.type.endsWith("AccDescrBlockStatement") ||
    // The kept lines of a state diagram lay out its empty blocks, so those do
    // not ask for the kept lines.
    (block.type === "StateAccDescrBlockStatement" && block.value === null)
  ) {
    return printedDirectionStretchesOf(source, to).some(
      ([, direction]) => type === "StateDiagram" || direction >= to,
    )
  }
  return readSegments(source, ...findPrintedLine(source, block, to)).some(
    (segment) => segmentHoldsDirection(source, segment, rule),
  )
}

/**
 * `directionStretchesOf` for the line that a gap ending at `to` is printed on,
 * which can end before the source line does (`findPrintedHeaderEnd`).
 */
function printedDirectionStretchesOf(source: Source, to: number): Range[] {
  const headerEnd = findPrintedHeaderEnd(source, to)
  if (headerEnd === Infinity) return directionStretchesOf(source, to)
  // Only a class diagram has such a line, and it has a direction line.
  const rule = directionLineRules.get("ClassDiagram")!
  const line = lineStartOf(source, to)
  return findDirectionStretches(source, line, rule, headerEnd)
}

/**
 * Where the printed line of a gap that ends at `to` ends, where that gap is
 * in the line that opens a block of a class diagram: after its `{`, as the
 * statements of a namespace and the members of a class go to lines of their
 * own. Otherwise, and on a kept line, the end of the source line bounds what
 * is read, and this is `Infinity`.
 */
function findPrintedHeaderEnd(source: Source, to: number): number {
  if (source.root.body.type !== "ClassDiagram") return Infinity
  const opening = nodesAt(source, to)
    .flatMap((node) => {
      if (node.type === "ClassNamespaceStatement")
        return [findNamespaceOpening(source, node)]
      return node.type === "ClassDeclaration" && node.members !== null
        ? [findMemberBraces(source, node).opening]
        : []
    })
    .find((token) => to <= token.range[0])
  if (opening === undefined) return Infinity
  return staysOnOneLine(source, lineStartOf(source, to))
    ? Infinity
    : opening.range[1]
}

/**
 * The part of the line of `offset` that is printed on one line with the
 * statement `block`: from the statement, up to its end and the comments and
 * directives after it, as another statement on the line moves to a line of its
 * own. A kept line, whose statements stay together, counts whole, and so does
 * a line of a diagram type whose kept lines `findStayingLines` does not find.
 */
function findPrintedLine(source: Source, block: Node, offset: number): Range {
  const start = lineStartOf(source, offset)
  const end = lineEndOf(source, offset)
  // The kept lines of a state diagram are no part of its line rules. They lay
  // out its empty blocks, so those do not ask for them.
  const kept =
    block.type === "StateAccDescrBlockStatement" && block.value !== null
      ? findStateKeptLines(source)
      : findStayingLines(source)
  if (kept === null || kept.joined.has(start) || kept.verbatim.has(start))
    return [start, end]
  const next = findTokensBetween(source, block.range[1], end).find(
    (token) => token.type !== "Directive",
  )
  return [Math.max(start, block.range[0]), next?.range[0] ?? end]
}

const stayingLinesBySource = new WeakMap<Source, KeptLines | null>()

/**
 * Where the printed line of `offset` starts in a sequence diagram; in another
 * diagram, where the line of the source starts. Where the printer keeps the
 * statements of the source line together (see `staysOnOneLine`), only a closing
 * or a section keyword that leaves it starts another line (see
 * `findPrintedLineCuts`). Elsewhere each statement, section keyword, and `end`
 * starts one (see `statementStretchesOf`), whether or not a `;` stands before
 * it. The directives right before a statement are printed on its line, and
 * those right before a section keyword or an `end` on the line before. A `}` of
 * a data block that goes from its row to a line of its own starts one too (see
 * `findMovedClosing`).
 */
export function findPrintedStatementLineStart(
  source: Source,
  offset: number,
): number {
  const line = lineStartOf(source, offset)
  if (source.root.body.type !== "SequenceDiagram") return line
  const { blockIndentation } = source
  const first =
    (blockIndentation &&
      findMovedClosing(
        source,
        offset,
        {
          ...blockIndentation,
          kept: findSequenceKeptLines(source),
          diagramStatements: sequenceStatements,
        },
        (at) => layoutParticipantAt(source, at),
      )) ??
    line
  const starts = staysOnOneLine(source, line)
    ? findPrintedLineCuts(source)
    : statementStretchesOf(source, sequenceStatements).starts
  const start = starts[findFirstIndex(starts, (at) => at > offset) - 1]
  if (start === undefined || start <= first) return first
  const isClosing = findLineBreakCandidates(source)
    .get(line)
    ?.some((token) => token.range[0] === start)
  if (isClosing) return start
  const directives = findDirectiveRunStart(source, start)
  if (!staysOnOneLine(source, line)) {
    // The run starts with the whitespace before its first directive.
    let directive = directives
    while (directive < start && isWhitespace(source.text[directive]))
      directive++
    if (
      directive < start &&
      followsStructureOnItsLine(source, directive) &&
      takesDirectivesOnOwnLine(source, directive)
    )
      return start
  }
  return Math.max(first, directives)
}

/**
 * Whether a token other than a `;` or a directive stands before `offset` on
 * its line, such as the header or a statement.
 */
export function followsStructureOnItsLine(
  source: Source,
  offset: number,
): boolean {
  let previous = findTokenEndingBefore(source, offset)
  while (previous?.value === ";" || previous?.type === "Directive")
    previous = findTokenEndingBefore(source, previous.range[0])
  return (
    previous !== undefined && previous.range[1] > lineStartOf(source, offset)
  )
}

/**
 * Whether the diagram printer keeps the statements of the line that starts at
 * `line` together, so that the line is not split into printed lines of its
 * own (see `findStayingLines`).
 */
export function staysOnOneLine(source: Source, line: number): boolean {
  const kept = findStayingLines(source)
  return kept !== null && (kept.joined.has(line) || kept.verbatim.has(line))
}

/**
 * The kept lines of a diagram that reads a direction line in a description
 * block, as its printer passes them to `printBlock`. Null for a diagram type
 * that `separatorLineRulesOf` gives none, such as a state diagram, which prints
 * a line that keeps a U+2028 or U+2029 as written. Those of a C4 diagram are
 * the ones of the usual options, which indent the lines of a block. The lines
 * are found once for a source.
 */
function findStayingLines(source: Source): KeptLines | null {
  let kept = stayingLinesBySource.get(source)
  if (kept === undefined) {
    const found = separatorLineRulesOf(source).kept
    kept = found === undefined ? null : completeKeptLines(source, found)
    stayingLinesBySource.set(source, kept)
  }
  return kept
}

/**
 * Whether the form with the `:` of a description block that ends at `end`, with
 * the text `text`, makes a direction line: the text ends with `direction`, and
 * what follows the block starts with a direction value, which the direction line
 * reads across the line break that ends the text. A U+2028 or U+2029 in the text
 * stops the direction line before the `direction`. Between the block and the
 * value, a `;` is dropped or keeps the block as written, unless it is a
 * character of an id, its line is a kept line, or `staysPrinted` says that it
 * is printed, and a comment that is printed as `%%` alone stops the direction
 * line.
 */
export function joinsTextWithDirectionValue(
  source: Source,
  text: string,
  end: number,
  staysPrinted: (offset: number) => boolean,
): boolean {
  const rule = directionRuleOf(source)
  if (rule === undefined) return false
  const read = rule.ignoresCase ? toAsciiLowerCase(text) : text
  if (
    !read.endsWith("direction") ||
    read.includes("\u2028") ||
    read.includes("\u2029")
  )
    return false
  const kept = findStayingLines(source)
  let position = skipRemoved(source, end)
  while (position < source.text.length) {
    if (source.text[position] === ";") {
      const line = lineStartOf(source, position)
      if (
        findTokenStartingAt(source, position)?.type === "Identifier" ||
        kept?.joined.has(line) === true ||
        kept?.verbatim.has(line) === true ||
        staysPrinted(position)
      )
        break
    } else if (!isWhitespace(source.text[position])) break
    position = skipRemoved(source, position + 1)
  }
  return (
    findDirectionValueAt(source, position, rule) !== undefined &&
    !printsBarePercentsBetween(source, end, position)
  )
}

/**
 * The diagram types whose printers keep a line that reads as a direction line
 * at the first column, where the lexer reads `accDescr:` before it.
 */
const diagramTypesKeepingFirstColumn: ReadonlySet<string> = new Set([
  "AgentflowDiagram",
  "ErDiagram",
  "FlowchartDiagram",
  "RequirementDiagram",
])

/**
 * Whether the line of the description block at `start` is printed at the first
 * column, where the lexer tries the rules of `accDescr` before a direction
 * line: it is written there, and it is a kept line with an indentation of its
 * own, or the block is written with the `:` before the text is read
 * (`isRewritten`, see `rewriteDirectiveBlocks`), which makes its line one.
 */
export function printsBlockAtFirstColumn(
  source: Source,
  start: number,
  isRewritten: boolean,
): boolean {
  if (!diagramTypesKeepingFirstColumn.has(source.root.body.type)) return false
  const line = lineStartOf(source, start)
  return (
    textRead(source, line, start) === "" &&
    (isRewritten || findStayingLines(source)?.ownIndentation.has(line) === true)
  )
}

/**
 * The stretches of the line of `offset` (see `directionStretchesBySource`), none
 * where the diagram type has no direction line.
 */
export function directionStretchesOf(source: Source, offset: number): Range[] {
  const rule = directionLineRules.get(source.root.body.type)
  if (rule === undefined) return []
  const line = lineStartOf(source, offset)
  let found = directionStretchesBySource.get(source)
  if (found === undefined) {
    found = new Map()
    directionStretchesBySource.set(source, found)
  }
  let stretches = found.get(line)
  if (stretches === undefined) {
    stretches = findDirectionStretches(source, line, rule)
    found.set(line, stretches)
  }
  return stretches
}

/**
 * Whether `offset` lies after the `{` that opens the body of a class namespace
 * and before the end of that namespace. The lexer tries the direction line in
 * the statement context only, and not in such a body (diagrams/class.md, The
 * direction line).
 */
function startsInNamespaceBody(source: Source, offset: number): boolean {
  return (
    source.root.body.type === "ClassDiagram" &&
    nodesAt(source, offset).some(
      (node) =>
        node.type === "ClassNamespaceStatement" &&
        findNamespaceOpening(source, node).range[1] <= offset,
    )
  )
}

/**
 * What `directionStretchesOf` looks up, for the line at `line`, with only a
 * `direction` that starts before `end`.
 */
function findDirectionStretches(
  source: Source,
  line: number,
  rule: DirectionLineRule,
  end = Infinity,
): Range[] {
  const stretches: Range[] = []
  const segments = readSegments(source, line, lineEndOf(source, line))
  for (const { text, offsets } of segments) {
    if (startsInNamespaceBody(source, offsets[0])) continue
    const read = rule.ignoresCase ? toAsciiLowerCase(text) : text
    let from = read.lastIndexOf("direction")
    while (from !== -1) {
      const after = offsets[from + "direction".length - 1] + 1
      if (
        offsets[from] < end &&
        findDirectionValueEnd(source, after, rule) !== undefined
      ) {
        stretches.push([offsets[0], offsets[from]])
        break
      }
      from = from === 0 ? -1 : read.lastIndexOf("direction", from - 1)
    }
  }
  return stretches
}

/**
 * Where the direction value ends, when the text that follows `offset`, the end
 * of a `direction` that the lexer reads, starts with whitespace (line feeds
 * included, and the comment lines and directives that the lexer does not read
 * stand in it) and then one of the direction values of the rule, not necessarily
 * ending at a word boundary. `isDropped` tells the characters between them that
 * the printer drops.
 */
export function findDirectionValueEnd(
  source: Source,
  offset: number,
  rule: Pick<DirectionLineRule, "values" | "ignoresCase">,
  isDropped: (offset: number) => boolean = () => false,
): number | undefined {
  let position = skipRemoved(source, offset)
  let separated = false
  while (position < source.text.length) {
    if (isWhitespace(source.text[position])) separated = true
    else if (!isDropped(position)) break
    position = skipRemoved(source, position + 1)
  }
  return separated ? findDirectionValueAt(source, position, rule) : undefined
}

/**
 * Whether a `direction` that starts from `start` to `end` has after it what the
 * direction line of the diagram type reads as its value (see
 * `directionLineRules`).
 */
export function holdsDirectionLineText(
  source: Source,
  start: number,
  end: number,
): boolean {
  const rule = directionLineRules.get(source.root.body.type)
  if (rule === undefined) return false
  const keyword = "direction"
  const written = source.text.slice(start, end)
  for (
    let at = written.indexOf(keyword);
    at !== -1;
    at = written.indexOf(keyword, at + 1)
  ) {
    const after = start + at + keyword.length
    if (findDirectionValueEnd(source, after, rule) !== undefined) return true
  }
  return false
}

/**
 * Whether a direction value follows the `;` at `offset`, past whitespace, more
 * `;`, and what mermaid.js removes: with a line break in place of these `;`, a
 * `direction` before them is then read as a direction line.
 */
export function precedesDirectionValue(
  source: Source,
  offset: number,
  rule: Pick<DirectionLineRule, "values" | "ignoresCase">,
): boolean {
  let position = skipRemoved(source, offset + 1)
  while (
    position < source.text.length &&
    (isWhitespace(source.text[position]) || source.text[position] === ";")
  ) {
    position = skipRemoved(source, position + 1)
  }
  return findDirectionValueAt(source, position, rule) !== undefined
}

/** Where a direction value of the rule that starts at `position` ends. */
function findDirectionValueAt(
  source: Source,
  position: number,
  rule: Pick<DirectionLineRule, "values" | "ignoresCase">,
): number | undefined {
  const second = skipRemoved(source, position + 1)
  const value = textRead(
    source,
    position,
    Math.min(second + 1, source.text.length),
  )
  const holds = rule.values.some((candidate) =>
    rule.ignoresCase
      ? toAsciiLowerCase(value) === toAsciiLowerCase(candidate)
      : value === candidate,
  )
  return holds ? second + 1 : undefined
}

/** The block printer's rules that decide the line a separator belongs to. */
export interface SeparatorLineRules {
  readonly kept?: KeptLines
  readonly statements?: DiagramStatements
  readonly holdsStatements?: (node: Node) => boolean
  readonly keptClosingJoin?: string
}

/**
 * Whether the block printer puts the closing at `closingStart` on a line of
 * its own, with the kept lines of the diagram (see `splitsClosing`). Layout
 * asks before the block is printed.
 */
export function printsClosingOnOwnLine(
  source: Source,
  closingStart: number,
): boolean {
  const { kept, keptClosingJoin } = separatorLineRulesOf(source)
  return (
    kept !== undefined &&
    splitsClosing(
      source,
      completeKeptLines(source, kept),
      closingStart,
      keptClosingJoin,
    )
  )
}

/**
 * The lines kept by the diagram printer and the statements it separates
 * elsewhere. Layout asks before the block prints its gaps. The lines matter
 * where a `;` in a gap can be dropped on its own but kept with another `;`.
 */
function separatorLineRulesOf(source: Source): SeparatorLineRules {
  const diagram = source.root.body
  switch (diagram.type) {
    case "FlowchartDiagram":
      return { kept: findFlowchartKeptLines(source) }
    case "AgentflowDiagram":
      return {
        kept: findAgentflowKeptLines(source),
        statements: agentflowStatements(source),
      }
    case "SequenceDiagram":
      return {
        kept: findSequenceKeptLines(source),
        statements: sequenceStatements,
      }
    case "QuadrantDiagram":
    case "XychartDiagram":
      return {
        kept:
          diagram.type === "XychartDiagram"
            ? findXychartKeptLines(source)
            : findQuadrantKeptLines(source),
        statements: {
          listsOf(node) {
            if (node !== diagram) return []
            const statements =
              diagram.type === "XychartDiagram"
                ? xychartBlockStatements(diagram)
                : diagram.body
            return [{ head: diagram.range[0], statements }]
          },
          isDroppedAtTopLevel: () => false,
        },
      }
    case "ClassDiagram":
      return classStatementLines(source)
    case "BlockDiagram":
      return { kept: findBlockKeptLines(source) }
    case "ErDiagram":
      return erStatementLines(source)
    case "RequirementDiagram":
      return { kept: findRequirementKeptLines(source) }
    case "UsecaseDiagram":
      return { kept: findUsecaseKeptLines(source) }
    case "VennDiagram":
      return { kept: findVennKeptLines(source) }
    case "C4Diagram":
      // The layout asks without the options, so it reads the usual blocks,
      // which indent their lines.
      return c4StatementLines(source, true)
    // State reads the written line (see `printedLineOf`), and a treemap keeps
    // an ignored `;` after an earlier one (`staysForEarlierSemicolon`). The
    // other diagram types have no `style` or `classDef` statement, and each
    // `;` of their lines is read on its own.
    case "StateDiagram":
    case "TreemapDiagram":
    case "ErrorDiagram":
    case "GanttDiagram":
    case "JourneyDiagram":
    case "MindmapDiagram":
    case "TimelineDiagram":
    case "SankeyDiagram":
    case "KanbanDiagram":
    case "IshikawaDiagram":
    case "PieDiagram":
    case "GitgraphDiagram":
    case "InfoDiagram":
    case "PacketDiagram":
    case "ArchitectureDiagram":
    case "RadarDiagram":
    case "RailroadDiagram":
    case "WardleyDiagram":
    case "CynefinDiagram":
    case "EventmodelingDiagram":
    case "TreeviewDiagram":
      return {}
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown diagram ${JSON.stringify(diagram satisfies never)}`,
      )
  }
}

/** The part of a written line that the separator rule reads. */
interface PrintedLine {
  readonly first: number
  readonly end: number
  /**
   * How the line treats its `;` (see `withoutDroppedSemicolons`). A value
   * that continues on the next line holds its `;` at the line break, even
   * where `isDroppedSemicolon` would drop it in a gap.
   */
  readonly semicolons: "written" | "joined" | "separate"
}

/**
 * The line of `offset` between two starts of printed lines, limited to the
 * written line. After the last structural token the gap can leave a `;`, a
 * directive or a comment on the line. Read that gap even at the end of the
 * line: a separating `;` there is dropped by the gap, not by
 * `isDroppedSemicolon` (docs/sequence.md, Line separators).
 */
function statementLineOf(
  source: Source,
  offset: number,
  first: number,
  end: number,
  statements: DiagramStatements,
): PrintedLine {
  const { starts } = statementStretchesOf(source, statements)
  const after = findFirstIndex(starts, (start) => start > offset)
  const start = Math.max(first, starts[after - 1] ?? first)
  const next = starts[after] ?? source.text.length
  const last = findStructuralTokenEndingBefore(source, next)
  if (last === undefined || last.range[1] <= start)
    return { first: start, end: Math.min(next, end), semicolons: "separate" }
  const stop = last.range[1]
  if (stop >= end)
    return {
      first: start,
      end,
      semicolons: stop > end ? "written" : "separate",
    }
  const run = readPrintedRunAfter(source, stop, statements)
  return {
    first: start,
    end: Math.min(end, run?.range[1] ?? stop),
    semicolons: "separate",
  }
}

/** The closings split off joined lines, found once per source. */
const joinedLineClosingsBySource = new WeakMap<Source, readonly number[]>()

/**
 * The closings that the block printer splits off a joined line, the head of
 * each list after the first, which closes the list before it, included. A
 * gap in a body is printed before its block, so they are found here, with
 * the test of the block printer (`splitsClosing`). The blocks of members and
 * of attributes, which have no `body`, are printed without
 * `keptClosingJoin`.
 */
function joinedLineClosings(
  source: Source,
  kept: KeptLines,
  { statements, holdsStatements, keptClosingJoin }: SeparatorLineRules,
  closings: WeakMap<Source, readonly number[]>,
): readonly number[] {
  const cached = closings.get(source)
  if (cached !== undefined) return cached
  const lines = completeKeptLines(source, kept)
  const starts: number[] = []

  /** Add a closing only where it starts a printed line. */
  function add(start: number, join?: string): void {
    if (
      lines.joined.has(lineStartOf(source, start)) &&
      splitsClosing(source, lines, start, join)
    )
      starts.push(start)
  }

  for (const node of nodesOf(source)) {
    if (node === source.root.body || node === source.root) continue
    const hasBody = "body" in node && Array.isArray(node.body)
    if (statements !== undefined) {
      const lists = statements.listsOf(node)
      if (lists.length === 0) continue
      for (const list of lists.slice(1)) add(list.head)
    } else if (!(holdsStatements?.(node) ?? hasBody)) continue
    const closing = findTokenEndingBefore(source, node.range[1])
    if (closing !== undefined)
      add(closing.range[0], hasBody ? keptClosingJoin : undefined)
  }
  starts.sort((a, b) => a - b)
  closings.set(source, starts)
  return starts
}

/**
 * The line of `offset` for descriptions and the separator rule. A closing
 * that the block printer moves ends the preceding line and starts the next.
 * Without the statements of the diagram, a graph also reads the `;` that is a
 * statement of the enclosing block (docs/flowchart.md, Semicolons, and
 * docs/agentflow.md, Kept lines). With them, as for the separators of an
 * agentflow diagram, a line that is not joined is read by its statements.
 */
export function printedLineOf(
  source: Source,
  offset: number,
  rules: SeparatorLineRules,
  closings: WeakMap<Source, readonly number[]> = joinedLineClosingsBySource,
): PrintedLine {
  const { kept, statements } = rules
  const first = lineStartOf(source, offset)
  const end = lineEndOf(source, offset)
  if (source.root.body.type === "RailroadDiagram") {
    const cuts = findPrintedLineCuts(source)
    const next = findFirstIndex(cuts, (cut) => cut > offset)
    return {
      first: Math.max(first, cuts[next - 1] ?? first),
      end: Math.min(end, cuts[next] ?? end),
      semicolons: "written",
    }
  }
  let splitClosings = statements === undefined ? kept?.splitClosings : undefined
  let semicolons: PrintedLine["semicolons"] = "written"
  if (splitClosings === undefined) {
    if (source.root.body.type === "StateDiagram" || kept?.verbatim.has(first))
      return { first, end, semicolons: "written" }
    if (!kept?.joined.has(first))
      return statements === undefined
        ? { first, end, semicolons: "separate" }
        : statementLineOf(source, offset, first, end, statements)
    splitClosings = joinedLineClosings(source, kept, rules, closings)
    semicolons = "joined"
  }
  const next = findFirstIndex(splitClosings, (start) => start > offset)
  return {
    first: Math.max(first, splitClosings[next - 1] ?? first),
    end: Math.min(end, splitClosings[next] ?? end),
    semicolons,
  }
}

/** The rules of each diagram, found once. */
const separatorLineRulesBySource = new WeakMap<Source, SeparatorLineRules>()

/** The decision for each printed range by the rules, found once. */
const lineRuleDecisions = new WeakMap<
  SeparatorLineRules,
  Map<string, boolean>
>()
/** The ranges of the description blocks of each flowchart, in source order. */
const descriptionBlocksBySource = new WeakMap<Source, readonly Range[]>()

/** Whether `offset` stands inside a description block of a flowchart. */
function isInsideDescriptionBlock(source: Source, offset: number): boolean {
  let blocks = descriptionBlocksBySource.get(source)
  if (blocks === undefined) {
    blocks = findNodes(
      source.root,
      (node) => node.type === "FlowchartAccDescrBlockStatement",
    ).map((node) => node.range)
    descriptionBlocksBySource.set(source, blocks)
  }
  // Description blocks do not nest.
  const next = findFirstIndex(blocks, ([start]) => start >= offset)
  return next > 0 && offset < blocks[next - 1][1]
}

/** The line rules of the separators of `source`. */
function cachedSeparatorLineRules(source: Source): SeparatorLineRules {
  let rules = separatorLineRulesBySource.get(source)
  if (rules === undefined) {
    rules = separatorLineRulesOf(source)
    separatorLineRulesBySource.set(source, rules)
  }
  return rules
}

/**
 * Whether a space in place of some of the U+2028 and U+2029 of the printed line
 * of `offset` can change which `;` the line rule ignores, wherever those
 * characters stand on the line. A graph diagram can print a `:` and a `#` with
 * less whitespace between them, so there any of them counts (docs/flowchart.md,
 * Semicolons).
 */
export function spacesCanChangeLineRule(
  source: Source,
  offset: number,
): boolean {
  const rules = cachedSeparatorLineRules(source)
  const decisions = decisionsOf(rules)
  const line = printedLineOf(source, offset, rules)
  const key = `spaces:${line.first}:${line.end}`
  let canChange = decisions.get(key)
  if (canChange === undefined) {
    const { type } = source.root.body
    const canTake: (text: string, word: string) => boolean =
      type === "FlowchartDiagram" || type === "AgentflowDiagram"
        ? canTakeSemicolonByWord
        : (text, word) => findSemicolonIgnoredByWord(text, word) !== -1
    // The line rule splits the line at each U+2028 and U+2029, also inside a
    // comment, and at each line break. Only the segments beside a U+2028 or a
    // U+2029 between tokens can join.
    const runs: string[][] = [[]]
    for (const segment of withoutDroppedSemicolons(source, line, true)) {
      runs[runs.length - 1].push(segment.text)
      if (
        segment.separator === undefined ||
        !standsBetweenTokens(source, segment.separator)
      )
        runs.push([])
    }
    canChange = runs.some((texts) => joiningChangesLineRule(texts, canTake))
    decisions.set(key, canChange)
  }
  return canChange
}

/**
 * Whether the U+2028 or U+2029 at `offset` stands between tokens. The line rule
 * question takes only such a character as one that a space can replace, and
 * counts one inside a token or a comment as staying.
 */
function standsBetweenTokens(source: Source, offset: number): boolean {
  const { tokens } = source.root
  const token = tokens[findFirstIndex(tokens, (at) => at.range[1] > offset)]
  return (
    (token === undefined || token.range[0] > offset) &&
    findTriviaAt(source, offset) === undefined
  )
}

/**
 * Whether joining some neighbors of the segments can change which `;` the line
 * rule ignores. The words of the rule are tried one after the other, each on
 * what the one before leaves. For a word, the joined segments differ where the
 * ones before the segment with the last `;` can match the rule together, or
 * where all up to that segment can and it does not on its own. `canTake` tells
 * whether the rule can take a `;` of joined segments.
 */
function joiningChangesLineRule(
  segments: readonly string[],
  canTake: (text: string, word: string) => boolean,
): boolean {
  let texts = segments
  for (const word of ["style", "classDef"]) {
    const last = texts.findLastIndex((text) => text.includes(";"))
    if (last === -1) return false
    if (
      canTake(texts.slice(0, last).join(" "), word) ||
      (canTake(texts.slice(0, last + 1).join(" "), word) &&
        findSemicolonIgnoredByWord(texts[last], word) === -1)
    )
      return true
    texts = texts.map((text) => {
      const semicolon = findSemicolonIgnoredByWord(text, word)
      return semicolon === -1
        ? text
        : text.slice(0, semicolon) + text.slice(semicolon + 1)
    })
  }
  return false
}

/**
 * Whether the text holds `word`, later a `:`, later a `#`, and later a `;`,
 * whatever whitespace stands between them.
 */
function canTakeSemicolonByWord(text: string, word: string): boolean {
  const first = text.indexOf(word)
  if (first === -1) return false
  const colon = text.indexOf(":", first + word.length)
  return colon !== -1 && colon < text.lastIndexOf("#", text.lastIndexOf(";"))
}

/**
 * Whether a gap keeps U+2028 and U+2029 for the line rule (common.md,
 * `style` and `classDef` lines). In flowchart, swimlane, and agentflow
 * diagrams, on lines kept together, look for the parts of the rule in order,
 * since printing spaces around an arrow can change whether the colon reaches
 * the hash (docs/flowchart.md, Semicolons). Read only as far as the next split
 * closing (see `printedLineOf`).
 * Flowchart and swimlane diagrams do no more outside a description block,
 * since only lines kept together can keep a `;` across statements. Agentflow
 * and the other diagrams, and a gap inside a description block of a flowchart,
 * whose text is not split at a `;`, also keep the gap if reading the parts it
 * separates as one line changes what the rule does (see
 * `joiningChangesLineRuleReading`; docs/sequence.md, Line separators).
 */
export function separatorsDecideLineRule(
  source: Source,
  offset: number,
): boolean {
  const rules = cachedSeparatorLineRules(source)
  return readsSegmentsForLineRule(source, offset, rules)
}

/** The decisions made so far by the lines and statements of `rules`. */
function decisionsOf(rules: SeparatorLineRules): Map<string, boolean> {
  let decisions = lineRuleDecisions.get(rules)
  if (decisions === undefined) {
    decisions = new Map()
    lineRuleDecisions.set(rules, decisions)
  }
  return decisions
}

/**
 * Whether the line rule has the segments read differently once they are joined
 * into one line, with a space or with nothing: it ignores other `;` than in the
 * segments on their own, or the line without the ignored `;` holds a direction,
 * which takes the line from its start.
 */
function joiningChangesLineRuleReading(
  source: Source,
  segments: readonly ReadableSegment[],
): boolean {
  const alone = ignoredSemicolonsIn(segments)
  const rule = directionLineRules.get(source.root.body.type)
  return (["", " "] as const).some((joint) => {
    const joined = joinSegments(segments, joint)
    const ignored = ignoredSemicolonsIn([joined])
    if (
      ignored.length !== alone.length ||
      ignored.some((offset, index) => offset !== alone[index])
    )
      return true
    if (rule === undefined || ignored.length === 0) return false
    return holdsDirectionIn(withoutOffsets(joined, new Set(ignored)).text, rule)
  })
}

/**
 * Whether `text` holds what the direction line of `rule` reads: `direction`,
 * whitespace, and a value.
 */
function holdsDirectionIn(
  text: string,
  rule: Pick<DirectionLineRule, "values" | "ignoresCase">,
): boolean {
  const read = rule.ignoresCase ? toAsciiLowerCase(text) : text
  const values = rule.ignoresCase
    ? rule.values.map(toAsciiLowerCase)
    : rule.values
  const keyword = "direction"
  for (
    let at = read.indexOf(keyword);
    at !== -1;
    at = read.indexOf(keyword, at + 1)
  ) {
    const after = at + keyword.length
    let next = after
    while (next < read.length && isWhitespace(read[next])) next++
    if (next > after && values.some((value) => read.startsWith(value, next)))
      return true
  }
  return false
}

/** `separatorsDecideLineRule` with the lines and statements of `rules`. */
function readsSegmentsForLineRule(
  source: Source,
  offset: number,
  rules: SeparatorLineRules,
  closings?: WeakMap<Source, readonly number[]>,
): boolean {
  const decisions = decisionsOf(rules)
  const { kept, statements } = rules
  const line = printedLineOf(source, offset, rules, closings)
  const isGraph = statements === undefined && kept?.splitClosings !== undefined
  const readsLineWhole = !isGraph || isInsideDescriptionBlock(source, offset)
  // After the last `;` of a line, a separator printed as a space leaves the
  // `;` that the rule ignores the last one. Not after the `;` before the title
  // of a heading, which is dropped only where no separator follows it (see
  // `isBeforeHeadingSuffix`).
  const readsStretch =
    source.text.slice(offset, line.end).includes(";") ||
    followsHeadingSemicolon(source, line.first, offset)
  const key = `${line.first}:${line.end}:${readsLineWhole}:${readsStretch}`
  let decides = decisions.get(key)
  if (decides === undefined) {
    const segments = withoutDroppedSemicolons(source, line)
    const text = segments.map((segment) => segment.text).join(" ")
    // The printed line can start at a closing inside a written line that is
    // kept.
    const written = lineStartOf(source, line.first)
    decides =
      segments.length > 1 &&
      ((readsStretch &&
        (isGraph || source.root.body.type === "AgentflowDiagram") &&
        (kept?.joined.has(written) || kept?.verbatim.has(written)) &&
        styleRuleStretch(text, text.lastIndexOf(";")) !== undefined) ||
        (readsLineWhole && joiningChangesLineRuleReading(source, segments)))
    decisions.set(key, decides)
  }
  return decides
}

/**
 * Whether the printer prints the gap from `from` to `to`, which holds a U+2028
 * or U+2029, as the gap of spaces is: `isSeparatorGapReadAsSpaces`, outside a
 * stretch of the line rule, on a line where reading the separators as spaces
 * changes nothing that a rule of the whole line reads.
 *
 * - No direction line may start after the gap: the rule reads the characters
 *   before `direction` only up to the last U+2028 or U+2029, and the characters
 *   after its value up to the end of the line, whatever they are (the
 *   specification of each diagram type, The direction line). Before a mark, only
 *   a `direction` that follows with no other separator between counts
 *   (`holdsDirectionLine`), before a word a direction line that
 *   `holdsDirectionLineBeforeWord` finds. A
 *   gap of an `accDescr` block also stays where a direction line follows it
 *   with no other separator between (`joinsDescriptionIntoDirectionLine`), and
 *   so does a gap of a direction line where a direction line after it would
 *   change the direction that is taken (`changesDirectionValue`).
 * - The line rule must not read the line segment by segment
 *   (`separatorsDecideLineRule`).
 * - No `~` word of an ER diagram may run over the gap
 *   (`separatorEndsTildeWord`).
 */
export function printsSeparatorGapAsSpaces(
  source: Source,
  from: number,
  to: number,
  printedFirst: string = source.text.charAt(to),
): boolean {
  return (
    printsSeparatorGapOnLine(
      source,
      from,
      to,
      printedFirst,
      separatorsDecideLineRule,
    ) && !changesDirectionValue(source, from, to)
  )
}

/**
 * `printsSeparatorGapAsSpaces` without the direction that is taken, where
 * `decidesLineRule` answers for the line rule, and `kept`, if given, holds the
 * completed kept lines of the diagram.
 */
function printsSeparatorGapOnLine(
  source: Source,
  from: number,
  to: number,
  printedFirst: string,
  decidesLineRule: (source: Source, offset: number) => boolean,
  kept?: KeptLines,
): boolean {
  return (
    isSeparatorGapReadAsSpaces(source, from, to, printedFirst) &&
    !isInsideStyleRuleStretch(source, from, to) &&
    !decidesLineRule(source, to) &&
    !separatorEndsTildeWord(source, from, to, kept) &&
    !joinsDescriptionIntoDirectionLine(source, from, to) &&
    (!(startsMark(printedFirst)
      ? holdsDirectionLine(source, to)
      : holdsDirectionLineBeforeWord(source, from, to)) ||
      keepsDirectionReading(source, from, to))
  )
}
