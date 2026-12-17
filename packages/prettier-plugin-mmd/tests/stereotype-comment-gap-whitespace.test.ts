/**
 * Formats the stereotype of an actor that a comment line crosses after a
 * U+2028, with a whitespace character between them (docs/usecase.md,
 * Stereotypes): mermaid.js removes that whitespace with the comment line, and
 * the formatter prints one space in its place, whatever the character is. The
 * Db that the tree denotes is the same, and formatting again changes nothing.
 * The characters are written as escapes, and no file holds them.
 */
import { describe, expect, it } from "vitest"
import { formatMermaid } from "./helpers.ts"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"

/** The title of an example, the text, and the text as the formatter prints it. */
const examples: readonly (readonly [string, string, string])[] = [
  [
    "usecase: U+2028 with a no-break space after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u00a0%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with a form feed after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\f%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with a vertical tab after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u000b%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+3000 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u3000%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+FEFF after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\ufeff%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+1680 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u1680%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+202F after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u202f%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+205F after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u205f%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2000 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2000%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2001 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2001%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2002 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2002%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2003 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2003%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2004 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2004%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2005 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2005%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2006 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2006%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2007 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2007%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2008 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2008%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+2009 after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u2009%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
  [
    "usecase: U+2028 with U+200A after it in the stereotype of an actor, before a comment line",
    "usecase-beta\nactor A << x\u2028\u200a%% c\n  y >>\n",
    "usecase-beta\n  actor A << x\u2028 %% c\n  y >>\n",
  ],
]

describe("a whitespace character between U+2028 and a comment line in a stereotype", () => {
  it.each(examples)("%s", async (_title, input, output) => {
    expect(await formatMermaid(input, "diagram.mmd", {})).toBe(output)
    expect(await formatMermaid(output, "diagram.mmd", {})).toBe(output)
    const dbBefore = dbOfText(input, defaultEmbedded())
    expect(
      dbForFormattingComparison(
        dbBefore,
        dbOfText(output, defaultEmbedded()),
        input,
        output,
      ),
    ).toEqual(dbBefore)
  })
})
