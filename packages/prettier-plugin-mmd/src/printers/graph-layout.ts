import type {
  AgentflowClickCallbackStatement,
  AgentflowClickUrlStatement,
  AgentflowDiagram,
  AgentflowLabel,
  Node,
  Range,
  AgentflowLink,
  AgentflowShape,
  FlowchartClickCallbackStatement,
  FlowchartClickUrlStatement,
  FlowchartDiagram,
  FlowchartLabel,
  FlowchartLink,
  FlowchartShape,
  AgentflowStatement,
  FlowchartStatement,
  Token,
} from "@mmd-toolkit/ast"
import { findFillOfLabel } from "./flowchart-link-styles.ts"
import type { StyleListUse } from "./statement-rules.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  collectAtoms,
  expectToken,
  expectValue,
  keptAsWritten,
  layoutCompactEmptyDescriptionBlock,
  spansLinesThatCannotJoin,
  walk,
} from "./layout.ts"
import type { KeptLines } from "./kept-lines.ts"
import { findStyleEndTail } from "./kept-lines.ts"
import {
  holdsJoiningRegion,
  holdsNoStatement,
  lineEndOf,
  lineStartOf,
  findLineFeedAfterDirective,
} from "./kept-lines.ts"
import {
  findCallParentheses,
  readCallArguments,
  type CallArguments,
  type CallParentheses,
  accessibilityRules,
  endOfJoinedStyle,
  hasBlankStrokeValue,
} from "./statement-rules.ts"
import { findWrittenWhitespaceEnd } from "./gap.ts"
import type { Source } from "./source.ts"
import { trimBlanksEnd } from "./padded-text.ts"
import { findRespellings } from "./spelling.ts"
import { gapAfterMark } from "./tag-attributes.ts"
import {
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokenStartingAt,
  findTokenEndingBefore,
  findTriviaBetween,
  isAtLineEnd,
  isWhitespace,
  isCssWhitespace,
  skipBlanks,
  skipBlanksAndRemoved,
  textRead,
} from "./source.ts"

type GraphLabel = AgentflowLabel | FlowchartLabel
type GraphLink = AgentflowLink | FlowchartLink
type GraphShape = AgentflowShape | FlowchartShape
type GraphCallbackStatement =
  AgentflowClickCallbackStatement | FlowchartClickCallbackStatement
type GraphClickStatement =
  | GraphCallbackStatement
  | AgentflowClickUrlStatement
  | FlowchartClickUrlStatement

/**
 * Starts the lines of a click statement after its ids at the first column,
 * where a line break stays there, as after a comment line: mermaid.js rejects
 * whitespace at the start of such a line, as `cb` indented after `click A` and
 * a comment line. The lines after `call` can be indented (docs/flowchart.md,
 * Multi-line statements).
 */
export function startClickLinesAtFirstColumn(
  source: Source,
  statement: GraphClickStatement,
  atoms: Atom[],
): void {
  const idsEnd =
    statement.ids.findLast((id) => id !== null)?.range[1] ?? statement.range[0]
  let callbackAfterCall = Infinity
  if ("callback" in statement) {
    const { range } = statement.callback
    const before = findStructuralTokenEndingBefore(source, range[0])!
    if (before.value === "call" && before.range[0] >= idsEnd) {
      callbackAfterCall = range[0]
    }
  }
  for (const [index, atom] of atoms.entries()) {
    if (atom.start >= idsEnd && atom.start < callbackAfterCall) {
      atoms[index] = { ...atom, writtenIndentation: "" }
    }
  }
}

/** Adds the rules of a shape. */
export function addShapeRules(
  source: Source,
  shape: GraphShape,
  rules: Map<number, GapRule>,
  closers: Set<number>,
): void {
  const closing = expectToken(
    findStructuralToken(source, shape.label.range[1]),
    "the closing bracket of a shape",
  )
  closers.add(closing.range[0])
  if (shape.label.kind !== "text") {
    // The closing bracket touches the closing quote: mermaid.js reads the
    // whitespace after the quote as nothing (docs/flowchart.md, Label inner
    // whitespace).
    rules.set(closing.range[0], "none")
    addLabelStartRule(source, shape.label, "none", rules)
    return
  }
  const edge = labelEdgeRule(source, shape.label)
  rules.set(shape.label.range[0], labelStartRule(source, shape.label, edge))
  rules.set(closing.range[0], takesTextBefore(closing) ? "none" : edge)
}

/**
 * Adds the rules of the title of a heading, `subgraph S[ T ]` or
 * `flow F[ T ]`: the whitespace inside its brackets is dropped as for the
 * label of a shape, except where the label would be read otherwise (see
 * `labelEdgeRule`); a title in quotes has none before the quote and none
 * after it (docs/flowchart.md, Subgraph header).
 */
export function addHeadingTitleRules(
  source: Source,
  title: GraphLabel,
  rules: Map<number, GapRule>,
  closers: Set<number>,
): void {
  const closing = expectToken(
    findStructuralToken(source, title.range[1]),
    "the `]` after the title of a heading",
  )
  closers.add(closing.range[0])
  const edge = title.kind === "text" ? labelEdgeRule(source, title) : "none"
  rules.set(title.range[0], labelStartRule(source, title, edge))
  rules.set(closing.range[0], edge)
}

/** Adds the rules of a link. */
export function addLinkRules(
  source: Source,
  link: GraphLink,
  rules: Map<number, GapRule>,
  closers: Set<number>,
): void {
  rules.set(link.range[0], "space")
  rules.set(
    link.target.range[0],
    keepsLabelBetweenBars(source, link)
      ? "single"
      : gapAfterMark(source, link.arrow),
  )
  if (link.id !== null) {
    const at = expectToken(
      findStructuralToken(source, link.id.range[1]),
      "the `@` of an edge id",
    )
    expectValue(at, "@")
    rules.set(at.range[0], "none")
    rules.set((link.opening ?? link.arrow).range[0], "none")
    if (startsLikeArrow(link.id.name, link.type))
      rules.set(link.range[0], "none")
  }
  if (link.opening !== null) {
    const label = link.label as NonNullable<GraphLink["label"]>
    rules.set(label.range[0], gapAfterMark(source, link.opening))
    rules.set(link.arrow.range[0], "space")
    return
  }
  if (link.label === null) return
  const opening = expectToken(
    findStructuralToken(source, link.arrow.range[1]),
    "the first `|` of a link label",
  )
  expectValue(opening, "|")
  // A label after directives is printed between two arrows from its `|` on
  // (see `findLinkLabelRespellings`), one space from the directives.
  if (findRespellings(source).has(opening.range[0])) {
    rules.set(opening.range[0], "space")
    return
  }
  rules.set(opening.range[0], "none")
  const closing = expectToken(
    findStructuralToken(source, link.label.range[1]),
    "the second `|` of a link label",
  )
  expectValue(closing, "|")
  closers.add(closing.range[0])
  if (link.label.kind !== "text") {
    // The closing `|` touches the closing quote, as the closing bracket of a
    // shape does (docs/flowchart.md, Label inner whitespace).
    rules.set(closing.range[0], "none")
    addLabelStartRule(source, link.label, "none", rules)
    return
  }
  const edge = labelEdgeRule(source, link.label)
  rules.set(link.label.range[0], labelStartRule(source, link.label, edge))
  rules.set(closing.range[0], edge)
}

/**
 * Whether a link is printed with its label between two `|`: the node after the
 * second `|` is then read after at most one whitespace character, by
 * mermaid.js in an agentflow diagram and by 11.x and before in a flowchart. A
 * label written between `|` may be respelled between two arrows, and one
 * written between two arrows between `|` (docs/flowchart.md, Link label form).
 */
function keepsLabelBetweenBars(source: Source, link: GraphLink): boolean {
  if (link.label === null) return false
  if (link.opening === null) {
    const respellings = findRespellings(source)
    const respelling = respellings.get(link.arrow.range[0])
    if (respelling !== undefined && respelling.end >= link.label.range[1])
      return false
    const bar = findStructuralToken(source, link.arrow.range[1])
    return bar === undefined || !respellings.has(bar.range[0])
  }
  const respelling = findRespellings(source).get(link.opening.range[0])
  return respelling !== undefined && respelling.end >= link.arrow.range[1]
}

/**
 * Adds the rule that the edge id of a link touches the data block before it:
 * `A@{ shape: circle }e1@--> B`, not `A@{ shape: circle } e1@--> B`
 * (docs/flowchart.md, Arrow spacing; docs/agentflow.md, Arrows). The pinned
 * mermaid.js reads both forms the same in a flowchart, but some versions that
 * count have no rule for a space after a data block before an edge id
 * (docs/compatibility.md, Forms kept for versions of mermaid.js that count),
 * and the agentflow diagram rejects it in every version. A directive or an ignored
 * `;` between them is removed before the text is read, so the edge id touches
 * it too. Call it after the rules of the links are set.
 */
export function addEdgeIdAfterDataBlockRules(
  source: Source,
  statement: Node,
  rules: Map<number, GapRule>,
): void {
  const dataBlockEnds = new Set<number>()
  walk(statement, (node) => {
    if (
      node.type === "FlowchartDataBlock" ||
      node.type === "AgentflowDataBlock"
    )
      dataBlockEnds.add(node.range[1])
  })
  if (dataBlockEnds.size === 0) return
  walk(statement, (node) => {
    if (node.type !== "FlowchartLink" && node.type !== "AgentflowLink") return
    if (node.id === null) return
    const before = findStructuralTokenEndingBefore(source, node.range[0])
    if (before !== undefined && dataBlockEnds.has(before.range[1]))
      rules.set(node.range[0], "none")
  })
}

/**
 * Whether an edge id starts as an arrow does (diagrams/flowchart.md, Arrows
 * and the lexical rule of the edge id; diagrams/agentflow.md, Arrows). Such an
 * id is an edge id only where no whitespace stands before it, as in
 * `A[x]--a@-->B`; after whitespace, the lexer reads the arrow and `a@` is its
 * text, or the input is rejected. So no whitespace is put before it.
 *
 * In flowchart these are `--a`, `==a`, `-.a`, `.-a`, with or without the head
 * `x`, `o`, or `<`, and `~~~a`, which takes no head. In agentflow they are
 * `--a` (also `---a` and `-->a`), `-.-a`, and `-..-a`, without a head: an id
 * such as `x--a`, `==a`, `-.a`, or `.-a` is read the same after whitespace.
 */
function startsLikeArrow(id: string, type: GraphLink["type"]): boolean {
  if (type === "AgentflowLink") {
    return id.startsWith("--") || startsWithDashedDots(id)
  }
  return (
    id.startsWith("~~~") ||
    startsWithArrowBody(id) ||
    (["x", "o", "<"].includes(id.charAt(0)) && startsWithArrowBody(id.slice(1)))
  )
}

/** Whether `text` starts with `-`, one or more dots, and `-`: `-.-`, `-..-`. */
function startsWithDashedDots(text: string): boolean {
  let dots = 0
  while (text.charAt(dots + 1) === ".") dots++
  return text.startsWith("-") && dots > 0 && text.charAt(dots + 1) === "-"
}

/** Whether `text` starts with `--`, `==`, `-.`, or dots and then `-`. */
function startsWithArrowBody(text: string): boolean {
  if (["--", "==", "-."].some((start) => text.startsWith(start))) return true
  let dots = 0
  while (text.charAt(dots) === ".") dots++
  return dots > 0 && text.charAt(dots) === "-"
}

/**
 * Whether a closing bracket of a slanted shape starts with a character that
 * a text run would take after whitespace: `?]` and `=]` (diagrams/flowchart.md,
 * the slanted context). `A[/a/?]` is a trapezoid-bottom with the label `a/`, but in
 * `A[/a/ ?]` the text run ` ?` takes the `?`, and the input is rejected. So
 * no space is put before such a bracket.
 */
function takesTextBefore(closing: Token): boolean {
  return closing.value.startsWith("?") || closing.value.startsWith("=")
}

/**
 * The rule for the whitespace on both sides of a label without quotes
 * (docs/flowchart.md, Label inner whitespace): none, as mermaid.js drops
 * that whitespace, except where the
 * whitespace before the label is kept (see `keepsLeadingWhitespace`). Then
 * one space stands on each side, so that the label looks as meant:
 * `A[ /x/]` becomes `A[ /x/ ]`. A space after a label does not change it.
 * A label that the printer puts in quotes starts and ends at them, so none
 * stays beside it (docs/agentflow.md, Quotes).
 * The whitespace before the label is looked for from the bracket, past the
 * directives between them: in `A[ %%{init: {}}%%/x/]`, the label starts
 * after the directive token.
 */
export function labelEdgeRule(source: Source, label: GraphLabel): GapRule {
  if (findRespellings(source).get(label.range[0])?.text.startsWith('"'))
    return "none"
  const before = expectToken(
    findStructuralTokenEndingBefore(source, label.range[0]),
    "the bracket before a label",
  )
  const hasWhitespaceBefore = [
    ...textRead(source, before.range[1], label.range[0]),
  ].some(isWhitespace)
  return hasWhitespaceBefore && keepsLeadingWhitespace(label) ? "space" : "none"
}

/**
 * The rule of the gap before a label that is printed without quotes, given the
 * rule `edge` of its edges: where directives stand between the bracket or the
 * bar and the label and the edge is none, they touch the bracket or the bar
 * and have one space after them, as Prettier prints a block comment after an
 * opening bracket. Where the label starts with characters that the whitespace
 * before it keeps apart from the bracket (see `keepsLeadingWhitespace`), a
 * space would make `A[%%{x}%%/x/]`, a trapezoid, a rectangle, and where the
 * label is printed in quotes, mermaid.js rejects a space before the quote; the
 * edge stays. A label in quotes that the printer prints without them is the
 * same label as the text without quotes, so that a second formatting prints
 * the same. mermaid.js removes the directives and drops the whitespace of the
 * label, so the Db is the same (docs/flowchart.md, Directives).
 */
function labelStartRule(
  source: Source,
  label: GraphLabel,
  edge: GapRule,
): GapRule {
  if (edge !== "none" || keepsLeadingWhitespace(label)) return edge
  const respelling = findRespellings(source).get(label.range[0])
  const printedBare =
    label.kind === "text"
      ? respelling?.text.startsWith('"') !== true
      : respelling !== undefined && !respelling.text.startsWith('"')
  if (!printedBare) return edge
  const before = expectToken(
    findStructuralTokenEndingBefore(source, label.range[0]),
    "the bracket before a label",
  )
  return findTriviaBetween(source, before.range[1], label.range[0]).some(
    (item) => item.type === "Directive",
  )
    ? "after"
    : edge
}

/** Sets the start rule of a label that is not a text, where it is `after`. */
function addLabelStartRule(
  source: Source,
  label: GraphLabel,
  edge: GapRule,
  rules: Map<number, GapRule>,
): void {
  const start = labelStartRule(source, label, edge)
  if (start === "after") rules.set(label.range[0], start)
}

/**
 * Whether the whitespace before a label without quotes is kept, as one
 * space, rather than removed (docs/flowchart.md, Label inner whitespace).
 * mermaid.js drops that whitespace,
 * but without it the label's first characters are read with the bracket or
 * the `|` before it:
 *
 * - a label that starts with `/`, `\`, `-`, or `"`: `A[ /x/]` is a rectangle
 *   with the label `/x/`, `A[/x/]` a lean-right with the label `x`;
 *   `A( -x-)` is a rounded, `A(-x-)` an ellipse; `A[/ "x /]` has the
 *   label `"x`, and `A[/"x/]` is rejected.
 * - a label whose first word, up to whitespace or a `"`, holds a `@` that no
 *   `{` or `"` follows: after the `>` of a flowchart shape and in agentflow,
 *   `A>x@]` is rejected, because `A>x@` is read as an edge id, and `A> x@]`
 *   has the label `x@`.
 *   The pinned mermaid.js stops the run of an edge id at the other brackets
 *   and at `|`, so it reads `A[x@]` and `A-->|x@|B` as it reads them with the
 *   whitespace. Some versions that count do not stop it there and reject
 *   them, and the formatted text is drawn by those versions too
 *   (docs/compatibility.md, Whitespace at the start of a label).
 *
 * The rule is the same for every shape and for the text between `|`, so that
 * it does not depend on which brackets a label has. The label's value is its
 * text without directives, as mermaid.js reads it.
 */
function keepsLeadingWhitespace(label: GraphLabel): boolean {
  const first = label.value.charAt(0)
  if (first === "/" || first === "\\" || first === "-" || first === '"') {
    return true
  }
  // The lexers that read an edge id take a run of characters that are no
  // whitespace and no `"`, an `@`, and a character that is no `{` and no `"`.
  for (
    let index = 0;
    index < label.value.length &&
    !isWhitespace(label.value.charAt(index)) &&
    label.value.charAt(index) !== '"';
    index++
  ) {
    const next = label.value.charAt(index + 1)
    if (label.value.charAt(index) === "@" && next !== "{" && next !== '"') {
      return true
    }
  }
  return false
}

/**
 * Graph headers share the authored keyword/direction layout. The direction
 * stands after one space, also where a symbol such as `<` touched the keyword
 * (docs/flowchart.md, Direction).
 */
export function layoutGraphHeader(
  source: Source,
  diagram: AgentflowDiagram | FlowchartDiagram,
  end: number,
): AtomLayout {
  if (holdsJoiningRegion(source, diagram.range[0], end))
    return keptAsWritten(diagram.range[0], end)
  const rules = new Map<number, GapRule>()
  if (diagram.direction !== null) {
    const keyword = expectToken(
      findStructuralToken(source, diagram.range[0]),
      "the keyword of a header",
    )
    const direction = expectToken(
      findStructuralToken(source, keyword.range[1]),
      "the direction of a header",
    )
    expectValue(direction, diagram.direction)
    rules.set(direction.range[0], "space")
  }
  return {
    atoms: collectAtoms(source, diagram.range[0], end, [], []),
    rules,
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/** How the styles of a flowchart or swimlane statement are printed. */
export function flowchartStyleListUse(
  source: Source,
  statement: FlowchartStatement,
): StyleListUse {
  // mermaid.js draws the same figure whatever the whitespace around the `:`
  // and the `,` of the styles, except before a style that starts with `fill`
  // in a `linkStyle` with link numbers, in the styles of a `linkStyle` where
  // mermaid.js reads them as the styles of a link, around a `,` that a string
  // holds, except in the `style` of a swimlane diagram (see
  // `StyleListUse.keepsStringGaps`), between `stroke` and the `:` in the
  // styles that can reach a link, and between `fill` and the `:` in a
  // `linkStyle` (docs/flowchart.md, Whitespace between tokens).
  const isLinkStyle =
    statement.type === "FlowchartLinkStyleStatement" ||
    statement.type === "FlowchartDefaultLinkStyleStatement"
  return {
    keepsSpaceBeforeFill: statement.type === "FlowchartLinkStyleStatement",
    labelStyleNames:
      (statement.type === "FlowchartStyleStatement" || isLinkStyle) &&
      source.root.diagramType !== "swimlane"
        ? ["color", "text-align"]
        : [],
    labelStyleGaps: "first",
    isLinkStyle,
    joinsStyles: isLinkStyle || statement.type === "FlowchartStyleStatement",
    keepsGapAfterStroke: statement.type !== "FlowchartStyleStatement",
    fillOfLabel:
      statement.type === "FlowchartLinkStyleStatement" ||
      statement.type === "FlowchartDefaultLinkStyleStatement"
        ? findFillOfLabel(source, statement)
        : null,
    escapesComma: statement.type === "FlowchartClassDefStatement",
    collapsesWordGaps: true,
    joinsFormFeeds: true,
    // The whitespace around a `,` that a string holds stays, except in the
    // `style` of a swimlane diagram, which every version that counts draws
    // the same without it (docs/flowchart.md, Whitespace between tokens).
    keepsStringGaps:
      statement.type !== "FlowchartStyleStatement" ||
      source.root.diagramType !== "swimlane",
  }
}

/** How the styles of an agentflow statement are printed. */
export function agentflowStyleListUse(
  statement: AgentflowStatement,
): StyleListUse {
  const isLinkStyle =
    statement.type === "AgentflowLinkStyleStatement" ||
    statement.type === "AgentflowDefaultLinkStyleStatement"
  return {
    keepsSpaceBeforeFill: statement.type === "AgentflowLinkStyleStatement",
    isLinkStyle,
    joinsStyles: isLinkStyle,
    keepsGapAfterStroke: statement.type !== "AgentflowStyleStatement",
    escapesComma: statement.type === "AgentflowClassDefStatement",
    collapsesWordGaps: true,
    trimsStart: true,
    // The whitespace around a `,` that a string holds stays, except in a
    // `style`, which every version that counts draws the same without it
    // (docs/agentflow.md, Single space gaps).
    keepsStringGaps: statement.type !== "AgentflowStyleStatement",
  }
}

/**
 * The required null-style whitespace can extend past a statement's range, and
 * so can the whitespace that makes the value of the last `stroke` of a
 * `linkStyle` blank: mermaid.js draws no colour of an arrowhead from a
 * `stroke:` with a blank value and does not try the next one
 * (docs/flowchart.md, Style trailing whitespace).
 */
export function findStyleStatementEnd(
  source: Source,
  statement: Node & { readonly styles: readonly (Node | null)[] },
): number {
  const styleEnd = findStyleEndTail(source, statement)
  if (styleEnd !== undefined) return Math.max(statement.range[1], styleEnd.end)
  const last = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the end of a style statement",
  )
  const written = findWrittenWhitespaceEnd(source, statement.range[1])
  if (statement.styles.at(-1) === null || last.value.endsWith(",")) {
    return written
  }
  if (!statement.type.endsWith("LinkStyleStatement")) return statement.range[1]
  // The whitespace after the last style of a `linkStyle` that mermaid.js reads
  // (see `normalizeStyleList`).
  const tail = skipBlanksAndRemoved(source, last.range[1], source.text.length)
  const styleStart = statement.styles.at(-1)?.range[0] ?? last.range[0]
  const read = textRead(source, styleStart, tail)
  // A directive after a `stroke:` that ends the styles is printed with this
  // statement: with one space before it where the value is blank as written,
  // and touching where it is not, since a space would make it blank (see
  // `normalizeStyleList`).
  const directiveFollows =
    findTriviaBetween(source, last.range[1], tail).length > 0
  // A form feed keeps a value from being empty, so the spaces and tabs after
  // the last one are left out, as at the end of other statements.
  const blankValueEnd =
    source.text.charAt(tail) === "\f"
      ? tail + trimBlanksEnd(source.text.slice(tail, written)).length
      : written
  if (hasBlankStrokeValue(read)) {
    return directiveFollows ? tail : blankValueEnd
  }
  // A form feed is a blank value too, and stays as written where nothing else
  // on the line would keep the value from being empty.
  if (
    !directiveFollows &&
    read.endsWith("stroke:") &&
    source.text.charAt(tail) === "\f"
  ) {
    const blankEnd = skipBlanks(
      source,
      tail,
      source.text.length,
      isCssWhitespace,
    )
    if (findTriviaBetween(source, tail, blankEnd + 1).length === 0) {
      return blankValueEnd
    }
  }
  if (
    directiveFollows &&
    read.endsWith("stroke:") &&
    // Whitespace of another kind after the directive may be a value that
    // mermaid.js reads as blank too.
    (isAtLineEnd(source, tail) || !isWhitespace(source.text.charAt(tail)))
  ) {
    return tail
  }
  return Math.max(statement.range[1], endOfJoinedStyle(source, last.range))
}

/** The end of a graph header's keyword and optional authored direction. */
export function findGraphHeaderEnd(
  source: Source,
  diagram: Node & { readonly direction: string | null },
): number {
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  if (diagram.direction === null) return keyword.range[1]
  const direction = expectToken(
    findStructuralToken(source, keyword.range[1]),
    "the header direction",
  )
  expectValue(direction, diagram.direction)
  return direction.range[1]
}

/** The closing bracket of an explicit graph container heading title. */
export function findGraphTitleEnd(source: Source, title: GraphLabel): number {
  const closing = expectToken(
    findStructuralToken(source, title.range[1]),
    "the heading title closer",
  )
  expectValue(closing, "]")
  return closing.range[1]
}

/** The token that closes a graph container, at its recorded end. */
export function findGraphEndKeyword(source: Source, container: Node): Token {
  const token = expectToken(
    findTokenEndingBefore(source, container.range[1]),
    "the end of a graph container",
  )
  if (token.range[1] !== container.range[1])
    throw new Error("prettier-plugin-mmd: no token at the container end")
  return token
}

/**
 * Graph accessibility lines share the sibling diagrams' compact colon form.
 * Their Literal ranges already exclude exterior value whitespace. Keep the
 * graph line exceptions and trivia before choosing a joined layout, so neither
 * direction priority nor semicolon selection changes
 * (diagrams/flowchart.md, Direction and accessibility statements;
 * docs/flowchart.md, Accessibility lines; docs/agentflow.md, Accessibility).
 */
export function layoutGraphAccessibility(
  source: Source,
  statement: AgentflowStatement | FlowchartStatement,
  end: number,
  kept: KeptLines,
): AtomLayout | null {
  switch (statement.type) {
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
    case "FlowchartAccTitleStatement":
    case "FlowchartAccDescrStatement":
      return layoutGraphAccessibilityLine(source, statement, end, kept)
    case "AgentflowAccDescrBlockStatement":
    case "FlowchartAccDescrBlockStatement":
      return statement.value === null && statement.closed
        ? layoutGraphEmptyDescriptionBlock(
            source,
            statement.range[0],
            end,
            kept,
          )
        : null
    default:
      return null
  }
}

/**
 * The rules beside the `:` of an accessibility line that trivia keeps from the
 * compact layout: the same as in every other diagram type. Where the graph line
 * exceptions keep the line, only the one space before the text applies, and the
 * `:` of a later line that is joined touches the keyword (docs/compatibility.md,
 * A description block on one line).
 */
export function addGraphColonRules(
  source: Source,
  statement: AgentflowStatement | FlowchartStatement,
  end: number,
  kept: KeptLines,
  rules: Map<number, GapRule>,
): void {
  switch (statement.type) {
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
    case "FlowchartAccTitleStatement":
    case "FlowchartAccDescrStatement":
      if (!keepsGraphLines(source, statement.range[0], end, kept)) {
        accessibilityRules(source, statement, rules)
      } else {
        if (statement.value !== null)
          rules.set(statement.value.range[0], "space")
        addJoinedColonRule(source, statement, rules)
      }
      break
    default:
      break
  }
}

/**
 * The atoms of an accessibility line statement before which the line feed after
 * directives at the end of a line is joined, as the line break is without the
 * directives (see `findLineFeedAfterDirective`). Empty for any other
 * statement, whose line breaks stay.
 */
export function findGraphAccessibilityJoins(
  source: Source,
  statement: AgentflowStatement | FlowchartStatement,
  end: number,
  kept: KeptLines,
  atoms: readonly Atom[],
): Set<number> {
  const joins = new Set<number>()
  switch (statement.type) {
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
    case "FlowchartAccTitleStatement":
    case "FlowchartAccDescrStatement":
      break
    default:
      // A block is laid out by `formatDescriptionBlock`.
      return joins
  }
  const start = statement.range[0]
  if (keepsGraphLines(source, start, end, kept)) return joins
  for (let index = 1; index < atoms.length; index++) {
    const { start: next } = atoms[index]
    if (
      findLineFeedAfterDirective(source, atoms[index - 1].end, next) !==
      undefined
    )
      joins.add(next)
  }
  return joins
}

/**
 * Adds the rule of the colon of an accessibility line where a line break stands
 * before it and a comment or a directive declines the compact form: the joined
 * line has no whitespace before the key colon (docs/printed-form.md, rule 1).
 */
function addJoinedColonRule(
  source: Source,
  statement: { readonly range: Range },
  rules: Map<number, GapRule>,
): void {
  const keyword = findStructuralToken(source, statement.range[0])!
  const colon = findStructuralToken(source, keyword.range[1])!
  if (
    source.text.slice(keyword.range[1], colon.range[0]).includes("\n") &&
    findTriviaBetween(source, keyword.range[1], colon.range[0]).length === 0
  )
    rules.set(colon.range[0], "none")
}

/** Compact colon spacing follows the shared dispatch and graph exceptions. */
function layoutGraphAccessibilityLine(
  source: Source,
  statement: { readonly range: Range; readonly value: Node | null },
  end: number,
  kept: KeptLines,
): AtomLayout | null {
  const start = statement.range[0]
  if (keepsGraphAccessibility(source, start, end, kept)) {
    // Trivia declines compact spacing without replacing the caller's previous
    // continuation layout. The approved raw semicolon/direction exceptions
    // still keep their written text (docs/flowchart.md, Accessibility lines).
    return findTriviaBetween(source, start, end).length > 0
      ? null
      : keptAsWritten(start, end)
  }
  const rules = accessibilityRules(source, statement)
  return {
    atoms: collectAtoms(
      source,
      start,
      end,
      statement.value === null ? [] : [statement.value],
      [],
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "joined",
    joinedBefore: new Set(rules.keys()),
  }
}

/**
 * A closed graph description with no text prints `{}`: there is no text for
 * an interior space to surround. Blocks with trivia retain their existing
 * comment/directive layout instead. Follow usecase's Db-equal form while
 * keeping the graph line exceptions (diagrams/flowchart.md, Accessibility values;
 * docs/flowchart.md, Accessibility lines; docs/agentflow.md, Accessibility).
 */
function layoutGraphEmptyDescriptionBlock(
  source: Source,
  start: number,
  end: number,
  kept: KeptLines,
): AtomLayout | null {
  if (keepsGraphAccessibility(source, start, end, kept)) return null
  return layoutCompactEmptyDescriptionBlock(source, start, end)
}

/**
 * Whether no other statement stands on the line of the text from `start` to
 * `end` (see `holdsNoStatement`). A `;` inside such a statement separates
 * nothing.
 */
function standsAloneOnItsLine(
  source: Source,
  start: number,
  end: number,
): boolean {
  return (
    holdsNoStatement(source, lineStartOf(source, start), start) &&
    holdsNoStatement(source, end, lineEndOf(source, end))
  )
}

/** Existing graph line and trivia exceptions precede accessibility spacing. */
function keepsGraphAccessibility(
  source: Source,
  start: number,
  end: number,
  kept: KeptLines,
): boolean {
  return (
    keepsGraphLines(source, start, end, kept) ||
    findTriviaBetween(source, start, end).length > 0
  )
}

/** Whether the graph line exceptions keep the lines of an accessibility statement. */
function keepsGraphLines(
  source: Source,
  start: number,
  end: number,
  kept: KeptLines,
): boolean {
  const firstLine = lineStartOf(source, start)
  const lastLine = lineStartOf(source, end - 1)
  return (
    (kept.joined.has(firstLine) && !standsAloneOnItsLine(source, start, end)) ||
    kept.verbatim.has(firstLine) ||
    kept.verbatim.has(lastLine) ||
    holdsJoiningRegion(source, start, end) ||
    spansLinesThatCannotJoin(source, start, end, { ignoresTrivia: true })
  )
}

/** The parentheses after the callback of a click statement, if any. */
function findCallbackParentheses(
  source: Source,
  statement: GraphCallbackStatement,
): CallParentheses | null {
  return findCallParentheses(
    source,
    statement.callback.range[1],
    statement.arguments,
    statement.range[1],
  )
}

/** The arguments of the call of a click statement, or null without any. */
export function readCallbackArguments(
  source: Source,
  statement: GraphCallbackStatement,
): CallArguments | null {
  const parentheses = findCallbackParentheses(source, statement)
  return parentheses === null || statement.arguments === null
    ? null
    : readCallArguments(source, parentheses, statement.arguments)
}

/**
 * Adds the rule of blank parentheses after the callback, `f( )`, also where a
 * second `call` holds the arguments: the `)` touches the `(`, since mermaid.js
 * reads `f( )` and `f()` the same (docs/flowchart.md, Click statements).
 * Returns those parentheses where they are blank, null otherwise.
 */
export function addBlankCallbackRule(
  source: Source,
  statement: GraphCallbackStatement,
  rules: Map<number, GapRule>,
): CallParentheses | null {
  const parentheses = findCallbackParentheses(source, statement)
  if (parentheses === null) return null
  let blank = parentheses
  if (statement.arguments !== null) {
    const opening = findStructuralToken(source, statement.callback.range[1])!
    if (opening.range[0] === parentheses.opening.range[0]) return null
    const closing = expectToken(
      findStructuralToken(source, opening.range[1]),
      "the `)` after a callback",
    )
    blank = { opening, closing }
  }
  rules.set(blank.closing.range[0], "none")
  return blank
}
