# Gitgraph formatting rules

Japanese version: [gitgraph.ja.md](./gitgraph.ja.md)

These rules implement the 26 adopted items from the written AST, without runtime
Mermaid calls or output reparsing. Invisible characters use escaped fixed test
cases.

## Rules

### Header

Keep the exact `gitGraph` word, since changing it is rejected, and the authored
direction, since changing it changes the drawing. Print ordinary gaps as
`gitGraph LR:` or `gitGraph`, with the one space between a keyword and what it
takes that [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for
spaces and tabs (Prettier prints `return  x;` as `return x;`); an ordinary
inline first statement moves below the header. The colon of a header without a
direction is left out, as the documentation of mermaid.js writes it (30 headers
without it, 2 with it): `gitGraph:` is printed `gitGraph`, and every version
that counts reads and draws the two forms the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The colon after a direction stays, since mermaid.js rejects `gitGraph LR`
without it. It touches the direction: `gitGraph LR :` is printed `gitGraph LR:`.
The touching colon reads better, as
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) allows: it
reads as the end of the header word, where a colon that stands apart stands
alone before the line break. Every version that counts draws the two forms the
same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A colon that a directive precedes stays too, since a version that counts rejects
such a header without the colon when a statement follows on the next line, and
accepts it with the colon (see
[The colon after a header](./compatibility.md#the-colon-after-a-header) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The directive stands after the space that the gap has without it, which is none
before a colon (see [Directives](./flowchart.md#directives)):
`gitGraph %%{x}%%:` is printed `gitGraph%%{x}%%:`.

[fixture: gitgraph/header/header-directive-before-colon-kept]

A colon that a directive that is not closed follows stays too, when a statement
follows on the next line: `gitGraph:%%{x y` and `commit` on the next line stay
as they are.

[fixture: gitgraph/header/header-colon-unclosed-directive-joins-next-line-kept]

Where a comment comes first after that directive, no statement would join the
header, so the colon is left out: `gitGraph:%%{x y`, `%% c`, and `commit` on
three lines are printed with `gitGraph%%{x y` first.

[fixture: gitgraph/header/header-colon-unclosed-directive-comment-removed]
[fixture:
gitgraph/header/header-colon-unclosed-directive-blank-and-comment-removed]
[test: a header colon after a directive that is not closed, before a comment
with U+2028 in a gitGraph] [test: a header colon after a directive that is not
closed, before a comment with U+2029 in a gitGraph]

A directive that is not closed before the `:` of the header stays on the line of
the header, and the statement after the `:` goes to the next line, so a comment
that touches the statement gets its space: `gitGraph%%{x y:title a }%% b` is
printed `gitGraph%%{x y:`, then `title a } %% b` on the next line. Any other
such directive goes to the line of the statement, and the comment stays
touching, as in `%%{x y commit%% b`. An `accTitle:` or `accDescr:` line keeps
the comment touching, as below (see [Comments](#comments)).

[fixture:
gitgraph/header/comment-after-statement-after-unclosed-directive-spaced]
[fixture:
gitgraph/comments/comment-after-unclosed-directive-of-its-line-touching]

A colon that a hidden YAML block precedes is normally left out: `gitGraph ---`,
the block, and `--- :` are printed with `---` and no colon (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
For this form, the versions that count read the header the same with and without
the colon, or reject both. The header has the spelling that
[rule 3](./printed-form.md#3-a-spelling) gives: the examples in the
documentation of mermaid.js write it without the colon 30 times and with it
twice.

[fixture: gitgraph/header/header-yaml-before-colon]

10.9.8 can read a hidden YAML block before the colon as diagram text. The
comparison covers the final accessibility title and description. It also covers
strings opened in a block that do not close inside it. It covers the text after
each section left open too. Before the first statement, it covers all text from
the block, even if nothing is open. These last two comparisons apply the
formatter's spelling changes first. They omit accessibility statements and
comments outside `options` sections. They omit all whitespace in `options`
sections. Elsewhere, they omit whitespace outside strings. String contents from
the block on are compared too. A spelling change counts as a difference if a
string's new content matches none of the contents before the change. If these
comparisons find a difference, the whole diagram stays as written, including the
colon.

[fixture: gitgraph/header/header-yaml-open-id-colon-kept] [fixture:
gitgraph/header/header-yaml-open-tag-colon-kept] [fixture:
gitgraph/header/header-yaml-empty-title-inline-commit-colon-kept] [fixture:
gitgraph/header/header-yaml-empty-title-before-first-commit-kept] [fixture:
gitgraph/header/header-yaml-empty-description-inline-commit-colon-kept]
[fixture: gitgraph/header/header-yaml-open-description-block-colon-kept]
[fixture:
gitgraph/header/header-yaml-overwritten-title-inline-commit-colon-kept]
[fixture: gitgraph/header/header-colon-open-yaml-later-string-switch-kept]

If none of these comparisons finds a difference, a header without a direction
loses the colon.

[fixture: gitgraph/header/header-yaml-options-colon-removed] [fixture:
gitgraph/header/header-yaml-options-string-spaces-colon-removed] [fixture:
gitgraph/header/header-yaml-closed-title-colon-removed]

A colon on a line of its own after the block is left out with the line break
before it, so that no empty line stays. Removing only the colon would leave an
empty line at the start of the body, and Prettier keeps no blank line at the
start of a block, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this form. A comment or directive between the block and that colon keeps
its attachment to the block or its normal indentation before the first
statement; the omitted colon leaves no empty line, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives: Prettier
prints a comment line, a line with only `;`, and `x();` as the comment line and
`x();`. This also applies when an unclosed directive, or a directive inside its
argument, precedes the colon.

[fixture: gitgraph/header/yaml-colon-after-comment] [fixture:
gitgraph/header/yaml-colon-after-inline-directive] [fixture:
gitgraph/header/yaml-colon-after-directive] [fixture:
gitgraph/header/yaml-colon-after-nested-directive] [fixture:
gitgraph/header/yaml-colon-after-unclosed-directive] [fixture:
gitgraph/header/yaml-colon-after-unclosed-directive-and-argument] [fixture:
gitgraph/header/yaml-colon-after-unclosed-directive-and-argument-at-end]
[fixture: gitgraph/header/header-yaml-colon-on-its-own-line] [corpus fixture:
gitgraph/header-hidden-before-colon] [fixture:
gitgraph/header/header-yaml-read-as-text-colon-on-its-own-line]

Hidden gaps and the lines that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) keeps retain
their source boundaries. Where such a form keeps a first statement on the line
of the header and the colon that is left out touched that statement, one space
stands after `gitGraph`, as
[The colon after a header](./compatibility.md#the-colon-after-a-header) says.

A hidden form between `gitGraph` and the direction keeps a line feed after it,
because mermaid.js rejects the form with the space after the line feed moved to
before it (see
[Hidden DIRECTIVE and line endings](../../spec/docs/diagrams/gitgraph.md#hidden-directive-and-line-endings)),
while the gap before it is an ordinary gap, and a run of spaces and tabs after
it on its line is one space (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)):
`gitGraph  %%{}%%  LR:` is printed as `gitGraph %%{}%% LR:`.

[fixture: gitgraph/header/hidden-before-direction] [corpus fixture:
gitgraph/header-hidden-before-direction] [fixture:
gitgraph/header/header-absent] [fixture: gitgraph/header/header-colon] [fixture:
gitgraph/header/header-colon-comment] [fixture:
gitgraph/header/header-colon-hidden-statement] [fixture:
gitgraph/header/header-colon-directive-line] [fixture:
gitgraph/header/header-colon-tab-blank-lines] [fixture:
gitgraph/header/header-hidden-before-colon] [fixture: gitgraph/header/header-lr]
[fixture: gitgraph/header/header-tb] [fixture: gitgraph/header/header-bt]
[corpus fixture: gitgraph/spec-git-graph-851bf4f9] [fixture:
gitgraph/header/hidden-touching]

Input (escaped): `"  gitGraph\t\ncommit\n"`.

Output
([header/header-absent-output.mmd](../tests/fixtures/gitgraph/header/header-absent-output.mmd)):

```mmd
gitGraph
  commit
```

### Indentation

Put the header at column one. A header at column one is easier to find than an
indented one. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts
ordinary body statements, standalone comments and global directives one
configured step below the header, as Prettier prints the lines inside a block.
The flat history has no extra level after branch. `tabWidth: 0` gives zero
spaces; `useTabs` gives one tab even at width zero, because gitgraph columns
have no grammatical meaning. This does not alter other value continuation
columns, hidden closers or protected segments.

[fixture: gitgraph/indentation/indent-two] [fixture:
gitgraph/indentation/indent-four] [fixture: gitgraph/indentation/indent-zero]
[fixture: gitgraph/indentation/tabs-normal] [fixture:
gitgraph/indentation/zero-tabs]

Input (escaped): `"gitGraph\ncommit\n      branch b\ncommit\nswitch main\n"`.

Output
([indentation/indent-two-output.mmd](../tests/fixtures/gitgraph/indentation/indent-two-output.mmd)):

```mmd
gitGraph
  commit
  branch b
  commit
  checkout main
```

### Statements one per line

Print each ordinary body statement on its own line, as a
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form), which
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
here; a statement written on the line of the header moves too, as in a flowchart
and an [ER diagram](./er.md#statements-one-per-line). A line common value still
owns apparent later operations and semicolons; quoted semicolons remain text.
Gitgraph has no separator semicolon. Invalid adjacent statements and
block-following semicolons are parser failures, covered by the corpus, and are
never repaired.

A `;` on the line of the header, such as one in a string, does not by itself
keep a statement there (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: gitgraph/statements-one-per-line/eol-header-inline] [fixture:
gitgraph/statements-one-per-line/eol-title-owns-text] [fixture:
gitgraph/statements-one-per-line/eol-values-semicolon]

Input (escaped): `"gitGraph:commit id:\"a\"\n"`.

Output
([statements-one-per-line/eol-header-inline-output.mmd](../tests/fixtures/gitgraph/statements-one-per-line/eol-header-inline-output.mmd)):

```mmd
gitGraph
  commit id: "a"
```

### Blank lines

Collapse ordinary blank runs to one blank line and remove ordinary document/body
edge blanks, including around comments. Prettier keeps at most one blank line
between items and none at the start or end of a block or the text, treating
lines of spaces and tabs as blank lines.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
to ordinary blank lines, including those beside comments. Quoted values,
directive and hidden interiors keep their authored blanks because those belong
to source values or lexical roles. The interior of a directive stays as written
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints the interior of a block comment as written, except where the interior has
several lines and every line after the first, the line of the closing mark
included, starts with `*`. There the lines move as
[Directives](./flowchart.md#directives) says. After a hidden form consumes LF,
keep one spare LF only when a following statement needs it: removing it between
statements is rejected. At the document end use one configured final newline;
directly after the header remove blank lines, since the header needs no EOL
before its first statement. The blank-line and text-end rows of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) give these edges:
Prettier drops the empty lines at the start and the end of a block and ends the
text with one line break. Elsewhere apply the ordinary blank-line rules after
the spare LF: collapse a run to one blank line and clear whitespace-only lines.
The spare LF meets the grammar.

A hidden boundary or semicolon protection can keep a statement on the header's
line; the gap after that statement's hidden suffix still lies between
statements.

[fixture: gitgraph/blank-lines/hidden-following-blanks] [fixture:
gitgraph/blank-lines/directive-star-interior-moved]

[fixture: gitgraph/blank-lines/header-statement-hidden]

[fixture: gitgraph/blank-lines/header-statement-semicolon]

[fixture: gitgraph/blank-lines/hidden-document-end]

[fixture: gitgraph/blank-lines/hidden-body-end]

[fixture: gitgraph/blank-lines/hidden-header-blanks]

[fixture: gitgraph/blank-lines/blank-collapse] [fixture:
gitgraph/blank-lines/blank-comment] [fixture:
gitgraph/blank-lines/blank-string-kept] [fixture:
gitgraph/blank-lines/block-and-directive]

Input (escaped): `"\ngitGraph\n\n\ncommit\n \t\n\ncommit\n\n"`.

Output
([blank-lines/blank-collapse-output.mmd](../tests/fixtures/gitgraph/blank-lines/blank-collapse-output.mmd)):

```mmd
gitGraph
  commit

  commit
```

### Operation spacing

Use one space between ordinary operation, reference and option components, even
when authored components touch. Prettier puts one space after a keyword before
what it takes, as in `return x;`, and between successive values in a CSS
declaration. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the same one-space gaps for spaces and tabs after an operation keyword and
between ordinary reference and option components. Do not align columns (see
[Padding that lines a column up](./printed-form.md#padding-that-lines-a-column-up)).
Bare names retain their required boundaries. A directive between two of these
components is placed as under [Directives](./flowchart.md#directives). Gaps
containing comments or hidden forms retain their attachment and physical
boundaries.

[corpus fixture: gitgraph/gram-commit-glued-options] [fixture:
gitgraph/operation-spacing/gap-branch-quoted] [fixture:
gitgraph/operation-spacing/gap-branch-bare] [fixture:
gitgraph/operation-spacing/gap-merge] [fixture:
gitgraph/operation-spacing/touching-message-tag] [fixture:
gitgraph/operation-spacing/lined-up-tags] [fixture:
operation-spacing/directive-between-components]

Input (escaped): `"gitGraph commit\"note\"tag:\"v\"\n"`.

Output
([operation-spacing/touching-message-tag-output.mmd](../tests/fixtures/gitgraph/operation-spacing/touching-message-tag-output.mmd)):

```mmd
gitGraph
  commit msg: "note" tag: "v"
```

### Option colons

Print `id: "A"`, `msg: "M"`, `tag: "T"`, `type: NORMAL`, `parent: "A"` and
`order: 2`: the colon touches its word, with one ordinary space before its
value. The colon is the colon of a key: the option gives its word one value, and
a repeated option replaces it (step 2 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). Preserve
trivia between an option word and its colon, including global directives and
selected semicolons; ordinary whitespace before that colon is invalid. A
directive after the colon is placed as under
[Directives](./flowchart.md#directives). A hidden form after the colon, a yaml
block or a directive, takes that one space too, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it as Prettier
prints a comment after the colon of a key (`{ a:/* c */1 }` is printed
`{ a: /* c */ 1 }`): `commit id:---`, the block on the lines below, is printed
`commit id: ---`. Where a `;` that the line rule ignores stands between them,
the hidden form keeps touching it: `id:;%%{!}%%` stays.

[fixture: gitgraph/hidden-yaml/option-consumed-lf] [fixture:
gitgraph/hidden-directives/option-consumed-lf] [fixture:
gitgraph/option-colons/semicolon-before-hidden-form-touching] [fixture:
gitgraph/option-colons/semicolon-in-directive-before-hidden-form]

[fixture: gitgraph/option-colons/colon-commit] [fixture:
gitgraph/option-colons/colon-order] [corpus fixture:
gitgraph/lex-option-global-before-colon] [corpus fixture:
gitgraph/lex-selected-semicolon-option-word-colon] [fixture:
option-colons/directive-beside-colon]

Input (escaped):
`"gitGraph\ncommit id:\"A\" msg:\t\"M\" tag:  \"T\" type:HIGHLIGHT\n"`.

Output
([option-colons/colon-commit-output.mmd](../tests/fixtures/gitgraph/option-colons/colon-commit-output.mmd)):

```mmd
gitGraph
  commit id: "A" msg: "M" tag: "T" type: HIGHLIGHT
```

### Order and repetitions

Print every option and statement occurrence in source order, including
overwritten ids/types/messages and repeated or empty tags. Do not sort or reduce
scalar options to their final values. Changing scalar or tag option order
changes the drawing; changing the order of two `commit`, `branch`, `merge`, or
`cherry-pick` statements changes the drawing. Swapping two `tag` options or two
`id` options of a `cherry-pick` changes the drawing. Swapping two `accTitle`
lines, two `accDescr` lines, or two `accDescr` blocks changes the accessible
text. Swapping two `title` assignments changes the drawing.

[fixture: gitgraph/order-and-repetitions/order-reverse-id] [fixture:
gitgraph/order-and-repetitions/order-reverse-type] [fixture:
gitgraph/order-and-repetitions/order-reverse-tags] [fixture:
gitgraph/order-and-repetitions/order-dedup-tags] [corpus fixture:
gitgraph/gram-merge-repeated-options] [corpus fixture:
gitgraph/db-overwritten-invalid-merge-id] [fixture:
gitgraph/order-and-repetitions/order-statements] [fixture:
gitgraph/order-and-repetitions/order-statements-branch] [fixture:
gitgraph/order-and-repetitions/order-statements-merge] [fixture:
gitgraph/order-and-repetitions/order-statements-cherry-pick] [fixture:
gitgraph/order-and-repetitions/order-cherry-pick-tags] [fixture:
gitgraph/order-and-repetitions/order-cherry-pick-ids]

Input (escaped): `"gitGraph\ncommit tag:\"x\" tag:\"x\"\n"`.

Output
([order-and-repetitions/order-dedup-tags-output.mmd](../tests/fixtures/gitgraph/order-and-repetitions/order-dedup-tags-output.mmd)):

```mmd
gitGraph
  commit tag: "x" tag: "x"
```

### Messages

Print a message written as a bare string after `msg:`, and keep every message,
empty and repeated ones included: `commit "fix"` is printed `commit msg: "fix"`,
as [Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)
say. A line printed as written keeps the bare string. So does a line where
adding `msg:` would change which `;` mermaid.js ignores on it: in
`commit "style:""#x"id:"a;"` the id is `a`, and with `msg:` it would be `a;`.
What a `;` keeps as written is judged on the statement with the `msg:` that is
added and with every space that the formatting adds, so that a second formatting
changes nothing.

[fixture: gitgraph/messages/message-forms] [fixture:
gitgraph/messages/message-empty] [fixture:
gitgraph/messages/message-line-printed-as-written] [fixture:
gitgraph/title-and-common-values/open-yaml-later-bare-message-switch] [fixture:
gitgraph/messages/message-line-rule-kept] [fixture:
gitgraph/messages/message-lines-read-with-the-keyword] [fixture:
gitgraph/messages/message-lines-read-with-a-spaced-hidden-form] [fixture:
gitgraph/messages/message-lines-read-with-a-spaced-value] [fixture:
gitgraph/messages/message-lines-read-with-a-spaced-value-after-directive]
[fixture: gitgraph/messages/message-lines-read-without-a-touching-gap] [fixture:
gitgraph/messages/message-lines-read-without-a-gap-of-the-line-rule]

Input (escaped): `"gitGraph\ncommit \"bare\" msg:\"explicit\" \"last\"\n"`.

Output
([messages/message-forms-output.mmd](../tests/fixtures/gitgraph/messages/message-forms-output.mmd)):

```mmd
gitGraph
  commit msg: "bare" msg: "explicit" msg: "last"
```

### Quotes

Print each StringLiteral as its complete source span, with escapes unchanged. A
string between `'` is printed between `"`, unless its text holds a `'`, a `"`, a
line break, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. A string also stays between `'` where mermaid.js
would read the added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Other re-encoding
is not performed.

[fixture: gitgraph/quotes/quotes-one-form] [corpus fixture:
gitgraph/lex-string-escapes] [fixture: gitgraph/quotes/single-quote-option]
[fixture: gitgraph/quotes/single-quote-sensitive-kept]

Input (escaped): `"gitGraph\ncommit id:'A' msg:\"a'b\" tag:'a\"b'\n"`.

Output
([quotes/quotes-one-form-output.mmd](../tests/fixtures/gitgraph/quotes/quotes-one-form-output.mmd)):

```mmd
gitGraph
  commit id: "A" msg: "a'b" tag: 'a"b'
```

### References

A branch, checkout and merge reference in quotes that the lexer of every version
that counts reads whole without them is printed without quotes, as the examples
in the documentation of mermaid.js write it (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)): `branch "dev"`
is printed `branch dev` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The reference is plain where it is ASCII letters, digits, and `_`, with `-`,
`.`, and `/` between them, it starts with a letter or `_`, and it is none of the
names that a version that counts reads as something else: `gitGraph`,
`HIGHLIGHT`, `REVERSE`, `NORMAL`, `LR`, and `TB`, in any case, alone or before a
character that is no part of a word (`lr-x`); `commit`, `branch`, `merge`,
`cherry-pick`, `checkout`, and `options`, in any case, as the whole name;
`switch` and `BT` as written; and a name that starts with `title`. So
`"commit-x"`, `"Title"`, and `"bt"` lose their quotes, and `"Merge"`, `"lr-x"`,
`"switch"`, and `"title1"` keep them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Other references keep their quotes, a string is printed between `"` as under
Quotes, and empty, whitespace-only, Unicode, reserved-word, and numeric-looking
quoted names are preserved.

[fixture: references/plain-names-without-quotes] [fixture:
references/names-next-to-a-keyword-without-quotes] [fixture:
references/names-that-need-quotes] [fixture:
gitgraph/references/reference-forms] [corpus fixture:
gitgraph/lex-reference-reserved-quoted] [corpus fixture:
gitgraph/lex-reference-integer-quoted] [fixture:
gitgraph/references/reference-empty]

Input (escaped):
`"gitGraph\nbranch a_b-c/d.e\nbranch \"titleA\"\ncheckout a_b-c/d.e\n"`.

Output
([references/reference-forms-output.mmd](../tests/fixtures/gitgraph/references/reference-forms-output.mmd)):

```mmd
gitGraph
  branch a_b-c/d.e
  branch "titleA"
  checkout a_b-c/d.e
```

### Authored values

Keep string/reference padding, internal spaces, tabs, physical lines, Unicode,
case, escapes, HTML and entities. Empty values remain leaves. A run of spaces
and tabs in a tag is printed as one space, since nothing refers to a tag and
mermaid.js draws it the same (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
The other spellings can change identity and lookup: two commits whose ids differ
only by a run of spaces are two commits, and with the run printed as one space
every version that counts draws one (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
U+FEFF in a commit id stays as written; U+2028, U+2029 and NBSP in a commit id
stay because changing them changes the drawing. Do not reconstruct string or
reference values from converted Db values or decode escapes as JavaScript.
Physical CR conversion is handled separately by the host.

[fixture: gitgraph/authored-values/tag-runs-collapsed] [fixture:
gitgraph/authored-values/tag-runs-css-kept] [fixture:
gitgraph/authored-values/inner-padding-change] [fixture:
gitgraph/authored-values/ids-differing-by-a-run-kept] [fixture:
gitgraph/authored-values/inner-runs-change] [fixture:
gitgraph/authored-values/inner-case-change] [fixture:
gitgraph/authored-values/inner-escape-spelling] [corpus fixture:
gitgraph/html-all-texts] [corpus fixture: gitgraph/entity-all-fields] [corpus
fixture: gitgraph/db-compare-whitespace-id-lookups]

Input (escaped): `"gitGraph\ncommit id:\" A \" tag:\" T \"\n"`.

Output
([authored-values/inner-padding-change-output.mmd](../tests/fixtures/gitgraph/authored-values/inner-padding-change-output.mmd)):

```mmd
gitGraph
  commit id: " A " tag: " T "
```

### Order numbers

Print every unsigned order digit as written, including zero, precision-losing
integers and overflow. A large number such as `9007199254740993` is already in
the form that [rule 3](./printed-form.md#3-a-spelling) gives the digits of a
number, with no zero at its start and no separator, so its digits stay. The
NumericLiteral source, rather than its converted double, is printed. Do not
reorder branches by their numeric orders. Invalid signs, leading zeros,
fractions and exponents remain corpus failures.

[corpus fixture: gitgraph/number-zero] [corpus fixture:
gitgraph/number-precision] [corpus fixture: gitgraph/number-overflow] [fixture:
gitgraph/order-numbers/precision-digits]

Input (escaped): `"gitGraph:branch release order:9007199254740993\n"`.

Output
([order-numbers/precision-digits-output.mmd](../tests/fixtures/gitgraph/order-numbers/precision-digits-output.mmd)):

```mmd
gitGraph
  branch release order: 9007199254740993
```

### Keyword case

Keep the exact operation/header words and `NORMAL`, `REVERSE`, `HIGHLIGHT`.
Other case spellings reject; the printer does not introduce case-insensitive
aliases.

[fixture: gitgraph/keyword-case/type-uppercase]

Input (escaped):
`"gitGraph\ncommit type:NORMAL\ncommit type:REVERSE\ncommit type:HIGHLIGHT\n"`.

Output
([keyword-case/type-uppercase-output.mmd](../tests/fixtures/gitgraph/keyword-case/type-uppercase-output.mmd)):

```mmd
gitGraph
  commit type: NORMAL
  commit type: REVERSE
  commit type: HIGHLIGHT
```

### Checkout aliases

Print each `switch` as `checkout`, keeping its position among later commits:
they have the same history effect, and the examples in the documentation of
mermaid.js write `checkout` 160 times and never `switch` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
Unknown branches remain failures for either word.

[fixture: gitgraph/checkout-aliases/alias-one-form]

Input (escaped): `"gitGraph\nbranch b\nswitch main\ncheckout b\n"`.

Output
([checkout-aliases/alias-one-form-output.mmd](../tests/fixtures/gitgraph/checkout-aliases/alias-one-form-output.mmd)):

```mmd
gitGraph
  branch b
  checkout main
  checkout b
```

### Cherry pick options

Keep all cherry-pick id/parent/tag options in source order and apply the
ordinary operation/colon spacing. Swapping two `tag` options or two `id` options
of a `cherry-pick` changes the drawing. Keep overwritten invalid references,
empty parents, repeated tags and empty tags. The id names the source, and
deleting an empty tag can restore a default tag and change the drawing.
Merge-source parent requirements belong to acceptance, not to printer
reconstruction.

[fixture: gitgraph/cherry-pick-options/cherry-spacing] [corpus fixture:
gitgraph/gram-cherry-pick-repeated-options] [corpus fixture:
gitgraph/gram-cherry-pick-merge-parent] [corpus fixture:
gitgraph/gram-cherry-pick-empty-parent] [corpus fixture:
gitgraph/gram-cherry-pick-tags] [corpus fixture:
gitgraph/db-overwritten-invalid-source] [corpus fixture:
gitgraph/db-cherry-pick-only-empty-tags] [fixture:
gitgraph/order-and-repetitions/order-cherry-pick-tags] [fixture:
gitgraph/order-and-repetitions/order-cherry-pick-ids]

Input (escaped):
`"gitGraph\ncommit id:\"A\"\nbranch b\ncommit id:\"B\"\ncheckout main\ncherry-pick tag:\"x\"id:\"B\"parent:\"A\"tag:\"\"\n"`.

Output
([cherry-pick-options/cherry-spacing-output.mmd](../tests/fixtures/gitgraph/cherry-pick-options/cherry-spacing-output.mmd)):

```mmd
gitGraph
  commit id: "A"
  branch b
  commit id: "B"
  checkout main
  cherry-pick tag: "x" id: "B" parent: "A" tag: ""
```

### Title and common values

Print `title` plus one space and a nonempty value trimmed only at its outer
ends, with a run of spaces and tabs inside it printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same));
empty/whitespace-only titles print bare `title`. Where only directives follow
the text of a title, they are printed with one space before each that has spaces
or tabs before it, and the spaces and tabs after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment.

[fixture: title-and-common-values/title-directives-end-blanks-dropped]

`accTitle: value` and `accDescr: value` take the colon of a key for spaces and
tabs ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints `x = {a : 1}` as `x = { a: 1 };`), and an empty block is printed `{}`, as
rule 1 gives for braces that hold only spaces and tabs (Prettier prints
`x = { }` as `x = {};`). Where only directives follow the text of the value of
such a line, they are printed as they are after the text of a title (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: title-and-common-values/acc-directives-end-blanks-dropped] [fixture:
gitgraph/title-and-common-values/acc-title-empty-directive-gap-kept] [fixture:
gitgraph/title-and-common-values/acc-title-unclosed-empty-directive-gap-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-empty-directive-no-final-newline-gap-kept]
[fixture:
gitgraph/title-and-common-values/acc-descr-empty-directive-gap-printed] [test: a
whitespace character that is no space or tab before an empty directive after the
accTitle line of a gitGraph] [test: a whitespace character that is no space or
tab before an empty directive after the accDescr line of a gitGraph]

A whitespace character that is no space or tab before a `%%`, or before a `%%{`
that no word character follows after its whitespace, that follows an `accDescr`
value stays where it is, as in a pie chart (see
[Accessibility lines](./pie.md#accessibility-lines)), and the spaces and tabs
beside it are printed as one space each. The `title` of a gitGraph is printed as
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
gives, whatever stands before a `%%` after it: the oldest version that counts
rejects it (see
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: a no-break space before a comment after the accDescr line of a gitGraph]
[test: U+3000 before a comment after the accDescr line of a gitGraph] [test:
U+2003 before a comment after the accDescr line of a gitGraph] [test: a
whitespace character that is no space or tab before a comment after the accDescr
line of a gitGraph] [test: a no-break space before a directive and two spaces
before a comment after the accDescr line of a gitGraph] [test: a no-break space
before a comment after the title of a gitGraph]

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
For blocks that keep their braces, put one ordinary space between `accDescr` and
`{`, even when written touching. A directive between the two on one line is
placed as under [Directives](./flowchart.md#directives); line breaks beside
comments and directives there stay, except a line break after a directive that
ends a line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
as do semicolon layouts. Prettier prints one space before the `{` that opens a
block (`class A{}` is printed `class A {}`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space for
spaces and tabs, also where the block holds text. A separate `}` aligns with the
line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). Ordinary description body and standalone comment lines align one
level inside it: the Db removes indentation after LF.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. Print the lines of an
`accDescr` block as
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
Rule 1 keeps the line breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. The spaces and tabs at the
end of the last line of text are dropped where the closer stands on a line of
its own and printed as one space where the closer follows on that same line.
Directives and shared removed comment regions keep their complete source.
Whitespace-only interiors print `{}` because there is no text for interior
whitespace to surround; tabs, line breaks and Unicode whitespace follow the same
rule. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the `{}`
for an interior of spaces and tabs: Prettier prints braces that hold nothing
with nothing inside (`x = { }` is printed `x = {};`). A directive whose lines
after the first start with `*` is the exception: the spaces at the start of
those lines change, as [Directives](./flowchart.md#directives) says.

[test: accessibility blocks: gitgraph runs before an ignored semicolon that text
follows] [test: accessibility blocks: gitgraph runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: gitgraph runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
gitgraph no-break space before a comment line stays] [test: accessibility
blocks: gitgraph no-break space before a directive line after text stays] [test:
accessibility blocks: gitgraph no-break space in a block printed with the colon
is left out] [test: accessibility blocks: gitgraph no-break space on the line of
the brace before a comment line] [fixture:
gitgraph/title-and-common-values/block-run-before-ignored-semicolon] [fixture:
gitgraph/title-and-common-values/blank-lines-at-the-ends-dropped] [fixture:
gitgraph/title-and-common-values/brace-on-a-later-line] [fixture:
gitgraph/title-and-common-values/description-opener-directive] [test:
accessibility blocks: gitgraph line joined by a comment line keeps its spaces]
[test: accessibility blocks: gitgraph line joined by a comment line before the
brace]

[fixture: title-and-common-values/block-touching-with-text-fixed] [fixture:
title-and-common-values/empty-whitespace-interiors] [test: gitgraph Unicode and
tab interiors] [fixture: title-and-common-values/block-trailing-whitespace]
[fixture:
title-and-common-values/block-trailing-whitespace-closer-on-the-text-line]
[fixture: title-and-common-values/block-trailing-tab] [fixture:
title-and-common-values/block-trailing-before-comment-line] [fixture:
title-and-common-values/block-trailing-before-directive-line] [fixture:
title-and-common-values/block-trailing-before-closed-directive] [fixture:
title-and-common-values/block-trailing-semicolon] [fixture:
title-and-common-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: gitgraph no-break-space-at-line-ends] [test: accessibility blocks:
gitgraph line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: gitgraph line-separator-after-the-opening-brace] [test: accessibility
blocks: gitgraph no-break-space-before-brace-one-space] [test: accessibility
blocks: gitgraph whitespace-before-line-separators-kept] [fixture:
gitgraph/title-and-common-values/blank-line-kept] [fixture:
gitgraph/title-and-common-values/blank-line-run-collapsed] [test: accessibility
blocks: gitgraph whitespace-at-the-end-of-the-text]

Comment/directive-only blocks keep their trivia. Keep every repeated, empty and
interleaved assignment, including frontmatter fallback. The pinned grammar reads
no line form on the next physical line, even across blanks/comments/directives,
and the oldest version that counts reads the next line after an empty
`accTitle:` or `accDescr:`, past blank lines, comment lines, and directives, as
its value, so that line of the statement and the whitespace before a `%%` or a
`%%{}%%` after an `accTitle` value, and on both sides of a `;` that the line
rule ignores at its end where such a `%%` follows, stay as written (see
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
colon-form braces stay line text. These choices compact equivalent outer
whitespace without changing the description text or lexical ownership.

[fixture: gitgraph/title-and-common-values/title-trim] [corpus fixture:
gitgraph/title-next-line] [fixture:
gitgraph/title-and-common-values/common-repeats-empty] [fixture:
gitgraph/title-and-common-values/a11y-fixed] [fixture:
gitgraph/title-and-common-values/a11y-no-next-line] [fixture:
gitgraph/title-and-common-values/acc-value-on-next-line-kept] [fixture:
gitgraph/option-colons/statement-after-unread-acc-descr-and-space-kept]
[fixture: gitgraph/title-and-common-values/acc-title-percent-gap-kept] [fixture:
gitgraph/title-and-common-values/block-then-comment-kept] [fixture:
gitgraph/title-and-common-values/common-literal-not-string] [fixture:
gitgraph/title-and-common-values/common-move-front] [corpus fixture:
gitgraph/accdescr-block] [fixture:
gitgraph/title-and-common-values/block-asymmetric-fixed] [corpus fixture:
gitgraph/lex-description-block-only-comment] [corpus fixture:
gitgraph/lex-description-block-only-directive] [fixture:
gitgraph/title-and-common-values/title-next-trivia] [fixture:
gitgraph/title-and-common-values/block-opener-trivia] [corpus fixture:
gitgraph/common-title-only-whitespace] [test:
gitgraph/title-and-common-values/block-opener-join-fixed] [fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-comment-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-directive-and-comment-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-no-final-newline-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-directive-blanks-dropped]
[fixture:
gitgraph/title-and-common-values/acc-title-blanks-before-ignored-semicolon-dropped]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-spaced-directive-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-dash-directive-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-directive-and-empty-directive-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-and-directive-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-and-comment-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-comment-no-final-newline-blanks-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-two-directives-blanks-dropped]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-unclosed-directive-blanks-dropped]
[fixture:
gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-bare-opening-directive-blanks-dropped]
[fixture:
gitgraph/title-and-common-values/acc-title-tab-before-ignored-semicolon-then-comment-kept]
[fixture:
gitgraph/title-and-common-values/acc-title-tab-before-ignored-semicolon-then-directive-blanks-dropped]

In `accTitle:%% note`, 10.9.8 reads `%% note` as the title. An `accDescr:` on
the next line therefore starts a description. The following `commit  id:"c"`
keeps both spaces before `id` and the quote touching the colon because that
whole line is the description.

[fixture: title-and-common-values/acc-descr-after-inline-comment-keeps-commit]
[fixture: title-and-common-values/acc-title-after-unread-line-keeps-commit]

A gitGraph stays as written to its end from the first of these three places,
with the blank lines, comments, and directives between it and the statement
before it, and the formatter does not decide there which later line supplies a
value or which statement a removal takes:

- A directive is left once the directives are removed, as `%%{y}%%` of
  `%%{%%{x}%%y}%%`: the text stays from the line that holds it. `%%{}%%` is no
  directive and keeps nothing.

  [test: gitgraph: unparsed removal after an empty accessibility line] [test:
  gitgraph: later statements after an unparsed removal] [test: gitgraph: a
  statement the second removal takes] [test: gitgraph: a statement the second
  removal takes over a line feed]

- 10.9.8 reads a hidden yaml block as text of the diagram. Such a block can
  leave a string opened inside it, an `accDescr {` block, or an `options`
  section open at its end. A `"` in a comment, or in the value of an
  accessibility statement, opens no string. Nor does a `"` in an `options`
  section of a gitGraph, up to its `end`. That version reads a block so where it
  does not read the opening `---` of the block, or of a block above, as the
  marker: the `---` stands on the first line that it reads after the `:` of an
  `accTitle:` or `accDescr:` with no value, which can be the line of the `:`
  itself, as `accTitle:%%{}%% ---`. It also reads the `---` as a comment where a
  `%%` stays before it on its line, as `%%{}%% ---`.

  [fixture: title-and-common-values/quoted-yaml-kept] [fixture:
  title-and-common-values/quoted-yaml-on-a-directive-line-kept] [fixture:
  title-and-common-values/quoted-yaml-quote-in-a-comment-spaced] [fixture:
  title-and-common-values/quoted-yaml-after-options-string-kept] [fixture:
  title-and-common-values/quoted-yaml-quote-in-options-spaced] [fixture:
  title-and-common-values/quoted-yaml-quote-after-endless-in-options-spaced]
  [fixture: title-and-common-values/quoted-yaml-after-name-with-options-kept]

  The blocks are read in one reading from the first such block, without
  restarting at a later block. Where a block leaves a string or a section open,
  the normal layout is printed only if the following comparisons find no
  difference, since a change can change what that version draws. Otherwise the
  text stays as written from the first block that leaves something open, and a
  description block in that text stays a block.

  - The title and the description for accessibility: the last `accTitle`, and
    the last `accDescr` with a text, which are the ones drawn. They are compared
    without the whitespace at their ends and with each run of whitespace as one
    space.

    [fixture: title-and-common-values/open-yaml-drawn-common-values-formatted]
    [fixture:
    title-and-common-values/open-yaml-description-before-later-description-spaced]

  - What follows the end of each section left open, without the statements for
    accessibility, the comments, and the whitespace outside strings. A spelling
    that the formatter changes, as that of a branch name, is no difference.

    [fixture: title-and-common-values/open-yaml-description-later-block-kept]
    [fixture:
    title-and-common-values/open-yaml-description-closed-before-later-block-spaced]
    [fixture:
    title-and-common-values/quoted-yaml-after-open-description-block-spaced]
    [fixture:
    title-and-common-values/quoted-yaml-after-open-description-block-later-block-kept]
    [fixture: title-and-common-values/open-yaml-description-branch-respelled]
    [fixture: title-and-common-values/open-yaml-options-later-end-kept]
    [fixture: title-and-common-values/quoted-yaml-after-open-options-spaced]
    [fixture: title-and-common-values/open-yaml-options-end-in-string-spaced]
    [fixture: title-and-common-values/open-yaml-options-end-inside-value-spaced]
    [fixture:
    title-and-common-values/open-yaml-options-end-before-present-end-spaced]
    [fixture:
    title-and-common-values/open-yaml-options-end-after-colon-directive-kept]
    [fixture:
    title-and-common-values/open-yaml-options-end-after-brace-directive-kept]
    [fixture: title-and-common-values/open-yaml-options-end-in-description-kept]

  - Each string that opens inside a block and does not close in it.

    [fixture: title-and-common-values/quoted-yaml-kept]

  - The contents of strings read from the block on, including later strings.
    After respelling, the contents must be found among the original ones in the
    same order. Otherwise it counts as a difference. The message of a gitGraph
    commit is not drawn, so it is not compared.

    [fixture: title-and-common-values/open-yaml-later-string-switch-kept]
    [fixture: title-and-common-values/open-yaml-later-message-switch] [fixture:
    title-and-common-values/open-yaml-later-bare-message-switch]

- An empty `accTitle:` or `accDescr:` line takes as its value the first line of
  a statement that runs over several lines once the directives are removed, as a
  label or a string that holds a line break: the text stays from the end of that
  line. 10.9.8 reads what follows in other units, where a closing quote can open
  a string and an `accTitle:` can start in the middle of a line.

  [fixture: title-and-common-values/string-acc-title-continuation-kept]
  [fixture:
  title-and-common-values/string-acc-title-continuation-colon-on-next-line-kept]
  [fixture:
  title-and-common-values/string-acc-descr-block-continuation-brace-on-next-line-kept]
  [fixture: title-and-common-values/string-acc-descr-continuation-kept]
  [fixture: title-and-common-values/string-acc-descr-block-continuation-kept]
  [fixture: title-and-common-values/string-acc-descr-line-continuation-kept]
  [fixture: title-and-common-values/string-acc-title-in-mid-line-kept] [fixture:
  title-and-common-values/switch-in-kept-rest-as-written]

(See
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end).)

An `accTitle:` or an `accDescr:` line whose value ends at a U+2028 or U+2029,
with a comment region after it and a line of `%%` and nothing else after the
region, is printed as written, up to that `%%`: mermaid.js removes the comment
region with the line feed that ends it, so the line after it goes on the line of
the value, and the oldest version that counts takes the `%%` line into the value
that the drawing shows, while the pinned grammar reads it as a comment (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A blank line, a directive line, or the end of the text after the region moves
the line and the region onto lines of their own as before. The title of a
gitGraph is not read so: the oldest version that counts rejects it (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: gitgraph/title-and-common-values/accdescr-ls-comment-at-end-moved] [test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-percent-line-kept]
[test:
gitgraph/title-and-common-values/acctitle-ps-comment-then-percent-line-kept]
[test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-percent-line-at-end-kept]
[test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-comment-lines-then-percent-line-kept]
[test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-two-percent-lines-kept]
[test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-percent-line-crlf-kept]
[test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-blank-line-moved]
[test:
gitgraph/title-and-common-values/acctitle-ls-comment-then-unclosed-directive-line-moved]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-percent-line-kept]
[test:
gitgraph/title-and-common-values/accdescr-ps-comment-then-percent-line-kept]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-percent-line-at-end-kept]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-comment-lines-then-percent-line-kept]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-two-percent-lines-kept]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-percent-line-crlf-kept]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-blank-line-moved]
[test:
gitgraph/title-and-common-values/accdescr-ls-comment-then-unclosed-directive-line-moved]

Input (escaped): `"gitGraph\ntitle\t  A  B\t C  \n"`.

Output
([title-and-common-values/title-trim-output.mmd](../tests/fixtures/gitgraph/title-and-common-values/title-trim-output.mmd)):

```mmd
gitGraph
  title A B C
```

### Escaped quotes

10.9.8 reads no escape in a string: it closes a string at the first `"`, also at
one that a backslash escapes in the other versions, and reads what follows in
other units, where whitespace that formatting adds or removes changes what it
draws. Of the strings that 10.9.8 opens, take the first that it closes at an
escaped quote. Where that quote is followed by the end of its line, a comment,
or the name of an option (`id:`, `msg:`, `tag:`, `type:`, `parent:`, or
`order:`, in either case of letters), the text stays as written from the
statement in which 10.9.8 opens that string. The quote is looked for in the text
without hidden yaml blocks, directives, and comment lines.

[fixture: gitgraph/escaped-quotes/line-end-kept] [fixture:
gitgraph/escaped-quotes/comment-after-kept] [fixture:
gitgraph/escaped-quotes/comment-then-escaped-quote-kept] [fixture:
gitgraph/escaped-quotes/option-after-kept] [fixture:
gitgraph/escaped-quotes/option-in-capitals-kept] [fixture:
gitgraph/escaped-quotes/quote-joined-by-a-removal-kept] [fixture:
gitgraph/escaped-quotes/name-with-options-kept] [fixture:
gitgraph/escaped-quotes/quote-opened-in-an-earlier-statement-kept]

A string is passed over in two cases, since the two readings meet again at a
later line: where a comment follows its quote and the string of the tree closes
at the one `"` left on that line, with at most a comment after it; and where
nothing or a comment with no `"` follows its quote on the line and the string of
the tree closes at the one `"` of a later line, with nothing after it, where
10.9.8 reads all up to the end of that line as accessibility statements and
comments. In both, no backslash escapes that `"` and no `%%` precedes it on its
line.

[fixture: gitgraph/escaped-quotes/comment-after-quote-spaced] [fixture:
gitgraph/escaped-quotes/accessibility-line-after-quote-spaced] [fixture:
gitgraph/escaped-quotes/percent-comment-before-accessibility-line-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-empty-line-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-another-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-block-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-statement-kept]

Where a `%%` precedes the `"`, the text is kept, also where 10.9.8 draws the
same after formatting.

[fixture: gitgraph/escaped-quotes/comment-mark-before-quote-kept]

Where 10.9.8 rejects what stands further on, more is kept than needed.

Where anything else follows that quote on its line, 10.9.8 rejects the diagram
before and after formatting, so no string keeps anything.

[fixture: gitgraph/escaped-quotes/word-after-spaced]

Input (escaped):
`"gitGraph\ncommit   id:\"a\"\ncommit   id:\"F\\\"\ncommit   id:\"\ncheckout main\ncommit   id:\"\naccDescr: \"\n"`.

Output
([escaped-quotes/line-end-kept-output.mmd](../tests/fixtures/gitgraph/escaped-quotes/line-end-kept-output.mmd)):

```mmd
gitGraph
  commit id: "a"
commit   id:"F\"
commit   id:"
checkout main
commit   id:"
accDescr: "
```

### Multiline values

Do not wrap operations/options/values at printWidth: wrapping an option onto the
next line is rejected. Keep physical quoted lines, their continuation columns
and internal blank lines. Description bodies use the shared indentation above;
hidden consumed-LF gaps follow their own preservation rules.

[fixture: gitgraph/multiline-values/long-kept] [fixture:
gitgraph/multiline-values/multiline-string] [fixture:
gitgraph/multiline-values/block-columns-fixed]

Input (escaped):
`"gitGraph\ncommit id:\"a-very-long-identifier-that-stays-written\" msg:\"long authored message with several words\" tag:\"release-with-a-long-tag\" type:HIGHLIGHT\n"`
({"printWidth": 20}).

Output
([multiline-values/long-kept-output.mmd](../tests/fixtures/gitgraph/multiline-values/long-kept-output.mmd)):

```mmd
gitGraph
  commit id: "a-very-long-identifier-that-stays-written" msg: "long authored message with several words" tag: "release-with-a-long-tag" type: HIGHLIGHT
```

### Comments

Align ordinary standalone comments one body step down, or at column one before
the header. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
depth of a standalone comment line inside the diagram body, as Prettier prints
the lines inside a block. Inline comments stay on the same line. A comment that
touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Keep marks and content. The
whitespace at the start of the text of a comment and the runs of whitespace
inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written. The spaces and
tabs at the end of the line of a comment are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. Native
comments keep LS/PS as content; strings/blocks own percent text while line
values stop before it. Common removed regions retain complete source spans. The
first column reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: gitgraph/comments/comment-text-as-written] [fixture:
gitgraph/comments/comment-placement] [fixture:
gitgraph/comments/comment-bare-triple] [fixture:
gitgraph/comments/comment-in-values] [corpus fixture: gitgraph/comment-string]
[corpus fixture: gitgraph/comment-between-mark-characters] [corpus fixture:
gitgraph/comment-native-ls-content]

On an `accTitle:` or an `accDescr:` line, a comment that touches the text stays
touching: 10.9.8 reads the line to its end, so a space before the `%%` would be
a part of the text that it draws (see
[Accessibility lines that the oldest version reads to the end](./compatibility.md#accessibility-lines-that-the-oldest-version-reads-to-the-end)).

[fixture: comments/comment-after-accessibility-line-kept]

10.9.8 reads the line after an empty `accTitle:` or `accDescr:` as the value, so
a comment on that line keeps the spacing written before it too.

[fixture: comments/comment-on-value-line-kept] [fixture:
comments/comment-spaced-on-value-line-kept] [fixture:
comments/brace-comment-on-value-line-kept]

Input (escaped):
`"  %% before\ngitGraph %% header\ncommit%% glued\ncommit  %% apart\n    %% last\n"`.

Output
([comments/comment-placement-output.mmd](../tests/fixtures/gitgraph/comments/comment-placement-output.mmd)):

```mmd
%% before
gitGraph %% header
  commit %% glued
  commit %% apart
  %% last
```

[fixture: gitgraph/comments/hidden-comment-indentation]

### Global directives

Keep global directive content and order. Swapping two global `init` directives
that set the same option changes the drawing. Within a printed line, place a
directive as under [Directives](./flowchart.md#directives). A closed directive
that stands on one line between the header and a statement, or between two
statements, is printed on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `gitGraph%%{wrap}%% commit`, `%%{wrap}%%` is printed on a line between
`gitGraph` and `commit`. A directive that is not closed, or that stands with a
comment, moves with the following unit: its right boundary stays touching or
separated, while its left contact is broken. Ordinary standalone starting
indentation becomes one body step.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone directive line inside the diagram body, as Prettier prints the lines
inside a block. Preserve directives inside strings, word/colon boundaries and
EOF-reaching unclosed forms. Their opaque text and independent configuration
effect must not be reconstructed. Atomic cuts remain specified failures.

[fixture: gitgraph/global-directives/header-to-body]

[fixture: gitgraph/global-directives/directive-sides] [fixture:
gitgraph/global-directives/directive-lines] [corpus fixture:
gitgraph/directive-commit-id] [corpus fixture: gitgraph/directive-in-string]
[corpus fixture: gitgraph/directive-open-after-header] [fixture:
gitgraph/global-directives/directive-order-change]

Input (escaped):
`"gitGraph\ncommit id%%{wrap}%%:\"A\"\ncommit id:%%{wrap}%% \"B\"\n"`.

Output
([global-directives/directive-sides-output.mmd](../tests/fixtures/gitgraph/global-directives/directive-sides-output.mmd)):

```mmd
gitGraph
  commit id%%{wrap}%%: "A"
  commit id: %%{wrap}%% "B"
```

### Hidden yaml

Keep every yaml-block GitgraphIgnoredText in its named
header/option/name/textAfter/body owner as the complete source span, including
internal common trivia. The spaces and tabs at the end of the line that opens a
hidden `---` block are left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Preserve consumed LF outside its range, and the closing padding where a
statement needs it (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Exterior spare LF and edge blanks follow [Blank lines](#blank-lines). Do not add
LF before it. A body opener may indent one step; internal and closing columns
stay. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both: the
line that opens a hidden form stands at the level of the lines around it, as
every line inside a block does, whatever it holds, and its later lines keep
their columns, as Prettier keeps the later lines of a block comment as written
where they do not all, the line of the closing mark included, start with `*` (in
a block, `    /* x` and `  y */` are printed `  /* x` and `  y */`). A directive
whose lines all start with `*` is the exception: its lines move as
[Directives](./flowchart.md#directives) says. Empty bodies, three fences, later
qualifying closers and multiple forms remain opaque. Earlier strings/blocks/line
values retain ownership. Moving or trimming these boundaries can reject an
accepted history.

[corpus fixture: gitgraph/lex-yaml-invalid-body] [corpus fixture:
gitgraph/lex-hidden-yaml-before-option-value] [fixture:
gitgraph/hidden-yaml/yaml-close-indent-invalid] [corpus fixture:
gitgraph/lex-hidden-yaml-commit-closing-space] [corpus fixture:
gitgraph/lex-yaml-empty-body] [corpus fixture:
gitgraph/lex-yaml-three-adjacent-fences] [corpus fixture:
gitgraph/lex-yaml-two-nonempty-in-gap] [corpus fixture: gitgraph/lex-yaml-block]
[corpus fixture: gitgraph/lex-yaml-common-init-effect] [corpus fixture:
gitgraph/lex-hidden-yaml-closer-skips-nonboundary] [corpus fixture:
gitgraph/lex-hidden-yaml-commit-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-commit-eof] [corpus fixture:
gitgraph/lex-hidden-yaml-branch-closing-space] [corpus fixture:
gitgraph/lex-hidden-yaml-branch-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-branch-eof] [corpus fixture:
gitgraph/lex-hidden-yaml-checkout-closing-space] [corpus fixture:
gitgraph/lex-hidden-yaml-checkout-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-checkout-eof] [corpus fixture:
gitgraph/lex-hidden-yaml-switch-closing-space] [corpus fixture:
gitgraph/lex-hidden-yaml-switch-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-switch-eof] [corpus fixture:
gitgraph/lex-hidden-yaml-merge-closing-space] [corpus fixture:
gitgraph/lex-hidden-yaml-merge-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-merge-eof] [corpus fixture:
gitgraph/lex-hidden-yaml-cherry-pick-closing-space] [corpus fixture:
gitgraph/lex-hidden-yaml-cherry-pick-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-cherry-pick-eof] [corpus fixture:
gitgraph/lex-hidden-yaml-block-closing-space] [corpus fixture:
gitgraph/lex-hidden-yaml-block-spare-lf] [corpus fixture:
gitgraph/lex-hidden-yaml-block-eof] [corpus fixture:
gitgraph/header-hidden-before-colon] [corpus fixture:
gitgraph/header-hidden-before-direction] [corpus fixture:
gitgraph/header-two-hidden-forms] [corpus fixture:
gitgraph/lex-hidden-yaml-before-branch-name] [corpus fixture:
gitgraph/lex-hidden-yaml-before-type] [corpus fixture:
gitgraph/lex-hidden-yaml-before-order] [corpus fixture:
gitgraph/lex-yaml-string] [corpus fixture:
gitgraph/lex-hidden-yaml-global-comment-body] [corpus fixture:
gitgraph/lex-hidden-yaml-opener-tab] [corpus fixture:
gitgraph/lex-yaml-empty-then-nonempty] [fixture:
gitgraph/hidden-yaml/standalone-closing-padding] [fixture:
gitgraph/hidden-yaml/option-consumed-lf]

Input (escaped): `"gitGraph commit id:---\nopaque\n---\n\"root\"\n"`.

Output
([hidden-yaml/option-consumed-lf-output.mmd](../tests/fixtures/gitgraph/hidden-yaml/option-consumed-lf-output.mmd)):

```mmd
gitGraph
  commit id: ---
opaque
---
"root"
```

### Hidden directives

Use the same source/boundary preservation as Hidden yaml for directive-kind
GitgraphIgnoredText, including all nine statement suffix kinds. When `commit`
follows on the next line, `commit%%{}%% ` keeps its final space, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives `commit%%{}%%`,
which some of the versions of mermaid.js that count reject (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This is one of the places where mermaid.js decides against the whitespace of
rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
This native form is distinct from a global directive. Keep
empty/punctuation/multiline contents and earlier string/block ownership. A
nonqualifying closer can remain inside the form until a later closer, or fall
back to a native comment; do not insert a boundary that changes that
classification. Required missing components still reject. Where every line of
one after the first starts with `*`, its lines move as
[Directives](./flowchart.md#directives) says.

[fixture: gitgraph/hidden-directives/hidden-directive-body]

[fixture: gitgraph/hidden-directives/body-star-interior-moved] [corpus fixture:
gitgraph/lex-option-before-type-value-hidden] [corpus fixture:
gitgraph/lex-hidden-directive-commit-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-commit-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-closer-skips-nonboundary] [corpus fixture:
gitgraph/lex-hidden-directive-common-init-effect] [corpus fixture:
gitgraph/lex-hidden-directive-unknown-content] [corpus fixture:
gitgraph/lex-hidden-directive-string] [corpus fixture:
gitgraph/lex-hidden-directive-commit-eof] [corpus fixture:
gitgraph/lex-hidden-directive-branch-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-branch-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-branch-eof] [corpus fixture:
gitgraph/lex-hidden-directive-checkout-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-checkout-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-checkout-eof] [corpus fixture:
gitgraph/lex-hidden-directive-switch-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-switch-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-switch-eof] [corpus fixture:
gitgraph/lex-hidden-directive-merge-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-merge-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-merge-eof] [corpus fixture:
gitgraph/lex-hidden-directive-cherry-pick-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-cherry-pick-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-cherry-pick-eof] [corpus fixture:
gitgraph/lex-hidden-directive-title-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-title-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-title-eof] [corpus fixture:
gitgraph/lex-hidden-directive-acctitle-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-acctitle-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-acctitle-eof] [corpus fixture:
gitgraph/lex-hidden-directive-accdescr-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-accdescr-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-accdescr-eof] [corpus fixture:
gitgraph/lex-hidden-directive-block-closing-space] [corpus fixture:
gitgraph/lex-hidden-directive-block-spare-lf] [corpus fixture:
gitgraph/lex-hidden-directive-block-eof] [corpus fixture:
gitgraph/lex-hidden-directive-before-branch-name] [corpus fixture:
gitgraph/lex-hidden-directive-before-checkout-name] [corpus fixture:
gitgraph/lex-hidden-directive-before-merge-name] [corpus fixture:
gitgraph/lex-option-between-options-hidden] [corpus fixture:
gitgraph/lex-option-before-message-hidden] [corpus fixture:
gitgraph/lex-branch-between-name-order-hidden] [corpus fixture:
gitgraph/lex-hidden-directive-block] [corpus fixture:
gitgraph/lex-hidden-directive-fallback-complete-statement] [corpus fixture:
gitgraph/lex-hidden-directive-between-option-value] [fixture:
gitgraph/hidden-directives/hidden-add-boundary-invalid] [fixture:
gitgraph/hidden-directives/standalone-closing-padding] [test:
gitgraph/hidden-directives/hidden-physical-multiline] [fixture:
gitgraph/hidden-directives/option-consumed-lf] [fixture:
gitgraph/hidden-directives/commit-closing-padding]

Input (escaped): `"gitGraph commit id:%%{!}%%\n'root'\n"`.

Output
([hidden-directives/option-consumed-lf-output.mmd](../tests/fixtures/gitgraph/hidden-directives/option-consumed-lf-output.mmd)):

```mmd
gitGraph
  commit id: %%{!}%%
"root"
```

### Semicolons

Keep every authored semicolon. A segment that holds a kept `;` is formatted as
anywhere else, except where formatting could change which `;` the line rule
ignores. The rule reads a segment from the first `:` after `style` or `classDef`
to the last `#` before its last kept `;`, with no whitespace between the `:` and
the `#` (see [Semicolons](./flowchart.md#semicolons)), so the gaps and the
padding inside that stretch keep whether they hold whitespace, a run becoming
one space, and the rest of the segment follows the ordinary rules of this
diagram. Text that no part of the layout holds stays as written. A statement
over several lines whose lines, joined with one space or with nothing, could
change which `;` the line rule ignores keeps the text of each segment, up to its
last kept `;`, as written; any other statement over several lines is formatted
like one on a single line.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted]

The header and the first statement stay on one line where a line break between
them would change which `;` the line rule ignores. Preserve style/classDef
passes, colon/hash whitespace, case, repeated semicolons and directive-rejoined
triggers; LS/PS segment bounds stay distinct. Removing a selected semicolon can
select another and change the drawing. Atomic cuts remain failures.

[fixture: gitgraph/semicolons/native-commit-value] [fixture:
gitgraph/semicolons/semicolon-header-moved] [corpus fixture:
gitgraph/style-both-words] [corpus fixture: gitgraph/style-colon-space] [corpus
fixture: gitgraph/style-tag-three-semicolons] [corpus fixture:
gitgraph/style-directive-rejoins] [fixture:
gitgraph/semicolons/semicolon-cross-trigger] [fixture:
gitgraph/semicolons/semicolon-remove-selected] [corpus fixture:
gitgraph/style-ls-segment]

Input (escaped): `"gitGraph title style:#a;b\n"`.

Output
([semicolons/semicolon-header-moved-output.mmd](../tests/fixtures/gitgraph/semicolons/semicolon-header-moved-output.mmd)):

```mmd
gitGraph
  title style:#a;b
```

### Trailing whitespace

Remove harmless exterior ASCII padding after ordinary headers and completed
options, names, numbers and blocks. Common line values use their outer-edge
rules. A directive whose lines after the first start with `*` is the exception:
the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says. Keep trailing source inside
strings, directive/hidden interiors, protected segments and continuation lines;
comments follow [Comments](#comments). Spaces and tabs after a hidden form stay
only where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).

[fixture: gitgraph/trailing-whitespace/trailing-safe] [fixture:
gitgraph/trailing-whitespace/trailing-string-kept] [corpus fixture:
gitgraph/lex-hidden-directive-commit-eof] [fixture:
gitgraph/trailing-whitespace/hidden-eof-padding]

Input (escaped):
`"gitGraph \t\ncommit id:\"A\"  \nbranch b order:2\t\naccDescr {D}\t"`.

Output
([trailing-whitespace/trailing-safe-output.mmd](../tests/fixtures/gitgraph/trailing-whitespace/trailing-safe-output.mmd)):

```mmd
gitGraph
  commit id: "A"
  branch b order: 2
  accDescr: D
```

### Line terminators and unicode

Reuse the shared host line-ending policy: normalize physical CR/CRLF to LF and
emit configured endOfLine, including within values, blocks and hidden forms.
Preserve LS/PS/NBSP/BOM in content; only common line-value edges trim common
whitespace. A U+FEFF at the end of the id of a commit of a gitGraph stays as
written: replacing it with a space, or leaving it out, changes the name of the
text in the accessibility tree in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Plain block-opener whitespace can join. Structural non-ASCII separators stay
rejected. A leading BOM follows Prettier host handling, not a byte-identity
guarantee.

[test: gitgraph/line-terminators-and-unicode/eol-cr] [test:
gitgraph/line-terminators-and-unicode/eol-crlf] [test:
gitgraph/line-terminators-and-unicode/eol-string-crlf] [test:
gitgraph/line-terminators-and-unicode/eol-block-cr] [test:
gitgraph/line-terminators-and-unicode/eol-hidden-crlf] [test:
gitgraph/line-terminators-and-unicode/eol-output-crlf] [test:
gitgraph/line-terminators-and-unicode/eol-output-cr] [test:
gitgraph/line-terminators-and-unicode/unicode-values] [test:
gitgraph/line-terminators-and-unicode/unicode-line-trim] [test:
gitgraph/line-terminators-and-unicode/unicode-leading-bom] [corpus fixture:
gitgraph/div-detect-bare-before-header-ls] [test:
gitgraph/line-terminators-and-unicode/unicode-to-lf-change] [test: gitGraph: a
U+FEFF at the end of the id of a commit]

Input (escaped): `"gitGraph\rcommit id:\"A\"\r"`.

Output (escaped): `"gitGraph\n  commit id: \"A\"\n"`.

### Frontmatter yaml

Send only safe real frontmatter to the existing YAML formatter. The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Keep
malformed, HTML-hazard or delimiter-producing YAML as written; with `title: <a`
in the frontmatter and `accTitle: b="c">d` below `gitGraph`, the accessibility
line is printed as written, since
[a tag that starts in the frontmatter](./compatibility.md#html-tags-that-start-in-the-frontmatter)
can change how mermaid.js reads the text below it. YAML uses the shared positive
indentation minimum even at tabWidth zero. If retained preheader hidden text
exists, keep the prefix, laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives, including the leading LF before a `---` line, comments, bare-line trivia,
second-scan forms and real/hidden order: removing the leading LF from the prefix
with `title: Ignored` makes every version that counts draw the title `Ignored`
where the written form draws none (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Hidden forms never enter the YAML formatter.

[fixture: gitgraph/frontmatter-yaml/frontmatter-safe] [fixture:
gitgraph/frontmatter-yaml/prefix-promote-change] [fixture:
gitgraph/frontmatter-yaml/prefix-malformed-yaml-kept] [fixture:
gitgraph/frontmatter-yaml/prefix-retained] [corpus fixture:
gitgraph/detect-block-after-real-frontmatter] [corpus fixture:
gitgraph/lex-hidden-directive-second-scan] [corpus fixture:
gitgraph/frontmatter-html] [corpus fixture:
gitgraph/div-frontmatter-invalid-yaml] [corpus fixture:
gitgraph/div-frontmatter-cross-title-value] [fixture:
gitgraph/frontmatter-yaml/frontmatter-zero-minimum] [fixture:
gitgraph/frontmatter-yaml/frontmatter-zero-invalid] [fixture:
gitgraph/frontmatter-yaml/frontmatter-delimiter-padding] [fixture:
gitgraph/frontmatter-yaml/frontmatter-indented]

Input (escaped):
`"---\ntitle:   T\nconfig: {gitGraph: {mainBranchName: trunk, mainBranchOrder: 3}}\n---\ngitGraph\ncommit\n"`.

Output
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/gitgraph/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: T
config: { gitGraph: { mainBranchName: trunk, mainBranchOrder: 3 } }
---
gitGraph
  commit
```

### Final newline

Ordinary accepted files end with one configured newline, including header-only
input, final operations, bare comments and empty blocks. Prettier ends the text
with one line break and no blank line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore removes
ordinary terminal blank runs. Preserve retained-prefix boundaries; a closed
hidden form can gain the final LF, and so does a directive that is not closed.
This reuses the shared predictable file ending while respecting consumed-LF
boundaries.

[corpus fixture: gitgraph/header-eof] [fixture:
gitgraph/final-newline/final-commit] [fixture:
gitgraph/final-newline/final-comment] [fixture:
gitgraph/final-newline/final-block] [fixture:
gitgraph/trailing-whitespace/hidden-eof-padding] [fixture:
gitgraph/final-newline/final-open-global] [corpus fixture:
gitgraph/div-detect-c4container-comment-eof]

Input (escaped): `"gitGraph\naccDescr{}"`.

Output
([final-newline/final-block-output.mmd](../tests/fixtures/gitgraph/final-newline/final-block-output.mmd)):

```mmd
gitGraph
  accDescr {}
```

### Specified readings

Known divergences use the specification acceptance and Db reading. Standalone
parse failures report a syntax error; Markdown declines embedding and leaves the
payload to its host. Do not repair atomic directive or selected-semicolon cuts.
Frontmatter HTML uses the body-only specified reading; opaque malformed YAML has
no invented accepted configuration or raw Db. C4 detection and bare percent
lines use existing divergence identifiers. Raw rejection has no raw Db. Empty
quoted options and empty description blocks remain accepted.

[corpus fixture: gitgraph/div-directive-in-commit] [corpus fixture:
gitgraph/div-style-semicolon-in-order-number] [corpus fixture:
gitgraph/div-frontmatter-cross-title-value] [corpus fixture:
gitgraph/div-frontmatter-invalid-yaml] [corpus fixture:
gitgraph/div-detect-c4container-comment-eof] [corpus fixture:
gitgraph/div-detect-bare-before-header-ls] [corpus fixture:
gitgraph/gram-commit-empty-values] [corpus fixture:
gitgraph/common-block-only-whitespace]

For example, `gitGraph\ncom%%{wrap}%%mit id:"A"` reports a syntax error. No
repaired output is supplied; Markdown leaves the payload to its host.

### Markdown fences

Use the shared Markdown route for the dedented payload. A statement on the line
of the header moves to a line of its own, as in
[ER diagrams](./er.md#statements-one-per-line) and
[Gantt charts](./gantt.md#statements-one-per-line);
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form (see [Statements one per line](#statements-one-per-line)). The host
supplies fence/list/quote indentation and EOL. It trims final payload-line
padding, including a final hidden-boundary space. Spaces and tabs after a hidden
form inside the payload stay only where a statement needs them (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
The Markdown host gives this final padding of spaces and tabs the form of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints a
fenced payload ending in `commit%%{}%% ` with no space after the hidden form.
Check host output and idempotence separately from payload Db, tree and source.

[test: gitgraph Markdown: top-level] [test: gitgraph Markdown: list] [test:
gitgraph Markdown: quote] [test: gitgraph Markdown: zero] [test: gitgraph
Markdown: tabs] [test: gitgraph Markdown: hidden-gap] [test: gitgraph Markdown:
hidden-boundary] [test: gitgraph Markdown: preheader] [test: gitgraph Markdown:
frontmatter] [test: gitgraph Markdown: global-and-semicolons] [test: gitgraph
Markdown: final-comment] [test: gitgraph Markdown: final-hidden-padding] [test:
gitgraph Markdown: rejected]

Input (escaped):

````json
"```mermaid\ngitGraph:commit id:\"Fence\"\n```\n"
````

Output (escaped):

````json
"```mermaid\ngitGraph\n  commit id: \"Fence\"\n```\n"
````
