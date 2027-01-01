# Wardley formatting rules

Japanese version: [wardley.ja.md](./wardley.ja.md)

The printer follows the 35 adopted items using the authored
[Wardley tree](../../spec/docs/ast/wardley.md). The diagram and pipeline bodies
use the same body function in the shared factory.
[Compatibility](./compatibility.md#wardley-authored-text-and-required-line-breaks)
records preserved text and differences from mermaid.js.

## Rules

### Header

Print the authored wardley-beta header at column one and move an ordinary first
statement below it. This makes the diagram type easy to find; add no colon. The
line that a statement stands on is no place of rule 1, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [architecture](./architecture.md#header),
[cynefin](./cynefin.md#header), and [radar](./radar.md#header) print the header
on a line of its own and an ordinary first statement on the next line.
mermaid.js rejects a colon after the header, so none is added. Hidden forms,
retained prefixes and protected lines keep their shared boundaries, including an
empty body.

[fixture: wardley/header/header-glued]

[fixture: wardley/header/header-inline]

[fixture: wardley/header/header-empty]

[fixture: radar/header/bare-inline] [fixture: cynefin/header/header-bare-inline]
[fixture: treemap/header/stable] [fixture:
architecture/header/header-inline-accessibility] [corpus fixture:
wardley/header-punctuation]

Input (escaped): `"wardley-betacomponentHeader[0.3,0.6]"`.

Output
([header/header-glued-output.mmd](../tests/fixtures/wardley/header/header-glued-output.mmd)):

```mmd
wardley-beta
  component Header [0.3, 0.6]
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary
statements, metadata and standalone trivia one configured step below the header,
as Prettier prints the lines inside a block. The default is two spaces; tabWidth
four uses four and tabWidth zero uses zero because columns have no grammatical
meaning. useTabs uses a tab even at width zero. A level is what Prettier's
`useTabs` and `tabWidth` options say: Prettier prints the declarations of a CSS
rule and the statements of a JavaScript block one level in, with two spaces by
default, four at `tabWidth` 4, none at 0, and a tab with `useTabs`, also at
width 0. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
statements after the header one level deeper, as Prettier prints the lines
inside a block. Protected segments align their first line with the body; their
later lines follow
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends).

[fixture: wardley/semicolons/style-label]

[fixture: wardley/indentation/indent-two]

[fixture: wardley/indentation/indent-four]

[fixture: wardley/indentation/indent-zero]

[fixture: wardley/indentation/indent-tabs]

[fixture: wardley/indentation/indent-zero-tabs]

[fixture: flowchart/indentation/statements] [fixture:
radar/indentation/indent-two] [fixture: architecture/indentation/indent-two]
[fixture: pie/indentation/indent-default]

Input (escaped): `"wardley-beta\n component Indent [0.3,0.6]"`.

Output
([indentation/indent-two-output.mmd](../tests/fixtures/wardley/indentation/indent-two-output.mmd)):

```mmd
wardley-beta
  component Indent [0.3, 0.6]
```

### Pipeline

Print pipeline Parent { with children one step deeper and } aligned with the
parent statement. Rule 1 gives one space for spaces and tabs before the `{` that
opens a block (`class A{}` is printed `class A {}`). The `}` stands on a line of
its own. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
children of a pipeline one level deeper than the parent statement and the `}` at
the level of that statement, as Prettier prints the lines inside a block, with
the closing line at the level of the opening line. Keep the visible LF after {
and each child, including at tabWidth zero: the grammar requires them. These
delimiters show the authored parent and children without adding coordinates or
generated IDs.

[fixture: wardley/pipeline/pipeline-depth]

[fixture: wardley/pipeline/pipeline-zero]

[fixture: wardley/pipeline/pipeline-tab]

[fixture: class/indentation/namespaces] [fixture:
er/indentation/attribute-blocks-in-subgraphs] [fixture:
state/indentation/composite-states]

Input (escaped):
`"wardley-beta\ncomponent Parent[0.4,0.5]\npipelineParent{\n component Child[0.6]label[-1,2]\n      }"`.

Output
([pipeline/pipeline-depth-output.mmd](../tests/fixtures/wardley/pipeline/pipeline-depth-output.mmd)):

```mmd
wardley-beta
  component Parent [0.4, 0.5]
  pipeline Parent {
    component "Child" [0.6] label [-1, 2]
  }
```

### Statements one per line

Put ordinary statements on separate lines and keep their required EOL:
mermaid.js rejects the text when the LF between an anchor and a component is
replaced with spaces. mermaid.js rejects a second statement after a space on the
line of a statement, and after a U+2028 or U+2029, which is no line break, a
statement on the line of the `{` that opens a pipeline, and a `;` after any
statement but a link, a title, an `accTitle` line, and an `accDescr` line. A `;`
after a link opens its label (see [Semicolon labels](#semicolon-labels)), and
after one of the other three it is part of the text. Add no semicolon: adding
one after an anchor is rejected, and Wardley does not use semicolons as
statement separators. Apparent statements inside values remain value text; the
source tree already distinguishes them.

A `;` on the line of the header, such as one in a title, does not by itself keep
a statement there (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: wardley/statements-one-per-line/statement-eol] [corpus fixture:
wardley/line-ls-gap] [corpus fixture: wardley/line-ps-gap] [corpus fixture:
wardley/gram-anchor-component-one-line] [corpus fixture:
wardley/gram-pipeline-inline] [corpus fixture: wardley/tail-component-semicolon]
[corpus fixture: wardley/tail-anchor-semicolon] [corpus fixture:
wardley/tail-note-semicolon] [corpus fixture: wardley/tail-evolve-semicolon]
[corpus fixture: wardley/tail-evolution-semicolon] [corpus fixture:
wardley/tail-size-semicolon] [corpus fixture: wardley/tail-annotation-semicolon]
[corpus fixture: wardley/tail-annotations-semicolon] [corpus fixture:
wardley/tail-accelerator-semicolon] [corpus fixture:
wardley/tail-deaccelerator-semicolon] [corpus fixture:
wardley/tail-pipeline-semicolon] [corpus fixture: wardley/tail-child-semicolon]
[corpus fixture: wardley/tail-block-semicolon] [corpus fixture:
wardley/tail-link-empty-label] [corpus fixture: wardley/tail-link-spaced-label]
[corpus fixture: wardley/tail-common-semicolons]

Input (escaped):
`"wardley-beta\nanchor Sep [0.8,0.2]\ncomponent Step [0.2,0.4]"`.

Output
([statements-one-per-line/statement-eol-output.mmd](../tests/fixtures/wardley/statements-one-per-line/statement-eol-output.mmd)):

```mmd
wardley-beta
  anchor Sep [0.8, 0.2]
  component Step [0.2, 0.4]
```

### Component spacing

Put one ordinary space between each command keyword and its first complete name,
number, string or bracket.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space for
spaces and tabs, also before a bracket: Prettier prints one space between a
keyword and what it takes (`return  x` is printed `return x;`), including the
`[` that opens the values of the keyword (`return  [800, 600]` is printed
`return [800, 600];`). The same rule formats glued keywords, including the
pipeline keyword: keyword terminals have no trailing boundary, and the AST
already separates them from the name. A directive in such a gap is placed as
under [Directives](./flowchart.md#directives). Keep hidden boundaries instead of
applying ordinary gap rules through them.

[fixture: wardley/component-spacing/keyword-anchor] [fixture:
wardley/component-spacing/directive-in-a-gap]

[fixture: wardley/component-spacing/keyword-component]

[fixture: wardley/component-spacing/keyword-evolve]

[fixture: wardley/component-spacing/keyword-note]

[fixture: wardley/component-spacing/keyword-annotations]

[fixture: wardley/component-spacing/keyword-annotation]

[fixture: wardley/component-spacing/keyword-accelerator]

[fixture: wardley/component-spacing/keyword-deaccelerator]

[fixture: wardley/component-spacing/keyword-evolution]

Input (escaped): `"wardley-beta\nanchorUser[0.8,0.3]"`.

Output
([component-spacing/keyword-anchor-output.mmd](../tests/fixtures/wardley/component-spacing/keyword-anchor-output.mmd)):

```mmd
wardley-beta
  anchor User [0.8, 0.3]
```

[corpus fixture: wardley/keywords-all-glued]

### Names and quotes

The name of a component, an anchor, a link, an `evolve` statement, a pipeline,
and a stage of an evolution is printed without quotes where it is plain, and the
name of an accelerator, a deaccelerator, and a component of a pipeline is
printed in quotes, as the examples in the documentation of mermaid.js write them
(see [The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`component "Customer"` is printed `component Customer`, and `accelerator Market`
is printed `accelerator "Market"`. A text also stays without quotes where
mermaid.js would read an added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). A name is plain
where it is words of ASCII letters, digits, and `_` that start with a letter,
with a space between them, and it does not start with a word that the lexer
reads as a command or a strategy (`build`, `component`, `title`, and the others,
in lower case). A name with a `-` keeps its quotes, since the first release with
the diagram type rejects it without them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The name of a link without an arrow, `"A" "B"`, and a name that touches the
`---` of a hidden YAML block keep their quotes. Without the quotes the two names
are rejected in every version that counts, and the name that touches the `---`
is rejected in some of the versions that count (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: names-and-quotes/plain-names-without-quotes] [fixture:
names-and-quotes/names-that-need-quotes]

Keep WardleyIdentifier and StringLiteral source spans otherwise, including
internal spaces/tabs, hyphens, parentheses, ampersands, escapes, empty strings
and whitespace-only strings, except for the label of a link (see
[Semicolon labels](#semicolon-labels)) and the names of accelerators,
deaccelerators, and stages of an evolution (below), which print a run of spaces
and tabs as one space. The name of a component is its id in the Db, and a
pipeline finds its component by the exact id, so a name with another run of
whitespace is another name: the Db holds the id with the whitespace as written,
and mermaid.js rejects a pipeline whose name differs from its component's by a
tab for a space. A string of a name between `'` is printed between `"`, as
[rule 3](./printed-form.md#3-a-spelling) gives (the examples in the
documentation of mermaid.js write 408 of the 409 strings of the ten diagram
types that read both quotes in `"`), and `singleQuote` is not read. The `\'` of
such a string is written `'`: between `"` it needs no escape. A string stays
between `'` where its text holds a `"`, which would need an escape between `"`,
as Prettier writes such a string between `'` in JavaScript. mermaid.js rewrites
a `="…"` inside what it reads as an HTML tag, from a `<` to a `>`, to `='…'`,
also across statements, so another quote there can draw another map, or make it
rejected. So a string whose text ends with `=` stays between `'`, and after the
first `="` that follows a `<`, a string that stays in quotes keeps the quotes
that it is written with. The label of a link (`+'moving'>`) stays between `'`,
the only quote that mermaid.js reads there.

[fixture: names-and-quotes/single-quote-sensitive-kept] [fixture:
names-and-quotes/single-quote-names-with-marks] [fixture:
names-and-quotes/single-quote-after-tag-attribute-kept] [fixture:
names-and-quotes/quotes-dropped-after-tag-attribute] [fixture:
names-and-quotes/single-quote-equals-end-kept]

[corpus fixture: wardley/space-name-values] [corpus fixture:
wardley/gram-reference-same-whitespace]

Collapsing the whitespace of a name changes the drawing in every version that
counts where two components outside a pipeline, two anchors, a component and an
anchor, or two components of one pipeline have names that differ only in the
length or the characters of a run of spaces and tabs that both names have,
between its words or at its start or end between quotes, and where the name in a
link or an `evolve` statement differs only in such a run from the id of the
anchor, or of the component outside a pipeline, that it names. Two names that
differ so are drawn as two where the whitespace stays and as one where it
becomes alike, and a link or an `evolve` statement whose name differs so is
drawn without its line, which it has once the whitespace becomes alike (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A link to a component of a pipeline gets its line so in some of the versions
that count only. An `evolve` statement that names a component of a pipeline has
no line with either name. The name of an accelerator, of a deaccelerator, and of
a stage of an evolution is only drawn, so it is printed with one space for each
run of spaces and tabs in it and, in quotes, without those at its ends: the Db
keeps them, and every version that counts draws the name without them
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)); the Db of a stage
is already without those at its ends. A string of spaces and tabs only is one
space, as in the other texts that are printed without runs. Between quotes, the
space at the end stays where a `\` that no other `\` escapes stands before it,
which would escape the closing quote, and between `"` where a `=` does, since
mermaid.js rewrites a `="` inside what it reads as an HTML tag (above); a name
that is written between `'` and ends so stays between `'` without the space. A
declared `white-space` does not reach these names, since the renderer removes
the style that holds it. A name that holds a comment or a directive stays as
written, and other string contents stay as written.

[fixture: wardley/names-and-quotes/name-spaces] [fixture:
wardley/names-and-quotes/names-differing-by-a-run] [fixture:
wardley/names-and-quotes/anchors-differing-by-a-run] [fixture:
wardley/names-and-quotes/pipeline-components-differing-by-a-run] [fixture:
wardley/names-and-quotes/evolve-name-differing-by-a-run] [fixture:
wardley/names-and-quotes/link-source-differing-by-a-run] [fixture:
wardley/names-and-quotes/link-target-differing-by-a-run] [fixture:
wardley/names-and-quotes/names-with-runs-one-space] [fixture:
wardley/names-and-quotes/name-ends-left-out] [fixture:
wardley/names-and-quotes/single-quote-equals-end-before-blanks] [fixture:
wardley/names-and-quotes/name-run-without-the-quotes-a-tag-forbids] [fixture:
wardley/names-and-quotes/names-with-white-space-one-space] [fixture:
wardley/names-and-quotes/quoted-names-of-blanks-one-space] [fixture:
wardley/names-and-quotes/name-end-blank-before-the-quote-kept] [fixture:
wardley/names-and-quotes/names-in-single-quotes-beside-tag-marks] [fixture:
wardley/names-and-quotes/names-in-single-quotes-one-space] [fixture:
wardley/names-and-quotes/components-and-anchors-differing-by-a-tab] [fixture:
wardley/names-and-quotes/pipeline-components-differing-by-a-tab] [fixture:
wardley/names-and-quotes/link-and-evolve-names-differing-by-a-tab] [fixture:
wardley/names-and-quotes/component-names-in-quotes-differing-by-a-run] [fixture:
wardley/names-and-quotes/link-names-in-quotes-differing-by-a-run] [fixture:
wardley/names-and-quotes/evolve-name-in-quotes-differing-by-a-run] [fixture:
wardley/names-and-quotes/component-names-differing-by-a-run-at-the-start]
[fixture: wardley/names-and-quotes/anchors-differing-by-a-run-at-the-start]
[fixture:
wardley/names-and-quotes/pipeline-components-differing-by-a-run-at-the-start]
[fixture: wardley/names-and-quotes/link-names-differing-by-a-run-at-the-start]
[fixture: wardley/names-and-quotes/evolve-name-differing-by-a-run-at-the-start]
[fixture:
wardley/names-and-quotes/component-names-differing-by-a-run-at-the-end]
[fixture: wardley/names-and-quotes/anchors-differing-by-a-run-at-the-end]
[fixture:
wardley/names-and-quotes/pipeline-components-differing-by-a-run-at-the-end]
[fixture: wardley/names-and-quotes/link-names-differing-by-a-run-at-the-end]
[fixture: wardley/names-and-quotes/evolve-name-differing-by-a-run-at-the-end]
[fixture: wardley/names-and-quotes/stage-first-name-with-a-run-one-space]
[fixture: wardley/names-and-quotes/names-differing-by-a-run-beside-directives]
[fixture:
wardley/names-and-quotes/names-differing-by-a-run-beside-a-comment-and-empty-lines]
[fixture:
wardley/names-and-quotes/names-differing-by-a-run-at-the-end-of-the-text]
[fixture: wardley/names-and-quotes/link-name-differing-by-a-run-with-a-label]
[test: a Wardley map with names that differ by a run and a comment that ends
with U+2028] [test: a Wardley map with names that differ by a run and a comment
that ends with U+2029] [fixture:
wardley/names-and-quotes/component-and-anchor-differing-by-a-run] [fixture:
wardley/names-and-quotes/component-and-anchor-differing-by-a-tab] [fixture:
wardley/names-and-quotes/component-and-anchor-differing-at-the-start] [fixture:
wardley/names-and-quotes/component-and-anchor-differing-at-the-end] [fixture:
wardley/names-and-quotes/anchor-names-in-links-and-evolve-differing-by-a-run]
[fixture:
wardley/names-and-quotes/anchor-names-in-links-and-evolve-differing-by-a-tab]
[fixture:
wardley/names-and-quotes/anchor-names-in-links-and-evolve-differing-at-the-start]
[fixture:
wardley/names-and-quotes/anchor-names-in-links-and-evolve-differing-at-the-end]
[fixture:
wardley/names-and-quotes/pipeline-component-names-in-links-and-evolve-differing-by-a-run]
[fixture:
wardley/names-and-quotes/pipeline-component-names-in-links-and-evolve-differing-by-a-tab]
[fixture:
wardley/names-and-quotes/pipeline-component-names-in-links-and-evolve-differing-at-the-start]
[fixture:
wardley/names-and-quotes/pipeline-component-names-in-links-and-evolve-differing-at-the-end]
[fixture: wardley/names-and-quotes/names-differing-by-a-tab-at-the-start]
[fixture: wardley/names-and-quotes/names-differing-by-a-tab-at-the-end]

[fixture: wardley/names-and-quotes/name-parenthesis-ampersand]

[fixture: wardley/names-and-quotes/name-quotes-empty]

[fixture: wardley/names-and-quotes/string-escape]

[fixture: wardley/names-and-quotes/name-hyphen]

Input (escaped): `"wardley-beta\ncomponent Foo  Bar\tBaz [0.3,0.6]"`.

Output
([names-and-quotes/name-spaces-output.mmd](../tests/fixtures/wardley/names-and-quotes/name-spaces-output.mmd)):

```mmd
wardley-beta
  component Foo  Bar	Baz [0.3, 0.6]
```

### Name boundaries

Separate ordinary names from following components by one space, except that a
bare name exactly title keeps its authored contact or separation before
coordinates, a pipeline brace, an evolve target, arrows, ports, @ and /. The one
space is the gap of [Component spacing](#component-spacing) after a keyword, of
[Pipeline](#pipeline) before a `{`, and of [Links](#links) around an arrow. The
space before the number of an `evolve` is the one that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs between values that follow one another, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;` (see [Evolves](#evolves)). Before
the `[` of a coordinate pair the space is the one that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs before the `[` that opens the values of a statement, also after a name or a
string, since the coordinates are what the statement takes and no label of the
name. Whitespace after title makes it metadata instead of a name. Quoted "title"
and bare titlex follow ordinary spacing; uppercase names stay names.

[fixture: wardley/name-boundaries/component-title-contact]

[fixture: wardley/name-boundaries/anchor-title-contact]

[fixture: wardley/name-boundaries/force-title-contact]

[fixture: wardley/name-boundaries/pipeline-title-contact]

[fixture: wardley/name-boundaries/link-title-contact]

[fixture: wardley/name-boundaries/stage-title-contact]

[fixture: wardley/name-boundaries/title-prefix-safe]

[fixture: wardley/name-boundaries/quoted-title]

[fixture: wardley/name-boundaries/title-link-port]

[fixture: wardley/name-boundaries/title-stage-slash]

[fixture: wardley/name-boundaries/title-evolve-hidden]

Input (escaped): `"wardley-beta\ncomponent title[0.3,0.6]"`.

Output
([name-boundaries/component-title-contact-output.mmd](../tests/fixtures/wardley/name-boundaries/component-title-contact-output.mmd)):

```mmd
wardley-beta
  component title[0.3, 0.6]
```

[corpus fixture: wardley/evolution-upper]

### Coordinates

Print coordinate pairs as [a, b], with tight inner edges, no space before the
comma and one after it. This is the whitespace that Prettier prints beside a
comma, chosen among Db-equal padded forms. Keep visibility before evolution and
keep integer or decimal spellings; hidden/global trivia use their shared gap
rules.

[fixture: wardley/coordinates/coordinates-decimal]

[fixture: wardley/coordinates/coordinates-integer]

Input (escaped): `"wardley-beta\nanchor Coord [ 0.3 \t,\t 0.6 ]"`.

Output
([coordinates/coordinates-decimal-output.mmd](../tests/fixtures/wardley/coordinates/coordinates-decimal-output.mmd)):

```mmd
wardley-beta
  anchor Coord [0.3, 0.6]
```

### Numbers

Print NumericLiteral source spans without converting their double values back to
text. The zeros at the start of the integer part of a coordinate are left out
(`000.30` is `0.30`). Preserve decimal trailing zeros, precision, rounded
boundaries, subnormal values, underflow and overflow where accepted. Converting
01.00 to 1 can reject a decimal-only position; numbers are not converted to
percent. Rejected leading-zero integers are not repaired.

[fixture: wardley/numbers/decimal-leading-zero]

[fixture: wardley/numbers/integer-precision]

[corpus fixture: wardley/db-number-overflow]

[corpus fixture: wardley/db-number-subnormal]

[corpus fixture: wardley/db-number-underflow]

[corpus fixture: wardley/db-coordinate-double-one]

[corpus fixture: wardley/db-coordinate-double-hundred]

Input (escaped): `"wardley-beta\ncomponent Digits [000.30,01.00]"`.

Output
([numbers/decimal-leading-zero-output.mmd](../tests/fixtures/wardley/numbers/decimal-leading-zero-output.mmd)):

```mmd
wardley-beta
  component Digits [0.30, 1.00]
```

[corpus fixture: wardley/number-int-leading-zero]

### Decorations

Keep every authored label offset, strategy and inertia decoration in grammar
order. Separate decorations by one space and compact parenthesized interiors;
the space between `(build)` and `(inertia)` shows two separate annotations,
where `(build)(inertia)` runs them together as one chained token. Prettier
prints no space inside parentheses
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs). [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
space for spaces and tabs before the `[` of a label offset, which the keyword
`label` takes (see [Component spacing](#component-spacing)). The decorations are
values that follow one another, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a `]` and the word `label` or the bare `inertia` that
follows it, and between the `)` of a strategy in parentheses and the bare
`inertia` that follows it, as Prettier prints CSS `margin: 1px    2px;` as
`margin: 1px 2px;`. Those descriptions are of a gap in which no directive
stands. A directive in the gap has a space on each side
(`label [1, 2]%%{x}%%(build)` is printed `label [1, 2] %%{x}%% (build)`). The
gap before a `(` that follows a `]`, which holds a strategy or `(inertia)` in
parentheses, is printed as one space, also where it was written touching. The
space reads better, as
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) allows: it
shows the coordinates and the decoration as units of their own, where `](build)`
runs them together. Every version that counts draws the touching and the spaced
form the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A bare `inertia` is printed `(inertia)`, as the examples in the documentation of
the pinned mermaid.js write it ([rule 3](./printed-form.md#3-a-spelling)); every
version that counts draws the two the same. Build, buy, outsource and market
stay as written; do not supply defaults.

[fixture: wardley/decorations/decorations-all] [fixture:
wardley/decorations/decorations-spaced] [fixture:
wardley/decorations/decorations-touching] [fixture:
quadrant/styles/styles-after-one-space] [fixture:
class/member-lines/method-padding] [fixture:
xychart/directives/directive-between-keyword-and-bracket] [fixture:
wardley/decorations/decoration-directive-in-the-gap]

[fixture: wardley/decorations/decorations-bare]

[fixture: wardley/decorations/decorations-strategies]

[fixture: wardley/decorations/label-only]

[fixture: wardley/decorations/bare-inertia-only]

[fixture: wardley/decorations/parenthesized-inertia-only]

[fixture: wardley/decorations/label-strategy]

[fixture: wardley/decorations/label-bare-inertia]

[fixture: wardley/decorations/label-parenthesized-inertia]

[fixture: wardley/decorations/strategy-parenthesized-inertia]

[fixture: wardley/decorations/label-strategy-bare-inertia]

Input (escaped):
`"wardley-beta\ncomponent Decor[0.3,0.6]label[1,-2]( build )( inertia )"`.

Output
([decorations/decorations-all-output.mmd](../tests/fixtures/wardley/decorations/decorations-all-output.mmd)):

```mmd
wardley-beta
  component Decor [0.3, 0.6] label [1, -2] (build) (inertia)
```

### Label offsets

Print label [-1, 2]: attach each ordinary minus to its unsigned integer
magnitude. Keep the sign even for -0 and preserve the magnitude spelling. Spaced
signs can share the Db, but the sign touches its magnitude, as Prettier prints a
unary minus. A directive between sign and magnitude is placed as under
[Directives](./flowchart.md#directives), so it touches both; hidden trivia
retain their boundary.

[fixture: wardley/label-offsets/offset-sign-gap] [fixture:
wardley/label-offsets/directive-between-sign-and-number]

[fixture: wardley/label-offsets/offset-negative-zero]

Input (escaped): `"wardley-beta\ncomponent Sign[0.3,0.6]label[ - 1 , -\t2 ]"`.

Output
([label-offsets/offset-sign-gap-output.mmd](../tests/fixtures/wardley/label-offsets/offset-sign-gap-output.mmd)):

```mmd
wardley-beta
  component Sign [0.3, 0.6] label [-1, -2]
```

### Links

Separate complete AST names, ports and arrows by one ordinary space, including
arrowless links: the spaces separate the names from the port and arrow marks, so
`Source` and `Target` can be found without taking apart a run such as
`Source+<+' keep flow '<>Target+>`. Preserve every port and arrow spelling.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space for
spaces and tabs around an arrow, a mark between two things: a flowchart prints
`A-->B` as `A --> B`, and Prettier prints `x = a+b` as `x = a + b;`. A-->B is
the name A- and arrow ->, but the oldest version that counts rejects a name with
a `-` in it and reads the same text as the name A and the arrow -->, so an arrow
is not separated from a name that ends with `-`: A-->B prints A--> B, which
every version that counts draws as it draws A-->B, not A- -> B (see
[Wardley authored text and required line breaks](./compatibility.md#wardley-authored-text-and-required-line-breaks)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A directive between the name and the arrow does not part them, as mermaid.js
takes the directive away before it reads the text: A-%%{init: {}}%%->B prints
A-%%{init: {}}%%-> B.

[fixture: wardley/links/link-glued-directive-between] [fixture:
wardley/flows/flow-ports-and-label]

Do not search the source for arrow-shaped text. A -->B instead keeps -->. This
spacing follows the components already read by the parser.

[fixture: wardley/links/link-short]

[fixture: wardley/links/link-long-glued]

[fixture: wardley/links/link-name-dashes-glued]

[fixture: wardley/links/link-name-dash-spaced]

[fixture: wardley/links/link-long-spaced]

[fixture: wardley/links/link-dotted]

[fixture: wardley/links/link-minimal]

[fixture: wardley/links/link-quoted-long]

[fixture: wardley/links/link-no-arrow]

[fixture: wardley/links/link-source-forward]

[fixture: wardley/links/link-source-backward]

[fixture: wardley/links/link-source-both]

[fixture: wardley/links/link-target-no-arrow]

[fixture: wardley/links/link-both-ports]

[fixture: wardley/links/link-multiword]

Input (escaped): `"wardley-beta\nAlpha->Beta"`.

Output
([links/link-short-output.mmd](../tests/fixtures/wardley/links/link-short-output.mmd)):

```mmd
wardley-beta
  Alpha -> Beta
```

### Flows

A run of spaces and tabs inside the label of each +'label'>, +'label'< or
+'label'<> flow, in the padding at its ends too, is printed as one space, and so
is a label of spaces and tabs only (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)):
`Alpha+'  F   G '>Beta` is printed `Alpha +' F G '> Beta`. An empty label and
the backslashes in a label stay as written. A backslash is an ordinary character
in the label and no escape is read, so `A +'a\n\q'> B` has the label `a\n\q`;
decoding the apparent `\n` or `\q` escape changes the drawing. A label over
several lines stays as written, with the runs and the physical continuation
columns of its lines. A directive between its complete components is placed as
under [Directives](./flowchart.md#directives). Ordinary inserted spaces reject
the composite unit: every version of mermaid.js that counts rejects
`Alpha+ ' F  G\n\q ' >Beta` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Keep both ports and the semicolon label even when flow precedence hides them.

[test: wardley/flows/unicode-flow] [fixture: wardley/flows/flow-forward]
[fixture: wardley/flows/directive-between-components]

[fixture: wardley/flows/flow-backward]

[fixture: wardley/flows/flow-both]

[fixture: wardley/flows/flow-empty]

[fixture: wardley/flows/flow-padding-escapes]

[fixture: wardley/flows/flow-padding-runs-collapsed]

[fixture: wardley/flows/flow-blank-label-one-space]

[fixture: wardley/multiline-values/multiline-flow-runs-kept]

[fixture: wardley/flows/flow-derived-direction]

[fixture: wardley/flows/flow-derived-dotted]

[fixture: wardley/flows/flow-ports-and-label]

[corpus fixture: wardley/lex-link-flow-raw-escapes]

Input (escaped): `"wardley-beta\nAlpha+'moving'>Beta"`.

Output
([flows/flow-forward-output.mmd](../tests/fixtures/wardley/flows/flow-forward-output.mmd)):

```mmd
wardley-beta
  Alpha +'moving'> Beta
```

### Semicolon labels

Attach the grammatical label-opening ; to its preceding component and print
everything after it through the physical line end as the label of the link. The
`;` is printed touching what precedes it, and one space after it, without the
spaces and tabs at the ends of the label: `Alpha ->Beta ;label` is printed
`Alpha -> Beta; label`, and `Alpha->Beta;  label  ` the same.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it for spaces
and tabs: Prettier prints no whitespace before a `;` and one space after one
that has text after it on its line, as in `for (a; b; c)`, and no whitespace at
the end of a line. A label of spaces and tabs only, directives left out, stays
as written: `;` followed by space is accepted with a whitespace-only label,
whereas bare ; rejects in every version of mermaid.js that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where directives end the label, with only spaces and tabs after them, one space
stands before the first of them, also where it touches the text, as before a
directive that ends any line: `Alpha->Beta;label%%{init: {}}%%  ` is printed
`Alpha -> Beta; label %%{init: {}}%%`. No space is added where it would stand
between a `:` and a `#` that the line rule reads, as in `Alpha->"style:";#x;`,
since the rule would then no longer remove the last `;` of the line (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). Further
semicolons use shared prefix protection; native-looking forms and percent text
remain label text. A run of spaces and tabs inside the label is printed as one
space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)):
`Alpha->Beta;a   b` is printed `Alpha -> Beta; a b`. The label of a flow follows
[Flows](#flows), and the names of the components stay.

[fixture: wardley/flows/flow-padding-escapes] [fixture:
wardley/flows/flow-ports-and-label] [fixture:
wardley/semicolon-labels/label-exterior] [fixture:
wardley/semicolon-labels/label-runs-collapsed]

[fixture: wardley/semicolon-labels/label-directive-before-end-spaces] [fixture:
wardley/semicolon-labels/label-line-rule-colon-touching-kept]

[fixture: wardley/semicolon-labels/label-whitespace]

[fixture: wardley/semicolon-labels/label-two-semicolons]

[fixture: wardley/semicolon-labels/label-apparent-syntax]

[fixture: wardley/semicolon-labels/label-comment-mark-native]

Input (escaped): `"wardley-beta\nAlpha->Beta;; extra"`.

Output
([semicolon-labels/label-two-semicolons-output.mmd](../tests/fixtures/wardley/semicolon-labels/label-two-semicolons-output.mmd)):

```mmd
wardley-beta
  Alpha -> Beta; ; extra
```

### Evolves

Print evolve Name 0.80 with one ordinary space between components, preserving
the authored reference and decimal.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, one space between the keyword and its name, as Prettier prints `return  x`
as `return x;` (see [Component spacing](#component-spacing)), and one space
between the name and its number as values that follow one another, as Prettier
prints CSS `margin: 1px    2px;` as `margin: 1px 2px;`. Keep empty quoted names
and unpublished targets. A missing ID does not justify deleting the statement,
and joining a bare name to its number can reject it.

[fixture: wardley/evolves/evolve-numeric-gap]

[fixture: wardley/evolves/evolve-empty-name]

Input (escaped):
`"wardley-beta\ncomponent Motion[0.3,0.6]\nevolveMotion\t0.80"`.

Output
([evolves/evolve-numeric-gap-output.mmd](../tests/fixtures/wardley/evolves/evolve-numeric-gap-output.mmd)):

```mmd
wardley-beta
  component Motion [0.3, 0.6]
  evolve Motion 0.80
```

### Notes and annotations

Separate note, annotations, annotation and force components with one space; the
outer annotation comma has no preceding space and one following space too. This
follows coordinate punctuation without aligning columns. The space between a
keyword and a string is that of [Component spacing](#component-spacing), the
space before the `[` after a string and the one before the `[` of `annotations`
are the space that [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives for spaces and tabs before the `[` that opens the values of a statement
(see [Component spacing](#component-spacing)), and the space after the comma is
the whitespace that Prettier prints beside a comma
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs). Keep empty strings, annotation zero, integer/decimal coordinate forms and
later unchecked annotations boxes.

[fixture: wardley/notes-and-annotations/note-spacing]

[fixture: wardley/notes-and-annotations/annotation-spacing]

[fixture: wardley/notes-and-annotations/annotation-empty]

[fixture: wardley/notes-and-annotations/annotations-later]

[fixture: wardley/notes-and-annotations/force-spacing]

Input (escaped): `"wardley-beta\nnote\t\"Body\"[ 0.3 ,0.6 ]"`.

Output
([notes-and-annotations/note-spacing-output.mmd](../tests/fixtures/wardley/notes-and-annotations/note-spacing-output.mmd)):

```mmd
wardley-beta
  note "Body" [0.3, 0.6]
```

### Evolution

Attach @ on both sides and put one ordinary space around / and each stage arrow
->. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space
for spaces and tabs around `/` and `->`, each a mark between two things, as
under [Links](#links): Prettier prints `x = a/b` as `x = a / b;`. Preserve
optional boundaries, second names, empty quoted names and source stage order.
Swapping two stages of an `evolution` statement changes the drawing. The
annotation mark is tight and the alternatives are separated, without filling
missing values; bare title retains Name boundaries.

[fixture: wardley/evolution/stage-all-gaps]

[fixture: wardley/evolution/stage-no-boundary]

[fixture: wardley/evolution/stage-partial-boundary]

[fixture: wardley/evolution/stage-empty-names]

[fixture: wardley/evolution/stage-long-arrow-glued]

[fixture: wardley/evolution/stage-title-arrow]

Input (escaped):
`"wardley-beta\nevolution  Early  @ 0.20/ Concept->Late@1.00 / Utility"`.

Output
([evolution/stage-all-gaps-output.mmd](../tests/fixtures/wardley/evolution/stage-all-gaps-output.mmd)):

```mmd
wardley-beta
  evolution Early@0.20 / Concept -> Late@1.00 / Utility
```

### Size

Print size [800, 600], using coordinate punctuation while preserving the two
integer source spans. Zero dimensions remain zero; no effective drawing size
replaces the written statement. The common bracket form makes these numeric
pairs consistent. The comma and the brackets are those of
[Coordinates](#coordinates)
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs:
none inside a bracket, none before a comma and one after it), the space between
`size` and the `[` is the one that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs before the `[` that opens the values of a keyword (see
[Component spacing](#component-spacing)).

[fixture: wardley/size/size-spacing]

[fixture: wardley/size/size-zero]

Input (escaped): `"wardley-beta\nsize[ 800 \t,\t 600 ]"`.

Output
([size/size-spacing-output.mmd](../tests/fixtures/wardley/size/size-spacing-output.mmd)):

```mmd
wardley-beta
  size [800, 600]
```

### Title

Use the shared common-line layout, except as the paragraphs below and the
[Semicolons](#semicolons) section state: one space before a nonempty value, trim
ordinary outer common whitespace and retain internal text, including unmatched
quotes, apart from a run of spaces and tabs inside the value, which is printed
as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Empty titles stay empty and never take a value from the next line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `title` and a nonempty value, as Prettier prints
`return  x` as `return x;`. This chooses a Db-equal edge without treating the
common value as a quoted string.

[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
gives the reason of the trim. The text of a title stops before the line break,
so an empty title takes no value from the next line, and a quote in a title is a
character of its text, closed or not (see
[Common metadata values](../../spec/docs/diagrams/wardley.md#common-metadata-values)).

A title, an `accTitle:` line, and an `accDescr:` line end before a comment line
that follows a U+2028 or a U+2029 on them where the line right after the comment
lines holds no text (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)):
the rules of this section print the line that is left, and the comment line
stands on a line of its own.

Where a title has text and no directive stands before its text or inside it, and
no U+2028 or U+2029 stands inside the text, the directives that end it are
printed as follows, by what stands before them and after them. These directive
layouts cover a line only where it holds no `;` outside a directive and a
comment, and no U+2028 or U+2029 stands after its first directive outside a
directive that a `}%%` closes, or inside one that is not closed. A wide space is
one of U+000B, U+000C, U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000,
and U+FEFF. Where item 6 splits a line, none of the other items applies to it:

- Where only spaces and tabs, or nothing, stand before the directives, no `;`
  stands in the text before them, no directive that is not closed holds a U+2028
  or a U+2029, and nothing but spaces and tabs follow the last one, one space is
  printed before each directive that has spaces or tabs before it, and the
  spaces and tabs after the last one are left out, whatever the spaces and tabs
  at the end of the line.
- Where a wide space stands before the directives, they touch one another, and
  the end of the line or a comment touches the last one, the character is
  printed as one space with the rest of its run.
- Where a wide space stands before the directives and spaces or tabs and another
  directive or a comment follow the first one, the character stays, and each run
  of spaces and tabs after it before a directive or the comment is printed as
  one space.
- Where a U+2028 or U+2029 stands before the directives and no comment follows
  the last one, the character is printed as one space with the spaces and tabs
  beside it, each run of spaces and tabs before a further directive is printed
  as one space, and the spaces and tabs after the last directive are left out:
  mermaid.js removes the directives and trims the text, and the one space
  separates the text from them without a hidden line or paragraph boundary.

  [test: U+2028 before a directive that a space and another directive follow in
  a title of a Wardley map] [test: a U+2028 before two directives that spaces
  separate, the text ends, in a title of a Wardley map]

- Where a U+2028 or U+2029 stands before the directives, a comment follows the
  last one, and the line right after the comment lines holds text, as a
  statement does: the comment region joins that line to the title (see
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
  The line stays as written through it, since mermaid.js reads it as a part of
  the title, and would draw what a statement there declares were a space or a
  line break in place of the character. A line of U+0085, U+180E, or a `;`
  outside a comment and a directive holds text too and declares nothing: it
  stays as written because mermaid.js rejects the text with a line break in
  place of the character.
- Where the text stands before the directives and a wide space stands between
  two of them, the line stays as written, whatever follows the last one.
- Where the text stands before the directives and a wide space stands after the
  last one, also after spaces or tabs, the line stays as written, whatever
  follows the character. A title with a directive inside its text stays as
  written too.

Where a comment follows the last directive, no U+2028 or U+2029 stands between
the text and the comment, the line meets the conditions above for directive
layouts, and neither of items 7 and 8 applies, a run of spaces and tabs before
each directive and before the comment is printed as one space (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves out the spaces
at the end of the line (item 1), as Prettier ends no line with whitespace.

Where a U+2028 or U+2029 stands inside the text of a title with no directive
before or inside the text, or the value holds directives only, and the line
meets the conditions above for directive layouts, the spaces and tabs at the end
of the line are left out first, and the line that is left decides how it is
printed. Item 6 splits it where that item says so. Otherwise the following lines
stay as written, apart from one space before a comment that touches a directive,
and items 3 and 5 do not apply to them:

[fixture: title/title-of-directives-only] [test: a U+2028 inside a title or
accessibility line that one directive ends]

- A line with a U+2028 or U+2029 inside the text, or a line of directives only
  that has a wide space and no U+2028 or U+2029 before the first directive, or a
  U+2028 or U+2029 before it and a comment after the last one, where spaces,
  tabs, or wide spaces stand after the first directive, outside the directives
  and the comment.

  [test: a U+2028 inside a title or accessibility line that two spaced
  directives end] [test: U+2028 before two spaced directives of a title or
  accessibility line] [test: a no-break space before two spaced directives of a
  title or accessibility line] [test: wide spaces after the first directive that
  ends a title or accessibility text with a U+2028] [test: wide spaces before
  and after a directive of a title or accessibility line of directives only]
  [test: a comment that touches the second of two spaced directives of a title
  or accessibility line]

- Any other line of directives only, where spaces or tabs stand between two
  directives, or between the last one and a comment, and no wide space stands
  after the first directive, outside the directives and the comment.

  [fixture: title/title-of-directives-only] [test: a wide space in the comment
  of a title or accessibility line of directives only]

In a line of directives only with no wide space, U+2028, or U+2029 before the
first directive and a wide space after it, outside the directives and the
comment, the line stays as written from that wide space on, apart from one space
before a comment that touches a directive. Where two or more spaces or tabs
follow `title` in such a line, one space is printed before each directive that
stands before that wide space, also where it touches the one before, and spaces
and tabs between the last of those directives and the wide space are one space.

[test: touching directives before a wide space of a title or accessibility line]
[test: spaces before a wide space after the directives of a title or
accessibility line] [test: spaces after a wide space between the directives of a
title or accessibility line] [test: a comment that touches a directive after a
wide space of a title or accessibility line] [test: one space after the keyword
before a wide space between the directives of a title or accessibility line]

In a line of directives only with a U+2028 or U+2029 before the first directive
and no comment, each run of whitespace that holds one of these characters is
printed as one space, the whitespace at the end of the line is left out, and the
other runs stay: `title`, a space, U+2028, `%%{x}%%`, two spaces, and `%%{y}%%`
is printed `title %%{x}%%`, two spaces, and `%%{y}%%`. mermaid.js draws no title
for such a line, so a space in the place of the character draws the same.

[test: U+2028 before two spaced directives of a title or accessibility line]

The other items print every other line as they print a line of any other text,
so each run of spaces and tabs before a directive, the one after the keyword
included, is one space.

[fixture: title/title-of-directives-only]

Where no U+2028 or U+2029 stands in the line, a `;` inside its comment makes no
difference to it, so a line that holds one only there is printed under the items
above.

[fixture: title/title-directive-then-comment-with-semicolon] [fixture:
title/title-directives-with-semicolon-inside-and-in-the-next-comment]

A title that holds a `;` is printed as a title of the other diagram types is, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says:
`title A   B;` is printed `title A B;`. A U+2028 inside the `title` of a Wardley
map stays as written: leaving it out changes the drawing, and replacing it with
a space changes the name of the text in the accessibility tree, in every version
that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: Wardley: a U+2028 inside the title]

Where the text of a title starts with a directive, or with directives that touch
one another, after the one space or tab that follows the keyword, and the rest
of the line holds no directive, comment, `;`, wide space, U+2028, or U+2029, and
the line meets the conditions above for directive layouts, the spaces and tabs
between the directives and the rest of the text are printed as one space, and
the spaces and tabs at the end of the line are left out: `title %%{x}%%  T  ` is
printed `title %%{x}%% T`, and `title %%{x}%%%%{y}%%  T  ` is printed
`title %%{x}%% %%{y}%% T`. A directive is a block comment between the keyword
and the text, and Prettier prints one space on each side of a block comment
between two things: it prints `x = a/* c */+b` as `x = a /* c */ + b;`.
mermaid.js removes the directives before it reads the text, and it draws the
title without the whitespace at its start (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: title/title-directives-end-blanks-dropped] [fixture:
title/title-directives-end-tabs-dropped] [fixture:
title/title-directives-in-the-text-kept] [fixture:
title/title-directives-end-before-comment-line-and-empty-line] [fixture:
title/title-directives-then-comment] [fixture:
title/title-directives-end-at-the-end-of-the-text] [fixture:
wardley/title/title-trim] [test: a no-break space after the last directive of a
title of a Wardley map] [test: U+3000 after the last directive of a title of a
Wardley map] [test: U+2028 after the last directive of a title of a Wardley map]
[test: U+2029 after the last directive of a title of a Wardley map] [test: a
space and a no-break space after the last directive of a title of a Wardley map]
[test: a no-break space after the last of two directives of a title of a Wardley
map] [test: a no-break space before the directive that ends a title of a Wardley
map] [test: U+3000 before the directive that ends a title of a Wardley map]
[test: a space, a no-break space, and a space before the directive that ends a
title of a Wardley map] [test: a no-break space before two directives that touch
and end a title of a Wardley map] [test: a no-break space before a directive
that a comment touches in a title of a Wardley map] [test: U+2028 before the
directive that ends a title of a Wardley map] [test: U+2029 before the directive
that ends a title of a Wardley map] [test: a no-break space before a directive
that a space and another directive follow in a title of a Wardley map] [test:
U+3000 before a directive that a space and a comment follow in a title of a
Wardley map] [test: a tab and a no-break space after the last directive of a
title of a Wardley map] [test: U+3000 before a directive that a comment touches
in a title of a Wardley map] [test: U+3000 before two directives that touch and
end a title of a Wardley map] [test: U+3000 before a directive that a space and
another directive follow in a title of a Wardley map] [test: a no-break space
before a directive that a space and a comment follow in a title of a Wardley
map] [test: a no-break space between two directives that end a title of a
Wardley map] [test: U+3000 between two directives that end a title of a Wardley
map] [test: a no-break space between two directives, spaces after the last, in a
title of a Wardley map] [test: U+3000 between two directives, spaces after the
last, in a title of a Wardley map] [test: U+2028 before two directives that
touch and end a title of a Wardley map] [test: U+2029 before two directives that
touch and end a title of a Wardley map] [test: U+2028 before the last directive,
a space and a tab after it, in a title of a Wardley map] [test: U+2029 before
the last directive, a space and a tab after it, in a title of a Wardley map]
[test: U+2028 before a directive that a space and another directive follow in a
title of a Wardley map] [test: U+2029 before a directive that a space and
another directive follow in a title of a Wardley map] [test: U+2028 between two
directives that end a title of a Wardley map] [test: U+2029 between two
directives that end a title of a Wardley map] [test: U+2028 between two
directives, spaces after the last, in a title of a Wardley map] [test: U+2029
between two directives, spaces after the last, in a title of a Wardley map]
[test: a space, a tab, and a no-break space after the last directive of a title
of a Wardley map] [test: a space, a tab, and U+3000 after the last directive of
a title of a Wardley map] [test: a space, a tab, and U+2028 after the last
directive of a title of a Wardley map] [test: a space, a tab, and U+2029 after
the last directive of a title of a Wardley map] [test: a semicolon before the
directive of a title of a Wardley map, spaces after it] [test: a semicolon and
spaces before the directive that ends a title of a Wardley map] [test: a
semicolon after the last directive of a title of a Wardley map, spaces around
it] [test: a semicolon before the directive of a title of a Wardley map, a tab
after it] [test: a semicolon and a no-break space before the directive of a
title of a Wardley map, spaces after it] [test: a semicolon and a no-break space
before the directive that ends a title of a Wardley map] [test: a semicolon
touching the last directive of a title of a Wardley map] [test: U+000B before
the directive that ends a title of a Wardley map] [test: U+000C before the
directive that ends a title of a Wardley map] [test: U+1680 before the directive
that ends a title of a Wardley map] [test: U+2000 before the directive that ends
a title of a Wardley map] [test: U+2001 before the directive that ends a title
of a Wardley map] [test: U+2002 before the directive that ends a title of a
Wardley map] [test: U+2003 before the directive that ends a title of a Wardley
map] [test: U+2004 before the directive that ends a title of a Wardley map]
[test: U+2005 before the directive that ends a title of a Wardley map] [test:
U+2006 before the directive that ends a title of a Wardley map] [test: U+2007
before the directive that ends a title of a Wardley map] [test: U+2008 before
the directive that ends a title of a Wardley map] [test: U+2009 before the
directive that ends a title of a Wardley map] [test: U+200A before the directive
that ends a title of a Wardley map] [test: U+202F before the directive that ends
a title of a Wardley map] [test: U+205F before the directive that ends a title
of a Wardley map] [test: U+FEFF before the directive that ends a title of a
Wardley map] [test: U+000B before two directives that touch and end a title of a
Wardley map] [test: U+000B before a directive that a comment touches in a title
of a Wardley map] [test: U+000B between two directives that end a title of a
Wardley map] [test: U+000B after the last directive of a title of a Wardley map]
[test: a semicolon and U+000B before the directive that ends a title of a
Wardley map] [test: U+000C before two directives that touch and end a title of a
Wardley map] [test: U+000C before a directive that a comment touches in a title
of a Wardley map] [test: U+000C between two directives that end a title of a
Wardley map] [test: U+000C after the last directive of a title of a Wardley map]
[test: a semicolon and U+000C before the directive that ends a title of a
Wardley map] [test: U+1680 before two directives that touch and end a title of a
Wardley map] [test: U+1680 before a directive that a comment touches in a title
of a Wardley map] [test: U+1680 between two directives that end a title of a
Wardley map] [test: U+1680 after the last directive of a title of a Wardley map]
[test: a semicolon and U+1680 before the directive that ends a title of a
Wardley map] [test: U+2000 before two directives that touch and end a title of a
Wardley map] [test: U+2000 before a directive that a comment touches in a title
of a Wardley map] [test: U+2000 between two directives that end a title of a
Wardley map] [test: U+2000 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2000 before the directive that ends a title of a
Wardley map] [test: U+2001 before two directives that touch and end a title of a
Wardley map] [test: U+2001 before a directive that a comment touches in a title
of a Wardley map] [test: U+2001 between two directives that end a title of a
Wardley map] [test: U+2001 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2001 before the directive that ends a title of a
Wardley map] [test: U+2002 before two directives that touch and end a title of a
Wardley map] [test: U+2002 before a directive that a comment touches in a title
of a Wardley map] [test: U+2002 between two directives that end a title of a
Wardley map] [test: U+2002 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2002 before the directive that ends a title of a
Wardley map] [test: U+2003 before two directives that touch and end a title of a
Wardley map] [test: U+2003 before a directive that a comment touches in a title
of a Wardley map] [test: U+2003 between two directives that end a title of a
Wardley map] [test: U+2003 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2003 before the directive that ends a title of a
Wardley map] [test: U+2004 before two directives that touch and end a title of a
Wardley map] [test: U+2004 before a directive that a comment touches in a title
of a Wardley map] [test: U+2004 between two directives that end a title of a
Wardley map] [test: U+2004 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2004 before the directive that ends a title of a
Wardley map] [test: U+2005 before two directives that touch and end a title of a
Wardley map] [test: U+2005 before a directive that a comment touches in a title
of a Wardley map] [test: U+2005 between two directives that end a title of a
Wardley map] [test: U+2005 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2005 before the directive that ends a title of a
Wardley map] [test: U+2006 before two directives that touch and end a title of a
Wardley map] [test: U+2006 before a directive that a comment touches in a title
of a Wardley map] [test: U+2006 between two directives that end a title of a
Wardley map] [test: U+2006 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2006 before the directive that ends a title of a
Wardley map] [test: U+2007 before two directives that touch and end a title of a
Wardley map] [test: U+2007 before a directive that a comment touches in a title
of a Wardley map] [test: U+2007 between two directives that end a title of a
Wardley map] [test: U+2007 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2007 before the directive that ends a title of a
Wardley map] [test: U+2008 before two directives that touch and end a title of a
Wardley map] [test: U+2008 before a directive that a comment touches in a title
of a Wardley map] [test: U+2008 between two directives that end a title of a
Wardley map] [test: U+2008 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2008 before the directive that ends a title of a
Wardley map] [test: U+2009 before two directives that touch and end a title of a
Wardley map] [test: U+2009 before a directive that a comment touches in a title
of a Wardley map] [test: U+2009 between two directives that end a title of a
Wardley map] [test: U+2009 after the last directive of a title of a Wardley map]
[test: a semicolon and U+2009 before the directive that ends a title of a
Wardley map] [test: U+200A before two directives that touch and end a title of a
Wardley map] [test: U+200A before a directive that a comment touches in a title
of a Wardley map] [test: U+200A between two directives that end a title of a
Wardley map] [test: U+200A after the last directive of a title of a Wardley map]
[test: a semicolon and U+200A before the directive that ends a title of a
Wardley map] [test: U+202F before two directives that touch and end a title of a
Wardley map] [test: U+202F before a directive that a comment touches in a title
of a Wardley map] [test: U+202F between two directives that end a title of a
Wardley map] [test: U+202F after the last directive of a title of a Wardley map]
[test: a semicolon and U+202F before the directive that ends a title of a
Wardley map] [test: U+205F before two directives that touch and end a title of a
Wardley map] [test: U+205F before a directive that a comment touches in a title
of a Wardley map] [test: U+205F between two directives that end a title of a
Wardley map] [test: U+205F after the last directive of a title of a Wardley map]
[test: a semicolon and U+205F before the directive that ends a title of a
Wardley map] [test: a semicolon and U+3000 before the directive that ends a
title of a Wardley map] [test: U+FEFF before two directives that touch and end a
title of a Wardley map] [test: U+FEFF before a directive that a comment touches
in a title of a Wardley map] [test: U+FEFF between two directives that end a
title of a Wardley map] [test: U+FEFF after the last directive of a title of a
Wardley map] [test: a semicolon and U+FEFF before the directive that ends a
title of a Wardley map] [test: a semicolon and U+2028 before the directive that
ends a title of a Wardley map] [test: a semicolon and U+2029 before the
directive that ends a title of a Wardley map] [test: a semicolon and a tab
before the directive that ends a title of a Wardley map] [test: a semicolon that
the line rule ignores and spaces before the directive that ends a title of a
Wardley map] [test: a semicolon that the line rule ignores before the directive
of a title of a Wardley map, spaces after it] [test: a semicolon before the
directive of a title of a Wardley map, a space and a comment after it] [test: a
semicolon and spaces before a directive that a comment touches in a title of a
Wardley map] [test: a comment that ends with a semicolon after the last
directive of a title of a Wardley map] [test: a comment that has a space before
its semicolon after the last directive of a title of a Wardley map] [test: a
comment that starts with a semicolon after the last directive of a title of a
Wardley map] [test: a semicolon inside the directive that ends a title, spaces
after it, of a Wardley map] [test: a semicolon inside the directive that ends a
title, spaces and a comment after it, of a Wardley map] [test: a semicolon
inside the directive that ends a title, a space and a comment after it, of a
Wardley map] [test: a semicolon inside the last of two directives that end a
title, spaces after it, of a Wardley map] [test: a semicolon inside the first of
two directives that end a title, spaces between them, of a Wardley map] [test: a
semicolon inside the first of two directives that end a title, a space between
them, of a Wardley map] [test: a semicolon inside the only directive that ends a
title, spaces before it, of a Wardley map] [test: a semicolon inside the last of
two directives that end a title, spaces before both, of a Wardley map] [test: a
semicolon inside a directive that a comment touches in a title, spaces before
the directive, of a Wardley map] [test: a semicolon inside the first of two
directives that touch in a title, spaces before them, of a Wardley map] [test: a
semicolon inside the directive that ends a title, a no-break space before it, of
a Wardley map] [test: a semicolon inside the directive that ends a title, U+2028
before it, of a Wardley map] [test: a semicolon in the text, two directives with
spaces between them, a title, of a Wardley map] [test: a semicolon in the text,
two directives with a space between them, a title, of a Wardley map] [test: a
semicolon and a space before two directives with spaces between them, a title,
of a Wardley map] [test: a semicolon in the text, two directives with a tab
between them, a title, of a Wardley map] [test: a semicolon in the text, two
directives that touch, spaces before them, a title, of a Wardley map] [test: a
semicolon that touches two directives in a title, of a Wardley map] [test: a
semicolon that touches the second of two directives in a title, of a Wardley
map] [test: a semicolon that touches the first of two directives in a title, of
a Wardley map] [test: a semicolon between two directives in a title, spaces
around it, of a Wardley map] [test: a semicolon touching the last of two
directives in a title, of a Wardley map] [test: a semicolon after the last of
two directives in a title, spaces around it and a comment after it, of a Wardley
map] [test: a second semicolon touching the semicolon that the line rule
ignores, spaces and a directive after them, in a title of a Wardley map] [test:
a second semicolon touching the semicolon that the line rule ignores, a
directive and spaces after them, in a title of a Wardley map] [test: a second
semicolon touching the semicolon that the line rule ignores, a directive
touching them, in a title of a Wardley map] [test: a second semicolon touching
the semicolon that the line rule ignores, a directive that a comment touches, in
a title of a Wardley map] [test: a second semicolon touching the semicolon that
the line rule ignores, a directive and a space and a comment, in a title of a
Wardley map] [test: spaces and a second semicolon after the semicolon that the
line rule ignores, a directive after them, in a title of a Wardley map] [test: a
space and a second semicolon after the semicolon that the line rule ignores, a
directive after them, in a title of a Wardley map] [test: a tab and a second
semicolon after the semicolon that the line rule ignores, a directive after
them, in a title of a Wardley map] [test: a no-break space and a second
semicolon after the semicolon that the line rule ignores, a directive after
them, in a title of a Wardley map] [test: a second semicolon touching the
semicolon that the line rule ignores, a no-break space and a directive after
them, in a title of a Wardley map] [test: a second semicolon touching the
semicolon that the line rule ignores, U+2028 and a directive after them, in a
title of a Wardley map] [test: two semicolons after the semicolon that the line
rule ignores, a directive after them, in a title of a Wardley map] [test: U+2028
and a directive after the semicolon that the line rule ignores, in a title of a
Wardley map] [test: U+2029 and a directive after the semicolon that the line
rule ignores, in a title of a Wardley map] [test: U+2028, a directive and spaces
after the semicolon that the line rule ignores, in a title of a Wardley map]
[test: two semicolons that the line rule does not ignore, spaces and a directive
after them, in a title of a Wardley map] [test: text and a semicolon after the
semicolon that the line rule does not ignore, spaces and a directive after them,
in a title of a Wardley map] [test: a tab and a directive after the semicolon
that the line rule ignores, in a title of a Wardley map] [test: a no-break space
and a directive after the semicolon that the line rule ignores, in a title of a
Wardley map] [test: spaces and a directive that a comment touches after the
semicolon that the line rule ignores, in a title of a Wardley map] [test: spaces
and two directives with spaces between them after the semicolon that the line
rule ignores, in a title of a Wardley map] [test: a semicolon at the end of a
title with whitespace around its text, of a Wardley map] [test: a semicolon in
the text of a title, spaces and a directive after it, of a Wardley map] [test:
spaces around a semicolon in the text of a title, a directive after it, of a
Wardley map] [test: U+000B between two directives, spaces after the last, in a
title of a Wardley map] [test: U+000B after the last directive and spaces of a
title of a Wardley map] [test: U+000C between two directives, spaces after the
last, in a title of a Wardley map] [test: U+000C after the last directive and
spaces of a title of a Wardley map] [test: a no-break space after the last
directive and spaces of a title of a Wardley map] [test: U+1680 between two
directives, spaces after the last, in a title of a Wardley map] [test: U+1680
after the last directive and spaces of a title of a Wardley map] [test: U+2000
between two directives, spaces after the last, in a title of a Wardley map]
[test: U+2000 after the last directive and spaces of a title of a Wardley map]
[test: U+2001 between two directives, spaces after the last, in a title of a
Wardley map] [test: U+2001 after the last directive and spaces of a title of a
Wardley map] [test: U+2002 between two directives, spaces after the last, in a
title of a Wardley map] [test: U+2002 after the last directive and spaces of a
title of a Wardley map] [test: U+2003 between two directives, spaces after the
last, in a title of a Wardley map] [test: U+2003 after the last directive and
spaces of a title of a Wardley map] [test: U+2004 between two directives, spaces
after the last, in a title of a Wardley map] [test: U+2004 after the last
directive and spaces of a title of a Wardley map] [test: U+2005 between two
directives, spaces after the last, in a title of a Wardley map] [test: U+2005
after the last directive and spaces of a title of a Wardley map] [test: U+2006
between two directives, spaces after the last, in a title of a Wardley map]
[test: U+2006 after the last directive and spaces of a title of a Wardley map]
[test: U+2007 between two directives, spaces after the last, in a title of a
Wardley map] [test: U+2007 after the last directive and spaces of a title of a
Wardley map] [test: U+2008 between two directives, spaces after the last, in a
title of a Wardley map] [test: U+2008 after the last directive and spaces of a
title of a Wardley map] [test: U+2009 between two directives, spaces after the
last, in a title of a Wardley map] [test: U+2009 after the last directive and
spaces of a title of a Wardley map] [test: U+200A between two directives, spaces
after the last, in a title of a Wardley map] [test: U+200A after the last
directive and spaces of a title of a Wardley map] [test: U+202F between two
directives, spaces after the last, in a title of a Wardley map] [test: U+202F
after the last directive and spaces of a title of a Wardley map] [test: U+205F
between two directives, spaces after the last, in a title of a Wardley map]
[test: U+205F after the last directive and spaces of a title of a Wardley map]
[test: U+3000 after the last directive and spaces of a title of a Wardley map]
[test: U+FEFF between two directives, spaces after the last, in a title of a
Wardley map] [test: U+FEFF after the last directive and spaces of a title of a
Wardley map] [test: U+2028 after the last directive and spaces of a title of a
Wardley map] [test: U+2029 after the last directive and spaces of a title of a
Wardley map] [test: a no-break space between two directives, a comment touching
the last, in a title of a Wardley map] [test: a no-break space between two
directives, a space and a comment after the last, in a title of a Wardley map]
[test: a no-break space between two directives, spaces and a comment after the
last, in a title of a Wardley map] [test: a no-break space after the last
directive, a comment touching it, in a title of a Wardley map] [test: a no-break
space after the last directive, spaces and a comment after it, in a title of a
Wardley map] [test: a no-break space after the last directive and spaces, spaces
and a comment after it, in a title of a Wardley map] [test: a no-break space
after the last directive and a tab, spaces and a comment after it, in a title of
a Wardley map] [test: U+2003 between two directives, a comment touching the
last, in a title of a Wardley map] [test: U+2003 between two directives, a space
and a comment after the last, in a title of a Wardley map] [test: U+2003 between
two directives, spaces and a comment after the last, in a title of a Wardley
map] [test: U+2003 after the last directive, a comment touching it, in a title
of a Wardley map] [test: U+2003 after the last directive, spaces and a comment
after it, in a title of a Wardley map] [test: U+2003 after the last directive
and spaces, spaces and a comment after it, in a title of a Wardley map] [test:
U+2003 after the last directive and a tab, spaces and a comment after it, in a
title of a Wardley map] [test: a semicolon in the text, a no-break space between
two directives, in a title of a Wardley map] [test: a semicolon in the text, a
no-break space after the last directive, in a title of a Wardley map] [test: a
semicolon inside the directive, a no-break space after it, in a title of a
Wardley map] [test: U+000B before the first of two directives that a space
separates, in a title of a Wardley map] [test: U+000B before the first of two
directives that spaces separate, in a title of a Wardley map] [test: U+000B
before a directive that spaces and a comment follow in a title of a Wardley map]
[test: U+000C before the first of two directives that a space separates, in a
title of a Wardley map] [test: U+000C before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+000C before a directive
that spaces and a comment follow in a title of a Wardley map] [test: a no-break
space before the first of two directives that spaces separate, in a title of a
Wardley map] [test: U+1680 before the first of two directives that a space
separates, in a title of a Wardley map] [test: U+1680 before the first of two
directives that spaces separate, in a title of a Wardley map] [test: U+1680
before a directive that spaces and a comment follow in a title of a Wardley map]
[test: U+2000 before the first of two directives that a space separates, in a
title of a Wardley map] [test: U+2000 before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+2000 before a directive
that spaces and a comment follow in a title of a Wardley map] [test: U+2001
before the first of two directives that a space separates, in a title of a
Wardley map] [test: U+2001 before the first of two directives that spaces
separate, in a title of a Wardley map] [test: U+2001 before a directive that
spaces and a comment follow in a title of a Wardley map] [test: U+2002 before
the first of two directives that a space separates, in a title of a Wardley map]
[test: U+2002 before the first of two directives that spaces separate, in a
title of a Wardley map] [test: U+2002 before a directive that spaces and a
comment follow in a title of a Wardley map] [test: U+2003 before the first of
two directives that a space separates, in a title of a Wardley map] [test:
U+2003 before the first of two directives that spaces separate, in a title of a
Wardley map] [test: U+2003 before a directive that spaces and a comment follow
in a title of a Wardley map] [test: U+2004 before the first of two directives
that a space separates, in a title of a Wardley map] [test: U+2004 before the
first of two directives that spaces separate, in a title of a Wardley map]
[test: U+2004 before a directive that spaces and a comment follow in a title of
a Wardley map] [test: U+2005 before the first of two directives that a space
separates, in a title of a Wardley map] [test: U+2005 before the first of two
directives that spaces separate, in a title of a Wardley map] [test: U+2005
before a directive that spaces and a comment follow in a title of a Wardley map]
[test: U+2006 before the first of two directives that a space separates, in a
title of a Wardley map] [test: U+2006 before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+2006 before a directive
that spaces and a comment follow in a title of a Wardley map] [test: U+2007
before the first of two directives that a space separates, in a title of a
Wardley map] [test: U+2007 before the first of two directives that spaces
separate, in a title of a Wardley map] [test: U+2007 before a directive that
spaces and a comment follow in a title of a Wardley map] [test: U+2008 before
the first of two directives that a space separates, in a title of a Wardley map]
[test: U+2008 before the first of two directives that spaces separate, in a
title of a Wardley map] [test: U+2008 before a directive that spaces and a
comment follow in a title of a Wardley map] [test: U+2009 before the first of
two directives that a space separates, in a title of a Wardley map] [test:
U+2009 before the first of two directives that spaces separate, in a title of a
Wardley map] [test: U+2009 before a directive that spaces and a comment follow
in a title of a Wardley map] [test: U+200A before the first of two directives
that a space separates, in a title of a Wardley map] [test: U+200A before the
first of two directives that spaces separate, in a title of a Wardley map]
[test: U+200A before a directive that spaces and a comment follow in a title of
a Wardley map] [test: U+202F before the first of two directives that a space
separates, in a title of a Wardley map] [test: U+202F before the first of two
directives that spaces separate, in a title of a Wardley map] [test: U+202F
before a directive that spaces and a comment follow in a title of a Wardley map]
[test: U+205F before the first of two directives that a space separates, in a
title of a Wardley map] [test: U+205F before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+205F before a directive
that spaces and a comment follow in a title of a Wardley map] [test: U+3000
before the first of two directives that spaces separate, in a title of a Wardley
map] [test: U+FEFF before the first of two directives that a space separates, in
a title of a Wardley map] [test: U+FEFF before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+FEFF before a directive
that spaces and a comment follow in a title of a Wardley map] [test: a run
before the directive after a U+2028 inside the text of a title of a Wardley map]
[test: spaces after the directive after a U+2028 inside the text of a title of a
Wardley map] [test: spaces after the directive after a U+2029 inside the text of
a title of a Wardley map] [test: spaces between two directives after a U+2028
inside the text of a title of a Wardley map] [test: a tab after the directive
after a U+2028 inside the text of a title of a Wardley map] [test: a run before
two directives that touch after a U+2028 inside the text of a title of a Wardley
map] [test: spaces after the last semicolon of a title, no directive, of a
Wardley map] [test: a tab after the last semicolon of a title, no directive, of
a Wardley map] [test: released output that the document does not state: a
no-break space after the last semicolon of a title, no directive, of a Wardley
map] [test: spaces after the semicolon that the line rule ignores, no directive,
in a title of a Wardley map] [test: a tab after the semicolon that the line rule
ignores, no directive, in a title of a Wardley map] [test: a semicolon inside a
comment after the text of a title, no directive, of a Wardley map] [test: spaces
after a semicolon inside a comment after the text of a title, no directive, of a
Wardley map] [test: U+000B and spaces before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+000C and spaces before
the first of two directives that spaces separate, in a title of a Wardley map]
[test: a no-break space and spaces before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+1680 and spaces before
the first of two directives that spaces separate, in a title of a Wardley map]
[test: U+2000 and spaces before the first of two directives that spaces
separate, in a title of a Wardley map] [test: U+2001 and spaces before the first
of two directives that spaces separate, in a title of a Wardley map] [test:
U+2002 and spaces before the first of two directives that spaces separate, in a
title of a Wardley map] [test: U+2003 and spaces before the first of two
directives that spaces separate, in a title of a Wardley map] [test: U+2004 and
spaces before the first of two directives that spaces separate, in a title of a
Wardley map] [test: U+2005 and spaces before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+2006 and spaces before
the first of two directives that spaces separate, in a title of a Wardley map]
[test: U+2007 and spaces before the first of two directives that spaces
separate, in a title of a Wardley map] [test: U+2008 and spaces before the first
of two directives that spaces separate, in a title of a Wardley map] [test:
U+2009 and spaces before the first of two directives that spaces separate, in a
title of a Wardley map] [test: U+200A and spaces before the first of two
directives that spaces separate, in a title of a Wardley map] [test: U+202F and
spaces before the first of two directives that spaces separate, in a title of a
Wardley map] [test: U+205F and spaces before the first of two directives that
spaces separate, in a title of a Wardley map] [test: U+3000 and spaces before
the first of two directives that spaces separate, in a title of a Wardley map]
[test: U+FEFF and spaces before the first of two directives that spaces
separate, in a title of a Wardley map] [test: a no-break space and a tab before
the first of two directives that a space separates, in a title of a Wardley map]
[test: a no-break space before the first of two directives that a tab separates,
in a title of a Wardley map] [test: U+2003 and a tab before the first of two
directives that a space separates, in a title of a Wardley map] [test: U+2003
before the first of two directives that a tab separates, in a title of a Wardley
map] [test: U+2028 before the first of two directives that a tab separates, in a
title of a Wardley map] [test: U+2029 before the first of two directives that a
tab separates, in a title of a Wardley map] [test: a U+2028 inside the directive
that ends a title, spaces before it, of a Wardley map] [test: a U+2028 inside
the directive that ends a title, spaces after it, of a Wardley map] [test: a
U+2029 inside the directive that ends a title, spaces before it, of a Wardley
map] [test: a U+2029 inside the directive that ends a title, spaces after it, of
a Wardley map] [test: a line break inside the directive that ends a title,
spaces before it, of a Wardley map] [test: a line break inside the directive
that ends a title, spaces after it, of a Wardley map] [test: a U+2028 inside the
first of two directives that spaces separate, in a title of a Wardley map]
[test: a U+2028 inside the last of two directives, spaces before both, in a
title of a Wardley map] [test: a U+2028 inside the first of two directives that
touch, spaces before them, in a title of a Wardley map] [test: a U+2028 inside
the directive that ends a title, a no-break space before it, of a Wardley map]
[test: a U+2028 inside a directive that a comment touches in a title, spaces
before it, of a Wardley map] [test: a U+2028 inside a directive that spaces and
a comment follow in a title, of a Wardley map] [test: a line break inside the
first of two directives that spaces separate, in a title of a Wardley map]
[test: a line break inside the last of two directives, spaces before both, in a
title of a Wardley map] [test: a line break inside the first of two directives
that touch, spaces before them, in a title of a Wardley map] [test: a line break
inside the directive that ends a title, a no-break space before it, of a Wardley
map] [test: a line break inside a directive that a comment touches in a title,
spaces before it, of a Wardley map] [test: a line break inside a directive that
spaces and a comment follow in a title, of a Wardley map] [test: a tab between
the keyword and the directive of a title of directives only of a Wardley map]
[test: spaces between the keyword and the directive of a title of directives
only of a Wardley map] [test: spaces after the directive of a title of
directives only of a Wardley map] [test: spaces on both sides of the directive
of a title of directives only of a Wardley map] [test: two directives that
spaces separate, a title of directives only of a Wardley map] [test: two
directives that touch, spaces before them, a title of directives only of a
Wardley map] [test: a comment that touches the directive of a title of
directives only of a Wardley map] [test: a space and a comment after the
directive of a title of directives only of a Wardley map] [test: released output
that the document does not state: U+000B after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+000B between the last semicolon of a title and a comment, no directive,
of a Wardley map] [test: released output that the document does not state:
U+000C after the last semicolon of a title, no directive, of a Wardley map]
[test: released output that the document does not state: U+000C between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: a no-break space between the
last semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: U+1680 after the last
semicolon of a title, no directive, of a Wardley map] [test: released output
that the document does not state: U+1680 between the last semicolon of a title
and a comment, no directive, of a Wardley map] [test: released output that the
document does not state: U+2000 after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2000 between the last semicolon of a title and a comment, no directive,
of a Wardley map] [test: released output that the document does not state:
U+2001 after the last semicolon of a title, no directive, of a Wardley map]
[test: released output that the document does not state: U+2001 between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: U+2002 after the last
semicolon of a title, no directive, of a Wardley map] [test: released output
that the document does not state: U+2002 between the last semicolon of a title
and a comment, no directive, of a Wardley map] [test: released output that the
document does not state: U+2003 after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2003 between the last semicolon of a title and a comment, no directive,
of a Wardley map] [test: released output that the document does not state:
U+2004 after the last semicolon of a title, no directive, of a Wardley map]
[test: released output that the document does not state: U+2004 between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: U+2005 after the last
semicolon of a title, no directive, of a Wardley map] [test: released output
that the document does not state: U+2005 between the last semicolon of a title
and a comment, no directive, of a Wardley map] [test: released output that the
document does not state: U+2006 after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2006 between the last semicolon of a title and a comment, no directive,
of a Wardley map] [test: released output that the document does not state:
U+2007 after the last semicolon of a title, no directive, of a Wardley map]
[test: released output that the document does not state: U+2007 between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: U+2008 after the last
semicolon of a title, no directive, of a Wardley map] [test: released output
that the document does not state: U+2008 between the last semicolon of a title
and a comment, no directive, of a Wardley map] [test: released output that the
document does not state: U+2009 after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2009 between the last semicolon of a title and a comment, no directive,
of a Wardley map] [test: released output that the document does not state:
U+200A after the last semicolon of a title, no directive, of a Wardley map]
[test: released output that the document does not state: U+200A between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: U+202F after the last
semicolon of a title, no directive, of a Wardley map] [test: released output
that the document does not state: U+202F between the last semicolon of a title
and a comment, no directive, of a Wardley map] [test: released output that the
document does not state: U+205F after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+205F between the last semicolon of a title and a comment, no directive,
of a Wardley map] [test: released output that the document does not state:
U+3000 after the last semicolon of a title, no directive, of a Wardley map]
[test: released output that the document does not state: U+3000 between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: U+FEFF after the last
semicolon of a title, no directive, of a Wardley map] [test: released output
that the document does not state: U+FEFF between the last semicolon of a title
and a comment, no directive, of a Wardley map] [test: released output that the
document does not state: U+2028 after the last semicolon of a title, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2029 after the last semicolon of a title, no directive, of a Wardley
map] [test: released output that the document does not state: spaces between the
last semicolon of a title and a comment, no directive, of a Wardley map] [test:
released output that the document does not state: a tab between the last
semicolon of a title and a comment, no directive, of a Wardley map] [test: a
wide space before two directives that spaces separate, one space before the
first directive, in a title of a Wardley map] [test: a wide space before two
directives that spaces separate, a run of spaces before the first directive, in
a title of a Wardley map] [test: a wide space before two directives that spaces
separate, a tab before the first directive, in a title of a Wardley map] [test:
a wide space before two directives that spaces separate, U+2028 before the first
directive, in a title of a Wardley map] [test: a wide space before two
directives that spaces separate, U+2029 before the first directive, in a title
of a Wardley map] [test: a wide space before two directives that spaces
separate, a no-break space between the two directives, in a title of a Wardley
map] [test: a wide space before two directives that spaces separate, U+2028
between the two directives, in a title of a Wardley map] [test: a wide space
before two directives that spaces separate, U+2029 between the two directives,
in a title of a Wardley map] [test: a wide space before two directives that
spaces separate, the first directive holds a line break inside, in a title of a
Wardley map] [test: a wide space before two directives that spaces separate, the
last directive holds a line break inside, in a title of a Wardley map] [test: a
wide space before two directives that spaces separate, the first directive holds
a `;` inside, in a title of a Wardley map] [test: a wide space before two
directives that spaces separate, the last directive holds a `;` inside, in a
title of a Wardley map] [test: a wide space before two directives that spaces
separate, the first directive holds a U+2028 inside, in a title of a Wardley
map] [test: a wide space before two directives that spaces separate, the last
directive holds a U+2028 inside, in a title of a Wardley map] [test: a wide
space before two directives that spaces separate, a comment touching the last
directive, in a title of a Wardley map] [test: a wide space before two
directives that spaces separate, a value of directives only, in a title of a
Wardley map] [test: a wide space before a directive that spaces and a comment
follow, one space before the first directive, in a title of a Wardley map]
[test: a wide space before a directive that spaces and a comment follow, a run
of spaces before the first directive, in a title of a Wardley map] [test: a wide
space before a directive that spaces and a comment follow, a tab before the
first directive, in a title of a Wardley map] [test: a wide space before a
directive that spaces and a comment follow, one space after the last directive,
in a title of a Wardley map] [test: a wide space before a directive that spaces
and a comment follow, a tab after the last directive, in a title of a Wardley
map] [test: a wide space before a directive that spaces and a comment follow, a
no-break space after the last directive, in a title of a Wardley map] [test: a
wide space before a directive that spaces and a comment follow, the first
directive holds a line break inside, in a title of a Wardley map] [test: a wide
space before a directive that spaces and a comment follow, the first directive
holds a `;` inside, in a title of a Wardley map] [test: a wide space before a
directive that spaces and a comment follow, the first directive holds a U+2028
inside, in a title of a Wardley map] [test: a wide space before a directive that
spaces and a comment follow, a second directive touching the first, in a title
of a Wardley map] [test: a wide space before a directive that spaces and a
comment follow, a second directive after a space, in a title of a Wardley map]
[test: a wide space before a directive that spaces and a comment follow, a value
of directives only, in a title of a Wardley map] [test: a wide space before two
directives that touch and a comment that touches the last, in a title of a
Wardley map] [test: a wide space before two directives that touch and a comment
that touches the last, one space before the first directive, in a title of a
Wardley map] [test: a wide space before two directives that touch and a comment
that touches the last, a run of spaces before the first directive, in a title of
a Wardley map] [test: a wide space before two directives that touch and a
comment that touches the last, a tab before the first directive, in a title of a
Wardley map] [test: a wide space before two directives that touch and a comment
that touches the last, one space after the last directive, in a title of a
Wardley map] [test: a wide space before two directives that touch and a comment
that touches the last, a tab after the last directive, in a title of a Wardley
map] [test: a wide space before two directives that touch and a comment that
touches the last, a no-break space after the last directive, in a title of a
Wardley map] [test: a wide space before two directives that touch and a comment
that touches the last, the first directive holds a line break inside, in a title
of a Wardley map] [test: a wide space before two directives that touch and a
comment that touches the last, the last directive holds a line break inside, in
a title of a Wardley map] [test: a wide space before two directives that touch
and a comment that touches the last, the first directive holds a `;` inside, in
a title of a Wardley map] [test: a wide space before two directives that touch
and a comment that touches the last, the last directive holds a `;` inside, in a
title of a Wardley map] [test: a wide space before two directives that touch and
a comment that touches the last, the first directive holds a U+2028 inside, in a
title of a Wardley map] [test: a wide space before two directives that touch and
a comment that touches the last, the last directive holds a U+2028 inside, in a
title of a Wardley map] [test: a wide space before two directives that touch and
a comment that touches the last, a value of directives only, in a title of a
Wardley map] [test: a U+2028 before two directives that touch, one space before
the first directive, in a title of a Wardley map] [test: a U+2028 before two
directives that touch, a run of spaces before the first directive, in a title of
a Wardley map] [test: a U+2028 before two directives that touch, a tab before
the first directive, in a title of a Wardley map] [test: a U+2028 before two
directives that touch, one space after the last directive, in a title of a
Wardley map] [test: a U+2028 before two directives that touch, a run of spaces
after the last directive, in a title of a Wardley map] [test: a U+2028 before
two directives that touch, a tab after the last directive, in a title of a
Wardley map] [test: a U+2028 before two directives that touch, a no-break space
after the last directive, in a title of a Wardley map] [test: a U+2028 before
two directives that touch, U+2028 after the last directive, in a title of a
Wardley map] [test: a U+2028 before two directives that touch, U+2029 after the
last directive, in a title of a Wardley map] [test: a U+2028 before two
directives that touch, the first directive holds a line break inside, in a title
of a Wardley map] [test: a U+2028 before two directives that touch, the last
directive holds a line break inside, in a title of a Wardley map] [test: a
U+2028 before two directives that touch, the first directive holds a `;` inside,
in a title of a Wardley map] [test: a U+2028 before two directives that touch,
the last directive holds a `;` inside, in a title of a Wardley map] [test: a
U+2028 before two directives that touch, the first directive holds a U+2028
inside, in a title of a Wardley map] [test: a U+2028 before two directives that
touch, the last directive holds a U+2028 inside, in a title of a Wardley map]
[test: a U+2028 before two directives that touch, a value of directives only, in
a title of a Wardley map] [test: a U+2028 before a directive that spaces follow,
in a title of a Wardley map] [test: a U+2028 before a directive that spaces
follow, one space before the first directive, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces follow, a run of spaces before
the first directive, in a title of a Wardley map] [test: a U+2028 before a
directive that spaces follow, a tab before the first directive, in a title of a
Wardley map] [test: a U+2028 before a directive that spaces follow, U+2029
before the first directive, in a title of a Wardley map] [test: a U+2028 before
a directive that spaces follow, one space after the last directive, in a title
of a Wardley map] [test: a U+2028 before a directive that spaces follow, a tab
after the last directive, in a title of a Wardley map] [test: a U+2028 before a
directive that spaces follow, a no-break space after the last directive, in a
title of a Wardley map] [test: a U+2028 before a directive that spaces follow,
U+2028 after the last directive, in a title of a Wardley map] [test: a U+2028
before a directive that spaces follow, U+2029 after the last directive, in a
title of a Wardley map] [test: a U+2028 before a directive that spaces follow,
the first directive holds a line break inside, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces follow, the first directive holds
a `;` inside, in a title of a Wardley map] [test: a U+2028 before a directive
that spaces follow, the first directive holds a U+2028 inside, in a title of a
Wardley map] [test: a U+2028 before a directive that spaces follow, a second
directive after a space, in a title of a Wardley map] [test: a U+2028 before two
directives that spaces separate, a no-break space between the two directives, in
a title of a Wardley map] [test: a U+2028 before two directives that spaces
separate, U+2028 between the two directives, in a title of a Wardley map] [test:
a U+2028 before two directives that spaces separate, U+2029 between the two
directives, in a title of a Wardley map] [test: a U+2028 before two directives
that spaces separate, the first directive holds a line break inside, in a title
of a Wardley map] [test: a U+2028 before two directives that spaces separate,
the last directive holds a line break inside, in a title of a Wardley map]
[test: a U+2028 before two directives that spaces separate, the first directive
holds a `;` inside, in a title of a Wardley map] [test: a U+2028 before two
directives that spaces separate, the last directive holds a `;` inside, in a
title of a Wardley map] [test: a U+2028 before two directives that spaces
separate, the first directive holds a U+2028 inside, in a title of a Wardley
map] [test: a U+2028 before two directives that spaces separate, the last
directive holds a U+2028 inside, in a title of a Wardley map] [test: a directive
that holds a line break, spaces before it, one space before the first directive,
in a title of a Wardley map] [test: a directive that holds a line break, spaces
before it, a tab before the first directive, in a title of a Wardley map] [test:
a directive that holds a line break, spaces before it, U+2028 before the first
directive, in a title of a Wardley map] [test: a directive that holds a line
break, spaces before it, U+2029 before the first directive, in a title of a
Wardley map] [test: a directive that holds a line break, spaces before it, one
space after the last directive, in a title of a Wardley map] [test: a directive
that holds a line break, spaces before it, a tab after the last directive, in a
title of a Wardley map] [test: a directive that holds a line break, spaces
before it, a no-break space after the last directive, in a title of a Wardley
map] [test: a directive that holds a line break, spaces before it, U+2028 after
the last directive, in a title of a Wardley map] [test: a directive that holds a
line break, spaces before it, U+2029 after the last directive, in a title of a
Wardley map] [test: a directive that holds a line break, spaces before it, a
second directive after a space, in a title of a Wardley map] [test: a directive
that holds a line break, spaces before it, a value of directives only, in a
title of a Wardley map] [test: a directive that holds a U+2028, spaces before
it, one space before the first directive, in a title of a Wardley map] [test: a
directive that holds a U+2028, spaces before it, a tab before the first
directive, in a title of a Wardley map] [test: a directive that holds a U+2028,
spaces before it, U+2028 before the first directive, in a title of a Wardley
map] [test: a directive that holds a U+2028, spaces before it, U+2029 before the
first directive, in a title of a Wardley map] [test: a directive that holds a
U+2028, spaces before it, one space after the last directive, in a title of a
Wardley map] [test: a directive that holds a U+2028, spaces before it, a tab
after the last directive, in a title of a Wardley map] [test: a directive that
holds a U+2028, spaces before it, a no-break space after the last directive, in
a title of a Wardley map] [test: a directive that holds a U+2028, spaces before
it, U+2028 after the last directive, in a title of a Wardley map] [test: a
directive that holds a U+2028, spaces before it, U+2029 after the last
directive, in a title of a Wardley map] [test: a directive that holds a U+2028,
spaces before it, a second directive after a space, in a title of a Wardley map]
[test: a directive that holds a U+2028, spaces before it, a value of directives
only, in a title of a Wardley map] [test: a U+2028 inside the text, spaces
before the directive, one space before the first directive, in a title of a
Wardley map] [test: a U+2028 inside the text, spaces before the directive, a tab
before the first directive, in a title of a Wardley map] [test: a U+2028 inside
the text, spaces before the directive, a no-break space before the first
directive, in a title of a Wardley map] [test: a U+2028 inside the text, spaces
before the directive, U+2028 before the first directive, in a title of a Wardley
map] [test: a U+2028 inside the text, spaces before the directive, U+2029 before
the first directive, in a title of a Wardley map] [test: a U+2028 inside the
text, spaces before the directive, one space after the last directive, in a
title of a Wardley map] [test: a U+2028 inside the text, spaces before the
directive, a tab after the last directive, in a title of a Wardley map] [test: a
U+2028 inside the text, spaces before the directive, a no-break space after the
last directive, in a title of a Wardley map] [test: a U+2028 inside the text,
spaces before the directive, U+2028 after the last directive, in a title of a
Wardley map] [test: a U+2028 inside the text, spaces before the directive,
U+2029 after the last directive, in a title of a Wardley map] [test: a U+2028
inside the text, spaces before the directive, the first directive holds a line
break inside, in a title of a Wardley map] [test: a U+2028 inside the text,
spaces before the directive, the first directive holds a `;` inside, in a title
of a Wardley map] [test: a U+2028 inside the text, spaces before the directive,
the first directive holds a U+2028 inside, in a title of a Wardley map] [test: a
U+2028 inside the text, spaces before the directive, a second directive touching
the first, in a title of a Wardley map] [test: a U+2028 inside the text, spaces
before the directive, a second directive after a space, in a title of a Wardley
map] [test: a U+2028 inside the text, spaces before the directive, a comment
touching the last directive, in a title of a Wardley map] [test: a U+2028 inside
the text, spaces before the directive, a value of directives only, in a title of
a Wardley map] [test: a value of directives only, spaces after the directive, a
tab before the first directive, in a title of a Wardley map] [test: a value of
directives only, spaces after the directive, one space after the last directive,
in a title of a Wardley map] [test: a value of directives only, spaces after the
directive, a tab after the last directive, in a title of a Wardley map] [test: a
value of directives only, spaces after the directive, a no-break space after the
last directive, in a title of a Wardley map] [test: a value of directives only,
spaces after the directive, U+2028 after the last directive, in a title of a
Wardley map] [test: a value of directives only, spaces after the directive,
U+2029 after the last directive, in a title of a Wardley map] [test: a value of
directives only, spaces after the directive, the first directive holds a line
break inside, in a title of a Wardley map] [test: a value of directives only,
spaces after the directive, the first directive holds a `;` inside, in a title
of a Wardley map] [test: a value of directives only, spaces after the directive,
the first directive holds a U+2028 inside, in a title of a Wardley map] [test: a
value of directives only, spaces after the directive, a second directive
touching the first, in a title of a Wardley map] [test: a value of directives
only, spaces after the directive, a second directive after a space, in a title
of a Wardley map] [test: a directive inside the text, spaces before and after
the last directive, in a title of a Wardley map] [test: a directive inside the
text, spaces before and after the last directive, one space before the first
directive, in a title of a Wardley map] [test: a directive inside the text,
spaces before and after the last directive, a tab before the first directive, in
a title of a Wardley map] [test: a directive inside the text, spaces before and
after the last directive, a no-break space before the first directive, in a
title of a Wardley map] [test: a directive inside the text, spaces before and
after the last directive, U+2028 before the first directive, in a title of a
Wardley map] [test: a directive inside the text, spaces before and after the
last directive, U+2029 before the first directive, in a title of a Wardley map]
[test: a directive inside the text, spaces before and after the last directive,
one space after the last directive, in a title of a Wardley map] [test: a
directive inside the text, spaces before and after the last directive, a tab
after the last directive, in a title of a Wardley map] [test: a directive inside
the text, spaces before and after the last directive, a no-break space after the
last directive, in a title of a Wardley map] [test: a directive inside the text,
spaces before and after the last directive, U+2028 after the last directive, in
a title of a Wardley map] [test: a directive inside the text, spaces before and
after the last directive, U+2029 after the last directive, in a title of a
Wardley map] [test: a directive inside the text, spaces before and after the
last directive, the first directive holds a line break inside, in a title of a
Wardley map] [test: a directive inside the text, spaces before and after the
last directive, the first directive holds a `;` inside, in a title of a Wardley
map] [test: a directive inside the text, spaces before and after the last
directive, the first directive holds a U+2028 inside, in a title of a Wardley
map] [test: a directive inside the text, spaces before and after the last
directive, a second directive touching the first, in a title of a Wardley map]
[test: a directive inside the text, spaces before and after the last directive,
a second directive after a space, in a title of a Wardley map] [test: a
directive inside the text, spaces before and after the last directive, a comment
touching the last directive, in a title of a Wardley map] [test: a directive
inside the text, spaces before and after the last directive, a value of
directives only, in a title of a Wardley map] [test: a `;` and no directive, in
a title of a Wardley map] [test: a `;` and no directive, one space after the
last `;`, in a title of a Wardley map] [test: released output that the document
does not state: a `;` and no directive, one space after the last `;`, a comment
follows, in a title of a Wardley map] [test: a `;` and no directive, one space
between the text and the `;`, in a title of a Wardley map] [test: a `;` and no
directive, a run of spaces between the text and the `;`, in a title of a Wardley
map] [test: a `;` and no directive, a run of spaces between the keyword and the
text, in a title of a Wardley map] [test: a `;` and no directive, a tab between
the text and the `;`, in a title of a Wardley map] [test: a `;` and no
directive, a no-break space between the text and the `;`, in a title of a
Wardley map] [test: a `;` and no directive, a no-break space between the keyword
and the text, in a title of a Wardley map] [test: a `;` and no directive, U+3000
between the text and the `;`, in a title of a Wardley map] [test: a `;` and no
directive, U+3000 between the keyword and the text, in a title of a Wardley map]
[test: released output that the document does not state: a `;` and no directive,
U+2028 between the text and the `;`, in a title of a Wardley map] [test:
released output that the document does not state: a `;` and no directive, U+2028
between the keyword and the text, in a title of a Wardley map] [test: released
output that the document does not state: a `;` and no directive, U+2029 between
the text and the `;`, in a title of a Wardley map] [test: released output that
the document does not state: a `;` and no directive, U+2029 between the keyword
and the text, in a title of a Wardley map] [test: released output that the
document does not state: a `;` and no directive, a comment touching the `;`, in
a title of a Wardley map] [test: a `;` and no directive, a `;` in a comment
after the text, no `;` before, in a title of a Wardley map] [test: a `;` and no
directive, a `;` in a comment after the `;`, in a title of a Wardley map] [test:
a `;` and no directive, two `;`, in a title of a Wardley map] [test: a `;` and
no directive, two `;` that spaces separate, in a title of a Wardley map] [test:
a `;` and no directive, the `;` that the line rule ignores, in a title of a
Wardley map] [test: a `;` and no directive, the `;` that the line rule ignores,
a no-break space after, in a title of a Wardley map] [test: a `;` in the text,
spaces before the directive, one space before the first directive, in a title of
a Wardley map] [test: a `;` in the text, spaces before the directive, one space
after the last directive, in a title of a Wardley map] [test: a `;` in the text,
spaces before the directive, U+2028 after the last directive, in a title of a
Wardley map] [test: a `;` in the text, spaces before the directive, U+2029 after
the last directive, in a title of a Wardley map] [test: a `;` in the text,
spaces before the directive, the first directive holds a line break inside, in a
title of a Wardley map] [test: a `;` in the text, spaces before the directive,
the first directive holds a `;` inside, in a title of a Wardley map] [test: a
`;` in the text, spaces before the directive, the first directive holds a U+2028
inside, in a title of a Wardley map] [test: a `;` in the text, spaces between
two directives, a tab before the first directive, in a title of a Wardley map]
[test: a `;` in the text, spaces between two directives, a no-break space before
the first directive, in a title of a Wardley map] [test: a `;` in the text,
spaces between two directives, U+2028 before the first directive, in a title of
a Wardley map] [test: a `;` in the text, spaces between two directives, U+2029
before the first directive, in a title of a Wardley map] [test: a `;` in the
text, spaces between two directives, a tab between the two directives, in a
title of a Wardley map] [test: a `;` in the text, spaces between two directives,
U+2028 between the two directives, in a title of a Wardley map] [test: a `;` in
the text, spaces between two directives, U+2029 between the two directives, in a
title of a Wardley map] [test: a `;` in the text, spaces between two directives,
the first directive holds a line break inside, in a title of a Wardley map]
[test: a `;` in the text, spaces between two directives, the last directive
holds a line break inside, in a title of a Wardley map] [test: a `;` in the
text, spaces between two directives, the first directive holds a `;` inside, in
a title of a Wardley map] [test: a `;` in the text, spaces between two
directives, the last directive holds a `;` inside, in a title of a Wardley map]
[test: a `;` in the text, spaces between two directives, the first directive
holds a U+2028 inside, in a title of a Wardley map] [test: a `;` in the text,
spaces between two directives, the last directive holds a U+2028 inside, in a
title of a Wardley map] [test: a `;` in the text, spaces between two directives,
a comment touching the last directive, in a title of a Wardley map] [test: a `;`
between two directives, spaces around it, one space before the first directive,
in a title of a Wardley map] [test: a `;` between two directives, spaces around
it, a tab before the first directive, in a title of a Wardley map] [test: a `;`
between two directives, spaces around it, a no-break space before the first
directive, in a title of a Wardley map] [test: a `;` between two directives,
spaces around it, U+2028 before the first directive, in a title of a Wardley
map] [test: a `;` between two directives, spaces around it, U+2029 before the
first directive, in a title of a Wardley map] [test: a `;` between two
directives, spaces around it, one space after the last directive, in a title of
a Wardley map] [test: a `;` between two directives, spaces around it, a run of
spaces after the last directive, in a title of a Wardley map] [test: a `;`
between two directives, spaces around it, a tab after the last directive, in a
title of a Wardley map] [test: a `;` between two directives, spaces around it, a
no-break space after the last directive, in a title of a Wardley map] [test: a
`;` between two directives, spaces around it, U+2028 after the last directive,
in a title of a Wardley map] [test: a `;` between two directives, spaces around
it, U+2029 after the last directive, in a title of a Wardley map] [test: a `;`
between two directives, spaces around it, the first directive holds a line break
inside, in a title of a Wardley map] [test: a `;` between two directives, spaces
around it, the last directive holds a line break inside, in a title of a Wardley
map] [test: a `;` between two directives, spaces around it, the first directive
holds a `;` inside, in a title of a Wardley map] [test: a `;` between two
directives, spaces around it, the last directive holds a `;` inside, in a title
of a Wardley map] [test: a `;` between two directives, spaces around it, the
first directive holds a U+2028 inside, in a title of a Wardley map] [test: a `;`
between two directives, spaces around it, the last directive holds a U+2028
inside, in a title of a Wardley map] [test: a `;` between two directives, spaces
around it, one directive only, in a title of a Wardley map] [test: a `;` between
two directives, spaces around it, a comment touching the last directive, in a
title of a Wardley map] [test: a `;` between two directives, spaces around it, a
value of directives only, in a title of a Wardley map] [test: a `;` after the
last directive, one space before the first directive, in a title of a Wardley
map] [test: a `;` after the last directive, a tab before the first directive, in
a title of a Wardley map] [test: a `;` after the last directive, a no-break
space before the first directive, in a title of a Wardley map] [test: a `;`
after the last directive, U+2028 before the first directive, in a title of a
Wardley map] [test: a `;` after the last directive, U+2029 before the first
directive, in a title of a Wardley map] [test: a `;` after the last directive,
the first directive holds a line break inside, in a title of a Wardley map]
[test: a `;` after the last directive, the first directive holds a `;` inside,
in a title of a Wardley map] [test: a `;` after the last directive, the first
directive holds a U+2028 inside, in a title of a Wardley map] [test: a `;` after
the last directive, a second directive touching the first, in a title of a
Wardley map] [test: a `;` after the last directive, a second directive after a
space, in a title of a Wardley map] [test: a `;` after the last directive, a
comment touching the last directive, in a title of a Wardley map] [test: a `;`
after the last directive, a value of directives only, in a title of a Wardley
map] [test: a U+2028 before two directives that a wide space separates, a
comment after them, one space before the first directive, in a title of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a tab before the first directive, in a title of a Wardley
map] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a no-break space before the first directive, in a title of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a value of directives only, in a title of a Wardley map]
[test: a U+2028 before a directive that a wide space and a comment follow, one
space before the first directive, in a title of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, a tab before the
first directive, in a title of a Wardley map] [test: a U+2028 before a directive
that a wide space and a comment follow, a value of directives only, in a title
of a Wardley map] [test: released output that the document does not state: a `;`
and no directive, spaces and a U+2028 after the last `;`, in a title of a
Wardley map] [test: released output that the document does not state: a `;` and
no directive, a U+2028 and spaces after the last `;`, in a title of a Wardley
map] [test: released output that the document does not state: a `;` and no
directive, spaces, a U+2028, and spaces after the last `;`, in a title of a
Wardley map] [test: released output that the document does not state: a `;` and
no directive, a no-break space, a U+2028, and a no-break space after the last
`;`, in a title of a Wardley map] [test: released output that the document does
not state: a `;` and no directive, a U+2028 and a tab after the last `;`, in a
title of a Wardley map] [test: released output that the document does not state:
a `;` and no directive, a U+2029 and a no-break space after the last `;`, in a
title of a Wardley map] [test: a `;` after the last directive, a U+2028 before
the directives, a comment after it, in a title of a Wardley map] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it,
one space before the first directive, in a title of a Wardley map] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it, a
run of spaces before the first directive, in a title of a Wardley map] [test: a
`;` after the last directive, a U+2028 before the directives, a comment after
it, a tab before the first directive, in a title of a Wardley map] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it, a
no-break space before the first directive, in a title of a Wardley map] [test: a
`;` after the last directive, a U+2028 before the directives, a comment after
it, U+2029 before the first directive, in a title of a Wardley map] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it,
the first directive holds a line break inside, in a title of a Wardley map]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, the first directive holds a `;` inside, in a title of a Wardley map]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, the first directive holds a U+2028 inside, in a title of a Wardley
map] [test: a `;` after the last directive, a U+2028 before the directives, a
comment after it, a second directive touching the first, in a title of a Wardley
map] [test: a `;` after the last directive, a U+2028 before the directives, a
comment after it, a second directive after a space, in a title of a Wardley map]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, no comment, in a title of a Wardley map] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, a value of
directives only, in a title of a Wardley map] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, in a title of
a Wardley map] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, one space before the first directive, in a
title of a Wardley map] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, a run of spaces before the first directive, in
a title of a Wardley map] [test: a `;` between two directives, a U+2028 before
the directives, a comment after them, a tab before the first directive, in a
title of a Wardley map] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, a no-break space before the first directive,
in a title of a Wardley map] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, U+2029 before the first directive,
in a title of a Wardley map] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, the first directive holds a line
break inside, in a title of a Wardley map] [test: a `;` between two directives,
a U+2028 before the directives, a comment after them, the last directive holds a
line break inside, in a title of a Wardley map] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, the first
directive holds a `;` inside, in a title of a Wardley map] [test: a `;` between
two directives, a U+2028 before the directives, a comment after them, the last
directive holds a `;` inside, in a title of a Wardley map] [test: a `;` between
two directives, a U+2028 before the directives, a comment after them, the first
directive holds a U+2028 inside, in a title of a Wardley map] [test: a `;`
between two directives, a U+2028 before the directives, a comment after them,
the last directive holds a U+2028 inside, in a title of a Wardley map] [test: a
`;` between two directives, a U+2028 before the directives, a comment after
them, no comment, in a title of a Wardley map] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, a value of
directives only, in a title of a Wardley map] [test: a U+2028 after the last
directive that spaces and a comment follow, one space after the last directive,
in a title of a Wardley map] [test: a U+2028 after the last directive that
spaces and a comment follow, a tab after the last directive, in a title of a
Wardley map] [test: a U+2028 after the last directive that spaces and a comment
follow, no comment, in a title of a Wardley map] [test: a U+2028 between two
directives, spaces and a comment after the last one, one space between the two
directives, in a title of a Wardley map] [test: a U+2028 between two directives,
spaces and a comment after the last one, a run of spaces between the two
directives, in a title of a Wardley map] [test: a U+2028 between two directives,
spaces and a comment after the last one, a tab between the two directives, in a
title of a Wardley map] [test: a U+2028 between two directives, spaces and a
comment after the last one, a no-break space between the two directives, in a
title of a Wardley map] [test: a U+2028 between two directives, spaces and a
comment after the last one, no comment, in a title of a Wardley map] [test: a
`;` and no directive, a U+2028 and a space stand before the text, in a title of
a Wardley map] [test: a `;` and no directive, a U+2028 and a tab stand before
the text, in a title of a Wardley map] [test: a `;` and no directive, a U+2029
and two spaces stand before the text, in a title of a Wardley map] [test: a `;`
and no directive, a U+2028 and a no-break space stand before the text, in a
title of a Wardley map] [test: a directive, a `;`, two spaces, a directive, in a
title of directives only of a Wardley map] [test: a directive, a space, a `;`,
two spaces, a directive, in a title of directives only of a Wardley map] [test:
a directive, a tab, a `;`, two spaces, a directive, in a title of directives
only of a Wardley map] [test: a directive, a no-break space, a `;`, two spaces,
a directive, in a title of directives only of a Wardley map] [test: a directive,
U+3000, a `;`, two spaces, a directive, in a title of directives only of a
Wardley map] [test: a directive, a vertical tab, a `;`, two spaces, a directive,
in a title of directives only of a Wardley map] [test: a directive, a form feed,
a `;`, two spaces, a directive, in a title of directives only of a Wardley map]
[test: a directive, U+2028, a `;`, two spaces, a directive, in a title of
directives only of a Wardley map] [test: a directive, U+2029, a `;`, two spaces,
a directive, in a title of directives only of a Wardley map] [test: a directive,
a space, U+2028, a `;`, two spaces, a directive, in a title of directives only
of a Wardley map] [test: a directive, U+2028, a space, a `;`, two spaces, a
directive, in a title of directives only of a Wardley map] [test: a directive,
two spaces, a `;`, a directive, in a title of directives only of a Wardley map]
[test: a directive, two spaces, a `;`, a space, a directive, in a title of
directives only of a Wardley map] [test: a directive, two spaces, a `;`, a tab,
a directive, in a title of directives only of a Wardley map] [test: a directive,
two spaces, a `;`, a no-break space, a directive, in a title of directives only
of a Wardley map] [test: a directive, two spaces, a `;`, U+3000, a directive, in
a title of directives only of a Wardley map] [test: a directive, two spaces, a
`;`, U+2028, a directive, in a title of directives only of a Wardley map] [test:
a directive, two spaces, a `;`, U+2029, a directive, in a title of directives
only of a Wardley map] [test: a directive, two spaces, a `;`, a space, U+2028, a
directive, in a title of directives only of a Wardley map] [test: a directive,
two spaces, a `;`, two spaces, a directive, a space, in a title of directives
only of a Wardley map] [test: a directive, two spaces, a `;`, two spaces, a
directive, two spaces, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a directive, a tab, in a title of
directives only of a Wardley map] [test: a directive, two spaces, a `;`, two
spaces, a directive, a no-break space, in a title of directives only of a
Wardley map] [test: a directive, two spaces, a `;`, two spaces, a directive,
U+3000, in a title of directives only of a Wardley map] [test: a directive, two
spaces, a `;`, two spaces, a directive, a vertical tab, in a title of directives
only of a Wardley map] [test: a directive, two spaces, a `;`, two spaces, a
directive, U+2028, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a directive, U+2029, in a title of
directives only of a Wardley map] [test: a directive, two spaces, a `;`, two
spaces, a directive, a comment, in a title of directives only of a Wardley map]
[test: a directive, two spaces, a `;`, two spaces, a directive, a space, a
comment, in a title of directives only of a Wardley map] [test: a directive, two
spaces, a `;`, two spaces, a directive, a tab, a comment, in a title of
directives only of a Wardley map] [test: a directive, two spaces, a `;`, two
spaces, a directive, a no-break space, a comment, in a title of directives only
of a Wardley map] [test: a directive, two spaces, a `;`, in a title of
directives only of a Wardley map] [test: a directive, a `;`, two spaces, in a
title of directives only of a Wardley map] [test: a directive, two spaces, a
`;`, two spaces, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, a comment, in a title of directives only of a
Wardley map] [test: a directive, a `;`, a space, a comment, in a title of
directives only of a Wardley map] [test: a directive, two spaces, a `;`, two
spaces, a comment, in a title of directives only of a Wardley map] [test: a
directive, a `;`, a comment, in a title of directives only of a Wardley map]
[test: a directive, two spaces, a `;`, a tab, a comment, in a title of
directives only of a Wardley map] [test: a directive, a `;`, a `;`, in a title
of directives only of a Wardley map] [test: a directive, two spaces, a `;`, a
`;`, in a title of directives only of a Wardley map] [test: a directive, a `;`,
two spaces, a `;`, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a `;`, in a title of directives only
of a Wardley map] [test: a directive, two spaces, a `;`, two spaces, a `;`, two
spaces, a directive, in a title of directives only of a Wardley map] [test: a
directive, a `;`, a `;`, two spaces, a directive, in a title of directives only
of a Wardley map] [test: a directive, a directive, two spaces, a `;`, two
spaces, a directive, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a directive, a directive, in a title
of directives only of a Wardley map] [test: a directive, a `;`, a directive, a
`;`, a directive, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a directive, two spaces, a `;`, two
spaces, a directive, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a directive, a `;`, in a title of
directives only of a Wardley map] [test: a directive, two spaces, a `;`, two
spaces, a directive, two spaces, a `;`, in a title of directives only of a
Wardley map] [test: a directive, two spaces, a directive, two spaces, a `;`, two
spaces, a directive, in a title of directives only of a Wardley map] [test: a
directive, two spaces, a `;`, two spaces, a directive, two spaces, a directive,
in a title of directives only of a Wardley map] [test: a directive, a `;`, two
spaces, a directive, two spaces, a `;`, two spaces, a directive, in a title of
directives only of a Wardley map] [test: a directive, a `;`, a directive, a `;`,
in a title of directives only of a Wardley map] [test: a `;`, a directive, in a
title of directives only of a Wardley map] [test: a `;`, two spaces, a
directive, in a title of directives only of a Wardley map] [test: a directive, a
`;`, two spaces, a `;`, two spaces, in a title of directives only of a Wardley
map] [test: a `;` in the comment after the last directive, two spaces around the
`;` between two directives, in a title of directives only of a Wardley map]
[test: a directive, a `;`, a no-break space, a `;`, two spaces, a directive, in
a title of directives only of a Wardley map] [test: a directive, a no-break
space, a `;`, two spaces, a `;`, two spaces, a directive, in a title of
directives only of a Wardley map] [test: a directive, a `;`, U+2028, a `;`, a
directive, in a title of directives only of a Wardley map] [test: a directive,
two spaces, a `;`, two spaces, a no-break space, two spaces, a `;`, two spaces,
a directive, in a title of directives only of a Wardley map] [test: a directive,
a `;`, a no-break space, a `;`, two spaces, a `;`, two spaces, a directive, in a
title of directives only of a Wardley map] [test: a directive, U+2028, a `;`,
two spaces, a `;`, two spaces, a directive, in a title of directives only of a
Wardley map] [test: two U+2028 before the directive that ends a title, of a
Wardley map] [test: two U+2029 before the directive that ends a title, of a
Wardley map] [test: U+2028 and U+2029 before the directive that ends a title, of
a Wardley map] [test: two U+2028 before the directive that ends a title, spaces
after it, of a Wardley map] [test: U+2029 and U+2028 before the directive that
ends a title, spaces after it, of a Wardley map] [test: two U+2028 before two
directives that touch and end a title, of a Wardley map] [test: two U+2028
before a directive that a space and another directive follow in a title, of a
Wardley map] [test: a U+2028 inside the directive that ends a title, spaces
before it, a comment after two spaces, of a Wardley map] [test: a U+2028 inside
the directive of a title of directives only, spaces before and after it, of a
Wardley map] [test: a directive that starts the text of a title, two spaces and
a text after it, spaces at the end, of a Wardley map] [test: a directive that
starts the text of a title, a space and a text after it, of a Wardley map]
[test: two directives that touch and start the text of a title, two spaces and a
text after them, spaces at the end, of a Wardley map] [test: two directives that
touch and start the text of a title, a tab and a text after them, of a Wardley
map] [test: a directive that starts the text of a title, a text with a run of
spaces inside it, spaces at the end, of a Wardley map] [test: a directive that
starts the text of a title, a text with a tab inside it, a tab at the end, of a
Wardley map] [test: two spaces before the directive that starts the text of a
title, of a Wardley map] [test: two directives with spaces between them that
start the text of a title, of a Wardley map] [test: a directive that starts the
text of a title and a directive that ends it, of a Wardley map] [test: a U+2028
inside the directive that starts the text of a title, two spaces and a text
after it, spaces at the end, of a Wardley map] [test: a line break inside the
directive that starts the text of a title, two spaces and a text after it,
spaces at the end, of a Wardley map] [test: a `;` inside the directive that
starts the text of a title, two spaces and a text after it, spaces at the end,
of a Wardley map] [test: a `;` at the end of a title, spaces after the keyword,
of a Wardley map] [test: a `;` at the end of a title, a run of spaces inside the
text, of a Wardley map] [test: a `;` after spaces at the end of a title, spaces
after it, of a Wardley map] [test: a text after the `;` of a title, spaces at
the end, of a Wardley map] [test: released output that the document does not
state: a U+2028 in the text of a title that ends with a `;`, of a Wardley map]
[test: a comment after the text of a title, spaces before it, of a Wardley map]
[test: a run of spaces inside the text of a title, of a Wardley map] [test: a
run of tabs inside the text of a title, spaces at the end, of a Wardley map]
[test: a run of spaces inside a quoted string in a title, of a Wardley map]
[test: a run of spaces beside a directive inside the text of a title, of a
Wardley map] [test: text after the `;` that the line rule ignores in a title,
runs before and after it, of a Wardley map] [test: text touching the `;` that
the line rule ignores in a title, a run before it, of a Wardley map] [test: text
and a run after the `;` that the line rule ignores in a title, spaces at the
end, of a Wardley map] [test: two touching `;` that the line rule reads in a
title, a run before them, of a Wardley map] [test: two `;` with spaces between
them that the line rule reads in a title, a run before them, of a Wardley map]
[test: text after the last of two `;` that the line rule reads in a title, runs
around them, of a Wardley map] [test: text after the `;` that the line rule
ignores after classDef in a title, of a Wardley map] [test: nothing after the
`;` that the line rule ignores in a title, runs before it, of a Wardley map]
[test: a run inside the stretch of the line rule, nothing after the `;` in a
title, spaces at the end, of a Wardley map] [test: nothing after the last of two
`;` that the line rule reads in a title, of a Wardley map] [test: a comment
after the `;` that the line rule ignores in a title, of a Wardley map] [test: a
`;` inside the comment at the end of a title, a run and spaces at the end, of a
Wardley map] [test: nothing after the `;` that the line rule ignores in a title,
spaces at the end, of a Wardley map] [test: a run after the keyword of a title,
nothing after the `;` that the line rule ignores, of a Wardley map] [test: the
literal style without the trigger and a `;` at the end of a title, spaces at the
end, of a Wardley map] [test: the word Style with a capital and a `;` at the end
of a title, spaces at the end, of a Wardley map] [test: a tab after the `;` that
the line rule ignores in a title, runs before it, of a Wardley map] [test: a
classDef trigger with nothing after the `;` in a title, runs before it, of a
Wardley map] [test: the literal classDef and a `;` at the end of a title, spaces
at the end, of a Wardley map] [test: the literal style inside a word and a `;`
at the end of a title, spaces at the end, of a Wardley map] [test: the word
classdef in lower case and a `;` at the end of a title, spaces at the end, of a
Wardley map] [test: U+2028 before a directive that a comment touches, a line
follows, in a title of a Wardley map] [test: U+2028 before a directive that a
comment touches, the text ends, in a title of a Wardley map] [test: U+2028
before a directive that a comment touches, an empty line follows, in a title of
a Wardley map] [test: U+2028 before a directive that a comment follows after
spaces, a line follows, in a title of a Wardley map] [test: U+2028 before a
directive that a comment follows after spaces, the text ends, in a title of a
Wardley map] [test: U+2028 before a directive that a comment follows after
spaces, an empty line follows, in a title of a Wardley map] [test: U+2029 before
a directive that a comment touches, a line follows, in a title of a Wardley map]
[test: U+2029 before a directive that a comment touches, the text ends, in a
title of a Wardley map] [test: U+2029 before a directive that a comment touches,
an empty line follows, in a title of a Wardley map] [test: U+2029 before a
directive that a comment follows after spaces, a line follows, in a title of a
Wardley map] [test: U+2029 before a directive that a comment follows after
spaces, the text ends, in a title of a Wardley map] [test: U+2029 before a
directive that a comment follows after spaces, an empty line follows, in a title
of a Wardley map] [test: U+2028 before a directive that a comment touches, a
comment line follows, in a title of a Wardley map] [test: U+2028 before a
directive that a comment touches, a line of whitespace follows, in a title of a
Wardley map] [test: U+2028 before a directive that a comment touches, a
directive line follows, in a title of a Wardley map] [test: U+2028 before a
directive that a comment touches, a directive line and a comment line follow, in
a title of a Wardley map] [test: U+2028 before a directive that a comment
touches, an empty line and a comment line follow, in a title of a Wardley map]
[test: U+2028 before a directive that a comment touches, a directive line, an
empty line, and a comment line follow, in a title of a Wardley map] [test:
U+2028 before a directive that a comment touches, an empty line and a directive
line follow, in a title of a Wardley map] [test: U+2028 before a directive that
a comment touches, a directive line follows and the text ends, in a title of a
Wardley map] [test: U+2028 before two directives with spaces between them that a
comment touches, the text ends, in a title of a Wardley map] [test: U+2028
before two directives with a tab between them that a comment follows after
spaces, the text ends, in a title of a Wardley map] [test: U+2029 before a
directive that a comment touches, a directive line and a comment line follow, in
a title of a Wardley map] [test: U+2028 after the last directive, spaces and a
comment after it, a comment line follows, in a title of a Wardley map] [test:
U+2028 after the last directive, spaces and a comment after it, a line of
whitespace follows, in a title of a Wardley map] [test: U+2028 after the last
directive, spaces and a comment after it, a directive line follows, in a title
of a Wardley map] [test: U+2028 after the last directive, spaces and a comment
after it, a directive line and a comment line follow, in a title of a Wardley
map] [test: U+2028 after the last directive, spaces and a comment after it, an
empty line and a comment line follow, in a title of a Wardley map] [test: U+2028
after the last directive, spaces and a comment after it, a directive line, an
empty line, and a comment line follow, in a title of a Wardley map] [test:
U+2028 after the last directive, spaces and a comment after it, an empty line
and a directive line follow, in a title of a Wardley map] [test: U+2028 after
the last directive, spaces and a comment after it, a directive line follows and
the text ends, in a title of a Wardley map] [test: U+2028 after the last
directive, spaces and a comment after it, the text ends, in a title of a Wardley
map] [test: U+2028 after the last directive, spaces and a comment after it, an
empty line follows, in a title of a Wardley map] [test: U+2028 after the last
directive, spaces and a comment after it, a line follows, in a title of a
Wardley map] [test: U+2029 after the last directive, spaces and a comment after
it, the text ends, in a title of a Wardley map] [test: U+2028 after the last
directive, a comment touching it, the text ends, in a title of a Wardley map]
[test: U+2028 after the last directive, a comment touching it, a directive line
follows, in a title of a Wardley map] [test: U+2028 between two directives,
spaces and a comment after it, a comment line follows, in a title of a Wardley
map] [test: U+2028 between two directives, spaces and a comment after it, a line
of whitespace follows, in a title of a Wardley map] [test: U+2028 between two
directives, spaces and a comment after it, a directive line follows, in a title
of a Wardley map] [test: U+2028 between two directives, spaces and a comment
after it, a directive line and a comment line follow, in a title of a Wardley
map] [test: U+2028 between two directives, spaces and a comment after it, an
empty line and a comment line follow, in a title of a Wardley map] [test: U+2028
between two directives, spaces and a comment after it, a directive line, an
empty line, and a comment line follow, in a title of a Wardley map] [test:
U+2028 between two directives, spaces and a comment after it, an empty line and
a directive line follow, in a title of a Wardley map] [test: U+2028 between two
directives, spaces and a comment after it, a directive line follows and the text
ends, in a title of a Wardley map] [test: U+2028 between two directives, spaces
and a comment after it, the text ends, in a title of a Wardley map] [test:
U+2028 between two directives, spaces and a comment after it, an empty line
follows, in a title of a Wardley map] [test: U+2028 between two directives,
spaces and a comment after it, a line follows, in a title of a Wardley map]
[test: U+2029 between two directives, spaces and a comment after it, the text
ends, in a title of a Wardley map] [test: U+2028 between two directives, a
comment touching it, the text ends, in a title of a Wardley map] [test: U+2028
between two directives, a comment touching it, a directive line follows, in a
title of a Wardley map] [test: U+2028 after the last directive and spaces,
spaces and a comment after it, the text ends, in a title of a Wardley map]
[test: a U+2028 inside the text, a directive, and a comment after spaces, in a
title of a Wardley map] [test: a U+2028 inside the text, a directive that a
comment touches, in a title of a Wardley map] [test: a wide space before two
directives that spaces separate, the text ends, in a title of a Wardley map]
[test: a wide space before a directive that spaces and a comment follow, the
text ends, in a title of a Wardley map] [test: a wide space before two
directives that touch and a comment that touches the last, the text ends, in a
title of a Wardley map] [test: a U+2028 before two directives that touch, the
text ends, in a title of a Wardley map] [test: a U+2028 before a directive that
spaces follow, the text ends, in a title of a Wardley map] [test: a U+2028
before two directives that spaces separate, the text ends, in a title of a
Wardley map] [test: a directive that holds a line break, spaces before it, the
text ends, in a title of a Wardley map] [test: a directive that holds a U+2028,
spaces before it, the text ends, in a title of a Wardley map] [test: a U+2028
inside the text, spaces before the directive, the text ends, in a title of a
Wardley map] [test: a value of directives only, spaces after the directive, the
text ends, in a title of a Wardley map] [test: a directive inside the text,
spaces before and after the last directive, the text ends, in a title of a
Wardley map] [test: a `;` and no directive, the text ends, in a title of a
Wardley map] [test: a `;` and no directive, the text ends, in a title of a
Wardley map] [test: a `;` in the text, spaces before the directive, the text
ends, in a title of a Wardley map] [test: a `;` in the text, spaces between two
directives, the text ends, in a title of a Wardley map] [test: a `;` between two
directives, spaces around it, the text ends, in a title of a Wardley map] [test:
a `;` after the last directive, the text ends, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, a comment
line follows, in a title of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, an empty line follows, in a title of a Wardley
map] [test: a U+2028 before a directive that spaces and a comment follow, a line
of whitespace follows, in a title of a Wardley map] [test: a U+2028 before a
directive that spaces and a comment follow, a directive line follows, in a title
of a Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a comment line and a statement follow, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, an empty
line and a statement follow, in a title of a Wardley map] [test: a U+2028 before
a directive that spaces and a comment follow, the text ends, in a title of a
Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a comment line follows, in a title of a Wardley map] [test: a U+2028
before a directive that spaces and a comment follow, an empty line follows, in a
title of a Wardley map] [test: a U+2028 before a directive that spaces and a
comment follow, a line of whitespace follows, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, a directive
line follows, in a title of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, a comment line and a statement follow, in a
title of a Wardley map] [test: a U+2028 before a directive that spaces and a
comment follow, an empty line and a statement follow, in a title of a Wardley
map] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a comment line follows, in a title of a Wardley map] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, an empty line follows, in a title of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a line of
whitespace follows, in a title of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive line
follows, in a title of a Wardley map] [test: a U+2028 before two directives that
a wide space separates, a comment after them, a comment line and a statement
follow, in a title of a Wardley map] [test: a U+2028 before two directives that
a wide space separates, a comment after them, an empty line and a statement
follow, in a title of a Wardley map] [test: a U+2028 before two directives that
a wide space separates, a comment after them, the text ends, in a title of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a comment line follows, in a title of a Wardley map]
[test: a U+2028 before two directives that a wide space separates, a comment
after them, an empty line follows, in a title of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, a line
of whitespace follows, in a title of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive line
follows, in a title of a Wardley map] [test: a U+2028 before two directives that
a wide space separates, a comment after them, a comment line and a statement
follow, in a title of a Wardley map] [test: a U+2028 before two directives that
a wide space separates, a comment after them, an empty line and a statement
follow, in a title of a Wardley map] [test: a U+2028 before a directive that a
wide space and a comment follow, a comment line follows, in a title of a Wardley
map] [test: a U+2028 before a directive that a wide space and a comment follow,
an empty line follows, in a title of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of whitespace follows,
in a title of a Wardley map] [test: a U+2028 before a directive that a wide
space and a comment follow, a directive line follows, in a title of a Wardley
map] [test: a U+2028 before a directive that a wide space and a comment follow,
a comment line and a statement follow, in a title of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, an empty line
and a statement follow, in a title of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, the text ends, in a title of a
Wardley map] [test: a U+2028 before a directive that a wide space and a comment
follow, a comment line follows, in a title of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, an empty line
follows, in a title of a Wardley map] [test: a U+2028 before a directive that a
wide space and a comment follow, a line of whitespace follows, in a title of a
Wardley map] [test: a U+2028 before a directive that a wide space and a comment
follow, a directive line follows, in a title of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, a comment line and a
statement follow, in a title of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, an empty line and a statement
follow, in a title of a Wardley map] [test: a U+2028 before a directive that
spaces and a comment follow, an indented directive line follows, in a title of a
Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a directive and spaces follow, in a title of a Wardley map] [test: a
U+2028 before a directive that spaces and a comment follow, two directives that
touch follow, in a title of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, a directive and a comment on a line follow, in
a title of a Wardley map] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a no-break space follows, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a
tab follows, in a title of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, an indented comment line follows, in a title
of a Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, an indented directive line follows, in a title of a Wardley map] [test:
a U+2028 before a directive that spaces and a comment follow, a directive and
spaces follow, in a title of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, two directives that touch follow, in a title
of a Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a directive and a comment on a line follow, in a title of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a
no-break space follows, in a title of a Wardley map] [test: a U+2028 before a
directive that spaces and a comment follow, a line of a tab follows, in a title
of a Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, an indented comment line follows, in a title of a Wardley map] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
an indented directive line follows, in a title of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
directive and spaces follow, in a title of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, two directives
that touch follow, in a title of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive and a
comment on a line follow, in a title of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a line of a
no-break space follows, in a title of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of a tab
follows, in a title of a Wardley map] [test: a U+2028 before two directives that
a wide space separates, a comment after them, an indented comment line follows,
in a title of a Wardley map] [test: a U+2028 before two directives that a wide
space separates, a comment after them, an indented directive line follows, in a
title of a Wardley map] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a directive and spaces follow, in a title of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, two directives that touch follow, in a title of a Wardley
map] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a directive and a comment on a line follow, in a title of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of a no-break space follows, in a title of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of a tab follows, in a title of a Wardley map]
[test: a U+2028 before two directives that a wide space separates, a comment
after them, an indented comment line follows, in a title of a Wardley map]
[test: a U+2028 before a directive that a wide space and a comment follow, an
indented directive line follows, in a title of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, a directive and
spaces follow, in a title of a Wardley map] [test: a U+2028 before a directive
that a wide space and a comment follow, two directives that touch follow, in a
title of a Wardley map] [test: a U+2028 before a directive that a wide space and
a comment follow, a directive and a comment on a line follow, in a title of a
Wardley map] [test: a U+2028 before a directive that a wide space and a comment
follow, a line of a no-break space follows, in a title of a Wardley map] [test:
a U+2028 before a directive that a wide space and a comment follow, a line of a
tab follows, in a title of a Wardley map] [test: a U+2028 before a directive
that a wide space and a comment follow, an indented comment line follows, in a
title of a Wardley map] [test: a U+2028 before a directive that a wide space and
a comment follow, an indented directive line follows, in a title of a Wardley
map] [test: a U+2028 before a directive that a wide space and a comment follow,
a directive and spaces follow, in a title of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, two directives that
touch follow, in a title of a Wardley map] [test: a U+2028 before a directive
that a wide space and a comment follow, a directive and a comment on a line
follow, in a title of a Wardley map] [test: a U+2028 before a directive that a
wide space and a comment follow, a line of a no-break space follows, in a title
of a Wardley map] [test: a U+2028 before a directive that a wide space and a
comment follow, a line of a tab follows, in a title of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, an indented
comment line follows, in a title of a Wardley map] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, the text ends, in
a title of a Wardley map] [test: a `;` between two directives, a U+2028 before
the directives, a comment after them, the text ends, in a title of a Wardley
map] [test: a U+2028 after the last directive that spaces and a comment follow,
a comment line follows, in a title of a Wardley map] [test: a U+2028 after the
last directive that spaces and a comment follow, an empty line follows, in a
title of a Wardley map] [test: a U+2028 after the last directive that spaces and
a comment follow, a line of whitespace follows, in a title of a Wardley map]
[test: a U+2028 after the last directive that spaces and a comment follow, a
directive line follows, in a title of a Wardley map] [test: a U+2028 after the
last directive that spaces and a comment follow, a comment line and a statement
follow, in a title of a Wardley map] [test: a U+2028 after the last directive
that spaces and a comment follow, an empty line and a statement follow, in a
title of a Wardley map] [test: a U+2028 after the last directive that spaces and
a comment follow, the text ends, in a title of a Wardley map] [test: a U+2028
after the last directive that spaces and a comment follow, a comment line
follows, in a title of a Wardley map] [test: a U+2028 after the last directive
that spaces and a comment follow, an empty line follows, in a title of a Wardley
map] [test: a U+2028 after the last directive that spaces and a comment follow,
a line of whitespace follows, in a title of a Wardley map] [test: a U+2028 after
the last directive that spaces and a comment follow, a directive line follows,
in a title of a Wardley map] [test: a U+2028 after the last directive that
spaces and a comment follow, a comment line and a statement follow, in a title
of a Wardley map] [test: a U+2028 after the last directive that spaces and a
comment follow, an empty line and a statement follow, in a title of a Wardley
map] [test: a U+2028 between two directives, spaces and a comment after the last
one, a comment line follows, in a title of a Wardley map] [test: a U+2028
between two directives, spaces and a comment after the last one, an empty line
follows, in a title of a Wardley map] [test: a U+2028 between two directives,
spaces and a comment after the last one, a line of whitespace follows, in a
title of a Wardley map] [test: a U+2028 between two directives, spaces and a
comment after the last one, a directive line follows, in a title of a Wardley
map] [test: a U+2028 between two directives, spaces and a comment after the last
one, a comment line and a statement follow, in a title of a Wardley map] [test:
a U+2028 between two directives, spaces and a comment after the last one, an
empty line and a statement follow, in a title of a Wardley map] [test: a U+2028
between two directives, spaces and a comment after the last one, the text ends,
in a title of a Wardley map] [test: a U+2028 between two directives, spaces and
a comment after the last one, a comment line follows, in a title of a Wardley
map] [test: a U+2028 between two directives, spaces and a comment after the last
one, an empty line follows, in a title of a Wardley map] [test: a U+2028 between
two directives, spaces and a comment after the last one, a line of whitespace
follows, in a title of a Wardley map] [test: a U+2028 between two directives,
spaces and a comment after the last one, a directive line follows, in a title of
a Wardley map] [test: a U+2028 between two directives, spaces and a comment
after the last one, a comment line and a statement follow, in a title of a
Wardley map] [test: a U+2028 between two directives, spaces and a comment after
the last one, an empty line and a statement follow, in a title of a Wardley map]
[test: a `;` and no directive, a U+2028 and a space stand before the text, the
text ends, in a title of a Wardley map] [test: a `;` and no directive, a U+2028
and a tab stand before the text, the text ends, in a title of a Wardley map]
[test: a `;` and no directive, a U+2029 and two spaces stand before the text,
the text ends, in a title of a Wardley map] [test: a `;` and no directive, a
U+2028 and a no-break space stand before the text, the text ends, in a title of
a Wardley map] [test: a line of a directive, two spaces before a comment line
after a U+2028 before two directives, the text ends, in a title of a Wardley
map] [test: a line of two spaces, a directive before a comment line after a
U+2028 before two directives, the text ends, in a title of a Wardley map] [test:
a line of a tab, a directive before a comment line after a U+2028 before two
directives, the text ends, in a title of a Wardley map] [test: a line of a
directive, a tab before a comment line after a U+2028 before two directives, the
text ends, in a title of a Wardley map] [test: a line of a no-break space, a
directive before a comment line after a U+2028 before two directives, the text
ends, in a title of a Wardley map] [test: a line of a directive, a no-break
space before a comment line after a U+2028 before two directives, the text ends,
in a title of a Wardley map] [test: a line of a directive, two spaces, a
directive before a comment line after a U+2028 before two directives, the text
ends, in a title of a Wardley map] [test: a line of a directive, U+2028 before a
comment line after a U+2028 before two directives, the text ends, in a title of
a Wardley map] [test: a line of a directive, a space, a comment before a comment
line after a U+2028 before two directives, the text ends, in a title of a
Wardley map] [test: a line of a tab before a comment line after a U+2028 before
a directive, the text ends, in a title of a Wardley map] [test: a line of a
no-break space before a comment line after a U+2028 before a directive, the text
ends, in a title of a Wardley map] [test: a line of U+3000 before a comment line
after a U+2028 before a directive, the text ends, in a title of a Wardley map]
[test: a line of a vertical tab before a comment line after a U+2028 before a
directive, the text ends, in a title of a Wardley map] [test: a line of a form
feed before a comment line after a U+2028 before a directive, the text ends, in
a title of a Wardley map] [test: a line of U+2028 before a comment line after a
U+2028 before a directive, the text ends, in a title of a Wardley map] [test: a
line of U+2029 before a comment line after a U+2028 before a directive, the text
ends, in a title of a Wardley map] [test: a line of U+0085 before a comment line
after a U+2028 before a directive, the text ends, in a title of a Wardley map]
[test: a line of U+180E before a comment line after a U+2028 before a directive,
the text ends, in a title of a Wardley map] [test: U+2028 between two directives
and after the last, a comment touches it, the text ends, in a title of a Wardley
map] [test: U+2028 between two directives and after the last, a comment follows
after spaces, the text ends, in a title of a Wardley map] [test: U+2029 between
two directives and after the last, a comment follows after spaces, the text
ends, in a title of a Wardley map] [test: U+2029 between two directives and
U+2028 after the last, a comment follows after a tab, the text ends, in a title
of a Wardley map] [test: U+2028 between two directives and after the last, a
comment follows after a no-break space, the text ends, in a title of a Wardley
map] [test: U+2028 between two directives and after the last, a comment follows
after spaces, a statement follows, in a title of a Wardley map] [test: U+2028
between two directives and after the last, a comment follows after spaces, an
empty line and a statement follow, in a title of a Wardley map] [test: U+2028
between two directives and after the last, a comment follows after spaces, a
directive line and a statement follow, in a title of a Wardley map] [test:
U+2028 between two directives and after the last, a comment follows after
spaces, a comment line and a statement follow, in a title of a Wardley map]
[test: U+2028 between two directives and after the last, a comment follows after
spaces, a comment line follows and the text ends, in a title of a Wardley map]
[test: U+2028 between two directives and after the last, a comment follows after
spaces, a directive line follows and the text ends, in a title of a Wardley map]
[test: U+2028 between the first and the second of three directives, between the
second and the third, and after the third, a comment touches it, the text ends,
in a title of a Wardley map] [test: U+2028 before the directives, between two
directives, and after the last, a comment touches it, the text ends, in a title
of a Wardley map] [test: U+2028 between two directives of a title of directives
only and after the last, a comment follows after spaces, the text ends, in a
title of a Wardley map] [test: U+2028 after the last directive, a no-break space
and a comment after it, the text ends, in a title of a Wardley map] [test:
U+2028 between two directives, a no-break space and a comment after the last,
the text ends, in a title of a Wardley map] [test: U+2028 after the last
directive, U+3000 and a comment after it, the text ends, in a title of a Wardley
map] [test: U+2028 between two directives, U+3000 and a comment after the last,
the text ends, in a title of a Wardley map] [test: U+2028 after the last
directive, a space and a no-break space and a comment after it, the text ends,
in a title of a Wardley map] [test: U+2028 between two directives, a space and a
no-break space and a comment after the last, the text ends, in a title of a
Wardley map] [test: U+2028 after the last directive, a no-break space and a
comment after it, a statement follows, in a title of a Wardley map] [test:
U+2028 between two directives and after the last, two spaces after the first, a
comment touches the last U+2028, the text ends, in a title of a Wardley map]
[test: U+2028 between two directives and after the last, a tab after the first,
a comment touches the last U+2028, the text ends, in a title of a Wardley map]
[test: U+2028 between two directives and after the last, a no-break space after
the first, a comment touches the last U+2028, the text ends, in a title of a
Wardley map] [test: U+2028 between two directives and after the last, U+3000
after the first, a comment touches the last U+2028, the text ends, in a title of
a Wardley map] [test: U+2028 between two directives and after the last, two
spaces before the first, a comment touches the last U+2028, the text ends, in a
title of a Wardley map] [test: U+2028 between two directives and after the last,
a tab before the first, a comment touches the last U+2028, the text ends, in a
title of a Wardley map] [test: U+2028 between two directives and after the last,
a no-break space before the first, a comment touches the last U+2028, the text
ends, in a title of a Wardley map] [test: U+2029 between two directives, two
spaces after it, and U+2028 after the last, a comment touches the last U+2028,
the text ends, in a title of a Wardley map] [test: U+2028 between two directives
of a title of directives only, two spaces after it, and U+2028 after the last, a
comment touches the last U+2028, the text ends, in a title of a Wardley map]
[test: U+2028 between two directives, two spaces after it, and U+2028 after the
last, a comment touches the last U+2028, a statement follows, in a title of a
Wardley map] [test: U+2028 between two directives, two spaces after it, a
comment touches the last directive, the text ends, in a title of a Wardley map]
[test: U+2028 between two directives, two spaces after it, a comment follows the
last directive after spaces, the text ends, in a title of a Wardley map] [test:
U+2028 between two directives, a no-break space before the comment, the text
ends, in a title of a Wardley map] [test: U+2028 between two directives, two
spaces after it, a comment touches the last directive, a statement follows, in a
title of a Wardley map] [test: U+2028 between the first and the second of three
directives and between the second and the third, a comment follows the third
after a space, the text ends, in a title of a Wardley map] [test: U+2028 between
the first and the second of three directives and between the second and the
third, a comment touches the third, the text ends, in a title of a Wardley map]
[test: U+2029 between the first and the second of three directives and between
the second and the third, a comment follows the third after two spaces, the text
ends, in a title of a Wardley map] [test: U+2028 between the first and the
second of three directives and between the second and the third, a comment
follows the third after a space, a statement follows, in a title of a Wardley
map] [test: U+2028 between the first and the second of three directives and
between the second and the third of a title of directives only, a comment
follows the third after a space, the text ends, in a title of a Wardley map]
[test: U+2028 between two directives and after the last, a comment line stands
between the last U+2028 and a statement, in a title of a Wardley map] [test: a
`;` after the last directive, touching the directive, U+2028 after it, the text
ends, in a title of a Wardley map] [test: a `;` after the last directive, two
spaces after the directive, U+2028 after it, the text ends, in a title of a
Wardley map] [test: a `;` after the last directive, touching the directive,
U+2029 after it, the text ends, in a title of a Wardley map] [test: a `;` after
the last directive, two spaces after the directive, U+2029 after it, the text
ends, in a title of a Wardley map] [test: a `;` after the last directive,
touching the directive, a space and U+2028 after it, the text ends, in a title
of a Wardley map] [test: a `;` after the last directive, two spaces after the
directive, a space and U+2028 after it, the text ends, in a title of a Wardley
map] [test: a `;` after the last directive, touching the directive, U+2028 and a
space after it, the text ends, in a title of a Wardley map] [test: a `;` after
the last directive, two spaces after the directive, U+2028 and a space after it,
the text ends, in a title of a Wardley map] [test: a `;` after the last
directive, touching the directive, a no-break space and U+2028 after it, the
text ends, in a title of a Wardley map] [test: a `;` after the last directive,
two spaces after the directive, a no-break space and U+2028 after it, the text
ends, in a title of a Wardley map] [test: a `;` after the last directive,
touching the directive, U+2028 and a no-break space after it, the text ends, in
a title of a Wardley map] [test: a `;` after the last directive, two spaces
after the directive, U+2028 and a no-break space after it, the text ends, in a
title of a Wardley map] [test: a `;` after the last directive, touching the
directive, U+2028, a space, and U+2028 after it, the text ends, in a title of a
Wardley map] [test: a `;` after the last directive, two spaces after the
directive, U+2028, a space, and U+2028 after it, the text ends, in a title of a
Wardley map] [test: a `;` after the last directive, touching the directive, two
spaces and U+2028 after it, the text ends, in a title of a Wardley map] [test: a
`;` after the last directive, two spaces after the directive, two spaces and
U+2028 after it, the text ends, in a title of a Wardley map] [test: a `;` after
the last directive, touching the directive, a no-break space after it, the text
ends, in a title of a Wardley map] [test: a `;` after the last directive, two
spaces after the directive, a no-break space after it, the text ends, in a title
of a Wardley map] [test: a `;` after the last directive, touching the directive,
U+3000 after it, the text ends, in a title of a Wardley map] [test: a `;` after
the last directive, two spaces after the directive, U+3000 after it, the text
ends, in a title of a Wardley map] [test: a `;` after the last directive, U+2028
after it, a statement follows, in a title of a Wardley map] [test: a `;` after
the last directive, two spaces and U+2028 after it, a statement follows, in a
title of a Wardley map] [test: a `;` after the last directive, a no-break space
after it, a statement follows, in a title of a Wardley map] [test: a `;`, two
spaces, a `;`, and U+2028 after the last directive, the text ends, in a title of
a Wardley map] [test: a line of a directive and a `;` before a comment line
after a U+2028 before a directive, the text ends, in a title of a Wardley map]
[test: a line of a `;` and a comment before a comment line after a U+2028 before
a directive, the text ends, in a title of a Wardley map] [test: a line of a
comment that holds a `;` before a comment line after a U+2028 before a
directive, the text ends, in a title of a Wardley map] [test: a line of a
directive and a comment that holds a `;` before a comment line after a U+2028
before a directive, the text ends, in a title of a Wardley map] [test: a line of
a directive that holds a `;` before a comment line after a U+2028 before a
directive, the text ends, in a title of a Wardley map] [test: a `;` before the
U+2028 between two directives, a comment follows the last directive after two
spaces, the text ends, in a title of a Wardley map] [test: a `;` before the
U+2028 between two directives, two spaces after the U+2028, a comment follows
the last directive after two spaces, the text ends, in a title of a Wardley map]
[test: a `;` between two directives, a U+2028 after the last directive, two
spaces and a comment after it, the text ends, in a title of a Wardley map]
[test: a `;` after the U+2028 between two directives, a comment follows the last
directive after two spaces, the text ends, in a title of a Wardley map] [test: a
`;` before the U+2028 between two directives, two spaces after the U+2028, a
comment follows the last directive after two spaces, a statement follows, in a
title of a Wardley map] [test: two U+2028 with two spaces on each side between
two directives, a comment follows the last directive after two spaces, the text
ends, in a title of a Wardley map] [test: two U+2029 between two directives, a
comment follows the last directive after two spaces, the text ends, in a title
of a Wardley map] [test: U+2028 and U+2029 between two directives, a comment
follows the last directive after two spaces, the text ends, in a title of a
Wardley map] [test: two U+2028 after the last directive, a comment touches the
second, the text ends, in a title of a Wardley map] [test: U+2028 and U+2029
with two spaces on each side after the last directive, a comment follows the
second after two spaces, the text ends, in a title of a Wardley map] [test: two
U+2028 with two spaces on each side after a single directive, a comment follows
after two spaces, the text ends, in a title of a Wardley map] [test: a `;`
inside the comment after the last directive, two spaces before the comment, the
text ends, in a title of a Wardley map] [test: a U+2028 between the text and a
directive, a U+2028 between the directive and the comment, an empty line and a
statement follow, in a title of a Wardley map] [test: a U+2028 after the last
directive of a title of directives only, two spaces before and after it, a
comment follows, the text ends, in a title of a Wardley map] [test: two U+2028
before a directive that a comment touches, an empty line and a statement follow,
in a title of a Wardley map] [test: two U+2028 before a directive that a comment
follows after spaces, an empty line and a statement follow, in a title of a
Wardley map] [test: U+2029 and U+2028 before a directive that a comment touches,
the text ends, in a title of a Wardley map] [test: two U+2028 before a directive
that a comment touches, a comment line follows, in a title of a Wardley map]
[test: two U+2028 before a directive that a comment touches, a line of
whitespace follows, in a title of a Wardley map] [test: two U+2028 before a
directive that a comment touches, a directive line follows, in a title of a
Wardley map] [test: a comment after the last directive after two spaces, a
comment line that holds a `;` and an empty line follow, a statement follows, in
a title of a Wardley map] [test: a U+2028 before a directive that a comment
follows after two spaces, a comment line that holds a `;` follows, a statement
follows, in a title of a Wardley map] [test: a comment after the last directive
after two spaces, a directive line that holds a `;` and an empty line follow, a
statement follows, in a title of a Wardley map] [test: a directive that starts
the text, two spaces and a text after it, spaces at the end, the text ends, in a
title of a Wardley map] [test: two directives that touch and start the text, a
text after them, spaces at the end, the text ends, in a title of a Wardley map]
[test: a directive that starts the text, two spaces and a text after it, spaces
at the end, a statement follows, in a title of a Wardley map] [test: a directive
that starts the text, two spaces and a text after it, a statement whose label
holds a `;` follows, in a title of a Wardley map]

[fixture: wardley/title/title-empty]

[fixture: wardley/title/title-quotes]

[fixture: wardley/title/title-next-line]

A directive at the start of the text has one space after it also where
whitespace separates it from a second directive, and in an `accTitle:` or
`accDescr:` line, as a block comment between two things has. Only the gaps up to
the text change there. A title and an accessibility line leave out the spaces
and tabs at the end of the line, which mermaid.js draws the same, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) has no whitespace at
the end of a line: `title %%{x}%%  %%{y}%%  T  ` is printed
`title %%{x}%% %%{y}%% T`. `accTitle: %%{x}%%  T  ` is printed
`accTitle: %%{x}%% T`.

[fixture: title/title-directives-apart-then-text-space-added] [fixture:
accessibility/acctitle-directive-before-text-end-blanks-dropped]

[test: the accTitle: of a Wardley map with a directive that holds a line break
or a semicolon] [test: the accDescr: of a Wardley map with a directive that
holds a line break or a semicolon]

Input (escaped): `"wardley-beta\ntitle\t  A  subject \t"`.

Output
([title/title-trim-output.mmd](../tests/fixtures/wardley/title/title-trim-output.mmd)):

```mmd
wardley-beta
  title A subject
```

### Accessibility

Use the shared accessibility line layout for accTitle: Value and accDescr:
Value, retaining empty assignments, except as the paragraphs below state, as the
[paragraph on a directive before the text](#title) states, and as the
[Semicolons](#semicolons) section states. A run of spaces and tabs inside the
value of an `accDescr` or of an `accTitle` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but a tab that stands alone in an `accTitle` stays, since the tooltip shows it.

[fixture: wardley/accessibility/acc-title-single-tab-kept]

The colon of `accTitle` and `accDescr` is the colon of a key, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, the form `accTitle: text`: no whitespace before the colon and one space
after it. Where a value has text and no directive stands before its text or
inside it, and no U+2028 or U+2029 stands inside the text, the directives that
end it are printed as follows, by what stands before them and after them, for
lines that meet the conditions for directive layouts in the
[title list](#title). A wide space is one of U+000B, U+000C, U+00A0, U+1680,
U+2000 to U+200A, U+202F, U+205F, U+3000, and U+FEFF. Where a U+2028 or U+2029
stands before the directives and a comment follows the last one, a line that
meets those conditions is printed as under item 6 of the title list, and where
item 6 of the title list splits it, none of the items below applies to it. The
colon touches the keyword, so a gap before it is printed as no gap even where
the line stays as written:

- Where only spaces and tabs, or nothing, stand before the directives, no `;`
  stands in the text before them, no directive that is not closed holds a U+2028
  or a U+2029, and nothing but spaces and tabs follow the last one, one space is
  printed before each directive that has spaces or tabs before it, and the
  spaces and tabs after the last one are left out, whatever the spaces and tabs
  at the end of the line.
- Where a wide space stands before the directives, they touch one another, and
  the end of the line or a comment touches the last one, the character is
  printed as one space with the rest of its run. So it does where a U+2028 or
  U+2029 stands there and the end of the line touches the last one.
- Where a wide space stands before the directives and spaces or tabs and another
  directive or a comment follow the first one, the character stays, and each run
  of spaces and tabs after it before a directive or the comment is printed as
  one space.
- Where a U+2028 or U+2029 stands before the directives, no comment follows the
  last one, and spaces or tabs and another directive follow the first one, the
  character is printed as one space with the spaces and tabs beside it, each run
  of spaces and tabs before another directive is printed as one space, and the
  spaces and tabs after the last one are left out.

  [test: a U+2028 before two directives that spaces separate, the text ends, in
  an accTitle line of a Wardley map] [test: a U+2028 before two directives that
  spaces separate, the text ends, in an accDescr line of a Wardley map]

- Where the text stands before the directives and a wide space stands between
  two of them, the line stays as written, whatever follows the last one.
- Where the text stands before the directives and a wide space stands after the
  last one, also after spaces or tabs, the line stays as written, whatever
  follows the character. A value with a directive inside its text stays as
  written too.

Where a comment follows the last directive, no U+2028 or U+2029 stands between
the text and the comment, the line meets those conditions, and neither of items
5 and 6 applies, a run of spaces and tabs before each directive and before the
comment is printed as one space (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves out the spaces
at the end of the line (item 1), as Prettier ends no line with whitespace.

Where a U+2028 or U+2029 stands inside the text of an accessibility line with no
directive before or inside the text, or the value holds directives only, and the
line meets those conditions, the spaces and tabs at the end of the line are left
out first, and the line that is left decides how it is printed. Item 6 of the
title list splits it where that item says so. Otherwise the following lines stay
as written, apart from one space before a comment that touches a directive, and
items 3 and 4 do not apply to them:

[fixture: accessibility/acc-of-directives-only] [test: a U+2028 inside a title
or accessibility line that one directive ends]

- A line with a U+2028 or U+2029 inside the text, or a line of directives only
  with a wide space, U+2028, or U+2029 before the first directive, where spaces,
  tabs, or wide spaces stand after the first directive, outside the directives
  and the comment.

  [test: a U+2028 inside a title or accessibility line that two spaced
  directives end] [test: U+2028 before two spaced directives of a title or
  accessibility line] [test: a no-break space before two spaced directives of a
  title or accessibility line] [test: wide spaces after the first directive that
  ends a title or accessibility text with a U+2028] [test: wide spaces before
  and after a directive of a title or accessibility line of directives only]
  [test: a comment that touches the second of two spaced directives of a title
  or accessibility line]

- Any other line of directives only, where spaces or tabs stand between two
  directives, or between the last one and a comment, and no wide space stands
  after the first directive, outside the directives and the comment.

  [fixture: accessibility/acc-of-directives-only] [test: a wide space in the
  comment of a title or accessibility line of directives only]

In a line of directives only with no wide space, U+2028, or U+2029 before the
first directive and a wide space after it, outside the directives and the
comment, the line stays as written from that wide space on, apart from one space
before a comment that touches a directive. Where a space or a tab follows the
colon in such a line, one space is printed before each directive that stands
before that wide space, also where it touches the one before, and spaces and
tabs between the last of those directives and the wide space are one space.

[test: touching directives before a wide space of a title or accessibility line]
[test: spaces before a wide space after the directives of a title or
accessibility line] [test: spaces after a wide space between the directives of a
title or accessibility line] [test: a comment that touches a directive after a
wide space of a title or accessibility line] [test: one space after the keyword
before a wide space between the directives of a title or accessibility line]

The other items print every other line as they print a line of any other text,
so each run of spaces and tabs before a directive, the one after the keyword
included, is one space.

[fixture: accessibility/acc-of-directives-only]

Where no U+2028 or U+2029 stands in the line, a `;` inside its comment makes no
difference to it, so a line that holds one only there is printed under the items
above.

[fixture: accessibility/acc-directive-then-comment-with-semicolon]

A line of `accTitle:` or `accDescr:` that holds a `;` is printed as the
accessibility lines of the other diagram types are, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says:
`accDescr:   A   B;` is printed `accDescr: A B;`.

[fixture: accessibility/acc-directives-end-blanks-dropped] [fixture:
accessibility/acc-directives-end-tabs-dropped] [fixture:
accessibility/acc-directives-in-the-text-kept] [fixture:
accessibility/acc-directives-then-comment] [fixture:
accessibility/acctitle-directives-end-at-the-end-of-the-text] [fixture:
accessibility/accdescr-directives-end-at-the-end-of-the-text] [fixture:
accessibility/acc-directives-end-before-comment-line-and-empty-line] [fixture:
wardley/accessibility/access-lines] [fixture:
wardley/accessibility/access-empty] [fixture:
wardley/accessibility/access-colon-touching] [test: a no-break space after the
last directive of an accTitle line of a Wardley map] [test: a no-break space
before the directive that ends an accTitle line of a Wardley map] [test: a
no-break space after the last directive of an accDescr line of a Wardley map]
[test: a no-break space before the directive that ends an accDescr line of a
Wardley map] [test: U+2028 before the directive that ends an accTitle line of a
Wardley map] [test: a no-break space before a directive that a space and a
comment follow in an accDescr line of a Wardley map] [test: the gap before the
colon of an accTitle line with a no-break space after its last directive of a
Wardley map] [test: U+3000 after the last directive of an accTitle line of a
Wardley map] [test: U+2028 after the last directive of an accTitle line of a
Wardley map] [test: U+2029 after the last directive of an accTitle line of a
Wardley map] [test: U+3000 before the directive that ends an accTitle line of a
Wardley map] [test: U+2029 before the directive that ends an accTitle line of a
Wardley map] [test: U+3000 after the last directive of an accDescr line of a
Wardley map] [test: U+2028 after the last directive of an accDescr line of a
Wardley map] [test: U+2029 after the last directive of an accDescr line of a
Wardley map] [test: U+3000 before the directive that ends an accDescr line of a
Wardley map] [test: U+2028 before the directive that ends an accDescr line of a
Wardley map] [test: U+2029 before the directive that ends an accDescr line of a
Wardley map] [test: a no-break space before a directive that a space and a
comment follow in an accTitle line of a Wardley map] [test: U+2028 before the
last directive, a space and a tab after it, in an accTitle line of a Wardley
map] [test: U+2029 before the last directive, a space and a tab after it, in an
accTitle line of a Wardley map] [test: a space, a tab, and a no-break space
after the last directive of an accTitle line of a Wardley map] [test: a space, a
tab, and U+3000 after the last directive of an accTitle line of a Wardley map]
[test: the gap before the colon of an accTitle line with U+3000 after its last
directive of a Wardley map] [test: a space, a tab, and U+2028 after the last
directive of an accTitle line of a Wardley map] [test: the gap before the colon
of an accTitle line with U+2028 after its last directive of a Wardley map]
[test: a space, a tab, and U+2029 after the last directive of an accTitle line
of a Wardley map] [test: the gap before the colon of an accTitle line with
U+2029 after its last directive of a Wardley map] [test: a semicolon before the
directive of an accTitle line of a Wardley map, spaces after it] [test: a
semicolon and spaces before the directive that ends an accTitle line of a
Wardley map] [test: a semicolon after the last directive of an accTitle line of
a Wardley map, spaces around it] [test: U+2028 before the last directive, a
space and a tab after it, in an accDescr line of a Wardley map] [test: U+2029
before the last directive, a space and a tab after it, in an accDescr line of a
Wardley map] [test: a space, a tab, and a no-break space after the last
directive of an accDescr line of a Wardley map] [test: the gap before the colon
of an accDescr line with a no-break space after its last directive of a Wardley
map] [test: a space, a tab, and U+3000 after the last directive of an accDescr
line of a Wardley map] [test: the gap before the colon of an accDescr line with
U+3000 after its last directive of a Wardley map] [test: a space, a tab, and
U+2028 after the last directive of an accDescr line of a Wardley map] [test: the
gap before the colon of an accDescr line with U+2028 after its last directive of
a Wardley map] [test: a space, a tab, and U+2029 after the last directive of an
accDescr line of a Wardley map] [test: the gap before the colon of an accDescr
line with U+2029 after its last directive of a Wardley map] [test: a semicolon
before the directive of an accDescr line of a Wardley map, spaces after it]
[test: a semicolon and spaces before the directive that ends an accDescr line of
a Wardley map] [test: a semicolon after the last directive of an accDescr line
of a Wardley map, spaces around it] [test: a semicolon before the directive of
an accTitle line of a Wardley map, a space and a comment after it] [test: a
semicolon and spaces before a directive that a comment touches in an accTitle
line of a Wardley map] [test: a comment that ends with a semicolon after the
last directive of an accTitle line of a Wardley map] [test: a comment that has a
space before its semicolon after the last directive of an accTitle line of a
Wardley map] [test: a comment that starts with a semicolon after the last
directive of an accTitle line of a Wardley map] [test: a semicolon before the
directive of an accDescr line of a Wardley map, a space and a comment after it]
[test: a semicolon and spaces before a directive that a comment touches in an
accDescr line of a Wardley map] [test: a comment that ends with a semicolon
after the last directive of an accDescr line of a Wardley map] [test: a comment
that has a space before its semicolon after the last directive of an accDescr
line of a Wardley map] [test: a comment that starts with a semicolon after the
last directive of an accDescr line of a Wardley map] [test: U+3000 before a
directive that a space and a comment follow in an accTitle line of a Wardley
map] [test: the gap before the colon of an accTitle line with U+2028 before the
last directive, a space and a tab after it of a Wardley map] [test: the gap
before the colon of an accTitle line with U+2029 before the last directive, a
space and a tab after it of a Wardley map] [test: the gap before the colon of an
accTitle line with a semicolon before the directive, spaces after it of a
Wardley map] [test: the gap before the colon of an accTitle line with a
semicolon and spaces before the directive that ends it of a Wardley map] [test:
the gap before the colon of an accTitle line with a semicolon after the last
directive of a Wardley map] [test: the gap before the colon of an accTitle line
with a space, a tab, and a no-break space after the last directive of a Wardley
map] [test: the gap before the colon of an accTitle line with a space, a tab,
and U+3000 after the last directive of a Wardley map] [test: the gap before the
colon of an accTitle line with a space, a tab, and U+2028 after the last
directive of a Wardley map] [test: the gap before the colon of an accTitle line
with a space, a tab, and U+2029 after the last directive of a Wardley map]
[test: a semicolon that the line rule ignores before the directive of an
accTitle line of a Wardley map, spaces after it] [test: U+3000 before a
directive that a space and a comment follow in an accDescr line of a Wardley
map] [test: the gap before the colon of an accDescr line with U+2028 before the
last directive, a space and a tab after it of a Wardley map] [test: the gap
before the colon of an accDescr line with U+2029 before the last directive, a
space and a tab after it of a Wardley map] [test: the gap before the colon of an
accDescr line with a semicolon before the directive, spaces after it of a
Wardley map] [test: the gap before the colon of an accDescr line with a
semicolon and spaces before the directive that ends it of a Wardley map] [test:
the gap before the colon of an accDescr line with a semicolon after the last
directive of a Wardley map] [test: the gap before the colon of an accDescr line
with a space, a tab, and a no-break space after the last directive of a Wardley
map] [test: the gap before the colon of an accDescr line with a space, a tab,
and U+3000 after the last directive of a Wardley map] [test: the gap before the
colon of an accDescr line with a space, a tab, and U+2028 after the last
directive of a Wardley map] [test: the gap before the colon of an accDescr line
with a space, a tab, and U+2029 after the last directive of a Wardley map]
[test: a semicolon that the line rule ignores before the directive of an
accDescr line of a Wardley map, spaces after it] [test: a semicolon that the
line rule ignores and spaces before the directive that ends an accTitle line of
a Wardley map] [test: a semicolon that the line rule ignores and spaces before
the directive that ends an accDescr line of a Wardley map] [test: the gap before
the colon of an accTitle line that holds only `a;` of a Wardley map] [test: the
gap before the colon of an accDescr line that holds only `a;` of a Wardley map]
[test: the gap before the colon of an accTitle line that holds only `style:#x;`
of a Wardley map] [test: the gap before the colon of an accTitle line with a
semicolon inside the directive, spaces after it, of a Wardley map] [test: the
gap before the colon of an accDescr line with a semicolon inside the directive
that ends it, of a Wardley map] [test: a semicolon inside the directive of an
accDescr line, spaces and a comment after it, of a Wardley map] [test: a
semicolon inside the directive that ends an accTitle line, spaces before it, of
a Wardley map] [test: a second semicolon touching the semicolon that the line
rule ignores, a tab and a directive after them, in an accTitle line of a Wardley
map] [test: spaces and a second semicolon after the semicolon that the line rule
ignores, a directive after them, in an accTitle line of a Wardley map] [test: a
second semicolon touching the semicolon that the line rule ignores, spaces and a
directive after them, in an accDescr line of a Wardley map] [test: U+2029 and a
directive after the semicolon that the line rule ignores, in an accTitle line of
a Wardley map] [test: U+2028 and a directive after the semicolon that the line
rule ignores, in an accDescr line of a Wardley map] [test: a no-break space and
a directive after the semicolon that the line rule ignores, in an accDescr line
of a Wardley map] [test: a tab before the text of a title that ends with a
semicolon, of a Wardley map] [test: spaces before the text of an accTitle line
that ends with a semicolon, of a Wardley map] [test: no gap before the text of
an accTitle line that ends with a semicolon, of a Wardley map] [test: a tab
before the text of an accDescr line that ends with a semicolon, of a Wardley
map] [test: the gap before the colon of an accTitle line that ends with a
semicolon, of a Wardley map] [test: the gap before the colon of an accDescr line
with a semicolon inside the last of two directives, of a Wardley map] [test:
U+000B before the directive that ends an accTitle line of a Wardley map] [test:
U+000B before a directive that a space and a comment follow in an accDescr line
of a Wardley map] [test: U+000B after the last directive of an accTitle line of
a Wardley map] [test: U+000B after the last directive and spaces of an accDescr
line, spaces after it, of a Wardley map] [test: U+000C before the directive that
ends an accTitle line of a Wardley map] [test: U+000C before a directive that a
space and a comment follow in an accDescr line of a Wardley map] [test: U+000C
after the last directive of an accTitle line of a Wardley map] [test: U+000C
after the last directive and spaces of an accDescr line, spaces after it, of a
Wardley map] [test: a no-break space after the last directive and spaces of an
accDescr line, spaces after it, of a Wardley map] [test: U+1680 before the
directive that ends an accTitle line of a Wardley map] [test: U+1680 before a
directive that a space and a comment follow in an accDescr line of a Wardley
map] [test: U+1680 after the last directive of an accTitle line of a Wardley
map] [test: U+1680 after the last directive and spaces of an accDescr line,
spaces after it, of a Wardley map] [test: U+2000 before the directive that ends
an accTitle line of a Wardley map] [test: U+2000 before a directive that a space
and a comment follow in an accDescr line of a Wardley map] [test: U+2000 after
the last directive of an accTitle line of a Wardley map] [test: U+2000 after the
last directive and spaces of an accDescr line, spaces after it, of a Wardley
map] [test: U+2001 before the directive that ends an accTitle line of a Wardley
map] [test: U+2001 before a directive that a space and a comment follow in an
accDescr line of a Wardley map] [test: U+2001 after the last directive of an
accTitle line of a Wardley map] [test: U+2001 after the last directive and
spaces of an accDescr line, spaces after it, of a Wardley map] [test: U+2002
before the directive that ends an accTitle line of a Wardley map] [test: U+2002
before a directive that a space and a comment follow in an accDescr line of a
Wardley map] [test: U+2002 after the last directive of an accTitle line of a
Wardley map] [test: U+2002 after the last directive and spaces of an accDescr
line, spaces after it, of a Wardley map] [test: U+2003 before the directive that
ends an accTitle line of a Wardley map] [test: U+2003 before a directive that a
space and a comment follow in an accDescr line of a Wardley map] [test: U+2003
after the last directive of an accTitle line of a Wardley map] [test: U+2003
after the last directive and spaces of an accDescr line, spaces after it, of a
Wardley map] [test: U+2004 before the directive that ends an accTitle line of a
Wardley map] [test: U+2004 before a directive that a space and a comment follow
in an accDescr line of a Wardley map] [test: U+2004 after the last directive of
an accTitle line of a Wardley map] [test: U+2004 after the last directive and
spaces of an accDescr line, spaces after it, of a Wardley map] [test: U+2005
before the directive that ends an accTitle line of a Wardley map] [test: U+2005
before a directive that a space and a comment follow in an accDescr line of a
Wardley map] [test: U+2005 after the last directive of an accTitle line of a
Wardley map] [test: U+2005 after the last directive and spaces of an accDescr
line, spaces after it, of a Wardley map] [test: U+2006 before the directive that
ends an accTitle line of a Wardley map] [test: U+2006 before a directive that a
space and a comment follow in an accDescr line of a Wardley map] [test: U+2006
after the last directive of an accTitle line of a Wardley map] [test: U+2006
after the last directive and spaces of an accDescr line, spaces after it, of a
Wardley map] [test: U+2007 before the directive that ends an accTitle line of a
Wardley map] [test: U+2007 before a directive that a space and a comment follow
in an accDescr line of a Wardley map] [test: U+2007 after the last directive of
an accTitle line of a Wardley map] [test: U+2007 after the last directive and
spaces of an accDescr line, spaces after it, of a Wardley map] [test: U+2008
before the directive that ends an accTitle line of a Wardley map] [test: U+2008
before a directive that a space and a comment follow in an accDescr line of a
Wardley map] [test: U+2008 after the last directive of an accTitle line of a
Wardley map] [test: U+2008 after the last directive and spaces of an accDescr
line, spaces after it, of a Wardley map] [test: U+2009 before the directive that
ends an accTitle line of a Wardley map] [test: U+2009 before a directive that a
space and a comment follow in an accDescr line of a Wardley map] [test: U+2009
after the last directive of an accTitle line of a Wardley map] [test: U+2009
after the last directive and spaces of an accDescr line, spaces after it, of a
Wardley map] [test: U+200A before the directive that ends an accTitle line of a
Wardley map] [test: U+200A before a directive that a space and a comment follow
in an accDescr line of a Wardley map] [test: U+200A after the last directive of
an accTitle line of a Wardley map] [test: U+200A after the last directive and
spaces of an accDescr line, spaces after it, of a Wardley map] [test: U+202F
before the directive that ends an accTitle line of a Wardley map] [test: U+202F
before a directive that a space and a comment follow in an accDescr line of a
Wardley map] [test: U+202F after the last directive of an accTitle line of a
Wardley map] [test: U+202F after the last directive and spaces of an accDescr
line, spaces after it, of a Wardley map] [test: U+205F before the directive that
ends an accTitle line of a Wardley map] [test: U+205F before a directive that a
space and a comment follow in an accDescr line of a Wardley map] [test: U+205F
after the last directive of an accTitle line of a Wardley map] [test: U+205F
after the last directive and spaces of an accDescr line, spaces after it, of a
Wardley map] [test: U+3000 after the last directive and spaces of an accDescr
line, spaces after it, of a Wardley map] [test: U+FEFF before the directive that
ends an accTitle line of a Wardley map] [test: U+FEFF before a directive that a
space and a comment follow in an accDescr line of a Wardley map] [test: U+FEFF
after the last directive of an accTitle line of a Wardley map] [test: U+FEFF
after the last directive and spaces of an accDescr line, spaces after it, of a
Wardley map] [test: a no-break space after the last directive of an accTitle
line, a comment touching it, of a Wardley map] [test: a no-break space after the
last directive of an accDescr line, spaces and a comment after it, of a Wardley
map] [test: U+2003 after the last directive of an accTitle line, a comment
touching it, of a Wardley map] [test: U+2003 after the last directive of an
accDescr line, spaces and a comment after it, of a Wardley map] [test: a
semicolon in the text, two directives with spaces between them, an accTitle
line, of a Wardley map] [test: a semicolon in the text, two directives that
touch, spaces before them, an accTitle line, of a Wardley map] [test: a
semicolon inside the first of two directives, a space between them, an accDescr
line, of a Wardley map] [test: a semicolon inside the last of two directives,
spaces after it, an accDescr line, of a Wardley map] [test: a semicolon inside
the last of two directives that end an accTitle line, spaces before both, of a
Wardley map] [test: a semicolon that touches two directives in an accTitle line,
of a Wardley map] [test: a semicolon after the last of two directives in an
accDescr line, spaces around it and a comment after it, of a Wardley map] [test:
a semicolon in the text, a no-break space after the last directive, an accTitle
line, of a Wardley map] [test: a semicolon inside the directive, a no-break
space after it, an accDescr line, of a Wardley map] [test: U+000B before two
directives that touch and end an accTitle line of a Wardley map] [test: U+000C
before two directives that touch and end an accTitle line of a Wardley map]
[test: a no-break space before two directives that touch and end an accTitle
line of a Wardley map] [test: U+1680 before two directives that touch and end an
accTitle line of a Wardley map] [test: U+2000 before two directives that touch
and end an accTitle line of a Wardley map] [test: U+2001 before two directives
that touch and end an accTitle line of a Wardley map] [test: U+2002 before two
directives that touch and end an accTitle line of a Wardley map] [test: U+2003
before two directives that touch and end an accTitle line of a Wardley map]
[test: U+2004 before two directives that touch and end an accTitle line of a
Wardley map] [test: U+2005 before two directives that touch and end an accTitle
line of a Wardley map] [test: U+2006 before two directives that touch and end an
accTitle line of a Wardley map] [test: U+2007 before two directives that touch
and end an accTitle line of a Wardley map] [test: U+2008 before two directives
that touch and end an accTitle line of a Wardley map] [test: U+2009 before two
directives that touch and end an accTitle line of a Wardley map] [test: U+200A
before two directives that touch and end an accTitle line of a Wardley map]
[test: U+202F before two directives that touch and end an accTitle line of a
Wardley map] [test: U+205F before two directives that touch and end an accTitle
line of a Wardley map] [test: U+3000 before two directives that touch and end an
accTitle line of a Wardley map] [test: U+FEFF before two directives that touch
and end an accTitle line of a Wardley map] [test: U+2028 before two directives
that touch and end an accTitle line of a Wardley map] [test: U+2029 before two
directives that touch and end an accTitle line of a Wardley map] [test: U+000B
before the first of two directives that a space separates, in an accTitle line
of a Wardley map] [test: U+000B before the first of two directives that spaces
separate, in an accTitle line of a Wardley map] [test: U+000C before the first
of two directives that a space separates, in an accTitle line of a Wardley map]
[test: U+000C before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: a no-break space before the first of two
directives that a space separates, in an accTitle line of a Wardley map] [test:
a no-break space before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+1680 before the first of two directives
that a space separates, in an accTitle line of a Wardley map] [test: U+1680
before the first of two directives that spaces separate, in an accTitle line of
a Wardley map] [test: U+2000 before the first of two directives that a space
separates, in an accTitle line of a Wardley map] [test: U+2000 before the first
of two directives that spaces separate, in an accTitle line of a Wardley map]
[test: U+2001 before the first of two directives that a space separates, in an
accTitle line of a Wardley map] [test: U+2001 before the first of two directives
that spaces separate, in an accTitle line of a Wardley map] [test: U+2002 before
the first of two directives that a space separates, in an accTitle line of a
Wardley map] [test: U+2002 before the first of two directives that spaces
separate, in an accTitle line of a Wardley map] [test: U+2003 before the first
of two directives that a space separates, in an accTitle line of a Wardley map]
[test: U+2003 before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2004 before the first of two directives
that a space separates, in an accTitle line of a Wardley map] [test: U+2004
before the first of two directives that spaces separate, in an accTitle line of
a Wardley map] [test: U+2005 before the first of two directives that a space
separates, in an accTitle line of a Wardley map] [test: U+2005 before the first
of two directives that spaces separate, in an accTitle line of a Wardley map]
[test: U+2006 before the first of two directives that a space separates, in an
accTitle line of a Wardley map] [test: U+2006 before the first of two directives
that spaces separate, in an accTitle line of a Wardley map] [test: U+2007 before
the first of two directives that a space separates, in an accTitle line of a
Wardley map] [test: U+2007 before the first of two directives that spaces
separate, in an accTitle line of a Wardley map] [test: U+2008 before the first
of two directives that a space separates, in an accTitle line of a Wardley map]
[test: U+2008 before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2009 before the first of two directives
that a space separates, in an accTitle line of a Wardley map] [test: U+2009
before the first of two directives that spaces separate, in an accTitle line of
a Wardley map] [test: U+200A before the first of two directives that a space
separates, in an accTitle line of a Wardley map] [test: U+200A before the first
of two directives that spaces separate, in an accTitle line of a Wardley map]
[test: U+202F before the first of two directives that a space separates, in an
accTitle line of a Wardley map] [test: U+202F before the first of two directives
that spaces separate, in an accTitle line of a Wardley map] [test: U+205F before
the first of two directives that a space separates, in an accTitle line of a
Wardley map] [test: U+205F before the first of two directives that spaces
separate, in an accTitle line of a Wardley map] [test: U+3000 before the first
of two directives that a space separates, in an accTitle line of a Wardley map]
[test: U+3000 before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+FEFF before the first of two directives
that a space separates, in an accTitle line of a Wardley map] [test: U+FEFF
before the first of two directives that spaces separate, in an accTitle line of
a Wardley map] [test: U+2028 before the first of two directives that a space
separates, in an accTitle line of a Wardley map] [test: U+2028 before the first
of two directives that spaces separate, in an accTitle line of a Wardley map]
[test: U+2029 before the first of two directives that a space separates, in an
accTitle line of a Wardley map] [test: U+2029 before the first of two directives
that spaces separate, in an accTitle line of a Wardley map] [test: U+000B
between two directives that end an accTitle line of a Wardley map] [test: U+000B
between two directives, spaces after the last, in an accDescr line of a Wardley
map] [test: U+000C between two directives that end an accTitle line of a Wardley
map] [test: U+000C between two directives, spaces after the last, in an accDescr
line of a Wardley map] [test: a no-break space between two directives that end
an accTitle line of a Wardley map] [test: a no-break space between two
directives, spaces after the last, in an accDescr line of a Wardley map] [test:
U+1680 between two directives that end an accTitle line of a Wardley map] [test:
U+1680 between two directives, spaces after the last, in an accDescr line of a
Wardley map] [test: U+2000 between two directives that end an accTitle line of a
Wardley map] [test: U+2000 between two directives, spaces after the last, in an
accDescr line of a Wardley map] [test: U+2001 between two directives that end an
accTitle line of a Wardley map] [test: U+2001 between two directives, spaces
after the last, in an accDescr line of a Wardley map] [test: U+2002 between two
directives that end an accTitle line of a Wardley map] [test: U+2002 between two
directives, spaces after the last, in an accDescr line of a Wardley map] [test:
U+2003 between two directives that end an accTitle line of a Wardley map] [test:
U+2003 between two directives, spaces after the last, in an accDescr line of a
Wardley map] [test: U+2004 between two directives that end an accTitle line of a
Wardley map] [test: U+2004 between two directives, spaces after the last, in an
accDescr line of a Wardley map] [test: U+2005 between two directives that end an
accTitle line of a Wardley map] [test: U+2005 between two directives, spaces
after the last, in an accDescr line of a Wardley map] [test: U+2006 between two
directives that end an accTitle line of a Wardley map] [test: U+2006 between two
directives, spaces after the last, in an accDescr line of a Wardley map] [test:
U+2007 between two directives that end an accTitle line of a Wardley map] [test:
U+2007 between two directives, spaces after the last, in an accDescr line of a
Wardley map] [test: U+2008 between two directives that end an accTitle line of a
Wardley map] [test: U+2008 between two directives, spaces after the last, in an
accDescr line of a Wardley map] [test: U+2009 between two directives that end an
accTitle line of a Wardley map] [test: U+2009 between two directives, spaces
after the last, in an accDescr line of a Wardley map] [test: U+200A between two
directives that end an accTitle line of a Wardley map] [test: U+200A between two
directives, spaces after the last, in an accDescr line of a Wardley map] [test:
U+202F between two directives that end an accTitle line of a Wardley map] [test:
U+202F between two directives, spaces after the last, in an accDescr line of a
Wardley map] [test: U+205F between two directives that end an accTitle line of a
Wardley map] [test: U+205F between two directives, spaces after the last, in an
accDescr line of a Wardley map] [test: U+3000 between two directives that end an
accTitle line of a Wardley map] [test: U+3000 between two directives, spaces
after the last, in an accDescr line of a Wardley map] [test: U+FEFF between two
directives that end an accTitle line of a Wardley map] [test: U+FEFF between two
directives, spaces after the last, in an accDescr line of a Wardley map] [test:
U+2028 between two directives that end an accTitle line of a Wardley map] [test:
U+2028 between two directives, spaces after the last, in an accDescr line of a
Wardley map] [test: U+2029 between two directives that end an accTitle line of a
Wardley map] [test: U+2029 between two directives, spaces after the last, in an
accDescr line of a Wardley map] [test: a no-break space between two directives,
a comment touching the last, in an accTitle line of a Wardley map] [test: a
no-break space between two directives, a space and a comment after the last, in
an accTitle line of a Wardley map] [test: a no-break space between two
directives, spaces and a comment after the last, in an accTitle line of a
Wardley map] [test: U+2003 between two directives, a comment touching the last,
in an accTitle line of a Wardley map] [test: U+2003 between two directives, a
space and a comment after the last, in an accTitle line of a Wardley map] [test:
U+2003 between two directives, spaces and a comment after the last, in an
accTitle line of a Wardley map] [test: a run before the directive after a U+2028
inside the text of an accTitle line of a Wardley map] [test: spaces after the
directive after a U+2028 inside the text of an accTitle line of a Wardley map]
[test: spaces after the last semicolon of an accTitle line, no directive, of a
Wardley map] [test: a tab after the last semicolon of an accDescr line, no
directive, of a Wardley map] [test: spaces after the semicolon that the line
rule ignores, no directive, in an accTitle line of a Wardley map] [test: a
semicolon inside a comment after the text of an accTitle line, no directive, of
a Wardley map] [test: a semicolon inside a comment after the text of an accDescr
line, no directive, of a Wardley map] [test: U+000B before a directive that a
comment touches in an accTitle line of a Wardley map] [test: U+000C before a
directive that a comment touches in an accTitle line of a Wardley map] [test: a
no-break space before a directive that a comment touches in an accTitle line of
a Wardley map] [test: U+1680 before a directive that a comment touches in an
accTitle line of a Wardley map] [test: U+2000 before a directive that a comment
touches in an accTitle line of a Wardley map] [test: U+2001 before a directive
that a comment touches in an accTitle line of a Wardley map] [test: U+2002
before a directive that a comment touches in an accTitle line of a Wardley map]
[test: U+2003 before a directive that a comment touches in an accTitle line of a
Wardley map] [test: U+2004 before a directive that a comment touches in an
accTitle line of a Wardley map] [test: U+2005 before a directive that a comment
touches in an accTitle line of a Wardley map] [test: U+2006 before a directive
that a comment touches in an accTitle line of a Wardley map] [test: U+2007
before a directive that a comment touches in an accTitle line of a Wardley map]
[test: U+2008 before a directive that a comment touches in an accTitle line of a
Wardley map] [test: U+2009 before a directive that a comment touches in an
accTitle line of a Wardley map] [test: U+200A before a directive that a comment
touches in an accTitle line of a Wardley map] [test: U+202F before a directive
that a comment touches in an accTitle line of a Wardley map] [test: U+205F
before a directive that a comment touches in an accTitle line of a Wardley map]
[test: U+3000 before a directive that a comment touches in an accTitle line of a
Wardley map] [test: U+FEFF before a directive that a comment touches in an
accTitle line of a Wardley map] [test: a no-break space and spaces before a
directive that a comment touches in an accTitle line of a Wardley map] [test: a
no-break space and a tab before the directive that ends an accTitle line of a
Wardley map] [test: U+000B and spaces before the first of two directives that
spaces separate, in an accTitle line of a Wardley map] [test: U+000C and spaces
before the first of two directives that spaces separate, in an accTitle line of
a Wardley map] [test: a no-break space and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+1680 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2000 and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+2001 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2002 and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+2003 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2004 and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+2005 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2006 and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+2007 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+2008 and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+2009 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+200A and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+202F and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+205F and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test:
U+3000 and spaces before the first of two directives that spaces separate, in an
accTitle line of a Wardley map] [test: U+FEFF and spaces before the first of two
directives that spaces separate, in an accTitle line of a Wardley map] [test: a
no-break space and a tab before the first of two directives that a space
separates, in an accTitle line of a Wardley map] [test: a no-break space before
the first of two directives that a tab separates, in an accTitle line of a
Wardley map] [test: U+2003 and a tab before the first of two directives that a
space separates, in an accTitle line of a Wardley map] [test: U+2003 before the
first of two directives that a tab separates, in an accTitle line of a Wardley
map] [test: U+2028 before the first of two directives that a tab separates, in
an accTitle line of a Wardley map] [test: U+2029 before the first of two
directives that a tab separates, in an accTitle line of a Wardley map] [test: a
U+2028 inside the directive that ends an accTitle line, spaces before it, of a
Wardley map] [test: a U+2028 inside the directive that ends an accTitle line,
spaces after it, of a Wardley map] [test: a U+2029 inside the directive that
ends an accTitle line, spaces before it, of a Wardley map] [test: a U+2029
inside the directive that ends an accTitle line, spaces after it, of a Wardley
map] [test: a line break inside the directive that ends an accTitle line, spaces
before it, of a Wardley map] [test: a line break inside the directive that ends
an accTitle line, spaces after it, of a Wardley map] [test: a U+2028 inside the
directive that ends an accDescr line, spaces before it, of a Wardley map] [test:
a U+2028 inside the directive that ends an accDescr line, spaces after it, of a
Wardley map] [test: a U+2029 inside the directive that ends an accDescr line,
spaces before it, of a Wardley map] [test: a U+2029 inside the directive that
ends an accDescr line, spaces after it, of a Wardley map] [test: a line break
inside the directive that ends an accDescr line, spaces before it, of a Wardley
map] [test: a line break inside the directive that ends an accDescr line, spaces
after it, of a Wardley map] [test: U+000B between the colon and the directive of
an accTitle line of directives only of a Wardley map] [test: U+000C between the
colon and the directive of an accTitle line of directives only of a Wardley map]
[test: a no-break space between the colon and the directive of an accTitle line
of directives only of a Wardley map] [test: U+1680 between the colon and the
directive of an accTitle line of directives only of a Wardley map] [test: U+2000
between the colon and the directive of an accTitle line of directives only of a
Wardley map] [test: U+2001 between the colon and the directive of an accTitle
line of directives only of a Wardley map] [test: U+2002 between the colon and
the directive of an accTitle line of directives only of a Wardley map] [test:
U+2003 between the colon and the directive of an accTitle line of directives
only of a Wardley map] [test: U+2004 between the colon and the directive of an
accTitle line of directives only of a Wardley map] [test: U+2005 between the
colon and the directive of an accTitle line of directives only of a Wardley map]
[test: U+2006 between the colon and the directive of an accTitle line of
directives only of a Wardley map] [test: U+2007 between the colon and the
directive of an accTitle line of directives only of a Wardley map] [test: U+2008
between the colon and the directive of an accTitle line of directives only of a
Wardley map] [test: U+2009 between the colon and the directive of an accTitle
line of directives only of a Wardley map] [test: U+200A between the colon and
the directive of an accTitle line of directives only of a Wardley map] [test:
U+202F between the colon and the directive of an accTitle line of directives
only of a Wardley map] [test: U+205F between the colon and the directive of an
accTitle line of directives only of a Wardley map] [test: U+3000 between the
colon and the directive of an accTitle line of directives only of a Wardley map]
[test: U+FEFF between the colon and the directive of an accTitle line of
directives only of a Wardley map] [test: a directive that touches the keyword of
a title of directives only of a Wardley map] [test: the gap before the colon of
an accDescr line of directives only of a Wardley map] [test: spaces after the
directive of an accDescr line of directives only of a Wardley map] [test: spaces
between two directives after a U+2028 inside the text of an accTitle line of a
Wardley map] [test: spaces after the directive after a U+2029 inside the text of
an accTitle line of a Wardley map] [test: a run before the directive after a
U+2029 inside the text of an accTitle line of a Wardley map] [test: a run before
two directives that touch after a U+2028 inside the text of an accTitle line of
a Wardley map] [test: spaces between two directives after a U+2028 inside the
text of an accDescr line of a Wardley map] [test: spaces after the directive
after a U+2029 inside the text of an accDescr line of a Wardley map] [test: a
run before the directive after a U+2029 inside the text of an accDescr line of a
Wardley map] [test: a run before two directives that touch after a U+2028 inside
the text of an accDescr line of a Wardley map] [test: released output that the
document does not state: U+000B after the last semicolon of an accTitle line, no
directive, of a Wardley map] [test: released output that the document does not
state: U+000C after the last semicolon of an accTitle line, no directive, of a
Wardley map] [test: released output that the document does not state: a no-break
space after the last semicolon of an accTitle line, no directive, of a Wardley
map] [test: released output that the document does not state: U+1680 after the
last semicolon of an accTitle line, no directive, of a Wardley map] [test:
released output that the document does not state: U+2000 after the last
semicolon of an accTitle line, no directive, of a Wardley map] [test: released
output that the document does not state: U+2001 after the last semicolon of an
accTitle line, no directive, of a Wardley map] [test: released output that the
document does not state: U+2002 after the last semicolon of an accTitle line, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2003 after the last semicolon of an accTitle line, no directive, of a
Wardley map] [test: released output that the document does not state: U+2004
after the last semicolon of an accTitle line, no directive, of a Wardley map]
[test: released output that the document does not state: U+2005 after the last
semicolon of an accTitle line, no directive, of a Wardley map] [test: released
output that the document does not state: U+2006 after the last semicolon of an
accTitle line, no directive, of a Wardley map] [test: released output that the
document does not state: U+2007 after the last semicolon of an accTitle line, no
directive, of a Wardley map] [test: released output that the document does not
state: U+2008 after the last semicolon of an accTitle line, no directive, of a
Wardley map] [test: released output that the document does not state: U+2009
after the last semicolon of an accTitle line, no directive, of a Wardley map]
[test: released output that the document does not state: U+200A after the last
semicolon of an accTitle line, no directive, of a Wardley map] [test: released
output that the document does not state: U+202F after the last semicolon of an
accTitle line, no directive, of a Wardley map] [test: released output that the
document does not state: U+205F after the last semicolon of an accTitle line, no
directive, of a Wardley map] [test: released output that the document does not
state: U+3000 after the last semicolon of an accTitle line, no directive, of a
Wardley map] [test: released output that the document does not state: U+FEFF
after the last semicolon of an accTitle line, no directive, of a Wardley map]
[test: released output that the document does not state: U+2028 after the last
semicolon of an accTitle line, no directive, of a Wardley map] [test: released
output that the document does not state: U+2029 after the last semicolon of an
accTitle line, no directive, of a Wardley map] [test: released output that the
document does not state: spaces between the last semicolon of an accDescr line
and a comment, no directive, of a Wardley map] [test: a wide space before two
directives that spaces separate, in an accDescr line of a Wardley map] [test: a
wide space before two directives that touch and a comment that touches the last,
in an accTitle line of a Wardley map] [test: a wide space before two directives
that touch and a comment that touches the last, in an accDescr line of a Wardley
map] [test: a U+2028 before two directives that touch, in an accDescr line of a
Wardley map] [test: a U+2028 before a directive that spaces follow, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that spaces
follow, in an accDescr line of a Wardley map] [test: a U+2028 before two
directives that spaces separate, in an accDescr line of a Wardley map] [test: a
U+2028 inside the text, spaces before the directive, in an accDescr line of a
Wardley map] [test: a value of directives only, spaces after the directive, in
an accTitle line of a Wardley map] [test: a directive inside the text, spaces
before and after the last directive, in an accTitle line of a Wardley map]
[test: a directive inside the text, spaces before and after the last directive,
in an accDescr line of a Wardley map] [test: a `;` and no directive, in an
accTitle line of a Wardley map] [test: a `;` and no directive, in an accDescr
line of a Wardley map] [test: a `;` and no directive, the gap before the colon
of accTitle is a space, in an accTitle line of a Wardley map] [test: a `;` and
no directive, the gap before the colon of accTitle is a tab, in an accTitle line
of a Wardley map] [test: a `;` and no directive, the gap before the colon of
accDescr is a space, in an accDescr line of a Wardley map] [test: a `;` and no
directive, the gap before the colon of accDescr is a tab, in an accDescr line of
a Wardley map] [test: a `;` in the text, spaces between two directives, in an
accDescr line of a Wardley map] [test: a `;` between two directives, spaces
around it, in an accTitle line of a Wardley map] [test: a `;` between two
directives, spaces around it, in an accDescr line of a Wardley map] [test: a `;`
after the last directive, in an accTitle line of a Wardley map] [test: a `;`
after the last directive, in an accDescr line of a Wardley map] [test: released
output that the document does not state: a `;` and no directive, the gap before
the colon of accTitle is a space, a U+2028 stands before the text, in an
accTitle line of a Wardley map] [test: released output that the document does
not state: a `;` and no directive, a U+2028 stands before the text of accTitle,
in an accTitle line of a Wardley map] [test: released output that the document
does not state: a `;` and no directive, the gap before the colon of accDescr is
a space, a U+2028 stands before the text, in an accDescr line of a Wardley map]
[test: released output that the document does not state: a `;` and no directive,
a U+2028 stands before the text of accDescr, in an accDescr line of a Wardley
map] [test: a `;` after the last directive, a U+2028 before the directives, a
comment after it, in an accTitle line of a Wardley map] [test: a `;` after the
last directive, a U+2028 before the directives, a comment after it, in an
accDescr line of a Wardley map] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, in an accTitle line of a Wardley
map] [test: a `;` between two directives, a U+2028 before the directives, a
comment after them, in an accDescr line of a Wardley map] [test: a `;` and no
directive, a U+2028 and a space stand before the text of accTitle, the gap
before the colon is a space, in an accTitle line of a Wardley map] [test: a `;`
and no directive, a U+2029 and two spaces stand before the text of accTitle, in
an accTitle line of a Wardley map] [test: a `;` and no directive, a U+2028 and a
space stand before the text of accDescr, the gap before the colon is a space, in
an accDescr line of a Wardley map] [test: a `;` and no directive, a U+2029 and
two spaces stand before the text of accDescr, in an accDescr line of a Wardley
map] [test: two U+2028 before the directive that ends an accTitle line, of a
Wardley map] [test: U+2029 and U+2028 before the directive that ends an accDescr
line, of a Wardley map] [test: two U+2028 before the directive that ends an
accTitle line, spaces after it, of a Wardley map] [test: two U+2029 before a
directive that a space and another directive follow in an accDescr line, of a
Wardley map] [test: a U+2028 inside the directive that ends an accDescr line,
spaces before it, a comment after two spaces, of a Wardley map] [test: a line
break inside the directive that ends an accTitle line, a comment after two
spaces, of a Wardley map] [test: a directive that starts the text of a title,
tabs before and after it, of a Wardley map] [test: a directive that touches the
keyword of a title, a space and a text after it, of a Wardley map] [test: a
directive that touches the colon of an accTitle line, a space and a text after
it, of a Wardley map] [test: a directive that starts the text of an accTitle
line, two spaces and a text after it, spaces at the end, of a Wardley map]
[test: a directive that starts the text of an accDescr line, two spaces and a
text after it, spaces at the end, of a Wardley map] [test: a `;` at the end of a
title, a tab after the keyword, spaces after the `;`, of a Wardley map] [test: a
`;` at the end of an accDescr line, a run of spaces inside the text, of a
Wardley map] [test: a `;` at the end of an accTitle line, a tab after the colon,
spaces after the `;`, of a Wardley map] [test: a `;` at the end of an accDescr
line, a gap before the colon, of a Wardley map] [test: a comment after the text
of an accTitle line, spaces before it, of a Wardley map] [test: a comment after
the text of an accDescr line, spaces before it, of a Wardley map] [test: a run
of spaces inside the text of an accDescr line, of a Wardley map] [test: a run of
spaces inside the text of an accTitle line, of a Wardley map] [test: a run of
spaces inside a quoted string in an accDescr line, of a Wardley map] [test: text
after the `;` that the line rule ignores in an accDescr line, runs before and
after it, of a Wardley map] [test: nothing after the `;` that the line rule
ignores in an accDescr line, runs before it, of a Wardley map] [test: two
touching `;` that the line rule reads in an accDescr line, a run before them, of
a Wardley map] [test: text after the `;` that the line rule ignores in an
accTitle line, of a Wardley map] [test: a `;` inside the comment at the end of
an accTitle line, a gap before the colon, spaces at the end, of a Wardley map]
[test: a gap before and after the colon of an accTitle line, nothing after the
`;` that the line rule ignores, of a Wardley map] [test: U+2028 before a
directive that a comment touches, a line follows, in an accTitle line of a
Wardley map] [test: U+2028 before a directive that a comment touches, the text
ends, in an accTitle line of a Wardley map] [test: U+2028 before a directive
that a comment follows after spaces, a line follows, in an accTitle line of a
Wardley map] [test: U+2028 before a directive that a comment follows after
spaces, the text ends, in an accTitle line of a Wardley map] [test: U+2029
before a directive that a comment touches, a line follows, in an accTitle line
of a Wardley map] [test: U+2029 before a directive that a comment touches, the
text ends, in an accTitle line of a Wardley map] [test: U+2029 before a
directive that a comment follows after spaces, a line follows, in an accTitle
line of a Wardley map] [test: U+2029 before a directive that a comment follows
after spaces, the text ends, in an accTitle line of a Wardley map] [test: U+2028
before a directive that a comment touches, a line follows, in an accDescr line
of a Wardley map] [test: U+2028 before a directive that a comment touches, the
text ends, in an accDescr line of a Wardley map] [test: U+2028 before a
directive that a comment follows after spaces, a line follows, in an accDescr
line of a Wardley map] [test: U+2028 before a directive that a comment follows
after spaces, the text ends, in an accDescr line of a Wardley map] [test: U+2029
before a directive that a comment touches, a line follows, in an accDescr line
of a Wardley map] [test: U+2029 before a directive that a comment touches, the
text ends, in an accDescr line of a Wardley map] [test: U+2029 before a
directive that a comment follows after spaces, a line follows, in an accDescr
line of a Wardley map] [test: U+2029 before a directive that a comment follows
after spaces, the text ends, in an accDescr line of a Wardley map] [test: a
U+2028 inside the text, a directive, and a comment after spaces, in an accTitle
line of a Wardley map] [test: a U+2028 inside the text, a directive that a
comment touches, in an accTitle line of a Wardley map] [test: a U+2029 inside
the text, a directive, and a comment after spaces, in an accDescr line of a
Wardley map] [test: a U+2028 inside the text, two directives that touch, and a
comment after spaces, in an accDescr line of a Wardley map] [test: a wide space
before two directives that spaces separate, the text ends, in an accTitle line
of a Wardley map] [test: a wide space before two directives that spaces
separate, the text ends, in an accDescr line of a Wardley map] [test: a wide
space before a directive that spaces and a comment follow, the text ends, in an
accTitle line of a Wardley map] [test: a wide space before a directive that
spaces and a comment follow, the text ends, in an accDescr line of a Wardley
map] [test: a wide space before two directives that touch and a comment that
touches the last, the text ends, in an accTitle line of a Wardley map] [test: a
wide space before two directives that touch and a comment that touches the last,
the text ends, in an accDescr line of a Wardley map] [test: a U+2028 before two
directives that touch, the text ends, in an accTitle line of a Wardley map]
[test: a U+2028 before two directives that touch, the text ends, in an accDescr
line of a Wardley map] [test: a U+2028 before a directive that spaces follow,
the text ends, in an accTitle line of a Wardley map] [test: a U+2028 before a
directive that spaces follow, the text ends, in an accDescr line of a Wardley
map] [test: a U+2028 before two directives that spaces separate, the text ends,
in an accTitle line of a Wardley map] [test: a U+2028 before two directives that
spaces separate, the text ends, in an accDescr line of a Wardley map] [test: a
directive that holds a line break, spaces before it, the text ends, in an
accTitle line of a Wardley map] [test: a directive that holds a line break,
spaces before it, the text ends, in an accDescr line of a Wardley map] [test: a
directive that holds a U+2028, spaces before it, the text ends, in an accTitle
line of a Wardley map] [test: a directive that holds a U+2028, spaces before it,
the text ends, in an accDescr line of a Wardley map] [test: a U+2028 inside the
text, spaces before the directive, the text ends, in an accTitle line of a
Wardley map] [test: a U+2028 inside the text, spaces before the directive, the
text ends, in an accDescr line of a Wardley map] [test: a value of directives
only, spaces after the directive, the text ends, in an accTitle line of a
Wardley map] [test: a value of directives only, spaces after the directive, the
text ends, in an accDescr line of a Wardley map] [test: a directive inside the
text, spaces before and after the last directive, the text ends, in an accTitle
line of a Wardley map] [test: a directive inside the text, spaces before and
after the last directive, the text ends, in an accDescr line of a Wardley map]
[test: a `;` and no directive, the text ends, in an accTitle line of a Wardley
map] [test: a `;` and no directive, the text ends, in an accDescr line of a
Wardley map] [test: a `;` and no directive, the gap before the colon of accTitle
is a space, the text ends, in an accTitle line of a Wardley map] [test: a `;`
and no directive, the gap before the colon of accTitle is a tab, the text ends,
in an accTitle line of a Wardley map] [test: a `;` and no directive, the gap
before the colon of accDescr is a space, the text ends, in an accDescr line of a
Wardley map] [test: a `;` and no directive, the gap before the colon of accDescr
is a tab, the text ends, in an accDescr line of a Wardley map] [test: a `;` in
the text, spaces before the directive, the text ends, in an accTitle line of a
Wardley map] [test: a `;` in the text, spaces before the directive, the text
ends, in an accDescr line of a Wardley map] [test: a `;` in the text, spaces
between two directives, the text ends, in an accTitle line of a Wardley map]
[test: a `;` in the text, spaces between two directives, the text ends, in an
accDescr line of a Wardley map] [test: a `;` between two directives, spaces
around it, the text ends, in an accTitle line of a Wardley map] [test: a `;`
between two directives, spaces around it, the text ends, in an accDescr line of
a Wardley map] [test: a `;` after the last directive, the text ends, in an
accTitle line of a Wardley map] [test: a `;` after the last directive, the text
ends, in an accDescr line of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, the text ends, in an accTitle line of a
Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a comment line follows, in an accTitle line of a Wardley map] [test: a
U+2028 before a directive that spaces and a comment follow, an empty line
follows, in an accTitle line of a Wardley map] [test: a U+2028 before a
directive that spaces and a comment follow, a line of whitespace follows, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that spaces
and a comment follow, a directive line follows, in an accTitle line of a Wardley
map] [test: a U+2028 before a directive that spaces and a comment follow, a
comment line and a statement follow, in an accTitle line of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, an empty
line and a statement follow, in an accTitle line of a Wardley map] [test: a
U+2028 before a directive that spaces and a comment follow, the text ends, in an
accDescr line of a Wardley map] [test: a U+2028 before a directive that spaces
and a comment follow, a comment line follows, in an accDescr line of a Wardley
map] [test: a U+2028 before a directive that spaces and a comment follow, an
empty line follows, in an accDescr line of a Wardley map] [test: a U+2028 before
a directive that spaces and a comment follow, a line of whitespace follows, in
an accDescr line of a Wardley map] [test: a U+2028 before a directive that
spaces and a comment follow, a directive line follows, in an accDescr line of a
Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a comment line and a statement follow, in an accDescr line of a Wardley
map] [test: a U+2028 before a directive that spaces and a comment follow, an
empty line and a statement follow, in an accDescr line of a Wardley map] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, the text ends, in an accTitle line of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
comment line follows, in an accTitle line of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, an
empty line follows, in an accTitle line of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a line of
whitespace follows, in an accTitle line of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a directive
line follows, in an accTitle line of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a comment line and
a statement follow, in an accTitle line of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, an empty line
and a statement follow, in an accTitle line of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, the
text ends, in an accDescr line of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a comment line
follows, in an accDescr line of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, an empty line
follows, in an accDescr line of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of
whitespace follows, in an accDescr line of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a directive
line follows, in an accDescr line of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a comment line and
a statement follow, in an accDescr line of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, an empty line
and a statement follow, in an accDescr line of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, the text ends, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that a wide
space and a comment follow, a comment line follows, in an accTitle line of a
Wardley map] [test: a U+2028 before a directive that a wide space and a comment
follow, an empty line follows, in an accTitle line of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, a line of
whitespace follows, in an accTitle line of a Wardley map] [test: a U+2028 before
a directive that a wide space and a comment follow, a directive line follows, in
an accTitle line of a Wardley map] [test: a U+2028 before a directive that a
wide space and a comment follow, a comment line and a statement follow, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that a wide
space and a comment follow, an empty line and a statement follow, in an accTitle
line of a Wardley map] [test: a U+2028 before a directive that a wide space and
a comment follow, the text ends, in an accDescr line of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, a comment line
follows, in an accDescr line of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, an empty line follows, in an
accDescr line of a Wardley map] [test: a U+2028 before a directive that a wide
space and a comment follow, a line of whitespace follows, in an accDescr line of
a Wardley map] [test: a U+2028 before a directive that a wide space and a
comment follow, a directive line follows, in an accDescr line of a Wardley map]
[test: a U+2028 before a directive that a wide space and a comment follow, a
comment line and a statement follow, in an accDescr line of a Wardley map]
[test: a U+2028 before a directive that a wide space and a comment follow, an
empty line and a statement follow, in an accDescr line of a Wardley map] [test:
released output that the document does not state: a `;` and no directive, the
gap before the colon of accTitle is a space, a U+2028 stands before the text,
the text ends, in an accTitle line of a Wardley map] [test: released output that
the document does not state: a `;` and no directive, a U+2028 stands before the
text of accTitle, the text ends, in an accTitle line of a Wardley map] [test:
released output that the document does not state: a `;` and no directive, the
gap before the colon of accDescr is a space, a U+2028 stands before the text,
the text ends, in an accDescr line of a Wardley map] [test: released output that
the document does not state: a `;` and no directive, a U+2028 stands before the
text of accDescr, the text ends, in an accDescr line of a Wardley map] [test: a
U+2028 before a directive that spaces and a comment follow, an indented
directive line follows, in an accTitle line of a Wardley map] [test: a U+2028
before a directive that spaces and a comment follow, a directive and spaces
follow, in an accTitle line of a Wardley map] [test: a U+2028 before a directive
that spaces and a comment follow, two directives that touch follow, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that spaces
and a comment follow, a directive and a comment on a line follow, in an accTitle
line of a Wardley map] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a no-break space follows, in an accTitle line of a
Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, a line of a tab follows, in an accTitle line of a Wardley map] [test: a
U+2028 before a directive that spaces and a comment follow, an indented comment
line follows, in an accTitle line of a Wardley map] [test: a U+2028 before a
directive that spaces and a comment follow, an indented directive line follows,
in an accDescr line of a Wardley map] [test: a U+2028 before a directive that
spaces and a comment follow, a directive and spaces follow, in an accDescr line
of a Wardley map] [test: a U+2028 before a directive that spaces and a comment
follow, two directives that touch follow, in an accDescr line of a Wardley map]
[test: a U+2028 before a directive that spaces and a comment follow, a directive
and a comment on a line follow, in an accDescr line of a Wardley map] [test: a
U+2028 before a directive that spaces and a comment follow, a line of a no-break
space follows, in an accDescr line of a Wardley map] [test: a U+2028 before a
directive that spaces and a comment follow, a line of a tab follows, in an
accDescr line of a Wardley map] [test: a U+2028 before a directive that spaces
and a comment follow, an indented comment line follows, in an accDescr line of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, an indented directive line follows, in an accTitle line of
a Wardley map] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a directive and spaces follow, in an accTitle
line of a Wardley map] [test: a U+2028 before two directives that a wide space
separates, a comment after them, two directives that touch follow, in an
accTitle line of a Wardley map] [test: a U+2028 before two directives that a
wide space separates, a comment after them, a directive and a comment on a line
follow, in an accTitle line of a Wardley map] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of a
no-break space follows, in an accTitle line of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, a line
of a tab follows, in an accTitle line of a Wardley map] [test: a U+2028 before
two directives that a wide space separates, a comment after them, an indented
comment line follows, in an accTitle line of a Wardley map] [test: a U+2028
before two directives that a wide space separates, a comment after them, an
indented directive line follows, in an accDescr line of a Wardley map] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a directive and spaces follow, in an accDescr line of a Wardley map] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
two directives that touch follow, in an accDescr line of a Wardley map] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a directive and a comment on a line follow, in an accDescr line of a Wardley
map] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a line of a no-break space follows, in an accDescr line of a
Wardley map] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of a tab follows, in an accDescr line of a Wardley
map] [test: a U+2028 before two directives that a wide space separates, a
comment after them, an indented comment line follows, in an accDescr line of a
Wardley map] [test: a U+2028 before a directive that a wide space and a comment
follow, an indented directive line follows, in an accTitle line of a Wardley
map] [test: a U+2028 before a directive that a wide space and a comment follow,
a directive and spaces follow, in an accTitle line of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, two directives
that touch follow, in an accTitle line of a Wardley map] [test: a U+2028 before
a directive that a wide space and a comment follow, a directive and a comment on
a line follow, in an accTitle line of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of a no-break space
follows, in an accTitle line of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of a tab follows, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that a wide
space and a comment follow, an indented comment line follows, in an accTitle
line of a Wardley map] [test: a U+2028 before a directive that a wide space and
a comment follow, an indented directive line follows, in an accDescr line of a
Wardley map] [test: a U+2028 before a directive that a wide space and a comment
follow, a directive and spaces follow, in an accDescr line of a Wardley map]
[test: a U+2028 before a directive that a wide space and a comment follow, two
directives that touch follow, in an accDescr line of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, a directive
and a comment on a line follow, in an accDescr line of a Wardley map] [test: a
U+2028 before a directive that a wide space and a comment follow, a line of a
no-break space follows, in an accDescr line of a Wardley map] [test: a U+2028
before a directive that a wide space and a comment follow, a line of a tab
follows, in an accDescr line of a Wardley map] [test: a U+2028 before a
directive that a wide space and a comment follow, an indented comment line
follows, in an accDescr line of a Wardley map] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, the text ends, in
an accTitle line of a Wardley map] [test: a `;` after the last directive, a
U+2028 before the directives, a comment after it, the text ends, in an accDescr
line of a Wardley map] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, the text ends, in an accTitle line of a
Wardley map] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, the text ends, in an accDescr line of a
Wardley map] [test: a U+2028 after the last directive that spaces and a comment
follow, the text ends, in an accTitle line of a Wardley map] [test: a U+2028
after the last directive that spaces and a comment follow, a comment line
follows, in an accTitle line of a Wardley map] [test: a U+2028 after the last
directive that spaces and a comment follow, an empty line follows, in an
accTitle line of a Wardley map] [test: a U+2028 after the last directive that
spaces and a comment follow, a line of whitespace follows, in an accTitle line
of a Wardley map] [test: a U+2028 after the last directive that spaces and a
comment follow, a directive line follows, in an accTitle line of a Wardley map]
[test: a U+2028 after the last directive that spaces and a comment follow, a
comment line and a statement follow, in an accTitle line of a Wardley map]
[test: a U+2028 after the last directive that spaces and a comment follow, an
empty line and a statement follow, in an accTitle line of a Wardley map] [test:
a U+2028 after the last directive that spaces and a comment follow, the text
ends, in an accDescr line of a Wardley map] [test: a U+2028 after the last
directive that spaces and a comment follow, a comment line follows, in an
accDescr line of a Wardley map] [test: a U+2028 after the last directive that
spaces and a comment follow, an empty line follows, in an accDescr line of a
Wardley map] [test: a U+2028 after the last directive that spaces and a comment
follow, a line of whitespace follows, in an accDescr line of a Wardley map]
[test: a U+2028 after the last directive that spaces and a comment follow, a
directive line follows, in an accDescr line of a Wardley map] [test: a U+2028
after the last directive that spaces and a comment follow, a comment line and a
statement follow, in an accDescr line of a Wardley map] [test: a U+2028 after
the last directive that spaces and a comment follow, an empty line and a
statement follow, in an accDescr line of a Wardley map] [test: a U+2028 between
two directives, spaces and a comment after the last one, the text ends, in an
accTitle line of a Wardley map] [test: a U+2028 between two directives, spaces
and a comment after the last one, a comment line follows, in an accTitle line of
a Wardley map] [test: a U+2028 between two directives, spaces and a comment
after the last one, an empty line follows, in an accTitle line of a Wardley map]
[test: a U+2028 between two directives, spaces and a comment after the last one,
a line of whitespace follows, in an accTitle line of a Wardley map] [test: a
U+2028 between two directives, spaces and a comment after the last one, a
directive line follows, in an accTitle line of a Wardley map] [test: a U+2028
between two directives, spaces and a comment after the last one, a comment line
and a statement follow, in an accTitle line of a Wardley map] [test: a U+2028
between two directives, spaces and a comment after the last one, an empty line
and a statement follow, in an accTitle line of a Wardley map] [test: a U+2028
between two directives, spaces and a comment after the last one, the text ends,
in an accDescr line of a Wardley map] [test: a U+2028 between two directives,
spaces and a comment after the last one, a comment line follows, in an accDescr
line of a Wardley map] [test: a U+2028 between two directives, spaces and a
comment after the last one, an empty line follows, in an accDescr line of a
Wardley map] [test: a U+2028 between two directives, spaces and a comment after
the last one, a line of whitespace follows, in an accDescr line of a Wardley
map] [test: a U+2028 between two directives, spaces and a comment after the last
one, a directive line follows, in an accDescr line of a Wardley map] [test: a
U+2028 between two directives, spaces and a comment after the last one, a
comment line and a statement follow, in an accDescr line of a Wardley map]
[test: a U+2028 between two directives, spaces and a comment after the last one,
an empty line and a statement follow, in an accDescr line of a Wardley map]
[test: a `;` and no directive, a U+2028 and a space stand before the text of
accTitle, the gap before the colon is a space, the text ends, in an accTitle
line of a Wardley map] [test: a `;` and no directive, a U+2029 and two spaces
stand before the text of accTitle, the text ends, in an accTitle line of a
Wardley map] [test: a `;` and no directive, a U+2028 and a space stand before
the text of accDescr, the gap before the colon is a space, the text ends, in an
accDescr line of a Wardley map] [test: a `;` and no directive, a U+2029 and two
spaces stand before the text of accDescr, the text ends, in an accDescr line of
a Wardley map] [test: a directive that two spaces follow, before a comment line
after a U+2028 before a directive, the text ends, in an accTitle line of a
Wardley map] [test: a directive that two spaces follow, before a comment line
after a U+2028 before a directive, the text ends, in an accDescr line of a
Wardley map] [test: U+2028 between two directives and after the last, a comment
follows after spaces, the text ends, in an accTitle line of a Wardley map]
[test: U+2028 between two directives and after the last, a comment follows after
spaces, the text ends, in an accDescr line of a Wardley map] [test: U+2028
between two directives and after the last, two spaces after the first, a comment
touches the last U+2028, the text ends, in an accTitle line of a Wardley map]
[test: U+2028 between two directives and after the last, two spaces after the
first, a comment touches the last U+2028, the text ends, in an accDescr line of
a Wardley map] [test: U+2028 between the first and the second of three
directives and between the second and the third, a comment follows the third
after a space, the text ends, in an accTitle line of a Wardley map] [test:
U+2028 between the first and the second of three directives and between the
second and the third, a comment follows the third after a space, the text ends,
in an accDescr line of a Wardley map] [test: accTitle with a gap before the
colon, a `;` before a U+2028, the text ends, in an accTitle line of a Wardley
map] [test: released output that the document does not state: accTitle with a
gap before the colon, a `;` after the U+2028, the text ends, in an accTitle line
of a Wardley map] [test: accDescr with a gap before the colon, a `;` before a
U+2028, the text ends, in an accDescr line of a Wardley map] [test: released
output that the document does not state: accDescr with a gap before the colon, a
`;` after the U+2028, the text ends, in an accDescr line of a Wardley map]
[test: accTitle with a gap before the colon, a `;` inside a directive that
touches the text, the text ends, in an accTitle line of a Wardley map] [test:
accTitle with a gap before the colon, a `;` inside a comment after the text, the
text ends, in an accTitle line of a Wardley map] [test: accTitle with a gap
before the colon, a `;` right after the colon and a U+2028 after it, the text
ends, in an accTitle line of a Wardley map] [test: a `;` before the U+2028
between two directives, a comment follows the last directive after two spaces,
the text ends, in an accTitle line of a Wardley map] [test: two U+2028 with two
spaces on each side between two directives, a comment follows the last directive
after two spaces, the text ends, in an accTitle line of a Wardley map] [test:
released output that the document does not state: accTitle with a gap before the
colon, a U+2028 before a `;`, and a second U+2028 after the `;`, the text ends,
in an accTitle line of a Wardley map] [test: released output that the document
does not state: accDescr with a gap before the colon, a U+2028 before a `;`, and
a second U+2028 after the `;`, the text ends, in an accDescr line of a Wardley
map] [test: accTitle with a gap before the colon, a `;` before two U+2028, the
text ends, in an accTitle line of a Wardley map] [test: accTitle with a gap
before the colon, a `;` inside a directive that a U+2028 follows, the text ends,
in an accTitle line of a Wardley map] [test: accTitle with a gap before the
colon, a `;` inside a comment that a U+2028 follows, the text ends, in an
accTitle line of a Wardley map] [test: accTitle with a gap before the colon, a
U+2028 inside a directive and a `;` after it inside the same directive, the text
ends, in an accTitle line of a Wardley map] [test: accTitle with a gap before
the colon, a U+2028 inside a directive and no `;`, the text ends, in an accTitle
line of a Wardley map] [test: accTitle with a gap before the colon, a U+2028
inside a directive and a `;` inside a directive after it, the text ends, in an
accTitle line of a Wardley map] [test: accTitle with a gap before the colon, a
U+2028 inside a comment and a `;` after it in the comment, the text ends, in an
accTitle line of a Wardley map] [test: accTitle with a gap before the colon, a
U+2028 inside a comment and no `;`, the text ends, in an accTitle line of a
Wardley map] [test: a U+2028 between the text and a directive, a U+2028 between
the directive and the comment, an empty line and a statement follow, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that a
comment follows after two spaces, an empty line and a statement follow, in an
accTitle line of a Wardley map] [test: a U+2028 before a directive that a
comment follows after two spaces, a comment line follows, in an accTitle line of
a Wardley map] [test: a comment after the last directive after two spaces, a
comment line that holds a `;` follows, in an accTitle line of a Wardley map]

A description block on one line follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
A block of one line of text with a directive after its `}` is printed in the
form with the colon too, the directive after one space: `accDescr {`, `first` on
a line, and `} %%{x}%%` are printed `accDescr: first %%{x}%%`.

[fixture: wardley/accessibility/description-tight] [fixture:
wardley/accessibility/description-edges] [fixture:
wardley/accessibility/description-opener-newline] [fixture:
wardley/accessibility/description-block-directive-after-brace]

In a block that keeps its braces, separate the keyword and `{` by one ordinary
space even when written touching, compact whitespace-only interiors to `{}`
because there is no text for the whitespace to surround, join plain opener
whitespace. A separate `}` aligns with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level).

[fixture: wardley/accessibility/brace-on-a-later-line]

[fixture: wardley/accessibility/description-empty]

The line that holds the `{` after a comment or a directive on a line of its own
stands at the level of that comment or directive.

[fixture: wardley/accessibility/description-opener-comment-line]

A directive between `accDescr` and `{` on one line is placed as under
[Directives](./flowchart.md#directives). Comment lines and semicolon layouts
there keep their gaps. Ordinary description body and standalone comment lines
align one level inside the line that holds the `{`: the Db removes indentation
after LF. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this
level: mermaid.js reads these lines without their indentation, so they are lines
inside a block, one level deeper than the line that opens it. A directive line
among the lines of a block with text stands there too, one level inside the line
that holds the `{`, as
[quadrant](./quadrant.md#titles-and-accessibility-statements) indents the body
of such a block. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts
a directive line at the level of the lines around it, as Prettier prints every
line inside a block at one level, whatever it holds. Print the lines of an
`accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. Every whitespace character at the end of a line of text is dropped but
U+2028 and U+2029, since the figure of every version that counts is the same
without them (see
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
none did. Rule 1 keeps the line breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. The spaces and tabs at the
end of the last line of text are dropped where the closer stands on a line of
its own and printed as one space where the closer follows on that same line.
Directives and shared removed comment regions keep their complete source,
including in a block that contains only a directive, and trivia keeps its shared
continuation layout. In a block holding only a directive,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the directive
line one level deeper than the opening line, as Prettier prints the lines inside
a block. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
comment lines of a description block one level inside the block, also in a block
that holds only comment lines, as lines inside a block whose indentation the Db
does not hold. A separate `}` stands at the level of the line that holds the
`{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer
that level, as Prettier prints the closing line at the level of the line that
opens a block: the line that holds the `{` is the statement's line or, where a
comment or a directive stands on a line of its own before the `{`, the line of
its own that the `{` stands on, which stands at the level of that comment or
directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). The contents of a directive in a block are kept as written. A
directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says. A block on one line that holds
only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[test: accessibility blocks: wardley runs before an ignored semicolon that text
follows] [test: accessibility blocks: wardley runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: wardley runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
wardley no-break space before a comment line is left out] [test: accessibility
blocks: wardley no-break space before a directive line after text is left out]
[test: accessibility blocks: wardley no-break space in a block printed with the
colon is left out] [test: accessibility blocks: wardley no-break space on the
line of the brace before a comment line] [fixture:
wardley/accessibility/block-run-before-ignored-semicolon] [fixture:
wardley/accessibility/empty-block-directive-braces] [fixture:
wardley/accessibility/blank-lines-at-the-ends-dropped] [fixture:
wardley/accessibility/blank-line-run-collapsed] [fixture:
wardley/accessibility/brace-on-a-later-line] [fixture:
wardley/accessibility/directive-before-the-brace] [test: accessibility blocks:
wardley line joined by a comment line keeps its spaces] [test: accessibility
blocks: wardley line joined by a comment line before the brace]

[fixture: wardley/accessibility/description-closer] [fixture:
wardley/accessibility/description-comment-only] [fixture:
wardley/accessibility/description-directive-only] [fixture:
wardley/accessibility/block-trailing-whitespace] [fixture:
wardley/accessibility/block-trailing-whitespace-closer-on-the-text-line]
[fixture: accessibility/block-trailing-tab] [fixture:
accessibility/block-trailing-before-comment-line] [fixture:
accessibility/block-trailing-before-directive-line] [fixture:
accessibility/block-trailing-before-closed-directive] [fixture:
accessibility/block-trailing-semicolon] [fixture:
accessibility/block-trailing-text-on-brace-line] [test: accessibility blocks:
wardley no-break-space-at-line-ends] [test: accessibility blocks: wardley
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
wardley line-separator-after-the-opening-brace] [test: accessibility blocks:
wardley no-break-space-before-brace-one-space] [test: accessibility blocks:
wardley whitespace-before-line-separators-kept] [fixture:
wardley/accessibility/description-directive-line] [test: accessibility blocks:
wardley whitespace-at-the-end-of-the-text]

Input (escaped): `"wardley-beta\naccTitle \t:  A  B \t\naccDescr\t:  C  D \t"`.

Output
([accessibility/access-lines-output.mmd](../tests/fixtures/wardley/accessibility/access-lines-output.mmd)):

```mmd
wardley-beta
  accTitle: A B
  accDescr: C D
```

### Hidden forms

Print each WardleyIgnoredText once from its source range at its AST owner:
retained prefix, body, named component gap, pipeline opening/body or statement
suffix. Its value omits shared removals, so do not reconstruct it. The spaces
and tabs at the end of the line that opens a hidden `---` block are left out
(see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Hidden YAML/directive interiors and closers keep written columns; earlier
strings/values own native-looking text, and failed native forms stay comments.
Preserve three-fence matches, separate matches and later qualifying closers. A
directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: wardley/hidden-forms/hidden-body-directive]

[fixture: wardley/hidden-forms/hidden-body-yaml]

[fixture: wardley/hidden-forms/hidden-keyword-name]

[fixture: wardley/hidden-forms/hidden-coordinate]

[fixture: wardley/hidden-forms/hidden-sign]

[fixture: wardley/hidden-forms/hidden-stage]

[fixture: wardley/hidden-forms/hidden-pipeline-body]

[fixture: wardley/hidden-forms/hidden-three-fences]

[fixture: wardley/hidden-forms/hidden-two-yaml]

[fixture: wardley/hidden-forms/hidden-later-closer]

[fixture: wardley/hidden-forms/hidden-failed-comment]

[corpus fixture: wardley/hidden-all-unit-gaps]

Input (escaped): `"wardley-beta\n%%{!native}%%\ncomponent HiddenBody[0.3,0.6]"`.

Output
([hidden-forms/hidden-body-directive-output.mmd](../tests/fixtures/wardley/hidden-forms/hidden-body-directive-output.mmd)):

```mmd
wardley-beta
  %%{!native}%%
  component HiddenBody [0.3, 0.6]
```

[corpus fixture: wardley/hidden-directive-string]

[corpus fixture: wardley/hidden-yaml-string]

[corpus fixture: wardley/hidden-yaml-block]

[corpus fixture: wardley/directive-native-opener-split]

[corpus fixture: wardley/lex-hidden-yaml-comment-region]

### Hidden boundaries

Use the shared hidden-gap and block rules for consumed LF outside ranges, inline
contact and closer space/tab, apart from padding at the end of a line that no
statement needs (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
A suffix that consumes LF needs a spare visible LF before another statement,
since every version that counts rejects the text without it; closer padding can
instead keep the first LF visible. This is one of the places where mermaid.js
decides against the whitespace of rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Only the header's own forms use its no-visible-EOL exception, even when the
first statement remains on its line. Pipeline openers and children require their
visible LF too; forms after visible EOL belong to body. Preserve multiple
suffixes and YAML boundaries without adding indentation inside protected text. A
hidden form holds no line together where the line holds no `;` (see
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands)), so
a statement and a pipeline opening after such a form on the header's line go to
a line below the header.

[fixture: wardley/hidden-boundaries/meeting-inline-directive-directive]

[fixture: wardley/hidden-boundaries/meeting-inline-directive-yaml]

[fixture: wardley/hidden-boundaries/meeting-directive-only-line-directive]

[fixture: wardley/hidden-boundaries/meeting-directive-only-line-yaml]

[fixture: wardley/hidden-boundaries/meeting-unselected-semicolon-directive]

[fixture: wardley/hidden-boundaries/meeting-unselected-semicolon-yaml]

[fixture: wardley/hidden-boundaries/meeting-ignored-value-semicolon-directive]

[fixture: wardley/hidden-boundaries/meeting-ignored-value-semicolon-yaml]

[fixture: wardley/hidden-boundaries/meeting-selected-gap-semicolon-directive]

[fixture: wardley/hidden-boundaries/meeting-selected-gap-semicolon-yaml]

[fixture: wardley/hidden-boundaries/meeting-comment-line-directive]

[fixture: wardley/hidden-boundaries/meeting-comment-line-yaml]

[test: wardley/hidden-boundaries/meeting-ls-in-form-directive]

[test: wardley/hidden-boundaries/meeting-ls-in-form-yaml]

[test: wardley/hidden-boundaries/meeting-ps-in-form-directive]

[test: wardley/hidden-boundaries/meeting-ps-in-form-yaml]

[fixture: wardley/hidden-boundaries/native-child-value]

[fixture: wardley/hidden-boundaries/header-inline-pipeline-opening-directive]

[fixture: wardley/hidden-boundaries/header-inline-pipeline-opening-yaml]

[fixture: wardley/hidden-boundaries/header-inline-pipeline-child-directive]

[fixture: wardley/hidden-boundaries/header-inline-pipeline-child-yaml]

[fixture: wardley/hidden-boundaries/hidden-spare-lf]

[fixture: wardley/hidden-boundaries/hidden-closing-space]

[fixture: wardley/hidden-boundaries/hidden-header-no-spare]

[fixture: wardley/hidden-boundaries/hidden-pipeline-opening]

[fixture: wardley/hidden-boundaries/hidden-pipeline-child]

[fixture: wardley/hidden-boundaries/pipeline-closing-spaces-two-hidden-forms]

[fixture: wardley/hidden-boundaries/hidden-eof-space]

[fixture: wardley/hidden-boundaries/yaml-suffix-space]

[fixture: wardley/hidden-boundaries/yaml-suffix-spare]

[fixture: wardley/hidden-boundaries/hidden-after-visible-eol]

[fixture: wardley/hidden-boundaries/hidden-two-suffixes]

[fixture: wardley/hidden-boundaries/header-hidden-spare]

[fixture: wardley/hidden-boundaries/header-first-statement-hidden]

[fixture: wardley/hidden-boundaries/pipeline-opening-space]

[fixture: wardley/hidden-boundaries/pipeline-child-space]

[fixture: wardley/hidden-boundaries/pipeline-after-close]

[fixture: wardley/hidden-boundaries/pipeline-opening-yaml]

[fixture: wardley/hidden-boundaries/pipeline-child-yaml]

[fixture: wardley/hidden-boundaries/pipeline-body-before-close]

Input (escaped):
`"wardley-beta\ncomponent Spare[0.3,0.6]%%{!end}%%\n\ncomponent After[0.4,0.7]"`.

Output
([hidden-boundaries/hidden-spare-lf-output.mmd](../tests/fixtures/wardley/hidden-boundaries/hidden-spare-lf-output.mmd)):

```mmd
wardley-beta
  component Spare [0.3, 0.6] %%{!end}%%

  component After [0.4, 0.7]
```

[fixture: wardley/hidden-boundaries/hidden-closing-tab]

[fixture: wardley/hidden-boundaries/wardley-pipeline-opening-semicolon]

[fixture: wardley/hidden-boundaries/wardley-pipeline-opening-selected-semicolon]

[fixture: wardley/hidden-boundaries/wardley-pipeline-child-before-closer]

[fixture: wardley/hidden-boundaries/wardley-pipeline-closer-semicolon]

[fixture: wardley/hidden-boundaries/wardley-pipeline-opening-hidden-spare-lf]

[fixture: wardley/hidden-boundaries/wardley-pipeline-closer-hidden-spare-lf]

### Global directives

Keep Root directive source, order and ownership. Swapping two `init` directives
that set the same option changes the drawing. Within a printed line, place a
directive as under [Directives](./flowchart.md#directives):
`component%%{wrap}%%Glued` is printed `component %%{wrap}%% Glued`. A closed
directive that stands on one line between the header and a statement, or between
two statements, is printed on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `wardley-beta%%{wrap}%%size[8,9]`, `%%{wrap}%%` is printed on a line between
`wardley-beta` and `size [8, 9]`. A directive that is not closed, or that stands
with a comment, moves with the following unit: its right boundary stays touching
or separated, while its left contact is broken. Ordinary standalone directives
align with their body.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone directive line inside the diagram body, as Prettier prints the lines
inside a block. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts
a directive line between two pipeline children of the same depth at their level,
as Prettier prints a comment line between two lines of the same depth inside a
block. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line at the start or the end of a pipeline at the level of
its children, as Prettier prints the lines inside a block; multiline interiors
and the content of unfinished directives remain written. The interior of a
directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. Do not format their JSON or reorder them: common removal joins surrounding
text and can change acceptance or values. Native hidden directives remain
separate nodes.

[fixture: wardley/global-directives/header-to-body] [fixture:
wardley/global-directives/directive-star-interior-moved]

[fixture: wardley/global-directives/global-keyword-contact]

[fixture: wardley/global-directives/global-separated]

[fixture: wardley/global-directives/global-value]

[fixture: wardley/global-directives/global-flow-components]

[fixture: wardley/global-directives/global-coordinate-sign]

[fixture: wardley/global-directives/global-standalone]

[fixture: wardley/global-directives/global-right-separated]

[fixture: wardley/global-directives/global-left-separated]

[fixture: wardley/global-directives/global-multiline]

[fixture: wardley/global-directives/global-unclosed]

[fixture: flowchart/directives/touching-token] [fixture:
sequence/directives/whitespace-on-each-side]

Input (escaped): `"wardley-beta\ncomponent%%{wrap}%%Glued[0.3,0.6]"`.

Output
([global-directives/global-keyword-contact-output.mmd](../tests/fixtures/wardley/global-directives/global-keyword-contact-output.mmd)):

```mmd
wardley-beta
  component %%{wrap}%% Glued [0.3, 0.6]
```

### Comments

Align ordinary standalone comments with the containing body and prefix comments
at column one. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the depth of a standalone comment line inside the diagram body, as Prettier
prints the lines inside a block. Inline comments keep their line. A comment that
touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Preserve marks and text;
spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Pipeline
comments use child depth.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment line
between two pipeline children of the same depth at their level, as Prettier
prints a comment line between two lines of the same depth inside a block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line at the start or the end of a pipeline at the level of its children,
as Prettier prints the lines inside a block. In a pipeline the statements are
the children: a comment before a child stands at the level of the children, and
so does one after the last child. A comment line between `accDescr` and its `{`
is the exception: it stands one level inside the statement, at the level of the
`{` line that follows. Enclosing strings, flows and link labels retain percent
text. Common comment-region joins keep their source columns, preventing text
from changing owner. The first column reads better than the written indentation,
for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[test: wardley/comments/native-separators] [fixture:
wardley/comments/comment-standalone] [fixture:
wardley/accessibility/description-opener-comment-line]

[fixture: wardley/comments/comment-inline-contact]

[fixture: wardley/comments/comment-inline-separated] [fixture:
wardley/comments/inline-gap-run-before-comment]

[fixture: wardley/comments/comment-pipeline] [fixture:
wardley/comments/comment-pipeline-after-last-child] [fixture:
wardley/comments/comment-after-pipeline-end] [fixture:
wardley/comments/comment-line-after-pipeline-end] [fixture:
wardley/comments/comment-at-end-of-text]

[fixture: wardley/comments/comment-triple-bare]

[fixture: flowchart/comments/before-header] [fixture:
xychart/comments/comment-line-before-the-header]

Input (escaped): `"wardley-beta\ncomponent InlineSpace[0.3,0.6] \t%% tail"`.

Output
([comments/comment-inline-separated-output.mmd](../tests/fixtures/wardley/comments/comment-inline-separated-output.mmd)):

```mmd
wardley-beta
  component InlineSpace [0.3, 0.6] %% tail
```

### Blank lines

Keep at most one ordinary ASCII blank line between statements or trivia,
dropping excess document/body edge blanks and whitespace-only padding. Pipeline
edge blanks disappear while mandatory visible LF remains. This avoids excess
space. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
empty lines: Prettier keeps one blank line where a run of them stands in
JavaScript, CSS, and YAML, and drops the blank lines at the start and the end of
a file in all three, and at the start and the end of a block in JavaScript and
CSS; [flowchart](./flowchart.md#blank-lines), [pie](./pie.md#blank-lines), and
[radar](./radar.md#blank-lines) print them so: a run of empty lines as one, and
none at the start or the end of a body. Values, hidden/directive interiors,
retained prefixes, protected stretches and required hidden LF use their own
preservation rules. A directive whose lines after the first start with `*` is
the exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: wardley/blank-lines/blanks-collapse]

[fixture: wardley/blank-lines/blanks-pipeline]

[fixture: wardley/blank-lines/blanks-comments]

[fixture: flowchart/blank-lines/single-kept] [fixture:
radar/blank-lines/blanks-ordinary]

Input (escaped):
`"\n\nwardley-beta\n\n\ncomponent GroupA[0.3,0.6]\n \t\n\n\ncomponent GroupB[0.4,0.7]\n\n"`.

Output
([blank-lines/blanks-collapse-output.mmd](../tests/fixtures/wardley/blank-lines/blanks-collapse-output.mmd)):

```mmd
wardley-beta
  component GroupA [0.3, 0.6]

  component GroupB [0.4, 0.7]
```

### Trailing whitespace

Remove harmless exterior ASCII padding after the header, completed structures
and description closers. Prettier prints no whitespace at the end of a line in
JavaScript, CSS, and YAML, and [radar](./radar.md#trailing-whitespace),
[pie](./pie.md#trailing-whitespace), and
[gitgraph](./gitgraph.md#trailing-whitespace) print none after the header or a
statement. Decide by owner: preserve link labels of spaces and tabs alone,
string/flow contents, directives, hidden interiors, required closer padding and
protected stretches; comments follow [Comments](#comments). The spaces and tabs
at the end of a link label that has text are removed (see
[Semicolon labels](#semicolon-labels)). Trimming every physical line rejects a
whitespace-only link label in every version of mermaid.js that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A space or a tab at the end of a line inside a quoted note stays as written. A
directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: wardley/trailing-whitespace/trailing-exterior]

[fixture: wardley/trailing-whitespace/trailing-string]

[fixture: wardley/trailing-whitespace/trailing-blank-label-keep]

[fixture: wardley/semicolon-labels/label-runs-collapsed]

[fixture: radar/trailing-whitespace/trailing-safe] [fixture:
pie/trailing-whitespace/trailing-exterior] [fixture:
gitgraph/trailing-whitespace/trailing-safe]

Input (escaped):
`"wardley-beta \t\ncomponent Tail[0.3,0.6] \t\naccDescr { End } \t"`.

Output
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/wardley/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
wardley-beta
  component Tail [0.3, 0.6]
  accDescr: End
```

### Semicolons

A line that holds a `;` is printed as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says. Keep all
authored semicolons. In a statement that is no title and no accessibility line,
a `;` that is no grammatical link-label opener and that the line rule does not
ignore protects its source segment through the last semicolon, with whole
crossing values and trivia.

[fixture: wardley/semicolons/semicolon-after-text-runs-collapsed] [fixture:
wardley/semicolons/word-line-semicolon-whitespace-kept] [fixture:
wardley/semicolons/style-label]

[fixture: wardley/semicolons/style-selected-delimiter]

[fixture: wardley/semicolons/classdef-selected-delimiter]

[fixture: wardley/semicolons/style-classdef-two-passes]

[fixture: wardley/semicolons/style-colon-space-nontrigger]

[fixture: wardley/semicolons/style-uppercase-nontrigger]

[fixture: wardley/semicolons/style-no-semicolon]

[fixture: wardley/semicolons/style-no-semicolon-directive-lines]

[fixture: wardley/semicolons/style-inside-global]

[fixture: wardley/semicolons/style-directive-rejoined]

[fixture: wardley/semicolons/style-directive-lines]

[fixture: wardley/semicolons/style-header-group]

[fixture: wardley/semicolons/style-header-delimiter]

[fixture: wardley/semicolons/style-hidden-value-last-line]

[test: wardley/semicolons/style-comment-ls-connected]

[test: wardley/semicolons/classdef-comment-ps-connected]

[fixture: wardley/semicolons/semicolon-value-no-style]

[fixture: wardley/semicolons/style-name-semicolon-padding]

[fixture: wardley/semicolons/style-delimiter-hash-after]

[fixture: wardley/semicolons/classdef-unclosed-directive]

[test: wardley/semicolons/style-comment-both-connected]

[test: wardley/semicolons/style-comment-before-connected]

[test: wardley/semicolons/classdef-comment-both-connected]

[test: wardley/semicolons/classdef-comment-before-connected]

[fixture: wardley/semicolons/style-pipeline-header]

[fixture: wardley/semicolons/style-pipeline-child]

[fixture: wardley/semicolons/style-trivia-line]

[fixture: wardley/semicolons/style-after-leading-directive]

Input (escaped): `"wardley-beta\nAlpha  -> Beta; style:#tone;"`.

Output
([semicolons/style-label-output.mmd](../tests/fixtures/wardley/semicolons/style-label-output.mmd)):

```mmd
wardley-beta
  Alpha -> Beta; style:#tone;
```

### Multiline values

Do not wrap at printWidth, as a flowchart does not:
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the form that [Line wrapping](./flowchart.md#line-wrapping) decides under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form). Keep
physical string and flow contents, continuation columns and interior blank
lines. Description bodies use the shared indentation above. A visible LF between
ordinary statement components is rejected by mermaid.js. Long
component/evolution statements stay unwrapped; description openers and closers
use Accessibility.

[fixture: wardley/multiline-values/long-component]

[fixture: wardley/multiline-values/long-evolution]

[fixture: wardley/multiline-values/multiline-string-columns]

[fixture: wardley/multiline-values/multiline-flow-columns]

[fixture: wardley/multiline-values/multiline-flow-runs-kept]

Input (escaped):
`"wardley-beta\ncomponent A very long component name with repeated words[0.123456789012345,0.987654321098765]label[-13,24](build)inertia"`.

Options: `{"printWidth":20}`.

Output
([multiline-values/long-component-output.mmd](../tests/fixtures/wardley/multiline-values/long-component-output.mmd)):

```mmd
wardley-beta
  component A very long component name with repeated words [0.123456789012345, 0.987654321098765] label [-13, 24] (build) (inertia)
```

### Frontmatter yaml

Use the shared guarded YAML formatter only for safe real frontmatter. The YAML
is formatted by Prettier's YAML formatter, as the YAML of any file that Prettier
formats: `title: 'Map'` is printed `title: "Map"`, and
`config: {wardley: {width: 600}}` is printed
`config: { wardley: { width: 600 } }`. The `---` lines are printed without the
spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Malformed
YAML, HTML hazards and bodies whose formatting would create a fence remain
written. [Frontmatter](./compatibility.md#frontmatter) gives the reason for the
HTML hazards (mermaid.js rewrites `="..."` inside an HTML tag before it reads
the YAML) and for a body that would create a fence (`--- !!map` after
`%YAML 1.2`, which is accepted and rejected once it is split). YAML uses the
shared positive indentation minimum at tabWidth zero. Its indentation carries
block scalars and nested values: at zero width a block scalar is rejected and a
diagram is drawn differently where a nested `config` value is no longer nested
(see [Frontmatter](./compatibility.md#frontmatter)). If textBeforeHeader is
present, keep the prefix, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives, including the leading LF before a `---` line, passed trivia, second-scan
forms and real/retained order. The shared keepsPrefix rule prevents ignored YAML
from becoming effective frontmatter and changing configuration or title.
Swapping the real frontmatter block and a retained block after it changes the
drawing.

[fixture: wardley/frontmatter-yaml/frontmatter-safe]

[fixture: wardley/frontmatter-yaml/retained-prefix]

[fixture: wardley/frontmatter-yaml/frontmatter-html-keep]

[fixture: wardley/frontmatter-yaml/prefix-secondscan]

[fixture: wardley/frontmatter-yaml/frontmatter-indented]

[fixture: wardley/frontmatter-yaml/frontmatter-scalar-minimum]

[fixture: wardley/frontmatter-yaml/frontmatter-malformed]

[fixture: wardley/frontmatter-yaml/frontmatter-padding]

[fixture: wardley/frontmatter-yaml/frontmatter-fence-guard]

Input (escaped):
`"---\ntitle: 'Map'\nconfig: {wardley: {width: 600}}\n---\nwardley-beta\ncomponent Fm[0.3,0.6]"`.

Output
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/wardley/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: "Map"
config: { wardley: { width: 600 } }
---
wardley-beta
  component Fm [0.3, 0.6]
```

### Line terminators and unicode

Use the shared host policy: read CR/CRLF as LF and print the configured line
ending, including inside values and hidden forms. mermaid.js reads CR and CRLF
as it reads LF, and Prettier prints the line ending of its `endOfLine` option,
as for every other language (see
[Line endings](./compatibility.md#line-endings)). LS/PS retain their lexical
roles; NBSP/BOM retain theirs because converting them to general padding changes
the drawing. Shared common-value edge trimming and plain description-opener
whitespace are the exceptions. A U+2028 inside the text of a note of a Wardley
map stays as written: leaving it out changes the drawing, and replacing it with
a space changes the name of the text in the accessibility tree, in every version
that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Prettier removes/restores a file-leading BOM; original frontmatter status and
byte identity are not guaranteed.

[test: wardley/line-terminators-and-unicode/cr-structure] [test: Wardley: a
U+2028 inside the text of a note]

[test: wardley/line-terminators-and-unicode/crlf-string]

[test: wardley/line-terminators-and-unicode/output-crlf]

[test: wardley/line-terminators-and-unicode/output-cr]

[test: wardley/line-terminators-and-unicode/unicode-values]

[test: wardley/line-terminators-and-unicode/unicode-common-trim]

[test: wardley/line-terminators-and-unicode/hidden-crlf]

[test: wardley/line-terminators-and-unicode/leading-bom]

[corpus fixture: wardley/space-nbsp-body]

### Source order

Keep every authored statement, child, stage, decoration, reference and empty
assignment in source order. Repeated declarations and pipelines, unpublished
evolves, first annotations boxes and last size/evolution/common assignments stay
written. Statement source order stays as written because sorting it changes the
SVG.

[fixture: wardley/source-order/order-repeated-components]

[fixture: wardley/source-order/order-common-reset]

[fixture: wardley/source-order/order-pipeline-stages]

Input (escaped):
`"wardley-beta\ncomponent Zorder[0.3,0.6]\ncomponent Aorder[0.4,0.7]\ncomponent Zorder[0.5,0.8]"`.

Output
([source-order/order-repeated-components-output.mmd](../tests/fixtures/wardley/source-order/order-repeated-components-output.mmd)):

```mmd
wardley-beta
  component Zorder [0.3, 0.6]
  component Aorder [0.4, 0.7]
  component Zorder [0.5, 0.8]
```

[corpus fixture: wardley/db-pipeline-duplicates]

[corpus fixture: wardley/db-singletons-last]

[corpus fixture: wardley/db-trend-missing]

### Final newline

End ordinary accepted files with one configured newline, removing ordinary
terminal blank lines. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives it: Prettier ends a file with one newline and removes the blank lines
after the last statement in JavaScript, CSS, and YAML, and
[radar](./radar.md#final-newline), [pie](./pie.md#final-newline), and
[gitgraph](./gitgraph.md#final-newline) end a text with one newline. Header-only
bodies, comments and closed hidden forms follow the same consistent file ending.
Retained-prefix boundaries, protected text and required hidden closer padding
take precedence; the spaces of a whitespace-only link label are its value rather
than an extra final blank. A directive that is not closed gains the final line
break too.

[corpus fixture: wardley/header-only]

[fixture: wardley/final-newline/final-comment]

[fixture: wardley/final-newline/final-hidden]

[fixture: radar/final-newline/final-comment] [fixture:
pie/final-newline/final-newline] [fixture: gitgraph/final-newline/final-commit]

Input (escaped): `"wardley-beta\n%% final"`.

Output
([final-newline/final-comment-output.mmd](../tests/fixtures/wardley/final-newline/final-comment-output.mmd)):

```mmd
wardley-beta
  %% final
```

### Specified readings

Follow the six existing divergences: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque, bare-percent-line-before-header and c4-keyword-anywhere.
Wardley has no opaque acceptance-setting key. Raw rejection supplies no raw Db;
use available specified readings and embedded effects. Standalone parse failures
report syntax errors without output; Markdown declines embedding. No rejected
syntax is repaired.

[test: wardley/specified-readings/passed-unicode] [corpus fixture:
wardley/directive-arrow-inside]

[corpus fixture: wardley/lex-selected-decimal-inside]

[corpus fixture: wardley/div-html-frontmatter-reject]

[corpus fixture: wardley/config-fontfamily-keeps-title]

[corpus fixture: wardley/bare-before-ls]

[corpus fixture: wardley/c4-component-component]

[corpus fixture: wardley/number-int-leading-zero]

[corpus fixture: wardley/directive-keyword-middle]

[corpus fixture: wardley/gram-replaced-invalid-node]

### Markdown fences

Apply these rules to dedented payloads through the shared Markdown connection.
The host supplies fence/list/quote columns and trims final code-line padding. In
particular, trimming the whitespace-only label after HostSource -> HostTarget;
leaves bare ; and makes Wardley reject the payload. Standalone formatting
preserves that padding; this is the existing Markdown host limitation, not a
rewritten label form. Trimming that padding in the standalone text would make
mermaid.js reject it (see [Trailing whitespace](#trailing-whitespace)). Test
actual host output and three-pass idempotence separately from standalone payload
Db equality.

[test: wardley Markdown: top-level]

[test: wardley Markdown: list]

[test: wardley Markdown: quote]

[test: wardley Markdown: zero]

[test: wardley Markdown: tabs]

[test: wardley Markdown: hidden-boundary]

[test: wardley Markdown: prefix]

[test: wardley Markdown: frontmatter]

[test: wardley Markdown: final-whitespace-label]

[test: wardley Markdown: final-hidden-padding]

[test: wardley Markdown: rejected]

Input:

````markdown
```mermaid
wardley-betacomponentFenced[0.3,0.6]
```
````

Output:

````markdown
```mermaid
wardley-beta
  component Fenced [0.3, 0.6]
```
````
