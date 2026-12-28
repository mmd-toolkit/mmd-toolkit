import type { DbSummary } from "@mmd-toolkit/tests"
import { decorationWords, objectOf, withoutBlanks } from "./db-values.ts"

/** The diagram types whose card texts the formatter prints with fewer blanks. */
export const kanbanTextDiagramTypes: ReadonlySet<string> = new Set(["kanban"])

/** The value of an icon over lines as one line, but for one that holds `%%`. */
function joinedLines(value: string): string {
  return value.includes("%%")
    ? value
    : value.split("\r").join(" ").split("\n").join(" ")
}

/**
 * Checks the texts of the nodes of a formatted kanban board even though the
 * whitespace that is not drawn changed (docs/compatibility.md, Mindmap texts
 * that are drawn the same). The icon of a node that differs from the written
 * one only by the spaces and tabs at its ends, by its runs between words, and
 * by the line breaks between them,
 * and a label of nothing but spaces and tabs that is one space now, are
 * restored from the written Db. The padding of a label is drawn once the label
 * reaches its maximum width, so a label that differs otherwise fails, and so do
 * the id of a column and the id of a card: the `id` of the node of a card in
 * the SVG holds its id with its spaces, and mermaid.js tells two columns apart
 * by theirs. Every other difference stays.
 */
export function kanbanDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  const written = before.nodes
  const printed = after.nodes
  if (!Array.isArray(written) || !Array.isArray(printed)) return after
  if (written.length !== printed.length) return after
  return {
    ...after,
    nodes: printed.map((node, index) => {
      const printedNode = objectOf(node)
      const writtenNode = objectOf(written[index])
      if (printedNode === undefined || writtenNode === undefined) return node
      const restored = { ...printedNode }
      const writtenIcon = writtenNode.icon
      const printedIcon = printedNode.icon
      if (
        typeof writtenIcon === "string" &&
        typeof printedIcon === "string" &&
        decorationWords(joinedLines(writtenIcon)) ===
          decorationWords(printedIcon)
      )
        restored.icon = writtenIcon
      const writtenLabel = writtenNode.label
      if (
        typeof writtenLabel === "string" &&
        withoutBlanks(writtenLabel) === "" &&
        printedNode.label === " "
      )
        restored.label = writtenLabel
      return restored
    }),
  }
}
