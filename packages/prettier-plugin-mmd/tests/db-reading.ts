import { findRespellings, respellingsOf } from "../src/printers/spelling.ts"
import { diagramTextRules } from "../src/printers/index.ts"
import type { Source } from "../src/printers/source.ts"
import { createSource } from "../src/printers/source.ts"
import { treeviewBoxCharacters } from "../src/printers/treeview-characters.ts"
/**
 * What formatting must keep, checked without mermaid.js: the Db that the tree
 * of a text denotes, the texts of the embedded data, and the written source
 * apart from whitespace, frontmatter, removed semicolons, the commas between
 * the entries of a data block printed on lines, and redrawn outer box
 * structure.
 *
 * The Db is built from the tree by `dbFromTree` of `@mmd-toolkit/tests`, with
 * the values that mermaid.js derives from the embedded data of the input (the
 * frontmatter, the directives, the data blocks): a fixture of the corpus
 * records them (`embeddedValuesOf`), and another text has the defaults. A
 * formatted text is given the values of its input, which holds for formatting
 * only if it keeps the embedded data as written, so that is checked as well:
 * `writtenEmbeddedTexts` exposes the complete raw values before and after.
 * Permitted margins are checked by `eventmodeling-data-margins.ts` and
 * `state-note-margins.ts`; this module preserves both raw Db differences.
 */
import type { DbSummary, DbTreeRoot, EmbeddedValues } from "@mmd-toolkit/tests"
import {
  DATA_BLOCK_NODE_TYPES,
  cssSupportsColor,
  dbFromTree,
  getDefaultConfig,
} from "@mmd-toolkit/tests"
import * as prettier from "prettier"
import type { Options } from "prettier"
import type {
  AgentflowLink,
  DiagramBody,
  Root,
  EventmodelingDataBlock,
  FlowchartLink,
  FlowchartSubgraphStatement,
  GitgraphMessageOption,
  Frontmatter,
  ErEntityStatement,
  MindmapNode,
  Range,
  TreeviewBranchPrefix,
  TreeviewIgnoredText,
} from "@mmd-toolkit/ast"
import { parse, visitorKeys } from "@mmd-toolkit/parser"
import { significantIndentationWidth } from "../src/printers/lines.ts"
import { simplifyRailroadRules } from "../src/printers/railroad-layout.ts"
import { splitSeparatorOffsets } from "./data-block-margins.ts"

/** Whether a node is a data block, whose written text is embedded data. */
function isDataBlock(node: { type: string }): boolean {
  return DATA_BLOCK_NODE_TYPES.has(node.type)
}

/** Native raw terminals need no externally evaluated data effects. */
function isNativeDataBlock(node: {
  type: string
}): node is EventmodelingDataBlock {
  return node.type === "EventmodelingDataBlock"
}

/** The values of a text whose embedded data gives mermaid.js nothing to derive. */
export function defaultEmbedded(): EmbeddedValues {
  return {
    config: getDefaultConfig(),
    title: undefined,
    dataBlockEffects: [],
  }
}

/**
 * The Db summary that the tree of `text` denotes: the tree is given as its
 * JSON, as a recorded tree is. Throws the error of the parser for a text that
 * it rejects.
 */
export function dbOfText(
  text: string,
  embedded: EmbeddedValues,
): DbSummary | null {
  const root = parse(text)
  if (
    embedded.dataBlockEffects.length === 0 &&
    writtenDataBlockTexts(root).length > 0
  ) {
    return null
  }
  const tree = JSON.parse(JSON.stringify(root)) as DbTreeRoot
  return dbFromTree(text, tree, embedded, cssSupportsColor)
}

/** The data blocks of a tree, which the Db is built with the effects that mermaid.js gave. */
function writtenDataBlockTexts(root: Root): unknown[] {
  const blocks: unknown[] = []
  walk(root.body, (node) => {
    // Native data terminals are read directly from the tree and source, with
    // no externally evaluated effects (diagrams/eventmodeling.md, Data).
    if (isDataBlock(node) && !isNativeDataBlock(node)) blocks.push(node)
  })
  return blocks
}

/** Calls `visit` for every node below `node`, in the order of the parser's `visitorKeys`. */
function walk(node: unknown, visit: (node: { type: string }) => void): void {
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit)
    return
  }
  if (typeof node !== "object" || node === null || !("type" in node)) return
  const typed = node as { type: string }
  visit(typed)
  for (const key of visitorKeys[typed.type as keyof typeof visitorKeys] ?? []) {
    walk((node as Record<string, unknown>)[key], visit)
  }
}

/**
 * The range of each piece of embedded data of a text other than the
 * frontmatter, in source order: the directives and the data blocks (the nodes
 * of `DATA_BLOCK_NODE_TYPES`).
 */
export function embeddedRangesOf(root: Root): Range[] {
  const ranges: Range[] = []
  for (const directive of root.directives) ranges.push(directive.range)
  walk(root.body, (node) => {
    if (isDataBlock(node)) {
      if (isNativeDataBlock(node)) {
        // The optional tag and named gaps can format; only the complete brace
        // body is compared, including its margin (docs/eventmodeling.md,
        // Data blocks).
        const block = node
        const opening = root.tokens.find(
          (token) =>
            token.type === "Punctuator" &&
            token.value === "{" &&
            block.range[0] <= token.range[0] &&
            token.range[1] <= block.value.range[0],
        )
        if (opening === undefined) throw new Error("missing native data opener")
        ranges.push([opening.range[0], block.range[1]])
      } else ranges.push((node as unknown as { range: [number, number] }).range)
    }
  })
  return ranges.sort((a, b) => a[0] - b[0])
}

/**
 * The text of each piece of embedded data of a text other than the
 * frontmatter, as written, in source order: the directives and the data
 * blocks (the nodes of `DATA_BLOCK_NODE_TYPES`). Eventmodeling's comparison
 * checks its permitted body-margin changes separately from this raw list.
 */
export function writtenEmbeddedTexts(
  text: string,
  root: Root = parse(text),
): string[] {
  return embeddedRangesOf(root).map(([start, end]) =>
    withLineFeeds(text.slice(start, end)),
  )
}

/**
 * The text with each line terminator as `\n`, as mermaid.js reads it:
 * Prettier writes the line terminators that its option `endOfLine` says.
 */
export function withLineFeeds(text: string): string {
  return text.split("\r\n").join("\n").split("\r").join("\n")
}

/**
 * The body of the frontmatter of `text` without the indent of its `---` lines,
 * as mermaid.js reads it (packages/spec/docs/common.md, Frontmatter).
 */
function frontmatterBodyAsRead(text: string, frontmatter: Frontmatter): string {
  const indent = text.slice(0, frontmatter.range[0])
  return withLineFeeds(frontmatter.value)
    .split("\n")
    .map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line))
    .join("\n")
}

/**
 * How the frontmatter changed from `before` to `after`, or null when its body
 * is as written, with or without the indent of its `---` lines, or as
 * Prettier's YAML formatter prints it with the chosen options and at least one
 * indentation character per level, which is what the printer does where that is
 * safe (docs/compatibility.md, Frontmatter).
 * Prettier keeps the value of the YAML, so the values mermaid.js derives
 * from it stay.
 */
export async function describeFrontmatterChange(
  before: string,
  after: string,
  options: Options = {},
): Promise<string | null> {
  const [beforeRoot, afterRoot] = [parse(before), parse(after)]
  const written = beforeRoot.frontmatter
  const printed = afterRoot.frontmatter
  if (written === null || printed === null) {
    return written === printed ? null : "the frontmatter appears or goes"
  }
  const read = frontmatterBodyAsRead(before, written)
  const printedBody = withLineFeeds(printed.value)
  if (printedBody === withLineFeeds(written.value) || printedBody === read) {
    return null
  }
  const formatted = await prettier.format(read, {
    ...options,
    parser: "yaml",
    tabWidth: significantIndentationWidth(options.tabWidth ?? 2),
    endOfLine: "lf",
  })
  const body = formatted.endsWith("\n") ? formatted.slice(0, -1) : formatted
  return body === printedBody
    ? null
    : "the frontmatter is neither as written nor formatted as YAML"
}

/**
 * The diagram types whose `;` may be dropped wherever one is written:
 * docs/flowchart.md and docs/agentflow.md, Semicolons; docs/sequence.md,
 * docs/quadrant.md and docs/xychart.md, Statements one per line. Their rules
 * replace statement separators with line breaks.
 */
const semicolonSeparatorDiagramTypes: ReadonlySet<DiagramBody["type"]> =
  new Set([
    "FlowchartDiagram",
    "AgentflowDiagram",
    "SequenceDiagram",
    "QuadrantDiagram",
    "XychartDiagram",
  ])

/**
 * The `classDef` and `style` statements of the diagram types that drop the `;`
 * that ends such a statement, and only that one (docs/class.md, docs/state.md,
 * docs/er.md, docs/requirement.md, docs/block.md, docs/venn.md and
 * docs/usecase.md, Semicolons at the end of a style statement; docs/treemap.md,
 * Semicolons).
 */
const styleStatementTypes: ReadonlySet<string> = new Set([
  "ClassClassDefStatement",
  "ClassStyleStatement",
  "StateClassDefStatement",
  "StateStyleStatement",
  "ErClassDefStatement",
  "ErStyleStatement",
  "RequirementClassDefStatement",
  "RequirementStyleStatement",
  "BlockClassDefStatement",
  "BlockStyleStatement",
  "VennStyleStatement",
  "UsecaseClassDefStatement",
  "UsecaseStyleStatement",
  "TreemapClassDefStatement",
])

/**
 * The offsets of the `;` that the line rule removes from the line that starts
 * at `line` (common.md, `style` and `classDef` lines). The rule is written
 * here, apart from the printer, since the tree has no token for such a `;`
 * in a comment.
 */
function lineRuleSemicolonsOf(
  text: string,
  root: Root,
  line: number,
): number[] {
  const removed: number[] = []
  let segment: number[] = []
  for (let at = line; at <= text.length; at++) {
    // A directive is removed before the rule, the line breaks in it included.
    if (isInDirective(root, at)) continue
    const lineEnds = at === text.length || text[at] === "\n"
    if (!lineEnds && !["\r", "\u2028", "\u2029"].includes(text[at])) {
      segment.push(at)
      continue
    }
    for (const keyword of ["style", "classDef"]) {
      const rest = segment.filter((offset) => !removed.includes(offset))
      const read = rest.map((offset) => text[offset]).join("")
      const found = read.indexOf(keyword)
      if (found === -1) continue
      // A `:` after the keyword, then a `#` with no whitespace between them.
      let afterColon = false
      for (let i = found + keyword.length; i < read.length; i++) {
        if (read[i] === "#" && afterColon) {
          const last = read.lastIndexOf(";")
          if (last > i) removed.push(rest[last])
          break
        }
        if (read[i] === ":") afterColon = true
        else if (read[i].trim() === "") afterColon = false
      }
    }
    segment = []
    if (lineEnds) break
  }
  return removed
}

/** Whether the character at `offset` is a part of a directive. */
function isInDirective(root: Root, offset: number): boolean {
  return root.directives.some(
    ({ range: [from, to] }) => from <= offset && offset < to,
  )
}

/**
 * The offsets of the `;` that the line rule removes from the lines where a
 * description block ends.
 */
function ignoredSemicolonsOnBlockLines(text: string, root: Root): number[] {
  const lines = new Set<number>()
  walk(root.body, (node) => {
    if (!node.type.endsWith("AccDescrBlockStatement")) return
    const { range } = node as unknown as { range: Range }
    let start = range[1]
    while (
      start > 0 &&
      (text[start - 1] !== "\n" || isInDirective(root, start - 1))
    )
      start--
    lines.add(start)
  })
  return [...lines].flatMap((line) => lineRuleSemicolonsOf(text, root, line))
}

/**
 * The diagram types that also drop a `;` that the line rule ignores at the end
 * of a line of any statement (docs/compatibility.md, Lines that hold a `;`).
 */
const loneRemovedDroppingTypes: ReadonlySet<Root["body"]["type"]> = new Set([
  "ClassDiagram",
  "PacketDiagram",
  "RadarDiagram",
  "StateDiagram",
])

/** Whether only spaces and tabs follow the `;` at `offset` on its line. */
function isAtLineEnd(text: string, offset: number): boolean {
  for (let at = offset + 1; at < text.length && text[at] !== "\n"; at++) {
    if (text[at] !== " " && text[at] !== "\t" && text[at] !== "\r") return false
  }
  return true
}

/**
 * The offsets of the `;` of a text that formatting may drop: every `;` in a
 * diagram of `semicolonSeparatorDiagramTypes`, and in the others the `;` that
 * the line rule ignores right after a `classDef` or `style` statement, and the
 * last character of such a statement, those that the line rule ignores on a
 * line where a description block ends (docs/compatibility.md, Lines that hold
 * a `;`), in a mindmap the `;` that the line rule ignores between the text of
 * a node and its shape (docs/mindmap.md, Node text), in an ER diagram the `;`
 * that it ignores between the braces of an empty attribute block (docs/er.md,
 * Attribute blocks), in a treeView the `;` that it ignores after a directive
 * between two nodes (docs/treeview.md, Statements one per line), and in every
 * diagram the `;` that the line rule ignores at the end of a line of a
 * description block (docs/compatibility.md, A `;` at the end of a line of a
 * description block). Every other `;`, including grammatical punctuation and
 * text, stays.
 */
function droppableSemicolonsOf(text: string, root: Root): ReadonlySet<number> {
  const offsets = new Set(ignoredSemicolonsOnBlockLines(text, root))
  if (semicolonSeparatorDiagramTypes.has(root.body.type)) {
    for (const token of root.tokens) {
      if (token.value === ";") offsets.add(token.range[0])
    }
    return offsets
  }
  const beforeShapes: Range[] = []
  const insideEmptyBlocks: Range[] = []
  const ends = new Set<number>()
  walk(root.body, (node) => {
    if (node.type === "ErEntityStatement") {
      const { attributes, range } = node as ErEntityStatement
      const opening =
        attributes?.length === 0
          ? root.tokens.findLast(
              (token) => token.value === "{" && token.range[0] < range[1],
            )
          : undefined
      if (opening !== undefined)
        insideEmptyBlocks.push([opening.range[1], range[1]])
    }
    if (node.type === "MindmapNode") {
      const { id, shape } = node as MindmapNode
      if (id !== null && shape !== null)
        beforeShapes.push([id.range[0], shape.range[0]])
    }
    if (!styleStatementTypes.has(node.type)) return
    const { range } = node as unknown as { range: Range }
    ends.add(range[1])
    // Treemap holds the whitespace after a `;` that the line rule ignores in
    // the range of the statement.
    let trimmed = range[1]
    while (trimmed > range[0] && text[trimmed - 1].trim() === "") trimmed--
    if (text[trimmed - 1] === ";") ends.add(trimmed - 1)
    // ER, state, block and treemap read a last `;` of a statement as part of its
    // range.
    if (text[range[1] - 1] === ";") offsets.add(range[1] - 1)
  })

  /** The directive that starts at `start`. */
  function directiveStartingAt(start: number): Range | undefined {
    return root.directives.find((candidate) => candidate.range[0] === start)
      ?.range
  }

  /** The directive that ends at `end`. */
  function directiveEndingAt(end: number): Range | undefined {
    return root.directives.find((candidate) => candidate.range[1] === end)
      ?.range
  }

  for (const token of root.tokens) {
    if (token.type !== "IgnoredSemicolon") continue
    const [start] = token.range
    if (
      (loneRemovedDroppingTypes.has(root.body.type) &&
        isAtLineEnd(text, start)) ||
      [...beforeShapes, ...insideEmptyBlocks].some(
        ([from, to]) => from <= start && start < to,
      ) ||
      (root.body.type === "TreeviewDiagram" && separatesNodes(start))
    ) {
      offsets.add(start)
      continue
    }
    // Only whitespace and directives lie between the statement and the `;`.
    let position = token.range[0]
    while (position > 0 && !ends.has(position)) {
      const directive = directiveEndingAt(position)
      if (directive !== undefined) position = directive[0]
      else if (text[position - 1].trim() === "") position--
      else break
    }
    if (ends.has(position) || closesBlock(token.range[0]))
      offsets.add(token.range[0])
    const block = descriptionLineEndedBy(token.range[0])
    if (block === undefined) continue
    offsets.add(token.range[0])
    // Of two `;` around the `}`, the one that stays can be written as either.
    if (text[block[1]] === ";") offsets.add(block[1])
  }
  return offsets

  /**
   * The `accDescr` block in which the `;` at `offset` has only whitespace and
   * directives before the end of its line or the `}`.
   */
  function descriptionLineEndedBy(offset: number): Range | undefined {
    const block = accessibilityNodesOf(root).find(
      ({ range }) => range[0] <= offset && offset < range[1],
    )?.range
    if (block === undefined || !text.slice(block[0], offset).includes("{"))
      return undefined
    let position = offset + 1
    for (;;) {
      const directive = directiveStartingAt(position)
      if (directive !== undefined) position = directive[1]
      else if (text[position] !== "\n" && text[position]?.trim() === "")
        position++
      else break
    }
    return text[position] === "\n" || text[position] === "}" ? block : undefined
  }

  /**
   * Whether the `;` at `offset` is the only one of its line, follows a
   * directive, and stands before more text.
   */
  function separatesNodes(offset: number): boolean {
    const line = text.slice(text.lastIndexOf("\n", offset) + 1, offset)
    const [rest] = text.slice(offset + 1).split("\n", 1)
    let end = offset
    while (text[end - 1] === " " || text[end - 1] === "\t") end--
    return (
      !line.includes(";") &&
      !rest.includes(";") &&
      rest.trim() !== "" &&
      directiveEndingAt(end) !== undefined
    )
  }

  /** Whether the token is written as the closing of a block. */
  function isClosing({ value }: Root["tokens"][number]): boolean {
    return value === "}" || value.toLowerCase() === "end"
  }

  /**
   * Whether the `;` at `offset` follows the `}` or the `end` that closes a
   * block and is the only `;` token of its line, leaving out the directives
   * after a later closing of the line: the formatter prints that closing on a
   * line of its own (docs/state.md, Composite states; docs/er.md, Statements
   * one per line).
   */
  function closesBlock(offset: number): boolean {
    const line = text.lastIndexOf("\n", offset) + 1
    const found = text.indexOf("\n", offset)
    const lineEnd = found === -1 ? text.length : found
    const onLine = root.tokens.filter(
      (token) => line <= token.range[0] && token.range[0] < lineEnd,
    )
    const laterClosing = onLine.find(
      (token) => token.range[0] > offset && isClosing(token),
    )
    const semicolons = onLine.filter(
      (token) =>
        token.value.includes(";") &&
        !(
          token.type === "Directive" &&
          laterClosing !== undefined &&
          laterClosing.range[0] < token.range[0]
        ),
    )
    if (semicolons.length !== 1) return false
    const closer = onLine.findLast((token) => token.range[1] <= offset)
    return closer !== undefined && isClosing(closer)
  }
}

/**
 * The offsets of the `,` of a text that formatting may drop: the `,` between
 * the entries of a data block of one line that `after` prints with one entry
 * on each line (`splitSeparatorOffsets`). The blocks of the two texts are
 * paired by their order, as the comparison of the embedded data does.
 */
function droppableEntryCommasOf(
  before: string,
  root: Root,
  after: string,
): ReadonlySet<number> {
  const written = embeddedRangesOf(root)
  const printed = writtenEmbeddedTexts(after)
  const offsets = new Set<number>()
  if (written.length !== printed.length) return offsets
  for (const [index, [start, end]] of written.entries()) {
    for (const offset of splitSeparatorOffsets(
      before.slice(start, end),
      printed[index],
    ) ?? [])
      offsets.add(start + offset)
  }
  return offsets
}

/**
 * The offsets of the `,` before the `}` of the metadata of a use case diagram
 * on one line, which formatting drops, also before a `;` that the line rule
 * ignores (docs/usecase.md, Native metadata).
 */
function droppableMetadataCommasOf(text: string, root: Root): number[] {
  const offsets: number[] = []
  walk(root.body, (node) => {
    if (node.type !== "UsecaseMetadata") return
    const [start, end] = (node as unknown as { range: Range }).range
    if (text.slice(start, end).includes("\n")) return
    const last = root.tokens.findLast(
      (token) =>
        start <= token.range[0] &&
        token.range[1] < end &&
        token.value !== ";" &&
        ![...root.comments, ...root.directives].some(
          (item) => item.range[0] === token.range[0],
        ),
    )
    if (last?.value === ",") offsets.push(last.range[0])
  })
  return offsets
}

/** The nodes of an accessibility description, in source order. */
function accessibilityNodesOf(root: Root): { type: string; range: Range }[] {
  const nodes: { type: string; range: Range }[] = []
  walk(root.body, (node) => {
    if (
      node.type.endsWith("AccDescrBlockStatement") ||
      node.type.endsWith("AccDescrStatement")
    )
      nodes.push(node as { type: string; range: Range })
  })
  return nodes
}

/**
 * The offsets of the `{` and of the `}` of the accessibility descriptions
 * written between `{` and `}` on one line that the formatted text has in the
 * form `accDescr: text`, and of the `;` that the line rule ignores and that
 * ends their text, which that form leaves out as a line does. The descriptions
 * of the two texts are paired by their order, as formatting keeps their order
 * (docs/compatibility.md, Spellings that are drawn the same).
 */
function convertedAccessibilityBlocksOf(
  before: Root,
  after: Root,
): {
  readonly openings: ReadonlySet<number>
  readonly closings: ReadonlySet<number>
  readonly semicolons: ReadonlySet<number>
} {
  const openings = new Set<number>()
  const closings = new Set<number>()
  const semicolons = new Set<number>()
  const [written, printed] = [
    accessibilityNodesOf(before),
    accessibilityNodesOf(after),
  ]
  if (written.length !== printed.length)
    return { openings, closings, semicolons }
  for (const [index, node] of written.entries()) {
    if (
      !node.type.endsWith("AccDescrBlockStatement") ||
      printed[index].type.endsWith("AccDescrBlockStatement")
    )
      continue
    const braces = before.tokens.filter(
      (token) =>
        token.type === "Punctuator" &&
        node.range[0] <= token.range[0] &&
        token.range[1] <= node.range[1],
    )
    if (braces.length === 2) {
      openings.add(braces[0].range[0])
      closings.add(braces[1].range[0])
      const inside = before.tokens.filter(
        (token) =>
          token.type !== "Directive" &&
          token.value.trim() !== "" &&
          token.range[1] <= braces[1].range[0],
      )
      // The `;` that end the text, one for `style` and one for `classDef`.
      const end = inside.findLastIndex(
        (token) => token.type !== "IgnoredSemicolon",
      )
      // Where a comment follows the `}` on its line, the `;` stays.
      const isCommented = before.comments.some(
        ({ range, loc }) =>
          range[0] >= braces[1].range[1] &&
          loc.start.line === braces[1].loc.end.line,
      )
      if (isCommented) continue
      for (const { range } of inside.slice(end + 1)) semicolons.add(range[0])
    }
  }
  return { openings, closings, semicolons }
}

/**
 * The respellings that need the text formatted can be skipped in a statement
 * printed as written. Pair the links and the subgraphs by their order to see
 * which links took bars and which labels and names lost their quotes.
 */
function printedFormattedRespellings(
  before: Root,
  after: Root,
): ReadonlySet<number> {
  const offsets = new Set<number>()
  if (before.body.type === "GitgraphDiagram") {
    const [written, printed] = [before, after].map(gitgraphMessagesOf)
    if (written.length === printed.length) {
      for (const [index, { keyword, value }] of written.entries()) {
        if (keyword === null && printed[index].keyword !== null)
          offsets.add(value.range[0])
      }
    }
    return offsets
  }
  if (
    before.body.type !== "FlowchartDiagram" &&
    before.body.type !== "AgentflowDiagram"
  )
    return offsets
  const [written, printed] = [before, after].map((root) => {
    const links: (FlowchartLink | AgentflowLink)[] = []
    const subgraphs: FlowchartSubgraphStatement[] = []
    walk(root.body, (node) => {
      if (node.type === "FlowchartLink" || node.type === "AgentflowLink")
        links.push(node as FlowchartLink | AgentflowLink)
      else if (node.type === "FlowchartSubgraphStatement")
        subgraphs.push(node as FlowchartSubgraphStatement)
    })
    return { links, subgraphs }
  })
  if (written.links.length === printed.links.length) {
    for (const [index, { opening, arrow, label }] of written.links.entries()) {
      const link = printed.links[index]
      if (opening !== null && link.opening === null && link.label !== null)
        offsets.add(opening.range[0])
      // A label after directives goes between two arrows as two spellings, of
      // the arrow and of the text from its `|` on.
      if (opening === null && link.opening !== null) {
        const bar = before.tokens.find(
          (token) => token.range[0] >= arrow.range[1] && token.value === "|",
        )
        offsets.add(arrow.range[0])
        if (bar !== undefined) offsets.add(bar.range[0])
      }
      if (label?.kind === "string" && link.label?.kind === "text")
        offsets.add(label.range[0])
    }
  }
  if (written.subgraphs.length === printed.subgraphs.length) {
    for (const [index, { name }] of written.subgraphs.entries()) {
      if (
        name.kind === "string" &&
        printed.subgraphs[index].name.kind === "text"
      )
        offsets.add(name.range[0])
    }
  }
  return offsets
}

/** The commit messages of a gitGraph, in order. */
function gitgraphMessagesOf(root: Root): GitgraphMessageOption[] {
  const messages: GitgraphMessageOption[] = []
  walk(root.body, (node) => {
    if (node.type === "GitgraphMessageOption")
      messages.push(node as GitgraphMessageOption)
  })
  return messages
}

/**
 * A `%% direction` statement that is printed on a line of its own is a comment
 * there, and a comment keeps its text: the ranges of the direction statements
 * of `before` that are comments of `after`, where no respelling applies.
 */
function directionsPrintedAsComments(
  before: string,
  beforeRoot: Root,
  after: string,
  afterRoot: Root,
): readonly Range[] {
  const comments = new Set(
    afterRoot.comments.map(({ range }) => after.slice(...range).trimEnd()),
  )
  const found: Range[] = []
  walk(beforeRoot.body, (node) => {
    if (
      node.type !== "FlowchartDirectionStatement" &&
      node.type !== "AgentflowDirectionStatement"
    )
      return
    const { range } = node as { type: string; range: Range }
    if (comments.has(before.slice(...range).trimEnd())) found.push(range)
  })
  return found
}

/**
 * Compare authored text while allowing treeview's explicitly redrawn outer box
 * structure. Only the `;` of `droppableSemicolonsOf` and the `,` of
 * `droppableMetadataCommasOf`, `droppableEntryCommasOf`, and
 * `droppableListCommasOf` may be removed from the input. Ignore common.md's
 * whitespace (including BOM) and frontmatter; describeFrontmatterChange checks
 * its YAML separately.
 */
export function writtenTextKeptUpToSeparators(
  before: string,
  after: string,
): boolean {
  // A diagram whose `"` no layout reads as written is printed as written.
  if (after === before) return true
  // The forms of a railroad rule that draw the same are compared in their one
  // form, which the formatter writes (docs/railroad.md).
  const [written, printed] = [before, after].map((text) => {
    const root = parse(text)
    return root.body.type === "RailroadDiagram"
      ? (simplifyRailroadRules(createSource(text, root)) ?? text)
      : text
  })
  const beforeRoot = parse(written)
  const afterRoot = parse(printed)
  // The formatter reads the text without the `;` that its description blocks
  // leave out, so the spellings of that text count too, at their offsets in the
  // written text (docs/compatibility.md, A `;` at the end of a line of a
  // description block). Which `;` and `,` may be dropped is read from the
  // written text alone.
  const blocks = accessibilityNodesOf(beforeRoot)
  const droppable = droppableSemicolonsOf(written, beforeRoot)
  const offsets = written.split("").map((_, offset) => offset)
  const kept = offsets.filter(
    (offset) =>
      !droppable.has(offset) ||
      !blocks.some(({ range }) => range[0] <= offset && offset < range[1]),
  )
  return [offsets, kept].some((positions) => {
    const text = positions.map((offset) => written[offset]).join("")
    const root = parse(text)
    const source = createSource(
      text,
      root,
      diagramTextRules[root.body.type]?.keepsCommentLines,
    )
    // The printer selects one set of spellings for the entire diagram. A mix
    // of the sets of two layouts does not count as keeping the written text.
    return [source, { ...source, keepsOpenYaml: true }]
      .flatMap((layout) =>
        respellingsOf(layout).movesOrRemovesQuotes
          ? [layout, { ...layout, keepsWrittenQuotes: true }]
          : [layout],
      )
      .some((layout) =>
        matchesRespellings(
          written,
          beforeRoot,
          respellingsAt(layout, positions),
          printed,
          afterRoot,
        ),
      )
  })
}

/**
 * The spellings of the text of `layout`, whose character at an offset is the one
 * at `positions[offset]` of the written text, at their offsets there.
 */
function respellingsAt(
  layout: Source,
  positions: readonly number[],
): ReturnType<typeof findRespellings> {
  return new Map(
    [...findRespellings(layout)].map(([offset, respelling]) => [
      positions[offset],
      { ...respelling, end: positions[respelling.end - 1] + 1 },
    ]),
  )
}

/**
 * The `,` of the empty items of a list of a Gantt chart, which a formatted line
 * leaves out (docs/gantt.md, Lists).
 */
function droppableListCommasOf(
  text: string,
  spellings: ReturnType<typeof findRespellings>,
): number[] {
  return [...spellings]
    .filter(([offset, { text: printed }]) => {
      return printed === "" && text[offset] === ","
    })
    .map(([offset]) => offset)
}

/** Compare the written text with one layout's spellings applied. */
function matchesRespellings(
  before: string,
  beforeRoot: Root,
  spellings: ReturnType<typeof findRespellings>,
  after: string,
  afterRoot: Root,
): boolean {
  const accessibility = convertedAccessibilityBlocksOf(beforeRoot, afterRoot)
  const printedFormatted = printedFormattedRespellings(beforeRoot, afterRoot)
  const commented = directionsPrintedAsComments(
    before,
    beforeRoot,
    after,
    afterRoot,
  )
  const droppable = new Set([
    ...droppableSemicolonsOf(before, beforeRoot),
    ...droppableMetadataCommasOf(before, beforeRoot),
    ...droppableEntryCommasOf(before, beforeRoot, after),
    ...accessibility.closings,
    ...accessibility.semicolons,
    ...droppableListCommasOf(before, spellings),
  ])
  const [input, output] = [before, after].map((text, side) => {
    const root = side === 0 ? beforeRoot : afterRoot
    const structural: Range[] = []
    // Only authored outer box forms may be redrawn. Value-owned box text,
    // arbitrary prefix characters, trivia and every semicolon still compare
    // exactly (docs/treeview.md, Branch prefixes and Source order).
    walk(root.body, (node) => {
      if (
        node.type === "TreeviewBranchPrefix" ||
        node.type === "TreeviewIgnoredText"
      )
        structural.push(
          (node as TreeviewBranchPrefix | TreeviewIgnoredText).range,
        )
    })
    let written = ""
    const offsets: number[] = []
    for (let offset = 0; offset < text.length; offset++) {
      if (side === 0 && accessibility.openings.has(offset)) {
        // The `{` of an accessibility description printed with a `:`.
        written += ":"
        offsets.push(offset)
        continue
      }
      // Apply spellings only to the input (docs/compatibility.md,
      // Spellings that are drawn the same).
      const respelling = side === 0 ? spellings.get(offset) : undefined
      if (
        respelling !== undefined &&
        (respelling.formattedOnly !== true || printedFormatted.has(offset)) &&
        !commented.some(([from, to]) => from <= offset && offset < to)
      ) {
        for (const character of respelling.text) {
          if (character.trim() !== "") {
            written += character
            offsets.push(offset)
          }
        }
        offset = respelling.end - 1
        continue
      }
      const character = text[offset]
      const frontmatter = root.frontmatter?.range
      if (
        frontmatter !== undefined &&
        frontmatter[0] <= offset &&
        offset < frontmatter[1]
      )
        continue
      const drawn =
        treeviewBoxCharacters.includes(character) &&
        structural.some(([from, to]) => from <= offset && offset < to) &&
        ![...root.comments, ...root.directives].some(
          (item) => item.range[0] <= offset && offset < item.range[1],
        )
      if (!drawn && character.trim() !== "") {
        written += character
        offsets.push(offset)
      }
    }
    return { written, offsets }
  })
  let outputIndex = 0
  for (let inputIndex = 0; inputIndex < input.written.length; inputIndex++) {
    if (input.written[inputIndex] === output.written[outputIndex]) outputIndex++
    else if (
      (input.written[inputIndex] !== ";" &&
        input.written[inputIndex] !== "," &&
        input.written[inputIndex] !== "}") ||
      !droppable.has(input.offsets[inputIndex])
    )
      return false
  }
  return outputIndex === output.written.length
}
