/**
 * The title and the `accTitle:`, `accDescr:`, and `accDescription` lines of the
 * diagram types that have them, with a directive, a comment, or a whitespace
 * character that is no space or tab at their ends: what each group of diagram
 * types prints, in the rows of the tables of docs/compatibility.md, Texts after
 * a keyword that are drawn the same. The characters are written as escapes, and
 * no file holds them: an editor offers to remove them each time it opens such a
 * file.
 */
import { describe, expect, it } from "vitest"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"
import { formatMermaid } from "./helpers.ts"

/** Formats the input, as the output states, again to the same, with the Db kept. */
async function expectKept(input: string, output: string): Promise<void> {
  expect(await formatMermaid(input)).toBe(output)
  expect(await formatMermaid(output)).toBe(output)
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

/**
 * The title of a diagram that mermaid.js reads with a Jison grammar loses the
 * spaces and tabs at its ends and keeps any other whitespace character
 * (docs/compatibility.md, Texts after a keyword that are drawn the same).
 */
const titleEndsExamples: readonly (readonly [string, string, string])[] = [
  [
    "a no-break space and U+3000 at both ends of the title of a gantt diagram",
    "gantt\ntitle \u00a0\u3000T\u3000\u00a0\n",
    "gantt\n  title \u00a0\u3000T\u3000\u00a0\n",
  ],
  [
    "a no-break space and U+3000 at both ends of the title of a user journey diagram",
    "journey\ntitle \u00a0\u3000T\u3000\u00a0\n",
    "journey\n  title \u00a0\u3000T\u3000\u00a0\n",
  ],
  [
    "a no-break space and U+3000 at both ends of the title of a timeline diagram",
    "timeline\ntitle \u00a0\u3000T\u3000\u00a0\n",
    "timeline\n  title \u00a0\u3000T\u3000\u00a0\n",
  ],
  [
    "a form feed at the end of the title of a timeline diagram",
    "timeline\ntitle T\u000c\n2020 : e\n",
    "timeline\n  title T\u000c\n  2020 : e\n",
  ],
  [
    "a no-break space, U+3000, and a form feed at the end of a title of 109 characters of a timeline diagram",
    "timeline\ntitle A title that is much longer than the figure of the diagram that it belongs to, so the figure grows to hold it\u00a0\u3000\u000c\n2004 : a\n",
    "timeline\n  title A title that is much longer than the figure of the diagram that it belongs to, so the figure grows to hold it\u00a0\u3000\u000c\n  2004 : a\n",
  ],
  [
    "a no-break space and U+3000 at both ends of the title of a sequence diagram",
    "sequenceDiagram\ntitle \u00a0\u3000T\u3000\u00a0\nA->>B: x\n",
    "sequenceDiagram\n  title \u00a0\u3000T\u3000\u00a0\n  A ->> B: x\n",
  ],
  [
    "a no-break space and U+3000 at both ends of the title of a Venn diagram",
    "venn-beta\ntitle \u00a0\u3000T\u3000\u00a0\nset A\n",
    "venn-beta\n  title \u00a0\u3000T\u3000\u00a0\n  set A\n",
  ],
  [
    "a no-break space and U+3000 at both ends of the title of a C4 diagram",
    'C4Context\ntitle \u00a0\u3000T\u3000\u00a0\nPerson(a,"A")\n',
    'C4Context\n  title \u00a0\u3000T\u3000\u00a0\n  Person(a, "A")\n',
  ],
]

describe("the title of a diagram with a whitespace character that is no space or tab at its ends", () => {
  it.each(titleEndsExamples)("keeps %s", async (_name, input, output) => {
    await expectKept(input, output)
  })
})

/**
 * The title of a diagram that mermaid.js reads with a Langium grammar loses
 * every whitespace character at its ends
 * (docs/compatibility.md, Texts after a keyword that are drawn the same).
 */
const titleEndsDroppedExamples: readonly (readonly [string, string, string])[] =
  [
    [
      "a no-break space and U+3000 at both ends of the title of a pie chart",
      'pie\ntitle \u00a0\u3000T\u3000\u00a0\n"a": 1\n',
      'pie\n  title T\n  "a": 1\n',
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a radar chart",
      "radar-beta\ntitle \u00a0\u3000T\u3000\u00a0\naxis a, b\ncurve c{1, 2}\n",
      "radar-beta\n  title T\n  axis a, b\n  curve c {1, 2}\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a packet diagram",
      'packet-beta\ntitle \u00a0\u3000T\u3000\u00a0\n0-7: "x"\n',
      'packet-beta\n  title T\n  0-7: "x"\n',
    ],
    [
      "a no-break space and U+3000 at both ends of the title of an architecture diagram",
      "architecture-beta\ntitle \u00a0\u3000T\u3000\u00a0\nservice a(server)[A]\n",
      "architecture-beta\n  title T\n  service a(server)[A]\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a gitGraph",
      "gitGraph\ntitle \u00a0\u3000T\u3000\u00a0\ncommit\n",
      "gitGraph\n  title T\n  commit\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a cynefin diagram",
      "cynefin-beta\ntitle \u00a0\u3000T\u3000\u00a0\n",
      "cynefin-beta\n  title T\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a treemap",
      'treemap-beta\ntitle \u00a0\u3000T\u3000\u00a0\n"A": 1\n',
      'treemap\ntitle T\n  "A": 1\n',
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a Wardley map",
      "wardley-beta\ntitle \u00a0\u3000T\u3000\u00a0\ncomponent A [0.5, 0.5]\n",
      "wardley-beta\n  title T\n  component A [0.5, 0.5]\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a treeView",
      "treeView-beta\ntitle \u00a0\u3000T\u3000\u00a0\nroot\n",
      "treeView-beta\n  title T\n  root\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of an info diagram",
      "info\ntitle \u00a0\u3000T\u3000\u00a0\n",
      "info\n  title T\n",
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a railroad diagram",
      'railroad-abnf-beta\ntitle \u00a0\u3000T\u3000\u00a0\nr="a";\n',
      'railroad-abnf-beta\n  title T\n  r = "a";\n',
    ],
    [
      "a no-break space and U+3000 at both ends of the title of a quadrant chart",
      "quadrantChart\ntitle \u00a0\u3000T\u3000\u00a0\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
      "quadrantChart\n  title T\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    ],
  ]

/**
 * The text of a statement that mermaid.js reads with a Jison grammar keeps a
 * no-break space at its end (docs/compatibility.md, Texts after a keyword that
 * are drawn the same).
 */
const textEndsExamples: readonly (readonly [string, string, string])[] = [
  [
    "a no-break space at the end of the date format of a gantt diagram",
    "gantt\ndateFormat YYYY-MM-DD\u00a0\nsection S\nTask :a1, 2024-01-01, 1d\n",
    "gantt\n  dateFormat YYYY-MM-DD\u00a0\n  section S\n    Task : a1, 2024-01-01, 1d\n",
  ],
  [
    "a no-break space at the end of the axis format of a gantt diagram",
    "gantt\naxisFormat %Y\u00a0\nsection S\nTask :a1, 2024-01-01, 1d\n",
    "gantt\n  axisFormat %Y\u00a0\n  section S\n    Task : a1, 2024-01-01, 1d\n",
  ],
  [
    "a no-break space at the end of the last event of a line of a timeline",
    "timeline\ntitle T\n2004 : a : b\u00a0\n",
    "timeline\n  title T\n  2004 : a : b\u00a0\n",
  ],
  [
    "U+3000 and a form feed at the end of the last event of a line of a timeline",
    "timeline\ntitle T\n2004 : a : b\u3000\u000c\n",
    "timeline\n  title T\n  2004 : a : b\u3000\u000c\n",
  ],
  [
    "a no-break space, U+3000, and a form feed at the end of an event of twenty W of a timeline",
    "timeline\n2020 : WWWWWWWWWWWWWWWWWWWW\u00a0\u3000\u000c\n",
    "timeline\n  2020 : WWWWWWWWWWWWWWWWWWWW\u00a0\u3000\u000c\n",
  ],
  [
    "a no-break space at the end of the accDescription of a C4 diagram",
    'C4Context\naccDescription D\u00a0\nPerson(a, "A")\n',
    'C4Context\n  accDescription D\u00a0\n  Person(a, "A")\n',
  ],
  [
    "a no-break space at the end of the second description of a state with an alias",
    'stateDiagram-v2\nstate "d" as A : x\u00a0\n',
    'stateDiagram-v2\n  state "d" as A : x\u00a0\n',
  ],
  [
    "a no-break space before the second description of a state with an alias",
    'stateDiagram-v2\nstate "d" as A :  \u00a0x  \n',
    'stateDiagram-v2\n  state "d" as A :  \u00a0x\n',
  ],
]

describe("the text of a statement with a no-break space at its end, read with a Jison grammar", () => {
  it.each(textEndsExamples)("keeps %s", async (_name, input, output) => {
    await expectKept(input, output)
  })
})

describe("the title of a diagram that is read with a Langium grammar and has a whitespace character that is no space or tab at its ends", () => {
  it.each(titleEndsDroppedExamples)(
    "drops %s",
    async (_name, input, output) => {
      await expectKept(input, output)
    },
  )
})

/**
 * The groups of diagram types that print a title with a directive or a comment
 * alike (docs/compatibility.md, Texts after a keyword that are drawn the same).
 */
type TitleGroup = "langium" | "quadrant" | "gantt" | "venn" | "c4"

/**
 * The title of each diagram type beside a directive or a comment, by the group
 * of types that print it alike: a representative of each group holds every
 * case, and every type holds three cases that tell the groups apart.
 */
interface TitleType {
  readonly name: string
  readonly group: TitleGroup
  /** The text of a diagram of the type, with `{title}` where its title goes. */
  readonly input: string
  /** What the printer makes of the text when the title is printed as written. */
  readonly output: string
}

const titleTypes: readonly TitleType[] = [
  {
    name: "a pie chart",
    group: "langium",
    input: 'pie\ntitle {title}\n"a": 1\n',
    output: 'pie\n  title {title}\n  "a": 1\n',
  },
  {
    name: "a radar chart",
    group: "langium",
    input: "radar-beta\ntitle {title}\naxis a, b\ncurve c{1, 2}\n",
    output: "radar-beta\n  title {title}\n  axis a, b\n  curve c {1, 2}\n",
  },
  {
    name: "a packet diagram",
    group: "langium",
    input: 'packet-beta\ntitle {title}\n0-7: "x"\n',
    output: 'packet-beta\n  title {title}\n  0-7: "x"\n',
  },
  {
    name: "an architecture diagram",
    group: "langium",
    input: "architecture-beta\ntitle {title}\nservice a(server)[A]\n",
    output: "architecture-beta\n  title {title}\n  service a(server)[A]\n",
  },
  {
    name: "a gitGraph",
    group: "langium",
    input: "gitGraph\ntitle {title}\ncommit\n",
    output: "gitGraph\n  title {title}\n  commit\n",
  },
  {
    name: "a cynefin diagram",
    group: "langium",
    input: "cynefin-beta\ntitle {title}\n",
    output: "cynefin-beta\n  title {title}\n",
  },
  {
    name: "a treemap",
    group: "langium",
    input: 'treemap-beta\ntitle {title}\n"A": 1\n',
    output: 'treemap\ntitle {title}\n  "A": 1\n',
  },
  {
    name: "a Wardley map",
    group: "langium",
    input: "wardley-beta\ntitle {title}\ncomponent A [0.5, 0.5]\n",
    output: "wardley-beta\n  title {title}\n  component A [0.5, 0.5]\n",
  },
  {
    name: "a treeView",
    group: "langium",
    input: "treeView-beta\ntitle {title}\nroot\n",
    output: "treeView-beta\n  title {title}\n  root\n",
  },
  {
    name: "an info diagram",
    group: "langium",
    input: "info\ntitle {title}\n",
    output: "info\n  title {title}\n",
  },
  {
    name: "a railroad diagram",
    group: "langium",
    input: 'railroad-abnf-beta\ntitle {title}\nr="a";\n',
    output: 'railroad-abnf-beta\n  title {title}\n  r = "a";\n',
  },
  {
    name: "a quadrant chart",
    group: "quadrant",
    input:
      "quadrantChart\ntitle {title}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    output:
      "quadrantChart\n  title {title}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  },
  {
    name: "a Gantt chart",
    group: "gantt",
    input: "gantt\ntitle {title}\n",
    output: "gantt\n  title {title}\n",
  },
  {
    name: "a user journey",
    group: "gantt",
    input: "journey\ntitle {title}\n",
    output: "journey\n  title {title}\n",
  },
  {
    name: "a timeline",
    group: "gantt",
    input: "timeline\ntitle {title}\n",
    output: "timeline\n  title {title}\n",
  },
  {
    name: "a sequence diagram",
    group: "gantt",
    input: "sequenceDiagram\ntitle {title}\nA->>B: x\n",
    output: "sequenceDiagram\n  title {title}\n  A ->> B: x\n",
  },
  {
    name: "a Venn diagram",
    group: "venn",
    input: "venn-beta\ntitle {title}\nset A\n",
    output: "venn-beta\n  title {title}\n  set A\n",
  },
  {
    name: "a C4 diagram",
    group: "c4",
    input: 'C4Context\ntitle {title}\nPerson(a,"A")\n',
    output: 'C4Context\n  title {title}\n  Person(a, "A")\n',
  },
]

/** A title written beside a directive or a comment, and what each group prints. */
interface TitleDirectiveCase {
  readonly name: string
  readonly written: string
  /** What each group prints; a group that is missing prints the written title. */
  readonly printed: Readonly<Partial<Record<TitleGroup, string>>>
  /** What a C4 accDescription prints, where it differs from a C4 title. */
  readonly printedDescription?: string
}

/** What a group prints for a case: the written title where it prints it so. */
function printedTitle(row: TitleDirectiveCase, group: TitleGroup): string {
  return row.printed[group] ?? row.written
}

const titleDirectiveCases: readonly TitleDirectiveCase[] = [
  {
    name: "runs and spaces around a directive that ends a title",
    written: "T  %%{x}%%  ",
    printed: {
      langium: "T %%{x}%%",
      quadrant: "T %%{x}%%",
      gantt: "T %%{x}%%",
      venn: "T %%{x}%%",
      c4: "T %%{x}%%",
    },
  },
  {
    name: "a comment and spaces after a directive that ends a title",
    written: "T  %%{x}%%  %% c  ",
    printed: {
      langium: "T %%{x}%% %% c",
      quadrant: "T %%{x}%% %% c",
      gantt: "T %%{x}%% %% c",
      venn: "T %%{x}%% %% c",
      c4: "T %%{x}%% %% c",
    },
    printedDescription: "T  %%{x}%%  %% c  ",
  },
  {
    name: "a no-break space after the last directive of a title",
    written: "T %%{x}%%\u00a0",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "U+3000 after the last directive of a title",
    written: "T %%{x}%%\u3000",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "U+2003 after the last directive of a title",
    written: "T %%{x}%%\u2003",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "a no-break space after a directive that starts a title and before another directive",
    written: "%%{x}%%\u00a0T %%{y}%%",
    printed: { langium: "%%{x}%% T %%{y}%%", quadrant: "%%{x}%% T %%{y}%%" },
  },
  {
    name: "a no-break space after a directive that starts a title and after the last directive",
    written: "%%{x}%%\u00a0T %%{y}%%\u00a0",
    printed: { langium: "%%{x}%% T %%{y}%%", quadrant: "%%{x}%% T %%{y}%%" },
  },
  {
    name: "a no-break space after a directive that starts a title and text after the last directive",
    written: "%%{x}%%\u00a0T %%{y}%% U",
    printed: {
      langium: "%%{x}%% T %%{y}%% U",
      quadrant: "%%{x}%% T %%{y}%% U",
    },
  },
  {
    name: "spaces after a directive that starts a title",
    written: "%%{x}%%  T  ",
    printed: {
      langium: "%%{x}%% T",
      quadrant: "%%{x}%% T",
      gantt: "%%{x}%% T",
      venn: "%%{x}%% T",
      c4: "%%{x}%% T",
    },
  },
  {
    name: "text after a directive and spaces at the end of a title",
    written: "T %%{x}%% U  ",
    printed: {
      langium: "T %%{x}%% U",
      quadrant: "T %%{x}%% U",
      gantt: "T %%{x}%% U",
      venn: "T %%{x}%% U",
      c4: "T %%{x}%% U",
    },
    printedDescription: "T %%{x}%% U  ",
  },
  {
    name: "a no-break space after a directive and spaces at the end of a title",
    written: "T %%{x}%%\u00a0U  ",
    printed: {
      langium: "T %%{x}%%\u00a0U",
      quadrant: "T %%{x}%%\u00a0U",
      gantt: "T %%{x}%%\u00a0U",
      venn: "T %%{x}%%\u00a0U",
      c4: "T %%{x}%%\u00a0U",
    },
    printedDescription: "T %%{x}%%\u00a0U  ",
  },
  {
    name: "text between two directives and spaces at the end of a title",
    written: "T %%{x}%%  U  %%{y}%%  ",
    printed: {
      langium: "T %%{x}%% U %%{y}%%",
      quadrant: "T %%{x}%% U %%{y}%%",
      gantt: "T %%{x}%% U %%{y}%%",
      venn: "T %%{x}%% U %%{y}%%",
      c4: "T %%{x}%% U %%{y}%%",
    },
    printedDescription: "T %%{x}%%  U  %%{y}%%  ",
  },
  {
    name: "a no-break space between the text and a directive that ends a title",
    written: "T\u00a0%%{x}%%",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "U+3000 between the text and a directive that ends a title",
    written: "T\u3000%%{x}%%",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "U+2003 between the text and a directive that ends a title",
    written: "T\u2003%%{x}%%",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "a tab before and after the last directive of a title",
    written: "T\t%%{x}%%\t",
    printed: {
      langium: "T %%{x}%%",
      quadrant: "T %%{x}%%",
      gantt: "T %%{x}%%",
      venn: "T %%{x}%%",
      c4: "T %%{x}%%",
    },
  },
  {
    name: "a no-break space before a comment after the text of a title",
    written: "T\u00a0%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "a comment and spaces at the end of a title after text that follows a directive",
    written: "T %%{x}%% U  %% c  ",
    printed: {
      langium: "T %%{x}%% U %% c",
      quadrant: "T %%{x}%% U  %% c",
      gantt: "T %%{x}%% U  %% c",
      venn: "T %%{x}%% U  %% c",
      c4: "T %%{x}%% U  %% c",
    },
    printedDescription: "T %%{x}%% U  %% c  ",
  },
  {
    name: "runs and spaces around a comment after the text of a title",
    written: "T  %% c  ",
    printed: {
      langium: "T %% c",
      quadrant: "T %% c",
      gantt: "T %% c",
      venn: "T %% c",
      c4: "T %% c",
    },
  },
  {
    name: "a comment and spaces after a directive that follows the text of a title",
    written: "T %%{x}%% %% c  ",
    printed: {
      langium: "T %%{x}%% %% c",
      quadrant: "T %%{x}%% %% c",
      gantt: "T %%{x}%% %% c",
      venn: "T %%{x}%% %% c",
      c4: "T %%{x}%% %% c",
    },
    printedDescription: "T %%{x}%% %% c  ",
  },
  {
    name: "a no-break space before a directive and a comment after the text of a title",
    written: "T\u00a0%%{x}%%%% c",
    printed: { langium: "T %%{x}%% %% c" },
  },
  {
    name: "a directive and spaces only as a title",
    written: "%%{x}%%  ",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "a directive and a tab only as a title",
    written: "%%{x}%%\t",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "two directives and spaces only as a title",
    written: "%%{x}%%  %%{y}%%  ",
    printed: {
      langium: "%%{x}%% %%{y}%%",
      quadrant: "%%{x}%% %%{y}%%",
      gantt: "%%{x}%% %%{y}%%",
      venn: "%%{x}%% %%{y}%%",
      c4: "%%{x}%% %%{y}%%",
    },
    printedDescription: "%%{x}%%  %%{y}%%  ",
  },
  {
    name: "two directives after the text of a title and spaces",
    written: "T  %%{x}%%  %%{y}%%  ",
    printed: {
      langium: "T %%{x}%% %%{y}%%",
      quadrant: "T %%{x}%% %%{y}%%",
      gantt: "T %%{x}%% %%{y}%%",
      venn: "T %%{x}%% %%{y}%%",
      c4: "T %%{x}%% %%{y}%%",
    },
  },
  {
    name: "two directives after the text of a title",
    written: "T  %%{x}%%  %%{y}%%",
    printed: {
      langium: "T %%{x}%% %%{y}%%",
      quadrant: "T %%{x}%% %%{y}%%",
      gantt: "T %%{x}%% %%{y}%%",
      venn: "T %%{x}%% %%{y}%%",
      c4: "T %%{x}%% %%{y}%%",
    },
  },
  {
    name: "two directives touching after the text of a title and spaces",
    written: "T%%{x}%%%%{y}%%  ",
    printed: {
      langium: "T %%{x}%%%%{y}%%",
      quadrant: "T %%{x}%%%%{y}%%",
      gantt: "T %%{x}%%%%{y}%%",
      venn: "T %%{x}%%%%{y}%%",
      c4: "T %%{x}%%%%{y}%%",
    },
  },
  {
    name: "U+2028 and spaces after the last directive of a title",
    written: "T %%{x}%%\u2028  ",
    printed: {
      langium: "T %%{x}%%\u2028",
      quadrant: "T %%{x}%%",
      gantt: "T %%{x}%%\u2028",
      venn: "T %%{x}%%\u2028",
      c4: "T %%{x}%%\u2028",
    },
  },
  {
    name: "U+2029 and spaces after the last directive of a title",
    written: "T %%{x}%%\u2029  ",
    printed: {
      langium: "T %%{x}%%\u2029",
      quadrant: "T %%{x}%%",
      gantt: "T %%{x}%%\u2029",
      venn: "T %%{x}%%\u2029",
      c4: "T %%{x}%%\u2029",
    },
  },
  {
    name: "U+2028 between the text and a directive that ends a title",
    written: "T\u2028%%{x}%%",
    printed: { langium: "T %%{x}%%", quadrant: "T %%{x}%%" },
  },
  {
    name: "a comment touching the text of a title",
    written: "T%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "a directive and a comment only as a title",
    written: "%%{x}%%  %% c  ",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "%%{x}%% %% c",
      venn: "%%{x}%% %% c",
      c4: "%%{x}%% %% c",
    },
  },
  {
    name: "two directives and a comment only as a title",
    written: "%%{x}%%  %%{y}%%  %% c  ",
    printed: {
      langium: "%%{x}%% %%{y}%% %% c",
      quadrant: "%%{x}%% %%{y}%% %% c",
      gantt: "%%{x}%% %%{y}%% %% c",
      venn: "%%{x}%% %%{y}%% %% c",
      c4: "%%{x}%% %%{y}%% %% c",
    },
  },
  {
    name: "a comment and then a directive after the text of a title",
    written: "T %% c %%{x}%%",
    printed: {},
  },
  {
    name: "a no-break space between a directive and a comment after the text of a title",
    written: "T %%{x}%%\u00a0%% c",
    printed: { langium: "T %%{x}%% %% c" },
  },
  {
    name: "two directives and a comment after the text of a title",
    written: "T  %%{x}%%  %%{y}%%  %% c",
    printed: {
      langium: "T %%{x}%% %%{y}%% %% c",
      quadrant: "T %%{x}%% %%{y}%% %% c",
      gantt: "T %%{x}%% %%{y}%% %% c",
      venn: "T %%{x}%% %%{y}%% %% c",
      c4: "T %%{x}%% %%{y}%% %% c",
    },
    printedDescription: "T  %%{x}%%  %%{y}%%  %% c",
  },
  {
    name: "a tab before a comment after the text of a title",
    written: "T\t%% c",
    printed: {
      langium: "T %% c",
      quadrant: "T %% c",
      gantt: "T %% c",
      venn: "T %% c",
      c4: "T %% c",
    },
  },
  {
    name: "a space before a directive that starts a title and text after it",
    written: " %%{x}%% T",
    printed: {
      langium: "%%{x}%% T",
      quadrant: "%%{x}%% T",
      gantt: "%%{x}%% T",
      venn: "%%{x}%% T",
      c4: "%%{x}%% T",
    },
  },
  {
    name: "a no-break space before the directive of a title of directives only",
    written: "\u00a0%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "a no-break space before the directive and spaces after it in a title of directives only",
    written: "\u00a0%%{x}%%  ",
    printed: {
      langium: "%%{x}%%",
      quadrant: "%%{x}%%",
      gantt: "\u00a0%%{x}%%",
      venn: "\u00a0%%{x}%%",
      c4: "\u00a0%%{x}%%",
    },
  },
  {
    name: "U+3000 before the directive of a title of directives only",
    written: "\u3000%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "U+2003 before the directive of a title of directives only",
    written: "\u2003%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "a comment only as a title, with spaces around it",
    written: "  %% c  ",
    printed: {
      langium: "%% c",
      quadrant: "%% c",
      gantt: "%% c",
      venn: "%% c",
      c4: "%% c",
    },
  },
  {
    name: "a no-break space before a comment only as a title",
    written: "\u00a0%% c",
    printed: { langium: "%% c", quadrant: "%% c" },
  },
  {
    name: "a space before a directive and a comment only as a title",
    written: " %%{x}%%%% c",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "%%{x}%% %% c",
      venn: "%%{x}%% %% c",
      c4: "%%{x}%% %% c",
    },
    printedDescription: "%%{x}%%%% c",
  },
  {
    name: "runs around a comment and then a directive after the text of a title",
    written: "T  %% c  %%{x}%%",
    printed: {
      langium: "T %% c  %%{x}%%",
      quadrant: "T %% c %%{x}%%",
      gantt: "T %% c %%{x}%%",
      venn: "T %% c %%{x}%%",
      c4: "T %% c %%{x}%%",
    },
  },
  {
    name: "U+3000 before a comment after the text of a title",
    written: "T\u3000%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "U+2003 before a comment after the text of a title",
    written: "T\u2003%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "a vertical tab before a comment after the text of a title",
    written: "T\u000b%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "a form feed before a comment after the text of a title",
    written: "T\u000c%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "U+FEFF before a comment after the text of a title",
    written: "T\ufeff%% c",
    printed: { langium: "T %% c" },
  },
  {
    name: "U+2028 at the end of a title",
    written: "T\u2028",
    printed: { langium: "T", quadrant: "T" },
  },
  {
    name: "spaces and U+2028 at the end of a title",
    written: "T  \u2028",
    printed: { langium: "T", quadrant: "T", c4: "T \u2028" },
  },
  {
    name: "U+2029 at the end of a title",
    written: "T\u2029",
    printed: { langium: "T", quadrant: "T" },
  },
  {
    name: "a no-break space between a directive and a comment only as a title",
    written: "%%{x}%%\u00a0%% c",
    printed: { langium: "%%{x}%% %% c", quadrant: "%%{x}%% %% c" },
  },
  {
    name: "U+3000 between a directive and a comment only as a title",
    written: "%%{x}%%\u3000%% c",
    printed: { langium: "%%{x}%% %% c", quadrant: "%%{x}%% %% c" },
  },
  {
    name: "U+2003 between a directive and a comment only as a title",
    written: "%%{x}%%\u2003%% c",
    printed: { langium: "%%{x}%% %% c", quadrant: "%%{x}%% %% c" },
  },
  {
    name: "a tab between a directive and a comment only as a title",
    written: "%%{x}%%\t%% c",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "%%{x}%% %% c",
      venn: "%%{x}%% %% c",
      c4: "%%{x}%% %% c",
    },
  },
  {
    name: "a tab between a directive and a comment only as a title, after a no-break space",
    written: "\u00a0%%{x}%%\t%% c",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "\u00a0%%{x}%% %% c",
      venn: "\u00a0%%{x}%% %% c",
      c4: "\u00a0%%{x}%% %% c",
    },
    printedDescription: "\u00a0%%{x}%%\t%% c",
  },
  {
    name: "U+2028 at the start of a title",
    written: "\u2028T",
    printed: { langium: "T", quadrant: "T" },
  },
  {
    name: "U+2029 at the start of a title",
    written: "\u2029T",
    printed: { langium: "T", quadrant: "T" },
  },
  {
    name: "U+2028 and then spaces at the end of a title",
    written: "T\u2028  ",
    printed: {
      langium: "T",
      quadrant: "T",
      gantt: "T\u2028",
      venn: "T\u2028",
      c4: "T\u2028",
    },
  },
  {
    name: "U+2028 before the directive of a title of directives only",
    written: "\u2028%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "U+2029 before the directive of a title of directives only",
    written: "\u2029%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "a vertical tab before the directive of a title of directives only",
    written: "\u000b%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "a form feed before the directive of a title of directives only",
    written: "\u000c%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "U+FEFF before the directive of a title of directives only",
    written: "\ufeff%%{x}%%",
    printed: { langium: "%%{x}%%", quadrant: "%%{x}%%" },
  },
  {
    name: "U+2028 before a directive that starts a title and text after it",
    written: "\u2028%%{x}%% T",
    printed: {},
  },
  {
    name: "U+2029 before a directive that starts a title and text after it",
    written: "\u2029%%{x}%% T",
    printed: {},
  },
  {
    name: "a form feed at the start of a title",
    written: "\u000cT",
    printed: { langium: "T", quadrant: "T" },
    printedDescription: "T",
  },
  {
    name: "a form feed at the end of a title",
    written: "T\u000c",
    printed: { langium: "T", quadrant: "T" },
    printedDescription: "T",
  },
  {
    name: "a no-break space before the directive of a title of a directive and a comment only",
    written: "\u00a0%%{x}%%%% c",
    printed: { langium: "%%{x}%% %% c", quadrant: "%%{x}%% %% c" },
  },
  {
    name: "a no-break space before the directive of a title of a directive and a comment only, with spaces around the comment",
    written: "\u00a0%%{x}%%  %% c  ",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "\u00a0%%{x}%% %% c",
      venn: "\u00a0%%{x}%% %% c",
      c4: "\u00a0%%{x}%% %% c",
    },
    printedDescription: "\u00a0%%{x}%%  %% c",
  },
  {
    name: "a space before a directive and spaces around a comment only as a title",
    written: " %%{x}%%  %% c  ",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "%%{x}%% %% c",
      venn: "%%{x}%% %% c",
      c4: "%%{x}%% %% c",
    },
  },
  {
    name: "a tab before a directive and a comment only as a title",
    written: "\t%%{x}%%%% c",
    printed: {
      langium: "%%{x}%% %% c",
      quadrant: "%%{x}%% %% c",
      gantt: "%%{x}%% %% c",
      venn: "%%{x}%% %% c",
      c4: "%%{x}%% %% c",
    },
    printedDescription: "%%{x}%%%% c",
  },
  {
    name: "a last directive that holds a semicolon, and spaces after it",
    written: "T  %%{init: {a;b}}%%  ",
    printed: {
      langium: "T %%{init: {a;b}}%%",
      quadrant: "T %%{init: {a;b}}%%",
      gantt: "T %%{init: {a;b}}%%",
      venn: "T %%{init: {a;b}}%%",
      c4: "T %%{init: {a;b}}%%",
    },
  },
]

const titleOpenDirectiveExamples: readonly (readonly [
  string,
  string,
  string,
])[] = [
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    'pie\ntitle T  %%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    'pie\ntitle T\u0009%%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    'pie\ntitle T\u00a0%%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    'pie\ntitle T\u3000%%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    'pie\ntitle T\u2003%%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    'pie\ntitle T  %%{x  y\n"a": 1\n',
    'pie\n  title T  %%{x  y\n"a": 1\n',
  ],
  [
    "a directive that is not closed after a space in a title",
    'pie\ntitle T %%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "a directive that is not closed touching the text of a title",
    'pie\ntitle T%%{x\n"a": 1\n',
    'pie\n  title T %%{x\n"a": 1\n',
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "pie\ntitle T  %%{x",
    "pie\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "pie\ntitle T\u0009%%{x",
    "pie\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "pie\ntitle T\u00a0%%{x",
    "pie\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "pie\ntitle T\u3000%%{x",
    "pie\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "pie\ntitle T\u2003%%{x",
    "pie\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "pie\ntitle T  %%{x  y",
    "pie\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "radar-beta\ntitle T  %%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T %%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "radar-beta\ntitle T\u0009%%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T %%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "radar-beta\ntitle T\u00a0%%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T\u00a0%%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "radar-beta\ntitle T\u3000%%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T\u3000%%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "radar-beta\ntitle T\u2003%%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T\u2003%%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "radar-beta\ntitle T  %%{x  y\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T  %%{x  y\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "radar-beta\ntitle T %%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T %%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "radar-beta\ntitle T%%{x\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title T%%{x\naxis a, b\n  curve c {1, 2}\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "radar-beta\ntitle T  %%{x",
    "radar-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "radar-beta\ntitle T\u0009%%{x",
    "radar-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "radar-beta\ntitle T\u00a0%%{x",
    "radar-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "radar-beta\ntitle T\u3000%%{x",
    "radar-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "radar-beta\ntitle T\u2003%%{x",
    "radar-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "radar-beta\ntitle T  %%{x  y",
    "radar-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    'packet-beta\ntitle T  %%{x\n0-7: "x"\n',
    'packet-beta\n  title T %%{x\n0-7: "x"\n',
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    'packet-beta\ntitle T\u0009%%{x\n0-7: "x"\n',
    'packet-beta\n  title T %%{x\n0-7: "x"\n',
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    'packet-beta\ntitle T\u00a0%%{x\n0-7: "x"\n',
    'packet-beta\n  title T\u00a0%%{x\n0-7: "x"\n',
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    'packet-beta\ntitle T\u3000%%{x\n0-7: "x"\n',
    'packet-beta\n  title T\u3000%%{x\n0-7: "x"\n',
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    'packet-beta\ntitle T\u2003%%{x\n0-7: "x"\n',
    'packet-beta\n  title T\u2003%%{x\n0-7: "x"\n',
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    'packet-beta\ntitle T  %%{x  y\n0-7: "x"\n',
    'packet-beta\n  title T  %%{x  y\n0-7: "x"\n',
  ],
  [
    "a directive that is not closed after a space in a title",
    'packet-beta\ntitle T %%{x\n0-7: "x"\n',
    'packet-beta\n  title T %%{x\n0-7: "x"\n',
  ],
  [
    "a directive that is not closed touching the text of a title",
    'packet-beta\ntitle T%%{x\n0-7: "x"\n',
    'packet-beta\n  title T%%{x\n0-7: "x"\n',
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "packet-beta\ntitle T  %%{x",
    "packet-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "packet-beta\ntitle T\u0009%%{x",
    "packet-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "packet-beta\ntitle T\u00a0%%{x",
    "packet-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "packet-beta\ntitle T\u3000%%{x",
    "packet-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "packet-beta\ntitle T\u2003%%{x",
    "packet-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "packet-beta\ntitle T  %%{x  y",
    "packet-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "architecture-beta\ntitle T  %%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T %%{x\nservice a(server)[A]\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "architecture-beta\ntitle T\u0009%%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T %%{x\nservice a(server)[A]\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "architecture-beta\ntitle T\u00a0%%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T %%{x\nservice a(server)[A]\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "architecture-beta\ntitle T\u3000%%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T %%{x\nservice a(server)[A]\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "architecture-beta\ntitle T\u2003%%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T %%{x\nservice a(server)[A]\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "architecture-beta\ntitle T  %%{x  y\nservice a(server)[A]\n",
    "architecture-beta\n  title T  %%{x  y\nservice a(server)[A]\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "architecture-beta\ntitle T %%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T %%{x\nservice a(server)[A]\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "architecture-beta\ntitle T%%{x\nservice a(server)[A]\n",
    "architecture-beta\n  title T%%{x\nservice a(server)[A]\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "architecture-beta\ntitle T  %%{x",
    "architecture-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "architecture-beta\ntitle T\u0009%%{x",
    "architecture-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "architecture-beta\ntitle T\u00a0%%{x",
    "architecture-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "architecture-beta\ntitle T\u3000%%{x",
    "architecture-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "architecture-beta\ntitle T\u2003%%{x",
    "architecture-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "architecture-beta\ntitle T  %%{x  y",
    "architecture-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "gitGraph\ntitle T  %%{x\ncommit\n",
    "gitGraph\n  title T %%{x\ncommit\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "gitGraph\ntitle T\u0009%%{x\ncommit\n",
    "gitGraph\n  title T %%{x\ncommit\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "gitGraph\ntitle T\u00a0%%{x\ncommit\n",
    "gitGraph\n  title T %%{x\ncommit\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "gitGraph\ntitle T\u3000%%{x\ncommit\n",
    "gitGraph\n  title T %%{x\ncommit\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "gitGraph\ntitle T\u2003%%{x\ncommit\n",
    "gitGraph\n  title T %%{x\ncommit\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "gitGraph\ntitle T  %%{x  y\ncommit\n",
    "gitGraph\n  title T  %%{x  y\ncommit\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "gitGraph\ntitle T %%{x\ncommit\n",
    "gitGraph\n  title T %%{x\ncommit\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "gitGraph\ntitle T%%{x\ncommit\n",
    "gitGraph\n  title T%%{x\ncommit\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "gitGraph\ntitle T  %%{x",
    "gitGraph\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "gitGraph\ntitle T\u0009%%{x",
    "gitGraph\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "gitGraph\ntitle T\u00a0%%{x",
    "gitGraph\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "gitGraph\ntitle T\u3000%%{x",
    "gitGraph\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "gitGraph\ntitle T\u2003%%{x",
    "gitGraph\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "gitGraph\ntitle T  %%{x  y",
    "gitGraph\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "cynefin-beta\ntitle T  %%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "cynefin-beta\ntitle T\u0009%%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "cynefin-beta\ntitle T\u00a0%%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "cynefin-beta\ntitle T\u3000%%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "cynefin-beta\ntitle T\u2003%%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "cynefin-beta\ntitle T  %%{x  y\n",
    "cynefin-beta\n  title T %%{x  y\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "cynefin-beta\ntitle T %%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "cynefin-beta\ntitle T%%{x\n",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "cynefin-beta\ntitle T  %%{x",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "cynefin-beta\ntitle T\u0009%%{x",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "cynefin-beta\ntitle T\u00a0%%{x",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "cynefin-beta\ntitle T\u3000%%{x",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "cynefin-beta\ntitle T\u2003%%{x",
    "cynefin-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "cynefin-beta\ntitle T  %%{x  y",
    "cynefin-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    'treemap-beta\ntitle T  %%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    'treemap-beta\ntitle T\u0009%%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    'treemap-beta\ntitle T\u00a0%%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    'treemap-beta\ntitle T\u3000%%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    'treemap-beta\ntitle T\u2003%%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    'treemap-beta\ntitle T  %%{x  y\n"A": 1\n',
    'treemap\ntitle T  %%{x  y\n"A": 1\n',
  ],
  [
    "a directive that is not closed after a space in a title",
    'treemap-beta\ntitle T %%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "a directive that is not closed touching the text of a title",
    'treemap-beta\ntitle T%%{x\n"A": 1\n',
    'treemap\ntitle T %%{x\n"A": 1\n',
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "treemap-beta\ntitle T  %%{x",
    "treemap\ntitle T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "treemap-beta\ntitle T\u0009%%{x",
    "treemap\ntitle T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "treemap-beta\ntitle T\u00a0%%{x",
    "treemap\ntitle T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "treemap-beta\ntitle T\u3000%%{x",
    "treemap\ntitle T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "treemap-beta\ntitle T\u2003%%{x",
    "treemap\ntitle T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "treemap-beta\ntitle T  %%{x  y",
    "treemap\ntitle T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "wardley-beta\ntitle T  %%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T %%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "wardley-beta\ntitle T\u0009%%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T %%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "wardley-beta\ntitle T\u00a0%%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T\u00a0%%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "wardley-beta\ntitle T\u3000%%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T\u3000%%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "wardley-beta\ntitle T\u2003%%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T\u2003%%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "wardley-beta\ntitle T  %%{x  y\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T  %%{x  y\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "wardley-beta\ntitle T %%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T %%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "wardley-beta\ntitle T%%{x\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title T%%{x\ncomponent A [0.5, 0.5]\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "wardley-beta\ntitle T  %%{x",
    "wardley-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "wardley-beta\ntitle T\u0009%%{x",
    "wardley-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "wardley-beta\ntitle T\u00a0%%{x",
    "wardley-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "wardley-beta\ntitle T\u3000%%{x",
    "wardley-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "wardley-beta\ntitle T\u2003%%{x",
    "wardley-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "wardley-beta\ntitle T  %%{x  y",
    "wardley-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "treeView-beta\ntitle T  %%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "treeView-beta\ntitle T\u0009%%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "treeView-beta\ntitle T\u00a0%%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "treeView-beta\ntitle T\u3000%%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "treeView-beta\ntitle T\u2003%%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "treeView-beta\ntitle T  %%{x  y\nroot\n",
    "treeView-beta\n  title T  %%{x  y\nroot\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "treeView-beta\ntitle T %%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "treeView-beta\ntitle T%%{x\nroot\n",
    "treeView-beta\n  title T %%{x\nroot\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "treeView-beta\ntitle T  %%{x",
    "treeView-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "treeView-beta\ntitle T\u0009%%{x",
    "treeView-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "treeView-beta\ntitle T\u00a0%%{x",
    "treeView-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "treeView-beta\ntitle T\u3000%%{x",
    "treeView-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "treeView-beta\ntitle T\u2003%%{x",
    "treeView-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "treeView-beta\ntitle T  %%{x  y",
    "treeView-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "info\ntitle T  %%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "info\ntitle T\u0009%%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "info\ntitle T\u00a0%%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "info\ntitle T\u3000%%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "info\ntitle T\u2003%%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "info\ntitle T  %%{x  y\n",
    "info\n  title T %%{x  y\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "info\ntitle T %%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "info\ntitle T%%{x\n",
    "info\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "info\ntitle T  %%{x",
    "info\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "info\ntitle T\u0009%%{x",
    "info\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "info\ntitle T\u00a0%%{x",
    "info\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "info\ntitle T\u3000%%{x",
    "info\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "info\ntitle T\u2003%%{x",
    "info\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "info\ntitle T  %%{x  y",
    "info\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    'railroad-abnf-beta\ntitle T  %%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T %%{x\nr="a";\n',
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    'railroad-abnf-beta\ntitle T\u0009%%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T %%{x\nr="a";\n',
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    'railroad-abnf-beta\ntitle T\u00a0%%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T %%{x\nr="a";\n',
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    'railroad-abnf-beta\ntitle T\u3000%%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T %%{x\nr="a";\n',
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    'railroad-abnf-beta\ntitle T\u2003%%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T %%{x\nr="a";\n',
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    'railroad-abnf-beta\ntitle T  %%{x  y\nr="a";\n',
    'railroad-abnf-beta\n  title T  %%{x  y\nr="a";\n',
  ],
  [
    "a directive that is not closed after a space in a title",
    'railroad-abnf-beta\ntitle T %%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T %%{x\nr="a";\n',
  ],
  [
    "a directive that is not closed touching the text of a title",
    'railroad-abnf-beta\ntitle T%%{x\nr="a";\n',
    'railroad-abnf-beta\n  title T%%{x\nr="a";\n',
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "railroad-abnf-beta\ntitle T  %%{x",
    "railroad-abnf-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "railroad-abnf-beta\ntitle T\u0009%%{x",
    "railroad-abnf-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "railroad-abnf-beta\ntitle T\u00a0%%{x",
    "railroad-abnf-beta\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "railroad-abnf-beta\ntitle T\u3000%%{x",
    "railroad-abnf-beta\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "railroad-abnf-beta\ntitle T\u2003%%{x",
    "railroad-abnf-beta\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "railroad-abnf-beta\ntitle T  %%{x  y",
    "railroad-abnf-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "quadrantChart\ntitle T  %%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T %%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "quadrantChart\ntitle T\u0009%%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T %%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "quadrantChart\ntitle T\u00a0%%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T\u00a0%%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "quadrantChart\ntitle T\u3000%%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T\u3000%%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "quadrantChart\ntitle T\u2003%%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T\u2003%%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "quadrantChart\ntitle T  %%{x  y\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T  %%{x  y\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "quadrantChart\ntitle T %%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T %%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "quadrantChart\ntitle T%%{x\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title T%%{x\nx-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "quadrantChart\ntitle T  %%{x",
    "quadrantChart\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "quadrantChart\ntitle T\u0009%%{x",
    "quadrantChart\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "quadrantChart\ntitle T\u00a0%%{x",
    "quadrantChart\n  title T %%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "quadrantChart\ntitle T\u3000%%{x",
    "quadrantChart\n  title T %%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "quadrantChart\ntitle T\u2003%%{x",
    "quadrantChart\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "quadrantChart\ntitle T  %%{x  y",
    "quadrantChart\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "gantt\ntitle T  %%{x\n",
    "gantt\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "gantt\ntitle T\u0009%%{x\n",
    "gantt\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "gantt\ntitle T\u00a0%%{x\n",
    "gantt\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "gantt\ntitle T\u3000%%{x\n",
    "gantt\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "gantt\ntitle T\u2003%%{x\n",
    "gantt\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "gantt\ntitle T  %%{x  y\n",
    "gantt\n  title T %%{x  y\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "gantt\ntitle T %%{x\n",
    "gantt\n  title T %%{x\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "gantt\ntitle T%%{x\n",
    "gantt\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "gantt\ntitle T  %%{x",
    "gantt\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "gantt\ntitle T\u0009%%{x",
    "gantt\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "gantt\ntitle T\u00a0%%{x",
    "gantt\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "gantt\ntitle T\u3000%%{x",
    "gantt\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "gantt\ntitle T\u2003%%{x",
    "gantt\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "gantt\ntitle T  %%{x  y",
    "gantt\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "journey\ntitle T  %%{x\n",
    "journey\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "journey\ntitle T\u0009%%{x\n",
    "journey\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "journey\ntitle T\u00a0%%{x\n",
    "journey\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "journey\ntitle T\u3000%%{x\n",
    "journey\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "journey\ntitle T\u2003%%{x\n",
    "journey\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "journey\ntitle T  %%{x  y\n",
    "journey\n  title T %%{x  y\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "journey\ntitle T %%{x\n",
    "journey\n  title T %%{x\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "journey\ntitle T%%{x\n",
    "journey\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "journey\ntitle T  %%{x",
    "journey\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "journey\ntitle T\u0009%%{x",
    "journey\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "journey\ntitle T\u00a0%%{x",
    "journey\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "journey\ntitle T\u3000%%{x",
    "journey\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "journey\ntitle T\u2003%%{x",
    "journey\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "journey\ntitle T  %%{x  y",
    "journey\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "timeline\ntitle T  %%{x\n",
    "timeline\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "timeline\ntitle T\u0009%%{x\n",
    "timeline\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "timeline\ntitle T\u00a0%%{x\n",
    "timeline\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "timeline\ntitle T\u3000%%{x\n",
    "timeline\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "timeline\ntitle T\u2003%%{x\n",
    "timeline\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "timeline\ntitle T  %%{x  y\n",
    "timeline\n  title T %%{x  y\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "timeline\ntitle T %%{x\n",
    "timeline\n  title T %%{x\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "timeline\ntitle T%%{x\n",
    "timeline\n  title T %%{x\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "timeline\ntitle T  %%{x",
    "timeline\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "timeline\ntitle T\u0009%%{x",
    "timeline\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "timeline\ntitle T\u00a0%%{x",
    "timeline\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "timeline\ntitle T\u3000%%{x",
    "timeline\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "timeline\ntitle T\u2003%%{x",
    "timeline\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "timeline\ntitle T  %%{x  y",
    "timeline\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "sequenceDiagram\ntitle T  %%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T %%{x\nA->>B: x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "sequenceDiagram\ntitle T\u0009%%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T %%{x\nA->>B: x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "sequenceDiagram\ntitle T\u00a0%%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T\u00a0%%{x\nA->>B: x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "sequenceDiagram\ntitle T\u3000%%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T\u3000%%{x\nA->>B: x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "sequenceDiagram\ntitle T\u2003%%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T\u2003%%{x\nA->>B: x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "sequenceDiagram\ntitle T  %%{x  y\nA->>B: x\n",
    "sequenceDiagram\n  title T  %%{x  y\nA->>B: x\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "sequenceDiagram\ntitle T %%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T %%{x\nA->>B: x\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "sequenceDiagram\ntitle T%%{x\nA->>B: x\n",
    "sequenceDiagram\n  title T%%{x\nA->>B: x\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "sequenceDiagram\ntitle T  %%{x",
    "sequenceDiagram\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "sequenceDiagram\ntitle T\u0009%%{x",
    "sequenceDiagram\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "sequenceDiagram\ntitle T\u00a0%%{x",
    "sequenceDiagram\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "sequenceDiagram\ntitle T\u3000%%{x",
    "sequenceDiagram\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "sequenceDiagram\ntitle T\u2003%%{x",
    "sequenceDiagram\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "sequenceDiagram\ntitle T  %%{x  y",
    "sequenceDiagram\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    "venn-beta\ntitle T  %%{x\nset A\n",
    "venn-beta\n  title T %%{x\nset A\n",
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    "venn-beta\ntitle T\u0009%%{x\nset A\n",
    "venn-beta\n  title T %%{x\nset A\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    "venn-beta\ntitle T\u00a0%%{x\nset A\n",
    "venn-beta\n  title T\u00a0%%{x\nset A\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    "venn-beta\ntitle T\u3000%%{x\nset A\n",
    "venn-beta\n  title T\u3000%%{x\nset A\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    "venn-beta\ntitle T\u2003%%{x\nset A\n",
    "venn-beta\n  title T\u2003%%{x\nset A\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    "venn-beta\ntitle T  %%{x  y\nset A\n",
    "venn-beta\n  title T  %%{x  y\nset A\n",
  ],
  [
    "a directive that is not closed after a space in a title",
    "venn-beta\ntitle T %%{x\nset A\n",
    "venn-beta\n  title T %%{x\nset A\n",
  ],
  [
    "a directive that is not closed touching the text of a title",
    "venn-beta\ntitle T%%{x\nset A\n",
    "venn-beta\n  title T%%{x\nset A\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "venn-beta\ntitle T  %%{x",
    "venn-beta\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "venn-beta\ntitle T\u0009%%{x",
    "venn-beta\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "venn-beta\ntitle T\u00a0%%{x",
    "venn-beta\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "venn-beta\ntitle T\u3000%%{x",
    "venn-beta\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "venn-beta\ntitle T\u2003%%{x",
    "venn-beta\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "venn-beta\ntitle T  %%{x  y",
    "venn-beta\n  title T %%{x  y\n",
  ],
  [
    "two spaces before a directive that is not closed in a title, before a statement",
    'C4Context\ntitle T  %%{x\nPerson(a,"A")\n',
    'C4Context\n  title T %%{x\nPerson(a,"A")\n',
  ],
  [
    "a tab before a directive that is not closed in a title, before a statement",
    'C4Context\ntitle T\u0009%%{x\nPerson(a,"A")\n',
    'C4Context\n  title T %%{x\nPerson(a,"A")\n',
  ],
  [
    "a no-break space before a directive that is not closed in a title, before a statement",
    'C4Context\ntitle T\u00a0%%{x\nPerson(a,"A")\n',
    'C4Context\n  title T\u00a0%%{x\nPerson(a,"A")\n',
  ],
  [
    "U+3000 before a directive that is not closed in a title, before a statement",
    'C4Context\ntitle T\u3000%%{x\nPerson(a,"A")\n',
    'C4Context\n  title T\u3000%%{x\nPerson(a,"A")\n',
  ],
  [
    "U+2003 before a directive that is not closed in a title, before a statement",
    'C4Context\ntitle T\u2003%%{x\nPerson(a,"A")\n',
    'C4Context\n  title T\u2003%%{x\nPerson(a,"A")\n',
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, before a statement",
    'C4Context\ntitle T  %%{x  y\nPerson(a,"A")\n',
    'C4Context\n  title T  %%{x  y\nPerson(a,"A")\n',
  ],
  [
    "a directive that is not closed after a space in a title",
    'C4Context\ntitle T %%{x\nPerson(a,"A")\n',
    'C4Context\n  title T %%{x\nPerson(a,"A")\n',
  ],
  [
    "a directive that is not closed touching the text of a title",
    'C4Context\ntitle T%%{x\nPerson(a,"A")\n',
    'C4Context\n  title T%%{x\nPerson(a,"A")\n',
  ],
  [
    "two spaces before a directive that is not closed in a title, at the end of the text",
    "C4Context\ntitle T  %%{x",
    "C4Context\n  title T %%{x\n",
  ],
  [
    "a tab before a directive that is not closed in a title, at the end of the text",
    "C4Context\ntitle T\u0009%%{x",
    "C4Context\n  title T %%{x\n",
  ],
  [
    "a no-break space before a directive that is not closed in a title, at the end of the text",
    "C4Context\ntitle T\u00a0%%{x",
    "C4Context\n  title T\u00a0%%{x\n",
  ],
  [
    "U+3000 before a directive that is not closed in a title, at the end of the text",
    "C4Context\ntitle T\u3000%%{x",
    "C4Context\n  title T\u3000%%{x\n",
  ],
  [
    "U+2003 before a directive that is not closed in a title, at the end of the text",
    "C4Context\ntitle T\u2003%%{x",
    "C4Context\n  title T\u2003%%{x\n",
  ],
  [
    "two spaces before a directive that is not closed and text after it in a title, at the end of the text",
    "C4Context\ntitle T  %%{x  y",
    "C4Context\n  title T %%{x  y\n",
  ],
]

const titleGroupRepresentatives = titleTypes.filter(({ name }) =>
  [
    "a radar chart",
    "a quadrant chart",
    "a Gantt chart",
    "a Venn diagram",
    "a C4 diagram",
  ].includes(name),
)

/**
 * What a radar chart, a packet diagram, an info diagram, a Wardley map, or a
 * railroad diagram prints where a comment touches what precedes it at the end of
 * a line: one space before the comment. `name` names the type.
 */
function withSpaceBeforeComment(name: string, printed: string): string {
  const spaced = [
    "a radar chart",
    "a packet diagram",
    "an info diagram",
    "a Wardley map",
    "a railroad diagram",
    "an architecture diagram",
  ].some((type) => name.includes(type))
  return spaced && printed.endsWith("%% c") && /\S%% c$/u.test(printed)
    ? `${printed.slice(0, -"%% c".length)} %% c`
    : printed
}

describe.each(titleGroupRepresentatives)(
  "the title of $name with a directive or a comment",
  ({ name, group, input, output }) => {
    it.each(titleDirectiveCases)("prints $name", async (row) => {
      await expectKept(
        input.replace("{title}", row.written),
        output.replace(
          "{title}",
          withSpaceBeforeComment(name, printedTitle(row, group)),
        ),
      )
    })
  },
)

const titleMembershipCases = titleDirectiveCases.filter(
  ({ name }) =>
    name === "a comment and spaces after a directive that ends a title" ||
    name === "a no-break space after the last directive of a title" ||
    name === "a directive and spaces only as a title",
)

describe.each(titleTypes)("the title of $name", ({ group, input, output }) => {
  it.each(titleMembershipCases)("prints $name", async (row) => {
    await expectKept(
      input.replace("{title}", row.written),
      output.replace("{title}", printedTitle(row, group)),
    )
  })
})

/**
 * An `accTitle:` or `accDescr:` line of each diagram type that has one, beside a
 * directive or a comment: what the Langium types print, and what a quadrant
 * chart, a Gantt chart, a user journey, a timeline, a sequence diagram, and a
 * C4 diagram print for an `accTitle:` line and for an `accDescr:` line
 * (docs/compatibility.md, Texts after a keyword that are drawn the same).
 */
interface AccessibilityDirectiveCase {
  readonly name: string
  readonly written: string
  /** What the Langium types print; the written value when it is missing. */
  readonly langium?: string
  /** The `accDescr:` line of a Langium type, where it differs. */
  readonly langiumAccDescr?: string
  /** What the other types print for an `accTitle:` line; the written value when it is missing. */
  readonly otherAccTitle?: string
  /** C4 draws the accessibility title, and no tooltip shows its runs. */
  readonly c4AccTitle?: string
  /** What the other types print for an `accDescr:` line; the written value when it is missing. */
  readonly otherAccDescr?: string
}

const accessibilityDirectiveCases: readonly AccessibilityDirectiveCase[] = [
  {
    name: "runs and spaces around a directive that ends an accessibility line",
    written: "T  %%{x}%%  ",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "a comment and spaces after a directive that ends an accessibility line",
    written: "T  %%{x}%%  %% c  ",
    langium: "T %%{x}%% %% c",
    otherAccTitle: "T  %%{x}%%  %% c",
    c4AccTitle: "T %%{x}%% %% c",
    otherAccDescr: "T %%{x}%% %% c",
  },
  {
    name: "a no-break space after the last directive of an accessibility line",
    written: "T %%{x}%%\u00a0",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "U+3000 after the last directive of an accessibility line",
    written: "T %%{x}%%\u3000",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "U+2003 after the last directive of an accessibility line",
    written: "T %%{x}%%\u2003",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "a no-break space after a directive that starts an accessibility line and before another directive",
    written: "%%{x}%%\u00a0T %%{y}%%",
    langium: "%%{x}%% T %%{y}%%",
    otherAccTitle: "%%{x}%% T %%{y}%%",
    otherAccDescr: "%%{x}%% T %%{y}%%",
  },
  {
    name: "a no-break space after a directive that starts an accessibility line and after the last directive",
    written: "%%{x}%%\u00a0T %%{y}%%\u00a0",
    langium: "%%{x}%% T %%{y}%%",
    otherAccTitle: "%%{x}%% T %%{y}%%",
    otherAccDescr: "%%{x}%% T %%{y}%%",
  },
  {
    name: "a no-break space after a directive that starts an accessibility line and text after the last directive",
    written: "%%{x}%%\u00a0T %%{y}%% U",
    langium: "%%{x}%% T %%{y}%% U",
    otherAccTitle: "%%{x}%% T %%{y}%% U",
    otherAccDescr: "%%{x}%% T %%{y}%% U",
  },
  {
    name: "spaces after a directive that starts an accessibility line",
    written: "%%{x}%%  T  ",
    langium: "%%{x}%% T",
    otherAccTitle: "%%{x}%% T",
    otherAccDescr: "%%{x}%% T",
  },
  {
    name: "text after a directive and spaces at the end of an accessibility line",
    written: "T %%{x}%% U  ",
    langium: "T %%{x}%% U",
    otherAccTitle: "T %%{x}%% U",
    otherAccDescr: "T %%{x}%% U",
  },
  {
    name: "a no-break space after a directive and spaces at the end of an accessibility line",
    written: "T %%{x}%%\u00a0U  ",
    langium: "T %%{x}%%\u00a0U",
    otherAccTitle: "T %%{x}%%\u00a0U",
    otherAccDescr: "T %%{x}%%\u00a0U",
  },
  {
    name: "text between two directives and spaces at the end of an accessibility line",
    written: "T %%{x}%%  U  %%{y}%%  ",
    langium: "T %%{x}%% U %%{y}%%",
    otherAccTitle: "T %%{x}%%  U %%{y}%%",
    c4AccTitle: "T %%{x}%% U %%{y}%%",
    otherAccDescr: "T %%{x}%% U %%{y}%%",
  },
  {
    name: "a no-break space between the text and a directive that ends an accessibility line",
    written: "T\u00a0%%{x}%%",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "U+3000 between the text and a directive that ends an accessibility line",
    written: "T\u3000%%{x}%%",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "U+2003 between the text and a directive that ends an accessibility line",
    written: "T\u2003%%{x}%%",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "a tab before and after the last directive of an accessibility line",
    written: "T\t%%{x}%%\t",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "a no-break space before a comment after the text of an accessibility line",
    written: "T\u00a0%% c",
    langium: "T %% c",
  },
  {
    name: "runs and spaces around a comment after the text of an accessibility line",
    written: "T  %% c  ",
    langium: "T %% c",
    otherAccTitle: "T  %% c",
    c4AccTitle: "T %% c",
    otherAccDescr: "T %% c",
  },
  {
    name: "a comment and spaces after a directive that follows the text of an accessibility line",
    written: "T %%{x}%% %% c  ",
    langium: "T %%{x}%% %% c",
    otherAccTitle: "T %%{x}%% %% c",
    otherAccDescr: "T %%{x}%% %% c",
  },
  {
    name: "a no-break space before a directive and a comment after the text of an accessibility line",
    written: "T\u00a0%%{x}%%%% c",
    langium: "T %%{x}%% %% c",
  },
  {
    name: "U+2028 and spaces after the last directive of an accessibility line",
    written: "T %%{x}%%\u2028  ",
    langium: "T %%{x}%%\u2028",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "U+2029 and spaces after the last directive of an accessibility line",
    written: "T %%{x}%%\u2029  ",
    langium: "T %%{x}%%\u2029",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "U+2028 between the text and a directive that ends an accessibility line",
    written: "T\u2028%%{x}%%",
    langium: "T %%{x}%%",
    otherAccTitle: "T %%{x}%%",
    otherAccDescr: "T %%{x}%%",
  },
  {
    name: "two directives after the text of an accessibility line and spaces",
    written: "T  %%{x}%%  %%{y}%%  ",
    langium: "T %%{x}%% %%{y}%%",
    otherAccTitle: "T %%{x}%% %%{y}%%",
    otherAccDescr: "T %%{x}%% %%{y}%%",
  },
  {
    name: "two directives after the text of an accessibility line",
    written: "T  %%{x}%%  %%{y}%%",
    langium: "T %%{x}%% %%{y}%%",
    otherAccTitle: "T %%{x}%% %%{y}%%",
    otherAccDescr: "T %%{x}%% %%{y}%%",
  },
  {
    name: "two directives touching after the text of an accessibility line and spaces",
    written: "T%%{x}%%%%{y}%%  ",
    langium: "T %%{x}%%%%{y}%%",
    otherAccTitle: "T %%{x}%%%%{y}%%",
    otherAccDescr: "T %%{x}%%%%{y}%%",
  },
  {
    name: "a comment touching the text of an accessibility line",
    written: "T%% c",
    langium: "T %% c",
  },
  {
    name: "a comment and then a directive after the text of an accessibility line",
    written: "T %% c %%{x}%%",
  },
  {
    name: "a no-break space between a directive and a comment after the text of an accessibility line",
    written: "T %%{x}%%\u00a0%% c",
    langium: "T %%{x}%% %% c",
  },
  {
    name: "two directives and a comment after the text of an accessibility line",
    written: "T  %%{x}%%  %%{y}%%  %% c",
    langium: "T %%{x}%% %%{y}%% %% c",
    c4AccTitle: "T %%{x}%% %%{y}%% %% c",
    otherAccDescr: "T %%{x}%% %%{y}%% %% c",
  },
  {
    name: "a tab before a comment after the text of an accessibility line",
    written: "T\t%% c",
    langium: "T %% c",
    c4AccTitle: "T %% c",
    otherAccDescr: "T %% c",
  },
  {
    name: "U+3000 before a comment after the text of an accessibility line",
    written: "T\u3000%% c",
    langium: "T %% c",
  },
  {
    name: "U+2028 at the end of an accessibility line",
    written: "T\u2028",
    langium: "T",
    otherAccTitle: "T",
    otherAccDescr: "T",
  },
  {
    name: "spaces and U+2028 at the end of an accessibility line",
    written: "T  \u2028",
    langium: "T",
    otherAccTitle: "T",
    otherAccDescr: "T",
  },
  {
    name: "U+2029 at the end of an accessibility line",
    written: "T\u2029",
    langium: "T",
    otherAccTitle: "T",
    otherAccDescr: "T",
  },
  {
    name: "a directive and a comment only as an accessibility line",
    written: "%%{x}%%  %% c  ",
    langium: "%%{x}%% %% c",
    otherAccTitle: "%%{x}%% %% c",
    otherAccDescr: "%%{x}%% %% c",
  },
  {
    name: "a no-break space between a directive and a comment only as an accessibility line",
    written: "%%{x}%%\u00a0%% c",
    langium: "%%{x}%% %% c",
    otherAccTitle: "%%{x}%% %% c",
    otherAccDescr: "%%{x}%% %% c",
  },
  {
    name: "U+3000 between a directive and a comment only as an accessibility line",
    written: "%%{x}%%\u3000%% c",
    langium: "%%{x}%% %% c",
    otherAccTitle: "%%{x}%% %% c",
    otherAccDescr: "%%{x}%% %% c",
  },
  {
    name: "U+2003 between a directive and a comment only as an accessibility line",
    written: "%%{x}%%\u2003%% c",
    langium: "%%{x}%% %% c",
    otherAccTitle: "%%{x}%% %% c",
    otherAccDescr: "%%{x}%% %% c",
  },
  {
    name: "a tab between a directive and a comment only as an accessibility line",
    written: "%%{x}%%\t%% c",
    langium: "%%{x}%% %% c",
    otherAccTitle: "%%{x}%% %% c",
    otherAccDescr: "%%{x}%% %% c",
  },
  {
    name: "U+2028 and then spaces at the end of an accessibility line",
    written: "T\u2028  ",
    langium: "T",
    otherAccTitle: "T",
    otherAccDescr: "T",
  },
  {
    name: "U+2028 at the start of an accessibility line",
    written: "\u2028T",
    langium: "T",
    otherAccTitle: "T",
    otherAccDescr: "T",
  },
  {
    name: "U+2029 at the start of an accessibility line",
    written: "\u2029T",
    langium: "T",
    otherAccTitle: "T",
    otherAccDescr: "T",
  },
]

/** The types that have the lines: a Venn diagram has none. */
const accessibilityLineTypes = titleTypes
  .filter(({ name }) => name !== "a Venn diagram")
  .map(({ name, group, input, output }) => ({
    name,
    isLangium: group === "langium",
    input: input.replace("title {title}", "{line} {title}"),
    output: output.replace("title {title}", "{line} {title}"),
  }))

const accessibilityLines = ["accTitle:", "accDescr:"] as const

/** What a type prints for a line: the Langium types as one group, the others as the second. */
function printedLine(
  row: AccessibilityDirectiveCase,
  { name, isLangium }: { name: string; isLangium: boolean },
  line: (typeof accessibilityLines)[number],
): string {
  if (isLangium) {
    const langium =
      line === "accDescr:" ? (row.langiumAccDescr ?? row.langium) : row.langium
    return langium ?? row.written
  }
  const accTitle =
    name === "a C4 diagram"
      ? (row.c4AccTitle ?? row.otherAccTitle)
      : row.otherAccTitle
  const printed = line === "accTitle:" ? accTitle : row.otherAccDescr
  return printed ?? row.written
}

describe.each(accessibilityLines)("the %s line", (line) => {
  describe.each(
    accessibilityLineTypes.filter(({ name }) =>
      ["a radar chart", "a Gantt chart", "a C4 diagram"].includes(name),
    ),
  )(
    "of $name with a directive or a comment",
    ({ name, isLangium, input, output }) => {
      it.each(accessibilityDirectiveCases)("prints $name", async (row) => {
        await expectKept(
          input.replace("{line}", line).replace("{title}", row.written),
          output
            .replace("{line}", line)
            .replace(
              "{title}",
              withSpaceBeforeComment(
                name,
                printedLine(row, { name, isLangium }, line),
              ),
            ),
        )
      })
    },
  )

  describe.each(accessibilityLineTypes)(
    "of $name",
    ({ name: type, isLangium, input, output }) => {
      it.each(
        accessibilityDirectiveCases.filter(
          ({ name }) =>
            name ===
              "a no-break space after the last directive of an accessibility line" ||
            name ===
              "a no-break space after a directive that starts an accessibility line and before another directive",
        ),
      )("prints $name as its group does", async (row) => {
        await expectKept(
          input.replace("{line}", line).replace("{title}", row.written),
          output
            .replace("{line}", line)
            .replace(
              "{title}",
              printedLine(row, { name: type, isLangium }, line),
            ),
        )
      })
    },
  )
})

/**
 * The accTitle line of a pie chart and of a gitGraph keeps the whitespace
 * before a comment, in the rows of the first table with a comment after the
 * text or after a directive (docs/pie.md, Accessibility lines).
 */
const accessibilityCommentRows = [
  "a comment and spaces after a directive that ends a title",
  "a no-break space before a comment after the text of a title",
  "runs and spaces around a comment after the text of a title",
  "a no-break space before a directive and a comment after the text of a title",
  "two directives and a comment after the text of a title",
  "a tab before a comment after the text of a title",
  "U+3000 before a comment after the text of a title",
  "U+2003 before a comment after the text of a title",
  "a vertical tab before a comment after the text of a title",
  "a form feed before a comment after the text of a title",
  "U+FEFF before a comment after the text of a title",
]

describe.each(
  titleTypes
    .filter(({ name }) => ["a pie chart", "a gitGraph"].includes(name))
    .map(({ name, input, output }) => ({
      name,
      input: input.replace("title {title}", "accTitle: {title}"),
      output: output.replace("title {title}", "accTitle: {title}"),
    })),
)("the accTitle line of $name with a comment", ({ input, output }) => {
  it.each(
    titleDirectiveCases.filter(({ name }) =>
      accessibilityCommentRows.includes(name),
    ),
  )("prints $name", async (row) => {
    await expectKept(
      input.replace("{title}", row.written),
      output.replace("{title}", withoutSpacesAndTabsAtTheEnd(row.written)),
    )
  })
})

describe("the accDescription of a C4 diagram with a directive or a comment", () => {
  it.each(titleDirectiveCases)("prints $name", async (row) => {
    await expectKept(
      `C4Context\naccDescription ${row.written}\nPerson(a,"A")\n`,
      `C4Context\n  accDescription ${row.printedDescription ?? printedTitle(row, "c4")}\n  Person(a, "A")\n`,
    )
  })
})

/**
 * The whitespace characters that are no space or tab and no line terminator
 * (docs/compatibility.md, Texts after a keyword that are drawn the same): the
 * characters that `String.prototype.trim` removes, but for U+2028 and U+2029.
 */
const whitespaceThatIsNoSpaceOrTab: readonly string[] = [
  "\u000b",
  "\u000c",
  "\u00a0",
  "\u1680",
  "\u2000",
  "\u2001",
  "\u2002",
  "\u2003",
  "\u2004",
  "\u2005",
  "\u2006",
  "\u2007",
  "\u2008",
  "\u2009",
  "\u200a",
  "\u202f",
  "\u205f",
  "\u3000",
  "\ufeff",
]

/** The title type of the diagram type that the first table of the document names. */
function titleTypeNamed(name: string): TitleType {
  const found = titleTypes.find((type) => type.name === name)
  if (found === undefined) throw new Error(`no type ${name}`)
  return found
}

describe("a whitespace character that is no space or tab beside the text of a title", () => {
  it("a whitespace character that is no space or tab at both ends of a title, in the Langium types and a quadrant chart", async () => {
    for (const name of ["a radar chart", "a pie chart", "a quadrant chart"]) {
      const { input, output } = titleTypeNamed(name)
      for (const character of whitespaceThatIsNoSpaceOrTab) {
        await expectKept(
          input.replace("{title}", `${character}T${character}`),
          output.replace("{title}", "T"),
        )
      }
    }
  })

  it("a whitespace character that is no space or tab before a comment after the text of a title, in each group", async () => {
    for (const name of [
      "a radar chart",
      "a quadrant chart",
      "a Gantt chart",
      "a Venn diagram",
      "a C4 diagram",
    ]) {
      const { group, input, output } = titleTypeNamed(name)
      for (const character of whitespaceThatIsNoSpaceOrTab) {
        const written = `T${character}%% c`
        await expectKept(
          input.replace("{title}", written),
          output.replace("{title}", group === "langium" ? "T %% c" : written),
        )
      }
    }
  })

  it("a no-break space between a directive and a comment after the text of a title, in a pie chart, a user journey, a timeline, and a sequence diagram", async () => {
    for (const { input, output } of titleTypesNamed([
      "a pie chart",
      "a user journey",
      "a timeline",
      "a sequence diagram",
    ])) {
      const written = "T %%{x}%%\u00a0%% c"
      await expectKept(
        input.replace("{title}", written),
        output.replace("{title}", written),
      )
    }
  })

  it("a whitespace character that is no space or tab before a comment after the text of an accessibility line, in each group", async () => {
    for (const line of accessibilityLines) {
      for (const name of [
        "a radar chart",
        "a quadrant chart",
        "a Gantt chart",
        "a C4 diagram",
      ]) {
        const { isLangium, input, output } = accessibilityLineTypes.find(
          (type) => type.name === name,
        )!
        for (const character of whitespaceThatIsNoSpaceOrTab) {
          const written = `T${character}%% c`
          await expectKept(
            input.replace("{line}", line).replace("{title}", written),
            output
              .replace("{line}", line)
              .replace("{title}", isLangium ? "T %% c" : written),
          )
        }
      }
    }
  })
})

/**
 * The text of a title or accessibility line with directives that holds a
 * character that no fixture file holds, as written after the keyword and as
 * printed (docs/radar.md, docs/architecture.md, and docs/wardley.md, Title). A
 * fourth value is what an `accDescr:` line prints where it differs: its `:` has
 * one space also where the text stays as written.
 */
const directiveLineExamples: readonly (readonly [
  string,
  string,
  string,
  string?,
])[] = [
  [
    "a U+2028 inside a title or accessibility line that one directive ends",
    "    A\u2028B   %%{x}%%  ",
    " A\u2028B %%{x}%%",
  ],
  [
    "a U+2028 inside a title or accessibility line that two spaced directives end",
    "    A\u2028B   %%{x}%%  %%{y}%%  ",
    "    A\u2028B   %%{x}%%  %%{y}%%",
    " A\u2028B   %%{x}%%  %%{y}%%",
  ],
  [
    "a no-break space before two spaced directives of a title or accessibility line",
    "    \u00a0%%{x}%%  %%{y}%%  ",
    " %%{x}%% %%{y}%%",
  ],
  [
    "wide spaces after the first directive that ends a title or accessibility text with a U+2028",
    "    A\u2028B   %%{x}%%\u00a0%%{y}%%  ",
    "    A\u2028B   %%{x}%%\u00a0%%{y}%%",
    " A\u2028B   %%{x}%%\u00a0%%{y}%%",
  ],
  [
    "wide spaces before and after a directive of a title or accessibility line of directives only",
    "    \u00a0%%{x}%%\u00a0  ",
    " %%{x}%%",
  ],
  [
    "a wide space in the comment of a title or accessibility line of directives only",
    "    %%{x}%% %% a\u00a0b  ",
    " %%{x}%% %% a\u00a0b",
  ],
  [
    "a comment that touches the second of two spaced directives of a title or accessibility line",
    "    %%{x}%%  %%{y}%%%% c",
    " %%{x}%% %%{y}%% %% c",
  ],
  [
    "touching directives before a wide space of a title or accessibility line",
    "    %%{x}%%%%{y}%%\u00a0",
    " %%{x}%% %%{y}%%",
  ],
  [
    "spaces before a wide space after the directives of a title or accessibility line",
    "    %%{x}%%  %%{y}%%  \u00a0",
    " %%{x}%% %%{y}%%",
  ],
  [
    "spaces after a wide space between the directives of a title or accessibility line",
    "    %%{x}%%\u00a0  %%{y}%%",
    " %%{x}%% %%{y}%%",
  ],
  [
    "a comment that touches a directive after a wide space of a title or accessibility line",
    "    %%{x}%%\u00a0%%{y}%%%% c",
    " %%{x}%% %%{y}%% %% c",
  ],
  [
    "one space after the keyword before a wide space between the directives of a title or accessibility line",
    " %%{x}%%\u00a0  %%{y}%%",
    " %%{x}%% %%{y}%%",
  ],
]

describe("a title or accessibility line with directives in a radar chart, an architecture diagram, and a Wardley map", () => {
  it.each(directiveLineExamples)("%s", async (_name, written, ...forms) => {
    const [printed, description = printed] = forms
    for (const [header, statement] of [
      ["radar-beta", "axis a"],
      ["architecture-beta", "service a(server)[A]"],
      ["wardley-beta", "component A [0.5, 0.5]"],
    ])
      for (const keyword of ["title", "accTitle:", "accDescr:"])
        await expectKept(
          `${header}\n${keyword}${written}\n${statement}\n`,
          `${header}\n  ${keyword}${keyword === "accDescr:" ? description : printed}\n  ${statement}\n`,
        )
  })

  it("U+2028 before two spaced directives of a title or accessibility line", async () => {
    for (const separator of ["\u2028", "\u2029"])
      for (const [header, statement] of [
        ["radar-beta", "axis a"],
        ["architecture-beta", "service a(server)[A]"],
        ["wardley-beta", "component A [0.5, 0.5]"],
      ])
        for (const [keyword, printed] of [
          ["title", " %%{x}%% %%{y}%%"],
          ["accTitle:", `    ${separator}%%{x}%% %%{y}%%`],
          ["accDescr:", `    ${separator}%%{x}%% %%{y}%%`],
        ])
          await expectKept(
            `${header}\n${keyword}    ${separator}%%{x}%%  %%{y}%%  \n${statement}\n`,
            `${header}\n  ${keyword}${printed}\n  ${statement}\n`,
          )
  })
})

describe("an accessibility line of directives only", () => {
  it("an accessibility line of directives only loses the blanks at its end in each type of the Langium grammar", async () => {
    for (const type of accessibilityLineTypes.filter(
      ({ isLangium }) => isLangium,
    )) {
      for (const line of accessibilityLines) {
        await expectKept(
          type.input.replace("{line}", line).replace("{title}", "%%{x}%%  "),
          type.output.replace("{line}", line).replace("{title}", "%%{x}%%"),
        )
      }
    }
  })

  it("prints an accessibility line of directives and a comment with no text in each type of the Langium grammar", async () => {
    for (const type of accessibilityLineTypes.filter(
      ({ isLangium }) => isLangium,
    )) {
      for (const line of accessibilityLines) {
        await expectKept(
          type.input
            .replace("{line}", line)
            .replace("{title}", "%%{x}%%  %% c  "),
          type.output
            .replace("{line}", line)
            .replace("{title}", "%%{x}%% %% c"),
        )
      }
    }
  })
})

describe("the title of a diagram with a directive that is not closed", () => {
  it.each(titleOpenDirectiveExamples)(
    "prints %s",
    async (_name, input, output) => {
      await expectKept(input, output)
    },
  )
})

const c4AccDescriptionExamples: readonly (readonly [string, string, string])[] =
  [
    [
      "two spaces before a comment after an accDescription of a C4 diagram",
      'C4Context\naccDescription D  %% c\nPerson(a, "A")\n',
      'C4Context\n  accDescription D %% c\n  Person(a, "A")\n',
    ],
    [
      "spaces after the comment of an accDescription of a C4 diagram",
      'C4Context\naccDescription D %% c  \nPerson(a, "A")\n',
      'C4Context\n  accDescription D %% c\n  Person(a, "A")\n',
    ],
    [
      "text after a directive and spaces at the end of an accDescription of a C4 diagram",
      'C4Context\naccDescription D %%{x}%% U  \nPerson(a, "A")\n',
      'C4Context\n  accDescription D %%{x}%% U  \n  Person(a, "A")\n',
    ],
  ]

describe("the accDescription of a C4 diagram with a comment or a directive", () => {
  it.each(c4AccDescriptionExamples)(
    "keeps %s",
    async (_name, input, output) => {
      await expectKept(input, output)
    },
  )
})

/**
 * The spaces and tabs before the first colon of a task of a user journey are
 * left out. Where another whitespace character stands among them, it is kept,
 * and each run of spaces and tabs beside it is one space (docs/compatibility.md,
 * Texts after a keyword that are drawn the same).
 */
const journeyTaskColonExamples: readonly (readonly [string, string, string])[] =
  [
    [
      "a no-break space before the first colon of a task of a user journey",
      "journey\nsection S\nMake tea\u00a0: 5: Me\n",
      "journey\n  section S\n    Make tea\u00a0: 5: Me\n",
    ],
    [
      "a tab, a no-break space, and a space before the first colon of a task of a user journey",
      "journey\nsection S\nMake tea\t\u00a0 : 5: Me\n",
      "journey\n  section S\n    Make tea \u00a0 : 5: Me\n",
    ],
  ]

describe("the whitespace before the first colon of a task of a user journey", () => {
  it.each(journeyTaskColonExamples)(
    "keeps %s",
    async (_name, input, output) => {
      await expectKept(input, output)
    },
  )
})

/**
 * A C4 diagram reads the line after an `accTitle:` or `accDescr:` line of
 * directives only as its value, and the printer joins the two lines
 * (docs/compatibility.md, Line breaks after a directive).
 */
const c4DirectivesOnlyExamples: readonly (readonly [string, string, string])[] =
  [
    [
      "the accTitle line of directives only of a C4 diagram",
      'C4Context\naccTitle: %%{x}%%\nPerson(a,"A")\n',
      'C4Context\n  accTitle: %%{x}%% Person(a,"A")\n',
    ],
    [
      "the accDescr line of directives only of a C4 diagram",
      'C4Context\naccDescr: %%{x}%%\nPerson(a,"A")\n',
      'C4Context\n  accDescr: %%{x}%% Person(a,"A")\n',
    ],
  ]

describe("an accessibility line of directives only of a C4 diagram", () => {
  it.each(c4DirectivesOnlyExamples)(
    "joins %s",
    async (_name, input, output) => {
      await expectKept(input, output)
    },
  )
})

/**
 * The whitespace characters of the specification that are no space, tab, or
 * line terminator: the 19 of the list above and the two line separators
 * (docs/compatibility.md, Texts after a keyword that are drawn the same).
 */
const whitespaceThatIsNoSpaceOrTabWithLineSeparators: readonly string[] = [
  ...whitespaceThatIsNoSpaceOrTab,
  "\u2028",
  "\u2029",
]

/** The type of a group that the tests below run, by name. */
function titleTypesNamed(names: readonly string[]): readonly TitleType[] {
  return names.map(titleTypeNamed)
}

const titleTypesOfEachGroup = titleTypesNamed([
  "a radar chart",
  "a quadrant chart",
  "a Gantt chart",
  "a Venn diagram",
  "a C4 diagram",
])

describe("a whitespace character that is no space or tab at the start, at the end, and before a directive of a title", () => {
  it("a whitespace character that is no space or tab before the first directive of a title of directives only, in each group", async () => {
    for (const { group, input, output } of titleTypesOfEachGroup) {
      const droppedHere = group === "langium" || group === "quadrant"
      for (const character of whitespaceThatIsNoSpaceOrTabWithLineSeparators) {
        const written = `${character}%%{x}%%`
        await expectKept(
          input.replace("{title}", written),
          output.replace("{title}", droppedHere ? "%%{x}%%" : written),
        )
      }
    }
  })

  it("a whitespace character that is no space or tab at the start of a title, in each group", async () => {
    for (const { group, input, output } of titleTypesOfEachGroup) {
      for (const character of whitespaceThatIsNoSpaceOrTabWithLineSeparators) {
        const written = `${character}T`
        const keptHere = group === "gantt" || group === "venn" || group === "c4"
        await expectKept(
          input.replace("{title}", written),
          output.replace("{title}", keptHere ? written : "T"),
        )
      }
    }
  })

  it("a whitespace character that is no space or tab at the end of a title, in each group", async () => {
    for (const { group, input, output } of titleTypesOfEachGroup) {
      for (const character of whitespaceThatIsNoSpaceOrTabWithLineSeparators) {
        const written = `T${character}`
        const keptHere = group === "gantt" || group === "venn" || group === "c4"
        await expectKept(
          input.replace("{title}", written),
          output.replace("{title}", keptHere ? written : "T"),
        )
      }
    }
  })

  it("a whitespace character that is no space or tab before a directive that starts a title and text after it, in each group", async () => {
    for (const { group, input, output } of titleTypesOfEachGroup) {
      for (const character of whitespaceThatIsNoSpaceOrTabWithLineSeparators) {
        const written = `${character}%%{x}%% T`
        const droppedHere =
          (group === "langium" || group === "quadrant") &&
          !["\u2028", "\u2029"].includes(character)
        await expectKept(
          input.replace("{title}", written),
          output.replace("{title}", droppedHere ? "%%{x}%% T" : written),
        )
      }
    }
  })

  it("a whitespace character that is no space or tab at the start and at the end of an accessibility line, in each group", async () => {
    for (const line of accessibilityLines) {
      for (const name of [
        "a radar chart",
        "a quadrant chart",
        "a Gantt chart",
        "a C4 diagram",
      ]) {
        const { input, output } = accessibilityLineTypes.find(
          (type) => type.name === name,
        )!
        for (const character of whitespaceThatIsNoSpaceOrTabWithLineSeparators) {
          await expectKept(
            input.replace("{line}", line).replace("{title}", `${character}T`),
            output.replace("{line}", line).replace("{title}", "T"),
          )
          await expectKept(
            input.replace("{line}", line).replace("{title}", `T${character}`),
            output.replace("{line}", line).replace("{title}", "T"),
          )
        }
      }
    }
  })
})

describe("a whitespace character that is no space or tab before the first directive of a title of a directive and a comment only", () => {
  it("a whitespace character that is no space or tab before the directive of a title of a directive and a comment only, in each group", async () => {
    for (const { group, input, output } of titleTypesOfEachGroup) {
      for (const character of whitespaceThatIsNoSpaceOrTab) {
        const written = `${character}%%{x}%%%% c`
        const droppedHere = group === "langium" || group === "quadrant"
        await expectKept(
          input.replace("{title}", written),
          output.replace("{title}", droppedHere ? "%%{x}%% %% c" : written),
        )
      }
    }
  })

  it("a whitespace character that is no space or tab before the directive of a title of a directive and a comment only, with spaces around the comment, in each group", async () => {
    for (const { group, input, output } of titleTypesOfEachGroup) {
      for (const character of whitespaceThatIsNoSpaceOrTab) {
        const droppedHere = group === "langium" || group === "quadrant"
        await expectKept(
          input.replace("{title}", `${character}%%{x}%%  %% c  `),
          output.replace(
            "{title}",
            `${droppedHere ? "" : character}%%{x}%% %% c`,
          ),
        )
      }
    }
  })
})

// The directives that start a text, after a wide space that is left out or
// before a `;`.
const titleWideBlankLeadingExamples: readonly (readonly [
  string,
  string,
  string,
])[] = [
  [
    "a no-break space before a directive that touches the text of a title of a pie chart",
    'pie\ntitle \u00a0%%{x}%%T\n"a": 1\n',
    'pie\n  title %%{x}%% T\n  "a": 1\n',
  ],
  [
    "a no-break space before two touching directives that touch the text of a title",
    'pie\ntitle \u00a0%%{x}%%%%{y}%%T\n"a": 1\n',
    'pie\n  title %%{x}%% %%{y}%% T\n  "a": 1\n',
  ],
  [
    "a no-break space between two directives that start the text of an accTitle line",
    'pie\naccTitle: %%{x}%%\u00a0%%{y}%%T\n"a": 1\n',
    'pie\n  accTitle: %%{x}%% %%{y}%% T\n  "a": 1\n',
  ],
  [
    "a no-break space before a directive that touches the text of an accDescr line",
    'pie\naccDescr: \u00a0%%{x}%%T\n"a": 1\n',
    'pie\n  accDescr: %%{x}%% T\n  "a": 1\n',
  ],
  [
    "a no-break space before a directive that touches the text of a title of a quadrant chart",
    "quadrantChart\ntitle \u00a0%%{x}%%T\nx-axis L --> R\n",
    "quadrantChart\n  title %%{x}%% T\n  x-axis L --> R\n",
  ],
  [
    "a no-break space before a directive that touches the text of an accTitle line of a use case diagram",
    "usecase-beta\naccTitle: \u00a0%%{x}%%T\nactor a\n",
    "usecase-beta\n  accTitle: %%{x}%% T\n  actor a\n",
  ],
  [
    "a no-break space before a directive that a `;` touches in a title",
    'pie\ntitle \u00a0%%{x}%%;T\n"a": 1\n',
    'pie\n  title %%{x}%%;T\n  "a": 1\n',
  ],
  [
    "a `;` that touches a directive that starts a title",
    'pie\ntitle %%{x}%%;T\n"a": 1\n',
    'pie\n  title %%{x}%%;T\n  "a": 1\n',
  ],
  [
    "a no-break space before a directive after a `TITLE` keyword of a Gantt chart",
    "gantt\nTITLE \u00a0%%{init: {}}%%%% c\n",
    "gantt\n  title \u00a0%%{init: {}}%%%% c\n",
  ],
]

describe("the directives that start a text, beside a no-break space or a `;`", () => {
  it.each(titleWideBlankLeadingExamples)(
    "prints %s",
    async (_name, input, output) => {
      await expectKept(input, output)
    },
  )
})

/** What a last directive that holds a line break or a `;` leaves of the spaces after it (docs/compatibility.md, Texts after a keyword that are drawn the same). */
describe("a last directive that holds a line break", () => {
  it("a title whose last directive holds a line break, with spaces after it, in each type", async () => {
    for (const { input, output } of titleTypes) {
      const written = "T  %%{init: {\n}}%%  "
      const printed = "T %%{init: {\n}}%%"
      expect(await formatMermaid(input.replace("{title}", written))).toBe(
        output.replace("{title}", printed),
      )
    }
  })

  it("a card of a kanban board and a node of a mindmap whose last directive holds a line break, with spaces after it", async () => {
    const written = "%%{init: {\n}}%%  "
    for (const [input, output] of [
      [
        `kanban\n  S\n    A[x] ${written}\n`,
        "kanban\n  S\n    A[x] %%{init: {\n}}%%\n",
      ],
      [
        `mindmap\n  root\n    a ${written}\n`,
        `mindmap\n  root\n    a ${written}\n`,
      ],
      [
        `mindmap\n  root\n    a[t] ${written}\n`,
        "mindmap\n  root\n    a[t] %%{init: {\n}}%%\n",
      ],
    ])
      expect(await formatMermaid(input)).toBe(output)
  })

  it("a title whose last directive holds a semicolon, with spaces after it, in each group", async () => {
    for (const { input, output } of titleTypesOfEachGroup) {
      const written = "T  %%{init: {a;b}}%%  "
      const printed = "T %%{init: {a;b}}%%"
      await expectKept(
        input.replace("{title}", written),
        output.replace("{title}", printed),
      )
    }
  })
})

/**
 * What a directive of the line that holds a line break, a `;`, both, or a
 * U+2028 leaves of the spaces around the directives, for each text of the list
 * in docs/compatibility.md, Directives that hold a line break or a semicolon:
 * the line as written (`written`), as without such a directive (`without`),
 * as written without the spaces and tabs at its end (`trimmed`), a form of its
 * own, or `null` for a form that no row states.
 */
const directiveHoldingColumns = [
  ["T  {d}", "%%{init: {\n}}%%", 0],
  ["T  {d}", "%%{init: {a;b}}%%", 0],
  ["T  {d}", "%%{init: {\u2028}}%%", 0],
  ["T  {d}  ", "%%{init: {\n}}%%", 1],
  ["T  {d}  ", "%%{init: {a;b}}%%", 1],
  ["T  {d}  ", "%%{init: {a;\nb}}%%", 1],
  ["T  {d}  ", "%%{init: {\u2028}}%%", 1],
  ["{d}  T  ", "%%{init: {\n}}%%", 2],
  ["{d}  T  ", "%%{init: {a;b}}%%", 2],
  ["{d}  T  ", "%%{init: {a;\nb}}%%", 2],
  ["T  {d}  %% c  ", "%%{init: {\n}}%%", 3],
  ["T  {d}  %% c  ", "%%{init: {a;b}}%%", 3],
  ["T  {d}%% c", "%%{init: {\n}}%%", 4],
  ["T  {d}%% c", "%%{init: {a;b}}%%", 4],
  ["{d}T  ", "%%{init: {a;b}}%%", 5],
  ["{d}T  ", "%%{init: {a;\nb}}%%", 5],
] as const

const directiveHoldingRows: readonly (readonly (string | null)[])[] = [
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "trimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "spacedTrimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "trimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "spacedTrimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "trimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "trimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "spacedTrimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "rejected",
    "without",
    "without",
    "without",
    "rejected",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    null,
    null,
    null,
    null,
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    null,
    null,
    null,
    null,
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "rejected",
    "without",
    "without",
    "without",
    "rejected",
    "written",
    "written",
    "written",
    "without",
    "without",
    "without",
    "without",
    "written",
    "written",
  ],
  [
    "written",
    "written",
    "rejected",
    "written",
    "written",
    "written",
    "rejected",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "rejected",
    "without",
    "without",
    "without",
    "rejected",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "written",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    null,
    null,
    null,
    null,
    "without",
    "without",
  ],
  // the bare node of a mindmap, the directive alone
  [
    "without",
    "without",
    "rejected",
    "written",
    "written",
    "written",
    "rejected",
    "written",
    "written",
    "written",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "spacedTrimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "spacedTrimmed",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "spaced",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
  [
    "without",
    "without",
    "spaced",
    null,
    null,
    null,
    null,
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
    "without",
  ],
]

const directiveHoldingKinds: readonly (readonly [
  string,
  number,
  boolean,
  string,
  string,
  string,
  string,
  readonly [string, string, string, string, string, string],
])[] = [
  [
    "the title of a pie chart with a directive that holds a line break or a semicolon",
    17,
    false,
    'pie\ntitle {line}\n"a": 1\n',
    'pie\n  title {line}\n  "a": 1\n',
    'pie\n  title {line}\n  "a": 1\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a pie chart with a directive that holds a line break or a semicolon",
    0,
    false,
    'pie\naccTitle: {line}\n"a": 1\n',
    'pie\n  accTitle: {line}\n  "a": 1\n',
    'pie\n  accTitle: {line}\n  "a": 1\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a pie chart with a directive that holds a line break or a semicolon",
    17,
    false,
    'pie\naccDescr: {line}\n"a": 1\n',
    'pie\n  accDescr: {line}\n  "a": 1\n',
    'pie\n  accDescr: {line}\n  "a": 1\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a radar chart with a directive that holds a line break or a semicolon",
    17,
    false,
    "radar-beta\ntitle {line}\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  title {line}\n  axis a, b\n  curve c {1, 2}\n",
    "radar-beta\n  title {line}\n  axis a, b\n  curve c {1, 2}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a radar chart with a directive that holds a line break or a semicolon",
    17,
    false,
    "radar-beta\naccTitle: {line}\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  accTitle: {line}\n  axis a, b\n  curve c {1, 2}\n",
    "radar-beta\n  accTitle: {line}\n  axis a, b\n  curve c {1, 2}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a radar chart with a directive that holds a line break or a semicolon",
    17,
    false,
    "radar-beta\naccDescr: {line}\naxis a, b\ncurve c{1, 2}\n",
    "radar-beta\n  accDescr: {line}\n  axis a, b\n  curve c {1, 2}\n",
    "radar-beta\n  accDescr: {line}\n  axis a, b\n  curve c {1, 2}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a packet diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    'packet-beta\ntitle {line}\n0-7: "x"\n',
    'packet-beta\n  title {line}\n  0-7: "x"\n',
    'packet-beta\n  title {line}\n  0-7: "x"\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a packet diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    'packet-beta\naccTitle: {line}\n0-7: "x"\n',
    'packet-beta\n  accTitle: {line}\n  0-7: "x"\n',
    'packet-beta\n  accTitle: {line}\n  0-7: "x"\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a packet diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    'packet-beta\naccDescr: {line}\n0-7: "x"\n',
    'packet-beta\n  accDescr: {line}\n  0-7: "x"\n',
    'packet-beta\n  accDescr: {line}\n  0-7: "x"\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of an architecture diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "architecture-beta\ntitle {line}\nservice a(server)[A]\n",
    "architecture-beta\n  title {line}\n  service a(server)[A]\n",
    "architecture-beta\n  title {line}\n  service a(server)[A]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of an architecture diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "architecture-beta\naccTitle: {line}\nservice a(server)[A]\n",
    "architecture-beta\n  accTitle: {line}\n  service a(server)[A]\n",
    "architecture-beta\n  accTitle: {line}\n  service a(server)[A]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of an architecture diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "architecture-beta\naccDescr: {line}\nservice a(server)[A]\n",
    "architecture-beta\n  accDescr: {line}\n  service a(server)[A]\n",
    "architecture-beta\n  accDescr: {line}\n  service a(server)[A]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a gitGraph with a directive that holds a line break or a semicolon",
    17,
    false,
    "gitGraph\ntitle {line}\ncommit\n",
    "gitGraph\n  title {line}\n  commit\n",
    "gitGraph\n  title {line}\n  commit\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a gitGraph with a directive that holds a line break or a semicolon",
    0,
    false,
    "gitGraph\naccTitle: {line}\ncommit\n",
    "gitGraph\n  accTitle: {line}\n  commit\n",
    "gitGraph\n  accTitle: {line}\n  commit\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a gitGraph with a directive that holds a line break or a semicolon",
    17,
    false,
    "gitGraph\naccDescr: {line}\ncommit\n",
    "gitGraph\n  accDescr: {line}\n  commit\n",
    "gitGraph\n  accDescr: {line}\n  commit\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a cynefin diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "cynefin-beta\ntitle {line}\n",
    "cynefin-beta\n  title {line}\n",
    "cynefin-beta\n  title {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a cynefin diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "cynefin-beta\naccTitle: {line}\n",
    "cynefin-beta\n  accTitle: {line}\n",
    "cynefin-beta\n  accTitle: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a cynefin diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "cynefin-beta\naccDescr: {line}\n",
    "cynefin-beta\n  accDescr: {line}\n",
    "cynefin-beta\n  accDescr: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a treemap with a directive that holds a line break or a semicolon",
    17,
    false,
    'treemap-beta\ntitle {line}\n"A": 1\n',
    'treemap\ntitle {line}\n  "A": 1\n',
    'treemap\ntitle {line}\n  "A": 1\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a treemap with a directive that holds a line break or a semicolon",
    17,
    false,
    'treemap-beta\naccTitle: {line}\n"A": 1\n',
    'treemap\naccTitle: {line}\n  "A": 1\n',
    'treemap\naccTitle: {line}\n  "A": 1\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a treemap with a directive that holds a line break or a semicolon",
    17,
    false,
    'treemap-beta\naccDescr: {line}\n"A": 1\n',
    'treemap\naccDescr: {line}\n  "A": 1\n',
    'treemap\naccDescr: {line}\n  "A": 1\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a treeView with a directive that holds a line break or a semicolon",
    17,
    false,
    "treeView-beta\ntitle {line}\nroot\n",
    "treeView-beta\n  title {line}\n  root\n",
    "treeView-beta\n  title {line}\n  root\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a treeView with a directive that holds a line break or a semicolon",
    17,
    false,
    "treeView-beta\naccTitle: {line}\nroot\n",
    "treeView-beta\n  accTitle: {line}\n  root\n",
    "treeView-beta\n  accTitle: {line}\n  root\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a treeView with a directive that holds a line break or a semicolon",
    17,
    false,
    "treeView-beta\naccDescr: {line}\nroot\n",
    "treeView-beta\n  accDescr: {line}\n  root\n",
    "treeView-beta\n  accDescr: {line}\n  root\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of an info diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "info\ntitle {line}\n",
    "info\n  title {line}\n",
    "info\n  title {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of an info diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "info\naccTitle: {line}\n",
    "info\n  accTitle: {line}\n",
    "info\n  accTitle: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of an info diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    "info\naccDescr: {line}\n",
    "info\n  accDescr: {line}\n",
    "info\n  accDescr: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a Wardley map with a directive that holds a line break or a semicolon",
    17,
    false,
    "wardley-beta\ntitle {line}\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title {line}\n  component A [0.5, 0.5]\n",
    "wardley-beta\n  title {line}\n  component A [0.5, 0.5]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a railroad diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    'railroad-abnf-beta\ntitle {line}\nr="a";\n',
    'railroad-abnf-beta\n  title {line}\n  r = "a";\n',
    'railroad-abnf-beta\n  title {line}\n  r = "a";\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a Wardley map with a directive that holds a line break or a semicolon",
    17,
    false,
    "wardley-beta\naccTitle: {line}\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  accTitle: {line}\n  component A [0.5, 0.5]\n",
    "wardley-beta\n  accTitle: {line}\n  component A [0.5, 0.5]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a Wardley map with a directive that holds a line break or a semicolon",
    17,
    false,
    "wardley-beta\naccDescr: {line}\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  accDescr: {line}\n  component A [0.5, 0.5]\n",
    "wardley-beta\n  accDescr: {line}\n  component A [0.5, 0.5]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a railroad diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    'railroad-abnf-beta\naccTitle: {line}\nr="a";\n',
    'railroad-abnf-beta\n  accTitle: {line}\n  r = "a";\n',
    'railroad-abnf-beta\n  accTitle: {line}\n  r = "a";\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a railroad diagram with a directive that holds a line break or a semicolon",
    17,
    false,
    'railroad-abnf-beta\naccDescr: {line}\nr="a";\n',
    'railroad-abnf-beta\n  accDescr: {line}\n  r = "a";\n',
    'railroad-abnf-beta\n  accDescr: {line}\n  r = "a";\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%% %% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a quadrant chart with a directive that holds a line break or a semicolon",
    3,
    false,
    "quadrantChart\ntitle {line}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    "quadrantChart\n  title {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the description of a task of a user journey with a directive that holds a line break or a semicolon",
    15,
    false,
    "journey\nsection s\n{line}\n",
    "journey\n  section s\n    {line}\n",
    "journey\n  section s\n    {line}\n",
    " : 5: Me",
    [
      "T %%{x}%%: 5: Me",
      "T  %%{x}%%   : 5: Me",
      "%%{x}%% T   : 5: Me",
      "T  %%{x}%%  %% c   : 5: Me",
      "T  %%{x}%%%% c : 5: Me",
      "%%{x}%%T   : 5: Me",
    ],
  ],
  [
    "the accTitle: of a quadrant chart with a directive that holds a line break or a semicolon",
    4,
    false,
    "quadrantChart\naccTitle: {line}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  accTitle: {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    "quadrantChart\n  accTitle: {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a quadrant chart with a directive that holds a line break or a semicolon",
    1,
    false,
    "quadrantChart\naccDescr: {line}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  accDescr: {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    "quadrantChart\n  accDescr: {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a Gantt chart with a directive that holds a line break or a semicolon",
    4,
    false,
    "gantt\naccTitle: {line}\n",
    "gantt\n  accTitle: {line}\n",
    "gantt\n  accTitle: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a Gantt chart with a directive that holds a line break or a semicolon",
    1,
    false,
    "gantt\naccDescr: {line}\n",
    "gantt\n  accDescr: {line}\n",
    "gantt\n  accDescr: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a user journey with a directive that holds a line break or a semicolon",
    4,
    false,
    "journey\naccTitle: {line}\n",
    "journey\n  accTitle: {line}\n",
    "journey\n  accTitle: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a user journey with a directive that holds a line break or a semicolon",
    1,
    false,
    "journey\naccDescr: {line}\n",
    "journey\n  accDescr: {line}\n",
    "journey\n  accDescr: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a timeline with a directive that holds a line break or a semicolon",
    1,
    false,
    "timeline\naccTitle: {line}\n",
    "timeline\n  accTitle: {line}\n",
    "timeline\n  accTitle: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a timeline with a directive that holds a line break or a semicolon",
    1,
    false,
    "timeline\naccDescr: {line}\n",
    "timeline\n  accDescr: {line}\n",
    "timeline\n  accDescr: {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a sequence diagram with a directive that holds a line break or a semicolon",
    4,
    false,
    "sequenceDiagram\naccTitle: {line}\nA->>B: x\n",
    "sequenceDiagram\n  accTitle: {line}\n  A ->> B: x\n",
    "sequenceDiagram\n  accTitle: {line}\n  A ->> B: x\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a sequence diagram with a directive that holds a line break or a semicolon",
    1,
    false,
    "sequenceDiagram\naccDescr: {line}\nA->>B: x\n",
    "sequenceDiagram\n  accDescr: {line}\n  A ->> B: x\n",
    "sequenceDiagram\n  accDescr: {line}\n  A ->> B: x\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accTitle: of a C4 diagram with a directive that holds a line break or a semicolon",
    1,
    false,
    'C4Context\naccTitle: {line}\nPerson(a,"A")\n',
    'C4Context\n  accTitle: {line}\n  Person(a, "A")\n',
    'C4Context\n  accTitle: {line}\n  Person(a, "A")\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a C4 diagram with a directive that holds a line break or a semicolon",
    1,
    false,
    'C4Context\naccDescr: {line}\nPerson(a,"A")\n',
    'C4Context\n  accDescr: {line}\n  Person(a, "A")\n',
    'C4Context\n  accDescr: {line}\n  Person(a, "A")\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "a last event of a timeline with a directive that holds a line break or a semicolon",
    1,
    false,
    "timeline\n2020 : {line}\n",
    "timeline\n  2020 : {line}\n",
    "timeline\n  2020 : {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a Gantt chart with a directive that holds a line break or a semicolon",
    18,
    false,
    "gantt\ntitle {line}\n",
    "gantt\n  title {line}\n",
    "gantt\n  title {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a user journey with a directive that holds a line break or a semicolon",
    18,
    false,
    "journey\ntitle {line}\n",
    "journey\n  title {line}\n",
    "journey\n  title {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a timeline with a directive that holds a line break or a semicolon",
    18,
    false,
    "timeline\ntitle {line}\n",
    "timeline\n  title {line}\n",
    "timeline\n  title {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a sequence diagram with a directive that holds a line break or a semicolon",
    18,
    false,
    "sequenceDiagram\ntitle {line}\nA->>B: x\n",
    "sequenceDiagram\n  title {line}\n  A ->> B: x\n",
    "sequenceDiagram\n  title {line}\n  A ->> B: x\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the date format of a Gantt chart with a directive that holds a line break or a semicolon",
    5,
    false,
    "gantt\ndateFormat {line}\n",
    "gantt\n  dateFormat {line}\n",
    "gantt\n  dateFormat {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the axis format of a Gantt chart with a directive that holds a line break or a semicolon",
    1,
    false,
    "gantt\naxisFormat {line}\n",
    "gantt\n  axisFormat {line}\n",
    "gantt\n  axisFormat {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a Venn diagram with a directive that holds a line break or a semicolon",
    6,
    false,
    "venn-beta\ntitle {line}\nset A\n",
    "venn-beta\n  title {line}\n  set A\n",
    "venn-beta\n  title {line}\n  set A\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the title of a C4 diagram with a directive that holds a line break or a semicolon",
    19,
    false,
    'C4Context\ntitle {line}\nPerson(a,"A")\n',
    'C4Context\n  title {line}\n  Person(a, "A")\n',
    'C4Context\n  title {line}\n  Person(a, "A")\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescription of a C4 diagram with a directive that holds a line break or a semicolon",
    1,
    false,
    'C4Context\naccDescription {line}\nPerson(a,"A")\n',
    'C4Context\n  accDescription {line}\n  Person(a, "A")\n',
    'C4Context\n  accDescription {line}\n  Person(a, "A")\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c  ",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "a node of a mindmap after a shape, the directive alone with a directive that holds a line break or a semicolon",
    8,
    true,
    "mindmap\n  root\n    a[t] {line}\n",
    "mindmap\n  root\n    a[t] {line}\n",
    "mindmap\n  root\n    a[t] {line}\n",
    "",
    [
      "%%{x}%%",
      "%%{x}%%",
      "%%{x}%%",
      "%%{x}%% %% c",
      "%%{x}%% %% c",
      "%%{x}%%",
    ],
  ],
  [
    "the accTitle: of a use case diagram with a directive that holds a line break or a semicolon",
    9,
    false,
    "usecase-beta\naccTitle: {line}\nactor a\n",
    "usecase-beta\n  accTitle: {line}\n  actor a\n",
    "usecase-beta\n  accTitle: {line}\n  actor a\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the accDescr: of a use case diagram with a directive that holds a line break or a semicolon",
    20,
    false,
    "usecase-beta\naccDescr: {line}\nactor a\n",
    "usecase-beta\n  accDescr: {line}\n  actor a\n",
    "usecase-beta\n  accDescr: {line}\n  actor a\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "the text of an ishikawa literal with a directive that holds a line break or a semicolon",
    22,
    false,
    "ishikawa\n  R\n    {line}\n",
    "ishikawa\n  R\n    {line}\n",
    "ishikawa\n  R\n  {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%%  T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%%T",
    ],
  ],
  [
    "the text of a treeView node with a directive that holds a line break or a semicolon",
    10,
    false,
    "treeView-beta\nR\n  {line}\n",
    "treeView-beta\n  R\n    {line}\n",
    "treeView-beta\n  R\n  {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%%  T",
      "T  %%{x}%%  %% c",
      "T  %%{x}%%%% c",
      "%%{x}%%T",
    ],
  ],
  [
    "the text of a mindmap node with a directive that holds a line break or a semicolon",
    11,
    false,
    "mindmap\n  root\n    {line}\n",
    "mindmap\n  root\n    {line}\n",
    "mindmap\n  root\n    {line}\n",
    "",
    [
      "T  %%{x}%%",
      "T  %%{x}%%  ",
      "%%{x}%% T  ",
      "T  %%{x}%%  %% c  ",
      "T  %%{x}%%%% c",
      "%%{x}%% T  ",
    ],
  ],
  [
    "the text of a kanban card with a directive that holds a line break or a semicolon",
    12,
    false,
    "kanban\n  S\n    {line}\n",
    "kanban\n  S\n    {line}\n",
    "kanban\n  S\n  {line}\n",
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%%  T  ",
      "T  %%{x}%%  %% c  ",
      "T  %%{x}%%%% c",
      "%%{x}%%T  ",
    ],
  ],
  [
    "the second description of a state alias with a directive that holds a line break or a semicolon",
    21,
    false,
    'stateDiagram-v2\nstate "d" as A : {line}\n',
    'stateDiagram-v2\n  state "d" as A : {line}\n',
    'stateDiagram-v2\n  state "d" as A : {line}\n',
    "",
    [
      "T %%{x}%%",
      "T %%{x}%%",
      "%%{x}%% T",
      "T %%{x}%% %% c",
      "T %%{x}%%%% c",
      "%%{x}%% T",
    ],
  ],
  [
    "a card of a kanban board, the directive alone with a directive that holds a line break or a semicolon",
    14,
    true,
    "kanban\n  S\n    A[x] {line}\n",
    "kanban\n  S\n    A[x] {line}\n",
    "kanban\n  S\n    A[x] {line}\n",
    "",
    [
      "%%{x}%%",
      "%%{x}%%",
      "%%{x}%%",
      "%%{x}%%  %% c",
      "%%{x}%% %% c",
      "%%{x}%%",
    ],
  ],
  [
    "a bare node of a mindmap, the directive alone with a directive that holds a line break or a semicolon",
    16,
    true,
    "mindmap\n  root\n    a {line}\n",
    "mindmap\n  root\n    a {line}\n",
    "mindmap\n  root\n    a {line}\n",
    "",
    [
      "%%{x}%%",
      "%%{x}%%",
      "%%{x}%%",
      "%%{x}%%  %% c  ",
      "%%{x}%%%% c",
      "%%{x}%%",
    ],
  ],
]

/**
 * The statement that follows the line of each text of the table above whose
 * line is the last of the text, as written and as printed (an info diagram has
 * none: mermaid.js rejects a `showInfo` after a title or an accessibility
 * line).
 */
const statementAfterTheDirectiveHoldingLine: ReadonlyMap<
  string,
  readonly [string, string]
> = new Map([
  ["cynefin-beta\ntitle {line}\n", ['complex "a"\n', '  complex\n    "a"\n']],
  [
    "cynefin-beta\naccTitle: {line}\n",
    ['complex "a"\n', '  complex\n    "a"\n'],
  ],
  [
    "cynefin-beta\naccDescr: {line}\n",
    ['complex "a"\n', '  complex\n    "a"\n'],
  ],
  ["gantt\naccTitle: {line}\n", ["section s\n", "  section s\n"]],
  ["gantt\naccDescr: {line}\n", ["section s\n", "  section s\n"]],
  ["journey\naccTitle: {line}\n", ["section s\n", "  section s\n"]],
  ["journey\naccDescr: {line}\n", ["section s\n", "  section s\n"]],
  ["timeline\naccTitle: {line}\n", ["section s\n", "  section s\n"]],
  ["timeline\naccDescr: {line}\n", ["section s\n", "  section s\n"]],
  ["timeline\n2020 : {line}\n", ["2021 : e\n", "  2021 : e\n"]],
  ["gantt\ntitle {line}\n", ["section s\n", "  section s\n"]],
  ["journey\ntitle {line}\n", ["section s\n", "  section s\n"]],
  ["timeline\ntitle {line}\n", ["section s\n", "  section s\n"]],
  ["gantt\ndateFormat {line}\n", ["section s\n", "  section s\n"]],
  ["gantt\naxisFormat {line}\n", ["section s\n", "  section s\n"]],
  ["mindmap\n  root\n    a[t] {line}\n", ["    b\n", "    b\n"]],
  ["ishikawa\n  R\n    {line}\n", ["    S\n", "    S\n"]],
  ["treeView-beta\nR\n  {line}\n", ["  S\n", "    S\n"]],
  ["mindmap\n  root\n    {line}\n", ["    b\n", "    b\n"]],
  ["kanban\n  S\n    {line}\n", ["    B[y]\n", "    B[y]\n"]],
  ['stateDiagram-v2\nstate "d" as A : {line}\n', ["A --> B\n", "  A --> B\n"]],
  ["kanban\n  S\n    A[x] {line}\n", ["    B[y]\n", "    B[y]\n"]],
  ["mindmap\n  root\n    a {line}\n", ["    b\n", "    b\n"]],
  ["journey\nsection s\n{line}\n", ["u: 5: Me\n", "    u: 5: Me\n"]],
])

/**
 * Formats each form of a text of the table of docs/compatibility.md, Directives
 * that hold a line break or a semicolon, as the table gives, with the statement
 * after its line where it has one.
 */
async function expectDirectiveHoldingKind(
  [
    name,
    row,
    alone,
    input,
    output,
    outputAtTheStart,
    suffix,
    plain,
  ]: (typeof directiveHoldingKinds)[number],
  statement: readonly [string, string],
): Promise<void> {
  for (const [
    index,
    [form, directive, plainIndex],
  ] of directiveHoldingColumns.entries()) {
    const cell = directiveHoldingRows[row]?.[index]
    if (cell === null || cell === undefined || cell === "rejected") continue
    for (const held of directive.includes("\u2028")
      ? [directive, directive.replace("\u2028", "\u2029")]
      : [directive]) {
      const written =
        (alone ? form.replace("T  ", "") : form).replace("{d}", held) + suffix
      const without = plain[plainIndex]?.replace("%%{x}%%", held) ?? ""
      let printed = cell
      if (cell === "written") printed = written
      else if (cell === "without") printed = without
      else if (cell === "spaced") printed = written.replace("T  ", "T ")
      else if (cell === "trimmed")
        printed = withoutSpacesAndTabsAtTheEnd(written)
      else if (cell.startsWith("L:")) printed = cell.slice(2)
      else if (cell === "spacedTrimmed")
        printed = withoutSpacesAndTabsAtTheEnd(written.replace("T  ", "T "))
      await expectKept(
        input.replace("{line}", written) + statement[0],
        (plainIndex === 2 ? outputAtTheStart : output).replace(
          "{line}",
          withSpaceBeforeComment(name, printed),
        ) + statement[1],
      )
    }
  }
}

describe("a directive that holds a line break or a semicolon", () => {
  it.each(directiveHoldingKinds)("prints %s", async (...kind) => {
    await expectDirectiveHoldingKind(kind, ["", ""])
  })

  it("a directive that holds a line break or a semicolon, with a statement after the line", async () => {
    for (const kind of directiveHoldingKinds) {
      const statement = statementAfterTheDirectiveHoldingLine.get(kind[3])
      if (statement === undefined) continue
      await expectDirectiveHoldingKind(kind, statement)
    }
  })
})

const directivePositionKinds: readonly (readonly [
  string,
  number,
  string,
  string,
  readonly [string, string, string, string],
])[] = [
  [
    "the title of a pie chart with a directive that holds a line break or a semicolon, wherever the directive stands",
    17,
    'pie\ntitle {line}\n"a": 1\n',
    'pie\n  title {line}\n  "a": 1\n',
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the title of a Wardley map with a directive that holds a line break or a semicolon, wherever the directive stands",
    17,
    "wardley-beta\ntitle {line}\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  title {line}\n  component A [0.5, 0.5]\n",
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the accTitle: of a Wardley map with a directive that holds a line break or a semicolon, wherever the directive stands",
    17,
    "wardley-beta\naccTitle: {line}\ncomponent A [0.5, 0.5]\n",
    "wardley-beta\n  accTitle: {line}\n  component A [0.5, 0.5]\n",
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the title of a quadrant chart with a directive that holds a line break or a semicolon, wherever the directive stands",
    3,
    "quadrantChart\ntitle {line}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  title {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the accTitle: of a quadrant chart with a directive that holds a line break or a semicolon, wherever the directive stands",
    4,
    "quadrantChart\naccTitle: {line}\nx-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]\n",
    "quadrantChart\n  accTitle: {line}\n  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the title of a Gantt chart with a directive that holds a line break or a semicolon, wherever the directive stands",
    5,
    "gantt\ntitle {line}\n",
    "gantt\n  title {line}\n",
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the title of a Venn diagram with a directive that holds a line break or a semicolon, wherever the directive stands",
    6,
    "venn-beta\ntitle {line}\nset A\n",
    "venn-beta\n  title {line}\n  set A\n",
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the title of a C4 diagram with a directive that holds a line break or a semicolon, wherever the directive stands",
    7,
    'C4Context\ntitle {line}\nPerson(a,"A")\n',
    'C4Context\n  title {line}\n  Person(a, "A")\n',
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the accDescription of a C4 diagram with a directive that holds a line break or a semicolon, wherever the directive stands",
    7,
    'C4Context\naccDescription {line}\nPerson(a,"A")\n',
    'C4Context\n  accDescription {line}\n  Person(a, "A")\n',
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
  [
    "the text of a mindmap node with a directive that holds a line break or a semicolon, wherever the directive stands",
    11,
    "mindmap\n  root\n    {line}\n",
    "mindmap\n  root\n    {line}\n",
    [
      "T  %%{x}%%  %%{y}%%  ",
      "T  %%{y}%%  %%{x}%%  ",
      "T  %%{x}%%\t",
      "T  %%{y}%%  %%{x}%%",
    ],
  ],
  [
    "the second description of a state alias with a directive that holds a line break or a semicolon, wherever the directive stands",
    13,
    'stateDiagram-v2\nstate "d" as A : {line}\n',
    'stateDiagram-v2\n  state "d" as A : {line}\n',
    [
      "T %%{x}%% %%{y}%%",
      "T %%{y}%% %%{x}%%",
      "T %%{x}%%",
      "T %%{y}%% %%{x}%%",
    ],
  ],
]

/** The position of the directive among the directives of the line, and a tab in place of the spaces after it, give what the first form of its row gives. */
describe("a directive that holds a line break or a semicolon, wherever it stands", () => {
  it.each(directivePositionKinds)(
    "prints %s",
    async (_name, row, input, output, plain) => {
      const forms = [
        "T  {d}  {p}  ",
        "T  {p}  {d}  ",
        "T  {d}\t",
        "T  {p}  {d}",
      ] as const
      const directives = [
        ["%%{init: {\n}}%%", 3, 0],
        ["%%{init: {a;b}}%%", 4, 1],
      ] as const
      for (const [directive, afterColumn, nothingAfterColumn] of directives) {
        for (const [index, form] of forms.entries()) {
          const cell =
            directiveHoldingRows[row]?.[
              index === 3 ? nothingAfterColumn : afterColumn
            ]
          if (cell === null || cell === undefined) continue
          const written = form
            .replace("{d}", directive)
            .replace("{p}", "%%{y}%%")
          const without = plain[index]?.replace("%%{x}%%", directive) ?? ""
          const printed = cell === "written" ? written : without
          await expectKept(
            input.replace("{line}", written),
            output.replace("{line}", printed),
          )
        }
      }
    },
  )
})

/**
 * The statement right after a title that stays as written, as the printer
 * writes it: its first line as written, the other lines indented.
 */
function statementAfterTheTitleLine(statement: string): string {
  const [first, ...rest] = statement.split("\n")
  return `${[first, ...rest.map((line) => `  ${line}`)].join("\n")}\n`
}

/**
 * The diagram types that have a title, each with the group that the table of
 * docs/compatibility.md, Texts after a keyword that are drawn the same, gives
 * it, a statement, and what the type prints for the statement.
 */
const titleStatementTypes = [
  {
    name: "a pie chart",
    header: "pie",
    printedHeader: "pie",
    indent: "  ",
    statement: '"a": 1',
    printedStatement: '  "a": 1\n',
    group: "langium",
  },
  {
    name: "a radar chart",
    header: "radar-beta",
    printedHeader: "radar-beta",
    indent: "  ",
    statement: "axis a, b\ncurve c {1, 2}",
    printedStatement: "  axis a, b\n  curve c {1, 2}\n",
    group: "langium",
  },
  {
    name: "a packet diagram",
    header: "packet-beta",
    printedHeader: "packet-beta",
    indent: "  ",
    statement: '0-7: "x"',
    printedStatement: '  0-7: "x"\n',
    group: "langium",
  },
  {
    name: "an architecture diagram",
    header: "architecture-beta",
    printedHeader: "architecture-beta",
    indent: "  ",
    statement: "service a(server)[A]",
    printedStatement: "  service a(server)[A]\n",
    group: "langium",
  },
  {
    name: "a gitGraph",
    header: "gitGraph",
    printedHeader: "gitGraph",
    indent: "  ",
    statement: "commit",
    printedStatement: "  commit\n",
    group: "langium",
  },
  {
    name: "a cynefin diagram",
    header: "cynefin-beta",
    printedHeader: "cynefin-beta",
    indent: "  ",
    statement: 'complex "a"',
    printedStatement: '  complex\n    "a"\n',
    group: "langium",
  },
  {
    name: "a treemap",
    header: "treemap-beta",
    printedHeader: "treemap",
    indent: "",
    statement: '"A": 1',
    printedStatement: '  "A": 1\n',
    group: "langium",
  },
  {
    name: "a Wardley map",
    header: "wardley-beta",
    printedHeader: "wardley-beta",
    indent: "  ",
    statement: "component A [0.5, 0.5]",
    printedStatement: "  component A [0.5, 0.5]\n",
    group: "langium",
  },
  {
    name: "a treeView",
    header: "treeView-beta",
    printedHeader: "treeView-beta",
    indent: "  ",
    statement: "root",
    printedStatement: "  root\n",
    group: "treeView",
  },
  {
    name: "an info diagram",
    header: "info",
    printedHeader: "info",
    indent: "  ",
    statement: "showInfo",
    printedStatement: "  showInfo\n",
    group: "langium",
  },
  {
    name: "a railroad diagram",
    header: "railroad-abnf-beta",
    printedHeader: "railroad-abnf-beta",
    indent: "  ",
    statement: 'r="a";',
    printedStatement: '  r = "a";\n',
    group: "langium",
  },
  {
    name: "a quadrant chart",
    header: "quadrantChart",
    printedHeader: "quadrantChart",
    indent: "  ",
    statement: "x-axis L --> R\ny-axis B --> T\nA: [0.5, 0.5]",
    printedStatement: "  x-axis L --> R\n  y-axis B --> T\n  A: [0.5, 0.5]\n",
    group: "quadrant",
  },
  {
    name: "a Gantt chart",
    header: "gantt",
    printedHeader: "gantt",
    indent: "  ",
    statement: "section s",
    printedStatement: "  section s\n",
    group: "other",
  },
  {
    name: "a user journey",
    header: "journey",
    printedHeader: "journey",
    indent: "  ",
    statement: "section s",
    printedStatement: "  section s\n",
    group: "other",
  },
  {
    name: "a timeline",
    header: "timeline",
    printedHeader: "timeline",
    indent: "  ",
    statement: "section s",
    printedStatement: "  section s\n",
    group: "other",
  },
  {
    name: "a sequence diagram",
    header: "sequenceDiagram",
    printedHeader: "sequenceDiagram",
    indent: "  ",
    statement: "A->>B: x",
    printedStatement: "  A ->> B: x\n",
    group: "other",
  },
  {
    name: "a Venn diagram",
    header: "venn-beta",
    printedHeader: "venn-beta",
    indent: "  ",
    statement: "set A",
    printedStatement: "  set A\n",
    group: "other",
  },
  {
    name: "a C4 diagram",
    header: "C4Context",
    printedHeader: "C4Context",
    indent: "  ",
    statement: 'Person(a,"A")',
    printedStatement: '  Person(a, "A")\n',
    group: "other",
  },
] as const

/**
 * What a title of a directive and a comment only, with a U+2028 or a U+2029
 * before the directive, prints by what follows the title (docs/compatibility.md).
 * `moved` says whether each group of types moves the directive and the comment
 * to the next line, which prints the text as if the U+2028 were a line break;
 * `tail` is what follows the title line where the title stays as written, with
 * `{S}` for the printed statement and `{S0}` for it without the indent of its
 * first line (a `null` tail is given by `otherTail` and `c4Tail`). The info
 * diagram rejects a statement after an empty line, a line of spaces, or a line
 * of a directive. A treemap and a treeView reject the text with a line break in
 * place of the U+2028 or U+2029 where no statement follows lines of whitespace
 * (`rejectedAsALineBreak`).
 */
const titleFollowRows = [
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: nothing, or an empty line",
    follows: [
      {
        text: "",
        tail: "",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
      {
        text: "\n",
        tail: "",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: true, other: false },
    oneSpace: true,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: an empty line, then a statement",
    follows: [
      {
        text: "\n{ST}\n",
        tail: "\n{S}",
        rejectedByInfo: true,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a comment line",
    follows: [
      {
        text: "%% z\n",
        tail: null,
        rejectedByInfo: false,
        otherTail: "  %% z\n",
        c4Tail: "%% z\n",
      },
    ],
    moved: { langium: true, treeView: true, quadrant: true, other: false },
    oneSpace: true,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: one comment line or two, then a statement",
    follows: [
      {
        text: "%% z\n{ST}\n",
        tail: "%% z\n{S0}",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
      {
        text: "%% z\n%% w\n{ST}\n",
        tail: "%% z\n%% w\n{S0}",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: false, treeView: false, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a comment line, an empty line, then a statement",
    follows: [
      {
        text: "%% z\n\n{ST}\n",
        tail: "%% z\n\n{S}",
        rejectedByInfo: true,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces",
    follows: [
      {
        text: "   \n",
        tail: "   \n",
        rejectedAsALineBreak: true,
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: true, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces, then a statement",
    follows: [
      {
        text: "   \n{ST}\n",
        tail: "   \n{S}",
        rejectedByInfo: true,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive",
    follows: [
      {
        text: "%%{y}%%\n",
        tail: "%%{y}%%\n",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive, then a statement",
    follows: [
      {
        text: "%%{y}%%\n{ST}\n",
        tail: "%%{y}%%\n{S}",
        rejectedByInfo: true,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive after a space, alone or then a statement",
    follows: [
      {
        text: " %%{y}%%\n",
        tail: " %%{y}%%\n",
        rejectedAsALineBreak: true,
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
      {
        text: " %%{y}%%\n{ST}\n",
        tail: " %%{y}%%\n{S}",
        rejectedByInfo: true,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: true, treeView: true, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive and a comment, with or without a space before it",
    follows: [
      {
        text: "%%{y}%% %% d\n",
        tail: null,
        rejectedByInfo: false,
        otherTail: "  %%{y}%% %% d\n",
        c4Tail: "%%{y}%% %% d\n",
      },
      {
        text: "%%{y}%%%% d\n",
        tail: null,
        rejectedByInfo: false,
        otherTail: "  %%{y}%%%% d\n",
        c4Tail: "%%{y}%%%% d\n",
      },
      {
        text: " %%{y}%% %% d\n",
        tail: null,
        rejectedByInfo: false,
        otherTail: "  %%{y}%% %% d\n",
        c4Tail: " %%{y}%% %% d\n",
      },
    ],
    moved: { langium: true, treeView: true, quadrant: true, other: false },
    oneSpace: true,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive and a comment, then a statement",
    follows: [
      {
        text: "%%{y}%% %% d\n{ST}\n",
        tail: "%%{y}%% %% d\n{S0}",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
      {
        text: "%%{y}%%%% d\n{ST}\n",
        tail: "%%{y}%%%% d\n{S0}",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
      {
        text: " %%{y}%% %% d\n{ST}\n",
        tail: " %%{y}%% %% d\n{S0}",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: false, treeView: false, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
  {
    name: "U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a statement",
    follows: [
      {
        text: "{ST}\n",
        tail: "{S0}",
        rejectedByInfo: false,
        otherTail: null,
        c4Tail: null,
      },
    ],
    moved: { langium: false, treeView: false, quadrant: false, other: false },
    oneSpace: false,
    unstableInATreemap: false,
  },
] as const

describe("a U+2028 or U+2029 before the directive of a title of a directive and a comment only, by what follows the title", () => {
  it.each(titleFollowRows.map((row) => [row.name, row] as const))(
    "%s",
    async (_name, row) => {
      for (const type of titleStatementTypes) {
        for (const character of ["\u2028", "\u2029"]) {
          // The U+2028 or U+2029 has a space after it, or none.
          for (const gap of [" ", ""]) {
            for (const touching of [true, false]) {
              for (const follow of row.follows) {
                const written = touching ? "%%{x}%%%% c" : "%%{x}%%  %% c  "
                const input = `${type.header}\ntitle ${character}${gap}${written}\n${follow.text.replace("{statement}", type.statement).replace("{ST}", type.statement)}`
                if (type.name === "an info diagram" && follow.rejectedByInfo) {
                  await expect(formatMermaid(input)).rejects.toThrow(
                    "Unexpected token",
                  )
                  continue
                }
                // A treemap with spaces before the comment prints these rows
                // one way the first time and another the second time: no form
                // is given.
                if (
                  type.name === "a treemap" &&
                  !touching &&
                  row.unstableInATreemap
                )
                  continue
                const isC4 = type.name === "a C4 diagram"
                let expected: string
                if (row.moved[type.group]) {
                  // The moved form prints the text as if the U+2028 were a line break.
                  // A treeView indents the line of the directive and the comment
                  // (docs/treeview.md, Comments).
                  expected =
                    (type.name === "a treemap" || type.name === "a treeView") &&
                    "rejectedAsALineBreak" in follow
                      ? `${type.printedHeader}\n${type.indent}title\n${type.name === "a treeView" ? type.indent : ""}${touching && type.name === "a treeView" ? "%%{x}%%%% c" : "%%{x}%% %% c"}\n${follow.text.includes("%%{y}%%") ? "%%{y}%%\n" : ""}`
                      : await formatMermaid(
                          input.replace(` ${character}${gap}`, "\n"),
                        )
                } else {
                  const tail =
                    (isC4 ? follow.c4Tail : null) ??
                    follow.tail ??
                    follow.otherTail ??
                    (() => {
                      throw new Error("no tail")
                    })()
                  // The types of the last group but a C4 diagram print one space
                  // before the comment, after spaces or touching, where the text
                  // ends after the line (docs/compatibility.md).
                  const oneSpace =
                    type.group === "other" && !isC4 && row.oneSpace
                  // The Langium types leave out the blanks at the end of the line.
                  const trimmed =
                    type.group === "langium" || type.group === "treeView"
                      ? withoutSpacesAndTabsAtTheEnd(written)
                      : written
                  // The Langium types print one space before a comment after
                  // spaces. So do the other types but a quadrant chart and a C4
                  // diagram where a line of spaces ends the text.
                  const printsOneSpace =
                    type.group === "langium" ||
                    (row.name.endsWith(": a line of spaces") &&
                      type.group !== "quadrant" &&
                      !isC4)
                  const kept = printsOneSpace
                    ? trimmed.replace("%%{x}%%  %% c", "%%{x}%% %% c")
                    : trimmed
                  const printedTail = tail
                    .replace("{S0}", statementAfterTheTitleLine(type.statement))
                    .replace("{S}", type.printedStatement)
                  expected = `${type.printedHeader}\n${type.indent}title ${character}${gap}${oneSpace ? "%%{x}%% %% c" : kept}\n${
                    oneSpace
                      ? printedTail.replace("%%%% d", "%% %% d")
                      : printedTail
                  }`
                }
                const output = await formatMermaid(input)
                expect(output).toBe(expected)
                expect(await formatMermaid(output)).toBe(output)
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
            }
          }
        }
      }
    },
  )
})

/**
 * A U+2028 or U+2029 around a directive that ends the text of a title and of an
 * `accTitle:` or `accDescr:` line of the Langium types (docs/compatibility.md,
 * Texts after a keyword that are drawn the same, and A comment line after
 * U+2028 or U+2029). A radar chart, the representative of the group, holds the
 * cases: it holds every row of the two tables above with a statement after the
 * line, and the cases below add the rows with the text ending after the line,
 * the U+2029 before a directive, and the comment line by what follows it. Every
 * other type of the group holds one row of each table.
 */
const langiumTypesButRadar = titleTypes.filter(
  ({ group, name }) => group === "langium" && name !== "a radar chart",
)

describe.each(langiumTypesButRadar)(
  "a U+2028 before a directive that ends a line of $name",
  ({ input, output }) => {
    it("Langium types: a U+2028 between the text and a directive that ends a title, in each type", async () => {
      await expectKept(
        input.replace("{title}", "T\u2028%%{x}%%"),
        output.replace("{title}", "T %%{x}%%"),
      )
    })
  },
)

describe.each(
  accessibilityLineTypes.filter(
    ({ isLangium, name }) => isLangium && name !== "a radar chart",
  ),
)(
  "a U+2028 before a directive that ends a line of $name",
  ({ input, output }) => {
    it("Langium types: a U+2028 between the text and a directive that ends an accessibility line, in each type", async () => {
      await expectKept(
        input
          .replace("{line}", "accTitle:")
          .replace("{title}", "T\u2028%%{x}%%"),
        output.replace("{line}", "accTitle:").replace("{title}", "T %%{x}%%"),
      )
    })
  },
)

/** The lines of a Langium type that the two tables of the document give. */
const radarLines = ["title", "accTitle:", "accDescr:"] as const

/** A character that a test shows by its code point, as `U+2028`. */
function named(characters: readonly string[]) {
  return characters.map((separator) => ({
    code: separator === "\u2028" ? "U+2028" : "U+2029",
    separator,
  }))
}

/** A radar chart whose line stands last in the text, after the rows. */
function radarLineLast(line: string, written: string, printed: string) {
  return {
    input: `radar-beta\naxis a, b\ncurve c{1, 2}\n${line} ${written}\n`,
    output: `radar-beta\n  axis a, b\n  curve c {1, 2}\n  ${line} ${printed}\n`,
  }
}

/** The rows of the two tables of the document, in the form that a line at the end of the text has. */
const radarEndRows: readonly {
  readonly name: string
  readonly written: string
  readonly printed: string
  /** A row of the table of titles only: the accessibility table has none like it. */
  readonly titleOnly?: true
}[] = [
  {
    name: "a radar chart: a U+2028 between the text and a directive that ends a line, with the text ending after it",
    written: "T\u2028%%{x}%%",
    printed: "T %%{x}%%",
  },
  {
    name: "a radar chart: a U+2028 and spaces after the last directive of a line, with the text ending after it",
    written: "T %%{x}%%\u2028  ",
    printed: "T %%{x}%%\u2028",
  },
  {
    name: "a radar chart: a U+2029 and spaces after the last directive of a line, with the text ending after it",
    written: "T %%{x}%%\u2029  ",
    printed: "T %%{x}%%\u2029",
  },
  {
    name: "a radar chart: a U+2028 after the text of a line, with the text ending after it",
    written: "T\u2028",
    printed: "T",
  },
  {
    name: "a radar chart: spaces and a U+2028 after the text of a line, with the text ending after it",
    written: "T  \u2028",
    printed: "T",
  },
  {
    name: "a radar chart: a U+2029 after the text of a line, with the text ending after it",
    written: "T\u2029",
    printed: "T",
  },
  {
    name: "a radar chart: a U+2028 and spaces after the text of a line, with the text ending after it",
    written: "T\u2028  ",
    printed: "T",
  },
  {
    name: "a radar chart: a U+2028 before a directive that is the whole title, with the text ending after it",
    written: "\u2028%%{x}%%",
    printed: "%%{x}%%",
    titleOnly: true,
  },
  {
    name: "a radar chart: a U+2029 before a directive that is the whole title, with the text ending after it",
    written: "\u2029%%{x}%%",
    printed: "%%{x}%%",
    titleOnly: true,
  },
]

describe.each(radarLines)("a radar chart with the %s line last", (line) => {
  it.each(
    radarEndRows.filter(
      ({ titleOnly }) => titleOnly !== true || line === "title",
    ),
  )("$name", async ({ written, printed }) => {
    const { input, output } = radarLineLast(line, written, printed)
    await expectKept(input, output)
  })
})

describe("a U+2029 between the text of a title and a directive", () => {
  it("a radar chart: a U+2029 between the text and a directive that ends a title", async () => {
    await expectKept(
      "radar-beta\ntitle T\u2029%%{x}%%\naxis a, b\ncurve c{1, 2}\n",
      "radar-beta\n  title T %%{x}%%\n  axis a, b\n  curve c {1, 2}\n",
    )
  })
})

/**
 * A comment after a U+2028 or U+2029 that ends the text of a title, in a radar
 * chart, by what follows the comment line (docs/compatibility.md, A comment
 * line after U+2028 or U+2029): at the end of the text, and before a statement
 * of the text, with and without a `;` in the text, an empty line between them or
 * none. The title and the lines of a `;` with a U+2028 hold their own cases in
 * the tests of each type.
 */
const radarCommentCases = [
  {
    name: "a radar chart: a title, U+2028 or U+2029, a comment, an empty line, and a statement",
    separators: ["\u2028", "\u2029"],
    input: (separator: string) =>
      `radar-beta\ntitle T${separator}%% c\n\naxis a, b\ncurve c{1, 2}\n`,
    output: () =>
      "radar-beta\n  title T\n  %% c\n\n  axis a, b\n  curve c {1, 2}\n",
  },
  {
    name: "a radar chart: a title, U+2028 or U+2029, a comment, and a statement with no empty line between",
    separators: ["\u2028", "\u2029"],
    input: (separator: string) =>
      `radar-beta\ntitle T${separator}%% c\naxis a, b\ncurve c{1, 2}\n`,
    output: (separator: string) =>
      `radar-beta\n  title T${separator}%% c\naxis a, b\n  curve c {1, 2}\n`,
  },
  {
    name: "a radar chart: a title that ends with a `;`, U+2028 or U+2029, a comment, and a statement with no empty line between",
    separators: ["\u2028", "\u2029"],
    input: (separator: string) =>
      `radar-beta\ntitle T;${separator}%% c\naxis a, b\ncurve c{1, 2}\n`,
    output: (separator: string) =>
      `radar-beta\n  title T;${separator}%% c\naxis a, b\n  curve c {1, 2}\n`,
  },
  {
    name: "a radar chart: a title that ends with a `;`, U+2029, a comment, and an empty line",
    separators: ["\u2029"],
    input: (separator: string) =>
      `radar-beta\ntitle T;${separator}%% c\n\naxis a, b\ncurve c{1, 2}\n`,
    output: () =>
      `radar-beta\n  title T;\n  %% c\n\n  axis a, b\n  curve c {1, 2}\n`,
  },
  {
    name: "a radar chart: a title that ends with a `;`, U+2029, and a comment at the end of the text",
    separators: ["\u2029"],
    input: (separator: string) =>
      `radar-beta\naxis a, b\ncurve c{1, 2}\ntitle T;${separator}%% c\n`,
    output: () =>
      `radar-beta\n  axis a, b\n  curve c {1, 2}\n  title T;\n  %% c\n`,
  },
]

describe.each(radarCommentCases)("$name", ({ separators, input, output }) => {
  it.each(named(separators))("with $code", async ({ separator }) => {
    await expectKept(input(separator), output(separator))
  })
})

/** A comment after a U+2028 or U+2029 that ends a line, at the end of the text. */
const radarCommentEndCase = {
  name: "a radar chart: a U+2028 or U+2029 before a comment at the end of the text, after a title or an accessibility line",
}

describe.each(radarLines)("a radar chart with the %s line", (line) => {
  it.each(named(["\u2028", "\u2029"]))(
    `${radarCommentEndCase.name}: ${line}, $code`,
    async ({ separator }) => {
      await expectKept(
        `radar-beta\naxis a, b\ncurve c{1, 2}\n${line} T${separator}%% c\n`,
        `radar-beta\n  axis a, b\n  curve c {1, 2}\n  ${line} T\n  %% c\n`,
      )
    },
  )
})

/**
 * A comment after a U+2028 or U+2029 in the title of a Venn diagram and of a C4
 * diagram, by what stands before the separator: the text of the title, or a
 * directive with spaces around it. The comment is read through and the value of
 * the title goes on after it, so the title stays as written, with the spaces at
 * the end of the comment line and with the line after it not indented
 * (docs/venn.md and docs/c4.md, Title; docs/compatibility.md, A comment line
 * after U+2028 or U+2029).
 */
const titleCommentAfterSeparatorCases = [
  {
    name: "a comment after U+2028 after the text of a title",
    written: "T\u2028%% c  ",
  },
  {
    name: "a comment after U+2029 after the text of a title",
    written: "T\u2029%% c  ",
  },
  {
    name: "a comment after U+2028 after a directive that follows the text of a title",
    written: "T  %%{x}%%  \u2028%% c  ",
  },
  {
    name: "a comment after U+2029 after a directive that follows the text of a title",
    written: "T  %%{x}%%  \u2029%% c  ",
  },
] as const

describe.each(
  titleStatementTypes.filter(
    ({ name }) => name === "a Venn diagram" || name === "a C4 diagram",
  ),
)(
  "a comment after U+2028 or U+2029 in the title of $name",
  ({ header, printedHeader, statement }) => {
    it.each(titleCommentAfterSeparatorCases)(
      "prints $name before a statement",
      async ({ written }) => {
        await expectKept(
          `${header}\ntitle ${written}\n${statement}\n`,
          `${printedHeader}\n  title ${written}\n${statement}\n`,
        )
      },
    )

    it.each(titleCommentAfterSeparatorCases)(
      "prints $name at the end of the text",
      async ({ written }) => {
        await expectKept(
          `${header}\ntitle ${written}\n`,
          // A Venn title has one space before a directive that follows its
          // text, where the text ends after the title line.
          `${printedHeader}\n  title ${header === "C4Context" && written.includes("%%{") ? written : withoutSpacesAndTabsAtTheEnd(written).replace("T  %%{x}%%", "T %%{x}%%")}\n`,
        )
      },
    )
  },
)

/** The text without the spaces and tabs at its end. */
function withoutSpacesAndTabsAtTheEnd(text: string): string {
  let end = text.length
  while (end > 0 && (text[end - 1] === " " || text[end - 1] === "\t")) end--
  return text.slice(0, end)
}

/**
 * An `accTitle:` or `accDescr:` line of a C4 and of a use case diagram that
 * ends with a `;` that the line rule ignores and a U+2028 or U+2029, with
 * whitespace and directives around them. These two types leave out a
 * U+2028 or U+2029 at the end of such a line, so the `;` ends the text and
 * the line is printed as it is without the character, in the first pass
 * (docs/compatibility.md, Lines that hold a `;`). A line with another `;`
 * before the ignored one stays as written in a C4 diagram, and is printed as
 * a text that ends with one `;` is in a use case diagram: `usecase` holds the
 * lines of that type where they differ.
 */
/**
 * Whether the diagram type of a header shows the text of an `accTitle:` line as
 * a tooltip with its runs, so that the line keeps them.
 */
function keepsAccTitleRuns(header: string): boolean {
  return ["pie", "gitGraph", "gantt", "journey", "usecase-beta"].includes(
    header,
  )
}

const semicolonThenSeparatorRows: readonly {
  readonly name: string
  readonly written: string
  readonly accTitle: string
  readonly accDescr: string
  readonly usecase?: { readonly accTitle: string; readonly accDescr: string }
  /** A directive inside the text keeps the runs of every `accTitle:` line. */
  readonly holdsDirective?: true
}[] = [
  {
    name: "U+2028 after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;\u2028",
    accTitle: "a   b style:#x",
    accDescr: "a b style:#x",
  },
  {
    name: "U+2029 after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;\u2029",
    accTitle: "a   b style:#x",
    accDescr: "a b style:#x",
  },
  {
    name: "spaces beside U+2028 after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  \u2028  ",
    accTitle: "a   b style:#x",
    accDescr: "a b style:#x",
  },
  {
    name: "a directive and U+2028 after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  %%{x}%%\u2028",
    accTitle: "a   b style:#x %%{x}%%",
    accDescr: "a b style:#x %%{x}%%",
  },
  {
    name: "U+2028 and a directive after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;\u2028 %%{x}%%",
    accTitle: "a   b style:#x %%{x}%%",
    accDescr: "a b style:#x %%{x}%%",
  },
  {
    name: "a directive before an ignored semicolon and U+2028 at the end of an accessibility line",
    written: "a   b style:#x  %%{x}%%  ;\u2028",
    accTitle: "a   b style:#x %%{x}%%;",
    accDescr: "a b style:#x %%{x}%%;",
  },
  {
    name: "a directive inside the text, an ignored semicolon, and U+2028 at the end of an accessibility line",
    written: "a   b %%{x}%% c style:#x  ;\u2028",
    accTitle: "a   b %%{x}%% c style:#x;",
    accDescr: "a b %%{x}%% c style:#x;",
    holdsDirective: true,
  },
  {
    name: "another semicolon before an ignored semicolon and U+2028 at the end of an accessibility line",
    written: "a   b style:#x  ;  ;\u2028",
    accTitle: "a   b style:#x  ;;",
    accDescr: "a b style:#x ;;",
    usecase: {
      accTitle: "a   b style:#x  ;;",
      accDescr: "a b style:#x ;;",
    },
  },
  {
    name: "spaces beside U+2028 after another semicolon and an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  ;  \u2028  ",
    accTitle: "a   b style:#x  ;;",
    accDescr: "a b style:#x ;;",
    usecase: {
      accTitle: "a   b style:#x  ;;",
      accDescr: "a b style:#x ;;",
    },
  },
  {
    name: "U+2029 after another semicolon and an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  ;\u2029",
    accTitle: "a   b style:#x  ;;",
    accDescr: "a b style:#x ;;",
    usecase: {
      accTitle: "a   b style:#x  ;;",
      accDescr: "a b style:#x ;;",
    },
  },
  {
    name: "spaces after another semicolon and an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  ;  ",
    accTitle: "a   b style:#x  ;;",
    accDescr: "a b style:#x ;;",
    usecase: {
      accTitle: "a   b style:#x  ;;",
      accDescr: "a b style:#x ;;",
    },
  },
  {
    name: "a tab after another semicolon and an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  ;\t",
    accTitle: "a   b style:#x  ;;",
    accDescr: "a b style:#x ;;",
    usecase: {
      accTitle: "a   b style:#x  ;;",
      accDescr: "a b style:#x ;;",
    },
  },
  {
    name: "U+2028, a directive, and spaces after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;\u2028  %%{x}%%  ",
    accTitle: "a   b style:#x %%{x}%%",
    accDescr: "a b style:#x %%{x}%%",
  },
  {
    name: "U+2029, a directive, and spaces after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;\u2029  %%{x}%%  ",
    accTitle: "a   b style:#x %%{x}%%",
    accDescr: "a b style:#x %%{x}%%",
  },
  {
    name: "spaces, U+2029, two directives, and spaces after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  \u2029  %%{x}%%  %%{y}%%  ",
    accTitle: "a   b style:#x %%{x}%% %%{y}%%",
    accDescr: "a b style:#x %%{x}%% %%{y}%%",
  },
  {
    name: "U+2028, a directive, and spaces after another semicolon and an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;  ;\u2028  %%{x}%%  ",
    accTitle: "a   b style:#x  ;; %%{x}%%",
    accDescr: "a b style:#x ;; %%{x}%%",
    usecase: {
      accTitle: "a   b style:#x  ;; %%{x}%%",
      accDescr: "a b style:#x ;; %%{x}%%",
    },
  },
  {
    name: "U+200B and U+2028 after an ignored semicolon, then a directive and a space at the end of an accessibility line",
    written: "a   b style:#x  ;\u200b\u2028%%{x}%% ",
    accTitle: "a   b style:#x  ;\u200b %%{x}%%",
    accDescr: "a b style:#x ;\u200b %%{x}%%",
  },
  {
    name: "a directive before an ignored semicolon, U+200B and U+2028, then a directive and a space at the end of an accessibility line",
    written: "a   b style:#x  %%{w}%%  ;\u200b\u2028%%{x}%% ",
    accTitle: "a   b style:#x  %%{w}%%  ;\u200b %%{x}%%",
    accDescr: "a b style:#x %%{w}%% ;\u200b %%{x}%%",
    holdsDirective: true,
  },
  {
    name: "U+200B and U+2028 after an ignored semicolon at the end of an accessibility line",
    written: "a   b style:#x  ;\u200b\u2028",
    accTitle: "a   b style:#x  ;\u200b",
    accDescr: "a b style:#x ;\u200b",
  },
]

describe.each([
  { type: "a C4 diagram", header: "C4Context", body: 'Person(a, "A")' },
  { type: "a use case diagram", header: "usecase-beta", body: "actor A" },
])(
  "the accessibility line of $type with a semicolon and a U+2028",
  (diagram) => {
    describe.each(accessibilityLines)("%s", (line) => {
      it.each(semicolonThenSeparatorRows)("prints $name", async (row) => {
        const printed =
          (diagram.header === "usecase-beta" ? row.usecase : undefined) ?? row
        await expectKept(
          `${diagram.header}\n${line} ${row.written}\n${diagram.body}\n`,
          `${diagram.header}\n  ${line} ${line === "accTitle:" && (row.holdsDirective === true || keepsAccTitleRuns(diagram.header)) ? printed.accTitle : printed.accDescr}\n  ${diagram.body}\n`,
        )
      })
    })
  },
)

const semicolonLineKeywords = ["title", "accTitle:", "accDescr:"] as const

/**
 * The title and the accessibility lines of the diagram types whose text the
 * formatter trims at its end, each with the header of its diagram, the
 * indentation of its lines as printed, a body that it accepts, and the
 * keywords it has (docs/compatibility.md, Lines that hold a `;`).
 */
const semicolonLineTypes: readonly {
  readonly type: string
  readonly header: string
  readonly indent: string
  readonly body: readonly string[]
  readonly keywords: readonly (typeof semicolonLineKeywords)[number][]
}[] = [
  {
    type: "a pie chart",
    header: "pie",
    indent: "  ",
    body: ['"a": 1'],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a gitGraph",
    header: "gitGraph",
    indent: "  ",
    body: ["commit"],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a cynefin diagram",
    header: "cynefin-beta",
    indent: "  ",
    body: [],
    keywords: semicolonLineKeywords,
  },
  {
    type: "an architecture diagram",
    header: "architecture-beta",
    indent: "  ",
    body: ["service a(server)[A]"],
    keywords: semicolonLineKeywords,
  },
  {
    type: "an info diagram",
    header: "info",
    indent: "  ",
    body: [],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a packet diagram",
    header: "packet-beta",
    indent: "  ",
    body: ['0-7: "x"'],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a radar chart",
    header: "radar-beta",
    indent: "  ",
    body: ["axis a, b", "curve c {1, 2}"],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a treemap",
    header: "treemap",
    indent: "",
    body: ['"a": 1'],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a treeView diagram",
    header: "treeView-beta",
    indent: "  ",
    body: ['"a"'],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a timeline",
    header: "timeline",
    indent: "  ",
    body: ["2020 : e"],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a Gantt chart",
    header: "gantt",
    indent: "  ",
    body: ["Task : a1, 2024-01-01, 1d"],
    keywords: semicolonLineKeywords,
  },
  {
    type: "a user journey",
    header: "journey",
    indent: "  ",
    body: ["section S"],
    keywords: ["accTitle:", "accDescr:"],
  },
  {
    type: "a C4 diagram",
    header: "C4Context",
    indent: "  ",
    body: ['Person(a, "A")'],
    keywords: ["accTitle:", "accDescr:"],
  },
  {
    type: "a use case diagram",
    header: "usecase-beta",
    indent: "  ",
    body: ["actor A"],
    keywords: ["accTitle:", "accDescr:"],
  },
]

/**
 * What a text that ends with a `;` that the line rule ignores is printed as: a
 * directive inside the text keeps the runs of a `title` and an `accTitle:`
 * line, a directive between
 * the text and the `;` is a directive at the end of the text, whatever
 * follows the `;`, and the spaces and tabs before the `;` are not printed. A
 * `title` and an `accDescr:` line print a run of spaces as one space, and so
 * does an `accTitle:` line, except where it is shown as a tooltip (see
 * `keepsAccTitleRuns`).
 */
const semicolonLineRows: readonly {
  readonly name: string
  readonly written: string
  readonly title: string
  readonly accTitle: string
  readonly accDescr: string
  /** A directive inside the text keeps the runs of every `accTitle:` line. */
  readonly holdsDirective?: true
}[] = [
  {
    name: "a directive inside the text and an ignored semicolon at the end of a line",
    written: "a   b %%{x}%% c style:#x  ;",
    title: "a   b %%{x}%% c style:#x;",
    accTitle: "a   b %%{x}%% c style:#x;",
    accDescr: "a b %%{x}%% c style:#x;",
    holdsDirective: true,
  },
  {
    name: "a directive inside the text, an ignored semicolon, and a directive at the end of a line",
    written: "a   b %%{x}%% c style:#x  ;  %%{y}%%",
    title: "a   b %%{x}%% c style:#x; %%{y}%%",
    accTitle: "a   b %%{x}%% c style:#x; %%{y}%%",
    accDescr: "a b %%{x}%% c style:#x; %%{y}%%",
    holdsDirective: true,
  },
  {
    name: "a directive before an ignored semicolon at the end of a line",
    written: "a   b style:#x  %%{x}%%  ;",
    title: "a b style:#x %%{x}%%;",
    accTitle: "a   b style:#x %%{x}%%;",
    accDescr: "a b style:#x %%{x}%%;",
  },
  {
    name: "a directive before an ignored semicolon and a directive after it at the end of a line",
    written: "a   b style:#x  %%{x}%%  ;  %%{y}%%",
    title: "a b style:#x %%{x}%%; %%{y}%%",
    accTitle: "a   b style:#x %%{x}%%; %%{y}%%",
    accDescr: "a b style:#x %%{x}%%; %%{y}%%",
  },
]

describe.each(semicolonLineTypes)(
  "the text lines of $type with an ignored semicolon and a directive",
  ({ header, indent, body, keywords }) => {
    describe.each(keywords)("%s", (keyword) => {
      it.each(semicolonLineRows)("prints $name", async (row) => {
        const printed =
          keyword === "title"
            ? row.title
            : keyword === "accTitle:" &&
                (row.holdsDirective === true || keepsAccTitleRuns(header))
              ? row.accTitle
              : row.accDescr
        await expectKept(
          `${[header, `${keyword} ${row.written}`, ...body].join("\n")}\n`,
          `${[
            header,
            `${indent}${keyword} ${printed}`,
            ...body.map((line) => `  ${line}`),
          ].join("\n")}\n`,
        )
      })
    })
  },
)

/**
 * What follows a `;` that the line rule ignores when a no-break space stands
 * after it: the types that leave out a no-break space at the end of a text
 * (the `title` of a timeline, a Gantt chart, and a user journey keeps it) print
 * it as they print the spaces and tabs there, so that a second formatting reads
 * the same line (docs/compatibility.md, Lines that hold a `;`).
 */
const semicolonNoBreakSpaceRows: readonly {
  readonly name: string
  readonly written: string
  readonly title: string
  readonly accTitle: string
  readonly accDescr: string
}[] = [
  {
    name: "a no-break space between an ignored semicolon and a directive",
    written: "a   b style:#x  ;\u00a0%%{y}%%",
    title: "a b style:#x %%{y}%%",
    accTitle: "a   b style:#x %%{y}%%",
    accDescr: "a b style:#x %%{y}%%",
  },
  {
    name: "a directive before an ignored semicolon, and a no-break space between it and a directive",
    written: "a   b style:#x  %%{x}%%  ;\u00a0%%{y}%%",
    title: "a b style:#x %%{x}%%; %%{y}%%",
    accTitle: "a   b style:#x %%{x}%%; %%{y}%%",
    accDescr: "a b style:#x %%{x}%%; %%{y}%%",
  },
  {
    name: "spaces and a no-break space between an ignored semicolon and a directive",
    written: "a   b style:#x  %%{x}%%  ;  \u00a0%%{y}%%",
    title: "a b style:#x %%{x}%%; %%{y}%%",
    accTitle: "a   b style:#x %%{x}%%; %%{y}%%",
    accDescr: "a b style:#x %%{x}%%; %%{y}%%",
  },
  {
    name: "a no-break space after an ignored semicolon at the end of a line",
    written: "a   b style:#x  ;\u00a0",
    title: "a b style:#x",
    accTitle: "a   b style:#x",
    accDescr: "a b style:#x",
  },
  {
    name: "a directive before an ignored semicolon and a no-break space after it at the end of a line",
    written: "a   b style:#x  %%{x}%%  ;\u00a0",
    title: "a b style:#x %%{x}%%;",
    accTitle: "a   b style:#x %%{x}%%;",
    accDescr: "a b style:#x %%{x}%%;",
  },
]

describe.each(
  semicolonLineTypes.map((entry) => ({
    ...entry,
    keywords: ["a timeline", "a Gantt chart", "a user journey"].includes(
      entry.type,
    )
      ? entry.keywords.filter((keyword) => keyword !== "title")
      : entry.keywords,
  })),
)(
  "the text lines of $type with an ignored semicolon and a no-break space",
  ({ header, indent, body, keywords }) => {
    describe.each(keywords)("%s", (keyword) => {
      it.each(semicolonNoBreakSpaceRows)("prints $name", async (row) => {
        const printed =
          keyword === "title"
            ? row.title
            : keyword === "accTitle:" && keepsAccTitleRuns(header)
              ? row.accTitle
              : row.accDescr
        await expectKept(
          `${[header, `${keyword} ${row.written}`, ...body].join("\n")}\n`,
          `${[
            header,
            `${indent}${keyword} ${printed}`,
            ...body.map((line) => `  ${line}`),
          ].join("\n")}\n`,
        )
      })
    })
  },
)

/**
 * The `title` of the types that keep a no-break space or a U+3000 at the end of
 * their text keeps it after an ignored `;` too, and the `;` stays with what
 * follows it and with the whitespace before it, as the text is written
 * (docs/compatibility.md, Lines that hold a `;`).
 */
describe.each([
  {
    type: "a timeline",
    header: "timeline",
    written: "2020 : e",
    printed: "  2020 : e",
    beforeSemicolon: " ",
  },
  {
    type: "a Gantt chart",
    header: "gantt",
    written: "Task : a1, 2024-01-01, 1d",
    printed: "  Task : a1, 2024-01-01, 1d",
    beforeSemicolon: " ",
  },
  {
    type: "a user journey",
    header: "journey",
    written: "section S",
    printed: "  section S",
    beforeSemicolon: "  ",
  },
])("the title of $type with an ignored semicolon and whitespace", (entry) => {
  it.each([
    [
      "a no-break space and a directive after an ignored semicolon in a title that keeps whitespace at its end",
      "\u00a0%%{y}%%",
    ],
    [
      "a no-break space after an ignored semicolon at the end of a title that keeps whitespace at its end",
      "\u00a0",
    ],
    [
      "U+3000 and a directive after an ignored semicolon in a title that keeps whitespace at its end",
      "\u3000%%{y}%%",
    ],
    [
      "U+3000 after an ignored semicolon at the end of a title that keeps whitespace at its end",
      "\u3000",
    ],
  ])("keeps %s as written", async (_name, tail) => {
    await expectKept(
      `${entry.header}\ntitle a   b style:#x  ;${tail}\n${entry.written}\n`,
      `${entry.header}\n  title a b style:#x${entry.beforeSemicolon};${tail}\n${entry.printed}\n`,
    )
  })
})

/**
 * A U+2028 or U+2029 after a `;` that the line rule ignores ends the line that
 * the rule reads, and the text before it is printed as without the `;`. The
 * character at the end of the line is left out, as it is without the `;`. The
 * `title` of a timeline and a Gantt chart keeps it, and the line stays as
 * written (docs/compatibility.md, Lines that hold a `;`).
 */
const semicolonLineSeparatorRows = [
  {
    name: "U+2028 after an ignored semicolon at the end of a line, in a text line",
    separator: "\u2028",
  },
  {
    name: "U+2029 after an ignored semicolon at the end of a line, in a text line",
    separator: "\u2029",
  },
]

describe.each(
  semicolonLineTypes.filter(
    ({ type }) => type !== "a C4 diagram" && type !== "a use case diagram",
  ),
)(
  "the text lines of $type with an ignored semicolon and a line separator",
  ({ type, header, indent, body, keywords }) => {
    describe.each(keywords)("%s", (keyword) => {
      it.each(semicolonLineSeparatorRows)("prints $name", async (row) => {
        const words =
          keyword === "accTitle:" && keepsAccTitleRuns(header) ? "a   b" : "a b"
        const keptTitle =
          keyword === "title" && ["a timeline", "a Gantt chart"].includes(type)
        const printed = keptTitle
          ? `${keyword} a   b style:#x  ;${row.separator}`
          : `${keyword} ${words} style:#x`
        await expectKept(
          `${[header, `${keyword} a   b style:#x  ;${row.separator}`, ...body].join("\n")}\n`,
          `${[header, `${indent}${printed}`, ...body.map((l) => `  ${l}`)].join(
            "\n",
          )}\n`,
        )
      })
    })
  },
)

describe.each([
  { type: "a flowchart", header: "flowchart LR" },
  { type: "a swimlane", header: "swimlane-beta" },
  { type: "an agentflow", header: "agentflow-beta TB" },
])("an accessibility line of $type beside a directive", ({ header }) => {
  it.each([
    [
      "a directive after an ignored semicolon in an accessibility line of a graph diagram",
      "accDescr: a  b  style:#x;  %%{x}%%",
      "accDescr: a b style:#x %%{x}%%",
    ],
    [
      "a directive before a description of a graph diagram that holds a semicolon",
      "%%{x}%% accDescr: a  b;c  d",
      "%%{x}%% accDescr: a b;c d",
    ],
  ])("prints %s", async (_name, written, printed) => {
    await expectKept(`${header}\n${written}\n`, `${header}\n  ${printed}\n`)
  })
})

/** The wide spaces and line separators, which no fixture file holds. */
const spacedLeadingDirectiveExamples: readonly (readonly [
  string,
  string,
  string,
])[] = [
  ["a no-break space before a `;`", "%%{x}%% \u00a0;", "%%{x}%% ;"],
  ["an ideographic space before a `;`", "%%{x}%%\u3000 ;", "%%{x}%% ;"],
  ["a no-break space after a `;`", "%%{x}%% ;\u00a0", "%%{x}%% ;"],
  ["U+2028 after a `;`", "%%{x}%% ;\u2028a", "%%{x}%%;\u2028a"],
  [
    "a no-break space between a `;` and a directive",
    "%%{x}%% ;\u00a0%%{y}%%",
    "%%{x}%% ; %%{y}%%",
  ],
  ["a no-break space before the text", "%%{x}%%\u00a0T", "%%{x}%% T"],
  ["an ideographic space after the text", "%%{x}%% T\u3000", "%%{x}%% T"],
  [
    "a wide space between the text and a directive",
    "%%{x}%% T\u00a0 %%{y}%%",
    "%%{x}%% T %%{y}%%",
  ],
  [
    "U+2028 in the text and a directive at the end",
    "%%{x}%%  A\u2028B  %%{y}%%",
    "%%{x}%% A\u2028B %%{y}%%",
  ],
  ["U+2028 before the text", "%%{x}%%\u2028T", "%%{x}%%\u2028T"],
]

/** The header and a statement of each diagram type with this title line. */
const commonTitleDiagrams: readonly (readonly [string, string])[] = [
  ["architecture-beta", "service a(server)[A]"],
  ["cynefin-beta", ""],
  ["gitGraph", 'commit id:"a"'],
  ["info", ""],
  ["packet-beta", '0: "a"'],
  ["pie", '"a": 1'],
  ["radar-beta", "axis a"],
  ["railroad-beta", ""],
  ["treemap-beta", '"a": 1'],
  ["treeView-beta", '"a"'],
  ["wardley-beta", "component A [0.5, 0.5]"],
]

describe("a title whose first directive follows several spaces", () => {
  it.each(spacedLeadingDirectiveExamples)(
    "settles in one formatting with %s",
    async (_name, written, printed) => {
      await expectKept(
        `radar-beta\ntitle    ${written}\naxis a\n`,
        `radar-beta\n  title ${printed}\n  axis a\n`,
      )
    },
  )

  it.each(commonTitleDiagrams)(
    "settles in one formatting in %s",
    async (header, statement) => {
      const out = await formatMermaid(
        `${header}\ntitle    %%{x}%%  A\u2028B  %%{y}%%\n${statement}\n`,
      )
      expect(out).toContain("title %%{x}%% A\u2028B %%{y}%%")
      expect(await formatMermaid(out)).toBe(out)
    },
  )
})

/**
 * A title or accessibility line with a wide space between its first directives
 * and a later one, which no fixture file holds, as written and as printed.
 */
const commentAfterDirectiveExamples: readonly (readonly [
  string,
  string,
  string,
])[] = [
  [
    "a no-break space before a directive that a comment touches",
    "title %%{x}%%%%{y}%%\u00a0%%{z}%%%% d",
    "title %%{x}%% %%{y}%% %%{z}%% %% d",
  ],
  [
    "an ideographic space before a directive that a comment touches",
    "title %%{x}%%%%{y}%%\u3000%%{z}%%%% d",
    "title %%{x}%% %%{y}%% %%{z}%% %% d",
  ],
  [
    "a no-break space before two directives that a comment touches",
    "title %%{x}%%%%{y}%%\u00a0%%{z}%%%%{w}%%%% d",
    "title %%{x}%% %%{y}%% %%{z}%%%%{w}%% %% d",
  ],
  [
    "several spaces before a title whose comment touches a directive",
    "title    %%{x}%%%%{y}%%\u00a0%%{z}%%%% d",
    "title %%{x}%% %%{y}%% %%{z}%% %% d",
  ],
  [
    "a `;` before a comment that follows a directive after a no-break space",
    "title %%{x}%%%%{y}%%\u00a0%%{z}%%;%% d",
    "title %%{x}%% %%{y}%% %%{z}%%; %% d",
  ],
  [
    "an accTitle whose comment touches a directive after a no-break space",
    "accTitle:%%{x}%%%%{y}%%\u00a0%%{z}%%%% d",
    "accTitle: %%{x}%% %%{y}%% %%{z}%% %% d",
  ],
  [
    "an accDescr whose comment touches a directive after a no-break space",
    "accDescr:%%{x}%%%%{y}%%\u00a0%%{z}%%%% d",
    "accDescr: %%{x}%% %%{y}%% %%{z}%% %% d",
  ],
  [
    "one directive before a no-break space and a directive that a comment touches",
    "title %%{x}%%\u00a0%%{z}%%%% d",
    "title %%{x}%% %%{z}%% %% d",
  ],
  [
    "a comment that has its space after a directive after a no-break space",
    "title %%{x}%%%%{y}%%\u00a0%%{z}%% %% d",
    "title %%{x}%% %%{y}%% %%{z}%% %% d",
  ],
  [
    "a no-break space before a directive and no comment",
    "title %%{x}%%%%{y}%%\u00a0%%{z}%%",
    "title %%{x}%%%%{y}%% %%{z}%%",
  ],
  [
    "a comment that touches a no-break space after two directives",
    "title %%{x}%%%%{y}%%\u00a0%% d",
    "title %%{x}%%%%{y}%% %% d",
  ],
]

describe("a comment after a directive that a wide space precedes", () => {
  it.each(commentAfterDirectiveExamples)(
    "settles in one formatting with %s",
    async (_name, written, printed) => {
      await expectKept(
        `radar-beta\n${written}\naxis a\n`,
        `radar-beta\n  ${printed}\n  axis a\n`,
      )
    },
  )

  it.each(commonTitleDiagrams)(
    "settles in one formatting in %s",
    async (header, statement) => {
      const out = await formatMermaid(
        `${header}\ntitle %%{x}%%%%{y}%%\u00a0%%{z}%%%% d\n${statement}\n`,
      )
      expect(out).toContain("title %%{x}%% %%{y}%% %%{z}%% %% d")
      expect(await formatMermaid(out)).toBe(out)
    },
  )

  it("spaces the directives of an accTitle of a pie chart", async () => {
    await expectKept(
      `pie\naccTitle:%%{x}%%%%{y}%%\u00a0%%{z}%%%% d\n"a": 1\n`,
      `pie\n  accTitle: %%{x}%% %%{y}%% %%{z}%% %% d\n  "a": 1\n`,
    )
  })

  it.each(["accTitle", "accDescr"])(
    "keeps the comment of an %s of a gitGraph against its directive",
    async (keyword) => {
      // What touches stays touching; the no-break space between two directives
      // is printed as one space.
      await expectKept(
        `gitGraph\n${keyword}:%%{x}%%%%{y}%%\u00a0%%{z}%%%% d\ncommit id:"a"\n`,
        `gitGraph\n  ${keyword}:%%{x}%%%%{y}%% %%{z}%%%% d\n  commit id:"a"\n`,
      )
    },
  )
})
