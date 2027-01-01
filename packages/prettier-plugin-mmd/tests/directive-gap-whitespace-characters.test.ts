/**
 * Formats the lines of the sentences that print one space where whitespace
 * stands between a directive and a comment, or before a directive that ends a
 * line (docs/journey.md, docs/gantt.md, docs/timeline.md, docs/usecase.md, and
 * docs/sequence.md): Prettier prints a no-break space, a form feed, a vertical
 * tab, U+3000, U+FEFF, U+1680, U+202F, U+205F, each of U+2000 to U+200A, and
 * runs of them between a block comment and a line comment, and between a
 * statement and a block comment, as one space in every parser of JavaScript.
 * Each example formats to the text with one space, formatting again changes
 * nothing, and the Db that the tree denotes is the same. A name in backquotes
 * before such a directive and the closing of a namespace is judged without the
 * directive, which is printed on a line of its own (docs/class.md, Quotes). Such
 * a character between two directives within a statement is not printed, and the
 * directives are spaced as on the printed line (docs/compatibility.md,
 * Directives that touch each other). The characters are written as escapes, and
 * no file holds them.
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
    "sequence: a no-break space between two directives within a statement",
    "sequenceDiagram\nautonumber 5 %%{x}%%\u00a0%%{y}%%2\n",
    "sequenceDiagram\n  autonumber 5 %%{x}%% %%{y}%%2\n",
  ],
  [
    "ER: a no-break space between two directives of a style",
    "erDiagram\nA\nstyle A x:y, %%{x}%%\u00a0%%{y}%%:a\n",
    "erDiagram\n  A\n  style A x:y, %%{x}%% %%{y}%%:a\n",
  ],
  [
    "ER: a no-break space between the comma of a style and a directive",
    "erDiagram\nA\nstyle A x:y,\u00a0%%{x}%%:a\n",
    "erDiagram\n  A\n  style A x:y, %%{x}%%:a\n",
  ],
  [
    "C4: a statement, a directive, and a no-break space",
    'C4Context\nPerson(a, "A")%%{x}%%\u00a0\n',
    'C4Context\n  Person(a, "A") %%{x}%%\n',
  ],
  [
    "C4: an accessibility line, a directive, and U+3000",
    "C4Context\naccDescr: a%%{x}%%\u3000\n",
    "C4Context\n  accDescr: a %%{x}%%\n",
  ],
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
  [
    "journey: a percent comment line, U+2028, a directive, U+2000, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2000%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2001, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2001%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2003, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2003%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2004, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2004%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2005, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2005%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2006, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2006%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2007, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2007%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2008, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2008%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+2009, and a comment",
    "journey\n% c \u2028 %%{x}%%\u2009%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+200A, and a comment",
    "journey\n% c \u2028 %%{x}%%\u200a%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+1680, and a comment",
    "journey\n% c \u2028 %%{x}%%\u1680%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+202F, and a comment",
    "journey\n% c \u2028 %%{x}%%\u202f%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "journey: a percent comment line, U+2028, a directive, U+205F, and a comment",
    "journey\n% c \u2028 %%{x}%%\u205f%% c\n\ntitle T\n",
    "journey\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2000, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2000%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2001, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2001%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2003, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2003%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2004, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2004%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2005, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2005%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2006, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2006%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2007, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2007%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2008, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2008%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+2009, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u2009%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+200A, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u200a%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+1680, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u1680%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+202F, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u202f%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "gantt: a percent comment line, U+2028, a directive, U+205F, and a comment",
    "gantt\n% c \u2028 %%{x}%%\u205f%% c\n\ntitle T\n",
    "gantt\n  % c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2000, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2000%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2001, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2001%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2003, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2003%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2004, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2004%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2005, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2005%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2006, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2006%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2007, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2007%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2008, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2008%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+2009, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u2009%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+200A, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u200a%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+1680, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u1680%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+202F, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u202f%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "timeline: a hash comment line, U+2028, a directive, U+205F, and a comment",
    "timeline\n# c \u2028 %%{x}%%\u205f%% c\n\ntitle T\n",
    "timeline\n  # c\n  %%{x}%% %% c\n\n  title T\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2000, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2000%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2001, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2001%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2003, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2003%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2004, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2004%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2005, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2005%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2006, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2006%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2007, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2007%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2008, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2008%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+2009, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u2009%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+200A, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u200a%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+1680, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u1680%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+202F, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u202f%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "usecase: an accTitle line, U+2028, a directive, U+205F, and a comment",
    "usecase-beta\naccTitle: T \u2028 %%{x}%%\u205f%% c\n\nactor B\n",
    "usecase-beta\n  accTitle: T\n  %%{x}%% %% c\n\n  actor B\n",
  ],
  [
    "sequence: the data block of a participant, U+2000, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2000%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2001, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2001%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2003, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2003%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2004, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2004%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2005, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2005%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2006, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2006%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2007, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2007%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2008, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2008%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+2009, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u2009%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+200A, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u200a%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+1680, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u1680%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+202F, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u202f%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the data block of a participant, U+205F, and a directive that ends the line",
    "sequenceDiagram\nparticipant E@{z}\u205f%%{init: {}}%%\n",
    "sequenceDiagram\n  participant E@{z} %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2000, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2000%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2001, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2001%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2003, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2003%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2004, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2004%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2005, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2005%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2006, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2006%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2007, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2007%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2008, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2008%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+2009, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u2009%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+200A, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u200a%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+1680, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u1680%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+202F, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u202f%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
  [
    "sequence: the text of a message, U+205F, and a directive that ends the line",
    "sequenceDiagram\nA->>B: x\u205f%%{init: {}}%%\n",
    "sequenceDiagram\n  A ->> B: x %%{init: {}}%%\n",
  ],
]

describe("whitespace before a comment or a directive after a directive", () => {
  it.each(examples)("prints %s as one space", async (_name, input, output) => {
    await expectKept(input, output)
  })
})

/**
 * The whitespace that a directive that is not closed takes after a word
 * argument, where the closing that follows it on its line is printed on the
 * next line (docs/compatibility.md, A line that a directive that is not closed
 * joins). After free text, only a U+2028 or U+2029 lets the closing follow.
 */
describe("a directive before the closing of a namespace", () => {
  it("a no-break space between a directive and the closing of a namespace", () =>
    expectKept(
      "classDiagram\nnamespace N { class `A` %%{init: {}}%%\u00a0}\n",
      "classDiagram\n  namespace N {\n    class A\n    %%{init: {}}%%\n  }\n",
    ))
})

describe("a directive that is not closed before a closing on its line", () => {
  /** A subgraph whose `end` stands on the line of an unclosed directive. */
  function written(rest: string): string {
    return `flowchart TB\nsubgraph s\nA\n%%{wrap${rest}end\n`
  }

  /** The same subgraph with `end` on the next line. */
  function printed(rest: string): string {
    return `flowchart TB\n  subgraph s\n    A\n    %%{wrap${rest}\n  end\n`
  }

  it("a no-break space that a directive takes before an end", () =>
    expectKept(written(" x\u00a0"), printed(" x")))
  it("a form feed that a directive takes before an end", () =>
    expectKept(written(" x\f"), printed(" x")))
  it("a U+2028 that a directive takes before an end", () =>
    expectKept(written(" x\u2028"), printed(" x")))
  it("a U+2028 after free text before an end", () =>
    expectKept(written(": [1\u2028"), printed(": [1\u2028")))
  it("a U+2029 that a directive takes before an end", () =>
    expectKept(written(" x\u2029"), printed(" x")))
  it("a U+2029 after free text before an end", () =>
    expectKept(written(": [1\u2029"), printed(": [1\u2029")))
})

describe("a directive that is not closed before an end or a directive on its line", () => {
  /** A subgraph whose `end` stays on the line of an unclosed directive. */
  function kept(indentation: string, space: string, text = "x y"): string {
    return `${indentation}B["style:#x"]; %%{${text}${space}end;C[#p;]\n`
  }

  /** The formatter keeps `space` before the `end` and adds nothing. */
  async function expectSpaceKept(space: string, text?: string): Promise<void> {
    await expectKept(
      `flowchart TB\nsubgraph s\n${kept("", space, text)}`,
      `flowchart TB\n  subgraph s\n${kept("    ", space, text)}`,
    )
  }

  it("a no-break space that a directive takes before an end on its line", () =>
    expectSpaceKept("\u00a0"))
  it("a U+2028 that a directive takes before an end on its line", () =>
    expectSpaceKept("\u2028"))
  it("a U+2029 that ends free text of a directive before an end on its line", () =>
    expectSpaceKept("\u2029", "x : [1"))
  it("a U+2028 that a directive takes before a directive in braces", () =>
    expectKept(
      "erDiagram\nA {%%{x y\u2028%%{z w }\n",
      "erDiagram\n  A {%%{x y\u2028%%{z w }\n",
    ))
  it("a U+2028 that ends free text of a directive before a directive in braces", () =>
    expectKept(
      "erDiagram\nA {%%{x : [1\u2028%%{z w }\n",
      "erDiagram\n  A {%%{x : [1\u2028%%{z w }\n",
    ))
})

describe("a directive that is not closed where the formatter ends the line", () => {
  it("agentflow: a U+2028 after a semicolon that is left out after a click", () =>
    expectKept(
      'agentflow-beta TB\nA\nclick A href click "/u" \n;\u2028%%{wrap x\n%%{wrap}%%\n',
      'agentflow-beta TB\n  A\n  click A href click "/u"\n%%{wrap x\n%%{wrap}%%\n',
    ))

  it("a no-break space before a semicolon that is left out on a kept line", () =>
    expectKept(
      "sequenceDiagram\n%%{wrap x\u00a0;\nparticipant A\n",
      "sequenceDiagram\n  %%{wrap x\n  participant A\n",
    ))
  it("a no-break space before a statement after directives on the header line", () =>
    expectKept(
      'pie %%{wrap}%% %%{wrap x\u00a0"A": 1\n',
      'pie\n  %%{wrap}%% %%{wrap x\n  "A": 1\n',
    ))
  it("a no-break space before a treeView node that moves to the next line", () =>
    expectKept(
      'treeView-beta\n"a"%%{wrap x\u00a0"b"\n└── c\n',
      'treeView-beta\n"a"\n%%{wrap x\n"b"\n└── c\n',
    ))
  it("a no-break space before the closing of a railroad call that breaks", () =>
    expectKept(
      'railroad-beta\nr = sequence(terminal("a") %%{wrap x\u00a0);\n',
      'railroad-beta\n  r = sequence(\n    terminal("a") %%{wrap x\n  );\n',
    ))
})
