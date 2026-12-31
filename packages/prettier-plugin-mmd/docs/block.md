# Block diagram formatting rules

Japanese version: [block.ja.md](./block.ja.md)

How prettier-plugin-mmd formats a block diagram. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. A block diagram is a header followed
by statements that need no separator: a line break is whitespace like a space,
so any number of statements may stand on a line, and a statement may run over
several lines. Ordinary whitespace is formatted as the rules below state;
block-arrow direction whitespace stays as written because changing it changes
the drawing (see [Shapes](#shapes)), `class` id whitespace stays for the same
reason (see [Styles](#styles)), and `style` whitespace is formatted as its rule
states.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, as Prettier prints the lines
inside a block. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts
the statements of a composite one level deeper than its `block:` line and `end`
at the level of `block:`, as Prettier prints the lines inside a block. A level
is what Prettier's `useTabs` and `tabWidth` options say: two spaces by default.
The indentation written in the input is not kept: whitespace at the start of a
line is nothing to mermaid.js, so the printer chooses it from the structure
alone, and every text has one form. The nesting shows where a composite starts
and ends, which `block:` and `end` alone would not once composites nest deeply.
The header, and a comment line before it, stand at the first column, also where
whitespace was written before them.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) places
the comment at the first column, as in [flowcharts](./flowchart.md#comments); it
starts at the left edge like the header, so it does not appear indented under
nothing. A header at the first column is easier to find than an indented one.

[fixture: indentation/statements-one-level-deeper] [fixture:
indentation/composite-body-one-level-deeper-end-at-the-level-of-block] [fixture:
indentation/nested-composites] [fixture:
indentation/written-indentation-dropped] [fixture:
indentation/header-leading-whitespace] [fixture: indentation/tab-width-4]
[fixture: indentation/use-tabs] [fixture:
indentation/comment-before-the-header-at-the-first-column] [fixture:
indentation/header-block]

Input
([indentation/composite-body-one-level-deeper-end-at-the-level-of-block-input.mmd](../tests/fixtures/block/indentation/composite-body-one-level-deeper-end-at-the-level-of-block-input.mmd)):

```mmd
block-beta
columns 3
a
block:group1:2
columns 2
h
i
end
d
```

Output
([indentation/composite-body-one-level-deeper-end-at-the-level-of-block-output.mmd](../tests/fixtures/block/indentation/composite-body-one-level-deeper-end-at-the-level-of-block-output.mmd)):

```mmd
block-beta
  columns 3
  a
  block: group1:2
    columns 2
    h
    i
  end
  d
```

### Composites

A composite stands on three kinds of lines: the line of `block:` and its node,
the lines of its statements, and the line of `end`. `block` and `block-beta` are
printed as written, for the reason given under [Header](#header). The keyword
`block:` holds its colon, and one space separates it from its node: `block:G` is
printed `block: G`, and `block:G:2` is printed `block: G:2`, the colon of the
width touching the node as it does elsewhere in a block diagram, for the reason
given under [Shapes](#shapes).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `block:` and its node, as Prettier prints `return  x` as
`return x;`. mermaid.js reads `block: G` and `block:G` alike, and so do all the
versions that count, so none needs the touching form (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
mermaid.js rejects a space before the colon (`block : G`), so the printer never
writes it. Whitespace may stand after `block:`, line feeds included, and a gap
of spaces, tabs, or a line break is printed as the one space: `block:`, a line
break, and `G` become `block: G`. A directive in that gap has a space on each
side (see [Directives](#directives)). The first statement after the head, and
the statement after `end`, go to lines of their own, also where the composite
was written on one line (`block:G a b end`), so that every composite is laid out
in the same way and the indentation shows its body:
[state diagrams](./state.md#composite-states) split a nonempty body written on
one line too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this layout. `end` stands on a line of its own, at the level of its `block:`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts `end` at the
level of its `block:` line, as Prettier prints the lines inside a block.

[fixture: composites/space-after-the-colon] [fixture:
composites/tab-after-the-colon] [fixture:
composites/directive-between-the-colon-and-the-node] [fixture:
composites/colon-and-node-on-different-lines] [fixture: composites/width-kept]
[fixture: composites/width-colon-touches-the-node] [fixture:
composites/shape-touches-the-node] [fixture:
composites/block-without-a-node-kept] [fixture:
composites/block-beta-without-a-node-kept] [fixture:
composites/composite-on-one-line-split] [fixture:
composites/statement-after-end-on-a-line-of-its-own] [fixture:
composites/first-statement-after-the-head-on-a-line-of-its-own] [fixture:
composites/composite-between-rows] [fixture:
composites/end-on-a-line-of-its-own] [fixture:
composites/head-over-lines-joined]

A `;` that the line rule ignores after an `end`, with only whitespace between
the two, is dropped where the `end` of the composite around it follows it, with
only whitespace between the two, and goes to a line of its own, and where no
other `;` stands on its line before that `end`: `x["style:#x"] end; end` is
printed with each `end` on a line of its own and without the `;`, while
`x["style:#x;z"] end; end` and `%%{a;}%% x["style:#x"] end; end` keep it. A `;`
after that `end`, as in `end; end %%{a;}%%`, is on another line and does not
count.

[fixture:
composites/ignored-semicolon-before-the-end-of-the-composite-around-dropped]
[fixture:
composites/ignored-semicolon-before-the-end-after-a-percent-id-dropped]
[fixture: composites/ignored-semicolon-before-the-end-beside-another-kept]
[fixture:
composites/ignored-semicolon-before-an-end-and-a-directive-with-a-semicolon-dropped]
[fixture:
composites/ignored-semicolon-before-the-end-after-a-directive-with-a-semicolon-kept]

Input
([composites/space-after-the-colon-input.mmd](../tests/fixtures/block/composites/space-after-the-colon-input.mmd)):

```mmd
block-beta
block:G
a
end
block: H
b
end
block:   I
c
end
```

Output
([composites/space-after-the-colon-output.mmd](../tests/fixtures/block/composites/space-after-the-colon-output.mmd)):

```mmd
block-beta
  block: G
    a
  end
  block: H
    b
  end
  block: I
    c
  end
```

Input
([composites/composite-on-one-line-split-input.mmd](../tests/fixtures/block/composites/composite-on-one-line-split-input.mmd)):

```mmd
block-beta
block:G a b end
```

Output
([composites/composite-on-one-line-split-output.mmd](../tests/fixtures/block/composites/composite-on-one-line-split-output.mmd)):

```mmd
block-beta
  block: G
    a b
  end
```

### Rows

Most diagrams stand each statement on a line of its own. A block diagram does
not, because a run of nodes and `space` blocks on one line is a row of the grid
that a `columns` statement sets, and the documentation of mermaid.js writes them
so (`a b c`, `a["A label"] b:2 c:2 d`, `Start(("Start")) space:2`). Putting each
node on a line of its own would hide the rows, and the number of columns would
have to be counted again from the `columns` statement. A run of nodes and
`space` blocks on one line stays on that line.

[fixture: rows/documentation-row-with-widths] [fixture: rows/space-in-a-row]

A run of node statements, with their widths, shapes, and links, and `space`
statements on a line stays on that line, with one space between two statements,
and the line break between two of them in the source stays where it is; empty
lines become one. Every other statement stands on a line of its own: a `columns`
statement, the head of a composite, `end`, `classDef`, `class`, `style`, and an
empty description block, so that a statement after `columns 3` on its line goes
to the next line (`columns 3 a b c` is printed as `columns 3` and a row
`a b c`).
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as [flowchart](./flowchart.md#statements-one-per-line) prints each statement
on a line of its own. The printer adds no line break between two statements of a
row and removes none, so formatting again finds the same rows. A statement that
runs over several lines is the exception: it is printed on one line for the
reason given under [Multi-line statements](#multi-line-statements), and the
statements after it on its last line stay with it (`A -->`, a line break, and
`B C` are printed `A --> B C`).

[fixture: rows/rows-kept] [fixture: rows/line-break-between-statements-kept]
[fixture: rows/edges-in-a-row] [fixture: rows/touching-statements-apart]
[fixture: rows/space-then-node-touching-apart] [fixture:
rows/continuation-line-then-statement-stays-in-the-row] [fixture:
rows/columns-then-row-split] [fixture:
rows/class-definition-on-a-line-of-its-own] [fixture:
rows/style-on-a-line-of-its-own] [fixture: rows/class-on-a-line-of-its-own]
[fixture: rows/empty-description-block-on-a-line-of-its-own] [fixture:
rows/composite-on-lines-of-its-own] [fixture: rows/row-in-a-composite]

A line that holds a `;` that stays is an exception: its statements stay on it,
as `b; columns 2` does (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: rows/semicolon-line-kept]

A statement that starts with `%%` is not moved to the start of a line:
mermaid.js reads `%%x` after a node as an id, and a line that starts with `%%x`
is a comment line and is removed (see [Comments](#comments)). A line that holds
such a statement stays on one line, with its statements laid out as any other,
and none of them goes to a line of its own: `columns 3 a %%x b` stays on one
line, and so does `block-beta %%x`.

[fixture: rows/percent-id-stays-in-its-row] [fixture:
rows/percent-id-keeps-columns-with-it] [fixture:
rows/percent-id-after-columns-not-moved] [fixture:
rows/percent-id-keeps-statements-before-it] [fixture:
rows/percent-id-after-end-not-moved] [fixture:
rows/percent-id-statements-formatted] [fixture: rows/percent-only-id-not-moved]
[fixture: rows/percent-id-in-a-composite] [fixture:
rows/percent-id-after-the-header-stays-on-the-line]

Input
([rows/rows-kept-input.mmd](../tests/fixtures/block/rows/rows-kept-input.mmd)):

```mmd
block-beta
columns 3
a b c
d   e   f
```

Output
([rows/rows-kept-output.mmd](../tests/fixtures/block/rows/rows-kept-output.mmd)):

```mmd
block-beta
  columns 3
  a b c
  d e f
```

Input
([rows/columns-then-row-split-input.mmd](../tests/fixtures/block/rows/columns-then-row-split-input.mmd)):

```mmd
block-beta
columns 3 a b c
```

Output
([rows/columns-then-row-split-output.mmd](../tests/fixtures/block/rows/columns-then-row-split-output.mmd)):

```mmd
block-beta
  columns 3
  a b c
```

Input
([rows/percent-id-keeps-columns-with-it-input.mmd](../tests/fixtures/block/rows/percent-id-keeps-columns-with-it-input.mmd)):

```mmd
block-beta
columns 3 a %%x b
```

Output
([rows/percent-id-keeps-columns-with-it-output.mmd](../tests/fixtures/block/rows/percent-id-keeps-columns-with-it-output.mmd)):

```mmd
block-beta
  columns 3 a %%x b
```

### Blank lines

A run of empty lines becomes one empty line, and there is none at the start of
the text, none between the header and the first statement, and none at the end
of the text. A blank line is not held in the Db. Prettier prints the same empty
lines in code (see [Blank lines](./flowchart.md#blank-lines)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty
lines: Prettier prints a run of empty lines as one and drops the empty lines at
the start and at the end of a file or of a block in JavaScript and CSS, and
[Gantt](./gantt.md#blank-lines), [journey](./journey.md#blank-lines), and
[sankey](./sankey.md#blank-lines) print a run of empty lines as one and drop the
empty lines at the start and at the end of a body, and every other diagram type
drops the empty lines at the start of the text, before its header.

[fixture: blank-lines/runs-become-one] [fixture:
blank-lines/none-after-the-header] [fixture: blank-lines/none-at-the-end]
[fixture: blank-lines/between-rows] [fixture:
blank-lines/none-at-the-start-and-end-of-a-composite] [fixture:
blank-lines/after-a-composite] [fixture: blank-lines/whitespace-only-lines]

Input
([blank-lines/runs-become-one-input.mmd](../tests/fixtures/block/blank-lines/runs-become-one-input.mmd)):

```mmd
block-beta
a



b
```

Output
([blank-lines/runs-become-one-output.mmd](../tests/fixtures/block/blank-lines/runs-become-one-output.mmd)):

```mmd
block-beta
  a

  b
```

### Header

The header, `block-beta` or `block`, is printed as written: mermaid.js reads
them as the same diagram type, but some versions that count detect `block-beta`
only, and the examples of the documentation of mermaid.js write `block` (see
[The names of a header](./compatibility.md#the-names-of-a-header) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The whitespace before it is dropped (see [Indentation](#indentation)), and a
statement after it on its line goes to a line of its own (see [Rows](#rows)), as
[ER diagrams](./er.md#statements-one-per-line) and
[Gantt charts](./gantt.md#statements-one-per-line) move a statement off the
header line;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this header/body separation.

[fixture: header/block-beta-kept] [fixture: header/block-kept] [fixture:
header/statement-after-the-header-on-a-line-of-its-own] [fixture:
header/columns-after-the-header-on-a-line-of-its-own] [fixture:
header/leading-whitespace-dropped]

Input
([header/statement-after-the-header-on-a-line-of-its-own-input.mmd](../tests/fixtures/block/header/statement-after-the-header-on-a-line-of-its-own-input.mmd)):

```mmd
block-beta a b
c
```

Output
([header/statement-after-the-header-on-a-line-of-its-own-output.mmd](../tests/fixtures/block/header/statement-after-the-header-on-a-line-of-its-own-output.mmd)):

```mmd
block-beta
  a b
  c
```

### Keyword case

A block diagram reads its words in lower case only: `COLUMNS`, `SPACE`, `STYLE`,
and `CLASSDEF` are ids, not keywords, and stay as written: changing `SPACE` to
lower case changes the drawing. The header is the exception (see
[Header](#header)).

[fixture: keyword-case/keywords-kept]

Input (escaped): `"block-beta\nCOLUMNS 2\nSPACE\nSTYLE A\nCLASSDEF c"`.

Output
([keyword-case/keywords-kept-output.mmd](../tests/fixtures/block/keyword-case/keywords-kept-output.mmd)):

```mmd
block-beta
  COLUMNS 2
  SPACE
  STYLE A
  CLASSDEF c
```

### Columns and space

`columns` is followed by its number or `auto` after one space, whatever
whitespace was written between them (a tab, a line break): mermaid.js reads any
whitespace there, and the form is one line;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `columns` and what it takes, as Prettier prints
`return  x` as `return x;`. `space:2` is printed with the `:` touching, by the
rule of
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace):
every version of mermaid.js that counts rejects `space: 2`, so no space follows
the colon, and none stands before it either (`a :2` is printed `a:2`) (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A `space` statement and a `columns` statement are never moved to another place:
the last `columns` statement of a block is its columns, wherever it stands, and
moving a `space` statement changes the drawing.

[fixture: columns-and-space/one-space-after-columns] [fixture:
columns-and-space/tab-after-columns] [fixture:
columns-and-space/line-break-after-columns] [fixture: columns-and-space/auto]
[fixture: columns-and-space/space-width-touching] [fixture:
columns-and-space/last-columns-kept-where-written] [fixture:
columns-and-space/space-kept-where-written] [fixture:
columns-and-space/columns-in-a-composite] [fixture:
columns-and-space/comment-line-inside-kept]

Input
([columns-and-space/line-break-after-columns-input.mmd](../tests/fixtures/block/columns-and-space/line-break-after-columns-input.mmd)):

```mmd
block-beta
columns
3
```

Output
([columns-and-space/line-break-after-columns-output.mmd](../tests/fixtures/block/columns-and-space/line-break-after-columns-output.mmd)):

```mmd
block-beta
  columns 3
```

Input
([columns-and-space/last-columns-kept-where-written-input.mmd](../tests/fixtures/block/columns-and-space/last-columns-kept-where-written-input.mmd)):

```mmd
block-beta
columns 2
a b c
columns 3
d
```

Output
([columns-and-space/last-columns-kept-where-written-output.mmd](../tests/fixtures/block/columns-and-space/last-columns-kept-where-written-output.mmd)):

```mmd
block-beta
  columns 2
  a b c
  columns 3
  d
```

### Shapes

An id and the shape after it touch (`A("x")`, `B[["y"]]`), also where whitespace
was written between them (`A ("x")`): mermaid.js reads the whitespace between an
id and an opening alike, so the form is a choice, and touching shows that the id
and its shape are one node, so that `A ("x") B` is not read as three. It is how
the documentation of mermaid.js writes shapes. The `:` of a width touches what
is before it and what follows (`A:3`, `B["b"]:2`). Every version that counts
rejects whitespace after it (`A: 3`, `A : 3`), and Prettier prints no colon with
a space before it alone, so a space before it (`A :3`, which they read the same)
is not printed either (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace),
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count),
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The `:` of `space:2` must touch.

[fixture: shapes/shape-touches-the-id] [fixture:
shapes/shape-on-the-next-line-joined] [fixture: shapes/shape-touching-kept]
[fixture: shapes/other-openings-and-closings] [fixture:
shapes/width-colon-touches-the-id] [fixture: shapes/width-after-a-shape]
[fixture: shapes/width-colon-on-the-next-line-joined] [fixture:
shapes/shape-and-width-in-a-row] [fixture: shapes/shape-on-a-target] [fixture:
shapes/directive-between-the-id-and-the-shape] [fixture:
shapes/comment-line-between-the-id-and-the-shape-kept]

A block arrow `<["x"]>` touches its id, and `(` touches the `>` before it
(`C<["z"]>(right)`). [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this for spaces and tabs, as Prettier prints `Array <string>` in
TypeScript as `Array<string>`, and `f (a)` in JavaScript as `f(a)`. The
directions inside the parentheses are printed as written: mermaid.js keeps the
whitespace after a direction and before the first one (`(right down)` has the
direction `right ` and `( up)` has ` up`), so whitespace there is in the Db, and
so is the lack of a `,` (`(rightdown)` has the directions `right` and `down`).
The whitespace after a `,` is in no direction; one space stands there:
`(right,down)` and `(right, down)` are printed `(right, down)`, as rule 1 gives
for spaces and tabs after a comma (see
[The whitespace beside a mark](./printed-form.md#1-the-whitespace-beside-a-mark)).
No space is added, though, where the line rule of mermaid.js can need the
characters around the `,` to touch: where the line holds `style` or `classDef`,
a `:`, a `#`, and after them a `;` that is printed, in that order, and a `:`
before the `,` and a `#` after it have no whitespace from the one to the other.
In `a<["style:"]>(x,down)b["#y;"]` mermaid.js ignores the `;`, which it would
read with a space after the `,`, so `(x,down)` stays. In
`a<["style:"]>(x,down)  b["#y;"]` the spaces before `b` already part the `:`
from the `#`, and it is printed `a<["style:"]>(x, down) b["#y;"]`. In
`block:a<["style:"]>(x,down)b["#y"] end;` the only `;` ends the `end` and is
left out, so the space is added.

[fixture: shapes/block-arrow-comma-on-kept-line] [fixture:
shapes/block-arrow-comma-between-touching-colon-and-hash] [fixture:
shapes/block-arrow-comma-before-a-semicolon-left-out]

A U+2028 or U+2029 before the `)`, before the `,`, or after the `(` of the
directions is a character of the direction beside it: mermaid.js reads another
direction, and every version that counts draws another figure where it is left
out (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: U+2028 before the closing parenthesis of the directions of a block arrow
stays] [test: U+2029 before the closing parenthesis of the directions of a block
arrow stays] [test: U+2028 after the opening parenthesis of the directions of a
block arrow stays] [test: U+2028 before the comma between the directions of a
block arrow] [test: U+2029 before the comma between the directions of a block
arrow]

A comment line or a directive there keeps its line, and a U+2028 or U+2029 stays
where it is, as the character of the direction beside it (see
[Line separators](#line-separators)). A line break next to a comment or a
directive stays, except a line break after a directive that ends a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
mermaid.js rejects `c<["c"]>(right, %% c` followed by `down)` on the next line,
where the comment has moved onto the direction's line. Before the first
direction, before a `,`, and before the `)`, a comment line or a directive line
stays where it is written, at column one or indented, and the next line is not
indented; after a `,`, the comment line or the directive line and the next line
stand one level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. After the `(`, before a `,`, and before the `)`, a
directive on the direction line keeps its surrounding padding, and a touching
directive stays touching, because removing that padding or separating the
touching directive changes the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
a separated directive keeps its written gap (`(right %%{x}%%, down)` and
`(right%%{x}%%, down)` stay). After a `,` the gap is printed as without the
directive, and the directive has a space on each side where the gap has a space,
as under [Directives](#directives): `(right,  %%{x}%%  down)` and
`(right,%%{x}%%down)` are printed `(right, %%{x}%% down)`. Where the gap holds a
directive and a U+2028 or U+2029, it stays as written: `(right,`, U+2028, and
` %%{x}%% down)` stay. A U+2028 or U+2029 after the `,` with no directive in the
gap is printed as one space (see [Line separators](#line-separators)). Where a
directive ends the line after a `,`, the line break is joined:
`(right, %%{x}%%`, a line break, and `down)` is printed `(right, %%{x}%% down)`.

[fixture: shapes/block-arrow-comma-space] [fixture:
shapes/block-arrow-comma-comment-line] [fixture:
shapes/block-arrow-first-direction-comment-line] [fixture:
shapes/block-arrow-comma-comment-line-indented] [fixture:
shapes/block-arrow-closing-comment-line] [fixture:
shapes/block-arrow-comma-directive-line] [fixture:
shapes/block-arrow-comma-directive-line-indented] [fixture:
shapes/block-arrow-directive-before-comma] [fixture:
shapes/block-arrow-directive-touching-before-comma] [fixture:
shapes/block-arrow-first-direction-comment-line-indented] [fixture:
shapes/block-arrow-first-direction-directive-line] [fixture:
shapes/block-arrow-first-direction-directive-line-indented] [fixture:
shapes/block-arrow-closing-comment-line-indented] [fixture:
shapes/block-arrow-closing-directive-line] [fixture:
shapes/block-arrow-closing-directive-line-indented] [fixture:
shapes/block-arrow-directive-after-open-parenthesis] [fixture:
shapes/block-arrow-directive-before-closing-parenthesis] [fixture:
shapes/block-arrow-directive-after-comma] [fixture:
shapes/block-arrow-directive-after-comma-at-the-end-of-the-line] [test: U+2028
and a directive after the comma between the directions of a block arrow, a space
after the U+2028 and after the directive] [test: U+2028 and a directive after
the comma between the directions of a block arrow, nothing around the directive]
[test: U+2029 and a directive after the comma between the directions of a block
arrow, a space after the U+2029 and after the directive] [test: U+2029 and a
directive after the comma between the directions of a block arrow, nothing
around the directive] [test: a space, U+2028, and a directive after the comma
between the directions of a block arrow] [test: a directive, spaces, and U+2028
after the comma between the directions of a block arrow] [test: U+2028 after the
comma between the directions of a block arrow] [test: U+2029 after the comma
between the directions of a block arrow] [test: U+2028 before the comma between
the directions of a block arrow] [test: U+2029 before the comma between the
directions of a block arrow] [fixture: shapes/block-arrow-touches-the-id]
[fixture: shapes/block-arrow-parenthesis-touches-the-closing] [fixture:
shapes/block-arrow-directions-as-written] [fixture:
shapes/block-arrow-directions-whitespace-kept] [fixture:
shapes/block-arrow-with-a-width]

A label is a string, between the quotes of the grammar, and is printed as
written with the line breaks inside it; a run of spaces and tabs inside the
label of a shape, a block arrow included, is printed as one space, except where
the settings of the diagram
[set `flowchart.htmlLabels` to false](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
or its frontmatter or directives declare `white-space`, and in the label that a
`classDef` or a `style` reaches with the property (`classDef k white\-space:pre`
and `class A k`, or `style A white-space:pre`). A style of a `style` that starts
with `color:` or `text-align:` is the style of the label, of a block arrow too,
and CSS reads it, so it reaches the label where it declares the property, also
after a `;` (`style A color:red;white-space:pre`). Any other style reaches the
label of a shape where it names the property, and does not reach that of a block
arrow, since mermaid.js puts it on the arrow. Where the settings set
`flowchart.htmlLabels` to false, where `white-space` is declared, and in a label
that a `classDef` or a `style` reaches, some of the versions of mermaid.js that
count draw the runs between the words, so collapsing them changes the drawing
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A label that holds one of some HTML tags, such as a `<pre>`, keeps its runs as
well, and so does the value of an attribute of a tag, such as an `href` (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: shapes/label-runs-collapsed] [fixture:
shapes/block-arrow-label-runs-collapsed] [fixture:
shapes/block-arrow-style-runs-collapsed] [fixture:
shapes/style-color-white-space-runs-kept] [fixture:
shapes/style-color-hash-runs-collapsed] [fixture:
shapes/block-arrow-style-color-white-space-runs-kept] [fixture:
shapes/block-arrow-style-text-align-white-space-runs-kept] [fixture:
shapes/block-arrow-style-escaped-white-space-runs-kept] [fixture:
shapes/block-arrow-style-spaced-color-runs-collapsed] [fixture:
shapes/block-arrow-html-labels-runs-kept] [fixture:
shapes/block-arrow-white-space-classdef-runs-kept] [fixture:
shapes/block-arrow-tag-runs-kept] [fixture:
shapes/html-labels-directive-runs-kept] [fixture:
shapes/html-labels-frontmatter-runs-kept] [fixture:
shapes/html-labels-long-label-runs-kept] [fixture:
shapes/html-labels-composite-label-runs-kept] [fixture:
shapes/html-labels-initialize-runs-kept] [fixture:
shapes/html-labels-comment-runs-collapsed] [fixture:
shapes/escaped-html-labels-directive-runs-kept] [fixture:
shapes/escaped-html-labels-frontmatter-runs-kept] [fixture:
shapes/uppercase-html-labels-runs-collapsed] [fixture:
shapes/html-labels-zero-runs-kept] [fixture:
shapes/html-labels-string-false-runs-kept] [fixture:
shapes/html-labels-string-null-runs-kept] [fixture:
shapes/html-labels-string-zero-runs-kept] [fixture:
shapes/html-labels-spaced-uppercase-false-runs-kept] [fixture:
shapes/html-labels-true-runs-collapsed] [fixture:
shapes/html-labels-other-string-runs-collapsed] [fixture:
shapes/html-labels-top-level-false-runs-collapsed] [fixture:
shapes/html-labels-block-key-false-runs-collapsed] [fixture:
shapes/quote-only-escape-runs-collapsed] [fixture:
shapes/label-backslash-runs-collapsed] [fixture:
shapes/escaped-classdef-runs-kept] [fixture:
shapes/escaped-other-shape-classdef-runs-collapsed] [fixture:
shapes/escaped-unused-classdef-runs-collapsed] [fixture:
shapes/escaped-composite-classdef-runs-collapsed] [fixture:
shapes/white-space-later-directive-theme-css-runs-kept] [fixture:
shapes/white-space-classdef-runs-kept] [fixture:
shapes/white-space-default-classdef-runs-kept] [fixture:
shapes/white-space-second-style-classdef-runs-kept] [fixture:
shapes/white-space-uppercase-classdef-runs-kept] [fixture:
shapes/white-space-collapse-classdef-runs-kept] [fixture:
shapes/white-space-split-by-directive-classdef-runs-kept] [fixture:
shapes/white-space-split-by-ignored-semicolon-classdef-runs-kept] [fixture:
shapes/white-space-semicolon-second-classdef-runs-collapsed] [fixture:
shapes/white-space-comment-in-name-classdef-runs-kept] [fixture:
shapes/white-space-value-classdef-runs-collapsed] [fixture:
shapes/white-space-longer-property-classdef-runs-collapsed] [fixture:
shapes/white-space-style-runs-kept] [fixture:
shapes/white-space-second-style-runs-kept] [fixture:
shapes/white-space-space-before-colon-style-runs-kept] [fixture:
shapes/white-space-split-by-directive-style-runs-kept] [fixture:
shapes/white-space-style-in-composite-runs-kept] [fixture:
shapes/white-space-classdef-in-composite-runs-kept] [fixture:
shapes/white-space-style-other-shape-runs-collapsed] [fixture:
shapes/white-space-style-composite-runs-collapsed] [fixture:
shapes/white-space-uppercase-style-runs-collapsed] [fixture:
shapes/white-space-collapse-style-runs-collapsed] [fixture:
shapes/white-space-semicolon-second-style-runs-collapsed] [fixture:
shapes/white-space-normal-classdef-runs-kept] [fixture:
shapes/white-space-normal-style-runs-kept] [fixture:
shapes/white-space-class-two-words-runs-kept] [fixture:
shapes/white-space-class-id-after-space-runs-collapsed] [fixture:
shapes/white-space-class-id-before-comma-runs-kept] [fixture:
shapes/white-space-class-ids-comma-runs-kept] [fixture:
shapes/white-space-redefined-classdef-runs-kept] [fixture:
shapes/white-space-class-before-classdef-runs-kept] [fixture:
shapes/white-space-class-case-runs-collapsed]

A run at an end of the label of a shape stays as written in a diagram whose
frontmatter or directives declare `white-space` and in the label that a
`classDef` or a `style` reaches. Otherwise it is printed as one space: none of
the versions that count draws the run there.

[fixture: shapes/html-labels-label-end-runs-collapsed] [fixture:
shapes/html-labels-label-tabs] [fixture: shapes/escaped-frontmatter-runs-kept]
[fixture: shapes/escaped-classdef-runs-kept] [fixture:
shapes/escaped-style-runs-collapsed]

A line break inside the quotes is a character of the label, not whitespace
between words: a label with a line break between `a` and `b` is another label in
the Db than `a b`, and the pinned version draws the first on two lines and the
second on one, so the line break stays. The quotes are part of the syntax:
mermaid.js rejects a label without them.

[fixture: shapes/label-runs-collapsed]

Input
([shapes/shape-touches-the-id-input.mmd](../tests/fixtures/block/shapes/shape-touches-the-id-input.mmd)):

```mmd
block-beta
A ("x")
B   [["y"]]
D {"d"}
```

Output
([shapes/shape-touches-the-id-output.mmd](../tests/fixtures/block/shapes/shape-touches-the-id-output.mmd)):

```mmd
block-beta
  A("x")
  B[["y"]]
  D{"d"}
```

Input
([shapes/block-arrow-directions-as-written-input.mmd](../tests/fixtures/block/shapes/block-arrow-directions-as-written-input.mmd)):

```mmd
block-beta
A<["a"]>(right, down)
B<["b"]>(right down)
C<["c"]>( up)
D<["d"]>(right,down)
E<["e"]>(rightdown)
```

Output
([shapes/block-arrow-directions-as-written-output.mmd](../tests/fixtures/block/shapes/block-arrow-directions-as-written-output.mmd)):

```mmd
block-beta
  A<["a"]>(right, down)
  B<["b"]>(right down)
  C<["c"]>( up)
  D<["d"]>(right, down)
  E<["e"]>(rightdown)
```

Input
([shapes/label-runs-collapsed-input.mmd](../tests/fixtures/block/shapes/label-runs-collapsed-input.mmd)):

```mmd
block-beta
A["  two  spaces  "]
B["a
   b"]
```

Output
([shapes/label-runs-collapsed-output.mmd](../tests/fixtures/block/shapes/label-runs-collapsed-output.mmd)):

```mmd
block-beta
  A[" two spaces "]
  B["a
   b"]
```

### Edges

The arrow of an edge has one space before it and one after it, and so has the
label of a link with one (`A --> B`, `A -- "x" --> B`), also where it was
written touching (`A-->B`, `I--xJ`) or with more whitespace. No space is printed
after a thick line where the `"` immediately after it opens a quoted HTML
attribute value. Elsewhere, mermaid.js reads the same edge with or without the
whitespace around an arrow, so the form is a choice. The documentation of
mermaid.js writes edges this way, and a space between an arrow and the id after
it shows where a marker ends and the id starts (`I --x J`, where `I--xJ` hides
it). An id that ends in `x` or `o` stays apart from the arrow after it in the
same way (`A x --x B`, `Ao --> B`). The line of an arrow is printed in its
shortest form, also after the label of a link: `--->` is `-->`, `-----` is
`---`, `<--->` is `<-->`, `-..->` is `-.->`, and `====>` is `==>`. The length of
the line is not in the Db, and the versions that count draw the same figure from
the shorter line (the versions that do not read a thick line reject both; see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The documentation of mermaid.js writes the arrow `-->` nine times and `--` once
(the opening of the label of a link, `A-- "X" -->B`), and never a longer line of
that kind (`--->`) (see
[The length of an arrow](./compatibility.md#the-length-of-an-arrow)), so rule 3
gives the shortest form for it ([A spelling](./printed-form.md#3-a-spelling)).
The lines `-----`, `-..->`, `====>`, and `<--->` are printed in their shortest
form, since a longer line looks as if its length meant something, although
mermaid.js reads the same arrow from a line of any length. The line `-..-` is
printed in its shortest form too, and so is any other line that starts with `<`,
whatever it ends in: `<---x` is `<--x`, and `<====` is `<===`. In the recorded
pairs, which end in `>`, `x`, `o`, or nothing, in a dashed, a thick, and a
dotted line, the versions that count draw the shortened line the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A line without the `<` that ends in `x` or `o` stays as written, since some of
the versions that count draw `---x` and `--x`, and `---o` and `--o`,
differently. So does a thick line that does not end in `>` (`====`), which some
of them read as ids that differ with the length (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A line of `~` stays as written too: mermaid.js reads it as an id, and its length
is the text of that id, which the Db keeps.

[fixture: edges/spaces-around-an-arrow] [fixture: edges/spaces-around-a-label]
[fixture: edges/end-marker-apart-from-the-id] [fixture: edges/start-marker]
[fixture: edges/id-ending-in-x-or-o] [fixture: edges/arrow-length-shortest]
[fixture: edges/arrow-length-start-marker-shortest] [fixture:
edges/arrow-length-kept-where-drawn-differently] [fixture: edges/line-kinds]
[fixture: edges/label-with-other-opening-arrow] [fixture:
edges/edge-over-lines-joined] [fixture: edges/width-before-the-arrow] [fixture:
edges/edge-with-shapes]

A `"` written against the last `=` of a thick line stays against it where
mermaid.js reads the two as the start of a quoted
[HTML attribute value](../../spec/docs/common.md#html-attribute-quotes): after
`A["<a"]`, in a tag that a later `>` closes, the block after the arrow of
`B ==="C"` is `'C'`, and with a space the `"` would start a string, which every
version of mermaid.js that counts rejects there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: edges/thick-line-tag-id] [fixture: edges/thick-line-tag-shortened]

A chain of links, `A --> B --> C`, is one statement and is printed on one line:
splitting it into `A --> B` and `B --> C` changes the drawing. The printer does
not read the chain better than mermaid.js does; that is for a lint rule.

[fixture: edges/chain-on-one-line] [fixture: edges/chain-over-lines-joined]

The label of a link keeps the runs of spaces and tabs between its words: some of
the versions of mermaid.js that count draw the run when a long label wraps, and
the formatter does not know the width at which it wraps, and some draw it at any
length with `flowchart.htmlLabels: false` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: edges/link-label-runs-kept] [fixture: edges/link-label-long-runs-kept]
[fixture: edges/link-label-html-labels-false-runs-kept] [fixture:
edges/link-label-tabs-kept]

Input
([edges/spaces-around-a-label-input.mmd](../tests/fixtures/block/edges/spaces-around-a-label-input.mmd)):

```mmd
block-beta
A--"x"-->B
C  --  "x"  -->  D
```

Output
([edges/spaces-around-a-label-output.mmd](../tests/fixtures/block/edges/spaces-around-a-label-output.mmd)):

```mmd
block-beta
  A -- "x" --> B
  C -- "x" --> D
```

Input
([edges/chain-on-one-line-input.mmd](../tests/fixtures/block/edges/chain-on-one-line-input.mmd)):

```mmd
block-beta
A-->B-->C
```

Output
([edges/chain-on-one-line-output.mmd](../tests/fixtures/block/edges/chain-on-one-line-output.mmd)):

```mmd
block-beta
  A --> B --> C
```

### Styles

`classDef`, `style`, and `class` are followed by one space, the name of the
class or the id, and one space; the whitespace after the keyword and before the
first style is not in the Db; it becomes one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, one space between a keyword and what it takes (Prettier prints `return  x`
as `return x;`) and between values that follow one another (Prettier prints CSS
`margin: 1px    2px` as `margin: 1px 2px`). The styles of `classDef` and `style`
use the spacing below; the value of a `class` is printed as written, except that
a run of spaces and tabs inside a class name is printed as one space: the Db
changes, but every version of mermaid.js that counts draws the same figure (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
`class A,B c1` stays, since every version of mermaid.js that counts draws
`class A, B c1` differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Terminators follow
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement).
In a `style` and a `class` the whitespace is in the Db.
`style A fill:#f00 , stroke:#333` has a style `fill:#f00 ` and a style
` stroke:#333`; `class A, B c1` looks up the id ` B` with its whitespace, finds
no block `B`, and gives the class to a new block that the diagram does not show;
and the class name of `class A c   d` is `c   d`, and that of `class A , B   c1`
is `, B   c1`, since the whitespace after `A` ends the ids. In a `classDef` or a
`style` statement, each style has no whitespace before the colon of its key and
one space after it where the value is not empty. The `,` between styles has no
whitespace before it and one space after it, as in ER and requirement (see
[Styles and classes](./er.md#styles-and-classes)):
`classDef c fill:#f00 , color:white` is printed
`classDef c fill: #f00, color: white`, and the styles of a `style` statement use
the same form. Rule 1 gives both for spaces and tabs: the colon of a key has no
whitespace before it and one space after it (`color: red` in CSS), and a comma
has none before it and one space after it (Prettier prints `font-family: a,b` as
`font-family: a, b;` in CSS); see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is). A run of
spaces and tabs between the words of a style is printed as one space, and
whether whitespace stands between two words stays as written; a run inside a
string, a comment, or the parentheses of `url(`, and the escape after a
backslash, stay as written, since CSS reads them as part of the value: the
hexadecimal digits and the one space or tab that follows them, or else the next
character, and so does the whitespace around a `,` in a comment or in the
parentheses of `url(`, and around a `,` that a string of a `style` holds (see
below). The Db changes, but mermaid.js draws the same figure (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
The one space between the words of a style is the space that rule 1 gives for
spaces and tabs between values that follow one another, as above.

[fixture: styles/style-colon-spaced] [fixture: styles/style-words-run-spaced]
[fixture: styles/style-string-runs-kept] [fixture: styles/style-url-runs-kept]
[fixture: styles/style-hex-escape-run-spaced]

A U+2028 or U+2029 beside the `,` of the styles of a `classDef` goes away with
the spaces and tabs there: `classDef c fill:red,`, U+2029, `stroke:blue` is
printed `classDef c fill: red, stroke: blue`. Every version of mermaid.js that
counts takes the whitespace at the ends of each style of a `classDef` away, so
both forms draw the same figure, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the spacing
above. One inside a style, as beside the `:`, or beside a `,` in a comment or in
the parentheses of `url(`, keeps the styles as written, and so does one beside a
`,` of the styles of a `style`, where some of the versions that count draw
another figure with a space (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A hexadecimal color beside one is printed in lower case, also where the styles
stay as written, as under [Colors](#colors): `fill:#F00`, U+2028, and
`,stroke:a`, U+2028, `b` prints `#f00`.

[test: U+2029 before the comma of a block classDef statement] [test: U+2028
before a directive before the comma of a block classDef statement] [test: U+2029
after the comma and before a colon in a classDef line of a block diagram] [test:
U+2028 and U+2029 beside the comma of a block classDef statement] [test: U+2029
before the comma in a string of a block classDef statement] [test: U+2029 after
the colon of a style of a block classDef statement] [test: U+2029 after the
comma of a block style statement] [test: U+2028 before the comma in a comment of
a block classDef statement] [test: U+2028 before the comma in the parentheses of
url( of a block classDef statement] [test: U+2028 after a color that ends a
block classDef statement] [test: U+2028 after a color of a block classDef
statement whose styles stay as written] [test: U+2028 before a comma in a class
definition that a line break joins, the color before it is printed in lower
case] [test: U+2029 before a comma in a class definition that a line break
joins, the color before it is printed in lower case]

The colon of a key in a style is the first `:` that no backslash escapes and no
string, comment, or `url(` holds: CSS reads `\:` as a character of a name, the
text of a string or of the parentheses of `url(` as characters of a value, and
the text of a comment is no part of a declaration (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
`classDef k --c\:d:red,fill:var(--c\:d)` is printed
`classDef k --c\:d: red, fill: var(--c\:d)`, and `classDef k /*a:b*/fill:red` is
printed `classDef k /*a:b*/fill: red`. `style A font-family:'a','c  :  d'` is
printed `style A font-family: 'a', 'c  :  d'`, and
`style A fill:red,url(http://x)` is printed `style A fill: red, url(http://x)`:
Prettier prints a `:` inside a string or the parentheses of `url(` in CSS as
written. The `:` after an escaped backslash (`--c\\:red`) is a colon. Nothing is
added after the `:` of a style whose only `:` is escaped (`a\:b` stays as
written), and a comment that is not closed holds the rest of its style
(`classDef k /*a:b fill:red` stays as written), and so does a string or `url(`
that is not closed, as CSS reads it (`style A font-family:'a  :  b` is printed
`style A font-family: 'a  :  b`, and `classDef k font-family:'a  :  b` is
printed `classDef k font-family: 'a  :  b`).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form of a
string or `url(` that is not closed for spaces and tabs: Prettier rejects both
(`a { font-family: 'a:b }` and `a { fill: url(a:b }` are syntax errors in CSS),
so it prints no form for them, and it prints the whitespace around a `:` in the
same text closed as written (`'a  :  b'` and `url(a  :  b)` stay). Closing the
string or the `url(` therefore does not change the whitespace around the `:` in
it. Every version that counts draws a `classDef` that holds a string opened with
`'` directly after the `:` of its key differently from the same text with the
`:` taken as the colon of a key (`classDef k font-family:'a: b`). Some of the
versions that count draw a `style` that holds a string opened with `'` or a
`url(`, a `classDef` that holds a string opened with `'` after another value,
and a `classDef` that holds a `url(` directly after the `:` of its key,
differently (`style A font-family:'a: b`, `style A fill:url(http://x: y`,
`classDef k font-family:x,'a: b`, `classDef k fill:url(http://x: y`) (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: styles/class-def-colon-escaped-kept] [fixture:
styles/style-colon-escaped-kept] [fixture:
styles/class-def-colon-escaped-backslash-spaced] [fixture:
styles/class-def-colon-escaped-space-kept] [fixture:
styles/class-def-colon-escaped-only-kept] [fixture:
styles/class-def-colon-escaped-only-run-spaced] [fixture:
styles/class-def-colon-escaped-only-tab-run-spaced] [fixture:
styles/class-def-colon-in-comment-kept] [fixture:
styles/class-def-colon-after-comment-spaced] [fixture:
styles/class-def-colon-in-open-comment-kept] [fixture:
styles/style-colon-in-comment-kept] [fixture: styles/style-colon-in-string-kept]
[fixture: styles/style-colon-in-open-string-kept] [fixture:
styles/style-colon-in-url-kept] [fixture: styles/style-colon-in-open-url-kept]
[fixture: styles/class-def-colon-in-open-string-after-key-kept] [fixture:
styles/class-def-colon-in-open-url-after-key-kept] [fixture:
styles/style-colon-in-open-string-after-value-kept] [fixture:
styles/style-colon-in-open-string-without-key-kept] [fixture:
styles/style-colon-in-open-url-as-first-and-only-style-kept] [fixture:
styles/class-def-colon-in-open-string-after-value-kept]

A run of spaces, tabs, and form feeds after the last word of a style and before
a `%%` that starts no directive on the same line is printed as one space, unless
the line stays as written for another reason (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between two words of a style, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`; the `%%` and the text after it are
words of the style that holds them.

[test: prints a form feed before a comment as one space]

A backslash does not escape a `,` here: `fill:a\,b ,stroke:c` is printed
`fill: a\, b, stroke: c`. A space after a backslash before the `:` stays, and
the whitespace after that space goes, since no whitespace stands before the
colon of a key (rule 1 for spaces and tabs, as above). The space that stays is
no whitespace beside the colon, since CSS reads the character after a backslash
as a character of the name.

[fixture: styles/style-backslash-before-comma] [fixture:
styles/style-colon-escaped-space-kept] [fixture:
styles/style-colon-escaped-space-run-dropped]

The first whitespace after the digits of a hexadecimal escape before the `:`
stays as well, and the whitespace after it goes: `classDef k fil\6c   :red` is
printed `classDef k fil\6c : red`, and a tab stays as it was written. CSS reads
one whitespace after the escape, a backslash and one to six hexadecimal digits,
as part of it, so it is no gap before the colon, and some of the versions that
count draw a `classDef` without it differently (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
After seven digits the escape ends with the sixth, and the digits after `\\` are
no escape, so the whitespace there is a gap before the colon and goes:
`classDef k fil\0000006c :red` is printed `classDef k fil\0000006c: red`.

[fixture: styles/class-def-colon-hex-escape-space-kept] [fixture:
styles/class-def-colon-hex-escape-run-dropped] [fixture:
styles/class-def-colon-hex-escape-tab-kept] [fixture:
styles/class-def-colon-hex-escape-six-digits-kept] [fixture:
styles/class-def-colon-hex-escape-seven-digits-dropped] [fixture:
styles/class-def-colon-hex-escape-after-backslash-dropped] [fixture:
styles/style-colon-hex-escape-space-kept]

A `style` whose last style ends with a backslash keeps whether whitespace stands
before a `,` after it, a run of whitespace becoming its first character, since
the shapes of a block arrow and of a group put the styles into their `style`
attribute joined with `;` as they are, and the backslash would escape the `;`:
on a block arrow and on a group every version that counts draws another figure
for `style A stroke-width:3px\,stroke:#0f0` than for
`style A stroke-width:3px\ ,stroke:#0f0`, and on any other node some of the
versions that count do (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
`style A stroke-width:3px\ ,stroke:#0f0` is printed
`style A stroke-width: 3px\ , stroke: #0f0`. The first character of the run is
the one that the backslash escapes, and the rest stands before the `,`, where no
whitespace is printed
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs). At the end of the statement, the whitespace after a backslash stays as
written.

[fixture: styles/style-backslash-space-kept] [fixture:
styles/style-backslash-space-plain-node-kept] [fixture:
styles/style-backslash-at-end-kept]

A `classDef` takes the whitespace away first, and is printed in the one form.

[fixture: styles/class-def-backslash-space-dropped]

A style that starts with `color:` or `text-align:` keeps whether whitespace
stands before it, and the name `color` or `text-align` keeps whether whitespace
stands between it and the `:`, a run of whitespace becoming one space, since
mermaid.js puts such a style in the style of the label of a node, and a block
arrow takes it as it is (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`style K fill:#ff0,color:red` is printed `style K fill: #ff0,color: red`, and
`style K color :red` is printed `style K color : red`. A run becomes one space
as every run between the words of a style does, above.

[fixture: styles/style-label-styles-kept] [fixture:
styles/style-color-plain-node-alone-kept] [test: block:
a-color-before-a-semicolon-that-the-line-rule-ignores-stays-in-a-style-that-holds-two-semicolons]
[test: a color before a semicolon, a space, and a semicolon in a style statement
of one line stays as written] [test: a color before two semicolons in a class
definition of one line stays as written] [test: a color, without the semicolon
after it that the line rule ignores, before a directive, in a style statement of
one line] [test: a color, without the semicolon after it that the line rule
ignores, before a directive, in a class definition of one line] [test: a color
before a semicolon that the line rule ignores, a comment after it, in a style
statement of one line] [test: a color before a semicolon that the line rule
ignores, a directive after it, in a class definition that a comment line breaks]
[test: a color before a semicolon that the line rule ignores, in a style
statement that a comment line after U+2028 cuts] [test: a color before a
semicolon after whitespace in a class definition that a comment line breaks]
[test: a color that a space and a character follow in a class definition that a
comment line breaks] [test: a color that a no-break space and a character follow
in a class definition that a comment line breaks stays as written]

The styles of a statement keep their whitespace as written, and its colors are
printed as under [Colors](#colors), where a directive stands between the `,`
that starts a style and its `:`, with only spaces and tabs around it, or where a
style holds a line break outside a directive or the line rule ignores a `;` of
its line that stays (unless its lines are joined as
[Multi-line statements](#multi-line-statements) says), except that, in a
statement that holds a line break, a color that a `;` that the line rule ignores
touches stays as written (see [Multi-line statements](#multi-line-statements));
a statement of one line prints it in lower case, unless a second `;` follows it
(`style a fill:#F00,  stroke:#ABC;  %%{x}%%` is printed
`fill:#f00,  stroke:#abc; %%{x}%%`, while `#ABC;;` and `#ABC; ;` stay). A
directive in the gap before the first style is placed as under
[Directives](./flowchart.md#directives), and where that gap keeps a line break,
it does not keep the styles as written (see
[Multi-line statements](#multi-line-statements)). Any other directive inside the
statement does not keep its styles as written: the directive stays where it
stands, and since mermaid.js reads the styles without it, their gaps are
printed, except that a `:` keeps the whitespace around it where a directive ends
the name before it, stands beside it, or starts the value. A directive beside a
`,` between two styles stays there, and the gap on each side of it is printed as
it is without the directive: `style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is
printed `style A fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A style of directives
alone, which mermaid.js reads as an empty one, is printed as one, and the `,`
after it stands after one space: `classDef c fill:#f00,%%{wrap}%%,stroke:#333`
is printed `classDef c fill: #f00, %%{wrap}%% , stroke: #333`. A `,` inside a
directive separates no two styles:
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. Where the line rule
keeps the `;`, because whitespace stands between the `:` and the `#`, the `;` is
part of the text, and a color that touches it stays as written, in a statement
of one line as well (`classDef c fill: #F00;`, and
`style a fill: #F00,stroke: #ABC;` is printed
`style a fill: #f00,stroke: #ABC;`); a color that a space, a tab, or a form feed
separates from it is in lower case (`#f00 ;`), and one that any other character
separates from it stays; the first character after the color decides. A
directive after the last style is no part of the statement, which is formatted
as usual. A `%%` that starts no directive and stands before any U+2028 or U+2029
is part of the style that holds it, and the whitespace inside that style is
printed as in any other style: `style B fill:green   %%   note` is printed
`style B fill: green %% note`, and `style B fill:red %%   note,   stroke:blue`
is printed `style B fill: red %% note, stroke: blue` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
The whitespace at the end of the statement is dropped, as in a flowchart (see
[Style trailing whitespace](./flowchart.md#style-trailing-whitespace)).

[fixture: styles/class-definition-spaces] [fixture:
styles/style-comment-mark-and-directive-after-last-style-formatted] [fixture:
styles/style-percent-text-spaced] [fixture: styles/style-spaces] [fixture:
styles/class-spaces] [fixture: styles/style-commas-spaced] [fixture:
styles/class-definition-commas-spaced] [fixture:
styles/class-definition-comma-spaced] [fixture:
styles/class-definition-comma-beside-directive] [fixture:
styles/style-statement-commas-spaced] [fixture: styles/styles-with-a-directive]
[test: U+2029 before the comma of a block classDef statement] [test: block:
a-directive-between-two-styles-lowers-the-colors] [test: block:
a-directive-inside-a-style-lowers-the-colors] [test: block:
a-color-that-a-directive-and-a-character-follow-stays] [test: block:
a-style-that-is-all-whitespace-is-printed-as-an-empty-style-and-lowers-the-colors]
[test: block:
a-color-before-a-semicolon-that-the-line-rule-ignores-stays-in-a-style-that-holds-two-semicolons]
[fixture: styles/class-ids-as-written] [test: a color that a semicolon that the
line rule keeps touches in a class definition of one line stays as written]
[test: a color that a semicolon that the line rule keeps touches in a style
statement of one line stays as written, and the color before a comma is printed
in lower case] [test: a color that a semicolon that the line rule keeps touches
in a style statement of one line stays as written, with a directive after it]
[test: a color that a semicolon that the line rule keeps touches in a class
definition that a line break joins stays as written] [test: a space between a
color and the semicolon that the line rule keeps in a class definition of one
line, the color is printed in lower case] [test: a tab between a color and the
semicolon that the line rule keeps in a class definition of one line, the color
is printed in lower case] [test: a form feed between a color and the semicolon
that the line rule keeps in a class definition of one line, the color is printed
in lower case] [test: a vertical tab between a color and the semicolon that the
line rule keeps in a class definition of one line, the color stays as written]
[test: a no-break space between a color and the semicolon that the line rule
keeps in a class definition of one line, the color stays as written] [test:
U+2003 between a color and the semicolon that the line rule keeps in a class
definition of one line, the color stays as written] [fixture:
styles/style-directive-before-the-styles] [fixture:
styles/class-definition-directive-style-spaced] [fixture:
styles/class-definition-directive-style-two-semicolons-spaced] [fixture:
styles/style-statement-directive-style-two-semicolons-spaced]

The class name of a `class` statement is read as words: a run of spaces and tabs
inside it is printed as one space, so `class A c   d` is printed `class A c d`,
for the reason given at the start of this section: the Db changes, but every
version of mermaid.js that counts draws the same figure (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The run is printed as one space also where the settings declare `white-space`
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
The exception is a diagram whose CSS can read the value of a `class` attribute:
mermaid.js writes the run into the attribute, a selector such as
`[class*="c d"]` in the `themeCSS` or the `fontFamily` of the settings, or in a
`classDef`, in a rule nested in that of the class or after the `}` that closes
it, tells the two texts apart, and the run stays as written (see
[Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read)).
The spaces and tabs at the ends of the class name are dropped in every case,
since mermaid.js does not write them into the attribute.

[fixture: styles/class-name-with-a-comma-runs-collapsed] [fixture:
styles/class-name-runs-collapsed] [fixture:
styles/white-space-theme-css-class-name-runs-collapsed] [fixture:
styles/trailing-whitespace-dropped] [fixture:
styles/class-name-runs-kept-selector-contains] [fixture:
styles/class-name-runs-kept-selector-on-the-header-line] [fixture:
styles/class-name-runs-kept-class-def-closes-its-rule] [fixture:
styles/class-name-runs-kept-selector-after-comment-start-in-line-comment]
[fixture: styles/class-name-runs-kept-escape-in-directive] [fixture:
styles/class-name-runs-kept-escape-in-selector-name] [fixture:
styles/class-name-runs-kept-with-tabs] [fixture:
styles/class-name-runs-collapsed-selector-words] [fixture:
styles/class-name-runs-collapsed-style-element-in-label] [fixture:
styles/class-name-with-a-comma-runs-kept] [fixture:
styles/class-name-ends-dropped-where-runs-kept]

A style that starts with the `:` is printed as any other: one space after the
`:` (rule 1, for spaces and tabs, as above), and the runs between its words as
one space (rule 1, for spaces and tabs, as above). `style A :  red   x` is
printed `style A : red x`.

[fixture: styles/style-colon-first-run-spaced]

Where a style starts with `::`, as in `style A ::b`, the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `style A : :b`; where
nothing follows the first `:`, as in `style A :`, no space is added after it.

[fixture: styles/style-colon-at-start-forms]

A style that starts with the `:` after a `,` is printed in the same form: the
`,` has no whitespace before it and one space after it, and the `:` has one
space after it where its value is not empty
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as above). `style A fill:red,:b` and `style A fill:red ,  :  b` are printed
`style A fill: red, : b`. In `style A fill:red,::b` the first `:` is the colon
of the empty name and `:b` is its value, so it is printed
`style A fill: red, : :b`; where nothing follows the `:`, as in
`style A fill:red,:`, no space is added after it. A directive between the `,`
and the `:`, with only spaces and tabs around it, leaves the styles of the
statement as written.

[fixture: styles/style-colon-after-comma-touching] [fixture:
styles/style-colon-after-comma-spaced] [fixture:
styles/style-colon-after-comma-empty-value-and-double-colon] [fixture:
styles/style-colon-after-comma-directive-kept]

The styles of a `classDef` reach the style sheet of the figure, where mermaid.js
puts them one after the other, so that CSS reads them as one text. A style whose
first `:` ends the selector of a rule is a rule, not a name with a value:
`classDef k a:hover {color:red}` gives the rule `a:hover` with the declaration
`color:red`, and `classDef k :is(span) {color:red}` the rule `:is(span)`. The
whitespace before and after that `:` stays as written, and a run of spaces and
tabs there is printed as one space: `classDef k a :  hover {color:red}` is
printed `classDef k a : hover {color:red}`. A space before the `:` belongs to
the selector, and some of the versions that count draw no rule where whitespace
follows the `:`, so the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for the colon
of a key changes the figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: styles/class-def-rule-colon-touching-kept] [fixture:
styles/class-def-rule-colon-spaced] [fixture:
styles/class-def-rule-first-style-spaced]

The first `:` of a style is the first one that no backslash escapes and no
string, comment, or `url(` holds. It ends a selector only where a `{` follows it
before the next `,` that ends the text, and none of these stands before it: a
`{` that no `}` has closed, an open parenthesis or bracket, and the name of a
custom property (a name that starts with `--`).
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
has the rule in full. Any other style whose first `:` is not in parentheses or
brackets is printed as any other style: `classDef k fill:red,a {color  :  red}`
is printed `classDef k fill: red, a {color: red}`, since its `:` stands in a
block, where whitespace is no part of a selector; `classDef k --x : {a:b}` is
printed `classDef k --x: {a:b}`, since CSS reads the value of a custom property
as it is; `classDef k content   :   "{"` is printed `classDef k content: "{"`,
since a string holds the `{`; and `classDef k a:hover,b:hover {color:red}` is
printed `classDef k a: hover, b:hover {color:red}`, since a `,` ends the text
between the `:` and the `{`. A string holds a `:` too:
`classDef k div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}` is
printed with the string as written and `{background: yellow}`. A `,` ends a
style also inside the braces, and the style after it is printed as any other.

[fixture: styles/class-def-rule-colon-in-block-spaced] [fixture:
styles/class-def-rule-comma-in-block-spaced] [fixture:
styles/class-def-rule-brace-before-colon-and-custom-property-spaced] [fixture:
styles/class-def-rule-brace-in-string-or-comment-spaced] [fixture:
styles/class-def-rule-brace-escaped-or-in-url-spaced] [fixture:
styles/class-def-rule-comma-before-brace-spaced] [fixture:
styles/class-def-rule-colon-in-string-kept]

A `,` that a string, a comment, `url(`, a parenthesis, or a bracket holds does
not end the text, so the selector goes on in the style after it:
`classDef k :is(div,span)  :  hover {color:red}` is printed
`classDef k :is(div, span) : hover {color:red}`, with one space after the `,`
and the whitespace around the `:` of the second style as written, and the `:` of
`a:hover` in `classDef k :is(div,a:hover) {color:red}` is left as written, since
a parenthesis is open at it. For a `classDef`, mermaid.js takes the whitespace
at both ends of each style away, also where a string holds the `,` that ends the
style, so the whitespace around that `,` is no part of the style sheet: it is
printed as around any other `,`, with none before it and one space after it, and
the rest of the string stays as written.
`classDef k div:not([x="a,  b  c"]) {background:yellow}` is printed
`classDef k div:not([x="a, b  c"]) {background: yellow}`, and
`classDef k content:"a ,  b"` is printed `classDef k content: "a, b"`. Both
forms were drawn, and every version that counts draws them the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: styles/class-def-rule-comma-in-selector-kept] [fixture:
styles/class-def-string-comma-spaced]

A `;` that ends the statement is dropped, and the style before it is read in the
same way: `classDef k a:hover {color:red};` is printed
`classDef k a:hover {color:red}`. A directive inside such a style does not keep
the statement as written:
`classDef k fill:red ,  a:hover {col%%{init: {}}%%or:red};` is printed
`classDef k fill: red, a:hover {col%%{init: {}}%%or:red}`.

[fixture: styles/class-def-rule-semicolon-kept] [fixture:
styles/class-def-rule-directive-kept]

A `style` statement draws both forms the same in every version that counts, so
its styles are printed as any other (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)):
`style A fill:red,a:hover {color:red}` is printed
`style A fill: red, a: hover {color:red}`.

[fixture: styles/style-rule-colon-spaced]

A `,` that a comment or the parentheses of `url(` holds stays as written, with
the whitespace around it, in a `style` and in a `classDef`:
`style A fill:url(a ,  b)` is printed `style A fill: url(a ,  b)`,
`classDef k fill:url(a,b)` is printed `classDef k fill: url(a,b)`, and
`style A fill:red /* a ,  b */` is printed `style A fill: red /* a ,  b */`. A
`,` after the comment or the closing parenthesis is printed like any other `,`.
The formatter drops the spaces and tabs just inside the parentheses of `url(`.
For example, it prints `style A fill:url( a,b )` as `style A fill: url(a,b)`
(see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
It keeps those spaces and tabs where a selector in the settings compares by
value an attribute that holds them (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
A `%%` after the style, which is part of the last style, or a directive inside
the parentheses is read as in any other style.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs beside a `,`: Prettier prints a `,` of a CSS declaration inside
`url(` and inside a comment as written (`url(a ,  b)` and `url(a,b)` stay), and
a `,` in `rgb(` with none before it and one space after it. The form with one
space after the `,` is no other way of writing `url(a,b)` in a `style`: 10.9.8
and 11.7.0 put the text of the `url(` into the `style` attribute as written, so
`style A fill:url(a,b)` draws differently from `style A fill:url(a, b)` there;
the other versions that count draw both forms the same, and so does every
version that counts for a `classDef` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `url(` or a comment that is not closed runs to the end of the style, so every
`,` after it stays as written, with the whitespace around it:
`style A fill:url(a ,  b` is printed `style A fill: url(a ,  b`, and
`classDef k fill:red /* a ,  b` is printed `classDef k fill: red /* a ,  b`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs here as well: Prettier rejects a comment or a `url(` that is not
closed (`a { fill: /*x,y }` and `a { fill: url(x,y }` are syntax errors in CSS),
so it prints no form for it, and it prints the whitespace around a `,` in the
same text closed as written (`/* x  ,  y */` and `url(a  ,  b)` stay). Closing
the comment or the `url(` therefore does not change the whitespace around the
`,` in it. A `;` that ends a `classDef` is dropped here as after any other
style: `classDef k fill:red /* a ,  b;` is printed
`classDef k fill: red /* a ,  b`.

[fixture: styles/style-comma-outside-string-spaced] [fixture:
styles/style-comma-in-url-or-comment-kept] [fixture:
styles/class-def-comma-in-url-or-comment-kept] [fixture:
styles/style-comma-in-unclosed-url-or-comment-kept] [fixture:
styles/class-def-comma-in-unclosed-url-or-comment-kept] [test: U+2028 before the
comma in the parentheses of url( of a block style statement] [test: U+2029 after
the comma in the parentheses of url( of a block style statement] [test: U+2028
before the comma in a comment of a block style statement] [test: U+2029 after
the comma in a comment of a block style statement] [test: U+2028 before the
comma in the parentheses of url( of a block classDef statement] [test: U+2029
after the comma in the parentheses of url( of a block classDef statement] [test:
U+2028 before the comma in a comment of a block classDef statement] [test:
U+2029 after the comma in a comment of a block classDef statement]

A `,` that a string holds is a character of the string, and the whitespace
around it stays as written, before the `,` and after it, in a `style`:
`style A content:"a ,  b"` is printed `style A content: "a ,  b"`. 10.9.8 and
11.7.0 draw such a `,` as `;` in the `style` attribute of the shape, with the
whitespace around it as written, so the other form, `style A content: "a, b"`,
draws the string differently there; 11.17.2 and later take the whitespace at the
ends of each style away and draw both forms the same (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A `classDef` takes the whitespace away in every version that counts, so it is
printed as around any other `,`: `classDef k content:"a ,  b"` is printed
`classDef k content: "a, b"` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: styles/style-string-comma-kept] [fixture:
styles/class-def-string-comma-spaced]

A `:` with no whitespace before a string that is not closed has one space after
it, as before any other value: `classDef k content:'a` is printed
`classDef k content: 'a`, and `style A content:'a` is printed
`style A content: 'a`. 11.7.0 writes a `classDef` into its style sheet twice,
for the shape and for the text of its label, and the string that is not closed
in the first runs on to the quote of the second, so the whitespace after the `:`
of the second is a character of that string; CSS drops the declaration in both
forms, so the pixels are the same. 10.9.8 and 11.7.0 put the text of a `style`
into the `style` attribute with the whitespace as written, which the comparison
leaves out. The other versions that count draw both forms the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: styles/string-unclosed-after-colon-spaced]

A string ends at the next quote of its kind that no backslash escapes, and one
that is not closed runs to the end of the style. A `,` that stands before the
end of the string is a character of it: `style A content:"a\",  b"` and
`style A content:"a ,  b ,  c"` are printed with the string as written, and so
are `style A content: "a ,  b`, which is not closed, and
`style A content:"a /* ,  */ b"`, in which the `/*` starts no comment. A `,`
after the end of the string is printed as around any other `,`: in
`style A content:"a\\",  b:c` two backslashes and a quote end the string, and
the style is printed `style A content: "a\\", b: c`; a quote inside a comment
starts no string, and a `,` after the comment is printed as around any other
`,`, so `style A fill:red /* "a ,  b" */,stroke:blue` is printed
`style A fill: red /* "a ,  b" */, stroke: blue`; and
`style A opacity  :  1 ,  content:"a ,  b" ,  stroke-width  :  1` is printed
`style A opacity: 1, content: "a ,  b", stroke-width: 1`. A run of spaces and
tabs after the end of the string stands between two words of the style, so it is
printed as one space, as any other run between words:
`style A content:"a ,  b"   x   y` is printed `style A content: "a ,  b" x y`
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `style` that ends with a `;` keeps the `;`, as under
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement),
and its string as written: `style A content:"a ,  b";` is printed
`style A content: "a ,  b";`. A `%% c` after the last style is part of that
style, after the string: `style A content:"a ,  b" %% c` is printed
`style A content: "a ,  b" %% c`. A directive inside the string or between the
styles does not keep the statement as written:
`style A content:"a ,  b",  %%{init: {}}%% fill:red` is printed
`style A content: "a ,  b", %%{init: {}}%% fill: red`.

[fixture: styles/style-string-end-kept] [fixture:
styles/style-string-unclosed-kept] [fixture: styles/style-string-end-spaced]
[fixture: styles/style-comma-outside-string-spaced] [fixture:
styles/style-string-run-after-spaced] [fixture:
styles/style-string-comma-semicolon-and-comment-mark-kept] [fixture:
styles/style-string-comma-directive-kept]

A `style` with no styles is printed as `style A`: the id stands after one space
and nothing follows it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `style` and its ID, as Prettier prints `return  x` as
`return x;`.

[fixture: styles/style-without-styles] [corpus fixture: block/db-style-none]

When the first style is only whitespace, as in `classDef c ,fill:#f00`, the
empty first style stays because removing it changes the SVG. One space stands
before the `,`, after the name, and the `,` and the styles after it are printed
as after any other first style.

[fixture: styles/styles-with-a-leading-comma] [corpus fixture:
block/db-class-def-leading-comma]

Input
([styles/class-definition-spaces-input.mmd](../tests/fixtures/block/styles/class-definition-spaces-input.mmd)):

```mmd
block-beta
A
classDef   c1    color:#fff , fill:#000
```

Output
([styles/class-definition-spaces-output.mmd](../tests/fixtures/block/styles/class-definition-spaces-output.mmd)):

```mmd
block-beta
  A
  classDef c1 color: #fff, fill: #000
```

Input
([styles/style-spaces-input.mmd](../tests/fixtures/block/styles/style-spaces-input.mmd)):

```mmd
block-beta
A
style  A   fill:#f00 , stroke:#333
```

Output
([styles/style-spaces-output.mmd](../tests/fixtures/block/styles/style-spaces-output.mmd)):

```mmd
block-beta
  A
  style A fill: #f00, stroke: #333
```

Input
([styles/class-ids-as-written-input.mmd](../tests/fixtures/block/styles/class-ids-as-written-input.mmd)):

```mmd
block-beta
A
B
class A,B c1
class   A, B   c1
```

Output
([styles/class-ids-as-written-output.mmd](../tests/fixtures/block/styles/class-ids-as-written-output.mmd)):

```mmd
block-beta
  A
  B
  class A,B c1
  class A, B c1
```

A `class` with several class names is printed as written: `class A x,y` stays,
because inserting a space after the comma changes the drawing in every version
that counts (see
[Lists separated by commas](./compatibility.md#lists-separated-by-commas) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: styles/class-names-without-space-kept]

### Semicolons at the end of a style statement

A line-ending `;` of a `classDef` or `style` statement is dropped when the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores it: no whitespace lies between the `:` and the later `#`.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as [flowchart](./flowchart.md#semicolons) drops a statement-ending `;`.
Removing this terminator leaves the Db unchanged, also with several styles.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Whitespace immediately before a dropped `;` is dropped with it. For spaces and
tabs, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no gap
before the `;`, as Prettier prints `a ;` as `a;`.

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

The line then formats as a line without that `;`, including its usual style
spacing.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Blank lines and comment lines keep their usual layout around the statement (see
[Blank lines](#blank-lines) and [Comments](#comments)).

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

An empty description block follows its usual layout while the style terminator
is dropped.

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

For `classDef` without a `#` in the statement, a final `;` of the last style is
dropped when it is the only semicolon of that style and follows non-whitespace
text: mermaid.js removes its first `;`. [Flowchart](./flowchart.md#semicolons)
and [swimlane](./flowchart.md#semicolons) diagrams drop this statement
terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: semicolons-at-the-end-of-a-style-statement/classdef-text-terminators]

The `;` of `classDef c fill:red;;` and of `style A fill:red;` stay. Removing the
last semicolon of `classDef c fill:red;;` changes the SVG in every version that
counts. Removing that of `style A fill:red;` changes it in some of the versions
that count, and in the others only an empty declaration is left out (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-kept]

Where the only `;` of a line stands before a directive, it is dropped and the
directive stays: mermaid.js reads the line without that `;`. A directive that
touches the `;` then ends the line after the style, and takes one space before
it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: `fill:#f00;%%{x}%%` is printed `fill: #f00 %%{x}%%`.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]

`%%` text that follows the `;` on the same line is part of the style, and the
`;` is dropped all the same.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]

In a `classDef`, a `;` beside an ignored one after the last style goes with it,
unless it ends an entity, or a comment follows that it keeps out of the style. A
`style` keeps a `;` that the rule does not ignore, since it is part of the style
of the figure: `classDef c stroke:#333,fill:red;;` is printed
`classDef c stroke: #333, fill: red`, and `style A stroke:#333,fill:red;;` is
printed `style A stroke: #333, fill: red;`. The first `;` of
`classDef c fill:#f00;;` and of `style A fill:#f00;;` ends the entity `#f00;`,
so they are printed `classDef c fill: #f00;` and `style A fill: #f00;`, which
draw another figure than the forms without the `;` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A statement over several lines, whose styles are printed as written, keeps every
`;` where one of them stays: the rule would ignore that one next, as in `style`,
a comment line, and `A x:a,mystyle:red,stroke:#333;;`.

[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-after-a-comment-line-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-of-a-value-kept]

A `;` after a directive that is not closed is printed as written (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Without the
`;`, what the statement before the directive takes changes in one of three ways.
After a word argument, as in `%%{wrap foo;`, the next line goes on the
statement. Where no word follows the name, as in `%%{wrap;`, and a word
character follows the whitespace, what follows the next word goes on it. At the
end of the text, the value that the statement ends with (a `style`) ends at the
directive, without the `;`. The text without the `;` is drawn differently, in
every version that counts, in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red %%{wrap foo;`, `style A fill:#f00 %%{wrap foo;`,
  `classDef c fill:red %%{wrap foo;`, and `classDef c fill:#f00 %%{wrap foo;`,
  each before a line that holds a statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-line-kept]

- `style A fill:red%%{wrap foo;` and `classDef c fill:#f00%%{wrap foo;`, with no
  whitespace before the directive, each before a line that holds a statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-argument-before-line-kept]

- `style A fill:red %%{wrap;` before the lines `B` and `C`, and before the line
  `B["x"]`, and `classDef c fill:#f00%%{wrap;` before the lines `B` and `C`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-text-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-words-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-class-def-before-text-kept]

In some of the versions that count, the text without the `;` is drawn
differently, in this form:

- `style A fill:red %%{wrap foo;` at the end of the text, in 11.17.2, 12.0.0,
  and 12.3.0.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]

The `;` after a directive that is not closed is printed as written in these
forms too, where the directive takes the same text with the `;` and without it:
`classDef c fill:red %%{wrap foo;` at the end of the text,
`classDef c fill:#f00 %%{wrap;` at the end of the text, and
`style A fill:red %%{wrap;` before one word.

[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-class-def-at-end-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-before-word-kept]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends). The text
without the `;` is drawn differently in these forms, in the versions that each
form names (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red;` and U+2028 or U+2029, at the end of a line or the end of
  the text, in 11.17.2, 12.0.0, and 12.3.0.

  [test: style semicolons: block, a `;` and U+2028 or U+2029 at the end of a
  line] [test: style semicolons: block style, U+2028 at the end of the text]
  [test: style semicolons: block style, U+2029 at the end of the text]

- `style A fill:red;`, U+2028 or U+2029, and a statement or a `;` on the same
  line, and `classDef c fill:red;`, U+2028 or U+2029, and a `;`, in every
  version that counts.

  [test: style semicolons: block, a `;` and U+2028 or U+2029 before a statement
  or a `;` on the same line] [test: style semicolons: block, a `;` and U+2028 or
  U+2029 after a `style`, before a `;`]

A `;` that the line rule ignores and that ends the statement right before the
U+2028 or U+2029 is dropped where no comment line follows the character (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)); any other `;`
there is printed as written, but for one after the character that ends the line
of a `classDef`, where the line rule ignores the `;` before the character and no
comment or directive stands between the two: `classDef c fill:#f00;`, U+2028,
and `;` are printed `classDef c fill: #f00` (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).
The `;` after the character is also printed as written in `style A fill:#f00;`,
U+2028 or U+2029, and `;`: with it, the character stands inside the value of
`fill`, which is then no color, and the node keeps its default fill; without it
the character ends the value, where mermaid.js drops it, and every version that
counts fills the node `#f00` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: keeps the `;` of a block-beta classDef around a directive and U+2028]
[test: formats the styles of a pair of `;` around U+2028 after the classDef of a
block diagram] [test: style semicolons: block, a `;` after a `;` and U+2028 or
U+2029] [test: style semicolons: block before U+2028] [test: style semicolons:
block before U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/block/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
block
  A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line: the
line break is whitespace to the lexer, and so are the line breaks in a `columns`
statement, an edge, a width, a shape, and the head of a composite. The line
break is replaced by one space; this is how the other diagrams join the lines of
a statement (see [Multi-line statements](./xychart.md#multi-line-statements)). A
comment line keeps its line break in structural gaps, including node, shape,
width, and edge parts, `columns` statements, class and style heads, and
composite heads. A comment takes the rest of its line, as a line comment does in
Prettier (`x = a +`, a line comment, and `b;` are printed with `b` on a line
after the comment), so the part after it stands on the next line; with the part
after it on its line, mermaid.js draws another figure for
`block: %% head G["group"]`, `columns %% count 2`, `A %% shape ["x"]`,
`A --> %% target B`, and `A %% w :2`, and rejects `class %% ids A hot`,
`style %% styled id A fill:red`, and `classDef %% class name hot fill:blue`.
Place later parts and standalone trivia one continuation level inside the
statement, also within rows and composites.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. A text in quotes that spreads over several lines stays
on its lines: `["first`, a line break, and ` raw"]` draws another figure than
`["first raw"]`. Preserve first gap-line tails and complete directive interiors;
block-arrow directions remain as written, except for the whitespace after a `,`.
A directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: multi-line-statements/structural-trivia-continuations] [fixture:
multi-line-statements/comment-line-before-width-kept] [test: block:
a-run-of-spaces-after-a-comma-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block:
a-space-before-a-comma-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block:
a-run-of-spaces-around-the-colon-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block:
a-tab-after-a-comma-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block:
a-color-that-characters-follow-after-whitespace-in-a-classdef-that-whitespace-and-a-comment-line-break-is-lower-case]

Joining comment regions retain their original layout. The U+2028 between
`block: G` and `%% c` is kept as written.

[test: block: ls-comment-after-composite-head-name]

A comment region after U+2028 or U+2029 makes mermaid.js read the lines around
it as one. How the formatter prints such a line, and the cases that it prints
otherwise, are in
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029).
A composite head is one more case: where a name stands on the line of the colon,
the gap between them is printed as on a plain head, `block:G`, U+2028, and
`%% c` as `block: G`, U+2028, and `%% c`, and `block:   G` as `block: G`; where
the comment region follows the colon at once, the head stays as written, also
with spaces after the colon, as `block:`, U+2028, `%% keep`, a line break, and
`group:2`, or `block:` with three spaces before the U+2028; and a space after
the name stays (`block:G`, a space, U+2028, and `%% c`).

[test: block: ls-comment-in-composite-head] [test: block:
ps-comment-in-composite-head] [test: block:
ls-comment-after-composite-head-name] [test: block:
ps-comment-after-composite-head-name] [test: block:
composite-head-name-after-the-comment-line-stays-as-written] [test: block:
composite-head-spaces-after-the-colon-before-a-ls-comment-line-stay] [test:
block: composite-head-space-after-the-name-before-a-ls-comment-line-stays]
[test: block:
composite-head-spaces-before-the-name-before-a-ls-comment-line-are-one-space]

A line break stays where joining it, with one space or with nothing, could
change which `;` the line rule ignores, and where a `;` ends the last line; any
other line break is joined as usual, also in a statement that holds a `;`. Where
every `:` of a `classDef` or a `style` statement is the `:` of one of its
styles, the joined line is read as it is printed, with a space after each of
those `:`. The line rule ignores no `;` of it, so lines of which the rule
ignores none as written are joined, and the figure is the same. The styles of a
statement so joined are formatted as those of a statement of one line that holds
no `;`, except that a color that the `;` touches stays as written (see
[Colors](#colors)).

[fixture: multi-line-statements/semicolon-spaced-colon-joined] [fixture:
multi-line-statements/colon-in-value-kept] [fixture:
multi-line-statements/semicolon-joined-styles-formatted]

The styles of a statement that keeps a line break are printed as on one line
where its lines hold no `;` that is kept. A `;` that is dropped does not count
(see
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement)):
`classDef c`, a comment line, and `fill:red;` are printed with `fill: red` on
the last line. A statement that keeps a line break on lines that hold a `;` that
is kept keeps the whitespace of its styles as written, runs and tabs included.
Its colors are in lower case where a comma follows them, and where characters
follow them after a space, a tab, or a form feed (`fill:#F00 x;` prints
`fill:#f00 x;`). A color that any other character follows stays as written
(`fill:#F00`, a no-break space, and `x;` keeps `#F00`): a vertical tab, the wide
spaces (a no-break space, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, and
U+FEFF), U+2028, U+2029, U+0085, U+180E, U+200B, and the control characters but
a tab and a form feed are no whitespace there. The one exception is a color that
only spaces, tabs, form feeds, and characters that mermaid.js takes off the ends
of a value (the vertical tab, the wide spaces, U+2028, and U+2029) separate from
a `,` or from the end of the style: it is in lower case (see [Colors](#colors)).
Otherwise the first character after the color decides (`fill:#F00`, a space, a
vertical tab, and `x;` print `#f00`, while `fill:#F00`, a vertical tab, a space,
and `x;` keep `#F00`). In such a statement, a color that a `;` kept in its value
touches stays as written (`#ABC;`), and so does a color that any character but a
space, a tab, or a form feed separates from that `;`, while a color that spaces,
tabs, or form feeds separate from it is in lower case (`#abc ;`). A `;` that the
line rule ignores is no part of the value and keeps no color:
`style A fill:#ABC;`, U+2028, `%% c`, a line break, and `,x:a;b;` print `#abc;`
on the first line. See [Rows](#rows) and
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends). The line rule
of mermaid.js removes the last `;` of a line that holds `style` or `classDef`, a
later `:`, a `#` after that with no whitespace between them, and a later `;`
(the first such `#` decides, so `B[":#a;#b"]` matches); moving a statement away
from such a line changes which `;` is the last (in `A["style:#a"] B;C D;` the
`;` of `D;` is the one removed and the id is `B;C`; on a line without `D;`, the
`;` of `B;C` would be removed), so the statements of such a line stay on it and
its kept `;` stays. The exception for a style terminator is described in
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement).
The whitespace between the `:` and the `#` stays as well, since it decides
whether the rule applies: `A["style:"]-->B["#z"];` keeps its arrow touching, and
with spaces around the arrow the rule does not apply, and the `;` is an id of
its own.

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/classdef-after-comment-line-with-semicolon-kept] [fixture:
multi-line-statements/classdef-after-comment-line-with-semicolon-before-statement-kept]
[fixture:
multi-line-statements/classdef-after-comment-line-with-dropped-semicolon-formatted]
[fixture:
multi-line-statements/classdef-after-directive-with-dropped-semicolon-joined]
[fixture:
multi-line-statements/classdef-runs-after-directive-at-line-start-formatted]
[fixture: multi-line-statements/columns-over-lines-joined] [fixture:
multi-line-statements/edge-over-lines-joined] [fixture:
multi-line-statements/shape-over-lines-joined] [fixture:
multi-line-statements/class-definition-line-break-in-the-head] [fixture:
multi-line-statements/continuation-line-joined-in-a-row] [fixture:
multi-line-statements/comment-line-inside-kept] [fixture:
multi-line-statements/directive-inside-kept] [test: a space before a comma in a
class definition that a comment line breaks, the color is printed in lower case]
[test: a space and a character after a color in a class definition that a
comment line breaks, the color is printed in lower case] [test: a space between
a color and the semicolon that the line rule ignores in a class definition that
a comment line breaks, the color is printed in lower case] [test: a tab before a
comma in a class definition that a comment line breaks, the color is printed in
lower case] [test: a tab and a character after a color in a class definition
that a comment line breaks, the color is printed in lower case] [test: a tab
between a color and the semicolon that the line rule ignores in a class
definition that a comment line breaks, the color is printed in lower case]
[test: a vertical tab before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: a vertical tab and a
character after a color in a class definition that a comment line breaks, the
color stays as written] [test: a vertical tab between a color and the semicolon
that the line rule ignores in a class definition that a comment line breaks, the
color stays as written] [test: a form feed before a comma in a class definition
that a comment line breaks, the color is printed in lower case] [test: a form
feed and a character after a color in a class definition that a comment line
breaks, the color is printed in lower case] [test: a form feed between a color
and the semicolon that the line rule ignores in a class definition that a
comment line breaks, the color is printed in lower case] [test: a no-break space
before a comma in a class definition that a comment line breaks, the color is
printed in lower case] [test: a no-break space and a character after a color in
a class definition that a comment line breaks, the color stays as written]
[test: a no-break space between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+1680 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+1680 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+1680 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2000 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2000 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2000 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2001 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2001 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2001 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2002 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2002 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2002 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2003 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2003 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2003 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2004 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2004 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2004 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2005 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2005 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2005 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2006 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2006 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2006 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2007 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2007 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2007 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2008 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2008 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2008 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+2009 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+2009 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+2009 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+200A before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+200A and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+200A between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+202F before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+202F and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+202F between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+205F before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+205F and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+205F between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+3000 before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+3000 and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+3000 between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+FEFF before a comma in a class definition that a comment line
breaks, the color is printed in lower case] [test: U+FEFF and a character after
a color in a class definition that a comment line breaks, the color stays as
written] [test: U+FEFF between a color and the semicolon that the line rule
ignores in a class definition that a comment line breaks, the color stays as
written] [test: U+0085 before a comma in a class definition that a comment line
breaks, the color stays as written] [test: U+0085 and a character after a color
in a class definition that a comment line breaks, the color stays as written]
[test: U+0085 between a color and the semicolon that the line rule ignores in a
class definition that a comment line breaks, the color stays as written] [test:
U+180E before a comma in a class definition that a comment line breaks, the
color stays as written] [test: U+180E and a character after a color in a class
definition that a comment line breaks, the color stays as written] [test: U+180E
between a color and the semicolon that the line rule ignores in a class
definition that a comment line breaks, the color stays as written] [test: U+200B
before a comma in a class definition that a comment line breaks, the color stays
as written] [test: U+200B and a character after a color in a class definition
that a comment line breaks, the color stays as written] [test: U+200B between a
color and the semicolon that the line rule ignores in a class definition that a
comment line breaks, the color stays as written] [test: U+0001 before a comma in
a class definition that a comment line breaks, the color stays as written]
[test: U+0001 and a character after a color in a class definition that a comment
line breaks, the color stays as written] [test: U+0001 between a color and the
semicolon that the line rule ignores in a class definition that a comment line
breaks, the color stays as written]

A `;` alone does not prevent joining.

[fixture: multi-line-statements/semicolon-in-the-statement-joined] [fixture:
multi-line-statements/line-rule-line-kept] [fixture:
multi-line-statements/line-rule-line-kept-with-columns] [fixture:
multi-line-statements/line-rule-line-kept-with-composite] [fixture:
multi-line-statements/semicolon-in-an-id-kept] [fixture:
multi-line-statements/line-rule-style-terminator-dropped] [fixture:
multi-line-statements/empty-line-inside-joined] [fixture:
multi-line-statements/semicolon-id-after-end-kept] [fixture:
multi-line-statements/semicolon-id-after-columns-kept] [fixture:
multi-line-statements/semicolon-id-statement-on-its-own-line] [fixture:
multi-line-statements/line-rule-semicolon-after-touching-arrow-kept] [fixture:
multi-line-statements/line-rule-semicolon-after-an-id-kept] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/semicolon-after-spaced-arrow-is-an-id]

### Comments

A comment line starts with `%%` at the start of a line, after whitespace, and is
removed before the lexer reads the text. A comment line on a line of its own
stands at the level of the statement after it, and its text and its mark are
kept as written: a comment line after the last statement stays after it, and one
before the header stands at the first column.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. A comment line before the `end` of a
composite block stands at the level of the statements inside it. A `%%` that
does not start a line is the text of an id, and stays where it is, with the
statement that it starts (see [Rows](#rows)). A comment that touches the
statement before it on its line, as after `space`, has one space before it, as
Prettier prints `x = 1;// c` as `x = 1; // c`. The first column reads better
than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/comment-line-at-the-level-of-the-next-statement] [fixture:
comments/comment-before-the-header] [fixture:
comments/comment-after-the-last-statement] [fixture:
comments/comment-in-a-composite] [fixture: comments/comment-between-rows]
[fixture: comments/percent-in-a-line-is-an-id] [fixture:
comments/comment-text-kept] [fixture: comments/comment-after-a-composite-head]

Input
([comments/comment-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/block/comments/comment-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
block-beta
%% a
columns 2
      %% b
a b
    %% c
```

Output
([comments/comment-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/block/comments/comment-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
block-beta
  %% a
  columns 2
  %% b
  a b
  %% c
```

Input
([comments/comment-before-the-header-input.mmd](../tests/fixtures/block/comments/comment-before-the-header-input.mmd)):

```mmd
%% a

  %% b
block-beta
a
```

Output
([comments/comment-before-the-header-output.mmd](../tests/fixtures/block/comments/comment-before-the-header-output.mmd)):

```mmd
%% a

%% b
block-beta
  a
```

### Directives

Keep directives in their authored gaps. Within a printed line, a directive is
placed as under [Directives](./flowchart.md#directives): the gap is printed as
without the directive, and the directive has a space on each side where the gap
has a space. mermaid.js removes a directive before it reads the text, so the
whitespace that remains is that of the two sides together. A directive on a line
of its own stands at the level of the statement after it, and one before the
header stands at the first column, as a comment line does.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. `title` is an id in a block diagram,
and `title %%{x}%%A b` is printed `title %%{x}%% A b`, as the gap between any
two ids is.

[test: runs after a directive after the title word of a block diagram, which
reads it as an id] [fixture: directives/directive-before-the-header] [fixture:
directives/directive-line-at-the-level-of-the-next-statement] [fixture:
directives/directive-between-statements-of-a-row] [fixture:
directives/directive-between-statements-touching] [fixture:
directives/directive-between-statements-touching-after] [fixture:
directives/directive-between-statements-more-whitespace] [fixture:
directives/directive-between-units-of-a-statement] [fixture:
directives/directive-between-columns-and-the-number] [fixture:
directives/directive-after-the-header] [fixture:
directives/directive-after-a-statement] [fixture:
directives/directive-line-in-a-composite] [fixture:
directives/directive-inside-a-label] [fixture:
directives/directive-between-the-id-and-the-width] [fixture:
directives/directive-after-the-head-of-a-composite] [fixture:
directives/directive-after-columns] [fixture: directives/directive-after-end]
[fixture: directives/directive-before-the-directions-of-a-block-arrow]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
A directive that is not closed after a statement keeps its layout as written.

[fixture: block/directives/directive-after-columns] [fixture:
block/directives/directive-after-columns-right-touching] [fixture:
block/directives/directive-after-columns-left-touching]

Input
([directives/directive-between-statements-of-a-row-input.mmd](../tests/fixtures/block/directives/directive-between-statements-of-a-row-input.mmd)):

```mmd
block-beta
a %%{init: {}}%% b
```

Output
([directives/directive-between-statements-of-a-row-output.mmd](../tests/fixtures/block/directives/directive-between-statements-of-a-row-output.mmd)):

```mmd
block-beta
  a %%{init: {}}%% b
```

Input
([directives/directive-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/block/directives/directive-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
block-beta
%%{init: {}}%%
  columns 2
      %%{init: {}}%%
a b
```

Output
([directives/directive-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/block/directives/directive-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
block-beta
  %%{init: {}}%%
  columns 2
  %%{init: {}}%%
  a b
```

### Empty description blocks

An empty block, which changes nothing, is a statement of its own. The
whitespace-only interior of a description block, including tabs, line breaks and
Unicode whitespace, prints `{}`: there is no text for interior whitespace to
surround. An already empty interior stays empty. Put one space between the
keyword and opener, including originally touching tokens, to distinguish the
keyword from its body: `accDescr{  }` becomes `accDescr {}`.

[fixture: empty-description-blocks/empty-whitespace-interiors] [test: block
Unicode and tab interiors]

A block with a directive or comment line keeps its contents, with its empty
lines as
[Description block indentation](./compatibility.md#description-block-indentation)
states, with standalone trivia one level inside and its closer at the level of
the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level, as Prettier prints the closing line at the level of the line that opens a
block. Rule 1 gives these standalone trivia lines their depth too, one level
inside, as lines inside a block whose indentation the Db does not hold. A block
on one line that holds only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: block/empty-description-blocks/empty-block-directive-braces] [fixture:
empty-description-blocks/trivia-continuations]

It stands on a line of its own, also after the header and between two nodes,
where the grammar takes it: mermaid.js reads it as nothing wherever it stands,
and the grammar takes it where a statement starts.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as [flowchart](./flowchart.md#statements-one-per-line) prints each statement
on a line of its own.

[fixture: empty-description-blocks/whitespace-removed] [fixture:
empty-description-blocks/braces-touching-kept] [fixture:
empty-description-blocks/line-break-inside-joined] [fixture:
empty-description-blocks/between-two-nodes] [fixture:
empty-description-blocks/after-the-header] [fixture:
empty-description-blocks/with-a-comment-kept] [fixture:
empty-description-blocks/with-a-directive-kept] [fixture:
empty-description-blocks/in-a-composite] [fixture:
empty-description-blocks/empty-line-inside-joined]

Input
([empty-description-blocks/whitespace-removed-input.mmd](../tests/fixtures/block/empty-description-blocks/whitespace-removed-input.mmd)):

```mmd
block-beta
accDescr {   } a
```

Output
([empty-description-blocks/whitespace-removed-output.mmd](../tests/fixtures/block/empty-description-blocks/whitespace-removed-output.mmd)):

```mmd
block-beta
  accDescr {}
  a
```

Input
([empty-description-blocks/between-two-nodes-input.mmd](../tests/fixtures/block/empty-description-blocks/between-two-nodes-input.mmd)):

```mmd
block-beta
a accDescr {} b
```

Output
([empty-description-blocks/between-two-nodes-output.mmd](../tests/fixtures/block/empty-description-blocks/between-two-nodes-output.mmd)):

```mmd
block-beta
  a
  accDescr {}
  b
```

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style A fill:#F9F,stroke:#ABCDEF` is printed
`style A fill: #f9f, stroke: #abcdef`. The colors in the styles of the `style`
and `classDef` statements of a block diagram are printed so. A color is a `#`
and 3, 4, 6, or 8 hexadecimal digits that stand alone in the value of a style;
it is never shortened, and a text that is no color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written] [fixture:
block/colors/color-directive-in-url-name-kept]

mermaid.js takes the whitespace at the ends of each value off, also a U+2028, a
U+2029, a no-break space, or another wide space, so a color that only such
whitespace follows up to a `,` or the end of the style is printed in lower case
too (`fill:#F00`, U+2028, and `,stroke:#ABC`). Where the line rule does not drop
a `;` that follows such a character, as it never does after a U+2028 or U+2029,
mermaid.js keeps both in the value, and the color stays as written (`fill:#F00`,
U+2028, and `;`). A color after a U+2028 or U+2029 that the formatter leaves out
at the start of a style of a `classDef` is printed in lower case too
(`fill:red,`, U+2028, and `#ABC`).

[test: block: color-before-a-ls-and-a-comma-in-a-style] [test: block:
color-before-a-no-break-space-and-a-comma-in-a-style] [test: block:
color-before-a-no-break-space-that-a-semicolon-follows-stays] [test: block:
color-before-a-ls-and-a-semicolon-in-a-style-stays] [test: block:
color-before-an-ignored-semicolon-and-a-ls] [test: block:
color-before-a-no-break-space-and-a-semicolon-in-a-style] [test: U+2028 after a
comma before a color that starts a style of a block classDef statement]

A color keeps its case where a selector in the settings, or one that a
`classDef` writes after a `}` or for a rule nested in its own, such as
`& [style*="#ABC"] { … }`, compares by value an attribute that it can go into
(see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill] [fixture:
colors/color-kept-where-a-class-definition-writes-a-selector] [fixture:
colors/color-kept-where-a-class-definition-nests-a-selector]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/block/colors/colors-in-lower-case-input.mmd)):

```mmd
block-beta
columns 2
A B
classDef c fill:#DEADBE,stroke:#ABCDEF
class B c
style A fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/block/colors/colors-in-lower-case-output.mmd)):

```mmd
block-beta
  columns 2
  A B
  classDef c fill: #deadbe, stroke: #abcdef
  class B c
  style A fill: #f9f, stroke: #abcdef,color: #c0ffee
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/block/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
block-beta
A B
style A fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/block/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
block-beta
  A B
  style A fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
```

### Frontmatter YAML

The frontmatter is formatted as YAML by Prettier, as in the other diagrams (see
[Frontmatter YAML](./flowchart.md#frontmatter-yaml)); the YAML of a frontmatter
that is no valid YAML stays as written, as Prettier leaves the frontmatter of a
Markdown file that is no valid YAML.

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/block/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:    T
config: {a:   1}
---
block-beta
a
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/block/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { a: 1 }
---
block-beta
  a
```

### Line separators

U+2028 and U+2029 are whitespace between the units of a block diagram, as a
space is. A gap that holds one inside a statement, or between two nodes or
`space` blocks of a [row](#rows), is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are. Between two other statements that stay on one line, as on a
[line that holds a `;`](./compatibility.md#lines-that-hold-a-), it is printed as
one space, and stays as written where a space would change which `;` the line
rule ignores or where it holds a directive. A line that is printed as written
keeps its gaps too: `x["style:#x;"]` followed by U+2028 and `columns 2` stays as
it is. Where the printer puts a line break instead of the gap, or the gap ends a
line, they are dropped with it.

[test: block: U+2028 between two nodes of a row] [test: block: U+2028 between
two nodes of a row before a `*`] [test: block: U+2028 between statements of a
line that holds a `;`] [test: block: U+2028 between statements where a space
would change the ignored `;`] [test: block: U+2028 between statements after a
directive on a line that holds a `;`] [test: block: U+2028 between statements on
lines of their own] [test: block: U+2028 between statements of a line printed as
written] [test: block: U+2028 between two `space` blocks of a row] [test: block:
U+2028 at the end of a line] [test: block: U+2029 between statements of a line
that holds a `;`]

A comment line after one of them joins the lines of the source that mermaid.js
reads as one (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)),
where text follows it, and the whitespace and the line breaks of the statements
on those lines are kept as written. What follows the comment line decides the
rest. After `style a fill:#F00`, a U+2028, `%% c`, and a line break, block
prints:

| What follows the comment line                                                                  | The U+2028 or U+2029 and the lines                                                                 | The color |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------- |
| Nothing, to the end of the text                                                                | dropped; the comment line on a line of its own, as on a plain line                                 | `#f00`    |
| Comment lines, to the end of the text                                                          | dropped; each comment line on a line of its own, as on a plain line                                | `#f00`    |
| An empty line, to the end of the text                                                          | dropped; the comment line on a line of its own, as on a plain line                                 | `#f00`    |
| A whitespace-only line, to the end of the text                                                 | dropped; the comment line on a line of its own, as on a plain line                                 | `#f00`    |
| An empty line and a comment line, to the end of the text                                       | dropped; every line on a line of its own, as on a plain line, the empty line kept                  | `#f00`    |
| A statement at once, touching (`b`) or after whitespace (` y`)                                 | kept; the statement stays on the line after the comment line, as written                           | `#F00`    |
| Two comment lines, and a statement                                                             | kept; the statement stays on the line after the comment lines, as written                          | `#F00`    |
| An empty line, and a statement                                                                 | dropped; the comment line on a line of its own, the statement apart, as on plain lines             | `#f00`    |
| A comment line, an empty line, and a statement                                                 | dropped; every line on a line of its own, as on plain lines, the empty line kept                   | `#f00`    |
| A whitespace-only line, and a statement                                                        | dropped; the comment line on a line of its own, the statement apart, as on plain lines             | `#f00`    |
| A directive line, to the end of the text                                                       | dropped; every line on a line of its own, as on a plain line                                       | `#f00`    |
| A directive line, and a statement                                                              | kept; the statement stands apart, at the level of the statements                                   | `#f00`    |
| A directive line and a comment line, to the end of the text                                    | dropped; every line on a line of its own, as on a plain line                                       | `#f00`    |
| A comment line, a directive line, and a comment line, to the end of the text                   | dropped; every line on a line of its own, as on a plain line                                       | `#f00`    |
| An empty line, a directive line, and a comment line, to the end of the text                    | dropped; every line on a line of its own, as on a plain line, the empty line kept                  | `#f00`    |
| A directive line, an empty line, and a comment line, to the end of the text                    | dropped; every line on a line of its own, as on a plain line, the empty line kept                  | `#f00`    |
| Two directive lines and a comment line, to the end of the text                                 | dropped; every line on a line of its own, as on a plain line                                       | `#f00`    |
| A directive line, a comment line, and a statement                                              | kept; the statement stays on the line after the comment line, as written                           | `#F00`    |
| A directive line, a comment line, and a directive line, to the end                             | dropped; every line on a line of its own, as on a plain line                                       | `#f00`    |
| Two comment lines, and a directive line, to the end of the text                                | dropped; every line on a line of its own, as on a plain line                                       | `#f00`    |
| An empty line, and a directive line, to the end of the text                                    | dropped; every line on a line of its own, as on a plain line, the empty line kept                  | `#f00`    |
| A directive line and an empty line, to the end of the text                                     | dropped; every line on a line of its own, as on a plain line; the empty line at the end is dropped | `#f00`    |
| A directive and a comment on one line, to the end of the text (`%%{y}%%%% d`, `%%{y}%%  %% d`) | dropped; the line on a line of its own, as on a plain line                                         | `#f00`    |
| A comment line that holds a directive (`%% d%%{y}%%`), to the end of the text                  | dropped; the line on a line of its own, as on a plain line                                         | `#f00`    |
| A comment line, a directive line, and a statement                                              | kept; the statement stands apart, at the level of the statements                                   | `#f00`    |
| An empty line, a comment line, and a statement                                                 | kept; the statement stays on the line after the comment line, as written                           | `#F00`    |
| A line that holds only a `;` (also `;b` and `%%{y}%%;`)                                        | kept; the line stays on the line after the comment line, as written                                | `#F00`    |
| An empty line, and a line that holds only a `;`                                                | dropped; the comment line on a line of its own, the line of `;` apart, as on plain lines           | `#f00`    |

The U+2028 or U+2029 is dropped where the line before the comment line holds no
`;` and no statement follows, or an empty line or a line of whitespace stands
between the comment line and what follows it. It stays where a `;` stands in
that line, or a statement follows with no such line between. A directive line is
no statement, since mermaid.js removes it. A `;` alone on a line, a `;` and a
character, and a directive and a `;` are statements here. This holds for every
statement of a block diagram, not only for `style` and `classDef`: `b`,
`b["x"]`, `b-->c`, and `columns 2` lose the U+2028 or U+2029 before a comment
line at the end of the text, and `b;`, `b["x;y"]`, `b-->c;`, and `columns 2;`
keep it. A `;` counts wherever it stands in the line, also inside a label or
after the `%%` text of a statement. The one exception is a `;` that the line
rule ignores after the styles of a `style` or `classDef` statement whose line
holds no other `;`: where no statement follows, it is dropped, and the U+2028 or
U+2029 with it (`style a fill:#F00 %% x;`, U+2028, and `%% c` print
`style a fill: #f00 %% x` and `%% c`). Where no `;` stands in the line, the
U+2028 or U+2029 goes whatever stands between the statement and it: nothing,
`%%` text, a directive, or both (`b %% x`, `b%% x`, `b["x"]%% x`, `space%% x`,
`columns 2 %% x`, `style a fill:#F00 %% x`, `class a k %%{x}%% %% x`). The `%%`
text stays on the line of its statement, where mermaid.js reads it as it does
before the U+2028. The end of a composite block is a statement like the others:
where it keeps the U+2028 (`end;`, or a statement on the line after the comment
line), the whole composite stays as written, its head and its body unindented
(`block:G`, `  b`, `end;`, U+2028, and `%% c`), and where it loses it (`end`,
`end %% x`, `end %%{x}%%`) the composite is formatted as usual. The head of a
composite block always has a statement after it (`end` at least), so it keeps
the U+2028 or U+2029, also where an empty line follows the comment line and with
a `%%` before it, whether the `%%` touches the head or follows it after
whitespace, and is formatted as usual (`block:G%% x`, U+2028, and `%% c` print
`block: G%% x`, U+2028, and `%% c`, and `block:G %% x` prints `block: G %% x`).
A second U+2028 or U+2029 on the comment line (`b`, U+2028, `%% c`, U+2028, and
`%% d`) is part of the comment, which runs to the next line feed, so it stays as
written, whatever follows it on the line: nothing, a comment, or the text of a
statement. The first one is dropped or stays as the rules above say, and where
it is dropped the comment line stands on a line of its own (`b`, a line break,
`%% c`, U+2028, and `%% d`; `b;`, U+2028, `%% d`, U+2028, and `%% d` are not
changed). Two of them in a row before the comment (`b`, U+2028, U+2028, and
`%% c`) follow the rules above, as one does, and so do two U+2029: they are both
dropped where the first would be dropped, and one line break remains, and both
stay where it stays (`b;`, and `b` with a statement on the line after the
comment line). Where a statement follows, the color stays as written if the
statement is on the line right after a comment line, and is in lower case if an
empty line, a line of whitespace, or a directive line stands right before it.
The case of every color in these rows is the case that the Colors rule gives
([Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)):
a color is in lower case where it is a word of its own (whitespace, a `,`, or
the `;` that ends the statement follows it), and stays as written where a
character of the text of the style touches it, a `;` that the line rule keeps
being such a character. Flowchart, class, state, and ER keep the line as written
in every row where block drops it (ER rejects the row of a whitespace-only
line). For a node or an edge that a U+2028 or U+2029 and a comment line follow,
the other diagram types do not agree: flowchart and class print the comment line
on a line of its own, as block does, and state and ER keep the line as written
(`b`, a U+2028, and `%% c`). Where no statement follows the comment line, or an
empty line stands before the statement that follows it,
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
gives the comment line a line of its own without the U+2028 or U+2029, the form
of the rows above that drop it; elsewhere the U+2028 or U+2029 is kept or
dropped, with the lines on their own or kept together, as the conditions above
state. On such a line, a color before a comma on its line, also after a space, a
tab, or a form feed, and the last color of the last line, where no `;` that the
line rule ignores follows it, are in lower case; so is a color that only the
U+2028 and the comment line separate from a comma at the start of the next line
(`#F00`, U+2028, `%% c`, and `,stroke:#ABC` print `#f00` and `#abc`, see
[Colors](#colors)); a color that spaces, tabs, or form feeds and characters
follow on its line is in lower case (`#F00 x`, U+2028, `%% c`, and ` y` print
`#f00 x`); and a color that a `;` that the line rule ignores touches on a line
after the comment line stays as written (`#F00`, and `#ABC;` after it; the `;`
before the U+2028 is stated below), also where any character but a space, a tab,
or a form feed separates it from the `;`. Where the line before the U+2028 holds
a `;` that stays, the line is kept: the U+2028 and the comment line stay as
written, whatever follows the comment line, and so does the whitespace of the
styles (`style a fill:red;`, U+2028, and `%% c` are not changed, and neither is
`stroke-width:2px;` in that place, since the line rule ignores no `;` of a line
without a `#`, while `style a fill:red`, U+2028, and `%% c` print
`style a fill: red`). The colors of such a line are in lower case before a comma
and where a space, a tab, or a form feed and characters follow them. Where a
second `;` follows the first, whatever stands between them
(`style a fill:#F00;;`, `style a fill:#F00; ;`, `style a fill:#F00;x;`), the
color stays as written, whatever follows and whatever stands between the second
`;` and the U+2028 (a space, a tab, a vertical tab, or a character). Where one
`;` follows the color, what follows the `;` on the line decides, a directive
left out. Where a space, a tab, or a form feed follows it, the color is in lower
case, whatever follows the comment line. Where a character follows it, a `%%`
included, directly or after a vertical tab, a no-break space, or another
whitespace character but a space, a tab, and a form feed, the color stays as
written, whatever follows. The `;` stays before a character that starts no `%%`
text (`style a fill:#F00;x`, U+2028, and `%% c`); before `%%` text it is dropped
where no statement follows (`style a fill:#F00;%% x`, U+2028, and `%% c` print
`style a fill: #F00%% x` and `%% c`, and `style a fill:#F00;%%{y}%%%% x` and
`style a fill:#F00;`, a vertical tab, and `%% x` are treated alike). Where
nothing follows it, or only directives and whitespace characters but a space, a
tab, and a form feed, the color stays as written only where a statement follows
right after a comment line, as without the `;`: where no statement follows, or
an empty line or a directive line stands right before the statement, it is in
lower case (`style a fill:#F00;`, U+2028, and `%% c` are printed
`style a fill: #f00` and `%% c`). In a block diagram, mermaid.js reads the
U+2028 as the end of the line and `%% c` as a comment. For `style a fill:#F00`,
a U+2028, and `%% c` at the end of the text, the Db holds neither of them in the
style, and differs from that of the plain line only in the whitespace after the
first `:` and in the case of the color, which
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
and
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)
define, and the drawings of every version that counts are the same; so are the
drawings of the other rows of the table that drop the U+2028 after a style
statement (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The record holds the row where nothing follows and twelve inputs of the others
(one row holds two). In a label they are characters and stay.

[test: block: ls-comment-line-after-a-statement-with-percent-text] [test: block:
ps-comment-line-after-a-label-that-percent-text-touches] [test: block:
ls-comment-line-after-a-composite-end-with-percent-text] [test: U+2028 between
two statements of a row] [test: U+2029 between two statements of a row] [test:
U+2028 around the arrow of an edge] [test: U+2028 between an id and its shape]
[test: U+2028 before the colon of a width] [test: U+2028 after columns] [test:
U+2028 in a label] [test: U+2028 at the end of a statement of a row] [test:
U+2028 before a comment line that joins lines] [test: U+2029 before comment
lines that join lines] [test: block:
style-ls-before-a-comment-at-the-end-of-the-text-is-dropped] [test: block:
style-ls-and-ps-before-a-comment-at-the-end-of-the-text-are-dropped] [test:
block: classDef-ls-before-a-comment-at-the-end-of-the-text-is-dropped] [test:
block: style-ls-touching-a-directive-is-dropped] [test: block:
color-before-comma-in-style-on-a-line-that-a-ls-comment-line-joins] [test:
block: color-before-comma-in-classdef-on-a-line-that-a-ps-comment-line-joins]
[test: block:
last-color-in-style-that-the-line-after-a-ls-comment-line-goes-on-with] [test:
block:
color-before-comma-after-whitespace-in-style-on-a-line-that-a-ls-comment-line-joins]
[test: block:
color-before-a-comma-on-the-next-line-of-a-style-that-a-ls-comment-line-joins]
[test: block: color-before-a-ls-comment-line-that-a-statement-follows] [test:
block:
color-before-a-semicolon-that-the-line-rule-ignores-in-a-classdef-that-whitespace-and-a-comment-line-break]
[test: block:
color-before-a-semicolon-on-the-line-after-a-ls-comment-line-in-a-classdef]
[test: block: style-ls-before-a-comment-and-a-directive-line-is-dropped] [test:
block: style-ps-before-a-comment-and-a-directive-line-is-dropped] [test: block:
classdef-ls-before-a-comment-and-a-directive-line-is-dropped] [test: block:
style-ls-before-two-comment-lines-at-the-end-of-the-text-is-dropped] [test:
block: style-ls-before-a-comment-line-an-empty-line-and-a-statement-is-dropped]
[test: block:
style-ls-before-a-comment-line-a-directive-line-and-a-statement-keeps-the-ls-and-lowers-the-color]
[test: block:
style-ls-before-a-comment-line-a-directive-line-and-a-comment-line-at-the-end-is-dropped]
[test: block:
style-ls-before-a-comment-line-a-directive-line-a-comment-line-and-a-statement-keeps-the-lines]
[test: block:
style-ls-before-a-comment-line-a-directive-line-a-comment-line-and-a-directive-line-is-dropped]
[test: block: style-ls-before-two-comment-lines-and-a-statement-keeps-the-lines]
[test: block:
style-ls-before-a-comment-line-an-empty-line-after-it-and-a-statement-is-dropped]
[test: block:
style-ls-before-a-comment-line-a-whitespace-only-line-and-a-statement-is-dropped]
[test: block:
style-ls-before-a-comment-line-and-an-empty-line-at-the-end-is-dropped] [test:
block:
style-ls-before-a-comment-line-an-empty-line-and-a-comment-line-at-the-end-is-dropped]
[test: block:
style-ls-before-a-comment-line-and-a-whitespace-only-line-at-the-end-is-dropped]
[test: block:
last-color-before-a-semicolon-that-the-line-rule-ignores-on-the-line-after-a-ls-comment-line-in-a-style-stays]
[test: block:
last-color-before-a-semicolon-that-the-line-rule-ignores-on-the-line-after-a-ls-comment-line-in-a-classdef-stays]
[test: block:
a-color-before-a-space-and-a-comment-line-in-a-style-that-a-ls-comment-line-joins-is-lower-case]
[test: a color that a semicolon touches before a U+2028 and a comment line in a
style statement, nothing after the comment line] [test: a color that a semicolon
touches before a U+2028 and a comment line in a style statement, a second
comment line after the comment line] [test: a color that a semicolon touches
before a U+2028 and a comment line in a style statement, an empty line after the
comment line] [test: a color that a semicolon touches before a U+2028 and a
comment line in a style statement, a whitespace-only line after the comment
line] [test: a color that a semicolon touches before a U+2028 and a comment line
in a style statement, a directive line after the comment line] [test: a color
that a semicolon touches before a U+2028 and a comment line in a style
statement, a statement after the comment line] [test: a color that a semicolon
touches before a U+2028 and a comment line in a style statement, a second
comment line and a statement after the comment line] [test: a color that a
semicolon touches before a U+2028 and a comment line in a style statement, a
second comment line and a directive line after the comment line] [test: a color
that a semicolon touches before a U+2028 and a comment line in a class
definition, nothing after the comment line] [test: a color that a semicolon
touches before a U+2028 and a comment line in a class definition, a statement
after the comment line] [test: a color that a semicolon touches before a U+2029
and a comment line in a style statement, nothing after the comment line] [test:
a color that a semicolon touches before a U+2028 and a comment line in a style
statement, and a second style statement after the comment line] [test: a
directive line after two comment lines, to the end of the text, after a style
statement and a U+2028: the U+2028 is dropped] [test: a directive line after an
empty line, to the end of the text, after a style statement and a U+2028: the
U+2028 is dropped] [test: a directive line and an empty line, to the end of the
text, after a style statement and a U+2028: the U+2028 is dropped] [test: a
no-break space between a color and the semicolon in a class definition that a
comment line breaks stays as written] [test: U+3000 between a color and the
semicolon in a class definition that a comment line breaks stays as written]
[test: U+3000 and a character after a color in a class definition that a comment
line breaks stays as written] [test: a space between a color and the semicolon
in a class definition that a comment line breaks is lower case] [test: a color
that a no-break space and a character follow in a class definition that a
comment line breaks stays as written] [test: block:
whitespace-between-the-statements-of-a-row-on-a-line-that-a-ls-comment-line-joins]
[test: U+2028 between a composite head and its body] [test: a comment line, a
directive line, and a comment line, to the end of the text, after a style
statement and a U+2028: the U+2028 is dropped] [test: a comment line, a
directive line, and a comment line, to the end of the text, after a class
definition and a U+2029: the U+2029 is dropped] [test: a comment line, a
directive line, and a comment line, to the end of the text, after a style
statement whose color a semicolon touches and a U+2028: the U+2028 is dropped
and the color is in lower case] [test: an empty line, a directive line, and a
comment line, to the end of the text, after a style statement and a U+2028: the
U+2028 is dropped] [test: an empty line, a directive line, and a comment line,
to the end of the text, after a class definition and a U+2029: the U+2029 is
dropped] [test: an empty line, a directive line, and a comment line, to the end
of the text, after a style statement whose color a semicolon touches and a
U+2028: the U+2028 is dropped and the color is in lower case] [test: a directive
line, an empty line, and a comment line, to the end of the text, after a style
statement and a U+2028: the U+2028 is dropped] [test: a directive line, an empty
line, and a comment line, to the end of the text, after a class definition and a
U+2029: the U+2029 is dropped] [test: a directive line, an empty line, and a
comment line, to the end of the text, after a style statement whose color a
semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower
case] [test: two directive lines and a comment line, to the end of the text,
after a style statement and a U+2028: the U+2028 is dropped] [test: two
directive lines and a comment line, to the end of the text, after a class
definition and a U+2029: the U+2029 is dropped] [test: two directive lines and a
comment line, to the end of the text, after a style statement whose color a
semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower
case] [test: a directive and a comment that touches it on a line, to the end of
the text, after a style statement and a U+2028: the U+2028 is dropped] [test: a
directive and a comment that touches it on a line, to the end of the text, after
a class definition and a U+2029: the U+2029 is dropped] [test: a directive and a
comment that touches it on a line, to the end of the text, after a style
statement whose color a semicolon touches and a U+2028: the U+2028 is dropped
and the color is in lower case] [test: a directive and a comment after spaces on
a line, to the end of the text, after a style statement and a U+2028: the U+2028
is dropped] [test: a directive and a comment after spaces on a line, to the end
of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: a directive and a comment after spaces on a line, to the end of the text,
after a style statement whose color a semicolon touches and a U+2028: the U+2028
is dropped and the color is in lower case] [test: a comment line that holds a
directive, to the end of the text, after a style statement and a U+2028: the
U+2028 is dropped] [test: a comment line that holds a directive, to the end of
the text, after a class definition and a U+2029: the U+2029 is dropped] [test: a
comment line that holds a directive, to the end of the text, after a style
statement whose color a semicolon touches and a U+2028: the U+2028 is dropped
and the color is in lower case] [test: a comment line, a directive line, and a
statement, after a style statement and a U+2028: the U+2028 stays and the color
is in lower case] [test: an empty line, a comment line, and a statement, after a
style statement and a U+2028: the U+2028 stays and the color stays as written]
[test: two semicolons after a color and a U+2028, to the end of the text, the
color stays as written] [test: two semicolons after a color and a U+2028, a
statement follows, the color stays as written] [test: two semicolons that a
space separates after a color and a U+2028, to the end of the text, the color
stays as written] [test: two semicolons that a space separates after a color and
a U+2028, a statement follows, the color stays as written] [test: two semicolons
after a color and a U+2029 in a class definition, to the end of the text, the
color stays as written] [test: a space between the semicolon and the U+2028, to
the end of the text, the U+2028 is dropped and the color is in lower case]
[test: a space between the semicolon and the U+2028, a statement follows, the
U+2028 stays and the color is in lower case] [test: a tab between the semicolon
and the U+2028, a statement follows, the U+2028 stays and the color is in lower
case] [test: a form feed between the semicolon and the U+2028, a statement
follows, the U+2028 stays and the color is in lower case] [test: a vertical tab
between the semicolon and the U+2028, to the end of the text, the U+2028 is
dropped and the color is in lower case] [test: a vertical tab between the
semicolon and the U+2028, a statement follows, the U+2028 stays and the color is
as written] [test: a no-break space between the semicolon and the U+2028, to the
end of the text, the U+2028 is dropped and the color is in lower case] [test: a
no-break space between the semicolon and the U+2028, a statement follows, the
U+2028 stays and the color is as written] [test: a semicolon touching the color,
a directive line, and a statement after the comment line: the color is in lower
case] [test: a semicolon touching the color, an empty line, and a statement
after the comment line: the color is in lower case] [test: a semicolon touching
the color, a directive line, a comment line, and a statement after the comment
line: the color is as written] [test: a semicolon touching the color, a comment
line, a directive line, and a statement after the comment line: the color is in
lower case] [test: a semicolon touching the color, an empty line, a comment
line, and a statement after the comment line: the color is as written] [test: a
space and a vertical tab before a comma in a class definition that a comment
line breaks: the color is printed in lower case] [test: a vertical tab and a
space before a comma in a class definition that a comment line breaks: the color
is printed in lower case] [test: a no-break space and a space before a comma in
a class definition that a comment line breaks: the color is printed in lower
case] [test: a space and a no-break space before a comma in a class definition
that a comment line breaks: the color is printed in lower case] [test: a tab and
a no-break space before a comma in a class definition that a comment line
breaks: the color is printed in lower case] [test: a form feed and a no-break
space before a comma in a class definition that a comment line breaks: the color
is printed in lower case] [test: a no-break space and a form feed before a comma
in a class definition that a comment line breaks: the color is printed in lower
case] [test: a space and a vertical tab between a color and the semicolon in a
class definition that a comment line breaks, the first decides: the color is in
lower case] [test: a vertical tab and a space between a color and the semicolon
in a class definition that a comment line breaks, the first decides: the color
is as written] [test: a semicolon after a value that is no color, to the end of
the text, after a style statement and a U+2028: the U+2028 and the line stay as
written] [test: a semicolon after a width, to the end of the text, after a style
statement and a U+2028: the U+2028 and the line stay as written] [test: a
semicolon that a space separates from the color, to the end of the text, after a
style statement and a U+2028: the U+2028 is dropped] [test: a semicolon after a
color and a character, to the end of the text, after a style statement and a
U+2028: the U+2028 is dropped] [test: a semicolon and a character after a value
that is no color, to the end of the text, after a style statement and a U+2028:
the U+2028 and the line stay as written] [test: a semicolon after a value that
is no color, to the end of the text, after a class definition and a U+2029: the
U+2029 and the line stay as written] [test: a semicolon after a value that is no
color, a statement follows, after a style statement and a U+2028: the U+2028 and
the line stay as written] [test: no semicolon after a value that is no color, to
the end of the text, after a style statement and a U+2028: the U+2028 is dropped
and the colon gets a space] [test: a vertical tab between two semicolons after a
color and a U+2028, to the end of the text, the color stays as written] [test: a
no-break space between two semicolons after a color and a U+2028, to the end of
the text, the color stays as written] [test: a form feed between two semicolons
after a color and a U+2028, to the end of the text, the color stays as written]
[test: a character between two semicolons after a color and a U+2028, to the end
of the text, the color stays as written] [test: a comma between two semicolons
after a color and a U+2028, to the end of the text, the color stays as written]
[test: a character and spaces between two semicolons after a color and a U+2028,
to the end of the text, the color stays as written] [test: three semicolons
after a color and a U+2028, to the end of the text, the color stays as written]
[test: a line that holds only a semicolon after the comment line, after a style
statement and a U+2028: the U+2028 stays and the color is as written] [test: a
line that holds a semicolon and a character after the comment line, after a
style statement and a U+2028: the U+2028 stays and the color is as written]
[test: a directive and a semicolon on a line after the comment line, after a
style statement and a U+2028: the U+2028 stays and the color is as written]
[test: an empty line and a line that holds only a semicolon after the comment
line, after a style statement and a U+2028: the U+2028 is dropped] [test: a
directive line and a line that holds only a semicolon after the comment line,
after a style statement and a U+2028: the U+2028 stays and the color is in lower
case] [test: a comment line and a line that holds only a semicolon after the
comment line, after a style statement and a U+2028: the U+2028 stays and the
color is as written] [test: a node and no semicolon, to the end of the text,
after a U+2028: the U+2028 is dropped] [test: a node with a label and no
semicolon, to the end of the text, after a U+2028: the U+2028 is dropped] [test:
an edge and no semicolon, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a width and no semicolon, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: a node and a semicolon, to the end of the
text, after a U+2028: the U+2028 stays] [test: a node with a semicolon in its
label, to the end of the text, after a U+2028: the U+2028 stays] [test: an edge
and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a width and a semicolon, to the end of the text, after a U+2028: the
U+2028 stays] [test: a node and a semicolon, to the end of the text, after a
U+2029: the U+2029 stays] [test: a semicolon inside a directive after a style,
to the end of the text, after a U+2028: the comment goes to a line of its own]
[test: a semicolon inside a comment after a style, to the end of the text, after
a U+2028: the U+2028 is dropped] [test: a semicolon inside a comment after a
directive after a style, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a semicolon inside a directive after a node, to the end of the
text, after a U+2028: the comment goes to a line of its own] [test: two
semicolons, then a space before the U+2028, to the end of the text, the color
stays as written] [test: two semicolons that a space separates, then a space
before the U+2028, to the end of the text, the color stays as written] [test:
two semicolons, then a tab before the U+2028, to the end of the text, the color
stays as written] [test: two semicolons that a space separates, then a tab
before the U+2028, to the end of the text, the color stays as written] [test:
two semicolons, then a vertical tab and a space before the U+2028, to the end of
the text, the color stays as written] [test: two semicolons that a space
separates, then a vertical tab and a space before the U+2028, to the end of the
text, the color stays as written] [test: two semicolons, then a character before
the U+2028, to the end of the text, the color stays as written] [test: two
semicolons that a space separates, then a character before the U+2028, to the
end of the text, the color stays as written] [test: two semicolons, then a space
before the U+2028, a statement follows, the color stays as written] [test: a
semicolon that a character touches the line rule keeps, to the end of the text,
after a style statement and a U+2028: the color stays as written] [test: a
semicolon that a comment touches, to the end of the text, after a style
statement and a U+2028: the color stays as written] [test: a semicolon that a
directive and a comment touches, to the end of the text, after a style statement
and a U+2028: the color stays as written] [test: a semicolon that a vertical tab
and a character touches the line rule keeps, to the end of the text, after a
style statement and a U+2028: the color stays as written] [test: a semicolon
that a no-break space and a character touches the line rule keeps, to the end of
the text, after a style statement and a U+2028: the color stays as written]
[test: a semicolon that a character touches, a statement follows with an empty
line before it, the color stays as written] [test: a semicolon that a character
touches, in a class definition, after a U+2029, the color stays as written]
[test: a semicolon that only a directive touches, to the end of the text, the
color is in lower case] [test: a semicolon that only a directive touches, a
statement follows right after the comment line, the color stays as written]
[test: a form feed and a character after a semicolon, a statement follows, the
color is in lower case] [test: spaces and a directive after a semicolon, a
statement follows, the color is in lower case] [test: a directive and spaces
after a semicolon, a statement follows, the color is in lower case] [test: a
semicolon after a color and a comment after spaces, to the end of the text, the
color is in lower case] [test: the end of a composite block and a semicolon, to
the end of the text, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and a semicolon, to the end of the text,
after a U+2029: the whole composite stays as written] [test: the end of a
composite block, a statement follows the comment line, after a U+2028: the whole
composite stays as written] [test: the end of a composite block and no
semicolon, to the end of the text, after a U+2028: the U+2028 is dropped and the
composite is formatted] [test: a node and no semicolon, to the end of the text,
after a U+2029: the U+2029 is dropped] [test: a node and no semicolon, a
statement follows the comment line, after a U+2028: the U+2028 stays] [test: a
node and a semicolon, a statement follows the comment line, after a U+2029: the
U+2029 stays] [test: a node and a semicolon in a comment, to the end of the
text, after a U+2028: the U+2028 stays] [test: a node and a comment that a space
separates from it, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: an edge and a comment that a space separates from it, a
statement follows the comment line, after a U+2029: the U+2029 stays] [test: a
node and a comment that touches it, to the end of the text, after a U+2028: the
U+2028 is dropped] [test: the end of a composite block and a comment that
touches it, to the end of the text, after a U+2028: the U+2028 is dropped and
the composite is formatted] [test: the end of a composite block and a comment
after a space, to the end of the text, after a U+2028: the U+2028 is dropped and
the composite is formatted] [test: the end of a composite block and a directive
and a comment after a space, to the end of the text, after a U+2028: the U+2028
is dropped and the composite is formatted] [test: the end of a composite block
and a directive that touches it, to the end of the text, after a U+2028: the
U+2028 is dropped and the composite is formatted] [test: the end of a composite
block and a directive after a space, to the end of the text, after a U+2028: the
U+2028 is dropped and the composite is formatted] [test: a width and a comment
after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a width and a comment that touches it, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: a width and a directive, to the end of the
text, after a U+2028: the U+2028 is dropped] [test: an empty block and a comment
after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an empty block and a comment that touches it, to the end of the text,
after a U+2028: the U+2028 is dropped] [test: a block arrow and a comment after
a space, to the end of the text, after a U+2028: the U+2028 is dropped] [test: a
block arrow and a comment that touches it, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: a node with a label and a comment that
touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and a comment that touches it, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: a node and a directive after a space, to
the end of the text, after a U+2028: the U+2028 is dropped] [test: an edge and a
directive after a space, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a node, a directive, and a comment after a space, to the end of
the text, after a U+2028: the U+2028 is dropped] [test: a style statement and a
comment after a space, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a style statement and a comment that touches the color, to the
end of the text, after a U+2028: the U+2028 is dropped] [test: a class
definition and a comment after a space, to the end of the text, after a U+2028:
the U+2028 is dropped] [test: a class statement and a comment after a space, to
the end of the text, after a U+2028: the U+2028 is dropped] [test: a style
statement, a directive, and a comment, to the end of the text, after a U+2028:
the U+2028 is dropped] [test: a semicolon, a directive, and a semicolon after a
color, to the end of the text, after a U+2028: the U+2028 stays and the color
stays as written] [test: a semicolon, a vertical tab, and a comment after a
color, to the end of the text, after a U+2028: the U+2028 is dropped and the
color stays as written] [test: the head of a composite block and a comment that
touches it, a statement follows the comment line, after a U+2028: the U+2028
stays and the head is formatted] [test: the head of a composite block and a
comment after a space, a statement follows the comment line, after a U+2028: the
U+2028 stays and the head is formatted] [test: a class definition and nothing,
to the end of the text, after a U+2028: the U+2028 is dropped] [test: a class
definition and a comment that touches it, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: a class definition and a directive after a
space, to the end of the text, after a U+2028: the U+2028 is dropped] [test: a
class definition and a directive and a comment after a space, to the end of the
text, after a U+2028: the U+2028 is dropped] [test: a class statement and
nothing, to the end of the text, after a U+2028: the U+2028 is dropped] [test: a
class statement and a comment that touches it, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: a class statement and a directive after a
space, to the end of the text, after a U+2028: the U+2028 is dropped] [test: a
class statement and a directive and a comment after a space, to the end of the
text, after a U+2028: the U+2028 is dropped] [test: a node, a directive after a
space and a comment that touches the directive, to the end of the text, after a
U+2028: the U+2028 is dropped] [test: an edge, a directive after a space and a
comment that touches the directive, to the end of the text, after a U+2028: the
U+2028 is dropped] [test: an edge and a directive that touches it, to the end of
the text, after a U+2028: the U+2028 is dropped] [test: a node with a width and
a comment after a space, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a node with a width and a comment that touches it, to the end of
the text, after a U+2028: the U+2028 is dropped] [test: a node with a width and
a directive that touches it, to the end of the text, after a U+2028: the U+2028
is dropped] [test: an edge with a width and a comment that touches it, to the
end of the text, after a U+2028: the U+2028 is dropped] [test: a node and a tab
before the comment, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a node and a run of spaces before the comment, to the end of the
text, after a U+2028: the U+2028 is dropped] [test: a node and a no-break space
before the comment, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a node and U+3000 before the comment, to the end of the text,
after a U+2028: the U+2028 is dropped] [test: a node and a vertical tab before
the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a form feed before the comment, to the end of the text, after
a U+2028: the U+2028 is dropped] [test: a node and U+FEFF before the comment, to
the end of the text, after a U+2028: the U+2028 is dropped] [test: a node, a
comment line, and a second U+2028 and a comment, to the end of the text: the
first U+2028 or U+2029 is dropped and the second stays] [test: a node, a comment
line, and a second U+2028 and nothing, to the end of the text: the first U+2028
or U+2029 is dropped and the second stays] [test: a node, a comment line, and a
second U+2028 and the text of a statement, to the end of the text: the first
U+2028 or U+2029 is dropped and the second stays] [test: a node, a comment line,
and a U+2029 inside it, to the end of the text: the first U+2028 or U+2029 is
dropped and the second stays] [test: a node, a U+2029, a comment line, and a
U+2028 inside it, to the end of the text: the first U+2028 or U+2029 is dropped
and the second stays] [test: a node and a comment line that holds two more
U+2028, to the end of the text: the first U+2028 or U+2029 is dropped and the
second stays] [test: a style statement, a comment line, and a second U+2028 and
a comment, to the end of the text: the first U+2028 or U+2029 is dropped and the
second stays] [test: a node and a comment that touches it, a comment line that
holds a U+2028, to the end of the text: the first U+2028 or U+2029 is dropped
and the second stays] [test: a node and a comment after a space, a comment line
that holds a U+2028, to the end of the text: the first U+2028 is dropped and the
second stays] [test: a node and a semicolon, a comment line, and a second U+2028
and a comment, to the end of the text: the first U+2028 stays] [test: a node and
two U+2028 before a comment line, to the end of the text: both are dropped]
[test: a style statement and two U+2028 before a comment line, to the end of the
text: both are dropped] [test: an edge to a node with a label and a comment that
touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge with a width to a node with a label and a comment that touches
it, to the end of the text, after a U+2028: the U+2028 is dropped] [test: a node
with a round label and a comment that touches it, to the end of the text, after
a U+2028: the U+2028 is dropped] [test: an edge with a label to a node with a
label and a comment that touches it, to the end of the text, after a U+2028: the
U+2028 is dropped] [test: a chain of edges to a node with a label and a comment
that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge from a node with a label to a node and a comment that touches it,
to the end of the text, after a U+2028: the U+2028 is dropped] [test: an edge
with a label to a node and a comment that touches it, to the end of the text,
after a U+2028: the U+2028 is dropped] [test: two nodes in a row and a comment
that touches the last, to the end of the text, after a U+2028: the U+2028 is
dropped] [test: a node and a comment after a space, two U+2028 before a comment
line, to the end of the text: both are dropped] [test: a node and a semicolon,
two U+2028 before a comment line, to the end of the text: both stay] [test: a
node, two U+2028 before a comment line, a statement follows: both stay] [test: a
node and two U+2029 before a comment line, to the end of the text: both are
dropped] [test: a node and a comment after a space, two U+2029 before a comment
line, to the end of the text: both are dropped] [test: a node and a comment that
touches it, two U+2028 before a comment line, to the end of the text: both are
dropped] [test: a node whose id is columns and a comment that touches it, to the
end of the text, after a U+2028: the U+2028 is dropped]

### Whitespace characters

A tab, a vertical tab, a form feed, U+00A0, U+3000, and U+FEFF are whitespace
between units. Where the printer chooses the whitespace, a run of them becomes
one space, as a run of spaces does, and at the start or the end of a line they
are dropped. Between nodes in a row, two no-break spaces look like ordinary
spaces while being different characters; one ordinary space leaves no such
difference. Inside a label they are characters and stay. U+0085 is no whitespace
to mermaid.js: it joins the two words around it into one id, and stays where it
is.

[test: U+00A0 between two statements of a row] [test: two U+00A0 between two
statements of a row] [test: U+00A0 at the ends of a line] [test: a tab, a
vertical tab, a form feed, U+3000, and U+FEFF between units] [test: U+00A0
around the arrow of an edge] [test: U+00A0 between an id and its shape] [test:
U+00A0 before the directions of a block arrow] [test: U+00A0 in a label] [test:
U+00A0 in a class definition] [test: U+00A0 in a style] [test: U+00A0 inside an
empty description block] [test: U+00A0 in a composite head] [test: U+0085 inside
an id]
