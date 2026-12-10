import { describe, expect, it } from "vitest"
import type { DbSummary } from "@mmd-toolkit/tests"
import { kanbanDbForFormattingComparison } from "./kanban-text-margins.ts"

/** Two Dbs of a text, before and after it is formatted. */
interface DbPair {
  readonly name: string
  readonly before: DbSummary
  readonly after: DbSummary
}

/** The Db of a board with one column and one card. */
function board(column: string, card: string, label: string): DbSummary {
  return {
    nodes: [
      { id: column, label: " Todo ", isGroup: true },
      { id: card, label, isGroup: false, parentId: column, icon: " fa " },
    ],
  }
}

/** The Db of a board with a card of an icon. */
function cardOf(label: string, icon: string): DbSummary {
  return {
    nodes: [
      { id: "todo", label: "T", isGroup: true },
      { id: "id1", label, isGroup: false, parentId: "todo", icon },
    ],
  }
}

const restored: readonly DbPair[] = [
  {
    name: "the padding of an icon",
    before: cardOf("x", " fa "),
    after: cardOf("x", "fa"),
  },
  {
    name: "a label of nothing but spaces and tabs",
    before: cardOf(" \t  ", "fa"),
    after: cardOf(" ", "fa"),
  },
]

const kept: readonly DbPair[] = [
  {
    name: "the padding of a label",
    before: cardOf(" Create ", "fa"),
    after: cardOf("Create", "fa"),
  },
  {
    name: "the id of a column",
    before: { nodes: [{ id: "todo ", label: "T", isGroup: true }] },
    after: { nodes: [{ id: "todo", label: "T", isGroup: true }] },
  },
  {
    name: "the id of a card",
    before: board("todo", "id1 ", "x"),
    after: board("todo", "id1", "x"),
  },
  {
    name: "a changed label",
    before: board("todo", "a", "x"),
    after: board("todo", "a", "y"),
  },
]

describe("the whitespace of kanban texts that the formatter takes away", () => {
  it.each(restored)("restores $name", ({ before, after }) => {
    expect(kanbanDbForFormattingComparison(before, after)).toEqual(before)
  })

  it.each(kept)("keeps $name as a difference", ({ before, after }) => {
    expect(kanbanDbForFormattingComparison(before, after)).toEqual(after)
  })

  it("passes a Db that is missing through", () => {
    expect(kanbanDbForFormattingComparison(null, null)).toBeNull()
  })
})
