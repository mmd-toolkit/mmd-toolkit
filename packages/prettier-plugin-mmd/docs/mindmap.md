# Mindmap formatting rules

Japanese version: [mindmap.ja.md](./mindmap.ja.md)

How prettier-plugin-mmd formats a mindmap. Each rule below keeps what mermaid.js
reads from the diagram; where a change would alter it, the text is kept as
written, and the rule says where. Where a rule is the same as in an ER diagram
or a Gantt chart, it says so, and the reason is in their rules.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

With spaces, one configured indentation level is at least one character, even
with `tabWidth: 0`; `useTabs` still supplies a tab. With no character for a
level, a node stands at the column of the root, and every version that counts
rejects the text (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):
there can be only one root. The root uses this configured level. A node whose
siblings and itself have no node below them stands one level below its parent;
each other node keeps its written character difference from the root.

[fixture: mindmap/indentation/tab-width-0] [fixture:
mindmap/indentation/tab-width-0-kept] [fixture:
mindmap/indentation/tab-width-0-leading-directive] [fixture:
mindmap/indentation/tab-width-0-use-tabs]

Where no child of a node has a node below it, the printer puts these children
one level below the node. The line to a child is as thick as the indentation of
the node sets, not as that of the child
([`generateEdges`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/mindmap/mindmapDb.ts#L310-L346)),
and every version that counts draws the two forms the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives them one
level, as for the lines inside a block. All of them move together, since one
moved alone can change which node is the parent of the next. They keep their
widths where one of them stands on a line that starts with a directive, whose
indentation counts the whitespace after the directive.

[fixture: indentation/leaf-children-at-one-level] [fixture:
indentation/leaf-beside-a-directive-kept] [test: mindmap: a child of a root
after a directive, on a line of its own after U+2028]

The printer keeps the width of every other step as written. Above a node that
has children, another width draws differently in some of the versions that
count, which draw the line from that node to a child as thick as its indentation
sets (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: indentation/step-widths-kept] [fixture:
indentation/tree-from-the-indentation] [fixture:
indentation/siblings-after-deeper-nodes]

The indentation of the root is no part of the Db. The root stands one level
deeper than the header, as the statements of every diagram type do, and each
other node whose step is kept stands as many characters deeper than the root as
it was written, so its level does not change.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the level of
the root: the header opens a block with no closing line, and a line inside a
block stands one level deeper, as Prettier prints the lines inside a block. The
indentation written in the input is not kept beyond that.

[fixture: indentation/root-shifted-to-one-level] [fixture:
indentation/root-at-the-first-column] [fixture:
indentation/written-indentation-dropped]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4]

Every whitespace character before a node is one character of its indentation, a
tab, a U+00A0, and a U+3000 included, and only their number counts. The printer
writes the character of the options, a space, or a tab with `useTabs`, and a
step that it keeps has the same number of characters: with `useTabs`, such a
step of n characters is n tabs. This keeps the indentation of every line to one
kind of character, the one that the options say, save the space that stands
after a closed directive in a line that starts with one and a space that is all
that stands between two directives, which are spaces also with `useTabs` (see
[Directives](#directives)).

[fixture: indentation/use-tabs] [fixture: indentation/characters-replaced]

Input
([indentation/step-widths-kept-input.mmd](../tests/fixtures/mindmap/indentation/step-widths-kept-input.mmd)):

```mmd
mindmap
  root((mindmap))
    Origins
      Long history
      ::icon(fa fa-book)
      Popularisation
        British popular psychology author Tony Buzan
    Research
      On effectiveness<br/>and features
      On Automatic creation
        Uses
            Creative techniques
            Strategic planning
            Argument mapping
    Tools
      Pen and paper
      Mermaid
```

Output
([indentation/step-widths-kept-output.mmd](../tests/fixtures/mindmap/indentation/step-widths-kept-output.mmd)):

```mmd
mindmap
  root((mindmap))
    Origins
      Long history
      ::icon(fa fa-book)
      Popularisation
        British popular psychology author Tony Buzan
    Research
      On effectiveness<br/>and features
      On Automatic creation
        Uses
          Creative techniques
          Strategic planning
          Argument mapping
    Tools
      Pen and paper
      Mermaid
```

Input
([indentation/root-shifted-to-one-level-input.mmd](../tests/fixtures/mindmap/indentation/root-shifted-to-one-level-input.mmd)):

```mmd
mindmap
      root((mindmap))
          Origins
             Long history
          Research
```

Output
([indentation/root-shifted-to-one-level-output.mmd](../tests/fixtures/mindmap/indentation/root-shifted-to-one-level-output.mmd)):

```mmd
mindmap
  root((mindmap))
      Origins
        Long history
      Research
```

Input
([indentation/tab-width-4-input.mmd](../tests/fixtures/mindmap/indentation/tab-width-4-input.mmd)):

```mmd
mindmap
  root
    a
      b
```

Output
([indentation/tab-width-4-output.mmd](../tests/fixtures/mindmap/indentation/tab-width-4-output.mmd)):

```mmd
mindmap
    root
      a
          b
```

### Root on header line

The first node, the root, may stand on the line of the header; its indentation
is the whitespace after the header, which is none for `mindmap((x))`. It is
printed on a line of its own, one level deeper than the header, and the nodes
below it are indented from it as [Indentation](#indentation) says;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it, as a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print a statement written on the
line of the header on a line of its own. The one level is that of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) (see
[Indentation](#indentation)).

[fixture: root-on-header-line/moved-to-its-own-line] [fixture:
root-on-header-line/touching-directives-moved-spaced] [fixture:
root-on-header-line/shape-glued-to-the-header] [fixture:
root-on-header-line/text-after-spaces] [fixture:
root-on-header-line/after-a-tab]

A `;` or a directive on the line of the header does not keep the root there: the
keyword `mindmap` holds nothing that the line rule of mermaid.js reads, so the
root moves with its `;` (`mindmap r;` prints `mindmap` and `  r;`). A directive
that is not closed is printed as [Directives](#directives) says, and the lines
that it joins to the root stay as written.

[fixture: root-on-header-line/semicolon] [fixture:
root-on-header-line/semicolon-touching-the-header] [fixture:
root-on-header-line/semicolon-ignored-by-the-line-rule] [fixture:
root-on-header-line/semicolon-and-directive] [fixture:
root-on-header-line/unclosed-directive-in-the-root] [fixture:
root-on-header-line/unclosed-directive-before-a-word] [fixture:
root-on-header-line/unclosed-directive-joining-two-lines] [test: mindmap: U+2028
after an ignored semicolon of a root on the header line]

A `%%` comment line right after a U+2028 or a U+2029 joins the line of the
header to the line after it, and a line joined this way is kept as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)),
also with a `;` or a directive on it. A root on such a line stays there where no
node stands below it, or where the whitespace between the keyword and the root,
as mermaid.js reads it with the comment line removed, is already as wide as the
indentation of the root in the output and formatting does not change that width
(see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)).
Elsewhere it moves to a line of its own like any root on the line of the header:
where it stayed, the nodes below it would not keep their steps beyond it, so
that formatting again would indent them differently or make a text that
mermaid.js rejects. A directive that then stays on the line of the header
touches the keyword: mermaid.js rejects a header line that ends with whitespace
once its directives are left out.

[test: mindmap: a root that a comment line joins to the header line, with no
node below it] [test: mindmap: a root that a comment line joins to the header
line, at the indentation of the root, with a node below it] [test: mindmap: a
root that a comment line joins to the header line, at another indentation, with
a node below it] [test: mindmap: U+2029 and a comment line before a root with a
`;`] [test: mindmap: a directive on the header line before U+2028, a comment
line, and the root] [test: mindmap: U+2028 and a comment line inside the text of
a root on the header line] [test: mindmap: U+2028 and a comment line inside the
text of a root on the header line, with a node below it] [test: mindmap: a root
that a comment line joins to the header line, with an icon] [test: mindmap: a
root that a comment line joins to the header line, at the indentation that a
line with a directive gives it] [test: mindmap: a directive spaced from the
header keyword before U+2028, a comment line, and a root with a node below it]
[test: mindmap: a directive touching the header keyword before U+2028, a comment
line, and a root with a node below it] [test: mindmap: two spaced directives on
the header line before U+2028, a comment line, and a root with a node below it]
[test: mindmap: two directives that touch on the header line before U+2028, a
comment line, and a root with a node below it] [test: mindmap: a directive after
two spaces on the header line before U+2028, a comment line, and a root with a
node below it] [test: mindmap: a directive after one space on the header line
before U+2028, a comment line, and a root with a node below it] [test: mindmap:
a directive after U+00A0 on the header line before U+2028, a comment line, and a
root with a node below it] [test: mindmap: a joined root with no indentation and
a node below it] [test: mindmap: U+2029 and a comment line before a root with a
node below it] [test: mindmap: two comment lines before a joined root with a
node below it] [test: mindmap: a joined root with a `;` and a node below it]
[test: mindmap: a comment line after a joined root with a node below it] [test:
mindmap: an unclosed directive in a joined root with a node below it] [test:
mindmap: an unclosed directive in a joined root with no node below it] [test:
mindmap: a joined root that starts with a `;`, with no node below it]

A `%%` after the text of the root is part of the text, not a comment.

[fixture: root-on-header-line/text-with-percent]

Input
([root-on-header-line/moved-to-its-own-line-input.mmd](../tests/fixtures/mindmap/root-on-header-line/moved-to-its-own-line-input.mmd)):

```mmd
mindmap root((x))
   a
```

Output
([root-on-header-line/moved-to-its-own-line-output.mmd](../tests/fixtures/mindmap/root-on-header-line/moved-to-its-own-line-output.mmd)):

```mmd
mindmap
  root((x))
    a
```

Input
([root-on-header-line/shape-glued-to-the-header-input.mmd](../tests/fixtures/mindmap/root-on-header-line/shape-glued-to-the-header-input.mmd)):

```mmd
mindmap((x))
 a
```

Output
([root-on-header-line/shape-glued-to-the-header-output.mmd](../tests/fixtures/mindmap/root-on-header-line/shape-glued-to-the-header-output.mmd)):

```mmd
mindmap
  ((x))
    a
```

### Decorations

Icon and class lines are printed at the column of the node that they decorate,
as the documentation of mermaid.js writes them.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that column
too: a decoration line is a line inside the block that holds its node, and every
line inside a block stands at the level of the lines around it, whatever it
holds.

[fixture: decorations/at-the-column-of-the-node] [fixture:
decorations/before-and-after-children]

A second class line, or a second icon line, stays along with the first, as
written.

[fixture: decorations/second-class-kept]

The text of an icon and the text of a class are printed without the spaces and
tabs at their ends: `::icon( fa fa-book )` is printed `::icon(fa fa-book)`, and
`::: big red ` is printed `:::big red`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space inside
the parentheses, as Prettier prints `f( a )` as `f(a);`, none between `:::`, a
mark that modifies its node, and the class, as it prints `! a` as `!a`, and none
at the end of a line. mermaid.js keeps these ends in the Db and draws the same
node, except where the CSS of the diagram can read the value of a `class`
attribute (see
[Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same)).
A run of spaces and tabs between two words of either is printed as one space:
`:::big  red` with two spaces is printed `:::big red`. A line that starts with a
directive keeps the runs and the spaces and tabs at the ends, as
[Directives](#directives) says.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between two words of a text that is drawn the same with a run of spaces between
them, as Prettier prints `A   B` in a paragraph of Markdown as `A B`. An icon of
nothing but spaces and tabs is printed as one space, which is the least that
keeps it, since `::icon()` draws another SVG than `::icon( )` in every version
that counts, and mermaid.js reads the same text for any number of spaces and
tabs (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A class of nothing but spaces and tabs is printed `:::` and one space.

[fixture: decorations/word-runs-joined] [fixture:
decorations/whitespace-kept-after-leading-directive] [fixture:
decorations/padding-in-icon-and-class-dropped] [fixture:
decorations/blank-icon-and-class-one-space]

Where the CSS of the diagram can read the value of a `class` attribute, the text
of an icon and the text of a class stay as written, with the runs between their
words, the spaces and tabs at their ends and the text of nothing but spaces and
tabs, since mermaid.js writes them into the attribute (an icon in some of the
versions that count) and CSS can tell them apart (see
[Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read)).
The text of a node and the text of its shape are printed as they are printed
where no such CSS stands.

[fixture: decorations/word-runs-kept-where-css-reads-class] [fixture:
decorations/icon-padding-kept-where-css-reads-class] [fixture:
decorations/icon-tabs-kept-where-css-reads-class] [fixture:
decorations/class-padding-kept-where-css-reads-class] [fixture:
decorations/class-tabs-kept-where-css-reads-class] [fixture:
decorations/blank-icon-kept-where-css-reads-class] [fixture:
decorations/blank-class-kept-where-css-reads-class] [fixture:
decorations/shape-text-padding-kept-where-css-reads-class] [fixture:
decorations/node-and-shape-padding-where-css-reads-class] [fixture:
decorations/class-padding-kept-where-css-reads-class-after-comment-start-in-line-comment]

The whitespace after the closing parenthesis of an icon is dropped.

[fixture: decorations/trailing-whitespace-after-icon-dropped] [fixture:
decorations/trailing-whitespace-after-icon-dropped-where-css-reads-class]

Input
([decorations/at-the-column-of-the-node-input.mmd](../tests/fixtures/mindmap/decorations/at-the-column-of-the-node-input.mmd)):

```mmd
mindmap
  root
      a
  ::icon(fa fa-book)
          :::big
      b
```

Output
([decorations/at-the-column-of-the-node-output.mmd](../tests/fixtures/mindmap/decorations/at-the-column-of-the-node-output.mmd)):

```mmd
mindmap
  root
    a
    ::icon(fa fa-book)
    :::big
    b
```

Input
([decorations/before-and-after-children-input.mmd](../tests/fixtures/mindmap/decorations/before-and-after-children-input.mmd)):

```mmd
mindmap
  root
  ::icon(x)
    a
      b
    ::icon(y)
  :::c
```

Output
([decorations/before-and-after-children-output.mmd](../tests/fixtures/mindmap/decorations/before-and-after-children-output.mmd)):

```mmd
mindmap
  root
  ::icon(x)
    a
      b
      ::icon(y)
      :::c
```

### Node text

The id before a shape is printed without the spaces and tabs at its end, which
take the space before the shape with it: `a (x)` is printed `a(x)`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no whitespace
for spaces and tabs before the `(` of a call or the `[` of an index, as Prettier
prints `f (a)` as `f(a);` and `x [ 0 ];` as `x[0];`, which is the gap between an
id and a shape that opens with `(` or `[`. The Db keeps the whitespace as part
of the id, but the node is drawn the same, except in the two cases below: the id
is not drawn where a shape stands (see
[Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same)).

[fixture: node-text/space-before-a-shape-dropped]

A node keeps one space before its shape where the id and the shape written
together start another unit. A node whose id is `::icon`, in any case, keeps it
before a shape that opens with `(`: `::icon(` starts an icon line, so
`::icon (x)` is a node, and `::icon(x)` the icon `x` of the node above it. A
node whose id is `-` keeps it before a shape that opens with `)`: `-)` is an
opener, so `- )x(` is the node `-` with the shape `)x(`, and `-)x(` is another
shape with no id. A run of spaces and tabs there is printed as that one space.
On a line that holds a comment, a directive, or a line break, the spaces and
tabs between the id and the shape stay as written.

[fixture: node-text/space-before-a-shape-of-an-icon-node-kept] [fixture:
node-text/space-before-a-shape-of-a-root-icon-node-kept] [fixture:
node-text/space-before-a-shape-of-an-icon-node-on-header-line-kept] [fixture:
node-text/space-before-a-shape-of-an-icon-node-at-end-of-text-kept] [fixture:
node-text/space-before-a-shape-of-a-dash-node-kept] [fixture:
node-text/space-before-a-shape-of-a-root-dash-node-kept] [fixture:
node-text/space-before-a-shape-on-a-line-with-a-comment-kept] [fixture:
node-text/space-before-a-shape-on-a-line-with-a-directive-kept] [fixture:
node-text/space-before-a-shape-on-a-line-with-a-line-break-kept]

A `;` between the id and the shape that the line rule of mermaid.js ignores
stays where the rule would ignore another `;` of the line without it. The spaces
and tabs on both sides of it go, as the space before a shape does, since the id
of a node with a shape is not drawn (see
[Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same)):
`style:#a;b ; [x]` is printed `style:#a;b;[x]`. mermaid.js ignores the last `;`
of a line that holds `style:#` (the specification's
[`style` and `classDef` lines](../../spec/docs/common.md#style-and-classdef-lines)),
so `style:#a;b[x]`, the line without that `;`, has the id `style:#ab`.

[fixture: node-text/ignored-semicolon-before-shape-kept] [fixture:
node-text/ignored-semicolon-before-shape-kept-at-end-of-text]

Elsewhere the `;` is left out with the whitespace around it: `style:#a ;[x]` is
printed `style:#a[x]`, the same node. The space and `;` before `[x]` suggest a
break between the id and its shape, although the shape belongs to that id.

[fixture: node-text/ignored-semicolon-before-shape-dropped] [fixture:
node-text/ignored-semicolon-before-shape-dropped-at-end-of-text]

The whitespace inside the text of a node without a shape and at its end stays,
with the whitespace around the directives that end it: `root` followed by three
spaces is not changed. A node text that reaches its maximum width wraps and
draws its runs and the whitespace at its ends, and whether it does depends on
the font, which the formatter does not know, so a short text keeps them too (see
[Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same)).

[fixture: node-text/inner-whitespace-kept] [fixture:
node-text/long-text-run-kept] [fixture: node-text/long-text-runs-kept] [fixture:
node-text/trailing-whitespace-kept] [fixture:
node-text/directives-end-blanks-kept]

A node text holds `]`, `:`, `#`, `"`, `%%`, and `:::` as characters, and a line
that starts with a single `%` is a node text, not a comment.

[fixture: node-text/special-characters] [fixture: node-text/percent-in-text]
[fixture: node-text/keywords-in-text]

Input
([node-text/special-characters-input.mmd](../tests/fixtures/mindmap/node-text/special-characters-input.mmd)):

```mmd
mindmap
  root
    a: b # c
    a]b
    a:::b
    ::x
    -x
```

Output
([node-text/special-characters-output.mmd](../tests/fixtures/mindmap/node-text/special-characters-output.mmd)):

```mmd
mindmap
  root
    a: b # c
    a]b
    a:::b
    ::x
    -x
```

Input
([node-text/space-before-a-shape-dropped-input.mmd](../tests/fixtures/mindmap/node-text/space-before-a-shape-dropped-input.mmd)):

```mmd
mindmap
  root
    a (x)
    b  [y]
```

Output
([node-text/space-before-a-shape-dropped-output.mmd](../tests/fixtures/mindmap/node-text/space-before-a-shape-dropped-output.mmd)):

```mmd
mindmap
  root
    a(x)
    b[y]
```

### Shapes

The opener and the closer of a shape are printed as written because matching
them changes the figure that mermaid.js draws: `b(z]` and `b(z)` are drawn as
different shapes, and the Db has type `4` for the first and type `1` for the
second. The closer need not match the opener: `[text)` is a rectangle and `((x)`
a circle.

[fixture: shapes/openers-and-closers-kept] [fixture:
shapes/mismatched-closers-kept]

A shape may stand alone, without a node text.

[fixture: shapes/shape-alone]

The text of a shape stays as written, with the spaces and tabs at its ends:
`a[ x ]` is not changed, although
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no padding
inside brackets. mermaid.js keeps the padding in the Db and draws it once the
text reaches its maximum width, and whether it does depends on the font, which
the formatter does not know (see
[Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same)).
A tab at the start of the text is drawn otherwise than without it also where the
text is short. A string is a string only right after the opener, so `a[ "x" ]`
has the text `"x"` with its quotes, and `a["x"]` and `a[x]` have the same text,
and a string whose text is plain is printed without its quotes (see
[Quotes](#quotes)). A markdown string, a string that is not plain, and a text
over lines stay as written (a markdown string for the reason that
[Quotes](#quotes) gives). A text of nothing but spaces and tabs is printed as
one space, since every version that counts rejects an empty shape text (`a[]`)
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count))
and draws the same for any number of spaces and tabs (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: shapes/inner-padding-kept] [fixture: shapes/text-and-string-forms]
[fixture: shapes/markdown-string] [fixture: shapes/quote-and-line-padding-kept]
[fixture: shapes/blank-text-one-space]

The whitespace after a shape is dropped.

[fixture: shapes/trailing-whitespace-dropped]

Input
([shapes/mismatched-closers-kept-input.mmd](../tests/fixtures/mindmap/shapes/mismatched-closers-kept-input.mmd)):

```mmd
mindmap
  root((x)
    a[y)
    b(z]
    c)w(
```

Output
([shapes/mismatched-closers-kept-output.mmd](../tests/fixtures/mindmap/shapes/mismatched-closers-kept-output.mmd)):

```mmd
mindmap
  root((x)
    a[y)
    b(z]
    c)w(
```

Input
([shapes/text-and-string-forms-input.mmd](../tests/fixtures/mindmap/shapes/text-and-string-forms-input.mmd)):

```mmd
mindmap
  root
    a[x y]
    b["x y"]
    c[ "x" ]
    d["x"]
```

Output
([shapes/text-and-string-forms-output.mmd](../tests/fixtures/mindmap/shapes/text-and-string-forms-output.mmd)):

```mmd
mindmap
  root
    a[x y]
    b[x y]
    c[ "x" ]
    d[x]
```

### Quotes

The text of a shape in quotes is printed without them, as the examples in the
documentation of mermaid.js write it (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)): `a["x y"]` is
printed `a[x y]`, `c(("x"))` is printed `c((x))`, and `d))"x"((` is printed
`d))x((`. The text keeps its quotes where a text without quotes would end
earlier or be read as a closer or an opener: a text with a `)`, a `]`, a `(`, or
a `}`; a text that starts with a `-` (`a("-x")`, since `(-` opens another shape,
and a `-` before a `)` closes one); a string next to a dash of the dash form
(`f(-"x"-)`, whose closer `-)` follows a string only); a text with padding or a
line break; and an empty string. A string after the opener `(-` loses its
quotes, since mermaid.js reads `f(-x)` as it reads `f(-"x")`. A markdown string
stays as written: removing the quotes from ``a["`z`"]`` changes the drawing in
every version that counts, since the text is then no markdown string (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Directives between the string and the dash change nothing, since mermaid.js
removes them before it reads the text: `f("x"%%{init: {}}%%-)` keeps its quotes,
and `f(-%%{init: {}}%%"y z")` loses them.

[fixture: quotes/labels-without-quotes] [fixture:
quotes/labels-that-need-quotes] [fixture:
quotes/dash-closer-after-a-directive-kept] [fixture:
quotes/dash-opener-string-unquoted]

A text that holds a closed directive loses its quotes as other texts do:
`a["x%%{init: {}}%%y"]` is printed `a[x%%{init: {}}%%y]`. mermaid.js removes the
directives before it reads the text, so the conditions above are those of the
text without them, and the directives stay where they are written. A text that
is a markdown string without them, as ``"%%{init: {}}%%`x`"``, keeps the quotes.

[fixture: directives/inside-a-text] [fixture: directives/texts-that-need-quotes]

Input
([quotes/labels-without-quotes-input.mmd](../tests/fixtures/mindmap/quotes/labels-without-quotes-input.mmd)):

```mmd
mindmap
  root["Root text"]
    a["x y"]
    b("x")
    c(("x"))
    d))"x"((
    e{{"x"}}
    f)"x"(
    g[x]
```

Output
([quotes/labels-without-quotes-output.mmd](../tests/fixtures/mindmap/quotes/labels-without-quotes-output.mmd)):

```mmd
mindmap
  root[Root text]
    a[x y]
    b(x)
    c((x))
    d))x((
    e{{x}}
    f)x(
    g[x]
```

### Multi-line texts

A shape text, a string, a markdown string, and an icon may go over lines. The
lines of a text are printed as written: every version that counts draws a line
break inside it otherwise than a space, the whitespace at the start of the later
lines is part of the text, not an indentation, and a long text draws a space at
its ends, so a line break there is not made one either. The nodes below keep
their steps as the rules above say.

The lines of an icon are printed as one line, its words one space apart, as
`::icon(x`, a line break, and `y)` print `::icon(x y)`: the words are read as a
list of classes, so a line break draws as one space does, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between two words, as for the runs of one line (see
[Decorations](#decorations)). An icon stays as written where it holds `%%`,
whose line would become classes of the icon, U+2028, or U+2029, where joining
the lines would change which `;` mermaid.js ignores (`::icon(style:#x`, a line
break, and `;y)`), where a comment or a directive follows its `)`, and where the
CSS of the diagram can read the `class` attribute in a version that writes the
icon there (see
[Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read)).

[fixture: multi-line-texts/shape-text] [fixture: multi-line-texts/string]
[fixture: multi-line-texts/markdown-string] [fixture: multi-line-texts/icon]
[fixture: multi-line-texts/rest-of-the-tree-shifted] [fixture:
multi-line-texts/icon-semicolon-kept] [fixture:
multi-line-texts/icon-uppercase-keyword] [fixture:
multi-line-texts/icon-percent-signs-kept] [fixture:
multi-line-texts/icon-before-a-comment-kept] [fixture:
multi-line-texts/icon-before-a-directive-kept] [fixture:
multi-line-texts/icon-kept-where-css-reads-class] [test: mindmap: U+2028 in an
icon over lines] [test: mindmap: U+2029 in an icon over lines]

Input
([multi-line-texts/shape-text-input.mmd](../tests/fixtures/mindmap/multi-line-texts/shape-text-input.mmd)):

```mmd
mindmap
  root
    a[x
 y]
    b
```

Output
([multi-line-texts/shape-text-output.mmd](../tests/fixtures/mindmap/multi-line-texts/shape-text-output.mmd)):

```mmd
mindmap
  root
    a[x
 y]
    b
```

Input
([multi-line-texts/rest-of-the-tree-shifted-input.mmd](../tests/fixtures/mindmap/multi-line-texts/rest-of-the-tree-shifted-input.mmd)):

```mmd
mindmap
      root[x
  y]
          a[p
   q]
```

Output
([multi-line-texts/rest-of-the-tree-shifted-output.mmd](../tests/fixtures/mindmap/multi-line-texts/rest-of-the-tree-shifted-output.mmd)):

```mmd
mindmap
  root[x
  y]
    a[p
   q]
```

### Blank lines

Runs of empty lines become one empty line, and empty lines at the start and the
end of the body are dropped.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and
the end of a file or of a block. Prettier drops blank lines at the start of
JavaScript, CSS, YAML, and Markdown, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) also drops empty
lines at the start of a mindmap, before its header.

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]
[fixture: blank-lines/before-a-comment] [fixture:
blank-lines/around-comment-lines-and-directives]

mermaid.js rejects some inputs that this specification accepts, as its lexer
reads a diagram comment together with the whitespace before it (known divergence
`blank-line-after-header-or-comments`): an empty line after the header, and an
empty line after a diagram comment in the places that the divergence lists. The
printer does not repair the second kind. The empty lines after the header are
dropped, like the whitespace at the end of the header line, because keeping an
empty line directly after the header is rejected in every version that counts
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: blank-lines/after-the-header-dropped] [fixture:
blank-lines/header-trailing-whitespace-dropped] [fixture:
blank-lines/whitespace-line-dropped-at-the-start]

An empty line after a diagram comment between nodes, or after the comments that
follow the header, stays, as one, and mermaid.js rejects the output as it
rejects the input.

[fixture: blank-lines/after-two-comments-after-the-header] [fixture:
blank-lines/after-a-comment-between-nodes-kept] [fixture:
blank-lines/after-a-comment-between-nodes-collapsed] [fixture:
blank-lines/after-a-trailing-comment-kept]

Where mermaid.js accepts the empty line, it accepts the output.

[fixture: blank-lines/after-one-comment-after-the-header] [fixture:
blank-lines/after-two-comments-between-nodes]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/mindmap/blank-lines/collapsed-input.mmd)):

```mmd
mindmap
  root


    a



    b
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/mindmap/blank-lines/collapsed-output.mmd)):

```mmd
mindmap
  root

    a

    b
```

Input
([blank-lines/after-the-header-dropped-input.mmd](../tests/fixtures/mindmap/blank-lines/after-the-header-dropped-input.mmd)):

```mmd
mindmap

  root
    a
```

Output
([blank-lines/after-the-header-dropped-output.mmd](../tests/fixtures/mindmap/blank-lines/after-the-header-dropped-output.mmd)):

```mmd
mindmap
  root
    a
```

Input
([blank-lines/after-a-comment-between-nodes-kept-input.mmd](../tests/fixtures/mindmap/blank-lines/after-a-comment-between-nodes-kept-input.mmd)):

```mmd
mindmap
  root
    a
%%

    b
```

Output
([blank-lines/after-a-comment-between-nodes-kept-output.mmd](../tests/fixtures/mindmap/blank-lines/after-a-comment-between-nodes-kept-output.mmd)):

```mmd
mindmap
  root
    a
    %%

    b
```

### Comments

A comment line, a line `%%` alone, and a line `%%{ }%%` stand at the level of
the line after them, and at the end of the body at that of the last line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment line
inside a block at the level of the lines around it, as Prettier prints the lines
inside a block. Their text and mark are kept as written.

[fixture: comments/lines-at-the-level-of-the-next-line] [fixture:
comments/at-the-end] [fixture: comments/bare-and-brace-lines] [fixture:
comments/only-comments]

A comment line before the header stands at the first column. The first column
reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-the-header]

A comment after the header, a shape, or an icon stays on its line. A run of
spaces and tabs before it becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.

[fixture: comments/after-the-header] [fixture:
comments/after-the-header-touching] [fixture: comments/after-a-shape] [fixture:
comments/after-an-icon] [fixture: comments/inline-gap-run-before-comment]

After a node text and inside a class, `%%` is a character of the text.

[fixture: comments/in-text-is-text] [fixture: comments/single-percent-is-text]

Input
([comments/lines-at-the-level-of-the-next-line-input.mmd](../tests/fixtures/mindmap/comments/lines-at-the-level-of-the-next-line-input.mmd)):

```mmd
mindmap
%% c1
  root
          %% c2
    a
 %% c3
      ::icon(x)
```

Output
([comments/lines-at-the-level-of-the-next-line-output.mmd](../tests/fixtures/mindmap/comments/lines-at-the-level-of-the-next-line-output.mmd)):

```mmd
mindmap
  %% c1
  root
    %% c2
    a
    %% c3
    ::icon(x)
```

Input
([comments/after-a-shape-input.mmd](../tests/fixtures/mindmap/comments/after-a-shape-input.mmd)):

```mmd
mindmap
  root
    a[x] %% c
    b[y]%% d
    c((z))   %%  e
```

Output
([comments/after-a-shape-output.mmd](../tests/fixtures/mindmap/comments/after-a-shape-output.mmd)):

```mmd
mindmap
  root
    a[x] %% c
    b[y] %% d
    c((z)) %%  e
```

### Directives

A directive on a line of its own stands at the level of the line after it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts it there, as
every line inside a block stands at the level of the lines around it, whatever
it holds. A directive on a line with a shape, an icon, or a class keeps whether
whitespace is written on each side of it: where it is, one space stands there,
and where it touches, it keeps touching. A directive that ends the line has one
space before it also where it touches, except at the places that
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
names, such as after a class that the CSS of the diagram can read, and one at
the start of the text of an icon has one space after it, as said below. A
directive right after the opener of a shape or right before its closer is no
unit of the line but takes part in the text of the shape, and the paragraph on
it below says what stays there. The directives that end the text of a shape, of
an icon, or of a class are printed with one space before each that has spaces or
tabs before it, and the spaces and tabs after the last one are left out,
whatever the spaces and tabs at the end of the line (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
A directive is a mark of the kind of a block comment, and Prettier prints a
block comment that follows something on its line with one space before it and
with nothing after the last one at the end of the line (`x = 1;   /* c */   ` is
printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before each directive that has spaces or tabs before it, and removes the spaces
and tabs after the last one. mermaid.js rejects a directive that a U+2028 or a
U+2029 cuts everywhere in a mindmap but after a character of the text of a shape
(`a[t %%{init: {`, a U+2028, and `}}%% u]` are not changed, and neither are the
spaces inside `a[  t %%{init: {`, a U+2028, and `}}%% u  ]`, since the text of a
shape stays as written, see [Shapes](#shapes)) and on a class line. There the
spaces and tabs before the first directive become one space and those that end
the line are left out, since they are only whitespace of the `class` attribute:
`:::c`, two spaces, `%%{init: {`, a U+2028, `}}%%`, and two spaces print
`:::c %%{init: {`, a U+2028, and `}}%%`. After a shape or an icon, a whitespace
character that is no space or tab (U+000B, U+000C, a no-break space, U+1680,
U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F, U+3000, or U+FEFF) after the
last directive is left out too, and before the first directive it is printed as
one space (`a[t]`, a no-break space, and `%%{x}%%` print `a[t] %%{x}%%`, and so
do `::icon(fa)`, a U+2003, and `%%{x}%%`); a no-break space there is printed as
a space because it looks like one and a reader cannot see that it is another
character. After a class, such a character after the last directive, and a `%%`
after a directive, stay as written, while the spaces and tabs that end the line
are left out: `:::c`, `%%{x}%%`, U+3000, and two spaces print without the two
spaces, and `:::c`, two spaces, `%%{x}%%`, two spaces, `%% c`, and two spaces
print `:::c %%{x}%% %% c`. The U+3000 stays because the text of the node holds
it, and with a space in its place every version that counts draws another figure
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where a directive stands between two words of a class, the spaces and tabs that
end the line are dropped, as after a class without a directive: `:::c`,
`%%{x}%%`, `d`, and two spaces print `:::c %%{x}%% d`. A node without a shape,
the root included, stays as written whole (see [Node text](#node-text)): `a`,
two spaces, `%%{x}%%`, and two spaces are not changed, and neither is `a`,
`%%{x}%%`, U+3000, and two spaces. After a shape, a run before a directive
becomes one space, for the same reason. A run before a comment after the last
directive becomes one space too.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Thus `a[t]  %%{x}%%  %% c` is
printed `a[t] %%{x}%% %% c`.

A node without a shape, the root included, stays as written also where a
directive of its line holds a line break, a `;`, a U+2028, or a U+2029. A node
text long enough to wrap is drawn otherwise with the spaces and tabs after the
last directive than without them, and, with them, otherwise with a run of spaces
before a directive than with one space, in some of the versions that count; a
tab after the last directive does so in more of them, and the others draw the
forms the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

A comment that touches the last directive has one space before it too:
`a[t] %%{x}%%%% c` prints `a[t] %%{x}%% %% c`.

[fixture: decorations/class-directive-between-words-end-blanks-dropped]
[fixture: shapes/directives-end-blanks-dropped] [fixture:
decorations/directives-end-blanks-dropped] [fixture: directives/kept] [fixture:
directives/between-nodes] [fixture: directives/before-the-header] [fixture:
directives/after-the-header-on-the-same-line] [fixture:
directives/after-the-header-touching] [fixture: directives/after-a-shape] [test:
U+2003 after the directive that follows a shape of a mindmap node] [test: a
no-break space after the directive that follows an icon of a mindmap node]
[test: U+2003 after the directive of a bare mindmap node] [test: U+2002 after
the directive of a bare mindmap node] [test: U+2028 after the directive of a
bare mindmap node] [test: a no-break space after the directive of the root text
of a mindmap] [test: a comment and spaces after the directive of a bare mindmap
node] [test: a comment and spaces after the directive that follows a shape of a
mindmap node] [test: U+3000 after the directive that follows a shape of a
mindmap node] [test: U+3000 between two directives of a bare mindmap node]
[test: text between two directives of a bare mindmap node, with spaces at the
end] [test: U+3000 after the directive of a bare mindmap node with ::: in its
text] [test: U+3000 and spaces after the directive of a bare mindmap node with
::: in its text] [test: U+3000 between two directives of a bare mindmap node
with ::: in its text] [test: U+3000 after the directive of a mindmap node with a
class] [test: U+3000 and spaces after the directive of a mindmap node with a
class] [test: U+3000 between two directives of a mindmap node with a class]
[test: a whitespace character that is no space or tab after the directive that
follows a shape of a mindmap node] [test: a whitespace character that is no
space or tab after the directive that follows an icon of a mindmap node] [test:
a whitespace character that is no space or tab after the directive of a bare
mindmap node, a class, and the root text] [test: a comment that touches the
directive that follows a shape of a mindmap node] [test: a whitespace character
that is no space or tab before the directive that follows a shape or an icon of
a mindmap node] [test: a whitespace character that is no space or tab before the
directive of a bare mindmap node and of the root text] [test: a directive that
holds a U+2028 on a class line of a mindmap node] [test: a directive that holds
a U+2029 on a class line of a mindmap node] [test: a directive that holds a
U+2028 in the text of a shape of a mindmap node] [test: a directive that holds a
U+2029 in the text of a shape of a mindmap node] [test: U+3000, spaces, and
U+2028 after the directive of a class line] [test: U+3000, spaces, and U+2029
after the directive of a class line] [test: %% text, spaces, and U+2028 after
the directive of a class line] [test: spaces and U+2028 after a directive cut by
U+2028 on a class line] [test: spaces and U+2028 that end the text after the
directive of a class line] [test: U+2028 before the spaces after the directive
of a class line] [test: spaces, U+2028, and a comment after the directive of a
class line] [fixture:
directives/line-end-class-line-text-after-a-directive-trimmed] [fixture:
directives/line-end-class-line-semicolon-before-a-directive-spaced]

A directive between two units stays where it is, and a directive inside a text
is part of the text.

[fixture: directives/between-units] [fixture: directives/inside-a-text]

A directive at the start of the text of an icon has one space before the word
that touches it (`::icon(%%{init: {}}%%x)` prints `::icon(%%{init: {}}%% x)`),
as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints `x = [/*c*/1];` as `x = [/*c*/ 1];`. Where the CSS of the diagram can
read the class text, the line stays as written (see
[Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read)).

[fixture: directives/directive-at-the-start-of-an-icon-spaced] [fixture:
directives/directive-at-the-start-of-an-icon-with-a-run-spaced]

A directive right after the opener of a shape, or right before its closer, stays
touching the bare text of the shape, and the spaces and tabs between them stay
as written, a run of spaces and a tab included. The same holds for two
directives in a row: the spaces and tabs between them and between the last of
them and the text stay too. mermaid.js removes a directive before it reads the
text, so those spaces and tabs are spaces and tabs at the start or at the end of
the text of the shape.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) would give one space
between the directive and the text, as Prettier prints `x = [/*c*/1];` as
`x = [/*c*/ 1];` and `x = [1  /*c*/];` as `x = [1 /*c*/];`, but in some of the
versions that count a text long enough to wrap is drawn otherwise with a run of
spaces or a tab than with one space, and otherwise where the directive touches
it than with one space between them. Whether a text reaches the width depends on
the font, which the formatter does not know, so a short text keeps them too (see
[Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: directives/shape-text-directive-touching-kept] [fixture:
directives/shape-text-directive-run-kept] [fixture:
directives/shape-text-directive-short-kept] [fixture:
directives/shape-text-directive-other-shapes-kept] [fixture:
directives/shape-text-directive-tab-kept] [fixture:
directives/shape-text-two-directives-kept] [fixture:
directives/shape-text-directive-multiline-kept] [fixture:
directives/shape-text-directive-semicolon-kept] [fixture:
directives/shape-text-directives-touching-each-other-kept] [test: U+00A0 before
the directive that closes the shape of a mindmap shape text] [test: U+00A0 after
the directive that opens the shape of a mindmap shape text] [test: U+2028 before
the directive that closes the shape of a mindmap shape text] [test: U+2028 after
the directive that opens the shape of a mindmap shape text] [test: U+2029 before
the directive that closes the shape of a mindmap shape text] [test: U+2029 after
the directive that opens the shape of a mindmap shape text]

A directive that is not closed is kept as written, with the text that goes on
its line. Only the whitespace that it takes after a word argument at the end of
a line is left out. An argument that starts with a word character ends with that
word, also on the next line, and the directive takes the whitespace after it,
line breaks included, so the text after it goes on the line of the directive
(see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
a line `    %%{x`, a line `y`, and a line `    b` keep the node `b`, with the
whitespace before the directive as its indentation. Any other argument, as in
`%%{init: {`, runs to the next U+2028 or U+2029, which the directive takes as
whitespace, so that the text after it goes on the line of the directive, or else
to the end of the text, and the directive then takes the rest of the text.

[fixture: directives/unclosed] [fixture: directives/unclosed-after-a-node]
[fixture: directives/unclosed-takes-the-next-word] [test: mindmap: U+2028 after
the free-text argument of a directive that is not closed, before two lines]
[test: mindmap: U+2029 after the free-text argument of a directive that is not
closed, before two lines]

In a line that starts with a directive, one space stands after each closed
directive before the text, also where the directive touched what follows it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives beside a block
comment. The line is printed as written from the text, and the printer decides
the whitespace before the first directive, so that the node has as many
characters of indentation as the level of its step requires. Where the spaces
after the directives are more than that, the whole tree stands deeper. The
indentation of an icon or a class line is no part of the Db, so such a line
starts at the first column there and moves no node.

[fixture: directives/before-a-node-on-its-line] [fixture:
directives/before-a-node-after-spaces] [fixture: directives/before-the-root]
[fixture: directives/icon-line-after-a-directive-shifts-no-node] [fixture:
directives/before-a-node-that-starts-with-a-semicolon] [test: mindmap: an icon
line after more directives than its node has indentation]

mermaid.js reads the line without its directives, so the whitespace after each
directive before the text is indentation too, as
[Whitespace characters](#whitespace-characters) says of the whitespace before a
node and as [Directives](./kanban.md#directives) of a kanban board does. The
space after a closed directive is one character of that indentation, whatever
whitespace was written there: `%%{x}%%`, a no-break space, and `A  b` are
printed `%%{x}%% A  b`, also with `useTabs`.

[fixture: directives/whitespace-after-as-indentation-use-tabs] [test: a tab
after a directive at the start of the text of a mindmap node] [test: a no-break
space after a directive at the start of the text of a mindmap node] [test: a
U+2028 after a directive at the start of the text of a mindmap node] [test: a
U+2029 after a directive at the start of the text of a mindmap node] [test: a
no-break space after a directive before the root of a mindmap on the header
line] [test: a tab after a directive at the start of an icon line of a mindmap]
[test: a no-break space after a directive at the start of a class line of a
mindmap] [test: no-break spaces after two directives at the start of the text of
a mindmap node] [test: a no-break space after two touching directives at the
start of the text of a mindmap node] [test: the other whitespace characters that
are like a no-break space after a directive at the start of the text of a
mindmap node]

A root written after a directive on the line of the header is printed the same
way: it goes to a line of its own (see
[Root on header line](#root-on-header-line)).

[fixture: directives/root-on-header-line-spaced] [fixture:
directives/root-on-header-line-touching] [fixture:
directives/root-on-header-line-wide-space] [fixture:
directives/root-on-header-line-keyword-touching] [fixture:
directives/root-on-header-line-two] [fixture:
directives/root-on-header-line-unclosed] [fixture:
directives/root-on-header-line-comment]

Input
([directives/between-nodes-input.mmd](../tests/fixtures/mindmap/directives/between-nodes-input.mmd)):

```mmd
mindmap
  root
      %%{wrap}%%
    a
          %%{init: {}}%%
    b
```

Output
([directives/between-nodes-output.mmd](../tests/fixtures/mindmap/directives/between-nodes-output.mmd)):

```mmd
mindmap
  root
    %%{wrap}%%
    a
    %%{init: {}}%%
    b
```

Input
([directives/before-a-node-on-its-line-input.mmd](../tests/fixtures/mindmap/directives/before-a-node-on-its-line-input.mmd)):

```mmd
mindmap
root
 %%{init: {}}%% a
```

Output
([directives/before-a-node-on-its-line-output.mmd](../tests/fixtures/mindmap/directives/before-a-node-on-its-line-output.mmd)):

```mmd
mindmap
  root
   %%{init: {}}%% a
```

The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says.

[fixture: directives/directive-star-interior-moved]

### Keyword case

`::icon(` is printed in lower case, as the examples in the documentation of
mermaid.js write it (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
The header is detected in lower case only.

[fixture: keyword-case/icon-keyword]

Input
([keyword-case/icon-keyword-input.mmd](../tests/fixtures/mindmap/keyword-case/icon-keyword-input.mmd)):

```mmd
mindmap
  root
  ::ICON(x)
  ::Icon(y)
```

Output
([keyword-case/icon-keyword-output.mmd](../tests/fixtures/mindmap/keyword-case/icon-keyword-output.mmd)):

```mmd
mindmap
  root
  ::icon(x)
  ::icon(y)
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
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/mindmap/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    theme:   dark
---
mindmap
  root
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/mindmap/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  theme: dark
---
mindmap
  root
```

### Line separators

A diagram comment of a mindmap ends at a U+2028 or a U+2029, and the text after
it is a new line whose indentation starts with that character. The printer
writes a line break there, and the line after it is indented with the separator
counted as one character. An editor can show such a separator as a wider gap, as
a mark, or as nothing, so that a reader does not see where the comment ends.
Printed with a line break, the text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
mermaid.js reads a line break there where it accepts the text with the
separator. mermaid.js rejects some of the texts with a comment or a blank line
there, as written or as printed; the known divergence
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.md)
defines which. In a node text, a shape text, and an icon, U+2028 and U+2029 are
characters of the text and stay. A U+2028 inside the text of a node of a mindmap
stays as written: leaving it out changes the drawing, and replacing it with a
space changes the name of the text in the accessibility tree, in every version
that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The examples are written as strings, in which `\u2028` is U+2028 and `\n` is a
line break.

[test: U+2028 after a comment on the header line] [test: U+2028 after a comment
after a shape] [test: U+2028 before a line feed after a comment after a shape]
[test: U+2028 after a comment after an icon] [test: U+2028 after a bare comment
between nodes] [test: U+2028 inside a node text] [test: U+2029 inside a shape
text] [test: U+2028 inside an icon] [test: U+2028 after the header] [test:
mindmap: a U+2028 inside the text of a node]

A `;` beside the separator changes none of this. The `;` that the line rule
ignores stays at the end of the comment. It stands after the `%%` as the rest of
the comment does, and mermaid.js reads it no more than the rest, so leaving it
out would change only what a reader finds in the comment, which reads better
whole (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
A `;` in the text of the node after the separator stays, also after an icon: it
is a character of a text, which [rule 3](./printed-form.md#3-a-spelling) keeps
as written. A wide indentation after the separator is written again at the width
of its step, and with a tab width of 0 or with tabs the line is indented as any
other.

[test: mindmap: selected-comment-ls-kept] [test: mindmap:
comment-ps-semicolon-after] [test: mindmap: comment-ls-semicolon-both] [test:
mindmap: icon-comment-ps-kept] [test: mindmap: selected-comment-ps-wide] [test:
mindmap: selected-comment-ls-zero] [test: mindmap: icon-comment-ls-tabs]

A node on either side of the separator is printed as its printed line alone
decides. A `;` or a directive elsewhere on the line of the source keeps nothing
of it as written where the printed line holds no `;` outside a closed directive,
starts with no directive, and holds no line feed that a comment region or a
directive removes. The other rules then say which of its quotes, spaces, and
line separators are left out and which stay. `mindmap`, then
`R[x] %% style:#x;`, U+2028, and ` a["y"]` with U+2028 after it, prints `a[y]`
on a line after the comment.

[test: mindmap: quoted-text-after-ignored-semicolon-ls] [test: mindmap:
quoted-text-before-ps-and-semicolon-line] [test: mindmap:
quoted-text-after-directive-line-ls] [test: mindmap:
quoted-text-beside-closed-directive-semicolon] [test: mindmap:
quoted-text-kept-by-semicolon-after-ls] [test: mindmap:
quoted-text-kept-by-directive-after-ls] [test: mindmap:
line-end-ls-after-a-split] [test: mindmap: line-end-ps-after-a-split] [test:
mindmap: quoted-text-line-end-after-a-split] [test: mindmap:
icon-line-end-after-a-split] [test: mindmap:
line-end-kept-by-semicolon-after-a-split] [test: mindmap:
shape-padding-after-a-directive-line] [test: mindmap:
quoted-text-before-a-joining-region] [test: mindmap:
icon-words-before-a-directive-line] [test: mindmap:
comment-space-before-a-directive-line] [test: mindmap:
padded-quoted-text-after-a-split] [test: mindmap:
shapeless-text-separator-after-a-split]

A directive at the start of the line after the separator is the directive of a
line like any other (see [Directives](#directives)): the line is printed as
[Directives](#directives) says of a line that starts with one. The separator and
the space after the directive are characters of the indentation of the node, and
the directive is not, so the whitespace before the directive makes up what the
step requires beyond the space after it, and the separator itself is written as
the line break. `R[x] %% c`, U+2028, and `%%{init: {}}%% C` print `C` with 4
characters of indentation, 3 before the directive and 1 after it, since `R` has
2 and the step is 2. It makes no difference whether whitespace stands between
the separator and the directive or between the directive and the text, whether
the text touches the directive, whether a second directive, an icon, a class, or
a `;` that the line rule ignores is there, how deep the line is, and which
options are set. A separator after the comment of such a node starts the next
line in the same way, and the lines after it are indented as before.

[test: U+2028 before a directive that starts the line] [test: U+2029 before a
directive that touches the text] [test: U+2028 and whitespace before and after a
directive] [test: U+2028 before two directives] [test: U+2028 before a directive
and an icon] [test: U+2028 before a directive and a class] [test: U+2028 before
a directive in a deeper line] [test: U+2028 after a selected semicolon before a
directive] [test: U+2028 before a directive with a tab width of 0] [test: U+2028
before a directive with tabs] [test: U+2028 and U+2029 before two directives in
two lines] [test: U+2028 before a directive and a sibling]

mermaid.js removes a comment line that follows the separator, with the
whitespace and the directives before it, and the line of the node goes on after
it (common.md, Comment), so what the comment line holds is no part of the
indentation of the node. A directive after the comment line starts the line of
the node, as above, and the comment line, with the directives before it, stands
on a line of its own at the level of the node (see [Comments](#comments)).

[test: U+2028 before a comment line and a directive] [test: U+2028 before a
comment line and an indented directive] [test: U+2028 before a directive, a
comment line, and a directive] [test: U+2028 before two comment lines and a
directive]

A directive line of its own, or an empty line, after the separator is a blank
line that follows a comment, and it stands as such lines do elsewhere: the
directive at the level of the line after it (see [Directives](#directives)) and
the empty line as one empty line (see [Blank lines](#blank-lines)). Prettier
keeps a written blank line between two items and collapses a longer run to one,
so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one empty
line between the diagram comment ended by the separator and the following node.
mermaid.js rejects both placings (known divergence
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.md)),
and the printer does not repair that.

[test: U+2028 before a directive line of its own] [test: U+2028 before an empty
line]

### Whitespace characters

U+00A0, U+3000, and U+FEFF are whitespace to the lexer. Before a node, also
after a directive that starts its line, each is one character of the
indentation, and the printer writes the character of the options in its place,
as [Indentation](#indentation) says (between two directives, as
[Directives](#directives) says); after a shape they are dropped, and before a
comment a space stands for them; in a node text and a shape text they are
characters of the text and stay. A no-break space (U+00A0) inside the text of a
node of a mindmap stays as written: leaving it out changes the drawing, and
replacing it with a space changes the name of the text in the accessibility
tree, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The examples are written as strings, in which `\u00a0` is U+00A0, `\u3000` is
U+3000, and `\ufeff` is U+FEFF.

[test: U+00A0 in the indentation] [test: U+3000 in the indentation] [test:
U+FEFF in the indentation] [test: U+00A0 after the header] [test: U+00A0 inside
a node text] [test: U+00A0 inside a shape text] [test: U+00A0 and U+3000 after a
shape] [test: U+00A0 before a comment after a shape] [test: mindmap: a no-break
space inside the text of a node]

Where only whitespace follows the shape of a node or an icon on its line, that
whitespace is dropped, U+2028 and U+2029 among it, and the line is formatted as
the line without it: `a (x)` followed by a U+2028 or a no-break space is printed
`a(x)`, and `::icon( fa )` followed by one is printed `::icon(fa)`. After a
class, U+2028 and U+2029 are dropped too. Spaces and tabs follow the rules for
[Decorations](#decorations). Other whitespace characters, such as a no-break
space, are part of the class name and stay. A comment line that starts after the
U+2028 or the U+2029 is printed on a line of its own, and the line before it is
formatted as without it: `a (x)`, a U+2028, and `%% c` print `a(x)` and, on the
next line, `%% c`.

[test: U+2028 after a shape with a space before it] [test: U+2029 after a shape
with a space before it] [test: U+00A0 after a shape with a space before it]
[test: U+2028 after a shape at the end of the text] [test: U+2028 after a shape
of an icon node] [test: U+2028 after a padded icon] [test: U+2028 after a padded
class] [test: U+2028 after a blank shape] [test: U+2028 after a directive after
a shape] [test: U+2028 after an ignored semicolon after a shape] [test: U+00A0
at the end of a mindmap class name] [test: U+3000 at the end of a mindmap class
name] [test: U+2028 between a shape and a comment] [test: U+2029 between a shape
and a comment] [test: U+2028 and spaces between a shape and a comment] [test:
U+2028 between a blank shape and a comment] [test: U+2028 between an icon and a
comment] [test: U+2028 between a class and a comment] [test: U+2028 between a
shape and a comment that starts with a directive] [test: U+2028 between a shape
and a directive] [test: a shape and a comment without a separator]
