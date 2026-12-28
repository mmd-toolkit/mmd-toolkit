/**
 * Formats the diagrams of the sentences that keep a whitespace character or a
 * U+2028, U+2029, or U+FEFF as written because the versions that count draw
 * the text, or name it in the accessibility tree, differently without it (the
 * sentences that point to docs/compatibility.md, Records of drawings by the
 * versions that count): each example formats to the text with the character
 * where it stood, formatting again changes nothing, and the Db that the tree
 * denotes is the same. The characters are written as escapes, and no file holds
 * them.
 */
import { describe, expect, it } from "vitest"
import * as prettier from "prettier"
import plugin from "../src/index.ts"
import { dataBlockEmbeddedForFormattingComparison } from "./data-block-margins.ts"
import { dbForFormattingComparison } from "./db-comparison.ts"
import {
  dbOfText,
  defaultEmbedded,
  writtenEmbeddedTexts,
} from "./db-reading.ts"

/** Formats a text of a diagram. */
function format(text: string): Promise<string> {
  return prettier.format(text, { filepath: "diagram.mmd", plugins: [plugin] })
}

/**
 * Checks that formatting an example gives its formatted form, that formatting
 * again changes nothing, and that the Db that the tree denotes is the same for
 * both texts.
 */
async function expectKept(input: string, output: string): Promise<void> {
  expect(await format(input)).toBe(output)
  expect(await format(output)).toBe(output)
  expect(
    dataBlockEmbeddedForFormattingComparison(
      writtenEmbeddedTexts(input),
      writtenEmbeddedTexts(output),
    ),
  ).toEqual(writtenEmbeddedTexts(input))
  const dbBefore = dbOfText(input, defaultEmbedded())
  expect(
    dbForFormattingComparison(
      dbBefore,
      dbOfText(output, defaultEmbedded()),
      input,
      output,
    ),
  ).toEqual(dbBefore)
}

/** The title of an example, the text, and the text as the formatter prints it. */
const examples: readonly (readonly [string, string, string])[] = [
  [
    "agentflow: a U+2028 inside a quoted label of a node",
    'agentflow-beta TB\nA["first\u2028second"]\n',
    'agentflow-beta TB\n  A["first\u2028second"]\n',
  ],
  [
    "architecture: a U+2028 inside the label of a service",
    "architecture-beta\nservice a[ A\u2028B ]\n",
    "architecture-beta\n  service a[A\u2028B]\n",
  ],
  [
    "architecture: a U+2028 at the end of an accTitle line before a comment",
    "architecture-beta\naccTitle: A\u2028%% c\n   B\nservice a\n",
    "architecture-beta\n  accTitle: A\u2028%% c\n   B\n  service a\n",
  ],
  [
    "architecture: a U+2028 at the end of a title line before a comment",
    "architecture-beta\ntitle A\u2028%% c\n   B\nservice a\n",
    "architecture-beta\n  title A\u2028%% c\n   B\n  service a\n",
  ],
  [
    "architecture: a U+2029 at the end of a title line before a comment",
    "architecture-beta\ntitle A\u2029%% c\n   B\nservice a\n",
    "architecture-beta\n  title A\u2029%% c\n   B\n  service a\n",
  ],
  [
    "user journey: a form feed at the end of a title",
    "journey\ntitle Plan\f\nsection S\nT: 5: Me\n",
    "journey\n  title Plan\f\n  section S\n    T: 5: Me\n",
  ],
  [
    "timeline: a form feed at the end of a title",
    "timeline\ntitle Plan\f\n2020 : e\n",
    "timeline\n  title Plan\f\n  2020 : e\n",
  ],
  [
    "sequence: a form feed at the end of a title",
    "sequenceDiagram\ntitle Plan\f\nA->>B: x\n",
    "sequenceDiagram\n  title Plan\f\n  A ->> B: x\n",
  ],
  [
    "C4: a form feed at the end of a title",
    'C4Context\ntitle Plan\f\nPerson(a,"A")\n',
    'C4Context\n  title Plan\f\n  Person(a, "A")\n',
  ],
  [
    "cynefin: a U+2028 inside a quoted name",
    'cynefin-beta\n  complex\n    "A\u2028B"\n',
    'cynefin-beta\n  complex\n    "A\u2028B"\n',
  ],
  [
    "ER: a U+2028 inside the name of an entity",
    "erDiagram\nA\u2028B\n",
    "erDiagram\n  A\u2028B\n",
  ],
  [
    "eventmodeling: a U+2028 inside an accDescr line",
    "eventmodeling accDescr: A\u2028B\n",
    "eventmodeling accDescr: A\u2028B\n",
  ],
  [
    "mindmap: a U+2028 inside the text of a node",
    "mindmap\n  root\n    a\u2028b",
    "mindmap\n  root\n    a\u2028b\n",
  ],
  [
    "mindmap: a no-break space inside the text of a node",
    "mindmap\n  root\n    a\u00a0b",
    "mindmap\n  root\n    a\u00a0b\n",
  ],
  [
    "quadrant: a U+2028 inside the title",
    "quadrantChart\ntitle a\u2028b\n",
    "quadrantChart\n  title a\u2028b\n",
  ],
  [
    "eventmodeling: a no-break space at the end of an accTitle line",
    "eventmodeling accTitle: A\u00a0\n",
    "eventmodeling accTitle: A\u00a0\n",
  ],
  [
    "Gantt: a U+2028 at the end of the title",
    "gantt\ntitle Alpha\u2028  \nTask : a1, 2024-01-01, 1d\n",
    "gantt\n  title Alpha\u2028\n  Task : a1, 2024-01-01, 1d\n",
  ],
  [
    "Gantt: a U+2028 at the end of the axis format",
    "gantt\naxisFormat %Y-%m-%d\u2028\nTask : a1, 2024-01-01, 1d\n",
    "gantt\n  axisFormat %Y-%m-%d\u2028\n  Task : a1, 2024-01-01, 1d\n",
  ],
  [
    "gitGraph: a U+FEFF at the end of the id of a commit",
    'gitGraph\ncommit id:"A\ufeff"\n',
    'gitGraph\n  commit id: "A\ufeff"\n',
  ],
  [
    "user journey: a U+2028 at the end of the title after a space",
    "journey\ntitle T \u2028\nA: 5\n",
    "journey\n  title T \u2028\n  A: 5\n",
  ],
  [
    "user journey: a U+FEFF at the end of the name of a task",
    "journey\nA\ufeff: 5\n",
    "journey\n  A\ufeff: 5\n",
  ],
  [
    "kanban: a no-break space inside the value of a data block",
    "kanban\n S\n   A@{ticket: X\u00a0Y}\n",
    "kanban\n  S\n    A@{ ticket: X\u00a0Y }\n",
  ],
  [
    "kanban: a U+2028 inside the quoted value of a data block",
    'kanban\nS\n I@{label: "x\u2028y"}\n',
    'kanban\n  S\n    I@{label: "x\u2028y"}\n',
  ],
  [
    "kanban: a U+2028 inside the text of a card",
    "kanban\nS\n I[x\u2028y]\n",
    "kanban\n  S\n    I[x\u2028y]\n",
  ],
  [
    "pie: a U+2028 inside a quoted label",
    'pie\n"x\u2028y":2\n',
    'pie\n  "x\u2028y": 2\n',
  ],
  [
    "radar: a U+2028 inside a quoted label of an axis",
    'radar-beta\naxis North["N\u2028S"]\ncurve trial{4}\n',
    'radar-beta\n  axis North["N\u2028S"]\n  curve trial {4}\n',
  ],
  [
    "railroad: a U+2028 inside a string of a rule",
    'railroad-ebnf-beta\nr="c\u2028d";\n',
    'railroad-ebnf-beta\n  r = "c\u2028d";\n',
  ],
  [
    "sequence: a U+2028 at the end of the title before a # comment",
    "sequenceDiagram\ntitle T\u2028# c\nparticipant A\n",
    "sequenceDiagram\n  title T\u2028# c\n  participant A\n",
  ],
  [
    "use case: a U+2028 inside a string of a JSON table",
    'usecase-beta\njson A @{"x":"a\u2028b"}\n',
    'usecase-beta\n  json A @{"x":"a\u2028b"}\n',
  ],
  [
    "use case: a U+2028 inside a string of a JSON table at the end of the text",
    'usecase-beta\njson A @{"x":"a\u2028b"}',
    'usecase-beta\n  json A @{"x":"a\u2028b"}\n',
  ],
  [
    "use case: a U+2028 before the first key of a JSON table",
    'usecase-beta\njson A @{\u2028"x":1}\n',
    'usecase-beta\n  json A @{\u2028"x":1}\n',
  ],
  [
    "use case: a U+2029 before the first key of a JSON table",
    'usecase-beta\njson A @{\u2029"x":1}\n',
    'usecase-beta\n  json A @{\u2029"x":1}\n',
  ],
  [
    "use case: a U+2028 before the closing brace of a JSON table",
    'usecase-beta\njson A @{"x":1\u2028}\n',
    'usecase-beta\n  json A @{"x":1\u2028}\n',
  ],
  [
    "use case: a U+2028 inside a stereotype",
    "usecase-beta\nA <<first\u2028last>>\n",
    "usecase-beta\n  A <<first\u2028last>>\n",
  ],
  [
    "use case: a U+2028 inside the text of a note",
    "usecase-beta\nA\nnote for A first\u2028last\n",
    'usecase-beta\n  A\n  note for A "first\u2028last"\n',
  ],
  [
    "Venn: a U+2029 at the end of the title",
    "venn-beta\ntitle Alpha\u2029  \nset A:1\n",
    "venn-beta\n  title Alpha\u2029\n  set A : 1\n",
  ],
  [
    "Wardley: a U+2028 inside the title",
    "wardley-beta\ntitle T\u2028U;\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T\u2028U;\n  component A [0.5, 0.5]\n",
  ],
  [
    "Wardley: a U+2028 inside the text of a note",
    'wardley-beta\nnote "A\u2028B"[0.3,0.6]\n',
    'wardley-beta\n  note "A\u2028B" [0.3, 0.6]\n',
  ],
  [
    "timeline: a U+3000 before a colon in a column of colons",
    "timeline\na\u3000: x  : y\nbbbbbb  : z\n",
    "timeline\n  a\u3000: x  : y\n  bbbbbb  : z\n",
  ],
] as const

describe("a character that the versions that count draw stays as written", () => {
  it.each(examples)("%s", async (_title, input, output) => {
    await expectKept(input, output)
  })
})
