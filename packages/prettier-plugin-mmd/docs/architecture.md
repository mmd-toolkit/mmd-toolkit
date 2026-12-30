# Architecture formatting rules

Japanese version: [architecture.ja.md](./architecture.ja.md)

The printer follows the 29 adopted items using the authored AST and shared
flat-body layouts. The rules below explain each formatting choice; compatibility
limits are in [compatibility.md](./compatibility.md).

## Rules

### Header

Print `architecture-beta` at column one. Move an ordinary first statement below
it, as [sequence](./sequence.md#statements-one-per-line) and
[ER](./er.md#statements-one-per-line) diagrams move a statement written on the
line of their header;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the first statement its line. A header at column one is easier to find than an
indented one. Keep empty bodies. Hidden boundaries and the lines that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) keeps take
precedence; never invent a glued keyword.

[fixture: architecture/hidden-boundaries/header-and-statement]

[fixture: architecture/header/header-empty]

[fixture: architecture/header/header-inline-accessibility]

[fixture: architecture/header/header-inline-description]

[corpus fixture: architecture/header-inline-group]

[corpus fixture: architecture/header-inline-service]

[corpus fixture: architecture/header-inline-junction]

[corpus fixture: architecture/header-inline-edge]

[corpus fixture: architecture/header-inline-align]

[corpus fixture: architecture/common-all]

[corpus fixture: architecture/header-glued-service]

[corpus fixture: architecture/header-letter-suffix]

Input (escaped): `"architecture-beta accTitle: Topic\n"`.

Output
([header/header-inline-accessibility-output.mmd](../tests/fixtures/architecture/header/header-inline-accessibility-output.mmd)):

```mmd
architecture-beta
  accTitle: Topic
```

### Indentation

Ordinary declarations, edges, alignments, common statements and standalone
trivia stand one configured step below the header.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these lines one
level deeper than the header, as Prettier prints the lines inside a block. The
body is flat: `in` is a reference, not nesting. `tabWidth: 0` gives zero spaces;
`useTabs` gives one tab even at width zero, because architecture columns have no
grammatical meaning. A level is what Prettier's `tabWidth` and `useTabs` options
say, as [pie](./pie.md#indentation), [packet](./packet.md#indentation),
[gitgraph](./gitgraph.md#indentation), [info](./info.md#indentation),
[radar](./radar.md#indentation), and [wardley](./wardley.md#indentation) print
it, and as Prettier indents JavaScript: in `if (a) { b }` there are zero spaces
before `b` at `tabWidth: 0` and one tab with `useTabs`. Other value continuation
columns, hidden closers and the hidden forms of a retained prefix stay written.

[fixture: architecture/indentation/indent-four]

[fixture: architecture/indentation/indent-tabs]

[fixture: architecture/indentation/indent-two]

[fixture: architecture/indentation/indent-zero]

[fixture: architecture/indentation/zero-tabs]

Input (escaped): `"architecture-beta\nservice a\n"`.

Options: `{"tabWidth": 4}`.

Output
([indentation/indent-four-output.mmd](../tests/fixtures/architecture/indentation/indent-four-output.mmd)):

```mmd
architecture-beta
    service a
```

### Statements one per line

Print ordinary statements one per line, as
[flowchart](./flowchart.md#statements-one-per-line),
[sequence](./sequence.md#statements-one-per-line), and
[state](./state.md#statements-one-per-line) diagrams do;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. A common line value owns apparent keywords through physical EOL, so
do not split it. Semicolons are not statement separators; invalid adjacent
statements and empty descriptions used as component gaps remain failures.

A `;` on the line of the header, such as one in a string, does not by itself
keep a statement there (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: architecture/statements-one-per-line/line-value-owns-keywords]

[corpus fixture: architecture/gram-same-line-statements]

[corpus fixture: architecture/end-group-semicolon]

[corpus fixture: architecture/gram-empty-description-gap]

[corpus fixture: architecture/gram-empty-description-after-service]

Input (escaped): `"architecture-beta title t service a; junction j\n"`.

Output
([statements-one-per-line/line-value-owns-keywords-output.mmd](../tests/fixtures/architecture/statements-one-per-line/line-value-owns-keywords-output.mmd)):

```mmd
architecture-beta
  title t service a; junction j
```

### Declaration spacing

Use one space between the keyword and ID.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between the keyword and its ID, as Prettier prints `return  x`
as `return x;`. Print `group g(cloud)[G]`, `service a(server)[A]` and
`service a[A]`: touching parentheses and brackets make the attached parts read
as one node. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the touching `(` and `[` for spaces and tabs: Prettier prints no whitespace
before the `(` of a call and none before the `[` of an index (`f (a) [0]` is
printed `f(a)[0];`). [Block](./block.md#shapes) and
[mindmap](./mindmap.md#node-text) print the shape of a node touching its id too
(`A ("x")` is printed `A("x")`, and `a (x)` is printed `a(x)`). A quoted text
icon is an independent value, so print `service a "I" [A]`. Missing optional
parts stay absent. A directive in such a gap is placed as under
[Directives](./flowchart.md#directives). A gap that holds a hidden form keeps
its contact. A comment ends its line and has one space before it (see
[Comments](#comments)). A hidden form that stands before the `(` of an icon
keeps whether whitespace stands after it: in `service a %%{!x}%% (cloud)[A]`, a
`(` that touches the hidden form draws the node without its label `A` in every
version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
One that stands before the `[` of a label keeps the gap after it too: every
version that counts draws `service a (cloud) %%{!x}%%[A]` otherwise than with
the space, and rejects `service %%{!x}%%a[A]` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: architecture/declaration-spacing/label-hidden-form-gap-kept] [fixture:
architecture/declaration-spacing/id-hidden-form-gap-kept]

[fixture: architecture/global-directives/global-both-separated] [fixture:
architecture/declaration-spacing/icon-hidden-form-gap-kept] [fixture:
declaration-spacing/directive-between-components]

[fixture: architecture/declaration-spacing/double-text-icon]

[fixture: architecture/declaration-spacing/group-id]

[fixture: architecture/declaration-spacing/group-label]

[fixture: architecture/declaration-spacing/junction-id]

[fixture: architecture/declaration-spacing/named-group]

[fixture: architecture/declaration-spacing/named-service]

[fixture: architecture/declaration-spacing/service-id]

[fixture: architecture/declaration-spacing/service-label]

[fixture: architecture/declaration-spacing/single-text-icon]

Input (escaped): `"architecture-beta\ngroup  g (cloud) [Group]\n"`.

Output
([declaration-spacing/named-group-output.mmd](../tests/fixtures/architecture/declaration-spacing/named-group-output.mmd)):

```mmd
architecture-beta
  group g(cloud)[Group]
```

### Parent references

Put one space on each side of `in`, without column alignment (see
[Padding that lines a column up](./printed-form.md#padding-that-lines-a-column-up)).
This gives equivalent padding a consistent spelling while preserving explicit
references and their absence.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space for
spaces and tabs on each side of `in`: it is a mark between two things, as it is
in JavaScript, where Prettier prints `[G]in p` as `[G] in p` and `a  in   b` as
`a in b`, with one space on each side as for any other mark between two things.
Do not move declarations to resolve parents or turn membership into a nested
body. Swapping a `group` declaration and its parent `group` declaration is
rejected.

[fixture: architecture/parent-references/group-parent]

[fixture: architecture/parent-references/junction-parent]

[fixture: architecture/parent-references/service-parent]

[fixture: architecture/parent-references/lined-up-in]

[corpus fixture: architecture/lex-keyword-prefix-ids]

[corpus fixture: architecture/db-service-forward-parent]

[corpus fixture: architecture/db-junction-forward-parent]

Input (escaped): `"architecture-beta\ngroup p\ngroup g(cloud)[G]in\tp\n"`.

Output
([parent-references/group-parent-output.mmd](../tests/fixtures/architecture/parent-references/group-parent-output.mmd)):

```mmd
architecture-beta
  group p
  group g(cloud)[G] in p
```

### Named icons

Keep each icon name as written inside its parentheses, including leading symbols
and unknown names. The Db holds the icon name as it is written, and the drawing
looks the icon up by that name, so another spelling is another name and not
another form of the same name. The composite requires a nonempty unpadded name:
inserting spaces would reject accepted input. Rule 1 prints none for spaces and
tabs either: Prettier prints no whitespace inside parentheses (`f( a )` is
printed `f(a);`). A directive between complete components is placed as under
[Directives](./flowchart.md#directives): the gap is printed as without the
directive, and inside the parentheses of an icon it has no space, so the
directive touches the unit on each side.

[fixture: architecture/named-icons/leading-symbols] [fixture:
named-icons/directive-between-components]

[fixture: architecture/named-icons/unknown-name]

[corpus fixture: architecture/lex-icon-leading-symbols]

[corpus fixture: architecture/db-unknown-icon]

[corpus fixture: architecture/lex-icon-empty]

[corpus fixture: architecture/lex-icon-spaces]

[corpus fixture: architecture/lex-icon-text-parenthesized]

Input (escaped): `"architecture-beta\ngroup symbols (-:A_)\n"`.

Output
([named-icons/leading-symbols-output.mmd](../tests/fixtures/architecture/named-icons/leading-symbols-output.mmd)):

```mmd
architecture-beta
  group symbols(-:A_)
```

### Text icons

Keep each StringLiteral source span, including single/double quotes, opposite
quotes, empty text, escapes, padding and physical continuation lines, except
that a run of spaces and tabs inside the text is printed as one space (see
[Label content](#label-content)). `singleQuote` does not rewrite it. In
`'It\'s'`, the backslash escapes the apostrophe that would close the string;
changing only the wrapper to `"` would leave an escape before an apostrophe that
does not close that wrapper.

[fixture: architecture/text-icons/double-quote]

[fixture: architecture/text-icons/empty]

[fixture: architecture/text-icons/padding]

[fixture: architecture/text-icons/single-quote]

[corpus fixture: architecture/lex-string-conversion]

[corpus fixture: architecture/lex-string-number-escape]

[corpus fixture: architecture/directive-empty-text-icon]

Input (escaped): `"architecture-beta\nservice double\"a'\\n\\t\\q\\\\b\"\n"`.

Options: `{"singleQuote": true}`.

Output
([text-icons/double-quote-output.mmd](../tests/fixtures/architecture/text-icons/double-quote-output.mmd)):

```mmd
architecture-beta
  service double "a'\n\t\q\\b"
```

### Label forms

Keep the whole ArchitectureLabel range and its quote spelling, except that a
label in quotes is printed without them where it is plain, and that a run of
spaces and tabs in the title of a group or a service is printed as one space
(see [Quotes](#quotes) for both). The pinned mermaid.js rejects an unquoted `[`
inside a label (`[a[b]`), so the quotes of `['a[b']` and `["a[b"]` stay.

[fixture: architecture/quotes/labels-that-need-quotes] [corpus fixture:
architecture/lex-title-single-quoted-brackets]

A label with padding before its quote (`[ "x" ]`) is a bare label in the tree,
whose text holds the quote, but mermaid.js trims the padding and takes the quote
off, so it reads `x` as it reads `["x"]` and `[x]`: it is printed like a label
in quotes, `service padded [ "x" ]` as `service padded[x]`. By
[rule 3](./printed-form.md#3-a-spelling), a plain service label is printed
without quotes: the examples in the documentation of mermaid.js write 30 service
labels without quotes and none in quotes. Fallback quote-looking text stays
bare; never infer kind from converted text.

[fixture: architecture/label-forms/backslash-fallback]

[fixture: architecture/label-forms/bare]

[fixture: architecture/label-forms/inner-quote]

[fixture: architecture/label-forms/padded-quotes]

[fixture: architecture/label-forms/quoted-brackets]

[fixture: architecture/label-forms/single-quote]

[fixture: architecture/label-forms/unclosed-quote]

[fixture: architecture/label-forms/unescaped-quote]

[corpus fixture: architecture/lex-title-unclosed-quote-with-close]

[corpus fixture: architecture/lex-title-bare-inner-quote]

[corpus fixture: architecture/lex-title-unescaped-quote-fallback]

[corpus fixture: architecture/lex-title-quoted-backslash-fallback]

[corpus fixture: architecture/lex-title-quoted-brackets]

[corpus fixture: architecture/lex-title-single-quoted-brackets]

[corpus fixture: architecture/lex-title-padded-quoted-brackets]

[corpus fixture: architecture/html-label-authored-quotes]

[corpus fixture: architecture/lex-label-selected-semicolon-after-quote]

[corpus fixture: architecture/db-title-quote-only-double]

[corpus fixture: architecture/db-title-quote-only-single]

[corpus fixture: architecture/db-title-quote-only-padded]

Input (escaped): `"architecture-beta\nservice padded [ \"x\" ]\n"`.

Options: `{"singleQuote": true}`.

Output
([label-forms/padded-quotes-output.mmd](../tests/fixtures/architecture/label-forms/padded-quotes-output.mmd)):

```mmd
architecture-beta
  service padded[x]
```

### Quotes

A label in quotes is printed without them where it is plain, as the examples in
the documentation of mermaid.js write it (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`group api(cloud)["API Group"]` is printed `group api(cloud)[API Group]`, and
`service s(server)['Plain Single']` is printed
`service s(server)[Plain Single]`. A label is plain where it holds no bracket,
quote, backslash, or line break, and has no space at its ends: a label without
quotes runs to the next `]`, and one that starts and ends with a quote is read
as a label in quotes, so `"a-b"`, `"A.B"`, and `"日本語"` are printed without
quotes, while `"a[b"`, the empty label, and a label with padding inside the
quotes (`[" padded "]`) keep theirs. mermaid.js rejects `service s[]` and
accepts `service s[""]`, which is the reason for the empty label. A backslash
and a quote keep theirs too: mermaid.js takes one pair of outer quotes, `"` or
`'`, off the title that it reads, and turns `\"` and `\'` into `"` and `'` only
in a title that had them, so `"a\"b"` printed `a\"b`, and `"'x'"` printed `'x'`,
would be read as other titles. A label without quotes is never put in quotes. A
run of spaces and tabs in the title of a group or a service is printed as one
space, except where it makes a word of its own: mermaid.js draws a label word by
word, split at single spaces, so a run of tabs alone, and a tab between two
spaces, stay (`"A<tab>B"` is printed `A<tab>B`). The words are what mermaid.js
keeps of the title: it takes the brackets off, trims, takes one pair of outer
quotes off, and trims again. A quote inside the words, or beside a bracket
inside them, is a character of a word like any other, so a tab beside it stays
too (`["A'<tab>B"]` and `["A[<tab>B"]` are printed as written). A run in the
label of a group or a service that is no word of its own is printed as one space
also where the settings declare `white-space` (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: quotes/white-space-theme-css-label-runs-collapsed] [fixture:
quotes/labels-without-quotes] [fixture:
quotes/labels-with-punctuation-without-quotes] [fixture:
quotes/labels-that-need-quotes] [fixture:
quotes/labels-with-runs-without-quotes] [fixture:
quotes/labels-with-tab-words-kept] [fixture:
quotes/labels-with-quotes-beside-tab-words-kept]

A label that holds a closed directive loses its quotes like any other, and the
directive stays where it stands: mermaid.js removes it before it reads the
quotes, so `service s["x%%{init: {}}%%y"]` is printed
`service s[x%%{init: {}}%%y]`. The text is judged without the directive, so
`["x %%{init: {}}%%"]`, whose text ends with a space, keeps its quotes, and so
does a label whose line holds a `;` or a `%%` outside the label. A directive
outside the quotes, as in `["xy"%%{init: {}}%%]`, is no part of a label in
quotes, and the label stays as written. Spaces around the quotes are no part of
it either: `[ 'x y' ]` is printed `[x y]`.

[fixture: quotes/service-label-with-a-closed-directive] [fixture:
quotes/closed-directive-label-with-a-space-at-its-end] [fixture:
quotes/closed-directive-beside-a-quoted-label] [fixture:
quotes/single-quoted-label-with-padding] [test: quotes in a directive of a
padded quoted label are not the label's]

Input
([quotes/labels-without-quotes-input.mmd](../tests/fixtures/architecture/quotes/labels-without-quotes-input.mmd)):

```mmd
architecture-beta
group api(cloud)["API Group"]
service db(database)["Database_1"] in api
service s(server)['Plain Single']
service t(server)[Already bare]
```

Output
([quotes/labels-without-quotes-output.mmd](../tests/fixtures/architecture/quotes/labels-without-quotes-output.mmd)):

```mmd
architecture-beta
  group api(cloud)[API Group]
  service db(database)[Database_1] in api
  service s(server)[Plain Single]
  service t(server)[Already bare]
```

### Label content

Preserve bracket interiors, except the spaces, tabs, and no-break spaces next to
the brackets (and other whitespace, below) of the title of a group or a service
and of the label of an arrow (see [Arrow labels](#arrow-labels)): mermaid.js
trims them, so `group a(cloud)[ API ]` is printed `group a(cloud)[API]` and
`service s(server)["x" ]` is printed `service s(server)["x"]`. For the spaces
and tabs, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this
form, as Prettier prints no whitespace inside brackets (`f( a )` is printed
`f(a);`).

[fixture: label-content/title-edge-whitespace-dropped]

Any other whitespace that ends no line, such as U+3000 or U+FEFF, goes from the
same places, as
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
says of a whitespace character that is no space or tab: the versions of
mermaid.js that count draw the label the same without it or reject it as
written.

[test: other whitespace at the ends of a group title is dropped] [test: other
whitespace at the ends of an arrow label is dropped] [test: other whitespace
after a quoted service title is dropped with its quotes] [test: other whitespace
after a quoted arrow label is dropped] [test: other whitespace before a quote
without a partner stays]

The whitespace after the `[` stays where the text starts with a `"` or `'` that
has no partner inside the brackets: without it, the quote would open a label in
quotes, which can run on to a later `"]` or `']`, so `service s[ "open ]` is
printed `service s[ "open]`. A `"` that mermaid.js reads as `'`
([HTML attribute quotes](../../spec/docs/common.md#html-attribute-quotes))
counts as `'`: in a diagram of `title <g`, `service s[ "x=" ]`,
`service db["Data"]`, and `%% >`, the `"` after `x=` and the one before `Data`
are such a pair, so `service s[ "x=" ]` is printed `service s[ "x="]`. A quote
in a directive is no partner, since mermaid.js removes the directive before it
reads the label: `[ "open%%{init: {"theme":"dark"}}%% ]` keeps the whitespace
after its `[`.

[fixture: label-content/open-quote-padding] [fixture:
quotes/tag-quote-pair-both-removed] [fixture:
label-content/open-quote-with-a-directive-quote] [fixture:
arrow-labels/edge-label-open-quote-with-a-directive-quote] [fixture:
label-content/open-quote-with-a-backslash-before-a-directive] [test: a quote in
a directive that is not closed is no partner]

This holds on a line with a kept `;` too, apart from the stretch read by the
line rule (see [Semicolons](#semicolons)): dropping the padding outside that
stretch moves no `;`, adds none and removes none, so the line rule selects the
same `;`. `group g(cloud)[ a;b ]` is printed `group g(cloud)[a;b]`, and
`service s(server)[ x; ] in g` is printed `service s(server)[x;] in g`. One
space stays where the padding lies between a `:` and a `#` of a line that the
line rule may read, since whether it is there decides which `;` is ignored:
`service style(logos:aws)[ #y; ]` is printed `service style(logos:aws)[ #y;]`,
while `service s(logos:aws)[ #y; ]` has no `style` before the `:` and is printed
`service s(logos:aws)[#y;]`. The rule reads a line without its directives, so a
`style`, a `:`, a `#`, or a `;` inside one makes no stretch:
`service%%{style}%% s0(logos:aws)[ #y; ]` is printed
`service %%{style}%% s0(logos:aws)[#y;]`,
`service style1(logos:aws)[ #y ]%%{init:{"a":";"}}%%` is printed with `[#y]`,
and the same line with a `;` outside the directive, `[ #y; ]`, keeps its space.

[fixture: label-content/title-padding-line-rule-chars-in-directive]

A `%%` in the middle of a line is no comment line, so the rule reads its text:
`service style3(logos:aws)[ #y ] %% note;` is printed
`service style3(logos:aws)[ #y] %% note;`, since the `;` of the note lets the
rule match from the `:` of `logos:aws`, and
`service classDef(logos:aws)[#a;style: ]%%#c;` is not changed, since the `#` and
the `;` after the `%%` take part in the rule.

[fixture: label-content/title-padding-line-rule-chars-in-comment]

A U+2028 or U+2029 that no directive or comment holds ends the line that the
rule reads, so a `:` before it and a `;` after it make no stretch.

[test: architecture/label-content/title-style-rule-ends-at-u2028] [test:
architecture/label-content/title-style-rule-ends-at-u2029]

The whitespace beside the brackets is dropped also where the title holds a
directive or a comment, since mermaid.js removes both before it trims:
`[ %%{x}%% T ]` is printed `[%%{x}%% T]`. mermaid.js rejects brackets that hold
nothing, so the whitespace stays where the title would be empty without it:
`[ %%{x}%% ]` stays as written, and a title of only whitespace loses only the
spaces, tabs, and no-break spaces beside another whitespace character. A U+2028
or U+2029 beside a bracket stays, with what stands between it and the text, and
only the whitespace between the bracket and that character is dropped.

[test: architecture/label-content/title-padding-with-a-comment] [test:
architecture/label-content/title-of-a-comment-alone] [test:
architecture/label-content/title-of-u2028-alone] [test:
architecture/label-content/title-of-u3000-alone] [fixture:
label-content/title-of-a-directive-alone-kept] [fixture:
label-content/title-padding-with-directive-or-semicolon] [fixture:
label-content/title-padding-in-style-rule-stretch] [fixture:
label-content/title-padding-after-colon-without-style] [test:
architecture/label-content/title-u2028-after-padding] [test:
architecture/label-content/title-u2029-after-padding] [test:
architecture/label-content/title-u2028] [test:
architecture/label-content/title-u2029] [test:
architecture/label-content/title-with-semicolon-u2028] [test:
architecture/label-content/title-with-semicolon-u2029]

A run of spaces and tabs inside the title of a group or a service is printed as
one space, since the figure is the same (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)):
`group labels[A  B]` is printed `group labels[A B]`, also where the settings
declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same).

[fixture: label-content/bare-padding] [fixture:
label-content/white-space-theme-css-bare-padding-runs-collapsed]

Quoted-empty content, escapes, HTML, entities and hidden-looking text stay.
mermaid.js keeps an escape, HTML, an entity, a U+2028 or U+2029, and
hidden-looking text in the value that it reads, apart from the escape of a quote
and the quotes of an HTML attribute (`["A\"B\q\n"]` has the title `A"B\q\n`,
`[<b>Service</b>]` the title `<b>Service</b>`, and `[%%{}%%]` the title
`%%{}%%`), so another spelling changes that value. A group or service label of
whitespace only is printed with one space, also where the settings declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
and an empty label in quotes keeps its quotes. Neither is printed empty, since
versions of mermaid.js that count reject an empty label without quotes (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A title with a comment keeps its runs. Physical CR/CRLF alone follow the shared
host policy.

[fixture: architecture/label-content/bare-padding]

[fixture: architecture/label-content/escapes]

[fixture: architecture/label-content/hidden-looking]

[fixture: architecture/label-content/html-entities]

[fixture: architecture/label-content/quoted-empty]

[fixture: architecture/label-content/quoted-padding]

[fixture: architecture/label-content/whitespace-only]

[fixture:
architecture/label-content/white-space-theme-css-whitespace-only-collapsed]

[fixture:
architecture/label-content/white-space-theme-css-quoted-whitespace-only-collapsed]

[corpus fixture: architecture/lex-title-conversion]

[corpus fixture: architecture/db-empty-values]

[corpus fixture: architecture/lex-title-bare-trailing-backslash]

[corpus fixture: architecture/line-ls-ps-values]

[corpus fixture: architecture/hidden-directive-inside-values]

[corpus fixture: architecture/html-all-fields]

[corpus fixture: architecture/style-entity-semicolons]

[corpus fixture: architecture/html-label-authored-quotes]

[corpus fixture: architecture/space-unicode-values]

Input (escaped): `"architecture-beta\ngroup labels [  A  B\t C  ]\n"`.

Output
([label-content/bare-padding-output.mmd](../tests/fixtures/architecture/label-content/bare-padding-output.mmd)):

```mmd
architecture-beta
  group labels[A B C]
```

### Port colons

Close ordinary gaps on both sides of each port colon, as `a:R` and `L:b`. The
colon is a colon inside a name: the side `R` is a part of how the edge names its
end, the side `R` of the service `a`, so no whitespace stands on either side
(step 1 of [Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). It
is no aligned field. A directive beside the colon is placed as under
[Directives](./flowchart.md#directives), so it touches both sides. A hidden
`%%{ }%%` form beside the colon touches what stands before it in the same way:
`a: %%{!x}%% R` is printed `a:%%{!x}%% R`, and `a %%{!x}%% :R` is printed
`a%%{!x}%% :R`. Several such forms beside the colon on one line touch one
another too: `a: %%{!x}%% %%{!y}%% R` is printed `a:%%{!x}%%%%{!y}%% R`.
Elsewhere, hidden boundaries stay. Where a hidden form stands before a unit of
an edge, the hidden form keeps whether whitespace stands after it, and a run of
spaces and tabs there is printed as one space: a hidden form that touches the
unit after it, as in `a %%{!x}%%:R`, `a: %%{!x}%%R`, and `a:R %%{!x}%%--`, is
rejected in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: architecture/port-colons/side-hidden-form-gap-kept]

[fixture: architecture/port-colons/port-colons-tight] [fixture:
architecture/port-colons/port-colon-hidden-form-gap-kept] [fixture:
port-colons/directive-beside-colon] [fixture:
port-colons/hidden-forms-beside-port-colons] [fixture:
port-colons/hidden-forms-over-lines-beside-port-colon] [fixture:
port-colons/hidden-forms-beside-a-directive-over-lines]

Input (escaped):
`"architecture-beta\nservice a\nservice b\na {group} : R -- L : b {group}\n"`.

Output
([port-colons/port-colons-tight-output.mmd](../tests/fixtures/architecture/port-colons/port-colons-tight-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a{group}:R -- L:b{group}
```

### Arrow lines

Keep the line and its optional markers together, with one ordinary space on each
side: `a:R <-- L:b`, `a:T --> B:b`, `a:R <--> L:b`. This separates the line from
the ports. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
space for spaces and tabs on each side: the line with its markers is a mark
between two things, as the `-->` of a flowchart is, and Prettier prints a mark
between two things with one space on each side (the row of rule 1 for another
mark between two things: `A-->B` in a flowchart is printed `A --> B`, and
`A<-->B` and `A---B` are printed `A <--> B` and `A --- B`). A head on the left
is written `<` and one on the right `>`: `a:B >--< T:b` is printed
`a:B <--> T:b`
([section 4 of the printed-form document](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
No-marker lines use the same spaces. A `<` or `>` in a label or in a hidden form
is no head and stays, as does a YAML block that stands before a head.

[fixture: architecture/arrow-lines/arrow-both-markers]

[fixture: architecture/arrow-lines/arrow-end-marker]

[fixture: architecture/arrow-lines/arrow-no-markers]

[fixture: architecture/arrow-lines/arrow-reversed-markers]

[fixture: architecture/arrow-lines/arrow-start-marker]

[fixture: architecture/arrow-lines/labels-of-a-marker-alone]

[fixture: architecture/arrow-lines/yaml-block-before-the-left-marker]

[corpus fixture: architecture/db-directions]

[corpus fixture: architecture/gram-edge-separated-dashes]

Input (escaped): `"architecture-beta\nservice a\nservice b\na:R < -- > L:b\n"`.

Output
([arrow-lines/arrow-both-markers-output.mmd](../tests/fixtures/architecture/arrow-lines/arrow-both-markers-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a:R <--> L:b
```

### Arrow labels

Print labelled lines as `a:R <-[label]-> L:b`: the single dashes, whole
bracketed label and markers form one visual unit. Remove the gaps between the
dashes and the brackets, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) would put one space:
the two dashes are the `--` of a line without a label, and one of them alone is
no line, while the touching dashes show one line with its label on it (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
Remove also the spaces, tabs, and no-break spaces next to the brackets of the
label, as for the title of a group or a service (see
[Label content](#label-content)), as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs (Prettier prints `f( a )` as `f(a);`): `a:R -[ Label ]- L:b` is printed
`a:R -[Label]- L:b`, and `a:R - [ "x" ] - L:b` is printed `a:R -["x"]- L:b`.
Preserve the rest of the label range, including empty quoted content and runs of
spaces and tabs. A run stays because one space in its place draws the figure
otherwise on some edges: a run of spaces gives the figure another `viewBox` in a
long label, as `[Alpha   Beta]`, of an edge from `R` to `L`, and in a short one,
as `[x   y]`, of an edge between `T` and `B`, in every version that counts, and
a run of tabs can change where the label breaks into lines, as in
`[Alphabetical<tab><tab>Ordering]`, in 11.17.2, 12.0.0, and 12.3.0, where 11.7.0
rejects a tab in the label. Whether a run of spaces changes the figure depends
on the sides of the edge and the length of the label, so a run stays on every
edge (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The padding is dropped also where the label holds a directive or a comment, as
in the title of a group, and a U+2028 or U+2029 beside a bracket stays as in a
title.

[fixture: architecture/arrow-labels/edge-label-padded-quote]

[fixture: architecture/arrow-labels/edge-label-quoted]

[fixture: architecture/arrow-labels/labelled-dash-tight]

[fixture: architecture/arrow-labels/edge-label-padding-dropped]

[fixture: architecture/arrow-labels/edge-label-padding-beside-a-directive]
[test: architecture/arrow-labels/edge-label-padding-with-a-comment]

[fixture: architecture/arrow-labels/edge-label-runs-kept]

[fixture: architecture/arrow-labels/edge-label-long-runs-kept]

[fixture: architecture/arrow-labels/edge-label-vertical-runs-kept]

[fixture: architecture/arrow-labels/edge-label-long-tabs-kept]

[fixture: architecture/arrow-labels/edge-label-tabs-kept]

[test: architecture/arrow-labels/edge-label-padding-u2028]

[test: architecture/arrow-labels/edge-label-padding-u2029]

[corpus fixture: architecture/gram-edge-reversed-labeled-markers]

[corpus fixture: architecture/db-edge-title-quote-only]

Input (escaped):
`"architecture-beta\nservice a\nservice b\na:R - [ \"x\" ] - L:b\n"`.

Output
([arrow-labels/edge-label-padded-quote-output.mmd](../tests/fixtures/architecture/arrow-labels/edge-label-padded-quote-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a:R -["x"]- L:b
```

### Group modifiers

Attach the authored `{group}` to its endpoint, as `a{group}:R`. This makes the
modifier read with its ID. Keep its fixed interior and both authored presence
flags, even on ungrouped nodes; do not substitute resolved group IDs. A
`{group}` on a service or a junction that belongs to no group is read as well:
mermaid.js draws the line of the edge shorter at that end, so removing the
`{group}` of one end changes the drawing.

[fixture: architecture/group-modifiers/modifier-touch]

[fixture: architecture/group-modifiers/modifier-left-end]

[fixture: architecture/group-modifiers/modifier-right-end]

[fixture: architecture/group-modifiers/modifier-junction-end]

[fixture: architecture/group-modifiers/modifier-junction-right-end]

[corpus fixture: architecture/db-group-modifier-junction]

[corpus fixture: architecture/db-group-modifier-one-group]

[corpus fixture: architecture/db-group-modifier-other-parent]

[corpus fixture: architecture/gram-hidden-modifier-gaps]

Input (escaped):
`"architecture-beta\nservice a\nservice b\na  {group}:R -- L:b\t{group}\n"`.

Output
([group-modifiers/modifier-touch-output.mmd](../tests/fixtures/architecture/group-modifiers/modifier-touch-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a{group}:R -- L:b{group}
```

### Alignment

Use one ordinary space between `align`, its row/column direction and each
member. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one
space for spaces and tabs between a keyword and what it takes, as Prettier
prints `return  x` as `return x;`, which gives the gap between `align` and its
direction and the gap between the direction and the first member.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between values that follow one another, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`: `a   b` and `a`, a tab, and `b` are
printed `a b`. Do not align columns (see
[Padding that lines a column up](./printed-form.md#padding-that-lines-a-column-up)),
sort members, merge repeated constraints or wrap them. Swapping two members of
an alignment constraint changes the SVG. The gaps do not change authored order
or introduce visible EOL.

[fixture: architecture/alignment/alignment-row-and-column]

[corpus fixture: architecture/db-align-forward-repeat]

[corpus fixture: architecture/db-align-layout-conflict]

Input (escaped):
`"architecture-beta\nservice a\nservice b\njunction j\nalign\t row\t a   b\tj\nalign  column j\t b\n"`.

Output
([alignment/alignment-row-and-column-output.mmd](../tests/fixtures/architecture/alignment/alignment-row-and-column-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  junction j
  align row a b j
  align column j b
```

### Title

Use shared common-line layout, except as the paragraphs below and the
[Semicolons](#semicolons) section state: `title value` trims only
common-whitespace edges, and null or whitespace-only values print `title`. A run
of spaces and tabs inside the value is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `title` and a nonempty value, as Prettier prints
`return  x` as `return x;`. Never read the next physical line as a value, even
across trivia. mermaid.js reads the next line as a statement of its own, so
joining it would put that statement into the title, and what it declares (a
node, a group, a junction, or an edge) would disappear. Keep occurrences and
content even though the architecture summary does not publish title. Where a
title has text and no directive stands before its text or inside it, and no
U+2028 or U+2029 stands inside the text, the directives that end it are printed
as follows, by what stands before them and after them, except when the line
holds a `;` outside a comment and outside the directives from its first
directive on, when it holds a `;` inside a comment and a U+2028 or U+2029, when
a U+2028 or U+2029 stands after its first directive outside a directive that a
`}%%` closes, or inside one that is not closed, or when a line between it and
the next statement holds a `;` inside a comment. A wide space is one of U+000B,
U+000C, U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, and U+FEFF.
Where item 6 splits a line, none of the other items applies to it:

- Where only spaces and tabs, or nothing, stand before the directives, no
  directive that is not closed holds a U+2028 or a U+2029, and nothing but
  spaces and tabs follow the last one, one space is printed before each
  directive that has spaces or tabs before it, and the spaces and tabs after the
  last one are left out, whatever the spaces and tabs at the end of the line. A
  `;` in the text before the first directive is part of the text and changes
  nothing here: `title T;  %%{x}%%  %%{y}%%` is printed
  `title T; %%{x}%% %%{y}%%`.
  [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form:
  Prettier prints JavaScript `x = 1  /* a */  /* b */  ` with one space before
  each comment and none at the end of the line.

  [fixture: title/title-semicolon-in-the-text-then-directives]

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

  [test: architecture title: U+2028 before a closed directive at the end of the
  text] [test: architecture title: U+2029 before an unclosed directive at the
  end of the text] [test: U+2028 before a directive that a space and another
  directive follow in a title of an architecture diagram] [test: separators
  before the text and before the directives that end a line]

- Where a U+2028 or U+2029 stands before the directives and a comment follows
  the last one, the comment region joins the next line of the source (see
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
  The comment lines are removed, with the empty lines, the lines of whitespace,
  and the directive lines that stand before them, and the first line that is
  left decides. Where it is a statement or a line of whitespace, the line stays
  as written through that line. Where it is an empty line or a directive line,
  or no line is left, the U+2028 or U+2029 is dropped, the directives and the
  comment stand on a line of their own, a gap between them is printed as one
  space whatever whitespace it holds. Where no comment line follows it, a
  directive line holds directives only, with no whitespace before, between, or
  after them (`%%{y}%%`, `%%{y}%%%%{z}%%`); an indented directive, a directive
  that whitespace follows, directives that whitespace separates, and a directive
  that text follows are statements there. A comment line holds a comment
  (`%% d`, `  %% d`, `%%{y}%% %% e`). A line of whitespace holds spaces, tabs,
  wide spaces, U+2028, and U+2029 only: U+0085 and U+180E are no whitespace, and
  a line that holds one of them is a statement. A line that stands before a
  comment line is removed with it where it holds nothing but whitespace,
  directives, and comments, whatever their arrangement: an empty line, a line of
  whitespace, a directive line, an indented directive, a directive that
  whitespace follows, and directives that whitespace separate (`%%{y}%%`, two
  spaces, and `%%{z}%%`) are removed, and a line that holds text, U+0085,
  U+180E, or a `;` outside a comment and a directive is a statement.
- Where the text stands before the directives and a wide space stands between
  two of them, the line stays as written, whatever follows the last one.
- Where the text stands before the directives and a wide space stands after the
  last one, also after spaces or tabs, the line stays as written, whatever
  follows the character. A title with a directive inside its text stays as
  written too.

Where a comment follows the last directive, no U+2028 or U+2029 stands between
the text and the comment, none of the exceptions listed before item 1 applies to
the line, and neither of items 7 and 8 applies, a run of spaces and tabs before
each directive and before the comment is printed as one space, also where the
comment holds a `;` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves out the spaces
at the end of the line (item 1), as Prettier ends no line with whitespace.

Where a U+2028 or U+2029 stands inside the text of a title with no directive
before or inside the text, or the value holds directives only, and none of the
exceptions listed before item 1 applies to the line, the spaces and tabs at the
end of the line are left out first, and the line that is left decides how it is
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
difference to it, so none of the exceptions listed before item 1 applies to a
line that holds one only there, unless a line between it and the next statement
holds a `;` inside a comment.

Where the text of a title starts with a directive, or with directives that touch
one another, after the one space or tab that follows the keyword, and the rest
of the line holds no directive, comment, `;`, wide space, U+2028, or U+2029, and
no directive that is not closed holds a U+2028 or a U+2029, and no line between
it and the next statement holds a `;` inside a comment, the spaces and tabs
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
title/title-directives-end-at-the-end-of-the-text] [corpus fixture:
architecture/directive-fields] [test: a no-break space after the last directive
of a title of an architecture diagram] [test: U+3000 after the last directive of
a title of an architecture diagram] [test: U+2028 after the last directive of a
title of an architecture diagram] [test: U+2029 after the last directive of a
title of an architecture diagram] [test: a space and a no-break space after the
last directive of a title of an architecture diagram] [test: a no-break space
after the last of two directives of a title of an architecture diagram] [test: a
no-break space before the directive that ends a title of an architecture
diagram] [test: U+3000 before the directive that ends a title of an architecture
diagram] [test: a space, a no-break space, and a space before the directive that
ends a title of an architecture diagram] [test: a no-break space before two
directives that touch and end a title of an architecture diagram] [test: a
no-break space before a directive that a comment touches in a title of an
architecture diagram] [test: U+2028 before the directive that ends a title of an
architecture diagram] [test: U+2029 before the directive that ends a title of an
architecture diagram] [test: a no-break space before a directive that a space
and another directive follow in a title of an architecture diagram] [test:
U+3000 before a directive that a space and a comment follow in a title of an
architecture diagram] [test: a tab and a no-break space after the last directive
of a title of an architecture diagram] [test: U+3000 before a directive that a
comment touches in a title of an architecture diagram] [test: U+3000 before two
directives that touch and end a title of an architecture diagram] [test: U+3000
before a directive that a space and another directive follow in a title of an
architecture diagram] [test: a no-break space before a directive that a space
and a comment follow in a title of an architecture diagram] [test: a no-break
space between two directives that end a title of an architecture diagram] [test:
U+3000 between two directives that end a title of an architecture diagram]
[test: a no-break space between two directives, spaces after the last, in a
title of an architecture diagram] [test: U+3000 between two directives, spaces
after the last, in a title of an architecture diagram] [test: U+2028 before two
directives that touch and end a title of an architecture diagram] [test: U+2029
before two directives that touch and end a title of an architecture diagram]
[test: U+2028 before the last directive, a space and a tab after it, in a title
of an architecture diagram] [test: U+2029 before the last directive, a space and
a tab after it, in a title of an architecture diagram] [test: U+2028 before a
directive that a space and another directive follow in a title of an
architecture diagram] [test: U+2029 before a directive that a space and another
directive follow in a title of an architecture diagram] [test: U+2028 between
two directives that end a title of an architecture diagram] [test: U+2029
between two directives that end a title of an architecture diagram] [test:
U+2028 between two directives, spaces after the last, in a title of an
architecture diagram] [test: U+2029 between two directives, spaces after the
last, in a title of an architecture diagram] [test: a space, a tab, and a
no-break space after the last directive of a title of an architecture diagram]
[test: a space, a tab, and U+3000 after the last directive of a title of an
architecture diagram] [test: a space, a tab, and U+2028 after the last directive
of a title of an architecture diagram] [test: a space, a tab, and U+2029 after
the last directive of a title of an architecture diagram] [test: a semicolon
before the directive of a title of an architecture diagram, spaces after it]
[test: a semicolon and spaces before the directive that ends a title of an
architecture diagram] [test: a semicolon after the last directive of a title of
an architecture diagram, spaces around it] [test: a semicolon before the
directive of a title of an architecture diagram, a tab after it] [test: a
semicolon and a no-break space before the directive of a title of an
architecture diagram, spaces after it] [test: a semicolon and a no-break space
before the directive that ends a title of an architecture diagram] [test: a
semicolon touching the last directive of a title of an architecture diagram]
[test: U+000B before the directive that ends a title of an architecture diagram]
[test: U+000C before the directive that ends a title of an architecture diagram]
[test: U+1680 before the directive that ends a title of an architecture diagram]
[test: U+2000 before the directive that ends a title of an architecture diagram]
[test: U+2001 before the directive that ends a title of an architecture diagram]
[test: U+2002 before the directive that ends a title of an architecture diagram]
[test: U+2003 before the directive that ends a title of an architecture diagram]
[test: U+2004 before the directive that ends a title of an architecture diagram]
[test: U+2005 before the directive that ends a title of an architecture diagram]
[test: U+2006 before the directive that ends a title of an architecture diagram]
[test: U+2007 before the directive that ends a title of an architecture diagram]
[test: U+2008 before the directive that ends a title of an architecture diagram]
[test: U+2009 before the directive that ends a title of an architecture diagram]
[test: U+200A before the directive that ends a title of an architecture diagram]
[test: U+202F before the directive that ends a title of an architecture diagram]
[test: U+205F before the directive that ends a title of an architecture diagram]
[test: U+FEFF before the directive that ends a title of an architecture diagram]
[test: U+000B before two directives that touch and end a title of an
architecture diagram] [test: U+000B before a directive that a comment touches in
a title of an architecture diagram] [test: U+000B between two directives that
end a title of an architecture diagram] [test: U+000B after the last directive
of a title of an architecture diagram] [test: a semicolon and U+000B before the
directive that ends a title of an architecture diagram] [test: U+000C before two
directives that touch and end a title of an architecture diagram] [test: U+000C
before a directive that a comment touches in a title of an architecture diagram]
[test: U+000C between two directives that end a title of an architecture
diagram] [test: U+000C after the last directive of a title of an architecture
diagram] [test: a semicolon and U+000C before the directive that ends a title of
an architecture diagram] [test: U+1680 before two directives that touch and end
a title of an architecture diagram] [test: U+1680 before a directive that a
comment touches in a title of an architecture diagram] [test: U+1680 between two
directives that end a title of an architecture diagram] [test: U+1680 after the
last directive of a title of an architecture diagram] [test: a semicolon and
U+1680 before the directive that ends a title of an architecture diagram] [test:
U+2000 before two directives that touch and end a title of an architecture
diagram] [test: U+2000 before a directive that a comment touches in a title of
an architecture diagram] [test: U+2000 between two directives that end a title
of an architecture diagram] [test: U+2000 after the last directive of a title of
an architecture diagram] [test: a semicolon and U+2000 before the directive that
ends a title of an architecture diagram] [test: U+2001 before two directives
that touch and end a title of an architecture diagram] [test: U+2001 before a
directive that a comment touches in a title of an architecture diagram] [test:
U+2001 between two directives that end a title of an architecture diagram]
[test: U+2001 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2001 before the directive that ends a title of an
architecture diagram] [test: U+2002 before two directives that touch and end a
title of an architecture diagram] [test: U+2002 before a directive that a
comment touches in a title of an architecture diagram] [test: U+2002 between two
directives that end a title of an architecture diagram] [test: U+2002 after the
last directive of a title of an architecture diagram] [test: a semicolon and
U+2002 before the directive that ends a title of an architecture diagram] [test:
U+2003 before two directives that touch and end a title of an architecture
diagram] [test: U+2003 before a directive that a comment touches in a title of
an architecture diagram] [test: U+2003 between two directives that end a title
of an architecture diagram] [test: U+2003 after the last directive of a title of
an architecture diagram] [test: a semicolon and U+2003 before the directive that
ends a title of an architecture diagram] [test: U+2004 before two directives
that touch and end a title of an architecture diagram] [test: U+2004 before a
directive that a comment touches in a title of an architecture diagram] [test:
U+2004 between two directives that end a title of an architecture diagram]
[test: U+2004 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2004 before the directive that ends a title of an
architecture diagram] [test: U+2005 before two directives that touch and end a
title of an architecture diagram] [test: U+2005 before a directive that a
comment touches in a title of an architecture diagram] [test: U+2005 between two
directives that end a title of an architecture diagram] [test: U+2005 after the
last directive of a title of an architecture diagram] [test: a semicolon and
U+2005 before the directive that ends a title of an architecture diagram] [test:
U+2006 before two directives that touch and end a title of an architecture
diagram] [test: U+2006 before a directive that a comment touches in a title of
an architecture diagram] [test: U+2006 between two directives that end a title
of an architecture diagram] [test: U+2006 after the last directive of a title of
an architecture diagram] [test: a semicolon and U+2006 before the directive that
ends a title of an architecture diagram] [test: U+2007 before two directives
that touch and end a title of an architecture diagram] [test: U+2007 before a
directive that a comment touches in a title of an architecture diagram] [test:
U+2007 between two directives that end a title of an architecture diagram]
[test: U+2007 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2007 before the directive that ends a title of an
architecture diagram] [test: U+2008 before two directives that touch and end a
title of an architecture diagram] [test: U+2008 before a directive that a
comment touches in a title of an architecture diagram] [test: U+2008 between two
directives that end a title of an architecture diagram] [test: U+2008 after the
last directive of a title of an architecture diagram] [test: a semicolon and
U+2008 before the directive that ends a title of an architecture diagram] [test:
U+2009 before two directives that touch and end a title of an architecture
diagram] [test: U+2009 before a directive that a comment touches in a title of
an architecture diagram] [test: U+2009 between two directives that end a title
of an architecture diagram] [test: U+2009 after the last directive of a title of
an architecture diagram] [test: a semicolon and U+2009 before the directive that
ends a title of an architecture diagram] [test: U+200A before two directives
that touch and end a title of an architecture diagram] [test: U+200A before a
directive that a comment touches in a title of an architecture diagram] [test:
U+200A between two directives that end a title of an architecture diagram]
[test: U+200A after the last directive of a title of an architecture diagram]
[test: a semicolon and U+200A before the directive that ends a title of an
architecture diagram] [test: U+202F before two directives that touch and end a
title of an architecture diagram] [test: U+202F before a directive that a
comment touches in a title of an architecture diagram] [test: U+202F between two
directives that end a title of an architecture diagram] [test: U+202F after the
last directive of a title of an architecture diagram] [test: a semicolon and
U+202F before the directive that ends a title of an architecture diagram] [test:
U+205F before two directives that touch and end a title of an architecture
diagram] [test: U+205F before a directive that a comment touches in a title of
an architecture diagram] [test: U+205F between two directives that end a title
of an architecture diagram] [test: U+205F after the last directive of a title of
an architecture diagram] [test: a semicolon and U+205F before the directive that
ends a title of an architecture diagram] [test: a semicolon and U+3000 before
the directive that ends a title of an architecture diagram] [test: U+FEFF before
two directives that touch and end a title of an architecture diagram] [test:
U+FEFF before a directive that a comment touches in a title of an architecture
diagram] [test: U+FEFF between two directives that end a title of an
architecture diagram] [test: U+FEFF after the last directive of a title of an
architecture diagram] [test: a semicolon and U+FEFF before the directive that
ends a title of an architecture diagram] [test: a semicolon and U+2028 before
the directive that ends a title of an architecture diagram] [test: a semicolon
and U+2029 before the directive that ends a title of an architecture diagram]
[test: a semicolon and a tab before the directive that ends a title of an
architecture diagram] [test: a semicolon that the line rule ignores and spaces
before the directive that ends a title of an architecture diagram] [test: a
semicolon that the line rule ignores before the directive of a title of an
architecture diagram, spaces after it] [test: a semicolon before the directive
of a title of an architecture diagram, a space and a comment after it] [test: a
semicolon and spaces before a directive that a comment touches in a title of an
architecture diagram] [test: a comment that ends with a semicolon after the last
directive of a title of an architecture diagram] [test: a comment that has a
space before its semicolon after the last directive of a title of an
architecture diagram] [test: a comment that starts with a semicolon after the
last directive of a title of an architecture diagram] [test: a semicolon inside
the directive that ends a title, spaces after it, of an architecture diagram]
[test: a semicolon inside the directive that ends a title, spaces and a comment
after it, of an architecture diagram] [test: a semicolon inside the directive
that ends a title, a space and a comment after it, of an architecture diagram]
[test: a semicolon inside the last of two directives that end a title, spaces
after it, of an architecture diagram] [test: a semicolon inside the first of two
directives that end a title, spaces between them, of an architecture diagram]
[test: a semicolon inside the first of two directives that end a title, a space
between them, of an architecture diagram] [test: a semicolon inside the only
directive that ends a title, spaces before it, of an architecture diagram]
[test: a semicolon inside the last of two directives that end a title, spaces
before both, of an architecture diagram] [test: a semicolon inside a directive
that a comment touches in a title, spaces before the directive, of an
architecture diagram] [test: a semicolon inside the first of two directives that
touch in a title, spaces before them, of an architecture diagram] [test: a
semicolon inside the directive that ends a title, a no-break space before it, of
an architecture diagram] [test: a semicolon inside the directive that ends a
title, U+2028 before it, of an architecture diagram] [test: a semicolon in the
text, two directives with spaces between them, a title, of an architecture
diagram] [test: a semicolon in the text, two directives with a space between
them, a title, of an architecture diagram] [test: a semicolon and a space before
two directives with spaces between them, a title, of an architecture diagram]
[test: a semicolon in the text, two directives with a tab between them, a title,
of an architecture diagram] [test: a semicolon in the text, two directives that
touch, spaces before them, a title, of an architecture diagram] [test: a
semicolon that touches two directives in a title, of an architecture diagram]
[test: a semicolon that touches the second of two directives in a title, of an
architecture diagram] [test: a semicolon that touches the first of two
directives in a title, of an architecture diagram] [test: a semicolon between
two directives in a title, spaces around it, of an architecture diagram] [test:
a semicolon touching the last of two directives in a title, of an architecture
diagram] [test: a semicolon after the last of two directives in a title, spaces
around it and a comment after it, of an architecture diagram] [test: a second
semicolon touching the semicolon that the line rule ignores, spaces and a
directive after them, in a title of an architecture diagram] [test: a second
semicolon touching the semicolon that the line rule ignores, a directive and
spaces after them, in a title of an architecture diagram] [test: released output
that the document does not state: a second semicolon touching the semicolon that
the line rule ignores, a directive touching them, in a title of an architecture
diagram] [test: a second semicolon touching the semicolon that the line rule
ignores, a directive that a comment touches, in a title of an architecture
diagram] [test: a second semicolon touching the semicolon that the line rule
ignores, a directive and a space and a comment, in a title of an architecture
diagram] [test: spaces and a second semicolon after the semicolon that the line
rule ignores, a directive after them, in a title of an architecture diagram]
[test: a space and a second semicolon after the semicolon that the line rule
ignores, a directive after them, in a title of an architecture diagram] [test: a
tab and a second semicolon after the semicolon that the line rule ignores, a
directive after them, in a title of an architecture diagram] [test: a no-break
space and a second semicolon after the semicolon that the line rule ignores, a
directive after them, in a title of an architecture diagram] [test: a second
semicolon touching the semicolon that the line rule ignores, a no-break space
and a directive after them, in a title of an architecture diagram] [test: a
second semicolon touching the semicolon that the line rule ignores, U+2028 and a
directive after them, in a title of an architecture diagram] [test: two
semicolons after the semicolon that the line rule ignores, a directive after
them, in a title of an architecture diagram] [test: U+2028 and a directive after
the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: U+2029 and a directive after the semicolon that the line rule ignores, in
a title of an architecture diagram] [test: U+2028, a directive and spaces after
the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: two semicolons that the line rule does not ignore, spaces and a directive
after them, in a title of an architecture diagram] [test: released output that
the document does not state: text and a semicolon after the semicolon that the
line rule does not ignore, spaces and a directive after them, in a title of an
architecture diagram] [test: a tab and a directive after the semicolon that the
line rule ignores, in a title of an architecture diagram] [test: a no-break
space and a directive after the semicolon that the line rule ignores, in a title
of an architecture diagram] [test: released output that the document does not
state: spaces and a directive that a comment touches after the semicolon that
the line rule ignores, in a title of an architecture diagram] [test: spaces and
two directives with spaces between them after the semicolon that the line rule
ignores, in a title of an architecture diagram] [test: a semicolon at the end of
a title with whitespace around its text, of an architecture diagram] [test: a
semicolon in the text of a title, spaces and a directive after it, of an
architecture diagram] [test: spaces around a semicolon in the text of a title, a
directive after it, of an architecture diagram] [test: U+000B between two
directives, spaces after the last, in a title of an architecture diagram] [test:
U+000B after the last directive and spaces of a title of an architecture
diagram] [test: U+000C between two directives, spaces after the last, in a title
of an architecture diagram] [test: U+000C after the last directive and spaces of
a title of an architecture diagram] [test: a no-break space after the last
directive and spaces of a title of an architecture diagram] [test: U+1680
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+1680 after the last directive and spaces of a title of an
architecture diagram] [test: U+2000 between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+2000 after the last
directive and spaces of a title of an architecture diagram] [test: U+2001
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+2001 after the last directive and spaces of a title of an
architecture diagram] [test: U+2002 between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+2002 after the last
directive and spaces of a title of an architecture diagram] [test: U+2003
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+2003 after the last directive and spaces of a title of an
architecture diagram] [test: U+2004 between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+2004 after the last
directive and spaces of a title of an architecture diagram] [test: U+2005
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+2005 after the last directive and spaces of a title of an
architecture diagram] [test: U+2006 between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+2006 after the last
directive and spaces of a title of an architecture diagram] [test: U+2007
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+2007 after the last directive and spaces of a title of an
architecture diagram] [test: U+2008 between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+2008 after the last
directive and spaces of a title of an architecture diagram] [test: U+2009
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+2009 after the last directive and spaces of a title of an
architecture diagram] [test: U+200A between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+200A after the last
directive and spaces of a title of an architecture diagram] [test: U+202F
between two directives, spaces after the last, in a title of an architecture
diagram] [test: U+202F after the last directive and spaces of a title of an
architecture diagram] [test: U+205F between two directives, spaces after the
last, in a title of an architecture diagram] [test: U+205F after the last
directive and spaces of a title of an architecture diagram] [test: U+3000 after
the last directive and spaces of a title of an architecture diagram] [test:
U+FEFF between two directives, spaces after the last, in a title of an
architecture diagram] [test: U+FEFF after the last directive and spaces of a
title of an architecture diagram] [test: U+2028 after the last directive and
spaces of a title of an architecture diagram] [test: U+2029 after the last
directive and spaces of a title of an architecture diagram] [test: a no-break
space between two directives, a comment touching the last, in a title of an
architecture diagram] [test: a no-break space between two directives, a space
and a comment after the last, in a title of an architecture diagram] [test: a
no-break space between two directives, spaces and a comment after the last, in a
title of an architecture diagram] [test: a no-break space after the last
directive, a comment touching it, in a title of an architecture diagram] [test:
a no-break space after the last directive, spaces and a comment after it, in a
title of an architecture diagram] [test: a no-break space after the last
directive and spaces, spaces and a comment after it, in a title of an
architecture diagram] [test: a no-break space after the last directive and a
tab, spaces and a comment after it, in a title of an architecture diagram]
[test: U+2003 between two directives, a comment touching the last, in a title of
an architecture diagram] [test: U+2003 between two directives, a space and a
comment after the last, in a title of an architecture diagram] [test: U+2003
between two directives, spaces and a comment after the last, in a title of an
architecture diagram] [test: U+2003 after the last directive, a comment touching
it, in a title of an architecture diagram] [test: U+2003 after the last
directive, spaces and a comment after it, in a title of an architecture diagram]
[test: U+2003 after the last directive and spaces, spaces and a comment after
it, in a title of an architecture diagram] [test: U+2003 after the last
directive and a tab, spaces and a comment after it, in a title of an
architecture diagram] [test: a semicolon in the text, a no-break space between
two directives, in a title of an architecture diagram] [test: a semicolon in the
text, a no-break space after the last directive, in a title of an architecture
diagram] [test: a semicolon inside the directive, a no-break space after it, in
a title of an architecture diagram] [test: U+000B between a semicolon that the
line rule ignores and a second semicolon, a directive after them, in a title of
an architecture diagram] [test: U+000C between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+1680 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2000 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2001 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2002 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2003 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2004 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2005 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2006 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2007 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2008 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+2009 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+200A between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+202F between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+205F between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+3000 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+FEFF between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in a title of an
architecture diagram] [test: U+000B before the first of two directives that a
space separates, in a title of an architecture diagram] [test: U+000B before the
first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+000B before a directive that spaces and a comment follow in a
title of an architecture diagram] [test: U+000C before the first of two
directives that a space separates, in a title of an architecture diagram] [test:
U+000C before the first of two directives that spaces separate, in a title of an
architecture diagram] [test: U+000C before a directive that spaces and a comment
follow in a title of an architecture diagram] [test: a no-break space before the
first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+1680 before the first of two directives that a space
separates, in a title of an architecture diagram] [test: U+1680 before the first
of two directives that spaces separate, in a title of an architecture diagram]
[test: U+1680 before a directive that spaces and a comment follow in a title of
an architecture diagram] [test: U+2000 before the first of two directives that a
space separates, in a title of an architecture diagram] [test: U+2000 before the
first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+2000 before a directive that spaces and a comment follow in a
title of an architecture diagram] [test: U+2001 before the first of two
directives that a space separates, in a title of an architecture diagram] [test:
U+2001 before the first of two directives that spaces separate, in a title of an
architecture diagram] [test: U+2001 before a directive that spaces and a comment
follow in a title of an architecture diagram] [test: U+2002 before the first of
two directives that a space separates, in a title of an architecture diagram]
[test: U+2002 before the first of two directives that spaces separate, in a
title of an architecture diagram] [test: U+2002 before a directive that spaces
and a comment follow in a title of an architecture diagram] [test: U+2003 before
the first of two directives that a space separates, in a title of an
architecture diagram] [test: U+2003 before the first of two directives that
spaces separate, in a title of an architecture diagram] [test: U+2003 before a
directive that spaces and a comment follow in a title of an architecture
diagram] [test: U+2004 before the first of two directives that a space
separates, in a title of an architecture diagram] [test: U+2004 before the first
of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2004 before a directive that spaces and a comment follow in a title of
an architecture diagram] [test: U+2005 before the first of two directives that a
space separates, in a title of an architecture diagram] [test: U+2005 before the
first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+2005 before a directive that spaces and a comment follow in a
title of an architecture diagram] [test: U+2006 before the first of two
directives that a space separates, in a title of an architecture diagram] [test:
U+2006 before the first of two directives that spaces separate, in a title of an
architecture diagram] [test: U+2006 before a directive that spaces and a comment
follow in a title of an architecture diagram] [test: U+2007 before the first of
two directives that a space separates, in a title of an architecture diagram]
[test: U+2007 before the first of two directives that spaces separate, in a
title of an architecture diagram] [test: U+2007 before a directive that spaces
and a comment follow in a title of an architecture diagram] [test: U+2008 before
the first of two directives that a space separates, in a title of an
architecture diagram] [test: U+2008 before the first of two directives that
spaces separate, in a title of an architecture diagram] [test: U+2008 before a
directive that spaces and a comment follow in a title of an architecture
diagram] [test: U+2009 before the first of two directives that a space
separates, in a title of an architecture diagram] [test: U+2009 before the first
of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2009 before a directive that spaces and a comment follow in a title of
an architecture diagram] [test: U+200A before the first of two directives that a
space separates, in a title of an architecture diagram] [test: U+200A before the
first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+200A before a directive that spaces and a comment follow in a
title of an architecture diagram] [test: U+202F before the first of two
directives that a space separates, in a title of an architecture diagram] [test:
U+202F before the first of two directives that spaces separate, in a title of an
architecture diagram] [test: U+202F before a directive that spaces and a comment
follow in a title of an architecture diagram] [test: U+205F before the first of
two directives that a space separates, in a title of an architecture diagram]
[test: U+205F before the first of two directives that spaces separate, in a
title of an architecture diagram] [test: U+205F before a directive that spaces
and a comment follow in a title of an architecture diagram] [test: U+3000 before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+FEFF before the first of two directives that a space
separates, in a title of an architecture diagram] [test: U+FEFF before the first
of two directives that spaces separate, in a title of an architecture diagram]
[test: U+FEFF before a directive that spaces and a comment follow in a title of
an architecture diagram] [test: a run before the directive after a U+2028 inside
the text of a title of an architecture diagram] [test: spaces after the
directive after a U+2028 inside the text of a title of an architecture diagram]
[test: spaces after the directive after a U+2029 inside the text of a title of
an architecture diagram] [test: spaces between two directives after a U+2028
inside the text of a title of an architecture diagram] [test: a tab after the
directive after a U+2028 inside the text of a title of an architecture diagram]
[test: a run before two directives that touch after a U+2028 inside the text of
a title of an architecture diagram] [test: U+000B and spaces before the first of
two directives that spaces separate, in a title of an architecture diagram]
[test: U+000C and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: a no-break space and
spaces before the first of two directives that spaces separate, in a title of an
architecture diagram] [test: U+1680 and spaces before the first of two
directives that spaces separate, in a title of an architecture diagram] [test:
U+2000 and spaces before the first of two directives that spaces separate, in a
title of an architecture diagram] [test: U+2001 and spaces before the first of
two directives that spaces separate, in a title of an architecture diagram]
[test: U+2002 and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: U+2003 and spaces before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+2004 and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: U+2005 and spaces before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+2006 and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: U+2007 and spaces before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+2008 and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: U+2009 and spaces before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+200A and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: U+202F and spaces before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+205F and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: U+3000 and spaces before
the first of two directives that spaces separate, in a title of an architecture
diagram] [test: U+FEFF and spaces before the first of two directives that spaces
separate, in a title of an architecture diagram] [test: a no-break space and a
tab before the first of two directives that a space separates, in a title of an
architecture diagram] [test: a no-break space before the first of two directives
that a tab separates, in a title of an architecture diagram] [test: U+2003 and a
tab before the first of two directives that a space separates, in a title of an
architecture diagram] [test: U+2003 before the first of two directives that a
tab separates, in a title of an architecture diagram] [test: U+2028 before the
first of two directives that a tab separates, in a title of an architecture
diagram] [test: U+2029 before the first of two directives that a tab separates,
in a title of an architecture diagram] [test: a U+2028 inside the directive that
ends a title, spaces before it, of an architecture diagram] [test: a U+2028
inside the directive that ends a title, spaces after it, of an architecture
diagram] [test: a U+2029 inside the directive that ends a title, spaces before
it, of an architecture diagram] [test: a U+2029 inside the directive that ends a
title, spaces after it, of an architecture diagram] [test: a line break inside
the directive that ends a title, spaces before it, of an architecture diagram]
[test: a line break inside the directive that ends a title, spaces after it, of
an architecture diagram] [test: a U+2028 inside the first of two directives that
spaces separate, in a title of an architecture diagram] [test: a U+2028 inside
the last of two directives, spaces before both, in a title of an architecture
diagram] [test: a U+2028 inside the first of two directives that touch, spaces
before them, in a title of an architecture diagram] [test: a U+2028 inside the
directive that ends a title, a no-break space before it, of an architecture
diagram] [test: a U+2028 inside a directive that a comment touches in a title,
spaces before it, of an architecture diagram] [test: a U+2028 inside a directive
that spaces and a comment follow in a title, of an architecture diagram] [test:
a line break inside the first of two directives that spaces separate, in a title
of an architecture diagram] [test: a line break inside the last of two
directives, spaces before both, in a title of an architecture diagram] [test: a
line break inside the first of two directives that touch, spaces before them, in
a title of an architecture diagram] [test: a line break inside the directive
that ends a title, a no-break space before it, of an architecture diagram]
[test: a line break inside a directive that a comment touches in a title, spaces
before it, of an architecture diagram] [test: a line break inside a directive
that spaces and a comment follow in a title, of an architecture diagram] [test:
a tab between the keyword and the directive of a title of directives only of an
architecture diagram] [test: spaces between the keyword and the directive of a
title of directives only of an architecture diagram] [test: spaces after the
directive of a title of directives only of an architecture diagram] [test:
spaces on both sides of the directive of a title of directives only of an
architecture diagram] [test: two directives that spaces separate, a title of
directives only of an architecture diagram] [test: two directives that touch,
spaces before them, a title of directives only of an architecture diagram]
[test: a comment that touches the directive of a title of directives only of an
architecture diagram] [test: a space and a comment after the directive of a
title of directives only of an architecture diagram] [test: a wide space before
two directives that spaces separate, one space before the first directive, in a
title of an architecture diagram] [test: a wide space before two directives that
spaces separate, a run of spaces before the first directive, in a title of an
architecture diagram] [test: a wide space before two directives that spaces
separate, a tab before the first directive, in a title of an architecture
diagram] [test: a wide space before two directives that spaces separate, U+2028
before the first directive, in a title of an architecture diagram] [test: a wide
space before two directives that spaces separate, U+2029 before the first
directive, in a title of an architecture diagram] [test: a wide space before two
directives that spaces separate, a no-break space between the two directives, in
a title of an architecture diagram] [test: a wide space before two directives
that spaces separate, U+2028 between the two directives, in a title of an
architecture diagram] [test: a wide space before two directives that spaces
separate, U+2029 between the two directives, in a title of an architecture
diagram] [test: a wide space before two directives that spaces separate, the
first directive holds a line break inside, in a title of an architecture
diagram] [test: a wide space before two directives that spaces separate, the
last directive holds a line break inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the first
directive holds a `;` inside, in a title of an architecture diagram] [test: a
wide space before two directives that spaces separate, the last directive holds
a `;` inside, in a title of an architecture diagram] [test: a wide space before
two directives that spaces separate, the first directive holds a U+2028 inside,
in a title of an architecture diagram] [test: a wide space before two directives
that spaces separate, the last directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a wide space before two directives that spaces
separate, a comment touching the last directive, in a title of an architecture
diagram] [test: a wide space before two directives that spaces separate, a value
of directives only, in a title of an architecture diagram] [test: a wide space
before a directive that spaces and a comment follow, one space before the first
directive, in a title of an architecture diagram] [test: a wide space before a
directive that spaces and a comment follow, a run of spaces before the first
directive, in a title of an architecture diagram] [test: a wide space before a
directive that spaces and a comment follow, a tab before the first directive, in
a title of an architecture diagram] [test: a wide space before a directive that
spaces and a comment follow, one space after the last directive, in a title of
an architecture diagram] [test: a wide space before a directive that spaces and
a comment follow, a tab after the last directive, in a title of an architecture
diagram] [test: a wide space before a directive that spaces and a comment
follow, a no-break space after the last directive, in a title of an architecture
diagram] [test: a wide space before a directive that spaces and a comment
follow, the first directive holds a line break inside, in a title of an
architecture diagram] [test: a wide space before a directive that spaces and a
comment follow, the first directive holds a `;` inside, in a title of an
architecture diagram] [test: a wide space before a directive that spaces and a
comment follow, the first directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a wide space before a directive that spaces and a
comment follow, a second directive touching the first, in a title of an
architecture diagram] [test: a wide space before a directive that spaces and a
comment follow, a second directive after a space, in a title of an architecture
diagram] [test: a wide space before a directive that spaces and a comment
follow, a value of directives only, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches
the last, in a title of an architecture diagram] [test: a wide space before two
directives that touch and a comment that touches the last, one space before the
first directive, in a title of an architecture diagram] [test: a wide space
before two directives that touch and a comment that touches the last, a run of
spaces before the first directive, in a title of an architecture diagram] [test:
a wide space before two directives that touch and a comment that touches the
last, a tab before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches
the last, one space after the last directive, in a title of an architecture
diagram] [test: a wide space before two directives that touch and a comment that
touches the last, a tab after the last directive, in a title of an architecture
diagram] [test: a wide space before two directives that touch and a comment that
touches the last, a no-break space after the last directive, in a title of an
architecture diagram] [test: a wide space before two directives that touch and a
comment that touches the last, the first directive holds a line break inside, in
a title of an architecture diagram] [test: a wide space before two directives
that touch and a comment that touches the last, the last directive holds a line
break inside, in a title of an architecture diagram] [test: a wide space before
two directives that touch and a comment that touches the last, the first
directive holds a `;` inside, in a title of an architecture diagram] [test: a
wide space before two directives that touch and a comment that touches the last,
the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches
the last, the first directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a wide space before two directives that touch and a
comment that touches the last, the last directive holds a U+2028 inside, in a
title of an architecture diagram] [test: a wide space before two directives that
touch and a comment that touches the last, a value of directives only, in a
title of an architecture diagram] [test: a U+2028 before two directives that
touch, one space before the first directive, in a title of an architecture
diagram] [test: a U+2028 before two directives that touch, a run of spaces
before the first directive, in a title of an architecture diagram] [test: a
U+2028 before two directives that touch, a tab before the first directive, in a
title of an architecture diagram] [test: a U+2028 before two directives that
touch, one space after the last directive, in a title of an architecture
diagram] [test: a U+2028 before two directives that touch, a run of spaces after
the last directive, in a title of an architecture diagram] [test: a U+2028
before two directives that touch, a tab after the last directive, in a title of
an architecture diagram] [test: a U+2028 before two directives that touch, a
no-break space after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, U+2028 after the last
directive, in a title of an architecture diagram] [test: a U+2028 before two
directives that touch, U+2029 after the last directive, in a title of an
architecture diagram] [test: a U+2028 before two directives that touch, the
first directive holds a line break inside, in a title of an architecture
diagram] [test: a U+2028 before two directives that touch, the last directive
holds a line break inside, in a title of an architecture diagram] [test: a
U+2028 before two directives that touch, the first directive holds a `;` inside,
in a title of an architecture diagram] [test: a U+2028 before two directives
that touch, the last directive holds a `;` inside, in a title of an architecture
diagram] [test: a U+2028 before two directives that touch, the first directive
holds a U+2028 inside, in a title of an architecture diagram] [test: a U+2028
before two directives that touch, the last directive holds a U+2028 inside, in a
title of an architecture diagram] [test: a U+2028 before two directives that
touch, a value of directives only, in a title of an architecture diagram] [test:
a U+2028 before a directive that spaces follow, in a title of an architecture
diagram] [test: a U+2028 before a directive that spaces follow, one space before
the first directive, in a title of an architecture diagram] [test: a U+2028
before a directive that spaces follow, a run of spaces before the first
directive, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces follow, a tab before the first directive, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces follow,
U+2029 before the first directive, in a title of an architecture diagram] [test:
a U+2028 before a directive that spaces follow, one space after the last
directive, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces follow, a tab after the last directive, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces follow, a
no-break space after the last directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, U+2028 after the last
directive, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces follow, U+2029 after the last directive, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces follow, the
first directive holds a line break inside, in a title of an architecture
diagram] [test: a U+2028 before a directive that spaces follow, the first
directive holds a `;` inside, in a title of an architecture diagram] [test: a
U+2028 before a directive that spaces follow, the first directive holds a U+2028
inside, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces follow, a second directive after a space, in a title of an
architecture diagram] [test: a U+2028 before two directives that spaces
separate, a no-break space between the two directives, in a title of an
architecture diagram] [test: a U+2028 before two directives that spaces
separate, U+2028 between the two directives, in a title of an architecture
diagram] [test: a U+2028 before two directives that spaces separate, U+2029
between the two directives, in a title of an architecture diagram] [test: a
U+2028 before two directives that spaces separate, the first directive holds a
line break inside, in a title of an architecture diagram] [test: a U+2028 before
two directives that spaces separate, the last directive holds a line break
inside, in a title of an architecture diagram] [test: a U+2028 before two
directives that spaces separate, the first directive holds a `;` inside, in a
title of an architecture diagram] [test: a U+2028 before two directives that
spaces separate, the last directive holds a `;` inside, in a title of an
architecture diagram] [test: a U+2028 before two directives that spaces
separate, the first directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a U+2028 before two directives that spaces
separate, the last directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a directive that holds a line break, spaces before
it, one space before the first directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a tab before the
first directive, in a title of an architecture diagram] [test: a directive that
holds a line break, spaces before it, U+2028 before the first directive, in a
title of an architecture diagram] [test: a directive that holds a line break,
spaces before it, U+2029 before the first directive, in a title of an
architecture diagram] [test: a directive that holds a line break, spaces before
it, one space after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a tab after the
last directive, in a title of an architecture diagram] [test: a directive that
holds a line break, spaces before it, a no-break space after the last directive,
in a title of an architecture diagram] [test: a directive that holds a line
break, spaces before it, U+2028 after the last directive, in a title of an
architecture diagram] [test: a directive that holds a line break, spaces before
it, U+2029 after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a second directive
after a space, in a title of an architecture diagram] [test: a directive that
holds a line break, spaces before it, a value of directives only, in a title of
an architecture diagram] [test: a directive that holds a U+2028, spaces before
it, one space before the first directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, a tab before the first
directive, in a title of an architecture diagram] [test: a directive that holds
a U+2028, spaces before it, U+2028 before the first directive, in a title of an
architecture diagram] [test: a directive that holds a U+2028, spaces before it,
U+2029 before the first directive, in a title of an architecture diagram] [test:
a directive that holds a U+2028, spaces before it, one space after the last
directive, in a title of an architecture diagram] [test: a directive that holds
a U+2028, spaces before it, a tab after the last directive, in a title of an
architecture diagram] [test: a directive that holds a U+2028, spaces before it,
a no-break space after the last directive, in a title of an architecture
diagram] [test: a directive that holds a U+2028, spaces before it, U+2028 after
the last directive, in a title of an architecture diagram] [test: a directive
that holds a U+2028, spaces before it, U+2029 after the last directive, in a
title of an architecture diagram] [test: a directive that holds a U+2028, spaces
before it, a second directive after a space, in a title of an architecture
diagram] [test: a directive that holds a U+2028, spaces before it, a value of
directives only, in a title of an architecture diagram] [test: a U+2028 inside
the text, spaces before the directive, one space before the first directive, in
a title of an architecture diagram] [test: a U+2028 inside the text, spaces
before the directive, a tab before the first directive, in a title of an
architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, a no-break space before the first directive, in a title of an
architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, U+2028 before the first directive, in a title of an architecture
diagram] [test: a U+2028 inside the text, spaces before the directive, U+2029
before the first directive, in a title of an architecture diagram] [test: a
U+2028 inside the text, spaces before the directive, one space after the last
directive, in a title of an architecture diagram] [test: a U+2028 inside the
text, spaces before the directive, a tab after the last directive, in a title of
an architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, a no-break space after the last directive, in a title of an
architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, U+2028 after the last directive, in a title of an architecture
diagram] [test: a U+2028 inside the text, spaces before the directive, U+2029
after the last directive, in a title of an architecture diagram] [test: a U+2028
inside the text, spaces before the directive, the first directive holds a line
break inside, in a title of an architecture diagram] [test: a U+2028 inside the
text, spaces before the directive, the first directive holds a `;` inside, in a
title of an architecture diagram] [test: a U+2028 inside the text, spaces before
the directive, the first directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, a second directive touching the first, in a title of an architecture
diagram] [test: a U+2028 inside the text, spaces before the directive, a second
directive after a space, in a title of an architecture diagram] [test: a U+2028
inside the text, spaces before the directive, a comment touching the last
directive, in a title of an architecture diagram] [test: a U+2028 inside the
text, spaces before the directive, a value of directives only, in a title of an
architecture diagram] [test: a value of directives only, spaces after the
directive, a tab before the first directive, in a title of an architecture
diagram] [test: a value of directives only, spaces after the directive, one
space after the last directive, in a title of an architecture diagram] [test: a
value of directives only, spaces after the directive, a tab after the last
directive, in a title of an architecture diagram] [test: a value of directives
only, spaces after the directive, a no-break space after the last directive, in
a title of an architecture diagram] [test: a value of directives only, spaces
after the directive, U+2028 after the last directive, in a title of an
architecture diagram] [test: a value of directives only, spaces after the
directive, U+2029 after the last directive, in a title of an architecture
diagram] [test: a value of directives only, spaces after the directive, the
first directive holds a line break inside, in a title of an architecture
diagram] [test: a value of directives only, spaces after the directive, the
first directive holds a `;` inside, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, the first
directive holds a U+2028 inside, in a title of an architecture diagram] [test: a
value of directives only, spaces after the directive, a second directive
touching the first, in a title of an architecture diagram] [test: a value of
directives only, spaces after the directive, a second directive after a space,
in a title of an architecture diagram] [test: a directive inside the text,
spaces before and after the last directive, in a title of an architecture
diagram] [test: a directive inside the text, spaces before and after the last
directive, one space before the first directive, in a title of an architecture
diagram] [test: a directive inside the text, spaces before and after the last
directive, a tab before the first directive, in a title of an architecture
diagram] [test: a directive inside the text, spaces before and after the last
directive, a no-break space before the first directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, U+2028 before the first directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, U+2029 before the first directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, one space after the last directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, a tab after the last directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, a no-break space after the last directive, in a title
of an architecture diagram] [test: a directive inside the text, spaces before
and after the last directive, U+2028 after the last directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, U+2029 after the last directive, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, the first directive holds a line break inside, in a
title of an architecture diagram] [test: a directive inside the text, spaces
before and after the last directive, the first directive holds a `;` inside, in
a title of an architecture diagram] [test: a directive inside the text, spaces
before and after the last directive, the first directive holds a U+2028 inside,
in a title of an architecture diagram] [test: a directive inside the text,
spaces before and after the last directive, a second directive touching the
first, in a title of an architecture diagram] [test: a directive inside the
text, spaces before and after the last directive, a second directive after a
space, in a title of an architecture diagram] [test: a directive inside the
text, spaces before and after the last directive, a comment touching the last
directive, in a title of an architecture diagram] [test: a directive inside the
text, spaces before and after the last directive, a value of directives only, in
a title of an architecture diagram] [test: a `;` in the text, spaces before the
directive, one space before the first directive, in a title of an architecture
diagram] [test: a `;` in the text, spaces before the directive, one space after
the last directive, in a title of an architecture diagram] [test: a `;` in the
text, spaces before the directive, U+2028 after the last directive, in a title
of an architecture diagram] [test: a `;` in the text, spaces before the
directive, U+2029 after the last directive, in a title of an architecture
diagram] [test: a `;` in the text, spaces before the directive, the first
directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the first directive holds
a `;` inside, in a title of an architecture diagram] [test: a `;` in the text,
spaces before the directive, the first directive holds a U+2028 inside, in a
title of an architecture diagram] [test: a `;` in the text, spaces between two
directives, a tab before the first directive, in a title of an architecture
diagram] [test: a `;` in the text, spaces between two directives, a no-break
space before the first directive, in a title of an architecture diagram] [test:
a `;` in the text, spaces between two directives, U+2028 before the first
directive, in a title of an architecture diagram] [test: a `;` in the text,
spaces between two directives, U+2029 before the first directive, in a title of
an architecture diagram] [test: a `;` in the text, spaces between two
directives, a tab between the two directives, in a title of an architecture
diagram] [test: a `;` in the text, spaces between two directives, U+2028 between
the two directives, in a title of an architecture diagram] [test: a `;` in the
text, spaces between two directives, U+2029 between the two directives, in a
title of an architecture diagram] [test: a `;` in the text, spaces between two
directives, the first directive holds a line break inside, in a title of an
architecture diagram] [test: a `;` in the text, spaces between two directives,
the last directive holds a line break inside, in a title of an architecture
diagram] [test: a `;` in the text, spaces between two directives, the first
directive holds a `;` inside, in a title of an architecture diagram] [test: a
`;` in the text, spaces between two directives, the last directive holds a `;`
inside, in a title of an architecture diagram] [test: a `;` in the text, spaces
between two directives, the first directive holds a U+2028 inside, in a title of
an architecture diagram] [test: a `;` in the text, spaces between two
directives, the last directive holds a U+2028 inside, in a title of an
architecture diagram] [test: a `;` in the text, spaces between two directives, a
comment touching the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, one space before the
first directive, in a title of an architecture diagram] [test: a `;` between two
directives, spaces around it, a tab before the first directive, in a title of an
architecture diagram] [test: a `;` between two directives, spaces around it, a
no-break space before the first directive, in a title of an architecture
diagram] [test: a `;` between two directives, spaces around it, U+2028 before
the first directive, in a title of an architecture diagram] [test: a `;` between
two directives, spaces around it, U+2029 before the first directive, in a title
of an architecture diagram] [test: a `;` between two directives, spaces around
it, one space after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a run of spaces after the
last directive, in a title of an architecture diagram] [test: a `;` between two
directives, spaces around it, a tab after the last directive, in a title of an
architecture diagram] [test: a `;` between two directives, spaces around it, a
no-break space after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, U+2028 after the last
directive, in a title of an architecture diagram] [test: a `;` between two
directives, spaces around it, U+2029 after the last directive, in a title of an
architecture diagram] [test: a `;` between two directives, spaces around it, the
first directive holds a line break inside, in a title of an architecture
diagram] [test: a `;` between two directives, spaces around it, the last
directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the first directive holds
a `;` inside, in a title of an architecture diagram] [test: a `;` between two
directives, spaces around it, the last directive holds a `;` inside, in a title
of an architecture diagram] [test: a `;` between two directives, spaces around
it, the first directive holds a U+2028 inside, in a title of an architecture
diagram] [test: a `;` between two directives, spaces around it, the last
directive holds a U+2028 inside, in a title of an architecture diagram] [test: a
`;` between two directives, spaces around it, one directive only, in a title of
an architecture diagram] [test: a `;` between two directives, spaces around it,
a comment touching the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a value of directives
only, in a title of an architecture diagram] [test: a `;` after the last
directive, one space before the first directive, in a title of an architecture
diagram] [test: a `;` after the last directive, a tab before the first
directive, in a title of an architecture diagram] [test: a `;` after the last
directive, a no-break space before the first directive, in a title of an
architecture diagram] [test: a `;` after the last directive, U+2028 before the
first directive, in a title of an architecture diagram] [test: a `;` after the
last directive, U+2029 before the first directive, in a title of an architecture
diagram] [test: a `;` after the last directive, the first directive holds a line
break inside, in a title of an architecture diagram] [test: a `;` after the last
directive, the first directive holds a `;` inside, in a title of an architecture
diagram] [test: a `;` after the last directive, the first directive holds a
U+2028 inside, in a title of an architecture diagram] [test: a `;` after the
last directive, a second directive touching the first, in a title of an
architecture diagram] [test: a `;` after the last directive, a second directive
after a space, in a title of an architecture diagram] [test: a `;` after the
last directive, a comment touching the last directive, in a title of an
architecture diagram] [test: a `;` after the last directive, a value of
directives only, in a title of an architecture diagram] [test: a U+2028 before
two directives that a wide space separates, a comment after them, one space
before the first directive, in a title of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a tab before the first directive, in a title of an architecture diagram] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, a no-break space before the first directive, in a title of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a value of directives only, in a title of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, one space before the first directive, in a title of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, a tab before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
value of directives only, in a title of an architecture diagram] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it, in
a title of an architecture diagram] [test: a `;` after the last directive, a
U+2028 before the directives, a comment after it, one space before the first
directive, in a title of an architecture diagram] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, a run of spaces
before the first directive, in a title of an architecture diagram] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it, a
tab before the first directive, in a title of an architecture diagram] [test: a
`;` after the last directive, a U+2028 before the directives, a comment after
it, a no-break space before the first directive, in a title of an architecture
diagram] [test: a `;` after the last directive, a U+2028 before the directives,
a comment after it, U+2029 before the first directive, in a title of an
architecture diagram] [test: a `;` after the last directive, a U+2028 before the
directives, a comment after it, the first directive holds a line break inside,
in a title of an architecture diagram] [test: a `;` after the last directive, a
U+2028 before the directives, a comment after it, the first directive holds a
`;` inside, in a title of an architecture diagram] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, the first
directive holds a U+2028 inside, in a title of an architecture diagram] [test: a
`;` after the last directive, a U+2028 before the directives, a comment after
it, a second directive touching the first, in a title of an architecture
diagram] [test: a `;` after the last directive, a U+2028 before the directives,
a comment after it, a second directive after a space, in a title of an
architecture diagram] [test: a `;` after the last directive, a U+2028 before the
directives, a comment after it, no comment, in a title of an architecture
diagram] [test: a `;` after the last directive, a U+2028 before the directives,
a comment after it, a value of directives only, in a title of an architecture
diagram] [test: a `;` between two directives, a U+2028 before the directives, a
comment after them, in a title of an architecture diagram] [test: a `;` between
two directives, a U+2028 before the directives, a comment after them, one space
before the first directive, in a title of an architecture diagram] [test: a `;`
between two directives, a U+2028 before the directives, a comment after them, a
run of spaces before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment
after them, a tab before the first directive, in a title of an architecture
diagram] [test: a `;` between two directives, a U+2028 before the directives, a
comment after them, a no-break space before the first directive, in a title of
an architecture diagram] [test: a `;` between two directives, a U+2028 before
the directives, a comment after them, U+2029 before the first directive, in a
title of an architecture diagram] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, the first directive holds a line
break inside, in a title of an architecture diagram] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, the last
directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment
after them, the first directive holds a `;` inside, in a title of an
architecture diagram] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, the last directive holds a `;` inside, in a
title of an architecture diagram] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, the first directive holds a U+2028
inside, in a title of an architecture diagram] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, the last
directive holds a U+2028 inside, in a title of an architecture diagram] [test: a
`;` between two directives, a U+2028 before the directives, a comment after
them, no comment, in a title of an architecture diagram] [test: a `;` between
two directives, a U+2028 before the directives, a comment after them, a value of
directives only, in a title of an architecture diagram] [test: a U+2028 after
the last directive that spaces and a comment follow, one space after the last
directive, in a title of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a tab after the last directive, in a
title of an architecture diagram] [test: a U+2028 after the last directive that
spaces and a comment follow, no comment, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one,
one space between the two directives, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one,
a run of spaces between the two directives, in a title of an architecture
diagram] [test: a U+2028 between two directives, spaces and a comment after the
last one, a tab between the two directives, in a title of an architecture
diagram] [test: a U+2028 between two directives, spaces and a comment after the
last one, a no-break space between the two directives, in a title of an
architecture diagram] [test: a U+2028 between two directives, spaces and a
comment after the last one, no comment, in a title of an architecture diagram]
[test: a directive, a `;`, two spaces, a directive, in a title of directives
only of an architecture diagram] [test: a directive, a space, a `;`, two spaces,
a directive, in a title of directives only of an architecture diagram] [test: a
directive, a tab, a `;`, two spaces, a directive, in a title of directives only
of an architecture diagram] [test: a directive, a no-break space, a `;`, two
spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, U+3000, a `;`, two spaces, a directive, in a title of
directives only of an architecture diagram] [test: a directive, a vertical tab,
a `;`, two spaces, a directive, in a title of directives only of an architecture
diagram] [test: a directive, a form feed, a `;`, two spaces, a directive, in a
title of directives only of an architecture diagram] [test: a directive, U+2028,
a `;`, two spaces, a directive, in a title of directives only of an architecture
diagram] [test: a directive, U+2029, a `;`, two spaces, a directive, in a title
of directives only of an architecture diagram] [test: a directive, a space,
U+2028, a `;`, two spaces, a directive, in a title of directives only of an
architecture diagram] [test: a directive, U+2028, a space, a `;`, two spaces, a
directive, in a title of directives only of an architecture diagram] [test: a
directive, two spaces, a `;`, a directive, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, a space, a
directive, in a title of directives only of an architecture diagram] [test: a
directive, two spaces, a `;`, a tab, a directive, in a title of directives only
of an architecture diagram] [test: a directive, two spaces, a `;`, a no-break
space, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, U+3000, a directive, in a title of
directives only of an architecture diagram] [test: a directive, two spaces, a
`;`, U+2028, a directive, in a title of directives only of an architecture
diagram] [test: a directive, two spaces, a `;`, U+2029, a directive, in a title
of directives only of an architecture diagram] [test: a directive, two spaces, a
`;`, a space, U+2028, a directive, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, two spaces, a
directive, a space, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, in a
title of directives only of an architecture diagram] [test: a directive, two
spaces, a `;`, two spaces, a directive, a tab, in a title of directives only of
an architecture diagram] [test: a directive, two spaces, a `;`, two spaces, a
directive, a no-break space, in a title of directives only of an architecture
diagram] [test: a directive, two spaces, a `;`, two spaces, a directive, U+3000,
in a title of directives only of an architecture diagram] [test: a directive,
two spaces, a `;`, two spaces, a directive, a vertical tab, in a title of
directives only of an architecture diagram] [test: a directive, two spaces, a
`;`, two spaces, a directive, U+2028, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, two spaces, a
directive, U+2029, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a comment, in a
title of directives only of an architecture diagram] [test: a directive, two
spaces, a `;`, two spaces, a directive, a space, a comment, in a title of
directives only of an architecture diagram] [test: a directive, two spaces, a
`;`, two spaces, a directive, a tab, a comment, in a title of directives only of
an architecture diagram] [test: a directive, two spaces, a `;`, two spaces, a
directive, a no-break space, a comment, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, in a title of
directives only of an architecture diagram] [test: a directive, a `;`, two
spaces, in a title of directives only of an architecture diagram] [test: a
directive, two spaces, a `;`, two spaces, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, a comment, in a
title of directives only of an architecture diagram] [test: a directive, a `;`,
a space, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a comment, in a title of
directives only of an architecture diagram] [test: a directive, a `;`, a
comment, in a title of directives only of an architecture diagram] [test: a
directive, two spaces, a `;`, a tab, a comment, in a title of directives only of
an architecture diagram] [test: a directive, a `;`, a `;`, in a title of
directives only of an architecture diagram] [test: a directive, two spaces, a
`;`, a `;`, in a title of directives only of an architecture diagram] [test: a
directive, a `;`, two spaces, a `;`, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, two spaces, a `;`,
in a title of directives only of an architecture diagram] [test: a directive,
two spaces, a `;`, two spaces, a `;`, two spaces, a directive, in a title of
directives only of an architecture diagram] [test: a directive, a `;`, a `;`,
two spaces, a directive, in a title of directives only of an architecture
diagram] [test: a directive, a directive, two spaces, a `;`, two spaces, a
directive, in a title of directives only of an architecture diagram] [test: a
directive, two spaces, a `;`, two spaces, a directive, a directive, in a title
of directives only of an architecture diagram] [test: a directive, a `;`, a
directive, a `;`, a directive, in a title of directives only of an architecture
diagram] [test: a directive, two spaces, a `;`, two spaces, a directive, two
spaces, a `;`, two spaces, a directive, in a title of directives only of an
architecture diagram] [test: a directive, two spaces, a `;`, two spaces, a
directive, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, a
`;`, in a title of directives only of an architecture diagram] [test: a
directive, two spaces, a directive, two spaces, a `;`, two spaces, a directive,
in a title of directives only of an architecture diagram] [test: a directive,
two spaces, a `;`, two spaces, a directive, two spaces, a directive, in a title
of directives only of an architecture diagram] [test: a directive, a `;`, two
spaces, a directive, two spaces, a `;`, two spaces, a directive, in a title of
directives only of an architecture diagram] [test: a directive, a `;`, a
directive, a `;`, in a title of directives only of an architecture diagram]
[test: a `;`, a directive, in a title of directives only of an architecture
diagram] [test: a `;`, two spaces, a directive, in a title of directives only of
an architecture diagram] [test: a directive, a `;`, two spaces, a `;`, two
spaces, in a title of directives only of an architecture diagram] [test: a `;`
in the comment after the last directive, two spaces around the `;` between two
directives, in a title of directives only of an architecture diagram] [test: a
directive, a `;`, a no-break space, a `;`, two spaces, a directive, in a title
of directives only of an architecture diagram] [test: a directive, a no-break
space, a `;`, two spaces, a `;`, two spaces, a directive, in a title of
directives only of an architecture diagram] [test: a directive, a `;`, U+2028, a
`;`, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a no-break space, two spaces,
a `;`, two spaces, a directive, in a title of directives only of an architecture
diagram] [test: a directive, a `;`, a no-break space, a `;`, two spaces, a `;`,
two spaces, a directive, in a title of directives only of an architecture
diagram] [test: a directive, U+2028, a `;`, two spaces, a `;`, two spaces, a
directive, in a title of directives only of an architecture diagram] [test: two
U+2028 before the directive that ends a title, of an architecture diagram]
[test: two U+2029 before the directive that ends a title, of an architecture
diagram] [test: U+2028 and U+2029 before the directive that ends a title, of an
architecture diagram] [test: two U+2028 before the directive that ends a title,
spaces after it, of an architecture diagram] [test: U+2029 and U+2028 before the
directive that ends a title, spaces after it, of an architecture diagram] [test:
two U+2028 before two directives that touch and end a title, of an architecture
diagram] [test: two U+2028 before a directive that a space and another directive
follow in a title, of an architecture diagram] [test: a U+2028 inside the
directive that ends a title, spaces before it, a comment after two spaces, of an
architecture diagram] [test: a U+2028 inside the directive of a title of
directives only, spaces before and after it, of an architecture diagram] [test:
a directive that starts the text of a title, two spaces and a text after it,
spaces at the end, of an architecture diagram] [test: a directive that starts
the text of a title, a space and a text after it, of an architecture diagram]
[test: two directives that touch and start the text of a title, two spaces and a
text after them, spaces at the end, of an architecture diagram] [test: two
directives that touch and start the text of a title, a tab and a text after
them, of an architecture diagram] [test: a directive that starts the text of a
title, a text with a run of spaces inside it, spaces at the end, of an
architecture diagram] [test: a directive that starts the text of a title, a text
with a tab inside it, a tab at the end, of an architecture diagram] [test: two
spaces before the directive that starts the text of a title, of an architecture
diagram] [test: two directives with spaces between them that start the text of a
title, of an architecture diagram] [test: a directive that starts the text of a
title and a directive that ends it, of an architecture diagram] [test: a U+2028
inside the directive that starts the text of a title, two spaces and a text
after it, spaces at the end, of an architecture diagram] [test: a line break
inside the directive that starts the text of a title, two spaces and a text
after it, spaces at the end, of an architecture diagram] [test: a `;` inside the
directive that starts the text of a title, two spaces and a text after it,
spaces at the end, of an architecture diagram] [test: a `;` at the end of a
title, spaces after the keyword, of an architecture diagram] [test: a `;` at the
end of a title, a run of spaces inside the text, of an architecture diagram]
[test: a `;` at the end of a title, spaces after it, of an architecture diagram]
[test: a `;` after spaces at the end of a title, spaces after it, of an
architecture diagram] [test: a text after the `;` of a title, spaces at the end,
of an architecture diagram] [test: released output that the document does not
state: a `;` inside the comment after the text of a title, spaces at the end, of
an architecture diagram] [test: a `;` at the end of a title, U+3000 after it, of
an architecture diagram] [test: released output that the document does not
state: a U+2028 in the text of a title that ends with a `;`, of an architecture
diagram] [test: a comment after the text of a title, spaces before it, of an
architecture diagram] [test: a run of spaces inside the text of a title, of an
architecture diagram] [test: a run of tabs inside the text of a title, spaces at
the end, of an architecture diagram] [test: a run of spaces inside a quoted
string in a title, of an architecture diagram] [test: a run of spaces beside a
directive inside the text of a title, of an architecture diagram] [test: text
after the `;` that the line rule ignores in a title, runs before and after it,
of an architecture diagram] [test: text touching the `;` that the line rule
ignores in a title, a run before it, of an architecture diagram] [test: text and
a run after the `;` that the line rule ignores in a title, spaces at the end, of
an architecture diagram] [test: two touching `;` that the line rule reads in a
title, a run before them, of an architecture diagram] [test: two `;` with spaces
between them that the line rule reads in a title, a run before them, of an
architecture diagram] [test: text after the last of two `;` that the line rule
reads in a title, runs around them, of an architecture diagram] [test: text
after the `;` that the line rule ignores after classDef in a title, of an
architecture diagram] [test: nothing after the `;` that the line rule ignores in
a title, runs before it, of an architecture diagram] [test: a run inside the
stretch of the line rule, nothing after the `;` in a title, spaces at the end,
of an architecture diagram] [test: released output that the document does not
state: nothing after the last of two `;` that the line rule reads in a title, of
an architecture diagram] [test: a comment after the `;` that the line rule
ignores in a title, of an architecture diagram] [test: released output that the
document does not state: a `;` inside the comment at the end of a title, a run
and spaces at the end, of an architecture diagram] [test: nothing after the `;`
that the line rule ignores in a title, spaces at the end, of an architecture
diagram] [test: a run after the keyword of a title, nothing after the `;` that
the line rule ignores, of an architecture diagram] [test: the literal style
without the trigger and a `;` at the end of a title, spaces at the end, of an
architecture diagram] [test: the word Style with a capital and a `;` at the end
of a title, spaces at the end, of an architecture diagram] [test: a tab after
the `;` that the line rule ignores in a title, runs before it, of an
architecture diagram] [test: a classDef trigger with nothing after the `;` in a
title, runs before it, of an architecture diagram] [test: the literal classDef
and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: the literal style inside a word and a `;` at the end of a title, spaces
at the end, of an architecture diagram] [test: the word classdef in lower case
and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a line follows, in a
title of an architecture diagram] [test: U+2028 before a directive that a
comment touches, the text ends, in a title of an architecture diagram] [test:
U+2028 before a directive that a comment touches, an empty line follows, in a
title of an architecture diagram] [test: U+2028 before a directive that a
comment follows after spaces, a line follows, in a title of an architecture
diagram] [test: U+2028 before a directive that a comment follows after spaces,
the text ends, in a title of an architecture diagram] [test: U+2028 before a
directive that a comment follows after spaces, an empty line follows, in a title
of an architecture diagram] [test: U+2029 before a directive that a comment
touches, a line follows, in a title of an architecture diagram] [test: U+2029
before a directive that a comment touches, the text ends, in a title of an
architecture diagram] [test: U+2029 before a directive that a comment touches,
an empty line follows, in a title of an architecture diagram] [test: U+2029
before a directive that a comment follows after spaces, a line follows, in a
title of an architecture diagram] [test: U+2029 before a directive that a
comment follows after spaces, the text ends, in a title of an architecture
diagram] [test: U+2029 before a directive that a comment follows after spaces,
an empty line follows, in a title of an architecture diagram] [test: U+2028
before a directive that a comment touches, a comment line follows, in a title of
an architecture diagram] [test: U+2028 before a directive that a comment
touches, a line of whitespace follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a directive line
follows, in a title of an architecture diagram] [test: U+2028 before a directive
that a comment touches, a directive line and a comment line follow, in a title
of an architecture diagram] [test: U+2028 before a directive that a comment
touches, an empty line and a comment line follow, in a title of an architecture
diagram] [test: U+2028 before a directive that a comment touches, a directive
line, an empty line, and a comment line follow, in a title of an architecture
diagram] [test: U+2028 before a directive that a comment touches, an empty line
and a directive line follow, in a title of an architecture diagram] [test:
U+2028 before a directive that a comment touches, a directive line follows and
the text ends, in a title of an architecture diagram] [test: U+2028 before two
directives with spaces between them that a comment touches, the text ends, in a
title of an architecture diagram] [test: U+2028 before two directives with a tab
between them that a comment follows after spaces, the text ends, in a title of
an architecture diagram] [test: U+2029 before a directive that a comment
touches, a directive line and a comment line follow, in a title of an
architecture diagram] [test: U+2028 after the last directive, spaces and a
comment after it, a comment line follows, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a line of
whitespace follows, in a title of an architecture diagram] [test: U+2028 after
the last directive, spaces and a comment after it, a directive line follows, in
a title of an architecture diagram] [test: U+2028 after the last directive,
spaces and a comment after it, a directive line and a comment line follow, in a
title of an architecture diagram] [test: U+2028 after the last directive, spaces
and a comment after it, an empty line and a comment line follow, in a title of
an architecture diagram] [test: U+2028 after the last directive, spaces and a
comment after it, a directive line, an empty line, and a comment line follow, in
a title of an architecture diagram] [test: U+2028 after the last directive,
spaces and a comment after it, an empty line and a directive line follow, in a
title of an architecture diagram] [test: U+2028 after the last directive, spaces
and a comment after it, a directive line follows and the text ends, in a title
of an architecture diagram] [test: U+2028 after the last directive, spaces and a
comment after it, the text ends, in a title of an architecture diagram] [test:
U+2028 after the last directive, spaces and a comment after it, an empty line
follows, in a title of an architecture diagram] [test: U+2028 after the last
directive, spaces and a comment after it, a line follows, in a title of an
architecture diagram] [test: U+2029 after the last directive, spaces and a
comment after it, the text ends, in a title of an architecture diagram] [test:
U+2028 after the last directive, a comment touching it, the text ends, in a
title of an architecture diagram] [test: U+2028 after the last directive, a
comment touching it, a directive line follows, in a title of an architecture
diagram] [test: U+2028 between two directives, spaces and a comment after it, a
comment line follows, in a title of an architecture diagram] [test: U+2028
between two directives, spaces and a comment after it, a line of whitespace
follows, in a title of an architecture diagram] [test: U+2028 between two
directives, spaces and a comment after it, a directive line follows, in a title
of an architecture diagram] [test: U+2028 between two directives, spaces and a
comment after it, a directive line and a comment line follow, in a title of an
architecture diagram] [test: U+2028 between two directives, spaces and a comment
after it, an empty line and a comment line follow, in a title of an architecture
diagram] [test: U+2028 between two directives, spaces and a comment after it, a
directive line, an empty line, and a comment line follow, in a title of an
architecture diagram] [test: U+2028 between two directives, spaces and a comment
after it, an empty line and a directive line follow, in a title of an
architecture diagram] [test: U+2028 between two directives, spaces and a comment
after it, a directive line follows and the text ends, in a title of an
architecture diagram] [test: U+2028 between two directives, spaces and a comment
after it, the text ends, in a title of an architecture diagram] [test: U+2028
between two directives, spaces and a comment after it, an empty line follows, in
a title of an architecture diagram] [test: U+2028 between two directives, spaces
and a comment after it, a line follows, in a title of an architecture diagram]
[test: U+2029 between two directives, spaces and a comment after it, the text
ends, in a title of an architecture diagram] [test: U+2028 between two
directives, a comment touching it, the text ends, in a title of an architecture
diagram] [test: U+2028 between two directives, a comment touching it, a
directive line follows, in a title of an architecture diagram] [test: U+2028
after the last directive and spaces, spaces and a comment after it, the text
ends, in a title of an architecture diagram] [test: a U+2028 inside the text, a
directive, and a comment after spaces, in a title of an architecture diagram]
[test: a U+2028 inside the text, a directive that a comment touches, in a title
of an architecture diagram] [test: a wide space before two directives that
spaces separate, the text ends, in a title of an architecture diagram] [test: a
wide space before a directive that spaces and a comment follow, the text ends,
in a title of an architecture diagram] [test: a wide space before two directives
that touch and a comment that touches the last, the text ends, in a title of an
architecture diagram] [test: a U+2028 before two directives that touch, the text
ends, in a title of an architecture diagram] [test: a U+2028 before a directive
that spaces follow, the text ends, in a title of an architecture diagram] [test:
a U+2028 before two directives that spaces separate, the text ends, in a title
of an architecture diagram] [test: a directive that holds a line break, spaces
before it, the text ends, in a title of an architecture diagram] [test: a
directive that holds a U+2028, spaces before it, the text ends, in a title of an
architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, the text ends, in a title of an architecture diagram] [test: a value
of directives only, spaces after the directive, the text ends, in a title of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, the text ends, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the text ends, in a title
of an architecture diagram] [test: a `;` in the text, spaces between two
directives, the text ends, in a title of an architecture diagram] [test: a `;`
between two directives, spaces around it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, the text ends, in a
title of an architecture diagram] [test: a U+2028 before a directive that spaces
and a comment follow, a comment line follows, in a title of an architecture
diagram] [test: a U+2028 before a directive that spaces and a comment follow, an
empty line follows, in a title of an architecture diagram] [test: a U+2028
before a directive that spaces and a comment follow, a line of whitespace
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, a directive line follows, in a title
of an architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a comment line and a statement follow, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, an empty line and a statement follow, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, the text ends, in a title of an architecture diagram] [test: a
U+2028 before a directive that spaces and a comment follow, a comment line
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, an empty line follows, in a title of
an architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a line of whitespace follows, in a title of an architecture
diagram] [test: a U+2028 before a directive that spaces and a comment follow, a
directive line follows, in a title of an architecture diagram] [test: a U+2028
before a directive that spaces and a comment follow, a comment line and a
statement follow, in a title of an architecture diagram] [test: a U+2028 before
a directive that spaces and a comment follow, an empty line and a statement
follow, in a title of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a comment line
follows, in a title of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, an empty line
follows, in a title of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of
whitespace follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
directive line follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment
after them, an empty line and a statement follow, in a title of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, the text ends, in a title of an architecture diagram] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, a comment line follows, in a title of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
an empty line follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, a line
of whitespace follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
directive line follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment
after them, an empty line and a statement follow, in a title of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, a comment line follows, in a title of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, an empty line
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of whitespace follows,
in a title of an architecture diagram] [test: a U+2028 before a directive that a
wide space and a comment follow, a directive line follows, in a title of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, a comment line and a statement follow, in a title of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, an empty line and a statement follow, in a title of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, the text ends, in a title of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, a comment line
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, an empty line follows, in a
title of an architecture diagram] [test: a U+2028 before a directive that a wide
space and a comment follow, a line of whitespace follows, in a title of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an
empty line and a statement follow, in a title of an architecture diagram] [test:
a U+2028 before a directive that spaces and a comment follow, an indented
directive line follows, in a title of an architecture diagram] [test: a U+2028
before a directive that spaces and a comment follow, a directive and spaces
follow, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, two directives that touch follow, in
a title of an architecture diagram] [test: a U+2028 before a directive that
spaces and a comment follow, a directive and a comment on a line follow, in a
title of an architecture diagram] [test: a U+2028 before a directive that spaces
and a comment follow, a line of a no-break space follows, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented
comment line follows, in a title of an architecture diagram] [test: a U+2028
before a directive that spaces and a comment follow, an indented directive line
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, a directive and spaces follow, in a
title of an architecture diagram] [test: a U+2028 before a directive that spaces
and a comment follow, two directives that touch follow, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a directive and a comment on a line follow, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a no-break space follows, in a title of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented
comment line follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, an
indented directive line follows, in a title of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a directive and spaces follow, in a title of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
two directives that touch follow, in a title of an architecture diagram] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, a directive and a comment on a line follow, in a title of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a line of a no-break space follows, in a title of an
architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a line of a tab follows, in a title of an
architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an indented comment line follows, in a title of
an architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an indented directive line follows, in a title
of an architecture diagram] [test: a U+2028 before two directives that a wide
space separates, a comment after them, a directive and spaces follow, in a title
of an architecture diagram] [test: a U+2028 before two directives that a wide
space separates, a comment after them, two directives that touch follow, in a
title of an architecture diagram] [test: a U+2028 before two directives that a
wide space separates, a comment after them, a directive and a comment on a line
follow, in a title of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of a
no-break space follows, in a title of an architecture diagram] [test: a U+2028
before two directives that a wide space separates, a comment after them, a line
of a tab follows, in a title of an architecture diagram] [test: a U+2028 before
two directives that a wide space separates, a comment after them, an indented
comment line follows, in a title of an architecture diagram] [test: a U+2028
before a directive that a wide space and a comment follow, an indented directive
line follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, a directive and spaces follow,
in a title of an architecture diagram] [test: a U+2028 before a directive that a
wide space and a comment follow, two directives that touch follow, in a title of
an architecture diagram] [test: a U+2028 before a directive that a wide space
and a comment follow, a directive and a comment on a line follow, in a title of
an architecture diagram] [test: a U+2028 before a directive that a wide space
and a comment follow, a line of a no-break space follows, in a title of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an
indented comment line follows, in a title of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, an indented
directive line follows, in a title of an architecture diagram] [test: a U+2028
before a directive that a wide space and a comment follow, a directive and
spaces follow, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, two directives that touch
follow, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, a directive and a comment on a
line follow, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of a no-break space
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of a tab follows, in a
title of an architecture diagram] [test: a U+2028 before a directive that a wide
space and a comment follow, an indented comment line follows, in a title of an
architecture diagram] [test: a `;` after the last directive, a U+2028 before the
directives, a comment after it, the text ends, in a title of an architecture
diagram] [test: a `;` between two directives, a U+2028 before the directives, a
comment after them, the text ends, in a title of an architecture diagram] [test:
a U+2028 after the last directive that spaces and a comment follow, a comment
line follows, in a title of an architecture diagram] [test: a U+2028 after the
last directive that spaces and a comment follow, an empty line follows, in a
title of an architecture diagram] [test: a U+2028 after the last directive that
spaces and a comment follow, a line of whitespace follows, in a title of an
architecture diagram] [test: a U+2028 after the last directive that spaces and a
comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a
comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an
empty line and a statement follow, in a title of an architecture diagram] [test:
a U+2028 after the last directive that spaces and a comment follow, the text
ends, in a title of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a comment line follows, in a title
of an architecture diagram] [test: a U+2028 after the last directive that spaces
and a comment follow, an empty line follows, in a title of an architecture
diagram] [test: a U+2028 after the last directive that spaces and a comment
follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a
directive line follows, in a title of an architecture diagram] [test: a U+2028
after the last directive that spaces and a comment follow, a comment line and a
statement follow, in a title of an architecture diagram] [test: a U+2028 after
the last directive that spaces and a comment follow, an empty line and a
statement follow, in a title of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, a comment line follows,
in a title of an architecture diagram] [test: a U+2028 between two directives,
spaces and a comment after the last one, an empty line follows, in a title of an
architecture diagram] [test: a U+2028 between two directives, spaces and a
comment after the last one, a line of whitespace follows, in a title of an
architecture diagram] [test: a U+2028 between two directives, spaces and a
comment after the last one, a directive line follows, in a title of an
architecture diagram] [test: a U+2028 between two directives, spaces and a
comment after the last one, a comment line and a statement follow, in a title of
an architecture diagram] [test: a U+2028 between two directives, spaces and a
comment after the last one, an empty line and a statement follow, in a title of
an architecture diagram] [test: a U+2028 between two directives, spaces and a
comment after the last one, the text ends, in a title of an architecture
diagram] [test: a U+2028 between two directives, spaces and a comment after the
last one, a comment line follows, in a title of an architecture diagram] [test:
a U+2028 between two directives, spaces and a comment after the last one, an
empty line follows, in a title of an architecture diagram] [test: a U+2028
between two directives, spaces and a comment after the last one, a line of
whitespace follows, in a title of an architecture diagram] [test: a U+2028
between two directives, spaces and a comment after the last one, a directive
line follows, in a title of an architecture diagram] [test: a U+2028 between two
directives, spaces and a comment after the last one, a comment line and a
statement follow, in a title of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, an empty line and a
statement follow, in a title of an architecture diagram] [test: a line of a
directive, two spaces before a comment line after a U+2028 before two
directives, the text ends, in a title of an architecture diagram] [test: a line
of two spaces, a directive before a comment line after a U+2028 before two
directives, the text ends, in a title of an architecture diagram] [test: a line
of a tab, a directive before a comment line after a U+2028 before two
directives, the text ends, in a title of an architecture diagram] [test: a line
of a directive, a tab before a comment line after a U+2028 before two
directives, the text ends, in a title of an architecture diagram] [test: a line
of a no-break space, a directive before a comment line after a U+2028 before two
directives, the text ends, in a title of an architecture diagram] [test: a line
of a directive, a no-break space before a comment line after a U+2028 before two
directives, the text ends, in a title of an architecture diagram] [test: a line
of a directive, two spaces, a directive before a comment line after a U+2028
before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a directive, U+2028 before a comment line after a U+2028 before
two directives, the text ends, in a title of an architecture diagram] [test: a
line of a directive, a space, a comment before a comment line after a U+2028
before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a tab before a comment line after a U+2028 before a directive,
the text ends, in a title of an architecture diagram] [test: a line of a
no-break space before a comment line after a U+2028 before a directive, the text
ends, in a title of an architecture diagram] [test: a line of U+3000 before a
comment line after a U+2028 before a directive, the text ends, in a title of an
architecture diagram] [test: a line of a vertical tab before a comment line
after a U+2028 before a directive, the text ends, in a title of an architecture
diagram] [test: a line of a form feed before a comment line after a U+2028
before a directive, the text ends, in a title of an architecture diagram] [test:
a line of U+2028 before a comment line after a U+2028 before a directive, the
text ends, in a title of an architecture diagram] [test: a line of U+2029 before
a comment line after a U+2028 before a directive, the text ends, in a title of
an architecture diagram] [test: a line of U+0085 before a comment line after a
U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of U+180E before a comment line after a U+2028 before a directive,
the text ends, in a title of an architecture diagram] [test: U+2028 between two
directives and after the last, a comment touches it, the text ends, in a title
of an architecture diagram] [test: U+2028 between two directives and after the
last, a comment follows after spaces, the text ends, in a title of an
architecture diagram] [test: U+2029 between two directives and after the last, a
comment follows after spaces, the text ends, in a title of an architecture
diagram] [test: U+2029 between two directives and U+2028 after the last, a
comment follows after a tab, the text ends, in a title of an architecture
diagram] [test: U+2028 between two directives and after the last, a comment
follows after a no-break space, the text ends, in a title of an architecture
diagram] [test: U+2028 between two directives and after the last, a comment
follows after spaces, a statement follows, in a title of an architecture
diagram] [test: U+2028 between two directives and after the last, a comment
follows after spaces, an empty line and a statement follow, in a title of an
architecture diagram] [test: U+2028 between two directives and after the last, a
comment follows after spaces, a directive line and a statement follow, in a
title of an architecture diagram] [test: U+2028 between two directives and after
the last, a comment follows after spaces, a comment line and a statement follow,
in a title of an architecture diagram] [test: U+2028 between two directives and
after the last, a comment follows after spaces, a comment line follows and the
text ends, in a title of an architecture diagram] [test: U+2028 between two
directives and after the last, a comment follows after spaces, a directive line
follows and the text ends, in a title of an architecture diagram] [test: U+2028
between the first and the second of three directives, between the second and the
third, and after the third, a comment touches it, the text ends, in a title of
an architecture diagram] [test: U+2028 before the directives, between two
directives, and after the last, a comment touches it, the text ends, in a title
of an architecture diagram] [test: U+2028 between two directives of a title of
directives only and after the last, a comment follows after spaces, the text
ends, in a title of an architecture diagram] [test: U+2028 after the last
directive, a no-break space and a comment after it, the text ends, in a title of
an architecture diagram] [test: U+2028 between two directives, a no-break space
and a comment after the last, the text ends, in a title of an architecture
diagram] [test: U+2028 after the last directive, U+3000 and a comment after it,
the text ends, in a title of an architecture diagram] [test: U+2028 between two
directives, U+3000 and a comment after the last, the text ends, in a title of an
architecture diagram] [test: U+2028 after the last directive, a space and a
no-break space and a comment after it, the text ends, in a title of an
architecture diagram] [test: U+2028 between two directives, a space and a
no-break space and a comment after the last, the text ends, in a title of an
architecture diagram] [test: U+2028 after the last directive, a no-break space
and a comment after it, a statement follows, in a title of an architecture
diagram] [test: U+2028 between two directives and after the last, two spaces
after the first, a comment touches the last U+2028, the text ends, in a title of
an architecture diagram] [test: U+2028 between two directives and after the
last, a tab after the first, a comment touches the last U+2028, the text ends,
in a title of an architecture diagram] [test: U+2028 between two directives and
after the last, a no-break space after the first, a comment touches the last
U+2028, the text ends, in a title of an architecture diagram] [test: U+2028
between two directives and after the last, U+3000 after the first, a comment
touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, two spaces before the
first, a comment touches the last U+2028, the text ends, in a title of an
architecture diagram] [test: U+2028 between two directives and after the last, a
tab before the first, a comment touches the last U+2028, the text ends, in a
title of an architecture diagram] [test: U+2028 between two directives and after
the last, a no-break space before the first, a comment touches the last U+2028,
the text ends, in a title of an architecture diagram] [test: U+2029 between two
directives, two spaces after it, and U+2028 after the last, a comment touches
the last U+2028, the text ends, in a title of an architecture diagram] [test:
U+2028 between two directives of a title of directives only, two spaces after
it, and U+2028 after the last, a comment touches the last U+2028, the text ends,
in a title of an architecture diagram] [test: U+2028 between two directives, two
spaces after it, and U+2028 after the last, a comment touches the last U+2028, a
statement follows, in a title of an architecture diagram] [test: U+2028 between
two directives, two spaces after it, a comment touches the last directive, the
text ends, in a title of an architecture diagram] [test: U+2028 between two
directives, two spaces after it, a comment follows the last directive after
spaces, the text ends, in a title of an architecture diagram] [test: U+2028
between two directives, a no-break space before the comment, the text ends, in a
title of an architecture diagram] [test: U+2028 between two directives, two
spaces after it, a comment touches the last directive, a statement follows, in a
title of an architecture diagram] [test: U+2028 between the first and the second
of three directives and between the second and the third, a comment follows the
third after a space, the text ends, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between
the second and the third, a comment touches the third, the text ends, in a title
of an architecture diagram] [test: U+2029 between the first and the second of
three directives and between the second and the third, a comment follows the
third after two spaces, the text ends, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between
the second and the third, a comment follows the third after a space, a statement
follows, in a title of an architecture diagram] [test: U+2028 between the first
and the second of three directives and between the second and the third of a
title of directives only, a comment follows the third after a space, the text
ends, in a title of an architecture diagram] [test: U+2028 between two
directives and after the last, a comment line stands between the last U+2028 and
a statement, in a title of an architecture diagram] [test: a `;` after the last
directive, touching the directive, U+2028 after it, the text ends, in a title of
an architecture diagram] [test: a `;` after the last directive, two spaces after
the directive, U+2028 after it, the text ends, in a title of an architecture
diagram] [test: a `;` after the last directive, touching the directive, U+2029
after it, the text ends, in a title of an architecture diagram] [test: a `;`
after the last directive, two spaces after the directive, U+2029 after it, the
text ends, in a title of an architecture diagram] [test: a `;` after the last
directive, touching the directive, a space and U+2028 after it, the text ends,
in a title of an architecture diagram] [test: a `;` after the last directive,
two spaces after the directive, a space and U+2028 after it, the text ends, in a
title of an architecture diagram] [test: a `;` after the last directive,
touching the directive, U+2028 and a space after it, the text ends, in a title
of an architecture diagram] [test: a `;` after the last directive, two spaces
after the directive, U+2028 and a space after it, the text ends, in a title of
an architecture diagram] [test: a `;` after the last directive, touching the
directive, a no-break space and U+2028 after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, two spaces after
the directive, a no-break space and U+2028 after it, the text ends, in a title
of an architecture diagram] [test: a `;` after the last directive, touching the
directive, U+2028 and a no-break space after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, two spaces after
the directive, U+2028 and a no-break space after it, the text ends, in a title
of an architecture diagram] [test: a `;` after the last directive, touching the
directive, U+2028, a space, and U+2028 after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, two spaces after
the directive, U+2028, a space, and U+2028 after it, the text ends, in a title
of an architecture diagram] [test: a `;` after the last directive, touching the
directive, two spaces and U+2028 after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, two spaces after
the directive, two spaces and U+2028 after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, touching the
directive, a no-break space after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, two spaces after
the directive, a no-break space after it, the text ends, in a title of an
architecture diagram] [test: a `;` after the last directive, touching the
directive, U+3000 after it, the text ends, in a title of an architecture
diagram] [test: a `;` after the last directive, two spaces after the directive,
U+3000 after it, the text ends, in a title of an architecture diagram] [test: a
`;` after the last directive, U+2028 after it, a statement follows, in a title
of an architecture diagram] [test: a `;` after the last directive, two spaces
and U+2028 after it, a statement follows, in a title of an architecture diagram]
[test: a `;` after the last directive, a no-break space after it, a statement
follows, in a title of an architecture diagram] [test: a `;`, two spaces, a `;`,
and U+2028 after the last directive, the text ends, in a title of an
architecture diagram] [test: a line of a directive and a `;` before a comment
line after a U+2028 before a directive, the text ends, in a title of an
architecture diagram] [test: a line of a `;` and a comment before a comment line
after a U+2028 before a directive, the text ends, in a title of an architecture
diagram] [test: a line of a comment that holds a `;` before a comment line after
a U+2028 before a directive, the text ends, in a title of an architecture
diagram] [test: a line of a directive and a comment that holds a `;` before a
comment line after a U+2028 before a directive, the text ends, in a title of an
architecture diagram] [test: a line of a directive that holds a `;` before a
comment line after a U+2028 before a directive, the text ends, in a title of an
architecture diagram] [test: a `;` before the U+2028 between two directives, a
comment follows the last directive after two spaces, the text ends, in a title
of an architecture diagram] [test: a `;` before the U+2028 between two
directives, two spaces after the U+2028, a comment follows the last directive
after two spaces, the text ends, in a title of an architecture diagram] [test: a
`;` between two directives, a U+2028 after the last directive, two spaces and a
comment after it, the text ends, in a title of an architecture diagram] [test: a
`;` after the U+2028 between two directives, a comment follows the last
directive after two spaces, the text ends, in a title of an architecture
diagram] [test: a `;` before the U+2028 between two directives, two spaces after
the U+2028, a comment follows the last directive after two spaces, a statement
follows, in a title of an architecture diagram] [test: two U+2028 with two
spaces on each side between two directives, a comment follows the last directive
after two spaces, the text ends, in a title of an architecture diagram] [test:
two U+2029 between two directives, a comment follows the last directive after
two spaces, the text ends, in a title of an architecture diagram] [test: U+2028
and U+2029 between two directives, a comment follows the last directive after
two spaces, the text ends, in a title of an architecture diagram] [test: two
U+2028 after the last directive, a comment touches the second, the text ends, in
a title of an architecture diagram] [test: U+2028 and U+2029 with two spaces on
each side after the last directive, a comment follows the second after two
spaces, the text ends, in a title of an architecture diagram] [test: two U+2028
with two spaces on each side after a single directive, a comment follows after
two spaces, the text ends, in a title of an architecture diagram] [test: a `;`
inside the comment after the last directive, two spaces before the comment, the
text ends, in a title of an architecture diagram] [test: a U+2028 between the
text and a directive, a U+2028 between the directive and the comment, an empty
line and a statement follow, in a title of an architecture diagram] [test: a
U+2028 after the last directive of a title of directives only, two spaces before
and after it, a comment follows, the text ends, in a title of an architecture
diagram] [test: two U+2028 before a directive that a comment touches, an empty
line and a statement follow, in a title of an architecture diagram] [test: two
U+2028 before a directive that a comment follows after spaces, an empty line and
a statement follow, in a title of an architecture diagram] [test: U+2029 and
U+2028 before a directive that a comment touches, the text ends, in a title of
an architecture diagram] [test: two U+2028 before a directive that a comment
touches, a comment line follows, in a title of an architecture diagram] [test:
two U+2028 before a directive that a comment touches, a line of whitespace
follows, in a title of an architecture diagram] [test: two U+2028 before a
directive that a comment touches, a directive line follows, in a title of an
architecture diagram] [test: a comment after the last directive after two
spaces, a comment line that holds a `;` and an empty line follow, a statement
follows, in a title of an architecture diagram] [test: a U+2028 before a
directive that a comment follows after two spaces, a comment line that holds a
`;` follows, a statement follows, in a title of an architecture diagram] [test:
a comment after the last directive after two spaces, a directive line that holds
a `;` and an empty line follow, a statement follows, in a title of an
architecture diagram] [test: a directive that starts the text, two spaces and a
text after it, spaces at the end, the text ends, in a title of an architecture
diagram] [test: two directives that touch and start the text, a text after them,
spaces at the end, the text ends, in a title of an architecture diagram] [test:
a directive that starts the text, two spaces and a text after it, spaces at the
end, a statement follows, in a title of an architecture diagram] [test: a
directive that starts the text, two spaces and a text after it, a statement
whose label holds a `;` follows, in a title of an architecture diagram]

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
accessibility-lines/acctitle-directive-before-text-end-blanks-dropped]

In `title %%{x}%%  T  %% c`, the gap before the comment is printed as one space,
since [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
for spaces and tabs before a comment after something on its line, as Prettier
prints `x = 1;   // c` as `x = 1; // c`.

[fixture: title/leading-directive-comment-gap]

[fixture: architecture/title/empty-next-statement]

[fixture: architecture/title/title-edge-trim]

[fixture: architecture/title/title-empty]

[fixture: architecture/title/title-next-global-gap]

[corpus fixture: architecture/common-title-next-statement]

[corpus fixture: architecture/common-title-comment-gap]

[corpus fixture: architecture/common-title-literal-quotes]

[corpus fixture: architecture/common-repeat-empty]

Input (escaped):
`"architecture-beta\ntitle\n%% next\nservice next_title\ntitle \"unclosed\n"`.

Output
([title/empty-next-statement-output.mmd](../tests/fixtures/architecture/title/empty-next-statement-output.mmd)):

```mmd
architecture-beta
  title
  %% next
  service next_title
  title "unclosed
```

### Accessibility lines

An `accDescr:` line that holds a directive beside a U+2028 keeps the U+2028: a
space or a line break in its place draws another figure in the pinned
mermaid.js.

Reuse shared `accTitle: value` and `accDescr: value`, except as the paragraphs
below state, as the [paragraph on a directive before the text](#title) states,
and as the [Semicolons](#semicolons) section states: the colon touches its
keyword, with one space before a trimmed nonempty value; empty values end at the
colon. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
colon's spacing for spaces and tabs: it is the colon of a key (step 2 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is), and the table
there has `accTitle: text`), so it touches the keyword and has one space after
it. This keeps consistent outer spacing. A run of spaces and tabs inside the
value of an `accDescr` or of an `accTitle` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but a tab that stands alone in an `accTitle` stays, since the tooltip shows it.

[fixture: architecture/accessibility-lines/acc-title-single-tab-kept] [fixture:
architecture/accessibility-lines/acc-title-declared-white-space-runs-collapsed]

Never join a next-line statement. mermaid.js reads the next line as a statement
of its own, so joining it would put that statement into the title or the
description, and what it declares (a node, a group, a junction, or an edge)
would disappear. Braces after a colon remain line text. Where a value has text
and no directive stands before its text or inside it, and no U+2028 or U+2029
stands inside the text, the directives that end it are printed as follows, by
what stands before them and after them, except where the exclusions listed
before item 1 of the [title list](#title) apply. A wide space is one of U+000B,
U+000C, U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, and U+FEFF.
Where a U+2028 or U+2029 stands before the directives and a comment follows the
last one, a line to which none of those exclusions applies is printed as under
item 6 of the title list, and where item 6 of the title list splits it, none of
the items below applies to it. The colon touches the keyword, so a gap before it
is printed as no gap even where the line stays as written:

- Where only spaces and tabs, or nothing, stand before the directives, no
  directive that is not closed holds a U+2028 or a U+2029, and nothing but
  spaces and tabs follow the last one, one space is printed before each
  directive that has spaces or tabs before it, and the spaces and tabs after the
  last one are left out, whatever the spaces and tabs at the end of the line. A
  `;` in the text before the first directive changes nothing here, as in a
  title: `accTitle: T;  %%{x}%%  %%{y}%%` is printed
  `accTitle: T; %%{x}%% %%{y}%%`.
  [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form:
  Prettier prints JavaScript `x = 1  /* a */  /* b */  ` with one space before
  each comment and none at the end of the line.

  [fixture: accessibility-lines/acc-title-semicolon-in-the-text-then-directives]

- Where a wide space stands before the directives, they touch one another, and
  the end of the line or a comment touches the last one, the character is
  printed as one space with the rest of its run. So it does where a U+2028 or
  U+2029 stands there and the end of the line touches the last one, so the text
  and its trailing directives are separated without a hidden line or paragraph
  boundary.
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
  an accTitle line of an architecture diagram] [test: a U+2028 before two
  directives that spaces separate, the text ends, in an accDescr line of an
  architecture diagram]

- Where the text stands before the directives and a wide space stands between
  two of them, the line stays as written, whatever follows the last one.
- Where the text stands before the directives and a wide space stands after the
  last one, also after spaces or tabs, the line stays as written, whatever
  follows the character. A value with a directive inside its text stays as
  written too.

Where a comment follows the last directive, no U+2028 or U+2029 stands between
the text and the comment, none of the exclusions listed before item 1 of the
title list applies to the line, and neither of items 5 and 6 applies, a run of
spaces and tabs before each directive and before the comment is printed as one
space, also where the comment holds a `;` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves out the spaces
at the end of the line (item 1), as Prettier ends no line with whitespace.

Where a U+2028 or U+2029 stands inside the text of an accessibility line with no
directive before or inside the text, or the value holds directives only, and
none of the exclusions listed before item 1 of the title list applies to the
line, the spaces and tabs at the end of the line are left out first, and the
line that is left decides how it is printed. Item 6 of the title list splits it
where that item says so. Otherwise the following lines stay as written, apart
from one space before a comment that touches a directive, and items 3 and 4 do
not apply to them:

[fixture: accessibility-lines/acc-of-directives-only] [test: a U+2028 inside a
title or accessibility line that one directive ends]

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

  [fixture: accessibility-lines/acc-of-directives-only] [test: a wide space in
  the comment of a title or accessibility line of directives only]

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

[fixture: accessibility-lines/acc-of-directives-only]

Where no U+2028 or U+2029 stands in the line, a `;` inside its comment makes no
difference to it, so none of the exclusions listed before item 1 of the title
list applies to a line that holds one only there, unless a line between it and
the next statement holds a `;` inside a comment.

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
accessibility-lines/acc-directives-end-tabs-dropped] [fixture:
accessibility-lines/acc-directives-in-the-text-kept] [fixture:
accessibility-lines/acc-directives-then-comment] [fixture:
accessibility-lines/acctitle-directives-end-at-the-end-of-the-text] [fixture:
accessibility-lines/accdescr-directives-end-at-the-end-of-the-text] [fixture:
accessibility-lines/acc-directives-end-before-comment-line-and-empty-line]
[fixture: architecture/accessibility-lines/a11y-empty-comment-gap] [test: a
no-break space after the last directive of an accTitle line of an architecture
diagram] [test: a no-break space before the directive that ends an accTitle line
of an architecture diagram] [test: a no-break space after the last directive of
an accDescr line of an architecture diagram] [test: a no-break space before the
directive that ends an accDescr line of an architecture diagram] [test: U+2028
before the directive that ends an accTitle line of an architecture diagram]
[test: a no-break space before a directive that a space and a comment follow in
an accDescr line of an architecture diagram] [test: the gap before the colon of
an accTitle line with a no-break space after its last directive of an
architecture diagram] [test: U+3000 after the last directive of an accTitle line
of an architecture diagram] [test: U+2028 after the last directive of an
accTitle line of an architecture diagram] [test: U+2029 after the last directive
of an accTitle line of an architecture diagram] [test: U+3000 before the
directive that ends an accTitle line of an architecture diagram] [test: U+2029
before the directive that ends an accTitle line of an architecture diagram]
[test: U+3000 after the last directive of an accDescr line of an architecture
diagram] [test: U+2028 after the last directive of an accDescr line of an
architecture diagram] [test: U+2029 after the last directive of an accDescr line
of an architecture diagram] [test: U+3000 before the directive that ends an
accDescr line of an architecture diagram] [test: U+2028 before the directive
that ends an accDescr line of an architecture diagram] [test: U+2029 before the
directive that ends an accDescr line of an architecture diagram] [test: a
no-break space before a directive that a space and a comment follow in an
accTitle line of an architecture diagram] [test: U+2028 before the last
directive, a space and a tab after it, in an accTitle line of an architecture
diagram] [test: U+2029 before the last directive, a space and a tab after it, in
an accTitle line of an architecture diagram] [test: a space, a tab, and a
no-break space after the last directive of an accTitle line of an architecture
diagram] [test: a space, a tab, and U+3000 after the last directive of an
accTitle line of an architecture diagram] [test: the gap before the colon of an
accTitle line with U+3000 after its last directive of an architecture diagram]
[test: a space, a tab, and U+2028 after the last directive of an accTitle line
of an architecture diagram] [test: the gap before the colon of an accTitle line
with U+2028 after its last directive of an architecture diagram] [test: a space,
a tab, and U+2029 after the last directive of an accTitle line of an
architecture diagram] [test: the gap before the colon of an accTitle line with
U+2029 after its last directive of an architecture diagram] [test: a semicolon
before the directive of an accTitle line of an architecture diagram, spaces
after it] [test: a semicolon and spaces before the directive that ends an
accTitle line of an architecture diagram] [test: a semicolon after the last
directive of an accTitle line of an architecture diagram, spaces around it]
[test: U+2028 before the last directive, a space and a tab after it, in an
accDescr line of an architecture diagram] [test: U+2029 before the last
directive, a space and a tab after it, in an accDescr line of an architecture
diagram] [test: a space, a tab, and a no-break space after the last directive of
an accDescr line of an architecture diagram] [test: the gap before the colon of
an accDescr line with a no-break space after its last directive of an
architecture diagram] [test: a space, a tab, and U+3000 after the last directive
of an accDescr line of an architecture diagram] [test: the gap before the colon
of an accDescr line with U+3000 after its last directive of an architecture
diagram] [test: a space, a tab, and U+2028 after the last directive of an
accDescr line of an architecture diagram] [test: the gap before the colon of an
accDescr line with U+2028 after its last directive of an architecture diagram]
[test: a space, a tab, and U+2029 after the last directive of an accDescr line
of an architecture diagram] [test: the gap before the colon of an accDescr line
with U+2029 after its last directive of an architecture diagram] [test: a
semicolon before the directive of an accDescr line of an architecture diagram,
spaces after it] [test: a semicolon and spaces before the directive that ends an
accDescr line of an architecture diagram] [test: a semicolon after the last
directive of an accDescr line of an architecture diagram, spaces around it]
[test: a semicolon before the directive of an accTitle line of an architecture
diagram, a space and a comment after it] [test: a semicolon and spaces before a
directive that a comment touches in an accTitle line of an architecture diagram]
[test: a comment that ends with a semicolon after the last directive of an
accTitle line of an architecture diagram] [test: a comment that has a space
before its semicolon after the last directive of an accTitle line of an
architecture diagram] [test: a comment that starts with a semicolon after the
last directive of an accTitle line of an architecture diagram] [test: a
semicolon before the directive of an accDescr line of an architecture diagram, a
space and a comment after it] [test: a semicolon and spaces before a directive
that a comment touches in an accDescr line of an architecture diagram] [test: a
comment that ends with a semicolon after the last directive of an accDescr line
of an architecture diagram] [test: a comment that has a space before its
semicolon after the last directive of an accDescr line of an architecture
diagram] [test: a comment that starts with a semicolon after the last directive
of an accDescr line of an architecture diagram] [test: U+3000 before a directive
that a space and a comment follow in an accTitle line of an architecture
diagram] [test: the gap before the colon of an accTitle line with U+2028 before
the last directive, a space and a tab after it of an architecture diagram]
[test: the gap before the colon of an accTitle line with U+2029 before the last
directive, a space and a tab after it of an architecture diagram] [test: the gap
before the colon of an accTitle line with a semicolon before the directive,
spaces after it of an architecture diagram] [test: the gap before the colon of
an accTitle line with a semicolon and spaces before the directive that ends it
of an architecture diagram] [test: the gap before the colon of an accTitle line
with a semicolon after the last directive of an architecture diagram] [test: the
gap before the colon of an accTitle line with a space, a tab, and a no-break
space after the last directive of an architecture diagram] [test: the gap before
the colon of an accTitle line with a space, a tab, and U+3000 after the last
directive of an architecture diagram] [test: the gap before the colon of an
accTitle line with a space, a tab, and U+2028 after the last directive of an
architecture diagram] [test: the gap before the colon of an accTitle line with a
space, a tab, and U+2029 after the last directive of an architecture diagram]
[test: a semicolon that the line rule ignores before the directive of an
accTitle line of an architecture diagram, spaces after it] [test: U+3000 before
a directive that a space and a comment follow in an accDescr line of an
architecture diagram] [test: the gap before the colon of an accDescr line with
U+2028 before the last directive, a space and a tab after it of an architecture
diagram] [test: the gap before the colon of an accDescr line with U+2029 before
the last directive, a space and a tab after it of an architecture diagram]
[test: the gap before the colon of an accDescr line with a semicolon before the
directive, spaces after it of an architecture diagram] [test: the gap before the
colon of an accDescr line with a semicolon and spaces before the directive that
ends it of an architecture diagram] [test: the gap before the colon of an
accDescr line with a semicolon after the last directive of an architecture
diagram] [test: the gap before the colon of an accDescr line with a space, a
tab, and a no-break space after the last directive of an architecture diagram]
[test: the gap before the colon of an accDescr line with a space, a tab, and
U+3000 after the last directive of an architecture diagram] [test: the gap
before the colon of an accDescr line with a space, a tab, and U+2028 after the
last directive of an architecture diagram] [test: the gap before the colon of an
accDescr line with a space, a tab, and U+2029 after the last directive of an
architecture diagram] [test: a semicolon that the line rule ignores before the
directive of an accDescr line of an architecture diagram, spaces after it]
[test: the gap before the colon of an accTitle line that holds only `a;` of an
architecture diagram] [test: the gap before the colon of an accDescr line that
holds only `a;` of an architecture diagram] [test: the gap before the colon of
an accTitle line that holds only `style:#x;` of an architecture diagram] [test:
the gap before the colon of an accTitle line with a semicolon inside the
directive, spaces after it, of an architecture diagram] [test: the gap before
the colon of an accDescr line with a semicolon inside the directive that ends
it, of an architecture diagram] [test: a semicolon inside the directive of an
accDescr line, spaces and a comment after it, of an architecture diagram] [test:
a semicolon inside the directive that ends an accTitle line, spaces before it,
of an architecture diagram] [test: a second semicolon touching the semicolon
that the line rule ignores, a tab and a directive after them, in an accTitle
line of an architecture diagram] [test: spaces and a second semicolon after the
semicolon that the line rule ignores, a directive after them, in an accTitle
line of an architecture diagram] [test: a second semicolon touching the
semicolon that the line rule ignores, spaces and a directive after them, in an
accDescr line of an architecture diagram] [test: U+2029 and a directive after
the semicolon that the line rule ignores, in an accTitle line of an architecture
diagram] [test: U+2028 and a directive after the semicolon that the line rule
ignores, in an accDescr line of an architecture diagram] [test: spaces and a
directive after the semicolon that the line rule ignores, in an accDescr line of
an architecture diagram] [test: a no-break space and a directive after the
semicolon that the line rule ignores, in an accDescr line of an architecture
diagram] [test: a tab before the text of a title that ends with a semicolon, of
an architecture diagram] [test: spaces before the text of an accTitle line that
ends with a semicolon, of an architecture diagram] [test: no gap before the text
of an accTitle line that ends with a semicolon, of an architecture diagram]
[test: a tab before the text of an accDescr line that ends with a semicolon, of
an architecture diagram] [test: the gap before the colon of an accTitle line
that ends with a semicolon, of an architecture diagram] [test: the gap before
the colon of an accDescr line with a semicolon inside the last of two
directives, of an architecture diagram] [test: U+000B before the directive that
ends an accTitle line of an architecture diagram] [test: U+000B before a
directive that a space and a comment follow in an accDescr line of an
architecture diagram] [test: U+000B after the last directive of an accTitle line
of an architecture diagram] [test: U+000B after the last directive and spaces of
an accDescr line, spaces after it, of an architecture diagram] [test: U+000C
before the directive that ends an accTitle line of an architecture diagram]
[test: U+000C before a directive that a space and a comment follow in an
accDescr line of an architecture diagram] [test: U+000C after the last directive
of an accTitle line of an architecture diagram] [test: U+000C after the last
directive and spaces of an accDescr line, spaces after it, of an architecture
diagram] [test: a no-break space after the last directive and spaces of an
accDescr line, spaces after it, of an architecture diagram] [test: U+1680 before
the directive that ends an accTitle line of an architecture diagram] [test:
U+1680 before a directive that a space and a comment follow in an accDescr line
of an architecture diagram] [test: U+1680 after the last directive of an
accTitle line of an architecture diagram] [test: U+1680 after the last directive
and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2000 before the directive that ends an accTitle line of an architecture
diagram] [test: U+2000 before a directive that a space and a comment follow in
an accDescr line of an architecture diagram] [test: U+2000 after the last
directive of an accTitle line of an architecture diagram] [test: U+2000 after
the last directive and spaces of an accDescr line, spaces after it, of an
architecture diagram] [test: U+2001 before the directive that ends an accTitle
line of an architecture diagram] [test: U+2001 before a directive that a space
and a comment follow in an accDescr line of an architecture diagram] [test:
U+2001 after the last directive of an accTitle line of an architecture diagram]
[test: U+2001 after the last directive and spaces of an accDescr line, spaces
after it, of an architecture diagram] [test: U+2002 before the directive that
ends an accTitle line of an architecture diagram] [test: U+2002 before a
directive that a space and a comment follow in an accDescr line of an
architecture diagram] [test: U+2002 after the last directive of an accTitle line
of an architecture diagram] [test: U+2002 after the last directive and spaces of
an accDescr line, spaces after it, of an architecture diagram] [test: U+2003
before the directive that ends an accTitle line of an architecture diagram]
[test: U+2003 before a directive that a space and a comment follow in an
accDescr line of an architecture diagram] [test: U+2003 after the last directive
of an accTitle line of an architecture diagram] [test: U+2003 after the last
directive and spaces of an accDescr line, spaces after it, of an architecture
diagram] [test: U+2004 before the directive that ends an accTitle line of an
architecture diagram] [test: U+2004 before a directive that a space and a
comment follow in an accDescr line of an architecture diagram] [test: U+2004
after the last directive of an accTitle line of an architecture diagram] [test:
U+2004 after the last directive and spaces of an accDescr line, spaces after it,
of an architecture diagram] [test: U+2005 before the directive that ends an
accTitle line of an architecture diagram] [test: U+2005 before a directive that
a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2005 after the last directive of an accTitle line of an architecture
diagram] [test: U+2005 after the last directive and spaces of an accDescr line,
spaces after it, of an architecture diagram] [test: U+2006 before the directive
that ends an accTitle line of an architecture diagram] [test: U+2006 before a
directive that a space and a comment follow in an accDescr line of an
architecture diagram] [test: U+2006 after the last directive of an accTitle line
of an architecture diagram] [test: U+2006 after the last directive and spaces of
an accDescr line, spaces after it, of an architecture diagram] [test: U+2007
before the directive that ends an accTitle line of an architecture diagram]
[test: U+2007 before a directive that a space and a comment follow in an
accDescr line of an architecture diagram] [test: U+2007 after the last directive
of an accTitle line of an architecture diagram] [test: U+2007 after the last
directive and spaces of an accDescr line, spaces after it, of an architecture
diagram] [test: U+2008 before the directive that ends an accTitle line of an
architecture diagram] [test: U+2008 before a directive that a space and a
comment follow in an accDescr line of an architecture diagram] [test: U+2008
after the last directive of an accTitle line of an architecture diagram] [test:
U+2008 after the last directive and spaces of an accDescr line, spaces after it,
of an architecture diagram] [test: U+2009 before the directive that ends an
accTitle line of an architecture diagram] [test: U+2009 before a directive that
a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2009 after the last directive of an accTitle line of an architecture
diagram] [test: U+2009 after the last directive and spaces of an accDescr line,
spaces after it, of an architecture diagram] [test: U+200A before the directive
that ends an accTitle line of an architecture diagram] [test: U+200A before a
directive that a space and a comment follow in an accDescr line of an
architecture diagram] [test: U+200A after the last directive of an accTitle line
of an architecture diagram] [test: U+200A after the last directive and spaces of
an accDescr line, spaces after it, of an architecture diagram] [test: U+202F
before the directive that ends an accTitle line of an architecture diagram]
[test: U+202F before a directive that a space and a comment follow in an
accDescr line of an architecture diagram] [test: U+202F after the last directive
of an accTitle line of an architecture diagram] [test: U+202F after the last
directive and spaces of an accDescr line, spaces after it, of an architecture
diagram] [test: U+205F before the directive that ends an accTitle line of an
architecture diagram] [test: U+205F before a directive that a space and a
comment follow in an accDescr line of an architecture diagram] [test: U+205F
after the last directive of an accTitle line of an architecture diagram] [test:
U+205F after the last directive and spaces of an accDescr line, spaces after it,
of an architecture diagram] [test: U+3000 after the last directive and spaces of
an accDescr line, spaces after it, of an architecture diagram] [test: U+FEFF
before the directive that ends an accTitle line of an architecture diagram]
[test: U+FEFF before a directive that a space and a comment follow in an
accDescr line of an architecture diagram] [test: U+FEFF after the last directive
of an accTitle line of an architecture diagram] [test: U+FEFF after the last
directive and spaces of an accDescr line, spaces after it, of an architecture
diagram] [test: a no-break space after the last directive of an accTitle line, a
comment touching it, of an architecture diagram] [test: a no-break space after
the last directive of an accDescr line, spaces and a comment after it, of an
architecture diagram] [test: U+2003 after the last directive of an accTitle
line, a comment touching it, of an architecture diagram] [test: U+2003 after the
last directive of an accDescr line, spaces and a comment after it, of an
architecture diagram] [test: a semicolon in the text, two directives with spaces
between them, an accTitle line, of an architecture diagram] [test: a semicolon
in the text, two directives that touch, spaces before them, an accTitle line, of
an architecture diagram] [test: a semicolon inside the first of two directives,
a space between them, an accDescr line, of an architecture diagram] [test: a
semicolon inside the last of two directives, spaces after it, an accDescr line,
of an architecture diagram] [test: a semicolon inside the last of two directives
that end an accTitle line, spaces before both, of an architecture diagram]
[test: a semicolon that touches two directives in an accTitle line, of an
architecture diagram] [test: a semicolon after the last of two directives in an
accDescr line, spaces around it and a comment after it, of an architecture
diagram] [test: a semicolon in the text, a no-break space after the last
directive, an accTitle line, of an architecture diagram] [test: a semicolon
inside the directive, a no-break space after it, an accDescr line, of an
architecture diagram] [test: U+000B between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+000C between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: a no-break space between a semicolon that the
line rule ignores and a second semicolon, a directive after them, in an accTitle
line of an architecture diagram] [test: U+1680 between a semicolon that the line
rule ignores and a second semicolon, a directive after them, in an accTitle line
of an architecture diagram] [test: U+2000 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2001 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2002 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2003 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2004 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2005 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2006 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2007 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2008 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+2009 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+200A between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+202F between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+205F between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+3000 between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+FEFF between a semicolon that the line rule
ignores and a second semicolon, a directive after them, in an accTitle line of
an architecture diagram] [test: U+000B before two directives that touch and end
an accTitle line of an architecture diagram] [test: U+000C before two directives
that touch and end an accTitle line of an architecture diagram] [test: a
no-break space before two directives that touch and end an accTitle line of an
architecture diagram] [test: U+1680 before two directives that touch and end an
accTitle line of an architecture diagram] [test: U+2000 before two directives
that touch and end an accTitle line of an architecture diagram] [test: U+2001
before two directives that touch and end an accTitle line of an architecture
diagram] [test: U+2002 before two directives that touch and end an accTitle line
of an architecture diagram] [test: U+2003 before two directives that touch and
end an accTitle line of an architecture diagram] [test: U+2004 before two
directives that touch and end an accTitle line of an architecture diagram]
[test: U+2005 before two directives that touch and end an accTitle line of an
architecture diagram] [test: U+2006 before two directives that touch and end an
accTitle line of an architecture diagram] [test: U+2007 before two directives
that touch and end an accTitle line of an architecture diagram] [test: U+2008
before two directives that touch and end an accTitle line of an architecture
diagram] [test: U+2009 before two directives that touch and end an accTitle line
of an architecture diagram] [test: U+200A before two directives that touch and
end an accTitle line of an architecture diagram] [test: U+202F before two
directives that touch and end an accTitle line of an architecture diagram]
[test: U+205F before two directives that touch and end an accTitle line of an
architecture diagram] [test: U+3000 before two directives that touch and end an
accTitle line of an architecture diagram] [test: U+FEFF before two directives
that touch and end an accTitle line of an architecture diagram] [test: U+2028
before two directives that touch and end an accTitle line of an architecture
diagram] [test: U+2029 before two directives that touch and end an accTitle line
of an architecture diagram] [test: U+000B before the first of two directives
that a space separates, in an accTitle line of an architecture diagram] [test:
U+000B before the first of two directives that spaces separate, in an accTitle
line of an architecture diagram] [test: U+000C before the first of two
directives that a space separates, in an accTitle line of an architecture
diagram] [test: U+000C before the first of two directives that spaces separate,
in an accTitle line of an architecture diagram] [test: a no-break space before
the first of two directives that a space separates, in an accTitle line of an
architecture diagram] [test: a no-break space before the first of two directives
that spaces separate, in an accTitle line of an architecture diagram] [test:
U+1680 before the first of two directives that a space separates, in an accTitle
line of an architecture diagram] [test: U+1680 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2000 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2000 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2001 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2001 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2002 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2002 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2003 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2003 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2004 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2004 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2005 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2005 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2006 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2006 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2007 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2007 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2008 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2008 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2009 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2009 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+200A before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+200A before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+202F before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+202F before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+205F before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+205F before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+3000 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+3000 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+FEFF before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+FEFF before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2028 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2028 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2029 before the first of two directives that a space separates, in an
accTitle line of an architecture diagram] [test: U+2029 before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+000B between two directives that end an accTitle line of an
architecture diagram] [test: U+000B between two directives, spaces after the
last, in an accDescr line of an architecture diagram] [test: U+000C between two
directives that end an accTitle line of an architecture diagram] [test: U+000C
between two directives, spaces after the last, in an accDescr line of an
architecture diagram] [test: a no-break space between two directives that end an
accTitle line of an architecture diagram] [test: a no-break space between two
directives, spaces after the last, in an accDescr line of an architecture
diagram] [test: U+1680 between two directives that end an accTitle line of an
architecture diagram] [test: U+1680 between two directives, spaces after the
last, in an accDescr line of an architecture diagram] [test: U+2000 between two
directives that end an accTitle line of an architecture diagram] [test: U+2000
between two directives, spaces after the last, in an accDescr line of an
architecture diagram] [test: U+2001 between two directives that end an accTitle
line of an architecture diagram] [test: U+2001 between two directives, spaces
after the last, in an accDescr line of an architecture diagram] [test: U+2002
between two directives that end an accTitle line of an architecture diagram]
[test: U+2002 between two directives, spaces after the last, in an accDescr line
of an architecture diagram] [test: U+2003 between two directives that end an
accTitle line of an architecture diagram] [test: U+2003 between two directives,
spaces after the last, in an accDescr line of an architecture diagram] [test:
U+2004 between two directives that end an accTitle line of an architecture
diagram] [test: U+2004 between two directives, spaces after the last, in an
accDescr line of an architecture diagram] [test: U+2005 between two directives
that end an accTitle line of an architecture diagram] [test: U+2005 between two
directives, spaces after the last, in an accDescr line of an architecture
diagram] [test: U+2006 between two directives that end an accTitle line of an
architecture diagram] [test: U+2006 between two directives, spaces after the
last, in an accDescr line of an architecture diagram] [test: U+2007 between two
directives that end an accTitle line of an architecture diagram] [test: U+2007
between two directives, spaces after the last, in an accDescr line of an
architecture diagram] [test: U+2008 between two directives that end an accTitle
line of an architecture diagram] [test: U+2008 between two directives, spaces
after the last, in an accDescr line of an architecture diagram] [test: U+2009
between two directives that end an accTitle line of an architecture diagram]
[test: U+2009 between two directives, spaces after the last, in an accDescr line
of an architecture diagram] [test: U+200A between two directives that end an
accTitle line of an architecture diagram] [test: U+200A between two directives,
spaces after the last, in an accDescr line of an architecture diagram] [test:
U+202F between two directives that end an accTitle line of an architecture
diagram] [test: U+202F between two directives, spaces after the last, in an
accDescr line of an architecture diagram] [test: U+205F between two directives
that end an accTitle line of an architecture diagram] [test: U+205F between two
directives, spaces after the last, in an accDescr line of an architecture
diagram] [test: U+3000 between two directives that end an accTitle line of an
architecture diagram] [test: U+3000 between two directives, spaces after the
last, in an accDescr line of an architecture diagram] [test: U+FEFF between two
directives that end an accTitle line of an architecture diagram] [test: U+FEFF
between two directives, spaces after the last, in an accDescr line of an
architecture diagram] [test: U+2028 between two directives that end an accTitle
line of an architecture diagram] [test: U+2028 between two directives, spaces
after the last, in an accDescr line of an architecture diagram] [test: U+2029
between two directives that end an accTitle line of an architecture diagram]
[test: U+2029 between two directives, spaces after the last, in an accDescr line
of an architecture diagram] [test: a no-break space between two directives, a
comment touching the last, in an accTitle line of an architecture diagram]
[test: a no-break space between two directives, a space and a comment after the
last, in an accTitle line of an architecture diagram] [test: a no-break space
between two directives, spaces and a comment after the last, in an accTitle line
of an architecture diagram] [test: U+2003 between two directives, a comment
touching the last, in an accTitle line of an architecture diagram] [test: U+2003
between two directives, a space and a comment after the last, in an accTitle
line of an architecture diagram] [test: U+2003 between two directives, spaces
and a comment after the last, in an accTitle line of an architecture diagram]
[test: a run before the directive after a U+2028 inside the text of an accTitle
line of an architecture diagram] [test: spaces after the directive after a
U+2028 inside the text of an accTitle line of an architecture diagram] [test:
U+000B before a directive that a comment touches in an accTitle line of an
architecture diagram] [test: U+000C before a directive that a comment touches in
an accTitle line of an architecture diagram] [test: a no-break space before a
directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+1680 before a directive that a comment touches in an accTitle line of
an architecture diagram] [test: U+2000 before a directive that a comment touches
in an accTitle line of an architecture diagram] [test: U+2001 before a directive
that a comment touches in an accTitle line of an architecture diagram] [test:
U+2002 before a directive that a comment touches in an accTitle line of an
architecture diagram] [test: U+2003 before a directive that a comment touches in
an accTitle line of an architecture diagram] [test: U+2004 before a directive
that a comment touches in an accTitle line of an architecture diagram] [test:
U+2005 before a directive that a comment touches in an accTitle line of an
architecture diagram] [test: U+2006 before a directive that a comment touches in
an accTitle line of an architecture diagram] [test: U+2007 before a directive
that a comment touches in an accTitle line of an architecture diagram] [test:
U+2008 before a directive that a comment touches in an accTitle line of an
architecture diagram] [test: U+2009 before a directive that a comment touches in
an accTitle line of an architecture diagram] [test: U+200A before a directive
that a comment touches in an accTitle line of an architecture diagram] [test:
U+202F before a directive that a comment touches in an accTitle line of an
architecture diagram] [test: U+205F before a directive that a comment touches in
an accTitle line of an architecture diagram] [test: U+3000 before a directive
that a comment touches in an accTitle line of an architecture diagram] [test:
U+FEFF before a directive that a comment touches in an accTitle line of an
architecture diagram] [test: a no-break space and spaces before a directive that
a comment touches in an accTitle line of an architecture diagram] [test: a
no-break space and a tab before the directive that ends an accTitle line of an
architecture diagram] [test: U+000B and spaces before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+000C and spaces before the first of two directives that spaces
separate, in an accTitle line of an architecture diagram] [test: a no-break
space and spaces before the first of two directives that spaces separate, in an
accTitle line of an architecture diagram] [test: U+1680 and spaces before the
first of two directives that spaces separate, in an accTitle line of an
architecture diagram] [test: U+2000 and spaces before the first of two
directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2001 and spaces before the first of two directives that spaces
separate, in an accTitle line of an architecture diagram] [test: U+2002 and
spaces before the first of two directives that spaces separate, in an accTitle
line of an architecture diagram] [test: U+2003 and spaces before the first of
two directives that spaces separate, in an accTitle line of an architecture
diagram] [test: U+2004 and spaces before the first of two directives that spaces
separate, in an accTitle line of an architecture diagram] [test: U+2005 and
spaces before the first of two directives that spaces separate, in an accTitle
line of an architecture diagram] [test: U+2006 and spaces before the first of
two directives that spaces separate, in an accTitle line of an architecture
diagram] [test: U+2007 and spaces before the first of two directives that spaces
separate, in an accTitle line of an architecture diagram] [test: U+2008 and
spaces before the first of two directives that spaces separate, in an accTitle
line of an architecture diagram] [test: U+2009 and spaces before the first of
two directives that spaces separate, in an accTitle line of an architecture
diagram] [test: U+200A and spaces before the first of two directives that spaces
separate, in an accTitle line of an architecture diagram] [test: U+202F and
spaces before the first of two directives that spaces separate, in an accTitle
line of an architecture diagram] [test: U+205F and spaces before the first of
two directives that spaces separate, in an accTitle line of an architecture
diagram] [test: U+3000 and spaces before the first of two directives that spaces
separate, in an accTitle line of an architecture diagram] [test: U+FEFF and
spaces before the first of two directives that spaces separate, in an accTitle
line of an architecture diagram] [test: a no-break space and a tab before the
first of two directives that a space separates, in an accTitle line of an
architecture diagram] [test: a no-break space before the first of two directives
that a tab separates, in an accTitle line of an architecture diagram] [test:
U+2003 and a tab before the first of two directives that a space separates, in
an accTitle line of an architecture diagram] [test: U+2003 before the first of
two directives that a tab separates, in an accTitle line of an architecture
diagram] [test: U+2028 before the first of two directives that a tab separates,
in an accTitle line of an architecture diagram] [test: U+2029 before the first
of two directives that a tab separates, in an accTitle line of an architecture
diagram] [test: a U+2028 inside the directive that ends an accTitle line, spaces
before it, of an architecture diagram] [test: a U+2028 inside the directive that
ends an accTitle line, spaces after it, of an architecture diagram] [test: a
U+2029 inside the directive that ends an accTitle line, spaces before it, of an
architecture diagram] [test: a U+2029 inside the directive that ends an accTitle
line, spaces after it, of an architecture diagram] [test: a line break inside
the directive that ends an accTitle line, spaces before it, of an architecture
diagram] [test: a line break inside the directive that ends an accTitle line,
spaces after it, of an architecture diagram] [test: a U+2028 inside the
directive that ends an accDescr line, spaces before it, of an architecture
diagram] [test: a U+2028 inside the directive that ends an accDescr line, spaces
after it, of an architecture diagram] [test: a U+2029 inside the directive that
ends an accDescr line, spaces before it, of an architecture diagram] [test: a
U+2029 inside the directive that ends an accDescr line, spaces after it, of an
architecture diagram] [test: a line break inside the directive that ends an
accDescr line, spaces before it, of an architecture diagram] [test: a line break
inside the directive that ends an accDescr line, spaces after it, of an
architecture diagram] [test: U+000B between the colon and the directive of an
accTitle line of directives only of an architecture diagram] [test: U+000C
between the colon and the directive of an accTitle line of directives only of an
architecture diagram] [test: a no-break space between the colon and the
directive of an accTitle line of directives only of an architecture diagram]
[test: U+1680 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+2000 between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2001 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+2002 between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2003 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+2004 between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2005 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+2006 between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2007 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+2008 between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2009 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+200A between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+202F between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+205F between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: U+3000 between the colon and the directive of an accTitle line of
directives only of an architecture diagram] [test: U+FEFF between the colon and
the directive of an accTitle line of directives only of an architecture diagram]
[test: a directive that touches the keyword of a title of directives only of an
architecture diagram] [test: the gap before the colon of an accDescr line of
directives only of an architecture diagram] [test: spaces after the directive of
an accDescr line of directives only of an architecture diagram] [test: U+000B
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of an architecture diagram] [test:
U+000C between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of an architecture diagram] [test: a
no-break space between a semicolon that the line rule ignores and a second
semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+1680 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2000 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2001 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2002 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2003 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2004 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2005 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2006 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2007 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2008 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+2009 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+200A between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+202F between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+205F between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+3000 between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: U+FEFF between a semicolon that the line rule ignores and a
second semicolon, a directive after them, in an accDescr line of an architecture
diagram] [test: spaces between two directives after a U+2028 inside the text of
an accTitle line of an architecture diagram] [test: spaces after the directive
after a U+2029 inside the text of an accTitle line of an architecture diagram]
[test: a run before the directive after a U+2029 inside the text of an accTitle
line of an architecture diagram] [test: a run before two directives that touch
after a U+2028 inside the text of an accTitle line of an architecture diagram]
[test: spaces between two directives after a U+2028 inside the text of an
accDescr line of an architecture diagram] [test: spaces after the directive
after a U+2029 inside the text of an accDescr line of an architecture diagram]
[test: a run before the directive after a U+2029 inside the text of an accDescr
line of an architecture diagram] [test: a run before two directives that touch
after a U+2028 inside the text of an accDescr line of an architecture diagram]
[test: a wide space before two directives that spaces separate, in an accDescr
line of an architecture diagram] [test: a wide space before two directives that
touch and a comment that touches the last, in an accTitle line of an
architecture diagram] [test: a wide space before two directives that touch and a
comment that touches the last, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that touch, in an accDescr line of an
architecture diagram] [test: a U+2028 before a directive that spaces follow, in
an accTitle line of an architecture diagram] [test: a U+2028 before a directive
that spaces follow, in an accDescr line of an architecture diagram] [test: a
U+2028 before two directives that spaces separate, in an accDescr line of an
architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, in an accDescr line of an architecture diagram] [test: a value of
directives only, spaces after the directive, in an accTitle line of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, in an accTitle line of an architecture diagram] [test:
a directive inside the text, spaces before and after the last directive, in an
accDescr line of an architecture diagram] [test: a `;` in the text, spaces
between two directives, in an accDescr line of an architecture diagram] [test: a
`;` between two directives, spaces around it, in an accTitle line of an
architecture diagram] [test: a `;` between two directives, spaces around it, in
an accDescr line of an architecture diagram] [test: a `;` after the last
directive, in an accTitle line of an architecture diagram] [test: a `;` after
the last directive, in an accDescr line of an architecture diagram] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it, in
an accTitle line of an architecture diagram] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, in an accDescr
line of an architecture diagram] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, in an accTitle line of an
architecture diagram] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, in an accDescr line of an architecture
diagram] [test: two U+2028 before the directive that ends an accTitle line, of
an architecture diagram] [test: U+2029 and U+2028 before the directive that ends
an accDescr line, of an architecture diagram] [test: two U+2028 before the
directive that ends an accTitle line, spaces after it, of an architecture
diagram] [test: two U+2029 before a directive that a space and another directive
follow in an accDescr line, of an architecture diagram] [test: a U+2028 inside
the directive that ends an accDescr line, spaces before it, a comment after two
spaces, of an architecture diagram] [test: a line break inside the directive
that ends an accTitle line, a comment after two spaces, of an architecture
diagram] [test: a directive that starts the text of a title, tabs before and
after it, of an architecture diagram] [test: a directive that touches the
keyword of a title, a space and a text after it, of an architecture diagram]
[test: a directive that touches the colon of an accTitle line, a space and a
text after it, of an architecture diagram] [test: a directive that starts the
text of an accTitle line, two spaces and a text after it, spaces at the end, of
an architecture diagram] [test: a directive that starts the text of an accDescr
line, two spaces and a text after it, spaces at the end, of an architecture
diagram] [test: a `;` at the end of a title, a tab after the keyword, spaces
after the `;`, of an architecture diagram] [test: a `;` at the end of an
accTitle line, a gap before the colon, of an architecture diagram] [test: a `;`
at the end of an accDescr line, a run of spaces inside the text, of an
architecture diagram] [test: a `;` at the end of an accTitle line, a tab after
the colon, spaces after the `;`, of an architecture diagram] [test: a `;` at the
end of an accDescr line, a gap before the colon, of an architecture diagram]
[test: a comment after the text of an accTitle line, spaces before it, of an
architecture diagram] [test: a comment after the text of an accDescr line,
spaces before it, of an architecture diagram] [test: a run of spaces inside the
text of an accDescr line, of an architecture diagram] [test: a run of spaces
inside the text of an accTitle line, of an architecture diagram] [test: a run of
spaces inside a quoted string in an accDescr line, of an architecture diagram]
[test: text after the `;` that the line rule ignores in an accDescr line, runs
before and after it, of an architecture diagram] [test: nothing after the `;`
that the line rule ignores in an accDescr line, runs before it, of an
architecture diagram] [test: two touching `;` that the line rule reads in an
accDescr line, a run before them, of an architecture diagram] [test: text after
the `;` that the line rule ignores in an accTitle line, of an architecture
diagram] [test: released output that the document does not state: a `;` inside
the comment at the end of an accTitle line, a gap before the colon, spaces at
the end, of an architecture diagram] [test: a gap before and after the colon of
an accTitle line, nothing after the `;` that the line rule ignores, of an
architecture diagram] [test: U+2028 before a directive that a comment touches, a
line follows, in an accTitle line of an architecture diagram] [test: U+2028
before a directive that a comment touches, the text ends, in an accTitle line of
an architecture diagram] [test: U+2028 before a directive that a comment follows
after spaces, a line follows, in an accTitle line of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, the text
ends, in an accTitle line of an architecture diagram] [test: U+2029 before a
directive that a comment touches, a line follows, in an accTitle line of an
architecture diagram] [test: U+2029 before a directive that a comment touches,
the text ends, in an accTitle line of an architecture diagram] [test: U+2029
before a directive that a comment follows after spaces, a line follows, in an
accTitle line of an architecture diagram] [test: U+2029 before a directive that
a comment follows after spaces, the text ends, in an accTitle line of an
architecture diagram] [test: U+2028 before a directive that a comment touches, a
line follows, in an accDescr line of an architecture diagram] [test: U+2028
before a directive that a comment touches, the text ends, in an accDescr line of
an architecture diagram] [test: U+2028 before a directive that a comment follows
after spaces, a line follows, in an accDescr line of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, the text
ends, in an accDescr line of an architecture diagram] [test: U+2029 before a
directive that a comment touches, a line follows, in an accDescr line of an
architecture diagram] [test: U+2029 before a directive that a comment touches,
the text ends, in an accDescr line of an architecture diagram] [test: U+2029
before a directive that a comment follows after spaces, a line follows, in an
accDescr line of an architecture diagram] [test: U+2029 before a directive that
a comment follows after spaces, the text ends, in an accDescr line of an
architecture diagram] [test: a U+2028 inside the text, a directive, and a
comment after spaces, in an accTitle line of an architecture diagram] [test: a
U+2028 inside the text, a directive that a comment touches, in an accTitle line
of an architecture diagram] [test: a U+2029 inside the text, a directive, and a
comment after spaces, in an accDescr line of an architecture diagram] [test: a
U+2028 inside the text, two directives that touch, and a comment after spaces,
in an accDescr line of an architecture diagram] [test: a wide space before two
directives that spaces separate, the text ends, in an accTitle line of an
architecture diagram] [test: a wide space before two directives that spaces
separate, the text ends, in an accDescr line of an architecture diagram] [test:
a wide space before a directive that spaces and a comment follow, the text ends,
in an accTitle line of an architecture diagram] [test: a wide space before a
directive that spaces and a comment follow, the text ends, in an accDescr line
of an architecture diagram] [test: a wide space before two directives that touch
and a comment that touches the last, the text ends, in an accTitle line of an
architecture diagram] [test: a wide space before two directives that touch and a
comment that touches the last, the text ends, in an accDescr line of an
architecture diagram] [test: a U+2028 before two directives that touch, the text
ends, in an accTitle line of an architecture diagram] [test: a U+2028 before two
directives that touch, the text ends, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that spaces follow, the text ends,
in an accTitle line of an architecture diagram] [test: a U+2028 before a
directive that spaces follow, the text ends, in an accDescr line of an
architecture diagram] [test: a U+2028 before two directives that spaces
separate, the text ends, in an accTitle line of an architecture diagram] [test:
a U+2028 before two directives that spaces separate, the text ends, in an
accDescr line of an architecture diagram] [test: a directive that holds a line
break, spaces before it, the text ends, in an accTitle line of an architecture
diagram] [test: a directive that holds a line break, spaces before it, the text
ends, in an accDescr line of an architecture diagram] [test: a directive that
holds a U+2028, spaces before it, the text ends, in an accTitle line of an
architecture diagram] [test: a directive that holds a U+2028, spaces before it,
the text ends, in an accDescr line of an architecture diagram] [test: a U+2028
inside the text, spaces before the directive, the text ends, in an accTitle line
of an architecture diagram] [test: a U+2028 inside the text, spaces before the
directive, the text ends, in an accDescr line of an architecture diagram] [test:
a value of directives only, spaces after the directive, the text ends, in an
accTitle line of an architecture diagram] [test: a value of directives only,
spaces after the directive, the text ends, in an accDescr line of an
architecture diagram] [test: a directive inside the text, spaces before and
after the last directive, the text ends, in an accTitle line of an architecture
diagram] [test: a directive inside the text, spaces before and after the last
directive, the text ends, in an accDescr line of an architecture diagram] [test:
a `;` in the text, spaces before the directive, the text ends, in an accTitle
line of an architecture diagram] [test: a `;` in the text, spaces before the
directive, the text ends, in an accDescr line of an architecture diagram] [test:
a `;` in the text, spaces between two directives, the text ends, in an accTitle
line of an architecture diagram] [test: a `;` in the text, spaces between two
directives, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` between two directives, spaces around it, the text ends, in an
accTitle line of an architecture diagram] [test: a `;` between two directives,
spaces around it, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` after the last directive, the text ends, in an accTitle line of an
architecture diagram] [test: a `;` after the last directive, the text ends, in
an accDescr line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, the text ends, in an accTitle line of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a comment line follows, in an accTitle line of an architecture
diagram] [test: a U+2028 before a directive that spaces and a comment follow, an
empty line follows, in an accTitle line of an architecture diagram] [test: a
U+2028 before a directive that spaces and a comment follow, a line of whitespace
follows, in an accTitle line of an architecture diagram] [test: a U+2028 before
a directive that spaces and a comment follow, a directive line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, a comment line and a statement follow, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, an empty line and a statement follow, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, the text ends, in an accDescr line of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a comment line follows, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that spaces and a comment follow, an
empty line follows, in an accDescr line of an architecture diagram] [test: a
U+2028 before a directive that spaces and a comment follow, a line of whitespace
follows, in an accDescr line of an architecture diagram] [test: a U+2028 before
a directive that spaces and a comment follow, a directive line follows, in an
accDescr line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, a comment line and a statement follow, in an
accDescr line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, an empty line and a statement follow, in an
accDescr line of an architecture diagram] [test: a U+2028 before two directives
that a wide space separates, a comment after them, the text ends, in an accTitle
line of an architecture diagram] [test: a U+2028 before two directives that a
wide space separates, a comment after them, a comment line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before two directives
that a wide space separates, a comment after them, an empty line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before two directives
that a wide space separates, a comment after them, a line of whitespace follows,
in an accTitle line of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive line
follows, in an accTitle line of an architecture diagram] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a comment line
and a statement follow, in an accTitle line of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
an empty line and a statement follow, in an accTitle line of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, the text ends, in an accDescr line of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a comment line follows, in an accDescr line of an
architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an empty line follows, in an accDescr line of
an architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a line of whitespace follows, in an accDescr
line of an architecture diagram] [test: a U+2028 before two directives that a
wide space separates, a comment after them, a directive line follows, in an
accDescr line of an architecture diagram] [test: a U+2028 before two directives
that a wide space separates, a comment after them, a comment line and a
statement follow, in an accDescr line of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
an empty line and a statement follow, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, the text ends, in an accTitle line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, a comment line
follows, in an accTitle line of an architecture diagram] [test: a U+2028 before
a directive that a wide space and a comment follow, an empty line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that a wide space and a comment follow, a line of whitespace follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that a wide space and a comment follow, a directive line follows, in an accTitle
line of an architecture diagram] [test: a U+2028 before a directive that a wide
space and a comment follow, a comment line and a statement follow, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that a wide space and a comment follow, an empty line and a statement follow, in
an accTitle line of an architecture diagram] [test: a U+2028 before a directive
that a wide space and a comment follow, the text ends, in an accDescr line of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, a comment line follows, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, an empty line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
line of whitespace follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
directive line follows, in an accDescr line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, a comment line
and a statement follow, in an accDescr line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, an empty line
and a statement follow, in an accDescr line of an architecture diagram] [test: a
U+2028 before a directive that spaces and a comment follow, an indented
directive line follows, in an accTitle line of an architecture diagram] [test: a
U+2028 before a directive that spaces and a comment follow, a directive and
spaces follow, in an accTitle line of an architecture diagram] [test: a U+2028
before a directive that spaces and a comment follow, two directives that touch
follow, in an accTitle line of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, a directive and a comment on a line
follow, in an accTitle line of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, a line of a no-break space follows,
in an accTitle line of an architecture diagram] [test: a U+2028 before a
directive that spaces and a comment follow, a line of a tab follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, an indented comment line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, an indented directive line follows, in an
accDescr line of an architecture diagram] [test: a U+2028 before a directive
that spaces and a comment follow, a directive and spaces follow, in an accDescr
line of an architecture diagram] [test: a U+2028 before a directive that spaces
and a comment follow, two directives that touch follow, in an accDescr line of
an architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a directive and a comment on a line follow, in an accDescr line
of an architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a no-break space follows, in an accDescr line of an
architecture diagram] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a tab follows, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that spaces and a comment follow, an
indented comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment
after them, an indented directive line follows, in an accTitle line of an
architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a directive and spaces follow, in an accTitle
line of an architecture diagram] [test: a U+2028 before two directives that a
wide space separates, a comment after them, two directives that touch follow, in
an accTitle line of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive and a
comment on a line follow, in an accTitle line of an architecture diagram] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, a line of a no-break space follows, in an accTitle line of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a line of a tab follows, in an accTitle line of an
architecture diagram] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an indented comment line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 before two directives
that a wide space separates, a comment after them, an indented directive line
follows, in an accDescr line of an architecture diagram] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a directive
and spaces follow, in an accDescr line of an architecture diagram] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
two directives that touch follow, in an accDescr line of an architecture
diagram] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a directive and a comment on a line follow, in an accDescr
line of an architecture diagram] [test: a U+2028 before two directives that a
wide space separates, a comment after them, a line of a no-break space follows,
in an accDescr line of an architecture diagram] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of a tab
follows, in an accDescr line of an architecture diagram] [test: a U+2028 before
two directives that a wide space separates, a comment after them, an indented
comment line follows, in an accDescr line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, an indented
directive line follows, in an accTitle line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, a directive
and spaces follow, in an accTitle line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, two directives
that touch follow, in an accTitle line of an architecture diagram] [test: a
U+2028 before a directive that a wide space and a comment follow, a directive
and a comment on a line follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
line of a no-break space follows, in an accTitle line of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, a line of a tab follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an
indented comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an
indented directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
directive and spaces follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, two
directives that touch follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a
directive and a comment on a line follow, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, a line of a no-break space follows, in an accDescr line of an
architecture diagram] [test: a U+2028 before a directive that a wide space and a
comment follow, a line of a tab follows, in an accDescr line of an architecture
diagram] [test: a U+2028 before a directive that a wide space and a comment
follow, an indented comment line follows, in an accDescr line of an architecture
diagram] [test: a `;` after the last directive, a U+2028 before the directives,
a comment after it, the text ends, in an accTitle line of an architecture
diagram] [test: a `;` after the last directive, a U+2028 before the directives,
a comment after it, the text ends, in an accDescr line of an architecture
diagram] [test: a `;` between two directives, a U+2028 before the directives, a
comment after them, the text ends, in an accTitle line of an architecture
diagram] [test: a `;` between two directives, a U+2028 before the directives, a
comment after them, the text ends, in an accDescr line of an architecture
diagram] [test: a U+2028 after the last directive that spaces and a comment
follow, the text ends, in an accTitle line of an architecture diagram] [test: a
U+2028 after the last directive that spaces and a comment follow, a comment line
follows, in an accTitle line of an architecture diagram] [test: a U+2028 after
the last directive that spaces and a comment follow, an empty line follows, in
an accTitle line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a line of whitespace follows, in an
accTitle line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a directive line follows, in an
accTitle line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a comment line and a statement
follow, in an accTitle line of an architecture diagram] [test: a U+2028 after
the last directive that spaces and a comment follow, an empty line and a
statement follow, in an accTitle line of an architecture diagram] [test: a
U+2028 after the last directive that spaces and a comment follow, the text ends,
in an accDescr line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a comment line follows, in an
accDescr line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, an empty line follows, in an
accDescr line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a line of whitespace follows, in an
accDescr line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a directive line follows, in an
accDescr line of an architecture diagram] [test: a U+2028 after the last
directive that spaces and a comment follow, a comment line and a statement
follow, in an accDescr line of an architecture diagram] [test: a U+2028 after
the last directive that spaces and a comment follow, an empty line and a
statement follow, in an accDescr line of an architecture diagram] [test: a
U+2028 between two directives, spaces and a comment after the last one, the text
ends, in an accTitle line of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, a comment line follows,
in an accTitle line of an architecture diagram] [test: a U+2028 between two
directives, spaces and a comment after the last one, an empty line follows, in
an accTitle line of an architecture diagram] [test: a U+2028 between two
directives, spaces and a comment after the last one, a line of whitespace
follows, in an accTitle line of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, a directive line
follows, in an accTitle line of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, a comment line and a
statement follow, in an accTitle line of an architecture diagram] [test: a
U+2028 between two directives, spaces and a comment after the last one, an empty
line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one,
the text ends, in an accDescr line of an architecture diagram] [test: a U+2028
between two directives, spaces and a comment after the last one, a comment line
follows, in an accDescr line of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, an empty line follows,
in an accDescr line of an architecture diagram] [test: a U+2028 between two
directives, spaces and a comment after the last one, a line of whitespace
follows, in an accDescr line of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, a directive line
follows, in an accDescr line of an architecture diagram] [test: a U+2028 between
two directives, spaces and a comment after the last one, a comment line and a
statement follow, in an accDescr line of an architecture diagram] [test: a
U+2028 between two directives, spaces and a comment after the last one, an empty
line and a statement follow, in an accDescr line of an architecture diagram]
[test: a directive that two spaces follow, before a comment line after a U+2028
before a directive, the text ends, in an accTitle line of an architecture
diagram] [test: a directive that two spaces follow, before a comment line after
a U+2028 before a directive, the text ends, in an accDescr line of an
architecture diagram] [test: U+2028 between two directives and after the last, a
comment follows after spaces, the text ends, in an accTitle line of an
architecture diagram] [test: U+2028 between two directives and after the last, a
comment follows after spaces, the text ends, in an accDescr line of an
architecture diagram] [test: U+2028 between two directives and after the last,
two spaces after the first, a comment touches the last U+2028, the text ends, in
an accTitle line of an architecture diagram] [test: U+2028 between two
directives and after the last, two spaces after the first, a comment touches the
last U+2028, the text ends, in an accDescr line of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between
the second and the third, a comment follows the third after a space, the text
ends, in an accTitle line of an architecture diagram] [test: U+2028 between the
first and the second of three directives and between the second and the third, a
comment follows the third after a space, the text ends, in an accDescr line of
an architecture diagram] [test: accTitle with a gap before the colon, a `;`
before a U+2028, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` after the U+2028, the text
ends, in an accTitle line of an architecture diagram] [test: accDescr with a gap
before the colon, a `;` before a U+2028, the text ends, in an accDescr line of
an architecture diagram] [test: accDescr with a gap before the colon, a `;`
after the U+2028, the text ends, in an accDescr line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` inside a directive that
touches the text, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` inside a comment after the
text, the text ends, in an accTitle line of an architecture diagram] [test:
accTitle with a gap before the colon, a `;` right after the colon and a U+2028
after it, the text ends, in an accTitle line of an architecture diagram] [test:
a `;` before the U+2028 between two directives, a comment follows the last
directive after two spaces, the text ends, in an accTitle line of an
architecture diagram] [test: two U+2028 with two spaces on each side between two
directives, a comment follows the last directive after two spaces, the text
ends, in an accTitle line of an architecture diagram] [test: accTitle with a gap
before the colon, a U+2028 before a `;`, and a second U+2028 after the `;`, the
text ends, in an accTitle line of an architecture diagram] [test: accDescr with
a gap before the colon, a U+2028 before a `;`, and a second U+2028 after the
`;`, the text ends, in an accDescr line of an architecture diagram] [test:
accTitle with a gap before the colon, a `;` before two U+2028, the text ends, in
an accTitle line of an architecture diagram] [test: accTitle with a gap before
the colon, a `;` inside a directive that a U+2028 follows, the text ends, in an
accTitle line of an architecture diagram] [test: accTitle with a gap before the
colon, a `;` inside a comment that a U+2028 follows, the text ends, in an
accTitle line of an architecture diagram] [test: accTitle with a gap before the
colon, a U+2028 inside a directive and a `;` after it inside the same directive,
the text ends, in an accTitle line of an architecture diagram] [test: accTitle
with a gap before the colon, a U+2028 inside a directive and no `;`, the text
ends, in an accTitle line of an architecture diagram] [test: accTitle with a gap
before the colon, a U+2028 inside a directive and a `;` inside a directive after
it, the text ends, in an accTitle line of an architecture diagram] [test:
accTitle with a gap before the colon, a U+2028 inside a comment and a `;` after
it in the comment, the text ends, in an accTitle line of an architecture
diagram] [test: accTitle with a gap before the colon, a U+2028 inside a comment
and no `;`, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 between the text and a directive, a U+2028 between the directive
and the comment, an empty line and a statement follow, in an accTitle line of an
architecture diagram] [test: a U+2028 before a directive that a comment follows
after two spaces, an empty line and a statement follow, in an accTitle line of
an architecture diagram] [test: a U+2028 before a directive that a comment
follows after two spaces, a comment line follows, in an accTitle line of an
architecture diagram] [test: a comment after the last directive after two
spaces, a comment line that holds a `;` follows, in an accTitle line of an
architecture diagram]

[fixture: architecture/accessibility-lines/accdescr-spacing]

[fixture: architecture/accessibility-lines/acctitle-spacing]

[fixture: architecture/accessibility-lines/empty-next-statement]

[corpus fixture: architecture/common-acctitle-next-statement]

[corpus fixture: architecture/common-accdescr-next-statement]

[corpus fixture: architecture/common-repeat-empty]

Input (escaped):
`"architecture-beta\naccTitle: %% note\n\naccDescr: %% note\nservice a\n"`.

Output
([accessibility-lines/a11y-empty-comment-gap-output.mmd](../tests/fixtures/architecture/accessibility-lines/a11y-empty-comment-gap-output.mmd)):

```mmd
architecture-beta
  accTitle: %% note

  accDescr: %% note
  service a
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
For blocks that keep their braces, separate the keyword and opening brace with
one space so the block boundary is clear.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space for
spaces and tabs: Prettier prints one space between a keyword and the `{` of its
block (`try  { a }` is printed with `try {`, and `else   { z }` with `else {`).
Whitespace-only interiors become `{}` because no text needs surrounding space.
Plain opener whitespace can join; a comment keeps its break, and so does a
directive on a line of its own.

A line break next to a comment or a directive stays, except a line break after a
directive that ends a line, which is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this for a
comment or a directive written on a line of its own, with nothing after it on
that line, between the parts of a statement: it stays on a line of its own, as
Prettier keeps a comment line there. A U+2028 or U+2029 after `accDescr`, with
or without a space before it, is printed as a line break when a comment follows
it, with the comment on a line of its own one level deeper so that its separate
line does not depend on how an editor displays an invisible separator, and as
one space when only a directive follows it and the `{` stands on a later line,
with the directive on the line of `accDescr`, as a block written with the colon
does too. When a comment follows the directive, the directive and the comment
stand on a line of their own one level deeper, as the comment does, so that
their separate line does not depend on how an editor displays an invisible
separator. Where the `{` follows the directive on its line, the line stays as
written.

[test: architecture description: U+2028 and a comment before an empty block]
[test: architecture description: U+2029 before a directive and comment, an empty
line and an empty block at the end]

The line that holds the `{` after a comment or a directive on a line of its own
stands at the level of that comment or directive.

[fixture: architecture/description-blocks/opener-trivia] [test:
architecture/description-blocks/keyword-u2028-before-directive-touching-comment]
[test:
architecture/description-blocks/keyword-u2029-before-directive-touching-comment]
[test:
architecture/description-blocks/keyword-u2028-before-directive-and-comment]
[test:
architecture/description-blocks/keyword-u2029-before-directive-and-comment]
[test:
architecture/description-blocks/keyword-space-u2028-before-directive-touching-comment]
[test:
architecture/description-blocks/keyword-space-u2029-before-directive-touching-comment]
[test:
architecture/description-blocks/keyword-space-u2028-before-directive-and-comment]
[test:
architecture/description-blocks/keyword-space-u2029-before-directive-and-comment]
[test: architecture/description-blocks/keyword-u2028-before-comment] [test:
architecture/description-blocks/keyword-u2029-before-comment] [test:
architecture/description-blocks/keyword-u2028-before-directive] [test:
architecture/description-blocks/keyword-u2029-before-directive] [test:
architecture/description-blocks/keyword-space-u2028-before-comment] [test:
architecture/description-blocks/keyword-space-u2029-before-comment] [test:
architecture/description-blocks/keyword-space-u2028-before-directive] [test:
architecture/description-blocks/keyword-space-u2029-before-directive] [test:
architecture/description-blocks/keyword-u2028-directive-then-brace-on-line]
[test:
architecture/description-blocks/keyword-u2029-directive-then-brace-on-line]
[test:
architecture/description-blocks/keyword-space-u2028-directive-then-brace-on-line]
[test:
architecture/description-blocks/keyword-u2028-directive-touching-brace-on-line]
[test:
architecture/description-blocks/keyword-u2028-directive-then-spaces-and-brace-on-line]

Keep comment/directive-only interiors. Standalone directive lines stand one
level deeper than the line that opens the description block under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
every line inside a block at that level.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the comment
lines of a description block one level inside the block, also in a block that
holds only comment lines, as lines inside a block whose indentation the Db does
not hold. A separate `}` stands at the level of the line that holds the `{`. The
contents of a directive in a block are kept as written. Ordinary description
body and standalone comment lines align one level inside the line that holds the
`{`, since the Db removes indentation after LF. Print the lines of an `accDescr`
block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. The spaces and tabs at the end of a line of text are dropped, as the
row The end of a line of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, since the
figure of every version that counts is the same without them (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the Db of the pinned version holds them at the end of a line, the change
is an exception of the kind that
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
defines. A run of spaces and tabs before a closed directive that only other
directives or the `}` of the block follow on its line becomes one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints one space
before a comment after something on its line. A U+2028 or a U+2029 does not end
a line of the text, so one between parts of the text stays as written, with the
spaces and tabs between it and the text before it on its line. A line of text
that a comment line after U+2028 or U+2029 joins to the line before it keeps the
spaces and tabs at its end, except where only whitespace follows up to a `}` on
a line of its own (see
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
none did. The formatter keeps other whitespace at the end of a line of text,
such as a no-break space, as written where the block keeps its braces and
something other than whitespace follows it before the `}`. Elsewhere it prints
it as it prints spaces and tabs there. The spaces and tabs at the end of the
last line of text are dropped where the closer stands on a line of its own and
printed as one space where the closer follows on that same line. Rule 1 gives
the level of the description text and comment lines: the Db holds no indentation
of them, so they are lines inside a block and stand one level inside the line
that holds the `{`. Rule 1 keeps the line breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. Directives and shared removed
comment regions keep their complete source. The interior of a directive stays as
written under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark):
Prettier prints the interior of a block comment as written, except where the
interior has several lines and every line after the first, the line of the
closing mark included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says. A separate closer aligns with the
line that holds the `{`; the first closing brace still ends the value.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level, as Prettier prints the closing line at the level of the line that opens a
block: the line that holds the `{` is the statement's line or, where a comment
or a directive stands on a line of its own before the `{`, the line of its own
that the `{` stands on, which stands at the level of that comment or directive
(the [forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)
give that level). A block on one line that holds only directives has no space
inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[test: accessibility blocks: architecture runs before an ignored semicolon that
text follows] [test: accessibility blocks: architecture runs before an ignored
semicolon in a text of two lines] [test: accessibility blocks: architecture runs
before an ignored semicolon that only a directive follows] [test: accessibility
blocks: architecture no-break space before a comment line stays] [test:
accessibility blocks: architecture no-break space before a directive line after
text stays] [test: accessibility blocks: architecture no-break space in a block
printed with the colon is left out] [test: accessibility blocks: architecture
no-break space on the line of the brace before a comment line] [fixture:
architecture/description-blocks/block-run-before-ignored-semicolon] [fixture:
architecture/description-blocks/empty-block-directive-braces] [fixture:
architecture/description-blocks/blank-line-run-collapsed] [fixture:
architecture/description-blocks/brace-on-a-later-line] [fixture:
description-blocks/blank-lines-at-the-start-dropped] [fixture:
description-blocks/blank-lines-at-the-end-dropped] [fixture:
architecture/description-blocks/directive-star-interior-moved] [test:
accessibility blocks: architecture line joined by a comment line keeps its
spaces] [test: accessibility blocks: architecture line joined by a comment line
before the brace]

[fixture: architecture/description-blocks/asymmetric] [fixture:
architecture/description-blocks/directive-line-between-keyword-and-brace]
[fixture: description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: architecture no-break-space-at-line-ends] [test: accessibility blocks:
architecture line-separator-at-the-end-of-a-block-on-one-line] [test:
accessibility blocks: architecture line-separator-after-the-opening-brace]
[test: accessibility blocks: architecture no-break-space-before-brace-one-space]
[test: accessibility blocks: architecture
whitespace-before-line-separators-kept] [test: accessibility blocks:
architecture whitespace-at-the-end-of-the-text]

[fixture: architecture/description-blocks/block-empty-fixed]

[fixture: architecture/description-blocks/block-present-spaces-fixed]

[fixture: architecture/description-blocks/block-touching-fixed]

[fixture: architecture/description-blocks/empty-block-comment-only-fixed]

[fixture: architecture/description-blocks/empty-block-global-only-fixed]

[fixture: architecture/description-blocks/interior-trivia]

[corpus fixture: architecture/common-block-newline-gap]

[corpus fixture: architecture/common-block-comment-gap]

[corpus fixture: architecture/common-block-directive-gap]

[corpus fixture: architecture/common-description-block-comment]

[corpus fixture: architecture/common-description-block-directive]

[corpus fixture: architecture/common-block-whitespace]

[test: architecture/description-blocks/unicode-empty]

[test: architecture/description-blocks/unicode-opener]

Input (escaped):
`"architecture-beta\naccDescr{A }\naccDescr{ B}\naccDescr {C}\naccDescr\n\n{ D }\n"`.

Output
([description-blocks/asymmetric-output.mmd](../tests/fixtures/architecture/description-blocks/asymmetric-output.mmd)):

```mmd
architecture-beta
  accDescr: A
  accDescr: B
  accDescr: C
  accDescr: D
```

### Multiline values

Do not wrap at printWidth. Visible LF between ordinary components is rejected;
physical lines inside text icons stay as written, while joining physical lines
inside labels changes the drawing. Keep authored physical label and text-icon
lines, continuation columns and internal blanks. Description bodies use the
shared indentation above.

[fixture: architecture/multiline-values/continuation-columns]

[fixture: architecture/multiline-values/no-wrap-long-declaration]

[fixture: architecture/multiline-values/no-wrap-long-edge]

[corpus fixture: architecture/line-lf-string-title]

Input (escaped):
`"architecture-beta\nservice multi \"A\n   B\n\nC\" [\"D\n E\"]\naccDescr {\n  F\n\n G\n}\n"`.

Output
([multiline-values/continuation-columns-output.mmd](../tests/fixtures/architecture/multiline-values/continuation-columns-output.mmd)):

```mmd
architecture-beta
  service multi "A
   B

C" ["D
 E"]
  accDescr {
    F

    G
  }
```

### Comments

Align ordinary standalone comments one body step in, or column one before the
header. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone comment line inside a block one level deeper than the line that opens
it, as Prettier prints the lines inside a block. Inline comments keep their
line. A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.

[fixture: architecture/comments/comment-attachments]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Preserve marks and content;
spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Native
comments end at LF/CR and keep LS/PS as content. Earlier values own enclosed
percent text; common lines stop at it. Removed common regions keep complete
source and continuation columns. The first column reads better than the written
indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives. A U+2028 at the end of an `accTitle:` line of an architecture diagram,
before a comment, stays as written: replacing it with a space, or leaving it
out, makes mermaid.js reject the text in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A U+2028 or a U+2029 at the end of a `title` line, before a comment line that a
line of text follows, stays as written too: the comment line is removed with its
line break, so mermaid.js reads the line after it as more of the title, and with
a space or a line break in place of the character, or without it, as a statement
of its own. `title A`, U+2028, `%% c`, and `B` is then rejected in every version
that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: architecture/comments/comment-attachments] [fixture:
architecture/comments/inline-gap-run-before-comment] [test: architecture: a
U+2028 at the end of an accTitle line before a comment] [test: architecture: a
U+2028 at the end of a title line before a comment] [test: architecture: a
U+2029 at the end of a title line before a comment]

[fixture: architecture/comments/value-ownership]

[corpus fixture: architecture/space-comment-ls]

[corpus fixture: architecture/space-comment-ps]

[corpus fixture: architecture/comment-in-quoted-label]

[corpus fixture: architecture/comment-directive-in-mark]

[corpus fixture: architecture/comment-directive-in-value]

[test: architecture/comments/ls-ps-content]

Input (escaped):
`"architecture-beta\nservice percent \"A%%B\" [C%%D]\naccDescr {E%%F}\ntitle Topic%% inline\n"`.

Output
([comments/value-ownership-output.mmd](../tests/fixtures/architecture/comments/value-ownership-output.mmd)):

```mmd
architecture-beta
  service percent "A%%B" [C%%D]
  accDescr { E%%F }
  title Topic %% inline
```

### Global directives

Keep Root directive content, order and ownership. The interior of a directive
stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. Swapping two `init` directives that set the same option changes the
drawing. Within a printed line, place a directive as under
[Directives](./flowchart.md#directives). A closed directive that stands on one
line between the header and a statement, or between two statements, is printed
on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `architecture-beta %%{wrap}%% service a(server)[A]`, `%%{wrap}%%` is printed
on a line between `architecture-beta` and `service a(server)[A]`. A directive
that is not closed, or that stands with a comment, moves with the following
unit: its right boundary stays touching or separated, while its left contact is
broken.

[fixture: architecture/global-directives/header-to-body] [fixture:
architecture/global-directives/directive-star-interior-moved]

[fixture: architecture/global-directives/split-before-empty-description]
[fixture: architecture/global-directives/split-with-unclosed-word-directive]
[fixture: architecture/global-directives/header-split-both-separated] [fixture:
architecture/global-directives/header-split-left-separated-right-touching]

Ordinary standalone starts align one body step in; multiline interiors and
EOF-reaching endings stay written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. Common removal joins surrounding text,
so deleting component-boundary whitespace can reject a declaration. Preserve
component/value-internal directives rather than treating their opaque text as
JSON.

[fixture: architecture/global-directives/composite-boundaries]

[fixture: architecture/global-directives/global-both-separated]

[fixture: architecture/global-directives/global-left-touch-right-separated]

[fixture: architecture/global-directives/global-neither-side-separated]

[fixture: architecture/global-directives/global-side-spacing]

[fixture: architecture/global-directives/global-standalone]

[fixture: architecture/global-directives/inside-values]

[fixture: architecture/global-directives/multiline]

[corpus fixture: architecture/directive-fields]

[corpus fixture: architecture/directive-edge-components]

[corpus fixture: architecture/directive-parent-align-components]

[corpus fixture: architecture/directive-icon-delimiters]

[corpus fixture: architecture/directive-group-delimiters]

[corpus fixture: architecture/end-group-unclosed-directive]

[corpus fixture: architecture/end-junction-unclosed-directive]

Input (escaped):
`"architecture-beta\nservice composite(%%{wrap}%%cloud%%{wrap}%%)\nservice target\ncomposite{%%{wrap}%%group%%{wrap}%%} : R < %%{wrap}%% -- > L :target\n"`.

Output
([global-directives/composite-boundaries-output.mmd](../tests/fixtures/architecture/global-directives/composite-boundaries-output.mmd)):

```mmd
architecture-beta
  service composite(%%{wrap}%%cloud%%{wrap}%%)
  service target
  composite{%%{wrap}%%group%%{wrap}%%}:R <%%{wrap}%%--> L:target
```

### Hidden forms

Keep each ArchitectureIgnoredText exactly once in its named gap,
textBeforeHeader, body or textAfter owner, using its complete source span rather
than its trivia-filtered value. The spaces and tabs at the end of the line that
opens a hidden `---` block are left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Native YAML and DIRECTIVE are opaque, not frontmatter or Root directives. Body
openers may indent; internal and closing columns stay.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both: the line
that opens a hidden form stands at the level of the lines around it, as every
line inside a block does, whatever it holds, and its later lines keep their
columns, as Prettier keeps the later lines of a block comment as written where
they do not all, the line of the closing mark included, start with `*` (in a
block, `    /* x` and `  y */` are printed `  /* x` and `  y */`). A directive
whose lines all start with `*` is the exception: its lines move as
[Directives](./flowchart.md#directives) says. Keep three-fence matches, separate
forms, later qualifying closers and internal global cuts. Earlier values retain
ownership of hidden-looking text; no native gap is invented inside icons or
modifiers.

[fixture: architecture/hidden-forms/body-directive]

[fixture: architecture/hidden-forms/body-directive-star-interior-moved]

[fixture: architecture/hidden-forms/body-yaml]

[fixture: architecture/hidden-forms/hidden-group-parent-gaps]

[fixture: architecture/hidden-forms/hidden-rhs-modifier-gap]

[fixture: architecture/hidden-forms/yaml-named-icon-title-and-parent-gaps]

[corpus fixture: architecture/hidden-directive-unit-gaps]

[corpus fixture: architecture/hidden-yaml-group-gap]

[corpus fixture: architecture/hidden-yaml-service-gap]

[corpus fixture: architecture/hidden-yaml-junction-gap]

[corpus fixture: architecture/hidden-yaml-parent-gap]

[corpus fixture: architecture/hidden-yaml-edge-gaps]

[corpus fixture: architecture/hidden-yaml-align-gap]

[corpus fixture: architecture/hidden-yaml-three-fences]

[corpus fixture: architecture/hidden-yaml-adjacent-later-closer]

[corpus fixture: architecture/lex-yaml-two-nonempty]

[corpus fixture: architecture/lex-yaml-global-directive]

[corpus fixture: architecture/lex-yaml-common-comment]

[corpus fixture: architecture/lex-yaml-selected-semicolon]

[corpus fixture: architecture/lex-native-directive-selected-semicolon]

[corpus fixture: architecture/hidden-directive-nonqualifying-close]

[corpus fixture: architecture/hidden-directive-close-glued]

[corpus fixture: architecture/hidden-directive-unclosed]

[corpus fixture: architecture/hidden-directive-inside-values]

[corpus fixture: architecture/hidden-yaml-inside-values]

[corpus fixture: architecture/gram-hidden-inside-icon]

[corpus fixture: architecture/gram-hidden-inside-modifier]

Input (escaped):
`"architecture-beta\n%%{!opaque\nbody}%%\nservice body_directive\n"`.

Output
([hidden-forms/body-directive-output.mmd](../tests/fixtures/architecture/hidden-forms/body-directive-output.mmd)):

```mmd
architecture-beta
  %%{!opaque
body}%%
  service body_directive
```

### Hidden boundaries

Reuse the shared consumed-LF and closing-padding rules: these boundaries decide
whether the following statement has visible EOL. A statement suffix without
closing padding needs one spare LF before its successor: removing that spare LF
is rejected; EOF also ends a statement. Before `service following`, the space
after `service space_suffix%%{}%%` stays, since every version of mermaid.js that
counts rejects the same lines without that space (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This is one of the places where mermaid.js decides against the whitespace of
rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
Only the header's own hidden forms need no spare LF. A statement retained on the
header line still has a statement boundary after its suffix. Keep multiple
suffix owners and forms after visible EOL distinct; exterior excess blanks use
the shared one-blank-line rule.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and at
the end of a file or of a block in JavaScript and CSS, and
[gantt](./gantt.md#blank-lines), [journey](./journey.md#blank-lines), and
[sankey](./sankey.md#blank-lines) print a run of empty lines as one and drop the
empty lines at the start and at the end of a body.

[fixture: architecture/hidden-boundaries/header-and-statement]

[fixture:
architecture/hidden-boundaries/header-inline-statement-suffix-spare-fixed]

[fixture: architecture/hidden-boundaries/header-own-hidden-no-spare-fixed]

[fixture: architecture/hidden-boundaries/hidden-multiple-blank-grouping]

[fixture: architecture/hidden-boundaries/suffix-space]

[fixture: architecture/hidden-boundaries/yaml-header-inline-statement-suffix]

[fixture: architecture/hidden-boundaries/yaml-space]

[corpus fixture: architecture/hidden-directive-group-space]

[corpus fixture: architecture/hidden-directive-closing-space]

[corpus fixture: architecture/hidden-directive-junction-space]

[corpus fixture: architecture/hidden-directive-edge-space]

[corpus fixture: architecture/hidden-directive-align-space]

[corpus fixture: architecture/hidden-directive-title-space]

[corpus fixture: architecture/hidden-directive-acctitle-space]

[corpus fixture: architecture/hidden-directive-accdescr-space]

[corpus fixture: architecture/hidden-directive-block-space]

[corpus fixture: architecture/hidden-directive-spare-lf]

[corpus fixture: architecture/hidden-yaml-service-space]

[corpus fixture: architecture/hidden-yaml-service-spare]

[corpus fixture: architecture/hidden-yaml-group-space]

[corpus fixture: architecture/hidden-yaml-junction-space]

[corpus fixture: architecture/hidden-yaml-edge-space]

[corpus fixture: architecture/hidden-yaml-align-space]

[corpus fixture: architecture/hidden-yaml-common-space]

[corpus fixture: architecture/hidden-yaml-title-absorbs-opener]

[corpus fixture: architecture/hidden-yaml-acctitle-absorbs-opener]

[corpus fixture: architecture/hidden-yaml-accdescr-absorbs-opener]

[corpus fixture: architecture/lex-hidden-two-suffixes]

[corpus fixture: architecture/lex-hidden-after-visible-eol]

[corpus fixture: architecture/hidden-directive-body]

[corpus fixture: architecture/hidden-yaml-after-header]

Input (escaped): `"architecture-beta%%{}%% group a%%{}%%\n\nservice b"`.

Output
([hidden-boundaries/header-and-statement-output.mmd](../tests/fixtures/architecture/hidden-boundaries/header-and-statement-output.mmd)):

```mmd
architecture-beta%%{}%% group a%%{}%%

  service b
```

### Blank lines

Keep at most one ordinary ASCII blank line between statements or trivia,
removing ordinary body/document-edge blanks.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it, as under
[Hidden boundaries](#hidden-boundaries): Prettier prints a run of empty lines as
one and drops the empty lines at the start and at the end of a file or of a
block in JavaScript and CSS, and [gantt](./gantt.md#blank-lines),
[journey](./journey.md#blank-lines), and [sankey](./sankey.md#blank-lines) print
a run of empty lines as one and drop the empty lines at the start and at the end
of a body. Value interiors, retained prefixes, protected segments and required
hidden-boundary LFs keep their own rules.

[fixture: architecture/blank-lines/blank-collapse]

[fixture: architecture/blank-lines/blank-in-value-kept]

Input (escaped):
`"\n\narchitecture-beta\n\n\nservice a\n\n \t\n\n%% note\n\n\nservice b\n\n\n"`.

Output
([blank-lines/blank-collapse-output.mmd](../tests/fixtures/architecture/blank-lines/blank-collapse-output.mmd)):

```mmd
architecture-beta
  service a

  %% note

  service b
```

### Trailing whitespace

Remove harmless exterior ASCII padding after the header and completed
declarations, edges, alignments and description closers. A directive whose lines
after the first start with `*` is the exception: the spaces at the start of
those lines change, as [Directives](./flowchart.md#directives) says.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints no spaces or tabs at the end of a line (`a = 1;` followed by spaces and a
tab is printed `a = 1;`). Keep source inside values and continuation lines,
directive/hidden interiors, retained prefixes and protected segments; comments
follow [Comments](#comments). Spaces and tabs after a hidden form stay only
where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: architecture/trailing-whitespace/trailing-exterior]

[fixture: architecture/trailing-whitespace/trailing-string-content-kept]

Input (escaped):
`"architecture-beta \t\nservice a(cloud)[A] \t\njunction j\t\na:R -- L:j\t\nalign row a j \t\naccDescr {D}\t\n"`.

Output
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/architecture/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
architecture-beta
  service a(cloud)[A]
  junction j
  a:R -- L:j
  align row a j
  accDescr: D
```

### Frontmatter yaml

Format only safe real frontmatter with the shared guarded YAML formatter. Keep
malformed YAML, HTML hazards and bodies whose formatting would produce a fence.
The `---` lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. YAML uses the
shared positive minimum indentation at tabWidth zero. At `tabWidth: 0`
mermaid.js rejects a block scalar without indentation, and draws the diagram
differently when a nested `config` value is no longer nested (see
[Frontmatter](./compatibility.md#frontmatter)). If textBeforeHeader is present,
retain the prefix, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives, including the leading LF before a `---` line, comments, passed bare
trivia, second-scan forms and real/hidden order: cleanup could promote ignored
YAML into effective data. Without the line feed before a `---` block of invalid
YAML, some of the versions that count read the block as frontmatter and reject
the text, which they accept with it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: architecture/frontmatter-yaml/frontmatter-delimiter-padding]

[fixture: architecture/frontmatter-yaml/frontmatter-html-guard]

[fixture: architecture/frontmatter-yaml/frontmatter-indented]

[fixture: architecture/frontmatter-yaml/frontmatter-safe]

[fixture: architecture/frontmatter-yaml/frontmatter-yaml-delimiter-hazard]

[fixture: architecture/frontmatter-yaml/frontmatter-zero-minimum-block-scalar]

[fixture: architecture/frontmatter-yaml/invalid-real]

[fixture: architecture/frontmatter-yaml/prefix-leading-lf-keep]

[fixture: architecture/frontmatter-yaml/real-and-retained]

[fixture: architecture/frontmatter-yaml/second-scan]

[corpus fixture: architecture/div-frontmatter-invalid-yaml]

[corpus fixture: architecture/div-invalid-keeps-config]

[corpus fixture: architecture/frontmatter-config]

[corpus fixture: architecture/div-frontmatter-open-tag-label]

[corpus fixture: architecture/detect-retained-before-second-scan]

[corpus fixture: architecture/detect-retained-bare-second-scan]

[corpus fixture: architecture/detect-retained-three-fences]

[corpus fixture: architecture/detect-retained-indent-opening]

[corpus fixture: architecture/retained-prefix-before-bare]

[corpus fixture: architecture/retained-directive-between-bare]

Input (escaped):
`"---\ntitle: \"<a b=\\\"c\\\">\"\n---\narchitecture-beta\nservice a\n"`.

Output
([frontmatter-yaml/frontmatter-html-guard-output.mmd](../tests/fixtures/architecture/frontmatter-yaml/frontmatter-html-guard-output.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
architecture-beta
  service a
```

### Semicolons

Keep every authored semicolon except those that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) drops. A segment
that holds a kept `;` is formatted as anywhere else, except where formatting
could change which `;` the line rule ignores. The rule reads a segment from the
first `:` after `style` or `classDef` to the last `#` before its last kept `;`,
with no whitespace between the `:` and the `#` (see
[Semicolons](./flowchart.md#semicolons)), so the gaps and the padding inside
that stretch keep whether they hold whitespace, a run becoming one space, and
the rest of the segment follows the ordinary rules of this diagram, apart from a
title and an accessibility line (see the paragraph after the fixtures). Text
that no part of the layout holds stays as written. A statement over several
lines whose lines, joined with one space or with nothing, could change which `;`
the line rule ignores keeps the text of each segment, up to its last kept `;`,
as written; any other statement over several lines is formatted like one on a
single line. Where a line holds more than one `;`, removing one can make the
line rule ignore another `;` and change a label or an entity (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)); that reason
does not reach a `;` that stands alone on its line, which stays as written.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted] [fixture: semicolons/crossing-comment]

A title or an accessibility line to which the line rule applies is printed by
the ordinary rules, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says
(`title a   b   style:#x;` is printed `title a b style:#x`).

[test: nothing after the `;` that the line rule ignores in a title, runs before
it, of an architecture diagram] [test: a run inside the stretch of the line
rule, nothing after the `;` in a title, spaces at the end, of an architecture
diagram] [test: nothing after the `;` that the line rule ignores in an accDescr
line, runs before it, of an architecture diagram] [test: nothing after the `;`
that the line rule ignores in a title, spaces at the end, of an architecture
diagram] [test: a run after the keyword of a title, nothing after the `;` that
the line rule ignores, of an architecture diagram] [test: a gap before and after
the colon of an accTitle line, nothing after the `;` that the line rule ignores,
of an architecture diagram] [test: a tab after the `;` that the line rule
ignores in a title, runs before it, of an architecture diagram] [test: a
classDef trigger with nothing after the `;` in a title, runs before it, of an
architecture diagram] [test: a title of two words, a semicolon that the line
rule ignores, spaces and a directive after it, spaces at the end of the line, of
an architecture diagram] [test: spaces before a semicolon that the line rule
ignores, a directive touching it, in a title of an architecture diagram] [test:
spaces before and after a semicolon that the line rule ignores, a directive and
spaces after them, in a title of an architecture diagram] [test: spaces before
and after a semicolon that the line rule ignores, a directive and spaces after
them, in an accTitle line of an architecture diagram] [test: spaces before and
after a semicolon that the line rule ignores, a directive and spaces after them,
in an accDescr line of an architecture diagram]

In `title a   b   style:#x;  %% c`, the run in the title is one space too, and
the gap before the comment is printed as one space, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment after something on its line, as Prettier prints
`x = 1;   // c` as `x = 1; // c`: the line is printed
`title a b style:#x; %% c`.

[test: a comment after the `;` that the line rule ignores in a title, of an
architecture diagram] [test: spaces before and after a semicolon that the line
rule ignores, a comment after them, in a title of an architecture diagram]

The header and the first statement stay on one line where a line break between
them would change which `;` the line rule ignores. Keep selected semicolons,
both passes, style/classDef triggers, nontriggers and entities: deleting a
selected semicolon or moving a trigger changes the drawing. Physical value lines
stay as written; global-rejoined triggers stay because moving them changes the
drawing.

[fixture: architecture/semicolons/native-service-value]

[fixture: architecture/semicolons/crossing-comment]

[fixture: architecture/semicolons/global-rejoin]

[fixture: architecture/semicolons/header-first-statement-moved]

[fixture: architecture/semicolons/selection]

[fixture: architecture/semicolons/values]

[corpus fixture: architecture/style-fields]

[corpus fixture: architecture/style-controls]

[corpus fixture: architecture/style-entity-semicolons]

[corpus fixture: architecture/style-block]

[corpus fixture: architecture/style-other-line]

[corpus fixture: architecture/style-quoted-lines]

[corpus fixture: architecture/lex-yaml-global-opener]

[corpus fixture: architecture/lex-label-selected-semicolon-after-quote]

[test: architecture/semicolons/unicode-segment]

Input (escaped):
`"architecture-beta\naccDescr {\nstyle A fill:#red\n%% owned;\ntext\n}\n"`.

Output
([semicolons/crossing-comment-output.mmd](../tests/fixtures/architecture/semicolons/crossing-comment-output.mmd)):

```mmd
architecture-beta
  accDescr {
    style A fill:#red
%% owned;
    text
  }
```

### Line terminators and unicode

Use the shared host policy: normalize physical CR/CRLF to LF, then emit
configured endOfLine, including in values and hidden forms. Prettier reads the
line ending before the printer does: it turns every CR and CRLF into the line
ending of its `endOfLine` option, inside a template literal and a comment too,
and `endOfLine: "crlf"` prints CRLF everywhere. Keep LS/PS/NBSP/BOM in content;
common line-value edges trim common whitespace, and the ends of a label in
square brackets lose what [Label content](#label-content) says. A U+2028 inside
the label of a service of an architecture diagram stays as written: leaving it
out changes the drawing, and replacing it with a space changes the name of the
text in the accessibility tree, in some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Non-ASCII structural separators remain rejected. A leading BOM follows Prettier
host handling rather than byte identity. Prettier keeps the BOM at the start of
a JavaScript file.

[corpus fixture: architecture/hidden-yaml-crlf] [test: architecture: a U+2028
inside the label of a service]

[corpus fixture: architecture/line-cr-title]

[corpus fixture: architecture/line-cr-values]

[corpus fixture: architecture/frontmatter-crlf]

[corpus fixture: architecture/space-comment-ls]

[corpus fixture: architecture/space-comment-ps]

[corpus fixture: architecture/lex-yaml-ls-ps-body]

[corpus fixture: architecture/common-block-ls-gap]

[corpus fixture: architecture/common-block-bom-gap]

[corpus fixture: architecture/line-ls-between]

[corpus fixture: architecture/space-body-nbsp]

[corpus fixture: architecture/div-retained-bare-second-scan-ls]

[corpus fixture: architecture/space-bom-leading]

[corpus fixture: architecture/detect-retained-leading-bom]

[test: architecture/line-terminators-and-unicode/cr-structure]

[test: architecture/line-terminators-and-unicode/crlf-values-hidden]

[test: architecture/line-terminators-and-unicode/cr-yaml-block]

[test: architecture/line-terminators-and-unicode/output-crlf]

[test: architecture/line-terminators-and-unicode/output-cr]

[test: architecture/line-terminators-and-unicode/value-content]

[test: architecture/line-terminators-and-unicode/common-edge-trim]

[test: architecture/line-terminators-and-unicode/bom-header]

[test: architecture/line-terminators-and-unicode/hidden-content]

[test: architecture/line-terminators-and-unicode/description-content]

[test: architecture/line-terminators-and-unicode/frontmatter-crlf]

[test: architecture/line-terminators-and-unicode/frontmatter-bom]

Input (escaped): `"architecture-beta\rservice cr_node\r"`.

Output (escaped): `"architecture-beta\n  service cr_node\n"`.

### Final newline

End ordinary accepted input with one configured newline, including empty bodies,
final statements and comments. Remove ordinary terminal blank runs for a
predictable file ending.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both: Prettier
ends a file with one line ending, adding it where it is missing and dropping the
empty lines at the end. One line break ends the text after a directive that is
not closed too. Spaces and tabs after a hidden form are left out at the end of
the text (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form));
a closed hidden form can gain LF.

[fixture: architecture/final-newline/ending-comment]

[fixture: architecture/final-newline/ending-common-empty]

[fixture: architecture/final-newline/ending-hidden-space]

[fixture: architecture/final-newline/ending-service]

[fixture: architecture/final-newline/ending-triple-comment]

[fixture: architecture/final-newline/global-open-at-eof]

[corpus fixture: architecture/hidden-directive-eof]

[corpus fixture: architecture/hidden-yaml-service-eof]

[corpus fixture: architecture/end-group-unclosed-directive]

[corpus fixture: architecture/end-junction-unclosed-directive]

Input (escaped): `"architecture-beta\nservice a"`.

Output
([final-newline/ending-service-output.mmd](../tests/fixtures/architecture/final-newline/ending-service-output.mmd)):

```mmd
architecture-beta
  service a
```

### Source order

Keep every statement, reference, alignment member, repeated edge/constraint and
empty assignment in source order. Do not rebuild the tree from the Db or sort
declarations into publication order. Swapping two `group` declarations, two
`service` declarations, two `junction` declarations, or the two endpoint
references of an edge changes the SVG. Swapping two edges changes the drawing.
An edge written again from the opposite end, `b:L -- R:a` after `a:R -- L:b`, is
drawn as a second edge, so removing it changes the drawing. Swapping a
`junction` declaration and a `service` declaration changes the drawing in a
version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Swapping two alignment members changes the SVG. Swapping two `accTitle` lines,
two `accDescr` lines, or two `accDescr` blocks changes the accessible text.
Deleting an empty assignment can change the final value. Numeric-looking IDs
remain written text.

[fixture: architecture/source-order/authored-order] [fixture:
architecture/source-order/repeated-edge-opposite-ends-kept]

[corpus fixture: architecture/db-mixed]

[corpus fixture: architecture/db-junction-order]

[corpus fixture: architecture/db-duplicate-edges]

[corpus fixture: architecture/db-align-forward-repeat]

[corpus fixture: architecture/lex-numeric-ids-text]

[corpus fixture: architecture/db-prototype-ids]

[corpus fixture: architecture/db-id-case]

[corpus fixture: architecture/common-repeat-empty]

Input (escaped):
`"architecture-beta\nalign row later cross\njunction cross in parent\nservice later in parent\ngroup parent\nlater:R -- L:cross\nlater:R -- L:cross\nalign column cross later\nalign row later cross\ntitle First\ntitle\naccTitle: First\naccTitle:\naccDescr {First}\naccDescr {}\n"`.

Output
([source-order/authored-order-output.mmd](../tests/fixtures/architecture/source-order/authored-order-output.mmd)):

```mmd
architecture-beta
  align row later cross
  junction cross in parent
  service later in parent
  group parent
  later:R -- L:cross
  later:R -- L:cross
  align column cross later
  align row later cross
  title First
  title
  accTitle: First
  accTitle:
  accDescr: First
  accDescr {}
```

### Specified readings

Use the existing specification readings for directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque and bare-percent-line-before-header. Architecture has no
acceptance-setting configuration key, and its detection precedes C4. Raw
rejection supplies no raw Db. Do not repair rejected syntax: standalone
formatting reports a syntax error without output; Markdown declines embedding.
Empty quoted icons/labels, empty descriptions and native hidden forms need no
new divergence.

[corpus fixture: architecture/div-frontmatter-invalid-yaml]

[corpus fixture: architecture/div-frontmatter-open-tag-icon]

[corpus fixture: architecture/div-retained-bare-second-scan-ls]

[corpus fixture: architecture/div-directive-name]

[corpus fixture: architecture/div-semicolon-parent-id]

[corpus fixture: architecture/error-service-duplicate]

[corpus fixture: architecture/error-edge-group-lhs]

[corpus fixture: architecture/config-embedded-limit]

[test: architecture/specified-readings/bare-unicode]

For example, `service a%%{wrap}%%b` is an atomic ID cut and produces no repaired
output.

### Markdown fences

Apply the same rules to the dedented payload through the shared Markdown route.
The host supplies fence/list/quote indentation and EOL. It trims final
payload-line padding, including final hidden padding. Spaces and tabs after a
hidden form inside the payload stay only where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Check host output and idempotence separately from payload Db and source
preservation.

[test: architecture Markdown: top-level]

[test: architecture Markdown: list]

[test: architecture Markdown: quote]

[test: architecture Markdown: zero]

[test: architecture Markdown: tabs]

[test: architecture Markdown: hidden-gap]

[test: architecture Markdown: hidden-boundary]

[test: architecture Markdown: preheader]

[test: architecture Markdown: frontmatter]

[test: architecture Markdown: global-and-semicolons]

[test: architecture Markdown: final-comment]

[test: architecture Markdown: final-hidden-padding]

[test: architecture Markdown: rejected]

Input (escaped):

````json
"```mermaid\narchitecture-beta service fence\n```\n"
````

Output (escaped):

````json
"```mermaid\narchitecture-beta\n  service fence\n```\n"
````
