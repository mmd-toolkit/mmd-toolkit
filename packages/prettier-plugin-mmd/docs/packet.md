# Packet formatting rules

Japanese version: [packet.ja.md](./packet.ja.md)

The 26 adopted items use the written AST and shared layouts, without runtime
Mermaid calls or output reparsing. Invisible characters and physical CR use
escaped fixed tests.

## Rules

### Header

Keep the authored `packet` or `packet-beta` keyword at column one. Move an
ordinary first statement below it, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print a statement written on the
line of the header on a line of its own. A header at column one is easier to
find than an indented one. Only `packet` requires a following boundary; removing
it is rejected, so never create a glued spelling. A hidden form between the
header and the statement stands as under
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands), and
the lines that [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)
keeps take precedence. Keep the authored synonym: some versions that count read
`packet-beta` only (see
[The names of a header](./compatibility.md#the-names-of-a-header) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: packet/header/header-packet]

[fixture: packet/header/header-beta]

[fixture: packet/header/header-global-boundary]

Input (escaped): `" \tpacket \t\n0:\"Head\"\n"`.

Output
([header/header-packet-output.mmd](../tests/fixtures/packet/header/header-packet-output.mmd)):

```mmd
packet
  0: "Head"
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary
statements and standalone comments/global directives one configured step below
the header, as Prettier prints the lines inside a block. The body is flat:
published rows add no source nesting. `tabWidth: 0` gives zero spaces, and
`useTabs` gives one tab even at width zero, because packet columns have no
grammatical meaning. Other value continuation columns, hidden closers and the
hidden forms of a retained prefix stay written; YAML uses the shared positive
minimum.

[fixture: packet/indentation/indent-default]

[fixture: packet/indentation/indent-four]

[fixture: packet/indentation/indent-zero]

[fixture: packet/indentation/indent-tabs]

[fixture: packet/indentation/indent-zero-tabs]

Input (escaped): `"packet\n0:\"Indent\"\n       1:\"Next\"\n"`.

Output
([indentation/indent-default-output.mmd](../tests/fixtures/packet/indentation/indent-default-output.mmd)):

```mmd
packet
  0: "Indent"
  1: "Next"
```

### Statements one per line

Print each ordinary statement on its own line, as a
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form), which
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
here. Splitting a common line value before an apparent later keyword changes the
accessible text; do not split that text. Semicolons are not packet separators.
Invalid adjacent blocks or block/common forms follow the shared failure path
rather than being repaired.

A `;` on the line of the header, such as one in a string, does not by itself
keep a statement there (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: packet/statements-one-per-line/inline-title]

[fixture: packet/statements-one-per-line/beta-title]

[fixture: packet/statements-one-per-line/line-owns-keyword]

[corpus fixture: packet/gram-same-line-blocks]

[corpus fixture: packet/end-block-semicolon]

[corpus fixture: packet/common-block-needs-eol]

[corpus fixture: packet/gram-visible-newline-in-block]

[corpus fixture: packet/comment-inside-range]

[corpus fixture: packet/gram-empty-description-in-block]

Input (escaped): `"packet title Inline topic"`.

Output
([statements-one-per-line/inline-title-output.mmd](../tests/fixtures/packet/statements-one-per-line/inline-title-output.mmd)):

```mmd
packet
  title Inline topic
```

### Block forms and order

Keep `start-end`, `start` and `+count` as their three authored AST forms, except
that a range whose two ends are written the same is printed as the position
alone: `3-3` is `3`, since mermaid.js reads both the same and the examples in
its documentation write the position alone 7 times against none of the range
with equal ends (see
[Spellings that are drawn the same](./compatibility.md#other-spellings-of-a-keyword-or-of-a-punctuation-mark)).
A range with something other than whitespace and the `-` between its ends is not
printed as the position alone: a hidden YAML block there stays as written, and a
directive is placed as under [Directives](./flowchart.md#directives). The range
dash has no space beside it, so a directive there touches both units (see
[Directives between tokens](./compatibility.md#directives-between-tokens)).

[fixture: packet/block-forms-and-order/equal-range-single] [fixture:
packet/block-forms-and-order/equal-range-yaml-between-ends-kept] [fixture:
packet/block-forms-and-order/equal-range-yaml-after-single] [fixture:
packet/range-dash/directive-beside-dash] [fixture:
packet/range-dash/dash-global-after]

Keep every occurrence in order, repeated labels and empty common assignments.
Never merge or reconstruct statements: deleting empty assignments changes the
drawing. Repeated labels at different positions stay because merging or deleting
an occurrence changes the drawing.

[corpus fixture: packet/db-same-label]

[fixture: packet/block-forms-and-order/block-three-forms]

[fixture: packet/block-forms-and-order/keep-interleaving]

[fixture: packet/block-forms-and-order/row-split-kept]

[fixture: packet/block-forms-and-order/cap-unpublished-kept]

Input (escaped):
`"packet\n+2:\"relative\"\n2:\"single\"\n3-3:\"equal range\"\n"`.

Output
([block-forms-and-order/block-three-forms-output.mmd](../tests/fixtures/packet/block-forms-and-order/block-three-forms-output.mmd)):

```mmd
packet
  +2: "relative"
  2: "single"
  3: "equal range"
```

### Range dash

Print ordinary range gaps with no spaces, as `0-15`, so the numeric range reads
as one visual unit. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts no spaces or tabs beside the `-` that joins the start and the end of a
range of numbers, since `0 - 15` reads as a subtraction. A directive beside the
`-` is placed as under [Directives](./flowchart.md#directives), so it touches
both sides. Preserve hidden boundaries instead of tightening them: a consumed LF
is not an ordinary space. For `0%%{!left}%% -%%{!right}%% 2:"Hidden dash"`, the
space before `-` stays, since some of the versions of mermaid.js that count
reject `0%%{!left}%%-%%{!right}%%2:"Hidden dash"` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: packet/range-dash/dash-tight] [fixture:
range-dash/directive-beside-dash]

[fixture: packet/range-dash/dash-hidden]

[fixture: packet/range-dash/dash-global-before]

[fixture: packet/range-dash/dash-global-after]

Input (escaped): `"packet\n0 \t- 2 : \"Dash\"\n"`.

Output
([range-dash/dash-tight-output.mmd](../tests/fixtures/packet/range-dash/dash-tight-output.mmd)):

```mmd
packet
  0-2: "Dash"
```

### Relative plus

Print ordinary plus/count gaps without a space, as `+3`, so the prefix and
relative length read together. The plus is a prefix operator, and
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) writes no space after
it, as Prettier prints `x = + 3;` as `x = +3;`; a directive written between the
plus and the count does not make it two things. Keep the count digits as
written. A large number such as `9007199254740993` is already in the form that
[rule 3](./printed-form.md#3-a-spelling) gives the digits of a number, with no
zero at its start and no separator, so its digits stay. A directive between the
`+` and the count is placed as under [Directives](./flowchart.md#directives), so
it touches both. Hidden forms retain their contact and consumed LF. For
`+%%{!count}%% 3:"Hidden plus"`, the space after the hidden form stays, since
some of the versions of mermaid.js that count reject
`+%%{!count}%%3:"Hidden plus"` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: packet/relative-plus/plus-tight] [fixture:
relative-plus/directive-beside-plus]

[fixture: packet/relative-plus/plus-hidden]

[fixture: packet/relative-plus/plus-global-after]

[fixture: packet/relative-plus/plus-directive-tight]

Input (escaped): `"packet\n+ \t3 :\"Plus\"\n"`.

Output
([relative-plus/plus-tight-output.mmd](../tests/fixtures/packet/relative-plus/plus-tight-output.mmd)):

```mmd
packet
  +3: "Plus"
```

### Block colons

Print `0-15: "Source Port"`, `16: "Flag"` and `+3: "Payload"`: zero ordinary
spaces before the colon, one after it, without column alignment (see
[Padding that lines a column up](./printed-form.md#padding-that-lines-a-column-up)).
Each line adds a block, so the colon is not the colon of a key, and it can be
read as a mark that stands between the range and its label. The examples in the
documentation of mermaid.js decide the whitespace before it (step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)): of the
examples that write a space after the colon, 29 write no space before it and
none writes one (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
A directive in the gap after the colon has a space on each side, as under
[Directives between tokens](./compatibility.md#directives-between-tokens):
`0:  %%{wrap}%%  "A"` is printed `0: %%{wrap}%% "A"`. A hidden directive in that
gap takes the space before it as well, and so does a directive that follows it
where the hidden one and the label are on one line:
`0:%%{!owner}%%%%{wrap}%% "A"` is printed `0: %%{!owner}%% %%{wrap}%% "A"`.
Where a line break stands between them, what follows the hidden directive stays
as written. Hidden directives that touch one another are one form, which stays
as written: `0:%%{!a}%%%%{!b}%% "A"` is printed `0: %%{!a}%%%%{!b}%% "A"`.
Elsewhere a hidden form keeps the boundaries of its gap. For
`0%%{!before}%% :%%{!after}%% "Gap"`, the space before `:` stays, since some of
the versions of mermaid.js that count reject `0%%{!before}%%:%%{!after}%% "Gap"`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: packet/block-colons/colon-compact]

[fixture: packet/block-colons/lined-up-colons]

[fixture: packet/block-colons/colon-hidden] [fixture:
packet/block-colons/colon-hidden-directive-touching] [fixture:
packet/block-colons/colon-hidden-directive-joined-opener] [fixture:
packet/block-colons/colon-directive-before-hidden-directive] [fixture:
packet/block-colons/colon-directive-after-hidden-directive] [fixture:
packet/block-colons/colon-directive-after-hidden-directive-line-break] [fixture:
packet/block-colons/colon-directive-between-hidden-directives] [fixture:
packet/block-colons/colon-hidden-directives-touching]

[fixture: packet/block-colons/colon-global-after]

Input (escaped):
`"packet\n0 - 2 \t:  \"Range\"\n3 \t:\t'Single'\n+ 2 :\"Relative\"\n"`.

Output
([block-colons/colon-compact-output.mmd](../tests/fixtures/packet/block-colons/colon-compact-output.mmd)):

```mmd
packet
  0-2: "Range"
  3: "Single"
  +2: "Relative"
```

### Quotes

Keep complete StringLiteral source spans with empty labels and escapes, apart
from the runs of spaces and tabs that are printed as one space (see
[Label content](#label-content)); a string between `'` is printed between `"`,
unless its text holds a `'`, a `"`, a line break, U+2028, U+2029, a backquote,
`#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. A string also stays between `'` where mermaid.js
would read the added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Other re-encoding
would require new escape/preprocessing choices. Quote-looking common values
remain literals, not strings to requote.

[fixture: packet/quotes/quotes-one-form]

[fixture: packet/quotes/single-quote-sensitive-kept]

[fixture: packet/quotes/quotes-single-option]

Input (escaped):
`"packet\n0:'single \"quote\"'\n1:\"double 'quote'\"\n2:''\n3:\"\"\n"`.

Output
([quotes/quotes-one-form-output.mmd](../tests/fixtures/packet/quotes/quotes-one-form-output.mmd)):

```mmd
packet
  0: 'single "quote"'
  1: "double 'quote'"
  2: ""
  3: ""
```

### Label content

Keep label padding, escapes, HTML, entities and hidden-looking text as the
complete source range, including internal common trivia. A run of spaces and
tabs inside the label of a field is printed as one space, however the field is
written: by a single position, a range, or a count (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: packet/label-content/label-padding] [fixture:
packet/label-content/label-tabs-collapsed] [fixture:
packet/label-content/range-label-runs-collapsed] [fixture:
packet/label-content/range-label-tabs-collapsed] [fixture:
packet/label-content/count-label-runs-collapsed] [fixture:
packet/label-content/count-one-label-runs-collapsed] [fixture:
packet/label-content/count-label-tabs-collapsed] [fixture:
packet/label-content/count-one-label-tabs-collapsed] [fixture:
packet/label-content/equal-range-label-runs] [fixture:
packet/label-content/equal-range-yaml-between-ends-label-runs-collapsed]
[fixture: packet/label-content/range-directive-label-runs-collapsed]

Decoding entity text in a label changes the SVG; decoding HTML entity text
changes the drawing. Physical line endings alone follow the shared host policy.

[fixture: packet/label-content/label-padding]

[fixture: packet/label-content/label-escapes]

[fixture: packet/label-content/label-html-entity]

[fixture: packet/label-content/label-hidden-looking]

Input (escaped): `"packet\n0:\"  A  B\t C  \"\n1:\" \t \"\n"`.

Output
([label-content/label-padding-output.mmd](../tests/fixtures/packet/label-content/label-padding-output.mmd)):

```mmd
packet
  0: " A B C "
  1: " "
```

### Numbers

Print the written unsigned digits of start/end/count rather than
NumericLiteral.value. Preserve zero, precision-losing integers and overflow
digits. Rounded doubles can print rejected exponent/Infinity syntax; the
exponent spelling is rejected. Invalid leading-zero, decimal, signed or exponent
inputs remain corpus failures.

[fixture: packet/numbers/number-zero]

[fixture: packet/numbers/number-precision]

[fixture: packet/numbers/number-overflow]

[fixture: packet/numbers/number-exponent]

[corpus fixture: packet/gram-leading-zero]

[corpus fixture: packet/gram-zero-range]

[corpus fixture: packet/db-precision-rounded]

[corpus fixture: packet/db-overflow-wide]

Input (escaped): `"packet\n0-0:\"Zero\"\n"`.

Output
([numbers/number-zero-output.mmd](../tests/fixtures/packet/numbers/number-zero-output.mmd)):

```mmd
packet
  0: "Zero"
```

### Title

Print `title`, one space and a nonempty value trimmed at common-whitespace
edges; null or whitespace-only values print bare `title`. For equivalent
exterior whitespace, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives one space between `title` and its value for spaces and tabs, as Prettier
prints `return  x` as `return x;`, while keeping interior text, quotes and
escapes, apart from a run of spaces and tabs inside the value, which is printed
as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Quotes in title text stay because removing them changes the drawing; backslashes
stay because mermaid.js rejects decoding them. With no title text, spaces and
tabs after `title` stand at the end of the line, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them. Never
take a value from the next physical line, even across blank/comment/directive
gaps. Keep empty final assignments and frontmatter fallback; protected
trivia/hidden boundaries take precedence. Where only directives follow the text
of a title, they are printed with one space before each that has spaces or tabs
before it, and the spaces and tabs after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment. The spaces and tabs after the final directive stand at the
end of the line, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes them.

[corpus fixture: packet/title-quotes]

[fixture: title/title-directives-end-blanks-dropped] [fixture:
packet/title/title-trim]

[fixture: packet/title/title-null]

[fixture: packet/title/title-no-next]

[fixture: packet/title/title-literal]

[fixture: packet/title/title-frontmatter]

Input (escaped): `"packet\ntitle\t  Topic  words \t\n"`.

Output
([title/title-trim-output.mmd](../tests/fixtures/packet/title/title-trim-output.mmd)):

```mmd
packet
  title Topic words
```

### Accessibility lines

Reuse the shared compact form `accTitle: value` / `accDescr: value`: the colon
touches its keyword, with one space before a trimmed nonempty value; empty
values end at the colon. This keeps consistent exterior spacing without changing
interior text or comment attachment, except that a run of spaces and tabs inside
the value of an `accDescr` or of an `accTitle` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but for a tab that stands alone in an `accTitle`, which stays, since the tooltip
shows it.

[fixture: packet/accessibility-lines/acc-title-single-tab-kept]

An accessibility line gives the diagram one accessible title or description, so
its colon is a key colon:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) places it, for spaces
and tabs, against the keyword with one space before a nonempty value.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) also removes the
spaces and tabs at the line end, so an empty value ends at the colon. Braces
after the colon are line text. Never join a next-line value; hidden suffixes and
protected groups keep their gaps. Where only directives follow the text of the
value, they are printed with one space before each that has spaces or tabs
before it, and the spaces and tabs after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment. The spaces and tabs after the final directive stand at the
end of the line, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes them.

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
packet/accessibility-lines/a11y-lines]

[fixture: packet/accessibility-lines/a11y-empty-next]

[corpus fixture: packet/common-line-no-next-value]

[corpus fixture: packet/common-comment-gap]

Input (escaped):
`"packet\naccTitle \t:  Access  words \t\naccDescr\t:  Details  words \t\n"`.

Output
([accessibility-lines/a11y-lines-output.mmd](../tests/fixtures/packet/accessibility-lines/a11y-lines-output.mmd)):

```mmd
packet
  accTitle: Access words
  accDescr: Details words
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
For blocks that keep their braces,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between the keyword and the opening brace, as Prettier prints
`class A{}` as `class A {}`. Plain opener whitespace can join across physical or
Unicode lines; real opener trivia keeps its break.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this for a
comment or a directive written on a line of its own, with nothing after it on
that line, between the parts of a statement: it stays on a line of its own, as
Prettier keeps a comment line there. Moving a removed comment region beside
`accDescr` makes it a native comment that no version that counts can read
between the keyword and `{` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
so the opening gap keeps the comment region on its own line. Whitespace-only
interiors become `{}` because no text needs surrounding whitespace. Prettier
prints empty objects and arrays with no interior whitespace, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives `{}` for a
description body containing only spaces and tabs. A comment line in a block that
holds only comment and directive lines stays on a line of its own: on the line
of the `{`, mermaid.js reads the comment as the text of the description
(`accDescr {%% removed comment` has the description `%% removed comment`), and,
where the comment stands on a line of its own, a `}` after it on that line is
part of the comment, so that the block ends at a `}` on a later line, and where
none follows, mermaid.js rejects the input. The directive lines of such a block
stay on lines of their own:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts each line inside
a block on a line of its own. A bare `%%` line inside a description block is
accessible-description text in the mermaid.js Db, so the block retains it:
removing it changes the description. Ordinary description body and standalone
comment lines align one level inside the line that holds the `{`, since the Db
removes indentation after LF.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. Print the lines of an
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
its own and printed as one space where the closer follows on that same line. A
separate `}` aligns with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). Directives and shared removed comment regions keep their complete
source. Quotes, backslashes and hidden-looking text do not protect the first
closing brace. A directive whose lines after the first start with `*` is the
exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[test: accessibility blocks: packet runs before an ignored semicolon that text
follows] [test: accessibility blocks: packet runs before an ignored semicolon in
a text of two lines] [test: accessibility blocks: packet runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: packet
no-break space before a comment line is left out] [test: accessibility blocks:
packet no-break space before a directive line after text is left out] [test:
accessibility blocks: packet no-break space in a block printed with the colon is
left out] [test: accessibility blocks: packet no-break space on the line of the
brace before a comment line] [fixture:
packet/description-blocks/block-run-before-ignored-semicolon] [fixture:
packet/description-blocks/blank-lines-at-the-ends-dropped] [fixture:
packet/description-blocks/brace-on-a-later-line] [test: accessibility blocks:
packet line joined by a comment line keeps its spaces] [test: accessibility
blocks: packet line joined by a comment line before the brace]

[corpus fixture: packet/common-block-bare]

[corpus fixture: packet/lex-block-native-comment-inline-gap]

[fixture: packet/description-blocks/description-gaps] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: packet no-break-space-at-line-ends] [test: accessibility blocks: packet
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
packet line-separator-after-the-opening-brace] [test: accessibility blocks:
packet no-break-space-before-brace-one-space] [test: accessibility blocks:
packet whitespace-before-line-separators-kept] [test: accessibility blocks:
packet whitespace-at-the-end-of-the-text]

[fixture: packet/description-blocks/description-columns]

[fixture: packet/description-blocks/blank-line-run-collapsed]

[fixture: packet/description-blocks/description-trivia] [fixture:
packet/description-blocks/comment-and-directive-lines] [corpus fixture:
packet/lex-description-comment-after-open] [corpus fixture:
packet/lex-description-close-on-comment-line] [corpus fixture:
packet/lex-description-close-on-comment-line-later-close]

[corpus fixture: packet/lex-description-directive-only]

[fixture: packet/description-blocks/description-bare]

[corpus fixture: packet/lex-description-hidden-first-brace]

[fixture: packet/description-blocks/description-opener-global]

[fixture: packet/description-blocks/description-opener-comment]

[test: packet/description-blocks/description-empty]

[test: packet/description-blocks/description-opener]

[corpus fixture: packet/lex-description-quoted-close]

[corpus fixture: packet/accdescr-block-escaped-close]

Input (escaped):
`"packet\naccDescr{A}\naccDescr   {  B  }\naccDescr {C }\naccDescr{ D}\n"`.

Output
([description-blocks/description-gaps-output.mmd](../tests/fixtures/packet/description-blocks/description-gaps-output.mmd)):

```mmd
packet
  accDescr: A
  accDescr: B
  accDescr: C
  accDescr: D
```

### Multiline values

Do not wrap components or values at printWidth: mermaid.js rejects a visible LF
inserted between block components, and existing label line breaks stay as
written. Keep existing physical label lines, their continuation columns and
internal blanks. Description bodies use the shared indentation above; hidden
consumed LFs use their boundary rules.

[fixture: packet/multiline-values/long-no-wrap]

[fixture: packet/multiline-values/multiline-label]

Input (escaped):
`"packet\n0-30:\"Long authored label with enough words to exceed a narrow width\"\n"`.

Options: `{"printWidth": 20}`.

Output
([multiline-values/long-no-wrap-output.mmd](../tests/fixtures/packet/multiline-values/long-no-wrap-output.mmd)):

```mmd
packet
  0-30: "Long authored label with enough words to exceed a narrow width"
```

### Comments

Ordinary standalone comments align one body step in, or at column one before the
header. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
depth of a standalone comment line inside the diagram body, as Prettier prints
the lines inside a block. Inline comments keep their line. A comment that
touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Preserve marks and content;
spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Native
comments end at physical LF/CR, keeping LS/PS as content. Earlier strings/blocks
own percent text; common lines stop at it. Common removed regions keep complete
source and joined columns, because moving them can change ownership. The first
column reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: packet/comments/comments-placement]

[fixture: packet/comments/comments-value]

[fixture: packet/comments/comments-common-region]

[test: packet/comments/comments-ls-ps]

Input (escaped):
`"packet\n0:\"A%%B\"\naccDescr { A%%B }\ntitle Text%%comment\n"`.

Output
([comments/comments-value-output.mmd](../tests/fixtures/packet/comments/comments-value-output.mmd)):

```mmd
packet
  0: "A%%B"
  accDescr { A%%B }
  title Text %%comment
```

[fixture: packet/comments/hidden-comment-indentation]

### Global directives

Use shared Root directive attachment and preserve opaque content, order,
component boundaries and value-internal text. Swapping two `init` directives
that set the same option changes the drawing. Within a printed line, place a
directive as under [Directives](./flowchart.md#directives). A closed directive
that stands on one line between the header and a statement, or between two
statements, is printed on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `packet %%{wrap}%%accDescr {}`, `%%{wrap}%%` is printed on a line between
`packet` and `accDescr {}`. A directive that is not closed, or that stands with
a comment, moves with the following unit: its right boundary stays touching or
separated, while its left contact is broken.

[fixture: packet/global-directives/header-to-body]

[fixture: packet/global-directives/header-to-empty-description] [fixture:
packet/global-directives/split-with-unclosed-word-directive]

Ordinary standalone starts align one body step in; multiline interiors and
EOF-reaching endings stay written. The interior of a directive stays as written
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints the interior of a block comment as written, except where the interior has
several lines and every line after the first, the line of the closing mark
included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone directive line inside the diagram body, as Prettier prints the lines
inside a block. Common removal supplies no separator, and deleting init can
change row configuration. Native hidden DIRECTIVE stays a separate owned node.

[fixture: packet/global-directives/global-positions] [fixture:
packet/global-directives/directive-star-interior-moved]

[fixture: packet/global-directives/global-in-values]

[fixture: packet/global-directives/global-standalone]

[corpus fixture: packet/directive-unclosed-after-header]

[fixture: packet/global-directives/global-multiline]

Input (escaped):
`"packet\n0%%{wrap}%%:\t\"Global\"\naccTitle%%{wrap}%%: Access\naccDescr%%{wrap}%%{ Detail }\n"`.

Output
([global-directives/global-positions-output.mmd](../tests/fixtures/packet/global-directives/global-positions-output.mmd)):

```mmd
packet
  0%%{wrap}%%: "Global"
  accTitle %%{wrap}%%: Access
  accDescr %%{wrap}%%: Detail
```

### Hidden yaml

Keep every yaml-block PacketIgnoredText once at its
textBeforeHeader/body/named-gap/textAfter owner, as its complete source span.
The spaces and tabs at the end of the line that opens a hidden `---` block are
left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Preserve consumed LF outside the range, and the closing padding where a
statement needs it (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)):
moving or trimming a required boundary can reject a following statement.
Exterior spare LF and edge blanks follow [Blank lines](#blank-lines). Never
format its opaque body as YAML or add LF before it. A line break before hidden
YAML between `+` and its count adds a visible LF between block components, which
mermaid.js rejects, so that hidden form keeps its inline position. Ordinary body
openers may indent; internal and closing columns stay. An ordinary hidden YAML
opener uses one level of body indentation. Mermaid.js does not recognize an
indented fence as the end of hidden YAML, so the closing fence stays at column
one. Preserve empty/three-fence matches, multiple forms, later qualifying
closers and global cuts. Earlier values retain lexical priority.

[corpus fixture: packet/hidden-yaml-indent-close]

[fixture: packet/hidden-yaml/yaml-gap-count]

[fixture: packet/hidden-yaml/yaml-gap-end]

[fixture: packet/hidden-yaml/yaml-body]

[fixture: packet/hidden-yaml/yaml-suffix-space]

[fixture: packet/hidden-yaml/yaml-suffix-spare]

[fixture: packet/hidden-yaml/yaml-suffix-eof]

[fixture: packet/hidden-yaml/yaml-three-fences]

[fixture: packet/hidden-yaml/yaml-two-forms]

[fixture: packet/hidden-yaml/yaml-later-closer]

[fixture: packet/hidden-yaml/yaml-global-cut]

[fixture: packet/hidden-yaml/yaml-all-range-gaps]

[fixture: packet/hidden-yaml/yaml-beta-header]

[fixture: packet/hidden-yaml/yaml-eof-padding]

[corpus fixture: packet/hidden-yaml-adjacent-eof]

[corpus fixture: packet/hidden-yaml-title-absorbed]

[corpus fixture: packet/hidden-yaml-in-label]

[corpus fixture: packet/hidden-yaml-in-description]

[corpus fixture: packet/hidden-yaml-acctitle-absorbed]

[corpus fixture: packet/hidden-yaml-accdescr-absorbed]

[corpus fixture: packet/lex-yaml-common-comment]

Input (escaped): `"packet\n+---\nopaque count\n---\n2:\"Ycount\"\n"`.

Output
([hidden-yaml/yaml-gap-count-output.mmd](../tests/fixtures/packet/hidden-yaml/yaml-gap-count-output.mmd)):

```mmd
packet
  +---
opaque count
---
    2: "Ycount"
```

### Hidden directives

Apply the same shared source/boundary preservation to directive-kind
PacketIgnoredText, distinct from Root directives. Keep all range/single/relative
interior gaps, except the gap after the colon (see
[Block colons](#block-colons)), seven statement suffix kinds, header contact and
body forms after visible EOL. Keep arbitrary/multiline bodies, later qualifying
closers, multiple forms and global cuts. The space after the last hidden form of
a statement stays where another statement follows on the next line: without it
the hidden form takes the line break, and some of the versions that count reject
the next statement (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This is one of the places where mermaid.js decides against the whitespace of
rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
Glued nonqualifying or unclosed forms can remain native Comments: adding a
boundary could change their classification.

A line after a hidden form of either kind that continues the statement is
indented one level deeper than the statement, as Prettier indents the line that
continues a statement after a comment at the end of a line
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)); mermaid.js does
not read this indentation. A form that follows the statement is not such a line.
A line is indented so also where it starts with a directive or a comment; the
lines inside one that holds a line break stay as written.

[fixture: packet/hidden-directives/continuation-directive-indented] [fixture:
packet/hidden-directives/continuation-indented]

[fixture: packet/hidden-directives/hidden-all-range-gaps]

[fixture: packet/hidden-directives/hidden-single-gaps]

[fixture: packet/hidden-directives/hidden-relative-gaps]

[fixture: packet/hidden-directives/hidden-header]

[fixture: packet/hidden-directives/hidden-body]

[fixture: packet/hidden-directives/hidden-suffix-range]

[fixture: packet/hidden-directives/hidden-suffix-single]

[fixture: packet/hidden-directives/hidden-suffix-relative]

[fixture: packet/hidden-directives/hidden-common-suffixes]

[fixture: packet/hidden-directives/hidden-multiple]

[fixture: packet/hidden-directives/hidden-later-close]

[fixture: packet/hidden-directives/hidden-fallback]

[fixture: packet/hidden-directives/hidden-unclosed-comment]

[fixture: packet/hidden-directives/hidden-global-inside]

[fixture: packet/hidden-directives/hidden-eof-padding]

[corpus fixture: packet/hidden-directive-empty-adjacent]

[corpus fixture: packet/lex-directive-body-separators]

[corpus fixture: packet/lex-hidden-after-visible-eol]

Input (escaped):
`"packet\n0%%{!d}%% -%%{!e}%% 1%%{!c}%% :%%{!l}%% \"Dgaps\"\n"`.

Output
([hidden-directives/hidden-all-range-gaps-output.mmd](../tests/fixtures/packet/hidden-directives/hidden-all-range-gaps-output.mmd)):

```mmd
packet
  0%%{!d}%% -%%{!e}%% 1%%{!c}%% : %%{!l}%% "Dgaps"
```

### Retained prefix

Keep the prefix whenever textBeforeHeader contains a hidden form, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives, including the leading LF before a `---` line, passed bare-line trivia,
second-scan forms and real/hidden order. Removing leading LF can promote ignored
YAML into effective title/configuration or malformed frontmatter. A prefix with
only ordinary passed comments uses shared root cleanup.

[fixture: packet/retained-prefix/prefix-retain]

[fixture: packet/retained-prefix/prefix-real-hidden]

[fixture: packet/retained-prefix/prefix-second-scan]

[fixture: packet/retained-prefix/prefix-between-retained]

Input (escaped):
`"\n---\ntitle: Ignored title\nconfig: {packet: {bitsPerRow: 8}}\n---\npacket\n0-9:\"Prefix\"\n"`.

Output
([retained-prefix/prefix-retain-output.mmd](../tests/fixtures/packet/retained-prefix/prefix-retain-output.mmd)):

```mmd

---
title: Ignored title
config: {packet: {bitsPerRow: 8}}
---
packet
  0-9: "Prefix"
```

### Semicolons

Keep every semicolon except those that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) drops. A segment
that holds a kept `;` is formatted as anywhere else, except where formatting
could change which `;` the line rule ignores. The rule applies where a `:` after
`style` or `classDef`, the first one or a later one, reaches a `#` without
crossing whitespace and a `;` follows the `#` (see
[Semicolons](./flowchart.md#semicolons)). So from the first `:` after either
word to the last `#` before the segment's last kept `;`, the gaps and the
padding keep whether they hold whitespace, a run becoming one space, and the
rest of the segment follows the ordinary rules of this diagram. Text that no
part of the layout holds stays as written. A statement over several lines whose
lines, joined with one space or with nothing, could change which `;` the line
rule ignores keeps the text of each segment, up to its last kept `;`, as
written; any other statement over several lines is formatted like one on a
single line.

[fixture: semicolons/line-end-ignored-semicolon-dropped] [fixture:
semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted]

The header and the first statement stay on one line where a line break between
them would change which `;` the line rule ignores. Both style/classDef passes,
case, colon/hash whitespace, repetitions, Unicode segment bounds and
directive-rejoined triggers keep their reading. Removing one selected semicolon
can select another and change the drawing; atomic cuts remain failures.

[fixture: packet/semicolons/native-field-value]

[fixture: packet/semicolons/semicolons-text]

[fixture: packet/semicolons/semicolons-trigger]

[fixture: packet/semicolons/semicolons-header-statement-moved]

[fixture: packet/semicolons/semicolons-nontrigger]

[fixture: packet/semicolons/semicolons-global-rejoin]

[fixture: packet/semicolons/semicolons-component]

[fixture: packet/semicolons/semicolons-comment-crossing]

[test: packet/semicolons/semicolons-ls-segment]

Input (escaped):
`"packet\ntitle Text;;\naccTitle: Access;\naccDescr: Detail;;\n0:\"Label;\"\n"`.

Output
([semicolons/semicolons-text-output.mmd](../tests/fixtures/packet/semicolons/semicolons-text-output.mmd)):

```mmd
packet
  title Text;;
  accTitle: Access;
  accDescr: Detail;;
  0: "Label;"
```

### Blank lines

Collapse ordinary internal ASCII blank runs to one blank line and remove
ordinary document/body edge blanks, also around comments. Prettier prints at
most one blank line between items and none at block edges in JavaScript, CSS,
YAML and Markdown, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives the ordinary blank-line form. The LF consumed by a hidden form is a
separate grammatical boundary. Keep value, block, directive and hidden interiors
and common-region joins: those breaks belong to content or source roles. After a
hidden form consumes LF, keep one spare LF only when a following statement needs
it: removing that LF before the following statement is rejected. At the document
end use one configured final newline; directly after the header remove blank
lines, since the header needs no EOL before its first statement. By
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), body-edge blank
lines are removed and the text ends with one line break, as Prettier prints
Markdown `\n\nA\n\n\n\nB\n\n\n` as `A\n\nB\n`. Elsewhere apply the ordinary
blank-line rules after the spare LF: collapse a run to one blank line and clear
whitespace-only lines. The spare LF meets the grammar. A directive whose lines
after the first start with `*` is the exception: the spaces at the start of
those lines change, as [Directives](./flowchart.md#directives) says.

Semicolon protection can keep a statement on the header's line; the gap after
that statement's hidden suffix still lies between statements.

[fixture: packet/blank-lines/hidden-following-blanks]

[fixture: packet/blank-lines/header-statement-hidden]

[fixture: packet/blank-lines/header-statement-semicolon]

[fixture: packet/blank-lines/header-statement-directive-line]

[fixture: packet/blank-lines/hidden-document-end]

[fixture: packet/blank-lines/hidden-body-end]

[fixture: packet/blank-lines/hidden-header-blanks]

[fixture: packet/blank-lines/hidden-comment-blanks]

[fixture: packet/blank-lines/hidden-comment-whitespace]

[fixture: packet/blank-lines/blanks-collapse]

[fixture: packet/blank-lines/blanks-comments]

[fixture: packet/blank-lines/blanks-values]

Input (escaped): `"\n\npacket\n\n\n0:\"Blank\"\n \t\n\n1:\"Group\"\n\n"`.

Output
([blank-lines/blanks-collapse-output.mmd](../tests/fixtures/packet/blank-lines/blanks-collapse-output.mmd)):

```mmd
packet
  0: "Blank"

  1: "Group"
```

### Trailing whitespace

Remove harmless exterior ASCII padding after ordinary headers, completed blocks
and description closers, giving ordinary line ends one form. Common line edges
use their compact layouts. A directive whose lines after the first start with
`*` is the exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says. Preserve value continuation lines,
directives, hidden interiors and protected segments; comments follow
[Comments](#comments). Spaces and tabs after a hidden form stay only where a
statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: packet/trailing-whitespace/trailing-safe]

[fixture: packet/trailing-whitespace/trailing-comment]

[fixture: packet/trailing-whitespace/trailing-multiline]

Input (escaped): `"packet \t\n0:\"Exterior\" \t\naccDescr { Detail } \t\n"`.

Output
([trailing-whitespace/trailing-safe-output.mmd](../tests/fixtures/packet/trailing-whitespace/trailing-safe-output.mmd)):

```mmd
packet
  0: "Exterior"
  accDescr: Detail
```

### Frontmatter yaml

Use shared guarded YAML formatting only for safe real frontmatter. The `---`
lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Keep
malformed, HTML-hazard or delimiter-producing bodies as written. Equivalent YAML
quoting can otherwise become invalid after Mermaid HTML conversion. YAML uses a
positive indentation minimum even at tabWidth zero because nested values and
block scalars need indentation. Hidden YAML never enters this formatter.

[fixture: packet/frontmatter-yaml/frontmatter-safe]

[fixture: packet/frontmatter-yaml/frontmatter-html-guard]

[fixture: packet/frontmatter-yaml/frontmatter-indent]

[fixture: packet/frontmatter-yaml/frontmatter-zero-min]

[fixture: packet/frontmatter-yaml/frontmatter-malformed]

[fixture: packet/frontmatter-yaml/frontmatter-delimiter-producing]

Input (escaped):
`"---\ntitle: \"<a b=\\\"c\\\">\"\n---\npacket\n0:\"Html guard\"\n"`.

Output
([frontmatter-yaml/frontmatter-html-guard-output.mmd](../tests/fixtures/packet/frontmatter-yaml/frontmatter-html-guard-output.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
packet
  0: "Html guard"
```

### Line terminators and unicode

Use shared host line endings: normalize physical CR/CRLF and emit configured
endOfLine, including inside labels, blocks, hidden text and frontmatter.
LS/PS/NBSP/BOM retain their lexical roles as content; common line edges trim and
plain block-opener whitespace can join. Invalid native Unicode gaps stay
rejected. Prettier removes/restores a leading BOM, so an opening-fence BOM can
promote YAML; a repeated closing-fence BOM can fail. Byte identity is not
guaranteed.

[corpus fixture: packet/line-ls-between]

[corpus fixture: packet/lex-yaml-bom-both-fences] [corpus fixture:
packet/space-count-bom]

[test: packet/line-terminators-and-unicode/eol-cr]

[test: packet/line-terminators-and-unicode/eol-crlf-label]

[test: packet/line-terminators-and-unicode/eol-crlf-hidden]

[test: packet/line-terminators-and-unicode/eol-cr-yaml-block]

[test: packet/line-terminators-and-unicode/eol-output-crlf]

[test: packet/line-terminators-and-unicode/eol-output-cr]

[test: packet/line-terminators-and-unicode/unicode-values]

[test: packet/line-terminators-and-unicode/unicode-line-trim]

[test: packet/line-terminators-and-unicode/bom-header]

[test: packet/line-terminators-and-unicode/unicode-hidden-content]

[test: packet/line-terminators-and-unicode/unicode-common-interiors]

[test: packet/line-terminators-and-unicode/eol-frontmatter]

[test: packet/line-terminators-and-unicode/bom-frontmatter-opening]

Input (escaped): `"packet\r0:\"Physical\"\r"`.

Output (escaped): `"packet\n  0: \"Physical\"\n"`.

### Final newline

End ordinary accepted files with one configured newline for a predictable file
ending, including header-only inputs, common lines, empty blocks, comments and
closed hidden forms. Remove ordinary terminal blank runs. Keep required
prefix/consumed-LF boundaries. A directive that is not closed gains the final
line break too. A final LF can change raw C4 detection while keeping the
specified packet reading.

[corpus fixture: packet/spec-packet-c4580507]

[fixture: packet/final-newline/final-statement]

[fixture: packet/final-newline/final-comment]

[corpus fixture: packet/spec-packet-7426afc4]

[corpus fixture: packet/c4container-header-comment-eof]

[corpus fixture: packet/c4component-header-comment-eof]

[corpus fixture: packet/div-c4-hidden-suffix-eof]

Input (escaped): `"packet\n0:\"Final\"\n\n"`.

Output
([final-newline/final-statement-output.mmd](../tests/fixtures/packet/final-newline/final-statement-output.mmd)):

```mmd
packet
  0: "Final"
```

### Specified readings

Use the
[six specified divergences](../../spec/docs/diagrams/packet.md#known-divergences):
atomic directive/selected-semicolon cuts remain failures; frontmatter HTML uses
body-only conversion; opaque embedded data, C4 detection and bare-percent
preheader trivia use their specified readings. Text bitsPerRow that changes
acceptance is excluded only by the specified comparison path, retaining site
configuration, title and other settings. Raw rejection supplies no raw Db.
Hidden forms, empty labels and empty descriptions add no divergence. Standalone
failures report a syntax error without output; Markdown declines embedding,
leaving the payload to its host.

[corpus fixture: packet/directive-header-middle]

[corpus fixture: packet/div-selected-title-interior]

[corpus fixture: packet/frontmatter-invalid]

[corpus fixture: packet/div-html-frontmatter-value]

[corpus fixture: packet/c4container-label]

[corpus fixture: packet/bare-before-header-ls]

[corpus fixture: packet/config-frontmatter-fraction]

[corpus fixture: packet/config-frontmatter-overrides-site]

[test: packet/specified-readings/div-bare-unicode]

For example, `packet\ntit%%{wrap}%%le Atomic\n` reports a syntax error; no
repaired output is supplied.

### Markdown fences

Apply packet rules to the dedented payload through the shared Markdown route;
the host supplies fence/list/quote indentation and EOL. Check actual host
output/idempotence separately from payload Db, tree and source. Markdown trims
final code-block-line padding, and the formatter prints no space after a final
hidden form; spaces and tabs after a hidden form inside the payload stay only
where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Rejected payloads follow the host unchanged-code path.

[test: packet Markdown: top-level]

[test: packet Markdown: list]

[test: packet Markdown: quote]

[test: packet Markdown: zero]

[test: packet Markdown: tabs]

[test: packet Markdown: hidden-gap]

[test: packet Markdown: hidden-boundary]

[test: packet Markdown: preheader]

[test: packet Markdown: frontmatter]

[test: packet Markdown: global-and-semicolons]

[test: packet Markdown: final-comment]

[test: packet Markdown: final-hidden-padding]

[test: packet Markdown: rejected]

Input (escaped): `"```mermaid\npacket 0:\"Fence\"\n```\n"`.

Output (escaped): `"```mermaid\npacket\n  0: \"Fence\"\n```\n"`.
