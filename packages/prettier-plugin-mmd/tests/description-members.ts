import { isDeepStrictEqual } from "node:util"

import type { Root } from "@mmd-toolkit/ast"
import { parse, traverseNodes } from "@mmd-toolkit/parser"
import type { DbSummary, JsonValue } from "@mmd-toolkit/tests"
import { isSpaceOrTab } from "../src/printers/source.ts"
import { objectOf } from "./db-values.ts"
import { withoutRuns } from "./text-run-margins.ts"

/** The names that a member of a subgraph or a flow can stand for. */
function namesOf(db: DbSummary): Set<JsonValue> {
  const summary = objectOf(db)
  const names = new Set<JsonValue>()
  for (const list of ["vertices", "subgraphs", "subGraphs", "entities"]) {
    const items = summary?.[list]
    if (!Array.isArray(items)) continue
    for (const item of items) {
      const named = objectOf(item)
      const name = list === "entities" ? named?.name : named?.id
      if (name !== undefined) names.add(name)
    }
  }
  return names
}

/** The members that are names of the diagram. */
function namedMembers(
  nodes: JsonValue | undefined,
  names: Set<JsonValue>,
): JsonValue | undefined {
  return Array.isArray(nodes)
    ? nodes.filter((member) => names.has(member))
    : nodes
}

/** The line without the spaces and tabs around it. */
function withoutEnds(line: string): string {
  let start = 0
  let end = line.length
  while (isSpaceOrTab(line[start])) start++
  while (end > start && isSpaceOrTab(line[end - 1])) end--
  return line.slice(start, end)
}

/**
 * The text of a description without what printing it elsewhere changes. A block
 * over several lines changes the spaces and tabs around each line, and the
 * number of empty lines in a row; a text on one line changes its runs of spaces
 * and tabs.
 */
function withoutLayout(value: string): string {
  if (!value.includes("\n")) return withoutRuns(value)
  const lines = value.replaceAll("\r\n", "\n").split("\n").map(withoutEnds)
  return lines
    .filter((line, index) => line !== "" || lines[index - 1] !== "")
    .join("\n")
}

/**
 * The descriptions inside the subgraphs, the flows, and the `global` bodies of
 * a text, in source order: which of these holds each one, and its text without
 * its layout.
 */
function descriptionsOf(root: Root): [number, string][] {
  const descriptions: [number, string][] = []
  const holders: number[] = []
  let count = 0
  traverseNodes(root.body, {
    enterNode(node) {
      if (
        node.type === "FlowchartSubgraphStatement" ||
        node.type === "ErSubgraphStatement" ||
        node.type === "AgentflowFlowStatement" ||
        node.type === "AgentflowGlobalStatement"
      )
        holders.push(count++)
      const holder = holders.at(-1)
      if (
        holder !== undefined &&
        (node.type === "FlowchartAccDescrStatement" ||
          node.type === "FlowchartAccDescrBlockStatement" ||
          node.type === "ErAccDescrStatement" ||
          node.type === "ErAccDescrBlockStatement" ||
          node.type === "AgentflowAccDescrStatement" ||
          node.type === "AgentflowAccDescrBlockStatement") &&
        node.value !== null
      )
        descriptions.push([holder, withoutLayout(node.value.value.trim())])
    },
    leaveNode(node) {
      if (
        node.type === "FlowchartSubgraphStatement" ||
        node.type === "ErSubgraphStatement" ||
        node.type === "AgentflowFlowStatement" ||
        node.type === "AgentflowGlobalStatement"
      )
        holders.pop()
    },
  })
  return descriptions
}

/**
 * Checks the members of a formatted subgraph or flow even though the text of a
 * description block or line among them is printed as elsewhere. mermaid.js
 * adds that text to the members, with its whitespace, and draws no node for it
 * unless it is a name (docs/compatibility.md, Description blocks inside a
 * subgraph or a flow). The written Db's members are restored where each
 * description stands where it was written with the same text but for its
 * layout, and the members that are names are the same.
 */
export function descriptionMemberDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  writtenText: string,
  printedText: string,
): DbSummary | null {
  const written = objectOf(before ?? undefined)
  const printed = objectOf(after ?? undefined)
  if (
    before === null ||
    written === undefined ||
    printed === undefined ||
    !isDeepStrictEqual(
      descriptionsOf(parse(writtenText)),
      descriptionsOf(parse(printedText)),
    )
  )
    return after
  const names = namesOf(before)
  const restored = { ...printed }
  for (const list of ["subgraphs", "subGraphs"]) {
    const from = written[list]
    const to = printed[list]
    if (!Array.isArray(from) || !Array.isArray(to) || from.length !== to.length)
      continue
    restored[list] = to.map((item, index) => {
      const nodes = objectOf(item)?.nodes
      const writtenNodes = objectOf(from[index])?.nodes
      return writtenNodes !== undefined &&
        isDeepStrictEqual(
          namedMembers(writtenNodes, names),
          namedMembers(nodes, names),
        )
        ? { ...objectOf(item), nodes: writtenNodes }
        : item
    })
  }
  return restored
}
