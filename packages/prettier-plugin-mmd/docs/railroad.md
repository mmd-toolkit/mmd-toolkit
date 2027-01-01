# Railroad formatting rules

Japanese version: [railroad.ja.md](./railroad.ja.md)

The printer follows the 32 adopted items for IR, EBNF, ABNF and PEG using one
authored [railroad tree](../../spec/docs/ast/railroad.md) and the shared
flat-body printer. Root.diagramType selects the dialect in the parser; the
printer uses the resulting nodes and tokens without another dialect classifier.
Each rule explains its choice.
[Compatibility](./compatibility.md#railroad-dialects-and-authored-values)
records preserved text and differences from mermaid.js.

## Rules

### Header

Print the authored header at column one and put an ordinary first statement on
the next line, making the dialect easy to find. IR keeps `railroad-beta`, EBNF
`railroad-ebnf-beta`, ABNF `railroad-abnf-beta`, and PEG `railroad-peg-beta`.
Add no colon or flags. mermaid.js reads each of the four names in this spelling
only: it rejects the name without `-beta`, with `-beta` in another case, and in
capitals, so no other spelling is printed (see
[The names of a header](./compatibility.md#the-names-of-a-header)). Hidden
forms, global trivia and protected semicolon segments retain their shared
boundaries; an empty body stays empty.

[fixture: railroad/header/abnf-hidden]

[fixture: railroad/header/abnf-inline]

[fixture: railroad/header/abnf-metadata]

[fixture: railroad/header/ebnf-global]

[fixture: railroad/header/ebnf-inline]

[fixture: railroad/header/ebnf-metadata]

[fixture: railroad/header/ir-comment]

[fixture: railroad/header/ir-inline]

[fixture: railroad/header/ir-metadata]

[fixture: railroad/header/peg-hidden-spare]

[fixture: railroad/header/peg-inline]

[fixture: railroad/header/peg-metadata]

[corpus fixture: railroad/ir-header-only]

[corpus fixture: railroad/ebnf-header-only]

[corpus fixture: railroad/abnf-header-only]

[corpus fixture: railroad/peg-header-only]

Input (escaped): `"railroad-beta%% heading\nr=terminal(\"x\");"`.

Output
([header/ir-comment-output.mmd](../tests/fixtures/railroad/header/ir-comment-output.mmd)):

```mmd
railroad-beta %% heading
  r = terminal("x");
```

Input (escaped): `"railroad-ebnf-beta%%{wrap}%% r=\"x\";"`.

Output
([header/ebnf-global-output.mmd](../tests/fixtures/railroad/header/ebnf-global-output.mmd)):

```mmd
railroad-ebnf-beta
  %%{wrap}%%
  r = "x";
```

Input (escaped): `"railroad-abnf-beta%%{!heading}%%\nr=\"x\";"`.

Output
([header/abnf-hidden-output.mmd](../tests/fixtures/railroad/header/abnf-hidden-output.mmd)):

```mmd
railroad-abnf-beta %%{!heading}%%
  r = "x";
```

Input (escaped): `"railroad-peg-beta%%{!heading}%%\n\nr<-\"x\";"`.

Output
([header/peg-hidden-spare-output.mmd](../tests/fixtures/railroad/header/peg-hidden-spare-output.mmd)):

```mmd
railroad-peg-beta %%{!heading}%%
  r <- "x";
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary rules,
metadata, standalone comments and Root directives one configured step below the
header, as Prettier prints the lines inside a block. The default is two spaces;
tabWidth four uses four and tabWidth zero uses zero because columns have no
grammatical meaning. useTabs uses one tab, even at width zero. Structural
continuation lines and standalone trivia inside a rule use two steps; a separate
structural closer or terminator aligns with the statement.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for the column of the continuation lines. Nested IR calls use their
argument levels as described in [Long lines](#long-lines). Other written value
columns, hidden interiors and the hidden forms of a retained prefix keep their
own columns. Semicolon-protected segments start at one body step, and their
later lines follow
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the first line
that step, as Prettier prints the lines inside a block.

[fixture: railroad/indentation/abnf-default]

[fixture: railroad/indentation/abnf-four]

[fixture: railroad/indentation/abnf-tabs]

[fixture: railroad/indentation/abnf-zero]

[fixture: railroad/indentation/abnf-zero-tabs]

[fixture: railroad/indentation/ebnf-default]

[fixture: railroad/indentation/ebnf-four]

[fixture: railroad/indentation/ebnf-tabs]

[fixture: railroad/indentation/ebnf-zero]

[fixture: railroad/indentation/ebnf-zero-tabs]

[fixture: railroad/indentation/ir-default]

[fixture: railroad/indentation/ir-four]

[fixture: railroad/indentation/ir-tabs]

[fixture: railroad/indentation/ir-zero]

[fixture: railroad/indentation/ir-zero-tabs]

[fixture: railroad/indentation/peg-default]

[fixture: railroad/indentation/peg-four]

[fixture: railroad/indentation/peg-tabs]

[fixture: railroad/indentation/peg-zero]

[fixture: railroad/indentation/peg-zero-tabs]

Input (escaped): `"railroad-beta\n r=terminal(\"indent\");"`.

Output
([indentation/ir-default-output.mmd](../tests/fixtures/railroad/indentation/ir-default-output.mmd)):

```mmd
railroad-beta
  r = terminal("indent");
```

Input (escaped): `"railroad-ebnf-beta\n r=\"indent\";"`.

Output
([indentation/ebnf-default-output.mmd](../tests/fixtures/railroad/indentation/ebnf-default-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "indent";
```

Input (escaped): `"railroad-abnf-beta\n r=\"indent\";"`.

Output
([indentation/abnf-default-output.mmd](../tests/fixtures/railroad/indentation/abnf-default-output.mmd)):

```mmd
railroad-abnf-beta
  r = "indent";
```

Input (escaped): `"railroad-peg-beta\n r<-\"indent\";"`.

Output
([indentation/peg-default-output.mmd](../tests/fixtures/railroad/indentation/peg-default-output.mmd)):

```mmd
railroad-peg-beta
  r <- "indent";
```

### Statements one per line

Print each ordinary rule on its own line and attach its required final `;`
without an ordinary preceding space. This exposes rule boundaries without
changing their syntax. Prettier prints each statement of the languages it
formats on a line of its own (`a(); b()` in JavaScript becomes two lines), as
[flowchart](./flowchart.md#statements-one-per-line) says, and the 14 railroad
examples in the documentation of mermaid.js write one statement on each line (a
rule may span lines). For spaces and tabs, rule 1 gives the gap before the `;`
that ends a rule: its table has the row of a `;` that ends a statement, which
Prettier prints without whitespace before it (`a ;` is printed `a;`). All four
dialects require the last terminator too. ABNF terminators must be followed
immediately by LF or EOF: `; note` is a comment and cannot replace a terminator.
Keep such a comment and the real terminator on their original sides of the line
break: joining the comment to the real terminator on one line is rejected.
Shared semicolon protection takes precedence.

[fixture: railroad/statements-one-per-line/abnf-terminator]

[fixture: railroad/statements-one-per-line/abnf-terminators]

[fixture: railroad/statements-one-per-line/ebnf-rules]

[fixture: railroad/statements-one-per-line/ebnf-terminator]

[fixture: railroad/statements-one-per-line/ir-rules]

[fixture: railroad/statements-one-per-line/ir-terminator]

[fixture: railroad/statements-one-per-line/peg-rules]

[fixture: railroad/statements-one-per-line/peg-terminator]

Input (escaped): `"railroad-beta a=terminal(\"first\");b=nonterminal(\"a\");"`.

Output
([statements-one-per-line/ir-rules-output.mmd](../tests/fixtures/railroad/statements-one-per-line/ir-rules-output.mmd)):

```mmd
railroad-beta
  a = terminal("first");
  b = nonterminal("a");
```

Input (escaped): `"railroad-ebnf-beta a=\"first\";b::=a;"`.

Output
([statements-one-per-line/ebnf-rules-output.mmd](../tests/fixtures/railroad/statements-one-per-line/ebnf-rules-output.mmd)):

```mmd
railroad-ebnf-beta
  a = "first";
  b = a;
```

Input (escaped): `"railroad-abnf-beta\nr=\"terminator\" \t;"`.

Output
([statements-one-per-line/abnf-terminator-output.mmd](../tests/fixtures/railroad/statements-one-per-line/abnf-terminator-output.mmd)):

```mmd
railroad-abnf-beta
  r = "terminator";
```

Input (escaped): `"railroad-peg-beta a<-\"first\";b<-a;"`.

Output
([statements-one-per-line/peg-rules-output.mmd](../tests/fixtures/railroad/statements-one-per-line/peg-rules-output.mmd)):

```mmd
railroad-peg-beta
  a <- "first";
  b <- a;
```

### Assignment

Put one ordinary space on either side of the assignment, without aligning names:
in `a   =` above `long=`, alignment pads the first name and leaves the second
touching `=`, giving the same construct uneven spacing.

[fixture: railroad/assignment/aligned-assignments-one-space]

For spaces and tabs, rule 1 gives the spaces: Prettier prints the `=` that gives
a name its value with one space on each side (`function f(a=1) {}` is printed
`function f(a = 1) {}`), and another mark between two things, as the `<-` of
PEG, in the same way. IR and ABNF keep `=`, and PEG keeps `<-`. EBNF normally
prints `::=` as `=`. The examples in the documentation of mermaid.js write `=`
35 times and `::=` never (see
[Other spellings of a keyword or of a punctuation mark](./compatibility.md#other-spellings-of-a-keyword-or-of-a-punctuation-mark)).
Compound delimiters remain whole tokens.

[fixture: railroad/assignment/ebnf-assignment-equals] [fixture:
railroad/assignment/abnf-spaces]

[fixture: railroad/assignment/ebnf-spellings]

[fixture: railroad/assignment/ir-spaces]

[fixture: railroad/assignment/peg-spaces]

Keep every `::=` on a line if replacing them all with `=` would change which `;`
the [line rule](#semicolons) ignores, and the text would then read differently.
Count the same `;` as when checking the printed lines. In `style::='z#';;` both
colons belong to `::=`. Without them mermaid.js reads the second `;` and rejects
the diagram. In `style::=':z#';;` the `:` in the string still makes mermaid.js
ignore the second `;`, so the rule is printed `style=':z#';;`.

[fixture: railroad/assignment/ebnf-colons-needed] [fixture:
railroad/assignment/ebnf-colon-in-string] [fixture:
railroad/assignment/ebnf-colons-needed-two-rules]

In `style::='x#'; (* ; *)` the last `;` stays inside the comment even when
mermaid.js no longer ignores it, so the rule is printed `style = 'x#'; (* ; *)`.

[fixture: railroad/assignment/ebnf-semicolon-in-comment]

The line rule starts a new line even inside a block comment at a line break,
U+2028 or U+2029, unless a directive takes that character. In `/*style:#`
followed on the next line by `*/style::="#";;`, the `:` in the comment belongs
to the previous line. Only the colons of `::=` make mermaid.js ignore the last
`;`, so `::=` stays.

[fixture: railroad/semicolons/ebnf-assignment-after-multiline-c] [fixture:
railroad/semicolons/ebnf-assignment-after-multiline-iso] [fixture:
railroad/semicolons/ebnf-classdef-after-multiline-comment] [fixture:
railroad/semicolons/ebnf-semicolon-on-next-comment-line] [fixture:
railroad/semicolons/ebnf-directive-break-in-comment] [fixture:
railroad/semicolons/ebnf-gaps-after-multiline-comment] [test:
railroad/semicolons/ebnf-assignment-after-ls-in-c-comment] [test:
railroad/semicolons/ebnf-assignment-after-ps-in-iso-comment] [test:
railroad/semicolons/ebnf-directive-takes-ls-in-comment] [fixture:
railroad/semicolons/ebnf-colons-kept-on-one-line-of-comment]

In `style::="a#"(;*c*)` with `;` on the next line, dropping the colons would
make mermaid.js read the `;` between `(` and `*`, so the comment would never
open. In `style::="a#" (*x*;)` followed by `"z" (*end*);`, the comment would
take in `"z"`. Both examples keep `::=`.

[fixture: railroad/semicolons/ebnf-colons-keep-comment-opened] [fixture:
railroad/semicolons/ebnf-colons-keep-comment-closed] [fixture:
railroad/semicolons/ebnf-colons-keep-comment-closed-before-rule]

In EBNF, where a `"` written against `=` or `::=` opens an
[HTML attribute value](../../spec/docs/common.md#html-attribute-quotes), no
space follows the `=`, except where its two quotes are the two ends of one
string that does not end with `=`. After `title <a`, a space after the `=` in
`s ="x', 'b;', "z>';` stops mermaid.js from reading the two `"` as `'`, and
[every version that counts for railroad diagrams](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
rejects the result. A string that ends with `=` has its closing `"` after a `=`:
with a space after the first `=`, that quote can open the next value. After
`title <a`, such a space in `s="b=";` before `t="c>";` makes mermaid.js read the
two rules as one, and
[every version that counts for railroad diagrams](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
draws another diagram, so the statement is printed `s ="b=";`.

[fixture: railroad/assignment/ebnf-tag-string-ending-equals] [fixture:
railroad/assignment/ebnf-tag-string-ending-equals-colons] [fixture:
railroad/assignment/ebnf-tag-across-strings] [fixture:
railroad/assignment/ebnf-tag-across-strings-equals] [fixture:
railroad/assignment/ebnf-tag-one-string] [fixture:
railroad/assignment/ebnf-tag-string-with-directive] [fixture:
railroad/assignment/ebnf-tag-string-with-comment-line] [fixture:
railroad/assignment/ebnf-tag-space]

Input (escaped):
`"railroad-beta\nlongName\t=\tterminal(\"assignment\");s=terminal(\"short\");"`.

Output
([assignment/ir-spaces-output.mmd](../tests/fixtures/railroad/assignment/ir-spaces-output.mmd)):

```mmd
railroad-beta
  longName = terminal("assignment");
  s = terminal("short");
```

Input (escaped):
`"railroad-ebnf-beta\nlongName::=\"assignment\";s =\"short\";"`.

Output
([assignment/ebnf-spellings-output.mmd](../tests/fixtures/railroad/assignment/ebnf-spellings-output.mmd)):

```mmd
railroad-ebnf-beta
  longName = "assignment";
  s = "short";
```

Input (escaped):
`"railroad-abnf-beta\nlongName\t=\t\"assignment\";\ns=\"short\";"`.

Output
([assignment/abnf-spaces-output.mmd](../tests/fixtures/railroad/assignment/abnf-spaces-output.mmd)):

```mmd
railroad-abnf-beta
  longName = "assignment";
  s = "short";
```

Input (escaped):
`"railroad-peg-beta\nlongName\t<-\t\"assignment\";s<-\"short\";"`.

Output
([assignment/peg-spaces-output.mmd](../tests/fixtures/railroad/assignment/peg-spaces-output.mmd)):

```mmd
railroad-peg-beta
  longName <- "assignment";
  s <- "short";
```

### Choices

EBNF bars use `a | b`; ABNF and PEG slashes use `a / b`. One ordinary space on
each side for spaces and tabs under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
an operator between two things: `a|b;` as `a | b;` and `a/b;` as `a / b;`. Keep
their order and hierarchy; IR choice calls follow Calls. Swapping two EBNF
choice alternatives, two ABNF choice alternatives, two PEG choice alternatives,
or two arguments of an IR `choice` call changes the drawing.

[fixture: railroad/choices/abnf-slashes]

[fixture: railroad/choices/ebnf-bars]

[fixture: railroad/choices/peg-slashes]

Input (escaped): `"railroad-ebnf-beta\nr=\"red\"|\"green\"\t|\t\"violet\";"`.

Output
([choices/ebnf-bars-output.mmd](../tests/fixtures/railroad/choices/ebnf-bars-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "red" | "green" | "violet";
```

Input (escaped): `"railroad-abnf-beta\nr=\"red\"/\"green\"\t/\t\"violet\";"`.

Output
([choices/abnf-slashes-output.mmd](../tests/fixtures/railroad/choices/abnf-slashes-output.mmd)):

```mmd
railroad-abnf-beta
  r = "red" / "green" / "violet";
```

Input (escaped): `"railroad-peg-beta\nr<-\"red\"/\"green\"\t/\t\"violet\";"`.

Output
([choices/peg-slashes-output.mmd](../tests/fixtures/railroad/choices/peg-slashes-output.mmd)):

```mmd
railroad-peg-beta
  r <- "red" / "green" / "violet";
```

### Ebnf sequences

The commas of an EBNF sequence are left out, and one space stands between the
terms: the examples in the documentation of the pinned mermaid.js write no
sequence with a comma, so [rule 3](./printed-form.md#3-a-spelling) gives the
form without. A comma with a comment or a directive beside it stays.

[fixture: railroad/ebnf-sequences/adjacency]

[fixture: railroad/ebnf-sequences/commas]

[fixture: railroad/ebnf-sequences/mixed]

[fixture: railroad/ebnf-sequences/special-sequence]

Input (escaped): `"railroad-ebnf-beta\nr=first\tsecond;"`.

Output
([ebnf-sequences/adjacency-output.mmd](../tests/fixtures/railroad/ebnf-sequences/adjacency-output.mmd)):

```mmd
railroad-ebnf-beta
  r = first second;
```

### Sequences

Separate adjacent ABNF or PEG sequence members with one ordinary space,
including strings and groups that originally touched.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this space for
spaces and tabs: Prettier prints values that follow one another one space apart,
also where they touch (`content:"a""b"` in CSS is printed `content: "a" "b";`).
Add no comma.

[fixture: railroad/sequences/abnf-members]

[fixture: railroad/sequences/abnf-names]

[fixture: railroad/sequences/peg-members]

[fixture: railroad/sequences/peg-names]

Input (escaped): `"railroad-abnf-beta\nr=\"a\"\"b\"(ref)[\"last\"]%x44;"`.

Output
([sequences/abnf-members-output.mmd](../tests/fixtures/railroad/sequences/abnf-members-output.mmd)):

```mmd
railroad-abnf-beta
  r = "a" "b" ref ["last"] %x44;
```

Input (escaped): `"railroad-peg-beta\nr<-\"a\"\"b\"(ref).;"`.

Output
([sequences/peg-members-output.mmd](../tests/fixtures/railroad/sequences/peg-members-output.mmd)):

```mmd
railroad-peg-beta
  r <- "a" "b" ref .;
```

### Groups

Compact ordinary gaps inside EBNF `(expr)`, `[expr]` and `{expr}`, ABNF `(expr)`
and `[expr]`, and PEG `(expr)`. A group around one term is printed without its
parentheses, so `(("group"))` is `"group"`: the examples in the documentation of
the pinned mermaid.js put parentheses around two or more terms only, so
[rule 3](./printed-form.md#3-a-spelling) gives the term alone. One term is a
name, a string, a special sequence, a numeric value of ABNF, the `.` of PEG, a
bracketed expression, or one of these with a mark; a term with a mark keeps the
parentheses that another mark applies to, as in `(g+)*`. Parentheses around a
sequence, a choice, or an exception stay, unless an EBNF `?` turns them into
brackets (see [Postfixes](#postfixes)), and so do parentheses with a comment or
a directive between one of them and what they hold. The whitespace inside the
parentheses goes with them. The forms that this section,
[Postfixes](#postfixes), [Ebnf sequences](#ebnf-sequences) and [Calls](#calls)
give are printed only in a rule that the formatter spaces. A rule that stays
unspaced for the line rule keeps its marks and its line breaks, for the reason
that keeps it unspaced (see [Semicolons](#semicolons)): it is kept as written,
joining its lines would change which `;` the line rule ignores, or it is printed
on a line with a `;` that the line rule ignores, such as `style=(":#a'b'c");;`.
Inside an HTML tag, such as the one from the string `"<a"` of one rule to the
`">"` of a later one, mermaid.js reads the quotes of `="..."` otherwise, so the
space after the `=` of a spaced rule is written before its marks are left out.
In the same way, where a line can hold a `;` that the line rule ignores, a space
stays where whitespace goes with a mark, so that no `:` and `#` come to touch.

[fixture: railroad/groups/abnf-delimiters]

[fixture: railroad/groups/ebnf-delimiters]

[fixture: railroad/groups/peg-delimiters]

[fixture: railroad/groups/ebnf-adjacent]

[fixture: railroad/groups/abnf-adjacent]

[fixture: railroad/groups/peg-adjacent]

[fixture: railroad/groups/peg-name-of-header]

[fixture: railroad/groups/ebnf-kept] [fixture:
railroad/groups/ebnf-kept-under-mark] [fixture:
railroad/groups/peg-predicate-kept] [fixture:
railroad/semicolons/abnf-line-break-kept-before-comment] [fixture:
railroad/semicolons/abnf-line-of-marks-kept] [fixture:
railroad/semicolons/abnf-comment-of-marks] [fixture:
railroad/semicolons/abnf-adjacent-strings] [fixture:
railroad/semicolons/ebnf-adjacent-names-kept] [fixture:
railroad/groups/ebnf-tag-over-rules] [fixture:
railroad/groups/ebnf-tag-before-header] [fixture:
railroad/groups/ebnf-tag-over-line-partners] [fixture:
railroad/groups/ebnf-tag-over-kept-line] [fixture:
railroad/groups/ebnf-tag-kept-line-strings] [fixture:
railroad/groups/ebnf-tag-style-word-partner] [fixture:
railroad/groups/ebnf-tag-rule-after-kept-line] [fixture:
railroad/groups/ebnf-kept-line-after-rule] [fixture:
railroad/groups/ebnf-space-kept-between-colon-and-hash] [fixture:
railroad/groups/ebnf-space-kept-before-hash-rule] [fixture:
railroad/groups/ebnf-directives-before-header]

Input (escaped):
`"railroad-ebnf-beta\nr=( ( \"group\" ) ) [ \"optional\" ] { \"repeat\" };"`.

Output
([groups/ebnf-delimiters-output.mmd](../tests/fixtures/railroad/groups/ebnf-delimiters-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "group" ["optional"] "repeat"*;
```

Input (escaped): `"railroad-abnf-beta\nr=( ( \"group\" ) ) [ \"optional\" ];"`.

Output
([groups/abnf-delimiters-output.mmd](../tests/fixtures/railroad/groups/abnf-delimiters-output.mmd)):

```mmd
railroad-abnf-beta
  r = "group" ["optional"];
```

Input (escaped): `"railroad-peg-beta\nr<-( ( \"group\" ) );"`.

Output
([groups/peg-delimiters-output.mmd](../tests/fixtures/railroad/groups/peg-delimiters-output.mmd)):

```mmd
railroad-peg-beta
  r <- "group";
```

### Postfixes

Attach AST postfix `?`, `*` and `+` to their operand in EBNF and PEG: a postfix
is a mark that modifies its operand, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space
between them for spaces and tabs, as Prettier prints `a !` as `a!`. Keep the
EBNF chain order and the single PEG suffix. Swapping two successive EBNF postfix
operators changes the drawing. EBNF special-sequence priority is already
represented by the AST: question marks inside its raw leaf are not reinterpreted
as postfixes. An operator is not replaced with a call. EBNF has a second
notation for two of these marks, and one is printed. The examples in the
documentation of the pinned mermaid.js write `[ ]` twice and a postfix `?` once,
so [rule 3](./printed-form.md#3-a-spelling) gives the brackets: `x?` is `[x]`,
and `(a | b)?` is `[a | b]`. They write a postfix `*` six times and `{ }` never,
so `{x}` is `x*`, and `{a b}` is `(a b)*`. Where only one term may stand, as
after the `-` of an exception, `{x}` is `(x*)`. A mark with a comment or a
directive between it and its operand stays as written.

[fixture: railroad/postfixes/ebnf-chain]

[fixture: railroad/postfixes/ebnf-question]

[fixture: railroad/postfixes/ebnf-double-question]

[fixture: railroad/postfixes/ebnf-brackets] [fixture:
railroad/postfixes/ebnf-brackets-over-marks] [fixture:
railroad/postfixes/ebnf-repetition-after-exception]

[fixture: railroad/postfixes/ebnf-special-priority]

[fixture: railroad/postfixes/peg-suffixes] [fixture:
railroad/postfixes/peg-suffixes-tab]

Input (escaped): `"railroad-ebnf-beta\nr=\"chain\" * + [\"optional\"] ?;"`.

Output
([postfixes/ebnf-chain-output.mmd](../tests/fixtures/railroad/postfixes/ebnf-chain-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "chain"*+ [["optional"]];
```

Input (escaped): `"railroad-peg-beta\nr<-\"optional\" ? \"repeat\" * (ref) +;"`.

Output
([postfixes/peg-suffixes-output.mmd](../tests/fixtures/railroad/postfixes/peg-suffixes-output.mmd)):

```mmd
railroad-peg-beta
  r <- "optional"? "repeat"* ref+;
```

### Predicates

PEG predicates print `&expr` and `!expr`, retaining the entire suffix operand: a
predicate is a mark that modifies its operand, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space
between them for spaces and tabs, as Prettier prints `! a` as `!a`. Keep groups,
postfixes and nested predicates inside groups. Tight prefix spacing shows the
operand; the Db label is not a replacement expression. The group around a nested
predicate cannot go: an operand takes only one `&` or `!`, so `& ! "inner"` is
rejected.

[corpus fixture: railroad/peg-gram-double-prefix]

[fixture: railroad/predicates/peg-nested]

[fixture: railroad/predicates/peg-operands] [fixture:
railroad/predicates/peg-operands-tab]

Input (escaped): `"railroad-peg-beta\nr<- & ( ! \"inner\" ) \"tail\";"`.

Output
([predicates/peg-nested-output.mmd](../tests/fixtures/railroad/predicates/peg-nested-output.mmd)):

```mmd
railroad-peg-beta
  r <- &(!"inner") "tail";
```

### Repeats

ABNF retains every repeat and its star, including exact counts, also of zero,
omitted lower or upper bounds, optional bounds and large integers. Compact only
the ordinary gap between a complete repeat and its primary. The count modifies
the one primary beside it, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space
between them for spaces and tabs, as Prettier prints `i ++` as `i++`. Do not
fill omitted bounds or replace the repeat with an optional group. A count is
printed without zeros at its start (`002*004` is `2*4`, `03` is `3`), and a
lower bound of zero is left out (`0*"large"` is `*"large"`) unless a directive
or a `;` stands between it and the `*`, as
[rule 3](./printed-form.md#3-a-spelling) gives: the examples write one repeat
with no lower bound (`*( "." label )`), none with a lower bound of `0`, and no
count with a zero at its start. Each pair draws the same.

[fixture: railroad/repeats/abnf-large] [fixture:
railroad/repeats/abnf-zero-before-directive-kept] [fixture:
railroad/repeats/abnf-zero-after-element-before-directive-kept] [fixture:
railroad/repeats/abnf-zero-before-multiline-directive-kept] [fixture:
railroad/repeats/abnf-zero-before-semicolon-kept]

[fixture: railroad/repeats/abnf-spellings]

[fixture: railroad/repeats/abnf-zero]

Input (escaped): `"railroad-abnf-beta\nr=9007199254740993 \"large\";"`.

Output
([repeats/abnf-large-output.mmd](../tests/fixtures/railroad/repeats/abnf-large-output.mmd)):

```mmd
railroad-abnf-beta
  r = 9007199254740993"large";
```

### Numeric values

ABNF numeric values remain one source span, including base-letter case, digits,
leading zeroes, dots and hyphens, even when digits do not fit the stated base.
mermaid.js draws another figure when the case of the numeric base letter or
hexadecimal digits, or the leading zeroes, changes. A trailing reference outside
the span remains a separate sequence member, as in `%x42 Z`.

[fixture: railroad/numeric-values/abnf-spellings]

[fixture: railroad/numeric-values/abnf-suffix]

Input (escaped): `"railroad-abnf-beta\nr=%X041.4A-4f %DFF %b2 %B001;"`.

Output
([numeric-values/abnf-spellings-output.mmd](../tests/fixtures/railroad/numeric-values/abnf-spellings-output.mmd)):

```mmd
railroad-abnf-beta
  r = %X041.4A-4f %DFF %b2 %B001;
```

### Calls

IR prints its eight constructors as `name(...)`: sequence, choice, optional,
oneOrMore, zeroOrMore, terminal, nonterminal and special. Ordinary gaps before
`(` and at the inner edges are empty; argument commas have no space before and
one after on a line. Rule 1 gives these gaps for spaces and tabs: Prettier
prints a call without whitespace before its `(` (`f (a)` is printed `f(a);`) and
inside its parentheses (`f( a )` is printed `f(a);`), and a comma with none
before it and one space after it (`f(a,b)` is printed `f(a, b);`). mermaid.js
rejects a space before the `(` of a call in a C4 diagram (see
[Rejected inputs](./c4.md#rejected-inputs)). Call layout follows
[Long lines](#long-lines). Retain empty quoted arguments and nested calls. A
`sequence` or a `choice` of one argument is printed as that argument: the
examples in the documentation of the pinned mermaid.js write none, so
[rule 3](./printed-form.md#3-a-spelling) gives the argument alone. A call with a
comment or a directive inside its parentheses or between its name and its `(`
stays. Trailing commas are not added because mermaid.js rejects the changed
form.

[fixture: railroad/calls/ir-all]

[fixture: railroad/calls/ir-singleton-comment]

[fixture: railroad/calls/ir-singletons]

[corpus fixture: railroad/ir-native-ownership]

[corpus fixture: railroad/ir-choice-native-ownership]

[corpus fixture: railroad/ir-keywords-all-calls]

Input (escaped):
`"railroad-beta\nr=sequence ( terminal ( \"first\" ) , choice ( special ( \"note\" ),nonterminal ( \"r\" ) ) , optional ( terminal ( \"\" ) ) , oneOrMore (terminal(\"many\")),zeroOrMore (terminal(\"any\")) );"`.

Output
([calls/ir-all-output.mmd](../tests/fixtures/railroad/calls/ir-all-output.mmd)):

```mmd
railroad-beta
  r = sequence(
    terminal("first"),
    choice(
      special("note"),
      nonterminal("r")
    ),
    optional(
      terminal("")
    ),
    oneOrMore(
      terminal("many")
    ),
    zeroOrMore(
      terminal("any")
    )
  );
```

### Exceptions

EBNF exception `-` has one ordinary space on each side. Preserve left
association and the right primary. A hyphen already inside an Identifier stays
there: adding spaces around it changes the drawing. Removing the spaces around
the exception hyphen changes the drawing.

[fixture: railroad/exceptions/ebnf-hyphenated-name]

[fixture: railroad/exceptions/ebnf-left-fold]

Input (escaped): `"railroad-ebnf-beta\nr=left-right;\n"`.

Output
([exceptions/ebnf-hyphenated-name-output.mmd](../tests/fixtures/railroad/exceptions/ebnf-hyphenated-name-output.mmd)):

```mmd
railroad-ebnf-beta
  r = left-right;
```

### Special sequences

Keep the entire EBNF special-sequence source span, including both question
marks, exterior whitespace, quotes, backslashes and physical continuation
columns, with a run of spaces and tabs inside the text printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: railroad/special-sequences/ebnf-content]

[fixture: railroad/special-sequences/ebnf-lines]

Input (escaped): `"railroad-ebnf-beta\nr=?  first  second\t ?;"`.

Output
([special-sequences/ebnf-content-output.mmd](../tests/fixtures/railroad/special-sequences/ebnf-content-output.mmd)):

```mmd
railroad-ebnf-beta
  r = ? first second ?;
```

### Quotes

Keep StringLiteral source spans unchanged: escapes, empty strings, HTML,
entities and hidden/comment-looking text, with a run of spaces and tabs inside a
string printed as one space, and a string of spaces and tabs only printed as one
space. The name of a rule holds no whitespace, so a nonterminal whose string
holds a run refers to no rule, and the string is printed like any other. An
empty quoted IR argument is a value and mermaid.js rejects an empty call, so the
empty string stays. Characters that look like hidden forms or comments stay in
string values, because removing them changes the drawing.

[corpus fixture: railroad/ir-db-empty-strings] [corpus fixture:
railroad/ir-error-empty-call] [corpus fixture:
railroad/ebnf-enclosing-string-hidden]

[fixture: railroad/quotes/ir-string-runs-collapsed]

IR, EBNF and PEG allow both quote forms and backslash escapes, and a string
between `'` is printed between `"`, unless its text holds a `'`, a `"`, a line
break, U+2028, U+2029, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read; ABNF allows double quotes only and treats
backslash as ordinary text. mermaid.js draws another figure when an ABNF
backslash is treated as an escape. An IR, EBNF, or PEG string also stays between
`'` in the cases that [Strings between `"`](./compatibility.md#strings-between-)
gives for HTML attributes.

[fixture: railroad/quotes/ir-single-quote-sensitive-kept] [fixture:
railroad/quotes/ebnf-single-quote-sensitive-kept] [fixture:
railroad/quotes/peg-single-quote-sensitive-kept] [fixture:
railroad/quotes/abnf-backslash]

[fixture: railroad/quotes/abnf-empty-and-text]

[fixture: railroad/quotes/ebnf-empty-and-text]

[fixture: railroad/quotes/ebnf-escape]

[fixture: railroad/quotes/ir-empty-and-text]

[fixture: railroad/quotes/ir-escape]

[fixture: railroad/quotes/peg-empty-and-text]

[fixture: railroad/quotes/peg-escape]

Input (escaped):
`"railroad-beta\nr=sequence ( terminal ( \"\" ),terminal ( \" \t \" ), nonterminal ( '' ),special(\"%%literal --- <b> plain\"));"`.

Output
([quotes/ir-empty-and-text-output.mmd](../tests/fixtures/railroad/quotes/ir-empty-and-text-output.mmd)):

```mmd
railroad-beta
  r = sequence(
    terminal(""),
    terminal(" "),
    nonterminal(""),
    special("%%literal --- <b> plain")
  );
```

Input (escaped):
`"railroad-ebnf-beta\nr=\"\" , '' \" \t \" \"%%literal --- <b> plain\";"`.

Output
([quotes/ebnf-empty-and-text-output.mmd](../tests/fixtures/railroad/quotes/ebnf-empty-and-text-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "" "" " " "%%literal --- <b> plain";
```

Input (escaped): `"railroad-abnf-beta\nr=\"q\\n\\t\\q\";"`.

Options: `{"singleQuote":true}`.

Output
([quotes/abnf-backslash-output.mmd](../tests/fixtures/railroad/quotes/abnf-backslash-output.mmd)):

```mmd
railroad-abnf-beta
  r = "q\n\t\q";
```

Input (escaped):
`"railroad-peg-beta\nr<-\"\" '' \" \t \" \"%%literal --- <b> plain\";"`.

Output
([quotes/peg-empty-and-text-output.mmd](../tests/fixtures/railroad/quotes/peg-empty-and-text-output.mmd)):

```mmd
railroad-peg-beta
  r <- "" "" " " "%%literal --- <b> plain";
```

### Long lines

Put the arguments of `sequence`, `choice`, `optional`, `oneOrMore` and
`zeroOrMore` on later lines, one level deeper and one argument per line, with
the closing parenthesis at the call's level. Apply this to every nested call,
including short and singleton calls, independently of `printWidth` and authored
padding line breaks. A line is not wrapped
([forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)), so
no call is kept on one line for being short: that would need a number of columns
that no rule gives. Of the forms that do not depend on the width, all on one
line makes a line grow with every nested call (the rule `expression` of the IR
example in the documentation of the pinned mermaid.js is then 126 columns), and
one argument per line gives each level of the figure one level of indentation,
as a `subgraph` inside a `subgraph` stands one level deeper. That example writes
these two forms and a third: of its 12 calls of these five constructors that
take a call as an argument, 5 are written on one line, 5 with one argument per
line, and 2 with the inner call right after the `(` of the outer one, where two
levels of the figure share one level of indentation. Add no trailing commas.
Every version that counts rejects a comma with no argument after it in an IR
call (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
so multiline calls end their last argument without a trailing comma.

[corpus fixture: railroad/ir-choice-trailing-comma]

Keep `terminal`, `nonterminal` and `special` together with their quoted value as
a compact unit. A block comment written on the line between the constructor and
`(`, between `(` and the value, or between the value and `)` stays on that line,
since a comment does not break a call that fits on its line:
`terminal/* call */("x")` is printed `terminal /* call */ ("x")`. The unit has
no whitespace before its `(` or inside its parentheses, a line break included,
as rule 1 prints the `(` and the parentheses of a call that fits on its line:
`f (a)` and `f( a )` are printed `f(a);`, and so is a call written with a line
break before its `(`, after it, and before its `)`. A comment that a line break
stands beside, a block comment that holds a line break, a `%%` comment, a global
directive, or a native hidden form at any boundary between the constructor,
opening parenthesis, value and closing parenthesis makes that leaf call
multiline. String contents retain their physical newlines and written
continuation columns.

[fixture: railroad/calls/ir-singletons]

[fixture: railroad/calls/ir-all]

[fixture: railroad/component-newlines/ir-components]

[fixture: railroad/comments/ir-leaf-value-comments]

[fixture: railroad/comments/ir-leaf-boundary-comments]

[fixture: railroad/global-directives/ir-call-boundaries]

[fixture: railroad/hidden-forms/ir-unary-call-owners]

[fixture: railroad/long-lines/ir-expression-grammar]

[fixture: railroad/long-lines/ir-written-breaks]

[fixture: railroad/long-lines/ir-unary-width]

[fixture: railroad/long-lines/ir-wrapped-tabs]

[fixture: railroad/long-lines/ir-wrapped-zero]

[fixture: railroad/multiline-values/ir-columns]

Comments, global directives and native hidden forms stay at their argument
boundaries while the surrounding calls use the structural layout. Their layout
and gaps follow [Comments](#comments). Semicolons inside values do not prevent
it. Keep trivia contents as described in [Comments](#comments),
[Global directives](#global-directives) and [Hidden forms](#hidden-forms).
Sometimes an ignored `;` keeps a call on one line. EBNF, ABNF and PEG keep an
authored line break after the assignment of an outermost choice and before its
`|` or `/` separators. The continuation uses one extra level. The separator
stays with the following alternative: a plain line break after it still joins.
Prettier starts each line of a union type of TypeScript that it breaks with the
`|`, also where the `|` was written at the end of the line before. Other
expression padding remains compact, and single-line rules gain no new breaks.
Rule 1 gives the compact padding for spaces and tabs: Prettier prints no
whitespace inside parentheses, brackets, and braces that hold values alone
(`f( a )` is printed `f(a);`, `x = [ 1, 2 ]` is printed `x = [1, 2];`), and a
comma with none before it and one space after it. The braces of an EBNF `{expr}`
hold terms alone, with no name given a value, as the array of `[ 1, 2 ]` does.
`printWidth` controls no diagram line breaks, since a line is not wrapped
([forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).

[fixture: railroad/long-lines/ebnf-written-alternatives] [fixture:
railroad/long-lines/abnf-written-alternatives] [fixture:
railroad/long-lines/peg-written-alternatives] [fixture:
railroad/long-lines/ir-comments-kept]

[fixture: railroad/long-lines/ir-directive-kept]

[fixture: railroad/long-lines/ir-hidden-kept]

[fixture: railroad/long-lines/ir-semicolon-kept]

[fixture: railroad/long-lines/abnf-width]

[fixture: railroad/long-lines/ebnf-width]

[fixture: railroad/long-lines/ir-width]

[fixture: railroad/long-lines/peg-width]

Input (escaped):
`"railroad-beta\nr=sequence(terminal(\"first long terminal\"),choice(terminal(\"second long terminal\"),nonterminal(\"reference\")));"`.

Options: `{"printWidth":20}`.

Output
([long-lines/ir-width-output.mmd](../tests/fixtures/railroad/long-lines/ir-width-output.mmd)):

```mmd
railroad-beta
  r = sequence(
    terminal("first long terminal"),
    choice(
      terminal("second long terminal"),
      nonterminal("reference")
    )
  );
```

Input (escaped):
`"railroad-ebnf-beta\nr=(\"first long terminal\",reference)|[\"second long terminal\"] {\"third long terminal\"};"`.

Options: `{"printWidth":20}`.

Output
([long-lines/ebnf-width-output.mmd](../tests/fixtures/railroad/long-lines/ebnf-width-output.mmd)):

```mmd
railroad-ebnf-beta
  r = ("first long terminal" reference) | ["second long terminal"] "third long terminal"*;
```

Input (escaped):
`"railroad-abnf-beta\nr=2*4(\"first long terminal\"/reference)[\"second long terminal\"];"`.

Options: `{"printWidth":20}`.

Output
([long-lines/abnf-width-output.mmd](../tests/fixtures/railroad/long-lines/abnf-width-output.mmd)):

```mmd
railroad-abnf-beta
  r = 2*4("first long terminal" / reference) ["second long terminal"];
```

Input (escaped):
`"railroad-peg-beta\nr<-&(\"first long terminal\"/reference)+!.\"second long terminal\";"`.

Options: `{"printWidth":20}`.

Output
([long-lines/peg-width-output.mmd](../tests/fixtures/railroad/long-lines/peg-width-output.mmd)):

```mmd
railroad-peg-beta
  r <- &("first long terminal" / reference)+ !. "second long terminal";
```

### Component newlines

The outer-choice paragraph breaks under [Long lines](#long-lines) take
precedence over ordinary padding compaction.

Replace ordinary CR/LF gaps where the grammar reads padding: IR
constructor/open/argument/comma/close; EBNF
assignment/choice/sequence/group/exception/postfix; ABNF
assignment/choice/sequence/complete-repeat/primary/group; PEG
assignment/choice/sequence/prefix/suffix/group. Use each gap's ordinary spacing
rule, with IR calls laid out structurally as in [Long lines](#long-lines). Do
not split names, compound assignments, repeat components or numeric values.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) joins them, as
Prettier prints `x = f("a");` on one line where it was written over several.
Comments keep their original breaks because mermaid.js rejects the changed form
when they are joined; directives, hidden boundaries and semicolon protection
keep their original breaks.

The ordinary spaces between sequence members in EBNF, ABNF and PEG, around their
choice separators, around the EBNF exception separator, and after IR call commas
count when deciding whether joining changes which `;` the line rule ignores. A
global directive between EBNF sequence members does not remove their separating
space.

[fixture: railroad/component-newlines/ebnf-style-sequence-closing-line]
[fixture: railroad/component-newlines/ir-style-call-closing-line] [fixture:
railroad/component-newlines/ebnf-style-directive-closing-line] [fixture:
railroad/component-newlines/ebnf-style-choice-closing-line] [fixture:
railroad/component-newlines/ebnf-style-exception-closing-line] [fixture:
railroad/component-newlines/abnf-style-sequence-closing-line] [fixture:
railroad/component-newlines/abnf-style-choice-closing-line] [fixture:
railroad/component-newlines/peg-style-sequence-closing-line] [fixture:
railroad/component-newlines/peg-style-choice-closing-line]

[fixture: railroad/component-newlines/abnf-components]

[fixture: railroad/component-newlines/ebnf-components]

[fixture: railroad/component-newlines/ir-components]

[fixture: railroad/component-newlines/peg-components]

Input (escaped):
`"railroad-beta\nr\n=\nsequence\n(terminal\n(\n\"joined\"\n)\n,\nterminal(\"tail\")\n)\n;"`.

Output
([component-newlines/ir-components-output.mmd](../tests/fixtures/railroad/component-newlines/ir-components-output.mmd)):

```mmd
railroad-beta
  r = sequence(
    terminal("joined"),
    terminal("tail")
  );
```

Input (escaped):
`"railroad-ebnf-beta\nr\n::=\n(\n\"joined\"\n,\nother\n)\n-\n\"except\"\n+\n|\n[\n\"tail\"\n]\n;"`.

Output
([component-newlines/ebnf-components-output.mmd](../tests/fixtures/railroad/component-newlines/ebnf-components-output.mmd)):

```mmd
railroad-ebnf-beta
  r =
    ("joined" other) - "except"+
    | ["tail"];
```

Input (escaped):
`"railroad-abnf-beta\nr\n=\n2*4\n(\n\"joined\"\n/\nother\n)\n[\n\"tail\"\n]\n;"`.

Output
([component-newlines/abnf-components-output.mmd](../tests/fixtures/railroad/component-newlines/abnf-components-output.mmd)):

```mmd
railroad-abnf-beta
  r = 2*4("joined" / other) ["tail"];
```

Input (escaped):
`"railroad-peg-beta\nr\n<-\n&\n(\n\"joined\"\n/\nother\n)\n+\n!\n.\n;"`.

Output
([component-newlines/peg-components-output.mmd](../tests/fixtures/railroad/component-newlines/peg-components-output.mmd)):

```mmd
railroad-peg-beta
  r <- &("joined" / other)+ !.;
```

### Multiline values

Keep physical newlines, internal blank lines and continuation columns inside
strings and EBNF special sequences, although a line break there is drawn as a
space: [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) never joins
the lines of a value, as Prettier keeps those of a template literal and of a
block comment. These values are indivisible atoms and gain no structural
indentation on their later lines. PEG predicate labels also stay as written.
Description body indentation and exterior edges use the shared description rule.
A separate `}` aligns with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or,
where a comment or a directive stands on a line of its own before the `{`, the
line of its own that the `{` stands on, which stands at the level of that
comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level).

[fixture: railroad/description-blocks/brace-on-a-later-line]

[fixture: railroad/multiline-values/abnf-columns]

[fixture: railroad/multiline-values/ebnf-columns]

[fixture: railroad/multiline-values/ir-columns]

[fixture: railroad/multiline-values/peg-columns]

Input (escaped):
`"railroad-beta\nr=terminal(\"first\n   continuation\n\nlast\");"`.

Output
([multiline-values/ir-columns-output.mmd](../tests/fixtures/railroad/multiline-values/ir-columns-output.mmd)):

```mmd
railroad-beta
  r = terminal("first
   continuation

last");
```

Input (escaped): `"railroad-ebnf-beta\nr=\"first\n   continuation\n\nlast\";"`.

Output
([multiline-values/ebnf-columns-output.mmd](../tests/fixtures/railroad/multiline-values/ebnf-columns-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "first
   continuation

last";
```

Input (escaped): `"railroad-abnf-beta\nr=\"first\n   continuation\n\nlast\";"`.

Output
([multiline-values/abnf-columns-output.mmd](../tests/fixtures/railroad/multiline-values/abnf-columns-output.mmd)):

```mmd
railroad-abnf-beta
  r = "first
   continuation

last";
```

Input (escaped): `"railroad-peg-beta\nr<-&\"first\n   continuation\n\nlast\";"`.

Output
([multiline-values/peg-columns-output.mmd](../tests/fixtures/railroad/multiline-values/peg-columns-output.mmd)):

```mmd
railroad-peg-beta
  r <- &"first
   continuation

last";
```

### Title

Use the shared common-line layout: trim ordinary exterior whitespace around a
nonempty value and print `title value`; null or whitespace-only values print
bare `title`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
one space between `title` and a nonempty value for spaces and tabs, as Prettier
prints `return  x` as `return x;`, and drops the spaces and tabs at the end of
the line, so an empty value prints bare `title`. Keep quote-looking content and
escape spelling, and print a run of spaces and tabs inside the value as one
space. A quote or a backslash there is a character of the title, and the
characters of a text are no spelling (see
[A spelling](./printed-form.md#3-a-spelling)). Do not read a value from the next
physical line: `title`, a line break, and `r=terminal("x");` joined as
`title r=terminal("x");` make the rule `r` the text of the title: the Db of the
pinned version changes, and so does the figure in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A bare title prefix followed by a rule becomes two statements, keeping the rule
out of the title. The two stand on lines of their own as every statement does
(see [Statements one per line](#statements-one-per-line)), and
`title x=terminal("title prefix");` on one line would make
`x=terminal("title prefix");` the text of the title, and the Db that mermaid.js
builds in the pinned version and the figure change. The comparison Db of the
tests omits body titles, which gives no permission to rewrite their contents.
Where only directives follow the text of a title, they are printed with one
space before each that has spaces or tabs before it, and the spaces and tabs
after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment. The spaces and tabs after the last directive of a title
stand at the end of the line, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them.

[fixture: railroad/title/ir-rule-on-next-line]

[fixture: title/title-directives-end-blanks-dropped] [fixture:
railroad/title/abnf-next-line]

[fixture: railroad/title/abnf-prefix]

[fixture: railroad/title/abnf-trim]

[fixture: railroad/title/abnf-whitespace]

[fixture: railroad/title/ebnf-next-line]

[fixture: railroad/title/ebnf-prefix]

[fixture: railroad/title/ebnf-trim]

[fixture: railroad/title/ebnf-whitespace]

[fixture: railroad/title/ir-next-line]

[fixture: railroad/title/ir-prefix]

[fixture: railroad/title/ir-trim]

[fixture: railroad/title/ir-whitespace]

[fixture: railroad/title/peg-next-line]

[fixture: railroad/title/peg-prefix]

[fixture: railroad/title/peg-trim]

[fixture: railroad/title/peg-whitespace]

[corpus fixture: railroad/ir-name-title-prefix-first]

[corpus fixture: railroad/ebnf-name-reserved-title]

[corpus fixture: railroad/abnf-name-title-prefix-first]

[corpus fixture: railroad/peg-name-title-prefix-first]

[corpus fixture: railroad/ir-common-title-eof]

Input (escaped):
`"railroad-beta\ntitle\n%% next title\nr=terminal(\"bare title\");"`.

Output
([title/ir-next-line-output.mmd](../tests/fixtures/railroad/title/ir-next-line-output.mmd)):

```mmd
railroad-beta
  title
  %% next title
  r = terminal("bare title");
```

Input (escaped):
`"railroad-ebnf-beta\ntitle\n%% next title\nr=\"bare title\";"`.

Output
([title/ebnf-next-line-output.mmd](../tests/fixtures/railroad/title/ebnf-next-line-output.mmd)):

```mmd
railroad-ebnf-beta
  title
  %% next title
  r = "bare title";
```

Input (escaped): `"railroad-abnf-beta\ntitle\n%% next\nr=\"bare title\";"`.

Output
([title/abnf-next-line-output.mmd](../tests/fixtures/railroad/title/abnf-next-line-output.mmd)):

```mmd
railroad-abnf-beta
  title
  %% next
  r = "bare title";
```

Input (escaped):
`"railroad-peg-beta\ntitle\n%% next title\nr<-\"bare title\";"`.

Output
([title/peg-next-line-output.mmd](../tests/fixtures/railroad/title/peg-next-line-output.mmd)):

```mmd
railroad-peg-beta
  title
  %% next title
  r <- "bare title";
```

### Accessibility lines

Shared common-line spacing prints `accTitle: value` and `accDescr: value`, with
the colon attached to the keyword and one ordinary space before a nonempty
value. Empty values end at the colon. Trim only exterior value whitespace,
retaining internal text and brace-looking line values, except that a run of
spaces and tabs inside the value of an `accDescr` or of an `accTitle` is printed
as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but for a tab that stands alone in an `accTitle`, which stays, since the tooltip
shows it.

[fixture: railroad/accessibility-lines/acc-title-single-tab-kept]

Keep next-line values separate: `accTitle:`, a line break, and
`r=terminal("x");` joined as `accTitle: r=terminal("x");` make the rule `r` the
text of the title, and so it is for `accDescr`: the Db of the pinned version
changes, and so does the figure in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where only directives follow the text of the value, they are printed with one
space before each that has spaces or tabs before it, and the spaces and tabs
after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
before each: Prettier prints JavaScript `x = 1  /* a */  /* b */` with one space
before each comment. The spaces and tabs after the last directive of an
accessibility value stand at the end of the line, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them.

[fixture: railroad/accessibility-lines/ir-acc-title-before-rule]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
railroad/accessibility-lines/abnf-empty]

[fixture: railroad/accessibility-lines/abnf-values]

[fixture: railroad/accessibility-lines/ebnf-empty]

[fixture: railroad/accessibility-lines/ebnf-values]

[fixture: railroad/accessibility-lines/ir-empty]

[fixture: railroad/accessibility-lines/ir-values]

[fixture: railroad/accessibility-lines/peg-empty]

[fixture: railroad/accessibility-lines/peg-values]

Input (escaped):
`"railroad-beta\naccTitle:\naccDescr:\nr=terminal(\"empty access\");"`.

Output
([accessibility-lines/ir-empty-output.mmd](../tests/fixtures/railroad/accessibility-lines/ir-empty-output.mmd)):

```mmd
railroad-beta
  accTitle:
  accDescr:
  r = terminal("empty access");
```

Input (escaped):
`"railroad-ebnf-beta\naccTitle: \naccDescr: {literal}\nr=\"empty access\";"`.

Output
([accessibility-lines/ebnf-empty-output.mmd](../tests/fixtures/railroad/accessibility-lines/ebnf-empty-output.mmd)):

```mmd
railroad-ebnf-beta
  accTitle:
  accDescr: {literal}
  r = "empty access";
```

Input (escaped):
`"railroad-abnf-beta\naccTitle: \n%% next\naccDescr:\nr=\"empty access\";"`.

Output
([accessibility-lines/abnf-empty-output.mmd](../tests/fixtures/railroad/accessibility-lines/abnf-empty-output.mmd)):

```mmd
railroad-abnf-beta
  accTitle:
  %% next
  accDescr:
  r = "empty access";
```

Input (escaped):
`"railroad-peg-beta\naccTitle:\naccDescr: \n%% next\nr<-\"empty access\";"`.

Output
([accessibility-lines/peg-empty-output.mmd](../tests/fixtures/railroad/accessibility-lines/peg-empty-output.mmd)):

```mmd
railroad-peg-beta
  accTitle:
  accDescr:
  %% next
  r <- "empty access";
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
In a block that keeps its braces, put one space between `accDescr` and `{` and
join a plain keyword-to-opener gap unless the printed text would fail to parse
or read differently. Such a gap stays as written, keeping the rules and comments
on its two sides readable. A change to the ignored `;` inside a comment or a
hidden directive alone does not keep the gap. Whitespace-only interiors become
`{}` because no content needs surrounding padding, as rule 1 prints braces that
hold nothing (`x = { }` is printed `x = {};`), for an interior of spaces and
tabs. The one space between the keyword and the brace and the joined plain gap
are the form that [pie](./pie.md#description-blocks),
[info](./info.md#description-blocks), and [radar](./radar.md#description-blocks)
print, which
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives.

[fixture: railroad/description-blocks/abnf-edges] [fixture:
railroad/description-blocks/ebnf-edges] [fixture:
railroad/description-blocks/ir-edges] [fixture:
railroad/description-blocks/peg-edges]

[fixture: railroad/description-blocks/ir-opening-gap-before-comment] [fixture:
railroad/description-blocks/ir-opening-gap-before-rule] [test:
railroad/description-blocks/abnf-opening-gap-ls] [test:
railroad/description-blocks/ebnf-opening-gap-ls] [fixture:
railroad/description-blocks/ir-inline-opening-multiline-style]

[fixture: railroad/description-blocks/ir-opening-gap-comment-semicolon]
[fixture: railroad/description-blocks/ir-opening-gap-hidden-directive-semicolon]
[fixture:
railroad/description-blocks/ir-opening-gap-before-shortened-description]
[fixture:
railroad/description-blocks/ir-opening-gap-comment-after-shortened-description]

Decide whether a U+2028 or U+2029 before the text becomes a space from the
block's printed line, excluding a preceding description block that moves to
another line. Its `style` text is no part of the next block's line rule.

[test: railroad/description-blocks/ir-separated-style-description] [test:
railroad/description-blocks/ir-separated-style-description-ps]

In a block with a text over several lines, ordinary description body and
standalone comment lines align one level inside the line that holds the `{`: the
Db removes indentation after LF.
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
that level).

[test: accessibility blocks: railroad runs before an ignored semicolon that text
follows] [test: accessibility blocks: railroad runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: railroad runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
railroad no-break space before a comment line is left out] [test: accessibility
blocks: railroad no-break space before a directive line after text is left out]
[test: accessibility blocks: railroad no-break space in a block printed with the
colon is left out] [test: accessibility blocks: railroad no-break space on the
line of the brace before a comment line] [fixture:
railroad/description-blocks/block-run-before-ignored-semicolon] [fixture:
railroad/description-blocks/blank-lines-at-the-ends-dropped] [fixture:
railroad/description-blocks/blank-line-run-collapsed] [fixture:
railroad/description-blocks/brace-on-a-later-line] [test: accessibility blocks:
railroad line joined by a comment line keeps its spaces] [test: accessibility
blocks: railroad line joined by a comment line before the brace]

[fixture: railroad/description-blocks/abnf-lines] [fixture:
railroad/description-blocks/ebnf-lines] [fixture:
railroad/description-blocks/ir-lines] [fixture:
railroad/description-blocks/peg-lines] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: railroad no-break-space-at-line-ends] [test: accessibility blocks:
railroad line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: railroad line-separator-after-the-opening-brace] [test: accessibility
blocks: railroad no-break-space-before-brace-one-space] [test: accessibility
blocks: railroad whitespace-before-line-separators-kept] [test: accessibility
blocks: railroad whitespace-at-the-end-of-the-text]

A block that a comment of the diagram type's own kind follows on its line stays
a block (`accDescr { d } ; c` in an ABNF diagram, `(* c *)` or `/* c */` in an
EBNF diagram, `# c` in a PEG diagram, `/* c */` in a railroad diagram): changing
the block to the form with the colon changes the accessible text in every
version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A comment that starts with a `%%` ends the text, and the block becomes
`accDescr: d %% c`.

[fixture: railroad/description-blocks/abnf-comment-after-block-kept] [fixture:
railroad/description-blocks/ebnf-iso-comment-after-block-kept] [fixture:
railroad/description-blocks/ebnf-c-comment-after-block-kept] [fixture:
railroad/description-blocks/ir-comment-after-block-kept] [fixture:
railroad/description-blocks/peg-comment-after-block-kept] [fixture:
railroad/description-blocks/abnf-percent-comment-after-block] [fixture:
railroad/description-blocks/ebnf-percent-comment-after-block] [fixture:
railroad/description-blocks/ir-percent-comment-after-block] [fixture:
railroad/description-blocks/peg-percent-comment-after-block]

Directives keep their complete source, since mermaid.js does not parse their
content (see
[Embedded data is not checked](./compatibility.md#embedded-data-is-not-checked)).
A block with only a comment or a directive keeps its contents for the reasons
under [Comments](#comments) and [Global directives](#global-directives). A
directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says. A block on one line that holds
only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: railroad/description-blocks/empty-block-directive-braces] [fixture:
railroad/description-blocks/abnf-trivia] [fixture:
railroad/description-blocks/ebnf-trivia] [fixture:
railroad/description-blocks/ir-trivia] [fixture:
railroad/description-blocks/peg-trivia]

Input (escaped):
`"railroad-beta\naccDescr{Text}\naccDescr { Text }\naccDescr { \n\t }\nr=terminal(\"block\");"`.

Output
([description-blocks/ir-edges-output.mmd](../tests/fixtures/railroad/description-blocks/ir-edges-output.mmd)):

```mmd
railroad-beta
  accDescr: Text
  accDescr: Text
  accDescr {}
  r = terminal("block");
```

Input (escaped):
`"railroad-ebnf-beta\naccDescr{Text}\naccDescr { Text }\naccDescr { \n\t }\nr=\"block\";"`.

Output
([description-blocks/ebnf-edges-output.mmd](../tests/fixtures/railroad/description-blocks/ebnf-edges-output.mmd)):

```mmd
railroad-ebnf-beta
  accDescr: Text
  accDescr: Text
  accDescr {}
  r = "block";
```

Input (escaped):
`"railroad-abnf-beta\naccDescr{Text}\naccDescr { Text }\naccDescr { \n\t }\nr=\"block\";"`.

Output
([description-blocks/abnf-edges-output.mmd](../tests/fixtures/railroad/description-blocks/abnf-edges-output.mmd)):

```mmd
railroad-abnf-beta
  accDescr: Text
  accDescr: Text
  accDescr {}
  r = "block";
```

Input (escaped):
`"railroad-peg-beta\naccDescr{Text}\naccDescr { Text }\naccDescr { \n\t }\nr<-\"block\";"`.

Output
([description-blocks/peg-edges-output.mmd](../tests/fixtures/railroad/description-blocks/peg-edges-output.mmd)):

```mmd
railroad-peg-beta
  accDescr: Text
  accDescr: Text
  accDescr {}
  r <- "block";
```

### Comments

Standalone comments use one body step, or column one before the header.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone comment line inside the diagram body, as Prettier prints the lines
inside a block. Outside ordinary IR calls, inline comments keep their side and
their line. A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`. Where the gap before the comment
decides which `;` mermaid.js ignores, it stays as written (see
[Semicolons](#semicolons)). Preserve marks, text, block continuation columns and
source order. A line comment leaves its following operand or terminator on the
next line. For the terminator of an ABNF rule, every version that counts rejects
`r="comment"; note ;`, since the comment takes the terminator (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Every dialect has `%%`; IR also has `/* */`, EBNF `/* */` and `(* *)`, ABNF `;`
line comments, and PEG `#` line comments. Bare ABNF `;` is punctuation; `//` is
not a native comment. Text owned by a value stays in that value. These choices
preserve ownership and prevent a line comment from taking code.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. The text of a comment is kept
as written except that spaces and tabs at the end of its line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. The
first column reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

A block comment before a statement or a value on its line has one space after
it, also where a directive stands between them or formatting moves the statement
to a new line: `/*a*/r = terminal("x");` is printed `/*a*/ r = terminal("x");`,
`r = /*a*/terminal("x");` is printed `r = /*a*/ terminal("x");`, and
`/*a*/%%{init: {}}%%r` is printed `/*a*/ %%{init: {}}%%r`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = /*a*/1;` as `x = /*a*/ 1;`.

[fixture: railroad/comments/before-statement-spaced] [fixture:
railroad/comments/ebnf-before-statement-spaced] [fixture:
railroad/comments/before-value-spaced] [fixture:
railroad/comments/ebnf-before-value-spaced]

Where a space there would change which `;` mermaid.js ignores, the comment stays
touching (see [Semicolons](#semicolons)).

[fixture: railroad/comments/before-statement-line-rule-kept] [fixture:
railroad/comments/before-value-line-rule-kept]

A block comment between a form such as `%%{!x}%%` and a statement on one line is
spaced in the same way: `%%{!x}%%   /*a*/r = terminal("x");` is printed
`%%{!x}%% /*a*/ r = terminal("x");`.

[fixture: railroad/comments/before-statement-after-form-spaced] [fixture:
railroad/comments/ebnf-before-statement-after-form-spaced] [fixture:
railroad/comments/before-statement-after-form-and-directive-spaced]

Where nothing stands between `%%{!x}%%` and the text after it, the whole line is
a `%%` comment and is printed as written: `%%{!x}%%/*a*/r = terminal("x");`
holds no rule, and a space after `%%{!x}%%` would make one.

[fixture: railroad/comments/after-form-touching-comment-line-kept]

An inline IR argument comment after `(` touches it where no whitespace was
written before the comment and a space is printed after it, including when
joining lines brings a style-rule stretch onto the call. Whitespace already
written before the comment stays where the call keeps its layout for the line
rule.

[fixture: railroad/comments/ir-comment-gap-joined-rules] [fixture:
railroad/comments/ir-comment-gap-joined-assignment] [fixture:
railroad/comments/ir-comment-gap-without-style] [fixture:
railroad/comments/ir-comment-gap-written-space] [fixture:
railroad/comments/ir-comment-gap-unclosed-directive] [fixture:
railroad/comments/ir-comment-gap-comment-before-assignment]

Inside an ordinary IR call, a block comment before an argument moves with that
argument onto its line. Comments before a comma or the closing parenthesis
remain after their argument; a line comment keeps the following token on a later
line. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both:
when Prettier breaks a call, it prints `f(/* first */ a, /* next */ b)` with
`/* first */ a,` and `/* next */ b,` on lines of their own, each comment with
its argument. Standalone comment lines keep their order at the argument level,
with at most one empty line:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a comment line
at the level of the lines around it. Prettier prints at most one blank line
between two things, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives at most one
empty line between standalone argument comments. A comment between the
constructor and its opening parenthesis stays between them; a line break there
indents both parentheses as a continuation, with the arguments one level deeper,
since at the column of the constructor `(` reads as another argument of the call
around it. Within an IR call gap written on one line, put one space on both
sides of comments between a constructor and its opener. Prettier moves such a
comment into the parentheses, so rules 1 to 3 give no form for the gap, and
under [rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) the
comment stays where it was written, with a space on each side, so that neither
the name nor the parenthesis runs into its delimiters, as they do in
`terminal/* call */(`. Comments before an argument use that argument's ordinary
separator before them and one space after them. Comments before a comma or
closer use one space before them and none after them; the closing parenthesis of
a call printed over several lines stands on its own line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Apply the same outside spacing
beside existing line breaks without moving punctuation across comments. Preserve
each comment run's contents, internal contacts and continuation columns,
including with tabs or zero-width indentation. A standalone comment line inside
an argument list stands at the level of the arguments around it, as a comment
line stands at the level of the statements around it in
[flowchart](./flowchart.md#comments), [sequence](./sequence.md#comments), and
[state](./state.md#comments), and a run of empty lines becomes one, as in
[radar](./radar.md#blank-lines) and [info](./info.md#blank-lines).

[fixture: railroad/comments/ir-call-inline-spacing]

[fixture: railroad/comments/ir-block-comments-after-gap-breaks] [fixture:
railroad/comments/ir-two-comment-lines-before-closing] [fixture:
railroad/comments/ir-percent-line-and-comment-before-closing] [fixture:
railroad/comments/ir-closed-directive-and-comment-before-closing] [fixture:
railroad/comments/ir-hidden-directive-before-closing]

A directive that is not closed takes the text after it, a line break too. Where
one stands on a line below the last argument, no line break is added between it
and the `)`.

[fixture: railroad/comments/ir-unclosed-directive-before-the-closing-kept]

[fixture: railroad/comments/ir-call-constructor-nested]

[test: railroad/comments/ir-call-constructor-break-tabs]

[test: railroad/comments/ir-call-constructor-break-zero]

[fixture: railroad/long-lines/ir-comments-kept]

[fixture: railroad/comments/ir-call-inline-boundaries]

[fixture: railroad/comments/ir-call-comment-lines]

[fixture: railroad/comments/ir-call-own-lines]

[fixture: railroad/comments/ir-leaf-value-comments]

Output
([comments/ir-call-inline-spacing-output.mmd](../tests/fixtures/railroad/comments/ir-call-inline-spacing-output.mmd)):

```mmd
railroad-beta
  leaf = terminal /* call */ (/* before */ "x" /* close */);
  list = sequence(
    terminal("a") /* comma */,
    /* next */ terminal("b")
  );
```

[test: railroad/comments/ir-call-comment-tail-tabs]

[test: railroad/comments/ir-call-comment-tail-zero]

[fixture: railroad/comments/abnf-before-terminator]

[fixture: railroad/comments/abnf-closer]

[fixture: railroad/comments/abnf-positions]

[fixture: railroad/comments/ebnf-block-columns]

[fixture: railroad/comments/ebnf-closer]

[fixture: railroad/comments/ebnf-positions]

[fixture: railroad/comments/ir-block-columns]

[fixture: railroad/comments/ir-closer]

[fixture: railroad/comments/ir-positions]

[fixture: railroad/comments/ir-indented-comments]

[fixture: railroad/comments/peg-bare]

[fixture: railroad/comments/peg-closer]

[fixture: railroad/comments/peg-positions]

[corpus fixture: railroad/ir-comment-bare-percent-body]

[corpus fixture: railroad/ebnf-comment-bare-percent-body]

[corpus fixture: railroad/abnf-comment-bare-percent-body]

[corpus fixture: railroad/peg-comment-bare-percent-body]

[corpus fixture: railroad/ir-comment-percent-ls]

[corpus fixture: railroad/ebnf-comment-block-ps]

[corpus fixture: railroad/abnf-comment-semicolon-ls]

[corpus fixture: railroad/peg-comment-hash-ps]

[corpus fixture: railroad/ir-comment-iso-foreign]

[corpus fixture: railroad/abnf-comment-c-foreign]

[corpus fixture: railroad/peg-comment-iso-foreign]

Input (escaped): `"railroad-beta\nr=/*first\n second*/terminal(\"comment\");"`.

Output
([comments/ir-block-columns-output.mmd](../tests/fixtures/railroad/comments/ir-block-columns-output.mmd)):

```mmd
railroad-beta
  r = /*first
 second*/ terminal("comment");
```

Input (escaped): `"railroad-ebnf-beta\nr=(*first\n second*)\"comment\";"`.

Output
([comments/ebnf-block-columns-output.mmd](../tests/fixtures/railroad/comments/ebnf-block-columns-output.mmd)):

```mmd
railroad-ebnf-beta
  r = (*first
 second*) "comment";
```

Input (escaped): `"railroad-abnf-beta\nr=\"comment\"; note\n;"`.

Output
([comments/abnf-before-terminator-output.mmd](../tests/fixtures/railroad/comments/abnf-before-terminator-output.mmd)):

```mmd
railroad-abnf-beta
  r = "comment" ; note
  ;
```

Input (escaped): `"railroad-peg-beta\n#\nr<-\"bare comment\";#"`.

Output
([comments/peg-bare-output.mmd](../tests/fixtures/railroad/comments/peg-bare-output.mmd)):

```mmd
railroad-peg-beta
  #
  r <- "bare comment"; #
```

The whitespace after the `;` of an ABNF comment is the end of the text of the
comment, which stays as written (see above). Where a U+2028 or U+2029 follows
it, the line after the comment lines that follow the character decides, since
mermaid.js removes them and reads that line with the line of the `;` (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
Where it is empty, holds only whitespace, or is not there, the printer starts
the comment lines on lines of their own, and the `;` keeps the spaces and tabs
written after it: `;`, a space, U+2028, `%% c`, an empty line, and a rule are
printed with `; ` and `%% c` on two lines. The space after the `;` stays,
although [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) would drop
it as a space at the end of a line, as Prettier prints `a = 1; ` as `a = 1;`:
without it the `;` is a bare `;`, as said below. Where no whitespace stood
between the `;` and the character, one space stands after the `;`, the one space
of a separated gap above. A bare `;` is punctuation, and every version of
mermaid.js that counts rejects it where a comment is meant, so a `;` printed
without that whitespace would give a text that the second formatting cannot read
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the text of the comment holds more than the `;`, as in `; %%{x}%%`,
nothing is added. This holds also where the comment line ends with a `;`
(`%% style:#x;`, `%% c;`), and where the comment stands inside a rule, after an
atom or on a line of its own.

Where a rule, a directive line, or a `;` stands on the line after the comment
lines, the `;`, the character, and the comment lines stay as written. They stay
also where they stand in a statement that is kept as written to its end because
a line of it ends with a `;` (see Semicolons): `r=("x" ; `, U+2028,
`%% style:#x;`, an empty line, and `"y");` stay as they are, and so does an
ignored `;` before the character. Where a directive follows the character and no
comment line, closed or not, they stay as written too.

[test: railroad/comments/abnf-semicolon-sp-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-tight-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-dircomment-bl-ls] [test:
railroad/comments/abnf-semicolon-sp2-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-tab-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-comment-eot-ls] [test:
railroad/comments/abnf-semicolon-tight-comment-eot-ls] [test:
railroad/comments/abnf-semicolon-after-rule-dircomment-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-comment-nobl-ls] [test:
railroad/comments/abnf-semicolon-sp-dir-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-text-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-tight-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-dircomment-bl-ps] [test:
railroad/comments/abnf-semicolon-sp2-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-tab-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-comment-eot-ps] [test:
railroad/comments/abnf-semicolon-tight-comment-eot-ps] [test:
railroad/comments/abnf-semicolon-after-rule-dircomment-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-comment-nobl-ps] [test:
railroad/comments/abnf-semicolon-sp-dir-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-text-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-style-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-style-bl-ps] [test:
railroad/comments/abnf-semicolon-tight-style-bl-ls] [test:
railroad/comments/abnf-semicolon-tight-style-bl-ps] [test:
railroad/comments/abnf-semicolon-tab-style-bl-ls] [test:
railroad/comments/abnf-semicolon-tab-style-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-style-eot-ls] [test:
railroad/comments/abnf-semicolon-sp-style-eot-ps] [test:
railroad/comments/abnf-semicolon-after-rule-style-bl-ls] [test:
railroad/comments/abnf-semicolon-after-rule-style-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-style-two-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-style-two-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-style-spaced-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-style-spaced-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-classdef-in-rule-bl] [test:
railroad/comments/abnf-semicolon-sp-classdef-in-rule-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-endsemi-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-endsemi-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-dir-endsemi-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-dir-endsemi-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-unclosed-dir-ls] [test:
railroad/comments/abnf-semicolon-sp-unclosed-dir-ps] [test:
railroad/comments/abnf-semicolon-in-rule-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-in-rule-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-in-rule-line-comment-bl-ls] [test:
railroad/comments/abnf-semicolon-in-rule-line-comment-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-two-comments-bl-ls] [test:
railroad/comments/abnf-semicolon-sp-two-comments-bl-ps] [test:
railroad/comments/abnf-semicolon-sp-two-comments-rule-ls] [test:
railroad/comments/abnf-semicolon-sp-two-comments-rule-ps] [test:
railroad/comments/abnf-semicolon-sp-comment-directive-line-ls] [test:
railroad/comments/abnf-semicolon-sp-comment-directive-line-ps] [test:
railroad/comments/abnf-semicolon-sp-comment-semicolon-line-ls] [test:
railroad/comments/abnf-semicolon-sp-comment-semicolon-line-ps] [test:
railroad/comments/abnf-semicolon-sp-comment-whitespace-line-ls] [test:
railroad/comments/abnf-semicolon-sp-comment-whitespace-line-ps] [test:
railroad/comments/abnf-semicolon-in-rule-style-line-ls] [test:
railroad/comments/abnf-semicolon-in-rule-style-line-ps] [test:
railroad/comments/abnf-semicolon-in-rule-semicolon-line-ls] [test:
railroad/comments/abnf-semicolon-in-rule-semicolon-line-ps] [test:
railroad/comments/abnf-semicolon-marker-eot-ls] [test:
railroad/comments/abnf-semicolon-marker-eot-ps] [test:
railroad/comments/abnf-semicolon-closed-directive-before-separator-ls] [test:
railroad/comments/abnf-semicolon-closed-directive-before-separator-ps] [test:
railroad/comments/abnf-semicolon-unclosed-directive-before-separator-ls] [test:
railroad/comments/abnf-semicolon-unclosed-directive-before-separator-ps] [test:
railroad/comments/abnf-semicolon-after-ignored-semicolon-ls] [test:
railroad/comments/abnf-semicolon-after-ignored-semicolon-ps]

mermaid.js reads a comment line that starts with `;` up to the next line feed,
so a U+2028 or U+2029 does not end it. It removes the directives and a `%%`
comment that follow the character before it reads that line, so they are printed
as on a line after a line feed, with one space between them, also where they
were written touching.

[test: railroad: a comment line of a semicolon, U+2028, a directive, two spaces,
and a comment] [test: railroad: a comment line of a semicolon, U+2028, a
directive touching a comment] [test: railroad: a comment line of a semicolon,
U+2028, a directive, a tab, and a comment] [test: railroad: a comment line of a
semicolon, U+2029, a directive, two spaces, and a comment]

### Global directives

Print every Root directive from its source span once at its owner position.
Outside ordinary IR call gaps, place a directive within a printed line as under
[Directives](./flowchart.md#directives). A closed directive that stands on one
line between the header and a statement, or between two statements, is printed
on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `a = terminal("x"); %%{wrap}%% b = terminal("y");`, `%%{wrap}%%` is printed
on a line between `a = terminal("x");` and `b = terminal("y");`. A directive
that is not closed, or that stands with a comment, moves with the following
unit: its right boundary stays touching or separated, while its left contact is
broken. A protected line keeps its layout as written, but for the indentation of
its later lines, which is that of
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends). Use one body
step for ordinary standalone directives.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
standalone directive line inside the diagram body, as Prettier prints the lines
inside a block. Do not format their contents as JSON or collect them before the
header. Uniform added spaces can change strings, repeat components, numeric
values and predicate operands after common removal.

Ordinary IR call gaps use the same outside spacing and structural placement as
comments. A directive stays beside its argument and makes a quoted leaf call
multiline too. Its contents and contacts with other items in its run remain
written.

[fixture: railroad/long-lines/ir-directive-kept]

[fixture: railroad/global-directives/ir-call-boundaries]

[fixture: railroad/global-directives/between-rules]

[fixture: railroad/global-directives/abnf-components]

[fixture: railroad/global-directives/abnf-standalone]

[fixture: railroad/global-directives/ebnf-contact]

[fixture: railroad/global-directives/ebnf-standalone]

[fixture: railroad/global-directives/ir-contact]

[fixture: railroad/global-directives/ir-standalone]

[fixture: railroad/global-directives/peg-contact]

[fixture: railroad/global-directives/peg-standalone]

Input (escaped):
`"railroad-beta\nr%%{wrap}%% = %%{wrap}%%terminal(\"a%%{wrap}%%last\");"`.

Output
([global-directives/ir-contact-output.mmd](../tests/fixtures/railroad/global-directives/ir-contact-output.mmd)):

```mmd
railroad-beta
  r %%{wrap}%% = %%{wrap}%% terminal("a%%{wrap}%%last");
```

Input (escaped): `"railroad-ebnf-beta\nr = %%{wrap}%% \"global\";"`.

Output
([global-directives/ebnf-contact-output.mmd](../tests/fixtures/railroad/global-directives/ebnf-contact-output.mmd)):

```mmd
railroad-ebnf-beta
  r = %%{wrap}%% "global";
```

Input (escaped):
`"railroad-abnf-beta\nr=2%%{wrap}%%*%%{wrap}%%4 %%{wrap}%% \"global\" %x4%%{wrap}%%1;"`.

Output
([global-directives/abnf-components-output.mmd](../tests/fixtures/railroad/global-directives/abnf-components-output.mmd)):

```mmd
railroad-abnf-beta
  r = 2%%{wrap}%%*%%{wrap}%%4%%{wrap}%%"global" %x4%%{wrap}%%1;
```

Input (escaped): `"railroad-peg-beta\nr <- &%%{wrap}%% \"global\";"`.

Output
([global-directives/peg-contact-output.mmd](../tests/fixtures/railroad/global-directives/peg-contact-output.mmd)):

```mmd
railroad-peg-beta
  r <- &%%{wrap}%%"global";
```

### Hidden forms

Print each RailroadIgnoredText once, from its whole range at its AST owner. The
spaces and tabs at the end of the line that opens a hidden `---` block are left
out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Preserve rule gaps, all call and list-member gaps, groups, postfixes,
exceptions, repeat-primary gaps and predicate operands. Body openers may indent;
interiors and closers keep their columns. Do not YAML/JSON-format native forms
or print their trivia-stripped value field. Three fences can belong to one
hidden form; a failed directive opener can remain a percent comment. Preserve
these readings to avoid changing acceptance or moving opaque text.

A line after a hidden form of either kind that continues the statement is
indented one level deeper than the statement, as Prettier indents the line that
continues a statement after a comment at the end of a line
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)); mermaid.js does
not read this indentation. A form that follows the statement is not such a line.
A line is indented so also where it starts with a directive or a comment; the
lines inside one that holds a line break stay as written. A line inside a call
is indented by the depth of the call. The later lines of a statement that a `;`
keeps as written are indented as
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends) says.

[fixture: railroad/hidden-forms/continuation-directive-indented] [fixture:
railroad/hidden-forms/continuation-block-comment-indented] [fixture:
railroad/hidden-forms/continuation-indented] [fixture:
railroad/hidden-forms/continuation-in-call] [fixture:
railroad/hidden-forms/continuation-kept-in-kept-statement]

A hidden form inside a call stays beside the argument it was written with: one
that ends a line stays at the end of that line, and one written before an
argument starts the line of that argument, which a multiline call prints on a
line of its own: [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
keeps a comment that ends a line apart from one on a line of its own, as
Prettier does, and mermaid.js reads nothing in such a form either.

Inside ordinary IR calls, retain each native hidden form as one opaque item,
including any global directive inside it. Its contents and interior columns
remain as written while the surrounding grammar receives structural indentation.

[fixture: railroad/hidden-forms/ir-before-first-argument]

[fixture: railroad/hidden-forms/ir-call-global-inside-native]

[fixture: railroad/hidden-forms/ir-call-native-yaml]

[fixture: railroad/hidden-forms/abnf-fallback]

[fixture: railroad/hidden-forms/abnf-owners]

[fixture: railroad/hidden-forms/abnf-three-fences]

[fixture: railroad/hidden-forms/abnf-yaml]

[fixture: railroad/hidden-forms/ebnf-fallback]

[fixture: railroad/hidden-forms/ebnf-owners]

[fixture: railroad/hidden-forms/ebnf-three-fences]

[fixture: railroad/hidden-forms/ebnf-yaml]

[fixture: railroad/hidden-forms/ir-fallback]

[fixture: railroad/hidden-forms/ir-owners]

[fixture: railroad/hidden-forms/ir-three-fences]

[fixture: railroad/hidden-forms/ir-unary-call-owners]

[fixture: railroad/hidden-forms/ir-yaml]

[fixture: railroad/hidden-forms/peg-fallback]

[fixture: railroad/hidden-forms/peg-owners]

[fixture: railroad/hidden-forms/peg-three-fences]

[fixture: railroad/hidden-forms/peg-yaml]

Input (escaped):
`"railroad-beta\n%%{!unclosed note\nr=terminal(\"fallback\");"`.

Output
([hidden-forms/ir-fallback-output.mmd](../tests/fixtures/railroad/hidden-forms/ir-fallback-output.mmd)):

```mmd
railroad-beta
  %%{!unclosed note
  r = terminal("fallback");
```

Input (escaped): `"railroad-ebnf-beta\n%%{!unclosed note\nr=\"fallback\";"`.

Output
([hidden-forms/ebnf-fallback-output.mmd](../tests/fixtures/railroad/hidden-forms/ebnf-fallback-output.mmd)):

```mmd
railroad-ebnf-beta
  %%{!unclosed note
  r = "fallback";
```

Input (escaped): `"railroad-abnf-beta\n%%{!unclosed note\nr=\"fallback\";"`.

Output
([hidden-forms/abnf-fallback-output.mmd](../tests/fixtures/railroad/hidden-forms/abnf-fallback-output.mmd)):

```mmd
railroad-abnf-beta
  %%{!unclosed note
  r = "fallback";
```

Input (escaped): `"railroad-peg-beta\n%%{!unclosed note\nr<-\"fallback\";"`.

Output
([hidden-forms/peg-fallback-output.mmd](../tests/fixtures/railroad/hidden-forms/peg-fallback-output.mmd)):

```mmd
railroad-peg-beta
  %%{!unclosed note
  r <- "fallback";
```

### Hidden boundaries

Outside ordinary IR call gaps, use shared hidden-gap protection for consumed LF
outside node ranges, closing space/tab and inline contact. A railroad statement
needs no line feed after it, so spaces and tabs after a hidden form at the end
of a line are left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Inside those calls, keep each complete form as described in
[Hidden forms](#hidden-forms). Ordinary rules end in required `;`, so do not
impose another diagram's visible-EOL condition. The shared spare-LF rule applies
to body forms; only forms belonging to the header itself use the header-edge
exception. A statement originally on the header line retains its body boundary
when moved; shared kept-line rules can instead keep a hidden form and its
neighbors on that line. Keep both cases distinct. A blank line after the line
feed that a hidden form of the body takes is a blank line between two
statements: one is kept, a run of them is printed as one, and none is added, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints blank lines
(`a();`, three blank lines, and `b();` is printed with one blank line).

[fixture: railroad/hidden-boundaries/abnf-closing-padding]

[fixture: railroad/hidden-boundaries/abnf-header-statement-hidden-suffix]

[fixture: railroad/hidden-boundaries/abnf-moved-before-hidden]

[fixture: railroad/hidden-boundaries/ebnf-closing-padding]

[fixture: railroad/hidden-boundaries/ebnf-header-statement-hidden-suffix]

[fixture: railroad/hidden-boundaries/ebnf-moved-before-hidden]

[fixture: railroad/hidden-boundaries/ir-blank-lines-after-hidden]

[fixture: railroad/hidden-boundaries/ir-closing-padding]

[fixture: railroad/hidden-boundaries/ir-header-statement-hidden-suffix]

[fixture: railroad/hidden-boundaries/ir-moved-before-hidden]

[fixture: railroad/hidden-boundaries/peg-closing-padding]

[fixture: railroad/hidden-boundaries/peg-header-statement-hidden-suffix]

[fixture: railroad/hidden-boundaries/peg-moved-before-hidden]

[corpus fixture: railroad/ir-hidden-yaml-sole-lf]

[corpus fixture: railroad/ir-hidden-yaml-spare-lf]

[corpus fixture: railroad/ebnf-hidden-yaml-sole-lf]

[corpus fixture: railroad/ebnf-hidden-yaml-spare-lf]

[corpus fixture: railroad/abnf-hidden-yaml-sole-lf]

[corpus fixture: railroad/abnf-hidden-yaml-spare-lf]

[corpus fixture: railroad/peg-hidden-yaml-sole-lf]

[corpus fixture: railroad/peg-hidden-yaml-spare-lf]

[corpus fixture: railroad/ir-hidden-directive-eof]

[corpus fixture: railroad/ebnf-hidden-directive-eof]

[corpus fixture: railroad/abnf-hidden-directive-eof]

[corpus fixture: railroad/peg-hidden-directive-eof]

Input (escaped):
`"railroad-beta accDescr{moved}\n%%{!after metadata}%%\n\nr=terminal(\"after moved\");"`.

Output
([hidden-boundaries/ir-moved-before-hidden-output.mmd](../tests/fixtures/railroad/hidden-boundaries/ir-moved-before-hidden-output.mmd)):

```mmd
railroad-beta
  accDescr: moved
  %%{!after metadata}%%

  r = terminal("after moved");
```

Input (escaped):
`"railroad-ebnf-beta accDescr{moved}\n%%{!after metadata}%%\n\nr=\"after moved\";"`.

Output
([hidden-boundaries/ebnf-moved-before-hidden-output.mmd](../tests/fixtures/railroad/hidden-boundaries/ebnf-moved-before-hidden-output.mmd)):

```mmd
railroad-ebnf-beta
  accDescr: moved
  %%{!after metadata}%%

  r = "after moved";
```

Input (escaped):
`"railroad-abnf-beta accDescr{moved}\n%%{!after metadata}%%\n\nr=\"after moved\";"`.

Output
([hidden-boundaries/abnf-moved-before-hidden-output.mmd](../tests/fixtures/railroad/hidden-boundaries/abnf-moved-before-hidden-output.mmd)):

```mmd
railroad-abnf-beta
  accDescr: moved
  %%{!after metadata}%%

  r = "after moved";
```

Input (escaped):
`"railroad-peg-beta accDescr{moved}\n%%{!after metadata}%%\n\nr<-\"after moved\";"`.

Output
([hidden-boundaries/peg-moved-before-hidden-output.mmd](../tests/fixtures/railroad/hidden-boundaries/peg-moved-before-hidden-output.mmd)):

```mmd
railroad-peg-beta
  accDescr: moved
  %%{!after metadata}%%

  r <- "after moved";
```

### Retained prefix

When textBeforeHeader is present, retain the prefix through the header keyword,
laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives: the leading LF before a `---` line, passed bare trivia, retained YAML,
second-scan forms and real/hidden ordering. The shared keepsPrefix rule prevents
ignored YAML from becoming effective frontmatter and changing the embedded
configuration, since every version that counts draws the text differently
without the leading LF before the hidden YAML with
`config: {railroad: {fontSize: 19}}` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Ordinary comment-only prefixes still use root formatting. The directives of a
retained prefix stay as well, as Prettier keeps a comment where it stands.

[fixture: railroad/retained-prefix/abnf-leading] [fixture:
railroad/retained-prefix/abnf-second-scan]

[fixture: railroad/retained-prefix/ebnf-leading]

[fixture: railroad/retained-prefix/ebnf-second-scan]

[fixture: railroad/retained-prefix/ir-leading]

[fixture: railroad/retained-prefix/ir-second-scan]

[fixture: railroad/retained-prefix/peg-leading]

[fixture: railroad/retained-prefix/peg-second-scan]

[corpus fixture: railroad/ir-detect-block-after-frontmatter]

[corpus fixture: railroad/ebnf-frontmatter-retained]

[corpus fixture: railroad/abnf-frontmatter-retained]

[corpus fixture: railroad/peg-frontmatter-retained]

[corpus fixture: railroad/ir-retained-bare-secondscan-unicode]

Input (escaped):
`"\n---\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-beta\nr=terminal(\"prefix\");"`.

Output
([retained-prefix/ir-leading-output.mmd](../tests/fixtures/railroad/retained-prefix/ir-leading-output.mmd)):

```mmd

---
config: {railroad: {fontSize: 19}}
---
railroad-beta
  r = terminal("prefix");
```

Input (escaped):
`"\n---\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-ebnf-beta\nr=\"prefix\";"`.

Output
([retained-prefix/ebnf-leading-output.mmd](../tests/fixtures/railroad/retained-prefix/ebnf-leading-output.mmd)):

```mmd

---
config: {railroad: {fontSize: 19}}
---
railroad-ebnf-beta
  r = "prefix";
```

Input (escaped):
`"\n---\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-abnf-beta\nr=\"prefix\";"`.

Output
([retained-prefix/abnf-leading-output.mmd](../tests/fixtures/railroad/retained-prefix/abnf-leading-output.mmd)):

```mmd

---
config: {railroad: {fontSize: 19}}
---
railroad-abnf-beta
  r = "prefix";
```

Input (escaped):
`"\n---\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-peg-beta\nr<-\"prefix\";"`.

Output
([retained-prefix/peg-leading-output.mmd](../tests/fixtures/railroad/retained-prefix/peg-leading-output.mmd)):

```mmd

---
config: {railroad: {fontSize: 19}}
---
railroad-peg-beta
  r <- "prefix";
```

### Semicolons

Keep every authored semicolon. Required visible rule terminators and ABNF native
comment marks remain grammatical punctuation and are excluded from the shared
textual-prefix scan. Ordinary IR rules keep semicolons inside values as text
without preventing structural call layout. Other semicolons protect their source
segment through whole crossing values/trivia. Align each protected segment's
first line to one body step, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for the lines
inside a block; its later lines follow
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends). Columns have
no grammatical meaning on the first line.

[fixture: railroad/long-lines/ir-semicolon-kept]

Whether a comment or the header stays with a rule is decided from the lines
after the IR calls take their argument layout. A leaf call that stays on one
line retains the protection of that line. A rule written on the same line after
a broken call is decided the same way: where the closing `)` of that call takes
a line of its own, the rule is read from that `)`.

[fixture: railroad/semicolons/ir-rule-after-expanded-call] [fixture:
railroad/semicolons/ir-rule-after-expanded-and-leaf-calls] [fixture:
railroad/semicolons/ir-rule-after-call-whose-closing-takes-a-line]

A rule whose argument lines would read otherwise is not laid out so for this
decision; the other rules are. The quotes of a string are decided as for any
other call.

[fixture: railroad/semicolons/ir-expanded-call-single-quote] [fixture:
railroad/semicolons/ir-expanded-call-kept-neighbor] [fixture:
railroad/semicolons/ir-expanded-call-comment-line] [fixture:
railroad/semicolons/ir-expanded-call-header-line] [fixture:
railroad/semicolons/ir-leaf-call-comment-line]

A line that holds a `;` is printed as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says. mermaid.js
can ignore the last `;` of a line that holds `style` or `classDef` where a `:`
is followed by a `#` with no whitespace between them. In railroad that `;` can
be a required rule terminator or an ABNF comment mark, so formatting does not
change which `;` mermaid.js ignores outside the text of comments and native
hidden directives. A gap between such a `:` and `#` keeps whether it holds
whitespace, and lines are not joined where joining would change that reading.
The space before a comment (see [Comments](#comments)) is such whitespace:
`/*style*/ r = (":"`, a line break, and `)/*#*/;` are printed as the one line
`/*style*/ r = ":" /*#*/;`. ABNF keeps the line break between `style=(":"` and
`)%%{!#}%% ;`, and PEG keeps the line break between `r<-("sty%%{wrap}%%le:"` and
`)%%{!#}%% ;`, since every version of mermaid.js that counts rejects the joined
forms `style=(":")%%{!#}%% ;` and `r<-("sty%%{wrap}%%le:")%%{!#}%% ;`,
respectively (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

A call of a statement in which such a `:` and `#` stand is not broken into
argument lines.

[fixture: railroad/semicolons/ir-style-call-not-broken] [fixture:
railroad/semicolons/ebnf-leading-c] [fixture:
railroad/semicolons/ebnf-style-group-close]

The gaps and the joins read a rule with what is printed on its line. Where EBNF
prints `::=` as `=` (see [Assignment](#assignment)), the two `:` of `::=` do not
count. So `style::='x', 'z> #';` is printed `style = "x" 'z> #';`, and the two
lines `style::='z#',` and `'y';` are printed as one line, `style = 'z#' "y";`.

[fixture: railroad/semicolons/ebnf-assignment-gap] [fixture:
railroad/semicolons/ebnf-comma-gap] [fixture:
railroad/semicolons/ebnf-style-in-comment] [fixture:
railroad/semicolons/ebnf-join-after-assignment] [fixture:
railroad/semicolons/ebnf-join-after-directive]

A rule that is printed on a [line of its own](#statements-one-per-line) is read
apart from the rule before it. In `r='style:';s='z #';` the `:` and the `#` then
stand on different lines, so the second rule is printed with ordinary spaces as
`s = 'z #';`. The comments before a rule move to its line with it, also where a
directive stands between them and the rule, and are read there: in
`a='x';(*style*)b=':' , 'z #';` the second line holds `style`, a `:`, and a `#`,
so whitespace stays between them where the comma is left out, and the line is
printed `(*style*) b = ":" 'z #';`.

[fixture: railroad/semicolons/ebnf-style-in-string] [fixture:
railroad/semicolons/ebnf-split-rules] [fixture:
railroad/semicolons/ir-split-rules] [fixture:
railroad/semicolons/peg-split-rules] [fixture:
railroad/semicolons/ebnf-comment-before-split-rule] [fixture:
railroad/semicolons/ebnf-comment-and-directive-before-split-rule]

Where joining would change which `;` is ignored, the rules that hold a line
break which has to part the line keep their line breaks, and the other rules are
joined. So `a=`, `"style";%%{!}%% b=`, and `":#";` are printed as
`a = "style";%%{!}%% b =` and `":#";`, and `style=`, `":#";%%{!}%% b=`, and `a;`
as `style =` and `":#";%%{!}%% b = a;`. All the line breaks of such a rule stay:
`style=`, `"x",`, and `":#";` are printed as `style =`, `"x",`, and `":#";`. A
`;` that was ignored and would be read is treated in the same way.

[fixture: railroad/semicolons/ebnf-join-reaches-next-rule-terminator] [fixture:
railroad/semicolons/ebnf-later-rule-keeps-break] [fixture:
railroad/semicolons/ir-later-rule-keeps-break] [fixture:
railroad/semicolons/ebnf-break-before-style-word-joins] [fixture:
railroad/semicolons/ebnf-only-parting-breaks-stay] [fixture:
railroad/semicolons/ebnf-rule-keeps-all-its-breaks] [fixture:
railroad/semicolons/ir-semicolon-read-again-keeps-break] [fixture:
railroad/semicolons/ebnf-kept-break-parts-mark-and-hash] [fixture:
railroad/semicolons/ir-kept-break-parts-mark-and-hash] [fixture:
railroad/semicolons/ebnf-comment-on-next-line] [fixture:
railroad/semicolons/ebnf-hidden-on-next-line] [fixture:
railroad/semicolons/ebnf-outer-choice-on-next-line] [fixture:
railroad/semicolons/ebnf-line-break-in-string] [fixture:
railroad/semicolons/ir-line-end-comment-before-call] [fixture:
railroad/semicolons/ir-directive-line-before-call] [fixture:
railroad/semicolons/ir-relayout-reaches-third-rule] [fixture:
railroad/semicolons/ir-relayout-reaches-third-rule-through-directive] [fixture:
railroad/semicolons/ir-relayout-keeps-string-semicolon] [fixture:
railroad/semicolons/ir-value-call-with-comment-in-stretch]

After spacing and line breaks are set, parse the printed text and compare its
reading with that of the written text. The `;` that the line rule ignores,
comments, the content of [native hidden directives](#hidden-forms), the kind of
a quote, and `::=` against `=` are not compared. Compare text with its ordinary
spacing, and the block and colon forms of a description by their accessible
text. If the printed text does not parse or reads differently, keep the rules
and the [description blocks' opening gaps](#description-blocks) as written that
stand on lines that hold `style` or `classDef`, later a `:`, later a `#`, and
later a `;`: only there can the line rule ignore a `;`. Then take these rules
and gaps in tree order and print each one where the text still reads as written
with it printed. After one that is printed, try the next two together, then
four, and so on, and go back to a single one where the text would read
differently. For example, `style=sequence(terminal("v"),terminal("w"));/*:#*/;`
is printed `style=sequence(terminal("v"),terminal("w")); /*:#*/;`, since with
`);` on a line of its own mermaid.js would read the last `;` and reject the
diagram. A `::=` is [shortened](#assignment) by the same comparison: where the
text without the colons reads differently, keep the `::=` of the lines with such
a `;`, then shorten these lines in the same order.

[fixture: railroad/semicolons/ir-call-after-shortened-description] [fixture:
railroad/semicolons/ir-kept-rule-before-printed-rules] [fixture:
railroad/description-blocks/block-trailing-semicolon] [fixture:
railroad/semicolons/block-ignored-semicolon-line-converted] [fixture:
railroad/semicolons/word-line-text-runs-collapsed] [fixture:
railroad/semicolons/text-runs-collapsed-on-a-line-with-hash] [fixture:
railroad/semicolons/rules-with-respelled-quotes-spaced] [fixture:
railroad/semicolons/description-gap-with-respelled-quotes]

[fixture: railroad/semicolons/ir-kept-rule-after-comment-line-break] [fixture:
railroad/semicolons/ir-call-on-one-line-for-trailing-comment] [fixture:
railroad/semicolons/ir-choice-keeps-trailing-semicolon-ignored] [fixture:
railroad/semicolons/ir-call-comment-gap-kept] [fixture:
railroad/semicolons/ir-gap-kept-before-value-comment] [fixture:
railroad/semicolons/ebnf-removed-gap-keeps-break] [fixture:
railroad/semicolons/ebnf-removed-gap-before-directive-keeps-break] [fixture:
railroad/semicolons/ebnf-removed-gap-before-other-rule-keeps-break] [fixture:
railroad/semicolons/peg-removed-gap-keeps-break] [fixture:
railroad/semicolons/abnf-removed-gap-keeps-comment-mark]

Where every printed line reads as the written lines do, the printed form stays,
with its joins and its calls in argument lines.

[fixture: railroad/semicolons/ebnf-sequence-joins-with-space] [fixture:
railroad/semicolons/ebnf-space-inside-removed-directive] [fixture:
railroad/semicolons/ebnf-directive-before-shortened-assignment] [fixture:
railroad/semicolons/ir-comment-before-argument] [fixture:
railroad/semicolons/ir-comment-after-argument] [fixture:
railroad/semicolons/ir-comment-before-comma] [fixture:
railroad/semicolons/ir-comment-after-comma] [fixture:
railroad/semicolons/ir-comment-after-call-name] [fixture:
railroad/semicolons/ir-space-added-after-value-comment] [fixture:
railroad/semicolons/ir-nested-call-opening-break] [fixture:
railroad/semicolons/ir-nested-call-closing-break] [fixture:
railroad/semicolons/ir-nested-call-semicolon-in-value] [fixture:
railroad/semicolons/ir-hidden-before-value] [fixture:
railroad/semicolons/ir-directive-after-value] [fixture:
railroad/semicolons/ir-broken-call-with-semicolon-in-value] [fixture:
railroad/semicolons/ir-broken-call-with-semicolon-in-value-one-line] [fixture:
railroad/semicolons/ir-broken-call-with-comment-semicolon-before-stretch]
[fixture: railroad/semicolons/ir-broken-call-before-value-with-mark-and-hash]

When deciding which lines to join, include `;` in comments. The comparison of
the read tokens covers a `;` that splits a mark of a comment or of a directive:
ignoring it can open or close a comment or a directive. In `%%{!:#};%%`,
ignoring the `;` closes the directive, and if the call breaks across lines and
mermaid.js reads the `;`, the directive can take in a following rule up to the
next `}%%`. A `;` whose reading changes nothing does not keep a rule.

[fixture: railroad/semicolons/ir-line-comment-semicolon-read-alike] [fixture:
railroad/semicolons/ir-hidden-directive-semicolon-read-alike] [fixture:
railroad/semicolons/ebnf-comment-semicolon-read-alike]

[fixture: railroad/semicolons/ir-comment-opener-needs-ignored-semicolon]
[fixture: railroad/semicolons/ebnf-colons-keep-comment-opened] [fixture:
railroad/semicolons/ir-comment-opens-directive-by-ignored-semicolon] [fixture:
railroad/semicolons/ir-comment-closes-directive-by-ignored-semicolon] [fixture:
railroad/semicolons/abnf-removed-gap-keeps-comment-mark] [fixture:
railroad/semicolons/ir-comment-closer-needs-ignored-semicolon] [fixture:
railroad/semicolons/ebnf-colons-keep-comment-closed] [fixture:
railroad/semicolons/ir-closer-across-directive] [fixture:
railroad/semicolons/ir-comment-closer-kept-where-call-would-break] [fixture:
railroad/semicolons/ir-comment-closed-by-two-removed-semicolons] [fixture:
railroad/semicolons/ir-comment-opener-inside-open-comment] [fixture:
railroad/semicolons/ir-comment-semicolon-before-unused-closer] [fixture:
railroad/semicolons/ir-directive-closer-in-block-comment] [fixture:
railroad/semicolons/ir-earlier-comment-closed-by-ignored-semicolon] [fixture:
railroad/semicolons/ir-after-directive-closer-in-block-comment] [fixture:
railroad/semicolons/ir-closer-before-space] [fixture:
railroad/semicolons/ir-closer-before-letter] [fixture:
railroad/semicolons/ir-closer-at-end] [fixture:
railroad/semicolons/ir-comment-parted-by-comment-line] [fixture:
railroad/semicolons/ir-cut-comment-closed-by-ignored-semicolon] [fixture:
railroad/semicolons/ebnf-colons-kept-before-semicolon-after-cut-comment]
[fixture: railroad/semicolons/ir-comment-semicolon-split-at-line-of-comment]
[fixture: railroad/semicolons/ir-call-after-multiline-comment] [fixture:
railroad/semicolons/ir-comment-semicolon-before-written-rule] [fixture:
railroad/semicolons/ir-comment-semicolon-keeps-call-broken] [fixture:
railroad/semicolons/ir-semicolon-after-line-comment] [fixture:
railroad/semicolons/ir-hidden-directive-semicolon-allows-join] [fixture:
railroad/semicolons/ir-hidden-directive-closed-by-ignored-semicolon]

In the example below, `};%%` keeps the first call on one line. The second call
has a `;` that is read otherwise too, but the text reads as written with it
broken, so it breaks into argument lines. Likewise, after
`style::="x#";%%{!x};%%`, `classDef::="y#";(*;*)` is printed
`classDef = "y#"; (*;*)`.

[fixture: railroad/semicolons/ir-call-after-unrelated-directive] [fixture:
railroad/semicolons/ebnf-assignment-after-unrelated-directive]

Input (escaped):
`"railroad-beta\nstyle=optional(terminal(\"x\")); %%{!:#};%%\nclassDef=optional(terminal(\"y\"));%% :#;\n"`.

Output
([semicolons/ir-call-after-unrelated-directive-output.mmd](../tests/fixtures/railroad/semicolons/ir-call-after-unrelated-directive-output.mmd)):

```mmd
railroad-beta
  style=optional(terminal("x")); %%{!:#};%%
  classDef = optional(
    terminal("y")
  ); %% :#;
```

Where a [hidden form](#hidden-boundaries) keeps a line together, the form and
the rule after it are read as one line.

[fixture: railroad/semicolons/abnf-comment-marker-leading-hidden]

[fixture: railroad/semicolons/native-terminal-value] [fixture:
railroad/semicolons/ir-word-unclosed-directive-lines] [fixture:
railroad/semicolons/ebnf-word-unclosed-directive-lines] [fixture:
railroad/semicolons/abnf-word-unclosed-directive-lines] [fixture:
railroad/semicolons/peg-word-unclosed-directive-lines] [test:
railroad/semicolons/ir-style-comment-before-ls] [test:
railroad/semicolons/ir-style-comment-after-ls] [test:
railroad/semicolons/ir-style-comment-both-ls] [test:
railroad/semicolons/ir-classdef-comment-before-ps] [test:
railroad/semicolons/ir-classdef-comment-after-ps] [test:
railroad/semicolons/ir-classdef-comment-both-ps] [test:
railroad/semicolons/ebnf-style-comment-before-ls] [test:
railroad/semicolons/ebnf-style-comment-after-ls] [test:
railroad/semicolons/ebnf-style-comment-both-ls] [test:
railroad/semicolons/ebnf-classdef-comment-before-ps] [test:
railroad/semicolons/ebnf-classdef-comment-after-ps] [test:
railroad/semicolons/ebnf-classdef-comment-both-ps] [test:
railroad/semicolons/abnf-style-comment-before-ls] [test:
railroad/semicolons/abnf-style-comment-after-ls] [test:
railroad/semicolons/abnf-style-comment-both-ls] [test:
railroad/semicolons/abnf-classdef-comment-before-ps] [test:
railroad/semicolons/abnf-classdef-comment-after-ps] [test:
railroad/semicolons/abnf-classdef-comment-both-ps] [test:
railroad/semicolons/peg-style-comment-before-ls] [test:
railroad/semicolons/peg-style-comment-after-ls] [test:
railroad/semicolons/peg-style-comment-both-ls] [test:
railroad/semicolons/peg-classdef-comment-before-ps] [test:
railroad/semicolons/peg-classdef-comment-after-ps] [test:
railroad/semicolons/peg-classdef-comment-both-ps]

[fixture: railroad/semicolons/ir-word-after-leading-directive] [fixture:
railroad/semicolons/abnf-comment-marker-spaced]

[fixture: railroad/semicolons/abnf-comment-marker-multiline]

[fixture: railroad/semicolons/abnf-comment-marker-classdef]

[fixture: railroad/semicolons/abnf-comment-marker-repeat]

[fixture: railroad/semicolons/abnf-comment-marker-sequence]

[fixture: railroad/semicolons/ir-word-multiple-statements]

[fixture: railroad/semicolons/ebnf-word-multiple-statements]

[fixture: railroad/semicolons/abnf-word-multiple-statements]

[fixture: railroad/semicolons/peg-word-multiple-statements]

[fixture: railroad/semicolons/ir-word-quoted]

[fixture: railroad/semicolons/ebnf-word-quoted]

[fixture: railroad/semicolons/abnf-word-quoted]

[fixture: railroad/semicolons/peg-word-quoted]

[fixture: railroad/semicolons/ir-word-rule-name]

[fixture: railroad/semicolons/ebnf-word-rule-name]

[fixture: railroad/semicolons/abnf-word-rule-name]

[fixture: railroad/semicolons/peg-word-rule-name]

[fixture: railroad/semicolons/ir-word-comment-line]

[fixture: railroad/semicolons/ebnf-word-comment-line]

[fixture: railroad/semicolons/abnf-word-comment-line]

[fixture: railroad/semicolons/peg-word-comment-line]

[fixture: railroad/semicolons/ir-word-directive-lines]

[fixture: railroad/semicolons/ebnf-word-directive-lines]

[fixture: railroad/semicolons/abnf-word-directive-lines]

[fixture: railroad/semicolons/peg-word-directive-lines]

[fixture: railroad/semicolons/ir-word-neighbor-boundaries]

[fixture: railroad/semicolons/ebnf-word-neighbor-boundaries]

[fixture: railroad/semicolons/abnf-word-neighbor-boundaries]

[fixture: railroad/semicolons/peg-word-neighbor-boundaries]

[fixture: railroad/semicolons/ir-word-middle-line]

[fixture: railroad/semicolons/ebnf-word-middle-line]

[fixture: railroad/semicolons/abnf-word-middle-line]

[fixture: railroad/semicolons/peg-word-middle-line]

[fixture: railroad/semicolons/abnf-comment-marker-value]

[fixture: railroad/semicolons/abnf-comment-content]

[fixture: railroad/semicolons/abnf-numval]

[fixture: railroad/semicolons/abnf-protected]

[fixture: railroad/semicolons/ebnf-protected]

[fixture: railroad/semicolons/ebnf-special-last-line]

[fixture: railroad/semicolons/ir-protected]

[fixture: railroad/semicolons/ir-value-last-line]

[fixture: railroad/semicolons/peg-protected]

[fixture: railroad/semicolons/peg-value-last-line]

[fixture: railroad/semicolons/abnf-protected-multiline-indent]

[fixture: railroad/semicolons/abnf-protected-rule-indent]

[fixture: railroad/semicolons/abnf-protected-title-indent]

[fixture: railroad/semicolons/abnf-style-group-close]

[fixture: railroad/semicolons/abnf-style-group-newline]

[fixture: railroad/semicolons/ebnf-protected-multiline-indent]

[fixture: railroad/semicolons/ebnf-protected-rule-indent]

[fixture: railroad/semicolons/ebnf-protected-title-indent]

[fixture: railroad/semicolons/ebnf-style-comma]

[fixture: railroad/semicolons/ebnf-style-group-close]

[fixture: railroad/semicolons/ebnf-style-group-newline]

[fixture: railroad/semicolons/ebnf-style-postfix]

[fixture: railroad/semicolons/ebnf-style-postfix-newline]

[fixture: railroad/semicolons/ir-classdef-directive]

[fixture: railroad/semicolons/ir-protected-multiline-indent]

[fixture: railroad/semicolons/ir-protected-rule-indent]

[fixture: railroad/semicolons/ir-protected-title-indent]

[fixture: railroad/semicolons/ir-style-call-close]

[fixture: railroad/semicolons/ir-style-call-newline]

[fixture: railroad/semicolons/ir-style-comma]

[fixture: railroad/semicolons/ir-style-comma-newline]

[fixture: railroad/semicolons/ir-style-comment]

[fixture: railroad/semicolons/peg-protected-multiline-indent]

[fixture: railroad/semicolons/peg-protected-rule-indent]

[fixture: railroad/semicolons/peg-protected-title-indent]

[fixture: railroad/semicolons/peg-style-group-close]

[fixture: railroad/semicolons/peg-style-group-newline]

[test: railroad/semicolons/ir-style-tab]

[fixture: railroad/semicolons/ir-after-rule]

[fixture: railroad/semicolons/ebnf-after-rule-name]

[fixture: railroad/semicolons/peg-after-rule-name]

[fixture: railroad/semicolons/ir-after-description]

[fixture: railroad/semicolons/ebnf-header-after-description]

[fixture: railroad/semicolons/ir-after-rule-colon]

[fixture: railroad/semicolons/abnf-after-rule-line]

[fixture: railroad/semicolons/ebnf-after-description]

[fixture: railroad/semicolons/abnf-after-description]

[fixture: railroad/semicolons/peg-after-description]

[fixture: railroad/semicolons/ir-header-after-description]

[fixture: railroad/semicolons/abnf-header-after-description]

[fixture: railroad/semicolons/peg-header-after-description]

[fixture: railroad/semicolons/ir-after-title]

[fixture: railroad/semicolons/ebnf-after-title]

[fixture: railroad/semicolons/abnf-after-title]

[fixture: railroad/semicolons/peg-after-title]

[fixture: railroad/semicolons/ir-after-access-title]

[fixture: railroad/semicolons/ebnf-after-access-title]

[fixture: railroad/semicolons/abnf-after-access-title]

[fixture: railroad/semicolons/peg-after-access-title]

[fixture: railroad/semicolons/ir-after-access-description]

[fixture: railroad/semicolons/ebnf-after-access-description]

[fixture: railroad/semicolons/abnf-after-access-description]

[fixture: railroad/semicolons/peg-after-access-description]

[fixture: railroad/semicolons/ir-description-hidden]

[fixture: railroad/semicolons/ebnf-kept-description-hidden]

[fixture: railroad/semicolons/abnf-kept-description-hidden]

[fixture: railroad/semicolons/peg-kept-description-hidden]

[fixture: railroad/semicolons/ir-kept-rule-hidden]

[fixture: railroad/semicolons/ebnf-kept-rule-hidden]

[fixture: railroad/semicolons/peg-kept-rule-hidden]

[fixture: railroad/semicolons/ir-comment-after-moved-rule]

[fixture: railroad/semicolons/ebnf-comment-after-moved-rule]

[fixture: railroad/semicolons/abnf-hidden-after-moved-rule]

[fixture: railroad/semicolons/peg-hidden-after-moved-rule]

[fixture: railroad/semicolons/ir-trailing-comment]

[fixture: railroad/semicolons/ebnf-trailing-comment]

[fixture: railroad/semicolons/abnf-following-comment-line]

[fixture: railroad/semicolons/peg-trailing-comment]

[fixture: railroad/semicolons/ir-removed-directive-word]

[fixture: railroad/semicolons/ebnf-removed-directive-word]

[fixture: railroad/semicolons/abnf-removed-directive-word]

[fixture: railroad/semicolons/peg-removed-directive-word]

[fixture: railroad/semicolons/ir-directive-split-style]

[fixture: railroad/semicolons/ebnf-directive-split-style]

[fixture: railroad/semicolons/abnf-directive-split-style]

[fixture: railroad/semicolons/peg-directive-split-style]

[fixture: railroad/semicolons/ir-terminator-after-hash]

[fixture: railroad/semicolons/ebnf-terminator-after-hash]

[fixture: railroad/semicolons/abnf-terminator-after-hash]

[fixture: railroad/semicolons/peg-terminator-after-hash]

[fixture: railroad/semicolons/ir-assignment-after-word]

[fixture: railroad/semicolons/ebnf-assignment-after-word]

[fixture: railroad/semicolons/abnf-assignment-after-word]

[fixture: railroad/semicolons/peg-assignment-after-word]

[fixture: railroad/semicolons/ir-leading-c]

[fixture: railroad/semicolons/ebnf-leading-iso]

[fixture: railroad/semicolons/ebnf-leading-c]

[fixture: railroad/semicolons/abnf-leading-hidden]

[fixture: railroad/semicolons/peg-leading-hidden]

[fixture: railroad/semicolons/ir-leading-multiline-c]

[fixture: railroad/semicolons/ir-header-leading-c]

[fixture: railroad/semicolons/ir-leading-directive-c]

[fixture: railroad/semicolons/ir-leading-hidden-classdef]

[fixture: railroad/semicolons/ebnf-leading-hidden-classdef]

[fixture: railroad/semicolons/ebnf-leading-directive-c]

[fixture: railroad/semicolons/ebnf-leading-directive-iso]

[fixture: railroad/semicolons/abnf-leading-directive-hidden]

[fixture: railroad/semicolons/peg-leading-directive-hidden]

[fixture: railroad/semicolons/ebnf-leading-multiline-c]

[fixture: railroad/semicolons/ebnf-leading-multiline-iso]

[fixture: railroad/semicolons/ebnf-header-leading-c]

[fixture: railroad/semicolons/ebnf-header-leading-iso]

[fixture: railroad/semicolons/abnf-header-leading-hidden-classdef]

[fixture: railroad/semicolons/peg-header-leading-hidden-classdef]

Input (escaped):
`"railroad-beta\n accDescr { style:#x } r = sequence(terminal(\"a;b\"),terminal(\"tail\"));;"`.

Output
([semicolons/ir-protected-output.mmd](../tests/fixtures/railroad/semicolons/ir-protected-output.mmd)):

```mmd
railroad-beta
  accDescr { style:#x } r = sequence(terminal("a;b"),terminal("tail"));;
```

Input (escaped):
`"railroad-ebnf-beta\n accDescr { style:#x } r = \"a;b\", \"tail\";;"`.

Output
([semicolons/ebnf-protected-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-protected-output.mmd)):

```mmd
railroad-ebnf-beta
  accDescr { style:#x } r = "a;b", "tail";;
```

Input (escaped):
`"railroad-abnf-beta\n r=\"first\" ; content; protected\n \"last\";\n"`.

Output
([semicolons/abnf-comment-content-output.mmd](../tests/fixtures/railroad/semicolons/abnf-comment-content-output.mmd)):

```mmd
railroad-abnf-beta
  r="first" ; content; protected
    "last";
```

Input (escaped):
`"railroad-peg-beta\n accDescr { style:#x } r <- \"a;b\" \"tail\";;"`.

Output
([semicolons/peg-protected-output.mmd](../tests/fixtures/railroad/semicolons/peg-protected-output.mmd)):

```mmd
railroad-peg-beta
  accDescr { style:#x } r <- "a;b" "tail";;
```

Input (escaped): `"railroad-beta\nstyle=terminal(\":\" )/*#*/;"`.

Output
([semicolons/ir-style-call-close-output.mmd](../tests/fixtures/railroad/semicolons/ir-style-call-close-output.mmd)):

```mmd
railroad-beta
  style = terminal(":" )/*#*/;
```

Input (escaped): `"railroad-abnf-beta\nstyle=(\":\"\n)%%{!#}%% ;"`.

Output
([semicolons/abnf-style-group-newline-output.mmd](../tests/fixtures/railroad/semicolons/abnf-style-group-newline-output.mmd)):

```mmd
railroad-abnf-beta
  style = (":"
  )%%{!#}%% ;
```

Input (escaped): `"railroad-beta\n   r=terminal(\"a;b\");"`.

Output
([semicolons/ir-protected-rule-indent-output.mmd](../tests/fixtures/railroad/semicolons/ir-protected-rule-indent-output.mmd)):

```mmd
railroad-beta
  r = terminal("a;b");
```

Input (escaped): `"railroad-beta\n   r=terminal(\n \"a;b\"\n);"`.

Output
([semicolons/ir-protected-multiline-indent-output.mmd](../tests/fixtures/railroad/semicolons/ir-protected-multiline-indent-output.mmd)):

```mmd
railroad-beta
  r = terminal("a;b");
```

Input (escaped): `"railroad-beta\n/*style*/r=terminal(\":\"\n)/*#*/;"`.

Output
([semicolons/ir-leading-c-output.mmd](../tests/fixtures/railroad/semicolons/ir-leading-c-output.mmd)):

```mmd
railroad-beta
  /*style*/ r = terminal(":") /*#*/;
```

Input (escaped): `"railroad-ebnf-beta\n(*style*)r=(\":\"\n)(*#*);"`.

Output
([semicolons/ebnf-leading-iso-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-leading-iso-output.mmd)):

```mmd
railroad-ebnf-beta
  (*style*) r = ":" (*#*);
```

Input (escaped): `"railroad-abnf-beta\n%%{!style}%% r=(\":\"\n)%%{!#}%% ;"`.

Output
([semicolons/abnf-leading-hidden-output.mmd](../tests/fixtures/railroad/semicolons/abnf-leading-hidden-output.mmd)):

```mmd
railroad-abnf-beta
  %%{!style}%% r = (":"
  )%%{!#}%% ;
```

Input (escaped): `"railroad-peg-beta\n%%{!style}%% r<-(\":\"\n)%%{!#}%% ;"`.

Output
([semicolons/peg-leading-hidden-output.mmd](../tests/fixtures/railroad/semicolons/peg-leading-hidden-output.mmd)):

```mmd
railroad-peg-beta
  %%{!style}%% r <- (":"
  )%%{!#}%% ;
```

Input (escaped): `"railroad-beta\n/*x\nstyle*/r=terminal(\":\"\n)/*#*/;"`.

Output
([semicolons/ir-leading-multiline-c-output.mmd](../tests/fixtures/railroad/semicolons/ir-leading-multiline-c-output.mmd)):

```mmd
railroad-beta
  /*x
style*/ r = terminal(":") /*#*/;
```

Input (escaped): `"railroad-beta /*style*/r=terminal(\":\"\n)/*#*/;"`.

Output
([semicolons/ir-header-leading-c-output.mmd](../tests/fixtures/railroad/semicolons/ir-header-leading-c-output.mmd)):

```mmd
railroad-beta
  /*style*/ r = terminal(":") /*#*/;
```

Input (escaped):
`"railroad-beta\na=terminal(\"style\");b=terminal(\":\"\n)/*#*/;"`.

Output
([semicolons/ir-after-rule-output.mmd](../tests/fixtures/railroad/semicolons/ir-after-rule-output.mmd)):

```mmd
railroad-beta
  a = terminal("style");
  b = terminal(":") /*#*/;
```

Input (escaped): `"railroad-ebnf-beta\naccDescr{style} b=(\":\"\n)/*#*/;"`.

Output
([semicolons/ebnf-after-description-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-after-description-output.mmd)):

```mmd
railroad-ebnf-beta
  accDescr: style
  b = ":" /*#*/;
```

Input (escaped): `"railroad-abnf-beta\naccDescr{style} b=(\":\"\n)%%{!#}%% ;"`.

Output
([semicolons/abnf-after-description-output.mmd](../tests/fixtures/railroad/semicolons/abnf-after-description-output.mmd)):

```mmd
railroad-abnf-beta
  accDescr: style
  b = ":" %%{!#}%% ;
```

Input (escaped): `"railroad-peg-beta\nstyle<-\"a\";b<-(\":\"\n)%%{!#}%% ;"`.

Output
([semicolons/peg-after-rule-name-output.mmd](../tests/fixtures/railroad/semicolons/peg-after-rule-name-output.mmd)):

```mmd
railroad-peg-beta
  style <- "a";
  b <- ":" %%{!#}%% ;
```

Input (escaped):
`"railroad-beta\naccDescr{style} %%{!keep}%% b=terminal(\":\"\n)/*#*/;"`.

Output
([semicolons/ir-description-hidden-output.mmd](../tests/fixtures/railroad/semicolons/ir-description-hidden-output.mmd)):

```mmd
railroad-beta
  accDescr: style
  %%{!keep}%%
  b = terminal(":") /*#*/;
```

Input (escaped): `"railroad-ebnf-beta\na=\"x\";(*classDef*) b=(\":\"\n)(*#*);"`.

Output
([semicolons/ebnf-comment-after-moved-rule-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-comment-after-moved-rule-output.mmd)):

```mmd
railroad-ebnf-beta
  a = "x";
  (*classDef*) b = ":" (*#*);
```

Input (escaped): `"railroad-abnf-beta\n%%{style}%% b=(\":\"\n)%%{!#}%% ;"`.

Output
([semicolons/abnf-removed-directive-word-output.mmd](../tests/fixtures/railroad/semicolons/abnf-removed-directive-word-output.mmd)):

```mmd
railroad-abnf-beta
  %%{style}%% b = ":" %%{!#}%% ;
```

Input (escaped): `"railroad-peg-beta\nr<-(\"sty%%{wrap}%%le:\"\n)%%{!#}%% ;"`.

Output
([semicolons/peg-directive-split-style-output.mmd](../tests/fixtures/railroad/semicolons/peg-directive-split-style-output.mmd)):

```mmd
railroad-peg-beta
  r <- ("sty%%{wrap}%%le:"
  )%%{!#}%% ;
```

Input (escaped): `"railroad-ebnf-beta\nr=?style:#?\n;"`.

Output
([semicolons/ebnf-terminator-after-hash-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-terminator-after-hash-output.mmd)):

```mmd
railroad-ebnf-beta
  r = ?style:#?
  ;
```

Input (escaped): `"railroad-beta\nstyle\n=terminal(\":#\");"`.

Output
([semicolons/ir-assignment-after-word-output.mmd](../tests/fixtures/railroad/semicolons/ir-assignment-after-word-output.mmd)):

```mmd
railroad-beta
  style
    = terminal(":#");
```

Input (escaped): `"railroad-abnf-beta\nstyle=(\":\" )%%{!#}%% ; c\n;"`.

Output
([semicolons/abnf-comment-marker-spaced-output.mmd](../tests/fixtures/railroad/semicolons/abnf-comment-marker-spaced-output.mmd)):

```mmd
railroad-abnf-beta
  style = ":" %%{!#}%% ; c
    ;
```

Input (escaped): `"railroad-abnf-beta\nstyle=(\":\"\n)%%{!#}%% ; c\n;"`.

Output
([semicolons/abnf-comment-marker-multiline-output.mmd](../tests/fixtures/railroad/semicolons/abnf-comment-marker-multiline-output.mmd)):

```mmd
railroad-abnf-beta
  style = (":"
  )%%{!#}%% ; c
    ;
```

Input (escaped):
`"railroad-beta\n  a=terminal( \"x\" );style=terminal( \"y\" );b=terminal( \"z\" );"`.

Output
([semicolons/ir-word-multiple-statements-output.mmd](../tests/fixtures/railroad/semicolons/ir-word-multiple-statements-output.mmd)):

```mmd
railroad-beta
  a = terminal("x");
  style = terminal("y");
  b = terminal("z");
```

Input (escaped): `"railroad-abnf-beta\n  accDescr{note} style=( \"x\" );"`.

Output
([semicolons/abnf-word-multiple-statements-output.mmd](../tests/fixtures/railroad/semicolons/abnf-word-multiple-statements-output.mmd)):

```mmd
railroad-abnf-beta
  accDescr: note
  style = "x";
```

Input (escaped): `"railroad-peg-beta\n r<-( \"style\" );"`.

Output
([semicolons/peg-word-quoted-output.mmd](../tests/fixtures/railroad/semicolons/peg-word-quoted-output.mmd)):

```mmd
railroad-peg-beta
  r <- "style";
```

Input (escaped): `"railroad-ebnf-beta\n myclassDef=( \"x\" );"`.

Output
([semicolons/ebnf-word-rule-name-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-word-rule-name-output.mmd)):

```mmd
railroad-ebnf-beta
  myclassDef = "x";
```

Input (escaped):
`"railroad-beta\n   /*style*/  /*kept*/\nr=terminal( \"x\" );"`.

Output
([semicolons/ir-word-comment-line-output.mmd](../tests/fixtures/railroad/semicolons/ir-word-comment-line-output.mmd)):

```mmd
railroad-beta
  /*style*/ /*kept*/
  r = terminal("x");
```

Input (escaped): `"railroad-ebnf-beta\nr=( \"class%%{init:\n{}}%%Def\" );"`.

Output
([semicolons/ebnf-word-directive-lines-output.mmd](../tests/fixtures/railroad/semicolons/ebnf-word-directive-lines-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "class%%{init:
{}}%%Def";
```

Input (escaped):
`"railroad-abnf-beta\na=(\n\"x\"\n);\nstyle=( \"y\" );\nb=(\n\"z\"\n);"`.

Output
([semicolons/abnf-word-neighbor-boundaries-output.mmd](../tests/fixtures/railroad/semicolons/abnf-word-neighbor-boundaries-output.mmd)):

```mmd
railroad-abnf-beta
  a = "x";
  style = "y";
  b = "z";
```

Input (escaped): `"railroad-peg-beta\nr<-(\n\"classDef\"\n\"x\"\n);"`.

Output
([semicolons/peg-word-middle-line-output.mmd](../tests/fixtures/railroad/semicolons/peg-word-middle-line-output.mmd)):

```mmd
railroad-peg-beta
  r <- ("classDef" "x");
```

### Blank lines

Collapse ordinary blank runs to at most one and remove blanks at document/body
edges. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these
blank lines: Prettier keeps at most one blank line between statements and
removes blank lines at the edges of a block and of the text. Empty ordinary
whitespace-only lines and remove harmless ASCII padding at headers or completed
structures. Prettier prints blank lines empty and removes spaces and tabs at the
end of a line, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
prints ordinary lines of spaces and tabs only empty and removes harmless ASCII
padding after headers and completed structures. Values, comment tails,
directive/hidden contents, necessary closer padding, prefixes and protected
segments retain their own rules. ABNF space after an apparent terminator is not
assumed harmless: its AST can instead contain a comment.

[fixture: railroad/blank-lines/abnf-collapse]

[fixture: railroad/blank-lines/ebnf-collapse]

[fixture: railroad/blank-lines/ir-collapse]

[fixture: railroad/blank-lines/peg-collapse]

Input (escaped):
`"\nrailroad-beta \t\n\n\nr=terminal(\"blank\"); \t\n\n \t\ns=terminal(\"tail\");\n\n"`.

Output
([blank-lines/ir-collapse-output.mmd](../tests/fixtures/railroad/blank-lines/ir-collapse-output.mmd)):

```mmd
railroad-beta
  r = terminal("blank");

  s = terminal("tail");
```

Input (escaped):
`"\nrailroad-ebnf-beta \t\n\n\nr=\"blank\"; \t\n\n\ns=\"tail\";\n\n"`.

Output
([blank-lines/ebnf-collapse-output.mmd](../tests/fixtures/railroad/blank-lines/ebnf-collapse-output.mmd)):

```mmd
railroad-ebnf-beta
  r = "blank";

  s = "tail";
```

Input (escaped):
`"\nrailroad-abnf-beta \t\n\n\nr=\"blank\";\n\n \t\ns=\"tail\";\n\n"`.

Output
([blank-lines/abnf-collapse-output.mmd](../tests/fixtures/railroad/blank-lines/abnf-collapse-output.mmd)):

```mmd
railroad-abnf-beta
  r = "blank";

  s = "tail";
```

Input (escaped):
`"\nrailroad-peg-beta \t\n\n\nr<-\"blank\"; \t\n\n\ns<-\"tail\";\n\n"`.

Output
([blank-lines/peg-collapse-output.mmd](../tests/fixtures/railroad/blank-lines/peg-collapse-output.mmd)):

```mmd
railroad-peg-beta
  r <- "blank";

  s <- "tail";
```

### Frontmatter yaml

Only safe real leading frontmatter uses the shared guarded YAML formatter. It
chooses the YAML that Prettier prints while preserving embedded effects. The
`---` lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Malformed
YAML, HTML-quote hazards, fences that formatting would create in the body and
retained-prefix YAML stay written. A fence line that formatting would create and
an HTML-quote hazard stay written for the reasons under
[Frontmatter](./compatibility.md#frontmatter). The YAML that is formatted is
printed as Prettier prints YAML, with `key: value` for the colon of a key (rule
1). YAML nesting and block scalars use the shared positive minimum at tabWidth
zero. Native hidden YAML is opaque and never enters this path.

[fixture: railroad/frontmatter-yaml/abnf-padding]

[fixture: railroad/frontmatter-yaml/abnf-safe]

[fixture: railroad/frontmatter-yaml/abnf-zero]

[fixture: railroad/frontmatter-yaml/ebnf-indented]

[fixture: railroad/frontmatter-yaml/ebnf-safe]

[fixture: railroad/frontmatter-yaml/ebnf-zero]

[fixture: railroad/frontmatter-yaml/ir-html]

[fixture: railroad/frontmatter-yaml/ir-safe]

[fixture: railroad/frontmatter-yaml/ir-zero]

[fixture: railroad/frontmatter-yaml/peg-html]

[fixture: railroad/frontmatter-yaml/peg-safe]

[fixture: railroad/frontmatter-yaml/peg-zero]

[corpus fixture: railroad/ir-div-frontmatter-invalid]

[corpus fixture: railroad/ir-config-frontmatter-drawing]

[corpus fixture: railroad/ebnf-config-init-drawing]

[corpus fixture: railroad/abnf-config-frontmatter-drawing]

[corpus fixture: railroad/peg-config-init-drawing]

Input (escaped):
`"---\nconfig: {railroad: {fontSize: 19, compactMode: true}}\n---\nrailroad-beta\nr=terminal(\"yaml config\");"`.

Output
([frontmatter-yaml/ir-safe-output.mmd](../tests/fixtures/railroad/frontmatter-yaml/ir-safe-output.mmd)):

```mmd
---
config: { railroad: { fontSize: 19, compactMode: true } }
---
railroad-beta
  r = terminal("yaml config");
```

Input (escaped):
`"---\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-ebnf-beta\nr=\"yaml config\";"`.

Output
([frontmatter-yaml/ebnf-safe-output.mmd](../tests/fixtures/railroad/frontmatter-yaml/ebnf-safe-output.mmd)):

```mmd
---
config: { railroad: { fontSize: 19 } }
---
railroad-ebnf-beta
  r = "yaml config";
```

Input (escaped):
`"---\ntitle: |\n  First\n  Second\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-abnf-beta\nr=\"yaml config\";"`.

Output
([frontmatter-yaml/abnf-safe-output.mmd](../tests/fixtures/railroad/frontmatter-yaml/abnf-safe-output.mmd)):

```mmd
---
title: |
  First
  Second
config: { railroad: { fontSize: 19 } }
---
railroad-abnf-beta
  r = "yaml config";
```

Input (escaped):
`"---\nconfig: {railroad: {fontSize: 19}}\n---\nrailroad-peg-beta\nr<-\"yaml config\";"`.

Output
([frontmatter-yaml/peg-safe-output.mmd](../tests/fixtures/railroad/frontmatter-yaml/peg-safe-output.mmd)):

```mmd
---
config: { railroad: { fontSize: 19 } }
---
railroad-peg-beta
  r <- "yaml config";
```

### Line terminators and unicode

Follow the shared host policy: read physical CR/CRLF as LF and emit the
configured LF, CRLF or CR, even inside values, hidden text and frontmatter.
Leading BOM follows the host removal/restoration limit. LS/PS/NBSP/BOM are not
ordinary native gap whitespace; retain them where strings, special sequences or
native line comments own them. One inside such a text stays since
[a whitespace character inside a text](./printed-form.md#a-text-that-the-tree-holds-whole)
is printed as written. In strings, replacing NBSP with an ordinary space changes
the SVG, and replacing BOM changes the drawing. A U+2028 inside a string of a
rule of a railroad diagram stays as written: leaving it out changes the drawing,
and replacing it with a space changes the name of the text in the accessibility
tree, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Shared common-value edges still trim Notation whitespace. This follows native
lexical ownership rather than converting Unicode separators into structural
newlines. For a nonempty one-line accessibility value,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs after the key colon, and removes the spaces and tabs at the end
of the line, so the value loses its trailing padding.

[corpus fixture: railroad/ebnf-line-string-values] [corpus fixture:
railroad/ir-space-string-values] [test: railroad: a U+2028 inside a string of a
rule]

[test: railroad/line-terminators-and-unicode/ir-cr]

[test: railroad/line-terminators-and-unicode/ebnf-crlf]

[test: railroad/line-terminators-and-unicode/abnf-crlf]

[test: railroad/line-terminators-and-unicode/peg-cr]

[test: railroad/line-terminators-and-unicode/ir-content]

[test: railroad/line-terminators-and-unicode/ebnf-content]

[test: railroad/line-terminators-and-unicode/abnf-content]

[test: railroad/line-terminators-and-unicode/peg-content]

[test: railroad/line-terminators-and-unicode/ir-output-crlf]

[test: railroad/line-terminators-and-unicode/ebnf-output-cr]

[test: railroad/line-terminators-and-unicode/abnf-output-crlf]

[test: railroad/line-terminators-and-unicode/peg-output-cr]

[test: railroad/line-terminators-and-unicode/ir-leading-bom]

[test: railroad/line-terminators-and-unicode/ebnf-leading-bom]

[test: railroad/line-terminators-and-unicode/abnf-leading-bom]

[test: railroad/line-terminators-and-unicode/peg-leading-bom]

[test: railroad/line-terminators-and-unicode/ir-common-edges]

[test: railroad/line-terminators-and-unicode/ebnf-common-edges]

[test: railroad/line-terminators-and-unicode/abnf-common-edges]

[test: railroad/line-terminators-and-unicode/peg-common-edges]

Input (escaped): `"railroad-ebnf-beta\r\nr=? cr\r\n continuation ?;\r\n"`.

Output (escaped): `"railroad-ebnf-beta\n  r = ? cr\n continuation ?;\n"`.

### Source order

Keep source order and every occurrence: rules, alternatives, duplicate names,
forward/undefined references, repeated metadata and empty resets. Keep calls,
groups, repeats and complete predicate operands from the AST. Sorting the rules
changes the drawing; deleting an empty metadata reset changes the accessible
text.

[fixture: railroad/source-order/abnf-duplicates]

[fixture: railroad/source-order/ebnf-duplicates]

[fixture: railroad/source-order/ir-duplicates]

[fixture: railroad/source-order/peg-duplicates]

Input (escaped):
`"railroad-beta\naccTitle: old\naccTitle:\nz=nonterminal(\"later\");a=terminal(\"first\");a=terminal(\"second\");later=terminal(\"end\");"`.

Output
([source-order/ir-duplicates-output.mmd](../tests/fixtures/railroad/source-order/ir-duplicates-output.mmd)):

```mmd
railroad-beta
  accTitle: old
  accTitle:
  z = nonterminal("later");
  a = terminal("first");
  a = terminal("second");
  later = terminal("end");
```

Input (escaped):
`"railroad-ebnf-beta\naccDescr {old}\naccDescr {}\nz=later;a=\"first\";a=\"second\";later=\"end\";"`.

Output
([source-order/ebnf-duplicates-output.mmd](../tests/fixtures/railroad/source-order/ebnf-duplicates-output.mmd)):

```mmd
railroad-ebnf-beta
  accDescr: old
  accDescr {}
  z = later;
  a = "first";
  a = "second";
  later = "end";
```

Input (escaped):
`"railroad-abnf-beta\naccTitle: old\naccTitle:\nz=later;\na=\"first\";\na=\"second\";\nlater=\"end\";"`.

Output
([source-order/abnf-duplicates-output.mmd](../tests/fixtures/railroad/source-order/abnf-duplicates-output.mmd)):

```mmd
railroad-abnf-beta
  accTitle: old
  accTitle:
  z = later;
  a = "first";
  a = "second";
  later = "end";
```

Input (escaped):
`"railroad-peg-beta\naccDescr {old}\naccDescr {}\nz<-later;a<-\"first\";a<-\"second\";later<-\"end\";"`.

Output
([source-order/peg-duplicates-output.mmd](../tests/fixtures/railroad/source-order/peg-duplicates-output.mmd)):

```mmd
railroad-peg-beta
  accDescr: old
  accDescr {}
  z <- later;
  a <- "first";
  a <- "second";
  later <- "end";
```

### Final newline

Ordinary accepted bodies finish with one configured newline, including empty
bodies, rules, metadata, comments and closed hidden forms. This gives a
consistent file ending. Prettier ends ordinary JavaScript, CSS, YAML and
Markdown text with one line break and no trailing blank line, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives ordinary
railroad bodies the same ending. Necessary hidden padding and protected/prefix
endings retain the shared exceptions, and a directive that is not closed gains
the final line break too. Add no space after ABNF terminators.

[fixture: railroad/final-newline/abnf-empty]

[fixture: railroad/final-newline/abnf-rule]

[fixture: railroad/final-newline/ebnf-empty]

[fixture: railroad/final-newline/ebnf-rule]

[fixture: railroad/final-newline/ir-empty]

[fixture: railroad/final-newline/ir-rule]

[fixture: railroad/final-newline/peg-empty]

[fixture: railroad/final-newline/peg-rule]

[corpus fixture: railroad/ir-common-acctitle-eof]

[corpus fixture: railroad/ir-hidden-yaml-eof]

[corpus fixture: railroad/ebnf-hidden-yaml-eof]

[corpus fixture: railroad/abnf-hidden-yaml-eof]

[corpus fixture: railroad/peg-hidden-yaml-eof]

[corpus fixture: railroad/ir-tail-comment]

[corpus fixture: railroad/ebnf-tail-comment]

[corpus fixture: railroad/abnf-tail-percent-comment]

[corpus fixture: railroad/peg-tail-comment]

[corpus fixture: railroad/ir-tail-directive]

[corpus fixture: railroad/ebnf-tail-directive]

[corpus fixture: railroad/abnf-tail-directive]

[corpus fixture: railroad/peg-tail-directive]

Input (escaped): `"railroad-beta \t"`.

Output
([final-newline/ir-empty-output.mmd](../tests/fixtures/railroad/final-newline/ir-empty-output.mmd)):

```mmd
railroad-beta
```

Input (escaped): `"railroad-ebnf-beta \t"`.

Output
([final-newline/ebnf-empty-output.mmd](../tests/fixtures/railroad/final-newline/ebnf-empty-output.mmd)):

```mmd
railroad-ebnf-beta
```

Input (escaped): `"railroad-abnf-beta \t"`.

Output
([final-newline/abnf-empty-output.mmd](../tests/fixtures/railroad/final-newline/abnf-empty-output.mmd)):

```mmd
railroad-abnf-beta
```

Input (escaped): `"railroad-peg-beta \t"`.

Output
([final-newline/peg-empty-output.mmd](../tests/fixtures/railroad/final-newline/peg-empty-output.mmd)):

```mmd
railroad-peg-beta
```

### Specified readings

Follow the six existing divergences: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque, bare-percent-line-before-header and c4-keyword-anywhere.
Railroad has no acceptance-setting key to remove in opaque comparison. Empty
strings are values; empty calls reject. Raw rejection gives no raw Db: accepted
specified inputs use the recorded specified reading, written text and
idempotence checks. Standalone parse failures report syntax errors without
repaired output; Markdown declines embedding.

[corpus fixture: railroad/ir-div-directive-header]

[corpus fixture: railroad/ebnf-div-directive-assignment]

[corpus fixture: railroad/abnf-div-semicolon-repeat-number]

[corpus fixture: railroad/peg-div-semicolon-assignment]

[corpus fixture: railroad/ir-div-html-frontmatter-rule-accept]

[corpus fixture: railroad/ebnf-div-html-frontmatter-rule-reject]

[corpus fixture: railroad/abnf-div-html-frontmatter-acctitle]

[corpus fixture: railroad/peg-div-html-frontmatter-rule-reject]

[corpus fixture: railroad/ir-div-frontmatter-invalid]

[corpus fixture: railroad/ebnf-config-init-fontfamily-number]

[corpus fixture: railroad/abnf-config-frontmatter-fontfamily-number]

[corpus fixture: railroad/peg-config-init-fontfamily-number]

[corpus fixture: railroad/ir-bare-nbsp]

[corpus fixture: railroad/ebnf-bare-unicode]

[corpus fixture: railroad/abnf-bare-unicode]

[corpus fixture: railroad/peg-bare-unicode]

[corpus fixture: railroad/ir-c4-container-terminal]

[corpus fixture: railroad/ebnf-c4-component-special]

[corpus fixture: railroad/abnf-c4-dynamic-string]

[corpus fixture: railroad/peg-c4-deployment-predicate]

[corpus fixture: railroad/ir-db-empty-strings]

[corpus fixture: railroad/ebnf-db-empty-string]

[corpus fixture: railroad/abnf-db-empty-string]

[corpus fixture: railroad/peg-db-empty-string]

[corpus fixture: railroad/ir-error-empty-call]

[corpus fixture: railroad/ebnf-rhs-empty]

[corpus fixture: railroad/abnf-rhs-empty]

[corpus fixture: railroad/peg-rhs-empty]

[test: railroad/specified-readings/ir-bare-trivia]

[test: railroad/specified-readings/ebnf-bare-trivia]

[test: railroad/specified-readings/abnf-bare-trivia]

[test: railroad/specified-readings/peg-bare-trivia]

For example, `railroad-beta\nr=terminal()` is rejected and produces no repaired
output.

### Markdown fences

Apply the same rules to dedented payloads through the shared Markdown route. The
host supplies fence/list/quote columns and can trim padding on the final payload
line, including final hidden padding. Interior hidden boundaries remain
necessary, and a blank line after one is printed as
[Hidden boundaries](#hidden-boundaries) gives. Test the complete host output
separately from payload Db preservation so containers do not become railroad
indentation.

[test: railroad Markdown: ir-top-level]

[test: railroad Markdown: ir-wrapped-list]

[test: railroad Markdown: ir-wrapped-comment]

[test: railroad Markdown: ebnf-list]

[test: railroad Markdown: abnf-quote]

[test: railroad Markdown: peg-zero]

[test: railroad Markdown: ir-tabs]

[test: railroad Markdown: ebnf-hidden-gap]

[test: railroad Markdown: abnf-prefix]

[test: railroad Markdown: peg-frontmatter]

[test: railroad Markdown: ir-final-comment]

[test: railroad Markdown: peg-hidden-boundary]

[test: railroad Markdown: abnf-final-hidden-padding]

[test: railroad Markdown: ir-rejected]

[test: railroad Markdown: ebnf-rejected]

[test: railroad Markdown: abnf-rejected]

[test: railroad Markdown: peg-rejected]

Input:

````markdown
```mermaid
railroad-beta r=terminal("fenced");
```
````

Output:

````markdown
```mermaid
railroad-beta
  r = terminal("fenced");
```
````
