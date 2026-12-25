import { appendItems } from "./collections.ts"
import type {
  FlowchartAccDescrBlockStatement,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  Token,
} from "@mmd-toolkit/ast"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  ignoredSemicolonsOfSeparatedLine,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findTokenStartingAt,
  isWhitespace,
  textRead,
} from "./source.ts"

import {
  findStyleLinesWithLineSeparators,
  findLinesAfterWords,
  findLinesAfterEmptyStyle,
  findDirectionTextLines,
  findLinesBeforeDirectionStatement,
  textUpToLastWord,
  findWordEnd,
  endsWithWordReadWithLineBreaks,
} from "./graph-kept-lines.ts"

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * Words after which the lexer reads the whitespace that follows, line
 * breaks included, with the word (diagrams/flowchart.md, The statement
 * context, Click and callbacks, and Subgraphs). After one of them, a line
 * break does not separate statements the way a `;` does: `accTitle ; :` is
 * the vertices `accTitle` and `:`, while `accTitle` and `:` on two lines is
 * an accessibility title, and `A-->direction; TB` becomes a direction
 * statement. After `click`, a line break makes it a `click` unit, which may
 * only start a click statement (known-divergences/click-reserved-word.md):
 * `A-->click; B` is accepted, and `A-->click` and `B` on two lines are
 * rejected. `end` takes the line break in a subgraph name and in the text of
 * a style: `subgraph Front end ;` has members, and `subgraph Front end` and
 * `A` on two lines has the name `Front end`, a line feed, and `A`.
 */
const wordsReadWithLineBreaks: readonly string[] = [
  "accTitle",
  "accDescr",
  "click",
  "call",
  "href",
  "end",
]

/** Finds the kept lines of a flowchart. */
export function findFlowchartKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const { root } = source
  if (root.body.type !== "FlowchartDiagram") {
    throw new Error("prettier-plugin-mmd: kept lines of a non-flowchart")
  }
  const statements = root.body.body
  const directionText = findDirectionTextLines(source, statements)
  const joined = new Set([
    ...findLinesWithOwnSemicolons(source),
    ...findLinesAfterWords(source, statements, wordsReadWithLineBreaks),
    ...findLinesAfterEmptyStyle(source, statements),
    ...findLinesOfSubgraphBlocks(source, statements),
  ])
  const verbatim = new Set([
    ...directionText,
    ...findStyleLinesWithLineSeparators(source, statements),
    ...findLinesEndedBySemicolon(source),
    ...findLinesOfPercentStatements(source, statements),
  ])
  const beforeDirection = findLinesBeforeDirectionStatement(
    source,
    statements,
    { joined, verbatim },
  )
  const kept: KeptLines = {
    joined,
    verbatim,
    ownIndentation: new Set([...directionText, ...beforeDirection]),
  }
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * The `;` that follows the name of a subgraph without a title on a later line,
 * when the name ends with one of `wordsReadWithLineBreaks`: the word reads the
 * line break after it, so the `;` still ends the name, and without it the
 * next line would be read as part of the name (`subgraph a end`, a line
 * break, `;`, and `B`: the name is `a end`, while without the `;` it holds a
 * line break and `B`). The `;` is kept where it is, with the whitespace
 * before it as written, as part of the `subgraph` line. A `;` that is a
 * statement of its own, as after the name `a accTitle`, is printed as one.
 */
export function findSemicolonOnLaterLine(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): Token | undefined {
  if (subgraph.title !== null) return undefined
  const { range } = subgraph.name
  const text = textUpToLastWord(source, range)
  if (!endsWithWordReadWithLineBreaks(text, wordsReadWithLineBreaks))
    return undefined
  const { tokens } = source.root
  let after = findFirstIndex(tokens, (token) => token.range[0] >= range[1])
  while (tokens[after]?.type === "Directive") after++
  const separator = tokens[after]
  if (separator?.value !== ";" || separator.range[0] >= subgraph.range[1]) {
    return undefined
  }
  const isStatement = subgraph.body.some(
    (statement) =>
      statement.type === "FlowchartEmptyStatement" &&
      statement.range[0] === separator.range[0],
  )
  if (isStatement) return undefined
  const between = textRead(
    source,
    findWordEnd(source, range),
    separator.range[0],
  )
  return between.includes("\n") || between.includes("\r")
    ? separator
    : undefined
}

/**
 * The lines of the empty description blocks that follow the name of a
 * subgraph without a title on its line, with the line of the `subgraph`: the
 * blocks stay on that line as written, apart from those that move to lines of
 * their own (see `movesHeaderBlocks`). The blocks read no token, so for
 * mermaid.js the whitespace around them, and the `;` that follows them, belong
 * to the name, and the line break after the header is hidden by whitespace
 * that ends it: with the blocks on a line of their own, `subgraph S`, a space,
 * `accDescr {}`, a space, a `;`, and a directive is read as `subgraph S` and
 * the vertex `;` (diagrams/flowchart.md, Subgraphs; ast/flowchart.md,
 * FlowchartSubgraphStatement).
 */
function findLinesOfSubgraphBlocks(
  source: Source,
  statements: readonly FlowchartStatement[],
): number[] {
  const lines: number[] = []
  for (const statement of statements) {
    if (statement.type !== "FlowchartSubgraphStatement") continue
    appendItems(lines, findLinesOfSubgraphBlocks(source, statement.body))
    const blocks = findHeaderBlocks(source, statement)
    if (blocks.length === 0) continue
    lines.push(lineStartOf(source, statement.range[0]))
    appendItems(
      lines,
      blocks.map((block) => lineStartOf(source, block.range[1] - 1)),
    )
  }
  return lines
}

/**
 * The empty description blocks that stay on the line of the header: those of
 * the run after the name (see `findBlockRun`), unless they are printed on
 * lines of their own (see `movesHeaderBlocks`).
 */
export function findHeaderBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): FlowchartAccDescrBlockStatement[] {
  return movesHeaderBlocks(source, subgraph)
    ? []
    : findBlockRun(source, subgraph)
}

/**
 * Whether the empty description blocks after the name move to lines of their
 * own: the header, which ends at its first `;`, holds nothing from the end of
 * the name outside the blocks, so mermaid.js reads the name alone
 * (docs/flowchart.md, Subgraph header). Whitespace that only a line break
 * follows does not count.
 */
export function movesHeaderBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  const blocks = findBlockRun(source, subgraph)
  if (blocks.length === 0) return false
  // The range of the name runs over the whitespace after it.
  const { range } = subgraph.name
  let offset = range[0] + source.text.slice(...range).trimEnd().length
  let header = ""
  for (const block of blocks) {
    header += textRead(source, offset, block.range[0])
    offset = block.range[1]
  }
  // Whitespace that only the line break follows is read as the line break.
  header += textRead(source, offset, lineEndOf(source, offset)).trimEnd()
  return header === "" || header.startsWith(";")
}

/** What `separatorsChangeLineRule` found for each line, of each source. */
const separatorLinesBySource = new WeakMap<Source, Map<number, boolean>>()

/**
 * Whether a space in place of the U+2028 and U+2029 of the line of `offset`
 * would change which `;` the line rule ignores, so that they stay
 * (docs/flowchart.md, Semicolons). The line is read as it is printed, without
 * the `end` that moves to a line of its own. A `;` that only ends the
 * statement it touches, the last one of the line, does not count: the rule
 * reads the same statements with it and without it.
 */
export function separatorsChangeLineRule(
  source: Source,
  offset: number,
): boolean {
  const first = lineStartOf(source, offset)
  let found = separatorLinesBySource.get(source)
  if (found === undefined) {
    found = new Map()
    separatorLinesBySource.set(source, found)
  }
  let changes = found.get(first)
  if (changes === undefined) {
    const { asRead, asSpaces } = ignoredSemicolonsOfSeparatedLine(
      source,
      first,
      findMovedEndStart(source, first),
    )
    changes =
      findCountedSemicolons(source, asRead).join() !==
      findCountedSemicolons(source, asSpaces).join()
    found.set(first, changes)
  }
  return changes
}

/**
 * The `;` among those that the line rule ignores whose being ignored changes
 * what the line holds (see `separatorsChangeLineRule`).
 */
function findCountedSemicolons(
  source: Source,
  semicolons: readonly number[],
): number[] {
  return semicolons.filter(
    (semicolon) =>
      isMoreThanTerminator(source, semicolon) ||
      !endsStatementsOfLine(source, semicolon),
  )
}

/**
 * Where the printed line that starts at `first` ends: before the first `end`
 * that only `;`, directives, and `end` follow, which is printed on a line of
 * its own, or else at the end of the line.
 */
function findMovedEndStart(source: Source, first: number): number {
  const { tokens } = source.root
  const lineEnd = lineEndOf(source, first)
  let moved = lineEnd
  for (
    let index =
      findFirstIndex(tokens, (token) => token.range[0] >= lineEnd) - 1;
    index >= 0 && tokens[index].range[0] >= first;
    index--
  ) {
    const { type, value, range } = tokens[index]
    if (value === "end") moved = range[0]
    else if (type !== "Directive" && value !== ";") break
  }
  return moved
}

/** The `;` of `isMoreThanTerminator` in each source, found once. */
const meaningfulSemicolonsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * Whether the `;` at `offset` is more than the end of the statement before it:
 * a statement of its own in a subgraph, which lists it among its members, or
 * the `;` after the empty description blocks of a subgraph header.
 */
function isMoreThanTerminator(source: Source, offset: number): boolean {
  let semicolons = meaningfulSemicolonsBySource.get(source)
  if (semicolons === undefined) {
    const { body } = source.root
    semicolons = new Set(
      body.type === "FlowchartDiagram"
        ? findMeaningfulSemicolons(source, body.body)
        : [],
    )
    meaningfulSemicolonsBySource.set(source, semicolons)
  }
  return semicolons.has(offset)
}

/** The `;` of `isMoreThanTerminator` in the subgraphs among the statements. */
function findMeaningfulSemicolons(
  source: Source,
  statements: readonly FlowchartStatement[],
): number[] {
  const found: number[] = []
  const { tokens } = source.root
  for (const subgraph of statements) {
    if (subgraph.type !== "FlowchartSubgraphStatement") continue
    appendItems(found, findMeaningfulSemicolons(source, subgraph.body))
    for (const statement of subgraph.body) {
      if (statement.type === "FlowchartEmptyStatement") {
        found.push(statement.range[0])
      }
    }
    const [, headerEnd] = (subgraph.title ?? subgraph.name).range
    const block = findBlocksAfter(source, subgraph, headerEnd).at(-1)
    if (block === undefined) continue
    let after = findFirstIndex(
      tokens,
      (token) => token.range[0] >= block.range[1],
    )
    while (tokens[after]?.type === "Directive") after++
    if (tokens[after]?.value === ";") found.push(tokens[after].range[0])
  }
  return found
}

/**
 * Whether the `;` at `offset` is a token that touches what precedes it and that
 * only `;`, directives, and the `end` of subgraphs follow on its line.
 */
function endsStatementsOfLine(source: Source, offset: number): boolean {
  if (
    findTokenStartingAt(source, offset)?.value !== ";" ||
    isWhitespace(source.text[offset - 1])
  ) {
    return false
  }
  const { tokens } = source.root
  const lineEnd = lineEndOf(source, offset)
  for (
    let index = findFirstIndex(tokens, (token) => token.range[0] > offset);
    index < tokens.length && tokens[index].range[0] < lineEnd;
    index++
  ) {
    const { type, value } = tokens[index]
    if (type !== "Directive" && value !== ";" && value !== "end") return false
  }
  return true
}

/** The `;` that moved blocks leave behind in each source, found once. */
const semicolonsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * Whether the `;` at `offset` follows a block that leaves the line of the
 * header for a line of its own, and no statement follows it on the line, only
 * directives and the `end` of subgraphs, so that it is not printed: after the
 * block on its printed line it would be a statement of the subgraph, and a `;`
 * that the line rule ignores before an `end` would keep the line only until the
 * `end` has moved to a line of its own (docs/flowchart.md, Subgraph header).
 * The blocks that leave the line are those that move from a name (see
 * `movesHeaderBlocks`) and those that follow a title.
 */
export function isLeftByMovedBlocks(source: Source, offset: number): boolean {
  let semicolons = semicolonsBySource.get(source)
  if (semicolons === undefined) {
    const { body } = source.root
    semicolons = new Set(
      body.type === "FlowchartDiagram"
        ? findSemicolonsLeftByBlocks(source, body.body)
        : [],
    )
    semicolonsBySource.set(source, semicolons)
  }
  return semicolons.has(offset)
}

/** The `;` of `isLeftByMovedBlocks` in the subgraphs among the statements. */
function findSemicolonsLeftByBlocks(
  source: Source,
  statements: readonly FlowchartStatement[],
): number[] {
  const found: number[] = []
  const { tokens } = source.root
  for (const subgraph of statements) {
    if (subgraph.type !== "FlowchartSubgraphStatement") continue
    appendItems(found, findSemicolonsLeftByBlocks(source, subgraph.body))
    let blocks: FlowchartAccDescrBlockStatement[] = []
    if (subgraph.title !== null) {
      blocks = findBlocksAfter(source, subgraph, subgraph.title.range[1])
    } else if (movesHeaderBlocks(source, subgraph)) {
      blocks = findBlockRun(source, subgraph)
    }
    for (const block of blocks) {
      let after = findFirstIndex(
        tokens,
        (token) => token.range[0] >= block.range[1],
      )
      while (tokens[after]?.type === "Directive") after++
      const token = tokens[after]
      const lineEnd = lineEndOf(source, block.range[1] - 1)
      if (token?.value !== ";" || token.range[0] >= lineEnd) continue
      const offset = token.range[0]
      // A `;` that mermaid.js reads is a member of the subgraph.
      const isStatement =
        !source.ignoredSemicolons.has(offset) &&
        subgraph.body.some(
          (statement) =>
            statement.type === "FlowchartEmptyStatement" &&
            statement.range[0] === offset,
        )
      const rest = textRead(source, token.range[1], lineEnd).trim()
      if (
        !isStatement &&
        (rest === "" || rest.split(" ").every((word) => word === "end"))
      ) {
        found.push(offset)
      }
    }
  }
  return found
}

/**
 * The empty description blocks that follow the name of a subgraph without a
 * title on its line, one after the other, as far as they are written on the
 * line where the previous one ends.
 */
function findBlockRun(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): FlowchartAccDescrBlockStatement[] {
  if (subgraph.title !== null) return []
  return findBlocksAfter(source, subgraph, subgraph.name.range[1])
}

/**
 * The empty description blocks at the start of the body, one after the other,
 * as far as they are written on the line where what precedes them ends: the
 * header, which ends at `headerEnd`, or the previous block.
 */
function findBlocksAfter(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  headerEnd: number,
): FlowchartAccDescrBlockStatement[] {
  const blocks: FlowchartAccDescrBlockStatement[] = []
  let previousLine = lineStartOf(source, headerEnd - 1)
  for (const next of subgraph.body) {
    if (
      next.type !== "FlowchartAccDescrBlockStatement" ||
      next.value !== null ||
      lineStartOf(source, next.range[0]) !== previousLine
    ) {
      break
    }
    blocks.push(next)
    previousLine = lineStartOf(source, next.range[1] - 1)
  }
  return blocks
}

/**
 * The lines of the statements that start with a token that starts with `%%`,
 * as in `A;%%x`, `A; %%x`, and `accDescr {y}%%z`. mermaid.js reads a `%%` as
 * a comment only at the start of a line or after whitespace that follows a
 * unit that takes no such text, so after a `;` or the `}` of a block the token
 * is the id of a vertex statement, `%%x`, and a statement printed on a line of
 * its own would start with a comment. The line keeps its tokens as written.
 */
function findLinesOfPercentStatements(
  source: Source,
  statements: readonly FlowchartStatement[],
): ReadonlySet<number> {
  const lines = new Set<number>()
  for (const statement of statements) {
    if (statement.type === "FlowchartSubgraphStatement") {
      for (const line of findLinesOfPercentStatements(source, statement.body)) {
        lines.add(line)
      }
    }
    const first = findTokenStartingAt(source, statement.range[0])
    if (first?.type !== "Directive" && first?.value.startsWith("%%") === true) {
      lines.add(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}
