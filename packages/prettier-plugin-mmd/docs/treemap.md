# Treemap formatting rules

Japanese version: [treemap.ja.md](./treemap.ja.md)

These rules apply the 29 adopted items to the authored
[treemap tree](../../spec/docs/ast/treemap.md). Each rule explains its choice.
Semicolon protection takes precedence over ordinary formatting.
[compatibility.md](./compatibility.md) records preserved text and differences
from mermaid.js.

## Rules

### Header

Put the header at column one and an ordinary first statement on the next line,
making the heading easy to find. The keyword is printed `treemap`, also where it
was written `treemap-beta`: mermaid.js reads both names and draws them the same
(see [The names of a header](./compatibility.md#the-names-of-a-header)). Add no
colon: [rule 3](./printed-form.md#3-a-spelling) gives the header without one, as
the examples in the documentation of mermaid.js write all 8 headers of the
diagram without it, and every version of mermaid.js that counts rejects
`treemap:` and `treemap-beta:` (see
[The colon after a header](./compatibility.md#the-colon-after-a-header) and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
An empty body stays empty. The empty body has no blank lines under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`class A{`, two line breaks, and `}` as `class A {}`.

[fixture: treemap/header/stable]

[fixture: treemap/header/beta]

[fixture: treemap/header/common]

[fixture: treemap/header/empty]

Input (escaped): `" treemap\"HeadingRoot\"\n \"HeadingChild\":3"`.

Output
([header/stable-output.mmd](../tests/fixtures/treemap/header/stable-output.mmd)):

```mmd
treemap
  "HeadingRoot"
    "HeadingChild": 3
```

A `;` can keep the line of the header one line (see [Semicolons](#semicolons)).
The section on that line is indented by the whitespace printed before it there,
counted without the directives: every space and tab that was written where a
line of its name or its class (`:::aa`), or of a statement printed on with them,
is kept as written, and otherwise one space, or nothing where the section
touches the header. A statement is printed on with them where it starts on the
last line of the name and the class and stays on that line, and so is one that
starts on the last line of such a statement and stays there. mermaid.js reads a
row indented more than that as its child and any other row as beside it, and a
row that touches the class definition before it has no indentation. Where a row
after the section would then not be read as the tree has it, the section moves
to a line of its own, at its own indentation and without the whitespace written
before it. Where the line holds only rows that can each take a line of their own
with mermaid.js ignoring the same `;` (see
[Statements one per line](#statements-one-per-line)), it does not stay one line:
`treemap-beta "A;"`, a line break, and `"B": 1` is printed `treemap`, then
`"A;"` and `"B": 1` one step in. Closed directives before the first row stand on
a line of their own between the header and the row, touching each other, where
no directive that is not closed stands between the same two, as
[Directives between two statements](./compatibility.md#directives-between-two-statements)
says. One that is not closed stays on the line of the header, with any closed
ones before it, and takes the line break after it, as in `treemap%%{wrap x`,
which leaves a row right after it without an indentation. Where a later row
would then not be read as the tree has it, the section moves, with the
directives before it at the start of its line, and the whitespace after them is
shortened where it is wider than that indentation (see
[Directives](#directives)).

[fixture: treemap/header/section-moved-before-a-root] [fixture:
treemap/header/touching-section-moved] [fixture:
treemap/header/section-moved-before-a-title] [fixture:
treemap/header/section-moved-before-comment-and-empty-lines] [fixture:
treemap/header/verbatim-section-moved] [fixture:
treemap/header/section-moved-with-tab-indentation] [fixture:
treemap/header/two-line-section-moved-with-tab-indentation] [fixture:
treemap/header/directive-before-a-moved-section] [fixture:
treemap/header/directive-before-a-moved-verbatim-section] [fixture:
treemap/header/directives-before-a-moved-section] [fixture:
treemap/header/unclosed-directive-before-a-moved-section] [fixture:
treemap/header/unclosed-directive-before-a-section-of-one-line-moved] [fixture:
treemap/header/unclosed-directive-before-a-section-with-a-child-kept] [fixture:
treemap/header/closed-then-unclosed-directive-before-a-moved-section] [fixture:
treemap/header/unclosed-then-closed-directive-before-a-section] [fixture:
treemap/header/unclosed-closed-and-unclosed-directives-before-a-moved-section]
[fixture:
treemap/header/unclosed-directive-before-a-section-moved-with-tab-indentation]
[fixture:
treemap/header/closed-then-unclosed-directive-before-a-section-moved-with-tab-indentation]
[fixture:
treemap/header/closed-then-unclosed-directive-with-semicolons-before-a-moved-verbatim-section]
[fixture:
treemap/header/unclosed-directive-before-a-section-and-an-accessibility-line]
[fixture: treemap/header/section-moved-with-its-children] [fixture:
treemap/header/section-moved-with-a-one-column-step] [fixture:
treemap/header/section-kept-with-written-spaces] [fixture:
treemap/header/two-line-section-moved-with-written-spaces] [fixture:
treemap/header/section-kept-before-a-kept-description] [fixture:
treemap/header/section-moved-before-a-kept-description-after-its-class]
[fixture: treemap/header/two-line-section-moved-before-a-kept-description]
[fixture: treemap/header/two-line-section-moved-before-a-later-kept-description]
[fixture: treemap/header/directive-before-a-kept-verbatim-section] [fixture:
treemap/header/section-moved-before-a-touching-class] [fixture:
treemap/header/leaf-moved] [fixture:
treemap/header/section-kept-where-a-split-drops-another-semicolon]

### Indentation

Read parents from AST children in source order. Only sections have children; a
later deep row after a leaf can be another root. Common statements and class
definitions in statementsBefore keep their source position and do not determine
parents. Print ordinary roots one configured step in and children one step
deeper than their parent; common statements and class definitions use one body
step. This chooses consistent depths from equivalent widths.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary roots,
common statements, and class definitions one configured step below the header,
as Prettier prints the lines inside a block. A child stands deeper, since
indentation determines parentage, one step below its parent.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a child one
level below its parent, as Prettier prints the lines of a nested YAML mapping
one level below their key. Use at least one character per step at tabWidth zero
because indentation determines parentage. A title or an accessibility statement
that was not written indented is the exception and is printed at the start of
its line (see [Title](#title)). A styleless, unterminated class definition
touching a row keeps that contact; in such a diagram every root uses baseline
zero, so later roots cannot become children accidentally.

[fixture: treemap/indentation/irregular]

[fixture: treemap/indentation/leaf-not-parent]

[fixture: treemap/indentation/leaf-closes]

[fixture: treemap/indentation/leaf-pops-inner]

[fixture: treemap/indentation/common-and-class]

[fixture: treemap/indentation/all-root-leaves]

[fixture: treemap/indentation/four]

[fixture: treemap/indentation/zero]

[fixture: treemap/indentation/zero-tabs]

[fixture: treemap/indentation/glued-roots]

[fixture: treemap/indentation/glued-zero]

[fixture: treemap/indentation/glued-tabs]

Input (escaped):
`"treemap\n    \"Top\"\n           \"Branch\"\n             \"Tip\":3\n      \"Sibling\":4\n \"Other\":5"`.

Output
([indentation/irregular-output.mmd](../tests/fixtures/treemap/indentation/irregular-output.mmd)):

```mmd
treemap
  "Top"
    "Branch"
      "Tip": 3
    "Sibling": 4
  "Other": 5
```

### Carried indentation

Use the AST hierarchy, which already accounts for assigned indentation, before
removing exterior padding. A run after a header, section, leaf, class terminator
or description closer, or on a whitespace-only line, can indent the next row
across LF. Move its information once to that row’s planned column. Do not
measure only physical leading whitespace or add a second indentation run.
Mermaid.js counts spaces and tabs carried from the preceding line as the next
row’s indentation. Measuring only physical leading whitespace would turn that
child into another root, so the carried run is counted once, in the column of
the next row. Common removals have already decided which runs count.

Use the resulting row column for standalone comment lines too, including when
common comment removal discarded an earlier whitespace-only run. By
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), a standalone comment
uses the column of the statements around it, as Prettier indents
`// before child` and `b();` one level inside `if (a) { … }`.

[fixture: treemap/comments/removed-indent] [fixture:
treemap/carried-indentation/header-space]

[fixture: treemap/carried-indentation/header-tab]

[fixture: treemap/carried-indentation/section-space]

[fixture: treemap/carried-indentation/section-tab]

[fixture: treemap/carried-indentation/leaf-space]

[fixture: treemap/carried-indentation/leaf-tab]

[fixture: treemap/carried-indentation/class-space]

[fixture: treemap/carried-indentation/class-tab]

[fixture: treemap/carried-indentation/whitespace-line]

[fixture: treemap/carried-indentation/closer]

Input (escaped): `"treemap\n\"Top\"  \n\"Tip\":2"`.

Output
([carried-indentation/section-space-output.mmd](../tests/fixtures/treemap/carried-indentation/section-space-output.mmd)):

```mmd
treemap
  "Top"
    "Tip": 2
```

### Tabs

Count each source ASCII space and tab as one character, without tab-stop
expansion. Print one tab per depth with useTabs, otherwise the configured
positive space width. The character choice changes presentation while preserving
the ordered forest. A step is what the `useTabs` and `tabWidth` options of
Prettier say, as in [kanban](./kanban.md#indentation) and
[ishikawa](./ishikawa.md#indentation) diagrams.

[fixture: treemap/tabs/mixed]

[fixture: treemap/tabs/configured]

[fixture: treemap/tabs/same-count]

Input (escaped): `"treemap\n \"TabRoot\"\n\t \"Branch\"\n \t \"Tip\":3"`.

Output
([tabs/mixed-output.mmd](../tests/fixtures/treemap/tabs/mixed-output.mmd)):

```mmd
treemap
  "TabRoot"
    "Branch"
      "Tip": 3
```

### Statements one per line

Print ordinary adjacent rows and statements after a closed description on
separate lines in source order.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form: two statements on one line are printed on lines of their own in a
[flowchart](./flowchart.md#statements-one-per-line) and in an
[ER diagram](./er.md#statements-one-per-line), where a statement after the `}`
of an attribute block also stands on the next line. Swapping two `title` lines
after a closed description changes the drawing. Swapping two `accTitle` lines,
two `accDescr` lines, or two `accDescr` blocks after a closed description
changes the accessible text. Keep an empty unterminated class name touching its
next quoted row, including intervening directives: whitespace would consume that
row as style. A completed class definition has no such contact requirement;
semicolon protection still takes precedence, since changing only the first
leaf's colon to `"style:#red;": 2` in a body that it keeps would give the same
kind of separator two forms beside `"Following":3` and `"Child":4`. Its colon
spacing stays consistent with those leaves. Text already owned by a title or
class style is one value, not a new statement.

A line that holds a `;` that stays and only rows, such as `"a;": 1 "b": 2`,
gives each row a line of its own where mermaid.js then ignores the same `;` as
in the written line. It ignores the last `;` of a line that holds `style` and
`:#` (the specification's
[style and classDef lines](../../spec/docs/common.md#style-and-classdef-lines)),
so `"style:#x;": 1 "b;": 2` stays one line: on two lines, the `;` of
`"style:#x;"` would be ignored. Where a line that holds a `;` that stays cannot
be split in this way and has a row and another statement, the body stays as
written. The same holds where a directive that is not closed stands between two
rows of the line, and where the line holds a U+2028 or a U+2029 after a `;` that
mermaid.js ignores, apart from description blocks already converted to the colon
form (see [Semicolons](#semicolons)).

[fixture: treemap/semicolons/rows-split] [fixture:
treemap/semicolons/rows-kept-where-a-split-drops-another] [fixture:
treemap/semicolons/rows-split-before-a-comment-semicolon] [fixture:
treemap/semicolons/rows-split-with-a-directive-between] [fixture:
treemap/semicolons/rows-kept-with-an-unclosed-directive-between] [test:
treemap/semicolons/rows-kept-with-a-separator-after-an-ignored-semicolon]

[fixture: semicolons/body-kept]

[fixture: treemap/statements-one-per-line/adjacent]

[fixture: treemap/statements-one-per-line/empty-class-before-comment]

[fixture: treemap/statements-one-per-line/glued-empty-class]

[fixture: treemap/statements-one-per-line/glued-class-directive]

[fixture: treemap/statements-one-per-line/completed-class]

[fixture: treemap/statements-one-per-line/block-adjacent]

[fixture: treemap/statements-one-per-line/title-owns-row]

[fixture: semicolons/body-kept]

Input (escaped): `"treemap\"Top\"  \"Left\":1   \"Right\",2\"Last\""`.

Output
([statements-one-per-line/adjacent-output.mmd](../tests/fixtures/treemap/statements-one-per-line/adjacent-output.mmd)):

```mmd
treemap
  "Top"
    "Left": 1
    "Right", 2
  "Last"
```

### Separators

Keep the leaf’s authored colon or comma, with no ordinary space before and one
after. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
whitespace for spaces and tabs beside the comma, as Prettier prints `f(a,b)` as
`f(a, b);`. Each line adds a leaf, so the colon is not the colon of a key, and
the examples in the documentation of mermaid.js decide the whitespace before it
(step 3 of [Which kind a colon is](./printed-form.md#which-kind-a-colon-is)): of
the examples that write a space after the colon, 35 write no space before it and
none writes one (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
A comma inside a value, including a trailing one, is part of the number and is
left out, except where [Numbers](#numbers) keeps the value as written. A
directive beside the comma or the colon is placed as under
[Directives](./flowchart.md#directives), so a space separates the colon from a
directive after it instead of joining them as `:%%`. A gap that holds a comment
or a hidden form keeps its contact. The pinned mermaid.js rejects the text with
a space before the hidden form or the comment there, as in `"a": 1 %% c` and
`"a" %%{!x}%%: 1`.

[fixture: treemap/separators/hidden-form-contact-kept] [fixture:
treemap/separators/comment-contact-kept]

[fixture: treemap/separators/colon] [fixture:
separators/directive-beside-separator]

[fixture: treemap/separators/comma]

[fixture: treemap/separators/numeric-commas]

[fixture: treemap/separators/trivia]

Input (escaped): `"treemap\n\"Colon\" \t: \t1,234.5"`.

Output
([separators/colon-output.mmd](../tests/fixtures/treemap/separators/colon-output.mmd)):

```mmd
treemap
  "Colon": 1234.5
```

### Selectors

Print `"section":::class` and `"leaf": value:::class`: putting the marker and
class name on lines of their own at column one separates the selector from the
indented section or leaf it modifies. Join trivia-free marker/name newlines and
add no spaces around `:::`: the class is a part of how the line names its
section or leaf, a colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)), so the leaf
`"Leaf": 2:::zz` keeps it touching. Keep selector spelling and presence,
including one-character and keyword-like identifiers.

[corpus fixture: treemap/lex-selector-single-letter]

[fixture: treemap/selectors/section-newlines]

[fixture: treemap/selectors/leaf-newlines]

[fixture: treemap/selectors/one-letter]

[fixture: treemap/selectors/underscore]

[fixture: treemap/selectors/marker-touching-kept]

[fixture: treemap/selectors/keyword]

[fixture: treemap/selectors/keyword-prefix]

Input (escaped): `"treemap\n\"Section\"\n:::\nzz"`.

Output
([selectors/section-newlines-output.mmd](../tests/fixtures/treemap/selectors/section-newlines-output.mmd)):

```mmd
treemap
  "Section":::zz
```

### Numbers

A NumericLiteral that is digits with an optional fraction, or a fraction alone,
is printed in the shortest form: no zero at the start of the integer part or at
the end of the fraction, no `.` at the end, and a `0` before a `.` at the start
(`007` is `7`, `1.50` is `1.5`, `3.` is `3`, and `.5` is `0.5`; see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
mermaid.js takes every `,` out of the value of a leaf before it reads it, so a
value with no `_` is printed without them: `1,234.50` is `1234.5`, and `12,` is
`12`. [Rule 3](./printed-form.md#3-a-spelling) gives this form, the digits of a
number with no separator. A value stays as written where a `,` in it may be a
slip for the decimal point: the last `,` before the point that a digit follows
is not followed by three digits, as in `1,00`, or a digit follows a `,` after
the point, as in `1.5,5`. mermaid.js reads them as 100 and 1.55, and writing
that number would take the mistake out of the text before its author saw it (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).

[fixture: numbers/misplaced-comma-kept]

Every other source span stays as written: a sign stays, and so do a second dot,
more than 15 digits, and a value with an underscore, its `,` included. A large
number such as `9007199254740993` is already in the form that
[rule 3](./printed-form.md#3-a-spelling) gives the digits of a number, with no
zero at its start and no separator, so its digits stay. Do not reprint its
numeric value. mermaid.js reads a number only up to a second dot or an
underscore, so it reads `1.2.3` as 1.2 and `1_000` as 1. Writing the number that
it reads in place of such a spelling would take a mistake out of the text before
its author saw it (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
`1000`, the digits without the separator that
[rule 3](./printed-form.md#3-a-spelling) gives, is no other way to write
`1_000`: every version that counts draws `1` for `1_000` and `1,000` for `1000`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Other spellings can round, become NaN, overflow or underflow. A spelling whose
value is NaN or overflows stays because every version that counts rejects `NaN`
and `Infinity` as a value (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
an underflowing spelling stays as written.

[fixture: treemap/numbers/shortest-form] [fixture:
treemap/numbers/leading-zeros] [fixture: treemap/numbers/trailing-dot-left-out]
[fixture: treemap/numbers/comma] [fixture: treemap/numbers/commas-and-zeros]
[fixture: treemap/numbers/commas-in-a-long-value]

[fixture: treemap/numbers/underscore]

[fixture: treemap/numbers/dots]

[fixture: treemap/numbers/nan]

[fixture: treemap/numbers/leading-dot]

[fixture: treemap/numbers/trailing-comma]

[fixture: treemap/numbers/dot-underscore]

[fixture: treemap/numbers/precision]

[fixture: treemap/numbers/zeros]

[corpus fixture: treemap/db-number-overflow]

[corpus fixture: treemap/db-number-subnormal]

[corpus fixture: treemap/db-number-underflow]

Input (escaped): `"treemap\n\"Underscore\":1_000"`.

Output
([numbers/underscore-output.mmd](../tests/fixtures/treemap/numbers/underscore-output.mmd)):

```mmd
treemap
  "Underscore": 1_000
```

### Names

Keep complete StringLiteral source spans: empty names, padding, backslashes,
HTML, entities, percent text and physical continuation columns, with a run of
spaces and tabs inside the name printed as one space. A run at an end of a name
is printed as one space too, and its last space is never deleted, and a name of
spaces and tabs only is printed as one space. Between two words of the name,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
An empty quoted name stays because deleting its occurrence changes the drawing.
Removing HTML from a name, or replacing an entity by the text it decodes to,
changes the name that mermaid.js stores. A pair of percent signs inside a quoted
name is name text too, and treating it as a comment would change the name or
leave the string unclosed. A name between `'` is printed between `"`, unless it
holds a `'`, a `"`, a line break, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. [Rule 3](./printed-form.md#3-a-spelling) gives
the `"`: the examples in the documentation of mermaid.js write 408 of the 409
strings of the diagram types that read a string between `'` as well as between
`"`, as counted in [Strings between `"`](./compatibility.md#strings-between-). A
string also stays between `'` where mermaid.js would read the added `"` as part
of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Backslashes do not
escape quotes or decode `\n`; these authored choices can affect the name or
acceptance.

[corpus fixture: treemap/db-empty-names] [corpus fixture:
treemap/space-name-values] [corpus fixture: treemap/html-fields] [corpus
fixture: treemap/entity-names] [corpus fixture: treemap/comment-in-name] [corpus
fixture: treemap/lex-string-multiline]

[fixture: treemap/names/quotes]

[fixture: treemap/names/backslash]

[fixture: treemap/names/empty]

[fixture: treemap/names/whitespace]

[fixture: treemap/names/html-entities]

[fixture: treemap/names/physical-columns]

[fixture: treemap/names/percent-owned]

[corpus fixture: treemap/lex-string-backslash-line-feed]

Input (escaped): `"treemap\n'  Other \"quote\"  ':1"`.

Options: `{"singleQuote":true}`.

Output
([names/quotes-output.mmd](../tests/fixtures/treemap/names/quotes-output.mmd)):

```mmd
treemap
  ' Other "quote" ': 1
```

### Class definitions

Use one ordinary ASCII space between `classDef` and its authored class name.
Spaces and tabs there are joined into that space:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space after
a keyword before what it takes for spaces and tabs, as Prettier prints
`return  x` as `return x;`. A line break there and Unicode whitespace there are
joined into the space too. Rules 1 to 3 give that line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
mermaid.js needs whitespace there and does not keep its width. Do not
reinterpret names beginning with `title`; class names require at least two
characters, unlike selectors.

[fixture: treemap/class-definitions/keyword-space]

[fixture: treemap/class-definitions/keyword-newline]

[fixture: treemap/class-definitions/title-prefix]

[test: treemap/class-definitions/unicode-gap]

Input (escaped): `"treemap\nclassDef\n\t zz"`.

Output
([class-definitions/keyword-newline-output.mmd](../tests/fixtures/treemap/class-definitions/keyword-newline-output.mmd)):

```mmd
treemap
  classDef zz
```

### Style gaps

Put one ordinary space before a non-null style. The first style follows one
space in [flowchart](./flowchart.md#whitespace-between-tokens) and
[ER](./er.md#styles-and-classes) diagrams, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the same gap before a non-null style. Plain maximal separator whitespace may
cross blank lines; join it even when the literal looks like another row or class
definition, because
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the one-space gap before a style, as in
[flowchart](./flowchart.md#whitespace-between-tokens) and
[ER](./er.md#styles-and-classes) diagrams. The AST already owns that text as
style. Keep the line breaks in separator gaps containing comments, and around a
directive on a line of its own, and align their standalone trivia and style
continuation one level inside `classDef`, so the style remains visibly attached
to its definition. The maximal separator discards this indentation; the style
value itself is unchanged. Inline native comments that already supply an
indentation run and semicolon-protected segments of a statement over several
lines retain their existing columns.

The line break after a directive that ends a line is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
`classDef %%{x}%%` with `zz fill:#f00` on the next line is printed
`classDef %%{x}%% zz fill: #f00`.

[fixture: treemap/style-gaps/directive-at-line-end-joined]

The line breaks of a `classDef` stay, also after a directive that ends a line,
where mermaid.js would ignore in the joined line a `;` that the printer keeps.
In `classDef`, a line break, and `zz fill:#f00;`, mermaid.js reads `#f00;` as an
entity, and the class has no color. In `classDef zz fill:#f00;` the line rule
ignores the `;`, and every version that counts draws the class red, so the two
lines stay as written. The `;` of `zz fill:#f00 ;` is one that the printer
drops, so these lines are joined.

[fixture: treemap/style-gaps/directive-at-line-end-semicolon-kept] [fixture:
treemap/style-gaps/class-def-line-break-entity-kept] [fixture:
treemap/style-gaps/class-def-line-break-entity-comment-kept] [fixture:
treemap/style-gaps/class-def-line-break-entity-directive-kept] [fixture:
treemap/style-gaps/class-def-line-break-entity-blank-line-kept] [fixture:
treemap/style-gaps/class-def-line-break-dropped-semicolon-joined] [fixture:
treemap/style-gaps/directive-at-line-end-dropped-semicolon-joined]

Whether the joined line ignores the `;` is judged on the line as printed, with
the space that the printer adds after a `:`. `classDef`, a line break, and
`zz fill:#f00,color:blue ; classDef yy color:red` is printed
`classDef zz fill: #f00, color: blue; classDef yy color:red`. In
`zz a:b:#f00 ; classDef yy color:red` the printer adds no space before the `#`,
so the two lines stay as written.

[fixture:
treemap/style-gaps/class-def-line-break-colors-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-colors-semicolon-joined]
[fixture:
treemap/style-gaps/class-def-line-break-stroke-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-unspaced-colon-kept]

The whitespace before a `;` that the printer keeps stays where the `;` would end
an entity without it. Without the space, `classDef`, a line break, and
`zz fill:#f00 ; classDef yy color:red` would read `#f00;` as an entity, and the
class `yy` would be gone.

[fixture: treemap/style-gaps/class-def-line-break-spaced-semicolon-joined]
[fixture:
treemap/style-gaps/class-def-line-break-directive-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-spaced-value-semicolon-joined]
[fixture:
treemap/style-gaps/class-def-line-break-spaced-semicolon-comment-joined]
[fixture:
treemap/style-gaps/class-def-line-break-spaced-semicolon-directive-joined]

[fixture: treemap/style-gaps/spaces]

[fixture: treemap/style-gaps/row-on-next-line]

[fixture: treemap/style-gaps/class-on-next-line]

[fixture: treemap/style-gaps/comment]

[fixture: treemap/style-gaps/directive]

[fixture: treemap/style-gaps/css-comment]

[fixture: treemap/style-gaps/css-directive-tabs]

[fixture: treemap/style-gaps/css-comment-semicolon-kept]

[fixture: treemap/style-gaps/css-comment-terminator-dropped]

Input (escaped): `"treemap\nclassDef zz\n\n  \"Apparent\":2"`.

Output
([style-gaps/row-on-next-line-output.mmd](../tests/fixtures/treemap/style-gaps/row-on-next-line-output.mmd)):

```mmd
treemap
  classDef zz "Apparent": 2
```

A U+2028 or U+2029 before a comment line ends the line of the `classDef`, as a
line feed does: the comment goes to a line of its own, and its comment line, a
directive, and the style that follows stand one level inside the `classDef`,
whether or not whitespace is written before the style. An editor can show such a
separator as a wider gap, as a mark, or as nothing, so that the comment line
would seem to be part of the line of the `classDef`; printed with the line break
that mermaid.js reads there, the text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).

[test:
treemap/style-gaps/class-definition-line-separator-directive-comment-class-on-next-line]
[test:
treemap/style-gaps/class-definition-line-separator-directive-comment-row-as-style]
[test:
treemap/style-gaps/class-definition-after-row-line-separator-directive-comment-row-as-style]
[test:
treemap/style-gaps/class-definition-line-separator-comment-class-on-next-line]
[test:
treemap/style-gaps/class-definition-line-separator-directive-comment-class-follows-at-once]
[test:
treemap/style-gaps/class-definition-line-separator-directive-comment-class-at-first-column]
[test:
treemap/style-gaps/class-definition-line-separator-comment-then-unclosed-directive]
[test: treemap/style-gaps/class-definition-line-separator-two-comment-lines]
[test:
treemap/style-gaps/class-definition-line-separator-comment-then-whitespace-line]
[test:
treemap/style-gaps/class-definition-ignored-semicolon-line-separator-comment]
[test:
treemap/style-gaps/class-definition-line-separator-comment-at-end-of-text]
[test:
treemap/style-gaps/class-definition-line-feed-directive-comment-class-on-next-line]
[test:
treemap/style-gaps/class-definition-paragraph-separator-directive-comment-class-on-next-line]
[test:
treemap/style-gaps/class-definition-paragraph-separator-directive-comment-row-as-style]
[test:
treemap/style-gaps/class-definition-paragraph-separator-after-row-directive-comment-row-as-style]
[test:
treemap/style-gaps/class-definition-paragraph-separator-comment-class-on-next-line]
[test:
treemap/style-gaps/class-definition-paragraph-separator-directive-comment-class-follows-at-once]
[test:
treemap/style-gaps/class-definition-paragraph-separator-directive-comment-class-at-first-column]

### Styles

The style of a `classDef` is printed as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, the colon of a key in a style (`fill: #f00`) and one space after a comma,
and no spaces or tabs at the end of a line (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
mermaid.js splits it at the commas that no backslash escapes, and takes the
whitespace around the name and the value of each style away before it draws; CSS
reads a run of whitespace as one. A style has no whitespace before the colon of
its key and one space after it where the value is not empty, a `,` that no
string, comment, or `url(` holds has none before it and one space after it, a
run of spaces and tabs between two words of a style is one space, and the style
has no whitespace at its end. A `,` that a string, a comment, or `url(` holds
keeps the whitespace around it (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these spaces
for spaces and tabs, and no spaces or tabs at the end of a value before the `,`
or the end of the line. The Db keeps the whitespace in each style, so it
changes, but the figure is the same (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: treemap/styles/spaced] [fixture: treemap/styles/trailing] [fixture:
treemap/styles/trailing-before-semicolon] [fixture:
treemap/styles/escaped-comma-spaced]

The colon of a key in a style is the first `:` that no backslash escapes and no
string, comment, or `url(` holds: CSS reads `\:` as a character of a name, the
text of a string or of the parentheses of `url(` as characters of a value, and
the text of a comment is no part of a declaration (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
`classDef zz fill\:red:blue` is printed `classDef zz fill\:red: blue`,
`classDef treemapNode --c\:d:red,fill:var(--c\:d)` is printed
`classDef treemapNode --c\:d: red, fill: var(--c\:d)`, and
`classDef treemapNode /*a:b*/fill:red` is printed
`classDef treemapNode /*a:b*/fill: red`. A `:` inside a string or the
parentheses of `url(` is printed as written too:
`classDef treemapNode font-family:'a','c  :  d'` is printed
`classDef treemapNode font-family: 'a', 'c  :  d'`, and
`classDef treemapNode fill:red,url(http://x)` is printed
`classDef treemapNode fill: red, url(http://x)`, as Prettier prints CSS. A
string or `url(` that is not closed holds the rest of its style, as CSS reads
it: `classDef treemapNode font-family:x,"a  :  b` is printed
`classDef treemapNode font-family: x, "a  :  b`, and
`classDef treemapNode fill:red,url(http://x  :  y` is printed
`classDef treemapNode fill: red, url(http://x  :  y`,
`classDef treemapNode font-family:'a  :  b` is printed
`classDef treemapNode font-family: 'a  :  b`, and
`classDef treemapNode fill:url(http://x  :  y` is printed
`classDef treemapNode fill: url(http://x  :  y`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form of a
string or `url(` that is not closed for spaces and tabs: Prettier rejects both
(`a { font-family: 'a:b }` and `a { fill: url(a:b }` are syntax errors in CSS),
so it prints no form for them, and it prints the whitespace around a `:` in the
same text closed as written (`'a  :  b'` and `url(a  :  b)` stay). Closing the
string or the `url(` therefore does not change the whitespace around the `:` in
it. Every version that counts draws a `classDef` that holds a string opened with
`'` directly after the `:` of its key differently from the same text with the
`:` of the string printed as the colon of a key
(`classDef treemapNode font-family:'a: b`). Some of the versions that count draw
a `classDef` that holds a string opened with `'` after another value, or a
`url(` directly after the `:` of its key, differently
(`classDef treemapNode font-family:x,'a: b`,
`classDef treemapNode fill:url(http://x: y`) (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
Every leaf has the class `treemapNode`, so a `classDef` of it reaches every
leaf.

[fixture: treemap/styles/class-def-colon-escaped-kept] [fixture:
treemap/styles/class-def-treemap-node-colon-escaped-kept] [fixture:
treemap/styles/class-def-colon-in-comment-kept] [fixture:
treemap/styles/class-def-colon-in-string-kept] [fixture:
treemap/styles/class-def-colon-in-open-string-kept] [fixture:
treemap/styles/class-def-colon-in-url-kept] [fixture:
treemap/styles/class-def-colon-in-open-url-kept] [fixture:
treemap/styles/class-def-colon-in-open-string-after-key-kept] [fixture:
treemap/styles/class-def-colon-in-open-url-after-key-kept] [fixture:
treemap/styles/class-def-colon-in-open-string-after-value-kept]

A style that starts with the `:` is printed as any other: one space after the
`:` where its value is not empty, and the runs between its words as one space
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as above). `classDef kk :  b ,fill:#f00` is printed
`classDef kk : b, fill: #f00`. In `classDef kk ::b` the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `classDef kk : :b`;
where nothing follows the `:`, as in `classDef kk :`, no space is added after
it. After a `,` it is printed in the same form: `classDef kk fill:#f00,:b` and
`classDef kk fill:#f00 ,  :  b` are printed `classDef kk fill: #f00, : b`. In
`classDef kk fill:#f00,::b` the first `:` is the colon of the empty name and
`:b` is its value, so it is printed `classDef kk fill: #f00, : :b`; where
nothing follows the `:`, as in `classDef kk fill:#f00,:`, no space is added
after it. A directive between the `,` and the `:` leaves the style as written,
as a directive on the line of any other style does.

[fixture: treemap/styles/style-colon-first-run-spaced] [fixture:
treemap/styles/style-colon-at-start-forms] [fixture:
treemap/styles/style-colon-after-comma-touching] [fixture:
treemap/styles/style-colon-after-comma-spaced] [fixture:
treemap/styles/style-colon-after-comma-empty-value-and-double-colon] [fixture:
treemap/styles/style-colon-after-comma-directive-kept]

The styles of a `classDef` reach the style sheet of the figure, where mermaid.js
puts them one after the other, so that CSS reads them as one text. A style whose
first `:` ends the selector of a rule is a rule, not a name with a value:
`classDef kk a:hover {color:red}` gives the rule `a:hover` with the declaration
`color:red`, and `classDef kk :is(span) {color:red}` the rule `:is(span)`. The
whitespace before and after that `:` stays as written, and a run of spaces and
tabs there is printed as one space: `classDef kk a :  hover {color:red}` is
printed `classDef kk a : hover {color:red}`. A space before the `:` belongs to
the selector, and some of the versions that count draw no rule where whitespace
follows the `:`, so the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for the colon
of a key changes the figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: treemap/styles/class-def-rule-colon-touching-kept] [fixture:
treemap/styles/class-def-rule-colon-spaced] [fixture:
treemap/styles/class-def-rule-first-style-spaced]

The first `:` of a style is the first one that no backslash escapes and no
string, comment, or `url(` holds. It ends a selector only where a `{` follows it
before the next `,` that ends the text, and none of these stands before it: a
`{` that no `}` has closed, an open parenthesis or bracket, and the name of a
custom property (a name that starts with `--`).
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
has the rule in full. Any other style whose first `:` is not in parentheses or
brackets is printed as any other style: `classDef kk fill:red,a {color  :  red}`
is printed `classDef kk fill: red, a {color: red}`, since its `:` stands in a
block, where whitespace is no part of a selector; `classDef kk --x : {a:b}` is
printed `classDef kk --x: {a:b}`, since CSS reads the value of a custom property
as it is; `classDef kk content   :   "{"` is printed `classDef kk content: "{"`,
since a string holds the `{`; and `classDef kk a:hover,b:hover {color:red}` is
printed `classDef kk a: hover, b:hover {color:red}`, since a `,` ends the text
between the `:` and the `{`. A string holds a `:` too:
`classDef kk div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}` is
printed with the string as written and `{background: yellow}`. A `,` ends a
style also inside the braces, and the style after it is printed as any other.

[fixture: treemap/styles/class-def-rule-colon-in-block-spaced] [fixture:
treemap/styles/class-def-rule-comma-in-block-spaced] [fixture:
treemap/styles/class-def-rule-brace-before-colon-and-custom-property-spaced]
[fixture: treemap/styles/class-def-rule-brace-in-string-or-comment-spaced]
[fixture: treemap/styles/class-def-rule-brace-escaped-or-in-url-spaced]
[fixture: treemap/styles/class-def-rule-comma-before-brace-spaced] [fixture:
treemap/styles/class-def-rule-colon-in-string-kept]

A `,` that a string, a comment, `url(`, a parenthesis, or a bracket holds does
not end the text, so the selector goes on in the style after it:
`classDef kk :is(div,span)  :  hover {color:red}` is printed
`classDef kk :is(div, span) : hover {color:red}`, with one space after the `,`
and the whitespace around the `:` of the second style as written, and the `:` of
`a:hover` in `classDef kk :is(div,a:hover) {color:red}` is left as written,
since a parenthesis is open at it. The whitespace around a `,` that no string,
comment, or `url(` holds, also where a parenthesis or a bracket does, is printed
as around any other `,`, with none before it and one space after it
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs): `classDef kk :is(div ,  span) {color:red}` is printed
`classDef kk :is(div, span) {color: red}`. A `,` that a string holds is a
character of the string, and mermaid.js puts the whitespace around it into the
style sheet as it stands, as part of the value of an attribute selector or of
`content`, so that whitespace stays as written, before the `,` and after it:
`classDef kk div:not([x="a,  b  c"]) {background:yellow}` is printed
`classDef kk div:not([x="a,  b  c"]) {background: yellow}`, and
`classDef kk content:"a ,  b"` is printed `classDef kk content: "a ,  b"`. The
other form draws another style sheet in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: treemap/styles/class-def-rule-comma-in-selector-kept] [fixture:
treemap/styles/class-def-string-comma-kept] [fixture:
treemap/styles/class-def-comma-outside-string-spaced]

A `,` that a comment or the parentheses of `url(` holds stays as written, with
the whitespace around it: `classDef kk fill:url(a ,  b)` is printed
`classDef kk fill: url(a ,  b)`, `classDef kk fill:url(a,b)` is printed
`classDef kk fill: url(a,b)`, and `classDef kk fill:red /* a ,  b */` is printed
`classDef kk fill: red /* a ,  b */`. A `,` after the comment or the closing
parenthesis is printed like any other `,`. The formatter drops the spaces and
tabs just inside the parentheses of `url(`. For example, it prints
`classDef kk fill:url( a,b )` as `classDef kk fill: url(a,b)` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
It keeps those spaces and tabs where a selector in the settings compares by
value an attribute that holds them (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
A `%%` after the style, which is part of the last style, or a directive inside
the parentheses is read as in any other style.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs beside a `,`: Prettier prints a `,` of a CSS declaration inside
`url(` and inside a comment as written (`url(a ,  b)` and `url(a,b)` stay), and
a `,` in `rgb(` with none before it and one space after it. Both forms of
`url(a,b)` were drawn, and every version that counts draws them the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `url(` or a comment that is not closed runs to the end of the style, so every
`,` after it stays as written, with the whitespace around it:
`classDef kk fill:url(a ,  b` is printed `classDef kk fill: url(a ,  b`, and
`classDef kk fill:red /* a ,  b` is printed `classDef kk fill: red /* a ,  b`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs here as well: Prettier rejects a comment or a `url(` that is not
closed (`a { fill: /*x,y }` and `a { fill: url(x,y }` are syntax errors in CSS),
so it prints no form for it, and it prints the whitespace around a `,` in the
same text closed as written (`/* x  ,  y */` and `url(a  ,  b)` stay). Closing
the comment or the `url(` therefore does not change the whitespace around the
`,` in it. A `;` that ends a `classDef` is dropped here as after any other
style: `classDef kk fill:red /* a ,  b;` is printed
`classDef kk fill: red /* a ,  b`.

[fixture: treemap/styles/class-def-comma-in-url-or-comment-kept] [fixture:
treemap/styles/class-def-comma-in-unclosed-url-or-comment-kept] [test: U+2028
before the comma in the parentheses of url( of a treemap classDef statement]
[test: U+2029 after the comma in the parentheses of url( of a treemap classDef
statement] [test: U+2028 before the comma in a comment of a treemap classDef
statement] [test: U+2029 after the comma in a comment of a treemap classDef
statement]

A string ends at the next quote of its kind that no backslash escapes, and one
that is not closed runs to the end of the style. A `,` that stands before the
end of the string is a character of it: `classDef kk content:"a\",  b"` and
`classDef kk content:"a ,  b ,  c"` are printed as written, and so is
`classDef kk content:"a ,  b`, which is not closed, and
`classDef kk content:"a /* ,  */ b"`, in which the `/*` starts no comment. A `,`
after the end of the string is printed as around any other `,`: in
`classDef kk content:"a\\",  b:c` two backslashes and a quote end the string,
and the style is printed `classDef kk content: "a\\", b: c`; a quote inside a
comment starts no string, and a `,` after the comment is printed as around any
other `,`, so `classDef kk fill:red /* "a ,  b" */,stroke:blue` is printed
`classDef kk fill: red /* "a ,  b" */, stroke: blue`. A `,` that a backslash
escapes splits no style, so the whitespace around the one in
`classDef kk content:"x\,  y"` stays as written, as it does around a `,` of a
string that no backslash escapes. A run of spaces and tabs after the end of the
string stands between two words of the style, so it is printed as one space, as
any other run between words: `classDef kk content:"a ,  b"   x   y` is printed
`classDef kk content: "a ,  b" x y` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: treemap/styles/class-def-string-end-kept] [fixture:
treemap/styles/class-def-string-unclosed-kept] [fixture:
treemap/styles/class-def-string-end-spaced] [fixture:
treemap/styles/class-def-string-escaped-comma-kept] [fixture:
treemap/styles/class-def-string-run-after-spaced]

A `;` that ends the statement is dropped, and the style before it is read in the
same way: `classDef kk a:hover {color:red};` is printed
`classDef kk a:hover {color:red}`, and `classDef kk content:"x ,  y";` is
printed `classDef kk content: "x ,  y"`. A directive inside such a style leaves
the statement as written, as it does inside any other style.

[fixture: treemap/styles/class-def-rule-semicolon-kept] [fixture:
treemap/styles/class-def-string-comma-semicolon-kept] [fixture:
treemap/styles/class-def-rule-directive-kept]

The first whitespace after the digits of a hexadecimal escape before the `:`
stays as well, and the whitespace after it goes:
`classDef treemapNode fil\6c   :red` is printed
`classDef treemapNode fil\6c : red`. CSS reads that whitespace as part of the
escape, so it is no gap before the colon, and a `classDef` without it can be
drawn differently (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: treemap/styles/class-def-colon-hex-escape-space-kept]

A form feed at the end of the styles is dropped like a space or a tab, also
without a `;` after it, except where a character that CSS does not read as
whitespace (a no-break space or a vertical tab, for instance) is among the
whitespace at the end. That character ends the last style: a space or a line
break in its place changes what CSS reads (`color:red` followed by a no-break
space writes no rule for the class, and `font-family:Arial` followed by one
names another family). The form feeds beside it stay: the spaces and tabs after
the last such character are dropped as at the end of any style, and a run of
them before it is one space. Before a `%%` that starts no directive on the same
line, a run of spaces, tabs, and form feeds is printed as one space (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between two words of a style, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`; the `%%` and the text after it are
words of the style that holds them (`classDef zz fill:red   %% c` is printed
`classDef zz fill: red %% c`).

[test: leaves out a form feed at the end of a style that CSS reads as
whitespace] [test: keeps a form feed beside a character that CSS does not read
as whitespace at the end of the classDef of a treemap] [test: prints a form feed
before a comment as one space]

A `,` that a backslash escapes is part of its style, the quotes of a string and
percent text are part of the value as written, and the runs inside a string, a
comment, and the parentheses of `url(` stay, and so does the whitespace around a
`,` in a comment or in the parentheses of `url(` (see above).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these forms:
Prettier prints a run between two words inside a string, a comment, and the
parentheses of `url(` in CSS as written.

[fixture: treemap/styles/percent-owned] [fixture: treemap/styles/quotes]
[fixture: treemap/styles/string-runs-kept]

The style stays as written where printing it could change more than the
whitespace around the names and the values. A style that holds a `;`, or that
has a directive or a comment inside it, stays (a `%%` that starts no directive,
after the last style and before any U+2028 or U+2029, does not keep it: it is
part of that style, and the statement is formatted as usual, see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
So does a style of a statement that starts on a line that holds a `#` and a `;`
that the formatter keeps: the line rule of mermaid.js reads the whitespace
between a `:` and a later `#`, and a second formatting must find the same text.
The `;` that the line rule ignores at the end of such a line stays too (see
[Semicolons](#semicolons)): `classDef zz a:1 ; classDef yy color:#00f;` is
printed as written, where a space after the `:` of `color` would make mermaid.js
read `#00f;` as an entity.

[fixture: treemap/styles/class-def-line-end-semicolon-hash-kept] [fixture:
treemap/styles/class-def-line-end-spaced-semicolon-hash-kept] [fixture:
treemap/styles/class-def-second-line-end-semicolon-hash-kept] [fixture:
treemap/styles/class-def-end-of-text-semicolon-hash-kept] [fixture:
treemap/styles/class-def-semicolon-hash-before-row-kept] [fixture:
treemap/styles/class-def-semicolon-hash-before-comment-kept] [fixture:
treemap/styles/class-def-semicolon-hash-before-empty-line-kept] [fixture:
treemap/styles/class-def-spaced-end-semicolon-hash-kept] [fixture:
treemap/styles/class-def-semicolon-hash-tab-after-kept] [fixture:
treemap/styles/class-def-semicolon-hash-spaced-end-of-text-kept] [fixture:
treemap/styles/class-def-semicolon-hash-space-before-comment-kept] [fixture:
treemap/styles/class-def-semicolon-hash-space-before-directive-kept] [fixture:
treemap/styles/class-def-semicolon-hash-two-semicolons-kept] [fixture:
treemap/styles/class-def-semicolon-hash-directive-between-semicolons-kept]
[fixture:
treemap/styles/class-def-semicolon-hash-multiline-directive-between-semicolons-kept]
[fixture:
treemap/styles/class-def-semicolon-hash-multiline-directive-in-style-kept]
[test: treemap style terminator kept and a form feed after it dropped on a line
with a hash and a kept semicolon]

Elsewhere a directive or a kept `;` does not change how the style is printed:
`classDef zz fill : #f00` with a directive after it is printed
`classDef zz fill: #f00` with the same directive, and
`classDef aa fill:red;%%{init: {}}%%` is printed
`classDef aa fill: red;%%{init: {}}%%`. A directive at the end of a style is no
part of it. Spaces, tabs, and form feeds after a directive at the end of that
line are dropped like the whitespace at the end of other lines, unless a
character that CSS does not read as whitespace is in the whitespace at the end
of the style, before or after the directive: all the whitespace after the
directive then stays as written. The spacing inside a style that stays is as
written. The whitespace that separates the style from the name of the class is
not part of the style (see [Style gaps](#style-gaps)).

[fixture: treemap/styles/class-def-comment-mark-after-last-style-formatted]
[fixture: treemap/styles/class-def-percent-text-spaced] [fixture:
treemap/styles/written] [fixture: treemap/styles/directive-line-formatted]
[fixture: treemap/styles/directive-trailing-whitespace] [fixture:
semicolons/protected-class-column] [test: leaves out the whitespace after a
directive at the end of the classDef of a treemap] [test: keeps the whitespace
after a directive at the end of the classDef of a treemap where a character that
CSS does not read as whitespace is among it or before the directive]

The styles of a `classDef` with an empty style before the first comma, between
two commas, or after the last one are printed as written.

[fixture: treemap/styles/leading-empty-entry-kept] [fixture:
treemap/styles/empty-entry-kept] [fixture: treemap/styles/written]

Input (escaped):
`"treemap\nclassDef zz color:red , fill:blue,stroke:rgb(1\\,2\\,3),;"`.

Output
([styles/written-output.mmd](../tests/fixtures/treemap/styles/written-output.mmd)):

```mmd
treemap
  classDef zz color:red , fill:blue,stroke:rgb(1\,2\,3),
```

### Colors

A color in the style of a `classDef` is printed in lower case under
[rule 3](./printed-form.md#3-a-spelling), which chooses the spelling that the
documentation examples use at least twice as often as any other: the examples
write 64 hexadecimal colors with letters in lower case and none otherwise (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)):
`classDef zz fill:#ABCDEF` is printed `classDef zz fill: #abcdef`. Where no
selector of the settings compares their attribute, the versions that count draw
`#ABCDEF` and `#abcdef` the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `#` that is no color, such as the `#ABC` of `url(#ABC)`, which refers to an
element, stays as written. Lowercasing the fragment of `url(#ABC)` changes the
SVG in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: colors/colors-in-lower-case]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-style] [fixture:
colors/colors-in-lower-case-where-css-reads-fill-and-stroke]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/treemap/colors/colors-in-lower-case-input.mmd)):

```mmd
treemap-beta
"A"
  "B": 1:::zz
classDef zz fill:#ABCDEF,stroke:#DEF,color:#C0FFEE
classDef yy color:#333,fill:url(#ABC)
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/treemap/colors/colors-in-lower-case-output.mmd)):

```mmd
treemap
  "A"
    "B": 1:::zz
  classDef zz fill: #abcdef, stroke: #def, color: #c0ffee
  classDef yy color: #333, fill: url(#ABC)
```

### Semicolons

A `;` that ends a `classDef` statement with a style, at the end of its line, is
dropped: mermaid.js reads the statement the same without it.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as [flowchart](./flowchart.md#semicolons) drops a statement-ending `;`. This
holds for the `;` that is a unit of the statement, as in
`classDef zz fill:red;`, and for the last `;` that the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores, as in `classDef zz color:#f00;`. Where the line rule ignores this `;`
and an earlier `;` of the line stays, as the paragraphs below describe, this one
stays with it.

[fixture: semicolons/class-terminator-dropped] [fixture:
semicolons/class-terminator-hash-dropped] [fixture:
semicolons/class-terminator-after-unit-dropped]

A `;` that the line rule ignores is dropped after a `classDef` without a style
too, where it ends the text or a comment touches it:
`"style:#x" classDef zz;%% c` is printed `"style:#x"` and `classDef zz%% c`,
each on its line. After a `classDef` with a style, it is also dropped before a
directive that follows it: `classDef zz color:#f00;%%{x}%%` is printed
`classDef zz color: #f00%%{x}%%`.

[fixture: semicolons/class-terminator-styleless-hash-dropped] [fixture:
semicolons/class-terminator-styleless-hash-comment-dropped] [fixture:
semicolons/class-terminator-hash-directive-after-dropped]

Spaces, tabs, and form feeds immediately before the dropped `;` are dropped with
it. [Flowchart](./flowchart.md#semicolons) and
[swimlane](./flowchart.md#semicolons) diagrams drop the statement-ending `;`
too; [rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
gives this form. Spaces and tabs would end the line without the `;`, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops them there. A
form feed there is dropped.

[fixture: semicolons/class-terminator-space-before-dropped] [test: treemap style
terminators dropped with a form feed, a space, and a tab]

A U+00A0, U+2028, U+2029, U+3000, U+000B (a vertical tab), or U+FEFF before the
`;` stays, and so does one after a `;` that the line rule ignores: CSS does not
read it as whitespace, so it ends the last style, and every version of
mermaid.js that counts writes another rule of the class into the style sheet of
the SVG without it (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Only the `;` is dropped, with the spaces, tabs, and form feeds after the last
such character. Thus `classDef zz fill:red`, U+00A0, `;` is printed
`classDef zz fill: red`, U+00A0, and `classDef zz fill:red`, U+2028, a space,
`;` is printed `classDef zz fill: red`, U+2028. A U+2028 or U+2029 at the end of
a style does not keep the styles as written: they are printed as at any other
end of a line, and the character stays with the spaces and tabs beside it as
written, so `classDef zz fill:red` with U+2028 after it is printed
`classDef zz fill: red` with the U+2028. A line with such a character after a
`;` that the line rule ignores keeps the `;` too.

[test: treemap spaces and tabs after U+2028 or U+2029 go with the dropped
terminator] [test: treemap/line-terminators-and-unicode/unicode-values] [test:
treemap/semicolons/class-terminator-unicode-space-before-kept] [test: treemap
style terminators dropped and whitespace that CSS does not read kept] [test:
treemap style terminators dropped and U+2028 and U+2029 kept before statements]
[test: keeps whitespace other than a space and a tab at the end of a style]
[test: keeps the whitespace after a `;` and after a directive that the line rule
removes]

Spaces, tabs, and form feeds after a `;` that the line rule ignores belong to
the style and are dropped too, also in a line that stays as written because
another `;` of it stays.

[fixture: semicolons/class-terminator-hash-trailing-whitespace-dropped]
[fixture: semicolons/class-terminator-beside-hash-trailing-whitespace-dropped]
[test: leaves out the whitespace after the last `;` of a treemap line that holds
another `;` that stays]

Where such a `;` stays because an earlier `;` of the line does, and nothing but
such whitespace follows it on the line, those before it are dropped too, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops them before a
`;`: `classDef zz a:1 ; classDef yy color:#00f ;` is printed
`classDef zz a:1 ; classDef yy color:#00f;`.

[fixture: semicolons/class-terminator-after-earlier-hash-kept] [fixture:
semicolons/class-terminator-two-declarations-kept] [fixture:
semicolons/class-terminator-after-semicolon-in-style-kept] [fixture:
styles/class-def-line-end-spaced-semicolon-hash-kept]

The statement can end the text.

[fixture: semicolons/class-terminator-end-of-text-dropped]

The statement then takes the usual layout of a `classDef` line: indentation,
blank lines and comment lines around it, an empty description block before it,
and the run of whitespace after the `;` that indents the next row.

[fixture: semicolons/class-terminator-indented-dropped] [fixture:
semicolons/class-terminator-trailing-whitespace-dropped] [fixture:
semicolons/class-terminator-blank-and-comment-lines-dropped] [fixture:
semicolons/class-terminator-empty-description-block-dropped] [fixture:
style-gaps/css-comment-terminator-dropped]

A `;` that is a unit of the statement stays after a `classDef` without a style,
and also before another statement on the same line. Dropping the semicolon after
a styleless `classDef` before a leaf on the next line changes the drawing in
every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons/terminator] [fixture:
semicolons/class-terminator-before-row-kept]

A `;` that is a unit of the statement also stays when a comment follows it on
its line: without the `;`, the `<style>` of the SVG holds no rule of the class
in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
That `;` also stays when a directive follows it on its line or stands right
before it, with or without whitespace between. A `;` also stays when it is part
of the style, as in `classDef zz fill: #f00;`, where `#f00;` is an entity, and
when another `;` is beside it, with a directive between the two or not:
`classDef zz color:#f00;;` draws another figure than `classDef zz color: #f00`,
the form without them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where it is part of the style, as in `classDef zz fill: #f00;`, dropping it
changes the SVG: the `<style>` of `fill: #f00` holds a rule of the class that
the `<style>` of `fill: #f00;` does not, and the `style` attribute of the leaf
holds `#f00` for `classDef zz fill #f00` where it holds `&f00;` for
`classDef zz fill #f00;`.

[fixture: semicolons/class-terminator-beside-hash-kept] [fixture:
semicolons/class-terminator-comment-kept] [fixture:
semicolons/class-terminator-directive-run-moved] [fixture:
semicolons/class-terminator-directive-kept] [fixture:
semicolons/class-terminator-entity-kept] [fixture:
semicolons/class-terminator-beside-semicolon-kept] [fixture:
semicolons/class-terminator-beside-semicolon-directive-kept] [fixture:
semicolons/class-terminator-touching-directive-kept]

It stays too after a U+2028 or U+2029 and then a comment line. The character is
no whitespace of the line rule and the comment line is removed, so the character
is part of the style: with it, the `<style>` of the SVG that every version of
mermaid.js that counts draws holds no rule of the class that CSS reads, and
without it every one holds the rule, so it stays (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Dropping the `;` alone draws the same in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: treemap/semicolons/class-terminator-after-separator-and-comment-kept]

The `;` stays too, with the character, where a U+2028 or U+2029 stands before
it, with whitespace between them if any, and a comment line follows its line,
directive lines between them included: removing the `;` changes the drawing in
every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the end of the text follows the comment line, nothing continues, and the
`;` stays only where whitespace that is no space or tab stands between the
character and the `;`: the comment line takes that whitespace with it (see
[Semicolons at the end of a style statement](./er.md#semicolons-at-the-end-of-a-style-statement)).

[test: treemap style terminators kept after U+2028 and U+2029 before comments]
[test: treemap a comment line at the end of the text keeps the terminator after
whitespace that is no space or tab] [test: treemap whitespace after U+2028 and
U+2029 keeps the terminator before comments] [test: treemap directive and
comment lines after a style terminator that follows U+2028] [test: treemap style
terminators dropped with a form feed, a space, and a tab]

Where the `;` that the line rule ignores is dropped, a closed directive before
it stays. [Flowchart](./flowchart.md#semicolons) and
[swimlane](./flowchart.md#semicolons) diagrams print this form too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: semicolons/class-terminator-hash-directive-dropped]

Where the `;` that ends the statement stays, the whitespace after it is the run
that indents the next statement: the whitespace between the `;` and a comment or
a directive that follows it on its line, between two directives, and at the end
of the line. mermaid.js counts the whitespace on both sides of a directive as
one run
([Headers and indentation](../../spec/docs/diagrams/treemap.md#headers-and-indentation)),
and reads a second run on the next line as a second indentation, which it
rejects.

[corpus fixture: treemap/gram-indent-around-global-directive] [corpus fixture:
treemap/gram-class-tail-space-next-indent] [corpus fixture:
treemap/gram-class-directive-tail-space-next-indent]

The run moves once to the planned column of the next statement, as in
[Carried indentation](#carried-indentation), so the comment or the directive
touches the `;`, and a comment or a directive touches a directive before it.
When the whitespace on the two sides of a directive makes the run, their sum
counts.

[fixture: semicolons/class-terminator-comment-run-moved] [fixture:
semicolons/class-terminator-directive-run-moved] [fixture:
semicolons/class-terminator-directives-run-moved] [fixture:
semicolons/class-terminator-run-sum-moved]

This holds when a `;` that the line rule ignores follows it, also when
whitespace or a directive lies between the two `;`.

[fixture: semicolons/class-terminator-ignored-run-moved] [fixture:
semicolons/class-terminator-ignored-comment-run-moved] [fixture:
semicolons/class-terminator-semicolons-run-moved] [fixture:
semicolons/class-terminator-directive-semicolon-run-moved]

It holds for a `classDef` without a style, when the next statement is a
`classDef`, and when comment lines and blank lines lie between.

[fixture: semicolons/class-terminator-styleless-run-moved] [fixture:
semicolons/class-terminator-class-run-moved] [fixture:
semicolons/class-terminator-comment-lines-run-moved]

Without whitespace after the `;`, the indentation of the next row is its own and
is printed at its planned column.

[fixture: semicolons/class-terminator-comment-row-indented-kept]

Where no `;` before it ends the statement, a `;` that the line rule ignores,
followed by text on its line, makes that text part of the style, so its
whitespace stays: `classDef zz a:#b ; %% c` keeps its line.

[fixture: semicolons/class-terminator-ignored-text-after-kept]

Keep every other authored semicolon: selected ignored semicolons, a `;` beside
another `;`, and value characters. A segment that holds a kept `;` is formatted
as anywhere else, except where formatting could change which `;` the line rule
ignores. The rule reads a segment from the first `:` after `style` or `classDef`
to the last `#` before its last kept `;`, with no whitespace between the `:` and
the `#` (see [Semicolons](./flowchart.md#semicolons)), so the gaps and the
padding inside that stretch keep whether they hold whitespace, a run becoming
one space, and the rest of the segment follows the ordinary rules of this
diagram. A name with whitespace between its `:` and its `#`, such as
`"style:  #red;inside"`, holds no stretch, and the run there becomes one space
as in any other name (see [Names](#names)). Text that no part of the layout
holds stays as written. A statement over several lines whose lines, joined with
one space or with nothing, could change which `;` the line rule ignores keeps
the text of each segment, up to its last kept `;`, as written; any other
statement over several lines is formatted like one on a single line, with the
one-space gap before a non-null style that
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) takes
from [flowchart](./flowchart.md#whitespace-between-tokens) and
[ER](./er.md#styles-and-classes) diagrams.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted] [fixture: semicolons/name-colon-run-hash]
[fixture: semicolons/protected-class-column] [fixture:
semicolons/style-gap-joined]

Protected segments of a statement over several lines retain their source
columns, with no extra indentation on their inner lines. If a kept line
constrains a row boundary, the body stays as written apart from description
blocks already converted to the colon form. Indenting a section while keeping
its child's source column makes mermaid.js draw another figure, so preserving
the body's indentation takes precedence over ordinary line and spacing choices.

[fixture: treemap/semicolons/terminator]

[fixture: treemap/semicolons/name]

[fixture: treemap/semicolons/selected]

[fixture: treemap/semicolons/two]

[fixture: treemap/semicolons/body-kept]

[fixture: treemap/semicolons/multiline-columns]

[fixture: treemap/semicolons/protected-class-column]

[fixture: treemap/semicolons/protected-class-zero]

[fixture: treemap/semicolons/protected-class-tabs]

[test: treemap/semicolons/protected-later-atom]

When the two spaces before `%% c` in `accDescr {`, a line break, and
`style:}accDescr{# d};  %% c` indent the next row, the body keeps that
indentation. The preceding line `accDescr {%%{init: {}}%%first}` still takes the
[colon form](./compatibility.md#a-description-block-on-one-line),
`accDescr: %%{init: {}}%% first`, with
[one space on each side of the directive](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same).

[fixture: treemap/description-blocks/directive-before-text-in-kept-body]

The same colon form puts one space before a directive before the opening brace.
It prints `accDescr %%{init: {}}%% {c}` as `accDescr %%{init: {}}%%: c`. In
`accDescr {%%{init: {}}%%first  word   %%{x}%%}`, the spaces between the words
and those before the last directive each become one space, giving
`accDescr: %%{init: {}}%% first word %%{x}%%`.

[fixture: treemap/description-blocks/directive-before-brace-in-kept-body]
[fixture: treemap/description-blocks/text-runs-in-kept-body]

Input (escaped): `"treemap\nclassDef zz\n   color:#navy;;"`.

Output
([semicolons/protected-class-column-output.mmd](../tests/fixtures/treemap/semicolons/protected-class-column-output.mmd)):

```mmd
treemap
  classDef zz
   color:#navy;;
```

### Title

Use shared common-line placement: trim ordinary common-whitespace edges and
print one space before a nonempty value, or bare `title` for
null/whitespace-only text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between `title` and its nonempty value for spaces and tabs, as Prettier prints
`return  x` as `return x;`, and drops the spaces and tabs at the end of a line,
so a title of spaces and tabs only prints bare `title`. The formatter prints a
run of spaces and tabs inside the text as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
without rewriting quote-looking text. Quotes in title text stay because removing
them changes the drawing. Never take a value from the next physical line, across
comments or directives. Trivia-bearing values retain their written boundaries. A
directive between touching parts of a title disappears before mermaid.js reads
the text, so `title A%%{init: {}}%%B` is the title `AB`. Adding whitespace
beside that directive would change the title to `A B`, so the touching
boundaries stay. Where only directives follow the text of a title, they are
printed with one space before each that has spaces or tabs before it, and the
spaces and tabs after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[corpus fixture: treemap/common-quotes-entities]

[corpus fixture: treemap/directive-title]

[fixture: title/title-directives-end-blanks-dropped] [fixture:
title/inline-directive-contact-kept]

A `title` with no text, written with whitespace before a directive or a comment
on its line, is printed with one space before the first of them, whether the
whitespace is one character or more, a tab, or, before a directive, a space and
a U+2028 or U+2029 (a title of whitespace only is a bare `title`), and with none
where nothing is written between the keyword and the directive: `title`, a
space, and `%%{init: {}}%%` is printed as it is, and `title`, three spaces, and
`%%{init: {}}%%` as the first. The U+2028 or U+2029 before a directive goes
because an editor may draw it as nothing, as a glyph, or as a line break, and
the character hides a boundary between the title and its directive that one
space does not. A U+2028 or U+2029 before a comment that joins the next line
(`title`, two spaces, the character, and `%% c`, with a row after it) keeps the
line as written, as the comment starts after the character: every version that
counts reads the row after the comment as the text of the title, so the title is
`"A":1` and there is no leaf, while with one space before the comment the title
is empty and the row is a leaf (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The one whitespace character after the keyword is part of the keyword to
mermaid.js, so a title with no text ends at its keyword, and that character is a
gap of the line like the whitespace after a title with text.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: title/bare-title-directive-one-space] [fixture:
title/bare-title-directive-spaces] [fixture: title/bare-title-directive-tab]
[fixture: title/bare-title-directive-touching] [fixture:
title/bare-title-comment-spaces] [fixture:
title/bare-title-unclosed-directive-spaces] [test:
treemap/title/bare-title-directive-space-and-line-separator] [test:
treemap/title/bare-title-directive-space-and-paragraph-separator] [test:
treemap/title/bare-title-directive-spaces-and-line-separator] [test:
treemap/title/bare-title-comment-after-line-separator-kept] [test:
treemap/title/bare-title-comment-after-paragraph-separator-kept]

A U+2028 or U+2029 after a `title`, an `accTitle:` line, or an `accDescr:` line,
or after the keyword where the line has no text, with a comment after it, ends
the line where no line that holds text stands right after the comment lines: the
directives and the comment are printed on lines of their own, also where a
directive stands before the character or a `;` on the line, as in
`title style:#x;` (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
One space stands before the comment after a directive, as before a comment after
something on its line (see [Comments](#comments)): `title`, a space, the
character, a space, `%%{x}%%`, two spaces, `%% c`, a blank line, and `"A":1`
print `title`, `%%{x}%% %% c`, a blank line, and `  "A": 1`, the same the second
time.

[test: treemap/title/bare-title-line-separator-directive-comment-touch] [test:
treemap/title/bare-title-paragraph-separator-tabs-directive-comment-touch]
[test:
treemap/title/bare-title-line-separator-directive-comment-touch-before-directive-line]
[test: treemap/title/title-text-line-separator-directive-comment-touch] [test:
treemap/title/title-directive-text-line-separator-directive-comment-touch]
[test: treemap/title/acctitle-text-line-separator-directive-comment-touch]
[test: treemap/title/acctitle-bare-line-separator-directive-comment-touch]
[test:
treemap/title/title-text-line-separator-directive-comment-touch-before-directive-line]
[test:
treemap/title/acctitle-text-line-separator-directive-comment-touch-before-directive-line]
[test:
treemap/title/bare-title-paragraph-separator-directive-comment-touch-before-directive-line]
[test:
treemap/title/bare-title-line-separator-directive-comment-touch-before-touching-directives-line]
[test:
treemap/title/title-text-line-separator-directive-comment-touch-before-empty-line-and-directive-line-with-trailing-blanks]
[test:
treemap/title/title-text-line-separator-directive-comment-touch-before-empty-line-and-indented-directive-line]
[test:
treemap/title/title-text-line-separator-directive-comment-touch-before-empty-line-and-directive-line-with-two-directives]
[test:
treemap/title/acctitle-text-paragraph-separator-directive-comment-touch-before-empty-line-and-directive-line-with-trailing-blanks]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-whitespace-line-moved]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-trailing-blanks-moved]
[test:
treemap/title/title-text-line-separator-directive-comment-before-indented-directive-line-moved]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-two-directives-moved]
[test:
treemap/title/acctitle-text-paragraph-separator-directive-comment-before-directive-line-with-trailing-blanks-moved]
[test:
treemap/title/title-text-line-separator-directive-comment-at-end-without-line-feed-one-space]
[test:
treemap/title/bare-title-line-separator-directive-comment-at-end-one-space]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-comment-line-at-end-one-space]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-directive-line-at-end-one-space]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-at-end-one-space]
[test:
treemap/title/acctitle-text-line-separator-directive-comment-before-directive-line-at-end-one-space]
[test:
treemap/title/bare-title-paragraph-separator-directive-comment-before-directive-line-at-end-one-space]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-trailing-blanks-at-end-moved]
[test:
treemap/title/title-text-line-separator-directive-comment-before-indented-directive-line-at-end-moved]
[test: treemap/title/bare-title-directive-before-line-separator-comment-moved]
[test:
treemap/title/acctitle-directive-text-line-separator-directive-comment-moved]
[test:
treemap/title/bare-title-directive-before-line-separator-directive-comment-before-empty-line-one-space]
[test:
treemap/title/acctitle-directive-text-line-separator-directive-comment-before-empty-line-one-space]
[test:
treemap/title/title-text-directive-before-line-separator-directive-comment-before-empty-line-one-space]
[test:
treemap/title/title-text-directive-before-paragraph-separator-directive-comment-before-empty-line-one-space]
[test:
treemap/title/title-text-ignored-semicolon-line-separator-directive-comment-moved]
[test:
treemap/title/title-text-two-ignored-semicolons-line-separator-directive-comment-moved]

The line stays as written where a row follows the comment directly, or after
comment lines, lines of directives that hold a comment, or lines that hold a
`;`, and where the text ends with a line that holds two directives with
whitespace between them. A space or a line break in place of the U+2028 or
U+2029 before a row draws another figure, in the versions that count that accept
the text.

[test:
treemap/title/title-text-line-separator-directive-comment-before-two-comment-lines-kept]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-row-kept]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-comment-line-kept]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-empty-line-and-comment-line-kept]
[test:
treemap/title/bare-title-line-separator-directive-comment-before-directive-comment-line-kept]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-semicolon-kept]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-semicolon-at-end-kept]
[test:
treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-two-directives-at-end-kept]
[test:
treemap/title/acctitle-text-paragraph-separator-directive-comment-before-directive-line-with-semicolon-at-end-kept]
[test:
treemap/title/bare-title-directive-before-line-separator-directive-comment-before-row-kept]
[test:
treemap/title/acctitle-directive-text-line-separator-directive-comment-before-row-kept]

A directive that is not closed after the character takes the rest of the text
where the text after it does not start with a word character and holds no U+2028
or U+2029, so the line is not broken at the character either: `title T`, the
character, `%%{x`, a blank line, and `"A":1` print `title T %%{x`, a blank line,
and `"A":1`. Where a word follows, the directive takes that word as its argument
and the whitespace after it, and where a U+2028 or U+2029 stops the other text,
the directive takes the character as whitespace; either way the text after it
goes on the line of the title (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)),
so mermaid.js keeps the whitespace around the character in the title, and the
line stays as written: with `y` before `"A":1`, the title is `T`, a space, the
character, a space, and `"A":1`.

[test: treemap/title/title-text-line-separator-unclosed-directive-joins-rest]
[test: treemap/title/title-text-line-separator-unclosed-directive-word-kept]
[test: treemap title: U+2028 after the free-text argument of a directive that is
not closed, before two lines] [test: treemap title: U+2029 after the free-text
argument of a directive that is not closed, before two lines]

A comment line after an empty title aligns with the next statement without
becoming the title's value. The comment follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints a
comment line at the level of the statements around it, as it indents
`// before child` and `b();` one level inside `if (a) { … }`.

[fixture: treemap/title/empty-next-comment]

A title that was not written indented is printed at the start of its line, and
the rows below it stay one step in: one that starts its line stays there, and
one that follows the header on its line (`treemaptitle T`) goes to the start of
the next line. The separation from the header follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
[ER diagrams](./er.md#statements-one-per-line) and
[Gantt charts](./gantt.md#statements-one-per-line) print a statement written on
the header's line on a line of its own too. The oldest version that counts
rejects a title, an `accTitle`, and an `accDescr` that is indented, while the
other versions that count read the same statement at the start of its line and
one step in and draw both the same, so printing it one step in would give a text
that the oldest version that counts rejects (see
[Treemap parentage and authored values](./compatibility.md#treemap-parentage-and-authored-values)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A comment line before such a title aligns with it. A title that is indented in
the source is printed one step in, like the other statements, since the oldest
version that counts rejects it as written too.

[fixture: treemap/header/common] [fixture:
treemap/title/after-header-spaced-line-start] [fixture: treemap/title/padding]

[fixture: treemap/title/empty-next-comment]

[fixture: treemap/title/empty-next-directive]

[fixture: treemap/title/whitespace]

[fixture: treemap/title/quotes]

[fixture: treemap/title/line-start-kept]

[fixture: treemap/title/line-start-after-row-kept]

[fixture: treemap/title/line-start-tab-rows-kept]

[fixture: treemap/title/line-start-comment-aligned]

[fixture: treemap/title/indented-at-body-step]

Input (escaped): `"treemap\ntitle\t  Topic  words \t\n\"AfterTitle\":3"`.

Output
([title/padding-output.mmd](../tests/fixtures/treemap/title/padding-output.mmd)):

```mmd
treemap
title Topic words
  "AfterTitle": 3
```

### Accessibility lines

Use the shared `accTitle: value` and `accDescr: value` layout: colon touching
the keyword, one space before a trimmed nonempty value, and no space after an
empty colon. Keep internal text, except that a run of spaces and tabs inside an
`accDescr:` or `accTitle:` value is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but a tab that stands alone in an `accTitle:` value stays, since the tooltip
shows it; braces after a colon remain line text.

[fixture: treemap/accessibility-lines/acc-title-single-tab-kept]

[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these
equivalent outer gaps for spaces and tabs: those of the colon of a key, and none
at the end of a line. Trivia retains boundaries and no next-line value is
joined. An accessibility value ends at a line terminator or at the first `%%`,
so a statement on the next line is not part of it: mermaid.js reads `accTitle:`
followed by a leaf line as an empty title and a separate leaf. Joining the leaf
to the value changes the accessible text, so the line boundary stays. Where only
directives follow the text of the value, they are printed with one space before
each that has spaces or tabs before it, and the spaces and tabs after the last
one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[corpus fixture: treemap/common-acctitle-next-statement]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]

An `accTitle` or `accDescr` statement is placed like a title: it is printed at
the start of its line unless it was written indented, in which case it is
printed one step in (see [Title](#title)). The step is that of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), which puts a line
inside a block one level deeper than the header, as Prettier prints the lines
inside a block.

[fixture: treemap/accessibility-lines/title-padding]

[fixture: treemap/accessibility-lines/description-padding]

[fixture: treemap/accessibility-lines/title-empty]

[fixture: treemap/accessibility-lines/description-empty]

[fixture: treemap/accessibility-lines/colon-braces]

[fixture: treemap/accessibility-lines/title-line-start-kept]

[fixture: treemap/accessibility-lines/description-line-start-kept]

[fixture: treemap/accessibility-lines/title-indented-at-body-step]

[fixture: treemap/accessibility-lines/description-indented-at-body-step]

[fixture: treemap/accessibility-lines/title-glued-after-header]

[fixture: treemap/accessibility-lines/trivia]

[test: treemap/accessibility-lines/unicode-edges]

Input (escaped): `"treemap\naccTitle \t: \t Access  words \t"`.

Output
([accessibility-lines/title-padding-output.mmd](../tests/fixtures/treemap/accessibility-lines/title-padding-output.mmd)):

```mmd
treemap
accTitle: Access words
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
For blocks that keep their braces, put one space between `accDescr` and `{`,
even when they originally touched.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it for spaces
and tabs, as Prettier prints `class A{}` as `class A {}`. Whitespace-only
interiors become `{}` because no text needs surrounding padding. Join plain
opener whitespace, keep comment/directive contents and comment boundaries, place
a directive between `accDescr` and `{` on one line as under
[Directives](./flowchart.md#directives), and align body lines one step inside
the line that holds the `{` while retaining internal blank lines. Mermaid
discards indentation after LF from the description.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. Rule 1 keeps the line
breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. The body uses the configured
indentation, including tabs and the positive minimum step at width zero. Align a
separate opener with the comment or the directive that stands on a line of its
own before it. A directive on the `accDescr` line puts the `{` one level inside
the statement. A separate `}` aligns with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or a
later line that the `{` stands on. Where a directive starts that later line, it
stands one level inside the statement, as a directive on a line of its own does;
where a comment or a directive stands on a line of its own before the `{`, the
line of the `{` stands at the level of that comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). The first `}` still closes the block. A block that was not written
indented is printed at the start of its line, with its body one step inside it
(see [Title](#title)). A block on one line that holds only directives has no
space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: treemap/description-blocks/empty-block-directive-braces] [fixture:
treemap/description-blocks/blank-lines-at-the-ends-dropped] [fixture:
treemap/description-blocks/brace-on-a-later-line] [fixture:
treemap/description-blocks/brace-on-a-later-line-comment-only] [fixture:
treemap/description-blocks/directive-before-the-brace] [fixture:
treemap/description-blocks/directive-starts-brace-line]

[fixture: treemap/description-blocks/block-touching-with-text-fixed] [fixture:
treemap/description-blocks/empty]

[fixture: treemap/description-blocks/touching]

[fixture: treemap/description-blocks/spaced]

[fixture: treemap/description-blocks/left-touching]

[fixture: treemap/description-blocks/right-touching]

[fixture: treemap/description-blocks/continuation] [fixture:
treemap/description-blocks/blank-line-run-collapsed]

[fixture: treemap/description-blocks/body-tabs]

[fixture: treemap/description-blocks/opener-newline]

[fixture: treemap/description-blocks/directive-only]

[fixture: treemap/description-blocks/comment-only]

[fixture: treemap/description-blocks/opener-comment]

[fixture: treemap/description-blocks/opener-directive]

[fixture: treemap/description-blocks/line-start-kept]

[fixture: treemap/description-blocks/indented-at-body-step]

[fixture: treemap/description-blocks/spaced-after-header-line-start]

[corpus fixture: treemap/common-block-first-close]

[test: treemap/description-blocks/unicode-empty]

[test: treemap/description-blocks/unicode-opener]

Input (escaped):
`"treemap\naccDescr  {\n  first\n\n    second\n}\n\"AfterDescription\":3"`.

Output
([description-blocks/continuation-output.mmd](../tests/fixtures/treemap/description-blocks/continuation-output.mmd)):

```mmd
treemap
accDescr {
  first

  second
}
  "AfterDescription": 3
```

A line of text of a description block (`accDescr { … }`) may end in whitespace.
Every whitespace character at the end of a line of text is dropped but U+2028
and U+2029, since the figure of every version that counts is the same without
them (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Spaces and tabs are dropped as the row The end of a line of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, and a
character such as a form feed or a no-break space is printed as a space is
there, as
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
says. Where the Db of the pinned version holds them at the end of a line, the
change is an exception of the kind that
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
defines. A run of that whitespace before a closed directive that only other
directives or the `}` of the block follow on its line becomes one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints one space
before a comment after something on its line. A U+2028 or a U+2029 does not end
a line of the text, so one between parts of the text stays as written, with the
spaces and tabs between it and the text before it on its line. A line of text
that a comment line after U+2028 or U+2029 joins to the line before it keeps the
whitespace at its end, except where only whitespace follows up to a `}` on a
line of its own (see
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
and directives follow such a `;` up to a `}` on its line, the whitespace before
the `;` is not printed. The block stays as written, though, after another `;`
with only whitespace and directives between them, and where a U+2028 or a U+2029
follows the `;`, or a whitespace character other than a space or a tab stands
between the `;` and a directive after it. The block also stays as written where
the line of the `}` holds a `;` that the line rule ignores after another `;`
with only whitespace and directives between them. Where the block does not stay
as written and no U+2028 or U+2029 stands in the whitespace before the `}`, one
space stands before the `}` where whitespace stood before it, and none where
none did.

[test: accessibility blocks: treemap runs before an ignored semicolon that text
follows] [test: accessibility blocks: treemap runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: treemap runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
treemap no-break space before a comment line is left out] [test: accessibility
blocks: treemap no-break space before a directive line after text is left out]
[test: accessibility blocks: treemap no-break space in a block printed with the
colon is left out] [test: accessibility blocks: treemap no-break space on the
line of the brace before a comment line] [fixture:
description-blocks/block-run-before-ignored-semicolon] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: treemap no-break-space-at-line-ends] [test: accessibility blocks:
treemap line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: treemap line-separator-after-the-opening-brace] [test: accessibility
blocks: treemap no-break-space-before-brace-one-space] [test: accessibility
blocks: treemap whitespace-before-line-separators-kept] [test: accessibility
blocks: treemap whitespace-at-the-end-of-the-text] [test: accessibility blocks:
treemap line joined by a comment line keeps its spaces] [test: accessibility
blocks: treemap line joined by a comment line before the brace]

### Long lines

Do not wrap names at printWidth, since a line is not wrapped
([forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)); do
not wrap numbers because mermaid.js rejects the inserted line break. Styles stay
unwrapped, and common values stay unwrapped because mermaid.js rejects the
inserted line break. Keep authored value line breaks rather than treating them
as layout opportunities.

[fixture: treemap/long-lines/name-and-number]

[fixture: treemap/long-lines/style-and-title]

Input (escaped):
`"treemap\n\"A deliberately long name preserves every word and its internal spaces\":12345678901234567890"`.

Options: `{"printWidth":20}`.

Output
([long-lines/name-and-number-output.mmd](../tests/fixtures/treemap/long-lines/name-and-number-output.mmd)):

```mmd
treemap
  "A deliberately long name preserves every word and its internal spaces": 12345678901234567890
```

### Component newlines

Join trivia-free leaf name/separator/number and selector component newlines into
ordinary spacing. These component boundaries admit equivalent layouts. Keep gaps
containing comments/directives and their required newlines. A selector after a
native comment keeps the line feed in front of it because removing it changes
the drawing. Separate selector markers and identifiers start at column one
because spaces/tabs there reject; leaf separator/number continuations align with
their statement unless an earlier native-comment gap already supplies an
indentation run, when no second run is added. A comment line inside these
component gaps stands at the column of its statement, as under
[Comments](#comments). A directive, a `%%` alone, and a `%%{` that is no
directive on a line of their own there start at column one, except in the class
style separator described in [Style gaps](#style-gaps): every version that
counts rejects an indented `%%` alone there. A directive stays at column one,
because mermaid.js removes a directive but not the spaces or tabs before it: in
the printed layout, where the statement and its parts are indented, an indented
one leaves a line of spaces between them, which every version that counts
rejects (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Comments between statements follow [Comments](#comments).

[corpus fixture: treemap/comment-value-selector-gap]

[fixture: treemap/component-newlines/leaf]

[fixture: treemap/component-newlines/leaf-comment]

[fixture: treemap/component-newlines/selector-comment]

[fixture: treemap/component-newlines/selector-directive]

[fixture: treemap/component-newlines/number-comment]

[fixture: treemap/component-newlines/leaf-inline-space]

[fixture: treemap/comments/between-components] [fixture:
treemap/comments/between-components-after-a-directive] [fixture:
treemap/comments/between-components-percent-lines]

[corpus fixture: treemap/comment-leaf-separator-indent]

Input (escaped): `"treemap\n\"Selector\":2%% gap\n:::zz"`.

Output
([component-newlines/selector-comment-output.mmd](../tests/fixtures/treemap/component-newlines/selector-comment-output.mmd)):

```mmd
treemap
  "Selector": 2%% gap
:::zz
```

### Comments

Align standalone comment lines with the next statement, or the last statement at
EOF, to show their association. This applies whether the comment was shallower
or deeper than that statement, including before a dedent.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment line
among the statements one configured step below the header, as Prettier prints
every line inside a block at one level, whatever it holds. A comment line before
a child, or after the last statement where that is a child, aligns with that
child, which stands deeper since indentation determines parentage. The comment
follows the row Lines inside a block of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier gives
`// before child` and `b();` the same indentation inside `if (a) { … }`; the
child’s deeper column preserves its parentage.

[fixture: treemap/comments/aligned-depths] [fixture:
treemap/comments/standalone] [fixture: treemap/comments/aligned-final]

The aligned forms include `%% text`, `%%!`, `%%!x`, `%%%`, and `%% {x}`. A `%%`
followed only by spaces and tabs is printed as a `%%` with nothing after it is,
at column one. Successive comment lines align together, even across blank lines.
This follows the row Lines inside a block of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier gives
comments and statements the same indentation inside `if (a) { … }`, including
across a blank line.

A `%%` comment that follows only directives on its line, and that mermaid.js
removes as a comment line without the spaces and tabs at its end, touches no
header and no row, so one space stands before it, as in `%%{x}%% %% c`:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a comment after
something on its line one space before it, and mermaid.js removes the directive,
the space, and the comment together. Read without its directives, a `%%` that a
`{` follows, or that nothing follows once the spaces and tabs at the end of the
line are left out, is no comment line for mermaid.js, which rejects it after a
space, so it is printed touching.

[fixture: treemap/comments/after-a-directive-on-its-line] [fixture:
treemap/comments/bare-mark-after-a-directive-kept] [fixture:
treemap/comments/brace-after-a-mark-after-a-directive-kept]

A comment on the line of a header or of a row touches it as printed, also where
such a line follows.

[fixture: treemap/comments/line-comment-before-a-directive-comment-line]

[fixture: treemap/comments/aligned-forms] [fixture:
treemap/comments/aligned-blank-lines]

Use the same configured indentation as the statement, including tabs and the
positive minimum step at tabWidth zero. Comments follow the statement
indentation of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as
Prettier indents `// before child` and `b();` alike inside `if (a) { … }`. The
positive minimum step keeps parentage: `"TabsChild"` written without indentation
is a root of its own, drawn apart from the child of `"TabsRoot"`, in every
version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: treemap/comments/aligned-tabs] [fixture:
treemap/comments/aligned-zero]

Comments before the header or in a body without statements stand at column one.
The first column reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: treemap/prefix/comment] [fixture: treemap/comments/only-comments]

Between statements, keep a line of only `%%`, a line starting with `%%{` without
being a directive, and a standalone directive at column one: indenting the final
standalone directive in this mixed run at EOF is rejected in every version that
counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Keep this distinction in mixed runs and at EOF.

[fixture: treemap/comments/native-bare] [fixture:
treemap/comments/native-nonword] [fixture: treemap/comments/unclosed-directive]
[fixture: treemap/comments/mixed-directives] [fixture:
treemap/comments/native-final]

Gaps inside statements follow [Component newlines](#component-newlines) and
[Style gaps](#style-gaps). Comment lines around an empty description block or a
semicolon-protected title still align with the following statement. These
comments follow the row Lines inside a block of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier indents
a comment and its surrounding statements alike inside `if (a) { … }`.

[fixture: treemap/comments/aligned-empty-description] [fixture:
treemap/comments/aligned-protected-title]

A comment that touches the text of a `title`, `accTitle:`, or `accDescr:` line
has one space before it too, as Prettier prints `x = 1;// c` as `x = 1; // c`,
and so does one that touches a description block that is
[printed as a line](./compatibility.md#a-description-block-on-one-line) with a
`:`. Elsewhere a comment that touches stays touching, since mermaid.js reads
whitespace there as indentation. So after the `}` of a description block that
keeps its braces, a comment stands against the `}`, also where the written text
has whitespace there.

[fixture: treemap/comments/kept-empty-block-comment-at-end-kept] [fixture:
treemap/comments/kept-empty-block-comment-before-row-kept] [fixture:
treemap/comments/kept-lines-block-comment-at-end-kept] [fixture:
treemap/comments/kept-lines-block-comment-before-row-kept] [fixture:
treemap/comments/kept-commented-block-comment-at-end-kept] [fixture:
treemap/comments/kept-commented-block-comment-before-row-kept] [fixture:
treemap/comments/kept-block-spaced-comment-joined] [fixture:
treemap/comments/semicolon-block-line-comment-spaced]

Keep inline comments on their line and preserve content, marks, order and
ownership; spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. When
whitespace before an inline comment supplied the next row’s indent, move it to
that row even if the comment then touches the preceding token. A space before
the comment would be indentation as well: mermaid.js reads the spaces and tabs
at the end of a line as the indentation of the next row (the specification's
[Headers and indentation](../../spec/docs/diagrams/treemap.md#headers-and-indentation)),
so the next row would have two runs of it, or the text would end with a run that
no row uses, and every version that counts rejects both (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Use the AST hierarchy rather than whitespace already removed with common comment
regions. Native comments retain LS/PS as content. Mermaid.js reads the text
after a U+2028 or U+2029 inside a native comment as part of the comment.
Replacing U+2028 or U+2029 with a line feed would expose that text as diagram
syntax and change the drawing.

[corpus fixture: treemap/comment-ls] [corpus fixture: treemap/comment-ps]

[test: treemap/comments/standalone-ls] [test: treemap/comments/standalone-ps]
[fixture: treemap/comments/standalone]

[fixture: treemap/comments/native-bare]

[fixture: treemap/comments/native-nonword]

[fixture: treemap/comments/carried-space]

[fixture: treemap/comments/carried-tab]

[fixture: treemap/comments/removed-indent]

[fixture: treemap/comments/header-inline]

[fixture: treemap/comments/tail]

[test: treemap/comments/native-ls-ps]

Input (escaped):
`"treemap\n\"Top\"\n%% before child\n    \"Tip\":2\n%% final comment"`.

Output
([comments/standalone-output.mmd](../tests/fixtures/treemap/comments/standalone-output.mmd)):

```mmd
treemap
  "Top"
    %% before child
    "Tip": 2
    %% final comment
```

### Directives

Keep Root directive text, order and component/value ownership (swapping two
`init` directives that set the same option changes the drawing); standalone
directives start at column one so removal leaves no extra indentation run,
except in [Style gaps](#style-gaps). For directives inside a row-leading unit,
count spaces/tabs on both sides. One character of that indentation stands after
each closed directive, also where the directive touched what follows it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
beside a block comment. These characters are shortened from the last gap
backwards where the indentation does not hold them, and the remaining configured
indentation stands before the first directive. Earlier-line carried units move
once instead. Keep necessary class keyword/name whitespace and never use a
directive as its substitute. Mermaid.js requires whitespace between `classDef`
and its class name after the directives are removed. A directive supplies no
separating whitespace, so removing both gaps around it would leave the rejected
form `classDefzz`; at least one whitespace character stays.

A directive that is not closed takes the whitespace after its argument, line
breaks included, so the next row goes on its line (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)),
and the rows on that line are read from the indentation before the first of
them. `"A" %%{x: w`, a line break, and `  "B": 1` make `B` a child of `A`, and
with `A` indented by two spaces `B` is its sibling in every version of
mermaid.js that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A body with such a line is printed as written, as it is for a kept line that
constrains a row boundary (see [Semicolons](#semicolons)), but for the
whitespace at the end of a line after a word argument. The same holds for two
rows on one line with a directive that is not closed between them, since the
directive takes the whitespace after its argument, which is the indentation of
the second row. A description block that is printed as an `accDescr:` line and a
statement after it on the same line stay on that line too, where the last
directive between them is not closed: the formatter would break the line before
the statement, the directive would take that line break, and the `accDescr:`
line is read to the end of its line, so that the statement would become part of
the description. The block keeps its braces, and where the statement is a row,
the body is printed as written.

[fixture: treemap/directives/unclosed-directive-joins-rows-kept] [fixture:
treemap/directives/unclosed-directive-between-rows-kept] [fixture:
treemap/directives/unclosed-directive-child-kept] [fixture:
treemap/directives/unclosed-directive-after-a-description-block-kept] [fixture:
treemap/directives/unclosed-directive-after-a-description-block-before-a-title-kept]
[fixture: treemap/directives/unclosed-directive-after-a-block-over-lines-kept]
[fixture:
treemap/directives/unclosed-directive-after-a-block-with-two-lines-of-text]
[fixture:
treemap/directives/closed-directive-after-an-unclosed-one-after-a-block]

With useTabs, the supplied indentation is printed as tabs, and the one
whitespace character after a directive is a space, as beside a comment. The
whitespace on both sides of the directive is one indentation unit, in which each
character counts once whatever its kind (see [Tabs](#tabs)), so the level is the
same.

[fixture: treemap/directives/leading-use-tabs] [fixture:
treemap/directives/leading] [fixture:
treemap/header/directive-before-a-moved-verbatim-section-use-tabs]

[fixture: treemap/directives/shortened]

[fixture: treemap/directives/multiple]

[fixture: treemap/directives/unclosed-directive-after-a-touching-one-spaced]

[fixture: treemap/directives/multiline]

[fixture: treemap/directives/standalone]

[fixture: treemap/directives/carried]

[fixture: treemap/directives/name]

[fixture: treemap/directives/class-gap]

[fixture: treemap/directives/style]

[fixture: treemap/directives/selector]

The spaces and tabs between a directive and a `title` or a description block
that stays on the line of the header are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: treemap/directives/before-header-line-description-block-spaced]
[fixture: treemap/directives/before-header-line-title-spaced]

Input (escaped): `"treemap\n\"Top\"\n %%{wrap}%% \"Tip\":2"`.

Output
([directives/leading-output.mmd](../tests/fixtures/treemap/directives/leading-output.mmd)):

```mmd
treemap
  "Top"
   %%{wrap}%% "Tip": 2
```

### Prefix

Use shared root placement for ordinary pre-header comments, directives and blank
lines. Preserve a detection second-scan single-line percent form as its Comment,
with its inner Root directive printed once. There is no native hidden YAML form
to promote into frontmatter; retained YAML that cannot be read remains rejected.

[fixture: treemap/prefix/comment]

[fixture: treemap/prefix/second-scan]

[corpus fixture: treemap/bare-line-space]

[corpus fixture: treemap/detect-retained-bare-lf-control]

[corpus fixture: treemap/retained-yaml-no-bare]

Input (escaped): `"\n  %% leading note\ntreemap\n\"Prefix\":2"`.

Output
([prefix/comment-output.mmd](../tests/fixtures/treemap/prefix/comment-output.mmd)):

```mmd
%% leading note
treemap
  "Prefix": 2
```

### Blank lines

Keep at most one ordinary blank line and remove ordinary blanks at document/body
edges, choosing a bounded separation between statements. Prettier prints a run
of blank lines as one and none at the start or the end of a block or of the
file, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these
blank-line gaps. First move any meaningful whitespace-only indentation run to
its row. Preserve blank lines inside names, descriptions, directives and common
comment regions as owned text. The interior of a directive stays as written
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints the interior of a block comment as written, except where the interior has
several lines and every line after the first, the line of the closing mark
included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says. Blank lines inside a quoted name
stay.

[corpus fixture: treemap/lex-string-multiline] [fixture:
treemap/blank-lines/directive-star-interior-moved]

Blank lines between a comment line and its following statement do not change the
comment's target column.

[fixture: treemap/blank-lines/comments] [fixture:
treemap/comments/aligned-blank-lines] [fixture: treemap/blank-lines/ordinary]

[fixture: treemap/blank-lines/comments]

[fixture: treemap/blank-lines/indent-run]

[fixture: treemap/blank-lines/name-interior]

Input (escaped): `"treemap\n\n\"Top\"\n\n\n \"Tip\":2\n\n"`.

Output
([blank-lines/ordinary-output.mmd](../tests/fixtures/treemap/blank-lines/ordinary-output.mmd)):

```mmd
treemap
  "Top"

    "Tip": 2
```

### Trailing whitespace

Decide by owner rather than trimming every line. Retain tails inside names and
directives; comments follow [Comments](#comments). The interior of a directive
stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. The whitespace at the end of a style is dropped, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops the spaces and
tabs at the end of a line, as Prettier prints `a = 1;   ` as `a = 1;`; common
line values use their shared exterior trimming. A multiline name keeps the
whitespace at the ends of its lines. Exterior runs after structural text may
supply the next row’s indent and move there once. Mermaid.js counts this run as
the following row’s indentation, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints that row one
level below its parent, as Prettier prints statements inside `if (a) { … }` one
level in. This keeps authored values and parentage distinct. The fixtures
contain significant trailing whitespace that code blocks cannot display
reliably.

[corpus fixture: treemap/lex-string-multiline] [fixture:
treemap/trailing-whitespace/directive-star-interior-moved]

[fixture: treemap/trailing-whitespace/comment-content]

[fixture: treemap/trailing-whitespace/directive-content]

[fixture: treemap/trailing-whitespace/string-content]

[fixture: treemap/trailing-whitespace/style-content]

[fixture: treemap/styles/trailing]

### Line terminators and unicode

Use shared host EOL handling: physical CR and CRLF reach the printer as LF,
including inside values, and output follows endOfLine. Prettier converts CR and
CRLF to LF before the plugin reads the text, and the printer writes the line
ending that `endOfLine` selects (see [kanban](./kanban.md#line-terminators)).
Keep LS/PS, NBSP and BOM where they belong to value text; native comments do not
end at LS/PS. Ordinary common-value edges trim common Unicode whitespace, and
class separators admit it. This does not add Unicode row indentation. The host
removes/restores a file-leading BOM with the shared frontmatter limitation.

[test: treemap/line-terminators-and-unicode/cr-structure]

[test: treemap/line-terminators-and-unicode/crlf-values]

[test: treemap/line-terminators-and-unicode/unicode-values]

[test: treemap/line-terminators-and-unicode/frontmatter-cr]

[test: treemap/line-terminators-and-unicode/leading-bom]

[test: treemap/line-terminators-and-unicode/output-crlf]

[test: treemap/line-terminators-and-unicode/output-cr]

### Frontmatter yaml

Format only safe real leading frontmatter through shared guarded YAML
formatting. Safe leading frontmatter uses Prettier’s YAML formatter, as
[Frontmatter](./compatibility.md#frontmatter) specifies;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore gives no
space before and one after mapping key colons, and one space inside braces
holding named values. The `---` lines are printed without the spaces and tabs at
their ends, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the end of a line and as Prettier prints the front matter of Markdown and CSS.
Keep malformed YAML, HTML quote hazards and bodies that formatting could turn
into fences as written. The frontmatter line `title: "<a b=\"c\">"` stays, since
every version of mermaid.js that counts rejects `title: '<a b="c">'` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
YAML nested values and block scalars use at least one space at tabWidth zero. At
zero width, mermaid.js rejects a block scalar and draws the diagram differently
when a nested `config` value is no longer nested (see
[Frontmatter](./compatibility.md#frontmatter)). These guards preserve
preprocessing and values while ordinary safe YAML gets consistent spacing.

[fixture: treemap/frontmatter-yaml/safe]

[fixture: treemap/frontmatter-yaml/zero]

[fixture: treemap/frontmatter-yaml/indented-delimiters]

[fixture: treemap/frontmatter-yaml/html-guard]

[fixture: treemap/frontmatter-yaml/malformed]

[fixture: treemap/frontmatter-yaml/closing-padding]

[fixture: treemap/frontmatter-yaml/delimiter-guard]

[fixture: treemap/frontmatter-yaml/title-reset]

[corpus fixture: treemap/div-frontmatter-invalid]

Input (escaped):
`"---\ntitle: |\n  First\n  Second\nconfig: {treemap: {padding: 3}}\n---\ntreemap\n\"YamlZero\":2"`.

Options: `{"tabWidth":0}`.

Output
([frontmatter-yaml/zero-output.mmd](../tests/fixtures/treemap/frontmatter-yaml/zero-output.mmd)):

```mmd
---
title: |
 First
 Second
config: { treemap: { padding: 3 } }
---
treemap
 "YamlZero": 2
```

### Source order

Preserve every body occurrence and ordered sibling/root, including
empty/duplicate names and sections, unused/repeated classes, forward or
unresolved selectors and empty common assignments. Do not sort, merge or remove
them: class accumulation, resets, order or parentage can change. Swapping two
`classDef` statements of one class that set the same property changes the
drawing. Swapping two `title` lines changes the drawing. Swapping two `accTitle`
lines, two `accDescr` lines, or two `accDescr` blocks changes the accessible
text. Print authored syntax rather than rebuilding it from the normalized Db.

[fixture: treemap/source-order/repetitions]

[fixture: treemap/source-order/same-property-class-definitions]

[fixture: treemap/source-order/names-and-selectors]

[fixture: treemap/source-order/empty-assignments]

[corpus fixture: treemap/db-duplicate-names]

[corpus fixture: treemap/db-class-unused]

Input (escaped):
`"treemap\n\"Top\"\n \"Right\":2\n \"Left\":1\nclassDef zz color:red;\nclassDef zz fill:blue;\ntitle Earlier\ntitle"`.

Output
([source-order/repetitions-output.mmd](../tests/fixtures/treemap/source-order/repetitions-output.mmd)):

```mmd
treemap
  "Top"
    "Right": 2
    "Left": 1
  classDef zz color: red
  classDef zz fill: blue
title Earlier
title
```

### Final newline

End ordinary accepted text with one configured newline, including empty bodies,
rows, common statements, closed blocks and comments. This follows the shared
file boundary choice. Prettier ends a file with one line break and no blank line
before it, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
that final line break. Value tails remain owned text, and a protected body
ending keeps its source ending. An unfinished Root directive reaching EOF gains
the final line break too. A rejected unused indentation run is never repaired.

A final standalone comment line aligns with the last statement. The final
comment follows the row Lines inside a block of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier gives
`// last` the indentation of the preceding statement inside `if (a) { … }`.

[fixture: treemap/final-newline/comment] [fixture:
treemap/comments/aligned-final] [fixture: treemap/final-newline/row]

[fixture: treemap/final-newline/common]

[fixture: treemap/final-newline/block]

[fixture: treemap/final-newline/comment]

[fixture: treemap/final-newline/open-directive]

Input (escaped): `"treemap\n\"FinalComment\":2\n%% final"`.

Output
([final-newline/comment-output.mmd](../tests/fixtures/treemap/final-newline/comment-output.mmd)):

```mmd
treemap
  "FinalComment": 2
  %% final
```

### Specified readings

Use the six existing specified readings: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque, bare-percent-line-before-header and c4-keyword-anywhere.
Reject atomic cuts without repair, separate frontmatter HTML effects, leave
embedded data opaque, and retain the selected diagram across later C4 words. No
treemap-specific acceptance key is removed for opaque comparison. Compare
accepted corpus text with its recorded specified Db; raw-rejected cases have no
raw Db to compare.

[corpus fixture: treemap/directive-header-middle]

[corpus fixture: treemap/div-semicolon-number-atom]

[corpus fixture: treemap/div-html-frontmatter-reverse]

[corpus fixture: treemap/div-html-frontmatter-title-value]

[corpus fixture: treemap/div-html-frontmatter-style-value]

[corpus fixture: treemap/div-frontmatter-invalid]

[corpus fixture: treemap/bare-before-header-space]

[corpus fixture: treemap/c4-component-section]

[corpus fixture: treemap/tail-leaf-semicolon]

[test: treemap/specified-readings/bare-unicode]

### Markdown fences

Apply these rules to the dedented payload; the Markdown host supplies
fence/list/quote indentation. Do not add container columns to value
continuations. Test host output and idempotence separately from the payload Db.
The host trims padding on the final code line, including style tails; this
limits authored-byte preservation while leaving the reading unchanged in the
tested cases. Rejected fences follow the host’s unchanged-code route.

[corpus fixture: treemap/lex-string-multiline]

[test: treemap Markdown: top-level]

[test: treemap Markdown: list]

[test: treemap Markdown: quote]

[test: treemap Markdown: zero]

[test: treemap Markdown: tabs]

[test: treemap Markdown: carried-indent]

[test: treemap Markdown: directives-comments]

[test: treemap Markdown: glued-class]

[test: treemap Markdown: protected]

[test: treemap Markdown: description]

[test: treemap Markdown: frontmatter]

[test: treemap Markdown: final-style-padding]

[test: treemap Markdown: rejected]

Input:

````markdown
```mermaid
treemap"HostRoot"
 "HostChild":3
```
````

Output:

````markdown
```mermaid
treemap
  "HostRoot"
    "HostChild": 3
```
````
