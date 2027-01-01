# Venn formatting rules

Japanese version: [venn.ja.md](./venn.ja.md)

How prettier-plugin-mmd formats `venn-beta`, following the
[Venn syntax](../../spec/docs/diagrams/venn.md) and
[tree](../../spec/docs/ast/venn.md). Each choice retains what mermaid.js reads;
where several forms have the same Db, the rule states its reason.

Some words used below:

- A **declaration** is a `set` or `union` statement. A **name list** supplies
  its sets, or the targets of text/style.
- **Explicit text** supplies targets (`text A item`); **implicit text** has
  `targets: null` (`  text item`) and uses the last declaration while its
  **mode** is enabled. Positive indentation selects syntax, not nesting.
- A **value** is an authored name, id, label, size, style value or title.
  **Exterior whitespace** lies outside values, comments and directives.
- A **directive** is `%%{ ... }%%`, removed before the diagram is read. A
  **standalone comment** occupies its own line; a **trailing comment** follows
  other text. A **diagram comment** is read by the Venn reader itself; a common
  comment region is removed earlier. A **swallowed fragment** is the preceding
  code unit recorded as `VennIgnoredText`.
- A **line** ends at LF after CR/CRLF normalization. A **line-rule segment** is
  what the shared semicolon rule reads: it ends at a line terminator, U+2028 or
  U+2029 outside directives, and is read without directives or removed common
  comment regions. A diagram comment does not shield its separators. Exact-case
  `style` or `classDef`, a colon, a later hash without intervening whitespace,
  and a later semicolon can select the segment's last semicolon for removal. See
  [the shared rule](../../spec/docs/common.md#style-and-classdef-lines).
- A **protected stretch** (or **kept part**) is the printer's prefix through the
  last semicolon, extended through whole crossing values, comments and
  directives. It can cover several line-rule segments: the printer cannot cut a
  diagram comment at a Unicode separator without exposing its text as diagram
  syntax or changing which semicolon the line rule selects. A crossing value is
  kept whole.

  [fixture: line-rule-and-kept-lines/crossing-multiline-value]

Input/output examples link to fixed formatting fixtures. In escaped strings,
`\n` is LF, `\r` CR, `\t` a tab, and `\u2028`/`\u2029` the Unicode separators;
those denote characters, not backslashes in a diagram. See
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Header

The exact `venn-beta` header stands at column one so the diagram is easy to
find; ordinary header-line statements move to body lines, while attached
fragments, directives and kept parts retain their relations.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`; the comment after the `;` that
follows the header (`venn-beta;%% c`) stays touching it all the same, since
every version that counts rejects `venn-beta; %% c` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: venn/header-before-comment] [corpus fixture:
venn/header-before-directive] [corpus fixture:
venn/header-before-frontmatter-comment] [corpus fixture:
venn/header-statement-tab] [fixture: venn/header/header-comment-fragment]
[corpus fixture: venn/db-form-set] [fixture: venn/header/header-inline]
[fixture: venn/header/header] [fixture:
venn/header/header-leading-inline-directive] [corpus fixture:
venn/header-only-lf] [corpus fixture: venn/header-only] [fixture:
venn/header/header-semicolon-prefix] [fixture: venn/header/header-title]
[fixture: venn/header/header-trailing-comment]

Input (escaped):

```json
"venn-beta set A"
```

Output
([header/header-inline-output.mmd](../tests/fixtures/venn/header/header-inline-output.mmd)):

```mmd
venn-beta
  set A
```

Under the specified
[`c4-keyword-anywhere`](../../spec/docs/known-divergences/c4-keyword-anywhere.md)
divergence, C4 words in names or values do not change Venn dispatch; these
accepted inputs follow their Venn formatting rules.

[corpus fixture: venn/div-c4-bare-identifier] [fixture:
venn/header/div-c4-detector]

Input (escaped):

```json
"venn-beta\nset \"C4Container\""
```

Output
([header/div-c4-detector-output.mmd](../tests/fixtures/venn/header/div-c4-detector-output.mmd)):

```mmd
venn-beta
  set C4Container
```

### Indentation

With spaces, one configured indentation level is at least one character, even
with `tabWidth: 0`; `useTabs` still supplies a tab. Removing the last
indentation character from implicit text is rejected in every version that
counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Only implicit text needs that positive marker: every version that counts rejects
it without the space between its leading directives, where nothing else indents
it (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
the other statements stand at the level that `tabWidth` gives them, which is
none with `tabWidth: 0`.

[fixture: venn/indentation/tab-width-0] [fixture:
venn/indentation/tab-width-0-leading-directive] [fixture:
venn/indentation/tab-width-0-kept] [fixture:
venn/indentation/tab-width-0-kept-leading-directive] [fixture:
venn/indentation/tab-width-0-internal-marker] [fixture:
venn/indentation/tab-width-0-use-tabs]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the `set`,
`union`, `style`, and `title` statements one configured step deeper than the
header (`tabWidth`, `useTabs`), as Prettier prints the lines inside a block. An
implicit text statement stands one step deeper still. It writes no target and
takes that of the `set` or `union` above it: at the column of that statement,
nothing would show that it belongs to it. With `tabWidth: 0`, that step is one
character, for the reason above. mermaid.js skips the indentation before `set`,
`union`, `style`, and `title`, so it does not change their reading. Whitespace
before `text` selects an implicit text statement while mode is enabled, so an
explicit text statement (`text A item`) stands at the level of the header,
whatever the mode: indenting it can change its reading, and the one form does
not depend on the mode. Positive indentation selects implicit syntax while mode
is enabled; the width of the indentation has no further meaning to mermaid.js. A
declaration enables mode, a later ordinary line-start statement clears it, and
another declaration enables it again. The comment and directive lines before a
statement stand at its level.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts standalone
comment and directive lines one level deeper than the header in a body whose
statements are all `set`, `union`, `style`, or `title`, including before the
first and after the last statement, as Prettier prints the lines inside a block.

[corpus fixture: venn/db-indent-width] [fixture:
venn/indentation/ordinary-statements-stand-one-step-deep] [fixture:
venn/indentation/explicit-text-stays-at-the-header] [fixture:
venn/indentation/comment-and-directive-lines-follow-the-statement] [corpus
fixture: venn/db-form-indent-id-label] [corpus fixture:
venn/db-form-indent-number] [corpus fixture: venn/db-form-indent-string] [corpus
fixture: venn/db-form-indent-string-label] [corpus fixture:
venn/db-indent-after-header-set] [corpus fixture:
venn/db-indent-after-indented-set] [corpus fixture:
venn/db-indent-after-indented-union] [corpus fixture:
venn/db-indent-after-union] [fixture: venn/indentation/explicit-indent-unsafe]
[corpus fixture: venn/db-indent-id-eof] [fixture: venn/indentation/indent-four]
[fixture: venn/indentation/indent-tabs] [fixture: venn/indentation/indent-width]
[fixture: venn/indentation/leading-directives-positive] [fixture:
venn/indentation/leading-directives-zero] [fixture:
venn/indentation/marker-kept-prefix] [fixture:
venn/indentation/mode-end-explicit] [fixture: venn/indentation/mode-end-style]
[fixture: venn/indentation/mode-end-title] [corpus fixture:
venn/db-form-text-id] [fixture: venn/indentation/mode-no-current] [fixture:
venn/indentation/mode-reenabled] [fixture:
venn/indentation/union-positive-widths]

Input (escaped):

```json
"venn-beta\n    set A\n         text one\n text two"
```

Output
([indentation/indent-width-output.mmd](../tests/fixtures/venn/indentation/indent-width-output.mmd)):

```mmd
venn-beta
  set A
    text one
    text two
```

A line of only directives stands at the first column instead where a line before
it ends with `title`, in any letter case, as a name or at the end of a `style`
value, with nothing after it but directives that touch it, a `;` that mermaid.js
ignores, and spaces and tabs. Two directives that touch are printed with a space
between them (see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)),
so where the first of these lines holds them, it is indented after an empty line
(see [Blank lines](#blank-lines)). Where a directive on that line gets one space
before it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says, the word no longer ends the line that way, and the lines after it are
indented as others are. mermaid.js removes the directives and the comment lines
before it reads the text, and reads `title`, the line feed, and the indentation
of the directive line as a title
([rule 12](../../spec/docs/diagrams/venn.md#units-and-contexts)). It rejects
that title, except after a `style` value with text before `title`: there it
takes `title` off the value and reads the indentation as the title of the
diagram. After an empty line nothing before a directive is read, and the line is
indented; mermaid.js removes a `%%` comment line with the empty lines before it,
so an empty line counts here only where no `%%` comment line follows it before
the directive.

[fixture: indentation/comment-line-after-set-named-title] [fixture:
indentation/directive-after-set-named-title-with-trailing-space] [fixture:
indentation/directive-after-set-named-uppercase-title] [fixture:
indentation/directive-after-text-named-title] [fixture:
indentation/directive-after-style-value-title] [fixture:
indentation/directive-after-style-value-of-title-alone] [fixture:
indentation/directive-after-title-and-empty-line] [fixture:
indentation/directive-after-title-empty-line-and-directive-comment-line]

The line is indented as any other where a directive on the line of `title` has
whitespace before it, or where the line that mermaid.js then reads is empty,
also after a comment at the end of the text.

[fixture: indentation/touching-directives-after-set-named-title] [fixture:
indentation/directive-after-spaced-directive-after-title] [fixture:
indentation/empty-line-after-set-named-title] [fixture:
indentation/directive-after-set-named-title-before-end-comment] [fixture:
indentation/directive-after-set-named-title] [fixture:
indentation/directive-after-union-ending-with-title] [fixture:
indentation/directive-after-title-with-directive-and-ignored-semicolon]

A comment line or a directive line before the header stands at the first column,
which reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/comments-align] [fixture:
indentation/directive-before-the-header-at-the-first-column]

### Statements one per line

Ordinary complete statements split into separate lines, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
a [flowchart](./flowchart.md#statements-one-per-line) and an
[ER diagram](./er.md#statements-one-per-line) print each statement on a line of
its own; a declaration and its same-line style, explicit text or title followers
remain together because splitting would introduce a line-start statement that
clears implicit mode. Same-line declaration runs can split, because each
declaration enables the same mode. A retained group stays whole even where a
later declaration on the same line resets the mode and splitting would be
harmless, as `set B` does in `set A style A fill:red set B` before an indented
`text item`. Without `set B`, mermaid.js rejects that `text` line when `style`
stands on a line of its own. The group is kept with and without `set B`, so that
adding or removing a declaration after it does not change how it is printed. A
title takes the rest of its line as its value, so statement-looking words after
`title` cannot be split out, and swallowed fragments stay with their written
line neighbours. A line that holds a `;`, such as one in a string, keeps its
statements together only where a line break between them would change which `;`
the line rule ignores (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). Where
whitespace stands between statements that stay together on a line, it is one
space. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that one
space between things that follow one another for spaces and tabs, as Prettier
prints `margin: 1px    2px;` as `margin: 1px 2px;` in CSS.

[corpus fixture: venn/db-indent-after-same-line-explicit-text] [fixture:
venn/statements-one-per-line/directive-in-declaration-group] [corpus fixture:
venn/db-indent-after-same-line-style] [corpus fixture:
venn/db-indent-after-same-line-title] [corpus fixture:
venn/header-statement-on-line] [fixture:
venn/statements-one-per-line/declaration-runs] [fixture:
venn/statements-one-per-line/header-declaration-group] [fixture:
venn/statements-one-per-line/ordinary-semicolon-repair-control] [fixture:
venn/statements-one-per-line/same-line-declaration-reset] [fixture:
venn/statements-one-per-line/same-line-style-kept] [fixture:
venn/statements-one-per-line/same-line-style-split-unsafe] [fixture:
venn/statements-one-per-line/same-line-text-kept] [fixture:
venn/statements-one-per-line/same-line-text-split-unsafe] [fixture:
venn/statements-one-per-line/same-line-title-kept] [fixture:
venn/statements-one-per-line/same-line-title-split-unsafe] [fixture:
venn/statements-one-per-line/same-line-title-value] [fixture:
venn/statements-one-per-line/split-inline-directive] [fixture:
venn/statements-one-per-line/statements-split-control] [fixture:
venn/statements-one-per-line/statements-split] [fixture:
venn/statements-one-per-line/title-not-two-statements]

[fixture: venn/statements-one-per-line/semicolon-line-split] [fixture:
venn/line-rule-and-kept-lines/line-rule-cross-statement]

Input (escaped):

```json
"venn-beta set A   style A fill : red\n text item"
```

Output
([statements-one-per-line/header-declaration-group-output.mmd](../tests/fixtures/venn/statements-one-per-line/header-declaration-group-output.mmd)):

```mmd
venn-beta
  set A style A fill: red
    text item
```

### Blank lines

Ordinary blank runs collapse to one and body-edge blanks disappear. Prettier
prints at most one ordinary blank line between items and none at the start or
end of a block or the text in JavaScript, CSS, YAML, and Markdown;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives ordinary Venn
blank lines the same form. Value blanks and protected diagram-comment gaps
remain: an empty line and a nonempty space/tab-only line before an unindented
`%%{ }%%` can select different modes. Common comment regions that join source
lines also retain their boundaries.

[fixture: venn/blank-lines/blank-before-empty-braces-explicit] [fixture:
venn/blank-lines/blank-before-indented-empty-braces] [fixture:
venn/blank-lines/blank-in-value] [fixture: venn/blank-lines/blank-runs]
[fixture: venn/blank-lines/comment-groups] [corpus fixture:
venn/db-indent-after-blank] [corpus fixture: venn/db-indent-blank-line] [corpus
fixture: venn/gram-indent-after-empty-braces-explicit-id] [corpus fixture:
venn/gram-indent-after-empty-braces-explicit-string] [corpus fixture:
venn/gram-indent-after-empty-braces-explicit-target-list] [corpus fixture:
venn/lex-indent-indented-empty-braces-after-blank] [corpus fixture:
venn/lex-indent-set-blank-directive] [corpus fixture:
venn/lex-indent-set-empty-braces-blank] [corpus fixture:
venn/lex-indent-set-two-empty-braces] [corpus fixture:
venn/lex-indent-spaces-before-empty-braces] [corpus fixture:
venn/lex-indent-tab-line-before-empty-braces] [corpus fixture:
venn/lex-indent-union-blank-directive] [corpus fixture:
venn/lex-unindented-blank-followed-comment] [fixture:
venn/blank-lines/directive-groups] [fixture: venn/blank-lines/fragment-gaps]
[fixture: venn/blank-lines/mode-trivia] [fixture:
venn/blank-lines/whitespace-before-empty-braces]

An empty line is printed after a line that ends with `title`, in any letter
case, as a name or at the end of a `style` value, where mermaid.js would
otherwise read the next line with it as a title. mermaid.js reads `title`, one
whitespace character, a line feed included, and the characters after it up to a
`#`, a `;`, or a line feed as a title
([rule 12](../../spec/docs/diagrams/venn.md#units-and-contexts)); with the empty
line, the character after the first line feed is a line feed. A space left at
the end of the line would do the same, but editors remove it, and without it the
diagram is rejected or takes a title.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the empty line that sequence and requirement diagrams print for the same gap.
mermaid.js removes a comment line together with the empty lines and the lines of
directives before it, so the empty line stands after the last comment line that
follows. No empty line is needed where the text ends after the line that ends
with `title`, or before lines of one directive each that no comment line
follows, which stand at the first column up to an empty line (see
[Indentation](#indentation)).

[fixture: venn/blank-lines/title-as-set-name] [fixture:
venn/blank-lines/uppercase-title-as-set-name] [fixture:
venn/blank-lines/title-as-style-value] [fixture:
venn/blank-lines/title-before-ignored-semicolon-and-space] [fixture:
venn/blank-lines/title-before-percent-line] [fixture:
venn/blank-lines/title-before-comment-after-empty-line] [fixture:
venn/blank-lines/title-before-unclosed-directive] [fixture:
venn/blank-lines/title-before-directive-and-percent-line] [fixture:
venn/blank-lines/title-before-touching-directive-line] [fixture:
venn/blank-lines/title-before-comment-at-end] [fixture:
venn/blank-lines/title-before-ignored-semicolon-and-directive-line] [fixture:
venn/blank-lines/title-before-ignored-semicolon-and-directive-at-end]

Input
([blank-lines/blank-runs-input.mmd](../tests/fixtures/venn/blank-lines/blank-runs-input.mmd)):

```mmd

venn-beta


set A


set B

```

Output
([blank-lines/blank-runs-output.mmd](../tests/fixtures/venn/blank-lines/blank-runs-output.mmd)):

```mmd
venn-beta
  set A

  set B
```

### Comments

Standalone comments align with the next statement, or the last statement at EOF.
[Indentation](#indentation) gives the reason for their level. A trailing comment
that touches what precedes it has one space before it too, except after a `;`
that stays on the line. A `;` that the formatter drops, as the one that ends a
`style` statement, is not printed, so the comment has one space after the value:
`style A fill:#abc;%% c` is printed `style A fill: #abc %% c`. A comment after
the word `title`, in any case, stays touching too, also with a directive between
them: whitespace there would make a title line of the word and the comment,
which every version that counts rejects (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
so `set title%% c` is not changed. A name that ends with it, as `A-title`, is
another word and has the space.

[fixture: venn/comments/comment-touching-after-dropped-semicolon] [fixture:
venn/comments/title-word-touching-comment-kept] [fixture:
venn/comments/title-word-upper-case-touching-comment-kept] [fixture:
venn/comments/title-word-as-a-label-touching-comment-kept] [fixture:
venn/comments/title-word-directive-touching-comment-kept] [fixture:
venn/comments/name-ending-with-title-touching-comment-spaced]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A swallowed `VennIgnoredText`
fragment remains touching its comment because detaching the swallowed `Q`
fragment from its comment is rejected in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The lexer swallows a preceding fragment by position, so adding or removing the
gap before a comment can change which fragment is swallowed. A required
one-character name that a comment already swallows is rejected, and no space is
added to rescue it. Comment contents, including U+2028/U+2029 through LF or EOF,
stay whole except that spaces and tabs at the end of a comment line are dropped
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), unless they
follow a `%%` with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them; percent
pairs inside values remain value text. Protected gaps retain comment and mode
boundaries.

[test: a venn set with two spaces before a comment and an empty line after the
comment] [fixture: venn/comments/bare-percent-tail] [fixture:
venn/comments/comment-directives] [fixture: venn/comments/comment-mark-value]
[fixture: venn/comments/comment-spaced] [fixture: venn/comments/comment-touch]
[fixture: venn/comments/comments-align] [fixture:
venn/comments/complete-multiletter] [corpus fixture:
venn/lex-bare-percent-between-set-and-text] [corpus fixture:
venn/lex-comment-line-before-text] [corpus fixture:
venn/lex-comment-multiple-spaces-before-text] [corpus fixture:
venn/lex-eaten-fragment-before-line-break] [corpus fixture:
venn/lex-empty-braces-percent-between-set-and-text] [corpus fixture:
venn/lex-inline-comment-spaced] [corpus fixture: venn/lex-style-extra-id-eaten]
[fixture: venn/comments/empty-braces-tail] [fixture:
venn/comments/fragment-tail] [fixture: venn/comments/header-comment] [fixture:
venn/comments/header-only-comment] [fixture: venn/comments/ignored-fragment]
[fixture: venn/comments/ignored-line-preserves-mode]

Input (escaped):

```json
"venn-beta\nset A Q%% note\n text item"
```

Output
([comments/ignored-fragment-output.mmd](../tests/fixtures/venn/comments/ignored-fragment-output.mmd)):

```mmd
venn-beta
  set A Q%% note
    text item
```

### Name lists

Keywords and operands use one separator; name commas touch the preceding name
and take one following space, as Prettier prints a comma, where mermaid.js reads
the list the same. This follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs:
Prettier prints JavaScript `return  x;` as `return x;` and `f(a,b)` as
`f(a, b);`. Quoted padding stays because changing it changes the SVG; empty
names stay because mermaid.js rejects the changed form without them; source
order stays as written; repeated members stay because mermaid.js rejects the
changed form without them. A name is printed with or without quotes as
[Quotes](#quotes) says; padding inside quotes stays because changing it changes
the SVG, the written target order stays, and a repeated union member stays
because mermaid.js rejects the changed form without it. Venn reads a list the
same with or without spaces beside its commas, quoted names included, so, unlike
a sankey list, a space after each comma is safe. A directive in a name list is
placed as under [Directives](./flowchart.md#directives); ignored semicolons
override ordinary gap spacing.

[corpus fixture: venn/db-case-distinct-ids] [corpus fixture:
venn/db-empty-identifiers] [corpus fixture: venn/db-union-repeated-member]
[corpus fixture: venn/lex-name-list-comma-directive] [corpus fixture:
venn/lex-union-empty-quoted-members] [corpus fixture:
venn/lex-union-matching-quoted-padding] [fixture:
venn/name-lists/empty-quoted-targets] [fixture: venn/name-lists/name-order-keep]
[fixture: venn/name-lists/name-quoted-padding] [fixture:
venn/name-lists/names-comma] [corpus fixture: venn/db-form-set] [fixture:
venn/name-lists/quoted-keyword] [fixture: venn/name-lists/directive-in-a-list]

Input (escaped):

```json
"venn-beta\nset A\nset \"B\"\nunion A ,\"B\" , A\ntext A , \"B\" item\nstyle A ,\"B\" fill:red"
```

Output
([name-lists/names-comma-output.mmd](../tests/fixtures/venn/name-lists/names-comma-output.mmd)):

```mmd
venn-beta
  set A
  set B
  union A, B, A
text A, B item
  style A, B fill: red
```

### Labels

A bracket label touches its name or text id, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs: a bracket that opens the label of a name touches the name, as Prettier
prints `x [ 0 ];` as `x[0];`. Every interior character stays as written, except
the spaces, tabs, and no-break spaces next to the brackets, which mermaid.js
trims, and the runs of spaces and tabs inside a label, which are printed as one
space as the paragraphs below say, and a label is printed in quotes as
[Quotes](#quotes) says: `set A[ L ]` is printed `set A["L"]`. The padding is
also dropped where the label holds a directive or a comment line, which keeps
the label without quotes: `set A[ %%{x}%% T ]` is printed `set A[%%{x}%% T]`.
The whitespace stays where the label would be empty without it, as in
`set A[ %%{x}%% ]` and in `set "style:#x"[ ; ]`, whose `;` mermaid.js ignores;
every version that counts rejects `set A[%%{x}%%]` and `set "style:#x"[;]` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where a label that stays without quotes starts with `%%` once its directives are
left out, the whitespace after the `[` stays, since `%%` would start a comment
if it touched the bracket: `set A[ %%{x}%%%%y]` stays as written. In quotes,
`%%` starts no comment, so `set A[ %%y; ]` is printed `set A["%%y;"]`. The
padding is dropped on a line with a kept `;` too, apart from the stretch read by
the line rule (see [Line rule and kept lines](#line-rule-and-kept-lines)):
dropping it outside that stretch moves no `;`, so the line rule selects the same
one. `set A[ a; ]` is printed `set A["a;"]` and `set B[ a;b ]` is printed
`set B["a;b"]`. One space stays where the padding lies between a `:` and a `#`
of a line that the line rule may read, since whether it is there decides which
`;` is ignored: `set "style:"[ #x; ]` is printed `set "style:"[ #x;]`, while
`set "a:b"[ #x; ]` has no `style` before the `:` and is printed
`set "a:b"["#x;"]`. The line is the printed one: `set A[style: a ] set B[#x;]`
is split, so no `#` follows on the line of `A`, which is printed
`set A["style: a"]`. A `style`, a `:`, a `#`, or a `;` inside a directive is not
read by the rule, so it makes no stretch:
`set "style:"[ #x ]%%{init:{"a":";"}}%%` is printed
`set "style:"["#x"] %%{init:{"a":";"}}%%`.

[fixture: labels/bracket-padding-line-rule-chars-in-directive] [fixture:
labels/percent-after-bracket-with-semicolon]

A `%%` in the middle of a line is no comment line, so the rule reads its text:
`set "style:b"[ #x ] %% c;` is printed `set "style:b"[ #x] %% c;`, and
`set "classDef:#a;style:"[ x ]%%#c;` is not changed.

[fixture: labels/bracket-padding-line-rule-chars-in-comment]

A padding with a U+2028 or U+2029 in it stays.

[fixture: labels/bracket-padding-with-directive-or-semicolon] [fixture:
labels/bracket-padding-in-style-rule-stretch] [test: U+2028 inside the brackets
of a venn label] [test: U+2029 inside the brackets of a venn label] [test:
U+2028 inside the brackets of a venn label with a semicolon] [test: U+2029
inside the brackets of a venn label with a semicolon] [fixture:
labels/bare-label-padding-dropped] [fixture:
labels/bracket-padding-on-the-printed-line] [fixture:
labels/comment-line-label-padding-dropped] [fixture:
labels/directive-only-label-padding-kept] [fixture:
labels/ignored-semicolon-only-label-padding-kept] [fixture:
labels/comment-line-only-label-padding-dropped]

In a label, a run of spaces and tabs is printed as one space, also inside
quotes. Between two words of a label,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A quoted label of whitespace only stays quoted, with its whitespace printed as
one space. A run in the label of a `set` or of a `union` is printed as one space
also where the settings declare `white-space`. The label of a `text` statement
is drawn as HTML, so its runs stay where the settings declare `white-space` (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: venn/labels/set-label-runs-collapsed] [fixture:
venn/labels/union-label-runs-collapsed] [fixture:
venn/labels/white-space-theme-css-set-label-runs-collapsed] [fixture:
venn/labels/white-space-theme-css-union-label-runs-collapsed] [fixture:
venn/labels/labels-empty-kept] [fixture: venn/labels/blank-label-run-collapsed]
[fixture: venn/labels/text-bracket-label-runs-collapsed] [fixture:
venn/labels/implicit-text-bracket-label-tabs-collapsed] [fixture:
venn/labels/blank-text-label-run-collapsed] [fixture:
venn/labels/white-space-theme-css-text-label-runs-kept] [fixture:
venn/labels/white-space-theme-css-bare-text-label-runs-kept]

Runs of spaces and tabs inside the id in quotes of a `text` statement are kept
as written, since a `style` statement names the text by it: `style "x y"` does
not name `text "x   y"`. This holds in the implicit form that an indentation
selects too.

[fixture: venn/labels/text-label-runs-kept] [fixture:
venn/labels/text-label-tabs-kept] [fixture:
venn/labels/implicit-text-label-runs-kept] [fixture:
venn/labels/implicit-text-label-tabs-kept]

Embedded trivia stays inside the label, and a directive beside a label or the
`:` of a size is placed as under [Directives](./flowchart.md#directives).

[fixture: venn/labels/specified-c4-label-title] [fixture:
venn/labels/all-suffixes] [corpus fixture: venn/db-form-text-string-label]
[corpus fixture: venn/db-form-union-label] [corpus fixture:
venn/lex-directive-label-delimiter-gap] [corpus fixture:
venn/lex-label-bare-comment-only] [corpus fixture: venn/lex-label-bare-padding]
[corpus fixture: venn/lex-label-quoted-comment-only] [corpus fixture:
venn/lex-label-quoted-directive-only] [corpus fixture:
venn/lex-label-quoted-ignored-semicolon-only] [fixture:
venn/labels/directive-attachment] [fixture:
venn/labels/labels-empty-form-differs-control] [fixture:
venn/labels/labels-empty-form-differs] [fixture: venn/labels/labels-empty-kept]
[corpus fixture: venn/db-set-label-eof] [fixture:
venn/labels/labels-padding-trim-equal-control] [fixture:
venn/labels/labels-padding-trim-equal] [fixture: venn/labels/multiline-padding]
[fixture: venn/labels/quoted-delimiter-directive] [fixture:
venn/labels/quoted-label-padding-trim-equal] [fixture:
venn/labels/suffix-spacing] [fixture: venn/labels/directive-beside-a-label]

Input (escaped):

```json
"venn-beta\nset A [ L ] : 002.00\n text item [\" Label \"]"
```

Output
([labels/suffix-spacing-output.mmd](../tests/fixtures/venn/labels/suffix-spacing-output.mmd)):

```mmd
venn-beta
  set A["L"] : 2
    text item[" Label "]
```

### Colors

If a style sheet in the settings has an attribute selector that compares
`stroke` by value, every `style` keeps the values of `stroke` and `fill` as
written. Either can supply the outline in the hand-drawn look, which a text can
set. The selector can distinguish `#ABC` from `#abc` and read the spaces in a
color function. CSS applies to the whole figure. Formatting writes no selectors,
so the test for such a selector gives the same answer before and after
formatting (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
The rules for [quotes](#quotes) and for
[spaces between words](#style-properties) still apply.

[fixture: colors/function-kept-where-css-reads-stroke] [fixture:
colors/function-kept-with-an-entity-in-the-name] [fixture:
colors/hex-colors-kept-where-css-reads-stroke] [fixture:
colors/function-spaced-where-css-reads-fill]

Except for the values kept above, hexadecimal colors are printed in lower case,
as in the documentation of mermaid.js and in Prettier's CSS output. A selector
on `stroke` does not affect `color`. The formatter prints `style A fill:#F9F` as
`style A fill: #f9f` and `style A fill: "#ABC"` as `style A fill: #abc` on the
first pass. A color is a `#` and 3, 4, 6, or 8 hexadecimal digits that stand
alone in the value of a style; it is never shortened, and a text that is no
color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
Such a text is not lowercased, since its characters are characters of a text and
no spelling of a color (see [A spelling](./printed-form.md#3-a-spelling)). A
style value consisting of `#` and five or seven hexadecimal digits is no color,
so its spelling stays as written.

[corpus fixture: venn/db-style-hex-five] [corpus fixture:
venn/db-style-hex-seven]

[fixture: colors/colors-in-lower-case] [fixture:
colors/quoted-color-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written]

With the same exception, a color function that stands alone as the unquoted
value of a property, `rgb(` with three numbers or `rgba(` with four, in lower
case, is printed with one space after each comma: `style A fill:rgb(1,2,3)` is
printed `style A fill: rgb(1, 2, 3)`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
for spaces and tabs after the comma, as Prettier prints `f(a,b)` as `f(a, b);`
(see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
Spaces and tabs before a comma, immediately after the opening `(`, and
immediately before the closing `)` of such a function are dropped:
`style A fill:rgb( 1 ,2,3 )` is printed `style A fill: rgb(1, 2, 3)`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space there,
as Prettier prints `f( a , b )` as `f(a, b);`. A directive there touches both
units, and after a comma it stands between two spaces (see
[Directives between tokens](./compatibility.md#directives-between-tokens)):
`style A fill:rgb( 1 %%{init: {}}%% ,2,3)` is printed
`style A fill: rgb(1%%{init: {}}%%, 2, 3)`, and
`style A fill:rgb(1,%%{init: {}}%%2,3)` is printed
`style A fill: rgb(1, %%{init: {}}%% 2, 3)`. A function in capitals
(`RGB(1,2,3)`) or one that runs over lines stays as written. So does a function
in a quoted value: `style A fill:"rgba(0,  0,255,50%)"` is printed
`style A fill: "rgba(0,  0,255,50%)"`.

[fixture: colors/functions-spaced] [fixture: colors/function-padding-dropped]
[fixture: colors/function-padding-runs-dropped] [fixture:
venn/directives/color-function-gaps] [fixture:
colors/function-directive-touching-comma] [fixture: colors/functions-as-written]
[fixture: colors/quoted-color-function-as-written]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/venn/colors/colors-in-lower-case-input.mmd)):

```mmd
venn-beta
set A
set B
union A,B
style A fill:#F9F,color:#ABCDEF
style B fill:#C0FFEE
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/venn/colors/colors-in-lower-case-output.mmd)):

```mmd
venn-beta
  set A
  set B
  union A, B
  style A fill: #f9f, color: #abcdef
  style B fill: #c0ffee
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/venn/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
venn-beta
set A
style A fill:#ABCDE,color:#ABCDEF1
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/venn/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
venn-beta
  set A
  style A fill: #ABCDE, color: #ABCDEF1
```

### Quotes

The names of sets, the targets and the id of a text, the targets of a `style`,
and the value of a style property are printed without quotes, and a bracket
label is printed in quotes, as the examples in the documentation of mermaid.js
write them (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)): `set "A"` is
printed `set A`, `union "A","B"` is printed `union A, B`, `style A fill:"red"`
is printed `style A fill: red`, and `set A[Alpha]` is printed `set A["Alpha"]`.
A text also stays without quotes where mermaid.js would read an added `"` as
part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)).

[fixture: quotes/tag-label-trimmed]

A name is ASCII letters, digits, `_`, and `-` that starts with a letter or a
`_`. It keeps its quotes where the lexer would read it as something else: a name
that starts with `venn-beta`, `set`, `union`, `text`, or `style`, in any case,
before a character that is no letter, digit, or `_` (`-` is such a character, so
`set-a` starts with `set`), and `title`, which starts a title where text follows
it on its line. So `"a b"`, `"a.b"`, `"1a"`, `"日本語"`, `"set"`, `"Set-a"`, and
`"title"` stay in quotes, and `"xset"`, `"set1"`, and `"a-b"` lose them. A name
that is a number, such as the id `"007"`, stays as written, except the id of a
`text` statement without a label: the lexer reads the number without quotes as
the same id, so `text "007"` is printed `text 007`. A label cannot follow a
number without quotes, and `set 007` is rejected. The value of a style property
is such names, numbers, and colors of `#` and three to eight hexadecimal digits,
with one space between them, since mermaid.js joins the words of a value without
quotes with one space: `"red blue"` and `"-1.5"` lose their quotes, and `"1a"`,
`"red  blue"`, `" red "`, `"rgb(1,2,3)"`, `"#abcdefg"`, and `"a.b"` stay in
quotes.

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]
[fixture: quotes/number-text-id] [fixture: quotes/style-values-without-quotes]

The text of a label is the text between the brackets without the spaces, tabs,
and no-break spaces next to them, which mermaid.js trims: `set A[ Alpha ]` is
printed `set A["Alpha"]`, and `set D[" Padded "]` stays as written. A label of
whitespace only keeps whitespace between its brackets.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) would remove the
space in `set A[ ]`, but every version that counts rejects `set A[]` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A label with a directive or a comment line inside is not put in quotes. Between
quotes, a directive or a comment would read as a part of the text of the label,
which mermaid.js leaves out, and the brackets already show where the label ends.
A `%%` that starts neither is a part of the text: `set B[x%%y]` is printed
`set B["x%%y"]`.

[fixture: quotes/labels-in-quotes] [fixture: quotes/labels-that-stay-as-written]
[fixture: quotes/percent-label-in-quotes] [fixture:
quotes/percent-that-is-no-directive-in-quotes] [fixture:
quotes/percent-line-alone-in-quotes] [fixture: labels/labels-empty-form-differs]

The targets, the id, and the label of a text with targets are the same parts as
in the other statements and take the same forms: `text "A", B "item"[Note]` is
printed `text A, B item["Note"]` (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)). A
name that a `%` follows keeps its quotes, where what follows is the first
character after the spaces, tabs, and directives that come after the name (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`set "B"%%{init: {}}%%` is printed `set B %%{init: {}}%%`, and `set "B" %% c`
keeps its quotes. So does a name and a label on a line where a directive touches
the statement after it and another statement stands before it. A `;` on the line
keeps no quotes: `set "D"[a;b]` is printed `set D["a;b"]`. A label whose padding
the line rule may read stays as written, since quotes would leave the padding
out (see [Labels](#labels)). So does a label of which the line rule leaves only
whitespace: `set "style:classDef:#x"[; ;]` has no label, and quotes would give
it an empty one.

[fixture: quotes/explicit-text-as-written] [fixture:
quotes/names-before-a-comment-as-written] [fixture:
quotes/texts-before-a-touching-directive-kept] [fixture:
quotes/texts-on-a-semicolon-line] [fixture:
quotes/label-left-blank-by-the-line-rule]

The name of a set keeps its quotes where it holds a closed directive, as a
string of another diagram type does (rule 2, see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)).

[fixture: directives/directive-in-value]

Input
([quotes/names-without-quotes-input.mmd](../tests/fixtures/venn/quotes/names-without-quotes-input.mmd)):

```mmd
venn-beta
set "A"
set "B_2"[Beta]
set "c-d":3
set "xset"
set "set1"
union "A","B_2"["Both"]
style "A","c-d" fill:red
set "A1"
  text "item"
  text "item-2"[Note]
```

Output
([quotes/names-without-quotes-output.mmd](../tests/fixtures/venn/quotes/names-without-quotes-output.mmd)):

```mmd
venn-beta
  set A
  set B_2["Beta"]
  set c-d : 3
  set xset
  set set1
  union A, B_2["Both"]
  style A, c-d fill: red
  set A1
    text item
    text item-2["Note"]
```

### Sizes and numbers

The colon of a size, in a `set` and in a `union`, has one space on each side:
`set A["Alpha"]:20` is printed `set A["Alpha"] : 20`, and `union A,B["AB"]:3` is
printed `union A, B["AB"] : 3`. The colon can be read as a mark that stands
between the declaration and its size, so the examples in the documentation of
mermaid.js that write a space after the colon decide the whitespace before it
(counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)),
and there is none: the 6 sizes of the examples (`set A["Alpha"]:20`) have no
whitespace on either side, which is a way of writing that differs from every
printed form, so they do not count. The colon is then a mark that stands between
two things, and Prettier prints one space on each side of such a mark. The size
is an addition to the declaration, which can be left out, and it is the size of
the declaration and not of the name before the colon, which a colon against that
name would suggest in a `union`.

[fixture: sizes-and-numbers/colon-of-a-size] [fixture:
sizes-and-numbers/colon-of-a-size-directive]

A size that is a plain decimal is printed in the shortest form (`+5` is `5`,
`-.5` is `-0.5`; see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
The zeros at the start of the integer part are left out and a negative zero is
printed `0` (`007` is `7`, `-0` is `0`). An overflowing decimal size has the
numeric value `Infinity` in the Db, but mermaid.js rejects `Infinity` written as
a size. The overflowing size therefore keeps its decimal spelling. Numeric text
ids also retain their spelling because rewriting them changes the drawing in
every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
the numbers of a `text` or `style` statement (`text A 1.50`, `opacity:0.50`)
retain their spelling too. Absent size and written zero remain distinct written
forms. A set without a size has Db size 10 in mermaid.js, while a set with `: 0`
has size 0. The omitted size and written zero stay distinct because replacing
one with the other changes the drawing.

[corpus fixture: venn/db-form-set] [corpus fixture: venn/db-size-zero]

[corpus fixture: venn/db-size-overflow] [corpus fixture:
venn/gram-size-infinity]

[fixture: venn/sizes-and-numbers/absent-zero-signs] [fixture:
venn/sizes-and-numbers/text-and-style-numbers-kept] [corpus fixture:
venn/db-set-colon-size-inline-directive] [corpus fixture:
venn/db-set-label-colon-size-inline-directive] [corpus fixture:
venn/db-size-negative-overflow] [corpus fixture: venn/db-size-negative-zero]
[corpus fixture: venn/db-size-overflow] [corpus fixture: venn/db-size-zero]
[fixture: venn/sizes-and-numbers/size-spaces] [fixture:
venn/sizes-and-numbers/size-spelling-equal-control] [fixture:
venn/sizes-and-numbers/size-spelling-equal] [fixture:
venn/sizes-and-numbers/text-number-forms] [fixture:
venn/sizes-and-numbers/text-number-spelling-differs-control] [fixture:
venn/sizes-and-numbers/text-number-spelling-differs]

Input (escaped):

```json
"venn-beta\nset A : +02.50 set B: -.5 union A,B : 007\n text 007"
```

Output
([sizes-and-numbers/size-spaces-output.mmd](../tests/fixtures/venn/sizes-and-numbers/size-spaces-output.mmd)):

```mmd
venn-beta
  set A : 2.5
  set B : -0.5
  union A, B : 7
    text 007
```

### Style properties

Color-function comma spacing reads through directives: a directive that follows
a comma stands between two spaces, in place of the whitespace that was there,
and its contents stay as written, a `)` among them (`rgb(1,%%{x}%%  2,3)` is
printed `rgb(1, %%{x}%% 2, 3)`).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
for spaces and tabs after the comma, as Prettier prints `f(a,b)` as `f(a, b);`.

[fixture: style-properties/color-function-directive-with-parenthesis]

A property is printed `key: value`, with no space before the colon and one after
it, and the properties are separated by a comma and one space
(`style A fill: #f00, stroke: #000`). The documentation of mermaid.js writes
`fill:#ff6b6b` in its three examples of a property; the colon of a property is
the colon of a key (`fill: #f00` in a style), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs after it, and the Db holds the properties as a map, without the
whitespace. On a line with a `;` that the printer keeps, the gap after the colon
stays as written (`style A fill:#f00;%% c`), since the line rule of mermaid.js
ignores a `;` by whether whitespace lies between a `:` and a `#`. The line is
the printed one, so a `;` of a later statement that is printed on a line of its
own does not count. A `;` that the printer drops does not count, also where a
string before it holds a `;`: `set A["x;y"] style A fill:#f00;` is printed
`set A["x;y"] style A fill: #f00`. In `style A fill:#abc title%%{wrap;`,
followed by the lines `%%{y}%%` and `set After`, the title goes to the next line
with the `;`, and the property is printed `fill: #abc`; where `set After` stands
before the style on its line, the title stays there and the gap stays as
written.

[fixture: line-rule-and-kept-lines/string-semicolon-before-a-dropped-semicolon]
[fixture: line-rule-and-kept-lines/semicolon-of-statement-on-next-line]
[fixture: line-rule-and-kept-lines/semicolon-of-statement-on-same-line]

Each bare value is one written `VennLiteral`. A run of spaces and tabs between
its atoms, outside the parentheses of an rgb/rgba token, is printed as one
space, and whether whitespace stands between two atoms stays as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both, as
between values that follow one another: Prettier prints `margin: 1px    2px;` in
CSS as `margin: 1px 2px;`, and prints `1red` and `1 red` each as written, since
the first is one value and the second two. A comment line inside the parentheses
(`style A fill:rgb(1,`, a line `%% ) x  y`, and `2,3)`) is removed before the
value is read, so its characters, a `)` among them, are no part of the value and
stay as written. The whitespace at the start of the text of a comment and the
runs of whitespace inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written. The whitespace
inside the parentheses of an rgb/rgba token is printed as [Colors](#colors)
says; a quoted value is printed without quotes as [Quotes](#quotes) says; key
case stays because changing it changes the drawing in every version that counts
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
repetitions and separate statements stay as written. A kept prefix overrides
punctuation spacing so colon-to-hash gaps cannot change semicolon selection.

[corpus fixture: venn/div-c4-bare-style-value] [corpus fixture:
venn/db-style-case-and-order] [corpus fixture:
venn/db-style-colon-value-inline-directive] [corpus fixture:
venn/db-style-property-colon-inline-directive] [corpus fixture:
venn/db-style-prototype-keys] [corpus fixture: venn/db-style-unknown] [corpus
fixture: venn/lex-directive-style-value-color] [corpus fixture:
venn/lex-style-adjacent-units] [corpus fixture:
venn/lex-style-hex-ignored-semicolon] [corpus fixture:
venn/lex-style-rgb-ignored-semicolon] [corpus fixture:
venn/lex-style-single-number-whole-spelling] [fixture:
venn/style-properties/property-directives] [fixture:
venn/style-properties/prototype-repeat] [fixture:
venn/style-properties/style-atoms-spaced] [fixture:
venn/style-properties/style-words-run-spaced] [fixture:
venn/style-properties/word-run-directive-spaces-kept] [fixture:
venn/style-properties/style-atoms-normalize-equal-control] [fixture:
venn/style-properties/style-color-kept] [fixture:
venn/style-properties/colon-directive-before-hash-kept] [corpus fixture:
venn/db-form-style-rgb] [fixture:
venn/style-properties/style-color-space-differs] [fixture:
venn/style-properties/color-function-directive-with-parenthesis] [fixture:
venn/style-properties/style-parentheses-comment-line-kept] [fixture:
venn/style-properties/style-common-comment] [fixture:
venn/style-properties/style-order-kept] [fixture:
venn/style-properties/style-property-spacing] [fixture:
venn/style-properties/style-quote-differs-control] [fixture:
venn/style-properties/style-quote-differs] [fixture:
venn/style-properties/style-string-empty]

Input (escaped):

```json
"venn-beta\nstyle A , B fill : red , opacity : .50 , custom : \" dark blue \""
```

Output
([style-properties/style-property-spacing-output.mmd](../tests/fixtures/venn/style-properties/style-property-spacing-output.mmd)):

```mmd
venn-beta
  style A, B fill: red, opacity: .50, custom: " dark blue "
```

### Semicolons at the end of a style statement

A line-ending `;` of a `style` statement is dropped when the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores it: no whitespace lies between the `:` and the later `#`.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

It stays where dropping it would make the line rule ignore an earlier `;` of its
printed line. `set A["style:#x;y"] style A color:#f00;` keeps it, since without
it mermaid.js reads the label as `style:#xy`.

[fixture: semicolons-at-the-end-of-a-style-statement/earlier-semicolon-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/earlier-semicolon-kept-before-a-break]

Whitespace immediately before a dropped `;` is dropped with it. Dropping an
ignored `;` leaves the whitespace before it at the end of the line. Prettier
removes the spaces and tabs there, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same form
here.

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

The line then formats as a line without that `;`, including its usual style
spacing.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Blank lines and comment lines keep their usual layout around the statement under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): at most one blank
line between two things, with a comment line at the level of the lines around
it.

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

Where the only `;` of a line stands before a directive, it is dropped and the
directive stays: mermaid.js reads the line without that `;`. A directive that
touches the `;` then ends the line after the style, and takes one space before
it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: `fill:#f00;%%{x}%%` is printed `fill: #f00 %%{x}%%`.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]

The `;` before a comment on the same line is dropped in the same way.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]

Where a `;` ends a line after a directive that is not closed, with one word
after its name, it is dropped, as in `style A fill:#f00 %%{wrap foo;`: the
directive then also takes the line break and the whitespace after it, and every
version that counts draws the two the same.

[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-dropped]
[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-a-directive-dropped]

It stays where the line break can change how what follows is read:

- before a line that starts, after its indentation and any directives, with a
  `text` without targets, which only that indentation marks: without the line
  break, the text is rejected;
- where the line of the `;` ends, before the directive, in the name `title`, as
  in `color:title %%{wrap foo;`: without the line break, what follows is read as
  the text of a title;
- before a line where a value holds a `;`, as the label of `set B["c:#1;d"]`
  does: the line rule would read that line together with the line of the `;`,
  and the label is then drawn without its `;`.

[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-kept]

A `;` after any other directive that is not closed is printed as written (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Without the
`;`, where no word follows the name, as in `%%{wrap;`, and a word character
follows the whitespace, what follows the next word goes on the statement before
the directive. The text without the `;` is rejected, in every version that
counts, in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red %%{wrap;` and `style A fill:#f00 %%{wrap;`, each before the
  line `set B`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-hex-before-line-kept]

The `;` after a directive that is not closed is printed as written in this form
too, where the directive takes the same text with the `;` and without it:
`style A fill:#f00 %%{wrap;` at the end of the text.

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends).

[test: style semicolons: venn before U+2028] [test: style semicolons: venn
before U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

A gap that stays as written, as one that holds a line of `%%` alone, leaves such
a `;` out too, and keeps the whitespace beside it. In
`style A fill:#abc title; ` before such a line the space after `title` stays,
since mermaid.js reads `title` at the end of a line, with the next line, as a
title.

[fixture: semicolons-at-the-end-of-a-style-statement/before-bare-comment-line]
[fixture:
semicolons-at-the-end-of-a-style-statement/title-value-before-bare-comment-line]
[fixture:
semicolons-at-the-end-of-a-style-statement/before-bare-comment-line-at-end]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/venn/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
venn-beta
  set A
  style A fill: #f00
  style A fill: #0f0, stroke: #00f
```

### Line rule and kept lines

A kept semicolon between a declaration and its same-line explicit text stays,
just as it does before another declaration. On that line, the `;` marks where
the declaration ends and the `text` statement begins; without it the two
statements run together. The label therefore keeps the same line-rule context on
the next formatting. Nor does that `text` statement go to a line of its own:
every version that counts rejects `text A t` there (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: line-rule-and-kept-lines/semicolon-before-explicit-text]

Semicolons never separate Venn statements. Except for
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement),
they stay as written. A segment that holds a kept `;` is formatted as anywhere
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

[fixture:
semicolons-at-the-end-of-a-style-statement/stretch-kept-rest-formatted]
[fixture: semicolons-at-the-end-of-a-style-statement/no-stretch-formatted]
[fixture: line-rule-and-kept-lines/crossing-multiline-value]

The statements of such a line go to lines of their own, as on a line without a
`;`, where the line breaks change no `;` that the line rule ignores. Elsewhere
they stay on their line, with one space between statements that whitespace
separates.

[fixture: venn/line-rule-and-kept-lines/line-rule-split-equal-control] [fixture:
venn/line-rule-and-kept-lines/markers-across-statements]

Where a line is broken after a `;` that the rule ignores, that `;` stays on the
line before the break and is treated as one at the end of a written line:
`set A[style:#x]; set B` is printed as `set A["style:#x"];` and `set B`, and the
`;` of a `style` statement is dropped.

[fixture: venn/line-rule-and-kept-lines/ignored-semicolon-before-a-break]
[fixture: venn/line-rule-and-kept-lines/style-semicolon-before-a-break]
[fixture: venn/line-rule-and-kept-lines/semicolon-before-a-break-and-a-comment]
[fixture: venn/line-rule-and-kept-lines/directive-then-semicolon-before-a-break]
[fixture: venn/line-rule-and-kept-lines/semicolon-then-directive-before-a-break]

The shared rule's segments can end inside a diagram comment, while the printer's
protected stretch retains that whole comment. Crossing values appear once, and
an unclosed directive stopped by a semicolon retains its stopping boundary.

[fixture: venn/line-rule-and-kept-lines/crossing-adjacent-values]

For example, input `"venn-beta\nset A[style:#x;y]%% c\u2028tail;"` prints
`"venn-beta\n  set A[\"style:#x;y\"] %% c\u2028tail;\n"` and keeps the Db label
`"style:#xy"`: replacing U+2028 with an ASCII space changes the drawing. U+2029
gives the same label. With an ASCII space in place of the separator, input
`"venn-beta\nset A[style:#x;y]%% c tail;"` prints
`"venn-beta\n  set A[\"style:#x;y\"] %% c tail;\n"`, and the label retains its
entity (normalized Db text `"style:\ufb02\u00b0x\u00b6\u00dfy"`); replacing the
ASCII space with U+2028 changes the drawing. In the form with an ASCII space,
removing the final semicolon from the comment changes the drawing; the printer
preserves the complete comment in both.

[test: venn: ls-comment-competing-semicolon] [test: venn:
ps-comment-competing-semicolon] [fixture:
venn/comments/comment-competing-semicolon-space] [fixture:
venn/line-rule-and-kept-lines/comment-only-semicolon] [corpus fixture:
venn/lex-after-set-directive-unclosed] [corpus fixture:
venn/lex-identifier-style-rule-other-line] [corpus fixture:
venn/lex-identifier-style-rule-two-semicolons] [corpus fixture:
venn/lex-label-classdef-rule] [corpus fixture:
venn/lex-label-style-rule-other-line] [corpus fixture:
venn/lex-style-style-rule] [corpus fixture:
venn/lex-style-style-rule-other-line] [corpus fixture:
venn/lex-text-style-rule-other-line] [fixture:
venn/line-rule-and-kept-lines/crossing-multiline-value] [fixture:
venn/line-rule-and-kept-lines/directive-crossing-prefix] [fixture:
venn/line-rule-and-kept-lines/directive-semicolon-stop] [fixture:
venn/line-rule-and-kept-lines/dropped-style-terminator-formats-property]
[fixture: venn/line-rule-and-kept-lines/line-rule-comment-keep] [fixture:
venn/line-rule-and-kept-lines/line-rule-comment-move-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-comment-move] [fixture:
venn/line-rule-and-kept-lines/line-rule-cross-statement-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-cross-statement] [fixture:
venn/line-rule-and-kept-lines/line-rule-double-pass] [fixture:
venn/line-rule-and-kept-lines/dropped-style-terminator-formats-whitespace]
[fixture: venn/line-rule-and-kept-lines/line-rule-no-hash-control-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-no-hash-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-nonmatch-value-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-nonmatch-value] [fixture:
venn/line-rule-and-kept-lines/line-rule-other-line-control-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-other-line-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-split-equal-control-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-split-equal-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-suffix-spacing] [fixture:
venn/line-rule-and-kept-lines/line-rule-uppercase-control-control] [fixture:
venn/line-rule-and-kept-lines/line-rule-uppercase-control] [fixture:
venn/line-rule-and-kept-lines/markers-across-statements] [fixture:
venn/line-rule-and-kept-lines/multiple-last-semicolons] [fixture:
venn/line-rule-and-kept-lines/semicolon-removal-shifts]

Input (escaped):

```json
"venn-beta\n set A[style:#x;y]   set B : 2   "
```

Output
([line-rule-and-kept-lines/line-rule-suffix-spacing-output.mmd](../tests/fixtures/venn/line-rule-and-kept-lines/line-rule-suffix-spacing-output.mmd)):

```mmd
venn-beta
  set A["style:#x;y"]
  set B : 2
```

### Title

The consumed first title separator becomes one ASCII space, and so do the spaces
and tabs after it, and the spaces and tabs at the end of the title are left out,
except in the case below: mermaid.js keeps them in the Db, but draws the same
title without them (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)),
unless the frontmatter or directives of the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
for the title, which draws them: the title stays as written there, the spaces
and tabs between the keyword and the text and the runs inside it included (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `title` and its text, as Prettier prints `return  x` as
`return x;`. The title's final spaces and tabs are whitespace at the end of a
line, which [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes.
The exception for title margins permits these Db changes where mermaid.js draws
the title without those margins. Every later value character stays as written;
statement-looking words stay because moving them to their own line changes the
drawing. At the end of the title, U+2028 and U+2029 are characters of the title
and no spaces or tabs: the spaces after one are left out, and the spaces before
it stay. Spaces before U+2028 and U+2029 stay because removing them changes the
drawing. A U+2029 at the end of the `title` of a Venn diagram stays as written:
replacing it with a space, or leaving it out, changes the drawing in every
version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Spaces and tabs after the last title character form the removable margin, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that line end
without them.

[test: venn: title-line-separator-spaces] [test: venn:
title-paragraph-separator-spaces] [test: Venn: a U+2029 at the end of the title]
[fixture: venn/title/title-white-space-start-blanks-kept] [fixture:
venn/title/title-white-space-end-blanks-kept] [fixture:
venn/title/title-white-space-runs-kept] [fixture:
venn/title/title-white-space-frontmatter-start-blanks-kept] [fixture:
venn/title/title-white-space-frontmatter-end-blanks-kept] [fixture:
venn/title/title-white-space-frontmatter-runs-kept] [fixture:
venn/title/title-tab-separator] [fixture: venn/title/title-tabs-collapsed]
[fixture: venn/title/title-white-space-tabs-kept] [fixture:
venn/title/title-white-space-frontmatter-tabs-kept] [fixture:
venn/title/text-padding-dropped] [fixture: venn/title/title-statement-words]

Indentation on the next source line belongs to the value, so `title` LF `  T`
prints as `title T`, unless the frontmatter or directives of the diagram declare
`white-space` for the title (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Rules 1 to 3 give that line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: venn/title/title-white-space-next-line-indent-kept] [fixture:
venn/title/title-white-space-frontmatter-next-line-indent-kept] [fixture:
venn/title/title-next-line] [fixture:
venn/title/title-white-space-next-line-tab-indent-kept] [fixture:
venn/title/title-white-space-frontmatter-next-line-tab-indent-kept]

A directive that starts the next line keeps the two lines apart: `title`, LF,
and `  %%{wrap}%% T` stay as they are. A line break after a directive that
touches `title` is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
`title%%{wrap}%%`, LF, and `  T` is printed `title%%{wrap}%% T`. Where
`white-space` is declared for the title, the spaces and tabs that start the next
line are part of the title, so they are kept after the directive.

[fixture: venn/title/title-directive-before-newline-joined] [fixture:
venn/title/title-directive-before-newline-white-space] [fixture:
venn/title/title-directive-after-newline-kept]

With comment lines between `title` and its text, the lines stay apart, and a
title that
[Structural continuations around comments and directives](./compatibility.md#structural-continuations-around-comments-and-directives)
indents has its comment lines and its text one level deeper than `title`.

[fixture: venn/title/title-comment-line-indented] [fixture:
venn/title/title-comment-line-white-space-kept]

A title of spaces and tabs only stays as written. The title with two spaces, a
tab and a space after `title` stays, since every version of mermaid.js that
counts rejects `title` alone on its line (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: venn/title/title-blank-kept]

It stays as written too where a `;` that the line rule ignores stands among
those spaces and tabs, as in `style A fill:#abc title ; `, where the title
follows a style on its line. A directive beside the `;` does not change this.

[fixture: venn/title/ignored-semicolon-blank-title-kept] [fixture:
venn/title/ignored-semicolon-blank-title-with-tab-kept] [fixture:
venn/title/ignored-semicolon-blank-title-with-directive-kept]

Where such a `;` stands between `title` and its text, each gap there keeps
whether it holds spaces or tabs, a run becoming one space. A space added beside
the `;`, as after the `;` of `title ;x` or before the `;` of `title; x`, would
start the title, since mermaid.js reads the line without the `;`. Where the
frontmatter or directives of the diagram declare `white-space` for the title,
that space is drawn, and each formatting would add another, so none is added.
The spaces and tabs that start the text stay as written there.

[fixture: venn/title/ignored-semicolon-touching-text-kept] [fixture:
venn/title/ignored-semicolon-touching-keyword-kept] [fixture:
venn/title/ignored-semicolon-text-blanks-one-space] [fixture:
venn/title/ignored-semicolon-white-space-blanks-kept] [fixture:
venn/title/ignored-semicolon-white-space-declared-in-directive]

A directive in such a title can keep some of these gaps as written. Where a
directive stands after the `;` with text after it, nothing after the `;` on its
line is changed, the spaces and tabs at the end of the line included, as in
`title ;  %%{x}%%  T  %%{y}%%  `; the paragraphs below on the directives and
`%%` text of a title do not apply to that part. Where a directive touches
`title`, the gap between that directive and the `;` is not changed, as in
`title%%{x}%%  ;T`. Where a directive ends right before the `;`, the gap after
the `;` is not changed, as in `title %%{x}%%;   T`.

[fixture: venn/title/ignored-semicolon-directive-before-text-kept] [fixture:
venn/title/ignored-semicolon-directive-touching-keyword-kept] [fixture:
venn/title/ignored-semicolon-directive-touching-semicolon-kept]

Unless the frontmatter or directives of the diagram declare `white-space` for
the title, a title that ends with directives and then spaces and tabs is printed
as the same title with the directives last: `title T  %%{x}%%  ` is printed
`title T %%{x}%%`, and `title T  %%{x}%%  %%{y}%%  ` is printed
`title T %%{x}%% %%{y}%%`. For an eligible title that no such declaration
reaches, mermaid.js removes trailing directives and draws the same title without
the resulting margin of spaces and tabs. A directive is a mark of the kind of a
block comment, and Prettier prints a block comment that follows something on its
line with one space before it and with nothing after the last one at the end of
the line (`x = 1;   /* c */   ` is printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before each directive that has spaces or tabs before it, and removes the final
spaces and tabs, which stand at the end of a line.

[fixture: venn/title/title-trailing-directive-blanks-dropped] [fixture:
venn/title/title-two-directives-trailing-blanks-dropped] [fixture:
venn/title/title-white-space-directive-blanks-kept] [fixture:
venn/title/title-white-space-frontmatter-directive-blanks-kept] [test: a tab
before and after the last directive of a title] [fixture:
venn/title/title-white-space-directive-tab-blanks-kept] [fixture:
venn/title/title-white-space-frontmatter-directive-tab-blanks-kept]

Unless the frontmatter or directives of the diagram declare `white-space` for
the title, a title with a directive or `%%` text is printed as the Venn column
of the first table of
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)
gives. Where only directives follow the text, the spaces and tabs after the last
directive are left out. After the text, a `%%` that starts no directive and the
text after it are part of the title, so the spaces and tabs before the `%%` and
inside the `%%` text are runs inside the text, printed as one space as
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
gives, and the spaces and tabs after the `%%` text are left out:
`title T  %% c  ` is printed `title T %% c`, and `title A  b  %% c   d  ` is
printed `title A b %% c d`. For an eligible title ending in `%%` text, the
exception for title margins permits dropping the final spaces and tabs;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that line end
without whitespace. A `%%` that follows a directive, a no-break space, U+3000,
U+2003, U+2028, U+2029, or text after the last directive, and a title of
directives only stay as written (`title T %%{x}%% U` and two spaces is not
changed). The spaces after a directive that starts the title are printed as one
space (`title %%{x}%%  T  ` is printed `title %%{x}%% T`), as the Venn column of
the first table gives, except in the gaps that stay as written beside a `;` that
the line rule ignores, as above: `title ;%%{x}%%   T` and `title%%{x}%%  ;T` are
not changed. A directive that starts the title and is not closed can take line
breaks and the first word of the next line as its argument (see
[Directives](../../spec/docs/common.md#directives)), so no space is added after
it, and a line that the title continues on keeps its column: in `title %%{x`
followed by a line `set A`, the directive takes `set` and the title is `A`, and
only the title line is indented. A `%%` after U+2028 or U+2029 starts a comment,
since these two start one although they end no line (see
[Comment lines](../../spec/docs/common.md#comment-lines)). Where the frontmatter
or directives of the diagram declare `white-space` for the title, the spaces and
tabs before a directive or a `%%` stay as written too (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):
`title T  %% c  ` is not changed. A directive that starts the title and touches
its text gets no space there either, since the space would add a blank that is
drawn: `title %%{init: {}}%%T` is not changed.

[fixture: venn/title/title-white-space-directive-touching-text-kept] [fixture:
venn/title/title-percent-text-runs-collapsed] [test: runs and spaces around a
comment after the text of a title] [test: a tab before a comment after the text
of a title] [test: a no-break space before a comment after the text of a title]
[test: U+3000 before a comment after the text of a title] [test: U+2003 before a
comment after the text of a title] [test: a comment and spaces after a directive
that ends a title] [test: a comment and spaces at the end of a title after text
that follows a directive] [test: a comment after U+2028 after the text of a
title] [test: a comment after U+2029 after the text of a title] [test: a comment
after U+2028 after a directive that follows the text of a title] [test: a
comment after U+2029 after a directive that follows the text of a title] [test:
spaces after a directive that starts a title] [test: a directive and spaces only
as a title] [test: text after a directive and spaces at the end of a title]
[test: a no-break space after a directive and spaces at the end of a title]
[test: U+2028 and spaces after the last directive of a title] [fixture:
venn/title/title-white-space-directive-blanks-kept] [fixture:
venn/title/title-white-space-frontmatter-directive-blanks-kept] [fixture:
venn/title/title-white-space-comment-mark-gap-kept] [fixture:
venn/title/title-white-space-frontmatter-comment-mark-gap-kept] [test: the title
of a Venn diagram with a directive that holds a line break or a semicolon]
[fixture: venn/title/title-comment-mark-tab-gap-collapsed] [fixture:
venn/title/title-white-space-comment-mark-tab-gap-kept] [fixture:
venn/title/title-white-space-frontmatter-comment-mark-tab-gap-kept] [fixture:
venn/title/title-unclosed-directive-then-next-line-kept]

A title whose text stands on a later line after a `;` that the line rule ignores
stays as written, with the `;` and the indentation of that line: the lexer
rejects the title printed with the text indented.

[fixture: venn/title/ignored-semicolon-before-text-on-next-line-kept]

LF and the broader accepted title separators may normalize, but comments, joined
regions and kept parts protect their written boundaries, and a directive that
follows the spaces or tabs after `title` is placed as under
[Directives](./flowchart.md#directives).

[corpus fixture: venn/db-frontmatter-title-overridden] [corpus fixture:
venn/db-title-on-header] [corpus fixture: venn/db-title-only-whitespace] [corpus
fixture: venn/db-title-padding] [corpus fixture: venn/db-title-value-next-line]
[corpus fixture: venn/lex-gap-title-comment] [fixture:
venn/title/repeated-title] [fixture: venn/title/title-directive] [fixture:
venn/title/title-inline-percent] [fixture: venn/title/title-next-line] [fixture:
venn/title/title-tab-separator] [fixture:
venn/title/title-ends-dropped-at-end-of-input] [fixture:
venn/title/title-whitespace-only] [fixture:
venn/title/title-directive-touching-text]

Input (escaped):

```json
"venn-beta\ntitle\n  T"
```

Output
([title/title-next-line-output.mmd](../tests/fixtures/venn/title/title-next-line-output.mmd)):

```mmd
venn-beta
  title T
```

### Directives

Standalone directives align with nearby statements, except after a name `title`
or a `style` value that ends with `title` (see [Indentation](#indentation));
inline directives retain their containing line, order and contents, and are
placed in their gaps as under [Directives](./flowchart.md#directives), those of
a color function included. In a function that stays as written, in capitals
(`RGB(`) or over lines, a directive stays as written with the function (see
[Colors](#colors)). A leading directive retains the positive versus zero logical
indentation of implicit versus explicit text, choosing exterior indentation
before the first directive while keeping its internal gap relations. Directives
inside a label keep their boundaries; a directive that ends a line, closed or
not, takes the space of
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line);
no embedded data is reformatted. Swapping two inline `init` directives that set
the same option changes the drawing.

[fixture: venn/directives/unclosed-after-doubled-semicolon] [fixture:
venn/directives/color-function-gaps] [fixture:
venn/style-properties/color-function-directive-with-parenthesis] [fixture:
venn/directives/function-as-written-directive-kept] [fixture:
venn/directives/directive-in-value] [fixture:
venn/directives/declaration-trailing-directive]

An internal gap, including between two leading directives, already supplies the
positive marker. Only where no internal gap supplies it does an implicit line
gain a configured step before the first directive, on ordinary and kept lines
alike, because every version that counts rejects the text without that step (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

On a header or statement line, a directive stays with the preceding text when
the following statement moves to a new line; it then ends the line, and has one
space before it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says. If a directive touches the following statement, the line remains together
to preserve that relation: removing a directive supplies no separator, so the
touching relation between a directive and its neighbour decides what is read.
Kanban moves the directive along only because the whitespace after a directive
becomes node indentation there; a statement on a Venn header line has no such
role. A `;` on such a line keeps a statement on the header line only where a
line break would change which `;` the line rule ignores. The whitespace after
the argument of a directive that is not closed is taken with it, also on a line
that follows a protected comment gap, so it stays where text follows it on the
line: `%%{x y text A t` keeps the space between `y` and `text`.

[fixture:
venn/directives/directive-unclosed-argument-space-after-percent-brace-comment]
[corpus fixture: venn/db-indent-after-directive] [corpus fixture:
venn/db-set-label-unclosed-directive-gap] [corpus fixture:
venn/lex-after-set-directive-unclosed] [corpus fixture:
venn/lex-comment-after-directive-keeps-id] [corpus fixture:
venn/lex-directive-style-value-color] [corpus fixture:
venn/lex-identifier-directive-only] [fixture:
venn/directives/directive-body-tail] [fixture:
venn/directives/directive-bounded-argument] [corpus fixture:
venn/header-directive-glued] [fixture: venn/directives/directive-header-inline]
[fixture: venn/directives/directive-in-value] [fixture:
venn/directives/directive-leading-explicit] [fixture:
venn/directives/directive-leading-indent-chosen] [fixture:
venn/directives/directive-leading-marker] [fixture:
venn/directives/directive-multiline] [fixture:
venn/directives/directive-unclosed-eof] [fixture:
venn/directives/directive-unclosed-object] [fixture:
venn/directives/directives-inline-gaps] [fixture:
venn/directives/directives-standalone] [corpus fixture:
venn/db-set-label-inline-directive] [fixture: venn/directives/directives-touch]
[fixture: venn/directives/leading-inline-directive-comment] [fixture:
venn/directives/leading-intermediate-marker] [fixture:
venn/directives/kept-leading-intermediate-marker] [fixture:
venn/directives/header-directive-spaced] [fixture:
venn/directives/header-directive-touching-statement] [fixture:
venn/directives/header-directives-touching] [fixture:
venn/directives/header-directives-spaced] [fixture:
venn/directives/header-directives-last-touching] [fixture:
venn/directives/header-directive-explicit-text] [fixture:
venn/directives/header-directive-implicit-line] [fixture:
venn/directives/header-directive-title] [fixture:
venn/directives/header-directive-touching-title] [fixture:
venn/directives/header-directive-comment] [fixture:
venn/directives/header-directive-touching-comment] [fixture:
venn/directives/header-directive-kept-line] [fixture:
venn/directives/header-directive-before-kept-line] [fixture:
venn/directives/declaration-trailing-directive] [fixture:
venn/directives/style-trailing-directive] [fixture:
venn/directives/style-directive-touching-next] [fixture:
venn/directives/declaration-directive-touching-next]

Input (escaped):

```json
"venn-beta\nset A  %%{init: {}}%% [L] : 2"
```

Output
([directives/directives-inline-gaps-output.mmd](../tests/fixtures/venn/directives/directives-inline-gaps-output.mmd)):

```mmd
venn-beta
  set A%%{init: {}}%%["L"] : 2
```

Input (escaped):

```json
"venn-beta%%{init: {}}%% set A"
```

Output
([directives/directive-header-inline-output.mmd](../tests/fixtures/venn/directives/directive-header-inline-output.mmd)):

```mmd
venn-beta %%{init: {}}%%
  set A
```

### Trailing whitespace

Exterior ASCII spaces and tabs after completed headers and non-title statements
disappear, including after kept parts and safe suffixes. Exterior spaces and
tabs after completed headers and non-title statements lie at the end of a line,
including after kept parts and safe suffixes where they are outside values and
protected gaps. Prettier removes such spaces and tabs, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it the same
form here. Spaces inside names, colors, style strings, comments and directives
stay as written. The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says. The spaces inside a name stay because trimming them changes the SVG
(`set " A "` is the set whose name has a space before and after `A`); the spaces
inside a style string stay as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form:
Prettier prints the inside of a string in CSS as written. A run of spaces and
tabs inside a label other than that of a `text` statement, or inside a title
value, is printed as one space, and the spaces at the end of a title are left
out (see [Title](#title) and
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: venn/trailing-whitespace/continuation-spaces] [corpus fixture:
venn/db-after-set-label-size-space] [corpus fixture: venn/db-title-padding]
[corpus fixture: venn/lex-tab-line-end] [fixture:
venn/trailing-whitespace/kept-prefix-exterior] [fixture:
venn/trailing-whitespace/trailing-comment] [fixture:
venn/trailing-whitespace/trailing-exterior] [fixture:
venn/trailing-whitespace/trailing-in-values] [corpus fixture:
venn/db-quoted-padding] [fixture:
venn/trailing-whitespace/directive-star-interior-moved]

Input `"venn-beta \nset A \n"` prints `"venn-beta\nset A\n"`; `title T  ` prints
`title T`.

### Multiline values

Value lines, blank lines and continuation columns stay as written. The name of a
set stays as written, with the blank lines inside it, since a `union` refers to
a set by its name, and two sets whose names differ by whitespace are drawn
differently from the same two written alike, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Statements and values do not wrap for `printWidth`, since ordinary token
boundaries cannot gain newlines; the title separator is the narrow exception
above.

[fixture: venn/multiline-values/comment-in-value] [corpus fixture:
venn/lex-identifier-blank-line] [corpus fixture:
venn/lex-identifier-comment-line] [corpus fixture: venn/lex-label-blank-line]
[corpus fixture: venn/lex-style-blank-line] [corpus fixture:
venn/lex-style-value-rgb-multiline] [fixture:
venn/multiline-values/long-no-wrap] [fixture:
venn/multiline-values/multiline-directive] [fixture:
venn/multiline-values/multiline-empty-lines] [fixture:
venn/multiline-values/multiline-join-unsafe-control] [fixture:
venn/multiline-values/multiline-join-unsafe] [fixture:
venn/multiline-values/multiline-reindent-unsafe-control] [fixture:
venn/multiline-values/multiline-reindent-unsafe] [fixture:
venn/multiline-values/multiline-values] [fixture:
venn/multiline-values/wrap-list-rejected]

Input (escaped):

```json
"venn-beta\nset \"A\n B\"[L\n  M]\ntext A \"x\n y\"[N\n O]\nstyle A fill:\"red\n blue\",stroke:rgb(1,\n  2,3)"
```

Output
([multiline-values/multiline-values-output.mmd](../tests/fixtures/venn/multiline-values/multiline-values-output.mmd)):

```mmd
venn-beta
  set "A
 B"["L
  M"]
text A "x
 y"["N
 O"]
  style A fill: "red
 blue", stroke: rgb(1,
  2,3)
```

### Keyword case and order

The keywords `set`, `union`, `text`, and `title` are printed in lower case, as
the examples in the documentation of mermaid.js write them (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `style` keeps the case in which it is written (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)), and every
declaration, target and property remain in source order, including repeated or
Db-ineffective entries: two `set A` declarations are kept because mermaid.js
draws a different figure when one is deleted. Swapping two `set` declarations,
two `text` declarations, or two `title` declarations changes the drawing.
Swapping two `union` declarations changes the SVG. The Db also has two subsets
with `sets: ["A"]` and `size: 10`. Names and keys retain case. For colors, see
[Colors](#colors). The textual semicolon markers have exact case even though
statement keywords are case-insensitive.

[fixture: venn/keyword-case-and-order/keyword-case-one-form] [fixture:
venn/keyword-case-and-order/identical-set-occurrences] [fixture:
venn/keyword-case-and-order/all-written-repeats] [corpus fixture:
venn/db-style-three-definitions-same-target] [corpus fixture:
venn/db-text-three-definitions] [corpus fixture: venn/db-three-definitions]
[corpus fixture: venn/db-union-three-definitions] [corpus fixture:
venn/lex-keyword-set-upper] [fixture:
venn/keyword-case-and-order/declarations-order-keep-control] [fixture:
venn/keyword-case-and-order/declarations-order-keep] [fixture:
venn/keyword-case-and-order/keyword-case-one-form] [fixture:
venn/keyword-case-and-order/keyword-lower-equal]

Input (escaped):

```json
"venn-beta\nSET A\n  TeXt item\nSTYLE A fill:RED\nTitle T"
```

Output
([keyword-case-and-order/keyword-case-one-form-output.mmd](../tests/fixtures/venn/keyword-case-and-order/keyword-case-one-form-output.mmd)):

```mmd
venn-beta
  set A
    text item
  STYLE A fill: RED
  title T
```

### Line terminators

CRLF and lone CR follow the shared `endOfLine`, including inside values, because
mermaid.js reads them as LF.

[test: a venn diagram with other line endings] [test: uses lone CR inside values
and after implicit text]

U+2028/U+2029 stay as characters in values; in comments they stay because
replacing them with LF changes the drawing; in directives they stay as written.
A Venn diagram comment runs through them to LF or EOF. Only the consumed first
title separator can become an ASCII space; Unicode separators are rejected as
ordinary body or bare-style gaps.

[fixture: venn/line-terminators/ls-comment-split-unsafe-control] [fixture:
venn/line-terminators/ls-value-to-lf-differs-control] [fixture:
venn/line-terminators/ps-value-to-lf-differs-control] [test: a venn diagram with
other line endings] [test: venn: crlf-values] [test: venn: cr-values] [test:
venn: ls-values] [test: venn: ps-values] [test: venn: ls-comment-kept] [test:
venn: ps-comment-kept] [test: venn: ls-header-comment] [test: venn:
ps-header-comment] [test: venn: ps-comment-eof] [test: venn:
ls-kept-comment-last-character] [test: venn: ps-kept-comment-last-character]
[test: venn: ls-kept-comment-whitespace-line] [test: venn:
ps-kept-comment-whitespace-line] [corpus fixture:
venn/lex-diagram-comment-cut-ls-tree-gap] [corpus fixture:
venn/lex-diagram-comment-cut-ps-tree-gap] [test: venn: ls-kept-directive] [test:
venn: ps-kept-directive] [test: venn: ls-kept-overlapping-value] [test: venn:
ps-kept-overlapping-value]

Escaped input and output:
`"venn-beta\nset \"A\u2028 B\"[L\u2028 M]\nstyle A fill:rgb(1,\u2028 2,3)"` ->
`"venn-beta\nset \"A\u2028 B\"[L\u2028 M]\nstyle A fill:rgb(1,\u2028 2,3)\n"`.

[test: venn: ls-values]

### Whitespace characters

Ordinary gaps normalize only accepted ASCII spaces/tabs; non-ASCII whitespace
inside values stays, while broader leading detection whitespace and title
separators use their dedicated rules. Replacing a no-break space inside a name
with an ASCII space changes the SVG, so the no-break space stays as written.
U+0085 is not whitespace, and NBSP, BOM, U+3000, VT and FF do not become
accepted body gaps. File-leading BOM and BOM/frontmatter limitations follow
shared host handling.

[corpus fixture: venn/lex-nbsp-quoted-value]

[corpus fixture: venn/db-form-set] [fixture:
venn/whitespace-characters/tab-gaps] [test: venn: nbsp-leading-header] [test:
venn: nbsp-value-kept] [test: venn: vt-value-kept] [test: venn:
ff-title-separator] [test: venn: bom-title-separator] [test: venn:
bom-leading-header] [test: venn: bom-frontmatter] [test: venn:
unicode-role-whitespace]

Escaped input and output:
`"venn-beta\ntitle\u00a0 T" -> "venn-beta\n  title T\n"`.

[test: venn: nbsp-title-separator]

### Frontmatter YAML

Frontmatter uses the shared guarded YAML formatter, as Prettier prints YAML. The
`---` lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.
Comments/directives before the header and title overrides retain their roles;
malformed, HTML-sensitive and delimiter-hazard YAML stays as written, including
ineffective accessibility metadata.

[corpus fixture: venn/frontmatter-invalid] [fixture:
venn/frontmatter-yaml/closing-delimiter-padding] [corpus fixture:
venn/db-frontmatter-accessibility] [corpus fixture: venn/db-frontmatter-title]
[corpus fixture: venn/frontmatter-html-title] [corpus fixture:
venn/header-before-frontmatter-comment] [fixture:
venn/frontmatter-yaml/frontmatter-comments-directives] [fixture:
venn/frontmatter-yaml/frontmatter-delimiter-hazard] [fixture:
venn/frontmatter-yaml/frontmatter-html-kept] [fixture:
venn/frontmatter-yaml/frontmatter-html-requote-unsafe-control] [fixture:
venn/frontmatter-yaml/frontmatter-indented] [fixture:
venn/frontmatter-yaml/frontmatter-invalid-kept] [fixture:
venn/frontmatter-yaml/frontmatter-title-override] [fixture:
venn/frontmatter-yaml/frontmatter-yaml-control] [fixture:
venn/frontmatter-yaml/frontmatter-yaml]

Input (escaped):

```json
"---\ntitle:   T\nconfig: {venn: {padding:  20}}\n---\nvenn-beta\nset A"
```

Output
([frontmatter-yaml/frontmatter-yaml-output.mmd](../tests/fixtures/venn/frontmatter-yaml/frontmatter-yaml-output.mmd)):

```mmd
---
title: T
config: { venn: { padding: 20 } }
---
venn-beta
  set A
```

### Final newline

Ordinary accepted input ends with one configured newline for the shared file
convention, including a header-only body. Prettier ends ordinary text with one
line break and no final blank line in JavaScript, CSS, YAML, and Markdown;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives ordinary Venn
input the same ending. Protected comment gaps retain their written endings, and
terminal value spaces remain. An unclosed directive reaching EOF gains the final
line break too. Markdown supplies fence/container indentation around these same
Venn rules.

[fixture: venn/final-newline/bounded-argument-eof] [fixture:
venn/final-newline/comment-gap-eof] [corpus fixture: venn/db-style-string-eof]
[corpus fixture: venn/db-title-eof] [corpus fixture: venn/header-only] [corpus
fixture: venn/lex-after-set-directive-unclosed] [corpus fixture:
venn/lex-after-set-comment] [fixture: venn/final-newline/final-comment] [corpus
fixture: venn/db-form-set] [fixture: venn/final-newline/final-newline] [fixture:
venn/final-newline/final-open-directive] [corpus fixture:
venn/lex-after-title-spaces] [fixture: venn/final-newline/final-title-spaces]
[fixture: venn/final-newline/ignored-fragment-comment] [fixture:
venn/final-newline/multiple-terminal-lf]

Input (escaped):

```json
"venn-beta\nset A"
```

Output
([final-newline/final-newline-output.mmd](../tests/fixtures/venn/final-newline/final-newline-output.mmd)):

```mmd
venn-beta
  set A
```

## Rejected inputs

The shared failure path reports a syntax error and leaves rejected source
unformatted, and declines rejected Markdown fences. It repairs neither names,
lists, labels, sizes, quotes, newlines or headers, nor ordinary semicolons or
unsupported syntax: a repair would turn an error into another meaning, since a
repaired name, semicolon, header case or unknown union member changes acceptance
or intent, and running mermaid.js again at print time would duplicate the
language implementation and hide a missing rule. Specified token-boundary
divergences remain failures.

For example, `venn-beta\nset A;` reports a syntax error and leaves the
standalone source unformatted; a rejected Markdown fence retains its contents
under the host's ordinary code-block handling.

[corpus fixture: venn/lex-after-set-semicolon] [corpus fixture:
venn/header-semicolon-spaced] [corpus fixture: venn/gram-bare-word] [corpus
fixture: venn/gram-unclosed-id] [corpus fixture: venn/gram-set-label-crlf-gap]
