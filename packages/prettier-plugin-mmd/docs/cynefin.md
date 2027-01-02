# Cynefin formatting

Japanese version: [cynefin.ja.md](./cynefin.ja.md)

Formatting rules for cynefin-beta and cynefin-beta:, following the
[syntax](../../spec/docs/diagrams/cynefin.md), its
[authored tree](../../spec/docs/ast/cynefin.md) and the shared
[compatibility limits](./compatibility.md).

## Rules

### Header

Put cynefin-beta at column one. A header at column one is easier to find than an
indented one. A colon right after the header word is removed: mermaid.js reads
`cynefin-beta:` and `cynefin-beta` as the same header, and the examples in its
documentation write the header without the colon 3 times against none (see
[The colon after a header](./compatibility.md#the-colon-after-a-header)). The
colon is removed too where a closed directive lies between it and the word, and
the directive then ends the line, one space after the word:
`cynefin-beta%%{x}%%:` is printed `cynefin-beta %%{x}%%`. The colon stays where
a `;` or the `---` of a hidden YAML block touches it, and where a directive that
is not closed touches it before a statement or a directive line. After
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%%`,
`cynefin-beta:;complex 'Kept colon'` keeps its colon. Where a space is printed
before a directive between the colon and a `;`, as before a statement on the
header line, the colon is removed; it stays where the `;` would follow the
header word without it once mermaid.js has removed the directives. The colon
stays too where the line rule would read a `;` that it ignores without it,
except for a `;` inside a comment, as in
`%%{%%{wrap}%%style}%% cynefin-beta:%%{wrap}%%complex%%{nowrap}%%"#x;"`. The
colon stays before an unclosed directive too: `cynefin-beta:%%{x y`, a line
break, and `complex "A"` stay as written. The colon after a directive that is
not closed also stays where a statement is what comes first after it, as in
`cynefin-beta%%{x y:` before a `complex` line, since without it the directive
would take the line break, and where the whitespace before it holds a character
other than a space or a tab (see
[The colon after a header](./compatibility.md#the-colon-after-a-header)).

[fixture: cynefin/header/colon-before-semicolon-in-comment-removed] [fixture:
cynefin/header/colon-after-unclosed-directive-kept] [fixture:
cynefin/header/colon-removed] [fixture:
cynefin/header/colon-after-directive-removed] [fixture:
cynefin/header/colon-semicolon-kept] [fixture:
cynefin/header/colon-unclosed-directive-kept] [fixture:
cynefin/header/colon-directive-before-hidden-yaml-kept] [fixture:
cynefin/header/colon-before-directives-for-ignored-semicolon-kept]

Where no statement follows on the line, a colon that is left out changes nothing
around it: the directives and comments beside it are printed as on the line that
never had the colon. So `cynefin-beta%%{x}%%:%% c` is printed
`cynefin-beta%%{x}%% %% c`, with no space before the directive, which does not
end the line, and `cynefin-beta%%{x}%%:%%{y}%%` is printed
`cynefin-beta %%{x}%% %%{y}%%`.

[fixture: cynefin/header/colon-between-touching-directives-dropped] [fixture:
cynefin/header/colon-before-comment-dropped]

A comment that starts with `%%{` is printed that way too, where the line without
the colon has a space before the directive: `cynefin-beta%%{x}%%:%%{%%{y}%%z` is
printed `cynefin-beta %%{x}%% %%{%%{y}%%z`.

[fixture: cynefin/header/colon-before-percent-brace-comment-dropped]

Where removing the colon leaves only directives or nothing between the header
word and a statement that stays on the line of the header, the two are printed
with a space in place of the colon. Where a directive stood before the colon, a
space or tab that the header or the statement is already printed with serves, as
the one of `cynefin-beta %%{x}%%` does. Elsewhere, as on a line that keeps its
whitespace as written, the space is printed after the directives that stood
before the colon:
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%% cynefin-beta%%{wrap}%%:complex "#a;"`
before the line `"style:""#x;"` is printed with
`cynefin-beta%%{wrap}%% complex`. A directive that stood between the header word
and the colon is printed the same way, so
`cynefin-beta%%{nowrap}%%:%%{wrap}%%complex "#x;"` after
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%%` is printed
`cynefin-beta%%{nowrap}%% %%{wrap}%%complex "#x;"`. Where only whitespace
separates the colon from a directive that is not closed before it, no space
takes its place: the colon is kept or left out there as
[The colon after a header](./compatibility.md#the-colon-after-a-header) says.

[fixture: cynefin/header/colon-after-directive-on-kept-line] [fixture:
cynefin/header/colon-after-directive-before-touching-value] [fixture:
cynefin/header/colon-before-directive-on-style-line-removed] [fixture:
cynefin/header/colon-after-directive-touching-keyword-removed]

A first statement goes to the next line also where a later line of it is kept as
written: `cynefin-beta:complex "style:"accDescr{# d};` is printed as
`cynefin-beta` and, on the next line, `complex "style:"accDescr{# d};`. A
directive beside the colon is placed as on a line without a `;`.

[fixture: cynefin/header/colon-before-written-line-removed] [fixture:
cynefin/header/colon-directive-before-written-line-removed] [fixture:
cynefin/header/directive-colon-before-written-line-removed] [fixture:
cynefin/header/colon-before-multiline-statement] [fixture:
cynefin/header/colon-directive-before-multiline-statement]

Move an ordinary first statement to the next line, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print a statement written on the
line of the header on a line of its own. A global directive and a hidden form
between the header and that statement stand as under
[Global directives](#global-directives) and
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands). A
protected line uses its shared rules: such a line also keeps its domain and item
openings on it. A `;` on the line of the header does not by itself keep a
statement there (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). A spaced colon
is rejected rather than repaired: `cynefin-beta %%{x}%%:`,
`cynefin-beta%%{x}%% :`, and `cynefin-beta :` are rejected by every version that
counts, and `cynefin-beta %%{x}%%` with no colon is not changed (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: cynefin/header/directive-no-colon-space-kept] [test: a space before a
directive between the header and the colon of a cynefin diagram] [test: a space
before the colon after a directive of a cynefin diagram] [test: a space before
the colon of a cynefin diagram]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-directive]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-yaml]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/meeting-unselected-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-directive]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-yaml]

[corpus fixture: cynefin/semicolon-header-selected-parts]

[fixture: cynefin/hidden-boundaries/meeting-selected-gap-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-yaml]

[fixture: cynefin/hidden-boundaries/meeting-blank-line-directive]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-yaml]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-yaml]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-yaml]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-directive]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-yaml]

[fixture: cynefin/header/header-bare-inline]

[fixture: cynefin/header/header-colon-inline]

[fixture: cynefin/header/header-bare-empty]

[fixture: cynefin/header/header-colon-empty]

[fixture: cynefin/header/header-title]

[fixture: cynefin/header/header-global-colon]

Input (escaped): `"  cynefin-beta complex \"Header\""`.

Output
([header/header-bare-inline-output.mmd](../tests/fixtures/cynefin/header/header-bare-inline-output.mmd)):

```mmd
cynefin-beta
  complex
    "Header"
```

### Indentation

Use one configured step for body statements.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts body statements
one level deeper than the header and domain items one level deeper than their
domain line, as Prettier prints the lines inside a block. Columns do not define
parents: the authored item lists do. tabWidth zero adds no spaces; useTabs adds
one tab per step even at width zero. Other value continuations and protected
interiors retain their written columns. A statement written on the line of the
header that goes to a line of its own takes that step also where it runs over
several lines: for `cynefin-beta:complex "A"` followed by the line
`"B" %%{!x}%%`, `complex` is indented one step.

[fixture: cynefin/indentation/statement-over-lines-after-header]

[fixture: cynefin/indentation/indent-two]

[fixture: cynefin/indentation/indent-four]

[fixture: cynefin/indentation/indent-zero]

[fixture: cynefin/indentation/indent-tabs]

[fixture: cynefin/indentation/indent-zero-tabs]

Input (escaped): `"cynefin-beta\ncomplex\n \"Indent\"\nclear-->chaotic"`.

Output
([indentation/indent-two-output.mmd](../tests/fixtures/cynefin/indentation/indent-two-output.mmd)):

```mmd
cynefin-beta
  complex
    "Indent"
  clear --> chaotic
```

### Domains and items

Put the domain word on its own line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives each item a
line of its own, one level deeper than its domain line, as Prettier prints the
lines inside a block. The grammar requires no EOL between a domain and its
items, adjacent strings or adjacent domains, so splitting these units keeps the
Db. Keep empty strings, repeated items and multiline strings. An empty string
and each occurrence of a repeated item stay because deleting an occurrence
changes the drawing. Removing an empty item or a duplicate changes the drawing.
Comments, directives, blanks and hidden forms between items leave the sequence
open. A hidden form there stands as under
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands), and
protected lines take precedence; add no closing delimiter. The Cynefin grammar
has no braces around a domain, and mermaid.js rejects braces used as domain
delimiters, so no closing delimiter is added.

[corpus fixture: cynefin/gram-domain-braces]

[corpus fixture: cynefin/db-empty-texts] [corpus fixture:
cynefin/gram-item-duplicates]

On a kept semicolon line, keep the domain word with its first item too. Moving
only the items could make the next formatting split them again.

[fixture: cynefin/semicolons/match-before-item-separator]

[fixture: cynefin/domains-and-items/open-body]

[fixture: cynefin/domains-and-items/open-empty-body]

[fixture: cynefin/domains-and-items/items-adjacent]

[fixture: cynefin/domains-and-items/items-same-line]

[fixture: cynefin/domains-and-items/items-glued-domains]

[fixture: cynefin/domains-and-items/items-empty-strings]

[fixture: cynefin/domains-and-items/items-physical-string-line]

[fixture: cynefin/domains-and-items/items-comment-sequence]

[fixture: cynefin/domains-and-items/items-directive-sequence]

[fixture: cynefin/domains-and-items/items-blank-sequence]

[corpus fixture: cynefin/gram-adjacent-items]

[corpus fixture: cynefin/gram-inline-items]

[corpus fixture: cynefin/gram-items-empty-description-redeclare]

Input (escaped): `"cynefin-beta\ncomplex\"Alpha\"'Beta'clear\"Gamma'\""`.

Output
([domains-and-items/open-body-output.mmd](../tests/fixtures/cynefin/domains-and-items/open-body-output.mmd)):

```mmd
cynefin-beta
  complex
    "Alpha"
    "Beta"
  clear
    "Gamma'"
```

### Component spacing

Separate ordinary domain/item components that remain on one line by one space. A
global directive within a printed line is placed as under
[Global directives](#global-directives), and so are split gaps. A hidden form
between a domain and an item of a line without a `;` stands on a line of its own
too (see
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands)).
Hidden closing padding retains its protected text. Where a space would make
mermaid.js read a `;` it ignores, see [Semicolons](#semicolons).

[fixture: cynefin/component-spacing/domain-hidden-contact]

[fixture: cynefin/component-spacing/domain-global-contact]

[fixture: cynefin/semicolons/semi-selected-outside-string]

[fixture: cynefin/semicolons/cross-domain-suffix]

Input (escaped): `"cynefin-beta\ncomplex%%{!domain-gap}%% \"ContactHidden\""`.

Output
([component-spacing/domain-hidden-contact-output.mmd](../tests/fixtures/cynefin/component-spacing/domain-hidden-contact-output.mmd)):

```mmd
cynefin-beta
  complex
    %%{!domain-gap}%%
    "ContactHidden"
```

### Statements one per line

Print ordinary domains, transitions and common statements in source order on
separate lines; add no semicolon, as the other diagram types do. Ordinary
statements stand on separate lines in
[flowchart](./flowchart.md#statements-one-per-line) and
[Venn](./venn.md#statements-one-per-line) diagrams;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
ordinary domains, transitions and common statements the same line separation.
Cynefin has no grammatical semicolon, and mermaid.js rejects a semicolon after
an ordinary domain, so no semicolon is added. A line that holds a `;`, such as
one in a string, is broken between its statements like any other, except where
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) keeps them
together. Transitions and common statements need visible EOL. A title containing
apparent domain syntax remains one value, and an empty description block remains
a statement that ends an item sequence. Swapping two transition statements or
two `title` assignments changes the drawing. Swapping two `accTitle` lines, two
`accDescr` lines, or two `accDescr` blocks changes the accessible text.

[corpus fixture: cynefin/tail-domain-semicolon]

[fixture: cynefin/statements-one-per-line/statement-boundaries]

[fixture: cynefin/statements-one-per-line/domain-before-title]

[fixture: cynefin/statements-one-per-line/common-apparent-domain]

[fixture: cynefin/statements-one-per-line/empty-description-redeclare]

[fixture: cynefin/statements-one-per-line/semicolon-line-broken]

Input (escaped):
`"cynefin-beta\ncomplex\"Left\"clear\"Right\"chaotic-->clear\nconfusion\"End\""`.

Output
([statements-one-per-line/statement-boundaries-output.mmd](../tests/fixtures/cynefin/statements-one-per-line/statement-boundaries-output.mmd)):

```mmd
cynefin-beta
  complex
    "Left"
  clear
    "Right"
  chaotic --> clear
  confusion
    "End"
```

### Arrow spacing

Use from --> to with one ordinary space on each side of the whole arrow,
distinguishing it from the fixed endpoint words. The arrow stands between two
domain names, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
treats it as a mark between two things and prints one space for spaces and tabs
on each side. Never split the arrow or wrap its components. A directive beside
the arrow is placed as under [Directives](./flowchart.md#directives), and a
hidden form there has one space before it too, as the directive in its place
has: `chaotic -->%%{!x}%% confusion` is printed
`chaotic --> %%{!x}%% confusion`. A run of spaces and tabs after a hidden form
is one space, as in `chaotic --> %%{!x}%% confusion`. A gap after a hidden form
stays where the form would touch what follows it: every version that counts
rejects a hidden form that touches the domain after the arrow, as in
`chaotic --> %%{!x}%%confusion`, and draws otherwise where one touches the
arrow, as in `chaotic %%{!x}%%--> confusion` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: cynefin/hidden-forms/hidden-unlabelled-gaps] [fixture:
cynefin/hidden-forms/hidden-gap-run]

[fixture: cynefin/arrow-spacing/arrow-bare] [fixture:
arrow-spacing/directive-beside-arrow]

[fixture: cynefin/arrow-spacing/arrow-label]

[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]

[fixture: cynefin/global-directives/global-component-gaps]

Input (escaped): `"cynefin-beta\ncomplex-->clear"`.

Output
([arrow-spacing/arrow-bare-output.mmd](../tests/fixtures/cynefin/arrow-spacing/arrow-bare-output.mmd)):

```mmd
cynefin-beta
  complex --> clear
```

### Label colon

Use to : "label" with one ordinary space before and after the colon, separating
the label from its endpoint. The label belongs to the transition and not to its
endpoint, so the examples in the documentation of mermaid.js decide the
whitespace before the colon (step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)): all 4 that
write a space after the colon write a space before it (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
Retain an absent label, an empty quoted label and a whitespace-only label as
distinct authored forms. An empty quoted label is a text with nothing in it,
which is printed as
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
says, and no rule adds a label where there is none. A whitespace-only transition
label stays because removing its space changes the SVG; empty and absent labels
stay as written. A hidden form beside the colon has one space before it, as a
directive in its place has, so that the form is not read as a part of the domain
name or of the colon: `confusion%%{!x}%% : "x"` is printed
`confusion %%{!x}%% : "x"`, and `confusion :%%{!x}%% "x"` is printed
`confusion : %%{!x}%% "x"`. Every version that counts draws the label otherwise
where the colon touches a hidden form before it, as in
`chaotic --> confusion %%{!x}%%: "x"`, and rejects a hidden form that touches
the label after it, as in `chaotic --> confusion : %%{!x}%%"x"`. A directive
beside the label colon is placed as under
[Directives](./flowchart.md#directives), so a space separates the endpoint name
from a directive after it instead of joining them as `clear%%{wrap}%%`.

[corpus fixture: cynefin/db-empty-texts] [fixture:
label-colon/directive-beside-colon]

[fixture: cynefin/label-colon/colon-hidden-form-gap-kept]

[fixture: cynefin/label-colon/colon-tabs]

[fixture: cynefin/label-colon/colon-empty-double]

[fixture: cynefin/label-colon/colon-empty-single]

[fixture: cynefin/label-colon/colon-space-label]

[fixture: cynefin/arrow-spacing/arrow-bare]

[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]

[fixture: cynefin/global-directives/global-component-gaps]

Input (escaped): `"cynefin-beta\nchaotic --> confusion\t:\t\t'ColonTabs'"`.

Output
([label-colon/colon-tabs-output.mmd](../tests/fixtures/cynefin/label-colon/colon-tabs-output.mmd)):

```mmd
cynefin-beta
  chaotic --> confusion : "ColonTabs"
```

### Strings

Print item and transition-label StringLiteral source spans unchanged, including
escapes, empty values, HTML/entities and native-looking text, except that a run
of spaces and tabs inside an item is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same))
and a string between `'` is printed between `"`, unless its text holds a `'`, a
`"`, a line break, U+2028, U+2029, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. A string also stays between `'` where mermaid.js
would read the added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Trimming or
decoding escapes can change the value. A run of spaces and tabs inside the label
of a transition is printed as one space too.

[fixture: cynefin/strings/strings-quotes]

[fixture: cynefin/strings/transition-label-spaces-collapsed]

[fixture: cynefin/strings/transition-label-tabs-collapsed]

[fixture: cynefin/strings/transition-label-runs-css-kept]

[fixture: cynefin/strings/single-quote-sensitive-kept]

[fixture: cynefin/strings/strings-padding]

[fixture: cynefin/strings/strings-known-escapes]

[corpus fixture: cynefin/lex-string-unknown-single]

[fixture: cynefin/strings/strings-quote-backslash]

[fixture: cynefin/strings/strings-number-looking]

[fixture: cynefin/strings/strings-hidden-looking]

[fixture: cynefin/strings/strings-global-in-value]

[fixture: cynefin/strings/strings-html-entity-accepted]

[fixture: cynefin/strings/strings-transition-escapes]

Input (escaped):
`"cynefin-beta\ncomplex 'Single' \"Double\" 'opposite \" quote' \"opposite ' quote\""`.

Options: `{"singleQuote": true}`.

Output
([strings/strings-quotes-output.mmd](../tests/fixtures/cynefin/strings/strings-quotes-output.mmd)):

```mmd
cynefin-beta
  complex
    "Single"
    "Double"
    'opposite " quote'
    "opposite ' quote"
```

### Empty domains

Keep a word-only empty domain as its own line. It can replace an earlier
declaration with an empty list, so deleting it can change the drawing even when
a standalone empty domain draws nothing. Ordinary declarations and statements
stand on separate lines in [Venn](./venn.md#statements-one-per-line) and
[flowchart](./flowchart.md#statements-one-per-line) diagrams;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a word-only empty domain its own line too. Add neither braces nor an item.

[fixture: cynefin/empty-domains/empty-domain-alone]

[fixture: cynefin/empty-domains/empty-domain-chain]

[fixture: cynefin/empty-domains/empty-domain-last-reset]

Input (escaped): `"cynefin-beta\ncomplicated"`.

Output
([empty-domains/empty-domain-alone-output.mmd](../tests/fixtures/cynefin/empty-domains/empty-domain-alone-output.mmd)):

```mmd
cynefin-beta
  complicated
```

### Redeclarations

Keep every domain block and item in source order, including duplicate items and
all confusion items. A later declaration replaces its predecessor; reordering
repeated domain blocks changes the drawing. For each authored item, mermaid.js
records an entry in an ordered list, including confusion items beyond the
displayed subset. Reordering items, removing duplicates or truncating confusion
items changes the drawing, so item order and all these occurrences stay.

[corpus fixture: cynefin/db-all-fields] [corpus fixture:
cynefin/gram-item-duplicates]

[fixture: cynefin/redeclarations/domain-repeat-order]

[fixture: cynefin/redeclarations/items-duplicates]

[fixture: cynefin/redeclarations/confusion-overflow]

Input (escaped):
`"cynefin-beta\nclear \"Earlier\"\ncomplex \"Partner\"\nclear \"Final\""`.

Output
([redeclarations/domain-repeat-order-output.mmd](../tests/fixtures/cynefin/redeclarations/domain-repeat-order-output.mmd)):

```mmd
cynefin-beta
  clear
    "Earlier"
  complex
    "Partner"
  clear
    "Final"
```

### Transition occurrences

Keep all authored transitions, including self transitions, duplicates,
undeclared endpoints and empty labels. Self transitions may be absent from the
Db, but they are kept. Removing duplicates or trimming whitespace-only labels
can change the reading.

[fixture: cynefin/transition-occurrences/transition-occurrences]

Input (escaped):
`"cynefin-beta\ncomplex-->clear:'First'\ncomplex-->clear:'Second'\ncomplex-->complex:'Self'\nclear-->clear\nconfusion-->chaotic:\"\""`.

Output
([transition-occurrences/transition-occurrences-output.mmd](../tests/fixtures/cynefin/transition-occurrences/transition-occurrences-output.mmd)):

```mmd
cynefin-beta
  complex --> clear : "First"
  complex --> clear : "Second"
  complex --> complex : "Self"
  clear --> clear
  confusion --> chaotic : ""
```

### Title

Use the shared common-line layout: trim ordinary outer common whitespace, insert
one space before a nonempty value and retain its internal text, except that a
run of spaces and tabs inside it is printed as one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `title` and a nonempty value, as Prettier prints
`return  x` as `return x;`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes the spaces
and tabs at the end of the title line. Empty or whitespace-only values print as
bare title and never take text from the next line. A title without a value ends
at the keyword because
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes the spaces
and tabs at the line end. mermaid.js reads statement-looking text on the title
line as title text, so the following statement stays on its own line rather than
becoming part of an empty title. This chooses a Db-equal edge without
interpreting quotes as string delimiters. Preserve empty resets and trivia
contact. Where only directives follow the text of a title, they are printed with
one space before each that has spaces or tabs before it, and the spaces and tabs
after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[corpus fixture: cynefin/gram-title-inline-domain]

[fixture: title/title-directives-end-blanks-dropped]

A single separator space/tab is outside the range of a null title. A `;` that
the line rule ignores before the first character of the value is a gap item
whether one whitespace character or more comes before it: `title  ;T` and
`title ;T` are printed alike.

[fixture: cynefin/semicolons/ignored-semicolon-title-value-second-space]
[fixture: cynefin/title/title-edges]

[fixture: cynefin/title/title-no-value]

[fixture: cynefin/title/title-whitespace-only]

[fixture: cynefin/title/title-quotes]

[fixture: cynefin/title/title-unmatched-quote]

[fixture: cynefin/title/title-empty-comment-global]

[fixture: cynefin/title/null-comment]

[fixture: cynefin/title/null-directive]

[corpus fixture: cynefin/common-title-comment-only]

[corpus fixture: cynefin/common-title-directive-only]

[corpus fixture: cynefin/lex-title-one-space]

[corpus fixture: cynefin/lex-title-one-tab]

Input (escaped): `"cynefin-beta\ntitle\t  Title  inside\t\ttext  "`.

Output
([title/title-edges-output.mmd](../tests/fixtures/cynefin/title/title-edges-output.mmd)):

```mmd
cynefin-beta
  title Title inside text
```

### Accessibility lines

Use shared accTitle: value and accDescr: value layouts, attaching the colon and
adding one space before a nonempty value. Empty assignments end at the colon and
never join the next line. An empty accessibility assignment ends at its colon
because [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes the
spaces and tabs at the line end. mermaid.js reads text after that colon on the
same line as the accessibility value, so the following statement stays on a
separate line to preserve the empty reset and the statement. Trim ordinary outer
whitespace, retain internal text and trivia contact, and keep braces after a
colon as line-value text. A run of spaces and tabs inside an `accDescr:` or
`accTitle:` value is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but a tab that stands alone in an `accTitle:` value stays, since the tooltip
shows it.

[fixture: cynefin/accessibility-lines/acc-title-single-tab-kept]

These compact common forms do not reinterpret authored values. The accessibility
colon assigns the diagram its single title or description value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints it as a key
colon for spaces and tabs, with one space before a nonempty value and no spaces
or tabs at the line end. Braces after the colon remain value text: mermaid.js
reads `accDescr: {A}` as `{A}`, whereas `accDescr {A}` has the description `A`.
Where only directives follow the text of the value, they are printed with one
space before each that has spaces or tabs before it, and the spaces and tabs
after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[corpus fixture: cynefin/common-colon-block-priority]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
cynefin/accessibility-lines/accessibility-padding]

[fixture: cynefin/accessibility-lines/accessibility-empty]

[fixture: cynefin/accessibility-lines/accessibility-whitespace-only]

[fixture: cynefin/accessibility-lines/accessibility-line-braces]

[fixture: cynefin/accessibility-lines/accessibility-quotes]

[fixture: cynefin/accessibility-lines/accessibility-trivia]

Input (escaped):
`"cynefin-beta\naccTitle \t:  Access  Title \t\naccDescr\t:  Access\t\tDescription  "`.

Output
([accessibility-lines/accessibility-padding-output.mmd](../tests/fixtures/cynefin/accessibility-lines/accessibility-padding-output.mmd)):

```mmd
cynefin-beta
  accTitle: Access Title
  accDescr: Access Description
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
Whitespace-only interiors become `{}`. Prettier leaves no whitespace inside
empty braces, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
prints description interiors of only spaces and tabs as `{}`. For blocks that
keep their braces, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs between the keyword and the opening brace,
as Prettier prints `class A{}` as `class A {}`. Join plain opener whitespace, as
Prettier prints `class A`, a line break, and `{}` as `class A {}` too. A
separate `}` aligns with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). Ordinary description body and standalone comment lines align one
level inside it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this level: mermaid.js reads these lines without their indentation, so
they are lines inside a block, one level deeper than the line that opens it.
Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
empty lines among the lines of text, as it does for the statements of a block: a
run of them is one empty line, and none stands at the start or at the end of the
block, as Prettier prints the statements of a function body. Every whitespace
character at the end of a line of text is dropped but U+2028 and U+2029, since
the figure of every version that counts is the same without them (see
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
that a comment line after a kept U+2028 or U+2029 joins to the line before it
keeps the whitespace at its end, except where only whitespace follows up to a
`}` on a line of its own (see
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
none did. A block description's line breaks form part of its value in
mermaid.js. The spaces and tabs at the end of the last line of text are dropped
where the closer stands on a line of its own and printed as one space where the
closer follows on that same line. Directives and shared removed comment regions
keep their complete source. A directive that touches both braces of an empty
block stays touching them. That is the form that rule 1 gives a comment alone in
braces, as Prettier prints `x = { /*c*/ };` as `x = {/*c*/};` (see
[The whitespace beside a mark](./printed-form.md#1-the-whitespace-beside-a-mark)).
The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. Comments/directives inside empty blocks retain their shared layout. A
block that holds a directive keeps it, as Prettier keeps a comment inside
braces: `accDescr {%%{wrap}%%}` is not printed `accDescr {}`. Native-looking
text inside a value remains value text.

[test: accessibility blocks: cynefin runs before an ignored semicolon that text
follows] [test: accessibility blocks: cynefin runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: cynefin runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
cynefin no-break space before a comment line is left out] [test: accessibility
blocks: cynefin no-break space before a directive line after text is left out]
[test: accessibility blocks: cynefin no-break space in a block printed with the
colon is left out] [test: accessibility blocks: cynefin no-break space on the
line of the brace before a comment line] [fixture:
cynefin/description-blocks/block-run-before-ignored-semicolon] [fixture:
cynefin/description-blocks/brace-on-a-later-line] [fixture:
description-blocks/blank-line-run-collapsed] [fixture:
description-blocks/blank-lines-at-the-start-dropped] [fixture:
description-blocks/blank-lines-at-the-end-dropped] [fixture:
cynefin/description-blocks/directive-star-interior-moved] [fixture:
cynefin/description-blocks/description-directive-only] [test: accessibility
blocks: cynefin line joined by a comment line keeps its spaces] [test:
accessibility blocks: cynefin line joined by a comment line before the brace]

[corpus fixture: cynefin/line-block-values]

[fixture: cynefin/description-blocks/description-empty] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: cynefin no-break-space-at-line-ends] [test: accessibility blocks:
cynefin line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: cynefin line-separator-after-the-opening-brace] [test: accessibility
blocks: cynefin no-break-space-before-brace-one-space] [test: accessibility
blocks: cynefin whitespace-before-line-separators-kept] [test: accessibility
blocks: cynefin whitespace-at-the-end-of-the-text]

[fixture: cynefin/description-blocks/description-touching]

[fixture: cynefin/description-blocks/description-spaced-edges]

[fixture: cynefin/description-blocks/description-plain-opener-newline] [fixture:
cynefin/description-blocks/description-plain-opener-newline-block-kept]

[fixture: cynefin/description-blocks/description-multiline-columns]

[fixture: cynefin/description-blocks/description-comment-only]

[fixture: cynefin/description-blocks/description-directive-only]

[fixture: cynefin/description-blocks/description-opener-comment]

[test: cynefin/description-blocks/description-unicode-empty]

[fixture: cynefin/description-blocks/description-native-looking-text]

[fixture: cynefin/description-blocks/opener-directive]

Input (escaped): `"cynefin-beta\naccDescr { \t\n \n}\nclear \"AfterEmpty\""`.

Output
([description-blocks/description-empty-output.mmd](../tests/fixtures/cynefin/description-blocks/description-empty-output.mmd)):

```mmd
cynefin-beta
  accDescr {}
  clear
    "AfterEmpty"
```

### Hidden forms

Print every CynefinIgnoredText once from its source span at its AST owner:
retained prefix, body, domain-name suffix, item prefix/suffix, transition named
gap or common suffix. Its value omits common removals. The spaces and tabs at
the end of the line that opens a hidden `---` block are left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Opening lines align with their containing body; interiors and closers keep their
columns. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both:
the line that opens a hidden form stands at the level of the lines around it, as
every line inside a block does, whatever it holds, and its later lines keep
their columns, as Prettier keeps the later lines of a block comment as written
where they do not all, the line of the closing mark included, start with `*` (in
a block, `    /* x` and `  y */` are printed `  /* x` and `  y */`). A directive
whose lines all start with `*` is the exception: its lines move as
[Directives](./flowchart.md#directives) says. Item-leading forms and the
following label align at item depth after retained LF. Keep whole matches, later
qualifying closers, separate matches and fallback comments.

[fixture: cynefin/hidden-forms/hidden-domain-name]

[fixture: cynefin/hidden-forms/hidden-domain-empty]

[fixture: cynefin/hidden-forms/hidden-item-leading]

[fixture: cynefin/hidden-forms/hidden-item-trailing]

[fixture: cynefin/hidden-forms/hidden-body-after-domain]

[fixture: cynefin/hidden-forms/hidden-body-star-interior-moved]

[fixture: cynefin/hidden-forms/hidden-body-after-last-item]

[fixture: cynefin/hidden-forms/hidden-between-items]

[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]

[fixture: cynefin/hidden-forms/hidden-unlabelled-gaps]

[fixture: cynefin/hidden-forms/hidden-title-owner]

[fixture: cynefin/hidden-forms/hidden-acctitle-owner]

[fixture: cynefin/hidden-forms/hidden-descr-owner]

[fixture: cynefin/hidden-forms/hidden-block-owner]

[fixture: cynefin/hidden-forms/hidden-post-common-body]

[fixture: cynefin/hidden-forms/hidden-yaml-three-fences]

[fixture: cynefin/hidden-forms/hidden-yaml-two-matches]

[fixture: cynefin/hidden-forms/hidden-directive-later-closer]

[fixture: cynefin/hidden-forms/hidden-common-cut-source]

[fixture: cynefin/hidden-forms/hidden-native-fallback-comment]

[fixture: cynefin/hidden-forms/hidden-adjacent-one-match]

[fixture: cynefin/hidden-forms/leading-two-forms]

[fixture: cynefin/hidden-forms/hidden-item-after-closer-tab]

[corpus fixture: cynefin/hidden-domain-item-members]

[corpus fixture: cynefin/hidden-all-unit-gaps]

Input (escaped): `"cynefin-beta\ncomplex%%{!name-owner}%%\n\"NameChild\""`.

Output
([hidden-forms/hidden-domain-name-output.mmd](../tests/fixtures/cynefin/hidden-forms/hidden-domain-name-output.mmd)):

```mmd
cynefin-beta
  complex %%{!name-owner}%%
    "NameChild"
```

[fixture: cynefin/hidden-forms/review-hidden-following-pair]

[fixture: cynefin/hidden-forms/cynefin-domain-name-hidden-edge]

[fixture: cynefin/hidden-forms/cynefin-item-leading-hidden-edge]

[fixture: cynefin/hidden-forms/cynefin-item-suffix-hidden-edge]

[fixture: cynefin/hidden-forms/cynefin-hidden-yaml-opening-edge]

### Hidden boundaries

Use shared hidden-gap and block rules for consumed LF outside node ranges,
inline contact and closer space/tab, including EOF. Transitions and common
statements require a spare visible LF after a suffix that consumes LF; closer
padding can leave LF visible instead: without it, every version of mermaid.js
that counts rejects a statement on the next line, also with comment lines
between (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This is one of the places where mermaid.js decides against the whitespace of
rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
Where an empty line or a directive line stands before the next statement, and at
the end of the text, no version that counts needs the padding (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
and it is left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Domains and items need no visible EOL, so the padding after their hidden forms
is left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Only the header’s own hidden forms use its ordinary edge-break exception; a
first statement’s suffix remains its suffix, also where the statement stays on
the header line. Preserve multiple suffixes and body forms after visible EOL.

[fixture:
cynefin/hidden-boundaries/boundary-suffix-directive-space-comment-line]
[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space-empty-line]
[fixture:
cynefin/hidden-boundaries/boundary-suffix-directive-space-directive-line]

Use the same kept-line decision for the header, domain openings and item gaps,
including native DIRECTIVE and YAML at an item's suffix. Keep every opening on
that line with its children; moving only the children could remove the header's
protection and change the next formatting. This preserves line placement without
changing which node owns the form.

Print each semicolon-protected stretch once, even when a native suffix keeps the
same line. Retain that suffix at its owner; duplicating an item before it
changes the drawing.

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-without-hidden]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-directive]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-yaml]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-yaml]

[fixture: cynefin/hidden-boundaries/meeting-unselected-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-directive]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-yaml]

[corpus fixture: cynefin/semicolon-header-selected-parts]

[fixture: cynefin/hidden-boundaries/meeting-selected-gap-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-yaml]

[fixture: cynefin/hidden-boundaries/meeting-blank-line-directive]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-yaml]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-yaml]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-directive]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-yaml]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-directive]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-yaml]

Input (escaped): `"cynefin-beta complex \"A\" %%{{x}}%%\n"`.

Output
([hidden-boundaries/header-inline-domain-item-directive-output.mmd](../tests/fixtures/cynefin/hidden-boundaries/header-inline-domain-item-directive-output.mmd)):

```mmd
cynefin-beta
  complex
    "A" %%{{x}}%%
```

[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-spare]

[fixture: cynefin/hidden-boundaries/boundary-suffix-yaml-spare]

[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space]

[fixture: cynefin/hidden-boundaries/boundary-suffix-yaml-tab]

[fixture: cynefin/hidden-boundaries/boundary-before-arrow-consumed]

[fixture: cynefin/hidden-boundaries/boundary-header-inline]

[fixture: cynefin/hidden-boundaries/boundary-header-consumed]

[fixture: cynefin/hidden-boundaries/boundary-header-body-suffix]

[fixture: cynefin/hidden-boundaries/boundary-after-visible-eol]

[fixture: cynefin/hidden-boundaries/boundary-multiple-suffix]

[fixture: cynefin/hidden-boundaries/boundary-eof-padding]

[fixture: cynefin/hidden-boundaries/boundary-eof-yaml]

[fixture: cynefin/hidden-boundaries/boundary-header-yaml]

[fixture: cynefin/hidden-forms/hidden-domain-name]

[fixture: cynefin/hidden-forms/hidden-item-trailing]

Input (escaped):
`"cynefin-beta\ncomplex-->clear%%{!spare}%%\n\nchaotic \"Spare\""`.

Output
([hidden-boundaries/boundary-suffix-directive-spare-output.mmd](../tests/fixtures/cynefin/hidden-boundaries/boundary-suffix-directive-spare-output.mmd)):

```mmd
cynefin-beta
  complex --> clear %%{!spare}%%

  chaotic
    "Spare"
```

### Retained prefix

When textBeforeHeader is nonempty, use the shared keepsPrefix rule to retain the
prefix through the header keyword, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives. Preserve the leading LF before a `---` line, passed trivia, second-scan
directives and real/retained YAML order (the interior of a directive stays as
written, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives),
with the leading LF before ignored YAML kept under
[the rule for versions that count](./printed-form.md#the-versions-of-mermaidjs-that-count),
which keeps a form when a counting version reads or draws its alternative
differently. Cleaning that prefix can promote ignored YAML to effective
frontmatter, changing the title, configuration or acceptance in every version of
mermaid.js that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: cynefin/retained-prefix/prefix-retained-yaml]

[fixture: cynefin/retained-prefix/prefix-leading-lf]

[fixture: cynefin/retained-prefix/prefix-real-and-retained]

[fixture: cynefin/retained-prefix/prefix-secondscan]

[fixture: cynefin/retained-prefix/prefix-passed-bare-ascii]

Input (escaped):
`"%% ordinary prefix\n---\ntitle: RetainedOnly\nconfig: [\n---\ncynefin-beta\ncomplex \"PrefixItem\""`.

Output
([retained-prefix/prefix-retained-yaml-output.mmd](../tests/fixtures/cynefin/retained-prefix/prefix-retained-yaml-output.mmd)):

```mmd
%% ordinary prefix
---
title: RetainedOnly
config: [
---
cynefin-beta
  complex
    "PrefixItem"
```

### Global directives

Keep Root directive source and order. The interior of a directive stays as
written under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark):
Prettier prints the interior of a block comment as written, except where the
interior has several lines and every line after the first, the line of the
closing mark included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says. Within a printed line, place a
directive as under [Directives](./flowchart.md#directives). A closed directive
that stands on one line between the header and a statement, or between two
statements, is printed on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `cynefin-beta %%{wrap}%% clear`, `%%{wrap}%%` is printed on a line between
`cynefin-beta` and `clear`. A directive that is not closed, or that stands with
a comment, moves with the following unit: its right boundary stays touching or
separated, while its left contact is broken. Ordinary standalone lines align
with their body, including item depth between items. Ordinary standalone
directives stand at the depth of their surrounding body, including the
additional body level between domain items.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. Multiline interiors and the content of
an unfinished directive remain written. Reordering directives or editing their
JSON can change the text that common removal joins; native hidden directives
remain separate forms.

[fixture: cynefin/global-directives/header-to-body] [fixture:
cynefin/global-directives/directive-star-interior-moved]

[fixture: cynefin/global-directives/global-component-gaps]

[fixture: cynefin/global-directives/global-separated-components]

[fixture: cynefin/global-directives/global-title-separator]

[fixture: cynefin/global-directives/global-native-fences]

[fixture: cynefin/global-directives/global-standalone]

[fixture: cynefin/global-directives/global-multiline]

[fixture: cynefin/global-directives/global-eof-free-text]

[fixture: cynefin/global-directives/between-items-contact]

Input (escaped):
`"cynefin-beta\ncomplex%%{wrap}%%-->%%{wrap}%%clear%%{wrap}%%:%%{wrap}%%'GlobalLabel'"`.

Output
([global-directives/global-component-gaps-output.mmd](../tests/fixtures/cynefin/global-directives/global-component-gaps-output.mmd)):

```mmd
cynefin-beta
  complex %%{wrap}%% --> %%{wrap}%% clear %%{wrap}%% : %%{wrap}%% "GlobalLabel"
```

### Comments

Align ordinary standalone comments with their body, item comments at item depth
and prefix comments at column one.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. Inline comments keep their line, and a
run of spaces and tabs before one becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. The first column reads better
than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`. Keep marks and contents; spaces
and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Native
comments end at CR/LF, with LS/PS as content. Shared comment-region joins retain
interior columns, aligning only the first printed line; moving them can change
ownership.

[fixture: cynefin/comments/comment-prefix]

[fixture: cynefin/comments/comment-domain-header]

[fixture: cynefin/comments/comment-touching-item] [fixture:
cynefin/comments/comment-touching-directive-after-unclosed-directive]

[fixture: cynefin/comments/comment-separated-item] [fixture:
cynefin/comments/inline-gap-run-before-comment]

A comment that touches the text after a directive that is not closed, on the
same printed line and with no closed directive between the two, belongs to that
directive, so it stays touching, as in `%%{x y title a }%% b`;
`%%{x y%%{a}%% title a }%% b` is printed `%%{x y%%{a}%% title a } %% b`. Where
the text goes to the next line without the directive, the comment gets its
space: `cynefin-beta%%{x y:title a }%% b` is printed `cynefin-beta%%{x y:`, then
`title a } %% b` on the next line, and of `complex "a%%{x y" "b"%% c`, the last
line is `"b" %% c`.

[fixture:
cynefin/comments/comment-after-unclosed-directive-of-its-line-touching]
[fixture:
cynefin/comments/comment-after-a-closed-directive-after-an-unclosed-one-spaced]
[fixture:
cynefin/header/comment-after-statement-after-unclosed-directive-spaced]
[fixture:
cynefin/comments/comment-after-a-line-with-an-unclosed-directive-spaced]

[fixture: cynefin/comments/comment-standalone-body]

[fixture: cynefin/comments/comment-bare-triple]

[fixture: cynefin/comments/comment-inside-string]

[test: cynefin/comments/comment-unicode-join]

[test: cynefin/comments/comment-ls-native-content]

Input (escaped): `"%% PrefixComment\ncynefin-beta\nclear \"Commented\""`.

Output
([comments/comment-prefix-output.mmd](../tests/fixtures/cynefin/comments/comment-prefix-output.mmd)):

```mmd
%% PrefixComment
cynefin-beta
  clear
    "Commented"
```

### Blank lines

Keep at most one ordinary ASCII blank line between statements, items or trivia,
and remove document/body edge blanks. Whitespace-only lines become empty. This
avoids excess space. Prettier collapses ordinary blank-line runs to one empty
line and removes blank lines at block and text edges.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
to ordinary blank lines between statements, items or trivia and at document/body
edges. Values, descriptions, hidden/directive interiors, retained prefixes,
joining regions, semicolon protection and required hidden LF keep their own
rules. A directive whose lines after the first start with `*` is the exception:
the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: cynefin/blank-lines/blanks-between-items]

[fixture: cynefin/blank-lines/blanks-between-statements]

[fixture: cynefin/blank-lines/blanks-around-trivia]

[fixture: cynefin/blank-lines/blanks-hidden-excess]

Input (escaped):
`"cynefin-beta\n\ncomplex \"BlankStart\"\n\n \t\n\n\"BlankEnd\"\n\n\n"`.

Output
([blank-lines/blanks-between-items-output.mmd](../tests/fixtures/cynefin/blank-lines/blanks-between-items-output.mmd)):

```mmd
cynefin-beta
  complex
    "BlankStart"

    "BlankEnd"
```

### Trailing whitespace

Remove harmless exterior ASCII padding after the header, domain words, completed
items/transitions and description closers. Prettier leaves no spaces or tabs at
ordinary line ends, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes harmless
exterior spaces and tabs after completed structural units. Preserve value
continuations, directive/hidden interiors, required closer padding and protected
text; comments follow [Comments](#comments). Decide by owner: trimming every
physical line can change values or cause rejection. The spaces and tabs at the
end of a line inside a multiline quoted item stay as written. A directive whose
lines after the first start with `*` is the exception: the spaces at the start
of those lines change, as [Directives](./flowchart.md#directives) says. The line
that opens a hidden `---` block is the other: the spaces and tabs at its end are
removed (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: cynefin/trailing-whitespace/trailing-structure]

[fixture: cynefin/trailing-whitespace/trailing-string-value]

[fixture: cynefin/trailing-whitespace/trailing-comment]

[fixture: cynefin/trailing-whitespace/trailing-hidden-opener]

Input (escaped):
`"cynefin-beta \t\ncomplex \t\n\"StructuralTail\" \t\nclear-->chaotic \t\naccDescr {Done} \t"`.

Output
([trailing-whitespace/trailing-structure-output.mmd](../tests/fixtures/cynefin/trailing-whitespace/trailing-structure-output.mmd)):

```mmd
cynefin-beta
  complex
    "StructuralTail"
  clear --> chaotic
  accDescr: Done
```

### Semicolons

Keep every authored semicolon. A segment that holds a kept `;` is formatted as
anywhere else, except where formatting could change which `;` the line rule
ignores. The rule applies when a `:` after `style` or `classDef` reaches a `#`
without crossing whitespace and a `;` follows the `#` (see
[Semicolons](./flowchart.md#semicolons)). From the first `:` after either
keyword to the last `#` before the last kept `;`, gaps and padding within a
statement keep whether they hold whitespace, a run becoming one space, except a
gap after a match that no whitespace there can break: in
`complex "style:#x""#y;"`, a space is printed between the items. The rest of the
segment follows the ordinary rules of this diagram.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between the domain keyword and its items and between successive
items, as a keyword before what it takes and values that follow one another.
Text that no part of the layout holds stays as written. A statement over several
lines whose lines, joined with one space or with nothing, could change which `;`
the line rule ignores keeps the text of each segment, up to its last kept `;`,
as written; the domain-to-item gap outside that text follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), whose lines inside a
block stand one level deeper than its opening line, so the domain stands on its
own line and the item one level deeper; any other statement over several lines
is formatted like one on a single line.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted] [fixture: semicolons/semi-line-other-value]
[fixture: semicolons/protected-domain-and-item-gaps] [fixture:
semicolons/protected-multiline-domain-item-gap] [fixture:
semicolons/gap-after-complete-match]

When deciding whether to keep items together, disregard a `;` in a
[hidden form](#hidden-forms) only if the same form spans the same range with or
without it. The `;` must lie in the body, between `%%{` and `}%%` or between the
opening and closing lines of a YAML block. For example,
`complex   "style:""#x" %%{!note;}%%` is printed
`complex "style:" "#x" %%{!note;}%%`. In `%%;{!x}%%` and `%%{!x};%%`, the line
rule must remove the `;` to complete the opening or closing mark. A YAML block
also needs the rule to remove the `;` in `-;--` or `---;` on its opening line.
In `cynefin-beta:complex "style:""#x;"`, the `;` in the value keeps the items
together.

[fixture: semicolons/semicolon-in-dropped-text] [fixture:
semicolons/header-colon-before-semicolon-in-dropped-text] [fixture:
semicolons/semicolon-in-yaml-body] [fixture:
semicolons/semicolon-in-hidden-directive-opener] [fixture:
semicolons/semicolon-in-hidden-directive-closer] [fixture:
semicolons/semicolon-in-yaml-opening-dashes] [fixture:
semicolons/semicolon-after-yaml-opening-dashes] [fixture:
semicolons/header-colon-before-kept-items]

Where inserting a space between touching components would make mermaid.js read a
`;` it ignores, keep the components together. Items written on one line stay on
it. Only their indentation and quotes and a colon of the header change, and the
first item goes below the header, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says. In
`complex "style:"accDescr{# x %% y};` the `:` must reach the `#` even though
`%%` keeps the braces. A space before `accDescr` would make mermaid.js reject
the `;`, even with a directive after the closing brace. A space between the
items in `complex "classDef:""#x" accDescr{};` would do the same.

[fixture: semicolons/touching-items-with-single-quotes] [fixture:
description-blocks/percent-before-ignored-semicolon] [fixture:
description-blocks/directive-after-percent-block] [fixture:
description-blocks/touching-items-before-empty-block]

In `complex "style:"accDescr{# d; x}` a space before `accDescr` would change the
description from `# d x` to `# d; x`. A `;` before `%%` in the block can enter
the description too. In `complex "style:#a classDef:"accDescr{# x;};` the
`style` rule would still ignore the last `;`, but the `classDef` rule would let
the first one enter the description.

[fixture: description-blocks/ignored-semicolon-inside-text] [fixture:
description-blocks/ignored-semicolon-before-percent] [fixture:
description-blocks/ignored-semicolons-inside-and-after]

Even without a block, separating `"style:""#x;"` would change the second label.
Where the `;` stands between items or after the next domain's item, breaking the
match would make mermaid.js reject the line.

[fixture: semicolons/match-across-items] [fixture:
semicolons/match-before-item-separator] [fixture:
semicolons/match-across-domains]

When a space between two items on a later line of a domain statement would break
this match, keep the two items together. If they stand on the last line of the
statement, its line breaks and spacing also stay as written. Its lines take the
indentation of a domain's items, one level deeper than the domain line. For
example, `"style:""#line;"` at the first column below `complex` is indented
there, and `complex   "plain""next"` keeps its spacing. If more items follow on
a later line, the two items share a line with what follows them on their line.
The items on later lines follow [Domains and items](#domains-and-items). For
example, `"after"   "next"` splits across two lines. Where the last line of the
same statement holds one item with a `;`, or its items stay together under
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-), every later line
stays as written apart from its indentation: `"after"   "next"` before a last
line `"tail;"` is not split. The two items of a last line `"a" "b;"` are printed
on two lines, and the lines before it follow the rules above.

[fixture: semicolons/later-lines-before-second-semicolon] [fixture:
semicolons/later-line-with-second-semicolon] [fixture:
semicolons/touching-items-on-next-line] [fixture:
semicolons/touching-items-after-first-line] [fixture:
semicolons/touching-items-before-later-items] [fixture:
semicolons/touching-items-with-follower-before-later-items]

Print the space before `accDescr` where `"style:#x"` already holds the only
match or the only `;` is in a following comment. In
`complex "style:#x" "classDef:"accDescr{# before; after};`, the `classDef` match
needs the block to touch, so no space is printed. A directive touching both the
item and the block keeps that contact inside the match. Where the line is
formatted, spaces before the item still become one;
`complex    "style:"%%{wrap}%%accDescr{# d};` is kept as written, with its four
spaces.

[fixture: description-blocks/match-inside-item] [fixture:
description-blocks/semicolon-in-following-comment] [fixture:
description-blocks/directive-touching-block] [fixture:
description-blocks/spaces-before-item-touching-directive-kept] [fixture:
description-blocks/class-def-match-needs-contact]

The first protected line uses its body depth, including item depth; its content
remains written. The later lines of a statement that a `;` keeps as written are
indented as [A line that a `;` ends](./compatibility.md#a-line-that-a--ends)
says. Count segments as Mermaid reads them, including directives and
comment-region joins. Cynefin has no grammatical semicolon, so
verbatimStyleLines is false: ordinary style/classDef word lines still format.
Where another `;` stands on the line, deleting a selected semicolon changes the
drawing, since the line rule of mermaid.js then ignores the other one. Its
triggers stay in place: mermaid.js rejects the text where the trigger `style:#`
moves from one quoted item to the next.

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-without-hidden]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-directive]

[fixture: cynefin/semicolons/semi-selected-outside-string]

[fixture: cynefin/semicolons/semi-selected-before-arrow]

[fixture: cynefin/semicolons/semi-selected-string]

[fixture: cynefin/semicolons/semi-classdef]

[fixture: cynefin/semicolons/semi-nontrigger]

[fixture: cynefin/semicolons/semi-two-passes]

[fixture: cynefin/semicolons/semi-entity]

[fixture: cynefin/semicolons/semi-directive-rejoined]

[fixture: cynefin/semicolons/semi-plain-style-line-formats]

[fixture: cynefin/semicolons/semi-style-label-line-formats]

[fixture: cynefin/semicolons/semi-hidden-fence-cut]

[fixture: cynefin/semicolons/semi-line-other-value]

[fixture: cynefin/semicolons/semi-multiline-global-word]

[test: cynefin/semicolons/semi-ls-segment-owned]

[test: cynefin/semicolons/semi-ps-segment-owned]

[fixture: cynefin/semicolons/semi-item-body-indentation]

[fixture: cynefin/semicolons/last-item-protected]

[fixture: cynefin/semicolons/cross-domain-suffix]

Input (escaped): `"cynefin-beta\ncomplex \"style:#fixed\";\"SuffixItem\""`.

Output
([semicolons/semi-selected-outside-string-output.mmd](../tests/fixtures/cynefin/semicolons/semi-selected-outside-string-output.mmd)):

```mmd
cynefin-beta
  complex
    "style:#fixed";
    "SuffixItem"
```

[fixture: cynefin/semicolons/review-semicolon-following-pair]

[fixture: cynefin/semicolons/review-semicolon-following-pair-next-line]

[fixture: cynefin/semicolons/review-style-selected-inside-string]

[fixture: cynefin/semicolons/review-semicolon-intervening-item]

[fixture: cynefin/semicolons/review-selected-after-string]

[fixture: cynefin/semicolons/review-semicolon-two-domains]

[fixture: cynefin/semicolons/cynefin-item-line-protected-next-domain]

[fixture: cynefin/semicolons/cynefin-domain-end-before-transition]

Input (escaped): `"cynefin-beta\ncomplex \"a;\" clear \"b\" \"c\""`.

Output
([semicolons/review-semicolon-following-pair-output.mmd](../tests/fixtures/cynefin/semicolons/review-semicolon-following-pair-output.mmd)):

```mmd
cynefin-beta
  complex
    "a;"
  clear
    "b"
    "c"
```

A `;` that the line rule ignores between two statements stands against the token
before it, whatever whitespace was written before it. Where the line is broken
between the two statements, the `;` ends its line; where they stay on one line,
one space follows it, as the gap has one space. Whitespace right after the
keyword stays, as one space. After `%%{%%{wrap}%%init: {"label":"style:#x"}}%%`,
`cynefin-beta ;complex "A"` keeps its space: every version that counts rejects
`cynefin-beta; complex "A"`, where the `;` touches the keyword.

[fixture: semicolons/ignored-semicolon-space-before-attached] [fixture:
semicolons/ignored-semicolon-space-both-attached] [fixture:
semicolons/ignored-semicolon-space-after-kept] [fixture:
semicolons/ignored-semicolon-after-header-keyword-kept] [fixture:
semicolons/semi-selected-outside-string] [corpus fixture:
cynefin/semicolon-chaotic-parts]

### Multiline values

Do not wrap at printWidth, as a flowchart does not:
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the form that [Line wrapping](./flowchart.md#line-wrapping) decides under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form). Apart from
domain/item splitting, retain physical string contents and the lines of
transition labels, continuation columns and interior blanks. Description bodies
use the shared indentation above. Transition components stay on their written
lines: mermaid.js rejects a line break before the arrow. A separate `}` aligns
with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level).

[fixture: cynefin/description-blocks/brace-on-a-later-line]

[fixture: cynefin/multiline-values/long-line-unwrapped]

[fixture: cynefin/multiline-values/multiline-string-columns]

[fixture: cynefin/multiline-values/multiline-label-columns]

Input (escaped):
`"cynefin-beta\ncomplex-->clear:\"A deliberately long transition label that stays on its authored physical line\""`.

Options: `{"printWidth": 20}`.

Output
([multiline-values/long-line-unwrapped-output.mmd](../tests/fixtures/cynefin/multiline-values/long-line-unwrapped-output.mmd)):

```mmd
cynefin-beta
  complex --> clear : "A deliberately long transition label that stays on its authored physical line"
```

### Frontmatter yaml

Use shared guarded YAML formatting only for safe real frontmatter, choosing the
Db-equal YAML that Prettier prints. Keep malformed YAML, HTML hazards and bodies
whose formatting could create a fence under the shared guards. The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. YAML
nesting/block scalars use a positive minimum at tabWidth zero. Retained/native
YAML remains source text; preserve the empty title reset to the frontmatter
fallback.

[fixture: cynefin/frontmatter-yaml/frontmatter-safe-yaml]

[fixture: cynefin/frontmatter-yaml/frontmatter-indented-fence]

[fixture: cynefin/frontmatter-yaml/frontmatter-delimiter-padding]

[fixture: cynefin/frontmatter-yaml/frontmatter-html-guard]

[fixture: cynefin/frontmatter-yaml/frontmatter-zero-positive-indent]

[fixture: cynefin/frontmatter-yaml/frontmatter-title-reset]

[fixture: cynefin/frontmatter-yaml/frontmatter-opaque-invalid-config]

[corpus fixture: cynefin/config-fontfamily-keeps-title]

[corpus fixture: cynefin/div-invalid-keeps-config]

[fixture: cynefin/frontmatter-yaml/frontmatter-fence-guard]

[test: cynefin/specified-readings/divergence-opaque-yaml]

Input (escaped):
`"---\ntitle: 'SafeYaml'\nconfig: {cynefin: {width: 1000}}\n---\ncynefin-beta\nclear \"YamlBody\""`.

Output
([frontmatter-yaml/frontmatter-safe-yaml-output.mmd](../tests/fixtures/cynefin/frontmatter-yaml/frontmatter-safe-yaml-output.mmd)):

```mmd
---
title: "SafeYaml"
config: { cynefin: { width: 1000 } }
---
cynefin-beta
  clear
    "YamlBody"
```

### Line terminators and unicode

Use the shared host policy: read CR/CRLF as LF and print the configured LF, CRLF
or CR, including within values and hidden forms. LS/PS/NBSP/BOM retain their
lexical roles except shared common-value edge trimming and plain
description-opener whitespace. Generalizing them to padding can change values or
repair rejected input. A U+2028 inside a quoted name of a cynefin diagram stays
as written: leaving it out changes the drawing, and replacing it with a space
changes the name of the text in the accessibility tree, in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Prettier removes/restores a leading BOM; original frontmatter status and byte
identity are not guaranteed.

[test: cynefin/line-terminators-and-unicode/eol-bare-cr] [test: cynefin: a
U+2028 inside a quoted name]

[test: cynefin/line-terminators-and-unicode/eol-crlf-string]

[test: cynefin/line-terminators-and-unicode/eol-output-crlf-hidden]

[test: cynefin/line-terminators-and-unicode/eol-output-cr]

[test: cynefin/line-terminators-and-unicode/unicode-string-owned]

[test: cynefin/line-terminators-and-unicode/unicode-common-edge]

[test: cynefin/line-terminators-and-unicode/unicode-block-opener]

[test: cynefin/line-terminators-and-unicode/bom-leading-host]

[corpus fixture: cynefin/line-ls-gap]

[corpus fixture: cynefin/space-nbsp-body]

### Source order

Keep every domain, item, transition, common assignment and body hidden
occurrence in source order. Swapping two transition statements, two items in a
`complex` domain, or two `title` assignments changes the drawing. Swapping two
`accTitle` lines, two `accDescr` lines, or two `accDescr` blocks, an empty one
included, changes the accessible text. Empty common assignments remain resets.

[fixture: cynefin/source-order/source-interleaving]

[fixture: cynefin/source-order/source-common-empty-resets]

Input (escaped):
`"cynefin-beta\nclear \"EarlyClear\"\ntitle EarlyTitle\ncomplex-->clear:'EarlyMove'\ncomplex \"LaterComplex\"\naccTitle: Accessible\nclear \"FinalClear\"\ntitle FinalTitle"`.

Output
([source-order/source-interleaving-output.mmd](../tests/fixtures/cynefin/source-order/source-interleaving-output.mmd)):

```mmd
cynefin-beta
  clear
    "EarlyClear"
  title EarlyTitle
  complex --> clear : "EarlyMove"
  complex
    "LaterComplex"
  accTitle: Accessible
  clear
    "FinalClear"
  title FinalTitle
```

### Final newline

End ordinary accepted files with one configured newline, including empty
domains, final comments and closed hidden forms. Remove ordinary terminal blanks
for a consistent file ending. Prettier ends ordinary text with one line break
and no terminal blank line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives ordinary
accepted files the same ending. Retained-prefix boundaries, required hidden
padding and protected endings take precedence. One line break ends the text
after a directive that is not closed too.

[fixture: cynefin/final-newline/final-newline-domain]

[fixture: cynefin/final-newline/final-newline-empty-domain]

[fixture: cynefin/final-newline/final-newline-comment]

[fixture: cynefin/final-newline/final-newline-closed-hidden]

[fixture: cynefin/final-newline/final-newline-trailing-blanks]

[corpus fixture: cynefin/header-only]

[corpus fixture: cynefin/header-colon]

Input (escaped): `"cynefin-beta\ncomplex \"FinalItem\""`.

Output
([final-newline/final-newline-domain-output.mmd](../tests/fixtures/cynefin/final-newline/final-newline-domain-output.mmd)):

```mmd
cynefin-beta
  complex
    "FinalItem"
```

### Specified readings

Follow the six existing divergences: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque, bare-percent-line-before-header and c4-keyword-anywhere.
Cynefin adds no acceptance-setting key or divergence. Raw rejection supplies no
raw Db; use available specified readings and embedded effects. Standalone parse
failures report syntax errors without output; Markdown declines embedding,
leaving rejected payloads to the host.

[test: cynefin/specified-readings/divergence-opaque-yaml]

[test: cynefin/specified-readings/divergence-c4-string]

[test: cynefin/specified-readings/divergence-html-cross]

[test: cynefin/specified-readings/divergence-bare-unicode]

[corpus fixture: cynefin/directive-arrow-inside]

[corpus fixture: cynefin/semicolon-arrow-inside]

[corpus fixture: cynefin/gram-domain-braces]

### Markdown fences

Apply these rules to dedented payloads through the shared Markdown connection.
The host supplies fence/list/quote indentation and trims final code-line
padding. Required internal hidden padding remains protected; standalone
formatting prints no padding after a final hidden form, as
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)
gives. Test actual host output and three-pass idempotence separately from
standalone payload Db equality.

[test: cynefin Markdown: top-level]

[test: cynefin Markdown: list]

[test: cynefin Markdown: quote]

[test: cynefin Markdown: zero]

[test: cynefin Markdown: tabs]

[test: cynefin Markdown: hidden-boundary]

[test: cynefin Markdown: header-hidden]

[test: cynefin Markdown: prefix]

[test: cynefin Markdown: frontmatter]

[test: cynefin Markdown: final-hidden-padding]

[test: cynefin Markdown: rejected]

Input:

````markdown
```mermaid
cynefin-beta:complex"FencedAlpha"'FencedBeta'
```
````

Output:

````markdown
```mermaid
cynefin-beta
  complex
    "FencedAlpha"
    "FencedBeta"
```
````
