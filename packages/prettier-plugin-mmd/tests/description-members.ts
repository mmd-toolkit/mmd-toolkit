import { isDeepStrictEqual } from "node:util"

import type { Root } from "@mmd-toolkit/ast"
import { parse, traverseNodes } from "@mmd-toolkit/parser"
import type { DbSummary, JsonValue } from "@mmd-toolkit/tests"
import { isCssWhitespace, isSpaceOrTab } from "../src/printers/source.ts"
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

/** The text with each line terminator as mermaid.js reads it. */
function withLineFeeds(text: string): string {
  return text.replaceAll("\r\n", "\n").replaceAll("\r", "\n")
}

/**
 * A member or the text of a description, with the entities that mermaid.js
 * holds as placeholders, the quotes that it reads as `'`, and the line
 * terminators in one spelling.
 */
function asOneSpelling(text: string): string {
  return withLineFeeds(text)
    .replaceAll("\uFB02\u00B0\u00B0", "#")
    .replaceAll("\uFB02\u00B0", "#")
    .replaceAll("\u00B6\u00DF", ";")
    .replaceAll('"', "'")
}

/**
 * Whether a member is the `;` of an empty statement while no node, subgraph, or
 * flow has the id `;`, so that mermaid.js draws nothing for it.
 */
function isUndrawnSemicolon(member: JsonValue, names: Set<JsonValue>): boolean {
  return member === ";" && !names.has(member)
}

/**
 * The members that are names of the diagram or come from no description, but
 * for a `;` that draws nothing.
 */
function comparedMembers(
  nodes: JsonValue | undefined,
  names: Set<JsonValue>,
  descriptions: Set<string>,
): JsonValue | undefined {
  return Array.isArray(nodes)
    ? nodes.filter(
        (member) =>
          names.has(member) ||
          typeof member !== "string" ||
          (!isUndrawnSemicolon(member, names) &&
            !descriptions.has(asOneSpelling(member))),
      )
    : nodes
}

/**
 * The line without the spaces and tabs before it and the spaces, tabs, and form
 * feeds after it.
 */
function withoutEnds(line: string): string {
  let start = 0
  let end = line.length
  while (start < end && isSpaceOrTab(line[start])) start++
  while (end > start && isCssWhitespace(line.charAt(end - 1))) end--
  return line.slice(start, end)
}

/**
 * The text of a description without what printing it elsewhere changes. A block
 * over several lines changes the spaces and tabs before each line, the spaces,
 * tabs, and form feeds after it, and the number of empty lines in a row; a text
 * on one line changes its runs of spaces and tabs.
 */
function withoutLayout(value: string): string {
  const text = withLineFeeds(value)
  if (!text.includes("\n")) return withoutRuns(text)
  const lines = text.split("\n").map(withoutEnds)
  return lines
    .filter((line, index) => line !== "" || lines[index - 1] !== "")
    .join("\n")
}

/** The description with its text without its layout. */
function withoutLayoutOf({
  holder,
  text,
}: MemberDescription): MemberDescription {
  return { holder, text: withoutLayout(text) }
}

/** A description inside a subgraph, a flow, or a `global` body. */
interface MemberDescription {
  /** Which of these holds it, counted in source order. */
  readonly holder: number
  readonly text: string
}

/** The descriptions inside the subgraphs, the flows, and the `global` bodies. */
function descriptionsOf(root: Root): MemberDescription[] {
  const descriptions: MemberDescription[] = []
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
        descriptions.push({ holder, text: node.value.value.trim() })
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
 * layout, and the members that are names or come from no description are the
 * same.
 */
export function descriptionMemberDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  writtenText: string,
  printedText: string,
): DbSummary | null {
  const written = objectOf(before ?? undefined)
  const printed = objectOf(after ?? undefined)
  const writtenDescriptions = descriptionsOf(parse(writtenText))
  const printedDescriptions = descriptionsOf(parse(printedText))
  if (
    before === null ||
    written === undefined ||
    printed === undefined ||
    !isDeepStrictEqual(
      writtenDescriptions.map(withoutLayoutOf),
      printedDescriptions.map(withoutLayoutOf),
    )
  )
    return after
  const names = namesOf(before)
  const writtenTexts = new Set(
    writtenDescriptions.map(({ text }) => asOneSpelling(text)),
  )
  const printedTexts = new Set(
    printedDescriptions.map(({ text }) => asOneSpelling(text)),
  )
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
          comparedMembers(writtenNodes, names, writtenTexts),
          comparedMembers(nodes, names, printedTexts),
        )
        ? { ...objectOf(item), nodes: writtenNodes }
        : item
    })
  }
  return restored
}

/** The members of a list without the `;` that draw nothing. */
function drawnMembers(nodes: JsonValue, names: Set<JsonValue>): JsonValue {
  return Array.isArray(nodes)
    ? nodes.filter((member) => !isUndrawnSemicolon(member, names))
    : nodes
}

/**
 * Restores the `;` members of a subgraph or a flow that the formatter drops
 * with their statements where no subgraph, flow, or connector has the id `;`:
 * mermaid.js draws nothing for such a member (docs/flowchart.md and
 * docs/agentflow.md, Semicolons).
 */
export function semicolonMemberDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  const written = objectOf(before ?? undefined)
  const printed = objectOf(after ?? undefined)
  if (before === null || written === undefined || printed === undefined)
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
      return nodes !== undefined &&
        writtenNodes !== undefined &&
        isDeepStrictEqual(
          drawnMembers(writtenNodes, names),
          drawnMembers(nodes, names),
        )
        ? { ...objectOf(item), nodes: writtenNodes }
        : item
    })
  }
  return restored
}
