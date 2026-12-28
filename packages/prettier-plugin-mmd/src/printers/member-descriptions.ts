import type { Node } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"

import { readOnce } from "./collections.ts"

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

/** The name that a node writes for what it holds, or undefined. */
function writtenName(node: Node): string | undefined {
  switch (node.type) {
    case "FlowchartSubgraphStatement":
      return node.name.value
    case "ErEntityStatement":
    case "ErEntityReference":
      return node.name.type === "StringLiteral" ? node.name.value : undefined
    case "ErSubgraphStatement":
      return node.id.type === "StringLiteral" ? node.id.value : undefined
    case "AgentflowName":
      return node.parts
        .map((part) => (part.type === "AgentflowLabel" ? part.value : ""))
        .join("")
    default:
      return undefined
  }
}

/**
 * The text as it is compared with names: one-spaced, and with one kind of
 * quote, since mermaid.js reads the quotes of an HTML attribute as `'`
 * (common.md, HTML attribute quotes).
 */
function asComparedName(text: string): string {
  return asOneSpaced(text).replaceAll('"', "'")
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

/** The description statements of a diagram that keep their text as written, by their start. */
const findKeptStarts = readOnce((diagram) => {
  const names = new Set<string>()
  const members: { readonly start: number; readonly text: string }[] = []
  let depth = 0
  traverseNodes(diagram, {
    enterNode(node) {
      const name = writtenName(node)
      if (name !== undefined) names.add(asComparedName(name.trim()))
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
        members.push({ start: node.range[0], text: node.value.value.trim() })
    },
    leaveNode(node) {
      if (holdsMembers(node)) depth--
    },
  })
  return new Set(
    members
      .filter(
        ({ text }) =>
          text !== asOneSpaced(text) && names.has(asComparedName(text)),
      )
      .map((member) => member.start),
  )
})

/**
 * Whether the description statement that starts at `start` keeps its text as
 * written: mermaid.js reads the text of a description inside a subgraph, a
 * flow, or `global` as a member, and compares it with the names of the diagram
 * (docs/compatibility.md, Description blocks inside a subgraph or a flow).
 */
export function keepsMemberText(diagram: Node, start: number): boolean {
  return findKeptStarts(diagram).has(start)
}
