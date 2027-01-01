# Usecase formatting rules

Japanese version: [usecase.ja.md](./usecase.ja.md)

These rules format `usecase-beta` from its written
[syntax tree](../../spec/docs/ast/usecase.md), following the
[usecase specification](../../spec/docs/diagrams/usecase.md). Each rule explains
its choice, links shared rules with their reasons, and cites the fixtures that
are written from its sentences. Inputs use escaped JSON strings; each output
block copies one fixture. Unicode/control/CR cases are escaped in
`usecase-cases.ts`.

HWS means ASCII horizontal whitespace: U+0020 SPACE and U+0009 TAB. LS means
U+2028 LINE SEPARATOR; PS means U+2029 PARAGRAPH SEPARATOR.

Formatting follows the shared failure path: standalone parser failures report
`SyntaxError`, and rejected Markdown payloads are declined to their host.
Headers, semicolon-separated statements, aliases, chains, nested boundaries,
unresolved notes, native validation and unclosed strings are never repaired. In
particular, usecase rejects unclosed single-quoted strings, including native
metadata; the EOF rule for class backquoted names does not apply.

[corpus fixture: usecase/header-uppercase] [corpus fixture:
usecase/gram-two-statements-line] [corpus fixture: usecase/gram-entity-as-alias]
[corpus fixture: usecase/gram-arrow-chain] [corpus fixture:
usecase/gram-boundary-nested] [corpus fixture: usecase/gram-note-unresolved]
[corpus fixture: usecase/gram-metadata-unknown-key] [corpus fixture:
usecase/lex-plain-unclosed] [corpus fixture:
usecase/lex-native-single-quote-comment-region-lf]

Accepted divergences use the specified reading under
[Compatibility](./compatibility.md#usecase-native-syntax-and-authored-values).
The six existing identifiers are `directive-as-token-boundary`,
`ignored-semicolon-as-token-boundary`, `html-tag-in-frontmatter`,
`embedded-data-opaque`, `c4-keyword-anywhere` and
`bare-percent-line-before-header`; they do not make every `div-` input accepted.
All corpus inputs run through the shared format/corpus test families, including
rejections and the marked cases. A raw rejection provides no raw Db.

[corpus fixture: usecase/div-directive-in-id] [corpus fixture:
usecase/div-semicolon-identifier-selected] [corpus fixture:
usecase/div-html-frontmatter-acc-title-db] [corpus fixture:
usecase/div-gram-json-unquoted-key] [corpus fixture:
usecase/div-detect-c4-label] [corpus fixture:
usecase/div-comment-preheader-bare]

## Rules

### Header

Put exact lower-case `usecase-beta` at column one and place the body below it,
so the diagram starts visibly. Exterior ASCII spaces/tabs disappear; direction
remains a separate statement. Trailing ASCII spaces and tabs disappear under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) because they are at
the end of the header line. A header alone is accepted and gains the ordinary
final newline; case, stable-header and inline-body failures follow the shared
failure path. Leading comments and directives follow their rules below.

[fixture: header/header-column] [fixture: header/leading-trivia-empty] [corpus
fixture: usecase/spec-usecase-parser-7ae00acb]

Input (escaped): `" \tusecase-beta  \nA"`

Output
([header/header-column-output.mmd](../tests/fixtures/usecase/header/header-column-output.mmd)):

```mmd
usecase-beta
  A
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts statements one
configured step below the header, as Prettier prints the lines inside a block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts boundary
declarations one configured step deeper than the boundary opener and `end` at
the level of its opener, as Prettier prints the lines inside a block.

[fixture: system-boundaries/boundary-header-comment-empty]

A step follows `tabWidth` and `useTabs`, two spaces by default or one tab per
level. Indentation does not determine usecase syntax, so `tabWidth: 0` stays
zero; accessibility remains accessibility at column zero and after ASCII
whitespace. YAML retains the shared minimum of one, since a block scalar whose
text stands at column zero is rejected, and a nested `config` value at column
zero is drawn differently (see [Frontmatter](./compatibility.md#frontmatter)).
Value and directive continuation columns stay authored; eligible JSON margins
follow [JSON tables](#json-tables). A directive whose lines after the first
start with `*` is the exception: the spaces at the start of those lines change,
as [Directives](./flowchart.md#directives) says.

[fixture: native-metadata/metadata-key-multiline-directive] [fixture:
native-metadata/metadata-scalar-multiline-directive] [fixture:
classes-and-styles/css-name-multiline-directive] [fixture:
json-tables/json-prefix-id-at-multiline-directive] [fixture:
indentation/indent-depth] [fixture: indentation/indent-four] [fixture:
indentation/indent-tabs] [fixture: indentation/indent-zero] [fixture:
indentation/indent-zero-a11y] [fixture: indentation/indent-zero-tabs] [fixture:
indentation/boundary-comments-before-end] [fixture:
indentation/zero-tabs-boundary] [fixture: indentation/value-and-json-columns]
[fixture: frontmatter-yaml/frontmatter-zero-scalar] [fixture:
frontmatter-yaml/frontmatter-zero]

Input (escaped):
`"usecase-beta\nsystemBoundary Portal\nactor User\nTask(Work)\nend\nUser-->Task"`

Output
([indentation/indent-depth-output.mmd](../tests/fixtures/usecase/indentation/indent-depth-output.mmd)):

```mmd
usecase-beta
  systemBoundary Portal
    actor User
    Task("Work")
  end
  User --> Task
```

### Statements and semicolons

Each native statement keeps its required physical grammar line; semicolons never
separate statements, and actor lists use commas. Except for
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement),
keep semicolons as written. A segment that holds a kept `;` is formatted as
anywhere else, except where formatting could change which `;` the line rule
ignores. The rule reads a segment from the first `:` after `style` or `classDef`
to the last `#` before its last kept `;`, with no whitespace between the `:` and
the `#` (see [Semicolons](./flowchart.md#semicolons)), so the gaps and the
padding inside that stretch keep whether they hold whitespace, a run becoming
one space, and the rest of the segment follows the ordinary rules of this
diagram. Text that no part of the layout holds stays as written. An
accessibility statement over several lines whose lines, joined with one space or
with nothing, could change which `;` the line rule ignores keeps the text of
each segment, up to its last kept `;`, as written. Every other statement over
several lines keeps the line breaks inside its strings, between the properties
of its metadata, and, where [Native metadata](#native-metadata) says so, in a
block that holds only directives. The line rule reads each of those lines on its
own, and the statement is formatted like one on a single line.

[fixture: statements-and-semicolons/stretch-kept-rest-formatted] [fixture:
statements-and-semicolons/no-stretch-formatted] [fixture:
statements-and-semicolons/multiline-string-segments-kept] [fixture:
json-tables/kept-body-line] [fixture:
native-metadata/metadata-selected-semicolon-between-properties] [fixture:
stereotypes/padding-removed-after-string-over-lines] [fixture:
stereotypes/padding-removed-after-metadata-over-lines] [test: usecase: U+2029
removed after a string over two lines] [test: usecase: U+2029 in the padding of
a stereotype after metadata over lines] [fixture:
direction-and-accessibility/block-trailing-semicolon]

Both textual passes, colon/hash separation, Unicode segment boundaries and an
open directive's semicolon stop keep their reading.

[fixture: statements-and-semicolons/statements-lines] [fixture:
statements-and-semicolons/semicolon-label-content] [fixture:
statements-and-semicolons/semicolon-selected-boundary] [fixture:
statements-and-semicolons/semicolon-selected-retarget-kept] [fixture:
statements-and-semicolons/safe-suffix-after-kept-value] [fixture:
statements-and-semicolons/selected-directive-prefix]

Input (escaped): `"usecase-beta\n actor  Reader\nRead(Inspect)\nReader-->Read"`

Output
([statements-and-semicolons/statements-lines-output.mmd](../tests/fixtures/usecase/statements-and-semicolons/statements-lines-output.mmd)):

```mmd
usecase-beta
  actor Reader
  Read("Inspect")
  Reader --> Read
```

### Declarations

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs after `actor`, as Prettier prints `return  x` as `return x;`.
Reuse [ER's compact entity layout](./er.md#entities) for tight id/shape
delimiters, no exterior ASCII label padding, and comma-space between actor
items, which shows the separate actor occurrences that one `actor` keyword
introduces. Metadata/class suffixes are printed tight. The `@{` of metadata
touches what stands before it:
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) takes
the form of a flowchart, whose `@{` touches its node since mermaid.js rejects
`A @{` (see
[Whitespace between tokens](./flowchart.md#whitespace-between-tokens)). A class
after `:::` is a part of how the statement names one thing
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). Stereotype
spacing follows [its class-based rule](#stereotypes). Keep explicit ids,
ellipse/rectangle spelling, markdown labels, suffix order and every
declaration/reference occurrence; a name and a label are printed in the form
that the examples use (see [Quotes](#quotes)). Parentheses and square brackets
keep a use case's shape because exchanging them changes the drawing, with either
layout. Suffixes stay in the order required by the native grammar: metadata,
stereotype, then classes for an actor or use case, and metadata then classes for
a boundary. mermaid.js rejects metadata placed after a stereotype or classes.
Generated ids and resolved actor endpoints never replace authored nodes;
boundary metadata forms remain declarations while top-level forms remain
updates. This shows written syntax without inventing aliases or geometry.

[corpus fixture: usecase/gram-label-padding] [corpus fixture:
usecase/gram-note-empty] [corpus fixture:
usecase/gram-actor-suffix-metadata-after-stereotype] [corpus fixture:
usecase/gram-entity-class-before-metadata]

[fixture: declarations/actor-list] [fixture: declarations/entity-shapes]
[fixture: declarations/suffixes] [fixture: declarations/generated-name]
[fixture: declarations/shape-change-kept] [fixture:
declarations/reference-not-redeclared] [fixture:
declarations/actor-source-occurrence]

Input (escaped):
`"usecase-beta\nactor  User ( Person ) , Clerk('Desk') , \"Guest\""`

Output
([declarations/actor-list-output.mmd](../tests/fixtures/usecase/declarations/actor-list-output.mmd)):

```mmd
usecase-beta
  actor User("Person"), Clerk("Desk"), Guest
```

### Labels

A markdown label keeps its kind, since markdown changes the label type, and
every label keeps its interior characters, including empty quoted values. An
empty markdown label (`"``"`) is drawn differently from an empty quoted one by
every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The quotes of an empty parenthesized label (`A("")`) stay because the pinned
mermaid.js rejects `A()`.

[fixture: labels/label-empty-quotes]

No-break spaces at a label's ends stay as written because removing them changes
the SVG, with either layout; literal backslashes, entities and HTML stay as
written because removing the backslashes, decoding the entities or stripping the
HTML changes the drawing, with either layout. The SVG differs in every version
that counts for a label with no-break spaces at its ends compared with the same
label without them; the drawing differs in every version that counts for a label
with two literal backslashes, `A("a &amp; b")`, and `A("<b>x</b>")`, compared
with the same label without the backslashes, with the entity decoded, and with
the HTML stripped (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The padding inside the backquotes of a markdown label stays as written; removing
four spaces or a tab before the text, or replacing a no-break space before or
after it with a space, changes the label text in the SVG in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A plain label is printed in the form that the examples use (see
[Quotes](#quotes)). Only exterior ASCII HWS outside a bare label's contributing
units is trimmed. Internal gaps, Unicode padding, backslashes, entities and HTML
stay. The run in `A(unquoted  words)` stays in the printed form
`A("unquoted  words")`, and so do the run in a label between quotes and the
padding inside its quotes: every version that counts for a use case diagram
draws a long label with them otherwise than without them (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A string between `'` is printed between `"`, unless its text holds a `'`, a `"`,
a line break, U+2028, U+2029, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. A string also stays between `'` where mermaid.js
would read the added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). A string that holds
a `"` stays between `'`, since every version of mermaid.js that counts rejects
`B("a"b")` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: usecase/lex-actor-label-unicode-padding] [corpus fixture:
usecase/lex-plain-backslash] [corpus fixture: usecase/entity-all-texts] [corpus
fixture: usecase/html-all-texts]

[fixture: labels/single-quote-sensitive-kept] [fixture:
labels/label-quote-kinds] [fixture: labels/long-label-run-kept]

A plain label whose text ends with a U+2028 or U+2029, and that a comment
follows with only whitespace, line breaks, and directives between, is not put in
quotes: the character starts the comment (see
[Comment lines](../../spec/docs/common.md#comment-lines)), the closing quote
would stand between them, the `%%` would be text of the label, and every version
that counts rejects it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The same holds for a text that stands before such a character: no quotes are put
around it. The same label with no comment after it is put in quotes as any label
with that character is.

[test: usecase: U+2028 alone in the parentheses of an actor label, before a
comment] [test: usecase: U+2028 alone in the parentheses of an entity label,
before a comment] [test: usecase: U+2029 alone in the parentheses of an entity
label, before a comment] [test: usecase: U+2028 after a letter in the
parentheses of an entity label, before a comment] [test: usecase: U+2028 alone
as a note text, before a comment] [test: usecase: U+2028 alone as an edge label,
before a comment] [test: usecase: U+2028 alone in the parentheses of a boundary
title, before a comment] [test: usecase: U+2028 alone in the brackets of a
boundary title, before a comment] [test: usecase: U+2028 alone in the
parentheses of an entity label, at the end of its line] [test: usecase: U+2028,
a space, and a comment after a label text] [test: usecase: U+2028, a tab, and a
comment after a label text] [test: usecase: U+2028, a directive, a space, and a
comment after a label text] [test: usecase: U+2028, a directive, and a comment
after a label text] [test: usecase: U+2028, a line feed, and a comment after a
label text] [test: usecase: U+2029, a directive, and a comment after a label
text] [test: usecase: U+2028, a space, and a comment after a note text that
holds a percent mark] [fixture: labels/label-quote-kinds] [fixture:
labels/label-empty-quotes] [fixture: labels/label-quote-rewrite-one-form]
[fixture: labels/label-quote-remove-kept] [fixture: labels/label-interior-kept]
[fixture: labels/label-backslash-kept] [fixture: labels/label-html-entities]
[fixture: labels/div-c4-label] [fixture: labels/label-markdown-remove-kept]
[fixture: labels/label-markdown-padding-kept] [test: usecase:
label-markdown-padding-no-break-space] [test: usecase: label-unicode-padding]
[fixture: labels/single-quote-option] [fixture: labels/empty-shape-labels]
[corpus fixture: usecase/div-c4-inline-percent-eof]

Input (escaped):
``"usecase-beta\nA(unquoted  words)\nB(' single  text ')\nC(\" double  text \" )\nD(\"` markdown  text `\")"``

Output
([labels/label-quote-kinds-output.mmd](../tests/fixtures/usecase/labels/label-quote-kinds-output.mmd)):

```mmd
usecase-beta
  A("unquoted  words")
  B(" single  text ")
  C(" double  text ")
  D("` markdown  text `")
```

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style A stroke:#ABCDEF,fill:#F9F` is printed
`style A stroke: #abcdef, fill: #f9f`. The colors in the styles of the `style`
and `classDef` statements of a use case diagram are printed so. A color is a `#`
and 3, 4, 6, or 8 hexadecimal digits that stand alone in the value of a style;
it is never shortened, and a text that is no color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
Such a text is not lowercased, since its characters are characters of a text and
no spelling of a color (see [A spelling](./printed-form.md#3-a-spelling)). A `#`
that is no color, such as the `#ABC` of `url(#ABC)`, which refers to an element,
stays as written: lowercasing its fragment changes the `fill` that the browser
computes.

[fixture: colors/colors-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written] [fixture:
usecase/colors/color-directive-in-url-name-kept]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill] [fixture:
colors/colors-kept-where-css-reads-stroke]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/usecase/colors/colors-in-lower-case-input.mmd)):

```mmd
usecase-beta
actor A
B(Use)
A --> B
style A stroke:#ABCDEF,fill:#F9F
classDef c fill:#DEADBE
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/usecase/colors/colors-in-lower-case-output.mmd)):

```mmd
usecase-beta
  actor A
  B("Use")
  A --> B
  style A stroke: #abcdef, fill: #f9f
  classDef c fill: #deadbe
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/usecase/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
usecase-beta
actor A
style A stroke:#ABCDE,fill:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/usecase/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
usecase-beta
  actor A
  style A stroke: #ABCDE, fill: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
```

### Quotes

A name, a label, and a word of the native metadata are printed in the form that
the examples in the documentation of mermaid.js write them (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)). mermaid.js
makes the id of a name that stands alone in quotes by replacing each character
other than an ASCII letter, a digit, and `_` with `_`
([the id of a name in quotes](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/parser/usecase.visitor.ts#L197-L221),
[the function](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/parser/usecase.visitor.ts#L876-L878)),
so `actor "Alice"` has the id and the label `Alice` of `actor Alice`.

A name that stands alone in quotes (the actor of `actor "Alice"`, the use case
of `"Login" --> "Logout"`, a system boundary, and the target of a metadata
update) is printed without quotes where it is ASCII letters, digits, and `_`,
and none of the words that the lexer reads as a unit of its own: `actor`,
`systemBoundary`, `end`, `direction`, `TD`, `TB`, `BT`, `LR`, `RL`, `note`,
`for`, `json`, `classDef`, `class`, `style`, `true`, `false`, `accTitle`, and
`accDescr` as written (a `:` after `accTitle` or `accDescr` at the start of a
statement makes a line of an accessibility title or description); `include` and
`extend` in any case; and `allowmixing`, `newpage`, `package`, `rectangle`, and
`skinparam`, which the grammar refuses as the name that starts a statement, in
any case. So `"Alice"`, `"1a"`, `"td"`, and `"Package2"` lose their quotes, and
`"a b"`, `"a-b"`, `"日本語"`, `"actor"`, `"Extend"`, `"TD"`, `"package"`, and
`"accTitle"` keep them; removing the quotes from `"package"` at the start of a
statement is rejected in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]

A label between parentheses of an actor or of a use case, the title of a system
boundary that has an id, the label of a split association, and the label of a
note are printed in quotes: `actor Bob(Display B)` is printed
`actor Bob("Display B")`, `A -- likes --> B` is printed `A -- "likes" --> B`,
and `note for A text` is printed `note for A "text"`. A text also stays without
quotes where mermaid.js would read an added `"` as part of an HTML attribute
(see [Strings between `"`](./compatibility.md#strings-between-)). A label that
starts with a backquote stays as it is, since every version that counts rejects
it in double quotes or draws it differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A label between square brackets of a use case is printed without quotes where it
is words of ASCII letters, digits, and `_` with one space between them:
`Panel["Display"]` is printed `Panel[Display]`, and `Dash["a-b"]` and
`Num["Costs 19.95"]` stay.

[fixture: quotes/labels-in-quotes] [fixture: quotes/labels-as-written] [fixture:
quotes/square-bracket-labels] [fixture: quotes/tag-label-kept-without-quotes]

In the native metadata, a key in quotes and the scalar of a property but `icon`
are printed without quotes where they are such a word (`"type": "hollow"` is
printed `type: hollow`), and the scalar of `icon` is printed in quotes where it
is such a word (`icon: user` is printed `icon: "user"`). A scalar that is not a
word, such as `"fa:user"`, stays: mermaid.js rejects `fa:user` without its
quotes.

[fixture: quotes/metadata]

mermaid.js reads each property of the native metadata as a key and its value,
unlike the data block of a flowchart or a kanban board, which it reads as one
text in YAML. So the colon of a property is the colon of a key (step 2 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)):
`type : hollow` is printed `type: hollow`.

[fixture: native-metadata/metadata-newline]

A name or a label that touches a unit in the source is printed in the same way,
since the printer sets a space or a delimiter between them: `A--important-->B`
is printed `A -- "important" --> B`, and `actor A@{icon:1}` is printed
`actor A@{ icon: "1" }`. A `;` never separates statements here, so a name or a
label on a line that holds one is printed in the same way:
`"Other" -- a;b --> "Third"` is printed `Other -- "a;b" --> Third`, and
`A(style:#x;y)` is printed `A("style:#x;y")`, where the line rule ignores the
`;` with the quotes as without them. A `;` at the end of a text that the line
rule ignores is no part of it and stands after the quotes: `A(style:#35;)` is
printed `A("style:#35";)`. A name or a label on a line that the printer writes
as it is, such as one that a directive that is not closed joins, keeps its form.

[fixture: quotes/touching-units] [fixture:
quotes/texts-on-a-line-that-holds-a-semicolon]

Input
([quotes/names-without-quotes-input.mmd](../tests/fixtures/usecase/quotes/names-without-quotes-input.mmd)):

```mmd
usecase-beta
actor "Alice", "Bob_2"
"Login" --> "Logout"
systemBoundary "Sys"
  "Inner"
end
"Alice"@{ icon: "user" }
Alice --> Inner
```

Output
([quotes/names-without-quotes-output.mmd](../tests/fixtures/usecase/quotes/names-without-quotes-output.mmd)):

```mmd
usecase-beta
  actor Alice, Bob_2
  Login --> Logout
  systemBoundary Sys
    Inner
  end
  Alice@{ icon: "user" }
  Alice --> Inner
```

### Stereotypes

One space stands before the `<<`. Normally the formatter removes the padding
inside `<<` and `>>`. For spaces and tabs,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
as for a [class annotation](./class.md#whitespace-between-tokens), since
Prettier leaves no space inside the angle brackets around a type argument. Thus
`A[a]<<R>>` and `A[a] <<  R  >>` are printed `A[a] <<R>>`. mermaid.js trims the
text, so these spellings give the same Db. The space reads better, as
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) allows: it
shows where the shape or the name ends and where the stereotype begins, and
keeps a `]` and the `<<` from piling up as one run of marks. Every version that
counts draws the written and the printed form the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The five examples of its documentation write `<<...>>` after a space and
touching its text
([the examples](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/usecase.md#L141-L144),
[two more](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/usecase.md#L546-L549)).
Beside a directive, the whitespace is printed as the table of
[Usecase native syntax and authored values](./compatibility.md#usecase-native-syntax-and-authored-values)
gives, and a common comment region stays with the value that holds it (see
[Comments](#comments)).

[fixture: stereotypes/stereotype-spaced-once] [fixture:
stereotypes/opener-gap-sides] [test: usecase: stereotype-opener-tab] [test:
usecase: a directive beside the text of a stereotype] [test: usecase:
stereotype-comment-region-padding-removed]

U+2028 and U+2029 end a segment of the
[line rule](../../spec/docs/common.md#style-and-classdef-lines). When the usual
spacing would remove either character from the padding, the formatter compares
the written line with the line it would print. It applies all the spacing
changes together, including the removal of other padding and the spacing before
a `;`. The affected padding stays as written only if the change in ignored
semicolons changes the remaining text. An ignored `;` moving to another `;` does
not count as a change if the remaining text is the same.

[test: usecase: stereotype separator between adjacent semicolons] [test:
usecase: stereotype separator between semicolons with text] [test: usecase:
stereotype separator between semicolons with a directive]

In `actor A << x style:#a  ;`, two spaces, U+2029 and `>>, B << y; >>`, removing
U+2029 would shift the ignored `;` from `A` to `B`. The padding after the first
`;` stays, so the two spaces before it stay too. The stereotype of `B` is
printed `<<y;>>`. A string over two lines before them, or a label after them,
changes nothing in this.

[test: usecase: stereotype separator keeps a later semicolon visible] [test:
usecase: U+2029 after an ignored semicolon before a repeated actor] [test:
usecase: U+2029 after an ignored semicolon in an actor list] [test: usecase:
U+2028 after an ignored semicolon before a target label]

In `actor A <<style`, U+2028 and `>>, B@{icon:"#a;"}`, the space added after
`icon:` prevents a match. The formatter prints
`actor A <<style>>, B@{ icon: "#a;" }`.

[test: usecase: stereotype separator removed after spacing metadata]

A directive does not end a segment. In `actor A <<y style:#c;>>, B <<`, U+2029
and `%%{x}%% z>>, C <<style:#d;>>`, U+2029 stays so the rule still ignores both
`;`. In `A[classDef:#a] <<%%{style}%%;`, U+2029 and `x>>`, the same `;` is
ignored either way. It stands outside the value, and the formatter prints
`A[classDef:#a] <<%%{style}%%;x>>`.

[test: usecase: stereotype separator kept before a directive] [test: usecase:
stereotype separator after a semicolon outside the value]

The following spacing rules apply to the remaining padding.

The formatter prints one space after `<<` if removing the padding there would
change which `"` in the stereotype mermaid.js reads as `'`. Thus
`<< role key="staff" >>` and `<<  role key="staff"  >>` both become
`<< role key="staff">>`. Without the space, the second `<` would start an HTML
tag because `r` is a word character. Before removing directives, comment lines
and ignored `;`, mermaid.js rewrites each `="…"` up to the first `>` of the tag
as `='…'`
([HTML attribute quotes](../../spec/docs/common.md#html-attribute-quotes)).
Every version that counts draws `role key='staff'` differently from
`role key="staff"` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: stereotypes/attribute-actor] [fixture: stereotypes/attribute-spaces]
[fixture: stereotypes/attribute-quote-position] [test: usecase: stereotype
attribute after a tab] [fixture: stereotypes/attribute-directive] [test:
usecase: stereotype attribute with no-break space and tab padding] [test:
usecase: stereotype attribute after a comment line]

The first `>` of `>>` can end that tag even when a directive, an ignored `;`, or
a comment line after LS or PS follows the value. A `"` in the comment can close
a pair whose first `"` remains in the value. The same rule applies to each
declaration of an actor. If only one declaration changed to single quotes,
mermaid.js would
[reject the conflicting stereotypes](../../spec/docs/diagrams/usecase.md#rejections-outside-the-grammar).

[fixture: stereotypes/attribute-before-directive] [fixture:
stereotypes/attribute-before-semicolon] [test: usecase: stereotype attribute
before U+2028 and a final comment line] [test: usecase: stereotype attribute
closed in a comment after U+2029] [fixture:
stereotypes/attribute-repeated-directive] [fixture:
stereotypes/attribute-repeated-semicolon] [test: usecase: repeated actor with a
comment before the stereotype closer]

If a tag is already open at `<<`, the second `<` cannot start another tag. In
`A["<b"] << role key="staff" >>` and after a comment line `%% <a`, the quotes
belong to the earlier tag with or without the space, so the formatter removes
the padding.

[fixture: stereotypes/attribute-tag-in-label] [fixture:
stereotypes/attribute-tag-in-comment]

The formatter removes the padding in `<< role >>`, which has no quotes, and in
`<<role key="staff"  >>`, where the second `<` already starts a tag. In
`<< -role key="staff" >>` and `<< role > key="staff" >>`, removing the padding
leaves the quotes outside a tag. An unclosed `="staff`, an unquoted `=staff`,
and `"staff"` without an `=` give no pair to rewrite.

[fixture: stereotypes/attribute-plain] [fixture:
stereotypes/attribute-no-padding] [fixture:
stereotypes/attribute-trailing-padding] [fixture: stereotypes/attribute-nonword]
[fixture: stereotypes/attribute-unclosed] [fixture:
stereotypes/attribute-unquoted] [fixture: stereotypes/attribute-no-equals]
[fixture: stereotypes/attribute-after-gt]

At the other end, whitespace stays between a final `>` and `>>`. Without it,
mermaid.js would
[close the stereotype at the first `>>`](../../spec/docs/diagrams/usecase.md#stereotype-context)
and every version that counts rejects the extra `>` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
It is printed as one space: `<< role > >>` becomes `<<role > >>`. In
`<< role <b key="staff"> >>` the quotes are already in a tag, so only the space
at the end stays. In `<< role key="staff" > >>` both spaces are needed.

[fixture: stereotypes/final-gt] [fixture: stereotypes/final-gt-spaces] [fixture:
stereotypes/final-tag] [fixture: stereotypes/attribute-final-gt]

A `;` that the line rule ignores is not read, so one can stand in that gap. The
space then stays on the side of the `;` where it is written:
`<< role style:#a > ;>>` is printed `<<role style:#a > ;>>`, and
`<< role style:#a >;  >>` is printed `<<role style:#a >; >>`. Where it is
written on both sides, as in `<< role style:#a > ; >>` and
`<< role style:#a >  ;  >>`, the one before the `;` stays, as one space: both
are printed `<<role style:#a > ;>>`.

[fixture: stereotypes/final-gt-before-semicolon] [fixture:
stereotypes/final-gt-after-semicolon] [fixture:
stereotypes/final-gt-around-semicolon] [fixture:
stereotypes/final-gt-wide-around-semicolon]

With a directive against `>>`, the space stays on the same side of the `;`. Thus
`<< x style:#a >  ;  %%{x}%%>>` becomes `<<x style:#a > ;%%{x}%%>>`, whereas
`<< x style:#a >;  %%{x}%%>>` becomes `<<x style:#a >; %%{x}%%>>`.

[fixture: stereotypes/final-gt-before-semicolon-directive] [fixture:
stereotypes/final-gt-touching-semicolon]

After text that does not end in `>`, the formatter normally removes the padding
after a final ignored `;`. If this puts the `;` against `>>`, either directly or
through one or more adjoining closed directives, the `;` and any such directives
on either side form one group. A directive after the `;` can also be one that is
not closed, with the whitespace that it takes, so `<< x style:#a  ;  %%{x y>>`
becomes `<<x style:#a ;%%{x y>>`. Whitespace before the group becomes one space.
Thus `<< x style:#a  ;  >>` becomes `<<x style:#a ;>>`, and `<< x style:#a;  >>`
becomes `<<x style:#a;>>`. With a directive, `<< x style:#a  ;  %%{x}%%>>`
becomes `<<x style:#a ;%%{x}%%>>`, and `<< x style:#a  %%{x}%%;  >>` becomes
`<<x style:#a %%{x}%%;>>`.

[fixture: stereotypes/semicolon-after-text] [fixture:
stereotypes/semicolon-before-directive] [fixture:
stereotypes/directive-before-semicolon] [fixture:
stereotypes/semicolon-before-directives] [fixture:
stereotypes/semicolon-between-directives] [fixture:
stereotypes/directive-semicolon-no-gap] [fixture:
stereotypes/semicolon-directive-endpoint] [fixture:
stereotypes/semicolon-before-unclosed-directive] [fixture:
stereotypes/semicolon-before-unclosed-directive-and-space]

A space between a directive and the following `;` leaves the directive outside
the group. A `;` that mermaid.js reads also stays outside it. With no ignored
`;` in the group, the usual spacing beside a directive applies, so
`<<x  %%{y}%%>>` becomes `<<x%%{y}%%>>`.

[fixture: stereotypes/directive-apart-from-semicolon] [fixture:
stereotypes/read-semicolon-before-ignored] [fixture:
stereotypes/read-semicolon-before-directive] [fixture:
stereotypes/directive-without-semicolon]

Two ignored `;` form one group if they touch or if only closed directives stand
between them with no intervening whitespace, as in `;%%{x}%%%%{y}%%;`. Thus
`<< x style:#a classDef:#b  ;;  >>` becomes `<<x style:#a classDef:#b ;;>>`. A
space between them keeps the first `;` inside the text, so
`<< x style:#a classDef:#b  ; ;  >>` becomes `<<x style:#a classDef:#b  ; ;>>`.

[fixture: stereotypes/semicolons-together] [fixture:
stereotypes/directive-between-semicolons] [fixture:
stereotypes/two-directives-between-semicolons] [fixture:
stereotypes/semicolons-apart] [fixture: stereotypes/semicolon-at-closer]

Where whitespace stands between `<<` and a directive at the start of the text,
padding after the `;` becomes one space and the whitespace before it stays as
written. Thus `<< %%{x}%% x style:#a  ;  >>` becomes
`<< %%{x}%% x style:#a  ; >>`.

[fixture: stereotypes/semicolon-leading-directive] [fixture:
stereotypes/semicolon-between-edge-directives]

If a gap remains between the `;` and the following directive or between that
directive and `>>`, the whitespace before the `;` stays as written.

[fixture: stereotypes/semicolon-before-padded-directive] [fixture:
stereotypes/directive-apart-from-closer] [test: usecase: stereotype with U+2029
between a semicolon and a directive]

Removing the padding before an ignored `;` at the start of the text puts the `;`
outside the value, with the ignored `;` and the directives that follow it
without whitespace between them, so the whitespace after these is padding too.
It is removed, and where a directive follows it, one space stays before the
directive. Thus `A[style:#a] << ; x>>` becomes `A[style:#a] <<;x>>`, and
`<< ; %%{y}%%x>>` in such a statement becomes `<<; %%{y}%%x>>`. The line rule
above applies to a U+2028 or U+2029 in this whitespace. Where the line rule
keeps the padding before the first `;` (see
[Statements and semicolons](#statements-and-semicolons)), the `;` stays in the
value and the whitespace after it stays as written, so
`A[style:#a classDef:#b] << ;  x#c;>>` is printed as it is.

[fixture: stereotypes/semicolon-first] [fixture:
stereotypes/semicolon-first-after-directive] [fixture:
stereotypes/semicolon-first-before-directive] [fixture:
stereotypes/semicolon-first-against-directive] [fixture:
stereotypes/semicolon-first-touching-directive] [fixture:
stereotypes/semicolon-first-directive-and-directive] [fixture:
stereotypes/semicolon-first-directive-and-semicolon] [fixture:
stereotypes/semicolon-first-final-gt] [test: usecase: stereotype separator after
a leading semicolon] [test: usecase: stereotype separator kept after a leading
semicolon] [test: usecase: stereotype separators after two leading semicolons]
[test: usecase: stereotype comment line after a leading semicolon] [test:
usecase: stereotype padding kept before a leading semicolon] [test: usecase:
stereotype separator after two touching leading semicolons] [test: usecase:
stereotype directive between two leading semicolons] [test: usecase: stereotype
directive apart from two leading semicolons] [test: usecase: stereotype
semicolon before a directive and another semicolon]

Where the line rule keeps the gap before `>>` (see
[Statements and semicolons](#statements-and-semicolons)), one space stays there.
The `;` then stays inside the text, so the whitespace before it stays as
written: `<< x style:q classDef:#b  ;  >> --> B[c#];` is printed
`<<x style:q classDef:#b  ; >> --> B[c#];`.

[fixture: stereotypes/semicolon-kept-gap]

Actors and use cases follow the same padding rule, including relationship
endpoints and declarations inside system boundaries. Whitespace before `<<` is
structural.

[fixture: stereotypes/stereotype-inner-kept] [fixture:
stereotypes/stereotype-padding] [fixture: stereotypes/declaration-suffixes]
[fixture: stereotypes/side-padding] [fixture: stereotypes/endpoint-suffixes]
[fixture: stereotypes/boundary-suffixes] [fixture: stereotypes/attribute-actor]
[fixture: stereotypes/attribute-use-case] [fixture:
stereotypes/attribute-boundary] [fixture: stereotypes/attribute-endpoint]

Keep the interior text as written, except for the spacing before the group of
ignored `;` and directives described above and before a comment line as
described below. Word gaps, nested openers, quotes, backslashes, punctuation and
directives remain. For an actor stereotype, `<<service  user>>` stays, since
every version that counts gives the actor a different `aria-label` for
`<<service user>>` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
LS/PS and NBSP can be interior content; exterior common whitespace follows the
padding rule.

[fixture: stereotypes/stereotype-inner-kept] [fixture:
stereotypes/stereotype-plain-backslash] [fixture: stereotypes/directive-padding]
[fixture: stereotypes/directive-gap-sides] [fixture:
stereotypes/edge-directive-with-semicolon] [test: usecase:
stereotype-unicode-exterior-padding] [test: usecase:
stereotype-unicode-gap-sides]

A common comment region inside a stereotype stays with its text. The same
padding rule applies with or without the region. For example, `<<  before`,
U+2028, `%% c`, a line break, and `after  >>` is printed `<<before`, U+2028,
` %% c`, a line break, and `after>>`. The whitespace between the U+2028 or
U+2029 and the comment line is printed as one space (see below).

[test: usecase: stereotype-comment-region-padding-removed] [test: usecase:
stereotype attribute after a comment line]

Where `>>` starts the line immediately after the comment, the comment lies
outside the value. No space is added between LS or PS and `%%` there. Where the
line starts with whitespace followed by `>>`, that whitespace stays. For
example, `actor A <<x`, U+2028, `%% c`, a line break, and three spaces and `>>`
keeps the three spaces.

[test: usecase: stereotype closer at the start of the line after a comment]
[test: usecase: stereotype attribute closed in a comment after U+2029] [test:
usecase: a comment region in a stereotype, a joined line that holds only the
closer]

Directives can stand before the `>>` on that line, since mermaid.js removes them
before it reads the line. Where the `>>` touches the last of them, or only
whitespace that a directive that is not closed takes stands between them, the
whitespace before the first of them stays as written. Thus `actor A <<x`,
U+2028, `%% c`, a line break, a space, and `%%{y}%%>>` keeps the space, and
without the space the comment stays outside the value.

[test: usecase: a directive against the closer after a comment line] [test:
usecase: a space and a directive against the closer after a comment line] [test:
usecase: an unclosed directive against the closer after a comment line] [test:
usecase: a space after a directive before the closer after a comment line]
[test: usecase: a no-break space before a directive against the closer after a
comment line] [test: usecase: an unclosed directive that takes a no-break space
before the closer] [test: usecase: stereotype two directives against the closer
after a comment line]

A comment line that stands at the start of the text, after a U+2028 or U+2029
and a line break, changes nothing in how the padding before the `>>` is removed:
`actor A <<`, U+2028, a line break, `%% c`, a line break, and `last    >>` is
printed with `last>>` as its last line.

[test: usecase: U+2028 and a line break before a comment line at the start of
the stereotype of an actor] [test: usecase: U+2029 and a line break before a
comment line at the start of the stereotype of a use case]

Where a comment line follows U+2028 or U+2029 inside the text of a stereotype,
the character and the whitespace between it and the preceding text stay as
written, as in `actor A << x`, U+2028, `%% c`, a line break, and `  y >>`.
mermaid.js removes the comment line and reads the two lines as one stereotype,
and every version that counts rejects the text with a space or a line break in
place of the character (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Two spaces or a tab before the character are not printed as one space: both
versions that count draw the text with one space differently. Inside the value,
one space stands between the character and the `%%` of the comment line, where
none stands there and where spaces, a tab, or another whitespace character that
is no U+2028 or U+2029 stands there (a no-break space, a form feed, a vertical
tab, U+3000, U+FEFF, U+1680, U+202F, U+205F, or one of U+2000 to U+200A):
mermaid.js removes that whitespace with the comment line, so both versions that
count draw the written and the printed text the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the character is shown as nothing or as a mark, a `%%` that follows it
without a space stands against the text before it and reads as a part of that
text, which mermaid.js does not read it as; with one space it stands apart.
Where the character is shown as a space, a wider gap, or a line break, the space
changes no reading. The same holds for the stereotype of a use case, for a
stereotype that starts with the character, for the second endpoint of a
relationship, in a system boundary, and where a second comment line follows the
first. The whitespace at the start of the line after the comment line stays as
written too: it is part of the text of the stereotype, so ` y >>` after `%% c`
and a line break, with one space, draws differently from `y >>`, from `  y >>`,
with two spaces, and from a tab before `y`, in both versions that count, for
U+2028 and U+2029, in the stereotype of an actor and of a use case (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The whitespace before that second comment line, a line break between the
character and the comment line, and a directive between them stay as written.

[test: usecase: U+2028 in the stereotype of an actor, before a comment line]
[test: usecase: U+2029 in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 in the stereotype of a use case, before a comment line]
[test: usecase: U+2028 in the stereotype of an actor, before two comment lines]
[test: usecase: U+2028 with a space on each side in the stereotype of an actor,
before a comment line] [test: usecase: U+2029 with a space on each side in the
stereotype of an actor, before a comment line] [test: usecase: U+2029 in the
stereotype of a use case, before a comment line] [test: usecase: U+2028 with a
space on each side in the stereotype of a use case, before a comment line]
[test: usecase: U+2029 with a space on each side in the stereotype of a use
case, before a comment line] [test: usecase: U+2028 with two spaces before it in
the stereotype of an actor, before a comment line] [test: usecase: U+2028 with a
tab before it in the stereotype of an actor, before a comment line] [test:
usecase: U+2029 with two spaces before it in the stereotype of an actor, before
a comment line] [test: usecase: U+2028 with a tab before it in the stereotype of
a use case, before a comment line] [test: usecase: U+2028 with two spaces before
it in the stereotype of an actor, before two comment lines] [test: usecase:
U+2028 with two spaces after it in the stereotype of an actor, before a comment
line] [test: usecase: U+2029 with a tab after it in the stereotype of a use
case, before a comment line] [test: usecase: U+2028 with a no-break space after
it in the stereotype of an actor, before a comment line] [test: usecase: U+2028
with a form feed after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with a vertical tab after it in the stereotype of an
actor, before a comment line] [test: usecase: U+2028 with U+3000 after it in the
stereotype of an actor, before a comment line] [test: usecase: U+2028 with
U+FEFF after it in the stereotype of an actor, before a comment line] [test:
usecase: U+2028 with U+1680 after it in the stereotype of an actor, before a
comment line] [test: usecase: U+2028 with U+202F after it in the stereotype of
an actor, before a comment line] [test: usecase: U+2028 with U+205F after it in
the stereotype of an actor, before a comment line] [test: usecase: U+2028 with
U+2000 after it in the stereotype of an actor, before a comment line] [test:
usecase: U+2028 with U+2001 after it in the stereotype of an actor, before a
comment line] [test: usecase: U+2028 with U+2002 after it in the stereotype of
an actor, before a comment line] [test: usecase: U+2028 with U+2003 after it in
the stereotype of an actor, before a comment line] [test: usecase: U+2028 with
U+2004 after it in the stereotype of an actor, before a comment line] [test:
usecase: U+2028 with U+2005 after it in the stereotype of an actor, before a
comment line] [test: usecase: U+2028 with U+2006 after it in the stereotype of
an actor, before a comment line] [test: usecase: U+2028 with U+2007 after it in
the stereotype of an actor, before a comment line] [test: usecase: U+2028 with
U+2008 after it in the stereotype of an actor, before a comment line] [test:
usecase: U+2028 with U+2009 after it in the stereotype of an actor, before a
comment line] [test: usecase: U+2028 with U+200A after it in the stereotype of
an actor, before a comment line] [test: usecase: U+2028 at the start of the
stereotype of an actor, before a comment line] [test: usecase: U+2028 in the
stereotype of the second endpoint of a relationship, before a comment line]
[test: usecase: U+2028 in the stereotype of an actor in a system boundary,
before a comment line] [test: usecase: U+2028 in the stereotype of an actor,
before a comment line and a second comment line with whitespace before it]
[test: usecase: U+2028 in the stereotype of an actor, before a line break and a
comment line] [test: usecase: U+2028 in the stereotype of an actor, before a
directive and a comment line] [test: usecase: U+2028 in the stereotype of an
actor, before a comment line and a line with no whitespace before the text]
[test: usecase: U+2028 in the stereotype of an actor, before a comment line and
a line with one space before the text] [test: usecase: U+2028 in the stereotype
of an actor, before a comment line and a line with a tab before the text] [test:
usecase: U+2028 in the stereotype of a use case, before a comment line and a
line with a tab before the text]

If a stereotype starts with U+2028 or U+2029 followed by a directive on the same
line, the formatter keeps that character and removes the padding before it when
it is the last U+2028 or U+2029 before the comment line. mermaid.js removes
directives before it looks for comment lines. Thus `actor A <<  `, U+2029,
`%%{x}%% %% c`, a line break, and `role >>` is printed `actor A <<`, U+2029,
`%%{x}%% %% c`, a line break, and `role>>`.

[test: usecase: U+2029, a directive, and a comment line at the start of the
stereotype of an actor] [test: usecase: U+2028, a directive, and a comment line
at the start of the stereotype of a use case] [test: usecase: U+2029 and a
directive before a line break and a comment line at the start of the stereotype
of an actor]

With a U+2029 on each side of `%%{x}%%` on the same line before `%% c`, only the
second U+2029 stays. With a line break between U+2029 and the directive, the
padding before U+2029 stays. If the line breaks after the directive and the next
line starts with U+2028 and `%% c`, both U+2029 and U+2028 stay. The comment
region must start before the line break for mermaid.js to read the stereotype as
one line.

[test: usecase: a directive between two U+2029 before a stereotype comment]
[test: usecase: U+2029 and LF before a directive and a stereotype comment]
[test: usecase: stereotype comment after U+2029, a directive, LF and U+2028]

An interior `;` alone does not keep the padding. In
`<<  style:#abc;  worker  >>`, trimming the padding leaves the same `;` ignored.

[fixture: stereotypes/semicolon-padding-dropped]

Physical multiline, empty and unclosed failures are never repaired.

[corpus fixture: usecase/gram-stereotype-newline] [corpus fixture:
usecase/gram-stereotype-empty] [corpus fixture: usecase/gram-stereotype-open]
[fixture: stereotypes/stereotype-padding] [fixture:
stereotypes/stereotype-inner-kept] [fixture: stereotypes/stereotype-punctuation]
[fixture: stereotypes/directive-and-selected-semicolon]

Input (escaped): `"usecase-beta\nactor User <<  service  user  >>"`

Output
([stereotypes/stereotype-padding-output.mmd](../tests/fixtures/usecase/stereotypes/stereotype-padding-output.mmd)):

```mmd
usecase-beta
  actor User <<service  user>>
```

### System boundaries

Openings, declaration bodies and `end` use separate lines, including empty
boundaries and empty quoted names. An empty boundary with `end` on the line of
its opening (`systemBoundary S end`) is rejected by every version that counts
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts `end` at the
level of its boundary opener, as Prettier prints the lines inside a block.

[fixture: system-boundaries/boundary-header-comment-empty]

The opener of the title, `[` or `(`, touches the id, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs the form of the `[` of an index (Prettier prints `x [ 0 ];` as `x[0];`), so
`systemBoundary S [t]` is printed `systemBoundary S["t"]` and
`systemBoundary S (t)` is printed `systemBoundary S("t")`. mermaid.js reads the
spaced and the touching spellings as the same boundary. The spaces and tabs
inside the brackets or the parentheses are dropped, since mermaid.js trims them
(it keeps a no-break space, which stays): `systemBoundary S[ x ]` is printed
`systemBoundary S["x"]`, and `S("x" )` is printed `S("x")`. The spaces and tabs
inside the delimiters follow
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`f( a );` as `f(a);` and `x = [ a ];` as `x = [a];`. The padding inside the
quotes of the title stays (`S[" x "]` is not changed): every version that counts
for a use case diagram gives the boundary another accessible name without it
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: system-boundaries/boundary-title-padding-dropped] [fixture:
system-boundaries/boundary-title-opener-touches-id] [fixture:
system-boundaries/boundary-title-quoted-padding-kept]

A directive at an edge of the title touches the bracket and the title, as the
gap has no space (`S[ %%{x}%% T ]` is printed `S[%%{x}%%"T"]`). The padding is
dropped on a line with a kept `;` too, apart from the stretch read by the line
rule (see [Statements and semicolons](#statements-and-semicolons)): dropping it
outside that stretch moves no `;`, so the line rule selects the same one.
`S[ a;b ]` is printed `S[a;b]`, and `S[ a; ]` is printed `S[a;]`. One space
stays where the padding lies between a `:` and a `#` of a line that the line
rule may read, as in architecture and venn. A usecase id cannot hold a `:`, and
a `:` inside a directive is not read by the line rule, so no `:` stands before
the title for the rule: `systemBoundary mystyle%%{init:{}}%%[ #x; ]` is printed
`systemBoundary mystyle%%{init:{}}%%[#x;]`. A padding with a U+2028 or U+2029 in
it stays: removing the separator changes the title of the boundary that the Db
holds, and the drawing of the boundary changes with it in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: system-boundaries/boundary-title-directive-or-semicolon] [fixture:
system-boundaries/boundary-title-padding-after-directive-colon] [test: usecase:
U+2028 inside the brackets of a boundary title] [test: usecase: U+2029 inside
the brackets of a boundary title] [test: usecase: U+2028 inside the brackets of
a boundary title with a semicolon] [test: usecase: U+2029 inside the brackets of
a boundary title with a semicolon]

A directive in the gap is placed as under
[flowchart's Directives](./flowchart.md#directives).

[fixture: system-boundaries/boundary-id-title-directed-gap] [fixture:
system-boundaries/boundary-id-title-directed-gap-runs]

Preserve native metadata/classes and repeated declarations; body membership
comes from the AST's single declaration-body level.

[fixture: system-boundaries/boundary-headings] [fixture:
system-boundaries/boundary-empty] [corpus fixture: usecase/db-empty-boundary-id]
[fixture: system-boundaries/boundary-title-touch] [fixture:
system-boundaries/empty-quoted-name-members] [fixture:
system-boundaries/repeated-boundaries] [fixture:
system-boundaries/quoted-markdown-title]

Input (escaped):
`"usecase-beta\nsystemBoundary Box [ Display ] @{ type : 'package' } ::: box , group\nactor User\nA@{ business : true }\nend"`

Output
([system-boundaries/boundary-headings-output.mmd](../tests/fixtures/usecase/system-boundaries/boundary-headings-output.mmd)):

```mmd
usecase-beta
  systemBoundary Box["Display"]@{ type: package }:::box, group
    actor User
    A@{ business: true }
  end
```

### Arrows

Reuse [arrow spacing](./class.md#arrow-spacing): one ordinary gap on each side
of the actual complete usecase operator. A complete arrow stands between two
endpoints, the same kind of mark as Prettier's binary `+`;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs on each side. A solid arrow is printed with two dashes, as the
examples in the documentation of mermaid.js write it, unless the text selects a
layout that reads the length or the formatter may miss such a setting (see
[The length of an arrow](./compatibility.md#the-length-of-an-arrow)); direction,
marker, and the dots of a dotted arrow stay. Semantic operators print
`..> : include` and `..> : extend`, with one space before and after the colon
and the keyword in lower case, as the examples in the documentation of
mermaid.js write it, 7 times and never with the colon touching (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon);
see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
then one target gap; the colon after an arrow takes the same gap in a class, an
ER, and a state diagram. mermaid.js reads `..>:include`, `..> :include`,
`..>: include`, and `..> : include` as the same operator.

[fixture: arrows/semantic-operator-directives] [fixture:
arrows/arrows-semantic-case-one-form] [fixture: arrows/semantic-colon-gaps]

Never swap endpoints or translate operator families. Swapping two endpoints of a
relationship changes the drawing. Direction and marker stay as written because
changing them changes the drawing, with either layout. The dash count of a solid
arrow is printed as two (`A---->B` becomes `A --> B`, and `A -- "word" ---- B`
becomes `A -- "word" -- B`), except in a text that selects a layout that reads
it, where those forms are drawn apart (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
and in a text in which the formatter may miss such a setting (see
[The length of an arrow](./compatibility.md#the-length-of-an-arrow)). `A<--B`
printed as `B --> A` changes the order of source and target. The `o` and `x`
markers stay as written because replacing them with another marker or a
markerless arrow changes the drawing, with either layout.

[corpus fixture: usecase/db-arrows]

[fixture: arrows/arrows-solid] [fixture: arrows/arrows-markers] [fixture:
arrows/arrows-semantic] [fixture: arrows/arrows-length-shortened] [fixture:
arrows/arrows-source-order-kept] [fixture: arrows/arrows-semantic-case-one-form]
[fixture: arrows/arrows-generalization-actors] [fixture:
arrows/extended-split-lengths]

Input (escaped): `"usecase-beta\nA..>:InClUdE B\nB..> : EXTEND C\nC--|>D"`

Output
([arrows/arrows-semantic-output.mmd](../tests/fixtures/usecase/arrows/arrows-semantic-output.mmd)):

```mmd
usecase-beta
  A ..> : include B
  B ..> : extend C
  C --|> D
```

Input
([arrows/semantic-colon-gaps-input.mmd](../tests/fixtures/usecase/arrows/semantic-colon-gaps-input.mmd)):

```mmd
usecase-beta
Browse("Browse")
Checkout("Checkout")
Checkout..>:include Browse
Checkout ..> :include Browse
Checkout ..>: include Browse
Checkout ..>   :   extend   Browse
Checkout	..>	:	extend	Browse
Checkout pays@..>:include Browse
```

Output
([arrows/semantic-colon-gaps-output.mmd](../tests/fixtures/usecase/arrows/semantic-colon-gaps-output.mmd)):

```mmd
usecase-beta
  Browse("Browse")
  Checkout("Checkout")
  Checkout ..> : include Browse
  Checkout ..> : include Browse
  Checkout ..> : include Browse
  Checkout ..> : extend Browse
  Checkout ..> : extend Browse
  Checkout pays@..> : include Browse
```

### Arrow id boundaries

Space the arrow and endpoint exactly as the AST records them: `A --order` prints
`A --o rder`, while `A -- order` keeps `order`. Forward `--o`/`--x` are tried
before markerless `--` without a word boundary, so adding or removing a gap
inside those units changes the reading. Longer markerless dash runs and
uppercase O/X keep their recorded target; a directive in a gap at a complete
boundary is placed as under [Directives](#directives). Longer markerless dash
runs and uppercase `O` or `X` keep the whole target because the lexer recognizes
only the exact lowercase `--o` and `--x` units as forward circle and cross
arrows. Treating the target's first character as a marker after a longer
markerless dash run or when it is uppercase `O` or `X` changes the drawing, with
either layout.

[fixture: arrow-id-boundaries/arrow-marker-both-gap-sides]

This differs from class's o-marker boundary. Recovering an apparent intended id
belongs to lint, not formatting.

[corpus fixture: usecase/lex-forward-circle-id-prefix] [corpus fixture:
usecase/lex-forward-cross-id-prefix] [fixture:
arrow-id-boundaries/markerless-o-id] [fixture:
arrow-id-boundaries/markerless-x-id] [fixture:
arrow-id-boundaries/circle-spaced-id] [corpus fixture:
usecase/lex-forward-cross-id-spaced] [fixture:
arrow-id-boundaries/markerless-long-before-o] [fixture:
arrow-id-boundaries/marker-uppercase-is-id] [fixture:
arrow-id-boundaries/circle-prefix-suffixes]

Input (escaped):
`"usecase-beta\nStart --order\nrder@{business:true}\nclass rder current"`

Output
([arrow-id-boundaries/circle-prefix-suffixes-output.mmd](../tests/fixtures/usecase/arrow-id-boundaries/circle-prefix-suffixes-output.mmd)):

```mmd
usecase-beta
  Start --o rder
  rder@{ business: true }
  class rder current
```

### Relationship labels and ids

Reuse
[flowchart's authored edge-label principle](./flowchart.md#link-label-form):
keep split labels, with one space on each side of each half, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs beside another mark between two things (Prettier prints `x = a+b` as
`x = a + b;`). Print an explicit id touching `@` and its opening/sole arrow:
spaces on both sides of `@` separate it from the edge id it marks. Usecase keeps
only its allowed split halves, markdown labels, empty quoted labels, actor
source keywords and both endpoint occurrences; a plain label is printed in
quotes (see [Quotes](#quotes)). The `actor` keyword at a relationship source
declares an actor; mermaid.js otherwise reads an unresolved endpoint as an
implicit use case. Removing the keyword from an otherwise unresolved source
therefore changes its kind in the Db, and mermaid.js draws it differently.
Explicit ids remain available to later metadata/class/style targets. A pipe or
class-style colon label would be another grammar, and a chain is never split
into valid relationships.

[fixture: relationship-labels-and-ids/split-labels] [fixture:
relationship-labels-and-ids/edge-id-tight] [fixture:
relationship-labels-and-ids/edge-id-split] [fixture:
relationship-labels-and-ids/edge-empty-label] [fixture:
relationship-labels-and-ids/edge-pipe-convert-kept] [fixture:
relationship-labels-and-ids/split-circle-and-cross]

Input (escaped):
``"usecase-beta\nA--  likes  -->B\nB<--'uses'--C\nC o-- part --- D\nD x--\"`blocks`\"----E"``

Output
([relationship-labels-and-ids/split-labels-output.mmd](../tests/fixtures/usecase/relationship-labels-and-ids/split-labels-output.mmd)):

```mmd
usecase-beta
  A -- "likes" --> B
  B <-- "uses" -- C
  C o-- "part" -- D
  D x-- "`blocks`" -- E
```

### Native metadata

Native metadata is parsed, validated syntax. Format only structural whitespace:
tight target/`@{`, no gap before a property colon, one after it, comma-space on
one line and one space inside inline braces that hold a property.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space inside
braces that hold nothing, as Prettier prints `x = { }` as `x = {}`, so a block
that holds nothing but spaces and tabs, or nothing, is printed `@{}`, and a
block that holds only directives, printed on one line, has no space inside its
braces either. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives,
for spaces and tabs, the gaps of a property that has a value: none before the
colon of a key and one space after it, as Prettier prints `x = {a : 1}` as
`x = { a: 1 };`; one space after a comma and none before it, as it prints
`f(a,b)` as `f(a, b);`; and one space inside braces that hold names with their
values, as it prints `x = {a:1}` as `x = { a: 1 };`. Preserve integer-looking
text, booleans, order, duplicates, separate updates and separators; the quotes
of a key and of a scalar are printed as [Quotes](#quotes) says. Duplicates stay
because they can change the final geometry or reject conflicts: reordering the
repeated `icon` of `U@{icon:'x',icon:''}` to `icon: '', icon: 'x'` changes the
final icon and so the drawing, and `business: "true"` is rejected where Mermaid
requires a boolean. `@{` stays one touching opener because `@ {` is rejected,
and no newline is inserted inside a key, colon and value, because a physical
newline between the colon and the value is rejected.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no comma after
the last property of braces printed on one line, as Prettier prints `x = {a:1,}`
as `x = { a: 1 };`, so `@{ icon: 'x', }` is printed `@{ icon: "x" }`; braces
written over several lines keep a trailing comma.

[fixture: native-metadata/metadata-inline] [fixture:
native-metadata/metadata-newline] [fixture:
native-metadata/trailing-comma-before-directive] [fixture:
native-metadata/directive-before-trailing-comma] [fixture:
native-metadata/trailing-comma-before-semicolon] [fixture:
native-metadata/trailing-comma-in-padded-title-prefix] [fixture:
native-metadata/metadata-key-multiline-directive] [fixture:
native-metadata/metadata-scalar-multiline-directive]

The line breaks of a block that holds only directives can go:
`actor A("x")@{%%{init: {}}%%`, a line break, and `%%{init: {}}%%} << z >>` are
printed `actor A("x")@{%%{init: {}}%% %%{init: {}}%%} <<z>>`. Where joining the
lines of such blocks of a statement could change which `;` the
[line rule](../../spec/docs/common.md#style-and-classdef-lines) ignores, the
blocks keep their lines.

[fixture: native-metadata/directive-lines-only-joined] [fixture:
native-metadata/directive-lines-only-line-rule-kept] [fixture:
native-metadata/directive-lines-between-directives-line-rule-kept] [fixture:
native-metadata/directive-lines-in-two-blocks-line-rule-kept] [fixture:
native-metadata/directive-lines-with-an-empty-line-line-rule-kept]

Neither YAML nor opaque flowchart/Agentflow metadata supplies a formatting model
here.

Keep the first property on its written opening or following line.

[fixture: native-metadata/metadata-first-gap-standalone-directive]

Ordinary property/comment/directive lines stand one level below the containing
statement; a separate closing brace aligns with that statement. When the
metadata opener stands on the line of the containing statement,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary
property lines one level below that line and the separate closing brace at its
level, as Prettier prints the lines inside a block. A standalone comment or
directive inside the metadata block follows that level under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as the lines inside
a block in those languages do.

[fixture: native-metadata/metadata-comma-comment-close] [fixture:
native-metadata/metadata-closer-directive-own-line]

Preserve the comma-versus-newline separators; never insert a newline within a
key/colon/value property. A run of empty lines in the metadata is one empty
line, and none stands after the `{` or before the `}`, as inside any block
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)): every version that
draws the metadata draws the same without them.

[fixture: native-metadata/metadata-first-gap-standalone-directive] [fixture:
native-metadata/metadata-selected-semicolon-between-properties]

This gives the property the form that Prettier prints for a key and its value,
without changing native validation or the declaration/update roles.

After common comment-region and line-terminator handling, the optional trailing
comma and physical line breaks between the last property and `}` total at most
two, with the comma allowed only before the line breaks. Keep the written line
breaks of accepted tails; their empty lines are printed as above.

[corpus fixture: usecase/gram-metadata-property-comma-no-newline] [corpus
fixture: usecase/gram-native-trailing-newline] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-two-newlines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-three-newlines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-four-newlines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-two-properties-two-newlines] [corpus
fixture: usecase/gram-metadata-no-trailing-comma-two-properties-three-newlines]
[corpus fixture: usecase/gram-edge-metadata-two-newlines] [corpus fixture:
usecase/gram-edge-metadata-three-newlines] [corpus fixture:
usecase/gram-metadata-trailing-comma-no-newline] [corpus fixture:
usecase/gram-native-trailing-comma-newline] [corpus fixture:
usecase/gram-metadata-trailing-comma-two-newlines] [corpus fixture:
usecase/gram-metadata-trailing-comma-three-newlines] [corpus fixture:
usecase/gram-native-trailing-newline-comma] [corpus fixture:
usecase/gram-metadata-tail-newline-before-comma] [corpus fixture:
usecase/gram-metadata-tail-newline-before-comma-newline] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-two-crlf] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-three-crlf] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-two-whitespace-lines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-whitespace-lines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-two-tab-lines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-tab-lines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-comment-two-newlines] [corpus fixture:
usecase/gram-metadata-no-trailing-comma-comment-three-newlines]

A comma between properties permits zero or more line breaks.

[corpus fixture: usecase/gram-metadata-property-comma-no-newline] [corpus
fixture: usecase/gram-metadata-property-comma-one-newline] [corpus fixture:
usecase/gram-metadata-property-comma-two-newlines] [corpus fixture:
usecase/gram-metadata-property-comma-three-newlines] [fixture:
native-metadata/metadata-inline] [fixture: native-metadata/metadata-newline]
[fixture: native-metadata/metadata-empty-inline] [fixture:
native-metadata/metadata-empty] [fixture:
native-metadata/metadata-duplicate-order] [fixture:
native-metadata/metadata-quote-spelling] [fixture:
native-metadata/metadata-update-order-kept] [fixture:
native-metadata/metadata-boolean-quote-kept] [fixture:
native-metadata/metadata-blank-line-runs] [fixture:
native-metadata/metadata-target-roles] [fixture:
native-metadata/metadata-newline-separators] [fixture:
native-metadata/metadata-empty-touch] [fixture: native-metadata/all-targets]
[fixture: native-metadata/empty-multiline] [fixture:
native-metadata/blank-runs-around-trivia] [fixture:
native-metadata/boundary-property-columns] [fixture:
native-metadata/spelling-and-trailing-comma-option] [fixture:
native-metadata/multiline-directive-value-gap]

Input (escaped):
`"usecase-beta\nactor U @{\n type : hollow\n , business : true,\n}"`

Output
([native-metadata/metadata-newline-output.mmd](../tests/fixtures/usecase/native-metadata/metadata-newline-output.mmd)):

```mmd
usecase-beta
  actor U@{
    type: hollow
    , business: true,
  }
```

### JSON tables

Reuse [opaque data retention](./compatibility.md#embedded-data-is-not-checked):
keep the JSON contents, apart from the uniform margin movement below. Format
exterior json/id gaps and class suffixes; one ordinary gap precedes the data.
The `{` touches the `@`: `json A @ {"a":1}` is printed `json A @{ "a":1 }`. With
a space, the `@` would read as apart from the data that it opens, so touching,
the two read as one opening of the data, and the text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
Every version that counts draws the two forms of the head of a json table the
same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A directive between the `@` and the `{`, closed or not, touches both, as
[Directives between tokens](./compatibility.md#directives-between-tokens) prints
a directive where the form without it has no space: `json A @ %%{x}%% {"a":1}`
is printed `json A @%%{x}%%{ "a":1 }`.

[fixture: json-tables/head-padding-dropped] [fixture:
json-tables/empty-head-padding-dropped] [fixture:
json-tables/head-beside-directive-padded] [fixture:
json-tables/head-two-directives-padded] [fixture:
json-tables/head-directive-over-lines] [fixture:
json-tables/head-directive-before-multiline-body] [fixture:
json-tables/head-unclosed-directive-padded] [fixture:
json-tables/json-prefix-id-at-multiline-directive] [corpus fixture:
usecase/gram-json-space-after-at]

Nested objects, duplicates, integer-key order, numbers/escapes and apparent
comments stay authored. Prettier prints them so in JSON: the keys of an object
stay in their order, both of two equal keys stay, and `1e2`, the escape
`\u0061`, and the string `"//"` stay as written. Sorting keys can change
`propertyOrder`. Swapping two properties with integer keys changes the drawing.
Balanced malformed contents follow the specified opaque reading, while balancing
failures remain failures. Db checks follow the shared data-block path: authored
formatting fixtures without supplied effects compare as null and check the
written embedded strings instead. The corpus uses recorded effects where
available; the written-string comparison allows only the uniform movement
defined in [Data blocks](./flowchart.md#data-blocks).

When `{` is immediately followed by a newline, shift all body lines by the same
number of ASCII spaces so the shallowest text stands one level inside the JSON
statement. Relative indentation, including nested objects, stays unchanged.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the body there,
as Prettier prints the lines inside a block. A separate `}` aligns with the
statement, and a `}` after the text of the block is printed on a line of its
own, as [Data blocks](./flowchart.md#data-blocks) says.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of
that separate closing `}` when the block opens on the statement's line: the
closing line stands at the level of the opening line, as Prettier prints the
closing line of a block. JSON strings cannot contain raw newlines: Mermaid
rejects them with `Bad control character in string literal`, so this movement
cannot change a string's contents.

[fixture: json-tables/closing-deeper-kept] [fixture:
json-tables/closing-equal-depth] [fixture: json-tables/zero-and-shallow]
[fixture: json-tables/deep-nested-json] [fixture:
json-tables/closing-after-text]

Apply all the shared movement conditions and their reasons from
[Data blocks](./flowchart.md#data-blocks). In particular, keep inline-opening
JSON, embedded directives, kept lines, leading tabs and `tabWidth: 0` as
written, and, with `useTabs`, the statement that holds the JSON as a whole.
Comments, directives, blank lines and empty description blocks outside the JSON
keep their own rules; CR/LF follows `endOfLine` and Unicode separators inside
strings remain characters. A U+2028 inside a string of the JSON table of a use
case diagram stays as written: leaving it out changes the drawing, and replacing
it with a space changes the accessible name of the node, in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: json-tables/inline-opening-kept] [fixture:
json-tables/directive-inside-kept] [fixture: json-tables/kept-body-line]
[fixture: json-tables/zero-width-kept] [fixture:
json-tables/tab-statement-space-body] [fixture: json-tables/surrounding-trivia]
[test: data blocks: JSON leading tab kept] [test: data blocks: usecase U+2029]
[test: data blocks: usecase CRLF] [test: use case: a U+2028 inside a string of a
JSON table]

A JSON table on one line has one space inside each of its braces, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for braces that
hold names with their values (Prettier prints the JSON `{"a":1}` as
`{ "a": 1 }`): `json A @{"a":1}` is printed `json A @{ "a":1 }`, and `@{  }` is
printed `@{}`. What stands between the two spaces stays as written, since it is
one JSON text.

[fixture: json-tables/one-line-padded] [fixture:
json-tables/blank-braces-closed-up] [fixture: json-tables/json-opaque] [corpus
fixture: usecase/gram-json-prefix-id-control] [fixture:
json-tables/json-invalid-opaque] [fixture: json-tables/json-order-kept]
[fixture: json-tables/json-directive-opaque] [fixture:
json-tables/numbers-escapes-and-comment-text]

Input (escaped):
`"usecase-beta\njson  Table  @ {\n \"2\": 2, \"1\": {\"z\":1}, \"2\": 3\n} ::: data , table"`

Output
([json-tables/json-opaque-output.mmd](../tests/fixtures/usecase/json-tables/json-opaque-output.mmd)):

```mmd
usecase-beta
  json Table @{
    "2": 2, "1": {"z":1}, "2": 3
  }:::data, table
```

### Semicolons at the end of a style statement

A line-ending `;` of a `classDef` or `style` statement is dropped when the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores it: no whitespace lies between the `:` and the later `#`. Removing this
terminator leaves the Db unchanged, also with several styles.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Whitespace immediately before a dropped `;` is dropped with it. Removing the
ignored `;` leaves the spaces and tabs before it at the end of the line, where
Prettier prints none in JavaScript, CSS and YAML;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives their removal.

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

The line then formats as a line without that `;`, including its usual style
spacing.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Blank lines and comment lines keep their usual layout around the statement: a
run of blank lines is one blank line at most, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, and a comment
line stands as under [Comments](#comments).

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

An empty description block follows its usual layout while the style terminator
is dropped.

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

Where the only `;` of a line stands before a directive, it is dropped and the
directive stays: mermaid.js reads the line without that `;`. A directive that
touches the `;` then ends the line after the style, and takes one space before
it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: `fill:#f00;%%{x}%%` is printed `fill: #f00 %%{x}%%`.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]

Following `%%` text on the same line also keeps it; here it is part of the
style.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]

A `;` after a directive that is not closed is printed as written (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Without the
`;`, what the statement before the directive takes changes in one of three ways.
After a word argument, as in `%%{wrap foo;`, the next line goes on the
statement. Where no word follows the name, as in `%%{wrap;`, and a word
character follows the whitespace, what follows the next word goes on it. At the
end of the text, the value that the statement ends with (a title or a
description) ends at the directive, without the `;`. The text without the `;` is
drawn differently, in every version that counts, in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:#f00 %%{wrap foo;` and `classDef c fill:#f00 %%{wrap foo;`, each
  before a line that holds a statement, and `classDef e fill:#f00 %%{wrap foo;`
  after `class A e`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]

- `style A fill:red %%{wrap;` and `style A fill:#f00 %%{wrap;`, each before the
  line `actor B`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-line-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-hex-before-line-kept]

- `classDef c fill:#f00 %%{wrap;` before the lines `actor B` and `actor C`, and
  before the line `actor B` after `class A c`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-lines-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-attached-class-def-before-line-kept]

- `accTitle: t %%{wrap foo;` and `accDescr: t %%{wrap foo;`, each at the end of
  the text: with the `;`, the title or the description is `t ;`, and without it
  `t`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-title-at-end-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-description-at-end-kept]

- `accTitle: t%%{wrap foo;` and `accDescr: t%%{wrap foo;`, with no whitespace
  before the directive, each at the end of the text: with the `;`, the title or
  the description is `t;`, and without it `t`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-title-at-end-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-description-at-end-kept]

The `;` after a directive that is not closed is printed as written in these
forms too, where the directive takes the same text with the `;` and without it:
`classDef c fill:#f00 %%{wrap;` at the end of the text, and before the line
`actor B` where no `class` statement gave a node the class before.

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-line-kept]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends).

[test: style semicolons: usecase before U+2028] [test: style semicolons: usecase
before U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped. [Flowchart](./flowchart.md#semicolons) and
[swimlane](./flowchart.md#semicolons) diagrams drop this statement terminator
too; [rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
gives this form.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/usecase/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
usecase-beta
  A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### Classes and styles

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and what it takes (`return  x` is printed
`return x;`) and between values that follow one another (CSS
`margin: 1px    2px;` is printed `margin: 1px 2px;`); a comma touches the target
or class name before it and has one space after it, with one gap between lists
and before the first declaration; CSS declarations use comma-space. A
declaration has no whitespace before its first colon and one space after it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form of the
colon of a key for spaces and tabs (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
Mermaid stores the padding before and after the colon, so the Db changes, but it
draws the same figure. A name that ends with `stroke` is the exception, since a
`classDef` or a `style` can reach a relationship with an explicit id, and
mermaid.js colours its arrowheads from `stroke:` only: such a name keeps whether
whitespace stands before the colon, a run becoming one space. The text of a
declaration from its name's start through its last value component otherwise
stays as written: directives in the dash gap, quoted or escaped commas, empty
string components, functions, order and repetition, except that a run of spaces
and tabs between its words is printed as one space: `style A --  color:red` is
printed `style A -- color: red`, and `translate(1  2)` is printed
`translate(1 2)`. Swapping two declarations that set the same property in a
`style` statement or in a `classDef` statement changes the drawing. Swapping two
value components of one declaration changes the drawing. A run inside a string,
a comment, or the parentheses of `url(`, and the escape after a backslash, stay
as written. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
these forms: Prettier prints a run between two words inside a string, a comment,
and the parentheses of `url(` in CSS as written. The spaces and tabs just inside
a parenthesis are dropped, except where a selector in the settings compares by
value an attribute that holds them (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)
and
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: classes-and-styles/css-name-multiline-directive] [fixture:
classes-and-styles/declaration-order-and-repetition] [fixture:
classes-and-styles/same-property-classdef-declarations]

A directive inside a `style` or a `classDef` statement stays where it stands,
and since mermaid.js reads the statement without it, the gaps are printed,
except that a `:` keeps the whitespace around it where a directive ends the name
before it, stands beside it, or starts the value:
`style Task fill%%{init: {}}%% :red` stays. A directive beside a `,` between two
declarations stays there, and the gap on each side of it is printed as it is
without the directive: `style Task fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is
printed `style Task fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a
directive separates no two styles:
`style Task fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style Task fill: r%%{init: {"a":1,"b":2}}%%ed, stroke : blue`.

[fixture: classes-and-styles/style-directive-beside-colon-kept] [fixture:
classes-and-styles/style-comma-beside-directive]

Only exterior HWS after the last component can disappear; prefixes with kept
semicolons and a declaration with a line break outside a directive override
ordinary list layout.

[fixture: classes-and-styles/class-lists] [fixture:
classes-and-styles/css-colon-padding] [fixture:
classes-and-styles/css-post-colon-run-collapsed] [fixture:
classes-and-styles/css-stroke-before-colon-kept] [fixture:
classes-and-styles/css-stroke-before-colon-run-collapsed] [fixture:
classes-and-styles/css-stroke-before-colon-touching] [fixture:
classes-and-styles/css-custom-gap-run-collapsed] [fixture:
classes-and-styles/css-custom-gap-touching-run-collapsed] [fixture:
classes-and-styles/css-words-run-spaced] [fixture:
classes-and-styles/css-string-runs-kept] [fixture:
classes-and-styles/css-url-runs-kept] [fixture:
classes-and-styles/css-value-internal] [corpus fixture:
usecase/gram-css-empty-string-component] [fixture:
classes-and-styles/css-gap-directive] [fixture:
classes-and-styles/css-semicolon-gap] [corpus fixture:
usecase/lex-style-hash-semicolon] [fixture:
classes-and-styles/css-pre-colon-whitespace-dropped] [fixture:
classes-and-styles/css-classdef-gap] [fixture:
classes-and-styles/css-line-rule-colon-gap-kept] [fixture:
classes-and-styles/css-both-passes] [test: usecase: css-other-case-segment]
[fixture: classes-and-styles/declaration-order-and-repetition] [fixture:
classes-and-styles/css-functions] [fixture:
classes-and-styles/css-inline-percent] [fixture:
classes-and-styles/trailing-after-comma]

Input (escaped):
`"usecase-beta\nA\nstyle  A   fill   :  red   ,  stroke-width : 2px  "`

Output
([classes-and-styles/css-colon-padding-output.mmd](../tests/fixtures/usecase/classes-and-styles/css-colon-padding-output.mmd)):

```mmd
usecase-beta
  A
  style A fill: red, stroke-width: 2px
```

### Notes

Print `note for <target> <label>` with one ordinary gap between parts, keeping
the target, markdown or empty label and note order; a plain label is printed in
quotes (see [Quotes](#quotes)). This reuses the source-value reason of
[class notes](./class.md#whitespace-between-tokens);
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and what it takes (`return  x` is printed
`return x;`) and between the target and label as values that follow one another
(CSS `margin: 1px    2px;` is printed `margin: 1px 2px;`). Swapping two `note`
statements for one target changes the drawing. Forward resolution never
manufactures an id, position or declaration; inline percent text remains label
content.

[fixture: notes/notes-forms] [fixture: notes/notes-forward] [fixture:
notes/notes-empty-markdown] [fixture: notes/empty-and-markdown-order]

Input (escaped):
`"usecase-beta\nA\nnote  for  A'quoted note'\nnote for A bare  note %% literal"`

Output
([notes/notes-forms-output.mmd](../tests/fixtures/usecase/notes/notes-forms-output.mmd)):

```mmd
usecase-beta
  A
  note for A "quoted note"
  note for A "bare  note %% literal"
```

### Direction and accessibility

Direction prints every occurrence, rather than rebuilding the final direction,
with `TD` printed `TB`, as
[the direction of a flowchart](./flowchart.md#direction) is: the examples of the
documentation write `TB` in such a statement and never `TD`. Reuse
[class labels](./class.md#labels) and
[C4 accessibility lines](./c4.md#accessibility-lines): the colon touches its
keyword and one space precedes the trimmed value. Equivalent exterior whitespace
gets the same compact form as the sibling diagrams. Internal characters and
whitespace, comments, directives, percent and semicolon text stay, except that a
run of spaces and tabs in the text of an `accDescr:` line is printed as one
space where no directive stands in the text, as the sentences below on the
directives that end the value state. For an accessibility title,
`accTitle: first  last` stays, since every version that counts draws different
title text for `accTitle: first last` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The spaces and tabs at the end of each text line in a multiline `accDescr` block
are dropped (see
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block),
which also says where they stay). Empty and whitespace-only lines print the
colon form without a value. An empty accessibility line ends at its colon, so a
following space would be trailing whitespace;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, the form with nothing after the colon. The next physical line remains a
separate statement; the siblings' next-line joining does not apply. In
particular, direction text after an empty colon line remains a separate
direction statement, rather than becoming accessibility value text.

[fixture: direction-and-accessibility/direction-td-before-directive] [fixture:
direction-and-accessibility/title-next-direction-separate] [fixture:
direction-and-accessibility/description-next-direction-separate] [fixture:
direction-and-accessibility/a11y-trimmed] [test: usecase: a11y-unicode-exterior]
[fixture: direction-and-accessibility/acctitle-inner-gap-kept] [fixture:
direction-and-accessibility/accessibility-lines-runs-collapsed] [fixture:
direction-and-accessibility/block-style-semicolon-runs-collapsed] [fixture:
direction-and-accessibility/block-style-semicolon-before-closer-runs-collapsed]
[fixture: direction-and-accessibility/acc-descr-line-trailing-spaces-kept]
[test: usecase accTitle runs beside U+2028, U+2029, and U+00A0]

In description blocks, align body lines one step inside the line that holds the
`{`, including a block whose only content is a comment line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. A separate `}` stands at
the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block. mermaid.js discards the indentation after a line feed
from the description. Structural indentation keeps the same layout with zero
width or tabs.

[fixture: direction-and-accessibility/a11y-closer-aligned] [fixture:
direction-and-accessibility/a11y-closer-tabs] [fixture:
direction-and-accessibility/a11y-closer-zero] [fixture:
direction-and-accessibility/a11y-directive-padding] [fixture:
direction-and-accessibility/a11y-comment-empty-tabs]

The whitespace before the `}` is no text. The `}` stays aligned with the
statement in every pass, also after a comment line. A separate `}` stands at the
level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: direction-and-accessibility/block-comment-line-after-the-text]

A block with one line of text on a line of its own follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line)
too, also where the text has runs of spaces and tabs or a directive follows it.

[fixture: direction-and-accessibility/block-text-on-its-own-line] [fixture:
direction-and-accessibility/block-text-on-its-own-line-runs-collapsed] [fixture:
direction-and-accessibility/block-directive-line-after-the-text]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: direction-and-accessibility/keyword-brace-touching] [fixture:
direction-and-accessibility/keyword-brace-space] [fixture:
direction-and-accessibility/keyword-brace-run] [test: accessibility revisions:
usecase keyword-brace-tab]

Empty and whitespace-only interiors print `{}`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that for an
interior of spaces and tabs, as Prettier prints `x = { }` as `x = {}`.

[fixture: direction-and-accessibility/empty-block-lines]

The source retention rules for protected common comment regions and semicolon
prefixes still take priority.

Directives may touch the `:`, the first touching it and each other one the
directive before it, and more directives may follow them after whitespace.
mermaid.js removes every directive from the line and trims every whitespace
character from the ends of what is left. The text of the line is what stands
after these directives and that whitespace. Where a line holds text after
directives, one space is printed after the `:`, between these directives, and
before the text, in place of whatever is written there: `accTitle:%%{x}%%T` and
`accTitle:%%{x}%% T` are printed `accTitle: %%{x}%% T`, and
`accTitle:%%{x}%%%%{y}%% T` is printed `accTitle: %%{x}%% %%{y}%% T`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space,
as Prettier prints a block comment between two things with a space on each side
(`x = a/* c */+b` is printed `x = a /* c */ + b;`), and mermaid.js reads the
same text with it. A line break after the `:` ends the line, unless a directive
holds it or a comment line removes it, and a directive after the end of the line
is not in the text. The table below gives where such a line, or a line of
directives without text, is printed otherwise.

[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-space-before-text]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-text]
[fixture:
direction-and-accessibility/accdescr-directive-touching-colon-space-before-text]
[fixture: direction-and-accessibility/acctitle-two-directives-touching-colon]
[fixture: direction-and-accessibility/acctitle-directives-apart-touching-colon]
[fixture:
direction-and-accessibility/acctitle-directive-over-lines-touching-colon]
[fixture:
direction-and-accessibility/acctitle-directive-over-lines-touching-colon-before-apart-directive]
[fixture:
direction-and-accessibility/accdescr-directive-over-lines-touching-colon-before-touching-directives]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-end-directive]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-ignored-semicolon]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-tab-before-text]
[fixture: direction-and-accessibility/directive-touching-text-space-added]
[test: a line break before two directives after the colon of an accTitle line of
a use case diagram] [test: a line break before a directive after the colon of an
accDescr line of a use case diagram] [test: U+00A0 after a directive that
touches the colon of an accDescr line of a use case diagram] [test: U+2028
inside a directive that touches the colon of an accTitle line of a use case
diagram] [test: a no-break space between a directive that touches the colon and
one apart from it in an accTitle line of a use case diagram] [test: U+00A0
before a directive that touches the text of an accTitle line of a use case
diagram] [test: U+00A0 before a directive that touches the text of an accDescr
line of a use case diagram] [test: U+2028 before a directive that touches the
text of an accTitle line of a use case diagram] [test: U+2028 before a directive
that touches the text of an accDescr line of a use case diagram] [test: U+2029
before a directive that touches the text of an accTitle line of a use case
diagram] [test: a space and U+00A0 before a directive that touches the text of
an accTitle line of a use case diagram] [test: a tab before a directive that
touches the text of an accTitle line of a use case diagram] [test: U+00A0 before
two directives that touch the text of an accTitle line of a use case diagram]
[test: U+00A0 between a directive at the colon and one that touches the text of
an accTitle line of a use case diagram] [test: a tab after a directive apart
from the colon of an accTitle line of a use case diagram] [test: U+00A0 between
a directive over lines at the colon and one that touches the text of an accTitle
line of a use case diagram]

| On the line                                                                                                                              | Printed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Example                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A `;`, or a `%%` that no `{` follows, as the first character of the text after directives, where none of the next three rows applies     | No space is added before it. Where only whitespace, with no U+2028 or U+2029 in it, stands between the directives that touch the `:` and it, that whitespace is removed. After a directive apart from them, what is written stays, a run of spaces and tabs as one space.                                                                                                                                                                                                                                                                                                                                                                                                              | `accTitle:%%{x}%% %% c` is printed `accTitle: %%{x}%%%% c`                                                                                              |
| A whitespace character other than a space or a tab after a directive apart from those that touch the `:`, with text after it             | It stays, and no space is added after it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `accTitle: %%{x}%% %%{y}%%`, U+00A0, `T` stays as written                                                                                               |
| A U+2028 or U+2029 in the whitespace after the directives that touch the `:`, with text after it and no comment line                     | That whitespace stays, except that the spaces and tabs that touch the last of those directives become one space, none being added where there are none. No space is added after it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `accTitle: %%{x}%%`, U+2028, `%%{y}%%T` stays as written                                                                                                |
| A comment line after a U+2028 or U+2029, with only whitespace, line breaks, and directives between them, and text after the comment line | From the last such separator before the comment line to the text, the line stays as written (see [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)). One space is printed after the `:`, except where a line break stands between the `:` and the first directive or comment: that whitespace stays. Where only whitespace, with no U+2028 or U+2029 in it, stands between the directives that touch the `:` and that last separator, and no line break stands between it and the comment, that whitespace is removed. Otherwise, whitespace between a directive that touches the `:` and that separator is printed as in the row above. | `accTitle:%%{x}%%`, a space, U+2028, `%% c`, a line break, `T` is printed `accTitle: %%{x}%%`, U+2028, `%% c`, a line break, `T`                        |
| Such a comment line, where no line that holds text stands right after it                                                                 | The comment line is printed as a line of its own, with the directives between the separator and it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `accTitle:`, U+2028, `%% c` is printed as `accTitle:` and, on the next line, `%% c`                                                                     |
| Only directives and whitespace                                                                                                           | Whitespace after the `:` and between two directives becomes one space, and whitespace after the last directive is removed. Directives that touch stay touching, and the first stays touching the `:`. Where whitespace stands both between two of the directives and after the last one, though, one space is printed after the `:` and between the directives that touch it.                                                                                                                                                                                                                                                                                                          | `accTitle:%%{x}%% %%{y}%%` stays as written, and with a space after it is printed `accTitle: %%{x}%% %%{y}%%`                                           |
| A directive that is not closed                                                                                                           | The whitespace after its argument is part of it, so where text follows it on its line, that whitespace stays as it is and is not made one space. Where it joins the next line, whatever else the line holds, the line is printed as [A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins) says.                                                                                                                                                                                                                                                                                                                      | `accTitle:%%{wrap foo`, two spaces, `T` is printed `accTitle: %%{wrap foo`, two spaces, `T`; `accTitle:%%{wrap foo`, a line break, `T` stays as written |

[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-percent-text]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-semicolon-text]
[fixture:
direction-and-accessibility/acctitle-directives-apart-touching-colon-and-percent-text]
[fixture:
direction-and-accessibility/acctitle-directive-unclosed-argument-space-kept]
[test: a no-break space before a percent text after a directive that touches the
colon of an accTitle line of a use case diagram] [test: a no-break space before
a semicolon text after a directive that touches the colon of an accTitle line of
a use case diagram] [test: U+00A0 before a directive that a `%%` text follows in
an accTitle line of a use case diagram] [test: U+00A0 before a directive that a
`;` text follows in an accTitle line of a use case diagram] [test: a no-break
space after a directive apart from the colon of an accTitle line of a use case
diagram] [test: U+00A0 on both sides of a directive apart from the colon of an
accTitle line of a use case diagram] [test: U+2028 after a directive apart from
the colon of an accTitle line of a use case diagram] [test: U+2029 after a
directive apart from the colon of an accDescr line of a use case diagram] [test:
U+2028 after a directive that touches the colon of an accTitle line of a use
case diagram] [test: U+2029 after a directive that touches the colon of an
accTitle line of a use case diagram] [test: two directives that touch the colon
of an accTitle line of a use case diagram before U+2028] [test: a tab and U+2029
after a directive that touches the colon of an accTitle line of a use case
diagram] [test: a no-break space and U+2028 after a directive that touches the
colon of an accTitle line of a use case diagram] [test: two spaces and U+2028
after a directive that touches the colon of an accTitle line of a use case
diagram] [test: U+2028 before a space and a tab after a directive that touches
the colon of an accTitle line of a use case diagram] [test: U+2028 before a
semicolon text after a directive that touches the colon of an accTitle line of a
use case diagram] [test: U+2028 between a directive at the colon and one that
touches the text of an accTitle line of a use case diagram] [test: U+2029
between a directive at the colon and one that touches the text of an accTitle
line of a use case diagram] [test: U+2028 and a comment after a directive that
touches the colon of an accTitle line of a use case diagram] [test: U+2028 that
a comment line starts after stays before a directive of an accTitle line of a
use case diagram] [test: a space and U+2028 that a comment line starts after
following a directive that touches the colon of an accTitle line of a use case
diagram] [test: a no-break space, U+2028, and a line break that a comment line
removes after a directive that touches the colon of an accTitle line of a use
case diagram] [test: two U+2028 that a comment line starts after following a
space and a directive that touches the colon of an accTitle line of a use case
diagram] [test: U+2028 that a comment line starts after stays in an accTitle
line of a use case diagram that holds no directive] [test: U+2029 that a comment
line starts after stays before a directive of an accTitle line of a use case
diagram] [test: a line break that a comment line removes before two directives
that start the text of an accTitle line of a use case diagram] [test: a line
break that a comment line removes before two directives that start the text of
an accDescr line of a use case diagram] [test: U+2028, a line break, a
directive, and a comment that nothing follows after the colon of an accTitle
line of a use case diagram] [test: U+2028 and a comment that nothing follows
after a directive that touches the colon of an accTitle line of a use case
diagram] [fixture:
direction-and-accessibility/acctitle-directive-alone-touching-colon-kept]
[fixture:
direction-and-accessibility/acctitle-two-directives-alone-touching-colon-kept]
[fixture:
direction-and-accessibility/acctitle-directives-apart-alone-touching-colon-kept]
[test: U+2028 after a directive that is all an accTitle line of a use case
diagram holds] [test: U+2028 between two directives that are all an accTitle
line of a use case diagram holds] [test: a space after two directives that stand
apart and are all an accTitle line of a use case diagram holds] [test: U+00A0
before two directives that are all an accTitle line of a use case diagram holds]

The directives that end the value of an `accTitle` or an `accDescr` are printed
as those that end a title (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)):
`accTitle: Column zero  %%{x}%%  ` and `accTitle: Column zero  %%{x}%%` are both
printed `accTitle: Column zero %%{x}%%`. A directive that holds a line break or
a `;` ends the value like any other, where it is the last or touches the
directives after it: `accDescr: A  b  %%{init: {`, a line break, and `}}%%` with
a space and a tab after it is printed `accDescr: A b %%{init: {`, a line break,
and `}}%%`. The value is trimmed of every whitespace character, so each of them
after the last directive is a blank, as a space or a tab is: U+00A0, U+1680,
U+2000 to U+200A, U+202F, U+205F, U+3000, U+FEFF, U+000B, and U+000C, alone or
in a run with spaces, tabs, and each other. U+0085 and U+200B are no whitespace,
and the line stays as written with them.

[fixture:
direction-and-accessibility/acctitle-directive-unclosed-end-runs-collapsed]
[fixture:
direction-and-accessibility/acctitle-directive-lines-end-blanks-dropped]
[fixture:
direction-and-accessibility/accdescr-directive-lines-end-of-text-blanks-dropped]
[fixture:
direction-and-accessibility/accdescr-directive-lines-end-blanks-dropped]
[fixture:
direction-and-accessibility/acctitle-directive-semicolon-end-blanks-dropped]
[test: usecase accTitle: U+00A0 after a directive over lines] [test: usecase
accTitle: U+1680 after a directive over lines] [test: usecase accTitle: U+2000
after a directive over lines] [test: usecase accTitle: U+2001 after a directive
over lines] [test: usecase accTitle: U+2002 after a directive over lines] [test:
usecase accTitle: U+2003 after a directive over lines] [test: usecase accTitle:
U+2004 after a directive over lines] [test: usecase accTitle: U+2005 after a
directive over lines] [test: usecase accTitle: U+2006 after a directive over
lines] [test: usecase accTitle: U+2007 after a directive over lines] [test:
usecase accTitle: U+2008 after a directive over lines] [test: usecase accTitle:
U+2009 after a directive over lines] [test: usecase accTitle: U+200A after a
directive over lines] [test: usecase accTitle: U+202F after a directive over
lines] [test: usecase accTitle: U+205F after a directive over lines] [test:
usecase accTitle: U+3000 after a directive over lines] [test: usecase accTitle:
U+FEFF after a directive over lines] [test: usecase accTitle: U+000B after a
directive over lines] [test: usecase accTitle: U+000C after a directive over
lines] [test: usecase accTitle: a space and U+00A0 after a directive over lines]
[test: usecase accTitle: U+00A0 and a space after a directive over lines] [test:
usecase accTitle: a tab and U+00A0 after a directive over lines] [test: usecase
accTitle: U+00A0 and U+3000 after a directive over lines] [test: usecase
accDescr: U+00A0 after a directive over lines] [test: usecase accDescr: U+3000
after a directive over lines] [test: usecase accTitle: U+00A0 after a directive
with a `;`] [test: usecase accTitle: U+00A0 after a directive over lines with a
`;`] [test: usecase accDescr: U+3000 after a directive with a `;`] [test:
usecase accTitle: U+00A0 after two directives over lines that touch each other]
[test: usecase accTitle: U+0085 after a directive over lines is no blank] [test:
usecase accTitle: U+200B after a directive over lines is no blank]

The text before the directives that end the value may hold a `;`, a directive of
its own, or a U+2028 or U+2029, and the end is printed the same:
`accTitle: A;b  %%{z}%%  ` is printed `accTitle: A;b %%{z}%%`. The runs of the
text of an `accDescr:` line are printed as one space where no directive stands
in the text, and stay where one does: `accDescr: A;  b  %%{z}%%  ` is printed
`accDescr: A; b %%{z}%%`. A directive that a space or a tab separates from the
last of them stays as written, and only the gap before the last is printed as
one space: `accTitle: A;b  %%{x}%%  %%{z}%%  ` is printed
`accTitle: A;b  %%{x}%% %%{z}%%`. The gap before the last directive is one space
whatever whitespace it holds: mermaid.js removes the directive from the text and
trims the value of every whitespace character, so a U+2028, a U+2029, or a
no-break space between the text and the last directive is part of the gap, and
the line is printed the same with and without the whitespace after the
directive. `accTitle: A;`, U+2028, `%%{z}%%`, and a space is printed
`accTitle: A; %%{z}%%`. A U+200B or a U+0085 is no whitespace to it and stays in
the text. After a `;` that the line rule ignores and that ends the text, the
gaps before and between the directives are printed as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says, not as
written: `accTitle: a style:#x;  %%{x}%%  %%{z}%%  ` is printed
`accTitle: a style:#x %%{x}%% %%{z}%%`. A U+2028 or U+2029 after that `;` is
left out of an `accTitle:` and an `accDescr:` line, as it is at the end of any
such line of a C4 diagram (see
[Accessibility lines](./c4.md#accessibility-lines)), and the `;` ends the text:
`accTitle: a   b style:#x  ;` and U+2028 is printed `accTitle: a   b style:#x`.
A U+200B between the `;` and the character is a character of the text, so the
`;` does not end it, and the line keeps the runs and the whitespace before the
`;`: `accTitle: a   b style:#x  ;`, U+200B, and U+2028 is printed
`accTitle: a   b style:#x  ;` and the U+200B, and a directive after the U+2028
is one space after the U+200B. A no-break space between the `;` and a directive
is printed as a space is: `accTitle: a   b style:#x  ;`, a no-break space, and
`%%{y}%%` is printed `accTitle: a   b style:#x %%{y}%%`. A directive after that
`;` that holds a line break is printed as one that does not, with the whitespace
after it left out: `accDescr: a   b style:#x  ;  %%{x`, a line break, `}%%`, and
a space is printed `accDescr: a b style:#x %%{x`, a line break, and `}%%`. A `;`
before the ignored one is a character of the text, so the text is printed as the
text of any line that ends there is, and the whitespace between the two `;` is
the end of the text, which is left out: `accTitle: a   b style:#x  ;  ;` is
printed `accTitle: a   b style:#x  ;;`, and `accDescr: a   b style:#x  ;  ;` is
printed `accDescr: a b style:#x ;;`. A directive between them has one space
before it where spaces or tabs stand before it, and none after it:
`accDescr: a   b style:#x  ;  %%{x}%%  ;` is printed
`accDescr: a b style:#x ; %%{x}%%;`. A directive between them that a space or a
tab separates from the directive before it is part of the text, which keeps its
runs as written, with one space between the two directives:
`accDescr: a   b style:#x  ;  %%{x}%%   %%{y}%%  ;` is printed
`accDescr: a   b style:#x  ;  %%{x}%% %%{y}%%;`. A no-break space between the
two `;` is whitespace of the text, which is left out as the spaces are:
`accDescr: a   b style:#x  ;`, a no-break space, and `;` is printed
`accDescr: a b style:#x ;;`. A no-break space after the last `;` is whitespace
of the text too, which is left out as the spaces are, also with spaces beside
it: `accTitle: a   b style:#x  ;  ;` and a no-break space is printed
`accTitle: a   b style:#x  ;;`, and `accDescr: a   b style:#x  ;  ;` and a
no-break space is printed `accDescr: a b style:#x ;;`. Before a directive it is
the gap, which is printed as one space: `accDescr: a   b style:#x  ;  ;`, a
no-break space, and `%%{x}%%` is printed `accDescr: a b style:#x ;; %%{x}%%`.
Before a comment it stays. A U+2028 or U+2029 before the last `;` keeps the line
as written. A comment after the last `;` does not:
`accDescr: a   b style:#x  ;  ;  %% c` is printed
`accDescr: a b style:#x ; ; %% c`, and an `accTitle:` line keeps its runs. A `;`
that the line rule ignores after a directive that holds a line break or a `;` is
printed right after the directive, with the spaces and tabs between them left
out: `accDescr: a   b style:#x  %%{x`, a line break, `}%%`, two spaces, and `;`
is printed `accDescr: a b style:#x %%{x`, a line break, and `}%%;`, and
`accDescr: a   b style:#x  %%{x;}%%  ;` is printed
`accDescr: a b style:#x %%{x;}%%;`. Directives that precede the text change none
of this: `accDescr: A  b  %%{z}%%  ` is printed `accDescr: A b %%{z}%%`, and
`accDescr: %%{x}%% A  b  %%{z}%%  ` is printed `accDescr: %%{x}%% A b %%{z}%%`.
The gap before the last directive is printed as one space either way:
`accTitle: %%{x}%% T  %%{init: {`, a line break, `}}%%`, and two spaces is
printed `accTitle: %%{x}%% T %%{init: {`, a line break, and `}}%%`. The gap
before a directive that a space or a tab separates from the last stays as
written: `accTitle: %%{x}%% T  %%{y}%%  %%{z}%%  ` is printed
`accTitle: %%{x}%% T  %%{y}%% %%{z}%%`.

[test: U+2028 after an ignored semicolon at the end of an accessibility line]
[test: U+2029 after an ignored semicolon at the end of an accessibility line]
[test: spaces beside U+2028 after an ignored semicolon at the end of an
accessibility line] [test: a directive and U+2028 after an ignored semicolon at
the end of an accessibility line] [test: U+2028 and a directive after an ignored
semicolon at the end of an accessibility line] [test: a directive before an
ignored semicolon and U+2028 at the end of an accessibility line] [test: a
directive inside the text, an ignored semicolon, and U+2028 at the end of an
accessibility line] [test: another semicolon before an ignored semicolon and
U+2028 at the end of an accessibility line] [test: spaces beside U+2028 after
another semicolon and an ignored semicolon at the end of an accessibility line]
[test: U+2029 after another semicolon and an ignored semicolon at the end of an
accessibility line] [test: spaces after another semicolon and an ignored
semicolon at the end of an accessibility line] [test: a tab after another
semicolon and an ignored semicolon at the end of an accessibility line] [test:
U+2028, a directive, and spaces after an ignored semicolon at the end of an
accessibility line] [test: U+2029, a directive, and spaces after an ignored
semicolon at the end of an accessibility line] [test: spaces, U+2029, two
directives, and spaces after an ignored semicolon at the end of an accessibility
line] [test: U+2028, a directive, and spaces after another semicolon and an
ignored semicolon at the end of an accessibility line]

[fixture: direction-and-accessibility/accdescr-two-semicolons-runs-collapsed]
[fixture: direction-and-accessibility/acctitle-two-semicolons-runs-kept]
[fixture:
direction-and-accessibility/accdescr-two-semicolons-tab-between-runs-collapsed]
[fixture:
direction-and-accessibility/accdescr-two-semicolons-spaced-directives-kept]
[fixture:
direction-and-accessibility/accdescr-two-semicolons-spaced-directives-tab-kept]
[fixture:
direction-and-accessibility/accdescr-directive-before-semicolon-tab-between-runs-collapsed]
[fixture:
direction-and-accessibility/accdescr-two-semicolons-tab-before-directive-runs-collapsed]
[fixture:
direction-and-accessibility/accdescr-two-semicolons-tab-and-directive-after-runs-collapsed]
[fixture:
direction-and-accessibility/accdescr-two-semicolons-comment-after-kept]
[fixture:
direction-and-accessibility/accdescr-directive-line-break-before-semicolon-runs-collapsed]
[fixture:
direction-and-accessibility/accdescr-directive-semicolon-before-semicolon-runs-collapsed]
[test: usecase: a no-break space between the two semicolons of an accDescr line]
[test: usecase: a no-break space between the two semicolons of an accTitle line]
[test: usecase: U+2028 between the two semicolons of an accTitle line] [test:
usecase: U+2028 before the first of the two semicolons of an accTitle line]
[test: usecase: U+2029 between the two semicolons of an accTitle line] [test:
usecase: U+2029 before the first of the two semicolons of an accTitle line]
[test: usecase: U+2028 between the two semicolons of an accDescr line] [test:
usecase: U+2028 before the first of the two semicolons of an accDescr line]
[test: usecase: U+2029 between the two semicolons of an accDescr line] [test:
usecase: U+2029 before the first of the two semicolons of an accDescr line]
[test: usecase: a no-break space after the last of the two semicolons of an
accTitle line] [test: usecase: spaces and a no-break space after the last of the
two semicolons of an accTitle line] [test: usecase: a no-break space and a
directive after the last of the two semicolons of an accTitle line] [test:
usecase: a no-break space and a comment after the last of the two semicolons of
an accTitle line] [test: usecase: a no-break space after the last of the two
semicolons of an accDescr line] [test: usecase: spaces and a no-break space
after the last of the two semicolons of an accDescr line] [test: usecase: a
no-break space and a directive after the last of the two semicolons of an
accDescr line] [test: usecase: a no-break space and a comment after the last of
the two semicolons of an accDescr line] [fixture:
direction-and-accessibility/accdescr-directive-end-two-comment-lines-blanks-dropped]
[fixture:
direction-and-accessibility/accdescr-trailing-directive-blanks-dropped]
[fixture:
direction-and-accessibility/acctitle-directives-before-text-end-directives-gap-kept]
[fixture:
direction-and-accessibility/accdescr-directive-before-text-trailing-directive-blanks-dropped]
[fixture:
direction-and-accessibility/acctitle-directive-after-semicolon-text-end-blanks-dropped]
[fixture:
direction-and-accessibility/accdescr-directive-after-semicolon-run-text-end-blanks-dropped]
[fixture:
direction-and-accessibility/acctitle-directive-after-inner-directive-text-end-blanks-dropped]
[fixture:
direction-and-accessibility/acctitle-directives-after-semicolon-text-last-gap-printed]
[fixture:
statements-and-semicolons/acc-title-ignored-semicolon-then-two-directives]
[fixture:
direction-and-accessibility/acctitle-directive-before-text-directive-lines-end-blanks-dropped]
[test: usecase accTitle: U+2028 in the text before the last directive] [test:
usecase accDescr: U+2029 in the text before the last directive] [test: usecase
accTitle: U+2028 between a `;` that ends the text and a directive] [test:
usecase accTitle: U+2029 between a `;` that ends the text and a directive]
[test: usecase accDescr: U+2028 between a text that holds a `;` and a directive]
[test: usecase accTitle: spaces, U+2028, and spaces between a `;` and a
directive] [test: usecase accTitle: U+00A0 between a `;` and a directive] [test:
usecase accTitle: U+2028 between a `;` and two directives that touch each other]
[test: usecase accTitle: a directive before the text, and U+2028 between a `;`
and a directive] [test: usecase accTitle: U+2028 between a `;` that the line
rule ignores and a directive] [test: usecase accTitle: U+200B and U+2028 between
a `;` and a directive] [test: usecase accTitle: U+0085 between a `;` and a
directive is no blank] [test: usecase accTitle: U+2028 between a `;` and a
directive at the end of the text] [test: usecase accDescr: a run of spaces in
the text, and U+2028 between a `;` and a directive] [test: usecase accTitle:
U+2028 after the last of two `;` and before a directive] [test: usecase
accTitle: a `;` that the line rule ignores and a directive over a line break]
[test: usecase accDescr: a `;` that the line rule ignores and a directive over a
line break] [test: U+200B and U+2028 after an ignored semicolon, then a
directive and a space at the end of an accessibility line] [test: a directive
before an ignored semicolon, U+200B and U+2028, then a directive and a space at
the end of an accessibility line] [test: U+200B and U+2028 after an ignored
semicolon at the end of an accessibility line] [test: a no-break space between
an ignored semicolon and a directive] [test: a directive before an ignored
semicolon, and a no-break space between it and a directive] [test: spaces and a
no-break space between an ignored semicolon and a directive] [test: a no-break
space after an ignored semicolon at the end of a line] [test: a directive before
an ignored semicolon and a no-break space after it at the end of a line]

[fixture:
direction-and-accessibility/acctitle-trailing-directive-blanks-dropped]
[fixture: direction-and-accessibility/direction-values] [fixture:
direction-and-accessibility/a11y-padding] [fixture:
direction-and-accessibility/a11y-empty-distinct] [fixture:
direction-and-accessibility/a11y-block-value] [fixture:
direction-and-accessibility/a11y-trimmed] [fixture:
direction-and-accessibility/a11y-next-line-is-node] [fixture:
direction-and-accessibility/a11y-comment-empty] [fixture:
direction-and-accessibility/a11y-closer-aligned] [fixture:
direction-and-accessibility/all-directions] [fixture:
direction-and-accessibility/literal-directives-semicolons] [fixture:
direction-and-accessibility/empty-block-lines]

Input (escaped): `"usecase-beta\ndirection  TD\nA\ndirection\tBT\ndirection RL"`

Output
([direction-and-accessibility/direction-values-output.mmd](../tests/fixtures/usecase/direction-and-accessibility/direction-values-output.mmd)):

```mmd
usecase-beta
  direction TB
  A
  direction BT
  direction RL
```

Input (escaped): `"usecase-beta\naccDescr{ a }\nA[Keyword gap]"`.

Output
([direction-and-accessibility/keyword-brace-touching-output.mmd](../tests/fixtures/usecase/direction-and-accessibility/keyword-brace-touching-output.mmd)):

```mmd
usecase-beta
  accDescr: a
  A[Keyword gap]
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
U+2029 is dropped with the whitespace beside it. The whitespace before a `;`
that the line rule ignores is printed as one space there, unless a line of the
block before that of the `;` holds text, a comment, or a directive, where it
stays as written. Directives written right after the `{`, with no whitespace
between them, are not counted there. With no such line before it, it is one
space too where only whitespace and `;` follow the `;` on its line, only comment
lines, directive lines, and empty lines follow that line, the last of them holds
a comment, and the `}` stands at the start of the line right after it. A
directive line or an empty line between the last comment line and the `}` keeps
it as written. Where such a `;` stands on the line of the `{`, the block stays
as written if a U+2028 or a U+2029 follows it on that line, or if another `;`,
with only whitespace and directives between them, stands before it. Where only
whitespace and directives follow such a `;` up to a `}` on its line, the
whitespace before the `;` is not printed, except where a U+2028 or a U+2029
follows the `;`. The block stays as written where a whitespace character other
than a space or a tab stands between the `;` and a directive after it, and where
another `;`, with only whitespace and directives between them, stands before it
on the line of the `{`. Where the block does not stay as written and no U+2028
or U+2029 stands in the whitespace before the `}`, one space stands before the
`}` where whitespace stood before it, and none where none did. The formatter
keeps a whitespace character other than a space, a tab, or a form feed at the
end of a line of text, such as a no-break space, as written where the block
keeps its braces and something other than whitespace follows it before the `}`.
Elsewhere it prints it as it prints spaces and tabs there. At the end of a line
of text other than the last, a no-break space and a U+3000 change the accessible
text, so they stay as written.

[test: accessibility blocks: usecase runs before an ignored semicolon that text
follows] [test: accessibility blocks: usecase runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: usecase runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
usecase no-break space before a comment line stays] [test: accessibility blocks:
usecase no-break space before a directive line after text stays] [test:
accessibility blocks: usecase no-break space in a block printed with the colon
is left out] [test: accessibility blocks: usecase no-break space on the line of
the brace before a comment line] [fixture:
direction-and-accessibility/block-run-before-ignored-semicolon] [fixture:
direction-and-accessibility/acc-descr-line-trailing-spaces-kept] [fixture:
direction-and-accessibility/block-trailing-tab] [fixture:
direction-and-accessibility/block-trailing-before-comment-line] [fixture:
direction-and-accessibility/block-trailing-before-directive-line] [fixture:
direction-and-accessibility/block-trailing-before-closed-directive] [fixture:
direction-and-accessibility/block-trailing-semicolon] [fixture:
direction-and-accessibility/block-trailing-text-on-brace-line] [test:
accessibility blocks: usecase no-break-space-at-line-ends] [test: accessibility
blocks: usecase line-separator-at-the-end-of-a-block-on-one-line] [test:
accessibility blocks: usecase line-separator-after-the-opening-brace] [test:
accessibility blocks: usecase whitespace-before-line-separators-kept] [test:
accessibility blocks: usecase whitespace-at-the-end-of-the-text] [test:
accessibility blocks: usecase
ignored-semicolon-on-the-brace-line-then-U+2028-kept] [test: accessibility
blocks: usecase
no-break-space-between-an-ignored-semicolon-and-a-directive-converted] [test:
accessibility blocks: usecase
ignored-semicolon-after-another-before-the-brace-on-the-brace-line-converted]
[test: accessibility blocks: usecase
U+2029-after-an-ignored-semicolon-before-the-brace] [test: accessibility blocks:
usecase spaces-after-a-U+2028-before-the-brace-kept] [test: accessibility
blocks: usecase line joined by a comment line keeps its spaces] [test:
accessibility blocks: usecase line joined by a comment line before the brace]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body.

[fixture: direction-and-accessibility/blank-line-run-collapsed] [fixture:
direction-and-accessibility/blank-lines-at-the-start-dropped] [fixture:
direction-and-accessibility/blank-lines-at-the-end-dropped]

### Blank lines

Reuse [class blank grouping](./class.md#blank-lines): collapse ordinary blank
runs to one and drop diagram/boundary-edge blanks. ASCII space/tab-only lines
are ordinary blanks, including after native bare comments and around standalone
directives. Values, native metadata, JSON, directives and protected
common-region joins keep their own blank lines. Removing a blank line inside a
markdown label changes the SVG. No C4 recovery-gap or Ishikawa blank-pairing
rule is imported.

[fixture: blank-lines/blank-runs] [fixture: blank-lines/blank-boundary]
[fixture: blank-lines/blank-comments] [fixture: blank-lines/blank-in-value]
[fixture: blank-lines/directives-and-boundary-edges] [corpus fixture:
usecase/comment-markdown-empty-line]

Input (escaped): `"usecase-beta\nsystemBoundary Box\n\nactor U\n\n\nA\n\nend"`

Output
([blank-lines/blank-boundary-output.mmd](../tests/fixtures/usecase/blank-lines/blank-boundary-output.mmd)):

```mmd
usecase-beta
  systemBoundary Box
    actor U

    A
  end
```

### Comments

Comments align with nearby statements, with declarations before boundary `end`,
retaining comment text except for line-end spaces and tabs, which are dropped
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) unless they
follow a `%%` with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. Comments before the header stand at
column one. The first column reads better than the written indentation, for the
reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: system-boundaries/boundary-header-comment-empty] [test: usecase:
terminal-comment-tab]

A native comment starts only at an ASCII-HWS-only physical-line prefix and runs
through LS/PS to LF/EOF; bare percent and non-directive brace forms are comments
here. There is no native trailing statement comment: inline percent text remains
label/note/CSS/accessibility content where allowed. Common comment regions apply
earlier in all contexts; preserve their swallowed suffixes, joins and later
columns because joining a swallowed comment line to its continuation inside a
markdown label is rejected. No Agentflow size branch applies.

[fixture: comments/comments-align] [fixture: comments/comments-bare] [fixture:
comments/comment-marks-inline-label] [test: usecase: comment-region-join]
[corpus fixture: usecase/div-comment-preheader-bare] [fixture:
comments/div-preheader-braces] [fixture: comments/inline-note-css-accessibility]
[fixture: comments/common-region-inside-values]

Where the line after a common comment region holds text, which the region joins
to what stands before it, the statement is printed as a statement without a
region. The region, a U+2028 or U+2029 that its comment line starts after, the
text of the values that hold the region, and the whitespace at the start of the
line that it joins stay as written, but for the one space before the comment
line in a stereotype (see [Stereotypes](#stereotypes)). The padding at the ends
of those values follows the same rules as without a region. So `actor  A  <<x`,
U+2028, `%% c`, a line break, and `y  >>` is printed `actor A <<x`, U+2028,
` %% c`, a line break, and `y>>`.

In an `accDescr` block, where the line that the region joins holds only the `}`,
the whitespace before the `}` does not stay: the `}` stands at the indentation
of the statement. Where the region stands before all text of the block,
whitespace between the `{` and the U+2028 or U+2029 stays as written. In a block
whose interior holds only whitespace and such a region, the comment line stands
on a line of its own, as in a block without the U+2028 or U+2029.

[test: usecase: a comment region before the closer of an accDescr block] [test:
usecase: a comment region before the text of an accDescr block] [test: usecase:
a comment region after U+2029 before the text of an accDescr block] [test:
usecase: a comment region after U+2029 as the whole interior of an accDescr
block]

[test: usecase: a comment region in the stereotype of an actor, spaces around
it] [test: usecase: a comment region in the stereotype of a use case, spaces
around it] [test: usecase: a comment region in the stereotype of a relationship
endpoint, spaces around it] [test: usecase: a comment region in a relationship
label, spaces around it] [test: usecase: a comment region in a note, spaces
around it] [test: usecase: a comment region in the parentheses of an actor
label, spaces around it] [test: usecase: a comment region in an accTitle line,
spaces around it] [test: usecase: a comment region in an accDescr line, spaces
around it] [test: usecase: a comment region in the metadata of an actor, spaces
around it] [test: usecase: a comment region in a boundary title, spaces around
it] [test: usecase: a comment region in a list of actors, spaces around it]
[test: usecase: a comment region in a declaration with a class suffix, spaces
around it] [test: usecase: a comment region in the head of a JSON table, spaces
around it] [test: usecase: a comment region in a classDef statement, spaces
around it] [test: usecase: a comment region in an accDescr block, spaces around
it] [test: usecase: a comment region in a bracket label, spaces around it]
[test: usecase: a comment region in the metadata of a quoted target, spaces
around it] [test: usecase: a comment region in a style statement, spaces around
it] [test: usecase: a comment region in an endpoint stereotype, a directive
before the target] [test: usecase: a comment region in an endpoint stereotype, a
comment line after the statement] [test: usecase: a comment region in an
endpoint stereotype, empty lines after the statement] [test: usecase: a comment
region as the whole interior of an accDescr block] [test: usecase: a comment
region in label parentheses that hold only spaces] [test: usecase: a comment
region after U+2029 in a stereotype, spaces around it]

Where the directive stands on the line of that character and a value follows the
comment line, a U+2028 or U+2029 before a directive and a comment line at the
start of an `accTitle:` or `accDescr:` value stays under the same conditions as
at the start of a stereotype (see [Stereotypes](#stereotypes)), and one space
follows the colon. In `accTitle:  `, U+2029, `%%{x}%%`, a line break, U+2028,
`%% c`, a line break, and `foo`, both characters stay and `foo` remains the
title.

[test: usecase: U+2029, a directive, and a comment line at the start of the text
of an accTitle line] [test: usecase: U+2028, a directive, and a comment line at
the start of the text of an accDescr line] [test: usecase: accTitle comment
after U+2029, a directive, LF and U+2028]

Input (escaped): `"usecase-beta\n%%\n%%{}%%\nA"`

Output
([comments/comments-bare-output.mmd](../tests/fixtures/usecase/comments/comments-bare-output.mmd)):

```mmd
usecase-beta
  %%
  %%{}%%
  A
```

The text after a U+2028 or U+2029 that follows the text of an `accTitle:` or an
`accDescr:` line is a line of its own. A directive and a comment on that line
are printed as on a line after a line feed, with one space between them, also
where they were written touching. Prettier prints `/*x*/  // c` as `/*x*/ // c`,
so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between the directive and the comment where whitespace was written: spaces,
tabs, or another whitespace character that is no U+2028 or U+2029. Prettier
prints a no-break space, a form feed, a vertical tab, U+3000, U+FEFF, U+1680,
U+202F, U+205F, and each of U+2000 to U+200A between `/*x*/` and `// c` as one
space too, in every parser of JavaScript (the stylesheet languages reject most
of them), and every version that counts draws the printed text the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: usecase: an accTitle line, U+2028, a directive, two spaces, and a
comment] [test: usecase: an accTitle line, U+2028 right after the text, a
directive, two spaces, and a comment] [test: usecase: an accDescr line, U+2028,
a directive, two spaces, and a comment] [test: usecase: an accTitle line,
U+2028, a directive touching a comment] [test: usecase: an accTitle line,
U+2028, a directive, a tab, and a comment] [test: usecase: an accTitle line,
U+2029, a directive, two spaces, and a comment] [test: usecase: an accTitle
line, U+2028, a directive, a no-break space, and a comment] [test: usecase: an
accTitle line, U+2028, a directive, U+3000, and a comment] [test: usecase: an
accTitle line, U+2028, a directive, a form feed, and a comment] [test: usecase:
an accTitle line, U+2028, a directive, a vertical tab, and a comment] [test:
usecase: an accTitle line, U+2028, a directive, U+FEFF, and a comment] [test:
usecase: an accTitle line, U+2028, a directive, U+2002, and a comment] [test:
usecase: an accTitle line, U+2028, a directive, two no-break spaces, and a
comment] [test: usecase: an accTitle line, U+2028, a directive, a space and a
no-break space, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2000, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2001, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2003, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2004, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2005, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2006, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2007, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2008, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+2009, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+200A, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+1680, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+202F, and a comment] [test: usecase: an accTitle line, U+2028, a
directive, U+205F, and a comment]

### Directives

Reuse [shared directive attachment](./class.md#directives): removal supplies no
separator. Keep directive contents, order and multiline columns; align
standalone directives, and place a directive within a printed line as under
[flowchart's Directives](./flowchart.md#directives). The interior of a directive
stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. A directive on a line of its own stands at the level of the surrounding
statements. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line inside a block one level deeper than the line that
opens it, as Prettier prints the lines inside a block.

[fixture: system-boundaries/boundary-id-title-directed-gap] [fixture:
arrows/semantic-operator-directives] [fixture:
arrow-id-boundaries/arrow-marker-both-gap-sides] [fixture:
usecase/directives/directive-star-interior-moved]

Header-line directives remain with the header. A directive after the header
stays on the header's line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves it there, as
Prettier keeps a comment that is written after a statement, as in `x = 1; // c`,
on that line. Value-side gaps and opaque JSON remain exact apart from
[JSON table margins](#json-tables), including separate JSON id/`@`/brace
boundaries. The gaps of a style are printed as
[Classes and styles](#classes-and-styles) says, also where the style holds a
directive.

[fixture: classes-and-styles/css-name-multiline-directive] [fixture:
json-tables/json-prefix-id-at-multiline-directive]

Native `@{`, unquoted words and arrows stay atomic. EOF-reaching directives keep
their content and semicolon stops keep their place; quoted native keys/scalars
may contain directive fragments.

[fixture: native-metadata/metadata-key-multiline-directive] [fixture:
native-metadata/metadata-scalar-multiline-directive] [fixture:
directives/directives-align] [fixture: directives/directives-ordinary-gap]
[fixture: directives/directives-touch] [fixture:
directives/directives-value-gap] [fixture: directives/directives-multiline]
[fixture: directives/directives-json-prefix] [corpus fixture:
usecase/directive-after-header] [fixture: directives/directives-open-eof]
[fixture: directives/directives-native-key-quoted] [fixture:
directives/directives-css-value] [fixture: directives/directives-gap-prefix-o]
[fixture: directives/directives-header-spaced] [fixture:
directives/header-at-eof] [fixture: directives/before-boundary-end] [fixture:
directives/open-word-stop]

Input (escaped): `"usecase-beta\nactor  %%{init: {}}%%  User"`

Output
([directives/directives-ordinary-gap-output.mmd](../tests/fixtures/usecase/directives/directives-ordinary-gap-output.mmd)):

```mmd
usecase-beta
  actor %%{init: {}}%% User
```

### Multiline values and order

Reuse [C4 value columns](./c4.md#multiline-values) and
[flowchart's no-wrapping rule](./flowchart.md#line-wrapping): authored lines and
columns are characters, and `printWidth` does not wrap long statements. Keep
markdown, JSON, directives and common-region continuations; ordinary strings and
stereotypes gain no physical newline. Usecase is line-oriented, so a structural
newline can reject a relationship: `A-->` followed by `B` on the next line is
rejected, and adding a physical newline after the arrow of
`LongSource-->LongTarget` is rejected. Markdown strings, JSON and description
blocks can hold real newlines because those are value text. Description-body
columns follow [Direction and accessibility](#direction-and-accessibility).
Native metadata structure follows its own rule.

[fixture: native-metadata/metadata-key-multiline-directive] [fixture:
native-metadata/metadata-scalar-multiline-directive]

Repeated compatible declarations, boundaries, relationships, notes, class
definitions/assignments and updates stay in source order, even when a shorter
representation would have the same Db. Do not join physical statements or print
the resolved model.

[fixture: multiline-values-and-order/no-wrap] [fixture:
multiline-values-and-order/multiline-markdown] [fixture:
multiline-values-and-order/repeated-order] [fixture:
multiline-values-and-order/wrap-arrow-kept] [fixture:
multiline-values-and-order/repeated-notes-and-updates]

Input (escaped):
`"usecase-beta\nVeryLongSourceIdentifier-- a deliberately long label -->VeryLongTargetIdentifier"`

Output
([multiline-values-and-order/no-wrap-output.mmd](../tests/fixtures/usecase/multiline-values-and-order/no-wrap-output.mmd)):

```mmd
usecase-beta
  VeryLongSourceIdentifier -- "a deliberately long label" --> VeryLongTargetIdentifier
```

### Trailing whitespace

Reuse [exterior cleanup](./c4.md#trailing-whitespace): remove harmless ASCII
spaces/tabs after completed structural forms and final CSS components. The
padding around the colon of a CSS declaration follows
[Classes and styles](#classes-and-styles). Accessibility lines and stereotype
boundaries normalize exterior whitespace by their sibling rules.

[fixture: stereotypes/side-padding]

Quoted/markdown values, JSON, native property strings and directive contents
keep their trailing characters; comments follow [Comments](#comments). A native
icon string keeps its trailing characters as written; a string in a JSON table
keeps them because removing them changes the SVG; a markdown label keeps them
because removing them changes the drawing.

[fixture: trailing-whitespace/trailing-values] [fixture:
trailing-whitespace/opaque-and-metadata-lines] [test: usecase:
terminal-comment-tab] [test: usecase: terminal-a11y-tab]

Unicode characters are not automatically exterior HWS; no dangling null CSS
style is synthesized.

[fixture: trailing-whitespace/trailing-exterior] [fixture:
trailing-whitespace/trailing-values] [fixture:
trailing-whitespace/trailing-global-trim-kept] [fixture:
trailing-whitespace/opaque-and-metadata-lines]

Input (escaped):
`"usecase-beta  \nactor U \t\nA-->B  \nA@{ }\t\nstyle A fill:red \t"`

Output
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/usecase/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
usecase-beta
  actor U
  A --> B
  A@{}
  style A fill: red
```

### Line terminators

Reuse shared [line endings](./compatibility.md#line-endings): Mermaid normalizes
physical CR/CRLF to LF before reading, and output follows `endOfLine`, including
inside metadata, JSON, markdown, accessibility, CSS and directives. LS/PS remain
contextual characters in labels, stereotype text, notes, quoted native/CSS
values, accessibility and comments; accessibility and stereotype exterior
whitespace follows their normalization rules. Interior U+2028 and U+2029 in
stereotype text stay as written, and mermaid.js rejects replacing them with LF,
with either layout. In accessibility text, replacing them with a space changes
the accessible text; note labels and quoted native metadata and CSS values keep
them as written. A U+2028 inside the stereotype of a use case diagram stays as
written: leaving it out changes the drawing, and replacing it with a space
changes the accessible name of the node, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A U+2028 inside the text of a note of a use case diagram stays as written:
leaving it out changes the drawing, and replacing it with a space changes the
accessible name of the note, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Native comments continue through these characters; replacing one with LF can
expose text that mermaid.js reads as part of the comment.

[corpus fixture: usecase/gram-stereotype-u2028] [corpus fixture:
usecase/lex-native-label-separators] [corpus fixture:
usecase/lex-native-single-quote-comment-region-ls] [corpus fixture:
usecase/lex-css-quoted-component-line-separator-then-comment-line] [corpus
fixture: usecase/lex-accessibility-line-separators] [corpus fixture:
usecase/comment-u2028] [test: use case: a U+2028 inside a stereotype] [test: use
case: a U+2028 inside the text of a note]

[test: usecase: a11y-unicode-exterior] [test: usecase:
stereotype-unicode-exterior-padding]

In JSON they remain opaque string or structural content. Native comments
continue through them to LF, and textual semicolon segments retain their Unicode
boundaries. A U+2028 inside a string of the JSON table of a use case diagram,
where the text ends after the table, stays as written: leaving it out changes
the drawing, and replacing it with a space changes the accessible name of the
node, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A U+2028 or a U+2029 between the braces of the table and outside its strings
stays as written too: JSON reads neither as whitespace, every version that
counts rejects the table that holds one (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
and the formatter repairs no rejected text. Rejected default id/gap/property/CSS
placements are not repaired. Leading common trivia alone uses the broader
whitespace set. The shared file-leading BOM and frontmatter limitation remains.
Escaped tests keep these characters out of package files. For example,
`"usecase-beta\rA\rA-->B\r"` prints `"usecase-beta\n  A\n  A --> B\n"`.

[test: use case: a U+2028 before the first key of a JSON table] [test: use case:
a U+2029 before the first key of a JSON table] [test: use case: a U+2028 before
the closing brace of a JSON table] [test: usecase: eol-cr] [test: usecase:
eol-crlf] [test: usecase: eol-output-cr] [test: usecase: eol-output-crlf] [test:
usecase: unicode-labels] [test: usecase: unicode-stereotype] [test: usecase:
unicode-native-metadata] [test: usecase: unicode-json-string] [test: usecase:
unicode-a11y] [test: usecase: unicode-comment] [test: usecase:
unicode-comment-to-lf-kept] [test: usecase: unicode-metadata-separator-opaque]
[test: usecase: bom-leading] [test: usecase: unicode-note] [test: usecase:
eol-cr-all-modes] [test: usecase: unicode-css-string] [test: usecase:
unicode-joined-native-metadata] [test: usecase: unicode-semicolon-segments]
[test: usecase: crlf-metadata-blank-lines] [test: usecase: nbsp-css-string]
[test: usecase: unicode-boundary-title] [test: usecase: crlf-output-values]
[test: use case: a U+2028 inside a string of a JSON table at the end of the
text]

A one-line `accTitle:` or `accDescr:` statement whose text ends at a U+2028 or
U+2029 that a comment line follows is printed as such a statement is printed
without the character, where the line after the comment line is empty, holds
directives that touch each other and nothing else, or is not there: the comment
goes to a line of its own, the colon has one space after it where the statement
has text, and nothing after it where the value is empty or only whitespace, and
the whitespace at the end of the text goes. It is the form that the second
formatting printed from the first form, so that formatting twice changes
nothing. An editor can show the U+2028 or U+2029 as a wider gap, as a mark, or
as nothing, so that the text of the statement would seem to go on into the
comment; mermaid.js ends the text there, and with a line break in place of the
character the text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
Comment lines that follow each other count as one comment line, and the line
after the last of them decides. Where a statement or a `;` stands on the line
after the comment line, with or without a directive before it, the text of the
statement, the U+2028 or U+2029, the comment line, and that line stay as
written, except that the spaces and tabs at the end of that line are removed and
those before the text are printed as they are without a comment line. Where that
line holds no statement and no `;` but whitespace, the statement stays as
written: whitespace before a directive, after it, between directives, or alone
on the line stays. Where a statement or a `;` stands there, replacing the kept
U+2028 with LF changes the accessible text or is rejected.

[test: usecase: U+2028, a comment, and a semicolon on the next line after the
text of an accTitle line] [test: usecase: U+2028, a comment, and a semicolon and
tabs on the next line after the text of an accTitle line] [test: usecase:
U+2028, a comment, and an indented statement on the next line after the text of
an accTitle line] [test: usecase: U+2028, a comment, and a semicolon on the next
line after the text of an accDescr line] [test: usecase: U+2028, a comment, and
an empty line after the text of an accTitle line] [test: usecase: U+2028, a
directive, a comment, and an empty line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an empty line after the text of an
accDescr line with a tab before it] [test: usecase: U+2028, a comment, and an
empty line after an accTitle line without text] [test: usecase: U+2029, a
comment, and an empty line after the text of an accTitle line] [test: usecase:
U+2028, a comment, and a directive line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an empty line after the text of an
accDescr line with a tab inside] [test: usecase: U+2028, a comment, and a
statement on the next line after the text of an accTitle line] [test: usecase:
U+2028, a comment, and a line of whitespace after the text of an accTitle line]
[test: usecase: U+2028 and a comment at the end of the text after the text of an
accTitle line] [test: usecase: U+2028, a comment, and a line of two touching
directives after the text of an accTitle line] [test: usecase: U+2028, a
comment, and a directive line with a space before it after the text of an
accTitle line] [test: usecase: U+2028, a comment, and a directive line with a
space after it after the text of an accTitle line] [test: usecase: U+2028, a
comment, and a line of two directives with a space between them after the text
of an accTitle line] [test: usecase: U+2028, a comment, and a directive line
with a semicolon after the text of an accTitle line] [test: usecase: U+2028, a
comment, and a directive and a statement on the next line after the text of an
accTitle line] [test: usecase: U+2028, two comments that touch, and an empty
line after the text of an accTitle line] [test: usecase: two U+2028, a comment,
and an empty line after the text of an accTitle line] [test: usecase: U+2029, a
comment, and a directive line after the text of an accDescr line] [test:
usecase: U+2029, a comment, and a directive line with a space before it after
the text of an accDescr line] [test: usecase: U+2029, a comment, and a line of
whitespace after the text of an accDescr line] [test: usecase: U+2028, two
comments that touch, and a statement on the next line after the text of an
accTitle line] [test: usecase: U+2028 and two comments that touch at the end of
the text after the text of an accTitle line] [test: usecase: U+2028 and a
directive that is not closed after the text of an accTitle line] [test: usecase:
U+2028, a comment, and an empty line after an accTitle line whose text holds an
ignored semicolon] [test: usecase: U+2028, a comment, and a directive that is
not closed after the text of an accTitle line] [test: usecase: U+2028, a
comment, and an empty line after an accTitle line of whitespace] [test: usecase:
U+2028, a comment that ends in a semicolon, and an empty line after an accDescr
line whose text holds an ignored semicolon] [test: usecase: spaces, U+2028, a
comment, and an empty line after an accTitle line whose text holds an ignored
semicolon] [test: usecase: spaces, U+2029, a comment that touches it, and an
empty line after an accDescr line whose text holds another semicolon and an
ignored semicolon] [test: usecase: spaces, U+2028, a comment, and an empty line
after an accDescr line whose text holds runs of spaces and an ignored semicolon]
[test: usecase: spaces, U+2028, a comment, and an empty line after an accTitle
line whose text holds runs of spaces and an ignored semicolon] [test: usecase:
spaces, U+2029, a comment, and an empty line after an accDescr line whose text
holds runs of spaces, another semicolon, and an ignored semicolon] [test:
usecase: spaces, U+2029, a comment, and an empty line after an accTitle line
whose text holds runs of spaces, another semicolon, and an ignored semicolon]
[test: usecase: U+2028, two comments that touch, and a line of whitespace after
the text of an accTitle line] [test: usecase: a comment region in an accTitle
line, spaces around it]

### Frontmatter YAML

Safe configuration is formatted with Prettier's YAML formatter, as Prettier does
for YAML anywhere ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)),
while malformed bodies, HTML tag starts in written/formatted YAML and formatted
delimiter hazards retain their reading. The `---` lines are printed without the
spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Keep comments
and directives before the header; frontmatter title is not an accessibility
statement, and usecase clears the common title at this pin. YAML uses the shared
positive minimum even with `tabWidth: 0`, while the body remains zero. HTML
cross-frontmatter cases use the specified body-only reading without rewriting
body quotes to imitate raw Mermaid.

[fixture: frontmatter-yaml/frontmatter-safe] [corpus fixture:
usecase/div-frontmatter-malformed] [fixture:
frontmatter-yaml/frontmatter-indented] [fixture:
frontmatter-yaml/frontmatter-html-guard] [fixture:
frontmatter-yaml/frontmatter-delimiter-guard] [fixture:
frontmatter-yaml/frontmatter-zero] [fixture:
frontmatter-yaml/frontmatter-zero-scalar] [corpus fixture:
usecase/div-html-frontmatter-acc-title-db] [fixture:
frontmatter-yaml/closing-padding-and-trivia] [fixture:
frontmatter-yaml/body-only-html-reading] [fixture:
frontmatter-yaml/malformed-title] [fixture:
frontmatter-yaml/ineffective-title-types]

Input (escaped):
`"---\ntitle:   T\nconfig: {usecase: {useMaxWidth:  true}}\n---\nusecase-beta\nA"`

Output
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/usecase/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: T
config: { usecase: { useMaxWidth: true } }
---
usecase-beta
  A
```

### Final newline

Reuse the [shared file ending](./c4.md#final-newline): ordinary accepted input
ends with exactly one configured newline, including header-only input, bare
comments and empty accessibility lines. Padding kept by each value's rule stays
before it; accessibility exterior whitespace is trimmed by its rule. The final
line break follows an EOF-reaching directive too.

[test: usecase: terminal-comment-tab] [test: usecase: terminal-a11y-tab]

Exterior terminal directive whitespace follows the shared range rule. Rejected
syntax is never rescued by adding an ending.

[fixture: final-newline/final-ordinary] [fixture:
final-newline/final-bare-comment] [fixture: final-newline/final-value-padding]
[fixture: final-newline/final-open-directive] [fixture:
final-newline/empty-title-and-bare-comment] [fixture:
final-newline/directive-exterior-whitespace] [corpus fixture:
usecase/db-acctitle-eof]

Input (escaped): `"usecase-beta\nA\n\n\n"`

Output
([final-newline/final-ordinary-output.mmd](../tests/fixtures/usecase/final-newline/final-ordinary-output.mmd)):

```mmd
usecase-beta
  A
```

### Markdown fences

Reuse shared [Markdown containers](./compatibility.md#markdown-code-blocks):
apply these rules to the dedented payload, while the host supplies fence, list
and quote indentation. Fixed host tests cover stereotype suffixes, native
metadata, JSON, multiline values, directives, zero width, tabs, an empty header
and declined failures.

[test: usecase Markdown: stereotype-suffixes]

Accessibility lines trim exterior whitespace in standalone files and Markdown:
`accTitle:  Title  ` becomes `accTitle: Title` in both.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space for
spaces and tabs after the colon of the key and removes spaces and tabs at the
end of the line, as Prettier prints the YAML `accTitle:  Title  ` as
`accTitle: Title`. Declined fences receive only the host's whitespace/EOL
handling.

[fixture: markdown-fences/markdown-top-payload] [fixture:
markdown-fences/markdown-list-payload] [test: usecase Markdown: top-level]
[test: usecase Markdown: list] [test: usecase Markdown: block-quote] [test:
usecase Markdown: zero-metadata] [test: usecase Markdown: tabs-boundary] [test:
usecase Markdown: json] [test: usecase Markdown: multiline-value] [test: usecase
Markdown: directives] [test: usecase Markdown: last-value-padding] [test:
usecase Markdown: rejected-payload] [test: usecase Markdown: empty-header]

Input (escaped): `"usecase-beta\nactor U\nU-->A"`

Output
([markdown-fences/markdown-top-payload-output.mmd](../tests/fixtures/usecase/markdown-fences/markdown-top-payload-output.mmd)):

```mmd
usecase-beta
  actor U
  U --> A
```
