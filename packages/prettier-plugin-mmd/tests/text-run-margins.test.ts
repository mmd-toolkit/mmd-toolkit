import { describe, expect, it } from "vitest"
import type { DbSummary } from "@mmd-toolkit/tests"
import { textRunDbForFormattingComparison } from "./text-run-margins.ts"

/** Two Dbs of a text, before and after it is formatted. */
interface DbPair {
  readonly name: string
  readonly diagramType?: string
  readonly before: DbSummary
  readonly after: DbSummary
}

const restored: readonly DbPair[] = [
  {
    name: "the space that a drawn name of a Wardley map keeps after a `=`",
    diagramType: "wardley",
    before: { accelerators: [{ name: " a=  " }] },
    after: { accelerators: [{ name: "a= " }] },
  },
  {
    name: "the space that a drawn name of a Wardley map keeps after a `\\`",
    diagramType: "wardley",
    before: { accelerators: [{ name: " a  " }] },
    after: { accelerators: [{ name: "a " }] },
  },
  {
    name: "a drawn name of blanks of a Wardley map as one space",
    diagramType: "wardley",
    before: { accelerators: [{ name: "\t " }] },
    after: { accelerators: [{ name: " " }] },
  },
  {
    name: "a run of spaces in a title",
    before: { title: "Sales  report" },
    after: { title: "Sales report" },
  },
  {
    name: "a run in an attribute value of a tag that is drawn as text",
    before: { title: "<a href='/a   b'>x</a>" },
    after: { title: "<a href='/a b'>x</a>" },
  },
  {
    name: "a run after a `<` that starts no tag of HTML",
    diagramType: "block",
    before: { root: { children: [{ label: "<é x='a  b'>" }] } },
    after: { root: { children: [{ label: "<é x='a b'>" }] } },
  },
  {
    name: "a run after the keyword of a dependency of a Gantt task",
    diagramType: "gantt",
    before: {
      tasks: [{ raw: { startTime: { startData: "after \t a1  a2" } } }],
    },
    after: { tasks: [{ raw: { startTime: { startData: "after a1 a2" } } }] },
  },
  {
    name: "a run with a tab between two ids that a directive splits",
    diagramType: "gantt",
    before: { tasks: [{ raw: { endTime: { data: "until a1   \ta2" } } }] },
    after: { tasks: [{ raw: { endTime: { data: "until a1 \ta2" } } }] },
  },
  {
    name: "a tab in the description of the accessibility statements",
    before: { accDescr: "c \t d" },
    after: { accDescr: "c d" },
  },
  {
    name: "a run in the accessibility title of a C4 diagram, which is drawn",
    diagramType: "c4",
    before: { accTitle: "a  b" },
    after: { accTitle: "a b" },
  },
  {
    name: "a run in the accessibility title of a timeline",
    diagramType: "timeline",
    before: { accTitle: "a  b" },
    after: { accTitle: "a b" },
  },
]

/**
 * A text that lost its runs and has blanks at an end that differ from the
 * written ones is restored to the written text without its ends; the check of
 * the ends (keyword-text-margins.ts) accepts or rejects those.
 */
const restoredWithoutEnds: readonly (DbPair & {
  readonly restored: DbSummary
})[] = [
  {
    name: "a run in a title whose ends of blanks became one space",
    before: { title: "  A  b    " },
    after: { title: "A b " },
    restored: { title: "A  b" },
  },
]

const kept: readonly DbPair[] = [
  {
    name: "a changed word",
    before: { title: "Sales  report" },
    after: { title: "Sales reports" },
  },
  {
    name: "a longer run between two ids of a dependency of a Gantt task",
    diagramType: "gantt",
    before: { tasks: [{ raw: { startTime: { startData: "after   a1 a2" } } }] },
    after: { tasks: [{ raw: { startTime: { startData: "after a1  a2" } } }] },
  },
  {
    name: "a tab between two ids of a dependency of a Gantt task",
    diagramType: "gantt",
    before: { tasks: [{ raw: { startTime: { startData: "after a1\ta2" } } }] },
    after: { tasks: [{ raw: { startTime: { startData: "after a1 a2" } } }] },
  },
  {
    name: "a run after the keyword of a Gantt task that no id follows",
    diagramType: "gantt",
    before: { tasks: [{ raw: { startTime: { startData: "after   !" } } }] },
    after: { tasks: [{ raw: { startTime: { startData: "after !" } } }] },
  },
  {
    name: "a run that became nothing",
    before: { title: "Sales  report" },
    after: { title: "Salesreport" },
  },
  {
    name: "the whitespace at the end of a title, which is another exception",
    before: { title: "Sales  " },
    after: { title: "Sales" },
  },
  {
    name: "a run in the title of the accessibility statements, which the browser shows as a tooltip",
    before: { accTitle: "a  b" },
    after: { accTitle: "a b" },
  },
  {
    name: "a run in a name that other statements refer to",
    before: { sections: [{ label: "a  b" }] },
    after: { sections: [{ label: "a b" }] },
  },
  {
    name: "a space added at the end of a drawn name of a Wardley map",
    diagramType: "wardley",
    before: { accelerators: [{ name: "fast" }] },
    after: { accelerators: [{ name: "fast " }] },
  },
  {
    name: "a space in an empty drawn name of a Wardley map",
    diagramType: "wardley",
    before: { accelerators: [{ name: "" }] },
    after: { accelerators: [{ name: " " }] },
  },
  {
    name: "a drawn name of blanks of a Wardley map without any",
    diagramType: "wardley",
    before: { accelerators: [{ name: "  " }] },
    after: { accelerators: [{ name: "" }] },
  },
  {
    name: "a run in a diagram type that has no listed text",
    diagramType: "sankey",
    before: { title: "a  b" },
    after: { title: "a b" },
  },
  {
    name: "a shorter run in an attribute value of a tag of a block label",
    diagramType: "block",
    before: { root: { children: [{ label: "<a href='/a   b'>x</a>" }] } },
    after: { root: { children: [{ label: "<a href='/a b'>x</a>" }] } },
  },
  {
    name: "a shorter run in a value that a form feed stands before",
    diagramType: "block",
    before: { root: { children: [{ label: "<a href=\f'/a   b'>x</a>" }] } },
    after: { root: { children: [{ label: "<a href=\f'/a b'>x</a>" }] } },
  },
  {
    name: "a shorter run in a value after a `<` in the tag",
    diagramType: "block",
    before: { root: { children: [{ label: "<a < x='a  b'>" }] } },
    after: { root: { children: [{ label: "<a < x='a b'>" }] } },
  },
]

describe("the runs of whitespace in a text that the formatter prints as one space", () => {
  it.each(restored)(
    "restores $name",
    ({ before, after, diagramType = "pie" }) => {
      expect(
        textRunDbForFormattingComparison(before, after, diagramType),
      ).toEqual(before)
    },
  )

  it.each(restoredWithoutEnds)(
    "restores $name to the written text without its ends",
    ({ before, after, restored: expected, diagramType = "pie" }) => {
      expect(
        textRunDbForFormattingComparison(before, after, diagramType),
      ).toEqual(expected)
    },
  )

  it.each(kept)(
    "keeps $name as a difference",
    ({ before, after, diagramType = "pie" }) => {
      expect(
        textRunDbForFormattingComparison(before, after, diagramType),
      ).toEqual(after)
    },
  )

  it("passes a Db that is missing through", () => {
    expect(textRunDbForFormattingComparison(null, null, "pie")).toBeNull()
  })
})
