/**
 * Formats a `style`, `classDef`, or `linkStyle` statement whose end is followed
 * by whitespace. Where mermaid.js keeps the character in the value of the last
 * style, so that the figure changes without it, the character stays at the end
 * of the printed line: a no-break space, U+3000, a vertical tab, and a
 * byte order mark in a class diagram, a flowchart, the `classDef` of a treemap,
 * and the `classDef` and the `linkStyle` of an agentflow diagram, and a
 * vertical tab and a form feed in the `classDef` of an ER diagram. The whitespace also counts after a `;` that the line rule of
 * mermaid.js removes and after a directive, which it removes too. Elsewhere,
 * and for a space and a tab, it is left out (docs/compatibility.md, Whitespace
 * at the end of a style). The characters are written as escapes, and no fixture
 * holds them.
 */
import { describe, expect, it } from "vitest"
import { formatMermaid } from "./helpers.ts"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"

/** The whitespace characters other than a space and a tab, with their names. */
const unusualWhitespace: readonly (readonly [string, string])[] = [
  ["a no-break space", "\u00a0"],
  ["U+3000", "\u3000"],
  ["a vertical tab", "\u000b"],
  ["a byte order mark", "\ufeff"],
]

/** A statement, as written with `@` at its end, and as printed when `@` stays. */
type Case = readonly [title: string, input: string, kept: string]

/** The statements that keep a no-break space, U+3000, a vertical tab, and a byte order mark at the end of the printed line. */
const printsAfterStyles: readonly Case[] = [
  [
    "the style of a class diagram",
    "classDiagram\nclass A\nstyle A fill:red@\n",
    "classDiagram\n  class A\n  style A fill: red@\n",
  ],
  [
    "the classDef of a class diagram",
    "classDiagram\nclass A:::k\nclassDef k fill:red ,stroke:#333@\n",
    "classDiagram\n  class A:::k\n  classDef k fill: red, stroke: #333@\n",
  ],
  [
    "the linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle 0 stroke:#f00@\n",
    "flowchart LR\n  A --> B\n  linkStyle 0 stroke: #f00@\n",
  ],
  [
    "the default linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle default stroke:#f00@\n",
    "flowchart LR\n  A --> B\n  linkStyle default stroke: #f00@\n",
  ],
  [
    "the classDef of an agentflow diagram",
    "agentflow-beta TB\nflow F\nA:::ka\nend\nclassDef ka fill:#f00@\n",
    "agentflow-beta TB\n  flow F\n    A:::ka\n  end\n  classDef ka fill: #f00@\n",
  ],
  [
    "the style of a flowchart",
    "flowchart LR\nA-->B\nstyle A fill:#f00@\n",
    "flowchart LR\n  A --> B\n  style A fill: #f00@\n",
  ],
  [
    "the classDef of a flowchart",
    "flowchart LR\nA-->B\nclassDef k fill:#f00@\n",
    "flowchart LR\n  A --> B\n  classDef k fill: #f00@\n",
  ],
  [
    "the linkStyle of an agentflow diagram",
    "agentflow-beta TB\nflow F\nA\nB\nA --> B\nend\nlinkStyle 0 stroke:#f00@\n",
    "agentflow-beta TB\n  flow F\n    A\n    B\n    A --> B\n  end\n  linkStyle 0 stroke: #f00@\n",
  ],
]

/** The classDef of a treemap: its styles are printed as elsewhere, and the character stays after them. */
const keepsCharactersInTreemap: readonly Case[] = [
  [
    "the classDef of a treemap",
    'treemap\nclassDef kk fill:red@\n"A"\n',
    'treemap\n  classDef kk fill: red@\n  "A"\n',
  ],
  [
    "the classDef of a treemap, before the `;` that ends it",
    'treemap\nclassDef kk fill:#f00@;\n"A"\n',
    'treemap\n  classDef kk fill: #f00@\n  "A"\n',
  ],
]

/** The statements that keep a no-break space, U+3000, a vertical tab, and a byte order mark. */
const keepsCharacters: readonly Case[] = [
  ...printsAfterStyles,
  ...keepsCharactersInTreemap,
]

/** The statements that keep the character after a `;` or a directive that comes first. */
const keepsCharactersAfterIgnoredText: readonly Case[] = [
  [
    "a directive after the classDef of a treemap",
    'treemap\nclassDef kk fill:red %%{init: {}}%%@\n"A"\n',
    'treemap\n  classDef kk fill: red %%{init: {}}%%@\n  "A"\n',
  ],
  [
    "a `;` after the style of a class diagram",
    "classDiagram\nclass A\nstyle A fill:#f00;@\n",
    "classDiagram\n  class A\n  style A fill: #f00@\n",
  ],
  [
    "a directive after the style of a class diagram",
    "classDiagram\nclass A\nstyle A fill:red %%{init: {}}%%@\n",
    "classDiagram\n  class A\n  style A fill: red %%{init: {}}%%@\n",
  ],
  [
    "a `;` after the style of a flowchart",
    "flowchart LR\nA-->B\nstyle A fill:#f00;@\n",
    "flowchart LR\n  A --> B\n  style A fill: #f00@\n",
  ],
  [
    "a directive and a `;` after the style of a flowchart",
    "flowchart LR\nA-->B\nstyle A fill:#f00 %%{init: {}}%%;@\n",
    "flowchart LR\n  A --> B\n  style A fill: #f00 %%{init: {}}%%@\n",
  ],
  [
    "a `;` and a directive after the classDef of an agentflow diagram",
    "agentflow-beta TB\nflow F\nA:::ka\nend\nclassDef ka fill:#f00; %%{init: {}}%%@\n",
    "agentflow-beta TB\n  flow F\n    A:::ka\n  end\n  classDef ka fill: #f00 %%{init: {}}%%@\n",
  ],
  [
    "a `;` and a directive after the classDef of a flowchart",
    "flowchart LR\nA-->B\nclassDef k fill:#f00; %%{init: {}}%%@\n",
    "flowchart LR\n  A --> B\n  classDef k fill: #f00 %%{init: {}}%%@\n",
  ],
  [
    "a directive after the linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle 0 stroke:#f00 %%{init: {}}%%@\n",
    "flowchart LR\n  A --> B\n  linkStyle 0 stroke: #f00 %%{init: {}}%%@\n",
  ],
  [
    "a `;` after the classDef of a treemap",
    'treemap\nclassDef kk fill:#f00;@\n"A"\n',
    'treemap\n  classDef kk fill: #f00@\n  "A"\n',
  ],
]

/** The statements whose figure is the same without the character, with the line as printed. */
const dropsCharacters: readonly Case[] = [
  [
    "the style of a block diagram",
    "block-beta\nA B\nstyle A fill:#f00@\n",
    "block-beta\n  A B\n  style A fill: #f00\n",
  ],
  [
    "the classDef of a block diagram",
    "block-beta\nA\nclassDef c fill:red@\nclass A c\n",
    "block-beta\n  A\n  classDef c fill: red\n  class A c\n",
  ],
  [
    "the style of a state diagram",
    "stateDiagram-v2\nA\nstyle A fill:red@\n",
    "stateDiagram-v2\n  A\n  style A fill: red\n",
  ],
  [
    "the classDef of a state diagram",
    "stateDiagram-v2\nA --> B\nclassDef k fill:red@\n",
    "stateDiagram-v2\n  A --> B\n  classDef k fill: red\n",
  ],
  [
    "the style of an agentflow diagram",
    "agentflow-beta TB\nflow F\nA\nend\nstyle A fill:#f00@\n",
    "agentflow-beta TB\n  flow F\n    A\n  end\n  style A fill: #f00\n",
  ],
]

/** The statements that leave out a form feed at the end of the line, with the line as printed. */
const dropsFormFeed: readonly Case[] = [
  [
    "the classDef of a treemap",
    'treemap\n"R"\n  "x": 1:::aa\nclassDef aa fill:red@\n',
    'treemap\n  "R"\n    "x": 1:::aa\n  classDef aa fill: red\n',
  ],
  [
    "the style of a class diagram",
    "classDiagram\nclass A\nstyle A fill:red@\n",
    "classDiagram\n  class A\n  style A fill: red\n",
  ],
  [
    "the classDef of a class diagram",
    "classDiagram\nclass A:::k\nclassDef k fill:red ,stroke:#333@\n",
    "classDiagram\n  class A:::k\n  classDef k fill: red, stroke: #333\n",
  ],
  [
    "the linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle 0 stroke:#f00@\n",
    "flowchart LR\n  A --> B\n  linkStyle 0 stroke: #f00\n",
  ],
  [
    "the default linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle default stroke:#f00@\n",
    "flowchart LR\n  A --> B\n  linkStyle default stroke: #f00\n",
  ],
  [
    "the classDef of an agentflow diagram",
    "agentflow-beta TB\nflow F\nA:::ka\nend\nclassDef ka fill:#f00@\n",
    "agentflow-beta TB\n  flow F\n    A:::ka\n  end\n  classDef ka fill: #f00\n",
  ],
  [
    "the style of a flowchart",
    "flowchart LR\nA-->B\nstyle A fill:#f00@\n",
    "flowchart LR\n  A --> B\n  style A fill: #f00\n",
  ],
  [
    "the classDef of a flowchart",
    "flowchart LR\nA-->B\nclassDef k fill:#f00@\n",
    "flowchart LR\n  A --> B\n  classDef k fill: #f00\n",
  ],
  [
    "the linkStyle of an agentflow diagram",
    "agentflow-beta TB\nflow F\nA\nB\nA --> B\nend\nlinkStyle 0 stroke:#f00@\n",
    "agentflow-beta TB\n  flow F\n    A\n    B\n    A --> B\n  end\n  linkStyle 0 stroke: #f00\n",
  ],
]

/** The statements with a second `;` that stays, so that the whole line stays as written, in a class diagram. */
const keepsSecondSemicolon: readonly Case[] = [
  [
    "the style of a class diagram",
    "classDiagram\nclass A\nstyle A a:b:#F9F;%%{init: {}}%%;@\n",
    "classDiagram\n  class A\n  style A a:b:#F9F;%%{init: {}}%%;@\n",
  ],
  [
    "the classDef of a class diagram",
    "classDiagram\nclass A:::k\nclassDef k a:b:#F9F;%%{init: {}}%%;@\n",
    "classDiagram\n  class A:::k\n  classDef k a:b:#F9F;%%{init: {}}%%;@\n",
  ],
]

/** Such statements in a flowchart, where the whitespace at the end is left out. */
const dropsAfterSecondSemicolon: readonly Case[] = [
  [
    "the style of a flowchart",
    "flowchart LR\nA-->click;style A fill:#f00 ;%%{init: {}}%%;@\n",
    "flowchart LR\n  A --> click;style A fill: #f00 ;%%{init: {}}%%;\n",
  ],
  [
    "the classDef of a flowchart",
    "flowchart LR\nA-->click;classDef k fill:#f00 ;%%{init: {}}%%;@\n",
    "flowchart LR\n  A --> click;classDef k fill: #f00 ;%%{init: {}}%%;\n",
  ],
]

/** The statements whose last style has a form feed before a same-line comment. */
const beforeComment: readonly Case[] = [
  [
    "a form feed touching the comment of a flowchart style",
    "flowchart LR\nA\nstyle A fill:red@%% c\n",
    "flowchart LR\n  A\n  style A fill: red %% c\n",
  ],
  [
    "the style of a flowchart",
    "flowchart LR\nA\nstyle A fill:red@ %% c\n",
    "flowchart LR\n  A\n  style A fill: red %% c\n",
  ],
  [
    "the classDef of a flowchart",
    "flowchart LR\nA:::aa\nclassDef aa fill:red@ %% c\n",
    "flowchart LR\n  A:::aa\n  classDef aa fill: red %% c\n",
  ],
  [
    "the linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle 0 stroke:red@ %% c\n",
    "flowchart LR\n  A --> B\n  linkStyle 0 stroke: red %% c\n",
  ],
  [
    "the default linkStyle of a flowchart",
    "flowchart LR\nA-->B\nlinkStyle default stroke:red@ %% c\n",
    "flowchart LR\n  A --> B\n  linkStyle default stroke: red %% c\n",
  ],
  [
    "the style of a class diagram",
    "classDiagram\nclass A\nstyle A fill:red@ %% c\n",
    "classDiagram\n  class A\n  style A fill: red %% c\n",
  ],
  [
    "the classDef of a treemap",
    'treemap\n"R"\n  "x": 1:::aa\nclassDef aa fill:red@ %% c\n',
    'treemap\n  "R"\n    "x": 1:::aa\n  classDef aa fill: red %% c\n',
  ],
  [
    "the classDef of a state diagram",
    "stateDiagram-v2\nA:::aa\nclassDef aa fill:red@ %% c\n",
    "stateDiagram-v2\n  A:::aa\n  classDef aa fill: red %% c\n",
  ],
  [
    "the style of a block diagram",
    "block-beta\nA\nstyle A fill:red@ %% c\n",
    "block-beta\n  A\n  style A fill: red %% c\n",
  ],
  [
    "the classDef of a block diagram",
    "block-beta\nA\nclassDef aa fill:red@ %% c\nclass A aa\n",
    "block-beta\n  A\n  classDef aa fill: red %% c\n  class A aa\n",
  ],
  [
    "the style of a swimlane diagram",
    "swimlane-beta\nA\nstyle A fill:red@ %% c\n",
    "swimlane-beta\n  A\n  style A fill: red %% c\n",
  ],
  [
    "the classDef of a swimlane diagram",
    "swimlane-beta\nA:::aa\nclassDef aa fill:red@ %% c\n",
    "swimlane-beta\n  A:::aa\n  classDef aa fill: red %% c\n",
  ],
  [
    "the linkStyle of a swimlane diagram",
    "swimlane-beta\nA-->B\nlinkStyle 0 stroke:red@ %% c\n",
    "swimlane-beta\n  A --> B\n  linkStyle 0 stroke: red %% c\n",
  ],
  [
    "the default linkStyle of a swimlane diagram",
    "swimlane-beta\nA-->B\nlinkStyle default stroke:red@ %% c\n",
    "swimlane-beta\n  A --> B\n  linkStyle default stroke: red %% c\n",
  ],
]

describe("the whitespace at the end of a style", () => {
  it("keeps whitespace other than a space and a tab at the end of a style", async () => {
    for (const [name, character] of unusualWhitespace) {
      for (const [title, input, output] of keepsCharacters) {
        const formatted = await formatMermaid(input.replace("@", character))
        expect(formatted, `${name} at the end of ${title}`).toBe(
          output.replace("@", character),
        )
        expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
      }
    }
  })

  it("keeps the character after a `;` and after a directive that the line rule removes", async () => {
    for (const [name, character] of unusualWhitespace) {
      for (const [title, input, output] of keepsCharactersAfterIgnoredText) {
        const formatted = await formatMermaid(input.replace("@", character))
        expect(formatted, `${name} after ${title}`).toBe(
          output.replace("@", character),
        )
        expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
      }
    }
  })

  it("keeps a vertical tab and a form feed at the end of the classDef of an ER diagram", async () => {
    for (const character of ["\u000b", "\u000c"]) {
      const formatted = await formatMermaid(
        `erDiagram\nA ||--o{ B : has\nclassDef k fill:#f00${character}\nclass A k\n`,
      )
      expect(formatted, JSON.stringify(character)).toContain(
        `\n  classDef k fill:#f00${character}\n`,
      )
      expect(await formatMermaid(formatted), JSON.stringify(character)).toBe(
        formatted,
      )
      const afterDirective = await formatMermaid(
        `erDiagram\nA ||--o{ B : has\nclassDef k fill:#f00 %%{init: {}}%%${character}\nclass A k\n`,
      )
      expect(afterDirective, JSON.stringify(character)).toContain(
        `\n  classDef k fill:#f00 %%{init: {}}%%${character}\n`,
      )
    }
  })

  it("leaves out whitespace at the end of a style that the figure does not need", async () => {
    for (const [name, character] of unusualWhitespace) {
      for (const [title, input, output] of dropsCharacters) {
        const formatted = await formatMermaid(input.replace("@", character))
        expect(formatted, `${name} at the end of ${title}`).toBe(
          output.replace("@", ""),
        )
      }
    }
    // A form feed is whitespace in CSS, so a class diagram needs no more of it
    // than a space or a tab.
    expect(
      await formatMermaid("classDiagram\nclass A\nstyle A fill:red\u000c\n"),
    ).toBe("classDiagram\n  class A\n  style A fill: red\n")
  })

  it("rejects whitespace other than a space and a tab at the end of a style where mermaid.js rejects it", async () => {
    // The pinned version rejects a no-break space, U+3000, a vertical tab, and
    // a byte order mark in a requirement diagram, a use case diagram, and a
    // Venn diagram, and all of them but a vertical tab in a quadrant chart.
    const requirement =
      "requirementDiagram\nrequirement r {\nid: 1\ntext: t\nrisk: low\nverifymethod: test\n}\n"
    const statements: readonly (readonly [string, string])[] = [
      [
        "the style of a requirement diagram",
        `${requirement}style r fill:#f00@\n`,
      ],
      [
        "the classDef of a requirement diagram",
        `${requirement}classDef c fill:#f00@\nclass r c\n`,
      ],
      [
        "the style of a use case diagram",
        "usecase-beta\nactor A\nstyle A fill:#f00@\n",
      ],
      [
        "the classDef of a use case diagram",
        "usecase-beta\nactor A:::c\nclassDef c fill:#f00@\n",
      ],
      ["the style of a Venn diagram", "venn-beta\nset A\nstyle A fill:#f00@\n"],
    ]
    const quadrant =
      "quadrantChart\nx-axis L --> R\nQ:::c1: [0.6, 0.3]\nclassDef c1 color: #f00@\n"
    const rejected: [string, string][] = []
    for (const [name, character] of unusualWhitespace) {
      for (const [title, input] of statements) {
        rejected.push([
          `${name} at the end of ${title}`,
          input.replace("@", character),
        ])
      }
      if (character !== "\u000b") {
        rejected.push([
          `${name} at the end of the classDef of a quadrant chart`,
          quadrant.replace("@", character),
        ])
      }
    }
    for (const [title, input] of rejected) {
      const error: unknown = await formatMermaid(input).catch((e: unknown) => e)
      expect(error, title).toBeInstanceOf(SyntaxError)
    }
  })

  it("leaves out a vertical tab at the end of the classDef of a quadrant chart", async () => {
    const quadrant =
      "quadrantChart\nx-axis L --> R\nQ:::c1: [0.6, 0.3]\nclassDef c1 color: #f00@\n"
    const formatted = await formatMermaid(quadrant.replace("@", "\u000b"))
    expect(formatted).toBe(
      "quadrantChart\n  x-axis L --> R\n  Q:::c1: [0.6, 0.3]\n  classDef c1 color: #f00\n",
    )
    expect(await formatMermaid(formatted), "twice").toBe(formatted)
  })

  it("leaves out the spaces and tabs at the end of a style", async () => {
    for (const [title, input] of [
      ...keepsCharacters,
      ...keepsCharactersAfterIgnoredText,
      ...dropsCharacters,
    ]) {
      const formatted = await formatMermaid(input.replace("@", " \t "))
      expect(formatted, title).not.toContain(" \n")
      expect(formatted, title).not.toContain("\t\n")
      expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
    }
  })

  it("leaves out a form feed at the end of a style that CSS reads as whitespace", async () => {
    for (const [title, input, output] of dropsFormFeed) {
      const formatted = await formatMermaid(input.replace("@", "\u000c"))
      expect(formatted, `a form feed at the end of ${title}`).toBe(output)
      expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
    }
  })

  it("spaces a directive after a blank linkStyle stroke before a form feed", async () => {
    const written =
      "flowchart LR\nA-->B\nlinkStyle default stroke:%%{x}%%\u000c\nlinkStyle 0 stroke:#f00\n"
    const formatted = await formatMermaid(written)
    expect(formatted).toBe(
      "flowchart LR\n  A --> B\n  linkStyle default stroke: %%{x}%%\n  linkStyle 0 stroke: #f00\n",
    )
    expect(await formatMermaid(formatted), "twice").toBe(formatted)
  })

  it.each([
    [
      "a form feed after a blank linkStyle stroke before a linkStyle",
      "flowchart LR",
      "\u000c\n",
      "\u000c\n",
    ],
    [
      "a form feed after a blank linkStyle stroke before a space",
      "flowchart LR",
      "\u000c \n",
      "\u000c\n",
    ],
    [
      "a form feed after a blank linkStyle stroke before a ;",
      "flowchart LR",
      "\u000c;\n",
      "\u000c\n",
    ],
    [
      "a form feed after a blank linkStyle stroke before a space, a tab, and a ;",
      "flowchart LR",
      "\u000c \t;\n",
      "\u000c\n",
    ],
    [
      "a space and a form feed after a blank linkStyle stroke before a space",
      "flowchart LR",
      " \u000c \n",
      " \u000c\n",
    ],
    [
      "a form feed after a blank linkStyle stroke before a statement",
      "flowchart LR",
      "\u000c accDescr {}\n",
      "\u000c\n  accDescr {}\n",
    ],
    [
      "a form feed after a blank linkStyle stroke in swimlane",
      "swimlane-beta LR",
      "\u000c\n",
      "\u000c\n",
    ],
    [
      "a form feed after a blank linkStyle stroke in agentflow",
      "agentflow-beta TB",
      "\u000c\n",
      "\u000c\n",
    ],
  ])("keeps %s", async (_name, header, end, printedEnd) => {
    const written = `${header}\nA-->B\nlinkStyle default stroke:${end}linkStyle 0 stroke:#f00\n`
    const formatted = await formatMermaid(written)
    expect(formatted).toBe(
      `${header}\n  A --> B\n  linkStyle default stroke:${printedEnd}  linkStyle 0 stroke: #f00\n`,
    )
    expect(await formatMermaid(formatted), "twice").toBe(formatted)
  })

  it("leaves out the spaces and tabs after the character", async () => {
    for (const [name, character] of unusualWhitespace) {
      const written = `${character} \t `
      for (const [title, input, output] of [
        ...printsAfterStyles,
        ...keepsCharactersAfterIgnoredText,
      ]) {
        const formatted = await formatMermaid(input.replace("@", written))
        expect(formatted, `${name} and blanks at the end of ${title}`).toBe(
          output.replace("@", character),
        )
      }
    }
  })

  it("keeps the whitespace after the last `;` of a line that holds another `;` that stays", async () => {
    for (const blanks of ["", " ", "\t", " \t ", "\u000c"]) {
      for (const [title, input, output] of keepsSecondSemicolon) {
        const formatted = await formatMermaid(input.replace("@", blanks))
        expect(formatted, `${JSON.stringify(blanks)} after ${title}`).toBe(
          output.replace("@", blanks),
        )
        expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
      }
    }
  })

  it("prints a run before a character that CSS does not read as whitespace as one space, also before a `;` that a treemap drops", async () => {
    for (const end of ["", ";"]) {
      const formatted = await formatMermaid(
        `treemap\nclassDef aa fill:red\t\u000b\u000c\u00a0${end}\n`,
      )
      expect(formatted, JSON.stringify(end)).toBe(
        "treemap\n  classDef aa fill: red \u000b \u00a0\n",
      )
      expect(await formatMermaid(formatted), JSON.stringify(end)).toBe(
        formatted,
      )
    }
  })

  it("keeps the whitespace that ends an escape of hexadecimal digits before a character that CSS does not read as whitespace", async () => {
    for (const [written, printed] of [
      ["\u000c\u000c", "\u000c "],
      ["  ", "  "],
    ]) {
      const formatted = await formatMermaid(
        `treemap\nclassDef aa font-family:\\41${written}\u00a0;\n`,
      )
      expect(formatted, JSON.stringify(written)).toBe(
        `treemap\n  classDef aa font-family: \\41${printed}\u00a0\n`,
      )
      expect(await formatMermaid(formatted), JSON.stringify(written)).toBe(
        formatted,
      )
    }
  })

  it("leaves out the whitespace after the last `;` of a treemap line that holds another `;` that stays", async () => {
    for (const blanks of ["", " ", "\t", " \t ", "\u000c"]) {
      const formatted = await formatMermaid(
        `treemap\nclassDef aa a:b:#F9F;%%{init: {}}%%;${blanks}\n"A"\n`,
      )
      expect(formatted, JSON.stringify(blanks)).toBe(
        'treemap\n  classDef aa a:b:#F9F;%%{init: {}}%%;\n  "A"\n',
      )
    }
  })

  it("leaves out the last `;` of a flowchart line that holds another `;` that stays", async () => {
    for (const blanks of [" ", "\t", " \t ", "\u000c"]) {
      for (const [title, input, output] of dropsAfterSecondSemicolon) {
        const formatted = await formatMermaid(input.replace("@", blanks))
        expect(formatted, `${JSON.stringify(blanks)} after ${title}`).toBe(
          output,
        )
        expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
      }
    }
  })

  it("leaves out the whitespace after a directive at the end of the classDef of a treemap", async () => {
    for (const blanks of ["", " ", "\t", "\u000c", "  "]) {
      const formatted = await formatMermaid(
        `treemap\nclassDef kk fill:red %%{init: {}}%%${blanks}\n"A"\n`,
      )
      expect(formatted, JSON.stringify(blanks)).toBe(
        'treemap\n  classDef kk fill: red %%{init: {}}%%\n  "A"\n',
      )
      expect(await formatMermaid(formatted), "treemap twice").toBe(formatted)
    }
  })

  it("keeps a character that CSS does not read as whitespace among form feeds at the end of the classDef of a treemap", async () => {
    // The spaces, tabs, and form feeds after the last such character are left
    // out as at the end of any style, and a run before it is one space.
    for (const [blanks, kept] of [
      ["\u00a0\f", "\u00a0"],
      ["\f\u00a0", " \u00a0"],
      ["\u000b\f", "\u000b"],
      [" \u000b\f", " \u000b"],
      ["\u00a0 \t", "\u00a0"],
      ["\u00a0\f \t", "\u00a0"],
      ["\t\u00a0", " \u00a0"],
    ]) {
      const formatted = await formatMermaid(
        `treemap\nclassDef kk fill:red${blanks}\n"A"\n`,
      )
      expect(formatted, JSON.stringify(blanks)).toBe(
        `treemap\n  classDef kk fill: red${kept}\n  "A"\n`,
      )
      expect(await formatMermaid(formatted), "treemap twice").toBe(formatted)
    }
  })

  it("keeps a character that CSS does not read as whitespace beside a directive at the end of the classDef of a treemap", async () => {
    for (const [before, after, kept] of [
      ["", "\u00a0\f", "\u00a0"],
      ["", "\f\u00a0", " \u00a0"],
      ["", " \u000b ", " \u000b"],
      ["", "\u00a0  ", "\u00a0"],
      ["", "  \u00a0", " \u00a0"],
      ["\u00a0", "  ", "  "],
      ["\u000b", "\f", "\f"],
    ]) {
      const written = `treemap\nclassDef kk fill:red${before} %%{init: {}}%%${after}\n"A"\n`
      const formatted = await formatMermaid(written)
      expect(formatted, JSON.stringify([before, after])).toBe(
        `treemap\n  classDef kk fill: red${before} %%{init: {}}%%${kept}\n  "A"\n`,
      )
      expect(await formatMermaid(formatted), "treemap twice").toBe(formatted)
    }
  })

  it("keeps a character that CSS does not read as whitespace among form feeds after the styles", async () => {
    for (const [written, kept] of [
      ["\u00a0\f", "\u00a0"],
      ["\f\u00a0", " \u00a0"],
      ["\u000b\f", "\u000b"],
      [" \f\u3000 \f", " \u3000"],
    ]) {
      for (const [title, input, output] of printsAfterStyles) {
        const formatted = await formatMermaid(input.replace("@", written))
        expect(
          formatted,
          `${JSON.stringify(written)} at the end of ${title}`,
        ).toBe(output.replace("@", kept))
      }
    }
  })

  it("keeps a no-break space before a comment at the end of a flowchart style", async () => {
    const output = "flowchart LR\n  A\n  style A fill: red\u00a0 %% c\n"
    expect(
      await formatMermaid("flowchart LR\nA\nstyle A fill:red\u00a0 %% c\n"),
    ).toBe(output)
    expect(await formatMermaid(output)).toBe(output)
  })

  it("prints a form feed before a comment as one space", async () => {
    for (const [title, input, output] of beforeComment) {
      const formatted = await formatMermaid(input.replace("@", "\f"))
      expect(formatted, title).toBe(output)
      expect(await formatMermaid(formatted), `${title} twice`).toBe(formatted)
    }
  })

  it("keeps a form feed before a comment where a version that counts reads the text as words", async () => {
    expect(
      await formatMermaid(
        "classDiagram\nclass A:::aa\nclassDef aa fill:red\f %% c\n",
      ),
    ).toBe("classDiagram\n  class A:::aa\n  classDef aa fill: red\f %% c\n")
    expect(
      await formatMermaid(
        "stateDiagram-v2\nA --> B\nstyle A fill:red\f %% c\n",
      ),
    ).toBe("stateDiagram-v2\n  A --> B\n  style A fill: red\f %% c\n")
  })

  it("prints a mixed whitespace run before a comment as one space", async () => {
    expect(
      await formatMermaid("flowchart LR\nA\nstyle A fill:red\t\f \f\t%% c\n"),
    ).toBe("flowchart LR\n  A\n  style A fill: red %% c\n")
  })

  it("keeps form feeds in other parts of a style", async () => {
    const input =
      'treemap\nclassDef aa font-family:Arial\f Black,fill:red\f,stroke:blue\f %%{init: {}}%%\n"A"\n'
    const formatted = await formatMermaid(input)
    expect(formatted).toBe(
      'treemap\n  classDef aa font-family: Arial\f Black, fill: red\f, stroke: blue\f %%{init: {}}%%\n  "A"\n',
    )
    expect(await formatMermaid(formatted)).toBe(formatted)
    expect(
      await formatMermaid('treemap\nclassDef aa font-family:Arial\\ \n"A"\n'),
    ).toBe('treemap\n  classDef aa font-family: Arial\\ \n  "A"\n')
  })
})

/** Fixed failures where a directive follows the end of a style. */
const directiveStyleEnds: readonly (readonly [string, string, string])[] = [
  [
    "agentflow style: a vertical tab and a semicolon before a directive become a space, and the color is in lower case",
    "agentflow-beta TB\nflow F\nA --> B\nend\nstyle A fill:#F9F\u000b;%%{init: {}}%%\n",
    "agentflow-beta TB\n  flow F\n    A --> B\n  end\n  style A fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "agentflow style: a vertical tab before a directive that a no-break space follows",
    "agentflow-beta TB\nflow F\nA --> B\nend\nstyle A fill:#F9F\u000b%%{init: {}}%%\u00a0\n",
    "agentflow-beta TB\n  flow F\n    A --> B\n  end\n  style A fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "block style: a vertical tab and a semicolon before a directive",
    "block-beta\nA B\nstyle A fill:#F9F\u000b;%%{init: {}}%%\n",
    "block-beta\n  A B\n  style A fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "state classDef: a no-break space before a directive",
    "stateDiagram-v2\nA --> B\nclassDef k fill:#F9F\u00a0%%{init: {}}%%\n",
    "stateDiagram-v2\n  A --> B\n  classDef k fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "agentflow style: a byte order mark before a directive",
    "agentflow-beta TB\nflow F\nA --> B\nend\nstyle A fill:#F9F\ufeff%%{init: {}}%%\n",
    "agentflow-beta TB\n  flow F\n    A --> B\n  end\n  style A fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "agentflow style: U+2028 before a directive",
    "agentflow-beta TB\nflow F\nA --> B\nend\nstyle A fill:#F9F\u2028%%{init: {}}%%\n",
    "agentflow-beta TB\n  flow F\n    A --> B\n  end\n  style A fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "agentflow style: U+2029 before a directive",
    "agentflow-beta TB\nflow F\nA --> B\nend\nstyle A fill:#F9F\u2029%%{init: {}}%%\n",
    "agentflow-beta TB\n  flow F\n    A --> B\n  end\n  style A fill: #f9f %%{init: {}}%%\n",
  ],
  [
    "state classDef entity before a directive and an ignored semicolon with a form feed",
    "stateDiagram-v2\nA --> B\nclass A k\nclassDef k fill:#F9F;%%{init: {}}%%;\f\n",
    "stateDiagram-v2\n  A --> B\n  class A k\n  classDef k fill:#F9F;%%{init: {}}%%;\n",
  ],
  [
    "state classDef final entity before a directive and an ignored semicolon with a form feed",
    "stateDiagram-v2\nA --> B\nclass A k\nclassDef k fill:red,stroke:#ABC;%%{init: {}}%%;\f\n",
    "stateDiagram-v2\n  A --> B\n  class A k\n  classDef k fill:red,stroke:#ABC;%%{init: {}}%%;\n",
  ],
  [
    "state style entity before a directive and an ignored semicolon with a form feed",
    "stateDiagram-v2\nA --> B\nstyle A fill:red,stroke:#ABC;%%{init: {}}%%;\f\n",
    "stateDiagram-v2\n  A --> B\n  style A fill:red,stroke:#ABC;%%{init: {}}%%;\n",
  ],
]

describe("style ends before directives", () => {
  it.each(directiveStyleEnds)("%s", async (_name, input, output) => {
    const formatted = await formatMermaid(input)
    expect(formatted).toBe(output)
    expect(await formatMermaid(formatted)).toBe(formatted)
    const embedded = defaultEmbedded()
    const before = dbOfText(input, embedded)
    const after = dbOfText(formatted, embedded)
    expect(dbForFormattingComparison(before, after, input, formatted)).toEqual(
      before,
    )
  })

  it("does not restore a changed color before a kept non-CSS character", () => {
    const input = "flowchart LR\nA\nstyle A fill:#ABC,stroke:#F9F\u00a0 \n"
    const output =
      "flowchart LR\n  A\n  style A fill: #abc,stroke: #f9f\u00a0 \n"
    const embedded = defaultEmbedded()
    const before = dbOfText(input, embedded)
    const after = dbOfText(output, embedded)
    expect(dbForFormattingComparison(before, after, input, output)).not.toEqual(
      before,
    )
  })
})

/**
 * A closing `end` after a style that ends in a character that CSS does not read
 * as whitespace. A closing moves only where the members stay, with the `;` that
 * become members once the text is printed (docs/flowchart.md, Statements one
 * per line, and docs/agentflow.md, Kept lines).
 */
const closingsAfterUnusualStyleEnds: readonly Case[] = [
  [
    "a subgraph whose style a description block follows",
    'flowchart LR\nsubgraph P\nA-->click;\nend\nsubgraph S\nstyle A fill:red\u00a0accDescr {\n};A-->click;\nend\nsubgraph S\nA["style:#x"]-->click;; %%{init: {}}%% end;\nsubgraph ";"\nend\n',
    'flowchart LR\n  subgraph P\n    A --> click;\n  end\n  subgraph S\n    style A fill: red\u00a0accDescr {\n    };A --> click;\n  end\n  subgraph S\n    A["style:#x"] --> click;; %%{init: {}}%% end;\n  subgraph ";"\n  end\n',
  ],
  [
    "a `;` that becomes a member where a style follows it",
    'flowchart LR\nsubgraph P\nA-->click;\nend\nsubgraph "S"accDescr {\n};style A fill:red\u000b\nend\nsubgraph S\nA["style:#x"]-->click;; %%{init: {}}%% end;\n',
    'flowchart LR\n  subgraph P\n    A --> click;\n  end\n  subgraph S\n    accDescr {}\n    style A fill: red\u000b\n  end\n  subgraph S\n    A["style:#x"] --> click;; %%{init: {}}%%\n  end\n',
  ],
  [
    "such a `;` in a subgraph inside another",
    'flowchart LR\nsubgraph P\nA-->click;\nend\nsubgraph O\nsubgraph "S"accDescr {\n};style A fill:red\u000b\nend\nend\nsubgraph S\nA["style:#x"]-->click;; %%{init: {}}%% end;\n',
    'flowchart LR\n  subgraph P\n    A --> click;\n  end\n  subgraph O\n    subgraph S\n      accDescr {}\n      style A fill: red\u000b\n    end\n  end\n  subgraph S\n    A["style:#x"] --> click;; %%{init: {}}%%\n  end\n',
  ],
  [
    "such a `;` in a `global` of an agentflow diagram",
    'agentflow-beta TB\nglobal accDescr {\n};classDef c fill:red\u000b\nend\nflow S\naccDescr %%{x}%%{style:#x}accDescr {};end\nflow ";"\nend\n',
    'agentflow-beta TB\n  global\n    accDescr {}\n    classDef c fill: red\u000b\n  end\n  flow S\naccDescr %%{x}%%{style:#x}accDescr {};end\n  flow ";"\n  end\n',
  ],
  [
    "such a `;` of a `global` in a `flow`",
    'agentflow-beta TB\nflow Outer["Outer"]\nglobal accDescr {\n};classDef c fill:red\u000b\nend\nend;Z[style:#z;]\nflow S\naccDescr %%{x}%%{style:#x}accDescr {};end\nflow ";"\nend\n',
    'agentflow-beta TB\n  flow Outer["Outer"]\n    global\n      accDescr {}\n      classDef c fill: red\u000b\n    end\n  end;Z[style:#z;]\n  flow S\naccDescr %%{x}%%{style:#x}accDescr {};end\n  flow ";"\n  end\n',
  ],
  [
    "a subgraph that follows a line of several statements on its last line",
    'flowchart TB\nsubgraph S\nA["style:#x"]-->click;; %%{init: {}}%% end;\nsubgraph P\nstyle A fill:red\u00a0\nB[";"];end;subgraph S\nA accDescr {\n};C[";"];end\nsubgraph ";"\nend\n',
    'flowchart TB\n  subgraph S\n    A["style:#x"] --> click;; %%{init: {}}%% end;\n  subgraph P\n    style A fill: red\u00a0\n    B[";"]; end;subgraph S\n    A\n    accDescr {};C[";"];\n  end\n  subgraph ";"\n  end\n',
  ],
]

describe("a closing after a style that ends in such a character", () => {
  it.each(closingsAfterUnusualStyleEnds)("%s", async (_name, input, output) => {
    const formatted = await formatMermaid(input)
    expect(formatted).toBe(output)
    expect(await formatMermaid(formatted)).toBe(formatted)
    const embedded = defaultEmbedded()
    const before = dbOfText(input, embedded)
    const after = dbOfText(formatted, embedded)
    expect(dbForFormattingComparison(before, after, input, formatted)).toEqual(
      before,
    )
  })
})

it("a block whose move would give a member to another subgraph stays, with the closing that depends on it", async () => {
  const input =
    'flowchart TB\nsubgraph S accDescr {};\nA accDescr {\n};B[";"]\nstyle A fill:red\u00a0\nC[";"];end\nsubgraph S\nD["style:#x"]-->click;; %%{init: {}}%% end;\nsubgraph ";"\nend\n'
  const formatted = await formatMermaid(input)
  expect(formatted).toBe(
    'flowchart TB\n  subgraph S accDescr {};\n    A accDescr {\n    };B[";"]\n    style A fill: red\u00a0\n    C[";"];\n  end\n  subgraph S\n    D["style:#x"] --> click;; %%{init: {}}%% end;\n  subgraph ";"\n  end\n',
  )
  expect(await formatMermaid(formatted)).toBe(formatted)
  const embedded = defaultEmbedded()
  const before = dbOfText(input, embedded)
  const after = dbOfText(formatted, embedded)
  expect(dbForFormattingComparison(before, after, input, formatted)).toEqual(
    before,
  )
})

describe("styles that stand beside separators", () => {
  it.each([
    [
      "formats the styles of an empty style between two styles",
      "flowchart LR\n  A\n  classDef c fill:#f00 , ,stroke:#333\n",
      "flowchart LR\n  A\n  classDef c fill: #f00, , stroke: #333\n",
    ],
    [
      "formats the styles of a `;` that the line rule ignores before a comment on its line",
      "flowchart LR\n  A\n  classDef c fill:#f00; %% c\n",
      "flowchart LR\n  A\n  classDef c fill: #f00 %% c\n",
    ],
    [
      "formats the styles of a pair of `;` around U+2028 after the classDef of a block diagram",
      "block-beta\n  A\n  classDef c fill:#f00;\u2028;\n  class A c\n",
      "block-beta\n  A\n  classDef c fill: #f00\n  class A c\n",
    ],
    [
      "formats the styles of a pair of `;` around U+2028 after the classDef of a state diagram",
      "stateDiagram-v2\n  A\n  classDef c fill:#f00;\u2028;\n  class A c\n",
      "stateDiagram-v2\n  A\n  classDef c fill: #f00\n  class A c\n",
    ],
  ])("%s", async (_name, input, output) => {
    const formatted = await formatMermaid(input)
    expect(formatted).toBe(output)
    expect(await formatMermaid(formatted)).toBe(formatted)
    const embedded = defaultEmbedded()
    const before = dbOfText(input, embedded)
    const after = dbOfText(formatted, embedded)
    expect(dbForFormattingComparison(before, after, input, formatted)).toEqual(
      before,
    )
  })

  it.each([
    [
      "keeps a `;` on each side of U+2028 after the `style` of a block diagram",
      "block-beta\n  A\n  style A fill:#f00;\u2028;\n",
    ],
    [
      "keeps a `;` on each side of U+2028 after the `style` of a state diagram",
      "stateDiagram-v2\n  A\n  style A fill:#f00;\u2028;\n",
    ],
    [
      "keeps a `;` on each side of U+2028 after a classDef that three `;` follow",
      "block-beta\n  A\n  classDef c fill:#f00;;\u2028;\n",
    ],
  ])("%s", async (_name, input) => {
    expect(await formatMermaid(input)).toBe(input)
  })

  it.each([
    [
      "keeps the `;` of the ER line of a style before U+2028 and a comment",
      "erDiagram\n  A\n  style A fill:#f00;\u2028%% c\n",
    ],
    [
      "keeps the `;` of the ER line of a classDef before U+2028 and a comment",
      "erDiagram\n  A\n  classDef c fill:#f00;\u2028 %% c\n",
    ],
    [
      "keeps the `;` of the ER line of a style before U+2028 and a directive",
      "erDiagram\n  A\n  style A fill:#f00;\u2028%%{init: {}}%%\n",
    ],
    [
      "keeps the `;` of the ER line of a style before a directive, U+2028, and a comment",
      "erDiagram\n  A\n  style A fill:#f00;%%{init: {}}%%\u2028%% c\n",
    ],
    [
      "keeps the `;` of the ER line of a style of an entity with attributes before U+2028 and a comment",
      "erDiagram\n  A {\n    int a\n  }\n  style A fill:#f00;\u2028%% c\n",
    ],
  ])("%s", async (_name, input) => {
    expect(await formatMermaid(input)).toBe(input)
  })

  it.each([
    [
      "keeps the `;` of a block-beta classDef around a directive and U+2028",
      "block-beta",
    ],
    [
      "keeps the `;` of a stateDiagram-v2 classDef around a directive and U+2028",
      "stateDiagram-v2",
    ],
  ])("%s", async (_name, header) => {
    const input = `${header}\n  A\n  classDef c fill:#f00;%%{init: {}}%%\u2028;\n`
    expect(await formatMermaid(input)).toBe(input)
  })

  it.each([
    [
      "keeps both `;` of a block-beta classDef whose colon a backslash escapes",
      "block-beta",
    ],
    [
      "keeps both `;` of a stateDiagram-v2 classDef whose colon a backslash escapes",
      "stateDiagram-v2",
    ],
  ])("%s", async (_name, header) => {
    const input = `${header}\n  A\n  classDef c x\\:#f00;;\n`
    expect(await formatMermaid(input)).toBe(input)
  })

  it.each([
    [
      "keeps the space that a backslash escapes before a no-break space in a flowchart",
      "flowchart LR\n  A",
    ],
    [
      "keeps the space that a backslash escapes before a no-break space in a class diagram",
      "classDiagram\n  class A",
    ],
  ])("%s", async (_name, header) => {
    const input = `${header}\n  style A fill:red\\  \u00a0\n`
    const output = `${header}\n  style A fill: red\\  \u00a0\n`
    const formatted = await formatMermaid(input)
    expect(formatted).toBe(output)
    expect(await formatMermaid(formatted)).toBe(formatted)
  })

  it.each([
    [
      "counts two backslashes before a space as no escape in a flowchart",
      "flowchart LR\n  A",
    ],
    [
      "counts two backslashes before a space as no escape in a class diagram",
      "classDiagram\n  class A",
    ],
  ])("%s", async (_name, header) => {
    const input = `${header}\n  style A fill:red\\\\  \u00a0\n`
    const output = `${header}\n  style A fill: red\\\\ \u00a0\n`
    const formatted = await formatMermaid(input)
    expect(formatted).toBe(output)
    expect(await formatMermaid(formatted)).toBe(formatted)
  })

  it.each([
    [
      "drops only the first `;` around U+2028 after a flowchart style",
      "flowchart LR",
    ],
    [
      "drops only the first `;` around U+2028 after a swimlane style",
      "swimlane-beta LR",
    ],
    [
      "drops only the first `;` around U+2028 after an agentflow style",
      "agentflow-beta TB",
    ],
  ])("%s", async (_name, header) => {
    expect(
      await formatMermaid(`${header}\n  A\n  style A fill:#f00;\u2028;\n`),
    ).toBe(`${header}\n  A\n  style A fill:#f00\u2028;\n`)
  })
  it("keeps the last `;` beside an entity before a no-break space", async () => {
    const text =
      "classDiagram\n  class A\n  style A fill:#f00;stroke:red;\u00a0\n"
    expect(await formatMermaid(text)).toBe(text)
  })
})
