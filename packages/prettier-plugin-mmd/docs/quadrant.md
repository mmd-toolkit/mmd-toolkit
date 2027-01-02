# Quadrant chart formatting rules

Japanese version: [quadrant.ja.md](./quadrant.ja.md)

How prettier-plugin-mmd formats a quadrant chart. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. A quadrant chart is a header followed
by statements. Unlike in an XY chart, the whitespace between the words of a text
without quotes is in the Db, and the figure is the same without a run of it; a
run is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and the rules choose the form of what lies around the texts: the indentation,
the keywords, the arrow, the brackets, and the commas.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header, and the comment lines among them, one level deeper than the
header, as Prettier prints the lines inside a block. A level is what Prettier's
`useTabs` and `tabWidth` options say: two spaces by default. The indentation
written in the input is not kept: whitespace at the start of a line is nothing
to mermaid.js, so the printer chooses it from the structure alone, and every
text has one form. Nothing in the grammar forbids indenting a statement. The
header, and a comment line before it, stand at the first column. A header at the
first column is easier to find than an indented one.

[fixture: indentation/statements-one-level-deeper] [fixture:
indentation/written-indentation-dropped] [fixture:
indentation/header-leading-whitespace] [fixture: indentation/tab-width-4]
[fixture: indentation/use-tabs] [fixture:
indentation/comment-lines-at-the-level-of-the-next-statement] [fixture:
indentation/comment-before-the-header-at-the-first-column] [fixture:
indentation/description-block-lines-kept]

Input
([indentation/statements-one-level-deeper-input.mmd](../tests/fixtures/quadrant/indentation/statements-one-level-deeper-input.mmd)):

```mmd
quadrantChart
title T
   x-axis L --> R
  quadrant-1 A
A: [0.3, 0.6]
classDef c1 color: #f00
```

Output
([indentation/statements-one-level-deeper-output.mmd](../tests/fixtures/quadrant/indentation/statements-one-level-deeper-output.mmd)):

```mmd
quadrantChart
  title T
  x-axis L --> R
  quadrant-1 A
  A: [0.3, 0.6]
  classDef c1 color: #f00
```

### Statements one per line

Each statement stands on a line of its own. mermaid.js rejects two statements on
one line unless a `;` separates them, but the header may be followed on its line
by a statement, and a statement may be followed by an empty description block,
so these go to lines of their own, because a line of two statements is harder to
read, as in the other diagrams (see
[Statements one per line](./flowchart.md#statements-one-per-line)). A `;` ends a
statement as a line feed does and separates nothing once the statements are on
lines of their own, so it is dropped, also where it stands first, twice in a
row, or last. [Flowchart](./flowchart.md#semicolons) and
[swimlane](./flowchart.md#semicolons) diagrams drop a statement-ending or
standalone top-level `;` too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: statements-one-per-line/header-then-axis] [fixture:
statements-one-per-line/header-then-title] [fixture:
statements-one-per-line/header-then-point] [fixture:
statements-one-per-line/header-glued-point] [fixture:
statements-one-per-line/semicolon-between-statements-dropped] [fixture:
statements-one-per-line/semicolons-at-the-start-twice-and-at-the-end-dropped]
[fixture: statements-one-per-line/semicolon-after-the-header-dropped] [fixture:
statements-one-per-line/semicolon-line-alone-dropped] [fixture:
statements-one-per-line/description-block-then-statement] [fixture:
statements-one-per-line/empty-description-block-then-axis] [fixture:
statements-one-per-line/point-then-empty-description-block] [fixture:
statements-one-per-line/text-then-empty-description-block] [fixture:
statements-one-per-line/empty-description-block-after-the-header] [fixture:
directives/directive-after-the-header-then-statement] [fixture:
directives/directive-between-two-statements-moves-with-the-next]

A `;` inside a title, an accessibility text, or a description block is a
character of the text, and stays: `title T; quadrant-1 A` is one title; removing
its `;` changes the drawing. An empty description block that stands in a title,
as in `title T accDescr {}`, is part of the title, and stays with it: moving the
block to its own line changes the drawing.

[fixture: statements-one-per-line/semicolon-in-a-title-is-text] [fixture:
statements-one-per-line/semicolon-in-an-accessibility-text-is-text] [fixture:
statements-one-per-line/empty-description-block-in-a-title-stays]

A line that holds a `;` outside closed directives that stays and separates no
statements, such as one in a string, keeps its statements and its `;`, as
`x-axis "a;"; y-axis b` does, except where it is split at a description block
(see [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept] [fixture:
statements-one-per-line/semicolon-inside-a-directive-beside-a-separator-split]

A statement is not moved when a `;` of its line is read by the line rule of
mermaid.js: it removes the last `;` of a line that holds `style` or `classDef`,
a later `:`, a `#` after that with no whitespace between them, and a later `;`.
Moving a statement away from such a line, or dropping a `;` from it, changes
which `;` is the last, and with it the text (`x-axis style; title a:#b;c` has
another title once its statements are on lines of their own). The statements of
such a line stay on it, with the whitespace between them formatted as anywhere
else, except the whitespace between a `:` and a later `#`, which keeps whether
it is there (see [Semicolons](./flowchart.md#semicolons)), and the `;` stays as
written (see [A line that a `;` ends](./compatibility.md#a-line-that-a--ends)).
What follows a description block on such a line is the exception, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says. The gap
between `x-axis` and its value is that of a keyword before what it takes, for
which [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
for spaces and tabs. When such a line is the line of the header, the statements
go below the header together, as below any header, since the header word holds
nothing that the rule reads. A directive before the first of them goes with
them, and the whitespace after the header is left out. The braces of a
description block that goes below the header stand where those of a block
written there do, also where its text holds a `;`. Where a `;` stands between
the header and the first statement, they stay on the header's line: the `;`
stays as written, and a statement that moved would take it to the start of its
line. A `;` that the rule ignores at the end of the line is dropped.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this final ignored `;` too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. The line that is printed has no `;` for the rule to read, so its
whitespace is formatted as anywhere else. After the ignored final `;` is
dropped, the colon in `classDef c color: #f00` is the colon of a key.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that colon no
space before and one space after for spaces and tabs.

[fixture:
statements-one-per-line/line-rule-line-with-a-dropped-semicolon-formats-the-gap]
[fixture: statements-one-per-line/line-rule-line-kept-together] [fixture:
statements-one-per-line/line-rule-line-with-a-string-that-goes-on-kept-together]
[fixture: statements-one-per-line/line-rule-line-goes-below-the-header]
[fixture:
statements-one-per-line/directive-before-a-line-rule-line-goes-below-the-header]
[fixture:
statements-one-per-line/description-block-before-a-line-rule-line-goes-below-the-header]
[fixture: statements-one-per-line/header-line-description-block-semicolon-moved]
[fixture:
statements-one-per-line/header-line-description-block-after-a-directive-moved]
[fixture:
statements-one-per-line/header-line-description-block-before-an-ignored-semicolon-moved]
[fixture:
statements-one-per-line/header-line-description-block-style-semicolon-moved]
[fixture:
statements-one-per-line/semicolon-before-a-line-rule-line-stays-on-the-header-line]
[fixture:
statements-one-per-line/classdef-semicolon-ignored-by-the-line-rule-dropped]
[fixture: statements-one-per-line/protected-keyword-gap] [test: starts at the
directive before its first statement]

Input
([statements-one-per-line/header-then-axis-input.mmd](../tests/fixtures/quadrant/statements-one-per-line/header-then-axis-input.mmd)):

```mmd
quadrantChart x-axis L --> R
quadrant-1 A
```

Output
([statements-one-per-line/header-then-axis-output.mmd](../tests/fixtures/quadrant/statements-one-per-line/header-then-axis-output.mmd)):

```mmd
quadrantChart
  x-axis L --> R
  quadrant-1 A
```

Input
([statements-one-per-line/semicolon-between-statements-dropped-input.mmd](../tests/fixtures/quadrant/statements-one-per-line/semicolon-between-statements-dropped-input.mmd)):

```mmd
quadrantChart
x-axis L; quadrant-1 A
A: [0.3, 0.6]; B: [0.1, 0.2]
```

Output
([statements-one-per-line/semicolon-between-statements-dropped-output.mmd](../tests/fixtures/quadrant/statements-one-per-line/semicolon-between-statements-dropped-output.mmd)):

```mmd
quadrantChart
  x-axis L
  quadrant-1 A
  A: [0.3, 0.6]
  B: [0.1, 0.2]
```

Input
([statements-one-per-line/line-rule-line-kept-together-input.mmd](../tests/fixtures/quadrant/statements-one-per-line/line-rule-line-kept-together-input.mmd)):

```mmd
quadrantChart
x-axis style; title a:#b;c
```

Output
([statements-one-per-line/line-rule-line-kept-together-output.mmd](../tests/fixtures/quadrant/statements-one-per-line/line-rule-line-kept-together-output.mmd)):

```mmd
quadrantChart
  x-axis style; title a:#b;c
```

### Blank lines

A run of empty lines becomes one empty line, and there is none between the
header and the first statement, and none at the end of the text. A blank line is
not held in the Db, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one blank line
at most between two things, as Prettier prints `a();`, three blank lines, and
`b();` with one blank line. Prettier leaves no blank lines at the start of a
text or a block, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes blank lines before the header and between the header and the first
statement.

[fixture: blank-lines/runs-become-one] [fixture:
blank-lines/none-after-the-header] [fixture: blank-lines/none-at-the-end]
[fixture: blank-lines/around-comment-lines] [fixture:
blank-lines/whitespace-only-lines]

Input
([blank-lines/runs-become-one-input.mmd](../tests/fixtures/quadrant/blank-lines/runs-become-one-input.mmd)):

```mmd
quadrantChart
title T



quadrant-1 A
```

Output
([blank-lines/runs-become-one-output.mmd](../tests/fixtures/quadrant/blank-lines/runs-become-one-output.mmd)):

```mmd
quadrantChart
  title T

  quadrant-1 A
```

### Header

The header `quadrantChart` is printed as written; mermaid.js detects it in
exactly this case, so the printer has nothing to choose. The whitespace before
it and after it is dropped, and a statement after it on its line goes to a line
of its own, as in [ER diagrams](./er.md#statements-one-per-line) and
[Gantt charts](./gantt.md#statements-one-per-line);
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form (see [Statements one per line](#statements-one-per-line)). Prettier
drops spaces and tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them when
they end the header line.

[fixture: header/header-only] [fixture: header/trailing-whitespace-dropped]
[fixture: header/comment-after-the-header] [fixture:
header/comment-glued-to-the-header] [fixture: header/directive-after-the-header]
[fixture: header/directive-glued-to-the-header] [fixture:
header/unclosed-directive-kept] [fixture:
statements-one-per-line/header-then-axis]

Input
([header/comment-after-the-header-input.mmd](../tests/fixtures/quadrant/header/comment-after-the-header-input.mmd)):

```mmd
quadrantChart %% c
title T
```

Output
([header/comment-after-the-header-output.mmd](../tests/fixtures/quadrant/header/comment-after-the-header-output.mmd)):

```mmd
quadrantChart %% c
  title T
```

### Keywords and texts

The keyword of a statement and its text are separated by one space. A run of
whitespace becomes one space, and a keyword that touches its text or string gets
one: `x-axisL --> R` is printed `x-axis L --> R`, `quadrant-3C` is printed
`quadrant-3 C`, `title-x` is printed `title -x`, and `title"T"` is printed
`title "T"`. Whitespace between them is not in the Db;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and its text, as Prettier prints `return  x`
as `return x;`: `x-axisL --> R` and `x-axis L --> R` are the same axis, and
`quadrant-10 A` is the quadrant 1 with the text `0 A`, the same as
`quadrant-1 0 A`, which the printed space shows. A space marks where the text
starts, which a keyword glued to its text hides.

[fixture: keywords-and-texts/title-spaces] [fixture:
keywords-and-texts/title-tab] [fixture: keywords-and-texts/axis-keyword-spaces]
[fixture: keywords-and-texts/quadrant-keyword-spaces] [fixture:
keywords-and-texts/keyword-touching-spaced] [fixture:
keywords-and-texts/string-touching-spaced] [fixture:
keywords-and-texts/quadrant-ten-spaced] [fixture:
keywords-and-texts/word-after-title-keyword-is-a-point-name] [fixture:
keywords-and-texts/inner-runs-of-a-title-collapsed]

A directive between the keyword and its text is placed as under
[Directives](#directives).

[fixture: keywords-and-texts/directive-beside-keyword]

A U+2028 or U+2029 right after an axis or quadrant keyword is the first
character of the text, and is left out at its start (see
[Line separators](#line-separators)), so the keyword and the text stand one
space apart, as after `title`, where one is printed as one space, as one before
a word or a mark is (see [Line separators](./sequence.md#line-separators)).

[test: U+2028 between an axis keyword and its text] [test: U+2029 between a
quadrant keyword and its text] [test: U+2028 after a title keyword]

The whitespace inside a text is in the Db, and a run of spaces and tabs in it is
printed as one space: `quadrant-1 a    b` has the text `a    b` and is printed
`quadrant-1 a b`, and a tab between two words is a space; a form feed is no
space or tab, and stays. The whitespace at the ends of a text is dropped. Where
spaces and tabs stand at the end of a line,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them, as
Prettier does. A string and the words after it keep the whitespace between them,
as `"a" b` is the text `a b` and `"a"b` the text `ab`.

[fixture: keywords-and-texts/inner-runs-collapsed] [fixture:
keywords-and-texts/whitespace-at-the-ends-dropped] [fixture:
keywords-and-texts/string-then-text-whitespace-kept] [fixture:
keywords-and-texts/inner-runs-of-a-title-collapsed]

Input
([keywords-and-texts/title-spaces-input.mmd](../tests/fixtures/quadrant/keywords-and-texts/title-spaces-input.mmd)):

```mmd
quadrantChart
title    T
```

Output
([keywords-and-texts/title-spaces-output.mmd](../tests/fixtures/quadrant/keywords-and-texts/title-spaces-output.mmd)):

```mmd
quadrantChart
  title T
```

Input
([keywords-and-texts/keyword-touching-spaced-input.mmd](../tests/fixtures/quadrant/keywords-and-texts/keyword-touching-spaced-input.mmd)):

```mmd
quadrantChart
x-axisL --> R
quadrant-3C
title-x
```

Output
([keywords-and-texts/keyword-touching-spaced-output.mmd](../tests/fixtures/quadrant/keywords-and-texts/keyword-touching-spaced-output.mmd)):

```mmd
quadrantChart
  x-axis L --> R
  quadrant-3 C
  title -x
```

### Axes

The arrow of an axis has one space before it and one after it:
`x-axis Low Reach --> High Reach`, also where it was written touching
(`Low Reach-->High Reach`) or with more whitespace. mermaid.js reads the arrow
the same with or without the whitespace around it, so the form is a choice: one
space is the form that its documentation uses, and it shows where the first text
ends, which the whitespace inside the texts (see
[Keywords and texts](#keywords-and-texts)) would otherwise hide. The arrow is
printed `-->` whatever its length (`--->` is `-->`): the length is not in the
Db, and an axis with no second text holds the same text with `--->` and with
`-->`. In the recorded pairs, which shorten arrows of three to six dashes, with
a second text and without one, the
[versions that count for quadrant charts](./compatibility.md#versions-of-mermaidjs-that-count)
draw the same figure (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The documentation of mermaid.js writes `-->` six times and no longer arrow.

[fixture: axes/arrow-touching] [fixture: axes/arrow-with-more-whitespace]
[fixture: axes/arrow-touching-on-one-side] [fixture: axes/arrow-length-shortest]
[fixture: axes/text-inner-runs-collapsed] [fixture: axes/strings] [fixture:
axes/markdown-string] [fixture: axes/axis-only-one-text]

An axis with the arrow and no second text, as in `x-axis L -->`, is printed with
the arrow, after one space: removing the arrow changes the drawing (the text of
the left end is `L` and the arrow character), so the arrow is not dropped.

[fixture: axes/arrow-only]

Input
([axes/arrow-touching-input.mmd](../tests/fixtures/quadrant/axes/arrow-touching-input.mmd)):

```mmd
quadrantChart
x-axis Low Reach-->High Reach
y-axis B-->T
```

Output
([axes/arrow-touching-output.mmd](../tests/fixtures/quadrant/axes/arrow-touching-output.mmd)):

```mmd
quadrantChart
  x-axis Low Reach --> High Reach
  y-axis B --> T
```

Input
([axes/arrow-only-input.mmd](../tests/fixtures/quadrant/axes/arrow-only-input.mmd)):

```mmd
quadrantChart
x-axis L-->
y-axis B   -->
```

Output
([axes/arrow-only-output.mmd](../tests/fixtures/quadrant/axes/arrow-only-output.mmd)):

```mmd
quadrantChart
  x-axis L -->
  y-axis B -->
```

### Points

A point is printed as `Name: [x, y]`: the `:` touches the name, the `[` has one
space before it, there is no space after the `[` or before the `]`, and the
comma has no space before it and one after it. For spaces and tabs, the brackets
and comma follow [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark):
Prettier prints JavaScript `x = [ 1 ,2 ];` as `x = [1, 2];`. The `:::` of a
class touches the name before it, whatever whitespace was written there, and the
class name touches the `:::` (`A:::c1: [0.3, 0.6]`): the class is a part of how
the line names one point, a colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). The `:`
touches the class name, whatever whitespace was written before it, as the
following sentences say. The coordinates are printed in the shortest form
(`0.30` is printed `0.3`, see
[Numbers in the shortest form](./compatibility.md#numbers-in-the-shortest-form)),
and the whitespace at their ends is dropped. The name before the `:` is a text
like any other: the whitespace at its ends is dropped, and a run of spaces and
tabs inside it is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Each line adds a point, so the colon is not the colon of a key, and the examples
in the documentation of mermaid.js decide the whitespace before it (step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)): of the
examples that write a space after the colon, 9 write no space before it and none
writes one (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)),
as in `Campaign A: [0.3, 0.6]` and `Campaign B:::class1: [0.8, 0.1]`.

[corpus fixture: quadrant/gram-class-spaces-around-marker] [fixture:
points/colon-touches-the-name] [fixture: points/spaces-inside-the-brackets]
[fixture: points/name-whitespace-at-the-ends-dropped] [fixture:
points/name-inner-runs-collapsed] [fixture: points/string-names] [fixture:
points/class-name] [fixture: points/coordinates-shortest-form] [fixture:
points/trailing-whitespace-dropped]

mermaid.js reads the line breaks inside a point as whitespace, around the `:`,
after the `[`, around the comma, and before the `]`, and before the `:` when a
whitespace character comes first. A point written over several lines is printed
on one line, where the line break is whitespace to the lexer, so that each
statement is on one line; a point with a comment line, or a directive that
starts a line, in it is printed with its line breaks and continuation
indentation, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a gap of a kind that Prettier does not have the form that the other diagram
types print for it: [sequence](./sequence.md#multi-line-statements) keeps such
line breaks (see [Multi-line statements](#multi-line-statements)).

[fixture: points/line-breaks-joined] [fixture:
points/line-break-with-a-comment-line-kept] [fixture:
points/line-break-with-a-directive-kept] [fixture:
points/comment-and-empty-line-kept] [fixture:
multi-line-statements/point-over-lines-joined] [fixture:
multi-line-statements/name-then-colon-on-the-next-line-joined]

Input
([points/colon-touches-the-name-input.mmd](../tests/fixtures/quadrant/points/colon-touches-the-name-input.mmd)):

```mmd
quadrantChart
Campaign A:[0.3,0.6]
B : [ 0.1 , 0.2 ]
```

Output
([points/colon-touches-the-name-output.mmd](../tests/fixtures/quadrant/points/colon-touches-the-name-output.mmd)):

```mmd
quadrantChart
  Campaign A: [0.3, 0.6]
  B: [0.1, 0.2]
```

Input
([points/class-name-input.mmd](../tests/fixtures/quadrant/points/class-name-input.mmd)):

```mmd
quadrantChart
A :::c1 : [0.3, 0.6]
B:::c2:[0.1,0.2]
C:::C3: [0.1, 0.1]
```

Output
([points/class-name-output.mmd](../tests/fixtures/quadrant/points/class-name-output.mmd)):

```mmd
quadrantChart
  A:::c1: [0.3, 0.6]
  B:::c2: [0.1, 0.2]
  C:::C3: [0.1, 0.1]
```

### Styles

The styles of a point stand after its `]`, after one space, also where they were
written touching (`]radius:9`) or after more whitespace. The styles are
separated by a comma with no space before it and one after it
(`radius: 9, color: #f00`), and the whitespace at the ends of the last one is
dropped. In an ordinary style, the first `:` touches its name and has one space
before the value: `radius :  10` becomes `radius: 10`. Replace only ASCII spaces
and tabs next to that colon; keep the value's spelling, and print a color as
under [Colors](#colors). This gives point and class styles the form that
Prettier prints after a key, without changing their Db. The number of `radius`
has no zero at the start of its integer part (`radius :  0010` is printed
`radius: 10`, see
[Numbers in the shortest form](./compatibility.md#numbers-in-the-shortest-form)).
A value that is no plain number (`002px` in `stroke-width:002px`) stays as
written.

[fixture: styles/style-colon-padding] [fixture: styles/style-colon-tab-padding]

A directive beside that colon stands as
[Directives between tokens](./compatibility.md#directives-between-tokens) says,
touching both sides before the colon and between two spaces after it:
`radius %%{wrap}%%:  10` is printed `radius%%{wrap}%%: 10`, and
`color:%%{wrap}%% #f00` is printed `color: %%{wrap}%% #f00`. A directive inside
the name or the value stays where it stands.

Keep a style's interior as written when it contains a comment, or whitespace
other than ASCII spaces and tabs, a semicolon, or a second colon outside its
directives. The allowed suffix after a second colon is not interpreted. These
guards take precedence over colon spacing. Where the line rule of mermaid.js
reads a gap beside the colon
([Statements one per line](#statements-one-per-line)), the gap keeps whether it
holds whitespace: a run of spaces and tabs is printed as one space. Where such a
gap holds a directive, the style keeps its interior as written, since the form
beside a directive adds or removes whitespace there. The guard of a second colon
keeps what mermaid.js draws: the point
`A: [0.3, 0.6] radius :  10: keep  suffix,color:#AbC: ignored`, formatted like a
style with one colon, draws another figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: styles/style-extra-colon-kept] [fixture:
styles/style-directive-colon-gaps] [fixture:
styles/style-directive-with-a-semicolon] [fixture:
styles/style-after-the-last-semicolon] [fixture:
styles/style-colon-read-by-line-rule] [fixture:
styles/style-directive-read-by-line-rule-kept] [fixture:
styles/styles-after-one-space] [fixture: styles/comma-after-one-space] [fixture:
styles/style-text-as-written]

`classDef` is followed by one space, the name of the class, one space, and the
styles, which are laid out as those of a point. Removing the whitespace after
`classDef` is rejected; the name and the first style are values that follow one
another, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints
one space between them for spaces and tabs, as Prettier prints
`margin: 1px    2px;` as `margin: 1px 2px;`, and more than one space is drawn
the same in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: styles/class-definition] [fixture: styles/class-definition-spaces]
[fixture: styles/class-definition-tabs] [fixture:
styles/class-definition-name-with-a-dash] [fixture:
styles/class-definition-three-styles] [fixture:
styles/class-definition-keyword-case-one-form] [fixture:
styles/class-definition-semicolons-case-one-form] [fixture:
styles/class-definition-with-an-ignored-semicolon] [fixture:
styles/class-definition-space-before-the-comma-dropped]

mermaid.js reads the name after `classDef` after exactly one whitespace
character, and a space on each side of a directive would leave two: mermaid.js
rejects `classDef %%{init: {}}%% c1 color: #f00` in every version that counts,
and 10.9.8 rejects the form with the touching directive too (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A directive between `classDef` and the name therefore stands after the one space
and touches the name (`classDef%%{init: {}}%% c1 color:#f00` is printed
`classDef %%{init: {}}%%c1 color: #f00`), and a directive between the name and
the first style has a space on each side, as under
[Directives](./flowchart.md#directives).

[fixture: directives/class-def-name-one-space]

Input
([styles/styles-after-one-space-input.mmd](../tests/fixtures/quadrant/styles/styles-after-one-space-input.mmd)):

```mmd
quadrantChart
A: [0.3, 0.6]radius: 9, color: #f00
B: [0.1, 0.2]     radius: 5
```

Output
([styles/styles-after-one-space-output.mmd](../tests/fixtures/quadrant/styles/styles-after-one-space-output.mmd)):

```mmd
quadrantChart
  A: [0.3, 0.6] radius: 9, color: #f00
  B: [0.1, 0.2] radius: 5
```

Input
([styles/class-definition-spaces-input.mmd](../tests/fixtures/quadrant/styles/class-definition-spaces-input.mmd)):

```mmd
quadrantChart
classDef c1    radius: 5,color: #f00
```

Output
([styles/class-definition-spaces-output.mmd](../tests/fixtures/quadrant/styles/class-definition-spaces-output.mmd)):

```mmd
quadrantChart
  classDef c1 radius: 5, color: #f00
```

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `A: [0.3, 0.6] color: #FF3300` is printed `A: [0.3, 0.6] color: #ff3300`.
The colors in the `color` and the `stroke-color` of a point and of a `classDef`
statement of a quadrant chart are printed so. A color is a `#` and 3, 4, 6, or 8
hexadecimal digits that stand alone in the value of a style; it is never
shortened, and a text that is no color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-in-lower-case]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill] [fixture:
colors/colors-kept-where-css-reads-stroke] [fixture:
colors/colors-in-lower-case-where-css-reads-style]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/quadrant/colors/colors-in-lower-case-input.mmd)):

```mmd
quadrantChart
x-axis L --> R
y-axis L --> H
quadrant-1 Q1
P: [0.3, 0.6] radius: 12, color: #FF3300, stroke-color: #ABCDEF
Q:::c1: [0.6, 0.3]
classDef c1 color: #DEADBE, stroke-color: #C0FFEE
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/quadrant/colors/colors-in-lower-case-output.mmd)):

```mmd
quadrantChart
  x-axis L --> R
  y-axis L --> H
  quadrant-1 Q1
  P: [0.3, 0.6] radius: 12, color: #ff3300, stroke-color: #abcdef
  Q:::c1: [0.6, 0.3]
  classDef c1 color: #deadbe, stroke-color: #c0ffee
```

### Quotes

The text of an axis, of a quadrant, and of a point in quotes is printed without
them where it is plain, as the examples in the documentation of mermaid.js write
it (see [The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`quadrant-1 "A"` is printed `quadrant-1 A`. A text is plain where it is words of
ASCII letters, digits, `_`, and `-`, with one space between them, that do not
start with a `-`, and where the lexer reads no keyword at the start of a run of
letters: `"a1b"` is printed `a1b`, and `"x_1"` is printed `x_1`, while
`"my-title"` and `"my-x-axis"` stay in quotes. A `;` that follows the text on
its line is dropped with the line break that replaces it, and the text loses its
quotes as it does without the `;`: `quadrant-1 "A";` is printed `quadrant-1 A`.

[fixture: quotes/texts-before-a-semicolon] [fixture:
quotes/texts-that-need-quotes] [fixture:
quotes/texts-with-digits-and-marks-without-quotes]

The text of a point that holds a closed directive loses its quotes too, since
mermaid.js removes the directive before it reads the text: `"x%%{init: {}}%%y"`
is printed `x%%{init: {}}%%y`. A directive at the end of the text touches the
name, as in the string: `"A%%{init: {}}%%"` is printed `A%%{init: {}}%%`.

[fixture: quotes/point-with-a-closed-directive] [fixture:
quotes/point-with-a-directive-at-its-end]

Directives that touch one another at an end of such a text of a point, an axis,
or a quadrant are printed as without the quotes: with one space between them
where the first of them stands after a space in the output or starts its line
(see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)).
`x-axis "%%{x}%%%%{y}%%A"` is printed `x-axis %%{x}%% %%{y}%% A` and
`x-axis "A%%{x}%%%%{y}%%"` is printed `x-axis A %%{x}%% %%{y}%%`, while the
point `"D%%{x}%%%%{y}%%": [0.1, 0.2]` is printed `D%%{x}%%%%{y}%%: [0.1, 0.2]`.

[fixture: quotes/points-and-axes-with-touching-directives]

Any other string and a markdown string are printed as written: their quotes and
their text, with a run of spaces and tabs inside them printed as one space,
unless the string holds a line break, which keeps the whole string as written
(see [Multi-line values](#multi-line-values)). Removing the quotes from a
markdown string, as in ``quadrant-1 "`a`" b``, changes the drawing, since the
text is then no markdown string. A string can hold what a text without quotes
cannot (`"a: b"` has a colon, which a text without quotes is rejected for), so
the quotes of such a text stay, and a quote is never added.

[fixture: quotes/strings-runs-collapsed] [fixture:
quotes/string-that-needs-quotes-runs-collapsed] [fixture:
quotes/markdown-string-runs-collapsed] [fixture:
quotes/plain-texts-without-quotes] [fixture:
quotes/texts-with-hyphens-without-quotes] [fixture:
quotes/texts-that-need-quotes] [fixture: quotes/quotes-not-added] [fixture:
quotes/keywords-and-arrows-in-strings] [fixture: quotes/markdown-strings]
[fixture: quotes/string-with-a-comment-mark]

Input
([quotes/plain-texts-without-quotes-input.mmd](../tests/fixtures/quadrant/quotes/plain-texts-without-quotes-input.mmd)):

```mmd
quadrantChart
x-axis "Low Reach" --> "High Reach"
y-axis "Low" --> "High"
quadrant-1 "We should expand"
quadrant-2 "Need to promote"
"Campaign A": [0.3, 0.6]
"Q1 results": [0.5, 0.5]
```

Output
([quotes/plain-texts-without-quotes-output.mmd](../tests/fixtures/quadrant/quotes/plain-texts-without-quotes-output.mmd)):

```mmd
quadrantChart
  x-axis Low Reach --> High Reach
  y-axis Low --> High
  quadrant-1 We should expand
  quadrant-2 Need to promote
  Campaign A: [0.3, 0.6]
  Q1 results: [0.5, 0.5]
```

Input
([quotes/texts-with-hyphens-without-quotes-input.mmd](../tests/fixtures/quadrant/quotes/texts-with-hyphens-without-quotes-input.mmd)):

```mmd
quadrantChart
x-axis "Low-Reach" --> "High-Reach"
y-axis "low-value" --> "high-value2"
quadrant-1 "We-should expand"
"my-point": [0.3, 0.6]
```

Output
([quotes/texts-with-hyphens-without-quotes-output.mmd](../tests/fixtures/quadrant/quotes/texts-with-hyphens-without-quotes-output.mmd)):

```mmd
quadrantChart
  x-axis Low-Reach --> High-Reach
  y-axis low-value --> high-value2
  quadrant-1 We-should expand
  my-point: [0.3, 0.6]
```

### Titles and accessibility statements

A `title` is printed as the keyword and its text, after one space, whatever
whitespace separates them (a tab too). The text is the rest of the line without
the whitespace at its ends, and a run of spaces and tabs inside it is printed as
one space. A `title` with no text is printed as the keyword alone. With no text
after `title`, the spaces and tabs after the keyword stand at the end of the
line. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them,
leaving the keyword alone. `;`, `#`, `%%`, quotes, and keywords in a title are
characters of it.

[fixture: titles-and-accessibility-statements/title-text] [fixture:
titles-and-accessibility-statements/title-without-text] [fixture:
titles-and-accessibility-statements/title-with-special-characters] [fixture:
titles-and-accessibility-statements/title-keyword-case]

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it, as in the other diagrams (see
[Accessibility statements](./xychart.md#accessibility-statements)). The text has
no whitespace at its ends. A run of spaces and tabs inside the text of an
`accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle` stays as written, since every version that counts
draws the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
the Db keeps both. A text written on a later line, a colon written on a later
line than the keyword, and whitespace before the colon are printed on one line:
the line breaks are whitespace to the lexer, and the text of the statement is
the same.

[fixture: titles-and-accessibility-statements/colon-touches-keyword] [fixture:
titles-and-accessibility-statements/colon-without-space-after] [fixture:
titles-and-accessibility-statements/text-whitespace-dropped] [fixture:
titles-and-accessibility-statements/text-inner-whitespace-kept] [fixture:
titles-and-accessibility-statements/text-on-the-next-line-joined] [fixture:
titles-and-accessibility-statements/colon-on-the-next-line-joined] [fixture:
titles-and-accessibility-statements/text-that-looks-like-a-statement] [fixture:
titles-and-accessibility-statements/acctitle-runs-kept] [test: quadrant accTitle
runs beside U+2028, U+2029, and U+00A0]

A block on one line follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: titles-and-accessibility-statements/block-text-on-the-opening-line]

In a block with a text over several lines, indent the body one level inside the
line that holds the `{`: mermaid.js discards indentation after LF from the
description. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
this level: mermaid.js reads these lines without their indentation, so they are
lines inside a block, one level deeper than the line that opens it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. A separate `}` stands at the
level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block. A block that is not closed makes the input rejected, so
it is not printed.

[fixture: titles-and-accessibility-statements/block-lines-kept] [fixture:
titles-and-accessibility-statements/block-closing-brace-at-the-level-of-the-statement]
[fixture:
titles-and-accessibility-statements/block-comment-and-empty-lines-at-the-ends-dropped]
[fixture: titles-and-accessibility-statements/directive-around-colon-and-braces]
[fixture: multi-line-values/blank-line-run-collapsed] [fixture:
multi-line-values/blank-lines-at-the-end-dropped]

Input
([titles-and-accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
quadrantChart
accTitle : T
accDescr  :  d
```

Output
([titles-and-accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
quadrantChart
  accTitle: T
  accDescr: d
```

Input
([titles-and-accessibility-statements/text-on-the-next-line-joined-input.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/text-on-the-next-line-joined-input.mmd)):

```mmd
quadrantChart
accTitle:
T
accDescr:

  d
```

Output
([titles-and-accessibility-statements/text-on-the-next-line-joined-output.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/text-on-the-next-line-joined-output.mmd)):

```mmd
quadrantChart
  accTitle: T
  accDescr: d
```

Input
([titles-and-accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/block-lines-kept-input.mmd)):

```mmd
quadrantChart
accDescr {
   a
  b
}
```

Output
([titles-and-accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/block-lines-kept-output.mmd)):

```mmd
quadrantChart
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

[fixture: empty-description-blocks/empty-whitespace-interiors] [test: quadrant
Unicode and tab interiors]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. A directive that touches both braces of such a block stays touching
them. That is the form that rule 1 gives a comment alone in braces, as Prettier
prints `x = {  /*c*/  };` as `x = {/*c*/};` (see
[The whitespace beside a mark](./printed-form.md#1-the-whitespace-beside-a-mark)).
The block stands on a line of its own, also after the header and after another
statement, where the grammar takes it: mermaid.js reads it as nothing wherever
it stands, and the grammar takes it where a statement starts and after the last
unit of a statement. A block on one line that holds only directives has no space
inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: quadrant/empty-description-blocks/empty-block-directive-braces]
[fixture: empty-description-blocks/inner-whitespace-collapsed] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/blank-lines-inside] [fixture:
empty-description-blocks/with-directive-or-comment-line-kept] [fixture:
empty-description-blocks/directive-line-kept] [fixture:
empty-description-blocks/between-two-statements]

Input
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/quadrant/empty-description-blocks/touching-kept-input.mmd)):

```mmd
quadrantChart
accDescr{}
accDescr {}
accDescr{ }
```

Output
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/quadrant/empty-description-blocks/touching-kept-output.mmd)):

```mmd
quadrantChart
  accDescr {}
  accDescr {}
  accDescr {}
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer: inside a point, around its `:`,
after its `[`, around its comma, and before its `]`, and after `accTitle:` and
`accDescr:`. The line break is replaced by one space, and the whitespace at the
end of the line goes with it. A line that ends in whitespace is invisible, and a
statement that goes on to the next line because of it is easy to miss, so the
printer does not keep it; the same rule joins the lines of a statement in the
other diagrams (see
[Multi-line statements](./xychart.md#multi-line-statements)).

[fixture: multi-line-statements/point-over-lines-joined] [fixture:
multi-line-statements/name-then-colon-on-the-next-line-joined] [fixture:
multi-line-statements/point-with-styles-over-lines-joined]

The spaces and tabs at the end of a line after a `:`, a `[`, or a `,` are left
out, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) says. Those
after a name stay: mermaid.js rejects a name that the line break touches. A name
that ends in one of these marks keeps them too.

[fixture: multi-line-statements/comment-line-inside-kept] [fixture:
multi-line-statements/semicolon-joining-changes-kept] [fixture:
multi-line-statements/comma-name-before-a-comment-kept]

In points and accessibility line statements, keep the line breaks beside
comments and beside directives that start a line, join a line break after a
directive that ends a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
and align later structural parts and standalone trivia one continuation level
inside the statement.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. Preserve each first gap-line tail and complete directive
interiors; multiline names and other value ranges stay whole. A line break next
to a comment or a directive stays, and so does the whitespace before it where
the paragraph above does not leave it out, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
[sequence](./sequence.md#multi-line-statements) keeps the whitespace before the
first line break of each gap, which can make mermaid.js read later lines as part
of the same statement. In some places another rule also keeps the layout as
written (where moving a line changes what mermaid.js draws, where it makes
mermaid.js reject the text, and the like). Where mermaid.js draws the same and
only the Db holds the text with its whitespace, the layout is kept as written
unless a kind of exception covers the change. A directive whose lines after the
first start with `*` is the exception: the spaces at the start of those lines
change, as [Directives](./flowchart.md#directives) says.

[fixture: multi-line-statements/point-trivia-with-multiline-label] [fixture:
multi-line-statements/accessibility-trivia-continuations]

A line break inside a directive is a part of the directive. Where the only line
breaks of another statement are inside directives, the directives keep their
lines and the rest of the statement is printed as on one line: a directive over
several lines between `color:` and `#f00` of a `classDef` leaves
`color: %%{…}%% #f00`, with the lines of the directive as written. Another
statement with a comment, or with a directive and a line break outside its
directives, keeps its layout. Joining comment regions keep the original layout
too. In a point and in an accessibility statement, a line break stays where
joining it, with one space or with nothing, could change which `;` the line rule
ignores, and where a `;` ends the last line; any other line break is joined as
usual, also in a statement that holds a `;`. Any other statement over several
lines is kept as written when a line break of it stays. The same decision
applies to a `;` in another statement on its final line (see
[Statements one per line](#statements-one-per-line)). The form
`style \n: [0.2, 0.7]; title x:#y;` (with `\n` for a line break) stays instead
of `  style: [0.2, 0.7]; title x:#y;`, since every version of mermaid.js that
counts draws different title text for the latter (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/semicolon-joining-changes-kept] [fixture:
multi-line-statements/comment-line-inside-kept] [fixture:
multi-line-statements/directive-inside-kept] [fixture:
multi-line-statements/directive-over-lines-in-class-definition] [fixture:
multi-line-statements/directive-over-lines-in-title]

A `;` alone does not prevent joining.

[fixture: multi-line-statements/semicolon-on-the-last-line-joined]

The name of a class of `classDef` that goes on across a joining comment region
keeps the statement as written too: `classDef A`, U+2028, `%% c`, and a line
`Bar color: #ff0000` are the class `A`, U+2028, `Bar`. Only the first line is
indented, and a statement after it is printed on a line of its own. The form
`classDef A\u2028%% c\nBar color: #ff0000` (with `\u2028` for U+2028 and `\n`
for a line break) stays instead of
`  classDef A\u2028%% c\n  Bar color: #ff0000`, since some of the versions that
count reject the latter (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: a comment line after U+2028 inside the name of a class] [test: a comment
line after U+2029 inside the name of a class] [test: a comment line after a
U+2028 that starts the name of a class] [test: two comment lines after U+2028
inside the name of a class] [test: a comment line after U+2028 inside the name
of a class, and a point after it]

What the line holds and where it ends follow
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029).
Where it ends before the styles, the `classDef` is incomplete, and the input is
rejected. A `;` that the line rule ignores on the line after the comment line
(`style color:#f00;`) is dropped, as at the end of any line.

[test: no semicolon that the line rule ignores, after a comment line after
U+2028 inside the name of a class]

### Multi-line values

A string that holds a line break keeps its line breaks and its whitespace, runs
of spaces and tabs included, which are part of its value (see
[Quotes](#quotes)). Description-body lines align one step inside the line that
holds the `{`; Mermaid discards their indentation after LF.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. Print the lines of an
`accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. The spaces and tabs at the end of an inner line of an `accDescr` block
are dropped (see
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)),
except on a line that a comment line after U+2028 or U+2029 joins to the line
before it, which keeps them unless only whitespace follows up to a `}` on a line
of its own (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[fixture: multi-line-values/description-block-inner-line-trailing-spaces-kept]
[fixture: multi-line-values/string-with-line-breaks-kept] [fixture:
multi-line-values/string-with-line-break-runs-kept] [fixture:
multi-line-values/markdown-string-with-line-break-runs-kept] [fixture:
multi-line-values/description-block-lines-kept] [fixture:
multi-line-values/comment-line-inside-a-block-kept]

Input
([multi-line-values/string-with-line-breaks-kept-input.mmd](../tests/fixtures/quadrant/multi-line-values/string-with-line-breaks-kept-input.mmd)):

```mmd
quadrantChart
x-axis "a
   b"
quadrant-1 A
```

Output
([multi-line-values/string-with-line-breaks-kept-output.mmd](../tests/fixtures/quadrant/multi-line-values/string-with-line-breaks-kept-output.mmd)):

```mmd
quadrantChart
  x-axis "a
   b"
  quadrant-1 A
```

Input
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/quadrant/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
quadrantChart
accDescr {
  a
    b
}
```

Output
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/quadrant/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
quadrantChart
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

[test: accessibility blocks: quadrant runs before an ignored semicolon that text
follows] [test: accessibility blocks: quadrant runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: quadrant runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
quadrant no-break space before a comment line stays] [test: accessibility
blocks: quadrant no-break space before a directive line after text stays] [test:
accessibility blocks: quadrant no-break space in a block printed with the colon
is left out] [test: accessibility blocks: quadrant no-break space on the line of
the brace before a comment line] [fixture:
multi-line-values/block-run-before-ignored-semicolon] [fixture:
multi-line-values/description-block-inner-line-trailing-spaces-kept] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: quadrant no-break-space-at-line-ends] [test: accessibility blocks:
quadrant no-break-space-before-brace-one-space] [test: accessibility blocks:
quadrant line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: quadrant line-separator-after-the-opening-brace] [test: accessibility
blocks: quadrant whitespace-before-line-separators-kept] [test: accessibility
blocks: quadrant whitespace-at-the-end-of-the-text] [test: accessibility blocks:
quadrant line joined by a comment line keeps its spaces] [test: accessibility
blocks: quadrant line joined by a comment line before the brace]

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

### Keyword case

The keywords `title`, `x-axis`, `y-axis`, `accTitle`, `accDescr`, and
`quadrant-1` to `quadrant-4` are printed in the case that the examples in the
documentation of mermaid.js use (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
mermaid.js reads them in any case (`Title` and `X-Axis` start statements), and
the Db is the same. `classDef` is printed in the case written (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)). The name of a
class keeps its case.

[fixture: keyword-case/statement-keywords-one-form] [fixture:
keyword-case/quadrant-3-4-one-form] [fixture:
keyword-case/accessibility-keywords-one-form]

Input
([keyword-case/statement-keywords-one-form-input.mmd](../tests/fixtures/quadrant/keyword-case/statement-keywords-one-form-input.mmd)):

```mmd
quadrantChart
Title T
X-AXIS L
Y-Axis B
Quadrant-1 A
QUADRANT-2 B
```

Output
([keyword-case/statement-keywords-one-form-output.mmd](../tests/fixtures/quadrant/keyword-case/statement-keywords-one-form-output.mmd)):

```mmd
quadrantChart
  title T
  x-axis L
  y-axis B
  quadrant-1 A
  quadrant-2 B
```

### Comments

A comment starts with `%%` where a unit starts and runs to the end of the line.
A comment on a line of its own stands at the level of the statement after it,
and its text and its mark are kept as written: a comment line after the last
statement stays after it, and one before the header stands at the first column.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone comment line inside the diagram body, as Prettier prints the lines
inside a block. A `%%` inside a title, an accessibility text, a description
block, or a string is a character of it, and inside the brackets of a point it
makes the input rejected. The first column reads better than the written
indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/comment-line-at-the-level-of-the-next-statement] [fixture:
comments/comment-line-at-the-end] [fixture:
comments/comment-line-before-the-header] [fixture: comments/comment-line-only]
[fixture: comments/comment-mark-in-an-accessibility-text] [fixture:
comments/comment-lines-and-empty-lines] [fixture: comments/bare-percent-comment]
[fixture:
comments/comment-line-ending-ignored-semicolon-trailing-whitespace-removed]

A comment after a statement stays on the line of the statement.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too. mermaid.js reads a `%%` that touches a
unit of one character together with that character (the known divergence
`comment-takes-character`), so a `%%` stays touching after a label of a quadrant
or of an axis that ends with such a unit: `x-axis L%% c` is rejected,
`quadrant-1 a b%% c` has the text `a`, and `quadrant-1 High%% c` is printed
`quadrant-1 High %% c`. A run of letters or of digits, an arrow, and a string
are longer units. A `%%` also stays touching after an `accDescr` block, where a
space before it is rejected.

[fixture: comments/comment-after-a-statement-spaced] [fixture:
comments/comment-after-a-statement-touching] [fixture:
comments/comment-after-a-longer-unit-touching] [fixture:
comments/comment-glued-to-a-one-character-word-kept] [fixture:
comments/comment-glued-to-a-style-kept] [fixture:
comments/comment-takes-a-character-kept] [fixture:
comments/comment-after-a-description-block]

Input
([comments/comment-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/quadrant/comments/comment-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
quadrantChart
      %% a
title T
%% b
quadrant-1 A
```

Output
([comments/comment-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/quadrant/comments/comment-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
quadrantChart
  %% a
  title T
  %% b
  quadrant-1 A
```

Input
([comments/comment-after-a-statement-spaced-input.mmd](../tests/fixtures/quadrant/comments/comment-after-a-statement-spaced-input.mmd)):

```mmd
quadrantChart
quadrant-1 ab   %% c
A: [0.3, 0.6]  %% d
```

Output
([comments/comment-after-a-statement-spaced-output.mmd](../tests/fixtures/quadrant/comments/comment-after-a-statement-spaced-output.mmd)):

```mmd
quadrantChart
  quadrant-1 ab %% c
  A: [0.3, 0.6] %% d
```

### Directives

Keep directives in their authored gaps. Within a printed line, a directive is
placed as under [Directives](./flowchart.md#directives): the gap is printed as
without the directive, and the directive has a space on each side where the gap
has a space. A directive on a line of its own stands at the level of the
statement after it. A closed directive between two statements on one line stands
on a line of its own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone directive line inside the diagram body, as Prettier prints the lines
inside a block.

[fixture: directives/directive-line-at-the-level-of-the-next-statement]
[fixture: directives/directive-line-before-the-header] [fixture:
directives/directive-after-a-statement-spaced] [fixture:
directives/directive-after-a-statement-touching] [fixture:
directives/directive-between-keyword-and-text] [fixture:
directives/directive-inside-a-text] [fixture:
directives/directive-between-colon-and-bracket] [fixture:
directives/directive-inside-a-coordinate] [fixture:
directives/directive-over-several-lines] [fixture:
directives/directive-and-comment-on-a-line]

The spaces and tabs between a directive and a `title` or a description block
that stays on the line of the header are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: directives/before-header-line-description-block-spaced] [fixture:
directives/before-header-line-title-spaced]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture:
quadrant/directives/directive-between-two-statements-moves-with-the-next]

Input
([directives/directive-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/quadrant/directives/directive-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
quadrantChart
    %%{init: {}}%%
title T
```

Output
([directives/directive-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/quadrant/directives/directive-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
quadrantChart
  %%{init: {}}%%
  title T
```

Input
([directives/directive-between-keyword-and-text-input.mmd](../tests/fixtures/quadrant/directives/directive-between-keyword-and-text-input.mmd)):

```mmd
quadrantChart
quadrant-1 %%{init: {}}%% A
x-axis%%{init: {}}%%L
```

Output
([directives/directive-between-keyword-and-text-output.mmd](../tests/fixtures/quadrant/directives/directive-between-keyword-and-text-output.mmd)):

```mmd
quadrantChart
  quadrant-1 %%{init: {}}%% A
  x-axis %%{init: {}}%% L
```

### Frontmatter YAML

The frontmatter is formatted as YAML by Prettier, as Prettier does for YAML
anywhere ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)); the YAML
of a frontmatter that is no valid YAML stays as written. The title value of the
frontmatter stays as written.

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/title-and-statement] [fixture:
frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/quadrant/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    quadrantChart:
        chartWidth:  400
---
quadrantChart
title X
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/quadrant/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  quadrantChart:
    chartWidth: 400
---
quadrantChart
  title X
```

### Line separators

U+2028 and U+2029 are characters of a word in this diagram type, and so is
U+00A0: they stand inside a text, a name, a title, an accessibility text, and
the name of a class. At the ends of a text or a name they are left out, with the
spaces, tabs, vertical tabs, and form feeds beside them, and so are U+3000 and
U+FEFF. An editor shows such a character in a way that depends on the editor, so
the text reads better without it
([Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)),
and every version that counts that reads the written form draws the same figure.
`quadrant-1 A` followed by U+2028 is printed `quadrant-1 A`, and `x-axis`,
U+2028, and `L --> R` is printed `x-axis L --> R`. One that the
[line rule](../../spec/docs/common.md#style-and-classdef-lines) needs stays, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says: in
`x-axis style`, U+2028, and `--> ":#x;"`, leaving it out would make mermaid.js
read the second text without its `;`.

[test: quadrant: U+2028 that the line rule needs stays before an arrow] [test:
quadrant: U+2028 after a string that the line rule needs stays] [test: quadrant:
U+2029 before spaces that the line rule needs stays] [test: quadrant: U+2028
before a directive that the line rule needs stays]

A text that is nothing but them stays: without it mermaid.js rejects the line,
or, for the second text of an axis, puts an arrow after the first one. One that
goes on with a `-` keeps what stands before the `-`, since a text and a name
cannot start with `-`, and loses them at its end as any other: of `quadrant-1`,
a space, U+2028, `-A`, and U+2028, only the last U+2028 is left out. A directive
that only such characters part from the start of a text or a name, or from the
end of a text that ends its statement, is printed apart from them:
`quadrant-1 %%{x}%%`, U+2028, and `A` is printed `quadrant-1 %%{x}%% A`. Whether
a run of spaces and tabs is one space is read without what is left out:
`quadrant-1 A  B %%{x}%%` followed by U+2028 is printed
`quadrant-1 A B %%{x}%%`. On a line whose end a `;` decides
([A line that a `;` ends](./compatibility.md#a-line-that-a--ends)), which is
printed as written, these characters stay. What follows a text is printed as
after any text. A `;` at the end of a line is dropped, so `quadrant-1 A`,
U+2028, and `;` is printed `quadrant-1 A`, and a comment after a U+2028 or
U+2029 goes to a line of its own, since mermaid.js removes the character with
the comment. The text of an axis that has the arrow and no second text keeps
them at its end: mermaid.js puts an arrow after that text, so they stand inside
what is drawn, and `x-axis A`, U+00A0, and `-->` without the U+00A0 draws
another text in every version that counts. The characters between the quotes of
a string stay as written, and those that follow a string are left out as those
at the end of a text are, so `quadrant-1 "A"` followed by U+2028 is printed
`quadrant-1 A`. One inside a text stays since
[a whitespace character inside a text](./printed-form.md#a-text-that-the-tree-holds-whole)
is printed as written, and a run of spaces and tabs beside it is printed as one
space, as any other run is (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A title and an accessibility text drop them at their ends (for the text of a
description block, see
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)),
one at the start of a title or of an accessibility text that text follows stands
in the gap after the keyword, which is printed as one space (`title`, a space,
U+2028, and `T` is printed `title T`), one that a directive and then text follow
stays, and a title of directives only loses one where the U+2028 or U+2029
touches the directive and nothing follows it (`title`, a space, U+2028, and
`%%{x}%%` is printed `title %%{x}%%` where a statement follows the title
directly or the text ends after it). Dropping it there removes an invisible
line-separator character before a directive with no title text for it to
separate. A gap that holds one is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are. Every version that counts draws a U+2028 between two words as a character
of the text: `quadrant-1 a `, U+2028, and `b` is drawn wider than
`quadrant-1 a b` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: U+2028 between the words of a text] [test: U+2029 between the words of a
text] [test: U+2028 at the end of a text] [test: U+2028 between a statement and
the next] [test: U+2028 between the words of a title] [test: U+2028 after a
title keyword] [test: U+2028 at the end of a title] [test: U+2028 in the name of
a point] [test: U+2028 in an accessibility text] [test: U+2028 in a string]
[test: U+2028 around the arrow of an axis] [test: U+2028 in the name of a class]
[test: U+2028 at the start of a title] [test: U+2029 at the start of a title]
[test: U+2028 before the directive of a title of directives only] [test: U+2029
before the directive of a title of directives only] [test: a whitespace
character that is no space or tab at the start of a title, in each group] [test:
a whitespace character that is no space or tab at the start and at the end of an
accessibility line, in each group]

[test: U+2028 before the directive of a title of directives only at the end of
the text] [test: U+2029 before the directive of a title of directives only at
the end of the text]

[test: U+2028 at the end of the name of a point] [test: U+2029 at the start of
the name of a point] [test: U+2028 at the start of a text] [test: U+2029 and
spaces at the end of a text] [test: U+2028 before a class mark of a point]
[test: U+2028 at the end of a text before a directive and a U+2028] [test:
U+2028 on both sides of a directive at the start of a text] [test: U+2028
between a directive and a text] [test: U+00A0 before the arrow of an axis
without a second text] [test: a form feed and U+2028 at the start of a text]
[test: a vertical tab between two U+2028 at the end of a text] [test: U+2028 and
a vertical tab at the start of the name of a point] [test: a vertical tab
between two U+00A0 after a text in quotes] [test: a form feed between two U+2028
before the arrow of an axis with two texts] [test: U+00A0 before a long arrow of
an axis without a second text] [test: U+00A0 before a longer arrow of the y-axis
without a second text] [test: U+2028 on both sides of a `-` text] [test: U+2028
after a name that starts with a `-`] [test: a directive and U+2028 before a `-`
text that U+2028 ends] [test: two spaces in a text that a directive and U+2028
end] [test: two spaces in a string that a directive and U+2028 follow] [test: a
string before a directive that holds a quote and U+2028] [test: two spaces in
both texts of an axis before a directive and U+2028] [test: two spaces in a `-`
text that a directive and U+2028 end] [test: U+2028 after a text on a line that
keeps its statements together] [test: U+2028 at the end of the x-axis before a
comment at the end of the text] [test: U+2029 at the end of the x-axis before a
comment at the end of the text] [test: U+2028 at the end of a text on a line
that a semicolon keeps together] [test: U+2028 alone as a text] [test: U+2028
alone as the second text of an axis] [test: U+2028 at the end of a text before a
comment] [test: U+2028 at the end of a text before a directive] [test: U+2028
after a directive that touches a text] [test: U+00A0 and a semicolon after a
directive that touches a text] [test: U+00A0 after the directives that touch the
texts of an axis] [test: U+00A0 after a directive that touches the name of a
point] [test: U+2028 at the end of a text before a semicolon] [test: spaces
before U+2028 between the words of a text] [test: spaces around U+00A0 between
the words of a text] [test: spaces before U+2028 in a string] [test: spaces
before U+2028 in a title] [test: U+3000 and U+FEFF at the ends of a text and a
name] [test: U+2028 after a text in quotes] [test: U+00A0 after the strings of
an axis] [test: U+2028 after a string that needs quotes] [test: U+2028 after a
Markdown string] [test: U+2028 after a text in quotes before a comment] [test:
U+2028 after a text in quotes before a semicolon] [test: U+2028 between the
quotes at the ends of strings] [test: U+2028 before a `-` at the start of a
text] [test: U+FEFF before a `-` at the start of a name] [test: a tab and U+2029
between the words of a text] [test: spaces after U+2028 between the words of a
text] [test: spaces beside U+2028 in a Markdown string] [test: spaces beside
U+2028 and U+2029 in the texts of an axis] [test: spaces beside U+2028 in an
accDescr line]

### Whitespace characters

A space, a tab, a vertical tab, and a form feed are whitespace between units.
Where the printer chooses the whitespace, a run of them becomes one space, as a
run of spaces does, and at the start or the end of a line they are dropped.
Inside a text, a string, and an accessibility text they are characters and stay.
U+00A0, U+3000, and U+FEFF are characters of a word and stay inside a text and a
name, and in the name of a class; at the ends of a text or a name they are left
out (see [Line separators](#line-separators)). The form `quadrant-1 a\u00a0b`
(with `\u00a0` for U+00A0) stays instead of `  quadrant-1 a b`, since every
version that counts draws different text for the latter (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Around the `:`, the brackets, and the comma of a point, however, and around the
colon and the brace of an accessibility statement, mermaid.js reads them as
whitespace, and a space is printed in their place. Every version of mermaid.js
that counts draws the same figure from the whitespace that is printed there as
from them (both texts of the tests below on the colon, the brackets, the comma,
and the brace were drawn in each of them: the SVG was the same, or both were
rejected; see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The whitespace that is printed is the one that [Points](#points) gives for the
`:`, the brackets, and the comma of a point, and that
[Titles and accessibility statements](#titles-and-accessibility-statements) and
[Empty description blocks](#empty-description-blocks) give for the colon and the
brace of an accessibility statement. An accessibility statement gives the
diagram its one title or description, so its colon is the colon of a key.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, no whitespace inside a point's brackets or before its comma, one space
after the comma, and no whitespace before an accessibility colon and one space
after it. The same rule gives one space before the brace that opens a
description block and none inside its empty braces for spaces and tabs. After
the `]` of a point they are not accepted (see
[Line separators](#line-separators)).

[test: U+00A0 between the words of a text] [test: U+3000 between the words of a
text] [test: U+FEFF between the words of a text] [test: a form feed between the
words of a text] [test: U+00A0 at the end of a text] [test: U+00A0 around the
text of a title] [test: U+00A0 before the name of a point] [test: U+00A0 around
the colon and the brackets of a point] [test: U+00A0 inside the brackets of a
point] [test: a form feed after the bracket of a point] [test: U+00A0 around the
colon of accTitle] [test: U+00A0 inside a description block] [test: U+00A0
inside an empty description block] [test: U+00A0 around the arrow of an axis]
[test: U+00A0 in the name of a class]
