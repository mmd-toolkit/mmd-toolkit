import type { Root } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import type { DbSummary, JsonValue } from "@mmd-toolkit/tests"
import { objectOf } from "./db-values.ts"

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

/**
 * The text with each line without the spaces and tabs around it and with each
 * run of them as one space, and each run of empty lines as one.
 */
function asPrintedElsewhere(text: string): string {
  const lines = text.split("\n").map((line) =>
    line
      .replaceAll("\t", " ")
      .split(" ")
      .filter((word) => word !== "")
      .join(" "),
  )
  return lines
    .filter((line, index) => line !== "" || lines[index - 1] !== "")
    .join("\n")
}

/**
 * Whether the member is a text that can change with its whitespace: it holds
 * whitespace, and is no name of the diagram.
 */
function isLooseText(member: string, names: Set<JsonValue>): boolean {
  return (
    !names.has(member) &&
    [" ", "\t", "\n"].some((character) => member.includes(character))
  )
}

/** Whether the printed member is the written one, or it with other whitespace. */
function isSameMember(
  written: JsonValue,
  printed: JsonValue,
  names: Set<JsonValue>,
): boolean {
  return (
    written === printed ||
    (typeof written === "string" &&
      typeof printed === "string" &&
      isLooseText(written, names) &&
      !names.has(printed) &&
      asPrintedElsewhere(written) === asPrintedElsewhere(printed))
  )
}

/**
 * Whether the member is a text that can be left out: one that becomes equal to
 * one of the listed texts.
 */
function isLeftOut(
  member: JsonValue,
  names: Set<JsonValue>,
  listed: Set<JsonValue>,
): boolean {
  return (
    typeof member === "string" &&
    isLooseText(member, names) &&
    listed.has(asPrintedElsewhere(member))
  )
}

/**
 * Whether the members of a formatted subgraph or flow are the written ones but
 * for the whitespace of the texts that are no names, and for such a text that
 * is left out because it became equal to one of `listed`, the texts that are
 * listed earlier. Adds the texts of this subgraph or flow to `listed`.
 */
function sameButForLooseTexts(
  written: readonly JsonValue[],
  printed: readonly JsonValue[],
  names: Set<JsonValue>,
  listed: Set<JsonValue>,
): boolean {
  let at = 0
  for (const member of printed) {
    while (at < written.length && !isSameMember(written[at], member, names)) {
      if (!isLeftOut(written[at], names, listed)) return false
      at++
    }
    if (at === written.length) return false
    if (typeof member === "string") listed.add(asPrintedElsewhere(member))
    at++
  }
  return written.slice(at).every((member) => isLeftOut(member, names, listed))
}

/**
 * The texts of the descriptions in the `global` body of an agentflow diagram,
 * which the Db does not list: a flow leaves out a member that `global` has.
 */
function globalTextsOf(root: Root): string[] {
  const texts: string[] = []
  let inGlobal = false
  traverseNodes(root.body, {
    enterNode(node) {
      if (node.type === "AgentflowGlobalStatement") inGlobal = true
      if (
        inGlobal &&
        (node.type === "AgentflowAccDescrStatement" ||
          node.type === "AgentflowAccDescrBlockStatement") &&
        node.value !== null
      )
        texts.push(node.value.value.trim())
    },
    leaveNode(node) {
      if (node.type === "AgentflowGlobalStatement") inGlobal = false
    },
  })
  return texts
}

/**
 * Checks the members of a formatted subgraph or flow even though the text of a
 * description block or line among them is printed as elsewhere. mermaid.js
 * adds that text to the members, with its whitespace, and draws no node for it
 * unless it is a name, and a member that an earlier subgraph or flow has is
 * listed once (docs/compatibility.md, Description blocks inside a subgraph or a
 * flow). `root` is the tree of the written text. Only the members that differ
 * in that way are restored from the written Db.
 */
export function descriptionMemberDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  root: Root,
): DbSummary | null {
  const written = objectOf(before ?? undefined)
  const printed = objectOf(after ?? undefined)
  if (before === null || written === undefined || printed === undefined)
    return after
  const names = namesOf(before)
  const restored = { ...printed }
  const listed = new Set<JsonValue>(globalTextsOf(root).map(asPrintedElsewhere))
  for (const list of ["subgraphs", "subGraphs"]) {
    const from = written[list]
    const to = printed[list]
    if (!Array.isArray(from) || !Array.isArray(to) || from.length !== to.length)
      continue
    restored[list] = to.map((item, index) => {
      const nodes = objectOf(item)?.nodes
      const writtenNodes = objectOf(from[index])?.nodes
      return Array.isArray(nodes) &&
        Array.isArray(writtenNodes) &&
        sameButForLooseTexts(writtenNodes, nodes, names, listed)
        ? { ...objectOf(item), nodes: writtenNodes }
        : item
    })
  }
  return restored
}
