import type { Node, Token } from "@mmd-toolkit/ast"
import { forEachNode } from "./accessibility-form.ts"
import { appendItems } from "./collections.ts"
import {
  findLineFeedAfterDirective,
  isBlankBesideJoin,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveEndingAt,
  findTokensBetween,
  isLineSeparator,
  isWhitespace,
} from "./source.ts"
import { findStateKeptLines } from "./state-kept-lines.ts"
import { findRewrittenBodyOpenings } from "./state-layout.ts"

/**
 * The text with each U+2028 and U+2029 written as a space where it stands in a
 * gap whose line feed is joined after a directive (docs/compatibility.md, Line
 * breaks after a directive). In the statements named by
 * `readsSeparatorAsSpace` the printer prints such a separator as a space, so
 * the line feed has to be joined already in the first formatting. Also each one
 * before a `{` whose line the printer writes anew from its start (see
 * `findRewrittenBodyOpenings`). Undefined where there is no such
 * character.
 */
export function spaceSeparatorsBeforeJoins(source: Source): string | undefined {
  const offsets: number[] = []
  const diagram = source.root.body
  const openings =
    diagram.type === "StateDiagram"
      ? findRewrittenBodyOpenings(source, diagram.body)
      : new Set<number>()
  forEachNode(diagram, (node) => {
    const indentsValue = startsValueOnIndentedLine(node)
    const readsAt = indentsValue
      ? () => true
      : readsSeparatorAsSpace(source, node, openings)
    if (readsAt === undefined) return
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type !== "Directive",
    )
    for (let index = 1; index < tokens.length; index++) {
      if (!readsAt(tokens[index - 1], tokens[index])) continue
      const from = tokens[index - 1].range[1]
      const joined = findJoinedSeparators(
        source,
        from,
        tokens[index].range[0],
        openings,
      )
      appendItems(
        offsets,
        indentsValue
          ? joined.filter((offset) =>
              source.text.slice(from, offset).includes("\n"),
            )
          : joined,
      )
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
 * Whether the statement is an accessibility line whose value can start on a
 * later line, where a U+2028 or a U+2029 before it is indentation that is not
 * printed. Such a character after the line feed is read as a space, so that the
 * line feed after a directive is joined in the first formatting
 * (docs/compatibility.md, Line breaks after a directive). One before the line
 * feed is printed as written. The accessibility lines of the other diagram
 * types are in `readsSeparatorAsSpace`, or do not go on over a line feed.
 */
function startsValueOnIndentedLine(node: Node): boolean {
  switch (node.type) {
    case "C4AccTitleStatement":
    case "C4AccDescrStatement":
    case "ClassAccTitleStatement":
    case "ClassAccDescrStatement":
    case "ErAccTitleStatement":
    case "ErAccDescrStatement":
    case "GanttAccTitleStatement":
    case "GanttAccDescrStatement":
    case "JourneyAccTitleStatement":
    case "JourneyAccDescrStatement":
    case "QuadrantAccTitleStatement":
    case "QuadrantAccDescrStatement":
    case "RequirementAccTitleStatement":
    case "RequirementAccDescrStatement":
    case "SequenceAccTitleStatement":
    case "SequenceAccDescrStatement":
    case "TimelineAccTitleStatement":
    case "TimelineAccDescrStatement":
    case "XychartAccTitleStatement":
    case "XychartAccDescrStatement":
      return true
    default:
      return false
  }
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
          : !holdsKeptLine(source, previous.range[1], next)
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

/**
 * Whether a line of a state diagram that is printed as written reaches into the
 * gap from `from` to the token `next`. The line of a `}` is never printed so.
 */
function holdsKeptLine(source: Source, from: number, next: Token): boolean {
  const { verbatim } = findStateKeptLines(source)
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
 * The offsets of the separators between `from` and `to`, two tokens, where the
 * gap has a line feed that is joined once they are spaces. Empty for every
 * other gap.
 */
function findJoinedSeparators(
  source: Source,
  from: number,
  to: number,
  dropsEmptyLinesBefore: ReadonlySet<number>,
): readonly number[] {
  const separators: number[] = []
  for (let offset = from; offset < to; offset++) {
    const character = source.text[offset]
    if (character === "\u2028" || character === "\u2029") {
      separators.push(offset)
    }
  }
  if (separators.length === 0) return []
  const isJoined =
    findLineFeedAfterDirective(
      source,
      from,
      to,
      (offset, isAfterLineFeed) =>
        "\u2028\u2029".includes(source.text[offset]) ||
        isBlankBesideJoin(source, from, to, offset, isAfterLineFeed),
      dropsEmptyLinesBefore,
    ) !== undefined
  return isJoined ? separators : []
}
