# Agentflow formatting rules

Japanese version: [agentflow.ja.md](./agentflow.ja.md)

These rules format `agentflow-beta` from its written AST. They keep the
specified reading, occurrence order and embedded source. These swaps change the
drawing:

- swapping two top-level node statements
- swapping two top-level link statements
- swapping two top-level `flow` blocks
- swapping two top-level `global` blocks
- swapping two top-level `connector` declarations
- swapping two top-level `class` assignments
- swapping two top-level `linkStyle` statements with link numbers
- swapping two top-level `linkStyle default` statements

Swapping two top-level `style` statements that set the same property of one
node, or two top-level `classDef` statements of one class that set the same
property, changes the drawing. Swapping two `accTitle` lines, two `accDescr`
lines, or two `accDescr` blocks changes the accessible text. Shared flowchart
rules are linked with their reasons; the differences below belong to Agentflow.
Inputs are shown as escaped JSON strings so missing final newlines and padding
stay visible. Output blocks copy the fixed fixtures. Unicode/control cases use
escaped test strings.

[fixture: single-space-gaps/same-property-style-statements] [fixture:
single-space-gaps/same-property-classdef-statements]

Formatting is not syntax repair: parser failures report `SyntaxError`, and
Markdown declines their payload to its host. Accepted divergences follow their
specified reading under
[Inputs read differently](./compatibility.md#inputs-read-differently-from-mermaidjs).
All corpus inputs, including rejections and divergences, run through the corpus
test. For example, `"Agentflow-beta TB\nA\n"` is rejected rather than having its
header repaired.

[corpus fixture: agentflow/header-upper]

Of the specified divergences, Agentflow has six: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, embedded-data-opaque,
html-tag-in-frontmatter, bare-percent-line-before-header and
tokenless-empty-forms. A comment that takes the character before it or the line
breaks after it, the blank-line pairing and the C4 detection do not apply, a C4
word in Agentflow text stays Agentflow text, and the reserved word `click` does
not apply either. The formatter never asks mermaid.js while printing and never
reverts a result because mermaid.js reads it differently: formatting is not
syntax repair, and the specification already defines the exceptional readings.

## Rules

### Header

The header stands at column one, so it is easy to find. Unlike the header of a
flowchart, a header direction `TD` is printed `TB`, the direction that the
examples in the documentation of mermaid.js use (10 times, and `TD` never; see
[The direction of a header or a `direction` statement](./compatibility.md#the-direction-of-a-header-or-a-direction-statement)):
the diagram type is later than the version of mermaid.js that made `TD` behave
as `TB`, so every version that counts and reads it draws the two the same (see
[Versions of mermaid.js that count](./compatibility.md#versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Agentflow accepts only exact lower-case `agentflow-beta`. An absent direction is
printed as `TB`, which the examples write 10 times and never leave out, and a
symbol as the word it stands for (`<` as `RL`, `>` as `LR`, `^` as `BT`, `v` as
`TB`), since the examples write words only. A direction that stands after a
directive which follows the header is printed like any other (`TD` as `TB`, and
`agentflow-beta%%{init: {}}%% TD` as `agentflow-beta %%{init: {}}%% TB`), and
next-line LR remains a vertex. Ordinary header followers move into the body;
directive attachment follows Directives. A directive that ends the header line
has one space before it (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)).

[fixture: header/header-column] [fixture: header/header-direction-spelling]
[fixture: header/header-inline-separated] [fixture:
header/header-next-line-direction] [fixture: header/header-symbol] [fixture:
header/header-symbol-v] [fixture:
header/header-direction-spelling-after-directive] [fixture:
header/header-directive-touching-absent-direction]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between the header keyword and a symbol direction, as Prettier
prints `return  x` as `return x;`: `agentflow-beta<` is printed
`agentflow-beta RL`.

[fixture: header/header-symbol-touching-spaced] [test: agentflow: U+2028 between
the header keyword and its direction]

Input (escaped): `"agentflow-beta"`.

[fixture: header/header-only]

Output
([header/header-only-output.mmd](../tests/fixtures/agentflow/header/header-only-output.mmd)):

```mmd
agentflow-beta TB
```

### Indentation

Indentation is set from the AST, while authored columns do not determine
membership. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
statements after the header one configured step below the header, as Prettier
prints the lines inside a block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
inside each flow/global one configured step below its opener and end at the
level of its opener, as Prettier prints the lines inside a block. Give
connectors no body. `useTabs` uses one tab per level. Agentflow uses the shared
significant indentation width: even with `tabWidth: 0`, each body step is at
least one space. Indented lines such as `accTitle: direction LR` are direction
statements; moving them to column one changes the accessible text, with either
layout (see [Accessibility](#accessibility)). Style-prefixed direction lines
keep their indentation: `style A fill:red direction LR` at column one is
rejected, with either layout (see [Direction](#direction)). Non-direction lines
whose reading depends on their columns keep their written indentation under
Direction.

[fixture: indentation/indent-direction-unsafe] [fixture:
indentation/indent-nested] [fixture: indentation/indent-tabs] [fixture:
indentation/indent-zero]

Input (escaped): `"agentflow-beta TB\nflow F\nA\nend"`.

[fixture: indentation/indent-four]

Output
([indentation/indent-four-output.mmd](../tests/fixtures/agentflow/indentation/indent-four-output.mmd)):

```mmd
agentflow-beta TB
    flow F
        A
    end
```

### Containers

Reuse flowchart [Indentation](./flowchart.md#indentation) and
[Statements one per line](./flowchart.md#statements-one-per-line): an opening,
body and closing line, as in the other diagram types. Keep named and unnamed
flows, globals, empty and mixed nested bodies, and statement order. These swaps
inside one `flow` change the drawing:

- swapping two node statements
- swapping two link statements
- swapping two nested `flow` blocks
- swapping two `global` blocks
- swapping two `connector` declarations
- swapping two `class` assignments
- swapping two `linkStyle` statements with link numbers
- swapping two `linkStyle default` statements
- swapping two `direction` statements

Swapping two `style` statements that set the same property of one node, or two
`classDef` statements of one class that set the same property, inside one `flow`
changes the drawing. Swapping two `accTitle` lines, two `accDescr` lines, or two
`accDescr` blocks inside one `flow` changes the accessible text. Globals affect
membership despite emitting no container, so they remain blocks. Never
manufacture a name or data. Agentflow end/global consume only ASCII spaces/tabs;
they do not absorb LF into a name. A semicolon after end is a separate
EmptyStatement at the containing depth.

[fixture: containers/containers-empty] [fixture: containers/containers-one-line]
[fixture: containers/end-name-not-greedy] [fixture:
containers/global-flatten-unsafe] [fixture:
containers/same-property-style-statements-in-flow] [fixture:
containers/same-property-classdef-statements-in-flow]

A run of spaces and tabs in the title of a flow is printed as one space, except
between the words of a title that mermaid.js wraps: a markdown string, the title
of a flow with a data block (`F@{ view: "collapsed" }`; the id of a flow named
by a string is the text between the quotes, without the whitespace at its ends,
and for a markdown string the text between its backquotes: `flow "F"` and
`flow " F "` have the id `F`), and every title of a diagram that draws lanes
(the setting `layout: swimlane`, in lower case, at the top level or under
`agentflow`, or in the `config` of a directive that stands alone, which
mermaid.js moves under `agentflow`). A diagram whose frontmatter or directives
declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
also keeps the runs between the words of every title, and so does a flow that a
`classDef` naming `white-space` or `white-space-collapse`, or a `style` naming
`white-space` in lowercase, reaches, by its class or by its id (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A run at an end of a title is printed as one space in each of them, since every
version that counts draws it as one space, and in a markdown string the ends are
those inside its backquotes. A flow named by two words (`flow "F" G[…]`) has the
id `F G`, and a data block written for `F` or for `G` reaches no flow, so its
title is printed with one space.

[fixture: containers/flow-title-runs-collapsed] [fixture:
containers/flow-title-runs-outside-attribute-values-collapsed] [fixture:
containers/flow-title-runs-generated-id-block-collapsed] [fixture:
containers/flow-title-collapsed-runs-kept] [fixture:
containers/flow-quoted-name-title-collapsed-runs-kept] [fixture:
containers/flow-spaced-quoted-name-title-collapsed-runs-kept] [fixture:
containers/flow-markdown-name-title-collapsed-runs-kept] [fixture:
containers/flow-two-part-name-title-runs-collapsed] [fixture:
containers/escaped-swimlane-title-runs-kept] [fixture:
containers/agentflow-key-layout-swimlane-title-runs-kept] [fixture:
containers/flowchart-key-layout-swimlane-title-runs-collapsed] [fixture:
containers/config-key-layout-swimlane-title-runs-kept] [fixture:
containers/config-key-layout-swimlane-earlier-directive-title-runs-collapsed]
[fixture:
containers/config-key-layout-swimlane-later-directive-title-runs-collapsed]
[fixture: containers/config-key-agentflow-layout-swimlane-title-runs-collapsed]
[fixture: containers/data-block-flow-title-end-runs-collapsed] [fixture:
containers/markdown-flow-title-end-runs-collapsed] [fixture:
containers/swimlane-flow-title-end-runs-collapsed] [fixture:
containers/white-space-theme-css-flow-title-end-runs-collapsed] [fixture:
containers/white-space-classdef-flow-title-runs-kept] [fixture:
containers/white-space-class-list-flow-title-runs-kept] [fixture:
containers/white-space-class-before-classdef-flow-title-runs-kept] [fixture:
containers/white-space-classdef-list-flow-title-runs-kept] [fixture:
containers/white-space-redefined-classdef-flow-title-runs-kept] [fixture:
containers/white-space-second-style-classdef-flow-title-runs-kept] [fixture:
containers/white-space-uppercase-classdef-flow-title-runs-kept] [fixture:
containers/white-space-collapse-classdef-flow-title-runs-kept] [fixture:
containers/white-space-space-before-colon-classdef-flow-title-runs-kept]
[fixture:
containers/white-space-split-by-directive-classdef-flow-title-runs-kept]
[fixture:
containers/white-space-split-by-ignored-semicolon-classdef-flow-title-runs-kept]
[fixture: containers/white-space-style-flow-title-runs-kept] [fixture:
containers/white-space-second-style-flow-title-runs-kept] [fixture:
containers/white-space-split-by-directive-style-flow-title-runs-kept] [fixture:
containers/white-space-class-other-flow-title-runs-collapsed] [fixture:
containers/white-space-class-with-comma-flow-title-runs-collapsed] [fixture:
containers/white-space-default-classdef-flow-title-runs-collapsed] [fixture:
containers/white-space-vertex-class-flow-title-runs-collapsed] [fixture:
containers/white-space-semicolon-second-classdef-flow-title-runs-collapsed]
[fixture: containers/white-space-value-classdef-flow-title-runs-collapsed]
[fixture:
containers/white-space-longer-property-classdef-flow-title-runs-collapsed]
[fixture: containers/white-space-style-other-flow-title-runs-collapsed]
[fixture: containers/white-space-uppercase-style-flow-title-runs-collapsed]
[fixture: containers/white-space-collapse-style-flow-title-runs-collapsed]
[fixture: containers/white-space-normal-classdef-flow-title-runs-kept] [fixture:
containers/white-space-normal-style-flow-title-runs-kept]

Input (escaped): `"agentflow-beta TB\nglobal\t \nA\nend B"`.

[fixture: containers/global-tabs]

Output
([containers/global-tabs-output.mmd](../tests/fixtures/agentflow/containers/global-tabs-output.mmd)):

```mmd
agentflow-beta TB
  global
    A
  end
  B
```

### Names and headings

For an ordinary single-part name with an explicit title, the `[` of the title
touches the name, so `flow F [T]` is printed `flow F[T]`, and so is
`connector F [T]`. The `[` of the title attaches to the name as the `[` of an
index does ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for
spaces and tabs; Prettier prints `x [ 0 ];` as `x[0];`). The Db is the same for
both forms. The whitespace inside the brackets of the title is dropped, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs in parentheses and square brackets (Prettier prints `f( a )` as `f(a);`),
so `[ T ]` is printed `["T"]` and `["x" ]` is printed `["x"]`. A title that is
printed in quotes has no space beside them: `[ /x/ ]` is printed `["/x/"]` (see
[Quotes](#quotes)). One space stays inside each end of a title without quotes
that would be read otherwise without it, such as `[ /x/]` after a comment line
(see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).

[fixture: names-and-headings/heading-title-after-comment-padding-kept]

A directive at an edge of the title touches the bracket and the title, as the
gap has no space: `flow F[ %%{x}%% T ]` is printed `flow F[%%{x}%%T]`, and
`flow G[ T %%{x}%% ]` is printed `flow G[T%%{x}%%]`.

[fixture: names-and-headings/heading-title-directive-at-edge]

A U+2028 or U+2029 before the `]` is left out as spaces and tabs are, except
where [Line separators](./sequence.md#line-separators) keeps it, and one at the
start of a continuation line is read as its indentation.

[test: agentflow: U+2028 inside the brackets of a flow title] [test: agentflow:
U+2029 inside the brackets of a flow title] [fixture:
names-and-headings/heading-title-padding-dropped] [fixture:
names-and-headings/name-heading-touches-title] [fixture:
names-and-headings/name-heading-touches-title-kinds]

A name of several parts, with an erased `click` or an empty string in it, is
kept as written from its first part to its last, as under the rules below. After
`click`, whitespace belongs to the reading of the click, so changing
`flow F click [T]` to `flow F click[T]` changes the drawing in every version
that counts with the default layout `elk`, and so does leaving out the space
before the title that ends a click id, as in `flow F click G [T]` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the name ends otherwise, the `[` of the title and the `@{` of a data block
touch it, as they touch a name of one part, since mermaid.js trims the
whitespace there: `flow F "" G [T]` is printed `flow F "" G["T"]`,
`flow F "" [T]` is printed `flow F ""["T"]`, and `connector I "" J @{ a: 1 }` is
printed `connector I "" J@{ a: 1 }`. A name that holds a directive or a comment
keeps that whitespace, as under [Directives](#directives). In the other names,
what mermaid.js needs to read the name stays of it: the character that ends a
click id, and one character where the name has no other text, since a name needs
one. So `connector click F  [T]` is printed `connector click F ["T"]`, and
`connector ""  [T]` is printed `connector "" ["T"]`. Where a name of several
parts ends the heading and a directive or a `;` follows its text on a line
without a comment, count the whitespace on the printed line as mermaid.js reads
it. It skips directives and the `;` that the line rule ignores. The spaces that
the printer writes before directives, ignored `;`, and separators stand for the
characters that the name still needs where they are at least as many and the
first of those characters is a space or tab, whatever the later ones are: in
`connector click "" %%{x}%%`, a no-break space, and `%%{y}%%;`, the no-break
space is printed as a space. Spaces and tabs trimmed at the end of the line do
not count. The name keeps the other characters it needs in the order they were
written. So `connector ""  %%{init: {}}%% ;` is printed
`connector "" %%{init: {}}%%`, and `connector click "" %%{init: {}}%% ;`, which
needs two, is printed `connector click "" %%{init: {}}%%` followed by one space.
Without it mermaid.js rejects the text. At the end of the input, when the
printer drops the `;` of `connector click F ;`, it prints `connector click F`
because the end of the input ends the id. When the `;` stays as a separator, the
space stays too, as in `A --> click;connector click F ;`. Where the line rule
ignores the final `;` and it stays on the line, the result is
`connector click F;`. Where a statement follows, one space stays to end the id.
A no-break space before the first directive stays, as a character of the name.
Between the texts of a name, an empty string stays as written: without the
string, or, in a flow heading, with another run of spaces before or after it,
12.0.0 and 12.3.0 draw another figure (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: names-and-headings/name-heading-multi-part-suffix-touches] [fixture:
names-and-headings/name-heading-multi-part-click-id-and-directive-apart]
[fixture: names-and-headings/name-heading-title-multi-part-name-kept] [fixture:
names-and-headings/name-heading-click-id-spaces] [fixture:
names-and-headings/name-heading-multi-part-required-space] [fixture:
names-and-headings/name-heading-multi-part-required-space-after-directive]
[fixture: names-and-headings/name-heading-needed-space-semicolon] [fixture:
names-and-headings/name-heading-needed-space-directive] [fixture:
names-and-headings/name-heading-needed-space-two-directives] [fixture:
names-and-headings/name-heading-needed-space-multiline-directive] [fixture:
names-and-headings/name-heading-needed-space-comment] [fixture:
names-and-headings/name-heading-needed-space-end-of-text-click-id] [fixture:
names-and-headings/name-heading-needed-space-end-of-text-click-id-directive]
[fixture: names-and-headings/name-heading-needed-space-end-of-text-empty-string]
[fixture:
names-and-headings/name-heading-needed-space-end-of-text-click-empty-string]
[fixture: names-and-headings/name-heading-needed-space-title-two-empty-strings]
[test: agentflow: no-break space after the exit of a click id before a directive
and a semicolon] [test: agentflow: no-break space after an empty string before a
directive and a semicolon] [test: agentflow: no-break space that ends a click id
before a directive] [test: agentflow: no-break space between a directive and the
semicolon after a click id] [fixture:
names-and-headings/name-heading-click-id-directive-before-semicolon] [fixture:
names-and-headings/name-heading-click-id-unclosed-directive-kept] [fixture:
names-and-headings/name-heading-multi-part-directive-end] [fixture:
names-and-headings/name-heading-semicolon-in-name-needed-space-in-flow]
[fixture: names-and-headings/name-heading-click-id-joined-end-of-text] [fixture:
names-and-headings/name-heading-click-id-split] [fixture:
names-and-headings/name-heading-click-id-dropped-separator] [fixture:
names-and-headings/name-heading-click-id-kept-separator] [test: agentflow:
no-break space that a printed space stands for after a click id]

Before a directive and at the end of a printed line, the spaces and tabs after
the text of a name of several parts are left out where the name holds no
directive, has text, and does not end with a click id, also where a `;` that the
printer drops stands among them, since mermaid.js trims the whitespace there
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)):
`connector I click F x ;%%{x}%%` is printed `connector I click F x %%{x}%%`, and
`connector I click F x ;` is printed `connector I click F x`, each as it is
without the `;`. At the end of a printed line, a name that ends with `end` or
`global` keeps them, as said below, and a name that ends with a click id, or has
no other text, keeps only what mermaid.js needs to read it: before `B` on the
next line, `connector click F  ` keeps one of its two spaces. A name of
whitespace alone keeps all of it.

[fixture: names-and-headings/name-heading-multi-part-semicolon-before-directive]
[fixture: names-and-headings/name-heading-multi-part-line-end-spaces] [test:
agentflow: a dropped semicolon and a directive after a name of several parts at
the end of the text] [test: agentflow: U+2028 between a dropped semicolon and a
directive after a name of several parts] [test: agentflow: U+2029 between a
dropped semicolon and a directive after a name of several parts] [test:
agentflow: spaces after a name of several parts at the end of the text] [test:
agentflow: a no-break space and spaces after a name of several parts at the end
of a line] [test: agentflow: U+2028 after spaces after a name of several parts]
[test: agentflow: U+2029 after spaces after a name of several parts] [test:
agentflow: spaces after a click id at the end of the text]

When a directive touches a click id and U+2028 or a no-break space ends the id
before a separator that stays, the printer keeps that character as written. With
`connector style:#x click F%%{x}%%` followed by U+2028 and `;B`, replacing
U+2028 with a space would make the line rule ignore the `;`. Then mermaid.js
would read `B` as part of the connector name.

[test: agentflow: U+2028 before a kept separator with style:#x in the name]
[test: agentflow: U+2028 before a kept separator after a click id and a
directive] [test: agentflow: U+2028 ending a click id before a separator and a
directive] [test: agentflow: U+2028 ending a click id before a separator and a
comment] [test: agentflow: no-break space before a kept separator after a click
id and a directive]

A name of `flow` or `connector` that is written as whitespace alone, with no
string or click in it, stays as written, whatever comes after it: a line break,
the end of the text, a statement separator, or a directive. This includes U+2028
and U+2029 and the spaces after them, also where a directive stands between the
keyword and the name. All four spaces in `connector    ;B` stay, whether `B`
moves to the next line or `;B` stays on the line, and so do the four in
`connector    %%{x}%%`. A comment is different: the spaces and tabs before a `;`
that the printer drops go with it, and the comment has the one space that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, so
`connector`, a space, a no-break space, two spaces, and `;%% c` are printed as
they are without the `;`. The `;` is dropped in the same way where a no-break
space or another whitespace character that does not end the line stands between
it and the comment, and that whitespace goes with it: `connector`, a space, a
no-break space, two spaces, `;`, a no-break space, and `%% c` are printed
`connector`, a space, a no-break space, a space, and `%% c`. A `;` that stays,
as after a U+2028 of the name, keeps the whitespace before it.

[test: agentflow: a blank connector name before a dropped semicolon and a
comment] [test: agentflow: a blank connector name before a dropped semicolon, a
no-break space, and a comment] [test: agentflow: a blank connector name with
U+2028 before a semicolon and a comment] [test: agentflow: whitespace-only
connector name before a dropped separator] [test: agentflow: whitespace-only
flow name before a dropped separator] [test: agentflow: whitespace-only
connector name before a line break] [test: agentflow: whitespace-only connector
name at the end of the text] [test: agentflow: U+2028 in a whitespace-only
connector name] [test: agentflow: U+2029 and a space in a whitespace-only flow
name] [test: agentflow: whitespace-only connector name before a kept separator]
[test: agentflow: whitespace-only connector name before a directive] [test:
agentflow: directive before a whitespace-only connector name with U+2028] [test:
agentflow: directive before a whitespace-only connector name with spaces] [test:
agentflow: directive before a whitespace-only flow name with U+2028] [test:
agentflow: whitespace-only flow name with U+2028 before a kept separator] [test:
agentflow: whitespace-only connector name with U+2028 before a kept separator]
[test: agentflow: kept whitespace-only connector name ending a kept line] [test:
agentflow: kept whitespace-only flow name ending a kept line] [test: agentflow:
spaces after U+2028 in a blank connector name before a line break] [test:
agentflow: spaces after U+2029 in a blank flow name before a line break] [test:
agentflow: spaces of a blank connector name at the end of the text] [test:
agentflow: spaces of a blank connector name before a dropped separator] [test:
agentflow: U+2028 and spaces of a blank name before a dropped separator] [test:
agentflow: tab of a blank connector name before a dropped separator] [fixture:
names-and-headings/name-heading-whitespace-joined]

On a line whose statements stay together, a tab between `connector ""` and the
separator in `;B` becomes one space. Where the line rule ignores the last `;`,
the name can take its text from either side of it. In `connector "" ;` the space
stays before the `;`. When the printer formats the line, one of the two spaces
after `connector "";` stays after the `;`. In `connector click "" ;` followed by
a space, both spaces stay. The first ends the click id and the second supplies
the name text.

[fixture: names-and-headings/name-heading-blank-joined-separator-tab] [fixture:
names-and-headings/name-heading-blank-joined-ignored-semicolon] [fixture:
names-and-headings/name-heading-blank-joined-space-after-semicolon] [fixture:
names-and-headings/name-heading-click-blank-joined]

When the printer formats the line and keeps an ignored `;` between a click id
and a comment, a tab or two spaces before it become one space, as in
`connector click F ; %% c`. That space ends the id. The comment takes the space
after the `;`. Where removing the whitespace before the `;` would form an
entity, as after the id `#x`, that whitespace stays as written.

The `;` can stand against such an id, with only whitespace after it on its line.
One space then stays after the `;`, to end the id, where the next printed line
would be read with it: where that line holds a statement or an `end`, and a `;`
that a `flow` or a `global` prints is a statement there. An empty line that is
not printed, at the start of the body of a `flow` or right before an `end`, does
not change this. A comment on that line keeps the space too, so that a second
formatting prints the comment the same. No space stays where an empty line, a
line of directives alone, or a line of an empty description block is printed
there, or where the text ends. `A[style:#x]-->click;connector click #x;` and two
spaces keep one of the spaces when `B` is on the next line, and none when an
empty line stands before `B`. Where whitespace ends the id before the `;`, as in
`click #x ;`, none stays after it.

[test: agentflow: a space after an ignored semicolon that ends a click id]
[test: agentflow: a space after an ignored semicolon that ends a click id in a
flow heading] [test: agentflow: a space after a click id before a dropped line
of a semicolon] [test: agentflow: a space after a click id before an empty line
and end] [test: agentflow: a space after a click id before an empty line at the
start of a flow body] [test: agentflow: a space after a click id before a
comment line] [test: agentflow: no space after a click id before an empty line]
[test: agentflow: no space after a click id before a directive line] [test:
agentflow: no space after a click id before an empty description block line]
[test: agentflow: no space after a click id at the end of the text] [test:
agentflow: no space added after a click id that whitespace ends before the
semicolon] [test: agentflow: a space after a click id before a directive and a
semicolon that a flow prints] [test: agentflow: a space after a click id before
a semicolon and a directive that a global prints]

On a line printed as written, the whitespace after its last `;` goes as after a
[style](./compatibility.md#whitespace-at-the-end-of-a-style), but for what a
name needs. A click id keeps one space where the sentences above keep one,
except before a comment line, where it keeps none. A name whose only text is
`""` keeps one space, and `connector I "" x%%{d}%%;` keeps none.
`connector click "";` keeps two, to end the id and for the text, but none before
a line of directives alone or of an empty description block: the line break ends
the id there, and the indentation of that line is the text; this holds for
`flow click "";` too. A `connector` name of whitespace alone keeps none where
the whitespace before the `;` is enough for it, and one space in `connector ;`,
which has one space before the `;`. After a `flow` name of whitespace alone, the
whitespace after the `;` stays as written.

[test: agentflow: no space after a click and an empty string in a flow name
before a directive line] [test: agentflow: no space after a click and an empty
string in a flow name before an empty description block line] [test: agentflow:
a space after a click id on a line printed as written] [test: agentflow: two
spaces after a click and an empty string on a line printed as written] [test:
agentflow: no space after a click id before an empty line on a line printed as
written] [test: agentflow: no space after a click id before a comment line on a
line printed as written] [test: agentflow: spaces after a directive that holds
U+2028 before a connector] [test: agentflow: a blank connector name before two
semicolons] [test: agentflow: no space after a name that needs none on a line
printed as written] [test: agentflow: no space after a click and an empty string
before a directive line on a line printed as written] [test: agentflow: no space
after a click and an empty string before an empty description block line on a
line printed as written] [test: agentflow: a space after a click and an empty
string that whitespace ends before a directive line on a line printed as
written] [test: agentflow: no space after a blank connector name of spaces on a
line printed as written] [test: agentflow: a space after a blank connector name
of one space on a line printed as written] [test: agentflow: spaces after a
blank flow name on a line printed as written]

[fixture:
names-and-headings/name-heading-click-id-joined-ignored-semicolon-comment]
[test: agentflow: tab after a click id before an ignored semicolon and a
comment] [test: agentflow: click id that would form an entity before an ignored
semicolon and a comment]

After `connector ""%%{x}%%`, a tab before that `;` becomes one space. After
`connector click ""%%{x}%%`, the name needs two characters. With a tab before
the `;` and a space after it, both stay. With two spaces before the `;` and none
after it, both stay before it. The first character ends the click id and the
second supplies the name text. Where the directive follows the `;`, the spacing
follows [Directives](#directives). Whitespace only before the `;` gives
`connector "" ;%%{x}%%`, and whitespace only after it gives
`connector ""; %%{x}%%`.

[fixture: names-and-headings/name-heading-blank-joined-directive-tab] [fixture:
names-and-headings/name-heading-click-blank-joined-directive-spaces] [test:
agentflow: tab that ends a click id after a directive in an empty name]
[fixture:
names-and-headings/name-heading-blank-joined-ignored-semicolon-directive]
[fixture: names-and-headings/name-heading-blank-joined-space-before-directive]

Where the statements of a line move to lines of their own, the line rule may no
longer ignore a `;` inside the name. The printer drops it so that mermaid.js
does not read it as the end of the statement. After `A[style:#x];`,
`connector ""%%{x}%%;` and two spaces become `connector ""%%{x}%%` and one
space. With a space before the directive, the result is `connector "" %%{x}%%`
with no trailing space. In `connector click "" %%{x}%%`, the space before the
directive ends the click id, so one more stays after it. With only whitespace
for the name, the whitespace on both sides of the `;` stays: `connector ;` and
two spaces become `connector` and three spaces, one for the keyword and two for
the name.

[fixture: names-and-headings/name-heading-blank-split-ignored-semicolon]
[fixture:
names-and-headings/name-heading-blank-split-ignored-semicolon-directive]
[fixture: names-and-headings/name-heading-blank-split-ignored-semicolon-in-flow]
[test: agentflow: a directive and a semicolon that the split line reads after a
connector name] [test: agentflow: a directive and a semicolon that the split
line reads after a flow name] [fixture:
names-and-headings/name-heading-blank-split-space-before-directive] [fixture:
names-and-headings/name-heading-click-blank-split-directive] [fixture:
names-and-headings/name-heading-whitespace-split]

Nothing else about the name is decided from such a `;` either: the name ends
where it ends without it, and a quoted name loses its quotes where it would
without it. `A[style:#x]; connector "s";` and two spaces are printed with
`connector s` on a line of its own, and `connector I "" J %%{y}%%;` and two
spaces with `connector I "" J %%{y}%%`. The same holds on a line that stays
together where the printed line reads the `;` once its styles are spaced: after
`style A x:#z,y:z; A-->click;`, `connector ;` and two spaces become `connector`
and three spaces, and after spaced styles the two spaces after
`connector I "" x%%{d}%%;` go with the `;`.

[test: agentflow: a semicolon that the split line reads after a quoted name]
[test: agentflow: a blank connector name before a semicolon that a spaced style
makes read] [test: agentflow: a blank connector name of spaces before a
semicolon that a spaced style makes read] [test: agentflow: a connector name of
several parts before a semicolon that a spaced style makes read] [test:
agentflow: a connector keyword before a dropped semicolon] [test: agentflow:
spaces after a directive that holds U+2028 before a connector]

A `;` after a name that has no text but whitespace, such as `""` and a space,
stays where too little of that whitespace would remain without it, since
mermaid.js rejects the name without a text. A name needs one whitespace
character as its text, and a name that ends with a click id, such as `click ""`,
one more before it. Without the `;`, whitespace can go in two places: where a
comment follows on the line, which takes the spaces and tabs before it, and
where a line break comes before the `;`, since the printer removes the
whitespace at the end of a printed line and at the start of the next one. In
these places the `;` stays unless the characters that stay without it are as
many as the name needs. Those are the characters up to the last one that is
neither a space nor a tab, such as a no-break space, and, where no comment
follows, the ones that a directive follows; a directive itself is not counted.
So `connector "" ;%% c` is printed `connector "" ; %% c`, a line `  ;` after a
line `flow click ""` is printed as written, and `connector ""` with a no-break
space and `;%% c` loses its `;`. The comment follows past whitespace,
directives, and more `;`, but not past a `;` that is printed as a statement of
its own, as the second one of `connector "" ;;%% c` is in a `flow` of a diagram
where a flow or a connector has the id `;`: there the first `;` is dropped, and
the whitespace before it stays.

[fixture: names-and-headings/name-heading-blank-kept-semicolon-comment]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-comment-in-flow]
[fixture:
names-and-headings/name-heading-blank-kept-semicolon-directive-comment]
[fixture: names-and-headings/name-heading-blank-kept-two-semicolons-comment]
[fixture:
names-and-headings/name-heading-blank-semicolon-empty-statement-comment]
[fixture: names-and-headings/name-heading-blank-semicolon-comment-line]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-next-line]
[fixture:
names-and-headings/name-heading-blank-kept-semicolon-next-line-connector]
[fixture:
names-and-headings/name-heading-blank-kept-semicolon-next-line-comment]
[fixture:
names-and-headings/name-heading-blank-semicolon-directive-next-line-connector]
[fixture:
names-and-headings/name-heading-blank-kept-semicolon-directive-next-line-comment]
[fixture:
names-and-headings/name-heading-blank-kept-semicolon-after-directive-next-line]
[test: agentflow: no-break space after an empty string before a semicolon and a
comment] [test: agentflow: no-break space after an empty string before a line
break and a semicolon] [test: agentflow: no-break space at the start of the line
of a semicolon after an empty string after click] [test: agentflow: no-break
space after an empty string before two semicolons and a comment] [test:
agentflow: no-break space and a space after an empty string after click before a
semicolon and a comment]

The rules above and below for a name of several parts, for a name that holds a
directive, and for the characters that a name needs apply where the text of the
name and what ends it stand on one line, also where the name started on an
earlier line: after a line `connector H click [T]`, the line
`connector I "" J  [T]` is printed `connector I "" J["T"]`. A `;` of the name,
as in `"a;b"` or `#35;`, ends no line, so `connector click F#35;   [T]` is
printed `connector click F#35; [T]`. In two forms those rules are not applied:

- The name runs over a line break after its text, since a `click` reads on to
  the whitespace that ends it and none stands before the line break, as in a
  line `flow F click [T]` that its body follows, or a line
  `connector click F%%{init: {}}%%` that a line `; flow Z` follows. That line
  break and what stands before it in the name stay as written, since with the
  line break removed mermaid.js rejects the text or reads another name. A `;` on
  the next line is dropped as after any other text, and its line can stay empty.
  At the end of the text, where the printer prints nothing after the name, that
  line break goes too, with the spaces and tabs before it and the whitespace
  after it, unless the name needs it as its text, since the end of the text ends
  the click id: `connector click F` followed by a last line `  ;` is printed
  `connector click F`. Where the name holds a `;` too, as in
  `connector "a;b" click F%%{init: {}}%%`, its line is one that is printed as
  written, and the `;` stays (see
  [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).
- A directive up to the first line break, or `;` that is no part of the name,
  after the text of the name, is not closed. It takes what follows it, to the
  end of the text or a word of a later line, so those rules move nothing beside
  it. Where the name ends the heading, the spaces and tabs between the text of
  the name and such a directive stay as written where no `;` stands between
  them, as in `connector X  %%{y`.

[fixture: names-and-headings/name-heading-line-break-before-text-touches]
[fixture: names-and-headings/name-heading-semicolon-in-name-touches-title]
[fixture: names-and-headings/name-heading-title-multi-part-name-kept] [fixture:
names-and-headings/name-heading-needed-space-line-break-kept] [fixture:
names-and-headings/name-heading-spaces-before-directive-and-line-break]
[fixture:
names-and-headings/name-heading-semicolon-in-name-unclosed-directive-kept]
[fixture: names-and-headings/name-heading-semicolon-in-name-line-break-kept]
[fixture: names-and-headings/name-heading-click-id-unclosed-directive-kept]
[fixture: names-and-headings/name-heading-click-id-line-break-dropped-at-end]
[fixture:
names-and-headings/name-heading-click-id-line-break-dropped-at-end-own-line]
[fixture:
names-and-headings/name-heading-click-id-line-break-dropped-at-end-directive]
[fixture:
names-and-headings/name-heading-click-id-line-break-kept-before-statement]
[fixture:
names-and-headings/name-heading-click-id-line-break-kept-before-comment] [test:
agentflow: a quoted connector name before an unclosed directive] [test:
agentflow: spaces and a tab before an unclosed directive at the end of the text]
[test: agentflow: a flow name before an unclosed directive that holds a
semicolon] [test: agentflow: a name of two words before an unclosed directive]
[test: agentflow: a closed and an unclosed directive after a name] [test:
agentflow: a quoted name between a closed and an unclosed directive] [test:
agentflow: an unclosed directive with a word argument after a name at the end of
the text] [test: agentflow: an ignored semicolon before an unclosed directive
after a name] [test: agentflow: a directive over two lines before an unclosed
directive after a name] [test: agentflow: a tab before an unclosed directive on
a line that ends with CRLF] [test: agentflow: U+2028 before the spaces before an
unclosed directive after a name] [test: agentflow: an empty string in a name
before an unclosed directive]

A directive that ends the name, or stands between the name and its title or data
block, is placed as under [Directives](#directives): whether whitespace was
written on each side of it is kept, and that whitespace becomes one space, since
mermaid.js removes the directive before it reads the name and trims the name.
`flow F   %%{init: {}}%% [T]` is printed `flow F %%{init: {}}%% ["T"]`, and
`flow H   %%{init: {}}%%[T]` is printed `flow H %%{init: {}}%%["T"]`.

[fixture: names-and-headings/name-heading-title-beside-directive] [fixture:
names-and-headings/name-heading-title-gap-run-beside-directive] [test:
agentflow: a comment and U+2028 between a flow name and its title]

Between a `:` and a `#` of a line that the line rule may read, the gap keeps
whether it holds whitespace, as in flowchart. Without the space, the title of
the flow changes: `flow style: [#x;]` and `flow style:[#x;]` are drawn
differently in every version that counts, and so are the same two spellings of a
`connector` that a statement follows (see
[Semicolons](./flowchart.md#semicolons) for the line rule that reads the `;`,
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: names-and-headings/name-heading-title-after-colon-before-hash]

A U+2028 or U+2029 in the gap follows the same rule as spaces and tabs, except
where [Semicolons](#semicolons) keeps it, as between `flow style:` and `[#x;]`,
or [Line separators](./sequence.md#line-separators) does, as beside a directive.

[test: agentflow: U+2028 between a flow name and its title] [test: agentflow:
U+2029 between a connector name and its title] [test: agentflow: U+2028 before a
flow title with an entity]

The `@{` of a data block touches an ordinary single-part name that has no title,
as the `[` of a title does: `connector github @{ protocol: "mcp" }` is printed
`connector github@{ protocol: "mcp" }`, and `flow F  @{ a: 1 }` is printed
`flow F@{ a: 1 }`. A flowchart prints the `@{` of a node touching its name too,
since it rejects a space there (see
[Whitespace between tokens](./flowchart.md#whitespace-between-tokens)), and
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) takes
that form. The documentation of mermaid.js writes the `@{` of a data block
touching the id or title before it
([`create["create_issue"]@{ ... }`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/agentflow.md#L290)).
A name that holds a directive is kept as written, as above. A `%%` that touches
the name is part of it and no comment, so the `@{` touches that name as well:
`connector C%% c  @{ a: 1 }` is printed `connector C%% c@{ a: 1 }`.

[fixture: names-and-headings/heading-data-touches-name] [fixture:
names-and-headings/heading-percent-text-trailing-dropped] [test: agentflow:
U+2029 between a connector name and its data block]

A `;` that the line rule ignores right before the title or the data block of a
heading is dropped, as one that ends a heading without them is: mermaid.js
removes it before it reads the line, so `connector style:#x ; [T]` is printed
`connector style:#x["T"]`. The space and `;` before `[T]` suggest a break
between the name and its title, although the title belongs to that name, as in a
[mindmap](./mindmap.md#node-text)
([rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)).

[fixture: names-and-headings/title-after-ignored-semicolon] [fixture:
names-and-headings/flow-title-after-ignored-semicolon] [fixture:
names-and-headings/data-block-after-ignored-semicolon] [fixture:
names-and-headings/title-after-ignored-semicolon-before-comment] [fixture:
names-and-headings/title-after-ignored-semicolon-after-separator] [test:
agentflow: a form feed between an ignored `;` and the title of a connector]
[test: agentflow: U+00A0 between an ignored `;` and the data block of a
connector]

The `;` stays against the name where the line rule would ignore another `;` of
the line without it, and the whitespace before the title is trimmed through it:
`A["style:#x"];connector c ; [T]` is printed `A["style:#x"];connector c;[T]`,
since the rule would ignore the `;` before `connector`. It also stays where a
directive stands before it on its line, and then it touches what stands before
it, and the title or the data block touches it:
`connector style:#x %%{a}%% ; [T]` is printed `connector style:#x %%{a}%%;[T]`.
Where a directive stands between it and the title, or a U+2028 or a U+2029
follows it on its line, it stays with the whitespace around it. A `;` in a
statement of the body of a `flow` is not one of its heading.

[fixture: names-and-headings/title-after-ignored-semicolon-after-separator-kept]
[fixture:
names-and-headings/title-after-ignored-semicolon-before-directive-kept]
[fixture: names-and-headings/title-after-ignored-semicolon-after-directive-kept]
[fixture:
names-and-headings/title-after-spaced-ignored-semicolon-after-directive]
[fixture:
names-and-headings/title-after-spaced-ignored-semicolon-after-a-quoted-name]
[fixture:
names-and-headings/title-after-touching-ignored-semicolon-after-a-quoted-name]
[fixture: semicolons/ignored-after-a-directive-of-a-name] [fixture:
names-and-headings/title-after-ignored-semicolon-in-a-flow-body] [test:
agentflow: U+2028 between an ignored `;` and the title of a connector] [test:
agentflow: U+2028 before the title of a flow after an ignored `;`] [test:
agentflow: U+2028 within the title of a flow after an ignored `;`]

The whitespace at the end of an ordinary single-part name that has neither a
title nor a data block is dropped in the same way: `flow F` followed by two
spaces is printed `flow F`, and so is `flow F ;` followed by a line, where the
`;` becomes a line break. Before a directive that is not closed, it stays, as
said above. Names with directives, names of several parts and names of
whitespace only follow the rules above. A `%%` that touches the name is part of
it and no comment, so such a name is an ordinary one: `flow F%% c` followed by
two spaces is printed `flow F%% c`. At the end of an ordinary name, whitespace
that is no space or tab, such as U+2028, U+2029, or a no-break space, is part of
the name as written. Where nothing is printed after the name on its line, it is
left out with the whitespace around it, as
[section 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives
for such a character at the end of a line: `flow F` followed by two spaces and
U+2028 is printed `flow F`, and `connector s` followed by a no-break space and a
`;` at the end of its line is printed `connector s`. Elsewhere it stays, and
spaces before it remain inside the name. Spaces and tabs after it stand before a
`;` that stays on that line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them: in
`A-->click;connector F`, two spaces, U+2028, two spaces, and `;B`, the two
spaces after U+2028 go. A name that holds a directive between its words stays as
written up to the directives at its end, save the spaces and tabs after its last
word where that is the keyword `end` or `global`, which are left out:
`connector I %%{x}%% end  %% c` is printed `connector I %%{x}%% end%% c`. The
directives at its end stand as directives after a unit do, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: with one space before the first, except after the name of a `connector`,
where they keep touching where no whitespace was written, and the whitespace
after the last is dropped, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops spaces and tabs
at the end of a line, so `flow F   %%{init: {}}%%` followed by two spaces is
printed `flow F %%{init: {}}%%`. Unless the line is [kept](#kept-lines), a `;`
that the line rule ignores at the end of a name of one part that holds more than
whitespace and directives goes with the spaces and tabs around it, with or
without a directive in the name. `accDescr {style:#x} flow F #%%{init: {}}%%;`
followed by two spaces is printed `accDescr: style:#x` and
`flow F #%%{init: {}}%%`, as it is without the whitespace after the `;`, and
`flow F%% style:#x %%{init: {}}%%;` followed by two spaces is printed
`flow F%% style:#x %%{init: {}}%%`, and so is the same text with a tab, or a
space before the `;`, after the `;`.

[test: agentflow: U+2028 and spaces at the end of a flow name] [test: agentflow:
U+2029 and spaces at the end of a connector name] [test: agentflow: U+2028
ending a connector name at the end of the text] [test: agentflow: U+00A0 before
a dropped `;` after a quoted connector name] [test: agentflow: U+3000 before two
`;` after a connector name] [test: agentflow: U+FEFF before a `;` after the
quoted name of a flow] [test: agentflow: a vertical tab before a `;` at the end
of the text] [test: agentflow: U+00A0 before a `;` that a statement follows]
[test: agentflow: U+00A0 before a `;` that a comment follows] [test: agentflow:
U+00A0 before a `;` on a line with a style word] [test: agentflow: U+00A0 before
the dropped `;` that spaces follow, after a style word] [test: agentflow: U+00A0
after an ignored `;` in the name of a connector alone on its line] [test:
agentflow: U+00A0 at the end of a name on a kept line, before a `;` and a
statement] [test: agentflow: spaces after U+2028 at the end of a name before a
kept separator] [fixture: trailing-whitespace/trailing-name-dropped] [fixture:
containers/end-name-not-greedy] [fixture:
names-and-headings/heading-percent-text-trailing-dropped] [fixture:
names-and-headings/heading-word-gap-before-semicolon] [fixture:
names-and-headings/name-directive-trailing-dropped] [fixture:
names-and-headings/heading-with-directive-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/connector-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/heading-with-directive-after-hash-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/directive-name-end-keyword-at-line-end] [fixture:
names-and-headings/directive-name-end-keyword-comment-touches] [fixture:
names-and-headings/heading-with-comment-mark-and-directive-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/heading-with-comment-mark-and-directive-ignored-semicolon-after-tab-dropped]
[fixture:
names-and-headings/heading-with-comment-mark-and-directive-space-before-ignored-semicolon-dropped]
[fixture:
names-and-headings/heading-with-comment-and-directive-short-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/heading-with-comment-mark-and-directive-two-directives-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/heading-with-comment-mark-and-directive-touching-directives-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/heading-with-comment-mark-and-directive-directive-before-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/heading-with-comment-mark-and-directive-connector-ignored-semicolon-after-whitespace-dropped]

A `;` that separates statements right after a name that holds a directive and
does not end with the keyword `end` or `global` goes in the same way, with the
spaces and tabs before it, which mermaid.js reads with the name only because the
`;` ends it, and trims: the name is printed as the text without the `;` is. So
`flow Front fin %%{init: {}}%% ;  %% c` is printed
`flow Front fin %%{init: {}}%% %% c`, with the one space before a comment, and
`flow Front fin %%{init: {}}%% ;` followed by a line break or by a statement is
printed `flow Front fin %%{init: {}}%%`, the directive at the end of the name
standing as it does above. A name of several parts that holds the directive
between its words is printed so too before a comment on its line:
`connector I "" %%{x}%% fin  ;%% c` is printed
`connector I "" %%{x}%% fin %% c`. A second `;` is a statement of its own in the
body of a `flow` or a `global`, an empty statement. Where a flow or a connector
has the id `;`, it stands on a line of its own with what follows it on its line
(see [Semicolons](#semicolons)): `flow Front fin %%{init: {}}%% ; ;  %% c` is
printed `flow Front fin %%{init: {}}%%`, and `; %% c` on the next line. At the
top level, and in the body of any other diagram, the printer drops it, so
`connector C fin %%{init: {}}%% ; ;  %% c` is printed
`connector C fin %%{init: {}}%% %% c`. A dropped empty statement follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have): the
[Semicolons](./flowchart.md#semicolons) rule of flowchart drops it too.

[fixture: names-and-headings/directive-name-dropped-semicolon-before-comment]
[fixture: names-and-headings/multi-part-connector-directive-comment] [fixture:
names-and-headings/multi-part-flow-directive-comment] [fixture:
names-and-headings/multi-part-name-touching-directive-comment] [fixture:
names-and-headings/multi-part-name-two-directives-comment] [fixture:
names-and-headings/multi-part-name-directive-comment-in-global] [fixture:
names-and-headings/multi-part-name-directive-semicolons-comment] [fixture:
names-and-headings/directive-name-dropped-semicolon-at-line-end] [fixture:
names-and-headings/directive-name-dropped-semicolon-before-statement] [fixture:
names-and-headings/directive-name-dropped-semicolon-before-empty-statement]
[fixture:
names-and-headings/heading-end-keyword-directive-semicolon-comment-kept]
[fixture:
names-and-headings/heading-global-keyword-directive-semicolon-comment-kept]
[test: agentflow: U+00A0 after click, a directive, a semicolon and a comment]
[fixture:
names-and-headings/directive-name-dropped-empty-statement-before-comment]

On a [kept line](#kept-lines), the printer keeps an ignored `;` after a name,
whatever the name ends with, if an earlier `;` that mermaid.js reads stays on
the line. Dropping the ignored `;` could make the line rule ignore the earlier
one instead, leaving the statements without a separator. Every such `;` after
the name stays. A `;` inside a directive does not count. Where the printer
formats the line and the name is one part that holds more than whitespace and
directives, that `;` touches the name and what follows it is spaced as after any
`;`, unless the name needs whitespace there or a directive keeps the gap as
described above. A `;` that a comment follows, with at most directives between
them, is printed this way only where the name ends with `end` or `global`. After
any other name, one space stays before that `;` where whitespace is written, so
`A[style:#x]; flow Front x ; %% c` is printed as written.
`A[style:#x]; flow Front end ; %% c` is printed
`A[style:#x]; flow Front end; %% c`, and `A[style:#x]; flow Front x; %%{y}%%` is
printed as written. After such a name that holds a directive after its first
character, however, a `;` that one or more spaces or tabs follow, and nothing
else, stays only where the line rule still ignores it on the line as printed.
Whether the style lists of the line keep their whitespace is decided first, from
the `;` as written (see [Kept lines](#kept-lines)), and the printer then drops
each of these `;` that the printed line reads. In
`style A fill:#abc,stroke:red; A --> click; connector x%%{d}%%#f00 ;` followed
by two spaces, `fill:#abc` stays as written, since a read `;` would complete the
entity `#f00;`, and the `;` stays, against the name. With
`connector x#f00%%{d}%% ;` at that place, the style values are spaced and the
`;` goes, since against the name it would complete `#f00;`, which mermaid.js
reads on the spaced line. With `connector x%%{d}%%;` the `;` goes too: it would
only separate statements there. In
`style A fill:#abc,stroke:red; A[style:#x] --> click; connector x#f00%%{d}%% ;`
followed by two spaces, the label of `A` still makes the rule ignore the `;`,
which stays. So does the `;` of `connector style:#x "" %%{d}%%;` followed by two
spaces, with the spaces: `style` and `:#` stand in the name itself.

[fixture: kept-lines/ignored-semicolon-after-connector-name-kept-for-click]
[fixture: kept-lines/ignored-semicolon-apart-from-entity-name-dropped] [fixture:
kept-lines/ignored-semicolon-against-entity-name-kept] [fixture:
kept-lines/ignored-semicolon-after-directive-inside-entity-name-kept] [fixture:
kept-lines/ignored-semicolon-after-name-holding-directive-dropped] [fixture:
kept-lines/ignored-semicolon-kept-for-label-match-on-spaced-line] [fixture:
kept-lines/ignored-semicolon-kept-for-label-match] [fixture:
kept-lines/ignored-semicolon-after-name-without-directive-kept] [fixture:
kept-lines/ignored-semicolon-after-directive-that-ends-a-name] [fixture:
kept-lines/ignored-semicolon-after-connector-name-ending-in-directive-kept-for-click]
[fixture:
kept-lines/ignored-semicolon-after-flow-name-on-line-joined-by-directive] [test:
agentflow: a flow name whose directive splits an entity before an ignored
semicolon] [test: agentflow: a name that starts with a string and holds a
directive before an ignored semicolon on a spaced line] [test: agentflow: a
directive before a name and an ignored semicolon on a spaced line] [test:
agentflow: an ignored semicolon and a comment after a name that holds a
directive] [test: agentflow: an ignored semicolon after a directive in a name
that itself holds a style] [test: agentflow: an ignored semicolon after a
directive in a name of several parts that itself holds a style] [fixture:
names-and-headings/heading-end-keyword-after-kept-semicolon-comment] [fixture:
names-and-headings/heading-global-keyword-after-kept-semicolon-directive]
[fixture:
names-and-headings/heading-end-keyword-after-kept-semicolon-comment-touches]
[fixture: names-and-headings/heading-kept-ignored-semicolon-comment-space-kept]
[fixture: names-and-headings/heading-after-two-kept-semicolons-comment]
[fixture: names-and-headings/heading-word-after-kept-semicolon-directive]
[fixture: names-and-headings/heading-end-keyword-after-directive-semicolon]
[fixture: names-and-headings/name-heading-blank-joined-ignored-semicolon] [test:
agentflow: an ignored semicolon apart from a flow name that a directive splits,
before a comment] [test: agentflow: an ignored semicolon apart from a connector
name that a directive splits, before a comment] [test: agentflow: an ignored
semicolon after a directive that follows a split keyword name, before a comment]

Where mermaid.js reads the whitespace after a directive that follows an ignored
`;` as part of the name, that `;` stands inside the text of the name, which is
printed as written: `A[style:#x]; connector x  ; %%{y}%% %%{z}%%` is not
changed. The spaces and tabs after a keyword `end` or `global` are left out
there too, as said below: `A[style:#x]; connector I %%{x}%% end  ; %%{y}%%` is
printed `A[style:#x]; connector I %%{x}%% end; %%{y}%%`. Spaces and tabs that
end the line are not counted so. Where spaces or tabs and then only directives
that touch one another follow the `;`, the line is printed as it is without the
whitespace at its end: `A[style:#x]; connector I %%{x}%% end  ; %%{y}%%`
followed by two spaces is printed
`A[style:#x]; connector I %%{x}%% end; %%{y}%%` at once, and
`A[style:#x]; connector x  ; %%{y}%%` so followed is printed
`A[style:#x]; connector x; %%{y}%%`. So it is where such directives touch the
`;` and the text of the name holds no directive or comment:
`A[style:#x]; connector x  ;%%{y}%%` so followed is printed
`A[style:#x]; connector x;%%{y}%%`.

[test: agentflow: spaces before an ignored semicolon that a directive closing
the line touches] [test: agentflow: spaces before an ignored semicolon that two
touching directives closing the line touch] [test: agentflow: spaces before an
ignored semicolon that a directive closing the line touches, after a flow name]
[test: agentflow: spaces before an ignored semicolon that a directive ending the
line follows] [test: agentflow: spaces before an ignored semicolon after a
directive and end that a directive ending the line follows] [test: agentflow:
spaces at the end of a line after a directive, after a connector name that ends
in end] [test: agentflow: spaces at the end of a line after a directive, after a
flow name that a directive splits] [test: agentflow: spaces at the end of a line
after two directives that touch, after a name that holds a directive] [test:
agentflow: spaces at the end of the text after a directive, after a name that
holds a directive] [fixture:
names-and-headings/spaces-after-directive-over-line-break-after-ignored-semicolon]
[test: agentflow: two directives apart after an ignored semicolon after a
one-word name] [test: agentflow: a directive that touches an ignored semicolon
at the end of a line, after a name that holds a directive] [test: agentflow: two
directives apart after an ignored semicolon after a name that holds a directive]
[test: agentflow: a directive and a comment after an ignored semicolon after a
name that holds a directive]

The `global` that opens a block and the `end` that closes one are no names, so
`global%% c` is printed `global %% c`. So is an `end` that closes a block after
other statements of its source line, as the last one of
`flow F; flow G; A[x;] --> B; end end%% c`, which is printed `end %% c` on a
line of its own.

[fixture: comments/comment-touching-global] [fixture:
comments/comment-touching-end-after-statements-on-line]

A name that ends with the keyword `end` or `global` takes the whitespace after
it, also before a comment. mermaid.js trims the name, so those spaces and tabs
draw nothing: the printer leaves them out, and writes no space there, which the
name would take. `flow Front end %% c` is printed `flow Front end%% c`, and so
is a name of several parts or one that holds a directive:
`connector "" I end  %% c` is printed `connector "" I end%% c`, and
`connector I %%{x}%% end  %% c` is printed `connector I %%{x}%% end%% c`. A
directive that touches the keyword changes nothing of this, as in `%%{x}%%end`,
or in `%%{x}%%9end`, where only a number stands between them. So it is at the
end of a line: `connector I %%{x}%% end` followed by two spaces is printed
without them. A comment that only a directive separates from such a name stays
against the directive, since mermaid.js reads the whitespace after the directive
as that of the name: `flow Front end%%{x}%%%% c` is not changed. After the `end`
that closes a block the comment has its space there too. The letters `end` or
`global` at the end of a click id are no keyword, and this rule does not apply:
`connector click end  %% c` is not changed. A `;` that the printer drops after
such a name goes the same way with the spaces and tabs before it and the
whitespace after it, whatever its characters, so `flow Front end ;  %% c` is
printed `flow Front end%% c` at once, as the text without the `;` is, and a
second formatting changes nothing. So does a run of `;` that the printer drops,
as in `connector Front end ; ;  %% c`. In every name that ends with such a
keyword, whitespace after it other than a space, a tab, a line break, a U+2028,
or a U+2029, such as a U+00A0, stays, and the `;`, the spaces, and the tabs from
there to the comment become one space: `connector I end`, a U+00A0, and `;%% c`
are printed `connector I end`, the U+00A0, a space, and `%% c`. A `;` that the
printer keeps, because the `;` that the line rule ignores at the end of the
comment follows it, or because a directive that is not closed does, stays
against the name: `connector Front end ; %% style:#x;` is printed
`connector Front end; %% style:#x;`, and `connector Front end ; %%{x` is printed
`connector Front end; %%{x`. A closed directive does not keep it:
`connector Front end ; %%{x}%%` is printed `connector Front end %%{x}%%`. After
a `;` that stays, one that is a statement of its own among them, the whitespace
is no part of the name, so a comment has its space there:
`flow Front end;%%{x}%%%% c` is printed `flow Front end;%%{x}%% %% c`. A `;`
that the line rule ignores is different, whether or not it stays: mermaid.js
removes it before it reads the line, so it reads the whitespace after that `;`
as that of the name. A comment stays against such a `;`, also past directives:
`flow style:#end;%% c` and `flow style:#end;%%{x}%%%% c` are not changed. Where
only spaces and tabs stand between such a `;` and the comment, the printer
leaves out the `;` with them: `flow style:#end; %% c` is printed
`flow style:#end%% c`. Neither holds where the printer keeps a `;` before it on
the line: the `;` stays there, as said above, the spaces and tabs after it are
printed as one space, and none is added where there are none. A `;` at the end
of the text is dropped with the whitespace before it. A keyword is a keyword
where a unit of the name starts, by the lexical rules that agentflow reuses from
flowchart
([Flows, globals, connectors, and names](../../spec/docs/diagrams/agentflow.md#flows-globals-connectors-and-names);
flowchart rules 6, 10 to 12, 16, 17, 20, and 21): at the start of the name,
after a string, whitespace, a `:`, a `^`, a `#`, an `&`, a `*`, a number, or a
character that is no ASCII character of an id run, as in `flow Front:end`,
`flow Front 9end`, and `flow "Front"end`. Inside an id run it is none
(`Front-end`, `Front9end`, `Front#end`), and a name that ends with another word
keeps one space before the comment: `flow Front fin ;  %% c` is printed
`flow Front fin %% c`, and so is `flow Front-end ;  %% c` as
`flow Front-end %% c`. The same holds for `global`, for a connector, and for a
flow in a flow, and for a name of several parts that ends with a word other than
`end` and `global`, as `connector I "" J  ;%% c`, printed
`connector I "" J %% c`. Where a directive stands between the keyword and the
dropped `;`, the comment has one space before it:
`flow Front end %%{init: {}}%% ;  %% c` is printed
`flow Front end %%{init: {}}%% %% c`, and `connector I "" end %%{x}%%  ;%% c` as
`connector I "" end %%{x}%% %% c`. A `%%` that touches a word of the name is
part of the name, which this changes like any other name:
`flow F%% c fin ;  %% d` is printed `flow F%% c fin %% d`, and
`flow F%% c end ;  %% d` is printed `flow F%% c end%% d`. A name that ends with
a U+2028 or U+2029 after the keyword keeps its `;`. The Db is the same for both
forms.

[fixture: comments/comment-after-directive-touching-end-name-kept] [fixture:
comments/comment-after-directive-touching-end-closer-spaced] [fixture:
comments/comment-after-kept-semicolon-spaced] [fixture:
comments/comment-after-ignored-semicolon-name] [fixture:
names-and-headings/heading-end-keyword-semicolon-comment] [fixture:
names-and-headings/heading-end-keyword-semicolon-touching-comment] [fixture:
names-and-headings/heading-end-keyword-semicolon-touching-name] [fixture:
names-and-headings/heading-global-keyword-semicolon-comment] [fixture:
names-and-headings/heading-colon-end-keyword-semicolon-comment] [fixture:
names-and-headings/heading-only-end-keyword-semicolon-comment] [fixture:
names-and-headings/connector-end-keyword-semicolon-comment] [fixture:
names-and-headings/heading-nested-end-keyword-semicolon-comment] [fixture:
names-and-headings/heading-multi-part-end-keyword-semicolon-comment] [fixture:
names-and-headings/directive-name-end-keyword-comment-touches] [fixture:
names-and-headings/directive-touching-end-keyword-comment-touches] [fixture:
names-and-headings/multi-part-name-end-keyword-comment-touches] [fixture:
names-and-headings/directive-name-end-keyword-at-line-end] [fixture:
names-and-headings/end-keyword-after-quoted-click-id-at-line-end] [fixture:
names-and-headings/click-id-ending-in-end-keeps-blanks] [fixture:
names-and-headings/end-keyword-after-quoted-tag-comment-touches] [fixture:
names-and-headings/heading-end-keyword-comment-touches] [fixture:
names-and-headings/heading-word-semicolon-comment-one-space] [fixture:
names-and-headings/heading-id-run-end-semicolon-comment-one-space] [fixture:
names-and-headings/heading-end-keyword-directive-semicolon-comment-kept]
[fixture:
names-and-headings/heading-end-keyword-after-quoted-click-id-semicolon-comment]
[test: agentflow: end and a directive in a name of several parts] [test:
agentflow: spaces after end in a name of several parts] [test: agentflow: spaces
around a semicolon after end in a name of several parts] [test: agentflow: a
semicolon after global in a flow name of several parts] [test: agentflow: a
no-break space before the semicolon after end] [test: agentflow: a no-break
space before the semicolon after end in a name of several parts] [fixture:
names-and-headings/multi-part-name-end-keyword-after-string-semicolon-comment-touches]
[fixture: names-and-headings/heading-end-keyword-after-number-semicolon-comment]
[fixture:
names-and-headings/heading-global-keyword-after-number-semicolon-comment]
[fixture: names-and-headings/heading-end-keyword-after-hash-semicolon-comment]
[fixture:
names-and-headings/heading-id-run-digit-end-semicolon-comment-one-space]
[fixture:
names-and-headings/heading-id-run-hash-end-semicolon-comment-one-space]
[fixture: names-and-headings/heading-end-keyword-after-string-semicolon-comment]
[fixture:
names-and-headings/connector-global-keyword-after-string-semicolon-comment]
[fixture: names-and-headings/connector-end-keyword-after-string-comment-touches]
[fixture: names-and-headings/heading-end-keyword-after-caret-semicolon-comment]
[fixture:
names-and-headings/heading-end-keyword-after-non-ascii-letter-semicolon-comment]
[fixture: names-and-headings/connector-global-keyword-semicolon-comment]
[fixture: names-and-headings/heading-upper-end-semicolon-comment-one-space]
[fixture: names-and-headings/heading-ending-word-semicolon-comment-one-space]
[fixture: names-and-headings/heading-multi-part-semicolon-comment-one-space]
[fixture: names-and-headings/heading-multi-part-tab-semicolon-comment-one-space]
[fixture: names-and-headings/heading-multi-part-semicolons-comment-one-space]
[fixture:
names-and-headings/heading-multi-part-click-semicolon-comment-one-space]
[fixture:
names-and-headings/heading-percent-in-name-semicolon-comment-one-space]
[fixture:
names-and-headings/heading-percent-in-name-end-keyword-semicolon-comment]
[fixture: names-and-headings/connector-end-keyword-semicolon-closed-directive]
[fixture: names-and-headings/connector-end-keyword-semicolon-open-directive]
[fixture: names-and-headings/connector-end-keyword-two-semicolons-comment]
[fixture: names-and-headings/connector-end-keyword-spaced-semicolons-comment]
[fixture:
names-and-headings/connector-end-keyword-semicolon-comment-ignored-semicolon-kept]
[fixture: names-and-headings/connector-end-keyword-semicolon-two-comment-lines]
[fixture: names-and-headings/connector-end-keyword-semicolon-comment-empty-line]
[fixture:
names-and-headings/connector-end-keyword-semicolon-comment-whitespace-line]
[fixture:
names-and-headings/connector-end-keyword-semicolon-comment-end-of-text]
[fixture: names-and-headings/connector-end-keyword-semicolon-end-of-text] [test:
agentflow: U+2028 after the keyword at the end of a flow name before a semicolon
and a comment] [test: agentflow: vertical tab after the semicolon after the
keyword at the end of a flow name before a comment] [test: agentflow: form feed
after the semicolon after the keyword at the end of a flow name before a
comment] [test: agentflow: U+3000 after the semicolon after the keyword at the
end of a flow name before a comment] [test: agentflow: no-break space after the
semicolon after the keyword at the end of a flow name before a comment] [test:
agentflow: U+2028 after the semicolon after the keyword at the end of a flow
name before a comment] [test: agentflow: U+2029 after the semicolon after the
keyword at the end of a flow name before a comment] [test: agentflow: U+3000
after the semicolon after the keyword at the end of a connector name before a
comment] [test: agentflow: a tab before the keyword at the end of a flow name
before a semicolon and a comment] [test: agentflow: a no-break space before the
keyword at the end of a flow name before a semicolon and a comment] [test:
agentflow: U+2029 after the keyword at the end of a flow name before a semicolon
and a comment]

The same holds for a name that holds a directive before that keyword and none
after it, as `I %%{x}%% end`, also before a `;`:
`connector I %%{x}%% end ; %%{y}%%` is printed
`connector I %%{x}%% end %%{y}%%`, `connector I %%{x}%% end ; %% style:#x;` is
printed `connector I %%{x}%% end; %% style:#x;`, and
`connector style:#%%{x}%% end; %% c` is printed
`connector style:#%%{x}%% end;%% c`. A `;` that the printer drops goes with the
spaces and tabs around it: `connector I %%{x}%% end  ;%% c` and
`connector I %%{x}%% end;  %% c` are printed `connector I %%{x}%% end%% c`, and
`connector I %%{x}%%end ;  %% c` is printed `connector I %%{x}%%end%% c`. A
statement that is printed as written keeps its whitespace, as
`flow I %%{x}%% end  ;  ` does where the next line is `end;C[style:#z];;D`. None
of this holds where removing an unclosed directive joins the word to the id
before it, since it is no keyword then: `connector I%%{x: a end;%% c` is printed
`connector I%%{x: a end %% c`.

[test: agentflow: an ignored semicolon after a name in a flow statement printed
as written] [test: agentflow: a comment touching the semicolon after a directive
and end] [test: agentflow: spaces after the semicolon after a directive and end]
[test: agentflow: a tab before two semicolons after a directive and end] [test:
agentflow: an unclosed directive before end in a name of one part] [test:
agentflow: an unclosed directive before end in a name of several parts] [test:
agentflow: CRLF after a comment that follows a directive and end] [test:
agentflow: a no-break space before the semicolon after a directive and end]
[test: agentflow: a directive between I and end, a semicolon and a comment]
[test: agentflow: a directive between I and global in a flow name] [test:
agentflow: an empty string and a directive before end in a name] [test:
agentflow: a directive before end after click and U+00A0] [test: agentflow: a
semicolon at line end after a directive and end] [test: agentflow: spaces after
a directive and end without a semicolon] [test: agentflow: a directive before
end and a semicolon that stays] [test: agentflow: a directive before end and a
semicolon that the line rule ignores] [test: agentflow: a kept ignored semicolon
after a directive and end] [test: agentflow: a directive touching end and a
semicolon] [test: agentflow: spaces after end that a directive touches] [test:
agentflow: a comment touching end that a directive touches] [test: agentflow: a
semicolon at line end after end that a directive touches] [test: agentflow: a
directive before end and a semicolon before a directive] [test: agentflow: a
directive and end before an empty statement in a flow] [test: agentflow: spaces
around the semicolon after a directive and end] [test: agentflow: a directive
touching end in a name of several parts] [test: agentflow: a comment touching
end that a directive touches in a name of several parts] [test: agentflow: a
number between a directive and end] [test: agentflow: an unclosed directive
joins end to a connector id]

Where the name is just `end` or `global`, directives before it stand in the gap
after `flow` or `connector`. Since mermaid.js removes them before it reads the
name, `connector %%{x}%%end %% c` is printed `connector %%{x}%%end%% c`, and
`connector %%{x}%%end%%{y}%%%% c` stays as written.

[test: agentflow: a directive before end and a spaced comment] [test: agentflow:
a directive before end touching a semicolon] [test: agentflow: two directives
before end and a semicolon] [test: agentflow: a directive before a flow named
end] [test: agentflow: a directive before a connector named global] [test:
agentflow: directives on both sides of end before a comment]

Before a `;` that stays on a [kept line](#kept-lines), the end of a name keeps
its whitespace where removing it would form an entity: `flow F%% style:#x ;;B`
keeps the space before `;;`. A directive after the name changes nothing, since
mermaid.js removes it before it reads the text:
`flow F%% style:#x %%{init: {}}%%;;B` keeps the space before the directive, and
without it the text is rejected by mermaid.js, whether one directive, directives
that touch each other, or three semicolons stand there, and in a connector
heading as well. Where whitespace follows the directive, no entity forms with or
without the space before it, and that space stays as written; one space is the
form that [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for
spaces and tabs beside a directive between two units, since a directive is the
same kind of mark as a block comment (the row A comment between two things, as
Prettier prints `x = a/*c*/+b;` as `x = a /*c*/ + b;`):
`flow F%% style:#x %%{init: {}}%% %%{a}%%;;B` and
`flow F%% style:#x %%{init: {}}%% ;;B` are unchanged, as is
`accDescr {style:#x} flow F %%{init: {}}%% %%{a}%%;;B`. Where no statement
follows the `;`s on their line, the printer drops them with the whitespace
before them, so no entity forms: `flow F%% style:#x ;;` is printed
`flow F%% style:#x` (see [Semicolons](#semicolons)).

[fixture: names-and-headings/heading-entity-gap-before-kept-semicolons] [test:
agentflow: an entity-shaped connector name before a semicolon on a joined line]
[fixture: names-and-headings/heading-entity-gap-on-line-joined-by-directive]
[fixture:
names-and-headings/heading-entity-gap-before-dropped-semicolons-trailing]
[fixture:
names-and-headings/heading-entity-gap-before-directive-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-before-directive-and-dropped-semicolons-trailing]
[fixture:
names-and-headings/heading-entity-gap-before-directive-and-three-semicolons]
[fixture:
names-and-headings/heading-entity-gap-before-touching-directives-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-digits-before-directive-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-short-before-directive-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-connector-before-directive-and-kept-semicolons]

[fixture:
names-and-headings/heading-entity-gap-before-two-directives-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-before-directive-and-space-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-after-directive-before-kept-semicolon]
[fixture:
names-and-headings/heading-nonentity-gap-before-two-directives-and-kept-semicolons]

Where only `;`s and whitespace other than U+2028 and U+2029 follow such a
heading, the `;` are dropped as [Semicolons](./flowchart.md#semicolons) says:
`flow F%% style:#x ;;` is printed `flow F%% style:#x`, and so is a `connector`
heading. On a heading line that keeps its `;`, the spaces, tabs, and form feeds
after the last one are not printed, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints none at the
end of a line: `flow F[style:#x];%%{x}%%;` with two spaces after it is printed
without them, and so is `global%% style:#x ;;`, where `%%` starts a comment.
Where a `;` that mermaid.js reads as an empty statement follows the heading, as
in `flow F[style:#x];%%{x}%%;;`, the line is printed as written, those spaces
and tabs included.

[fixture:
names-and-headings/heading-entity-gap-before-dropped-semicolons-trailing]
[fixture: names-and-headings/heading-entity-gap-before-dropped-semicolons-tab]
[test: agentflow: a form feed after the semicolons that end a heading line]
[fixture: names-and-headings/heading-three-semicolons-two-ignored-trailing]
[fixture: names-and-headings/heading-title-directive-semicolon-trailing]
[fixture:
names-and-headings/heading-entity-gap-global-before-kept-semicolons-trailing]
[fixture:
names-and-headings/heading-title-directive-two-semicolons-trailing-kept]
[fixture:
names-and-headings/heading-entity-gap-connector-before-directive-and-kept-semicolons]
[fixture:
names-and-headings/heading-entity-gap-before-directive-and-three-semicolons]

Where removing the whitespace forms no entity, the usual trimming still applies.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no whitespace
for spaces and tabs before a `;` that ends a statement, as Prettier prints `a ;`
as `a;`, so `accDescr {style:#x} flow F ;;B` is printed with `flow F;;B`, and
`accDescr {style:#x} flow F %%{init: {}}%%;;B` keeps `flow F %%{init: {}}%%;;B`.

[fixture: names-and-headings/heading-nonentity-gap-before-kept-semicolons]
[fixture:
names-and-headings/heading-nonentity-gap-before-directive-and-kept-semicolons]

The same holds before a `;` that the printer keeps because the `;` that the line
rule ignores at the end of a comment follows it:
`flow Front#fin ;  %% style:#x;` is printed `flow Front#fin ; %% style:#x;`,
since `flow Front#fin; %% style:#x;` has the entity `#fin;` in its name, which
mermaid.js rejects. A directive between the two changes nothing:
`flow Front#fin ;  %%{x}%% %% style:#x;` is printed
`flow Front#fin ; %%{x}%% %% style:#x;`. The end of a name that is a `#` and one
or more word characters forms the entity wherever the `#` stands (`Fr#ont`,
`F#r#ont`, `Front #fin`, `Front#38`), in a connector heading, and in a flow in a
flow. The whitespace before the `;` is printed as written, a tab included, since
removing it is rejected in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where only closed directives and comments follow the `;` on its line, the
printer drops the `;` and the whitespace before it: `flow Front#fin ;  %% c` is
printed `flow Front#fin %% c`, and `flow Front#fin ;  %%{x}%%` is printed
`flow Front#fin %%{x}%%`. The statement-ending semicolon follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as in
[flowchart](./flowchart.md#semicolons), and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before the comment, as Prettier prints `x = 1;   // c` as
`x = 1; // c`. A `#` that no word character follows forms no entity:
`flow Front# ;  %% style:#x;` is printed `flow Front#; %% style:#x;`.

[fixture:
names-and-headings/heading-entity-name-end-semicolon-directive-space-kept]
[fixture:
names-and-headings/heading-entity-name-middle-hash-semicolon-directive-space-kept]
[fixture:
names-and-headings/heading-entity-name-two-hashes-semicolon-directive-space-kept]
[fixture:
names-and-headings/heading-entity-name-number-semicolon-directive-space-kept]
[fixture:
names-and-headings/heading-entity-name-after-space-semicolon-directive-space-kept]
[fixture:
names-and-headings/connector-entity-name-end-semicolon-directive-space-kept]
[fixture:
names-and-headings/heading-nested-entity-name-end-semicolon-directive-space-kept]
[fixture:
names-and-headings/heading-entity-name-end-two-directives-semicolon-space-kept]
[fixture: names-and-headings/heading-entity-name-end-semicolon-comment-dropped]
[fixture: names-and-headings/heading-entity-name-end-directive-only] [fixture:
names-and-headings/heading-entity-name-end-semicolon-alone-dropped] [fixture:
names-and-headings/heading-hash-name-end-semicolon-directive-space-dropped]
[fixture:
names-and-headings/heading-plain-name-end-semicolon-directive-space-dropped]
[fixture:
names-and-headings/connector-entity-name-semicolon-open-directive-kept]
[fixture:
names-and-headings/connector-entity-name-semicolon-directive-ignored-semicolon-kept]
[fixture:
names-and-headings/connector-entity-name-semicolon-comment-ignored-semicolon-kept]
[fixture:
names-and-headings/connector-entity-name-two-semicolons-directive-kept]
[fixture:
names-and-headings/connector-entity-name-semicolon-comment-line-dropped]
[fixture:
names-and-headings/connector-entity-name-semicolon-two-comment-lines-dropped]
[fixture:
names-and-headings/connector-entity-name-semicolon-empty-line-directive-dropped]
[fixture:
names-and-headings/connector-entity-name-semicolon-whitespace-line-directive-dropped]
[fixture:
names-and-headings/connector-entity-name-semicolon-directive-end-of-text-kept]
[fixture:
names-and-headings/connector-entity-name-semicolon-comment-end-of-text-dropped]
[fixture:
names-and-headings/connector-entity-name-semicolon-end-of-text-dropped] [test:
agentflow: U+2028 between a semicolon that a directive follows and an
entity-shaped name end] [test: agentflow: U+2029 between a semicolon that a
directive follows and an entity-shaped name end] [test: agentflow: a tab between
an entity-shaped name end and a semicolon that a directive follows] [test:
agentflow: no-break space between an entity-shaped name end and a semicolon that
a directive follows]

The whitespace after the word `flow`, `connector`, or `global` is one space,
however many spaces or tabs were written: the word takes one whitespace
character, and mermaid.js trims the rest from the name. This is the form of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for a keyword before
what it takes: Prettier prints `return  x;` as `return x;`. `flow   F["T"]` is
printed `flow F["T"]`, and `global` followed by spaces is printed `global`,
since [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes spaces
and tabs at the end of a line, as Prettier prints `a = 1;   ` as `a = 1;`.

[fixture: names-and-headings/heading-word-gap-collapsed]

A directive in the gap is placed as under [Directives](#directives).

[fixture: names-and-headings/heading-word-gap-beside-directive]

This holds where the name is a single part; a name of several parts is kept as
written, as above.

[fixture: names-and-headings/name-heading-title-multi-part-name-kept]

A U+2028 or U+2029 in the gap is printed as one space, as one before a word is
(see [Line separators](./sequence.md#line-separators)).

[test: agentflow: U+2028 after the flow word] [test: agentflow: U+2029 after the
connector word]

A whitespace-only name before an explicit title keeps its written characters:
removing them would remove the required name.

[fixture: names-and-headings/whitespace-name-before-title]

Otherwise keep all source text from the first name part through the last:
quoted/markdown padding, erased `click`, empty description/string/markdown/call
forms, their gaps and continuation columns. These parts belong to the name even
when Mermaid drops them from its id. The padding of a name stays, since two
flows whose names differ only by it are drawn differently from the same two
written alike, in every version that counts, with either layout:
`flow " F " tail` with `flow "F" tail`, and `flow "F  G" tail` with
`flow "F G" tail` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Unlike flowchart, Agentflow does not reject this use of `click` or read LF after
`end` as name text. A connector has a name but no closing `end`.

[fixture: names-and-headings/name-collapse-unsafe] [fixture:
names-and-headings/name-click-reindent-unsafe] [fixture:
names-and-headings/name-quoted-tail] [fixture:
names-and-headings/name-whitespace-only] [fixture:
names-and-headings/directive-after-erased-string]

After name text read as a click id, exactly one whitespace character ends that
reading. Keep that character, including a tab or LF: removing it at the end of a
click-id name line changes the drawing in every version that counts, with either
layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Before the title of a flow, removing it changes the drawing in every version
that counts with the default layout `elk`, and every version that counts rejects
the changed form with the layout `dagre`; before the title of a connector,
removing it changes the drawing in every version that counts, with either
layout; before data, every version that counts rejects the changed form, with
either layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
before a following statement, including one after a `;` that becomes a line
break, removing it changes the drawing in every version that counts, with either
layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Drop a space or tab where nothing follows it but whitespace, line breaks, and
separators: the text then ends the id, as at EOF without the character, and the
Db and the figure are the same. When only whitespace, line breaks, and
separators follow a click id, its exit space or tab ends the printed line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes it. A `;`
that the line rule ignores leaves no following text for this decision.

[fixture: names-and-headings/click-exit-before-ignored-semicolon] [fixture:
names-and-headings/name-exit-space-before-statement-kept] [fixture:
names-and-headings/name-exit-space-before-separator-statement-kept] [fixture:
names-and-headings/name-exit-space-before-blank-end-dropped]

Additional whitespace belongs to the next name part. Empty strings and empty
markdown strings erase no such ending character. If whitespace already separates
an erased form from later name text, it has ended the click reading: do not take
another LF after the name or add a blank line. In connector names, text directly
after an erased empty string may begin with `;`. When LF ends that click-id
text, keep it before the statement-separating LF; removing it would merge the
next statement into the name and can reject it.

[fixture: names-and-headings/connector-empty-string-adjacent-semicolon-exit]
[fixture: names-and-headings/connector-empty-string-adjacent-text-exit]
[fixture: names-and-headings/click-empty-string-lf-body] [fixture:
names-and-headings/click-empty-markdown-eof-tab] [fixture:
names-and-headings/directive-before-click-exit] [fixture:
names-and-headings/empty-string-before-name-space] [fixture:
names-and-headings/empty-string-before-name-lf] [test: agentflow:
empty-string-before-name-ls-flow] [test: agentflow:
empty-string-before-name-ls-connector] [fixture:
names-and-headings/click-empty-markdown-connector-tab] [fixture:
names-and-headings/click-empty-markdown-lf-body] [fixture:
names-and-headings/click-empty-markdown-space-semicolon] [fixture:
names-and-headings/click-empty-string-connector-tab] [fixture:
names-and-headings/click-empty-string-eof-tab] [fixture:
names-and-headings/click-empty-string-space-semicolon] [fixture:
names-and-headings/name-exit-lf-empty-line] [fixture:
names-and-headings/name-exit-lf-semicolon] [fixture:
names-and-headings/name-exit-tab-eof] [fixture:
names-and-headings/name-ordinary-fragment-blank] [fixture:
names-and-headings/name-click-exit-before-data-tab] [fixture:
names-and-headings/name-click-exit-connector] [fixture:
names-and-headings/name-click-exit-before-title-tab]

A name read as a click id that reaches EOF with no exit character keeps its text
as written; the only addition is the final LF of
[Final newline](#final-newline). Prettier adds the final line break, so a click
id that reaches EOF gains one LF without an extra blank line.

[fixture: names-and-headings/name-click-exit-eof]

Whitespace taken by an unclosed directive is removed before the click id is
read, so it supplies no exit character and can be dropped at EOF.

[test: agentflow: click id before taken EOF whitespace]

Ordinary blank gaps after the character ending click-id text follow Blank lines.

[fixture: names-and-headings/name-exit-lf-empty-line] [fixture:
names-and-headings/name-ordinary-fragment-blank]

When a separator `;` becomes a line break, drop a final name part made only of
whitespace after an empty description block: whitespace before `;` is name text,
but whitespace before the printed LF is not. After an empty description block,
the final whitespace-only name part becomes line-end whitespace when `;` becomes
a line break, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes it where it consists of spaces and tabs. Keep it when the semicolon
stays on its line under Kept lines.

[fixture: names-and-headings/empty-description-kept-separator]

This applies to flow and connector names, spaces, tabs, runs of spaces, a
separator followed by LF, and repeated separators.

[fixture: names-and-headings/empty-description-space-flow] [fixture:
names-and-headings/empty-description-tab-flow] [fixture:
names-and-headings/empty-description-two-spaces-flow] [fixture:
names-and-headings/empty-description-separator-lf] [fixture:
names-and-headings/empty-description-separated-semicolons] [fixture:
names-and-headings/empty-description-space-connector] [fixture:
names-and-headings/empty-description-tab-connector] [fixture:
names-and-headings/empty-description-two-spaces-connector]

In a name of several parts, a last part of unquoted whitespace is dropped in the
same way also after another part than an empty description block, and also where
it holds a character that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) does not cover, such
as a no-break space or U+2028: `connector I ""` followed by a no-break space,
`;`, and `%% c` is printed `connector I "" %% c`, which mermaid.js draws as the
written text. Where that part is the only text of the name, as a no-break space
after `click ""` and a line break, it stays where the `;` goes, since mermaid.js
rejects a name without a text. A string or Markdown string that holds only
whitespace stays too. Where either of them stays, the comment takes the spaces
and tabs before the dropped `;` as after any other name: `connector """ "`
followed by two spaces, `;`, and `%% c` is printed `connector """ " %% c`.

[test: agentflow: last U+00A0 part, other text in the name] [test: agentflow:
last U+00A0 part before a semicolon and a comment] [test: agentflow: last U+2028
part before a semicolon and a comment] [test: agentflow: U+00A0 as the only text
after a click id] [test: agentflow: U+00A0 after a click id, then a directive]
[test: agentflow: U+00A0 after a click id, other text too] [test: agentflow:
blank string before spaces, a semicolon and a comment] [test: agentflow: U+00A0
and spaces as the only text before a semicolon]

Input (escaped): `"agentflow-beta TB\nflow F accDescr {} ;A\nend"`.

[fixture: names-and-headings/empty-description-space-flow]

Output
([names-and-headings/empty-description-space-flow-output.mmd](../tests/fixtures/agentflow/names-and-headings/empty-description-space-flow-output.mmd)):

```mmd
agentflow-beta TB
  flow F accDescr {}
    A
  end
```

### Single space gaps

In `style`, `classDef`, `class`, `linkStyle`, and click statements, the grammar
takes exactly one whitespace character in the gaps after the keyword, before the
styles, before a class value or an interpolation name, and before a tooltip or a
target, and a second character where a token is expected can reject. A tab that
is the whole of the gap between two words or marks of such a statement is
printed as one space: a tab between `class` and `A` gives `class A c`. A tab
beside a directive is no such gap. This follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
flowchart prints one space in the same gaps, and every version that counts draws
the figure, the link, and the tooltip the same with either character (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: single-space-gaps/classdef-first-tab] [fixture:
single-space-gaps/tab-gaps-spaced] [fixture:
single-space-gaps/link-style-tab-gaps-spaced]

Whitespace after that one character, before the first style of a `style`, a
`classDef`, or a `linkStyle`, is text of that style. The spaces and tabs there
are left out: `style A  fill:red` is printed `style A fill: red` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
They stay before a `fill` that starts the first style of a `linkStyle` with link
numbers, and, in a text that sets the look to `handDrawn`, before a `stroke:`
that starts the first style of any `linkStyle`, since every version that counts
draws `linkStyle 0  fill:red` differently with one space, and
`linkStyle 0  stroke:red` with that look (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: single-space-gaps/style-first-spaces] [fixture:
single-space-gaps/linkstyle-first-spaces] [fixture:
single-space-gaps/link-style-space-before-first-fill-and-stroke] [fixture:
single-space-gaps/link-style-space-before-first-fill-and-stroke-hand-drawn-kept]

A directive before the first style has a space on each side, as in
[flowchart](./flowchart.md#whitespace-between-tokens):
`style A %%{init: {}}%%fill:red` is printed `style A %%{init: {}}%% fill: red`,
and every version that counts draws the figure the same. This follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have).
Before such a `fill` or `stroke:` of a `linkStyle`, no space is added:
`linkStyle 0 %%{init: {}}%%fill :red` is printed
`linkStyle 0 %%{init: {}}%%fill: red`.

[fixture: single-space-gaps/style-directive-gap] [fixture:
single-space-gaps/style-directive-before-the-styles-spaced] [fixture:
single-space-gaps/link-style-directive-before-the-styles-spaced]

Empty style-list items, escaped classDef commas, and the order and repetition of
styles stay as written. Swapping two styles that set the same property in a
`style` list, in a `classDef` list, in a numbered `linkStyle` list, or in a
`linkStyle default` list changes the drawing. Each style has no whitespace
before the colon of its key and one space after it where the value is not empty.
The colon gives a style its value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it, for spaces
and tabs, no space before and one after, as Prettier prints `fill :#f00` in CSS
as `fill: #f00;`. The `,` between styles has no whitespace before it and one
space after it: `style A fill :#f00,stroke:  #333` is printed
`style A fill: #f00, stroke: #333`. This is the form of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs
beside a comma: Prettier prints `f(a,b)` as `f(a, b);`. A `,` that a string
holds in a `classDef` or a `linkStyle`, or that a comment that is not closed
holds, is the exception: the whitespace around it stays as written (see below).

[fixture: single-space-gaps/style-colon-spaced] [fixture:
single-space-gaps/same-property-style-list] [fixture:
single-space-gaps/same-property-classdef-list] [fixture:
single-space-gaps/same-property-link-style-list] [fixture:
single-space-gaps/same-property-link-style-default-list]

The colon of a key in a style is the first `:` that no backslash escapes and no
string or comment holds: CSS reads `\:` as a character of a name, the text of a
string as characters of a value, and the text of a comment is no part of a
declaration (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
`classDef c fill\:red:blue` is printed `classDef c fill\:red: blue`,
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
whitespace around the `:` in it. Every version that counts draws a `linkStyle`
that holds an unclosed string opened with `'`, and a `classDef` that holds it
directly after the `:` of its key, differently from the same text with the `:`
of the string printed as the colon of a key (`linkStyle 0 'a: b`,
`classDef k font-family:'a: b`) (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: single-space-gaps/class-def-colon-escaped-kept] [fixture:
single-space-gaps/class-def-colon-in-comment-kept] [fixture:
single-space-gaps/style-colon-in-string-kept] [fixture:
single-space-gaps/style-colon-in-open-string-kept] [fixture:
single-space-gaps/class-def-colon-in-open-string-after-key-kept] [fixture:
single-space-gaps/link-style-colon-in-open-string-after-value-kept]

A run of spaces and tabs between the words of a style is printed as one space,
and whether whitespace stands between two words stays as written: a run inside a
single-quoted string, inside a comment that is not closed, and the escape after
a backslash stay: the hexadecimal digits and the one space or tab that follows
them, or else the next character.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
between the words of a style, which are values that follow one another: Prettier
prints `margin: 1px    2px;` in CSS as `margin: 1px 2px;`.

[fixture: single-space-gaps/style-words-run-spaced] [fixture:
single-space-gaps/style-string-runs-kept] [fixture:
single-space-gaps/style-hex-escape-run-spaced]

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

[fixture: single-space-gaps/style-comma-in-unclosed-comment-kept] [fixture:
single-space-gaps/comma-in-unclosed-comment-tab-kept] [fixture:
single-space-gaps/link-style-default-unclosed-string-and-comment-semicolon-kept]

A `,` that a single-quoted string holds is a character of the string, and the
whitespace around it stays as written, before the `,` and after it, in a
`classDef` and a `linkStyle`: `classDef k content:'a ,  b'` is printed
`classDef k content: 'a ,  b'`. mermaid.js draws such a `,` as `;` in the
`style` attribute of a link, and as ` !important;` in the style sheet of a
`classDef`, with the whitespace around it as written, so the other form,
`classDef k content: 'a, b'`, draws the string differently in every version that
counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A `style` draws both forms the same in every version that counts, so it is
printed as around any other `,`: `style A content:'a ,  b'` is printed
`style A content: 'a, b'` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: single-space-gaps/class-def-string-comma-kept] [fixture:
single-space-gaps/link-style-string-comma-kept] [fixture:
single-space-gaps/link-style-default-string-comma-kept] [fixture:
single-space-gaps/style-string-comma-spaced]

In these statements, a string ends at the next `'` that no backslash escapes,
and one that is not closed runs to the end of the style. A `,` that stands
before the end of the string is a character of it:
`classDef k content:'a\',  b'` and `classDef k content:'a ,  b ,  c'` are
printed with the string as written, and so is `classDef k content: 'a ,  b`,
which is not closed. A `,` after the end of the string is printed as around any
other `,`: in `classDef k content:'a\\',  b:c` two backslashes and a quote end
the string, and the style is printed `classDef k content: 'a\\', b: c`; and
`classDef k opacity  :  1 ,  content:'a ,  b' ,  stroke-width  :  1` is printed
`classDef k opacity: 1, content: 'a ,  b', stroke-width: 1`. A run of spaces and
tabs after the end of the string stands between two words of the style, so it is
printed as one space, as any other run between words:
`classDef k content:'a ,  b'   x   y` is printed
`classDef k content: 'a ,  b' x y`, and `style A content:'a ,  b'   x   y` is
printed `style A content: 'a, b' x y` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A run of spaces and tabs inside the string, away from the `,`, stays as written
in that `style` too, as every run inside a string does (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`style A content:'a ,  b   c'   x   y` is printed
`style A content: 'a, b   c' x y`. A `;` that ends the statement, a comment
after the last style, and the statements after a `;` on its line are no part of
the string, and the `;` that follows a string that is not closed ends the
statement as well, in a `style`, a `classDef`, and a `linkStyle`, with link
numbers or with `default`: `classDef k content:'a ,  b';` is printed
`classDef k content: 'a ,  b'`, and `classDef k content:'a ,  b' %% c` is
printed `classDef k content: 'a ,  b' %% c`. A directive inside the string or
between the styles does not keep the statement as written:
`classDef k content:'a %%{init: {}}%% ,  b'` is printed
`classDef k content: 'a %%{init: {}}%% ,  b'`.

[fixture: single-space-gaps/string-end-kept] [fixture:
single-space-gaps/string-unclosed-kept] [fixture:
single-space-gaps/string-end-spaced] [fixture:
single-space-gaps/comma-outside-string-spaced] [fixture:
single-space-gaps/string-run-after-spaced] [fixture:
single-space-gaps/string-comma-semicolon-and-comment-kept] [fixture:
single-space-gaps/string-comma-directive-kept] [fixture:
single-space-gaps/style-string-run-after-spaced] [fixture:
single-space-gaps/style-link-style-string-unclosed-kept] [fixture:
single-space-gaps/style-string-run-after-comma-kept] [fixture:
single-space-gaps/link-style-default-unclosed-string-and-comment-semicolon-kept]

A `linkStyle` with link numbers keeps whether whitespace follows the `,` before
a style that starts with `fill`, a run of whitespace becoming one space;
`fill-opacity` counts, as mermaid.js reads only the start. As
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
describes, mermaid.js adds `fill:none` when no link style starts with `fill`, so
adding a space after the comma before `fill` can change the drawing. Where
whitespace already follows that comma,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs.

[fixture: single-space-gaps/link-style-fill-after-comma-kept] [fixture:
single-space-gaps/link-style-fill-opacity-after-comma-kept]

In a text that sets the look to `handDrawn`, a `linkStyle`, with link numbers or
`default`, keeps it for a style that starts with `stroke:` too, since adding a
space before `stroke:` changes the SVG in every version that counts there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A text of which the formatter may miss a setting (frontmatter that it cannot
load, or a line that holds `%%}%%`) counts as one that sets it.

[fixture: single-space-gaps/link-style-stroke-after-comma-spaced] [fixture:
single-space-gaps/link-style-stroke-after-comma-hand-drawn-kept] [fixture:
single-space-gaps/link-style-stroke-after-comma-unloaded-frontmatter-kept]
[fixture: single-space-gaps/link-style-stroke-after-comma-removed-line-kept]

The other styles of such a statement, and `linkStyle default`, use the one form
(see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
Prettier prints a comma with no whitespace before it and one space after it;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form for
spaces and tabs beside the commas between the ordinary link styles. A `,` that a
string holds in a `classDef` or a `linkStyle`, or that a comment that is not
closed holds, is not one of them (see above). In a `linkStyle` or a `classDef`,
which can reach a link, a name that ends with `stroke` keeps whether whitespace
stands between it and the `:`, a run of whitespace becoming one space (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
The single space before the colon matches the one after it; the longer run in
`stroke   : red` lines up no column. Where successive lines have the same width
before the colon (`classDef c stroke   : red` and `classDef d stroke   : blue`),
their colons stand in one column with one space already, so the longer run adds
width and aligns nothing. On lines of different widths before the colon whose
longer runs put the colons in one column (`classDef c stroke   : red` and
`classDef dd stroke  : blue`), one space is printed.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no column of
colons for spaces and tabs: Prettier prints `a   : b` in CSS as `a: b`.

[fixture: single-space-gaps/stroke-colon-gap-run] [fixture:
single-space-gaps/stroke-colon-gap-run-same-width] [fixture:
single-space-gaps/stroke-colon-gap-run-aligned] [fixture:
single-space-gaps/link-style-stroke-before-colon-kept] [fixture:
single-space-gaps/class-def-stroke-before-colon-kept]

A `style` styles a node, and uses the one form. Prettier prints a comma with no
whitespace before it and one space after it;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form for
spaces and tabs beside the commas between the styles of a node. A `,` that a
comment that is not closed holds is not one of them (see above).

[fixture: single-space-gaps/style-stroke-before-colon-spaced]

A space after a backslash that ends a style of a `style` is read as nothing, and
no whitespace stands before the comma after it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs before a comma (Prettier prints `f(a,b)` as `f(a, b);`).

[fixture: single-space-gaps/style-backslash-space-dropped]

Outside a string and a comment, a style of a `linkStyle` that ends with
`stroke:` and at least one space or tab keeps one space there, wherever the
`stroke:` stands in the style (`x\:stroke: ` and `x: stroke: ` hold one), as in
[flowchart](./flowchart.md#whitespace-between-tokens).

[fixture: single-space-gaps/link-style-blank-stroke-value-one-space] [fixture:
single-space-gaps/link-style-blank-stroke-value-escaped-colon-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-after-colon-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-run-at-end-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-in-string-kept]

A style of a `linkStyle` that ends with a backslash keeps whether whitespace
stands after it, a run of whitespace becoming its first character, as in
[flowchart](./flowchart.md#whitespace-between-tokens).

[fixture: single-space-gaps/link-style-backslash-space-kept]

In a `classDef` a `,` after a backslash is part of its style, and a space
between the backslash and the `,` stays, since taking it away changes the
drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
in a `style` and a `linkStyle` the `,` ends a style whatever stands before it. A
space after a backslash before the `:` stays as well, and the whitespace after
that space goes, as in [flowchart](./flowchart.md#whitespace-between-tokens).
The space that stays is no whitespace beside the colon, since CSS reads the
character after a backslash as a character of the name.

[fixture: single-space-gaps/style-escaped-space-before-comma] [fixture:
single-space-gaps/style-backslash-before-comma] [fixture:
single-space-gaps/style-colon-escaped-space-kept] [fixture:
single-space-gaps/style-colon-escaped-space-run-dropped]

The first whitespace after the digits of a hexadecimal escape before the `:`
stays as well, and the whitespace after it goes, as in
[flowchart](./flowchart.md#whitespace-between-tokens):
`classDef k fil\6c   :red` is printed `classDef k fil\6c : red`.

[fixture: single-space-gaps/class-def-colon-hex-escape-space-kept] [fixture:
single-space-gaps/style-colon-hex-escape-space-kept]

The styles of a statement stay as written where a comment stands inside it,
before the end of its last style, where a directive stands between the `,` that
starts a style and its `:`, with only spaces and tabs around it, where a style
is all whitespace, or where a style holds a line break, U+2028, or U+2029
outside a directive, or its line holds a kept `;`. Any other directive inside
the statement does not keep its styles as written: the directive stays where it
stands, and since mermaid.js reads the styles without it, their gaps are
printed, except that a `:` keeps the whitespace around it where a directive ends
the name before it, stands beside it, or starts the value. A directive beside a
`,` between two styles stays there, and the gap on each side of it is printed as
it is without the directive: `style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is
printed `style A fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a
directive separates no two styles:
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. A directive or a
comment after the last style is no part of the statement, which is formatted as
usual (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: single-space-gaps/classdef-first-tab] [fixture:
single-space-gaps/style-comment-and-directive-after-last-style-formatted]
[fixture: single-space-gaps/linkstyle-first-spaces] [fixture:
single-space-gaps/style-first-spaces] [fixture:
single-space-gaps/styles-inner-gaps] [fixture:
single-space-gaps/style-comma-before-dropped] [fixture:
single-space-gaps/style-comma-beside-directive] [test: agentflow: U+2028 before
the comma of a style statement]

A style that starts with the `:` is printed as any other: one space after the
`:`, and the runs between its words as one space. Prettier prints one space
after a CSS colon, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs after the leading colon of a style. It gives
the one space for spaces and tabs between the words too, as above.
`style A :  red   x` is printed `style A : red x`.

[fixture: single-space-gaps/style-colon-first-run-spaced]

Where a style starts with `::`, as in `style A ::b`, the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `style A : :b`; where
nothing follows the first `:`, as in `style A :`, no space is added after it.

[fixture: single-space-gaps/style-colon-at-start-forms]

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

[fixture: single-space-gaps/style-colon-after-comma-touching] [fixture:
single-space-gaps/style-colon-after-comma-spaced] [fixture:
single-space-gaps/style-colon-after-comma-empty-value-and-double-colon]
[fixture: single-space-gaps/style-colon-after-comma-directive-kept]

The tab after linkStyle and the tab before an interpolation name each supply the
grammar's required single whitespace character; both are printed as one space
(see [Single space gaps](#single-space-gaps)).

[fixture: single-space-gaps/linkstyle-required-tab] [fixture:
single-space-gaps/interpolate-required-tab]

The `,` of a `class`, `click`, and `linkStyle` statement stays as written,
without a space after it, since every version of mermaid.js that counts rejects
`class A, B c`, `class A, , B c`, and the like (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
In a `classDef`, a space after the `,` between the names would move the name
after it into the style (`classDef a, b fill:red` gives `a` the style
`b fill:red`), so those names stay as written too (see
[Lists separated by commas](./compatibility.md#lists-separated-by-commas)).

[fixture: single-space-gaps/comma-lists-without-space-kept]

Input (escaped): `"agentflow-beta TB\nA\nclass\tA\tc\n"`.

[fixture: single-space-gaps/class-required-tab]

Output
([single-space-gaps/class-required-tab-output.mmd](../tests/fixtures/agentflow/single-space-gaps/class-required-tab-output.mmd)):

```mmd
agentflow-beta TB
  A
  class A c
```

### Arrows

One exterior space stands on each side of an arrow, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs beside another mark between two things (Prettier prints `x = a+b` as
`x = a + b;`). An edge id touches its @ and arrow. A directive beside an arrow
or an edge id is placed as under [Directives](./flowchart.md#directives). An
arrow is printed with the length that the examples in the documentation of
mermaid.js write, `-->`, `--x`, and `-.-`
([rule 3](./printed-form.md#3-a-spelling)): the extensions draw the same figure
where the layout does not read the length of a link. A text that selects a
layout that reads it keeps the counts (see
[The length of an arrow](./compatibility.md#the-length-of-an-arrow)). Agentflow
has only sequence `-->`, failure `--x`, and reference `-.-`, with their
extensions. Reference length counts dots. A following x may be vertex text; no
unsupported arrow family is introduced.

[fixture: arrows/arrow-cap-spelling] [fixture:
arrows/arrow-length-change-shortened] [fixture:
arrows/arrow-lengths-long-label-between-pipes] [fixture: arrows/arrow-lengths]
[fixture: arrows/edge-id] [fixture: arrows/marker-letter-vertex] [fixture:
arrows/three-kinds] [fixture: arrows/directive-beside-arrow]

An edge id after a data block touches it: a vertex statement takes no whitespace
after a data block except the one that an arrow reads, so
`A@{ shape: rect }e1@-->B` is accepted and `A@{ shape: rect } e1@-->B` is
rejected. A directive or an ignored `;` between the block and the edge id
touches both the block and the edge id:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a directive
between two units a space on each side, which every version that counts rejects
here (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`A@{ shape: rect }%%{x}%%e1@-->B` is printed `A@{ shape: rect }%%{x}%%e1@--> B`,
and `A@{ shape: rect };e1@-->B` keeps its `;` against the block and the edge id.

[fixture: arrows/edge-id-after-data-block-touches] [fixture:
arrows/edge-id-after-data-block-directive] [fixture:
arrows/edge-id-after-data-block-semicolon]

An edge id that starts as an arrow touches the shape or the data block before
it, as in `A["x"]--a@-->B`. In agentflow that is an edge id that starts with
`--`, `-.-`, or `-..-`; one such as `x--a`, `==a`, `-.a`, or `.-a` is read the
same after whitespace, and has one space before it. `A["x"]--a@-->B` stays
attached, since every version of mermaid.js that counts draws `A["x"] --a@-->B`
differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: arrows/edge-id-arrow-like-kept-attached] [fixture:
arrows/edge-id-not-arrow-like-gets-one-space]

Input (escaped): `"agentflow-beta TB\nA--xB"`.

[fixture: arrows/arrow-kind-change-unsafe]

Output
([arrows/arrow-kind-change-unsafe-output.mmd](../tests/fixtures/agentflow/arrows/arrow-kind-change-unsafe-output.mmd)):

```mmd
agentflow-beta TB
  A --x B
```

### Edge labels

Reuse [Link label form](./flowchart.md#link-label-form) and
[Arrow spacing](./flowchart.md#arrow-spacing) with their reasons. A label of
plain text (ASCII letters, digits, spaces, `_`, `,`, `?`, `!`, and `%%`), also
one written as a string whose quotes are removed, on the arrow `-->` or `--x` is
printed between two arrows, the form that the examples in the documentation of
mermaid.js use twice against none for the form between pipes (see
[The label of a link](./compatibility.md#the-label-of-a-link)): `A -->|x| B` is
printed `A -- x --> B`.

[fixture: edge-labels/pipes-to-arrows] [fixture:
quotes/edge-labels-with-percent]

So is a label that directives separate from its arrow: the directives stand
between the arrow that opens the label and its text, as between two arrows, so
`A -->%%{x}%%|text| B` is printed `A -- %%{x}%% text --> B`.

[fixture: edge-labels/pipes-to-arrows-after-directive] [fixture:
edge-labels/pipes-to-arrows-after-directive-quoted] [fixture:
edge-labels/pipes-to-arrows-after-directive-two] [fixture:
edge-labels/pipes-to-arrows-after-directive-cross] [fixture:
edge-labels/pipes-to-arrows-after-directive-over-lines]

The link stays as written where its line is printed as written or the line rule
of mermaid.js reads in it (see [Semicolons](./flowchart.md#semicolons)), since
no space is put beside the directives there, and mermaid.js can read an arrow,
directives, and a text that touch as another arrow, as `--%%{init: {}}%%x` as
`--x`. It also stays where a line break between the arrow and the `|` is kept,
and where a U+2028 or a U+2029 stands between the arrow and the `|`, also one
that an unclosed directive takes.

[fixture: edge-labels/pipes-to-arrows-after-directive-written-line-kept]
[fixture: edge-labels/pipes-to-arrows-after-directive-line-rule-kept] [fixture:
edge-labels/pipes-to-arrows-after-directive-line-rule-semicolon-kept] [fixture:
edge-labels/pipes-to-arrows-after-directive-break-kept] [fixture:
edge-labels/pipes-to-arrows-after-directive-break-before-pipe-kept] [test:
agentflow label between pipes with U+2028 before a directive] [test: agentflow
label between pipes with U+2028 in an unclosed directive]

A label without directives stays between pipes too where writing it between two
arrows would change which `;` the line rule ignores, since the two forms have
their spaces at other places: `A["style:"]-->|text|B["#x;"]` stays.

[fixture: edge-labels/pipes-to-arrows-line-rule-kept] [fixture:
edge-labels/pipes-to-arrows-line-rule-same-reading] [fixture:
edge-labels/pipes-to-arrows-line-rule-two-links]

A statement written on several lines is compared with only the lines joined that
the printer joins. A line break inside a string stays, so `A["style:#x`, a line
break, and `style:"]-->|text|B["#65;"]` stays. In a statement that is printed as
written, as one with a data block of several lines where the printer indents
with tabs, a link also stays where writing its label otherwise would change
which `;` the line rule ignores.

[fixture: edge-labels/pipes-to-arrows-value-line-break-kept] [fixture:
edge-labels/pipes-to-arrows-markdown-value-line-break-kept] [fixture:
edge-labels/pipes-to-arrows-statement-as-written-kept] [fixture:
edge-labels/pipes-to-arrows-statement-as-written-same-reading] [fixture:
edge-labels/pipes-to-arrows-after-unclosed-directive-line]

Any other label keeps the pipe/split form it is written in, since split text can
contain a pipe, a label of blanks only is rejected between the arrows in every
version that counts, and only the arrows `-->` and `--x` can have a label
between two arrows (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: edge-labels/blank-pipe-label-kept]

Pipes touch the arrow and their label; split text has one exterior space. Print
one post-pipe gap. Only sequence/failure support split labels. Keep
string/markdown kind, bare continuation, and split semicolons, percent text and
line breaks; do not invent another string or split reference form. No space is
added between a string and the bare text that continues it, since mermaid.js
joins the two into one label: `A -- "first"second --> B` draws `firstsecond`,
and `A -- "first" second --> B` draws `first second`. A semicolon or line break
inside split-label text is part of the label value that mermaid.js reads before
the closing arrow. Removing a semicolon or replacing a line break with a space
changes the edge text in the Db, so both stay as written.

[corpus fixture: agentflow/lex-split-edge-semicolon-newline]

[fixture: edge-labels/edge-label-forms] [fixture:
edge-labels/split-pipe-content] [fixture: edge-labels/split-string-text-kept]

A string that keeps its quotes between pipes keeps its text, and the pipes touch
the arrow and the quotes: `A  -->  |"(x  y)"|B` is printed as
`A -->|"(x  y)"| B`. The pipes touch the arrow for the reason that
[Arrow spacing](./flowchart.md#arrow-spacing) gives.

[fixture: edge-labels/pipe-label-string-kept]

A string between pipes that holds a `/` after its start, and otherwise what a
label without quotes holds, is printed without the quotes, as
[rule 3](./printed-form.md#3-a-spelling) gives under [Quotes](#quotes):
`A -->|"a/b"| B` is printed `A -->|a/b| B`. With a `%%` in such a label the
quotes stay, since the label is rejected without them.

[fixture: edge-labels/pipe-label-with-slash-unquoted]

So does a closing pipe that was written apart from the closing quote, unless
[rule 3](./printed-form.md#3-a-spelling) prints the label without quotes and
between two arrows as under [Quotes](#quotes), since the documentation's two
labels use that form and none uses the quoted pipe form: `A-->|"x" |B` is
printed `A -- x --> B`.

[fixture: edge-labels/pipe-string-closing-touches] [test: agentflow: U+2028
between the closing quote and the `|` of an edge label]

Where the label of an edge between pipes ends at a comment, and only the closing
pipe follows the line break of the comment (`A -->|x  %% c`, a line break, and
`| B`), the label ends before the comment: a run of whitespace before the
comment, spaces, tabs, and the other whitespace of the specification (a no-break
space, U+3000, U+2003, U+2028, and U+2029 among it), alone or mixed, is printed
as one space. A U+2028 or U+2029 there stays where the space would make a
direction line of the comment (see [Direction](#direction)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too. The closing pipe stands on a line of
its own, at the level of the first line of the statement, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for a line that
closes a bracket (`A -->|x %% c` and `| B`). Where the comment holds a `;`, the
characters before it are printed as one space in the same way, and the spaces
and tabs after the `;` are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as in the label of a
vertex: `A -->|x  %% c;` and two spaces, a line break, and `| B` print
`A -->|x %% c;` and `| B`. Where the label goes on after the line break of the
comment, the spaces and tabs before the comment stay.

[fixture: edge-labels/label-comment-ends-label] [fixture:
edge-labels/label-comment-semicolon-ends-label] [fixture:
edge-labels/label-comment-label-goes-on] [test: agentflow: a no-break space
before a comment that ends the label of an edge] [test: agentflow: U+3000 before
a comment that ends the label of an edge] [test: agentflow: U+2003 before a
comment that ends the label of an edge] [test: agentflow: U+2028 before a
comment that ends the label of an edge] [test: agentflow: U+2029 before a
comment that ends the label of an edge] [test: agentflow: a tab before a comment
that ends the label of an edge] [test: agentflow: a no-break space before a
comment with a semicolon that ends the label of an edge] [test: agentflow:
U+3000 before a comment with a semicolon that ends the label of an edge] [test:
agentflow: U+2003 before a comment with a semicolon that ends the label of an
edge] [test: agentflow: U+2028 before a comment with a semicolon that ends the
label of an edge] [test: agentflow: U+2029 before a comment with a semicolon
that ends the label of an edge] [test: agentflow: a tab before a comment with a
semicolon that ends the label of an edge] [test: agentflow: every whitespace
character of the specification before a comment that ends the label of an edge]
[test: agentflow: every whitespace character of the specification before a
comment with a semicolon that ends the label of an edge] [test: agentflow: a run
of different whitespace characters before a comment that ends the label of a
vertex or of an edge]

Input (escaped): `"agentflow-beta TB\nA --> |x| B"`.

[fixture: edge-labels/pipe-label-gap]

Output
([edge-labels/pipe-label-gap-output.mmd](../tests/fixtures/agentflow/edge-labels/pipe-label-gap-output.mmd)):

```mmd
agentflow-beta TB
  A -- x --> B
```

### Labels

Ordinary bare exterior padding, which Mermaid discards, is dropped, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no whitespace
for spaces and tabs inside parentheses and square brackets (Prettier prints
`f( a )` as `f(a);`). Reuse
[Label inner whitespace](./flowchart.md#label-inner-whitespace) for the rest:
internal and quoted/markdown label text stays, and a label of spaces and tabs
only is printed as one space. A run of spaces inside a quoted label stays:
mermaid.js holds it in the text of the vertex, and a label long enough to wrap
is drawn with the run wider than one space by every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A label that stays without quotes keeps one leading and trailing space for
slash, backslash, dash, quote characters, and when `@` in the first word would
make it read as an edge id (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace));
put no space before slanted ?]/=] closers. Such a label stands after a comment
line or between `|`: `A[ /x/]` there is read otherwise without the space. A
label that is printed in quotes has no space beside them: `A[ /x/ ]` is printed
`A["/x/"]`. Agentflow label comments are different where the label goes on after
the line break of the comment: the spaces and tabs before the comment are label
content (the text of `A[before  %% c`, a line break, and `after]` is
`before  \nafter`), so preserve that padding, the comment and its
LF/continuation columns, including a closing bracket that belongs to the comment
rather than closing the shape. Where only the closing bracket follows the line
break of the comment, the label ends before the comment (the text of
`A[x  %% c`, a line break, and `]` is `x` in the Db, and it is also with another
whitespace character of the specification in place of the spaces, a no-break
space, U+3000, U+2003, U+2028, and U+2029 among them); a run of whitespace
before the comment, of one kind of character or of several, is printed as one
space. A U+2028 or U+2029 there stays where the space would make a direction
line of the comment (see [Direction](#direction)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too. A bare label is printed in quotes (see
[Labels that are drawn the same](./compatibility.md#labels-that-are-drawn-the-same)),
and the closing bracket stands on a line of its own, at the level of the first
line of the statement, as rule 1 gives for a line that closes a bracket. Where
the comment holds a `;`, the label is not quoted, the characters before the
comment are printed as one space in the same way, and the spaces and tabs after
the `;` are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): `A[x  %% c;` and two
spaces, a line break, and `]` print `A[x %% c;` and `]`. Where the label goes on
after the line break of such a comment, both spaces before it stay. Tildes
remain content. Shape spellings, entities and HTML remain authored. A shape
written with brackets is not written as a data block, since
`A@{ shape: circle, label: "x" }` draws another figure than `A(("x"))` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
For example, `&amp;` is not printed `&` (see
[A text that the tree holds whole](./printed-form.md#a-text-that-the-tree-holds-whole)).

[fixture: labels/labels-closers] [fixture: labels/labels-leading-sensitive]
[fixture: labels/labels-leading-at-sign] [fixture: labels/labels-padding]
[fixture: labels/quoted-label-space-run-kept] [fixture: labels/labels-tilde]
[fixture: labels/labels-trim-sensitive-unsafe] [fixture:
labels/slash-label-quoted] [fixture: labels/label-after-comment-padding-kept]
[fixture: labels/label-comment-ends-label] [fixture:
labels/label-comment-ends-label-spaces-and-comment-lines] [fixture:
labels/label-comment-semicolon-ends-label] [fixture:
labels/label-comment-semicolon-label-goes-on] [test: agentflow: a no-break space
before a comment that ends the label of a vertex] [test: agentflow: U+3000
before a comment that ends the label of a vertex] [test: agentflow: U+2003
before a comment that ends the label of a vertex] [test: agentflow: U+2028
before a comment that ends the label of a vertex] [test: agentflow: U+2029
before a comment that ends the label of a vertex] [test: agentflow: a tab before
a comment that ends the label of a vertex] [test: agentflow: a no-break space
before a comment with a semicolon that ends the label of a vertex] [test:
agentflow: U+3000 before a comment with a semicolon that ends the label of a
vertex] [test: agentflow: U+2003 before a comment with a semicolon that ends the
label of a vertex] [test: agentflow: U+2028 before a comment with a semicolon
that ends the label of a vertex] [test: agentflow: U+2029 before a comment with
a semicolon that ends the label of a vertex] [test: agentflow: a tab before a
comment with a semicolon that ends the label of a vertex] [test: agentflow:
every whitespace character of the specification before a comment that ends the
label of a vertex] [test: agentflow: every whitespace character of the
specification before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: a run of different whitespace characters before a comment that
ends the label of a vertex or of an edge] [fixture: labels/entity-kept]
[fixture: labels/string-closing-touches]

The padding inside the brackets of a flow/connector heading title follows
[Subgraph header](./flowchart.md#subgraph-header): drop it, including `[ T ]`,
as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces
and tabs in parentheses and square brackets (Prettier prints `f( a )` as
`f(a);`).

[fixture: names-and-headings/name-heading-touches-title]

Runs inside a flow title follow [Containers](#containers).

Input (escaped): `"agentflow-beta TB\nA[text]"`.

[fixture: labels/labels-quote-unsafe]

Output
([labels/labels-quote-unsafe-output.mmd](../tests/fixtures/agentflow/labels/labels-quote-unsafe-output.mmd)):

```mmd
agentflow-beta TB
  A["text"]
```

### Vertices and lists

Reuse [Whitespace between tokens](./flowchart.md#whitespace-between-tokens) and
[Kept as written](./flowchart.md#kept-as-written): touching is lexical, and
whitespace on both sides of & distinguishes a group from one id. `A&B` stays
without spaces, since every version of mermaid.js that counts reads `A & B` as
two vertices `A` and `B` instead of one vertex `A&B` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Keep tight id/shape/:::/data suffixes, property Identifiers, comma-bearing
single ids, occurrences and order. A `class` list has no space after its `,`, as
[Single space gaps](#single-space-gaps) says. An empty item of that list is left
out with its comma: `class ,A,,B, c` is printed `class A,B c`. Such a comma
separates nothing, and every version of mermaid.js that reads an agentflow
diagram draws the two forms alike (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)). A
list of commas alone is one comma, since the statement needs a list:
`class ,, c` is printed `class , c`. A comma that ends a directive that is not
closed stays, since without it the directive takes the id after it:
`class A,%%{x y,B c` is printed as written. The `:::` that joins an id and its
class stays joined: the class is a part of how the statement names one vertex, a
colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). A style
target, a class suffix, the second id of a `class` statement and a vertex id
that contain commas are each one Identifier, and only the grammar's own id lists
split at commas. Their commas stay without a space after them:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a comma one
space after it, as Prettier prints `f(a,b)` as `f(a, b);`, but every version
that counts rejects the vertex id `A, B`, the class suffix `A:::c, d` and the
class `class A c, d`, and draws `style A, B fill: red` as the vertex `A,`
instead of `A,B` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Do not sort lists or manufacture a trailing comma. `class A c` gets no comma,
since `class A, c` looks like a list of two nodes and no class, though
mermaid.js reads it as `class A c` and every version that counts draws the two
alike (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
property operands are Identifiers, not numbers to rewrite.

[fixture: vertices-and-lists/class-list-holes] [fixture:
vertices-and-lists/class-list-holes-between-and-at-ends] [fixture:
vertices-and-lists/class-list-commas-alone] [fixture:
vertices-and-lists/class-list-holes-beside-directives] [fixture:
vertices-and-lists/class-list-holes-beside-unclosed-directives] [fixture:
vertices-and-lists/class-list-holes-before-a-semicolon] [fixture:
vertices-and-lists/class-id-no-comma-added] [fixture:
vertices-and-lists/groups-suffixes] [fixture:
vertices-and-lists/comma-vertex-id] [fixture:
vertices-and-lists/comma-style-target] [fixture:
vertices-and-lists/comma-class-suffix] [fixture:
vertices-and-lists/comma-second-class-id]

Input (escaped): `"agentflow-beta TB\nA&B"`.

[fixture: vertices-and-lists/ampersand-id]

Output
([vertices-and-lists/ampersand-id-output.mmd](../tests/fixtures/agentflow/vertices-and-lists/ampersand-id-output.mmd)):

```mmd
agentflow-beta TB
  A&B
```

### Metadata blocks

Reuse [Data blocks](./flowchart.md#data-blocks): embedded contents are outside
the syntax tree. Keep each complete `@{...}` separately on its written vertex or
flow/connector heading, with adjacency, directives, aliases, unknown/prototype
keys, scalar/array/empty/multiline content. Agentflow's later routing and domain
aliases do not authorize rewriting or merging the YAML. Content-only rejection
uses the specified opaque reading; a raw rejection has no Db, and delimiter
failures remain failures. mermaid.js does not remove a comment line inside a
block of a diagram of up to 50,000 characters, so the line is a part of the
block and moves as its other lines do.

[fixture: metadata-blocks/comment-line-moved-with-the-block]

[fixture: metadata-blocks/metadata-adjacent] [fixture:
metadata-blocks/metadata-alias-rewrite-unsafe] [fixture:
metadata-blocks/metadata-multiline]

A `label` keeps the whitespace that YAML reads as a part of it, inside the
quotes of a quoted one and between the words of a plain one, as in
[Data blocks](./flowchart.md#data-blocks): a label that wraps is drawn with the
spaces that it holds, so a label with two spaces between two words, with spaces
at its start, or with spaces at its end is drawn differently from the same label
with one space between its words and none at its ends (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: metadata-blocks/label-leading-run-kept] [fixture:
metadata-blocks/label-middle-run-kept] [fixture:
metadata-blocks/label-trailing-run-kept] [fixture:
metadata-blocks/label-tabs-kept]

The whitespace at the end of a line of a `label` that is a literal block, a
folded block, or a string in double quotes written over several lines stays as
written too, as in [Data blocks](./flowchart.md#data-blocks): the label holds
it, and a label is drawn with the whitespace that it holds. A label that wraps,
with two spaces or a tab at the end of one of its lines, is drawn with the last
word of that line at another place than the same label without them. The label
`Alpha` followed by three spaces on one line of a literal block, with `Beta` on
the next line, is drawn on one line, `Alpha Beta`, where the same label without
the three spaces is drawn on two lines (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: metadata-blocks/label-literal-last-line-end-kept] [fixture:
metadata-blocks/label-literal-last-line-tab-end-kept] [fixture:
metadata-blocks/label-literal-line-end-kept] [fixture:
metadata-blocks/label-folded-line-end-kept] [fixture:
metadata-blocks/label-folded-line-tab-end-kept] [fixture:
metadata-blocks/label-quoted-lines-line-end-kept] [fixture:
metadata-blocks/label-quoted-lines-line-tab-end-kept]

The entries of a block print as `key: value`, as
[Data blocks](./flowchart.md#data-blocks) says, also the entries of a nested
mapping.

[fixture: metadata-blocks/entry-spacing-nested]

A block on one line is printed with one space inside each end, and stays as
written in the cases listed under [Data blocks](./flowchart.md#data-blocks). A
block with a directive is padded too, and its colons stay as written:
`A@{%%{init: {}}%%x:1}` is printed `A@{ %%{init: {}}%%x:1 }`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the colon no
space after it: Prettier's YAML formatter prints the flow mapping `{x:1}` as
`{ x:1 }`, since YAML reads `x:1` as one key, and `x: 1` is the key `x` with the
value `1`, which is another content. Where the key is one that mermaid.js reads,
the picture changes too: it draws `A@{%%{init: {}}%%label:Hi}` with the label
`A` and `A@{%%{init: {}}%%label: Hi}` with the label `Hi` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the line of a block is too long it prints on lines, one entry on each,
under the conditions listed there, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

[fixture: metadata-blocks/long-split] [fixture: metadata-blocks/one-line-padded]
[fixture: metadata-blocks/one-line-space-only-padded] [fixture:
metadata-blocks/one-line-directive-padded] [fixture:
metadata-blocks/block-directive-colon-padded] [fixture:
metadata-blocks/one-line-kept-line-kept] [fixture:
metadata-blocks/one-line-touching-blocks-kept] [fixture:
metadata-blocks/one-line-separate-blocks-padded] [fixture:
metadata-blocks/compat-document-marker-data-block-kept] [fixture:
metadata-blocks/one-line-document-marker-after-space-padded] [fixture:
metadata-blocks/one-line-padded-zero-width] [fixture:
metadata-blocks/one-line-surrounding-trivia] [test: data blocks: agentflow one
line with U+2028 inside] [test: data blocks: agentflow one line with U+2029
inside] [test: data blocks: agentflow one line with no-break spaces at the ends]

For a block whose opener is immediately followed by a newline, move all body
lines by the same number of ASCII spaces so the shallowest text is one level
inside the line that opens the block, including in a `flow` body.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts it there, as
Prettier prints the lines inside a block, and the lines move by the same number,
since YAML reads the nesting from the indentation of the lines against one
another. Nested YAML keeps its relative indentation; a separate `}` aligns with
the line that opens the block, and a `}` after the text of the block is printed
on a line of its own, as [Data blocks](./flowchart.md#data-blocks) says.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of
that separate closing `}` when the block opens on the statement's line: the
closing line stands at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: metadata-blocks/zero-and-shallow] [fixture:
metadata-blocks/deep-nested-yaml] [fixture: metadata-blocks/closing-after-text]
[fixture: metadata-blocks/connector-multiline]

The other shared movement conditions and their reasons are in
[Data blocks](./flowchart.md#data-blocks): keep inline-opening blocks, and
blocks with a kept line after the line of the `@{`, as written, and, with
`useTabs`, the statement that holds a block of several lines as a whole; its
line breaks stay, so a label or a title of it over several lines gets no quotes.
Keep blocks with a directive that spans lines or a line of directives alone,
zero-width indentation, and blocks on a line whose column the printer does not
set, as written too. Surrounding comments, directives, empty descriptions, blank
lines and separators follow their own rules.

[fixture: metadata-blocks/inline-and-directive-kept] [fixture:
metadata-blocks/kept-body-line] [fixture: metadata-blocks/zero-width-kept]
[fixture: metadata-blocks/tab-statement-space-body] [fixture:
metadata-blocks/use-tabs-empty-lines-kept] [fixture:
metadata-blocks/use-tabs-folded-empty-lines-kept] [fixture:
metadata-blocks/use-tabs-multi-line-label-kept] [fixture:
metadata-blocks/use-tabs-multi-line-connector-title-kept] [fixture:
metadata-blocks/surrounding-trivia] [test: data blocks: agentflow U+2029] [test:
data blocks: agentflow CRLF]

The header of a `flow` or `global` container moves its block in the same way.

[fixture: metadata-blocks/container-header]

With `useTabs` the header is not printed as written, unlike a statement: the
`end` of the container stands at the indentation that the printer gives the
header under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as
Prettier prints the lines inside a block, so the header takes it, and the lines
of its block move with it, as without `useTabs`.

[fixture: metadata-blocks/use-tabs-container-header-indented]

A statement that stands after the header on its line, as `A@{ … }` does in
`flow G; A@{ … }`, is a statement inside the container, and the indentation
written at the start of the line is that of the header, so the statement is not
printed as written either. So is a statement after an `end` when a statement of
the container comes first, as `A@{ … }` in `B; end; A@{ … }`, and a statement on
a line that starts with anything else than the things listed in
[Data blocks](./flowchart.md#data-blocks), as `C; A@{ … }` does after `B -->`,
or after the rest of a directive that runs over lines. So is a statement after a
`;` of its own that starts the line at the top level, as `A@{ … }` in
`; A@{ … }`: the printer drops the `;`, so the whitespace before it is written
for no depth. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
each of these statements the level of the lines around it, as Prettier prints
every line inside a block at one level, whatever it holds.

[fixture: metadata-blocks/use-tabs-container-header-statement-moved] [fixture:
metadata-blocks/use-tabs-statement-before-end-moved] [fixture:
metadata-blocks/use-tabs-edge-continuation-moved] [fixture:
metadata-blocks/use-tabs-directive-continuation-moved] [fixture:
metadata-blocks/use-tabs-dropped-semicolon-moved]

A line break between an arrow and a block is joined as any other (see
[Multiline statements and values](#multiline-statements-and-values)). A block on
a later line of a statement, as after a directive on a line of its own, moves
with its line, which stands one level inside the statement. Blocks of a
statement that do not touch move each, and blocks that touch stay as written,
except beside an empty `@{}`, as [Data blocks](./flowchart.md#data-blocks) says.
The same holds for a `flow` header and a `connector`.

[fixture: metadata-blocks/later-statement-blocks] [fixture:
metadata-blocks/block-after-directive-line] [fixture:
metadata-blocks/touching-empty-block-moved] [fixture:
metadata-blocks/adjacent-single-line-after-kept] [fixture:
metadata-blocks/adjacent-single-line-before-kept] [fixture:
metadata-blocks/separate-single-line-block-moved] [fixture:
metadata-blocks/container-header-adjacent-kept] [fixture:
metadata-blocks/connector-adjacent-single-line-kept]

Input (escaped): `"agentflow-beta TB\nA@{}@{\n}"`.

[fixture: metadata-blocks/metadata-empty]

Output
([metadata-blocks/metadata-empty-output.mmd](../tests/fixtures/agentflow/metadata-blocks/metadata-empty-output.mmd)):

```mmd
agentflow-beta TB
  A@{}@{
}
```

### Semicolons

Reuse [Semicolons](./flowchart.md#semicolons): ordinary separators and
EmptyStatements add no meaning and are dropped, at the top level and in `flow`
and `global` bodies. [Flowchart](./flowchart.md#semicolons) and
[swimlane](./flowchart.md#semicolons) diagrams drop them too, at the top level
and in subgraphs;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. mermaid.js lists an EmptyStatement of a body as a member, and draws
nothing for it unless a flow or a connector has the id `;` (see
[Semicolons inside a subgraph or a flow](./compatibility.md#semicolons-inside-a-subgraph-or-a-flow)).
In a diagram that has one, as `flow ";"` or `connector ";"`, the EmptyStatements
of the bodies stay on their own lines. What this document says of a `;` that is,
or would become, a member of a `flow`, or that takes such a member out of one,
is about such a diagram. In any other diagram, no line is kept as written and no
spacing is kept for a `;` that formatting would take from the members. In a
diagram where a `flow` or a `global` has a `;` member as written, none is kept
for one that formatting would add either. In any other, a line is kept where its
formatting would give a `flow` a `;`, as
[in a flowchart](./flowchart.md#semicolons).

[fixture: semicolons/spacing-kept-where-it-would-add-the-first-member-semicolon]

As [in a flowchart](./flowchart.md#semicolons), they are dropped also where
mermaid.js then gives the member to a `flow`, as where the `;` of a `global`,
which takes `;` out of every `flow`, is dropped.

[fixture: semicolons/dropped-in-global-where-spacing-gives-the-flow-the-member]
[fixture:
semicolons/dropped-in-global-where-spacing-gives-another-flow-the-member]
[fixture: semicolons/dropped-after-a-split-end-where-the-member-moves]

[fixture: semicolons/dropped-in-flow] [fixture: semicolons/dropped-in-global]
[fixture: semicolons/dropped-after-a-nested-end] [fixture:
semicolons/flow-block-before-semicolon-kept] [fixture:
kept-lines/two-descriptions-after-classdef-kept] [fixture:
semicolons/global-block-split-before-semicolon]

Splitting statements separated by `;`, including a retained body EmptyStatement,
follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
[flowchart](./flowchart.md#statements-one-per-line) and
[swimlane](./flowchart.md#statements-one-per-line) diagrams print each statement
on a line of its own. Retained ones stay in both flow and global bodies,
including after nested end. Do not flatten global membership. Kept lines and
style statements with a final empty style and following empty description blocks
override separator deletion.

A `;` that is dropped before a comment, with only `;` and whitespace that does
not end the line between them, does not count when the line is read to decide
whether a U+2028 or U+2029 before it stays
([Line separators](./sequence.md#line-separators)): `A["style:#x"]-->`, U+2029,
and `B; %% c` is printed with a space there.

[test: agentflow: U+2029 before a dropped semicolon and a comment] [test:
agentflow: U+2028 before a dropped semicolon, a no-break space, and a comment]

[fixture: semicolons/semicolon-before-directive] [fixture:
semicolons/semicolons-drop-member-unsafe] [fixture: semicolons/semicolons-flow]
[fixture: semicolons/semicolons-global]

A `;` after `accTitle`, `accDescr`, or `direction` that the line rule ignores
only once an `end` after it goes to a line of its own, with only whitespace
between the two, does not keep the line, as in
[Statements one per line](./flowchart.md#statements-one-per-line).

[fixture: semicolons/direction-semicolon-before-three-moved-ends]

A `;` that ends a line before an `end` that leaves it is spaced as
[Semicolons](./flowchart.md#semicolons) of flowchart says. It keeps its space
after `linkStyle default style:#f00`, which is printed `style: #f00`, and where
mermaid.js needs the space after a name or a click id, as in `connector "" ;`,
`flow "" ;`, and `connector click F ;`, but not after `connector c ;` or
`connector "  " ;`.

[fixture: semicolons/before-split-closing-link-style-color-space-kept] [fixture:
semicolons/before-split-closing-empty-connector-name-ignored-semicolon-space-kept]
[fixture:
semicolons/before-split-closing-empty-flow-name-ignored-semicolon-space-kept]
[fixture: semicolons/before-split-closing-click-id-space-kept] [fixture:
semicolons/before-split-closing-connector-name-without-space] [fixture:
semicolons/before-split-closing-blank-connector-name-without-space]

A `;` after an empty description block on the line of the header of a `global`,
or of a `flow` that has a title or a data block, is not printed where only
directives, comments, and `end` follow it on the line. mermaid.js reads no
element of the container there, and the block is printed on a line of its own,
where the `;` would be an element: `flow T["Title"]accDescr {};%%{init: {}}%%`
is printed `flow T["Title"]` with `accDescr {} %%{init: {}}%%` on the next line.
The line rule does not keep such a line either:
`flow E["style:#x"]accDescr {};accDescr {};end` is printed on four lines. A `;`
that is an element, such as one after a block on a line of its own or a second
`;`, stays on a line of its own. After a name alone the block stays on the line
of the header.

[fixture: semicolons/header-line-block-semicolon-dropped] [fixture:
semicolons/header-line-block-semicolon-kept] [test: U+2028 after the `;` of an
empty description block after a flow title, before `end`] [test: U+2029 after
the `;` of an empty description block after a global keyword, before a
statement]

An empty description block stays on the line of the header of a `global` or a
`flow`, or of the statement before it, where on a line of its own the `;` after
it would be an element that changes the members of a flow, as in a flowchart
(see [Statements one per line](./flowchart.md#statements-one-per-line)).

A block of a `flow` changes the members where its flow would then list a `;`
that it does not list as written, or list one at an earlier place.

[fixture: semicolons/header-block-new-member-semicolon-kept] [fixture:
semicolons/flow-title-header-block-new-member-semicolon-kept] [fixture:
semicolons/flow-data-header-block-new-member-semicolon-kept] [fixture:
semicolons/flow-block-new-member-semicolon-kept] [fixture:
semicolons/flow-block-before-later-member-semicolon-kept]

A block of a `flow` or of a `global` also stays where the `;` would be printed
on a line that is split into statements, also where the members would not
change: the next formatting would put that `;` on a line of its own. A `;` is
printed there before a comment that ends in a `;` that the line rule ignores,
where no statement and no `end` follows on the line:
`A accDescr {};%% style:#x;` stays on one line. Where only closed directives or
a comment without a `;` follow, the `;` is dropped, and the block is printed on
a line of its own: in a `flow`, `A accDescr {};%%{init: {}}%%` is printed as `A`
and `accDescr {} %%{init: {}}%%`.

[fixture: semicolons/flow-block-before-split-line-semicolon-directive-dropped]
[fixture: semicolons/flow-block-before-split-line-semicolon-comment-kept]
[fixture: semicolons/flow-block-after-member-before-split-line-semicolon-kept]
[fixture: semicolons/global-block-before-split-line-semicolon-kept] [fixture:
semicolons/flow-block-before-dropped-semicolon-and-comment-moved]

Apart from that, this rule does not keep a block of a flow on the line where an
earlier statement of the flow, or a flow closed before it, already gives `;`, or
where a `global` holds one, as it is written or as a block of the `global`
leaves it when it moves.

[fixture: semicolons/flow-block-after-member-semicolon-moved] [fixture:
semicolons/flow-block-after-closed-member-semicolon-moved] [fixture:
semicolons/flow-block-after-written-global-member-semicolon-moved] [fixture:
semicolons/header-block-after-global-member-semicolon-moved] [fixture:
semicolons/global-before-flow-block-moved] [fixture:
semicolons/global-after-flow-block-moved] [fixture:
semicolons/global-header-block-before-flow-header-block-moved]

Where the `;` would follow the member `hasOwnProperty` in its flow, which no
member may follow, the block stays on the line also then.

[fixture: semicolons/flow-block-after-has-own-property-kept]

A `;` of a `global` takes `;` out of every flow, so a block of a `global` whose
following `;` would be an element changes the members where a flow lists `;` and
no `global` holds one yet: `global accDescr {` followed by `};A-->click;` is
then kept on these two lines.

[fixture: semicolons/global-block-new-member-semicolon-kept] [fixture:
semicolons/global-block-kept-before-flow-block-moved] [fixture:
semicolons/global-block-before-unprinted-semicolon-moved]

A block of a `global` also stays, whatever the members are, where its `;` is
printed only because this rule keeps the line it stands on for other blocks, of
a flow or of a `global`: the next formatting would read that `;` as a statement,
which takes `;` out of the flows, and could then decide those blocks otherwise.
On a line that stays for another reason, such as `};A-->click;`, the members
decide as above.

[fixture: semicolons/global-block-before-later-kept-semicolon-kept] [fixture:
semicolons/global-block-before-flow-header-line-kept] [fixture:
semicolons/global-header-block-before-flow-line-kept] [fixture:
semicolons/global-block-between-flow-blocks-kept] [fixture:
semicolons/global-blocks-on-one-line-before-flow-line-kept] [fixture:
semicolons/global-block-before-global-line-kept] [fixture:
semicolons/global-block-before-written-line-semicolon-moved] [test: U+2028 after
the `;` of a `global` block on a line that stays for a flow block]

Apart from these cases, this rule does not keep a block of a `global` on the
line.

[fixture: semicolons/header-block-semicolon-no-flow-moved]

After a click statement that holds an erased `click`, a line of only a `;` stays
at the first column where mermaid.js would reject the line without it, and, in a
diagram where a flow or a connector has the id `;`, a `;` of a flow or of
`global` stays as an element where whitespace, a comment, or a directive after a
space ends the statement (see [Click statements](#click-statements)).

[fixture: click-statements/erased-click-then-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-dropped-semicolon-line]

The line rule reads the text of a `%%` comment in the middle of a line, which an
agentflow accepts, but not a directive: `E[style:]-->F[f]%% #x;` keeps its arrow
tight, while `C[style:]-->D %%{init:{"x":"#;"}}%%` is spaced as any other line.
Where whitespace stands before the comment, it already parts a `:` of the
statement from a `#` of the comment, so `A[style:]-->B %% #x;` is spaced as any
other line too. So is a line where an unclosed directive takes that whitespace,
or where the printer does not keep it, as in `connector style:end %%#x;`: the
`;` that the rule can then ignore for such a `#` is one of the comment, which
mermaid.js does not read.

[fixture: semicolons/line-rule-comment-read] [fixture:
semicolons/line-rule-comment-after-tab-read] [fixture:
semicolons/line-rule-comment-in-label-read] [fixture:
semicolons/line-rule-comment-at-the-start-of-the-text] [fixture:
semicolons/line-rule-comment-after-open-directive-read] [fixture:
semicolons/line-rule-comment-after-connector-end-read]

The printer takes the spaces and tabs before a `;`, and those after a name of
one part that ends with `end` or `global`. Where the line rule ignores a `;` of
a comment on the line without them, that `;` keeps no statements together, and
the line is printed as it is without it: `A-->B; connector style:end %%#x;` is
printed as two statements on lines of their own, and in
`connector style:x ;%%#x;` the `;` before the comment is dropped. A line whose
name keeps its space, as `A-->B; connector style:x %%#x;`, is split too, since
the rule ignores the same `;` in its parts. So is one with a space between two
`;`: of `A-->B; connector style:x; ;%%#x;` the two `;` before the comment are
dropped.

[fixture: semicolons/line-rule-comment-after-end-name-split] [fixture:
semicolons/line-rule-comment-after-spaced-semicolon-split] [fixture:
semicolons/line-rule-comment-after-spaced-name-split] [fixture:
semicolons/line-rule-comment-after-two-spaced-semicolons-split]

On a line whose statements stay together, a U+2028 or U+2029 follows the
[flowchart rule](./flowchart.md#semicolons). Within a statement, it stays if the
line holds `style` or `classDef`, `:`, `#`, and `;` in that order. Between two
statements, beside a `;`, and before an `end` that stays on the line, it stays
only where a space can change which `;` the line rule ignores: with a space for
the U+2028 in `A-->click;B["style"];`, U+2028, and `C[":#x;"]`, the rule would
ignore the `;` in the label of `C`. In both, only the order of the four matters,
since formatting can change the spacing, as when `B:[ #z];D` becomes `B:[#z];D`.
The line ends before an `end` that moves to a line of its own. In a description
block that is printed as `accDescr: text`, one in the whitespace beside a brace
goes with that whitespace.

[test: agentflow: keeps U+2028 between statements to keep a label's `;`] [test:
agentflow: keeps U+2028 between two statements where a comment holds a U+2028
between `style` and `:#`] [test: agentflow: keeps U+2028 before an `end` of a
flow that stays on its line] [test: agentflow: keeps U+2028 before an `end` of
`global` that stays on its line] [test: agentflow: drops U+2029 at the start of
a description that loses its braces] [test: agentflow: drops U+2028 at the end
of a description that loses its braces] [test: agentflow: keeps U+2028 after the
`{` when a space before `#` goes] [test: agentflow: keeps U+2028 after the `{`
when an arrow gains spaces] [test: agentflow: keeps U+2029 after the `{` on a
line with `classDef`] [test: agentflow: keeps U+2028 after an arrow when a label
holds `: #`] [test: agentflow: keeps U+2028 before the `;` of a style] [test:
agentflow: prints a space for U+2028 without `style` or `classDef`] [test:
agentflow: prints a space for U+2028 when `:` precedes `style`] [test:
agentflow: drops U+2028 when the statements move to separate lines] [test:
agentflow: reads only up to an `end` that moves with the `#`]

A U+2028 or U+2029 between two statements of such a line, or before an `end`
that stays on it, also stays before a direction line, as in
[a flowchart](./flowchart.md#statements-one-per-line).

[test: U+2028 after a `;` before a direction line, in an agentflow diagram]
[test: U+2029 after a `;` before a description block and a direction line, in an
agentflow diagram]

So does one inside a `direction` statement of a `flow` where a space would
change the direction, as inside a
[subgraph](./flowchart.md#statements-one-per-line). One of a `global` changes
nothing, also inside a `flow`. Of the flows with one id that have a `direction`
statement, the one whose `end` comes last gives the value: of two nested ones,
the outer flow. Ids are compared as mermaid.js compares them: an entity such as
`#x;` is the same as the text that it puts in its place. Inside an HTML tag,
`="v"` and `='v'` are taken as the same, since mermaid.js writes the quotes of
an HTML attribute as `'` (see
[HTML attribute quotes](../../spec/docs/common.md#html-attribute-quotes)).
Within one flow, the later statement gives it. This does not apply to a
statement whose value is not taken or to one outside a `flow`, nor where a line
break outside a directive, or a U+2028 or U+2029 that stays, stands between
`direction` and the value. Where later flows have the same id and none of them
has a `direction` statement, the separator of the earlier statement stays with
any configuration: with `flowchart.inheritDir: true` a later flow gives the
direction of the diagram, but with the default configuration the earlier
statement gives it.

[test: U+2028 in a direction statement of a flow before a value that is tried
first, in an agentflow diagram] [test: U+2028 in a direction statement of a flow
before a word, in an agentflow diagram] [test: U+2028 in a direction statement
of a global in a flow, in an agentflow diagram] [test: U+2028 in a direction
statement that another follows in its flow, in an agentflow diagram] [test:
U+2028 in a direction statement of a flow before one with the same id that has a
`direction`, in an agentflow diagram] [test: U+2028 in a direction statement of
a flow before one with the same id without a `direction`, in an agentflow
diagram] [test: U+2028 in a direction statement of a flow after one with the
same id that has a `direction`, in an agentflow diagram] [test: U+2028 in a
direction statement of a flow around one with the same id that has a
`direction`, in an agentflow diagram] [test: U+2028 in a direction statement of
a flow before one of the same id without a `direction`, with
`flowchart.inheritDir`, in an agentflow diagram] [test: U+2028 in a direction
statement that follows another in its flow, in an agentflow diagram] [test:
U+2028 in a direction statement of a flow inside one with the same id that has a
`direction`, in an agentflow diagram] [test: U+2028 in a direction statement
outside a flow, in an agentflow diagram] [test: U+2028 in a direction statement
after a line break before its value, in an agentflow diagram] [test: U+2028 in a
direction statement after a U+2028 before its value that is printed as a space,
in an agentflow diagram] [test: U+2028 in a direction statement of a flow whose
id a later one writes as its placeholder, in an agentflow diagram] [test: U+2028
in a direction statement of a flow whose id a later one writes with the other
attribute quotes, in an agentflow diagram] [test: U+2028 in a direction
statement of a flow before one of the same id without a `direction` and one with
it, in an agentflow diagram] [test: U+2028 in a direction statement after a kept
U+2028 before its value, in an agentflow diagram] [test: U+2028 in a direction
statement after a line break in a directive before its value, in an agentflow
diagram]

Within a statement, agentflow also keeps the separator as the other diagram
types do: where reading the parts it separates as one line would change which
`;` the line rule ignores, or would leave a direction line (see
[Line separators](./sequence.md#line-separators)). Where the `{` of a
description block ends its line, the line break takes the place of a separator
after it.

[test: agentflow: keeps U+2028 when only a space would hide a `;`] [test:
agentflow: drops U+2028 after the `{` of a block whose first line has an ignored
`;`]

As in a flowchart, the separator also stays on a line whose statements stay
together (see [Semicolons](./flowchart.md#semicolons)).

[test: agentflow: keeps U+2028 when the written line has an ignored `;`]

As in the [flowchart](./flowchart.md#semicolons), no space is written before an
`end` of a `flow` or of `global` that stays on its line where mermaid.js would
read the line otherwise with one, as in `B["style:"];end;C[#x;]`. A gap before
the `style` of such a line, as beside an arrow, is printed as on any other line.

[fixture: semicolons/end-of-a-flow-before-an-entity-kept-against-text] [fixture:
semicolons/end-of-a-global-before-an-entity-kept-against-text] [fixture:
semicolons/arrow-spaced-on-a-line-with-a-glued-end]

Input (escaped): `"agentflow-beta TB\nA;B;; ;"`.

[fixture: semicolons/semicolons-top]

Output
([semicolons/semicolons-top-output.mmd](../tests/fixtures/agentflow/semicolons/semicolons-top-output.mmd)):

```mmd
agentflow-beta TB
  A
  B
```

### Kept lines

Reuse [Statements one per line](./flowchart.md#statements-one-per-line) and
[Semicolons](./flowchart.md#semicolons) for the same reasons: removing or moving
a semicolon can change which one Mermaid ignores. A line is therefore split at
its separating `;` only where mermaid.js reads the split lines the same;
otherwise it keeps all its statements and semicolons together, as
`E[style:#x;];F[y;]` does. Each line of a split line is formatted as where it is
written by itself: `A[x;]; C[y]` is printed `A[x;]` and `C["y"]`, the label on
the line that still holds a `;` staying as written. As in a flowchart, a line is
not split where an ignored `;` stands between two statements that would go to
two lines, as in `A-->B;C[style:#x]; accDescr {}`. The presence of whitespace
between a colon and a later `#` is kept, since those characters select the
ignored semicolon. Ordinary token gaps still format. A sole terminal ignored
semicolon can drop when no other candidate remains.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this terminal ignored semicolon too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: kept-lines/split-part-directive-after-ignored-semicolon] [fixture:
kept-lines/split-part-connector-title-semicolon] [fixture:
kept-lines/split-lines-formatted-as-written-alone] [fixture:
kept-lines/line-with-ignored-semicolon-before-a-description-block-kept]
[fixture: kept-lines/line-rule-kept] [fixture: kept-lines/line-rule-colon-space]
[fixture: kept-lines/line-rule-safe-terminal] [fixture:
kept-lines/line-rule-shift-unsafe] [fixture: kept-lines/line-rule-two-passes]

An ignored `;` inside a value also keeps the statements on its line together
where mermaid.js would read it once the statement of that value started a line
of its own: it would then be a character of a string, a markdown string, the
text of an edge, or the title, name, or data of a flow that continues on the
next line, or of the text of a description block. Where the value itself makes
the rule ignore the `;`, the `;` does not keep the statements together:
`B-->C;A["style:#x;`, continued by `y"]`, is split, while
`A-->click;B["style:#x;`, continued by `y"]`, stays together for `click`.

[fixture:
kept-lines/description-block-with-an-ignored-semicolon-in-its-text-kept]
[fixture: kept-lines/ignored-semicolon-in-string-after-click] [fixture:
kept-lines/ignored-semicolon-in-string] [fixture:
kept-lines/ignored-semicolon-in-markdown-string] [fixture:
kept-lines/ignored-semicolon-in-edge-text] [fixture:
kept-lines/ignored-semicolon-in-flow-title] [fixture:
kept-lines/ignored-semicolon-in-flow-name] [fixture:
kept-lines/ignored-semicolon-in-flow-data] [fixture:
kept-lines/ignored-semicolon-in-flow-data-after-click] [fixture:
kept-lines/ignored-semicolon-in-string-with-own-trigger-split] [fixture:
kept-lines/ignored-semicolon-in-string-with-own-trigger-after-click]

Where a line that is printed as written ends with the heading of a `flow` or a
`global`, the statements before the heading stay as written too where spacing
them would change which `;` the line rule ignores, as after
`classDef c fill:#abc`, a no-break space, and `; flow F;`, where a space after
`fill:` lets mermaid.js read the `;`. Otherwise they are formatted:
`A[style:#x]-->B;; flow F` gets its spaces around the arrow. The body is printed
as any other.

[test: agentflow: styles before a flow heading on a line printed as written]
[test: agentflow: an arrow before a flow heading on a line printed as written]
[test: agentflow: an arrow before a global heading on a line printed as written]
[test: agentflow: a style before U+2028 and a flow heading]

An ignored `;` that ends a line after a `flow` or `connector` name does not by
itself keep the statements together. Even when whitespace after it puts it in
the range of the name, it adds no character to the name. In
`A[style:#x]; connector x%%{y}%%;` followed by two spaces, the line break
replaces the first `;`, so the last `;` can go too. The two lines are
`A["style:#x"]` and `connector x%%{y}%%`.

[fixture: kept-lines/ignored-semicolon-after-connector-name-ending-in-directive]
[fixture: kept-lines/ignored-semicolon-after-connector-name] [fixture:
kept-lines/ignored-semicolon-after-connector-with-inner-directive] [fixture:
kept-lines/ignored-semicolon-after-connector-name-at-end-of-text] [fixture:
kept-lines/ignored-semicolon-after-flow-name-ending-in-directive] [fixture:
kept-lines/ignored-semicolon-after-empty-connector-name] [test: agentflow:
U+00A0 after an ignored `;` at the end of a connector name]

As in [a flowchart](./flowchart.md#statements-one-per-line), the formatter
compares which `;` the line rule ignores before and after spacing a whole kept
line. In each gap where adding or removing whitespace would change the reading,
the formatter keeps whether whitespace was written there. In
`A-->click;style A fill:red;B["a:b"]-->C#35;`, a space on either side of the
second arrow would make mermaid.js read `#35;` as an entity and reject the line,
so it is printed `A --> click;style A fill: red;B["a:b"]-->C#35;`. In
`B:[   #z];D` after `A-->click;style A fill:red;`, the three spaces become one
so that the `;` still separates `D`.

[fixture: kept-lines/edge-before-entity] [fixture:
kept-lines/spaces-before-separator]

A directive or comment after a final `;` needs no separator, except where the
comment would take the space that the name `""` needs, as in `connector "" ;`
(see [Names and headings](#names-and-headings)). Whether the line rule ignores
the `;` in `%% #35;` makes no difference either, since it belongs to the
comment. An extra `;` counts as a member of a `flow`, as in a subgraph. A
`global` lists no members and its `;` only takes `;` out of the flows, so there
it counts where a flow lists a `;` and no other statement of a `global` is sure
to give one. A later empty statement gives one only where its `;` is still read
once its line is spaced as it is printed. So where only two such statements give
one, each on a line where spacing would let the line rule ignore its `;`, the
first line keeps the gaps that its `;` needs, and the second is spaced.

[fixture: kept-lines/heading-before-directive] [fixture:
kept-lines/label-before-comment] [fixture: kept-lines/empty-name-before-comment]
[fixture: kept-lines/entity-in-comment] [fixture:
kept-lines/empty-statement-in-flow] [fixture:
kept-lines/empty-statement-in-global]

An ignored `;` after a description block is no statement, but once the line rule
reads it, it is an empty statement: a member of a `flow`, and in a `global` it
takes that member out of every flow. A `flow` also lists `;` as a member for an
accessibility value, a connector name, or a nested flow name that is `;`. Where
spacing a kept line would let such a `;` be read and the members would change,
the spacing of the line stays as written. Where only the header of a `flow` or a
`global` and empty description blocks stand before the `;`, it ends the header
and is no member, so the line is spaced.

[test: agentflow: a global line is spaced where its semicolon ends the header]
[test: agentflow: a flow line is spaced where its semicolon ends a header]

The `;` that an empty description block leaves in a `flow` or a `global` when it
moves to a line of its own (see [Semicolons](#semicolons)) counts with the
written ones where a line is spaced. Where the spacing would drop a `;` of a
`global`, a `;` left in a flow can become a member, so the gap stays: with
`C accDescr {` and `};D-->click;` in a flow, the space in `B:[ #z]` of the
`global` line `A-->click;style A fill: red;B:[ #z];;accDescr {d}` stays.

[fixture: kept-lines/global-semicolon-after-moved-block-kept]

Where the spacing would let a `;` of a flow be read, a `;` left in a `global`
takes it out of the flow: with `G accDescr {` and `};H-->click;` in a `global`,
the style list of `A-->click;style A fill:#f00,stroke:red;accDescr {};` in a
flow is spaced.

[fixture: kept-lines/style-list-after-moved-global-block-spaced]

An empty description block gives mermaid.js no token. In
`A-->click;style A fill:#f00,stroke:red;flow f;accDescr {};`, the `;` after `f`
already ends the header. A space after `fill:` would make the last `;` a member
of the flow, so the style list keeps its spacing.

[fixture: kept-lines/ignored-semicolon-after-body-block]

The flow around a nested flow or `global` reads a `;` after the empty
description blocks that follow the nested `end` as a member too. In
`A-->click;style A fill:#f00,stroke:red;end accDescr {};`, where that `end`
closes the inner of two flows, the style list keeps its spacing. Where `;` is
the first new member that the statements after that `end` give the outer flow,
as where `A["style:#x"];; accDescr {%%{b}%%d} B;` follows it, the list is
spaced.

[fixture: kept-lines/ignored-semicolon-after-nested-end-block] [fixture:
kept-lines/ignored-semicolon-after-nested-global-end-block] [fixture:
kept-lines/ignored-semicolon-after-nested-end-before-split-line] [fixture:
kept-lines/ignored-semicolon-after-nested-end-before-later-member-semicolon]

The ignored `;` after the `end` of a nested flow, as in `accDescr {} end;`, is
not printed once `end` stands on a line of its own. It adds no member, so the
style list is spaced as usual.

[fixture: kept-lines/ignored-semicolon-after-end]

A later `;` adds nothing either where the flow already has a `;` as a member
before it, as from a line of only `;`, or where a flow that closes before it or
a `global` block holds one, since mermaid.js leaves that member out of the flow.
The style list of `A-->click;style A fill:#f00,stroke:red;accDescr {};` is then
spaced. It is spaced too where `;` is the first new member that the statements
after the list give the flow, as where a line of only `;` follows it. The
statements of a later `flow` of the same id count among those after the list,
since mermaid.js gives their members to the same flow. A member that the flow
already has, or that mermaid.js leaves out of it, as its own name or a member of
a flow that closes before it or of a `global` block, is not a new one. The one
exception is a `__proto__` that the `flow` statement of an id that closes first
gives more than once: mermaid.js keeps each of them, unless a `global` block or
a flow that closed before it has one. Where another new member comes first, as
from a line of `B` between the two, the list keeps its spacing. A flow whose own
id is `;` never has it as a member: a list in it is spaced too, and one in a
later flow keeps its spacing. So does a list where the last member before that
`;` is `hasOwnProperty`, which no member may follow. A `global` block takes
every member, so a list after `hasOwnProperty` in one is spaced where no flow
lists a `;`.

[fixture: kept-lines/global-has-own-property-spaced] [fixture:
kept-lines/ignored-semicolon-after-member-semicolon] [fixture:
kept-lines/ignored-semicolon-after-has-own-property] [fixture:
kept-lines/ignored-semicolon-before-member-semicolon] [fixture:
kept-lines/ignored-semicolon-before-member-semicolon-in-later-flow] [fixture:
kept-lines/ignored-semicolon-before-member-semicolon-in-later-flow-after-new-member]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-proto-of-earlier-statement]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-proto-of-global]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-proto-of-closed-flow]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-proto-written-twice-in-a-later-flow]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-proto-written-twice-in-a-nested-flow]
[fixture: kept-lines/ignored-semicolon-in-flow-named-semicolon-declared-twice]
[fixture: kept-lines/ignored-semicolon-after-nested-member-semicolon] [fixture:
kept-lines/ignored-semicolon-before-closed-member-semicolon] [fixture:
kept-lines/ignored-semicolon-before-global-semicolon] [fixture:
kept-lines/ignored-semicolon-in-flow-named-semicolon] [fixture:
kept-lines/ignored-semicolon-after-flow-named-semicolon] [fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-member] [fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-closed-member]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-global-member]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-own-name]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-new-member]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-generated-id]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-generated-own-id]
[fixture:
kept-lines/ignored-semicolon-before-member-semicolon-after-repeated-proto]
[test: U+2028 after a `;` that follows the styles of a line in a flow] [test:
agentflow: spacing kept where a read semicolon would take a member from a flow]
[test: agentflow: spacing kept where a read semicolon would add a member to a
flow] [test: agentflow: spacing where a read semicolon after a description block
changes no member] [test: agentflow: spacing after the empty statement that
gives a flow its semicolon] [test: agentflow: spacing before the semicolon that
a flow gets next] [test: agentflow: spacing kept where a flow gets another
member before its semicolon] [test: agentflow: spacing where a flow that closes
first holds the semicolon] [test: agentflow: spacing in a flow whose id is a
semicolon] [test: agentflow: spacing kept after the member hasOwnProperty]
[test: agentflow: spacing kept where an accDescr value gives a flow a semicolon]
[test: agentflow: spacing kept where an accTitle value gives a flow a semicolon]
[test: agentflow: spacing kept where an accDescr block gives a flow a semicolon]
[test: agentflow: spacing kept where a connector name gives a flow a semicolon]
[test: agentflow: spacing kept where a nested flow name gives a flow a
semicolon] [test: agentflow: spacing where a later flow of the same id holds the
semicolon] [test: agentflow: spacing where a later flow of the same id lists a
held member and then a semicolon] [test: agentflow: spacing where a later nested
flow of the same id holds the semicolon] [test: agentflow: spacing kept where a
later flow of the same id gives another member first] [test: agentflow: spacing
kept where a flow between two of the same id holds the semicolon] [test:
agentflow: spacing where a flow already lists the vertex that stands before its
semicolon] [test: agentflow: spacing where an earlier flow holds the vertex that
stands before a semicolon] [test: agentflow: spacing where a blank connector
name stands before the semicolon of a flow]

In a `global`, the spacing of a line stays where the read `;` would be an empty
statement, a flow lists a `;`, and no other statement of a `global` is sure to
give one, also where a separator and an empty description block stand before the
`;`. So `A-->click;style A fill:#f00,stroke:red;accDescr {};` is spaced in a
`global` where no flow lists a `;`. Spacing also stays as written where it would
let the line rule ignore a `;` of a `global` that counts: in
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};`
the space before `#z` stays.

[test: agentflow: a global line keeps its spacing where its semicolon follows a
separator and an empty block] [test: agentflow: spacing where a global holds the
semicolon] [test: agentflow: a global keeps the empty statement that takes a
semicolon from a flow] [test: agentflow: a global drops the empty statement
where no flow lists a semicolon] [test: agentflow: a global drops the empty
statement beside another that gives a semicolon] [test: agentflow: a global
keeps the first of two empty statements that the line rule can ignore] [test:
agentflow: a global keeps the first of two empty statements that spacing lets
the line rule ignore] [test: agentflow: a global drops the empty statement
before one on a line of its own] [test: agentflow: a global drops the empty
statement before one on a line that is split] [test: agentflow: a global drops
the empty statement before a line where one of two stays] [test: agentflow: a
global drops the empty statement before a line that is printed as written]
[test: agentflow: a global drops the empty statement before a line that keeps
its own spacing]

The `;` that printing takes from the members or adds to them are judged
together, for the whole diagram: those that spacing any line, splitting it at a
description block, or moving an `end` to a line of its own would let the line
rule ignore or read. So a line is spaced, or split after a block, where the
changes of another line keep the members. With
`style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};` in a `flow`
above a `global` that holds
`C-->click;style C fill:#0f0,stroke:blue;accDescr {};`, both lines are
formatted, since the `;` that spacing the `global` line adds takes the one that
splitting the other line adds. The other line can have a block that is split
too: in a `flow` with `A-->click;style A fill:#f00,stroke:red;accDescr {};`
above `B["style:#x"]; accDescr {%%{b}%%d} C;accDescr {};`, and a `global` below
it with
`accDescr {%%{q}%%e} G-->click;style G fill:#0f0,stroke:blue;accDescr {};`, the
line of the `global` is split after its block, both style lists are spaced, and
then the second line of the `flow` is split. In
`A-->click;style A fill:#f00,stroke:red;accDescr {};`, written in a `global` and
again in a `flow` below it, both lines are spaced, since the `;` that the
`global` gets takes the one of the `flow`. With
`A-->click;style A fill:red;B:[ #z];;accDescr {d}` in a `global` below such a
`flow` instead, spacing that line loses its `;`, so the line of the `flow` keeps
its style list.

[test: agentflow: a flow below a global line that gets a semicolon is spaced]
[test: agentflow: a flow keeps its spacing beside a global line that loses its
semicolon] [test: agentflow: a global is spaced where another global gives the
semicolon] [test: agentflow: spacing kept where a later flow of the same id
gives another member and then a semicolon] [fixture:
kept-lines/split-after-block-balanced-by-global-spacing] [fixture:
kept-lines/split-after-block-balanced-by-split-global-line] [fixture:
kept-lines/split-after-block-balanced-by-line-of-same-flow]

In `flow f;A-->click;B[style];C:[ #x];accDescr {d};end;`, moving `end` to its
own line leaves the `;` after the block at the end of the line, so the space
before `#x` stays. With `;;end` in place of `;end;`, the line is spaced: the
rule ignores only the second `;`, and the first stays the member. Where `#x` is
written without the space, moving `end` would lose the member whatever the
spacing, so the `end` stays on its line and the rest of the line is spaced. So
does the `end` of a line without a description block, as in
`flow f;A-->click;B[style];C:[#x];;end;`.

[fixture: kept-lines/end-after-member-semicolon-kept] [fixture:
kept-lines/double-semicolon-before-end-spaced] [fixture:
kept-lines/end-after-member-semicolon-without-space-stays] [fixture:
kept-lines/end-after-member-semicolon-without-description-stays]

In `flow f;A-->click;B[style];C:[ #x];end`, the line break before `end` ends the
statement in the place of the `;` that the rule then ignores, so the line is
spaced.

[fixture: kept-lines/style-gap-dropped-before-moved-end]

A statement that is printed as written can start a printed line where it started
no written one: a `flow` whose `end` stands on a line that stays as written
follows the line break that takes the place of the `;` before it. The line rule
reads that printed line alone, so it can read a `;` that it ignored as written.
Such a `;` is left out where it would end an entity, or where a name that ends
in a click would read it as its own text: `A[style:#x]; flow #x;`, before
`end;C[style:#z];;D` on the next line, is printed as `A["style:#x"]`, `flow #x`,
and `end;C[style:#z];;D`; there `flow click x;` is printed `flow click x`, and
`flow click "";` is printed `flow click ""`. A `;` of a comment stays, since the
comment holds it, and so does one on a later line of the statement, which starts
as written.

[test: agentflow: a semicolon that a moved flow would read as the end of an
entity] [test: agentflow: a semicolon that a click id of a moved flow would
take] [test: agentflow: a semicolon that a moved flow name of a click and an
empty string would take] [test: agentflow: a semicolon of a comment after a
moved flow] [test: agentflow: a semicolon on a later line of a moved flow]
[test: agentflow: an ignored semicolon after a name in a flow statement printed
as written]

A description block that is printed with the colon takes the rest of its line as
its text, so a statement after it on that line moves to the next one, and the
line rule reads the two lines apart. A `;` before the block that separates
statements, and that the line rule would ignore on the first line, becomes a
line break. A `;` of the second line that the line rule reads there is left out
where it would end an entity, or where a name that ends in a click would read
it: `A[style:#x]; accDescr {d} flow #x;`, before `end;C[style:#z];;D`, is
printed as `A["style:#x"]`, `accDescr: d`, `flow #x`, and `end;C[style:#z];;D`.
Spaces and tabs before such a `;` are not printed, so it is left out also where
they stand between the entity name and the `;`: after `A-->click;`,
`accDescr {%%{b}%%style:#x} flow #x ;` is printed with `flow #x` on a line of
its own.

[fixture: kept-lines/spaced-semicolon-after-entity-name-left-out]

A `;` of a comment stays there too: in `accDescr {%%{b}%%style:#x} B %% #x ;`,
and with `#x;`, the comment is printed as written.

[fixture: kept-lines/semicolon-after-comment-kept-after-description] [fixture:
kept-lines/spaced-semicolon-after-comment-kept-after-description]

[test: agentflow: a connector name that would read its semicolon after a
description block takes the colon] [test: agentflow: a flow name that would read
its semicolon after a description block takes the colon] [test: agentflow: a
connector in a flow that would read its semicolon after a description block
takes the colon] [test: agentflow: a flow name that would read its semicolon
after a description block without a directive] [test: agentflow: a connector
name that would read its semicolon after two statements split from a description
block] [test: agentflow: a separator before a description block that takes the
colon becomes a line break] [test: agentflow: a semicolon that a moved flow
would read after a description block] [test: agentflow: a separator before a
split description block in a flow becomes a line break] [test: agentflow: a
semicolon that a click id would take after a description block]

Splitting a line at a description block can take or add such a `;` too, and a
line where the members would change is printed as written. Where no other line
keeps the members, `A[style:#x];; accDescr {%%{b}%%d} connector #x;` in a `flow`
is kept, since splitting after the block would make the line rule ignore the
second `;`, a member. With `accDescr {d}` it is split, since the `;` stays on a
line of its own, and so it is where the flow already has a `;` as a member.
`style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};` is kept too
where no other line keeps the members, since the split would let the rule read
the last `;`. So is such a line that also closes its flow, as
`A["style:#x"];;accDescr {%%{b}%%d} B;end;`.

[fixture: kept-lines/member-semicolon-before-split-description-and-end]

A `;` right after empty description blocks that follow a `global` header ends
that header. Where the printer breaks the line before one of those blocks and
the `;` stays after it, the printed text holds the `;` as a statement of the
`global`, which takes the member `;` out of every flow (see
[Statements one per line](./flowchart.md#statements-one-per-line)). A split or a
spacing that would add that member to a flow then adds nothing, so a line that
would stay only for that member is split, as
`accDescr %%{x}%%{style:#x}accDescr {};end` in a later `flow` is after a
`global` that holds `accDescr {`, a line break, and `};A-->click;B`. A directive
before the block of the header moves with it. Where the line of the header keeps
its own `;`, as in `global accDescr {};A-->click;B`, or the `global` is printed
as written with the flow around it, the header stays and the `;` is no
statement. A later line is split in the same way where the block follows a
statement of the `global`, as with `G accDescr {`, a line break, and
`};H-->click;` before `accDescr%%{init:{}}%%{style:#abc}accDescr{};end` in a
`flow`: the block moves and the line is split.

[fixture: semicolons/global-statement-block-before-split-line-moved] [test: such
a `;` in a `global` of an agentflow diagram] [fixture:
semicolons/header-line-block-semicolon-after-directive] [fixture:
semicolons/header-line-block-semicolon-on-kept-line] [test: such a `;` of a
`global` in a `flow` printed as written]

A later line that would stay only for a member is also split where a `;` after
an empty description block of a `flow` already adds that member: the line of
that `;` keeps its statements together, so the `;` is printed. In
`flow F[T]accDescr {`, a line break, and `};A-->click;end %% keep; x`, it gives
`F` the member `;`, and the `end` of a later `flow F` moves although the line
rule then ignores a `;` there.

[fixture: semicolons/end-moved-beside-block-semicolon-on-kept-line]

[test: agentflow: a split that would ignore a semicolon of a flow keeps the
line] [test: agentflow: a split that would ignore a semicolon of a global keeps
the line] [test: agentflow: a split that keeps the semicolon of a flow splits
the line] [test: agentflow: a split that ignores a semicolon that the flow
already has splits the line] [test: agentflow: a split that would read a
semicolon into a flow keeps the line] [test: agentflow: a split that would read
a semicolon into a global keeps the line]

The whitespace in the style lists stays as written (color digits still take
lower case) where spacing them would change the reading and keeping the other
gaps does not prevent that. `A-->click;style A fill:#f00;` is printed
`A --> click;style A fill:#f00;`. A newly read `;` that only separates
statements does not keep them. `A-->click;style A fill:#f00,stroke-width:2px;`
is printed `A --> click;style A fill: #f00, stroke-width: 2px;`.

[fixture: kept-lines/style-before-ignored-semicolon-on-kept-line-kept] [test:
U+2029 after the ignored `;` of an agentflow style on a kept line] [fixture:
kept-lines/style-on-kept-line-with-harmless-ignored-semicolon]

As in [a flowchart](./flowchart.md#statements-one-per-line), an `accDescr` block
printed with a colon reads to the end of its line. The formatter prints
`A-->click;style A fill:#f00,stroke:red;accDescr {d};` as
`A --> click;style A fill:#f00,stroke:red;accDescr: d;`. Spacing the styles
would change the description from `d` to `d;`. In
`A-->click;style A fill:red;accDescr{# d};`, even with the styles kept, the
space after `accDescr:` would change `# d` to `# d;`. This line stays as
written, also with a directive before the opening brace.

[fixture: kept-lines/style-before-description-block] [fixture:
kept-lines/block-opening-gap] [fixture:
kept-lines/block-opening-gap-before-brace-directive]

As in [a flowchart](./flowchart.md#statements-one-per-line), where the `:` of a
converted block makes the line rule read the `;` after an earlier block of the
line, the earlier block is printed as it is where that `;` is read.

[fixture: accessibility/block-padded-before-a-converted-block] [fixture:
accessibility/block-padded-past-a-directive-before-a-converted-block] [fixture:
accessibility/block-padded-where-spacing-changes-the-semicolons]

As in [a flowchart](./flowchart.md#statements-one-per-line), where the
statements of a line stay on one line, as after a `click`, the blocks that have
a directive before their `{` or their text are decided together.
`A-->click;accDescr {%%{b}%%style:#x} accDescr {%%{c}%%d};` keeps the braces of
both blocks, and the arrow is spaced.

[fixture: kept-lines/two-blocks-beside-arrow-kept-in-braces]

As in a flowchart too, where what follows a block written over more than one
line on its last line is printed on lines of its own, it is formatted as it
would be if written there, and an ignored `;` that would be read is kept or left
out in the same way: `accDescr %%{b}%%`, a line break, and `{style:#x} #x;` is
printed as `accDescr %%{b}%%: style:#x` with `#x` on a line of its own. A `;`
that touches an entity name, or that a name ending in a click would read, is
left out also on a line held together for a word that reads the line break, so
the block does not stay in braces for it: `{style:#x} A-->click;#x;` ends in
`A --> click;#x`.

[fixture: kept-lines/statement-after-block-over-lines] [fixture:
kept-lines/click-entity-after-block-over-lines] [fixture:
kept-lines/semicolon-after-nested-end-after-block-over-lines] [fixture:
kept-lines/click-name-semicolon-after-block-over-lines] [fixture:
kept-lines/click-name-semicolon-on-held-line-after-block-over-lines] [fixture:
kept-lines/click-name-directive-semicolon-after-block-over-lines]

When `A-->click;classDef k fill:red;B:[ #z];accDescr {d};` stands on a line
below the `global` header, printing `B:[#z]` makes the line rule ignore the last
`;`, so the line ends in `accDescr: d;`. At the top level, after
`A-->click;style A fill:red;B:[ #z];`, the block takes the colon even with a
directive between the closing brace and the `;`. With `; %% c` after a block
that has no directive before its text, the comment would become part of the
description after the colon, so the block keeps its braces. In
`accDescr{%%{wrap}%%d}; %% c` there, the block takes the colon and `%% c` goes
to the next line.

[fixture: kept-lines/label-before-global-description-block] [fixture:
kept-lines/directive-before-description-semicolon] [fixture:
kept-lines/comment-after-description-semicolon] [fixture:
kept-lines/comment-after-directive-block-semicolon]

On the line of a `global` header, the block takes the colon only once the `;` is
ignored. The formatter therefore keeps the space before `#x` in
`global;A-->click;B[style];C:[ #x];accDescr{d};` above a line with `end`, and
prints the block with its braces, also with a directive between the block and
the `;`. With `;%% c` there, the comment would enter the text of that form, so
the block keeps its braces in both passes and the space before `#x` is removed.

[fixture: kept-lines/global-header-before-description-block-kept] [fixture:
kept-lines/global-header-before-description-block-with-directive-kept] [fixture:
kept-lines/global-header-before-description-block-and-comment-removed]

In a `flow`, the last `;` of such a line is a member of the flow. With either
`style` or `classDef` before the label, the space before `#z` stays and the
block keeps its braces.

[fixture: kept-lines/label-before-description-block-in-flow] [fixture:
kept-lines/class-before-description-in-flow]

In `A-->click;style A fill:red;B:[ #z];C["q:"];accDescr{%%{wrap}%%# d};`,
printing the colon before spacing the label would change `# d` to `# d;`. Keep
the line as written.

[fixture: kept-lines/label-before-block-with-text-directive]

Inside a `flow`, on a line that starts with
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;`, the formatter
prints `B:[ #z];;accDescr {d};` as `B:[ #z];;accDescr: d;`. Without the space
before `#z`, both the `style` and the `classDef` rules would match and the `;`
that counts as a member would disappear. The formatter also keeps the spacing of
both style lists. The `:` in `fill:#f00` still reaches the `#`, so mermaid.js
ignores the last `;` and the description is `d`.

[fixture: kept-lines/classdef-before-style-and-description]

When `A-->click;style A fill:#f00,stroke:red;` shares its line with
`flow f;accDescr {d};end` or `global;accDescr {d};end`, `end` moves to its own
line. The same holds when `A-->click;style A fill:#f00,stroke:red;` and
`accDescr {d};end` share a line in the body of a `flow` or `global`. In both
places the formatter keeps `fill:#f00,stroke:red` together, so the last `;`
stays ignored and the line ends in `accDescr: d;`.

[fixture: kept-lines/style-before-flow-description-block] [fixture:
kept-lines/style-before-global-description-block] [fixture:
kept-lines/description-before-flow-end] [fixture:
kept-lines/description-before-global-end]

With `end` already on a later line, either header line also starts with
`A --> click;` and ends in `accDescr: d;`. This holds for a flow with a title or
data too. With a directive before the opening brace in
`flow f;accDescr %%{init: {}}%%{d};`, the formatter puts the directive before
the colon and keeps `fill:#f00` together, so the description in
`accDescr %%{init: {}}%%: d;` is still `d`.

[fixture: kept-lines/style-before-flow-description-kept] [fixture:
kept-lines/style-before-global-description-kept] [fixture:
kept-lines/titled-flow-description-kept] [fixture:
kept-lines/flow-description-after-data-kept] [fixture:
kept-lines/flow-description-with-directive]

On a line of a `global`, the line rule can come to ignore the `;` after a block
only by the spacing of the statements before it, or only once `end` has left the
line. A block with no directive before its text then takes the colon at once:
`global;A-->click;B[style];C:[ #x];accDescr{d};end` is printed
`global;A --> click;B[style];C:[#x];accDescr: d;`, with `end` on the next line.
So it is with a directive after the `;`, and on a line of the body. An empty
block keeps its braces, and the space before that `;` is left out:
`accDescr {} ;end` ends its line in `accDescr {};`. With a directive before the
text of the block, `#x` keeps the space before it, so that the `;` is still
read.

[fixture: kept-lines/global-header-description-before-end-takes-colon] [fixture:
kept-lines/global-header-description-directive-after-semicolon-takes-colon]
[fixture: kept-lines/global-body-description-before-end-takes-colon] [fixture:
kept-lines/global-header-empty-description-space-before-semicolon-dropped]
[fixture:
kept-lines/global-header-description-directive-before-brace-kept-spacing]
[fixture: kept-lines/global-header-description-directive-in-braces-kept-spacing]

When `A-->click;flow f` opens a flow, the formatter indents the body and prints
`X-->Y` as `X --> Y`. On the next line, `B-->click;` keeps the style and the
description together in `B-->click;style B fill:#f00,stroke:red;accDescr {d};`.
The formatter prints `B --> click;style B fill:#f00,stroke:red;accDescr: d;`.
Without `B-->click;`, the two statements go on separate lines,
`style B fill: #f00, stroke: red` and `accDescr: d`.

[fixture: kept-lines/joined-header-and-body-description] [fixture:
kept-lines/joined-header-and-split-body-description]

In `A-->click;style A fill:red;flow;accDescr{# d};`, the space after the colon
in `accDescr: # d` would itself break the match between `:` and `#`. The line
stays as written. The same holds for
`style A fill:red;global;accDescr{%%{init: {}}%%# d};` with or without
`A-->click;` before it. mermaid.js removes the directive before matching the
line.

[fixture: kept-lines/unnamed-flow-description-kept] [fixture:
kept-lines/global-description-with-directive-kept] [fixture:
kept-lines/global-description-keeps-style-on-line]

In a `flow` or `global`, the line
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a}accDescr {d};end` stays as
written. Splitting after `a` would put the second block on a line without
`style`, where mermaid.js would read the `;` it ignores before `end`. In a
`flow` this would add a member. The whole line also stays as written in a
`global` with a `;` between the blocks. These lines stay so also where no flow
or connector has the id `;`.

[fixture: kept-lines/adjacent-descriptions-before-flow-end] [fixture:
kept-lines/adjacent-descriptions-before-global-end] [fixture:
kept-lines/two-descriptions-before-global-end]

Output
([kept-lines/two-descriptions-before-global-end-output.mmd](../tests/fixtures/agentflow/kept-lines/two-descriptions-before-global-end-output.mmd)):

```mmd
agentflow-beta TB
  global
A-->click;B["style:"];accDescr{%%{init: {}}%%# a};accDescr {d};end
```

With `end ;  %% c` in this `global`, the line rule ignores the `;` before the
comment. Moving `end` would separate that `;` from `style`. The formatter spaces
the arrow and prints `end ; %% c` on the line of the two descriptions.

[fixture: kept-lines/two-descriptions-before-global-end-with-comment]

In a `flow` with `A-->click;style A fill:#f00,stroke:red;` followed by
`accDescr {%%{init: {}}%%a};accDescr {d};end`, splitting after `a` would make
the line rule ignore the `;` after `stroke:red`. The style would take in the
first description.

[fixture: kept-lines/two-descriptions-before-flow-end] [fixture:
kept-lines/two-descriptions-after-style-in-flow]

Where a statement follows the first block instead, as `B;` does in a `flow` with
`accDescr %%{x}%%{a};B;` after the same style, the line is split: the first
description takes the colon form, and the `;` after it stands on a line of its
own, where it stays a member of the `flow`.

[fixture: kept-lines/description-before-statement-after-style]

As there, of the `;` that only spaces and tabs follow after the empty
description blocks of a statement with a style text, the one that ends the
statement is dropped. Each further `;` is an empty statement: in the body of a
`flow` or a `global` of a diagram where a flow or a connector has the id `;` it
is printed on a line of its own, and a `flow` lists it as a member; elsewhere it
is dropped (see [Semicolons](#semicolons)). A `;` stays where no style has a
text, as in `linkStyle default interpolate basis accDescr {} ;`, since
mermaid.js rejects the line without it.

[fixture: kept-lines/empty-style-description-semicolon-dropped] [fixture:
kept-lines/empty-interpolate-description-semicolon-kept] [fixture:
kept-lines/empty-style-description-two-semicolons-kept]

As in [Statements one per line](./flowchart.md#statements-one-per-line), the
`end` of a `flow` stays on a kept line where ending the line before it would
make the line rule ignore a `;` that two statements need between them or that is
part of a value, as in `A["style:#x"];accDescr {x;y}end;`.

[fixture: kept-lines/end-kept-before-semicolon-in-value]

The other cases of that section hold in a `flow` too: `end` moves where the
spacing of the line ends the match of the line rule, after an id that only ends
with a word, and where an empty description block needs no `;` before it, as in
`B["style:#x"]-->click;C-->D; accDescr {} end;` and, after the value of a style,
class definition, or link style statement, in `style A fill:red; accDescr {}`. A
`click`, `call`, or `href` reads the line break also after digits and after a
keyword and a `*`, as in `23click` and the `flow` name `flow*click`, while
`graph*click` is a plain id in agentflow. Where whitespace stands between the
statement and the block, the `;` is needed after a data block and after the
title of a `flow` or connector too, as it is after a link style without a style.

[fixture: kept-lines/end-moves-before-spaced-empty-description-after-word]
[fixture: kept-lines/end-moves-before-spaced-empty-description-after-style]
[fixture:
kept-lines/end-moves-before-spaced-empty-description-after-class-definition]
[fixture: kept-lines/end-moves-before-spaced-empty-description-after-link-style]
[fixture:
kept-lines/end-moves-before-spaced-empty-description-after-default-link-style]
[fixture: kept-lines/end-kept-before-spaced-empty-description-after-interpolate]
[fixture: kept-lines/end-kept-after-digits-and-word] [fixture:
kept-lines/end-kept-after-container-word-in-name] [fixture:
kept-lines/end-moves-after-flowchart-header-word] [fixture:
kept-lines/end-moves-where-spacing-ends-style-match] [fixture:
kept-lines/end-moves-after-id-ending-with-word] [fixture:
kept-lines/end-moved-past-semicolon-before-directive] [fixture:
kept-lines/end-moves-where-spacing-ends-style-match-for-flow] [fixture:
kept-lines/end-kept-before-empty-description-after-data] [fixture:
kept-lines/end-kept-before-empty-description-after-connector-title] [fixture:
kept-lines/end-kept-before-empty-description-after-flow-title] [fixture:
kept-lines/end-kept-before-empty-description-after-id]

An `end` that only directives stand before on its line does not join the line
before it there either.

[fixture: kept-lines/end-after-directive-before-kept-statement]

Only a `:` after `style` counts for the `style` rule, so the `:` in the label of
`B["q:#"]-->click;style A fill:#f00;` does not count. In `fill:red:x,#f00;`, a
space after the comma would separate even the second `:` from the `#`. In
`x\:y:#f00;`, the space would follow the second `:`, since the first is escaped.
Both stay as written. In `fill:red,x\:#f00;`, the escaped `:` still reaches the
`#` in the printed `fill: red, x\:#f00;`, so the `;` stays ignored.

[fixture: kept-lines/colon-before-style] [fixture:
kept-lines/style-comma-before-hash] [fixture:
kept-lines/style-escaped-colon-before-colon] [fixture:
kept-lines/style-escaped-colon-before-hash]

A `;` that only closed directives follow on its line is treated as in a
flowchart (see [Semicolons](./flowchart.md#semicolons)). In a `flow` or
`connector` line it also stays after a title in brackets, since mermaid.js
rejects the line without it, after a name that ends with a click id, and after a
name that has no text but whitespace. After a name that ends with the keyword
`end` or `global` it goes as after any other, with the spaces before it:
`connector I %%{x}%% end ;%%{y}%%` is printed `connector I %%{x}%% end %%{y}%%`.
The letters `end` at the end of a click id are no such keyword:
`connector J click end ;%%{y}%%` is not changed.

[fixture: semicolons/touching-directive-dropped] [fixture:
semicolons/before-directive-after-heading-title-kept] [fixture:
semicolons/before-directive-after-heading-name-dropped] [fixture:
semicolons/before-directive-after-end-name-dropped] [fixture:
semicolons/before-directive-after-click-id-kept] [fixture:
semicolons/before-directive-after-directive-kept]

When the `end` of a `flow` or `global` moves to its own line, a `;` that stands
alone at the top level after it is dropped there, as in
[Semicolons](./flowchart.md#semicolons). `flow F[x;]; A-->click;B; end ;  %% c`
is printed `flow F[x;]; A --> click;B;` and `end %% c`. A `;` that only closed
directives follow is dropped too: `flow F[x;]; A-->click;B; end ; %%{x}%%` is
printed `flow F[x;]; A --> click;B;` and `end %%{x}%%`. A `;` before a directive
that is not closed stays, and so does one before a comment that holds a `;` of
its own, since the line of the `end` then holds a `;` that the line keeps. A
statement after the `;` keeps the `end` on the line, and the `;` with it. A `;`
that the line rule ignores next to another `;` keeps the line as written where a
statement or a directive follows, as in `flow F[style:#x;]; A --> B; end ;;C`
(see [Semicolons](./flowchart.md#semicolons)). Where only `;`s and whitespace
other than U+2028 and U+2029 follow to the end of the line, they are dropped
together, and `flow F[style:#x;]; A --> B; end ;;` is printed with `end` on a
line of its own.

The `end` also stays on its line in the places that
[Semicolons](./flowchart.md#semicolons) names for a flowchart, and where a
directive keeps whitespace after a connector statement that ends with its
bracket title, as in `x["style:#x;"];connector c[t]; %%{init: {}}%% end;`, or
after the line that opens a `flow` that ends with its bracket title, as in
`x["style:#x;"];flow F[T]; %%{init: {}}%% end; end`. A bare name holds that
whitespace, so the `end` after `connector C; %%{init: {}}%% end;` moves.

[fixture: kept-lines/end-kept-after-whitespace-after-an-empty-description-block]
[fixture: semicolons/end-kept-after-whitespace-before-a-directive] [fixture:
semicolons/end-moved-after-a-bare-connector-name] [fixture:
semicolons/end-kept-after-a-flow-title-before-a-directive] [fixture:
semicolons/end-moved-after-a-flow-title-and-data-block]

The `end` also stays on its line where a line of its own would let the line rule
ignore a `;` that is a member, and without that `;` the members that mermaid.js
lists in the flows would not be the same, in the same order, as
[Semicolons](./flowchart.md#semicolons) describes for the subgraphs. A `;`
statement in a `global` takes that member from every flow, so where a `global`
holds one, no `;` of a flow keeps an `end` on its line. The `global` then keeps
its own `end` where, without its `;`, a flow would list one, as where a flow
holds a `flow ";"` and the `global` follows it.

[fixture: semicolons/end-moved-after-a-second-member-semicolon] [fixture:
semicolons/end-kept-after-the-member-semicolon-of-a-global] [fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-global-takes] [fixture:
semicolons/end-kept-after-a-member-semicolon-after-a-flow-of-that-id] [fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-child-flow-gives] [fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-connector-gives] [fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-redeclaration-gives]
[fixture: semicolons/end-kept-after-a-global-semicolon-that-keeps-a-member-out]
[fixture: semicolons/end-moved-after-member-semicolons-of-a-global-and-a-flow]
[fixture:
semicolons/end-kept-after-a-global-semicolon-before-a-flow-line-that-stays]
[fixture:
semicolons/end-kept-after-a-global-semicolon-where-a-child-flow-gives-the-member]

It does so too on a line whose statements stay together for a word before a `;`:
`A[style:#x]-->accTitle;:;;end;` in a `flow` stays on its line.

[fixture: semicolons/end-kept-on-a-line-kept-for-the-word-acctitle]

As there, the lines are compared as formatting prints them, together with the
`;` that spacing a style list makes mermaid.js read elsewhere.

[fixture: semicolons/end-moved-beside-a-style-that-gives-the-member-semicolon]
[fixture: semicolons/end-moved-where-spacing-ends-style-match] [fixture:
semicolons/end-moved-where-spacing-ends-style-match-after-click]

The same holds for the `;` that a line break before an empty description block
leaves as an empty statement, as where `A accDescr {` closes its block on the
next line before `};A-->click;`.

[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-body-line-break-gives]

So does the rest of a line that goes on after what is printed as written, where
a line break there, or a `;` left out after it, would lose a member or a `;`
that separates two statements (see
[Statements one per line](./flowchart.md#statements-one-per-line)): after
`flow O` and `A["style:#x"];;flow I`, the lines `B["style:#x"];;end end;` and
`B["style:#x"];end;; end;` stay as written, and so they do after `global`. The
end of such a part inside another one breaks no line there either: in a
`flow P`, after `A["style:#x"];;flow O` and `C["style:#x"];;flow I`, the line
`B["style:#x"];;end; end end;` is split after the `end` of `flow O`.

[fixture: semicolons/end-kept-after-a-written-member] [fixture:
semicolons/end-kept-after-a-written-member-of-a-global] [fixture:
semicolons/line-split-after-the-outer-of-two-written-parts] [fixture:
semicolons/line-kept-for-a-separator-that-is-written] [fixture:
semicolons/line-kept-for-a-separator-that-is-written-in-a-global]

As there, a `;` that formatting does not print gives no member: the `end` in
`B["style:#x"]; end accDescr {x} ;` goes to a line of its own.

[fixture: semicolons/end-moved-before-a-block-with-an-ignored-semicolon]

[fixture: semicolons/closing-semicolon-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-after-style-space-kept-line-dropped] [fixture:
semicolons/closing-semicolon-after-body-label-kept-line-dropped] [fixture:
semicolons/closing-semicolon-alone-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-tight-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-tab-after-kept-line-dropped] [fixture:
semicolons/closing-semicolons-after-kept-line-dropped] [fixture:
semicolons/global-closing-semicolon-after-kept-line-dropped] [fixture:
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
[fixture: semicolons/closing-semicolon-before-comment-with-semicolon-kept]
[fixture: semicolons/closing-semicolon-without-kept-line-dropped] [fixture:
semicolons/closing-semicolon-without-space-after-kept-line-dropped] [fixture:
semicolons/closing-two-semicolons-adjacent-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-at-end-of-text-after-kept-line-dropped] [fixture:
semicolons/closing-semicolon-next-to-ignored-semicolon-dropped] [fixture:
semicolons/closing-semicolons-after-ignored-semicolon-dropped] [fixture:
semicolons/closing-semicolon-before-unclosed-directive-after-kept-line] [test:
agentflow: U+2028 after `end ;` of a flow on a kept line, then a statement]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a line
break] [test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a
comment] [test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a
directive] [test: agentflow: U+2028 after `end ;` of a flow on a kept line, then
a second `;`] [test: agentflow: U+2028 after `end ;` of a flow on a kept line,
then the end of the text] [test: agentflow: U+2028 between `end` and `;` of a
flow on a kept line, then a comment] [test: agentflow: U+2029 after `end ;` of a
flow on a kept line, then a statement] [test: agentflow: U+2029 after `end ;` of
a flow on a kept line, then a line break] [test: agentflow: U+2029 after `end ;`
of a flow on a kept line, then a comment] [test: agentflow: U+2029 after `end ;`
of a flow on a kept line, then a directive] [test: agentflow: U+2029 after
`end ;` of a flow on a kept line, then a second `;`] [test: agentflow: U+2029
after `end ;` of a flow on a kept line, then the end of the text] [test:
agentflow: U+2029 between `end` and `;` of a flow on a kept line, then a
comment] [fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-closed-directive-kept-as-written]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-unclosed-directive-kept-as-written]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-comment-line-dropped]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-before-empty-line-dropped]
[fixture:
semicolons/closing-semicolons-after-ignored-semicolon-at-end-of-text-dropped]
[test: agentflow: U+2028 after `end ;;` of a flow with an ignored `;`] [test:
agentflow: U+2029 after `end ;;` of a flow with an ignored `;`]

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
`accDescr {};accDescr {};end`.

[fixture: semicolons/moved-end-ignored-semicolon-at-line-end-dropped] [fixture:
semicolons/moved-end-ignored-semicolon-at-end-of-kept-line-kept] [fixture:
semicolons/moved-end-ignored-semicolon-before-directive-and-block] [fixture:
semicolons/header-line-block-semicolon-dropped] [fixture:
semicolons/moved-end-separator-before-directive]

Where only the `end` of the `flow` around it follows the `end` of a `flow` on
its line, the inner `end` goes to a line of its own, as the outer `end` does
where nothing follows it: `flow F; flow G; A-->click;B; end end` is printed with
each `end` on a line of its own, one level apart, and so are three flows. The
closing lines follow [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark):
Prettier prints the closing braces of `if (a) { if (b) { x(); } }` on separate
lines, each at the level of the block it closes. A `;` that stands alone between
them is a statement of the `flow` around it, so where a flow or a connector has
the id `;` it is printed on a line of its own after the inner `end`, as on any
line: `end ; end` is printed as `end`, `;`, and `end` on three lines. In any
other diagram it is dropped, and the two `end` stand on two lines. An `end` that
a statement follows on a line that keeps its statements together stays with that
statement, and with a closing that stands between them: in
`flow F; flow G; A-->click;B; end end ; C` the closings stay. A closing that
stands after the statement goes to a line of its own where nothing follows it:
in `flow F; flow G; A-->click;B; end; C; end` only the last `end` does. U+2028
and U+2029 between or after the `end` are whitespace, as Agentflow's `end` takes
only spaces and tabs and no line feed. The formatter drops them on a kept line
as on any line.

[fixture: semicolons/nested-closings-after-kept-line] [fixture:
semicolons/nested-closings-style-space-after-kept-line] [fixture:
semicolons/nested-closings-three-after-kept-line] [fixture:
semicolons/nested-closings-comment-after-kept-line] [fixture:
semicolons/nested-closings-semicolon-between-after-kept-line] [fixture:
semicolons/nested-closings-semicolons-after-kept-line] [fixture:
semicolons/nested-closings-semicolon-after-outer-after-kept-line] [fixture:
semicolons/nested-closings-statement-after-kept-line-kept] [fixture:
semicolons/nested-closings-line-break-between-after-kept-line] [fixture:
semicolons/nested-closings-without-kept-line] [fixture:
semicolons/nested-closings-statement-between-closings] [test: agentflow: U+2028
between two `end` of nested flows on a kept line] [test: agentflow: U+2028 after
the `;` between two `end` of nested flows on a kept line] [test: agentflow:
U+2028 after a space after the `;` between two `end` of nested flows on a kept
line] [test: agentflow: U+2028 after two `end` of nested flows on a kept line]
[test: agentflow: U+2029 between two `end` of nested flows on a kept line]
[test: agentflow: U+2029 after the `;` between two `end` of nested flows on a
kept line] [test: agentflow: U+2029 after a space after the `;` between two
`end` of nested flows on a kept line] [test: agentflow: U+2029 after two `end`
of nested flows on a kept line] [test: agentflow: U+2028 after the `end` of a
flow on a kept line, then a line break] [test: agentflow: U+2028 after the `end`
of a flow on a kept line, then the end of the text] [test: agentflow: U+2028
after the `end` of a flow on a kept line, then a statement] [test: agentflow:
U+2028 after the `end` of a flow on a kept line, then a line break and a
statement] [test: agentflow: U+2029 after the `end` of a flow on a kept line,
then a line break] [test: agentflow: U+2029 after the `end` of a flow on a kept
line, then the end of the text] [test: agentflow: U+2029 after the `end` of a
flow on a kept line, then a statement] [test: agentflow: U+2029 after the `end`
of a flow on a kept line, then a line break and a statement] [fixture:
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
[test: agentflow: U+2028 after the `;` after the inner `end` of nested flows,
before a statement and the last `end`] [test: agentflow: U+2029 after the `;`
after the inner `end` of nested flows, before a statement and the last `end`]
[fixture: semicolons/dropped-between-nested-closings]

Keep a separating semicolon after a statement or name ending in `accTitle`,
`accDescr`, `click`, `call` or `href`, and, where a direction value (`TB`, `BT`,
`RL`, `LR`, or `TD`) is the next text after it, after one ending in `direction`,
since with a line break there mermaid.js would read a direction line. Without a
value, `A --> direction; B` puts `B` on a line of its own. The `;` is kept also
where only the digits of a number, a `v` and a `*`, or a string stand before the
word, as in `A --> 1click`, `A --> v*click`, and `flow "a"click`, but not where
the word is part of a longer id, as in `A --> a-click`: in every version that
counts, a line break in place of the separating semicolon changes the drawing of
`A --> direction; TB` and of `accTitle ; :`, and `call` and `B` on lines of
their own are rejected (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
After the digits of a number, `accTitle` and `accDescr` keep it only where the
next statement starts with `:`: `A --> 1accDescr;:` stays on one line, and
`A --> 1accDescr; B` is split. Inside an `accTitle:` or `accDescr:` value they
do not count, since mermaid.js reads the value to the end of its line. In a
`flow` or a `global` of a diagram where a flow or a connector has the id `;`,
the second `;` of `A --> 1accDescr;;:` is an empty statement, which stays
printed, so the line is split there. Outside both, `A --> 1accDescr;%%{x}%%;:`
is split too: the directive between the two `;` stays on the line of the word,
and so does the `;` before it. A directive on a later line does not, so the
first `;` that mermaid.js reads after the word stays, whatever stands before the
directive on its line. A name that holds `click` reads the id after it whole, up
to a space or a `,`, digits included: the line of `flow click 1click ;A` is
split, and that of `flow click click ;A` is kept. Keep a style statement whose
final style is empty together with following empty description blocks that start
on its line. A `linkStyle` statement that names links by number and holds
`interpolate` and no other style, as in
`linkStyle 0 interpolate basis accDescr {} ;`, stays on one line for what is
drawn: mermaid.js reads the space after the block as a style of whitespace only
and adds `fill:none` to the link, and with the block on a line of its own the
link takes the fill that `themeCSS` gives the links.

[fixture: kept-lines/word-separator-kept] [fixture:
kept-lines/direction-before-other-text] [fixture:
kept-lines/word-after-a-number-separator-kept] [fixture:
kept-lines/word-after-a-v-separator-kept] [fixture:
kept-lines/word-after-a-string-separator-kept] [fixture:
kept-lines/accessibility-word-after-a-number-separator-kept] [fixture:
kept-lines/accessibility-word-after-a-number-separator-split] [fixture:
kept-lines/separator-before-empty-statement-and-colon-split] [fixture:
kept-lines/separator-before-empty-statement-and-colon-in-a-global-split]
[fixture:
kept-lines/separator-before-directive-on-a-later-line-in-a-global-split]
[fixture: kept-lines/ignored-separator-before-directive-on-a-later-line-split]
[fixture:
kept-lines/separator-before-directive-between-semicolons-and-colon-split]
[fixture: kept-lines/separator-before-directive-on-the-next-line-kept] [fixture:
kept-lines/separator-before-directive-on-a-later-line-between-separators-kept]
[fixture: kept-lines/separator-after-accessibility-value-ending-in-a-word-split]
[fixture: kept-lines/separator-after-click-context-id-split] [fixture:
kept-lines/separator-after-click-context-word-kept] [fixture:
kept-lines/name-ending-in-a-word-split] [fixture:
kept-lines/acc-descr-after-a-number-separator-split] [fixture:
kept-lines/acc-descr-after-a-number-before-a-member-colon-split] [corpus
fixture: agentflow/gram-empty-description-splits-interpolate-spaces] [fixture:
kept-lines/separator-before-dropped-empty-statement-and-colon-in-a-flow]

Where a directive that is not closed, with one word after its name, stands alone
on its line outside a `flow` and a `global`, the semicolon that follows it is
dropped, as in `%%{wrap foo;`: the directive then also takes the line break and
the whitespace after it, and every version that counts draws the two the same. A
semicolon that terminates any other unclosed directive stays where written. Keep
complete values and comments when they cross a kept line, and keep U+2028/U+2029
where they delimit the text on which the semicolon rule operates, since
replacing U+2028 with a space changes the drawing. Agentflow's `end` and
`global` do not consume LF, and its real comments need none of flowchart's
handling of percent text read as a vertex.

[fixture: kept-lines/unclosed-directive-alone-dropped] [corpus fixture:
agentflow/lex-style-trigger-ls-segment]

Input (escaped): `"agentflow-beta TB\nA[Style:#x;y]"`.

[fixture: kept-lines/line-rule-nonmatch]

Output
([kept-lines/line-rule-nonmatch-output.mmd](../tests/fixtures/agentflow/kept-lines/line-rule-nonmatch-output.mmd)):

```mmd
agentflow-beta TB
  A[Style:#x;y]
```

### Blank lines

Collapse ordinary and whitespace-only runs to one and drop document/body-edge
blanks, including inside flows/globals.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it for empty
lines and lines of spaces and tabs: Prettier prints a run of empty lines as one
and drops the empty lines at the start and the end of a file or of a block.
Preserve blanks inside values, metadata and directives. The interior of a
directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. An empty line inside a quoted label stays as written because removing it
changes the drawing, with either layout. The empty lines inside a metadata block
and inside a directive change nothing that is drawn. One empty line between two
entries of a data block stays: it is where rule 1 leaves it, as Prettier keeps
one empty line between two properties of a JavaScript object.

[fixture: blank-lines/data-block-entry-gap-kept]

The empty lines inside a statement go with the line breaks that are joined:
`A -->`, two empty lines, and `B` are printed as `A --> B`. Where a line break
between the parts of a statement stays, as beside a directive on a line of its
own, a run of empty lines there becomes one. The empty lines inside a text, such
as a string or the label of a shape, and those of a statement that is printed as
written, stay; those of an `accDescr` block are as
[Accessibility](#accessibility) says.

[fixture: blank-lines/inside-multi-line-statement] [fixture:
blank-lines/inside-multi-line-statement-beside-directive-line] [fixture:
blank-lines/inside-text-kept] [fixture:
blank-lines/inside-statement-as-written-kept]

Agentflow comments leave LF and do not consume following blanks; no
blank-line-pairing divergence applies. Default size branches override ordinary
blank layout.

[corpus fixture: agentflow/lex-brace-string-keeps-blank-line] [fixture:
agentflow/blank-lines/directive-star-interior-moved]

[fixture: blank-lines/blank-comment-looking-content] [fixture:
blank-lines/blank-runs] [fixture: blank-lines/blank-value]

An empty line before the `end` of a container stays after a click statement that
holds an erased `click` and ends its line without whitespace, since mermaid.js
rejects the `end` right after such a statement (see
[Click statements](#click-statements)).

[fixture: click-statements/erased-click-in-flow-then-empty-line-then-end]

Where a line of directives on the line of that `end` follows the empty line, the
empty line stays before the directives, and none is added before `end`:
`flow Alpha`, `click A href click "/go"`, an empty line, and `%%{wrap}%% end`
are printed with one empty line, before `%%{wrap}%%`. The same holds where a
line of only a `;` stands before the empty line.

[test: agentflow: an empty line before directives on the line of end after an
erased click] [test: agentflow: a semicolon line and an empty line before
directives on the line of end]

Input (escaped): `"agentflow-beta TB\nA\n%% c\n\n\nB"`.

[fixture: blank-lines/blank-comments]

Output
([blank-lines/blank-comments-output.mmd](../tests/fixtures/agentflow/blank-lines/blank-comments-output.mmd)):

```mmd
agentflow-beta TB
  A
  %% c

  B
```

### Comments

Consecutive ordinary separators and top-level EmptyStatements before a real
comment are removed as well.

[fixture: comments/repeated-separators-before-comment] [fixture:
comments/comment-looking-values] [fixture: comments/comments-align]

Align standalone comments with neighbouring statements.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. Retain the comment text except for
spaces and tabs at the end of its line, which are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) unless they follow a
`%%` with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them
(`A %% c;  ` is printed `A %% c;`).

[fixture: comments/comments-align] [fixture: comments/comment-trailing]
[fixture:
comments/comment-line-ending-ignored-semicolon-trailing-whitespace-removed]
[fixture: comments/trailing-comment-semicolon-trailing-whitespace] [fixture:
comments/trailing-comment-semicolon-trailing-whitespace-statements] [fixture:
comments/trailing-comment-semicolon-trailing-whitespace-header-and-lines]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Agentflow recognizes real
comments after semicolons and description closers. An ordinary separator
semicolon before one is dropped, as under [Semicolons](#semicolons). The comment
then stands after the one space that rule 1 gives, except where the name takes
the whitespace itself (see [Names and headings](#names-and-headings)). At normal
size comments continue through LS/PS until LF/EOF, and a percent pair inside an
already-started id is id text. Label-side padding stays under Labels.

[fixture: comments/comment-label] [fixture:
comments/comment-label-spaces-unsafe]

Strings, markdown, split labels, accessibility, callbacks and data retain
apparent comments as values.

[fixture: comments/comment-looking-values]

Bare %% and specified pre-header percent-brace comments remain authored.
Above-limit common regions are covered by Default size branches.

Input (escaped): `"agentflow-beta TB\nA;%% c\nB"`.

[fixture: comments/comment-after-semicolon]

Output
([comments/comment-after-semicolon-output.mmd](../tests/fixtures/agentflow/comments/comment-after-semicolon-output.mmd)):

```mmd
agentflow-beta TB
  A %% c
  B
```

A comment line or a directive line before the header stands at the first column,
which reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/comments-align] [fixture: directives/directives-align]

### Directives

Removal supplies no separator. Keep contents, order and continuation columns,
align standalone directives, and place a directive within a printed line as
under [Directives](./flowchart.md#directives). The interior of a directive stays
as written under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark):
Prettier prints the interior of a block comment as written, except where the
interior has several lines and every line after the first, the line of the
closing mark included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says. Standalone directives stand at the
depth of the neighbouring statements, except the line of directives that touch
each other right after a click statement that holds an erased `click` and ends
its line, which stands at the first column (see
[Click statements](#click-statements)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. Where an ordinary gap supplies a
space, an inline directive has a space on each side, also after the colon of
`accTitle:` and `accDescr:`. The gap before the label between two `|` of a link
has no whitespace, and a directive there touches the `|` and has one space after
it, as under [Directives](./flowchart.md#directives): `A -->|%%{init: {}}%%t| B`
is printed `A -->|%%{init: {}}%% t| B`, and a label whose whitespace before it
is kept as written keeps the gap as written: `A -->|%%{init: {}}%%-y| B` is not
changed. The label of a shape and the title of a flow are printed in quotes, and
12.0.0 and 12.3.0 reject a space between a directive and the opening quote, so
the directive touches the quote: `A[%%{init: {}}%%t]` is printed
`A[%%{init: {}}%%"t"]`. The node after the closing `|` of a link label that
stays between two `|` is read after exactly one whitespace character, and a
space on each side of a directive would leave two: 12.0.0 and 12.3.0 reject
`A -->|x.y| %%{init: {}}%% B`, so a directive there stands after the one space
and touches the node: `A -->|x.y|%%{init: {}}%%B` is printed
`A -->|x.y| %%{init: {}}%%B` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A label that is printed between two arrows has the ordinary gap before its node:
`A -->|x|%%{init: {}}%%B` is printed `A -- x --> %%{init: {}}%% B`. A directive
after a header separator moves into the body: a closed one stands on a line of
its own before its following statement (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)),
and another moves with that statement, keeping whether they touch. A line
already kept under Kept lines stays together.

Moving the following statement to a line of its own follows
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
[flowchart](./flowchart.md#statements-one-per-line) and
[swimlane](./flowchart.md#statements-one-per-line) diagrams print a statement
after the header's `;` separator on a line of its own.

[fixture: directives/header-directive-before-body] [fixture:
directives/header-directive-touching-body] [fixture:
directives/header-touching-kept-line] [fixture: directives/directive-gap]
[fixture: directives/directive-header] [fixture: directives/directive-multiline]
[fixture: directives/directive-touch] [fixture: directives/directive-value]
[fixture: directives/directives-align] [fixture:
directives/node-after-link-label-one-space] [fixture:
directives/link-label-directive-touching-text-space-added] [fixture:
directives/label-starting-apart-directive-touching-kept] [fixture:
directives/quoted-label-directive-touching-quote-kept] [fixture:
agentflow/directives/directive-star-interior-moved]

Keep the content of a directive that is not closed, and the semicolons that stop
a directive, but the one that [Kept lines](#kept-lines) drops after a directive
alone on its line. Name text and the padding before a label comment that the
label goes on after override generic gap collapse. Token-internal directives
remain specified failures; formatting never repairs accepted text or data
placements.

[fixture: directives/directive-eof]

Input (escaped): `"agentflow-beta TB;%%{init: {}}%%A"`.

[fixture: directives/header-init-directive-touching-body]

Output
([directives/header-init-directive-touching-body-output.mmd](../tests/fixtures/agentflow/directives/header-init-directive-touching-body-output.mmd)):

```mmd
agentflow-beta TB
  %%{init: {}}%%
  A
```

A directive line before the header stands at the first column, which reads
better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: directives/directives-align]

### Default size branches

Agentflow differs from flowchart because its default comment preservation
changes above 50000 UTF-16 code units. Measure after frontmatter/directive
removal, counting CRLF as one; a surrogate pair counts as two units.

[fixture: default-size-branches/size-utf16-surrogate]

At or above 50000 retain the complete diagram text and ending. Ordinary body
indentation would change how mermaid.js handles the apparent comment inside the
quoted label of the fixture, which is drawn with other text and geometry (see
[Trailing whitespace](#trailing-whitespace)).

[fixture: default-size-branches/size-preserving-to-fallback-unsafe]

No spelling is replaced in a text that stays as written, since a longer spelling
would take it across the limit: `agentflow-beta<` keeps its symbol, and
`B -->|yy| C` keeps its pipes. A header without a direction stays without one
where the written direction would carry the text to 50000.

[fixture: default-size-branches/size-at-limit-header-and-label-kept] [fixture:
default-size-branches/size-below-planned-header-direction-kept]

Below it apply ordinary layout only when the planned printed measurement also
remains strictly below 50000; otherwise retain the complete diagram and ending.
Where ordinary layout would take a text below 50000 to more than 50000, the same
difference appears: the input of the fixture, 49999 units, is drawn differently
from its ordinary layout of 50001 units in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: default-size-branches/size-below-planned-crossing]

The `"` that ordinary layout adds around the labels count in the planned
measurement. A diagram of 47500 units whose 500 labels each gain two is laid
out, because the printed text stays below 50000.

[fixture: default-size-branches/size-below-with-added-quotes]

The complete text and ending stay as written with a restored host BOM. They also
stay as written when indentation would grow the text, because that changes the
drawing in every version that counts, with either layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
They stay as written when a final LF would grow the text or trimming would
shrink it. A text of 50000 units that lacks its final LF is the first case: the
LF makes it 50001 units, and mermaid.js keeps the comment-looking text of the
label at 50000 units and drops it at 50001. The other is a text of 50003 units
that ends with three spaces: without them it has 50000 units, and the label
keeps its comment-looking text where the written text drops it. Every version
that counts draws other text and geometry in both (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Never remove authored comments to meet the limit. Frontmatter remains eligible
for guarded YAML formatting; configured CR/LF conversion remains shared. An
escaped test string covers the restored BOM; the corpus covers CRLF at the size
boundary.

[fixture: default-size-branches/size-final-line-feed-crossing] [fixture:
default-size-branches/size-trailing-spaces-crossing] [test: agentflow:
size-bom-grow-unsafe] [corpus fixture:
agentflow/comment-default-size-above-crlf]

The layout plan measures recorded spans without output parsing or site-config
inference.

For example, with `tabWidth: 0`, the fixed input `size-utf16-exact-zero` has
50000 UTF-16 units and 49999 code points. Its output is identical, including its
two-space body prefix and ending; normalizing it to one space would incorrectly
use the count of Unicode characters.

[fixture: default-size-branches/size-utf16-exact-zero]

### Direction

Reuse the `TD` of [Direction](./flowchart.md#direction) and the
[Indentation](./flowchart.md#indentation) exception for the same reasons: the
`TD` of a `direction` statement is printed `TB`, also at the top level, and so
is every `TD` of a text that does not select dagre (the `layout` under
`agentflow` where it has one, and the `layout` at the top level otherwise, is
`dagre` or a name that mermaid.js does not register), since every version that
counts draws the two the same there. A text of which the formatter may miss a
setting (frontmatter that it cannot load, or a line that holds `%%}%%`) counts
as one that selects dagre. Where the text selects dagre and a `flow` that no
link joins to the outside holds, at any depth, a `flow` that has no direction of
its own, has a member, and that no link joins to the outside, the `TD` of the
outer one stays in the statement that gives it its direction, the last
`direction` statement of all the `flow`s with its id, since every version that
counts lays the inner one out differently with `TD` than with `TB` there; every
other `TD` of the outer one is printed `TB`. A link joins a `flow` to the
outside as [Direction](./flowchart.md#direction) says of a subgraph, and, as
there, so does a link between the id of a `flow` and a node inside it. Unlike a
subgraph there, a `flow` has no direction of its own only where no `flow` with
its id has a `direction` statement, since mermaid.js takes the direction of a
later one too.

[fixture: direction/statement-td-holding-flow-linked-to-its-id] [fixture:
direction/statement-td-holding-flow-with-a-later-direction] [fixture:
direction/statement-td-before-another-in-the-outer-flow] [fixture:
direction/statement-td-before-a-later-flow-with-the-outer-id] [fixture:
direction/statement-td-in-a-later-flow-with-the-outer-id-kept] [fixture:
direction/statement-td-in-a-later-flow-with-the-outer-id-without-dagre]

The members of a `flow` are those that the specification defines. The value of
an `accTitle` or `accDescr` statement is among them: where the diagram has a
node `A`, `accTitle: A` in a `flow` gives it that node as the statement `A`
would, and in a `global` block it takes the node out of every `flow`. A value
that names nothing in the figure adds nothing to it.

[fixture: direction/statement-td-holding-flow-with-title-member] [fixture:
direction/statement-td-holding-flow-with-description-member] [fixture:
direction/statement-td-holding-flow-with-description-block-member] [fixture:
direction/statement-td-holding-flow-with-title-naming-no-node] [fixture:
direction/statement-td-member-released-by-global-title] [fixture:
direction/statement-td-holding-flow-with-title-member-without-dagre] [fixture:
direction/statement-td-holding-flow-with-description-member-without-dagre]
[fixture:
direction/statement-td-holding-flow-with-description-block-member-without-dagre]

A `direction` statement that starts on the line of the `end` of a `flow` or a
`global` block goes to a line of its own, for the reason that
[Statements one per line](./flowchart.md#statements-one-per-line) gives for a
subgraph. As there, the line is kept as written where a direction text stands
before the direction statement on it, or where it holds a `;` that the line rule
ignores, before the direction statement or after it.

[fixture: direction/end-before-ignored-semicolon-after-direction-kept] [fixture:
direction/end-before-direction-after-semicolon] [fixture:
direction/global-end-before-direction-after-semicolon] [fixture:
direction/end-before-direction-text-block-kept] [fixture:
direction/global-end-before-direction-text-block-kept]

Indentation can make a line become a direction statement before its
accessibility text is read (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Keep the written keyword, a direction value other than `TD`, and ignored text
before and after it, with each run of spaces and tabs inside that text printed
as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A line break inside the statement is joined, as
[Multi-line statements](./flowchart.md#multi-line-statements) says; where a
directive stands in the statement, its line breaks stay. Mermaid chooses a
direction by its ordered direction alternatives and the last matching occurrence
within that alternative; formatting does not replace that choice with the last
direction-looking word. Normalize only ordinary gaps. `direction` is a keyword
before the value it takes.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space for
spaces and tabs between them. The spaces and tabs at the end of the line, after
the ignored text, are removed, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes spaces and
tabs at the end of a line, as Prettier prints `a = 1;   ` as `a = 1;`:
`direction LR %% d;  ` is printed `direction LR %% d;`.

[fixture: direction/direction-td-holding-flow] [fixture:
direction/direction-text] [corpus fixture:
agentflow/lex-direction-value-priority] [fixture:
direction/direction-block-directive] [fixture: direction/direction-gaps]
[fixture: direction/direction-keyword-directive] [fixture:
direction/direction-lowercase-text] [fixture:
direction/direction-lowercase-value] [fixture: direction/direction-title-column]
[fixture: direction/direction-value-directive] [fixture:
direction/direction-comment-mark-semicolon-trailing-whitespace-dropped]
[fixture: direction/direction-comment-mark-semicolon-trailing-tab-dropped]
[fixture: direction/direction-td-holding-flow-without-dagre] [fixture:
direction/statement-td-kept-holding-flow-of-a-connector-without-dagre] [fixture:
direction/direction-td-holding-flow-with-an-unloaded-frontmatter] [fixture:
direction/direction-td-holding-flow-with-an-unloaded-frontmatter-and-spore-overlap]
[fixture: direction/direction-td-holding-flow-with-a-removed-line]

Keep the source columns of non-direction lines when indentation would make
`direction` followed by whitespace and `TB`, `BT`, `RL`, `LR` or `TD` a
direction statement, since indenting `accDescr: direction TD` changes the
accessible text in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Check this text after directive removal and after joining an accessibility
keyword to its next-line value; lowercase lookalikes do not qualify. Conversely,
actual direction statements retain a positive body step at `tabWidth: 0`, since
removing this step before a direction statement with a style prefix is rejected
in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: direction/planned-title-direction] [fixture:
direction/planned-description-direction] [fixture:
direction/zero-title-indented] [fixture: direction/zero-description-indented]
[fixture: direction/zero-style-direction]

A line that the printer keeps together, that starts at the first column with a
description block that has a text, and that holds a direction statement after
the block in the same segment of the line keeps its written indentation as well,
with its statements printed by the ordinary rules: indented, the direction line
would take the block with it and the description would be empty (see
[Indentation](./flowchart.md#indentation)).

[fixture: direction/joined-direction-column-zero] [fixture:
direction/joined-direction-end-of-text] [fixture:
direction/split-direction-after-description] [fixture:
direction/unclosed-directive-before-direction] [test: agentflow direction after
a U+2029 and a comment line]

This includes a line that stays as written because an ignored `;` stands next to
another `;`: `accDescr {style:#x} direction LR;;A` stays at the first column,
also in a `flow`, since indenting it changes the accessible text in every
version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Without the `;`, with only one, or with `;;` at the end of the line, which are
dropped together, the description and the direction move to lines of their own,
following
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
[flowchart](./flowchart.md#statements-one-per-line),
[state](./state.md#statements-one-per-line), and
[ER](./er.md#statements-one-per-line) diagrams also print a statement after a
closed description block on a line of its own.

[fixture: direction/verbatim-direction-description] [fixture:
direction/verbatim-direction-description-in-flow] [fixture:
direction/style-description-direction-split] [fixture:
direction/direction-description-run-at-line-end-split]

Input (escaped): `"agentflow-beta TB\nflow F\ndirection TD\nA\nend"`.

[fixture: direction/direction-td-printed-tb]

Output
([direction/direction-td-printed-tb-output.mmd](../tests/fixtures/agentflow/direction/direction-td-printed-tb-output.mmd)):

```mmd
agentflow-beta TB
  flow F
    direction TB
    A
  end
```

Where a comment that is no part of a label follows a U+2028 or a U+2029, as in
`A[x`, U+2028, `%% direction LR`, a line break, and `]`, the character before it
would be printed as a space, and the comment would follow the text on its line.
Where the comment holds `direction`, whitespace, and a direction value, which
can stand on the next line, with no U+2028 or U+2029 before `direction` in the
comment, that line would then be a direction line, and mermaid.js would reject
the text or read a direction from it. Such a line is therefore printed as
written where it is the first line of its statement, and so is the heading of a
`flow` or a `connector` with such a comment; a `flow` heading takes the
indentation of its level. Where the comment stands on a later line, the
statement is printed as written, except that a bare label over lines before it
is quoted, as elsewhere (see
[Labels that are drawn the same](./compatibility.md#labels-that-are-drawn-the-same)).
No direction line is read inside a label, so the text is formatted where the
shape, the link, or the heading that holds the comment starts before the last
line break ahead of the comment, or before a U+2028 or U+2029 that stands in a
quoted text on the line of the comment.

[test: agentflow: formats a label whose comment after U+2028 holds direction
without a value] [test: agentflow: formats a heading whose comment holds
direction without a value] [test: agentflow: formats a label whose comment
follows a U+2028 of a quoted label] [test: agentflow: formats a heading whose
comment follows a U+2028 of a quoted title] [test: agentflow: formats a label
whose comment stands after a line break in the brackets] [test: agentflow:
formats a link label whose comment stands after a line break after the |] [test:
agentflow: formats a label whose comment with a directive follows a line break
in a quoted label] [test: agentflow: keeps a link label where the brackets of an
earlier label close before the comment] [test: agentflow: keeps a label as
written where only the later direction in the comment has a value] [test:
agentflow: quotes a bare label before a link label that stays as written] [test:
agentflow: keeps a label as written where a comment after U+2028 holds a
direction] [test: agentflow: keeps a quoted label as written where a comment
after U+2028 holds a direction] [test: agentflow: keeps a label as written where
the direction after U+2029 has its value on the next line] [test: agentflow:
keeps a label as written where a directive stands before the comment with a
direction] [test: agentflow: keeps a link label as written where a comment after
U+2028 holds a direction] [test: agentflow: keeps a flow heading as written
where a comment after U+2028 holds a direction] [test: agentflow: keeps a
connector as written where a comment after U+2029 holds a direction] [test:
agentflow: formats a label with a comment after U+2028 that holds no direction]
[test: agentflow: keeps as written a statement whose second line holds a comment
with a direction] [test: agentflow: keeps as written a link label on a later
line with a comment with a direction] [test: agentflow: formats a label with a
comment whose direction follows another U+2029]

### Accessibility

Reuse [Accessibility lines](./flowchart.md#accessibility-lines) with the same
reason: follow the sibling diagram types unless there is a reason of this
diagram's own. Agentflow has none for an ordinary accessibility line, so C4,
class, usecase and both graph types share `accTitle: value` and
`accDescr: value`. The colon touches the keyword, one ASCII space precedes the
trimmed value, and inline `%%` and `#` remain value text. A run of spaces and
tabs inside the value of an `accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle` stays as written, since every version that counts
draws the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: accessibility/tight-colon] [fixture: accessibility/spaced-colon]
[fixture: accessibility/value-runs-collapsed] [fixture:
accessibility/inline-percent-hash] [fixture:
accessibility/inline-comment-mark-semicolon-trailing-whitespace-trimmed]
[fixture: accessibility/acctitle-runs-kept] [test: agentflow accTitle runs
beside U+2028, U+2029, and U+00A0]

Empty and whitespace-only values keep `accTitle:` or `accDescr:` without a
following space. A space after an empty `accTitle:` or `accDescr:` would stand
at the line end, where Prettier removes spaces and tabs, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form
without a following space.

[fixture: accessibility/empty-title] [fixture: accessibility/empty-description]
[fixture: accessibility/accessibility-empty-null] [corpus fixture:
agentflow/db-acctitle-eof] [corpus fixture: agentflow/db-accdescr-eof]

Ordinary next-line values join, as Mermaid reads them. An accessibility keyword
gives the diagram its title or description, so its colon follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints
`x = {a :\n   1};` as `x = { a: 1 };`, with the value on the key's line.

[fixture: accessibility/next-line-values]

Unlike flowchart, a comment-looking line after the colon is itself value text;
join it as such and leave the next statement separate.

[fixture: accessibility/next-line-percent-value]

A directive inside the statement declines compact spacing: continuation and
directive lines stand one level deeper than the keyword, with their text
retained. A line break before the colon is joined with nothing there, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for a key
colon. A line break next to a comment or a directive and the whitespace before
it stay, except a line break after a directive that ends a line, which is joined
(see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive));
text with its whitespace also stays as written, and so does the place of a later
line that mermaid.js rejects once it is moved.

[fixture: accessibility/inline-directive-kept] [fixture:
accessibility/break-before-colon-joined] [fixture:
accessibility/next-line-directive-kept] [fixture:
accessibility/title-directive-continuation] [corpus fixture:
agentflow/db-accdescr-directive-next-line] [corpus fixture:
agentflow/lex-directive-acctitle-next-line]

Where another statement stands on a line that keeps its statements together, the
accessibility text and the whitespace beside `;` stay as written (see
[Kept lines](#kept-lines)). An accessibility statement that stands alone on its
line is printed as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says, also where
its value holds a `;`. A directive before or after it on its line is no other
statement. A statement written over several lines is joined also when it holds a
`;` that separates statements: on a line that holds no other `;`, the printer
puts the statements on lines of their own, so only the statement itself is
joined.

[fixture: accessibility/semicolon-value-kept] [fixture:
accessibility/neighbour-semicolon-kept] [test: a directive after an ignored
semicolon in an accessibility line of a graph diagram] [test: a directive before
a description of a graph diagram that holds a semicolon]

A `;` alone does not prevent joining.

[fixture: accessibility/next-line-semicolon-joined]

Direction-text lines keep their text, line breaks and columns under
[Direction](#direction), apart from a line that an accessibility statement
starts and ends on, which is formatted apart from its column as
[Indentation](./flowchart.md#indentation) says, and other documented kept-line
reasons still take priority.

[fixture: direction/direction-title-gaps-formatted]

[fixture: accessibility/direction-text-column-kept] [fixture:
accessibility/next-line-direction-kept]

Ordinary indentation uses the same positive minimum at `tabWidth: 0` and the
same `useTabs` step; both options keep the exceptions. Zero indentation would
change what mermaid.js reads. A line that is a direction statement when it is
indented, such as `accTitle: direction LR` or `accDescr: direction LR`, is the
title or the description of the figure at the first column, and
`style A fill:red direction LR` is rejected there. So the minimum stays whatever
`tabWidth` says (see [Direction](#direction)).

[fixture: accessibility/zero-width] [fixture: accessibility/tabs] [fixture:
direction/zero-title-indented] [fixture: direction/zero-description-indented]
[fixture: direction/zero-style-direction]

CR normalization, accepted NBSP/U+2028/U+2029 in exterior gaps, internal Unicode
value characters and Unicode whitespace beside a kept `;` follow the same
flowchart rule, for the same reasons. Prettier prints a key colon touching its
key with one ASCII space after it, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form for
spaces and tabs in accepted exterior gaps beside an accessibility colon.
Internal NBSP, U+2028 and U+2029 stay because replacing them with spaces changes
the accessible text, with either layout, including beside a retained semicolon:
the title of `accTitle : one`, a no-break space, `;`, U+2028, and `two` is drawn
with the no-break space, and with a space in its place it is another title.
U+2028 and U+2029 also delimit the text read by the semicolon rule, as
[Kept lines](./agentflow.md#kept-lines) describes. These cases use escaped
tests.

[corpus fixture: agentflow/lex-acctitle-u2028] [corpus fixture:
agentflow/lex-accdescr-u2029] [corpus fixture:
agentflow/lex-accessibility-semicolon-value]

[test: graph accessibility: agentflow cr-lines] [test: graph accessibility:
agentflow unicode-gaps] [test: graph accessibility: agentflow unicode-values]
[test: graph accessibility: agentflow unicode-semicolon-kept]

Description blocks also reuse
[Accessibility lines](./flowchart.md#accessibility-lines) and
[Multi-line values](./flowchart.md#multi-line-values) with the same sibling
reason: ordinary closed blocks with no text or trivia print their interior as
`{}`, even with interior spaces or blank lines. The exterior keyword-to-brace
gap prints one space, even when originally touching, to distinguish the keyword
from its body: `accDescr {}`.

[fixture: accessibility/empty-block-touching-keyword]

[fixture: accessibility/empty-block-tight] [fixture:
accessibility/empty-block-spaced] [fixture: accessibility/empty-block-lines]

Accepted NBSP/U+2028/U+2029 interior whitespace also disappears.

[test: accessibility blocks: agentflow empty-block-unicode]

Kept lines and directive interiors retain their authored layout. A directive
that touches both braces of an empty description block stays touching them. That
is the form that rule 1 gives a comment alone in braces, as Prettier prints
`x = {  /*c*/  };` as `x = {/*c*/};` (see
[The whitespace beside a mark](./printed-form.md#1-the-whitespace-beside-a-mark)).

[fixture: accessibility/empty-block-semicolon-kept] [fixture:
accessibility/empty-block-directive-kept]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility/block-tight-text] [fixture:
accessibility/block-spaced-text] [fixture: accessibility/block-padded-text]
[fixture: accessibility/block-left-padding-only] [fixture:
accessibility/block-right-padding-only]

The body lines of a closed description block stand one level inside the line
that holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this level: mermaid.js reads these lines without their indentation, so
they are lines inside a block, one level deeper than the line that opens it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. Inside a flow or global body
the lines are printed the same way: mermaid.js also adds the text to the members
of the flow, which draws nothing unless it is a name of the diagram, and a text
that is a name of the diagram, as written or as it would be printed, keeps its
whitespace (see
[Description blocks inside a subgraph or a flow](./compatibility.md#description-blocks-inside-a-subgraph-or-a-flow)).
A directive that is not closed is read and printed as in
[Multi-line values](./flowchart.md#multi-line-values) of flowchart: what follows
it goes on its line and stays as written, and the line of the directive is
printed as any other directive line of the block.

[fixture: accessibility/global-description-member-lines-aligned] [fixture:
accessibility/flow-description-directive-lines-at-the-ends-aligned] [fixture:
accessibility/flow-description-blank-lines-at-the-ends-dropped] [fixture:
accessibility/flow-description-unclosed-directive-line-before-the-closer-aligned]
[fixture: accessibility/flow-description-directive-line-with-closer] [fixture:
accessibility/global-description-blank-lines-collapsed] [fixture:
accessibility/flow-description-comment-line-at-the-start-is-text] [fixture:
accessibility/flow-description-comment-line-at-the-end-is-text] [fixture:
accessibility/flow-description-comment-line-between-text-lines-is-text]

Where the `{` stands on the `accDescr` line, a closed description brace on its
own line aligns with `accDescr`, whether written at column zero or indented.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: accessibility/block-close-column-zero] [fixture:
accessibility/block-close-indented] [fixture:
accessibility/block-comment-looking-line-close-column-zero] [fixture:
accessibility/block-comment-looking-line-close-indented]

A `{` that stands on a line of its own, after the `accDescr` line or a
directive, stands one level deeper than the statement, which is the level of a
directive on a line of its own. The lines between the braces stand one level
deeper than the `{`, and the closing `}` stands at the level of the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this, as
Prettier prints the closing line of a block at the level of the line that opens
it.

[fixture: accessibility/brace-after-a-directive]

The same empty-block and closer rules apply with the minimum body step at
`tabWidth: 0`.

[fixture: accessibility/block-zero-width]

The lines of an unclosed description block stand one level deeper than the line
that opens it, as in a closed block, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) ends the text with
one line break after them, without the spaces, tabs, and empty lines written
there. No `}` is added, with either layout: mermaid.js draws no accessibility
description for a block that is not closed, and draws one for the closed block.
Unlike flowchart, comment-looking description lines are real values; their
indentation follows the same block-context rule. In a top-level description
block, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these
text lines one level deeper than the line that opens it, as Prettier prints the
lines inside a block. Closed empty descriptions stay separate statements where
the grammar places them; Name/click placements stay IgnoredText, and style
statements with a final empty style stay with following empty description blocks
under Kept lines. An erased empty string, empty markdown string or empty call
where a statement starts is not a statement: it is rejected as
`tokenless-empty-forms`.

[corpus fixture: agentflow/db-accessibility-unclosed-block] [corpus fixture:
agentflow/db-accessibility-block]

[fixture: accessibility/accessibility-block] [fixture:
accessibility/accessibility-comment-looking-line-indent-alternative] [fixture:
accessibility/accessibility-comment-is-value] [fixture:
accessibility/accessibility-empty-block] [fixture:
accessibility/accessibility-lines] [fixture:
accessibility/accessibility-open-eof] [fixture:
accessibility/accessibility-open-end-whitespace] [fixture:
accessibility/accessibility-open-empty] [fixture:
accessibility/accessibility-open-end-spaces] [fixture:
accessibility/accessibility-open-end-directive] [fixture:
accessibility/accessibility-open-end-directive-line]

Input (escaped):
`"agentflow-beta TB\naccTitle:Compact title\naccDescr:Compact description"`.

Output
([accessibility/tight-colon-output.mmd](../tests/fixtures/agentflow/accessibility/tight-colon-output.mmd)):

```mmd
agentflow-beta TB
  accTitle: Compact title
  accDescr: Compact description
```

Input (escaped): `"agentflow-beta TB\naccDescr {a}\nA[Block spacing]"`.

Output
([accessibility/block-tight-text-output.mmd](../tests/fixtures/agentflow/accessibility/block-tight-text-output.mmd)):

```mmd
agentflow-beta TB
  accDescr: a
  A["Block spacing"]
```

Input (escaped):
`"agentflow-beta TB\naccDescr: previous description\naccDescr { }\nA[Empty spacing]"`.

Output
([accessibility/empty-block-spaced-output.mmd](../tests/fixtures/agentflow/accessibility/empty-block-spaced-output.mmd)):

```mmd
agentflow-beta TB
  accDescr: previous description
  accDescr {}
  A["Empty spacing"]
```

Input (escaped):
`"agentflow-beta TB\naccTitle:\n%%{init: {}}%%\nTitle after directive\nA[Continuation]"`.

Output
([accessibility/title-directive-continuation-output.mmd](../tests/fixtures/agentflow/accessibility/title-directive-continuation-output.mmd)):

```mmd
agentflow-beta TB
  accTitle:
    %%{init: {}}%%
    Title after directive
  A["Continuation"]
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
with the spaces and tabs between it and the text before it on its line.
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

[test: accessibility blocks: agentflow runs before an ignored semicolon that
text follows] [test: accessibility blocks: agentflow runs before an ignored
semicolon in a text of two lines] [test: accessibility blocks: agentflow runs
before an ignored semicolon that only a directive follows] [test: accessibility
blocks: agentflow no-break space on the line of the brace before a directive
line] [test: accessibility blocks: agentflow no-break space before a comment
line stays] [test: accessibility blocks: agentflow no-break space before a
directive line after text stays] [test: accessibility blocks: agentflow no-break
space in a block printed with the colon is left out] [test: accessibility
blocks: agentflow no-break space on the line of the brace before a comment line]
[fixture: accessibility/block-run-before-ignored-semicolon] [fixture:
accessibility/block-trailing-whitespace] [fixture:
accessibility/block-trailing-tab] [fixture:
accessibility/block-trailing-before-comment-looking-line] [fixture:
accessibility/block-trailing-before-directive-line] [fixture:
accessibility/block-trailing-before-closed-directive] [fixture:
accessibility/block-trailing-semicolon] [fixture:
accessibility/block-trailing-text-on-brace-line] [test: accessibility blocks:
agentflow no-break-space-at-line-ends] [test: accessibility blocks: agentflow
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
agentflow line-separator-after-the-opening-brace] [test: accessibility blocks:
agentflow whitespace-before-line-separators-kept] [test: accessibility blocks:
agentflow whitespace-at-the-end-of-the-text] [test: accessibility blocks:
agentflow run-before-a-directive-in-a-flow]

### Multiline statements and values

Ordinary accessibility colon lines and closed empty description blocks without
trivia instead follow [Accessibility](#accessibility), joining their lines.

[fixture: accessibility/next-line-values] [fixture:
accessibility/empty-block-lines]

A line break inside a statement is joined where mermaid.js reads the joined line
the same, so a statement written over several lines is printed as it is written
on one line. The line breaks that stay, and the first column of the lines of a
`click` statement after its ids, are those of
[Multi-line statements](./flowchart.md#multi-line-statements).

[fixture: multiline-statements-and-values/direction-line-title-kept] [fixture:
multiline-statements-and-values/direction-line-label-kept] [fixture:
multiline-statements-and-values/direction-line-after-direction-joined] [fixture:
multiline-statements-and-values/callback-name-line-break-kept] [fixture:
multiline-statements-and-values/click-line-rule-after-id-kept]

As in a [flowchart](./flowchart.md#multi-line-statements), whether the line rule
could ignore another `;` is decided on the joined lines as written and also with
no whitespace: `A["style:"]-->`, a line break, and `|text|B["#x;"]` keeps its
break.

[fixture: multiline-statements-and-values/line-rule-match-across-lines-kept]

Reuse [Multi-line values](./flowchart.md#multi-line-values): later value columns
are characters except for the description-body indentation described in
[Accessibility](#accessibility). Where a line break stays, indent ordinary
continuation tokens one additional step, apart from the lines of a closing
bracket or `|` that flowcharts print at the level of the first line; keep
string/markdown/split text, Name, metadata and directive continuation columns.
An extra whitespace character in a click gap after the ids and the callback can
reject (see [Click statements](#click-statements)). Agentflow folds only line
whitespace immediately before the next LF after a closing brace; later blank LFs
remain. The spaces and line breaks inside a text in quotes stay, as Prettier
prints the content of a string as written. Keep those raw value lines, including
LS/PS/VT/FF/NBSP, and never align an opaque data closer as an accessibility
closer. mermaid.js keeps those later blank lines, and the spaces that start the
line after them, in the text of the vertex: the label `"a}  \n\n  b"`, written
with escapes, has the text `a}\n\n  b`. Removing those blank lines changes the
drawing, with either layout; the spaces that start the following line stay as
written. A U+2028 inside a quoted label stays as written: replacing it with a
line feed changes the drawing, with either layout. A U+2028 inside a quoted
label of a node of an agentflow diagram stays as written: leaving it out changes
the drawing, and replacing it with a space changes the name of the text in the
accessibility tree, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[corpus fixture: agentflow/lex-brace-string-keeps-blank-line] [corpus fixture:
agentflow/lex-quoted-u2028] [test: agentflow: a U+2028 inside a quoted label of
a node]

[fixture: multiline-statements-and-values/brace-blank-kept] [fixture:
multiline-statements-and-values/multiline-chain] [fixture:
multiline-statements-and-values/multiline-string] [fixture:
multiline-statements-and-values/closing-pipe-after-a-comment]

Input (escaped): `"agentflow-beta TB\nA\nclick A\ncb"`.

[fixture: multiline-statements-and-values/multiline-click]

Output
([multiline-statements-and-values/multiline-click-output.mmd](../tests/fixtures/agentflow/multiline-statements-and-values/multiline-click-output.mmd)):

```mmd
agentflow-beta TB
  A
  click A cb
```

### Chains and line wrapping

Reuse [Chains](./flowchart.md#chains) and
[Line wrapping](./flowchart.md#line-wrapping): author-chosen statement
boundaries stay, and `printWidth` never redistributes links. Keep long lines
under [rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have),
which gives a gap of a kind that Prettier does not have the
[form printed in flowcharts](./flowchart.md#line-wrapping), except that a data
block on one line whose line is wider than `printWidth` prints on lines under
the conditions of [Metadata blocks](#metadata-blocks), a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form); keep
explicit split statements, repetitions and source order, with repeated edges
kept because mermaid.js draws two edges for two `A --> B` statements, and
deleting either leaves only one. Agentflow routing, generated ids and
completion-order containers make that order observable. Swapping two link
statements, two node declaration or update statements, or two `flow` blocks
changes the drawing. Domain shapes, numeric/prototype operands, entities, HTML
and diagnostic-related spelling remain authored even when a Db-normalized
alternative exists. The digits of a node id stay as written: an id is a name,
and `1 --> A` and `01 --> A` are drawn differently by each version that counts
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: chains-and-line-wrapping/long-chain] [fixture:
chains-and-line-wrapping/order-repeated] [fixture:
chains-and-line-wrapping/repeated-edges] [fixture:
chains-and-line-wrapping/numeric-ids-kept]

Input (escaped): `"agentflow-beta TB\nA[first]\nA[second]"`.

[fixture: chains-and-line-wrapping/order-sort-unsafe]

Output
([chains-and-line-wrapping/order-sort-unsafe-output.mmd](../tests/fixtures/agentflow/chains-and-line-wrapping/order-sort-unsafe-output.mmd)):

```mmd
agentflow-beta TB
  A["first"]
  A["second"]
```

### Trailing whitespace

Reuse [Style trailing whitespace](./flowchart.md#style-trailing-whitespace): the
tests compare styles without the spaces, tabs, and form feeds at their end,
which CSS reads as whitespace, and the `style` of a node also without the other
whitespace at its end, which the printer leaves out there (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)),
while an all-whitespace style still needs a written whitespace character. Remove
harmless exterior and trailing style padding; keep all-whitespace styles,
including the last style after commas (including escaped classDef commas),
directives, ignored semicolons and split empty-description groups. Extra
first-style whitespace is leading value text, which is left out as
[Single space gaps](#single-space-gaps) describes. Name endings follow Names and
headings. The padding before a label comment that the label goes on after,
strings, data, directives and later value columns stay; comments follow
[Comments](#comments). Forbidden class/callback/title padding remains rejected;
the size guard overrides trimming. For the quoted vertex label with `before`, a
comment-looking line, and `after` at the 50000-unit boundary, `A` stays at
column zero: every version of mermaid.js that counts drops the comment-looking
line from the label when two spaces precede `A` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: trailing-whitespace/trailing-comment] [fixture:
trailing-whitespace/trailing-name-dropped] [fixture:
trailing-whitespace/trailing-null-style] [fixture:
default-size-branches/size-preserving-to-fallback-unsafe]

A `linkStyle` that ends with a backslash keeps the whitespace after it too, as
one character, as in [flowchart](./flowchart.md#style-trailing-whitespace).

[fixture: trailing-whitespace/link-style-backslash-at-end-kept]

Input (escaped): `"agentflow-beta TB\nA   \nA-->B \t\nstyle A fill:red \t"`.

[fixture: trailing-whitespace/trailing-exterior]

Output
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/agentflow/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
agentflow-beta TB
  A
  A --> B
  style A fill: red
```

### Line terminators

Reuse shared [Line endings](./compatibility.md#line-endings) with the same
reason: Mermaid converts CRLF and CR to LF before reading, and Prettier prints
the configured endOfLine. LS/PS are not generic newlines: keep them in
values/comments, textual style segments and open-directive boundaries. Ordinary
accepted header/operator whitespace can normalize; gaps that require one
whitespace character and the whitespace ending click-id name text retain their
own roles. NEL is not whitespace. Shared BOM/frontmatter limitations still
apply. Escaped cases below retain Unicode and control characters without putting
them literally in package fixtures.

Input `"agentflow-beta TB\r\nA[\"a\r\n b\"]\r\n"` becomes output
`"agentflow-beta TB\n  A[\"a\n b\"]\n"`.

[test: agentflow: eol-crlf]

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style A fill:#F9F,stroke:#ABCDEF` is printed
`style A fill: #f9f, stroke: #abcdef`. The colors in the styles of the `style`,
`classDef`, and `linkStyle` statements of an agentflow diagram are printed so. A
color is a `#` and 3, 4, 6, or 8 hexadecimal digits that stand alone in the
value of a style; it is never shortened, as Prettier's CSS formatter prints
`color: #AABBCC` as `color: #aabbcc`, and a text that is no color stays as
written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-in-lower-case]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/agentflow/colors/colors-in-lower-case-input.mmd)):

```mmd
agentflow-beta TB
A --> B
C:::c
style A fill:#F9F,stroke:#ABCDEF
classDef c fill:#DEADBE
linkStyle 0 stroke:#FF0000
linkStyle default stroke:#ABCDEF
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/agentflow/colors/colors-in-lower-case-output.mmd)):

```mmd
agentflow-beta TB
  A --> B
  C:::c
  style A fill: #f9f, stroke: #abcdef
  classDef c fill: #deadbe
  linkStyle 0 stroke: #ff0000
  linkStyle default stroke: #abcdef
```

### Quotes

The name of a flow and of a connector in quotes is printed without them, under
the conditions of the name of a subgraph of a flowchart (see
[Quotes](./flowchart.md#quotes)), as the examples in the documentation of
mermaid.js write them, 17 and 2 times without quotes and never in quotes (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`flow "My Flow"` is printed `flow My Flow`, `flow "my-team"` is printed
`flow my-team`, and `connector "Join"` is printed `connector Join`. A name that
is more than one label (`connector I "" J`) stays as written, and so does a name
that ends with `direction` where the name of a direction follows it, since
removing its quotes is rejected in every version that counts
(`flow "xdirection"` followed by a line `TB --> B`; see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A comment line between them does not join them, so `flow "xdirection"` before
one loses its quotes.

[fixture: quotes/names-next-to-a-direction-line]

A directive after a name in quotes does not keep them, whatever follows the
name, since mermaid.js removes it: `connector "x" %%{x}%%` followed by spaces or
tabs at the end of a line or of the text is printed `connector x %%{x}%%`, and
`flow "x" %%{x}%% ["T"]` is printed `flow x %%{x}%% ["T"]`. Where another
character of the name follows the directive, as a no-break space, the name stays
as written.

[test: agentflow: a quoted name, a directive, a semicolon and a comment] [test:
agentflow: a quoted name, a directive and a semicolon at line end] [test:
agentflow: a quoted name, a directive and a space at line end] [test: agentflow:
a quoted name, a directive and a tab at line end] [test: agentflow: a quoted
name, a directive and spaces at the end of the text] [test: agentflow: a quoted
name and a directive before a title] [test: agentflow: a quoted name and a
directive before a data block] [test: agentflow: a quoted name and a directive
before a semicolon that stays] [test: agentflow: a quoted name, a directive and
a no-break space] [test: agentflow: a quoted name, a directive and U+2028]

The title of a connector in brackets is printed in quotes, as the examples write
the 2 titles: `connector C [Merge results]` is printed
`connector C["Merge results"]`. mermaid.js reads the title in both forms as the
same text. A title is put in quotes where a string holds it with the same
drawing: where it is not only whitespace, has no space, tab, or line break at
its ends, holds no `"`, and does not start with a backquote, which a string
would read as markdown. So `[a/b]` is printed `["a/b"]`, `[<b>x</b>]`
`["<b>x</b>"]`, and `[日本語]` `["日本語"]`, while ``[`md`]`` stays as written.
A text also stays without quotes where mermaid.js would read an added `"` as
part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). A title is put in
quotes before a comment, a `;`, or a directive, which a string does not join:
`connector C3 [T]%%{init: {}}%%` is printed `connector C3["T"]%%{init: {}}%%`. A
name that a comment follows loses its quotes, since one space stands before the
comment and mermaid.js reads the same name: `flow "C" %% note` and
`flow "C"%% note` are printed `flow C %% note`.

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]
[fixture: quotes/names-with-letters-and-keyword-units] [fixture:
quotes/names-with-runs-without-quotes] [fixture:
quotes/link-labels-starting-with-underscore] [fixture:
quotes/connector-titles-in-quotes] [fixture: quotes/connector-titles-as-written]
[fixture: quotes/names-and-titles-before-a-comment] [fixture:
quotes/name-before-an-empty-comment] [fixture: quotes/name-touching-comment]
[fixture: quotes/title-equals-after-tag-kept]

The title of a flow and the label of a shape are printed in quotes in the same
way, as the examples write the 17 titles and the 47 labels, none without quotes:
`flow F [T]` is printed `flow F["T"]`, and `A[Start]` is printed `A["Start"]`.
The label of a link is printed without quotes, as the examples write the 2
labels: `A -->|"text"| B` is printed `A -- text --> B` (see
[Link label form](./flowchart.md#link-label-form)), except that a label with a
`--` between two arrows keeps its quotes (`A -- "a--b" --> B`), since the lexer
ends the text there. A `%%` in the label of a link starts no comment, so a label
with it moves between the arrows all the same: `A -->|"a%%b"| B` is printed
`A -- a%%b --> B`. A label with `%%` that stays between `|` keeps its quotes
(`A -->|"a%%.b"| B`), since the lexer rejects a `%` there without them. The text
is put in quotes under the conditions of the title of a connector, and a label
that is the first unit of its printed line, as after a comment line, a directive
on a line of its own, or a U+2028 or U+2029, stays as written, since mermaid.js
rejects a string there. A label that starts a line which is joined to the line
before it (see
[Multiline statements and values](#multiline-statements-and-values)) is printed
as on one line. mermaid.js reads `A["x"]` as a string and `A[x]` as a text, and
its Db holds the `labelType` `string` for the first and `text` for the second,
but it draws the same figure (see
[Labels that are drawn the same](./compatibility.md#labels-that-are-drawn-the-same)).

[fixture: quotes/flow-titles-in-quotes] [fixture: quotes/labels-in-quotes]
[fixture: quotes/labels-over-lines] [fixture:
quotes/heading-title-over-lines-with-a-kept-body] [fixture:
quotes/labels-after-a-comment-line] [fixture:
quotes/labels-after-a-directive-line] [fixture:
quotes/edge-labels-with-two-dashes] [fixture: quotes/edge-labels-with-percent]
[fixture: quotes/edge-labels-with-percent-between-pipes] [fixture:
quotes/flow-title-over-lines-before-a-written-end] [fixture:
quotes/label-over-lines-before-a-direction-line] [fixture:
quotes/connector-title-over-lines-before-a-direction-line] [fixture:
quotes/flow-title-over-lines-before-a-direction-line] [fixture:
quotes/label-joined-beside-a-kept-line-break] [test: agentflow: a label over
lines on a line that ends in U+00A0 after a style] [test: agentflow: a shape
label over lines on a line that ends in U+00A0 after a style]

In a statement printed as written, a link label that touches the opening or the
closing arrow keeps its quotes, as in `-- "box"-->`. Without them, a character
of the label can be read as a part of the arrow: `--xb -->` and `-- a--->` are
drawn as other figures than `--"xb" -->` and `-- "a-"-->`.

[fixture: quotes/link-label-touching-closing-arrow] [fixture:
quotes/link-label-touching-opening-arrow]

Input
([quotes/names-without-quotes-input.mmd](../tests/fixtures/agentflow/quotes/names-without-quotes-input.mmd)):

```mmd
agentflow-beta TB
flow "Main"
A --> B
end
flow "My Flow" [T]
C --> D
end
flow "F3"["T"]
E --> F
end
flow "F4"@{ x: 1 }
G --> H
end
connector "Join"
connector "Join2" ["Merge results"]
connector "J3"@{ x: 1 }
flow "my-team"
M --> N
end
connector "my-join"
flow Already
I --> J
end
```

Output
([quotes/names-without-quotes-output.mmd](../tests/fixtures/agentflow/quotes/names-without-quotes-output.mmd)):

```mmd
agentflow-beta TB
  flow Main
    A --> B
  end
  flow My Flow["T"]
    C --> D
  end
  flow F3["T"]
    E --> F
  end
  flow F4@{ x: 1 }
    G --> H
  end
  connector Join
  connector Join2["Merge results"]
  connector J3@{ x: 1 }
  flow my-team
    M --> N
  end
  connector my-join
  flow Already
    I --> J
  end
```

Input
([quotes/connector-titles-in-quotes-input.mmd](../tests/fixtures/agentflow/quotes/connector-titles-in-quotes-input.mmd)):

```mmd
agentflow-beta TB
connector C1 [Merge results]
connector C2 [ Padded ]
connector C3 [x-y]
connector C4 [A,b: c!]
connector C5 [1.5]
connector C6[Touching]
connector C7 ["Already"]
connector C8 [Done?]@{ x: 1 }
```

Output
([quotes/connector-titles-in-quotes-output.mmd](../tests/fixtures/agentflow/quotes/connector-titles-in-quotes-output.mmd)):

```mmd
agentflow-beta TB
  connector C1["Merge results"]
  connector C2["Padded"]
  connector C3["x-y"]
  connector C4["A,b: c!"]
  connector C5["1.5"]
  connector C6["Touching"]
  connector C7["Already"]
  connector C8["Done?"]@{ x: 1 }
```

Input
([quotes/labels-in-quotes-input.mmd](../tests/fixtures/agentflow/quotes/labels-in-quotes-input.mmd)):

```mmd
agentflow-beta TB
A[text]
B["text"]
C(Is it ready?)
D{Decision}
E[(Database v2)]
F[a/b]
G[`md`]
H -- text --> I
H -->|"text"| I
J -->|"a/b"| K
flow F1[title]
E1
end
flow F2["title"]
G1
end
```

Output
([quotes/labels-in-quotes-output.mmd](../tests/fixtures/agentflow/quotes/labels-in-quotes-output.mmd)):

```mmd
agentflow-beta TB
  A["text"]
  B["text"]
  C("Is it ready?")
  D{"Decision"}
  E[("Database v2")]
  F["a/b"]
  G[`md`]
  H -- text --> I
  H -- text --> I
  J -->|a/b| K
  flow F1["title"]
    E1
  end
  flow F2["title"]
    G1
  end
```

### Frontmatter YAML

The YAML is formatted with Prettier's YAML formatter, as Prettier does for YAML
anywhere ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)), while
hazardous text must retain its reading (see
[Frontmatter](./compatibility.md#frontmatter)). The `---` lines are printed
without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Retain
malformed YAML, HTML-tag starts and formatted delimiter hazards. YAML uses the
shared significantIndentationWidth minimum of one even at tabWidth zero, as do
Agentflow bodies. Frontmatter title/config is separate from accessibility and
opaque metadata. Use the specified body-only HTML reading across frontmatter; do
not requote body text to imitate raw preprocessing.

[fixture: frontmatter-yaml/frontmatter-delimiter-guard] [fixture:
frontmatter-yaml/frontmatter-delimiter-padding] [fixture:
frontmatter-yaml/frontmatter-html-guard] [fixture:
frontmatter-yaml/frontmatter-indented] [fixture:
frontmatter-yaml/frontmatter-yaml] [fixture:
frontmatter-yaml/frontmatter-zero-block-scalar] [fixture:
frontmatter-yaml/frontmatter-zero-width]

Input (escaped): `"---\ntitle: [\n---\nagentflow-beta TB\nA"`.

[fixture: frontmatter-yaml/frontmatter-invalid]

Output
([frontmatter-yaml/frontmatter-invalid-output.mmd](../tests/fixtures/agentflow/frontmatter-yaml/frontmatter-invalid-output.mmd)):

```mmd
---
title: [
---
agentflow-beta TB
  A
```

### Final newline

Reuse [Blank lines](./flowchart.md#blank-lines) and
[Directives](./flowchart.md#directives): ordinary accepted files, including
header-only input, end with one configured newline, and so does a text that ends
inside an unclosed description block (see [Accessibility](#accessibility)).
Preserve other EOF-reaching value endings and size-retained endings, since
adding a value character or crossing the size branch changes the reading.
Whitespace required for an empty style stays before the newline; comment text
follows [Comments](#comments). At EOF, `style A` with two trailing spaces stays,
since every version of mermaid.js that counts rejects `style A` without them
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
One line break ends the text after a directive that is not closed too, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it, also where
the text ended right after the directive.

[fixture: final-newline/final-comment] [fixture:
final-newline/final-open-description] [fixture:
final-newline/final-empty-style-spaces]

Input (escaped): `"agentflow-beta TB\nA\n\n\n"`.

[fixture: final-newline/final-ordinary]

Output
([final-newline/final-ordinary-output.mmd](../tests/fixtures/agentflow/final-newline/final-ordinary-output.mmd)):

```mmd
agentflow-beta TB
  A
```

### Markdown fences

Reuse shared [Markdown code blocks](./compatibility.md#markdown-code-blocks): a
dedented diagram payload uses the standalone rules, while Markdown supplies
fence/list/quote indentation. Test top-level, nested-list and block-quote hosts,
options, values, directives, names and large retained payloads separately from
their dedented Db. Prettier trims final code-block line whitespace, which can
reject a final all-whitespace style; this host limitation also applies to
declined failures and does not authorize trimming standalone value text. Judge
the size branch on the dedented payload.

[fixture: markdown-fences/markdown-list-payload]

Input (escaped): `"agentflow-beta TB\nA-->B"`.

[fixture: markdown-fences/markdown-top-payload]

Output
([markdown-fences/markdown-top-payload-output.mmd](../tests/fixtures/agentflow/markdown-fences/markdown-top-payload-output.mmd)):

```mmd
agentflow-beta TB
  A --> B
```

### Click statements

Reuse callback value retention from
[Whitespace between tokens](./flowchart.md#whitespace-between-tokens) and
[Multi-line statements](./flowchart.md#multi-line-statements): whitespace before
call parentheses belongs to its name. Normalize the harmless first click-keyword
gap and a tab that is a whole gap (see [Single space gaps](#single-space-gaps));
keep the id/list/value suffix, including href/call presence, targets,
punctuation/numeric/prototype ids, holes, URL/tooltip whitespace and a second
call supplying arguments. A tooltip keeps its internal runs of whitespace. The
`title` attribute that holds the tooltip keeps the run, and replacing it with
one space changes the tooltip that the browser shows, in every version that
counts, with either layout. A callback and a tooltip that touch stay touching:
`click A cb"tip"` is a callback named `cb"tip"` with no tooltip, so a click
calls the function `cb"tip"` and the SVG has no `title` attribute, where
`click A cb "tip"` calls `cb` and has `title="tip"` in every version that
counts, with either layout (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Agentflow retains each erased click/empty description/string/markdown/call in
textBeforeUrl/textBeforeTooltip with its source gaps, apart from a tab that is a
whole gap. Every one but click can stand on either side of href. Agentflow has
no prefix field before a callback name or target. The one whitespace character
required before a tooltip or a target stays one character, and a tab there is
printed as one space; terminal empty descriptions are following statements. The
erased prefixes are kept; the specification accepts them, and flowchart's rule
for the reserved word `click`, which rejects such input, does not apply to
Agentflow. An erased part changes nothing in the drawing and can be a mistake
that only its author can correct, so it reads better printed (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).

[corpus fixture: agentflow/gram-url-tooltip-whitespace-only]

[fixture: click-statements/callback-padding-unsafe] [fixture:
click-statements/callback-tooltip-touching-kept] [fixture:
click-statements/tooltip-required-tab] [fixture: click-statements/url-form-kept]
[fixture: click-statements/prefix-gaps-before-url-kept] [fixture:
click-statements/prefix-gaps-before-url-tooltip-kept] [fixture:
click-statements/prefix-gaps-before-callback-tooltip-kept]

A U+2028 or U+2029 before a string of a click statement (the URL after `href`, a
string after the id, and a tooltip) is printed as one space, as the character
before a `"` is in the other diagram types, except where
[Line separators](./sequence.md#line-separators) keeps it: `click A href`,
U+2028, and `"/u"` is printed `click A href "/u"`. Both forms are drawn the same
in every version that counts.

[test: agentflow: U+2028 before the string of a click href] [test: agentflow:
U+2028 before the string after the id of a click] [test: agentflow: U+2028
before the tooltip after the string of a click] [test: agentflow: U+2028 before
the tooltip after the call of a click] [test: agentflow: U+2029 before the
string of a click href] [test: agentflow: U+2029 before the string after the id
of a click] [test: agentflow: U+2029 before the tooltip after the string of a
click]

A tab before a fixed link target is printed as one space, as before a tooltip,
and directives inside a retained click prefix keep their touching gaps.

[fixture: click-statements/target-required-tab] [fixture:
click-statements/prefix-with-directive]

The `href` of a click statement stays touching the `)` of a blank call, as in
`click A call ()href click "/u"`: every version that counts rejects the form
with a space between them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: click-statements/blank-call-then-href-kept]

An erased empty description block, empty markdown string, or empty string stays
touching the `href` or the URL that follows it: `click A accDescr {}href "/u"`,
`click A "``"href "/u"`, and `click A href """/u"` are not changed, since every
version that counts rejects the form with a space between them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: click-statements/empty-description-then-href-kept] [fixture:
click-statements/empty-markdown-then-href-kept] [fixture:
click-statements/empty-string-then-url-kept]

A click statement that holds an erased `click` is `click A href click "/u"`,
`click A click "/u"`, `click A href "u" click "tip"`, or
`click A cb click "tip"`. Such a statement ends its line where nothing stands
after it on its line but directives that touch it and each other; a `;` that is
dropped and whitespace at the end of the line do not count.

The line right after such a statement stands at the first column when the
statement ends its line and the line holds only directives that touch each other
or only an empty description block: `click A href click "/u"` followed by
`%%{init: {}}%%` or by `accDescr {}`. mermaid.js removes a directive and a
description block that holds no text before it reads the lines, and after such a
statement it rejects a line of whitespace, a statement, and the `end` of a
container, unless one whitespace character ends the statement on its line (see
below), where it reads an empty line, a line of only a `;` at the first column,
a comment line, a directive followed by a comment on its line, and the end of
the text. A directive or an empty description block with the indentation of the
statements leaves a line of whitespace, so every version that counts rejects it,
with either layout, where the same at the first column leaves an empty line (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
An empty description block is `accDescr {}` and the other forms that print as
it: `accDescr{}`, `accDescr { }`, a tab between the keyword and the brace, and
the braces on different lines. After a click statement that holds no erased
`click`, an empty description block is a statement: it stays at the indentation
of the statements, also after a click statement that holds only an erased empty
form, as in `click A accDescr {}href "/u"`.

[fixture: click-statements/erased-click-then-directive-line] [fixture:
click-statements/erased-click-then-directive-line-at-the-end] [fixture:
click-statements/erased-click-in-flow-then-directive-line] [fixture:
click-statements/erased-click-then-two-touching-directives-line] [fixture:
click-statements/erased-click-in-flow-then-two-touching-directives-line]
[fixture: click-statements/erased-click-then-empty-description-block] [fixture:
click-statements/erased-click-then-empty-description-block-at-the-end] [fixture:
click-statements/erased-click-in-flow-then-empty-description-block] [fixture:
click-statements/erased-click-in-global-then-empty-description-block] [fixture:
click-statements/click-then-empty-description-block-kept] [fixture:
click-statements/empty-forms-then-empty-description-block-kept]

Where closed directives that touch each other are all that stands before the
`end` of a container on its line, they move to a line of their own (see
[Directives](#directives)). Where such a statement ends its line and the line of
the `end` is the next line after it, they are printed right after it, at the
first column, and the whitespace after the statement is not printed. So it is
where a line of one `;` stands between the two, and the statement's line has no
whitespace at its end: `click A href click "/go"`, a line of only a `;`, and
`%%{wrap}%% end` are printed without the `;`. Where an empty line stands between
the statement and the line of the `end`, the directives are indented as the
statements are, and the whitespace after the statement is not printed either.
Such directives on the statement's line, after a `;`, are printed as the ones on
the next line are: `click A href click "/go" ;%%{wrap}%% end` is printed without
the `;` and the space before it. With whitespace between the directives, their
line is one of whitespace once mermaid.js removes them, so a `;` line right
before it, or the whitespace before a `;` on the statement's line, stays. Where
the last of the directives is not closed, it takes the line feed after it, and
their line leaves no empty line: a `;` line, or the whitespace of the
statement's line, right before them stays, and the whitespace that the directive
takes is not printed (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).
Where the last one is closed, as in `%%{wrap x %%{wrap}%% end`, an earlier one
that is not closed changes nothing.

[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-touching-directives-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-empty-line-then-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-spaced-directives-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-global-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-directive-and-semicolon-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-unclosed-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-unclosed-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-closed-and-unclosed-directives-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-unclosed-directive-and-tab-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-unclosed-and-closed-directives-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-unclosed-and-closed-directives-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-empty-line-then-unclosed-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-comment-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-and-directive-and-end-on-one-line]
[fixture:
click-statements/erased-click-in-global-then-semicolon-and-directive-and-end-on-one-line]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-and-spaced-directives-and-end-on-one-line]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-and-unclosed-directive-and-end-on-one-line]

Of the lines of only a directive or of only an empty description block, only the
one right after the statement stands at the first column. After an empty line, a
comment line, or a line of only a directive or of only an empty description
block, mermaid.js accepts the whitespace that a directive or a block leaves, so
such a line there stands at the indentation of the statements, as everywhere in
a block (see [Directives](#directives)). Of two such lines after the statement,
the first stands at the first column and the second is indented, whichever of a
directive and an empty description block each is, since the first leaves an
empty line. Where the first ends with a directive that is not closed, that
directive takes the line feed, so the two are one line, which is printed as
written after its start where it opens no `flow` or `global` (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).
That line starts at the first column where it holds only directives and empty
description blocks. Where it holds something else too, it is indented as the
statements are: a `;`, which stays there, as where the second line is
`%%{wrap}%%;`, or the statement below, where the second line ends with such a
directive too. A `;` that is dropped at the start or at the end of the line does
not count, so `%%{init: {}}%%;` and `;%%{init: {}}%%` are lines of only a
directive. A comment line, and a directive with a comment after it on its line,
are read at the indentation of the statements and stay there. A block stands at
the first column with the directives that touch it, as
`%%{init: {}}%%accDescr {}` does, on one line, and a comment after it on its
line stays on that line, also a comment that ends with a `;`, as in
`accDescr {}%% c;`. A block that stands on the line of the statement, after
whitespace, is a statement of its own and is printed on the next line, at the
first column, with the whitespace before it dropped.

[fixture: click-statements/erased-click-then-directive-line-then-empty-line]
[fixture: click-statements/erased-click-then-empty-line-then-directive-line]
[fixture: click-statements/erased-click-then-directive-lines] [fixture:
click-statements/erased-click-then-directive-line-then-indented-directive-line]
[fixture:
click-statements/erased-click-then-unclosed-directive-line-then-directive-line]
[fixture:
click-statements/erased-click-then-unclosed-directive-line-then-indented-directive-line]
[fixture:
click-statements/erased-click-then-unclosed-directive-line-then-empty-description-block]
[fixture:
click-statements/erased-click-then-block-and-unclosed-directive-line-then-directive-line]
[fixture:
click-statements/erased-click-then-unclosed-directive-line-then-directive-and-semicolon-line]
[fixture:
click-statements/erased-click-then-unclosed-directive-lines-then-statement]
[fixture:
click-statements/erased-click-then-directive-line-then-empty-line-then-directive-line]
[fixture: click-statements/erased-click-then-comment-line-then-directive-line]
[fixture:
click-statements/erased-click-then-directive-line-then-comment-line-then-directive-line]
[fixture: click-statements/erased-click-then-directive-line-then-comment-line]
[fixture: click-statements/erased-click-then-directive-and-semicolon] [fixture:
click-statements/erased-click-then-directive-line-then-semicolon-line] [fixture:
click-statements/erased-click-then-semicolon-line-then-directive-line] [fixture:
click-statements/erased-click-then-multiline-directive] [fixture:
click-statements/erased-click-then-comment-line-kept] [fixture:
click-statements/erased-click-then-directive-and-comment-kept] [fixture:
click-statements/erased-click-then-empty-line-then-directive-line-at-the-end]
[fixture:
click-statements/erased-click-in-flow-then-empty-line-then-directive-line]
[fixture:
click-statements/erased-click-then-empty-description-block-then-what-follows]
[fixture:
click-statements/erased-click-then-line-then-empty-description-block-kept]
[fixture:
click-statements/erased-click-then-directive-and-empty-description-block]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-empty-description-block]
[fixture:
click-statements/erased-click-then-empty-description-block-then-directive-line]
[fixture:
click-statements/erased-click-then-semicolon-and-directive-on-one-line]
[fixture:
click-statements/erased-click-then-empty-description-block-and-comment-ending-with-semicolon]

A `;` that would start the line right after the statement, at the first column,
takes the whitespace at the end of the statement's line with it, and without
that whitespace mermaid.js reads no statement of the `;`. So the `;` is not
printed where nothing but comments, directives, and empty description blocks
follows it on its line, as in `;%%{wrap x` followed by a line of `%%{wrap}%%`.
The same holds where directives touch it from the left, as in
`%%{init: {}}%%;%%{wrap x`, and where lines of only a `;` stand before it, which
are not printed either.

[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-and-comment]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-and-touching-comment]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-directive-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-empty-description-block]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-at-the-end]
[fixture:
click-statements/erased-click-and-touching-directive-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directive-and-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-then-semicolon-line-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-directive-and-semicolon-and-unclosed-directive-line]
[test: agentflow: a U+2028 after a semicolon that is left out after a click]

A directive that is not closed joins `;%%{wrap x` with the next line. On such a
line, the `;` stays in the other cases: where a statement or another `;` follows
it, after another `;`, after whitespace that follows a directive, after a
comment line or an empty line, and where a directive follows whitespace on the
statement's line. Where a comment that ends with a `;` is the first thing after
the `;`, as in `;%% c;`, it is printed after the indentation, so it stays, and
so does the whitespace.

[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-then-semicolon-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-then-statement]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolons-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-comment-line-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-line-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-empty-line-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directive-and-spaced-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-and-spaced-directive-then-semicolon-and-unclosed-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-ending-with-semicolon]

Where directives stand before the `;` and a comment follows a directive that
takes the line feed, as in `%%{init: {}}%%;%%{wrap x` above `%%{wrap}%% %% c`,
the line is printed as written, at the first column, since mermaid.js rejects it
after the indentation. Where every directive of the line is closed, the `;` is
not printed, and the line is indented.

[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directive-and-semicolon-and-unclosed-directive-line-and-comment]
[fixture:
click-statements/erased-click-then-directive-and-semicolon-and-unclosed-directive-line-and-comment]
[fixture:
click-statements/erased-click-then-directive-and-semicolon-and-unclosed-directive-line-and-comment-then-statement]
[fixture:
click-statements/erased-click-in-flow-then-directive-and-semicolon-and-unclosed-directive-line-and-comment-then-end]
[fixture:
click-statements/erased-click-in-global-then-directive-and-semicolon-and-unclosed-directive-line-and-comment-then-end]
[fixture:
click-statements/erased-click-then-directive-and-semicolon-and-directive-and-comment]

In a flow or in `global` of a diagram where a flow or a connector has the id
`;`, a `;` after that whitespace is an element that can be drawn, so it stays,
and the whitespace with it. Without the whitespace it is no element, and
`;%%{wrap x` is printed without it. A line of only a `;` stays there (see
[Semicolons](#semicolons)).

[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-then-end]
[fixture:
click-statements/erased-click-in-global-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-then-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-and-unclosed-directive-line-then-end]
[fixture:
click-statements/erased-click-in-global-then-semicolon-and-unclosed-directive-line-then-end]

`click A href click "/u" ;`, `click A href click "/u"` followed by a tab, and
`click A href click "/u"%%{init: {}}%% ;` end their line, and so does
`click A href click "/u"%%{init: {}}%%%%{init: {}}%%`, where the directives
touch the statement and each other. After a comment, or after a directive that
follows a space or a tab, on the line of the statement, mermaid.js accepts the
whitespace that a directive leaves, so a line of only a directive after it
stands at the indentation of the statements: `click A href click "/u" %% c`
followed by `%%{init: {}}%%` stays so, as does
`click A href click "/u" %%{init: {}}%%` followed by it, and
`click A href click "/u"%%{init: {}}%% %%{init: {}}%%` too, whose second
directive follows a space. A `;` that a directive follows is printed, so
`click A href click "/u" ;%%{init: {}}%%` followed by it stands at that
indentation as well. A tab before the comment or the directive is printed as one
space. `click A href click "/u"%%{init: {}}%%` followed by it stands at the
first column. The same holds where the statement is the last of the text, and
where it is the last of a flow before its `end`. A line of only an empty
description block after `click A href click "/u"%%{init: {}}%%` stands at the
first column too. A line of only an empty description block after a comment or
after a directive that follows a space stands at the indentation of the
statements as well.

[fixture: click-statements/erased-click-with-comment-then-directive-line]
[fixture:
click-statements/erased-click-with-comment-or-spaced-directive-then-empty-description-block]
[fixture: click-statements/erased-click-with-directive-then-directive-line]
[fixture: click-statements/erased-click-touching-directive-then-directive-line]
[fixture: click-statements/erased-click-with-semicolon-then-directive-line]
[fixture:
click-statements/erased-click-with-semicolon-before-directive-then-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directive-line]
[fixture:
click-statements/erased-click-with-two-touching-directives-then-directive-line]
[fixture:
click-statements/erased-click-with-touching-and-spaced-directives-then-directive-line]
[fixture:
click-statements/erased-click-with-tab-before-directive-or-comment-then-directive-line]
[fixture:
click-statements/erased-click-with-comment-then-directive-line-at-the-end]
[fixture:
click-statements/erased-click-in-flow-with-directive-then-directive-line]
[fixture:
click-statements/erased-click-in-flow-with-semicolon-then-directive-line]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-directive-line]
[fixture:
click-statements/erased-click-in-flow-touching-directive-then-directive-line]
[fixture:
click-statements/erased-click-with-touching-directive-then-empty-description-block]

A U+2028 or U+2029 does not end a line, so a directive after one is on the line
of the statement and is printed there after one space. A U+2028 or U+2029 at the
end of the line of the statement leaves the statement ending its line, and the
line of a directive after it stands at the first column.

[test: agentflow: U+2028 between an erased click statement and a directive]
[test: agentflow: U+2029 between an erased click statement and a directive]
[test: agentflow: U+2028 between an erased click statement and a directive, then
a line of only a directive] [test: agentflow: U+2029 between an erased click
statement and a directive, then a line of only a directive] [test: agentflow:
U+2028 after an erased click statement, then a line of only a directive] [test:
agentflow: U+2029 after an erased click statement, then a line of only a
directive] [test: agentflow: a CRLF line of only a directive after an erased
click statement] [test: agentflow: a CRLF empty line, then a line of only a
directive, after an erased click statement]

A no-break space is whitespace here too. One at the end of the line of the
statement leaves the statement ending its line, and the line of a directive
after it stands at the first column. One before a directive is printed as one
space, and the line of a directive after it stands at the indentation of the
statements.

[test: agentflow: a no-break space at the end of an erased click statement, then
a line of only a directive] [test: agentflow: a no-break space between an erased
click statement and a directive, then a line of only a directive]

Where the statement ends its line, and the line right after it holds a
statement, the `end` of a container, or only directives with whitespace between
them, mermaid.js rejects it unless one whitespace character ends the click
statement at the end of its line, or one whitespace character and a `;`: it
rejects `click A href click "/u"` followed by `B` on the next line, and accepts
the same with a space, a tab, a form feed, a no-break space, U+2028, or U+2029
at the end of the line of the statement. Rule 1 prints no spaces or tabs at the
end of a line, as Prettier prints JavaScript `a = 1; \t\n` as `a = 1;\n`, but
every version that counts rejects the line without them, with either layout, so
they stay as written (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A form feed, a no-break space, U+2028, or U+2029 stays too, since the line
without it is rejected in the same way. The whitespace stays after the
directives that touch the statement too, and in a flow or in `global` before its
`end`. A line of only directives with whitespace between them, such as
`%%{init: {}}%% %%{init: {}}%%`, stands at the indentation of the statements,
where a line of directives that touch each other stands at the first column:
mermaid.js removes the directives and is left with the whitespace between them,
a line of whitespace, where it is left with an empty line after directives that
touch. The whitespace that ends the click statement stays before it. A `;` on
the same line after the whitespace is dropped, as in [Semicolons](#semicolons),
and the whitespace before it stays: `click A href click "/u" ;B` is printed
`click A href click "/u"` with the space at its end, and `B` on the next line.
This is the form of the whitespace that ends a click id before a `;` that
becomes a line break (see [Names and headings](#names-and-headings)). A line of
only a `;` after the whitespace is dropped at the top level too; in a flow or in
`global` of a diagram with the id `;` it is an element of the container, as in
[Semicolons](#semicolons), and stays on a line of its own at the indentation of
the statements, the first one as well as the later ones, whatever follows it.
Where an empty line before a statement, a comment line, a line of only a
directive, a line of only an empty description block, a line that stands at the
first column because it starts with a `;` or has a `;` between directives (see
below), or the end of the text follows, nothing needs the whitespace and none is
printed: rule 1 removes spaces and tabs there. Where the statement ends with
whitespace, an empty line before the `end` of a container is dropped, so the
whitespace stays.

[fixture: click-statements/erased-click-with-trailing-whitespace-then-statement]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-directive-then-statement]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-end]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-empty-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-comment-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-at-the-end]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-statement]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-directive-and-semicolon-then-statement]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-and-semicolon-then-end]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-empty-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-comment-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-semicolon-at-the-end]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-semicolon-line]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-statement]
[fixture:
click-statements/erased-click-in-global-with-trailing-whitespace-then-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-end]
[fixture:
click-statements/erased-click-in-global-with-trailing-whitespace-then-semicolon-line-then-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-empty-description-block]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-spaced-directives-line]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-spaced-directives-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-spaced-directives-line]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-what-follows]
[fixture:
click-statements/erased-click-in-global-with-trailing-whitespace-then-semicolon-line-then-what-follows]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolons-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-semicolons-and-comment-ending-with-semicolon-then-end]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directives-around-semicolon-on-one-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-directives-around-semicolons-on-one-line]
[test: agentflow: a no-break space at the end of an erased click statement, then
a statement] [test: agentflow: a form feed at the end of an erased click
statement, then a statement] [test: agentflow: U+2028 at the end of an erased
click statement, then a statement] [test: agentflow: U+2029 at the end of an
erased click statement, then a statement] [test: agentflow: a no-break space at
the end of an erased click statement before the end of a flow] [test: agentflow:
a CRLF after the space at the end of an erased click statement, then a
statement] [test: agentflow: a CRLF after a space and a `;` at the end of an
erased click statement, then a statement] [test: agentflow: U+2028 after a space
and a `;` of an erased click statement, then a statement] [test: agentflow: a
no-break space before a `;` after an erased click statement, then a statement]
[test: agentflow: U+2028 before a `;` after an erased click statement, then a
statement] [test: agentflow: U+2028 between two directives on the line after an
erased click statement that ends with a space] [test: agentflow: a tab between
two directives on the line after an erased click statement that ends with a
space] [test: agentflow: U+2028 at the end of an erased click statement, then an
empty line, then a statement] [test: agentflow: U+2028 at the end of an erased
click statement, then a comment line] [test: agentflow: U+2028 at the end of an
erased click statement, then a line of only an empty description block] [test:
agentflow: U+2028 at the end of an erased click statement at the end of the
text] [test: agentflow: a space at the end of an erased click statement, then an
empty line, then directives with whitespace between them at the end of the text
without a final newline]

Where the statement ends its line without whitespace, and the line right after
it starts with a `;`, a line of only a `;` stays, at the first column, where a
statement or the `end` of a container follows: on the next line, or on the line
of the `;` itself, as in `;B`. mermaid.js accepts the statement after the `;`
and rejects the same statement right after the click statement, which is the
form without the line that [Semicolons](#semicolons) gives, and it rejects the
`;` line when it is indented. The line stands at the first column for that
reason, as a line of only a directive after the statement does. Where the
statement ends without whitespace, the first `;` after it separates it from what
follows, as a `;` between two statements does, and is no element of the
container; where whitespace ends the statement, the first `;` is an element too
(see below). Several lines of only a `;` are printed as one; in a flow or in
`global` of a diagram where a flow or a connector has the id `;`, each `;` after
the first stays on a line of its own, as in [Semicolons](#semicolons). A
directive on the line of the `;`, after it, is printed with the statement, on
the line after the `;` line: `;%%{init: {}}%%B` is printed `;` and, on the next
line, `%%{init: {}}%%B`. A directive before the `;` stands on a line of its own
at the first column, and the statement or the `end` stands on the next line:
mermaid.js removes the directive and reads the line as starting with the `;`, so
the line of the directive is an empty line for it, as a line of only a directive
is, and the `;` is not needed. `%%{init: {}}%%;B` is printed `%%{init: {}}%%`
and, on the next line, `B`, and the same holds where an empty description block
follows the `;`, as in `%%{init: {}}%%;accDescr {}`, and where the `end` of a
container does. It holds where directives follow the `;` too:
`%%{init: {}}%%;%%{init: {}}%%` is printed `%%{init: {}}%%` and, on the next
line, `%%{init: {}}%%` at the indentation of the statements, since the line
`%%{init: {}}%% %%{init: {}}%%` that dropping the `;` would leave is a line of
whitespace for mermaid.js, which rejects it there. Where the line starts with
the `;`, as `;%%{init: {}}%% %%{init: {}}%%` does, a line of only a `;` stays at
the first column, and the directives with whitespace between them stand on the
next line, at the indentation of the statements, whether an empty line follows
them or not. `;%%{init: {}}%%`, with nothing after the directive, is a line of
directives that touch each other, and is printed `%%{init: {}}%%` at the first
column. A line that stays as written because a `;` ends it (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)) and starts
with a `;` once mermaid.js removes the directives and the empty description
blocks stands at the first column too, as `;;%% c;`, `%%{init: {}}%%;;%% c;`,
and `accDescr {};;%% c;` do: mermaid.js reads the line as starting with the `;`,
which it rejects after the indentation. Where a line of only a `;`, or the
whitespace that ends the statement, is dropped before a line that stands at the
first column for that reason, that line stands right after the statement as
printed, and so at the first column too. A `;` that only a comment follows on
its line makes no such line, as in `;%% c;`, which stands at the indentation of
the statements where it stays as written. Where a line that starts with a `;`
and stands at the first column, an empty line, a comment line, a line of
directives that touch each other, an empty description block, or the end of the
text follows a line of only a `;`, that line is dropped, and so is a `;` with a
comment after it on its line, as in `;%% c`. At the top level it is dropped
before a line with a `;` between directives too, where the directives before
that `;` touch each other, as `%%{init: {}}%%;%%{init: {}}%%` does; in a flow or
in `global` of a diagram with the id `;` it stays there. Where they have
whitespace between them, as in `%%{init: {}}%% %%{init: {}}%%;%%{init: {}}%%`,
the line that dropping the `;` leaves is a line of whitespace for mermaid.js: it
is printed as one line, at the indentation of the statements, and the `;` line
or the whitespace that ends the statement stays before it. A statement after the
`;`, as in `%%{init: {}}%% %%{init: {}}%%;B`, is printed on the next line.

Where a whitespace character ends the statement, at the end of its line or
before a comment or a directive on its line, mermaid.js reads the next line
without a `;` line, so none is needed. The `;` line is dropped at the top level,
and in a flow or in `global` of a diagram without the id `;`. In a flow or in
`global` of a diagram with the id `;` it is an element of the container, as in
[Semicolons](#semicolons), and stays on a line of its own at the indentation of
the statements.

[fixture: click-statements/erased-click-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-lines-then-end]
[fixture: click-statements/erased-click-in-global-then-semicolon-lines-then-end]
[fixture:
click-statements/erased-click-in-global-then-semicolon-and-statement-on-one-line]
[fixture:
click-statements/erased-click-in-global-then-semicolon-and-end-on-one-line]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-and-statement-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-and-statement-on-one-line]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-and-end-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-and-directive-and-statement-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-empty-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-comment-line]
[fixture: click-statements/erased-click-then-semicolon-line-at-the-end]
[fixture: click-statements/erased-click-then-semicolon-line-then-directive-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-line]
[fixture:
click-statements/erased-click-then-directive-semicolon-and-statement-on-one-line]
[fixture:
click-statements/erased-click-in-flow-then-directive-semicolon-and-end-on-one-line]
[fixture:
click-statements/erased-click-then-directive-and-empty-description-block]
[fixture:
click-statements/erased-click-then-semicolon-line-then-empty-description-block]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-directives-around-semicolon-and-end-on-one-line]
[fixture:
click-statements/erased-click-in-global-then-semicolon-line-then-directives-around-semicolon-and-end-on-one-line]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-directives-around-semicolon-then-end]
[fixture:
click-statements/erased-click-then-semicolon-and-comment-line-then-statement]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-global-then-semicolon-line-then-end]
[fixture:
click-statements/erased-click-with-comment-then-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-with-directive-after-a-space-then-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-in-flow-with-comment-then-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-in-flow-with-directive-after-a-space-then-semicolon-line-then-end]
[fixture:
click-statements/erased-click-in-global-with-comment-then-semicolon-line-then-end]
[fixture:
click-statements/erased-click-then-directives-around-semicolon-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-line-then-spaced-directives-line-then-empty-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-spaced-directives-and-semicolon-and-statement-on-one-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-ending-with-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-then-directive-and-semicolon-and-comment-ending-with-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-empty-line-or-statement-or-end]
[fixture:
click-statements/erased-click-then-semicolon-line-then-semicolon-and-spaced-directives-line-then-statement-or-empty-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-semicolon-and-spaced-directives-line-then-statement-or-empty-line]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-at-the-end]
[fixture:
click-statements/erased-click-then-semicolon-line-then-semicolon-and-spaced-directives-line-at-the-end]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-semicolon-and-spaced-directives-line-at-the-end]
[fixture:
click-statements/erased-click-then-semicolons-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-in-flow-then-directives-around-semicolon-then-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-spaced-directives-line-then-empty-line-then-end]
[fixture:
click-statements/erased-click-then-directive-and-semicolons-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-then-directives-and-semicolons-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-in-flow-then-directive-and-semicolons-and-comment-ending-with-semicolon-then-end]
[fixture:
click-statements/erased-click-then-empty-description-block-and-semicolons-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-then-semicolon-line-then-semicolons-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-semicolons-and-comment-ending-with-semicolon-then-end]
[fixture:
click-statements/erased-click-then-semicolon-line-then-semicolon-and-comment-ending-with-semicolon]
[fixture:
click-statements/erased-click-then-semicolon-line-then-directives-around-semicolon-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-line-then-directives-around-semicolons-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-line-then-spaced-directives-before-semicolon-on-one-line]
[fixture:
click-statements/erased-click-with-trailing-whitespace-then-spaced-directives-before-semicolon-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-line-then-spaced-directives-and-statement-on-one-line]
[fixture:
click-statements/erased-click-then-semicolon-and-comment-ending-with-semicolon-line-then-statement]
[fixture:
click-statements/erased-click-then-semicolon-line-then-directives-that-touch-each-other-line]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-comment-line]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-directive-line]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-directives-with-semicolon-between-line]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-empty-description-block]
[fixture:
click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-semicolon-line]
[test: agentflow: U+2028 after the `;` that follows two spaced directives, after
an erased click statement and a space, then a statement] [test: agentflow:
U+2028 after a line of `;` and a comment ending with a `;`, after an erased
click statement and a space] [test: agentflow: U+2028 after a directive, a `;`,
and a comment ending with a `;`, after an erased click statement and a space]
[test: agentflow: U+2028 after a line that starts with a `;` and has spaced
directives, then an empty line, after an erased click statement] [test:
agentflow: U+2029 after the `;` that follows two spaced directives, after an
erased click statement and a space, then a statement] [test: agentflow: U+2029
after a line of `;` and a comment ending with a `;`, after an erased click
statement and a space] [test: agentflow: U+2029 after a directive, a `;`, and a
comment ending with a `;`, after an erased click statement and a space] [test:
agentflow: U+2029 after a line that starts with a `;` and has spaced directives,
then an empty line, after an erased click statement] [test: agentflow: U+2028
after the `;` that follows two spaced directives, then a statement, after an
erased click statement and a line of only a `;`] [test: agentflow: U+2028 after
the `;` that follows two spaced directives, then a statement, after an erased
click statement, a space, and a line of only a `;`] [test: agentflow: U+2028
after a line of `;` and a comment ending with a `;`, right after an erased click
statement] [test: agentflow: U+2028 after a line of `;` and a comment ending
with a `;`, after an erased click statement and a line of only a `;`] [test:
agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an
erased click statement, a space, and a line of only a `;`] [test: agentflow:
U+2028 after a directive, a `;`, and a comment ending with a `;`, right after an
erased click statement] [test: agentflow: U+2028 after a directive, a `;`, and a
comment ending with a `;`, after an erased click statement and a line of only a
`;`] [test: agentflow: U+2028 after a directive, a `;`, and a comment ending
with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2028 after a directive, a `;`, a space, and a comment ending
with a `;`, right after an erased click statement] [test: agentflow: U+2028
after a directive, a `;`, a space, and a comment ending with a `;`, after an
erased click statement and a line of only a `;`] [test: agentflow: U+2028 after
a directive, a `;`, a space, and a comment ending with a `;`, after an erased
click statement, a space, and a line of only a `;`] [test: agentflow: U+2028
after a line that starts with a `;` and has spaced directives, then an empty
line, after an erased click statement and a space] [test: agentflow: U+2028
after a line that starts with a `;` and has spaced directives, then an empty
line, after an erased click statement and a line of only a `;`] [test:
agentflow: U+2028 after a line that starts with a `;` and has spaced directives,
then an empty line, after an erased click statement, a space, and a line of only
a `;`] [test: agentflow: U+2029 after the `;` that follows two spaced
directives, then a statement, after an erased click statement and a line of only
a `;`] [test: agentflow: U+2029 after the `;` that follows two spaced
directives, then a statement, after an erased click statement, a space, and a
line of only a `;`] [test: agentflow: U+2029 after a line of `;` and a comment
ending with a `;`, right after an erased click statement] [test: agentflow:
U+2029 after a line of `;` and a comment ending with a `;`, after an erased
click statement and a line of only a `;`] [test: agentflow: U+2029 after a line
of `;` and a comment ending with a `;`, after an erased click statement, a
space, and a line of only a `;`] [test: agentflow: U+2029 after a directive, a
`;`, and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2029 after a directive, a `;`, and a comment ending with a
`;`, after an erased click statement and a line of only a `;`] [test: agentflow:
U+2029 after a directive, a `;`, and a comment ending with a `;`, after an
erased click statement, a space, and a line of only a `;`] [test: agentflow:
U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, right
after an erased click statement] [test: agentflow: U+2029 after a directive, a
`;`, a space, and a comment ending with a `;`, after an erased click statement
and a line of only a `;`] [test: agentflow: U+2029 after a directive, a `;`, a
space, and a comment ending with a `;`, after an erased click statement, a
space, and a line of only a `;`] [test: agentflow: U+2029 after a line that
starts with a `;` and has spaced directives, then an empty line, after an erased
click statement and a space] [test: agentflow: U+2029 after a line that starts
with a `;` and has spaced directives, then an empty line, after an erased click
statement and a line of only a `;`] [test: agentflow: U+2029 after a line that
starts with a `;` and has spaced directives, then an empty line, after an erased
click statement, a space, and a line of only a `;`] [test: agentflow: a CRLF
line of only a `;` after an erased click statement, then a statement] [test:
agentflow: a no-break space at the end of an erased click statement, then a line
of only a `;`, then a statement] [test: agentflow: a CRLF line of a `;` and a
statement after an erased click statement] [test: agentflow: U+2028 after a `;`
on the line after an erased click statement, then a statement] [test: agentflow:
a no-break space after a `;` on the line after an erased click statement, then a
statement] [test: agentflow: a CRLF line of a `;` and the end of a flow after an
erased click statement] [fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-dropped-semicolon-line]

Where the statement ends its line without whitespace, and an empty line stands
before the `end` of a container, after the statement or after its line of only a
`;`, the empty line stays and the `;` line is dropped, although the empty lines
at the end of a block are not printed otherwise (see
[Blank lines](#blank-lines)): mermaid.js rejects the `end` right after the click
statement and accepts it after an empty line. Where the statement ends with
whitespace, the whitespace ends it and the empty line is dropped.

[fixture: click-statements/erased-click-in-flow-then-empty-line-then-end]
[fixture: click-statements/erased-click-in-global-then-empty-line-then-end]
[fixture:
click-statements/erased-click-in-flow-then-semicolon-line-then-empty-line-then-end]
[fixture:
click-statements/erased-click-in-flow-with-trailing-whitespace-then-empty-line-then-end]
[test: agentflow: a CRLF empty line after an erased click statement, before the
end of a flow] [test: agentflow: a no-break space at the end of an erased click
statement, then an empty line, before the end of a flow]

The erased empty description block, empty string, empty markdown string, and
empty call do not make the line after them read this way: a line of only a
directive or of only an empty description block after them is read at the
indentation of the statements and stays there.

[fixture: click-statements/empty-forms-then-directive-line-kept] [fixture:
click-statements/empty-forms-then-empty-description-block-kept]

The arguments of a call have no whitespace, and no line break, at their ends or
before a `,`, and one space after it, as in
[flowchart](./flowchart.md#whitespace-between-tokens):
`click A call f(  "x" ,y )` is printed `click A call f("x", y)` (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).
The whitespace inside quotes stays, as in
[flowchart](./flowchart.md#whitespace-between-tokens). The function gets the
whitespace inside quotes as part of its argument: `click A call f(" a , b ", c)`
gives `f` an argument with a space at each end and a space before the `,`, where
`click A call f("a, b", c)` gives it an argument without them, and
`click A call f("Alpha  Beta")` gives it the argument `Alpha`, two spaces, and
`Beta`, where `click A call f("Alpha Beta")` gives it one space between them. A
run of whitespace inside an argument without quotes stays for the same reason:
`click A call f(a  b)` gives `f` the argument `a`, two spaces, and `b`, where
`click A call f(a b)` gives it one space between them (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: click-statements/callback-arguments-spaced] [fixture:
click-statements/callback-argument-runs-kept] [fixture:
click-statements/callback-name-and-argument-tabs-kept]

A gap between the arguments that the line rule of mermaid.js may read keeps
whether it holds whitespace: `click A call f(style:x,#b;c)` stays as written,
since a space after the `,` would change the last `;` that the rule ignores (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).

[fixture: click-statements/callback-arguments-line-rule-kept]

The parentheses of a call with blank arguments touch each other, as in
[flowchart](./flowchart.md#whitespace-between-tokens): `click A call f( )` is
printed `click A call f()`, also before a tooltip or an erased prefix, since
mermaid.js reads both spellings as the same call. The parentheses follow
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), which gives them no
space inside for spaces and tabs, as Prettier prints `f( )` as `f();`. `f ()`,
with whitespace before the `(`, stays, because the name takes that whitespace.
The space belongs to the callback name: a click on `f ()` calls `window["f "]`,
so removing it, as Prettier prints JavaScript `f ()` as `f();`, would call
another function (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A run of whitespace inside the name stays for the same reason:
`click A call alpha  beta()` calls `window["alpha  beta"]`, and
`click A call alpha beta()` calls `window["alpha beta"]`. The whitespace after
the `)` stays written, since one more whitespace character there can reject.

[fixture: click-statements/callback-blank-parentheses-touch] [fixture:
click-statements/callback-name-middle-run-kept] [fixture:
click-statements/callback-name-and-argument-tabs-kept] [test: agentflow: U+2028
between the parentheses of a blank callback] [test: agentflow: U+2029 between
the parentheses of a blank callback]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
to the empty parentheses before a second `call` that holds the arguments:
`click A call f( )call (a)` is printed `click A call f()call (a)`. A directive
on a line of its own inside empty parentheses stands one level deeper than the
statement, and the `)` below it at the level of the statement.

[fixture: click-statements/second-call-blank-parentheses-touch] [fixture:
click-statements/second-call-blank-parentheses-directive-line] [fixture:
click-statements/callback-blank-parentheses-directive-line]

A line break inside an argument of a call stays, since the function gets it, and
a directive on a line of its own between two arguments or beside a parenthesis
stands one level deeper than the statement, and a `)` that starts a line after
it stands at the level of the statement. The directive stands one level deeper
also where the arguments stay as written in a case of the list under
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same).
mermaid.js does not remove a line that starts with `%%` inside the parentheses
of an agentflow call, so it is text of an argument: `click B call g(`, a line
break, `%% c`, a line break, and `)` is printed `click B call g(%% c)` (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).

[fixture: click-statements/callback-arguments-over-lines] [fixture:
click-statements/callback-arguments-percent-lines] [fixture:
click-statements/second-call-arguments-directive-lines] [fixture:
click-statements/callback-arguments-directive-line-before-closing] [fixture:
click-statements/callback-arguments-over-lines-line-rule-kept] [fixture:
click-statements/callback-parentheses-over-lines]

A click statement whose line breaks are all inside a string or inside an
argument of a call has its first click-keyword gap normalized like one on a
single line, and the rest stays written, except the whitespace at the ends of
the arguments of a call and around their commas (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)):
`click   A "/u" "x` and `  y"` on the next line is printed `click A "/u" "x` and
`  y"`. Rule 1 gives one space for spaces and tabs between a keyword and what it
takes, as Prettier prints `return  x;` as `return x;` (see
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)), also where a quoted
tooltip spans lines. The tooltip's line breaks and later columns are characters
of its string value, so they stay as written. Any other line break of a click
statement is joined, also the one between the blank parentheses of `f(` and `)`,
except where [Multi-line statements](./flowchart.md#multi-line-statements) keeps
it.

[fixture: click-statements/string-over-lines-keyword-gap] [fixture:
click-statements/callback-parentheses-over-lines] [fixture:
multiline-statements-and-values/multiline-click]

Input (escaped): `"agentflow-beta TB\nA\nclick   A cb\n"`.

[fixture: click-statements/click-keyword-gap]

Output
([click-statements/click-keyword-gap-output.mmd](../tests/fixtures/agentflow/click-statements/click-keyword-gap-output.mmd)):

```mmd
agentflow-beta TB
  A
  click A cb
```
