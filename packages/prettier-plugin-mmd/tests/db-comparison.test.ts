/**
 * Checks `comparedDbForFormatting`, which names the kinds of exception that
 * restore the Db of a formatted text: the kinds of the fixtures that need them
 * as `tests/read-fixtures-with-mermaid.ts` lists them, none for a text whose
 * Db does not change, and none for a difference that no kind explains. Checks
 * `compareReadings`, which sorts how mermaid.js read the two texts of a pair
 * into the groups that the script lists, with the outcomes of mermaid.js
 * replaced by the Db that the tree of each text denotes.
 */
import { describe, expect, it, vi } from "vitest"
import type { MermaidOutcome } from "@mmd-toolkit/tests/mermaid"
import type * as ParserModule from "@mmd-toolkit/parser"
import { parse } from "@mmd-toolkit/parser"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"
import {
  comparedDbForFormatting,
  compareReadings,
  dbForFormattingComparison,
} from "./db-comparison.ts"
import { loadFormatFixtures } from "./fixtures.ts"

// Only `parse` is replaced, by a function that calls the parser's own until a
// test makes it throw once.
vi.mock("@mmd-toolkit/parser", async (importOriginal) => {
  const actual = await importOriginal<typeof ParserModule>()
  return { ...actual, parse: vi.fn(actual.parse) }
})

const fixtures = new Map(
  (await loadFormatFixtures()).map((fixture) => [fixture.id, fixture]),
)

/** The kinds named for the input and the output of a fixture. */
function kindsOfFixture(id: string): readonly string[] {
  const fixture = fixtures.get(id)
  if (fixture?.output == null) throw new Error(`no fixture ${id}`)
  return kindsOf(fixture.input, fixture.output)
}

/** The kinds named for a written text and a printed text. */
function kindsOf(written: string, printed: string): readonly string[] {
  const embedded = defaultEmbedded()
  const [before, after] = [
    dbOfText(written, embedded),
    dbOfText(printed, embedded),
  ]
  const compared = comparedDbForFormatting(before, after, written, printed)
  expect(compared.db).toEqual(
    dbForFormattingComparison(before, after, written, printed),
  )
  return compared.kinds
}

describe("the kinds of exception that restore a Db", () => {
  it.each([
    [
      "eventmodeling/data-blocks/body-common-margin",
      ["eventmodeling.md#data-blocks"],
    ],
    ["state/notes/prose-zero-width", ["state.md#notes"]],
    [
      "flowchart/direction/statement-td-printed-tb",
      ["compatibility.md#the-direction-of-a-header-or-a-direction-statement"],
    ],
  ])("%s", (id, kinds) => {
    expect(kindsOfFixture(id)).toEqual(kinds)
  })

  it("names the kinds in the order in which they are applied", () => {
    expect(
      kindsOfFixture(
        "gantt/titles-and-sections/title-directives-gap-runs-collapsed",
      ),
    ).toEqual([
      "compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same",
      "compatibility.md#texts-after-a-keyword-that-are-drawn-the-same",
    ])
  })

  it("restores a section name before a comment that holds a directive", () => {
    expect(
      kindsOf(
        "gantt\nsection S\u2028%% c %%{x}%%",
        "gantt\n  section S\n  %% c %%{x}%%\n",
      ),
    ).toEqual(["compatibility.md#a-comment-line-after-u2028-or-u2029"])
  })

  it("restores a date format of one space before a last comment line", () => {
    expect(
      kindsOf(
        "gantt\ndateFormat  \u2028%% c\n",
        "gantt\n  dateFormat  \n  %% c\n",
      ),
    ).toEqual(["compatibility.md#a-comment-line-after-u2028-or-u2029"])
  })

  it("names none for a date format `D` that loses its line separator", () => {
    const [written, printed] = [
      "gantt\ndateFormat D\u2028\n%% c\n",
      "gantt\n  dateFormat D\n  %% c\n",
    ]
    const embedded = defaultEmbedded()
    const before = dbOfText(written, embedded)
    const after = dbOfText(printed, embedded)
    const compared = comparedDbForFormatting(before, after, written, printed)
    expect(compared.kinds).toEqual([])
    expect(compared.db).not.toEqual(before)
  })

  it("names none for a text whose Db does not change", () => {
    expect(
      kindsOf("flowchart LR\n  A --> B\n", "flowchart LR\n  A --> B\n"),
    ).toEqual([])
  })

  it("names none for a difference that no kind explains", () => {
    const [written, printed] = [
      "flowchart LR\n  A --> B\n",
      "flowchart LR\n  A --> C\n",
    ]
    const embedded = defaultEmbedded()
    const [before, after] = [
      dbOfText(written, embedded),
      dbOfText(printed, embedded),
    ]
    const compared = comparedDbForFormatting(before, after, written, printed)
    expect(compared.kinds).toEqual([])
    expect(compared.db).toEqual(after)
    expect(compared.db).not.toEqual(before)
  })
})

/** What mermaid.js would answer for a text that it accepts, with the Db of its tree. */
function accepted(text: string, diagramType: string): MermaidOutcome {
  return { accepted: true, diagramType, db: dbOfText(text, defaultEmbedded()) }
}

const rejected: MermaidOutcome = {
  accepted: false,
  error: { name: "Error", message: "rejected" },
}
const chart = "flowchart LR\n  A --> B\n"
const otherChart = "flowchart LR\n  A --> C\n"

describe("the members of a formatted subgraph or flow", () => {
  /** The Db of `printed` as compared with that of `written`, and the latter. */
  function compare(written: string, printed: string) {
    const embedded = defaultEmbedded()
    const before = dbOfText(written, embedded)
    const after = dbOfText(printed, embedded)
    return {
      before,
      compared: dbForFormattingComparison(before, after, written, printed),
    }
  }

  it.each([
    [
      "a description is left out that only a name beside it resembles",
      'agentflow-beta TB\nflow S\nconnector "a   b"[C]\nend\nflow T\naccDescr: a  b\nend\n',
      'agentflow-beta TB\n  flow S\n    connector "a   b"["C"]\n  end\n  flow T\n  end\n',
    ],
    [
      "a description is left out that a flow in global holds",
      "agentflow-beta TB\nflow F\naccDescr: a   b\nend\nglobal\nflow G\naccDescr: a b\nend\nend\n",
      "agentflow-beta TB\n  flow F\n  end\n  global\n    flow G\n      accDescr: a b\n    end\n  end\n",
    ],
    [
      "the spaces inside a line of a block change",
      "flowchart LR\nsubgraph s\naccDescr {a   b\nc}\nend\n",
      "flowchart LR\n  subgraph s\n    accDescr {a b\n      c}\n  end\n",
    ],
    [
      "a member that comes from no description changes",
      "flowchart LR\nsubgraph s\naccTitle: x\naccDescr: d\nend\naccTitle: z\n",
      "flowchart LR\n  subgraph s\n    accTitle: y\n    accDescr: d\n  end\n  accTitle: z\n",
    ],
  ])("are no exception where %s", (_, written, printed) => {
    const { before, compared } = compare(written, printed)
    expect(compared).not.toEqual(before)
  })

  it.each([
    [
      "global holds another global before its description",
      "agentflow-beta TB\nflow F\naccDescr: a   b\nX\nend\nglobal\nglobal\nend\naccDescr: a b\nend\n",
      "agentflow-beta TB\n  flow F\n    accDescr: a b\n    X\n  end\n  global\n    global\n    end\n    accDescr: a b\n  end\n",
    ],
    [
      "carriage returns end the lines",
      "flowchart LR\rsubgraph s\raccDescr {\ra\rb\r}\rend\r",
      "flowchart LR\r  subgraph s\r    accDescr {\r      a\r      b\r    }\r  end\r",
    ],
    [
      "the description of global holds an entity",
      "agentflow-beta TB\nflow F\naccDescr: #35; a   b\nX\nend\nglobal\naccDescr: #35; a b\nend\n",
      "agentflow-beta TB\n  flow F\n    accDescr: #35; a b\n    X\n  end\n  global\n    accDescr: #35; a b\n  end\n",
    ],
    [
      "a flow is declared again after one that holds the text",
      "agentflow-beta TB\nflow F\nX\nend\nflow G\naccDescr: a b\nY\nend\nflow F\naccDescr: a   b\nend\n",
      "agentflow-beta TB\n  flow F\n    X\n  end\n  flow G\n    accDescr: a b\n    Y\n  end\n  flow F\n    accDescr: a b\n  end\n",
    ],
  ])("are an exception where %s", (_, written, printed) => {
    const { before, compared } = compare(written, printed)
    expect(compared).toEqual(before)
  })
})

describe("how mermaid.js read the two texts of a pair", () => {
  it("reads both alike when both are rejected", () => {
    expect(compareReadings(rejected, rejected, chart, chart)).toBeNull()
  })

  it("reads both alike when both are accepted with the same Db", () => {
    const outcome = accepted(chart, "flowchart-v2")
    expect(compareReadings(outcome, outcome, chart, chart)).toBeNull()
  })

  it("names the text that is accepted alone", () => {
    const outcome = accepted(chart, "flowchart-v2")
    expect(compareReadings(rejected, outcome, chart, chart)).toEqual({
      kind: "only the output is accepted",
    })
    expect(compareReadings(outcome, rejected, chart, chart)).toEqual({
      kind: "only the input is accepted",
    })
  })

  it("names a diagram type that differs", () => {
    expect(
      compareReadings(
        accepted(chart, "flowchart-v2"),
        accepted(chart, "flowchart"),
        chart,
        chart,
      ),
    ).toEqual({ kind: "another diagram type" })
  })

  it("names a text that has no Db summary, on either side or on both", () => {
    const withoutDb: MermaidOutcome = {
      accepted: true,
      diagramType: "flowchart-v2",
      db: null,
    }
    const withDb = accepted(chart, "flowchart-v2")
    expect(compareReadings(withoutDb, withDb, chart, chart)).toEqual({
      kind: "no Db summary",
    })
    expect(compareReadings(withDb, withoutDb, chart, chart)).toEqual({
      kind: "no Db summary",
    })
    expect(compareReadings(withoutDb, withoutDb, chart, chart)).toEqual({
      kind: "no Db summary",
    })
  })

  it("names the text that is accepted alone, whether or not it has a Db summary", () => {
    const withoutDb: MermaidOutcome = {
      accepted: true,
      diagramType: "flowchart-v2",
      db: null,
    }
    expect(compareReadings(rejected, withoutDb, chart, chart)).toEqual({
      kind: "only the output is accepted",
    })
    expect(compareReadings(withoutDb, rejected, chart, chart)).toEqual({
      kind: "only the input is accepted",
    })
  })

  it("names a diagram type that differs before a missing Db summary", () => {
    const withoutDb: MermaidOutcome = {
      accepted: true,
      diagramType: "flowchart",
      db: null,
    }
    expect(
      compareReadings(withoutDb, accepted(chart, "flowchart-v2"), chart, chart),
    ).toEqual({ kind: "another diagram type" })
    expect(compareReadings(withoutDb, withoutDb, chart, chart)).toEqual({
      kind: "no Db summary",
    })
  })

  it("explains a Db that a kind of exception makes the same", () => {
    const fixture = fixtures.get("state/notes/prose-zero-width")
    if (fixture?.output == null) throw new Error("no fixture")
    expect(
      compareReadings(
        accepted(fixture.input, "stateDiagram"),
        accepted(fixture.output, "stateDiagram"),
        fixture.input,
        fixture.output,
      ),
    ).toEqual({ kind: "explained", kinds: ["state.md#notes"] })
  })

  it("does not explain a Db that no kind makes the same", () => {
    expect(
      compareReadings(
        accepted(chart, "flowchart-v2"),
        accepted(otherChart, "flowchart-v2"),
        chart,
        otherChart,
      ),
    ).toEqual({ kind: "not explained by a kind of exception" })
  })

  it("reports a comparison that throws something that is no Error", () => {
    const written = accepted(chart, "flowchart-v2")
    const printed = accepted(otherChart, "flowchart-v2")
    const thrown: unknown = "not an Error"
    vi.mocked(parse).mockImplementationOnce(() => {
      throw thrown
    })
    expect(compareReadings(written, printed, chart, otherChart)).toEqual({
      kind: "the comparison failed",
      message: "not an Error",
    })
  })

  it("reports a comparison that fails", () => {
    expect(
      compareReadings(
        accepted(chart, "flowchart-v2"),
        accepted(otherChart, "flowchart-v2"),
        "",
        otherChart,
      ),
    ).toEqual({
      kind: "the comparison failed",
      message: "No diagram type detected",
    })
  })
})
