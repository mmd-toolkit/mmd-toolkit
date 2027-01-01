import { describe, expect, it } from "vitest"
import type { DbSummary } from "@mmd-toolkit/tests"
import { keywordTextDbForFormattingComparison } from "./keyword-text-margins.ts"

/** Two Dbs of a text, before and after it is formatted. */
interface DbPair {
  readonly name: string
  readonly diagramType?: string
  /** The written text, where it decides what is restored. */
  readonly source?: string
  readonly before: DbSummary
  readonly after: DbSummary
}

const restored: readonly DbPair[] = [
  {
    name: "the whitespace at the start of a title",
    before: { title: "  X  Y" },
    after: { title: "X  Y" },
  },
  {
    name: "the whitespace at the end of a title",
    before: { title: "X  Y  \t" },
    after: { title: "X  Y" },
  },
  {
    name: "the whitespace at both ends of a date format and an axis format",
    before: { dateFormat: "  YYYY-MM-DD  ", axisFormat: "\t%Y\t" },
    after: { dateFormat: "YYYY-MM-DD", axisFormat: "%Y" },
  },
  {
    name: "the whitespace at both ends of a today marker",
    before: { todayMarker: "  stroke:#0f0  " },
    after: { todayMarker: "stroke:#0f0" },
  },
  {
    name: "the whitespace at the start of a title that a directive had split",
    before: { title: "    Z" },
    after: { title: "  Z" },
  },
  {
    name: "the whitespace at both ends of a title of a C4 diagram",
    diagramType: "c4",
    before: { title: "  T  ", accDescr: "   D   " },
    after: { title: "T", accDescr: "D" },
  },
  {
    name: "the form feeds at both ends of the description of a C4 diagram",
    diagramType: "c4",
    before: { accDescr: "\f D \f " },
    after: { accDescr: "D" },
  },
  {
    name: "the whitespace at the end of an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "2020 ", events: ["e   ", "f  "] }] },
    after: { tasks: [{ task: "2020 ", events: ["e   ", "f"] }] },
  },
  {
    name: "the space added at the end of a period and of an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "2004", events: ["a", "b"] }] },
    after: { tasks: [{ task: "2004 ", events: ["a ", "b"] }] },
  },
  {
    name: "the whitespace before the first colon of a task of a user journey",
    diagramType: "journey",
    before: { tasks: [{ task: "Make tea  ", score: 5 }] },
    after: { tasks: [{ task: "Make tea", score: 5 }] },
  },
  {
    name: "the whitespace before the colon of a task of a user journey set to another width",
    diagramType: "journey",
    before: { tasks: [{ task: "Make tea ", score: 5 }] },
    after: { tasks: [{ task: "Make tea    ", score: 5 }] },
  },
  {
    name: "a period of a timeline that keeps the whitespace at its end",
    diagramType: "timeline",
    before: { tasks: [{ task: "2002   ", events: ["a"] }] },
    after: { tasks: [{ task: "2002   ", events: ["a"] }] },
  },
  {
    name: "the whitespace at the end of the name of a task of a Gantt chart",
    before: { tasks: [{ task: "A task\t", id: "a1" }] },
    after: { tasks: [{ task: "A task     ", id: "a1" }] },
  },
  {
    name: "the whitespace at the end of a description of a state",
    diagramType: "stateDiagram",
    before: { states: [{ id: "A", description: [" x   "] }] },
    after: { states: [{ id: "A", description: [" x"] }] },
  },
  {
    name: "the spaces and tabs before a description of a state, made one space",
    diagramType: "stateDiagram",
    before: { states: [{ id: "A", description: [" \t x"] }] },
    after: { states: [{ id: "A", description: [" x"] }] },
  },
  {
    name: "a space added before a description of a state",
    diagramType: "stateDiagram",
    before: { states: [{ id: "A", description: ["x"] }] },
    after: { states: [{ id: "A", description: [" x"] }] },
  },
  {
    name: "the spaces added at the start of an event of a timeline, one after each directive",
    diagramType: "timeline",
    before: { tasks: [{ task: "b ", events: ["e", "f"] }] },
    after: { tasks: [{ task: "b ", events: ["  e", " f"] }] },
  },
  {
    name: "the spaces added at the start and the whitespace left out at the end of an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "b ", events: ["e   "] }] },
    after: { tasks: [{ task: "b ", events: [" e"] }] },
  },
  {
    name: "a space added after the directive that starts a description of an eventmodeling diagram",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr: D" },
    after: { accDescr: " accDescr:  D" },
  },
  {
    name: "spaces added after two directives that start a description of an eventmodeling diagram",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr: D" },
    after: { accDescr: " accDescr:   D" },
  },
  {
    name: "a space added after a directive in a description of an eventmodeling diagram written after a tab",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr:\tD" },
    after: { accDescr: " accDescr:\t D" },
  },
  {
    name: "a run before a description of an eventmodeling diagram printed as one space",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr:  D" },
    after: { accDescr: " accDescr: D" },
  },
  {
    name: "the whitespace at the end of a description of a state under a white-space-collapse that collapses",
    diagramType: "stateDiagram",
    source: "stateDiagram-v2\nstyle A white-space-collapse:collapse\n",
    before: { states: [{ id: "A", description: ["x  "] }] },
    after: { states: [{ id: "A", description: ["x"] }] },
  },
  {
    name: "the whitespace at the end of an accessibility description of a C4 diagram under a declared white-space",
    diagramType: "c4",
    source:
      "---\nconfig:\n  themeCSS: 'text { white-space: pre; }'\n---\nC4Context\n",
    before: { accDescr: "D  " },
    after: { accDescr: "D" },
  },
]

const kept: readonly DbPair[] = [
  {
    name: "the whitespace at the end of an axis format under a declared white-space",
    source:
      '---\nconfig:\n  themeCSS: "text { white-space: pre; }"\n---\ngantt\n',
    before: { axisFormat: "%Y  " },
    after: { axisFormat: "%Y" },
  },
  {
    name: "the whitespace at the end of a description of a state under a style that names white-space",
    diagramType: "stateDiagram",
    source: "stateDiagram-v2\nstyle A White-Space:pre\n",
    before: { states: [{ id: "A", description: ["x  "] }] },
    after: { states: [{ id: "A", description: ["x"] }] },
  },
  {
    name: "the whitespace at the end of a title under a declared white-space",
    source:
      "---\nconfig:\n  themeCSS: 'text { white-space: pre; }'\n---\ngantt\n",
    before: { title: "X  " },
    after: { title: "X" },
  },
  {
    name: "the whitespace at the end of the name of a task of a user journey under a declared white-space",
    diagramType: "journey",
    source:
      "---\nconfig:\n  themeCSS: 'text { white-space: pre; }'\n---\njourney\n",
    before: { tasks: [{ task: "A  " }] },
    after: { tasks: [{ task: "A" }] },
  },
  {
    name: "a changed title",
    before: { title: "  X" },
    after: { title: "Y" },
  },
  {
    name: "whitespace inside a title",
    before: { title: "X  Y" },
    after: { title: "X Y" },
  },
  {
    name: "the whitespace before a tick interval, which changes the ticks",
    before: { tickInterval: "  1week" },
    after: { tickInterval: "1week" },
  },
  {
    name: "the whitespace at the end of a tick interval, which changes the ticks",
    before: { tickInterval: "1week  " },
    after: { tickInterval: "1week" },
  },
  {
    name: "the whitespace at the end of a today marker, which is another marker",
    before: { todayMarker: "off  " },
    after: { todayMarker: "off" },
  },
  {
    name: "the whitespace of a blank today marker, which is printed as written",
    before: { todayMarker: "  " },
    after: { todayMarker: " " },
  },
  {
    name: "the whitespace at the end of a date format of D, which is another format",
    before: { dateFormat: "D " },
    after: { dateFormat: "D" },
  },
  {
    name: "the whitespace before a text that is no keyword text",
    before: { tasks: [{ task: "  t" }] },
    after: { tasks: [{ task: "t" }] },
  },
  {
    name: "the whitespace before a section, which tells two sections apart",
    before: {
      sections: ["S", " S"],
      tasks: [{ section: " S", task: "t" }],
    },
    after: {
      sections: ["S", "S"],
      tasks: [{ section: "S", task: "t" }],
    },
  },
  {
    name: "the whitespace at the end of a section, which tells two sections apart",
    before: { sections: ["S", "S "] },
    after: { sections: ["S", "S"] },
  },
  {
    name: "a list of sections of another length",
    before: { sections: ["  S"] },
    after: { sections: ["S", "T"] },
  },
  {
    name: "the whitespace at the start of an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "a", events: ["  e"] }] },
    after: { tasks: [{ task: "a", events: ["e"] }] },
  },
  {
    name: "the padding of a period of a timeline narrowed, which aligns colons",
    diagramType: "timeline",
    before: { tasks: [{ task: "2002   ", events: ["a"] }] },
    after: { tasks: [{ task: "2002 ", events: ["a"] }] },
  },
  {
    name: "more than one space added at the end of a period of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "2004", events: ["a"] }] },
    after: { tasks: [{ task: "2004  ", events: ["a"] }] },
  },
  {
    name: "a space added to a period of a timeline that ends with a space",
    diagramType: "timeline",
    before: { tasks: [{ task: "2004 ", events: ["a"] }] },
    after: { tasks: [{ task: "2004  ", events: ["a"] }] },
  },
  {
    name: "the whitespace at the start of a task of a user journey",
    diagramType: "journey",
    before: { tasks: [{ task: "  Make tea ", score: 5 }] },
    after: { tasks: [{ task: "Make tea", score: 5 }] },
  },
  {
    name: "the whitespace at the start of a period of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "  2004 ", events: ["e"] }] },
    after: { tasks: [{ task: "2004 ", events: ["e"] }] },
  },
  {
    name: "all the whitespace at the start of a description of a state",
    diagramType: "stateDiagram",
    before: { states: [{ id: "A", description: [" x"] }] },
    after: { states: [{ id: "A", description: ["x"] }] },
  },
  {
    name: "the whitespace at the end of an event of a diagram that has none to trim",
    diagramType: "gantt",
    before: { tasks: [{ task: "a", events: ["e  "] }] },
    after: { tasks: [{ task: "a", events: ["e"] }] },
  },
  {
    name: "a changed name of a task of a Gantt chart",
    before: { tasks: [{ task: "A task  ", id: "a1" }] },
    after: { tasks: [{ task: "B task  ", id: "a1" }] },
  },
  {
    name: "whitespace added at the start of the name of a task of a Gantt chart",
    before: { tasks: [{ task: "A task", id: "a1" }] },
    after: { tasks: [{ task: " A task", id: "a1" }] },
  },
  {
    name: "whitespace changed inside the name of a task of a Gantt chart",
    before: { tasks: [{ task: "A  task ", id: "a1" }] },
    after: { tasks: [{ task: "A task ", id: "a1" }] },
  },
  {
    name: "a space added at the start of an event of a timeline that starts with a space",
    diagramType: "timeline",
    before: { tasks: [{ task: "a", events: [" e"] }] },
    after: { tasks: [{ task: "a", events: ["  e"] }] },
  },
  {
    name: "a tab added at the start of an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "a", events: ["e"] }] },
    after: { tasks: [{ task: "a", events: ["\te"] }] },
  },
  {
    name: "a letter added at the start of an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "a", events: ["e"] }] },
    after: { tasks: [{ task: "a", events: [" xe"] }] },
  },
  {
    name: "a space added inside an event of a timeline",
    diagramType: "timeline",
    before: { tasks: [{ task: "a", events: ["e f"] }] },
    after: { tasks: [{ task: "a", events: [" e  f"] }] },
  },
  {
    name: "a space added to a description of an eventmodeling diagram written touching its colon",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr:D" },
    after: { accDescr: " accDescr: D" },
  },
  {
    name: "a tab added before a description of an eventmodeling diagram",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr: D" },
    after: { accDescr: " accDescr: \tD" },
  },
  {
    name: "a space added inside a description of an eventmodeling diagram",
    diagramType: "eventmodeling",
    before: { accDescr: " accDescr: D e" },
    after: { accDescr: " accDescr: D  e" },
  },
  {
    name: "a description of a C4 diagram of a form feed taken away",
    diagramType: "c4",
    before: { accDescr: "\f" },
    after: { accDescr: "" },
  },
  {
    name: "a description of a C4 diagram of form feeds and spaces taken away",
    diagramType: "c4",
    before: { accDescr: " \f \f" },
    after: { accDescr: "" },
  },
  {
    name: "the whitespace at the end of a title under a white-space written with an escape of CSS",
    before: { title: "X  " },
    after: { title: "X" },
    source: "themeCSS: 'text { wh\\69te-space: pre; }'",
  },
  {
    name: "the whitespace at the end of a title under a white-space written with an escape of JSON",
    before: { title: "X  " },
    after: { title: "X" },
    source: '%%{init: {"themeCSS": "text { white\\u002dspace: pre }"}}%%',
  },
]

describe("the whitespace of a keyword text that the formatter takes away", () => {
  it.each(restored)(
    "restores $name",
    ({ before, after, diagramType = "gantt", source = "" }) => {
      expect(
        keywordTextDbForFormattingComparison(
          before,
          after,
          diagramType,
          source,
        ),
      ).toEqual(before)
    },
  )

  it.each(kept)(
    "keeps $name as a difference",
    ({ before, after, diagramType = "gantt", source = "" }) => {
      expect(
        keywordTextDbForFormattingComparison(
          before,
          after,
          diagramType,
          source,
        ),
      ).toEqual(after)
    },
  )

  it("passes a Db that is missing through", () => {
    expect(
      keywordTextDbForFormattingComparison(null, null, "gantt", ""),
    ).toBeNull()
  })
})
