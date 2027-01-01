import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"
import { decorationWords, holdsIconWords, withoutBlanks } from "./db-values.ts"

/** The diagram types whose node texts the formatter prints with fewer blanks. */
export const mindmapTextDiagramTypes: ReadonlySet<string> = new Set(["mindmap"])

/**
 * The keys of the Db that hold the texts of a node that are not drawn: the id
 * before a shape, which is not drawn where a shape stands, its icon, and its
 * class.
 */
const mindmapTextKeys: ReadonlySet<string> = new Set([
  "class",
  "icon",
  "nodeId",
])

/**
 * Checks the texts of the nodes of a formatted mindmap even though the
 * whitespace that is not drawn changed (docs/compatibility.md, Mindmap texts
 * that are drawn the same). The id before a shape that differs from the written
 * text only by the spaces and tabs at its ends, the icon and the class that
 * differ only by those, by their runs between words, and, for the icon, by the
 * line breaks between them, and a shape text of
 * nothing but spaces and tabs that is one space now, are restored from the
 * written Db. The padding of a shape text and the whitespace at the end of a
 * node text are drawn once the text reaches its maximum width, so a text that
 * differs otherwise fails, among them a text that became a string.
 */
export function mindmapDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  return restoreStrings(before, after, (written, printed, path) => {
    const key = path.at(-1)
    if (key === undefined) return printed
    const read = key === "nodeId" ? withoutBlanks : decorationWords
    const isSame =
      key === "icon"
        ? holdsIconWords(written, printed)
        : read(written) === read(printed)
    if (mindmapTextKeys.has(key) && isSame) return written
    return key === "descr" && withoutBlanks(written) === "" && printed === " "
      ? written
      : printed
  }) as DbSummary
}

/** A node of the Db of a mindmap, with the fields that the comparison reads. */
interface MindmapDbNode {
  readonly level: number
  readonly children: readonly MindmapDbNode[]
}

/**
 * Checks the levels of the nodes of a formatted mindmap even though children
 * without a node below them moved (docs/mindmap.md, Indentation). Where no
 * child of a node has a child, their levels are restored from the written Db.
 */
export function mindmapLeafLevelDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after

  /** The printed node, with the written levels of its leaf-only children. */
  function restore(
    written: MindmapDbNode,
    printed: MindmapDbNode,
  ): MindmapDbNode {
    const isLeafGroup = written.children.every(
      (child) => child.children.length === 0,
    )
    return {
      ...printed,
      children: printed.children.map((child, index) => {
        const source = written.children[index]
        if (source === undefined) return child
        const restored = restore(source, child)
        return isLeafGroup ? { ...restored, level: source.level } : restored
      }),
    }
  }

  const written = (before as { root?: MindmapDbNode | null }).root
  const printed = (after as { root?: MindmapDbNode | null }).root
  if (!written || !printed) return after
  return { ...after, root: restore(written, printed) } as unknown as DbSummary
}
