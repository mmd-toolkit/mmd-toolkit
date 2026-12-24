import type { Node, Token } from "@mmd-toolkit/ast"
import { forEachNode } from "./accessibility-form.ts"
import { appendItems } from "./collections.ts"
import { findLineFeedAfterDirective } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import { findTokensBetween, isSpaceOrTab } from "./source.ts"

/**
 * The text with each U+2028 and U+2029 written as a space where it stands in a
 * gap whose line feed is joined after a directive (docs/compatibility.md, Line
 * breaks after a directive). In the statements named by
 * `readsSeparatorAsSpace` the printer prints such a separator as a space, so
 * the line feed has to be joined already in the first formatting. Undefined
 * where there is no such character.
 */
export function spaceSeparatorsBeforeJoins(source: Source): string | undefined {
  const offsets: number[] = []
  forEachNode(source.root.body, (node) => {
    const readsAt = readsSeparatorAsSpace(node)
    if (readsAt === undefined) return
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type !== "Directive",
    )
    for (let index = 1; index < tokens.length; index++) {
      if (!readsAt(tokens[index])) continue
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
  if (offsets.length === 0) return undefined
  const characters = source.text.split("")
  for (const offset of offsets) characters[offset] = " "
  return characters.join("")
}

/**
 * Which gaps of a statement read a U+2028 or a U+2029 as a space, given the
 * token after the gap: the one before the `{` of a description block or of a C4
 * boundary, those of an accessibility line of flowchart and of agentflow, and
 * those of the eventmodeling statements other than the title and the
 * accessibility statements. Undefined for every other node.
 */
function readsSeparatorAsSpace(
  node: Node,
): ((next: Token) => boolean) | undefined {
  switch (node.type) {
    case "C4BoundaryStatement":
      return opensBlock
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
      return node.type.endsWith("AccDescrBlockStatement")
        ? opensBlock
        : undefined
  }
}

/** Whether a token opens the block of a statement. */
function opensBlock(token: Token): boolean {
  return token.value === "{"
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
