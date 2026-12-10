/**
 * A line whose leading whitespace holds a form feed, a vertical tab, a no-break
 * space, U+3000, U+2003, or U+FEFF is printed with the indentation of its place
 * in the structure, and the character is not kept: the Indentation sections of
 * the documents of Gantt, journey, state, and timeline diagrams. Those of Gantt
 * and timeline diagrams name U+2028 and U+2029 too. The characters are written
 * as escapes, and no file holds them: an editor offers to remove them each time
 * it opens such a file.
 */
import { describe, expect, it } from "vitest"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"
import { formatMermaid } from "./helpers.ts"

const whitespaceCharacters = [
  "\u000c",
  "\u000b",
  "\u00a0",
  "\u3000",
  "\u2003",
  "\ufeff",
] as const

const whitespaceCharactersAndLineSeparators = [
  ...whitespaceCharacters,
  "\u2028",
  "\u2029",
] as const

/** The leading whitespace: the character alone, and beside spaces and a tab. */
const leads = [
  (character: string) => character,
  (character: string) => `  ${character}`,
  (character: string) => `${character}\t `,
] as const

const cases = [
  {
    name: "gantt indentation written with another whitespace character",
    characters: whitespaceCharactersAndLineSeparators,
    input: (lead: string) => `gantt\nsection S\n${lead}t : 2020-01-01, 1d\n`,
    output: "gantt\n  section S\n    t : 2020-01-01, 1d\n",
  },
  {
    name: "journey indentation written with another whitespace character",
    characters: whitespaceCharacters,
    input: (lead: string) => `journey\nsection S\n${lead}t: 5: me\n`,
    output: "journey\n  section S\n    t: 5: me\n",
  },
  {
    name: "state indentation written with another whitespace character",
    characters: whitespaceCharacters,
    input: (lead: string) => `stateDiagram-v2\n${lead}A --> B\n`,
    output: "stateDiagram-v2\n  A --> B\n",
  },
  {
    name: "timeline indentation written with another whitespace character",
    characters: whitespaceCharactersAndLineSeparators,
    input: (lead: string) => `timeline\nsection S\n${lead}2020 : e\n`,
    output: "timeline\n  section S\n    2020 : e\n",
  },
] as const

describe("a line whose leading whitespace holds another whitespace character", () => {
  it.each(cases)("$name", async ({ characters, input, output }) => {
    for (const character of characters) {
      for (const lead of leads) {
        const text = input(lead(character))
        const formatted = await formatMermaid(text)
        expect(formatted).toBe(output)
        expect(await formatMermaid(formatted)).toBe(output)
        const dbBefore = dbOfText(text, defaultEmbedded())
        expect(
          dbForFormattingComparison(
            dbBefore,
            dbOfText(formatted, defaultEmbedded()),
            text,
            formatted,
          ),
        ).toEqual(dbBefore)
      }
    }
  })
})
