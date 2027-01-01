# Eventmodeling formatting

Japanese version: [eventmodeling.ja.md](./eventmodeling.ja.md)

Formatting rules for `eventmodeling`, following its
[syntax](../../spec/docs/diagrams/eventmodeling.md),
[authored tree](../../spec/docs/ast/eventmodeling.md) and shared
[compatibility limits](./compatibility.md).

The printer uses the shared factory, blocks, atoms and hidden-gap path. GWT uses
two range-ended child bodies without synthesized closers. Common-terminal and
data boundaries constrain the line and indentation plan before it is printed.

## Rules

### Header

Keep `eventmodeling` at column one and move an ordinary first statement to the
next line, making the header easy to find. The line that a statement stands on
is no place of rule 1, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the first statement its line: [wardley](./wardley.md#header),
[cynefin](./cynefin.md#header), [architecture](./architecture.md#header), and
[packet](./packet.md#header) print an ordinary first statement on the next line.
An ordinary first statement moves to the next line also where a hidden form or a
`;` follows it on the line of the header, since the line break before the
statement leaves both where they stand. A hidden form between the header and the
statement stands as under
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands).
Where a retained prefix or a protected line holds the statement, the shared
rules keep it there. A first common statement retains its original connection:
moving it to line start can make identifier win and reject the input. Every
version of mermaid.js that counts rejects `eventmodeling title Heading`,
`eventmodeling accTitle: Heading`, and `eventmodeling accDescr: Description`
with the statement on the next line (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The spaces and tabs before an `accTitle` or an `accDescr` statement on the
header line are one space (see [Accessibility lines](#accessibility-lines) and
[Common boundaries](#common-boundaries)).

[fixture: eventmodeling/header/ordinary-frame]

[fixture: eventmodeling/hidden-forms/body-hidden-yaml-no-visible-eol-needed]

[fixture: eventmodeling/header/ordinary-frame-with-native-directive]

[fixture: eventmodeling/semicolons/semicolon-inside-inline-data-protected]

[fixture: eventmodeling/header/empty-header]

[fixture: eventmodeling/header/first-title-preserved]

[fixture: eventmodeling/header/title-on-header-line-kept]

[fixture: eventmodeling/header/acctitle-on-header-line-kept]

[fixture: eventmodeling/header/accdescr-on-header-line-kept]

[fixture: eventmodeling/header/header-percent]

[fixture: eventmodeling/header/header-slash-boundary]

Input (escaped): `"  eventmodeling tf 01 evt Alpha"`.

Output
([header/ordinary-frame-output.mmd](../tests/fixtures/eventmodeling/header/ordinary-frame-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
```

Input (escaped): `"eventmodeling tf 01 evt A %%{{x}}%%\n"`.

Output
([header/ordinary-frame-with-native-directive-output.mmd](../tests/fixtures/eventmodeling/header/ordinary-frame-with-native-directive-output.mmd)):

```mmd
eventmodeling
tf 01 evt A %%{{x}}%%
```

### Indentation

Start ordinary top-level statements at column one: frames, model entities,
`data`, `note` and `gwt`. These statements follow the eventmodeling form of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): mermaid.js requires
block closers at column one, so their opening lines and peer statements stand
there too, as Prettier aligns `}` with `if` in `if (a) {\n  f();\n}`. A `title`
after a line break stands at column one too, since every version that counts
rejects it indented (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and so does the `}` of a block (see [Data blocks](#data-blocks)).

mermaid.js requires `data` and `note` block closers at column one; the formatter
aligns their headers there and keeps peer statements at the same level to avoid
suggesting a hierarchy, and so that each closer stands at the column of the line
that opens its block, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for an
eventmodeling diagram. Reconsider this choice if the pinned Mermaid later
accepts whitespace before block closers, checking that raw body values and
rendering remain unchanged.

GWT clauses use one configured step and items two. The clauses of a GWT are
parts of its statement and no lines inside a block of rule 1, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [sequence](./sequence.md#indentation) and
[state](./state.md#indentation) stand the statements of a block one level deeper
than the line that opens it, and [flowchart](./flowchart.md#indentation) does
the same for a subgraph inside a subgraph: a clause stands one step deeper than
its `gwt`, and an item one step deeper than its clause. Ordinary structural
continuation lines, including a line completing a `data` or `note` header, stand
one step deeper than their statement, as under [Long lines](#long-lines). A
safely indented block body uses one further step inside that continued header
line (see [Data blocks](#data-blocks)). Columns do not define parents, so
`tabWidth: 0` adds no spaces; `useTabs` adds one tab per step even at width
zero. The width of one level is what Prettier's `tabWidth` and `useTabs` options
say: [flowchart](./flowchart.md#indentation),
[sequence](./sequence.md#indentation), [state](./state.md#indentation),
[class](./class.md#indentation), and [er](./er.md#indentation) take a level from
them, and [wardley](./wardley.md#indentation) and
[radar](./radar.md#indentation), where columns mean nothing either, print no
space at `tabWidth: 0` and one tab per level with `useTabs`, as Prettier does
for JavaScript. Value continuations, metadata padding and hidden consumed-LF
boundaries retain their authored columns, apart from the block-body margin
adjustment in [Data blocks](#data-blocks) and the lines of
[Description blocks](#description-blocks). A `title` after
`eventmodeling tf 01 evt Alpha.%%{{native}}%%` and a line break stays at column
one, since every version of mermaid.js that counts rejects it indented by two
spaces (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: eventmodeling/data-blocks/block-closer-indent-unsafe] [fixture:
eventmodeling/qualified-names/hidden-before-title-segment-keep-no-prefix-space]

[fixture: eventmodeling/indentation/mixed-top-level-blocks]

[fixture: eventmodeling/indentation/gwt-four-spaces]

[fixture: eventmodeling/indentation/body-four-spaces]

[fixture: eventmodeling/indentation/body-tabs]

[fixture: eventmodeling/indentation/zero-width]

[fixture: eventmodeling/indentation/ordinary-continuation]

[fixture: eventmodeling/indentation/zero-width-tabs]

[fixture: eventmodeling/indentation/data-declaration-column-one]

[fixture: eventmodeling/indentation/data-declaration-four-spaces]

[fixture: eventmodeling/indentation/data-declaration-tabs]

[fixture: eventmodeling/indentation/note-column-one]

[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

Input (escaped): `"eventmodeling\ntf 01 evt Alpha\nrf 02 cmd Beta"`.

Output
([indentation/body-four-spaces-output.mmd](../tests/fixtures/eventmodeling/indentation/body-four-spaces-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
rf 02 cmd Beta
```

Output
([indentation/data-declaration-column-one-output.mmd](../tests/fixtures/eventmodeling/indentation/data-declaration-column-one-output.mmd)):

```mmd
eventmodeling
data AddItem01 {
  sku: 'SHIRT-M'
  quantity: 2
}
```

Output
([indentation/note-column-one-output.mmd](../tests/fixtures/eventmodeling/indentation/note-column-one-output.mmd)):

```mmd
eventmodeling
note 01 {
  explanation
}
```

### Statements one per line

Put ordinary top-level AST statements on separate lines in source order, without
adding semicolons. The line that a statement stands on is no place of rule 1, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [er](./er.md#statements-one-per-line),
[gantt](./gantt.md#statements-one-per-line), and
[journey](./journey.md#statements-one-per-line) print each statement on a line
of its own, where no other rule keeps it as written (a common successor and
greedy inline data, below; a hidden form that starts a line, see
[Hidden forms](#hidden-forms), and a line with a `;` whose statements stay
together, see [Semicolons](#semicolons)). Swapping two top-level `tf` statements
or two top-level `rf` statements changes the drawing. Swapping two `accTitle`
lines, two `accDescr` lines, or two `accDescr` blocks changes the accessible
text. The grammar needs no visible EOL between complete units, so this does not
change the Db. A common successor keeps its connection to the preceding unit. A
hidden form between the two on that line keeps it as well, as a directive there
does: `tf 01 evt Alpha %%{!x}%% accDescr {D}` and
`eventmodeling %%{!x}%% title T` keep their lines.
`eventmodeling accDescr {}  title Next` stays on one line, since every version
of mermaid.js that counts rejects `title Next` on a line of its own (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Apparent statements inside greedy inline data remain part of that single value;
a closed description can instead be followed by an ordinary new statement. In
`eventmodeling tf 01 evt Alpha {x} tf 02 evt Beta {y}`, `tf 02 evt Beta {y}`
stays in the value, since every version that counts draws a different diagram
when it stands on a line of its own (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/statements-one-per-line/adjacent-frame-reset-entity]
[fixture: eventmodeling/statements-one-per-line/description-followed-by-common]
[fixture:
eventmodeling/statements-one-per-line/do-not-manufacture-statement-from-greedy-data]
[fixture:
eventmodeling/statements-one-per-line/form-before-accessibility-statement-kept]
[fixture:
eventmodeling/statements-one-per-line/form-before-title-on-header-line-kept]

[fixture: eventmodeling/statements-one-per-line/frame-metadata-adjacency]

[fixture: eventmodeling/statements-one-per-line/metadata-split-unsafe]

[fixture: eventmodeling/statements-one-per-line/description-followed-by-frame]

[fixture: eventmodeling/statements-one-per-line/description-followed-by-common]

[fixture:
eventmodeling/statements-one-per-line/do-not-manufacture-statement-from-greedy-data]

Input (escaped):
`"eventmodeling tf 01 evt Alpha rf 02 cmd Beta entity Shop.Beta"`.

Output
([statements-one-per-line/adjacent-frame-reset-entity-output.mmd](../tests/fixtures/eventmodeling/statements-one-per-line/adjacent-frame-reset-entity-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
rf 02 cmd Beta
entity Shop.Beta
```

### Frame components

Separate the frame keyword, digit-string name, entity-type word and qualified
name by one ordinary space, including where native whitespace originally crossed
lines (`01 evt`). [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs between a keyword and what it takes, as
Prettier prints `return  x` as `return x;`, and between values that follow one
another, as Prettier prints CSS `margin: 1px    2px;` as `margin: 1px 2px;`. A
line break between two components, and one after the frame keyword, is one
space. After the frame keyword, a keyword before what it takes, rules 1 to 3
give the line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
A required identifier exactly `title` keeps its successful boundary: an ordinary
LF remains a continuation, while padding after a hidden form's consumed LF stays
exact. Adding padding before the required `title` after a hidden form's consumed
LF is rejected in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/frame-components/time-parts-glued-number-type]

[fixture: eventmodeling/frame-components/reset-all-parts]

[fixture: eventmodeling/frame-components/long-time-and-type]

[fixture: eventmodeling/frame-components/name-title-lf-protected]

[fixture: eventmodeling/frame-components/acc-identifiers-without-delimiters]

[fixture:
eventmodeling/frame-components/hidden-before-required-title-identifier-keep-zero-indentation]

[test: eventmodeling/frame-components/required-title-unicode-gap]

[corpus fixture: eventmodeling/lex-name-title-after-lf]

Input (escaped): `"eventmodeling tf 01evt Alpha"`.

Output
([frame-components/time-parts-glued-number-type-output.mmd](../tests/fixtures/eventmodeling/frame-components/time-parts-glued-number-type-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
```

### Source references

Print complete source arrows as `Name ->> 02 ->> 001`, with one ordinary space
on each side. Rule 1 gives it for spaces and tabs: the `->>` stands between two
things, and Prettier prints `x = a+b;` as `x = a + b;`, with one space on each
side of the mark, as the table of rule 1 prints `A-->B` in a flowchart as
`A --> B`. Preserve every source, its order and leading zeroes; do not reverse
or resolve references. A comment beside an arrow has one space on each side,
also where it was written touching.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a comment
between two things one space on each side for spaces and tabs, as Prettier
prints `x = a/*c*/+/*d*/b;` as `x = a /*c*/ + /*d*/ b;`, and the touching form
is drawn the same in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A directive between two of these parts is placed as under
[Directives](./flowchart.md#directives), and hidden gaps keep their protected
boundaries.

[fixture: eventmodeling/source-references/arrows-touching] [fixture:
eventmodeling/source-references/directive-between-parts]

[fixture: eventmodeling/source-references/source-newlines-and-repetitions]

[fixture: eventmodeling/source-references/arrow-comment-contact] [fixture:
eventmodeling/source-references/arrow-comment-whitespace]

Input (escaped): `"eventmodeling tf 01 evt Alpha->>02->>001"`.

Output
([source-references/arrows-touching-output.mmd](../tests/fixtures/eventmodeling/source-references/arrows-touching-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha ->> 02 ->> 001
```

### Data references

Use one ordinary space before a data reference and tight inner edges, `[[D]]`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both for spaces
and tabs: a data reference follows the other components of its frame as values
follow one another, one space apart (`margin: 1px    2px;` is printed
`margin: 1px 2px;`), and Prettier prints nested brackets with none inside
(`f([[ D ]])` is printed `f([[D]]);`). Compact ordinary component newlines too;
`[[title]]` also avoids a padded title composite. The one space that a line
break between components becomes is the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for values that
follow one another, as Prettier prints CSS `margin: 1px`, a line break, and
`2px;` as `margin: 1px 2px;`. Preserve hidden forms and trivia in their owned
gaps, and never qualify a single reference name: a reference holds one
identifier, and a dot with another segment is rejected in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/data-references/reference-padded]

[fixture: eventmodeling/data-references/reference-gap-collapsed]

[fixture: eventmodeling/data-references/reference-component-lines]

[fixture: eventmodeling/data-references/reference-title-compact-valid]

[fixture: eventmodeling/data-references/reference-title-padding-unsafe]

[fixture: eventmodeling/data-references/reference-names-acctitle-accdescr]

On one line, a comment inside the brackets touches the bracket and has one space
on the side of the name, as Prettier prints `f([/*c*/a/*d*/])` as
`f([/*c*/ a /*d*/]);` under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark).

[fixture: eventmodeling/data-references/reference-comment-spacing]

Input (escaped): `"eventmodeling tf 01 evt Alpha [[ \tD\t ]]"`.

Output
([data-references/reference-padded-output.mmd](../tests/fixtures/eventmodeling/data-references/reference-padded-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha [[D]]
```

### Type tags

Keep type-tag inner gaps tight, as in `` `json` ``, and use one ordinary space
before its body. With the backquotes directly around the word, a reader sees
where the name of the type starts and ends, so tight, the text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
Retain the presence or absence of a tag and all eight authored type words. A tag
does not ask the formatter to parse its payload as JSON or another language; a
directive inside or beside the tag is placed as under
[Directives](./flowchart.md#directives), and hidden forms retain their
boundaries. On one line, a comment inside a tag touches a backquote beside it
and has one space on the side of a type word, and a comment after the tag has
one space on each side: `` `/*a*/json/*b*/`/*c*/{x} `` is printed
`` `/*a*/ json /*b*/` /*c*/ {x} ``.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a comment
between two things one space on each side for spaces and tabs and none beside
the mark that encloses them, as Prettier prints `x = f(/*c*/a/*d*/);` as
`x = f(/*c*/ a /*d*/);`, and the touching form is drawn the same in every
version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The gaps between the parts of the tag itself stay tight, whichever whitespace
they hold (spaces, tabs, a no-break space, U+3000, U+2028, or U+2029). A wide
space, a U+2028, or a U+2029 (see [Comments](#comments)) beside a comment inside
the tag or after it is printed like a space: as one space, and as nothing on the
side of a backquote; each of these places has a row for a no-break space,
U+3000, U+2028, and U+2029.

[fixture: eventmodeling/type-tags/inline-tag-parts] [fixture:
eventmodeling/type-tags/directive-beside-tag]

[fixture: eventmodeling/type-tags/block-tag-parts]

[fixture: eventmodeling/type-tags/all-inline-tags-retained]

[fixture: eventmodeling/type-tags/tag-comments-retained] [fixture:
eventmodeling/type-tags/tag-comments-spaced] [fixture:
eventmodeling/type-tags/tag-comments-spaced-after] [fixture:
eventmodeling/type-tags/tag-comments-tab-before] [fixture:
eventmodeling/type-tags/tag-comments-tab-after] [fixture:
eventmodeling/type-tags/tag-comments-before-closing-backtick-and-body] [fixture:
eventmodeling/type-tags/tag-comments-after-opening-backtick] [test: a no-break
space before a comment inside a type tag of an eventmodeling diagram] [test:
U+3000 before a comment inside a type tag of an eventmodeling diagram] [test:
U+2028 before a comment inside a type tag of an eventmodeling diagram] [test:
U+2029 before a comment inside a type tag of an eventmodeling diagram] [test: a
no-break space after a comment inside a type tag, before its next part, of an
eventmodeling diagram] [test: a no-break space after a comment inside a type
tag, before its closing backtick, of an eventmodeling diagram] [test: a no-break
space before a comment after a type tag of an eventmodeling diagram] [test: a
no-break space after a comment after a type tag of an eventmodeling diagram]
[test: a no-break space between the parts of a type tag of an eventmodeling
diagram] [test: U+3000 after a comment inside a type tag, before its next part,
of an eventmodeling diagram] [test: U+2028 after a comment inside a type tag,
before its next part, of an eventmodeling diagram] [test: U+2029 after a comment
inside a type tag, before its next part, of an eventmodeling diagram] [test:
U+3000 after a comment inside a type tag, before its closing backtick, of an
eventmodeling diagram] [test: U+2028 after a comment inside a type tag, before
its closing backtick, of an eventmodeling diagram] [test: U+2029 after a comment
inside a type tag, before its closing backtick, of an eventmodeling diagram]
[test: U+3000 before a comment after a type tag of an eventmodeling diagram]
[test: U+2028 before a comment after a type tag of an eventmodeling diagram]
[test: U+2029 before a comment after a type tag of an eventmodeling diagram]
[test: U+3000 after a comment after a type tag of an eventmodeling diagram]
[test: U+2028 after a comment after a type tag of an eventmodeling diagram]
[test: U+2029 after a comment after a type tag of an eventmodeling diagram]
[test: U+3000 between the parts of a type tag of an eventmodeling diagram]
[test: U+2028 between the parts of a type tag of an eventmodeling diagram]
[test: U+2029 between the parts of a type tag of an eventmodeling diagram]
[test: a no-break space after the opening backtick of a type tag, before a
comment, of an eventmodeling diagram] [test: U+3000 after the opening backtick
of a type tag, before a comment, of an eventmodeling diagram] [test: U+2028
after the opening backtick of a type tag, before a comment, of an eventmodeling
diagram] [test: U+2029 after the opening backtick of a type tag, before a
comment, of an eventmodeling diagram]

[fixture: eventmodeling/type-tags/tag-absent-kept-absent]

[fixture: eventmodeling/type-tags/all-block-tags-retained]

Input (escaped): `"eventmodeling tf 01 evt Alpha \u0060 \tjson \t\u0060{ x }"`.

Output
([type-tags/inline-tag-parts-output.mmd](../tests/fixtures/eventmodeling/type-tags/inline-tag-parts-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha `json` { x }
```

### Qualified names

Join ordinary gaps around qualified-name dots into `Shop.Bought`, including
ordinary component newlines and Unicode whitespace. Rule 1 gives it: the dot of
a qualified name joins two names as the dot of a member access does, and
Prettier prints a member access as `a.b` in JavaScript whatever whitespace
stands around the dot, such as a space, a line break, a form feed, a no-break
space, or U+3000 (`x = a . b;` is printed `x = a.b;`). The dot connects the
existing identifier segments rather than starting another component. Keep each
complete identifier's spelling because changing it changes the drawing. On one
line, a comment before the dot has one space before it and touches the dot, and
a comment after the dot touches the dot and has one space after it, also where
they were written otherwise: Prettier prints `x = a./*d*/b;` as
`x = a./*d*/ b;`. Before a `title` segment the comment keeps whether whitespace
stands after it, and a line comment after the dot stays touching it. A hidden
form beside the dot keeps whether whitespace stands before it, and a run of
spaces and tabs after a hidden form is printed as one space. After a hidden
consumed LF, a `title` segment gains no new padding, since the padded form is
rejected (see [Indentation](#indentation)).

[test: eventmodeling/qualified-names/qualified-padded] [test:
eventmodeling/qualified-names/qualified-form-feed]

[fixture: eventmodeling/qualified-names/qualified-lines]

[fixture: eventmodeling/qualified-names/comment-after-dot-title-segment]
[fixture: eventmodeling/qualified-names/line-comment-after-dot]

[fixture: eventmodeling/qualified-names/dot-title-no-padding]

[fixture: eventmodeling/qualified-names/dot-title-padded-unsafe]

[fixture: eventmodeling/qualified-names/dot-native-comment]

[fixture: eventmodeling/qualified-names/gaps-beside-comment-and-hidden-form]

[fixture: eventmodeling/qualified-names/custom-header-identifier]

[fixture:
eventmodeling/qualified-names/hidden-before-title-segment-keep-no-prefix-space]

Input (escaped): `"eventmodeling rf 02 cmd Shop\n.\nBuy entity Root\n.\nChild"`.

Output
([qualified-names/qualified-lines-output.mmd](../tests/fixtures/eventmodeling/qualified-names/qualified-lines-output.mmd)):

```mmd
eventmodeling
rf 02 cmd Shop.Buy
entity Root.Child
```

### Authored spellings

A frame keyword and an entity type that have two spellings are printed with the
short one, and a frame number with two digits, since
[rule 3](./printed-form.md#3-a-spelling) gives the form that the examples in the
documentation of mermaid.js use: they write `tf` 35 times and `timeframe` 18,
`rf` 8 and `resetframe` 1, `evt` 19 and `event` 7, `cmd` 9 and `command` 6,
`pcr` 3 and `processor` 2, `rmo` 4 and `readmodel` never, and all 62 numbers
that they write after a frame keyword have two digits. Every version that counts
that reads eventmodeling draws the two spellings the same. So
`timeframe 001 event` is printed `tf 01 evt`, and a source (`->> 1`) and the
number of a `note` or of a `gwt` take the same form as the number of their
frame. The Db holds the entity type and the number as written, so this changes
the Db and not the drawing, an exception of the kind that this section defines.
The pinned mermaid.js reads the two words of an entity type in the same cases,
for the
[swimlane](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L233-L288)
and for the
[colors](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L290-L328),
and it uses a frame number to tell
[frames apart](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L139-L151)
and to find the
[sources](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L104-L112)
of a frame.

A frame number stays as written where another frame number or a source
(`->> 02`) of the text writes the same number with another number of zeros,
since mermaid.js reads two spellings as two names: `tf 01` and `tf 1` would
become two frames of one name, which every version that counts rejects or draws
differently, and `tf 2` with `->> 02`, or `tf 02` with `->> 2`, would become a
source that finds its frame, which every version that counts draws differently
where a time frame holds the source and the pinned mermaid.js draws differently
where a reset frame holds it (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/authored-spellings/alias-short-spelling]

[fixture: eventmodeling/authored-spellings/frame-number-padded]

[fixture: eventmodeling/authored-spellings/frame-number-references-padded]

[fixture: eventmodeling/authored-spellings/frame-numbers-of-one-value-kept]

[fixture:
eventmodeling/authored-spellings/source-writes-frame-number-with-zeros-kept]

[fixture:
eventmodeling/authored-spellings/source-writes-frame-number-without-zeros-kept]

[fixture: eventmodeling/authored-spellings/reset-frame-source-with-zeros-kept]

[fixture: eventmodeling/authored-spellings/frame-aliases-db-equal]

[fixture: eventmodeling/authored-spellings/entity-type-aliases-db-different]

[fixture: eventmodeling/authored-spellings/numeric-identity-zeroes]

[fixture: eventmodeling/authored-spellings/nine-entity-types-short-spelling]

Input (escaped):
`"eventmodeling timeframe 001 event Alpha resetframe 02 command Beta"`.

Output
([authored-spellings/alias-short-spelling-output.mmd](../tests/fixtures/eventmodeling/authored-spellings/alias-short-spelling-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
rf 02 cmd Beta
```

### Declarations and notes

A declaration or note header split by a comment or directive keeps the trivia
and the line completing the header one level inside its keyword. The line break
next to the comment or directive stays, except a line break after a directive
that ends a line, which is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
Where the data-body rules allow margin changes, put the body one further level
inside that opening line. Keep the written order, value continuations and
required hidden boundaries. The closer still stays at column one, since every
version of mermaid.js that counts rejects it indented (see
[Data blocks](#data-blocks) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: eventmodeling/declarations-and-notes/header-completion-comments]

[fixture: eventmodeling/declarations-and-notes/header-opener-comment]

[fixture: eventmodeling/declarations-and-notes/header-directive-continuation]

[fixture: eventmodeling/declarations-and-notes/header-continuation-tabs]

[fixture: eventmodeling/declarations-and-notes/header-continuation-unsafe-body]
[fixture: eventmodeling/declarations-and-notes/header-continuation-unread-body]

Output
([declarations-and-notes/header-completion-comments-output.mmd](../tests/fixtures/eventmodeling/declarations-and-notes/header-completion-comments-output.mmd)):

```mmd
eventmodeling
data
  // payload
  Cart {
    sku: SHIRT-M
}
note
  // payment note
  01 {
    Payment received
}
```

Separate declaration and note components with one ordinary space:
`entity Shop.Buy`, `data D` and `note 01`. A statement that mermaid.js reads
over several lines is printed on one line, with one space between the components
of the statement, and none beside the dot of a qualified name (see
[Qualified names](#qualified-names)), where no other rule keeps the layout as
written (a comment between the components, which the paragraph above covers, a
slash comment that spans the line break, and a line that holds an ignored `;`).
Put a block opener on its header line after one space. Rule 1 gives it for
spaces, tabs, and line breaks: Prettier prints one space before the `{` that
opens a block, whether it was written touching its header or on the next line
(`class A{}` and `class A`, a line break, `{}` are both printed `class A {}` in
JavaScript). Values and closing boundaries follow the data rules. A required
name `title` keeps its safe preceding boundary, as for frames.
`eventmodeling data`, a line break and `title {` stay, since every version of
mermaid.js that counts rejects `eventmodeling data title {` on one line (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/declarations-and-notes/entity-ordinary] [fixture:
eventmodeling/declarations-and-notes/entity-break-after-whitespace-and-empty-line]
[fixture: eventmodeling/declarations-and-notes/entity-slash-comment-over-lines]
[fixture: eventmodeling/semicolons/ignored-semicolon-touches-next-atom]
[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

[fixture: eventmodeling/declarations-and-notes/entity-title-lf-protected]

[fixture: eventmodeling/declarations-and-notes/data-and-note-headers]

[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

Input (escaped): `"eventmodeling entity\tShop\n.\nBuy"`.

Output
([declarations-and-notes/entity-ordinary-output.mmd](../tests/fixtures/eventmodeling/declarations-and-notes/entity-ordinary-output.mmd)):

```mmd
eventmodeling
entity Shop.Buy
```

### Gwt clauses and items

A GWT header continued after a comment or directive uses ordinary continuation
indentation: the trivia and source-frame line stand one level inside `gwt`. Keep
their written order and comment form, since Prettier keeps a comment line on its
own line between the parts of a statement. Clause keywords still use one level,
for the reason under [Indentation](#indentation), and items two; the
source-frame line is not a new top-level statement.

[fixture: eventmodeling/gwt-clauses-and-items/header-completion-comment]
[fixture: eventmodeling/gwt-clauses-and-items/header-directive-continuation]

A clause or item after a `%%{…}%%` or a YAML block that ends the line before it
stands at its own level, as after any line: after `gwt 01 %%{{x}}%%`, `given`
stands one level in. A directive that follows its item on its line stays on that
line: `given evt A %%{{tail}}%%` stays on one line.

[fixture:
eventmodeling/gwt-clauses-and-items/clause-after-header-directive-with-tail-directive]

Put `gwt 99` at column one, each clause keyword one step deeper, for the reason
under [Indentation](#indentation), and every item another step deeper. This
shows the authored clause/item relationship without inventing closing
punctuation. Keep required given/then, optional when, item order, repetition and
type words. Swapping two clauses of one `gwt` statement is rejected. Ordinary
item components use one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and what it takes (Prettier prints `return  x`
as `return x;`). Required `title` boundaries, hidden forms, trivia and protected
opening edges take precedence. `eventmodeling gwt 01 given evt`, a line break
and `title then cmd accTitle tf 02 evt Alpha` stay, since every version of
mermaid.js that counts rejects the same text with a space in place of the line
break (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/gwt-clauses-and-items/given-when-then-nested] [fixture:
eventmodeling/gwt-clauses-and-items/gwt-title-identifier-keep-lf]

[fixture: eventmodeling/gwt-clauses-and-items/without-when-repeated-items]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-inline-alternative]

[fixture: eventmodeling/gwt-clauses-and-items/items-of-one-type-order-kept]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-title-identifier-keep-lf]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-clause-and-item-comments]

[test: eventmodeling/gwt-clauses-and-items/gwt-blanks-and-separators]

[fixture:
eventmodeling/gwt-clauses-and-items/gwt-title-after-hidden-keep-zero-indentation]

[corpus fixture: eventmodeling/gram-gwt-item-comment-line]

Input (escaped):
`"eventmodeling gwt 99 given evt Alpha cmd Beta when command Buy then ui Screen rmo View tf 01 evt End"`.

Output
([gwt-clauses-and-items/given-when-then-nested-output.mmd](../tests/fixtures/eventmodeling/gwt-clauses-and-items/given-when-then-nested-output.mmd)):

```mmd
eventmodeling
gwt 99
  given
    evt Alpha
    cmd Beta
  when
    cmd Buy
  then
    ui Screen
    rmo View
tf 01 evt End
```

### Inline data

Print each inline body from its complete source span, retaining braces or
quotes, backslashes, padding, empty forms and native-looking text. `singleQuote`
does not rewrite these terminals. The lexer takes the last matching same-line
closer: apparent later frames inside that span are data, not statements.
Trimming or splitting that text makes mermaid.js draw another figure. Its quotes
stay as written: mermaid.js reads the quote marks of an inline value as a part
of its text (see [Strings between `"`](./compatibility.md#strings-between-)),
and the characters of a text are no spelling (see
[A spelling](./printed-form.md#3-a-spelling)).

[fixture: eventmodeling/inline-data/inline-braces-unchanged]

[fixture: eventmodeling/inline-data/inline-quote-spelling]

[fixture: eventmodeling/inline-data/inline-empty-and-whitespace]

[fixture: eventmodeling/inline-data/inline-trimming-changes-raw-value]

[fixture: eventmodeling/inline-data/inline-requote-changes-raw-value]

[fixture: eventmodeling/inline-data/greedy-apparent-frames-kept]

[fixture: eventmodeling/inline-data/data-hidden-looking-text]

Input (escaped): `"eventmodeling tf 01 evt Alpha { \t x  }"`.

Output
([inline-data/inline-braces-unchanged-output.mmd](../tests/fixtures/eventmodeling/inline-data/inline-braces-unchanged-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha { 	 x  }
```

### Data blocks

For ordinary data and note blocks written as `{` immediately followed by LF and
closed by LF followed by `}`, move the nonblank body lines together where the
conditions below permit it, so that the shallowest stands `tabWidth` ASCII
spaces (U+0020) in and each keeps its depth beside the others: the nesting of a
JSON value or of a list stays visible, and bodies that differ only in one margin
on every line print alike. The body of a `data` block that a frame reads is the
value that the Db holds for the frame, with the indentation of each line, but
where the conditions below permit it, mermaid.js draws the same in every version
that counts in the recorded pairs that change the margin of both lines of a JSON
body and of both lines of a plain-text body (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the body one
level deeper than the line that opens the block. The formatter moves the body of
a `data` block that a frame reads, a change of the Db of the kind that the
exception below defines. The body of a note, and of a `data` block that no frame
reads, is described further down in this section. Use `2 * tabWidth` spaces when
an ordinary header continuation remains, putting the body one further step
inside its opening line, as [sequence](./sequence.md#indentation) and
[state](./state.md#indentation) stand the body of a block one level deeper than
the line that opens it, and the continued line is that line. An authored LF that
joins into the header, or an LF inside an inline directive, does not add this
step: the step stands for a continuation line that the printer indents, a joined
LF leaves none, and the lines of a directive stay as written. Native hidden
header forms retain their boundary columns, as the later lines of every hidden
form do (see [Hidden forms](#hidden-forms)), and use the ordinary one-step body
rule. Use spaces even with `useTabs`: mermaid.js splits the body at spaces alone
(see below), so a tab in the margin stays in the text that it measures, and
every version that counts draws the box of a frame that reads the block at
another width (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A body that draws nothing takes spaces too, so that the bodies of a diagram are
indented with one character whether a frame reads them or not. At `tabWidth: 0`,
keep the body that a frame reads as written, since the margin there is none, and
removing the margin of a later line draws a different diagram in every version
that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count):
a later line at column one against two spaces in). A body of one line that a
frame reads, and such a body none of whose later lines has a margin, is kept as
written. This does not parse the body into data fields or format it as JSON or
code; the differences of depth between its lines stay as written.

[fixture: eventmodeling/declarations-and-notes/header-completion-comments]

[fixture: eventmodeling/declarations-and-notes/header-directive-continuation]

[fixture: eventmodeling/declarations-and-notes/data-and-note-headers]

[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

[fixture:
eventmodeling/declarations-and-notes/header-inline-multiline-directive]

[fixture: eventmodeling/declarations-and-notes/header-continuation-tabs]

[fixture: eventmodeling/hidden-forms/hidden-data-tag-owners]

[fixture: eventmodeling/data-blocks/body-use-tabs]

[fixture: eventmodeling/data-blocks/body-common-margin]

[fixture: eventmodeling/data-blocks/body-overindented-first-line]

[fixture: eventmodeling/data-blocks/body-overindented-later-line]

[fixture: eventmodeling/data-blocks/body-overindented-first-note-blanks-tabs]

[fixture: eventmodeling/data-blocks/body-overindented-first-four-spaces]

[fixture: eventmodeling/indentation/data-declaration-four-spaces]

[fixture: eventmodeling/indentation/data-declaration-tabs]

[fixture: eventmodeling/data-blocks/body-zero-width]

In a body that a frame reads, only the first physical body line may gain a space
prefix where it had none. Every later nonblank physical line must have at least
one leading ASCII space both before and after the change. Otherwise keep the
complete body as written: a margin on every line would add the first space to a
later line, which can change the rendered label: every version that counts draws
different text and geometry for it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A leading empty line does not make the next line the first physical line.

[fixture: eventmodeling/data-blocks/body-first-line-zero-margin]

[fixture: eventmodeling/data-blocks/body-later-zero-margin-kept] [fixture:
eventmodeling/data-blocks/body-later-zero-margin-plain-kept]

[fixture: eventmodeling/data-blocks/body-after-empty-first-row-kept]

Bodies that draw nothing are those of a note and of a `data` block that no frame
reads: no field of the Db holds them, and mermaid.js draws nothing of them.
Their nonblank lines move together, so that the margin of spaces and tabs that
they share becomes one level, also where a later line has no margin and where
the body holds `<`, `&`, or `;`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that depth, as
[pie](./pie.md#description-blocks), [radar](./radar.md#description-blocks), and
[cynefin](./cynefin.md#description-blocks) put the lines of a description block.
It also drops the spaces and tabs at the ends of the lines, that of `{`
included, and the blank lines after `{` and before `}`, and keeps one blank line
of a run between two lines, as Prettier does in a block. A body of blank lines
alone keeps one empty line, since a body stands on lines of its own between `{`
and `}`. A body whose nonblank lines are all comment lines keeps one blank line
after the last of them where one is written there, and gets none where the blank
lines stand only before or between them: some of the versions that count drop
the comment lines, with the blank lines before each, before they read the
diagram, and a body with no line left takes in the statements after it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: eventmodeling/data-blocks/body-later-zero-margin-unread] [fixture:
eventmodeling/data-blocks/note-later-zero-margin] [fixture:
eventmodeling/data-blocks/data-unread-markup] [fixture:
eventmodeling/data-blocks/data-later-declaration-unread] [fixture:
eventmodeling/data-blocks/note-semicolon-indented] [fixture:
eventmodeling/data-blocks/note-blank-lines-collapsed] [fixture:
eventmodeling/data-blocks/note-tab-margin] [fixture:
eventmodeling/data-blocks/note-blank-body] [fixture:
eventmodeling/data-blocks/note-zero-width] [test:
eventmodeling/data-blocks/body-leading-nbsp-unread] [fixture:
eventmodeling/data-blocks/note-comment-only-blank-kept] [fixture:
eventmodeling/data-blocks/note-comment-only-blank-before-dropped] [fixture:
eventmodeling/data-blocks/note-comment-only-blank-between-kept] [fixture:
eventmodeling/data-blocks/data-unread-comment-only-blank-kept] [fixture:
eventmodeling/data-blocks/note-comment-row-trailing-blank] [fixture:
eventmodeling/data-blocks/data-unread-ampersand] [fixture:
eventmodeling/data-blocks/data-reset-frame-read-markup] [fixture:
eventmodeling/data-blocks/note-opener-blanks-dropped] [fixture:
eventmodeling/data-blocks/note-opener-blanks-no-line-dropped]

Such a body stays as written where it holds `%%{`, since mermaid.js reads a
directive wherever it stands, and where moving the lines would bring a `}` to
column one, which closes the body there. A directive that ends the line of its
`{` still takes one space before it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: `note 01 {%%{wrap}%%` is printed `note 01 { %%{wrap}%%`.

[fixture: eventmodeling/data-blocks/note-directive-kept] [fixture:
eventmodeling/data-blocks/note-zero-width-closer-kept] [fixture:
eventmodeling/global-directives/note-block-open-brace-spaced] [fixture:
eventmodeling/global-directives/unread-data-block-open-brace-spaced] [fixture:
eventmodeling/global-directives/note-block-open-brace-blanks-spaced] [fixture:
eventmodeling/global-directives/note-beside-read-data-open-brace-spaced]

In a `data` block that a frame reads, keep blank and whitespace-only lines, line
breaks, trailing spaces and tabs, and every character after each line's leading
margin: they are characters of the value that the Db holds for the frame, which
the margin exception below alone changes. The closing brace stays at column one.
`eventmodeling tf 01 evt Alpha [[D]] data D {`, `x` and `}` stay, since every
version of mermaid.js that counts rejects `}` indented by two spaces (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Preserve apparent statements, text containing braces and an adjacent
closing-looking line when the block's body-present rule reads through it to a
later closer, since in a `data` block that a frame reads they are characters of
the value that the Db holds for the frame.

[fixture: eventmodeling/data-blocks/body-whitespace-kept] [fixture:
eventmodeling/data-blocks/block-closer-indent-unsafe]

[fixture: eventmodeling/data-blocks/block-empty-kept]

[fixture: eventmodeling/data-blocks/block-closer-indent-unsafe]

[fixture: eventmodeling/data-blocks/later-closer-owns-apparent-text]

[fixture: eventmodeling/data-blocks/block-nested-text]

Keep the entire body of a `data` block that a frame reads as written if the
opener has padding before LF, the body contains `<`, `&` or `%%{`, or a nonblank
line starts with a tab or other whitespace after its ASCII-space prefix. HTML,
entities and directive-looking text can make indentation affect rendering. A
body that holds a `;` stays as written too: Mermaid's native entity spellings,
such as `#amp;`, end in a `;`.

[fixture: eventmodeling/data-blocks/block-interior-unchanged]

[fixture: eventmodeling/data-blocks/html-line-break-indentation-kept]

[fixture: eventmodeling/data-blocks/body-entity-kept]

[fixture: eventmodeling/data-blocks/body-native-directive-kept]

[fixture: eventmodeling/data-blocks/body-leading-tab-kept]

[test: eventmodeling/data-blocks/body-leading-nbsp-kept]

[fixture: eventmodeling/data-blocks/body-style-semicolon-kept]

Mermaid accepts body indentation and includes it in the raw value. The permitted
leading-margin adjustment can therefore change raw Db values while preserving
the rendered diagram. This is an explicit formatter exception; it changes no
parser, specification or recorded Mermaid Db reading.

The renderer takes the body of a data block between the `{` and the closing `}`
and passes it to `wrapLabel` in
[`calculateTextProps`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L358-L371),
which splits it at every space and drops the empty pieces
([`wrapLabel`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/utils.ts#L559-L594)).
A run of spaces at the start of a line after the first therefore draws as one
space, whatever its length, and no space at all draws as none. The spaces at the
start of the first line draw as none. Both texts of each case were drawn with
the pinned mermaid.js in Chromium, and the SVG, without the generated ids, and
the pixels were the same for a margin of another length on every line and for a
margin added to the first line; a margin added to a later line that had none
changed the figure, which is why such a body stays as written (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The tests compare the Db of the printed text with the margins of the bodies
restored from the Db of the written text
(`eventmodelingDbForFormattingComparison` in
`tests/eventmodeling-data-margins.ts`). When the pinned mermaid.js is updated,
draw both texts of each case again before the exception stays.

A directive that touches the closing `}` of a data block leaves a line break
after the `}` in the value, and the value has none with the one space that
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
puts before the directive. The renderer reads the body no further than the `}`,
and every version that counts draws both forms the same. The same function
restores this difference.

Where the written text ends the line of a `}` of a data block with whitespace
other than a line feed, and the printed text has a line feed right after the
`}`, the value gains that line feed. The renderer reads the body no further than
the `}`, and every version that counts draws both forms the same. The same
function restores this difference.

[fixture: eventmodeling/data-boundaries/block-closer-space-dropped] [fixture:
eventmodeling/data-boundaries/same-line-block-successor] [fixture:
eventmodeling/final-newline/final-block-padding-dropped]

[fixture: eventmodeling/global-directives/data-block-open-brace-touching-kept]

[fixture: eventmodeling/final-newline/final-block-padding-dropped]

Input (escaped):
`"eventmodeling\ndata AddItem01 {\n    sku: 'SHIRT-M'\n  quantity: 2\n}\n"`.

Output
([data-blocks/body-overindented-first-line-output.mmd](../tests/fixtures/eventmodeling/data-blocks/body-overindented-first-line-output.mmd)):

```mmd
eventmodeling
data AddItem01 {
    sku: 'SHIRT-M'
  quantity: 2
}
```

Input (escaped):
`"eventmodeling\ndata D {\n  sku: 'SHIRT-M'\n    quantity: 2\n  price: 10\n}\n"`.

Output
([data-blocks/body-overindented-later-line-output.mmd](../tests/fixtures/eventmodeling/data-blocks/body-overindented-later-line-output.mmd)):

```mmd
eventmodeling
data D {
  sku: 'SHIRT-M'
    quantity: 2
  price: 10
}
```

Input (escaped): `"eventmodeling tf 01 evt Alpha [[D]] data D {\nx\n}\n"`.

Output
([data-blocks/block-closer-indent-unsafe-output.mmd](../tests/fixtures/eventmodeling/data-blocks/block-closer-indent-unsafe-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha [[D]]
data D {
  x
}
```

### Data boundaries

The closer of a data block ends its line: where a statement that is no common
one, or the end of the text, follows the `}`, the whitespace after it on its
line is left out, whichever character it is, and the statement starts a line of
its own, as under [Statements one per line](#statements-one-per-line). The block
then takes the line feed after its `}` into its value, which is a change of the
Db that [Data blocks](#data-blocks) defines. Before a common successor, retain
the first LF or its absence, the complete leading run and its connection to the
prior unit, even at width zero. mermaid.js rejects the text with a spare LF
added or with the tab before a same-line common successor removed, and every
version that counts rejects it with the leading indentation removed (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the successor is an `accDescr:` line, a space in place of that tab changes
what is drawn (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
EOF's logical LF may become one explicit final LF: mermaid.js appends a LF to
the text before it reads it (see
[End of text](../../spec/docs/common.md#end-of-text)), so the explicit LF is a
character that it already reads, and Prettier ends a file with one line break
(see [Final newline](#final-newline)).

[fixture: eventmodeling/data-boundaries/block-eof-logical-lf-kept]

[fixture: eventmodeling/data-boundaries/block-closer-space-dropped] [test:
eventmodeling/line-terminators-and-unicode/block-no-break-space-boundary-becomes-line-feed]

[fixture: eventmodeling/data-boundaries/same-line-block-successor]

[fixture: eventmodeling/data-boundaries/lf-consuming-before-acctitle]

[fixture:
eventmodeling/data-boundaries/lf-consuming-before-accdescr-preserve-one-space]

[fixture: eventmodeling/data-boundaries/note-consumed-lf]

[fixture:
eventmodeling/data-boundaries/after-block-lf-tabwidth-zero-must-keep-metadata-padding]

[fixture:
eventmodeling/data-boundaries/after-block-same-line-tab-metadata-boundary-kept]

Input (escaped): `"eventmodeling tf 01 evt Alpha [[D]] data D {\nx\n}"`.

Output
([data-boundaries/block-eof-logical-lf-kept-output.mmd](../tests/fixtures/eventmodeling/data-boundaries/block-eof-logical-lf-kept-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha [[D]]
data D {
  x
}
```

### Common boundaries

Keep a common statement's source, the immediately preceding ASCII space/tab run
and its connection to the unit that lets the lexer read it. Preserve the entire
intervening source interval across global directives and selected semicolons;
these removals decide which padding joins. Inside the statement, the changes are
the space after a directive that [Title](#title) gives, the runs of a `title`
and of an `accDescr:` line, and the form of
[Description blocks](#description-blocks). The one change before it is the run
between the header, or the `}` of a description block, and an `accTitle` or an
`accDescr` on its line (see [Accessibility lines](#accessibility-lines)). The
shared accessibility layout is not used here: EM terminals retain keyword,
delimiter and leading padding as values, unlike the converted common terminals
of other diagrams.

[fixture:
eventmodeling/common-boundaries/common-retained-exact-leading-directive-gaps]

[fixture:
eventmodeling/common-boundaries/acctitle-prefix-leading-stripped-by-setter]

[fixture: eventmodeling/common-boundaries/accdescr-prefix-significant]

[fixture:
eventmodeling/common-boundaries/common-after-empty-description-keep-adjacency]

[fixture:
eventmodeling/common-boundaries/native-comment-separates-common-requires-following-padding]

[fixture:
eventmodeling/common-boundaries/native-comment-common-padding-change-db]

Input (escaped): `"eventmodeling tf 01 evt Alpha \t%%{init:{}}%%  accDescr: D"`.

Output
([common-boundaries/common-retained-exact-leading-directive-gaps-output.mmd](../tests/fixtures/eventmodeling/common-boundaries/common-retained-exact-leading-directive-gaps-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha 	%%{init:{}}%%  accDescr: D
```

### Title

Keep a title's payload and trailing text as written, including quotes, empty
titles and overwritten occurrences, but for the spaces and tabs described below.
Do not take a value from the next physical line.

[fixture: eventmodeling/title/title-exact-padding-and-quotes]

The spaces and tabs at the end of a `title` line that holds a directive are left
out, since [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) has no
whitespace at the end of a line and eventmodeling draws no title:
`eventmodeling title T %%{init: {}}%%` followed by two spaces is printed without
them.

[fixture: eventmodeling/title/title-directive-only-end-blanks-dropped] [fixture:
eventmodeling/title/title-directive-after-text-end-blanks-dropped]

One space is added in one place: after a directive that starts the text of a
`title`, or the text after the colon of an `accDescr:`, where whitespace stands
before the directive and the directive touches that text.
`eventmodeling title %%{init: {}}%%T` is printed
`eventmodeling title %%{init: {}}%% T`, and
`eventmodeling accDescr: %%{init: {}}%%D` is printed
`eventmodeling accDescr: %%{init: {}}%% D`. The directive is a block comment
between two things, and Prettier prints one space on each side of a block
comment between two things (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
The space changes nothing that reaches a reader: eventmodeling draws no title,
and the description that the browser computes reads a run of spaces as one. The
description of an `accDescr:` line that mermaid.js reads gains the space, a
difference of the Db of the kind that
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
defines.

[fixture: eventmodeling/title/header-line-title-directive-space-added] [fixture:
eventmodeling/title/frame-line-title-directive-space-added] [fixture:
eventmodeling/title/header-line-accdescr-directive-space-added]

A directive that touches the colon of an `accDescr:` stays as written, since a
space after it would change the description from `accDescr:D` to `accDescr: D`.
An `accTitle:` stays as written, since the browser shows it as a tooltip, which
draws the space. A `title` whose directive only a `%%` comment follows has no
text after the directive, and stays as written.

[fixture:
eventmodeling/title/header-line-accdescr-directive-touching-colon-kept]
[fixture: eventmodeling/title/header-line-acctitle-directive-kept] [fixture:
eventmodeling/title/header-line-title-directive-before-comment-kept]

A run of spaces and tabs before or inside the text of a `title` or of an
`accDescr:` line is printed as one space, and the spaces and tabs at the end of
the line are left out, wherever the statement stands:
`eventmodeling title A   B` is printed `eventmodeling title A B`. Eventmodeling
draws no title, and the description that the browser computes reads a run as one
space, so rule 1 gives the form (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
The description of an `accDescr:` line that mermaid.js reads changes with the
written text, a difference of the Db of the kind that
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
defines. The lines of an `accDescr { }` block have the form of
[Description blocks](#description-blocks). The runs of a `title` or `accDescr:`
line that holds a directive are printed as written.

[fixture: eventmodeling/title/header-line-title-inner-spaces-one-space]
[fixture: eventmodeling/title/header-line-directive-inner-runs-kept] [fixture:
eventmodeling/title/header-line-accdescr-runs-before-directive-one-space]
[fixture: eventmodeling/title/header-line-title-inner-tabs-one-space] [fixture:
eventmodeling/title/frame-line-title-inner-spaces-one-space] [fixture:
eventmodeling/title/frame-line-title-inner-tabs-one-space] [fixture:
eventmodeling/title/header-line-accdescr-inner-spaces-one-space] [fixture:
eventmodeling/title/header-line-accdescr-inner-tabs-one-space] [fixture:
eventmodeling/title/frame-line-accdescr-inner-spaces-one-space] [fixture:
eventmodeling/title/frame-line-accdescr-inner-tabs-one-space] [fixture:
eventmodeling/title/header-line-accdescr-block-inner-spaces-one-space] [fixture:
eventmodeling/title/header-line-accdescr-block-inner-tabs-one-space] [fixture:
eventmodeling/title/frame-line-accdescr-block-inner-spaces-one-space] [fixture:
eventmodeling/title/frame-line-accdescr-block-inner-tabs-one-space] [fixture:
eventmodeling/title/entity-line-title-inner-spaces-one-space] [fixture:
eventmodeling/title/entity-line-title-inner-tabs-one-space] [fixture:
eventmodeling/title/entity-line-accdescr-inner-spaces-one-space] [fixture:
eventmodeling/title/entity-line-accdescr-inner-tabs-one-space] [fixture:
eventmodeling/title/entity-line-accdescr-block-inner-spaces-one-space] [fixture:
eventmodeling/title/entity-line-accdescr-block-inner-tabs-one-space] [fixture:
eventmodeling/title/gwt-line-title-inner-spaces-one-space] [fixture:
eventmodeling/title/gwt-line-title-inner-tabs-one-space] [fixture:
eventmodeling/title/gwt-line-accdescr-inner-spaces-one-space] [fixture:
eventmodeling/title/gwt-line-accdescr-inner-tabs-one-space] [fixture:
eventmodeling/title/gwt-line-accdescr-block-inner-spaces-one-space] [fixture:
eventmodeling/title/gwt-line-accdescr-block-inner-tabs-one-space] [fixture:
eventmodeling/title/note-line-title-inner-spaces-one-space] [fixture:
eventmodeling/title/note-line-title-inner-tabs-one-space] [fixture:
eventmodeling/title/note-line-accdescr-inner-spaces-one-space] [fixture:
eventmodeling/title/note-line-accdescr-inner-tabs-one-space] [fixture:
eventmodeling/title/note-line-accdescr-block-inner-spaces-one-space] [fixture:
eventmodeling/title/note-line-accdescr-block-inner-tabs-one-space] [fixture:
eventmodeling/title/data-line-title-inner-spaces-one-space] [fixture:
eventmodeling/title/data-line-title-inner-tabs-one-space] [fixture:
eventmodeling/title/data-line-accdescr-inner-spaces-one-space] [fixture:
eventmodeling/title/data-line-accdescr-inner-tabs-one-space] [fixture:
eventmodeling/title/data-line-accdescr-block-inner-spaces-one-space] [fixture:
eventmodeling/title/data-line-accdescr-block-inner-tabs-one-space] [fixture:
eventmodeling/title/header-line-accdescr-block-lines-inner-runs-one-space]

On the header line and on the line of a frame statement, the text of a `title`,
an `accTitle:`, or an `accDescr:` ends before the first `%%`, which starts a
comment: `title T  %% c` has the value `T  `. A `//` or a `/* */` after the text
is part of the text: `title T  // c` has the value `T  // c`. So the run of
spaces and tabs before the mark belongs to the value, and so does a wide space
(see [Comments](#comments)), a U+2028, or a U+2029 there, which stays as
written.

The run stays as written in an `accTitle:`, with a `%%`, a `//`, or a `/* */`
after it: in every version that counts, collapsing it changes the title that the
browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
In a `title` and in an `accDescr:` line the run before a mark is printed as one
space: `title T  // c` is printed `title T // c`.

[fixture:
eventmodeling/title/header-line-title-run-before-percent-comment-one-space]
[fixture:
eventmodeling/title/header-line-acctitle-run-before-percent-comment-kept]
[fixture:
eventmodeling/title/header-line-accdescr-run-before-percent-comment-one-space]
[fixture: eventmodeling/title/frame-line-titles-run-before-percent-comment]
[fixture: eventmodeling/title/header-line-title-slash-comment-mark-is-text]
[fixture: eventmodeling/title/header-line-accdescr-block-comment-mark-is-text]
[fixture: eventmodeling/title/frame-line-titles-slash-comment-marks-are-text]
[test: a no-break space before a comment mark after the text of the title of the
header line of an eventmodeling diagram stays as written] [test: U+3000 before a
comment mark after the text of the accTitle of the header line of an
eventmodeling diagram stays as written] [test: U+2028 before a comment mark
after the text of the accDescr of the header line of an eventmodeling diagram
stays as written] [test: U+2003 before a comment mark after the text of the
title of a frame statement of an eventmodeling diagram stays as written] [test:
a no-break space before a comment mark after the text of the accTitle of a frame
statement of an eventmodeling diagram stays as written] [test: U+3000 before a
comment mark after the text of the accDescr of a frame statement of an
eventmodeling diagram stays as written] [test: a no-break space before a `//`
comment mark after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: a no-break space before a `/* */` comment mark
after the text of the title of the header line of an eventmodeling diagram stays
as written] [test: U+000B before a `%%` comment after the text of the title of
the header line of an eventmodeling diagram stays as written] [test: U+000C
before a `%%` comment after the text of the title of the header line of an
eventmodeling diagram stays as written] [test: a no-break space before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: U+1680 before a `%%` comment after the text of
the title of the header line of an eventmodeling diagram stays as written]
[test: U+2000 before a `%%` comment after the text of the title of the header
line of an eventmodeling diagram stays as written] [test: U+2001 before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: U+2002 before a `%%` comment after the text of
the title of the header line of an eventmodeling diagram stays as written]
[test: U+2003 before a `%%` comment after the text of the title of the header
line of an eventmodeling diagram stays as written] [test: U+2004 before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: U+2005 before a `%%` comment after the text of
the title of the header line of an eventmodeling diagram stays as written]
[test: U+2006 before a `%%` comment after the text of the title of the header
line of an eventmodeling diagram stays as written] [test: U+2007 before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: U+2008 before a `%%` comment after the text of
the title of the header line of an eventmodeling diagram stays as written]
[test: U+2009 before a `%%` comment after the text of the title of the header
line of an eventmodeling diagram stays as written] [test: U+200A before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: U+202F before a `%%` comment after the text of
the title of the header line of an eventmodeling diagram stays as written]
[test: U+205F before a `%%` comment after the text of the title of the header
line of an eventmodeling diagram stays as written] [test: U+3000 before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written] [test: U+FEFF before a `%%` comment after the text of
the title of the header line of an eventmodeling diagram stays as written]
[test: U+2028 before a `%%` comment after the text of the title of the header
line of an eventmodeling diagram stays as written] [test: U+2029 before a `%%`
comment after the text of the title of the header line of an eventmodeling
diagram stays as written]

[fixture: eventmodeling/title/title-normalized-invisible-to-comparison-db]

[fixture: eventmodeling/title/title-empty-remains]

[fixture: eventmodeling/title/overwritten-occurrences]

Input (escaped): `"eventmodeling title\ntf 01 evt Alpha"`.

Output
([title/title-empty-remains-output.mmd](../tests/fixtures/eventmodeling/title/title-empty-remains-output.mmd)):

```mmd
eventmodeling title
tf 01 evt Alpha
```

### Accessibility lines

Keep accessibility line forms as written: leading padding, the keyword/colon
gap, colon-side and trailing padding, empty payloads, quotes and brace-looking
text. The exceptions are the space after a directive that starts the text of an
`accDescr:`, and the spaces and tabs before, inside, and at the end of that text
(see [Title](#title)). The spaces and tabs between the header and an `accTitle`
or an `accDescr` on its line are printed as one space, and so are those between
the `}` of an `accDescr` block and an `accTitle` or `accDescr` that follows it
on its line, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts
one space between two things on a line. The padding after the colon of an
`accTitle` and the runs of spaces and tabs inside its text stay as written,
since every version that counts draws them in the title that the browser shows
as a tooltip (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The padding at the end of an `accTitle` line is part of the value: the
accessible name differs with and without it in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
so it stays. For the `accTitle` line with a space and a tab before `:`, that gap
stays, since every version of mermaid.js that counts draws different
accessibility text when the gap is removed (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
An empty payload is still a nonempty terminal; the colon form is not converted
into a description block. LS/PS inside line values remain content. A U+2028
inside an `accDescr:` line of an eventmodeling diagram stays as written:
replacing it with a space, or leaving it out, changes the accessible description
of the figure in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: eventmodeling/title/header-line-second-statement-one-space] [fixture:
eventmodeling/title/after-block-on-a-joined-line-one-space] [fixture:
eventmodeling/accessibility-lines/accessibility-lines-exact] [test:
eventmodeling: a U+2028 inside an accDescr line]

[fixture: eventmodeling/accessibility-lines/acctitle-runs-kept] [test:
eventmodeling accTitle runs beside U+2028, U+2029, and U+00A0]

[fixture: eventmodeling/accessibility-lines/accessibility-shared-trim-changes]

[fixture:
eventmodeling/accessibility-lines/empty-accessibility-terminal-is-not-reset-to-empty-string]

[fixture: eventmodeling/accessibility-lines/colon-braces-remain-text]

[test: eventmodeling/accessibility-lines/line-value-ls-ps-preserved]

[corpus fixture: eventmodeling/common-repeat-empty]

Input (escaped): `"eventmodeling accTitle: First\ntf 01 evt Alpha accTitle:"`.

Output
([accessibility-lines/empty-accessibility-terminal-is-not-reset-to-empty-string-output.mmd](../tests/fixtures/eventmodeling/accessibility-lines/empty-accessibility-terminal-is-not-reset-to-empty-string-output.mmd)):

```mmd
eventmodeling accTitle: First
tf 01 evt Alpha accTitle:
```

### Description blocks

Where a line break stands in an `accDescr { }` block, the line after it stands
one level inside, with at most one empty line between two lines and none after
`{` or before `}`, and a closing `}` on its own line stands at column one, as
Prettier prints a block under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) and as the other
diagram types print a description block. A run of spaces and tabs inside a line
is one space, and so are the spaces, tabs, and line breaks between `accDescr`
and `{`. A run of whitespace is replaced by another run and never written or
dropped: mermaid.js reads the keyword and the braces into the description, which
the browser reads with each run as one space, so `{D` followed by a line break
and `}` keeps its text against the `{`. A block that holds no text has the same
forms: `accDescr {     }` is printed `accDescr { }`. `{ }` and `{}` are not
exchanged, since removing the whitespace changes the accessible text in every
version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where a directive stands between `accDescr` and `{`, that part stays as written.
So does that part of every block where the text from `eventmodeling` to the end
of the last statement holds `style` or `classDef` and a `:`, a `#`, and a `;` in
this order, since joining lines can change which `;` the line rule of mermaid.js
ignores. All of that text counts, not only the line that a join makes, since
formatting moves other statements onto and off that line. A comment after the
last statement does not count: a `;` that a join can newly make the rule ignore
there is in the comment, which mermaid.js does not read.

The Db of mermaid.js holds the description with its whitespace, so this is an
exception of the kind that changes the Db and not what is read from the figure:
only the length and the kind of a run differ. mermaid.js takes the whole text of
the statement, the keyword and the braces included, as the description, since no
branch of its
[value converter](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/parser/src/language/common/valueConverter.ts#L6-L81)
matches that rule, and draws it as no text of the figure. `accDescr { A   B }`
and `accDescr { A B }` draw the same figure with 11.15.0, 11.16.1, 11.17.2,
12.0.0, and 12.3.0, apart from the run in the description, and 11.14.0 and
earlier versions reject both.

[fixture:
eventmodeling/description-blocks/description-whitespace-only-lines-one-break]

[fixture: eventmodeling/description-blocks/description-opener-newlines-joined]
[fixture: eventmodeling/description-blocks/description-head-ignored-semicolon]
[fixture:
eventmodeling/description-blocks/description-head-style-without-a-semicolon]
[fixture:
eventmodeling/description-blocks/description-head-style-word-before-on-the-line]
[fixture:
eventmodeling/description-blocks/description-head-style-word-in-a-block-before-on-the-line]
[fixture:
eventmodeling/description-blocks/description-head-ignored-semicolon-across-two-blocks]
[fixture:
eventmodeling/description-blocks/description-head-ignored-semicolon-in-a-later-block]
[fixture:
eventmodeling/description-blocks/description-whitespace-only-spaces-one-space]
[fixture:
eventmodeling/description-blocks/description-head-style-line-with-directive-head]
[fixture:
eventmodeling/description-blocks/description-head-style-line-with-directive-break]
[fixture:
eventmodeling/description-blocks/description-head-style-after-the-block]
[fixture:
eventmodeling/description-blocks/description-head-style-comment-before-the-header]
[fixture:
eventmodeling/description-blocks/description-head-style-comment-between-statements]
[fixture:
eventmodeling/description-blocks/description-head-style-comment-after-the-last-statement]
[test: the head of an accDescr block on a style line with U+2028]

[fixture:
eventmodeling/description-blocks/description-closer-column-normalized-by-setter]

[fixture: eventmodeling/description-blocks/description-slash-yaml-are-content]

Closed directives that nothing else follows on the line of the `{` of a block
that holds text go on a line of their own, also where they touch the `{`, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it in the other
diagram types (see
[Description block indentation](./compatibility.md#description-block-indentation)).
mermaid.js removes a directive, so this too changes only the whitespace that the
description holds between the `{` and the text. Another character between the
`{` and such a directive, as a no-break space, a form feed, a U+2028, or a
U+2029, stays on the line of the `{`, since the description holds it: the line
break goes before the spaces and tabs that end what stands before the directive.
The directives stay on the line of the `{` where a character that a browser does
not read as whitespace stands between them or after them there, as a no-break
space, a U+2028, or a U+2029 does: the description holds it, and mermaid.js
drops it where a line break comes before it.

[fixture: eventmodeling/description-blocks/opener-directive-own-line] [fixture:
eventmodeling/global-directives/header-acc-descr-block-touching-directive-own-line]
[fixture: eventmodeling/description-blocks/opener-directive-before-text]
[fixture:
eventmodeling/description-blocks/opener-directive-in-a-block-without-text]
[fixture: eventmodeling/description-blocks/opener-directives-own-line] [fixture:
eventmodeling/description-blocks/opener-directive-over-lines-own-line] [test:
eventmodeling: moves a description directive after U+2028 to its own line]
[test: eventmodeling: moves a description directive after U+2029 to its own
line] [test: eventmodeling: moves a description directive after a no-break
space] [test: eventmodeling: moves a description directive after a form feed]
[test: eventmodeling: keeps a description directive that U+2028 follows on the
line of the `{`] [test: eventmodeling: keeps a description directive that U+2029
follows on the line of the `{`] [test: eventmodeling: keeps a description
directive that a no-break space follows on the line of the `{`] [test:
eventmodeling: keeps description directives that a no-break space separates on
the line of the `{`]

[corpus fixture: eventmodeling/gram-description-block-empty-after-removal]

[corpus fixture: eventmodeling/common-description-repeat]

Input (escaped): `"eventmodeling accDescr\n\n{ Details }"`.

Output
([description-blocks/description-opener-newlines-joined-output.mmd](../tests/fixtures/eventmodeling/description-blocks/description-opener-newlines-joined-output.mmd)):

```mmd
eventmodeling accDescr { Details }
```

### Hidden forms

Print each IgnoredText once from its source range at its AST owner. The spaces
and tabs at the end of the line that opens a hidden `---` block are left out
(see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Keep pre-header/body forms, required and optional named gaps, qualified-name
tails, tags and GWT clause/item gaps. Do not parse retained YAML or native
DIRECTIVE as configuration. The shared hidden path preserves internal columns
and consumed LF; ordinary body openers align with their body. A frame, a model
entity, a `gwt` statement, and an accessibility block need no line feed after
them, so spaces and tabs after a hidden form at the end of their line are left
out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the line that
opens a hidden form in the body at the level of the lines around it, as Prettier
prints every line inside a block at one level, whatever it holds. Its later
lines keep their columns, as Prettier keeps the later lines of a block comment
as written where they do not all, the line of the closing mark included, start
with `*` (in a block, `    /* x` and `  y */` are printed `  /* x` and
`  y */`). A directive whose lines all start with `*` is the exception: its
lines move as [Directives](./flowchart.md#directives) says. Required opening
gaps and common successors keep their authored boundaries. `eventmodeling`,
`%%{{x}}%%` and ` accDescr: D` on lines of their own stay, with one space before
`accDescr`, since every version of mermaid.js that counts rejects the line
without that space (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A fallback percent comment stays a comment.

In a `gwt` statement, a hidden form that ends its line stays behind the text
that it follows, with one space before it, and the clauses and items go on lines
of their own, as [Gwt clauses and items](#gwt-clauses-and-items) says. That
holds also where the form ends the line of `gwt 01` or of a clause keyword.
Comments, directives, and other such forms may follow that form. A hidden form
that a statement other than a common successor follows on a line without a `;`
holds no line together either (see
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves the form
behind its text, as Prettier keeps a comment that is written after a statement
on that line, one space after it.

[fixture: eventmodeling/hidden-forms/gwt-form-before-text-split] [fixture:
eventmodeling/hidden-forms/gwt-form-before-comment-split] [fixture:
eventmodeling/hidden-forms/gwt-two-forms-split] [fixture:
eventmodeling/hidden-forms/gwt-form-before-directive-split] [fixture:
eventmodeling/hidden-forms/gwt-form-padding-before-made-one-space] [fixture:
eventmodeling/hidden-forms/gwt-yaml-padding-before-made-one-space] [fixture:
eventmodeling/hidden-forms/gwt-form-after-opening-split]

A line break after a `%%{{x}}%%` inside a statement is one space, as after any
directive (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive));
before a `title` it stays (see [Frame components](#frame-components)), and a
clause or an item of a `gwt` statement takes a line of its own, as said above. A
YAML block ends its line.

[fixture: eventmodeling/hidden-forms/native-directive-line-break-joined]
[fixture:
eventmodeling/hidden-forms/native-directive-line-break-before-title-kept]

Every other form at an authored body boundary stands as under
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands). The
header and nested bodies share that decision, so that moving an item cannot
remove an enclosing opening's protection on the next formatting.

A hidden form that follows the `}` of a description block over several lines on
its line stays on that line: in `eventmodeling accDescr {A`, a line break, and
`B} %%{{native}}%%`, only the line `B}` moves one level in.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves it there, as
Prettier keeps a comment that is written after a statement, as in `x = 1; // c`,
on that line.

[fixture:
eventmodeling/hidden-forms/native-after-description-block-end-stays-on-its-line]
[fixture: eventmodeling/hidden-forms/header-inline-gwt-item-directive]

[fixture: eventmodeling/hidden-forms/header-inline-gwt-item-yaml]

[fixture: eventmodeling/hidden-forms/body-hidden-yaml-no-visible-eol-needed]

[fixture: eventmodeling/hidden-forms/body-directive-star-interior-moved]

[fixture: eventmodeling/hidden-forms/hidden-frame-required-gaps]

[fixture: eventmodeling/hidden-forms/hidden-optional-owners]

[fixture: eventmodeling/hidden-forms/hidden-dot-owners]

[fixture: eventmodeling/hidden-forms/hidden-data-tag-owners]

[fixture: eventmodeling/hidden-forms/hidden-gwt-clause-item-owners]

[fixture:
eventmodeling/hidden-forms/hidden-next-common-keep-consumed-lf-padding]

[fixture: eventmodeling/hidden-forms/yaml-next-common-keep-consumed-lf-padding]

[fixture: eventmodeling/hidden-forms/native-later-qualifying-close-retained]

[fixture: eventmodeling/hidden-forms/fallback-percent-comment-remains-comment]

[fixture: eventmodeling/hidden-forms/adjacent-yaml-closer-source-whole]

[fixture: eventmodeling/hidden-forms/native-directive-closer-padding-dropped]

[fixture: eventmodeling/hidden-forms/no-line-feed-needed-dropped]

[fixture: eventmodeling/hidden-forms/no-spare-lf-required-before-ordinary-frame]

[fixture: eventmodeling/hidden-forms/reference-internal-hidden-owners]

[fixture: eventmodeling/hidden-forms/inline-tag-hidden-owners]

[fixture: eventmodeling/hidden-forms/gwt-required-source-and-given-hidden-gaps]

[corpus fixture: eventmodeling/detect-real-retained-secondscan]

Input (escaped): `"eventmodeling tf 01 evt Alpha ---\nx\n---\ntf 02 evt Beta"`.

Output
([hidden-forms/body-hidden-yaml-no-visible-eol-needed-output.mmd](../tests/fixtures/eventmodeling/hidden-forms/body-hidden-yaml-no-visible-eol-needed-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha ---
x
---
tf 02 evt Beta
```

### Comments

Align ordinary standalone comments with their owning body; between GWT items
this is item depth. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts a comment line at the level of the lines around it, as Prettier prints the
lines inside a block. The clauses of a GWT are parts of its statement and no
lines inside a block, so before a clause
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [journey](./journey.md#comments),
[timeline](./timeline.md#comments), [block](./block.md#comments),
[quadrant](./quadrant.md#comments), and [gantt](./gantt.md#comments) put a
comment line at the level of the statement after it. Within a printed line, a
run of spaces and tabs before a comment becomes one space (none between a dot,
an opening backquote, or `[[` and a part on the same line), except in the title,
the accTitle, and the accDescr of the header line and of a frame statement,
where the run before a comment mark after the text belongs to the value (see
[Title](#title)). [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs before a comment that stands after something
on its line, as Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: eventmodeling/comments/comment-lines-between-gwt-items]

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`. A comment after the dot of a
[qualified name](#qualified-names) stays touching the dot. Between two parts on
one line, a comment has one space after it too, but beside a dot, a backquote of
a [type tag](#type-tags), and a bracket of a [data reference](#data-references),
which it touches. A comment before a statement on its line has that space too,
also where a directive stands between them or formatting moves the statement to
a new line: `/*right*/rf 71` is printed `/*right*/ rf 71`, and
`/*right*/%%{init: {}}%%rf 71` is printed `/*right*/ %%{init: {}}%%rf 71`. A
comment that touches an `accTitle:` or an `accDescr:` line, or a directive on
such a line, stays touching too: mermaid.js reads a space there into the
accessibility text, which changes the `<title>` or the `<desc>` of the figure,
as a space before a directive does (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)).
A comment that touches a `title` line has the space: eventmodeling draws no
title, and the Db holds none (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: eventmodeling/comments/slash-comment-before-frame-kept] [fixture:
eventmodeling/comments/comment-before-directive] [fixture:
eventmodeling/comments/title-touching-comment-spaced] [fixture:
eventmodeling/comments/frame-title-touching-comment-spaced] [fixture:
eventmodeling/comments/acctitle-touching-comment-kept] [fixture:
eventmodeling/comments/accdescr-touching-comment-kept] [fixture:
eventmodeling/comments/frame-acctitle-touching-comment-kept] [fixture:
eventmodeling/comments/entity-accdescr-touching-comment-kept] [fixture:
eventmodeling/comments/acctitle-directive-touching-comment-kept] [fixture:
eventmodeling/comments/acctitle-next-line-directive-comment-spaced] [fixture:
eventmodeling/comments/comment-touching-hidden-form-spaced]

These spaces have two more exceptions. A comment that touches a directive after
it stays touching it, unless the directive ends the line. And where writing or
dropping a space beside a comment would change which `;` the line rule of
mermaid.js ignores, the whitespace there stays as written. Where the statement
keeps its lines because joining them would change it, each comment of the
statement keeps whether whitespace stands beside it, except that one that
touches the part before it has one space before it as elsewhere, and a run of
whitespace is one space: `tf/*a*/01 evt style` with `{:#x;}` on the next line is
printed `tf /*a*/01 evt style` (see [Semicolons](#semicolons)). A line break
inside the data of the statement, with no comment or directive beside it, counts
there as one that joining takes: `data/*a*/style` with `/*:#x*/{`, `a;`, and `}`
on the following lines keeps its lines, and its first is printed
`data /*a*/style`. Where the statement has no line break that counts, the spaces
are as elsewhere: in `tf 01 evt /*style:*/Alpha` with `/*#x*/{a;}` on the next
line, the first line is printed `tf 01 evt /*style:*/ Alpha`.

[fixture: eventmodeling/comments/comment-line-rule-space-after-name] [fixture:
eventmodeling/comments/comment-line-rule-before-data-block] [fixture:
eventmodeling/comments/comment-line-rule-two-comments] [fixture:
eventmodeling/comments/comment-line-rule-around-arrow] [fixture:
eventmodeling/comments/comment-line-rule-in-type-tag] [fixture:
eventmodeling/comments/comment-line-rule-next-line] [fixture:
eventmodeling/comments/comment-line-rule-break-not-joinable-spaced] [fixture:
eventmodeling/comments/comment-line-rule-data-block-break-counted] [fixture:
eventmodeling/comments/comment-touching-directive-inside-line-kept] [fixture:
eventmodeling/comments/comment-touching-directive-at-line-end-spaced] [fixture:
eventmodeling/comments/comment-line-rule-lines-not-joined] [fixture:
eventmodeling/comments/comment-line-rule-lines-not-joined-after-dot]

Between two parts of a statement on one line, this holds for two comments in a
row, before the `{` of a note, of a `data` block, and of inline data, and after
a type tag and empty data. A line comment right after the opening backquote of a
tag stays touching it. Before a `title` segment, only the side of the comment
after it stays as written: the side before it is as elsewhere.

[fixture: eventmodeling/comments/comment-two-in-a-row] [fixture:
eventmodeling/comments/comment-before-note-brace] [fixture:
eventmodeling/comments/comment-before-data-brace] [fixture:
eventmodeling/comments/comment-before-inline-data] [fixture:
eventmodeling/comments/comment-after-type-tag-line-end] [fixture:
eventmodeling/comments/line-comment-after-empty-typed-data] [fixture:
eventmodeling/comments/line-comment-after-opening-backquote] [fixture:
eventmodeling/comments/line-comment-after-opening-backquote-of-data] [fixture:
eventmodeling/comments/comment-before-title-after-name] [fixture:
eventmodeling/comments/comment-before-title-after-spaced-dot]

Where `style`, its `:`, and its `#` all stand inside a comment, a space outside
it changes nothing that the line rule reads, so the spaces are as elsewhere.
Where the line ends after a comment that follows a dot, whitespace before the
comment is one space.

[fixture: eventmodeling/comments/comment-holding-line-rule-marks] [fixture:
eventmodeling/comments/comment-after-dot-before-next-line]

A wide space, a U+2028, or a U+2029 before a comment becomes one space (none
between a dot, an opening backquote, or `[[` and a part on the same line),
except in the title, the accTitle, and the accDescr of the header line and of a
frame statement, where it belongs to the value and stays as written (see
[Title](#title)). Outside these values, the lexer of mermaid.js reads a wide
space before a comment as whitespace between units (see
[Native hidden forms and comments](../../spec/docs/diagrams/eventmodeling.md#native-hidden-forms-and-comments)).
A wide space is one of U+000B, U+000C, U+00A0, U+1680, U+2000 to U+200A, U+202F,
U+205F, U+3000, and U+FEFF; each of them has a row after a frame statement at
the end of the text, and a no-break space, U+3000, U+2028, and U+2029 have a row
at each of the other places: where a statement follows the comment, and after
the header line, a GWT header, a GWT item, a clause keyword, a data declaration,
a note declaration, an entity declaration, a data reference, an inline body, a
source reference, and the closing brace of a block. mermaid.js rejects U+0085,
U+180E, and U+200B before a comment after a frame statement at the end of the
text with a lexer error, so the parser rejects them there too. Outside these
values, after a frame statement, one space before `%%` shows an ordinary gap in
the text instead of an invisible U+2028 or U+2029, whether another statement
follows or the text ends.

[test: U+2028 before a `%%` comment after a statement of an eventmodeling
diagram]

When units split into separate lines, attach intervening inline comments to the
following unit, in the same direction as directives.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the comment
there, as Prettier prints `a(); /* c */ b();` as `a();` and, on the next line,
`/* c */ b();`. Keep marks, contents and block-comment continuation columns. The
whitespace at the start of the text of a comment and the runs of whitespace
inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written. The spaces and
tabs at the end of the line of a comment are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Native
`//` and `%%` run through LS/PS to physical LF. A `%%` comment line inside a
data block, a note, an `accDescr` block, a slash block comment or a hidden form
is part of that text. Its columns in a `data` block stay written except for the
block-body margin adjustment in [Data blocks](#data-blocks): in a `data` block
that a frame reads, changing the indentation of a column-one comment-looking
line changes the drawing in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
In a note, and in a `data` block that no frame reads, its column moves with the
lines around it (see [Data blocks](#data-blocks)); its columns in an `accDescr`
block move with the lines around it too (see
[Description blocks](#description-blocks)); its columns in a slash block comment
or a hidden form stay as written. Boundaries needed for metadata or a required
`title` take precedence: in `entity/*anchor*/title`, the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs, one space on each side of the comment (`entity /*anchor*/ title`), is
rejected in every version that counts, so the comment stays touching the `title`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Slash comments are not moved before the header, where detection would reject
them. A comment line before the header stands at column one. The first column
reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: eventmodeling/comments/comment-text-as-written] [test: an em space
before a `//` comment after a statement of an eventmodeling diagram] [test: a
sequence diagram keeps U+2029 before a comment that a statement follows as
written] [test: a sequence diagram puts a comment after U+2028 at the end of the
text on a line of its own] [test: a timeline keeps U+2029 before a comment after
its header that a statement follows as written] [test: a timeline puts a comment
after its header and U+2028 at the end of the text on a line of its own] [test:
a user journey keeps U+2029 before a comment after its header that a statement
follows as written] [test: a user journey puts a comment after its header and
U+2028 at the end of the text on a line of its own] [test: a user journey prints
a no-break space before a comment after its header as one space] [test: a
timeline prints U+3000 before a comment after its header as one space] [test: a
user journey prints a run before a comment after its title as one space] [test:
a timeline prints a run before a comment after its title as one space] [test: a
sequence diagram prints a run before a comment after its title as one space]
[fixture: eventmodeling/comments/inline-gap-run-and-touching] [fixture:
eventmodeling/comments/standalone-native-comments] [test: a no-break space
before a `%%` comment after a statement of an eventmodeling diagram] [test:
U+3000 before a `//` comment after a statement of an eventmodeling diagram]
[test: U+2028 before a slash comment after a statement of an eventmodeling
diagram] [test: U+2029 before a `%%` comment after a statement of an
eventmodeling diagram] [test: a no-break space before a comment that a statement
follows, after a statement of an eventmodeling diagram] [test: U+2028 before a
comment that a statement follows, after a statement of an eventmodeling diagram]
[test: U+2029 before a comment that a statement follows, after a statement of an
eventmodeling diagram] [test: U+3000 before a comment that a statement follows,
after a statement of an eventmodeling diagram] [test: U+000B before a comment
after a statement of an eventmodeling diagram] [test: U+000C before a comment
after a statement of an eventmodeling diagram] [test: U+1680 before a comment
after a statement of an eventmodeling diagram] [test: U+2000 before a comment
after a statement of an eventmodeling diagram] [test: U+2001 before a comment
after a statement of an eventmodeling diagram] [test: U+2002 before a comment
after a statement of an eventmodeling diagram] [test: U+2003 before a comment
after a statement of an eventmodeling diagram] [test: U+2004 before a comment
after a statement of an eventmodeling diagram] [test: U+2005 before a comment
after a statement of an eventmodeling diagram] [test: U+2006 before a comment
after a statement of an eventmodeling diagram] [test: U+2007 before a comment
after a statement of an eventmodeling diagram] [test: U+2008 before a comment
after a statement of an eventmodeling diagram] [test: U+2009 before a comment
after a statement of an eventmodeling diagram] [test: U+200A before a comment
after a statement of an eventmodeling diagram] [test: U+202F before a comment
after a statement of an eventmodeling diagram] [test: U+205F before a comment
after a statement of an eventmodeling diagram] [test: U+FEFF before a comment
after a statement of an eventmodeling diagram] [test: a no-break space before a
comment after an entity declaration of an eventmodeling diagram] [test: U+3000
before a comment after an entity declaration of an eventmodeling diagram] [test:
U+2028 before a comment after an entity declaration of an eventmodeling diagram]
[test: U+2029 before a comment after an entity declaration of an eventmodeling
diagram] [test: a no-break space before a comment after a clause keyword of an
eventmodeling diagram] [test: U+3000 before a comment after a clause keyword of
an eventmodeling diagram] [test: U+2028 before a comment after a clause keyword
of an eventmodeling diagram] [test: U+2029 before a comment after a clause
keyword of an eventmodeling diagram] [test: a no-break space before a comment
after the closing brace of a block of an eventmodeling diagram] [test: U+3000
before a comment after the closing brace of a block of an eventmodeling diagram]
[test: U+2028 before a comment after the closing brace of a block of an
eventmodeling diagram] [test: U+2029 before a comment after the closing brace of
a block of an eventmodeling diagram] [test: a no-break space before a comment
after the header of an eventmodeling diagram] [test: U+3000 before a comment
after the header of an eventmodeling diagram] [test: U+2028 before a comment
after the header of an eventmodeling diagram] [test: U+2029 before a comment
after the header of an eventmodeling diagram] [test: a no-break space before a
comment after a GWT header of an eventmodeling diagram] [test: U+3000 before a
comment after a GWT header of an eventmodeling diagram] [test: U+2028 before a
comment after a GWT header of an eventmodeling diagram] [test: U+2029 before a
comment after a GWT header of an eventmodeling diagram] [test: a no-break space
before a comment after a GWT item of an eventmodeling diagram] [test: U+3000
before a comment after a GWT item of an eventmodeling diagram] [test: U+2028
before a comment after a GWT item of an eventmodeling diagram] [test: U+2029
before a comment after a GWT item of an eventmodeling diagram] [test: a no-break
space before a comment after a data declaration of an eventmodeling diagram]
[test: U+3000 before a comment after a data declaration of an eventmodeling
diagram] [test: U+2028 before a comment after a data declaration of an
eventmodeling diagram] [test: U+2029 before a comment after a data declaration
of an eventmodeling diagram] [test: a no-break space before a comment after a
note declaration of an eventmodeling diagram] [test: U+3000 before a comment
after a note declaration of an eventmodeling diagram] [test: U+2028 before a
comment after a note declaration of an eventmodeling diagram] [test: U+2029
before a comment after a note declaration of an eventmodeling diagram] [test: a
no-break space before a comment after a data reference of an eventmodeling
diagram] [test: U+3000 before a comment after a data reference of an
eventmodeling diagram] [test: U+2028 before a comment after a data reference of
an eventmodeling diagram] [test: U+2029 before a comment after a data reference
of an eventmodeling diagram] [test: a no-break space before a comment after an
inline body of an eventmodeling diagram] [test: U+3000 before a comment after an
inline body of an eventmodeling diagram] [test: U+2028 before a comment after an
inline body of an eventmodeling diagram] [test: U+2029 before a comment after an
inline body of an eventmodeling diagram] [test: a no-break space before a
comment after a source reference of an eventmodeling diagram] [test: U+3000
before a comment after a source reference of an eventmodeling diagram] [test:
U+2028 before a comment after a source reference of an eventmodeling diagram]
[test: U+2029 before a comment after a source reference of an eventmodeling
diagram] [test: a no-break space before a comment after a message of a sequence
diagram] [test: U+3000 before a comment after a message of a sequence diagram]
[test: U+2028 before a comment that a statement follows, after a message of a
sequence diagram] [test: U+2029 before a comment at the end of the text, after a
message of a sequence diagram] [test: a no-break space before a comment after
the header of a timeline] [test: U+2028 before a comment that a statement
follows, after the header of a timeline] [test: U+2029 before a comment at the
end of the text, after the header of a timeline] [test: U+3000 before a comment
after the header of a user journey] [test: U+2028 before a comment that a
statement follows, after the header of a user journey] [test: U+2029 before a
comment at the end of the text, after the header of a user journey]

[fixture: eventmodeling/comments/inline-comments-keep-contact]

[fixture: eventmodeling/comments/native-percent-and-bare-percent]

[test: eventmodeling/comments/native-line-comment-ls-stays-content]

[fixture: eventmodeling/comments/slash-comment-before-title-identifier]

[fixture: eventmodeling/comments/do-not-move-slash-comment-before-header]

[fixture: eventmodeling/comments/comment-line-before-header-indented] [fixture:
eventmodeling/comments/comment-line-before-header-tab] [fixture:
eventmodeling/comments/comment-lines-before-header-several] [fixture:
eventmodeling/comments/comment-line-before-header-after-frontmatter]

[test: eventmodeling/comments/comment-after-ls-gap-ends-at-lf]

[fixture: eventmodeling/comments/comment-looking-line-inside-data-block-kept]

[fixture: eventmodeling/comments/comment-looking-line-inside-note-block]

[fixture:
eventmodeling/comments/comment-looking-line-inside-accdescr-block-kept]

[fixture: eventmodeling/comments/comment-line-inside-slash-block-comment-kept]

[fixture: eventmodeling/comments/comment-looking-line-inside-hidden-yaml-kept]

[corpus fixture: eventmodeling/comment-line-directive-in-data]

[corpus fixture: eventmodeling/comment-line-ignored-semicolon-in-data]

[corpus fixture: eventmodeling/comment-line-entity-in-data]

[corpus fixture: eventmodeling/comment-line-line-separator]

[corpus fixture: eventmodeling/comment-line-paragraph-separator]

[corpus fixture: eventmodeling/comment-line-directive]

[test: eventmodeling/comments/ps-native-line-comment-remains-owned]

[fixture: eventmodeling/comments/mixed-directive-order]

[fixture: eventmodeling/comments/split-statements-block]

[fixture: eventmodeling/comments/inline-percent-before-next-statement]

Input (escaped): `"eventmodeling\ntf 01 evt A /*c*/ tf 02 evt B\n"`.

Output
([comments/split-statements-block-output.mmd](../tests/fixtures/eventmodeling/comments/split-statements-block-output.mmd)):

```mmd
eventmodeling
tf 01 evt A
/*c*/ tf 02 evt B
```

### Default size branches

Eventmodeling differs from flowchart because its Db keeps comment lines, and
removes them when the source is longer than `maxTextSize`, 50000 UTF-16 code
units by default; agentflow has the same limit (see
[Default size branches](./agentflow.md#default-size-branches)). Measure after
the frontmatter, the whitespace-only lines that follow it and the directives are
removed, counting CRLF as one unit and a surrogate pair as two.

[fixture: default-size-branches/size-frontmatter-not-counted] [fixture:
default-size-branches/size-frontmatter-trivia-not-counted] [fixture:
default-size-branches/size-directive-not-counted] [fixture:
default-size-branches/size-utf16-surrogate]

At or above 50000 retain the complete diagram text and its ending. No spelling
is replaced in a text that stays as written, since a longer spelling would take
it across the limit: `tf 1` keeps its one digit where `tf 01` would carry the
text to 50000.

[fixture: default-size-branches/size-preserving-to-fallback-unsafe] [fixture:
default-size-branches/size-at-limit-indented-comment-looking-line] [fixture:
default-size-branches/size-below-planned-number-kept]

Below it apply ordinary layout only when the planned printed measurement also
stays strictly below 50000; otherwise retain the complete diagram and its
ending.

[fixture: default-size-branches/size-below-planned-crossing] [fixture:
default-size-branches/size-below-planned-crossing-indented-comment-looking-line]
[fixture:
default-size-branches/size-below-planned-fits-indented-comment-looking-line]

This keeps indentation or the final line break from moving the text across the
limit; where a data body that a frame reads has a comment line, moving the text
across the limit changes the drawing in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
At 50000 units, and at 49999, one of the versions that count draws different
text, structure and geometry when the first line of a data body whose later
lines, a comment line included, stand at least one space in is indented (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The boundary itself is covered by the corpus, also with CRLF, an inline
directive and frontmatter.

[corpus fixture: eventmodeling/comment-default-size-equal] [corpus fixture:
eventmodeling/comment-default-size-above] [corpus fixture:
eventmodeling/comment-default-size-equal-crlf] [corpus fixture:
eventmodeling/comment-default-size-above-crlf] [corpus fixture:
eventmodeling/comment-default-size-equal-inline-directive] [corpus fixture:
eventmodeling/comment-default-size-above-inline-directive] [corpus fixture:
eventmodeling/comment-default-size-equal-frontmatter] [corpus fixture:
eventmodeling/comment-default-size-above-frontmatter] [corpus fixture:
eventmodeling/frontmatter-extra-trivia-below] [corpus fixture:
eventmodeling/frontmatter-extra-trivia-boundary] [corpus fixture:
eventmodeling/frontmatter-extra-trivia-above] [corpus fixture:
eventmodeling/frontmatter-extra-whitespace-line-boundary]

### Global directives

Use the shared directive placement: on the same printed line place a directive
as under [Directives](./flowchart.md#directives). A closed directive that stands
on one line between the header and a statement, or between two statements, is
printed on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `tf 01 evt Alpha %%{wrap}%% rf 02 cmd Beta`, `%%{wrap}%%` is printed on a
line between `tf 01 evt Alpha` and `rf 02 cmd Beta`. A directive that is not
closed, or that stands with a comment, moves with the following unit: its right
boundary stays touching or separated, while its left contact is broken.

[fixture:
eventmodeling/global-directives/directive-follows-split-next-statement]

[fixture: eventmodeling/global-directives/split-with-unclosed-word-directive]
[fixture: eventmodeling/global-directives/directive-follows-split-next-gwt-item]
[fixture: eventmodeling/global-directives/directive-follows-split-clause]
[fixture: eventmodeling/global-directives/split-after-empty-description]

Keep content, order, multiline interiors, positions inside values and the
content of unfinished directives. Standalone starts align with the owning body.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a directive line
at the level of the lines around it, as Prettier prints every line inside a
block at one level, whatever it holds. Before a clause of a GWT, since the
clause is a part of the statement and no line inside a block,
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [journey](./journey.md#directives) puts a directive on a line of its
own at the level of the statement after it. Common boundaries retain the full
original gap instead of this ordinary spacing; a removed directive cannot
replace required whitespace.

[fixture: eventmodeling/global-directives/directive-lines-between-gwt-items]

A directive that is not closed takes the whitespace after its argument, line
breaks included, so the next line goes on its line, which is printed as written
(see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)),
also where the directive stands after the `}` of a description block over
several lines: `accDescr {alpha`, a line break, `beta} %%{wrap foo`, a line
break, and ` tf 23 evt End` stay as they are, with the whitespace before `tf`;
only whitespace at the end of a line after the word argument is left out.

[fixture:
eventmodeling/global-directives/description-block-end-line-with-unclosed-directive-kept]
[fixture: eventmodeling/global-directives/directive-same-line-contacts]

[fixture: eventmodeling/global-directives/directive-in-value-exact]

[fixture:
eventmodeling/global-directives/directive-creates-comment-mark-keep-source]

[fixture: eventmodeling/global-directives/unfinished-free-text-eof]

[fixture:
eventmodeling/global-directives/standalone-directive-before-normal-frame]

Input (escaped):
`"eventmodeling tf%%{wrap}%% 01 evt Alpha%%{wrap}%%->>%%{wrap}%%02"`.

Output
([global-directives/directive-same-line-contacts-output.mmd](../tests/fixtures/eventmodeling/global-directives/directive-same-line-contacts-output.mmd)):

```mmd
eventmodeling
tf %%{wrap}%% 01 evt Alpha %%{wrap}%% ->> %%{wrap}%% 02
```

### Semicolons

Keep every authored semicolon. The one exception is a `;` after a `}` that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) drops. A segment
that holds a kept `;` is formatted as anywhere else, except where formatting
could change which `;` the line rule ignores. The rule reads a segment from the
first `:` after `style` or `classDef` to the last `#` before its last kept `;`,
with no whitespace between the `:` and the `#` (see
[Semicolons](./flowchart.md#semicolons)), so the gaps and the padding inside
that stretch keep whether they hold whitespace, a run becoming one space, and
the rest of the segment follows the ordinary rules of this diagram. Text that no
part of the layout holds stays as written. A statement over several lines that
has a line break that the layout may join, one that no comment or directive
stands beside (one inside its data included) or one after a directive that ends
a line, and whose lines, joined with one space or with nothing, could change
which `;` the line rule ignores, keeps the text of each segment, up to its last
kept `;`, as written; any other statement over several lines is formatted like
one on a single line, so that in `tf 01 evt /*style:*/` with `/*#x;*/ Alpha` on
the next line, whose line break the comments keep, the second line stands one
level deeper. A `;` that the line rule ignores is removed by mermaid.js, so the
tokens on both sides of it are one token where they touch: the gap after it
keeps whether it holds whitespace, and `/*style:#x*/;title` stays as it is,
since `/*style:#x*/ title` is rejected.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/ignored-semicolon-touches-next-atom] [fixture:
semicolons/no-stretch-formatted] [fixture:
semicolons/protected-gwt-title-hidden-gap-remains-zero] [fixture:
long-lines/later-line-after-a-comment-holding-the-semicolon-indented] [fixture:
long-lines/later-line-written-deeper-holding-a-semicolon-indented] [fixture:
long-lines/later-line-after-a-semicolon-comment-line-indented] [fixture:
long-lines/later-line-of-a-joinable-semicolon-statement-kept]

A description block that holds a `;` has the form of
[Description blocks](#description-blocks). The first protected body line aligns
with its body; contents and later columns remain authored. A `title` that
follows `eventmodeling gwt 01 given evt %%{{native}}%%` and a line break stays
at column one, since every version of mermaid.js that counts rejects it indented
by two spaces (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Required identifier and common-value padding takes precedence over structural
indentation. The leading space of ` accDescr: style:#x;` after
`eventmodeling data D {`, `x` and `}` stays, since every version of mermaid.js
that counts rejects the line without that space (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This grammar has no grammatical semicolon, so `verbatimStyleLines` is false: a
`style` or `classDef` word alone does not freeze the whole line.

A line that holds a `;` outside closed directives that stays is broken between
its statements, except where
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) keeps them
together: `tf 01 evt Alpha "style:#x" ;rf 02 cmd Beta` is printed on two lines,
with the `;` at the end of the first, and `accDescr {x`, a line break, and
`y;} tf 17 evt End` are printed with `tf 17 evt End` on a line of its own. For a
`;` inside a closed directive, see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-).

[fixture:
eventmodeling/semicolons/description-block-end-line-splits-next-statement]
[fixture:
eventmodeling/semicolons/dropped-ignored-semicolon-after-inline-data-splits-line]
[fixture: eventmodeling/semicolons/native-gwt-value]

[fixture: eventmodeling/semicolons/native-frame-value]

[fixture: eventmodeling/semicolons/selected-external-semicolon-preserved]

[fixture: eventmodeling/semicolons/semicolon-inside-inline-data-protected]

[fixture: eventmodeling/semicolons/two-semicolons-removing-selected-changes-db]

[fixture: eventmodeling/semicolons/no-grammar-semicolon-style-word-line-formats]

[fixture: eventmodeling/semicolons/gwt-block-comment-semicolon-split]

[fixture: eventmodeling/semicolons/metadata-across-selected-semicolon-gap-exact]

[fixture: eventmodeling/semicolons/selected-semicolon-exposes-native-lf]

[fixture: eventmodeling/semicolons/classdef-trigger-inline-unchanged]

[fixture:
eventmodeling/semicolons/protected-metadata-prefix-is-value-whitespace]

[fixture: eventmodeling/semicolons/protected-gwt-title-hidden-gap-remains-zero]

[fixture: eventmodeling/semicolons/prefix-crosses-clause-header]

[fixture: eventmodeling/semicolons/two-hidden-clause-prefixes]

Input (escaped): `"eventmodeling tf 01 evt Alpha \"style:#x\" ;rf 02 cmd Beta"`.

Output
([semicolons/selected-external-semicolon-preserved-output.mmd](../tests/fixtures/eventmodeling/semicolons/selected-external-semicolon-preserved-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha "style:#x";
rf 02 cmd Beta
```

### Blank lines

Keep at most one ordinary ASCII blank line between statements or items and
remove ordinary blanks at document/body edges.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it for empty
lines and lines of spaces and tabs: Prettier prints a run of empty lines as one
and drops the empty lines at the start and the end of a file or of a block in
code, and [flowchart](./flowchart.md#blank-lines),
[sequence](./sequence.md#blank-lines), [gantt](./gantt.md#blank-lines), and
[journey](./journey.md#blank-lines) print a run of empty lines as one empty line
and drop the empty lines at the start and the end of the body. Whitespace-only
ordinary lines become empty; data interiors follow [Data blocks](#data-blocks).
A description block follows [Description blocks](#description-blocks). Hidden
and directive interiors, retained prefixes and common consumed-LF boundaries
remain as written. A directive whose lines after the first start with `*` is the
exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: eventmodeling/blank-lines/ordinary-blanks-bounded]

[fixture: eventmodeling/blank-lines/gwt-blanks-bounded]

[fixture: eventmodeling/blank-lines/block-blank-contents-retained]

[fixture:
eventmodeling/blank-lines/hidden-spare-blank-before-normal-frame-collapse]

[fixture:
eventmodeling/blank-lines/description-empty-ends-same-line-common-no-split]

Input (escaped):
`"\n\neventmodeling\n\n\ntf 01 evt Alpha\n\n \t\n\nrf 02 cmd Beta\n\n"`.

Output
([blank-lines/ordinary-blanks-bounded-output.mmd](../tests/fixtures/eventmodeling/blank-lines/ordinary-blanks-bounded-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha

rf 02 cmd Beta
```

### Trailing whitespace

Remove only harmless exterior ASCII padding after the header or structural
components. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it
for spaces and tabs: Prettier prints no whitespace at the end of a line in
JavaScript, CSS, and YAML, and
[requirement](./requirement.md#whitespace-between-tokens) and
[radar](./radar.md#trailing-whitespace) drop the whitespace at the end of a
line. Decide by ownership rather than trimming every physical line. Keep
metadata values and prefixes, the interiors of the `data` blocks that a frame
reads apart from the permitted margin adjustment, directive tails, hidden/data
closing boundaries and protected stretches; comments follow
[Comments](#comments).

[fixture: eventmodeling/trailing-whitespace/harmless-trailing-structure]

[fixture:
eventmodeling/trailing-whitespace/metadata-trailing-whitespace-retained]

[fixture:
eventmodeling/trailing-whitespace/metadata-trailing-whitespace-removal-changes]

Input (escaped): `"eventmodeling \t\ntf 01 evt Alpha \t\nentity Shop.Buy \t"`.

Output
([trailing-whitespace/harmless-trailing-structure-output.mmd](../tests/fixtures/eventmodeling/trailing-whitespace/harmless-trailing-structure-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
entity Shop.Buy
```

### Long lines

Do not wrap by `printWidth`. Ordinary whitespace-only component newlines follow
their spacing rules, while trivia continuations retain structural depth. A line
break next to a comment or a directive stays, except a line break after a
directive that ends a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
The later lines of a statement and the comment or directive lines between them
stand one level deeper than the statement, and the `}` that closes a block whose
`{` stands on a later line stands at the level of the statement.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
column of the later lines: at the column of the statement, such a line reads as
a statement of its own, while mermaid.js reads it as a part of the statement
above. The eventmodeling form of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts this closing `}`
at column one, at the level of its statement, since an indented `data` or `note`
closer is rejected (see [Data blocks](#data-blocks)). A later line that another
rule keeps as written does not move:

- a line inside a value or a hidden form, whose contents stay as said below;
- the line after a hidden form, whose line break and indentation stay (see
  [Hidden forms](#hidden-forms)), but for a line that starts a GWT clause or
  item, which moves to the decided GWT layout, also after a directive, and any
  other line that a `%%{{x}}%%` inside a statement ends, which is joined with
  one space;
- a line inside a directive over several lines (see
  [Global directives](#global-directives));
- the lines of a statement with a directive that is not closed and takes the
  line break after its argument, and the line that it joins to the statement:
  the joined line is printed as written, with the statement on it (see
  [Global directives](#global-directives));
- a line that a block comment goes on to (see [Comments](#comments));
- the lines of a statement with a `;` that the line rule ignores, where a U+2028
  or U+2029 follows that `;` on its line, or where only whitespace or directives
  stand between that `;` and another `;` before it: such a statement is printed
  as written (see
  [A line that a `;` ends](./compatibility.md#a-line-that-a--ends));
- a line that holds a `;` before any U+2028 or U+2029 on it, in a statement
  whose segments [Semicolons](#semicolons) keeps as written, up to their last
  kept `;`.

Only GWT's decided clause/item layout adds structural splits. Values, hidden
forms, metadata and protected boundaries retain their contents, apart from the
limited block-body margin in [Data blocks](#data-blocks), the form that it gives
a body that draws nothing, the whitespace of
[Description blocks](#description-blocks), the runs that [Title](#title) gives a
`title` or `accDescr:` line, and the space before an `accTitle` or an `accDescr`
after the header or a description block on its line that
[Accessibility lines](#accessibility-lines) gives. Avoiding width-dependent
choices keeps those lexical boundaries explicit and never inserts a forbidden LF
into inline data.

[fixture: eventmodeling/long-lines/long-structural-line-no-wrap] [fixture:
eventmodeling/long-lines/break-next-to-comment] [fixture:
eventmodeling/long-lines/break-next-to-directive] [fixture:
eventmodeling/long-lines/break-next-to-percent-comment] [fixture:
eventmodeling/comments/block-opener-on-a-later-line-after-a-comment-line]

[fixture: eventmodeling/description-blocks/description-opener-newlines-joined]
[fixture: eventmodeling/hidden-forms/hidden-frame-required-gaps] [fixture:
eventmodeling/hidden-forms/header-inline-gwt-item-directive] [fixture:
eventmodeling/hidden-forms/hidden-optional-owners] [fixture:
eventmodeling/hidden-forms/gwt-required-source-and-given-hidden-gaps] [fixture:
eventmodeling/hidden-forms/hidden-gwt-clause-item-owners] [fixture:
eventmodeling/declarations-and-notes/entity-slash-comment-over-lines] [fixture:
eventmodeling/long-lines/later-line-of-a-joinable-semicolon-statement-kept]
[fixture:
eventmodeling/long-lines/later-line-after-a-directive-of-a-semicolon-statement-kept]
[test: a later line after a `%%` comment after U+2028 inside a statement of an
eventmodeling diagram stands one level deeper] [test: a later line after a
comment, before U+2028, in an eventmodeling statement with `style:` and a `;` on
lines of their own stands one level deeper] [fixture:
eventmodeling/declarations-and-notes/header-inline-multiline-directive]
[fixture:
eventmodeling/global-directives/description-block-end-line-with-unclosed-directive-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-an-unclosed-directive-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-a-closed-directive-deeper]
[fixture:
eventmodeling/long-lines/later-lines-before-an-unclosed-directive-and-a-semicolon-deeper]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-adjacent-semicolons-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-spaced-semicolons-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-a-directive-between-semicolons-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-semicolons-apart-deeper]
[test: a line of an eventmodeling statement that joining could change, before
U+2028, stays where it is written] [test: an eventmodeling statement with a `;`
that the line rule ignores and U+2028 after it is printed as written] [test: an
eventmodeling statement with a `;` that the line rule ignores and U+2029 after
it is printed as written] [test: a later line after a comment, whose `;` comes
before U+2028, stands one level deeper in an eventmodeling statement] [test: a
later line after a comment, whose `;` comes before U+2029, stands one level
deeper in an eventmodeling statement]

[fixture: eventmodeling/long-lines/safe-structural-wrapping-alternate]

[fixture: eventmodeling/long-lines/inline-value-wrapping-rejects]

Input (escaped):
`"eventmodeling tf 001 evt VeryLongNamespace.VeryLongEventName ->> 002 ->> 003 ->> 004 [[LongDataName]] \u0060text\u0060 {a very long authored payload}"`.

Output
([long-lines/long-structural-line-no-wrap-output.mmd](../tests/fixtures/eventmodeling/long-lines/long-structural-line-no-wrap-output.mmd)):

```mmd
eventmodeling
tf 01 evt VeryLongNamespace.VeryLongEventName ->> 02 ->> 03 ->> 04 [[LongDataName]] `text` {a very long authored payload}
```

### Quotes

The printer neither adds nor removes quotes. A name has no form in quotes:
`tf 01 evt "Alpha"` is rejected in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A quote in the body of the data of a frame, in braces on the line or in a block
of a `data` declaration, stays because removing it changes the drawing; quotes
in a title stay as written, since mermaid.js reads a title to the end of its
line, so they are characters of the title, which
[rule 3](./printed-form.md#3-a-spelling) keeps as written, and quotes in an
accessibility value stay because removing them changes the accessible text.

[fixture: quotes/quotes-as-written]

Input
([quotes/quotes-as-written-input.mmd](../tests/fixtures/eventmodeling/quotes/quotes-as-written-input.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha {"x"}
tf 02 evt Beta {x}
tf 03 evt Gamma [[D]]
data D {
  "y"
}
```

Output
([quotes/quotes-as-written-output.mmd](../tests/fixtures/eventmodeling/quotes/quotes-as-written-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha {"x"}
tf 02 evt Beta {x}
tf 03 evt Gamma [[D]]
data D {
  "y"
}
```

### Frontmatter yaml

Use the shared YAML formatter only for safe real leading frontmatter. Malformed
YAML, HTML quote hazards and bodies that would create a fence stay written under
the existing guards. The `---` lines are printed without the spaces and tabs at
their ends, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the end of a line and as Prettier prints the front matter of Markdown and CSS.
YAML nesting uses a positive minimum indentation even at width zero, for the
reason that [Frontmatter](./compatibility.md#frontmatter) gives. If
textBeforeHeader is present, retain the prefix through the header, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives: promoting native YAML or DIRECTIVE into real frontmatter/configuration
can change acceptance.

[fixture: eventmodeling/frontmatter-yaml/safe-real-yaml]

[fixture: eventmodeling/frontmatter-yaml/positive-minimum-yaml-indent]

[fixture: eventmodeling/frontmatter-yaml/retained-prefix-whole]

[fixture: eventmodeling/frontmatter-yaml/real-plus-retained-plus-second-scan]

[fixture: eventmodeling/frontmatter-yaml/html-frontmatter-guard-unchanged]

[fixture: eventmodeling/frontmatter-yaml/delimiter-padding]

[fixture: eventmodeling/frontmatter-yaml/indented-fences]

Input (escaped):
`"---\ntitle: 'YamlTitle'\nconfig: {eventmodeling: {padding: 12}}\n---\neventmodeling tf 01 evt Alpha"`.

Output
([frontmatter-yaml/safe-real-yaml-output.mmd](../tests/fixtures/eventmodeling/frontmatter-yaml/safe-real-yaml-output.mmd)):

```mmd
---
title: "YamlTitle"
config: { eventmodeling: { padding: 12 } }
---
eventmodeling
tf 01 evt Alpha
```

### Line terminators and unicode

Follow the shared host policy: read CR and CRLF as LF and write the configured
`endOfLine`, including inside values and hidden forms. Prettier converts them
before the plugin reads the text, and mermaid.js reads `\r\n` and a lone `\r` as
line breaks as it reads `\n`, so the Db does not change (see
[Line endings](./compatibility.md#line-endings)). Normalize ordinary native
Unicode gaps through their component rules. Preserve LS/PS in common values and
line comments. After the `}` of a data block they are left out as spaces and
tabs are (see [Data boundaries](#data-boundaries)). Unicode value edges are not
trimmed. A no-break space (U+00A0) at the end of the `accTitle:` line of an
eventmodeling diagram stays as written: replacing it with a space, or leaving it
out, changes the accessible name of the figure in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Prettier's leading-BOM handling keeps its existing limitation.

[test:
eventmodeling/line-terminators-and-unicode/cr-block-and-description-to-lf]
[test: eventmodeling: a no-break space at the end of an accTitle line]

[test: eventmodeling/line-terminators-and-unicode/crlf-block-and-common-to-lf]

[test: eventmodeling/line-terminators-and-unicode/configured-crlf-output]

[test: eventmodeling/line-terminators-and-unicode/configured-cr-output-hidden]

[test:
eventmodeling/line-terminators-and-unicode/ls-ps-native-whitespace-safe-ordinary-components]

[test: eventmodeling/line-terminators-and-unicode/ls-ps-description-value-kept]

[test:
eventmodeling/line-terminators-and-unicode/block-ls-boundary-becomes-line-feed]

[test: eventmodeling/line-terminators-and-unicode/common-unicode-edges-kept]

[test: eventmodeling/line-terminators-and-unicode/leading-bom-host]

[corpus fixture: eventmodeling/lex-block-close-ps-boundary]

[corpus fixture: eventmodeling/line-inline-ls]

[corpus fixture: eventmodeling/line-inline-ps]

### Source order

Retain every occurrence in source order, including unused model entities/data,
notes, GWT, type tags, repeated sources, later same-name data, overwritten
common forms and inline data alongside a reference. Only their decided layout
changes, including the permitted block-body margins. Occurrences are not
deduplicated even where the comparison Db stays equal, and reordering data can
change the first lookup.

[fixture: eventmodeling/source-order/all-occurrences-retained]

[fixture:
eventmodeling/source-order/deduplicating-source-db-equal-but-not-permitted]

[fixture:
eventmodeling/source-order/reordering-duplicate-data-changes-first-lookup]

[fixture:
eventmodeling/source-order/unread-model-note-gwt-retained-not-raw-line-lock]

[fixture: eventmodeling/title/overwritten-occurrences]

[corpus fixture: eventmodeling/common-repeat-empty]

[corpus fixture: eventmodeling/common-description-repeat]

Input (escaped):
`"eventmodeling entity Shop.Alpha entity Shop.Alpha note 99 {\nunused\n}\ngwt 99 given evt Alpha then cmd Beta tf 01 evt Alpha ->> 02 ->> 02 [[D]] {unused} data D {\nfirst\n}\ndata D {\nsecond\n}\ndata Unused {\nx\n}\n"`.

Output
([source-order/all-occurrences-retained-output.mmd](../tests/fixtures/eventmodeling/source-order/all-occurrences-retained-output.mmd)):

```mmd
eventmodeling
entity Shop.Alpha
entity Shop.Alpha
note 99 {
  unused
}
gwt 99
  given
    evt Alpha
  then
    cmd Beta
tf 01 evt Alpha ->> 02 ->> 02 [[D]] {unused}
data D {
  first
}
data D {
  second
}
data Unused {
  x
}
```

### Final newline

End ordinary accepted text with one configured newline, removing ordinary
terminal blank runs. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives it: Prettier ends a file with one line break and no blank line after the
last line in JavaScript, CSS, and YAML, and [pie](./pie.md#final-newline),
[packet](./packet.md#final-newline), and [kanban](./kanban.md#final-newline) end
the text with one line break and drop the empty lines before it. mermaid.js
appends a LF to the text before it reads it (see
[End of text](../../spec/docs/common.md#end-of-text)), so the final LF is a
character that it already reads. Protected source retains its lexical endings,
the spaces and tabs after the closer of a data block are left out (see
[Data boundaries](#data-boundaries)), and one line break ends the text after a
directive that is not closed too. This shares the file-ending policy.

[fixture: eventmodeling/final-newline/final-common-line-newline] [fixture:
eventmodeling/final-newline/final-blank-run-removed]

[fixture: eventmodeling/final-newline/final-native-comment-newline]

[fixture: eventmodeling/final-newline/final-hidden-closer-padding-dropped]

[fixture: eventmodeling/final-newline/final-block-padding-dropped]

[fixture: eventmodeling/final-newline/hidden-eof-with-no-lf-gets-lf]

Input (escaped): `"eventmodeling accDescr: D"`.

Output
([final-newline/final-common-line-newline-output.mmd](../tests/fixtures/eventmodeling/final-newline/final-common-line-newline-output.mmd)):

```mmd
eventmodeling accDescr: D
```

### Specified readings

Follow the five existing divergences: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque and c4-keyword-anywhere. Add no divergence and do not
repair atomic cuts in rejected inputs. Raw rejection supplies no raw Db;
comparisons use the recorded specified reading where needed. Rejected files
report syntax errors without being rewritten, and rejected Markdown payloads are
left to the host.

[corpus fixture: eventmodeling/directive-arrow-inside]

[corpus fixture: eventmodeling/lex-semicolon-frame-id-inside]

[corpus fixture: eventmodeling/div-html-frontmatter-value]

[corpus fixture: eventmodeling/div-frontmatter-invalid]

[corpus fixture: eventmodeling/c4-container-data]

### Markdown fences

Use the shared embedding path for dedented top-level, list and quote payloads,
with the same options, retained prefixes and common padding, so that the blank
lines at the end of a payload go as at the end of a file (see
[Final newline](#final-newline)), as Prettier formats the code of a fence of any
other language that it knows. The host strips trailing embedded newlines and
padding on the final code line, so final retained padding lacks the standalone
guarantee. Rejected payloads use Prettier's ordinary code handling.

[test: eventmodeling Markdown: top-level]

[test: eventmodeling Markdown: data-declaration]

[test: eventmodeling Markdown: list]

[test: eventmodeling Markdown: quote]

[test: eventmodeling Markdown: zero]

[test: eventmodeling Markdown: tabs]

[test: eventmodeling Markdown: metadata]

[test: eventmodeling Markdown: hidden-boundary]

[test: eventmodeling Markdown: prefix]

[test: eventmodeling Markdown: frontmatter]

[test: eventmodeling Markdown: final-hidden-padding]

[test: eventmodeling Markdown: rejected]
