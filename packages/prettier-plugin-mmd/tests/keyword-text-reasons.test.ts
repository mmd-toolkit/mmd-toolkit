/**
 * The facts that give the reasons for the forms of a title and of an
 * `accTitle:` or `accDescr:` line beside a comment, a directive, or a
 * whitespace character that is no space or tab
 * (docs/compatibility.md, Texts after a keyword that are drawn the same): the
 * Db of the other form, restored by the differences that the formatter is
 * permitted to make, is the same as the Db of the written text or is not. The
 * characters are written as escapes, and no file holds them.
 */
import { describe, expect, it } from "vitest"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"
import { withoutBlanks } from "./db-values.ts"
import { withoutRuns } from "./text-run-margins.ts"

/** The text of a diagram type with `{line}` where the line under test goes. */
const templates = {
  pie: 'pie\n{line}\n"a": 1\n',
  radar: "radar-beta\n{line}\naxis a, b\ncurve c{1, 2}\n",
  treeview: "treeView-beta\n{line}\nroot\n",
  quadrant:
    "quadrantChart\n{line}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
  gantt: "gantt\n{line}\nsection S\nA : a1, 2024-01-01, 1d\n",
  journey: "journey\n{line}\nsection S\nA: 5: Me\n",
  timeline: "timeline\n{line}\n2004 : a\n",
  sequence: "sequenceDiagram\n{line}\nA->>B: x\n",
  venn: "venn-beta\n{line}\nset A\n",
  c4: 'C4Context\n{line}\nPerson(a,"A")\n',
} as const

type TemplateName = keyof typeof templates

/** The text of the diagram type with the line under test put in its place. */
function textOf(name: TemplateName, line: string): string {
  return templates[name].replace("{line}", line)
}

/**
 * Whether the Db of the other text, restored by the permitted differences, is
 * the Db of the written text.
 */
function sameDb(written: string, other: string): boolean {
  const dbWritten = dbOfText(written, defaultEmbedded())
  const dbOther = dbOfText(other, defaultEmbedded())
  expect(dbWritten).not.toBeNull()
  expect(dbOther).not.toBeNull()
  const restored = dbForFormattingComparison(dbWritten, dbOther, written, other)
  return JSON.stringify(restored) === JSON.stringify(dbWritten)
}

/**
 * Whether the Db of the other text differs from the Db of the written text only
 * in the runs of spaces and tabs inside a title or an accDescr: line, and in the
 * spaces and tabs at their ends, the two exceptions that the check of the
 * formatter allows for a text that mermaid.js draws without them. The text
 * that directives split holds a run of single spaces, so the Db of the form
 * that rule 1 gives holds a run where the written one holds a longer one.
 */
function differsOnlyInRuns(written: string, other: string): boolean {
  const dbWritten = dbOfText(written, defaultEmbedded()) as unknown as Record<
    string,
    unknown
  >
  const dbOther = dbOfText(other, defaultEmbedded()) as unknown as Record<
    string,
    unknown
  >
  for (const key of Object.keys(dbWritten)) {
    const a = dbWritten[key]
    const b = dbOther[key]
    if ((key === "title" || key === "accDescr") && typeof a === "string") {
      if (
        typeof b !== "string" ||
        withoutRuns(withoutBlanks(a)) !== withoutRuns(withoutBlanks(b))
      )
        return false
    } else if (JSON.stringify(a) !== JSON.stringify(b)) return false
  }
  return true
}

const typesThatReadTheCommentAsTitleText: readonly TemplateName[] = [
  "quadrant",
  "gantt",
  "journey",
  "timeline",
  "sequence",
  "venn",
  "c4",
]

describe("a form feed before a comment after the text of a title", () => {
  it("a radar chart has the same Db with a form feed and with one space before a comment after the text of a title", () => {
    expect(
      sameDb(
        textOf("radar", "title T\u000c%% c"),
        textOf("radar", "title T %% c"),
      ),
    ).toBe(true)
  })

  it("the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, a Venn diagram, and a C4 diagram changes with one space in place of a form feed before a comment after the text of a title", () => {
    for (const name of typesThatReadTheCommentAsTitleText) {
      expect(
        sameDb(textOf(name, "title T\u000c%% c"), textOf(name, "title T %% c")),
      ).toBe(false)
    }
  })
})

describe("a whitespace character that is no space or tab before the directive of a title of a directive and a comment only", () => {
  it("a radar chart and a quadrant chart have the same Db without a form feed or a no-break space before a directive and a comment that make the whole title", () => {
    for (const character of ["\u000c", "\u00a0"]) {
      for (const name of ["radar", "quadrant"] as const) {
        expect(
          sameDb(
            textOf(name, `title ${character}%%{x}%%%% c`),
            textOf(name, "title %%{x}%%%% c"),
          ),
        ).toBe(true)
      }
    }
  })

  it("the Db of a Gantt chart, a sequence diagram, a Venn diagram, and a C4 diagram changes without a form feed or a no-break space before a directive and a comment that make the whole title", () => {
    for (const character of ["\u000c", "\u00a0"]) {
      for (const name of ["gantt", "sequence", "venn", "c4"] as const) {
        expect(
          sameDb(
            textOf(name, `title ${character}%%{x}%%%% c`),
            textOf(name, "title %%{x}%%%% c"),
          ),
        ).toBe(false)
      }
    }
  })
})

describe("a title that a U+2028 and a comment region continue on the next line", () => {
  it("the Db of a diagram changes when the directive and the comment after the U+2028 of a title go to a line of their own, before a statement", () => {
    for (const name of [
      "pie",
      "radar",
      "treeview",
      "quadrant",
      "gantt",
      "journey",
      "timeline",
      "sequence",
      "venn",
      "c4",
    ] as const) {
      const written = textOf(name, "title \u2028 %%{x}%%%% c")
      const moved = textOf(name, "title\n%%{x}%%%% c")
      expect(sameDb(written, moved)).toBe(false)
    }
  })

  it("a pie chart reads the statement after a title with a U+2028 and a comment region as the title", () => {
    const written = 'pie\ntitle \u2028 %%{x}%%%% c\n"a": 1\n'
    const db = dbOfText(written, defaultEmbedded()) as unknown as {
      title: string
      sections: readonly unknown[]
    }
    expect(db.title).toBe('"a": 1')
    expect(db.sections).toEqual([])
  })

  it("the Db of a Gantt chart, a user journey, a timeline, a sequence diagram, a Venn diagram, and a C4 diagram changes when the lines after a title with a U+2028 and a comment region are indented", () => {
    for (const name of [
      "gantt",
      "journey",
      "timeline",
      "sequence",
      "venn",
      "c4",
    ] as const) {
      const written = textOf(name, "title \u2028 %%{x}%%%% c")
      const indented = written
        .split("\n")
        .map((line, index) => (index >= 2 && line !== "" ? `  ${line}` : line))
        .join("\n")
      expect(sameDb(written, indented)).toBe(false)
    }
  })
})

describe("the forms that rule 1 gives for two directives and a comment, and for a comment with whitespace after it, after the text of a title", () => {
  it("the Db of a radar chart is the same with the form of rule 1 for two directives and a comment, and for a comment with whitespace after it", () => {
    expect(
      sameDb(
        textOf("radar", "title T  %%{x}%%  %%{y}%%  %% c"),
        textOf("radar", "title T %%{x}%% %%{y}%% %% c"),
      ),
    ).toBe(true)
    expect(
      sameDb(
        textOf("radar", "title T  %%{x}%%  %% c  "),
        textOf("radar", "title T %%{x}%% %% c"),
      ),
    ).toBe(true)
  })

  it("the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, a Venn diagram, and a C4 diagram differs from the written title only in runs with the form of rule 1 for two directives and a comment, and for a comment with whitespace after it", () => {
    for (const name of [
      "quadrant",
      "gantt",
      "journey",
      "timeline",
      "sequence",
      "venn",
      "c4",
    ] as const) {
      expect(
        differsOnlyInRuns(
          textOf(name, "title T  %%{x}%%  %%{y}%%  %% c"),
          textOf(name, "title T %%{x}%% %%{y}%% %% c"),
        ),
      ).toBe(true)
      expect(
        differsOnlyInRuns(
          textOf(name, "title T  %%{x}%%  %% c  "),
          textOf(name, "title T %%{x}%% %% c"),
        ),
      ).toBe(true)
    }
  })
})

describe("the forms of an accessibility line after the text with two directives and a comment, or with U+3000 before a comment", () => {
  it("a radar chart has the same Db for an accTitle: line and an accDescr: line with the form of rule 1 for two directives and a comment and with one space in place of U+3000", () => {
    for (const keyword of ["accTitle:", "accDescr:"]) {
      expect(
        sameDb(
          textOf("radar", `${keyword} T  %%{x}%%  %%{y}%%  %% c`),
          textOf("radar", `${keyword} T %%{x}%% %%{y}%% %% c`),
        ),
      ).toBe(true)
      expect(
        sameDb(
          textOf("radar", `${keyword} T\u3000%% c`),
          textOf("radar", `${keyword} T %% c`),
        ),
      ).toBe(true)
    }
  })

  it("the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, and a C4 diagram differs from the written accDescr: line only in runs with the form of rule 1 for two directives and a comment", () => {
    for (const name of [
      "quadrant",
      "gantt",
      "journey",
      "timeline",
      "sequence",
      "c4",
    ] as const) {
      expect(
        differsOnlyInRuns(
          textOf(name, "accDescr: T  %%{x}%%  %%{y}%%  %% c"),
          textOf(name, "accDescr: T %%{x}%% %%{y}%% %% c"),
        ),
      ).toBe(true)
    }
  })

  it("the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, and a C4 diagram changes with one space in place of U+3000 before a comment after the text of an accTitle: line and of an accDescr: line", () => {
    for (const name of [
      "quadrant",
      "gantt",
      "journey",
      "timeline",
      "sequence",
      "c4",
    ] as const) {
      for (const keyword of ["accTitle:", "accDescr:"]) {
        expect(
          sameDb(
            textOf(name, `${keyword} T\u3000%% c`),
            textOf(name, `${keyword} T %% c`),
          ),
        ).toBe(false)
      }
    }
  })
})
