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
    name: "a run of spaces in a title",
    before: { title: "Sales  report" },
    after: { title: "Sales report" },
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
  {
    name: "a run before what is left of a cut directive in an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ events: ["a  }}%%"] }] },
    after: { tasks: [{ events: ["a }}%%"] }] },
  },
  {
    name: "a run before what is left of a cut directive in the axis format of a Gantt chart",
    diagramType: "gantt",
    before: { axisFormat: "a  b\t }}%%" },
    after: { axisFormat: "a  b }}%%" },
  },
  {
    name: "a run before what is left of a cut directive in the description of a state",
    diagramType: "stateDiagram",
    before: { states: [{ description: [" a  }}"] }] },
    after: { states: [{ description: [" a }}"] }] },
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
    name: "a run before what is left of a cut directive, with blanks after it that were left out",
    diagramType: "gantt",
    before: { axisFormat: "a  }}%%  " },
    after: { axisFormat: "a }}%%" },
    restored: { axisFormat: "a  }}%%" },
  },
  {
    name: "a run before what is left of a cut directive in a description that keeps its other runs",
    diagramType: "c4",
    before: { accDescr: "a  b  }}%%" },
    after: { accDescr: "a  b }}%%" },
    restored: { accDescr: "a  b  }}%%" },
  },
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
    name: "a run inside an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ events: ["a  b"] }] },
    after: { tasks: [{ events: ["a b"] }] },
  },
  {
    name: "a run inside the axis format of a Gantt chart before what is left of a cut directive",
    diagramType: "gantt",
    before: { axisFormat: "a  b  }}%%" },
    after: { axisFormat: "a b }}%%" },
  },
  {
    name: "a run inside the description of a state",
    diagramType: "stateDiagram",
    before: { states: [{ description: ["a  b"] }] },
    after: { states: [{ description: ["a b"] }] },
  },
  {
    name: "a run in a name that other statements refer to",
    before: { sections: [{ label: "a  b" }] },
    after: { sections: [{ label: "a b" }] },
  },
  {
    name: "a run in a diagram type that has no listed text",
    diagramType: "sankey",
    before: { title: "a  b" },
    after: { title: "a b" },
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
