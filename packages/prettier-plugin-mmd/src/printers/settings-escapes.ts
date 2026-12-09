import type { Source } from "./source.ts"

/**
 * Whether the text holds a `\` that can write another character. A `\` before a
 * quotation mark writes the mark, is no escape, or stays a `\`, and none of
 * these is a letter, a digit, a bracket, or a mark of CSS, so it cannot write a
 * character of a key, of a word of CSS, or of a selector.
 */
function holdsEscape(text: string): boolean {
  for (
    let index = text.indexOf("\\");
    index !== -1;
    index = text.indexOf("\\", index + 1)
  ) {
    const next = text[index + 1]
    if (next !== '"' && next !== "'") return true
  }
  return false
}

/**
 * Whether the frontmatter or a directive holds an escape. mermaid.js reads them
 * as YAML and JSON, so it can read there a key or a value that the text of the
 * diagram does not spell, and CSS that a setting holds as a string can spell a
 * selector with an escape of its own.
 */
export function holdsEscapeInSettings(source: Source): boolean {
  const { frontmatter, directives } = source.root
  return (
    (frontmatter !== null && holdsEscape(frontmatter.value)) ||
    directives.some((directive) => holdsEscape(directive.value))
  )
}
