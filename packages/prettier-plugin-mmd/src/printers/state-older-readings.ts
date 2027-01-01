import type {
  Node,
  Range,
  StateAliasDefinitionStatement,
  StateStatement,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import { isBraceReadWithComment, lineStartOf } from "./kept-lines.ts"
import { findBodyBraces } from "./state-layout.ts"
import {
  findTokenStartingAt,
  findTriviaBetween,
  isLineSeparator,
  isWhitespace,
  previousRead,
  textRead,
} from "./source.ts"
import type { Source } from "./source.ts"

// The places of a state diagram that some version of mermaid.js that counts
// reads in another way than the pinned one.

/**
 * Where the comment after the id of an alias definition starts, where only
 * whitespace and directives lie between them on its line, or null. mermaid.js
 * 10.9.8 to 11.14.0 read that gap as a part of the id, so it stays as written.
 * A U+2028 or U+2029 ends the line for a comment, so a comment after one is
 * printed as elsewhere (docs/state.md, Composite states and Line separators).
 */
export function findCommentAfterAliasId(
  source: Source,
  statement: StateAliasDefinitionStatement,
): number | null {
  if (statement.id === null || statement.secondDescription !== null) return null
  let position = statement.id.range[1]
  while (position < source.text.length) {
    const trivia = findTriviaBetween(source, position, position + 1).at(0)
    if (trivia?.type === "Comment") return trivia.range[0]
    if (trivia !== undefined) position = trivia.range[1]
    else if (
      source.text[position] !== "\n" &&
      !isLineSeparator(source.text[position]) &&
      isWhitespace(source.text[position])
    )
      position++
    else return null
  }
  return null
}

/**
 * Whether the text at `[start, end)`, a description or a label, starts with a
 * `%%` that touches its `:`. Outside the body of a composite state or of an
 * alias definition, mermaid.js 10.9.8 and 11.7.0 read it as the start of a
 * comment (docs/state.md, Descriptions and labels).
 */
export function startsWithTouchingPercents(
  source: Source,
  [start, end]: Range,
): boolean {
  return (
    source.text[previousRead(source, start)] === ":" &&
    textRead(source, start, end).startsWith("%%")
  )
}

/**
 * Whether a state or a transition starts with a word that starts with `%` but
 * is no `%%` comment: `%`, `%a`, `% --> b`. The words after the `state`
 * keyword and the words in braces are read in other contexts of the lexer of
 * the oldest versions that count, which do not read the `%` as a comment.
 */
export function startsWithPercentWord(
  source: Source,
  statement: StateStatement,
): boolean {
  if (
    statement.type !== "StateDefinitionStatement" &&
    statement.type !== "StateTransitionStatement"
  )
    return false
  const first = findTokenStartingAt(source, statement.range[0])
  return (
    first?.type === "Identifier" &&
    first.value.startsWith("%") &&
    !first.value.startsWith("%%")
  )
}

/**
 * What the oldest versions that count read as a comment in a state diagram: the
 * rest of a line of the top level from a statement that starts with a `%` word
 * on (see `startsWithPercentWord`), and a `{` that a comment touches at the
 * start of its line (see `isBraceReadWithComment`).
 */
export interface CommentedRests {
  /** Whether `offset` is in such a rest of a line. */
  holds(offset: number): boolean
  /**
   * Whether the `{` of some body is in what those versions read as a comment.
   * They open no body there, so which lines they read as descriptions changes,
   * and no description of the diagram is taken as read by every version.
   */
  readonly leavesBodyUnopened: boolean
}

const commentedRestsBySource = new WeakMap<Source, CommentedRests>()

/** The commented readings of a state diagram, read once. */
export function findCommentedRests(source: Source): CommentedRests {
  let found = commentedRestsBySource.get(source)
  if (found === undefined) {
    found = readCommentedRests(source)
    commentedRestsBySource.set(source, found)
  }
  return found
}

/** Reads the commented readings in the order of the source. */
function readCommentedRests(source: Source): CommentedRests {
  // Where the commented rest of each line starts, by the start of the line.
  const starts = new Map<number, number>()
  // The statements with a body that hold the node.
  const holding = new Set<Node>()
  let leavesBodyUnopened = false

  /** Whether `offset` is in the commented rest of its line. */
  function holds(offset: number): boolean {
    const start = starts.get(lineStartOf(source, offset))
    return start !== undefined && offset >= start
  }

  traverseNodes(source.root, {
    enterNode(node: Node) {
      if (
        (node.type === "StateCompositeStatement" ||
          node.type === "StateAliasDefinitionStatement") &&
        node.body !== null
      ) {
        const [brace] = findBodyBraces(source, node).opening.range
        leavesBodyUnopened ||=
          holds(brace) || isBraceReadWithComment(source, brace)
        holding.add(node)
      }
      if (
        holding.size === 0 &&
        startsWithPercentWord(source, node as StateStatement)
      ) {
        const line = lineStartOf(source, node.range[0])
        if (!starts.has(line)) starts.set(line, node.range[0])
      }
    },
    leaveNode(node: Node) {
      holding.delete(node)
    },
  })

  return { holds, leavesBodyUnopened }
}
