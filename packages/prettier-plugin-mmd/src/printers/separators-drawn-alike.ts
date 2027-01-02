import {
  findClosedDirectiveRangeStartingAt,
  findStructuralToken,
  findTokensBetween,
  findTriviaAt,
  isLineSeparator,
  isWhitespace,
} from "./source.ts"
import type { Source } from "./source.ts"
import { endsUnclosedDirective } from "./kept-lines.ts"

/**
 * The text with each U+2028 and U+2029 written as the line break or the space
 * that mermaid.js draws it like: a line break in the text of a description
 * block of an `info` diagram, which draws no description (docs/info.md,
 * Description blocks), and a space between the directives and the comment that
 * end the header line of an ishikawa diagram (docs/ishikawa.md, Standalone
 * directives). Undefined where there is no such character.
 */
export function writeSeparatorsDrawnAlike(source: Source): string | undefined {
  const breaks = findDescriptionSeparators(source).filter(
    (offset) => !endsUnclosedDirective(source, offset),
  )
  const spaces = findHeaderLineSeparators(source)
  if (breaks.length === 0 && spaces.length === 0) return undefined
  const characters = source.text.split("")
  for (const offset of breaks) characters[offset] = "\n"
  for (const offset of spaces) characters[offset] = " "
  return characters.join("")
}

/** The offsets of the separators between the braces of `info` description blocks. */
function findDescriptionSeparators(source: Source): number[] {
  const diagram = source.root.body
  if (diagram.type !== "InfoDiagram") return []
  const separators: number[] = []
  for (const statement of diagram.body) {
    if (statement.type !== "InfoAccDescrBlockStatement") continue
    const braces = findTokensBetween(source, ...statement.range)
    const opening = braces.find((token) => token.value === "{")
    const closing = braces.find((token) => token.value === "}")
    const start = opening?.range[1] ?? 0
    const end = closing?.range[0] ?? 0
    for (let offset = start; offset < end; offset++) {
      // A character inside a directive or a comment is text of it.
      if (
        isLineSeparator(source.text[offset]) &&
        findTriviaAt(source, offset) === undefined
      )
        separators.push(offset)
    }
  }
  return separators
}

/**
 * The offsets of the separators after the first directive on the header line of
 * an ishikawa diagram, where only whitespace and directives stand between them
 * and a comment that ends the line and holds no separator.
 */
function findHeaderLineSeparators(source: Source): number[] {
  const diagram = source.root.body
  if (diagram.type !== "IshikawaDiagram") return []
  const keyword = findStructuralToken(source, diagram.range[0])
  const separators: number[] = []
  let followsDirective = false
  let offset = keyword?.range[1] ?? source.text.length
  while (offset < source.text.length && source.text[offset] !== "\n") {
    const directive = findClosedDirectiveRangeStartingAt(source, offset)
    if (directive !== undefined) {
      followsDirective = true
      offset = directive[1]
    } else if (isWhitespace(source.text[offset])) {
      if (followsDirective && isLineSeparator(source.text[offset]))
        separators.push(offset)
      offset++
    } else {
      const comment = findTriviaAt(source, offset)
      if (comment?.type !== "Comment") return []
      // A separator in the comment ends it once the ones before it are
      // spaces, so the comment would read otherwise.
      const [start, end] = comment.range
      return (end === source.text.length || source.text[end] === "\n") &&
        ![...source.text.slice(start, end)].some(isLineSeparator)
        ? separators
        : []
    }
  }
  return []
}
