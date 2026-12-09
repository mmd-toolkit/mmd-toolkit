import { walk } from "./layout.ts"
import { holdsEscapeInSettings } from "./settings-escapes.ts"
import type { Source } from "./source.ts"
import { textRead } from "./source.ts"
import { isHexDigit } from "./style-text.ts"

const readsClassBySource = new WeakMap<Source, boolean>()

/**
 * Whether the CSS of the diagram can read the value of a `class` attribute as
 * it is written, so that the whitespace in a class text is drawn. A selector
 * that reads the words (`.a`, `[class~="a"]`, `[class]`) is drawn the same for
 * any whitespace between them; an attribute selector that compares the whole
 * value (`[class*="a b"]`, `[class^=" a"]`, `[class="a"]`) is not. CSS reaches
 * the drawing in two ways that were drawn: the setting `themeCSS`, which
 * stands in the frontmatter or in a directive, wherever mermaid.js finds one,
 * and the styles of a `classDef` of a block diagram in 11.7.0. An escape in the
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
      directives.some((directive) => holdsClassSelector(directive.value)) ||
      holdsClassSelectorInClassDefs(source)
    readsClassBySource.set(source, can)
  }
  return can
}

/**
 * Whether a `classDef` of a block diagram closes its rule with a `}` and then
 * holds such a selector. 11.7.0 puts the styles of a class into the style sheet
 * as they are written, so what follows the `}` is a rule of its own; the other
 * versions that count reject the value. A selector before the first `}` stands
 * in a declaration and reads nothing (docs/compatibility.md, Class texts that
 * CSS can read).
 */
function holdsClassSelectorInClassDefs(source: Source): boolean {
  let found = false
  walk(source.root, (node) => {
    if (found || node.type !== "BlockClassDefStatement") return
    const text = textRead(source, node.range[0], node.range[1])
    const close = text.indexOf("}")
    found = close !== -1 && holdsClassSelector(text.slice(close + 1))
  })
  return found
}

/**
 * Whether the text holds an attribute selector on `class` that compares the
 * whole value: `[`, the name `class` in any case (CSS reads the name of an
 * attribute of an HTML element in any case), and `=`, `|=`, `^=`, `$=`, or
 * `*=`. Blanks and comments of CSS may stand between the parts, and the
 * namespace prefix `*|` or `|` before the name; a letter of the name may be
 * written as an escape of CSS (`[\63 lass*="a b"]`). A named prefix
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
    const nameEnd = skipClassName(lower, nameStart)
    if (
      nameEnd !== -1 &&
      readsWholeValue(lower, skipBlanksAndComments(lower, nameEnd))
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
 * Where the name `class` that starts at `from` ends, or -1 where it does not
 * start there. A letter of it may be written as an escape of CSS: one to six
 * hexadecimal digits and one blank after them (`\63 lass`), or, for a letter
 * that is no hexadecimal digit, the letter after a `\` (`c\lass`).
 */
function skipClassName(text: string, from: number): number {
  let index = from
  for (const letter of "class") {
    if (text[index] === "\\") {
      const digitsEnd = skipHexDigits(text, index + 1)
      if (digitsEnd === index + 1) {
        if (text[index + 1] !== letter) return -1
        index += 2
      } else {
        const code = Number.parseInt(text.slice(index + 1, digitsEnd), 16)
        if (code > 0x7f || String.fromCharCode(code).toLowerCase() !== letter)
          return -1
        index = skipOneBlank(text, digitsEnd)
      }
    } else if (text[index] === letter) {
      index++
    } else {
      return -1
    }
  }
  return index
}

/** Where the at most six hexadecimal digits that start at `from` end. */
function skipHexDigits(text: string, from: number): number {
  let index = from
  while (index < from + 6 && isHexDigit(text[index])) index++
  return index
}

/**
 * The offset after the one blank of CSS that ends an escape, or `index` where
 * none stands there.
 */
function skipOneBlank(text: string, index: number): number {
  if (text.startsWith("\r\n", index)) return index + 2
  return isBlank(text[index]) ? index + 1 : index
}

/**
 * Whether a character is a blank of CSS: a space, a tab, a line feed, a
 * carriage return, or a form feed.
 */
function isBlank(character: string | undefined): boolean {
  return (
    character === " " ||
    character === "\t" ||
    character === "\n" ||
    character === "\r" ||
    character === "\f"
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
    if (isBlank(text[index])) {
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
