import { holdsEscapeInSettings } from "./settings-escapes.ts"
import type { Source } from "./source.ts"

const readsClassBySource = new WeakMap<Source, boolean>()

/**
 * Whether the CSS of the diagram can read the value of a `class` attribute as
 * it is written, so that the whitespace in a class text is drawn. CSS reaches
 * the drawing through the setting `themeCSS` only, which stands in the
 * frontmatter or in a directive, wherever mermaid.js finds one. A selector that
 * reads the words (`.a`, `[class~="a"]`, `[class]`) is drawn the same for any
 * whitespace between them; an attribute selector that compares the whole value
 * (`[class*="a b"]`, `[class^=" a"]`, `[class="a"]`) is not. An escape in the
 * settings can spell such a selector in a way that the text does not show. The
 * unit is the diagram: the CSS applies to the whole figure, and formatting
 * never writes a selector, so the answer is the same for the written text and
 * for the printed text (docs/compatibility.md, Class texts that CSS can read).
 * A setting of the host of mermaid.js, outside the text, is not read.
 */
export function canReadClassAttribute(source: Source): boolean {
  let can = readsClassBySource.get(source)
  if (can === undefined) {
    const { frontmatter, directives } = source.root
    can =
      holdsEscapeInSettings(source) ||
      (frontmatter !== null && holdsClassSelector(frontmatter.value)) ||
      directives.some((directive) => holdsClassSelector(directive.value))
    readsClassBySource.set(source, can)
  }
  return can
}

/**
 * Whether the text holds an attribute selector on `class` that compares the
 * whole value: `[`, the name `class` in any case (CSS reads the name of an
 * attribute of an HTML element in any case), and `=`, `|=`, `^=`, `$=`, or
 * `*=`. Blanks and comments of CSS may stand between the parts, and the
 * namespace prefix `*|` or `|` before the name. A named prefix
 * (`[svg|class*="a b"]`) and `~=` are left out: both were drawn the same for
 * either whitespace (docs/compatibility.md, Class texts that CSS can read).
 */
function holdsClassSelector(text: string): boolean {
  const lower = text.toLowerCase()
  for (
    let open = lower.indexOf("[");
    open !== -1;
    open = lower.indexOf("[", open + 1)
  ) {
    const nameStart = skipNamespacePrefix(
      lower,
      skipBlanksAndComments(lower, open + 1),
    )
    if (
      lower.startsWith("class", nameStart) &&
      readsWholeValue(
        lower,
        skipBlanksAndComments(lower, nameStart + "class".length),
      )
    )
      return true
  }
  return false
}

/** Whether the operator of an attribute selector at `index` compares the whole value. */
function readsWholeValue(text: string, index: number): boolean {
  const operator = text[index]
  return (
    operator === "=" ||
    ((operator === "|" ||
      operator === "^" ||
      operator === "$" ||
      operator === "*") &&
      text[index + 1] === "=")
  )
}

/**
 * Where the name of an attribute selector starts: after the namespace prefix
 * `*|` or `|` that stands before it, or at `from` where there is none.
 */
function skipNamespacePrefix(text: string, from: number): number {
  const wildcard = text[from] === "*" ? from + 1 : from
  return text[wildcard] === "|" && text[wildcard + 1] !== "="
    ? wildcard + 1
    : from
}

/** Where the whitespace and the comments of CSS that start at `from` end. */
function skipBlanksAndComments(text: string, from: number): number {
  let index = from
  while (index < text.length) {
    const character = text[index]
    if (
      character === " " ||
      character === "\t" ||
      character === "\n" ||
      character === "\r" ||
      character === "\f"
    ) {
      index++
    } else if (text.startsWith("/*", index)) {
      const close = text.indexOf("*/", index + 2)
      index = close === -1 ? text.length : close + 2
    } else {
      break
    }
  }
  return index
}
