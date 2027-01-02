# Info formatting rules

Japanese version: [info.ja.md](./info.ja.md)

The 20 adopted items use the written AST and the existing shared printer.
Invisible characters and physical CR examples are escaped test cases.

## Rules

### Header

Print exact `info` at column one and a written `showInfo` after one space. A
header at column one is easier to find than an indented one. Join ordinary
whitespace and line breaks before the flag;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `info` and its flag, as Prettier prints `return  x` as
`return x;`; never add or remove the flag. Comments, global directives, hidden
forms and protected segments are not crossed, and a directive between `info` and
its flag on one line is placed as under [Directives](./flowchart.md#directives).
A comment takes the rest of its line, as a line comment does in Prettier, so
`showInfo` after a comment line stays on the next line: in `info %% c showInfo`
the comment would take the flag.

[fixture: info/header/header-only] [fixture:
info/header/directive-before-the-flag]

[fixture: info/header/header-flag-inline]

[fixture: info/header/header-flag-next-line]

[fixture: info/header/header-comment-before-flag]

[corpus fixture: info/header-lf]

[corpus fixture: info/header-inline-flag]

[corpus fixture: info/header-flag-next-line]

Input (escaped): `" \tinfo  \n"`.

Output
([header/header-only-output.mmd](../tests/fixtures/info/header/header-only-output.mmd)):

```mmd
info
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary body
statements and standalone comments/directives one configured step below the
header, as Prettier prints the lines inside a block. `tabWidth: 0` gives zero
spaces; `useTabs` gives one tab even at width zero, because info columns have no
grammatical meaning. Value continuation columns, hidden interiors/closers and
the hidden forms of a retained prefix follow their preservation rules. YAML uses
the shared positive minimum. The reason is the one of
[Frontmatter](./compatibility.md#frontmatter): a block scalar whose text line is
not indented is rejected, as in `---`, `title: |`, `T`, `---`, and `info`.

[fixture: info/indentation/indent-default]

[fixture: info/indentation/indent-four]

[fixture: info/indentation/indent-zero]

[fixture: info/indentation/indent-tabs]

[fixture: info/indentation/indent-zero-tabs]

Input (escaped): `"info\ntitle Topic\n%% note\n%%{wrap}%%\naccTitle: Access\n"`.

Output
([indentation/indent-default-output.mmd](../tests/fixtures/info/indentation/indent-default-output.mmd)):

```mmd
info
  title Topic
  %% note
  %%{wrap}%%
  accTitle: Access
```

### Statements one per line

Move an ordinary first common statement below the header and print common
statements one per line, in written order with every occurrence:
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form, as a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print each statement on a line of
its own, also one written on the line of the header. Empty titles, accessibility
lines and description blocks remain statements even though the public Db is
empty. A keyword already consumed by a line value remains value text. A hidden
form between statements stands as under
[Where a hidden form stands](./compatibility.md#where-a-hidden-form-stands), and
protected groups take precedence.

[fixture: info/statements-one-per-line/first-title-inline]

[fixture: info/statements-one-per-line/first-after-flag-inline]

[fixture: info/statements-one-per-line/order-and-empty]

[fixture: info/statements-one-per-line/same-line-keyword-content]

Input (escaped): `"info title Topic\n"`.

Output
([statements-one-per-line/first-title-inline-output.mmd](../tests/fixtures/info/statements-one-per-line/first-title-inline-output.mmd)):

```mmd
info
  title Topic
```

### Title

Print `title`, one space and a value trimmed at its common-whitespace edges; a
null or whitespace-only value prints bare `title`. For equivalent exterior
whitespace, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one
space between `title` and its value for spaces and tabs, as Prettier prints
`return  x` as `return x;`, and a run of spaces and tabs inside the value is
printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Never take a value from the next physical line, including across empty, comment
or directive lines:
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
each statement its own line, as a
[packet diagram](./packet.md#statements-one-per-line) prints separate statements
on separate lines, including an empty title followed by an accessibility line.
Trivia-bearing values, hidden suffixes and semicolon protection retain their
source boundaries. `title T%% c` is printed `title T %% c`. Where only
directives follow the text of a title, they are printed with one space before
each that has spaces or tabs before it, and the spaces and tabs after the last
one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
A directive is a mark of the kind of a block comment, and Prettier prints a
block comment that follows something on its line with one space before it and
with nothing after the last one at the end of the line (`x = 1;   /* c */   ` is
printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before each directive that has spaces or tabs before it, and removes the spaces
and tabs after the last closed directive of a title. The one space written on
each side of a directive between two words of the text stays:
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it, as Prettier
prints `x = 1 /* c */ + 2;` with one space on each side of the comment.

[fixture: title/title-directive-between-words]

[fixture: title/title-directives-end-blanks-dropped] [fixture:
info/title/title-trim]

[fixture: info/title/title-whitespace]

[test: info/title/title-unicode-edges]

[fixture: info/final-newline/final-common]

[fixture: info/title/title-next-empty-line]

[fixture: info/title/title-next-comment-directive]

[fixture: info/title/title-next-unclosed-directive]

[fixture: info/statements-one-per-line/order-and-empty]

[fixture: info/title/title-comment-edge]

[corpus fixture: info/title-empty]

[corpus fixture: info/lex-title-one-space]

[corpus fixture: info/lex-title-directive-only]

Input (escaped): `"info\ntitle\t   Topic  words \t\n"`.

Output
([title/title-trim-output.mmd](../tests/fixtures/info/title/title-trim-output.mmd)):

```mmd
info
  title Topic words
```

### Accessibility lines

Reuse the [shared accessibility layout](./pie.md#accessibility-lines): the colon
touches `accTitle` or `accDescr`, followed by one space and the trimmed nonempty
value. An accessibility line gives the diagram its one accessible title or
description, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
prints the colon, for spaces and tabs, as the colon of a key: no space before it
and one before a nonempty value. Empty values end at the colon. This consistent
compact form preserves interior text, except that a run of spaces and tabs
inside an `accDescr:` or `accTitle:` text is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A brace after the colon remains line content. Empty values never take the next
physical line across blank/comment/directive gaps:
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
each statement its own line, as a
[packet diagram](./packet.md#statements-one-per-line) prints an empty
accessibility line and the next statement on separate lines; hidden suffixes and
protected gaps remain. Where only directives follow the text of the value, they
are printed with one space before each that has spaces or tabs before it, and
the spaces and tabs after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
A directive is a mark of the kind of a block comment, and Prettier prints a
block comment that follows something on its line with one space before it and
with nothing after the last one at the end of the line (`x = 1;   /* c */   ` is
printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before each directive that has spaces or tabs before it, and removes the spaces
and tabs after the last closed directive of an accessibility value.

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
info/accessibility-lines/a11y-lines]

[fixture: info/accessibility-lines/a11y-empty]

[fixture: info/accessibility-lines/a11y-next-forms]

[fixture: info/accessibility-lines/a11y-next-unclosed-directive]

[fixture: info/accessibility-lines/a11y-line-braces]

[fixture: info/accessibility-lines/a11y-touching-comment]

[test: info/accessibility-lines/a11y-unicode-edges]

[fixture: info/accessibility-lines/a11y-only-directive]

Input (escaped):
`"info\naccTitle \t:  Access  words \t\naccDescr\t:   Details  words  \n"`.

Output
([accessibility-lines/a11y-lines-output.mmd](../tests/fixtures/info/accessibility-lines/a11y-lines-output.mmd)):

```mmd
info
  accTitle: Access words
  accDescr: Details words
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
For blocks that keep their braces, separate the keyword and opening brace with
one space so the block boundary is clear. Collapse exterior runs to one space,
including plain opener whitespace across physical or Unicode line boundaries.
The `accDescr` keyword takes a description block, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives spaces and tabs
before its opening brace the one-space gap that Prettier prints between a
keyword and what it takes. Real opener trivia keeps its break and uses the
shared continuation indentation. For example, `accDescr`, `%% c` and `{D}` on
successive lines stay separate, since some of the versions that count reject
`accDescr %% c` followed by `{D}` on the next line (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Empty whitespace-only blocks print `{}` because no text needs surrounding
spaces. Prettier prints empty braces without interior whitespace, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives a description
block of spaces and tabs the form `{}`. Comment-only blocks keep their comments
one level inside. A separate `}` aligns with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). Ordinary description body and standalone comment lines align one
level inside the line that holds the `{`; LF indentation is absent from the Db.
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
before a comment after something on its line. An info diagram draws no
description, so a U+2028 or a U+2029 between the braces of the block, outside
comments and directives, is written as a line break, and the lines that this
makes are printed as the other lines of the block are: `accDescr {A`, U+2028,
and `B}` are printed as the block of the lines `A` and `B`. Every version that
counts that reads the block with the character draws the same figure with the
line break (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
One that ends a directive that is not closed stays, since mermaid.js removes
directives before it reads anything else, and without the character such a
directive can run on: `accDescr {%%{x: {A`, U+2028, and `B}` is kept.
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
says when one at the start or the end of the text is dropped. The spaces and
tabs before a `;` that the line rule ignores are printed as the other runs of
the text are, with the exceptions at the end of the text below. At the end of
the text of a block that is not printed with the colon there are exceptions (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).
Where only whitespace follows up to a `}` on a line of its own, the whitespace
before a `;` that the line rule ignores is printed as one space. Where such a
`;` stands on the line that holds both `accDescr` and the `{`, the block stays
as written if another `;`, with only whitespace and directives between them,
stands before it. Where only whitespace and directives follow such a `;` up to a
`}` on its line, the whitespace before the `;` is not printed. The block stays
as written, though, after another `;` with only whitespace and directives
between them, and where a whitespace character other than a space or a tab
stands between the `;` and a directive after it. The block also stays as written
where the line of the `}` holds a `;` that the line rule ignores after another
`;` with only whitespace and directives between them. Where the block does not
stay as written, one space stands before the `}` where whitespace stood before
it, and none where none did. Rule 1 keeps the line breaks between the lines of
text, as it keeps each line inside a block on a line of its own.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. The spaces and tabs at the
end of the last line of text are dropped where the closer stands on a line of
its own and printed as one space where the closer follows on that same line.
Directives and shared removed comment regions keep their complete source. Quotes
and backslashes do not protect the first closing brace. A directive whose lines
after the first start with `*` is the exception: the spaces at the start of
those lines change, as [Directives](./flowchart.md#directives) says.

[test: info: a U+2028 that ends such a directive in a comment, in a description
block] [test: info: a U+2028 that ends such a directive in the text of a
description block] [test: info: a U+2028 after a `%%{` that starts no directive,
in a description block] [test: accessibility blocks: info runs before an ignored
semicolon that text follows] [test: accessibility blocks: info runs before an
ignored semicolon in a text of two lines] [test: accessibility blocks: info runs
before an ignored semicolon that only a directive follows] [test: accessibility
blocks: info no-break space before a comment line is left out] [test:
accessibility blocks: info no-break space before a directive line after text is
left out] [test: accessibility blocks: info no-break space in a block printed
with the colon is left out] [test: accessibility blocks: info no-break space on
the line of the brace before a comment line] [fixture:
info/description-blocks/block-run-before-ignored-semicolon] [fixture:
info/description-blocks/blank-lines-at-the-ends-dropped] [fixture:
info/blank-lines/blank-line-run-after-opener-text-collapsed] [fixture:
info/description-blocks/brace-on-a-later-line]

[fixture: info/description-blocks/block-gap-presence] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: info no-break-space-at-line-ends] [test: accessibility blocks: info
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
info line-separator-after-the-opening-brace] [test: accessibility blocks: info
no-break-space-before-brace-one-space] [test: accessibility blocks: info
line-separators-written-as-line-breaks] [test: accessibility blocks: info
line-separators-before-comment-lines] [test: accessibility blocks: info
line-separator-in-a-directive-kept] [test: accessibility blocks: info
line-separator-before-a-semicolon-and-the-brace] [test: accessibility blocks:
info whitespace-at-the-end-of-the-text]

[test: info/description-blocks/block-opener-multiline]

[test: info/description-blocks/block-empty]

[fixture: info/description-blocks/block-columns] [fixture:
info/description-blocks/block-trailing-whitespace]

[fixture: info/description-blocks/block-comment-only]

[fixture: info/description-blocks/block-opener-trivia]

[fixture: info/description-blocks/block-opener-comment]

[fixture: info/description-blocks/block-first-close]

[corpus fixture: info/lex-block-directive-only]

Input (escaped):
`"info\naccDescr{D}\naccDescr   {  D  }\naccDescr {D }\naccDescr{ D}\n"`.

Output
([description-blocks/block-gap-presence-output.mmd](../tests/fixtures/info/description-blocks/block-gap-presence-output.mmd)):

```mmd
info
  accDescr: D
  accDescr: D
  accDescr: D
  accDescr: D
```

### Authored values

Print InfoLiteral source rather than decoding or reconstructing it. Keep case,
quotes, escapes, HTML and entities, and the whitespace inside a value, even
though info publishes no common values. A run of spaces and tabs is printed as
one space inside a `title` (see [Title](#title)), inside an `accTitle:` text,
and inside an `accDescr:` text, also that of a block with one line of text,
which is printed as an `accDescr:` line (see
[Accessibility lines](#accessibility-lines),
[Description blocks](#description-blocks), and
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
The lines of a block with several lines of text stay as written. `singleQuote`
does not rewrite quotes and `printWidth` does not wrap values, since a line is
not wrapped
([forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)). A
quote or a backslash in a value is a character of its text and no string syntax,
and the characters of a text are no spelling (see
[A spelling](./printed-form.md#3-a-spelling)). Physical multiline block content
retains line breaks, with body margins following
[Description blocks](#description-blocks).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the level of
these lines, since mermaid.js reads them without their indentation, and keeps
the line breaks between the lines of text, since mermaid.js keeps them in the
value. A range cut by common trivia keeps its complete source without
duplicating that trivia.

[fixture: info/authored-values/literal-quotes-escapes]

[fixture: info/title/title-trim] [fixture: info/accessibility-lines/a11y-lines]
[fixture: info/description-blocks/block-one-line-runs-collapsed] [fixture:
info/authored-values/block-lines-runs-kept]

[test: info/authored-values/literal-html-entity]

[fixture: info/authored-values/literal-no-wrap]

[fixture: info/authored-values/literal-single-quote-option]

[corpus fixture: info/title-open-quote]

[corpus fixture: info/line-ls-block]

Input (escaped):
`"info\ntitle \"open\\q\naccTitle: 'one\\n' \"two\"\naccDescr: \\u0041 \\t\n"`.

Output
([authored-values/literal-quotes-escapes-output.mmd](../tests/fixtures/info/authored-values/literal-quotes-escapes-output.mmd)):

```mmd
info
  title "open\q
  accTitle: 'one\n' "two"
  accDescr: \u0041 \t
```

### Hidden yaml

Keep yaml-block InfoIgnoredText as its complete source span at its owner:
textBeforeHeader, textBeforeShowInfo, body or textAfter. The spaces and tabs at
the end of the line that opens a hidden `---` block are left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Preserve consumed LF outside the range, and the closing padding where a
statement needs it (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)):
deleting required boundaries can remove EOL and reject the next statement.
Exterior spare LF and edge blanks follow [Blank lines](#blank-lines). Never
insert a break before a form or format its opaque body as YAML. Ordinary opener
indentation can change; interiors and unindented closers retain columns. An
indented `---` closes no hidden yaml, so indenting a closer gets the text
rejected by some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Empty bodies, multiple forms, nonqualifying earlier closers and global cuts
retain their written extent. A block that opens on the header line stays there:
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves it where it
is, as Prettier keeps a comment that is written after a statement, as in
`x = 1; // c`, on that line. Earlier line/block values keep priority over
hidden-looking text.

[fixture: info/hidden-yaml/yaml-before-flag]

[fixture: info/hidden-yaml/yaml-body-no-flag]

[fixture: info/hidden-yaml/yaml-after-flag]

[fixture: info/hidden-yaml/yaml-block-space]

[fixture: info/hidden-yaml/yaml-block-spare]

[fixture: info/hidden-yaml/yaml-block-eof]

[fixture: info/hidden-yaml/yaml-opener-padding]

[fixture: info/hidden-yaml/yaml-two-forms]

[fixture: info/hidden-yaml/yaml-later-qualifying-closer]

[fixture: info/hidden-yaml/yaml-global-cuts]

[fixture: info/hidden-yaml/yaml-looking-block-content]

[fixture: info/hidden-yaml/yaml-looking-line-content]

[fixture: info/hidden-yaml/yaml-header-eof-padding]

[fixture: info/hidden-yaml/yaml-flag-eof-padding]

[fixture: info/hidden-yaml/yaml-body-eof-padding]

[fixture: info/hidden-yaml/yaml-body-closing-space]

[fixture: info/hidden-yaml/yaml-closer-inline-statement]

[corpus fixture: info/lex-yaml-three-fences]

Input (escaped): `"info\n---\nx: ignored\n---\nshowInfo\n"`.

Output
([hidden-yaml/yaml-before-flag-output.mmd](../tests/fixtures/info/hidden-yaml/yaml-before-flag-output.mmd)):

```mmd
info
  ---
x: ignored
---
showInfo
```

### Hidden directives

Apply the same source and boundary preservation to directive-kind
InfoIgnoredText, separately from Root directives. Preserve its owner,
arbitrary/multiline body, global cuts, and consumed/spare LF, and the closing
padding where a statement needs it (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form));
an ordinary standalone body opener stands at the surrounding statements' level,
since [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment
line at the level of the lines around it and applies that level to directive
lines too. A space between the glued forms of
`info %%%{wrap}%%%{! %%{wrap}%% !}%%%{wrap}%%%` is rejected:
`info % %%{wrap}%% %{! %%{wrap}%% !}% %%{wrap}%% %` and the text with one space
after the first directive are rejected by some of the versions that count, and
the others read none of the three texts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
All four common statements retain hidden textAfter forms. The spaces and tabs
after such a form stay only where the statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)),
and a spare LF only where the next statement needs it (see
[Blank lines](#blank-lines)). For example, some of the versions that count
reject the text without the trailing space after `title Topic%%{}%%` when
`accTitle: Access` follows on the next line (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This is one of the places where mermaid.js decides against the whitespace of
rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
Forms after visible EOL belong to the body. Keep fallback comments classified as
comments: adding a boundary to a glued closer could revive a swallowed flag.

[fixture: info/hidden-directives/hidden-body]

[fixture: info/hidden-directives/hidden-title-space]

[fixture: info/hidden-directives/hidden-acctitle-spare]

[fixture: info/hidden-directives/hidden-accdescr-space]

[fixture: info/hidden-directives/hidden-block-spare]

[fixture: info/hidden-directives/hidden-title-eof]

[fixture: info/hidden-directives/hidden-acctitle-eof]

[fixture: info/hidden-directives/hidden-accdescr-eof]

[fixture: info/hidden-directives/hidden-block-eof]

[test: info/hidden-directives/hidden-multiline-later-closer]

[fixture: info/hidden-directives/hidden-two-tail]

[fixture: info/hidden-directives/hidden-global-cuts]

[fixture: info/hidden-directives/hidden-title-spare]

[fixture: info/hidden-directives/hidden-acctitle-space]

[fixture: info/hidden-directives/hidden-accdescr-spare]

[fixture: info/hidden-directives/hidden-block-space]

[fixture: info/hidden-directives/hidden-header-eof-padding]

[fixture: info/hidden-directives/hidden-flag-eof-padding]

[fixture: info/hidden-directives/hidden-body-closing-space]

[fixture: info/hidden-directives/hidden-after-visible-eol]

[corpus fixture: info/hidden-directive-body]

[corpus fixture: info/hidden-directive-close-glued]

[corpus fixture: info/hidden-directive-unclosed]

Input (escaped): `"info showInfo\n%%{! ignored }%%\ntitle Topic\n"`.

Output
([hidden-directives/hidden-body-output.mmd](../tests/fixtures/info/hidden-directives/hidden-body-output.mmd)):

```mmd
info showInfo
  %%{! ignored }%%
  title Topic
```

### Comments

Ordinary standalone body comments start one step in, and inline comments stay on
their line. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
depth of a standalone comment line inside the diagram body, as Prettier prints
the lines inside a block. Preheader comments start at column one. A run of
spaces and tabs before an inline comment becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. The first column reads better
than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`. Preserve marks and contents;
spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Native
comments end at physical LF, keeping LS/PS. A bare percent line inside an
earlier block may be value text. Common removed regions retain swallowed source
and continuation columns. The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. Protected segments override alignment.

[fixture: info/comments/comments-align] [fixture:
info/comments/directive-star-interior-moved]

[fixture: info/comments/comments-inline] [fixture:
info/comments/inline-gap-run-before-comment]

[test: info/comments/comments-bare-triple]

[fixture: info/comments/comments-value-priority]

[test: info/comments/comments-common-region-join]

Input (escaped): `"    %% before\ninfo\n       %% body\naccTitle: Access\n"`.

Output
([comments/comments-align-output.mmd](../tests/fixtures/info/comments/comments-align-output.mmd)):

```mmd
%% before
info
  %% body
  accTitle: Access
```

[fixture: info/comments/hidden-comment-indentation]

### Global directives

Keep opaque Root directive source and order because common removal joins the
surrounding text, and because the later of two `init` directives that set the
same key decides the figure: reversing `theme: dark` and `theme: default` draws
another figure. Within a printed line, place a directive as under
[Directives](./flowchart.md#directives). A closed directive that stands on one
line between the header and a statement, or between two statements, is printed
on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `info %%{wrap}%%accDescr {}`, `%%{wrap}%%` is printed on a line between
`info` and `accDescr {}`. A directive that is not closed, or that stands with a
comment, moves with the following unit: its right boundary stays touching or
separated, while its left contact is broken.

[fixture: info/global-directives/header-to-body]

[fixture: info/global-directives/header-to-empty-description] [fixture:
info/global-directives/split-with-unclosed-word-directive]

Align only an ordinary standalone start one body step in.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone directive line inside the diagram body, as Prettier prints the lines
inside a block. Keep complete component boundaries and value-internal
directives, multiline contents, malformed init arguments and the contents of
EOF-reaching directives. The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. Do not gather, reformat or delete them: an init directive can change
configuration even though info’s Db remains empty.

[fixture: info/global-directives/global-colon-brace] [fixture:
info/global-directives/directive-star-interior-moved]

[fixture: info/global-directives/global-inside-values]

[fixture: info/global-directives/global-config-align]

[fixture: info/global-directives/global-multiline]

[fixture: info/global-directives/global-unclosed-word]

[corpus fixture: info/directive-header-space-control]

[corpus fixture: info/directive-invalid-init]

[corpus fixture: info/directive-unclosed-after-header]

Input (escaped):
`"info\naccTitle%%{wrap}%%: Access\naccDescr%%{wrap}%%{ D }\n"`.

Output
([global-directives/global-colon-brace-output.mmd](../tests/fixtures/info/global-directives/global-colon-brace-output.mmd)):

```mmd
info
  accTitle %%{wrap}%%: Access
  accDescr %%{wrap}%%: D
```

### Semicolons

Keep every semicolon. A segment that holds a kept `;` is formatted as anywhere
else, except where formatting could change which `;` the line rule ignores. The
rule reads a segment from the first `:` after `style` or `classDef` to the last
`#` before its last kept `;`, with no whitespace between the `:` and the `#`
(see [Semicolons](./flowchart.md#semicolons)), so the gaps and the padding
inside that stretch keep whether they hold whitespace, a run becoming one space,
and the rest of the segment follows the ordinary rules of this diagram. Text
that no part of the layout holds stays as written. A statement over several
lines whose lines, joined with one space or with nothing, could change which `;`
the line rule ignores keeps the text of each segment, up to its last kept `;`,
as written; any other statement over several lines is formatted like one on a
single line.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted]

The header and the first statement stay on one line where a line break between
them would change which `;` the line rule ignores, because moving a trigger can
change semicolon selection and acceptance. Both style/classDef passes, case and
colon/hash whitespace, Unicode segment bounds and directive-rejoined triggers
keep their reading. A semicolon is not a general info statement separator.

[fixture: info/semicolons/native-description-value]

[fixture: info/semicolons/semicolon-line-values]

[fixture: info/semicolons/semicolon-style-classdef]

[fixture: info/semicolons/semicolon-opener-selected]

[fixture: info/semicolons/semicolon-component-boundaries]

[fixture: info/semicolons/semicolon-brace-boundary]

[fixture: info/semicolons/semicolon-nontriggers]

[test: info/semicolons/semicolon-unicode-segments]

[fixture: info/semicolons/semicolon-comment-crossing]

[fixture: info/semicolons/semicolon-directive-crossing]

[corpus fixture: info/style-block-end-semicolon]

[corpus fixture: info/style-block-end-directive]

Input (escaped): `"info\ntitle A;; ;\naccTitle: B;\naccDescr: C;;\n"`.

Output
([semicolons/semicolon-line-values-output.mmd](../tests/fixtures/info/semicolons/semicolon-line-values-output.mmd)):

```mmd
info
  title A;; ;
  accTitle: B;
  accDescr: C;;
```

### Blank lines

Collapse ordinary internal ASCII blank runs to one and remove ordinary
document/body edge blanks. Prettier prints at most one blank line between
statements and none at the start or end of a text or block, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives ordinary ASCII
blank lines the same limits. Apply this around comments too. Values, directives,
hidden interiors and common-region joins keep their breaks, since these can
affect source roles. After a hidden form consumes LF, keep one spare LF only
when a following statement needs it: removing it between statements is rejected
in some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
At the document end use one configured final newline; directly after the header
remove blank lines, since the header needs no EOL before its first statement.
Prettier removes blank lines at the start of a block and ends the text with one
line break, as it prints `function f(){\n\nx();\n\n}\n\n` without those blank
lines, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
same form here. Elsewhere apply the ordinary blank-line rules after the spare
LF: collapse a run to one blank line and clear whitespace-only lines. The spare
LF meets the grammar. A directive whose lines after the first start with `*` is
the exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

Semicolon protection can keep a statement on the header's line; the gap after
that statement's hidden suffix still lies between statements.

[fixture: info/blank-lines/hidden-following-blanks]

[fixture: info/blank-lines/header-statement-hidden]

[fixture: info/blank-lines/header-statement-semicolon]

[fixture: info/blank-lines/hidden-document-end]

[fixture: info/blank-lines/hidden-body-end]

[fixture: info/blank-lines/hidden-header-blanks]

[fixture: info/blank-lines/blank-runs]

[fixture: info/blank-lines/blank-comments]

[fixture: info/blank-lines/blank-line-run-after-opener-text-collapsed]

[fixture: info/blank-lines/blank-hidden-kept]

Input (escaped): `"\n\ninfo\n\n\ntitle Topic\n \t\n\naccTitle: Access\n\n"`.

Output
([blank-lines/blank-runs-output.mmd](../tests/fixtures/info/blank-lines/blank-runs-output.mmd)):

```mmd
info
  title Topic

  accTitle: Access
```

### Trailing whitespace

Remove harmless exterior ASCII padding after the header/flag and completed
blocks, giving ordinary line ends one form. Prettier removes spaces and tabs at
the end of a line, as it prints `const x = 1; \t` as `const x = 1;`, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes that exterior
padding. Common line edges follow Title and Accessibility lines. Keep
directive/hidden contents, value continuation lines and protected segments;
comments follow [Comments](#comments). Spaces and tabs after a hidden form stay
only where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: info/trailing-whitespace/trailing-exterior]

[fixture: info/trailing-whitespace/trailing-comment-kept]

[fixture: info/trailing-whitespace/trailing-block-value-kept]

[fixture: info/trailing-whitespace/trailing-hidden-eof-dropped]

Input (escaped): `"info showInfo \t\naccDescr {D} \t\n"`.

Output
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/info/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
info showInfo
  accDescr: D
```

### Frontmatter yaml

Reuse [guarded YAML formatting](./compatibility.md#frontmatter) for real
frontmatter only: format safe bodies, and preserve malformed, HTML-hazard and
delimiter-producing bodies. Equivalent YAML quoting can otherwise become invalid
after Mermaid's HTML conversion. The `---` lines are printed without the spaces
and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. YAML retains
the shared positive minimum at width zero. Check embedded configuration/title
separately from the empty info Db; hidden YAML is never sent to this formatter.

[fixture: info/frontmatter-yaml/frontmatter-safe]

[fixture: info/frontmatter-yaml/frontmatter-delimiter-padding]

[fixture: info/frontmatter-yaml/frontmatter-indent]

[fixture: info/frontmatter-yaml/frontmatter-html-kept]

[fixture: info/frontmatter-yaml/frontmatter-delimiter-producing-kept]

[fixture: info/frontmatter-yaml/frontmatter-zero-minimum]

[fixture: info/frontmatter-yaml/frontmatter-less-than-safe]

[corpus fixture: info/div-frontmatter-invalid-yaml]

Input (escaped):
`"---\ntitle:   Topic\nconfig: {theme: dark, look: classic}\n---\ninfo\n"`.

Output
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/info/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: Topic
config: { theme: dark, look: classic }
---
info
```

### Retained prefix

Keep the prefix whenever textBeforeHeader holds a hidden form, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives, including the leading LF before a `---` line, passed bare-line trivia,
second-scan forms and real/hidden order (the interior of a directive stays as
written, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives):
every version that counts that accepts the written text rejects removing the
leading LF from a hidden YAML block whose body is `x: [` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
but a prefix containing only a directive is also kept. Real frontmatter supplies
YAML properties to mermaid.js and a following hidden YAML block does not, so the
blocks keep their order. If the hidden block contains configuration, swapping
the blocks would enable previously ignored settings. Passed
percent-brace/unclosed lines remain shared Comments without duplicate printing.
A prefix containing only ordinary passed comments uses the shared root path.

[fixture: info/retained-prefix/prefix-leading-lf-kept]

[fixture: info/retained-prefix/prefix-malformed-yaml-kept]

[fixture: info/retained-prefix/prefix-comment-column-one]

[fixture: info/retained-prefix/prefix-second-scan-kept]

[fixture: info/retained-prefix/prefix-real-and-hidden]

[fixture: info/retained-prefix/prefix-bare-lines-kept]

[fixture: info/retained-prefix/prefix-between-retained-kept]

Input (escaped): `"\n---\ntitle: Hidden\nconfig: {theme: dark}\n---\ninfo\n"`.

Output
([retained-prefix/prefix-leading-lf-kept-output.mmd](../tests/fixtures/info/retained-prefix/prefix-leading-lf-kept-output.mmd)):

```mmd

---
title: Hidden
config: {theme: dark}
---
info
```

### Line terminators and unicode

Follow [shared line endings](./compatibility.md#line-endings): Prettier
normalizes CR/CRLF and emits configured LF/CRLF/CR, including in values, hidden
text and frontmatter. Preserve internal LS/PS/NBSP/BOM according to their
lexical role; common line edges trim and plain block-opener whitespace joins.
The text of a description block is the exception for LS and PS, which are
written as line breaks (see [Description blocks](#description-blocks)). Prettier
prints one space between a keyword and what it takes, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) makes spaces and tabs
between `accDescr` and its block opener one space. Invalid native Unicode gaps
remain rejected. Prettier removes and restores a leading BOM; an opening-fence
BOM can therefore let the host read hidden YAML as real frontmatter. Byte
identity is not guaranteed.

[test: info/line-terminators-and-unicode/eol-cr-body]

[test: info/line-terminators-and-unicode/eol-crlf-block]

[test: info/line-terminators-and-unicode/eol-cr-hidden]

[test: info/line-terminators-and-unicode/eol-crlf-yaml]

[test: info/line-terminators-and-unicode/eol-output-crlf]

[test: info/line-terminators-and-unicode/eol-output-cr]

[test: info/line-terminators-and-unicode/eol-frontmatter]

[test: info/line-terminators-and-unicode/unicode-values-comments-hidden]

[test: info/line-terminators-and-unicode/bom-header]

[test: info/line-terminators-and-unicode/bom-frontmatter-opening]

[test: info/line-terminators-and-unicode/unicode-all-common-edges]

[corpus fixture: info/line-ls-between]

[corpus fixture: info/space-header-nbsp]

[corpus fixture: info/space-trailing-unicode] [corpus fixture:
info/frontmatter-bom-both]

Input (escaped): `"info\rshowInfo\rtitle Topic\r"`.

Output (escaped): `"info showInfo\n  title Topic\n"`.

### Final newline

End ordinary accepted files with one configured newline for a predictable
terminator. Header/flag-only files, common lines, empty blocks, bare/triple
comments and closed hidden forms use this path; ordinary terminal blank runs
disappear. Prettier ends a text with one line break and no blank line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes ordinary
terminal blank lines and leaves one final line break. Keep required boundaries.
A directive that is not closed gains the final line break too. Adding LF to a
C4-bearing EOF comment can change raw detection while keeping the specified info
reading.

[fixture: info/final-newline/final-common]

[fixture: info/final-newline/final-block]

[fixture: info/final-newline/final-comment]

[fixture: info/final-newline/final-triple-comment]

[fixture: info/final-newline/final-hidden]

[fixture: info/final-newline/final-open-global]

[corpus fixture: info/spec-info-06271baf]

[corpus fixture: info/spec-info-df27ef00]

[corpus fixture: info/div-c4container-header-comment-eof]

Input (escaped): `"info\ntitle\naccTitle: Access"`.

Output
([final-newline/final-common-output.mmd](../tests/fixtures/info/final-newline/final-common-output.mmd)):

```mmd
info
  title
  accTitle: Access
```

### Specified readings

Use the
[specification's accepted structures](../../spec/docs/diagrams/info.md#known-divergences).
Atomic directive/selected-semicolon keyword cuts remain parser failures; never
repair them. Opaque embedded data, C4 keyword detection and bare-percent
preheader Unicode use their marked readings. Raw rejection supplies no raw Db or
invented embedded effects. Standalone parse failures report a syntax error
without output; Markdown declines embedding through the shared path.

[corpus fixture: info/div-directive-header-middle]

[corpus fixture: info/div-directive-flag-middle]

[corpus fixture: info/div-directive-title-middle]

[corpus fixture: info/div-directive-acctitle-middle]

[corpus fixture: info/div-directive-accdescr-middle]

[corpus fixture: info/div-selected-showinfo]

[corpus fixture: info/div-selected-title]

[corpus fixture: info/div-selected-acctitle]

[corpus fixture: info/div-selected-accdescr-line]

[corpus fixture: info/div-selected-accdescr-block]

[corpus fixture: info/div-frontmatter-invalid-yaml]

[corpus fixture: info/div-frontmatter-html-invalid-yaml]

[corpus fixture: info/div-c4container-title]

[corpus fixture: info/div-c4component-acctitle]

[corpus fixture: info/div-c4dynamic-line]

[corpus fixture: info/div-c4deployment-block]

[corpus fixture: info/div-c4-hidden-yaml]

[corpus fixture: info/div-c4-hidden-directive]

[corpus fixture: info/div-bare-before-header-ls]

[corpus fixture: info/error-after-common]

[corpus fixture: info/lex-flag-after-empty-block]

[corpus fixture: info/lex-empty-quotes-standalone]

For example, `"info show%%{wrap}%%Info\n"` reports a standalone syntax error; no
repaired output is supplied.

### Markdown fences

Use the [shared Markdown path](./compatibility.md#markdown-code-blocks): apply
info rules to the dedented payload, leaving fence/list/quote indentation and EOL
to the host. Check actual hosts separately from payload Db and source. Markdown
trims final code-block-line padding; spaces and tabs after a hidden form inside
the payload stay only where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Invalid payloads decline embedding and follow the host's unchanged-code
formatting policy.

[test: info Markdown: top-level]

[test: info Markdown: list]

[test: info Markdown: quote]

[test: info Markdown: zero]

[test: info Markdown: tabs]

[test: info Markdown: hidden-boundary]

[test: info Markdown: preheader]

[test: info Markdown: frontmatter]

[test: info Markdown: global-and-semicolons]

[test: info Markdown: final-comment]

[test: info Markdown: final-hidden-padding]

[test: info Markdown: rejected]

Input (escaped): `"```mermaid\ninfo showInfo title Topic\n```\n"`.

Output (escaped): `"```mermaid\ninfo showInfo\n  title Topic\n```\n"`.
