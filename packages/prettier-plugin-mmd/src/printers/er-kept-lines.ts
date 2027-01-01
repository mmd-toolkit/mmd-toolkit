import { appendItems } from "./collections.ts"
import type {
  ErAccDescrBlockStatement,
  ErStatement,
  ErSubgraphStatement,
  Node,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import type { BlockRules } from "./blocks.ts"
import { findWrittenStretches } from "./blocks.ts"
import { findNodes } from "./collections.ts"
import type { Respelling } from "./spelling.ts"
import {
  classifyErStatement,
  decideAttributeBreaks,
  endBeforeTriviaAfterSeparators,
  findAttributeBraces,
  findDroppedSeparator,
  findSubgraphEnd,
  findSubgraphHeaderEnd,
  hasAttributeBlock,
  isBlockAfterJoinedLine,
  isEmptyAttributeBlock,
  keepsEmptyBlockLines,
} from "./er-layout.ts"
import {
  descriptionFormOf,
  printAccessibilityLine,
} from "./accessibility-form.ts"
import { includesLineSeparator } from "./gap.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  completeKeptLines,
  findKeptBreaks,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  findPercentDirectionLines,
  becomesCommentLineOnItsOwnLine,
  findCommentAfter,
  isDroppedSemicolon,
  isFirstOnItsLine,
  lineEndOf,
  lineStartOf,
  splitsClosing,
} from "./kept-lines.ts"
import {
  holdsDirection,
  holdsDirectionOnlyWhenJoined,
  sharesLinesWithSemicolonOrPercents,
  holdsStatementAfter,
} from "./accessibility-lines.ts"
import type { Source } from "./source.ts"
import {
  findCoveringRange,
  findFirstIndex,
  findStructuralTokenEndingBefore,
  findTokenEndingBefore,
  findStructuralToken,
  findTokensBetween,
  isSpaceOrTab,
  findTokenStartingAt,
  findTriviaAt,
  findTriviaBetween,
  isLineSeparator,
  isWhitespace,
  isWordCharacter,
  skipRemoved,
  textRead,
} from "./source.ts"
import {
  expectToken,
  putsBracesOnOwnLines,
  toAsciiLowerCase,
} from "./layout.ts"

/** The lines that hold a `;`, of each source, found once per source. */
const semicolonLinesBySource = new WeakMap<Source, ReadonlySet<number>>()

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/** The lines and blocks that the block printer and the separator rule share. */
export function erStatementLines(
  source: Source,
  kept: KeptLines = findErKeptLines(source),
): Pick<BlockRules<Node>, "holdsStatements" | "keptClosingJoin"> & {
  readonly kept: KeptLines
} {
  return {
    kept,
    // An ignored `;` after `end` still needs the line's `style` and `:#`
    // trigger (diagrams/er.md, The statement context; docs/er.md,
    // Statements one per line).
    keptClosingJoin: " ",
    holdsStatements: (node) => holdsErStatements(source, node),
  }
}

/**
 * Whether a node holds statements or attributes on lines of their own: a
 * subgraph, or an entity statement with an attribute block.
 */
function holdsErStatements(source: Source, node: Node): boolean {
  const classified = classifyErStatement(node)
  return (
    classified?.kind === "subgraph" ||
    (classified?.kind === "entity" &&
      hasAttributeBlock(source, classified.statement))
  )
}

/** The starts of names that keep their gap after an older `class` keyword. */
const classNameGapsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The bare names after a `class` that starts with a whitespace character that
 * the pinned lexer reads as part of a name (a U+2028, a U+2029, a U+00A0, and
 * the others of `isNameWhitespace`) and that an older lexer reads as a class
 * statement. Its whitespace rule consumes line feeds only
 * after another whitespace character; comments and directives are removed
 * first, so an intervening comment or blank line does not end that gap.
 * Keep the original gaps through both names (docs/er.md, Statements one per
 * line), including the first name in `classé`.
 */
export function findErClassNameGaps(source: Source): ReadonlySet<number> {
  const cached = classNameGapsBySource.get(source)
  if (cached !== undefined) return cached
  const gaps = new Set<number>()

  /** Checks each statement list without crossing a subgraph boundary. */
  function visit(statements: readonly ErStatement[]): void {
    for (const [index, statement] of statements.entries()) {
      if (statement.type === "ErSubgraphStatement") visit(statement.body)
      if (!isNameWhitespace(source.text.charAt(statement.range[0]))) continue
      const start = skipWhitespaceOnLine(source, statement.range[0])
      const own = textRead(source, start, statement.range[1])
      if (
        !isNameAlone(statement) ||
        toAsciiLowerCase(readWord(own, 0)) !== "class"
      )
        continue
      const needed = own.length > "class".length ? 1 : 2
      const names = statements.slice(index + 1, index + 1 + needed)
      if (
        names.length !== needed ||
        !names.every((name, nameIndex) => {
          if (!isNameAlone(name) || name.name.type !== "ErIdentifier")
            return false
          const previous = nameIndex === 0 ? statement : names[nameIndex - 1]
          const first = textRead(
            source,
            previous.range[1],
            name.range[0],
          ).charAt(0)
          return (
            first !== "" &&
            first !== "\n" &&
            first !== "\r" &&
            isWhitespace(first)
          )
        })
      )
        continue
      for (const name of names) gaps.add(name.range[0])
    }
  }

  visit(diagramOf(source).body)
  classNameGapsBySource.set(source, gaps)
  return gaps
}

/** What decides where the `~` words of an ER diagram end, in source order. */
interface TildeWords {
  /**
   * The units of the attributes where a `~` word can start, as a `~` stands
   * before their first whitespace: where each starts, and where its attribute
   * ends.
   */
  readonly starts: readonly {
    readonly start: number
    readonly attributeEnd: number
  }[]
  /**
   * Where each attribute and each statement stands, in the order of their
   * starts.
   */
  readonly items: readonly Range[]
  /**
   * Where a word ends however the printer prints the gaps: at the line breaks,
   * except those of `joinable`, and at the U+2028 and U+2029 inside names and
   * strings. Those that mermaid.js removes with a comment or a directive end
   * none.
   */
  readonly ends: readonly number[]
  /**
   * The line breaks that the printer takes out unless a `~` word keeps them,
   * in order (see `findJoinableBreaks`).
   */
  readonly joinable: readonly number[]
  /** The `~` that mermaid.js reads. */
  readonly tildes: readonly number[]
}

/** The `~` words of each source, found once per source. */
const tildeWordsBySource = new WeakMap<Source, TildeWords>()

/** Whether a token of the tree covers the character at `offset`. */
function isInsideToken(source: Source, offset: number): boolean {
  const { tokens } = source.root
  const token = tokens[findFirstIndex(tokens, ({ range }) => range[1] > offset)]
  return token !== undefined && token.range[0] <= offset
}

/**
 * The first of the sorted `offsets` at or after `offset`, or the length of the
 * text where none is.
 */
function findOffsetFrom(
  source: Source,
  offsets: readonly number[],
  offset: number,
): number {
  const index = findFirstIndex(offsets, (item) => item >= offset)
  return offsets[index] ?? source.text.length
}

/**
 * The gaps between the tokens of an attribute whose line breaks the printer
 * takes out unless a `~` word keeps them, sorted (see
 * `decideAttributeBreaks`).
 */
function findJoinedGaps(source: Source, attribute: Range): Range[] {
  const breaks = decideAttributeBreaks(source, attribute)
  if (breaks.asWritten) return []
  const tokens = findTokensBetween(source, ...attribute).filter(
    (token) => token.type !== "Directive",
  )
  return tokens
    .slice(1)
    .map((token, index): Range => [tokens[index].range[1], token.range[0]])
    .filter(([from, to]) => !breaks.keeps(from, to))
}

/**
 * Whether the description block holds a text and a line break. Printed as a
 * block it keeps a line break.
 */
function holdsDescriptionOverLines(
  source: Source,
  statement: ErAccDescrBlockStatement,
): boolean {
  const [start, end] = statement.range
  const opening = findTokensBetween(source, start, end).find(
    (token) => source.text.charAt(token.range[0]) === "{",
  )!
  return (
    textRead(source, start, end).includes("\n") &&
    textRead(source, opening.range[1], end - 1).trim() !== ""
  )
}

/**
 * Whether the printer prints the description block at `statement` on one line:
 * the rewriting before layout (`descriptionFormOf`) or layout
 * (`printAccessibilityLine`) prints it with the `:`. A statement stays after the
 * block on its printed line where the line that the block ends on is kept.
 */
function printsDescriptionOnOneLine(
  source: Source,
  statement: ErAccDescrBlockStatement,
): boolean {
  const [start, end] = statement.range
  const lineStart = lineStartOf(source, start)
  const rewritten = descriptionFormOf(source, statement, lineStart, undefined)
  if (rewritten !== undefined && rewritten.print !== "defer") return true
  return (
    printAccessibilityLine(source, statement, [], {
      start: isErLineKept(source, start) ? lineStart : start,
      keepsFollowing: isErLineKept(source, end - 1),
    }) !== undefined
  )
}

/**
 * Whether the `:` form of the description block that starts at `from`, with its
 * text at `value`, would be read into a `~` word of an attribute on the part of
 * the line from `start`: the block is rewritten before layout, so the rewrite
 * has to start the line that the layout starts after the attribute block
 * (docs/er.md, Multi-line statements). The word ends at a U+2028 or a U+2029.
 * On a line that stays together, `readDescriptionBlock` leaves such a block as
 * written.
 */
export function runsIntoTildeWord(
  source: Source,
  start: number,
  from: number,
  value: Range,
): boolean {
  if (
    source.root.body.type !== "ErDiagram" ||
    source.readsNoTildeWords === true
  ) {
    return false
  }
  const [line] = textRead(source, ...value)
    .replaceAll("\u2029", "\u2028")
    .split("\u2028", 1)
  if (!line.includes("~")) return false
  const word = findTildeWordBefore(source, findTildeWords(source), from)
  return word !== undefined && word.attributeEnd >= start
}

/**
 * The line breaks that the printer takes out unless a `~` word keeps them, in
 * order: those that it takes out of an attribute, of a statement that holds no
 * statement or attribute block, between the braces of an empty attribute block
 * that is printed as `{}`, and before the text of a description block that is
 * printed on one line. `source` is a copy on which no word is read, so the
 * printer answers as it prints where no word keeps anything. An attribute block
 * with attributes and a description over lines that stays a block keep a line
 * break, and what follows a description that takes one line goes to a line of
 * its own, so the break before its `}` stays one in effect.
 */
function findJoinableBreaks(source: Source, items: readonly Node[]): number[] {
  const breaks: number[] = []

  /** Adds the line breaks from `start` to `end` that `takesOut` answers for. */
  function add(
    [start, end]: Range,
    takesOut: (offset: number) => boolean = () => true,
  ): void {
    for (let offset = start; offset < end; offset++) {
      if (
        source.text.charAt(offset) === "\n" &&
        takesOut(offset) &&
        findCoveringRange(source.removed, offset) === undefined &&
        !isInsideToken(source, offset)
      ) {
        breaks.push(offset)
      }
    }
  }

  for (const node of items) {
    if (node.type === "ErAttribute") {
      for (const gap of findJoinedGaps(source, node.range)) add(gap)
      continue
    }
    const classified = classifyErStatement(node)!
    if (classified.kind === "subgraph") continue
    if (
      classified.kind === "entity" &&
      hasAttributeBlock(source, classified.statement)
    ) {
      const { statement } = classified
      if (
        isEmptyAttributeBlock(source, statement) &&
        !keepsEmptyBlockLines(source, statement)
      ) {
        const { opening, closing } = findAttributeBraces(source, statement)
        add([opening.range[1], closing.range[0]])
      }
      continue
    }
    if (
      node.type === "ErAccDescrBlockStatement" &&
      holdsDescriptionOverLines(source, node)
    ) {
      if (printsDescriptionOnOneLine(source, node)) {
        // A block with a text has a value.
        add([node.range[0], node.value!.range[0]])
      }
      continue
    }
    const keptBreaks = findKeptBreaks(source, ...node.range)
    add(node.range, (offset) => !keptBreaks.has(offset))
  }
  return breaks.sort((a, b) => a - b)
}

const wordlessCopies = new WeakMap<Source, Source>()

/**
 * The copy of an ER diagram on which no `~` word keeps anything
 * (`Source.readsNoTildeWords`), made once, for the questions about the printer
 * that finding the words asks itself, directly or for the kept lines. The words
 * are read in ER diagrams only, so any other diagram is returned itself.
 */
export function withoutTildeWords(source: Source): Source {
  if (
    source.root.body.type !== "ErDiagram" ||
    source.readsNoTildeWords === true
  ) {
    return source
  }
  let copy = wordlessCopies.get(source)
  if (copy === undefined) {
    copy = { ...source, readsNoTildeWords: true }
    wordlessCopies.set(source, copy)
  }
  return copy
}

/**
 * The `~` words of `source`, found once. Finding them asks what the printer
 * does where no word keeps anything (`withoutTildeWords`).
 */
function findTildeWords(source: Source): TildeWords {
  let words = tildeWordsBySource.get(source)
  if (words !== undefined) return words
  const items = findNodes(
    source.root,
    (node) => node.type === "ErAttribute" || classifyErStatement(node) !== null,
  )
  const joinable = findJoinableBreaks(withoutTildeWords(source), items)
  const joined = new Set(joinable)
  const ends: number[] = []
  const tildes: number[] = []
  for (let offset = 0; offset < source.text.length; offset++) {
    const character = source.text.charAt(offset)
    if (findCoveringRange(source.removed, offset) !== undefined) continue
    if (character === "~") tildes.push(offset)
    else if (
      (character === "\n" && !joined.has(offset)) ||
      (isLineSeparator(character) && isInsideToken(source, offset))
    ) {
      ends.push(offset)
    }
  }
  const starts: { start: number; attributeEnd: number }[] = []
  for (const node of items) {
    if (node.type !== "ErAttribute") continue
    const { dataType, name, keys, comment } = node
    for (const unit of [dataType, name, ...keys, comment]) {
      if (unit === null) continue
      for (
        let offset = unit.range[0];
        offset < unit.range[1] && !isWhitespace(source.text.charAt(offset));
        offset = skipRemoved(source, offset + 1)
      ) {
        if (source.text.charAt(offset) !== "~") continue
        starts.push({ start: unit.range[0], attributeEnd: node.range[1] })
        break
      }
    }
  }
  words = {
    starts,
    items: items.map(({ range }) => range),
    ends,
    joinable,
    tildes,
  }
  tildeWordsBySource.set(source, words)
  return words
}

/** A unit where a `~` word can start (see `TildeWords`). */
type TildeStart = TildeWords["starts"][number]

/**
 * The unit before `from` whose `~` word can run on past it: the last one that
 * starts before `from`, unless the word ends before `from` however the gaps
 * are printed.
 */
function findTildeWordBefore(
  source: Source,
  { starts, ends }: TildeWords,
  from: number,
): TildeStart | undefined {
  const word = starts[findFirstIndex(starts, ({ start }) => start >= from) - 1]
  return word === undefined || findOffsetFrom(source, ends, word.start) < from
    ? undefined
    : word
}

/**
 * Whether the `~` at `tilde`, which follows the `~` word of `word` with no end
 * of the word between, is on the line that the word is printed on. The lexer
 * reads such a word through the last `~` before a line break, U+2028, or U+2029
 * (diagrams/er.md, The attribute block context). The printed line ends with the
 * attribute that the word starts in. What follows the attribute is on it only
 * where the line that the attribute ends on is kept, and so is the line that
 * the `~` is printed from: that of the start of the attribute or the statement
 * that holds it, whose lines the printer can join.
 */
function isOnLineOfWord(
  source: Source,
  { items }: TildeWords,
  word: TildeStart,
  tilde: number,
  kept?: KeptLines,
): boolean {
  if (tilde < word.attributeEnd) return true
  const item = items[findFirstIndex(items, (range) => range[0] > tilde) - 1]
  const printedFrom = item !== undefined && tilde < item[1] ? item[0] : tilde
  return (
    isErLineKept(source, word.attributeEnd, kept) &&
    isErLineKept(source, printedFrom, kept)
  )
}

/**
 * Whether what stands between `from` and `to`, such as a U+2028 or a U+2029,
 * ends a `~` word of an attribute block of an ER diagram that would run on
 * where a space, or nothing, stands in its place, and so take a `~` that follows
 * it on the printed line (see `isOnLineOfWord`; docs/er.md, Line separators). A
 * line break that the printer takes out does not end the printed line here:
 * whether a `~` word keeps it is asked after this (see `findErTildeBreaks`).
 * `kept` gives the kept lines where they are still being found.
 */
export function separatorEndsTildeWord(
  source: Source,
  from: number,
  to: number,
  kept?: KeptLines,
): boolean {
  if (
    source.root.body.type !== "ErDiagram" ||
    source.readsNoTildeWords === true
  ) {
    return false
  }
  const words = findTildeWords(source)
  const word = findTildeWordBefore(source, words, from)
  if (word === undefined) return false
  const tilde = findOffsetFrom(source, words.tildes, to)
  return (
    tilde < findOffsetFrom(source, words.ends, to) &&
    isOnLineOfWord(source, words, word, tilde, kept)
  )
}

/**
 * Whether the gap from `from` to `to`, which the printer takes out, stays for a
 * `~` word of an ER diagram: a line break of it stays (see
 * `findErTildeBreaks`), or a U+2028 or a U+2029 of it ends a word (see
 * `separatorEndsTildeWord`).
 */
export function gapEndsTildeWord(
  source: Source,
  from: number,
  to: number,
): boolean {
  return (
    findErTildeBreaks(source, from, to).length > 0 ||
    (includesLineSeparator(source.text.slice(from, to)) &&
      separatorEndsTildeWord(source, from, to))
  )
}

/**
 * The line breaks that stay for a `~` word, found once for the kept lines that
 * they are read by.
 */
const tildeBreaksByKeptLines = new WeakMap<KeptLines, readonly number[]>()

/**
 * The line breaks from `start` to `end` of an ER diagram that stay because a `~`
 * word would run on over them, among those that the printer would take out. Each
 * is decided in turn from the first, against the line after it: a word that a
 * line break kept before, or a U+2028 or U+2029 (see `separatorEndsTildeWord`),
 * ends cannot run on (docs/er.md, Multi-line statements). `given` gives the kept
 * lines where they are still being found.
 */
export function findErTildeBreaks(
  source: Source,
  start: number,
  end: number,
  given?: KeptLines,
): readonly number[] {
  if (
    source.root.body.type !== "ErDiagram" ||
    source.readsNoTildeWords === true
  ) {
    return []
  }
  const kept = given ?? completeErKeptLines(source)
  let breaks = tildeBreaksByKeptLines.get(kept)
  if (breaks === undefined) {
    breaks = decideTildeBreaks(source, kept)
    tildeBreaksByKeptLines.set(kept, breaks)
  }
  return breaks.slice(
    findFirstIndex(breaks, (at) => at >= start),
    findFirstIndex(breaks, (at) => at >= end),
  )
}

/** The line breaks of `findErTildeBreaks`, in order. */
function decideTildeBreaks(source: Source, kept: KeptLines): readonly number[] {
  const words = findTildeWords(source)
  const separators: number[] = []
  const lineEnds: number[] = []
  for (let offset = 0; offset < source.text.length; offset++) {
    const character = source.text.charAt(offset)
    if (findCoveringRange(source.removed, offset) !== undefined) continue
    if (isLineSeparator(character)) separators.push(offset)
    if (character === "\n" || isLineSeparator(character)) {
      lineEnds.push(offset)
    }
  }

  /** Whether the character at `offset` is whitespace between tokens. */
  function isGapWhitespace(offset: number): boolean {
    return (
      isWhitespace(source.text.charAt(offset)) && !isInsideToken(source, offset)
    )
  }

  const breaks: number[] = []
  // Where the whitespace around the last line break ends.
  let decided = 0
  for (const at of words.joinable) {
    if (at < decided) continue
    let from = at
    while (isGapWhitespace(from - 1)) from--
    let to = at + 1
    while (to < source.text.length && isGapWhitespace(to)) to++
    decided = to
    const word = findTildeWordBefore(source, words, from)
    if (
      word === undefined ||
      word.start <= (breaks.at(-1) ?? -1) ||
      findOffsetFrom(source, separators, word.start) < from
    ) {
      continue
    }
    const tilde = findOffsetFrom(source, words.tildes, to)
    if (
      tilde < findOffsetFrom(source, lineEnds, to) &&
      isOnLineOfWord(source, words, word, tilde, kept) &&
      !startsLineBetween(source, words, word.attributeEnd, at, kept)
    ) {
      breaks.push(at)
    }
  }
  return breaks
}

/**
 * Whether the printer starts a line between the attribute that a `~` word
 * starts in, which ends at `from`, and the line break at `offset`: an attribute
 * or a statement that starts there on a line that is not kept goes to a line of
 * its own. The word then cannot run on to the break, even over the lines of an
 * empty block or of a description that are taken out before it.
 */
function startsLineBetween(
  source: Source,
  { items }: TildeWords,
  from: number,
  offset: number,
  kept: KeptLines,
): boolean {
  for (
    let index = findFirstIndex(items, (range) => range[0] >= from);
    index < items.length && items[index][0] < offset;
    index++
  ) {
    if (!isErLineKept(source, items[index][0], kept)) return true
  }
  return false
}

/**
 * The lines of an ER diagram that hold a `;` (see
 * `findLinesWithOwnSemicolons`), by line start offset. No `;` separates
 * statements in an ER diagram (diagrams/er.md, Diagram and statements), so
 * every `;` in the diagram is a `;` that ends a `classDef` or `style`
 * statement, one that the line rule ignores, or a character of a token.
 */
export function findErSemicolonLines(source: Source): ReadonlySet<number> {
  const cached = semicolonLinesBySource.get(source)
  if (cached !== undefined) return cached
  const lines = findLinesWithOwnSemicolons(source)
  semicolonLinesBySource.set(source, lines)
  return lines
}

/**
 * Finds the kept lines of an ER diagram, whose statements stay together
 * (docs/er.md, Statements one per line and Semicolons): the lines that hold
 * a `;` (see `findErSemicolonLines`), and the lines of the `accTitle` and
 * `accDescr` statements that keep the first column (see
 * `findAccessibilityLines`). A line that a `;` decides the end of
 * is printed as written (see `findLinesEndedBySemicolon`), and so is a line
 * that a line break would make other statements of (see
 * `findLinesReadByTheirPlace` and `findNumberNameLines`).
 */
export function findErKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const kept = erKeptLinesWith(source, findErPercentDirectionLines(source))
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * The kept lines of an ER diagram where the `%%` direction statements of
 * `percentLines` stay on their lines.
 */
function erKeptLinesWith(
  source: Source,
  percentLines: Iterable<number>,
): KeptLines {
  const accessibilityStarts = new Set(
    findAccessibilityStarts(diagramOf(source).body),
  )
  const lines: KeptLines = {
    joined: new Set([...findErJoinedLines(source), ...percentLines]),
    verbatim: findErVerbatimLines(source),
    ownIndentation: new Set(
      findAccessibilityLines(
        source,
        diagramOf(source).body,
        sharesLinesWithSemicolonOrPercents,
      ).filter((lineStart) => {
        // A line that starts with another statement is indented as any line:
        // an `accTitle` after it is not at the start of the line either way.
        const first = findStructuralToken(source, lineStart)
        return first !== undefined && accessibilityStarts.has(first.range[0])
      }),
    ),
  }
  return {
    ...lines,
    closingsAfterMoved: findClosingsAfterMoved(
      source,
      completeKeptLines(source, lines),
    ),
  }
}

/**
 * The closings that go on lines of their own because the closing right before
 * them moves to one: the line that the moved closing starts holds no `;`, so
 * the closing after it goes to a line of its own as on any such line, and a
 * second formatting changes nothing (docs/er.md, Statements one per line). A
 * closing that the source already puts at the start of its line does not move.
 */
function findClosingsAfterMoved(
  source: Source,
  kept: KeptLines,
): ReadonlySet<number> {
  // By the start of each closing of a block, whether a `}` or an `end` closes it.
  const blocks = new Map(
    findNodes(source.root, (node) => holdsErStatements(source, node)).flatMap(
      (node) => {
        const closing = findTokenEndingBefore(source, node.range[1])
        return closing === undefined
          ? []
          : [[closing.range[0], node.type === "ErSubgraphStatement"] as const]
      },
    ),
  )
  const moved = new Set<number>()
  const found = { ...kept, closingsAfterMoved: moved }
  for (const start of [...blocks.keys()].sort((a, b) => a - b)) {
    const before = findStructuralTokenEndingBefore(source, start)
    if (before === undefined) continue
    const previous = before.range[0]
    const endsBlock = blocks.get(previous)
    if (endsBlock === undefined) continue
    if (
      !isFirstOnItsLine(source, previous) &&
      splitsClosing(source, found, previous, endsBlock ? " " : undefined)
    )
      moved.add(start)
  }
  return moved
}

const wordAcrossLinesBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The lines of the closings that a `~` word runs across, by line start offset.
 * The oldest versions that count read an attribute word from any unit of a
 * block through the last `~` before a line break, U+2028, or U+2029
 * (diagrams/er.md, The attribute block context), so such a word runs across a
 * `}` where that `~` follows it and another stands before that one, after the
 * `{` or the start of the line, outside a comment that runs on from a line
 * above. They accept it only where a `}` after the word closes the block. A
 * change anywhere on such a line can change the word, so it is printed as
 * written (docs/er.md, Statements one per line).
 */
export function findWordAcrossLines(source: Source): ReadonlySet<number> {
  const cached = wordAcrossLinesBySource.get(source)
  if (cached !== undefined) return cached
  // Other diagram types ask too, for the description blocks they read.
  if (source.root.body.type !== "ErDiagram") return new Set()
  const tildes: number[] = []
  const lineEnds: number[] = []
  let lastBrace = 0
  for (let offset = 0; offset < source.text.length; offset++) {
    const character = source.text.charAt(offset)
    if (findCoveringRange(source.removed, offset) !== undefined) continue
    if (character === "~") tildes.push(offset)
    else if (character === "}") lastBrace = offset
    else if (character === "\n" || isLineSeparator(character))
      lineEnds.push(offset)
  }
  const lines = new Set<number>()
  for (const statement of findNodes(
    source.root,
    (node) => node.type === "ErEntityStatement",
  )) {
    if (statement.attributes === null) continue
    const { opening, closing } = findAttributeBraces(source, statement)
    const at = closing.range[0]
    // No word starts inside a comment: the one that runs over lines holds its
    // `~`. A `"` that a word of its own line holds starts none.
    let from = opening.range[0]
    for (const item of statement.attributes) {
      if (item.type !== "ErAttribute" || item.comment === null) continue
      const [start, end] = item.comment.range
      if (
        start < lineStartOf(source, end - 1) &&
        findWordAcross(tildes, lineEnds, from, start) === undefined
      )
        from = end - 1
    }
    const word = findWordAcross(tildes, lineEnds, from, at)
    if (word !== undefined && word < lastBrace) {
      lines.add(lineStartOf(source, at))
    }
  }
  wordAcrossLinesBySource.set(source, lines)
  return lines
}

/**
 * The last `~` of the `~` word that runs across `at` on its line, where the
 * line holds it after `at` and another before it, after `from`; undefined
 * where no word runs across `at`.
 */
function findWordAcross(
  tildes: readonly number[],
  lineEnds: readonly number[],
  from: number,
  at: number,
): number | undefined {
  const next = findFirstIndex(lineEnds, (lineEnd) => lineEnd > at)
  const start = Math.max(from, lineEnds[next - 1] ?? 0)
  const end = lineEnds[next] ?? Infinity
  const last = findFirstIndex(tildes, (tilde) => tilde >= end) - 1
  return tildes[last] > at && tildes[last - 1] > start
    ? tildes[last]
    : undefined
}

/** The joined lines, without those of the direction statements. */
function findErJoinedLines(source: Source): ReadonlySet<number> {
  return new Set([
    ...findErSemicolonLines(source),
    ...findAccessibilityLines(
      source,
      diagramOf(source).body,
      sharesLinesWithSemicolonOrPercents,
    ),
  ])
}

/** The lines of an ER diagram that are printed as written. */
function findErVerbatimLines(source: Source): ReadonlySet<number> {
  return new Set([
    ...findLinesEndedBySemicolon(source),
    ...findLinesReadByTheirPlace(source, diagramOf(source).body),
    ...findNumberNameLines(source),
    ...findAttributeLinesWithTildes(source, diagramOf(source).body),
    ...findWordAcrossLines(source),
  ])
}

/** `findPercentDirectionLines` of an ER diagram. */
export function findErPercentDirectionLines(
  source: Source,
  split: ReadonlySet<number> = new Set(),
): ReadonlySet<number> {
  return new Set(
    findPercentDirectionLines(
      source,
      diagramOf(source).body,
      (percentLines) => {
        const kept = erKeptLinesWith(source, percentLines)
        return {
          rules: erStatementLines(source, kept),
          writtenStretches: (completed) =>
            findErWrittenStretches(
              source,
              completed,
              erStretchRules(source, kept),
            ),
        }
      },
      split,
    ),
  )
}

/**
 * The stretches of the diagram and of its subgraphs that are printed as
 * written with the lines of `kept`.
 */
function findErWrittenStretches(
  source: Source,
  kept: KeptLines,
  rules: ReturnType<typeof erStretchRules>,
): Range[] {
  const diagram = diagramOf(source)
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const stretches = findWrittenStretches(source, kept, rules, {
    statements: diagram.body,
    start: keyword.range[1],
    end: source.text.length,
  })
  for (const subgraph of findNodes(
    diagram,
    (node): node is ErSubgraphStatement => node.type === "ErSubgraphStatement",
  )) {
    appendItems(
      stretches,
      findWrittenStretches(source, kept, rules, {
        statements: subgraph.body,
        start: findSubgraphHeaderEnd(source, subgraph),
        end: findSubgraphEnd(source, subgraph).range[0],
      }),
    )
  }
  return stretches
}

/**
 * The rules of an ER diagram with the lines of `kept` that say where a
 * statement and a stretch end and which statements hold others.
 */
export function erStretchRules(
  source: Source,
  kept: KeptLines,
): Pick<
  BlockRules<ErStatement>,
  | "printedEnd"
  | "holdsStatements"
  | "endsStretchBefore"
  | "printsBlocksAroundVerbatimLines"
  | "printedClosingLines"
> {
  return {
    printedEnd: (statement) => printedErEnd(source, statement, kept),
    holdsStatements: (statement) => holdsErStatements(source, statement),
    // docs/er.md, Attribute blocks and Subgraphs.
    printsBlocksAroundVerbatimLines: true,
    printedClosingLines: splitNumberNameLines(source, kept).alone,
    endsStretchBefore: (statement) =>
      startsBlockAfterJoinedLine(source, statement),
  }
}

/**
 * The end of the printed statement, including the whitespace characters that
 * are no space or tab (`isNameWhitespace`: a U+2028, a U+2029, a U+00A0, and
 * the others) after the `end` of a subgraph, through the last of them before a
 * comment or a directive, or no extension where another statement follows on
 * the line. The block consumes exactly what the closing prints, so a following
 * written gap cannot print them again. `end` followed by a U+2028 is the
 * keyword to the pinned lexer, and one name to a version that counts
 * (docs/er.md, Line separators). A `classDef` or `style` statement ends right
 * before the comment or the directive that follows it on its line, where the
 * gap between them holds a U+2028 or a U+2029 (see
 * `endBeforeTriviaAfterSeparators`), and at the end of its last style where a
 * comment line stands between that and a `;` that is dropped: the block then
 * prints the comment lines as between two statements (docs/er.md, Semicolons
 * at the end of a style statement).
 */
export function printedErEnd(
  source: Source,
  statement: ErStatement,
  kept: KeptLines,
): number {
  const from = statement.range[1]
  if (
    statement.type === "ErStyleStatement" ||
    statement.type === "ErClassDefStatement"
  ) {
    const last = statement.styles.at(-1)
    // A line that is printed as written keeps the character, so the statement
    // does not end before it (docs/er.md, Semicolons at the end of a style
    // statement).
    const line = lineStartOf(source, statement.range[0])
    const separator =
      last === undefined || kept.joined.has(line) || kept.verbatim.has(line)
        ? -1
        : findDroppedSeparator(source, last, from)
    if (separator >= 0 && findCommentAfter(source, separator) !== undefined)
      return separator
    const semicolon = findTokenEndingBefore(source, from)
    if (
      last !== undefined &&
      semicolon?.value === ";" &&
      isDroppedSemicolon(source, semicolon.range[0]) &&
      findTriviaBetween(source, last.range[1], semicolon.range[0]).some(
        (item) => item.type === "Comment",
      )
    )
      return last.range[1]
    return endBeforeTriviaAfterSeparators(source, statement)
  }
  if (statement.type !== "ErSubgraphStatement") return from
  const lineEnd = lineEndOf(source, from)
  let end = from
  for (let position = from; position < lineEnd; position++) {
    position = skipRemoved(source, position)
    if (
      position >= lineEnd ||
      findTriviaAt(source, position)?.type === "Comment"
    )
      break
    const character = source.text.charAt(position)
    if (!isWhitespace(character)) return from
    if (isNameWhitespace(character)) end = position + 1
  }
  return end
}

/**
 * Whether a statement is an entity whose attribute block lies outside the line
 * that a joining region joins, and that stands after another statement on that
 * line: the line up to it is printed as written, and it is printed after the
 * gap before it as written, with its block as any entity does (see
 * `isBlockAfterJoinedLine`).
 */
export function startsBlockAfterJoinedLine(
  source: Source,
  statement: ErStatement,
): boolean {
  return (
    statement.type === "ErEntityStatement" &&
    isBlockAfterJoinedLine(source, statement) &&
    !isFirstOnItsLine(source, statement.range[0])
  )
}

/** The kept lines of each source as `printBlock` takes them, found once. */
const completeKeptLinesBySource = new WeakMap<Source, KeptLines>()

/** Whether the line that holds `offset` is a kept line of the ER diagram. */
export function isErLineKept(
  source: Source,
  offset: number,
  kept: KeptLines = completeErKeptLines(source),
): boolean {
  const line = lineStartOf(source, offset)
  return kept.joined.has(line) || kept.verbatim.has(line)
}

/** The completed kept lines of an ER diagram, found once per source. */
function completeErKeptLines(source: Source): KeptLines {
  let kept = completeKeptLinesBySource.get(source)
  if (kept === undefined) {
    kept = completeKeptLines(source, findErKeptLines(source))
    completeKeptLinesBySource.set(source, kept)
  }
  return kept
}

/** The offsets of the `~` inside the attribute blocks of each source. */
const attributeTildesBySource = new WeakMap<Source, readonly number[]>()

/**
 * Whether a `~` that mermaid.js reads inside an attribute block stands before
 * `offset` on its line. The oldest version that counts reads the text after
 * such a `~` with a rule that takes the longer, the longer the line is; a `~`
 * in a name in quotes, in a directive, or in a comment is no such `~`
 * (docs/er.md, Attribute blocks).
 */
export function holdsAttributeTildeBefore(
  source: Source,
  offset: number,
): boolean {
  let tildes = attributeTildesBySource.get(source)
  if (tildes === undefined) {
    tildes = findAttributeTildes(source, diagramOf(source).body)
    attributeTildesBySource.set(source, tildes)
  }
  const line = lineStartOf(source, offset)
  return tildes.some((tilde) => line <= tilde && tilde < offset)
}

/** The offset of the first `~` that mermaid.js reads in each attribute item. */
function findAttributeTildes(
  source: Source,
  statements: readonly ErStatement[],
): number[] {
  const tildes: number[] = []
  for (const statement of statements) {
    if (statement.type === "ErSubgraphStatement") {
      appendItems(tildes, findAttributeTildes(source, statement.body))
    }
    if (statement.type !== "ErEntityStatement" || statement.attributes === null)
      continue
    for (const item of statement.attributes) {
      const tilde = indexOfTilde(source, item.range[0], item.range[1])
      if (tilde !== -1) tildes.push(tilde)
    }
  }
  return tildes
}

/** The body of the ER diagram of a source. */
function diagramOf(
  source: Source,
): Extract<Source["root"]["body"], { type: "ErDiagram" }> {
  const { body } = source.root
  if (body.type !== "ErDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-ER diagram")
  }
  return body
}

/**
 * The lines of the statements that mermaid.js reads as they stand on their
 * line, which the formatter prints as written:
 *
 * - A statement that starts with a whitespace character that is no space or
 *   tab (a U+2028, a U+2029, a U+00A0, a U+3000, and the others of
 *   `isNameWhitespace`), with following statements,
 *   where a version that counts reads the text from the
 *   end of the whitespace as a `class` statement or a direction line (see
 *   `findLineReadAsKeywordByOlderVersions`): the character belongs to the
 *   first name to the pinned lexer, and a version that counts reads it as
 *   whitespace. `class A a` can continue across line feeds after whitespace
 *   (see `findErClassNameGaps`), and
 *   `A direction LR` is a direction line, which has no entity `A`; on lines
 *   of their own, the statements are a keyword alone, which it rejects, and
 *   an entity and a direction line.
 * - The lines of an attribute block with a `~` that a version that counts
 *   reads from the start of an attribute (see `findAttributeLinesWithTildes`).
 * - The `subgraph` keyword with a character outside ASCII, or a U+2028 or
 *   U+2029, between it and its name: the keyword ends there to the pinned
 *   lexer, and a version that counts reads one name (`subgraphé` is the
 *   keyword and the name `é`). The statement after an `end` that stands
 *   so stays on its line (see `followsEndAsOneName`).
 */
function findLinesReadByTheirPlace(
  source: Source,
  statements: readonly ErStatement[],
): number[] {
  const lines: number[] = []
  for (const [index, statement] of statements.entries()) {
    const keptLine = findLineReadAsKeywordByOlderVersions(
      source,
      statements,
      index,
    )
    if (keptLine !== null) lines.push(keptLine)
    if (
      becomesCommentLineOnItsOwnLine(source, statement.range[0]) ||
      startsWithSeparatorBeforeMore(source, statement)
    ) {
      lines.push(lineStartOf(source, statement.range[0]))
    }
    if (statement.type === "ErSubgraphStatement") {
      if (followsSplitKeyword(source, statement.id.range[0])) {
        lines.push(lineStartOf(source, statement.range[0]))
      }
      appendItems(lines, findLinesReadByTheirPlace(source, statement.body))
    }
  }
  return lines
}

/**
 * The lines of the entity statements named by a whole number alone that mermaid.js
 * reads as they stand on their line, which are verbatim:
 *
 * - An entity `1` with a letter, a digit, `_`, or a quote right after it,
 *   touching, or after a directive that touches it: the next statement, or the
 *   `end` of the subgraph that it closes. `1a` is the entities `1` and `a`,
 *   while `1` and a letter on two lines, or with whitespace between them, are
 *   the cardinality `only-one` and a name (diagrams/er.md, The cardinalities,
 *   numbers, and relationship lines, rule 11), so the statements cannot be
 *   split into lines of their own (docs/er.md, Statements one per line).
 * - An entity named by another whole number, with a character right after it
 *   that continues a name: `2a` is the entities `2` and `a` to the pinned
 *   lexer, and one name to a version that counts.
 */
function findNumberNameLines(source: Source): readonly number[] {
  return findNodes(
    source.root.body,
    (node) =>
      node.type === "ErEntityStatement" &&
      isNameAlone(node) &&
      node.name.type === "ErIdentifier" &&
      (node.name.name === "1"
        ? startsLikeRuleEleven(source, node.range[1])
        : isWholeNumber(node.name.name) &&
          continuesName(
            source.text.charAt(skipRemoved(source, node.range[1])),
          )),
  ).map((node) => lineStartOf(source, node.range[0]))
}

const numberNameLinesByKept = new WeakMap<KeptLines, NumberNameLines>()

/** The lines of `splitNumberNameLines`. */
interface NumberNameLines {
  readonly alone: ReadonlySet<number>
  readonly otherwiseKept: ReadonlySet<number>
}

/**
 * The lines of `findNumberNameLines` apart from the lines that something else
 * keeps. `alone` are those of them that nothing else keeps: a block that closes
 * on one is printed as a block, since the statements of the line stay together
 * on it as on any line (docs/er.md, Attribute blocks), and its runs of spaces
 * and tabs are one space. `otherwiseKept` are the lines, of a number name or
 * not, that are kept by `kept.joined`, which holds the lines of a `;` that
 * stays, by a reason of `findErVerbatimLines` other than a number name, or by
 * a comment region or a directive that is not closed and joins the next line to
 * them, and the lines of a number name that hold a `;`, which stays with them.
 */
function splitNumberNameLines(
  source: Source,
  kept: KeptLines,
): NumberNameLines {
  const cached = numberNameLinesByKept.get(kept)
  if (cached !== undefined) return cached
  const otherwiseKept = new Set([
    ...kept.joined,
    ...findLinesKeptByOtherReasons(source),
    ...[...source.removedLineFeeds].map((at) => lineStartOf(source, at)),
    ...source.joiningRegions.flatMap(({ comment, end }) => [
      lineStartOf(source, comment.range[0]),
      lineStartOf(source, end),
    ]),
    ...findTriviaBetween(source, 0, source.text.length)
      .filter((item) => item.type === "Directive" && !item.closed)
      .map((item) => lineStartOf(source, item.range[0])),
  ])
  const alone = new Set<number>()
  // One search per line, however many number names it holds.
  for (const line of new Set(findNumberNameLines(source))) {
    if (source.text.slice(line, lineEndOf(source, line)).includes(";"))
      otherwiseKept.add(line)
    else if (!otherwiseKept.has(line)) alone.add(line)
  }
  const lines = { alone, otherwiseKept }
  numberNameLinesByKept.set(kept, lines)
  return lines
}

/**
 * The lines of `findNumberNameLines` that neither a `;` nor another reason of
 * `findErVerbatimLines` keeps, whether or not a comment region or a directive
 * joins the next line to them. The number name keeps only the statements of
 * such a line together, so the two lines of an empty block still become `{}`
 * (docs/er.md, Attribute blocks).
 */
export function findLinesKeptOnlyForNumberNames(
  source: Source,
): ReadonlySet<number> {
  const others = new Set(findLinesKeptByOtherReasons(source))
  return new Set(
    findNumberNameLines(source).filter(
      (line) =>
        !others.has(line) &&
        !source.text.slice(line, lineEndOf(source, line)).includes(";"),
    ),
  )
}

/** The lines that `findErVerbatimLines` keeps for no number name and no `;`. */
function findLinesKeptByOtherReasons(source: Source): number[] {
  const { body } = diagramOf(source)
  return [
    ...findLinesEndedBySemicolon(source),
    ...findLinesReadByTheirPlace(source, body),
    ...findAttributeLinesWithTildes(source, body),
    ...findWordAcrossLines(source),
  ]
}

/**
 * The words that stand side by side in a keyword of several words, which
 * mermaid.js reads as one only with exactly one space between them
 * (diagrams/er.md, Keywords and what follows them).
 */
const wordsSideBySideInKeywords: readonly (readonly [string, string])[] = [
  ["only", "one"],
  ["zero", "or"],
  ["one", "or"],
  ["or", "zero"],
  ["or", "one"],
  ["or", "more"],
  ["or", "many"],
  ["optionally", "to"],
]

/**
 * Whether mermaid.js may read a keyword from `before` and `after` with one
 * space between them. A keyword ends where a word does, so `more-x` starts
 * with one.
 */
function mayMakeKeyword(before: string, after: string): boolean {
  return wordsSideBySideInKeywords.some(
    ([first, second]) =>
      before === first &&
      after.startsWith(second) &&
      !isWordCharacter(after[second.length]),
  )
}

/**
 * Prints each run of spaces and tabs between two units of a line that stays for
 * a number name alone as one space, except between two words that would make a
 * keyword (docs/er.md, Statements one per line).
 */
export function findErNumberLineRespellings(
  source: Source,
  map: Map<number, Respelling>,
): void {
  const { alone, otherwiseKept } = splitNumberNameLines(
    source,
    findErKeptLines(source),
  )
  if (alone.size === 0) return
  const tokens = findTokensBetween(source, 0, source.text.length)
  const trivia = findTriviaBetween(source, 0, source.text.length)
  // The subgraphs whose `end` line something else keeps, in the order of the
  // source: the runs of the lines in them stay too.
  const keptSubgraphs = findNodes(
    source.root,
    (node) =>
      node.type === "ErSubgraphStatement" &&
      otherwiseKept.has(lineStartOf(source, node.range[1])),
  ).map((node) => node.range)
  let subgraph = 0
  let keptEnd = 0
  const classNameGaps = findErClassNameGaps(source)
  // mermaid.js removes directives before it reads, so the words beside a gap
  // are the ones beside it without them.
  const words = tokens.filter((token) => token.type !== "Directive")

  /** The word of a token as mermaid.js reads it, in lower case. */
  function readWordAt(token: Token): string {
    return toAsciiLowerCase(textRead(source, ...token.range))
  }

  const units = [...tokens, ...trivia].sort((a, b) => a.range[0] - b.range[0])
  let next = 0
  for (let index = 1; index < units.length; index++) {
    const from = units[index - 1].range[1]
    const to = units[index].range[0]
    const gap = source.text.slice(from, to)
    if (gap === " " || gap === "" || ![...gap].every(isSpaceOrTab)) continue
    while (
      subgraph < keptSubgraphs.length &&
      keptSubgraphs[subgraph][0] <= from
    )
      keptEnd = Math.max(keptEnd, keptSubgraphs[subgraph++][1])
    if (from < keptEnd || !alone.has(lineStartOf(source, from))) continue
    while (next < words.length && words[next].range[0] < to) next++
    const before = words[next - 1]
    const after = words.at(next)
    if (after !== undefined) {
      if (classNameGaps.has(after.range[0])) continue
      // A word that is printed as a symbol makes no keyword.
      if (
        !map.has(before.range[0]) &&
        !map.has(after.range[0]) &&
        mayMakeKeyword(readWordAt(before), readWordAt(after))
      )
        continue
    }
    map.set(from, { end: to, text: " " })
  }
}

/**
 * The lines of an attribute block that hold several attributes, one of which
 * starts before a pair of `~`. The oldest version that counts reads the `~` of
 * a generic type with the rule `(.*?)[~](.*?)*[~]`, which starts at the
 * attribute and runs on over the rest of the line to the second `~`, so
 * ` int a List~int~ b` is the attribute `int a List~int~` and `b` there, and
 * the attributes `int a` and `List~int~ b` when they stand on lines of their
 * own. The rule reads an attribute whose own type holds the pair as it is
 * (`List~int~ a`) (docs/er.md, Attribute blocks).
 */
function findAttributeLinesWithTildes(
  source: Source,
  statements: readonly ErStatement[],
): number[] {
  const lines: number[] = []
  for (const statement of statements) {
    if (statement.type === "ErSubgraphStatement") {
      appendItems(lines, findAttributeLinesWithTildes(source, statement.body))
    }
    if (statement.type !== "ErEntityStatement" || statement.attributes === null)
      continue
    const attributes = statement.attributes.filter(
      (item) => item.type === "ErAttribute",
    )
    for (const attribute of attributes) {
      const line = lineStartOf(source, attribute.range[0])
      const lineEnd = lineEndOf(source, attribute.range[0])
      const first = indexOfTilde(source, attribute.range[0], lineEnd)
      const second =
        first === -1 ? -1 : indexOfTilde(source, first + 1, lineEnd)
      const onLine = attributes.filter(
        (other) => lineStartOf(source, other.range[0]) === line,
      )
      if (
        onLine.length > 1 &&
        second !== -1 &&
        second < lineEnd &&
        second >= attribute.dataType.range[1]
      ) {
        lines.push(line)
      }
    }
  }
  return lines
}

/**
 * The offset of the first `~` from `from` to the end of the line at `to` that
 * mermaid.js reads, or -1: removed characters do not supply a tilde.
 */
function indexOfTilde(source: Source, from: number, to: number): number {
  let position = from
  while (position < to) {
    position = skipRemoved(source, position)
    if (position >= to) break
    if (source.text[position] === "~") return position
    position++
  }
  return -1
}

/**
 * The line to print as written for the statement at `index`, which starts
 * with a whitespace character (`isNameWhitespace`) that a version that counts
 * reads as whitespace, or null where the statements on lines of their own are
 * read as the line is.
 * The keyword rules of that version start where the whitespace ends, with the
 * directives removed:
 *
 * - `class` followed by a character that is no letter, digit, or `_` is the
 *   keyword, and `class A a` is one statement. It needs two names after the
 *   keyword, and a statement of a name alone is one name (`classé` is the
 *   keyword and the name `é`), so `class A` is rejected whether it stands on
 *   one line or on two. The line of the statement is the one to keep.
 * - The rule of the direction line takes the run up to the next line
 *   terminator that holds `direction`, whitespace, and a direction
 *   (`holdsDirection`), so `A direction LR` is a direction line with no entity
 *   `A`, while on lines of their own `A` is an entity. When the statement
 *   after the first is a direction line, whose `direction` is out of the reach
 *   of the rule once it stands on a line of its own, the line of the first is
 *   the one to keep. When `direction` ends the first statement, the whitespace
 *   before the direction may hold a line feed, so a line of the entity
 *   `direction` and a line of the entity `LR` are the same direction line; the
 *   line that holds the value is read differently only where a statement
 *   follows the value on it, which the rule takes into the direction line and
 *   which stands on a line of its own otherwise, and that line is the one to
 *   keep.
 */
function findLineReadAsKeywordByOlderVersions(
  source: Source,
  statements: readonly ErStatement[],
  index: number,
): number | null {
  const statement = statements[index]
  if (!isNameWhitespace(source.text.charAt(statement.range[0]))) return null
  const start = skipWhitespaceOnLine(source, statement.range[0])
  // A separator that whitespace follows is a name of its own, and the
  // keyword after the whitespace is read the same by every version.
  if (start >= statement.range[1]) return null
  const line = lineStartOf(source, statement.range[0])
  const followers = statements.slice(index + 1, index + 3)
  const own = textRead(source, start, statement.range[1])
  if (toAsciiLowerCase(readWord(own, 0)) === "class") {
    return followers[0] !== undefined &&
      findErClassNameGaps(source).has(followers[0].range[0])
      ? line
      : null
  }
  if (
    !holdsDirection(source, {
      range: [start, lineEndOf(source, start)],
      text: null,
    })
  )
    return null
  const [first, second] = followers
  if (
    first?.type === "ErDirectionStatement" &&
    lineStartOf(source, first.range[0]) === line
  )
    return line
  const valueLine =
    first === undefined ? null : lineStartOf(source, first.range[0])
  return second !== undefined &&
    valueLine === lineStartOf(source, second.range[0])
    ? valueLine
    : null
}

/**
 * The offset of the first character from `offset` on that is no whitespace
 * and no directive, or of the line feed that ends the line.
 */
function skipWhitespaceOnLine(source: Source, offset: number): number {
  let start = offset
  for (;;) {
    start = skipRemoved(source, start)
    const character = source.text.charAt(start)
    if (
      character === "" ||
      character === "\n" ||
      character === "\r" ||
      !isWhitespace(character)
    )
      return start
    start++
  }
}

/**
 * Whether the first entity of a statement is named by whitespace characters
 * only (a U+2028, a U+2029, a U+00A0, a U+3000, and the others of
 * `isNameWhitespace`), after another statement on its line, and the statement
 * goes on after the name: an attribute block, an alias, a CSS class, or a
 * relationship (`"Alpha"`, the character, and `{ int x }`). The oldest versions
 * that count read the character as whitespace and the rest as part of the
 * statement before it, so the rest cannot start a line of its own there, and
 * printing the statement on a line of its own gives a text that they reject
 * (docs/er.md, Statements one per line). A name that stands alone is no such
 * statement, and a name of the character and other characters (`LR`) starts a
 * line there.
 */
function startsWithSeparatorBeforeMore(
  source: Source,
  statement: ErStatement,
): boolean {
  const name =
    statement.type === "ErEntityStatement"
      ? statement.name
      : statement.type === "ErRelationshipStatement"
        ? statement.left.name
        : undefined
  return (
    name !== undefined &&
    isNameWhitespace(source.text.charAt(name.range[0])) &&
    [...source.text.slice(...name.range)].every(isWhitespace) &&
    !isNameAlone(statement) &&
    !isFirstOnItsLine(source, name.range[0])
  )
}

/** Whether the statement is an entity written by its name alone. */
function isNameAlone(
  statement: ErStatement,
): statement is Extract<ErStatement, { type: "ErEntityStatement" }> {
  return (
    statement.type === "ErEntityStatement" &&
    statement.alias === null &&
    statement.cssClasses.length === 0 &&
    statement.attributes === null
  )
}

/**
 * Whether a character is a whitespace character that a name of the statement
 * context may start with: every one but a space, a tab, and a line break
 * (diagrams/er.md, Whitespace). The pinned lexer reads it as part of a name,
 * and the oldest versions that count read it as whitespace.
 */
export function isNameWhitespace(character: string): boolean {
  return (
    character !== "" &&
    isWhitespace(character) &&
    character !== " " &&
    character !== "\t" &&
    character !== "\n" &&
    character !== "\r"
  )
}

/** The letters, digits, and `_` that start at `offset`. */
function readWord(text: string, offset: number): string {
  let end = offset
  while (end < text.length && isWordCharacter(text.charAt(end))) end++
  return text.slice(offset, end)
}

/** Whether the text is a whole number: ASCII digits and nothing else. */
function isWholeNumber(text: string): boolean {
  return [...text].every((c) => c >= "0" && c <= "9")
}

/**
 * Whether a character continues a name to a version that counts: an ASCII
 * letter, `_`, `-`, `*`, or a character outside ASCII, a U+2028 and a U+2029
 * included.
 */
function continuesName(character: string): boolean {
  return (
    character !== "" &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      character === "_" ||
      character === "-" ||
      character === "*" ||
      character > "\u007f")
  )
}

/**
 * Whether the name that starts at `nameStart` follows the keyword `end` or
 * `subgraph` so that a version that counts reads both as one name: a whitespace
 * character that is no space or tab (`isNameWhitespace`: a U+2028, a U+2029, a
 * U+00A0, and the others) stands between them, or a character outside ASCII
 * touches the keyword.
 * The pinned lexer ends the keyword there (docs/er.md, Statements one per
 * line). The directives between them are left out, since mermaid.js removes
 * them before it reads the text.
 */
export function followsSplitKeyword(
  source: Source,
  nameStart: number,
): boolean {
  const keyword = findStructuralTokenEndingBefore(source, nameStart)
  if (
    keyword?.type !== "Keyword" ||
    !["end", "subgraph"].includes(toAsciiLowerCase(keyword.value))
  )
    return false
  const gap = textRead(source, keyword.range[1], nameStart)
  return (
    [...gap].some(isNameWhitespace) ||
    (gap === "" && source.text.charAt(nameStart) > "\u007f")
  )
}

/**
 * Whether an ASCII letter, an ASCII digit, `_`, `"`, or `'` stands at
 * `offset`, after the directives that start there: mermaid.js removes the
 * directives before it reads the text, so they do not separate what lies
 * before them from what lies after them.
 */
function startsLikeRuleEleven(source: Source, offset: number): boolean {
  const character = source.text[skipRemoved(source, offset)]
  return (
    character !== undefined &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      (character >= "0" && character <= "9") ||
      character === "_" ||
      character === '"' ||
      character === "'")
  )
}

/**
 * The lines of the `accTitle` and `accDescr` statements whose first printed
 * line holds `direction`, followed by whitespace and a direction. The lexer
 * tries the rule of a direction line before the rules of the other
 * statements, but after the rules of `accTitle` and `accDescr`
 * (diagrams/er.md, The statement context): at the first column,
 * `accTitle: direction LR` is a title, while after an indentation, the line
 * is a direction line with the text `accTitle:` before it. So the statement
 * keeps the first column that it was written at (docs/er.md, Accessibility
 * statements). The first printed line is the one that the printer makes: the
 * text of `accTitle:` or `accDescr:` is brought to the line of the `:`
 * (docs/er.md, Multi-line statements), and the other statements start with
 * their first line as written.
 */
function findAccessibilityLines(
  source: Source,
  statements: readonly ErStatement[],
  sharesLines: typeof sharesLinesWithSemicolonOrPercents,
): number[] {
  const lines: number[] = []
  for (const statement of statements) {
    if (statement.type === "ErSubgraphStatement") {
      appendItems(
        lines,
        findAccessibilityLines(source, statement.body, sharesLines),
      )
    } else if (
      isAccessibilityStatement(statement) &&
      !startsWithBraceAlone(source, statement) &&
      holdsDirection(source, directionStatementOf(source, statement)) &&
      // A statement that the printer brings to its `:` at the first column
      // of a line of its own needs no line kept as written.
      (!isDirectionBroughtToTheColon(source, statement) ||
        sharesLines(source, statement))
    ) {
      lines.push(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}

/** Where the statements of `accTitle` and `accDescr` start, in subgraphs too. */
function findAccessibilityStarts(statements: readonly ErStatement[]): number[] {
  return statements.flatMap((statement) => {
    if (statement.type === "ErSubgraphStatement") {
      return findAccessibilityStarts(statement.body)
    }
    return isAccessibilityStatement(statement) ? [statement.range[0]] : []
  })
}

/** The statements of `accTitle` and `accDescr`, the ones that can hold a direction. */
function isAccessibilityStatement(statement: ErStatement): statement is Extract<
  ErStatement,
  {
    type:
      "ErAccTitleStatement" | "ErAccDescrStatement" | "ErAccDescrBlockStatement"
  }
> {
  return (
    statement.type === "ErAccTitleStatement" ||
    statement.type === "ErAccDescrStatement" ||
    statement.type === "ErAccDescrBlockStatement"
  )
}

/**
 * Whether the statement is a block whose braces go on lines of their own: its
 * first printed line is `accDescr {` alone, which holds no direction, and the
 * lines after it are text of the block.
 */
function startsWithBraceAlone(source: Source, statement: ErStatement): boolean {
  // An ER block that the parser accepts is closed.
  return (
    statement.type === "ErAccDescrBlockStatement" &&
    // An ER `end` after the `}` of a description block stays on a line that
    // holds a `;` (`keptClosingJoin`). The kept lines are being found here, so
    // they are not asked for.
    putsBracesOnOwnLines(source, { ...statement, closed: true }, () => false)
  )
}

/** What `holdsDirection` reads of an `accTitle` or `accDescr` statement. */
function directionStatementOf(
  source: Source,
  statement: Extract<
    ErStatement,
    {
      type:
        | "ErAccTitleStatement"
        | "ErAccDescrStatement"
        | "ErAccDescrBlockStatement"
    }
  >,
): Parameters<typeof holdsDirection>[1] {
  return {
    range: [statement.range[0], lineEndOf(source, statement.range[1])],
    text:
      statement.type === "ErAccDescrBlockStatement" ||
      holdsStatementAfter(source, statement.range[1])
        ? null
        : statement.value.value,
    valueStart:
      statement.type === "ErAccDescrBlockStatement"
        ? undefined
        : statement.value.range[0],
  }
}

/**
 * Whether the printer brings the text of a statement to the `:` and the line
 * then holds a direction, which the written line does not. The statement then
 * starts at the first column: at the first column `accTitle: direction LR` is
 * a title, as the statement is read when its text stands on a later line,
 * while after an indentation it is a direction line (see
 * `findAccessibilityLines`).
 */
export function isDirectionBroughtToTheColon(
  source: Source,
  statement: ErStatement,
): boolean {
  return (
    isAccessibilityStatement(statement) &&
    !startsWithBraceAlone(source, statement) &&
    holdsDirectionOnlyWhenJoined(
      source,
      directionStatementOf(source, statement),
    )
  )
}
