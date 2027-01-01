# Pie formatting rules

Japanese version: [pie.ja.md](./pie.ja.md)

The 21 adopted items below use the written AST, with no runtime Mermaid calls or
output reparsing. Invisible-character examples are escaped test cases.

## Rules

### Header

An exact lower-case `pie` starts at column one;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `pie` and a written `showData`, as Prettier prints
`return  x` as `return x;`. An ordinary inline first statement moves below it.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the first statement its line, as
[sequence](./sequence.md#statements-one-per-line) and
[ER](./er.md#statements-one-per-line) diagrams move a statement written on the
line of their header. A header at column one is easier to find than an indented
one. Hidden predecessors of the flag retain their position and consumed breaks.
The line break after a directive that ends a line after other text, right before
`showData`, is joined, as
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)
says: `pie %%{}%%`, a line break, and `showData` are printed
`pie %%{}%% showData`. The line breaks before the opening `---` of a hidden
block and after its closing `---` stay:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps those marks on
lines of their own, as Prettier prints the `---` lines of front matter.

[fixture: pie/header/header-space] [fixture: pie/header/header-absent] [fixture:
pie/header/flag-hidden-yaml] [fixture: pie/header/flag-hidden-directive]
[fixture: pie/header/flag-in-title] [fixture: pie/header/header-global-flag]
[fixture: pie/header/flag-hidden-remove-kept] [fixture:
pie/header/header-hidden-after-flag] [fixture:
pie/header/header-hidden-without-flag] [fixture:
pie/header/header-two-hidden-forms] [fixture:
pie/header/header-spare-visible-lf] [fixture:
pie/header/flag-line-break-after-directive-joined] [fixture:
pie/header/flag-after-yaml-on-its-own-line]

Where a directive before `showData` on the header line is one that mermaid.js
10.9.8 reads as a comment, the statement written after `showData` stays on that
line: 10.9.8 reads the rest of the line as the comment and draws no statement of
it, and would draw one on a line of its own. It reads `%%{` as the start of a
directive only where an ASCII letter, a digit, or `_` follows it, after any
whitespace, so `%%{!x}%%` is such a comment and `%%{x}%%` is none.
`pie %%{!x}%% showData title T` keeps `title T` on the line of the header.

[fixture: pie/header/flag-comment-directive-title-kept] [fixture:
pie/header/flag-comment-directive-section-kept] [fixture:
pie/header/flag-comment-directive-acc-title-kept] [fixture:
pie/header/flag-word-directive-title-moved] [fixture:
pie/header/flag-comment-directive-line-before] [fixture:
pie/header/flag-comment-directive-spaced-title-kept] [fixture:
pie/header/flag-spaced-word-directive-title-moved] [fixture:
pie/header/flag-comment-directive-after-directive-title-kept]

Input (escaped): `" \tpie   showData \"Revenue\":8"`.

Output
([header/header-space-output.mmd](../tests/fixtures/pie/header/header-space-output.mmd)):

```mmd
pie showData
  "Revenue": 8
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary
statements and standalone comments/directives one configured step below the
header, as Prettier prints the lines inside a block. A pie section is a slice
and adds no nested level. `tabWidth: 0` gives zero body spaces; `useTabs` gives
one tab, including with width zero, because pie columns have no grammatical
meaning. Other value continuation columns and hidden closers retain their source
columns; YAML alone uses the shared positive minimum.

[fixture: pie/indentation/indent-default] [fixture: pie/indentation/indent-four]
[fixture: pie/indentation/indent-zero] [fixture: pie/indentation/indent-tabs]
[fixture: pie/indentation/indent-zero-tabs] [fixture:
pie/indentation/indent-two] [fixture: pie/indentation/indent-four-trivia]

Input (escaped):
`"pie\n    \"Zero\":0\n    accTitle: direction LR\n    accDescr {direction TB}"`
({"tabWidth":0}).

Output
([indentation/indent-zero-output.mmd](../tests/fixtures/pie/indentation/indent-zero-output.mmd)):

```mmd
pie
"Zero": 0
accTitle: direction LR
accDescr: direction TB
```

### Statements one per line

Reuse [one statement per line](./xychart.md#statements-one-per-line) as the
other diagram types do, subject to pie EOL and protected source groups.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this placement: [flowchart](./flowchart.md#statements-one-per-line) diagrams
print each statement on a line of its own. Keep sections and common assignments
interleaved in written order, including empty description blocks. Swapping two
sections changes the drawing. Swapping two `title` lines changes the drawing.
Swapping two `accTitle` lines, two `accDescr` lines, or two `accDescr` blocks
changes the accessible text. Pie has no separator semicolon: semicolons in
labels and common values stay text. Invalid adjacent statements are handled by
the corpus failure path rather than repaired.

A `;` on the line of the header, such as one in a string, does not by itself
keep a statement there (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: pie/statements-one-per-line/body-lines] [fixture:
pie/statements-one-per-line/semicolon-values] [fixture:
pie/statements-one-per-line/statement-interleaving]

Input (escaped): `"pie \"Line\":2\naccTitle: Data; title Later\n\"Next\":3"`.

Output
([statements-one-per-line/body-lines-output.mmd](../tests/fixtures/pie/statements-one-per-line/body-lines-output.mmd)):

```mmd
pie
  "Line": 2
  accTitle: Data; title Later
  "Next": 3
```

### Sections

Print a section as `"label": value`, with the colon touching the label, one
space after it, and no width alignment. The colon of a section is the colon of a
key: what follows it is the one value of the label before it, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives spaces and tabs
the form that Prettier prints beside the colon of a key, none before it and one
space after it. Both quoted label forms and empty labels follow this rule. A gap
containing a directive is placed as under
[Directives](./flowchart.md#directives); a hidden form keeps its physical
boundary, since these items supply no separator.

[fixture: pie/sections/section-colon] [fixture:
pie/sections/section-colon-tight-authored] [fixture:
pie/sections/section-gap-directive] [fixture: pie/sections/section-gap-sides]
[fixture: pie/sections/section-hidden-both-sides]

Input (escaped): `"pie\n\"Wide\"\t:   12\n'Narrow':3\n\"\":1"`.

Output
([sections/section-colon-output.mmd](../tests/fixtures/pie/sections/section-colon-output.mmd)):

```mmd
pie
  "Wide": 12
  "Narrow": 3
  "": 1
```

### Labels

Keep complete quoted source spans, with the whitespace inside the quotes: a
label is the name of a slice, and two labels that differ by a run, such as
`"A  b"` and `"A b"`, are two slices, and one slice once the run is one space
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Preserve escapes without decoding, empty and whitespace-only labels,
entities/HTML and hidden-looking percent text; a string between `'` is printed
between `"`, unless its text holds a `'`, a `"`, a line break, U+2028, U+2029, a
backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. A string also stays between `'` where mermaid.js
would read the added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Keep
converted-label collisions as separate occurrences; the resolved Map is not
source.

[fixture: pie/labels/single-quote-sensitive-kept] [fixture:
pie/labels/label-names-differing-in-whitespace] [fixture:
pie/labels/label-quotes] [fixture: pie/labels/label-escapes] [fixture:
pie/labels/label-inner-trim-kept] [fixture: pie/labels/label-quote-one-form]
[fixture: pie/labels/label-hidden-looking] [fixture: pie/labels/div-c4-label]
[fixture: pie/labels/div-c4-eof] [test: pie/labels/div-bare-unicode] [test:
pie/labels/div-retained-bare-unicode] [fixture: pie/labels/div-html-invalid]
[fixture: pie/labels/label-whitespace-opposite] [fixture:
pie/labels/label-html-entities] [fixture: pie/labels/label-converted-collisions]
[fixture: pie/labels/label-quote-option] [fixture:
pie/labels/label-quote-equals-after-tag-kept]

Input (escaped): `"pie\n' single  label ':3\n\" double  label \":4\n'':2"`.

Output
([labels/label-quotes-output.mmd](../tests/fixtures/pie/labels/label-quotes-output.mmd)):

```mmd
pie
  " single  label ": 3
  " double  label ": 4
  "": 2
```

### Numbers

A NumericLiteral that is a plain decimal is printed in the shortest form, as in
[XY chart authored numbers](./xychart.md#numbers) (`1.50` is `1.5`, `2.0` is
`2`; see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and every other source span is printed rather than its converted double. A
negative zero is printed `0` and the zeros at the start of the integer part are
left out (`0007.2300` is `7.23`). Keep long precision, zero and small slices.
Overflow and signed underflow follow the accepted corpus readings; invalid
spellings and negative duplicates remain parser failures.

[fixture: pie/numbers/shortest-form] [fixture: pie/numbers/leading-zeros]
[fixture: pie/numbers/number-spellings] [fixture:
pie/numbers/number-normalize-authored] [fixture: pie/numbers/number-zero-small]
[corpus fixture: pie/number-overflow] [corpus fixture:
pie/review-number-negative-underflow-final] [corpus fixture:
pie/db-duplicate-negative]

Input (escaped):
`"pie showData\n\"negative zero\":-0\n\"fraction\":0007.2300\n\"precision\":0.12345678901234567890123456789"`.

Output
([numbers/number-spellings-output.mmd](../tests/fixtures/pie/numbers/number-spellings-output.mmd)):

```mmd
pie showData
  "negative zero": 0
  "fraction": 7.23
  "precision": 0.12345678901234567890123456789
```

### Title

For equivalent exterior whitespace,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `title` and its value, as Prettier prints `return  x` as
`return x;`. Print `title`, one space, and a trimmed nonempty value; a
null/empty/whitespace-only value prints bare `title`, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no spaces or
tabs at the end of a line. Print a run of spaces and tabs inside the value as
one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and preserve quotes and backslashes, and all repeated assignments, including
frontmatter fallback. The quotes in a title stay because removing them changes
the drawing; backslash sequences stay because mermaid.js rejects the decoded
form. The pinned grammar never joins the next physical line into a title: even
across blank/comment/directive gaps, a following section is a separate
statement, and where the oldest version that counts reads it otherwise, the
cases below say so. Protected trivia and semicolon groups take precedence. A
whitespace character that is no space or tab (U+000B, U+000C, a no-break space,
U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, or U+FEFF) between the text
and a `%%` comment stays where it is, with the spaces and tabs beside it printed
as one space each: the oldest version that counts draws it as a part of the
title, where the later versions trim it (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The spaces and tabs on each side take the one-space form before a comment that
stands after something on its line from
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`x = 1;   // c` as `x = 1; // c`. `title T`, a no-break space, and `%% c` is not
changed, `title T`, two spaces, and `%% c` print `title T %% c`, and a directive
that touches the comment does not change that (`title T`, a no-break space,
`%%{x}%%`, and `%% c` is not changed). A `%%{` that no word character follows
after its whitespace, such as `%%{}%%`, is read as text by the oldest version
that counts, as a `%%` is, so the same holds before it: `title T`, a no-break
space, and `%%{}%%` is not changed, and `title T`, two spaces, and `%%{}%%`
print `title T %%{}%%` (see
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end)).
Where whitespace follows a directive that follows the text, one space stands
before the comment. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space for spaces and tabs before a comment that stands after something
on its line, as Prettier prints `x = 1;   // c` as `x = 1; // c`. `title    T`,
a no-break space, `%%{x}%%`, two spaces, and `%% c` print `title T`, the
no-break space, and `%%{x}%% %% c`. Where only directives follow the text of a
title, they are printed with one space before each that has spaces or tabs
before it, and the spaces and tabs after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[corpus fixture: pie/title-quotes]

[fixture: title/title-directives-end-blanks-dropped] [fixture:
pie/title/title-trim] [fixture: pie/title/title-empty] [fixture:
pie/title/title-next-section] [fixture: pie/title/title-next-trivia] [fixture:
pie/title/title-inner-text] [fixture: pie/title/empty-value-with-directive]
[fixture: pie/title/title-empty-directive-gap-printed] [test: a whitespace
character that is no space or tab before an empty directive after the title of a
pie chart] [test: a no-break space before a comment after the title of a pie
chart] [test: U+3000 before a comment after the title of a pie chart] [test:
U+2003 before a comment after the title of a pie chart] [test: spaces and a
no-break space before a comment after the title of a pie chart] [test: spaces on
both sides of a no-break space before a comment after the title of a pie chart]
[test: tabs on both sides of a no-break space before a comment after the title
of a pie chart] [test: a no-break space before a directive and a comment after
the title of a pie chart] [test: two spaces before a comment after the title of
a pie chart] [test: a no-break space at the end of the title of a pie chart]
[test: a whitespace character that is no space or tab before a comment after the
title of a pie chart] [test: a no-break space before a directive and two spaces
before a comment after the title of a pie chart] [test: spaces before the text,
a no-break space before a directive and two spaces before a comment after the
title of a pie chart] [test: a no-break space before a directive and a tab
before a comment after the title of a pie chart] [test: a no-break space before
two directives and a comment after the title of a pie chart] [test: a no-break
space before a comment after the title of a pie chart, with CRLF line ends]
[test: a no-break space before a comment after the last line of a pie chart,
with no line break]

Input (escaped): `"pie\ntitle\t   Sales  report  \n\"Sales\":8"`.

Output
([title/title-trim-output.mmd](../tests/fixtures/pie/title/title-trim-output.mmd)):

```mmd
pie
  title Sales report
  "Sales": 8
```

In the oldest version that counts, a title that ends at a U+2028 or U+2029,
which a comment region follows, takes a line of `%%` and nothing else after the
region as part of its text. mermaid.js removes the comment region with the line
feed that ends it, so the line after it goes on the line of the title; a line
that holds only `%%` is no comment line, so it stays, while the pinned grammar
reads it as a comment. A title that such a line follows is printed as written,
up to that `%%`, since the title on a line of its own, the comment region, and
the `%%` line after it draw a different title there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A blank line, a line of whitespace only, a directive line, or the end of the
text after the region moves the title and the region onto lines of their own
(see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)),
a comment line with text after it keeps the title and what follows as written,
and a title that no U+2028 or U+2029 ends is printed as usual.

[test: pie/title/title-text-ls-comment-then-whitespace-line-moved] [test:
pie/title/title-text-ls-comment-at-end-moved] [test:
pie/title/title-ignored-semicolon-ls-comment-then-percent-line-kept] [test:
pie/title/title-two-ignored-semicolons-ls-comment-then-percent-line-kept] [test:
pie/title/title-ls-comment-then-percent-line-kept] [test:
pie/title/title-text-ls-comment-then-percent-line-kept] [test:
pie/title/title-ps-comment-then-percent-line-kept] [test:
pie/title/title-ls-spaced-comment-then-percent-line-kept] [test:
pie/title/title-ls-comment-only-then-percent-line-kept] [test:
pie/title/title-ls-comment-then-percent-line-at-end-kept] [test:
pie/title/title-ls-comment-then-blank-line-moved] [test:
pie/title/title-ls-comment-then-directive-line-moved] [test:
pie/title/title-ls-comment-then-comment-line-kept] [test:
pie/title/title-comment-then-percent-line-without-separator] [test:
pie/title/title-text-ls-comment-then-comment-lines-then-percent-line-kept]
[test: pie/title/title-text-ls-comment-then-two-percent-lines-kept] [test:
pie/title/title-text-ls-comment-then-percent-line-crlf-kept] [test:
pie/title/title-text-ls-comment-then-unclosed-directive-line-moved]

### Accessibility lines

Reuse [C4 accessibility lines](./c4.md#accessibility-lines), with the same
compact exterior-whitespace reason: `accTitle: value` and `accDescr: value`,
with the colon touching the keyword and one space before a trimmed nonempty
value. Empty values end at the colon. A run of spaces and tabs inside the value
of an `accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle` stays as written, since some of the versions that
count draw the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Quotes and line-form braces remain text because removing them changes the
accessible text (`accDescr: { A }` has the description `{ A }`). Repeated
assignments and percent comment attachment remain. The pinned grammar never
joins next-line values, including after blank/comment/directive gaps, because
its composite line forms stop at physical EOL, but the oldest version that
counts does: its lexer takes the whitespace after the `:` of an empty
`accTitle:` or `accDescr:` for the line breaks too, and reads the next line that
holds more than whitespace, once mermaid.js has removed the comment lines and
the directives, as the value. That line of the statement stays as written
(`"A":1` is not printed `"A": 1`), as does the whitespace before a `%%` that
follows an `accTitle` value, which that version reads as part of the title
(`accTitle: Value   %% note`), and before a `%%{` that no word character follows
after its whitespace, such as `%%{}%%`, which it reads as text too
(`accTitle: Value   %%{}%%`), and the whitespace on both sides of a `;` that the
line rule ignores at the end of the value where such a `%%` follows, which that
version reads as one run of the title once mermaid.js removes the `;`
(`accTitle: a style:#x  ;  %% note`; see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)), and so does a
whitespace character that is no space or tab, one of those named in
[Title](#title), before a `%%` or such a `%%{` that follows an `accDescr` value,
which that version draws as a part of the description (`accDescr: Value`, a
no-break space, and `%% note`), while the spaces and tabs beside it are printed
as one space each, and a value with a directive in it is printed as
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
gives; a comment after the `}` of a description block keeps the block, since the
text of the form with the colon would take the comment (see
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end),
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count),
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Hidden forms and protected textual groups retain their gaps. Where only
directives follow the text of the value, they are printed with one space before
each that has spaces or tabs before it, and the spaces and tabs after the last
one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
accessibility-lines/acc-title-percent-gap-kept] [fixture:
accessibility-lines/acc-value-after-blank-and-directive-kept] [fixture:
accessibility-lines/acc-value-with-value-then-row-split] [fixture:
pie/accessibility-lines/a11y-lines] [fixture:
pie/accessibility-lines/a11y-empty] [fixture:
pie/accessibility-lines/a11y-next-section] [fixture:
accessibility-lines/statement-after-unread-acc-title-kept] [fixture:
pie/accessibility-lines/a11y-next-join-kept] [fixture:
pie/accessibility-lines/a11y-colon-braces] [fixture:
pie/accessibility-lines/a11y-percent] [fixture:
pie/accessibility-lines/accessibility-next-trivia] [fixture:
pie/accessibility-lines/accessibility-directive-edges] [fixture:
pie/accessibility-lines/accessibility-inner-tab] [fixture:
pie/accessibility-lines/acc-title-inner-spaces-kept] [fixture:
pie/accessibility-lines/accessibility-only-global-trivia] [fixture:
pie/accessibility-lines/acc-title-empty-directive-gap-kept] [fixture:
pie/accessibility-lines/acc-title-empty-directive-tab-kept] [fixture:
pie/accessibility-lines/acc-title-spaced-directive-gap-kept] [fixture:
pie/accessibility-lines/acc-title-punctuation-directive-gap-kept] [fixture:
pie/accessibility-lines/acc-title-empty-directive-then-comment-gap-kept]
[fixture:
pie/accessibility-lines/acc-title-directive-then-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-unclosed-empty-directive-gap-kept]
[fixture:
pie/accessibility-lines/acc-title-empty-directive-no-final-newline-gap-kept]
[fixture: pie/accessibility-lines/acc-title-spaced-word-directive-gap-printed]
[fixture: pie/accessibility-lines/acc-descr-empty-directive-gap-printed]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-comment-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-directive-and-comment-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-tab-before-ignored-semicolon-then-comment-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-no-final-newline-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-directive-blanks-dropped]
[fixture:
pie/accessibility-lines/acc-title-blanks-before-ignored-semicolon-dropped]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-spaced-directive-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-dash-directive-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-directive-and-empty-directive-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-and-directive-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-and-comment-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-comment-no-final-newline-blanks-kept]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-two-directives-blanks-dropped]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-unclosed-directive-blanks-dropped]
[fixture:
pie/accessibility-lines/acc-title-ignored-semicolon-then-bare-opening-directive-kept]
[fixture:
pie/accessibility-lines/acc-title-tab-before-ignored-semicolon-then-directive-blanks-dropped]
[test: a whitespace character that is no space or tab before an empty directive
after the accTitle line of a pie chart] [test: a whitespace character that is no
space or tab before an empty directive after the accDescr line of a pie chart]
[test: a no-break space before a comment after the accDescr line of a pie chart]
[test: U+3000 before a comment after the accDescr line of a pie chart] [test:
two spaces before a comment after the accDescr line of a pie chart] [test: a
no-break space before a comment after the accDescr line of a gitGraph] [test:
U+3000 before a comment after the accDescr line of a gitGraph] [test: U+2003
before a comment after the accDescr line of a pie chart] [test: a whitespace
character that is no space or tab before a comment after the accDescr line of a
pie chart] [test: a no-break space and spaces before a comment after the
accDescr line of a pie chart] [test: a no-break space before a directive and two
spaces before a comment after the accDescr line of a pie chart] [test: a
no-break space before a comment after the accDescr line, with no line break at
the end of a pie chart] [corpus fixture: pie/review-common-quotes-backslashes]
[corpus fixture: pie/review-block-brace-colon-priority]

In `pie accDescr: %% note`, 10.9.8 reads `%% note` as the description. An
`accTitle:` on the next line therefore starts a title, and the row after it
stays `"a":1`. A hidden `%%{}%%` supplies a value in the same way. A directive
such as `%%{init: {}}%%` alone leaves the description empty, so the next
`accTitle:` is the description and the row gets its usual spacing.

[fixture: accessibility-lines/acc-title-after-inline-comment-keeps-row]
[fixture: accessibility-lines/acc-title-after-hidden-form-keeps-row] [fixture:
accessibility-lines/acc-title-after-directive-is-value] [fixture:
accessibility-lines/acc-title-after-directive-and-comment-keeps-block]

A pie chart or a gitGraph stays as written to its end from the first of these
three places, with the blank lines, comments, and directives between it and the
statement before it, and the formatter does not decide there which later line
supplies a value or which statement a removal takes:

- A directive is left once the directives are removed, as `%%{y}%%` of
  `%%{%%{x}%%y}%%`: the text stays from the line that holds it. `%%{}%%` is no
  directive and keeps nothing.

  [fixture: accessibility-lines/left-directive-without-accessibility-line-kept]
  [fixture: accessibility-lines/left-directive-before-header-kept] [fixture:
  accessibility-lines/left-directive-after-comment-lines-kept] [fixture:
  accessibility-lines/left-directive-after-directive-line-kept] [test:
  pie/accessibility-lines/left-directive-joins-a-label] [test:
  pie/accessibility-lines/left-directive-before-a-later-title] [test:
  pie/accessibility-lines/unparsed-removal-p5-kept] [test:
  pie/accessibility-lines/unparsed-removal-p6-kept] [test:
  pie/accessibility-lines/unparsed-removal-whitespace-kept] [test:
  pie/accessibility-lines/unparsed-removal-later-rows-kept] [test:
  pie/accessibility-lines/unparsed-removal-later-title-kept] [test:
  pie/accessibility-lines/unparsed-removal-removed-row-kept] [test:
  pie/accessibility-lines/unparsed-removal-consecutive-empty-kept] [test:
  pie/accessibility-lines/unparsed-removal-percent-lines-at-end-kept] [test:
  pie/accessibility-lines/unparsed-removal-next-line-row-kept] [test:
  pie/accessibility-lines/unparsed-removal-partly-taken-row] [test:
  pie/accessibility-lines/unparsed-removal-comment-line-takes-row] [test:
  pie/accessibility-lines/unparsed-removal-range-from-mid-row] [test:
  pie/accessibility-lines/unparsed-removal-label-makes-empty-line] [test: pie: a
  row after a nested directive whose remainder does not parse]

- 10.9.8 reads a hidden yaml block as text of the diagram. Such a block can
  leave a string opened inside it or an `accDescr {` block open at its end. A
  `"` in a comment, or in the value of a title or of an accessibility statement,
  opens no string. That version reads a block so where it does not read the
  opening `---` of the block, or of a block above, as the marker: the `---`
  stands on the first line that it reads after the `:` of an `accTitle:` or
  `accDescr:` with no value, which can be the line of the `:` itself, as
  `accTitle:%%{}%% ---`, or on the line of a pie `title` that no `%%` precedes
  there, as `title---`. It also reads the `---` as a comment where a `%%` stays
  before it on its line, as `%%{}%% ---`.

  [fixture: accessibility-lines/quoted-yaml-kept] [fixture:
  accessibility-lines/quoted-yaml-after-comment-and-directive-kept] [fixture:
  accessibility-lines/quoted-yaml-below-title-kept] [fixture:
  accessibility-lines/quoted-yaml-below-header-title-kept] [fixture:
  accessibility-lines/quoted-yaml-below-split-title-marker-kept] [fixture:
  accessibility-lines/quoted-yaml-after-hidden-block-kept] [fixture:
  accessibility-lines/quoted-yaml-on-the-acc-line-kept] [fixture:
  accessibility-lines/quoted-yaml-on-the-acc-descr-line-kept] [fixture:
  accessibility-lines/quoted-yaml-on-a-directive-line-kept] [fixture:
  accessibility-lines/quoted-yaml-comment-quote-line-open-kept] [fixture:
  accessibility-lines/quoted-yaml-after-quoted-value-kept] [fixture:
  accessibility-lines/quoted-yaml-after-quoted-next-line-value-kept] [fixture:
  accessibility-lines/quoted-yaml-after-quoted-description-block-kept] [fixture:
  accessibility-lines/quoted-yaml-after-quoted-title-kept] [fixture:
  accessibility-lines/quoted-yaml-below-commented-title-kept] [fixture:
  accessibility-lines/quoted-yaml-below-commented-marker-kept]

  The blocks are read in one reading from the first such block. The reading does
  not restart at a later block. The comparison starts where a block leaves a
  string or a section open. It also starts at a block before the first
  statement, even if nothing is open. The normal layout is printed only if the
  following comparisons find no difference. Otherwise the text stays as written
  from that block, and a description block in that text stays a block.

  [fixture: accessibility-lines/hidden-yaml-before-value-comment] [fixture:
  accessibility-lines/hidden-yaml-before-spaced-title]

  - The last pie `title` line, which is drawn. It is compared as written, before
    spelling changes. Its ends are trimmed, and each whitespace run becomes one
    space.

    [fixture: accessibility-lines/open-yaml-drawn-title-number-kept] [fixture:
    accessibility-lines/open-yaml-drawn-title-whitespace-formatted]

  - The title and the description for accessibility: the last `accTitle`, and
    the last `accDescr` with a text, which are the ones drawn. They are compared
    without the whitespace at their ends and with each run of whitespace as one
    space.

    [fixture:
    accessibility-lines/open-yaml-description-later-value-in-comment-kept]
    [fixture:
    accessibility-lines/open-yaml-description-later-multiline-block-spaced]
    [fixture: accessibility-lines/open-yaml-description-end-space-only-spaced]
    [fixture:
    accessibility-lines/open-yaml-description-before-later-description-spaced]
    [fixture:
    accessibility-lines/open-yaml-description-before-later-description-block-spaced]
    [fixture:
    accessibility-lines/open-yaml-description-before-later-empty-block-kept]

  - What follows the end of each section left open, or all text from a block
    before the first statement. The formatter's spelling changes are applied
    first. Accessibility statements and comments outside gitGraph `options`
    sections are left out. A pie title is trimmed, then its whitespace runs
    become one space. Other whitespace outside strings, and all whitespace in
    `options` sections, is left out.

    [fixture: accessibility-lines/open-yaml-description-later-block-kept]
    [fixture:
    accessibility-lines/open-yaml-description-later-directed-block-kept]
    [fixture:
    accessibility-lines/open-yaml-description-closed-before-later-block-spaced]
    [fixture:
    accessibility-lines/quoted-yaml-after-open-description-block-spaced]
    [fixture:
    accessibility-lines/quoted-yaml-after-open-description-block-later-block-kept]
    [fixture: accessibility-lines/open-yaml-description-number-respelled]

  - Each string that opens inside a block and does not close in it.

    [fixture: accessibility-lines/quoted-yaml-kept]

  - The contents of strings read from the block on, including later strings.
    After respelling, the contents must be found among the original ones in the
    same order. Otherwise it counts as a difference. The whole list of drawn
    strings after respelling is also compared with that of the printed text.
    Whitespace that the layout adds where they have none counts as a difference.
    A run of whitespace that gets longer or shorter does not, since it is drawn
    as one space. A label that an earlier value has in the written text is not
    drawn, so it is not compared. A spelling that makes a label equal to an
    earlier one counts as a difference.

    [fixture: accessibility-lines/open-yaml-later-string-number-kept] [fixture:
    accessibility-lines/open-yaml-string-becomes-another-kept] [fixture:
    accessibility-lines/open-yaml-repeated-label-respelled] [fixture:
    accessibility-lines/open-yaml-later-string-layout-kept] [fixture:
    accessibility-lines/open-yaml-later-string-indentation-changed] [fixture:
    accessibility-lines/open-yaml-label-made-equal-kept]

  This rule keeps no text if these compared values agree. It also keeps none if
  no block starts a comparison.

  [fixture: accessibility-lines/quoted-yaml-without-accessibility-line-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-title-with-text-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-title-line-alone-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-acc-line-with-value-spaced]
  [fixture: accessibility-lines/quoted-yaml-past-the-value-line-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-commented-title-spaced]
  [fixture: accessibility-lines/quoted-yaml-quote-in-a-comment-spaced] [fixture:
  accessibility-lines/quoted-yaml-quote-in-a-value-spaced] [fixture:
  accessibility-lines/quoted-yaml-quote-in-a-description-block-spaced] [fixture:
  accessibility-lines/quoted-yaml-quote-in-a-title-spaced] [fixture:
  accessibility-lines/quoted-yaml-quote-in-a-taken-value-spaced] [fixture:
  accessibility-lines/quoted-yaml-closed-string-spaced]

- An empty `accTitle:` or `accDescr:` line takes as its value the first line of
  a statement that runs over several lines once the directives are removed, as a
  label or a string that holds a line break: the text stays from the end of that
  line. 10.9.8 reads what follows in other units, where a closing quote can open
  a string and an `accTitle:` can start in the middle of a line.

  [fixture: accessibility-lines/label-acc-title-continuation-kept] [fixture:
  accessibility-lines/label-acc-descr-continuation-kept] [fixture:
  accessibility-lines/label-ordinary-continuation-kept] [fixture:
  accessibility-lines/label-acc-title-continuation-indented-kept] [fixture:
  accessibility-lines/label-acc-title-continuation-spaced-colon-kept] [fixture:
  accessibility-lines/label-acc-title-continuation-lowercase-kept] [fixture:
  accessibility-lines/label-title-continuation-kept] [fixture:
  accessibility-lines/label-acc-title-continuation-directive-kept] [fixture:
  accessibility-lines/label-acc-title-continuation-colon-on-next-line-kept]
  [fixture:
  accessibility-lines/label-acc-descr-continuation-colon-on-next-line-kept]
  [fixture: accessibility-lines/label-acc-descr-block-continuation-kept]
  [fixture: accessibility-lines/label-title-colon-continuation-kept] [fixture:
  accessibility-lines/label-title-quote-continuation-kept] [fixture:
  accessibility-lines/label-closing-quote-opens-a-string-kept] [fixture:
  accessibility-lines/block-read-as-value-kept]

Where none of them is found, the usual formatting and value-line rules apply
(see
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end)).

[test: pie/accessibility-lines/unparsed-removal-nonempty-spaced] [fixture:
accessibility-lines/parsed-removal-row-kept]

The same holds for an `accTitle:` or an `accDescr:` line: a value that ends at a
U+2028 or U+2029, a comment region after it, and a line of `%%` and nothing else
after the region are printed as written, up to that `%%`, since the oldest
version that counts takes the `%%` line into the value that the drawing shows
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A blank line, a directive line, or the end of the text after the region moves
the line and the region onto lines of their own as before.

[test: pie/accessibility-lines/accdescr-ps-directive-comment-at-end-moved]
[test: pie/accessibility-lines/acctitle-ls-comment-then-percent-line-kept]
[test: pie/accessibility-lines/acctitle-ps-comment-then-percent-line-kept]
[test:
pie/accessibility-lines/acctitle-ls-comment-then-percent-line-at-end-kept]
[test:
pie/accessibility-lines/acctitle-ls-comment-then-comment-lines-then-percent-line-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-two-percent-lines-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-percent-line-crlf-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-blank-line-moved] [test:
pie/accessibility-lines/acctitle-ls-comment-then-unclosed-directive-line-moved]
[test: pie/accessibility-lines/accdescr-ls-comment-then-percent-line-kept]
[test: pie/accessibility-lines/accdescr-ps-comment-then-percent-line-kept]
[test:
pie/accessibility-lines/accdescr-ls-comment-then-percent-line-at-end-kept]
[test:
pie/accessibility-lines/accdescr-ls-comment-then-comment-lines-then-percent-line-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-two-percent-lines-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-percent-line-crlf-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-blank-line-moved] [test:
pie/accessibility-lines/accdescr-ls-comment-then-unclosed-directive-line-moved]

Input (escaped):
`"pie\naccTitle \t:   Title  words \t\naccDescr\t:  Description  text  \n\"Line\":1"`.

Output
([accessibility-lines/a11y-lines-output.mmd](../tests/fixtures/pie/accessibility-lines/a11y-lines-output.mmd)):

```mmd
pie
  accTitle: Title  words
  accDescr: Description text
  "Line": 1
```

### Escaped quotes

10.9.8 reads no escape in a string: it closes a string at the first `"`, also at
one that a backslash escapes in the other versions, and reads what follows in
other units, where whitespace that formatting adds or removes changes what it
draws. Of the strings that 10.9.8 opens, take the first that it closes at an
escaped quote. Where the value follows that quote, the text stays as written
from the statement in which 10.9.8 opens that string. The value is a `:` and a
number, digits with an optional fraction, with no line break right after the
quote and nothing but a comment after the number on its line, which 10.9.8
starts at a `%%` or at the one character before it, also past whitespace. A
string on a line that 10.9.8 reads as the value of an empty `accTitle:` or
`accDescr:` line is not counted as the first, since that version reads no string
there.

[fixture: pie/escaped-quotes/value-after-kept] [fixture:
pie/escaped-quotes/value-after-directive-kept] [fixture:
pie/escaped-quotes/value-with-fraction-kept] [fixture:
pie/escaped-quotes/value-then-comment-kept] [fixture:
pie/escaped-quotes/value-then-comment-after-a-character-kept] [fixture:
pie/escaped-quotes/value-then-comment-past-space-kept] [fixture:
pie/escaped-quotes/quote-in-a-value-line-kept]

The quote is looked for by going through the text without hidden yaml blocks,
directives, and comment lines, where a `"` in a comment or in the value of a
title or an accessibility statement opens no string: a quote inside a directive
is none, and a removal can put a backslash right before a quote. The opening
quote can be one that closes a string node of the tree.

[fixture: pie/escaped-quotes/quote-after-a-removed-quote-kept] [fixture:
pie/escaped-quotes/quote-joined-by-a-removal-kept] [fixture:
pie/escaped-quotes/quote-only-in-a-directive-spaced] [fixture:
pie/escaped-quotes/quote-in-a-comment-line-spaced] [fixture:
pie/escaped-quotes/quote-after-a-comment-line-kept] [fixture:
pie/escaped-quotes/quote-opened-at-a-closing-quote-kept]

A string is passed over where only the value follows its quote on the line and
the string of the tree closes on a later line, where 10.9.8 reads all up to the
end of that line as titles, accessibility statements, and comments: at the one
`"` of that line, one that no backslash escapes and no `%%` precedes, followed
by the value as it is printed (`: 2`). The two readings meet again at a later
line.

[fixture: pie/escaped-quotes/title-line-after-quote-spaced] [fixture:
pie/escaped-quotes/title-line-after-empty-line-spaced] [fixture:
pie/escaped-quotes/title-line-after-accessibility-line-spaced] [fixture:
pie/escaped-quotes/title-line-after-block-spaced]

A value in another form, such as `:2` or `: 2.00`, is kept, since formatting
would change that line.

[fixture: pie/escaped-quotes/title-line-value-unspaced-kept] [fixture:
pie/escaped-quotes/title-line-value-with-zeros-kept] [fixture:
pie/escaped-quotes/later-title-line-value-with-zeros-kept]

Where a `%%` precedes the `"`, the text is kept, also where 10.9.8 draws the
same after formatting.

[fixture: pie/escaped-quotes/comment-after-value-kept]

Where 10.9.8 rejects what stands further on, more is kept than needed.

Where anything else follows that quote, 10.9.8 rejects the diagram before and
after formatting, so no string keeps anything.

[fixture: pie/escaped-quotes/word-after-spaced] [fixture:
pie/escaped-quotes/later-quote-spaced] [fixture:
pie/escaped-quotes/word-after-colon-spaced] [fixture:
pie/escaped-quotes/value-then-text-spaced] [fixture:
pie/escaped-quotes/number-of-another-form-spaced] [fixture:
pie/escaped-quotes/line-break-before-colon-spaced]

The quote after `\\`, an escaped backslash, closes the string in every version.

[fixture: pie/escaped-quotes/escaped-backslash-spaced]

Input (escaped): `"pie\n\"b\" :  9\n\"A\\\":1\n\":2\naccDescr: \" :3\n"`.

Output
([escaped-quotes/value-after-kept-output.mmd](../tests/fixtures/pie/escaped-quotes/value-after-kept-output.mmd)):

```mmd
pie
  "b": 9
"A\":1
":2
accDescr: " :3
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
For blocks that keep their braces, body lines stand one step inside the line
that holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this level: mermaid.js reads these lines without their indentation, so
they are lines inside a block, one level deeper than the line that opens it. The
keyword and opener use one ordinary space, even when written touching. Prettier
puts one space before the opening brace of a block, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one-space
gap for spaces and tabs between `accDescr` and `{`. A gap made only of
whitespace has that form even across line breaks. A directive between `accDescr`
and `{` on one line is placed as under [Directives](./flowchart.md#directives).
Comment lines and semicolon layouts there keep their gaps. Plain whitespace
before the opener can join, including across physical or Unicode line
boundaries; a real comment/directive keeps its break. The form with `accDescr`,
`%% c`, and `{D}` on separate lines stays, since every version that counts
rejects the form with `accDescr %% c` and `{D}` on separate lines (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Empty whitespace-only interiors print `{}` because no text needs surrounding
whitespace. Prettier prints empty braces without interior whitespace, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives `{}` for a
description block whose interior contains only spaces and tabs. Keep
comment-only blocks with comments one level inside. In `accDescr {%% c` followed
by `}` or `D}` on the next line, `%% c` stays after `{` as description text,
since moving it to its own line one level inside the block, with `D` and `}`
also on separate lines in the second case, makes every version that counts read
it as a comment, leaving the description empty or just `D`, respectively (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Ordinary later-line text and standalone comment lines align one level inside the
line that holds the `{`. Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. The spaces, tabs, and form feeds at the end of a line of text are
dropped, since the figure of every version that counts is the same without them
(see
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
none did. The formatter keeps a whitespace character other than a space, a tab,
or a form feed at the end of a line of text, such as a no-break space, as
written where the block keeps its braces and something other than whitespace
follows it before the `}`. Elsewhere it prints it as it prints spaces and tabs
there. With a space in place of a no-break space at the end of a line that is
not the last, some of the versions that count give the figure another
description of the diagram, so the character stays (see
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the level of
these lines, since mermaid.js reads them without their indentation. Rule 1 keeps
the line breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. A line of whitespace only
becomes an empty line. The spaces and tabs at the end of the last line of text
are dropped where the closer stands on a line of its own and printed as one
space where the closer follows on that same line. A separate `}` aligns with the
line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). Directives and shared removed comment regions keep their complete
source. Trivia-bearing interiors keep their trivia. The first closing brace
still closes the block, even inside quote/backslash/hidden-looking text. A
directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says. A block on one line that holds
only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[test: accessibility blocks: pie runs before an ignored semicolon that text
follows] [test: accessibility blocks: pie runs before an ignored semicolon in a
text of two lines] [test: accessibility blocks: pie runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: pie
no-break space on the line of the brace before a directive line] [test:
accessibility blocks: pie no-break space before a comment line stays] [test:
accessibility blocks: pie no-break space before a directive line after text
stays] [test: accessibility blocks: pie no-break space in a block printed with
the colon is left out] [test: accessibility blocks: pie no-break space on the
line of the brace before a comment line] [fixture:
pie/description-blocks/block-run-before-ignored-semicolon] [fixture:
pie/description-blocks/blank-lines-at-the-ends-dropped] [fixture:
pie/description-blocks/brace-on-a-later-line] [fixture:
pie/accessibility-lines/block-with-directive-before-the-text] [test:
accessibility blocks: pie
U+2029-after-an-ignored-semicolon-before-the-brace-kept] [test: accessibility
blocks: pie spaces-after-a-U+2028-before-the-brace-kept] [test: accessibility
blocks: pie
no-break-space-between-an-ignored-semicolon-and-a-directive-converted] [test:
accessibility blocks: pie line joined by a comment line keeps its spaces] [test:
accessibility blocks: pie line joined by a comment line before the brace]

[fixture: pie/description-blocks/block-runs] [fixture:
pie/description-blocks/blank-line-run-collapsed] [fixture:
pie/description-blocks/block-empty] [fixture:
pie/description-blocks/block-columns] [fixture:
pie/description-blocks/block-opener-newline] [fixture:
pie/description-blocks/block-comment-only] [fixture:
pie/description-blocks/block-directive-only] [fixture:
pie/description-blocks/block-inner-runs-collapsed] [fixture:
pie/description-blocks/block-opener-trivia] [fixture:
pie/description-blocks/block-asymmetric] [fixture:
pie/description-blocks/block-inline-leading-lines] [fixture:
pie/description-blocks/block-first-brace] [fixture:
pie/description-blocks/block-keyword-tab] [fixture:
pie/description-blocks/block-mixed-trivia] [fixture:
pie/description-blocks/block-trailing-comment] [fixture:
pie/description-blocks/block-opener-directive] [fixture:
pie/description-blocks/block-quotes-backslashes] [fixture:
pie/description-blocks/opener-comment-mark-only-kept] [fixture:
pie/description-blocks/opener-comment-mark-with-text-kept] [fixture:
pie/description-blocks/opener-comment-break-kept] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: pie no-break-space-at-line-ends] [test: accessibility blocks: pie
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
pie line-separator-after-the-opening-brace] [test: accessibility blocks: pie
no-break-space-before-brace-one-space] [test: accessibility blocks: pie
whitespace-before-line-separators-kept] [test: accessibility blocks: pie
whitespace-at-the-end-of-the-text]

Input (escaped):
`"pie\naccDescr {\n  first\n    second\n        }\n\"Data\":2"`.

Output
([description-blocks/block-columns-output.mmd](../tests/fixtures/pie/description-blocks/block-columns-output.mmd)):

```mmd
pie
  accDescr {
    first
    second
  }
  "Data": 2
```

### Hidden yaml

Keep each yaml-block PieIgnoredText in its named header/body/section/textAfter
position, as a complete source span rather than its trivia-filtered value. The
spaces and tabs at the end of the line that opens a hidden `---` block are left
out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Preserving hidden forms in place is shared by diagram types whose specified
lexical rules have these forms; pie is the first printer to apply it. In pie,
the hidden rule consumes an immediate LF outside the node, and closing-boundary
whitespace can leave a required visible EOL. Keep closing padding where a
statement needs it (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Required exterior LF and edge blanks follow [Blank lines](#blank-lines). Keep
opaque malformed/empty/nested-looking contents, internal trivia and multiple
forms. Do not insert a break before a form: each of these edits changes what
Mermaid accepts. A break added before a form, or a form moved onto its own line,
turns the line feed that the form consumed into a visible one inside the
statement. Removing a form exposes the line feed that it consumed. Where the
form follows a statement on its line and the next statement stands on the next
line, also with comment lines between, removing the closing space lets the form
consume the line feed that the next statement needs, and every version of
mermaid.js that counts and reads such a form rejects that statement (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
for a form on lines of its own, after the header or its `showData`, before an
empty line or a directive line, or at the end of the text, no version that
counts needs the closing space, and it is left out. The closing fence of a
hidden YAML block also stays at column one: it is the closer only there, and an
indented closing fence is rejected. Ordinary opener padding can compact and a
body opener can be indented; its interior and unindented closer keep their
columns. Already-started string/title/block text retains priority.

[fixture: pie/hidden-yaml/yaml-after-space-comment-line] [fixture:
pie/hidden-yaml/yaml-after-space-empty-line] [fixture:
pie/hidden-yaml/yaml-after-space-directive-line]

Leave out the closing padding of standalone forms at the start or middle of the
body, of indented forms, of forms after the header or showData, and of forms at
EOF (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
The same boundary rule applies to hidden YAML and hidden directives. A run of
spaces and tabs between forms, or between a form and a statement or a comment
that follows it on its line, is printed as one space, where no `;` that the line
rule ignores stands before the form on that line.

[fixture: pie/hidden-yaml/yaml-section-gaps] [fixture:
pie/hidden-yaml/yaml-body] [fixture: pie/hidden-yaml/yaml-move-gap-kept]
[fixture: pie/hidden-yaml/yaml-after-space-boundary] [fixture:
pie/hidden-yaml/yaml-extra-eol] [fixture: pie/hidden-yaml/yaml-eof] [fixture:
pie/hidden-yaml/yaml-two-in-gap] [fixture:
pie/hidden-yaml/yaml-closer-indent-kept] [fixture:
pie/hidden-yaml/yaml-in-line-value] [fixture:
pie/hidden-yaml/yaml-global-trivia] [fixture: pie/hidden-yaml/yaml-empty-body]
[fixture: pie/hidden-yaml/yaml-padding] [fixture:
pie/hidden-yaml/yaml-qualifying-later-closer] [fixture:
pie/hidden-yaml/yaml-after-block] [fixture:
pie/hidden-yaml/yaml-selected-content] [fixture:
pie/hidden-yaml/yaml-followed-trivia] [fixture:
pie/hidden-yaml/body-closing-padding] [fixture:
pie/hidden-yaml/first-body-closing-padding] [fixture:
pie/hidden-yaml/indented-body-spare-lf] [fixture:
pie/hidden-yaml/header-closing-padding] [fixture:
pie/hidden-yaml/flag-closing-padding] [fixture:
pie/hidden-yaml/header-eof-closing-padding] [fixture:
pie/hidden-yaml/body-eof-closing-padding] [fixture:
pie/hidden-yaml/flag-eof-closing-padding] [fixture:
pie/hidden-yaml/inline-section-padding] [fixture:
pie/hidden-yaml/inline-two-forms-padding] [fixture:
pie/hidden-yaml/closing-line-comment-padding]

Input (escaped): `"pie\n\"Yaml\"---\nnot: [yaml\n---\n:---\nignored\n---\n7"`.

Output
([hidden-yaml/yaml-section-gaps-output.mmd](../tests/fixtures/pie/hidden-yaml/yaml-section-gaps-output.mmd)):

```mmd
pie
  "Yaml"---
not: [yaml
---
    :---
ignored
---
    7
```

### Hidden directives

Apply the same shared source/boundary reason as [Hidden yaml](#hidden-yaml) to
directive-kind PieIgnoredText. It is distinct from a Root directive. Keep
empty/punctuation/multiline forms, source gaps before colon/number/flag, global
cuts inside the range and textAfter of all five statement forms. The empty
closed suffix in `title T%%{}%%` stays too: a version of mermaid.js that counts
reads it as title text and draws `T%%{}%%`, and removing it gives the title `T`
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

A line after a hidden form of either kind that continues the statement is
indented one level deeper than the statement, as Prettier indents the line that
continues a statement after a comment at the end of a line
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)); mermaid.js does
not read this indentation. A form that follows the statement is not such a line.
A line is indented so also where it starts with a directive or a comment; the
lines inside one that holds a line break stay as written.

[fixture: pie/hidden-directives/continuation-directive-indented] [fixture:
pie/hidden-directives/continuation-directive-at-first-column-indented] [fixture:
pie/hidden-directives/continuation-directive-over-lines-indented] [fixture:
pie/hidden-directives/continuation-comment-line-indented] [fixture:
pie/hidden-directives/continuation-indented]

The lines of the header after a hidden form that stands before `showData` are
such lines too.

[fixture: pie/hidden-directives/header-continuation-indented]

[fixture: pie/hidden-directives/empty-title-suffix-kept]

A digit-glued nonqualifying closer can be a real comment, or a later closer can
qualify; preserve that classification instead of adding a boundary: a space
added after such a `}%%` would make the comment that Mermaid reads a hidden
token instead. Strings and blocks retain earlier lexical priority. Closing
spaces and spare LF remain significant where they are under
[Hidden yaml](#hidden-yaml): before a statement on the next line, also with
comment lines between (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
a closed form at EOF can gain the shared final LF. This is one of the places
where mermaid.js decides against the whitespace of rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).

[fixture: pie/hidden-directives/hidden-number-gap] [fixture:
pie/hidden-directives/hidden-before-colon] [fixture:
pie/hidden-directives/hidden-after-space] [fixture:
pie/hidden-directives/hidden-after-space-comment-line] [fixture:
pie/hidden-directives/hidden-after-space-empty-line] [fixture:
pie/hidden-directives/hidden-after-space-directive-line] [fixture:
pie/hidden-directives/hidden-after-extra-lf] [fixture:
pie/hidden-directives/hidden-after-title] [fixture:
pie/hidden-directives/hidden-after-block] [fixture:
pie/hidden-directives/hidden-eof] [fixture:
pie/hidden-directives/hidden-fallback] [fixture:
pie/hidden-directives/hidden-accdescr-line] [fixture:
pie/hidden-directives/hidden-acctitle-line] [fixture:
pie/hidden-directives/hidden-title-eof] [fixture:
pie/hidden-directives/hidden-description-eof] [fixture:
pie/hidden-directives/hidden-block-eof] [fixture:
pie/hidden-directives/hidden-multiline] [fixture:
pie/hidden-directives/hidden-global-trivia] [fixture:
pie/hidden-directives/hidden-body-standalone] [fixture:
pie/hidden-directives/hidden-later-closer] [fixture:
pie/hidden-directives/hidden-comment-cuts] [fixture:
pie/hidden-directives/hidden-split-opener] [fixture:
pie/hidden-directives/hidden-split-closer] [fixture:
pie/hidden-directives/hidden-boundary-comment] [fixture:
pie/hidden-directives/hidden-followed-trivia] [fixture:
pie/hidden-directives/body-closing-padding] [fixture:
pie/hidden-directives/first-body-closing-padding] [fixture:
pie/hidden-directives/indented-body-spare-lf] [fixture:
pie/hidden-directives/header-closing-padding] [fixture:
pie/hidden-directives/flag-closing-padding] [fixture:
pie/hidden-directives/header-eof-closing-padding] [fixture:
pie/hidden-directives/body-eof-closing-padding] [fixture:
pie/hidden-directives/flag-eof-closing-padding] [fixture:
pie/hidden-directives/inline-section-padding] [fixture:
pie/hidden-directives/inline-two-forms-padding] [fixture:
pie/hidden-directives/closing-line-comment-padding]

Input (escaped): `"pie\n\"Hidden\":%%{}%%\n7"`.

Output
([hidden-directives/hidden-number-gap-output.mmd](../tests/fixtures/pie/hidden-directives/hidden-number-gap-output.mmd)):

```mmd
pie
  "Hidden": %%{}%%
    7
```

### Comments

An inline comment stays on its line. A comment that touches what precedes it has
one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`. A `%%` that touches the text of a
`title`, `accTitle:`, or `accDescr:` line stays touching, since 10.9.8 draws the
other form differently. Where the line has no text, as in `title %%{x}%%%% c`,
the comment touches the directive and no text, and has one space before it:
`title %%{x}%% %% c`.

[fixture: pie/comments/title-without-text-directive-comment-spaced] [fixture:
pie/comments/acctitle-without-text-directive-comment-spaced] [fixture:
pie/comments/accdescr-without-text-directive-comment-spaced]

[fixture: pie/comments/touching-after-keyword-line-kept]

Standalone comments align with body statements, or at column one before the
header. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
depth of a standalone comment line inside the diagram body, as Prettier prints
the lines inside a block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. The whitespace before a `%%`
or a `%%{}%%` that follows an `accTitle` value is the exception, for the reason
that [Accessibility lines](#accessibility-lines) gives. Keep bare/triple-percent
marks; spaces and tabs at the end of the line of a comment are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Pie
native comments end at LF, retaining LS/PS inside them, because ending a comment
at U+2028 or U+2029 would expose the rest of the line as a statement and change
the drawing; strings and block interiors keep percent content, while line common
values stop at it. Common removed regions keep their complete swallowed source
and joined continuation columns, because re-indenting a continuation adds spaces
to the joined label. The whitespace at the start of the text of a comment and
the runs of whitespace inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written. The first column
reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: pie/comments/comment-text-as-written] [fixture:
pie/comments/comments-align] [fixture:
pie/comments/inline-gap-run-before-comment] [fixture: pie/comments/comment-bare]
[fixture: pie/comments/comment-value-text] [test:
pie/comments/comment-region-join] [fixture:
pie/comments/comment-section-move-attachment] [fixture:
pie/comments/comments-block-attachments] [fixture:
pie/comments/comments-final-triple]

Input (escaped):
`"pie\n\"percent %% label\":3\naccDescr {a%% text}\naccTitle: a%% real comment"`.

Output
([comments/comment-value-text-output.mmd](../tests/fixtures/pie/comments/comment-value-text-output.mmd)):

```mmd
pie
  "percent %% label": 3
  accDescr { a%% text }
  accTitle: a%% real comment
```

[fixture: pie/blank-lines/hidden-comment-whitespace]

### Directives and semicolons

Reuse [global directive opacity](./flowchart.md#directives): common removal
supplies no separator, and semicolon selection reads source segments. Keep
directives in their authored gaps, including multiline and EOF-reaching
contents. Within a printed line, place a directive as under
[Directives](./flowchart.md#directives). A closed directive that stands on one
line between the header and a statement, or between two statements, is printed
on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `pie showData %%{wrap}%% "A": 1`, `%%{wrap}%%` is printed on a line between
`pie showData` and `"A": 1`. A directive that is not closed, or that stands with
a comment, moves with the following unit: its right boundary stays touching or
separated, while its left contact is broken. A segment that holds a kept `;` is
formatted as anywhere else, except where formatting could change which `;` the
line rule ignores. The rule applies where a `:` after `style` or `classDef`, the
first one or a later one, reaches a `#` without crossing whitespace and a `;`
follows the `#` (see [Semicolons](./flowchart.md#semicolons)). So from the first
`:` after either word to the last `#` before the segment's last kept `;`, the
gaps and the padding keep whether they hold whitespace, a run becoming one plain
space so that a tab does not make the gap depend on the editor's tab setting,
and the rest of the segment follows the ordinary rules of this diagram. Text
that no part of the layout holds stays as written. For example, changing
`accDescr {style:#x;y}` to `accDescr {style: #x;y}` changes the description text
every version that counts draws (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A statement over several lines whose lines, joined with one space or with
nothing, could change which `;` the line rule ignores keeps the text of each
segment, up to its last kept `;`, as written; any other statement over several
lines is formatted like one on a single line.

[fixture: directives-and-semicolons/stretch-kept-rest-formatted] [fixture:
directives-and-semicolons/no-stretch-formatted] [fixture:
pie/directives-and-semicolons/block-style-colon-gap-kept] [fixture:
directives-and-semicolons/protected-description-tab]

The header and the first statement stay on one line where a line break between
them would change which `;` the line rule ignores. Keep every semicolon and both
style/classDef passes, case/colon-hash whitespace distinctions, Unicode segment
bounds, directive-rejoined triggers and comment semicolons. Atomic
keyword/number cuts remain specified failures.

[fixture: pie/directives-and-semicolons/native-label-value]

[fixture: pie/directives-and-semicolons/global-header-first-statement]

[fixture: pie/directives-and-semicolons/global-align] [fixture:
pie/directives-and-semicolons/global-touch] [fixture:
pie/directives-and-semicolons/global-value] [fixture:
pie/directives-and-semicolons/global-colon-brace] [fixture:
pie/directives-and-semicolons/global-multiline] [fixture:
pie/directives-and-semicolons/selected-labels] [fixture:
pie/directives-and-semicolons/selected-delete-kept] [fixture:
pie/directives-and-semicolons/selected-common] [fixture:
pie/directives-and-semicolons/selected-two-passes] [fixture:
pie/directives-and-semicolons/selected-nontriggers] [fixture:
pie/directives-and-semicolons/selected-header-statement-moved] [fixture:
pie/directives-and-semicolons/selected-comment-tail] [test:
pie/directives-and-semicolons/selected-ls-segments] [fixture:
pie/directives-and-semicolons/global-joined-trigger] [fixture:
pie/directives-and-semicolons/global-header-first-statement] [fixture:
pie/directives-and-semicolons/global-gap-sides] [fixture:
pie/directives-and-semicolons/global-value-boundaries] [fixture:
pie/directives-and-semicolons/selected-one-three-padding] [fixture:
pie/directives-and-semicolons/selected-comment-semicolon] [fixture:
pie/directives-and-semicolons/semicolon-header-gap]

Input (escaped): `"pie title style:#a;b"`.

Output
([directives-and-semicolons/selected-header-statement-moved-output.mmd](../tests/fixtures/pie/directives-and-semicolons/selected-header-statement-moved-output.mmd)):

```mmd
pie
  title style:#a;b
```

### Blank lines

Reuse [shared blank grouping](./flowchart.md#blank-lines): collapse ordinary
ASCII blank runs to one and remove ordinary document/body edge blanks. Prettier
keeps at most one ordinary blank line between statements and none at the
document or body edges, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that grouping
for ordinary blank lines. Values, directives, ignored interiors and
common-region joins keep authored blanks. Removing the leading blank before
retained YAML changes the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
After a hidden form consumes LF, keep one spare LF only when a following
statement needs it: removing that LF before the following statement is rejected
in some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
At the document end use one configured final newline; directly after the header
remove blank lines, since the header needs no EOL before its first statement.
Prettier prints `a:\n\n\n b: 1\n\n\n` in YAML as `a:\n  b: 1\n`, removing blank
lines after the opening key and leaving one final newline, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these gaps.
Elsewhere apply the ordinary blank-line rules after the spare LF: collapse a run
to one blank line and clear whitespace-only lines. The spare LF meets the
grammar. Prettier treats a line containing only spaces and tabs as a blank line,
so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) clears those
spaces and tabs and leaves at most one ordinary blank line after the required
spare LF. Unicode-only invalid body lines remain corpus failures. A directive
whose lines after the first start with `*` is the exception: the spaces at the
start of those lines change, as [Directives](./flowchart.md#directives) says.

A hidden boundary or semicolon protection can keep a statement on the header's
line; the gap after that statement's hidden suffix still lies between
statements. This includes a suffix followed by a `;` that the line rule ignores.
In `pie accTitle: %%{! style:#x}%%;`, the hidden form takes the first line feed,
so the blank line before `"a":1` stays (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: blank-lines/header-statement-hidden-then-semicolon] [fixture:
blank-lines/header-row-hidden-then-two-semicolons] [fixture:
blank-lines/header-hidden-then-semicolon-and-directive] [fixture:
blank-lines/header-hidden-then-semicolon-and-space]

[fixture: pie/blank-lines/hidden-following-blanks]

[fixture: pie/blank-lines/header-statement-hidden]

[fixture: pie/blank-lines/header-statement-semicolon]

[fixture: pie/blank-lines/hidden-document-end]

[fixture: pie/blank-lines/hidden-eof-whitespace-line]

[fixture: pie/blank-lines/hidden-body-end]

[fixture: pie/blank-lines/hidden-header-blanks]

[fixture: pie/blank-lines/hidden-comment-whitespace]

[fixture: pie/blank-lines/blank-runs] [fixture: pie/blank-lines/blank-trivia]
[fixture: pie/blank-lines/blank-literal] [fixture:
pie/blank-lines/blank-hidden-body] [fixture:
pie/blank-lines/blank-directive-content]

Input (escaped): `"\npie\n\n\n\"First\":2\n \t\n\n\"Second\":3\n\n"`.

Output
([blank-lines/blank-runs-output.mmd](../tests/fixtures/pie/blank-lines/blank-runs-output.mmd)):

```mmd
pie
  "First": 2

  "Second": 3
```

### Trailing whitespace

Reuse [C4 exterior cleanup](./c4.md#trailing-whitespace): remove harmless ASCII
padding after headers, numbers and completed blocks. Prettier removes spaces and
tabs at the end of an ordinary line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that cleanup
after headers, numbers and completed blocks. Common line edges follow Title and
Accessibility lines. Preserve label lines, directive/ignored interiors,
common-region continuations and protected semicolon text; comments follow
[Comments](#comments). A label over several lines keeps its lines, as Prettier
prints the content of a string as written. A directive whose lines after the
first start with `*` is the exception: the spaces at the start of those lines
change, as [Directives](./flowchart.md#directives) says. Spaces and tabs after a
hidden form stay only where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: pie/trailing-whitespace/trailing-exterior] [fixture:
pie/trailing-whitespace/trailing-values] [fixture:
pie/trailing-whitespace/trailing-label-trim-kept] [fixture:
pie/trailing-whitespace/trailing-hidden-eof] [fixture:
pie/trailing-whitespace/trailing-protected-prefix]

A semicolon alone does not protect a line value's trailing whitespace; the
shared semicolon-prefix rule decides which source to retain.

[fixture: pie/trailing-whitespace/line-semicolons] [fixture:
pie/trailing-whitespace/line-selected-semicolons] [fixture:
pie/trailing-whitespace/line-without-semicolons] [fixture:
pie/trailing-whitespace/header-line-semicolon]

Input (escaped): `"pie showData \t\n\"Data\" : 2 \t\naccDescr {a} \t"`.

Output
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/pie/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
pie showData
  "Data": 2
  accDescr: a
```

### Multiline values and order

Reuse [shared no wrapping](./flowchart.md#line-wrapping): a line is not wrapped,
as in a flowchart, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) that
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a pie chart too. Keep physical label lines, their continuation columns and
internal blanks; description bodies follow
[Description blocks](#description-blocks). Line breaks inside a quoted label are
label content for mermaid.js. Do not reflow long statements at printWidth or
wrap section components. A visible line break between a slice's quoted label and
colon makes mermaid.js reject the section, and a break between the colon and
number is rejected, so these components stay together even when the statement
exceeds `printWidth`. Preserve insertion order, duplicate converted labels,
prototype/numeric-looking keys, repeated/empty common assignments and zero/small
slices; reconstructing the resolved Map can change the first value.
Prototype-looking labels name real slices in mermaid.js, and numeric-looking
labels keep Map insertion order. Insertion order stays because reordering
changes the drawing; duplicate converted labels stay as written;
prototype-looking keys stay because dropping them changes the drawing;
numeric-looking keys keep their order because reordering them changes the
drawing; the last of repeated common assignments stays because dropping it
changes the accessible text; an empty common assignment that follows a value of
its keyword stays because dropping it changes the accessible text; zero and
small slices stay because dropping them changes the drawing. Swapping two
`title` lines changes the drawing. Swapping two `accTitle` lines, two `accDescr`
lines, or two `accDescr` blocks changes the accessible text.

[corpus fixture: pie/db-prototype-labels] [corpus fixture:
pie/db-numeric-label-order]

[corpus fixture: pie/gram-newline-before-colon] [corpus fixture:
pie/gram-newline-before-number]

[corpus fixture: pie/label-multiline]

[fixture: pie/multiline-values-and-order/multiline-label] [fixture:
pie/multiline-values-and-order/no-wrap] [fixture:
pie/multiline-values-and-order/order-duplicates] [fixture:
pie/multiline-values-and-order/order-sort-kept] [fixture:
pie/multiline-values-and-order/order-converted-prototype] [fixture:
pie/multiline-values-and-order/order-common-resets]

Input (escaped):
`"pie\n\"10\":3\n\"2\":4\n\"__proto__\":5\n\"constructor\":6\n'10':8\n\"a\\n\":1\n\"a\n\":7"`.

Output
([multiline-values-and-order/order-converted-prototype-output.mmd](../tests/fixtures/pie/multiline-values-and-order/order-converted-prototype-output.mmd)):

```mmd
pie
  "10": 3
  "2": 4
  "__proto__": 5
  "constructor": 6
  "10": 8
  "a\n": 1
  "a
": 7
```

### Line terminators and unicode

Reuse [shared line endings](./compatibility.md#line-endings) and
[BOM host handling](./compatibility.md#byte-order-mark): Prettier normalizes
CR/CRLF before printing and applies endOfLine afterwards. These physical
conversions preserve Mermaid reading, including in labels, blocks and hidden
consumed LF. Preserve LS/PS/NBSP/BOM in value/comment/ignored content according
to its mode: LS and PS stay as content inside strings; splitting common values
at them is rejected, and ending native comments at them changes the drawing, so
they stay there too; they stay as content inside ignored bodies and are invalid
in structural places; unprotected common value edges trim
[common whitespace as defined in the specification](../../spec/docs/common.md#notation)
at either end; for NBSP and BOM in a comment's interior whitespace,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form by
saying "The text of a comment, after its mark, is printed as written". A U+2028
inside a quoted label of a pie chart stays as written: leaving it out changes
the drawing, and replacing it with a space changes the name of the text in the
accessibility tree, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: pie: comment-interior-nbsp-bom] [test: pie: a U+2028 inside a quoted
label]

[corpus fixture: pie/review-common-all-whitespace-trim]

Plain block-opener whitespace joins.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before the `{` that opens a block: Prettier prints `class A{}`
as `class A {}`. Native colon gaps remain ASCII: a native colon gap takes only
ASCII whitespace, and NBSP there is rejected. Invalid structural Unicode stays
rejected. A leading BOM is handled by Prettier, so byte identity is not
promised.

[test: pie/line-terminators-and-unicode/eol-cr] [test:
pie/line-terminators-and-unicode/eol-crlf-hidden] [test:
pie/line-terminators-and-unicode/eol-output-cr] [test:
pie/line-terminators-and-unicode/eol-output-crlf] [test:
pie/line-terminators-and-unicode/unicode-values] [test:
pie/line-terminators-and-unicode/unicode-comments] [test:
pie/line-terminators-and-unicode/unicode-comment-split-kept] [test:
pie/line-terminators-and-unicode/unicode-opener] [test:
pie/line-terminators-and-unicode/unicode-block-empty] [test:
pie/line-terminators-and-unicode/unicode-line-trim] [test:
pie/line-terminators-and-unicode/bom-header] [test:
pie/line-terminators-and-unicode/unicode-label-boundaries] [test:
pie/line-terminators-and-unicode/unicode-ignored-bodies] [test:
pie/line-terminators-and-unicode/unicode-block-value-edges] [test:
pie/line-terminators-and-unicode/unicode-line-edges-and-internal] [test:
pie/line-terminators-and-unicode/eol-yaml-cr] [test:
pie/line-terminators-and-unicode/eol-block-crlf] [test:
pie/line-terminators-and-unicode/unicode-preheader-comment] [test:
pie/line-terminators-and-unicode/unicode-comment-region-common] [test:
pie/line-terminators-and-unicode/div-unicode-preheader-nbsp-hidden] [test:
pie/line-terminators-and-unicode/title-leading-ls] [test:
pie/line-terminators-and-unicode/title-leading-ps] [test:
pie/line-terminators-and-unicode/acctitle-leading-ls] [test:
pie/line-terminators-and-unicode/acctitle-leading-ps] [test:
pie/line-terminators-and-unicode/accdescr-leading-ls] [test:
pie/line-terminators-and-unicode/accdescr-leading-ps] [test:
pie/line-terminators-and-unicode/line-values-only-unicode]

Input (escaped):
`"pie\n\"x\u2028y\u2029z\":2\ntitle x\u2028y\naccTitle: x\u2029y\naccDescr {x\u2028y}"`.

Output (escaped):
`"pie\n  \"x\u2028y\u2029z\": 2\n  title x\u2028y\n  accTitle: x\u2029y\n  accDescr {x\u2028y}\n"`.

### Frontmatter yaml

Guard the frontmatter, because only real leading YAML supplies
title/configuration. Format safe YAML with Prettier's YAML formatter, as
Prettier does for YAML anywhere
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Keep
malformed, HTML-hazard and delimiter-producing bodies as written. YAML uses at
least one indentation character at tabWidth zero. Preserving hidden preheader
text is shared by diagram types whose specified lexical rules retain these
hidden forms before the header; pie is the first printer to apply it. Keep the
prefix, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives, including the leading LF before a `---` line, second-scan forms,
bare-line trivia and fence order: removing or moving that prefix can promote
ignored YAML into effective frontmatter. Never send PieIgnoredText to the YAML
formatter. Check written source separately from embedded effects.

[fixture: pie/frontmatter-yaml/frontmatter-safe] [fixture:
pie/frontmatter-yaml/frontmatter-invalid] [fixture:
pie/frontmatter-yaml/frontmatter-zero] [fixture:
pie/frontmatter-yaml/frontmatter-indent] [fixture:
pie/frontmatter-yaml/frontmatter-html-guard] [fixture:
pie/frontmatter-yaml/preheader-retained] [fixture:
pie/frontmatter-yaml/preheader-leading-lf] [fixture:
pie/frontmatter-yaml/preheader-second-scan] [fixture:
pie/frontmatter-yaml/frontmatter-delimiter-guard] [fixture:
pie/frontmatter-yaml/frontmatter-closing-padding] [fixture:
pie/frontmatter-yaml/frontmatter-less-than-safe] [fixture:
pie/frontmatter-yaml/preheader-malformed-yaml] [fixture:
pie/frontmatter-yaml/preheader-directive-before-yaml] [fixture:
pie/frontmatter-yaml/preheader-real-and-hidden] [fixture:
pie/frontmatter-yaml/preheader-leading-comments]

Input (escaped): `"\n---\ntitle: Hidden\n---\npie\n\"Leading\":2"`.

Output
([frontmatter-yaml/preheader-leading-lf-output.mmd](../tests/fixtures/pie/frontmatter-yaml/preheader-leading-lf-output.mmd)):

```mmd

---
title: Hidden
---
pie
  "Leading": 2
```

### Specified readings

Reuse the
[shared failure policy](./compatibility.md#inputs-read-differently-from-mermaidjs):
accepted trees format with the specification reading, and parser failures report
a syntax error in standalone files and decline Markdown embedding. Corpus inputs
marked as known divergences use the specification's acceptance and Db readings.
Raw rejection has no raw Db; opaque malformed YAML has source/tree evidence
without invented accepted effects. Hidden forms, empty labels and empty blocks
introduce no further divergence. Rejected cases stay in corpus tests, including
failure after a valid prefix.

[corpus fixture: pie/div-directive-number] [corpus fixture:
pie/div-atomic-semicolon-number] [corpus fixture:
pie/div-review-frontmatter-html-cross-label] [corpus fixture:
pie/div-review-yaml-leading-invalid] [corpus fixture: pie/div-detect-c4-label]
[corpus fixture: pie/div-preheader-retained-yaml-bare-ls] [corpus fixture:
pie/recover-lexer-after-parser]

For example, input `"pie\n\"Atom\":1%%{init: {}}%%2"` reports a standalone
syntax error. No repaired output is supplied; Markdown leaves the payload to its
host.

### Final newline

Reuse the [shared file ending](./c4.md#final-newline) for a predictable
terminator: ordinary accepted files end with one configured newline.
Header-only, sections, closed blocks, empty common values, bare/triple-percent
comments and closed hidden forms use this path. A closed hidden token may
consume the appended LF and satisfy EOL at EOF. A directive that is not closed
gains the final line break too. Ordinary terminal blank runs disappear, while
protected hidden/preheader boundaries stay. A final LF may change raw C4
detection without changing the specified pie reading.

[fixture: pie/final-newline/final-newline] [fixture:
pie/final-newline/final-bare] [fixture: pie/final-newline/final-global-open]
[fixture: pie/final-newline/final-hidden-space] [fixture:
pie/final-newline/markdown-top-payload] [fixture:
pie/final-newline/markdown-nested-payload] [fixture:
pie/final-newline/markdown-final-hidden-limit] [fixture:
pie/final-newline/final-section-without-lf] [fixture:
pie/final-newline/final-block] [fixture: pie/final-newline/final-common-empty]
[corpus fixture: pie/header-only] [corpus fixture: pie/acctitle-eof]

Input (escaped): `"pie\n\"End\":2\n\n\n"`.

Output
([final-newline/final-newline-output.mmd](../tests/fixtures/pie/final-newline/final-newline-output.mmd)):

```mmd
pie
  "End": 2
```

### Markdown fences

Reuse [shared Markdown integration](./compatibility.md#markdown-code-blocks):
apply pie rules to the dedented payload, while Markdown supplies
list/quote/fence indentation. Fixed top-level, list and quote hosts check
multiline labels/blocks, zero/tabs, hidden gaps/boundaries, retained preheaders,
real YAML and textual semicolon/directive groups. The host trims final
code-block-line padding and controls EOL, including declined payloads; a final
hidden-boundary space may disappear where no later statement needs EOL. This
host limit does not authorize trimming an interior hidden boundary. Check host
output/idempotence separately from payload Db, tree and source.

[test: pie Markdown: top-level] [test: pie Markdown: list] [test: pie Markdown:
quote] [test: pie Markdown: zero] [test: pie Markdown: tabs] [test: pie
Markdown: hidden-gap] [test: pie Markdown: hidden-boundary] [test: pie Markdown:
preheader] [test: pie Markdown: frontmatter] [test: pie Markdown:
global-and-semicolons] [test: pie Markdown: final-comment] [test: pie Markdown:
final-hidden-padding] [test: pie Markdown: rejected]

Input (escaped): `"```mermaid\npie showData \"Fence\":2\n```\n"`.

Output (escaped): `"```mermaid\npie showData\n  \"Fence\": 2\n```\n"`.
