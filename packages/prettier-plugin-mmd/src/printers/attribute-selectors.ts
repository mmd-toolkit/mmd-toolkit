import type {
  Identifier,
  Node,
  StringLiteral,
  VennStyleProperty,
} from "@mmd-toolkit/ast"
import { includesLineSeparator } from "./gap.ts"
import { walk } from "./layout.ts"
import type { Source } from "./source.ts"
import { textRead } from "./source.ts"
import { answerAboutColor } from "./color-reading.ts"
import type { CssReading } from "./css-reading.ts"
import {
  findSelectorBrackets,
  readCssEscape,
  skipSpaceAndComments,
} from "./css-reading.ts"
import { readStyleSheets } from "./settings.ts"
import { readBlockClassDef } from "./styled-texts.ts"
import { classAttributeSlots } from "./text-slots.ts"

const readsClassBySource = new WeakMap<Source, boolean>()
const drawnBoxTextsBySource = new WeakMap<Source, ReadonlySet<Node>>()
const vennStrokeValuesBySource = new WeakMap<Source, ReadonlySet<Node>>()
const readsColorBySource = {
  fill: new WeakMap<Source, boolean>(),
  stroke: new WeakMap<Source, boolean>(),
}

/**
 * Whether the CSS of the diagram can read the value of a `class` attribute as
 * it is written, so that the whitespace in a class text is drawn. A selector
 * that reads the words (`.a`, `[class~="a"]`, `[class]`) is drawn the same for
 * any whitespace between them; an attribute selector that compares the whole
 * value (`[class*="a b"]`, `[class^=" a"]`, `[class="a"]`) is not. CSS reaches
 * the drawing in two ways that were drawn: the style sheets of the settings,
 * which are read as for `white-space` (`readStyleSheets`, with the comments
 * read both as CSS reads them and as 11.7.0 does), and the styles of a
 * `classDef` of a block diagram in 11.7.0. The unit is the diagram: the CSS
 * applies to the whole figure, and formatting never writes a selector, so the
 * answer is the same for the written text and for the printed text
 * (docs/compatibility.md, Class texts that CSS can read). A setting of the host
 * of mermaid.js, outside the text, is not read.
 */
export function canReadClassAttribute(source: Source): boolean {
  let can = readsClassBySource.get(source)
  if (can === undefined) {
    can =
      readStyleSheets(source).some(({ css, startsIn }) =>
        holdsClassSelector(css, { startsIn, readsStylisComments: true }),
      ) || holdsClassSelectorInClassDefs(source)
    readsClassBySource.set(source, can)
  }
  return can
}

/**
 * The color of `node` that mermaid.js can write as it is into an attribute that
 * the CSS of the diagram can read, or null: the color of a `rect` and the color
 * candidate of a drawn `box`, which go into `fill`, and the value of a Venn style
 * that the hand-drawn look writes into `stroke` (see `findStrokeValues`). A
 * color candidate that a browser does not read is the start of the title of its
 * `box` and goes into no attribute. The look is not read: the host of
 * mermaid.js can set it too (docs/compatibility.md, Colors that are drawn the
 * same).
 */
export function findAttributeColor(source: Source, node: Node): Node | null {
  switch (node.type) {
    case "SequenceRectStatement":
      return node.color !== null && canReadColorAttribute(source, "fill")
        ? node.color
        : null
    case "SequenceBoxText": {
      const candidate = node.colorCandidate
      return candidate !== null &&
        canReadColorAttribute(source, "fill") &&
        findDrawnBoxTexts(source).has(node) &&
        answerAboutColor(textRead(source, ...candidate.range)) !== "not a color"
        ? candidate
        : null
    }
    case "VennStyleProperty":
      return canReadColorAttribute(source, "stroke") &&
        findStrokeValues(source).has(node)
        ? node.value
        : null
    default:
      return null
  }
}

/**
 * A box can supply a color only if it holds a `participant` or `actor`
 * statement. A U+2028 or U+2029 in the box text makes the fill transparent.
 * Whitespace before the text is outside its value (diagrams/sequence.md,
 * The line context, and ast/sequence.md, SequenceBoxText).
 */
function findDrawnBoxTexts(source: Source): ReadonlySet<Node> {
  let texts = drawnBoxTextsBySource.get(source)
  if (texts !== undefined) return texts
  const found = new Set<Node>()
  walk(source.root, (node) => {
    if (
      node.type === "SequenceBoxStatement" &&
      node.text !== null &&
      !includesLineSeparator(node.text.value) &&
      node.body.some(({ type }) => type === "SequenceParticipantStatement")
    )
      found.add(node.text)
  })
  texts = found
  drawnBoxTextsBySource.set(source, texts)
  return texts
}

/**
 * The hand-drawn look matches the sorted targets of a Venn style, joined
 * with `|`, to the name of a `set`. The last value of each key wins, even
 * an empty string. Store that as null so an empty `stroke` gives way to
 * `fill` and an empty `fill` supplies no color (docs/compatibility.md,
 * Colors that are drawn the same).
 */
function findStrokeValues(source: Source): ReadonlySet<Node> {
  let values = vennStrokeValuesBySource.get(source)
  if (values !== undefined) return values
  const sets = new Set<string>()
  const strokes = new Map<string, VennStyleProperty | null>()
  const fills = new Map<string, VennStyleProperty | null>()
  walk(source.root, (node) => {
    if (node.type === "VennSubsetStatement" && node.kind === "set")
      sets.add(vennNameOf(node.sets[0]))
    if (node.type !== "VennStyleStatement") return
    const target = node.targets.map(vennNameOf).sort().join("|")
    for (const property of node.properties) {
      const value = property.value.value === "" ? null : property
      if (property.key.name === "stroke") strokes.set(target, value)
      if (property.key.name === "fill") fills.set(target, value)
    }
  })
  values = new Set(
    [...sets].flatMap((set) => strokes.get(set) ?? fills.get(set) ?? []),
  )
  vennStrokeValuesBySource.set(source, values)
  return values
}

/** The name that mermaid.js reads for a set or a target of a Venn diagram. */
function vennNameOf(node: Identifier | StringLiteral): string {
  return node.type === "Identifier" ? node.name : node.value
}

/**
 * Whether a style sheet of the settings has an attribute selector on the
 * attribute `name` that compares the value, so that the spaces of a color
 * written into it are drawn. Every operator counts, `~=` too: a space added
 * after a comma splits a word that it reads. A selector that only asks for the
 * attribute (`[fill]`) does not.
 */
function canReadColorAttribute(
  source: Source,
  name: "fill" | "stroke",
): boolean {
  let can = readsColorBySource[name].get(source)
  if (can === undefined) {
    can = readStyleSheets(source).some(({ css, startsIn }) =>
      holdsAttributeSelector(
        css,
        { startsIn, readsStylisComments: true },
        name,
        (index) => css.startsWith("~=", index) || readsWholeValue(css, index),
      ),
    )
    readsColorBySource[name].set(source, can)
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
 * versions that count reject the value or do not read the selector
 * (docs/compatibility.md, Class texts that CSS can read). The comments are read
 * as CSS reads them and not also as stylis does: a `classDef` is one line, so a
 * `//` that stylis reads as a comment hides the rest of it, and `#10;` writes a
 * line feed only after stylis has read the text.
 */
function holdsClassSelectorInClassDefs(source: Source): boolean {
  let found = false
  walk(source.root, (node) => {
    if (found || node.type !== "BlockClassDefStatement") return
    found = holdsClassSelector(readBlockClassDef(source, node), {
      startsIn: "rule",
      readsStylisComments: false,
    })
  })
  return found
}

/**
 * Whether a rule of the text has an attribute selector on `class` that compares
 * the whole value (see `holdsAttributeSelector`). `~=` is left out: it was
 * drawn the same for either whitespace (docs/compatibility.md, Class texts that
 * CSS can read).
 */
function holdsClassSelector(css: string, reading: CssReading): boolean {
  return holdsAttributeSelector(css, reading, "class", (index) =>
    readsWholeValue(css, index),
  )
}

/**
 * Whether a rule of the text has an attribute selector on the attribute `name`,
 * given in lower case, whose operator `compares` takes at its index (see
 * `findSelectorBrackets`): `[`, the name in any case (CSS reads the name of an
 * attribute of an HTML element in any case), and the operator. Blanks may stand
 * between the parts, and the namespace prefix `*|` or `|` before the name; a
 * letter of the name may be written as an escape of CSS
 * (`[\63 lass*="a b"]`). A comment of CSS stands for a blank, as it separates
 * two tokens: between the parts it is one more blank, inside the name it splits
 * the name, which makes a selector on another attribute. A named prefix
 * (`[svg|class*="a b"]`) is left out: it was drawn the same for either text
 * (docs/compatibility.md, Class texts that CSS can read).
 */
function holdsAttributeSelector(
  css: string,
  reading: CssReading,
  name: string,
  compares: (operator: number) => boolean,
): boolean {
  return findSelectorBrackets(css, reading).some((open) => {
    const nameStart = skipNamespacePrefix(
      css,
      skipSpaceAndComments(css, open + 1, false),
    )
    const nameEnd = skipName(css, nameStart, name)
    if (nameEnd === -1) return false
    return compares(skipSpaceAndComments(css, nameEnd, false))
  })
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
 * Where `name` that starts at `from` ends, or -1 where it does not start there.
 * A letter of it may be written as an escape of CSS (`\63 lass`, `c\lass`),
 * which `readCssEscape` reads.
 */
function skipName(text: string, from: number, name: string): number {
  let index = from
  for (const letter of name) {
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
 * Where the name of an attribute selector starts: after the namespace prefix
 * `*|` or `|` that stands before it, or at `from` where there is none.
 */
function skipNamespacePrefix(text: string, from: number): number {
  const wildcard = text[from] === "*" ? from + 1 : from
  return text[wildcard] === "|" && text[wildcard + 1] !== "="
    ? wildcard + 1
    : from
}
