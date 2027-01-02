# User journey formatting rules

Japanese version: [journey.ja.md](./journey.ja.md)

How prettier-plugin-mmd formats a user journey. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. The whitespace at the ends of the name
of a `section` stays as written, because another figure is drawn without it
where another section has the same name without it (see
[Titles and sections](#titles-and-sections)); the rules say which other
whitespace stays.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

The statements after the header stand one level deeper than the header, and the
statements after a `section`, up to the next `section`, one level deeper still:
the tasks, and every other statement. The `section` itself stands at the first
level. The tree of a user journey is flat, with no block of statements, so the
level of a statement is decided by its place among the others.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, and the tasks and every other
statement of a section one level deeper than its `section` line, as Prettier
prints the lines inside a block.

[fixture: indentation/sections-and-tasks-nested] [fixture:
indentation/statements-before-the-first-section] [fixture:
indentation/every-statement-under-a-section] [fixture:
indentation/consecutive-sections]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

The indentation written in the input is not kept. The depth of a line whose
leading whitespace, if any, is spaces and tabs only follows the Lines inside a
block row of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as
Prettier indents `x();` two spaces between `if (a) {` and `}`. Whitespace at the
start of a line is nothing to mermaid.js, so the printer chooses the indentation
from the structure alone, and one rule per level prints the same text whatever
the input was indented with. A line whose leading whitespace holds a form feed,
a vertical tab, a no-break space, U+3000, U+2003, or U+FEFF is printed with the
same indentation, and the character is not kept.

[fixture: indentation/written-indentation-dropped] [test: journey indentation
written with another whitespace character]

The header stands at the first column, also where whitespace was written before
it. A header at the first column is easier to find than an indented one.

[fixture: indentation/header-leading-whitespace]

Values kept as written retain their columns. Description-body lines instead
stand one step inside the line that holds the `{` (see
[Multi-line values](#multi-line-values)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. A separate `}` stands at
the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: indentation/description-block-under-a-section]

Input
([indentation/sections-and-tasks-nested-input.mmd](../tests/fixtures/journey/indentation/sections-and-tasks-nested-input.mmd)):

```mmd
journey
title My working day
section Go to work
Make tea: 5: Me
Go upstairs: 3: Me
section Go home
Go downstairs: 5: Me
```

Output
([indentation/sections-and-tasks-nested-output.mmd](../tests/fixtures/journey/indentation/sections-and-tasks-nested-output.mmd)):

```mmd
journey
  title My working day
  section Go to work
    Make tea: 5: Me
    Go upstairs: 3: Me
  section Go home
    Go downstairs: 5: Me
```

Input
([indentation/tab-width-4-input.mmd](../tests/fixtures/journey/indentation/tab-width-4-input.mmd)):

```mmd
journey
title T
section S
A: 5
```

Output
([indentation/tab-width-4-output.mmd](../tests/fixtures/journey/indentation/tab-width-4-output.mmd)):

```mmd
journey
    title T
    section S
        A: 5
```

### Statements one per line

Each statement stands on a line of its own. Nothing separates statements in a
user journey (diagrams/journey.md, Diagram and statements), and the header and
an `accDescr` block are followed on their line by the next statement: the
statement after either of them goes to a line of its own.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form, as a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print each statement on a line of
its own.

[fixture: statements-one-per-line/header-then-title] [fixture:
statements-one-per-line/header-then-task] [fixture:
statements-one-per-line/header-then-section] [fixture:
statements-one-per-line/description-block-then-task] [fixture:
statements-one-per-line/description-blocks-adjacent]

The statements `title`, `section`, `accTitle`, and `accDescr:` take the rest of
their line, and so does the data of a task, up to a `#`: `title T A: 5` is a
title, and `A: 5 B: 3` is one task, whose score part is `5 B`. Nothing follows
them on their line.

[fixture: statements-one-per-line/title-takes-the-line] [fixture:
statements-one-per-line/second-task-is-data]

A statement that touches the one before it goes to a line of its own as well,
since mermaid.js reads both the same: the task `-x` after the header in
`journey-x: 1`, and a task after the `}` of an empty description block. Its
placement follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own.

[fixture: statements-one-per-line/header-glued-task] [fixture:
statements-one-per-line/empty-description-block-glued-task]

An empty description block is a statement that changes nothing, wherever a
statement starts, and stands on a line of its own too. Its placement follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own.

[fixture: statements-one-per-line/empty-description-block-then-task]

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

A line that holds a `;` keeps its statements together: the line rule of
mermaid.js removes the last `;` of a line that holds `style` and, after it, a
`:` and a `#` with no whitespace between them, and moving a statement to a line
of its own makes the rule stop ignoring a `;`, or ignore another. A line split
at a description block is the exception, where mermaid.js reads the new lines as
the one line: `accDescr { style:#x } A;B: 5`, where `A;B: 5` is the task `AB`,
is printed `accDescr: style:#x` and `AB: 5`. After `accDescr { style:#x; }`,
`A;B: 5` is the task `AB` too, but on lines of their own the rule would remove
the `;` of the description instead, and reject the `;` of the task. So the
statements of such a line stay on it, with the whitespace between them formatted
as anywhere else, and the `;` stays as written; one space separates a
description block from the following task because the closing `}` already shows
where the task starts, and a wider gap adds no boundary. For a `;` inside a
closed directive, see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-).

[fixture: statements-one-per-line/ignored-semicolon-line-kept] [fixture:
statements-one-per-line/protected-description-task-gap]

In `accDescr { style:#x; } A ; : 5`, `A ; : 5` becomes `A;: 5`:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the first task
colon its touching form for spaces and tabs by step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is), which says
that where one form is written at least twice as often as the other, that form
is printed, and the ten counted task colons all have no space before them (see
[Task data](#task-data)). The padding that Task data keeps is two spaces or
tabs, or more, directly before the colon, and in `A ; : 5` only the one space
after the `;` stands there, so the task is not padded.

[fixture: statements-one-per-line/ignored-semicolon-before-task-colon] [fixture:
statements-one-per-line/ignored-semicolon-before-padded-task-colon] [fixture:
statements-one-per-line/ignored-semicolon-after-two-spaces-task-colon]

Input
([statements-one-per-line/description-block-then-task-input.mmd](../tests/fixtures/journey/statements-one-per-line/description-block-then-task-input.mmd)):

```mmd
journey
accDescr { d } A: 5
```

Output
([statements-one-per-line/description-block-then-task-output.mmd](../tests/fixtures/journey/statements-one-per-line/description-block-then-task-output.mmd)):

```mmd
journey
  accDescr: d
  A: 5
```

Input
([statements-one-per-line/header-glued-task-input.mmd](../tests/fixtures/journey/statements-one-per-line/header-glued-task-input.mmd)):

```mmd
journey-x: 1
```

Output
([statements-one-per-line/header-glued-task-output.mmd](../tests/fixtures/journey/statements-one-per-line/header-glued-task-output.mmd)):

```mmd
journey
  -x: 1
```

Input
([statements-one-per-line/second-task-is-data-input.mmd](../tests/fixtures/journey/statements-one-per-line/second-task-is-data-input.mmd)):

```mmd
journey
A: 5 B: 3
```

Output
([statements-one-per-line/second-task-is-data-output.mmd](../tests/fixtures/journey/statements-one-per-line/second-task-is-data-output.mmd)):

```mmd
journey
  A: 5 B: 3
```

### Blank lines

Runs of empty lines become one empty line, and empty lines at the start and the
end of the body are dropped.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and
the end of a file or of a block. Prettier removes blank lines at the start of
the text, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes
blank lines before the header.

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]

The empty lines around comment lines are handled in the same way. This follows
the Blank lines row of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier reduces
two blank lines after `// c` between JavaScript statements to one.

[fixture: blank-lines/around-comment-lines]

Empty lines around a `section` are kept, as one, at the level of the lines next
to them. Prettier reduces a run of blank lines inside the text to one and
removes blank lines at its end, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives those forms
around a `section`.

[fixture: blank-lines/around-sections]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/journey/blank-lines/collapsed-input.mmd)):

```mmd
journey
title T



section S


A: 5
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/journey/blank-lines/collapsed-output.mmd)):

```mmd
journey
  title T

  section S

    A: 5
```

Input
([blank-lines/around-sections-input.mmd](../tests/fixtures/journey/blank-lines/around-sections-input.mmd)):

```mmd
journey
title T


section S


A: 5


section U

B: 1

```

Output
([blank-lines/around-sections-output.mmd](../tests/fixtures/journey/blank-lines/around-sections-output.mmd)):

```mmd
journey
  title T

  section S

    A: 5

  section U

    B: 1
```

### Task data

A task is printed as its description, a colon, the score, a colon, the people,
and the text after a third colon. The whitespace between the text of the
description and the first colon is the end of the description, which the Db
keeps and mermaid.js draws without (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
Each line adds a task, so the colon is not the colon of a key, and the examples
in the documentation of mermaid.js write it touching the description: of the
five task lines, the ten colons that are followed by a space have no space
before them (step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is); counted as
under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
So `Make tea : 5: Me` is printed `Make tea: 5: Me`.

A run of spaces and tabs inside the description is printed as one space, as
between two words of a text
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)): the Db keeps the
run, and mermaid.js draws the task without it, so `Make   tea: 5` is
`Make tea: 5`, and a tab in the name is one space too. A description that holds
a directive or a comment stays as written, and so does every description of a
journey that declares `white-space`.

[fixture: task-data/description-runs-one-space] [fixture:
task-data/description-runs-directive-kept] [fixture:
task-data/description-runs-white-space-kept] [fixture:
task-data/description-runs-tab-and-semicolon-one-space] [fixture:
statements-one-per-line/ignored-semicolon-after-two-spaces-task-colon]

Where the name of a task of a section has padding before its colon (more than
one space, or a tab), the colons of the section are lined up as those of a Gantt
chart are, by
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) (see
[Padding that lines a column up](./printed-form.md#padding-that-lines-a-column-up)):
the printer puts them one space after the longest name of the section, whether
they were in one column or not, and sections share a column as those of a Gantt
chart do ([Task data](./gantt.md#task-data)), the column of a section being the
one that its names are written in, before their runs are printed as one space.
Where the names that share a column all have one width, as the one name of a
section of one task has, the colons touch them. The tasks before the first
`section` are a section. A task is left out of the column where it runs over
lines, also by a U+2028 or a U+2029, where a directive stands before it on its
line or at the end of its description, and where its description, read without
its directives and the whitespace at its end, is `title` or `section` (a space
after `title` makes the line a title statement, and mermaid.js rejects `section`
followed by two spaces); its padding does not make the colons of its section be
lined up. A section where a name keeps a tab, as one that holds a directive
does, is not lined up, and neither is one where lining the colons up would make
a line longer than `printWidth`, as in a Gantt chart: where a task of the column
of such a section has padding, every task of that column keeps the whitespace
before its colon as written.

A task that is left out of the column keeps the whitespace before its colon
where it is padding. One space there is left out, and so is one in a section
where no task of the column has padding, except after a description that holds a
directive and does not end with one, or ends with a whitespace character other
than a space or a tab (`A\u3000 : 5` with U+3000).

A directive that ends a description stands like a block comment: one space
before it, also where a run of spaces and tabs or nothing was written, and the
colon touching it, as Prettier prints a block comment before the colon of a key,
`x = { a/* c */: 1 }` as `x = { a /* c */: 1 };`
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)), so
`B%%{init: {}}%% : 3` is printed `B %%{init: {}}%%: 3`. Each of several
directives that end a description has one space before it. Where the
description, read as above, is `title` or `section`, the directives stay as
written: a space after `title` makes the line a title statement, and mermaid.js
rejects `section` followed by two spaces, as in `section %%{x}%% %%{y}%%: 3`. A
task that keeps its padding before the colon, as above, stays as written.

In a journey that declares `white-space`, every task keeps the whitespace before
its colon as written, whether its section has padding or not, since its CSS may
draw the whitespace.

[fixture: task-data/description-blank-dropped] [fixture:
task-data/description-blank-dropped-per-section] [fixture:
task-data/description-blank-directive-dropped] [fixture:
task-data/description-directive-after-keyword] [fixture:
task-data/description-two-directives] [fixture:
task-data/description-directive-inside-keyword-kept] [fixture:
task-data/description-directives-touching-colon] [fixture:
task-data/description-directives-after-keyword-kept] [fixture:
task-data/description-directive-not-ending] [fixture:
task-data/description-run-before-directive] [fixture:
task-data/whitespace-only-data-mixed-then-comment] [fixture:
task-data/column-directive-at-description-end-padded-kept] [fixture:
task-data/description-blank-over-lines-kept] [fixture:
task-data/colon-touches-description] [fixture:
task-data/description-padding-aligned] [fixture:
task-data/description-padding-space-tab-aligned] [fixture:
task-data/column-shared-across-sections] [fixture:
task-data/colon-column-shared-by-the-written-names] [fixture:
task-data/column-one-width-touching] [fixture:
task-data/column-keyword-name-kept] [fixture:
task-data/column-keyword-name-with-directive-kept] [test: a task named section,
a no-break space, and a directive] [test: a task named section, U+3000, and a
directive] [fixture: task-data/column-directive-before-task-kept] [fixture:
task-data/column-directive-in-name-aligned] [fixture:
task-data/column-directive-at-description-end-left-out] [fixture:
task-data/column-over-lines-kept] [test: the description of a task of a user
journey with a directive that holds a line break or a semicolon] [fixture:
task-data/column-tab-in-name-kept] [fixture: task-data/column-white-space-kept]
[fixture: task-data/column-too-wide-kept] [fixture:
task-data/colon-column-too-wide-once-printed-kept] [fixture:
task-data/colon-column-directive-touching-data-counted-kept] [fixture:
task-data/colon-column-space-before-comment-not-counted-aligned] [fixture:
task-data/column-left-out-task-padding] [fixture:
task-data/colon-white-space-one-space-kept]

A description may hold quotes, tags, `%`, and keywords inside it.

[fixture: task-data/special-characters-in-description] [fixture:
task-data/keywords-inside]

A score or a person stands after one space, after a colon and after a comma
alike; a colon and a comma touch a score or a person before them. Prettier
prints a comma with no space before it and one space after it, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
spacing for spaces and tabs between people's names. A colon after the score
touches it: of the colons that the examples in the documentation of mermaid.js
write with a space after them, none has a space before it (10 colons; step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is); counted as
under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).

[fixture: task-data/colon-spacing] [fixture: task-data/people-comma-spacing]

An empty score or an empty person prints nothing, and one space stands between
the colons or commas around it: Prettier prints the array `[a,,b]` of JavaScript
as `[a, , b]`, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives that space. `A::Me` is printed `A: : Me`, `A: 3: a,,b` is printed
`A: 3: a, , b`, and `A: 3: a,,` is printed `A: 3: a, ,`. The empty people stay,
since mermaid.js reads each as a name.

[fixture: task-data/empty-score] [fixture: task-data/empty-people] [fixture:
task-data/no-people-no-score] [fixture: task-data/empty-people-before-people]

The score is a number to mermaid.js, and
[rule 3](./printed-form.md#3-a-spelling) gives it the shortest form (see
[Numbers in the shortest form](./compatibility.md#numbers-in-the-shortest-form)):
`05` is `5`, and `3.50` is `3.5`. A score with an exponent other than zero, such
as `1e2`, one of more than 15 digits, and one that is no decimal number, such as
`0x10` or `abc`, stay as written. Whitespace inside a person's name stays
because changing it changes the drawing. Two people whose names differ only by a
run of spaces are two people, and with the run printed as one space they would
be one: every version that counts draws one person fewer in the legend (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: task-data/people-inner-whitespace-kept] [fixture:
task-data/people-differing-by-a-run-kept] [fixture:
task-data/score-number-forms] [fixture:
task-data/score-number-forms-with-trivia] [test: U+2028 after the score of a
journey task]

The whitespace at the end of the data is dropped. Spaces and tabs at the end of
the data are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier removes
them from the end of `a = 1;`.

[fixture: task-data/trailing-whitespace-dropped]

The data ends at a `#`, which starts a comment: one space stands before it where
whitespace was written, and none where it touches (see [Comments](#comments)).

[fixture: task-data/hash-ends-the-data]

Data of whitespace only is a task with an empty score and no people, and
mermaid.js needs a character after the colon: `A: ` is a task, and `A:` is
rejected. So where the data is spaces and tabs only, one of them stays after the
colon, the first one as written, and the rest is dropped. A comment that starts
with `#`, or a closed directive, that follows the spaces and tabs touches the
one that stays, as `B: # d`, since the diagram does not show how many there are
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). Where another
character follows on the line, the line is printed as written, since the
whitespace is read together with it. A `%%` that starts no directive is data, so
`A:   %% e` is printed `A: %% e`. A closed directive that touches the colon,
with only spaces, tabs, and directives after it on the line, takes that one
space before it: `A:%%{x}%%` with a space at its end is printed `A: %%{x}%%`,
which every version that counts draws the same.

[fixture: task-data/whitespace-only-data] [fixture:
task-data/whitespace-only-data-then-comment] [fixture:
task-data/whitespace-only-data-then-directive] [fixture:
task-data/whitespace-only-data-then-unclosed-directive-kept] [fixture:
task-data/whitespace-only-data-then-percent-text] [fixture:
task-data/whitespace-then-comment-mark-in-score-kept] [fixture:
task-data/whitespace-only-data-after-a-directive]

Data of whitespace only that holds a whitespace character that is no space or
tab, such as a no-break space, U+3000, U+2028, or U+2029, is printed as one
space after the colon, also where a directive stands between the two, as the
same data of spaces is: a reader may see another thing than mermaid.js reads
there (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)),
and every version that counts draws the two the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: U+00A0 as the entire data of a journey task] [test: U+2028 as the entire
data of a journey task] [test: U+2029 as the entire data of a journey task]
[test: U+00A0 followed by spaces as the entire data of a journey task] [test: a
space followed by U+00A0 as the entire data of a journey task] [test: U+3000
followed by spaces as the entire data of a journey task] [test: U+FEFF followed
by spaces as the entire data of a journey task] [test: U+2028 followed by spaces
as the entire data of a journey task] [test: a tab followed by U+00A0 as the
entire data of a journey task] [test: U+00A0 followed by a comment in the data
of a journey task] [test: U+00A0 and spaces as the data of a journey task at the
end of the text] [test: U+00A0 and spaces as the data of a journey task before
another task] [test: U+00A0 on both sides of a directive as the data of a
journey task] [test: U+00A0 after a directive as the data of a journey task]
[test: U+00A0 after a directive that touches the colon as the data of a journey
task]

A directive between the parts of a task stays where it is (see
[Directives](#directives)).

Input
([task-data/people-comma-spacing-input.mmd](../tests/fixtures/journey/task-data/people-comma-spacing-input.mmd)):

```mmd
journey
A: 3: Me,You,Them
B: 3: Me , You ,  Them
C: 3: Me, You
```

Output
([task-data/people-comma-spacing-output.mmd](../tests/fixtures/journey/task-data/people-comma-spacing-output.mmd)):

```mmd
journey
  A: 3: Me, You, Them
  B: 3: Me, You, Them
  C: 3: Me, You
```

Input
([task-data/empty-score-input.mmd](../tests/fixtures/journey/task-data/empty-score-input.mmd)):

```mmd
journey
A: : Me
B:  : Me, You
```

Output
([task-data/empty-score-output.mmd](../tests/fixtures/journey/task-data/empty-score-output.mmd)):

```mmd
journey
  A: : Me
  B: : Me, You
```

Input
([task-data/description-padding-aligned-input.mmd](../tests/fixtures/journey/task-data/description-padding-aligned-input.mmd)):

```mmd
journey
Make tea        : 5: Me
Go upstairs      : 3: Me
Do work          : 1: Me, Cat
```

Output
([task-data/description-padding-aligned-output.mmd](../tests/fixtures/journey/task-data/description-padding-aligned-output.mmd)):

```mmd
journey
  Make tea    : 5: Me
  Go upstairs : 3: Me
  Do work     : 1: Me, Cat
```

### Ignored data

From the third colon, the data is not read by mermaid.js, and the tree keeps it
as text. It is printed as written, the colon included, and the colon touches
what is before it, whatever whitespace was written there, like the colons of the
task data.

[fixture: ignored-data/third-colon-touches] [fixture:
ignored-data/text-as-written] [fixture: ignored-data/four-colons]

The text stands after an empty score or an empty person too. After an empty
person, its colon stands one space after the colon or comma before it, as the
other colons do.

[fixture: ignored-data/after-empty-people]

The whitespace at its end is dropped.

[fixture: ignored-data/trailing-whitespace-dropped]

Input
([ignored-data/third-colon-touches-input.mmd](../tests/fixtures/journey/ignored-data/third-colon-touches-input.mmd)):

```mmd
journey
A: 5: Me  : x
B: 5: Me:x
C: 5: Me:   x
```

Output
([ignored-data/third-colon-touches-output.mmd](../tests/fixtures/journey/ignored-data/third-colon-touches-output.mmd)):

```mmd
journey
  A: 5: Me: x
  B: 5: Me:x
  C: 5: Me:   x
```

Input
([ignored-data/text-as-written-input.mmd](../tests/fixtures/journey/ignored-data/text-as-written-input.mmd)):

```mmd
journey
A: 5: Me: x,   y : z
B: 3: a,b: c, d
```

Output
([ignored-data/text-as-written-output.mmd](../tests/fixtures/journey/ignored-data/text-as-written-output.mmd)):

```mmd
journey
  A: 5: Me: x,   y : z
  B: 3: a, b: c, d
```

### Titles and sections

A `title` is printed with one space after the keyword, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs between a keyword and its value (Prettier prints `return  x` as
`return x;`), and the value without the spaces and tabs at its start or at its
end, which the Db keeps and which are drawn without (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)),
but for the spaces and tabs at the start where the frontmatter or directives of
the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
for the title, which draws them: they stay as written there, and so do the runs
inside the title (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A directive before the text of the title gets no space there either where it
touches the text (`title %%{init: {}}%%T` is not changed), since the space would
add a blank that is drawn. `title   My trip  ` is printed `title My trip`, and
`title    My  trip  ` where one stands is printed `title    My  trip`. The
spaces and tabs at the end of the value stay as written too where that
declaration reaches the title, which draws them. Elsewhere they stand at the end
of the line, where [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives none, as Prettier removes spaces and tabs at the end of a line. The name
of a `section` is printed as written, the whitespace at its start and at its end
included: every version that counts draws two sections whose names differ by it
apart, and as one section once it is left out (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The line of a name that stands below `section`, after a comment line, stays as
written too: whitespace before the name on that line is part of it, so one level
of indentation would name another section. A comment line before the name that
has the same indentation as the name, none included, stays there:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts such a comment
line at the level of the line after it, as Prettier prints a comment line
between a key and its value in YAML at the level of the value. A title of spaces
and tabs only stays as written, with the `#` that follows it, if there is one.
For `title` followed by two spaces, a tab, and a space, every version of
mermaid.js that counts rejects `title` with nothing after it, and for
`title   #b c` it rejects `title #b c` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: titles-and-sections/title-white-space-directive-touching-text-kept]
[fixture: titles-and-sections/title-padding-dropped] [fixture:
titles-and-sections/title-blank-kept] [fixture:
titles-and-sections/title-blank-before-hash-kept] [fixture:
titles-and-sections/section-padding-kept] [fixture:
titles-and-sections/section-name-after-comment-line-kept] [fixture:
titles-and-sections/section-name-after-indented-comment-line-kept] [fixture:
titles-and-sections/title-trailing-dropped-section-kept] [fixture:
titles-and-sections/one-space-after-keyword] [fixture:
titles-and-sections/title-white-space-start-blanks-kept] [fixture:
titles-and-sections/title-white-space-end-blanks-kept] [fixture:
titles-and-sections/title-white-space-runs-kept]

A value written on a later line is printed after the keyword on one line. With a
comment line between them the lines stay apart: a title is printed one level
deeper, and a section as written (see
[Multi-line statements](#multi-line-statements)). Rules 1 to 3 give that line
break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: titles-and-sections/value-on-next-line] [fixture:
titles-and-sections/comment-line-inside-title-indented] [fixture:
titles-and-sections/title-comment-lines-indented] [fixture:
titles-and-sections/title-comment-and-empty-lines-indented] [fixture:
titles-and-sections/title-comment-line-percent-text-indented] [fixture:
titles-and-sections/title-comment-line-directive-white-space-kept] [fixture:
titles-and-sections/title-comment-line-white-space-kept]

The value holds `:`, `%`, and `%%` as characters, and ends at a `#`.

[fixture: titles-and-sections/special-characters-in-values] [fixture:
titles-and-sections/value-ends-at-hash]

The whitespace before that `#` is part of the value. For a `title` with text
before the `#`, unless a declared `white-space` reaches the title, it is left
out like the other spaces and tabs at the end of a title, and one space stands
before the `#`; for a `title` of spaces and tabs only (see above) and for a
`section`, it stays. A no-break space before the `#` stays too, with the spaces
beside it, as at the end of a title without a `#` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)):
`title a`, U+00A0, `#b c` is not changed.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: titles-and-sections/title-hash-gap-one-space-section-kept] [fixture:
titles-and-sections/title-white-space-blanks-before-hash-kept] [fixture:
titles-and-sections/title-hash-gap-run-and-tab-one-space-ignored-semicolon]
[test: U+00A0 before the hash of a journey title] [test: a space and U+00A0
before the hash of a journey title] [test: U+00A0 and a space before the hash of
a journey title]

A `title` that no declared `white-space` reaches, and whose text ends with a `;`
that the line rule ignores, is printed as the title of the other diagram types
is (see [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)): the
spaces and tabs before the `;` and after it at the end of the line are left out,
the runs of the text are one space, and what follows the `;` is placed as it is
after the `;` of the other titles: a directive or a comment is one space after
it where the source has spaces or tabs between them, and touches it where it has
none. The `#` of `style:#x` starts the comment of the line, which holds the `;`
and what follows it, so a `%%` after the `;` is part of that comment and starts
none. `title a   b style:#x  ;` is printed `title a b style:#x;`,
`title a   b style:#x  ;  %%{x}%%` is printed `title a b style:#x; %%{x}%%`,
`title a   b style:#x  ;  %% c` is printed `title a b style:#x; %% c`,
`title a   b style:#x  ;%% c` is printed `title a b style:#x;%% c`, and
`title a   b style:#x  ;%%{x}%%%%{y}%%` is printed
`title a b style:#x;%%{x}%%%%{y}%%`. A directive that holds a `;` is placed the
same way: `title a   b style:#x  ;  %%{init: {"a": "b;c"}}%%` is printed
`title a b style:#x; %%{init: {"a": "b;c"}}%%`. A directive between the text and
the `;` is a directive at the end of the text:
`title a   b style:#x  %%{x}%%  ;` is printed `title a b style:#x %%{x}%%;`. A
directive inside the text keeps the runs: `title a   b %%{x}%% c style:#x  ;` is
printed `title a   b %%{x}%% c style:#x;`. The spaces and tabs between the text
of a title and its `#` are one space whether or not a `;` follows:
`title a #b style:#x  ;` and `title a  #b style:#x  ;` are printed
`title a #b style:#x;`. Where only spaces and tabs stand between `title` and the
`#`, they stay, as they do without a `;`: `title   #b style:#x ;` is printed
`title   #b style:#x;`. A `;` that stands next to another `;`, with only
whitespace and directives between them, is the one that the rule ignores, and
the line stays as written (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)):
`title a   b style:#x  ;  ;  ` is not changed. A directive that is not closed is
one of those directives where its argument stops before a U+2028 or U+2029,
which it takes as whitespace, and a `;` follows it:
`title a   b style:#x ; %%{x A`, U+2028, and `;` is not changed either. What
stands after the last `;` does not change that: the line with two spaces, a tab,
` %% c`, or ` %%{y}%%` after the last `;` is not changed, and neither is
`title a   b style:#x ; %%{x A;` with any of them after it, where the last `;`
ends the directive and no U+2028 or U+2029 stands before it.

[fixture: titles-and-sections/title-ignored-semicolon-after-hash-blanks]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-directive]
[fixture:
titles-and-sections/title-directive-before-ignored-semicolon-after-hash]
[fixture:
titles-and-sections/title-directive-in-the-text-ignored-semicolon-after-hash]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-comment]
[fixture:
titles-and-sections/title-ignored-semicolon-after-hash-touching-comment]
[fixture:
titles-and-sections/title-ignored-semicolon-after-hash-then-directive-and-comment]
[fixture:
titles-and-sections/title-ignored-semicolon-after-hash-then-directive-with-semicolon]
[fixture:
titles-and-sections/title-ignored-semicolon-after-hash-touching-two-directives]
[fixture:
titles-and-sections/title-ignored-semicolon-after-hash-then-multi-line-directive-and-blanks]
[fixture: titles-and-sections/title-single-space-before-hash-ignored-semicolon]
[fixture:
titles-and-sections/title-ignored-semicolon-after-hash-next-to-semicolon-blanks-kept]
[fixture:
titles-and-sections/title-hash-gap-run-and-tab-one-space-ignored-semicolon]
[fixture: titles-and-sections/title-unclosed-directive-semicolon-tails-kept]
[fixture: titles-and-sections/title-blank-before-hash-kept] [test: a directive
that is not closed and U+2028 between two semicolons of a journey title] [test:
a directive that is not closed and U+2029 between two semicolons of a journey
title] [test: a directive that is not closed and U+2028 between two semicolons
of a journey title, with two spaces after the last] [test: a directive that is
not closed and U+2028 between two semicolons of a journey title, with a tab
after the last] [test: a directive that is not closed and U+2028 between two
semicolons of a journey title, with a comment after the last] [test: a directive
that is not closed and U+2028 between two semicolons of a journey title, with a
directive after the last] [test: a directive that is not closed and U+2029
between two semicolons of a journey title, with two spaces after the last]
[test: a directive that is not closed and U+2029 between two semicolons of a
journey title, with a tab after the last] [test: a directive that is not closed
and U+2029 between two semicolons of a journey title, with a comment after the
last] [test: a directive that is not closed and U+2029 between two semicolons of
a journey title, with a directive after the last]

Where a declared `white-space` reaches the title, the spaces and tabs before
that `;` and after it stay as written: mermaid.js removes the `;` and reads what
stands on both sides of it as the end of the title, which draws them. With such
a declaration, `accDescr {style:#x;} title x  ;  ` is not changed. After a `#`
that starts a comment in the title, the `;` and the whitespace beside it are in
that comment, so they are printed as without the declaration, and only the
whitespace before the `#` stays: `title a   b style:#x  ;  ` is printed
`title a   b style:#x;`.

[fixture:
titles-and-sections/title-white-space-blanks-around-ignored-semicolon-kept]
[fixture:
titles-and-sections/title-white-space-ignored-semicolon-after-hash-blanks]

A directive between the keyword and the value stays where it is (see
[Directives](#directives)).

[fixture: titles-and-sections/directive-between-keyword-and-value]

Input
([titles-and-sections/special-characters-in-values-input.mmd](../tests/fixtures/journey/titles-and-sections/special-characters-in-values-input.mmd)):

```mmd
journey
title a: b % c %% d
section x % y
```

Output
([titles-and-sections/special-characters-in-values-output.mmd](../tests/fixtures/journey/titles-and-sections/special-characters-in-values-output.mmd)):

```mmd
journey
  title a: b % c %% d
  section x % y
```

Input
([titles-and-sections/value-on-next-line-input.mmd](../tests/fixtures/journey/titles-and-sections/value-on-next-line-input.mmd)):

```mmd
journey
title
T
section
S
```

Output
([titles-and-sections/value-on-next-line-output.mmd](../tests/fixtures/journey/titles-and-sections/value-on-next-line-output.mmd)):

```mmd
journey
  title T
  section S
```

### Keyword case

The keywords `section` and `title` are printed in lower case, as the examples in
the documentation of mermaid.js write them (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).

[fixture: keyword-case/keywords-one-form]

The header `journey` is detected in lower case only.

Input
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/journey/keyword-case/keywords-one-form-input.mmd)):

```mmd
journey
TITLE T
Section S
ACCTITLE: T
AccDescr: d
ACCDESCR { d }
```

Output
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/journey/keyword-case/keywords-one-form-output.mmd)):

```mmd
journey
  title T
  section S
    ACCTITLE: T
    AccDescr: d
    ACCDESCR: d
```

### Accessibility statements

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for
spaces and tabs at the colon of a key (Prettier prints `x = {a : 1}` as
`x = { a: 1 };`); the text has no whitespace at its ends.

[fixture: accessibility-statements/colon-touches-keyword] [fixture:
accessibility-statements/text-whitespace-dropped]

The text holds `:`, `;`, `%`, and `%%` as characters.

[fixture: accessibility-statements/special-characters-in-text]

A text written on a later line, or a colon written on a later line than the
keyword, is printed on one line. Rules 1 to 3 give a line break before the colon
of a key no form, and there
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form);
after the colon, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives the line break the one space.

[fixture: accessibility-statements/text-on-next-line-joined] [fixture:
accessibility-statements/keyword-and-colon-over-lines-joined]

A block on one line follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility-statements/block-text-on-opening-line]

In a block with a text over several lines, indent the body one level inside the
line that holds the `{`: mermaid.js discards indentation after LF from the
description. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
this level: mermaid.js reads these lines without their indentation, so they are
lines inside a block, one level deeper than the line that opens it. A separate
`}` stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: accessibility-statements/block-lines-kept] [fixture:
accessibility-statements/block-comment-and-empty-lines-kept]

A run of spaces and tabs inside the text of an `accDescr` is printed as one
space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: accessibility-statements/block-inner-runs-collapsed] [fixture:
accessibility-statements/accessibility-lines-runs-collapsed]

The runs inside the value of an `accTitle` stay as written, since every version
that counts draws them in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: accessibility-statements/acctitle-runs-kept] [test: journey accTitle
runs beside U+2028, U+2029, and U+00A0]

A directive between the keyword and the colon or the brace, or after them, stays
where it is, and a block on one line with a directive beside its braces is
written with the colon first (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: accessibility-statements/directive-around-colon-and-braces]

Input
([accessibility-statements/text-on-next-line-joined-input.mmd](../tests/fixtures/journey/accessibility-statements/text-on-next-line-joined-input.mmd)):

```mmd
journey
accTitle:
T
accDescr:

d
```

Output
([accessibility-statements/text-on-next-line-joined-output.mmd](../tests/fixtures/journey/accessibility-statements/text-on-next-line-joined-output.mmd)):

```mmd
journey
  accTitle: T
  accDescr: d
```

Input
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/journey/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
journey
accDescr {
   a
  b
}
```

Output
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/journey/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
journey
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

[fixture: empty-description-blocks/empty-whitespace-interiors] [test: journey
Unicode and tab interiors] [fixture:
empty-description-blocks/inner-whitespace-collapsed] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/blank-lines-inside]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line in a description block one level deeper than the line
that opens it, as Prettier prints the lines inside a block. A block on one line
that holds only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: empty-description-blocks/with-directive-or-comment-line-kept]

It stands on a line of its own, also after the header. This follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[sequence](./sequence.md#statements-one-per-line) and
[ER](./er.md#statements-one-per-line) diagrams move a statement written on the
line of their header.

[fixture: empty-description-blocks/after-header]

Input
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/journey/empty-description-blocks/touching-kept-input.mmd)):

```mmd
journey
accDescr{}
accDescr {}
accDescr{ }
```

Output
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/journey/empty-description-blocks/touching-kept-output.mmd)):

```mmd
journey
  accDescr {}
  accDescr {}
  accDescr {}
```

Input
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/journey/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
journey
accDescr {


}
```

Output
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/journey/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
journey
  accDescr {}
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer: after `title`, `section`,
`accTitle:`, and `accDescr:`, and around the `:` of `accTitle` and `accDescr`.
At a line break after `title` or `section`, or before the colon of `accTitle` or
`accDescr`, rules 1 to 3 give no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
A task is never written over several lines.

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/value-on-next-line-joined]

In `accTitle` and `accDescr:` statements, keep the line breaks beside comments
and beside directives that start a line, join a line break after a directive
that ends a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
and align later structural parts and standalone trivia one continuation level
inside the statement, also under a section. Preserve each first gap-line tail
and complete directive interiors. The interior of a directive stays as written
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints the interior of a block comment as written, except where the interior has
several lines and every line after the first, the line of the closing mark
included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says. A line break next to a comment or
a directive stays, and so does the whitespace before it, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
[sequence](./sequence.md#multi-line-statements) keeps the whitespace before the
first line break of each gap, which can make mermaid.js read later lines as part
of the same statement. In some places another rule also keeps the layout as
written, where mermaid.js rejects the form with a line moved. The runs of spaces
and tabs inside the value of an `accTitle` stay as written (see
[Accessibility statements](#accessibility-statements)). Joining comment regions
keep their original layout. In such a region, mermaid.js accepts `accDescr`,
U+2028, `%% c`, a line break, and `{ D }`, but rejects the same text with a
space in place of U+2028 (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A `;` does not keep a statement over several lines from being joined: no `;`
separates statements in a journey, and the first line of such a statement holds
only its keyword, so joining its lines cannot change which `;` the line rule
ignores.

[fixture: multi-line-statements/semicolon-value-joined] [fixture:
multi-line-statements/accessibility-trivia-continuations] [test: journey keeps a
comment region before a description opener] [fixture:
journey/multi-line-statements/directive-star-interior-moved]

A title that starts on a later line and keeps its line breaks is printed with
that line and the comment lines before it one level deeper, as an accessibility
title is. The indentation is whitespace at the start of the title, which the
drawing does not show
([the check, and formatting that changes the Db](./printed-form.md#the-check-and-formatting-that-changes-the-db)).
Where a declared `white-space` reaches the title, the drawing shows it, and the
lines stay as written. A title of spaces and tabs only stays as written too. A
section keeps its lines as written: mermaid.js compares the names of sections,
and the indentation would make another name.

[fixture: multi-line-statements/comment-line-inside-title-indented] [fixture:
multi-line-statements/directive-inside-title-indented] [fixture:
multi-line-statements/title-under-white-space-kept] [fixture:
multi-line-statements/title-of-blanks-after-comment-line-kept] [fixture:
multi-line-statements/title-of-tabs-after-comment-line-kept] [fixture:
multi-line-statements/title-under-section-after-comment-line-indented] [test:
U+00A0 as the title of a journey after a comment line]

Input
([multi-line-statements/value-on-next-line-joined-input.mmd](../tests/fixtures/journey/multi-line-statements/value-on-next-line-joined-input.mmd)):

```mmd
journey
title
T
section
S
accTitle:
T
```

Output
([multi-line-statements/value-on-next-line-joined-output.mmd](../tests/fixtures/journey/multi-line-statements/value-on-next-line-joined-output.mmd)):

```mmd
journey
  title T
  section S
    accTitle: T
```

Input
([multi-line-statements/comment-line-inside-title-indented-input.mmd](../tests/fixtures/journey/multi-line-statements/comment-line-inside-title-indented-input.mmd)):

```mmd
journey
title
%% c
T
accTitle:
%% d
T
```

Output
([multi-line-statements/comment-line-inside-title-indented-output.mmd](../tests/fixtures/journey/multi-line-statements/comment-line-inside-title-indented-output.mmd)):

```mmd
journey
  title
    %% c
    T
  accTitle:
    %% d
    T
```

### Multi-line values

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. Align its body lines one step inside the line that holds the `{`, as
described in [Accessibility statements](#accessibility-statements).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the level of
these lines, since mermaid.js reads them without their indentation. Spaces
before an internal LF in an `accDescr` block remain in the Db, while mermaid.js
discards indentation after LF. The formatter drops those spaces and tabs (see
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block),
which also says where they stay).

[corpus fixture: journey/db-acc-descr-block-spaces-before-line-feed] [fixture:
multi-line-values/description-block-inner-line-trailing-spaces-kept]

[fixture: multi-line-values/description-block-lines-kept]

A line that starts with `#` inside such a block is part of the text.

[fixture: multi-line-values/comment-line-inside-block-kept]

Input
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/journey/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
journey
accDescr {
  a
    b
}
```

Output
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/journey/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
journey
  accDescr {
    a
    b
  }
```

A line of text of a description block (`accDescr { … }`) may end in whitespace.
The spaces, tabs, and form feeds at the end of a line of text are dropped, since
the figure of every version that counts is the same without them (see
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
the `{`, it prints it as it prints spaces and tabs there. At the end of a line
of text other than the last, a no-break space and a U+3000 change the accessible
text, so they stay as written.

[test: accessibility blocks: journey runs before an ignored semicolon that text
follows] [test: accessibility blocks: journey runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: journey runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
journey no-break space before a comment line stays] [test: accessibility blocks:
journey no-break space before a directive line after text stays] [test:
accessibility blocks: journey no-break space in a block printed with the colon
is left out] [test: accessibility blocks: journey no-break space on the line of
the brace before a comment line] [fixture:
multi-line-values/block-run-before-ignored-semicolon] [fixture:
multi-line-values/description-block-inner-line-trailing-spaces-kept] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: journey no-break-space-at-line-ends] [test: accessibility blocks:
journey no-break-space-before-brace-one-space] [test: accessibility blocks:
journey line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: journey line-separator-after-the-opening-brace] [test: accessibility
blocks: journey whitespace-before-line-separators-kept] [test: accessibility
blocks: journey whitespace-at-the-end-of-the-text] [test: accessibility blocks:
journey line joined by a comment line keeps its spaces] [test: accessibility
blocks: journey line joined by a comment line before the brace]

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

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body.

[fixture: multi-line-values/blank-line-run-collapsed] [fixture:
multi-line-values/blank-lines-at-the-start-dropped] [fixture:
multi-line-values/blank-lines-at-the-end-dropped]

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

[test: journey: U+2028 after the opening brace of a description block]

[test: journey: U+2029 after the opening brace of a description block]

[test: journey: a no-break space beside the braces of a description block]

[test: journey: a tab beside the braces of a description block]

The whitespace at the end of the header's line is dropped. Prettier prints no
spaces or tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops the spaces and
tabs after the header.

[fixture: whitespace-between-tokens/trailing-whitespace-after-header]

The values are not formatted: see [Task data](#task-data) and
[Titles and sections](#titles-and-sections).

Input
([whitespace-between-tokens/description-block-braces-input.mmd](../tests/fixtures/journey/whitespace-between-tokens/description-block-braces-input.mmd)):

```mmd
journey
accDescr  {  d  }
accDescr{e}
accDescr {f}
```

Output
([whitespace-between-tokens/description-block-braces-output.mmd](../tests/fixtures/journey/whitespace-between-tokens/description-block-braces-output.mmd)):

```mmd
journey
  accDescr: d
  accDescr: e
  accDescr: f
```

### Comments

A comment starts with `#`, `%%`, or `%`, where a unit starts, and runs to the
end of the line. A comment on a line of its own stands at the level of the
statement after it, and its text and its mark are kept as written: a comment
before a `section` stands at its level, and one before a task at the level of
the task; at the end of the text it stands at the level of the last statement.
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
of the text stays on a line of its own, with the line break added. Prettier ends
the text with one line break, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the single line
break after the final comment. The first column reads better than the written
indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-header] [fixture: comments/last-in-body]

A comment after a statement, or after the header, stays on the line. A comment
that touches what precedes it has one space before it too, except a `#` after a
`title` or a `section`, which mermaid.js reads together with the text before it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. One rule keeps the comment on
its line, as in a Gantt chart. A one-line block followed by a hash comment stays
a block: in the colon form of `accDescr`, mermaid.js reads the `#` and its
comment after the colon as part of the accessible description, which changes the
Db and the description in the SVG of every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/one-line-description-block-then-hash-comment-kept] [fixture:
comments/after-header-percent] [fixture: comments/after-statement] [fixture:
comments/after-statement-glued] [fixture:
comments/after-statement-under-a-section]

After a `section`, the whitespace before the `#` is part of the value, and
stays; after a `title` that no declared `white-space` reaches, it is one space
(see [Titles and sections](#titles-and-sections)).

Inside a title, a section, task data, and an accessibility text, `%%` is a
character of the text, not a comment, and is kept with it.

[fixture: comments/percent-in-values-kept]

Input
([comments/after-statement-input.mmd](../tests/fixtures/journey/comments/after-statement-input.mmd)):

```mmd
journey
A: 5 # c
B: 5: Me  #d
C: 5: Me: x # e
accDescr { d } # f
```

Output
([comments/after-statement-output.mmd](../tests/fixtures/journey/comments/after-statement-output.mmd)):

```mmd
journey
  A: 5 # c
  B: 5: Me #d
  C: 5: Me: x # e
  accDescr { d } # f
```

Input
([comments/after-header-input.mmd](../tests/fixtures/journey/comments/after-header-input.mmd)):

```mmd
journey # c
title T
```

Output
([comments/after-header-output.mmd](../tests/fixtures/journey/comments/after-header-output.mmd)):

```mmd
journey # c
  title T
```

### Directives

A directive on a line of its own stands at the level of the statement after it,
and a directive within a printed line is placed as in a flowchart: the gap is
printed as without the directive, and the directive has a space on each side
where the gap has a space. A directive that ends the description of a task has
one space before it and the colon touching it ([Task data](#task-data)). Within
a line,
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
follows [flowchart directives](./flowchart.md#directives), which use the
ordinary gap once. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts a standalone directive line inside a block one level deeper than the line
that opens it, as Prettier prints the lines inside a block.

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
names: `t: 5: A%%{x}%%` is printed `t: 5: A %%{x}%%`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space, as
Prettier prints a block comment that follows something on its line with one
space before it (`x = 1;/* c */` is printed `x = 1; /* c */`).

[fixture: directives/line-end-touching-spaced]

A closed directive between the header or a statement and the next statement on
one line stands on a line of its own, also where it touches the header or a `}`:
`journey%%{wrap}%% title T` is printed as `journey`, `%%{wrap}%%`, and `title T`
on three lines (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
Another directive in a gap that formatting splits, such as one that is not
closed, moves with the following unit, keeping its right-side contact or
separation and breaking its left contact.

[fixture: journey/directives/split-directive-gap]

[fixture: journey/directives/split-directive-gap-before-empty-description]
[fixture: journey/directives/split-unclosed-directive-gap]

A directive between two units stays in its authored gap, placed as under
[Directives](#directives). Structural continuation columns follow
[Multi-line statements](#multi-line-statements). A directive inside a value is
part of that text.

[fixture: directives/between-units] [fixture: directives/inside-values-kept]
[fixture: directives/over-lines-kept]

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
directives/unclosed-takes-the-next-word] [test: journey: U+2028 after the
free-text argument of a directive that is not closed, before two lines] [test:
journey: U+2029 after the free-text argument of a directive that is not closed,
before two lines]

Input
([directives/levels-around-sections-input.mmd](../tests/fixtures/journey/directives/levels-around-sections-input.mmd)):

```mmd
journey
%%{init: {}}%%
section S
%%{init: {}}%%
A: 5
%%{init: {}}%%
section T
```

Output
([directives/levels-around-sections-output.mmd](../tests/fixtures/journey/directives/levels-around-sections-output.mmd)):

```mmd
journey
  %%{init: {}}%%
  section S
    %%{init: {}}%%
    A: 5
  %%{init: {}}%%
  section T
```

Input
([directives/between-units-input.mmd](../tests/fixtures/journey/directives/between-units-input.mmd)):

```mmd
journey
A %%{init: {}}%%: 5
B:%%{init: {}}%% 5
C: 5%%{init: {}}%%: Me
```

Output
([directives/between-units-output.mmd](../tests/fixtures/journey/directives/between-units-output.mmd)):

```mmd
journey
  A %%{init: {}}%%: 5
  B: %%{init: {}}%% 5
  C: 5%%{init: {}}%%: Me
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

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/journey/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:   {theme:  dark}
---
journey
title T
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/journey/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { theme: dark }
---
journey
  title T
```

Input
([frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd](../tests/fixtures/journey/frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd)):

```mmd
---
title: T
---
%% c
journey
title T
```

Output
([frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd](../tests/fixtures/journey/frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd)):

```mmd
---
title: T
---
%% c
journey
  title T
```

### Line separators

U+2028 and U+2029 are whitespace between the units of a user journey and
characters of a text. Between statements they are a line break like any
whitespace: the statements go to lines of their own. Where the statements of a
line stay on it instead, as on a
[line that holds a `;`](./compatibility.md#lines-that-hold-a-), the gap between
two of them is printed as one space, and stays as written where a space would
change which `;` the line rule ignores or where it holds a directive. A line
that is printed as written keeps its gaps too: `accDescr {style:#x;}` followed
by U+2028 and `section s` stays as it is. A comment line after U+2028 or U+2029
can join its line to the next, and where the character stays, those lines are
kept as written, but an `accTitle` or an `accDescr` statement is formatted up to
its text (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: a comment beside a separator: a journey accessibility title that goes on
over the comment line is formatted up to its text] [test: a comment beside a
separator: a journey accessibility description that goes on over the comment
line is formatted up to its text] [test: journey: U+2028 between statements on
lines of their own] [test: journey: U+2028 between statements of a line that
holds a `;`] [test: journey: U+2028 between statements where a space would
change the ignored `;`] [test: journey: U+2028 between statements after a
directive on a line that holds a `;`] [test: journey: U+2028 between statements
of a line that a comment line joins to the next] [test: journey: U+2028 between
statements of a line printed as written] [test: journey: U+2029 between
statements of a line that holds a `;`]

A gap inside a statement that holds one is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are, and so is a text: a description, a title, a section name, the ignored data,
and an accessibility text keep them. The examples are written as strings, in
which `\u2028` is U+2028 and `\n` is a line break.

[test: U+2028 between the header and a statement] [test: U+2028 between a
description block and a task] [test: U+2028 inside a task description] [test:
U+2028 before the colon of a task] [test: U+2028 before the second colon of a
task] [test: U+2028 between the people of a task] [test: U+2028 in the ignored
data of a task] [test: U+2028 after a title keyword] [test: U+2029 inside a
title] [test: U+2028 at the end of a section] [test: U+2028 after the colon of
accTitle]

At the end of a title, U+2028 and U+2029 are characters of the text and no
spaces or tabs: the spaces after one are left out with the other whitespace at
the end of the title, and the spaces before it stay.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes spaces and
tabs after the separator at the end of the line. A U+2028 at the end of the
`title` of a user journey, after a space, stays as written: replacing it with a
space, or leaving it out, changes the width of the text and its name in the
accessibility tree in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The space before it stays too: leaving it out changes the width of the text and
its name in the accessibility tree in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: U+2028 and spaces at the end of a journey title] [test: user journey: a
U+2028 at the end of the title after a space]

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

[test: journey: a hash comment line, U+2028, a directive, two spaces, a comment,
and a line of whitespace only after it] [test: journey: a hash comment line,
U+2028, a directive, two spaces, and a comment] [test: journey: a percent
comment line, U+2028, a directive, two spaces, and a comment] [test: journey: a
hash comment line, U+2028, a directive touching a comment] [test: journey: a
percent comment line, U+2028, a directive, a tab, and a comment] [test: journey:
a hash comment line, U+2029, a directive, two spaces, and a comment] [test:
journey: a percent comment line, U+2028, a directive, a no-break space, and a
comment] [test: journey: a percent comment line, U+2028, a directive, U+3000,
and a comment] [test: journey: a percent comment line, U+2028, a directive, a
form feed, and a comment] [test: journey: a percent comment line, U+2028, a
directive, a vertical tab, and a comment] [test: journey: a percent comment
line, U+2028, a directive, U+FEFF, and a comment] [test: journey: a percent
comment line, U+2028, a directive, U+2002, and a comment] [test: journey: a
percent comment line, U+2028, a directive, two no-break spaces, and a comment]
[test: journey: a percent comment line, U+2028, a directive, a space and a
no-break space, and a comment] [test: journey: a percent comment line, U+2028, a
directive, U+2000, and a comment] [test: journey: a percent comment line,
U+2028, a directive, U+2001, and a comment] [test: journey: a percent comment
line, U+2028, a directive, U+2003, and a comment] [test: journey: a percent
comment line, U+2028, a directive, U+2004, and a comment] [test: journey: a
percent comment line, U+2028, a directive, U+2005, and a comment] [test:
journey: a percent comment line, U+2028, a directive, U+2006, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2007, and a
comment] [test: journey: a percent comment line, U+2028, a directive, U+2008,
and a comment] [test: journey: a percent comment line, U+2028, a directive,
U+2009, and a comment] [test: journey: a percent comment line, U+2028, a
directive, U+200A, and a comment] [test: journey: a percent comment line,
U+2028, a directive, U+1680, and a comment] [test: journey: a percent comment
line, U+2028, a directive, U+202F, and a comment] [test: journey: a percent
comment line, U+2028, a directive, U+205F, and a comment]

### Whitespace characters

U+00A0 and U+FEFF are whitespace to the lexer between units, and characters of a
text. Where the lexer reads one whitespace character, such as the separator
after a keyword, a space stands for it; around the score and the people of a
task they are dropped like spaces; and before the colon of a task, the
description keeps them. U+00A0 before the first colon of a task stays because
removing it changes the drawing; U+FEFF there also stays as written. A U+FEFF at
the end of the name of a task of a user journey stays as written: replacing it
with a space, or leaving it out, changes the name of the text in the
accessibility tree in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The examples are written as strings, in which `\u00a0` is U+00A0 and `\ufeff` is
U+FEFF.

[corpus fixture: journey/lex-task-text-nbsp] [test: user journey: a U+FEFF at
the end of the name of a task]

[test: U+00A0 after a title keyword] [test: U+00A0 around the score of a task]
[test: U+00A0 around the people of a task] [test: U+00A0 before the second colon
of a task] [test: U+00A0 before the colon of a task] [test: U+00A0 between a
description block and a task] [test: U+FEFF before a task]
