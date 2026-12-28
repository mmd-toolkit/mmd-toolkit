/**
 * A hidden `---` block without the spaces and tabs at the end of the line that
 * opens it, which the formatter leaves out (docs/compatibility.md, Spaces and
 * tabs after a hidden form). Every other character of a hidden form stays, so
 * the comparison of one reports a change of it.
 */
export function withoutOpeningPadding(text: string): string {
  if (!text.startsWith("---")) return text
  let end = 3
  while (text[end] === " " || text[end] === "\t") end++
  return text[end] === "\n" ? `---${text.slice(end)}` : text
}
