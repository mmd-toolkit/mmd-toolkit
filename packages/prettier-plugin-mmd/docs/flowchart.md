# Flowchart formatting rules

Japanese version: [flowchart.ja.md](./flowchart.ja.md)

How prettier-plugin-mmd formats a flowchart: the diagram types `flowchart`,
`graph`, `flowchart-elk`, and `swimlane-beta`. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

The statements after the header stand one level deeper than the header.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
of a subgraph one level deeper than its `subgraph` line and `end` at the level
of `subgraph`, as Prettier prints the lines inside a block. A level follows
Prettier's `useTabs` and `tabWidth` options, subject to the minimum below: two
spaces by default, as in the other languages that Prettier formats.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, as Prettier prints the lines
inside a block.

[fixture: indentation/use-tabs]

The ordinary indentation follows the tree's structure: authored columns do not
decide subgraph membership.

[fixture: indentation/statements] [fixture: indentation/empty-description-block]

Each body step uses the shared significant indentation width: at least one space
even with `tabWidth: 0`; `useTabs` still supplies one tab per level. Removing
all indentation from a direction statement after an accessibility keyword
changes the accessible text in every version that counts. Removing this minimum
before a direction statement with a style prefix is rejected in every version
that counts, while non-direction lines whose columns affect their reading keep
their written indentation as described below (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: indentation/zero-direction-description-subgraph] [fixture:
indentation/zero-direction-title] [fixture:
indentation/zero-direction-title-tab] [fixture:
indentation/zero-direction-description-block] [fixture:
indentation/zero-direction-title-prefix] [fixture:
indentation/zero-direction-directive] [fixture:
indentation/zero-direction-style-prefix]

Input (escaped, `tabWidth: 0`): `"flowchart LR\n  accTitle: t;direction TB\n"`.

Output
([indentation/zero-direction-title-output.mmd](../tests/fixtures/flowchart/indentation/zero-direction-title-output.mmd)):

```mmd
flowchart LR
 accTitle: t;direction TB
```

Input
([indentation/nested-subgraphs-input.mmd](../tests/fixtures/flowchart/indentation/nested-subgraphs-input.mmd)):

```mmd
flowchart TB
subgraph outer
subgraph inner
A --> B
end
C
end
```

Output
([indentation/nested-subgraphs-output.mmd](../tests/fixtures/flowchart/indentation/nested-subgraphs-output.mmd)):

```mmd
flowchart TB
  subgraph outer
    subgraph inner
      A --> B
    end
    C
  end
```

With `tabWidth: 4`
([options](../tests/fixtures/flowchart/indentation/tab-width-4-options.json)):

Input
([indentation/tab-width-4-input.mmd](../tests/fixtures/flowchart/indentation/tab-width-4-input.mmd)):

```mmd
flowchart LR
subgraph S
A --> B
end
```

Output
([indentation/tab-width-4-output.mmd](../tests/fixtures/flowchart/indentation/tab-width-4-output.mmd)):

```mmd
flowchart LR
    subgraph S
        A --> B
    end
```

A line that holds `direction` followed by whitespace and `TB`, `BT`, `RL`, `LR`,
or `TD`, but is not a direction statement, keeps its indentation. Every version
of mermaid.js that counts reads an indented line that holds such a text as a
direction statement: `accTitle: t;direction TB` is an accessibility title, and
the same line indented is the direction `TB` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where an `accTitle` or `accDescr:` statement starts such a line and ends on it,
the line is otherwise formatted as that statement is on any line:
`accTitle :   t;direction TB` is printed `accTitle: t;direction TB`. Any other
such line is kept as written.

[fixture: indentation/direction-title-gaps-formatted] [fixture:
indentation/direction-title-with-directive-formatted] [fixture:
indentation/swimlane-direction-title-gaps-formatted] [fixture:
indentation/direction-text-split-by-a-directive-kept] [fixture:
indentation/direction-text-split-by-ignored-semicolon-kept] [fixture:
indentation/direction-text-value-after-comment-line-kept] [fixture:
indentation/direction-text-values-kept] [fixture:
indentation/direction-text-with-directive-kept] [fixture:
indentation/acc-descr-block-direction-text-kept] [fixture:
indentation/direction-text-kept] [fixture:
indentation/accessibility-title-direction-text-kept] [test: a flowchart title
with a direction text and a no-break space before its colon] [test: a flowchart
title with a U+2028 before its direction text]

Input
([indentation/direction-text-kept-input.mmd](../tests/fixtures/flowchart/indentation/direction-text-kept-input.mmd)):

```mmd
flowchart LR
A-->B
accTitle: t;direction TB
subgraph S
accDescr: d ; direction LR
C
end
```

Output
([indentation/direction-text-kept-output.mmd](../tests/fixtures/flowchart/indentation/direction-text-kept-output.mmd)):

```mmd
flowchart LR
  A --> B
accTitle: t;direction TB
  subgraph S
accDescr: d ; direction LR
    C
  end
```

A line that the printer keeps together, that starts at the first column with a
description block that has a text, and that holds a direction statement after
the block in the same segment of the line, is kept at its written indentation
too. Indenting the line with `accDescr {style:#x;e}` and the direction statement
changes the accessible text in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The statements of the line are printed by their ordinary rules, and the line
stays on one line. A block without a text reads the same empty description with
and without the indentation, a line that the printer splits has its statements
on lines of their own, and what a line feed, a U+2028, or a U+2029 ends is
another segment, which the direction line does not reach back over: none of
these is kept at its column by this rule.

[fixture: indentation/joined-direction-column-zero] [fixture:
indentation/joined-direction-column-zero-top-level] [fixture:
indentation/joined-direction-end-of-text] [fixture:
indentation/swimlane-joined-direction-end-of-text] [fixture:
indentation/swimlane-joined-direction-column-zero] [fixture:
indentation/joined-direction-separators-and-trivia] [fixture:
indentation/unclosed-directive-before-direction] [fixture:
indentation/split-direction-after-description] [fixture:
indentation/empty-description-before-direction-control] [fixture:
indentation/whitespace-description-before-direction-control] [test: flowchart
direction after a U+2028 and a joined comment line]

This includes a line that stays as written because an ignored `;` stands next to
another `;`: `accDescr {style:#x} direction LR;;A` stays at the first column,
also in a subgraph and in a swimlane diagram, since mermaid.js reads an empty
description where it is indented. The text after the direction value on that
line is not a statement, and stays as written. Dropping the last `;` of the line
would make the one before it the ignored one (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). With `;;` at
the end of the line, nothing needs that: the line is formatted, so
`accDescr {style:#x} direction LR;;` is printed as `accDescr: style:#x` and
`direction LR;` on two lines.

[fixture: indentation/verbatim-direction-description] [fixture:
indentation/verbatim-direction-description-in-subgraph] [fixture:
indentation/swimlane-verbatim-direction-description] [fixture:
indentation/verbatim-direction-description-followed-by-text] [fixture:
indentation/direction-description-run-at-line-end-split]

Without the `;`, or with only one, the description and direction still move to
lines of their own. The description and direction go to lines of their own as a
form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

[fixture: indentation/style-description-direction-split]

### Statements one per line

What this section says of the lines and the spacing that a `;` member keeps is
about a diagram where a subgraph has the id `;`. For other diagrams,
[Semicolons](#semicolons) says which of them are still kept.

[fixture: statements-one-per-line/split-with-a-dropped-semicolon]

A `;` that the line rule ignores after a word does not separate it from the next
surviving `;`: only that surviving separator determines the line kept with the
word. The ignored statement-ending `;` is dropped, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

[fixture: statements-one-per-line/word-before-ignored-semicolon] [fixture:
statements-one-per-line/value-word-before-ignored-semicolon]

The same holds for a `;` after `accTitle` or `accDescr`, at the end of a
statement or of a subgraph name, that the rule ignores only once an `end` after
it goes to a line of its own, with only whitespace between the two: in
`x["style:#y"]; w-->accTitle; end;` in a subgraph, the line is split at the
first formatting. Where a directive or an empty description block stands between
them, the line keeps its statements together.

[fixture: statements-one-per-line/acctitle-semicolon-before-a-moved-end]
[fixture: statements-one-per-line/accdescr-semicolon-before-a-moved-end]

A `;` after `direction` goes before an `end` too, since `end` is no direction
value, also where a directive or an empty description block stands between them.

[fixture: statements-one-per-line/direction-semicolon-before-a-moved-end]
[fixture: statements-one-per-line/direction-semicolon-before-three-moved-ends]
[fixture:
statements-one-per-line/direction-semicolon-of-a-subgraph-name-before-a-moved-end]
[fixture:
statements-one-per-line/direction-semicolon-before-a-directive-and-a-moved-end]
[fixture:
statements-one-per-line/direction-semicolon-before-a-description-block-and-a-moved-end]
[test: flowchart: a `;` after `direction` before moved ends goes with the U+2028
line]

The `end` of a subgraph and a `direction` statement that starts on its line are
printed on two lines, also where a `;` on the line would keep statements
together: `end; x direction TB` is printed as `end` and `; x direction TB`,
where the `;` belongs to the direction statement. A description block between
the two then goes to a line of its own as well. The `end` line is indented, and
indented, the two on one line are one direction statement to mermaid.js, so the
subgraph stays open, which every version that counts rejects (see
[Indentation](#indentation)). Where a U+2028 or a U+2029 stands between other
text of the line, directives aside, and the `end`, mermaid.js starts a line
there that is not indented, and the line is not split for this; one with no such
text before it is left out with the indentation, and the line is split. Where
the direction statement starts with `%%`, as in `end%% direction LR`, the line
is kept as written, since on a line of its own the statement would be a comment.

[fixture: statements-one-per-line/end-before-direction-after-semicolon]
[fixture:
statements-one-per-line/end-before-direction-with-accessibility-keyword]
[fixture: statements-one-per-line/end-before-direction-without-semicolon]
[fixture: statements-one-per-line/end-before-direction-after-directive]
[fixture: statements-one-per-line/end-before-direction-after-description-block]
[fixture: statements-one-per-line/ends-before-direction] [fixture:
statements-one-per-line/end-before-direction-with-following-lines] [fixture:
statements-one-per-line/end-before-direction-after-kept-line] [fixture:
statements-one-per-line/swimlane-end-before-direction] [fixture:
statements-one-per-line/end-before-percent-direction-kept] [fixture:
statements-one-per-line/end-before-percent-direction-after-semicolon] [test:
U+2028 after a `;` before `end` and a direction line, in a flowchart] [test:
U+2028 between an `end` and the `;` of its direction statement] [test: U+2029
that starts the line of an `end` and its direction statement] [test: a directive
and U+2029 before an `end` and its direction statement]

The line is also kept as written where one of these stands on it, before the
`end` or after it:

- A direction text before the direction statement, which only a description
  block can hold there, as in `accDescr {direction LR}end; x direction TB` and
  `end accDescr {direction LR} x direction TB`: indented, mermaid.js reads it as
  a direction statement.
- A `;` that the [line rule](../../spec/docs/common.md#style-and-classdef-lines)
  ignores, before the direction statement or after it up to the next U+2028 or
  U+2029, where a line of the rule ends. The rule reads one line at a time, so a
  split changes which `;` it ignores or how the parts are formatted again:
  split, `end accDescr {style:#x;}; x direction TB` would lose the `;` inside
  the description instead of the one after the block,
  `end accDescr {style:#x;} x direction TB;` would lose the one inside the
  description as well, and the split form of
  `end accDescr {style:#x;} x direction TB` would change on a second formatting.

[fixture: statements-one-per-line/end-after-direction-text-block-kept] [fixture:
statements-one-per-line/end-before-direction-text-block-kept] [fixture:
statements-one-per-line/end-before-direction-text-block-and-semicolon-kept]
[fixture: statements-one-per-line/end-after-ignored-semicolon-kept] [fixture:
statements-one-per-line/end-before-ignored-semicolon-kept] [fixture:
statements-one-per-line/end-before-ignored-semicolon-without-a-separator-kept]
[fixture:
statements-one-per-line/end-before-ignored-semicolon-after-direction-kept]
[fixture:
statements-one-per-line/swimlane-end-before-ignored-semicolon-after-direction-kept]
[test: U+2028 before an ignored `;` after a direction statement on the line of
an `end`] [test: U+2029 before an `end`, a direction text, and a direction
statement] [test: U+2028 before a direction text, an `end`, and a direction
statement] [test: U+2028 between an `end` and a direction text before a
direction statement] [test: U+2028 before a direction text in a block between an
`end` and a direction statement]

Each statement stands on a line of its own, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)). A
`;` that separates two statements and a line break both end a statement for
mermaid.js, so the split changes neither the Db nor the figure.

[fixture:
statements-one-per-line/compat-empty-description-block-after-statement]
[fixture:
statements-one-per-line/compat-empty-description-block-before-separator]
[fixture:
statements-one-per-line/compat-empty-description-block-before-statement]
[fixture:
statements-one-per-line/compat-empty-description-block-after-data-block]

Text that starts with `%%` on a line of its own is a comment. So an `accDescr`
block is not printed with the `:` where that would move one of these from the
line of its `}` to a line of its own:

- A node such as `%%b`.
- A `%% direction` line over several lines.
- A `%% direction` line whose direction mermaid.js takes for its subgraph,
  unless the last direction line before it in the subgraph that does not start
  with `%%` is printed with the same direction. A `TD` that is printed as `TB`
  is the direction `TB` here, and one that stays `TD` is not (see
  [Direction](#direction)).

After a block that is printed with the `:`, any other `%% direction` line goes
to a line of its own, which draws the same.

[fixture:
statements-one-per-line/percent-direction-after-a-description-block-kept]
[fixture:
statements-one-per-line/swimlane-percent-direction-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-name-after-a-description-block-kept]
[fixture:
statements-one-per-line/split-percent-direction-after-a-description-block-kept]
[fixture:
statements-one-per-line/percent-direction-given-before-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-before-a-later-direction-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-after-two-directions-after-a-description-block-kept]
[fixture:
statements-one-per-line/percent-direction-after-a-percent-direction-after-a-description-block-kept]
[fixture:
statements-one-per-line/percent-direction-given-as-td-before-after-a-description-block]
[fixture:
statements-one-per-line/percent-td-direction-given-before-after-a-description-block]
[fixture:
statements-one-per-line/swimlane-percent-td-direction-given-before-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-after-a-kept-td-after-a-description-block-kept]

Statements written on one line and separated by `;` are split into lines, and
the `;` goes with the split, since it only separates them.

[fixture: statements-one-per-line/separated-by-semicolons-meets-others]
[fixture: statements-one-per-line/separated-by-semicolons-after-data-block]

A `;` inside a statement or a comment, as in `A[x;]`, in `accTitle: a;b`, or in
`%% c;d`, does not keep a line together: the line is split at its separating `;`
where mermaid.js reads the split lines the same, so `A[x;]; B-->C` is printed
`A[x;]` and `B --> C`. Each printed line is then formatted as where it is
written by itself: on one that still holds a `;`, a text in quotes keeps them,
so `C["y"] --> D[x;]; B` is printed `C["y"] --> D[x;]` and `B`. Where splitting
would change which `;` mermaid.js ignores, the line keeps its statements and its
`;`, which stay where they are, keeping whether whitespace was written on each
side of them, a run of whitespace becoming one space. In `E[style:#x;];F[y;]`,
mermaid.js ignores the `;` after `y`, and on a line of its own it would ignore
the one after `x`. A line is not split either where an ignored `;` stands
between two statements that would go to two lines:
`A-->B;C[style:#x]; accDescr {}` keeps its statements, as
`C[style:#x]; accDescr {}` written by itself does. An `end` that closes a
subgraph on such a line can still go to a line of its own, and a `;` after it be
dropped, as [Semicolons](#semicolons) says. This is about a `;` outside closed
directives; for one inside them, see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-).

[fixture: statements-one-per-line/split-part-directive-after-ignored-semicolon]
[fixture:
statements-one-per-line/split-part-two-directives-after-ignored-semicolon]
[fixture: statements-one-per-line/split-part-style-before-directive] [fixture:
statements-one-per-line/split-part-subgraph-title-semicolon] [fixture:
statements-one-per-line/split-part-after-end-before-directive] [fixture:
statements-one-per-line/swimlane-split-part-directive-after-ignored-semicolon]
[fixture:
statements-one-per-line/split-line-that-holds-a-semicolon-keeps-quotes]
[fixture:
statements-one-per-line/line-with-ignored-semicolon-before-a-description-block-kept]
[fixture:
statements-one-per-line/line-with-ignored-semicolon-before-a-directive-and-a-description-block-kept]
[fixture:
statements-one-per-line/statements-before-a-subgraph-with-a-name-over-lines-split]
[fixture:
statements-one-per-line/empty-description-before-a-dropped-semicolon-in-a-subgraph-split]
[fixture: statements-one-per-line/kept-semicolon-runs-collapsed] [fixture:
statements-one-per-line/compat-semicolon-in-label-without-style-kept] [fixture:
statements-one-per-line/inner-semicolon-kept] [fixture:
statements-one-per-line/comment-semicolon-not-separator] [fixture:
statements-one-per-line/semicolon-inside-a-directive-beside-a-separator-split]
[fixture: semicolons/ignored-removed] [fixture:
semicolons/closing-semicolon-after-kept-line-dropped]

The statements are formatted as anywhere else. The whitespace beside a kept `;`
is not made the same everywhere, because on such a line the `;` may be one that
mermaid.js ignores, and then a space after it changes how the text around it is
read. mermaid.js ignores the last `;` of some lines: those that hold `style` or
`classDef`, then a `:` with a `#` after it and no whitespace between the two,
then a `;` (the
[line rule](../../spec/docs/common.md#style-and-classdef-lines)). Removing a
separating `;`, or splitting the line, would make it ignore another `;`:
`A[style:#x;];` has the label `style:` followed by the entity `#x;`, while
`A[style:#x;]` has the label `style:#x`. The rule reads no other whitespace than
that between the `:` and the `#`, so the whitespace between other tokens may
change, but not the whitespace between a `:` and a later `#` (see
[Semicolons](#semicolons)). The rule reads a line without its directives and
without the comment lines that mermaid.js removes, so a `style`, a `:`, a `#`,
or a `;` inside a directive does not count:
`A[style:]-->B %%{init:{"x":"#;"}}%%` is printed
`A[style:] --> B %%{init:{"x":"#;"}}%%`, as a line with no `#` or `;` is. A `%%`
in the middle of a line is no comment line, and the rule reads its text (see
[Label content](./architecture.md#label-content)).

[fixture: semicolons/line-rule-chars-only-in-directive]

A line that is split is read by the line rule line by line, so a `style` of one
statement and a `:` of another no longer meet: `A["style;"];B:[ #z;];D` is
printed `A["style;"]`, `B:[#z;]`, and `D` on lines of their own.

[fixture: statements-one-per-line/split-line-rule-spacing]

A `;` that the [line rule](../../spec/docs/common.md#style-and-classdef-lines)
ignores inside a value also keeps the statements on its line together where
mermaid.js would read it once the statement of that value started a line of its
own. When `style A fill:#f00,stroke:red;B["x;` continues on the next line with
`y"]`, moving `B` to a line of its own would add the `;` after `x` to the label.
The same holds for a markdown string, the text of an edge, the title or name of
a subgraph, and the text of a description block. In `B-->C;A["style:#x;`,
continued by `y"]`, the label itself makes the rule ignore the `;`, so the line
is split.

[fixture: statements-one-per-line/ignored-semicolon-in-string-after-click]
[fixture: statements-one-per-line/ignored-semicolon-in-string] [fixture:
statements-one-per-line/ignored-semicolon-in-markdown-string] [fixture:
statements-one-per-line/ignored-semicolon-in-edge-text] [fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-title] [fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-name] [fixture:
statements-one-per-line/description-block-with-an-ignored-semicolon-in-its-text-kept]
[fixture:
statements-one-per-line/description-block-after-one-printed-with-a-colon-for-a-directive-split]
[fixture:
statements-one-per-line/description-block-after-another-with-an-ignored-semicolon-kept]
[fixture:
statements-one-per-line/description-block-with-an-ignored-semicolon-before-its-closing-brace-kept]
[fixture:
statements-one-per-line/description-block-after-a-directive-in-a-block-over-lines-kept]
[fixture:
statements-one-per-line/ignored-semicolon-in-string-with-own-trigger-split]

A line that keeps its statements together keeps the `;` at its end too. This
includes a line kept for a word that reads the line break, as in `A-->click;`,
or for a description block on a subgraph header line. The formatter compares
which `;` the line rule ignores before and after spacing the whole line. The
spacing changes the reading where mermaid.js would start ignoring a `;` that it
needs after a statement, or would start reading a `;` that completes an entity
(`#word;`) or becomes part of a value. Reading a `;` can also make the preceding
space part of a [subgraph name](#subgraph-header). A `;` that is newly read and
only separates statements changes nothing, and neither does a newly ignored `;`
that ends the line and that no statement needs.

The reading also changes where a `;` becomes a member of a subgraph. An empty
description block gives mermaid.js no token. In
`A-->click;style A fill:#f00,stroke:red;subgraph s;accDescr {};`, the first `;`
after `s` ends the header. A space after `fill:` would make mermaid.js read the
last `;` as an empty statement of the body. The style list keeps its spacing,
since some of the versions that count reject the diagram with that extra member
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: statements-one-per-line/ignored-semicolon-after-body-block]

So is a `;` after the empty description blocks that follow the `end` of a nested
subgraph: the subgraph around it reads it as a member. In
`A-->click;style A fill:#f00,stroke:red;end accDescr {};`, where that `end`
closes the inner of two subgraphs, the style list keeps its spacing for the same
reason. Where `;` is the first new member that the statements after that `end`
give the outer subgraph, as where a line of only `;` or
`A[style:#x];; accDescr {%%{b}%%d} B;` follows it, the list is spaced.

[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-before-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-before-later-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-block]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-block-swimlane]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-two-blocks]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-directive-block]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-before-split-line]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-before-split-line-swimlane]

The ignored `;` after `end`, as in `end;` or `accDescr {} end;`, is not printed
once `end` stands on a line of its own. In `subgraph s;;accDescr {};` the second
`;` is already a member. Neither `;` adds a member, so the style list is spaced
as usual.

[fixture: statements-one-per-line/ignored-semicolon-after-end] [fixture:
statements-one-per-line/ignored-semicolon-after-end-without-block] [fixture:
statements-one-per-line/ignored-semicolon-already-a-member]

A later `;` adds nothing either where the subgraph already has a `;` as a member
before it, as from a line of only `;`, or where a subgraph that closes before it
has one, since mermaid.js leaves out of a subgraph the members that an earlier
one has. The style list of `A-->click;style A fill:#f00,stroke:red;accDescr {};`
is then spaced. It is spaced too where `;` is the first new member that the
statements after the list give the subgraph, as where a line of only `;` follows
it: that member keeps its place with the space or without it. The statements of
a later `subgraph` of the same id count among those after the list, since
mermaid.js gives their members to the same subgraph. In a `flowchart` where a
subgraph has the id `;`, though, a list keeps its spacing where that `;` comes
from a later `subgraph` of the same id: some of the versions that count then
draw the diagram differently by which of the two gives the member (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A member that the subgraph already has, or that mermaid.js leaves out of it, as
its own id or a member of a subgraph that closes before it, is not a new one.
The one exception is a `__proto__` that one `subgraph` statement gives more than
once: mermaid.js keeps each of them, unless a statement that closed before it,
of this id or of another, has one. A subgraph name of one word after more than
one whitespace character is its id here, as 12.x reads it. Where another new
member comes first, as from a line of `B` between the two, the list keeps its
spacing, since the `;` that the space adds would come before `B`. In a subgraph
whose own id is `;`, a list keeps its spacing where no `subgraph` statement of
that id adds a `;` to it and no subgraph that closes before it has one, since
spacing it would add the first one, and some of the versions that count then
reject the diagram (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
So does a list in a later subgraph, since that id is no member of the earlier
one, and a list where the last member before the `;` is `hasOwnProperty`, which
no member may follow. A nested subgraph named `hasOwnProperty` gives no such
member where whitespace follows the name before a block, a `;`, or the end of
the line, or stands between two blocks or between a block and a `;`, as in
`subgraph "hasOwnProperty"accDescr {} accDescr {}`: it has a generated id, and
the list is spaced. Whitespace at the end of the line after the last block does
not count.

[fixture: statements-one-per-line/ignored-semicolon-after-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-before-closed-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-subgraph-named-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-has-own-property]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property-blank]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property-blocks]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property-block-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property-before-block]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property-before-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-has-own-property-after-block]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-closed-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-nested-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-own-id]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-new-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-comment]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-directive]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-empty-line]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-before-new-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-generated-id]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-repeated-proto]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name-claimed-id]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name-claimed]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name-elsewhere]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph-after-new-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph-after-member]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph-claimed]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-in-outer-subgraph-of-the-same-id]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-proto-of-closed-subgraph]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-proto-of-earlier-statement]
[fixture:
statements-one-per-line/ignored-semicolon-before-member-semicolon-after-proto-written-twice-in-a-later-subgraph]
[fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-declared-twice]
[fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-after-own-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-before-own-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-declared-twice-claimed]
[fixture:
statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-after-closed-member-semicolon]
[test: U+2028 after a `;` that follows the styles of a line in a subgraph, in a
flowchart] [test: U+2028 before a `;` that follows the styles of a line in a
subgraph, in a flowchart] [test: U+2029 after a `;` that follows the styles of a
line in a subgraph, in a flowchart] [test: U+2029 before a `;` that follows the
styles of a line in a subgraph, in a flowchart] [fixture:
statements-one-per-line/ignored-semicolon-before-later-semicolon-subgraph]
[fixture:
statements-one-per-line/ignored-semicolon-with-semicolon-subgraph-elsewhere]
[fixture:
statements-one-per-line/ignored-semicolon-before-later-semicolon-subgraph-swimlane]

The `;` that printing takes from the members or adds to them are judged
together, for the whole diagram: those that spacing any line, splitting it at a
description block, or moving an `end` to a line of its own would let the line
rule ignore or read. A line whose splitting would change the members that
mermaid.js lists in a subgraph is printed as written, unless the spacing of
another line keeps them: in a subgraph with
`A-->click;style A fill:#f00,stroke:red;accDescr {};` above
`A[style:#x];; accDescr {%%{b}%%d} B;`, both lines are formatted, since spacing
the first one makes mermaid.js read the `;` after its block, which keeps the
member that splitting the second one takes. The other line can have a block that
is split too: with `accDescr {%%{b}%%d2} C;` before the statements of that first
line, it is split after that block, the statements after it are spaced, and then
the second line is split. The header of a subgraph is such a line too where its
description block moves to a line of its own and the `;` after the block becomes
a member: where an earlier subgraph already holds `A`, `B`, `click`, and `%%x`,
below `subgraph S[T]accDescr {`, a line break, and `};B;%%x`, the line
`A["style:#x"]-->click;;accDescr %%{init: {}}%% {B} end;` of a later
`subgraph S` is split though that takes its second `;`. A description block that
moves off a statement can give such a member too: where a later `subgraph S[T]`
holds `A accDescr {`, a line break, and `};A-->click;`, the line
`A["style:#x"];;accDescr {%%{b}%%d} A;` below `d;A-->click;` in an earlier
`subgraph S[T]` is split. Where no other line keeps the members,
`A[style:#x];; accDescr {%%{b}%%d} B;` in a subgraph is kept, since splitting
after the block would make the rule ignore the second `;`, a member, and so is
`style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};`, where the
split would let the rule read the last `;`. So is such a line that also closes
its subgraph, as `A[style:#x];;accDescr {%%{b}%%d} B;end;`.

[fixture: statements-one-per-line/split-after-block-balanced-by-header]
[fixture: statements-one-per-line/split-after-block-balanced-by-quoted-header]
[fixture: statements-one-per-line/split-after-block-balanced-by-spacing]
[fixture: statements-one-per-line/split-after-block-balanced-by-split-line]
[fixture: statements-one-per-line/split-after-block-balanced-by-statement-block]
[fixture: statements-one-per-line/swimlane-split-after-block-kept] [fixture:
statements-one-per-line/member-semicolon-before-split-description] [fixture:
statements-one-per-line/read-semicolon-after-split-description] [fixture:
statements-one-per-line/member-semicolon-before-split-description-and-end]

The same holds for two description blocks on a line. In a subgraph,
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a} accDescr {d};` stays as
written, since splitting after the first block would make mermaid.js read the
last `;`, a member. So does
`A-->click;B["style:#x"];;accDescr %%{x}%%{a};accDescr {d};`, where ending the
line after `{a}` would lose the second `;` of `;;`.

[fixture: statements-one-per-line/two-descriptions-before-new-member] [fixture:
statements-one-per-line/two-adjacent-descriptions-before-new-member] [fixture:
statements-one-per-line/two-descriptions-with-directive-before-new-member]
[fixture:
statements-one-per-line/two-descriptions-after-double-semicolon-in-subgraph]

Neither a description block nor the `end` of a subgraph takes a separator, so a
`;` right after either is a member, also with a directive or an empty block
between them. A line stays as written where splitting it, or writing its block
as `accDescr:`, would make mermaid.js read such a `;`. So does
`A-->click;accDescr %%{x}%%{style:#x}end;` in a subgraph inside another, whose
`;` belongs to the outer one, and, in a subgraph,
`A-->click;accDescr %%{x}%%{style:#x}accDescr {}%%{init: {}}%%;` and
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;accDescr {a:};accDescr{# d};`,
where the `;` after `{a:}` would be read with `accDescr: # d`.

[fixture: statements-one-per-line/description-before-inner-end] [fixture:
statements-one-per-line/description-before-member-after-directive] [fixture:
statements-one-per-line/description-gap-before-member] [fixture:
statements-one-per-line/style-before-empty-description-member]

Elsewhere, where writing a block as `accDescr:`, or ending the line after it,
would change which `;` the line rule ignores, the block keeps its braces, unless
the only such `;` is one that is left out where the line is split, as described
below. Where the statements of the line stay on one line, as after a `click`,
and no `end` moves from it, the rest of the line is spaced as other lines are,
except where the spacing would change which `;` the rule ignores; a line that
would be split stays as written.
`A-->click;accDescr {%%{b}%%style:#x} subgraph #x%%{d}%%;` is printed with the
arrow spaced and the block as written.

[fixture: statements-one-per-line/arrows-spaced-beside-description-in-braces]

The blocks of such a line that have a directive before their `{` or their text
are decided together. In
`A-->click;accDescr {%%{b}%%style:#x} accDescr {%%{c}%%d};`, the line end after
the first description would let mermaid.js read the last `;`, which the second,
written as `accDescr:`, would then take into its text. Both blocks keep their
braces, and the arrow is spaced, also where a statement such as `C-->D;` stands
between them.

[fixture: statements-one-per-line/two-blocks-beside-arrow-kept-in-braces]
[fixture:
statements-one-per-line/swimlane-two-blocks-beside-arrow-kept-in-braces]
[fixture: statements-one-per-line/statement-between-blocks-kept-in-braces]

Where a line is split after a block that is written as `accDescr:`, a `;` that
the rule ignored as written and would read on the split line is left out if
spaces or tabs stand between the name of an entity and the `;`: without them, it
would end the entity. After `A-->click;`, `accDescr {%%{b}%%style:#x} #x ;` is
printed with `#x` on a line of its own. Where the `;` touches the name, as in
`#x;`, the block keeps its braces and the line stays on one line.

[fixture: statements-one-per-line/spaced-semicolon-after-entity-name-left-out]
[fixture:
statements-one-per-line/swimlane-spaced-semicolon-after-entity-name-left-out]
[fixture:
statements-one-per-line/touching-semicolon-after-entity-name-keeps-block]

Where what follows a block written over more than one line on its last line is
printed on lines of its own, it is formatted as it would be if written there. An
ignored `;` that would be read on those lines is treated as a `;` written there
where it reads the same. It is left out where reading it would end an entity, be
text of a title, a description, or another value, or add a member, also where it
touches the name of the entity or only spaces and tabs stand between them: in
`accDescr %%{b}%%`, a line break, and `{style:#x} subgraph #x;`, the block is
written as `accDescr %%{b}%%:`, and `subgraph #x` is printed without the `;`.
Where the printed line that holds the `;` keeps its statements together for a
word that reads the line break, and the `;` would be read so, the block stays in
braces on that line, as in `{style:#x} A-->click;#x;`. On such a line, a `;`
that spaces or tabs part from the name of an entity, as in `#x ;`, ends no
entity and stays. An `end` that moves to a line of its own takes what follows it
along, so in `{style:#x} A-->click;end;` inside two subgraphs, the `;` after
`end` is not on the line of `click` and is left out.

[fixture: statements-one-per-line/subgraph-after-block-over-lines] [fixture:
statements-one-per-line/swimlane-subgraph-after-block-over-lines] [fixture:
statements-one-per-line/statements-after-block-over-lines] [fixture:
statements-one-per-line/spaced-semicolon-after-block-over-lines] [fixture:
statements-one-per-line/title-after-block-over-lines] [fixture:
statements-one-per-line/second-block-after-block-over-lines] [fixture:
statements-one-per-line/end-after-second-block-after-block-over-lines] [fixture:
statements-one-per-line/empty-block-after-block-over-lines] [fixture:
statements-one-per-line/directive-before-semicolon-after-block-over-lines]
[fixture: statements-one-per-line/text-end-after-block-over-lines] [fixture:
statements-one-per-line/statement-after-block-over-three-lines] [fixture:
statements-one-per-line/joined-line-after-block-over-lines] [fixture:
statements-one-per-line/joined-statements-after-block-over-lines] [fixture:
statements-one-per-line/kept-line-after-block-over-lines] [fixture:
statements-one-per-line/style-line-after-block-over-lines] [fixture:
statements-one-per-line/multiline-block-after-block-over-lines] [fixture:
statements-one-per-line/semicolon-kept-after-block-after-block-over-lines]
[fixture: statements-one-per-line/member-semicolon-after-block-over-lines]
[fixture: statements-one-per-line/click-title-after-block-over-lines] [fixture:
statements-one-per-line/click-block-before-end-after-block-over-lines] [fixture:
statements-one-per-line/spaced-semicolon-after-click-after-block-over-lines]
[fixture:
statements-one-per-line/semicolon-after-nested-end-after-block-over-lines]
[fixture:
statements-one-per-line/swimlane-semicolon-after-nested-end-after-block-over-lines]
[fixture:
statements-one-per-line/semicolon-after-end-after-click-after-block-over-lines]

Where a subgraph title ends in one `;` that the line rule ignores, and only
spaces and tabs follow it on its line, the line is decided as it is without
them, since they are not printed. After a name of one word they decide the id of
the subgraph, so they are not left out there (see
[Subgraph header](#subgraph-header)).

[fixture: statements-one-per-line/title-spaces-after-ignored-semicolon]

A `;` can also become a member only once the text is printed. A `;` right after
empty description blocks that follow the header of a subgraph ends that header.
Where the printer breaks the line before one of those blocks and the `;` stays
after it, as with `subgraph "S"accDescr {`, a line break, and `};A-->click;`,
the printed text holds the `;` as a statement of the subgraph. The members that
the lines take or add are judged with it, so the `end` of another subgraph of
the id `S` can move although the line rule then ignores a `;` there that is a
member, since `S` still has the member `;`. A `;` that the block leaves behind
is not printed and adds no member: after `subgraph "S"accDescr {`, a line break,
and `};end`, the `;` is left out. Nor does one add a member where no line is
broken before the block, as with `subgraph "S"accDescr {};A-->click;` on one
line, or in a subgraph that is printed as written. In these cases the `end` of
the other subgraph stays on its line, since moving it would take the only `;` of
`S`.

[fixture:
statements-one-per-line/end-moved-before-later-header-semicolon-member]
[fixture: statements-one-per-line/end-kept-after-header-semicolon-left-behind]
[fixture:
statements-one-per-line/end-kept-after-header-semicolon-on-header-line]
[fixture: statements-one-per-line/end-kept-beside-block-kept-on-header-line]
[fixture: statements-one-per-line/end-kept-beside-line-kept-for-a-directive]
[fixture:
statements-one-per-line/end-kept-beside-inner-subgraph-printed-as-written]
[test: a subgraph whose line with a description block is printed as written]
[test: a `;` that becomes a member on a line kept for a style] [test: such a `;`
in a subgraph inside another] [test: a subgraph that follows a stretch printed
as written on its last line]

So the `end` of a subgraph stays on its line where moving it would take a
member, whatever keeps the `;` on the line: a description block with a text, a
subgraph with the id `;`, or a statement before the block.

[fixture:
statements-one-per-line/end-kept-after-semicolon-after-description-with-text]
[fixture: statements-one-per-line/end-kept-after-subgraph-with-semicolon-id]
[fixture: statements-one-per-line/end-kept-before-member]

In `subgraph s;A-->click;B[style];C:[ #x];accDescr {d};end;`, moving `end` to
its own line leaves the `;` after the block at the end of the line, so the space
before `#x` stays. With `;;end` in place of `;end;`, the line is spaced: the
rule ignores only the second `;`, and the first stays the member. Where `#x` is
written without the space, moving `end` would lose the member whatever the
spacing, so the `end` stays on its line and the rest of the line is spaced. So
does the `end` of a line without a description block, as in
`subgraph s;A-->click;B[style];C:[#x];;end;`.

[fixture: statements-one-per-line/end-after-member-semicolon-kept] [fixture:
statements-one-per-line/double-semicolon-before-end-spaced] [fixture:
statements-one-per-line/end-after-member-semicolon-without-space-stays]
[fixture:
statements-one-per-line/end-after-member-semicolon-without-description-stays]

In `subgraph s;A-->click;B[style];C:[ #x];end`, the line break before `end` ends
the statement in the place of the `;` that the rule then ignores, so the line is
spaced.

[fixture: statements-one-per-line/style-gap-dropped-before-moved-end]

An empty description block also stays on the line of what precedes it where a
`;` after it ends, as written, the header or the statement before the block, and
with the block on a line of its own that `;` would be a statement that changes
the members of the subgraph: the statements of those lines stay together. In a
subgraph, `A accDescr {` followed by `};B-->click;` is kept on these two lines,
since with `accDescr` on a line of its own mermaid.js would list `;` among the
members. That `;` is printed, and counts, also where the line it stands on stays
for the description block of a nested subgraph header.

[fixture:
statements-one-per-line/empty-description-before-new-member-semicolon-kept]
[fixture:
statements-one-per-line/empty-descriptions-before-new-member-semicolon-kept]
[fixture:
statements-one-per-line/empty-description-before-new-member-semicolon-directive-kept]
[fixture: statements-one-per-line/empty-descriptions-of-two-statements-kept]
[fixture:
statements-one-per-line/empty-description-before-later-member-semicolon-kept]
[fixture:
statements-one-per-line/empty-description-new-member-semicolon-swimlane]
[fixture:
statements-one-per-line/empty-description-before-nested-header-description-kept]
[test: U+2028 between an empty description block and a `;` that would be a new
member, in a flowchart]

Before a closed directive that no statement and no `end` follows on the line,
the `;` is not printed (see [Semicolons](#semicolons)), so it keeps no block on
the line: `A accDescr {};%%{init: {}}%%` in a subgraph is printed as `A` and
`accDescr {} %%{init: {}}%%` on lines of their own.

[fixture:
statements-one-per-line/empty-description-before-split-line-semicolon-directive-dropped]
[fixture:
statements-one-per-line/empty-description-after-member-before-split-line-semicolon-directive-dropped]

Apart from that, the block is not kept on the line where the members would not
change, as where an earlier statement of the subgraph or a subgraph closed
before it already gives `;`, and where the `;` is not printed, as in `};B` and
`};end`.

[fixture:
statements-one-per-line/empty-description-after-member-semicolon-moved]
[fixture:
statements-one-per-line/empty-description-after-closed-member-semicolon-moved]
[fixture:
statements-one-per-line/empty-description-before-unprinted-semicolon-moved]
[fixture:
statements-one-per-line/empty-description-before-semicolon-before-end-moved]

Where the `;` would follow the member `hasOwnProperty` in the subgraph, which no
member may follow, the block stays on the line, also where the subgraph already
lists `;`.

[fixture:
statements-one-per-line/empty-description-before-member-semicolon-after-has-own-property-kept]

In a `flowchart` where a subgraph has the id `;`, which `subgraph` statement of
an id gives a `;` member counts too, as for a list above. So in a subgraph with
`d` above `A[style:#x];; accDescr {%%{b}%%d} d;`, where a later `subgraph` of
the same id holds `;`, the line is kept: splitting it would leave the later
statement to give the member, and some of the versions that count then draw the
diagram differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
It is split where no subgraph has the id `;`, in a swimlane diagram, and where
the statement that gives the member is an earlier one.

[fixture:
statements-one-per-line/split-after-block-before-later-semicolon-subgraph-kept]
[fixture: statements-one-per-line/split-after-block-before-later-semicolon]
[fixture:
statements-one-per-line/swimlane-split-after-block-before-later-semicolon-subgraph]
[fixture:
statements-one-per-line/split-after-block-after-earlier-semicolon-subgraph]

Where the reading would change, the gaps between a `:` and a `#` that would
change it keep whether whitespace was written there. In
`A-->click;style A fill:red;B["a:b"]-->C#35;`, the `:` in the label reaches the
`#` across the arrow. A space on either side of that arrow would make mermaid.js
read `#35;` as an entity and reject the line, so it is printed
`A --> click;style A fill: red;B["a:b"]-->C#35;`, also in a swimlane. The rule
reads a line without its directives, so a directive beside the arrow makes no
difference. The same holds where the arrow leads to `C["#x;` continued by `y"]`,
whose label the spaces would change, for the gap after the comma in the call
`f(style:x,#y)` before `;C#35;`, and where the `style` or `classDef` stands on
the continuation of a label.

[fixture: statements-one-per-line/edge-before-entity] [fixture:
statements-one-per-line/swimlane-edge-before-entity] [fixture:
statements-one-per-line/directive-before-edge] [fixture:
statements-one-per-line/edge-before-value] [fixture:
statements-one-per-line/argument-gap] [fixture:
statements-one-per-line/continued-label]

A space stays for the same reason where removing it would make the `:` reach the
`#`: in `B:[ #z];D` and in `subgraph a: [#x];D` after
`A-->click;style A fill:red;`, the rule would then ignore the `;` before `D`. It
would ignore the `;` that `click` needs after it in `B:[ #z]-->click;`, and the
`;` that counts as a member of a subgraph in `B:[ #z];;`. Outside a subgraph, a
`;` after another `;` or after the `}` of a description block separates nothing,
so `B:[ #z];;D` is printed `B:[#z];;D`. After the `end` of a subgraph, the `;`
keeps the next word apart, so the space in `B:[ #z];end;D` stays. A line that
ends in `B:[ #z];` is printed `B:[#z];`, since the line break ends the
statement. A directive after that `;` makes no difference. The line break also
ends the statement after the vertex `direction` in `N:[ #z]-->direction;` unless
a [direction value](../../spec/docs/diagrams/flowchart.md#the-statement-context)
is the next text on the lines below. With `TB` there, losing the `;` would turn
the two lines into a direction statement. An empty line, a comment line, or a
`;` that the printer drops, on a line of its own or as in `;TB`, makes no
difference before the value. A `;` that is printed keeps the value apart: one in
a subgraph where a subgraph has the id `;` (see [Semicolons](#semicolons)), and
one that starts a line kept together, as in `;TB-->click;`.

[fixture: statements-one-per-line/label-gap-before-separator] [fixture:
statements-one-per-line/label-gap-before-second-separator] [fixture:
statements-one-per-line/label-gap-before-block-separator] [fixture:
statements-one-per-line/label-gap-before-separator-after-end] [fixture:
statements-one-per-line/heading-gap] [fixture:
statements-one-per-line/required-terminator] [fixture:
statements-one-per-line/empty-statement] [fixture:
statements-one-per-line/label-gap-before-end] [fixture:
statements-one-per-line/label-before-directive] [fixture:
statements-one-per-line/call-before-directive] [fixture:
statements-one-per-line/direction-at-end] [fixture:
statements-one-per-line/direction-before-value] [fixture:
statements-one-per-line/direction-before-value-after-empty-line] [fixture:
statements-one-per-line/direction-before-value-after-semicolon] [fixture:
statements-one-per-line/direction-before-semicolon-in-subgraph] [fixture:
statements-one-per-line/direction-before-semicolon-of-joined-line] [fixture:
statements-one-per-line/direction-before-semicolon-of-verbatim-line]

In `B:[%%{init: {}}%% %%#z];D` after `A-->click;style A fill:red;`, the label
starts with `%%`, which touches the directive when printed. The space goes
before the directive so that the `:` still cannot reach the `#` and the `;`
still separates `D`.

[fixture: statements-one-per-line/directive-before-percent-label]

The gaps are spaced as usual where the rule still ignores the same `;`, as with
`X["q:#"]` before `B["a:b"]-->C#35;`, where a blank elsewhere already keeps the
`:` from the `#`, as in `B["a: b" ]-->C[#z];D`, and where the newly read `;`
only ends the line, as in `B["a:b"]-->C[#z];`.

[fixture: statements-one-per-line/edge-after-another-match] [fixture:
statements-one-per-line/blank-in-label] [fixture:
statements-one-per-line/edge-before-separator]

The styles of the `style`, `classDef`, and `linkStyle` statements on the line
keep the whitespace in their lists where spacing them would change the reading
and keeping the other gaps does not prevent that; the hexadecimal digits of a
color still take lower case. For example, mermaid.js would read `#f00;` as an
entity and reject the line, so `A-->click;style A fill:#f00;` is printed
`A --> click;style A fill:#f00;`, and so is `A-->click;style A fill:#F00;`.

[fixture:
statements-one-per-line/style-before-ignored-semicolon-on-kept-line-kept]
[fixture:
statements-one-per-line/style-before-ignored-semicolon-on-swimlane-kept-line-kept]
[fixture: statements-one-per-line/style-color-before-ignored-semicolon] [test:
U+2028 after the ignored `;` of a flowchart style on a kept line] [test: U+2028
before a flowchart style on a kept line whose `;` is ignored]

The rule for `style` counts only a `:` after `style` that reaches a `#` without
whitespace before the `;`. The rule for `classDef` does the same after
`classDef`. In `B["q:#"]-->click;style A fill:#f00;`, the `:` in the label comes
too early, so `fill:#f00` stays as written.

[fixture: statements-one-per-line/colon-before-style]

In `fill:red:x,#f00;`, a space after the comma would separate even the second
`:` from the `#`. In `x\:y:#f00;`, the space would follow the second `:`, since
the first is escaped. Both stay as written. In `fill:red,x\:#f00;`, the escaped
`:` still reaches the `#` in the printed `fill: red, x\:#f00;`, so the `;` stays
ignored.

[fixture: statements-one-per-line/style-comma-before-hash] [fixture:
statements-one-per-line/style-escaped-colon-before-colon] [fixture:
statements-one-per-line/style-escaped-colon-before-hash]

That comparison does not keep the styles where the rule ignores the same `;`
after formatting them, as with a label `B["q:#"]` after `style`, or where the
newly read `;` only separates statements.
`A-->click;style A fill:#f00,stroke-width:2px;` is printed
`A --> click;style A fill: #f00, stroke-width: 2px;`, and
`A-->click;style A fill:#f00`, with no `;` at its end, is printed
`A --> click;style A fill: #f00`.

[fixture:
statements-one-per-line/style-on-kept-line-with-harmless-ignored-semicolon]
[fixture: statements-one-per-line/style-on-kept-line-without-ignored-semicolon]

In `linkStyle 0 stroke:red:x ,fill#f00,stroke-width:2px;C-->D` after
`A-->click;style A fill:red;`, removing the space before the comma would let the
`:` before `x` reach the `#`. The rule would then ignore the `;` before `C-->D`,
so the styles of the line stay as written.

[fixture: statements-one-per-line/link-style-comma-would-hide-semicolon]

The styles and the other gaps are judged together. Before `B["a:b"]-->C#35;`,
the styles of `A-->click;style A fill:#f00,stroke:red;` are spaced as usual,
because the label still lets the rule ignore the `;` while the arrow has no
spaces. With `B["a: b"]`, the only `:` that reaches a `#` is the one in
`fill:#f00`, so the styles stay as written and the arrow is spaced. Before
`B:[ #z];C#35;`, both are spaced, since `B:[#z]` lets the rule ignore the same
`;`.

[fixture: statements-one-per-line/style-and-edge] [fixture:
statements-one-per-line/style-with-blank-in-label] [fixture:
statements-one-per-line/style-and-label-gap]

An `accTitle:` or `accDescr:` reads to the end of its line. This includes a
[description block printed with a colon](./compatibility.md#a-description-block-on-one-line).
In `A-->click;style A fill:#f00,stroke:red;accDescr {d};`, spacing the styles
and printing the colon would add the last `;` to the description. The formatter
prints `A --> click;style A fill:#f00,stroke:red;accDescr: d;`, also in a
swimlane. The `:` in `fill:#f00` still reaches the `#`, so the description is
`d`. A space before the last `;` drops. With a directive before the text, the
line ends in `accDescr: %%{init: {}}%% d;`. A no-break space after `red` keeps
the whole line as written, including the braces.

[fixture:
statements-one-per-line/style-before-ignored-semicolon-on-kept-line-kept]
[fixture: statements-one-per-line/style-before-description-block] [fixture:
statements-one-per-line/swimlane-style-before-description-block] [fixture:
statements-one-per-line/description-block-space-before-ignored-semicolon]
[fixture: statements-one-per-line/style-before-description-block-with-directive]
[test: U+00A0 after a flowchart style before a description block]

In `A-->click;style A fill:red;B["a:b"]-->C[#z];accDescr {d};`, the `:` in the
label must reach the `#` across the arrow to keep the last `;` ignored. The
formatter leaves the second arrow without spaces and prints
`A --> click;style A fill: red;B["a:b"]-->C[#z];accDescr: d;`.

[fixture: statements-one-per-line/edge-before-description-block]

With `subgraph s;` before `accDescr {d};` in either example and `end` on a later
line, the same gaps keep the last `;` out of the description. The header line
ends in `accDescr: d;` even for a nested subgraph, a titled subgraph on the
diagram header line, or a subgraph after a `classDef` in a swimlane. With
`accDescr {hasOwnProperty};`, the line ends in `accDescr: hasOwnProperty;`. The
no-break space after a style still keeps the header line as written.

[fixture: statements-one-per-line/style-before-subgraph-description-kept]
[fixture: statements-one-per-line/edge-before-subgraph-description-kept]
[fixture: statements-one-per-line/subgraph-description-has-own-property]
[fixture: statements-one-per-line/subgraph-description-on-diagram-header]
[fixture: statements-one-per-line/nested-subgraph-description-kept] [fixture:
statements-one-per-line/swimlane-subgraph-description-kept] [test: U+00A0 after
a style before a subgraph header with a description block]

The body is indented and `X-->Y` is printed `X --> Y` even when `A-->click;`
shares the header line and the description follows `X-->Y` on a line with
`B-->click;style B fill:#f00,stroke:red;`. That line starts with `B --> click;`
and ends in `accDescr: d;` or, with a directive, `accDescr: %%{init: {}}%% d;`.
With the description on the header line and `Z;end` after `X-->Y`, `Z` and `end`
go on separate lines.

[fixture: statements-one-per-line/joined-header-and-body-description] [fixture:
statements-one-per-line/joined-header-and-body-description-with-directive]
[fixture: statements-one-per-line/description-on-header-and-joined-end]

Inside a subgraph, both the space in `B:[ #z]` and the spacing of the style
lists can matter. With `classDef k fill:#f00,stroke:red;style A fill:red;`
before `B:[ #z];;accDescr {d};` on a line starting with `A-->click;`, printing
`B:[#z]` would let both the `style` and the `classDef` rules match. They would
ignore the last `;` and the `;` that counts as a member. With `B:[ #z]` kept,
spacing the styles would leave neither rule matching. The formatter keeps both
style lists and prints `B:[ #z];;accDescr: d;`, so the member stays and the
description is `d`. The same holds with
`style A fill:#f00,stroke:red;classDef k fill:red;` instead. In
`B:[ #z];accDescr {a};;accDescr {d};`, both `;` after the first description give
the same member, and the rules ignore only the second of them and the final `;`,
so the line is spaced and ends in `B:[#z];accDescr { a };;accDescr: d;`.

[fixture: statements-one-per-line/classdef-before-style-and-description]
[fixture: statements-one-per-line/style-before-classdef-and-description]
[fixture: statements-one-per-line/member-between-descriptions]

When `A-->click;` keeps `subgraph s;accDescr {d};end` on the line of the
preceding statements, `end` moves to its own line. The header line then ends in
`subgraph s;accDescr: d;`, whether the styles or the arrow keep the last `;`
ignored. The same split applies in the body of the subgraph. In
`A-->click;style A fill:#f00,stroke:red;accDescr {d};end`, the formatter keeps
`fill:#f00,stroke:red` together, so the line ends in `accDescr: d;` and the
description is `d`. A directive before the opening brace stays before the colon,
as in `subgraph s;accDescr %%{init: {}}%%: d;`. In
`style A fill:#f00,stroke:red;subgraph s;accDescr {d};end` the statements split
onto separate lines, so `subgraph s` stands alone and `accDescr: d` follows on
the next line.

[fixture: statements-one-per-line/style-before-subgraph-description-block]
[fixture: statements-one-per-line/edge-before-subgraph-description-block]
[fixture: statements-one-per-line/description-before-subgraph-end] [fixture:
statements-one-per-line/subgraph-description-with-directive] [fixture:
statements-one-per-line/subgraph-description-block-split]

The styles are spaced as usual where `a:#x` in the description still makes the
rule ignore the `;`, and where a newly read `;` after an empty block adds
nothing to the description. If mermaid.js still reads the `;` after the block on
the printed line, the block keeps its braces, as in
`style A fill: red;accDescr { d };`.

[fixture: statements-one-per-line/style-before-block-with-colon-and-hash]
[fixture: statements-one-per-line/style-before-empty-description-block]
[fixture: statements-one-per-line/description-block-before-read-semicolon]

At the top level, printing `B:[#z]` in
`A-->click;style A fill:red;B:[ #z];accDescr {d};` makes the line rule ignore
the last `;`. The formatter prints `accDescr: d;` in the same pass, even with a
space before the `;` or a directive before or after it. An empty block takes no
colon, and the space drops before it too, as in `B:[ #z];accDescr {};`. Removing
the space before `)` in `call f(style:x );B[#z]` or before the comma in
`stroke:red:x ,fill#f00` in a swimlane diagram has the same effect.

[fixture: statements-one-per-line/label-gap-before-description-with-directive]
[fixture: statements-one-per-line/label-gap-before-empty-description] [fixture:
statements-one-per-line/label-before-description-block] [fixture:
statements-one-per-line/space-before-description-semicolon] [fixture:
statements-one-per-line/directive-after-description-semicolon] [fixture:
statements-one-per-line/call-before-description-block] [fixture:
statements-one-per-line/swimlane-link-style-before-description-block]

When a directive touches the end of the text inside the block, the colon form
puts one space between them, as in `accDescr: d %%{init: {}}%%;`.

[fixture: statements-one-per-line/directive-touching-description-text]

When both `classDef` and `style` precede `B:[ #z]`, printing `B:[#z]` can make
the two rules ignore both the final `;` and the one before `accDescr`. In
`style B stroke: red;accDescr {d};` the description would then become part of
the style. Keep the space before `#z` and the braces. This choice is made
separately for each line. On the next line,
`C-->click;style C fill: red;D:[ #y];accDescr {last};` prints as
`C --> click;style C fill: red;D:[#y];accDescr: last;`.

[fixture: statements-one-per-line/class-and-style-before-description] [fixture:
statements-one-per-line/two-lines-with-description-blocks]

In a subgraph, the last `;` is a member. Keep the space before `#z` and print
`accDescr { d };` both in the body and with `subgraph s;` just before the
description. In both places `end` stands on the next line, even when written
right after the `;`. A swimlane subgraph also keeps the member.

[fixture: statements-one-per-line/label-before-description-block-in-subgraph]
[fixture: statements-one-per-line/label-before-subgraph-description] [fixture:
statements-one-per-line/label-and-description-before-end] [fixture:
statements-one-per-line/label-before-subgraph-on-one-line] [fixture:
statements-one-per-line/swimlane-label-in-subgraph]

In `A-->click;style A fill:red;B:[ #z];accDescr {};`, where the block is empty,
and in `A-->click;style A fill:red;B:[ #z];accDescr {d};;`, where a second `;`
follows it, the block keeps its braces and `B:[#z]` is printed.

[fixture: statements-one-per-line/label-before-empty-description-block]
[fixture: statements-one-per-line/two-semicolons-after-description-block]

In `A-->click;style A fill:red;accDescr{# d};`, the `:` of `fill:red` reaches
the `#` through the opening brace. The space in `accDescr: # d` would break that
match. The line stays as written, also with a directive before the brace or
before the text. With `fill:#f00,stroke:red`, the formatter keeps the styles
together so that the `:` in `fill:#f00` still reaches the `#`. It can then print
`A --> click;style A fill:#f00,stroke:red;accDescr: # d;`. In
`A-->click;style A fill:red;B:[ #z];C["q:"];accDescr{# d};`, printing `B:[#z]`
makes another `:` reach a `#`, so the line ends in `accDescr: # d;` and the
description stays `# d`.

[fixture: statements-one-per-line/block-opening-gap] [fixture:
statements-one-per-line/block-opening-gap-before-brace-directive] [fixture:
statements-one-per-line/block-opening-gap-before-text-directive] [fixture:
statements-one-per-line/block-opening-gap-with-style] [fixture:
statements-one-per-line/block-opening-gap-with-label]

The space in `accDescr: # d` can also end the match that makes the line rule
ignore the `;` after an earlier block of the line. The earlier block is then
printed as that block is printed where the `;` is read: in
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;accDescr {a:};accDescr{# d};`,
the space lets the rule read the `;` after `{a:}`, and the first block is padded
to `accDescr { a: }`, also with a directive between that block and its `;`.
Where spacing elsewhere on the line also changes what the rule reads, the two
are judged together:
`A-->click;classDef k fill:red;style A fill:red;B:[ #z];accDescr {a:};accDescr{# d};`
is printed with `B:[#z]`, `accDescr { a: }`, and `accDescr: # d`.

[fixture: accessibility-lines/block-padded-before-a-converted-block] [fixture:
accessibility-lines/swimlane-block-padded-before-a-converted-block] [fixture:
accessibility-lines/block-padded-past-a-directive-before-a-converted-block]
[fixture: accessibility-lines/block-padded-where-spacing-changes-the-semicolons]

With `C["q:"];accDescr%%{wrap}%%{# d};` after `B:[ #z]` on that line, the
directive puts the colon on the line before the label is spaced. The `;` would
already be part of the description at that point, so keep the line as written.
With a directive after the text, the label and the block are spaced together and
the line ends in `accDescr: # d %%{wrap}%%;`.

[fixture: statements-one-per-line/label-before-block-with-brace-directive]
[fixture: statements-one-per-line/label-before-block-with-trailing-directive]

Where `fill:#f00,stroke:red` makes the rule ignore the `;` before spacing and
`B:[#z]` makes it ignore the same `;` afterwards, print the colon even with a
directive before the text.

[fixture: statements-one-per-line/style-and-label-before-block-with-directive]

In `A-->click;style A fill:red;accDescr{# note}`, the `:` still reaches the `#`,
but there is no `;` after that `#`. The line rule leaves the `;` after `red` in
place, so the formatter prints `A --> click;style A fill: red;accDescr: # note`.

[fixture: statements-one-per-line/block-opening-gap-without-final-semicolon]

In `style A fill:red;accDescr{# d};` the statements split onto separate lines,
so the `;` drops and the description is printed `accDescr: # d`. In
`style A fill:red;accDescr{%%{init: {}}%%# d};`, printing the directive with the
colon would leave the `;` in the description on the same line as the style. The
whole line stays as written.

[fixture: statements-one-per-line/block-opening-gap-split] [fixture:
statements-one-per-line/block-opening-gap-directive-after-style]

When two description blocks share a line, the colon form of the first ends its
line. The [line rule](../../spec/docs/common.md#style-and-classdef-lines) then
applies to each line separately. In
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a};accDescr {d};`, the first
line ends in `accDescr: %%{init: {}}%% # a`. The second block is now on a line
without `style`, so the two `;` around it are separate statements. At the top
level they drop, leaving `accDescr: d`. In a subgraph of a diagram where a
subgraph has the id `;`, each `;` goes on a line of its own, with `accDescr: d`
between them, whether the blocks were in the body or on the header line after
`subgraph s["x:"];`. In any other subgraph they drop as at the top level.

[fixture: statements-one-per-line/two-descriptions-after-label] [fixture:
statements-one-per-line/two-descriptions-in-body] [fixture:
statements-one-per-line/two-descriptions-on-header] [fixture:
statements-one-per-line/two-descriptions-in-a-subgraph-with-dropped-semicolons]

The second block takes the colon too where the line rule still ignores its `;`
on its own line. `A-->click;B["style:"];accDescr{%%{init: {}}%%# a}` followed by
`accDescr {style:#x};end` in a subgraph is printed with `accDescr: style:#x` on
the line after the first description, and `end` on a line of its own.

[fixture: statements-one-per-line/two-descriptions-with-own-trigger]

In a subgraph of a flowchart or swimlane, the whole line
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a}accDescr {d};end` stays as
written. Splitting after `a` would put the second block on a line without
`style`. The line rule would then read the `;` before `end`, adding a member to
the subgraph.

[fixture: statements-one-per-line/adjacent-descriptions-before-end] [fixture:
statements-one-per-line/swimlane-adjacent-descriptions-before-end]

The formatter also keeps the whole line with a space, a directive, `;` or `;;`
between the blocks. In each case the split would make mermaid.js read the `;`
before `end`, even where the subgraph already has a `;` member.

[fixture: statements-one-per-line/spaced-descriptions-before-end] [fixture:
statements-one-per-line/directive-between-descriptions-before-end] [fixture:
statements-one-per-line/two-descriptions-after-label-before-end] [fixture:
statements-one-per-line/two-semicolons-between-descriptions-before-end]

A block also keeps its braces where the split would let an `accTitle:` or
`accDescr:` line, with or without a directive before its `:`, take a `;` that
the rule had ignored. After `A-->click;`,
`accDescr %%{x}%%{style:#x}accTitle: label;` is printed
`accDescr %%{x}%% { style:#x }accTitle: label;` on the line of `A --> click`.

[fixture: statements-one-per-line/description-before-accessibility-title]
[fixture:
statements-one-per-line/description-before-accessibility-title-after-directive]
[fixture: statements-one-per-line/description-before-accessibility-description]
[fixture:
statements-one-per-line/description-before-accessibility-description-after-directive]

In `A-->click;B["style:#x"];accDescr %%{x}%%{a};accDescr {d};`, the label itself
makes the line rule match. Ending the line after `a` would make it ignore the
`;` that separates the vertex from the first description. The formatter keeps
the first block on the line with its braces and prints
`A --> click;B["style:#x"];accDescr %%{x}%% { a };accDescr: d;`. The last `;` is
still ignored. The same holds after `click A "/u" "style:#x";`, where the match
is in the tooltip.

[fixture: statements-one-per-line/two-descriptions-after-label-with-hash]
[fixture: statements-one-per-line/two-descriptions-after-tooltip-with-hash]

With `;;` after `B["style:#x"]`, ending the line after `a` leaves the first `;`
as the separator. At the top level the formatter prints
`A-->click;B["style:#x"];;accDescr %%{x}%%: a` and `accDescr: d` on separate
lines.

[fixture: statements-one-per-line/two-descriptions-after-double-semicolon]

After `A-->click;style A fill:#f00,stroke:red;`, the formatter prints
`accDescr {a};accDescr {d};` as `accDescr { a };accDescr: d;`. With a directive
after `a`, it prints `accDescr {a%%{init: {}}%%};accDescr: d;`. The first block
keeps its braces because the second statement stays on its line. The styles stay
together so the last `;` stays out of the description.

[fixture: statements-one-per-line/two-descriptions-without-directives] [fixture:
statements-one-per-line/two-descriptions-after-text]

With `accDescr %%{x}%%{a};accDescr {d};` after the same style, the directive
before the opening brace would put the first description in the colon form and
end the line after `a`. The last `;` on that line would then be the one after
`stroke:red`. Ignoring it would make the description part of the style, so the
first block keeps its braces, and the formatter prints
`accDescr %%{x}%% { a };accDescr: d;` on that line. With `accDescr %%{x}%%{d};`
second, the split would also give the second description the text `d;`, so both
blocks keep their braces. Splitting after `a` would also lose the `;` after
`stroke:red` in a subgraph with `accDescr {%%{init: {}}%%a};accDescr {d};end`
after the style. That line stays as written with `end` on it.

[fixture: statements-one-per-line/two-descriptions-before-brace] [fixture:
statements-one-per-line/two-descriptions-with-directives] [fixture:
statements-one-per-line/two-descriptions-before-end]

The first block also keeps its braces where a statement follows it, as `B;` does
in `accDescr %%{x}%%{a};B;` after the same style. The formatter prints
`accDescr %%{x}%% { a };B;` on that line and keeps the styles as written.

[fixture: statements-one-per-line/description-before-statement-after-style]

The `end` of a subgraph stays on a kept line where ending the line before it
would make the line rule ignore a `;` that two statements need between them or
that is part of a value. In
`B["style:#x"]-->click;style A fill:#f00,stroke:red;accDescr {} end;`,
mermaid.js rejects the text without the `;` before `accDescr`. The `;` in
`accDescr {x;y}end;` is part of a value.

[fixture: statements-one-per-line/end-kept-before-separator-after-style]
[fixture: statements-one-per-line/end-kept-before-separator-after-label]
[fixture: statements-one-per-line/end-kept-before-semicolon-in-value] [fixture:
statements-one-per-line/swimlane-end-kept-before-semicolon-in-value]

Where the only `;` that the split makes the rule ignore ends the line and no
statement needs it, as in `B["style:#x"];C;end;`, the `end` moves.

[fixture: statements-one-per-line/end-moves-after-ignored-semicolon-at-line-end]
[fixture: statements-one-per-line/end-moves-on-line-kept-for-click] [fixture:
statements-one-per-line/end-moves-after-vertex-shape]

It moves too where the spacing that the line gets ends the match of the line
rule, so that no `;` is ignored. In
`A-->click;style A fill:#f00,stroke:red;accDescr {x};end;` the spaces go into
the style values, and in `A-->click;B["style:"]-->C[#z];accDescr {} end;` around
the arrow.

[fixture: statements-one-per-line/end-moves-where-spacing-ends-style-match]
[fixture:
statements-one-per-line/end-moves-where-spacing-ends-style-match-after-click]
[fixture: statements-one-per-line/end-moves-where-spacing-ends-arrow-match]

An `end` that only directives stand before on its line does not join the line
before it, also where a statement stays on its line after it. Where
`%%{x}%% end;C[style:#x;];D[y;]` follows the line of `B`, the directive goes to
a line of its own, and `end;C[style:#x;];D[y;]` starts the next one.

[fixture: statements-one-per-line/end-after-directive-before-kept-statement]
[fixture:
statements-one-per-line/end-after-directive-with-line-break-before-kept-statement]
[fixture:
statements-one-per-line/end-after-empty-line-and-directive-before-kept-statement]
[fixture:
statements-one-per-line/nested-ends-after-directive-before-kept-statement]
[fixture:
statements-one-per-line/swimlane-end-after-directive-before-kept-statement]
[test: U+2028 between a directive and an `end` that starts a kept line, in a
flowchart]

An empty description block reads nothing, so it needs no `;` before it in most
places, and `end` moves in `A-->click;B["style:#x"];accDescr {} end;` and, with
whitespace after the `;`, in `B["style:#x"]-->click;C-->D; accDescr {} end;`.
The `;` is still needed after a `click`, `call`, or `href` that reads the line
break. After a style, class definition, or link style statement, it is needed
where no whitespace stands between the value and the block, since the value
would run into the block. After a value, it is not needed where whitespace
stands there, as after the `;` in `style A fill:red; accDescr {}` or before the
directive in `style B fill:red %%{init: {}}%%;accDescr {}`. Where whitespace
stands between the statement and the block, also beside a directive, it is
needed after a `class` or `click` statement, after a link style without a style,
as `linkStyle 0 interpolate basis`, and after a subgraph header, which read on
past the whitespace: in
`B["style:#x"]-->click;click B href "u"; accDescr {} end;`, mermaid.js rejects
the text without the `;` after `"u"`. Where the `;` touches the block, it is
needed if the text before it and `accDescr` would be read as one id or name
without it, as after `C-->D`, `end`, `class R review-`, or `C-->D.`, and `end`
moves where a unit still starts at `accDescr`, as after `C-->1`, `C-->D:`,
`C-->default*`, or `click B href "u"`. `end` moves after `a-click; accDescr {}`,
where the block takes a line of its own, and after `accDescr; accDescr {}`, also
with no `;` of a value before it, since a second formatting keeps the `;` before
an empty block. Once `end` moves, a `;` that ends its line before such a block
is ignored, and formatting prints it at once as any ignored `;`:
`C-->D ; accDescr {} end;` and `C-->D;%%{init: {}}%% accDescr {} end;` after
`B["style:#x"]-->click;` are split too.

[fixture:
statements-one-per-line/end-moves-before-empty-description-after-spaced-semicolon]
[fixture:
statements-one-per-line/end-moves-before-empty-description-after-semicolon-and-spaced-directive]
[fixture:
statements-one-per-line/end-moves-before-empty-description-after-directive-and-spaced-semicolon]
[fixture:
statements-one-per-line/end-moves-before-empty-description-after-spaced-directives]
[fixture:
statements-one-per-line/end-moves-before-empty-description-after-semicolon-and-touching-directive]
[fixture:
statements-one-per-line/end-moves-before-empty-description-after-touching-directive]
[fixture:
statements-one-per-line/end-moves-before-empty-description-after-style-and-directive]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-style]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-class-definition]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-link-style]
[fixture:
statements-one-per-line/end-kept-before-spaced-empty-description-after-interpolate]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-style-and-directive]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-id-and-directive]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-subgraph-id]
[fixture: statements-one-per-line/end-moves-before-empty-description] [fixture:
statements-one-per-line/end-kept-before-empty-description-after-word] [fixture:
statements-one-per-line/end-kept-before-separator-after-style] [fixture:
statements-one-per-line/end-kept-before-empty-description-after-class-definition]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-link-style]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-click]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-click-call]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-directive-and-space]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-class]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-subgraph-title]
[fixture:
statements-one-per-line/end-moves-before-empty-description-touching-click]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-word]
[fixture:
statements-one-per-line/end-moves-before-empty-description-touching-number]
[fixture:
statements-one-per-line/end-moves-before-empty-description-touching-colon]
[fixture:
statements-one-per-line/end-moves-before-empty-description-touching-keyword-and-mark]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-hyphen]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-dot]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-dot-and-directive]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-id-holding-mark]
[fixture:
statements-one-per-line/end-moves-before-spaced-empty-description-after-accessibility-word]
[fixture:
statements-one-per-line/end-kept-before-spaced-empty-description-after-digits-and-word]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-id]
[fixture:
statements-one-per-line/end-kept-before-empty-description-after-inner-end]

A `click`, `call`, or `href` reads the line break in place of its `;`, so `end`
stays in `B["style:#x"]-->click;end;`. The word is read so also where it follows
a unit of its own: digits, as in `1click` and `23call`; a `*`, as in `*click`;
or a keyword and a `*`, as in `v*click`, `default*click`, and the subgraph name
`graph*click`. mermaid.js reads no such word in `a-click`, `a*click`, or
`fill:x-click`, so `end` moves after them: `B["style:#x"]-->a-click;end;` is
printed with `a-click` and `end` on lines of their own, without the `;`.
`accTitle` and `accDescr` read a line break only before a `:` or `{`, so `end`
moves after them. With an earlier `;` of the line that stays, one in a value or
one after a word that reads the line break, as in
`x["style:#x;"]-->accDescr; end;`, the line stays joined. Without one, as in
`B["style:#x"]-->accDescr;end;`, the statements go to lines of their own. A
directive after that `;` on the line keeps it, so only `end` moves, as in
`x["style:#y"]-->accDescr; %%{a}%% end;`. After a number, as in
`B["style:#x"]-->1accDescr;end;`, mermaid.js reads no word there, and `end`
moves as well.

[fixture: statements-one-per-line/end-kept-after-word] [fixture:
statements-one-per-line/end-kept-after-number-and-word] [fixture:
statements-one-per-line/end-moves-after-id-ending-with-word] [fixture:
statements-one-per-line/swimlane-end-moves-after-id-ending-with-word] [fixture:
statements-one-per-line/end-moves-after-style-text-ending-with-id] [fixture:
statements-one-per-line/end-kept-after-mark-word] [fixture:
statements-one-per-line/end-moves-after-id-holding-mark] [fixture:
statements-one-per-line/end-moves-after-id-ending-with-word-behind-word]
[fixture:
statements-one-per-line/end-moves-after-id-ending-with-word-without-staying-semicolon]
[fixture:
statements-one-per-line/end-moves-after-accessibility-word-without-staying-semicolon]
[fixture: statements-one-per-line/end-moved-past-semicolon-before-directive]
[fixture:
statements-one-per-line/swimlane-end-moved-past-semicolon-before-directive]
[fixture:
statements-one-per-line/end-moved-past-accessibility-title-semicolon-before-directive]
[fixture:
statements-one-per-line/end-moves-after-digits-and-accessibility-word-without-staying-semicolon]
[fixture:
statements-one-per-line/end-kept-after-digits-and-word-without-value-semicolon]
[fixture: statements-one-per-line/end-kept-after-digits-and-call] [fixture:
statements-one-per-line/end-kept-after-digits-and-href] [fixture:
statements-one-per-line/end-kept-after-v-and-word] [fixture:
statements-one-per-line/end-kept-after-default-and-word] [fixture:
statements-one-per-line/end-kept-after-style-keyword-in-name] [fixture:
statements-one-per-line/end-kept-after-header-word-in-name] [fixture:
statements-one-per-line/end-kept-after-container-word-in-name] [fixture:
statements-one-per-line/end-moves-after-accessibility-word] [fixture:
statements-one-per-line/end-moves-after-accessibility-word-behind-word]
[fixture: statements-one-per-line/end-moves-after-digits-and-accessibility-word]
[fixture:
statements-one-per-line/end-moves-after-keyword-and-accessibility-word]

Input
([statements-one-per-line/separated-by-semicolons-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/separated-by-semicolons-input.mmd)):

```mmd
flowchart LR
  A --> B; B --> C; C --> D
  subgraph S; E; F; end
```

Output
([statements-one-per-line/separated-by-semicolons-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/separated-by-semicolons-output.mmd)):

```mmd
flowchart LR
  A --> B
  B --> C
  C --> D
  subgraph S
    E
    F
  end
```

Input
([statements-one-per-line/line-with-semicolon-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/line-with-semicolon-kept-input.mmd)):

```mmd
flowchart LR
A[style:#x;];
B["style:#x;"];
accTitle: style:#x;y;
C[style:#x;] --> D;
E[style:#x;];F[y;]
G[x;]; style H fill:#f00;
I[style:#x;]-->J;   -->L
```

Output
([statements-one-per-line/line-with-semicolon-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/line-with-semicolon-kept-output.mmd)):

```mmd
flowchart LR
  A[style:#x;];
  B["style:#x;"];
  accTitle: style:#x;y;
  C[style:#x;] --> D;
  E[style:#x;];F[y;]
  G[x;]
  style H fill: #f00
  I[style:#x;] --> J; --> L
```

A line also keeps its statements together and its `;` in place when a statement
on it ends with one of the ids `accTitle`, `accDescr`, `click`, `call`, or
`href`, and a `;` separates it from the next statement, also where the id is the
end of a link, as in `A-->call;`. So does a statement that ends with the id
`direction`, or with an id that ends with `direction`, where a direction value
(`TB`, `BT`, `RL`, `LR`, or `TD`) is the next text after the `;`: with a line
break there, mermaid.js would read the two lines as a direction line. Where no
value follows, the statements go to lines of their own, as `A-->direction;B` is
printed `A --> direction` and `B`. A word after a number, or after a `v` and a
`*`, counts too: in `A-->1click`, `A--x1click`, and `A-->v*click` the digits,
the `v`, and the `*` are units of their own, so `click` before a line break is
the keyword. `accTitle` and `accDescr` after a number count only where the next
statement starts with `:`, since they read a line break only before a `:` or a
`{`, and no statement starts with `{`: `A-->1accDescr;:` stays on one line, and
`A-->1accDescr;B` is split. Inside an `accTitle:` or `accDescr:` value they do
not count, since mermaid.js reads the value to the end of its line. In a
subgraph of a diagram where a subgraph has the id `;` (see
[Semicolons](#semicolons)), the second `;` of `A-->1accDescr;;:` is an empty
statement, which stays printed, so the next statement does not start with `:`
and the line is split. So is `A-->1accDescr;%%{x}%%;:` outside a subgraph: the
directive between the two `;` stays on the line of the word, and so does the `;`
before it. A directive on a later line does not, so the first `;` that
mermaid.js reads after the word stays, whatever stands before the directive on
its line. In `A-->a&1click`, `A-->a-click`, `A-->_click`, and `A-->xv*click` the
word is part of one id, and the line is split. Where the second `;` is dropped,
as outside a subgraph, `A-->1accDescr;;:` stays on one line.

[fixture: statements-one-per-line/semicolon-after-word-between-others-kept]
[fixture: statements-one-per-line/direction-before-other-text] [fixture:
statements-one-per-line/semicolon-after-link-to-word-kept] [fixture:
statements-one-per-line/semicolon-after-word-not-at-end-split] [fixture:
statements-one-per-line/semicolon-after-word-before-a-moved-end-kept] [fixture:
statements-one-per-line/semicolon-after-word-after-a-number-kept] [fixture:
statements-one-per-line/semicolon-after-word-after-an-arrow-head-and-number-kept]
[fixture: statements-one-per-line/semicolon-after-word-after-a-v-kept] [fixture:
statements-one-per-line/semicolon-after-accessibility-word-after-a-number-kept]
[fixture:
statements-one-per-line/semicolon-after-accessibility-word-after-a-number-split]
[fixture:
statements-one-per-line/semicolon-after-accessibility-title-after-a-number-kept]
[fixture:
statements-one-per-line/semicolon-after-accessibility-title-after-a-number-split]
[fixture: statements-one-per-line/semicolon-before-directive-and-colon-kept]
[fixture:
statements-one-per-line/semicolon-before-empty-statement-and-colon-split]
[fixture:
statements-one-per-line/semicolon-before-directive-between-semicolons-and-colon-split]
[fixture: statements-one-per-line/semicolon-after-id-ending-in-a-word-split]
[fixture:
statements-one-per-line/semicolon-before-directive-on-the-next-line-kept]
[fixture:
statements-one-per-line/semicolon-after-id-ending-in-a-word-after-a-v-split]
[fixture:
statements-one-per-line/semicolon-after-acc-descr-after-a-number-split]
[fixture:
statements-one-per-line/semicolon-after-acc-descr-before-a-colon-on-a-later-line-kept]
[fixture:
statements-one-per-line/semicolon-after-acc-title-before-a-directive-and-a-colon-kept]
[fixture:
statements-one-per-line/semicolon-after-acc-descr-after-a-number-before-a-member-colon-split]
[fixture:
statements-one-per-line/semicolon-after-acc-descr-before-a-dropped-semicolon-and-a-colon-kept]
[fixture: semicolons/end-kept-after-a-word-after-a-number] [fixture:
semicolons/end-kept-after-a-word-after-a-number-against-an-arrow] [fixture:
statements-one-per-line/ignored-semicolon-before-directive-on-a-later-line-split]
[fixture:
statements-one-per-line/semicolon-before-directive-on-a-later-line-between-semicolons-kept]
[fixture:
statements-one-per-line/semicolon-before-directive-on-a-later-line-and-a-semicolon-line-kept]
[fixture:
statements-one-per-line/semicolon-before-semicolon-lines-and-a-directive-kept]
[fixture:
statements-one-per-line/accessibility-title-semicolon-before-directive-on-a-later-line-kept]
[fixture:
statements-one-per-line/semicolon-before-comment-line-and-directive-on-a-later-line-kept]
[fixture:
statements-one-per-line/semicolon-before-empty-line-and-directive-on-a-later-line-kept]
[fixture:
statements-one-per-line/semicolon-before-two-directives-on-a-later-line-kept]
[fixture:
statements-one-per-line/semicolon-before-two-line-directive-on-a-later-line-kept]
[fixture:
statements-one-per-line/two-line-directive-between-semicolons-on-the-word-line-split]
[fixture:
statements-one-per-line/semicolon-on-a-line-after-the-word-before-directive-kept]
[fixture:
statements-one-per-line/semicolon-after-accessibility-title-value-ending-in-a-word-split]
[fixture:
statements-one-per-line/semicolon-after-accessibility-description-value-before-directive-split]
[test: flowchart: keeps the ; after 1accDescr with U+2028 after it] [test:
flowchart: keeps the ; after 1accDescr with U+2029 after it] [fixture:
statements-one-per-line/semicolon-after-word-before-a-dropped-semicolon-in-a-subgraph]

mermaid.js reads the whitespace after these words, line breaks included, with
the word: `accTitle ; :` is the vertices `accTitle` and `:`, while `accTitle`
and `:` on two lines is an accessibility title.

Input
([statements-one-per-line/semicolon-after-word-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-word-kept-input.mmd)):

```mmd
flowchart LR
accTitle ; :
direction ; TB
A-->direction; TB
call;B
href;C
accDescr ; :
D;click;E
F-->G;G-->H
directiondirection ; TB
A-->Bdirection; LR
```

Output
([statements-one-per-line/semicolon-after-word-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-word-kept-output.mmd)):

```mmd
flowchart LR
  accTitle ; :
  direction ; TB
  A --> direction; TB
  call;B
  href;C
  accDescr ; :
  D;click;E
  F --> G
  G --> H
  directiondirection ; TB
  A --> Bdirection; LR
```

A style, class definition, or link style statement that is followed on its line
by empty description blocks and a `;` stays on its line with the blocks and the
`;`, on every line they lie on. The blocks read no token, so the whitespace
before them ends the last unit of the statement, and the whitespace after them
is a last style that is all whitespace. Moving the empty description blocks
after `classDef c` to lines of their own, where the `;` is dropped, is rejected
in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
mermaid.js also rejects `style A`, `classDef c`, and
`linkStyle 0 interpolate basis`, each followed by a space and a line break.

Where a style of the statement has a text and only `;`, spaces, and tabs follow
the blocks on their last line, the `;` that ends the statement is dropped, since
mermaid.js draws the same without it: `style A fill:red, accDescr {} ;` is
printed `style A fill:red, accDescr {}`. The `;` that the line rule ignores are
dropped with it. Each further `;` is a statement of its own, which a subgraph
lists as a member, and is printed as such a statement is (see
[Semicolons](#semicolons)): inside a subgraph of a diagram that also has
`subgraph ";"`, `style A fill:red, accDescr {} ;;` is printed
`style A fill:red, accDescr {}` and, on the next line, `;`. All stay where an
earlier `;` of the line would then be the one that the line rule ignores. Where
no style of the statement has a text, as in
`linkStyle default interpolate basis accDescr {} ;`, the `;` stays, since
mermaid.js rejects the line without it.

[fixture: statements-one-per-line/empty-style-description-semicolon-dropped]
[fixture:
statements-one-per-line/empty-style-description-semicolon-after-semicolon-kept]
[fixture: statements-one-per-line/empty-interpolate-description-semicolon-kept]
[fixture: statements-one-per-line/empty-style-description-two-semicolons-kept]

Input
([statements-one-per-line/empty-style-before-block-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/empty-style-before-block-kept-input.mmd)):

```mmd
flowchart LR
A-->B
linkStyle 0 interpolate basis accDescr {} ;
classDef c accDescr {}accDescr {} ;
style A accDescr {
} ;B
```

Output
([statements-one-per-line/empty-style-before-block-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/empty-style-before-block-kept-output.mmd)):

```mmd
flowchart LR
  A --> B
  linkStyle 0 interpolate basis accDescr {} ;
  classDef c accDescr {}accDescr {} ;
  style A accDescr {
  } ;B
```

The same holds where the word ends a subgraph name or the text of a style, a
class definition, or a link style: `end`, `click`, `call`, and `href` there,
where the word is a unit of its own as the lexer reads the name or the text from
its start (see
[The statement context](../../spec/docs/diagrams/flowchart.md#the-statement-context)),
as in `fill:click`, `fill:1click`, and the name `"a"end`, where a string comes
before `end`.

[fixture: statements-one-per-line/semicolon-after-style-text-word-kept]
[fixture:
statements-one-per-line/semicolon-after-style-text-word-after-a-number-kept]
[fixture: statements-one-per-line/semicolon-after-style-text-not-word-split]
[fixture: statements-one-per-line/semicolon-after-name-word-after-a-string-kept]

Where the word is only the end of a longer unit, as in `fillXclick`, `x-click`,
`_click`, and `a.click`, it is no word of its own, so the `;` of
`style A fillXclick;` is dropped, as it is after `fillclick`.

[fixture:
statements-one-per-line/semicolon-after-style-text-after-capital-not-word-split]
[fixture:
statements-one-per-line/semicolon-after-value-or-name-ending-in-a-word-split]

In a name, `end` takes the whitespace after it, line feeds included, so
`subgraph Front end` followed by a line break and `A` has the name `Front end`,
a line feed, and `A`, and no members, while `subgraph Front end ;` has the
member A. The `;` stays where it is when it stands on a later line, with the
whitespace before it as written, as part of the `subgraph` line, since removing
the `;` changes the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: flowchart/semicolon-after-end-name-2a3a795c] [fixture:
statements-one-per-line/name-semicolon-after-directive-line]

In a name, `end`, `click`, `call`, and `href` read the line break after them:
`end` takes it into the name, as above, and `click`, `call`, and `href` with the
line break are a unit that makes the input rejected, so the `;` after them
stays. A name is read in the units of a statement, where `click`, `call`, and
`href` are keywords with the whitespace after them, a line feed included, as
after the id of a vertex (see
[The statement context](../../spec/docs/diagrams/flowchart.md#the-statement-context)).
The other words of the list, `accTitle` and `accDescr`, are there because the
list is shared with the text of a statement, and keeping a `;` there changes
nothing that mermaid.js reads. A `;` after a name that ends with `direction`
stays only where a direction value follows it, as after an id.

[fixture: statements-one-per-line/semicolon-after-name-word-kept] [fixture:
statements-one-per-line/direction-name-before-value] [corpus fixture:
flowchart/name-semicolon-whitespace-0c9483e4] [corpus fixture:
flowchart/name-semicolon-whitespace-0fd5a434] [corpus fixture:
flowchart/name-semicolon-whitespace-05fd0f99] [corpus fixture:
flowchart/lex-click-keyword-line-feed] [corpus fixture:
flowchart/lex-call-keyword-line-feed] [corpus fixture:
flowchart/lex-href-keyword-line-feed]

`Front pend` and `Front endx` do not end with the word.

[fixture: statements-one-per-line/semicolon-after-name-not-end-dropped]

A directive that cuts the word does not change that: mermaid.js removes
directives before it reads the text.

[fixture: statements-one-per-line/semicolon-after-word-cut-by-directive-kept]

A `;` after a name ending in `accTitle` is a statement of its own and stands on
its own line inside the subgraph, since it is one of the subgraph's members.

[fixture: statements-one-per-line/name-followed-by-empty-statement]

Input
([statements-one-per-line/semicolon-after-end-name-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-end-name-kept-input.mmd)):

```mmd
flowchart LR
subgraph Front end ;
A
end
subgraph "S" end;
B
end
style B fill:click;
C
classDef c href;D
subgraph T end

  ;
D
end
```

Output
([statements-one-per-line/semicolon-after-end-name-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-end-name-kept-output.mmd)):

```mmd
flowchart LR
  subgraph Front end ;
    A
  end
  subgraph "S" end;
    B
  end
  style B fill: click;
  C
  classDef c href;D
  subgraph T end

  ;
    D
  end
```

A `%%` that follows a `;` or the `}` of a description block on the same line, as
in `A;%%x`, `A; %%x`, and `accDescr {y}%%z`, starts no comment in mermaid.js,
with or without whitespace before it: it is the start of a text, a vertex `%%x`.
Moving it to a line of its own changes the drawing in every version that counts,
so the line keeps its tokens as written, and the statement does not move to a
line of its own (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: statements-one-per-line/glued-percent-after-label-kept] [fixture:
statements-one-per-line/percent-token-after-whitespace-kept] [fixture:
statements-one-per-line/percent-token-after-block-and-directive-kept] [fixture:
statements-one-per-line/percent-token-in-subgraph-kept]

A `%%` in a label or in the text of a link starts no statement, and the line is
formatted as any other.

[fixture: statements-one-per-line/percent-in-label-formatted]

Input
([statements-one-per-line/glued-percent-token-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/glued-percent-token-kept-input.mmd)):

```mmd
flowchart LR
A;%%x
B
accDescr {y}%%z
C --> D
```

Output
([statements-one-per-line/glued-percent-token-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/glued-percent-token-kept-output.mmd)):

```mmd
flowchart LR
  A;%%x
  B
  accDescr {y}%%z
  C --> D
```

### Semicolons

A `;` at the end of a statement is dropped, and so is a `;` that stands alone at
the top level or in a subgraph, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
mermaid.js lists such a `;` in a subgraph among its members and draws nothing
for it (see
[Semicolons inside a subgraph or a flow](./compatibility.md#semicolons-inside-a-subgraph-or-a-flow)).

[fixture: semicolons/alone-between-empty-lines-removed] [fixture:
semicolons/alone-between-comments-removed] [fixture:
semicolons/before-empty-description-block-removed] [fixture:
semicolons/dropped-in-subgraph] [fixture:
semicolons/dropped-in-subgraph-own-line] [fixture:
semicolons/dropped-in-subgraph-with-directive] [fixture:
semicolons/dropped-in-subgraph-repeated] [fixture:
semicolons/dropped-in-subgraph-swimlane]

These `;` are dropped also where mermaid.js then gives the member to another
subgraph, through another `;` of the diagram. That other `;` can be one that is
printed, as on a line kept as written, or one that the line rule ignores as
written and reads once a line is spaced. In `subgraph a`, `;`, `end`,
`subgraph b`, `A-->click;style A fill:#f00,stroke:red;accDescr {};`, `end`, the
`;` of `a` is dropped, the line of `b` is spaced, and mermaid.js lists the `;`
in `b`.

[fixture: semicolons/dropped-where-spacing-moves-the-member] [fixture:
semicolons/dropped-where-a-kept-line-takes-the-member] [fixture:
semicolons/dropped-after-a-split-end-where-the-member-moves]

A subgraph whose id is `;`, as in `subgraph ";"`, is drawn inside a subgraph
that lists a `;` among its members. In a diagram that has one, a `;` that is a
statement of its own in a subgraph is therefore kept on a line of its own.

[fixture: semicolons/kept-in-subgraph] [fixture:
semicolons/kept-in-subgraph-own-line] [fixture:
semicolons/kept-in-subgraph-with-directive] [fixture:
semicolons/kept-in-subgraph-repeated]

What this document says of a `;` that is, or would become, a member of a
subgraph is about a diagram where a subgraph has the id `;`. In any other
diagram, a `;` that formatting would take from the members keeps no line as
written and no spacing. In a diagram with a `;` member, one that formatting
would add keeps none either, as where spacing a line of one subgraph makes
mermaid.js list a `;` in it after the line of another is split. Only where no
subgraph has a `;` member as written are a line and its spacing kept for one
that formatting would add, in a swimlane diagram too: formatting gives no `;`
member to a diagram that has none (see
[Semicolons inside a subgraph or a flow](./compatibility.md#semicolons-inside-a-subgraph-or-a-flow)).

[fixture: semicolons/end-moved-after-a-lost-member-semicolon] [fixture:
semicolons/spacing-gives-another-subgraph-the-member] [fixture:
semicolons/spacing-kept-where-it-would-add-the-first-member-semicolon] [fixture:
statements-one-per-line/empty-description-before-semicolon-in-a-swimlane-kept]
[fixture: subgraph-header/block-kept-in-a-swimlane] [fixture:
statements-one-per-line/two-descriptions-after-classdef-in-a-swimlane-kept]

A `;` inside a statement, which mermaid.js reads past on some lines, is kept
where it is, except one before the title of a subgraph that
[Subgraph header](#subgraph-header) drops, and its line is split only where the
split changes nothing (see [Statements one per line](#statements-one-per-line)).

[fixture: semicolons/compat-ignored-semicolon-in-label] [fixture:
semicolons/compat-ignored-semicolon-in-string]

Where the line rule does not ignore a `;` that a directive parts from the rest
of its value, a `style:#x` of a statement before it does not keep such a line:
`A["style:#x"];B[;%%{a}%%z];` is printed on two lines.

[fixture: semicolons/style-word-of-a-statement-before-a-parted-semicolon-split]

On such a line, the `end` of a subgraph that only `;`, whitespace, and
directives follow goes to a line of its own, and a `;` that stands alone at the
top level after the `end` is dropped there as it is anywhere else:
`subgraph S; A[style:#x;];B[y;]; end ;` is printed with `end` on a line of its
own and no `;` after it. A `;` kept after the `end` that has moved would be
dropped by a second formatting, since the line of the `end` holds no `;` of its
own for the line to keep. A statement after the `;` keeps the `end` on the line,
and the `;` with it: `subgraph S; A[style:#x;];B[y;]; end ; C` stays as it is. A
`%%` after the `;` on the line keeps the line as written (see
[Statements one per line](#statements-one-per-line)). `;`s that only whitespace
other than U+2028 and U+2029 follows to the end of the line are dropped
together, the one that the line rule ignores among them, so
`subgraph S[style:#x;]; A --> B; end ;;` is printed with `end` on a line of its
own too.

[fixture: semicolons/closing-semicolon-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-after-style-space-kept-line-dropped] [fixture:
semicolons/closing-semicolons-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-tab-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-before-statement-line-after-kept-line-dropped]
[fixture:
semicolons/closing-semicolon-before-empty-line-after-kept-line-dropped]
[fixture:
semicolons/closing-semicolon-before-comment-line-after-kept-line-dropped]
[fixture:
semicolons/closing-semicolon-before-directive-line-after-kept-line-dropped]
[fixture:
semicolons/closing-semicolon-before-semicolon-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-directive-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-statement-after-kept-line-kept]
[fixture: semicolons/closing-semicolon-without-kept-line-dropped] [fixture:
semicolons/closing-semicolon-without-space-after-kept-line-dropped] [fixture:
semicolons/closing-two-semicolons-adjacent-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-at-end-of-text-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-next-to-ignored-semicolon-dropped] [fixture:
semicolons/closing-semicolons-after-ignored-semicolon-dropped] [fixture:
semicolons/closing-semicolon-before-unclosed-directive-after-kept-line] [test:
U+2028 after `end ;` of a subgraph on a kept line, then a statement, in a
flowchart] [test: U+2028 after `end ;` of a subgraph on a kept line, then a line
break, in a flowchart] [test: U+2028 after `end ;` of a subgraph on a kept line,
then a comment, in a flowchart] [test: U+2028 after `end ;` of a subgraph on a
kept line, then a directive, in a flowchart] [test: U+2028 after `end ;` of a
subgraph on a kept line, then a second `;`, in a flowchart] [test: U+2028 after
`end ;` of a subgraph on a kept line, then the end of the text, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then a statement, in a
flowchart] [test: U+2029 after `end ;` of a subgraph on a kept line, then a line
break, in a flowchart] [test: U+2029 after `end ;` of a subgraph on a kept line,
then a comment, in a flowchart] [test: U+2029 after `end ;` of a subgraph on a
kept line, then a directive, in a flowchart] [test: U+2029 after `end ;` of a
subgraph on a kept line, then a second `;`, in a flowchart] [test: U+2029 after
`end ;` of a subgraph on a kept line, then the end of the text, in a flowchart]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-closed-directive-kept-as-written]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-unclosed-directive-kept-as-written]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-comment-line-dropped]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-empty-line-dropped]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-at-end-of-text-dropped]
[test: U+2028 after `end ;;` of a subgraph with an ignored `;`, in a flowchart]
[test: U+2029 after `end ;;` of a subgraph with an ignored `;`, in a flowchart]

The `end` also stays on its line where a line of its own would leave a `;` that
the line rule then ignores at a place where mermaid.js does not read the line
break in its place: after a word that takes a line break, as in
`x["style:#x"]-->click; end; end`; after whitespace that follows a `}` as the
style of a statement, as in `classDef c accDescr {} ; end; end`; and where a
directive keeps whitespace before the line break after a statement that takes
none there, as in `x["style:#x;"];class x c; %%{init: {}}%% end;`. Such a
statement is a class statement, a click statement, or a link style that ends
with the name after `interpolate`. The line that opens a subgraph keeps the
`end` in the same way: after a bracket title, as in
`x["style:#x;"];subgraph S[T]; %%{init: {}}%% end; end`, that line break is not
read, and a name without a title would take the whitespace into itself, as in
`x["style:#x;"];subgraph S; %%{init: {}}%% end; end`. After other statements the
line break is read, also after a `}`, so
`x["style:#x;"]-->b{b} %%{init: {}}%%; end;` has its `end` on a line of its own.
`accTitle` and `accDescr` take a line break only before their `:` or `{`, so the
`end` after `x["style:#x;"]-->accTitle;` goes to a line of its own.

[fixture: semicolons/end-kept-after-a-word-that-takes-the-line-break] [fixture:
semicolons/end-kept-after-whitespace-after-an-empty-description-block] [fixture:
semicolons/end-kept-after-whitespace-before-a-directive] [fixture:
semicolons/end-moved-before-a-directive-after-a-statement-that-takes-whitespace]
[fixture: semicolons/end-moved-after-an-acc-title-node-id] [fixture:
semicolons/end-moved-after-an-acc-descr-after-a-number] [fixture:
semicolons/end-kept-after-a-subgraph-title-before-a-directive] [fixture:
semicolons/end-kept-after-a-subgraph-name-before-a-directive] [fixture:
semicolons/end-kept-after-a-quoted-subgraph-name-before-a-directive] [fixture:
semicolons/end-kept-after-a-markdown-subgraph-name-before-a-directive]

It stays too where a line of its own would let the line rule ignore a `;` that
is a member, and without that `;` the members that mermaid.js lists in the
subgraphs would not be the same, in the same order:
`x["style:#x;"];; %%{init: {}}%% end;` in a subgraph stays on its line.
mermaid.js keeps each member once, so the lists can be the same without such a
`;`, which then does not keep the `end` on its line. Where the lists change only
once several lines have lost their `;`, the first of those lines stays.

[fixture:
semicolons/end-kept-after-the-first-member-semicolon-before-a-directive]
[fixture: semicolons/end-moved-after-a-second-member-semicolon] [fixture:
semicolons/end-moved-after-a-member-semicolon-of-an-earlier-line] [fixture:
semicolons/end-moved-after-a-member-semicolon-of-an-earlier-subgraph] [fixture:
semicolons/end-kept-after-a-member-semicolon-after-a-subgraph-of-that-id]
[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-child-subgraph-gives]
[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-redeclaration-gives]
[fixture: semicolons/end-kept-after-the-first-of-two-member-semicolon-lines]
[fixture:
semicolons/end-kept-after-a-member-semicolon-below-a-line-with-kept-styles]
[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-later-line-of-its-own-gives]
[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-line-with-a-value-semicolon-gives]
[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-line-printed-as-written-gives]
[fixture:
semicolons/end-kept-after-a-member-semicolon-that-a-redeclaration-gives-later-in-the-list]

So it does on a line whose statements stay together for a word before a `;`, as
`accTitle` and `direction`: `A[style:#x]-->accTitle;:;;end;` and
`A[style:#x]-->direction;TB;;end;` in a subgraph stay on their lines.

[fixture: semicolons/end-kept-on-a-line-kept-for-the-word-acctitle] [fixture:
semicolons/end-kept-on-a-line-kept-for-the-word-direction]

The lists compared are those of the lines as formatting prints them, with their
spacing and their line breaks, together with every other `;` that the same
formatting makes mermaid.js read: spacing a style list, or splitting a
description block from a subgraph header, can add one. So the `end` moves where
such a `;` gives the member that its line would lose, as where the style list of
a later `subgraph` statement of the same id is spaced. It moves too where
spacing ends the match of the line rule on its own line, as after a style list
in `accDescr {x};end;`.

[fixture: semicolons/end-moved-beside-a-style-that-gives-the-member-semicolon]
[fixture: semicolons/end-moved-beside-a-header-that-gives-the-member-semicolon]
[fixture: statements-one-per-line/end-moves-where-spacing-ends-style-match]

A line break that formatting puts before an empty description block can leave
the `;` after the block as an empty statement, which gives its member too, as
where a header line `subgraph "S"accDescr {` closes its block on the next line
before `};A-->click;`.

[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-header-line-break-gives]

A `;` that formatting does not print gives no member. After the `end` in
`B["style:#x"];end accDescr {x} ;`, the block is printed `accDescr: x`, without
the `;`, so the `end` goes to a line of its own.

[fixture: semicolons/end-moved-before-a-block-with-an-ignored-semicolon]
[fixture:
semicolons/end-moved-before-a-statement-and-a-block-with-an-ignored-semicolon]
[fixture:
semicolons/end-moved-before-an-empty-block-and-a-block-with-an-ignored-semicolon]

What is printed as written can end before its line does, as where a `%%`
statement keeps the lines of a subgraph up to the `end` of an inner one. A line
break at that point, or a `;` left out after it, ends the line for the line rule
too, so the rest of the line stays with it where a subgraph would then lack a
member, or where the rule would then ignore a `;` of that part that keeps two
statements apart. So after `subgraph O` and `A;%%x;subgraph I`, the lines
`B["style:#x"];;end end;` and `B["style:#x"];end;; end;` stay as written, and so
do `B["style:#x"];;end;` and `B["style:#x"];end;` before a line of `end`. The
line is split as usual where nothing of this is lost: where the rule ignores no
`;` of that part that mermaid.js reads, as in `B;;end end;`, or where the `;`
that the rule ignores only gives a member that another `;` that mermaid.js reads
gives too, as one of another subgraph or one that formatting a header adds. A
`;` right after such a part that the rule ignores as written goes with the line
break, so it does not keep the line either: `B;accDescr {style:#x}end ;` is
printed without it. Nor does one after a description block that is printed
without it: `B;accDescr {style:#x}end accDescr {a} ;` is split after the `end`.
A `;` after the `end` of a subgraph keeps nothing apart where whitespace still
parts that `end` from what follows, directives aside: `end; end` can lose it,
and `end;end` cannot. Where such a part lies inside another one, the outer part
is printed as written as a whole, so no line breaks at the end of the inner one:
in a `subgraph P`, after `A;%%outer;subgraph O` and `C;%%inner;subgraph I`, the
line `B["style:#x"];;end; end end;` is split after the `end` of `subgraph O`.

[fixture: semicolons/end-kept-after-a-written-member] [fixture:
semicolons/end-kept-after-a-written-member-in-swimlane] [fixture:
semicolons/end-kept-after-a-written-member-and-a-directive] [fixture:
semicolons/line-kept-for-a-semicolon-after-what-is-written] [fixture:
semicolons/end-moved-after-what-is-written-without-a-style-match] [fixture:
semicolons/end-moved-after-a-written-member-that-another-subgraph-has] [fixture:
semicolons/end-moved-after-a-written-member-that-a-header-split-gives] [fixture:
semicolons/line-split-where-an-ignored-semicolon-follows-what-is-written]
[fixture:
semicolons/line-split-where-an-ignored-semicolon-follows-a-block-after-what-is-written]
[fixture:
semicolons/line-split-where-an-ignored-semicolon-follows-a-directive-after-what-is-written]
[fixture:
semicolons/line-split-where-an-ignored-semicolon-follows-an-empty-block-after-what-is-written]
[fixture: semicolons/line-split-after-the-outer-of-two-written-parts] [fixture:
semicolons/line-split-after-the-outer-of-two-written-parts-under-a-description]
[fixture: semicolons/line-kept-for-a-separator-that-is-written] [fixture:
semicolons/end-kept-after-a-written-separator] [fixture:
semicolons/end-kept-after-a-written-separator-and-a-directive] [fixture:
semicolons/line-kept-for-a-written-separator-where-the-outer-has-the-member]
[fixture:
semicolons/line-kept-for-a-separator-that-is-written-before-a-line-of-end]
[fixture:
semicolons/line-kept-for-a-written-end-without-a-space-after-its-semicolon]
[fixture:
semicolons/line-split-where-a-directive-follows-the-semicolon-of-an-end]
[fixture: semicolons/line-kept-for-a-written-end-before-a-directive] [fixture:
semicolons/line-split-where-only-a-dropped-semicolon-is-read]

A `;` after the `end` of a subgraph is dropped too where the `end` of the
subgraph around it goes to a line of its own, so that nothing is left for the
line of the first `end` to keep it for: `x["style:#x"]; end; end` is printed
with each `end` on a line of its own and without a `;`.

[fixture: semicolons/closing-semicolon-between-subgraph-ends-dropped]

The line rule reads an `end` that goes to a line of its own and the text before
it as two lines. Where the `;` that the rule ignores goes to the other line with
the `end`, a `;` before the `end` can be the one that it ignores on the line
that is left. It is taken for ignored where the statements of that line stay
together, as they do for a `;` in a value or a word such as `click`, or where
the `;` ends its line and the rule matches from the statement before it. At the
end of that line, it stays where the statements stay together, as in
`x["style:#y"]; c["a;b"]; w; end;`, and is dropped elsewhere, as in
`x["style:#x"]-->direction; end; end`. Before the end of the line, the
whitespace beside it is printed as around any ignored `;`, as in
`R["style:#x"]-->click;V[review];%%{init: {}}%% accDescr {} end;`. In
`x["style:#y"]; w; %%{init: {}}%% end;` the statements go to lines of their own,
so the `;` after `w` only separates statements. Where the ignored `;` stays
before the `end`, no other `;` is taken for ignored in its place, as in
`accDescr {};accDescr {};end`. The rule reads the styles of the line as they are
printed. In `A-->click;style A fill:#f00 ; accDescr {} end;` it ignores no `;`
of the printed `style A fill: #f00 ; accDescr {}`, and the space before the `;`
stays, since `#f00;` would read as an entity. A style on a line with a `;` in a
label, and a style of a statement that holds a directive, are read as written:
`A[";"]-->click;style A fill:#f00 ; accDescr {} end;` ends its line with
`style A fill:#f00; accDescr {}`.

[fixture: semicolons/moved-end-ignored-semicolon-at-line-end-dropped] [fixture:
semicolons/moved-end-ignored-semicolon-at-end-of-kept-line-kept] [fixture:
semicolons/moved-end-ignored-semicolon-before-directive-and-block] [fixture:
semicolons/moved-end-ignored-semicolon-stays-before-end] [fixture:
semicolons/moved-end-ignored-semicolon-swimlane-at-line-end-dropped] [fixture:
semicolons/moved-end-separator-before-directive] [fixture:
semicolons/moved-end-separator-before-empty-block] [fixture:
semicolons/moved-end-separator-before-directive-without-space] [fixture:
semicolons/moved-end-separator-after-style-statement-before-directive] [fixture:
semicolons/moved-end-separator-swimlane-before-directive] [fixture:
semicolons/moved-end-separator-style-statement-last] [fixture:
semicolons/moved-end-separator-style-statement-first] [fixture:
semicolons/moved-end-ignored-semicolon-on-line-kept-by-value] [fixture:
semicolons/moved-end-style-color-before-empty-block-space-kept] [fixture:
semicolons/moved-end-style-as-written-beside-label-semicolon] [fixture:
semicolons/moved-end-style-as-written-around-directive]

A `;` ends the printed line where only whitespace that ends no line, such as a
space, a tab, or a form feed, and such an `end` follow it on its line, and only
such whitespace and directives stand between the statement and it. The line rule
is then read on the last line of the printed text, without its directives, with
the opening of the block where it shares the line, since a style written as
`fill:#f00` is printed `fill: #f00`. Where the rule ignores the `;` there, and
mermaid.js needs no space before it, it stands with no space before it, as at
the end of a written line: `x["style:#x;"]-->b@{ shape: rect } ; end;` ends its
line with `b@{ shape: rect };`. Otherwise a space written before it stays. The
space stays in `A-->click;style A fill:#f00 ; end;`, where the rule ignores no
`;` of the printed line and `#f00;` would read as an entity. So it does in
`A-->click;B#35 ;`, after an earlier line that holds the only `style:#x` or
`classDef:#x`, as of a string that runs over lines or of a nested subgraph, in
`A-->click;x["style: #x;"]-->b@{ shape: rect } ;`, and after a directive, as in
`A-->click;b@{ shape: rect } %%{x}%% ;`. A space that a statement ends with, as
in `style B fill:red, ;`, is part of the statement. In an agentflow diagram,
`connector ""`, `flow ""`, and `connector click F` keep the space that
mermaid.js needs after the name or the click id.

[fixture: semicolons/before-split-closing-without-space] [fixture:
semicolons/before-split-closing-entity-name-space-kept] [fixture:
semicolons/before-split-closing-spaced-label-space-kept] [fixture:
semicolons/before-split-closing-after-directive-space-kept] [fixture:
semicolons/before-split-closing-swimlane-without-space] [fixture:
semicolons/before-split-closing-style-color-space-kept] [fixture:
semicolons/before-split-closing-swimlane-classdef-color-space-kept] [fixture:
semicolons/before-split-closing-empty-style-value-space-kept] [fixture:
semicolons/before-split-closing-after-header-without-space] [fixture:
semicolons/before-split-closing-after-header-directive-space-kept] [fixture:
semicolons/before-split-closing-link-style-number-color-space-kept] [fixture:
semicolons/before-split-closing-string-over-lines-space-kept] [fixture:
semicolons/before-split-closing-string-last-line-without-space] [fixture:
semicolons/before-split-closing-after-nested-block-space-kept] [test: a form
feed after the `;` before an `end` that leaves its line, in a flowchart] [test:
a form feed before the `;` before an `end` that leaves its line, in a flowchart]

Where only the `end` of the subgraph around it follows the `end` of a subgraph
on its line, the inner `end` goes to a line of its own, as the outer `end` does
where nothing follows it: `subgraph F; subgraph G; A-->click;B; end end` is
printed with each `end` on a line of its own, one level apart, and so are three
subgraphs. A `;` that stands alone between them is a statement of the subgraph
around it, so where a subgraph has the id `;` it is printed on a line of its own
after the inner `end`, as on any line: `end ; end` is printed as `end`, `;`, and
`end` on three lines. In any other diagram it is dropped, and the two `end`
stand on two lines. An `end` that a statement follows on a line that keeps its
statements together stays with that statement, and with a closing that stands
between them: in `subgraph F; subgraph G; A-->click;B; end end ; C` the closings
stay. A closing that stands after the statement goes to a line of its own where
nothing follows it: in `subgraph F; subgraph G; A-->click;B; end; C; end` only
the last `end` does. Where only closings and a `;` that stands alone follow, the
closings, and that `;` where it stays, go to lines of their own as a form
decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)), and
each closing stands at the level of the block it closes under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
the closing braces of `if (a) { if (b) { x(); } }` on separate lines, each at
the level of the block it closes. U+2028 and U+2029 between or after the `end`
are whitespace as after any `end`.

[fixture: semicolons/nested-closings-after-kept-line] [fixture:
semicolons/nested-closings-style-space-after-kept-line] [fixture:
semicolons/nested-closings-three-after-kept-line] [fixture:
semicolons/nested-closings-semicolon-between-after-kept-line] [fixture:
semicolons/nested-closings-semicolon-after-outer-after-kept-line] [fixture:
semicolons/nested-closings-statement-after-kept-line-kept] [fixture:
semicolons/nested-closings-line-break-between-after-kept-line] [fixture:
semicolons/nested-closings-without-kept-line] [fixture:
semicolons/nested-closings-statement-between-closings] [test: U+2028 between two
`end` of nested subgraphs on a kept line, in a flowchart] [test: U+2028 after
the `;` between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2028 after a space after the `;` between two `end` of nested subgraphs
on a kept line, in a flowchart] [test: U+2028 after two `end` of nested
subgraphs on a kept line, in a flowchart] [test: U+2029 between two `end` of
nested subgraphs on a kept line, in a flowchart] [test: U+2029 after the `;`
between two `end` of nested subgraphs on a kept line, in a flowchart] [test:
U+2029 after a space after the `;` between two `end` of nested subgraphs on a
kept line, in a flowchart] [test: U+2029 after two `end` of nested subgraphs on
a kept line, in a flowchart] [fixture:
semicolons/nested-closings-statement-between-closings-closed-directive-before-statement]
[fixture:
semicolons/nested-closings-statement-between-closings-unclosed-directive-after-last-end]
[fixture:
semicolons/nested-closings-statement-between-closings-ignored-semicolon-after-last-end]
[fixture:
semicolons/nested-closings-statement-between-closings-comment-line-after-last-end]
[fixture:
semicolons/nested-closings-statement-between-closings-empty-line-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-at-end-of-text]
[test: U+2028 after the `;` after the inner `end` of nested subgraphs, before a
statement and the last `end`, in a flowchart] [test: U+2029 after the `;` after
the inner `end` of nested subgraphs, before a statement and the last `end`, in a
flowchart] [fixture: semicolons/dropped-between-nested-closings]

A U+2028 or U+2029 ends a segment that mermaid.js reads on its own (see the
specification's
[`style` and `classDef` lines](../../spec/docs/common.md#style-and-classdef-lines)).
A space in its place lets the line rule read both sides as one text: in
`B["style"];`, U+2028, and `C[":#x;"]`, the label would lose its `;`. So on a
line whose statements stay together, a U+2028 or U+2029 before a mark or a word
within a statement stays where the line holds `style` or `classDef`, then `:`,
then `#`, then `;`, in that order, whatever stands between them.

Between two statements, and beside a `;`, the character stays only where a space
can change which `;` the rule ignores. The rule looks for `style` first, and
then for `classDef` in what is left. The character stays where, for one of the
two words, the segments before the one with the last `;` left hold the word,
`:`, `#`, and `;` in this order, or the segments up to that one do and that one
does not match the rule for the word by itself. A `;` that printing drops does
not count. A U+2028 or U+2029 inside a text, such as a quoted string or the text
of an `accDescr` block, or inside a `%%` comment, is printed as is, so this
holds for each part of the line between two such characters on its own. A
directive that is not closed takes the whitespace after its argument, U+2028 and
U+2029 included, so the line is not split there. Elsewhere a space changes no
`;` that the rule ignores: `A-->click;`, U+2028, and `B["style:#x;"]` are
printed `A --> click; B["style:#x;"]`, and after the `end` of a subgraph, U+2028
and `B["style:#x;a;"]` are printed `end B["style:#x;a;"]`.

[test: U+2028 after a `:` and a `#` that no `style` or `classDef` stands before]
[test: U+2028 before a directive, before a statement that holds `style:#`
itself] [test: U+2028 before a statement with `style:#` and two `;`, after a
statement without `style`] [test: U+2028 before a statement with `style:#` on a
line before an empty line] [test: U+2029 after the `end` of a subgraph, before a
label that holds `style:#`] [test: U+2028 after an empty description block,
before a statement with `style:#`] [test: U+2028 before a statement with
`style:#` at the end of a text without a final line break] [test: U+2028 before
a statement that holds both `classDef` and `style:#` before two `;`] [test:
U+2028 after the word `style` before a statement that holds `style:#` itself,
after an indented `end`] [test: U+2028 before a comment line, before a statement
that holds `style:#` itself] [test: U+2028 before a `style` statement whose `;`
printing drops before the next U+2028] [test: U+2028 before a label that holds
U+2029 between two `;` after `style:#`] [test: U+2028 after a label whose `;`
the line rule ignores, before a second label with `style:#`] [test: U+2028 after
the word `classDef` in a label, before a statement with two `;` after `style:#`]
[test: U+2028 before a statement where the `classDef` pattern reaches a `;` that
the `style` pattern leaves, after a label that holds `classDef`] [test: U+2028
before a statement with a space after the colon of its `style:#`, after a label
that holds `style`] [test: U+2028 before a statement whose colon and hash after
`style` stand only after its `;`, after a label that holds `style`] [test:
U+2028 before a statement with a U+2028 at the end of an edge label, after a
label that holds `style`] [test: U+2028 before a statement, where a directive
that is not closed takes a U+2028 after it] [test: U+2029 before a statement,
where a directive that is not closed takes a U+2029 after it] [test: U+2028
between two statements after a string where a U+2028 parts `style` from `:#`, in
a flowchart] [test: U+2028 between two statements after an accessibility
description block where a U+2028 parts `style` from `:#`, in a flowchart] [test:
U+2028 after the `end` of a subgraph before a `;` that the line rule ignores
also with a space, in a flowchart] [test: U+2028 after the `end;` of a subgraph
before a `;` that the line rule ignores also with a space, in a swimlane
diagram] [test: U+2028 after the `end` of a flow before a `;` that the line rule
ignores also with a space, in an agentflow diagram] [test: U+2028 before a
flowchart style on a kept line whose `;` is ignored] [test: U+2028 after a `;`
on a line where the line rule ignores the same `;` also with a space, in a
flowchart] [test: U+2028 before a `;` on a line where the line rule ignores the
same `;` also with a space, in a flowchart] [test: U+2028 before the `;` after
an empty description block on a line where the line rule ignores the same `;`
also with a space, in a flowchart] [test: U+2029 before a label containing
classDef in flowchart-elk] [test: U+2028 before a subgraph whose title moves
next to a colon, on a line that starts with an indented `end`]

[test: U+2028 after a `;` between two statements where a space would make the
line rule ignore another `;`, in a flowchart] [test: U+2029 before a `;` in a
subgraph where a space would make the line rule ignore another `;`, in a
swimlane diagram] [test: U+2028 before the `;` after an empty description block
that touches a subgraph name, on a line where the line rule ignores no `;`, in a
flowchart] [test: U+2029 on a line where only the `;` before `end` would be
ignored with a space, in a swimlane diagram] [test: U+2028 on a line where only
the `;` at its end would be ignored with a space, in a flowchart] [test: U+2028
on a line where only the `;` before a directive at its end would be ignored with
a space, in a flowchart] [test: U+2028 on a line where only the `;` before two
`end`s would be ignored with a space, in a flowchart] [test: U+2028 on a line
where only the `;` of a subgraph header before `end` would be ignored with a
space, in a flowchart] [test: U+2028 on a line where a `;` that a statement
follows after `end` would be ignored with a space, in a flowchart] [test: U+2028
between a statement and a `;` that would be ignored with a space, in a
flowchart] [test: U+2028 on a line where a `;` with a space before it would be
ignored with a space, in a flowchart] [test: U+2028 on a line where the `;` that
ends an `accTitle` text would be ignored with a space, in a flowchart] [test:
U+2028 on a line where a `;` that is a member of a subgraph would be ignored
with a space, in a flowchart] [test: U+2028 on a line where the `;` after a
description block that is a member of a subgraph would be ignored with a space,
in a flowchart] [test: U+2028 before the `;` after an empty description block
and a directive in a subgraph header holding `style:#`, in a flowchart] [test:
U+2028 before a label and an accTitle of one semicolon] [test: U+2028 before a
label and an accDescr of one semicolon] [test: U+2028 before an accTitle of one
semicolon in a subgraph] [test: U+2028 before a subgraph name ending in end]
[test: U+2028 before a quoted subgraph name followed by a directive] [test:
U+2028 before a subgraph title with U+2029 between two semicolons] [test: U+2028
before classDef with end and a directive on the same line] [test: U+2028 before
a title with U+2029 after style] [test: U+2028 on a flowchart line ending in two
spaced semicolons] [test: U+2028 before a titled subgraph with an empty
description block] [test: U+2028 before a label and an empty description in a
subgraph] [test: U+2028 after an empty description under a name with classDef]
[test: U+2029 after end on its own line and U+2028 on the preceding line]

A U+2028 or U+2029 between two statements of such a line, or before an `end`
that stays on it, also stays where the text after it, up to the next U+2028,
U+2029, or line break, holds `direction`, also inside a label, and whitespace
and a direction value follow that word, even where that whitespace holds a line
break, a U+2028, or a U+2029. Directives and comment lines are left out of both.
No direction line is read back over the character. With a space in its place,
the direction line can take the statements before it too: `B-->click;`, U+2028,
and `direction LR` would lose the link.

[test: U+2028 after a `;` before a direction line, in a flowchart] [test: U+2029
after a `;` before a direction line, in a flowchart] [test: U+2028 after a `;`
before a direction line at the end of the text, in a flowchart] [test: U+2028
after a `;` before a description block and a direction line, in a flowchart]
[test: U+2028 after a `;` before a description block and a direction line, in a
swimlane diagram] [test: U+2028 after a `;` before an empty description block
and a direction line, in a flowchart] [test: U+2028 after a `;` before a label
that holds a direction, in a flowchart] [test: U+2028 after a `;` and a
directive before a direction line, in a flowchart] [test: U+2028 after a `;`
before a directive and a direction line, in a flowchart] [test: U+2028 after a
`;` before a direction line and a comment, in a flowchart] [test: U+2028 after a
`;` before `end` and a direction line, in a flowchart] [test: a U+2028 before a
statement and one before a direction line, in a flowchart] [test: U+2028 after a
`;` before a statement with a direction in a directive, in a flowchart] [test:
U+2028 after a `;` before `direction` with its value on the next line, in a
flowchart] [test: U+2028 after a `;` before `direction` with its value after
another U+2028, in a flowchart] [test: U+2028 after a `;` before `direction`
with its value after a U+2029, in a flowchart] [test: U+2028 after a `;` before
`direction` with a directive before its value, in a flowchart] [test: U+2028
after a `;` before `direction` with a comment line before its value, in a
flowchart] [test: U+2028 after a `;` before `direction` with an empty line
before its value, in a flowchart] [test: U+2028 after a `;` before a comment
line and a direction line, in a flowchart] [test: U+2028 and U+2029 after a `;`
before a direction line, in a flowchart] [test: U+2028 after a `;` before a
description block with an ignored `;` and a direction line, in a flowchart]

Inside a `direction` statement of a subgraph, a U+2028 or U+2029 also stays
where the value of that statement is taken and the text after it, read in the
same way, holds `direction` and a value that mermaid.js tries before the printed
one. It tries `TB`, `BT`, `RL`, `LR`, and `TD` in this order, and the first of
them that the line holds gives the direction. With a space in its place,
`direction LR`, U+2028, and `[direction TB]` would give the subgraph the
direction `TB`. A `TD` that is printed `TB` has no value before it, and one that
stays `TD` (see [Direction](#direction)) has the other four.

[test: U+2028 in a direction statement of a subgraph before a value that is
tried first, in a flowchart] [test: U+2029 in a direction statement of a
subgraph before a value that is tried first, in a flowchart] [test: U+2028 in a
direction statement of a subgraph before a value that is tried first, in a
swimlane diagram] [test: U+2028 in a direction statement before a `direction`
whose value stands after another U+2028, in a flowchart] [test: U+2028 in a
direction statement before a `direction` that holds a directive, in a flowchart]
[test: U+2028 in a direction statement before a value that is tried later, in a
flowchart] [test: U+2028 in a direction statement before the same value, in a
flowchart] [test: U+2028 in a direction statement with `TD`, in a flowchart]
[test: U+2028 in a direction statement before a value past the next U+2028, in a
flowchart] [test: U+2028 in a direction statement outside a subgraph, in a
flowchart] [test: U+2028 in a direction statement of a subgraph before `BT`, in
a flowchart] [test: U+2028 in a direction statement of a subgraph before `RL`,
in a flowchart] [test: U+2028 in a direction statement with a `TD` that stays,
in a flowchart]

The value of a `direction` statement outside a subgraph changes nothing, so this
does not apply to it. The value of a statement of a subgraph is not taken where
another `direction` statement follows it in that subgraph, or where, in every
version of mermaid.js that counts, an earlier subgraph with the same id has a
`direction` statement. The versions can give one subgraph different ids, so that
earlier subgraph can be another one in each of them. Of two subgraphs, the
earlier one is the one whose `end` comes first, so an inner subgraph is earlier
than the one around it. Names are compared as mermaid.js compares them: an
entity such as `#x;` is the same as the text that it puts in its place. Inside
an HTML tag, `="v"` and `='v'` are taken as the same, since mermaid.js writes
the quotes of an HTML attribute as `'` (see
[HTML attribute quotes](../../spec/docs/common.md#html-attribute-quotes)). The
pinned mermaid.js gives a subgraph the direction of the first subgraph with its
id, and 10.9.8 draws that of the first one that has a `direction` statement.
10.9.8 does not count for a `swimlane-beta` diagram, so there the value of a
statement is not taken either where an earlier subgraph with the same id has no
`direction` statement.

[test: U+2028 in a direction statement that another follows in its subgraph, in
a flowchart] [test: U+2028 in a direction statement that follows another in its
subgraph, in a flowchart] [test: two direction statements with a U+2028 that a
third follows in a subgraph, in a flowchart] [test: U+2028 in a direction
statement that another with a U+2028 follows, in a flowchart] [test: U+2028 in a
direction statement of a subgraph after one with the same id that has a
`direction`, in a flowchart] [test: U+2028 in a direction statement of a
subgraph before one with the same id that has a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph whose id is the generated
one that some versions give an earlier subgraph, in a flowchart] [test: U+2028
in a direction statement of a subgraph after one with the same id without a
`direction`, in a flowchart] [test: U+2028 in a direction statement of a
subgraph inside one with the same id that has a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph around one with the same id
that has a `direction`, in a flowchart] [test: U+2028 in a direction statement
of the third subgraph of an id, after a first without a `direction`, in a
flowchart] [test: U+2028 in a direction statement of a subgraph whose id an
earlier one writes as an entity, in a flowchart] [test: U+2028 in a direction
statement of a subgraph whose id an earlier one writes with the other attribute
quotes, in a flowchart] [test: U+2028 in a direction statement of a subgraph
after one with the same id without a `direction`, in a swimlane diagram] [test:
U+2028 in a direction statement of a subgraph before one with the same id
without a `direction`, in a swimlane diagram] [test: U+2028 in a direction
statement of a subgraph after others that have its id in one version each, in a
flowchart] [test: U+2028 in a direction statement that another follows, after a
subgraph with the same id without a `direction`, in a flowchart] [test: U+2028
in a direction statement of a subgraph around one with the same id without a
`direction`, in a swimlane diagram] [test: U+2028 in a direction statement of a
subgraph after one without a `direction` that has its id in some versions, in a
swimlane diagram]

It does not apply either where a line break outside a directive, or a U+2028 or
U+2029 that stays, stands between `direction` and the value, since the text
after the value cannot then be read as the direction line.

[test: U+2028 in a direction statement after a line break before its value, in a
flowchart] [test: U+2028 in a direction statement after a line break in a
directive before its value, in a flowchart] [test: U+2028 in a direction
statement after a kept U+2028 before its value, in a flowchart]

When an `end` moves to a line of its own, the preceding line stops just before
it. The search for the four starts again at the `end`. This also applies to the
gap after a `;` that follows the `end` and is a statement of the enclosing
subgraph. When the `end` stays, the same line continues past it, and a gap
before it that holds such a U+2028 or U+2029 stays as written.

[test: U+2028 before an `end` that stays on its line, in a flowchart] [test:
U+2028 and a space before an `end` that stays on its line, in a flowchart]
[test: the line rule at U+2028 before accDescr with a semicolon after a moved
flowchart end] [test: the line rule at U+2028 before accDescr with a semicolon
after a moved swimlane end] [test: the line rule at U+2029 after a semicolon
between two moved flowchart ends] [test: the line rule at U+2028 after a
semicolon between two moved swimlane ends] [test: the line rule at U+2028 before
classDef with end and a directive on one swimlane line]

A line with one statement is not such a line. `accTitle`, U+2028, and
`: style: #abc;z` are one statement, an
[accessibility line](#accessibility-lines) whose text is `style: #abc;z`, so
they print as `accTitle: style: #abc;z`. In `A-->click;B["style"];accTitle`,
U+2028, and `: :#x;`, three statements stay together, and so does the U+2028.

[test: the line rule at U+2028 before the colon of accTitle alone on its line]
[test: the line rule at U+2028 before the colon of accTitle after a vertex]

Only the order of the four is read, since formatting changes what stands between
them. In `A-->click;C["style"];`, U+2028, and `B[x:]-->D[#z;y]`, the arrow gains
a space on each side, and in `A-->click;C["style"];`, U+2028, and
`subgraph a: [#x;]`, the `[` moves next to the colon: the U+2028 stays in both.

[test: U+2028 before a link with a colon and a hash on opposite sides] [test:
U+2028 before a subgraph whose title moves next to a colon]

In `A --`, U+2028, and `a --> B;style A fill:#f00;`, the statements do not stay
together: the `style` goes to the next line and keeps no U+2028 before `a`, so
the link is printed `A -- a --> B` in a flowchart and `A -->|a| B` in a swimlane
diagram (see [Link label form](#link-label-form)).

[test: U+2028 before a flowchart label when style moves to another line] [test:
U+2028 before a swimlane label when style moves to another line] [test: U+2028
before a style statement that moves to another line]

A U+2028 or U+2029 after the `{` of a description block stays on a line whose
statements stay together, as above. In a block that goes on over lines it also
stays where reading the line of the `{` as one, with a space or with nothing in
place of each of them, would change which `;` the line rule ignores: in
`accDescr {style`, U+2028, and `:#x;`, a space would let the rule ignore the
`;`. An `end` that moves to a line of its own, and what follows it, do not
belong to that line.

[test: flowchart: prints U+2028 after the `{` as a space on a line with an
ignored `;`] [test: swimlane: prints U+2028 after the `{` as a space on a line
with an ignored `;`] [test: flowchart: prints U+2029 after the `{` as a space on
a line with an ignored `;`] [test: flowchart: prints U+2028 after the `{` as a
space with a space after the ignored `;`] [test: flowchart: prints U+2028 after
the `{` as a space without an ignored `;`] [test: flowchart: keeps U+2028 after
the `{` on a line that a space would change] [test: flowchart: keeps U+2028
after the `{` on a line that is not split] [test: flowchart: keeps U+2028 after
the `{` before spaces around an arrow] [test: flowchart: reads the line of the
`{` only up to an `end` that moves]

A `;` that separates statements and that only closed directives follow on its
line is dropped too, and the directives stay, with one space before them where
they end the line (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)):
`B --> C; %%{init: {}}%%` is printed `B --> C %%{init: {}}%%`. So is a run of
`;` that only spaces and tabs part, where the line rule ignores its last one and
no other `;` stands before it on the line: `A[style:#x];; %%{x}%%` is printed
`A[style:#x] %%{x}%%`. A `;` inside a directive is not counted beside such a
run, since directives are removed before the line rule is applied. It stays
where the text without it is rejected or draws something else, since mermaid.js
then reads the whitespace before the directive: after a `class`, `click`, or
`linkStyle` statement, and at the end of the line of a `subgraph` with a title
in brackets or with a name of one word and no title. A directive between the
statement and that `;` does not change this, as in
`class A c%%{x}%%; %%{init: {}}%%`. It also stays after a statement or name that
ends in one of the words of [Statements one per line](#statements-one-per-line)
after which a `;` keeps its line together, as in
`A --> accDescr; %%{init: {}}%%`.

[fixture: semicolons/before-trailing-directive] [fixture:
semicolons/touching-directive-dropped] [fixture:
subgraph-header/blocks-touching-name-semicolon-dropped] [fixture:
semicolons/before-directive-after-node-and-link-dropped] [fixture:
semicolons/before-directive-after-style-and-class-definition-dropped] [fixture:
semicolons/before-directive-after-class-kept] [fixture:
semicolons/before-directive-after-directive-kept] [fixture:
semicolons/before-directive-after-click-kept] [fixture:
semicolons/before-directive-after-link-style-kept] [fixture:
semicolons/before-directive-after-default-link-style-kept] [fixture:
semicolons/before-directive-after-default-link-style-with-styles-kept] [fixture:
semicolons/before-directive-after-subgraph-name-kept] [fixture:
semicolons/before-directive-after-subgraph-words-dropped] [fixture:
semicolons/before-directive-after-word-kept] [fixture:
semicolons/before-directive-after-description-block-dropped] [fixture:
semicolons/closing-semicolons-before-directive-dropped] [fixture:
semicolons/closing-semicolons-apart-before-directive-dropped] [fixture:
semicolons/closing-semicolons-before-directive-after-click-kept] [fixture:
semicolons/closing-semicolons-after-earlier-semicolon-kept] [fixture:
semicolons/closing-semicolons-before-directive-with-semicolon-dropped] [fixture:
semicolons/closing-semicolons-after-directive-dropped] [fixture:
semicolons/before-directive-after-block-end-and-directive-dropped]

Where a directive that is not closed, with one word after its name, stands alone
on its line outside a subgraph, the `;` that follows it is dropped, as in
`%%{wrap foo;`: the directive then also takes the line break and the whitespace
after it, and every version that counts draws the two the same.

[fixture: semicolons/unclosed-directive-alone-dropped] [fixture:
semicolons/swimlane-unclosed-directive-alone-dropped]

A `;` after any other directive that is not closed is printed as written, in a
flowchart and in a swimlane diagram (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Without the
`;`, what the statement before the directive takes changes in one of three ways.
After a word argument, as in `%%{wrap foo;`, the next line goes on the
statement. Where no word follows the name, as in `%%{wrap;`, and a word
character follows the whitespace, what follows the next word goes on it. At the
end of the text, the value that the statement ends with (a title, a description,
or a style) ends at the directive, without the `;`. The text is drawn
differently, or is rejected, in every version that counts, in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red %%{wrap foo;`, `style A fill:#f00 %%{wrap foo;`,
  `classDef c fill:red %%{wrap foo;`, and `classDef c fill:#f00 %%{wrap foo;`,
  each before a line that holds a statement.

  [fixture: semicolons/unclosed-directive-argument-style-before-line-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-style-before-line-kept]

- `accTitle: t %%{wrap foo;`, `subgraph S %%{wrap foo;`, and
  `direction LR %%{wrap foo;` in a subgraph, each before a line that holds a
  statement.

  [fixture:
  semicolons/unclosed-directive-argument-title-subgraph-direction-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-title-subgraph-direction-kept]

- `linkStyle 0 stroke:red %%{wrap foo;` and
  `linkStyle default stroke:red %%{wrap foo;`, each before a line that holds a
  statement.

  [fixture: semicolons/unclosed-directive-link-style-kept] [fixture:
  semicolons/swimlane-unclosed-directive-link-style-kept]

- `N %%{wrap foo;` and `N-->M %%{wrap foo;`, each before a line that holds a
  statement.

  [fixture:
  semicolons/unclosed-directive-argument-node-and-edge-before-line-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-node-and-edge-before-line-kept]

- `N[x] %%{wrap foo;`, `N & M %%{wrap foo;`, `N-->|x|M %%{wrap foo;`, and
  `accDescr: t %%{wrap foo;`, each before a line that holds a statement, and
  `class A c%%{wrap foo;`, `click A call cb()%%{wrap foo;`, and
  `click A "http://x"%%{wrap foo;`, with no whitespace before the directive,
  each before a line that holds a statement.

  [fixture:
  semicolons/unclosed-directive-argument-other-statements-before-line-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-other-statements-before-line-kept]

- `style A fill:red%%{wrap foo;`, `classDef c fill:#f00%%{wrap foo;`,
  `linkStyle 0 stroke:red%%{wrap foo;`, `accTitle: t%%{wrap foo;`,
  `subgraph S%%{wrap foo;`, `direction LR%%{wrap foo;`, `N%%{wrap foo;`, and
  `N-->M%%{wrap foo;`, with no whitespace before the directive, each before a
  line that holds a statement.

  [fixture: semicolons/unclosed-directive-argument-touching-before-line-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-touching-before-line-kept]

- `accTitle: t %%{wrap foo;` and `accDescr: t %%{wrap foo;`, each at the end of
  the text: with the `;`, the title or the description is `t ;`, and without it
  `t`.

  [fixture: semicolons/unclosed-directive-argument-title-at-end-kept] [fixture:
  semicolons/unclosed-directive-argument-description-at-end-kept] [fixture:
  semicolons/swimlane-unclosed-directive-argument-title-at-end-kept] [fixture:
  semicolons/swimlane-unclosed-directive-argument-description-at-end-kept]

- `style A fill:red %%{wrap;`, `classDef c fill:#f00%%{wrap;`,
  `linkStyle 0 stroke:red %%{wrap;`, `accTitle: t %%{wrap;`, `N %%{wrap;`, and
  `N-->M %%{wrap;`, each before the lines `C` and `D`, and
  `style A fill:red %%{wrap;` before the line `C-->D`.

  [fixture: semicolons/unclosed-directive-no-argument-style-before-text-kept]
  [fixture:
  semicolons/unclosed-directive-no-argument-class-def-before-text-kept]
  [fixture:
  semicolons/unclosed-directive-no-argument-link-style-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-title-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-node-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-edge-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-style-before-words-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-style-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-class-def-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-link-style-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-title-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-node-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-edge-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-style-before-words-kept]

In some of the versions that count, the text without the `;` is drawn
differently, or is rejected, in these forms of a node with a data block (a
version that rejects both forms shows no difference):

- `N@{ shape: rect }%%{wrap foo;`, with no whitespace before the directive,
  before a line that holds a statement, in every version that counts for a
  swimlane diagram and in every version that counts for a flowchart except
  10.9.8, which rejects both forms.

  [fixture:
  semicolons/unclosed-directive-argument-data-block-touching-before-line-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-data-block-touching-before-line-kept]

- `N@{ shape: rect } %%{wrap foo;`, before a line that holds a statement, in
  12.3.0.

  [fixture: semicolons/unclosed-directive-argument-data-block-before-line-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-argument-data-block-before-line-kept]

- `N@{ shape: rect } %%{wrap;`, before the lines `C` and `D`, in every version
  that counts for a swimlane diagram and in every version that counts for a
  flowchart except 10.9.8, which rejects both forms.

  [fixture:
  semicolons/unclosed-directive-no-argument-data-block-before-text-kept]
  [fixture:
  semicolons/swimlane-unclosed-directive-no-argument-data-block-before-text-kept]

The `;` after a directive that is not closed is printed as written in these
forms too, where the directive takes the same text with the `;` and without it:
`style A fill:red %%{wrap foo;` at the end of the text,
`style A fill:red %%{wrap;` at the end of the text or before one word, and a
directive with a free-text argument: `linkStyle 0 stroke:red %%{init: {}  ;` at
the end of the text and `A %%{init: {}  ;` before a line that holds a statement.
An ignored `;` next to another `;` is printed as written too, except at the end
of a line, as follows.

Where only `;`s and whitespace other than U+2028 and U+2029 follow to the end of
the line, all of them are dropped, the one that the line rule ignores among
them: `A[style:#x];;` is printed `A[style:#x]`. The end of the line ends the
statement as the `;` did, and where the line holds no other `;`, the rule then
ignores none. They are dropped on a line with a `;` in a text too, also where
that line is split: `A[x;]; B[style:#x];;;` is printed `A[x;]` and
`B[style:#x]`. In a subgraph of a diagram that also has `subgraph ";"`, one of
them that is a statement of its own stays, as said above: there,
`B[style:#x];;;` is printed `B[style:#x]` and `;`. They stay too where the rule
would then ignore another `;`: one in a text, as in `B[style:#x] --> A[x;];;`,
or one before them on the line that stays before a directive, as in
`click A "https://style:#x"; %%{init: {}}%% ;`.

[fixture: semicolons/run-in-a-subgraph-keeps-its-member] [fixture:
semicolons/run-at-line-end-dropped] [fixture:
semicolons/run-after-a-text-semicolon-dropped] [fixture:
semicolons/run-at-the-end-of-a-split-line-dropped] [fixture:
semicolons/run-read-otherwise-without-it-kept] [fixture:
semicolons/run-with-blanks-at-line-end-dropped] [fixture:
semicolons/before-directive-and-ignored-after-click-kept]

[fixture: semicolons/unclosed-directive-argument-style-at-end-kept] [fixture:
semicolons/unclosed-directive-no-argument-at-end-kept] [fixture:
semicolons/unclosed-directive-no-argument-before-word-kept] [fixture:
semicolons/unclosed-free-text-directive-kept] [fixture:
semicolons/unclosed-free-text-directive-before-line-kept] [fixture:
semicolons/swimlane-unclosed-directive-argument-style-at-end-kept] [fixture:
semicolons/swimlane-unclosed-directive-no-argument-at-end-kept] [fixture:
semicolons/swimlane-unclosed-directive-no-argument-before-word-kept] [fixture:
semicolons/swimlane-unclosed-free-text-directive-kept] [fixture:
semicolons/swimlane-unclosed-free-text-directive-before-line-kept] [fixture:
statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept] [corpus
fixture: flowchart/ignored-semicolon-after-directive-1abc682b]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends). The text
without the `;` is drawn differently in these forms, in the versions that each
form names (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red;`, U+2028 or U+2029, and a statement on the same line, in
  every version that counts.

  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 before a
  statement on the same line] [test: style semicolons: swimlane, a `;` and
  U+2028 or U+2029 before a statement on the same line]

- `style A fill:red;`, U+2028 or U+2029, and then the end of a line, the end of
  the text, or a `;`, in a flowchart diagram, in 10.9.8.

  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 after a `style`
  at the end of a line and before a `;`] [test: style semicolons: flowchart
  style, U+2028 at the end of the text] [test: style semicolons: flowchart
  style, U+2029 at the end of the text]

- `linkStyle 0 stroke:red;`, U+2028 or U+2029, and then the end of a line, the
  end of the text, a statement on the same line, or a `;`, in every version that
  counts.

  [test: style semicolons: flowchart linkStyle, a `;` and U+2028 or U+2029 at
  the end of a line, before a statement on the same line, and before a `;`]
  [test: style semicolons: flowchart linkStyle, U+2028 at the end of the text]
  [test: style semicolons: flowchart linkStyle, U+2029 at the end of the text]
  [test: style semicolons: swimlane linkStyle, a `;` and U+2028 or U+2029 at the
  end of a line, before a statement on the same line, and before a `;`] [test:
  style semicolons: swimlane linkStyle, U+2028 at the end of the text] [test:
  style semicolons: swimlane linkStyle, U+2029 at the end of the text]

- `classDef c fill:red;`, U+2028 or U+2029, and then the end of a line or the
  end of the text, a statement on the same line, or a `;`, also where a node has
  the class `c` before the `classDef`, in every version that counts.

  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 after a
  `classDef` at the end of a line, before a statement on the same line, and
  before a `;`] [test: style semicolons: swimlane, a `;` and U+2028 or U+2029
  after a `classDef` at the end of a line, before a statement on the same line,
  and before a `;`] [test: style semicolons: flowchart, a `;` and U+2028 or
  U+2029 after a `classDef` of a class that a node has] [test: style semicolons:
  swimlane, a `;` and U+2028 or U+2029 after a `classDef` of a class that a node
  has] [test: style semicolons: flowchart classDef, U+2028 at the end of the
  text] [test: style semicolons: flowchart classDef, U+2029 at the end of the
  text] [test: style semicolons: flowchart classDef with a class on a node,
  U+2028 at the end of the text] [test: style semicolons: flowchart classDef
  with a class on a node, U+2029 at the end of the text] [test: style
  semicolons: swimlane classDef, U+2028 at the end of the text] [test: style
  semicolons: swimlane classDef, U+2029 at the end of the text] [test: style
  semicolons: swimlane classDef with a class on a node, U+2028 at the end of the
  text] [test: style semicolons: swimlane classDef with a class on a node,
  U+2029 at the end of the text]

A `;` that the line rule ignores and that ends the statement right before the
U+2028 or U+2029 is dropped where no comment line follows the character (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)); any other `;`
there is printed as written.

[corpus fixture: flowchart/style-line-separator-semicolon-2a0f3253]

A `style` or `classDef` line of this kind is printed as written from the start
of its statement, so only the indentation before the statement changes.

[test: a `classDef` line with a `;`, U+2028, and a `;`] [test: a `style` line
with a `;`, U+2029, and a `;`] [fixture:
statements-one-per-line/compat-unclosed-directive-semicolon-kept] [fixture:
statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]
[fixture: semicolons/kept-after-unclosed-directive] [fixture:
semicolons/ignored-next-to-another-kept]

The whitespace between a `:` and a later `#` of a line that holds `style` or
`classDef` before the `:` and a `;` after the `#` keeps whether it is there: the
line rule ignores the last `;` of a line only when no whitespace lies between
them, so dropping or writing whitespace there, as around an arrow in
`A[style:]-->B[# z;y]`, changes the drawing in some of the versions that count
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons/style-line-gap-between-colon-and-hash-kept]

Where whitespace is there, it is printed as one space, as anywhere else, since
the rule asks only whether some is there and not how much:
`A[style: ]-->B[#z;y]` stays, and `C[style:]   -->   D[#z;y]` becomes
`C[style:] --> D[#z;y]`. An existing gap of spaces and tabs beside the link has
the one-space width of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`x = a   +   b;` as `x = a + b;`.

[fixture: semicolons/style-line-space-between-colon-and-hash-kept] [fixture:
semicolons/style-line-spaces-between-colon-and-hash-become-one]

No space is written before an `end` that stays on its line where mermaid.js
would read the line otherwise with one: `B["style:"];end;C[#x;]` stays as
written, since with the space the line rule would not ignore the `;` after `#x`,
and `#x;` would be read as an entity. So does an `end` after a directive or an
empty description block, as in `;%%{x}%%end` and `;accDescr{}end`, each of the
two in `;end;end;`, and the `end` of a swimlane diagram. Where the rule does not
read the line, the space is written: `A-->click;B["a:"];end;C[#x;]` is printed
`A --> click;B["a:"]; end;C[#x;]`.

[fixture: semicolons/end-before-an-entity-kept-against-text] [fixture:
semicolons/two-ends-before-an-entity-kept-against-text] [fixture:
semicolons/end-after-a-directive-kept-against-it] [fixture:
semicolons/end-after-an-empty-description-block-kept-against-it] [fixture:
semicolons/end-before-a-directive-kept-against-text] [fixture:
semicolons/swimlane-end-before-an-entity-kept-against-text] [fixture:
semicolons/end-spaced-on-a-line-the-rule-does-not-read]

Where a line is printed as written up to an `end` that stays on it, the
whitespace written before that `end` stays and no space is added to it: after
`subgraph P` and `A;%%outer;subgraph O;subgraph I`, the line
`B["style:#x"];;end; end; subgraph Q` keeps its one space. Where nothing is
written there and the line is read the same with a space, one is added:
`B["style:#x"];;end;end; subgraph Q` is printed
`B["style:#x"];;end; end; subgraph Q`. None is added on a line that keeps its
tokens as written because a text starts with `%%` on it (see
[Statements one per line](#statements-one-per-line)): `A;%%x;end;B` stays.

[fixture: semicolons/no-space-added-to-a-written-space-before-end] [fixture:
semicolons/written-spaces-before-end-kept] [fixture:
semicolons/space-added-where-a-written-end-has-none] [fixture:
semicolons/no-space-added-after-a-written-directive-space-before-end] [fixture:
semicolons/space-added-after-a-written-directive-before-end] [fixture:
semicolons/no-space-added-after-a-written-empty-description-block] [fixture:
semicolons/swimlane-no-space-added-to-a-written-space-before-end] [fixture:
semicolons/no-space-added-on-a-line-with-a-percent-text]

After a `;` that the rule ignores, the spaces and tabs before that `end` become
one space where the text kept as written before it holds a `style`, `classDef`,
or `linkStyle` statement of the subgraph that the `end` closes: after
`subgraph P` and `A;%%outer;subgraph O;style Z fill:red;subgraph I`, the line
`B["style:#x"];;end;  end subgraph Q` is printed
`B["style:#x"];;end; end subgraph Q`.

[fixture: semicolons/spaces-before-end-after-a-written-style-become-one]

A `;` that the rule ignores at the end of the line is dropped, and the line that
is printed has no `;` for the rule to read, so its whitespace is formatted as
anywhere else. A link still stands between two things after the ignored final
`;` is dropped, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs on each side of it.

[fixture: semicolons/style-line-dropped-semicolon-formats-the-gap]

Input
([semicolons/removed-input.mmd](../tests/fixtures/flowchart/semicolons/removed-input.mmd)):

```mmd
flowchart LR;
  A --> B;
  B --> C;;
  ;
```

Output
([semicolons/removed-output.mmd](../tests/fixtures/flowchart/semicolons/removed-output.mmd)):

```mmd
flowchart LR
  A --> B
  B --> C
```

A `;` that ends a statement is dropped also where the line rule of mermaid.js
ignores it, as the `;` after a CSS color does in a `style` statement: mermaid.js
removes that `;` from the text, so dropping it changes nothing.

[fixture: semicolons/ignored-removed-other-statements]

Input
([semicolons/ignored-removed-input.mmd](../tests/fixtures/flowchart/semicolons/ignored-removed-input.mmd)):

```mmd
flowchart LR
A-->B
style A fill:#f00;
classDef c fill:#fff,stroke:#333;
style B   fill:#0f0 ;
```

Output
([semicolons/ignored-removed-output.mmd](../tests/fixtures/flowchart/semicolons/ignored-removed-output.mmd)):

```mmd
flowchart LR
  A --> B
  style A fill: #f00
  classDef c fill: #fff, stroke: #333
  style B fill: #0f0
```

Input
([semicolons/kept-in-subgraph-input.mmd](../tests/fixtures/flowchart/semicolons/kept-in-subgraph-input.mmd)):

```mmd
flowchart LR
  subgraph outer
    subgraph inner
      A;;
    end;
  end
subgraph ";"
end
```

Output
([semicolons/kept-in-subgraph-output.mmd](../tests/fixtures/flowchart/semicolons/kept-in-subgraph-output.mmd)):

```mmd
flowchart LR
  subgraph outer
    subgraph inner
      A
      ;
    end
    ;
  end
  subgraph ";"
  end
```

Input
([semicolons/ignored-in-statement-kept-input.mmd](../tests/fixtures/flowchart/semicolons/ignored-in-statement-kept-input.mmd)):

```mmd
flowchart LR
A[style:#x] e;@-->B
```

Output
([semicolons/ignored-in-statement-kept-output.mmd](../tests/fixtures/flowchart/semicolons/ignored-in-statement-kept-output.mmd)):

```mmd
flowchart LR
  A[style:#x] e;@--> B
```

Input
([semicolons/kept-before-items-input.mmd](../tests/fixtures/flowchart/semicolons/kept-before-items-input.mmd)):

```mmd
flowchart LR
A
B
class A c; %%{init: {}}%%
C; D
```

Output
([semicolons/kept-before-items-output.mmd](../tests/fixtures/flowchart/semicolons/kept-before-items-output.mmd)):

```mmd
flowchart LR
  A
  B
  class A c; %%{init: {}}%%
  C
  D
```

A `;` that the line rule ignores, between two tokens of a statement or between
two statements on a line, is read as not there, so the whitespace around it
follows the ordinary rule of the gap as if it were absent. Where the gap has one
space, the `;` stands against the token before it and one space follows it,
where whitespace was written around it (a space, a tab, a no-break space, a form
feed, U+3000, or another whitespace character that is no U+2028 or U+2029);
where the gap has none, the `;` touches both tokens; where the gap lies before
an edge id that starts as an arrow does, one space follows where whitespace was
written anywhere in the gap, and none where it was not, as
[Arrow spacing](#arrow-spacing) says. After the closing bracket of a shape, the
gap before an edge id has one space, as [Arrow spacing](#arrow-spacing) says:
`A[style:#x];e1@-->B` is printed `A[style:#x]; e1@--> B`. The whitespace of a
gap that lies inside the stretch that the rule reads, of a gap that holds a
U+2028 or U+2029, and of the gap right after the keyword of the diagram stays as
written, because diagram detection reads the text before the `;` is removed
(`cynefin-beta ;complex` is detected, `cynefin-beta; complex` is not). The
stretch that the rule reads runs from the first `:` after `style` to the last
`#` before the last `;` of the line, so the gaps around the arrow of
`A[style]   -->   B[:#x;y]` stand outside it and are printed like any other gap.
On a line that is printed as written, such as one where a `;` and a statement
follow a U+2028 or U+2029 that follows an ignored `;`, they stay as written too.
A `;` that stays at the end of a line, before a directive, keeps whether
whitespace stands before it, as one space.

[fixture: semicolons/ignored-semicolon-before-edge-id-touching] [fixture:
semicolons/ignored-semicolon-before-edge-id-spaced] [fixture:
semicolons/before-trailing-directive-spaced] [test: U+2028 after a `;` before an
edge id] [test: U+2028 after a `;` and a space before an edge id] [test: U+2029
after a `;` before an edge id] [test: U+2029 after a `;` and a space before an
edge id] [test: A no-break space before an ignored `;` before an edge id after a
node] [test: A no-break space after an ignored `;` before an edge id after a
node] [test: A no-break space on both sides of an ignored `;` before an edge id
after a node] [test: U+3000 before an ignored `;` before an edge id after a
node] [test: U+3000 after an ignored `;` before an edge id after a node] [test:
U+3000 on both sides of an ignored `;` before an edge id after a node] [test: A
form feed before an ignored `;` before an edge id after a node] [test: A form
feed after an ignored `;` before an edge id after a node] [test: A form feed on
both sides of an ignored `;` before an edge id after a node] [test: U+2028
before an ignored `;` before an edge id after a node] [test: U+2028 after an
ignored `;` before an edge id after a node] [test: U+2029 before an ignored `;`
before an edge id after a node] [test: U+2029 after an ignored `;` before an
edge id after a node] [test: A no-break space after a `;` before a directive at
the end of a line] [test: U+3000 after a `;` before a directive at the end of a
line] [test: A form feed after a `;` before a directive at the end of a line]

A `;` that ends a `style` or `classDef` statement and stands after a U+2028 or
U+2029 that follows the statement on its line, with only whitespace and line
feeds between them, stays where a comment line follows its line, for the reason
given for an ER diagram (see
[Semicolons at the end of a style statement](./er.md#semicolons-at-the-end-of-a-style-statement)):
the statement reads through line feeds, so without the `;` it goes on after the
comment line and takes the statement after it. Directive lines between the `;`
and the comment line are removed with it, so they change nothing. Where the end
of the text follows the comment line, the `;` stays only where whitespace that
is no space or tab stands between the character and the `;` before the next line
feed. Where the end of the text or a statement follows without a comment line,
the `;` is dropped. A character that stands after a line feed that follows the
statement does not belong to it, since the line feed ended the statement, and
the `;` is dropped there too.

[fixture: semicolons/style-terminator-comment-and-directive-controls] [test:
flowchart LF before terminator and comments] [test: swimlane LF before
terminator and comments] [test: flowchart directive before a comment on the same
line] [test: flowchart directive line before a comment line] [test: swimlane
directive before a comment on the same line] [test: flowchart directive, direct,
NBSP and bare percent controls] [test: flowchart comment at EOF control] [test:
swimlane directive, direct and NBSP controls] [test: swimlane comment at EOF
control] [test: flowchart a line feed before U+2028 ended the style, so the
terminator is dropped] [test: swimlane a line feed before U+2028 ended the
style, so the terminator is dropped] [test: flowchart whitespace after a line
feed after U+2028 is no text of the style] [test: flowchart whitespace after
U+2028 on the line of the style keeps the terminator before a comment line at
the end of the text]

### Blank lines

A run of empty lines becomes one empty line, as Prettier does for code.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints `a();`, three empty lines, and `b();` with one empty line between the
statements.

[fixture: blank-lines/single-kept] [fixture: blank-lines/whitespace-only-lines]
[fixture: blank-lines/around-comment-lines] [fixture:
blank-lines/around-directive-lines]

The empty lines inside a statement go with the line breaks that are joined (see
[Multi-line statements](#multi-line-statements)): `A -->`, two empty lines, and
`B` are printed as `A --> B`. Where a line break between the parts of a
statement stays, as beside a comment line or a directive on a line of its own, a
run of empty lines there becomes one, and so does one in the text of an
`accDescr` block. A statement that is printed as written keeps its empty lines,
and so does a description inside a subgraph that is a name of the diagram (see
[Description blocks inside a subgraph or a flow](./compatibility.md#description-blocks-inside-a-subgraph-or-a-flow)).

[fixture: blank-lines/inside-multi-line-statement] [fixture:
blank-lines/inside-multi-line-statement-beside-comment-line] [fixture:
blank-lines/inside-multi-line-statement-beside-directive-line] [fixture:
blank-lines/inside-values-kept] [fixture: blank-lines/inside-text-kept]
[fixture: blank-lines/inside-statement-as-written-kept] [fixture:
blank-lines/inside-subgraph-description]

Empty lines at the start and the end of the text, and at the start and the end
of a subgraph, are dropped. These boundaries follow
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier removes the
empty lines at the start and the end of a block and leaves one line break at the
end of the text.

[fixture: blank-lines/after-comment-before-header] [fixture:
blank-lines/after-frontmatter]

Empty lines inside the text of a value written over lines, such as a label, are
part of it and are kept, except in an `accDescr` block outside a subgraph. The
figure changes with them: `A["x\n\n\n y"]` is drawn differently from
`A["x\n\n y"]`.

[fixture: blank-lines/inside-values-kept]

The text ends with exactly one line break. Prettier ends a file with one line
break, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that
line break.

[fixture: blank-lines/header-only-without-line-break]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/flowchart/blank-lines/collapsed-input.mmd)):

```mmd


flowchart LR


  A --> B



  B --> C
  subgraph S

    C

  end


```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/flowchart/blank-lines/collapsed-output.mmd)):

```mmd
flowchart LR
  A --> B

  B --> C
  subgraph S
    C
  end
```

### Whitespace between tokens

A call argument that holds only a `;` that the line rule ignores is an empty
one, and is spaced as one (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)):
`click A call f(style:#x, ; ,b)` is printed `click A call f(style:#x, ;, b)`,
and `f(style:#x, ; )` is printed `f(style:#x,;)`, with the `;` where it stands.

[fixture: whitespace-between-tokens/call-blank-ignored-part] [fixture:
whitespace-between-tokens/call-blank-ignored-last-part] [fixture:
whitespace-between-tokens/call-blank-ignored-first-part] [fixture:
whitespace-between-tokens/callback-arguments-comment-lines-blank-part-formatted]

Within a line, a run of spaces and tabs between two tokens becomes one space, so
that a line has one form whoever wrote it, and tokens that touch keep touching,
except where a rule below says otherwise (Arrow spacing): mermaid.js reads some
tokens only when they touch, as `A@{ shape: rect }`, which gives the vertex `A`
the shape `rect`, while `A @{ shape: rect }`, with whitespace before the `@{`,
is rejected, and a rule that wrote a space between touching tokens would need an
exception for every such place. Where whitespace already separates `&` from both
vertices, `&` stands between two things;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space on
each side for spaces and tabs. A `&` that touches a vertex stays touching, since
`A&B` is one vertex and `A & B` two, which every version that counts draws
differently, with either layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: arrow-spacing/ampersand-spacing-kept] [fixture:
whitespace-between-tokens/compat-empty-description-block-own-line] [fixture:
whitespace-between-tokens/header-and-tabs-collapsed] [corpus fixture:
flowchart/gram-data-shape-known] [corpus fixture:
flowchart/gram-data-space-before]

A `:::` touches the vertex before it and the class after it (`A:::c`), in a
swimlane diagram too: the class is a part of how the statement names one vertex,
a colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)).

[fixture: whitespace-between-tokens/class-marker-touching-kept] [fixture:
whitespace-between-tokens/class-marker-touching-kept-swimlane]

The title of a subgraph, and the name that becomes its title, keep the runs of
spaces and tabs between their words: some of the versions of mermaid.js that
count draw the runs when a long title wraps, and the formatter does not know the
width at which it wraps. This applies to an empty subgraph too, to a markdown
string, to a subgraph with a data block (the id of a subgraph named by a string
is the text between the quotes, without the whitespace at its ends, and for a
markdown string the text between its backquotes: `subgraph "S"` and
`subgraph " S "` have the id `S`), and to a diagram that draws lanes (a
`swimlane-beta` diagram, or one whose settings give the layout `swimlane`),
whose settings
[set `flowchart.htmlLabels` to false](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
or whose frontmatter or directives declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
where the runs between the words are drawn too (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A run at an end of a title, which every version that counts draws the same as
one space in each of them, is printed as one space, and in a markdown string the
ends are those inside its backquotes (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
The `classDef`, `style`, `linkStyle`, and `linkStyle default` of the flowchart
reach no title, whatever they spell.

[fixture: subgraph-header/long-title-with-member-runs-kept] [fixture:
subgraph-header/title-end-runs-collapsed] [fixture:
subgraph-header/long-empty-title-runs-kept] [fixture:
whitespace-between-tokens/subgraph-name-runs-kept] [fixture:
subgraph-header/markdown-title-runs-kept] [fixture:
subgraph-header/collapsed-title-runs-kept] [fixture:
flowchart/subgraph-header/id-directive-in-data-target-kept] [fixture:
subgraph-header/collapsed-quoted-name-title-runs-kept] [fixture:
subgraph-header/collapsed-markdown-name-title-runs-kept] [fixture:
subgraph-header/collapsed-spaced-name-title-runs-kept] [fixture:
subgraph-header/collapsed-generated-id-title-runs-kept] [fixture:
subgraph-header/swimlane-title-runs-kept] [fixture:
subgraph-header/layout-swimlane-title-runs-kept] [fixture:
subgraph-header/html-labels-title-runs-kept] [fixture:
subgraph-header/white-space-theme-css-title-runs-kept] [fixture:
subgraph-header/markdown-title-end-runs-collapsed] [fixture:
subgraph-header/markdown-name-end-runs-collapsed] [fixture:
subgraph-header/data-block-title-end-runs-collapsed] [fixture:
subgraph-header/data-block-name-end-runs-collapsed] [fixture:
subgraph-header/swimlane-title-end-runs-collapsed] [fixture:
subgraph-header/swimlane-name-end-runs-collapsed] [fixture:
subgraph-header/white-space-classdef-title-end-runs-collapsed] [fixture:
subgraph-header/white-space-style-title-end-runs-collapsed] [fixture:
subgraph-header/white-space-linkstyle-title-end-runs-collapsed] [fixture:
subgraph-header/white-space-default-linkstyle-title-end-runs-collapsed]
[fixture: subgraph-header/white-space-theme-css-title-end-runs-collapsed]
[fixture:
subgraph-header/flowchart-key-layout-swimlane-title-end-runs-collapsed]
[fixture:
subgraph-header/agentflow-key-layout-swimlane-title-end-runs-collapsed]
[fixture: subgraph-header/uppercase-layout-swimlane-title-end-runs-collapsed]
[fixture: subgraph-header/swimlane-word-in-comment-title-end-runs-collapsed]

In a `style`, `classDef`, or `linkStyle` statement, each style has no whitespace
before the colon of its key and one space after it where the value is not empty.
A style property gives a name its value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the colon of a
key, for spaces and tabs, no whitespace before it and one space after it when
the value is nonempty. Where the value is empty, nothing but the `,` or the end
of the line follows the `:`, and rule 1 puts no spaces or tabs before either, as
Prettier prints `a{color: ;}` in CSS with `color:;`. The `,` between styles has
no whitespace before it and one space after it, as Prettier prints the comma of
`f(a,b)` as `f(a, b);`
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs): `style A fill :#f00,stroke:  #333` is printed
`style A fill: #f00, stroke: #333`. A `,` that a string holds, except in the
`style` of a swimlane diagram, or that a comment that is not closed holds is the
exception: the whitespace around it stays as written (see below).

[fixture: whitespace-between-tokens/style-colon-spaced] [fixture:
whitespace-between-tokens/style-colon-empty-value-kept] [fixture:
whitespace-between-tokens/style-comma-before-dropped]

A `,` that a single-quoted string holds is a character of the string, and the
whitespace around it stays as written, before the `,` and after it:
`classDef k content:'a ,  b'` is printed `classDef k content: 'a ,  b'`. This is
so in the `style` of a flowchart diagram and in the `classDef` and the
`linkStyle` of a flowchart and of a swimlane diagram. mermaid.js draws such a
`,` as `;` in the `style` attribute of a link, and of a node in 10.9.8, and as
` !important;` in the style sheet of a `classDef`, with the whitespace around it
as written, so the other form, `classDef k content: 'a, b'`, draws the string
differently: in a `classDef` and a `linkStyle` in every version that counts, and
in a `style` in 10.9.8, where 11.7.0 and later take the whitespace at the ends
of each style away (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The `style` of a swimlane diagram draws both forms the same in every version
that counts, so it is printed as around any other `,`:
`style A content:'a ,  b'` is printed `style A content: 'a, b'` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/style-string-comma-kept] [fixture:
whitespace-between-tokens/class-def-string-comma-kept] [fixture:
whitespace-between-tokens/link-style-string-comma-kept] [fixture:
whitespace-between-tokens/link-style-default-string-comma-kept] [fixture:
whitespace-between-tokens/swimlane-class-def-string-comma-kept] [fixture:
whitespace-between-tokens/swimlane-link-style-string-comma-kept] [fixture:
whitespace-between-tokens/swimlane-style-string-comma-spaced]

In these statements, a string ends at the next `'` that no backslash escapes,
and one that is not closed runs to the end of the style. A `,` that stands
before the end of the string is a character of it: `style A content:'a\',  b'`
and `style A content:'a ,  b ,  c'` are printed with the string as written, and
so is `classDef k content: 'a ,  b`, which is not closed. A `,` after the end of
the string is printed as around any other `,`: in `style A content:'a\\',  b:c`
two backslashes and a quote end the string, and the style is printed
`style A content: 'a\\', b: c`; and
`style A opacity  :  1 ,  content:'a ,  b' ,  stroke-width  :  1` is printed
`style A opacity: 1, content: 'a ,  b', stroke-width: 1`. A run of spaces and
tabs after the end of the string stands between two words of the style, so it is
printed as one space, as any other run between words:
`style A content:'a ,  b'   x   y` is printed `style A content: 'a ,  b' x y`,
and in the `style` of a swimlane diagram `style A content:'a ,  b'   x   y` is
printed `style A content: 'a, b' x y` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A run of spaces and tabs inside the string, away from the `,`, stays as written
in that `style` too, as every run inside a string does (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`style A content:'a ,  b   c'   x   y` is printed
`style A content: 'a, b   c' x y`. A `;` that ends the statement and the
statements after a `;` on its line are no part of the string, and neither is a
`%% c` after the last style, which is part of that style. The `;` that follows a
string that is not closed ends the statement as well, in a `style`, a
`classDef`, and a `linkStyle`, with link numbers or with `default`:
`style A content:'a ,  b';` is printed `style A content: 'a ,  b'`,
`style A content:'a ,  b' %% c` is printed `style A content: 'a ,  b' %% c`, and
`classDef k content: 'a ,  b;` is printed `classDef k content: 'a ,  b`.

[fixture: whitespace-between-tokens/string-end-kept] [fixture:
whitespace-between-tokens/string-unclosed-kept] [fixture:
whitespace-between-tokens/string-end-spaced] [fixture:
whitespace-between-tokens/comma-outside-string-spaced] [fixture:
whitespace-between-tokens/string-run-after-spaced] [fixture:
whitespace-between-tokens/string-comma-semicolon-and-comment-mark-kept]
[fixture: whitespace-between-tokens/style-link-style-string-unclosed-kept]
[fixture: whitespace-between-tokens/swimlane-string-end-kept] [fixture:
whitespace-between-tokens/swimlane-string-unclosed-kept] [fixture:
whitespace-between-tokens/swimlane-string-end-spaced] [fixture:
whitespace-between-tokens/swimlane-comma-outside-string-spaced] [fixture:
whitespace-between-tokens/swimlane-string-run-after-spaced] [fixture:
whitespace-between-tokens/swimlane-string-comma-semicolon-and-comment-mark-kept]
[fixture: whitespace-between-tokens/swimlane-style-string-run-after-spaced]
[fixture:
whitespace-between-tokens/swimlane-style-link-style-string-unclosed-kept]
[fixture: whitespace-between-tokens/swimlane-style-string-run-after-comma-kept]
[fixture:
whitespace-between-tokens/link-style-default-unclosed-string-and-comment-semicolon-kept]

The colon of a key in a style is the first `:` that no backslash escapes and no
string or comment holds: CSS reads `\:` as a character of a name, the text of a
string as characters of a value, and the text of a comment is no part of a
declaration (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
`style A fill\:red:blue` is printed `style A fill\:red: blue`,
`classDef k /*a:b*/fill:red` is printed `classDef k /*a:b*/fill: red`, and
`classDef k font-family:'a','c  :  d'` is printed
`classDef k font-family: 'a', 'c  :  d'`: Prettier prints a `:` inside a string
of CSS as written. A string that is not closed holds the rest of its style, as
CSS reads it (`style A font-family:'a  :  b` is printed
`style A font-family: 'a  :  b`, and `classDef k font-family:'a  :  b` is
printed `classDef k font-family: 'a  :  b`).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form of a
string that is not closed for spaces and tabs: Prettier rejects such a string
(`a { font-family: 'a:b }` is a syntax error in CSS), so it prints no form for
it, and it prints the whitespace around a `:` in the same string closed as
written (`'a  :  b'` stays). Closing the string therefore does not change the
whitespace around the `:` in it. In a flowchart and in a swimlane diagram, every
version that counts draws a `linkStyle` that holds an unclosed string opened
with `'`, and a `classDef` that holds it directly after the `:` of its key,
differently from the same text with the `:` of the string printed as the colon
of a key (`linkStyle 0 'a: b`, `classDef k font-family:'a: b`). In a flowchart,
some of the versions that count draw a `style` that holds an unclosed string
opened with `'`, and a `classDef` that holds it after another value, differently
(`style A font-family:'a: b`, `classDef k font-family:x,'a: b`) (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/style-colon-escaped-kept] [fixture:
whitespace-between-tokens/swimlane-style-colon-escaped-kept] [fixture:
whitespace-between-tokens/class-def-colon-in-comment-kept] [fixture:
whitespace-between-tokens/swimlane-style-colon-in-comment-kept] [fixture:
whitespace-between-tokens/style-colon-in-string-kept] [fixture:
whitespace-between-tokens/style-colon-in-open-string-kept] [fixture:
whitespace-between-tokens/swimlane-style-colon-in-string-kept] [fixture:
whitespace-between-tokens/swimlane-style-colon-in-open-string-kept] [fixture:
whitespace-between-tokens/class-def-colon-in-open-string-after-key-kept]
[fixture:
whitespace-between-tokens/swimlane-class-def-colon-in-open-string-after-key-kept]
[fixture:
whitespace-between-tokens/link-style-colon-in-open-string-after-value-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-string-after-value-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-string-without-key-kept]
[fixture:
whitespace-between-tokens/swimlane-link-style-colon-in-open-string-after-value-kept]

A `linkStyle` with link numbers keeps whether whitespace follows the `,` before
a style that starts with `fill`, a run of whitespace becoming one space; a style
that starts with `fill-opacity` counts, as mermaid.js reads only the start.
Where a numbered `linkStyle` has whitespace between a comma and a style starting
with `fill`, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
that gap one space for spaces and tabs, the ordinary width after a comma.

[fixture: whitespace-between-tokens/link-style-fill-after-comma-kept] [fixture:
whitespace-between-tokens/link-style-fill-opacity-after-comma-kept]

In a text that sets the look to `handDrawn`, a `linkStyle`, with link numbers or
`default`, keeps it for a style that starts with `stroke:` too, since adding
whitespace before `stroke:` changes the SVG in some of the versions that count
there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
with another look the figure is the same, and the one form is printed. A text of
which the formatter may miss a setting (frontmatter that it cannot load, or a
line that holds `%%}%%`) counts as one that sets it.

[fixture: whitespace-between-tokens/link-style-stroke-after-comma-spaced]
[fixture:
whitespace-between-tokens/link-style-stroke-after-comma-hand-drawn-kept]
[fixture:
whitespace-between-tokens/link-style-stroke-after-comma-unloaded-frontmatter-kept]
[fixture:
whitespace-between-tokens/link-style-stroke-after-comma-removed-line-kept]

The other styles of such a statement, and `linkStyle default`, use the one form.

[fixture: whitespace-between-tokens/link-style-other-after-comma-spaced]
[fixture: whitespace-between-tokens/link-style-default-after-comma-spaced]

In a `linkStyle` or a `classDef`, which can reach a link, a name that ends with
`stroke` keeps whether whitespace stands between it and the `:`, a run of
whitespace becoming one space, since mermaid.js looks for `stroke:` in the
styles of a link to colour its arrowheads.

[fixture: whitespace-between-tokens/link-style-stroke-before-colon-kept]
[fixture: whitespace-between-tokens/class-def-stroke-before-colon-kept]

A `style` styles a node, and uses the one form.

[fixture: whitespace-between-tokens/style-stroke-before-colon-spaced]

A `style` keeps whether whitespace stands before a style that starts with
`color:` or `text-align:`, and, for the first style of the statement, between
such a name and the `:`, a run of whitespace becoming one space, since a version
that counts puts a style that starts so in the style of the label of the node:
`style A color   :red,fill:#f00` is printed `style A color : red, fill: #f00`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The one-space width after a comma follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), which puts no
whitespace before a comma and one space after it for spaces and tabs. A style
with whitespace before it does not start so, with the gap or without it:
`style A fill:#f00, color :red` is printed `style A fill: #f00, color: red`. A
style that follows a `,` directly and has a gap before its `:` is printed so
too, with whitespace before it: `style A fill:#f00,color   :red` is printed
`style A fill: #f00, color: red`. In a `style` statement, mermaid.js reads no
label style from a `color` or `text-align` style with whitespace before it, with
or without the name-to-colon gap;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore gives its
key colon no preceding whitespace and one following space for spaces and tabs.
`style A fill:#f00,color:white` is printed `style A fill: #f00,color: white`,
and `style A fill:#f00 ,   color:white` is printed
`style A fill: #f00, color: white` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/style-color-touching-kept] [fixture:
whitespace-between-tokens/style-color-spaced] [fixture:
whitespace-between-tokens/style-color-first] [fixture:
whitespace-between-tokens/style-text-align-touching-kept] [fixture:
whitespace-between-tokens/style-label-name-colon-gap-first-kept] [fixture:
whitespace-between-tokens/style-label-name-colon-gap-after-comma-spaced]
[fixture:
whitespace-between-tokens/style-label-name-colon-gap-after-space-spaced]

A `linkStyle` keeps the same whitespace for a style that starts with `color:` or
`text-align:`, since adding whitespace before `color:` changes the drawing in
some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The one-space width after a comma follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), which puts no
whitespace before a comma and one space after it for spaces and tabs.

[fixture: whitespace-between-tokens/link-style-label-names-kept]

A `linkStyle` keeps whether whitespace stands between a name that ends with
`fill` and the `:`, a run of whitespace becoming one space:
`linkStyle 0 fill  :#f00` is printed `linkStyle 0 fill : #f00`. The single space
before the colon matches the one after it; the longer run in `fill   :red` lines
up no column. Where successive lines have the same width before the colon
(`linkStyle 0 fill   : red` and `linkStyle 1 fill   : blue`), their colons stand
in one column with one space already, so the longer run adds width and aligns
nothing. On lines of different widths before the colon whose longer runs put the
colons in one column (`linkStyle 0 fill    : red` and
`linkStyle 1,2 fill  : blue`), one space is printed.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no column of
colons for spaces and tabs: Prettier prints `a   : b` in CSS as `a: b`. A
version that counts makes the style of the label of a link from the styles of
the link and puts `color:` in the place of the first `fill:` in them, or, in a
swimlane diagram, in the first style only, and `fill :` is no `fill:` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-kept] [fixture:
whitespace-between-tokens/link-style-fill-colon-gap-run-same-width] [fixture:
whitespace-between-tokens/link-style-fill-colon-gap-run-aligned] [fixture:
whitespace-between-tokens/link-style-fill-colon-gap-swimlane-kept]

A style that the label does not read is printed in the one form: a style after a
style that has `fill:` in its text, or, in a swimlane diagram, a style that is
not the first: `linkStyle 0 fill:#f00,fill  :#0f0` is printed
`linkStyle 0 fill: #f00,fill: #0f0`.

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-after-fill-spaced]
[fixture:
whitespace-between-tokens/link-style-fill-colon-gap-swimlane-not-first-spaced]

The styles of a statement that a later one replaces are printed in the one form
too: a `linkStyle` that a later `linkStyle` replaces for every link it numbers,
and a `linkStyle default` that a later `linkStyle default` replaces. Fully
replaced `linkStyle` statements contribute no styles to the label. Their key
colons therefore have no preceding whitespace and one space before a nonempty
value for spaces and tabs under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark). The styles of a
`linkStyle` that is replaced for some of its links only stay. With
`linkStyle 0,1 fill :#f00` followed by `linkStyle 0 stroke:#000`, the space
before `:` stays, since some of the versions of mermaid.js that count draw
different styles for `linkStyle 0,1 fill:#f00` followed by the same statement
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-replaced-spaced]
[fixture:
whitespace-between-tokens/link-style-fill-colon-gap-replaced-for-one-link-kept]

The styles of a `linkStyle default` stand before those of a numbered `linkStyle`
in the styles of a link, so a numbered `linkStyle` after them is printed in the
one form where the label reads them first: in a flowchart when one of them has
`fill:`, and in a swimlane diagram whatever they are.

[fixture:
whitespace-between-tokens/link-style-fill-colon-gap-default-fill-spaced]
[fixture:
flowchart/whitespace-between-tokens/link-style-directive-before-fill-colon-kept]
[fixture: flowchart/whitespace-between-tokens/link-style-directive-in-fill-kept]
[fixture:
whitespace-between-tokens/link-style-fill-colon-gap-swimlane-default-spaced]
[fixture:
whitespace-between-tokens/link-style-fill-colon-gap-swimlane-default-kept]

No version that counts reads an agentflow diagram so, and its `linkStyle` uses
the one form (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: agentflow/single-space-gaps/link-style-fill-colon-gap-spaced]

A style of a `style` that ends with a backslash keeps whether whitespace stands
after it, a run of whitespace becoming its first character, since some of the
versions that count join the styles of a node with `;` as they are, and the
backslash would escape the `;`: `style A stroke-width:3px\ ,stroke:#0f0` is
printed `style A stroke-width: 3px\ , stroke: #0f0` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/style-backslash-space-kept]

A style of a `linkStyle` that ends with `stroke:` and at least one space or tab
keeps one space there, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts after a colon
between a name and a value: mermaid.js draws no colour of the arrowheads from a
value of whitespace only, of any length, and does not try a later `stroke:`,
where without the space it reads what follows as the value. So
`linkStyle 0 stroke: ,   stroke:#f00` is printed
`linkStyle 0 stroke: , stroke: #f00`. What stands before the `stroke:` in the
style does not matter, since mermaid.js looks for the first `stroke:` in the
text of the styles of the link: `linkStyle 0 x\:stroke: ,   stroke:#f00` is
printed `linkStyle 0 x\:stroke: , stroke: #f00`, and
`linkStyle 0 x: stroke: ,   stroke:#f00` is printed
`linkStyle 0 x: stroke: , stroke: #f00`. A directive in the value stays, and
each run of spaces and tabs beside it is one space:
`linkStyle 0 stroke:  %%{x}%%  ,color:red` is printed
`linkStyle 0 stroke: %%{x}%% ,color: red`.

[fixture: whitespace-between-tokens/link-style-blank-stroke-value-one-space]
[fixture:
whitespace-between-tokens/link-style-blank-stroke-value-with-directive-one-space]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-directive]
[fixture:
whitespace-between-tokens/link-style-blank-stroke-value-escaped-colon-one-space]
[fixture:
whitespace-between-tokens/link-style-blank-stroke-value-after-colon-one-space]
[fixture:
whitespace-between-tokens/swimlane-link-style-blank-stroke-value-escaped-colon-one-space]
[fixture:
whitespace-between-tokens/swimlane-link-style-blank-stroke-value-after-colon-one-space]

In a string or a comment of a style these spaces and tabs are characters of it
and stay as written: `linkStyle 0 content:'stroke:   ,x'` is unchanged.

[fixture:
whitespace-between-tokens/link-style-blank-stroke-value-in-string-kept]
[fixture:
whitespace-between-tokens/link-style-blank-stroke-value-in-unclosed-string-at-end-kept]
[fixture:
whitespace-between-tokens/link-style-blank-stroke-value-in-unclosed-comment-at-end-kept]

A style of a `linkStyle` that ends with a backslash keeps whether whitespace
stands after it, a run of whitespace becoming its first character, since
mermaid.js joins the styles of a link with `;` as they are, and the backslash
would escape the `;`: `linkStyle 0 stroke-width:4px\ ,stroke:#0f0` is printed
`linkStyle 0 stroke-width: 4px\ , stroke: #0f0` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/link-style-backslash-space-kept]

In a `classDef` a `,` after a backslash is part of its style, and a space
between the backslash and the `,` stays, since removing it changes the drawing
in some of the versions that count: `classDef c fill:#f00\ ,stroke:#00f` is
printed `classDef c fill: #f00\ , stroke: #00f` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
In a `style` and a `linkStyle` the `,` ends a style whatever stands before it.

[fixture: whitespace-between-tokens/style-backslash-before-comma]

A space after a backslash before the `:` stays as well, and the whitespace after
that space goes, as before any `:`: `style A fill\   :#f00` is printed
`style A fill\ : #f00`. The space that stays is no whitespace beside the colon,
since CSS reads the character after a backslash as a character of the name. The
whitespace after the space that follows the backslash is a gap before a key
colon, which [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes
for spaces and tabs. The styles of a statement stay as written where a directive
stands between the `,` that starts a style and its `:`, with only spaces and
tabs around it, where a style is all whitespace, or where a style holds a line
break outside a directive or its line holds a kept `;`. Any other directive
inside the statement does not keep its styles as written: the directive stays
where it stands, and since mermaid.js reads the styles without it, their gaps
are printed, except that a `:` keeps the whitespace around it where a directive
ends the name before it, stands beside it, or starts the value.
`style A fill:red ,  %%{init: {}}%% stroke :blue` is printed
`style A fill: red, %%{init: {}}%% stroke: blue`, and
`style A fill%%{init: {}}%% :red` stays. A directive beside a `,` between two
styles stays there, and the gap on each side of it is printed as it is without
the directive: `style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is printed
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a directive
separates no two styles:
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. A directive in the
gap before the first style is placed as under [Directives](#directives). A
directive after the last style is no part of the statement, which is formatted
as usual. In flowchart and swimlane, a `%%` that starts no directive and stands
before any U+2028 or U+2029 is part of the style that holds it, and the
whitespace inside that style is printed as in any other style:
`style B fill:green   %%   note` is printed `style B fill: green %% note`, and
`style B fill:red %%   note,   stroke:blue` is printed
`style B fill: red %% note, stroke: blue` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/style-blank-style-kept] [fixture:
whitespace-between-tokens/style-percent-text-spaced] [fixture:
whitespace-between-tokens/swimlane-style-percent-text-spaced] [fixture:
style-trailing-whitespace/removed-after-directive] [fixture:
whitespace-between-tokens/style-colon-escaped-space-kept] [fixture:
whitespace-between-tokens/style-colon-escaped-space-run-dropped] [fixture:
whitespace-between-tokens/style-escaped-space-before-comma] [fixture:
whitespace-between-tokens/style-comma-beside-directive] [fixture:
whitespace-between-tokens/swimlane-style-comma-beside-directive] [fixture:
whitespace-between-tokens/style-comma-with-kept-semicolon-kept] [fixture:
whitespace-between-tokens/string-comma-directive-kept] [fixture:
whitespace-between-tokens/swimlane-string-comma-directive-kept] [fixture:
whitespace-between-tokens/style-directive-before-the-styles] [fixture:
whitespace-between-tokens/link-style-directive-before-the-styles] [fixture:
whitespace-between-tokens/link-style-directive-after-an-ignored-semicolon]
[fixture:
whitespace-between-tokens/link-style-directive-touching-a-divided-fill]
[fixture:
whitespace-between-tokens/swimlane-link-style-directive-before-the-styles-kept]
[fixture: whitespace-between-tokens/style-directive-beside-colon-kept] [fixture:
whitespace-between-tokens/style-kept-on-a-line-that-a-word-keeps] [fixture:
whitespace-between-tokens/style-kept-on-a-line-that-a-header-block-keeps]

The first whitespace after the digits of a hexadecimal escape before the `:`
stays as well, and the whitespace after it goes, as before any `:`:
`classDef k fil\6c   :red` is printed `classDef k fil\6c : red`. CSS reads that
whitespace as part of the escape, so it is no gap before the colon, and some of
the versions that count give a `classDef` without it another SVG (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/class-def-colon-hex-escape-space-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-hex-escape-space-kept]

A U+2028 or U+2029 stays where it is: some of the versions that count draw a
style differently where a U+2028 or U+2029 before the `,` is taken out (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: U+2028 between the value of a flowchart style and its comma] [test:
U+2029 between the value of a flowchart style and its comma] [test: U+2028
before the comma of a flowchart style statement] [test: U+2029 after the comma
of a flowchart style statement]

The text of a `direction` statement before `direction` and after the value is
the exception, kept as written (see [Direction](#direction)).

[fixture: whitespace-between-tokens/class-def-and-link-style-spaced] [fixture:
whitespace-between-tokens/subgraph-quoted-name-runs-kept]

In a `style`, `linkStyle`, or `classDef` statement, the whitespace before the
first style, which the statement rule of mermaid.js reads, becomes one space. A
directive before the first style has a space on each side, as in any gap of one
space (see [Directives](#directives)): `style A %%{init: {}}%%fill:red` is
printed `style A %%{init: {}}%% fill: red`, and
`classDef c %%{init: {}}%%fill:red` is printed
`classDef c %%{init: {}}%% fill: red`. A `linkStyle` with link numbers whose
first style starts with `fill`, also where a directive divides that word, gets
no second space where mermaid.js reads one whitespace character in the gap, on
either side of the directive: the space stands before the directive and the
style touches it, since a space on each side would be read before the style, and
so would one between two directives, and some of the versions that count then
add `fill:none` to the link (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`linkStyle 0%%{init: {}}%% fill:red` is printed
`linkStyle 0 %%{init: {}}%%fill: red`. The first style follows one space in
[ER](./er.md#styles-and-classes) and
[requirement](./requirement.md#styles-and-classes) diagrams, and
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the same first-style gap here. A run of spaces and tabs between the words of a
style is printed as one space, and whether whitespace stands between two words
stays as written: `classDef c fill:#f00    stroke:#333` is printed
`classDef c fill: #f00 stroke:#333`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
between the words of a style, which are values that follow one another: Prettier
prints `margin: 1px    2px;` in CSS as `margin: 1px 2px;`. A run inside a
single-quoted string and inside a comment that is not closed stays as written,
and so does the escape after a backslash, since CSS reads it as part of the
value: the hexadecimal digits (at most six) and the one space or tab that
follows them, or else the next character. A run inside a comment that is not
closed stays as written: `fill:red/* a   b` and `fill:red/* a b` differ in the
Db and are drawn the same in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
and
[the exception for styles](./compatibility.md#styles-that-are-drawn-the-same)
names only the runs between the words of a style. The run after the escape is a
run like any other: `font-family:a\   b` is printed `font-family: a\  b`,
`font-family:Arial\20   Black` is printed `font-family: Arial\20  Black`, and
`font-family:Arial\0000201   Black`, where the escape ends after six digits, is
printed `font-family: Arial\0000201 Black`.

[fixture: whitespace-between-tokens/style-inner-whitespace-collapsed] [fixture:
whitespace-between-tokens/style-words-run-spaced] [fixture:
whitespace-between-tokens/style-string-runs-kept] [fixture:
whitespace-between-tokens/style-backslash-run-spaced] [fixture:
whitespace-between-tokens/style-hex-escape-run-spaced] [fixture:
whitespace-between-tokens/style-hex-escape-tab-run-spaced] [fixture:
whitespace-between-tokens/style-hex-escape-seven-digits-run-spaced] [fixture:
whitespace-between-tokens/style-words-directive]

`linkStyle default`, `classDef`, and `style` use the same form as ER and
requirement (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

A style that starts with the `:`, and one whose `:` follows a backslash and a
space, are printed as any other style: no whitespace before the `:` besides the
space that the backslash escapes, one space after it, and the runs between their
words as one space, as CSS drops the whitespace around the `:` and reads a run
as one. For spaces and tabs, rule 1 gives the same spaces: one after the colon
of a key, and one between values that follow one another (see above). The colon
after an escaped space gives the style name its value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space after
the colon before a nonempty value for spaces and tabs. `style A :  red   x` is
printed `style A : red x`, and `style A fill\ :red   x` is printed
`style A fill\ : red x`. In a style whose name ends in an escaped space, the
colon gives the name its value.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore puts one
space after the colon before a nonempty value for spaces and tabs.

[fixture: whitespace-between-tokens/style-colon-first-run-spaced] [fixture:
whitespace-between-tokens/style-escaped-space-run-spaced]

Where a style starts with `::`, as in `style A ::b`, the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `style A : :b`; where
nothing follows the first `:`, as in `style A :`, no space is added after it.

[fixture: whitespace-between-tokens/style-colon-at-start-forms] [fixture:
whitespace-between-tokens/swimlane-style-colon-at-start-forms]

A style that starts with the `:` after a `,` is printed in the same form: the
`,` has no whitespace before it and one space after it, and the `:` has one
space after it where its value is not empty
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as above). `style A fill:red,:b` and `style A fill:red ,  :  b` are printed
`style A fill: red, : b`. In `style A fill:red,::b` the first `:` is the colon
of the empty name and `:b` is its value, so it is printed
`style A fill: red, : :b`; where nothing follows the `:`, as in
`style A fill:red,:`, no space is added after it. A `linkStyle` prints it so
too: `linkStyle 0 fill:red,:b` is printed `linkStyle 0 fill: red, : b`. A
directive between the `,` and the `:`, with only spaces and tabs around it,
leaves the styles of the statement as written.

[fixture: whitespace-between-tokens/style-colon-after-comma-touching] [fixture:
whitespace-between-tokens/style-colon-after-comma-spaced] [fixture:
whitespace-between-tokens/style-colon-after-comma-empty-value-and-double-colon]
[fixture: whitespace-between-tokens/style-colon-after-comma-directive-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-after-comma-touching]
[fixture: whitespace-between-tokens/swimlane-style-colon-after-comma-spaced]

A comment that is not closed runs to the end of the style, and the runs in it
stay.

[fixture: whitespace-between-tokens/style-unclosed-comment-runs-kept]

A `,` in a comment that is not closed is a character of the comment, so the
spaces and tabs around it stay as written in a `style`, a `classDef`, and a
`linkStyle`, with link numbers or with `default`: `style A fill:red /* a ,  b`
is printed `style A fill: red /* a ,  b`. A `,` before the comment is printed as
around any other `,`: `style C fill:red,stroke:blue /* a ,  b ,  c` is printed
`style C fill: red, stroke: blue /* a ,  b ,  c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs: Prettier prints the text of a CSS comment as written, and CSS
reads a comment that is not closed up to the end of the style sheet. The `;`
that ends the statement ends it here as well: `style B fill:red /* a ,  b;` is
printed `style B fill: red /* a ,  b`.

[fixture: whitespace-between-tokens/style-comma-in-unclosed-comment-kept]
[fixture:
whitespace-between-tokens/swimlane-style-comma-in-unclosed-comment-kept]
[fixture: whitespace-between-tokens/comma-in-unclosed-comment-tab-kept]
[fixture:
whitespace-between-tokens/link-style-default-unclosed-string-and-comment-semicolon-kept]

The `,` of a `class`, `click`, and `linkStyle` statement stays as written,
without a space after it, since mermaid.js rejects `class A, B c` and the like.
In a `classDef`, a space after the `,` between the names would move the name
after it into the style (`classDef a, b fill:red` gives `a` the style
`b fill:red`), so those names stay as written too (see
[Lists separated by commas](./compatibility.md#lists-separated-by-commas)).

[fixture: whitespace-between-tokens/comma-lists-without-space-kept]

U+2028 and U+2029 after the `end` of a subgraph are whitespace to mermaid.js.
The formatter drops them with the whitespace at the end of the line: `end`,
U+2028, and a line break is printed as `end`.

[test: U+2028 after the `end` of a subgraph] [test: U+2029 and whitespace around
it after the `end` of a subgraph]

On a line that is kept, as the line of `subgraph S; A-->click;B; end`, they are
dropped too, whether a line break, a statement on the next line, or the end of
the text follows: the line of the `end` that goes to a line of its own has no
text of the source to keep them for.

[test: U+2028 after the `end` of a subgraph on a kept line, then a line break,
in a flowchart] [test: U+2028 after the `end` of a subgraph on a kept line, then
the end of the text, in a flowchart] [test: U+2028 after the `end` of a subgraph
on a kept line, then a statement, in a flowchart] [test: U+2028 after the `end`
of a subgraph on a kept line, then a line break and a statement, in a flowchart]
[test: U+2029 after the `end` of a subgraph on a kept line, then a line break,
in a flowchart] [test: U+2029 after the `end` of a subgraph on a kept line, then
the end of the text, in a flowchart] [test: U+2029 after the `end` of a subgraph
on a kept line, then a statement, in a flowchart] [test: U+2029 after the `end`
of a subgraph on a kept line, then a line break and a statement, in a flowchart]

Input
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
flowchart   LR
  A   -->   B
  C   &   D --> E
  style   A   fill:#f00
  class   A   c
  F	-->	G
```

Output
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
flowchart LR
  A --> B
  C & D --> E
  style A fill: #f00
  class A c
  F --> G
```

Input
([whitespace-between-tokens/style-colon-and-comma-spaced-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-colon-and-comma-spaced-input.mmd)):

```mmd
flowchart LR
  A
  style A fill:#f00 , stroke:#333
```

Output
([whitespace-between-tokens/style-colon-and-comma-spaced-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-colon-and-comma-spaced-output.mmd)):

```mmd
flowchart LR
  A
  style A fill: #f00, stroke: #333
```

Input
([whitespace-between-tokens/subgraph-name-runs-kept-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/subgraph-name-runs-kept-input.mmd)):

```mmd
flowchart LR
  subgraph a   b
    A
  end
```

Output
([whitespace-between-tokens/subgraph-name-runs-kept-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/subgraph-name-runs-kept-output.mmd)):

```mmd
flowchart LR
  subgraph a   b
    A
  end
```

Input
([whitespace-between-tokens/style-after-directives-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-after-directives-input.mmd)):

```mmd
flowchart LR
A
style   A %%{init: {}}%%  %%{init: {}}%%fill:red
classDef   a,b   %%{init: {}}%% %%{init: {}}%%  fill:red
A-->A
linkStyle   0   %%{init: {}}%%  fill:red
linkStyle default interpolate   basis   %%{init: {}}%%  %%{init: {}}%%stroke:red
```

Output
([whitespace-between-tokens/style-after-directives-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-after-directives-output.mmd)):

```mmd
flowchart LR
  A
  style A %%{init: {}}%% %%{init: {}}%% fill: red
  classDef a,b %%{init: {}}%% %%{init: {}}%% fill: red
  A --> A
  linkStyle 0 %%{init: {}}%% fill: red
  linkStyle default interpolate basis %%{init: {}}%% %%{init: {}}%% stroke: red
```

The name of the function after `call` is kept as written, with the whitespace
inside it and the whitespace between it and the `(` that follows it: mermaid.js
reads the name up to the `(`, whitespace included, and a click calls the
function of that name. `click A call fn  ()` calls the function named `fn` and
two spaces, where `click A call fn()` calls `fn`, and
`click A call alpha  beta()` calls the function named `alpha`, two spaces, and
`beta`, where `click A call alpha beta()` calls the function named `alpha beta`
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where a comment line stands between the name and the `(`, the lines from the
name to the `(` stay as written too: whitespace at the start of a line there is
part of the name, which indenting the line would change.

[fixture: whitespace-between-tokens/callback-name-arguments-forms-kept]
[fixture: whitespace-between-tokens/callback-name-middle-run-kept] [fixture:
whitespace-between-tokens/swimlane-callback-name-kept] [fixture:
whitespace-between-tokens/callback-name-and-argument-tabs-kept] [fixture:
whitespace-between-tokens/swimlane-callback-name-and-argument-tabs-kept]
[fixture: whitespace-between-tokens/callback-name-comment-line-kept] [fixture:
whitespace-between-tokens/swimlane-callback-name-comment-line-kept]

The arguments have no whitespace, and no line break, at their ends or before a
`,`, and one space after it: `click A call f(  "x" ,y )` is printed
`click A call f("x", y)`, since mermaid.js splits the arguments at the `,`
outside quotes and trims each part, and calls the function with the same
arguments (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).
An empty part keeps the space after the `,` before it, except at the end of the
arguments: `click A call f(x,,y)` is printed `click A call f(x, , y)`, and
`f(x, )` is printed `f(x,)`. The whitespace inside quotes stays. The function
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
For ordinary call arguments, mermaid.js splits at commas outside quotes and
trims each part, so changing the surrounding whitespace leaves the arguments
unchanged. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
those commas no whitespace before them and one space after them for spaces and
tabs.

[fixture: whitespace-between-tokens/callback-arguments-spaced] [fixture:
whitespace-between-tokens/swimlane-callback-arguments-spaced] [fixture:
whitespace-between-tokens/callback-argument-runs-kept] [fixture:
whitespace-between-tokens/swimlane-callback-argument-runs-kept] [fixture:
whitespace-between-tokens/callback-name-and-argument-tabs-kept] [fixture:
whitespace-between-tokens/swimlane-callback-name-and-argument-tabs-kept]

A gap between the arguments that the line rule of mermaid.js may read keeps
whether it holds whitespace: `click A call f(style:x,#b;c)` stays as written,
since a space after the `,` would change the last `;` that the rule ignores (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/callback-arguments-line-rule-kept]

The parentheses of a call with blank arguments touch each other:
`click A call f( )` is printed `click A call f()`, since mermaid.js reads both
as the same call with no arguments. A directive between them touches both
parentheses, as under [Directives](#directives). Before reading a call,
mermaid.js removes directives, leaving an otherwise blank argument list empty.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no whitespace
for spaces and tabs inside the empty parentheses, so the retained directive
touches both.

[fixture: whitespace-between-tokens/callback-blank-parentheses-touch]

So do the parentheses with a line break between them, and a comment line there
stands one level deeper than the statement, with the `)` below it at the level
of the statement. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes the spaces, tabs, and line breaks inside the parentheses, as Prettier
prints the call `f(\n);` as `f();`, and gives the line of a closing bracket the
level of the line that opens it.

[fixture: whitespace-between-tokens/callback-blank-parentheses-lines]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
to the empty parentheses before a second `call` that holds the arguments:
`click A call f( )call (a)` is printed `click A call f()call (a)`. A comment
line between them stands one level deeper than the statement, with `)call` below
it at the level of the statement.

[fixture: whitespace-between-tokens/second-call-blank-parentheses-touch]
[fixture:
whitespace-between-tokens/swimlane-second-call-blank-parentheses-touch]
[fixture: whitespace-between-tokens/second-call-blank-parentheses-comment-line]
[fixture:
whitespace-between-tokens/swimlane-second-call-blank-parentheses-comment-line]
[fixture:
whitespace-between-tokens/second-call-blank-parentheses-directive-line]
[fixture:
whitespace-between-tokens/swimlane-second-call-blank-parentheses-directive-line]
[fixture: whitespace-between-tokens/callback-blank-parentheses-directive-line]
[fixture:
whitespace-between-tokens/swimlane-callback-blank-parentheses-directive-line]

A U+2028 or U+2029 between them is left out as spaces and tabs are, except where
[Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between the parentheses of a blank flowchart callback] [test:
U+2029 between the parentheses of a blank flowchart callback]

A callback written without `call` is a click id, with no `(` after it (see
[FlowchartClickCallbackStatement](../../spec/docs/ast/flowchart.md#flowchartclickcallbackstatement)),
so the rule for the name after `call` does not apply to it, and the whitespace
between the parts of the statement becomes one space: `click   A cb   "tip"` is
printed as `click A cb "tip"`.

[fixture: whitespace-between-tokens/click-without-call-collapsed]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs in these gaps: the gap after `click` is that of a keyword before
what it takes, as Prettier prints `return  x;` as `return x;`, and the gaps
between the id, the callback, and the tooltip are those of values that follow
one another, as Prettier prints `margin: 1px    2px;` in CSS as
`margin: 1px 2px;`. A callback and a tooltip that touch stay touching:
`click A cb"tip"` is a callback named `cb"tip"` with no tooltip, so a click
calls the function `cb"tip"` and the SVG has no `title` attribute, where
`click A cb "tip"` calls `cb` and has `title="tip"` in every version that
counts, with either layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A no-break space between the parts is printed as one space. A U+2028 or U+2029
before the id, the callback, or the tooltip is printed as the gap of spaces and
tabs is, one space, except where
[Line separators](./sequence.md#line-separators) keeps it.

[fixture: whitespace-between-tokens/click-without-call-collapsed] [fixture:
whitespace-between-tokens/click-without-call-touching-kept] [fixture:
whitespace-between-tokens/swimlane-click-without-call-touching-kept] [test:
flowchart: no-break spaces between the parts of a click without call] [test:
flowchart: spaces beside U+2029 between the callback and the tooltip of a click
without call] [test: flowchart: U+2029 between the callback and the tooltip of a
click without call] [test: flowchart: U+2028 between the click word and the id]
[test: flowchart: U+2028 between the id and the callback of a click without
call] [test: flowchart: spaces beside U+2028 after the click keyword of a click
without call]

Input
([whitespace-between-tokens/callback-name-kept-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/callback-name-kept-input.mmd)):

```mmd
flowchart LR
A
B
click A call fn  ( x )
click B call gn   (y, z)
```

Output
([whitespace-between-tokens/callback-name-kept-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/callback-name-kept-output.mmd)):

```mmd
flowchart LR
  A
  B
  click A call fn  (x)
  click B call gn   (y, z)
```

### Arrow spacing

A link has one space before it and one after it, as the documentation of
mermaid.js writes links. A link is a mark between two things, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space for
spaces and tabs on each side, as Prettier prints `x = a+b` as `x = a + b;`.

[fixture: arrow-spacing/other-link-kinds] [fixture:
arrow-spacing/ampersand-spacing-kept] [fixture: arrow-spacing/arrow-length-kept]

Text written between two arrows has one space on each side. Each part of an
arrow with text between its parts is a mark between two things, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs on each side of each part, including beside the text.

[fixture: arrow-spacing/text-between-other-link-kinds] [fixture:
arrow-spacing/directive-in-text-between-arrows]

A `"` written against the `=` that ends a thick arrow, the one before a link
text or before the node after the link, stays against it where mermaid.js reads
the two as the start of a quoted
[HTML attribute value](../../spec/docs/common.md#html-attribute-quotes). Inside
a tag, mermaid.js reads `="…"` as `='…'`. After `A["<a"]`, in a tag that a later
`>` closes, the text of `B =="y"==> C` is `'y'`, with both single quotes, and
the node after the link of `B ==="C"` is `'C'`. With a space, the `"` would
start a string. The link text would be `y`, which every version that counts
draws differently, and every version that counts rejects `B === "C"` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Outside a tag, or where a space, a directive, or a comment line separates `==`
from `"` in the written text, no quoted HTML attribute value starts at the last
`=` of `==`: mermaid.js looks for `="` inside tags before it removes directives
and comment lines. A link text that is a string is then printed as elsewhere
(`B == y ==> C`, see [Quotes](#quotes)).

[fixture: arrow-spacing/thick-link-tag] [fixture:
arrow-spacing/thick-link-tag-arrow] [fixture:
arrow-spacing/thick-link-tag-circle] [fixture:
arrow-spacing/thick-link-tag-cross] [fixture:
arrow-spacing/thick-link-tag-space] [fixture: arrow-spacing/thick-link-no-tag]
[fixture: arrow-spacing/thick-link-tag-id] [fixture:
arrow-spacing/thick-link-tag-directive] [fixture:
arrow-spacing/thick-link-tag-comment] [fixture:
arrow-spacing/thick-link-tag-long] [fixture: arrow-spacing/thick-link-tag-both]
[fixture: arrow-spacing/thick-link-tag-markdown] [fixture:
arrow-spacing/thick-link-tag-edge-id] [fixture:
arrow-spacing/thick-link-tag-swimlane] [fixture:
arrow-spacing/thick-link-tag-swimlane-id] [fixture:
arrow-spacing/thick-link-tag-comment-opens] [fixture:
arrow-spacing/thick-link-tag-closing-quote]

A label between `|` touches the arrow and its `|`, and an edge id touches its
`@` and the arrow. Apart from the arrow, such a label or id would read as a
thing of its own, while mermaid.js reads each as a part of that arrow, so
touching, the text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).

[fixture: arrow-spacing/pipe-label-other-link-kinds] [fixture:
arrow-spacing/edge-id-with-labels] [fixture:
arrow-spacing/edge-id-whitespace-before-arrow-dropped]

A label in quotes between `|` is a label in quotes like any other:
[Quotes](#quotes) says where it loses its quotes, and
[Label inner whitespace](#label-inner-whitespace) what stays inside them. Its
`|` touch the arrow and the label.

[fixture: arrow-spacing/pipe-label-string-kept] [fixture:
quotes/link-labels-without-quotes]

An edge id that starts as an arrow does (`--`, `==`, `-.`, or dots and then `-`,
with or without the head `x`, `o`, or `<`, or `~~~` without a head) touches the
shape before it. It is an edge id only without whitespace before it: after
whitespace the lexer reads the arrow, and the rest is its text or the input is
rejected, so `A[x]--a@-->B` has the edge id `--a`, and `A[x] --a@-->B` has the
link text `a@`.

[fixture: arrow-spacing/edge-id-arrow-like-kept-attached] [fixture:
arrow-spacing/edge-id-arrow-like-with-head] [fixture:
arrow-spacing/edge-id-arrow-like-dotted-forms] [fixture:
arrow-spacing/edge-id-arrow-like-after-every-shape] [fixture:
arrow-spacing/edge-id-arrow-like-with-link-text] [fixture:
arrow-spacing/edge-id-arrow-like-chain] [fixture:
arrow-spacing/edge-id-arrow-like-after-whitespace-is-link-text]

Any other edge id has one space before it, such as `=a`, `~~a`, `.a`, `x-a`, and
`x~~~a`. Some of the versions that count reject an edge id that touches the
closing bracket of a shape, as in `A[x]e1@-->B`, and read it with the space, as
in `A[x] e1@--> B` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: arrow-spacing/edge-id-not-arrow-like-gets-one-space]

The whitespace of the gap between the shape and the edge id decides whether the
edge id is one, so where whitespace was written anywhere in the gap, around a
directive or an ignored `;` or between them, one space stands in it, before the
directive, and none where it was not. The directive and the `;` are placed as
under [Directives](#directives). The pinned mermaid.js reads
`A[style:#x];%%{init: {}}%%--a@-->B` as an edge with the id `--a`, and the same
text with whitespace anywhere in the gap as an edge with the link text `a@`, and
draws the two differently, so no space is added where none was written.

[fixture: arrow-spacing/edge-id-arrow-like-after-directive] [fixture:
arrow-spacing/edge-id-arrow-like-after-directive-runs] [fixture:
arrow-spacing/edge-id-arrow-like-after-ignored-semicolon] [fixture:
arrow-spacing/edge-id-arrow-like-after-ignored-semicolon-runs-collapsed]
[fixture:
arrow-spacing/edge-id-arrow-like-after-ignored-semicolon-and-directive]

An edge id after a data block touches the block: `A@{ shape: circle } e1@--> B`
is printed `A@{ shape: circle }e1@--> B`. mermaid.js reads the two forms the
same, and draws the same figure from them. Some of the versions that count have
no rule for a space after a data block before an edge id, so they reject the
form with the space (another has no data block, and rejects both; see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The touching form is the one that every version that counts and reads a data
block reads. A directive or an ignored `;` between the block and the edge id is
removed before the text is read, so the block, the directive or the `;`, and the
edge id touch one another: `A@{ shape: circle }%%{init: {}}%%e1@--> B`. After
the closing bracket of a shape the edge id has one space (`A[x] e1@--> B`),
since some of the versions that count reject `A[x]e1@--> B` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A swimlane diagram follows the same rule.

[fixture: arrow-spacing/edge-id-after-data-block-touches] [fixture:
arrow-spacing/edge-id-after-data-block-directive] [fixture:
arrow-spacing/edge-id-after-data-block-semicolon] [fixture:
arrow-spacing/edge-id-after-data-block-touches-swimlane]

Input
([arrow-spacing/plain-input.mmd](../tests/fixtures/flowchart/arrow-spacing/plain-input.mmd)):

```mmd
flowchart LR
  A-->B
  C==>D
  E-.->F
  Gx--xH
```

Output
([arrow-spacing/plain-output.mmd](../tests/fixtures/flowchart/arrow-spacing/plain-output.mmd)):

```mmd
flowchart LR
  A --> B
  C ==> D
  E -.-> F
  Gx --x H
```

Input
([arrow-spacing/text-between-arrows-input.mmd](../tests/fixtures/flowchart/arrow-spacing/text-between-arrows-input.mmd)):

```mmd
flowchart LR
  A--text-->B
  C==  thick  ==>D
```

Output
([arrow-spacing/text-between-arrows-output.mmd](../tests/fixtures/flowchart/arrow-spacing/text-between-arrows-output.mmd)):

```mmd
flowchart LR
  A -- text --> B
  C == thick ==> D
```

Input
([arrow-spacing/thick-link-tag-input.mmd](../tests/fixtures/flowchart/arrow-spacing/thick-link-tag-input.mmd)):

```mmd
flowchart LR
A["<a"]
B =="y"==> C
D["c>"]
```

Output
([arrow-spacing/thick-link-tag-output.mmd](../tests/fixtures/flowchart/arrow-spacing/thick-link-tag-output.mmd)):

```mmd
flowchart LR
  A["<a"]
  B =="y" ==> C
  D["c>"]
```

Input
([arrow-spacing/pipe-label-input.mmd](../tests/fixtures/flowchart/arrow-spacing/pipe-label-input.mmd)):

```mmd
flowchart LR
  A-->|text|B
  C --> |text| D
```

Output
([arrow-spacing/pipe-label-output.mmd](../tests/fixtures/flowchart/arrow-spacing/pipe-label-output.mmd)):

```mmd
flowchart LR
  A -->|text| B
  C -->|text| D
```

Input
([arrow-spacing/edge-id-input.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-input.mmd)):

```mmd
flowchart LR
  A e1@-->B
```

Output
([arrow-spacing/edge-id-output.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-output.mmd)):

```mmd
flowchart LR
  A e1@--> B
```

Input
([arrow-spacing/edge-id-arrow-like-kept-attached-input.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-arrow-like-kept-attached-input.mmd)):

```mmd
flowchart LR
A[x]--a@-->B
C[x]==c@==>D
E[x]-.e@.->F
G[x].-g@-.->H
I[x]~~~i@~~~J
```

Output
([arrow-spacing/edge-id-arrow-like-kept-attached-output.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-arrow-like-kept-attached-output.mmd)):

```mmd
flowchart LR
  A[x]--a@--> B
  C[x]==c@==> D
  E[x]-.e@.-> F
  G[x].-g@-.-> H
  I[x]~~~i@~~~ J
```

Input
([arrow-spacing/edge-id-after-data-block-touches-input.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-after-data-block-touches-input.mmd)):

```mmd
flowchart LR
A@{ shape: circle } e1@--> B
C@{ shape: rect }e2@-.->D
E@{ shape: rect }   e3@-->|x| F@{ shape: circle } e4@==> G
H[x] e5@--> I
J[x]e6@--> K
```

Output
([arrow-spacing/edge-id-after-data-block-touches-output.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-after-data-block-touches-output.mmd)):

```mmd
flowchart LR
  A@{ shape: circle }e1@--> B
  C@{ shape: rect }e2@-.-> D
  E@{ shape: rect }e3@-->|x| F@{ shape: circle }e4@==> G
  H[x] e5@--> I
  J[x] e6@--> K
```

### Label inner whitespace

Whitespace at the ends of a label without quotes is dropped, as mermaid.js drops
it. The delimiters hold a label, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no padding of
spaces and tabs inside them, as Prettier prints `f( "x" )` as `f("x");` and
`x = [ "x" ];` as `x = ["x"];`.

[fixture: label-inner-whitespace/trimmed-every-shape]

Whitespace inside the label is kept. mermaid.js draws its runs where the label
wraps (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A label that is only spaces and tabs is printed as one space: mermaid.js reads
the same empty text for any number of them and draws the same figure, and it
rejects a label of no character (`A[]`), so one space is the least that keeps
the label. `A[   ]` is printed `A[ ]`, and so is every other shape, and the
label of a link between `|`.

[fixture: label-inner-whitespace/all-whitespace-every-shape]

A label that stays in quotes (see [Quotes](#quotes)) is kept as written, except
for the whitespace between its closing quote and the closing bracket, which is
dropped: `A["x (y)" ]` is printed `A["x (y)"]`, and the same holds for
`B{"x (y)" }`, `C(("x (y)" ))`, and `D[/"x (y)" /]`. The whitespace after the
closing quote is padding inside the label’s delimiters, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops it for spaces
and tabs, as Prettier prints `f( "x" )` as `f("x");`.

[fixture: label-inner-whitespace/quotes-kept] [fixture:
label-inner-whitespace/string-closing-touches] [fixture:
label-inner-whitespace/quoted-string-closing-touches]

A line break after the closing quote is dropped with that whitespace, as
[Multi-line statements](#multi-line-statements) says: `A["x (y)"`, a line break,
and `]` is printed `A["x (y)"]`. A comment line or a directive between the quote
and the bracket stays, a U+2028 or U+2029 there is dropped with the spaces and
tabs, except where [Line separators](./sequence.md#line-separators) keeps it,
and a bracket after a line break that stays stands at the level of the first
line of the statement. A line break beside a comment line stays: mermaid.js
reads `%%` as a comment only at the start of a line, and reads the comment to
the end of its line, so the text before the comment or the bracket after it,
joined to its line, would change what is read. A U+2028 or U+2029 at the start
of a continuation line is read as its indentation, so it is replaced by the
indentation that the printer gives the line: its indentation shows the closing
bracket's column without leaving an invisible line or paragraph separator at the
start of the line.

[fixture: label-inner-whitespace/string-closing-break-and-directive] [test:
U+2028 between the closing quote and the bracket of a flowchart label] [test:
U+2029 between the closing quote and the bracket of a flowchart label] [test:
U+2028 at the start of the continuation line that closes a flowchart label]
[test: U+2029 at the start of the continuation line that closes a flowchart
label] [test: U+2028 at the start of a continuation line after a comment line in
a flowchart label]

The closing `|` of the label of a link touches the closing quote in the same
way: `A-->|"x (y)" |B` is printed `A -->|"x (y)"| B`, and a directive between
the quote and the `|` stays, while a U+2028 or U+2029 there is dropped with the
spaces and tabs, except where [Line separators](./sequence.md#line-separators)
keeps it.

[fixture: label-inner-whitespace/pipe-string-closing-touches] [test: U+2028
between the closing quote and the `|` of a flowchart edge label]

The whitespace at the start of a label is kept, as one space, when the label
starts with `/`, `\`, `-`, or `"`, and when its first word, up to whitespace or
a `"`, has a `@`. Removing the leading space before a first word that has a `@`
is rejected in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: label-inner-whitespace/compat-leading-backslash-kept] [fixture:
label-inner-whitespace/leading-whitespace-trimmed-without-trigger] [fixture:
flowchart/label-inner-whitespace/label-directive-with-whitespace-kept] [fixture:
label-inner-whitespace/leading-whitespace-run-becomes-one]

Without the space, `A[ /x/]` would become a lean-right shape with the label `x`,
`A( -x-)` an ellipse, and `A>x@ ]` would be rejected, because the run of an edge
id does not stop at `>` and reads `A>x` as an edge id. Such a label then has one
space at its end too, a form that corrects rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)):
`A[ /x/]` becomes `A[ /x/ ]`, except before the closing `?]` or `=]` of a
slanted shape, where mermaid.js would read the space and the `?` or `=` as text:
`A[/ -x/?]` stays as it is. The rule is the same for every shape and for the
text between `|`.

[fixture: label-inner-whitespace/leading-whitespace-every-shape-kept] [fixture:
label-inner-whitespace/leading-whitespace-pipe-label-kept]

The versions that count read the `@` in the first word differently. The pinned
version stops the run of an edge id at a bracket and at `|`, so it reads
`A[user@example.com]` and `A-->|x@|B` with the same labels as it reads them with
the whitespace (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Some versions that count do not stop it there: their lexers read a run of
characters that are no whitespace and no `"`, then an `@` that no `{` or `"`
follows, as an edge id, so they reject the two without the whitespace and accept
them with it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A text printed without the space would be rejected by the versions that read the
text as it is written: some of the versions that count for a flowchart or a
swimlane diagram, and every version that counts for an agentflow diagram. So the
space stays after every opening, in the title of a subgraph, and in a flowchart,
a swimlane diagram, and an agentflow diagram alike, with one space at the end of
the label too, except before the closing `?]` or `=]` of a slanted shape, as
above (`A[/ x@/?]` stays as it is). An `@` that a `{` or a `"` follows is no
edge id to those lexers, so a label with only such an `@` loses its space
(`A[/ a@"b" /]` is printed `A[/a@"b"/]`).

[fixture: label-inner-whitespace/leading-whitespace-at-sign-kept] [fixture:
label-inner-whitespace/leading-whitespace-at-sign-every-shape-kept] [fixture:
label-inner-whitespace/leading-whitespace-at-sign-before-question-end-kept]
[fixture: label-inner-whitespace/leading-whitespace-at-sign-swimlane-kept]
[fixture: label-inner-whitespace/leading-whitespace-at-sign-before-quote]

Input
([label-inner-whitespace/trimmed-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/trimmed-input.mmd)):

```mmd
flowchart LR
  A[ text ]
  B( round )
  C{ decision }
  A -->| label |B
```

Output
([label-inner-whitespace/trimmed-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/trimmed-output.mmd)):

```mmd
flowchart LR
  A[text]
  B(round)
  C{decision}
  A -->|label| B
```

Input
([label-inner-whitespace/inner-whitespace-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/inner-whitespace-kept-input.mmd)):

```mmd
flowchart LR
  A[ hello   world ]
```

Output
([label-inner-whitespace/inner-whitespace-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/inner-whitespace-kept-output.mmd)):

```mmd
flowchart LR
  A[hello   world]
```

Input
([label-inner-whitespace/quoted-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/quoted-kept-input.mmd)):

```mmd
flowchart LR
  A[" text "]
```

Output
([label-inner-whitespace/quoted-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/quoted-kept-output.mmd)):

```mmd
flowchart LR
  A[" text "]
```

Input
([label-inner-whitespace/leading-whitespace-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-kept-input.mmd)):

```mmd
flowchart LR
A[ /x/]
B( -x-)
C(( -x))
D[/ "x /]
H[ %%{init: {}}%%/x/]
I{ -x }
J> x@ ]
```

Output
([label-inner-whitespace/leading-whitespace-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-kept-output.mmd)):

```mmd
flowchart LR
  A[ /x/ ]
  B( -x- )
  C(( -x ))
  D[/ "x /]
  H[ %%{init: {}}%% /x/ ]
  I{ -x }
  J> x@ ]
```

Input
([label-inner-whitespace/leading-whitespace-before-question-end-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-before-question-end-kept-input.mmd)):

```mmd
flowchart LR
B[/ -x/?]
C[/ -x/=]
```

Output
([label-inner-whitespace/leading-whitespace-before-question-end-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-before-question-end-kept-output.mmd)):

```mmd
flowchart LR
  B[/ -x/?]
  C[/ -x/=]
```

Input
([label-inner-whitespace/leading-whitespace-at-sign-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-at-sign-kept-input.mmd)):

```mmd
flowchart LR
A[ user@example.com ]
B-->| x@ |C
D-->| y@z |E
F[ @x ]
G[ x@ y ]
H[ a@b@ ]
I(( x@ ))
```

Output
([label-inner-whitespace/leading-whitespace-at-sign-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-at-sign-kept-output.mmd)):

```mmd
flowchart LR
  A[ user@example.com ]
  B -->| x@ | C
  D -->| y@z | E
  F[ @x ]
  G[ x@ y ]
  H[ a@b@ ]
  I(( x@ ))
```

### Link label form

A link label keeps the form it is written in: text between two arrows, or text
between `|` after the arrow. Keeping the written form is a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

[fixture: link-label-form/other-link-kinds-kept] [fixture:
link-label-form/flowchart-header-both-forms-kept]

Turning one form into the other would need rules for labels that hold a `|`:
`A -- a|b --> B` is accepted, and `A -->|a|b| B` is not.

[fixture: link-label-form/pipe-in-text-between-arrows-kept]

The label of a link of a swimlane diagram is printed between `|`, since
[rule 3](./printed-form.md#3-a-spelling) takes the spelling used at least twice
as often in the examples in the documentation of mermaid.js, which use that form
12 times and the other none. This holds for a label of plain text (ASCII letters
and digits, spaces, `_`, `,`, `?`, `!`, and `%%`) and for the eight arrows
`-->`, `---`, `--o`, `--x`, `-.->`, `-.-`, `==>`, and `===`: `A -- text --> B`
is printed `A -->|text| B`. A label that holds a `|`, a string, and a Markdown
label stay in the written link form in a flowchart. A `%%` counts as plain text
since a `%%` in a label starts no comment (`A -- a%%b --> B` is printed
`A -->|a%%b| B`). A swimlane Markdown label is printed between `|` too:
``A -- "`text`" --> B`` is printed ``A -->|"`text`"| B``. A swimlane label whose
quotes can be removed, and that is then plain text, is printed between `|` by
the same rule 3. A `-` is not among the characters above, so `A -- "a-b" --> B`
becomes `A -- a-b --> B`. Where the label is plain text, `A -- "text" --> B`
becomes `A -->|text| B`. In a swimlane diagram, `I -- left|right --> J` stays,
since every version of mermaid.js that counts rejects `I -->|left|right| J` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: link-label-form/swimlane-unquoted-label-with-hyphen-kept] [fixture:
link-label-form/swimlane-non-ascii-label-kept] [fixture:
link-label-form/swimlane-arrows-to-pipes] [fixture:
link-label-form/swimlane-markdown-label-to-pipes] [fixture:
link-label-form/swimlane-percent-labels-to-pipes] [fixture:
link-label-form/swimlane-label-outside-ascii-kept]

The change drops the whitespace between the arrows and the label, a no-break
space or an ideographic space too, so the label of a swimlane or an agentflow
diagram takes its form in one run. Where LF or CR stands between the parts of
the link, the link stays in the written form. On a line that holds none of
`style`, `classDef`, and `direction`, a U+2028 or a U+2029 between those parts
is dropped as a space is where a word or one of `[`, `]`, `(`, `)`, `|`, `"`,
and `:` follows it. Before another character, as before a label that starts with
`?`, and between a label and the closing arrow after it, the link stays in the
written form too.

[test: swimlane label between two arrows after U+00A0] [test: swimlane label
between two arrows before U+3000] [test: swimlane label between two arrows after
U+2028] [test: swimlane label between two arrows before U+2028] [test: swimlane
label between two arrows that starts with a question mark after U+2029] [test:
agentflow label between two arrows that starts with a question mark after
U+2028] [test: agentflow label between pipes after U+00A0] [test: agentflow
label between pipes with U+00A0 after the arrow] [fixture:
link-label-form/swimlane-line-break-joined] [fixture:
link-label-form/agentflow-line-break-joined] [test: swimlane link with CR after
the closing arrow]

A swimlane link stays in its written form where the line break between the
closing arrow and the next node stays, as beside a comment (see
[Multi-line statements](#multi-line-statements)), and where a U+2028 or a U+2029
stands between the two with no line break, even inside a directive. Every
version of mermaid.js that counts rejects a line feed after the second `|` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
When the gap contains U+2028 or U+2029 and no LF or CR, and the label could
otherwise move between `|`, the printer keeps the text from the opening arrow
through the first token of the next node as written. This is the range needed
for the rule to hold on the first formatting. If the separator became a space,
the second formatting could move the label between `|`.

A swimlane link also stays between two arrows where writing its label between
`|` would change which `;` the line rule ignores (see
[Semicolons](#semicolons)), since the two forms have their spaces at other
places: `A["style:"]-- t -->B["#x;"]` stays. A statement written on several
lines is compared as its lines are printed, joined or not:
``A[style:]--a@-- "`#x;`"``, a line break, and `-->B` is printed
``A[style:]--a@-- "`#x;`" --> B``. Where a line break between the tokens of the
link stays, the label stays between the arrows too, since between `|` the break
would be gone, as in `A[style:]-- x`, a line break, and `-->B["#y;"]`. Where the
break before the link stays, the label moves, as in `A[style:]--a@`, a line
break, and ``-- "`#x;`" -->B``.

[fixture: link-label-form/swimlane-arrows-in-line-rule-semicolon-kept] [fixture:
link-label-form/swimlane-markdown-arrows-in-line-rule-semicolon-kept] [fixture:
link-label-form/swimlane-markdown-emoji-arrows-in-line-rule-semicolon-kept]
[fixture: link-label-form/swimlane-arrows-in-line-rule-two-links] [fixture:
link-label-form/swimlane-joined-lines-in-line-rule-semicolon-kept] [fixture:
link-label-form/swimlane-joined-lines-in-line-rule-two-links] [fixture:
link-label-form/swimlane-kept-break-inside-link-arrows-kept] [fixture:
link-label-form/swimlane-kept-break-before-link-to-pipes] [fixture:
link-label-form/swimlane-joined-lines-other-statement-on-the-line-kept]
[fixture:
link-label-form/swimlane-joined-lines-label-reaching-onto-the-line-kept]
[fixture: link-label-form/swimlane-label-reaching-onto-the-line-kept] [test:
U+2028 in a label of a statement before, on the same lines, in a swimlane]
[test: U+2028 in a comment after a link label, in an agentflow diagram] [test:
U+2028 before a comment line that joins the lines of a statement, in a swimlane]

[fixture: link-label-form/swimlane-line-break-after-arrow] [fixture:
link-label-form/swimlane-line-break-after-ignored-semicolon] [test: swimlane
label between two arrows with U+2028 after the closing arrow] [test: swimlane
label between two arrows with U+2029 after the closing arrow] [test: swimlane
link before two U+2028] [test: swimlane link before U+2028 and a space] [test:
swimlane link with U+2028 inside a closed directive] [test: swimlane link with
U+2028 inside an unclosed directive] [test: swimlane label between two arrows
with a directive after U+2028] [test: swimlane link with a directive before
U+2028] [test: swimlane label between two arrows with a directive between two
U+2028] [test: swimlane link before U+2028 in a chain on a style line] [test:
swimlane link before U+2028 on a line that loses its semicolons] [test: swimlane
link before an ignored semicolon and U+2028] [test: swimlane link before U+2028
and a comment line] [test: swimlane link before U+2028 in a subgraph] [test:
swimlane link before U+2028 and LF]

After the second `|`, mermaid.js 11.x reads at most one whitespace character. A
directive there stands after the one space and touches the node (see
[Directives](#directives)). `A -- a -->%%{init: {}}%%B` is printed
`A -->|a| %%{init: {}}%%B`. Where the line rule of mermaid.js may read the
whitespace (see [Semicolons](#semicolons)), each side of the directive keeps
whether it holds whitespace, a run becoming one space. Where both sides then
hold whitespace, the link stays in the written form.

[fixture: link-label-form/swimlane-directive-after-arrow-to-pipes] [fixture:
link-label-form/swimlane-directive-after-arrow-in-line-rule-kept] [fixture:
link-label-form/swimlane-directive-after-arrow-in-line-rule-to-pipes] [fixture:
link-label-form/swimlane-two-spaces-before-directive-in-line-rule-to-pipes]

On a line printed as written, no run becomes one space. The link keeps its
written form if mermaid.js reads more than one whitespace character between the
closing arrow and the node. Directives, the whitespace an unclosed directive
takes after it, and the `;` that the line rule ignores do not count.
`A["style:#x"] -- a --> B;;C` with two spaces before `B` stays, and with one
space it is printed `A["style:#x"] -->|a| B;;C`.

[fixture: link-label-form/swimlane-two-spaces-on-line-as-written-kept] [fixture:
link-label-form/swimlane-one-space-on-line-as-written-to-pipes] [fixture:
link-label-form/swimlane-directive-on-line-as-written-kept] [fixture:
link-label-form/swimlane-unclosed-directive-on-line-as-written-to-pipes] [test:
swimlane link with one space before an ignored semicolon on a kept line] [test:
swimlane link with spaces around an ignored semicolon on a kept line]

In a swimlane diagram, the label stays between the arrows where the last `=` of
the closing arrow and the `"` immediately after it start a quoted HTML attribute
value. Moving `wide` in `B == wide ==="C"` would separate the `=` and the `"`,
so mermaid.js would read `"C"` as a string where it expects a node id. Every
version that counts rejects `B ===|wide| "C"` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: link-label-form/swimlane-thick-link-tag-id] [fixture:
link-label-form/swimlane-thick-link-tag-id-quoted] [fixture:
link-label-form/swimlane-thick-link-tag-id-markdown]

In a swimlane diagram, link labels containing `"` stay in place if the usual
form of the diagram would change which `"` mermaid.js reads as `'` in an HTML
tag. After `%% <a`, both ``A -- "`x="v"`" --> B`` and the next link
`C -- "go" --> D` keep their labels in place (see
[Strings between `"`](./compatibility.md#strings-between-)).

[fixture: link-label-form/swimlane-tag-quote-pair-other-link] [fixture:
link-label-form/swimlane-tag-quote-pair-plain-label] [fixture:
link-label-form/swimlane-tag-quote-pair-arrow-without-head]

Input
([link-label-form/kept-input.mmd](../tests/fixtures/flowchart/link-label-form/kept-input.mmd)):

```mmd
flowchart LR
  A -- text --> B
  C -->|text| D
```

Output
([link-label-form/kept-output.mmd](../tests/fixtures/flowchart/link-label-form/kept-output.mmd)):

```mmd
flowchart LR
  A -- text --> B
  C -->|text| D
```

### Chains

A chain of links stays on one line, as written.

[fixture: chains/labelled-links-kept]

It is not split into one link per line: a line is not wrapped, a form decided
under [rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Line wrapping](#line-wrapping)).

[fixture: chains/split-after-semicolon]

Input
([chains/kept-input.mmd](../tests/fixtures/flowchart/chains/kept-input.mmd)):

```mmd
flowchart LR
  A --> B --> C
  D & E --> F
```

Output
([chains/kept-output.mmd](../tests/fixtures/flowchart/chains/kept-output.mmd)):

```mmd
flowchart LR
  A --> B --> C
  D & E --> F
```

### Line wrapping

Lines are not wrapped, whatever Prettier's `printWidth` option says, a form
decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
except that a data block `@{ … }` on one line whose line is wider than
`printWidth` prints on several lines under the conditions of
[Data blocks](#data-blocks), also a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: line-wrapping/print-width-ignored]

Input
([line-wrapping/long-line-kept-input.mmd](../tests/fixtures/flowchart/line-wrapping/long-line-kept-input.mmd)):

```mmd
flowchart LR
  AAAAAAAAAAAAAAAAAAAA --> BBBBBBBBBBBBBBBBBBBB --> CCCCCCCCCCCCCCCCCCCC --> DDDDDDDDDDDDDDDDDDDD
```

Output
([line-wrapping/long-line-kept-output.mmd](../tests/fixtures/flowchart/line-wrapping/long-line-kept-output.mmd)):

```mmd
flowchart LR
  AAAAAAAAAAAAAAAAAAAA --> BBBBBBBBBBBBBBBBBBBB --> CCCCCCCCCCCCCCCCCCCC --> DDDDDDDDDDDDDDDDDDDD
```

### Accessibility lines

An ordinary accessibility line prints `accTitle: value` or `accDescr: value`:
the colon touches the keyword, one ASCII space precedes the value, and
whitespace at both ends of the value is dropped. An accessibility keyword names
a value, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives its
colon the spacing of a key for spaces and tabs, as Prettier prints `x = {a : 1}`
as `x = { a: 1 };`, and removes spaces and tabs at the end of its line.

[fixture: accessibility-lines/tight-colon] [fixture:
accessibility-lines/spaced-colon] [fixture:
accessibility-lines/spaced-colon-after-keyword-before-directive] [fixture:
accessibility-lines/value-runs-collapsed]

Follow the sibling diagram types unless the diagram has a reason of its own.
Flowchart has none for an ordinary accessibility line, so it uses the same
compact form as [C4](./c4.md#accessibility-lines), [class](./class.md#labels)
and [usecase](./usecase.md#direction-and-accessibility).

A run of spaces and tabs inside the value of an `accDescr` is printed as one
space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle` stays as written, since every version that counts
draws the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
inline `%%` and `#` remain value text.

[fixture: accessibility-lines/value-runs-collapsed] [fixture:
accessibility-lines/block-runs-collapsed] [fixture:
accessibility-lines/inline-percent-hash] [fixture:
accessibility-lines/swimlane-title-runs-kept] [fixture:
accessibility-lines/acctitle-runs-kept] [test: flowchart accTitle runs beside
U+2028, U+2029, and U+00A0] [test: swimlane accTitle runs beside U+2028, U+2029,
and U+00A0]

An empty or whitespace-only value keeps the statement form, `accTitle:` or
`accDescr:`, without a following space, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes the spaces
and tabs at the end of a line.

[fixture: accessibility-lines/empty-title] [fixture:
accessibility-lines/empty-description] [corpus fixture:
flowchart/gram-acc-title-empty-at-end] [corpus fixture:
flowchart/db-acc-descr-empty-replaces]

Mermaid reads ordinary text on the next line after the colon as the value; join
that text onto the keyword's line. An accessibility keyword gives the diagram
its title or description, making its colon a key colon.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints no whitespace
before that colon, for spaces and tabs, and one space before the value on the
same line, for spaces, tabs, and line breaks, including a value read from the
next line.

[fixture: accessibility-lines/next-line-values]

A comment, or a directive that starts a line, prevents compact joining, while a
line break after a directive that ends a line is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
mermaid.js rejects `accTitle: %% actual comment` followed by
`Comment-separated title` and the node `A` on separate lines. Keep the previous
[Multi-line statements](#multi-line-statements) layout: continuation lines,
including comment and directive lines, stand one level deeper than the keyword;
the comment/directive text and the line breaks beside them remain. A line break
before the colon is joined with nothing there, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for a key
colon. Other rules keep text with its whitespace as written, and keep a line in
place because mermaid.js rejects moving it. Flowchart skips a comment after the
colon to read the later value. This preserves the existing continuation rule
when ordinary joining does not apply. A directive whose lines after the first
start with `*` is the exception: the spaces at the start of those lines change,
as [Directives](#directives) says.

[fixture: accessibility-lines/next-line-comment-kept] [fixture:
accessibility-lines/description-comment-continuation] [fixture:
accessibility-lines/inline-directive-kept] [fixture:
accessibility-lines/break-before-colon-joined] [fixture:
accessibility-lines/next-line-directive-kept] [fixture:
accessibility-lines/title-directive-continuation]

The compact form does not override
[Statements one per line](#statements-one-per-line): where another statement
stands on a line that keeps its statements together, the accessibility text and
the whitespace beside its `;` stay as written. An accessibility statement that
stands alone on its line is printed as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says, also where
its value holds a `;` (`accDescr: a  b;c  d` is printed `accDescr: a b;c d`). A
directive before or after the statement on its line is no other statement. A
statement written over several lines is kept as written when joining its lines,
with one space or with nothing, could change which `;` the line rule ignores;
any other statement over several lines is joined as usual, also when it holds a
`;`.

[fixture: accessibility-lines/semicolon-value-kept] [fixture:
accessibility-lines/neighbour-semicolon-kept] [test: a directive after an
ignored semicolon in an accessibility line of a graph diagram] [test: a
directive before a description of a graph diagram that holds a semicolon]

A `;` alone does not prevent joining, because
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a key colon no
whitespace before it, for spaces and tabs, and one space after it, for spaces,
tabs, and line breaks, including before a value read from the next line.

[fixture: accessibility-lines/next-line-semicolon-joined]

Direction-text lines keep their text, line breaks and indentation under
[Indentation](#indentation), apart from a line that an accessibility statement
starts and ends on, which is formatted apart from its indentation as that
section says, and other documented kept-line reasons still take priority.
Joining `accTitle:direction`, a comment line, and `TB` into the one line
`accTitle: direction TB` changes the Db: the written text has the title
`direction` and a vertex `TB`, and the joined text has the title `direction TB`;
the figures differ too: every version that counts draws another figure for the
joined text (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: accessibility-lines/direction-text-column-kept] [fixture:
accessibility-lines/next-line-direction-kept] [fixture:
accessibility-lines/direction-text-after-comment-kept]

Configured indentation, including its minimum at `tabWidth: 0` and `useTabs`,
applies to ordinary lines; those options also retain these exceptions.
`accTitle: direction LR` stays unindented, since every version of mermaid.js
that counts reads it indented as the direction `LR` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: accessibility-lines/zero-width] [fixture: accessibility-lines/tabs]

CR follows the shared line-ending normalization. Accepted NBSP, U+2028 and
U+2029 in the exterior gaps normalize under the same colon/value rules, while
internal value characters and whitespace beside a kept `;` stay written. In a
colon-form accessibility statement, mermaid.js ends the value at LF; internal
U+2028 and U+2029 stay as written because replacing them with LF changes the
accessible text. These characters use escaped inline tests.

[corpus fixture: flowchart/db-acc-title-line-separator]

[test: graph accessibility: flowchart cr-lines] [test: graph accessibility:
flowchart unicode-gaps] [test: graph accessibility: flowchart unicode-values]
[test: graph accessibility: flowchart unicode-semicolon-kept]

A closed description block with no text or trivia prints its interior as `{}`,
including when its braces contained spaces or blank lines. The exterior
keyword-to-brace gap prints one space, even when the tokens originally touched,
so the keyword and body opener remain distinct: `accDescr {}`.

[fixture: accessibility-lines/empty-block-touching-keyword]

Follow usecase's form, with the same sibling-diagram reason as the colon lines.

[fixture: accessibility-lines/empty-block-tight] [fixture:
accessibility-lines/empty-block-spaced] [fixture:
accessibility-lines/empty-block-lines]

Accepted NBSP, U+2028 and U+2029 inside an otherwise empty block also disappear.

[test: accessibility blocks: flowchart empty-block-unicode]

Kept-line exceptions still take priority, and a block of several lines that
holds comment lines, or a directive on a line of its own, retains its layout. At
the top level, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line one level deeper than the line that opens the block,
as Prettier prints the lines inside a block.

[fixture: accessibility-lines/empty-block-semicolon-kept] [fixture:
accessibility-lines/empty-block-directive-line-kept] [fixture:
accessibility-lines/empty-block-directive-line-in-subgraph] [fixture:
multi-line-values/accdescr-block-comment-only]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility-lines/block-tight-text] [fixture:
accessibility-lines/block-spaced-text] [fixture:
accessibility-lines/block-padded-text] [fixture:
accessibility-lines/block-left-padding-only] [fixture:
accessibility-lines/block-right-padding-only]

The documentation of mermaid.js has no example of a block on one line.

Multiline body columns follow the top-level or subgraph rules in
[Multi-line values](#multi-line-values), and a closing brace on its own line
stands at the level of the line that holds the `{`, whether written at column
zero or indented.

[fixture: accessibility-lines/block-close-column-zero] [fixture:
accessibility-lines/block-close-indented] [fixture:
accessibility-lines/block-comment-close-column-zero] [fixture:
accessibility-lines/block-comment-close-indented]

The same empty-block and closer rules apply with the minimum body step at
`tabWidth: 0`.

[fixture: accessibility-lines/block-zero-width]

Input (escaped):
`"flowchart LR\naccTitle:Compact title\naccDescr:Compact description"`.

Output
([accessibility-lines/tight-colon-output.mmd](../tests/fixtures/flowchart/accessibility-lines/tight-colon-output.mmd)):

```mmd
flowchart LR
  accTitle: Compact title
  accDescr: Compact description
```

Input (escaped): `"flowchart LR\naccDescr {a}\nA[Block spacing]"`.

Output
([accessibility-lines/block-tight-text-output.mmd](../tests/fixtures/flowchart/accessibility-lines/block-tight-text-output.mmd)):

```mmd
flowchart LR
  accDescr: a
  A[Block spacing]
```

Input (escaped):
`"flowchart LR\naccDescr: previous description\naccDescr { }\nA[Empty spacing]"`.

Output
([accessibility-lines/empty-block-spaced-output.mmd](../tests/fixtures/flowchart/accessibility-lines/empty-block-spaced-output.mmd)):

```mmd
flowchart LR
  accDescr: previous description
  accDescr {}
  A[Empty spacing]
```

Input (escaped):
`"flowchart LR\naccTitle:\n%%{init: {}}%%\nTitle after directive\nA[Continuation]"`.

Output
([accessibility-lines/title-directive-continuation-output.mmd](../tests/fixtures/flowchart/accessibility-lines/title-directive-continuation-output.mmd)):

```mmd
flowchart LR
  accTitle:
    %%{init: {}}%%
    Title after directive
  A[Continuation]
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
with the spaces and tabs between it and the text before it on its line. Where a
comment line follows a U+2028 or a U+2029 that stands after text on its line,
the whole block stays as written, with the spaces and tabs at the end of each of
its lines, as a statement with such a comment line does (see
[Multi-line statements](#multi-line-statements)).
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

[test: accessibility blocks: flowchart runs before an ignored semicolon that
text follows] [test: accessibility blocks: flowchart runs before an ignored
semicolon in a text of two lines] [test: accessibility blocks: flowchart runs
before an ignored semicolon that only a directive follows] [test: accessibility
blocks: flowchart no-break space before a comment line stays] [test:
accessibility blocks: flowchart no-break space before a directive line after
text stays] [test: accessibility blocks: flowchart no-break space in a block
printed with the colon is left out] [test: accessibility blocks: flowchart
no-break space on the line of the brace before a comment line] [fixture:
accessibility-lines/block-run-before-ignored-semicolon] [fixture:
accessibility-lines/block-trailing-whitespace] [fixture:
accessibility-lines/block-trailing-tab] [fixture:
accessibility-lines/block-trailing-before-comment-line] [fixture:
accessibility-lines/block-trailing-before-directive-line] [fixture:
accessibility-lines/block-trailing-before-closed-directive] [fixture:
accessibility-lines/block-trailing-semicolon] [fixture:
accessibility-lines/block-trailing-text-on-brace-line] [fixture:
accessibility-lines/swimlane-block-trailing-whitespace] [fixture:
accessibility-lines/swimlane-block-trailing-tab] [fixture:
accessibility-lines/swimlane-block-trailing-before-comment-line] [fixture:
accessibility-lines/swimlane-block-trailing-before-directive-line] [fixture:
accessibility-lines/swimlane-block-trailing-before-closed-directive] [fixture:
accessibility-lines/swimlane-block-trailing-semicolon] [fixture:
accessibility-lines/swimlane-block-trailing-text-on-brace-line] [test:
accessibility blocks: flowchart no-break-space-at-line-ends] [test:
accessibility blocks: flowchart
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
flowchart line-separator-after-the-opening-brace] [test: accessibility blocks:
flowchart whitespace-before-line-separators-kept] [test: accessibility blocks:
swimlane no-break-space-at-line-ends] [test: accessibility blocks: swimlane
whitespace-before-line-separators-kept] [test: accessibility blocks: flowchart
whitespace-at-the-end-of-the-text] [test: accessibility blocks: swimlane
whitespace-at-the-end-of-the-text] [fixture:
multi-line-values/accdescr-block-subgraph-directive-run-one-space] [test:
accessibility blocks: flowchart line joined by a comment line keeps its spaces]
[test: accessibility blocks: flowchart line joined by a comment line before the
brace] [test: accessibility blocks: swimlane line joined by a comment line keeps
its spaces] [test: accessibility blocks: swimlane line joined by a comment line
before the brace]

A `{` that stands on a line of its own, after the `accDescr` line, a comment, or
a directive, stands one level deeper than the statement. The lines between the
braces stand one level deeper than the `{`, and the closing `}` stands at the
level of the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this, as Prettier prints the closing line of a block at the level of the
line that opens it.

[fixture: multi-line-values/brace-on-a-later-line] [fixture:
multi-line-values/swimlane-brace-on-a-later-line-unclosed] [fixture:
multi-line-values/brace-on-a-later-line-unclosed] [fixture:
multi-line-values/brace-on-a-later-line-comment-only] [fixture:
multi-line-values/brace-on-the-next-line] [fixture:
multi-line-values/brace-after-a-directive]

### Multi-line statements

A line break inside a statement is joined where mermaid.js reads the joined line
the same, so a statement written over several lines is printed as it is written
on one line: `A -->`, a line break, and `B` is printed `A --> B`, and `click A`,
a line break, and `cb` is printed `click A cb`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the line break
between the units of a statement, inside the brackets of a shape, and between
the `|` of a link label and its text the form of the space, and a break after a
keyword, as in `direction`, a line break, and `LR`, is joined as
[section 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) says. A
data block written over lines keeps them, as [Data blocks](#data-blocks) says.

[fixture: multi-line-statements/continuation-in-subgraph] [fixture:
multi-line-statements/label-over-lines] [fixture:
multi-line-statements/click-joined] [fixture:
multi-line-statements/click-forms-joined]

Where the joined line would be read otherwise, the line break stays: beside a
comment, which takes the rest of its line; beside a directive that starts a line
(see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive));
inside a value, as in `click A call cb` with `()` on the next line, where it is
part of the name of the function, and after `subgraph a end`, whose name takes
it; where joining with one space or with nothing could change which `;` the line
rule ignores (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)); and before the
line of a `direction` that a value follows, which mermaid.js could read as a
direction line once it is joined to the text before it, as in the title of
`subgraph S[`, a line break, and `direction TB]`. The other line breaks of such
a statement are joined: `subgraph s[`, `direction TB`, and `]` on three lines
are printed as `subgraph s[` and `direction TB]`. A statement that ends on a
line which [Indentation](#indentation) keeps is printed as written, as `A -->`,
`B{{`, and `direction TB}}` on three lines are. Each later line of the statement
stands one level deeper than the first, and a line that starts with the closing
bracket of a shape, of a title, or of the parentheses of a call, or with the
closing `|` of a link label, stands at the level of the first line, as rule 1
gives for a line that closes a bracket.

[fixture: multi-line-statements/several-comments-inside] [fixture:
multi-line-statements/directive-inside] [fixture:
multi-line-statements/callback-name-line-break-kept] [fixture:
multi-line-statements/subgraph-name-ending-end-kept] [fixture:
multi-line-statements/direction-line-title-kept] [fixture:
multi-line-statements/direction-line-label-kept] [fixture:
multi-line-statements/direction-line-split-title-kept] [fixture:
multi-line-statements/direction-line-after-direction-joined] [fixture:
multi-line-statements/direction-line-ending-statement-kept] [fixture:
multi-line-statements/closing-marks-after-comment-lines]

The lines are joined where the line rule ignores the same `;` in the joined
lines as written, and also in them with no whitespace. The formatter adds and
removes spaces as it prints a statement, and the rule matches nothing with a
space that it does not match without it. So a break stays also where a space
that the formatter prints would keep the rule from matching: `A["style:"]-->`, a
line break, and `|text|B["#x;"]` keeps its break, although the space printed
before `-->` stands between the `:` and the `#`. The lines are read as written
too, since removing the whitespace can make a word that the statement does not
hold: in `A["class Def style:#x;"]-->`, a line break, and `B["style:#y;"]`, it
makes `classDef`, and the break stays. `A["style:#x;"]-->`, a line break, and
`B` are joined.

[fixture: multi-line-statements/line-rule-match-across-lines-kept] [fixture:
multi-line-statements/line-rule-match-across-lines-final-semicolon-kept]
[fixture: multi-line-statements/line-rule-match-across-lines-directive-kept]
[fixture: multi-line-statements/line-rule-match-across-lines-swimlane-kept]
[test: U+2028 before a link where the lines of a statement stay, in a flowchart]
[fixture: multi-line-statements/line-rule-word-made-without-whitespace-kept]
[fixture: multi-line-statements/line-rule-match-on-one-line-joined]

In a `click` statement, a line that stays after its ids, as after a comment
line, starts at the first column, since mermaid.js rejects whitespace there:
`click A`, a comment line, and `cb` is accepted, and the same with `cb` indented
is rejected. The comment lines, and the line after `click` or `call`, stand one
level deeper than the statement.

[fixture: multi-line-statements/click-comment-inside] [fixture:
multi-line-statements/click-comment-after-id-and-href] [fixture:
multi-line-statements/click-comment-after-keyword] [fixture:
multi-line-statements/click-line-rule-after-id-kept]

A line break inside a string is part of the string, which is printed as written,
and a later line that goes on inside it is not indented. Indenting a later line
inside a string would change what a click does: in every version that counts,
the link of `click C "x`, a line break, and `y"` goes to `xy`, and with four
spaces before `y"` to `x`, four spaces, and `y` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A line break at the start or the end of an argument of a call is joined with the
whitespace there, and a line break inside an argument stays: the function gets
the whitespace of the line with the argument, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps that line as
written, as Prettier keeps the text inside a template literal of JavaScript. A
comment or directive line between two arguments, or beside a parenthesis, stands
one level deeper than the statement, and a `)` that starts a line after it
stands at the level of the statement, as rule 1 gives for a line that closes a
bracket; mermaid.js removes a comment line with its indentation. So
`click A call f(a`, a line break, `%% c`, a line break, and `) "t"` keeps its
three lines, the comment line one level deeper and `) "t"` at the level of the
statement. Arguments with a comment or a directive inside an argument, or beside
other text on its line, are printed as written, and no later line of them is
indented. Arguments that stay as written in a case of the list under
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same),
as where the line rule would ignore another `;` of the joined line, still have a
comment or directive line between two arguments, and the line after it, one
level deeper. The other gaps of such a statement follow the ordinary rules:
`click   A "/u" "x` and `y"` on the next line is printed `click A "/u" "x` and
`y"`, as the statement on one line would be.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space for
spaces and tabs after `click` and between successive values, as Prettier prints
`return  x;` as `return x;` and the CSS declaration `margin: 1px    2px;` as
`margin: 1px 2px;`. A statement whose arguments hold `direction` and a value on
a later line is printed as written whole (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).

[fixture: multi-line-statements/click-string-over-lines-collapsed] [fixture:
multi-line-statements/click-callback-args-over-lines-collapsed] [fixture:
multi-line-statements/click-callback-args-comment-line-collapsed] [fixture:
whitespace-between-tokens/second-call-arguments-comment-lines] [fixture:
whitespace-between-tokens/swimlane-second-call-arguments-comment-lines]
[fixture: whitespace-between-tokens/callback-arguments-comment-line-separators]
[fixture:
whitespace-between-tokens/callback-arguments-directive-line-separators]
[fixture: multi-line-statements/click-string-over-lines-directive-inside]
[fixture: whitespace-between-tokens/callback-arguments-over-lines] [fixture:
whitespace-between-tokens/swimlane-callback-arguments-over-lines] [fixture:
whitespace-between-tokens/callback-arguments-comment-lines] [fixture:
whitespace-between-tokens/swimlane-callback-arguments-comment-lines] [fixture:
whitespace-between-tokens/callback-arguments-comment-inside-kept] [fixture:
whitespace-between-tokens/callback-arguments-comment-after-unsplit-comma-kept]
[fixture:
whitespace-between-tokens/swimlane-callback-arguments-comment-inside-kept]
[fixture:
whitespace-between-tokens/swimlane-callback-arguments-comment-after-unsplit-comma-kept]
[fixture:
whitespace-between-tokens/callback-arguments-over-lines-line-rule-kept]
[fixture:
whitespace-between-tokens/swimlane-callback-arguments-over-lines-line-rule-kept]
[fixture:
whitespace-between-tokens/callback-arguments-directive-line-before-closing]
[fixture:
whitespace-between-tokens/swimlane-callback-arguments-directive-line-before-closing]
[fixture:
whitespace-between-tokens/callback-arguments-directive-line-line-rule-kept]
[fixture:
whitespace-between-tokens/swimlane-callback-arguments-directive-line-line-rule-kept]

A directive, a `;`, a comment line, or an empty line beside it is treated as for
a statement on one line.

[fixture: multi-line-statements/click-string-over-lines-beside-directive]
[fixture: multi-line-statements/click-string-over-lines-with-semicolon]
[fixture: multi-line-statements/click-string-over-lines-semicolon-kept]
[fixture: multi-line-statements/click-string-over-lines-comment-and-empty-line]

A U+2028 or U+2029 before a string among its parts is printed as the gap of
spaces and tabs is, one space, also after a string that runs over lines, except
where [Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between the parts of a flowchart click statement with a string
over lines] [test: U+2029 between the parts of a flowchart click statement with
a string over lines] [test: U+2028 after the string of a flowchart click
statement with a string over lines] [test: U+2029 after the string of a
flowchart click statement with a string over lines]

A diagram header or subgraph header with a comment line after U+2028 or U+2029
keeps that span as written, except for the name `graph`, which is printed
`flowchart` there too: mermaid.js removes the comment line and its preceding
whitespace and joins the continuation to the preceding text. With a line break
in place of the U+2028 or U+2029, every version that counts reads the `TD` of
`flowchart`, U+2028, `%% c`, and ` TD` as a vertex, and draws no diagram for
`subgraph`, U+2028, `%% c`, and ` S` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: a comment line after U+2028 in a flowchart header] [test: a comment line
after U+2028 in a graph header] [test: a comment line after U+2029 in a
flowchart header] [test: a comment line after U+2028 in a flowchart subgraph
header] [test: a comment line after U+2029 in a flowchart subgraph header]

A statement with such a comment line keeps its span as written, from its start
to its end, for the same reason (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: a comment line after U+2028 in a flowchart statement] [test: a comment
line after U+2029 in a flowchart statement]

Input
([multi-line-statements/continuation-joined-input.mmd](../tests/fixtures/flowchart/multi-line-statements/continuation-joined-input.mmd)):

```mmd
flowchart LR
  A -->
B -->
      C
```

Output
([multi-line-statements/continuation-joined-output.mmd](../tests/fixtures/flowchart/multi-line-statements/continuation-joined-output.mmd)):

```mmd
flowchart LR
  A --> B --> C
```

Input
([multi-line-statements/comment-inside-input.mmd](../tests/fixtures/flowchart/multi-line-statements/comment-inside-input.mmd)):

```mmd
flowchart LR
  A -->
%% between
B
```

Output
([multi-line-statements/comment-inside-output.mmd](../tests/fixtures/flowchart/multi-line-statements/comment-inside-output.mmd)):

```mmd
flowchart LR
  A -->
    %% between
    B
```

Input
([multi-line-statements/click-joined-input.mmd](../tests/fixtures/flowchart/multi-line-statements/click-joined-input.mmd)):

```mmd
flowchart LR
  A
  click A
cb
```

Output
([multi-line-statements/click-joined-output.mmd](../tests/fixtures/flowchart/multi-line-statements/click-joined-output.mmd)):

```mmd
flowchart LR
  A
  click A cb
```

### Data blocks

Keep each `@{ ... }` attached to its vertex, without changing its keys and
values. The body of a block is one text that mermaid.js reads as YAML (see
[A text that the tree holds whole](./printed-form.md#a-text-that-the-tree-holds-whole)).
Four things change: the whitespace around an entry that YAML reads as no part of
its key or its value, the ends of a block on one line, the margin of an eligible
multiline block, and a block on one line whose line is too long, which prints on
several lines. Only whitespace, line breaks and the `,` between entries change.

A `label` keeps the whitespace that YAML reads as a part of it: inside the
quotes of a quoted one, its ends included, and between the words of a plain one.
A label that wraps is drawn with the spaces that it holds, so a label with two
spaces between two words, with spaces at its start, or with spaces at its end is
drawn differently from the same label with one space between its words and none
at its ends, in every version that counts and reads a data block, in a flowchart
and in a swimlane diagram alike (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: data-blocks/label-leading-run-kept] [fixture:
data-blocks/label-middle-run-kept] [fixture:
data-blocks/label-trailing-run-kept] [fixture: data-blocks/label-tabs-kept]
[fixture: data-blocks/label-leading-run-kept-swimlane] [fixture:
data-blocks/label-middle-run-kept-swimlane] [fixture:
data-blocks/label-trailing-run-kept-swimlane] [fixture:
data-blocks/label-tabs-kept-swimlane]

Each entry of a block that is read entry by entry prints as `key: value`: no
space before its colon, one between the colon and a value, one before a comment,
and, on one line, none before the `,` and one after it. No space or tab ends a
line, also after a comment. The keys, the values and the text of the comments
stay as written. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives these marks this whitespace, as Prettier prints the YAML
`{ shape : circle  , label: A }` as `{ shape: circle, label: A }` and
`label : Alpha    # d` as `label: Alpha # d`.

[fixture: data-blocks/entry-spacing-one-line] [fixture:
data-blocks/entry-spacing-lines]

An entry is read where its key is a plain or a quoted scalar and its value is a
quoted scalar that ends on its line, or a plain scalar that starts with none of
the characters that YAML gives a meaning (`&`, `*`, `!`, `|`, `>`, `%`, `@`, a
backquote, `{`, `[`, and `-`, `?` or `:` before whitespace) and holds no `:`
before whitespace or at its end. Whitespace follows the colon, or the colon ends
the entry; on one line, a quoted key may also touch its value, as in
`{"type":"queue"}`, where YAML reads the key and the value, while in
`shape:rect` it reads one key, `shape:rect`.

A block of one line is read where every entry is read so and has a value, no
`[`, `]`, `{`, `}` or comment stands in it outside the quotes, and it holds no
`%%`, which may start a directive, also not inside the quotes. Otherwise only
its ends change.

[fixture: data-blocks/entry-spacing-unread-kept] [fixture:
data-blocks/entry-spacing-valueless-entry-kept] [fixture:
data-blocks/entry-spacing-tag-value-kept] [fixture:
data-blocks/one-line-directive-padded]

The lines of a block of several lines are read where the block moves (see
below), no line holds an odd number of `"`, and each line that holds text is
such an entry, whose value may be empty, or a comment. A colon in a comment ends
no key, so a line such as `label # note  : x` is neither. A line of only spaces
and tabs then becomes empty. Otherwise every line keeps its text: a line of a
literal or folded scalar, of a text in quotes or a collection over several
lines, or of a list can be a part of a value, and a line with `%%` may hold a
directive. At `tabWidth: 0` a block of several lines does not move, so its lines
stay.

[fixture: data-blocks/entry-spacing-scalar-lines-kept] [fixture:
data-blocks/entry-spacing-list-lines-kept] [fixture:
data-blocks/entry-spacing-quoted-lines-kept] [fixture:
data-blocks/entry-spacing-quoted-key-line] [fixture:
data-blocks/entry-spacing-colon-in-comment-kept] [fixture:
data-blocks/entry-spacing-zero-width-kept]

Before mermaid.js reads the YAML of a block, it writes each line break between a
`"` and the next one, with the whitespace after it, as `<br/>`, also where YAML
reads those `"` as a part of a plain scalar or of a comment. A line with an odd
number of `"` leaves such a pair open over a line break, so every line of its
block keeps its text.

[fixture: data-blocks/entry-spacing-quotes-across-lines-kept] [fixture:
data-blocks/entry-spacing-blanks-in-quotes-kept]

A block on one line is printed with one space inside each end:
`A@{shape: circle}` and `A@{   shape: circle   }` become `A@{ shape: circle }`.
The braces hold names with their values, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
inside each end where the written gap is spaces, tabs, or nothing, as Prettier
prints `x = {a:1}` as `x = { a: 1 };`. mermaid.js reads the text of a block on
one line as a YAML flow mapping, with `{` and a line feed before it and a line
feed and `}` after it
([flowchart](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L160-L168),
[agentflow](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L364-L371),
[kanban](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/kanban/kanbanDb.ts#L118-L129),
[sequence](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/sequenceDb.ts#L164-L172)),
so the spaces and tabs at its ends carry no meaning.

[fixture: data-blocks/one-line-padded] [fixture:
data-blocks/one-line-padded-zero-width]

Only spaces and tabs are removed: other whitespace, such as U+00A0, is part of
the text. A U+00A0 at an edge of a one-line block is part of the text that
mermaid.js loads: replacing it with an ordinary space changes the Db (the loaded
label and its type) and the figure.

[test: data blocks: flowchart one line with no-break spaces at the ends]

A block that holds nothing but spaces and tabs, or nothing, is printed `@{}`:
mermaid.js reads an empty flow mapping, so the Db and the figure are the same
for `A@{}`, `A@{   }`, and `A@{ }`, and
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space inside
braces that hold nothing, as Prettier prints `x = { }` as `x = {}`. A sequence
diagram rejects `@{}` and accepts `@{   }`, so there the block is printed
`@{ }`.

[fixture: data-blocks/one-line-space-only-padded] [fixture:
sequence/multi-line-values/data-one-line-space-only]

A directive in the block keeps its text, since mermaid.js removes it before it
reads the block: `A@{shape: rect %%{init: {}}%%}` becomes
`A@{ shape: rect %%{init: {}}%% }`.

[fixture: data-blocks/one-line-directive-padded]

The block stays as written

- when its line is kept in full, as under the conditions below;

  [fixture: data-blocks/one-line-kept-line-kept]

- when it touches another block, with nothing or only directives between them,
  as in `}@{`: mermaid.js joins the text of two blocks that touch, so a space
  inside one end changes the text of both. An empty `@{}` adds nothing to that
  text, so `A@{label: Alpha}@{}` is padded;

[fixture: data-blocks/one-line-touching-blocks-kept] [fixture:
data-blocks/one-line-touching-empty-block-padded]

- when its text, without its directives, starts at the first column with `---`
  or `...` followed by a space, a tab, or the end, or with `%`. mermaid.js reads
  such a `---` or `...` as a YAML document marker, and a space before it makes
  it an ordinary string, so `A@{---}` is rejected while `A@{ --- }` is accepted;
  `%a: 1` is rejected with or without a space. A start such as `---x` is no
  marker, and `A@{---x}` becomes `A@{ ---x }`. A space or tab that is already
  there lets the block be padded;

  [fixture: data-blocks/compat-document-marker-data-block-kept] [fixture:
  data-blocks/one-line-directive-before-document-marker-kept] [fixture:
  data-blocks/one-line-document-marker-after-space-padded]

- when a U+2028 or U+2029 lies in it: mermaid.js wraps such a text as one line
  and reads it the same with or without the spaces, but the rule for a block on
  one line is limited to a text without any line break, these two included.

  [test: data blocks: flowchart one line with U+2028 inside] [test: data blocks:
  flowchart one line with U+2029 inside]

Blocks that do not touch are padded each, also several in one statement, and a
block of one line next to a block of several lines in the same statement. The
braces of each one-line block hold names with their values, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
inside each end for spaces and tabs, as Prettier prints `x = {a:1}` as
`x = { a: 1 };`.

[fixture: data-blocks/one-line-separate-blocks-padded]

Comments, directives, blank lines, empty description blocks and a discarded
statement `;` beside the block keep their own rules, and CRLF and CR follow
`endOfLine`.

[fixture: data-blocks/one-line-surrounding-trivia] [test: data blocks: flowchart
one line CRLF] [test: data blocks: flowchart one line CR]

A block on one line whose line is longer than `printWidth` prints on several
lines: one entry on each line, one level inside the statement, with the `}`
alone on a line at the column of the statement, as in a block of several lines
that moves (see below). This is a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
where the lines read better than the one line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the separate
closing `}` at the level of the opening line when the block opens on the
statement's line, as Prettier prints the closing line of a block. Prettier
chooses between the two forms: the block stays on its line where the line fits,
and where the line would still be too long up to the `{` (a long text of the
node stands before it), the lines would not shorten what is too long, so the
block stays, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
which splits a block only where the lines read better than the one line.

[fixture: data-blocks/long-split] [fixture:
data-blocks/long-prefix-too-long-kept] [fixture: data-blocks/one-line-padded]
[fixture: data-blocks/long-surrounding-trivia]

The width of the line is the width that Prettier measures, in which a tab counts
for nothing, so a line with tabs can be wider on the screen than it measures and
stay on its line, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
which splits a block only where the lines read better than the one line.

[fixture: data-blocks/long-tabs-not-counted]

mermaid.js reads the text of a block on one line as a YAML flow mapping, whose
entries a `,` separates, and the text of a block of several lines as a block
mapping, whose entries stand on lines of their own (the sources above). Both
read the same where every entry is a key and a value that the two readings read
alike, which the conditions below ensure. Each entry prints as `key: value`, as
above; a line break or `,` between entries stays where changing it is rejected
by some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The block splits only if

- it belongs to a flowchart, an agentflow or a kanban diagram. A sequence
  diagram rejects the lines of a block mapping, and the `@{` of a use case
  diagram holds its own syntax (see
  [Multi-line values](./sequence.md#multi-line-values) and
  [Native metadata](./usecase.md#native-metadata));

  [fixture: sequence/whitespace-between-tokens/data-block-long-kept] [fixture:
  usecase/native-metadata/long-block-kept]

- `tabWidth` is not zero, as for a block of several lines: at zero the block
  stays on one line, a form decided under
  [rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
  [Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
  which splits a block only where the lines read better than the one line;

  [fixture: data-blocks/long-zero-width-kept]

- the printer does not indent with tabs (`useTabs`): the statement stands after
  tabs and the lines of a split block after spaces, so their columns move with
  the width that an editor gives a tab, while a block on its line reads the same
  at every width. The lines would then read worse than the one line, which the
  form decided under rule 4 does not allow. A block on one line stays on its
  line;

  [fixture: data-blocks/long-use-tabs-kept]

- it is the only block of its statement and the last thing in it, on the first
  line of the statement: text after its `}` would stand after the `}` on a line
  of its own, which changes the form of the block, and the first line supplies
  the level of the statement; these limits are part of a form decided under
  [rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
  [Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
  which splits a block only where the lines read better than the one line;

  [fixture: data-blocks/long-text-after-kept] [fixture:
  data-blocks/long-two-blocks-kept] [fixture:
  data-blocks/long-after-comment-line-kept]

- it has at least two entries: the lines of a single entry would not shorten the
  line, and only add lines, so the block stays on one line, a form decided under
  [rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
  [Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)),
  which splits a block only where the lines read better than the one line;

  [fixture: data-blocks/long-one-entry-kept]

- every entry is read as above and has a value. A plain scalar that starts with
  a character that YAML gives a meaning, or holds a `:` before whitespace or at
  its end, is read differently by a block mapping than by a flow mapping. An
  entry without a value (`pos` in `{ pos, h: 60 }`, which some of the versions
  that count reject on a line of its own; see
  [Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
  an empty entry (after a trailing `,`), a value that is an anchor or an alias,
  and an entry such as `pos:t` are none of these;

  [fixture: data-blocks/long-entry-without-value-kept] [fixture:
  data-blocks/long-trailing-comma-kept] [fixture:
  data-blocks/long-indicator-value-kept] [fixture:
  data-blocks/long-colon-without-space-kept] [fixture:
  data-blocks/long-quoted-keys-split]

- no entry holds an odd number of `"`: the line break after it would stand
  between that `"` and the next one, where mermaid.js writes `<br/>` (see
  above). An escaped `\"` counts, and so does a `"` in a scalar in `'`;

  [fixture: data-blocks/long-odd-quotes-kept] [fixture:
  data-blocks/long-odd-escaped-quotes-kept] [fixture:
  data-blocks/long-paired-quotes-split]

- no `[`, `]`, `{` or `}` stands outside the quotes, and no comment (a `#` at
  the start or after whitespace): a flow collection in a value reads as one
  entry that is not one line, and a comment ends the line in a block mapping;

  [fixture: data-blocks/long-nested-kept] [fixture:
  data-blocks/long-comment-kept]

- no directive lies in it, and the conditions of the padding hold: no kept line
  and no block that touches it.

  [fixture: data-blocks/long-directive-kept] [fixture:
  data-blocks/long-kept-line-kept]

A value with a `:` that no whitespace follows, as in a URL, splits.

[fixture: data-blocks/long-url-value-split]

A block that was split is a block of several lines, which keeps its form when
formatted again.

Input
([data-blocks/long-split-input.mmd](../tests/fixtures/flowchart/data-blocks/long-split-input.mmd)):

```mmd
flowchart LR
A@{ shape: rect, label: "A process step with a long label", pos: "t", h: 60, constraint: "on" }
```

Output
([data-blocks/long-split-output.mmd](../tests/fixtures/flowchart/data-blocks/long-split-output.mmd)):

```mmd
flowchart LR
  A@{
    shape: rect
    label: "A process step with a long label"
    pos: "t"
    h: 60
    constraint: "on"
  }
```

For an eligible multiline block, move every body line by the same number of
ASCII spaces (a comment line is placed as said below) until the shallowest line
with text stands one level inside the line that opens the block. This preserves
relative indentation, including nested YAML, and can move lines inward or
outward. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
shallowest line there, as Prettier prints the lines inside a block, and the
lines move by the same number, since YAML reads the nesting from the indentation
of the lines against one another. A `}` alone on its line aligns with the line
that opens the block, and a `}` after the text of the block is printed on a line
of its own too, without the spaces and tabs before it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of
that separate closing `}` when the block opens on the statement's line: the
closing line stands at the level of the opening line, as Prettier prints the
closing line of a block. YAML drops the line break and the spaces at the end of
a plain or a quoted scalar, so its value is the same. In a block that holds a
literal or folded scalar (`|` or `>`), the spaces and tabs before the `}` stay
at the end of the line of the text, since they can be a part of the scalar. In a
block that holds `|+` or `>+`, the `}` stays after the text: these keep every
line break at the end of the scalar, and a line break before the `}` would be
one more. A `|` or a `>` after a directive counts too, as in `label: %%{x}%%|`,
since mermaid.js removes the directive before it reads the block.

[fixture: data-blocks/zero-and-shallow] [fixture: data-blocks/deep-nested-yaml]
[fixture: data-blocks/closing-after-text] [fixture:
data-blocks/closing-after-literal-text] [fixture:
data-blocks/closing-after-folded-text] [fixture:
data-blocks/closing-after-folded-strip-text] [fixture:
data-blocks/closing-after-folded-keep-text] [fixture:
data-blocks/closing-after-strip-text] [fixture:
data-blocks/closing-after-keep-text] [fixture:
data-blocks/closing-after-tagged-keep-text] [fixture:
data-blocks/closing-after-keep-indicator-line] [fixture:
data-blocks/closing-after-blank-line] [fixture:
data-blocks/directive-before-a-literal-scalar-mark-spaces-kept] [fixture:
data-blocks/directive-before-a-mark-that-keeps-line-breaks-kept]

Move a block only when all these conditions hold; otherwise keep its columns as
written:

- A line break follows `@{`, after spaces and tabs at most. Mermaid counts the
  first line's columns from the opener and later lines from the source margin:
  indenting `label: x` after an opening line `A@{ shape: rect` makes accepted
  YAML fail.

  [fixture: data-blocks/inline-opening-kept]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no spaces or
tabs at the end of a line, so those after the opener go.

[fixture: data-blocks/opening-padding-trimmed] [fixture:
data-blocks/opening-tab-trimmed]

- Each body line's leading whitespace consists only of ASCII spaces. Mermaid
  rejects tab-indented YAML in flowchart and kanban, and the movement counts
  spaces. A sequence diagram reads the one line of its block after tabs too, and
  there the tabs become spaces (see
  [Multi-line values](./sequence.md#multi-line-values)).

  [test: data blocks: JSON leading tab kept]

- The block holds no directive that spans lines, and no line of it holds only
  directives, or only directives and the `}`. A move would change the text of a
  directive that spans lines. A directive whose lines after the first start with
  `*` is the exception: the spaces at the start of those lines change, as
  [Directives](#directives) says.

[fixture: data-blocks/directive-on-a-value-line-moved] [fixture:
data-blocks/directive-inside-kept] [fixture:
data-blocks/directive-before-closer-kept] [fixture:
data-blocks/directive-over-lines-kept]

- If the shallowest text starts at column zero, no such line starts with `---`,
  `...`, or `%`. Moving a document marker or YAML directive away from column
  zero can make accepted YAML fail.

  [fixture: data-blocks/document-start-kept] [fixture:
  data-blocks/document-end-kept] [fixture: data-blocks/yaml-directive-kept]

- A `}` is alone on its line only when spaces and nothing else stand before it,
  and those spaces are no more than the shallowest line with text. Mermaid reads
  the whitespace before the `}` as the last line of the block text, which a
  literal or folded scalar keeps: a deeper run of spaces is a line with spaces
  of its own, and moving the `}` to the statement would remove it. A tab, a
  no-break space or U+2028 before the `}` is a character of that line too, so
  the row is a body row and its leading whitespace is not spaces. A run of
  spaces as wide as the shallowest line moves.

  [fixture: data-blocks/closing-deeper-kept] [fixture:
  data-blocks/closing-tab-kept] [fixture: data-blocks/closing-equal-depth]
  [test: data blocks: flowchart NBSP before the closer] [test: data blocks:
  flowchart U+2028 before the closer] [test: data blocks: flowchart U+2029
  before the closer]

- `tabWidth` is not zero: zero supplies no inner indentation step.

  [fixture: data-blocks/zero-width-kept]

- No line after the line of the `@{` belongs to a line kept in full, including
  one protected by the semicolon line rule. Moving part of such a line would
  violate its preservation. The line of the `@{` does not move with the lines of
  the block, so it may be such a line.

[fixture: data-blocks/kept-body-line] [fixture:
data-blocks/kept-opening-line-body-moved]

- The printer sets the column of the line that the `{` of the block stands on:
  the first line of the statement, a later line that starts between two units of
  the statement, as after a comment line that follows `A -->`, which stands one
  level inside the statement, or the line of the `}` of a block of the statement
  that moved. A line break inside a label or a directive starts a line whose
  column is as written, and so does the line after a `}` that stays after its
  text, so a block on such a line keeps its columns.

  [fixture: data-blocks/later-statement-line-moved] [fixture:
  data-blocks/later-statement-line-after-comment-moved] [fixture:
  data-blocks/long-continuation-split] [fixture:
  data-blocks/label-line-break-before-block-kept] [fixture:
  data-blocks/directive-line-break-before-block-kept] [fixture:
  data-blocks/second-block-moved] [fixture:
  data-blocks/two-blocks-closing-after-text] [fixture:
  data-blocks/second-block-after-keep-text-kept]

- The block touches no other block that holds a text, with nothing or only
  directives between them, as in `}@{`: mermaid.js reads the text of two blocks
  that touch as one, whose columns a move would split. An empty `@{}` adds
  nothing to that text. A block of one line in a statement with a block of
  several lines is padded unless it touches it, with the one space inside braces
  that hold names with their values that
  [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces
  and tabs.

[fixture: data-blocks/touching-multiline-blocks-kept] [fixture:
data-blocks/adjacent-single-line-after-kept] [fixture:
data-blocks/adjacent-single-line-before-kept] [fixture:
data-blocks/touching-empty-block-moved] [fixture:
data-blocks/separate-single-line-block-moved] [fixture:
data-blocks/separate-one-line-next-to-multiline-padded] [fixture:
data-blocks/edge-adjacent-single-line-kept]

With `useTabs`, a statement that holds a data block (`@{ … }`) of several lines
is printed as written, the indentation of its first line included, a form
decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
mermaid.js rejects a tab before the lines of a block, so they are indented with
spaces, which stand right for one width of a tab only. A node line alone,
indented to the depth of the statement while the lines stay where they are,
would stand right of the content and the `}` of the block wherever the author
wrote them no deeper than the node line, and the block would read inside out.
The statement stays where the author put it, which may be shallower than the
statements around it, as it was in the input, and a block that the author has
aligned with the node stays aligned. mermaid.js accepts a tab before a `}` alone
on its line, but that line is the last line of the block text, which a scalar
that keeps its empty lines (`|+`, `>+`) reads, and a tab there changes the
value, so the printer sets no tab there.

[fixture: data-blocks/tab-statement-space-body] [fixture:
data-blocks/tab-statement-aligned-body-kept] [fixture:
data-blocks/use-tabs-statement-kept] [fixture:
data-blocks/use-tabs-comment-line-before-kept] [fixture:
data-blocks/use-tabs-empty-lines-kept] [fixture:
data-blocks/use-tabs-folded-empty-lines-kept]

The indentation of that line is the whitespace written at the start of the line
where the statement starts. A directive that stands before the statement on its
line goes with it, and the line is printed as it was written from its start,
except that the run of whitespace between the directive and the statement
becomes one space, as under [Directives](#directives). A statement that follows
others on its line, as `A@{ … }` does in `C; A@{ … }`, goes on a line of its
own, since the printer puts each statement on a line of its own (a form decided
under [rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form), see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)), and
that line starts with the indentation written at the start of the source line,
since the statement stays where the author put it, as above; the statements
before it, which hold no block, are indented as usual, and only the statement
that has the block needs its line to stay with its lines.

[fixture: data-blocks/use-tabs-directive-before-on-line] [fixture:
data-blocks/use-tabs-not-first-on-line] [fixture:
data-blocks/use-tabs-two-statements-before]

The whitespace written at the start of a line is the indentation of the first
thing on the line, after the directives that start on it, and only these things
count: a statement that starts on the line, the header of a container, a section
keyword, an `end`, and the `}` that closes a data block `@{ … }` of a statement
from an earlier line. The printer prints a header, a section keyword, and an
`end` at the depth of their container, and the `}` of a block that it moves at
the column of its statement. An author writes the `}` of a block in the column
of its statement too, and where the author did not, the statement that follows
the `}` stays in the column of the `}`, as written. A statement is printed as
written when it is at the depth of the first thing, as `C; A@{ … }` is, and so
are the statement in `end; A@{ … }`, where the `end` comes first: the printer
prints it at the depth of its container, and a statement after the container is
at that depth too, and the statement in `}; A@{ … }`, where the `}` of the block
of a statement at the same depth comes first. The whitespace written at the
start of the line is then the indentation that the author gave to this depth, so
the statement stays where the author put it, as above.

[fixture: data-blocks/use-tabs-after-end-on-line] [fixture:
data-blocks/use-tabs-after-block-closer-on-line]

Any other statement is moved: the printer sets the indentation of the node line,
and the lines of the block move with it, as in the next paragraph. That is a
statement deeper than the first thing, when the header of a container comes
first, as in `subgraph s; A@{ … }`, where the statement is inside the container;
and a statement shallower than it, when a statement inside a container comes
first, or an `end` of an inner container, as in `B; end; A@{ … }` and
`end; end; A@{ … }`, where the statement is after the container. Nothing was
written for the depth of the statement then, so the printer sets it as it does
for any statement, to the depth of the statements around it, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives to the lines
inside a block: one level deeper than the line that opens the block.

[fixture: data-blocks/use-tabs-subgraph-header-moved] [fixture:
data-blocks/use-tabs-nested-subgraph-header-moved] [fixture:
data-blocks/use-tabs-statement-before-end-moved] [fixture:
data-blocks/use-tabs-end-before-end-moved] [fixture:
data-blocks/use-tabs-block-closer-before-end-moved]

A line that starts with anything else is moved too, since its whitespace is the
indentation of none of the things above: the rest of a statement from an earlier
line, as the line of `C; A@{ … }` after `B -->`, the rest of a label that a line
break splits, or the `}` of a description block `accDescr { … }`; the rest of a
directive that runs over lines, as in `C; %%{init:` and `{}}%% A@{` on the next
line; and a kind that this list does not name. The printer sets the depth of the
node line then as it does for any statement
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), the lines inside a
block). A kind left out is moved, which leaves the lines of the block in the
order that mermaid.js reads, and the lines stand right where a tab is as wide as
`tabWidth`.

[fixture: data-blocks/use-tabs-edge-continuation-moved] [fixture:
data-blocks/use-tabs-label-continuation-moved] [fixture:
data-blocks/use-tabs-description-block-closer-moved] [fixture:
data-blocks/use-tabs-directive-continuation-moved]

A `;` of its own that the printer drops, at the top level or in a subgraph (see
[Semicolons](#semicolons)), is no statement that counts either: nothing is
printed for it, so the whitespace before it is written for no depth, and the
statement after it on its line is moved, to the depth that rule 1 gives any
statement, as `A@{ … }` is after `C` and a line `; A@{ … }`, also where a
directive stands before the `;` or between the `;` and the statement. A `;` of
its own that the printer keeps, as one in a subgraph where a subgraph has the id
`;`, counts: it stands on a line of its own at the depth of the statements of
the subgraph.

[fixture: data-blocks/use-tabs-dropped-semicolon-moved] [fixture:
data-blocks/use-tabs-directive-before-dropped-semicolon-moved] [fixture:
data-blocks/use-tabs-directive-after-dropped-semicolon-moved] [fixture:
data-blocks/use-tabs-after-semicolon-in-subgraph-on-line] [fixture:
data-blocks/use-tabs-after-kept-semicolon-in-subgraph-on-line]

Where the printer must set the indentation of the node line itself, the lines of
the block move with it, as without `useTabs`, indented with spaces: the header
of an agentflow container, whose `end` stands at the indentation of the header
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) (as Prettier
prints the lines inside a block), a statement that is not at the depth of a
first thing that counts, or whose line starts with anything else (see above),
and a kanban node, whose indentation mermaid.js reads as its level (see
[Metadata blocks](./agentflow.md#metadata-blocks) and
[Data blocks](./kanban.md#data-blocks)). The lines then stand right where a tab
is as wide as `tabWidth`, whatever the author wrote, and off by the difference
at any other width. Lines left as written would stand right only where the
indentation of the author happens to fit the width of a tab, and left of the
node line wherever the author wrote them shallower than it.

A block without body text, whose lines are empty or hold spaces only, has no
shallowest text line, so there is no distance to move its lines by, and it stays
as written. mermaid.js rejects such a block over several lines, while it accepts
the block `@{}` on one line. A block on one line is therefore not printed for
it: mermaid.js would draw a figure from a text that it rejects.

[fixture: usecase/json-tables/empty-body-kept] [fixture:
data-blocks/empty-body-kept] [fixture: data-blocks/empty-body-kept-swimlane]
[fixture: data-blocks/empty-body-kept-after-statement-at-end-of-text] [fixture:
data-blocks/empty-body-kept-use-tabs]

The same movement applies to agentflow metadata, kanban data, usecase JSON
tables and sequence participant data. Sequence additionally requires exactly one
body line with text: Mermaid trims the whole block, removing only the first
line's margin, and indenting later keys can make accepted YAML fail. See
[Metadata blocks](./agentflow.md#metadata-blocks),
[Data blocks](./kanban.md#data-blocks), [JSON tables](./usecase.md#json-tables)
and [Multi-line values](./sequence.md#multi-line-values).

Space-only lines move by the same amount, becoming empty if the movement removes
all their spaces; empty lines stay empty. The body stays as written inside,
apart from what this section defines.

[fixture: data-blocks/scalar-blank-lines] [fixture:
data-blocks/scalar-blank-lines-outdent]

The whitespace at the end of a body line stays as written, in a literal block
scalar (`|`), in a folded block scalar (`>`), in a string in double quotes
written over several lines, and in a plain scalar alike: the lines `label: |`
and `Alpha` followed by three spaces stay with the three spaces, and so does
`h: 60` followed by two spaces.

[fixture: data-blocks/body-line-trailing-whitespace-kept]

In the `label` of a vertex, the whitespace at the end of a line of a literal
block, of a folded block, and of a string in double quotes written over several
lines is part of the label, and a label is drawn with the whitespace that it
holds. A label that wraps, with two spaces or a tab at the end of one of its
lines, is drawn with the last word of that line at another place than the same
label without them. The pinned mermaid.js draws the label `Alpha` followed by
three spaces on one line of a literal block, with `Beta` on the next line, on
one line, `Alpha Beta`, and the same label without the three spaces on two
lines. These drawings differ in every version that counts and reads a data
block, in a flowchart and in a swimlane diagram alike (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: data-blocks/label-literal-last-line-end-kept] [fixture:
data-blocks/label-literal-last-line-tab-end-kept] [fixture:
data-blocks/label-literal-line-end-kept] [fixture:
data-blocks/label-folded-line-end-kept] [fixture:
data-blocks/label-folded-line-tab-end-kept] [fixture:
data-blocks/label-quoted-lines-line-end-kept] [fixture:
data-blocks/label-quoted-lines-line-tab-end-kept] [fixture:
data-blocks/label-literal-last-line-end-kept-swimlane] [fixture:
data-blocks/label-literal-last-line-tab-end-kept-swimlane] [fixture:
data-blocks/label-literal-line-end-kept-swimlane] [fixture:
data-blocks/label-folded-line-end-kept-swimlane] [fixture:
data-blocks/label-folded-line-tab-end-kept-swimlane] [fixture:
data-blocks/label-quoted-lines-line-end-kept-swimlane] [fixture:
data-blocks/label-quoted-lines-line-tab-end-kept-swimlane]

Directives, comments, blank lines, empty description blocks and a discarded
statement `;` beside the block keep their own rules. CRLF and CR follow
`endOfLine`; U+2028 and U+2029 inside values remain characters. A U+2028 or
U+2029 inside a value of a data block stays as written. Replacing U+2028 or
U+2029 next to a space inside a value with a space changes the drawing. A U+2028
inside the value of a data block of a flowchart node stays as written: leaving
it out changes the drawing, and replacing it with a space changes the name of
the text in the accessibility tree, in some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A U+2028 or a U+2029 inside the value of a data block of a swimlane node stay as
written: leaving them out changes the drawing, and replacing them with a space
changes the name of the text in the accessibility tree, in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: data-blocks/surrounding-trivia] [test: data blocks: flowchart CRLF]
[test: data blocks: flowchart CR] [test: data blocks: flowchart U+2028] [test:
data blocks: flowchart U+2029] [test: data blocks: flowchart U+2028 inside a
value on one line] [test: data blocks: flowchart U+2029 inside a value on one
line] [test: data blocks: swimlane U+2028 and U+2029 inside a value on one line]

A comment line inside an eligible block that holds no directive stays on its
authored line, with its text, and stands with the line of text after it, or with
the last one, also inside a literal or folded scalar, since mermaid.js removes
it before it reads the block, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment line
with the lines around it. The whitespace at the start of the text of a comment
and the runs of whitespace inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written. A comment line
that holds a directive moves as the other body lines do.

[fixture: flowchart/data-blocks/comment-text-as-written] [fixture:
data-blocks/comment-line-with-a-directive-moved-with-the-block] [fixture:
data-blocks/indented-comment-line] [fixture:
data-blocks/comment-line-in-a-block-scalar-moved]

Input
([data-blocks/deep-nested-yaml-input.mmd](../tests/fixtures/flowchart/data-blocks/deep-nested-yaml-input.mmd)):

```mmd
flowchart LR
subgraph Group
A@{
        label: Alpha
        custom:
          nested: yes
 }
end
```

Output
([data-blocks/deep-nested-yaml-output.mmd](../tests/fixtures/flowchart/data-blocks/deep-nested-yaml-output.mmd)):

```mmd
flowchart LR
  subgraph Group
    A@{
      label: Alpha
      custom:
        nested: yes
    }
  end
```

### Multi-line values

A quoted string written over several lines keeps its columns.

[fixture: multi-line-values/markdown-string-kept]

Align the lines of an `accDescr { ... }` body one step inside the line that
holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
this level: mermaid.js reads these lines without their indentation, so they are
lines inside a block, one level deeper than the line that opens it. mermaid.js
discards the indentation after a line feed from the description.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. A block that holds no text,
only comments and directives, has no empty line at its start or at its end
either. Inside a subgraph the lines are printed the same way: mermaid.js also
adds the text to the members of the subgraph, which draws nothing unless it is a
name of the diagram, and a text that is a name of the diagram, as written or as
it would be printed, keeps its whitespace (see
[Description blocks inside a subgraph or a flow](./compatibility.md#description-blocks-inside-a-subgraph-or-a-flow)).
A directive that is not closed and whose argument starts with a word character,
also on the next line, takes the whitespace after that word, line breaks
included (the specification's
[Where a directive is](../../spec/docs/common.md#where-a-directive-is)), so what
follows it goes on the line of the directive and is printed as written, as in
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins).
Any other argument, as in `%%{init: {}`, runs to the next U+2028 or U+2029,
which the directive takes as whitespace, or else to the end of the text (see
[Directives](#directives)); the directive is printed as written up to there. In
a line `%%{x`, a line `b`, and a line `}`, the name of the directive is `x`, its
argument is `b`, and the `}` goes on the line of the directive with the
indentation before it. The line of the directive itself is printed as any other
directive line of the block.

[fixture: multi-line-values/accdescr-block-subgraph-member-lines-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-blank-line-run-collapsed]
[fixture: multi-line-values/accdescr-block-subgraph-whitespace-line-emptied]
[fixture: multi-line-values/accdescr-block-subgraph-directive-line-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-two-directives-line-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-edge-blank-lines-dropped]
[fixture:
multi-line-values/accdescr-block-subgraph-directive-lines-at-the-ends-aligned]
[fixture:
multi-line-values/accdescr-block-subgraph-unclosed-directive-line-before-the-closer-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-directive-line-with-closer]
[fixture:
multi-line-values/accdescr-block-subgraph-unclosed-directive-line-at-the-start-aligned]
[fixture:
multi-line-values/accdescr-block-unclosed-directive-free-text-argument] [corpus
fixture: flowchart/db-subgraph-member-acc-descr-block-blank-lines] [corpus
fixture: flowchart/db-swimlane-subgraph-member-acc-descr-block-blank-lines]
[fixture: multi-line-values/no-text-blank-lines-at-the-ends-dropped] [fixture:
multi-line-values/swimlane-blank-line-run-collapsed] [fixture:
multi-line-values/swimlane-blank-lines-at-the-start-dropped] [fixture:
multi-line-values/swimlane-blank-lines-at-the-end-dropped] [fixture:
multi-line-values/swimlane-no-text-blank-lines-at-the-ends-dropped]

A separate `}` stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: multi-line-values/accdescr-block-kept] [fixture:
multi-line-values/accdescr-block-closing-brace-aligned]

Comment contents inside such a block are kept.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these comment
lines one level deeper than the line that opens the block, as Prettier prints
the lines inside a block, in a subgraph too: mermaid.js removes a comment line
with its indentation, so no value holds it.

[fixture: multi-line-values/accdescr-block-comment-line-in-subgraph-aligned]

A block with text over lines has its braces on lines of their own (see
[Description block indentation](./compatibility.md#description-block-indentation)),
so the whitespace between a brace and the text on its line is not printed.

[fixture: multi-line-values/accdescr-block-text-starts-on-brace-line] [fixture:
multi-line-values/accdescr-inline-edges-tabs] [fixture:
multi-line-values/accdescr-inline-edges-comment-line] [fixture:
multi-line-values/accdescr-inline-edges-empty-line] [fixture:
multi-line-values/accdescr-inline-edges-semicolon] [fixture:
multi-line-values/accdescr-inline-edges-directive] [fixture:
multi-line-values/accdescr-inline-edges-unclosed-directive] [fixture:
multi-line-values/accdescr-inline-edges-end-of-text] [fixture:
multi-line-values/accdescr-inline-edges-touching] [test: U+2028 at the inline
opening edge of a multiline flowchart description] [test: U+2029 at the inline
opening edge of a multiline flowchart description] [test: U+2028 at the inline
closing edge of a multiline flowchart description] [test: U+2029 at the inline
closing edge of a multiline flowchart description]

In a multiline block that keeps its braces where they are written, and whose
text starts on the line of the `{`, one space stands inside each brace where
spaces or tabs were written there: extra spaces there add no information and
look accidental, and the width of a tab depends on the editor. Text that touches
a brace stays touching. A gap that holds a U+2028 or a U+2029 before the text is
printed as one space, as a gap of spaces and tabs is (see
[Line separators](./sequence.md#line-separators)), and one before the closing
brace stays as written.

[fixture: multi-line-values/accdescr-block-braces-kept-inside-spacing] [test:
U+2028 before the text of a flowchart description block that keeps its braces]
[test: U+2029 before the text of a flowchart description block that keeps its
braces] [test: U+2028 before the closing brace of a flowchart description block
that keeps its braces] [test: U+2029 before the closing brace of a flowchart
description block that keeps its braces]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line),
and empty blocks without trivia follow
[Accessibility lines](#accessibility-lines). A block without text, whose lines
are only comment lines, holds no value: its comment lines stand one level deeper
than the line that holds the `{`, and its `}` at the level of that line. The
lines of a block that is not closed stand one level deeper than the line that
holds the `{` too, and no `}` is added.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these comment
lines one level inside the block, as Prettier prints the lines inside a block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level where the opening `{` stands on the statement's line, as Prettier prints
the closing line at the level of the line that opens a block.

[fixture: multi-line-values/accdescr-block-comment-only-several-comments]
[fixture: multi-line-values/accdescr-block-comment-only-in-subgraph]

A block that is not closed runs to the end of the text, so a comment line or a
line of a directive after its text is one of its lines, and stands one level
deeper than the line that holds the `{` too.

[fixture: multi-line-values/accdescr-block-unclosed-comment-and-directive-lines]

Input
([multi-line-values/string-kept-input.mmd](../tests/fixtures/flowchart/multi-line-values/string-kept-input.mmd)):

```mmd
flowchart LR
  A["first line
      second line"]
```

Output
([multi-line-values/string-kept-output.mmd](../tests/fixtures/flowchart/multi-line-values/string-kept-output.mmd)):

```mmd
flowchart LR
  A["first line
      second line"]
```

Input
([multi-line-values/accdescr-block-closing-brace-aligned-input.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-closing-brace-aligned-input.mmd)):

```mmd
flowchart LR
subgraph S
accDescr {
  first line
      second line
      }
A
end
accDescr {   one line   }
accDescr {
  text
%% note
    }
accDescr {
}
```

Output
([multi-line-values/accdescr-block-closing-brace-aligned-output.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-closing-brace-aligned-output.mmd)):

```mmd
flowchart LR
  subgraph S
    accDescr {
      first line
      second line
    }
    A
  end
  accDescr: one line
  accDescr {
    text
    %% note
  }
  accDescr {}
```

Input
([multi-line-values/accdescr-block-comment-only-input.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-comment-only-input.mmd)):

```mmd
flowchart LR
A
accDescr {
%% only a comment
      }
```

Output
([multi-line-values/accdescr-block-comment-only-output.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-comment-only-output.mmd)):

```mmd
flowchart LR
  A
  accDescr {
    %% only a comment
  }
```

### Comments

A comment on a line of its own stands at the level of the statements around it,
before the header too, where it starts the line. A comment belongs to no
statement and takes the level of its neighbours.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. The first column reads better than the
written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/only-comment-in-subgraph] [fixture: comments/after-end]
[fixture: comments/tab-indented-and-consecutive] [fixture:
comments/after-frontmatter-before-header] [fixture: comments/before-header]
[fixture: comments/before-end] [fixture: comments/at-end-of-text]

The text of a comment is kept as written except that spaces and tabs at the end
of its line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark). The whitespace at
the start of the text of a comment and the runs of whitespace inside it stay as
written: [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them
as written, as Prettier prints `//    spaced   text` as written. An otherwise
empty comment line keeps `%% `, since every version of mermaid.js that counts
reads `%%` as a vertex named `%%` and draws a different figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: comments/trailing-whitespace-kept] [fixture:
comments/leading-whitespace-kept] [fixture: comments/statement-text-kept]
[fixture: comments/directive-text-kept] [fixture:
comments/line-ending-ignored-semicolon-trailing-whitespace-removed] [fixture:
multi-line-values/accdescr-block-comment-line-spaces-in-subgraph]

Input
([comments/indented-input.mmd](../tests/fixtures/flowchart/comments/indented-input.mmd)):

```mmd
flowchart LR
%% top comment
A --> B
      %%comment written without a space
  subgraph S
%% inside
    C
  end
```

Output
([comments/indented-output.mmd](../tests/fixtures/flowchart/comments/indented-output.mmd)):

```mmd
flowchart LR
  %% top comment
  A --> B
  %%comment written without a space
  subgraph S
    %% inside
    C
  end
```

Input
([comments/before-end-input.mmd](../tests/fixtures/flowchart/comments/before-end-input.mmd)):

```mmd
flowchart LR
subgraph S
A
%% before end
end
```

Output
([comments/before-end-output.mmd](../tests/fixtures/flowchart/comments/before-end-output.mmd)):

```mmd
flowchart LR
  subgraph S
    A
    %% before end
  end
```

In a flowchart, an agentflow diagram, a sequence diagram, a quadrant chart, and
an XY chart, a `;` separates statements, so the `;` that end the text stand for
no statement and are not printed. In a flowchart and a swimlane diagram, this
form is decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)); in
an agentflow diagram, a sequence diagram, a quadrant chart, and an XY chart,
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form with the flowchart and the swimlane diagram as its precedent. A
comment line after a U+2028 or U+2029 joins the next line to its line where the
lexer reads something after the comment line besides those `;`: a statement, or
a `;` on the line right after the comment line, which stays with the line that
the comment line joins, as written: `B --> C`, U+2028, `%% c`, a line feed, and
`;` are printed as they are. Where an empty line follows the comment line, the
comment line goes to a line of its own instead (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A directive on a later line counts only where the line before the comment line
holds a `;` or ends with a value that is written as text, such as the styles of
a `style`: where only a line of `%%{x}%%` follows `B --> C`, U+2028, and `%% c`,
the comment line goes to a line of its own. Where only `;`, whitespace, and
comment lines follow, and no `;` stands on the line right after the comment
line, the `;` and the comment lines after it are no text: what stands before the
comment line is printed as it is without them, and a second formatting finds the
same; omitting those standalone top-level `;` is, in a flowchart and a swimlane
diagram, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)), and
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the same form to agentflow, sequence, quadrant, and XY diagrams from that
flowchart and swimlane precedent. In every other diagram type a `;` is text or a
statement of its own, and it counts as text after the comment line wherever it
stands: a statement, U+2028, `%% c`, an empty line, and a line of `;` are
printed as they are in a state diagram and a treeView; a block diagram gives the
comment line a line of its own there.

[test: flowchart: a statement with two semicolons, U+2028, a directive, a
comment, an empty line, and a line of a semicolon] [test: flowchart: a statement
with two semicolons, U+2028, a directive, a comment, an empty line, and a line
of a semicolon, in a header without a semicolon] [test: flowchart: a statement
with one semicolon, U+2028, a directive, a comment, an empty line, and a line of
a semicolon] [test: flowchart: a statement, U+2028, a directive, a comment, an
empty line, and a line of a semicolon] [test: flowchart: a statement with two
semicolons, U+2028, a comment, an empty line, and a line of a semicolon] [test:
flowchart: a statement with two semicolons, U+2028, a directive, a comment, an
empty line, and a semicolon at the first column] [test: flowchart: a statement
with two semicolons, U+2028, a directive, a comment, an empty line, and a
statement] [test: flowchart: a statement with two semicolons, U+2028, a
directive, a comment, and an empty line at the end of the text] [test:
flowchart: a statement, U+2028, a comment, and a line of a semicolon right after
it] [test: flowchart: a statement, U+2028, a comment, an empty line, a line of a
semicolon, and a comment line] [test: flowchart: a statement with two
semicolons, U+2028, a directive, a comment, an empty line, a line of a
semicolon, and a comment line] [test: flowchart: a statement, U+2028, a comment,
an empty line, a line of a semicolon, an empty line, and a comment line] [test:
flowchart: a statement, U+2028, a comment, an empty line, and two lines of
semicolons] [test: flowchart: a statement, U+2029, a comment, an empty line, and
a line of a semicolon] [test: flowchart: a statement, U+2028, a comment, an
empty line, a line of a semicolon, and a statement] [test: agentflow: a
statement, U+2028, a comment, an empty line, and a line of a semicolon] [test:
sequence: a statement, U+2028, a comment, and a line of a semicolon right after
it] [test: sequence: a statement, U+2028, a comment, an empty line, and a line
of a semicolon] [test: sequence: a statement with two semicolons, U+2028, a
directive, a comment, an empty line, and a line of a semicolon] [test: quadrant:
a statement, U+2028, a comment, an empty line, and a line of a semicolon] [test:
xychart: a statement, U+2028, a comment, an empty line, and a line of a
semicolon] [test: state: a statement, U+2028, a comment, an empty line, and a
line of a semicolon] [test: block: a statement, U+2028, a comment, an empty
line, and a line of a semicolon] [test: treeview: a title, U+2028, a comment, an
empty line, and a line of a semicolon]

### Directives

A directive (`%%{ ... }%%`) on a line of its own stands at the level of the
statements around it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts a standalone directive line inside a block one level deeper than the line
that opens it, as Prettier prints the lines inside a block.

[fixture: directives/own-line-in-subgraph] [fixture:
directives/several-on-own-line] [fixture: directives/multi-line-on-own-line]
[fixture: directives/own-line-between-comment-and-empty-line]

Within a printed line, a directive stays in its authored gap.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) reads it as a block
comment, which Prettier keeps in the gap where it was written (`x = a/*c*/+b` is
printed `x = a /*c*/ + b;`). After the header of the diagram it stays on the
line of the header: the header opens a block with no closing line, as the key of
a YAML mapping does, and Prettier keeps a comment after such a key on its line
(`a:   # c` and a nested line `  b: 1` are printed `a: # c` and the nested
line), while it moves a block comment into the block after a `{` that opens it
(`if (a) {  /*c*/` is printed with the comment on a line of its own inside).

[fixture: directives/after-header-on-same-line] [fixture:
directives/after-end-on-same-line] [fixture:
directives/after-last-statement-without-line-break]

mermaid.js removes a directive from the text before it reads it, so the
whitespace that remains is that of the two sides of the directive together. The
gap prints as its ordinary rule prints it without the directive, and where that
rule is one space, the directive stands between two spaces, as Prettier prints a
block comment between two operators (`x = a/*c*/+b` is printed
`x = a /*c*/ + b;`): `A  %%{init: {}}%%  --> B`, `A %%{init: {}}%%--> B`, and
`A%%{init: {}}%%-->B` are all printed `A %%{init: {}}%% --> B`. A directive that
is not closed takes the whitespace after it, which is printed with it. Where it
took some, no space is added between it and a directive that follows:
`A %%{wrap:x %%{wrap}%% --> B` is not changed. Where it touches that directive
in a gap that puts a space beside each directive, one is added:
`A %%{wrap:x%%{wrap}%% --> B` is printed `A %%{wrap:x %%{wrap}%% --> B`.
Elsewhere the two stay touching: between `click A` and `href`, where the one
space of the gap stands before the first directive, and inside the parentheses
of a call, which take no space. `click A %%{wrap:x%%{wrap}%%href "u"` and
`click C call m(%%{wrap:x%%{wrap}%%)` are not changed.

[fixture: directives/space-after-unclosed-directive-kept] [fixture:
directives/space-added-after-touching-unclosed] [fixture:
directives/touching-unclosed-before-href-kept] [fixture:
directives/touching-unclosed-in-call-kept]

A unit such as `note for` or the `href` of `click A href` reads exactly one
whitespace character, and a space on each side of a directive would leave two.
mermaid.js rejects `click A %%{init: {}}%% href "u"` in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The directive then stands after the one space and touches the unit that follows
it: `note%%{init: {}}%% for A "t"` is printed `note %%{init: {}}%%for A "t"`,
and `click A%%{init: {}}%% href "u"` is printed
`click A %%{init: {}}%%href "u"`.

After a link label between `|`, 10.9.8 and 11.x read at most one whitespace
character before the node: they reject `A -->|a| %%{init: {}}%% B` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
so `A -->|a|%%{init: {}}%%B` is printed `A -->|a| %%{init: {}}%%B`.

[fixture: directives/count-sensitive-click-href] [fixture:
directives/count-sensitive-link-label] [fixture:
directives/whitespace-on-both-sides] [fixture:
directives/whitespace-on-each-side] [fixture: directives/touching-token]
[fixture: directives/header-keyword-touching] [fixture:
directives/meets-empty-description-block] [fixture:
class/directives/count-sensitive-unit]

Where the rule has no space, the directive touches the units on both sides:
`click C call m( %%{x}%%  )` is printed `click C call m(%%{x}%%)`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the directive,
for spaces and tabs, the spacing of a block comment inside empty parentheses, as
Prettier prints `m( /*x*/  );` as `m(/*x*/);`.

[fixture: whitespace-between-tokens/callback-blank-parentheses-touch]

A label has no whitespace inside its opening bracket or its first `|`, and where
the label is printed without quotes, a directive there touches the bracket or
the `|` and has one space after it, as Prettier prints a block comment after an
opening bracket (`a = [/* c */b]` is printed `a = [/* c */ b];`, `f(/* c */b)`
is printed `f(/* c */ b);`, and `x = { k: /* c */b }` is printed
`x = { k: /* c */ b };`): `A[%%{init: {}}%%T]` is printed `A[%%{init: {}}%% T]`,
`A -->|%%{init: {}}%%t| B` is printed `A -->|%%{init: {}}%% t| B`, and
`subgraph S[%%{init: {}}%%T]` is printed `subgraph S[%%{init: {}}%% T]`. Several
directives stand one space apart, and a label in quotes that is printed without
them follows the same rule: `E[%%{init: {}}%%"c"]` is printed
`E[%%{init: {}}%% c]`. mermaid.js drops the whitespace at the start of a label,
so the Db is the same, and every version that counts draws the same figure (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the whitespace before a label is kept as written, the gap stays as written
(see [Label inner whitespace](#label-inner-whitespace)):
`A -->|%%{init: {}}%%-y| B` is not changed. A label that is printed in quotes
starts with its quote, and mermaid.js rejects a space between a directive and
the quote, as in `A[%%{init: {}}%% "a]b"]`, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
so the directive touches the quote: `A[%%{init: {}}%%"a]b"]` is not changed.

[fixture: directives/quoted-label-directive-touching-quote-kept] [fixture:
directives/shape-label-directive-touching-text-space-added] [fixture:
directives/link-label-directive-touching-text-space-added] [fixture:
directives/subgraph-title-directive-touching-text-space-added] [fixture:
directives/quoted-label-directive-touching-quote-dropped-space-added] [fixture:
directives/swimlane-shape-label-directive-touching-text-space-added] [fixture:
directives/label-starting-apart-directive-touching-kept]

Where the ordinary gap is one space, as after the colon of `accTitle:` and
`accDescr:` and between `direction` and its value, a directive has a space on
each side: `accTitle: %%{init: {}}%%T` is printed `accTitle: %%{init: {}}%% T`,
and `direction %%{init: {}}%%LR` is printed `direction %%{init: {}}%% LR`. The
ordinary gap after the colon, with no directive in it, is one space because the
other 23 diagram types put one space there, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
counts. mermaid.js removes the directive, so that every version that counts
draws the same figure (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: accessibility-lines/colon-with-directive-before-the-text] [fixture:
accessibility-lines/swimlane-colon-with-directive-before-the-text] [fixture:
directives/direction-directive-touching-value-space-added]

Directives in one gap stand one space apart where each has a space on both
sides, as Prettier prints `x = a /*c*//*d*/ + b;` as `x = a /*c*/ /*d*/ + b;`,
and touch each other elsewhere.

[fixture: directives/several-in-gap] [fixture:
class/directives/count-sensitive-unit-several-directives]

A gap whose whitespace the line rule of mermaid.js may read (see
[Semicolons](#semicolons)) keeps the whitespace written on each side of the
directive, a run becoming one space.

[fixture: directives/in-line-rule-stretch]

A directive at the end of a printed line has one space before it, also where it
touches the unit before it: `A --> B%%{x}%%` is printed `A --> B %%{x}%%`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space, as
Prettier prints a block comment that follows something on its line with one
space before it (`x = 1;/* c */` is printed `x = 1; /* c */`). A directive that
touches a `;` there stays touching it, and so does one where mermaid.js rejects
the space or reads it into something that it draws otherwise, as after the id of
a subgraph without a title (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)).

[fixture: directives/line-end-touching-spaced] [fixture:
directives/line-end-swimlane-touching-spaced] [fixture:
directives/line-end-semicolon-touching-kept] [fixture:
directives/line-end-subgraph-touching-kept] [fixture:
directives/line-end-after-a-closing-on-its-own-line-before-a-semicolon-spaced]
[fixture:
directives/line-end-after-a-closing-on-its-own-line-before-a-semicolon-and-a-directive-spaced]

A `;` that the line rule ignores after such a directive is dropped, and the
directive has the space all the same: after the `end` that goes to a line of its
own, `end%%{x}%%;` is printed `end %%{x}%%`.

[fixture: directives/line-end-before-ignored-semicolon-spaced] [fixture:
directives/line-end-before-ignored-semicolon-swimlane-spaced]

A directive at the start of a printed line keeps whether its gap with the unit
after it holds whitespace, a run becoming one space: no unit stands before it,
and the gap needs no rule of its own. A run of spaces and tabs becomes one
space, at either end of a line, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints one space
before a comment after something on its line (`x = a;   /*c*/` is printed
`x = a; /*c*/`), and one between two block comments (`x = a   /*c*/   /*d*/` is
printed `x = a; /*c*/ /*d*/`), so the unit beside a directive can be another
directive: `A   %%{x}%%   %%{y}%%` is printed `A %%{x}%% %%{y}%%`, and so is
`A %%{x}%%%%{y}%%` (see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)).
A run that holds a U+2028 or U+2029 becomes one space too, beside a unit or
beside another directive, with the same Db and the same drawing.

[fixture: directives/line-edge-whitespace] [fixture:
directives/line-edge-two-directives] [test: U+2028 between two directives at the
end of a flowchart line] [test: U+2029 between two directives at the end of a
flowchart line] [test: U+2028 between a unit and a directive at the end of a
flowchart line] [test: U+2029 between a unit and a directive at the end of a
flowchart line] [test: U+2028 between a directive and a unit at the start of a
flowchart line] [test: U+2029 between a directive and a unit at the start of a
flowchart line]

A gap between two units that holds a U+2028 or U+2029, in a statement of which a
line keeps its statements together for a `;` (see [Semicolons](#semicolons)),
stays as written where the diagram, read without the directives, holds `style`
or `classDef` and a `#`, or where it holds `%%}%%`. The whole diagram is asked,
not the line, since what is printed on such a line depends on other statements.
In a diagram that holds neither, the line rule ignores nothing and `%%}%%` takes
nothing, so the rules above print the gap. The lines of a subgraph header or of
the header of the diagram end with the one that holds the last character of the
header.

[test: U+2028 before a directive on a kept flowchart line that a subgraph header
follows] [test: U+2028 before a directive on a kept flowchart line that a
subgraph header starts] [test: U+2028 before an init directive after a percent
brace sequence in a statement before on a kept flowchart line]

In another statement the character stays where the statement, read without the
directives, holds `style` or `classDef` and a `#`, since replacing the character
can join two segments that mermaid.js reads apart there: the line rule can then
ignore a `;` of the joined line. The condition is wider than the rule, which
also needs a `:` and a `;`: formatting drops a `;` at the end of a line, so a
condition on the `;` would print the gap otherwise the second time. The
statement is read whole, from its first line to its last: one that the source
writes on several lines can be printed on one, though not where comment lines
stand in it, and the body of a description block moves below its `{`, so a
condition on one line of the source would print the gap otherwise the second
time. A statement that is printed on another line, as one after a `;` or below a
header can be, is not read.

[test: U+2028 beside a directive between a `:` and a `#` of a flowchart] [test:
U+2028 before a directive in a flowchart statement before one with a `style` and
a `#`] [test: U+2028 before a directive in a flowchart header before a statement
with a `style` and a `#`] [test: U+2028 before a directive in a subgraph header
before a statement with a `style` and a `#`] [test: a flowchart keeps U+2028 and
a directive in the gap between a node and an arrow as written] [test: U+2028
before a directive on a line with a `style` that a directive splits] [test:
U+2028 before a directive in a flowchart statement that the source breaks before
its second label] [test: U+2028 before a directive in a flowchart statement that
the source breaks before its arrow] [test: U+2028 before a directive in a
description block of a flowchart]

It also stays where the statement holds `%%}%%` before it. Before mermaid.js
reads the directives, it removes such a `%%` with the rest of its line, only
where a line with text follows and no U+2028 or U+2029 stands between the `%%`
and the line break, so replacing the character would let it remove an init
directive that stands behind it. Whether a line follows is not asked: formatting
drops a line of `;`, so a condition on it would print the gap otherwise the
second time.

[test: U+2028 before an init directive on a flowchart line that holds a percent
brace sequence] [test: U+2028 before an init directive behind a percent brace
sequence on a flowchart line that a line of semicolons follows] [test: U+2028
before an init directive that a percent brace sequence follows on a flowchart
line]

Elsewhere the rules above print the gap, since nothing there is read by the
segment.

[test: U+2028 before a directive in the gap of a flowchart] [test: U+2029 after
a directive in the gap of a flowchart] [test: U+2028 beside a directive on a
`style` line] [test: U+2028 beside a directive on a `classDef` line] [test:
U+2028 beside a directive on a `linkStyle` line] [test: U+2028 beside a
directive on an `accTitle` line] [test: a U+2028 after a directive at the start
of the accDescr line of a flowchart]

A `;` that the line rule ignores (see [Semicolons](#semicolons)) in the gap of a
directive stays in the order written, and the space of the rule stands before
the first directive: `A[style:#x] --> B ;%%{init: {}}%% --> C` is printed
`A[style:#x] --> B; %%{init: {}}%% --> C`, and
`A[style:#x] --> B %%{init: {}}%% ; --> C` is printed
`A[style:#x] --> B %%{init: {}}%%; --> C`.

[fixture: directives/ignored-semicolon-and-directive-in-gap]

Where every line of a directive after its first starts with spaces or tabs and
then `*`, a `}%%` alone on its line counting as such a line, as the closing line
of a block comment does, rule 1 gives no form, since JavaScript aligns such
lines and CSS prints them as written, and
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the form that a data block has (see [Data blocks](#data-blocks)): the lines move
together, so that the shallowest stands one level inside the line that holds the
`%%{`, as that line is printed, and keep their depth relative to each other: the
spaces and tabs that they all start with give way to that level, and what stands
beyond them follows it. A `}%%` alone on its line stands at the level of the
line of the `%%{`, and one that follows text moves with its line. A level is
`tabWidth` spaces (one where `tabWidth` is 0), or with `useTabs` a tab.
mermaid.js reads no value from such lines: JSON has no `*` outside a string and
no line break inside one, so it cannot read an argument that holds them, and the
whitespace before a `*` is part of nothing that it reads. In a flowchart, every
version that counts draws the moved directive as the written one (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: directives/directive-star-interior-moved] [fixture:
directives/directive-interior-closer-only-moved] [fixture:
directives/directive-star-interior-moved-inward] [fixture:
directives/directive-star-interior-attached-closer-moved] [fixture:
directives/directive-star-interior-after-argument-moved] [fixture:
directives/directive-star-interior-in-statement-moved] [fixture:
directives/directive-star-interior-zero-width-moved] [fixture:
directives/directive-star-interior-use-tabs-moved] [fixture:
directives/directive-star-interior-tab-margin-moved] [fixture:
directives/directive-star-interior-tab-indented-moved] [fixture:
directives/directive-star-interior-tab-closer-moved]

The level is that of the printed line of the `%%{`, wherever that line stands: a
line that goes on after a value written over lines, after the header, or after
the `}%%` of another directive, and a line in a column of its own.

[fixture: directives/directive-star-interior-in-multiline-string-moved]
[fixture: directives/directive-star-interior-after-multiline-label-moved]
[fixture: gitgraph/global-directives/directive-star-interior-after-header-moved]
[fixture: info/global-directives/directive-star-interior-after-title-moved]
[fixture: gitgraph/global-directives/directive-star-interior-after-commit-moved]
[fixture:
cynefin/global-directives/directive-star-interior-in-deeper-line-moved]
[fixture: timeline/directives/directive-star-interior-in-event-column-moved]
[fixture: treemap/directives/directive-star-interior-under-class-def-moved]
[fixture: treemap/directives/directive-star-interior-before-description-moved]
[fixture:
treeview/directives/directive-star-interior-in-description-block-moved]
[fixture: journey/directives/directive-star-interior-before-closing-brace-moved]
[fixture:
eventmodeling/global-directives/directive-star-interior-after-frame-name-moved]
[fixture: mindmap/directives/directive-star-interior-before-node-moved]
[fixture: sequence/directives/directive-star-interior-after-closer-moved]

Where the colons of a Gantt section are lined up, the width of a name that such
a directive spreads over lines is that of its last line as it is printed.

[fixture: gantt/directives/directive-star-interior-in-name-aligned] [fixture:
gantt/directives/directive-star-interior-in-name-before-text-aligned] [fixture:
gantt/directives/directive-star-interior-tab-in-name-aligned] [fixture:
gantt/directives/directive-star-interior-two-in-name-aligned]

[fixture: directives/directive-star-interior-in-style-line-moved] [fixture:
directives/directive-star-interior-in-kept-line-moved] [fixture:
state/directives/directive-star-interior-in-style-line-moved] [fixture:
sequence/directives/directive-star-interior-in-kept-message-moved] [fixture:
directives/directive-star-interior-in-kept-description-block-moved] [fixture:
gantt/directives/directive-star-interior-in-task-data-moved] [fixture:
class/directives/directive-star-interior-in-style-line-moved]

A directive keeps the columns of its lines where one of them after the first, a
`}%%` alone aside, has no `*` right after its spaces and tabs, as an empty line
has none, since rule 1 gives the form of an interior that does not hold `*` on
every line. It also keeps them where no `}%%` closes it, as where U+2028 or
U+2029 ends its argument with more text after it, and where U+2028 or U+2029
stands anywhere but before that `}%%`, since the text that it starts would stay
behind.

[fixture: directives/directive-star-interior-empty-line-kept] [fixture:
directives/directive-interior-not-all-stars-kept] [fixture:
directives/directive-star-interior-unclosed-kept] [test: U+2028 in a directive
whose lines start with `*`] [test: moves a line of a directive with the U+2029
before its closer]

Nothing moves in the following three, which are printed as written:

- the
  [lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
- a diagram over the
  [default size limit](./eventmodeling.md#default-size-branches)
- what follows a
  [frontmatter that opens an HTML tag](./compatibility.md#html-tags-that-start-in-the-frontmatter),
  where a `=` stands from that tag on

The body that a treemap or a treeView keeps as written is not among them.
mermaid.js takes such a directive out whole before it reads the body, so moving
the lines inside it changes nothing that the body is kept for, and they move
there too.

[fixture: error/layout/directive-star-interior-moved] [fixture:
treemap/directives/directive-star-interior-in-kept-body-moved] [fixture:
treeview/directives/directive-star-interior-in-kept-body-moved]

The same characters in the frontmatter are no directive and stay too, and a
directive that stays is not taken for one that moves where both read the same.

[fixture: packet/retained-prefix/prefix-directive-star-interior-kept] [fixture:
eventmodeling/default-size-branches/size-over-limit-directive-star-interior-kept]
[fixture: frontmatter-yaml/directive-star-interior-after-tag-kept] [fixture:
frontmatter-yaml/directive-star-interior-in-title-kept] [fixture:
directives/directive-star-interior-same-text-inside-kept-moved]

Apart from the whitespace that starts such lines, the content of a directive is
kept as written. The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`.

[fixture: directives/compat-malformed-directive-kept] [fixture:
directives/content-kept]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
The `;` that separated the statements is dropped, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

[fixture: flowchart/directives/same-line-as-statements]

Input
([directives/indented-input.mmd](../tests/fixtures/flowchart/directives/indented-input.mmd)):

```mmd
%%{init: {"theme": "dark"}}%%
flowchart LR
%%{init: {"flowchart": {"curve": "basis"}}}%%
A --> B
```

Output
([directives/indented-output.mmd](../tests/fixtures/flowchart/directives/indented-output.mmd)):

```mmd
%%{init: {"theme": "dark"}}%%
flowchart LR
  %%{init: {"flowchart": {"curve": "basis"}}}%%
  A --> B
```

Input
([directives/same-line-as-statements-input.mmd](../tests/fixtures/flowchart/directives/same-line-as-statements-input.mmd)):

```mmd
flowchart LR
  A --> B %%{init: {}}%%
  C; %%{init: {}}%% D
```

Output
([directives/same-line-as-statements-output.mmd](../tests/fixtures/flowchart/directives/same-line-as-statements-output.mmd)):

```mmd
flowchart LR
  A --> B %%{init: {}}%%
  C
  %%{init: {}}%%
  D
```

Input
([directives/touching-token-input.mmd](../tests/fixtures/flowchart/directives/touching-token-input.mmd)):

```mmd
flowchart LR
  A%%{init: {}}%%-->B
```

Output
([directives/touching-token-output.mmd](../tests/fixtures/flowchart/directives/touching-token-output.mmd)):

```mmd
flowchart LR
  A %%{init: {}}%% --> B
```

Input
([directives/whitespace-on-each-side-input.mmd](../tests/fixtures/flowchart/directives/whitespace-on-each-side-input.mmd)):

```mmd
flowchart %%{init: {}}%%LR
A
style A %%{init: {}}%%fill:red
click A %%{init: {}}%%href "u"
B%%{init: {}}%% --> C
```

Output
([directives/whitespace-on-each-side-output.mmd](../tests/fixtures/flowchart/directives/whitespace-on-each-side-output.mmd)):

```mmd
flowchart %%{init: {}}%% LR
  A
  style A %%{init: {}}%% fill: red
  click A %%{init: {}}%%href "u"
  B %%{init: {}}%% --> C
```

A directive that is not closed is kept as written, and so is the text that goes
on its line where that line opens no block. Only the whitespace that it takes
after a word argument at the end of a line is left out. An argument that starts
with a word character ends with that word, also on the next line, and the
directive takes the whitespace after it, line breaks included, so the text after
it goes on the line of the directive (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
`A`, `%%{x`, `B`, and `C` give the nodes `A` and `C`. Any other argument, as in
`%%{init: {}`, runs to the next U+2028 or U+2029, which the directive takes as
whitespace, so that the text after it goes on the line of the directive, or else
to the end of the text, as mermaid.js reads it. A directive that a U+2028 or a
U+2029 cuts is an exception: the whitespace before it and at the end of its line
is printed as
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)
says.

[fixture: directives/compat-unclosed-directive-joins-next-line] [fixture:
directives/unclosed-after-statement-on-same-line] [fixture:
directives/unclosed-takes-the-next-word] [test: flowchart: U+2028 after the
free-text argument of a directive that is not closed, before two lines] [test:
flowchart: U+2029 after the free-text argument of a directive that is not
closed, before two lines] [fixture:
directives/unclosed-word-argument-stops-after-word]

The range of a directive that reaches the end of the text ends at its last
character that is not whitespace (the specification's
[Comments, directives, and frontmatter](../../spec/docs/ast.md#directives-and-frontmatter)),
so the whitespace after it is whitespace at the end of the text and is formatted
as such: the text ends with one line break after the directive, also where it
ended right after the directive, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it. The
whitespace is at the end of the text, so the examples are written as strings, in
which `\n` is a line break: `"flowchart LR\nA\n%%{init: {}  \n\n"` is printed as
`"flowchart LR\n  A\n  %%{init: {}\n"`, and `"flowchart LR\nA\n%%{init: {}"` as
`"flowchart LR\n  A\n  %%{init: {}"` (the fixtures
`unclosed-trailing-whitespace` and `unclosed-at-end-of-text-kept` are in the
[folder](../tests/fixtures/flowchart/directives)).

### Direction

The `TB` in the header of a flowchart is printed `TD`, as the examples of the
documentation write `TD` 58 times and `TB` 4 times: `flowchart TB` becomes
`flowchart TD`, `graph TB` becomes `graph TD`, and `flowchart-elk TB` becomes
`flowchart-elk TD`. It stays `TB` where some version that counts draws the
figure differently with `TB` and with `TD`. The dagre layout of such a version
takes a subgraph out of the figure and lays it out alone, in `LR` where the
direction of the figure is `TB` and in `TB` where it is not, and it does so for
a subgraph that has no direction of its own, has a member, and has no link that
joins a vertex or a subgraph inside it to one outside it. A subgraph has no
direction of its own here where the first subgraph with its id, in the order of
their `end`, has no `direction` statement, whatever a later one with that id
holds: the pinned mermaid.js takes the direction of the first one, and a later
one adds only its members. Two ids are the same as mermaid.js compares them,
with each entity as the text that it puts in its place (see
[Entities](../../spec/docs/common.md#entities)). Inside an HTML tag, `="v"` and
`='v'` are taken as the same, since mermaid.js writes the quotes of an HTML
attribute as `'` (see
[HTML attribute quotes](../../spec/docs/common.md#html-attribute-quotes)). The
tag is found in the whole text, so it can start and end outside the id, as in a
comment line or at a later `-->`. So the header stays as written where the
flowchart has such a subgraph, and is printed `TD` otherwise: with no subgraph,
with only subgraphs that a link joins to the outside, that have a direction of
their own, or that are empty. It is printed `TD` too where some subgraph holds,
at any depth, a member with its own id which no earlier subgraph has (a nested
subgraph, a vertex, or another member that the specification counts, such as the
value of an `accTitle`), as `subgraph I` does with `A --> I` inside it, whatever
the other subgraphs of the flowchart are: every version that counts rejects such
a figure, or draws it the same with `TB` and with `TD`. The members of a
subgraph are those that the specification defines (a vertex that an earlier
subgraph has belongs to that one; a nested subgraph is a member of the one
around it, so its vertices are inside both), except that the value of an
`accTitle` or `accDescr` statement and a `;`, which the list of the
specification holds too, are no node of the figure: a subgraph that holds only
them is empty, also where a `click` names the same id as such a value, unless
the value is also the id of a vertex or of a subgraph of the flowchart, which
the subgraph then holds. A link to the id of the subgraph itself, or from it,
does not join it to the outside, and a `subgraph` in a label, an id, or a
comment is no subgraph. A subgraph name of one word, without a title or quotes,
after more than one whitespace character (see
[Subgraph header](#subgraph-header)) is a generated id in this rule, as the
versions that draw the two headers differently read it. Every other version that
counts draws the figure the same with the two, with the layout that each version
uses by default and with the other one where it has two (see
[Layouts that the versions were drawn with](./compatibility.md#layouts-that-the-versions-were-drawn-with),
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count),
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The header keyword `graph` is printed `flowchart`, unless the text sets
`flowchart.defaultRenderer` to a value other than `dagre-wrapper` or writes
`flowchart` as a value that is neither a mapping nor `null`, or the formatter
may miss its settings (see
[The names of a header](./compatibility.md#the-names-of-a-header)).

[fixture: direction/header-graph-renamed] [fixture:
direction/header-graph-kept-with-renderer]

[fixture: direction/header-tb-without-subgraph] [fixture:
flowchart/direction/header-directive-before-direction-kept] [fixture:
direction/header-graph-tb-without-subgraph] [fixture:
direction/header-tb-subgraph-word-is-no-subgraph] [fixture:
direction/header-tb-with-direction-statement] [fixture:
direction/header-td-kept] [fixture: direction/header-tb-unlinked-subgraph-kept]
[fixture: direction/header-tb-subgraph-id-written-as-placeholder-kept] [fixture:
direction/header-tb-subgraph-id-attribute-quotes-kept] [fixture:
direction/header-tb-subgraph-id-quotes-in-tag-from-comment-kept] [fixture:
direction/header-tb-subgraph-id-quotes-in-tag-closed-by-arrow-kept] [fixture:
direction/header-tb-subgraph-id-quotes-in-markdown-string-of-two-quotes-kept]
[fixture:
direction/header-tb-subgraph-id-quotes-in-string-cut-by-directive-kept]
[fixture:
direction/header-tb-subgraph-id-quotes-in-string-cut-by-comment-line-kept]
[fixture:
direction/header-tb-subgraph-id-quotes-after-empty-markdown-string-kept]
[fixture: direction/header-tb-subgraph-id-quotes-outside-tag-kept] [fixture:
direction/header-tb-subgraph-id-quotes-outside-tag-nested-kept] [fixture:
direction/header-tb-subgraph-acc-title-of-vertex-id-kept] [fixture:
direction/header-graph-tb-unlinked-subgraph-kept] [fixture:
direction/header-tb-subgraph-linked-out] [fixture:
direction/header-tb-link-to-subgraph-id-kept] [fixture:
direction/header-tb-link-to-nested-subgraph-id] [fixture:
direction/header-tb-link-from-inside-to-subgraph-id-kept] [fixture:
direction/header-tb-link-from-inside-to-spaced-name] [fixture:
direction/header-tb-link-from-inside-to-spaced-titled-name] [fixture:
direction/header-tb-link-from-inside-to-spaced-quoted-name] [fixture:
direction/header-graph-tb-link-from-inside-to-subgraph-id-kept] [fixture:
direction/header-tb-nested-inner-unlinked-kept] [fixture:
direction/header-tb-nested-inner-linked] [fixture:
direction/header-tb-subgraph-own-direction] [fixture:
direction/header-tb-subgraph-holding-its-id-with-direction] [fixture:
direction/header-tb-subgraph-holding-its-id-deeper-with-direction] [fixture:
direction/header-tb-subgraph-holding-a-vertex-of-its-id-with-direction]
[fixture:
direction/header-tb-subgraph-holding-an-acctitle-of-its-id-with-direction]
[fixture: direction/header-tb-subgraph-holding-its-id-without-direction]
[fixture: direction/header-tb-subgraph-linked-from-inside-to-its-id] [fixture:
direction/header-tb-subgraph-holding-its-id-beside-an-unlinked-one] [fixture:
direction/header-tb-subgraph-holding-its-generated-id] [fixture:
direction/header-tb-subgraph-holding-its-id-as-an-entity] [fixture:
direction/header-tb-entity-value-in-two-spellings-kept] [fixture:
direction/header-elk-tb-subgraph-holding-its-id] [fixture:
direction/header-tb-subgraph-whose-id-an-earlier-one-holds-kept] [fixture:
direction/header-tb-later-subgraph-with-a-direction-kept] [fixture:
direction/header-tb-earlier-subgraph-with-a-direction] [fixture:
direction/header-tb-empty-subgraph] [fixture:
direction/header-tb-subgraph-acc-title-only] [fixture:
direction/header-tb-subgraph-acc-descr-only] [fixture:
direction/header-tb-subgraph-semicolon-only] [fixture:
direction/header-tb-subgraph-acc-title-and-vertex-kept] [fixture:
direction/header-tb-subgraph-acc-title-with-click-id] [fixture:
direction/header-tb-two-subgraphs-linked-to-each-other] [fixture:
direction/header-tb-two-subgraphs-one-unlinked-kept] [fixture:
direction/header-tb-subgraph-member-of-earlier-kept] [fixture:
direction/header-elk-tb-without-subgraph] [fixture:
direction/header-elk-tb-unlinked-subgraph-kept] [fixture:
direction/header-elk-tb-linked-subgraph] [fixture:
direction/header-keyword-renamed] [fixture:
direction/statement-td-with-other-header] [fixture:
direction/statement-values-kept]

A header without a direction (`flowchart`, `graph`, or `flowchart-elk` alone) is
printed with `TD`, as the examples of the documentation write a direction in
every header, and `TD` 58 times against 4 for `TB`
([rule 3](./printed-form.md#3-a-spelling)): `flowchart` becomes `flowchart TD`.
In the cases that the table of
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
names, versions that count draw different figures with and without `TD`, so the
header is given no `TD`.

[fixture: direction/header-no-direction] [fixture:
direction/header-no-direction-directive] [fixture:
direction/header-graph-no-direction] [fixture:
direction/header-elk-no-direction] [fixture:
direction/header-no-direction-unlinked-subgraph-kept] [fixture:
direction/header-graph-no-direction-unlinked-subgraph-kept] [fixture:
direction/header-no-direction-link-from-inside-to-subgraph-id-kept] [fixture:
direction/header-graph-no-direction-link-from-inside-to-subgraph-id-kept]
[fixture: direction/header-no-direction-subgraph-linked-from-inside-to-its-id]
[fixture: direction/header-elk-no-direction-unlinked-subgraph-kept]

The `TD` of a `direction` statement is printed `TB`, as the examples of the
documentation write `TB` in such a statement 3 times and `TD` never:
`direction TD` becomes `direction TB`, and every version that counts and reads
the `TD` draws the two the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The `TD` stays where a subgraph that no link joins to the outside holds, at any
depth, a subgraph that has no direction of its own (as said above of the
header), has a member, and that no link joins to the outside, since some of the
versions that count lay the inner one out differently with `TD` than with `TB`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the text selects dagre, that is, where the `layout` under the key of the
diagram type (`flowchart`, or `swimlane` for a swimlane diagram) where it has
one, and the `layout` at the top level otherwise, is `dagre` or a name that
mermaid.js does not register, this holds also where a subgraph holds its own id,
since 12.3.0 lays it out differently there. In these conditions, a link between
the id of a subgraph and a node inside it, as `A --> I` makes where `subgraph I`
holds `A`, joins that subgraph to the outside: every version that counts and
accepts the `TD` then draws it the same as `TB`. The `TD` stays only in the
statement that gives the outer one its direction: the last `direction` statement
of the first subgraph with its id, in the order of their `end`. Where that
statement starts with `%%` after other text on its line, a split of the line
makes it a comment, so the `TD` of the last statement before it that does not
start with `%%` stays too. Every other `TD` of the outer one is printed `TB`,
since every version that counts and reads it draws the two the same. A subgraph
name of one word, without a title or quotes, after more than one whitespace
character (see [Subgraph header](#subgraph-header)) is a generated id in some of
the versions that count and the id itself in 12.x, so the `TD` stays where the
above holds with the generated id, or, where the text selects dagre, with the id
itself. Where `subgraph P` holds `subgraph  S` and `direction TD`, and
`subGraph0 --> Z` follows, the link joins `P` to the outside only where the id
is generated, so the `TD` stays only where the text selects dagre, since 12.x
then lays `S` out differently with `TD`. A text of which the formatter may miss
a setting (frontmatter that it cannot load, or a line that holds `%%}%%`) counts
as one that selects dagre. The other values stay as written.

[fixture: direction/statement-td-holding-spaced-titled-name-linked-by-name]
[fixture: direction/statement-td-holding-spaced-quoted-name-linked-by-name]
[fixture: direction/statement-td-holding-subgraph-linked-to-its-id] [fixture:
direction/statement-td-holding-spaced-name-generated-id-edge-kept] [fixture:
direction/statement-td-holding-spaced-name-linked-inside-kept] [fixture:
direction/statement-td-printed-tb] [fixture:
direction/swimlane-statement-td-printed-tb] [fixture:
direction/statement-td-holding-empty-subgraph] [fixture:
direction/statement-td-after-text-td] [fixture:
direction/statement-td-holding-spaced-name-generated-id-edge-without-dagre]
[fixture:
direction/statement-td-holding-spaced-name-linked-inside-without-dagre]
[fixture:
direction/swimlane-statement-td-kept-holding-subgraph-inside-one-with-its-id-with-swimlane-dagre]
[fixture:
direction/swimlane-statement-td-printed-tb-holding-subgraph-inside-one-with-its-id-with-flowchart-dagre]

Input
([direction/statement-td-printed-tb-input.mmd](../tests/fixtures/flowchart/direction/statement-td-printed-tb-input.mmd)):

```mmd
flowchart TD
  subgraph S
    direction TD
    A
  end
```

Output
([direction/statement-td-printed-tb-output.mmd](../tests/fixtures/flowchart/direction/statement-td-printed-tb-output.mmd)):

```mmd
flowchart TD
  subgraph S
    direction TB
    A
  end
```

The header of a swimlane diagram is printed with `TB` for `TD`, as the header of
an agentflow diagram is (see [Header](./agentflow.md#header)); every version
that counts for either draws the two the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `TD` that stands after a directive which follows the header is printed `TB`
too (`swimlane-beta%%{init: {}}%% TD` becomes
`swimlane-beta %%{init: {}}%% TB`).

[fixture: direction/swimlane-header-td-one-form] [fixture:
direction/swimlane-header-td-one-form-after-directive] [fixture:
direction/statement-td-kept-holding-subgraph] [fixture:
direction/swimlane-statement-td-kept-holding-subgraph] [fixture:
direction/statement-td-holding-subgraph-with-direction] [fixture:
direction/statement-td-holding-linked-subgraph] [fixture:
direction/statement-td-kept-holding-deeper-subgraph] [fixture:
direction/statement-td-in-linked-subgraph] [fixture:
direction/swimlane-statement-td-kept-over-a-percent-direction-that-gives-none]
[fixture: direction/statement-td-kept-holding-subgraph-with-a-later-direction]
[fixture:
direction/swimlane-statement-td-kept-holding-subgraph-with-a-later-direction]
[fixture: direction/statement-td-kept-holding-subgraph-without-direction-twice]
[fixture: direction/statement-td-holding-subgraph-with-an-earlier-direction]
[fixture: direction/statement-td-kept-holding-subgraph-empty-first] [fixture:
direction/statement-td-kept-holding-subgraph-first-outside] [fixture:
direction/statement-td-kept-holding-subgraph-inside-one-with-its-id] [fixture:
direction/statement-td-before-another-in-the-outer-subgraph] [fixture:
direction/statement-td-after-another-kept] [fixture:
direction/statement-td-in-a-later-subgraph-with-the-outer-id] [fixture:
direction/statement-td-in-both-subgraphs-with-the-outer-id] [fixture:
direction/swimlane-statement-td-before-another-in-the-outer-subgraph] [fixture:
direction/statement-td-kept-holding-subgraph-inside-one-with-its-id-without-dagre]
[fixture:
direction/statement-td-kept-holding-subgraph-inside-one-with-its-id-with-an-unloaded-frontmatter]
[fixture:
direction/statement-td-kept-holding-subgraph-inside-one-with-its-id-with-a-removed-line]

In a `direction` statement mermaid.js reads the text before `direction` and
after the value as text, which may hold labels and strings, and a `;` after the
value belongs to that text and is no separator. A run of spaces and tabs inside
the text is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and the whitespace between it and `direction`, and between `direction` and the
value, becomes one space. For spaces and tabs, the spacing follows the "A
keyword before what it takes" row of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): `direction` is a
keyword before the value it takes. A line such as `A[direction TB]` is a
`direction` statement too, its vertices and links are not read, and it is
printed so, at the indentation of its level.

[fixture: direction/statement-holds-text-collapsed]

The direction of the header stands after one space, also where a symbol touched
the keyword: `graph>` is printed `graph LR`. The header is a keyword before the
direction it takes; [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts one space for spaces and tabs between them. A directive between them is
placed as under [Directives](#directives). A U+2028 or U+2029 before the
direction is printed as one space (see
[Line separators](./sequence.md#line-separators)).

[fixture: direction/header-symbol-touching-spaced] [fixture:
direction/header-symbol-beside-directive] [test: U+2029 between the graph
keyword and its direction] [test: flowchart: U+2028 between the header and its
direction]

A direction symbol is printed as the word it stands for, which mermaid.js reads
the same: `<` as `RL`, `>` as `LR`, `^` as `BT`, and `v` as `TB`, which in a
flowchart is printed `TD` as above. The examples of the documentation write the
words only ([rule 3](./printed-form.md#3-a-spelling)).

[fixture: direction/header-symbol-caret] [fixture: direction/header-symbol-v]
[fixture: direction/header-symbol-v-unlinked-subgraph] [fixture:
direction/swimlane-header-symbol]

### Subgraph header

The whitespace inside the brackets of the title is dropped, as for the label of
a shape (see [Label inner whitespace](#label-inner-whitespace)):
`subgraph S[ T ]` is printed `subgraph S[T]`, and `subgraph S["x" ]` is printed
`subgraph S["x"]`. mermaid.js reads both spellings as the same subgraph. One
space stays where the title would be read otherwise, with the same rule as for a
label (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)):
`[ /x/ ]` and `[ \x\ ]` stay, since `[/x/]` would be rejected.

[fixture: subgraph-header/title-padding-dropped] [fixture:
subgraph-header/title-interior-whitespace-dropped]

A line break in the brackets is dropped with the whitespace beside it, as
[Multi-line statements](#multi-line-statements) says, and a comment line there
stays, as a line of the header: the whitespace before its line breaks is
dropped, as at the end of any line, and the bracket after it stands at the level
of the first line. The line breaks beside a comment line stay for the reason
that [Label inner whitespace](#label-inner-whitespace) gives.

[fixture: subgraph-header/title-padding-beside-line-break]

A U+2028 or U+2029 before the `]` is left out as spaces and tabs are, except
where [Line separators](./sequence.md#line-separators) keeps it, one inside the
title stays where it is, and one at the start of a continuation line is read as
its indentation.

[test: U+2028 in the title of a flowchart subgraph header] [test: U+2029 in the
title of a flowchart subgraph header]

On a line that the line rule may read, the whitespace after the `[` of a title
that follows `style:` stays: `subgraph style:[ #x; ]` is printed
`subgraph style:[ #x;]`, while `subgraph a: [ #x; ]` is printed
`subgraph a:[#x;]`, since no `style` stands before its `:`. Whether whitespace
stands between the `:` and a later `#` decides whether the line rule ignores the
`;` (see [Semicolons](#semicolons)).

[fixture: subgraph-header/title-padding-on-line-rule-line]

The `[` of the title touches the name of the subgraph: `subgraph S [t]` is
printed `subgraph S[t]`, whatever the name is: a word, several words, a string,
or a markdown string. The `[` attaches the title to the name as an index
attaches to its expression, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no gap for
spaces and tabs, as Prettier prints `x [ 0 ];` as `x[0];`.

[fixture: subgraph-header/title-whitespace-before-dropped] [fixture:
subgraph-header/title-touches-name] [fixture:
subgraph-header/title-touches-name-kinds]

A `;` that the line rule ignores right before the title is dropped where no
directive stands before it on its line, no U+2028 or U+2029 follows it there,
and the rule would ignore no other `;` of the line without it: mermaid.js
removes it before it reads the line, so `subgraph style:#x ; [T]` is printed
`subgraph style:#x[T]`. The space and `;` before `[T]` suggest a break between
the name and its title, although the title belongs to that name, as in a
[mindmap](./mindmap.md#node-text)
([rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)).

[fixture: subgraph-header/title-after-ignored-semicolon] [fixture:
subgraph-header/title-after-ignored-semicolon-after-directive-kept] [test:
U+2028 between an ignored `;` and the title of a subgraph] [test: U+2028 between
a subgraph title and its bracket after an ignored `;`] [test: U+2028 within the
text of a subgraph title after an ignored `;`]

mermaid.js reads both forms the same, so nothing forces the form. The `[` of the
label of a node touches its id, as in `A[t]`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form for
spaces and tabs, with `subgraph S [t]` printed `subgraph S[t]` as its example:
the `[` of the title attaches to the name as the `[` of an index does (Prettier
prints `x [ 0 ];` as `x[0];`). Where the gap lies between a `:` and a `#` of a
line that holds `style` or `classDef` before the `:` and a `;` after the `#`, as
in `subgraph style: [#x;]`, it keeps whether it holds whitespace, as under
[Semicolons](#semicolons); `subgraph a: [#x;]` and `subgraph style: [#x]` have
no such `;` and touch.

[fixture: subgraph-header/title-after-colon-before-hash]

A directive in the gap is placed as under [Directives](#directives).

[fixture: subgraph-header/title-beside-directive] [fixture:
subgraph-header/title-beside-directive-runs]

A U+2028 or U+2029 in the gap is left out as spaces and tabs are, except where
[Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between a subgraph name and its title] [test: U+2029 and spaces
between a subgraph name and its title]

An empty description block that follows the title is the first statement of the
body, as before.

[fixture: subgraph-header/title-before-empty-description-block]

A name of one word, written without a title, keeps the whitespace after it,
which mermaid.js reads as part of the name: `subgraph S` has the id `S`, and
`subgraph S ` has a generated id, since mermaid.js makes the name the id only
where the text of the name holds no whitespace. A name of several words, as
`subgraph S1 S2` or `subgraph "o p"`, has a generated id with or without
whitespace after it, so the whitespace at the end of its line is left out, but
not the whitespace that separates it from a block, a `;` that stays or a
directive on its line. Prettier leaves no spaces or tabs at line ends. A
subgraph name of several words has a generated id with or without trailing
whitespace, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the form without spaces and tabs at the end of the line. That whitespace keeps
whether it is there, a run becoming one space (see
[Directives between tokens](./compatibility.md#directives-between-tokens)): the
run of spaces and tabs before a directive becomes one space as rule 1 prints one
space before a comment after something on its line, whatever whitespace was
written (`x = a;   /*c*/` is printed `x = a; /*c*/`). The whitespace keeps
whether it is there also where whitespace after the directive makes mermaid.js
read the directive as part of the name. It is so for a markdown string and in a
swimlane diagram too, where the runs inside the name stay, since mermaid.js
draws them there, while the whitespace at the end of the name is drawn the same
whatever its width: ``subgraph "`o p`"   %%{init: {}}%%`` is printed
``subgraph "`o p`" %%{init: {}}%%``. Every version that counts draws a long
markdown name with a run otherwise than with one space (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The indentation of the next line that a name ending with `end` takes is no such
whitespace (see below).

[fixture: subgraph-header/name-several-words-directive-run-collapsed] [fixture:
subgraph-header/name-several-words-directive-tab-run-collapsed] [fixture:
subgraph-header/name-markdown-directive-run-collapsed] [fixture:
subgraph-header/name-swimlane-directive-run-collapsed] [fixture:
subgraph-header/name-swimlane-quoted-directive-run-collapsed] [fixture:
subgraph-header/name-swimlane-before-block-run-collapsed] [fixture:
subgraph-header/name-several-words-directive-trailing-dropped] [fixture:
subgraph-header/name-several-words-two-directives-run-collapsed] [fixture:
subgraph-header/name-trailing-run-collapsed] [fixture:
subgraph-header/name-trailing-whitespace-kept] [fixture:
subgraph-header/name-quoted-trailing-whitespace-kept] [fixture:
subgraph-header/name-several-words-trailing-dropped] [fixture:
subgraph-header/name-several-words-before-block-kept] [fixture:
subgraph-header/name-whitespace-before-directive-kept] [fixture:
subgraph-header/name-whitespace-after-directive-kept] [fixture:
subgraph-header/long-markdown-title-runs-kept]

Where a name of several words ends in one `;` that the line rule ignores, and
only spaces and tabs follow it on the line, the `;` is left out with them, and
with those before it: without them the name ends before the `;`, so
`subgraph style:#x y ;  ` is printed `subgraph style:#x y`. It stays where a
directive follows it, and on a line that keeps its statements together (see
[Statements one per line](#statements-one-per-line)), as in
`A-->click;subgraph style:#x y ;`.

[fixture:
subgraph-header/name-several-words-ignored-semicolon-and-blanks-dropped]
[fixture:
subgraph-header/name-several-words-blanks-around-ignored-semicolon-dropped]
[fixture:
subgraph-header/name-several-words-tab-after-ignored-semicolon-dropped]
[fixture: subgraph-header/name-quoted-ignored-semicolon-and-blanks-dropped]
[fixture: subgraph-header/name-markdown-ignored-semicolon-and-blanks-dropped]
[fixture: subgraph-header/name-swimlane-ignored-semicolon-and-blanks-dropped]
[fixture:
subgraph-header/name-several-words-ignored-semicolon-before-directive-kept]
[fixture:
subgraph-header/name-several-words-ignored-semicolon-on-a-kept-line-kept]

Where a name without a title is followed by two or more `;`, with only spaces,
tabs, and directives between them, the line rule ignores the last one, and a
statement follows them on the line, the line is not split, and every `;` stays.
The first `;` ends the header, and without the last one the rule would ignore
the one before it (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). After a
one-word name with two `;`, that is the one that ends the name:
`A["style:#p"];subgraph S;;B` has the id `S`, and with one `;` it would have the
id `subGraph0`. Where no statement follows them, they are dropped together and
the header ends its line: `A["style:#p"];subgraph S;;` is printed `subgraph S`
on a line of its own, without a `;`. A directive between two of them after a
one-word name keeps the `;` before it, which is why
`A["style:#p"];subgraph S;%%{init: {}}%%;` is not changed.

[fixture: subgraph-header/name-two-semicolons-and-blanks-kept] [fixture:
subgraph-header/name-blank-between-two-semicolons-kept] [fixture:
subgraph-header/name-directive-between-two-semicolons-kept] [fixture:
subgraph-header/name-several-words-two-semicolons-and-blanks-kept] [fixture:
subgraph-header/name-tab-between-two-semicolons-kept] [fixture:
subgraph-header/name-three-semicolons-and-blanks-dropped] [fixture:
subgraph-header/name-two-semicolons-and-tab-dropped] [fixture:
semicolons/run-before-subgraph-line-end-dropped]

Where a one-word name without a title ends in one `;` that the line rule ignores
(see [Semicolons](#semicolons)), the `;` is not read, so the spaces and tabs
after it end the name too: `subgraph style:#x; ` has a generated id, while
`subgraph style:#x;` has the id `style:#x`. Where nothing else follows them on
the line, one space stays for them, and the `;` is dropped, as a `;` at the end
of a statement is. On a line that keeps its statements together (see
[Statements one per line](#statements-one-per-line)) the `;` stays before the
space. It stays also where directives follow it on the line. Spaces or tabs
between the `;` and the last directive are printed as one space, which ends the
name, and those after the last directive are left out:
`subgraph style:#x;  %%{init: {}}%% ` is printed
`subgraph style:#x; %%{init: {}}%%`. Where none stand there, those after the
last directive become one space.

[fixture: subgraph-header/name-whitespace-after-ignored-semicolon-kept]
[fixture: subgraph-header/name-tab-after-ignored-semicolon-kept] [fixture:
subgraph-header/name-blank-before-ignored-semicolon-kept] [fixture:
subgraph-header/name-ignored-semicolon-before-comment-line-kept] [fixture:
subgraph-header/name-ignored-semicolon-before-directive-line-kept] [fixture:
subgraph-header/name-ignored-semicolon-before-empty-line-kept] [fixture:
subgraph-header/name-ignored-semicolon-before-empty-description-block-kept]
[fixture: subgraph-header/name-directive-after-ignored-semicolon-kept] [fixture:
subgraph-header/name-blank-between-ignored-semicolon-and-directive-kept]
[fixture:
subgraph-header/name-blank-between-directives-after-ignored-semicolon-kept]
[fixture: subgraph-header/name-ignored-semicolon-swimlane-kept] [fixture:
subgraph-header/name-ignored-semicolon-on-joined-line-kept] [fixture:
subgraph-header/name-ignored-semicolon-on-accessibility-line-kept]

So does the whitespace around the empty description blocks written on the line
of the header: before a block, between two blocks, and between the last block
and a `;` that mermaid.js reads, as in `subgraph "S"accDescr {} accDescr {}` and
`subgraph "U"accDescr {} ;`.

[fixture: subgraph-header/whitespace-before-first-block-kept]

The blocks read no token, so that whitespace follows the name: the subgraph has
the id `subGraph0`, and the id `S` without it. The id shows where a statement
names it. After `click S href "u"`, the cluster of the form without the
whitespace before the first block, between two blocks, or between the last block
and a `;` has the class `clickable`, and the cluster of the form with the
whitespace does not. This holds in every version that counts, with the layout
that each version uses by default, and with `dagre` too in the versions whose
default layout is ELK (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)
and
[Layouts that the versions were drawn with](./compatibility.md#layouts-that-the-versions-were-drawn-with)).
With the header `flowchart-elk`, which chooses the ELK layout in some of the
versions that count, the two forms differ only in the id of the subgraph. Where
no statement names the id, the two forms differ only in that id. That the
whitespace is there is kept, and a run of it before the first block, between two
blocks, or before a `;` becomes one space, the least that keeps it.

[fixture: subgraph-header/runs-between-blocks-become-one]

A U+2028 or U+2029 in that whitespace stays where [Semicolons](#semicolons)
keeps it: `subgraph "style:#x"accDescr {}`, U+2028, and `;end` keeps the U+2028,
with `end` on a line of its own, and with a space in its place the subgraph
would get another id.

[test: U+2028 before the `;` after an empty description block that touches a
subgraph name holding `style:#`, in a flowchart] [test: U+2029 before the `;`
and a directive after an empty description block that touches a subgraph name
holding `style:#`, in a swimlane diagram] [test: U+2028 between two empty
description blocks that touch a subgraph name holding `style:#`, in a flowchart]

Whitespace after the last block that only a line break follows is read as the
line break and does not count, apart from the case below.

[fixture: subgraph-header/whitespace-after-last-block-dropped]

10.9.8 reads that whitespace as the end of the name. Where nothing else stands
between the name and the line break outside the blocks, a name of one word
without a title then gets a generated id, `subGraph` and the number of the
subgraphs that end before it: `subgraph "S"accDescr {}` followed by a space is
`subGraph0` there, and `S` without the space. `swimlane-beta`, which 10.9.8 does
not have, is not affected. Directives, and a `;` that the line rule ignores, do
not count as something that stands there.

Formatting can change the id of such a line, and of a line with more than one
whitespace character before its name (below). These lines are decided together,
once for the whole diagram. Their headers stay as written where another
statement names the name of one of them, or `subGraph` followed by digits alone,
or where one of them has such a name itself. In a flowchart, they stay as
written also where the name of one of them is a property that every JavaScript
object has, such as `constructor` or `hasOwnProperty`: with that name as the id,
some of the versions that count draw no diagram. The versions that draw a
swimlane diagram draw it the same with that id. A vertex, the id of a link, a
`style`, a `class`, a `click`, a `:::`, a `@{ }` and the name of another
subgraph name an id, wherever they stand. The value of an accessibility
statement inside a subgraph also names an id, since it is a member of that
subgraph. With `accDescr: subGraph0` in `subgraph T`, changing the earlier
`subgraph  S` to `subgraph S` makes some of the versions that count reject the
diagram and others draw it differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where none of these holds, all of the lines are formatted. The rule reads which
ids the diagram names, not the order in which mermaid.js takes the statements,
so it also keeps some lines that would draw the same formatted, such as one
whose id only a `click` before the subgraph names. The lines are not decided one
by one, since formatting one of them alone can give two subgraphs one id.

[fixture: subgraph-header/blanks-after-block-click-kept] [fixture:
subgraph-header/blanks-after-block-class-kept] [fixture:
subgraph-header/blanks-after-block-vertex-kept] [fixture:
subgraph-header/blanks-after-block-style-kept] [fixture:
subgraph-header/blanks-after-block-same-name-kept] [fixture:
subgraph-header/blanks-after-block-generated-id-kept] [fixture:
subgraph-header/blanks-after-block-two-blocks-kept] [fixture:
subgraph-header/blanks-after-block-graph-kept] [fixture:
subgraph-header/blanks-after-block-member-semicolon-kept] [fixture:
subgraph-header/blanks-after-block-elk-vertex-kept] [fixture:
subgraph-header/blanks-after-block-directive-kept] [fixture:
subgraph-header/blanks-after-block-ignored-semicolon-kept] [fixture:
subgraph-header/blanks-after-block-click-before-kept] [fixture:
subgraph-header/blanks-after-block-two-headers-kept] [fixture:
subgraph-header/blanks-after-block-generated-name-kept] [fixture:
subgraph-header/blanks-after-block-and-before-name-kept] [fixture:
subgraph-header/name-leading-space-generated-id-edge-kept] [fixture:
subgraph-header/name-leading-space-generated-id-inline-class-kept] [fixture:
subgraph-header/name-leading-space-generated-id-vertex-data-kept] [fixture:
subgraph-header/name-leading-space-generated-id-description-kept] [fixture:
subgraph-header/blanks-after-block-and-before-name-dropped] [fixture:
subgraph-header/blanks-after-block-swimlane-dropped] [fixture:
subgraph-header/blanks-after-block-two-words-dropped] [fixture:
subgraph-header/blanks-after-block-object-property-kept] [fixture:
subgraph-header/name-leading-space-object-property-kept] [fixture:
subgraph-header/name-leading-space-object-property-nested-kept] [fixture:
subgraph-header/name-leading-space-object-property-swimlane-collapsed] [test:
blanks after the blocks of a subgraph line that a click names]

In `style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;`, the line rule
ignores the last `;`, so the space before it counts as whitespace at the end of
the line. Where the rule above keeps the header, the style list keeps its
spacing too. A space after `fill:` would make mermaid.js read the `;`. With the
space before the `;`, some of the versions that count would then change the id
from `S` to `subGraph0`. Removing the space would change the id from `subGraph0`
to `S` in the version that reads trailing whitespace into the name. A later
`click S href "u"` would then give the cluster the class `clickable` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: subgraph-header/ignored-semicolon-after-block-description] [fixture:
subgraph-header/ignored-semicolon-after-block-title] [fixture:
subgraph-header/ignored-semicolon-after-block-click]

So does the header with whitespace after that `;`. Reading the `;` would end the
header before the whitespace, which 10.9.8 reads into the name, and would change
the id. Where the line ends with `accDescr {};` and a space and the subgraph is
named, the header stays as written. The style list keeps its spacing too where a
space after `fill:` would make mermaid.js read the `;`. It is spaced where
mermaid.js ignores that `;` anyway, as with the label `style:#x` earlier on the
same line.

[fixture: subgraph-header/ignored-semicolon-before-blanks] [fixture:
subgraph-header/ignored-semicolon-before-blanks-click] [fixture:
subgraph-header/ignored-semicolon-before-tab-click] [fixture:
subgraph-header/ignored-semicolon-before-blanks-label]

Where the line of the header holds no whitespace outside the blocks from the end
of the name to its first `;`, the name is read alone. Unless that `;` keeps the
blocks with the header (below), each block is printed on a line of its own, as
[Statements one per line](#statements-one-per-line) prints the statements:
`subgraph "S"accDescr {}` is printed `subgraph S` with `accDescr {}` on the next
line. Whitespace that only the line break follows does not count here either,
apart from the same case.

[fixture: subgraph-header/blocks-touching-name-on-lines-of-their-own] [fixture:
subgraph-header/blocks-touching-name-swimlane]

A `;` that follows such a block, or a block that follows a title on the line of
the title, is not printed where only directives and `end` follow it on the line,
also before a directive. Where mermaid.js reads that `;`, it ends the header,
and after the block, on a line of its own, it would be a statement of the
subgraph: `subgraph "S"accDescr {};%%{x}%%` is printed `subgraph S` with
`accDescr {} %%{x}%%` on the next line, and `subgraph S[t]accDescr {};%%{x}%%`
is printed `subgraph S[t]` with the same line. Where the line rule ignores that
`;`, it ends its line once the `end` is on a line of its own, so it does not
keep the line either: `subgraph "style:#x"accDescr {};accDescr {};end` and
`subgraph S["style:#x"]accDescr {};accDescr {};end` are each printed on four
lines.

[fixture: subgraph-header/blocks-touching-name-semicolon-dropped] [fixture:
subgraph-header/title-block-semicolon-dropped] [fixture:
subgraph-header/title-blocks-semicolon-ignored-dropped] [fixture:
subgraph-header/blocks-touching-name-swimlane] [test: U+2028 between the `;` and
a directive after an empty description block that touches a subgraph name, in a
flowchart] [test: U+2028 after the `;` and a directive after an empty
description block that touches a subgraph name, in a flowchart]

A block stays with the header if moving it would turn the `;` that ends the
header into a member of the subgraph in a diagram that has no `;` member. In
`subgraph "S"accDescr {` followed by `};B;%%x`, the second line stays together
because `%%x` is a vertex. A line break before `accDescr` would end the header
and make the `;` after `}` a member of the subgraph. Some of the versions that
count reject that form (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: subgraph-header/multiline-block-before-kept-statement]

The block stands on a line of its own where moving it changes the members of no
subgraph. mermaid.js leaves out of a subgraph its own id and the members that a
subgraph closed before it has, which does not have its own id as one. Where no
subgraph has the id `;`, the block also stands on a line of its own where the
diagram has a `;` member as it is written, in this subgraph or in another one.
Where a subgraph has that id, a change of the members keeps the block with the
header: with `subgraph T` that holds a `;` after that `S`, mermaid.js would list
the `;` in `S` and no longer in `T`.

[fixture: subgraph-header/multiline-block-after-closed-member-semicolon]
[fixture: subgraph-header/multiline-block-after-earlier-member-semicolon-first]
[fixture: subgraph-header/multiline-block-own-id-semicolon-first] [fixture:
subgraph-header/multiline-block-after-own-id-of-earlier-subgraph] [fixture:
subgraph-header/multiline-block-before-generated-nested-member] [fixture:
subgraph-header/multiline-block-before-later-statement-semicolon] [fixture:
subgraph-header/multiline-block-before-later-member-semicolon] [fixture:
subgraph-header/multiline-block-before-later-member-semicolon-beside-its-id-kept]

The formatter keeps the lines from the one where the first of the blocks starts
through the one where the last of them ends, also when the name or title spans
lines. What stands before `subgraph` on an earlier line of such a name or title
is split as elsewhere: in `X;Y;subgraph S["a` followed by `b"]accDescr {};%%x`,
`X` and `Y` are printed on lines of their own. Where the name or title stands on
one line and the block of the enclosing subgraph ends before `subgraph` on it,
as in `};subgraph S["x"]accDescr {`, that block stays with its header too.

[fixture: subgraph-header/multiline-title-before-kept-block] [fixture:
subgraph-header/nested-multiline-title-before-kept-block] [fixture:
subgraph-header/multiline-name-before-kept-block] [fixture:
subgraph-header/multiline-title-after-statements-split] [fixture:
subgraph-header/multiline-name-after-statements-split] [fixture:
subgraph-header/nested-title-before-kept-block]

The other lines of the body and the `end` are formatted as usual.

[fixture: subgraph-header/multiline-block-alone-before-kept-body]

A header spans lines where its quoted name, its title, or a block does. Where a
statement before `subgraph` stays on the first line of such a header and a later
line of the header is kept as written, the body and the `end` are kept as
written too: in `A-->click;subgraph S["a` followed by `b"]accDescr {};%%x`, and
in `A-->B;subgraph "S"accDescr {` followed by `};B;%%x`.

[fixture: subgraph-header/multiline-block-before-kept-body] [fixture:
subgraph-header/multiline-blocks-before-kept-body] [fixture:
subgraph-header/multiline-name-before-kept-block] [fixture:
subgraph-header/multiline-title-before-kept-block] [fixture:
subgraph-header/multiline-title-after-kept-statement-kept] [fixture:
subgraph-header/multiline-title-after-kept-statement-formatted] [fixture:
subgraph-header/multiline-name-description-kept] [fixture:
subgraph-header/multiline-title-description-kept] [fixture:
subgraph-header/multiline-name-swimlane-click-kept] [fixture:
subgraph-header/multiline-title-swimlane-click-kept]

Where the first member of the body is a `;`, as in `};;B;%%x`, moving the block
adds no member. The two `;` count as one member, so `X;Y;subgraph "S"accDescr {`
is split into `X`, `Y`, `subgraph S` and the block on separate lines. Statements
that give no member before that `;`, such as `style`, `class`, `click`, and
empty description blocks, change nothing: with `};style B fill:red;;B;%%x` or
`};accDescr {};B;%%x` the lines are split in the same way.

[fixture: subgraph-header/multiline-block-before-empty-statement] [fixture:
subgraph-header/multiline-blocks-before-empty-statement] [fixture:
subgraph-header/style-before-empty-statement] [fixture:
subgraph-header/class-before-empty-statement] [fixture:
subgraph-header/click-before-empty-statement] [fixture:
subgraph-header/description-semicolon-before-empty-statement]

Where whitespace follows the name or a block (before the first block, between
two blocks, or before a `;` that mermaid.js reads, also with directives in
between), the subgraph has a generated id, and the blocks stay on the line of
the header, as written, with the `;` and the directives that follow them.
Putting the blocks, with the directives that follow them and without the `;`, on
a line of their own gives it the id that the title names, so that a `click U`
after the subgraph gives its cluster the class `clickable`, and draws a
different SVG in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

Where a statement stands before `subgraph` on such a line, as in
`end;subgraph "S" accDescr {}`, the line stays one. It joins the subgraph that
ends on it to the one that starts on it, and several such lines join several
subgraphs. A line such as `end;subgraph T`, without a block, is printed as two
lines and joins nothing. With or without a statement before `subgraph`, the
bodies of the subgraph and of those joined to it are formatted where none of the
lines that hold the `subgraph` or `end` of one of them stays as written for
another reason. A line of a body that stays as written then does not keep the
other lines.

[fixture: subgraph-header/whitespace-before-block-following-end-kept] [fixture:
subgraph-header/blanks-after-block-following-end-kept] [fixture:
subgraph-header/kept-line-in-body-before-following-end] [fixture:
subgraph-header/kept-line-in-body-after-following-end] [fixture:
subgraph-header/kept-line-after-following-end] [fixture:
subgraph-header/kept-line-in-body-with-statement-after-end] [fixture:
subgraph-header/kept-line-in-body-between-joined-subgraphs] [fixture:
subgraph-header/kept-line-after-joined-subgraphs] [fixture:
subgraph-header/kept-line-in-body-after-split-end]

The whitespace before a name of one word, written without a title, can change
the id too, where more than one whitespace character stands between `subgraph`
and the name, with the directives left out. Some versions that count read the
first of those characters as the separator after the keyword and the others as
the start of the name text, so the subgraph has a generated id there, while the
form with one space has the name as its id. In `subgraph  S`, a later `S --> Z`
is an edge between two vertices there, and in `subgraph S` it is an edge from
the subgraph, and a later `click S href "u"` gives the class `clickable` to the
cluster of the form with one space and to nothing in the other. A later
`click subGraph0 href "u"` does the reverse. Some of the versions that count
that draw a swimlane diagram read it so there too (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Such a line is one of the lines that are decided together (above). Where they
are formatted, the whitespace becomes one space, as it does before a name with a
title, before a name of several words, and where a single tab stands. A name
follows one space after `subgraph`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that gap for
spaces and tabs, as Prettier prints `return  x` as `return x;`, before a
subgraph name with a title, a name of several words, or a one-word name whose id
nothing can change, and where a single tab stands.

[fixture: subgraph-header/name-leading-space-generated-id-swimlane-kept]
[fixture: subgraph-header/name-leading-space-run-named-kept] [fixture:
subgraph-header/name-leading-space-run-style-kept] [fixture:
subgraph-header/name-leading-space-run-class-kept] [fixture:
subgraph-header/name-leading-space-tab-kept] [fixture:
subgraph-header/name-leading-space-directive-kept] [fixture:
subgraph-header/name-leading-space-nested-kept] [fixture:
subgraph-header/name-leading-space-same-name-twice-kept] [fixture:
subgraph-header/name-leading-space-swimlane-kept] [fixture:
subgraph-header/name-leading-space-unnamed-collapsed] [fixture:
subgraph-header/name-leading-space-click-kept] [fixture:
subgraph-header/name-leading-space-click-call-kept] [fixture:
subgraph-header/name-leading-space-click-tooltip-kept] [fixture:
subgraph-header/name-leading-space-title-collapsed] [fixture:
subgraph-header/name-leading-space-several-words-collapsed] [fixture:
subgraph-header/name-leading-tab-one-space-collapsed] [fixture:
subgraph-header/name-leading-space-directive-touching-collapsed]

A name that ends with an `end` unit, as in `subgraph Front end`, takes the line
break after it and the whitespace of the next line (see
[Subgraphs](../../spec/docs/diagrams/flowchart.md#subgraphs)), so a block on
that next line follows the name too: its line stays as written, with the
whitespace before the block, and the lines after it are indented as usual. A
name in which the letters are no unit of their own, as `Frontend`, does not, and
the line of the block is indented as usual.

[fixture: subgraph-header/block-on-line-after-name-ending-in-end-letters]
[fixture: subgraph-header/block-on-line-after-end-name-kept] [corpus fixture:
flowchart/db-subgraph-name-end-line-feed-then-empty-description-block]

Input
([subgraph-header/ignored-semicolon-after-block-click-input.mmd](../tests/fixtures/flowchart/subgraph-header/ignored-semicolon-after-block-click-input.mmd)):

```mmd
flowchart LR
A-->click;style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;
X
end
click S href "u"
```

Output
([subgraph-header/ignored-semicolon-after-block-click-output.mmd](../tests/fixtures/flowchart/subgraph-header/ignored-semicolon-after-block-click-output.mmd)):

```mmd
flowchart LR
  A --> click;style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;
    X
  end
  click S href "u"
```

Input
([subgraph-header/nested-multiline-title-before-kept-block-input.mmd](../tests/fixtures/flowchart/subgraph-header/nested-multiline-title-before-kept-block-input.mmd)):

```mmd
flowchart LR
subgraph "P"accDescr {
};subgraph S["first
line"]accDescr {
};B;%%x
end
end
```

Output
([subgraph-header/nested-multiline-title-before-kept-block-output.mmd](../tests/fixtures/flowchart/subgraph-header/nested-multiline-title-before-kept-block-output.mmd)):

```mmd
flowchart LR
  subgraph P
    accDescr {}
    subgraph S["first
line"]accDescr {
    };B;%%x
    end
  end
```

Input
([subgraph-header/whitespace-before-block-kept-input.mmd](../tests/fixtures/flowchart/subgraph-header/whitespace-before-block-kept-input.mmd)):

```mmd
flowchart LR
subgraph "S"accDescr {} accDescr {}
A
end
subgraph "U"accDescr {} ;
C
end
subgraph "V"accDescr {} %%{init: {}}%%;
D
end
click U href "https://example.com"
```

Output
([subgraph-header/whitespace-before-block-kept-output.mmd](../tests/fixtures/flowchart/subgraph-header/whitespace-before-block-kept-output.mmd)):

```mmd
flowchart LR
  subgraph "S"accDescr {} accDescr {}
    A
  end
  subgraph "U"accDescr {} ;
    C
  end
  subgraph "V"accDescr {} %%{init: {}}%%;
    D
  end
  click U href "https://example.com"
```

Input
([subgraph-header/title-touches-name-input.mmd](../tests/fixtures/flowchart/subgraph-header/title-touches-name-input.mmd)):

```mmd
flowchart LR
  subgraph S[Title]
    A
  end
  subgraph T [Title]
    B
  end
```

Output
([subgraph-header/title-touches-name-output.mmd](../tests/fixtures/flowchart/subgraph-header/title-touches-name-output.mmd)):

```mmd
flowchart LR
  subgraph S[Title]
    A
  end
  subgraph T[Title]
    B
  end
```

Input
([subgraph-header/name-whitespace-before-directive-kept-input.mmd](../tests/fixtures/flowchart/subgraph-header/name-whitespace-before-directive-kept-input.mmd)):

```mmd
flowchart LR
  subgraph S %%{init: {}}%%
    A
  end
```

Output
([subgraph-header/name-whitespace-before-directive-kept-output.mmd](../tests/fixtures/flowchart/subgraph-header/name-whitespace-before-directive-kept-output.mmd)):

```mmd
flowchart LR
  subgraph S %%{init: {}}%%
    A
  end
```

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style A fill:#F9F,stroke:#ABCDEF` is printed
`style A fill: #f9f, stroke: #abcdef`. The colors in the styles of the `style`,
`classDef`, and `linkStyle` statements of a flowchart and of a swimlane diagram
are printed so. A color is a `#` and 3, 4, 6, or 8 hexadecimal digits that stand
alone in the value of a style; it is never shortened, and a text that is no
color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
Such a text is not lowercased, since its characters are characters of a text and
no spelling of a color (see [A spelling](./printed-form.md#3-a-spelling)).

[fixture: colors/colors-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-stroke] [fixture:
colors/colors-lowercased-where-css-reads-stroke-in-the-classic-look] [fixture:
colors/colors-kept-where-css-reads-stroke-in-the-hand-drawn-look] [fixture:
colors/colors-kept-where-css-reads-stroke-with-an-unloaded-frontmatter]
[fixture: colors/colors-kept-where-css-reads-stroke-with-a-removed-line]
[fixture: colors/colors-kept-where-css-reads-fill] [fixture:
colors/swimlane-colors-kept-where-css-reads-fill]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/flowchart/colors/colors-in-lower-case-input.mmd)):

```mmd
flowchart LR
A --> B
C:::c
style A fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
style B fill:#ABCD,stroke:#ABCDEF12
classDef c fill:#DEADBE,stroke:#ABCDEF
linkStyle 0 stroke:#FF0000,color:#00FF00
linkStyle default stroke:#ABCDEF
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/flowchart/colors/colors-in-lower-case-output.mmd)):

```mmd
flowchart LR
  A --> B
  C:::c
  style A fill: #f9f, stroke: #abcdef,color: #c0ffee
  style B fill: #abcd, stroke: #abcdef12
  classDef c fill: #deadbe, stroke: #abcdef
  linkStyle 0 stroke: #ff0000,color: #00ff00
  linkStyle default stroke: #abcdef
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/flowchart/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
flowchart LR
A --> B
style A fill:#ABCDE,stroke:#ABCDEF1
style B fill:#AB,stroke:#GGG
classDef c fill:x#ABC,stroke:#ABC-x
classDef d fill:#ABC.5,stroke:#ABC#DEF
classDef e stroke:#ABC/#DEF
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/flowchart/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
flowchart LR
  A --> B
  style A fill: #ABCDE, stroke: #ABCDEF1
  style B fill: #AB, stroke: #GGG
  classDef c fill: x#ABC, stroke: #ABC-x
  classDef d fill: #ABC.5, stroke: #ABC#DEF
  classDef e stroke: #ABC/#DEF
```

### Quotes

The name of a subgraph in quotes is printed without them, as the examples in the
documentation of mermaid.js write it, 53 times without quotes and once in quotes
(see [The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`subgraph "Group A"` is printed `subgraph Group A`. mermaid.js reads the name in
both forms as the same text, and the id of a name of several words is generated
in both. A name is printed without quotes where it is made of ASCII letters,
digits, `_`, `-`, spaces, and characters outside ASCII that are no whitespace,
has no space at its start or its end, and mermaid.js reads it without quotes as
the same name. So `"end"`, `"x end"`, `"click"`, `"x _self"`, `"_self-x"`,
`"1end"`, `"組end"`, `"default組"`, and `"a--b"` stay in quotes, since without
the quotes mermaid.js rejects them or draws another figure, and `my-group`,
`a-`, `end組`, `call組`, `end-x`, and `call-x` are printed without them. A name
with a `.`, a name with another character, such as `&` or an emoji, and a
markdown string stay as written. A word that starts another statement (`class`,
`classDef`, `style`, `linkStyle`, `subgraph`, `graph`, `flowchart`, `accTitle`,
and `accDescr`) is read as a name there: `subgraph "class"` is printed
`subgraph class`, as [rule 3](./printed-form.md#3-a-spelling) gives, and the
versions that count draw the name the same in both forms (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

A longer run of spaces between the words of a name, or of spaces and tabs
between the words of a title in brackets, counts as one space here and stays as
written: `subgraph "a  b"` is printed `subgraph a  b`. The versions of
mermaid.js that count draw both forms the same. A name with a tab between its
words keeps its quotes, and the tab: no pair of marks stands round the name, so
without the quotes the tab would look like a gap between two words
([rule 3](./printed-form.md#3-a-spelling)). A title in brackets has the brackets
round it, which show where it starts and where it ends, so a tab between its
words needs no quotes: `subgraph T["a b"]`, with a tab between the letters, is
printed `subgraph T[a b]`. The versions that count draw both forms the same,
also in a diagram that draws lanes or whose frontmatter or directives declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
and for a subgraph with a data block (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A tab at the start or at the end of a title counts as the space at an end of a
title, so the tab is printed as one space and the title keeps its quotes, also
in a diagram whose frontmatter or directives declare `white-space`. A name with
a run of spaces is printed without its quotes in these diagrams too, where the
name keeps the runs between its words.

[fixture: quotes/subgraph-names-with-runs-without-quotes] [fixture:
quotes/subgraph-names-tabs-quotes-kept] [fixture:
whitespace-between-tokens/subgraph-quoted-name-runs-kept] [fixture:
quotes/subgraph-names-with-runs-in-swimlane-without-quotes] [fixture:
quotes/subgraph-names-with-runs-in-white-space-without-quotes] [fixture:
quotes/subgraph-names-tabs-kept-with-white-space] [fixture:
quotes/subgraph-names-with-runs-and-data-block-without-quotes] [fixture:
quotes/bracketed-title-tab-quotes-dropped] [fixture:
quotes/bracketed-title-tab-white-space-quotes-dropped] [fixture:
quotes/bracketed-title-tab-white-space-mixed-quotes-dropped] [fixture:
quotes/bracketed-title-tab-data-block-quotes-dropped] [fixture:
quotes/bracketed-title-tab-swimlane-quotes-dropped] [fixture:
quotes/bracketed-title-tab-at-end-white-space-quotes-kept]

The names `"-a"` and `"direction"` in a flowchart, and `"-S"` and `"direction"`
in a swimlane diagram, keep their quotes by the correction of
[rule 3](./printed-form.md#3-a-spelling). So does a name with a `.` (`"a.b"`,
`"a.b.c"`, `".a"`, `"a."`, `"Group a.b"`), in both: without the quotes, the dot
looks like the separator of a path or like a stray mark, and the quotes show
that it belongs to the name. mermaid.js reads both forms as the same name. A
name with a `.` that is written without quotes stays without them.

[fixture: quotes/subgraph-names-that-need-quotes] [fixture:
quotes/swimlane-name-starting-with-dash] [fixture:
quotes/swimlane-name-direction] [fixture: quotes/subgraph-names-with-dots]
[fixture: quotes/swimlane-names-with-dots]

A name that ends with `direction`, such as `"xdirection"` or `"my xdirection"`,
stays in quotes where the name of a direction follows it, after whitespace, line
breaks, `;`, and directives: the lexer reads `direction`, white space (a line
break too), and `TB`, `BT`, `RL`, `LR`, or `TD` as one line, which
`subgraph xdirection` and a next line `TB --> C` would form. Elsewhere it loses
them, as `subgraph "xdirection"` before a line `A` does. A word such as `end`
that stands after a `-` or a `_` does not keep a name in quotes: the versions of
mermaid.js that count draw `x-end` and `x_end` the same with and without quotes.
They also draw `x1click` and `x_self` the same, so `subgraph "x_self"` is
printed `subgraph x_self` (see
[Versions of mermaid.js that count](./compatibility.md#versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A name that stays touched by a word on the printed line
(`subgraph "S"accDescr {} accDescr {}`) keeps its quotes, since a text without
quotes would take the word into itself. The name of a subgraph that has a title
is its id, and the printer keeps its runs of spaces (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)):
`subgraph "A  B"[Title]` is printed `subgraph A  B[Title]`, and the id stays the
same. A name that touches such a block also keeps its quotes where its line is
printed as written, since the block stays on it, as in `subgraph "S"accDescr {`
followed by `};;B` and `end;%%z`. A name whose first part is in quotes, with a
space or a tab after it, is printed without them where that part and the words
after it are words of the names above, or a `%%` starts what follows, which is
then part of the name and no comment: `subgraph "A" B` is printed
`subgraph A B`, and `subgraph "C" %% note` `subgraph C %% note`, since
mermaid.js reads the same name without the quotes, as
[rule 3](./printed-form.md#3-a-spelling) gives. Any other name that is partly in
quotes, such as `"A"B`, is printed as written. A `;` or a directive after a name
takes nothing into it, so a name that is printed without quotes loses them
there: `subgraph "D"%%{init: {}}%%` is printed `subgraph D%%{init: {}}%%`. A
name that keeps its quotes keeps them there too: `subgraph "f.g"%%{init: {}}%%`
stays as written.

[fixture: quotes/subgraph-ids-with-runs-without-quotes] [fixture:
quotes/subgraph-names-with-letters-outside-ascii] [fixture:
quotes/subgraph-names-with-a-keyword-unit-kept] [fixture:
quotes/subgraph-names-with-a-keyword-in-a-name] [fixture:
subgraph-header/name-before-kept-block-line-quotes-kept] [fixture:
subgraph-header/name-before-kept-end-line-quotes-kept] [fixture:
subgraph-header/name-inside-kept-subgraph-quotes-kept] [fixture:
subgraph-header/name-before-joined-end-line-quotes-kept] [fixture:
subgraph-header/name-before-joined-end-line-quotes-dropped] [fixture:
subgraph-header/name-inside-header-only-subgraph-quotes-dropped] [fixture:
subgraph-header/name-beside-header-only-subgraph-quotes-dropped] [fixture:
quotes/subgraph-names-without-quotes] [fixture:
quotes/subgraph-names-with-hyphens] [fixture:
quotes/swimlane-lane-names-without-quotes] [fixture:
quotes/subgraph-names-that-need-quotes] [fixture:
quotes/subgraph-names-that-look-like-keywords] [fixture:
quotes/subgraph-names-that-are-keywords-elsewhere] [fixture:
quotes/swimlane-names-that-are-keywords-elsewhere] [fixture:
quotes/subgraph-names-next-to-a-direction-line] [fixture:
quotes/direction-name-before-semicolon-kept] [fixture:
quotes/direction-name-before-other-line] [fixture:
quotes/subgraph-names-before-a-comment-mark] [fixture:
quotes/partly-quoted-names-kept] [fixture: quotes/subgraph-names-with-dots]
[fixture: quotes/swimlane-names-with-dots] [fixture:
subgraph-header/whitespace-before-block-kept]

The label of a shape, the label of a link, and the title of a subgraph in
brackets are printed without quotes in the same way, as the examples write them:
109 labels of shapes without quotes against 8 in quotes, 32 labels of links
against 1, and 6 titles against none (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)).
`A["Start here"]` is printed `A[Start here]`, `A -->|"Is it ready?"| B` is
printed `A -->|Is it ready?| B`, and `subgraph S ["Title"]` is printed
`subgraph S[Title]`. A text is printed without quotes where it starts with a
letter, a digit, or `_`, has no space at its end, and holds ASCII letters,
digits, spaces, and `_`, `-`, `.`, `,`, `:`, `!`, and `?`. mermaid.js reads
`A["x"]` as a string and `A[x]` as a text, and its Db holds the `labelType`
`string` for the first and `text` for the second, but it draws the same figure
(see
[Labels that are drawn the same](./compatibility.md#labels-that-are-drawn-the-same)).
A `.` stays in quotes in a label between two dotted arrows (`-. "a.b" .->`),
which a `.` ends, and a `--` in a label between two solid arrows
(`-- "a--b" -->`), which it ends too. A text that holds what is another token
outside a label loses its quotes like any other: the versions that count draw a
`-` at the end (`("go-")`), an arrow (`"a---b"`, `"a.-b"`), `:::`, `_self`,
`click` or `call` before a space, and `accTitle` the same with and without
quotes (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Any other text stays in quotes (`"x (y)"`, `"a/b"`, `"a & b"`, `"x "`, `" x"`),
and so does a markdown string, and a label on a line that the printer writes as
it is, such as a line that the line rule of mermaid.js reads whole (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). A label written
without quotes stays without them. A `%%` in the label of a link starts no
comment, and the conditions above are on the text without it:
`A -- "x%%y" --> B` is printed `A -- x%%y --> B`, while `"%%"` keeps its quotes.

[fixture: quotes/labels-starting-with-underscore] [fixture:
quotes/shape-labels-without-quotes] [fixture: quotes/link-labels-without-quotes]
[fixture: quotes/subgraph-titles-without-quotes] [fixture:
quotes/labels-that-need-quotes] [fixture: quotes/labels-next-to-trivia]
[fixture: quotes/labels-that-look-like-other-tokens] [fixture:
quotes/labels-with-two-dashes-between-arrows] [fixture:
quotes/swimlane-labels-with-two-dashes-between-arrows] [fixture:
quotes/swimlane-labels-without-quotes] [fixture:
quotes/link-labels-with-percent]

In a statement printed as written, a link label that stays between the arrows
keeps its quotes if it touches the opening or the closing arrow. This holds even
when a `;` on another line keeps the statement as written. In a flowchart or a
swimlane diagram, removing the quotes from `-- "box"-->` would change the label
to `bo` and the closing arrow to `x-->`. With spaces on both sides of the label
in the same flowchart, `-- "box" -->` is printed `-- box -->`.

[fixture: quotes/link-label-touching-closing-arrow] [fixture:
quotes/link-label-touching-opening-arrow] [fixture:
quotes/link-label-before-directive-at-closing-arrow] [fixture:
quotes/link-label-touching-both-arrows] [fixture:
quotes/link-label-spaced-from-both-arrows] [fixture:
quotes/swimlane-label-before-two-spaces] [fixture:
quotes/swimlane-label-before-line-break]

Input
([quotes/subgraph-names-without-quotes-input.mmd](../tests/fixtures/flowchart/quotes/subgraph-names-without-quotes-input.mmd)):

```mmd
flowchart TD
subgraph "One"
A --> B
end
subgraph "Group A"
C --> D
end
subgraph "g_2" [Title]
E --> F
end
subgraph "G3"[Title]
G --> H
end
subgraph 'Single'
I --> J
end
subgraph Already
K --> L
end
```

Output
([quotes/subgraph-names-without-quotes-output.mmd](../tests/fixtures/flowchart/quotes/subgraph-names-without-quotes-output.mmd)):

```mmd
flowchart TD
  subgraph One
    A --> B
  end
  subgraph Group A
    C --> D
  end
  subgraph g_2[Title]
    E --> F
  end
  subgraph G3[Title]
    G --> H
  end
  subgraph 'Single'
    I --> J
  end
  subgraph Already
    K --> L
  end
```

Input
([quotes/shape-labels-without-quotes-input.mmd](../tests/fixtures/flowchart/quotes/shape-labels-without-quotes-input.mmd)):

```mmd
flowchart LR
A["text"]
B("Is it ready?")
C(["Step 1: load"])
D[["go-on, then stop!"]]
E[("Database v2")]
F(("x.y"))
G{{"Hexagon"}}
H{"Decision"}
I[/"Input"/]
J[\"Output"\]
K[/"Trapezoid"\]
L[\"Alt trapezoid"/]
M>"Asymmetric"]
N((("Double circle")))
O["a - b"]
P[text]
```

Output
([quotes/shape-labels-without-quotes-output.mmd](../tests/fixtures/flowchart/quotes/shape-labels-without-quotes-output.mmd)):

```mmd
flowchart LR
  A[text]
  B(Is it ready?)
  C([Step 1: load])
  D[[go-on, then stop!]]
  E[(Database v2)]
  F((x.y))
  G{{Hexagon}}
  H{Decision}
  I[/Input/]
  J[\Output\]
  K[/Trapezoid\]
  L[\Alt trapezoid/]
  M>Asymmetric]
  N(((Double circle)))
  O[a - b]
  P[text]
```

Input
([quotes/link-labels-without-quotes-input.mmd](../tests/fixtures/flowchart/quotes/link-labels-without-quotes-input.mmd)):

```mmd
flowchart LR
A -->|"Is it ready?"| B
B -- "Step 1: load" --> C
C == "go-on, then stop!" ==> D
D -- "x" --- E
E -.-> F
F -. "ready?" .-> G
G -. "a.b" .-> H
H -->|"a.b"| I
I -->|plain| J
```

Output
([quotes/link-labels-without-quotes-output.mmd](../tests/fixtures/flowchart/quotes/link-labels-without-quotes-output.mmd)):

```mmd
flowchart LR
  A -->|Is it ready?| B
  B -- Step 1: load --> C
  C == go-on, then stop! ==> D
  D -- x --- E
  E -.-> F
  F -. ready? .-> G
  G -. "a.b" .-> H
  H -->|a.b| I
  I -->|plain| J
```

### Style trailing whitespace

Whitespace taken by an unclosed directive at the end of the input is not a style
suffix; it does not prevent ordinary style spacing.

[test: style trailing NBSP taken by an unclosed directive]

Spaces and tabs at the end of a `style`, `classDef`, or `linkStyle` statement
are dropped, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
at the end of a line, where Prettier prints no spaces or tabs, except where the
figure depends on them, in the statements that the paragraphs below and the
document of the diagram type name: a space or a tab after a backslash that ends
the last style stays as one character, and a style of whitespace only stays as
written. At the end of a style, a backslash escapes only the first character
after it, leaving any further spaces and tabs as unescaped line-end whitespace.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes those
remaining spaces and tabs, as Prettier does at line ends.

[fixture: style-trailing-whitespace/removed] [fixture:
style-trailing-whitespace/removed-tab] [fixture:
style-trailing-whitespace/removed-after-directive]

mermaid.js keeps them at the end of the last style, so this is one of the rules
that change what mermaid.js stores (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same));
the tests compare styles without the spaces, tabs, and form feeds at their end,
which CSS reads as whitespace. Whitespace of another kind at the end, such as a
no-break space, stays, and the line is printed as written (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).

[test: keeps whitespace other than a space and a tab at the end of a style]

In flowchart and swimlane, a run of spaces, tabs, and form feeds after the last
word of a style and before a `%%` that starts no directive on the same line is
printed as one space, unless the line stays as written for another reason (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between two words of a style, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`; the `%%` and the text after it are
words of the style that holds them.

[test: prints a form feed before a comment as one space]

A no-break space before the `%%` is no part of such a run, and it stays as
written. CSS counts it as a character of the value, not as whitespace, and
Prettier prints the no-break space of CSS `a { fill: red\u00a0%% c; }` as
written, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
written form.

[test: keeps a no-break space before a comment at the end of a flowchart style]

One space stays after a `stroke:` that ends a `linkStyle` as well (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`linkStyle default stroke: ` followed by `linkStyle 0 stroke:#f00` keeps the
space, a longer run of spaces and tabs there becomes it, and so it is with
`linkStyle default x\:stroke: ` and `linkStyle default x: stroke: ` in its
place.

[fixture: style-trailing-whitespace/link-style-blank-stroke-value-at-end-kept]
[fixture:
style-trailing-whitespace/link-style-blank-stroke-value-run-at-end-one-space]
[fixture:
style-trailing-whitespace/link-style-blank-stroke-value-run-before-semicolon-one-space]
[fixture:
style-trailing-whitespace/link-style-blank-stroke-value-run-before-directive-one-space]
[fixture:
style-trailing-whitespace/link-style-blank-stroke-value-escaped-colon-at-end-kept]
[fixture:
style-trailing-whitespace/link-style-blank-stroke-value-after-colon-at-end-kept]

A `linkStyle` that ends with a backslash keeps the whitespace after it too, as
one character: `linkStyle default stroke-width:4px\ ` followed by
`linkStyle 0 stroke:#0f0` keeps the space. Every version of mermaid.js that
counts draws a different line when the space is removed (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: style-trailing-whitespace/link-style-backslash-at-end-kept]

The whitespace is kept when mermaid.js reads it as a style of its own, after a
`,` at the end of the list, because the statement would be rejected without it:
in `style A fill:#f00, ` and in `classDef c fill:x\, `.

[fixture: style-trailing-whitespace/whitespace-only-value-kept] [fixture:
style-trailing-whitespace/whitespace-only-value-in-link-style-kept] [fixture:
style-trailing-whitespace/whitespace-only-value-before-directive-kept] [fixture:
style-trailing-whitespace/escaped-comma-kept]

The same holds for a style that is all whitespace after a `;` that mermaid.js
ignores, as in `style A fill:#f00,; `. In `style A fill:red,%%{init: {}}%% `,
the final space stays.

[fixture: style-trailing-whitespace/whitespace-only-value-after-directive-kept]
[fixture:
style-trailing-whitespace/whitespace-only-value-after-ignored-semicolon-kept]

The whitespace is at the ends of lines, so the examples are written as strings,
in which `\n` is a line break:
`"flowchart LR\n  A --> B\n  style A fill:#f00   \n"` is printed as
`"flowchart LR\n  A --> B\n  style A fill: #f00\n"`, while
`"flowchart LR\n  A\n  style A fill:#f00, \n"` is printed as it is (the fixtures
`removed` and `whitespace-only-value-kept` are in the
[folder](../tests/fixtures/flowchart/style-trailing-whitespace)).

### Frontmatter YAML

The YAML between the `---` lines is formatted with Prettier's YAML formatter, as
Prettier does for YAML anywhere: the parser does not read it, and formatting it
as YAML is the formatter's job.

[fixture: frontmatter-yaml/compat-unknown-config-formatted]

The `---` lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.

[fixture: frontmatter-yaml/closing-delimiter-whitespace] [fixture:
frontmatter-yaml/padded-indented-delimiters] [fixture:
frontmatter-yaml/padded-delimiters-around-kept-yaml] [fixture:
frontmatter-yaml/padded-delimiters-and-blank-lines] [fixture:
frontmatter-yaml/padded-delimiters-before-kept-text]

The indent of the `---` lines is not printed (see
[Frontmatter](./compatibility.md#frontmatter)). The YAML is kept as written when
Prettier cannot read it. It is also kept as written when a line of the formatted
YAML is a `---` line, which would end the frontmatter early: Prettier prints
`--- !!map` after a `%YAML` directive as `---` and `!!map` on two lines. It is
also kept as written when it contains a `<` followed by a letter, a digit, or
`_`: mermaid.js rewrites `="..."` inside HTML tags over the whole text,
frontmatter included, before it reads the YAML, and changing the quotes of such
a value can change what mermaid.js reads. For example, every version that counts
rejects `title: '<a b="c">'` after rewriting the attribute quotes to `'`, with
`YAMLException: bad indentation of a mapping entry` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: frontmatter-yaml/html-tag-kept] [fixture:
frontmatter-yaml/compat-tag-start-digit-kept] [fixture:
frontmatter-yaml/compat-tag-start-underscore-kept] [fixture:
frontmatter-yaml/compat-less-than-without-tag-formatted]

The text after the frontmatter is kept as written when a tag starts in the
frontmatter and ends after it, and a `=` stands anywhere from its `<` on, since
mermaid.js rewrites the quotes of a value written `="..."` in that tag up to its
first `>`, which can lie in the text, while the specification reads the text
without that tag (see
[HTML tags that start in the frontmatter](./compatibility.md#html-tags-that-start-in-the-frontmatter)).
The body `flowchart LR` followed by `A-->B` with `title: <a b=` in the
frontmatter is kept as written; with `title: <a`, it is formatted.

[fixture: frontmatter-yaml/tag-open-into-body-kept] [fixture:
frontmatter-yaml/tag-open-ends-in-comment-kept] [fixture:
frontmatter-yaml/tag-open-ends-in-directive-kept] [fixture:
frontmatter-yaml/tag-second-open-kept] [fixture:
frontmatter-yaml/tag-open-no-gt-after-formatted] [fixture:
frontmatter-yaml/tag-closed-by-later-line-formatted] [fixture:
frontmatter-yaml/tag-open-no-equals-formatted] [fixture:
frontmatter-yaml/tag-open-later-equals-kept]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   'Hello'
config: {flowchart: {curve: basis}}
---
flowchart LR
A-->B
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: "Hello"
config: { flowchart: { curve: basis } }
---
flowchart LR
  A --> B
```

Input
([frontmatter-yaml/malformed-kept-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/malformed-kept-input.mmd)):

```mmd
---
title: [unclosed
---
flowchart LR
A-->B
```

Output
([frontmatter-yaml/malformed-kept-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/malformed-kept-output.mmd)):

```mmd
---
title: [unclosed
---
flowchart LR
  A --> B
```

Input
([frontmatter-yaml/html-tag-kept-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/html-tag-kept-input.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
flowchart LR
A-->B
```

Output
([frontmatter-yaml/html-tag-kept-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/html-tag-kept-output.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
flowchart LR
  A --> B
```

Input
([frontmatter-yaml/delimiter-line-kept-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/delimiter-line-kept-input.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
flowchart LR
A
```

Output
([frontmatter-yaml/delimiter-line-kept-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/delimiter-line-kept-output.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
flowchart LR
  A
```

Input
([frontmatter-yaml/indented-delimiters-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/indented-delimiters-input.mmd)):

```mmd
  ---
  title: |
      ---
  ---
flowchart LR
A
```

Output
([frontmatter-yaml/indented-delimiters-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/indented-delimiters-output.mmd)):

```mmd
---
title: |
  ---
---
flowchart LR
  A
```

## Kept as written

Some text is always kept as written, because changing it would change the
diagram or the input would be rejected:

- whether there is whitespace around `&`: `A&B` is one vertex, `A & B` two, and
  `A &B` is rejected (a run of whitespace becomes one space, as between tokens);

  [fixture: arrow-spacing/ampersand-spacing-kept]

- the length of an arrow (`-->` and `--->`);

  [fixture: arrow-spacing/arrow-length-kept]

- the content of directives and, apart from what [Data blocks](#data-blocks)
  changes, of `@{ ... }` blocks, which the parser does not read;

  [fixture: data-blocks/entry-spacing-unread-kept] [fixture:
  directives/content-kept]

- the lines of strings written over several lines, and of Markdown strings,
  whose whitespace at the start of a line is part of the value.

  [fixture: multi-line-values/markdown-string-kept] [fixture:
  multi-line-values/string-kept]
