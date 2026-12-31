import type { Node } from "@mmd-toolkit/ast"
import { canReadStyleColor, findAttributeColor } from "./attribute-selectors.ts"
import { visitorKeys } from "@mmd-toolkit/parser"
import { answerAboutColor, findColorFunctionCommas } from "./color-reading.ts"
import { findWrittenWhitespaceEnd } from "./gap.ts"
import { toAsciiLowerCase } from "./layout.ts"
import { findAgentflowKeptLines } from "./agentflow-kept-lines.ts"
import { findClassKeptLines } from "./class-kept-lines.ts"
import { findFlowchartKeptLines } from "./flowchart-kept-lines.ts"
import {
  findEndBeforeDroppedStyleSemicolons,
  findStyleEndTail,
  keepsTrailingLineSeparators,
  lineEndOf,
  lineStartOf,
  withJoinedLines,
} from "./kept-lines.ts"
import { findDroppedSeparator } from "./er-layout.ts"
import { findTreemapStyleEnd } from "./treemap-layout.ts"
import { findStateStyleEnd } from "./state-layout.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findTriviaAt,
  isSpaceOrTab,
  isWhitespace,
  readDiagramText,
  textRead,
} from "./source.ts"
import { readStyleList } from "./statement-rules.ts"
import {
  isSpaceTabOrSeparator,
  readsStyleAsDescription,
  styleColorEdits,
  trimStyle,
} from "./style-text.ts"

/**
 * The fields that hold the text of a style, by the type of the node: a
 * `style`, a `classDef`, a `linkStyle`, and the styles of a point of a
 * quadrant chart and of a Venn diagram (docs/compatibility.md, Colors that are
 * drawn the same). The `classDef` of a class diagram is not among them: a version that counts has no
 * `classDef` there and draws its words as the text of classes, so the case of a
 * color changes the drawing.
 */
const styleFields: Readonly<Record<string, readonly string[]>> = {
  AgentflowClassDefStatement: ["styles"],
  AgentflowDefaultLinkStyleStatement: ["styles"],
  AgentflowLinkStyleStatement: ["styles"],
  AgentflowStyleStatement: ["styles"],
  BlockClassDefStatement: ["styles"],
  BlockStyleStatement: ["styles"],
  ClassStyleStatement: ["styles"],
  ErClassDefStatement: ["styles"],
  ErStyleStatement: ["styles"],
  FlowchartClassDefStatement: ["styles"],
  FlowchartDefaultLinkStyleStatement: ["styles"],
  FlowchartLinkStyleStatement: ["styles"],
  FlowchartStyleStatement: ["styles"],
  QuadrantClassDefStatement: ["styles"],
  QuadrantPointStatement: ["styles"],
  RequirementClassDefStatement: ["styles"],
  RequirementStyleStatement: ["styles"],
  StateClassDefStatement: ["styles"],
  StateStyleStatement: ["styles"],
  TreemapClassDefStatement: ["style"],
  UsecaseClassDefStatement: ["styles"],
  UsecaseStyleStatement: ["styles"],
  VennStyleProperty: ["value"],
}

/**
 * The node whose text may be a color function that stands alone, in a node of
 * the types that hold one: the color of a `rect` and the part of a `box` text
 * that mermaid.js asks the browser about, in a sequence diagram, and the value
 * of a property of a Venn style (docs/compatibility.md, Colors that are drawn
 * the same).
 */
function colorFunctionOf(node: Node): Node | null {
  switch (node.type) {
    case "SequenceBoxText":
      return node.colorCandidate
    case "SequenceRectStatement":
      return node.color?.value ?? null
    case "VennStyleProperty":
      return node.value
    default:
      return null
  }
}

/**
 * Records the respelling of a color function that stands alone in its text: no
 * space or tab just after the `(`, before a comma, or before the `)`, and one
 * space after each comma, where mermaid.js draws the same figure
 * (docs/compatibility.md, Colors that are drawn the same). A directive in one of
 * these places touches both units, and after a comma it stands between two
 * spaces (docs/compatibility.md, Directives between tokens).
 */
function findColorFunctionRespellings(
  source: Source,
  found: Map<number, { readonly end: number; readonly text: string }>,
  node: Node,
): void {
  const target = colorFunctionOf(node)
  if (target === null) return
  const [start, end] = target.range
  const text = textRead(source, start, end)
  // A `box` whose color a browser does not read has its whole text as its
  // title, where the respelling would be drawn.
  if (node.type === "SequenceBoxText" && answerAboutColor(text) !== "color")
    return
  const { offsetOf } = readDiagramText(source)
  const readStart = textRead(source, 0, start).length
  // CSS reads the name of a function in any case.
  const commas = findColorFunctionCommas(toAsciiLowerCase(text))
  if (commas === null) return

  /** Whether the character of the text read at an index is a space or a tab. */
  function isBlank(index: number): boolean {
    return isSpaceOrTab(text[index])
  }

  /**
   * Drops the character of the text read at an index. In the text read, the
   * whitespace on the two sides of a directive is one run.
   */
  function drop(index: number): void {
    const offset = offsetOf(readStart + index)
    found.set(offset, { end: offset + 1, text: "" })
  }

  for (let index = text.indexOf("(") + 1; isBlank(index); index++) drop(index)
  for (const mark of [...commas, text.length - 1])
    for (let index = mark - 1; isBlank(index); index--) drop(index)
  for (const comma of commas) {
    // One space after the comma, and one after each directive in the gap.
    const from = offsetOf(readStart + comma)
    let to = from + 1
    let printed = ", "
    for (;;) {
      while (isSpaceOrTab(source.text[to])) to++
      const directive = findTriviaAt(source, to)
      if (directive === undefined) break
      printed += `${source.text.slice(to, directive.range[1])} `
      to = directive.range[1]
    }
    if (source.text.slice(from, to) !== printed)
      found.set(from, { end: to, text: printed })
  }
}

/**
 * The end of the Db text that the printer keeps for a style. Graph and class
 * literals can leave their last whitespace outside their range; only the
 * existing kept-line plan prints that suffix. A treemap can instead drop a
 * semicolon and the padding inside the literal (docs/compatibility.md, Colors
 * that are drawn the same; Whitespace at the end of a style).
 */
function styleColorEnd(
  source: Source,
  statement: Node,
  style: Node,
  isLast: boolean,
): number {
  // The `;` that go with a style line are not printed.
  const end = findEndBeforeDroppedStyleSemicolons(source, style.range)
  // State removes a literal semicolon before trimming its Db style. An
  // entity's semicolon stays part of the color word; whitespace before the
  // semicolon or the line rule prevents it from ending an entity.
  if (
    isLast &&
    (statement.type === "StateClassDefStatement" ||
      statement.type === "StateStyleStatement") &&
    style.type === "StateLiteral" &&
    source.text[end - 1] === ";" &&
    (source.ignoredSemicolons.has(end - 1) ||
      isWhitespace(source.text[end - 2])) &&
    (statement.type === "StateStyleStatement" ||
      !textRead(source, style.range[0], end - 1).includes(";"))
  )
    return findStateStyleEnd(source, style)
  if (statement.type === "TreemapClassDefStatement")
    return Math.min(end, findTreemapStyleEnd(source, statement) ?? end)
  // An ER diagram drops the U+2028 or U+2029 that ends the last style, so the
  // color before it ends the printed text.
  if (
    isLast &&
    (statement.type === "ErClassDefStatement" ||
      statement.type === "ErStyleStatement")
  ) {
    const separator = findDroppedSeparator(source, style, statement.range[1])
    if (separator >= 0) return separator
  }
  // The characters that end such a statement are printed, so they follow the
  // color.
  const tail = isLast ? findStyleEndTail(source, statement) : undefined
  if (tail !== undefined) return tail.end
  const { body } = source.root
  const plan =
    body.type === "FlowchartDiagram"
      ? findFlowchartKeptLines(source)
      : body.type === "AgentflowDiagram"
        ? findAgentflowKeptLines(source)
        : body.type === "ClassDiagram"
          ? findClassKeptLines(source)
          : undefined
  if (plan === undefined) return end
  const readEnd = findWrittenWhitespaceEnd(source, end)
  // Padding before another comma is still printed with that style.
  if (!isLast) return readEnd
  const kept = withJoinedLines(source, plan)
  const line = lineStartOf(source, end)
  const printedEnd =
    kept.verbatim.has(line) ||
    (kept.joined.has(line) &&
      keepsTrailingLineSeparators(source, end, lineEndOf(source, end)))
      ? readEnd
      : end
  return Math.min(readEnd, printedEnd)
}

/**
 * Records the respelling in lower case of each color in the text of a style
 * below `node` (see `styleColorEdits`): the form of Prettier's CSS formatter,
 * which draws the same figure, and the space after each comma of a color
 * function that stands alone in its text (docs/compatibility.md, Colors that
 * are drawn the same). A selector that compares an attribute by value keeps the
 * case of the colors that can supply it, and in the colors of a sequence or a
 * Venn diagram also the whitespace. The style layout keeps the whitespace in
 * the parentheses of a style (see `readStyleList`).
 */
export function findColorRespellings(
  source: Source,
  found: Map<number, { readonly end: number; readonly text: string }>,
  node: Node = source.root,
): void {
  const kept = findAttributeColor(source, node)
  if (kept === null) findColorFunctionRespellings(source, found, node)
  // mermaid.js 10.9.8 draws the text of such a `style` as the description of a
  // state, so the case of a color changes the drawing there.
  const fields =
    node.type === "StateStyleStatement" &&
    readsStyleAsDescription(source, node.styles)
      ? []
      : (styleFields[node.type] ?? [])
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    const readings =
      key === "styles" && fields.includes(key)
        ? readStyleList(
            source,
            node.type,
            (value as readonly (Node | null)[]).filter(
              (style) => style !== null,
            ),
          )
        : []
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      if (item === kept) continue
      if (!fields.includes(key)) {
        findColorRespellings(source, found, item)
        continue
      }
      if (node.type === "VennStyleProperty" && item.type === "StringLiteral") {
        // quote-form.ts has already replaced the whole string if it loses
        // its quotes. Apply the edits of the bare value to that replacement.
        const start = item.range[0]
        const bare = found.get(start)
        if (bare === undefined) continue
        const innerStart = start + 1
        const edits = styleColorEdits(source, innerStart, bare.end - 1)
        if (edits.length === 0) continue
        const characters = bare.text.split("")
        for (const { range, replacement } of edits)
          characters[range[0] - innerStart] = replacement
        found.set(start, { end: bare.end, text: characters.join("") })
        continue
      }
      // A block `classDef` drops a U+2028 or U+2029 at the start of a style
      // with the spaces and tabs there, so a color after one is a word of its
      // own (docs/block.md, Colors).
      const start =
        node.type === "BlockClassDefStatement"
          ? trimStyle(source, item.range, { isBlank: isSpaceTabOrSeparator })[0]
          : item.range[0]
      const end = styleColorEnd(
        source,
        node,
        item,
        !Array.isArray(value) || child === value.at(-1),
      )
      // CSS reads the styles as one text, so a style can start inside a string,
      // a comment, or `url(` that a style before it opens.
      const reading =
        readings[
          findFirstIndex(readings, (read) => read.start > item.range[0]) - 1
        ]
      for (const { range, replacement } of styleColorEdits(
        source,
        start,
        end,
        reading?.continuedUntil,
      )) {
        if (canReadStyleColor(source, node.type, item.range[0], range[0]))
          continue
        found.set(range[0], { end: range[1], text: replacement })
      }
    }
  }
}
