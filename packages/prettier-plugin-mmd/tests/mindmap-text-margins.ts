import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"
import { decorationWords, withoutBlanks } from "./db-values.ts"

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
 * differ only by those and by their runs between words, and a shape text of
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
    if (mindmapTextKeys.has(key) && read(written) === read(printed))
      return written
    return key === "descr" && withoutBlanks(written) === "" && printed === " "
      ? written
      : printed
  }) as DbSummary
}
