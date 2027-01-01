import type { Node, Range } from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { util } from "prettier"
import { builders } from "prettier/doc"
import { findLastKeptLineBreak, type AtomLayout } from "./atoms.ts"
import { findNodes, minOf } from "./collections.ts"
import type { ItemRun } from "./gap.ts"
import { readGap, readRunOnItsLine } from "./gap.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  lineEndOf,
  lineStartOf,
  readsCommentAsEntityFrom,
} from "./kept-lines.ts"
import { keptAsWritten } from "./layout.ts"
import { printAsWritten, printAtWrittenColumns } from "./lines.ts"
import { isNameLikeDataBlock } from "./sequence-name-blocks.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveEndingAt,
  findDirectiveRangeAt,
  findDirectiveRangeStartingAt,
  findDirectiveRangesBetween,
  findFirstIndex,
  findTokenEndingBefore,
  findTriviaBetween,
  isSpaceOrTab,
  isWhitespace,
  textRead,
} from "./source.ts"

const { conditionalGroup, literalline, literallineWithoutBreakParent } =
  builders

/**
 * The data blocks that print moved: a `@{` or `{` that a line break follows,
 * and the lines up to its `}`. The diagram types that write one (flowchart,
 * agentflow, kanban, sequence, and the JSON tables of a use case diagram) read
 * its lines as YAML or JSON (docs/flowchart.md, Data blocks).
 */
const movableTypes: ReadonlySet<string> = new Set([
  "FlowchartDataBlock",
  "AgentflowDataBlock",
  "KanbanDataBlock",
  "SequenceDataBlock",
  "UsecaseJsonDataBlock",
])

/**
 * The blocks of one line that print on several lines when the line is too long:
 * the diagram types that read the text of a block as YAML and accept the lines
 * of a block mapping in place of a flow mapping. A sequence diagram rejects the
 * lines, and a JSON table is JSON.
 */
const splitTypes: ReadonlySet<string> = new Set([
  "FlowchartDataBlock",
  "AgentflowDataBlock",
  "KanbanDataBlock",
])

/** The movable data blocks of each source, in source order, found once. */
const blocksBySource = new WeakMap<Source, readonly Node[]>()

/**
 * The movable data blocks of the source, of one line and of several: a
 * statement that holds a block of one line next to one of several moves
 * neither.
 */
function dataBlocksOf(source: Source): readonly Node[] {
  const cached = blocksBySource.get(source)
  if (cached !== undefined) return cached
  const blocks = findNodes(source.root.body, (node) =>
    movableTypes.has(node.type),
  )
  blocksBySource.set(source, blocks)
  return blocks
}

/**
 * A list of statements that a node holds, and where its head starts: the
 * header of the diagram or of a container, or the keyword of a section.
 */
export interface StatementList {
  readonly head: number
  readonly statements: readonly Node[]
}

/**
 * The lists of statements that a node holds: the body of a diagram or of a
 * subgraph, one for each section of an `alt`, and none for a statement that
 * holds no statements.
 */
export type StatementListsOf = (node: Node) => readonly StatementList[]

/**
 * The statements of a diagram type and how the block printer separates them
 * (see `standsAtDepthOfItsLine` and `readPrintedRunAfter`).
 */
export interface DiagramStatements {
  /** The lists of statements that each node holds. */
  readonly listsOf: StatementListsOf
  /**
   * Whether the printer drops a statement of the list that the diagram holds,
   * as `BlockRules.isDroppedAtTopLevel` says: nothing is printed for it.
   */
  readonly isDroppedAtTopLevel: (statement: Node) => boolean
  /** `BlockRules.dropsInBlocks` of the diagram. */
  readonly dropsInBlocks?: boolean
  /** Whether a comment alone lets the printer drop a preceding separator. */
  readonly dropsSeparatorsBeforeComments?: boolean
}

/** A stretch of the source text: from `start` up to, not including, `end`. */
interface Stretch {
  readonly start: number
  readonly end: number
}

/**
 * What the depth of a statement is counted from, and where the whitespace at
 * the start of a line can be written for.
 */
interface StatementStretches {
  /**
   * The text that each list of statements covers, from the start of its first
   * statement to the end of its last. A statement is in it, and so is anything
   * between two statements of the list. The header of a container, the keyword
   * of a section, and the `end` are not: they are at the depth of the
   * container.
   */
  readonly lists: readonly Stretch[]
  /**
   * The offsets, in order, where the things start that the whitespace at the
   * start of a line is written for: a statement, the head of a list, and the
   * `end` of a container. A statement that the printer drops is not one:
   * nothing is printed for it, at any depth. The printer puts each of them at
   * the start of a line.
   */
  readonly starts: readonly number[]
}

/** The stretches of the statements of each source, found once. */
const stretchesBySource = new WeakMap<Source, StatementStretches>()

/**
 * The stretches of the lists of statements that the nodes of the source hold,
 * and the offsets where things start (see {@link StatementStretches}). One
 * diagram type has one `DiagramStatements`.
 */
export function statementStretchesOf(
  source: Source,
  diagramStatements: DiagramStatements,
): StatementStretches {
  const cached = stretchesBySource.get(source)
  if (cached !== undefined) return cached
  const holders = findNodes(
    source.root.body,
    (node) => diagramStatements.listsOf(node).length > 0,
  )
  const lists = holders.flatMap(diagramStatements.listsOf)
  const starts = new Set<number>()
  for (const holder of holders) {
    for (const list of diagramStatements.listsOf(holder)) {
      starts.add(list.head)
      for (const statement of list.statements) {
        if (
          (holder !== source.root.body &&
            diagramStatements.dropsInBlocks !== true) ||
          !diagramStatements.isDroppedAtTopLevel(statement)
        )
          starts.add(statement.range[0])
      }
    }
  }
  // The diagram itself has no `end`.
  for (const holder of holders) {
    const end = findTokenEndingBefore(source, holder.range[1])
    if (holder !== source.root.body && end !== undefined) {
      starts.add(end.range[0])
    }
  }
  const stretches = {
    lists: lists.flatMap(({ statements }) => {
      const first = statements.at(0)
      const last = statements.at(-1)
      return first === undefined || last === undefined
        ? []
        : [{ start: first.range[0], end: last.range[1] }]
    }),
    starts: [...starts].sort((left, right) => left - right),
  }
  stretchesBySource.set(source, stretches)
  return stretches
}

/**
 * The first offset from `start` up to, not including, `end` where a thing
 * starts that the printer puts at the start of a line (see
 * `StatementStretches.starts`); undefined where none starts there.
 */
export function findLineStartBetween(
  source: Source,
  diagramStatements: DiagramStatements,
  start: number,
  end: number,
): number | undefined {
  const { starts } = statementStretchesOf(source, diagramStatements)
  const found = starts.at(findFirstIndex(starts, (offset) => offset >= start))
  return found !== undefined && found < end ? found : undefined
}

/**
 * The items printed after `offset` on the same line, or null if none stay.
 * Before another statement, a section or an `end`, only the trailing part
 * of the gap stays. Reading the whole line there would take a `;` that is
 * an empty statement for a separator (docs/agentflow.md, Semicolons).
 */
export function readPrintedRunAfter(
  source: Source,
  offset: number,
  statements: DiagramStatements,
): ItemRun | null {
  const next = findLineStartBetween(
    source,
    statements,
    offset,
    lineEndOf(source, offset),
  )
  const options = {
    dropsSeparatorsBeforeComments: statements.dropsSeparatorsBeforeComments,
  }
  return next === undefined
    ? (readRunOnItsLine(source, offset, options) ?? null)
    : readGap(source, offset, next, false, options).trailing
}

/**
 * Whether the whitespace at the start of the line of the statement in `range`
 * was written for the depth of the statement. It is the indentation of the
 * first thing on the line, after the directives that start on it, so it fits the
 * statement only if the statement is at the depth of that thing. Only these
 * things have a depth that the whitespace is written for: a statement that
 * starts on the line, the header of a container, a section keyword, an `end`,
 * and the `}` that closes a data block of a statement from an earlier line.
 * The printer prints a header, a section keyword, and an `end` at the depth of
 * their container, and the `}` of a data block at the column of its statement,
 * where it moves the block; an author puts it there in a statement that stays
 * as written. Anything else that a line can start with, the rest of a
 * statement from an earlier line, of a directive, or of a comment, or a kind
 * that is not listed, is a thing the whitespace was not written for, and the
 * statement is moved. So is a `;` of its own that the printer drops: nothing is
 * printed for it, so the whitespace before it is written for no depth. The line
 * is the physical line, since a directive that runs over lines holds the rest
 * of it. The statement is deeper than the first thing in
 * `subgraph s; A@{`, where the header comes first, and shallower in
 * `B; end; A@{`, where the statement `B` inside the container comes first; the
 * printer then puts the statement on a line of its own at its own depth. The
 * statement is at the depth of the line in `C; A@{` and in `end; A@{`, where
 * the printer prints the `end` at the depth of its container and the statement
 * after the container is at that depth too.
 */
function standsAtDepthOfItsLine(
  source: Source,
  range: Range,
  diagramStatements: DiagramStatements,
): boolean {
  const lineStart = source.text.lastIndexOf("\n", range[0] - 1) + 1
  let first = lineStart
  for (;;) {
    while (first < range[0] && isSpaceOrTab(source.text[first])) first++
    const directive = findTriviaBetween(source, first, first + 1).find(
      (item) => item.type === "Directive",
    )
    if (directive === undefined || directive.range[1] > range[0]) break
    first = directive.range[1]
  }
  if (first === range[0]) return true
  const { lists } = statementStretchesOf(source, diagramStatements)
  const closed = closedBlockStartingBefore(source, first, lineStart)
  if (
    closed === undefined &&
    findLineStartBetween(source, diagramStatements, first, first + 1) ===
      undefined
  )
    return false
  return depthAt(lists, closed ?? first) === depthAt(lists, range[0])
}

/** The number of lists of statements whose text holds `offset`. */
function depthAt(lists: readonly Stretch[], offset: number): number {
  return lists.filter((list) => list.start <= offset && offset < list.end)
    .length
}

/**
 * The start of the data block that the `}` at `offset` closes, if that block
 * starts before `lineStart`. The printer puts the `}` of a block that it moves
 * at the column of the statement that holds it, and an author writes it there
 * too, so the whitespace before it, where it starts a line, is taken as written
 * for the depth of that statement.
 */
function closedBlockStartingBefore(
  source: Source,
  offset: number,
  lineStart: number,
): number | undefined {
  if (source.text[offset] !== "}") return undefined
  return dataBlocksOf(source).find(
    (block) => block.range[1] === offset + 1 && block.range[0] < lineStart,
  )?.range[0]
}

/** Where the statement that holds the block stands, and what is read. */
export interface DataBlockPlacement {
  /** The kept lines of the diagram: a block on one of them stays as written. */
  readonly kept: KeptLines
  /** The indentation of the line that the statement starts on, as printed. */
  readonly statement: string
  /** The width of one level of indentation (see `movesLines`). */
  readonly tabWidth: number
  /**
   * Whether the printer indents with tabs (`useTabs`; see `splitsBlocks` and
   * `printStatementAsWritten`).
   */
  readonly useTabs: boolean | undefined
  /**
   * Whether the printer decides the indentation of the statement and never
   * prints it as written (see `printStatementAsWritten`): mermaid.js reads the
   * indentation of a line of a kanban board, and the closing `end` of an
   * agentflow container that the header opens stands at the same indentation.
   */
  readonly decidesIndentation?: boolean
  /**
   * The statements of the diagram type: the lists of statements that a node of
   * the tree holds, for a subgraph or a section of an `alt`, and those that the
   * printer drops at the top level (see `standsAtDepthOfItsLine`).
   */
  readonly diagramStatements: DiagramStatements
  /**
   * Whether the layout holds the statement as one atom that is printed as
   * written, as a kanban node is, so the blocks lie inside it and not in atoms
   * of their own.
   */
  readonly wholeLine?: boolean
}

/**
 * The layout with the data blocks of the statement in `range` formatted: a
 * block of one line printed with one space inside each end (see
 * `padDataBlock`), and, where the lines can move (see `movesLines`), a block of
 * several lines that touches no other printed one level inside the statement,
 * with its closing `}` on a line of its own at the column of the statement, in
 * spaces (see `moveDataBlock`; which blocks move is decided by
 * `planDataBlockMove`). The `{` of a JSON table of a use case diagram is
 * printed right after its `@` and the directives between them (see
 * `findJsonTableHead`). Where the printer indents with tabs, a statement that
 * holds a block of several lines is printed as written (see
 * `printStatementAsWritten`).
 */
export function formatDataBlocks(
  source: Source,
  layout: AtomLayout,
  range: Range,
  placement: DataBlockPlacement,
): AtomLayout {
  const all = dataBlocksOf(source)
  // The blocks do not overlap, so those inside the range follow one another.
  const first = findFirstIndex(all, (block) => block.range[0] >= range[0])
  const afterLast = findFirstIndex(all, (block) => block.range[1] > range[1])
  const asWritten = printStatementAsWritten(source, layout, range, placement)
  if (asWritten !== undefined) return asWritten
  // The printed forms of the blocks of each unit, in source order: a kanban
  // node holds several blocks, which touch.
  const printed = new Map<
    number,
    { readonly range: Range; readonly doc: Doc }[]
  >()
  // The line of the `}` alone on its line of the last block that moved, or the
  // first line of the statement.
  let closed = {
    end: range[0],
    column: util.getAlignmentSize(placement.statement, placement.tabWidth),
  }
  for (let index = first; index < afterLast; index++) {
    const block = all[index]
    const head = findJsonTableHead(source, block, placement.kept)
    const padded = isOneLine(source.text.slice(...block.range))
      ? padDataBlock(source, all, index, placement.kept, head)
      : undefined
    const plan = planDataBlockMove(
      source,
      layout,
      all,
      index,
      placement,
      head,
      closed.end,
    )
    const column =
      plan === undefined
        ? undefined
        : columnOfOpeningLine(source, layout, block, placement, closed)
    const moved =
      plan === undefined || column === undefined
        ? undefined
        : moveDataBlock(plan, column, placement.tabWidth)
    const doc =
      (padded === undefined
        ? moved?.doc
        : (splitDataBlock(
            source,
            layout,
            block,
            range,
            placement,
            padded,
            afterLast - first === 1,
          ) ?? padded)) ??
      (head === null || head.brace === block.range[0] + 1
        ? undefined
        : [
            ...printOpener(source, head),
            printAsWritten(source, head.brace + 1, block.range[1]),
          ])
    if (doc === undefined) continue
    const at = findUnitOfBlock(layout.atoms, block, placement.wholeLine)
    if (at === undefined) continue
    const blocks = printed.get(at)
    if (blocks === undefined) printed.set(at, [{ range: block.range, doc }])
    else blocks.push({ range: block.range, doc })
    if (column !== undefined && moved?.closesAlone === true)
      closed = { end: block.range[1], column }
  }
  if (printed.size === 0) return layout
  const atoms = [...layout.atoms]
  for (const [at, blocks] of printed) {
    const atom = atoms[at]
    const parts: Doc[] = []
    let copied = atom.start
    for (const {
      range: [start, end],
      doc,
    } of blocks) {
      parts.push(printAsWritten(source, copied, start), doc)
      copied = end
    }
    parts.push(printAsWritten(source, copied, atom.end))
    atoms[at] = { ...atom, doc: parts }
  }
  return { ...layout, atoms }
}

/**
 * The column of the printed line that the `{` of a block stands on, where it is
 * known (see `knowsColumnOfOpeningLine`): that of the line of the last `}` that
 * moved (`closed`) where no line break follows it, or one level inside the
 * statement on a later line of the statement.
 */
function columnOfOpeningLine(
  source: Source,
  layout: AtomLayout,
  block: Node,
  placement: DataBlockPlacement,
  closed: { readonly end: number; readonly column: number },
): number {
  if (findLastKeptLineBreak(source, layout, closed.end, block.range[0]) === -1)
    return closed.column
  return (
    util.getAlignmentSize(placement.statement, placement.tabWidth) +
    placement.tabWidth
  )
}

/**
 * Whether the column of the printed line that the `{` of a block stands on is
 * known: no line break stands after `from`, where the statement starts or the
 * last `}` that moved ends, or the last one before the `{` stands in the
 * whitespace between two units of the statement. A line break in a unit, as in
 * a label or in a statement that the layout keeps as one unit, or in a
 * directive starts a line whose column is as written.
 */
function knowsColumnOfOpeningLine(
  source: Source,
  layout: AtomLayout,
  block: Node,
  from: number,
): boolean {
  const lineFeed = findLastKeptLineBreak(source, layout, from, block.range[0])
  if (lineFeed === -1) return true
  const atom =
    layout.atoms[
      findFirstIndex(layout.atoms, (candidate) => candidate.end > lineFeed)
    ]
  return (
    (atom === undefined || atom.start > lineFeed) &&
    findDirectiveRangeAt(source, lineFeed) === undefined
  )
}

/**
 * The index of the unit that a block is printed in, or undefined where none
 * can print it moved: the unit is already given a printed form or written
 * indentation, or does not end with the block in a diagram type that prints
 * only the end of a unit.
 */
function findUnitOfBlock(
  atoms: AtomLayout["atoms"],
  block: Node,
  wholeLine: boolean | undefined,
): number | undefined {
  // The atoms are in source order and do not overlap, so the first one that
  // ends at or after the block is the one that holds it, if any does.
  const at = findFirstIndex(atoms, (atom) => atom.end >= block.range[1])
  const atom = atoms[at]
  return atom === undefined ||
    atom.doc !== undefined ||
    atom.writtenIndentation !== undefined ||
    atom.start > block.range[0] ||
    (wholeLine !== true && atom.end !== block.range[1])
    ? undefined
    : at
}

/**
 * The `{` of a JSON table of a use case diagram, and the directives between the
 * `@` and it, where only spaces, tabs, and directives stand between the
 * two. The printer prints the `@`, the directives, and the `{` against one
 * another, as the other data blocks have their `@{`: the whitespace between
 * them is not in the Db (docs/usecase.md, JSON tables).
 */
interface JsonTableHead {
  readonly brace: number
  readonly directives: readonly Range[]
}

/** The head of a block that is a JSON table on no kept line, or null. */
function findJsonTableHead(
  source: Source,
  block: Node,
  kept: KeptLines,
): JsonTableHead | null {
  if (
    block.type !== "UsecaseJsonDataBlock" ||
    holdsKeptLine(source, block.range, kept)
  )
    return null
  const directives: Range[] = []
  let position = block.range[0] + 1
  for (;;) {
    while (isSpaceOrTab(source.text[position])) position++
    const directive = findDirectiveRangeStartingAt(source, position)
    if (directive === undefined) break
    directives.push(directive)
    position = directive[1]
  }
  return source.text[position] === "{" ? { brace: position, directives } : null
}

/** The `@`, the directives of a JSON table, and its `{`. */
function printOpener(source: Source, head: JsonTableHead | null): Doc[] {
  const directives = head === null ? [] : head.directives
  return [
    "@",
    ...directives.map(([start, end]) => printAsWritten(source, start, end)),
    "{",
  ]
}

/** Whether a text holds no line break: LF, CR, U+2028 or U+2029. */
function isOneLine(text: string): boolean {
  return (
    !text.includes("\n") &&
    !text.includes("\r") &&
    !text.includes("\u2028") &&
    !text.includes("\u2029")
  )
}

/**
 * The block of one line printed with one space inside each end, `@{ shape:
 * circle }`, and a block of nothing but spaces and tabs, or of nothing, as
 * `@{}`, or as `@{ }` in a sequence diagram, which rejects `@{}`; undefined
 * where it stays as written. These diagram types read the text inside `@{` and
 * `}` as the lines of a YAML flow mapping (docs/flowchart.md, Data blocks), and
 * a use case diagram reads the braces of a JSON table as JSON (docs/usecase.md,
 * JSON tables), so the spaces and tabs at its ends carry no meaning. A block
 * is padded only if
 *
 * - it is on no kept line (see `KeptLines`);
 * - its text without its directives, which mermaid.js removes, does not start
 *   as a YAML mark (see `startsAsYamlMark`): a space before a document marker
 *   makes it an ordinary string, so `@{---}` is rejected while `@{ --- }` is
 *   accepted;
 * - it touches no other block (see `touchesBlock`).
 *
 * Only spaces and tabs are removed at its ends: other whitespace, such as
 * U+00A0, is part of the text.
 */
function padDataBlock(
  source: Source,
  blocks: readonly Node[],
  index: number,
  kept: KeptLines,
  head: JsonTableHead | null,
): Doc | undefined {
  const block = blocks[index]
  const isJsonTable = block.type === "UsecaseJsonDataBlock"
  if (
    (isJsonTable && head === null) ||
    isNameLikeDataBlock(source, block) ||
    holdsKeptLine(source, block.range, kept) ||
    touchesBlock(source, blocks, index)
  )
    return undefined
  if (
    !isJsonTable &&
    startsAsYamlMark(
      textWithoutDirectives(source, block.range[0] + 2, block.range[1] - 1),
    )
  )
    return undefined
  const text = source.text.slice(...block.range)
  const opener = printOpener(source, head)
  let start = head === null ? 2 : head.brace + 1 - block.range[0]
  let end = text.length - 1
  while (start < end && (text[start] === " " || text[start] === "\t")) start++
  while (end > start && (text[end - 1] === " " || text[end - 1] === "\t")) end--
  if (start === end)
    return block.type === "SequenceDataBlock" ? "@{ }" : [...opener, "}"]
  const inside = text.slice(start, end)
  const entries = isJsonTable ? null : readFlowEntries(inside)
  return [...opener, " ", entries?.join(", ") ?? inside, " }"]
}

/**
 * Whether a block touches another that holds something: with nothing between
 * two blocks, or only directives, mermaid.js reads them as one text. An empty
 * `@{}` adds nothing to that text, so touching it alone does not count, and
 * the blocks on its two sides touch across it. An empty block is printed as
 * it is whatever it touches.
 */
function touchesBlock(
  source: Source,
  blocks: readonly Node[],
  index: number,
): boolean {
  if (isEmptyBlock(blocks[index])) return false
  return [-1, 1].some((step) => {
    let block = blocks[index]
    for (
      let next = index + step;
      next >= 0 && next < blocks.length;
      next += step
    ) {
      const other = blocks[next]
      const [first, second] = step < 0 ? [other, block] : [block, other]
      if (!holdsOnlyDirectives(source, first.range[1], second.range[0]))
        return false
      if (!isEmptyBlock(other)) return true
      block = other
    }
    return false
  })
}

/** Whether a block is `@{}`, with nothing between its braces. */
function isEmptyBlock(block: Node): boolean {
  return block.range[1] - block.range[0] === 3
}

/**
 * Whether a block holds a directive that spans lines, whose text a move would
 * change, or a line with only directives beside its `}`, which has no depth of
 * its own in the text that mermaid.js reads.
 */
function holdsDirectiveOverLines(source: Source, block: Node): boolean {
  // Each line is read once, however many directives it holds.
  let read = -1
  return findDirectiveRangesBetween(source, ...block.range).some(
    ([start, end]) => {
      if (source.text.slice(start, end).includes("\n")) return true
      const lineStart = lineStartOf(source, start)
      if (lineStart === read) return false
      read = lineStart
      const line = trimSpacesAndTabs(
        textWithoutDirectives(source, lineStart, lineEndOf(source, start)),
      )
      return line === "" || line === "}"
    },
  )
}

/** The text between two offsets without its directives. */
function textWithoutDirectives(
  source: Source,
  from: number,
  to: number,
): string {
  let position = from
  let read = ""
  for (const [start, end] of findDirectiveRangesBetween(source, from, to)) {
    read += source.text.slice(position, start)
    position = end
  }
  return read + source.text.slice(position, to)
}

/** Whether nothing but directives lies between two offsets, or nothing. */
function holdsOnlyDirectives(
  source: Source,
  from: number,
  to: number,
): boolean {
  let position = to
  while (position > from) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] < from) return false
    position = directive.range[0]
  }
  return true
}

/**
 * Whether the line, from its margin on, is a comment of mermaid.js: `%%` and
 * more text, and no directive, which mermaid.js removes first.
 */
function isCommentLine(row: string, margin: number): boolean {
  const text = row.slice(margin)
  return text.startsWith("%%") && text.length > 2 && !text.includes("%%{")
}

/** Whether a text starts with a YAML document marker or directive mark. */
function startsWithYamlMark(text: string): boolean {
  return (
    text.startsWith("---") || text.startsWith("...") || text.startsWith("%")
  )
}

/**
 * Whether the text of a block of one line starts as a YAML mark: a document
 * marker, `---` or `...` followed by a space, a tab, or the end, or `%`, which
 * mermaid.js rejects with a space before it and without one.
 */
function startsAsYamlMark(text: string): boolean {
  if (text.startsWith("%")) return true
  return (
    (text.startsWith("---") || text.startsWith("...")) &&
    (text.length === 3 || isSpaceOrTab(text[3]))
  )
}

/** The text of a line without the spaces at its start. */
function withoutIndentation(row: string): string {
  let start = 0
  while (row[start] === " ") start++
  return row.slice(start)
}

/**
 * The indicators of the literal and folded scalars that the lines of a block
 * may start: `|` or `>` with what follows it up to a space, where a value can
 * stand, after a `:` or a `-` and whitespace, or at the start of a line.
 */
function blockScalarIndicators(rows: readonly string[]): string[] {
  return rows.flatMap((row) => {
    const text = withoutIndentation(row)
    const starts = [0]
    for (let index = 0; index < text.length; index++) {
      const mark = text[index]
      if (
        (mark === ":" || (mark === "-" && index === 0)) &&
        isSpaceOrTab(text[index + 1] ?? "")
      )
        starts.push(index + 1)
    }
    return starts.flatMap((from) => {
      let start = from
      while (isSpaceOrTab(text[start] ?? "")) start++
      // A tag or an anchor can stand before the indicator.
      while (text[start] === "!" || text[start] === "&") {
        while (start < text.length && !isSpaceOrTab(text[start])) start++
        while (isSpaceOrTab(text[start] ?? "")) start++
      }
      if (text[start] !== "|" && text[start] !== ">") return []
      let end = start + 1
      while (end < text.length && !isSpaceOrTab(text[end])) end++
      return [text.slice(start, end)]
    })
  })
}

/**
 * Whether the printer may set the indentation of the lines of a block of
 * several lines: it indents them with spaces, since mermaid.js rejects a tab
 * before them, and only if `tabWidth` is not 0, which supplies no step. Under a
 * node indented with tabs the spaces stand right where a tab is as wide as
 * `tabWidth`, and a statement that can be printed as written never gets here
 * (see `printStatementAsWritten`; docs/flowchart.md, Data blocks).
 */
function movesLines(placement: Pick<DataBlockPlacement, "tabWidth">): boolean {
  return placement.tabWidth !== 0
}

/**
 * Whether the printer may print a block of one line on several lines: its
 * lines can move (see `movesLines`), and it does not indent with tabs, since
 * under a node indented with tabs the lines would stand right for one width of
 * a tab only, while the block on its line is read the same at every width.
 */
function splitsBlocks(placement: DataBlockPlacement): boolean {
  return movesLines(placement) && placement.useTabs !== true
}

/**
 * Whether the statement in `range` is printed as written: the printer indents
 * with tabs and the statement holds a block of several lines. The lines of the
 * block are indented with spaces, which stand right for one width of a tab
 * only, and the node line alone, indented to the depth of the statement, would
 * stand right of the content and the closing `}` wherever they were written no
 * deeper than the node line (docs/flowchart.md, Data blocks). A statement whose
 * indentation the printer decides (see `DataBlockPlacement.decidesIndentation`),
 * or that is not at the depth of the first thing on its line (see
 * `standsAtDepthOfItsLine`), prints as usual, and the lines of its block move
 * with the node line, as without tabs (see `movesLines`).
 */
export function keepsStatementAsWritten(
  source: Source,
  range: Range,
  useTabs: boolean | undefined,
  diagramStatements: DiagramStatements,
): boolean {
  if (
    useTabs !== true ||
    !standsAtDepthOfItsLine(source, range, diagramStatements)
  )
    return false
  const all = dataBlocksOf(source)
  const first = findFirstIndex(all, (block) => block.range[0] >= range[0])
  const afterLast = findFirstIndex(all, (block) => block.range[1] > range[1])
  return all
    .slice(first, afterLast)
    .some((block) => !isOneLine(source.text.slice(...block.range)))
}

/**
 * The indentation that a statement printed as written (see
 * `keepsStatementAsWritten`) starts its line with: the whitespace written at
 * the start of the line where the statement starts, also where a directive
 * stands before it on the line, which goes with it, or a statement that the
 * printer puts on a line of its own, as after `C;` in `C; A@{`. The caller
 * puts it in `BlockRules.writtenIndentationOf`; undefined where the statement
 * prints as usual. A statement that holds statements is not one.
 */
export function writtenIndentationOfBlockStatement(
  source: Source,
  range: Range,
  useTabs: boolean | undefined,
  diagramStatements: DiagramStatements,
): string | undefined {
  if (!keepsStatementAsWritten(source, range, useTabs, diagramStatements))
    return undefined
  const start = lineStartOf(source, range[0])
  let end = start
  while (end < range[0] && isSpaceOrTab(source.text[end])) end++
  return source.text.slice(start, end)
}

/**
 * The `BlockRules.writtenIndentationOf` of a diagram type with data blocks: a
 * statement printed as written (see `keepsStatementAsWritten`) stands at the
 * indentation written at the start of its line. A statement that holds
 * statements, such as a subgraph, is no such statement: its range holds the
 * blocks of the statements inside it.
 */
export function writtenIndentationRule(
  source: Source,
  useTabs: boolean | undefined,
  diagramStatements: DiagramStatements,
): (statement: Node) => string | undefined {
  return (statement) =>
    diagramStatements.listsOf(statement).length > 0
      ? undefined
      : writtenIndentationOfBlockStatement(
          source,
          statement.range,
          useTabs,
          diagramStatements,
        )
}

/**
 * The layout with the statement printed as written, or undefined where it
 * prints as usual (see `keepsStatementAsWritten`). The indentation of its line
 * is set by `writtenIndentationOfBlockStatement`.
 */
function printStatementAsWritten(
  source: Source,
  layout: AtomLayout,
  range: Range,
  placement: Pick<
    DataBlockPlacement,
    "decidesIndentation" | "useTabs" | "diagramStatements"
  >,
): AtomLayout | undefined {
  const first = layout.atoms.at(0)
  const last = layout.atoms.at(-1)
  if (
    first === undefined ||
    last === undefined ||
    placement.decidesIndentation === true ||
    !keepsStatementAsWritten(
      source,
      range,
      placement.useTabs,
      placement.diagramStatements,
    )
  )
    return undefined
  const [start, end] = [first.start, last.end]
  return {
    ...keptAsWritten(start, end),
    atoms: [{ start, end, doc: printAtWrittenColumns(source, start, end) }],
  }
}

/**
 * The block of one line, `@{ a: 1, b: 2 }`, printed as the lines of a block
 * mapping where its line is too long, one entry on each line, one level inside
 * the statement, with the `}` alone on a line at the column of the statement
 * (see `moveDataBlock`); `padded` where it fits or does not split. Prettier
 * chooses: the block stays on its line if the line fits; otherwise it prints
 * on lines if the line of the `{` fits then, and as `padded` if it does not,
 * since the lines would not shorten the line that is too long. mermaid.js
 * reads the text of a block on one line as a YAML flow mapping, and the text of
 * a block of several lines as the lines of a block mapping, which reads the
 * same where each entry is a key and a value that read the same in both (see
 * `spacedEntry`) (docs/flowchart.md, Data blocks). A block splits only if
 *
 * - it is one of `splitTypes` and the printer may split a block (see
 *   `splitsBlocks`), as the lines of a block mapping are what the split prints;
 * - it is the only block of its statement, and the last thing in it, on the
 *   first line of the statement: the text after its `}` would stand after the
 *   `}` on a line of its own, and the statement level is the level of that
 *   first line;
 * - it has at least two entries: with one, the lines would not shorten the
 *   line, and add lines.
 */
function splitDataBlock(
  source: Source,
  layout: AtomLayout,
  block: Node,
  statement: Range,
  placement: DataBlockPlacement,
  padded: Doc,
  alone: boolean,
): Doc | undefined {
  if (
    !splitTypes.has(block.type) ||
    !alone ||
    source.text.slice(...block.range).includes("%%{") ||
    !splitsBlocks(placement) ||
    block.range[1] !== statement[1] ||
    findLastKeptLineBreak(source, layout, statement[0], block.range[0]) !== -1
  )
    return undefined
  const entries = readFlowEntries(
    source.text.slice(block.range[0] + 2, -1 + block.range[1]),
  )
  // The lines of a single entry would not shorten the line.
  if (entries === null || entries.length < 2) return undefined
  // A line break after such an entry would stand inside quotes.
  if (entries.some(leavesQuoteOpen)) return undefined
  const column = util.getAlignmentSize(placement.statement, placement.tabWidth)
  const lines: Doc[] = []
  for (const entry of entries)
    lines.push(
      literallineWithoutBreakParent,
      " ".repeat(column + placement.tabWidth),
      entry,
    )
  return conditionalGroup([
    padded,
    ["@{", ...lines, literallineWithoutBreakParent, " ".repeat(column), "}"],
    padded,
  ])
}

/**
 * The entries of the text inside a block of one line, each with the whitespace
 * that rule 1 gives it (see `spacedEntry`), or null where the text is not read
 * entry by entry:
 *
 * - the text holds no nested `{}` or `[]` and no comment (a `#` after
 *   whitespace or at the start), outside the quotes: a flow collection in a
 *   value, and a comment, read differently over lines, and a value that holds
 *   a nested collection is not a line to read one entry at a time;
 * - each entry is one that `spacedEntry` reads, with a value: an entry without
 *   one, as the `a` of `{a, b}`, or an empty entry, as after a trailing `,`, is
 *   a key without a value in a flow mapping and no mapping in a block.
 */
function readFlowEntries(inside: string): readonly string[] | null {
  const text = trimSpacesAndTabs(inside)
  if (text.includes("%%")) return null
  const entries: string[] = []
  let start = 0
  let quote = ""
  // Whether a quote here would start a quoted scalar: at the start of an entry
  // or after the colon of its key.
  let startsScalar = true
  // Whether only whitespace stands since the end of a quoted scalar: a colon
  // there ends a quoted key, which a quoted value may touch, as in JSON.
  let followsQuoted = false
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (quote !== "") {
      if (quote === '"' && character === "\\") index++
      else if (character === quote) {
        if (quote === "'" && text[index + 1] === "'") index++
        else {
          quote = ""
          startsScalar = false
          followsQuoted = true
        }
      }
      continue
    }
    if (
      character === "{" ||
      character === "}" ||
      character === "[" ||
      character === "]" ||
      (character === "#" && (index === 0 || isSpaceOrTab(text[index - 1])))
    )
      return null
    if (character === ",") {
      entries.push(text.slice(start, index))
      start = index + 1
      startsScalar = true
    } else if (startsScalar && (character === '"' || character === "'")) {
      quote = character
    } else if (character === ":") {
      startsScalar =
        followsQuoted ||
        text[index + 1] === undefined ||
        isSpaceOrTab(text[index + 1])
    } else if (!isSpaceOrTab(character)) {
      startsScalar = false
    }
    if (!isSpaceOrTab(character)) followsQuoted = false
  }
  if (quote !== "") return null
  entries.push(text.slice(start))
  const spaced = entries.map((entry) =>
    spacedEntry(trimSpacesAndTabs(entry), "flow"),
  )
  return spaced.every((entry) => entry !== null) ? spaced : null
}

/**
 * Whether a text has an odd number of `"`. Before mermaid.js reads the YAML of
 * a block, it writes each line break between a `"` and the next one, with the
 * whitespace after it, as `<br/>`, whatever YAML reads those `"` as: an
 * escaped one, one in a scalar in `'`, and one in a comment count too.
 */
function leavesQuoteOpen(text: string): boolean {
  return text.split('"').length % 2 === 0
}

/**
 * The lines of a block of several lines, without their margins, each with the
 * whitespace that rule 1 gives it and none at its end, or null where not every
 * line with text is a comment or an entry of its own: a line of a literal or
 * folded scalar, of a text in quotes or a collection over several lines, or of a
 * list can be a part of a value, whose whitespace is read. A line with `%%` may
 * hold a directive, whose text stays. A line with an odd number of `"` puts a
 * line break inside quotes as mermaid.js counts them (see `leavesQuoteOpen`).
 */
function spacedLines(
  body: readonly string[],
  margins: readonly number[],
): readonly string[] | null {
  if (body.some(leavesQuoteOpen)) return null
  const lines = body.map((row, index) => {
    const content = trimSpacesAndTabs(row.slice(margins[index]))
    if (content.includes("%%")) return null
    if (content === "" || content.startsWith("#")) return content
    return spacedEntry(content, "block")
  })
  return lines.every((line) => line !== null) ? lines : null
}

/**
 * An entry, a key and a value separated by a colon, printed with no space before
 * the colon, one space after it, and one before a comment, or null where the
 * text is not such an entry, which reads the same in a flow mapping, where a `,`
 * ends it, and in a block mapping, where a line break does:
 *
 * - the key is a plain or a quoted scalar; whitespace follows the colon, or
 *   the colon ends the entry, or the key is quoted in a flow mapping, as in
 *   JSON: a colon that touches the text after a plain key is a part of the key;
 * - the value is a quoted scalar that ends on its line, or a plain scalar that
 *   starts with no indicator of YAML (`&`, `*`, `!`, `|`, `>`, `%`, `@`, a
 *   backquote, `-`, `?` or `:` before whitespace) and no `[` or `{`, and holds
 *   no colon before whitespace or at its end; in a flow mapping it is not empty
 *   and no comment follows it.
 *
 * The characters of the key, of the value and of the comment stay.
 */
function spacedEntry(entry: string, mapping: "flow" | "block"): string | null {
  const quoted = entry.startsWith('"') || entry.startsWith("'")
  const key = quoted ? quotedScalarEnd(entry, 0) : plainKeyEnd(entry)
  if (key === -1 || entry.startsWith("[") || entry.startsWith("{")) return null
  let colon = key
  while (isSpaceOrTab(entry[colon])) colon++
  if (entry[colon] !== ":") return null
  const touching =
    colon + 1 < entry.length && !isSpaceOrTab(entry[colon + 1] ?? "")
  if (touching && !(quoted && mapping === "flow")) return null
  const rest = trimSpacesAndTabs(entry.slice(colon + 1))
  let end: number
  if (rest.startsWith('"') || rest.startsWith("'")) {
    end = quotedScalarEnd(rest, 0)
    // A `#` starts a comment only after whitespace.
    if (end === -1 || (end < rest.length && !isSpaceOrTab(rest[end])))
      return null
  } else {
    end = 0
    while (
      end < rest.length &&
      !(rest[end] === "#" && (end === 0 || isSpaceOrTab(rest[end - 1])))
    )
      end++
  }
  const value = trimSpacesAndTabs(rest.slice(0, end))
  const comment = trimSpacesAndTabs(rest.slice(end))
  if (comment !== "" && (!comment.startsWith("#") || mapping === "flow"))
    return null
  if (value === "") {
    if (mapping === "flow") return null
  } else if (!(value.startsWith('"') || value.startsWith("'"))) {
    if (value.startsWith("[") || value.startsWith("{")) return null
    if (!isPlainScalar(value)) return null
  }
  return [`${entry.slice(0, key)}:`, value, comment]
    .filter((part) => part !== "")
    .join(" ")
}

/**
 * The offset after a quoted scalar that starts at `start`, or -1 where it is
 * not closed. A double-quoted scalar escapes with a backslash, a single-quoted
 * one doubles its quote.
 */
function quotedScalarEnd(text: string, start: number): number {
  const quote = text[start]
  for (let index = start + 1; index < text.length; index++) {
    if (quote === '"' && text[index] === "\\") index++
    else if (text[index] === quote) {
      if (quote === "'" && text[index + 1] === "'") index++
      else return index + 1
    }
  }
  return -1
}

/**
 * The offset of the end of a plain key, before the whitespace and the colon
 * that follow it, or -1 where the entry starts with an indicator or has no
 * colon before whitespace.
 */
function plainKeyEnd(entry: string): number {
  if (startsWithIndicator(entry)) return -1
  for (let index = 0; index < entry.length; index++) {
    // A colon in a comment ends no key.
    if (entry[index] === "#" && isSpaceOrTab(entry[index - 1] ?? "")) return -1
    if (
      entry[index] === ":" &&
      (entry[index + 1] === undefined || isSpaceOrTab(entry[index + 1]))
    ) {
      let end = index
      while (end > 0 && isSpaceOrTab(entry[end - 1])) end--
      return end === 0 ? -1 : end
    }
  }
  return -1
}

/** Whether a plain scalar value reads the same in a flow mapping and a block. */
function isPlainScalar(value: string): boolean {
  if (startsWithIndicator(value) || value.endsWith(":")) return false
  for (let index = 0; index < value.length; index++)
    if (value[index] === ":" && isSpaceOrTab(value[index + 1])) return false
  return true
}

/** Whether a text starts with a character that YAML gives a meaning. */
function startsWithIndicator(text: string): boolean {
  const [first, second] = [text[0], text[1]]
  return (
    "&*!|>%@`\"'".includes(first) ||
    ("-?:".includes(first) && (second === undefined || isSpaceOrTab(second)))
  )
}

/** The text without the spaces and tabs at its ends. */
function trimSpacesAndTabs(text: string): string {
  let start = 0
  let end = text.length
  while (start < end && isSpaceOrTab(text[start])) start++
  while (end > start && isSpaceOrTab(text[end - 1])) end--
  return text.slice(start, end)
}

/** How a block of several lines moves (see `planDataBlockMove`). */
interface DataBlockMove {
  /** The line of the `{`. */
  readonly opening: string
  /** The lines between the lines of the `{` and of a `}` alone on its line. */
  readonly body: readonly string[]
  /** The count of spaces at the start of each line of `body`. */
  readonly margins: readonly number[]
  /** The indices of the lines of `body` that hold text and not spaces only. */
  readonly textLines: readonly number[]
  /** The smallest margin of the lines that hold text. */
  readonly shallowest: number
  /** `spacedLines` of `body`, or null where they print as written. */
  readonly spaced: readonly string[] | null
  /** Whether the printed `}` is alone on its line. */
  readonly closesAlone: boolean
  /** Whether the `}` follows text as written and goes to a line of its own. */
  readonly leavesRow: boolean
  /** The comment lines that stand with a line of text. */
  readonly movedComments: ReadonlySet<number>
}

/**
 * How the block at `blockIndex` moves, or undefined where it stays as written.
 * `layout` is that of its statement, and `from` the offset where the statement
 * starts or the last `}` that moved ends. It is decided without the column that
 * the lines move to, so that the block printer and the search for the start of
 * a printed line (see `findMovedClosing`) both ask it. A block moves only if
 *
 * - the column of the line of its `{` is known (see
 *   `knowsColumnOfOpeningLine`), and a unit of the layout can print it (see
 *   `findUnitOfBlock`);
 * - it is written on several lines, the lines of a block can move (see
 *   `movesLines`), and it touches no other block (see `touchesBlock`);
 * - a line break follows the `{`: the first line counts its columns from the
 *   `{`, the later lines from the start of the line, so moving the later lines
 *   alone changes the reading of the first;
 * - the whitespace at the start of each line is spaces: YAML rejects a tab
 *   there, and the lines are moved by a count of spaces;
 * - no directive over several lines lies in it: it is written as it stands;
 * - when a line that holds text starts at the first column, none starts with
 *   `---`, `...`, or `%`: moved, the line would no longer be a document
 *   marker or a comment;
 * - a diagram that trims the whole block reads one line of text only: the
 *   sequence diagram removes the whitespace at the start of the first line
 *   and counts the columns of the later ones from the first column;
 * - a `}` that stands on a line of its own has only spaces before it, no more
 *   than the shallowest line that holds text: the whitespace before it is a
 *   line of the text, and a deeper one would be lost when the `}` moves;
 * - no line of the block, nor the line that the block starts on, is a kept
 *   line (see `KeptLines`);
 * - a `}` that goes to a line of its own leaves no comment after it to be read
 *   as an entity (see `readsCommentAsEntityFrom`).
 *
 * A `}` after text is printed on a line of its own, without the spaces and tabs
 * before it, which stay where the block holds a literal or folded scalar, since
 * they can be a part of it. Where the block holds `|+` or `>+`, which keeps
 * every line break at its end, the `}` stays: a line break before it would be a
 * part of the value.
 */
function planDataBlockMove(
  source: Source,
  layout: AtomLayout,
  blocks: readonly Node[],
  blockIndex: number,
  placement: Pick<DataBlockPlacement, "kept" | "tabWidth" | "wholeLine">,
  head: JsonTableHead | null,
  from: number,
): DataBlockMove | undefined {
  const block = blocks[blockIndex]
  const text = source.text.slice(...block.range)
  if (
    isOneLine(text) ||
    !movesLines(placement) ||
    touchesBlock(source, blocks, blockIndex) ||
    holdsDirectiveOverLines(source, block) ||
    // The line of the `@{` does not move, so it may be a kept line.
    holdsKeptLine(
      source,
      [source.text.indexOf("\n", block.range[0]) + 1, block.range[1]],
      placement.kept,
    ) ||
    findUnitOfBlock(layout.atoms, block, placement.wholeLine) === undefined ||
    !knowsColumnOfOpeningLine(source, layout, block, from)
  )
    return undefined
  const rows = text.split("\n")
  // The `@{` of the first line, or the `{` of a JSON table, which may stand
  // apart from its `@`.
  const braces = trimSpacesAndTabs(
    head === null ? rows[0] : rows[0].slice(head.brace - block.range[0]),
  )
  const last = rows.at(-1) as string
  if (
    rows.length < 2 ||
    !braces.endsWith("{") ||
    braces.indexOf("{") !== braces.length - 1 ||
    !last.endsWith("}")
  )
    return undefined
  const opening =
    head === null
      ? braces
      : `@${head.directives.map((range) => source.text.slice(...range)).join("")}${braces}`
  // A sequence diagram holds one line of JSON, which it reads after tabs too;
  // a flowchart and a kanban board reject a tab before a line of YAML.
  const indents =
    block.type === "SequenceDataBlock"
      ? isSpaceOrTab
      : (character: string) => character === " "
  // A `}` is alone when only this indentation stands before it. Any other
  // whitespace makes the row a row of the text, and the checks below apply.
  let closing = 0
  while (indents(last[closing])) closing++
  const alone = last.slice(closing) === "}"
  const body = rows.slice(1, alone ? -1 : undefined)
  // mermaid.js removes the directives before it reads the block, so an
  // indicator can follow one.
  const scalars = blockScalarIndicators(
    textRead(
      source,
      source.text.indexOf("\n", block.range[0]) + 1,
      block.range[1],
    ).split("\n"),
  )
  const closesAlone =
    alone || !scalars.some((indicator) => indicator.includes("+"))
  const leavesRow = !alone && closesAlone
  if (leavesRow && readsCommentAsEntityFrom(source, block.range[1] - 1))
    return undefined
  // A tab or another whitespace character before the `}` is a character of its
  // line, which the checks of the rows below read.
  const afterText = !alone && !isWhitespace(last[closing])
  if (afterText && closesAlone) {
    let end = last.length - 1
    while (scalars.length === 0 && isSpaceOrTab(last[end - 1])) end--
    body[body.length - 1] = last.slice(0, end)
  }
  const margins: number[] = []
  for (const row of body) {
    let margin = 0
    while (indents(row[margin])) margin++
    if (margin < row.length && isWhitespace(row[margin])) return undefined
    margins.push(margin)
  }

  /**
   * Whether the line is a comment line that the block printer places. mermaid.js
   * removes it before it reads the block, in a literal or folded scalar too,
   * but not in an agentflow diagram of up to 50,000 characters, where the line
   * is a part of the block (docs/agentflow.md, Metadata blocks).
   */
  function isMovedComment(index: number): boolean {
    return (
      block.type !== "AgentflowDataBlock" &&
      isCommentLine(body[index], margins[index])
    )
  }

  /** Whether the line holds text and not spaces only, and no such comment. */
  function holdsText(index: number): boolean {
    return body[index].length > margins[index] && !isMovedComment(index)
  }

  const textLines = body.flatMap((_, index) =>
    holdsText(index) ? [index] : [],
  )
  if (textLines.length === 0) return undefined
  if (block.type === "SequenceDataBlock" && textLines.length > 1)
    return undefined
  const shallowest = minOf(textLines.map((index) => margins[index]))
  if (
    shallowest === 0 &&
    textLines.some(
      (index) => margins[index] === 0 && startsWithYamlMark(body[index]),
    )
  )
    return undefined
  if (alone) {
    // The whitespace before the `}` is the last line of the block text. In a
    // literal or folded scalar it is an empty line where it is no wider than
    // the shallowest line, and a line with spaces of its own where it is wider.
    if (closing > shallowest) return undefined
  }
  // The `{` and `}` of a JSON table are the brackets of the JSON itself.
  const spaced =
    block.type === "UsecaseJsonDataBlock" ? null : spacedLines(body, margins)
  return {
    opening,
    body,
    margins,
    textLines,
    shallowest,
    spaced,
    closesAlone,
    leavesRow,
    movedComments: new Set(
      body.flatMap((_, index) => (isMovedComment(index) ? [index] : [])),
    ),
  }
}

/**
 * The block printed with every line but the comment lines that stand with a line
 * of text (see `DataBlockMove.movedComments`) moved by the same number of
 * spaces, so that the shallowest line that holds text stands one level inside
 * the statement, and its closing `}`, where it stands on a line of its own, at
 * the column of the statement, in spaces. The lines stay literal lines: a
 * literal block scalar reads their trailing whitespace. `column` is that of the
 * line of the `{`, where the `}` goes; the lines go one level inside it.
 * `closesAlone` says whether the printed `}` is alone on its line.
 */
function moveDataBlock(
  plan: DataBlockMove,
  column: number,
  tabWidth: number,
): { readonly doc: Doc; readonly closesAlone: boolean } {
  const { opening, body, margins, textLines, shallowest, closesAlone } = plan
  const { spaced } = plan
  const holdsText = new Set(textLines)
  const shift = column + tabWidth - shallowest
  // A line of only spaces is moved too, so that it keeps its width beyond the
  // indentation of a literal block scalar; one that the shift leaves without
  // width becomes empty, as does an empty line. Where `spaced` holds the lines,
  // there is no such scalar, and a line without text is empty.

  /** The margin of the line of text that a comment line stands with. */
  function commentMargin(index: number): number {
    const next = textLines.find((line) => line > index)
    return margins[next ?? textLines[textLines.length - 1]]
  }

  const moved = body.map((row, index) => {
    if (plan.movedComments.has(index))
      return (
        " ".repeat(commentMargin(index) + shift) + row.slice(margins[index])
      )
    if (holdsText.has(index))
      return (
        " ".repeat(margins[index] + shift) +
        (spaced === null ? row.slice(margins[index]) : spaced[index])
      )
    if (spaced !== null || row.length === 0) return ""
    return " ".repeat(Math.max(0, row.length + shift))
  })
  const lines = [opening, ...moved]
  const docs: Doc[] = []
  for (const [index, line] of lines.entries()) {
    if (index > 0) docs.push(literalline)
    docs.push(line)
  }
  if (closesAlone) {
    // Spaces, also with `useTabs`: a tab makes the line before the `}` a line
    // with text in a scalar that keeps its empty lines (`|+`, `>+`).
    docs.push(literalline, " ".repeat(column), "}")
  }
  return { doc: docs, closesAlone }
}

/**
 * The offset of the `}` that goes from the row it follows to a line of its own,
 * where that row is the line of `offset` and the `}` stands before it, or
 * undefined. It asks what the block printer asks, on the layout of the
 * statement that `layoutAt` gives, and does not know the column, which the
 * answer does not depend on. It answers for a diagram type that prints one data
 * block in a statement and only the end of a unit, as a sequence diagram.
 */
export function findMovedClosing(
  source: Source,
  offset: number,
  placement: Pick<
    DataBlockPlacement,
    "kept" | "tabWidth" | "useTabs" | "diagramStatements"
  >,
  layoutAt: (offset: number) => {
    readonly range: Range
    readonly layout: AtomLayout
  },
): number | undefined {
  const all = dataBlocksOf(source)
  const line = lineStartOf(source, offset)
  const index = findFirstIndex(all, (block) => block.range[1] > line)
  const block = all[index]
  if (block === undefined || block.range[1] > offset) return undefined
  const { range, layout } = layoutAt(block.range[0])
  if (
    printStatementAsWritten(source, layout, range, placement) !== undefined ||
    planDataBlockMove(source, layout, all, index, placement, null, range[0])
      ?.leavesRow !== true
  )
    return undefined
  return block.range[1] - 1
}

/** Whether the line of a range's start or one of its lines is a kept line. */
function holdsKeptLine(source: Source, range: Range, kept: KeptLines): boolean {
  const starts = [lineStartOf(source, range[0])]
  for (
    let lineFeed = source.text.indexOf("\n", range[0]);
    lineFeed !== -1 && lineFeed < range[1];
    lineFeed = source.text.indexOf("\n", lineFeed + 1)
  ) {
    starts.push(lineStartOf(source, lineFeed + 1))
  }
  return starts.some(
    (start) => kept.joined.has(start) || kept.verbatim.has(start),
  )
}
