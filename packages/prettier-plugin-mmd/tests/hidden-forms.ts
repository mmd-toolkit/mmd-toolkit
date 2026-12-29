/**
 * A hidden `---` block without the spaces and tabs at the end of the line that
 * opens it, which the formatter leaves out (docs/compatibility.md, Spaces and
 * tabs after a hidden form). Every other character of a hidden form stays, so
 * the comparison of one reports a change of it.
 */
export function withoutOpeningPadding(text: string): string {
  if (!text.startsWith("---")) return text
  // A line break inside a directive does not end the opening line.
  let lineEnd = 0
  while (lineEnd < text.length && text[lineEnd] !== "\n") {
    const close = text.startsWith("%%{", lineEnd)
      ? text.indexOf("}%%", lineEnd + 3)
      : -1
    lineEnd = close === -1 ? lineEnd + 1 : close + 3
  }
  if (lineEnd === text.length) return text
  let blanks = lineEnd
  while (text[blanks - 1] === " " || text[blanks - 1] === "\t") blanks--
  return text.slice(0, blanks) + text.slice(lineEnd)
}
