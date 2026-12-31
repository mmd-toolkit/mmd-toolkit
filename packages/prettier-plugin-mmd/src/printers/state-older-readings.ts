import type {
  Range,
  StateAliasDefinitionStatement,
  StateStatement,
} from "@mmd-toolkit/ast"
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
