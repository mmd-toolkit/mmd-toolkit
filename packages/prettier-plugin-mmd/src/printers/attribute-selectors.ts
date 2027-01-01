import type { Node } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import { readOnce } from "./collections.ts"
import { walk } from "./layout.ts"
import type { Source } from "./source.ts"
import { isCssWhitespace, textRead } from "./source.ts"
import { answerAboutColor } from "./color-reading.ts"
import type { CssReading } from "./css-reading.ts"
import {
  findSelectorBrackets,
  readCssEscape,
  skipSpaceAndComments,
} from "./css-reading.ts"
import { readStyleSheets, settingsDrawByHand } from "./settings.ts"
import { readStyles } from "./style-text.ts"
import { readClassDef } from "./styled-texts.ts"
import { classAttributeSlots } from "./text-slots.ts"

/** An attribute of the drawing that can hold a color as it is written. */
type ColorAttribute = "style" | "fill" | "stroke"

const readsClassBySource = new WeakMap<Source, boolean>()
const readsColorBySource: Record<ColorAttribute, WeakMap<Source, boolean>> = {
  style: new WeakMap(),
  fill: new WeakMap(),
  stroke: new WeakMap(),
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
 * `classDef` of a block or a state diagram (see `holdsSelectorInClassDefs`).
 * The unit is the diagram: the CSS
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
      ) || holdsSelectorInClassDefs(source, holdsClassSelector)
    readsClassBySource.set(source, can)
  }
  return can
}

/**
 * The color to keep when a style sheet compares an attribute by value. CSS
 * applies to the whole diagram, and formatting never writes a selector. For
 * `fill`, keep every `rect` and `box` color. A candidate that no browser reads
 * as a color starts the title of the `box`. For `stroke`, keep `stroke` in every
 * Venn style, and `fill` too in the hand-drawn look, where it can supply the
 * outline (docs/compatibility.md, Colors that are drawn the same).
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
        answerAboutColor(textRead(source, ...candidate.range)) !== "not a color"
        ? candidate
        : null
    }
    case "VennStyleProperty":
      return (node.key.name === "stroke" ||
        (node.key.name === "fill" && settingsDrawByHand(source))) &&
        canReadColorAttribute(source, "stroke")
        ? node.value
        : null
    default:
      return null
  }
}

/**
 * Whether the CSS of the diagram compares by value an attribute that can hold
 * the text at `at`, a color or a `(`, in the style of `statement` that
 * starts at `from`. mermaid.js splits styles at each `,`, and a literal of a
 * class diagram holds the whole list, so the key is what stands between the
 * last `,` and the next `:`. The whitespace in it is left out, as ER,
 * requirement, and class diagrams read a key. Where the last `,` is escaped or
 * in a string, it need not start a declaration, so each of the three
 * attributes can matter (docs/compatibility.md, Colors that are drawn the
 * same).
 */
export function canReadStyleColor(
  source: Source,
  statement: Node["type"],
  from: number,
  at: number,
): boolean {
  // Without such a selector the key makes no difference, and is not read.
  const all: readonly ColorAttribute[] = ["style", "fill", "stroke"]
  if (!all.some((name) => canReadColorAttribute(source, name))) return false
  const before = textRead(source, from, at)
  const comma = before.lastIndexOf(",")
  const isKeyUnknown =
    before[comma - 1] === "\\" ||
    (comma !== -1 &&
      // An entity can write a quote.
      [...before].some((character) => `"'#`.includes(character)) &&
      readStyles(source, from, at).at(-1)?.startsInString === true)
  const [declared = ""] = before.slice(comma + 1).split(":")
  const key = [...declared].filter((c) => !isCssWhitespace(c)).join("")
  const attributes = isKeyUnknown
    ? all
    : styleColorAttributes(statement, key, strokesFill(source, statement))
  return attributes.some((name) => canReadColorAttribute(source, name))
}

/**
 * Whether the data blocks of the diagram name both an `icon` and a `form`.
 * mermaid.js lays the blocks of one node over each other, so the two may stand
 * in different blocks. YAML reads escapes in a key, so a block with a `\` may
 * name either.
 */
const holdsIconShape = readOnce((diagram) => {
  let icon = false
  let form = false
  traverseNodes(diagram, {
    enterNode(node) {
      if (
        node.type !== "FlowchartDataBlock" &&
        node.type !== "AgentflowDataBlock"
      )
        return
      const escaped = node.value.includes("\\")
      icon ||= escaped || node.value.includes("icon")
      form ||= escaped || node.value.includes("form")
    },
    leaveNode() {
      // The blocks are read on the way down.
    },
  })
  return icon && form
})

/**
 * Whether a `fill` of the style of a statement of the type `statement` can be
 * drawn as strokes: by the hand-drawn look, and on the outline of the icon
 * shapes of a flowchart or an agentflow diagram, which take a `form`
 * (docs/compatibility.md, Colors that are drawn the same).
 */
function strokesFill(source: Source, statement: Node["type"]): boolean {
  return (
    settingsDrawByHand(source) ||
    ((statement.startsWith("Flowchart") || statement.startsWith("Agentflow")) &&
      holdsIconShape(source.root.body))
  )
}

/**
 * The attributes that can hold a color of the style `key` in a statement of the
 * type `statement`: none for a statement that is not listed. Every shape counts.
 * A fill is drawn with strokes only where `strokes` is true (see
 * `strokesFill`).
 */
function styleColorAttributes(
  statement: Node["type"],
  key: string,
  strokes: boolean,
): readonly ColorAttribute[] {
  switch (statement) {
    // A node.
    case "AgentflowStyleStatement":
    case "BlockClassDefStatement":
    case "BlockStyleStatement":
    case "ClassClassDefStatement":
    case "ClassStyleStatement":
    case "ErClassDefStatement":
    case "ErStyleStatement":
    case "FlowchartStyleStatement":
    case "RequirementClassDefStatement":
    case "RequirementStyleStatement":
    case "StateClassDefStatement":
    case "StateStyleStatement":
      if (key === "fill")
        return strokes ? ["style", "fill", "stroke"] : ["style", "fill"]
      return key === "stroke" ? ["style", "stroke"] : ["style"]
    // An edge. Its arrowheads take the `stroke` in `stroke` and in `fill`.
    case "AgentflowDefaultLinkStyleStatement":
    case "AgentflowLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement":
    case "FlowchartLinkStyleStatement":
      return key === "stroke" ? ["style", "stroke", "fill"] : ["style"]
    // A node or an edge.
    case "AgentflowClassDefStatement":
    case "FlowchartClassDefStatement":
      if (key === "fill")
        return strokes ? ["style", "fill", "stroke"] : ["style", "fill"]
      return key === "stroke" ? ["style", "stroke", "fill"] : ["style"]
    // A node or an edge. No node of a usecase diagram takes a `fill` in `fill`.
    case "UsecaseClassDefStatement":
    case "UsecaseStyleStatement":
      if (key === "stroke") return ["style", "stroke", "fill"]
      return key === "fill" && strokes ? ["style", "stroke"] : ["style"]
    case "TreemapClassDefStatement":
      return ["style"]
    // A point of a quadrant chart is a circle.
    case "QuadrantClassDefStatement":
    case "QuadrantPointStatement":
      if (key === "color") return ["fill"]
      return key === "stroke-color" ? ["stroke"] : []
    default:
      return []
  }
}

/**
 * Whether the CSS of the diagram has an attribute selector on the attribute
 * `name` that compares the value: a style sheet of the settings, or a
 * `classDef` of a block or a state diagram (see `holdsSelectorInClassDefs`).
 * Such a
 * selector can distinguish the case of hexadecimal digits and the spaces in a
 * color function. Every operator counts, `~=` too: a space added after a comma
 * splits a word that it reads. A selector that only asks for the attribute
 * (`[fill]`) does not.
 */
function canReadColorAttribute(source: Source, name: ColorAttribute): boolean {
  let can = readsColorBySource[name].get(source)
  if (can === undefined) {
    /** Whether the CSS has such a selector. */
    function holds(css: string, reading: CssReading): boolean {
      return holdsAttributeSelector(
        css,
        reading,
        name,
        (index) => css.startsWith("~=", index) || readsWholeValue(css, index),
      )
    }

    can =
      readStyleSheets(source).some(({ css, startsIn }) =>
        holds(css, { startsIn, readsStylisComments: true }),
      ) || holdsSelectorInClassDefs(source, holds)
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
 * Whether a `classDef` of a block or a state diagram holds a selector that
 * `holds` looks for. The selector of a rule nested in that of the class counts:
 * `&` in it selects the node, and an element inside it can carry a style, while
 * a selector such as `:is(& , …)` reaches elements that the class does not name.
 * So does one after a `}`: some versions that count put the styles of a class
 * into the style sheet as they are written, so what follows the `}` is a rule of
 * its own; the others reject that value or do not read the selector
 * (docs/compatibility.md, Class texts that CSS can read). The comments are read
 * as CSS reads them and not also as stylis does: a `classDef` is one line, so a
 * `//` that stylis reads as a comment hides the rest of it, and `#10;` writes a
 * line feed only after stylis has read the text.
 */
function holdsSelectorInClassDefs(
  source: Source,
  holds: (css: string, reading: CssReading) => boolean,
): boolean {
  let found = false
  walk(source.root, (node) => {
    if (
      found ||
      (node.type !== "BlockClassDefStatement" &&
        node.type !== "StateClassDefStatement")
    )
      return
    found = holds(readClassDef(source, node), {
      startsIn: "sheet",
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
