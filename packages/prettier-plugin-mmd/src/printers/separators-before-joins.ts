import type { Node, Token } from "@mmd-toolkit/ast"
import { forEachNode } from "./accessibility-form.ts"
import { appendItems } from "./collections.ts"
import { findLineFeedAfterDirective, lineStartOf } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveEndingAt,
  findTokensBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"
import { findStateKeptLines } from "./state-kept-lines.ts"
import {
  findBodyBraces,
  findKeptBodyOpenings,
  hasBodyBlock,
} from "./state-layout.ts"

/**
 * The text with each U+2028 and U+2029 written as a space where it stands in a
 * gap whose line feed is joined after a directive (docs/compatibility.md, Line
 * breaks after a directive). In the statements named by
 * `readsSeparatorAsSpace` the printer prints such a separator as a space, so
 * the line feed has to be joined already in the first formatting. Also each one
 * before a `{` whose line the printer writes anew from its start (see
 * `findSeparatorsBeforeRewrittenOpenings`). Undefined where there is no such
 * character.
 */
export function spaceSeparatorsBeforeJoins(source: Source): string | undefined {
  const offsets: number[] = []
  forEachNode(source.root.body, (node) => {
    const readsAt = readsSeparatorAsSpace(source, node)
    if (readsAt === undefined) return
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type !== "Directive",
    )
    for (let index = 1; index < tokens.length; index++) {
      if (!readsAt(tokens[index - 1], tokens[index])) continue
      appendItems(
        offsets,
        findJoinedSeparators(
          source,
          tokens[index - 1].range[1],
          tokens[index].range[0],
        ),
      )
    }
  })
  appendItems(offsets, findSeparatorsBeforeRewrittenOpenings(source))
  if (offsets.length === 0) return undefined
  const characters = source.text.split("")
  for (const offset of offsets) characters[offset] = " "
  return characters.join("")
}

/**
 * The offsets of the separators before the `{` of a composite state where only
 * whitespace and directives stand before the `{` on its line, unless the line
 * that opens the body stays as written. The printer writes the start of such a
 * line anew, so a statement after the `{` is judged without them already in the
 * first formatting (docs/state.md, Line separators).
 */
function findSeparatorsBeforeRewrittenOpenings(
  source: Source,
): readonly number[] {
  const diagram = source.root.body
  if (diagram.type !== "StateDiagram") return []
  const separators: number[] = []
  const keptOpenings = findKeptBodyOpenings(source, diagram.body)
  forEachNode(diagram, (node) => {
    if (
      (node.type !== "StateCompositeStatement" &&
        node.type !== "StateAliasDefinitionStatement") ||
      !hasBodyBlock(source, node)
    ) {
      return
    }
    const { opening } = findBodyBraces(source, node)
    if (keptOpenings.has(opening.range[0])) return
    appendItems(
      separators,
      findSeparatorsOnLineBefore(source, opening.range[0]),
    )
  })
  return separators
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
): ((previous: Token, next: Token) => boolean) | undefined {
  switch (node.type) {
    case "C4BoundaryStatement":
      return opensBlock
    case "StateDiagram": {
      const keptOpenings = findKeptBodyOpenings(source, node.body)
      return (previous, next) =>
        opensBlock(previous, next)
          ? !keptOpenings.has(next.range[0])
          : !holdsKeptLine(source, previous.range[1], next)
    }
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
      (character) =>
        isSpaceOrTab(character) || "\r\u2028\u2029".includes(character),
    ) !== undefined
  return isJoined ? separators : []
}
