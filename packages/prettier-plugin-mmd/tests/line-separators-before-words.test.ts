/**
 * Formats the gaps that hold a U+2028 or a U+2029 before a word (docs/sequence.md,
 * Line separators): mermaid.js reads such a gap, with the spaces, tabs, and other
 * whitespace beside the character, as it reads spaces, so it is printed as one
 * space before a mark or a word, except where a line rule reads the character
 * differently or a version that counts draws the text differently.
 * Each example formats to the text that its group names, formatting again changes
 * nothing, and the Db that the tree denotes is the same. The characters are
 * written as escapes, and no file holds them.
 */
import { describe, expect, it } from "vitest"
import * as prettier from "prettier"
import plugin from "../src/index.ts"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"

/** Formats a text of a diagram. */
function format(text: string): Promise<string> {
  return prettier.format(text, { filepath: "diagram.mmd", plugins: [plugin] })
}

/**
 * Checks that formatting an example gives its formatted form, that formatting
 * again changes nothing, and that the Db that the tree denotes is the same for
 * both texts.
 */
async function expectFormatted(input: string, output: string): Promise<void> {
  expect(await format(input)).toBe(output)
  expect(await format(output)).toBe(output)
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
type Example = readonly [string, string, string]

const printedAsSpaces: readonly Example[] = [
  [
    "flowchart: U+2028 between the header and its direction",
    "flowchart\u2028LR\n  A\n",
    "flowchart LR\n  A\n",
  ],
  [
    "flowchart: U+2028 between an arrow and an id",
    "flowchart LR\n  A -->\u2028B\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: U+2028 between a keyword and an id",
    "flowchart LR\n  class\u2028A c\n",
    "flowchart LR\n  class A c\n",
  ],
  [
    "agentflow: U+2028 between the flow word and its id",
    "agentflow-beta TB\n  flow\u2028F\n    A\n  end\n",
    "agentflow-beta TB\n  flow F\n    A\n  end\n",
  ],
  [
    "block: U+2028 between an arrow and an id",
    "block-beta\n  A -->\u2028B\n",
    "block-beta\n  A --> B\n",
  ],
  [
    "c4: U+2028 between the colon of an accTitle line and its text",
    "C4Context\n  accTitle:\u2028Value\n",
    "C4Context\n  accTitle: Value\n",
  ],
  [
    "class: U+2028 between the class word and a name",
    "classDiagram\n  class\u2028Foo\n",
    "classDiagram\n  class Foo\n",
  ],
  [
    "er: U+2028 between the colon of an accDescr line and its text",
    "erDiagram\n  accDescr:\u2028D\n",
    "erDiagram\n  accDescr: D\n",
  ],
  [
    "gantt: U+2028 between the title word and its text",
    "gantt\n  title\u2028T\n",
    "gantt\n  title T\n",
  ],
  [
    "journey: U+2028 between the title word and its text",
    "journey\n  title\u2028T\n",
    "journey\n  title T\n",
  ],
  [
    "quadrant: U+2028 between the title word and its text",
    "quadrantChart\n  title\u2028T\n",
    "quadrantChart\n  title T\n",
  ],
  [
    "requirement: U+2028 between the colon of an accTitle line and its text",
    "requirementDiagram\n  accTitle:\u2028T\n",
    "requirementDiagram\n  accTitle: T\n",
  ],
  [
    "sequence: U+2028 between the actor word and an id",
    "sequenceDiagram\n  actor\u2028A\n",
    "sequenceDiagram\n  actor A\n",
  ],
  [
    "swimlane: U+2028 between the subgraph word and its id",
    "swimlane-beta\n  subgraph\u2028S\n  end\n",
    "swimlane-beta\n  subgraph S\n  end\n",
  ],
  [
    "timeline: U+2028 between the title word and its text",
    "timeline\n  title\u2028T\n",
    "timeline\n  title T\n",
  ],
  [
    "flowchart: U+2029 between an arrow and an id",
    "flowchart LR\n  A -->\u2029B\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: U+2028 with a space before it between an arrow and an id",
    "flowchart LR\n  A --> \u2028B\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: U+2028 with a space after it between an arrow and an id",
    "flowchart LR\n  A -->\u2028 B\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: U+2028 with a tab on each side between an arrow and an id",
    "flowchart LR\n  A -->\t\u2028\tB\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: U+2028 and a no-break space between an arrow and an id",
    "flowchart LR\n  A -->\u00a0\u2028B\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: two U+2028 between an arrow and an id",
    "flowchart LR\n  A -->\u2028\u2028B\n",
    "flowchart LR\n  A --> B\n",
  ],
  [
    "flowchart: U+2028 before an id that starts with a digit",
    "flowchart LR\n  A -->\u20281B\n",
    "flowchart LR\n  A --> 1B\n",
  ],
  [
    "flowchart: U+2028 before an id that starts with an underscore",
    "flowchart LR\n  A -->\u2028_B\n",
    "flowchart LR\n  A --> _B\n",
  ],
  [
    "flowchart: U+2028 before an id that starts with a letter that is no ASCII letter",
    "flowchart LR\n  A -->\u2028\u00e9B\n",
    "flowchart LR\n  A --> \u00e9B\n",
  ],
  [
    "flowchart: U+2028 before an id that starts with a Japanese character",
    "flowchart LR\n  A -->\u2028\u3042B\n",
    "flowchart LR\n  A --> \u3042B\n",
  ],
  [
    "sequence: U+2028 before an as that has an alias after it",
    "sequenceDiagram\n  participant A\u2028as B\n",
    "sequenceDiagram\n  participant A as B\n",
  ],
  [
    "sequence: U+2028 after an as",
    "sequenceDiagram\n  participant A as\u2028B\n",
    "sequenceDiagram\n  participant A as B\n",
  ],
  [
    "flowchart: U+2028 between the click word and the id",
    'flowchart LR\n  A\n  click\u2028A cb "t"\n',
    'flowchart LR\n  A\n  click A cb "t"\n',
  ],
]

const keptAsWritten: readonly Example[] = [
  [
    "flowchart: U+2028 before a word, with a directive in the gap",
    "flowchart LR\n  A -->\u2028%%{x}%%B\n",
    "flowchart LR\n  A -->\u2028%%{x}%%B\n",
  ],
  [
    "flowchart: U+2028 before the word that follows a directive",
    "flowchart LR\n  A -->%%{x}%%\u2028B\n",
    "flowchart LR\n  A -->%%{x}%%\u2028B\n",
  ],
  [
    "sequence: U+2028 between the title word and its text",
    "sequenceDiagram\n  title\u2028T\n  A ->> B: x\n",
    "sequenceDiagram\n  title\u2028T\n  A ->> B: x\n",
  ],
  [
    "c4: U+2028 between the title word and its text",
    'C4Context\n  title\u2028T\n  Person(a, "A")\n',
    'C4Context\n  title\u2028T\n  Person(a, "A")\n',
  ],
  [
    "class: U+2028 before the brace of an accDescr block",
    "classDiagram\n  accDescr\u2028{ direction RL }\n",
    "classDiagram\n  accDescr\u2028{ direction RL }\n",
  ],
  [
    "block: U+2028 in a classDef line, before a declaration",
    "block-beta\n  classDef c\u2028fill:#f00;x\n",
    "block-beta\n  classDef c\u2028fill:#f00;x\n",
  ],
  [
    "class: U+2028 on a line that holds direction",
    "classDiagram\n  class A\u2028 direction LR\n",
    "classDiagram\n  class A\u2028 direction LR\n",
  ],
  [
    "flowchart: U+2028 before a text that holds direction",
    "flowchart LR\n  A[\u2028 direction TB]\n",
    "flowchart LR\n  A[\u2028 direction TB]\n",
  ],
  [
    "er: U+2028 on a line that holds direction",
    "erDiagram\n  Direction\u2028lr\n  A\n",
    "erDiagram\n  Direction\u2028lr\n  A\n",
  ],
  [
    "requirement: U+2028 before the brace of a requirement",
    "requirementDiagram\n  requirement r\u2028{\n  }\n",
    "requirementDiagram\n  requirement r\u2028{\n  }\n",
  ],
  [
    "requirement: U+2028 on a line that holds direction",
    "requirementDiagram\n  direction\u2028rl\n",
    "requirementDiagram\n  direction\u2028rl\n",
  ],
  [
    "c4: U+2028 before a title that holds direction",
    "C4Context\n  title\u2028 direction LR\n",
    "C4Context\n  title\u2028 direction LR\n",
  ],
  [
    "state: U+2028 before a string that holds direction",
    'stateDiagram-v2\n  state\u2028"direction LR" as A\n',
    'stateDiagram-v2\n  state\u2028"direction LR" as A\n',
  ],
  [
    "state: U+2028 before a word",
    "stateDiagram-v2\n  state\u2028X\n",
    "stateDiagram-v2\n  state\u2028X\n",
  ],
  [
    "state: U+2028 between an arrow and an id",
    "stateDiagram-v2\n  A -->\u2028B\n",
    "stateDiagram-v2\n  A -->\u2028B\n",
  ],
  [
    "state: U+2028 before the name of a composite state",
    "stateDiagram-v2\n  state\u2028X {\n    A\n  }\n",
    "stateDiagram-v2\n  state\u2028X {\n    A\n  }\n",
  ],
  [
    "gantt: U+2028 between two words of a title",
    "gantt\n  title a\u2028b\n",
    "gantt\n  title a\u2028b\n",
  ],
  [
    "sequence: U+2028 between two words of the text of a message",
    "sequenceDiagram\n  A->>B: a\u2028b\n",
    "sequenceDiagram\n  A ->> B: a\u2028b\n",
  ],
  [
    "timeline: U+2028 between two words of a title",
    "timeline\n  title a\u2028b\n",
    "timeline\n  title a\u2028b\n",
  ],
  [
    "timeline: U+2028 in a title on the line of the header",
    "timeline TD title\u2028T\n",
    "timeline TD title\u2028T\n",
  ],
  [
    "timeline: U+2028 between the direction and a title on the line of the header",
    "timeline TD\u2028title T\n",
    "timeline TD\u2028title T\n",
  ],
  [
    "sequence: U+2028 before an as that ends a participant",
    "sequenceDiagram\n  participant A\u2028as\n",
    "sequenceDiagram\n  participant A\u2028as\n",
  ],
  [
    "sequence: U+2028 before an as that ends an actor",
    "sequenceDiagram\n  actor A\u2028as\n",
    "sequenceDiagram\n  actor A\u2028as\n",
  ],
  [
    "timeline: U+2028 before the word of a style line, where the line rule cuts the rule",
    "timeline\n  mystyle :\u2028x:#y;#z\n",
    "timeline\n  mystyle :\u2028x:#y;#z\n",
  ],
]

describe("a line separator before a word", () => {
  it.each(printedAsSpaces)(
    "prints %s as spaces",
    async (_name, input, output) => {
      await expectFormatted(input, output)
    },
  )

  it.each(keptAsWritten)("keeps %s", async (_name, input, output) => {
    await expectFormatted(input, output)
  })
})
