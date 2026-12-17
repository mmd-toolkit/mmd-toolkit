/**
 * Formats the lines of the sentences that print one space where whitespace
 * stands between a directive and a comment, or before a directive that ends a
 * line (docs/journey.md, docs/gantt.md, docs/timeline.md, docs/usecase.md, and
 * docs/sequence.md): Prettier prints a no-break space, a form feed, a vertical
 * tab, U+3000, U+2002, U+FEFF, and runs of them between a block comment and a
 * line comment, and between a statement and a block comment, as one space in
 * every parser of JavaScript.
 * Each example formats to the text with one space, formatting again changes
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
async function expectKept(input: string, output: string): Promise<void> {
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
const examples: readonly (readonly [string, string, string])[] = [
  [
    "journey: a percent comment line, U+2028, a directive, a no-break space, and a comment",
    "journey\n% c \u2028 %%{x}%%\u00a0%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+3000, and a comment",
    "journey\n% c \u2028 %%{x}%%\u3000%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, a form feed, and a comment",
    "journey\n% c \u2028 %%{x}%%\f%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, a vertical tab, and a comment",
    "journey\n% c \u2028 %%{x}%%\u000b%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+FEFF, and a comment",
    "journey\n% c \u2028 %%{x}%%\ufeff%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2002, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2002%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, two no-break spaces, and a comment",
    "journey\n% c \u2028 %%{x}%%\u00a0\u00a0%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, a space and a no-break space, and a comment",
    "journey\n% c \u2028 %%{x}%% \u00a0%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, a no-break space, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u00a0%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+3000, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u3000%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, a form feed, and a comment",
    "gantt\n% c \u2028 %%{x}%%\f%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, a vertical tab, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u000b%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+FEFF, and a comment",
    "gantt\n% c \u2028 %%{x}%%\ufeff%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2002, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2002%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, two no-break spaces, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u00a0\u00a0%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, a space and a no-break space, and a comment",
    "gantt\n% c \u2028 %%{x}%% \u00a0%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, a no-break space, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u00a0%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+3000, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u3000%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, a form feed, and a comment",
    "timeline\n# c \u2028 %%{x}%%\f%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, a vertical tab, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u000b%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+FEFF, and a comment",
    "timeline\n# c \u2028 %%{x}%%\ufeff%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2002, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2002%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, two no-break spaces, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u00a0\u00a0%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, a space and a no-break space, and a comment",
    "timeline\n# c \u2028 %%{x}%% \u00a0%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, a no-break space, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u00a0%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+3000, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u3000%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, a form feed, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\f%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, a vertical tab, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u000b%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+FEFF, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\ufeff%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2002, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2002%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, two no-break spaces, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u00a0\u00a0%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, a space and a no-break space, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%% \u00a0%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "sequence: the data block of a participant, a no-break space, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u00a0%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+3000, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u3000%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, a form feed, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\f%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, a vertical tab, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u000b%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+FEFF, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\ufeff%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2002, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2002%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, two no-break spaces, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u00a0\u00a0%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, a space and a no-break space, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z} \u00a0%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, a no-break space, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u00a0%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+3000, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u3000%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, a form feed, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\f%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, a vertical tab, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u000b%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+FEFF, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\ufeff%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2002, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2002%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, two no-break spaces, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u00a0\u00a0%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, a space and a no-break space, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x \u00a0%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
]

describe("whitespace before a comment or a directive after a directive", () => {
  it.each(examples)("prints %s as one space", async (_name, input, output) => {
    await expectKept(input, output)
  })
})
