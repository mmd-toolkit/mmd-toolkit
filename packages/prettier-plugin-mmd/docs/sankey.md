# Sankey formatting rules

Japanese version: [sankey.ja.md](./sankey.ja.md)

How prettier-plugin-mmd formats a sankey diagram. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. A sankey diagram is a list of records
in the form of CSV, so it has few rules, and the rules that it has are narrow:
mermaid.js rejects a tab, a character outside ASCII, and a space next to a
quote.

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

The header, the records, the comment lines, and the directive lines all stand at
the first column, whatever the `useTabs` and `tabWidth` options say. A header at
the first column is easier to find than an indented one. A sankey diagram is a
list of records in the form of CSV, and two kinds of its lines cannot be
indented: mermaid.js rejects a space before a quote, so a record that starts
with a string has no indentation, and a line of only a directive is a line of
whitespace once the directive is removed, which is a field without a comma
(diagrams/sankey.md, Characters and Diagram and records). It rejects a tab
anywhere, so a tab could not indent the others. The first column reads better
than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: indentation/header-and-records-at-the-first-column] [fixture:
indentation/quoted-first-record-at-the-first-column] [fixture:
indentation/written-indentation-dropped] [fixture: indentation/tab-width-4]
[fixture: indentation/use-tabs]

The indentation of a comment line is no part of the Db.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment line
at the level of the lines around it, as Prettier prints the lines inside a
block, so it stands at the first column with the records, where a directive line
stands in any case.

[fixture: indentation/comment-lines-at-the-first-column] [fixture:
indentation/directive-lines-at-the-first-column]

Input
([indentation/header-and-records-at-the-first-column-input.mmd](../tests/fixtures/sankey/indentation/header-and-records-at-the-first-column-input.mmd)):

```mmd
  sankey-beta
   a,b,1
  c,d,2
```

Output
([indentation/header-and-records-at-the-first-column-output.mmd](../tests/fixtures/sankey/indentation/header-and-records-at-the-first-column-output.mmd)):

```mmd
sankey-beta
a,b,1
c,d,2
```

Input
([indentation/quoted-first-record-at-the-first-column-input.mmd](../tests/fixtures/sankey/indentation/quoted-first-record-at-the-first-column-input.mmd)):

```mmd
sankey
"a,b",c,1
   d,e,2
```

Output
([indentation/quoted-first-record-at-the-first-column-output.mmd](../tests/fixtures/sankey/indentation/quoted-first-record-at-the-first-column-output.mmd)):

```mmd
sankey
"a,b",c,1
d,e,2
```

### Commas

A field without quotes is read without the whitespace at its ends, so the Db is
the same wherever the spaces around a comma stand, except between a `:` and a
later `#` of a line that the line rule reads (see below). The comma touches the
fields on both sides, and the whitespace around them is dropped. The whitespace
inside the source and the target of a link stays, since it is part of the name
of a node: two sources whose names differ only by a run of spaces are two nodes,
which the run printed as one space would make one. Every version that counts
draws one node fewer (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: commas/spaces-around-commas-dropped] [fixture:
commas/space-after-comma-dropped] [fixture: commas/spaces-inside-fields-kept]
[fixture: commas/names-differing-by-a-run-kept]

A directive next to a comma touches it, as a comma has no space beside it (see
[Directives](#directives)), and a field of spaces only is printed as one space:
`a,   %%{init: {}}%%,1` is printed `a, %%{init: {}}%%,1`.

[fixture: directives/next-to-commas]

A space next to a quote is rejected by mermaid.js, so a string touches its
commas, and the space before a field after a string, which is read as the
whitespace of that field, is dropped.

[fixture: commas/quoted-fields-touch-commas]

A field of spaces only is a field with an empty text, and an empty field is
rejected, so it is printed as one space: the number of the spaces is not in the
Db, and one is the least that keeps the field. A value of spaces only before
another record ends its line with that space: removing it is rejected in every
version that counts that reads the text with it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: commas/spaces-only-field-is-one-space] [fixture:
commas/spaces-only-value-before-another-record] [fixture:
commas/spaces-only-value-then-comment-line] [fixture:
blank-lines/after-a-value-of-spaces-only]

The whitespace at the end of a record is dropped. The
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) row The end of a line
removes the spaces and tabs here, as Prettier prints JavaScript
`a = 1;   \nc = 2;  \n` as `a = 1;\nc = 2;\n`.

[fixture: commas/trailing-whitespace-dropped]

A `;` is a character of a field. The line rule of mermaid.js ignores the last
`;` of a line that holds `style` or `classDef`, a `:` after it, a `#` after
that, and a `;` after that, but only when no whitespace lies between the `:` and
the `#`. So the whitespace between a `:` and a later `#` of such a line keeps
whether it is there, even where it lies around a comma, and is one space where
it is there, since the rule asks only whether some is there and not how much;
the comma already marks the field boundary, so a wider margin only pushes the
following fields farther away. The whitespace elsewhere on the line does not
change which `;` is ignored.

[fixture: commas/style-line-colon-and-hash-in-two-fields-kept] [fixture:
commas/style-line-colon-and-hash-touching-kept] [fixture:
commas/style-line-spaces-between-colon-and-hash-become-one] [fixture:
commas/semicolon-fields] [fixture: commas/style-line] [fixture:
commas/style-line-in-another-field]

A `;` that the rule ignores at the end of a line is kept: without it, the last
`;` of the line is another one, and `style:#x,b;c,1;` has the target `b;c`,
where `style:#x,b;c,1` has the target `bc`.

[fixture: commas/ignored-semicolon-at-the-end-kept]

Two `;` next to each other, one of which the rule ignores, are both kept, and
the line is formatted as any other: `a , style:#x , 1;;` is printed
`a,style:#x,1;;`.

[fixture: commas/semicolons-next-to-each-other-formatted]

Input
([commas/spaces-around-commas-dropped-input.mmd](../tests/fixtures/sankey/commas/spaces-around-commas-dropped-input.mmd)):

```mmd
sankey
a , b , 1
c  ,  d  ,  2
```

Output
([commas/spaces-around-commas-dropped-output.mmd](../tests/fixtures/sankey/commas/spaces-around-commas-dropped-output.mmd)):

```mmd
sankey
a,b,1
c,d,2
```

Input
([commas/quoted-fields-touch-commas-input.mmd](../tests/fixtures/sankey/commas/quoted-fields-touch-commas-input.mmd)):

```mmd
sankey
"a,b", c,"d,e"
f,"g,h",  1
```

Output
([commas/quoted-fields-touch-commas-output.mmd](../tests/fixtures/sankey/commas/quoted-fields-touch-commas-output.mmd)):

```mmd
sankey
"a,b",c,"d,e"
f,"g,h",1
```

Input
([commas/style-line-input.mmd](../tests/fixtures/sankey/commas/style-line-input.mmd)):

```mmd
sankey
style:#x;y , b , 1
```

Output
([commas/style-line-output.mmd](../tests/fixtures/sankey/commas/style-line-output.mmd)):

```mmd
sankey
style:#x;y,b,1
```

### Quotes

A field is printed without quotes when its text is plain: ASCII letters, digits,
`_`, `-`, and `.`, with spaces between them, and `&`, `<`, `>`, `'`, `/`, and
`\` (`"R&D"` is printed `R&D`), and, in a value, `+` too. `"a"` and `a` are the
same id in the Db, and so are `" a"` and `a`, since mermaid.js drops the spaces
at the ends of a field with or without quotes, and the examples in the
documentation of mermaid.js write every source and every value without quotes,
and the target of a link without quotes 83 times against 4 in quotes (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)). So `"a",b,"1"`
is printed `a,b,1`, `"a b"` is `a b`, and `" a "` is `a`. A field with a text
that is not plain stays in quotes: a comma or a doubled quote, which a field
without quotes cannot hold, a line break, a `;`, a `#`, a `%%`, or any other
character, and a string with a directive in it. Every version that counts
rejects a field containing a comma without its quotes (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: quotes/plain-text-without-quotes] [fixture:
quotes/symbols-without-quotes] [fixture:
quotes/plain-text-with-spaces-without-quotes] [fixture:
quotes/spaces-at-the-ends-left-out] [fixture:
quotes/comma-and-doubled-quotes-kept] [fixture:
quotes/other-characters-keep-the-quotes] [fixture:
directives/inside-fields-kept] [fixture: multi-line-strings/string-over-lines]

Input
([quotes/comma-and-doubled-quotes-kept-input.mmd](../tests/fixtures/sankey/quotes/comma-and-doubled-quotes-kept-input.mmd)):

```mmd
sankey
Pumped heat  ,"Heating and cooling, ""homes""",   193.026
```

Output
([quotes/comma-and-doubled-quotes-kept-output.mmd](../tests/fixtures/sankey/quotes/comma-and-doubled-quotes-kept-output.mmd)):

```mmd
sankey
Pumped heat,"Heating and cooling, ""homes""",193.026
```

Input
([quotes/symbols-without-quotes-input.mmd](../tests/fixtures/sankey/quotes/symbols-without-quotes-input.mmd)):

```mmd
sankey
"R&D",Product,10
Product,"AT&T",5
"it's","a/b",2
"x<y>","c\dir",3
" a & b ","'x'",4
"/","\",1
a,b,"1&2"
```

Output
([quotes/symbols-without-quotes-output.mmd](../tests/fixtures/sankey/quotes/symbols-without-quotes-output.mmd)):

```mmd
sankey
R&D,Product,10
Product,AT&T,5
it's,a/b,2
x<y>,c\dir,3
a & b,'x',4
/,\,1
a,b,1&2
```

### Values

The value of a link is printed in the shortest form. mermaid.js makes the value
a number with `parseFloat`, so `1.0`, `+1`, and `.5` are the same value as `1`,
`1`, and `0.5`, and the label that shows a value is made from the number, not
from the text. `1.0` is printed `1`, `+1` is `1`, `.5` is `0.5`, `007` is `7`,
`-0` is `0`, and `1e0` is `1` (see
[Numbers in the shortest form](./compatibility.md#numbers-in-the-shortest-form)).
A value that is no plain decimal stays as written: an exponent other than zero
(`1e3`), more than 15 digits, `1_0` and `0x1`, which mermaid.js reads as `1` and
`0`, and a value that is no number, such as `abc`, which is read as `NaN`. A
value in quotes is printed without them when its text is plain or holds, besides
that, only spaces and the characters `-`, `.`, `&`, `<`, `>`, `'`, `/`, `\`, and
`+`, and then in the form of the value: `"1.0"` and `"+1"` are printed `1` (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)).

[fixture: quotes/values-in-quotes-without-quotes] [fixture:
quotes/symbol-values-without-quotes]

A run of spaces inside a value is printed as one space: `1  2` is printed `1 2`.
mermaid.js makes the value a number and draws that number, so the run is drawn
the same as one space, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives between two
words, also where the settings declare `white-space`.

[fixture: values/runs-collapsed] [fixture:
values/white-space-theme-css-runs-collapsed]

A `%%` or a `#` after the value is a character of the field, not a comment, and
stays with it, so the field is no plain decimal and keeps its spelling, with
each run of spaces as one space: `1  %% c` is printed `1 %% c`.

[fixture: values/shortest-form] [fixture: values/forms-kept] [fixture:
values/shortest-form-with-trivia] [fixture: values/text-after-the-value-kept]

Input
([values/text-after-the-value-kept-input.mmd](../tests/fixtures/sankey/values/text-after-the-value-kept-input.mmd)):

```mmd
sankey
a,b,1 %% c
d,e,2 # f
```

Output
([values/text-after-the-value-kept-output.mmd](../tests/fixtures/sankey/values/text-after-the-value-kept-output.mmd)):

```mmd
sankey
a,b,1 %% c
d,e,2 # f
```

### Multi-line strings

A string may go over lines. The lines are part of the string, the whitespace at
the start of a later line is part of its value, and empty lines and comment
lines inside it are printed as written, so a string is one piece that the
printer does not reformat. The fields around it are formatted as elsewhere.

[fixture: multi-line-strings/string-over-lines] [fixture:
multi-line-strings/empty-line-in-string] [fixture:
multi-line-strings/comment-line-in-string] [fixture:
multi-line-strings/comma-and-fields-after-the-string] [fixture:
multi-line-strings/second-field-string-over-lines] [fixture:
multi-line-strings/directive-line-in-string] [fixture:
multi-line-strings/style-line-after-a-string]

Input
([multi-line-strings/string-over-lines-input.mmd](../tests/fixtures/sankey/multi-line-strings/string-over-lines-input.mmd)):

```mmd
sankey
"a
  b",c,1
d , e , 2
```

Output
([multi-line-strings/string-over-lines-output.mmd](../tests/fixtures/sankey/multi-line-strings/string-over-lines-output.mmd)):

```mmd
sankey
"a
  b",c,1
d,e,2
```

### Blank lines

Runs of empty lines become one empty line, and empty lines at the start and the
end of the body are dropped, also right after the header. By
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), blank runs become
one blank line and body-edge blanks are removed, as Prettier prints Markdown
`\n\nA\n\n\n\nB\n\n\n` as `A\n\nB\n`.

[fixture: blank-lines/collapsed] [fixture: blank-lines/after-the-header-dropped]
[fixture: blank-lines/end-of-text-dropped]

The empty lines around comment lines and directive lines are handled in the same
way. The same [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
blank-line form applies around comments and directives: Prettier prints Markdown
`\n\nA\n\n\n\nB\n\n\n` as `A\n\nB\n`.

[fixture: blank-lines/around-comment-lines] [fixture:
blank-lines/around-directive-lines]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these rules:
Prettier prints a run of empty lines as one and drops the empty lines at the
start and the end of a file or of a block in code. The empty line that the
documentation of mermaid.js writes after the header is dropped like any other at
the start of the body. Prettier leaves no blank line at the start of JavaScript,
CSS, YAML, and Markdown texts. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), the formatter
therefore drops empty lines at the start of the text, before the header.

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/sankey/blank-lines/collapsed-input.mmd)):

```mmd
sankey
a,b,1



c,d,2
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/sankey/blank-lines/collapsed-output.mmd)):

```mmd
sankey
a,b,1

c,d,2
```

### Header

The header `sankey` or `sankey-beta` is printed as written: both are the same
diagram type and give the same Db in mermaid.js, but some versions that count
read `sankey-beta` only (see
[The names of a header](./compatibility.md#the-names-of-a-header) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`sankey-beta` in another case is printed in lower case. It stands at the first
column, and nothing follows it on its line, since mermaid.js rejects anything
but a directive or a comment line there.

[fixture: header/sankey] [fixture: header/sankey-beta] [fixture:
header/upper-case-beta] [fixture: header/leading-whitespace-dropped]

A directive glued to the header stays glued: mermaid.js removes a directive
before it reads the header, so a space before the directive would remain on the
header line, which mermaid.js rejects.

[corpus fixture: sankey/header-directive-glued-to-header] [corpus fixture:
sankey/header-directive-after-space-on-header-line]

[fixture: header/directive-glued-to-the-header]

A comment line or a directive line before the header, and comment lines after
it, stay where they are, as Prettier removes no comment of a text that it
formats. For a directive before the header,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no blank line
at the start of the text, as in [Blank lines](#blank-lines). For a comment line
after the header, its row Lines inside a block puts a comment line at the level
of the lines around it, at the first column with the records (see
[Indentation](#indentation)).

[fixture: header/comment-line-before-the-header] [fixture:
header/directive-line-before-the-header] [fixture:
header/comment-lines-after-the-header] [fixture:
header/directive-leading-blank-line]

Input
([header/leading-whitespace-dropped-input.mmd](../tests/fixtures/sankey/header/leading-whitespace-dropped-input.mmd)):

```mmd
   sankey
a,b,1
```

Output
([header/leading-whitespace-dropped-output.mmd](../tests/fixtures/sankey/header/leading-whitespace-dropped-output.mmd)):

```mmd
sankey
a,b,1
```

Input
([header/comment-line-before-the-header-input.mmd](../tests/fixtures/sankey/header/comment-line-before-the-header-input.mmd)):

```mmd
%% c
  sankey
a,b,1
```

Output
([header/comment-line-before-the-header-output.mmd](../tests/fixtures/sankey/header/comment-line-before-the-header-output.mmd)):

```mmd
%% c
sankey
a,b,1
```

### Comments

A comment is a line that starts with `%%`, and it is removed before mermaid.js
reads the text. Its text and mark are kept as written, and it stands at the
first column, like every other line (see [Indentation](#indentation)). The
whitespace at the start of the text of a comment and the runs of whitespace
inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written.

[fixture: comments/lines-at-the-first-column] [fixture: comments/text-kept]
[fixture: comments/comment-line-only-in-the-body]

A `%%` or a `#` inside a record is a character of a field, not a comment, and
stays with the field.

[fixture: comments/percent-in-fields-kept] [fixture:
comments/hash-in-fields-kept]

Input
([comments/lines-at-the-first-column-input.mmd](../tests/fixtures/sankey/comments/lines-at-the-first-column-input.mmd)):

```mmd
sankey
  %% one
a,b,1
     %% two
c,d,2
    %% three
```

Output
([comments/lines-at-the-first-column-output.mmd](../tests/fixtures/sankey/comments/lines-at-the-first-column-output.mmd)):

```mmd
sankey
%% one
a,b,1
%% two
c,d,2
%% three
```

### Directives

A directive on a line of its own stands at the first column: whitespace before
it would leave a line of whitespace, which mermaid.js rejects.

[fixture: directives/kept]

A directive after a value that ends its line has one space before it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says, also where it touches the value, except after a field that keeps its
quotes, where it stays touching. Any other directive after a value keeps whether
whitespace is written before it: where it is, one space stands there, and where
it touches, it keeps touching. A directive at the start of a record has one
space between it and the record, also where the two touch, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
beside a block comment: `%%{init: {}}%%a,b,1` is printed `%%{init: {}}%% a,b,1`,
and `%%{init: {}}%%"a",b,1`, whose field loses its quotes, the same way. Before
a field that keeps its quotes it stays touching, since mermaid.js rejects a
space there (see
[Sankey lines that the characters or the quotes decide](./compatibility.md#sankey-lines-that-the-characters-or-the-quotes-decide)).

[fixture: directives/after-the-value] [fixture:
directives/line-end-quoted-field-touching-kept] [fixture:
directives/at-the-start-of-a-record] [fixture:
directives/at-the-start-of-a-record-that-loses-its-quotes] [fixture:
commas/directive-before-quoted-record-kept]

A directive next to a comma is placed as under
[Directives](./flowchart.md#directives): a comma has no space beside it, so the
directive touches it (see [Commas](#commas) for a field of spaces only).

[fixture: directives/next-to-commas]

A directive inside a field or a string is part of the text and stays. A
directive that is not closed is kept as written, with the text that goes on its
line. Only the whitespace that it takes after a word argument at the end of a
line is left out. An argument that starts with a word character ends with that
word, also on the next line, and the directive takes the whitespace after it,
line breaks included, so the text after it goes on the line of the directive
(see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
`%%{x`, `y`, and `c,d,2` keep the link from `c` to `d`. Any other argument, as
in `%%{init: {`, runs to the next U+2028 or U+2029, which the directive takes as
whitespace, so that the text after it goes on the line of the directive, or else
to the end of the text, and the directive then takes the rest of the text.

[fixture: directives/inside-fields-kept] [fixture:
directives/unclosed-at-the-end-kept] [fixture:
directives/unclosed-takes-the-next-word] [test: sankey: U+2028 after the
free-text argument of a directive that is not closed, before two lines] [test:
sankey: U+2029 after the free-text argument of a directive that is not closed,
before two lines]

Input
([directives/after-the-value-input.mmd](../tests/fixtures/sankey/directives/after-the-value-input.mmd)):

```mmd
sankey
a,b,1 %%{init: {}}%%
c,d,2%%{init: {}}%%
e,f,3    %%{init: {}}%%
```

Output
([directives/after-the-value-output.mmd](../tests/fixtures/sankey/directives/after-the-value-output.mmd)):

```mmd
sankey
a,b,1 %%{init: {}}%%
c,d,2 %%{init: {}}%%
e,f,3 %%{init: {}}%%
```

### Frontmatter YAML

The YAML between the `---` lines is formatted with Prettier's YAML formatter, as
Prettier does for YAML anywhere
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.

[fixture: frontmatter-yaml/formatted] [fixture:
frontmatter-yaml/closing-delimiter-whitespace] [fixture:
frontmatter-yaml/sankey-settings]

The YAML is kept as written when Prettier cannot read it.

[fixture: frontmatter-yaml/malformed-kept]

A comment line between the frontmatter and the header is kept, as Prettier
removes no comment of a text that it formats.

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/sankey-settings-input.mmd](../tests/fixtures/sankey/frontmatter-yaml/sankey-settings-input.mmd)):

```mmd
---
config:
  sankey:
    showValues:   false
---
sankey
a,b,1
```

Output
([frontmatter-yaml/sankey-settings-output.mmd](../tests/fixtures/sankey/frontmatter-yaml/sankey-settings-output.mmd)):

```mmd
---
config:
  sankey:
    showValues: false
---
sankey
a,b,1
```

### Whitespace characters

mermaid.js accepts a tab, U+00A0, U+3000, U+2028, U+2029, and U+FEFF only at the
end of the text, where whitespace is dropped before the text is read. They are
dropped from the output, and the text ends with the line break after the last
record. Prettier ends JavaScript, CSS, YAML, and Markdown texts with one line
break and no blank line. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), the formatter
therefore prints one final line break and no blank line, even when the input has
no final line break. The examples are written as strings, in which `\u00a0` is
U+00A0, `\u3000` is U+3000, and `\n` is a line break.

[test: U+00A0 at the end of the text] [test: U+3000 at the end of the text
without a line feed] [test: U+2028 at the end of the text without a line feed]
[test: U+2029 at the end of the text] [test: U+FEFF at the end of the text
without a line feed] [test: a tab at the end of the text without a line feed]
[test: U+00A0 on a line of its own at the end of the text]

A comment line is printed without the whitespace at its end, whatever character
it is, a U+00A0, a U+3000, or a U+2028. Such a character is printed as a space
would be
([Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)),
and a space is left out at the end of a line. A comment line inside a value in
quotes keeps its end, since the value is printed as written (see
[Multi-line strings](#multi-line-strings)). A `%%` with only such a character
after it keeps the character: `%%` with nothing after it is no comment, and
mermaid.js rejects the diagram. A comment that is `%%` alone once its directives
are removed, such as `%%%%{x}%%`, keeps its end for the same reason (see
[A line of `%%` alone](./compatibility.md#a-line-of--alone)).

[test: U+00A0 at the end of the last comment line of the text] [test: U+3000 at
the end of a comment line before a record] [test: U+00A0 at the end of a comment
line before the header] [test: U+2028 at the end of a comment line before a
record] [test: U+00A0 after a directive at the end of a comment line] [test:
U+00A0 at the end of a comment line inside a value in quotes] [test: a comment
line of `%%` and U+00A0] [fixture: comments/percent-line-directive-spaces-kept]
