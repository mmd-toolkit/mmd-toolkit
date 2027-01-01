import type { Node, Range, Token } from "@mmd-toolkit/ast"
import { forEachNode } from "./accessibility-form.ts"
import { appendItems } from "./collections.ts"
import { findTildeRun } from "./er-kept-lines.ts"
import { asksSeparatorOfGap, keepsSeparatorOfLine } from "./gap.ts"
import { isStyleStatement } from "./graph-kept-lines.ts"
import {
  directionValueGap,
  findDirectionStatementOfValueGap,
  findLineFeedAfterDirective,
  isBlankBesideJoin,
  joinsWrittenDescriptionIntoDirectionLine,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveEndingAt,
  findTokensBetween,
  findTriviaBetween,
  isLineSeparator,
  isWhitespace,
} from "./source.ts"
import {
  findStateKeptLines,
  findStateVerbatimLines,
} from "./state-kept-lines.ts"
import { findRewrittenBodyOpenings } from "./state-layout.ts"

/**
 * The text with each U+2028 and U+2029 written as a space where the printer
 * does not print it as it is: beside a directive where it need not stay (see
 * `findSeparatorsBesideDirectives`), in the statements named by
 * `readsSeparatorAsSpace` where the line feed of its gap is joined after a
 * directive, and before a `{` whose line the printer writes anew from its
 * start (see `findRewrittenBodyOpenings`). The text is read again so written,
 * so that whether a line is joined, a description block is compacted, or a `;`
 * is dropped is decided in the first formatting (docs/compatibility.md, Line
 * breaks after a directive). Undefined where there is no such character.
 */
export function writeSeparatorsAsSpaces(source: Source): string | undefined {
  const offsets: number[] = []
  const diagram = source.root.body
  const openings =
    diagram.type === "StateDiagram"
      ? findRewrittenBodyOpenings(source, diagram.body)
      : new Set<number>()
  appendItems(offsets, findSeparatorsBesideDirectives(source))
  forEachNode(diagram, (node) => {
    const readsAt = readsSeparatorAsSpace(source, node, openings)
    if (readsAt === undefined) return
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type !== "Directive",
    )
    for (let index = 1; index < tokens.length; index++) {
      if (!readsAt(tokens[index - 1], tokens[index])) continue
      const joined = findJoinedSeparators(
        source,
        tokens[index - 1].range[1],
        tokens[index].range[0],
        openings,
      )
      appendItems(offsets, joined?.separators ?? [])
    }
  })
  // The printer writes the start of the line of the `{` anew even where the
  // line break stays, as after a comment (docs/state.md, Line separators).
  for (const opening of openings)
    appendItems(offsets, findSeparatorsOnLineBefore(source, opening))
  if (offsets.length === 0) return undefined
  const characters = source.text.split("")
  for (const offset of offsets) characters[offset] = " "
  return characters.join("")
}

/**
 * The offsets of the separators between the line feed before `end` and `end`,
 * where only whitespace and directives stand between them. Empty where
 * anything else stands on the line before `end`.
 */
function findSeparatorsOnLineBefore(
  source: Source,
  end: number,
): readonly number[] {
  const separators: number[] = []
  let offset = end
  for (;;) {
    const directive = findDirectiveEndingAt(source, offset)
    if (directive !== undefined) {
      offset = directive.range[0]
      continue
    }
    const character = source.text.charAt(offset - 1)
    if (character === "\n") return separators
    if (character === "" || !isWhitespace(character)) return []
    if (isLineSeparator(character)) separators.push(offset - 1)
    offset--
  }
}

/**
 * Whether a space in place of the U+2028 or U+2029 of the gap from `from` to
 * `to` changes how the line as written is read: a direction line after the gap
 * would take the `accDescr` block before it too, and a `~` word of an ER diagram
 * would run on to a later `~`.
 */
function changesWrittenLine(source: Source, from: number, to: number): boolean {
  return (
    joinsWrittenDescriptionIntoDirectionLine(source, from, to) ||
    findTildeRun(source, from, to) !== undefined
  )
}

/**
 * The offsets of the separators beside directives that the printer does not
 * print as they are. Each one of a gap where the character need not stay (see
 * `keepsSeparatorOfLine`), of those that it is asked about outside a flowchart,
 * whose printer asks that itself (see `asksSeparatorOfGap`), unless the line as
 * written would be read otherwise (see `changesWrittenLine`), which leaves it
 * to the printer. Also those beside a line feed that is joined after a
 * directive, which would join the line only in the next formatting: those that
 * indent the line after the line feed, and in a flowchart and an agentflow
 * diagram those before it too, outside the gaps that keep them
 * (docs/compatibility.md, Line breaks after a directive). A line of a state
 * diagram that is printed as written keeps all of its own, where the
 * separators of the value gaps of its direction statements keep no line.
 */
function findSeparatorsBesideDirectives(source: Source): readonly number[] {
  const { type, range } = source.root.body
  const isGraph = type === "FlowchartDiagram" || type === "AgentflowDiagram"
  const tokens = findTokensBetween(source, ...range).filter(
    (token) => token.type !== "Directive",
  )
  // Found only for a flowchart or an agentflow diagram with such a gap.
  let keptGaps: ReadonlySet<number> | undefined,
    // The lines of a state diagram that are printed as written also with the
    // value gaps of its direction lines written with spaces.
    keptBesideDirections: ReadonlySet<number> | undefined
  const offsets: number[] = []
  for (let index = 1; index < tokens.length; index++) {
    const from = tokens[index - 1].range[1]
    const to = tokens[index].range[0]
    const trivia = findTriviaBetween(source, from, to)
    if (trivia.length === 0) continue
    if (type === "StateDiagram") {
      let { verbatim } = findStateKeptLines(source)
      if (findDirectionStatementOfValueGap(source, from, to) !== undefined) {
        keptBesideDirections ??= findStateVerbatimLines(
          source,
          findDirectionValueGaps(source),
        )
        verbatim = keptBesideDirections
      }
      if (holdsKeptLine(source, verbatim, from, tokens[index])) continue
    }
    if (
      type !== "FlowchartDiagram" &&
      asksSeparatorOfGap(source, from, to) &&
      findSeparatorsOutside(source, from, to).length > 0 &&
      !keepsSeparatorOfLine(source, from, to) &&
      !changesWrittenLine(source, from, to)
    ) {
      appendItems(offsets, findSeparatorsOutside(source, from, to))
      continue
    }
    const joined = findJoinedSeparators(source, from, to, new Set())
    if (joined === undefined) continue
    const { lineFeed, separators } = joined
    if (isGraph) keptGaps ??= findGapsThatKeepThem(source)
    appendItems(
      offsets,
      keptGaps?.has(from) === false
        ? separators
        : separators.filter((offset) => offset > lineFeed),
    )
  }
  return offsets
}

/**
 * The starts of the gaps of a flowchart or an agentflow diagram where a
 * separator before the line feed is left as written: those that start at the end
 * of a statement, where no line is joined, and those inside a `style`,
 * `classDef`, or `linkStyle` statement, which keeps its line breaks.
 */
function findGapsThatKeepThem(source: Source): ReadonlySet<number> {
  const gaps = new Set<number>()
  forEachNode(source.root.body, (node) => {
    if (!node.type.endsWith("Statement")) return
    gaps.add(node.range[1])
    if (!isStyleStatement(node)) return
    for (const token of findTokensBetween(source, ...node.range))
      gaps.add(token.range[1])
  })
  return gaps
}

/**
 * Which gaps of a statement read a U+2028 or a U+2029 as a space, given the
 * tokens on both sides of the gap: the one before the `{` of a description
 * block or of a C4 boundary, the one between the braces of an empty description
 * block, of an empty class body, and of an empty attribute block of an er
 * entity, those of an accessibility line of flowchart and of agentflow, those of
 * the eventmodeling statements other than the title and the accessibility
 * statements, and in a state diagram the one before the `{` of a composite state
 * whose opening line is not kept as written, and every other one that no line
 * printed as written holds. Undefined for every other node.
 */
function readsSeparatorAsSpace(
  source: Source,
  node: Node,
  openings: ReadonlySet<number>,
): ((previous: Token, next: Token) => boolean) | undefined {
  switch (node.type) {
    case "C4BoundaryStatement":
      return opensBlock
    case "StateDiagram":
      return (previous, next) =>
        opensBlock(previous, next)
          ? openings.has(next.range[0])
          : !holdsKeptLine(
              source,
              findStateKeptLines(source).verbatim,
              previous.range[1],
              next,
            )
    case "ClassDeclaration":
    case "ErEntityStatement":
      return standsInEmptyBlock
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
    case "FlowchartAccTitleStatement":
    case "FlowchartAccDescrStatement":
    case "EventmodelingTimeFrameStatement":
    case "EventmodelingResetFrameStatement":
    case "EventmodelingModelEntityStatement":
    case "EventmodelingDataEntityStatement":
    case "EventmodelingNoteStatement":
    case "EventmodelingGwtStatement":
      return () => true
    default:
      if (node.type.endsWith("AccDescrBlockStatement")) {
        return (previous, next) =>
          opensBlock(previous, next) || standsInEmptyBlock(previous, next)
      }
      return undefined
  }
}

/** Whether the second of two tokens opens the block of a statement. */
function opensBlock(_previous: Token, next: Token): boolean {
  return next.value === "{"
}

/** Whether two tokens are the braces of a block that holds nothing. */
function standsInEmptyBlock(previous: Token, next: Token): boolean {
  return previous.value === "{" && next.value === "}"
}

/** The value gaps of the direction statements of a state diagram. */
function findDirectionValueGaps(source: Source): readonly Range[] {
  const gaps: Range[] = []
  forEachNode(source.root.body, (node) => {
    if (node.type === "StateDirectionStatement")
      gaps.push(directionValueGap(source, node))
  })
  return gaps
}

/**
 * Whether one of the `verbatim` lines of a state diagram, those printed as
 * written, reaches into the gap from `from` to the token `next`. The line of a
 * `}` is never printed so.
 */
function holdsKeptLine(
  source: Source,
  verbatim: ReadonlySet<number>,
  from: number,
  next: Token,
): boolean {
  const lastLine = lineStartOf(source, next.range[0])
  let line =
    next.value === "}" && lastLine > from
      ? lineStartOf(source, lastLine - 1)
      : lastLine
  while (!verbatim.has(line)) {
    if (line <= from) return false
    line = lineStartOf(source, line - 1)
  }
  return true
}

/**
 * The line feed of the gap from `from` to `to`, two tokens, that is joined once
 * the separators of the gap are spaces, and the offsets of those separators.
 * One inside a directive is part of it, and stays as written. Undefined where
 * the gap has no separator or no such line feed.
 */
function findJoinedSeparators(
  source: Source,
  from: number,
  to: number,
  dropsEmptyLinesBefore: ReadonlySet<number>,
): { lineFeed: number; separators: readonly number[] } | undefined {
  const separators = findSeparatorsOutside(source, from, to)
  if (separators.length === 0) return undefined
  const lineFeed = findLineFeedAfterDirective(
    source,
    from,
    to,
    (offset, isAfterLineFeed) =>
      isLineSeparator(source.text[offset]) ||
      isBlankBesideJoin(source, from, to, offset, isAfterLineFeed),
    dropsEmptyLinesBefore,
  )
  return lineFeed === undefined ? undefined : { lineFeed, separators }
}

/**
 * The offsets of the U+2028 and U+2029 of the gap from `from` to `to` that are
 * outside its comments and directives.
 */
function findSeparatorsOutside(
  source: Source,
  from: number,
  to: number,
): readonly number[] {
  const separators: number[] = []
  let start = from
  for (const { range } of findTriviaBetween(source, from, to)) {
    appendItems(separators, findSeparatorsBetween(source, start, range[0]))
    start = range[1]
  }
  appendItems(separators, findSeparatorsBetween(source, start, to))
  return separators
}

/** The offsets of the U+2028 and U+2029 from `start` to `end`. */
function findSeparatorsBetween(
  source: Source,
  start: number,
  end: number,
): readonly number[] {
  const separators: number[] = []
  for (let offset = start; offset < end; offset++) {
    if (isLineSeparator(source.text[offset])) separators.push(offset)
  }
  return separators
}
