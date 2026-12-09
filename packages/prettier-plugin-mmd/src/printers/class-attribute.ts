import type { Node } from "@mmd-toolkit/ast"
import { walk } from "./layout.ts"
import type { Source } from "./source.ts"
import { textRead } from "./source.ts"
import { readCssEscape, withoutCssComments } from "./css-reading.ts"
import { classAttributeSlots } from "./text-slots.ts"
import { settingsAsStyleSheets } from "./text-runs.ts"

const readsClassBySource = new WeakMap<Source, boolean>()

/**
 * Whether the CSS of the diagram can read the value of a `class` attribute as
 * it is written, so that the whitespace in a class text is drawn. A selector
 * that reads the words (`.a`, `[class~="a"]`, `[class]`) is drawn the same for
 * any whitespace between them; an attribute selector that compares the whole
 * value (`[class*="a b"]`, `[class^=" a"]`, `[class="a"]`) is not. CSS reaches
 * the drawing in two ways that were drawn: the setting `themeCSS`, which
 * stands in the frontmatter or in a directive, wherever mermaid.js finds one,
 * and the styles of a `classDef` of a block diagram in 11.7.0. The settings are
 * read as the white-space reach reads them (`settingsAsStyleSheets`): an escape
 * of a JSON or YAML string can spell a selector in a way that the text does not
 * show, and a string counts wherever it stands, whichever key holds it. The
 * unit is the diagram: the CSS applies to the whole figure, and formatting
 * never writes a selector, so the answer is the same for the written text and
 * for the printed text (docs/compatibility.md, Class texts that CSS can read).
 * A setting of the host of mermaid.js, outside the text, is not read.
 */
export function canReadClassAttribute(source: Source): boolean {
  let can = readsClassBySource.get(source)
  if (can === undefined) {
    can =
      settingsAsStyleSheets(source).some(holdsClassSelector) ||
      holdsClassSelectorInClassDefs(source)
    readsClassBySource.set(source, can)
  }
  return can
}

/**
 * Whether `node` holds a class text that the CSS of the diagram can read as it
 * is written: a node that `classAttributeSlots` lists, in a diagram whose CSS
 * can read the attribute (`canReadClassAttribute`).
 */
export function holdsReadableClassText(source: Source, node: Node): boolean {
  return (
    classAttributeSlots[node.type] !== undefined &&
    canReadClassAttribute(source)
  )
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
 * `*=`. Blanks may stand between the parts, and the namespace prefix `*|` or
 * `|` before the name; a letter of the name may be written as an escape of CSS
 * (`[\63 lass*="a b"]`). A comment of CSS stands for a blank, as it separates
 * two tokens: between the parts it is one more blank, inside the name it splits
 * the name, which makes a selector on another attribute (drawn the same for
 * either whitespace), and a selector inside a comment counts nothing. A named
 * prefix (`[svg|class*="a b"]`) and `~=` are left out: both were drawn the same
 * for either whitespace (docs/compatibility.md, Class texts that CSS can read).
 */
function holdsClassSelector(text: string): boolean {
  const lower = withoutCssComments(text, " ").toLowerCase()
  for (
    let open = lower.indexOf("[");
    open !== -1;
    open = lower.indexOf("[", open + 1)
  ) {
    const nameStart = skipNamespacePrefix(lower, skipBlanks(lower, open + 1))
    const nameEnd = skipClassName(lower, nameStart)
    if (nameEnd !== -1 && readsWholeValue(lower, skipBlanks(lower, nameEnd)))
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
 * start there. A letter of it may be written as an escape of CSS (`\63 lass`,
 * `c\lass`), which `readCssEscape` reads.
 */
function skipClassName(text: string, from: number): number {
  let index = from
  for (const letter of "class") {
    const [character, end] =
      text[index] === "\\"
        ? readCssEscape(text, index)
        : [text.charAt(index), index + 1]
    if (character.toLowerCase() !== letter) return -1
    index = end
  }
  return index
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

/** Where the blanks of CSS that start at `from` end. */
function skipBlanks(text: string, from: number): number {
  let index = from
  while (isBlank(text[index])) index++
  return index
}
