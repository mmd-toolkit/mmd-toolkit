# Timeline formatting rules

Japanese version: [timeline.ja.md](./timeline.ja.md)

How prettier-plugin-mmd formats a timeline. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. Periods, events, titles, and section
names are printed as written; the rules say which whitespace is formatted. Where
a rule is the same as in a user journey or a flowchart, it says so, and the
reason is in their rules.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

The statements after the header stand one level deeper than the header, and the
statements after a `section`, up to the next `section`, one level deeper still:
the periods, and every other statement. The `section` itself stands at the first
level. The tree of a timeline is flat, with no block of statements, so the level
of a statement is decided by its place among the others.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, and the periods and every
other statement of a section one level deeper than its `section` line, as
Prettier prints the lines inside a block.

[fixture: indentation/sections-and-periods-nested] [fixture:
indentation/statements-before-the-first-section] [fixture:
indentation/every-statement-under-a-section] [fixture:
indentation/consecutive-sections]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

The indentation written in the input is not kept. The Lines inside a block row
of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) determines these
levels of a line whose leading whitespace, if any, is spaces and tabs only, as
Prettier indents `x();` two spaces between `if (a) {` and `}`. Whitespace at the
start of a line is nothing to mermaid.js, so the printer chooses the indentation
from the structure alone, and one rule per level prints the same text whatever
the input was indented with, and a period that is indented more than the one
before it is another period (diagrams/timeline.md, Lexical structure). A line
whose leading whitespace holds a form feed, a vertical tab, a no-break space,
U+3000, U+2003, U+FEFF, U+2028, or U+2029 is printed with the same indentation,
and the character is not kept.

[fixture: indentation/written-indentation-dropped] [test: timeline indentation
written with another whitespace character]

The header stands at the first column, also where whitespace was written before
it. A header at the first column is easier to find than an indented one.

[fixture: indentation/header-leading-whitespace]

The lines of an `accDescr` block and its `}` stand as
[Description block indentation](./compatibility.md#description-block-indentation)
states. See also [Multi-line values](#multi-line-values).

[fixture: indentation/description-block-under-a-section]

Later event colons align under the period's colon where it directly follows the
period on its line (see [Periods and events](#periods-and-events)).

[fixture: indentation/event-lines-under-a-section]

Input
([indentation/sections-and-periods-nested-input.mmd](../tests/fixtures/timeline/indentation/sections-and-periods-nested-input.mmd)):

```mmd
timeline
title History of Social Media
section Early years
2002 : LinkedIn
2004 : Facebook : Google
section Later
2005 : YouTube
```

Output
([indentation/sections-and-periods-nested-output.mmd](../tests/fixtures/timeline/indentation/sections-and-periods-nested-output.mmd)):

```mmd
timeline
  title History of Social Media
  section Early years
    2002 : LinkedIn
    2004 : Facebook : Google
  section Later
    2005 : YouTube
```

Input
([indentation/tab-width-4-input.mmd](../tests/fixtures/timeline/indentation/tab-width-4-input.mmd)):

```mmd
timeline
title T
section S
2002 : x
```

Output
([indentation/tab-width-4-output.mmd](../tests/fixtures/timeline/indentation/tab-width-4-output.mmd)):

```mmd
timeline
    title T
    section S
        2002 : x
```

### Statements one per line

Each statement stands on a line of its own.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as [flowchart](./flowchart.md#statements-one-per-line) prints each statement
on a line of its own. Nothing separates statements in a timeline
(diagrams/timeline.md, Diagram and statements), and the header and an `accDescr`
block are followed on their line by the next statement: the statement after
either of them goes to a line of its own. The statement after the block follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[ER](./er.md#statements-one-per-line) diagrams move a statement written after a
closing brace to a line of its own. The direction of the header stays on its
line, and so does the text after it (see
[Header and direction](#header-and-direction)).

[fixture: statements-one-per-line/header-then-title] [fixture:
statements-one-per-line/header-then-period] [fixture:
statements-one-per-line/header-then-section] [fixture:
statements-one-per-line/header-direction-then-title] [fixture:
statements-one-per-line/description-block-then-period] [fixture:
statements-one-per-line/description-blocks-adjacent]

A `title` takes the rest of its line, and a period takes every event that
follows it on the line: `title T : e` is a title, and `a : b -- c : d` is the
period `a ` with two events. Nothing else follows them on their line.

[fixture: statements-one-per-line/title-takes-the-line] [fixture:
statements-one-per-line/events-stay-with-the-period]

A statement that touches the one before it goes to a line of its own as well,
since mermaid.js reads both the same: the period `-x ` after the header in
`timeline-x : 1`, and a period after the `}` of an empty description block.
[ER](./er.md#statements-one-per-line) diagrams print a statement after the
header or a closed description block on a line of its own too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: statements-one-per-line/header-glued-period] [fixture:
statements-one-per-line/empty-description-block-glued-period]

An empty description block is a statement that changes nothing, wherever a
statement starts, and stands on a line of its own too, also before an event,
which is then an event statement (see [Event statements](#event-statements)).

[fixture: statements-one-per-line/empty-description-block-then-period] [fixture:
statements-one-per-line/empty-description-block-then-event]

A closed directive between two statements on one line stands on a line of its
own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
The nonempty one-line description block before the directive takes the colon
form under [rule 3](./printed-form.md#3-a-spelling), which selects the spelling
used at least twice as often as any other in the examples of the pinned
mermaid.js: these examples use the colon three times and a one-line block never
(see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: statements-one-per-line/directive-after-statement]

A statement moves to a line of its own only when no whitespace that is part of a
text would then end the line before it. The whitespace before a section name's
colon stays as written: `section T : Google` is the section `T ` and an event,
and moving the event to its own line would leave the space at the end of the
line of the section, where an editor that removes the whitespace at the end of a
line would change the name: the two stay together, with the whitespace between
them as written. Without that whitespace, as in `section T: Google`, the event
goes to a line of its own; [ER](./er.md#statements-one-per-line) diagrams print
the statements that follow one another (`A B`) on lines of their own too, and
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture:
statements-one-per-line/section-with-trailing-whitespace-keeps-the-event]
[fixture:
statements-one-per-line/section-with-trailing-whitespace-keeps-the-events]
[fixture: statements-one-per-line/section-with-trailing-tab-keeps-the-event]
[fixture: statements-one-per-line/section-with-a-directive-keeps-the-event]
[fixture:
statements-one-per-line/section-without-trailing-whitespace-moves-the-event]

A line that holds a `;` keeps its statements together: the line rule of
mermaid.js removes the last `;` of a line that holds `style` and, after it, a
`:` and a `#` with no whitespace between them, and moving a statement to a line
of its own makes the rule stop ignoring a `;`, or ignore another. A line split
at a description block is the exception, where mermaid.js reads the new lines as
the one line: `accDescr { style:#x } a;b : e`, where the period is `ab `, is
printed `accDescr: style:#x` and `ab : e`. After `accDescr { style:#x; }`,
`a;b : e` is the period `ab ` too, but on lines of their own the rule would
remove the `;` of the description instead, and in every version that counts that
changes the drawing or is rejected. So the statements of such a line stay on it,
with the whitespace between them formatted as anywhere else, and the `;` stays
as written (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
For a `;` inside a closed directive, see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-).

[fixture: statements-one-per-line/ignored-semicolon-line-kept]

What follows the `}` of an `accDescr` block over several lines goes to a line of
its own also where the last line of its text holds a `;`: `accDescr {`, a line
break, and `alpha;} Phase : done` are printed as `accDescr: alpha;` and
`Phase : done`.

[fixture:
statements-one-per-line/description-block-end-line-splits-next-statement]

Input
([statements-one-per-line/header-direction-then-title-input.mmd](../tests/fixtures/timeline/statements-one-per-line/header-direction-then-title-input.mmd)):

```mmd
timeline TD title T
```

Output
([statements-one-per-line/header-direction-then-title-output.mmd](../tests/fixtures/timeline/statements-one-per-line/header-direction-then-title-output.mmd)):

```mmd
timeline TD title T
```

Input
([statements-one-per-line/description-block-then-period-input.mmd](../tests/fixtures/timeline/statements-one-per-line/description-block-then-period-input.mmd)):

```mmd
timeline
accDescr { d } 2002 : x
```

Output
([statements-one-per-line/description-block-then-period-output.mmd](../tests/fixtures/timeline/statements-one-per-line/description-block-then-period-output.mmd)):

```mmd
timeline
  accDescr: d
  2002 : x
```

Input
([statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-input.mmd](../tests/fixtures/timeline/statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-input.mmd)):

```mmd
timeline
section S
2004 : Facebook
section T : Google
```

Output
([statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-output.mmd](../tests/fixtures/timeline/statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-output.mmd)):

```mmd
timeline
  section S
    2004 : Facebook
  section T : Google
```

Input
([statements-one-per-line/section-without-trailing-whitespace-moves-the-event-input.mmd](../tests/fixtures/timeline/statements-one-per-line/section-without-trailing-whitespace-moves-the-event-input.mmd)):

```mmd
timeline
section S
2004 : Facebook
section T: Google
```

Output
([statements-one-per-line/section-without-trailing-whitespace-moves-the-event-output.mmd](../tests/fixtures/timeline/statements-one-per-line/section-without-trailing-whitespace-moves-the-event-output.mmd)):

```mmd
timeline
  section S
    2004 : Facebook
  section T
    : Google
```

### Blank lines

Runs of empty lines become one empty line, and empty lines at the start and the
end of the body are dropped.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and
the end of a file or of a block. Prettier removes blank lines at the start of a
text. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
form before the `timeline` header.

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]

The empty lines around comment lines are handled in the same way. This follows
the Blank lines row of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier reduces
two blank lines after `// c` between JavaScript statements to one.

[fixture: blank-lines/around-comment-lines]

Empty lines around a `section` are kept, as one, at the level of the lines next
to them. Prettier reduces consecutive blank lines to one.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form
around a `section`, leaving the blank line between the same statements.

[fixture: blank-lines/around-sections]

Empty lines inside a period and its events are handled in the same way, and stay
inside it. Prettier reduces consecutive blank lines to one.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form
between a period and its events, leaving the blank line in the same position.

[fixture: blank-lines/between-a-period-and-its-events]

A timeline has no known divergence about empty lines: mermaid.js accepts an
empty line after the header, after a comment, and inside a period and its
events, so no empty line is dropped to keep the text accepted.

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/timeline/blank-lines/collapsed-input.mmd)):

```mmd
timeline
title T



section S


2002 : x
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/timeline/blank-lines/collapsed-output.mmd)):

```mmd
timeline
  title T

  section S

    2002 : x
```

Input
([blank-lines/between-a-period-and-its-events-input.mmd](../tests/fixtures/timeline/blank-lines/between-a-period-and-its-events-input.mmd)):

```mmd
timeline
2004 : Facebook


: Google
```

Output
([blank-lines/between-a-period-and-its-events-output.mmd](../tests/fixtures/timeline/blank-lines/between-a-period-and-its-events-output.mmd)):

```mmd
timeline
  2004 : Facebook

       : Google
```

### Periods and events

The texts of a period and its events are printed with one space for each run of
spaces and tabs inside them, one space after the `:` of an event, and one space
before a colon. mermaid.js keeps what is left out in the Db, but draws the same
text without it (see
[Timeline lines that the whitespace decides](./compatibility.md#timeline-lines-that-the-whitespace-decides)),
and between two words Prettier prints one space
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)): `a :   e   : f` is
`a : e : f`. A text that holds a directive or a comment, and one that a declared
`white-space` reaches, keeps its whitespace as written (the space before its
colon is still added), and so does every text of a line that is printed as
written because a `;` decides its end. The whitespace before a directive that a
U+2028 or a U+2029 cuts is an exception: it is printed as one space there too,
which mermaid.js draws as it draws the run, but stays as written in a text that
a declared `white-space` reaches or that holds a tag (see
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)).
In a period with no event that holds such a directive, the spaces and tabs at
the end of the line are left out too. The author can line colons up into a
column, and such a column is kept.

A colon is compared at the column where it stands in the text that the formatter
prints with every colon and what stands around it as written: the indentation of
its line, what stands before it there, and the header line are those of the
printed text, and a text that moves to the line of its colon stands there. Where
two or more colons stand in one column, and more than one blank is written
before one of them, they are lined up. Their lines may be of any periods and
sections, first lines of periods and later lines alike. A colon that starts its
line, which the printer places, stands in no column. A wide character is two
columns. Comment lines, blank lines, and lines without a colon in the column may
stand between two lines, and a line that is printed as written counts.

A line with a colon that is lined up is printed as written up to the last such
colon, after its indentation, but for the whitespace before a directive that a
U+2028 or a U+2029 cuts, which is printed as said above. Where it is a later
line of a period that stands under the period's first colon, the first line of
the period is printed as written up to that colon too, so that the column is
where it was once printed.

Where a tab stands before a colon, the editor decides how wide it is, so the
column of that colon is not known. It is taken as lined up, and so is every
other colon that has more than one blank before it, since it may stand in that
column. A colon that is left of every column where a colon with a tab before it
can stand, a tab being one column at least, is not in such a column, and is not
taken so. A colon on the line of the header, after the keyword, is taken as
lined up too, since that line stays as written for the versions that read no
direction.

Everywhere else, one blank stands before a colon. It is a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

Without event text after the colon's separator, mermaid.js rejects the event, so
an event consisting only of spaces or tabs keeps them. A colon that follows a
text without whitespace at its end gets one space before it, as the examples in
the documentation of mermaid.js write every colon after a text (88 of them have
a space before them, and none touches the text; counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)):
`2004: Facebook: Google` is printed `2004 : Facebook : Google`. On a line that
is kept as written up to a later colon that the author lined up, no space is
added. A colon that no whitespace follows is a character of the text and stays
where it is. After a period that is the word `title`, in any case, the colon
keeps touching it. The lexer reads `title` and whitespace as the keyword of a
title: `title: x` is a period with the event `x`, and `title : x` is a title
with the text `: x`. The word `section` and one space before a colon is still a
period, so `section: a` is printed `section : a`. A directive between the text
and the colon keeps the gap as written (see [Directives](#directives)). An event
that a line break separates from the next colon ends its line too: in
`2020 : e1  ` followed by a line `: e2`, the whitespace after `e1` is left out.
The directives that end such an event are printed with one space before each
that has spaces or tabs before it, and the spaces and tabs after the last one
are left out: `2020 : e1   %%{x}%%  ` is printed `2020 : e1 %%{x}%%` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
A directive is a mark of the kind of a block comment, and Prettier prints a
block comment that follows something on its line with one space before it and
with nothing after the last one at the end of the line (`x = 1;   /* c */   ` is
printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before each directive that has spaces or tabs before it, and removes the spaces
and tabs after the last directive of an event line.

[corpus fixture: timeline/db-event-two-spaces] [corpus fixture:
timeline/gram-event-empty-after-colon-space] [test: a run before a cut directive
in a continuation event of a timeline] [test: a run before a cut directive in an
event of a timeline that another follows] [test: a run before a cut directive in
a period of a timeline that an event follows] [test: a run before a cut
directive in a period of a timeline with no event] [test: a run before a cut
directive on a line of a timeline with a lined-up colon] [test: a run before a
cut directive in an event of a timeline with a tag] [test: a run before a cut
directive in an event of a timeline with white-space declared]

[fixture: periods-and-events/event-trailing-directive-blanks-dropped] [fixture:
periods-and-events/event-two-directives-trailing-blanks-dropped] [fixture:
periods-and-events/space-before-colon-added] [fixture:
periods-and-events/space-before-colon-keyword-period] [fixture:
periods-and-events/period-whitespace-kept] [fixture:
periods-and-events/event-padding-kept-end-dropped] [fixture:
periods-and-events/whitespace-only-event] [fixture:
periods-and-events/period-trailing-kept-event-end-dropped] [fixture:
periods-and-events/event-end-before-continuation-dropped]

A colon, a `#`, and a `%%` in an event are characters of its text, and so are
the colons that no whitespace follows.

[fixture: periods-and-events/text-runs-one-space] [fixture:
periods-and-events/colon-padding-shared-column-kept] [fixture:
periods-and-events/text-runs-directive-kept] [fixture:
periods-and-events/text-runs-semicolon-one-space] [fixture:
periods-and-events/text-runs-white-space-kept] [fixture:
periods-and-events/continuation-under-a-shortened-period] [fixture:
periods-and-events/colon-column-of-a-kept-line] [fixture:
periods-and-events/colon-column-of-another-colon] [fixture:
periods-and-events/colon-column-of-continuation-lines] [fixture:
periods-and-events/colon-column-of-the-header-line] [fixture:
periods-and-events/colon-column-of-the-title-word] [fixture:
periods-and-events/colon-column-after-an-empty-event] [fixture:
periods-and-events/colon-column-tab-after-a-run] [fixture:
periods-and-events/colon-column-not-shared-by-a-line-under-it] [fixture:
periods-and-events/colon-column-over-a-line-without-the-column] [fixture:
periods-and-events/colon-column-over-a-comment-line] [test: timeline: a U+3000
before a colon in a column of colons] [fixture:
periods-and-events/colon-column-kept-for-every-member] [fixture:
periods-and-events/colon-column-tab-after-a-colon] [fixture:
periods-and-events/colon-column-of-an-event-statement] [fixture:
periods-and-events/colon-column-over-a-blank-line] [fixture:
periods-and-events/colon-column-tab-inside-a-text] [test: timeline: a line with
a comment after U+2028 shares the column of its colon] [test: timeline: a column
of colons is kept where lines end with CR] [fixture:
periods-and-events/colon-column-of-a-statement-kept-whole] [fixture:
periods-and-events/colon-column-across-sections-kept] [fixture:
periods-and-events/colon-column-at-another-indentation-not-shared] [fixture:
periods-and-events/colon-column-across-periods-kept] [fixture:
periods-and-events/colon-column-keeps-the-first-line] [fixture:
periods-and-events/colon-column-tab-before-the-period-colon] [fixture:
periods-and-events/colon-column-after-a-section-on-its-line] [fixture:
periods-and-events/colon-column-beside-a-tab-not-counted] [fixture:
periods-and-events/colon-column-not-shared-under-a-directive] [fixture:
periods-and-events/colon-column-after-a-text-without-a-space] [fixture:
periods-and-events/colon-column-after-an-empty-text] [fixture:
periods-and-events/colon-column-without-a-colon-left-of-it] [fixture:
periods-and-events/colon-column-after-wide-characters] [fixture:
periods-and-events/colon-column-after-a-directive] [fixture:
periods-and-events/colon-column-behind-a-shortened-text] [fixture:
periods-and-events/colon-column-of-a-joined-line-not-read] [fixture:
periods-and-events/colon-column-of-an-indented-header-line] [fixture:
periods-and-events/colon-column-of-a-spaced-direction] [fixture:
periods-and-events/colon-column-of-a-header-line-after-a-block] [fixture:
periods-and-events/colon-column-of-an-event-moved-from-a-section-line] [fixture:
periods-and-events/colon-column-of-an-indented-header-line-kept] [fixture:
periods-and-events/colon-column-of-a-line-after-a-directive] [fixture:
periods-and-events/colon-column-of-a-section-line-after-a-directive] [fixture:
periods-and-events/colon-column-of-a-line-after-a-statement] [fixture:
periods-and-events/colon-column-of-blanks-after-a-directive] [fixture:
periods-and-events/colon-column-left-of-every-tab-column] [fixture:
periods-and-events/colon-column-of-a-joined-line-read] [fixture:
periods-and-events/colon-column-of-an-event-that-moves-with-its-blanks]
[fixture:
periods-and-events/colon-column-of-a-line-after-a-directive-over-lines]
[fixture:
periods-and-events/colon-column-left-of-every-tab-column-indented-with-tabs]
[test: the columns of the colons of a timeline, with a later line indented with
a no-break space]

[fixture: periods-and-events/colon-inside-event] [fixture:
periods-and-events/special-characters-in-events]

A `;` is a character of a text too (see
[Statements one per line](#statements-one-per-line)).

[fixture: periods-and-events/semicolons-in-texts-kept] [fixture:
periods-and-events/semicolon-in-a-later-line]

The text of an event stands after one space after its colon. That character is
the separator that the lexer reads after the colon, whatever it is, and it is
not in the Db; the whitespace after it is the text. A space is written whatever
the separator was, as after `title` and `section` (see
[Titles and sections](#titles-and-sections)), so that the separator has one
form. Before a later colon that is lined up, the separator stays as written with
the rest of the line.

[fixture: periods-and-events/separator-tab] [fixture:
periods-and-events/colon-column-separator-kept]

An event stays on the line on which it was written: events after the period on
its line stay on that line, and an event written on a later line, or after a
period that stands alone on its line, stays on a later line. Neither form reads
better in every text: two short events read well on one line, as in
`2004 : Facebook : Google`, while many events or long ones read better on a line
each, since a line is not wrapped
([Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
The examples in the documentation of mermaid.js write both. So the choice of the
author stays, as Prettier keeps an object of JavaScript over several lines where
the source has a line break after its `{`, and otherwise puts it on one line
where it fits.

[fixture: periods-and-events/events-on-the-period-line] [fixture:
periods-and-events/events-on-later-lines] [fixture:
periods-and-events/event-on-the-line-after-the-period] [fixture:
periods-and-events/events-on-both]

When the first colon immediately follows the period on its line, align later
event colons under it. This puts the colons of one period in one column,
including inside a section. The events of a period read better in one column
under its first colon: each then shows which period it belongs to, as mermaid.js
reads it
([section 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form)). Keep
tabs as tab stops in the alignment padding, since where a tab reaches depends on
the tab width of the editor, and use Prettier's display width for the remaining
text, including wide characters. Count the period as it is printed, a directive
inside it included. A `;` that the line rule ignores between the period and the
first colon is part of that text and counts in its width. The rule needs a
`style` and then a `:` and a `#` with no whitespace between them before the `;`
on the line, so another statement stands before the period there, a description
block that holds `style:#x` for one. The colons of the later lines stand at the
column that the first colon would have if the period began the line, with the
indentation of the statement before it, and the line stays whole (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). The configured
indentation still applies at `tabWidth: 0`.

[fixture: periods-and-events/events-on-later-lines] [corpus fixture:
timeline/docs-syntax-timeline-1b6ef8c6] [fixture:
periods-and-events/later-lines-in-a-section] [fixture:
periods-and-events/colon-alignment-tabs] [fixture:
periods-and-events/colon-alignment-wide-period] [fixture:
periods-and-events/colon-alignment-zero-width] [fixture:
periods-and-events/colon-alignment-written-period] [fixture:
periods-and-events/colon-alignment-ignored-semicolon] [fixture:
periods-and-events/colon-alignment-ignored-semicolon-touching-colon] [fixture:
periods-and-events/colon-alignment-ignored-semicolon-touching-period] [fixture:
periods-and-events/colon-alignment-ignored-semicolon-wide]

When the first colon is on a later line, or a directive separates it from the
period, retain the ordinary continuation indentation of one level.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. Periods whose written text contains a line break, U+2028
or U+2029 also keep that indentation, since those characters can affect how a
line is displayed.

[fixture: periods-and-events/event-on-the-line-after-the-period] [fixture:
periods-and-events/colon-alignment-directive-boundary] [fixture:
periods-and-events/colon-alignment-written-period] [test: U+2028 inside a period
before a later event] [test: U+2029 inside a period before a later event]

Comment lines and directive lines between event lines align with the next event
colon. When the colons use ordinary continuation indentation, these lines use
that indentation too. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts a comment line at the level of the line after it, as Prettier prints a
comment line between two members of a method chain at the level of the members.
Other rules keep the layout as written where moving a line changes what
mermaid.js draws, where it makes mermaid.js reject the text, and the like. Where
mermaid.js draws the same and only the Db holds the text with its whitespace,
the layout is kept as written unless a kind of exception covers the change. A
run of empty lines inside the statement becomes one. The blank gap follows the
Blank lines row of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark),
as Prettier reduces consecutive blank lines between JavaScript statements to
one.

[fixture: periods-and-events/comment-lines-inside] [fixture:
periods-and-events/empty-lines-inside] [fixture:
periods-and-events/directive-line-inside] [fixture:
periods-and-events/continuation-trivia]

A comment after a period stays on its line with one space before it, also where
the whitespace written before it is part of the period.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
before other comments. After a period that is the word `title` or `section`
alone, the comment keeps what is written before it, touching or not (see
[Comments](#comments)).

[fixture: periods-and-events/comment-after-period]

The word `title` or `section` alone on a line is a period, because no text
follows it. When a line of only a directive follows it, with comment lines
between them or without, that line is empty once mermaid.js removes the
directive; whitespace before the directive would be the text of a title or a
section, and change the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
So every line of only a directive before the first empty line of the gap, or of
the end of the diagram, stands at the first column. After an empty line that is
printed the whitespace is not read, and such a line is indented as one after any
other period. mermaid.js removes a `%%` comment line, also one that directives
start, with the empty lines before it, so an empty line counts here only where
no `%%` comment line follows it before the directive. Where a directive ends the
line of the word and a line of only a directive follows, with comment lines
before it or without, the directive is printed after one space (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)),
so the word is no longer bare in the printed text, and those lines are indented
as those after any other period. Where a statement comes next after comment
lines, the directive stays touching the word. It stays touching also where the
line of the word stays as written, as a line of the header with a direction and
a line that holds a `;` do, so there the word stays bare and the lines of only a
directive after it stand at the first column.

[fixture: periods-and-events/title-word-then-directive-line] [fixture:
periods-and-events/section-word-then-directive-line] [fixture:
periods-and-events/title-word-then-directive-lines] [fixture:
periods-and-events/title-word-then-directive-line-at-the-end] [fixture:
periods-and-events/title-word-then-comment-line-then-directive-line] [fixture:
periods-and-events/title-word-then-empty-line-then-directive-line] [fixture:
periods-and-events/title-word-then-empty-line-then-directive-line-at-the-end]
[fixture:
periods-and-events/title-word-then-empty-line-then-directive-comment-line-then-directive-line]
[fixture:
periods-and-events/title-word-then-empty-line-then-directive-comment-line-then-directive-line-at-the-end]
[fixture:
periods-and-events/section-word-then-empty-line-then-directive-comment-line-then-directive-line]
[fixture:
periods-and-events/header-title-word-then-empty-line-then-directive-line]
[fixture:
periods-and-events/header-title-word-then-empty-line-then-directive-line-at-the-end]
[fixture:
periods-and-events/title-word-then-empty-line-then-comment-line-then-directive-line]
[fixture:
periods-and-events/title-word-then-empty-line-then-comment-line-and-empty-line-then-directive-line]
[fixture: periods-and-events/section-word-then-comment-line-then-directive-line]
[fixture: periods-and-events/title-word-with-directive-then-directive-line]
[fixture: periods-and-events/section-word-with-directive-then-directive-line]
[fixture:
periods-and-events/title-word-with-directive-then-directive-and-comment-lines]
[fixture:
periods-and-events/title-word-with-directive-on-header-line-then-directive-line]
[fixture:
periods-and-events/section-word-with-directive-on-header-line-then-directive-line]
[fixture:
periods-and-events/title-word-with-directive-then-comment-line-then-statement]
[fixture:
periods-and-events/title-word-with-directive-then-comment-and-directive-lines]
[fixture:
periods-and-events/section-word-with-directive-after-header-block-then-directive-line]
[fixture:
periods-and-events/section-word-with-directive-on-semicolon-line-then-directive-line]
[fixture:
periods-and-events/section-word-with-directive-after-one-line-block-then-directive-line]

A period of that word can have its events on later lines. Before mermaid.js
reads the text, it removes each comment line that has a text after its `%%`,
together with the empty lines, the lines of whitespace, and the lines of
directives before it. Where the line that it then reads after the line of the
word is not empty, that line holds the `:` of an event or a directive, and
whitespace before it would be read the same way, so the lines of the period that
hold a `:` or a directive, and the comment lines between them, stand at the
first column. Where that line is empty, they are indented as those of any other
period. A `;` after the word that the line rule ignores is not in the text that
mermaid.js reads, so the same holds where one stands there.

[fixture: periods-and-events/section-word-then-event-lines] [fixture:
periods-and-events/title-word-then-directive-line-then-event-line] [fixture:
periods-and-events/section-word-then-comment-line-then-directive-line-then-event-line]
[fixture: periods-and-events/section-word-then-directive-on-event-line]
[fixture: periods-and-events/section-word-with-directive-then-event-line]
[fixture: periods-and-events/section-word-then-empty-line-then-event-line]
[fixture:
periods-and-events/section-word-then-empty-line-then-comment-line-then-event-line]
[fixture:
periods-and-events/section-word-then-directive-and-comment-lines-after-empty-line]
[fixture:
periods-and-events/section-word-then-comment-lines-around-whitespace-line]
[fixture:
periods-and-events/section-word-then-comment-line-then-empty-line-then-event-line]
[fixture:
periods-and-events/section-word-then-empty-line-then-percent-line-then-event-line]
[fixture: periods-and-events/section-word-and-kept-semicolon-then-event-line]
[fixture:
periods-and-events/section-word-kept-semicolon-and-directive-then-event-line]
[fixture:
periods-and-events/section-word-directive-and-kept-semicolon-then-event-line]

Input
([periods-and-events/period-whitespace-kept-input.mmd](../tests/fixtures/timeline/periods-and-events/period-whitespace-kept-input.mmd)):

```mmd
timeline
2002   : LinkedIn
2004: Facebook
2005 : YouTube
```

Output
([periods-and-events/period-whitespace-kept-output.mmd](../tests/fixtures/timeline/periods-and-events/period-whitespace-kept-output.mmd)):

```mmd
timeline
  2002 : LinkedIn
  2004 : Facebook
  2005 : YouTube
```

Input
([periods-and-events/events-on-both-input.mmd](../tests/fixtures/timeline/periods-and-events/events-on-both-input.mmd)):

```mmd
timeline
2004 : Facebook : Google
2005 : YouTube
: Vimeo
2006
: Zoom
```

Output
([periods-and-events/events-on-both-output.mmd](../tests/fixtures/timeline/periods-and-events/events-on-both-output.mmd)):

```mmd
timeline
  2004 : Facebook : Google
  2005 : YouTube
       : Vimeo
  2006
    : Zoom
```

Input
([periods-and-events/later-lines-in-a-section-input.mmd](../tests/fixtures/timeline/periods-and-events/later-lines-in-a-section-input.mmd)):

```mmd
timeline
title History
section Early
2002 : LinkedIn
2004 : Facebook
  : Google
         : Apple
2005 : YouTube
```

Output
([periods-and-events/later-lines-in-a-section-output.mmd](../tests/fixtures/timeline/periods-and-events/later-lines-in-a-section-output.mmd)):

```mmd
timeline
  title History
  section Early
    2002 : LinkedIn
    2004 : Facebook
         : Google
         : Apple
    2005 : YouTube
```

Input
([periods-and-events/comment-lines-inside-input.mmd](../tests/fixtures/timeline/periods-and-events/comment-lines-inside-input.mmd)):

```mmd
timeline
2004 : Facebook
# c
: Google
%% d
2005 : YouTube
```

Output
([periods-and-events/comment-lines-inside-output.mmd](../tests/fixtures/timeline/periods-and-events/comment-lines-inside-output.mmd)):

```mmd
timeline
  2004 : Facebook
       # c
       : Google
  %% d
  2005 : YouTube
```

Input
([periods-and-events/title-word-then-directive-line-input.mmd](../tests/fixtures/timeline/periods-and-events/title-word-then-directive-line-input.mmd)):

```mmd
timeline
title
%%{init: {}}%%
T
```

Output
([periods-and-events/title-word-then-directive-line-output.mmd](../tests/fixtures/timeline/periods-and-events/title-word-then-directive-line-output.mmd)):

```mmd
timeline
  title
%%{init: {}}%%
  T
```

### Event statements

An event after a statement that is not a period, a title, a section, an
accessibility statement, or an empty description block, is an event statement.
mermaid.js gives its events to the last period before it, across the statements
between (diagrams/timeline.md, Periods and events), and the printer does not
move it: it stays where it was written, on a line of its own, at the level of
the statements around it. What the reader makes of an event that follows a title
is not a question of formatting.

[fixture: event-statements/after-title] [fixture:
event-statements/after-section] [fixture: event-statements/after-acc-title]
[fixture: event-statements/after-acc-descr] [fixture:
event-statements/after-description-block] [fixture:
event-statements/after-empty-description-block] [fixture:
event-statements/in-a-section]

Comment lines, directive lines, and empty lines before it stand as before any
other statement. Prettier reduces consecutive blank lines between statements to
one. An event statement has the same gap before it, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one blank line
there too.

[fixture: event-statements/comment-line-before] [fixture:
event-statements/directive-line-before] [fixture:
event-statements/empty-lines-before]

As for a period, each event stays on the line on which it was written. Events
that an event statement holds on one line stay on it: they are items of one
statement, not statements of their own, and a line is not wrapped
([Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
Later event lines use the statement's indentation, so peer events do not look
nested. Comment lines and directive lines between those events use the same
indentation. This also applies within a section.

[fixture: event-statements/several-events] [fixture:
event-statements/events-of-an-event-statement-on-the-line] [fixture:
event-statements/several-events-in-a-section] [fixture:
event-statements/peer-trivia]

Input
([event-statements/after-title-input.mmd](../tests/fixtures/timeline/event-statements/after-title-input.mmd)):

```mmd
timeline
2004 : Facebook
title History
: Google
2005 : YouTube
```

Output
([event-statements/after-title-output.mmd](../tests/fixtures/timeline/event-statements/after-title-output.mmd)):

```mmd
timeline
  2004 : Facebook
  title History
  : Google
  2005 : YouTube
```

Input
([event-statements/several-events-input.mmd](../tests/fixtures/timeline/event-statements/several-events-input.mmd)):

```mmd
timeline
2004 : a
title T
: e1
: e2 : e3
```

Output
([event-statements/several-events-output.mmd](../tests/fixtures/timeline/event-statements/several-events-output.mmd)):

```mmd
timeline
  2004 : a
  title T
  : e1
  : e2 : e3
```

### Titles and sections

A `title` is printed with one space after the keyword, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs between a keyword and what it takes (Prettier prints `return  x` as
`return x;`), and the value without the spaces and tabs at its start or at its
end, which the Db keeps and which are drawn without (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)),
unless the frontmatter or directives of the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
for the title, which draws them, and the runs inside the title too: all of them
stay as written there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A directive before the text of the title gets no space there either where it
touches the text (`title %%{init: {}}%%T` is not changed), since the space would
add a blank that is drawn. Where no such declaration stands, the spaces and tabs
at the end of the value stand at the end of the line, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives none, as
Prettier removes spaces and tabs at the end of a line;
[the title-margin exception](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
permits the resulting Db changes. `title   History  ` is printed
`title History`, and a run of spaces and tabs inside it is printed as one space
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same));
where such a declaration stands, `title    Long  History  ` is not changed.
Where such a declaration stands, the spaces and tabs before a `;` that the line
rule ignores at the end of the title, and after it, stay too:
`title Plan style:#x`, three spaces, and `;` is printed `title Plan style:#x`
followed by the three spaces, and so is `title Plan style:#x;` followed by three
spaces. Where a directive follows the `;`, the spaces and tabs on both sides of
the `;` stay too: `title Plan style:#x  ;  %%{x}%%` is printed
`title Plan style:#x    %%{x}%%`, since some of the versions that count draw a
long title with them wider than without them; the oldest reads the text from the
`#` of `style:#x` on as a comment and draws the title the same (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where none stands, they are not printed (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). The name of a
`section` is printed as written, the whitespace at its start and at its end
included: two sections whose names differ by it are drawn apart, and would not
be once it is left out. A title of spaces and tabs only stays as written. For
`title` followed by two spaces, a tab and a space, that whitespace stays, since
every version of mermaid.js that counts draws `title` with nothing after it
differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: titles-and-sections/title-white-space-directive-touching-text-kept]
[fixture: titles-and-sections/title-padding-dropped] [fixture:
titles-and-sections/title-blank-kept] [fixture:
titles-and-sections/section-padding-kept] [fixture:
titles-and-sections/title-trailing-dropped-section-kept] [fixture:
titles-and-sections/one-space-after-keyword] [fixture:
titles-and-sections/title-white-space-start-blanks-kept] [fixture:
titles-and-sections/title-white-space-end-blanks-kept] [fixture:
titles-and-sections/title-white-space-directive-end-blanks-kept] [fixture:
titles-and-sections/title-white-space-runs-kept] [fixture:
titles-and-sections/title-white-space-semicolon-before-spaces-kept] [fixture:
titles-and-sections/title-white-space-semicolon-after-spaces-kept] [fixture:
titles-and-sections/title-white-space-semicolon-before-tab-kept] [fixture:
titles-and-sections/title-white-space-semicolon-after-tab-kept] [fixture:
titles-and-sections/title-white-space-frontmatter-semicolon-before-spaces-kept]
[fixture:
titles-and-sections/title-white-space-frontmatter-semicolon-after-spaces-kept]
[fixture:
titles-and-sections/title-white-space-frontmatter-semicolon-before-tab-kept]
[fixture:
titles-and-sections/title-white-space-frontmatter-semicolon-after-tab-kept]
[fixture: titles-and-sections/title-white-space-semicolon-then-directive-kept]
[fixture:
titles-and-sections/title-white-space-semicolon-tabs-then-directive-kept]
[fixture:
titles-and-sections/title-white-space-frontmatter-semicolon-then-directive-kept]
[fixture: titles-and-sections/title-blanks-before-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-tabs-before-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-blanks-after-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-tabs-after-ignored-semicolon-at-line-end]

A value written on a later line is printed after the keyword on one line. With a
comment line between them the lines stay, and a title is indented (see
[Multi-line statements](#multi-line-statements)). Rules 1 to 3 give that line
break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: titles-and-sections/value-on-next-line] [fixture:
titles-and-sections/comment-line-inside-title-indented]

A title whose value starts with a `#` after more than one whitespace character
stays as written: `title` and two spaces, or a tab and a space, or a line break
and an indentation, and then `# c`. Some versions that count read `title`, that
whitespace, and `# c` as a title of whitespace only and a comment, and
`title # c` with one whitespace character as the period `title` and a comment,
while the others read both as the title `# c` (drawn the same; see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and, for the line break,
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `#` at the start of its line is no such text to them, and both forms are the
period `title`, so the value is joined to the keyword; and one whitespace
character before the `#`, a space or a tab, is printed as one space. Prettier
prints `return  x` as `return x;`, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) replaces a single
space or tab before the `#` text after `title` with one space.

[fixture: titles-and-sections/title-hash-on-next-line-kept] [fixture:
titles-and-sections/title-hash-after-padding-kept] [fixture:
titles-and-sections/title-hash-after-tab-and-space-kept] [fixture:
titles-and-sections/title-hash-after-tab-joined] [fixture:
titles-and-sections/title-hash-at-line-start-joined]

The value holds `:`, `#`, `%`, and `%%` as characters, except that the name of a
section ends at a `:`, which starts an event.

[fixture: titles-and-sections/special-characters-in-values] [fixture:
titles-and-sections/section-ends-at-colon]

A directive between the keyword and the value stays where it is (see
[Directives](#directives)).

[fixture: titles-and-sections/directive-between-keyword-and-value]

Where the line rule ignores a `;` touching `title` or `section`, the gap after
the keyword starts after the `;`, so a directive there gets the whitespace that
it gets on one line. With `accDescr {style:#x} title;%%{init: {}}%%` and `: e`
on the next line, the directive gets a space on each side, and the line break
becomes the one after it. The title then starts with a space, which is drawn the
same (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
Before a section name, and before a title reached by `white-space`, there is one
space, before the directive.

[fixture: titles-and-sections/title-semicolon-directive-before-line-break]
[fixture: titles-and-sections/title-semicolon-directive-before-colon] [fixture:
titles-and-sections/title-semicolon-directive-before-comment] [fixture:
titles-and-sections/title-semicolon-two-directives-before-text] [fixture:
titles-and-sections/title-semicolon-touching-directives] [fixture:
titles-and-sections/title-semicolon-directive-before-two-spaces] [fixture:
titles-and-sections/title-semicolon-space-before-directive] [fixture:
titles-and-sections/title-white-space-semicolon-before-directive] [fixture:
titles-and-sections/section-semicolon-directive-before-line-break] [fixture:
titles-and-sections/section-semicolon-directive-before-space]

Without the directive, `title;` and `T` on the next line join as `title; T`
where the line rule ignores the `;`. Without the `;`, the directive gets a space
on each side. Where the ignored `;` follows the directive and ends the line, the
line break stays.

[fixture: titles-and-sections/title-semicolon-before-line-break] [fixture:
titles-and-sections/title-directive-before-line-break] [fixture:
titles-and-sections/title-directive-semicolon-before-line-break]

Input
([titles-and-sections/special-characters-in-values-input.mmd](../tests/fixtures/timeline/titles-and-sections/special-characters-in-values-input.mmd)):

```mmd
timeline
title a: b % c %% d # e
section x % y %% z # w
```

Output
([titles-and-sections/special-characters-in-values-output.mmd](../tests/fixtures/timeline/titles-and-sections/special-characters-in-values-output.mmd)):

```mmd
timeline
  title a: b % c %% d # e
  section x % y %% z # w
```

Input
([titles-and-sections/value-on-next-line-input.mmd](../tests/fixtures/timeline/titles-and-sections/value-on-next-line-input.mmd)):

```mmd
timeline
title
T
section
S
```

Output
([titles-and-sections/value-on-next-line-output.mmd](../tests/fixtures/timeline/titles-and-sections/value-on-next-line-output.mmd)):

```mmd
timeline
  title T
  section S
```

### Keyword case

The keywords `section`, `title`, `accTitle`, and `accDescr` are printed in the
case that the examples in the documentation of mermaid.js write them in (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
mermaid.js reads them in any case and the Db is the same. The header `timeline`
is detected in lower case only.

[fixture: keyword-case/keywords-one-form]

Input
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/timeline/keyword-case/keywords-one-form-input.mmd)):

```mmd
timeline
TITLE T
Section S
ACCTITLE: T
AccDescr: d
ACCDESCR { d }
```

Output
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/timeline/keyword-case/keywords-one-form-output.mmd)):

```mmd
timeline
  title T
  section S
    accTitle: T
    accDescr: d
    accDescr: d
```

### Header and direction

The header may carry a direction, `LR` or `TD` in any case, after whitespace on
its line. It is printed on the line of the header after one space, in the case
in which it was written; the Db reads it in upper case. The space follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), which gives one
space for spaces and tabs between a keyword and what it takes: Prettier prints
`return    x` as `return x;`.

[fixture: header-and-direction/direction-kept] [fixture:
header-and-direction/direction-case-kept] [fixture:
header-and-direction/spaces-before-the-direction]

Some of the versions that count (see
[Versions of mermaid.js that count](./compatibility.md#versions-of-mermaidjs-that-count)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count))
read no direction: they read the words after `timeline` as the text of a period,
and the others read the direction. So `timeline td` and `timeline TD` are
periods that differ by their case there, and `td` is not printed `TD`. The text
that follows a direction stays on the line of the header, after its gap:
`timeline TD title T` is one period in the versions that read no direction, and
`timeline TD` followed by a line `title T` is a period and a title, and likewise
`timeline TD LR` (a direction and the period `LR`) and `timeline LR 2004 : a`. A
text after the header without a direction goes to a line of its own
(`timeline History` is printed with `History` below the header), which every
version that counts for timeline draws the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A period that stays on the line of the header has its later events at the
ordinary continuation indentation, since its colon is not at the column of a
period on a line of its own.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. A direction on a line of its own is a period. The line
breaks that count are the ones that mermaid.js reads, so a directive that spans
lines is no break: `timeline TD%%{init:`, a line break, and `{}}%% title T` is
`timeline TD title T`, and the text stays.

[fixture: header-and-direction/second-word-stays-on-the-header-line] [fixture:
header-and-direction/direction-then-period-stays] [fixture:
header-and-direction/text-after-a-directive-over-lines-stays] [fixture:
header-and-direction/text-after-the-header-without-direction-moves] [fixture:
header-and-direction/direction-on-its-own-line-is-a-period]

The versions that read no direction draw the text after the direction as a text:
a run of spaces and tabs is one space there, and in most places of the line any
other whitespace character (U+00A0, U+2003, U+2028, and so on) is drawn
differently from a space, so the formatter leaves it (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
So the whitespace of the line of the header is printed in one form: between two
tokens of the line, each run of spaces and tabs is one space, nothing is added
where the source has no whitespace, and every other whitespace character stays
where it is, also after the `}` of a description block on one line.
`timeline TD    title T` is printed `timeline TD title T`, and `timeline TD`,
U+00A0, and `title T` stays as it is.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
between `TD` and `title`: the versions that read no direction read them as two
words of a text, which they draw the same with a run of spaces and tabs between
them as with one space. The gap before a comment that ends the line, and around
a directive in it, is printed so too, except a directive between `timeline` and
the direction, which is placed as under [Directives](./flowchart.md#directives),
so `timeline %%{x}%%TD` is printed `timeline %%{x}%% TD`.

[fixture: header-and-direction/gap-after-the-direction-spaces-formatted]
[fixture: header-and-direction/gap-after-the-direction-tab-formatted] [test:
U+00A0 between the direction and a text on the header line] [test: a run of
spaces and tabs around U+00A0 between the direction and a text on the header
line] [fixture: header-and-direction/directive-touching-the-direction] [fixture:
header-and-direction/directive-touching-after-space] [fixture:
header-and-direction/directive-before-the-direction]

A description block that starts on the line of the header, after the direction,
is part of that text, and so are the lines of a block over several lines and the
statements that follow its `}` on that line. Such a block is printed as a block,
never as `accDescr: alpha`, with the statements after it where they are:
`timeline TD accDescr {alpha} Phase : done` is one period with the event `done`
in the versions that read no direction, and neither `accDescr: alpha` nor a line
of its own for `Phase : done` draws the same. The whitespace between its tokens,
and between it and the statements after it on the line, is printed in the form
above: `accDescr {  alpha  }` is `accDescr { alpha }`,
`accDescr   {alpha}    accDescr {beta}` is `accDescr {alpha} accDescr {beta}`,
and where the source has no whitespace none is printed (`accDescr{ alpha}`): the
older versions that count draw `timeline TD accDescr{x}` and
`timeline TD accDescr {x}` as different figures, since the space becomes a part
of the text that they draw, so no space is added before the `{` of a block here
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A whitespace character that is no space or tab (a U+00A0, a U+2003, and so on)
after the `}` of a block stays where it is, as it does in every other place of
the line, the `}` of a block over several lines included: `accDescr {alpha}`,
U+00A0, and `Phase : done` is printed as it is.

[test: U+00A0 after a description block on the header line] [test: a run of
spaces around U+00A0 after a description block on the header line] [test: U+2003
between two description blocks on the header line] [test: U+00A0 before a
comment after a description block on the header line] [test: U+00A0 after the
closing brace of a description block over lines on the header line]

A directive beside the braces does not turn the block into the form with the
colon, as it does elsewhere (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).
The versions that read the header-line material as period text draw another
figure for the form with the colon:
`timeline TD accDescr {%%{init: {}}%%alpha} Phase : done` and its form with the
colon and separate lines are drawn differently in some of the versions that
count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A `;` that ends the line stays where it is, and so does the `%% c` after it,
which is text that the `;` starts and no comment. The block and the `;` stay on
the header line because splitting them draws another figure:
`timeline TD accDescr {alpha}; %% c` with `Phase : done` on the next line is
drawn differently from `timeline TD`, `accDescr: alpha %% c`, and `Phase : done`
in some of the versions that count, and so is the split form without the `;`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A period after the block has its later events at the ordinary continuation
indentation, as one right after the header does.

[fixture: header-and-direction/description-block-glued-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-empty-with-space-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-with-spaces-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-wide-gaps-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-touching-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-then-period-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-then-wide-gap-period-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-then-period-events-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-then-block-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-then-semicolon-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-then-semicolon-and-comment-mark-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-then-comment-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-directive-beside-the-braces-on-the-header-line-kept]
[fixture:
header-and-direction/description-block-directives-in-the-gaps-on-the-header-line-formatted]
[test: U+00A0 between the direction and a description block on the header line]
[test: U+00A0 between the keyword and the brace of a description block on the
header line] [test: U+00A0 inside the braces of a description block on the
header line] [test: U+00A0 after a description block on the header line] [test:
a run of spaces around U+00A0 after a description block on the header line]
[test: U+2003 between two description blocks on the header line] [test: U+00A0
before a comment after a description block on the header line] [test: U+2028
after a description block on the header line] [test: U+2029 between the
direction and a description block on the header line] [test: U+2029 between two
description blocks on the header line]

A block over several lines keeps its lines, since the versions that read no
direction draw each line of it as the text of a period: its text lines are
indented as in any block, its `}` stands at the indentation of the statement, a
block without text keeps a line break between its braces (`accDescr {` and `}`),
where the printed `{}` would join the lines, and a blank line in it stays as one
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The statements after the `}` stay on its line, one after another, and the gaps
between them are printed in the same form: the closing brace already marks the
end of the block, so a wider gap before the following period adds no boundary.
Where a comment line after U+2028 or U+2029 follows a statement that starts on
the header line, as a block there, the character stays, and every block among
the statements on that line stays as written instead (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
Where a text holds the character, as that of a period, an event, a title, a
section, or an `accTitle`, the blocks are formatted, with that text as written,
and a block whose own text holds it stays as written. A comment line that joins
lines after these statements leaves the blocks formatted.

[test: accessibility blocks: a timeline block on the header line that a comment
line joins before the brace] [test: a comment beside a separator: a block on the
header line of a timeline with a direction stays as written] [test:
accessibility blocks: a timeline block on the header line that a comment line
after U+2028 on its closing line joins] [test: accessibility blocks: a timeline
block on the header line that a comment line after U+2029 on its closing line
joins] [test: accessibility blocks: a timeline block on the header line before a
later line that a comment line joins] [test: accessibility blocks: a timeline
block on the header line that a comment line joins where a later block ends]
[test: accessibility blocks: a timeline block on the header line that a comment
line joins on an event line after it] [fixture:
header-and-direction/description-block-over-lines-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-over-lines-then-period-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-over-lines-wide-gap-before-period]
[fixture:
header-and-direction/description-block-over-lines-then-block-over-lines-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-over-lines-blank-line-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-over-lines-directive-before-the-text-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-empty-over-lines-on-the-header-line-formatted]
[fixture:
header-and-direction/description-block-empty-over-lines-blank-line-on-the-header-line-formatted]
[test: U+00A0 after the closing brace of a description block over lines on the
header line] [test: U+2028 after the closing brace of a description block over
lines on the header line]

[test: a comment beside a separator: a timeline title that holds one leaves the
block of the header line formatted] [test: a comment beside a separator: a
timeline section that holds one leaves the block of the header line formatted]
[test: a comment beside a separator: a timeline accessibility title that holds
one leaves the block of the header line formatted]

A block after a header without a direction goes to a line of its own, as any
text there does.

[fixture:
header-and-direction/description-block-after-the-header-without-direction-moves]

A comment after the direction stays on the line (see [Comments](#comments)), and
a directive before it or after it is placed as everywhere else (see
[Directives](#directives)). The whitespace at the end of the line is dropped.
Prettier prints no spaces or tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops the spaces and
tabs after the header.

[fixture: header-and-direction/comment-after-the-direction] [fixture:
header-and-direction/directive-before-the-direction] [fixture:
header-and-direction/directive-after-the-direction] [fixture:
header-and-direction/trailing-whitespace-dropped]

Input
([header-and-direction/second-word-stays-on-the-header-line-input.mmd](../tests/fixtures/timeline/header-and-direction/second-word-stays-on-the-header-line-input.mmd)):

```mmd
timeline TD LR
title T
```

Output
([header-and-direction/second-word-stays-on-the-header-line-output.mmd](../tests/fixtures/timeline/header-and-direction/second-word-stays-on-the-header-line-output.mmd)):

```mmd
timeline TD LR
  title T
```

Input
([header-and-direction/directive-before-the-direction-input.mmd](../tests/fixtures/timeline/header-and-direction/directive-before-the-direction-input.mmd)):

```mmd
timeline %%{init: {}}%%  TD
title T
```

Output
([header-and-direction/directive-before-the-direction-output.mmd](../tests/fixtures/timeline/header-and-direction/directive-before-the-direction-output.mmd)):

```mmd
timeline %%{init: {}}%% TD
  title T
```

### Accessibility statements

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for
spaces and tabs beside the colon of a key (Prettier prints `x = {a : 1}` as
`x = { a: 1 };`); the text has no whitespace at its ends, and a run of spaces
and tabs inside the text of an `accDescr` or of an `accTitle` is printed as one
space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: accessibility-statements/colon-touches-keyword] [fixture:
accessibility-statements/text-whitespace-dropped] [fixture:
accessibility-statements/title-and-accessibility-runs-collapsed] [fixture:
accessibility-statements/acc-title-tab-one-space] [fixture:
accessibility-statements/acc-title-comment-gap-one-space]

The text and the colon may stand on later lines, and are printed on the line of
the keyword. Rules 1 to 3 give a line break before the colon of a key no form,
and there
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form);
after the colon, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives the line break the one space.

[fixture: accessibility-statements/text-on-next-line-joined] [fixture:
accessibility-statements/keyword-and-colon-over-lines-joined]

The text holds `:`, `;`, `#`, `%`, and `%%` as characters.

[fixture: accessibility-statements/special-characters-in-text]

A block on one line follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility-statements/block-text-on-opening-line] [fixture:
accessibility-statements/block-inner-runs-collapsed]

In a block with a text over several lines, the later text lines stand as
[Description block indentation](./compatibility.md#description-block-indentation)
states (see [Multi-line values](#multi-line-values)).

[fixture: accessibility-statements/block-lines-kept] [fixture:
accessibility-statements/block-comment-and-empty-lines-kept]

A directive around the colon or the braces stays where it is, and a block on one
line with a directive beside its braces is written with the colon first (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: accessibility-statements/directive-around-colon-and-braces]

Input
([accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/timeline/accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
timeline
accTitle   :   T
accDescr :D
accTitle:T
```

Output
([accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/timeline/accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
timeline
  accTitle: T
  accDescr: D
  accTitle: T
```

Input
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/timeline/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
timeline
accDescr {
   a
  b
}
```

Output
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/timeline/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
timeline
  accDescr {
    a
    b
  }
```

### Empty description blocks

An empty block, which changes nothing, is a statement of its own. The
whitespace-only interior of a description block, including tabs, line breaks and
Unicode whitespace, prints `{}`: there is no text for interior whitespace to
surround. An already empty interior stays empty. The ordinary keyword/opener gap
uses one space: `accDescr{  }` becomes `accDescr {}`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both, the first
for an interior of spaces and tabs and the second for a gap of spaces, tabs, and
line breaks: Prettier prints braces that hold nothing with nothing inside
(`x = { }` is printed `x = {};`) and one space before the `{` that opens a block
(`class A{}` is printed `class A {}`). An interior that holds a line break or
another whitespace character, such as a no-break space, U+2028, or U+2029, is
printed `{}` too.

[fixture: empty-description-blocks/empty-whitespace-interiors] [test: timeline
Unicode and tab interiors] [fixture:
empty-description-blocks/inner-whitespace-collapsed] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/blank-lines-inside]

A block with a directive or a comment line keeps that content, with later text
lines indented as described in [Multi-line values](#multi-line-values). A block
on one line that holds only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: empty-description-blocks/with-directive-or-comment-line-kept]

It stands on a line of its own, also after the header.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this placement, as [sequence](./sequence.md#statements-one-per-line) and
[ER](./er.md#statements-one-per-line) diagrams move a statement written on the
line of their header to a line of its own.

[fixture: empty-description-blocks/after-header]

Input
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/timeline/empty-description-blocks/touching-kept-input.mmd)):

```mmd
timeline
accDescr{}
accDescr {}
accDescr{ }
```

Output
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/timeline/empty-description-blocks/touching-kept-output.mmd)):

```mmd
timeline
  accDescr {}
  accDescr {}
  accDescr {}
```

Input
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/timeline/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
timeline
accDescr {


}
```

Output
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/timeline/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
timeline
  accDescr {}
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer: after `title`, `section`,
`accTitle:`, and `accDescr:`, around the `:` of `accTitle` and `accDescr`, and
after the colon of an event, where the line break is the one whitespace
character that the lexer reads after the colon. At a line break after `title` or
`section`, or before the colon of `accTitle` or `accDescr`, rules 1 to 3 give no
form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
Prettier puts one space between a keyword and what it takes, and none before and
one after a key's colon.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives those gaps for
spaces and tabs when these lines join, and the one space after the colon of a
key and after an event colon for line breaks too. The text then goes to the line
of the colon, without the spaces and tabs at its start, which are not drawn (see
[Periods and events](#periods-and-events)).

[fixture: multi-line-statements/value-on-next-line-joined] [fixture:
multi-line-statements/event-text-on-next-line-drops-its-whitespace]

A period and its events are written over several lines in another way, with a
colon at the start of a later line, and keep their line breaks (see
[Periods and events](#periods-and-events)).

In `accTitle` and `accDescr:` statements, keep the line breaks beside comments
and beside directives that start a line, join a line break after a directive
that ends a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
and align later structural parts and standalone trivia one continuation level
inside the statement, also under a section.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. A comment takes the rest of its line, as a line comment
does in Prettier, so the part after it stands on the next line; with the part
after it on its line, `accDescr %% colon : D` is drawn with `accDescr` as a
period. Preserve each first gap-line tail and complete directive interiors. The
interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. Except where a line break after a directive is joined, a line break beside
a comment or directive stays, together with the whitespace before it, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
[sequence](./sequence.md#multi-line-statements) keeps the whitespace before the
first line break of each gap, which can make mermaid.js read later lines as part
of the same statement. In some places another rule also keeps the layout as
written (where moving a line changes what mermaid.js draws, where it makes
mermaid.js reject the text, and the like). Where mermaid.js draws the same and
only the Db holds the text with its whitespace, the layout is kept as written
unless a kind of exception covers the change. Joining comment regions keep their
original layout; semicolon protection follows the joining decision below.

[fixture: multi-line-statements/accessibility-trivia-continuations] [fixture:
timeline/multi-line-statements/directive-star-interior-moved]

A title that starts on a later line than `title` and keeps its line breaks is
printed with that line and the comment lines before it one level deeper, as an
accessibility title is, and so is the text of an event after a comment line. The
indentation is whitespace at the start of the text, which the drawing does not
show
([the check, and formatting that changes the Db](./printed-form.md#the-check-and-formatting-that-changes-the-db)).
The text of such an event is printed without the spaces and tabs that were
written before it, so that the indentation is the same however the line was
written, also where the text starts with a directive. So is it where a declared
`white-space` reaches the text: mermaid.js draws an event word by word, without
the whitespace at the ends of a line. A title that a declared `white-space`
reaches, or whose line starts with `#`, keeps its lines as written, since the
drawing shows the indentation there. So do a title and an event of whitespace
only, which have no text to indent. A section keeps its lines as written too:
mermaid.js compares the names of sections, and the indentation would make
another name.

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/comment-line-inside-indented] [fixture:
multi-line-statements/comment-before-whitespace-event-kept] [fixture:
multi-line-statements/comment-with-semicolon-inside-title-indented] [fixture:
multi-line-statements/directive-inside-title-indented] [fixture:
multi-line-statements/comment-line-before-indented-event] [fixture:
multi-line-statements/comment-line-before-directive-event-indented] [fixture:
multi-line-statements/comment-line-before-event-white-space-indented] [fixture:
multi-line-statements/comment-line-inside-title-white-space-kept] [fixture:
multi-line-statements/comment-line-inside-title-whitespace-kept] [test: a
comment beside a separator: a timeline title after a comment line is indented
once] [test: a comment beside a separator: a timeline title on a later line than
its keyword is joined to it] [test: a comment beside a separator: a timeline
title that starts with a directive on a later line is indented once] [fixture:
titles-and-sections/title-comment-line-before-hash-kept] [fixture:
titles-and-sections/title-comment-line-before-line-start-hash-kept] [fixture:
titles-and-sections/title-comment-line-before-hash-at-end-of-text-kept]

The gap after the colon of an event stays as written where joining the lines
changes which `;` the line rule ignores, whether the gap holds a line break, a
U+2028, or a comment line. `mystyle :` with `x:#y;#z` on the next line is the
period `mystyle ` and the event `x:#y;#z`, which mermaid.js draws as `x:&y;#z`,
also with a U+2028 or a comment line between them. On one line,
`mystyle : x:#y;#z` holds `style`, then a `:` followed by a `#` without
whitespace between them, then a `;`, so the line rule ignores that `;`, and the
event is drawn as `x:#y#z`. The joined line draws different text in some of the
versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept] [test:
timeline: U+2028 between the colon of an event and its text that holds a
semicolon] [test: timeline: a comment line between the colon of an event and its
text that holds a semicolon]

After the colon of an event, removing the event-text whitespace before the
directive leaves a form that mermaid.js rejects, so the event is printed on the
line of the colon, with that whitespace, and the directive after it. The
indentation of a directive-only event line is event text beyond the colon's
separator. Removing it leaves no event text after mermaid.js removes the
directive, and mermaid.js rejects that form, so the whitespace stays.

[corpus fixture: timeline/lex-event-line-feed-directive-line] [corpus fixture:
timeline/lex-event-line-feed-directive-line-unindented]

[fixture: multi-line-statements/directive-line-after-the-colon-is-the-text]

In an accessibility statement, a line break stays where joining it, with one
space or with nothing, could change which `;` the line rule ignores, and where a
`;` ends the last line; any other line break is joined as usual, also in a
statement that holds a `;`. A semicolon in accessibility text is a text
character, so it does not prevent joining where the line rule stays unchanged.
Prettier prints one space after a key's colon, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that gap when
the lines join. A title, a section, a period and an event are kept as written
when a line break of them stays, except that a title on a later line than its
keyword and an event after a comment line are indented, as described above. See
[Statements one per line](#statements-one-per-line).

[fixture: multi-line-statements/semicolon-joining-changes-kept]

A `;` alone does not prevent joining.

[fixture: multi-line-statements/text-on-next-line-with-semicolon-joined]

Input
([multi-line-statements/value-on-next-line-joined-input.mmd](../tests/fixtures/timeline/multi-line-statements/value-on-next-line-joined-input.mmd)):

```mmd
timeline
title
T
section
S
accTitle:
T
a :
e
b : f :
g
```

Output
([multi-line-statements/value-on-next-line-joined-output.mmd](../tests/fixtures/timeline/multi-line-statements/value-on-next-line-joined-output.mmd)):

```mmd
timeline
  title T
  section S
    accTitle: T
    a : e
    b : f : g
```

Input
([multi-line-statements/comment-line-inside-indented-input.mmd](../tests/fixtures/timeline/multi-line-statements/comment-line-inside-indented-input.mmd)):

```mmd
timeline
title
%% c
T
accTitle:
%% d
T
a :
%% e
  f
```

Output
([multi-line-statements/comment-line-inside-indented-output.mmd](../tests/fixtures/timeline/multi-line-statements/comment-line-inside-indented-output.mmd)):

```mmd
timeline
  title
    %% c
    T
  accTitle:
    %% d
    T
  a :
    %% e
    f
```

### Multi-line values

Indent later text lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
states, replacing only ASCII spaces and tabs immediately after a line feed.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block. The Db setter drops that indentation, so this keeps text inside its
block, including under a section.

[fixture: multi-line-values/description-block-lines-kept] [fixture:
indentation/description-block-under-a-section]

The configured indentation applies to these lines too.

[fixture: multi-line-values/description-four-spaces] [fixture:
multi-line-values/description-tabs] [fixture:
multi-line-values/description-zero-width]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. The spaces, tabs, and form feeds at the end of a line of text are
dropped, since the figure of every version that counts is the same without them
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Spaces and tabs are dropped as the row The end of a line of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, and a form
feed is printed as a space is there, as
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
says. Where the Db of the pinned version holds them at the end of a line, the
change is an exception of the kind that
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
defines. A run of spaces, tabs, and form feeds before a closed directive that
only other directives or the `}` of the block follow on its line becomes one
space, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints one
space before a comment after something on its line. A U+2028 or a U+2029 does
not end a line of the text, so one between parts of the text stays as written,
with the spaces and tabs between it and the text before it on its line. A line
of text that a comment line after a kept U+2028 or U+2029 joins to the line
before it keeps the spaces, tabs, and form feeds at its end, except where only
whitespace follows up to a `}` on a line of its own (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
Where such a comment line joins lines of the statements on the header line of a
timeline that has a direction, or on a line where a description block among them
ends, every block among them stays as written, so they keep them before such a
`}` too (see [Header and direction](#header-and-direction)).
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
says when one at the start or the end of the text is dropped. The spaces and
tabs before a `;` that the line rule ignores are printed as the other runs of
the text are, with the exceptions at the end of the text below. At the end of
the text of a block that is not printed with the colon there are exceptions (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).
Where only whitespace follows up to a `}` on a line of its own, a U+2028 or a
U+2029 is dropped with the whitespace beside it, and the whitespace before a `;`
that the line rule ignores is printed as one space. Where such a `;` stands on
the line that holds both `accDescr` and the `{`, the block stays as written if a
U+2028 or a U+2029 follows it on that line, or if another `;`, with only
whitespace and directives between them, stands before it. Where only whitespace
other than a U+2028 or a U+2029 follows such a `;` up to a `}` on its line, the
whitespace before the `;` is not printed; the same holds where directives stand
among that whitespace and text stands on the line of the `{`. The block stays as
written, though, after another `;` with only whitespace and directives between
them. Where the block does not stay as written and no directive follows the `;`,
one space stands before the `}` where whitespace stood on either side of the
`;`. The formatter keeps a whitespace character other than a space, a tab, or a
form feed at the end of a line of text, such as a no-break space, as written
where the block keeps its braces and something other than whitespace follows it
before the `}`. Elsewhere, and where the only line of text stands on the line of
the `{`, it prints it as it prints spaces and tabs there. Rule 1 keeps the line
breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. The spaces and tabs at the
end of the last line of text are dropped where the closer stands on a line of
its own and printed as one space where the closer follows on that same line.
Text on the opening line stays there, and empty lines inside the text stay
empty.

[test: accessibility blocks: a timeline block on the header line that a comment
line joins before the brace] [test: accessibility blocks: a timeline block on a
header line without a direction that a comment line joins before the brace]
[test: accessibility blocks: a timeline block on its own line after a direction
that a comment line joins before the brace] [test: accessibility blocks:
timeline runs before an ignored semicolon that text follows] [test:
accessibility blocks: timeline runs before an ignored semicolon in a text of two
lines] [test: accessibility blocks: timeline runs before an ignored semicolon
that only a directive follows] [test: accessibility blocks: timeline no-break
space before a comment line stays] [test: accessibility blocks: timeline
no-break space before a directive line after text stays] [test: accessibility
blocks: timeline no-break space in a block printed with the colon is left out]
[test: accessibility blocks: timeline no-break space on the line of the brace
before a comment line] [fixture:
timeline/multi-line-values/block-run-before-ignored-semicolon] [fixture:
timeline/multi-line-values/blank-lines-at-the-ends-dropped] [fixture:
timeline/multi-line-values/blank-line-run-collapsed] [fixture:
multi-line-values/description-line-ending-whitespace] [fixture:
multi-line-values/block-trailing-whitespace] [fixture:
multi-line-values/block-trailing-whitespace-closer-on-the-text-line] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: timeline no-break-space-at-line-ends] [test: accessibility blocks:
timeline line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: timeline line-separator-after-the-opening-brace] [test: accessibility
blocks: timeline whitespace-before-line-separators-kept] [test: accessibility
blocks: timeline whitespace-at-the-end-of-the-text] [test: accessibility blocks:
timeline line joined by a comment line keeps its spaces] [test: accessibility
blocks: timeline line joined by a comment line before the brace]

A hash comment inside the block is text and receives the same indentation; a
`%%` comment line also aligns with the text. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), the `%%` comment
line stands at the level of the description text around it, as Prettier prints a
comment line at the level of the lines around it.

[fixture: multi-line-values/comment-line-inside-block-kept] [fixture:
multi-line-values/description-percent-comment-line]

A directive keeps its complete contents, including its interior indentation. The
interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says.

[fixture: multi-line-values/description-directive-lines] [fixture:
timeline/multi-line-values/directive-star-interior-moved]

A block holding only comments or directives stands as
[Description block indentation](./compatibility.md#description-block-indentation)
states.

[fixture: multi-line-values/description-comment-only-lines] [fixture:
multi-line-values/description-directive-only-lines]

U+2028 and U+2029 within a text line remain as written.

[corpus fixture: timeline/lex-acc-descr-block-line-separator-inside]

[test: U+2028 inside a description line] [test: U+2029 inside a description
line]

Input
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/timeline/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
timeline
accDescr {
  a
    b
}
```

Output
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/timeline/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
timeline
  accDescr {
    a
    b
  }
```

A `{` that stands on a line of its own, after the `accDescr` line, a comment, or
a directive, stands one level deeper than the statement. The lines between the
braces stand one level deeper than the `{`, and the closing `}` stands at the
level of the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this, as Prettier prints the closing line of a block at the level of the
line that opens it.

[fixture: multi-line-values/brace-on-a-later-line] [fixture:
multi-line-values/brace-on-a-later-line-comment-only] [fixture:
multi-line-values/brace-on-a-later-line-directive-only] [fixture:
multi-line-values/brace-on-a-later-line-comment-inside-only] [fixture:
multi-line-values/brace-on-the-next-line] [fixture:
multi-line-values/brace-after-a-directive]

### Whitespace between tokens

A description block on one line follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: whitespace-between-tokens/description-block-braces]

A description block with text over lines has its braces on lines of their own:
`accDescr {   a` and `b   }` are printed `accDescr {`, `a`, `b`, and `}` on four
lines (see
[Description block indentation](./compatibility.md#description-block-indentation)).
In a block that keeps its braces where they are written, one space is printed
between a brace and the text on its line where whitespace was written there;
where none was written, the text touches the brace.

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines]

[fixture: whitespace-between-tokens/description-block-text-on-kept-brace-lines]

[fixture:
whitespace-between-tokens/description-block-text-on-brace-lines-directive]

[fixture:
whitespace-between-tokens/description-block-text-on-brace-lines-semicolon]

[test: timeline: U+2028 after the opening brace of a description block]

[test: timeline: U+2029 after the opening brace of a description block]

[test: timeline: a no-break space beside the braces of a description block]

[test: timeline: a tab beside the braces of a description block]

The whitespace at the end of the header's line is dropped. Prettier prints no
spaces or tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops the spaces and
tabs after the header.

[fixture: whitespace-between-tokens/trailing-whitespace-after-header]

The values are not formatted: see [Periods and events](#periods-and-events) and
[Titles and sections](#titles-and-sections).

Input
([whitespace-between-tokens/description-block-braces-input.mmd](../tests/fixtures/timeline/whitespace-between-tokens/description-block-braces-input.mmd)):

```mmd
timeline
accDescr  {  d  }
accDescr{e}
accDescr {f}
```

Output
([whitespace-between-tokens/description-block-braces-output.mmd](../tests/fixtures/timeline/whitespace-between-tokens/description-block-braces-output.mmd)):

```mmd
timeline
  accDescr: d
  accDescr: e
  accDescr: f
```

### Comments

A comment starts with `#`, `%%`, or `%`, where a unit starts, and runs to the
end of the line. A comment on a line of its own stands at the level of the
statement after it, and its text and its mark are kept as written: a comment
before a `section` stands at its level, and one before a period at the level of
the period; at the end of the text it stands at the level of the last statement.
The whitespace at the start of the text of a comment and the runs of whitespace
inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block.

[fixture: comments/lines-at-statement-level] [fixture: comments/text-kept]
[fixture: comments/single-percent-kept] [fixture: comments/bare-percent-lines]
[fixture: comments/levels-around-sections]

A comment line before the header stands at the first column, and one at the end
of the text stays on a line of its own, with the line break added.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the line break,
as Prettier ends a text with one line break. The first column reads better than
the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-header] [fixture: comments/last-in-body]

A comment after the header or a direction, after the `}` of an accessibility
block, or after a period stays on the line. Where whitespace was written, it
becomes one space, except after the word `title` or `section` alone.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`. A comment that touches the
direction of a header stays touching, also with directives between the two:
10.9.8 and 11.7.0 read the direction as the text of a period, so that a space
before the `%%` would change the text they draw (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
After a period, the spaces and tabs before the `#` are part of the period and
are printed as one space too (see [Periods and events](#periods-and-events)). A
comment after a U+2028 or U+2029 on the line of the header is a comment line.
Where the header has no direction, the character is written as a line break. On
a header with a direction, which 10.9.8 and 11.7.0 read as periods, it stays,
and the line stays as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: timeline: a header that a comment line after U+2028 joins to a period]
[test: a comment beside a separator: the header line of a timeline with a
direction keeps it] [fixture: comments/after-header] [fixture:
comments/after-header-glued] [fixture: comments/after-header-percent] [fixture:
comments/after-period] [fixture: comments/after-description-block] [fixture:
comments/after-statement-under-a-section] [fixture:
comments/after-direction-kept] [fixture:
comments/after-direction-and-directive-kept] [fixture:
comments/after-direction-and-open-directive-kept]

A comment that touches a period that is the word `title` or `section`, in any
case, stays touching, also with directives between the two: a space there would
make the word the keyword, and the comment the text of a title or a section. In
`title%%{x}%%#c`, `title` is a period and `#c` a comment, and `title%%{x}%% #c`
is the title `#c` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: comments/after-title-word-period-kept] [fixture:
comments/after-title-word-period-directive-kept] [fixture:
comments/after-section-word-period-kept] [fixture:
comments/after-section-word-period-two-directives-kept] [fixture:
comments/header-title-word-period-kept] [fixture:
comments/title-word-period-before-event-kept] [fixture:
comments/title-word-period-at-end-kept] [fixture:
comments/after-description-block-title-word-period-kept]

A description block that a `%%` comment follows on its line stays a block.

[fixture: comments/block-then-percent-comment-kept]

Inside a title, a section, an event, and an accessibility text, `#` and `%%` are
characters of the text, not a comment, and are kept with it.

[fixture: comments/hash-and-percent-in-texts-kept]

Input
([comments/after-period-input.mmd](../tests/fixtures/timeline/comments/after-period-input.mmd)):

```mmd
timeline
a # c
b  #d
e# f
```

Output
([comments/after-period-output.mmd](../tests/fixtures/timeline/comments/after-period-output.mmd)):

```mmd
timeline
  a # c
  b #d
  e # f
```

Input
([comments/after-header-input.mmd](../tests/fixtures/timeline/comments/after-header-input.mmd)):

```mmd
timeline # c
title T
```

Output
([comments/after-header-output.mmd](../tests/fixtures/timeline/comments/after-header-output.mmd)):

```mmd
timeline # c
  title T
```

Input
([comments/bare-percent-lines-input.mmd](../tests/fixtures/timeline/comments/bare-percent-lines-input.mmd)):

```mmd
timeline
%%
   %%
title T
```

Output
([comments/bare-percent-lines-output.mmd](../tests/fixtures/timeline/comments/bare-percent-lines-output.mmd)):

```mmd
timeline
  %%
  %%
  title T
```

### Directives

A directive on a line of its own stands at the level of the statement after it,
and a directive within a printed line is placed as in a flowchart: the gap is
printed as without the directive, and the directive has a space on each side
where the gap has a space, with the exceptions in
[Titles and sections](#titles-and-sections).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block.

[fixture: directives/kept] [fixture: directives/levels-around-sections]
[fixture: directives/before-header] [fixture:
directives/after-header-on-same-line] [fixture:
directives/after-header-touching-spaced] [fixture:
directives/whitespace-on-both-sides-collapsed] [fixture:
directives/statement-after-directive-line]

The spaces and tabs between a directive and a `title` or a description block
that stays on the line of the header are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: directives/before-header-line-description-block-spaced] [fixture:
directives/before-header-line-title-spaced]

A directive after the last unit of a printed line is printed with one space
before it, also where it touches that unit, except at the places that
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
names: `2020 : a%%{x}%%` is printed `2020 : a %%{x}%%`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space, as
Prettier prints a block comment that follows something on its line with one
space before it (`x = 1;/* c */` is printed `x = 1; /* c */`).

[fixture: directives/line-end-touching-spaced]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
The nonempty one-line description blocks before the directives take the colon
form under [rule 3](./printed-form.md#3-a-spelling), which selects the spelling
used at least twice as often as any other in the examples of the pinned
mermaid.js: these examples use the colon three times and a one-line block never
(see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: timeline/directives/whitespace-on-both-sides-collapsed]

A directive between two units stays in its authored gap, placed as under
[Directives](#directives); before a directive after an event and before the next
colon, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one
space for spaces and tabs before a comment between two things. Structural
continuation columns follow [Multi-line statements](#multi-line-statements). A
directive inside a value is part of that text.

[fixture: directives/between-units] [fixture: directives/inside-values-kept]
[fixture: directives/over-lines-kept]

A directive that stands between the colon of an event and its text has a space
on each side, as in the other gaps after a colon: `b : %%{init: {}}%%e` is
printed `b : %%{init: {}}%% e`. The text of the event is then read with the
space, which the Db holds and the figure does not draw (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: directives/event-directive-touching-text-space-added] [fixture:
directives/event-directive-and-tab-after-touching-colon-space-added] [fixture:
directives/event-two-directives-touching-text-space-added] [fixture:
directives/later-event-directive-touching-text-space-added] [fixture:
directives/continuation-event-directive-touching-text-space-added] [fixture:
directives/first-event-directive-touching-text-before-continuation-space-added]

A directive that is not closed is kept as written, with the text that goes on
its line. Only the whitespace that it takes after a word argument at the end of
a line is left out. An argument that starts with a word character ends with that
word, also on the next line, and the directive takes the whitespace after it,
line breaks included, so the text after it goes on the line of the directive
(see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
`%%{x`, `y`, and `section S` keep the section `S`. Any other argument, as in
`%%{init: {`, runs to the next U+2028 or U+2029, which the directive takes as
whitespace, so that the text after it goes on the line of the directive, or else
to the end of the text, and the directive then takes the rest of the text. A
directive that a U+2028 or a U+2029 cuts is an exception: the whitespace before
it and at the end of its line is printed as
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)
says.

[fixture: directives/unclosed-at-end-of-text-kept] [fixture:
directives/unclosed-after-statement-kept] [fixture:
directives/unclosed-takes-the-next-word] [test: timeline: U+2028 after the
free-text argument of a directive that is not closed, before two lines] [test:
timeline: U+2029 after the free-text argument of a directive that is not closed,
before two lines]

Input
([directives/levels-around-sections-input.mmd](../tests/fixtures/timeline/directives/levels-around-sections-input.mmd)):

```mmd
timeline
%%{init: {}}%%
section S
%%{init: {}}%%
a : e
%%{init: {}}%%
section T
```

Output
([directives/levels-around-sections-output.mmd](../tests/fixtures/timeline/directives/levels-around-sections-output.mmd)):

```mmd
timeline
  %%{init: {}}%%
  section S
    %%{init: {}}%%
    a : e
  %%{init: {}}%%
  section T
```

Input
([directives/between-units-input.mmd](../tests/fixtures/timeline/directives/between-units-input.mmd)):

```mmd
timeline
a %%{init: {}}%%: e
b:%%{init: {}}%% e
c : e%%{init: {}}%%: f
```

Output
([directives/between-units-output.mmd](../tests/fixtures/timeline/directives/between-units-output.mmd)):

```mmd
timeline
  a %%{init: {}}%%: e
  b : %%{init: {}}%% e
  c : e %%{init: {}}%%: f
```

### Frontmatter YAML

The YAML between the `---` lines is formatted with Prettier's YAML formatter, as
Prettier does for YAML anywhere
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.

[fixture: frontmatter-yaml/formatted] [fixture:
frontmatter-yaml/closing-delimiter-whitespace]

The YAML is kept as written when Prettier cannot read it.

[fixture: frontmatter-yaml/malformed-kept]

A comment line between the frontmatter and the header is kept, as Prettier
removes no comment of a text that it formats.

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

The `title` of the frontmatter is not the title of the timeline in the Db, and
nothing is added or removed for it.

[fixture: frontmatter-yaml/title-is-not-the-title]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/timeline/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:   {theme:  dark}
---
timeline
title T
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/timeline/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { theme: dark }
---
timeline
  title T
```

Input
([frontmatter-yaml/title-is-not-the-title-input.mmd](../tests/fixtures/timeline/frontmatter-yaml/title-is-not-the-title-input.mmd)):

```mmd
---
title: T
---
timeline
a : e
```

Output
([frontmatter-yaml/title-is-not-the-title-output.mmd](../tests/fixtures/timeline/frontmatter-yaml/title-is-not-the-title-output.mmd)):

```mmd
---
title: T
---
timeline
  a : e
```

### Line separators

U+2028 and U+2029 are whitespace between the units of a timeline and characters
of a text. Between statements they are a line break like any whitespace: the
statements go to lines of their own. Where the statements of a line stay on it
instead, as on a [line that holds a `;`](./compatibility.md#lines-that-hold-a-),
the gap between two of them is printed as one space, and stays as written where
a space would change which `;` the line rule ignores or where it holds a
directive. A line that is printed as written keeps its gaps too:
`accDescr {style:#x;}` followed by U+2028 and `section s` stays as it is. A
comment line after U+2028 or U+2029 can join its line to the next, and where the
character stays, those lines are kept as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
On the line of a header with a direction, however, the statements stay where
they are, and U+2028 and U+2029 stay there as written (see
[Header and direction](#header-and-direction)).

[test: timeline: U+2028 between statements on lines of their own] [test:
timeline: U+2028 between statements of a line that holds a `;`] [test: timeline:
U+2028 between statements where a space would change the ignored `;`] [test:
timeline: U+2028 between statements after a directive on a line that holds a
`;`] [test: timeline: U+2028 between statements of a line that a comment line
joins to the next] [test: timeline: U+2028 between statements of a line printed
as written] [test: timeline: U+2028 between statements on the line of a header
with a direction] [test: timeline: U+2029 between statements of a line that
holds a `;`]

A gap inside a statement that holds one is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are, and so is a text: a period, an event, a title, a section name, and an
accessibility text keep them. The examples are written as strings, in which
`\u2028` is U+2028 and `\n` is a line break.

[test: U+2028 between the header and a statement] [test: U+2028 between the
header and a period] [test: U+2028 between a description block and a period]
[test: U+2028 inside a period] [test: U+2028 before the colon of an event]
[test: U+2028 inside an event] [test: U+2028 before the second colon of an
event] [test: U+2028 after the colon of an event] [test: U+2028 after a title
keyword] [test: U+2029 inside a title] [test: U+2028 at the end of a section
name] [test: U+2028 after the colon of an accessibility title] [test: U+2028
between the header and a direction]

At the end of a title and at the end of the last event of a line, U+2028 and
U+2029 are characters of the text and no spaces or tabs: the spaces after one
are left out with the other spaces and tabs at the end of the text. The spaces
before it are a run inside the text: a run of an event is one space (see
[Periods and events](#periods-and-events)), and that of a title stays, since
removing it changes the accessible text. Prettier removes spaces and tabs at a
line's end, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes those after U+2028 or U+2029 under
[the end-margin exception](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same).

[test: U+2029 and spaces at the end of a timeline title] [test: U+2028 and
spaces at the end of a timeline title] [test: U+2028 at the end of the last
event of a line after one space of a run] [test: U+2029 at the end of the last
event of a line after one space of a run]

A comment line after U+2028 or U+2029 joins the next line to its line. Where a
text holds the character, as that of a period, an event, a title, a section, or
an `accTitle`, the statements are printed as any, with that text as written;
where the character stays otherwise, as after the `}` of a description block
that starts on the line of the header, before a period, the line stays as
written to its end (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
After such a block, a line break or a space in place of the character puts the
statement that follows the comment line on a line of its own, and some of the
versions that count, which read what follows the direction on the header line as
the text of periods, then draw another figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: a line separator and a comment line after the closing brace of a
description block that starts on the line of the timeline header, before a
period] [test: timeline: an event that a comment after U+2028 joins to the next
event line]

A directive after a comment line that follows a U+2028 or U+2029 inside a period
is on the line of the event, since the comment line joins the next line to its
line. The printer adds no whitespace before it, so a directive written at the
start of its line stays there, and where whitespace is written before it, it is
one space, as in any text. The directive is not printed at the indentation of
the other lines of the statement: it stands inside the line of the event, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the text of a
line, as Prettier does not indent within a text. Where a line of only whitespace
follows the comment line, the directive line after it is not on the line of the
event, and it is indented as a directive line there.

[test: timeline: an event that a comment after U+2028 joins to a line of
whitespace and a directive line, with an event after it]

[test: timeline: an event that a comment after U+2028 joins to a directive line,
with an event after it] [test: timeline: an event that a comment alone after
U+2028 joins to a directive line, with an event after it] [test: timeline: an
event that a comment after U+2028 joins to an indented directive line, with an
event after it] [test: timeline: an event that U+2028 ends before an indented
directive line, with an event after it] [test: timeline: an event that a comment
after U+2028 joins to a directive line, with a period after it] [test: timeline:
an event that a comment after U+2029 joins to a directive line, with an event
after it] [test: timeline: an event that a comment after U+2028 joins to a
comment line and a directive line, with an event after it] [test: timeline: an
event that a comment after U+2029 joins to a comment line and a directive line,
with an event after it] [test: timeline: an event that a comment after U+2028
joins to a directive that is not closed, with an event after it] [test:
timeline: an event with an ignored semicolon that a comment after U+2028 joins
to a directive line, with an event after it] [test: timeline: an event that a
comment after U+2028 joins to a directive line at the end of the text] [test:
timeline: an event that a comment after U+2028 joins to an empty line and a
directive line, with an event after it]

mermaid.js reads a comment line that starts with `#` or `%` up to the next line
feed, so a U+2028 or U+2029 does not end it. It removes the directives and a
`%%` comment that follow the character before it reads that line, so they are
printed as on a line after a line feed: with one space between them where the
source has whitespace there, and none where it has none. Prettier prints
`/*x*/  // c` as `/*x*/ // c`, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between the directive and the comment where whitespace was written: spaces,
tabs, or another whitespace character that is no U+2028 or U+2029. Prettier
prints a no-break space, a form feed, a vertical tab, U+3000, U+FEFF, U+1680,
U+202F, U+205F, and each of U+2000 to U+200A between `/*x*/` and `// c` as one
space too, in every parser of JavaScript (the stylesheet languages reject most
of them), and every version that counts draws the printed text the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Two comment lines on the next lines with no empty line between keep the line as
written. The line stays as written because splitting it changes the drawing:
`# c`, U+2028, `%%{x}%%`, two spaces, `%% c`, and two comment lines, printed on
lines of their own as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
gives, are drawn differently in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: timeline: a hash comment line, U+2028, a directive, two spaces, a
comment, and two comment lines after it] [test: timeline: a hash comment line,
U+2028, a directive, two spaces, and a comment] [test: timeline: a percent
comment line, U+2028, a directive, two spaces, and a comment] [test: timeline: a
hash comment line, U+2028, a directive touching a comment] [test: timeline: a
percent comment line, U+2028, a directive, a tab, and a comment] [test:
timeline: a hash comment line, U+2029, a directive, two spaces, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, a no-break space, and
a comment] [test: timeline: a hash comment line, U+2028, a directive, U+3000,
and a comment] [test: timeline: a hash comment line, U+2028, a directive, a form
feed, and a comment] [test: timeline: a hash comment line, U+2028, a directive,
a vertical tab, and a comment] [test: timeline: a hash comment line, U+2028, a
directive, U+FEFF, and a comment] [test: timeline: a hash comment line, U+2028,
a directive, U+2002, and a comment] [test: timeline: a hash comment line,
U+2028, a directive, two no-break spaces, and a comment] [test: timeline: a hash
comment line, U+2028, a directive, a space and a no-break space, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2000, and a
comment] [test: timeline: a hash comment line, U+2028, a directive, U+2001, and
a comment] [test: timeline: a hash comment line, U+2028, a directive, U+2003,
and a comment] [test: timeline: a hash comment line, U+2028, a directive,
U+2004, and a comment] [test: timeline: a hash comment line, U+2028, a
directive, U+2005, and a comment] [test: timeline: a hash comment line, U+2028,
a directive, U+2006, and a comment] [test: timeline: a hash comment line,
U+2028, a directive, U+2007, and a comment] [test: timeline: a hash comment
line, U+2028, a directive, U+2008, and a comment] [test: timeline: a hash
comment line, U+2028, a directive, U+2009, and a comment] [test: timeline: a
hash comment line, U+2028, a directive, U+200A, and a comment] [test: timeline:
a hash comment line, U+2028, a directive, U+1680, and a comment] [test:
timeline: a hash comment line, U+2028, a directive, U+202F, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+205F, and a
comment]

### Whitespace characters

U+00A0, U+3000, and U+FEFF are whitespace to the lexer. Where a rule reads one
whitespace character, outside a stretch of a line that is kept for a column (see
[Periods and events](#periods-and-events)), such as the separator after `title`
or after the colon of an event, a space is printed in its place; between
statements and before a statement they are dropped; in a text, and in the
whitespace before the colon of a period, they are characters of the text and
stay. The lexer reads exactly one separator character after an event colon
without including it in the event text, so replacing it with an ASCII space
leaves the Db unchanged. Prettier prints one space after this kind of colon, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form where
the separator is a space or a tab. The examples are written as strings, in which
`\u00a0` is U+00A0, `\u3000` is U+3000, and `\ufeff` is U+FEFF.

[corpus fixture: timeline/lex-event-separator-no-break-space]

[test: U+00A0 as the separator after a title keyword] [test: U+00A0 as the
separator after the colon of an event] [test: U+00A0 after the separator of an
event] [test: U+00A0 before the colon of a period] [test: U+00A0 at the end of
an event] [test: U+00A0 between the header and a direction] [test: U+00A0 after
a description block] [test: U+3000 in the indentation before a period] [test:
U+3000 between two events] [test: U+FEFF between statements] [test: U+00A0
inside a section name]
