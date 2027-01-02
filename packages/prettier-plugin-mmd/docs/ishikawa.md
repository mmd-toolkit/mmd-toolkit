# Ishikawa formatting rules

Japanese version: [ishikawa.ja.md](./ishikawa.ja.md)

How prettier-plugin-mmd formats the
[Ishikawa syntax](../../spec/docs/diagrams/ishikawa.md) and
[tree](../../spec/docs/ast/ishikawa.md). Each rule states its reason where
Db-equal forms exist.

Escaped examples are complete JSON strings: `\n`, `\r`, `\t`, `\u2028` and
`\u2029` denote characters. Examples are checked against the pinned mermaid.js,
which reads each input and its output as the same Db except where it rejects the
input (a known divergence); regular tests use trees and recorded results without
running Mermaid.

## Rules

### Header

The header stands at column one and is printed `ishikawa`, in lower case and
without `-beta`, whatever case and name it was written in: `IsHiKaWa-BeTa` and
`ISHIKAWA` become `ishikawa`. [Rule 3](./printed-form.md#3-a-spelling) gives the
lowercase spelling, since the documentation of mermaid.js has one lowercase
`ishikawa-beta` example and none in another case. It also gives the header name
without `-beta`. In the recorded pairs, every version of mermaid.js that counts
and has the diagram reads the names `IsHiKaWa-BeTa`, `ISHIKAWA`, `IsHiKaWa`, and
`ishikawa-beta` and draws them the same as `ishikawa` (see
[The names of a header](./compatibility.md#the-names-of-a-header) and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A header at column one is easier to find than an indented one.

[fixture: ishikawa/header/header-column] [fixture:
ishikawa/header/header-stable] [fixture:
ishikawa/header/header-case-alternative] [fixture:
ishikawa/header/header-lowercase] [fixture: ishikawa/header/header-valid]
[fixture: ishikawa/header/header-beta]

Exterior padding disappears; a failed beta boundary leaves its suffix with the
root, and attached trivia follows the rules below. Prettier omits spaces and
tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
omission of exterior spaces and tabs at the end of the header line. When the
`-beta` boundary fails, mermaid.js reads the stable header followed by literal
root text, so dropping the suffix would change the root's value.

[corpus fixture: ishikawa/header-beta-letter-suffix]

[fixture: ishikawa/header/header-beta-fallback]

A root that starts with the word `-beta` right after the header, with at most
directives between them, which mermaid.js removes before it reads the header
(`ishikawa-beta-beta` has the header `ishikawa-beta` and the root `-beta`), goes
to a line of its own, since joining that `-beta` root directly to the short
header changes the drawing. Where the root stays on the line of the header,
because the indentation of the nodes is kept as written, or a directive that is
not closed joins the next line to it, the header stays as written too:
shortening it while its `-beta` root remains attached changes the drawing in
every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A root such as `-betax` or `-x` is no such word, and the header is shortened.

[fixture: ishikawa/header/header-beta-then-beta-root] [fixture:
ishikawa/header/header-beta-then-beta-root-kept] [fixture:
ishikawa/header/header-beta-directive-then-beta-root-kept] [fixture:
ishikawa/header/beta-directive-before-word-kept] [fixture:
ishikawa/header/beta-directive-in-root-kept] [fixture:
ishikawa/header/header-beta-then-beta-root-joined-line-kept] [fixture:
ishikawa/header/header-beta-then-beta-root-joined-semicolon-line-kept]

Input (escaped):

```json
"ishikawa-betaX\n A"
```

Output
([header/header-beta-fallback-output.mmd](../tests/fixtures/ishikawa/header/header-beta-fallback-output.mmd)):

```mmd
ishikawa
  -betaX
    A
```

### Indentation

Indentation is AST depth times one configured step: the header has depth zero,
the root depth one, and each child one greater than its parent. This holds where
11.13.0 reads the same tree from the written whitespace: that version takes the
level of a node from how far right of the root it stands, one column at least,
with the whitespace between the header and its text as the column of a root on
the line of the header. Such an indentation is written again by depth without
moving a node. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
these depths: the header opens a block with no closing line, as the key of a
YAML mapping does, and so does each node that has children, so each line stands
one level deeper than the line that opens its block, as Prettier prints the
lines of a nested mapping in YAML.

[fixture: ishikawa/indentation/indent-flatten-unsafe] [fixture:
ishikawa/indentation/indent-sibling-causes] [fixture:
ishikawa/indentation/indent-unindented-causes] [fixture:
ishikawa/indentation/indent-zero-unclamped-unsafe]

Where it reads another tree, the nodes keep the whitespace written before them,
and a root on the line of the header stays there: printed by depth, 11.13.0
would draw the diagram differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A U+2028 or U+2029 that ends a comment before a node, the root too, counts as
one of the characters written before it.

[test: ishikawa: ls-comment-kept-indentation-node-after-separator] [test:
ishikawa: ps-comment-kept-indentation-node-after-separator] [test: ishikawa:
ls-comment-kept-indentation-root-after-separator] [test: ishikawa:
ps-comment-kept-indentation-root-after-separator] [test: ishikawa:
ls-comment-line-kept-indentation-node-after-separator] [test: ishikawa:
ls-comment-kept-indentation-node-after-separator-directive] [test: ishikawa:
header-spaced-directive-comment-ls] [fixture:
ishikawa/indentation/indent-clamped] [fixture:
ishikawa/indentation/indent-depth] [fixture:
ishikawa/indentation/indent-relative-zero] [fixture:
ishikawa/indentation/indent-tabs-irregular-kept] [fixture:
ishikawa/root-indentation/root-deeper] [fixture:
ishikawa/root-indentation/root-zero-alternative] [fixture:
ishikawa/root-on-header-line/header-root-kept]

Spaces use `Math.max(1, tabWidth)` characters per step, including `tabWidth: 0`;
`useTabs` uses one tab per step; the one whitespace character after a directive
that starts a line is a space also then, as beside a comment. Using a zero-width
indentation step changes the drawing in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: ishikawa/indentation/indent-four] [fixture:
ishikawa/indentation/indent-tabs] [fixture: ishikawa/indentation/indent-zero]
[fixture: ishikawa/indentation/indent-zero-tabs] [fixture:
ishikawa/indentation/tabs-leading-directives] [fixture:
ishikawa/indentation/zero-kept-leading-directive] [fixture:
ishikawa/indentation/zero-leading-directive] [fixture:
ishikawa/indentation/zero-tabs-leading-directives]

Input (escaped):

```json
"ishikawa\nR\n A\n  B"
```

Output
([indentation/indent-flatten-unsafe-output.mmd](../tests/fixtures/ishikawa/indentation/indent-flatten-unsafe-output.mmd)):

```mmd
ishikawa
  R
    A
      B
```

Input (escaped):

```json
"ishikawa\nR\n    A\n B\n  C\n      D\n E"
```

Output
([indentation/indent-clamped-output.mmd](../tests/fixtures/ishikawa/indentation/indent-clamped-output.mmd)):

```mmd
ishikawa
R
    A
 B
  C
      D
 E
```

### Root on header line

An ordinary header-line root moves whole to its own depth-one line, including
glued punctuation, fallback suffixes, percent text and semicolons, where the
nodes are printed by depth (see [Indentation](#indentation)); where they keep
their indentation, the root stays on the line of the header.

[fixture: ishikawa/root-on-header-line/header-root-irregular-kept] [fixture:
ishikawa/root-on-header-line/header-root-directive-irregular-kept]

[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form, as a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print a statement written on the
line of the header on a line of its own. A root that contains semicolons moves
whole as well: the Ishikawa header adds no `style` or `classDef` trigger to the
shared line rule. Header comments and directive attachment follow their narrower
rules; apparent statements inside the root are never split. Semicolons inside a
root do not separate Ishikawa nodes in mermaid.js, so apparent statements there
stay together: splitting them changes the drawing.

[fixture: ishikawa/root-on-header-line/header-root] [fixture:
ishikawa/root-on-header-line/header-root-kept] [fixture:
ishikawa/root-on-header-line/header-root-percent] [fixture:
ishikawa/root-on-header-line/header-root-tab] [fixture:
ishikawa/root-on-header-line/header-root-touch]

Input (escaped):

```json
"ishikawa R\n    A\n      B"
```

Output
([root-on-header-line/header-root-output.mmd](../tests/fixtures/ishikawa/root-on-header-line/header-root-output.mmd)):

```mmd
ishikawa
  R
    A
      B
```

### Root indentation

An ordinary root stands one configured positive step below the header where the
nodes are printed by depth, as when it is shallower than all causes or has none.
Where the nodes keep their indentation, the root keeps the whitespace written
before it too (see [Indentation](#indentation)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the step: the
header opens a block with no closing line, and the root, a line inside it,
stands one level deeper, as Prettier prints the lines inside a block.

[fixture: ishikawa/root-indentation/root-alone] [fixture:
ishikawa/root-indentation/root-deeper] [fixture:
ishikawa/root-indentation/root-column-one] [fixture:
ishikawa/root-indentation/root-zero-alternative]

Where the nodes are printed by depth, descendants use their AST depth
independently. A directive that touches the header stays attached to it (see
[Standalone directives](#standalone-directives)). Comments and directives in a
rootless body use the same body level.

[fixture: ishikawa/standalone-directives/header-touching-directive]

[fixture: ishikawa/root-indentation/rootless-comment] [fixture:
ishikawa/root-indentation/rootless-directives]

Input (escaped):

```json
"ishikawa\n     R"
```

Output
([root-indentation/root-alone-output.mmd](../tests/fixtures/ishikawa/root-indentation/root-alone-output.mmd)):

```mmd
ishikawa
  R
```

### Blank lines

Ordinary blank runs collapse to one; plain body-edge blanks disappear, including
after leading common comments or directive-only lines, because blank lines
change no node and no parent in Ishikawa. Prettier prints no blank line at the
start of a text and at most one between items.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
for leading blank lines and ordinary interior blank runs. A blank after a
diagram comment is that comment's separating gap, not a plain body-edge blank,
so it stays. A blank separating a diagram comment from the next item, including
a directive, lies inside the body.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) retains one such
interior blank, as Prettier does between items.

[fixture: ishikawa/blank-lines/blank-runs] [fixture:
ishikawa/blank-lines/blank-around-trivia]

A separating blank after a diagram comment remains one, including after an
attached header comment, touching or spaced, also when a directive before the
comment contains a line feed that mermaid.js removes (see
[Comments](#comments)); the empty lines after a final comment, a line of `%%`
alone included, are dropped (see [Final newline](#final-newline)).

[fixture: ishikawa/blank-lines/blank-comment-accepted] [fixture:
ishikawa/blank-lines/blank-header-comment-accepted] [fixture:
ishikawa/blank-lines/blank-spaced-header-comment-accepted] [fixture:
ishikawa/blank-lines/header-comment-after-multiline-directive] [corpus fixture:
ishikawa/gram-last-comment-blank-line] [fixture:
ishikawa/blank-lines/header-comment-many-blanks] [fixture:
ishikawa/blank-lines/interior-comment-many-blanks] [fixture:
ishikawa/blank-lines/terminal-comment-complete-gap]

Whitespace-only lines are blanks, while embedded joins and directive contents
remain whole. Specified blank/comment divergences are formatted without
repairing Mermaid's pairing.

[fixture: ishikawa/blank-lines/blank-comment-div] [fixture:
ishikawa/blank-lines/blank-header-div] [corpus fixture:
ishikawa/div-beta-header-trailing-space-node] [corpus fixture:
ishikawa/div-between-comment-blank-node] [corpus fixture:
ishikawa/div-between-comment-common-gap-blank-node] [corpus fixture:
ishikawa/div-between-comment-directive-blank-node] [corpus fixture:
ishikawa/div-header-blank-indented-node] [corpus fixture:
ishikawa/div-header-blank-node] [corpus fixture:
ishikawa/div-header-common-comment-blank-node] [corpus fixture:
ishikawa/div-header-directive-blank-node] [corpus fixture:
ishikawa/div-header-several-blank-node] [corpus fixture:
ishikawa/div-header-space-directive-node] [corpus fixture:
ishikawa/div-header-spaces-line-node] [corpus fixture:
ishikawa/div-header-trailing-space-node] [corpus fixture:
ishikawa/div-header-trailing-tab-node] [corpus fixture:
ishikawa/div-header-two-comments-blank-node] [corpus fixture:
ishikawa/div-header-two-comments-common-gap] [corpus fixture:
ishikawa/div-header-whitespace-indented-node] [corpus fixture:
ishikawa/div-between-comment-blank-cr] [corpus fixture:
ishikawa/div-between-comment-blank-crlf] [corpus fixture:
ishikawa/div-header-trailing-nbsp-node] [corpus fixture:
ishikawa/div-header-two-comments-blank-cr] [corpus fixture:
ishikawa/div-header-two-comments-blank-crlf]

Input (escaped):

```json
"ishikawa\nR\n\n %% c\n\n %%{init: {}}%%\n\n A"
```

Output
([blank-lines/blank-around-trivia-output.mmd](../tests/fixtures/ishikawa/blank-lines/blank-around-trivia-output.mmd)):

```mmd
ishikawa
  R

    %% c

    %%{init: {}}%%

    A
```

### Comments

Standalone comments align with the next node, or the last node at EOF, to show
their association; comments before the header stand at column one.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts comments inside
a block at the level of the surrounding lines, as Prettier indents the comment
and child lines of `root:\n # c\n child: 1\n # tail\n` by two spaces. Before the
header, the comment starts at the left edge like the header, so it does not
appear indented under nothing (see
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)).

[fixture: ishikawa/comments/comments-align] [fixture:
ishikawa/comments/comment-on-separate-line]

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: ishikawa/comments/comment-header-gap] [fixture:
ishikawa/comments/comment-header-touch]

Marks and contents remain whole; spaces and tabs at the end of a comment line
are dropped under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark),
except after a `%%` with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them.

[fixture: ishikawa/comments/comment-spaces] [fixture:
ishikawa/comments/comments-bare-braces] [fixture:
ishikawa/comments/header-comment-spaces] [fixture:
ishikawa/comments/kept-comment-spaces]

After node text begins, `%%` is literal text, including inside apparent quotes;
`#` and a single `%` are also ordinary node text.

[fixture: ishikawa/comments/comment-mark-detach-unsafe] [fixture:
ishikawa/comments/comment-inline-value] [corpus fixture:
ishikawa/div-c4-inline-percent-eof] [corpus fixture:
ishikawa/div-c4-inline-percent-ls-eof] [corpus fixture:
ishikawa/div-c4-inline-percent-ps-eof]

Unicode endings and common-region joins follow
[Line separators](#line-separators).

Input (escaped):

```json
"ishikawa\nR %% literal"
```

Output
([comments/comment-mark-detach-unsafe-output.mmd](../tests/fixtures/ishikawa/comments/comment-mark-detach-unsafe-output.mmd)):

```mmd
ishikawa
  R %% literal
```

### Standalone directives

Standalone directives keep their text and order and align like comments, showing
their association without interpreting embedded data.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts directive lines
at the level of the surrounding lines, as Prettier indents the comment and child
lines of `root:\n # c\n child: 1\n # tail\n` by two spaces. Before the header,
the directive starts at the left edge like the header, so it does not appear
indented under nothing (see
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)).
Swapping two `init` directives that set the same option changes the drawing.

[fixture: ishikawa/standalone-directives/directives-align]

A directive that touches the header after it has one space after it, as
[Directives](./flowchart.md#directives) gives at the start of a line.

[fixture: ishikawa/standalone-directives/directive-before-header-glued]

On the header line, a directive touching the header remains there while a
separated root moves below; the root can move because root indentation does not
choose a parent, so placing it below a header directive keeps the reading. In a
diagram with a node, on the header line or below it, a directive that touches
the header stays touching it: before the line of a node, mermaid.js rejects the
header followed by a space and the directive in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
while [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) would put one
space before a trailing directive, as Prettier prints `x = 1;/*c*/` as
`x = 1; /*c*/`. In a diagram without a node it takes that space.

[fixture: ishikawa/standalone-directives/header-only-directive-spaced]

[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a gap of a kind that Prettier does not have the form that the other diagram
types print for it: the root moves below the header as a header-line statement
does in flowchart and ER diagrams (see
[Root on header line](#root-on-header-line)).

[fixture: ishikawa/standalone-directives/header-touching-directive] [fixture:
ishikawa/standalone-directives/header-two-touching-directives]

A directive separated from the header by whitespace moves with a following
same-line root, also when the directive spans physical lines: leaving it behind
would leave header trailing whitespace after directive removal, which Mermaid
rejects. This is the same reason kanban moves a header-line directive with its
node.

[fixture: ishikawa/standalone-directives/header-spaced-directive] [fixture:
ishikawa/standalone-directives/header-spaced-multiline-directive] [fixture:
ishikawa/standalone-directives/header-spaced-two-directives] [fixture:
ishikawa/standalone-directives/header-spaced-directive-comment] [fixture:
ishikawa/standalone-directives/header-beta-spaced-directive] [fixture:
ishikawa/standalone-directives/header-spaced-directive-kept] [fixture:
ishikawa/standalone-directives/header-spaced-directive-literal-percent] [test:
ishikawa: header-spaced-directive-comment-ls]

The moved directive's following gaps count toward the root's indentation under
[Inline directives](#inline-directives), so one following space leaves one space
before the directive at the default root depth.

[fixture: ishikawa/standalone-directives/header-spaced-directive-tabs] [fixture:
ishikawa/standalone-directives/header-spaced-directive-zero]

With multiple directives, the touching header prefix stays and the suffix after
the first separating gap moves with the root, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a gap of a kind that Prettier does not have the form that the other diagram
types print for it: the root moves below the header as a header-line statement
does in flowchart and ER diagrams (see
[Root on header line](#root-on-header-line)).

[fixture:
ishikawa/standalone-directives/header-touching-prefix-spaced-directive]

A directive touching root text moves with the root to the line below the header,
as the root moves below it without a directive
([rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)).
Where the nodes keep their indentation ([Indentation](#indentation)), the root
stays on the line of the header, and the number of whitespace characters before
it and after each directive on that line stays as written, since mermaid.js
counts all of them in the indentation of the root.

[fixture: ishikawa/standalone-directives/directive-header-touch-root] [fixture:
ishikawa/standalone-directives/header-directive-touching-root] [fixture:
ishikawa/standalone-directives/header-two-directives-touching-root] [fixture:
ishikawa/standalone-directives/header-touching-directive-then-directive-touching-root]
[fixture: ishikawa/standalone-directives/header-root-touching-directive-kept]
[fixture:
ishikawa/standalone-directives/header-directive-touching-root-irregular-kept]
[fixture:
ishikawa/standalone-directives/header-two-separated-directives-touching-root-irregular-kept]
[fixture:
ishikawa/standalone-directives/header-two-touching-directives-touching-root-irregular-kept]
[fixture:
ishikawa/standalone-directives/header-three-directives-touching-root-irregular-kept]
[fixture:
ishikawa/standalone-directives/header-two-directives-before-root-irregular-kept]
[fixture:
ishikawa/standalone-directives/header-two-separated-directives-touching-root-irregular-use-tabs-kept]

Without a same-line root, directives and comments keep their header attachment,
including specified `div-` inputs.

[fixture: ishikawa/standalone-directives/directive-header-separated] [corpus
fixture: ishikawa/div-header-space-directive-node]

Closed, multiline, word-argument and EOF-reaching open directives keep their
boundaries.

[fixture: ishikawa/standalone-directives/directive-open-eof]

A comment that follows a directive on its line with no text between them
(`%%{x}%% %% c  d`) is a comment on a line of a directive, not a literal: the
run inside the comment stays as written.

On a line of directives with no text, and on a header line on which no root
stays, a gap of whitespace between two directives, or between the last directive
and a comment, is printed as one space, whatever the whitespace is (spaces,
tabs, a no-break space, U+3000, U+2028, U+2029, and the other whitespace of the
specification): `%%{x}%%  %% c  d` is printed `%%{x}%% %% c  d`, and so are
`%%{x}%%`, a U+3000, and `%% c  d`, and `%%{x}%%  %%{y}%%` is printed
`%%{x}%% %%{y}%%`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs before a comment that stands after something
on its line, as Prettier prints `x = 1;   // c` as `x = 1; // c`. Two directives
that touch have one space between them too (see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)).
A comment that touches a directive has one space before it too. The one
exception is the header line: where a gap holds a U+2028 or a U+2029 and a
comment ends the line, the whole line stays as written, the other gaps too
(`ishikawa %%{x}%%`, three spaces, `%%{y}%%`, a U+2029, and `%% c` is not
changed); where a directive ends the line, a gap that holds a U+2028 or a U+2029
is printed as one space like the others (`ishikawa %%{x}%%`, a U+2029, and
`%%{y}%%` is printed `ishikawa %%{x}%% %%{y}%%`).

mermaid.js rejects a header line and a line before the root that hold two or
more directives and no comment, written and printed alike: this is the known
divergence
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.md),
as the corpus fixture `ishikawa/div-header-space-directive-node` shows.

[test: ishikawa: comment-line-after-a-directive-kept] [test: ishikawa:
comment-line-after-a-directive-gap-collapsed] [test: ishikawa:
comment-line-after-a-directive-tab-gap-collapsed] [test: ishikawa:
comment-line-touching-a-directive-spaced] [test: a whitespace character between
a directive and the comment on a line of a directive of an ishikawa diagram]
[test: spaces and tabs between a directive and the comment on a line of a
directive of an ishikawa diagram, and a comment that touches the directive]
[test: a whitespace character between two directives on a line of an ishikawa
diagram with no text] [test: a whitespace character between two or three
directives and the comment on a line of directives of an ishikawa diagram, in
each place] [test: mixed gaps between the directives and the comment on the
header line of an ishikawa diagram] [test: a whitespace character between two
directives on the header line and on the line before the root of an ishikawa
diagram] [corpus fixture: ishikawa/div-header-space-directive-node]

Input (escaped):

```json
"%%{init: {}}%%ishikawa\nR"
```

Output
([standalone-directives/directive-before-header-glued-output.mmd](../tests/fixtures/ishikawa/standalone-directives/directive-before-header-glued-output.mmd)):

```mmd
%%{init: {}}%% ishikawa
  R
```

Input (escaped):

```json
"ishikawa %%{init: {}}%% R\n   A"
```

Output
([standalone-directives/header-spaced-directive-output.mmd](../tests/fixtures/ishikawa/standalone-directives/header-spaced-directive-output.mmd)):

```mmd
ishikawa
 %%{init: {}}%% R
    A
```

Input (escaped):

```json
"ishikawa %%{init: {\n     }}%% R\n   A\n    B"
```

Output
([standalone-directives/header-spaced-multiline-directive-output.mmd](../tests/fixtures/ishikawa/standalone-directives/header-spaced-multiline-directive-output.mmd)):

```mmd
ishikawa
 %%{init: {
     }}%% R
    A
      B
```

The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says.

[fixture: ishikawa/standalone-directives/directive-star-interior-moved]

### Inline directives

In a literal that holds a directive, each run of spaces and tabs outside the
directives is printed as one space, beside a directive too, and a directive that
touches its neighbor stays touching, except that one that ends the line has one
space before it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: mermaid.js removes the directives before it reads the literal and draws
the runs of what is left as one space. The contents of a directive stay as
written. `R  %%{init: {}}%%   X` is printed `R %%{init: {}}%% X`,
`A %%{init: {}}%% b  c` is printed `A %%{init: {}}%% b c`, and
`A  b %%{init: {}}%%  %% c` is printed `A b %%{init: {}}%% %% c`. The runs of
such a literal stay as written where it holds a directive that is not closed or
a U+2028 or U+2029 that is not left out at its end (see
[Trailing whitespace](#trailing-whitespace)), and where the frontmatter or the
directives of the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
since every version that counts draws the runs there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)):
`%%{init: {}}%% A  b  c` and `A  b %%{init: {}}%%` are not changed under that
declaration. The whitespace before a directive that a U+2028 or a U+2029 cuts is
printed as one space there too, unless `white-space` is declared (see
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)).

[test: a run before a cut directive in a root of an ishikawa diagram]

[fixture: ishikawa/inline-directives/directive-gap-trim-unsafe] [fixture:
ishikawa/inline-directives/directive-single-space-gaps] [fixture:
ishikawa/inline-directives/directive-in-value] [fixture:
ishikawa/inline-directives/literal-side-whitespace] [fixture:
ishikawa/inline-directives/directive-middle-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-leading-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-then-comment-mark-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-two-then-text-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-two-touching-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-three-touching-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-two-touching-description-runs-collapsed]
[fixture:
ishikawa/inline-directives/directive-then-tab-and-comment-mark-runs-collapsed]
[test: ishikawa: directive-last-then-u3000-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-then-touching-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-then-semicolon-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-start-and-end-runs-collapsed]
[fixture:
ishikawa/inline-directives/directive-start-and-end-then-comment-mark-runs-collapsed]
[fixture:
ishikawa/inline-directives/directive-start-then-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-two-end-runs-collapsed] [fixture:
ishikawa/inline-directives/directive-two-end-then-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-middle-tab-runs-collapsed] [test:
ishikawa: directive-last-then-nbsp-runs-collapsed] [test: ishikawa:
directive-last-then-u2028-runs-collapsed] [test: ishikawa:
directive-last-then-u2029-runs-collapsed] [test: ishikawa:
directive-then-nbsp-and-text-collapsed] [test: ishikawa:
directive-start-then-nbsp-runs-collapsed] [fixture:
ishikawa/inline-directives/joined-line-spaces] [fixture:
ishikawa/inline-directives/white-space-theme-css-directive-leading-runs-kept]
[fixture:
ishikawa/inline-directives/white-space-theme-css-directive-end-runs-kept]

Leading directive gaps instead count toward the node's chosen depth indentation,
excluding directive characters and removed common comment regions. One character
of that indentation stands after each closed directive, also where the directive
touched what follows it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
beside a block comment. Where the indentation does not hold these characters,
they are shortened from the last gap backwards. The remainder stands before the
first directive, in configured characters. This keeps multiline contents and
continuation columns. A line that is printed as written
([Indentation](#indentation)) keeps its gaps, and the indentation before its
first directive counts them as written.

[fixture: ishikawa/inline-directives/directive-leading] [fixture:
ishikawa/inline-directives/directive-leading-wide] [fixture:
ishikawa/inline-directives/directive-two-leading] [fixture:
ishikawa/inline-directives/directive-leading-semicolon-text] [fixture:
ishikawa/inline-directives/directive-multiline-join] [test: ishikawa:
ls-comment-leading-directives] [test: ishikawa:
ps-comment-leading-directive-kept-zero] [test: ishikawa:
leading-directive-in-joining-region] [test: ishikawa:
joining-region-does-not-count-indentation] [test: ishikawa:
ls-comment-kept-indentation-node-after-separator-directive]

Input (escaped):

```json
"ishikawa\nR  %%{init: {}}%%   X"
```

Output
([inline-directives/directive-gap-trim-unsafe-output.mmd](../tests/fixtures/ishikawa/inline-directives/directive-gap-trim-unsafe-output.mmd)):

```mmd
ishikawa
  R %%{init: {}}%% X
```

### Trailing whitespace

The spaces and tabs at the end of an `IshikawaLiteral` are left out, on ordinary
and kept lines alike, after a colon, and at the end of the input: Mermaid trims
the literal, so the Db and the figure are the same without them. Prettier omits
spaces and tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
omission at literal line ends, on ordinary and kept lines alike. Every other
whitespace character at the end, such as a no-break space, a byte order mark, a
Unicode separator, or an ideographic space, is left out too, since
[a whitespace character that is no space or tab](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
reads better printed as the text is with a space in its place, and the figure is
the same. A U+2028 or U+2029 that a comment follows, also after other
whitespace, stays: it starts the line of the comment. Where only comment lines
and blank lines follow the comment line to the end of the text, it is left out
instead, and the comment line stands on a line of its own, as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
says.

[test: ishikawa: ls-comment-line-that-nothing-follows] [test: ishikawa:
ls-comment-line-and-a-line-of-spaces-at-the-end] [test: ishikawa:
blanks-at-the-end-of-a-joined-line] [test: ishikawa:
ps-comment-line-that-nothing-follows] [test: ishikawa:
two-comment-lines-that-nothing-follows] [test: ishikawa:
directive-before-the-ls-of-a-last-comment] [test: ishikawa:
directive-before-the-ps-of-a-last-comment] [test: ishikawa:
ls-comment-line-before-an-empty-line-and-a-node] [test: ishikawa:
blanks-before-the-separator-of-a-last-comment] [test: ishikawa:
tab-before-the-separator-of-a-last-comment] [test: ishikawa:
blanks-after-an-unclosed-directive-before-a-last-comment]

[fixture: ishikawa/trailing-whitespace/trailing-colon-dropped] [fixture:
ishikawa/trailing-whitespace/trailing-kept-semicolon] [fixture:
ishikawa/trailing-whitespace/trailing-value-dropped] [fixture:
ishikawa/trailing-whitespace/unpadded-values] [test: ishikawa: trailing-nbsp]
[test: ishikawa: trailing-unicode-separators] [test: ishikawa:
trailing-unicode-kept-line] [test: ishikawa:
separator-before-spaced-comment-kept] [test: ishikawa:
separator-before-tab-and-comment-kept] [test: ishikawa:
separator-of-root-before-spaced-comment-kept] [test: ishikawa:
two-separators-before-last-comment]

A run of spaces and tabs inside a literal is printed as one space, beside a
directive too (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
except where a literal that holds a directive stays as written (see
[Inline directives](#inline-directives)), while joined continuation columns and
directive contents stay; comment spaces follow [Comments](#comments). The
directives that end a literal, with nothing but spaces and tabs after the last
one, are printed with one space before each that has spaces or tabs before it,
and the spaces and tabs after the last one are left out, with a run in the
literal printed as one space, whether spaces or tabs follow the last directive
or not (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
Another whitespace character after the last directive, which is left out,
changes none of this: `A   b style:#x ;`, a no-break space, `%%{y}%%`, and a
no-break space are printed `A b style:#x ;`, the first no-break space, and
`%%{y}%%`, as they are without the last one. Where the runs of the literal stay
under [Inline directives](#inline-directives), the spaces and tabs before each
directive stay as written too, and only the spaces and tabs after the last one
are left out.

[fixture: ishikawa/trailing-whitespace/directives-end-blanks-dropped] [fixture:
ishikawa/trailing-whitespace/trailing-directive-gap-collapsed] [fixture:
ishikawa/trailing-whitespace/trailing-directive-continuation] [fixture:
ishikawa/inline-directives/directive-text-between-then-end-runs-collapsed]
[test: ishikawa: collapses the runs before a no-break space] [test: ishikawa:
collapses the runs before an ideographic space and a space] [test: ishikawa:
collapses the runs before two touching directives] [test: ishikawa: collapses
the runs before a comment line] [test: ishikawa: collapses the runs before an
ignored semicolon]

A whitespace character that is no space or tab (U+000B, U+000C, a no-break
space, U+1680, U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F, U+3000, or
U+FEFF) beside a directive that has text before it stays where a character that
is no whitespace, or a directive, follows it on the line, since mermaid.js draws
other text without it: `A`, a no-break space, `%%{x}%%`, and two spaces are
printed `A`, the no-break space, and `%%{x}%%`, and a character between two
directives stays too. One at the end of the literal is left out like every
whitespace character there: `A %%{x}%%`, a U+3000, and two spaces are printed
`A %%{x}%%`. A run of spaces and tabs inside a `%%` and the text after it, at
the end of a literal, is printed as one space too, also after a directive:
`A %% c  d` is printed `A %% c d`, and so is `A %% c`, two tabs, and `d`, also
before a no-break space (`A %% c`, two spaces, a no-break space, and `d` print
`A %% c`, a space, the no-break space, and `d`), `A %%{x}%%  %% c  d` is printed
`A %%{x}%% %% c d`, and `%%{x}%% A %%{y}%% b %% c  d` is printed
`%%{x}%% A %%{y}%% b %% c d`.

[test: U+3000 after the last directive of an ishikawa literal] [test: U+3000
between two directives of an ishikawa literal] [test: U+3000 before the first
directive of an ishikawa literal] [test: a no-break space after the last
directive of an ishikawa literal] [test: a no-break space before the first
directive of an ishikawa literal] [test: a whitespace character that is no space
or tab beside the directives of an ishikawa literal] [test: ishikawa:
comment-run-collapsed] [test: ishikawa: comment-run-before-nbsp-collapsed]
[test: ishikawa: comment-tab-run-collapsed] [test: ishikawa:
comment-run-after-directive-collapsed] [test: ishikawa:
comment-run-after-text-and-directive-collapsed] [test: ishikawa:
comment-run-before-nbsp-after-directive-collapsed] [test: ishikawa:
comment-tab-run-after-directive-collapsed] [test: ishikawa:
comment-run-after-leading-directive-collapsed] [test: ishikawa:
comment-run-after-directive-between-words-collapsed] [test: ishikawa:
comment-run-after-leading-and-between-directives-collapsed]

A directive that holds a line break or a `;` ends a literal like any other: it
may stand last, or touch the directives after it, with spaces and tabs after the
last of them. `A  b %%{init: {`, a line break, and `}}%%` with a space and a tab
after it is printed `A b %%{init: {`, a line break, and `}}%%`, as it is without
them, since mermaid.js removes a directive before it reads the lines.
`A  b %%{init: {`, a line break, `}}%%`, a space, and `%%{x}%%` is printed
`A b %%{init: {`, a line break, `}}%%`, a space, and `%%{x}%%`. A no-break space
after such a directive is left out, as at the end of any literal.

[fixture: trailing-whitespace/directive-unclosed-end-runs-collapsed] [fixture:
trailing-whitespace/directive-lines-end-of-text-blanks-dropped] [fixture:
trailing-whitespace/directive-lines-end-empty-line-blanks-dropped] [fixture:
trailing-whitespace/literal-brace-directive-lines-end-blanks-dropped] [fixture:
ishikawa/trailing-whitespace/directive-lines-end-blanks-dropped] [fixture:
ishikawa/trailing-whitespace/directive-lines-root-end-blanks-dropped] [fixture:
ishikawa/trailing-whitespace/directive-lines-touching-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directive-lines-gap-run-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directive-then-directive-lines-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directives-lines-touching-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-semicolon-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directive-lines-semicolon-end-blanks-dropped]
[test: ishikawa: U+00A0 after a directive over lines goes] [fixture:
ishikawa/trailing-whitespace/directive-lines-before-directive-gap-one-space]

A `;` in the literal before the directives that end it changes nothing:
`A;b  %%{z}%%  ` is printed `A;b %%{z}%%`, and the runs of the literal are
printed as one space, `A;  b  %%{z}%%  ` as `A; b %%{z}%%`. So are the runs
beside a directive between its words: `A;b  %%{x}%%  %%{z}%%  ` is printed
`A;b %%{x}%% %%{z}%%`. A literal that holds a U+2028 or U+2029 that is not left
out at its end stays as written, with the spaces and tabs after the last
directive left out. Where a literal that holds a `;` stays as written, because
the diagram declares
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
in its frontmatter or directives (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
the gap before the last directive stays as written too, as it does without the
spaces and tabs after the directive: with that declaration, `A;  b  %%{z}%%  `
is printed `A;  b  %%{z}%%`. After a `;` that the line rule ignores and that
ends the literal, the gaps before and between the directives are printed as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says, not as
written: `A style:#x;  %%{x}%%  %%{z}%%  ` is printed
`A style:#x; %%{x}%% %%{z}%%`. A directive after that `;` that holds a line
break is printed the same, with the spaces and tabs after it left out:
`title a   b style:#x  ;  %%{x`, a line break, `}%%`, and two spaces is printed
`title a b style:#x; %%{x`, a line break, and `}%%`.

[fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-then-multi-line-directive-and-blanks]
[fixture:
ishikawa/trailing-whitespace/directives-after-ignored-semicolon-text-gaps-collapsed]
[fixture:
ishikawa/trailing-whitespace/directive-after-semicolon-text-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directive-after-semicolon-run-text-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directive-after-inner-directive-text-end-blanks-dropped]
[fixture:
ishikawa/trailing-whitespace/directives-after-semicolon-text-gap-one-space]

[fixture:
ishikawa/trailing-whitespace/directive-after-semicolon-white-space-text-gap-kept]
[test: ishikawa: U+2028 in the literal before the last directive] [test:
ishikawa: U+2029 in the literal before the last directive]

Without a `;`, a literal that stays as written because the diagram declares
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
in its frontmatter or directives, prints the gap before its last directive as
written where no whitespace follows that directive, and as one space where
whitespace follows it: with that declaration, `A  b  %%{z}%%` stays as it is,
and `A  b  %%{z}%%  ` is printed `A  b %%{z}%%`. The same holds after a
directive that precedes the literal: `%%{x}%% A  b  %%{z}%%` stays, and
`%%{x}%% A  b  %%{z}%%  ` is printed `%%{x}%% A  b %%{z}%%`.

[fixture:
ishikawa/trailing-whitespace/directive-after-white-space-text-gap-kept]
[fixture:
ishikawa/trailing-whitespace/directive-after-white-space-text-blanks-gap-one-space]

A `<` in a literal keeps nothing, since the literal is not HTML:
`A  <b  %%{z}%%` is printed `A <b %%{z}%%`.

[fixture:
ishikawa/trailing-whitespace/directive-after-semicolon-angle-text-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-after-angle-text-gap-one-space]
[fixture:
ishikawa/trailing-whitespace/directive-after-angle-text-blanks-gap-one-space]
[fixture:
ishikawa/trailing-whitespace/directive-before-angle-text-gap-one-space]
[fixture:
ishikawa/trailing-whitespace/directive-before-angle-text-blanks-gap-one-space]

Only exterior header-line padding is dropped under [Header](#header) and
[Blank lines](#blank-lines); it is not a literal value. Prettier omits spaces
and tabs at the end of a line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same
omission of exterior spaces and tabs at the end of the header line.

[fixture: ishikawa/trailing-whitespace/trailing-header-div]

Input and output (escaped):

```json
[
  {
    "input": "ishikawa\nR: \n A:  ",
    "output": "ishikawa\n  R:\n    A:\n"
  },
  {
    "input": "ishikawa\nR style:#abc;;   \n A",
    "output": "ishikawa\n  R style:#abc;;\n    A\n"
  },
  {
    "input": "ishikawa\nR   \n A\t  ",
    "output": "ishikawa\n  R\n    A\n"
  }
]
```

### Node text

Node text keeps its written spelling, apart from the spaces and tabs at its end
(see [Trailing whitespace](#trailing-whitespace)) and a run of spaces and tabs
inside it, which is printed as one space: quotes, backticks, empty-looking
strings/brackets/calls, missing closers, numbers, punctuation, entities, HTML,
prototype names and apparent title/accessibility/style/decoration/data syntax
are literals. A run beside a directive is printed as one space too, except where
the literal stays as written (see [Inline directives](#inline-directives)).

[fixture: ishikawa/node-text/values-opaque] [fixture:
ishikawa/node-text/values-quote-unsafe] [fixture:
ishikawa/node-text/unquoted-root] [fixture:
ishikawa/node-text/values-html-entities]

No foreign token-spacing or value conversion applies. Labels are not
reconstructed as values because doing so changes the drawing. Punctuation,
quotes and number-like spellings are literal node text in mermaid.js. Apart from
the stated changes to spaces and tabs, applying another syntax's token-spacing
or value conversions changes the drawing.

[corpus fixture: ishikawa/lex-text-punctuation]

[fixture: ishikawa/node-text/values-spacing-unsafe] [fixture:
ishikawa/node-text/value-single-space-and-colon]

C4-looking text remains literal under the specification's reading, even when
Mermaid's whole-source detection selects C4 and rejects it.

[corpus fixture: ishikawa/detect-c4-component-root] [corpus fixture:
ishikawa/detect-c4-container-text] [corpus fixture:
ishikawa/detect-c4-deployment-suffix] [corpus fixture:
ishikawa/detect-c4-dynamic-quoted] [fixture: ishikawa/node-text/div-c4]

Input (escaped):

```json
"ishikawa\nR <a x=\"y\">#amp;</a>\n A#35;#x41;"
```

Output
([node-text/values-html-entities-output.mmd](../tests/fixtures/ishikawa/node-text/values-html-entities-output.mmd)):

```mmd
ishikawa
  R <a x="y">#amp;</a>
    A#35;#x41;
```

Input (escaped):

```json
"ishikawa\nR\n C4Container"
```

Output
([node-text/div-c4-output.mmd](../tests/fixtures/ishikawa/node-text/div-c4-output.mmd)):

```mmd
ishikawa
  R
    C4Container
```

### Line rule and kept lines

Every semicolon stays, including the semicolons ignored by the shared exact-case
`style` pass followed by `classDef`. Dropping the semicolon from the root `R;A`
changes the drawing.

[fixture: ishikawa/line-rule-and-kept-lines/semicolon-plain] [fixture:
ishikawa/line-rule-and-kept-lines/semicolon-split-unsafe] [fixture:
ishikawa/line-rule-and-kept-lines/separate-cause] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-delete-unsafe] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-single-semicolon]

The shared kept-stretch mechanism protects the prefix through the last
semicolon, extending through whole crossing literals, comments and directives
without duplicate tails; exterior indentation is printer whitespace, while the
literal characters stay written, apart from the spaces and tabs at the end of a
literal (see [Trailing whitespace](#trailing-whitespace)) and a run of spaces
and tabs inside a literal, which is printed as one space as in any other literal
(see [Node text](#node-text)): `style`, three spaces, `A`, three spaces, and
`fill:#abc;` are printed with one space between the words.

[fixture: ishikawa/line-rule-and-kept-lines/line-rule-kept] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-kept-run] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-double-pass] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-directive-trigger] [test: ishikawa:
crossing-region-semicolon] [test: ishikawa: unicode-comment-kept]

An ishikawa diagram prints every `;`, so a `;` that the line rule ignores, with
only whitespace and directives between it and another `;`, does not keep the
line as written, as it does in a diagram type that can drop a `;` (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). The
directives are removed first, so the two `;` are next to each other for the
rule, which ignores only the last `;` of a line, and the text ends before it
where only spaces, tabs, and directives follow it. The runs of spaces and tabs
of the literal are printed as one space, the spaces and tabs between the two `;`
are the end of the text, which is left out, and a directive between them has one
space before it where spaces or tabs stand before it, as the directives at the
end of a literal have (see [Trailing whitespace](#trailing-whitespace)):
`title a   b style:#x  ;  ;` is printed `title a b style:#x ;;`,
`title a   b style:#x  ;  %%{x}%%  ;` is printed
`title a b style:#x ; %%{x}%%;`, and `c   d style:#x;;` in a node is printed
`c d style:#x;;`. The `accTitle:` and `accDescr:` lines of the same forms, which
an ishikawa diagram reads as nodes, are printed so too. A no-break space between
the two `;` ends the text before the second one, so it is left out:
`title a   b style:#x  ;`, a no-break space, and `;` is printed
`title a b style:#x ;;`. The runs of a literal that holds a directive are
printed as one space too: `title a   b style:#x  %%{x}%%  ;  ;` is printed
`title a b style:#x %%{x}%% ;;`, and
`title a   b style:#x  ;  %%{x}%%   %%{y}%%  ;` is printed
`title a b style:#x ; %%{x}%% %%{y}%%;`. Where a comment follows the last `;`,
the text does not end before it, and each run is printed as one space:
`a   b style:#x  ;  ;  %% c` is printed `a b style:#x ; ; %% c`. With a
directive before it, such a line stays as written:
`a   b style:#x ;  %%{x}%%  ; %% c` is not changed, and neither is one in which
a no-break space and a directive follow the last `;`. Where a U+2028 or U+2029
stands before the last `;` in the line, the line stays as written. A `;` that
the line rule ignores and that stands after a directive that holds a line break
or a `;` is printed right after the directive, with the spaces and tabs between
them left out: `title a   b style:#x  %%{x`, a line break, `}%%`, two spaces,
and `;` is printed `title a b style:#x %%{x`, a line break, and `}%%;`, and
`title a   b style:#x  %%{x;}%%  ;` is printed `title a b style:#x %%{x;}%%;`. A
directive that is not closed is one of these directives where its argument stops
before a U+2028 or U+2029, which it takes as whitespace, and a `;` follows it:
`a   b style:#x ; %%{x A`, U+2028, and `;` stays as it is, as a line with a `;`
after a directive that is not closed does in every diagram type. The spaces and
tabs after the last `;` are left out, as they are at the end of any literal (see
[Trailing whitespace](#trailing-whitespace)).

[fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-next-to-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-directive-and-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/title-directive-before-ignored-semicolon-next-to-semicolon-text-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/acc-title-ignored-semicolon-next-to-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/acc-descr-ignored-semicolon-directive-and-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-tab-between-runs-collapsed]
[test: ishikawa: two-semicolons-no-break-space-between-runs-collapsed] [fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-spaced-directives-and-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-spaced-directives-tab-and-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/title-directive-before-ignored-semicolon-tab-between-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-next-to-semicolon-tab-before-directive-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-tab-and-directive-after-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-comment-after-kept]
[test: ishikawa:
two-semicolons-no-break-space-after-the-last-beside-directive-dropped] [test:
ishikawa: two-semicolons-no-break-space-then-directive-beside-directive-kept]
[fixture:
ishikawa/line-rule-and-kept-lines/acc-title-ignored-semicolon-next-to-semicolon-comment-tab-spaced-directives-and-directive-line-break]
[fixture:
ishikawa/line-rule-and-kept-lines/acc-descr-ignored-semicolon-next-to-semicolon-comment-tab-spaced-directives-and-directive-line-break]
[fixture:
ishikawa/line-rule-and-kept-lines/title-directive-line-break-before-ignored-semicolon-runs-collapsed]
[fixture:
ishikawa/line-rule-and-kept-lines/title-directive-semicolon-before-ignored-semicolon-runs-collapsed]
[test: ishikawa: two-semicolons-no-break-space-after-the-last-dropped] [test:
ishikawa: two-semicolons-u2028-after-the-last-dropped] [test: ishikawa:
two-semicolons-u2029-after-the-last-dropped] [test: ishikawa:
two-semicolons-u2028-between-kept] [test: ishikawa:
two-semicolons-u2029-between-kept] [test: ishikawa:
two-semicolons-u2028-before-the-first-kept] [test: ishikawa:
two-semicolons-u2029-before-the-first-kept] [fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-next-to-semicolon-blanks-dropped]
[fixture:
ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-directive-and-semicolon-blanks-dropped]
[test: ishikawa: unclosed-directive-before-u2028-between-semicolons-kept] [test:
ishikawa: unclosed-directive-before-u2029-between-semicolons-kept]

Colon/hash gaps, nonmatches, entities, Unicode segment boundaries and
open-directive semicolon stops keep their distinctions, since removing the
colon/hash gap changes the drawing.

[fixture: ishikawa/line-rule-and-kept-lines/line-rule-colon-unsafe] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-spaced-hash] [fixture:
ishikawa/line-rule-and-kept-lines/line-rule-nonmatches] [fixture:
ishikawa/line-rule-and-kept-lines/open-directive-semicolon-stop]

Input (escaped):

```json
"ishikawa\nR style:#abc;"
```

Output
([line-rule-and-kept-lines/line-rule-colon-unsafe-output.mmd](../tests/fixtures/ishikawa/line-rule-and-kept-lines/line-rule-colon-unsafe-output.mmd)):

```mmd
ishikawa
  R style:#abc;
```

### Physical lines

Node text never wraps or joins for `printWidth`: wrapping a node's text at a
space changes the drawing.

[fixture: ishikawa/physical-lines/long-no-wrap] [fixture:
ishikawa/physical-lines/long-wrap-unsafe] [fixture:
ishikawa/physical-lines/separate-cause-lines] [fixture:
ishikawa/physical-lines/quoted-lines-nodes] [fixture:
ishikawa/physical-lines/quoted-lines-join-unsafe] [fixture:
ishikawa/physical-lines/quoted-single-line] [fixture:
ishikawa/physical-lines/ordinary-quote-blanks] [fixture:
ishikawa/physical-lines/data-looking-lines]

In contrast, removed multiline directives and common comment regions can join
physical lines into one literal, so their complete regions, internal blanks and
later continuation columns remain written. This keeps the tree and value text
rather than treating every physical line as a node. A directive whose lines
after the first start with `*` is the exception: the spaces at the start of
those lines change, as [Directives](./flowchart.md#directives) says.

[test: ishikawa: joined-common-region] [test: ishikawa:
joined-deeper-continuation]

Input (escaped):

```json
"ishikawa\nR\n A deliberately long cause remains one literal line even when printWidth is twenty"
```

Output
([physical-lines/long-no-wrap-output.mmd](../tests/fixtures/ishikawa/physical-lines/long-no-wrap-output.mmd)):

```mmd
ishikawa
  R
    A deliberately long cause remains one literal line even when printWidth is twenty
```

### Case and order

Literal case, source/sibling order and repeated nodes remain, including equal
labels with different children. The header is printed `ishikawa` whatever case
it was written in (see [Header](#header)); sibling order and repetitions stay as
written because sorting, deduplication or grouping changes the drawing.

[fixture: ishikawa/case-and-order/case-order-kept] [fixture:
ishikawa/case-and-order/deduplicate-unsafe] [fixture:
ishikawa/case-and-order/single-cause]

Input (escaped):

```json
"iShIkAwA\nR\n A\n  First\n A\n  Second\n title T"
```

Output
([case-and-order/case-order-kept-output.mmd](../tests/fixtures/ishikawa/case-and-order/case-order-kept-output.mmd)):

```mmd
ishikawa
  R
    A
      First
    A
      Second
    title T
```

### Line terminators

CRLF and lone CR use shared `endOfLine` normalization and configured LF/CRLF/CR
output, also inside apparent quotes, directives, frontmatter and comment gaps.
Mermaid reads these as LF and Ishikawa has no quoted-string context, so
preserving original terminator bytes offers no additional reading guarantee.

[test: ishikawa: cr-lines] [corpus fixture: ishikawa/lex-crlf-lines] [test:
ishikawa: crlf-quoted-nodes] [test: ishikawa: crlf-directive] [test: ishikawa:
eol-cr] [test: ishikawa: eol-crlf] [test: ishikawa: cr-frontmatter-comment]

Rejected bare headers remain failures; LS/PS use their separate contextual rule.

Input and output (escaped):

```json
{
  "input": "ishikawa\rR\r A\r  B\r",
  "output": "ishikawa\n  R\n    A\n      B\n"
}
```

### Line separators

LS (`\u2028`) and PS (`\u2029`) inside literals and directives remain
characters. At the end of a literal they are left out with the other whitespace,
unless a comment follows (see [Trailing whitespace](#trailing-whitespace)).

[test: ishikawa: spaces after a trailing line separator]

LF uses the [Physical lines](#physical-lines) rule and separates ordinary node
lines.

[fixture: ishikawa/line-separators/lf-root-and-cause] [fixture:
ishikawa/line-separators/lf-sibling-causes] [test: ishikawa: ls-ps-values]
[test: ishikawa: ls-value-split-unsafe] [test: ishikawa: ps-value-split-unsafe]
[test: ishikawa: ls-ps-line-rule]

Blank-only lines collapse, and leading separators normalize as indentation.

[test: ishikawa: unicode-blank-lines] [corpus fixture:
ishikawa/div-header-ls-line-node] [corpus fixture:
ishikawa/div-header-ps-line-node]

A U+2028 or U+2029 that ends a diagram comment is printed as a line break. The
comment ends there as at a line feed, and a line break is visible, where an
editor may show the separator as a gap, as a mark, or as nothing. mermaid.js
counts the separator as one character of the indentation of the node after it,
so the node is printed with the whole indentation of its depth: a shallower one
would make a child of the previous cause a sibling of it, which changes the
drawing in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the written indentation is kept ([Indentation](#indentation)), the node
keeps the number of characters that mermaid.js counts: a space is written before
its written indentation for the separator, and before a node that starts with
directives the configured character makes up the number. An empty line after the
separator is printed as one empty line, as after a comment that a line feed
ends.

[test: ishikawa: ps-comment-kept-indentation] [test: ishikawa:
ls-comment-kept-indentation-tab] [test: ishikawa:
ls-comment-kept-indentation-directive] [test: ishikawa:
ls-comment-kept-indentation-directive-tabs] [test: ishikawa:
ls-comment-kept-indentation-zero] [fixture:
ishikawa/line-separators/lf-comment-boundary] [test: ishikawa:
ls-comment-boundary] [test: ishikawa: kept-comment-ls-before] [test: ishikawa:
kept-comment-ps-after] [test: ishikawa: selected-comment-ls-both] [test:
ishikawa: kept-comment-ps-wide] [test: ishikawa: selected-comment-ps-shallow]
[test: ishikawa: ps-comment-boundary] [test: ishikawa: ls-comment-depth-unsafe]
[test: ishikawa: ls-comment-shallower-depth] [test: ishikawa:
ls-comment-to-lf-alternative] [test: ishikawa: ls-comment-leading-directives]
[test: ishikawa: ps-comment-leading-directive-kept-zero] [test: ishikawa:
unicode-comment-clamped] [test: ishikawa: unicode-comment-zero] [test: ishikawa:
unicode-comment-tabs] [test: ishikawa: unicode-comment-crlf] [test: ishikawa:
unicode-comment-blank-cr] [corpus fixture:
ishikawa/div-between-comment-ls-blank-node] [corpus fixture:
ishikawa/div-between-comment-ps-blank-node] [corpus fixture:
ishikawa/div-between-two-comments-ls-node] [corpus fixture:
ishikawa/div-between-two-comments-ps-node] [corpus fixture:
ishikawa/div-header-comment-directive-marker-ls] [corpus fixture:
ishikawa/div-header-comment-directive-value-ps] [corpus fixture:
ishikawa/div-header-comment-ls-node] [corpus fixture:
ishikawa/div-header-comment-ps-node]

Where a comment that mermaid.js removes with its line, a `%%` comment other than
a bare `%%` and one that starts with `%%{`, follows the separator before the
next node, on the same line or on a later one, the separator stays: mermaid.js
removes that comment with the line feed after it, so the next node goes on from
the separator, and a line break there would give that node another indentation.
The separator counts as one character of the indentation then too, so the node
is printed with one character less than the indentation of its depth, or with
its written indentation where that is kept.

[test: ishikawa: ps-comment-before-bare-comment] [test: ishikawa:
ps-comment-before-braces-comment] [test: ishikawa:
ls-comment-line-after-separator] [test: ishikawa:
ps-comment-line-after-separator-deeper] [test: ishikawa:
ls-comment-line-after-separator-next-line] [test: ishikawa:
ls-comment-line-after-separator-directive] [test: ishikawa:
ls-comment-line-after-separator-semicolon] [test: ishikawa:
ls-comment-line-after-separator-before-root] [test: ishikawa:
ps-comment-line-after-separator-tabs] [test: ishikawa:
ls-comment-line-after-separator-zero] [test: ishikawa:
ls-comment-line-after-separator-kept-indentation] [test: ishikawa:
ls-comment-line-after-separator-kept-indentation-directive] [test: ishikawa:
ls-comment-before-bare-comment] [test: ishikawa:
ls-comment-before-braces-comment]

Common comment regions instead keep swallowed suffixes and joins whole.
mermaid.js removes such a region up to its line feed as comment lines, so a
U+2028 or U+2029 in it, and what follows that character, are the text of a
comment, which [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints
as written, as Prettier keeps a U+2028 inside a block comment of JavaScript and
CSS. What the region joins is printed as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
says. Kept stretches stop at actual comment endings, and before the U+2028 or
U+2029 of a comment line that only comment lines and blank lines follow, never
at a separator inside a complete literal or directive. A line break in place of
a U+2028 that ends such a comment draws another figure, in the versions that
count that accept the text.

[test: ishikawa: separator-after-a-braced-comment-before-a-last-comment] [test:
ishikawa: ls-common-swallows] [corpus fixture:
ishikawa/div-header-inline-comment-ls-node] [corpus fixture:
ishikawa/div-header-inline-comment-ps-node] [test: ishikawa:
common-joined-terminal-spaces]

[test: ishikawa: ls-comment-two-lf-before-root] [test: ishikawa:
ps-comment-two-lf-before-root] [test: ishikawa:
joining-region-does-not-count-indentation] [test: ishikawa:
leading-directive-in-joining-region]

Input and output (escaped):

```json
{
  "input": "ishikawa\nR\n A\n%%{}%%\u2028  B",
  "output": "ishikawa\n  R\n    A\n      %%{}%%\n      B\n"
}
```

### Whitespace characters

Accepted indentation whitespace uses configured depth characters, counting each
input character once, including tabs, VT/FF, NBSP, BOM and ideographic space;
visual tab expansion is never a parenting rule: Mermaid counts each indentation
character once, so expanding a tab to visual columns would make a later line
deeper than Mermaid reads it, and the following lines become children of `A` and
change the drawing in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[corpus fixture: ishikawa/lex-space-positions] [corpus fixture:
ishikawa/lex-tab-positions] [fixture:
ishikawa/whitespace-characters/space-indentation] [fixture:
ishikawa/whitespace-characters/tab-visual-expansion-unsafe] [corpus fixture:
ishikawa/lex-bom-positions] [corpus fixture: ishikawa/lex-em-quad-positions]
[corpus fixture: ishikawa/lex-em-space-positions] [corpus fixture:
ishikawa/lex-en-quad-positions] [corpus fixture:
ishikawa/lex-en-space-positions] [corpus fixture: ishikawa/lex-ff-positions]
[corpus fixture: ishikawa/lex-figure-space-positions] [corpus fixture:
ishikawa/lex-four-per-em-positions] [corpus fixture:
ishikawa/lex-hair-space-positions] [corpus fixture:
ishikawa/lex-ideographic-positions] [corpus fixture:
ishikawa/lex-medium-math-space-positions] [corpus fixture:
ishikawa/lex-narrow-nbsp-positions] [corpus fixture:
ishikawa/lex-nbsp-positions] [corpus fixture: ishikawa/lex-ogham-positions]
[corpus fixture: ishikawa/lex-punctuation-space-positions] [corpus fixture:
ishikawa/lex-six-per-em-positions] [corpus fixture:
ishikawa/lex-thin-space-positions] [corpus fixture:
ishikawa/lex-three-per-em-positions] [corpus fixture: ishikawa/lex-vt-positions]
[test: ishikawa: unicode-indentation]

The characters of a literal that are no spaces or tabs stay as written values
inside the literal (a run of spaces and tabs inside a literal is printed as one
space, as [Trailing whitespace](#trailing-whitespace) says). NEL, zero-width
space, NUL and supplementary text remain literal text. A character inside a
literal stays since
[a whitespace character inside a text](./printed-form.md#a-text-that-the-tree-holds-whole)
is printed as written.

[test: ishikawa: unicode-value-kept] [test: ishikawa: nel-zero-width-text]

File-leading BOM handling and BOM/frontmatter limitations are shared with
Prettier, as described in compatibility.

[test: ishikawa: leading-bom]

Input (escaped):

```json
"ishikawa\nR\n A\n\tB\n  C"
```

Output
([whitespace-characters/tab-visual-expansion-unsafe-output.mmd](../tests/fixtures/ishikawa/whitespace-characters/tab-visual-expansion-unsafe-output.mmd)):

```mmd
ishikawa
  R
    A
    B
      C
```

### Frontmatter YAML

Shared guarded Prettier YAML formatting formats safe configuration. The `---`
lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.

[fixture: ishikawa/frontmatter-yaml/frontmatter-yaml] [fixture:
ishikawa/frontmatter-yaml/frontmatter-width-config] [fixture:
ishikawa/frontmatter-yaml/closing-delimiter-padding] [test: ishikawa:
crlf-and-bom]

YAML indentation has a one-space minimum even at `tabWidth: 0`, as explained in
[Frontmatter](./compatibility.md#frontmatter).

[fixture: ishikawa/frontmatter-yaml/zero-width-block-scalar-title] [fixture:
ishikawa/frontmatter-yaml/zero-width-nested-title] [fixture:
ishikawa/frontmatter-yaml/zero-width-nested-config]

Malformed, HTML-sensitive and delimiter-hazard YAML stays written, including
tags starting across the frontmatter boundary.

[fixture: ishikawa/frontmatter-yaml/frontmatter-indented] [fixture:
ishikawa/frontmatter-yaml/frontmatter-malformed] [corpus fixture:
ishikawa/frontmatter-malformed] [corpus fixture:
ishikawa/frontmatter-html-title] [fixture:
ishikawa/frontmatter-yaml/frontmatter-html-guard] [fixture:
ishikawa/frontmatter-yaml/frontmatter-html-requote-unsafe] [fixture:
ishikawa/frontmatter-yaml/frontmatter-html-single-quoted] [fixture:
ishikawa/frontmatter-yaml/frontmatter-delimiter-guard] [fixture:
ishikawa/frontmatter-yaml/frontmatter-delimiter-rewrite-unsafe] [corpus fixture:
ishikawa/div-frontmatter-open-tag-bare-node] [corpus fixture:
ishikawa/div-frontmatter-open-tag-quoted-node]

A root overrides the frontmatter title; rootless empty, null, numeric and
whitespace titles retain their recorded readings, and accessibility metadata
creates no Ishikawa statements.

[fixture: ishikawa/frontmatter-yaml/frontmatter-rootless] [corpus fixture:
ishikawa/frontmatter-empty-title-rootless] [corpus fixture:
ishikawa/frontmatter-null-title-rootless] [corpus fixture:
ishikawa/frontmatter-numeric-title-rootless] [corpus fixture:
ishikawa/frontmatter-whitespace-title-rootless]

Data-looking node text is never YAML-formatted; empty or unclosed frontmatter
delimiters remain parser failures.

Input (escaped):

```json
"---\n%YAML 1.2\n--- !!map\ntitle: T\n---\nishikawa\nR"
```

Output
([frontmatter-yaml/frontmatter-delimiter-guard-output.mmd](../tests/fixtures/ishikawa/frontmatter-yaml/frontmatter-delimiter-guard-output.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: T
---
ishikawa
  R
```

### Final newline

Ordinary accepted input ends with one configured newline, including accepted
rootless bodies, following the shared file convention without arbitrary final
blank runs. One final line break follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`a = 1;\n\n` as `a = 1;\n`.

[corpus fixture: ishikawa/gram-root-eof] [corpus fixture:
ishikawa/header-only-blank] [corpus fixture: ishikawa/header-only-lf] [fixture:
ishikawa/final-newline/accepted-spaces-header] [fixture:
ishikawa/final-newline/multiple-final-lf]

Rejected bare headers gain no rescuing newline. The empty lines after a final
line of `%%` alone are dropped, as Prettier drops blank lines at the end of a
text, and so are the lines there that hold only whitespace, U+2028 and U+2029
included, after a `%%` alone and after a comment with text: `ishikawa`, ` R`, a
line of `%%`, and a line of one U+3000 print `ishikawa`, `  R`, and `  %%`, each
followed by a line break, and mermaid.js draws both texts alike. After a final
comment with text, spaces and tabs at the end of its line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark); every other
whitespace character of the specification (a no-break space, U+3000, U+2028, and
U+2029 among them), U+0085, U+180E, and U+200B stay on a comment line, and on
the line of a node, where they are the end of its literal, the whitespace
characters are left out (see [Trailing whitespace](#trailing-whitespace)); the
empty lines are dropped, and one line break ends the text. A directive that is
not closed whose argument is a word takes only that word and the whitespace
after it, so the text after it goes on its line (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
`A`, `%%{x`, `y`, `B`, and `C` keep `A`, `B`, and `C`. When a directive that is
not closed reaches the end of the text, as one whose argument does not start
with a word character, such as `%%{init: {`, does where no U+2028 or U+2029
stops it, it takes the rest up to its last character that is no whitespace;
U+2028, U+2029, U+0085, U+180E, and U+200B are no whitespace here. The
whitespace after that character is dropped, on the line of a statement too:
U+0009 to U+000D (the tab, the line breaks, the vertical tab, and the form
feed), U+0020, U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, and
U+FEFF, and with them the empty lines; one line break ends the text, also where
the text ended right after that character. Terminal literal padding is left out
under Trailing whitespace.

[fixture: ishikawa/final-newline/final-comment] [corpus fixture:
ishikawa/directive-open-root-eof] [fixture:
ishikawa/final-newline/final-value-spaces] [fixture:
ishikawa/final-newline/open-directive-trailing-blanks] [fixture:
ishikawa/standalone-directives/unclosed-takes-the-next-word] [test: an open
directive with nothing after it] [test: an open directive followed by two
spaces] [test: an open directive followed by a tab] [test: an open directive
followed by a no-break space] [test: an open directive followed by U+3000]
[test: an open directive followed by U+FEFF] [test: an open directive followed
by a vertical tab] [test: an open directive followed by a form feed] [test: an
open directive followed by a line break] [test: an open directive followed by CR
and LF] [test: an open directive followed by spaces and a line break] [test: an
open directive followed by empty lines] [test: an open directive followed by a
line break and spaces] [test: an open directive followed by U+2028] [test: an
open directive followed by U+2029] [test: an open directive followed by a space
and U+2028] [test: an open directive followed by U+2028 and a space] [test: an
open directive followed by U+0085] [test: an open directive followed by U+200B]
[test: an open directive followed by U+180E] [test: an open directive followed
by U+2003] [test: an open directive followed by U+1680] [test: an open directive
followed by U+2000] [test: an open directive followed by U+200A] [test: an open
directive followed by U+202F] [test: an open directive followed by U+205F]
[test: a final line of %% alone, two empty lines, and a space in an ishikawa
diagram] [test: a final line of %% alone and U+2028 in an ishikawa diagram]
[test: a final line of %% alone and a line of a no-break space in an ishikawa
diagram] [test: a final line of %% alone and a line of U+3000 in an ishikawa
diagram] [test: a final line of %% alone and a line of U+2028 in an ishikawa
diagram] [test: a final comment with text and a tab on a line of its own in an
ishikawa diagram] [test: a final comment with text and empty lines in an
ishikawa diagram] [test: a final comment with text and a no-break space on a
line of its own in an ishikawa diagram] [test: a final comment with text and
U+3000 on a line of its own in an ishikawa diagram] [test: a final comment with
text and U+2028 on a line of its own in an ishikawa diagram] [test: a final
comment with text and U+2029 on a line of its own in an ishikawa diagram] [test:
a final comment with text and two spaces after a node in an ishikawa diagram]
[test: a final comment with text and each whitespace character on a line of its
own in an ishikawa diagram] [test: a final comment with text and each whitespace
character after a node in an ishikawa diagram] [test: a final comment with text
and a no-break space after a node in an ishikawa diagram]

Input (escaped):

```json
"ishikawa\nR\n%% c"
```

Output
([final-newline/final-comment-output.mmd](../tests/fixtures/ishikawa/final-newline/final-comment-output.mmd)):

```mmd
ishikawa
  R
  %% c
```

### Markdown fences

The same rules format Mermaid fences after Markdown removes container
indentation; the host supplies fence/list/block-quote indentation. This keeps
diagram depth independent of its Markdown container, including tabs and
zero-width options, while failed parsing declines the payload.

[fixture: ishikawa/markdown-fences/markdown-top-payload] [fixture:
ishikawa/markdown-fences/markdown-list-payload]

For fences the plugin formats, the host strips final-line whitespace, which the
plugin leaves out of every literal too (see
[Trailing whitespace](#trailing-whitespace)), so a literal on the final line
ends the same way in both.

[fixture: ishikawa/markdown-fences/markdown-last-spaces] [fixture:
ishikawa/markdown-fences/markdown-unpadded-payload]

Declined fences are ordinary code to the host, which removes trailing spaces and
tabs from every line.

[test: ishikawa Markdown: declined-nonfinal-trailing-whitespace]

Host output and dedented payload reading are checked separately.

Input (escaped):

```json
"ishikawa R\n  A\n    B"
```

Output
([markdown-fences/markdown-top-payload-output.mmd](../tests/fixtures/ishikawa/markdown-fences/markdown-top-payload-output.mmd)):

```mmd
ishikawa
  R
    A
      B
```

[test: ishikawa Markdown: top-level] [test: ishikawa Markdown: list] [test:
ishikawa Markdown: quote-list-clamped] [test: ishikawa Markdown: zero-width]
[test: ishikawa Markdown: tabs] [test: ishikawa Markdown: directives] [test:
ishikawa Markdown: joined-region] [test: ishikawa Markdown: trailing-whitespace]
[test: ishikawa Markdown: rootless] [test: ishikawa Markdown:
rejected-bare-header] [test: ishikawa Markdown: rejected-second-header] [test:
ishikawa Markdown: spaced-header-directive]

## Rejected inputs

The shared failure path reports a syntax error and leaves rejected standalone
source unformatted, and declines rejected Markdown fences. It repairs neither
headers, delimiters, empty or unclosed frontmatter, nor directives inside
keywords. For example, bare `ishikawa` without a line break still reports a
syntax error. Specified token-boundary divergences remain failures.

[corpus fixture: ishikawa/header-only] [corpus fixture:
ishikawa/header-beta-only] [corpus fixture: ishikawa/detect-semicolon-in-header]
[corpus fixture: ishikawa/header-letter-suffix] [corpus fixture:
ishikawa/header-indented-second] [corpus fixture: ishikawa/directive-in-header]
[corpus fixture: ishikawa/directive-in-beta-header] [corpus fixture:
ishikawa/div-directive-beta-prefix] [corpus fixture: ishikawa/frontmatter-empty]
[corpus fixture: ishikawa/frontmatter-unclosed]
