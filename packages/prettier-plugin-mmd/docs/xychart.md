# XY chart formatting rules

Japanese version: [xychart.ja.md](./xychart.ja.md)

How prettier-plugin-mmd formats an XY chart. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. An XY chart is a header followed by
statements, which need no separator and may share a line. The rules below set
the whitespace between units of unquoted text.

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
text has one form. Nothing in the grammar forbids indenting a statement (unlike
a sankey diagram). The header, and a comment line before it, stand at the first
column. A header at the first column is easier to find than an indented one.

[fixture: indentation/statements-one-level-deeper] [fixture:
indentation/written-indentation-dropped] [fixture:
indentation/header-leading-whitespace] [fixture: indentation/tab-width-4]
[fixture: indentation/use-tabs] [fixture:
indentation/comment-lines-at-the-level-of-the-next-statement] [fixture:
indentation/comment-before-the-header-at-the-first-column] [fixture:
indentation/description-block-lines-kept]

Input
([indentation/statements-one-level-deeper-input.mmd](../tests/fixtures/xychart/indentation/statements-one-level-deeper-input.mmd)):

```mmd
xychart
title T
   x-axis [a]
 line [1]
```

Output
([indentation/statements-one-level-deeper-output.mmd](../tests/fixtures/xychart/indentation/statements-one-level-deeper-output.mmd)):

```mmd
xychart
  title "T"
  x-axis [a]
  line [1]
```

### Statements one per line

Each statement stands on a line of its own. Nothing separates statements in an
XY chart (diagrams/xychart.md, Diagram and statements), so `title T line [1]`,
`x-axis [a] line [1]`, `line [1]bar [2]`, and a statement after the header on
its line are several statements on one line. They go to lines of their own, as
in the other diagrams (see
[Statements one per line](./flowchart.md#statements-one-per-line)). The
orientation of the header stays on the header's line (see
[Header and orientation](#header-and-orientation)). A closed directive between
two statements on one line stands on a line of its own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
A `;` ends a statement as a line feed does and separates nothing once the
statements are on lines of their own, so it is dropped, also where it stands
first, twice in a row, or last. [Flowchart](./flowchart.md#semicolons) and
[swimlane](./flowchart.md#semicolons) diagrams drop a statement-ending or
standalone top-level `;` too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: statements-one-per-line/header-then-title] [fixture:
statements-one-per-line/header-orientation-then-title] [fixture:
statements-one-per-line/title-then-plot] [fixture:
statements-one-per-line/axis-then-plot] [fixture:
statements-one-per-line/statements-touching] [fixture:
statements-one-per-line/plot-then-accessibility] [fixture:
statements-one-per-line/description-block-then-statement] [fixture:
statements-one-per-line/empty-description-block-then-statement] [fixture:
statements-one-per-line/axis-statements-after-a-title] [fixture:
statements-one-per-line/semicolon-between-statements-dropped] [fixture:
statements-one-per-line/semicolons-at-the-start-twice-and-at-the-end-dropped]
[fixture: statements-one-per-line/semicolon-after-the-header-dropped] [fixture:
statements-one-per-line/semicolon-line-alone-dropped] [fixture:
directives/directive-after-the-header-then-statement] [fixture:
statements-one-per-line/directive-between-two-statements-moves-with-the-next]

A line that holds a `;` outside closed directives that stays and separates no
statements, such as one in a string, keeps its statements and its `;`, as
`x-axis "a;" [b] y-axis c` does, except where it is split at a description block
(see [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept] [fixture:
statements-one-per-line/semicolon-inside-a-directive-split]

A statement is not moved when a `;` of its line is read by the line rule of
mermaid.js: it removes the last `;` of a line that holds `style` or `classDef`,
a later `:`, a `#` after that with no whitespace between them, and a later `;`.
A string or an accessibility text can hold such a line, and moving a statement
away from it, or dropping a `;` from it, changes which `;` is the last, and with
it the text (`title "style:#c;d" line [1];` has another title once its
statements are on lines of their own and the `;` is dropped). The statements of
such a line stay on it, with the whitespace between them formatted as anywhere
else, except the whitespace between a `:` and a later `#`, which keeps whether
it is there (see [Semicolons](./flowchart.md#semicolons)), and the `;` stays as
written (see [A line that a `;` ends](./compatibility.md#a-line-that-a--ends)).
What follows a description block on such a line is the exception, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says. One space
separates a title in quotes from the plot after it on such a line: the closing
quote and the plot keyword already mark where the plot starts, so a wider gap
adds no boundary. When such a line is the line of the header, the statements
still go below the header, on one line together, since the rule ignores the same
`;` either way: `xychart title "style:#c;d" line [1];` is printed as `xychart`
and `title "style:#c;d" line [1];` on the next line. The whitespace right after
the header is not printed there, a U+2028 and a no-break space included: the
statement, or a directive before it, starts that line at its indentation. A `;`
that the rule ignores at the end of the line is dropped, except in two cases
(see [A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Where
the rule would then ignore a `;` that the line keeps, it stays, as in
`title "style:#c;d" line [1];`. So does a `;` that ends a directive that is not
closed, which would take the line break without it, as in
`title "style:#x" line [1] %%{x:y;` with `line [2]` on the next line.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this final ignored `;` too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. Where it is dropped, the printed line has no `;` for the rule to
read, so its whitespace is formatted as anywhere else, with one space between
successive values and before their value list, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints spaces and
tabs between values that follow one another.

[fixture:
statements-one-per-line/line-rule-line-with-a-dropped-semicolon-formats-the-gap]
[fixture: statements-one-per-line/line-rule-line-kept-together] [fixture:
statements-one-per-line/line-rule-line-ending-semicolon-after-unclosed-directive-kept]
[fixture: statements-one-per-line/line-rule-title-plot-gap-one-space] [fixture:
statements-one-per-line/line-rule-line-after-the-header-moved] [fixture:
statements-one-per-line/line-rule-line-gap-between-colon-and-hash-touching-kept]
[fixture:
statements-one-per-line/line-rule-line-gap-between-colon-and-hash-becomes-one-space]
[test: a statement of a kept XY chart line without the U+2028 before it] [test:
a statement of a kept XY chart line without the no-break space after the
orientation]

mermaid.js rejects a title without quotes that holds a digit when it follows an
axis statement on the line of the statement, after a `;`, or on a line after one
of these (the known divergence `title-digit-after-axis-statement`), while the
specification accepts it and mermaid.js accepts the same title on a line of its
own. Splitting `x-axis A; title Q1` therefore turns an input that mermaid.js
rejects into one that it accepts, with the Db of the specification. The rule is
the same for these lines: it keeps the Db of every input that mermaid.js
accepts, and no input that it accepts is read differently once its statements
are split.

[fixture: statements-one-per-line/axis-then-title-with-a-digit-split] [fixture:
statements-one-per-line/axis-band-then-title-with-a-digit-split] [fixture:
statements-one-per-line/range-then-title-with-a-digit-split]

Input
([statements-one-per-line/header-orientation-then-title-input.mmd](../tests/fixtures/xychart/statements-one-per-line/header-orientation-then-title-input.mmd)):

```mmd
xychart horizontal title T
line [1]
```

Output
([statements-one-per-line/header-orientation-then-title-output.mmd](../tests/fixtures/xychart/statements-one-per-line/header-orientation-then-title-output.mmd)):

```mmd
xychart horizontal
  title "T"
  line [1]
```

Input
([statements-one-per-line/statements-touching-input.mmd](../tests/fixtures/xychart/statements-one-per-line/statements-touching-input.mmd)):

```mmd
xychart
line [1]bar [2]
title "T"line [3]
```

Output
([statements-one-per-line/statements-touching-output.mmd](../tests/fixtures/xychart/statements-one-per-line/statements-touching-output.mmd)):

```mmd
xychart
  line [1]
  bar [2]
  title "T"
  line [3]
```

Input
([statements-one-per-line/line-rule-line-kept-together-input.mmd](../tests/fixtures/xychart/statements-one-per-line/line-rule-line-kept-together-input.mmd)):

```mmd
xychart
title "style:#c;d" line [1];
```

Output
([statements-one-per-line/line-rule-line-kept-together-output.mmd](../tests/fixtures/xychart/statements-one-per-line/line-rule-line-kept-together-output.mmd)):

```mmd
xychart
  title "style:#c;d" line [1];
```

### Blank lines

A run of empty lines becomes one empty line, and there is none between the
header and the first statement, and none at the end of the text. A blank line is
not held in the Db. Prettier prints the same empty lines in code (see
[Blank lines](./flowchart.md#blank-lines)). Prettier leaves no blank line at the
start of a text or a block, or at the end of a text;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore leaves none
before the header, between the header and the first statement, or after the last
statement.

[fixture: blank-lines/runs-become-one] [fixture:
blank-lines/none-after-the-header] [fixture: blank-lines/none-at-the-end]
[fixture: blank-lines/one-kept-between-statements] [fixture:
blank-lines/around-comment-lines] [fixture: blank-lines/whitespace-only-lines]
[fixture: blank-lines/after-a-description-block]

Input
([blank-lines/runs-become-one-input.mmd](../tests/fixtures/xychart/blank-lines/runs-become-one-input.mmd)):

```mmd
xychart
title A



line [1]
```

Output
([blank-lines/runs-become-one-output.mmd](../tests/fixtures/xychart/blank-lines/runs-become-one-output.mmd)):

```mmd
xychart
  title "A"

  line [1]
```

### Header and orientation

The header is printed `xychart` or `xychart-beta`, as written. mermaid.js reads
them as the same diagram type, but some versions that count detect
`xychart-beta` only, so the name stays. `xychart-beta` in another case is
printed in lower case: every version that counts that reads it reads it the
same, and some reject the other case (see
[The names of a header](./compatibility.md#the-names-of-a-header) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A header after the first stands on a line of its own, and none is dropped: a
later header with an orientation changes the orientation. A later header without
one changes nothing and is kept too. A header with a comment, or a directive
that starts a line, in its gap keeps that line break and aligns its continuation
one level inside the header (see
[Multi-line statements](#multi-line-statements)). A comment takes the rest of
its line, as a line comment does in Prettier, so `horizontal` after a comment
line stays on its line: with `horizontal` on the line of the comment
(`xychart %% c horizontal`), mermaid.js draws another figure, since the comment
takes `horizontal`.

[fixture: header-and-orientation/plain-header] [fixture:
header-and-orientation/beta-header-kept] [fixture:
header-and-orientation/header-only] [fixture:
header-and-orientation/vertical-kept] [fixture:
header-and-orientation/second-header-on-its-own-line] [fixture:
header-and-orientation/second-header-without-orientation-kept] [fixture:
header-and-orientation/second-header-on-the-line-of-the-first] [fixture:
header-and-orientation/second-header-spelling-and-case-kept] [fixture:
header-and-orientation/trailing-whitespace-dropped] [fixture:
header-and-orientation/comment-after-the-header] [fixture:
header-and-orientation/comment-glued-to-the-header] [fixture:
header-and-orientation/directive-after-the-header] [fixture:
header-and-orientation/directive-glued-to-the-header] [fixture:
header-and-orientation/comment-line-between-the-header-and-the-orientation-kept]
[fixture: multi-line-statements/header-orientation-joined] [fixture:
header-and-orientation/directive-line-between-the-header-and-the-orientation-kept]

The orientation stands on the line of its header, after one space. mermaid.js
reads it after whitespace of any kind and also after whitespace and a line
break; the line break is whitespace to the lexer, so the orientation goes to the
header's line, and no whitespace is left at the end of a line that nobody sees
(see [Multi-line statements](#multi-line-statements)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between the header and its orientation, as between a keyword and
what it takes (Prettier prints `return  x` as `return x;`). The orientation is
printed as written, in the case written: only `horizontal`, in lower case, makes
the chart horizontal, and `Horizontal` makes it vertical, so the case is in the
Db.

[fixture: header-and-orientation/orientation-after-one-space] [fixture:
header-and-orientation/orientation-after-a-tab] [fixture:
header-and-orientation/orientation-on-the-next-line-joined] [fixture:
header-and-orientation/orientation-on-the-next-line-after-a-tab] [fixture:
header-and-orientation/orientation-case-kept] [fixture:
header-and-orientation/orientation-upper-case-kept] [fixture:
header-and-orientation/orientation-and-comment]

Input
([header-and-orientation/second-header-on-its-own-line-input.mmd](../tests/fixtures/xychart/header-and-orientation/second-header-on-its-own-line-input.mmd)):

```mmd
xychart
xychart horizontal
line [1]
```

Output
([header-and-orientation/second-header-on-its-own-line-output.mmd](../tests/fixtures/xychart/header-and-orientation/second-header-on-its-own-line-output.mmd)):

```mmd
xychart
  xychart horizontal
  line [1]
```

Input
([header-and-orientation/orientation-after-one-space-input.mmd](../tests/fixtures/xychart/header-and-orientation/orientation-after-one-space-input.mmd)):

```mmd
xychart  horizontal
line [1]
```

Output
([header-and-orientation/orientation-after-one-space-output.mmd](../tests/fixtures/xychart/header-and-orientation/orientation-after-one-space-output.mmd)):

```mmd
xychart horizontal
  line [1]
```

### Text units

A text without quotes (a title, the title of an axis or of a plot, a category)
is made of units: a run of letters, a run of digits, or one of `-`, `_`, `.`,
`+`, `=`, `*`, `&`, and `#`. The whitespace between units is not in the Db
(`title Two   words` and `title Two words` have the title `Twowords`), and a run
of whitespace becomes one space. Units that touch keep touching, because whether
they touch is in the reading: a keyword is a keyword only where no character of
a word follows it, so `x-axis Title1 --> 5` has the title `Title` and the range,
while every version that counts rejects `x-axis Title 1 --> 5` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
since `Title` is then a keyword; `x-axis a-1 --> 2` has the title `a` and a
range from the number `-1`, and a space between the `-` and the `1` would make
the word `-` and the number `1`, which is another chart. Units apart cannot be
joined, either: `title ba r` is the title `bar`, which `title bar` is not, since
`bar` is a keyword. So the printer changes the amount of whitespace and nothing
else. The same holds between the title of an axis and the data after it, and
between the words of a category.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
where spaces and tabs stand: between the units of a text and of a category, as
between two words of a text that is drawn the same with a run of spaces between
them, and between the title of an axis and its data, as between values that
follow one another.

[fixture: text-units/title-words-apart] [fixture:
text-units/title-words-apart-by-a-tab] [fixture: text-units/words-touching-kept]
[fixture: text-units/words-and-a-hash-apart-and-touching] [fixture:
text-units/axis-title-words-apart] [fixture: text-units/plot-title-words-apart]
[fixture: text-units/plot-title-digits-touching-kept] [fixture:
text-units/category-words-apart] [fixture:
text-units/category-digits-touching-kept] [fixture:
text-units/title-then-range-touching-kept] [fixture:
text-units/title-then-range-apart] [fixture:
text-units/hyphen-and-number-touching-kept] [fixture:
text-units/hyphen-and-number-apart-kept] [fixture:
text-units/directive-between-words-touching] [fixture:
text-units/directive-between-words-apart] [fixture:
text-units/directive-between-words-on-one-side] [fixture:
text-units/directive-inside-a-category-word]

The spaces and tabs after a text at the end of a line are dropped: Prettier
removes spaces and tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them. The
whitespace at the other ends of a text is dropped too.

[fixture: text-units/whitespace-at-the-ends-dropped]

Input
([text-units/title-words-apart-input.mmd](../tests/fixtures/xychart/text-units/title-words-apart-input.mmd)):

```mmd
xychart
title   Two    words
```

Output
([text-units/title-words-apart-output.mmd](../tests/fixtures/xychart/text-units/title-words-apart-output.mmd)):

```mmd
xychart
  title Two words
```

Input
([text-units/title-then-range-touching-kept-input.mmd](../tests/fixtures/xychart/text-units/title-then-range-touching-kept-input.mmd)):

```mmd
xychart
x-axis Title1 --> 5
x-axis T1-->2
```

Output
([text-units/title-then-range-touching-kept-output.mmd](../tests/fixtures/xychart/text-units/title-then-range-touching-kept-output.mmd)):

```mmd
xychart
  x-axis Title1 --> 5
  x-axis T1 --> 2
```

### Brackets and commas

The categories and the values stand between brackets.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives their
whitespace for spaces and tabs, as Prettier prints it in code. The `[` that
opens the values that a keyword or a statement takes has one space before it,
after the keyword or the title, also where it was written touching (`x-axis[a]`,
`line T[1]`, `bar"Costs"[1,2]`): after a keyword as Prettier prints
`return  [800, 600]` as `return [800, 600];`, and after a title as between
values that follow one another, as Prettier prints CSS `margin: 1px    2px;` as
`margin: 1px 2px;`. There is no space after the `[` or before the `]`, and a
comma has no space before it and one after it (`[jan, feb, mar]`), as Prettier
prints `[ 1,2 ]` as `[1, 2]`. A keyword and the string that follows it are
separated by one space (`title"T"` is printed `title "T"`), as Prettier prints
`return  x` as `return x;`. None of this whitespace is in the Db, and none of it
changes how units are read, since a bracket, a comma, and a quote are no
characters of a word.

[fixture: brackets-and-commas/spaces-inside-and-around-commas] [fixture:
brackets-and-commas/bracket-touching-the-keyword] [fixture:
brackets-and-commas/bracket-touching-the-title] [fixture:
brackets-and-commas/bracket-touching-a-string] [fixture:
brackets-and-commas/values-with-spaces] [fixture:
brackets-and-commas/values-with-tabs] [fixture:
brackets-and-commas/quoted-categories] [fixture:
brackets-and-commas/one-category-and-one-value] [fixture:
brackets-and-commas/keyword-and-string-one-space] [fixture:
brackets-and-commas/keyword-and-words-one-space] [fixture:
brackets-and-commas/comma-after-a-string-category]

Input
([brackets-and-commas/spaces-inside-and-around-commas-input.mmd](../tests/fixtures/xychart/brackets-and-commas/spaces-inside-and-around-commas-input.mmd)):

```mmd
xychart
x-axis [ jan ,feb,  mar ]
```

Output
([brackets-and-commas/spaces-inside-and-around-commas-output.mmd](../tests/fixtures/xychart/brackets-and-commas/spaces-inside-and-around-commas-output.mmd)):

```mmd
xychart
  x-axis [jan, feb, mar]
```

Input
([brackets-and-commas/bracket-touching-a-string-input.mmd](../tests/fixtures/xychart/brackets-and-commas/bracket-touching-a-string-input.mmd)):

```mmd
xychart
x-axis"T"[a]
bar"Costs"[1,2]
```

Output
([brackets-and-commas/bracket-touching-a-string-output.mmd](../tests/fixtures/xychart/brackets-and-commas/bracket-touching-a-string-output.mmd)):

```mmd
xychart
  x-axis "T" [a]
  bar "Costs" [1, 2]
```

### Ranges

The arrow of a range has one space on each side: `4000 --> 11000`, also where it
was written touching (`4000-->11000`) or with more whitespace. The arrow follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), which puts one space
for spaces and tabs on each side of a mark between two things: Prettier prints
`x = 4000+11000` as `x = 4000 + 11000;`. The whitespace around the arrow is not
in the Db, and a number touching the arrow, with a sign or not, is not read as
part of it (`1-->-2` and `1 --> -2` have the same range). The documentation of
mermaid.js writes the arrow with spaces. A title without quotes before the range
follows [Text units](#text-units): it touches the range where it was written
touching (`x-axis Title1 --> 5`), and one space apart otherwise, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between values that follow one another.

[fixture: ranges/arrow-touching] [fixture: ranges/arrow-with-more-whitespace]
[fixture: ranges/arrow-touching-on-one-side] [fixture:
ranges/negative-end-after-the-arrow] [fixture:
ranges/range-after-a-string-title] [fixture: ranges/range-after-the-keyword]
[fixture: ranges/empty-string-title-before-a-range]

Input
([ranges/arrow-touching-input.mmd](../tests/fixtures/xychart/ranges/arrow-touching-input.mmd)):

```mmd
xychart
y-axis Revenue 4000-->11000
x-axis 0-->10
```

Output
([ranges/arrow-touching-output.mmd](../tests/fixtures/xychart/ranges/arrow-touching-output.mmd)):

```mmd
xychart
  y-axis "Revenue" 4000 --> 11000
  x-axis 0 --> 10
```

### Values and labels

A value and the label after it are separated by one space (`20 "peak"`), also
where they were written touching (`10"peak"`): mermaid.js reads the label
whether it touches the value or not, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between values that follow one another, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`. A comma follows the label with no
space before it: Prettier prints a comma with no space before it, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the comma after
a value label the same form for spaces and tabs.

[fixture: values-and-labels/label-touching-the-value] [fixture:
values-and-labels/label-with-more-whitespace] [fixture:
values-and-labels/empty-label] [fixture: values-and-labels/label-on-a-line]

Input
([values-and-labels/label-touching-the-value-input.mmd](../tests/fixtures/xychart/values-and-labels/label-touching-the-value-input.mmd)):

```mmd
xychart
bar [10"peak"]
line [1"a", 2"b"]
```

Output
([values-and-labels/label-touching-the-value-output.mmd](../tests/fixtures/xychart/values-and-labels/label-touching-the-value-output.mmd)):

```mmd
xychart
  bar [10 "peak"]
  line [1 "a", 2 "b"]
```

### Numbers

A number of a range or of a plot is read by value and printed in the shortest
form: `+3` is `3`, `1.50` is `1.5`, and `.5` is `0.5` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
The same digits in a category or in a title are text (`x-axis [007, .5]` has the
categories `007` and `.5`), and stay as written. In a range or a plot, `007` is
printed `7` and `-0` is printed `0`. A title of one word gets quotes around its
digits (`title 007` is printed `title "007"`), as any title of one word does
(see [Quotes](#quotes)).

[fixture: numbers/range-numbers-one-form] [fixture: numbers/values-one-form]
[fixture: numbers/forms-kept] [fixture: numbers/categories-are-texts] [fixture:
numbers/titles-are-texts]

Input
([numbers/values-one-form-input.mmd](../tests/fixtures/xychart/numbers/values-one-form-input.mmd)):

```mmd
xychart
line [.5, 007, -0, 1.50, +3]
```

Output
([numbers/values-one-form-output.mmd](../tests/fixtures/xychart/numbers/values-one-form-output.mmd)):

```mmd
xychart
  line [0.5, 7, 0, 1.5, 3]
```

### Quotes

The title of a chart, the title of an axis, and the title of a line are printed
in quotes where they are one word, and a category is printed without quotes
where it is one word, as the examples in the documentation of mermaid.js write
them (see [The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`title Sales` is printed `title "Sales"`, and `x-axis ["a", "b"]` is printed
`x-axis [a, b]`. A text also stays without quotes where mermaid.js would read an
added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). A word is ASCII
letters, digits, `_`, and `-` with no space. mermaid.js drops the spaces of a
text without quotes (`a b` is the text `ab`), so `"a b"` and `a b` are not the
same text, and a text of several words stays as written, with quotes or without.
A category in quotes keeps its quotes where the lexer would read part of the
text as a unit of its own: a keyword (`title`, `xychart-beta`, `xychart`,
`x-axis`, `y-axis`, `line`, `bar`, where no letter, digit, or `_` follows it) or
an orientation (`vertical`, `horizontal`) that starts the text or follows a
digit, a `_`, or a `-`, in any case. So `"line"` and `"a-line"` stay in quotes,
and `"line1"` and `"Barcelona"` lose them. The title of a bar is printed in
quotes as the title of a line is (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)). A
title that touches a unit other than its keyword (the `a` of `x-axis a-1 --> 2`,
whose `-1` is the start of the range), and a text on a line that the printer
writes as it is, stay as written. Any other string and a markdown string are
printed as written: their quotes, their text, the line breaks inside them, and
the runs of spaces and tabs inside them stay. The title of a chart is the
exception: a run of spaces and tabs inside it, in a string or in a markdown
string, is printed as one space, as in the `title` of other diagram types,
unless the title is one of the texts that
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
keeps as written: then the whole title stays as written. The text of the title
is what stands between its quotes. A directive inside the quotes keeps the title
as written also at the start or the end of the text. A `%%` inside the quotes is
no comment, and a directive beside the quotes is no part of the string, so
neither is a mark that keeps the title as written. A directive beside the quotes
keeps it only where it declares a `white-space`. The empty string is read as no
token by mermaid.js, but it stays, and no quotes are added to nothing. An empty
string stands where the grammar takes one: as the title of a plot, as the title
of an axis before data, and as the label of a value.

[fixture: quotes/strings-runs-collapsed] [fixture:
quotes/title-ends-runs-collapsed] [fixture:
quotes/title-with-line-break-runs-kept] [fixture:
quotes/title-with-directive-runs-kept] [fixture:
quotes/title-with-tag-runs-collapsed] [fixture:
quotes/title-with-white-space-runs-kept] [fixture:
quotes/title-with-directive-at-ends-runs-kept] [fixture:
quotes/title-with-white-space-frontmatter-runs-kept] [fixture:
quotes/title-beside-marks-runs-collapsed] [fixture:
quotes/title-beside-marks-white-space-runs-kept] [fixture:
quotes/title-with-ignored-semicolon-runs-kept] [fixture:
quotes/title-with-semicolon-runs-collapsed] [test: U+2028 and a run of spaces in
the title of a chart] [test: U+2029 and a run of spaces in the title of a chart]
[fixture: quotes/axis-and-plot-titles-runs-kept] [fixture:
quotes/category-and-label-runs-kept] [fixture: quotes/markdown-strings-runs]
[fixture: quotes/strings-tabs] [fixture: quotes/titles-in-quotes] [fixture:
quotes/categories-without-quotes] [fixture: quotes/categories-that-need-quotes]
[fixture: quotes/texts-of-several-words] [fixture: quotes/bar-titles-as-written]
[fixture: quotes/texts-on-a-kept-line-as-written] [fixture:
text-units/hyphen-and-number-touching-kept] [fixture:
quotes/keywords-and-markup-in-strings] [fixture:
quotes/comment-mark-in-a-string] [fixture:
quotes/empty-strings-where-the-grammar-takes-them] [fixture:
quotes/quoted-title-with-a-directive-before-range]

Input
([quotes/titles-in-quotes-input.mmd](../tests/fixtures/xychart/quotes/titles-in-quotes-input.mmd)):

```mmd
xychart
title Sales
x-axis Region [a, b]
y-axis Revenue 0 --> 10
line Plan [1, 2]
title "Plan"
line "Cost" [3]
```

Output
([quotes/titles-in-quotes-output.mmd](../tests/fixtures/xychart/quotes/titles-in-quotes-output.mmd)):

```mmd
xychart
  title "Sales"
  x-axis "Region" [a, b]
  y-axis "Revenue" 0 --> 10
  line "Plan" [1, 2]
  title "Plan"
  line "Cost" [3]
```

Input
([quotes/categories-without-quotes-input.mmd](../tests/fixtures/xychart/quotes/categories-without-quotes-input.mmd)):

```mmd
xychart
x-axis ["a", b, "Q-1", "2024", "Barcelona", "line1", "ax-axis"]
```

Output
([quotes/categories-without-quotes-output.mmd](../tests/fixtures/xychart/quotes/categories-without-quotes-output.mmd)):

```mmd
xychart
  x-axis [a, b, Q-1, 2024, Barcelona, line1, ax-axis]
```

Input
([quotes/empty-strings-where-the-grammar-takes-them-input.mmd](../tests/fixtures/xychart/quotes/empty-strings-where-the-grammar-takes-them-input.mmd)):

```mmd
xychart
line "" [1]
x-axis "" [a]
y-axis "" 0 --> 1
bar [1 ""]
```

Output
([quotes/empty-strings-where-the-grammar-takes-them-output.mmd](../tests/fixtures/xychart/quotes/empty-strings-where-the-grammar-takes-them-output.mmd)):

```mmd
xychart
  line "" [1]
  x-axis "" [a]
  y-axis "" 0 --> 1
  bar [1 ""]
```

A directive between the keyword and a title is removed before token contact is
tested: `title %%{wrap x}%%abc` therefore prints the title in quotes. The
directive stays as written.

[fixture: quotes/title-after-directive]

### Accessibility statements

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for
spaces and tabs at the colon of a key (Prettier prints `x = {a : 1}` as
`x = { a: 1 };`). The text has no whitespace at its ends: Prettier removes
spaces and tabs at the end of a line, and rule 1 gives the same removal at the
end of the text of `accTitle` and `accDescr`. A run of spaces and tabs inside
the text of an `accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle` stays as written, since every version that counts
draws the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The Db keeps the runs of the title too (`accTitle: a  b` has the title `a  b`
and is printed `accTitle: a  b`). A text written on a later line, a colon
written on a later line than the keyword, and whitespace before the colon are
printed on one line: the line breaks are whitespace to the lexer, and the text
of the statement is the same. An `accTitle:` or `accDescr:` without text, at the
end of the text, is printed as the keyword and the colon with nothing after
them. Prettier removes spaces and tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no space after
the colon of an empty final `accTitle:` or `accDescr:`.

[fixture: accessibility-statements/colon-touches-keyword] [fixture:
accessibility-statements/colon-without-space-after] [fixture:
accessibility-statements/text-whitespace-dropped] [fixture:
accessibility-statements/text-inner-runs-collapsed] [fixture:
accessibility-statements/special-characters-in-text] [fixture:
accessibility-statements/text-on-the-next-line-joined] [fixture:
accessibility-statements/colon-on-the-next-line-joined] [fixture:
accessibility-statements/text-that-looks-like-a-statement] [fixture:
accessibility-statements/without-text-at-the-end] [fixture:
accessibility-statements/without-text-and-trailing-whitespace] [fixture:
accessibility-statements/acctitle-runs-kept] [test: xychart accTitle runs beside
U+2028, U+2029, and U+00A0]

A block on one line follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility-statements/block-text-on-the-opening-line]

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
closing line of a block. The lines of a block that is not closed stand one level
deeper than the line that holds the `{`. It runs to the end of the text without
adding a `}` because adding it either changes the accessible text or keeps the
drawing from finishing.

[fixture: accessibility-statements/block-lines-kept] [fixture:
accessibility-statements/block-closing-brace-at-the-level-of-the-statement]
[fixture: accessibility-statements/block-then-statement-on-the-closing-line]
[fixture: multi-line-values/blank-line-run-collapsed] [fixture:
multi-line-values/blank-lines-at-the-end-dropped]

A comment after the statement that follows the block belongs to that statement,
which goes to a line of its own, and does not keep the block as it is written.
The following statement stands on its own line under
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#statements-one-per-line) prints separate statements
on separate lines.

[fixture:
accessibility-statements/block-then-statement-and-comment-on-the-closing-line]
[fixture:
accessibility-statements/block-comment-and-empty-lines-at-the-ends-dropped]
[fixture: accessibility-statements/block-not-closed-kept-as-written] [fixture:
accessibility-statements/block-not-closed-text-on-the-opening-line] [fixture:
accessibility-statements/block-not-closed-without-text] [fixture:
accessibility-statements/block-not-closed-after-a-statement-on-its-line]

A directive between the keyword and the colon or the brace, or after them, stays
where it is, and a block on one line with a directive beside its braces is
written with the colon first (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: accessibility-statements/directive-around-colon-and-braces]

Input
([accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/xychart/accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
xychart
accTitle : T
accDescr  :  d
```

Output
([accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/xychart/accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
xychart
  accTitle: T
  accDescr: d
```

Input
([accessibility-statements/text-on-the-next-line-joined-input.mmd](../tests/fixtures/xychart/accessibility-statements/text-on-the-next-line-joined-input.mmd)):

```mmd
xychart
accTitle:
T
accDescr:

  d
```

Output
([accessibility-statements/text-on-the-next-line-joined-output.mmd](../tests/fixtures/xychart/accessibility-statements/text-on-the-next-line-joined-output.mmd)):

```mmd
xychart
  accTitle: T
  accDescr: d
```

Input
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/xychart/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
xychart
accDescr {
   a
  b
}
```

Output
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/xychart/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
xychart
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

[test: accessibility blocks: xychart runs before an ignored semicolon that text
follows] [test: accessibility blocks: xychart runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: xychart runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
xychart no-break space before a comment line stays] [test: accessibility blocks:
xychart no-break space before a directive line after text stays] [test:
accessibility blocks: xychart no-break space in a block printed with the colon
is left out] [test: accessibility blocks: xychart no-break space on the line of
the brace before a comment line] [fixture:
accessibility-statements/block-run-before-ignored-semicolon] [fixture:
accessibility-statements/block-trailing-whitespace] [fixture:
accessibility-statements/block-trailing-tab] [fixture:
accessibility-statements/block-trailing-before-comment-line] [fixture:
accessibility-statements/block-trailing-before-directive-line] [fixture:
accessibility-statements/block-trailing-before-closed-directive] [fixture:
accessibility-statements/block-trailing-semicolon] [fixture:
accessibility-statements/block-trailing-text-on-brace-line] [test: accessibility
blocks: xychart no-break-space-at-line-ends] [test: accessibility blocks:
xychart line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: xychart line-separator-after-the-opening-brace] [test: accessibility
blocks: xychart whitespace-before-line-separators-kept] [test: accessibility
blocks: xychart whitespace-at-the-end-of-the-text] [test: accessibility blocks:
xychart line joined by a comment line keeps its spaces] [test: accessibility
blocks: xychart line joined by a comment line before the brace]

### Empty description blocks

An empty block, which changes nothing, is a statement of its own. The
whitespace-only interior of a description block, including tabs, line breaks and
Unicode whitespace, prints `{}`: there is no text for interior whitespace to
surround. Prettier prints braces that hold nothing as `{}`, with no interior
whitespace; [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
same form to a description block whose interior contains only spaces and tabs.
An already empty interior stays empty. The ordinary keyword/opener gap uses one
space: `accDescr{  }` becomes `accDescr {}`.

[fixture: empty-description-blocks/empty-whitespace-interiors] [test: xychart
Unicode and tab interiors]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. Print standalone trivia one level inside and the closer at the level of
the line that holds the `{`. It stands on a line of its own, also after the
header and after another statement. A block that is not closed, at the end of
the text, is printed as `accDescr {` with no `}`, as in
[Accessibility statements](#accessibility-statements).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts standalone
comment and directive lines one level deeper than the line that opens the
description block, and its closing `}` at the opening line's level, as Prettier
prints the lines inside a block and its closing line. A block on one line that
holds only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: xychart/empty-description-blocks/empty-block-directive-braces]
[fixture: empty-description-blocks/inner-whitespace-collapsed] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/blank-lines-inside] [fixture:
empty-description-blocks/with-directive-or-comment-line-kept] [fixture:
empty-description-blocks/directive-line-kept] [fixture:
empty-description-blocks/after-the-header] [fixture:
empty-description-blocks/after-a-statement-on-its-line] [fixture:
empty-description-blocks/not-closed-at-the-end-of-the-text]

Input
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/xychart/empty-description-blocks/touching-kept-input.mmd)):

```mmd
xychart
accDescr{}
accDescr {}
accDescr{ }
```

Output
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/xychart/empty-description-blocks/touching-kept-output.mmd)):

```mmd
xychart
  accDescr {}
  accDescr {}
  accDescr {}
```

Input
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/xychart/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
xychart
accDescr {


}
```

Output
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/xychart/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
xychart
  accDescr {}
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer: a line break after whitespace,
in a text, between a title and its brackets, in the categories, the values, a
range, around the label, and after `accTitle:` and `accDescr:`. The line break
is replaced by one space, and the whitespace at the end of the line goes with
it. A line that ends in whitespace is invisible, and a statement that goes on to
the next line because of it is easy to miss, so the printer does not keep it;
the same rule joins the lines of a statement in the other diagrams (see
[Multi-line statements](./sequence.md#multi-line-statements)). For this reason a
long line is not wrapped, either: a line break inside the brackets needs
whitespace before it that nobody sees.

[fixture: multi-line-statements/title-over-lines-joined] [fixture:
multi-line-statements/axis-title-and-band-joined] [fixture:
multi-line-statements/axis-keyword-and-band-joined] [fixture:
multi-line-statements/range-over-lines-joined] [fixture:
multi-line-statements/plot-over-lines-joined] [fixture:
multi-line-statements/plot-keyword-and-values-joined] [fixture:
multi-line-statements/text-over-several-line-breaks-joined] [fixture:
multi-line-statements/next-statement-after-trailing-whitespace]

Keep line breaks between structural parts with a comment, or a directive that
starts a line, in their gaps, and join a line break after a directive that ends
a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
titles, headers, axes, plots and accessibility line statements. For example,
mermaid.js rejects `xychart %% orientation` followed by `horizontal` on the next
line, so the comment cannot move onto the header. Place later parts and
standalone trivia lines one continuation level inside their statement.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. Preserve each gap's first line tail, including complete
inline directives: removing the whitespace before an inline directive is
rejected.

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/structural-trivia-continuations] [fixture:
multi-line-statements/axis-trivia-with-multiline-string]

Directive interiors stay written. The interior of a directive stays as written
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints the interior of a block comment as written, except where the interior has
several lines and every line after the first, the line of the closing mark
included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says.

[fixture: multi-line-statements/bare-title-multiline-directive-tail] [fixture:
xychart/multi-line-statements/directive-star-interior-moved]

A comment line takes the rest of the line it stands on, so the joined
`title A %% c B` has the title `A`, where the statement with the comment line
between its lines has `AB`.

[fixture: multi-line-statements/comment-line-inside-kept] [fixture:
multi-line-statements/directive-inside-kept]

Quoted contents stay whole, including their internal line breaks and columns.

[fixture: multi-line-statements/quoted-title-trivia]

A line break stays where joining it, with one space or with nothing, could
change which `;` the line rule ignores, and where a `;` ends the last line; any
other line break is joined as usual, also in a statement that holds a `;`. The
same decision applies to a `;` in another statement on its final line (see
[Statements one per line](#statements-one-per-line)).

[fixture: multi-line-statements/semicolon-joining-changes-kept] [fixture:
multi-line-statements/semicolon-inside-joined] [fixture:
multi-line-statements/semicolon-on-the-last-line-joined]

Comment regions that join physical lines also keep their original layout where
the U+2028 or U+2029 before the comment line stays (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
Where such a region follows a U+2028 in a title, the pinned mermaid.js rejects a
space or a line break in place of the U+2028.

[test: xychart/multi-line-statements/bare-title-comment-region-kept] [test:
xychart/multi-line-statements/header-comment-region-ls] [test:
xychart/multi-line-statements/header-comment-region-ps]

### Multi-line values

A string that holds a line break keeps its line breaks and its whitespace, which
are part of its value, in the title of a chart too (see [Quotes](#quotes)).
Description-body lines align one step inside the line that holds the `{`;
Mermaid discards their indentation after LF.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. Print the lines of an
`accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines.

[fixture: multi-line-values/string-with-line-breaks-kept] [fixture:
multi-line-values/string-label-with-line-breaks-kept] [fixture:
multi-line-values/category-string-with-line-breaks-kept] [fixture:
multi-line-values/description-block-lines-kept] [fixture:
multi-line-values/comment-line-inside-a-block-kept]

Input
([multi-line-values/string-with-line-breaks-kept-input.mmd](../tests/fixtures/xychart/multi-line-values/string-with-line-breaks-kept-input.mmd)):

```mmd
xychart
title "a
   b"
line [1]
```

Output
([multi-line-values/string-with-line-breaks-kept-output.mmd](../tests/fixtures/xychart/multi-line-values/string-with-line-breaks-kept-output.mmd)):

```mmd
xychart
  title "a
   b"
  line [1]
```

Input
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/xychart/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
xychart
accDescr {
  a
    b
}
```

Output
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/xychart/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
xychart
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
multi-line-values/brace-on-a-later-line-unclosed] [fixture:
multi-line-values/brace-on-a-later-line-comment-only] [fixture:
multi-line-values/brace-on-a-later-line-directive-only] [fixture:
multi-line-values/brace-on-a-later-line-comment-inside-only] [fixture:
multi-line-values/brace-on-the-next-line] [fixture:
multi-line-values/brace-after-a-directive]

### Keyword case

The keywords `title`, `x-axis`, `y-axis`, `line`, and `bar` are printed in the
case that the examples in the documentation of mermaid.js use (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
mermaid.js reads them in any case (`Title` and `LINE` start statements), and the
Db is the same. `accTitle` and `accDescr` are printed in this case too. The Db
holds the kind of a plot, `line` or `bar`, in lower case whatever the case
written.

[fixture: keyword-case/statement-keywords-one-form] [fixture:
keyword-case/accessibility-keywords-one-form] [fixture:
keyword-case/header-spelling-kept]

Input
([keyword-case/statement-keywords-one-form-input.mmd](../tests/fixtures/xychart/keyword-case/statement-keywords-one-form-input.mmd)):

```mmd
xychart
Title T
X-AXIS [a]
Y-Axis 0 --> 1
LINE [1]
Bar [2]
```

Output
([keyword-case/statement-keywords-one-form-output.mmd](../tests/fixtures/xychart/keyword-case/statement-keywords-one-form-output.mmd)):

```mmd
xychart
  title "T"
  x-axis [a]
  y-axis 0 --> 1
  line [1]
  bar [2]
```

### Comments

A comment starts with `%%` where a unit starts and runs to the end of the line.
A comment on a line of its own stands at the level of the statement after it,
and its text and its mark are kept as written: a comment line after the last
statement stays after it, and one before the header stands at the first column.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone comment line inside the diagram body, as Prettier prints the lines
inside a block. A `%%` inside a string, an accessibility text, or a description
block is a character of it. The first column reads better than the written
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

A comment after a statement stays on the line of the statement. Where whitespace
was written, it becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too. mermaid.js reads a `%%` that touches a
unit of one character together with that character (the known divergence
`comment-takes-character`), so a `%%` stays touching after a `title`, or after
an axis statement that has only its title, that ends with such a unit:
`title T%% c` is rejected, `title A B%% c` has the title `A`, and
`title Sales%% c` is printed `title "Sales" %% c`. A run of letters or of digits
and a string are longer units.

[fixture: comments/comment-after-a-statement-spaced] [fixture:
comments/comment-after-a-statement-touching] [fixture:
comments/comment-after-a-longer-unit-touching] [fixture:
comments/comment-glued-to-a-one-character-word-kept] [fixture:
comments/comment-glued-to-a-bracket-kept] [fixture:
comments/comment-takes-a-character-kept] [fixture:
comments/comment-after-axis-words-kept] [fixture:
comments/comment-after-a-description-block]

Input
([comments/comment-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/xychart/comments/comment-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
xychart
      %% a
title T
%% b
line [1]
```

Output
([comments/comment-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/xychart/comments/comment-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
xychart
  %% a
  title "T"
  %% b
  line [1]
```

Input
([comments/comment-after-a-statement-spaced-input.mmd](../tests/fixtures/xychart/comments/comment-after-a-statement-spaced-input.mmd)):

```mmd
xychart
line [1]   %% c
x-axis [a]  %% d
```

Output
([comments/comment-after-a-statement-spaced-output.mmd](../tests/fixtures/xychart/comments/comment-after-a-statement-spaced-output.mmd)):

```mmd
xychart
  line [1] %% c
  x-axis [a] %% d
```

### Directives

Keep directives in their authored gaps. Within a printed line, a directive is
placed as under [Directives](./flowchart.md#directives): the gap is printed as
without the directive, and the directive has a space on each side where the gap
has a space. A directive on a line of its own stands at the level of the
statement after it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives the depth of a standalone directive line inside the diagram body, as
Prettier prints the lines inside a block.

[fixture: directives/directive-line-at-the-level-of-the-next-statement]
[fixture: directives/directive-line-before-the-header] [fixture:
directives/directive-after-a-statement-spaced] [fixture:
directives/directive-after-a-statement-touching] [fixture:
directives/directive-before-a-keyword] [fixture:
directives/directive-between-keyword-and-bracket] [fixture:
directives/directive-between-values] [fixture:
directives/directive-between-a-number-and-the-arrow] [fixture:
directives/directive-inside-a-string] [fixture:
directives/directive-in-an-accessibility-text-is-text] [fixture:
directives/directive-over-several-lines] [fixture:
directives/directive-not-closed-at-the-end] [fixture:
directives/directive-and-comment-on-a-line]

The spaces and tabs between a directive and a description block that stays on
its line are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: directives/before-header-line-description-block-spaced]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture: xychart/directives/directive-after-the-header-then-statement]

Input
([directives/directive-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/xychart/directives/directive-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
xychart
    %%{init: {}}%%
title T
```

Output
([directives/directive-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/xychart/directives/directive-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
xychart
  %%{init: {}}%%
  title "T"
```

Input
([directives/directive-between-keyword-and-bracket-input.mmd](../tests/fixtures/xychart/directives/directive-between-keyword-and-bracket-input.mmd)):

```mmd
xychart
line %%{init: {}}%% [1]
x-axis%%{init: {}}%%[a]
```

Output
([directives/directive-between-keyword-and-bracket-output.mmd](../tests/fixtures/xychart/directives/directive-between-keyword-and-bracket-output.mmd)):

```mmd
xychart
  line %%{init: {}}%% [1]
  x-axis %%{init: {}}%% [a]
```

### Frontmatter YAML

The frontmatter is formatted as YAML by Prettier, as in the other diagrams (see
[Frontmatter YAML](./flowchart.md#frontmatter-yaml)); the YAML of a frontmatter
that is no valid YAML stays as written. The title value of the frontmatter stays
as written; its orientation setting stays because changing it changes the
drawing.

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/orientation-setting] [fixture:
frontmatter-yaml/title-and-statement] [fixture:
frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/xychart/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    xyChart:
        width:  900
---
xychart
title X
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/xychart/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  xyChart:
    width: 900
---
xychart
  title "X"
```

### Line separators

U+2028 and U+2029 are whitespace between the units of an XY chart and characters
of a string and of an accessibility text. Between statements they are a line
break like any whitespace: the statements go to lines of their own. Where the
statements of a line stay on it instead, as on a
[line that holds a `;`](./compatibility.md#lines-that-hold-a-) that separates no
statements, such as one in a string, the gap between two of them is printed as
one space, and stays as written where a space would change which `;` the line
rule ignores or where it holds a directive. A line that is printed as written
keeps its gaps too: `title "style:#x;"` followed by U+2028 and `bar [1]` stays
as it is. A comment line after U+2028 or U+2029 can join its line to the next,
and where the character stays, those lines are kept as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: xychart: U+2028 between statements on lines of their own] [test: xychart:
U+2028 after a `;` that separates statements] [test: xychart: U+2028 between
statements of a line that holds a `;` in a string] [test: xychart: U+2028
between statements where a space would change the ignored `;`] [test: xychart:
U+2028 between statements after a directive on a line that holds a `;`] [test:
xychart: U+2028 between statements of a line that a comment line joins to the
next] [test: xychart: U+2028 between statements of a line printed as written]
[test: xychart: U+2029 between statements of a line that holds a `;` in a
string]

A gap inside a statement that holds one is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are, since mermaid.js does not read them as whitespace in every rule (see
[Line separators](./journey.md#line-separators)), and a string and a text keep
them.

[test: U+2028 between the header and a statement] [test: U+2028 between two
statements] [test: U+2028 between the header and the orientation] [test: U+2028
between the words of a title] [test: U+2029 between the words of a title] [test:
U+2028 after a title keyword] [test: U+2028 between the words of a category]
[test: U+2028 after a comma of the values] [test: U+2028 before the bracket of a
plot] [test: U+2028 between a value and its label] [test: U+2028 around the
arrow of a range] [test: U+2028 in a string] [test: U+2028 in an accessibility
text] [test: U+2028 after the colon of accTitle] [test: U+2028 after a
description block] [test: U+2028 at the end of a statement] [test: U+2028 at the
end of the text]

A line of only a `;` ends at a U+2028 or U+2029, and the text after the
character is a line of its own. A directive and a comment on that line are
printed as on a line after a line feed, with one space between them, also where
they were written touching. For spaces and tabs, the space between the directive
and the following comment follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints
JavaScript `x = a; /*c*/  /*d*/` as `x = a; /*c*/ /*d*/`, and CSS uses the same
single space between the comments. The `;` is dropped, as on a line of its own.
A standalone `;` follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
[flowchart](./flowchart.md#semicolons) drops it too.

[test: xychart: a line of a semicolon, U+2029, a directive, two spaces, a
comment, and an empty line at the end of the text] [test: xychart: a line of a
semicolon, U+2028, a directive, two spaces, and a comment] [test: xychart: a
line of a semicolon, U+2028, a directive touching a comment] [test: xychart: a
line of a semicolon, U+2028, a directive, a tab, and a comment] [test: xychart:
a line of a semicolon, U+2029, a directive, two spaces, and a comment]

### Whitespace characters

A tab, a form feed, U+00A0, U+3000, and U+FEFF are whitespace to the lexer
between units, and characters of a string and of an accessibility text. Between
units, a run of them becomes one space, as a run of spaces does; at the start or
the end of a line they are dropped. A form feed, U+00A0, U+3000, and U+FEFF are
part of a string or of an accessibility text and stay there. A tab stays in a
string and in an `accTitle` too, except that a run of spaces and tabs is printed
as one space in the title of a chart that [Quotes](#quotes) does not keep as
written and in the text of an `accDescr` (see [Quotes](#quotes) and
[Accessibility statements](#accessibility-statements)).

[fixture: quotes/strings-tabs] [fixture:
accessibility-statements/title-tabs-kept] [fixture:
accessibility-statements/text-inner-runs-collapsed]

[test: U+00A0 between the words of a title] [test: a form feed between the words
of a title] [test: U+00A0 after a title keyword] [test: U+00A0 around the values
of a plot] [test: U+00A0 around the arrow of a range] [test: U+00A0 between the
header and the orientation] [test: U+FEFF between the words of a category]
[test: U+3000 before a statement] [test: U+FEFF before a statement] [test:
U+00A0 between two statements] [test: U+00A0 at the end of a statement] [test:
U+00A0 in a string] [test: U+00A0 in an accessibility text] [test: U+3000 around
the text of accTitle] [test: U+00A0 inside a description block] [test: U+00A0
inside an empty description block]
