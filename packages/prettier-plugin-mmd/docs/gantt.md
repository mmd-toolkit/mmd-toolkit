# Gantt chart formatting rules

Japanese version: [gantt.ja.md](./gantt.ja.md)

How prettier-plugin-mmd formats a Gantt chart. Each rule below keeps what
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
the tasks, click statements, settings, and every other statement. The `section`
itself stands at the first level. The tree of a Gantt chart is flat, with no
block of statements, so the level of a statement is decided by its place among
the others. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
statements after the header one level deeper than the header, and the tasks,
click statements, settings, and every other statement of a section one level
deeper than its `section` line, as Prettier prints the lines inside a block.

[fixture: indentation/sections-and-tasks-nested] [fixture:
indentation/statements-before-the-first-section] [fixture:
indentation/every-statement-under-a-section] [fixture:
indentation/consecutive-sections] [fixture:
indentation/click-statement-over-lines-under-a-section]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

The indentation written in the input is not kept. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), the structure
determines each level of a line whose leading whitespace, if any, is spaces and
tabs only, as Prettier prints `function f(){\na();\n}` with `a();` one level
inside the function. Whitespace at the start of a line is nothing to mermaid.js,
so the printer chooses the indentation from the structure alone, and one rule
per level prints the same text whatever the input was indented with. A line
whose leading whitespace holds a form feed, a vertical tab, a no-break space,
U+3000, U+2003, U+FEFF, U+2028, or U+2029 is printed with the same indentation,
and the character is not kept.

[fixture: indentation/written-indentation-dropped] [test: gantt indentation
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
([indentation/sections-and-tasks-nested-input.mmd](../tests/fixtures/gantt/indentation/sections-and-tasks-nested-input.mmd)):

```mmd
gantt
title T
section One
a : a1, 2024-01-01, 2d
click a1 href "u"
section Two
    b : 2d
```

Output
([indentation/sections-and-tasks-nested-output.mmd](../tests/fixtures/gantt/indentation/sections-and-tasks-nested-output.mmd)):

```mmd
gantt
  title T
  section One
    a : a1, 2024-01-01, 2d
    click a1 href "u"
  section Two
    b : 2d
```

Input
([indentation/tab-width-4-input.mmd](../tests/fixtures/gantt/indentation/tab-width-4-input.mmd)):

```mmd
gantt
title T
section S
a : 1d
```

Output
([indentation/tab-width-4-output.mmd](../tests/fixtures/gantt/indentation/tab-width-4-output.mmd)):

```mmd
gantt
    title T
    section S
        a : 1d
```

### Statements one per line

Each statement stands on a line of its own. Nothing separates statements in a
Gantt chart (diagrams/gantt.md, Diagram and statements), and the header,
`inclusiveEndDates`, a `weekday` or `weekend` statement with its day, an
`accDescr` block, and a click statement are followed on their line by the next
statement: the statement after any of them goes to a line of its own.
[Flowchart](./flowchart.md#statements-one-per-line),
[sequence](./sequence.md#statements-one-per-line), and
[state](./state.md#statements-one-per-line) diagrams print one statement on a
line too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: statements-one-per-line/header-then-statement] [fixture:
statements-one-per-line/header-then-task] [fixture:
statements-one-per-line/keyword-statements] [fixture:
statements-one-per-line/weekday-then-task] [fixture:
statements-one-per-line/weekday-then-weekend] [fixture:
statements-one-per-line/inclusive-then-title] [fixture:
statements-one-per-line/description-block-then-task] [fixture:
statements-one-per-line/click-then-task] [fixture:
statements-one-per-line/description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/inclusive-then-blank-list-with-directive]
[fixture: statements-one-per-line/header-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekday-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekend-then-blank-list-with-directive]
[fixture: statements-one-per-line/click-then-blank-list-with-directive]
[fixture:
statements-one-per-line/empty-description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/directive-then-blank-list-with-directive]

The statements `title`, `section`, `accTitle`, and `accDescr:` take the rest of
their line, so nothing follows them on it. The value of `todayMarker` ends at a
`;`, and the other settings, the data of a task, and a list end at a `#` or a
`;` (diagrams/gantt.md, The statement context), and what follows is the next
statement: `a : 1d#b : 2d` is the tasks `a ` and `#b `. That statement goes to a
line of its own, with its `#`, which is the first character of its description.
The following task takes a line of its own under
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own; its `#` remains part of its description.

[fixture: statements-one-per-line/setting-then-task-at-hash] [fixture:
statements-one-per-line/task-data-then-task-at-hash] [fixture:
statements-one-per-line/list-then-task-at-hash] [fixture:
statements-one-per-line/today-marker-takes-hash] [fixture:
statements-one-per-line/today-marker-then-task-at-semicolon-line-kept]

A list of whitespace only ends at a `#` too. The two whitespace characters that
mermaid.js needs stay after the keyword (see [Lists](#lists)), with the
directives before and between them, and the next statement goes to a line of its
own. A closed directive after those two characters goes on a line of its own
before that statement (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)),
and another goes to the line of that statement. Other whitespace before the `#`,
such as a no-break space or a U+2028, is part of the list and does not keep the
next statement on the line. Where a directive before or between the two
characters holds a line break, the line is printed as written from the
`includes` or `excludes` statement on.

[fixture: statements-one-per-line/blank-list-then-task-at-hash] [fixture:
statements-one-per-line/blank-excludes-list-with-spaces-then-task-at-hash]
[fixture: statements-one-per-line/header-then-blank-list-then-task-at-hash]
[fixture: statements-one-per-line/blank-list-then-directive-and-task-at-hash]
[fixture:
statements-one-per-line/blank-list-then-directive-space-and-task-at-hash]
[fixture:
statements-one-per-line/blank-list-with-directive-between-the-whitespace-then-task-at-hash]
[fixture:
statements-one-per-line/blank-excludes-list-with-directive-before-the-whitespace-then-task-at-hash]
[test: U+00A0 as the first whitespace of a blank list before a task at a hash]
[test: U+00A0 after the two whitespace characters of a blank list before a task
at a hash] [test: U+3000 after the two whitespace characters of a blank list
before a task at a hash] [test: U+2028 as the second whitespace of a blank list
before a task at a hash] [test: U+00A0 after a directive after a blank list
before a task at a hash] [test: a directive after U+00A0 after a blank list
before a task at a hash]

A line that is kept as written, as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
says, keeps the statements that stand on it on that line.

[test: a gantt statement after a list on a joined line]

A statement that touches the one before it goes to a line of its own as well,
since mermaid.js reads both the same: the task `-x ` after the header in
`gantt-x : 1d`, a statement after the `{` of `inclusiveEndDates{ : 1d`, after
the `}` of an empty description block, and after the `"` of a link or the `)` of
a call. Once mermaid.js has read two statements,
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
each its own line, as [flowchart](./flowchart.md#statements-one-per-line) prints
each statement on a line of its own.

[fixture: statements-one-per-line/header-glued-task] [fixture:
statements-one-per-line/inclusive-glued-brace-task] [fixture:
statements-one-per-line/empty-description-block-glued-task] [fixture:
statements-one-per-line/click-glued-task] [fixture:
statements-one-per-line/call-glued-task]

An empty description block is a statement that changes nothing, wherever a
statement starts, and stands on a line of its own too. As a statement, an empty
description block takes this placement under
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own.

[fixture: statements-one-per-line/empty-description-block-then-task] [fixture:
statements-one-per-line/empty-description-blocks-adjacent] [fixture:
statements-one-per-line/description-block-between-statements] [fixture:
statements-one-per-line/description-block-after-click]

A closed directive between two statements on one line stands on a line of its
own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture: statements-one-per-line/directive-after-statement]

A line that holds a `;` keeps its statements together, with the whitespace
between them formatted as anywhere else, and the `;` stays as written, except
where it is split at a description block (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). The spaces and
tabs between two statements of the line become one space, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives as between
values that follow one another: Prettier prints `margin: 1px    2px;` as
`margin: 1px 2px;` in CSS. So `accDescr { style:#x; } a : 1d;` is printed as it
is, and `accDescr { style:#x; }  a : 1d;`, with two spaces, is printed with one.
For a `;` inside a closed directive, see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-).

[fixture: statements-one-per-line/semicolon-line-kept] [fixture:
statements-one-per-line/ignored-semicolon-line-kept] [fixture:
statements-one-per-line/ignored-semicolon-click-line-kept]

The statement after a `;` that ends the data of a task, a setting, or a list is
on a line that holds a `;`, so it stays on the line too.

[fixture: statements-one-per-line/setting-then-task-at-semicolon-line-kept]

Input
([statements-one-per-line/keyword-statements-input.mmd](../tests/fixtures/gantt/statements-one-per-line/keyword-statements-input.mmd)):

```mmd
gantt
weekday monday inclusiveEndDates
weekend friday   inclusiveEndDates
```

Output
([statements-one-per-line/keyword-statements-output.mmd](../tests/fixtures/gantt/statements-one-per-line/keyword-statements-output.mmd)):

```mmd
gantt
  weekday monday
  inclusiveEndDates
  weekend friday
  inclusiveEndDates
```

Input
([statements-one-per-line/click-then-task-input.mmd](../tests/fixtures/gantt/statements-one-per-line/click-then-task-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 href "u" b : 1d
```

Output
([statements-one-per-line/click-then-task-output.mmd](../tests/fixtures/gantt/statements-one-per-line/click-then-task-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 href "u"
  b : 1d
```

Input
([statements-one-per-line/header-glued-task-input.mmd](../tests/fixtures/gantt/statements-one-per-line/header-glued-task-input.mmd)):

```mmd
gantt-x : 1d
```

Output
([statements-one-per-line/header-glued-task-output.mmd](../tests/fixtures/gantt/statements-one-per-line/header-glued-task-output.mmd)):

```mmd
gantt
  -x : 1d
```

Input
([statements-one-per-line/ignored-semicolon-line-kept-input.mmd](../tests/fixtures/gantt/statements-one-per-line/ignored-semicolon-line-kept-input.mmd)):

```mmd
gantt
accDescr { style:#x; } a : 1d;
inclusiveEndDates weekday monday
```

Output
([statements-one-per-line/ignored-semicolon-line-kept-output.mmd](../tests/fixtures/gantt/statements-one-per-line/ignored-semicolon-line-kept-output.mmd)):

```mmd
gantt
  accDescr { style:#x; } a : 1d;
  inclusiveEndDates
  weekday monday
```

### Blank lines

Runs of empty lines become one empty line, and empty lines at the start and the
end of the body are dropped, as in the other diagram types. Prettier prints at
most one blank line between statements and none at the start or end of a block;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the Gantt body
the same blank-line form. Empty lines before the header are dropped too:
Prettier prints no blank line at the start of a text, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the Gantt text
the same start.

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]
[fixture: blank-lines/before-the-header-dropped]

An empty line between statements is kept, as one. Prettier keeps one blank line
between statements, as it prints `a();\n\n\nb();` with one blank line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that gap here.

[fixture: blank-lines/between-statements-kept-as-one]

The empty lines around comment lines are handled in the same way. Prettier
collapses consecutive blank lines to one beside comments too;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives blank lines
around Gantt comment lines the same limit.

[fixture: blank-lines/around-comment-lines] [fixture:
lists/blank-next-line-after-empty-lines-and-comment] [fixture:
lists/blank-next-line-after-separated-comments]

Empty lines around a `section` are kept, as one, and have no whitespace in them.
Prettier keeps at most one blank line between structural items and leaves it
empty, as it prints `root:\n a: 1\n\n\n b: 2` in YAML with one empty line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same gaps
around a section.

[fixture: blank-lines/around-sections]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/gantt/blank-lines/collapsed-input.mmd)):

```mmd
gantt
title T



section S


a : 1d
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/gantt/blank-lines/collapsed-output.mmd)):

```mmd
gantt
  title T

  section S

    a : 1d
```

Input
([blank-lines/body-edges-dropped-input.mmd](../tests/fixtures/gantt/blank-lines/body-edges-dropped-input.mmd)):

```mmd
gantt



title T


```

Output
([blank-lines/body-edges-dropped-output.mmd](../tests/fixtures/gantt/blank-lines/body-edges-dropped-output.mmd)):

```mmd
gantt
  title T
```

### Task data

A task is printed as its description, the colon, and its items. The text of the
description is printed as written, with the whitespace before its colon
formatted as described below. Mermaid.js draws the same chart whatever that
whitespace is (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)),
so the printer sets it, as the next paragraphs say.

[fixture: task-data/description-padding-tightened]

A description that starts with `#` or `;` is a task text like any other.

[fixture: task-data/hash-and-semicolon-descriptions]

A name that touches its colon is printed with one space before it: `Short:a1` is
printed `Short : a1`. The colon of a task can also be read as a mark that stands
between the name and the data, so the whitespace before it is the one that the
examples in the documentation of mermaid.js write at least twice as often as any
other: of the task lines with a space after the colon, 22 have whitespace before
it, and none touches the name (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
The space is set whether or not the printer lines up the colons of the section
(see below). In a section whose colons it lines up, the name gets the space of
its column, and in any other section one space, also in a section that is left
as it is because its lines would be longer than `printWidth` or a name holds a
tab: one space moves no other colon and depends on no width. A name that ends
with a whitespace character other than a space and a tab, such as U+00A0,
touches its colon too, and the space comes after that character. A task that
follows a statement on its line, which the printer moves to a line of its own,
gets the space, or the column of its section, like any other
(`axisFormat %m #a: 1d` is printed on two lines, the second `#a : 1d`).

[fixture: task-data/colon-touching-name-spaced] [fixture:
task-data/colon-touching-name-aligned-with-padded] [fixture:
task-data/colon-touching-name-too-wide-kept] [fixture:
task-data/colon-touching-name-tab-in-name] [fixture:
task-data/colon-touching-name-style-rule-line] [fixture:
task-data/colon-touching-task-after-hash-ended-statement] [fixture:
task-data/colon-touching-task-after-statement-with-directive-moved] [test:
U+2028 before the colon of a task] [test: U+00A0 before the colon of a task]

Where a name of a section has padding before its colon (more than one space, or
a tab), the printer puts the colons of the section one space after its longest
name, whether the colons were in one column or not, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)). The
column is the narrowest that leaves one space after every name, and whitespace
beyond it carries nothing, so it does not stay; the author can add a longer name
and let the printer pad the others. The width of a name is the width Prettier
gives a text, with which it pads the cells of a table of Markdown, so a
full-width character counts 2, and the whitespace that is set is spaces, which
replace a tab.

[fixture: task-data/colon-column-new-longest-name] [fixture:
task-data/description-padding-tightened] [fixture:
task-data/colon-column-wide-characters] [fixture:
task-data/colon-column-use-tabs]

The sections with padding whose colons are all in one and the same column go on
sharing a column: it is one space after the longest of their longest names, so
that only the excess whitespace goes. Each section on its own would move the
column of the colons at every section, where the author kept it in one place:
the example of the documentation of mermaid.js lines up the colons of three
sections after `Completed task in the critical line`, and on their own the
colons of the two later sections would stand three columns to the left of those
of the first, so the chart would read worse after formatting than before it. The
column is counted from the start of the names, since the printer indents the
tasks of every section alike, and that is the column the colons stand in once
the chart is printed. A section whose colons are not all in one column is on its
own, with the column of its longest name. A section whose names are all followed
by one space, with its colons in the column of a group, counts for the longest
name of the group and is not changed. The tasks before the first `section` stand
one level less deep, so they are a section of their own that shares nothing.

[fixture: task-data/colon-column-sections-share-one-column] [fixture:
task-data/colon-column-one-task-sections] [fixture:
task-data/colon-column-uniform-section-shares] [fixture:
task-data/colon-column-sections-in-one-column-and-others] [fixture:
task-data/colon-column-sections-not-sharing] [fixture:
task-data/colon-column-sections-in-different-columns] [fixture:
task-data/colon-column-before-first-section] [fixture:
task-data/colon-column-sections-and-preamble] [corpus fixture:
gantt/docs-syntax-gantt-b854a6f4]

A section with a task whose line a comment line after U+2028 or U+2029 joins to
the next line, which the printer prints as written, is on its own where the
colon of that task is not in the column of the group: the printer moves the
colons of the other tasks and leaves that one, so the colons of the section are
in more than one column, and a second formatting would find it on its own. A
task that stays as written for another reason, such as a colon that touches a
directive, is left out of the tasks of its section, as above, and does not take
the section out of the group.

[test: Gantt: a task that a comment after U+2028 joins to the next line, and a
section with padding after it] [test: Gantt: a task that a comment only after
U+2028 joins to the next line, and a section with padding after it] [test:
Gantt: a section with padding, and a section whose task a comment after U+2028
joins to the next line] [test: Gantt: a task that a comment after U+2028 joins
to the next line, and two sections with padding after it] [test: Gantt: a task
that a comment after U+2029 joins to the next line, and a section with padding
after it] [test: Gantt: a task that a comment after U+2028 joins to the next
line, with its colon at the column of the group] [test: Gantt: a task that stays
as written for another reason does not take its section out of the group] [test:
Gantt: a task that a comment after U+2028 joins to a directive that is not
closed, and a section with padding after it] [test: Gantt: a task that a comment
after U+2028 joins to a second comment line, and a section with padding after
it] [test: Gantt: a task that a comment after U+2028 joins to a line of
whitespace, and a section with padding after it] [test: Gantt: a task that a
comment after U+2028 joins to an empty line, and a section with padding after
it] [test: Gantt: a task that a comment after U+2028 joins to the end of the
text, in the last section] [test: Gantt: a task that a comment after U+2028
joins to the next line, under a title with an ignored semicolon] [test: Gantt: a
task that a comment that ends in a semicolon after U+2028 joins to the next
line, and a section with padding after it]

The colons stay where they are in these cases. A section in which no name has
more than one space before its colon is left: no colon moves, and a name that
touches its colon gets its one space as above. A section is left where the
aligned lines would be longer than `printWidth` and longer than they are, since
`printWidth` is the line length that Prettier formats to, and the padding alone
would carry the lines past it. A chart whose frontmatter or directives declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
is left, with its names that touch their colons, since the CSS of the chart may
draw the whitespace at the end of a name, and the figure then depends on it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The word in a comment declares nothing, and the colons of such a chart are lined
up.

[fixture: task-data/colon-touching-name-escaped-white-space-kept]

A section where a name holds a tab is left too, since a tab reaches the next tab
stop of the editor, and no width that Prettier counts lines the colons up. The
tabs that start a line of a directive whose lines move are not such tabs, since
the printer replaces them (see [Directives](./flowchart.md#directives)).

[fixture: directives/directive-star-interior-tab-in-name-aligned]

[fixture: task-data/colon-column-tab-in-name-kept] [fixture:
task-data/colon-column-single-space-kept] [fixture:
task-data/colon-column-too-wide-kept] [fixture:
task-data/colon-column-white-space-kept] [fixture:
task-data/colon-touching-name-white-space-kept] [fixture:
task-data/colon-column-white-space-comment-aligned]

A directive in a name can hold line breaks. The colon of such a task stands in
the column of the others on the last line of the name: the width of the name is
that of this line as it is printed, after the lines of the directive are moved
or kept (see [Directives](./flowchart.md#directives)), less the indentation that
the first line of a task has. In a section whose colons are not moved, a name of
this kind that touches its colon gets one space, as any other.

[fixture: directives/directive-star-interior-in-name-before-text-aligned]
[fixture: directives/directive-star-interior-two-in-name-aligned] [fixture:
task-data/colon-column-task-directive-over-lines-aligned] [fixture:
task-data/colon-column-task-directive-over-lines-touching-aligned] [fixture:
task-data/colon-column-task-directive-over-lines-padded-aligned] [fixture:
task-data/colon-touching-task-directive-over-lines-spaced]

A task with a directive before it on the same line, with no statement between,
and a task whose name ends with a directive are tasks of their section like any
other: the directive stays in its place, and its width is part of that of the
name, since the colons are lined up in the text, as above. So
`%%{init: {}}%% A task:a2,after a1,2d` is printed
`%%{init: {}}%% A task : a2, after a1, 2d`. A colon that touches a directive
stays touching it, as the whitespace beside a directive stays as written
(`b%%{init: {}}%%:1d` is printed `b%%{init: {}}%%: 1d`): such a task is not one
of the tasks that the others are aligned with. Neither is a task with a
directive before it that holds a line break, whose colon then stays as written.

A task is left as written whole, its data too, where the printer prints its line
as written (see [Statements one per line](#statements-one-per-line) and the data
of whitespace only below), and where a statement stands before it on a line that
stays together, since that line stays as it is. A statement before it on any
other line is printed on a line of its own, with the directives around it, so
the task then starts its line. Where the task does not start its line, its name
does not start the line, so its colon would not line up with the others, and the
whitespace before its colon could lie where the line rule of mermaid.js reads
it: the rule reads the whitespace after a `:` that follows `style` or
`classDef`, a name holds no `:`, and so a `:` before the colon of the task can
only come from a statement before it (see
[Statements one per line](#statements-one-per-line)).

[fixture: task-data/colon-column-line-as-written-kept] [fixture:
task-data/colon-column-task-after-statement-kept] [fixture:
task-data/colon-column-name-ending-with-directive] [fixture:
task-data/colon-column-directive-before-counted] [fixture:
task-data/colon-touching-name-line-as-written-kept] [fixture:
task-data/colon-touching-task-after-statement-kept] [fixture:
task-data/colon-touching-task-after-directive] [fixture:
task-data/colon-touching-name-ending-with-directive-kept]

A task named by a word that starts a statement once whitespace follows it keeps
the whitespace before its colon too, and the others are not aligned with it:
`title:T` is a task, and `title :T` is a title. Adding whitespace before that
colon changes the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
so no whitespace is set before it, and its data is printed as any other
(`title:T` becomes `title: T`). The words are `dateFormat`, `axisFormat`,
`tickInterval`, `includes`, `excludes`, `todayMarker`, `title`,
`accDescription`, `section`, `click`, and `call`, in any case, and with the
directives in the name taken out, as mermaid.js reads it
(`ti%%{init: {}}%%tle:T` is the task `title`; see
[Keywords and what follows them](../../spec/docs/diagrams/gantt.md#the-statement-context)).

[fixture: task-data/colon-column-keyword-and-directive] [fixture:
task-data/colon-touching-keyword-name-kept] [fixture:
task-data/colon-touching-keyword-name-with-directive-kept]

Nothing else on the line keeps a task from being aligned: a `;` in the name or
elsewhere on the line, `%%` text in the name or after the data, a directive
inside the name or after the data, and a line that the line rule reads leave the
task aligned, as the padding of a task that starts its line lies before the
first `:` of the line, and the rule reads only the whitespace after it. The
width of a name is the width as printed, so a directive inside the name counts,
as the colons are lined up in the text. The width of the line from the colon of
the task on is the width as printed too: the space that is added after a `:` or
a `,` counts, a comment or a directive after the data counts with the whitespace
that is printed before it, a next statement counts where it is printed on the
same line, and of a directive that holds a line break only what stands on that
line counts. Whitespace that is not printed, such as spaces at the end of the
line, does not count. The plugin counts the lines of the diagram alone: in a
Markdown code block in a list or a block quote, Prettier passes it the
`printWidth` as it is, without the width of what stands before the lines, so
there the lines can be wider than `printWidth` on the screen, while `mmdfmt`
passes the width less what it writes before the lines (see
[Code blocks in detail](../../mmdfmt/README.md#code-blocks-in-detail)).

[test: Gantt in a list item: the width is that of the diagram alone] [fixture:
task-data/colon-column-name-with-semicolon] [fixture:
task-data/colon-column-style-rule-line] [fixture:
task-data/colon-column-directive-inside-name] [fixture:
task-data/colon-column-comment-mark-after-data] [fixture:
task-data/colon-column-percent-text-in-name] [fixture:
task-data/colon-column-statement-after-task-moves] [fixture:
task-data/colon-column-width-of-following-statement-ignored] [fixture:
task-data/colon-column-too-wide-once-printed-kept] [fixture:
task-data/colon-column-narrower-once-printed-aligned] [fixture:
task-data/colon-column-directive-touching-data-counted-kept] [fixture:
task-data/colon-column-space-before-directive-not-counted-aligned] [fixture:
task-data/colon-column-statement-on-the-line-counted-kept] [fixture:
task-data/colon-column-directive-over-lines-after-data-aligned] [fixture:
task-data/colon-column-name-over-lines-at-print-width-aligned] [fixture:
task-data/colon-column-name-continued-by-star-line-kept] [test: U+2028 that ends
a task line of a column as wide as the print width]

What follows the colon stands after one space, and a `,` touches the item before
it and is followed by one space where an item follows: whitespace around the
colon and the commas is not in the Db, and is not kept. The colon follows the
name of the task, so it takes the space that Prettier prints after a colon that
follows a name or a key.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the commas too,
for spaces and tabs: no whitespace before a comma and one space after it, as
Prettier prints `f(a ,b)` as `f(a, b);`. The whitespace after the colon and
beside the commas stays within the stretch that the line rule of mermaid.js
reads, from the first `:` after `style` or `classDef` to the last `#` before the
last `;` of the line, touching units staying touching and a run of whitespace
becoming one space, since a space put there can change which `;` the rule
ignores: `classDef it:a1,2024-01-01,2d;#y:3d;z:2d` is the tasks `classDef it`
and `#y`, and with a space after the first colon it is three tasks. mermaid.js
takes the directives out before it applies the rule, so a `style` that a
directive splits (`sty%%{init: {}}%%le a:x#y;b:1d`) is `style` too. A directive
between the colon and the first item has a space on each side:
`a:%%{init: {}}%%1d` is printed `a : %%{init: {}}%% 1d`.

[fixture: task-data/colon-space-line-rule-kept] [fixture:
task-data/colon-line-rule-keyword-split-by-directive] [fixture:
task-data/colon-directive-before-first-item] [fixture:
task-data/colon-touches-first-item] [fixture: task-data/comma-spacing] [fixture:
task-data/tab-around-items]

The whitespace at the end of the data is dropped. Prettier removes the spaces
and tabs at the end of a line;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
removal at the end of task data.

[fixture: task-data/trailing-whitespace-dropped]

The tags and the items are printed as written, except for the runs inside a
dependency. The whitespace inside an item is part of it, and so is the case of a
tag: `my  id` is the id as it stands, and `Done` is no tag. In the `after` of a
start and the `until` of an end, mermaid.js reads the keyword and the ids
between spaces, so a run of spaces there, or one with tabs after the keyword,
names the same tasks, and it is printed as one space, as two words of a text
stand ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)):
`after   a1   b1` is `after a1 b1`. A run between two ids that holds a tab
stays, since a tab is no separator of ids. So does the run after a keyword that
no id follows (ASCII letters, ASCII digits, `_`, and `-`): `after   !` is a
dependency on no task, and `after !` is read as a date.

[fixture: task-data/inner-whitespace-kept] [fixture: task-data/tags] [fixture:
task-data/after-until-forms] [fixture: task-data/dependency-runs] [fixture:
task-data/dependency-runs-directive] [fixture:
task-data/dependency-ids-tab-kept] [fixture:
task-data/dependency-without-id-kept] [fixture: keyword-case/tags-case-kept]

An empty item is kept, since removing the comma of an empty item changes the
SVG: the commas stay, an empty item prints nothing, and one space stands between
the colon or the commas around it, as Prettier prints the array `[a,,b]` of
JavaScript as `[a, , b]`
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)): `a :,1d` is
printed `a : , 1d`, `a : a1,,1d` is printed `a : a1, , 1d`, and `a : 1d,` keeps
its comma.

[fixture: task-data/empty-items]

Data of whitespace only is one empty item, and mermaid.js needs a character
after the colon: `a : ` is a task, and `a :` is rejected. So one whitespace
character stays after the colon, the first one as written, and the rest is
dropped. Mermaid.js rejects a task with no character after its colon, so
whitespace-only data retains one character;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes the surplus
spaces and tabs at the end of the line. A closed directive that follows the
spaces and tabs touches the first of them, which stays, as `a : %%{init: {}}%%`,
since the chart does not show how many there are
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). Where another
character follows on the line, the line is printed as written, since the
whitespace is read together with it. A task that ends a line which stays
together because of a `;` keeps that character too. A closed directive that
touches the colon, with only spaces, tabs, and directives after it on the line,
is printed as one after a space: `a:%%{x}%%` with a space at its end is printed
`a : %%{x}%%`, which every version that counts draws as `a: %%{x}%%`.

[fixture: task-data/whitespace-only-data] [fixture:
task-data/whitespace-only-data-then-directive] [fixture:
task-data/whitespace-only-data-then-unclosed-directive-kept] [fixture:
task-data/whitespace-only-data-run-then-directive] [fixture:
task-data/whitespace-only-data-directive-then-semicolon-kept] [fixture:
task-data/whitespace-only-data-on-kept-line] [fixture:
task-data/whitespace-only-data-after-a-directive]

A directive between the parts of a task stays where it is (see
[Directives](#directives)).

Input
([task-data/description-padding-tightened-input.mmd](../tests/fixtures/gantt/task-data/description-padding-tightened-input.mmd)):

```mmd
gantt
Completed task            :done,    des1, 2014-01-06,2014-01-08
Active task               :active,  des2, 2014-01-09, 3d
Future task               :         des3, after des2, 5d
```

Output
([task-data/description-padding-tightened-output.mmd](../tests/fixtures/gantt/task-data/description-padding-tightened-output.mmd)):

```mmd
gantt
  Completed task : done, des1, 2014-01-06, 2014-01-08
  Active task    : active, des2, 2014-01-09, 3d
  Future task    : des3, after des2, 5d
```

Input
([task-data/colon-column-sections-in-one-column-and-others-input.mmd](../tests/fixtures/gantt/task-data/colon-column-sections-in-one-column-and-others-input.mmd)):

```mmd
gantt
  section A
    Task A                    :a1, 2014-01-01, 3d
    Task B long               :a2, after a1, 2d
  section B
    Other                     :a3, after a2, 1d
  section C
    Single   :a4, after a3, 1d
    Quite a long name :a5, after a4, 1d
  section D
    Alone :a6, after a5, 1d
    Brief :a7, after a6, 1d
```

Output
([task-data/colon-column-sections-in-one-column-and-others-output.mmd](../tests/fixtures/gantt/task-data/colon-column-sections-in-one-column-and-others-output.mmd)):

```mmd
gantt
  section A
    Task A      : a1, 2014-01-01, 3d
    Task B long : a2, after a1, 2d
  section B
    Other       : a3, after a2, 1d
  section C
    Single            : a4, after a3, 1d
    Quite a long name : a5, after a4, 1d
  section D
    Alone : a6, after a5, 1d
    Brief : a7, after a6, 1d
```

Input
([task-data/colon-touching-name-spaced-input.mmd](../tests/fixtures/gantt/task-data/colon-touching-name-spaced-input.mmd)):

```mmd
gantt
Before:a0, 2014-01-01, 3d
Before long name:a9, after a0, 1d
  section A
    Short:a1, 2014-01-01, 3d
    A longer name:a2, after a1, 2d
  section B
    Compact:b1, 2014-01-01, 3d
    Single space :b2, after b1, 2d
    Without id:3d
    First item empty:, 2014-02-01, 3d
    日本語:b5, 2014-02-01, 3d
```

Output
([task-data/colon-touching-name-spaced-output.mmd](../tests/fixtures/gantt/task-data/colon-touching-name-spaced-output.mmd)):

```mmd
gantt
  Before : a0, 2014-01-01, 3d
  Before long name : a9, after a0, 1d
  section A
    Short : a1, 2014-01-01, 3d
    A longer name : a2, after a1, 2d
  section B
    Compact : b1, 2014-01-01, 3d
    Single space : b2, after b1, 2d
    Without id : 3d
    First item empty : , 2014-02-01, 3d
    日本語 : b5, 2014-02-01, 3d
```

Input
([task-data/colon-touches-first-item-input.mmd](../tests/fixtures/gantt/task-data/colon-touches-first-item-input.mmd)):

```mmd
gantt
A task :a1, 2014-01-01, 30d
B task : a2, 2014-01-01, 30d
C task :    a3 , 2014-01-01
```

Output
([task-data/colon-touches-first-item-output.mmd](../tests/fixtures/gantt/task-data/colon-touches-first-item-output.mmd)):

```mmd
gantt
  A task : a1, 2014-01-01, 30d
  B task : a2, 2014-01-01, 30d
  C task : a3, 2014-01-01
```

Input
([task-data/tags-input.mmd](../tests/fixtures/gantt/task-data/tags-input.mmd)):

```mmd
gantt
a : done, 1d
b : active,crit, 2d
c : Done, 1d
d : milestone , m1, 2024-01-01, 0d
```

Output
([task-data/tags-output.mmd](../tests/fixtures/gantt/task-data/tags-output.mmd)):

```mmd
gantt
  a : done, 1d
  b : active, crit, 2d
  c : Done, 1d
  d : milestone, m1, 2024-01-01, 0d
```

### Settings

`dateFormat` and `axisFormat` are printed with one space after the keyword and
the value after it, without the spaces and tabs at the start or at the end of
the value: mermaid.js keeps them in the Db, but draws the same figure without
them (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
`dateFormat   YYYY-MM-DD  ` is printed `dateFormat YYYY-MM-DD`. Where a declared
`white-space` reaches the labels of the axis, the spaces and tabs of an
`axisFormat` are drawn in each label, which moves, so they stay (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, the one space after a keyword before what it takes and none at the end of
a line, as Prettier prints `return  x;` and three spaces as `return x;`.

[fixture: settings/format-padding-dropped] [fixture:
settings/axis-format-white-space-padding-kept]

A run of spaces and tabs inside a date format stays as written. mermaid.js reads
the dates of the tasks with the date format, its runs included
([`getStartDate`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttDb.js#L305-L359)):
`dateFormat DD  MM  YYYY`, with two spaces in each run, reads a task that starts
on `13  01  2024`, and mermaid.js rejects that diagram with one space in each
run. A `%%` on that line is a character of the value, not a comment (see
[Comments](#comments)), so the run before it, as before the `}}%%` that a U+2028
or a U+2029 leaves of a directive, is inside the date format and stays too.

[fixture: settings/date-format-runs-kept] [fixture:
settings/date-format-tab-kept] [fixture:
settings/date-format-runs-around-directive-kept] [test: U+2028 inside a Gantt
date format with a run on each side] [test: U+2029 inside a Gantt date format
with a run on each side] [fixture:
settings/date-format-runs-around-multiline-directive-kept] [fixture:
settings/date-format-runs-around-semicolon-directive-kept] [fixture:
settings/date-format-runs-around-ignored-semicolon-directive-kept] [test: U+2028
in a directive inside a Gantt date format with a run on each side] [test: U+2029
in a directive inside a Gantt date format with a run on each side] [fixture:
settings/date-format-run-before-percent-kept] [fixture:
settings/format-runs-kept-before-directives] [test: the date format of a Gantt
chart with a directive that holds a line break or a semicolon]

A date format of spaces and tabs only stays as written: every version that
counts rejects `dateFormat` with nothing after it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: settings/format-blank-kept]

A date format of `D` stays as written, since the axis of days is drawn only
where `D` has no whitespace around it, and so does `tickInterval`, which is read
as a whole, so that whitespace before or after it turns its ticks into the
default ones.

[fixture: settings/format-padding-kept-where-drawn-differently] [fixture:
gantt/settings/date-format-directive-after-value-kept] [fixture:
gantt/settings/date-format-directive-before-value-kept]

The value `off` of `todayMarker` is printed as written, the whitespace at its
ends included: `todayMarker off` followed by two spaces is another marker, which
draws the line of today. Another value of `todayMarker` is the style of the
line, which mermaid.js applies the same with or without the spaces and tabs at
its ends, so they are left out, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space after
the keyword and nothing at the end of a line. A value of spaces and tabs only
stays as written: without them, `todayMarker` takes the next line as its value,
and before an empty line and at the end of the text every version that counts
rejects it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: settings/trailing-whitespace-by-setting] [fixture:
settings/today-marker-other-value-blanks-dropped] [fixture:
settings/today-marker-blank-value-kept] [fixture:
settings/today-marker-unclosed-directive] [fixture:
settings/today-marker-value-on-next-line] [fixture:
settings/today-marker-before-comment-line] [fixture:
settings/today-marker-at-end-of-text] [fixture:
settings/today-marker-before-an-empty-line] [fixture:
settings/today-marker-tab-before-value] [fixture:
settings/today-marker-declared-white-space] [test: U+00A0 after the off of a
today marker] [fixture: settings/today-marker-blank-value-directive-kept]
[fixture: settings/today-marker-blank-value-at-end-kept]

The value of `todayMarker` holds `#`, and every value holds `%%`, as characters
of the text; the value of `todayMarker` ends at a `;`, and the value of
`dateFormat`, `axisFormat`, and `tickInterval` ends at a `#` or a `;` (see
[Statements one per line](#statements-one-per-line)).

[fixture: settings/hash-semicolon-percent-in-values]

The one whitespace character that separates the keyword from its value is one
space, whatever it was written, a tab or a line feed. The whitespace in an axis
format before a directive that a U+2028 or a U+2029 cuts is one space too, and
the whitespace at the end of its line is left out (see
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)).

[fixture: settings/one-space-after-keyword] [fixture:
settings/value-on-next-line]

A directive between the keyword and the value stays where it is (see
[Directives](#directives)).

[fixture: settings/directive-between-keyword-and-value]

Input
([settings/value-on-next-line-input.mmd](../tests/fixtures/gantt/settings/value-on-next-line-input.mmd)):

```mmd
gantt
dateFormat
YYYY-MM-DD
axisFormat
 %m
```

Output
([settings/value-on-next-line-output.mmd](../tests/fixtures/gantt/settings/value-on-next-line-output.mmd)):

```mmd
gantt
  dateFormat YYYY-MM-DD
  axisFormat %m
```

Input
([settings/hash-semicolon-percent-in-values-input.mmd](../tests/fixtures/gantt/settings/hash-semicolon-percent-in-values-input.mmd)):

```mmd
gantt
todayMarker stroke-width:5px,#fff
dateFormat X %% c
```

Output
([settings/hash-semicolon-percent-in-values-output.mmd](../tests/fixtures/gantt/settings/hash-semicolon-percent-in-values-output.mmd)):

```mmd
gantt
  todayMarker stroke-width:5px,#fff
  dateFormat X %% c
```

### Titles and sections

A `title` is printed as the settings are: one space after the keyword, and the
value without the spaces and tabs at its start or at its end, which the Db keeps
and which are drawn without (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)),
unless the frontmatter or directives of the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
for the title, which draws them and the runs inside the title: the whitespace at
its ends and the runs stay as written there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A directive before the text of the title gets no space there either where it
touches the text (`title %%{init: {}}%%T` is not changed), since the space would
add a blank that is drawn. `title   Plan  ` is printed `title Plan`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, the one space after a keyword before what it takes and none at the end of
a line, as Prettier prints `return  x;` and three spaces as `return x;`. Where
no such declaration stands, a run of spaces and tabs inside the title is printed
as one space, so `title Plan  of   work` is printed `title Plan of work` (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same));
where one stands, `title    Plan  of   ` is not changed. Where such a
declaration stands, the spaces and tabs before a `;` that the line rule ignores
at the end of the title, and after it, stay too: `title Plan style:#x`, three
spaces, and `;` is printed `title Plan style:#x` followed by the three spaces,
and so is `title Plan style:#x;` followed by three spaces. Where a directive
follows the `;`, the spaces and tabs on both sides of the `;` stay too:
`title Plan style:#x  ;  %%{x}%%` is printed `title Plan style:#x    %%{x}%%`,
since every version that counts draws the title differently without them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where none stands, they are not printed (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). The name of a
`section` is printed as written, the whitespace at its start and at its end
included: every version that counts draws two sections whose names differ by it
apart, and as one section once it is left out (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`section  A` after `section A` stays so. A name that stands below `section`,
after a comment line, is printed with that line and the comment line one level
inside: the indentation is whitespace at the start of the name, which the
drawing does not show, and the tasks share their sections as before. The
sections that hold a task and have the same name apart from the spaces and tabs
at its start are indented together or not at all: their lines stay as written
unless each of them can be indented and two of them that had one name still have
one, and two that had different names still differ. mermaid.js groups the tasks
by the names, so anything else would join two sections or part one, which draws
another chart. The indentation stands before a directive that starts a name, and
the whitespace after that directive stays part of the name. The lines stay too
where a declared `white-space` reaches the name, or where mermaid.js may read
settings that are not read here, as from a frontmatter that cannot be loaded,
since the drawing may then show the indentation. A title of spaces and tabs only
stays as written. Every version that counts rejects `title` with nothing after
it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: titles-and-sections/title-white-space-directive-touching-text-kept]
[fixture: titles-and-sections/title-padding-dropped] [fixture:
titles-and-sections/title-blank-kept] [fixture:
titles-and-sections/section-padding-kept] [fixture:
titles-and-sections/section-name-after-comment-line-indented] [fixture:
titles-and-sections/section-name-after-indented-comment-line-indented] [fixture:
titles-and-sections/section-name-of-a-section-without-tasks-after-comment-line-indented]
[fixture:
titles-and-sections/section-names-written-alike-after-comment-lines-indented]
[fixture:
titles-and-sections/section-name-that-another-section-has-after-comment-line-kept]
[fixture:
titles-and-sections/section-names-written-apart-after-comment-lines-kept]
[fixture: titles-and-sections/section-name-after-comment-line-white-space-kept]
[fixture:
titles-and-sections/section-names-alike-but-read-apart-once-indented-kept]
[fixture:
titles-and-sections/section-name-after-comment-line-under-unread-settings-kept]
[fixture:
titles-and-sections/section-name-after-comment-line-under-a-list-of-theme-css-in-a-directive-kept]
[test: a Gantt section name on a later line beside one of the same name whose
lines a comment line joins] [fixture:
titles-and-sections/title-trailing-dropped-section-kept] [fixture:
titles-and-sections/one-space-after-keyword] [fixture:
titles-and-sections/value-on-next-line] [fixture:
titles-and-sections/title-white-space-start-blanks-kept] [fixture:
titles-and-sections/title-white-space-end-space-kept] [fixture:
titles-and-sections/title-white-space-end-spaces-kept] [fixture:
titles-and-sections/title-white-space-end-tab-kept] [fixture:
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

The value holds `:`, `#`, `;`, and `%%` as characters.

[fixture: titles-and-sections/special-characters-in-values]

A directive between the keyword and the value stays where it is (see
[Directives](#directives)).

[fixture: titles-and-sections/directive-between-keyword-and-value]

A value written on a later line is printed after the keyword on one line. Rules
1 to 3 give that line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

With a comment line between a keyword and its value, the statement keeps its
line breaks and is printed as written, with only the comment line moved to the
column of the value (see [Multi-line statements](#multi-line-statements)),
except a title that
[Structural continuations around comments and directives](./compatibility.md#structural-continuations-around-comments-and-directives)
indents: its comment lines and its text stand one level deeper than `title`. So
do those of a `dateFormat`, an `axisFormat`, or a section name that
[Multi-line statements](#multi-line-statements) indents. A title keeps its lines
where mermaid.js may read settings that are not read here.

[fixture: titles-and-sections/comment-line-inside-indented] [fixture:
titles-and-sections/title-comment-line-white-space-kept] [fixture:
multi-line-statements/title-after-comment-line-white-space-kept] [fixture:
multi-line-statements/title-after-comment-line-under-unread-settings-kept]
[fixture:
multi-line-statements/title-after-comment-line-under-a-list-of-theme-css-kept]
[fixture: multi-line-statements/indented-title-after-comment-line-stable]
[fixture:
multi-line-statements/title-starting-with-hash-after-comment-line-indented]
[fixture: multi-line-statements/title-of-blanks-after-comment-line-kept]

Input
([titles-and-sections/special-characters-in-values-input.mmd](../tests/fixtures/gantt/titles-and-sections/special-characters-in-values-input.mmd)):

```mmd
gantt
title a: b # c ; d %% e
section #x:y;z
```

Output
([titles-and-sections/special-characters-in-values-output.mmd](../tests/fixtures/gantt/titles-and-sections/special-characters-in-values-output.mmd)):

```mmd
gantt
  title a: b # c ; d %% e
  section #x:y;z
```

Input
([titles-and-sections/value-on-next-line-input.mmd](../tests/fixtures/gantt/titles-and-sections/value-on-next-line-input.mmd)):

```mmd
gantt
title
T
section
S
```

Output
([titles-and-sections/value-on-next-line-output.mmd](../tests/fixtures/gantt/titles-and-sections/value-on-next-line-output.mmd)):

```mmd
gantt
  title T
  section S
```

### Lists

The items of an `includes` or `excludes` statement stand after the keyword and
one space, however much whitespace was written there. What this section says of
the whitespace in and before a list does not hold for a list with a U+FEFF
between the start of its first item and the end of its last item or `,`: such a
list keeps its whitespace and its commas as written, as said below, and its
words are printed in the case that this section gives. Prettier prints
`return    x` as `return x;`, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between the keyword and its list.

[fixture: lists/space-after-keyword] [fixture: lists/on-next-line]

The items are separated by one space, whether the list separates them with a
`,`, with whitespace, or with both: mermaid.js splits the list at both alike and
draws the same, so the list takes one form. The space is the spelling of the two
lists of two or more items in the examples of the documentation of mermaid.js,
on its page of the Gantt syntax and on its page of examples, which both separate
the items with spaces; no list there has a `,`
([rule 3](./printed-form.md#3-a-spelling)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
several spaces and tabs between two items, as Prettier prints
`margin: 1px    2px;` as `margin: 1px 2px;`.

A list on a line that holds a `;`, which keeps its statements together (see
[Statements one per line](#statements-one-per-line)), and a list on a line that
is printed as written keep each `,` that separates two items. On a line that is
printed as written no space takes the place of a `,`, so `a,b` would become the
one item `ab`; and the
[line rule](../../spec/docs/common.md#style-and-classdef-lines) matches only
where no whitespace stands between a `:` and a later `#`, so a space could
change which `;` it ignores. So `excludes classDef:a,b#t: 2024-01-05, 1d;` is
printed as it is. A list with a `,` right after a directive that is not closed
keeps them too, since the directive would take the item after the `,`: in
`excludes a,b %%{x` and `c,d` on the next line, the directive ends with the `c`.
That `,` stays also where it separates no two items, as in `excludes %%{x c,b`.
Where the line is formatted, a `,` that is kept touches the item before it and
is followed by one space, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, as Prettier
prints `f(a,b)` as `f(a, b);`; between a `:` and a later `#` on a line of the
line rule, the whitespace after it stays as written, for the reason above. A
line that holds no `;` and is not printed as written is neither, also where the
printer splits it: `click style href "u" excludes a,b` is printed as
`click style href "u"` and `excludes a b`.

[fixture: lists/separators-as-written] [fixture: lists/dates-and-days] [fixture:
lists/mixed-separators-one-space] [fixture:
lists/mixed-separators-beside-empty-items] [fixture:
lists/mixed-separators-beside-a-directive] [fixture:
lists/mixed-separators-touching-on-a-style-line-kept] [fixture:
lists/mixed-separators-on-a-line-printed-as-written-kept] [test: gantt: a list
on a line printed as written for a no-break space after a colon] [fixture:
lists/mixed-separators-on-a-line-with-a-semicolon-kept] [fixture:
lists/mixed-separators-on-a-line-without-a-semicolon] [fixture:
lists/mixed-separators-after-an-unclosed-directive-kept] [fixture:
lists/first-separator-after-an-unclosed-directive-kept] [fixture:
lists/last-separator-after-an-unclosed-directive-kept]

The items `weekends` and the names of the seven days are printed in lower case.
mermaid.js lowers the list before it reads it, and the examples of its
documentation write `weekends`, `monday`, and `friday` only so
([rule 3](./printed-form.md#3-a-spelling)); the other days, which are one set of
words with these two, take the same form (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
Every other item keeps its case, since the examples give it no spelling.

[fixture: lists/items-case-one-form] [fixture: lists/items-other-days-one-form]

A directive between the keyword and the first item, or between two items, stays
where it is and is placed as under [Directives](#directives).

[fixture: lists/directive-after-keyword] [fixture:
lists/directive-between-items] [fixture: lists/directive-in-list-runs]

The `,` of an empty item is left out, since it separates nothing (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)):
`includes ,a,` is `includes a`, and `excludes a,,b` is `excludes a b`. A list of
commas alone keeps one, since the statement needs a list. A `,` that ends a
directive that is not closed stays, since without it the directive takes the
item after it: `excludes a,%%{x y,b` is `excludes a,%%{x y, b`. A directive
beside such a `,` stays where it is. A U+2028 or U+2029 beside it is left out
with it, so that the gap is printed once in its final form: one space, or
nothing at the end of the line.

[test: U+2028 between two commas of a list, the second left out] [test: U+2029
between two commas of a list, the second left out] [test: U+2028 before a comma
that is left out at the end of a list] [test: U+2028 between the commas of a
list of commas only] [test: U+2028 before a directive between two commas of a
list]

[fixture: lists/empty-items-left-out] [fixture:
lists/empty-items-beside-directives] [fixture:
lists/empty-items-beside-unclosed-directives] [fixture:
lists/empty-first-item-before-an-unclosed-directive]

The whitespace at the end of a list is dropped unless it is the whole list text.
Prettier removes the spaces and tabs at the end of a line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
removal at the end of an `includes` or `excludes` list.

[fixture: lists/trailing-whitespace-dropped]

A list of whitespace only has no items. mermaid.js needs one whitespace
character after the keyword and at least one more character for the list text.
When the list is on the same line as the keyword, two whitespace characters stay
as written, also where directives stand before or between them, as in
`includes %%{init: {}}%% ` with a space at its end. The same holds where a
directive follows the whitespace. `includes`, two spaces, and `%%{init: {}}%%`
stay, since mermaid.js takes the directive out before it reads the list, and
every version of mermaid.js that counts rejects the form with one space (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and its text, as Prettier prints `return  x`
as `return x;`; the rejected one-space form is why these two spaces stay.

[fixture: lists/whitespace-only] [fixture: lists/whitespace-only-then-directive]

Where no statement that starts with `#` follows a list of whitespace only on its
line, the line is kept as written from the `includes` or `excludes` statement on
if a directive or whitespace other than spaces and tabs stands after the two
whitespace characters, or if one of the two is a U+2028 or a U+2029. The
statements before the `includes` or `excludes` statement go to lines of their
own, as anywhere else (see [Statements one per line](#statements-one-per-line)),
unless a `;` keeps the line, a task on the line does (see
[Task data](#task-data)), or mermaid.js reads the line with the next one, as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
says.

[fixture:
statements-one-per-line/description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/inclusive-then-blank-list-with-directive]
[fixture: statements-one-per-line/header-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekday-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekend-then-blank-list-with-directive]
[fixture: statements-one-per-line/click-then-blank-list-with-directive]
[fixture:
statements-one-per-line/empty-description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/directive-then-blank-list-with-directive]
[fixture:
statements-one-per-line/comment-and-empty-line-around-blank-list-with-directive]
[fixture: statements-one-per-line/description-block-then-blank-list-at-end]
[fixture: statements-one-per-line/semicolon-line-before-blank-list-kept] [test:
U+2028 before a blank Gantt list with a directive] [fixture:
statements-one-per-line/blank-list-then-blank-task-with-directive-kept] [test: a
gantt statement before a blank list on a joined line stays] [test: U+00A0 at the
end of a blank list at the end of its line stays] [test: U+2028 and a space at
the end of a blank list at the end of its line stay]

When mermaid.js reads a line break as the separator after `includes` or
`excludes`, a list of whitespace only keeps that line break and the first
whitespace character of the list.

[fixture: lists/blank-next-line-includes] [fixture:
lists/blank-next-line-excludes] [fixture: lists/blank-next-line-at-end]
[fixture: lists/blank-next-line-then-empty-lines] [fixture:
lists/blank-next-line-after-empty-description] [fixture:
lists/blank-next-line-before-hash] [fixture:
lists/blank-next-line-before-semicolon] [test: a tab as the list on the next
line] [test: U+00A0 as the list on the next line] [test: U+2028 as the list on
the next line] [test: U+2029 as the list on the next line]

Directives on the keyword line or the list line stay in place, as does a `;`
that the line rule ignores after the keyword. mermaid.js removes them before
reading the separator and the list text.

[fixture: lists/blank-next-line-after-directive] [fixture:
lists/blank-next-line-between-directives] [fixture:
lists/blank-next-line-before-directive] [fixture:
lists/blank-next-line-after-ignored-semicolon]

Between the line break and the first character of the list,
[comment lines](#comments) and [lines of directives](#directives) stand at the
level of the following statement. Runs of [empty lines](#blank-lines) become one
empty line. mermaid.js removes each comment line together with the empty lines
and lines of directives immediately before it.

[fixture: lists/blank-next-line-after-comment] [fixture:
lists/blank-next-line-after-directive-line] [fixture:
lists/blank-next-line-after-directive-and-comment] [fixture:
lists/blank-next-line-after-empty-lines-and-comment] [fixture:
lists/blank-next-line-after-separated-comments] [fixture:
lists/blank-next-line-before-section] [fixture:
lists/blank-next-line-comment-at-end]

mermaid.js removes a comment line after U+2028 or U+2029
[together with its line break](./compatibility.md#a-comment-line-after-u2028-or-u2029).
When such a U+2028 or U+2029 separates the keyword from a list of whitespace
only that ends the text, the separator and the first whitespace character of the
list stay, with or without a final line break.

[test: a blank Gantt list at EOF after U+2029 and a comment] [test: a blank
Gantt list of a tab and a space at EOF after U+2028 and a comment] [test: a
blank Gantt list before the final LF after U+2028 and a comment] [test: a blank
Gantt list after a comment on a line of its own] [test: a blank Gantt list after
a directive line between comments]

Where a statement follows, the lines from the keyword to the list are kept as
written.

[test: a blank Gantt list between a comment and the next statement]

When U+2028 or U+2029 is itself the first character of the list, the formatter
drops the whitespace after the comment at the end of the text.

[test: a blank Gantt list starting with U+2029 before the comment]

mermaid.js lowers the case of the whole list text before it splits it. A capital
sigma becomes the final `ς` when the characters before it that the conversion
does not ignore end in a letter and no letter follows it, and U+FEFF is ignored:
`ΑΒ`, U+FEFF, and `Σ` end in `ς`, while with a space, or any other whitespace,
the `Σ` stands alone and becomes `σ`. So a list with a U+FEFF between its items
keeps its whitespace and commas as written, and the whitespace before it,
without the whitespace at the end of the list; its words are printed in lower
case where this section gives that. The same holds wherever a U+FEFF stands
between the start of the first item and the end of the last item or `,`, as
before a `,` that ends the list and inside a directive before that end:
`includes`, U+00A0, `a`, U+FEFF, and `b` keep the U+00A0, and `includes   a`,
U+FEFF, and `b` keep the three spaces. In any other list, other whitespace
between items is formatted as a space.

[test: U+FEFF between the items of a list] [test: U+00A0 between the items of a
list] [test: U+00A0 before a list with U+FEFF between its items] [test: spaces
before a list with U+FEFF between its items] [test: a comma list with U+FEFF
between its items] [test: U+FEFF before a comma that ends a list] [test: U+FEFF
in a directive inside a list] [test: U+FEFF at the end of a list's line] [test:
U+FEFF before the first item of a list] [test: U+FEFF before a directive that
follows a list] [test: U+FEFF in a directive that follows a list] [test: U+FEFF
in a directive before the first item of a list]

Input
([lists/separators-as-written-input.mmd](../tests/fixtures/gantt/lists/separators-as-written-input.mmd)):

```mmd
gantt
excludes weekends,2024-01-01
excludes weekends ,  2024-01-01
includes 2024-01-01   2024-01-02
excludes a , b   c,d
```

Output
([lists/separators-as-written-output.mmd](../tests/fixtures/gantt/lists/separators-as-written-output.mmd)):

```mmd
gantt
  excludes weekends 2024-01-01
  excludes weekends 2024-01-01
  includes 2024-01-01 2024-01-02
  excludes a b c d
```

Input
([lists/dates-and-days-input.mmd](../tests/fixtures/gantt/lists/dates-and-days-input.mmd)):

```mmd
gantt
excludes   weekends,   2024-01-01,   saturday
includes sunday   2024-02-02
```

Output
([lists/dates-and-days-output.mmd](../tests/fixtures/gantt/lists/dates-and-days-output.mmd)):

```mmd
gantt
  excludes weekends 2024-01-01 saturday
  includes sunday 2024-02-02
```

### Weekday and weekend

A `weekday` or `weekend` statement stands as the keyword, one space, and the
day, however much whitespace and how many line breaks were written between them.
Rules 1 to 3 give a line break there no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
The day is printed in lower case: the examples in the documentation of
mermaid.js write `monday` and `friday` so, and every other day takes the same
form (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).

[fixture: weekday-and-weekend/one-space] [fixture:
weekday-and-weekend/day-case-one-form] [fixture:
weekday-and-weekend/other-days-one-form] [fixture:
weekday-and-weekend/day-on-next-line]

The whitespace at the end of the line is dropped, after `inclusiveEndDates` too.
Prettier removes the spaces and tabs at the end of a line;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
removal after `weekday`, `weekend`, and `inclusiveEndDates`.

[fixture: weekday-and-weekend/trailing-whitespace-dropped]

A directive between the keyword and the day stays where it is.

[fixture: weekday-and-weekend/directive-between-keyword-and-day]

Input
([weekday-and-weekend/day-case-one-form-input.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-case-one-form-input.mmd)):

```mmd
gantt
weekday MONDAY
weekend Friday
WEEKDAY Tuesday
```

Output
([weekday-and-weekend/day-case-one-form-output.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-case-one-form-output.mmd)):

```mmd
gantt
  weekday monday
  weekend friday
  weekday tuesday
```

Input
([weekday-and-weekend/day-on-next-line-input.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-on-next-line-input.mmd)):

```mmd
gantt
weekday
monday
weekend

friday
```

Output
([weekday-and-weekend/day-on-next-line-output.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-on-next-line-output.mmd)):

```mmd
gantt
  weekday monday
  weekend friday
```

### Keyword case

The keywords `axisFormat`, `dateFormat`, `excludes`, `section`, `tickInterval`,
`title`, `todayMarker`, `weekday`, `weekend`, `click`, `call`, `href`,
`accTitle`, and `accDescr` are printed in the case that the examples in the
documentation of mermaid.js use (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
`includes` and `inclusiveEndDates`, which no example writes, are printed as the
grammar spells them (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
mermaid.js reads them in any case and the Db is the same.

[fixture: keyword-case/keywords-one-form] [fixture:
keyword-case/click-keywords-one-form]

The header `gantt` is detected in lower case only, and the tags of a task are
read in exactly the case of `active`, `done`, `crit`, `milestone`, and `vert`,
so `Done` is no tag; it stays as written because changing it to `done` changes
the drawing (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)).

[fixture: keyword-case/tags-case-kept]

Input
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/gantt/keyword-case/keywords-one-form-input.mmd)):

```mmd
gantt
DATEFORMAT YYYY
AxisFormat %m
TICKINTERVAL 1week
TodayMarker off
TITLE T
Section S
EXCLUDES weekends
Includes monday
INCLUSIVEENDDATES
WEEKDAY Monday
WEEKEND FRIDAY
ACCTITLE: T
AccDescr: d
ACCDESCR { d }
```

Output
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/gantt/keyword-case/keywords-one-form-output.mmd)):

```mmd
gantt
  dateFormat YYYY
  axisFormat %m
  tickInterval 1week
  todayMarker off
  title T
  section S
    excludes weekends
    includes monday
    inclusiveEndDates
    weekday monday
    weekend friday
    accTitle: T
    accDescr: d
    accDescr: d
```

### Click statements

A click statement is printed on one line with one space between `click`, its
ids, and its parts, where it was written with more whitespace, a tab, or a line
break. [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for
spaces and tabs, the gaps beside the keywords: one space between `click` and its
ids, as between a keyword and what it takes (Prettier prints `return  x` as
`return x;`), and one space on each side of `href` or `call`, as beside a
keyword between two things (Prettier prints `a  in   b` as `a in b`).

[fixture: click-statements/one-space-between-parts] [fixture:
click-statements/parts-over-lines-joined]

A `,` between ids touches the ids on both sides, since every version that counts
rejects a space after the comma, and an empty id stays (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Empty items in the id text of a click call stay because removing them changes
the drawing; an empty id can name a task whose id is empty.

[corpus fixture: gantt/db-click-call-ids-empty-id] [corpus fixture:
gantt/db-click-empty-id]

[fixture: click-statements/ids-touch-commas]

The parts stay in the order in which they are written.

[fixture: click-statements/part-order-kept]

The whitespace at the end of the statement is dropped. Prettier removes the
spaces and tabs at the end of a line;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
removal at the end of a click statement.

[fixture: click-statements/trailing-whitespace-dropped]

The statement does not depend on the tasks that its ids name.

[fixture: click-statements/ids-unknown-and-duplicate]

The name of a call is printed as written, with the whitespace and the line
breaks in it (see [Whitespace between tokens](#whitespace-between-tokens)):
`f ()` has the name `f` and a space. A click calls the function of that name, so
`click t1 call fn  ()` calls the function named `fn` and two spaces, where
`click t1 call fn()` calls `fn`, and `click t1 call alpha  beta()` calls the
function named `alpha`, two spaces, and `beta`, where
`click t1 call alpha beta()` calls the function named `alpha beta` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A directive inside the name does not change that: mermaid.js takes the directive
out and keeps the whitespace on both sides of it, so
`click t1 call a  %%{x}%%  b()` calls the function named `a`, four spaces, and
`b`, where `click t1 call a %%{x}%% b()` calls the function named `a`, two
spaces, and `b`, and `click t1 call a  %%{x}%%()` calls the function named `a`
and two spaces, where `click t1 call a %%{x}%%()` calls the function named `a`
and one space (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where a line break stands between the name and the `(`, as after a comment line,
the lines from the name to the `(` stay as written: whitespace at the start of a
line there is part of the name, which indenting the line would change. The
arguments have no whitespace at their ends or before a `,`, and one space after
it: `f( 1,2 )` is printed `f(1, 2)`, since mermaid.js splits the arguments at
the `,` outside quotes and trims each part, and calls the function with the same
arguments (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).
Prettier prints a comma with no whitespace before it and one space after it;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
spacing for spaces and tabs beside commas between call arguments. The whitespace
inside quotes stays. An empty part keeps the space after the `,` before it,
except at the end of the arguments: `f(x,,y)` is printed `f(x, , y)`, and
`f(x, )` is printed `f(x,)`, where the last argument stays, empty. The function
gets the whitespace inside quotes as part of its argument:
`click A call f(" a , b ", c)` gives `f` an argument with a space at each end
and a space before the `,`, where `click A call f("a, b", c)` gives it an
argument without them, and `click A call f("Alpha  Beta")` gives it the argument
`Alpha`, two spaces, and `Beta`, where `click A call f("Alpha Beta")` gives it
one space between them. A run of whitespace inside an argument without quotes
stays for the same reason: `click A call f(a  b)` gives `f` the argument `a`,
two spaces, and `b`, where `click A call f(a b)` gives it one space between them
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: click-statements/call-name-comment-line-kept] [fixture:
click-statements/call-name-kept-arguments-spaced] [fixture:
click-statements/call-name-middle-run-kept] [fixture:
click-statements/call-name-and-argument-tabs-kept] [fixture:
click-statements/call-name-runs-around-directive-kept] [fixture:
click-statements/call-name-run-before-directive-and-parenthesis-kept] [fixture:
click-statements/call-arguments-spaced] [fixture:
click-statements/call-argument-runs-kept] [fixture:
click-statements/call-name-and-argument-tabs-kept]

A gap between the arguments that the line rule of mermaid.js may read keeps
whether it holds whitespace: `click t1 call f(style:x,#b;c)` stays as written,
since a space after the `,` would change the last `;` that the rule ignores (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).

[fixture: click-statements/call-arguments-line-rule-kept]

The string of a link is printed as written.

[fixture: click-statements/href-string-kept]

A string written over lines is printed as written, and so is an argument that
holds a line break (see [Multi-line values](#multi-line-values)). A line break
at the start or the end of an argument is joined with the whitespace there:
`call f(1,`, a line break, and `2)` is printed `call f(1, 2)`. A line break
inside a link string stays because mermaid.js records it in the URL in the Db;
joining the lines changes the link.

[corpus fixture: gantt/gram-click-href-line-feed-inside]

[fixture: click-statements/string-over-lines-kept]

A comment line, or a directive that starts a line, between the parts keeps its
line breaks, and a line break after a directive that ends a line is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
with ordinary structural continuations aligned under
[Multi-line statements](#multi-line-statements).

[fixture: click-statements/comment-line-between-parts-kept] [fixture:
click-statements/directive-between-parts]

Input
([click-statements/ids-touch-commas-input.mmd](../tests/fixtures/gantt/click-statements/ids-touch-commas-input.mmd)):

```mmd
gantt
a : id1, 1d
b : id2, 1d
click id1,id2 href "u"
click id1,,id2 href "u"
click id1, href "u"
click , href "u"
click   ,id1,   href "u"
```

Output
([click-statements/ids-touch-commas-output.mmd](../tests/fixtures/gantt/click-statements/ids-touch-commas-output.mmd)):

```mmd
gantt
  a : id1, 1d
  b : id2, 1d
  click id1,id2 href "u"
  click id1,,id2 href "u"
  click id1, href "u"
  click , href "u"
  click ,id1, href "u"
```

Input
([click-statements/part-order-kept-input.mmd](../tests/fixtures/gantt/click-statements/part-order-kept-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 href "u" call f()
click id1 call f() href "u"
```

Output
([click-statements/part-order-kept-output.mmd](../tests/fixtures/gantt/click-statements/part-order-kept-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 href "u" call f()
  click id1 call f() href "u"
```

Input
([click-statements/call-name-kept-arguments-spaced-input.mmd](../tests/fixtures/gantt/click-statements/call-name-kept-arguments-spaced-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 call f ()
click id1 call f( 1, 2 )
click id1 call f(1,2)
click id1 call f(  )
click id1 call   f()
```

Output
([click-statements/call-name-kept-arguments-spaced-output.mmd](../tests/fixtures/gantt/click-statements/call-name-kept-arguments-spaced-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 call f ()
  click id1 call f(1, 2)
  click id1 call f(1, 2)
  click id1 call f()
  click id1 call f()
```

### Accessibility statements

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it; the text has no whitespace at its ends. Prettier prints `x = {a   :   1}` as
`x = { a: 1 };`, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts, for spaces and tabs, no space before these key colons and one after them;
its line-end form removes terminal spaces and tabs.

[fixture: accessibility-statements/colon-touches-keyword] [fixture:
accessibility-statements/text-whitespace-dropped]

The text holds `:`, `#`, `;`, and `%%` as characters.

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
A single `%` after its `}` stays after the block: `accDescr {d}%c` is printed
`accDescr { d } %c`, since the form with the colon, `accDescr: d%c`, holds the
`%c` in the description, and every version of mermaid.js that counts puts
another description text in the SVG (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: accessibility-statements/block-text-on-opening-line] [fixture:
accessibility-statements/block-then-percent-kept]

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

[fixture: accessibility-statements/title-runs-kept] [test: gantt accTitle runs
beside U+2028, U+2029, and U+00A0]

A directive between the keyword and the colon or the brace, or after them, stays
where it is, and a block on one line with a directive beside its braces is
written with the colon first (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: accessibility-statements/directive-around-colon-and-braces]

Input
([accessibility-statements/text-on-next-line-joined-input.mmd](../tests/fixtures/gantt/accessibility-statements/text-on-next-line-joined-input.mmd)):

```mmd
gantt
accTitle:
T
accDescr:

d
```

Output
([accessibility-statements/text-on-next-line-joined-output.mmd](../tests/fixtures/gantt/accessibility-statements/text-on-next-line-joined-output.mmd)):

```mmd
gantt
  accTitle: T
  accDescr: d
```

Input
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/gantt/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
gantt
accDescr {
   a
  b
}
```

Output
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/gantt/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
gantt
  accDescr {
    a
    b
  }
```

### Empty description blocks

An empty block, which changes nothing, is a statement of its own. The
whitespace-only interior of a description block, including tabs, line breaks and
Unicode whitespace, prints `{}`: there is no text for interior whitespace to
surround. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that
for an interior of spaces and tabs, as Prettier prints `x = { }` as `x = {}`. An
already empty interior stays empty. The ordinary keyword/opener gap uses one
space: `accDescr{  }` becomes `accDescr {}`. Prettier prints one space before
the `{` that opens a block (`class A{}` is printed `class A {}`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space for
spaces and tabs.

[fixture: gantt/empty-description-blocks/touching-comment-body] [fixture:
empty-description-blocks/empty-whitespace-interiors] [test: gantt Unicode and
tab interiors] [fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/blank-lines-inside]

A block with a directive or a comment line keeps its contents, with its empty
lines as
[Description block indentation](./compatibility.md#description-block-indentation)
states, with body indentation under
[Accessibility statements](#accessibility-statements).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these comment
lines one level inside the block, as lines inside a block whose indentation the
Db does not hold. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts a standalone directive line in a description block one level deeper than
the line that opens it, as Prettier prints the lines inside a block. A separate
closer stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level, as Prettier prints the closing line at the level of the line that opens a
block. A block on one line that holds only directives has no space inside its
braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: empty-description-blocks/with-directive-or-comment-line-kept]

It stands on a line of its own, also after the header. An empty description
block takes that placement, including after the header, under
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own.

[fixture: empty-description-blocks/after-header]

Input
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/gantt/empty-description-blocks/touching-kept-input.mmd)):

```mmd
gantt
accDescr{}
accDescr {}
accDescr{ }
```

Output
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/gantt/empty-description-blocks/touching-kept-output.mmd)):

```mmd
gantt
  accDescr {}
  accDescr {}
  accDescr {}
```

Input
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/gantt/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
gantt
accDescr {


}
```

Output
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/gantt/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
gantt
  accDescr {}
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer: after `title`, `section`, a
setting, `weekday`, `weekend`, `includes`, `excludes`, `accTitle:`, and
`accDescr:`, between the parts of a click statement, and around the `:` of
`accTitle` and `accDescr`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and what it takes, as Prettier prints
`return  x` as `return x;`. A value that stood on a later line is printed after
the keyword with one space. At a line break after a keyword before what it
takes, or before the colon of `accTitle` or `accDescr`, rules 1 to 3 give no
form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
Empty lines there are dropped too. A [list of whitespace only](#lists) keeps its
line break.

[fixture: multi-line-statements/value-on-next-line-joined] [fixture:
multi-line-statements/blank-lines-between-keyword-and-day] [fixture:
lists/blank-next-line-includes] [fixture: lists/blank-next-line-excludes]

Keep trivia line breaks in click, weekday/weekend, includes/excludes and
accessibility line statements, except those that
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)
joins. Indent later structural parts and any standalone comments or directives
before them one level inside the statement, also under a section; the comments
and directives before a list of whitespace only stand as [Lists](#lists) says.
Preserve each gap's first line tail and complete directive interiors; quoted
strings, call names and arguments remain whole. A directive whose lines after
the first start with `*` is the exception: the spaces at the start of those
lines change, as [Directives](./flowchart.md#directives) says.

[fixture: multi-line-statements/structural-trivia-continuations] [fixture:
click-statements/trivia-continuation-under-section] [fixture:
click-statements/blank-before-a-comment-line-in-spaced-arguments-kept]

The value of a `dateFormat` or an `axisFormat` statement that stands on a later
line than its keyword and keeps its line breaks, as with a comment line between
them, is printed with that line and the comment lines before it one level
deeper, as an accessibility title is. The indentation is whitespace at the start
of the value, which the drawing does not show
([the check, and formatting that changes the Db](./printed-form.md#the-check-and-formatting-that-changes-the-db)).
The value is printed without the whitespace that was written before it, so that
the indentation is the same however the line was written, also where the value
starts with a directive. A value whose line starts with whitespace other than
spaces and tabs, such as U+00A0 or a form feed, keeps its lines as written,
since no rule gives that line an indentation, and so does a section name there.
An axis format that a declared `white-space` reaches, or may reach through
settings that are not read here, keeps its lines as written, since the drawing
shows the indentation there, and so does a value of whitespace only, which has
no text to indent. A date format of `D` keeps its lines too: with whitespace
before it, it reads another format, which draws another axis in 11.17.2 and
later.

[fixture: multi-line-statements/date-format-after-comment-line-indented]
[fixture: multi-line-statements/axis-format-after-comment-line-indented]
[fixture: multi-line-statements/axis-format-after-comment-line-white-space-kept]
[fixture: multi-line-statements/date-format-d-after-comment-line-kept] [test:
keeps a date format that starts with a no-break space] [test: keeps a date
format that starts with a form feed] [test: keeps a Gantt section name that
starts with a no-break space]

A `todayMarker` statement with a comment line between the keyword and the value
stays as written, and its value is not put one level inside: with the spaces
before it, `off` no longer turns the today marker off.

[fixture: multi-line-statements/today-marker-after-comment-line-kept]

A section name is printed as [Titles and sections](#titles-and-sections) says,
and tasks keep their original multiline trivia layout, but for the column of a
comment line, described below. A title is printed as
[Titles and sections](#titles-and-sections) says. In a statement that formats
its trivia lines, such as a click statement, a line break stays where joining
it, with one space or with nothing, could change which `;` the line rule
ignores, and where a `;` ends the last line; any other line break is joined as
usual, also in a statement that holds a `;`. In a click statement, such a line
break keeps the link: `click style`, a line break, and `href "x:#y;#z"` link a
task `style` to a text in which `#y;` stays encoded, while the statement on one
line links it to `x:#y#z`, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The same decision applies to a `;` in another statement on its final line. A
joining comment region that text follows on its line also keeps the original
layout, and so does a U+FEFF list separator. In a joining comment region,
mermaid.js accepts `accDescr`, U+2028, `%% c`, a line break, and `{ D }`, but
rejects the same text with a space in place of U+2028 (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/semicolon-joining-changes-kept] [fixture:
multi-line-statements/semicolon-joining-changes-link-kept] [fixture:
multi-line-statements/comment-line-inside-indented] [fixture:
multi-line-statements/directive-inside-kept] [test: gantt keeps a comment region
before a description opener]

A line of comments and directives in a statement whose lines stay as written
takes the column of the next line that holds anything else, or of the last line
of the statement, also in a statement that a `;` keeps as written. The later
lines of a directive are printed as [Directives](#directives) says; where the
value follows the directive on the last of them, the line where the directive
starts keeps its column, since the blanks before it are part of the value.
mermaid.js removes such a line with the whitespace before it, while the
whitespace before a value stays part of the value, so the value keeps its
column, and [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
line at the level of that next line, as Prettier prints a comment line between a
key and its value in YAML at the level of the value.

[fixture: multi-line-statements/comment-line-at-value-column] [fixture:
multi-line-statements/comment-after-a-directive-at-value-column] [fixture:
multi-line-statements/directive-line-between-comment-lines-at-value-column]
[fixture:
multi-line-statements/comment-line-before-a-directive-with-a-semicolon-at-its-column]
[fixture:
multi-line-statements/directive-over-lines-before-a-value-at-its-column]
[fixture:
multi-line-statements/directive-over-lines-before-a-value-on-its-last-line-at-its-column]
[fixture: multi-line-statements/comment-line-beside-a-kept-semicolon] [fixture:
multi-line-statements/comment-lines-before-a-later-value] [test: gantt puts a
comment line after a form feed at the column of the value]

A `tickInterval` whose value stands on a line after a comment line keeps the
spaces and tabs before the value as written, and does not put the value one
level inside as the value of a `weekday` stands. `tickInterval` is read as a
whole, so the whitespace that one level inside puts before the value turns its
ticks into the default ones (see [Settings](#settings)).

[fixture: multi-line-statements/tick-interval-comment-continuation-kept]
[fixture:
multi-line-statements/tick-interval-indented-comment-continuation-kept] [test:
gantt keeps a comment region between a tickInterval and its value]

A `;` alone does not prevent joining.

[fixture: multi-line-statements/semicolon-inside-joined]

Input
([multi-line-statements/value-on-next-line-joined-input.mmd](../tests/fixtures/gantt/multi-line-statements/value-on-next-line-joined-input.mmd)):

```mmd
gantt
title
T
section
S
dateFormat
YYYY
weekday
monday
excludes
weekends
```

Output
([multi-line-statements/value-on-next-line-joined-output.mmd](../tests/fixtures/gantt/multi-line-statements/value-on-next-line-joined-output.mmd)):

```mmd
gantt
  title T
  section S
    dateFormat YYYY
    weekday monday
    excludes weekends
```

Input
([multi-line-statements/comment-line-inside-indented-input.mmd](../tests/fixtures/gantt/multi-line-statements/comment-line-inside-indented-input.mmd)):

```mmd
gantt
title
%% c
T
weekday
%% c
monday
```

Output
([multi-line-statements/comment-line-inside-indented-output.mmd](../tests/fixtures/gantt/multi-line-statements/comment-line-inside-indented-output.mmd)):

```mmd
gantt
  title
    %% c
    T
  weekday
    %% c
    monday
```

### Multi-line values

The name of a call, an argument, and the string of a link are kept as written,
with the line breaks and the whitespace inside, since they are part of the
value; a line break at the start or the end of an argument is no part of it and
is joined (see [Click statements](#click-statements)). Description-body lines
instead align one step inside the line that holds the `{` under
[Accessibility statements](#accessibility-statements).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. The spaces and tabs at
the end of an inner line of the description are dropped (see
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block),
which also says where they stay).

[fixture: multi-line-values/call-arguments-kept] [fixture:
multi-line-values/call-name-kept] [fixture: multi-line-values/href-string-kept]
[fixture: multi-line-values/call-arguments-over-lines-joined] [fixture:
multi-line-values/description-block-lines-kept] [fixture:
multi-line-values/description-line-trailing-spaces-kept]

A comment line inside such a string is part of the string.

[fixture: multi-line-values/comment-line-inside-string-kept]

Input
([multi-line-values/call-arguments-kept-input.mmd](../tests/fixtures/gantt/multi-line-values/call-arguments-kept-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 call f(1
  2)
```

Output
([multi-line-values/call-arguments-kept-output.mmd](../tests/fixtures/gantt/multi-line-values/call-arguments-kept-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 call f(1
  2)
```

Input
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/gantt/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
gantt
accDescr {
  a
    b
}
```

Output
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/gantt/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
gantt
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
of text that a comment line after U+2028 or U+2029 joins to the line before it
keeps the spaces, tabs, and form feeds at its end, except where only whitespace
follows up to a `}` on a line of its own (see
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

[test: accessibility blocks: gantt runs before an ignored semicolon that text
follows] [test: accessibility blocks: gantt runs before an ignored semicolon in
a text of two lines] [test: accessibility blocks: gantt runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: gantt
no-break space before a comment line stays] [test: accessibility blocks: gantt
no-break space before a directive line after text stays] [test: accessibility
blocks: gantt no-break space in a block printed with the colon is left out]
[test: accessibility blocks: gantt no-break space on the line of the brace
before a comment line] [fixture:
multi-line-values/block-run-before-ignored-semicolon] [fixture:
multi-line-values/description-line-trailing-spaces-kept] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: gantt no-break-space-at-line-ends] [test: accessibility blocks: gantt
no-break-space-before-brace-one-space] [test: accessibility blocks: gantt
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
gantt line-separator-after-the-opening-brace] [test: accessibility blocks: gantt
whitespace-before-line-separators-kept] [test: accessibility blocks: gantt
whitespace-at-the-end-of-the-text] [test: accessibility blocks: gantt line
joined by a comment line keeps its spaces] [test: accessibility blocks: gantt
line joined by a comment line before the brace]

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
multi-line-values/blank-lines-at-the-end-dropped]

### Whitespace between tokens

The parentheses of a call with blank arguments touch each other:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no whitespace
for spaces and tabs inside parentheses, as Prettier prints `f( )` as `f();`, so
`f(    )` is printed `f()`, and mermaid.js reads it as the same call. A
directive between them touches both parentheses, as under
[Directives](#directives). The same holds for the parentheses with a line break
between them, and a comment line there stands one level deeper than the
statement, with the `)` below it at the level of the statement. Prettier joins
the empty parentheses in `f(\n)` into `f()`, while a `//` comment inside the
parentheses keeps its line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these forms.

[fixture: whitespace-between-tokens/blank-arguments] [fixture:
click-statements/callback-blank-parentheses-touch] [fixture:
click-statements/callback-blank-parentheses-lines]

A U+2028 or U+2029 between them is left out as spaces and tabs are, except where
[Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between the parentheses of a blank Gantt callback] [test: U+2029
between the parentheses of a blank Gantt callback]

A comment line, or a directive on a line of its own, between two arguments or
beside a parenthesis of a call stands one level deeper than the statement, and a
`)` that starts a line after it stands at the level of the statement. Arguments
with a comment or a directive inside an argument, or beside other text on its
line, are printed as written through the `)`. Arguments over lines where the
line rule would ignore another `;` of the joined line stay as written too.
Arguments that stay as written in a case of the list under
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)
still have a comment or directive line between two arguments, and the line after
it, one level deeper.

[fixture: click-statements/callback-args-comment-line-indented] [fixture:
click-statements/call-arguments-comment-lines] [fixture:
click-statements/call-arguments-over-lines] [fixture:
click-statements/call-arguments-over-lines-line-rule-kept]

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

[test: gantt: U+2028 after the opening brace of a description block]

[test: gantt: U+2029 after the opening brace of a description block]

[test: gantt: a no-break space beside the braces of a description block]

[test: gantt: a tab beside the braces of a description block]

The whitespace at the end of the header's line is dropped. Prettier prints no
spaces or tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops the spaces and
tabs after the header.

[fixture: whitespace-between-tokens/trailing-whitespace-after-header]

The values are not formatted: see [Task data](#task-data),
[Settings](#settings), and [Titles and sections](#titles-and-sections).

Input
([whitespace-between-tokens/blank-arguments-input.mmd](../tests/fixtures/gantt/whitespace-between-tokens/blank-arguments-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 call f(    )
click id1 call f()
```

Output
([whitespace-between-tokens/blank-arguments-output.mmd](../tests/fixtures/gantt/whitespace-between-tokens/blank-arguments-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 call f()
  click id1 call f()
```

### Comments

A comment starts with `%%` or `%`, where a unit starts, and runs to the end of
the line. A comment on a line of its own stands at the level of the statement
after it, and its text and its mark are kept as written. The whitespace at the
start of the text of a comment and the runs of whitespace inside it stay as
written: [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them
as written, as Prettier prints `//    spaced   text` as written. The mark `%` of
a comment is printed as written.

[fixture: comments/lines-at-statement-level] [fixture:
comments/directive-before-comment-line] [fixture: comments/text-kept] [fixture:
comments/single-percent-kept] [fixture: comments/bare-percent-lines]

A comment line stands at the level of the statement after it, so a comment
before a `section` stands at its level, and one before a task stands at the
level of the task; at the end of the text it stands at the level of the last
statement. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone comment line inside a block one level deeper than the line that opens
it, as Prettier prints the lines inside a block.

[fixture: comments/levels-around-sections] [fixture:
directives/levels-around-sections] [fixture:
lists/blank-next-line-after-comment] [fixture:
lists/blank-next-line-after-empty-lines-and-comment]

A comment line or a directive line inside a line that is kept as written, as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
and [Lists](#lists) say, keeps its written column.

[test: a blank Gantt list between a comment and the next statement] [test: a
gantt directive line in a joined line]

A comment line before the header stands at the first column, and one at the end
of the text stays on a line of its own, with the line break added. The first
column reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-header] [fixture: comments/last-in-body]

A comment line that starts with `%%{` without being a directive stands after one
whitespace character, a space, or a tab with `useTabs`, at every level, and so
does a comment line with the mark `%` right before such a line. mermaid.js reads
that `%%{` only when the whitespace before it is one character, or one character
after the line feeds, and rejects the text with more of it, or with none after
an empty line (known divergence `percent-brace-after-unit`); it removes the
directives before it reads the text, so the whitespace of a line of only a
directive counts as whitespace before the `%%{`, and the lines of only a
directive before it, with empty lines between them or not, stand at the first
column; on the line of the `%%{` itself, the directives before it count too,
with the spaces between them, so that the whitespace before the comment is one
character in all: a space between two items is that character, and where nothing
is written between them, one space, or one tab with `useTabs`, stands at the
start of the line; and a comment with the mark `%` that it reaches directly
takes the line feeds after it, so that the `%%{` after it is reached directly
too (known divergence `comment-takes-line-break`).

[fixture: comments/percent-brace-line-after-one-whitespace] [fixture:
comments/percent-brace-line-after-blank-line] [fixture:
comments/percent-brace-line-under-a-section] [fixture:
comments/percent-brace-line-with-tabs] [fixture:
comments/percent-brace-line-at-the-end] [fixture:
comments/percent-comment-then-percent-brace-line] [fixture:
comments/percent-comment-line-not-before-percent-brace] [fixture:
comments/percent-brace-line-after-directive-line] [fixture:
comments/percent-brace-line-after-directive-line-at-the-start] [fixture:
comments/percent-brace-line-after-two-directive-lines-under-a-section] [fixture:
comments/percent-brace-line-after-directive-over-lines] [fixture:
comments/percent-brace-line-after-directive-and-blank-lines] [fixture:
comments/percent-brace-line-after-comment-and-directive-lines] [fixture:
comments/percent-brace-line-after-directive-on-its-line] [fixture:
comments/percent-brace-line-after-directive-touching] [fixture:
comments/percent-brace-line-after-directive-with-tabs]

A directive between the marker characters is removed before the `%%{` is
recognized; the same one-character indentation applies while the directive is
kept as written.

[fixture: comments/directive-in-percent-brace-marker]

A comment after a statement, or after the header, stays on the line. Where
whitespace was written, it becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too, except a `%%{` that touches a
directive, which stays touching: mermaid.js rejects it after a space.

[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/after-keyword-statement] [fixture:
comments/after-keyword-statement-glued] [fixture: comments/after-day] [fixture:
comments/after-description-block] [fixture: comments/after-click] [fixture:
comments/after-directive-kept] [fixture:
comments/after-statement-under-a-section] [fixture:
comments/then-statement-on-next-line] [fixture:
lists/blank-next-line-after-directive-and-comment]

The statement after such a statement stands on the next line.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as [flowchart](./flowchart.md#statements-one-per-line) prints each statement
on a line of its own.

A directive that touches the header, `inclusiveEndDates`, a `weekday` or
`weekend` statement, a `click` statement, or the `}` of a description block that
keeps its braces stays touching it where a `%%{` that starts no directive
follows it after whitespace, on its line or on a later line with only
directives, comment lines, and empty lines between. No value takes a space after
any of these, so mermaid.js would read the space together with the whitespace
that follows, and it rejects the `%%{` after them. So `gantt%%{x}%% %%{!y}%%` is
printed as written.

[fixture: comments/percent-brace-apart-after-directive-on-header] [fixture:
comments/percent-brace-apart-after-directive-on-keyword] [fixture:
comments/percent-brace-apart-after-directive-on-weekday] [fixture:
comments/percent-brace-apart-after-directive-on-weekend] [fixture:
comments/percent-brace-apart-after-directive-on-click-href] [fixture:
comments/percent-brace-apart-after-directive-on-click-call] [fixture:
comments/percent-brace-apart-after-directive-on-empty-block] [fixture:
comments/percent-brace-apart-after-directive-on-block-of-lines] [fixture:
comments/percent-brace-apart-after-two-directives] [fixture:
comments/percent-brace-on-line-after-header-directive] [fixture:
comments/percent-brace-after-comment-line-after-header-directive] [fixture:
comments/percent-brace-after-empty-line-after-header-directive]

Anywhere else the directive takes the space as at the end of any line: after a
value, which takes that space, as in `excludes weekends%%{x}%%`, and before a
line of `%%` alone, which mermaid.js does not remove and which ends the
whitespace. A line of `%%` and spaces is printed as such a line.

[fixture: comments/percent-brace-spaced-after-directive-on-value] [fixture:
comments/percent-brace-spaced-on-line-after-value] [fixture:
comments/percent-brace-spaced-on-line-after-block-printed-as-line] [fixture:
comments/percent-brace-spaced-before-bare-percents] [fixture:
comments/percent-brace-spaced-before-percents-and-a-space]

Inside a title, a section, a setting, task data, and an accessibility text, `%%`
is a character of the text, not a comment, and is kept with it.

[fixture: comments/percent-in-values-kept]

Input
([comments/single-percent-kept-input.mmd](../tests/fixtures/gantt/comments/single-percent-kept-input.mmd)):

```mmd
gantt
% c
   %x
inclusiveEndDates
```

Output
([comments/single-percent-kept-output.mmd](../tests/fixtures/gantt/comments/single-percent-kept-output.mmd)):

```mmd
gantt
  % c
  %x
  inclusiveEndDates
```

Input
([comments/after-day-input.mmd](../tests/fixtures/gantt/comments/after-day-input.mmd)):

```mmd
gantt
weekday monday%c
weekend   friday   % d
```

Output
([comments/after-day-output.mmd](../tests/fixtures/gantt/comments/after-day-output.mmd)):

```mmd
gantt
  weekday monday %c
  weekend friday % d
```

Input
([comments/after-click-input.mmd](../tests/fixtures/gantt/comments/after-click-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 href "u"%% c
click id1 call f()  %% d
```

Output
([comments/after-click-output.mmd](../tests/fixtures/gantt/comments/after-click-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 href "u" %% c
  click id1 call f() %% d
```

### Directives

A directive on a line of its own stands at the level of the statements around
it, except in a line that is kept as written (see [Comments](#comments)), and a
directive within a printed line is placed as under
[Directives](./flowchart.md#directives) of a flowchart: the gap is printed as
without the directive, and the directive has a space on each side where the gap
has a space. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line inside a block one level deeper than the line that
opens it, as Prettier prints the lines inside a block. On a line other than a
`section`, a `todayMarker off`, a blank `todayMarker`, or a `tickInterval` line,
a directive after the last unit of the line is printed with one space before it,
also where it touches that unit, and the spaces and tabs after the last
directive are left out: `weekday monday   %%{x}%%  ` is printed
`weekday monday %%{x}%%`, and `axisFormat %d%%{x}%%` is printed
`axisFormat %d %%{x}%%`. A directive is a mark of the kind of a block comment,
and Prettier prints a block comment that follows something on its line with one
space before it and with nothing after the last one at the end of the line
(`x = 1;   /* c */   ` is printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form. A
`section` line, a `tickInterval` line, and a `todayMarker` line whose value is
`off` or blank keep the spaces and tabs before and after their directives as
written: `section S   %%{x}%%  ` stays, since a section whose name ends with a
space is drawn apart from a section of the same name without it,
`tickInterval 1week` with a space after it draws the default ticks, and
`todayMarker off` with a space after it draws the line of today (see
[Titles and sections](#titles-and-sections) and [Settings](#settings)). A
keyword with no text on its line takes the next line after the directive, where
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)
does not keep the line break. `D` of `dateFormat` keeps a touching directive
touching (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)).

[fixture: directives/line-end-touching-spaced] [fixture:
directives/line-end-date-format-d-touching-kept] [fixture:
directives/keyword-before-next-line-joined]

[fixture: directives/after-statement-blanks-dropped] [fixture:
directives/line-end-section-run-kept] [fixture:
directives/line-end-tick-interval-run-kept] [fixture:
directives/line-end-today-marker-run-kept] [fixture:
directives/line-end-today-marker-other-value-run-dropped]

[fixture: directives/kept] [fixture: directives/before-header] [fixture:
directives/after-header-on-same-line] [fixture:
directives/after-header-touching-spaced] [fixture:
directives/whitespace-on-both-sides-collapsed] [fixture:
directives/touching-one-side] [fixture:
directives/after-statement-at-end-of-line] [fixture:
directives/statement-after-directive-line] [fixture:
lists/blank-next-line-after-directive-line]

The spaces and tabs between a directive and a `title` or a description block
that stays on the line of the header are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: directives/before-header-line-description-block-spaced] [fixture:
directives/before-header-line-title-spaced] [fixture:
directives/before-header-line-description-block-tab-spaced]

A closed directive between the header or a statement and the next statement on
one line stands on a line of its own, also where it touches the header or a `}`:
`gantt%%{wrap}%% dateFormat YYYY-MM-DD` is printed as `gantt`, `%%{wrap}%%`, and
`dateFormat YYYY-MM-DD` on three lines (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
Another directive in a gap that formatting splits, such as one that is not
closed, moves with the following unit, keeping its right-side contact or
separation and breaking its left contact.

[fixture: gantt/directives/split-directive-gap]

[fixture: gantt/directives/split-directive-gap-before-empty-description]
[fixture: gantt/directives/split-unclosed-directive-gap]

A directive between two units stays in its authored gap, placed as under
[Directives](#directives). Structural continuation columns follow
[Multi-line statements](#multi-line-statements). A directive inside a value is
part of that text.

[fixture: directives/between-units] [fixture:
directives/between-task-parts-kept] [fixture: directives/inside-values-kept]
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
directives/unclosed-takes-the-next-word] [test: Gantt: U+2028 after the
free-text argument of a directive that is not closed, before two lines] [test:
Gantt: U+2029 after the free-text argument of a directive that is not closed,
before two lines]

Input
([directives/kept-input.mmd](../tests/fixtures/gantt/directives/kept-input.mmd)):

```mmd
gantt
%%{init: {}}%%
   %%{init: {}}%%
title T
   %%{init: {}}%%
```

Output
([directives/kept-output.mmd](../tests/fixtures/gantt/directives/kept-output.mmd)):

```mmd
gantt
  %%{init: {}}%%
  %%{init: {}}%%
  title T
  %%{init: {}}%%
```

Input
([directives/touching-one-side-input.mmd](../tests/fixtures/gantt/directives/touching-one-side-input.mmd)):

```mmd
gantt
weekday monday %%{init: {}}%%
title%%{init: {}}%% T
```

Output
([directives/touching-one-side-output.mmd](../tests/fixtures/gantt/directives/touching-one-side-output.mmd)):

```mmd
gantt
  weekday monday %%{init: {}}%%
  title %%{init: {}}%% T
```

Input
([directives/between-units-input.mmd](../tests/fixtures/gantt/directives/between-units-input.mmd)):

```mmd
gantt
weekday  %%{init: {}}%%  monday
a : id1, 1d
click %%{init: {}}%%id1 href "u"
click id1 call f%%{init: {}}%%()
```

Output
([directives/between-units-output.mmd](../tests/fixtures/gantt/directives/between-units-output.mmd)):

```mmd
gantt
  weekday %%{init: {}}%% monday
  a : id1, 1d
  click %%{init: {}}%% id1 href "u"
  click id1 call f%%{init: {}}%%()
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

A comment line between the frontmatter and the header is kept.

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/gantt/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:   {theme:  dark}
---
gantt
title T
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/gantt/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { theme: dark }
---
gantt
  title T
```

Input
([frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd](../tests/fixtures/gantt/frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd)):

```mmd
---
title: T
---
%% c
gantt
title T
```

Output
([frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd](../tests/fixtures/gantt/frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd)):

```mmd
---
title: T
---
%% c
gantt
  title T
```

### Line separators

U+2028 and U+2029 are whitespace between the units of a Gantt chart and
characters of a text. Between statements they are a line break like any
whitespace: the statements go to lines of their own. Where the character
separates statements,
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
each statement its own line, as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own. Where the statements of a line stay on it instead, as on a
[line that holds a `;`](./compatibility.md#lines-that-hold-a-), the gap between
two of them is printed as one space, and stays as written where a space would
change which `;` the line rule ignores or where it holds a directive. A line
that is printed as written keeps its gaps too: `accDescr {style:#x;}` followed
by U+2028 and `section s` stays as it is. A comment line after U+2028 or U+2029
can join its line to the next, and those lines are kept as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: gantt: U+2028 between statements on lines of their own] [test: gantt:
U+2028 between statements of a line that holds a `;`] [test: gantt: U+2028
between statements where a space would change the ignored `;`] [test: gantt:
U+2028 between statements after a directive on a line that holds a `;`] [test:
gantt: U+2028 between statements of a line that a comment line joins to the
next] [test: gantt: U+2028 between statements of a line printed as written]
[test: gantt: U+2029 between statements of a line that holds a `;`]

A gap inside a statement that holds one is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are, and so is a text: a description, a title, a section name, and an
accessibility text keep them. The examples are written as strings, in which
`\u2028` is U+2028 and `\n` is a line break.

[test: U+2028 between the header and a statement] [test: U+2028 between two
statements] [test: U+2028 and whitespace at the end of a statement] [test:
U+2028 inside a task description] [test: U+2028 before the colon of a task]
[test: U+2028 between the items of task data] [test: U+2028 after a title
keyword] [test: U+2029 inside a title] [test: U+2028 between the items of a
list] [test: U+2028 between weekday and its day] [test: U+2028 after the colon
of accTitle] [test: U+2028 between a click id and its part]

At the end of a title or an axis format, U+2028 and U+2029 are characters of the
text and no spaces or tabs: the spaces after one are left out with the other
spaces and tabs at the end of the text, and the spaces before it stay. Removing
spaces and tabs after a final U+2028 or U+2029 leaves the drawing unchanged
under
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same);
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes those spaces
and tabs at the line end. A U+2028 at the end of the `title` or the axis format
of a Gantt chart stays as written: replacing it with a space, or leaving it out,
changes the drawing in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A single space before U+2028 or U+2029 at the end of a title or an axis format
stays because removing it changes the drawing.

A U+2028 or U+2029 at the end of a date format whose line ends there is left out
with the spaces and tabs around it: the chart is drawn the same without it, and
a reader does not see it, so
[the line reads better without it](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
A directive that ends the line stays, one space after the date format. Where a
comment or another statement follows it on the line, it stays, except before a
comment line that no statement or directive follows: there it is left out and
the comment line goes to a line of its own (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A task that starts with `#` does not count as such a statement: it
[goes to a line of its own](#statements-one-per-line), so the line of the date
format ends before it, unless that line stays as written, for its `;` or for the
task's data of whitespace only, for example. In a date format of `D`, which is
read otherwise with whitespace after it, it stays. It also stays where nothing
but blanks and directives is written for the date format, since mermaid.js would
read the next line as the date format without it; before such a comment line, it
is left out after a second space or tab, which mermaid.js then reads as the date
format.

[test: U+2028 and spaces at the end of a title] [test: U+2029 and spaces at the
end of a date format] [test: Gantt: a U+2028 at the end of the title] [test:
Gantt: a U+2028 at the end of the axis format] [test: Gantt: U+2028 alone as the
date format] [test: Gantt: U+2028 alone as the date format before a task] [test:
Gantt: a directive and U+2028 alone as the date format] [test: Gantt: U+2028
before a directive that ends the date format] [test: Gantt: U+2028 before two
directives that end the date format] [test: Gantt: U+2028 after a directive that
ends the date format] [test: Gantt: a U+2028 at the end of the date format D]
[test: Gantt: U+2028 after a directive that touches the date format] [test:
Gantt: U+2028 between two directives after the date format] [test: Gantt: U+2028
before a task at a hash after the date format] [test: Gantt: U+2029 before a
task at a hash after the date format] [test: Gantt: U+2028, a directive, and a
task at a hash after the date format] [test: Gantt: U+2028 before a task at a
hash on a line that keeps its semicolon] [test: Gantt: U+2028 before a task at a
hash whose data is whitespace only] [test: Gantt: U+2028 before a task at a hash
on a line that a comment joins] [test: Gantt: U+2028, a directive over two
lines, and a task at a hash] [test: Gantt: U+2028, an unclosed directive, and a
task at a hash]

mermaid.js reads a comment line that starts with `%` up to the next line feed,
so a U+2028 or U+2029 does not end it. It removes the directives and a `%%`
comment that follow the character before it reads that line, so they are printed
as on a line after a line feed: with one space between them, also where they
were written touching. Prettier prints `/*x*/  // c` as `/*x*/ // c`, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between the directive and the comment where whitespace was written: spaces,
tabs, or another whitespace character that is no U+2028 or U+2029. Prettier
prints a no-break space, a form feed, a vertical tab, U+3000, U+FEFF, U+1680,
U+202F, U+205F, and each of U+2000 to U+200A between `/*x*/` and `// c` as one
space too, in every parser of JavaScript (the stylesheet languages reject most
of them), and every version that counts draws the printed text the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: gantt: a percent comment line, U+2028, a directive, two spaces, and a
comment at the end of the text] [test: gantt: a percent comment line, U+2028, a
directive, two spaces, and a comment] [test: gantt: a percent comment line,
U+2028, a directive touching a comment] [test: gantt: a percent comment line,
U+2028, a directive, a tab, and a comment] [test: gantt: a percent comment line,
U+2029, a directive, two spaces, and a comment] [test: gantt: a percent comment
line, U+2028, a directive, a no-break space, and a comment] [test: gantt: a
percent comment line, U+2028, a directive, U+3000, and a comment] [test: gantt:
a percent comment line, U+2028, a directive, a form feed, and a comment] [test:
gantt: a percent comment line, U+2028, a directive, a vertical tab, and a
comment] [test: gantt: a percent comment line, U+2028, a directive, U+FEFF, and
a comment] [test: gantt: a percent comment line, U+2028, a directive, U+2002,
and a comment] [test: gantt: a percent comment line, U+2028, a directive, two
no-break spaces, and a comment] [test: gantt: a percent comment line, U+2028, a
directive, a space and a no-break space, and a comment] [test: gantt: a percent
comment line, U+2028, a directive, U+2000, and a comment] [test: gantt: a
percent comment line, U+2028, a directive, U+2001, and a comment] [test: gantt:
a percent comment line, U+2028, a directive, U+2003, and a comment] [test:
gantt: a percent comment line, U+2028, a directive, U+2004, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2005, and a
comment] [test: gantt: a percent comment line, U+2028, a directive, U+2006, and
a comment] [test: gantt: a percent comment line, U+2028, a directive, U+2007,
and a comment] [test: gantt: a percent comment line, U+2028, a directive,
U+2008, and a comment] [test: gantt: a percent comment line, U+2028, a
directive, U+2009, and a comment] [test: gantt: a percent comment line, U+2028,
a directive, U+200A, and a comment] [test: gantt: a percent comment line,
U+2028, a directive, U+1680, and a comment] [test: gantt: a percent comment
line, U+2028, a directive, U+202F, and a comment] [test: gantt: a percent
comment line, U+2028, a directive, U+205F, and a comment]

### Whitespace characters

U+00A0 and U+FEFF are whitespace to the lexer between units, and characters of a
text. Where the lexer reads one whitespace character, such as the separator
after a keyword, a space stands for it, except before a list of whitespace only
or a list that a U+FEFF keeps as written, where the written character stays (see
[Lists](#lists)); around the items of task data they are dropped like spaces;
before the colon of a task, the description keeps them; and a list keeps a
U+FEFF between its items as written (see [Lists](#lists)). The examples are
written as strings, in which `\u00a0` is U+00A0 and `\ufeff` is U+FEFF.

[test: U+00A0 after a title keyword] [test: U+00A0 between weekday and its day]
[test: U+00A0 between two statements] [test: U+00A0 around an item of task data]
[test: U+00A0 between the items of task data] [test: U+00A0 before the colon of
a task] [test: U+00A0 between the items of a list] [test: U+FEFF before a task]
[test: U+FEFF between the items of a list] [test: U+00A0 before a list of
whitespace only]
