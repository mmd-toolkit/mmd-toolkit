import type { Node, Range } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"

import { readOnceEach } from "./collections.ts"
import { significantIndentationWidth } from "./lines.ts"
import {
  findFirstIndex,
  isDigit,
  isSpaceOrTab,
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
function asPlaceholders(text: string): string {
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

/** The line without the spaces and tabs around it. */
function withoutEnds(line: string): string {
  let start = 0
  let end = line.length
  while (isSpaceOrTab(line[start])) start++
  while (end > start && isSpaceOrTab(line[end - 1])) end--
  return line.slice(start, end)
}

/** The lines of a text that are not empty, without the spaces and tabs around. */
function filledLines(text: string): string {
  return text
    .split("\n")
    .map(withoutEnds)
    .filter((line) => line !== "")
    .join("\n")
}

/**
 * Whether printing the text over lines in `depth` subgraphs or flows can give
 * the name: the printer changes only the spaces and tabs around the lines and
 * the empty lines, and indents each later line at least as the lines of the
 * block are.
 */
function canBePrintedAs(
  source: Source,
  text: string,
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
  return (
    filledLines(name) === filledLines(text) &&
    name
      .split("\n")
      .every(
        (line, index) =>
          index === 0 ||
          withoutEnds(line) === "" ||
          line.startsWith(indentation),
      )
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
 * over several lines is printed with its later lines indented.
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
  const namesOverLines = [...names].filter((name) => name.includes("\n"))
  return members
    .filter(({ text, depth: holders }) => {
      if (text === asOneSpaced(text)) return false
      const compared = asCompared(text, readsSingle)
      if (names.has(compared)) return true
      return compared.includes("\n")
        ? namesOverLines.some((name) =>
            canBePrintedAs(source, compared, name, holders),
          )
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
