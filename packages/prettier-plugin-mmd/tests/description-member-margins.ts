import type { DbSummary, JsonValue } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"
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

/** The line without the spaces and tabs at its start and at its end. */
function withoutMargins(line: string): string {
  let start = 0
  let end = line.length
  while (start < end && (line[start] === " " || line[start] === "\t")) start++
  while (end > start && (line[end - 1] === " " || line[end - 1] === "\t")) end--
  return line.slice(start, end)
}

/**
 * The text with each line without the spaces and tabs around it, and each run
 * of empty lines as one.
 */
function asAligned(text: string): string {
  const lines = text.split("\n").map(withoutMargins)
  return lines
    .filter((line, index) => line !== "" || lines[index - 1] !== "")
    .join("\n")
}

/**
 * Checks the members of a formatted subgraph or flow even though the lines of
 * a description block among them are aligned. mermaid.js adds the text of the
 * block to the members, with the columns of its later lines, and draws no node
 * for it (docs/compatibility.md, Description blocks inside a subgraph or a
 * flow). Only a member of several lines that differs from the written one by
 * the spaces and tabs around its lines and by the number of its empty lines in
 * a row, and that is no name of the diagram either way, is restored from the
 * written Db.
 */
export function descriptionMemberDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  const names = namesOf(before)
  return restoreStrings(before, after, (written, printed, path) => {
    const place = path.join(".")
    if (place !== "subgraphs.nodes" && place !== "subGraphs.nodes")
      return printed
    return written.includes("\n") &&
      asAligned(written) === asAligned(printed) &&
      !names.has(written) &&
      !names.has(printed)
      ? written
      : printed
  }) as DbSummary
}
