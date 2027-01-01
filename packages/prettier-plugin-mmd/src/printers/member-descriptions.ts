import type { Node, Range } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"

import { readOnceEach } from "./collections.ts"
import { significantIndentationWidth } from "./lines.ts"
import {
  findFirstIndex,
  findTriviaBetween,
  isDigit,
  isLineEndBlank,
  isWordCharacter,
  type Source,
} from "./source.ts"
import { findQuotesReadAsSingle } from "./tag-attributes.ts"

/** The text with each run of spaces, tabs, and line breaks as one space. */
function asOneSpaced(text: string): string {
  return text
    .replaceAll("\t", " ")
    .replaceAll("\r", " ")
    .replaceAll("\n", " ")
    .split(" ")
    .filter((word) => word !== "")
    .join(" ")
}

/**
 * The name that a node writes for what it holds, or undefined, with the ends
 * that mermaid.js reads it with: it trims the name of a subgraph or a flow, and
 * not the name of an entity.
 */
function writtenName(node: Node): string | undefined {
  switch (node.type) {
    // Without a title, a name that holds whitespace gives the subgraph a
    // generated id, which holds none.
    case "FlowchartSubgraphStatement":
      return node.title === null ? undefined : node.name.value.trim()
    case "ErEntityStatement":
    case "ErEntityReference":
      return node.name.type === "StringLiteral" ? node.name.value : undefined
    case "ErSubgraphStatement":
      return node.id.type === "StringLiteral" ? node.id.value.trim() : undefined
    case "AgentflowName":
      return node.parts
        .map((part) => (part.type === "AgentflowLabel" ? part.value : ""))
        .join("")
        .trim()
    default:
      return undefined
  }
}

/**
 * The text with each entity as its placeholder, which is what mermaid.js
 * compares (common.md, Entities).
 */
export function asPlaceholders(text: string): string {
  let read = ""
  let from = 0
  for (let at = text.indexOf("#"); at !== -1; at = text.indexOf("#", at + 1)) {
    let end = at + 1
    let digits = true
    while (isWordCharacter(text[end])) {
      digits &&= isDigit(text[end])
      end++
    }
    if (end === at + 1 || text[end] !== ";") continue
    const opening = digits ? "\uFB02\u00B0\u00B0" : "\uFB02\u00B0"
    read += `${text.slice(from, at)}${opening}${text.slice(at + 1, end)}\u00B6\u00DF`
    from = end + 1
  }
  return read + text.slice(from)
}

/**
 * The value as mermaid.js compares it: each entity as its placeholder and,
 * where it reads a `"` of the diagram as `'` (common.md, HTML attribute
 * quotes), each `"` as `'`, which keeps no fewer texts.
 */
function asCompared(value: string, readsSingle: boolean): string {
  return asPlaceholders(readsSingle ? value.replaceAll('"', "'") : value)
}

/** The line without the blanks around it that the printer may leave out. */
function withoutEnds(source: Source, line: string): string {
  let start = 0
  let end = line.length
  while (start < end && isLineEndBlank(source, line.charAt(start))) start++
  while (end > start && isLineEndBlank(source, line.charAt(end - 1))) end--
  return line.slice(start, end)
}

/** The lines of a text that are not empty, without the blanks around. */
function filledLines(source: Source, text: string): string {
  return text
    .split("\n")
    .map((line) => withoutEnds(source, line))
    .filter((line) => line !== "")
    .join("\n")
}

/**
 * Whether the lines of the name are indented as the lines that the printer
 * gives a text in `depth` subgraphs or flows can be: each later line that is
 * not empty at least as the lines of the block are.
 */
function isIndentedAsPrinted(
  source: Source,
  name: string,
  depth: number,
): boolean {
  const level = source.blockIndentation?.useTabs
    ? "\t"
    : " ".repeat(
        significantIndentationWidth(source.blockIndentation?.tabWidth ?? 2),
      )
  // The diagram's statements are indented once, and the lines of a block once
  // more than its statement.
  const indentation = level.repeat(depth + 2)
  return name
    .split("\n")
    .every(
      (line, index) =>
        index === 0 ||
        withoutEnds(source, line) === "" ||
        line.startsWith(indentation),
    )
}

/** Whether the statements in the node become members of it. */
function holdsMembers(node: Node): boolean {
  return (
    node.type === "FlowchartSubgraphStatement" ||
    node.type === "ErSubgraphStatement" ||
    node.type === "AgentflowFlowStatement" ||
    node.type === "AgentflowGlobalStatement"
  )
}

/** The range of the text of a value, without the whitespace at its ends. */
function trimmedRange(source: Source, [from, to]: Range): Range {
  const text = source.text.slice(from, to)
  return [
    from + text.length - text.trimStart().length,
    to - (text.length - text.trimEnd().length),
  ]
}

/**
 * The texts of the descriptions of a diagram that stay as written, in source
 * order. mermaid.js compares a member with a name character by character, so
 * a text stays where it is a name as written, or could be one as printed
 * elsewhere. A text on one line is printed with its runs as one space. A text
 * over several lines is printed with its later lines indented. The blanks beside
 * a directive are printed as one space on each side of it, so a text with a
 * directive stays where it is a name whatever the lengths of their runs.
 */
const findKeptTexts = readOnceEach((source: Source, diagram: Node) => {
  const readsSingle = findQuotesReadAsSingle(source).size > 0
  const names = new Set<string>()
  const members: {
    readonly range: Range
    readonly text: string
    readonly depth: number
  }[] = []
  let depth = 0
  traverseNodes(diagram, {
    enterNode(node) {
      const name = writtenName(node)
      if (name !== undefined) names.add(asCompared(name, readsSingle))
      if (holdsMembers(node)) depth++
      if (
        depth > 0 &&
        (node.type === "FlowchartAccDescrStatement" ||
          node.type === "FlowchartAccDescrBlockStatement" ||
          node.type === "ErAccDescrStatement" ||
          node.type === "ErAccDescrBlockStatement" ||
          node.type === "AgentflowAccDescrStatement" ||
          node.type === "AgentflowAccDescrBlockStatement") &&
        node.value !== null
      )
        members.push({
          range: trimmedRange(source, node.value.range),
          text: node.value.value.trim(),
          depth,
        })
    },
    leaveNode(node) {
      if (holdsMembers(node)) depth--
    },
  })
  // The names over lines by their filled lines. The printer changes only the
  // blanks around the lines of a text and its empty lines, and a line
  // that ends with a directive keeps the whitespace before it.
  const namesOverLines = new Map<string, string[]>()
  for (const name of names) {
    if (!name.includes("\n")) continue
    const lines = filledLines(source, name)
    const same = namesOverLines.get(lines)
    if (same === undefined) namesOverLines.set(lines, [name])
    else same.push(name)
  }
  const oneSpacedNames = new Set([...names].map(asOneSpaced))
  return members
    .filter(({ range, text, depth: holders }) => {
      if (text === asOneSpaced(text)) return false
      const compared = asCompared(text, readsSingle)
      if (names.has(compared)) return true
      if (
        findTriviaBetween(source, ...range).some(
          ({ type }) => type === "Directive",
        ) &&
        oneSpacedNames.has(asOneSpaced(compared))
      )
        return true
      return compared.includes("\n")
        ? namesOverLines
            .get(filledLines(source, compared))
            ?.some((name) => isIndentedAsPrinted(source, name, holders)) ===
            true
        : names.has(asOneSpaced(compared))
    })
    .map((member) => member.range)
})

/**
 * Whether `[start, end)` reaches into the text of a description that stays as
 * written, from its first character to its last: mermaid.js reads the text of
 * a description inside a subgraph, a flow, or `global` as a member, and
 * compares it with the names of the diagram (docs/compatibility.md, Description
 * blocks inside a subgraph or a flow).
 */
export function holdsKeptMemberText(
  source: Source,
  start: number,
  end: number,
): boolean {
  const texts = findKeptTexts(source, source.root.body)
  const text = texts[findFirstIndex(texts, (range) => range[1] > start)]
  return text !== undefined && text[0] < end
}
