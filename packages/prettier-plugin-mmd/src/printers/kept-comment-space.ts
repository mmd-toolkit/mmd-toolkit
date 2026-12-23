import type { Range } from "@mmd-toolkit/ast"
import type { Source } from "./source.ts"
import { findFirstIndex, isWhitespace } from "./source.ts"

/**
 * The space before a comment that touches a line which is printed as written,
 * comment included, and ends at `end`. Elsewhere the gap after the line gives
 * the space. The comment has it in the first output already, where a U+2028 or
 * a U+2029 after it becomes a line break and the line is kept no more.
 */
export function findTouchingCommentSpaces(
  source: Source,
  end: number,
): readonly { readonly range: Range; readonly text: string }[] {
  const { comments } = source.root
  const index = findFirstIndex(comments, ({ range }) => range[0] >= end)
  const touching =
    comments[index]?.range[0] === end && !isWhitespace(source.text[end - 1])
  return touching ? [{ range: [end, end], text: " " }] : []
}
