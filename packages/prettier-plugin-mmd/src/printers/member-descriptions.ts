import type { Node, Range } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"

import { readOnceEach } from "./collections.ts"
import {
  findFirstIndex,
  isDigit,
  isSpaceOrTab,
  isWordCharacter,
  type Source,
} from "./source.ts"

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
 * The value as mermaid.js compares it: each entity as its placeholder, and one
 * kind of quote, since it reads the quotes of an HTML attribute as `'`
 * (common.md, HTML attribute quotes).
 */
function asCompared(value: string): string {
  return asPlaceholders(value.replaceAll('"', "'"))
}

/** The line without the spaces and tabs at its start. */
function withoutIndentation(line: string): string {
  let start = 0
  while (isSpaceOrTab(line[start])) start++
  return line.slice(start)
}

/**
 * The lines of a text as printed elsewhere, without their indentation: without
 * the spaces and tabs around each, and with each run of empty lines as one.
 */
function asPrintedLines(text: string): string {
  const lines = text.split("\n").map((line) => {
    let end = line.length
    while (isSpaceOrTab(line[end - 1])) end--
    return withoutIndentation(line.slice(0, end))
  })
  return lines
    .filter((line, index) => line !== "" || lines[index - 1] !== "")
    .join("\n")
}

/**
 * The lines of a name without their indentation, or undefined where a printed
 * text of several lines cannot be the name: each later line of such a text is
 * indented or empty.
 */
function linesOfIndentedName(name: string): string | undefined {
  const [first, ...later] = name.split("\n")
  return later.length > 0 &&
    later.every((line) => line === "" || isSpaceOrTab(line[0]))
    ? [first, ...later.map(withoutIndentation)].join("\n")
    : undefined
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
 * a text stays where it is a name as written, or would be one as printed
 * elsewhere. A text on one line is printed with its runs as one space. A text
 * over several lines is printed with its later lines indented, so it can only
 * become a name whose later lines are indented too.
 */
const findKeptTexts = readOnceEach((source: Source, diagram: Node) => {
  const names = new Set<string>()
  const indentedNames = new Set<string>()
  const members: { readonly range: Range; readonly text: string }[] = []
  let depth = 0
  traverseNodes(diagram, {
    enterNode(node) {
      const name = writtenName(node)
      if (name !== undefined) {
        const compared = asCompared(name)
        names.add(compared)
        const lines = linesOfIndentedName(compared)
        if (lines !== undefined) indentedNames.add(lines)
      }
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
        })
    },
    leaveNode(node) {
      if (holdsMembers(node)) depth--
    },
  })
  return members
    .filter(({ text }) => {
      if (text === asOneSpaced(text)) return false
      const compared = asCompared(text)
      if (names.has(compared)) return true
      return compared.includes("\n")
        ? indentedNames.has(asPrintedLines(compared))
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
