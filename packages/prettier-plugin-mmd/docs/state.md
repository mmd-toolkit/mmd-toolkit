# State diagram formatting rules

Japanese version: [state.ja.md](./state.ja.md)

How prettier-plugin-mmd formats a state diagram. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. Where a rule is the same as in a
flowchart, it says so, and the reason is in the
[rules for flowcharts](./flowchart.md).

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

The statements after the header stand one level deeper than the header. The
statements of a composite state stand one level deeper than the line that opens
it, and its `}` stands on a line of its own at the level of that line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, and the statements of a
composite state one level deeper than the line that opens it and its closing `}`
at that line's level, as Prettier prints the lines inside a block.

[fixture: indentation/composite-states]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/use-tabs] [fixture: indentation/tab-width-4]

The indentation written in the input is not kept.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) assigns each line
whose leading whitespace, if any, is spaces and tabs only its block level, as
Prettier indents `x();` inside `if (a) { ... }` regardless of its written
indentation. Whitespace at the start of a line is nothing to mermaid.js, so the
printer chooses the indentation from the structure alone, and one rule per level
prints the same text whatever the input was indented with. A line whose leading
whitespace holds a form feed, a vertical tab, a no-break space, U+3000, U+2003,
or U+FEFF is printed with the same indentation, and the character is not kept.

[fixture: indentation/written-tabs-dropped] [test: state indentation written
with another whitespace character]

Input
([indentation/composite-states-input.mmd](../tests/fixtures/state/indentation/composite-states-input.mmd)):

```mmd
stateDiagram-v2
[*] --> Active
state Active {
[*] --> Working
        state Working {
Step1 --> Step2
}
}
```

Output
([indentation/composite-states-output.mmd](../tests/fixtures/state/indentation/composite-states-output.mmd)):

```mmd
stateDiagram-v2
  [*] --> Active
  state Active {
    [*] --> Working
    state Working {
      Step1 --> Step2
    }
  }
```

### Composite states

When a header continues across trivia, align the physical line containing its
opening brace with the initial keyword.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the body one
level deeper, as Prettier prints the lines inside a block. Do not change a value
spanning that line or protected source boundaries. A quoted alias description
includes its internal line breaks and margins in the Db. Internal line breaks
stay as written when a header continues across trivia because changing them
changes the drawing; internal margins stay as written.

[corpus fixture: state/lex-string-line-separator-then-comment-line] [fixture:
composite-states/brace-on-the-line-after-a-name-after-comment]

[fixture: composite-states/header-completion-after-comment] [fixture:
composite-states/multiline-alias-label-kept]

The `{` of a composite state, and of an alias definition with a body, stands on
the line of its name, after one space, as in a class diagram; a `{` written on
the next line is moved there. Where the line breaks of the header stay (see
[Multi-line statements](#multi-line-statements)), a `{` on a later line stays
there. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
space for spaces, tabs, and line breaks, and so the move of a `{` from the next
line, as Prettier prints `class A{}`, and `class A`, a line break, and `{}`, as
`class A {}`. A comment between the name and the brace keeps the line break. So
does a directive that starts a line, unless the line of the brace joins a line
that ends in a directive (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
The brace aligns with the state keyword, and the intervening trivia stands one
level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. The line that holds the `{` of a block, with its name or
on a line of its own, stands at the level of its statement.

[fixture: composite-states/split] [fixture:
composite-states/brace-after-one-space] [fixture:
composite-states/alias-brace-on-next-line] [fixture:
composite-states/directive-before-body] [fixture:
multi-line-statements/brace-after-comment-line-kept] [fixture:
multi-line-statements/brace-after-directive-joined]

An empty line between the line of the name and the `{` stays only where a
comment line follows it before the `{`. After the last comment line, or after
the name where there is no comment line, none is printed, also where the text
has a line of only spaces and tabs there: mermaid.js reads an empty line there
as the end of the statement, and rejects the `{`. A line that holds only a
directive does not count as a comment line: once the directive is removed, it is
such an empty line itself. All of this holds also where the body is empty.

[fixture: composite-states/whitespace-line-before-body-removed] [fixture:
composite-states/empty-line-before-directive-before-body-removed] [fixture:
composite-states/empty-line-after-comment-before-body-removed] [fixture:
composite-states/empty-line-before-comment-line-before-body-kept] [fixture:
composite-states/whitespace-line-before-empty-body-removed] [fixture:
composite-states/empty-line-after-comment-before-empty-body-removed] [fixture:
composite-states/empty-line-before-directive-and-empty-body-removed] [fixture:
composite-states/empty-line-before-comment-line-before-empty-body-kept]
[fixture: composite-states/empty-line-before-directive-then-comment-kept]
[fixture: composite-states/alias-comment-before-empty-body] [fixture:
composite-states/comment-after-name-before-empty-body] [fixture:
composite-states/whitespace-line-before-body-with-directive-removed] [fixture:
composite-states/nested-alias-directive-before-empty-body] [test: U+2028 on a
line before the empty body of a state] [test: rejects an empty line after the
comment on a state name before its body]

Where a line of directives is printed there and a level gives no indentation,
with `tabWidth: 0` and without `useTabs`, one space is printed before the
directives, since a line of directives that touch each other is that empty line
without whitespace (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: composite-states/directive-line-before-body-zero-width] [fixture:
composite-states/directive-line-after-comment-before-body-zero-width] [fixture:
composite-states/directive-line-before-body-zero-width-tabs]

Where a directive ends the line of the name, the formatter joins the line of the
`{` to it even across a line of spaces and tabs or a line of U+2028 or U+2029
alone. This also holds where another directive precedes the `{` on its line. The
directives take the same spacing as on one line, even when the body is empty.
The formatter drops the empty line but keeps the line break if a `%%` comment
touches the `{` or joining would change which `;` mermaid.js ignores (see
[Multi-line statements](#multi-line-statements)).

[fixture: composite-states/whitespace-line-after-directive-before-body-joined]
[fixture:
composite-states/whitespace-line-after-directive-before-empty-body-joined]
[fixture: composite-states/alias-tab-before-directive-joined] [fixture:
composite-states/directive-touching-name-joined] [fixture:
composite-states/directive-with-surrounding-blanks-joined] [fixture:
composite-states/whitespace-line-between-directives-joined] [test: U+2028 on a
line between a directive and an empty state body] [test: U+2029 on a line
between a directive and an empty state body] [test: U+2028 on a line between a
directive and a state body with a statement] [fixture:
composite-states/brace-touching-comment-after-whitespace-line] [fixture:
composite-states/brace-touching-comment-before-statement] [fixture:
composite-states/semicolon-after-whitespace-line-kept]

A body written on one line, as in `state A { B --> C }`, is split into lines,
and a divider `--` stands on a line of its own, at the level of the statements
around it. A nonempty body in [requirement](./requirement.md#bodies) places its
contents and closing brace on separate lines.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a nonempty body of a composite state the same layout, including one written on
one line.

[fixture: composite-states/split] [fixture:
composite-states/split-several-statements] [fixture:
composite-states/split-nested] [fixture: composite-states/split-alias-body]
[fixture: composite-states/divider-on-own-line] [fixture:
composite-states/split-directive-in-body]

A `;` that the line rule ignores right after the `}` is dropped, and the `}`
goes to a line of its own, where no other `;` stands on its line and nothing
follows the `;` there but whitespace other than U+2028 and U+2029:
`state "style:#x" as S { B --> C };` is printed without the `;`. Every version
that counts draws both texts the same. Where a directive, a comment, a
statement, U+2028, or U+2029 follows the `;` on its line, as in
`state "style:#x" as S { B --> C }; %%{a}%%`, the `}` and the `;` stay on the
line. A `;` of a directive is another `;`, since it keeps its line together (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)):
`state "style:#x" as S { B --> C %%{a;}%% };` keeps its `;`. A closing that
follows and goes to a line of its own ends the line before it, so what stands
after that closing does not count: in `}; } %%{a;}%%` the first `;` is dropped.

[fixture: composite-states/closing-brace-before-ignored-semicolon-dropped]
[fixture:
composite-states/closing-brace-before-ignored-semicolon-kept-beside-a-directive-with-a-semicolon]
[fixture:
composite-states/closing-brace-before-ignored-semicolon-kept-after-a-directive-before-the-state]
[fixture: composite-states/closing-braces-before-a-directive-with-a-semicolon]
[fixture:
composite-states/closing-brace-before-ignored-semicolon-kept-before-a-directive]
[fixture:
composite-states/closing-brace-before-ignored-semicolon-kept-before-a-comment]
[fixture:
composite-states/closing-brace-before-ignored-semicolon-kept-before-a-statement]
[test: a form feed after the `;` that follows the `}` of a composite state]
[test: U+2028 after the `;` that follows the `}` of a composite state] [test:
U+2029 after the `;` that follows the `}` of a composite state]

Input
([composite-states/split-input.mmd](../tests/fixtures/state/composite-states/split-input.mmd)):

```mmd
stateDiagram-v2
state A { B --> C }
state D
{
E
}
state F { G -- H }
```

Output
([composite-states/split-output.mmd](../tests/fixtures/state/composite-states/split-output.mmd)):

```mmd
stateDiagram-v2
  state A {
    B --> C
  }
  state D {
    E
  }
  state F {
    G
    --
    H
  }
```

An empty body, with nothing but whitespace between its braces, is printed as
`{}`, however it is written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space inside
braces that hold nothing, as Prettier prints `x = { }` as `x = {}`.

[fixture: composite-states/empty-unified] [fixture:
composite-states/empty-unified-lines]

Input
([composite-states/empty-unified-input.mmd](../tests/fixtures/state/composite-states/empty-unified-input.mmd)):

```mmd
stateDiagram-v2
state A {}
state B {   }
state C {
}
state "d" as E {}
```

Output
([composite-states/empty-unified-output.mmd](../tests/fixtures/state/composite-states/empty-unified-output.mmd)):

```mmd
stateDiagram-v2
  state A {}
  state B {}
  state C {}
  state "d" as E {}
```

A `%%` right before a `{` is kept as written up to the `{`, since joining it to
the preceding `state X` line changes the drawing in some of the versions that
count, and some of the others stop with an error when they draw the joined form
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`state X` followed by a line `%%{}` opens a body of X, with a `%%` that
mermaid.js does not read, while `state X %%{}` on one line is X and the
composite state `%%` with an empty body; and `%%` followed by a space is a
comment.

[fixture: composite-states/percent-before-body-kept] [fixture:
composite-states/percent-before-body-drawn] [fixture:
composite-states/percent-space-brace-comment]

What stands before the comment is printed as elsewhere:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before a comment that stands after something on its line, as Prettier prints
`x = 1;   // c` as `x = 1; // c`, and no space or tab at the end of a line.
`state   X   %%   c` followed by a line `{` is printed `state X %%   c` and `{`,
and a space after a `state` that a comment line follows is dropped.

[fixture: composite-states/compat-comment-after-name-before-body] [fixture:
composite-states/header-completion-after-comment]

An alias definition is the exception: in `state "d" as X`, the whitespace and
directives between the id and a `%%` comment on the same line are printed as
written, also where a `{` follows, on that line or a later one. mermaid.js
10.9.8 to 11.14.0 read them as part of the id, which is the id of the element of
the state in the SVG, so the one space that rule 1 gives would draw another id:
`state "d" as X   %%   c` followed by a line `{` stays as written. A U+2028 or
U+2029 ends a line for a comment, so a comment after one is printed as
elsewhere, and a directive that no comment follows gets the one space.

[fixture: composite-states/alias-comment-gap-before-body-kept] [fixture:
composite-states/alias-comment-gap-before-same-line-brace-kept] [fixture:
composite-states/alias-comment-gap-no-body-kept] [fixture:
composite-states/alias-comment-gap-directive-kept] [fixture:
composite-states/alias-comment-touching-kept] [fixture:
composite-states/alias-comment-line-before-body] [fixture:
composite-states/alias-directive-gap-one-space] [test: state: a no-break space
before a comment after the id of an alias definition] [test: state: U+2028
before a comment after the id of an alias definition]

A `{` that starts its line and that a `%%` comment touches stays on that line,
with the comment touching it and the directives beside it as written: `state X`
followed by a line `{%% c` is printed so. mermaid.js 10.9.8 and 11.7.0 skip such
a `{` together with the comment, and draw no body of X. In the forms that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, on the line of
the name or with a space before the comment, the `{` opens the body there (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A `{` that is written on the line of its name, or with a space before the
comment, opens the body in every version that counts, so `state X {%% c`, and
`state X` followed by a line `{ %% c`, are printed `state X { %% c`.

[fixture: composite-states/brace-touched-by-comment-kept] [fixture:
composite-states/brace-comment-one-space] [test: state: a U+2028 before a `{`
that a comment touches]

An empty description block before a `{` is kept as written too: `state "d" as A`
followed by a line `accDescr {} {` has the id `A`, while written on one line the
id is `A accDescr {}`, and mermaid.js rejects the body.

[fixture: composite-states/empty-block-before-body-kept]

A `state` before a `{`, which mermaid.js ignores, is kept as written too:
joining `state "d" as A` and the following `state {` line changes the SVG.

[fixture: composite-states/ignored-state-before-body-kept] [corpus fixture:
state/gram-ignored-state-before-alias-body-next-line]

A `state` with no name, which mermaid.js accepts and reads as nothing, is a
statement of its own, printed at the level of the statements around it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it that level,
as Prettier prints every line inside a block at one level, whatever it holds.

[fixture: composite-states/state-keyword-alone] [corpus fixture:
state/lex-state-keyword-alone]

A body with nothing but a directive stays on the line of its `{` when it is
written there, with no space inside the braces: `state X { %%{init: {}}%% }` is
printed `state X {%%{init: {}}%%}`, also where the `}` stands on the next line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it, as Prettier
prints `{/* c */}` for braces on one line that hold only a comment. A
description block on one line that holds only directives has no space there
either (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).
A comment stands on a line of its own, so a body with only a comment is printed
as a body.

[fixture: composite-states/empty-body-directive-and-comment]

Input
([composite-states/percent-before-body-kept-input.mmd](../tests/fixtures/state/composite-states/percent-before-body-kept-input.mmd)):

```mmd
stateDiagram-v2
state X
%%{}
state Y %%{}
```

Output
([composite-states/percent-before-body-kept-output.mmd](../tests/fixtures/state/composite-states/percent-before-body-kept-output.mmd)):

```mmd
stateDiagram-v2
  state X
%%{}
  state Y %%{}
```

Input
([composite-states/empty-block-before-body-kept-input.mmd](../tests/fixtures/state/composite-states/empty-block-before-body-kept-input.mmd)):

```mmd
stateDiagram-v2
state "d" as A
  accDescr {} {
B
}
state X ""
accDescr {}{
C
}
```

Output
([composite-states/empty-block-before-body-kept-output.mmd](../tests/fixtures/state/composite-states/empty-block-before-body-kept-output.mmd)):

```mmd
stateDiagram-v2
  state "d" as A
  accDescr {} {
    B
  }
  state X ""
accDescr {}{
    C
  }
```

A statement that follows a `state` name keeps its lines where it holds a `{`,
since joining the `{` to the line of its name is rejected in some of the
versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The state context reads the name, the line feeds after it, and the next line up
to its `{` as two names before a `{`, and mermaid.js rejects them: `state foo`
followed by a line `state B {` is rejected, while `state B` followed by a line
`{` is accepted. The `{` is not moved to the line of its name there because some
of the versions that count reject the joined form, and the lines of a note whose
id is written on the next line stay as written (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: composite-states/brace-after-state-name-kept]

A `{` inside a directive or a comment is no body, so a statement that holds only
such a `{` is formatted as anywhere else.

[fixture: statements-one-per-line/directive-after-state-name-formatted]
[fixture: statements-one-per-line/comment-brace-after-state-name-formatted]

Input
([composite-states/brace-after-state-name-kept-input.mmd](../tests/fixtures/state/composite-states/brace-after-state-name-kept-input.mmd)):

```mmd
stateDiagram-v2
state foo
state B
{
X
}
state bar
note "x" as
accDescr {}
 N1
```

Output
([composite-states/brace-after-state-name-kept-output.mmd](../tests/fixtures/state/composite-states/brace-after-state-name-kept-output.mmd)):

```mmd
stateDiagram-v2
  state foo
  state B
{
    X
  }
  state bar
  note "x" as
accDescr {}
  N1
```

### Header

`stateDiagram` is printed `stateDiagram-v2`, as
[rule 3](./printed-form.md#3-a-spelling) gives: the examples in the
documentation of mermaid.js use `stateDiagram-v2` 17 times and `stateDiagram` 5
times, and every version that counts draws both alike. A text that sets
`state.defaultRenderer` to a value other than `dagre-wrapper` keeps its name,
since the two names can then select different renderers. It keeps its name too
where `state` is neither a mapping nor `null`, where a lone `init` directive has
`config`, or where the formatter may miss its settings (see
[The names of a header](./compatibility.md#the-names-of-a-header)).

[fixture: header/spellings-renamed] [fixture:
indentation/header-without-v2-renamed] [fixture: header/state-diagram-renamed]
[fixture: header/state-diagram-kept-with-renderer] [fixture:
header/state-diagram-kept-with-list-settings] [fixture:
header/state-diagram-kept-with-directive-config]

Input (escaped): `"stateDiagram\nSTATE \"legacy\" AS old"`.

Output
([header/spellings-renamed-output.mmd](../tests/fixtures/state/header/spellings-renamed-output.mmd)):

```mmd
stateDiagram-v2
  state "legacy" as old
```

### Keyword case

The keywords of the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
are printed in the case shown there, among them `<<CHOICE>>`, `<<FORK>>`, and
`<<JOIN>>`, which are printed `<<choice>>`, `<<fork>>`, and `<<join>>`,
`ACCTITLE:` and `ACCDESCR:`, which are printed `accTitle:` and `accDescr:`,
`AS`, `END`, and `DIRECTION TB`, and the values `bt` and `rl` of a direction,
which are printed `BT` and `RL`. `RIGHT OF`, the position of a note on the
right, is printed `right of`, as the examples write it: mermaid.js draws a note
on the left only where its position is `left of` as written, and every other
note on the right
([dataFetcher.ts](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/state/dataFetcher.ts#L437-L440)).
Every version that counts draws `note RIGHT OF` and `note right of` the same
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
mermaid.js holds the position as written, so the Db of the formatted text
differs there, and the drawing does not. `LEFT OF` stays: after
`state "x" AS y`, every version of mermaid.js that counts draws different
geometry for `note left of y: left` than for `note LEFT OF y: left` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: keyword-case/pseudo-states-one-form] [fixture:
keyword-case/accessibility-alias-direction-one-form] [fixture:
keyword-case/note-right-of-one-form] [fixture:
keyword-case/direction-values-one-form]

Input (escaped):
`"stateDiagram-v2\nACCTITLE: title\nACCDESCR: description\nstate \"x\" AS y\nDIRECTION TB\nnote LEFT OF y: left\nnote RIGHT OF y: right\nnote left of y\nbody\nEND NOTE"`.

Output
([keyword-case/accessibility-alias-direction-one-form-output.mmd](../tests/fixtures/state/keyword-case/accessibility-alias-direction-one-form-output.mmd)):

```mmd
stateDiagram-v2
  accTitle: title
  accDescr: description
  state "x" as y
  direction TB
  note LEFT OF y : left
  note right of y : right
  note left of y
    body
  end note
```

### Statements one per line

Each statement stands on a line of its own, as in
[flowchart](./flowchart.md#statements-one-per-line) and
[sequence](./sequence.md#statements-one-per-line) diagrams;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. Nothing separates statements in a state diagram, and statements
written on one line, as in `A --> B C --> D`, are moved to lines of their own.

[fixture: statements-one-per-line/states] [fixture:
statements-one-per-line/split-then-comment] [fixture:
statements-one-per-line/split-with-directive-between]

Two cases stay on their line as written, since the oldest versions that count
read the rest of the line as a comment or as a part of the statement (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):
a statement of the top level that starts with a `%` word, with a statement after
it on its line that starts with no `%` word, and a `click` statement that holds
a `:`, with another statement after it on its line. `% not a comment` is the
states `%`, `not`, `a`, and `comment` to the pinned version, and `%a b` the
states `%a` and `b`; the oldest versions that count read a `%` where a token
starts, and the rest of the line, as a comment. A statement after it that starts
with a `%` word is a comment on a line of its own as well, so `%a %b` is split
and `%a b %c` stays. A `%` inside a word (`a%b c`), inside the braces of a
composite state, and with nothing after it (`%a --> b`) is read the same by
every version that counts, and its statements go to lines of their own (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
`click A href "a:b" accDescr {}` is a click and an empty description block to
the pinned version, and the oldest version that counts has no click statement
and reads the `:` as the start of a description that runs on over the rest of
the line; without a `:` (`click A href "u" accDescr {}`) the two are split, and
so are they where the only `:` stands in a directive. Directives on the line
change nothing otherwise, since mermaid.js removes them before it reads the
text: `%%%{init: {}}%% a` is read as `% a`.

[fixture: statements-one-per-line/percent-then-text-kept] [fixture:
statements-one-per-line/percent-word-then-text-kept] [fixture:
statements-one-per-line/percent-word-then-percent-word-split] [fixture:
statements-one-per-line/percent-word-text-percent-word-kept] [fixture:
statements-one-per-line/click-colon-in-directive-split] [fixture:
statements-one-per-line/percent-and-click-directive-then-text-kept] [fixture:
statements-one-per-line/percent-in-braces-split] [fixture:
statements-one-per-line/split] [fixture:
statements-one-per-line/click-without-colon-split] [corpus fixture:
state/spec-state-style-9ceea0dd]

The names after `state` stay on the line of `state`: `state a b` is two
statements, and on a line of its own `b` would add the state b, which
`state a b` does not.

[corpus fixture: state/lex-state-without-body]

The same holds for the `""` that mermaid.js does not read in `state x "" y` and
`state z ""`: on a line of its own, the `""` of `state z ""` is rejected or
drawn as a state by every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: statements-one-per-line/state-names-kept]

A line that holds a kept `;` keeps its statements, as in a flowchart (see
[Statements one per line](./flowchart.md#statements-one-per-line) and
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)); in a state
diagram, a `;` is a character of an id. Unlike in a flowchart, what follows a
description block can go to lines of their own, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says.

[fixture: statements-one-per-line/line-with-semicolon-kept] [fixture:
statements-one-per-line/line-with-ignored-semicolon-kept]

A line on which the `}` of a composite state follows other text of the printed
line, as the `}` of an empty one does on the line of its `{`, is split where the
rule can ignore no `;` of it, however it is broken: the line holds no `style` or
`classDef` followed by a `:`, a `#`, and a `;`. mermaid.js then reads every `;`
of the new lines as it reads it on the one line, so the line is printed as a
line without a `;`, with each `}` and each statement on a line of its own,
except that the `}` of an empty composite state stays on the line of its `{`, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives.

[fixture: statements-one-per-line/line-with-semicolon-split-at-closing-brace]
[fixture: statements-one-per-line/line-with-semicolon-split-at-empty-block]
[fixture:
statements-one-per-line/line-with-semicolon-split-at-closing-brace-of-an-alias]

Where the rule can ignore a `;` of the line, the `}` with a statement after it
stays on the line: it would otherwise go to a line of its own and leave the
statement on a line without the `;`.

[fixture:
statements-one-per-line/line-with-ignored-semicolon-closing-brace-kept]

Input
([statements-one-per-line/split-input.mmd](../tests/fixtures/state/statements-one-per-line/split-input.mmd)):

```mmd
stateDiagram-v2
A --> B C --> D
[*]x
A
click A href "https://example.com" accDescr {}
```

Output
([statements-one-per-line/split-output.mmd](../tests/fixtures/state/statements-one-per-line/split-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  C --> D
  [*]
  x
  A
  click A href "https://example.com" accDescr {}
```

Input
([statements-one-per-line/state-names-kept-input.mmd](../tests/fixtures/state/statements-one-per-line/state-names-kept-input.mmd)):

```mmd
stateDiagram-v2
state a b
state x "" y
state z ""
```

Output
([statements-one-per-line/state-names-kept-output.mmd](../tests/fixtures/state/statements-one-per-line/state-names-kept-output.mmd)):

```mmd
stateDiagram-v2
  state a b
  state x "" y
  state z ""
```

A direction statement whose text before `direction` starts with `%%`, as the
`%% direction LR` after a description block or after the `end note` of a note
does, is a comment at the start of a line, which mermaid.js removes. Such a
statement stays on the line of the statement before it, and that line keeps its
statements together, in two cases: where a comment line stands in it, or a line
break between `direction` and the value stays, as one does that follows a
directive which stands after a `;` that the line rule ignores, since what
follows would stay behind where the first line is a comment, and where it is the
last direction statement of the diagram and the direction would change without
it. A line break inside a directive does not count for the first case, since
mermaid.js removes the directive before the comment line. A line break between
`direction` and the value that does not stay is joined as on any direction line,
with the directives there as written, also where the statement goes to a line of
its own. The body of a composite state holds no such statement, since mermaid.js
reads `%%` there as the start of a comment. Elsewhere this rule keeps nothing,
and a statement that no other rule keeps goes to a line of its own, which draws
the same. mermaid.js removes no comment line that starts with `%%{`, so a text
that still starts so once its directives are removed, as `%%{ }%%` does, keeps
nothing together.

[fixture: statements-one-per-line/percent-direction-after-empty-block-kept]
[fixture: statements-one-per-line/percent-direction-after-block-text-kept]
[fixture: statements-one-per-line/percent-direction-after-note-kept] [fixture:
statements-one-per-line/percent-direction-over-lines-kept] [fixture:
statements-one-per-line/percent-direction-line-break-beside-a-directive-joined]
[fixture: statements-one-per-line/percent-direction-last-of-two-kept] [fixture:
statements-one-per-line/percent-direction-already-given-split] [fixture:
statements-one-per-line/percent-direction-default-split] [fixture:
statements-one-per-line/percent-direction-before-later-direction-split]
[fixture: statements-one-per-line/percent-direction-directive-over-lines-split]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-with-an-ignored-semicolon-and-a-directive-at-a-line-break-kept]
[fixture:
statements-one-per-line/percent-direction-with-a-directive-at-a-line-break-after-a-description-block-joined]
[fixture: statements-one-per-line/percent-brace-direction-split] [test: state:
keeps a direction line that starts with %% on the line of an empty block with
U+2028] [test: state: a %% direction statement joined after a directive and
U+2028] [test: state: keeps a %% direction statement over lines on a line with
U+2028 after a description block] [fixture:
statements-one-per-line/percent-direction-before-a-direction-after-an-empty-block-kept]
[fixture:
statements-one-per-line/percent-direction-before-a-direction-after-block-text-kept]

### Blank lines

A run of empty lines becomes one, and empty lines at the start and the end of a
body are dropped. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives it: Prettier prints a run of empty lines as one and drops the empty lines
at the start and the end of a file or of a block.

[fixture: blank-lines/collapsed] [fixture: blank-lines/end-of-text-dropped]
[fixture: blank-lines/around-comments-and-directives] [fixture:
blank-lines/whitespace-only-lines]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/state/blank-lines/collapsed-input.mmd)):

```mmd
stateDiagram-v2


A --> B



state C {

D


E

}
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/state/blank-lines/collapsed-output.mmd)):

```mmd
stateDiagram-v2
  A --> B

  state C {
    D

    E
  }
```

### Whitespace between tokens

Within a line, a run of spaces and tabs between two tokens becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between a keyword and what it takes, as Prettier prints `return  x` as
`return x;`. Tokens that touch keep touching, as in a flowchart (see
[Whitespace between tokens](./flowchart.md#whitespace-between-tokens)), except
the words of an alias definition and a pseudostate mark, which get one space
(see [Aliases](#aliases) and [Pseudostates](#pseudostates)).

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/tabs-collapsed] [fixture:
whitespace-between-tokens/touching-class-kept]

The `:::` of a state reference, in a transition or on a line of its own, touches
the state before it and the class after it: `A :::c` and `A ::: c` are printed
`A:::c`. The class is a part of how the statement names one state, so the `:::`
is a colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)).

[fixture: whitespace-between-tokens/css-class-touches-separator]

The `:::` of a `state` definition is not moved: `state A :::c`,
`state "x" as B ::: c`, and `state C ::: c {` keep the gap they have, one space
where whitespace was written, and `state "y" as D:::c` is printed
`state "y" as D :::c` by the rule of the alias. In a definition without an
alias, as in `state A :::c` and `state C ::: c {`, mermaid.js reads a `:::` with
whitespace before it, and the words after it, as names of their own after the
name of the state (the specification's
[The state context](../../spec/docs/diagrams/state.md#the-state-context)), and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between them, as between values that follow one another:
Prettier prints `margin: 1px    2px;` as `margin: 1px 2px;` in CSS.

[fixture: whitespace-between-tokens/css-class-in-definition-kept]

A directive in the gap is placed as under [Directives](#directives), and a
U+2028 or U+2029 before the `:::` of a state reference is printed as the spaces
and tabs are, touching the state, except where
[Line separators](#line-separators) keeps it. One after the `:::` stays where it
is.

[test: U+2028 before the `:::` of a state] [test: U+2029 before the `:::` of a
state] [test: U+2029 after the `:::` of a state]

This holds for the `""` that mermaid.js does not read; the quotes of a floating
note (`note "..." as ...`) are kept as written because the pinned mermaid.js
rejects `note x as N`, the unquoted form of `note "x" as N`.

[fixture: whitespace-between-tokens/floating-note-quotes-kept]

In a `classDef` or a `style` statement, each style has no whitespace before the
colon of its key and one space after it where the value is not empty. The `,`
between styles has no whitespace before it and one space after it, as in ER and
requirement (see [Styles and classes](./er.md#styles-and-classes)):
`classDef c fill:#f00 , color:white` is printed
`classDef c fill: #f00, color: white`. A run of spaces and tabs between the
words of a style is printed as one space, and whether whitespace stands between
two words stays as written; a run inside a string, a comment, or the parentheses
of `url(`, and the escape after a backslash, stay as written, since CSS reads
them as part of the value: the hexadecimal digits and the one space or tab that
follows them, or else the next character. The whitespace around a `,` in a
comment or in the parentheses of `url(` stays as written as well (see below).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs: the colon of a key has no whitespace before it and one space
after it (`color: red` in CSS), a comma has none before it and one space after
it (Prettier prints `font-family: a,b` as `font-family: a, b;` in CSS), and one
space stands between values that follow one another (Prettier prints
`margin: 1px    2px;` in CSS as `margin: 1px 2px;`); see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is).

[fixture: whitespace-between-tokens/style-words-run-spaced] [fixture:
whitespace-between-tokens/style-string-runs-kept] [fixture:
whitespace-between-tokens/style-url-runs-kept] [fixture:
whitespace-between-tokens/style-comment-runs-kept] [fixture:
whitespace-between-tokens/style-backslash-run-spaced] [fixture:
whitespace-between-tokens/style-hex-escape-run-spaced]

A directive before the first style of a `classDef` or a `style` statement has
one space on each side, as under [Directives](#directives):
`style A %%{init: {}}%%fill:#f00` is printed
`style A %%{init: {}}%% fill: #f00`. mermaid.js removes the directive, and every
version that counts that reads the statement draws both forms the same.

[fixture: whitespace-between-tokens/style-directive-space-added] [fixture:
whitespace-between-tokens/style-directive-run-collapsed] [fixture:
whitespace-between-tokens/classdef-directive-space-added]

The colon of a key in a style is the first `:` that no backslash escapes and no
string, comment, or `url(` holds: CSS reads `\:` as a character of a name, the
text of a string or of the parentheses of `url(` as characters of a value, and
the text of a comment is no part of a declaration (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
`style A --c\:d:red,fill:var(--c\:d)` is printed
`style A --c\:d: red, fill: var(--c\:d)`, `classDef k /*a:b*/fill:red` is
printed `classDef k /*a:b*/fill: red`, `style A font-family:'a','c  :  d'` is
printed `style A font-family: 'a', 'c  :  d'`, and
`style A fill:red,url(http://x)` is printed `style A fill: red, url(http://x)`:
Prettier prints a `:` inside a string or the parentheses of `url(` in CSS as
written. A string or `url(` that is not closed holds the rest of its style, as
CSS reads it: `style A font-family:'a  :  b` is printed
`style A font-family: 'a  :  b`, `style A fill:red,url(http://x  :  y` is
printed `style A fill: red, url(http://x  :  y`,
`classDef k font-family:'a  :  b` is printed `classDef k font-family: 'a  :  b`,
and `classDef k fill:url(http://x  :  y` is printed
`classDef k fill: url(http://x  :  y`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form of a
string or `url(` that is not closed for spaces and tabs: Prettier rejects both
(`a { font-family: 'a:b }` and `a { fill: url(a:b }` are syntax errors in CSS),
so it prints no form for them, and it prints the whitespace around a `:` in the
same text closed as written (`'a  :  b'` and `url(a  :  b)` stay). Closing the
string or the `url(` therefore does not change the whitespace around the `:` in
it. Every version that counts draws a `classDef` that holds a string opened with
`'` directly after the `:` of its key differently from the same text with the
`:` of the string printed as the colon of a key
(`classDef k font-family:'a: b`). Some of the versions that count draw a
`classDef` that holds a string opened with `'` after another value, or a `url(`
directly after the `:` of its key, differently
(`classDef k font-family:x,'a: b`, `classDef k fill:url(http://x: y`) (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/class-def-colon-escaped-kept] [fixture:
whitespace-between-tokens/style-colon-escaped-kept] [fixture:
whitespace-between-tokens/class-def-colon-in-comment-kept] [fixture:
whitespace-between-tokens/style-colon-in-string-kept] [fixture:
whitespace-between-tokens/style-colon-in-open-string-kept] [fixture:
whitespace-between-tokens/style-colon-in-url-kept] [fixture:
whitespace-between-tokens/style-colon-in-open-url-kept] [fixture:
whitespace-between-tokens/class-def-colon-in-open-string-after-key-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-open-url-after-key-kept]
[fixture:
whitespace-between-tokens/class-def-colon-in-open-string-after-value-kept]

A run of spaces, tabs, and form feeds after the last word of a `classDef` and
before a `%%` that starts no directive on the same line is printed as one space,
unless the line stays as written for another reason; the `style` keeps a form
feed there (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between two words of a style, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`; the `%%` and the text after it are
words of the style that holds them.

[test: prints a form feed before a comment as one space] [test: keeps a form
feed before a comment where a version that counts reads the text as words]

mermaid.js reads the whitespace around the `,` as nothing in a state diagram,
but keeps the whitespace around the `:` in the Db; the figure is the same (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/style-colon-spaced]

A `style` statement whose styles hold no second `:` keeps the whitespace around
its commas (`style A fill:rgb(1,2,3)`, `style A fill:a,b,c`, and
`style A fill,stroke:red` are printed as they are, apart from the space after
the `:`): the oldest version of mermaid.js that counts has no `style` statement
in a state diagram and reads such a line as states and the description of one
(`a,b,c` is the description of the state `fill`), which it draws as it is, so a
space after a comma changes the text; it rejects a line with a second `:` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A `,` that a string holds is no exception: `style A content:"a , b"` is printed
`style A content: "a , b"`, and the other versions that count draw it the same
as `style A content: "a, b"` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A run of spaces and tabs that a string holds away from its `,` stays as written,
and so does a `:` that it holds, since both are characters of the string (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`style A content:'a ,  b   c'   x   y` is printed
`style A content: 'a , b   c' x y`, and `style A content:'a ,  b:c   d'   x   y`
is printed `style A content: 'a, b:c   d' x y`, since the style after the `,`
holds a `:`.

[fixture: whitespace-between-tokens/style-color-function-commas-kept] [fixture:
whitespace-between-tokens/style-description-commas-kept] [fixture:
whitespace-between-tokens/style-string-comma-kept] [fixture:
whitespace-between-tokens/style-string-run-after-comma-kept]

A backslash does not escape a `,` here: `fill:a\,b ,stroke:c` is printed
`fill: a\, b, stroke: c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) spaces this comma for
spaces and tabs as Prettier spaces a CSS comma: `font-family:a\,b ,c` is printed
`font-family: a\, b, c;`. A space after a backslash before the `:` stays, and
the whitespace after that space goes. The space that stays is no whitespace
beside the colon, since CSS reads the character after a backslash as a character
of the name. An escaped space at the end of a style name stays.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes any further
spaces and tabs before the key colon.

[fixture: whitespace-between-tokens/style-backslash-before-comma]

The first whitespace after the digits of a hexadecimal escape before the `:`
stays as well, and the whitespace after it goes: `classDef k fil\6c   :red` is
printed `classDef k fil\6c : red`. CSS reads that whitespace as part of the
escape, so it is no gap before the colon, and some of the versions that count
give a `classDef` without it another SVG (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/class-def-colon-hex-escape-space-kept]
[fixture: whitespace-between-tokens/style-colon-hex-escape-space-kept]

A space after a backslash that ends a style is read as nothing here:
`style S1 stroke-width:3px\ ,stroke:#0f0` is printed
`style S1 stroke-width: 3px\, stroke: #0f0`, and the pixels were the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the comma, for
spaces and tabs, no preceding whitespace and one following space, as Prettier
prints CSS `font-family:a\ ,b` as `font-family: a\, b;`.

[fixture: whitespace-between-tokens/style-backslash-space-dropped] [fixture:
whitespace-between-tokens/style-colon-escaped-space-kept] [fixture:
whitespace-between-tokens/style-colon-escaped-space-run-dropped]

The styles of a statement stay as written where a directive stands between the
`,` that starts a style and its `:`, with only spaces and tabs around it, where
a style is all whitespace, or where a style holds a line break outside a
directive or its line holds a kept `;`, unless its lines are joined as
[Multi-line statements](#multi-line-statements) says. Any other directive inside
the statement does not keep its styles as written: the directive stays where it
stands, and since mermaid.js reads the styles without it, their gaps are
printed, except that a `:` keeps the whitespace around it where a directive ends
the name before it, stands beside it, or starts the value. A directive beside a
`,` between two styles stays there, and the gap on each side of it is printed as
it is without the directive: `style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is
printed `style A fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a
directive separates no two styles:
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. A directive in the
gap before the first style is placed as under
[Directives](./flowchart.md#directives), and where that gap keeps a line break,
it does not keep the styles as written (see
[Multi-line statements](#multi-line-statements)). A directive after the last
style is no part of the statement, which is formatted as usual. A `%%` that
starts no directive and stands before any U+2028 or U+2029 is part of the style
that holds it, and the whitespace inside that style is printed as in any other
style: `style A fill:green   %%   note` is printed
`style A fill: green %% note`, and
`classDef c fill:blue %%   note,   stroke:red` is printed
`classDef c fill: blue %% note, stroke: red` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/comma-kept] [fixture:
whitespace-between-tokens/style-comment-mark-and-directive-after-last-style-formatted]
[fixture: whitespace-between-tokens/style-percent-text-spaced] [fixture:
whitespace-between-tokens/style-comma-spaced] [fixture:
whitespace-between-tokens/style-comma-beside-directive] [fixture:
whitespace-between-tokens/style-comma-with-kept-semicolon-kept] [fixture:
whitespace-between-tokens/style-directive-space-added] [fixture:
whitespace-between-tokens/style-directive-run-collapsed]

A U+2028 or U+2029 among the styles stays where it is, but one beside a `,`
between two styles of a `classDef` or a `style` statement, where no string,
comment, `url(`, or parentheses kept for an attribute hold the `,`, is printed
as spaces and tabs are, except where [Line separators](#line-separators) keeps
it.

[test: U+2028 before the comma of a state classDef statement] [test: U+2029
after the comma of a state classDef statement] [test: U+2028 before the comma
and a direction keyword of a state classDef statement] [test: U+2028 before a
comma in a string of a state classDef statement] [test: U+2028 before the comma
and at the end of a state classDef statement] [test: U+2029 before the colon of
a style that follows a comma in a style statement of a state]

Whether whitespace is written before a `""` is kept: adding a space before the
`""` of `state x"" {` changes the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/quotes-before-brace-kept]

The keywords of the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
are printed in the case shown there (`STATE A {` is `state A {`, `DIRECTION lr`
is `direction LR`, `<<CHOICE>>` is `<<choice>>`). A keyword that the table does
not list keeps the case in which it is written (`STYLE` and `CLASSDEF`).
`scale`, `width`, and `hide empty description`, which no example writes, are
printed as the grammar spells them, in lower case (see
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)).
`STYLE` and `CLASSDEF` are read by mermaid.js with a rule of its own (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)). `LEFT OF`, the
position of a note on the left, stays as written because changing its case
changes the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/keyword-case-one-form] [fixture:
whitespace-between-tokens/keyword-case-more-one-form] [fixture:
keyword-case/pseudo-states-one-form] [fixture:
keyword-case/accessibility-alias-direction-one-form]

A style that starts with the `:`, and one whose `:` follows a backslash and a
space, are printed as any other style: one space after the `:`, and the runs
between their words as one space, as rule 1 gives for spaces and tabs (see
above). After a nonempty name ending in an escaped space, `:` is a key colon, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it one
following space for spaces and tabs when the value is nonempty.
`style A :  red   x` is printed `style A : red x`.

[fixture: whitespace-between-tokens/style-colon-first-run-spaced] [fixture:
whitespace-between-tokens/style-escaped-space-run-spaced]

Where a style starts with `::`, as in `style A ::b`, the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `style A : :b`; where
nothing follows the first `:`, as in `style A :`, no space is added after it.

[fixture: whitespace-between-tokens/style-colon-at-start-forms]

A style that starts with the `:` after a `,` is printed in the same form: the
`,` has no whitespace before it and one space after it, and the `:` has one
space after it where its value is not empty
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as above). `style A fill:red,:b` and `style A fill:red ,  :  b` are printed
`style A fill: red, : b`. In `style A fill:red,::b` the first `:` is the colon
of the empty name and `:b` is its value, so it is printed
`style A fill: red, : :b`; where nothing follows the `:`, as in
`style A fill:red,:`, no space is added after it. A directive between the `,`
and the `:`, with only spaces and tabs around it, leaves the styles of the
statement as written.

[fixture: whitespace-between-tokens/style-colon-after-comma-touching] [fixture:
whitespace-between-tokens/style-colon-after-comma-spaced] [fixture:
whitespace-between-tokens/style-colon-after-comma-empty-value-and-double-colon]
[fixture: whitespace-between-tokens/style-colon-after-comma-directive-kept]

The styles of a `classDef` reach the style sheet of the figure, where mermaid.js
puts them one after the other, so that CSS reads them as one text. A style whose
first `:` ends the selector of a rule is a rule, not a name with a value:
`classDef k a:hover {color:red}` gives the rule `a:hover` with the declaration
`color:red`, and `classDef k :is(span) {color:red}` the rule `:is(span)`. The
whitespace before and after that `:` stays as written, and a run of spaces and
tabs there is printed as one space: `classDef k a :  hover {color:red}` is
printed `classDef k a : hover {color:red}`. A space before the `:` belongs to
the selector, and some of the versions that count draw no rule where whitespace
follows the `:`, so the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for the colon
of a key changes the figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/class-def-rule-colon-touching-kept]
[fixture: whitespace-between-tokens/class-def-rule-colon-spaced] [fixture:
whitespace-between-tokens/class-def-rule-first-style-spaced]

The first `:` of a style is the first one that no backslash escapes and no
string, comment, or `url(` holds. It ends a selector only where a `{` follows it
before the next `,` that ends the text, and none of these stands before it: a
`{` that no `}` has closed, an open parenthesis or bracket, and the name of a
custom property (a name that starts with `--`).
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
has the rule in full. Any other style whose first `:` is not in parentheses or
brackets is printed as any other style: `classDef k fill:red,a {color  :  red}`
is printed `classDef k fill: red, a {color: red}`, since its `:` stands in a
block, where whitespace is no part of a selector; `classDef k --x : {a:b}` is
printed `classDef k --x: {a:b}`, since CSS reads the value of a custom property
as it is; `classDef k content   :   "{"` is printed `classDef k content: "{"`,
since a string holds the `{`; and `classDef k a:hover,b:hover {color:red}` is
printed `classDef k a: hover, b:hover {color:red}`, since a `,` ends the text
between the `:` and the `{`. A string holds a `:` too:
`classDef k div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}` is
printed with the string as written and `{background: yellow}`. A `,` ends a
style also inside the braces, and the style after it is printed as any other.

[fixture: whitespace-between-tokens/class-def-rule-colon-in-block-spaced]
[fixture: whitespace-between-tokens/class-def-rule-comma-in-block-spaced]
[fixture:
whitespace-between-tokens/class-def-rule-brace-before-colon-and-custom-property-spaced]
[fixture:
whitespace-between-tokens/class-def-rule-brace-in-string-or-comment-spaced]
[fixture:
whitespace-between-tokens/class-def-rule-brace-escaped-or-in-url-spaced]
[fixture: whitespace-between-tokens/class-def-rule-comma-before-brace-spaced]
[fixture: whitespace-between-tokens/class-def-rule-colon-in-string-kept]

A `,` that a string, a comment, `url(`, a parenthesis, or a bracket holds does
not end the text, so the selector goes on in the style after it:
`classDef k :is(div,span)  :  hover {color:red}` is printed
`classDef k :is(div, span) : hover {color:red}`, with one space after the `,`
and the whitespace around the `:` of the second style as written, and the `:` of
`a:hover` in `classDef k :is(div,a:hover) {color:red}` is left as written, since
a parenthesis is open at it. For a `classDef`, mermaid.js takes the whitespace
at both ends of each style away, also where a string holds the `,` that ends the
style, so the whitespace around that `,` is no part of the style sheet: it is
printed as around any other `,`, with none before it and one space after it, and
the rest of the string stays as written.
`classDef k div:not([x="a,  b  c"]) {background:yellow}` is printed
`classDef k div:not([x="a, b  c"]) {background: yellow}`, and
`classDef k content:"a ,  b"` is printed `classDef k content: "a, b"`. Both
forms were drawn, and every version that counts draws them the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/class-def-rule-comma-in-selector-kept]
[fixture: whitespace-between-tokens/class-def-string-comma-spaced]

A `;` that ends the statement is dropped, and the style before it is read in the
same way: `classDef k a:hover {color:red};` is printed
`classDef k a:hover {color:red}`. A directive inside such a style does not keep
the statement as written:
`classDef k fill:red ,  a:hover {col%%{init: {}}%%or:red};` is printed
`classDef k fill: red, a:hover {col%%{init: {}}%%or:red}`.

[fixture: whitespace-between-tokens/class-def-rule-semicolon-kept] [fixture:
whitespace-between-tokens/class-def-rule-directive-kept]

Every version that counts that accepts a `style` statement draws both forms of
it the same, so its styles are printed as any other (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)):
`style A fill:red,a:hover {color:red}` is printed
`style A fill: red, a: hover {color:red}`.

[fixture: whitespace-between-tokens/style-rule-colon-spaced]

A `,` that a comment or the parentheses of `url(` holds stays as written, with
the whitespace around it, in a `style` and in a `classDef`:
`style A fill:url(a ,  b)` is printed `style A fill: url(a ,  b)`,
`classDef k fill:url(a,b)` is printed `classDef k fill: url(a,b)`, and
`style A fill:red /* a ,  b */` is printed `style A fill: red /* a ,  b */`. A
`,` after the comment or after the closing parenthesis is printed as around any
other `,`, `classDef k fill:url( a,b )` is printed `classDef k fill: url(a,b)`
without the spaces and tabs at the ends of its parentheses, except where a
selector in the settings compares by value an attribute that holds them (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)),
`style A fill:url( a,b )`, where the styles hold no second `:`, keeps them, and
`style A fill:url( a,b ),stroke:red` is printed
`style A fill: url(a,b), stroke: red` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)),
and a `%%` after the style, which is part of the last style, or a directive
inside the parentheses is read as in any other style.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs beside a `,`: Prettier prints a `,` of a CSS declaration inside
`url(` and inside a comment as written (`url(a ,  b)` and `url(a,b)` stay), and
a `,` in `rgb(` with none before it and one space after it. The form with one
space after the `,` is no other way of writing `url(a,b)` in a `style`: 10.9.8
reads the line as states and the description of one, which it draws as it is, so
`style A fill:url(a,b)` draws differently from `style A fill:url(a, b)` and from
`style A fill:url( a,b )` there; the other versions that count draw each pair
the same, and so does every version that counts for a `classDef` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/style-comma-in-url-or-comment-kept]
[fixture: whitespace-between-tokens/class-def-comma-in-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a state style
statement] [test: U+2029 after the comma in the parentheses of url( of a state
style statement] [test: U+2028 before the comma in a comment of a state style
statement] [test: U+2029 after the comma in a comment of a state style
statement] [test: U+2028 before the comma in the parentheses of url( of a state
classDef statement] [test: U+2029 after the comma in the parentheses of url( of
a state classDef statement] [test: U+2028 before the comma in a comment of a
state classDef statement] [test: U+2029 after the comma in a comment of a state
classDef statement]

A string or `url(` that is not closed runs to the end of the style, and the runs
in it stay. So does every `,` after the start of a `url(` or a comment that is
not closed, with the whitespace around it: `style A fill:url(a ,  b` is printed
`style A fill: url(a ,  b`, and `classDef k fill:red /* a ,  b` is printed
`classDef k fill: red /* a ,  b`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs here as well: Prettier rejects a comment or a `url(` that is not
closed (`a { fill: /*x,y }` and `a { fill: url(x,y }` are syntax errors in CSS),
so it prints no form for it, and it prints the whitespace around a `,` in the
same text closed as written (`/* x  ,  y */` and `url(a  ,  b)` stay). Closing
the comment or the `url(` therefore does not change the whitespace around the
`,` in it. A `;` that ends a `classDef` is dropped here as after any other
style: `classDef k fill:red /* a ,  b;` is printed
`classDef k fill: red /* a ,  b`.

[fixture: whitespace-between-tokens/style-unclosed-string-runs-kept] [fixture:
whitespace-between-tokens/style-string-run-after-comma-kept] [fixture:
whitespace-between-tokens/style-unclosed-url-runs-kept] [fixture:
whitespace-between-tokens/style-comma-in-unclosed-url-or-comment-kept] [fixture:
whitespace-between-tokens/class-def-comma-in-unclosed-url-or-comment-kept]

The ids of a `class` statement are separated by a `,` that touches the id before
it and has one space after it: `class A,B c` is printed `class A, B c`, as the
lists of ER, requirement, and usecase are (see
[Styles and classes](./er.md#styles-and-classes)). mermaid.js reads `A,B`,
`A, B`, and `A,  B` as the same statement. Its documentation writes the two
examples of the statement with a space after the comma
([`class Moving, Crash movement`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/stateDiagram.md#L397)),
which is the form printed.

[fixture: whitespace-between-tokens/class-ids-touching]

Whitespace written before a `,` ends the ids, and what follows is the name of
the class: `class A ,B c` is the state `A` with the class `,B c`. Those forms
stay as written, with whitespace or none after the `,`, and a run of spaces
there is printed as one space, as between any two names of the class (see
below): in every version that counts, removing the whitespace before the `,` of
`class A ,B c` changes the drawing, and adding a space after its `,` changes the
SVG, since the class attribute of the state `A` then lists the classes `,` and
`B` in place of `,B` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/class-ids-space-before-comma-kept] [fixture:
whitespace-between-tokens/comma-kept] [fixture:
whitespace-between-tokens/class-ids-spaces-after-comma-collapsed]

A line break after the `,` is joined, so `class A,` and `B c` on the next line
are printed `class A, B c`, and a directive before the `,` does not change that:
the id after the `,` stands after one space. A line break after a list comma
occupies the comma's following gap, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints as one space.
A directive before the comma stays in its written order, so it does not change
that gap. Swapping two `init` directives before the comma that set the same
option changes the drawing.

[fixture: whitespace-between-tokens/class-ids-line-break-and-directive]

A directive in the gap after the `,` is placed as under
[Directives](#directives), and a `;` that the line rule ignores keeps its line
as written. `style A fill:#f00;;` stays, since some of the versions of
mermaid.js that count draw different structure and style for
`style A fill: #f00;;` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/class-ids-beside-directive] [fixture:
whitespace-between-tokens/class-ids-beside-directive-runs] [fixture:
whitespace-between-tokens/class-ids-with-ignored-semicolon]

The class of a `class` statement is written into the `class` attribute of the
node, and no text draws it. A run of spaces and tabs between its names is
printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for values that
follow one another: `class A alpha  beta` is printed `class A alpha beta`. A run
that starts or ends with a tab stays: mermaid.js separates the names at spaces
alone, so this tab is part of the name beside it, and 11.7.0 and later versions
that count do not give the node the `classDef` of that name. Where the CSS of
the diagram compares the value of the attribute, the runs stay too (see
[Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read)).

[fixture: whitespace-between-tokens/class-statement-class-run-collapsed]
[fixture: whitespace-between-tokens/class-statement-class-tab-at-name-kept]
[fixture:
whitespace-between-tokens/class-statement-class-tab-between-spaces-collapsed]
[fixture: whitespace-between-tokens/class-statement-class-run-css-kept]
[fixture: whitespace-between-tokens/class-statement-class-tab-after-space-kept]
[fixture:
whitespace-between-tokens/class-statement-class-run-class-def-closes-its-rule]

A U+2028 or U+2029 after the `,` stays where it is.

[test: U+2028 after the comma of a state class statement] [test: U+2029 after
the comma of a state class statement]

At a `,` of the classes after the ids, `class A x,y`, or of the ids of a `style`
statement, `style A,B fill:red`, no space is added where none is written, and
where spaces are written, at least one stays: `class A x, y` gives the state the
classes `x,` and `y`, so that a `classDef y` reaches it, `class A x,y` gives it
the one class `x,y`, and `style A, B fill:red` would give `A` the style
`B fill:red`, so the drawing would change in every version that counts (see
[Lists separated by commas](./compatibility.md#lists-separated-by-commas) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/comma-lists-without-space-kept]

Input
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/state/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
stateDiagram-v2
A   :::   highlight
state   f1   <<fork>>
state  ""   x
classDef  c   fill:red ,  stroke:blue
class   A,B   c
scale   350   width
hide empty description
```

Output
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/state/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
stateDiagram-v2
  A:::highlight
  state f1 <<fork>>
  state "" x
  classDef c fill: red, stroke: blue
  class A, B c
  scale 350 width
  hide empty description
```

Input
([whitespace-between-tokens/keyword-case-one-form-input.mmd](../tests/fixtures/state/whitespace-between-tokens/keyword-case-one-form-input.mmd)):

```mmd
stateDiagram-v2
STATE A {
B
}
Note Left Of A : x
HIDE EMPTY DESCRIPTION
```

Output
([whitespace-between-tokens/keyword-case-one-form-output.mmd](../tests/fixtures/state/whitespace-between-tokens/keyword-case-one-form-output.mmd)):

```mmd
stateDiagram-v2
  state A {
    B
  }
  note Left Of A : x
  hide empty description
```

### Arrow spacing

A transition has one space before and after its arrow: `A-->B` becomes
`A --> B`. Prettier prints an operator between two operands with one space on
each side; [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
transition arrow between its two ends the same spacing for spaces and tabs.

[fixture: arrow-spacing/spaced] [fixture: arrow-spacing/tabs-around-arrow]

Input
([arrow-spacing/spaced-input.mmd](../tests/fixtures/state/arrow-spacing/spaced-input.mmd)):

```mmd
stateDiagram-v2
[*]-->A
A-->B
B  -->   [*]
```

Output
([arrow-spacing/spaced-output.mmd](../tests/fixtures/state/arrow-spacing/spaced-output.mmd)):

```mmd
stateDiagram-v2
  [*] --> A
  A --> B
  B --> [*]
```

The words `scale`, `classDef`, `class`, `style`, `state`, `note`, and
`stateDiagram`, in any case, are keywords only when whitespace follows them, and
ids otherwise. A transition from an id spelled so, or from a state whose class
after `:::` is spelled so, keeps its arrow touching on both sides, as
`scale-->B`: `scale -->B` would start a scale statement, which every version of
mermaid.js that counts rejects, as it does the same form for `classDef`,
`class`, `note`, and `stateDiagram`, and for a state whose class after `:::` is
spelled so (`A:::state --> B`); `style --> B` is rejected by the later versions
that count, and `state --> B` is drawn as another statement (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: arrow-spacing/touching-before-keyword-kept] [fixture:
arrow-spacing/other-keyword-ids-touching-kept] [fixture:
arrow-spacing/label-after-keyword-id-spaced]

A description after such an id keeps its `:` touching the id. The description
follows step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is): the examples
in the documentation of the pinned mermaid.js write four touching colons against
one spaced colon, while
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the following
space for spaces and tabs, as Prettier prints CSS `color:red` as `color: red;`.

Input
([arrow-spacing/touching-before-keyword-kept-input.mmd](../tests/fixtures/state/arrow-spacing/touching-before-keyword-kept-input.mmd)):

```mmd
stateDiagram-v2
scale-->B
A-->style:waiting
style:waiting
A:::state-->B
```

Output
([arrow-spacing/touching-before-keyword-kept-output.mmd](../tests/fixtures/state/arrow-spacing/touching-before-keyword-kept-output.mmd)):

```mmd
stateDiagram-v2
  scale-->B
  A --> style: waiting
  style: waiting
  A:::state-->B
```

### Descriptions and labels

The `:` after `accTitle` and `accDescr` touches the keyword and has one space
after it: `accTitle  :  t` becomes `accTitle: t`, and a run of spaces and tabs
in the text of an `accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
while that of an `accTitle` stays as written, since every version that counts
draws the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
An accessibility line gives the diagram its one title or description, so its
colon is a key colon. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives that colon, for spaces and tabs, no preceding whitespace and one following
space.

[fixture: descriptions-and-labels/acc-text-runs-collapsed] [fixture:
descriptions-and-labels/acc-block-runs-collapsed] [fixture:
descriptions-and-labels/acctitle-runs-kept] [test: state accTitle runs beside
U+2028, U+2029, and U+00A0]

The `:` of a description touches the id of its state and has one space after it,
except as the next paragraph says: `A : waiting` becomes `A: waiting`. The
whitespace before it is the one that the examples in the documentation of
mermaid.js write at least twice as often as any other: the examples write 4
descriptions without a space before the `:` and 1 with one (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
The `:` of a transition label has one space on each side, with the same
exception after it, as the label stands between the transition and its text:
`A-->B:submit` becomes `A --> B : submit`. The examples write 13 labels with a
space before the `:` and 2 without, counted in the same way, which is more than
twice as often, so the label keeps the space. A directive between the id and the
`:` of a description is placed as under [Directives](#directives), where the gap
is printed as without the directive: `A %%{init: {}}%%: x` becomes
`A%%{init: {}}%%: x`.

[fixture: descriptions-and-labels/spaced] [fixture:
descriptions-and-labels/directive-between-id-and-colon]

Outside the body of a composite state or of an alias definition, a `%%` at the
start of a description or of a transition label that touches the `:`, also with
directives between the two, stays touching it: `A :%% c` becomes `A:%% c`, and
`A --> B:%% c` becomes `A --> B :%% c`. mermaid.js 10.9.8 and 11.7.0 read such a
`%%` there as the start of a comment and draw no text, while with one space
after the `:` they draw `%% c` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where whitespace is written between the two, it is printed as one space:
`A :  %% c` becomes `A: %% c`. In such a body, also in a nested one and after a
`--`, every version that counts draws the touching form as the form with one
space, so the space is added there, as in `A: %% c` for `A :%% c` in the body of
`state C {`, except in a diagram with a body whose `{` some of the versions that
count do not read, one in the rest of a line after a statement that starts with
a `%` word, or one that starts its line and that a `%%` comment touches (see
[Composite states](#composite-states)): which lines those versions read as
descriptions then changes, so the touching form stays everywhere in that
diagram.

[fixture: descriptions-and-labels/percent-after-colon-touching] [fixture:
descriptions-and-labels/percent-after-label-colon-touching] [fixture:
descriptions-and-labels/percent-after-colon-and-directive] [fixture:
descriptions-and-labels/percent-after-colon-and-space] [fixture:
descriptions-and-labels/percent-after-label-colon-and-directive] [fixture:
descriptions-and-labels/percent-after-label-colon-and-space] [fixture:
descriptions-and-labels/percent-after-colon-in-composite] [fixture:
descriptions-and-labels/percent-after-colon-and-directive-in-composite]
[fixture: descriptions-and-labels/percent-after-label-colon-in-composite]
[fixture: descriptions-and-labels/percent-after-colon-in-nested-composite]
[fixture: descriptions-and-labels/percent-after-colon-in-concurrency-region]
[fixture: descriptions-and-labels/percent-after-colon-in-alias-body] [fixture:
descriptions-and-labels/percent-after-colon-in-brace-with-comment-body]
[fixture:
descriptions-and-labels/percent-after-colon-in-body-nested-in-unopened-body]
[fixture:
descriptions-and-labels/percent-after-colon-in-body-after-unopened-body]
[fixture: descriptions-and-labels/percent-after-label-colon-in-unopened-body]
[fixture: descriptions-and-labels/percent-after-label-colon-in-commented-body]
[fixture:
descriptions-and-labels/several-descriptions-commented-composite-over-lines-runs-kept]

The `:` of a description after a class spelled as a keyword stays touching it:
`A:::style:x` becomes `A:::style: x`, because some of the versions that count
reject the form with a space before the `:` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: descriptions-and-labels/class-named-style-then-description-kept]

The text of a transition label, and of the description of a state that has one,
is kept as written, with its runs: a label that wraps draws them in some of the
versions that count (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The runs after a `;` that the line rule ignores stay too (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)):
`A : a  style:#x;  b` is printed `A: a  style:#x;  b`, and
`C --> D : a  style:#y;  b` is not changed.

[fixture: descriptions-and-labels/text-kept] [fixture:
descriptions-and-labels/long-text-kept] [fixture:
descriptions-and-labels/text-ignored-semicolon-runs-kept]

In a state that has two or more descriptions, each run of spaces and tabs inside
a description is printed as one space: mermaid.js draws each run of such a
description as one space, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space. A
statement that writes the state with a description adds one, and an alias
definition without a body adds its string, unless that is only whitespace, and,
after a `:`, the second description, also where they stand in different
composite states.

Only a description that every version that counts reads as one is counted and
printed so. Outside the body of a composite state or of an alias definition,
that leaves out a description that starts with a `%%` that touches its `:`,
which mermaid.js 10.9.8 and 11.7.0 read as a comment, and the descriptions on a
line of the top level from a statement that starts with a `%` word on, since
some of the versions that count read the rest of that line as a comment (a line
break inside a directive ends no line there). It also leaves out the string of
an alias definition whose id a `%%` comment follows on its line, since
mermaid.js 10.9.8 to 11.14.0 read the comment as a part of the id. It leaves out
both the string and the description after `:` of an alias definition whose id is
`[*]`: each composite state and region has a state of its own of that id, and
the formatter does not tell them apart.

None is counted in a diagram with a body whose `{` some of the versions that
count do not read (see above), since which lines they read as descriptions
changes there.

The runs stay in a text that sets `flowchart.htmlLabels` to `false`, where some
of the versions that count draw every space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and where a `classDef` or a `style` names `white-space` in lowercase, or
declares it or `white-space-collapse` with a value that can keep the runs, or
the frontmatter or a directive declares one that reaches the description. They
also stay in a description that holds a directive, a U+2028, or a U+2029, in one
with a `<pre>`, a `<textarea>`, a `<listing>`, an `<xmp>`, or a `<plaintext>`,
in one with a tag and, after it, a `=`, such as the target of a link, and in one
that holds a `$$…$$` formula, whose spaces can each be drawn.

[fixture: descriptions-and-labels/several-descriptions-runs-collapsed] [fixture:
aliases/description-string-runs-collapsed] [fixture:
descriptions-and-labels/several-descriptions-html-labels-false-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-style-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-attribute-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-equals-before-tag-runs-collapsed]
[fixture: descriptions-and-labels/several-descriptions-formula-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-percent-after-colon-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-percent-word-directive-line-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-percent-word-directive-line-alias-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-commented-composite-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-commented-composite-over-lines-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-commented-alias-body-over-lines-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-commented-composite-percent-word-inside-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-percent-word-line-split-in-unopened-body-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-start-alias-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-brace-with-comment-body-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-start-alias-second-description-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-percent-word-line-runs-kept]
[fixture: aliases/description-string-followed-by-comment-runs-kept] [fixture:
aliases/description-string-after-percent-word-runs-kept] [fixture:
aliases/blank-string-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-theme-css-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-directive-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-pre-runs-kept] [test: a U+2028
keeps the runs of a description of a state with two] [fixture:
descriptions-and-labels/several-descriptions-textarea-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-listing-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-xmp-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-plaintext-runs-kept] [fixture:
descriptions-and-labels/several-descriptions-white-space-collapse-runs-kept]
[fixture:
descriptions-and-labels/several-descriptions-style-statement-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-frontmatter-runs-kept]
[test: a U+2029 keeps the runs of a description of a state with two]

A description of only whitespace keeps the whitespace after its `:`: `A : `
gives no description, while `A :` is rejected.

[corpus fixture: state/gram-description-blank] [corpus fixture:
state/gram-description-colon-only] [fixture: descriptions-and-labels/blank-kept]

A description or a label that ends with `:` keeps the whitespace after it too:
`A : x: ` is accepted, while `A : x:` is rejected, since a description cannot
end with `:`.

[fixture: descriptions-and-labels/ending-colon-kept]

The whitespace is at the end of a line, so the examples are written as strings,
in which `\n` is a line break: `"stateDiagram-v2\nA : \n"` is printed as
`"stateDiagram-v2\n  A : \n"`, and `"stateDiagram-v2\nA : x: \nA-->B:y:  \n"` as
`"stateDiagram-v2\n  A: x: \n  A --> B : y:  \n"` (the fixtures are in the
[folder](../tests/fixtures/state/descriptions-and-labels): `blank-kept` and
`ending-colon-kept`).

Input
([descriptions-and-labels/spaced-input.mmd](../tests/fixtures/state/descriptions-and-labels/spaced-input.mmd)):

```mmd
stateDiagram-v2
A:waiting
A-->B:submit
B --> C :  approved
```

Output
([descriptions-and-labels/spaced-output.mmd](../tests/fixtures/state/descriptions-and-labels/spaced-output.mmd)):

```mmd
stateDiagram-v2
  A: waiting
  A --> B : submit
  B --> C : approved
```

On a line that holds a `;` that stays, whether whitespace follows the `:` is
kept as written, as in a class diagram (see [Labels](./class.md#labels)): the
line rule of mermaid.js reads a `:` followed directly by text up to a `#`. This
holds in the body of a composite state too: `A :%% c;` there is printed
`A:%% c;`. A `;` that the rule ignores at the end of a line is left out, and the
`:` is then spaced as any other: `mystyle --> B :#z;` is printed
`mystyle --> B : #z` (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: descriptions-and-labels/semicolon-line-kept] [fixture:
descriptions-and-labels/semicolon-line-space-after-colon-kept] [fixture:
descriptions-and-labels/percent-after-colon-on-semicolon-line-kept]

Input
([descriptions-and-labels/semicolon-line-kept-input.mmd](../tests/fixtures/state/descriptions-and-labels/semicolon-line-kept-input.mmd)):

```mmd
stateDiagram-v2
styleA :#f00;%%{x}%%
```

Output
([descriptions-and-labels/semicolon-line-kept-output.mmd](../tests/fixtures/state/descriptions-and-labels/semicolon-line-kept-output.mmd)):

```mmd
stateDiagram-v2
  styleA:#f00;%%{x}%%
```

### Notes

An ignored semicolon after a block note's header does not make that header hold
note text; the body uses the ordinary note layout.

[fixture: notes/header-ignored-semicolon]

What follows the id of a note on one line, its `:` and its text, is read by
mermaid.js from right after the id, without its first two characters, and
trimmed: `note left of A:hi` has the text `i`, and
`note right of A  : two spaces` the text `: two spaces`.

[fixture: notes/kept]

Where the first two characters are a `:` and a space or a tab, in either order,
the note is printed with the `:` after one space and the text after one space,
whatever whitespace was written there: `note right of A: x` and
`note left of A\t:\tz` are printed `note right of A : x` and
`note left of A : z`. The text of a note belongs to the note, and a second line
adds a second note, so the colon is not the colon of a key; the one example that
writes a space after the colon writes a space before it (step 3 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is); counted as
under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
The whitespace inside the text stays, since a note that wraps draws its runs in
some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The Db and the figure are the same.

[fixture: notes/colon-and-text-spaced] [fixture: notes/long-text-kept] [fixture:
notes/non-ascii-text-spaced]

A comment or a directive in the text stays where it is, and the colon is spaced
in the same way. A note without text keeps the one space after the `:`, since
mermaid.js rejects the line without it.

[fixture: notes/colon-spaced-before-percent-signs] [fixture:
notes/empty-text-one-space]

Any other start stays as written, and so does a note with a control character,
such as the line feed of a directive written over two lines, or with a
whitespace character other than a space or a tab.

[fixture: notes/colon-and-text-kept]

In `note left of A:h` the `:` and the `h` are the two characters that mermaid.js
drops, so the note has no text, and the whitespace after the `h` is dropped.
After mermaid.js discards `:` and `h` in `note left of A:h`, the note has no
text, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes the
trailing spaces and tabs outside its value.

[fixture: notes/one-character-text-kept] [corpus fixture:
state/lex-note-colon-then-one-character]

The whitespace before the id becomes one space. A text that mermaid.js does not
read right after the position, as in `note left of%%x A`, keeps touching the
position. A note id follows its position with one space for spaces and tabs
under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark). With `%%x`
touching the position, mermaid.js ignores it and reads the following id;
whitespace before `%%x` makes the id empty, and some of the versions that count
reject this note on one line. The ignored text therefore stays touching the
position (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: state/lex-note-id-ignored-percent-after-position] [corpus
fixture: state/lex-note-id-percent-after-space]

[fixture: notes/kept]

The pinned Mermaid renders `stateDiagram-v2` notes as Markdown labels, setting
`labelType` to `markdown` in
[`dataFetcher.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/state/dataFetcher.ts#L380-L386).
This is limited Markdown support: lists fall back to their source text instead
of a list layout in
[`handle-markdown-text.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/handle-markdown-text.ts#L120-L145).
The formatter reads notes with Marked, the Markdown parser that mermaid.js uses
for these labels, and takes from it only how the body divides: whether it is a
single paragraph rather than a list, a heading, a code block, or another block,
and which inline forms the paragraph holds. It does not run the Markdown
formatter on note contents; the rules below only align supported paragraph
margins while preserving the remaining body text.

[fixture: notes/markdown-code-kept] [fixture:
notes/markdown-unordered-list-kept]

mermaid.js trims the text of a note over lines, so the spaces and tabs of the
blank lines before and after the text, and those at the end of its last line,
draw nothing. Where the body starts after a single-line header, `end note`
starts its own line, and the note holds no comment and no directive but on its
header line, [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops
them: those blank lines print as empty lines, and the last line ends at its last
character.

[fixture: notes/over-lines-text-ends-trimmed] [fixture:
notes/over-lines-block-text-ends-trimmed] [fixture: notes/prose-trailing-spaces]
[fixture: notes/whitespace-only-body] [fixture: notes/later-tab-margin-kept]
[fixture: notes/over-lines-semicolon-text-ends-trimmed] [fixture:
notes/over-lines-comment-text-ends-kept] [fixture:
notes/over-lines-directive-text-ends-kept] [fixture:
notes/over-lines-directive-on-header-line]

For a note whose body starts after a single-line header, with `end note`
starting its own line, align every content line of a single paragraph one level
inside the note, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts the lines inside a block one level deeper than the line that opens it. The
drawing checks below establish where changing these margins preserves the note.
Replace leading ASCII spaces with the body indentation; the first content line
may also have leading tabs, which Mermaid trims. Later lines with a tab in their
margin fall outside this paragraph rule. Preserve the remaining text, line
breaks, and the trailing spaces of each line but the last. Use ASCII spaces even
with `useTabs`: a tab in the margin of a later line is a part of the text, and a
note that wraps draws it in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and the first line takes the margin of the later ones. Use no leading spaces at
`tabWidth: 0`. Nesting and `tabWidth` determine the body level.

[fixture: notes/payment-prose] [fixture: notes/prose-nested-four] [fixture:
notes/prose-use-tabs] [fixture: notes/long-prose-use-tabs] [fixture:
notes/prose-zero-width] [fixture: notes/prose-one-trailing-space] [fixture:
notes/prose-tab-margin-kept] [fixture: notes/over-lines-text-ends-trimmed]
[fixture: notes/later-tab-margin-kept]

Where a style sheet of the settings declares `white-space` in a rule other than
the rule of the figure, only the first content line is aligned: the margins of
the later lines then reach the label, and some of the versions that count draw
them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: notes/white-space-declared-margins-kept]

Only ordinary text, inline emphasis, backtick code closed on the same physical
line, bare autolinks on one physical line, and exact `<br/>` forms after other
text on that line qualify within the paragraph. Their contents stay written;
only line margins align.

[fixture: notes/inline-emphasis-margins] [fixture: notes/inline-code-margins]
[fixture: notes/inline-br-margins] [fixture: notes/autolink-margins]

Text such as `+Cash` and `#Heading` aligns when Marked reads it as ordinary
paragraph text.

[fixture: notes/plain-block-like-text]

For this paragraph check, use the input body with its written margins when the
configured body indentation has at least four spaces. Markers that Marked reads
as literal paragraph continuations may then align. With fewer than four spaces,
check the input content after removing each content line's leading ASCII-space
and tab padding. Preserve later margins if this exposes a list, a setext
heading, or another form outside the supported paragraph: aligning the later
margins of the list changes the drawing in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: notes/markdown-unordered-list-kept] [fixture:
notes/markdown-ordered-list-kept] [fixture:
notes/markdown-ordered-parenthesis-kept] [fixture:
notes/literal-markers-zero-width] [fixture:
notes/marker-at-paragraph-boundary-kept] [fixture:
notes/literal-setext-zero-width]

For bodies outside this paragraph rule, align only the first physical body line
when it is nonempty and starts with only ASCII-space/tab padding.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the trimmed
first line one level deeper than `note`, as Prettier indents `x();` inside
`if (a) { ... }`; later value lines keep margins that can affect their drawing.
Mermaid trims that margin, while later margins can affect the drawing. Use the
configured body indentation, as for eligible paragraphs. Do not infer a
different indentation from protected later lines: their authored margins are
part of the body text and may affect rendering. This rule applies with or
without later content lines, and with any later margins.

[fixture: notes/backslash-margins-kept] [fixture:
notes/protected-tab-margins-kept] [fixture:
notes/heading-at-paragraph-boundary-kept] [fixture: notes/markdown-code-kept]
[fixture: notes/single-markup-row] [test: U+00A0 at the start of a later note
row]

Keep every later margin as written; for example, indenting the inside of `<pre>`
can change the drawing. Where the first row is blank, or starts with whitespace
other than ASCII spaces and tabs, no margin is aligned.

[fixture: notes/html-note-kept] [fixture: notes/html-pre-first-line] [fixture:
notes/whitespace-only-body] [fixture: notes/html-break-first-line] [fixture:
notes/html-first-line-tabs] [fixture: notes/html-first-line-zero-width]
[fixture: notes/first-tab-markup-margin]

Mermaid keeps the margins in the Db, so the Db of the printed note differs from
the Db of the written note, but it draws the same figure. The later lines of an
eligible paragraph stand one level deeper than the line of `note`, as lines
inside a block of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark),
since the figure is the same whatever their margins; the other later lines keep
their margins as written. The first line, whose margin mermaid.js trims, is a
line inside a block of rule 1, one level deeper than the line of `note`. Both
texts of each fixture of this section whose printed note differs from the
written one were drawn with pinned mermaid.js in Chromium, after the state that
the note refers to was declared where the fixture does not declare it, and with
`handDrawnSeed` set, since the lines of the box of a note are random otherwise.
The SVG, without the generated ids, and the pixels were the same, except for
`notes/over-lines-empty-id-kept`, whose note refers to an empty id and which
pinned mermaid.js cannot draw in either form. A note whose first line, and one
whose later lines, had other margins were also drawn the same by the versions
that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The tests compare the Db of the printed text with the margins of the notes
restored from the Db of the written text (`stateDbForFormattingComparison` in
`tests/state-note-margins.ts`). When the pinned mermaid.js is updated, draw both
texts of each fixture again before the exception stays.

For example, the first line of the following note uses the configured four
spaces. The trimmed first line follows the Lines inside a block row of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier indents
`x();` two spaces between `if (a) {` and `}`. Its blank-separated later
paragraphs retain their two spaces: moving them to four spaces changes the
drawing in some of the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Keeping all three lines at two spaces would also preserve rendering, but this
formatter uses the configured body indentation for the trimmed first line rather
than adopting an authored margin.

Output
([notes/over-lines-empty-lines-kept-output.mmd](../tests/fixtures/state/notes/over-lines-empty-lines-kept-output.mmd)):

```mmd
stateDiagram-v2
  A
  note right of A
    one

  two


  three
  end note
  B
```

Likewise, a line after a backslash can retain twelve spaces while the trimmed
first line uses the configured four. Moving the later line to four spaces
changes the drawing; copying its twelve spaces to the first line would only
introduce excessive indentation.

[fixture: notes/backslash-margins-kept]

Output
([notes/html-note-kept-output.mmd](../tests/fixtures/state/notes/html-note-kept-output.mmd)):

```mmd
stateDiagram-v2
  Paid
  note right of Paid
    Payment<br/>confirmed
    Receipt sent
  end note
```

Statements or trivia before `note` or after `end note` do not prevent ordinary
paragraph alignment.

[fixture: notes/prose-adjacent-header] [fixture: notes/prose-adjacent-closer]
[fixture: notes/prose-closer-comment] [fixture: notes/prose-header-directive]

Notes containing comments or protected joining regions, or a directive after
their header line, keep their complete bodies as written. A directive on the
header line does not have this effect: mermaid.js removes it before it reads the
note. Nor does a `;` after the id on that line that does not start the text: it
is a part of the id, or the line rule ignores it. A body that holds a `;`, also
in a semicolon-terminated entity, is aligned as any other: `x;y` with any margin
is printed one level inside the header. The first line of a kept body keeps its
margin as written.

[fixture: comments/text-in-note-lines-kept] [fixture:
notes/over-lines-directive-on-header-line] [fixture:
notes/over-lines-directive-on-header-line-end-spaces] [fixture:
notes/one-line-body-with-semicolon-aligned] [fixture:
notes/several-line-body-with-semicolon-aligned] [fixture:
notes/header-line-semicolon-aligned] [fixture: notes/header-ignored-semicolon]
[corpus fixture: state/tokens-note-block-ignored-semicolon]

Except for that trimmed first-row margin, keep blank-separated paragraphs, block
syntax, fenced or multiline code, strikethrough, general HTML, bracketed links,
links enclosed in angle brackets, backslashes and whitespace other than ASCII
spaces within content lines. Marked recognizes block syntax, including lists and
headings. These margins can appear in rendered text when Mermaid displays a
block's source literally. For example, increasing two spaces after a blank line
to four changes three displayed paragraphs into a different layout in some of
the versions that count. This does not reformat general Markdown.

[fixture: notes/over-lines-empty-lines-kept] [fixture:
notes/list-body-margin-kept] [fixture: notes/heading-at-paragraph-boundary-kept]
[fixture: notes/markdown-heading-kept] [fixture: notes/markdown-code-kept]
[fixture: notes/code-spanning-lines-kept] [fixture:
notes/strikethrough-spanning-lines-kept] [fixture:
notes/link-spanning-lines-kept] [fixture: notes/backslash-margins-kept]
[fixture: notes/angle-link-margins-kept] [fixture:
notes/markdown-empty-ordered-dot-kept] [fixture:
notes/markdown-empty-ordered-parenthesis-kept] [test: U+00A0 at the start of a
later note row] [test: U+2028 on a later note row] [test: U+2029 on a later note
row]

A line ending in two or more ASCII spaces before another content line is a
Markdown hard break: keep its trailing spaces and subsequent body lines as
written, but for the whitespace at the end of the text, aligning only the
trimmed first-row margin when eligible. One trailing space on an earlier line
stays written when the body margin is aligned: some versions that count give the
space a width where they wrap the text of a note, so removing it can change the
width of the note or move a word to another line. mermaid.js removes only the
text's outer whitespace, as the specification records.

[fixture: notes/prose-trailing-spaces] [fixture: notes/prose-one-trailing-space]
[fixture: notes/over-lines-wide-line-space-kept]

Mermaid preserves leading whitespace after internal newlines in raw
`notes[].text`. The permitted ASCII-space prefix changes are therefore a limited
Db exception, with rendering preserved; parser, specification and recorded
Mermaid readings stay unchanged. Other multiline note bodies retain their
written columns apart from the eligible first-row margin.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts `end note` at
the level of the note, as Prettier prints the lines inside a block. The
whitespace after the id on the header line is dropped where nothing follows it
on that line, and stays before a directive there. The spaces and tabs after a
directive that ends that line are dropped, under the same
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), and so are those at
the end of a comment on that line, except after a `%%` with nothing else after
it where [A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them.

[fixture: notes/over-lines] [fixture: notes/over-lines-first-line-column-kept]
[fixture: notes/over-lines-text-ends-trimmed] [fixture:
notes/over-lines-directive-on-header-line] [fixture:
notes/header-directive-before-id-spaces-dropped] [fixture:
notes/header-directive-before-id-comment-body-spaces-dropped] [fixture:
notes/header-comment-line-before-id-spaces-dropped] [fixture:
notes/over-lines-end-note-indentation-set] [fixture:
notes/over-lines-in-composite] [fixture: notes/over-lines-empty-lines-kept]

A note over lines with no text, as in `note right of A` followed by a line
`end note`, is accepted with the empty text, and prints its two lines. On one
line, the same note is `note right of A : `, which mermaid.js rejects without
the space at its end, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts no space at the
end of a line.

[fixture: notes/over-lines-empty] [corpus fixture: state/lex-note-block-empty]

When the text of a note over lines starts on the line of its id, as in
`note right of A text`, the first row of the text is on that line, and Mermaid
trims only the margin of that row: the margins of the later rows are part of the
text and stay as written, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts `end note` at
the level of the note, as Prettier prints the lines inside a block.

[fixture: notes/over-lines-text-on-id-line-kept] [fixture:
notes/header-line-semicolon-after-space-kept]

A `%%` after the id is not a comment: mermaid.js reads it as the start of the
text. The spaces and tabs at the end of the last row of such a text, and on the
blank rows after it, are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), since mermaid.js
trims the text.

[fixture: notes/over-lines-percent-on-id-line]

The same holds when the id is empty: in `note left of %%x`, mermaid.js reads the
`%%x` as the start of the text.

[fixture: notes/over-lines-empty-id-kept] [corpus fixture:
state/lex-note-id-percent-block]

A note on one line with no text keeps the whitespace after its `:`, as a
description does: `note left of A : ` is accepted, while `note left of A :` is
rejected; so does a note with two whitespace characters before the `:` and
nothing after it, whose text is the `:` alone.

[fixture: notes/blank-text-kept]

The quotes of a floating note are kept as written. The text between them is kept
with its whitespace: `note ""floating" as N` has the text `floating`, and
`note "  floating   text  " as N` stays.

[fixture: notes/floating-note-text-whitespace-kept] [fixture: notes/over-lines]

The `as` of a floating note stands after one space, and so does the id after it,
also where they touched: `note "t"as N` and `note "t" asN` are printed
`note "t" as N`. mermaid.js reads the three spellings the same, and the `as` and
the id of an alias definition are printed in the same way (see
[Aliases](#aliases)). A floating note uses `as` between its quoted text and its
id, like a keyword between two things in Prettier;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that keyword
one space for spaces and tabs on each side. A directive in the gap is placed as
under [Directives](#directives), and a U+2028 or U+2029 stays where it is.

[fixture: notes/floating-note-as-gaps-spaced] [fixture:
notes/floating-note-as-beside-directive] [test: U+2028 before the `as` of a
floating note] [test: U+2029 between the `as` and the id of a floating note]

Input ([notes/kept-input.mmd](../tests/fixtures/state/notes/kept-input.mmd)):

```mmd
stateDiagram-v2
A
note left of A:hi
note right of A  : two spaces
note left of%%x   A : t
note left of    A : x
```

Output ([notes/kept-output.mmd](../tests/fixtures/state/notes/kept-output.mmd)):

```mmd
stateDiagram-v2
  A
  note left of A:hi
  note right of A  : two spaces
  note left of%%x A : t
  note left of A : x
```

Input
([notes/payment-prose-input.mmd](../tests/fixtures/state/notes/payment-prose-input.mmd)):

```mmd
stateDiagram-v2
    note right of Paid
        Payment can be card,
            wallet, or bank transfer
    end note
```

Output
([notes/payment-prose-output.mmd](../tests/fixtures/state/notes/payment-prose-output.mmd)):

```mmd
stateDiagram-v2
  note right of Paid
    Payment can be card,
    wallet, or bank transfer
  end note
```

Input
([notes/over-lines-input.mmd](../tests/fixtures/state/notes/over-lines-input.mmd)):

```mmd
stateDiagram-v2
A
note right of A
  first line
    second line
      end note
note ""floating" as N
```

Output
([notes/over-lines-output.mmd](../tests/fixtures/state/notes/over-lines-output.mmd)):

```mmd
stateDiagram-v2
  A
  note right of A
    first line
    second line
  end note
  note ""floating" as N
```

### Aliases

The string, the `as`, and the id of an alias definition have one space between
them, also where they were written touching. Prettier separates a keyword
between two things with one space on each side;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the alias `as`
the same spacing for spaces and tabs.

[fixture: aliases/second-description-leading-whitespace] [fixture:
aliases/tabs-between-parts] [fixture: aliases/id-kept]

The `""` that it does not read before and after the string stand apart from it
in the same way. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives that space for spaces and tabs too, as between values that follow one
another: Prettier prints `content:"a""b"` as `content: "a" "b";` in CSS. `asA`
is no `as`, and is rejected. The `:` before the second description has one space
on each side. No example in the documentation of mermaid.js writes a second
description, so the colon is printed as a mark that stands between two things
(step 3 of [Which kind a colon is](./printed-form.md#which-kind-a-colon-is)),
and [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it one
space on each side, as Prettier prints `y=c?d:e` as `y = c ? d : e;`. mermaid.js
draws the second description, the text after the `:`, without the spaces and
tabs at its start and at its end, so the ones at its start are printed as that
one space and the ones at its end are left out: `state "d" as A :two` and
`state "d" as A :   two   ` are both printed `state "d" as A : two` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
The directives that start the description stand one space apart from the `:`,
from each other, and from the text after them. The rest of the description is
kept as written, but for the runs of spaces and tabs of a state that has two or
more descriptions (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A no-break space at its end stays, since removing it changes the drawing (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
Where the description starts with a no-break space or another whitespace
character that is no space or tab, what is written between the `:` and that
character stays. Where it starts with a second `:`, which leaves it empty, what
is written after the first `:` stays. Where a declared `white-space` reaches the
description, or a `classDef` or a `style` of the diagram holds a style that
names `white-space` in lowercase, whatever its value, or declares `white-space`
or `white-space-collapse` with a value that can keep the runs, the whitespace at
both ends is kept as written, since mermaid.js draws it where the declaration
reaches the description. Where the `:` touches a `#` on a line that the line
rule may read, what is written after the `:` stays, since a space there changes
whether mermaid.js ignores the `;` at the end of the line:
`state "d" as A style :#x;` draws `#x`, and with a space `&x;`.

[fixture: aliases/runs-of-two-states-with-one-description-each-kept] [fixture:
aliases/runs-of-an-alias-and-a-description-line-collapsed]

[fixture: aliases/second-description-leading-whitespace] [fixture:
aliases/second-description-leading-tab] [fixture:
aliases/second-description-leading-directive] [fixture:
aliases/second-description-trailing-whitespace-dropped] [fixture:
aliases/second-description-trailing-tab-dropped] [fixture:
aliases/second-description-second-colon] [fixture:
aliases/second-description-white-space-kept] [test: a no-break space before the
second description of a state with an alias] [fixture:
aliases/second-description-line-rule-colon-kept] [fixture:
aliases/second-description-white-space-classdef-kept] [fixture:
aliases/second-description-white-space-collapse-kept] [fixture:
aliases/second-description-white-space-style-kept] [fixture:
aliases/second-description-white-space-normal-kept] [fixture:
aliases/second-description-white-space-collapse-value-collapsed] [fixture:
aliases/second-description-white-space-nested-classdef-kept] [test: a second
description of an alias that a directive ends with blanks on a U+2028 line]
[test: a second description of an alias with blanks around its text and a
directive on a U+2028 line]

In a state that has two or more descriptions, counted as
[Descriptions and labels](#descriptions-and-labels) says, each run of spaces and
tabs inside the second description is printed as one space, with the exceptions
that the section names. In a state that has fewer, and in a description that is
not counted, the runs stay as written. Where a run stays, the one before a
directive that a U+2028 or a U+2029 cuts is printed as one space where the
drawing does not show the run (see
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)).
The directives that end it are printed with one space before each that has
spaces or tabs before it, and the spaces and tabs after the last one are left
out: `state "d" as A : x   %%{x}%%  ` is printed `state "d" as A : x %%{x}%%`. A
directive is a mark of the kind of a block comment, and Prettier prints a block
comment that follows something on its line with one space before it and with
nothing after the last one at the end of the line (`x = 1;   /* c */   ` is
printed `x = 1; /* c */`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
before each directive that has spaces or tabs before it, and removes the spaces
and tabs after the last directive at the end of the line. A description of
spaces and tabs only, and one that holds a `;`, stay as written. A second
description of three spaces after `state "d" as A :` stays, since some of the
versions of mermaid.js that count draw a different figure structure when those
spaces are removed (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: state/db-alias-colon-spaces-second] [fixture:
aliases/second-description-inner-run-collapsed] [fixture:
aliases/second-description-trailing-directive-blanks-dropped] [fixture:
aliases/second-description-two-directives-trailing-blanks-dropped] [fixture:
aliases/second-description-blank-kept] [fixture:
aliases/second-description-semicolon-kept] [test: a no-break space at the end of
the second description of a state with an alias] [test: a run before a cut
directive in a state description before a second colon] [test: a run before a
cut directive in a state description without HTML labels]

The whitespace before the `:` becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this colon one
preceding space for spaces and tabs as a mark between two things, as Prettier
prints `y=c?d:e` as `y = c ? d : e;`; the text after it is the description.

Input
([aliases/second-description-leading-whitespace-input.mmd](../tests/fixtures/state/aliases/second-description-leading-whitespace-input.mmd)):

```mmd
stateDiagram-v2
state "Long name"as A:short
state "d"  as   B :  two spaces
state ""  "y"""as C
state "d"as D{
E
}
state "d" as F
```

Output
([aliases/second-description-leading-whitespace-output.mmd](../tests/fixtures/state/aliases/second-description-leading-whitespace-output.mmd)):

```mmd
stateDiagram-v2
  state "Long name" as A : short
  state "d" as B : two spaces
  state "" "y" "" as C
  state "d" as D {
    E
  }
  state "d" as F
```

### Pseudostates

A pseudostate mark, `<<fork>>`, `<<join>>`, `<<choice>>`, or the same words in
`[[ ]]`, has one space before it, also where it was written touching its name.
The space reads better, as
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) allows: it
shows where the name ends and where the mark begins, so that the two read as
units of their own. Every version that counts draws the touching and the spaced
form the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[corpus fixture: state/lex-fork-spaced-id] [corpus fixture:
state/lex-choice-square-brackets] [fixture: pseudostates/mark-spaced] [fixture:
pseudostates/all-marks-spaced]

Input
([pseudostates/mark-spaced-input.mmd](../tests/fixtures/state/pseudostates/mark-spaced-input.mmd)):

```mmd
stateDiagram-v2
state f1<<fork>>
state   c   [[choice]]
state f 1<<join>>
```

Output
([pseudostates/mark-spaced-output.mmd](../tests/fixtures/state/pseudostates/mark-spaced-output.mmd)):

```mmd
stateDiagram-v2
  state f1 <<fork>>
  state c [[choice]]
  state f 1 <<join>>
```

### Comments

A comment on a line of its own, `%%` or `#`, stands at the level of the
statements around it, and its text is kept as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. The leading and internal gaps in
standalone comment text stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written.

[fixture: comments/kept] [fixture: comments/text-kept] [fixture:
comments/before-closing-brace]

A comment after a statement stays on its line. A comment that touches what
precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: comments/kept] [fixture: comments/hash-after-statement-kept] [fixture:
comments/after-brace-kept] [fixture: statements-one-per-line/split-then-comment]
[fixture: comments/after-last-statement-without-line-break] [fixture:
comments/header-comment-without-line-break]

In a description, a label, a note, and a style, `%%` and `#` are part of the
text.

[fixture: comments/text-in-values-kept] [fixture:
comments/text-in-note-lines-kept]

Input
([comments/kept-input.mmd](../tests/fixtures/state/comments/kept-input.mmd)):

```mmd
stateDiagram-v2
%% a comment line
A --> B %% after a transition
A --> C%%touching
# a hash comment
state D {
        %% in a body
E
}
```

Output
([comments/kept-output.mmd](../tests/fixtures/state/comments/kept-output.mmd)):

```mmd
stateDiagram-v2
  %% a comment line
  A --> B %% after a transition
  A --> C %%touching
  # a hash comment
  state D {
    %% in a body
    E
  }
```

A comment line or a directive line before the header stands at the first column,
which reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: indentation/comment-before-the-header-at-the-first-column] [fixture:
indentation/directive-before-the-header-at-the-first-column]

### Directives

A directive on a line of its own stands at the level of the statements around
it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. A directive within a printed line is
placed as in a flowchart: the gap is printed as without the directive, and the
directive has a space on each side where the gap has a space.

[fixture: directives/kept] [fixture: directives/before-header] [fixture:
directives/after-statement] [fixture: directives/whitespace-on-each-side]

The spaces and tabs between a directive and a description block that stays on
the line of the header, of another statement, or of a closing are printed as one
space, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the
space before the directive.

[fixture: directives/before-header-line-description-block-spaced] [fixture:
directives/before-description-block-after-closing-spaced] [fixture:
directives/before-description-block-after-statement-spaced]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture: state/directives/split-directive-gap]

Input
([directives/kept-input.mmd](../tests/fixtures/state/directives/kept-input.mmd)):

```mmd
stateDiagram-v2
%%{init: {}}%%
state A {
%%{init: {}}%%
B
}
Foo%%{init: {}}%% --> B
```

Output
([directives/kept-output.mmd](../tests/fixtures/state/directives/kept-output.mmd)):

```mmd
stateDiagram-v2
  %%{init: {}}%%
  state A {
    %%{init: {}}%%
    B
  }
  Foo %%{init: {}}%% --> B
```

A directive line before the header stands at the first column, which reads
better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: indentation/directive-before-the-header-at-the-first-column]

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style A fill:#F9F,stroke:#ABCDEF` is printed
`style A fill: #f9f, stroke: #abcdef`. The colors in the styles of the `style`
and `classDef` statements of a state diagram are printed so. A color is a `#`
and 3, 4, 6, or 8 hexadecimal digits that stand alone in the value of a style;
it is never shortened, and a text that is no color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written] [fixture:
state/colors/color-directive-in-url-name-kept]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill]

A `style` statement whose styles hold no second `:` keeps its colors as written
(`style A fill:#ABC` is printed `style A fill: #ABC`), because the oldest
version of mermaid.js that counts draws the line as text, as a description of a
state (see [Whitespace between tokens](#whitespace-between-tokens) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
the `classDef` statement follows the color rule above.

[fixture: colors/style-read-as-description-kept] [fixture:
colors/style-read-as-description-kept-v1]

A hexadecimal color immediately followed by a `;` that the line rule does not
ignore keeps its case, since lower-casing it changes the figure in 11.7.0,
11.17.2, 12.0.0, and 12.3.0 (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):
`classDef k fill: #F9F;` and `classDef k fill:#F9F;;` keep `#F9F`. The `;` may
stand before a directive and a later `;` that the line rule ignores, whether
nothing, a space, or a form feed follows that later `;`:
`classDef k fill:#F9F;%%{init: {}}%%;` keeps `#F9F`.

[fixture: colors/kept-entity-classdef] [fixture:
colors/kept-entity-classdef-multiple] [fixture: colors/kept-entity-style]
[fixture: colors/kept-entity-classdef-spaced] [fixture:
colors/kept-entity-classdef-doubled-semicolons] [fixture:
colors/kept-entity-style-doubled-semicolons] [test: state classDef entity before
a directive and an ignored semicolon with a form feed] [test: state classDef
final entity before a directive and an ignored semicolon with a form feed]
[test: state style entity before a directive and an ignored semicolon with a
form feed]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/state/colors/colors-in-lower-case-input.mmd)):

```mmd
stateDiagram-v2
A --> B
classDef c fill:#DEADBE,color:#C0FFEE
class B c
style A fill:#F9F,stroke:#ABCDEF
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/state/colors/colors-in-lower-case-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  classDef c fill: #deadbe, color: #c0ffee
  class B c
  style A fill: #f9f, stroke: #abcdef
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/state/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
stateDiagram-v2
A --> B
style A fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/state/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  style A fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
```

### Frontmatter YAML

As in a flowchart: the YAML between the `---` lines is formatted with Prettier's
YAML formatter where that is safe (see
[Frontmatter YAML](./flowchart.md#frontmatter-yaml)).

[corpus fixture: state/div-frontmatter-invalid-yaml] [corpus fixture:
state/div-html-tag-starts-in-frontmatter-description] [fixture:
frontmatter-yaml/formatted] [fixture: frontmatter-yaml/html-tag-kept] [fixture:
frontmatter-yaml/delimiter-line-kept] [fixture:
frontmatter-yaml/closing-delimiter-whitespace] [fixture:
frontmatter-yaml/indented-delimiters]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/state/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
stateDiagram-v2
A --> B
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/state/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
stateDiagram-v2
  A --> B
```

### Multi-line values

Align the lines of an `accDescr { ... }` body one step inside the line that
holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
this level: mermaid.js reads these lines without their indentation, so they are
lines inside a block, one level deeper than the line that opens it. A separate
`}` stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block. mermaid.js discards the indentation after a line feed
from the description.

[fixture: multi-line-values/kept] [fixture:
multi-line-values/accdescr-block-single-line] [fixture:
multi-line-values/accdescr-block-empty-and-comment-lines-kept]

A closed block with no text prints `{}` internally: `accDescr { }` becomes
`accDescr {}`, including whitespace runs, line breaks and Unicode whitespace
(also U+2028 and U+2029) inside the braces; an already empty interior stays
empty, and the keyword and opening brace have one space between them. The form
follows [flowchart's accessibility lines](./flowchart.md#accessibility-lines),
agentflow and usecase. An `accDescr` opening brace starts a block after its
keyword, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
that brace one space before it for spaces and tabs. A prior description stays in
the Db.

[fixture: multi-line-values/empty-description-interiors] [test: accessibility
revisions: state empty-description-nbsp]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. Unclosed blocks stay open. A block on one line that holds only
directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: multi-line-values/empty-description-trivia-kept] [corpus fixture:
state/lex-acc-descr-block-unclosed]

The lines of an unclosed block are aligned as those of a closed one, up to the
end of the text, and no `}` is added.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the lines of an
unclosed description block one level deeper than its opening line, as Prettier
prints the lines of a nested YAML mapping one level deeper than its key, with no
closing line. The last character of an unclosed block belongs to its text, so
the runs of `accDescr {a   b style:#x  ;  ;x` stay as they do in the closed
block with that text.

[fixture: multi-line-values/unclosed-block-aligned] [fixture:
multi-line-values/unclosed-block-runs-before-semicolons-kept]

Block note paragraphs follow the restricted [Notes](#notes) rule.

[fixture: notes/payment-prose]

The text of a floating note written over several lines stays as written.

[fixture: multi-line-values/kept] [fixture:
multi-line-values/floating-note-empty-line-kept]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
A block on one line with a comment after its `}` stays a block, with one space
inside each brace: `accDescr {a} %% c` is printed `accDescr { a } %% c`. After
the colon of `accDescr:`, every version that counts would read `%% c` as a part
of the description, and draw it.

[fixture: multi-line-values/block-text-on-one-line-padded] [fixture:
multi-line-values/block-then-comment-kept]

Input
([multi-line-values/kept-input.mmd](../tests/fixtures/state/multi-line-values/kept-input.mmd)):

```mmd
stateDiagram-v2
accDescr {
  one
    two
      }
note "line one
  line two" as N
```

Output
([multi-line-values/kept-output.mmd](../tests/fixtures/state/multi-line-values/kept-output.mmd)):

```mmd
stateDiagram-v2
  accDescr {
    one
    two
  }
  note "line one
  line two" as N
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
U+2029 is dropped with the whitespace beside it, and the whitespace before a `;`
that the line rule ignores is printed as one space. Where such a `;` stands on
the line that holds both `accDescr` and the `{`, the block stays as written if a
U+2028 or a U+2029 follows it on that line, or if another `;`, with only
whitespace and directives between them, stands before it. Where only whitespace
other than a U+2028 or a U+2029 follows such a `;` up to a `}` on its line, the
whitespace before the `;` is not printed; the same holds where directives stand
among that whitespace and text stands on the line of the `{`. The block stays as
written, though, after another `;` with only whitespace and directives between
them. Where the block does not stay as written and no directive follows the `;`,
one space stands before the `}` where whitespace stood on either side of the
`;`. The formatter keeps a whitespace character other than a space, a tab, or a
form feed at the end of a line of text, such as a no-break space, as written
where the block keeps its braces and something other than whitespace follows it
before the `}`. Elsewhere, and where the only line of text stands on the line of
the `{`, it prints it as it prints spaces and tabs there. At the end of a line
of text other than the last, a no-break space and a U+3000 change the accessible
text, so they stay as written.

[test: accessibility blocks: state runs before an ignored semicolon that text
follows] [test: accessibility blocks: state runs before an ignored semicolon in
a text of two lines] [test: accessibility blocks: state runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: state
no-break space before a comment line stays] [test: accessibility blocks: state
no-break space before a directive line after text stays] [test: accessibility
blocks: state no-break space in a block printed with the colon is left out]
[test: accessibility blocks: state no-break space on the line of the brace
before a comment line] [fixture:
multi-line-values/block-run-before-ignored-semicolon] [fixture:
multi-line-values/block-trailing-whitespace] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: state no-break-space-at-line-ends] [test: accessibility blocks: state
line-separator-after-the-opening-brace] [test: accessibility blocks: state
whitespace-before-line-separators-kept] [test: accessibility blocks: state
whitespace-at-the-end-of-the-text] [test: accessibility blocks: state line
joined by a comment line keeps its spaces] [test: accessibility blocks: state
line joined by a comment line before the brace]

A `{` that stands on a line of its own, after the `accDescr` line, a comment, or
a directive, stands one level deeper than the statement. The lines between the
braces stand one level deeper than the `{`, and the closing `}` stands at the
level of the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this, as Prettier prints the closing line of a block at the level of the
line that opens it.

[fixture: multi-line-values/brace-on-a-later-line] [fixture:
multi-line-values/brace-on-a-later-line-unclosed] [fixture:
multi-line-values/brace-on-the-next-line] [fixture:
multi-line-values/brace-after-a-directive]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body.

[fixture: multi-line-values/blank-line-run-collapsed] [fixture:
multi-line-values/blank-lines-at-the-start-dropped] [fixture:
multi-line-values/blank-lines-at-the-end-dropped]

### Semicolons at the end of a style statement

When a style contains removed text, its colon spacing stays as written while an
eligible final semicolon of a `classDef` is dropped or one of a `style` stays,
each for the reason that this section gives for the statement without removed
text. A colon inside a directive is not a CSS colon, and a directive does not
interrupt an escape before the style's colon.

[fixture: semicolons-at-the-end-of-a-style-statement/directive-colon-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/directive-escape-kept]

A line-ending `;` of a `classDef` or `style` statement is dropped when the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores it: no whitespace lies between the `:` and the later `#`.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

The `;` of a `classDef` stays, though, where only it keeps a `direction` at the
end of its line and `TB`, `BT`, `RL`, or `LR` on a later line, in any case, from
being one direction line: mermaid.js reads `classDef c x:y,:direction;`, a line
break, and `LR` as a class definition and then a state, and without the `;` as a
direction, which drops the class.

[test: state: keeps the `;` of a classDef between a direction and its value]
[test: state: keeps the `;` of a classDef before a lower case direction value]

Whitespace immediately before a dropped `;` is dropped with it. Dropping the
style terminator leaves the spaces and tabs before it at the end of the line,
where [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them.

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

The line then formats as a line without that `;`, including its usual style
spacing: each run of spaces and tabs between the words of the last style is one
space, also in a style that follows a string that holds a `,`, and so is the run
right after that string. `classDef c fill:red   x   y;` is printed
`classDef c fill: red x y`, and `classDef c content:'a ,  b'   x   y;` is
printed `classDef c content: 'a, b' x y`. A run of tabs is one space as a run of
spaces is. A directive before the `;`, a comment before it, and whitespace after
it change nothing of this, and a comment keeps what is inside it:
`classDef c fill:red   x   y /* a   b */;` is printed
`classDef c fill: red x y /* a   b */`. A directive before the `;` may hold a
line break.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators] [fixture:
semicolons-at-the-end-of-a-style-statement/runs-outside-strings-before-terminator]
[fixture:
semicolons-at-the-end-of-a-style-statement/runs-after-string-with-comma-before-terminator]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-over-lines-before-terminator]
[fixture:
semicolons-at-the-end-of-a-style-statement/runs-right-after-string-with-comma-before-terminator]
[fixture:
semicolons-at-the-end-of-a-style-statement/runs-of-tabs-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/comment-before-terminator]
[fixture:
semicolons-at-the-end-of-a-style-statement/whitespace-after-terminator]

Blank lines and comment lines keep their usual layout around the statement.

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

An empty description block follows its usual layout while the style terminator
is dropped.

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

Without a `#` in the statement, a final `;` in the last style of a `classDef` is
dropped when that style contains no other `;` and has non-whitespace text before
it: mermaid.js removes the first `;` of each style.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. The `;` that ends a `style` stays, since a version that counts reads
it as a state of its own (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-terminators]
[fixture:
semicolons-at-the-end-of-a-style-statement/style-text-terminator-one-property]

Keep `classDef c fill:red;;`, `classDef c ;` and `style A fill : #f00;`; they do
not meet these conditions. In `classDef c ;`, the semicolon stays because
dropping it changes the SVG in every version that counts where a state has the
class (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
In `style A fill : #f00;`, mermaid.js reads the `#` and the `;` as an escaped
character, so the style that the Db holds, and the drawing, differ from those of
`style A fill : #f00`; the semicolon stays too. The same holds for
`style A fill: #f00;`: every version that counts draws another figure without
the `;`, and the Db holds another style (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: state/db-classdef-semicolon-in-each-part] [corpus fixture:
state/db-classdef-comma-only] [corpus fixture:
state/lex-classdef-without-styles]

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-kept] [fixture:
semicolons-at-the-end-of-a-style-statement/style-hash-after-colon-kept]

A statement with no style, such as `style A`, has no `;` to drop, and its
whitespace follows the usual layout.

[fixture: semicolons-at-the-end-of-a-style-statement/no-style-spacing] [corpus
fixture: state/lex-style-without-styles]

A transition such as `A --> B;` keeps its semicolon, since removing it changes
the drawing in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/transition-semicolon-kept]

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

An ignored `;` beside another `;` is kept: `classDef c fill:#f00;;` and
`style A fill:#f00;;` draw another figure than `classDef c fill: #f00` and
`style A fill: #f00`, the form without them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]

A `;` after a directive that is not closed is printed as written (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Without the
`;`, what the statement before the directive takes changes in one of three ways.
After a word argument, as in `%%{wrap foo;`, the next line goes on the
statement. Where no word follows the name, as in `%%{wrap;`, and a word
character follows the whitespace, what follows the next word goes on it. At the
end of the text, the value that the statement ends with (a title, a description,
or a style) ends at the directive, without the `;`. The text without the `;` is
drawn differently, in every version that counts, in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red %%{wrap foo;`, `style A fill:#f00 %%{wrap foo;`,
  `classDef c fill:red %%{wrap foo;`, and `classDef c fill:#f00 %%{wrap foo;`,
  each before a line that holds a statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-line-kept]

- `style A fill:red%%{wrap foo;` and `classDef c fill:#f00%%{wrap foo;`, with no
  whitespace before the directive, each before a line that holds a statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-argument-before-line-kept]

- `style A fill:red %%{wrap;` before the lines `B` and `C`, and before the line
  `B --> C`, and `classDef c fill:#f00%%{wrap;` before the lines `B` and `C`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-text-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-words-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-class-def-before-text-kept]

In some of the versions that count, the text without the `;` is drawn
differently, in this form:

- `style A fill:red %%{wrap foo;` at the end of the text, in 10.9.8.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]

The `;` after a directive that is not closed is printed as written in these
forms too, where the directive takes the same text with the `;` and without it:
`classDef c fill:red %%{wrap foo;` at the end of the text,
`classDef c fill:#f00 %%{wrap;` at the end of the text, and
`style A fill:red %%{wrap;` before one word.

[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-class-def-at-end-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-before-word-kept]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends). The text
without the `;` is drawn differently in these forms, in the versions that each
form names (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red;` and U+2028 or U+2029, at the end of a line, at the end of
  the text, or before a statement on the same line, in 10.9.8.

  [test: style semicolons: state, a `;` and U+2028 or U+2029 at the end of a
  line or before a statement on the same line] [test: style semicolons: state
  style, U+2028 at the end of the text] [test: style semicolons: state style,
  U+2029 at the end of the text]

- `classDef c fill:red;`, U+2028 or U+2029, and a `;`, in every version that
  counts.

  [test: style semicolons: state, a `;` and U+2028 or U+2029 before a `;`]

A `;` that the line rule ignores and that ends the statement right before the
U+2028 or U+2029 is dropped where no comment line follows the character (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)); any other `;`
there is printed as written.

[test: style semicolons: state before U+2028] [test: style semicolons: state
before U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) drops
this terminator as [flowchart semicolons](./flowchart.md#semicolons) do, while
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) spaces the preceding
directive for spaces and tabs like a block comment, as Prettier prints
`x=a; /*c*/` as `x = a; /*c*/`.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

A statement whose styles are all empty, such as `style A ,%%{init: {}}%%`, has
no style text that a `;` could end, so it formats as usual and keeps its
directive (see
[StateClassDefStatement](../../spec/docs/ast/state.md#stateclassdefstatement)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/empty-styles]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/state/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### Multi-line statements

A statement written over several lines is printed on one line. In a state
diagram, a statement may go on to the next line after `state`, after `as`, after
the position of a note, after `classDef` or `style` and their names, after
`scale`, after `direction`, and after the `:` of `accTitle` and `accDescr`. At a
line break after a keyword, as after `state`, `as`, `scale`, or `direction`,
rules 1 to 3 give no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[corpus fixture: state/lex-direction-value-next-line] [fixture:
multi-line-statements/joined] [fixture: multi-line-statements/joined-after-as]
[fixture: multi-line-statements/joined-style-and-classdef] [fixture:
multi-line-statements/joined-accdescr] [fixture:
multi-line-statements/empty-line-inside-joined]

Where the lines of a statement are joined, a `;` that the line rule ignores is
left out when the joined text is read for a direction statement, since
mermaid.js reads through it. So `accTitle:` or `accDescr:`, a line break, and
`x style:#a direc;tion TB` keeps its line break, as does a `classDef`, a
`style`, or a `state` statement whose next line holds such a text.

[fixture: multi-line-statements/next-line-split-direction-title] [fixture:
multi-line-statements/next-line-split-direction-description] [fixture:
multi-line-statements/next-line-split-direction-classdef] [fixture:
multi-line-statements/next-line-split-direction-style] [fixture:
multi-line-statements/next-line-split-direction-state]

The spaces and tabs before a line break that stays beside a comment or a
directive stay too, but not on the opening line of a composite state: mermaid.js
can need them to read the break as whitespace inside the statement. `A -->`
followed by a space, a comment line, and `B` is rejected without that space.

[fixture: multi-line-statements/space-before-a-line-break-kept] [fixture:
multi-line-statements/space-before-a-comment-line-after-an-opening-brace-dropped]

A next-line `accTitle:` or `accDescr:` value keeps its line break and the usual
continuation indentation when joining would make a direction statement:
`direction` and a whitespace run followed by `TB`, `BT`, `RL` or `LR`, compared
case-insensitively, even after other value text.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. Every version that counts reads the joined text as a
direction statement, draws the diagram in that direction, and has no title or
description (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
so the line break preserves the title or description instead of changing the
diagram's direction. Thus `"accTitle:\n direction LR"` prints
`"  accTitle:\n    direction LR"`; `direction TD` still joins because `TD` is
not a state direction, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no spaces or
tabs before a key colon and one space after it for spaces, tabs, and line
breaks, on the line of the key. A directive before the `:` changes none of this.

[fixture: multi-line-statements/next-line-direction-title] [fixture:
multi-line-statements/next-line-direction-description] [fixture:
multi-line-statements/next-line-direction-lower-value] [fixture:
multi-line-statements/next-line-direction-mixed-keyword] [fixture:
multi-line-statements/next-line-direction-spaced-bt] [fixture:
multi-line-statements/next-line-direction-after-text] [fixture:
multi-line-statements/title-next-direction-directive-in-value] [fixture:
multi-line-statements/title-next-direction-directive-before-colon] [fixture:
multi-line-statements/description-next-direction-directive-before-colon]
[fixture: multi-line-statements/next-line-direction-tb] [fixture:
multi-line-statements/next-line-direction-rl] [fixture:
multi-line-statements/next-line-direction-td-joined]

CRLF before the value and NBSP indentation follow the same rule, printed with
the configured line ending and continuation indentation.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column.

[test: accessibility revisions: state next-line-direction-crlf] [test:
accessibility revisions: state next-line-direction-nbsp]

The same holds for the other statements that go on to a next line. Where joining
the lines of a `classDef`, a `style`, or a `state` statement would make a
direction statement of the line on which it starts, its line breaks stay, with
the usual continuation indentation: `classDef c`, a line break, and
`direction LR` is printed so, since mermaid.js reads `classDef c direction LR`
as a direction statement, and the class is lost. So do the lines of the header
of a composite state and of an alias definition with a body: `state`, a line
break, and `"x direction LR" as A {` stays so, and so does `state "x"`, a line
break, and `as direction LR {`. The body of a composite state differs, as
described after the fixtures of this paragraph.

[test: state: keeps the line break of a classDef before a direction line] [test:
state: keeps the line break of a style before a direction line] [test: state:
keeps the line break after classDef before a direction line] [test: state: keeps
the line break after style before a direction line] [test: state: keeps the line
break after state before a direction line] [test: state: keeps the line break
after as before a direction line] [test: state: keeps the line break before as
where it would end a direction line] [test: state: keeps the line break before a
lower case direction line] [test: state: keeps the line break before a direction
whose value stands on the next line] [fixture:
multi-line-statements/next-line-direction-body-opening] [fixture:
multi-line-statements/next-line-direction-as-body-opening] [fixture:
multi-line-statements/next-line-direction-body-opening-brace-kept]

In the body of a composite state, mermaid.js reads `classDef`, `class`, `style`,
and `state` before it looks for a direction statement, so the lines of such a
statement are joined there: `classDef c`, a line break, and `direction LR` is
printed as `classDef c direction LR`. The line breaks stay where another
statement stands before it on a line whose statements are printed together, as
in `A; classDef c`, since mermaid.js reads that line from its start, and in a
`note`, which it reads after it looks for a direction statement. The `{` of its
body is no such statement where a `state` that itself stands in a body starts
that line: in `state Parent {`, a line `state Child; { classDef c` and a line
`direction LR` are joined. Outside every body the line break stays after
`state A; { classDef c`, since mermaid.js reads that `state` after it looks for
a direction statement. The header of a composite state, up to its `{`, is not in
its body: after `state A ""` outside every body, a line
`state { state B; { classDef c` and a line `direction LR` keep their line break.

[test: state: joins a classDef of a composite state on the line that opens its
body with a `;`] [test: state: joins a classDef of a composite state whose next
line starts with direction] [test: state: joins a class statement of a composite
state whose next line starts with direction] [test: state: joins a style of a
composite state whose next line starts with direction] [test: state: joins a
state statement of a composite state whose next line starts with as] [test:
state: joins a classDef of a composite state after a transition on its line]
[test: state: keeps the line break of a classDef after a statement on a kept
line] [test: state: keeps the line break of a note before a direction line in a
composite state] [test: state: keeps the line break of a classDef after a state
outside every body] [test: state: keeps the line break of a style after a state
outside every body] [test: state: keeps the line break of a state statement
after a state outside every body] [test: state: keeps the line break of a
classDef after a state in the header of a composite state] [test: state: joins a
classDef after a state in a header inside a composite state] [fixture:
multi-line-statements/next-line-direction-body-opening-in-body-joined] [fixture:
multi-line-statements/next-line-direction-body-opening-after-kept-line]
[fixture:
multi-line-statements/next-line-direction-body-opening-after-brace-joined]
[test: state: joins a classDef after a directive and a state inside a composite
state]

A direction statement keeps the line break between `direction` and its value,
with the usual continuation indentation, where one line would give the diagram,
or the composite state or region that the statement stands in, another
direction, would take in the next line, would split its direction line, or would
make a direction line that the formatter would write otherwise: `direction`, a
line break, and `LR direction TB` is printed on two lines, since mermaid.js
reads `direction LR direction TB` as the direction `TB`. It looks for `TB`,
`BT`, `RL`, and `LR` in this order, in any case, each after any `direction` of
the line. A `;` that the line rule ignores is left out. Where the line of the
value ends with `direction`, as in `LR direction`, and the next line is
`LR --> C`, the joined line would take `LR --> C` as text of the direction
statement, and the transition would be lost. `TD` is not a state direction, so
`LR direction TD` on the later line is joined.

[fixture:
multi-line-statements/direction-value-after-a-directive-before-an-earlier-value-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-kept]
[fixture: multi-line-statements/direction-value-before-direction-bt-kept]
[fixture: multi-line-statements/direction-value-before-direction-rl-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-in-a-composite-state-kept]
[fixture:
multi-line-statements/direction-value-before-a-lower-case-one-after-text-kept]
[fixture:
multi-line-statements/direction-value-before-a-direction-at-the-line-end-kept]
[fixture: multi-line-statements/direction-value-before-direction-td-joined]
[fixture:
multi-line-statements/direction-value-tried-first-before-another-joined]
[fixture: multi-line-statements/direction-value-before-the-same-one-joined]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-before-a-later-direction-joined]
[fixture:
multi-line-statements/direction-value-after-a-directive-before-one-tried-first-before-a-later-direction-joined]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-before-a-later-direction-in-a-composite-state-joined]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-in-a-second-body-joined]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-in-a-region-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-in-a-second-body-of-a-start-state-joined]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-in-a-start-state-of-another-state-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-in-a-state-with-the-name-of-a-region-joined]
[fixture:
multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-a-later-direction-kept]
[fixture:
multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-an-empty-line-kept]
[fixture:
multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-a-comment-line-kept]
[fixture:
multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-a-directive-line-kept]
[test: state: keeps the line break after direction where U+2028 ends the line of
the value and the next line starts with one] [fixture:
multi-line-statements/direction-value-before-a-split-one-tried-first-kept]

The line break between `direction` and the value also stays where one line would
split its `direction` or its value by a `;` that the line rule ignores, as
`direc;tion` is split in a line that holds `style:#a`. mermaid.js reads through
that `;`, but the formatter reads such a line as a syntax error, so the
formatted text could not be formatted again. This holds for every direction
statement. So `direction`, a line break, and `LR style:#a direc;tion LR` keeps
its line breaks, while `TB style:#a direc;tion LR` on the later line is joined,
since mermaid.js takes `TB` first, and so is
`LR style:#a direc;tion LR direction LR`, since mermaid.js takes the last
`direction` of the line.

[fixture: multi-line-statements/direction-value-before-a-split-same-one-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-one-with-a-split-value-kept]
[fixture:
multi-line-statements/direction-value-before-a-split-one-before-a-later-direction-statement-kept]
[fixture:
multi-line-statements/direction-value-before-a-split-one-tried-later-joined]
[fixture:
multi-line-statements/direction-value-before-a-split-one-before-a-whole-one-joined]
[fixture: multi-line-statements/percent-direction-value-before-a-split-one-kept]

The line breaks between `direction` and the value also stay where, on one line,
mermaid.js would read another `direction` of the line of the value, and that
`direction` or its value is not written as the formatter writes it: it is in
another case, as in `LR direction lr` and `LR DIRECTION LR`, or has a directive
inside it, as in `LR direc%%{x}%%tion LR`. The formatter prints the `direction`
of a direction line in lower case and its value in upper case, so a second
formatting would change the joined line, and it reads a word with a directive
inside it as a syntax error. This holds for every direction statement. So
`direction`, a line break, and `LR direction lr` keeps its line breaks, while
`LR direction LR` on the later line is joined.

[fixture:
multi-line-statements/direction-value-before-a-lower-case-same-value-kept]
[fixture:
multi-line-statements/direction-value-before-an-upper-case-keyword-kept]
[fixture:
multi-line-statements/direction-value-before-a-lower-case-one-tried-first-before-a-later-direction-kept]
[fixture:
multi-line-statements/direction-value-after-a-directive-before-a-lower-case-same-value-kept]
[fixture:
multi-line-statements/direction-value-before-a-direction-with-a-directive-inside-kept]

The line breaks also stay where the formatter would write a gap of that
direction line otherwise than it does while the breaks stay, so that a second
formatting would change the joined line: the gap before its `direction` where
text other than the value of the statement stands before it, the gap before its
value, and the gap after the value where text follows it. A run of spaces and
tabs there keeps no line break, since it is printed as one space either way (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)):
`LR foo  direction LR`, `LR direction  LR`, and `LR direction LR  foo` with two
spaces are joined. Other whitespace there that is not one space, such as a
no-break space, keeps them. A U+2028 or a U+2029 before or after the value is
printed as a space, so it keeps the line breaks too. `LR direction %%{x}%% LR`
keeps them as well, since a state diagram prints that gap as ` %%{x}%%`, with no
space before the value, while `LR direction %%{x}%%LR` is joined.

[fixture:
multi-line-statements/direction-value-before-a-direction-with-two-spaces-joined]
[fixture:
multi-line-statements/direction-value-after-a-directive-before-a-direction-with-two-spaces-joined]
[fixture:
multi-line-statements/direction-value-before-a-direction-with-a-directive-before-its-value-kept]
[fixture:
multi-line-statements/direction-value-before-a-direction-with-a-touching-directive-joined]
[fixture:
multi-line-statements/direction-value-before-two-spaces-before-a-later-direction-joined]
[test: state: U+2028 between the later `direction` and its value keeps the line
break] [test: state: a no-break space between the later `direction` and its
value keeps the line break]

A line of `direction` that ends with a `;` that the line rule ignores, as
`style:#a direction;` does, is joined with one space before the value where no
directive stands between `direction` and the value: mermaid.js reads
`direction;LR` without that `;` as `directionLR`, which is no direction line.

[fixture:
multi-line-statements/direction-value-after-an-ignored-semicolon-spaced]

Where closed directives stand between `direction` and that `;`, the line breaks
after the `;` are joined as a space is, so the statement is printed as it is
written on one line: `style:#a direction %%{x}%%;`, a line break, and `LR` is
printed `style:#a direction %%{x}%%;LR`, which mermaid.js reads as
`direction LR`. A U+00A0 before the line break, and a U+2028, a U+2029, or a
U+00A0 in the indentation of the value, go with the line break, while a U+2028
or a U+2029 before it keeps the text as written. Where the `;` stands before the
directives, they end the line, and the line break stays.

[fixture:
multi-line-statements/direction-value-after-a-directive-and-an-ignored-semicolon-joined]
[fixture:
multi-line-statements/direction-value-after-a-touching-directive-and-an-ignored-semicolon-joined]
[fixture:
multi-line-statements/direction-value-after-two-directives-and-an-ignored-semicolon-joined]
[fixture:
multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-an-empty-line-joined]
[fixture:
multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-comment-line-kept]
[fixture:
multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-directive-that-starts-its-line-kept]
[fixture:
multi-line-statements/direction-value-after-an-ignored-semicolon-and-a-directive-kept]
[test: U+2028 in the indentation of the value after a directive and an ignored
`;`, in a state diagram] [test: U+2029 in the indentation of the value after a
directive and an ignored `;`, in a state diagram] [test: U+00A0 in the
indentation of the value after a directive and an ignored `;`, in a state
diagram] [test: U+00A0 before the line break after a directive and an ignored
`;` of a direction line, in a state diagram] [test: U+2028 before the line break
after a directive and an ignored `;` of a direction line, in a state diagram]
[test: U+2029 before the line break after a directive and an ignored `;` of a
direction line, in a state diagram]

A line break inside quotes, other than one of a directive there, stays in print,
so a `direction` after it, in the quoted text or after the closing quote, starts
no direction statement and keeps no line break: `state`, a line break,
`"review`, a line break, and `direction LR" as N` is printed with
`state "review` on its first line. Outside every body, where the first line of
the quoted text holds `direction` with its value, or ends with `direction`
before it, the line break before the quotes stays. In the body of a composite
state, `state`, a line break, and `"x direction LR" as N` are joined, as above.
A line break of a directive inside the quotes does not count, since mermaid.js
removes the directive before it reads the line: `state`, a line break,
`"review%%{init: {`, a line break, and `}}%% direction LR" as N` keep the line
break after `state`.

[test: state: joins a state before a quoted text whose second line holds a
direction] [test: state: keeps the line break before a quoted text whose first
line holds a direction] [test: state: keeps the line break before a quoted
direction whose value stands on the next line] [test: state: prints {} after a
quoted text whose second line holds a direction] [test: state: joins a floating
note whose second line holds a direction] [test: state: keeps the line break
before a quoted text whose directive holds its line break] [fixture:
multi-line-statements/next-line-direction-quoted-body-opening] [test: state:
joins a state before a quoted direction inside a composite state]

`classDef c` followed by a line `fill:red` is printed as `classDef c fill: red`,
since [rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
gives the same one-space gap before the first style as in
[flowchart](./flowchart.md#whitespace-between-tokens) and
[treemap](./treemap.md#style-gaps) diagrams; a line `B --> C` after `classDef a`
is a style of `a`, not a transition, and the printed text shows it.

[fixture: multi-line-statements/joined] [fixture:
multi-line-statements/classdef-takes-next-line]

A statement with a comment, or a directive that starts a line, keeps its line
breaks, while a line break after a directive that ends a line is joined, except
where a direction line keeps it, as said above (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive));
structural continuations and intervening trivia stand one level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. The whitespace inside a text follows the rules of its
text, here as on one line: a run of spaces and tabs inside the text of an
`accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle`, of the description of a state that has one (also one
that `state "…" as` gives), of a transition label, and of a note stays as
written. The styles on a line after the line break of a comment, or of a
directive that starts a line, are printed as those of a statement of one line
without it, so `fill:red,font-family:A   B` there is
`fill: red, font-family: A B` (see
[Whitespace between tokens](#whitespace-between-tokens)). Those that are joined
after a directive that ends a line are printed as on one line with it. Where a
line of the statement holds a `;` that is kept, they stay as written. A `;` that
is dropped does not count (see
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement)):
`classDef c`, a comment line, and `fill:red;` are printed with `fill: red` on
the last line. Multiline note paragraph margins follow the limited
[Notes](#notes) rule. After a directive that is not closed, the line breaks and
the indentation that it takes are printed as written instead (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).

[fixture: multi-line-statements/unclosed-directive-line-break-kept] [fixture:
multi-line-statements/accdescr-text-runs-collapsed] [fixture:
multi-line-statements/acctitle-text-runs-kept] [fixture:
multi-line-statements/description-text-runs-kept] [fixture:
multi-line-statements/transition-label-runs-kept] [fixture:
multi-line-statements/note-text-runs-kept] [fixture:
multi-line-statements/quoted-name-runs-kept] [fixture:
multi-line-statements/classdef-runs-after-directive] [fixture:
multi-line-statements/classdef-runs-after-comment-line-formatted] [fixture:
multi-line-statements/style-runs-after-directive] [fixture:
multi-line-statements/style-runs-after-comment-line-formatted] [fixture:
multi-line-statements/style-commas-after-comment-line-formatted] [fixture:
multi-line-statements/classdef-after-comment-line-with-semicolon-kept] [fixture:
multi-line-statements/classdef-after-comment-line-with-semicolon-before-statement-kept]
[fixture: multi-line-statements/classdef-after-semicolon-and-comment-line-kept]
[fixture:
multi-line-statements/classdef-after-comment-line-with-dropped-semicolon-formatted]
[fixture:
multi-line-statements/classdef-after-directive-with-dropped-semicolon-joined]
[fixture:
multi-line-statements/classdef-runs-after-directive-at-line-start-formatted]

[fixture: notes/payment-prose]

The first gap-line tails are retained; joining regions and the composite-state
exceptions above keep the whole statement as written, apart from the part of a
composite state's opening line up to its `{` where
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
formats it.

[test: state: a composite state opening before a comment region] [fixture:
multi-line-statements/declaration-trivia-continuations] [fixture:
multi-line-statements/comment-inside-kept] [fixture:
multi-line-statements/directive-inside-kept] [fixture:
multi-line-statements/brace-after-comment-line-kept] [fixture:
multi-line-statements/brace-after-directive-joined]

Input
([multi-line-statements/joined-input.mmd](../tests/fixtures/state/multi-line-statements/joined-input.mmd)):

```mmd
stateDiagram-v2
state
A
direction
LR
classDef c
fill:red
note right of
A : x
scale
350 width
accTitle:
A title
```

Output
([multi-line-statements/joined-output.mmd](../tests/fixtures/state/multi-line-statements/joined-output.mmd)):

```mmd
stateDiagram-v2
  state A
  direction LR
  classDef c fill: red
  note right of A : x
  scale 350 width
  accTitle: A title
```

Input
([multi-line-statements/comment-inside-kept-input.mmd](../tests/fixtures/state/multi-line-statements/comment-inside-kept-input.mmd)):

```mmd
stateDiagram-v2
direction
%% c
LR
```

Output
([multi-line-statements/comment-inside-kept-output.mmd](../tests/fixtures/state/multi-line-statements/comment-inside-kept-output.mmd)):

```mmd
stateDiagram-v2
  direction
    %% c
    LR
```

A line break stays where joining it, with one space or with nothing, could
change which `;` the line rule ignores, and where a `;` ends the last line; any
other line break is joined as usual, also in a statement that holds a `;`.

[corpus fixture: state/db-style-semicolons] [corpus fixture:
state/db-classdef-semicolons] [fixture:
multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-joined] [fixture:
multi-line-statements/semicolon-spaced-colon-joined]

Where every `:` of a `classDef` or a `style` statement is the `:` of one of its
styles, the joined line is read as it is printed, with a space after each of
those `:`. The line rule ignores no `;` of it, so lines of which the rule
ignores none as written are joined, and the figure is the same. The styles of a
statement so joined are formatted as those of a statement of one line that holds
no `;`, except that a color that the `;` touches stays as written (see
[Colors](#colors)).

[fixture: multi-line-statements/semicolon-spaced-colon-joined] [fixture:
multi-line-statements/colon-in-value-kept] [fixture:
multi-line-statements/semicolon-joined-styles-formatted]

A `;` alone does not prevent joining.

[fixture: multi-line-statements/semicolon-in-id-joined]

The line rule of mermaid.js (the specification's
[`style` and `classDef` lines](../../spec/docs/common.md#style-and-classdef-lines))
reads the text of one line: in `classDef`, a line break, and `c fill:#f00;` it
does not match the second line, so `#f00;` is an entity, while on one line, as
`classDef c fill:#f00;`, it matches and ignores the `;`. The joined line is
printed `classDef c fill: #f00;`, which the rule does not match, so the lines
are joined and the style stays. On a single line the ignored terminator is
dropped under
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement).

Input
([multi-line-statements/semicolon-spaced-colon-joined-input.mmd](../tests/fixtures/state/multi-line-statements/semicolon-spaced-colon-joined-input.mmd)):

```mmd
stateDiagram-v2
  classDef
  c fill:#f00;
```

Output
([multi-line-statements/semicolon-spaced-colon-joined-output.mmd](../tests/fixtures/state/multi-line-statements/semicolon-spaced-colon-joined-output.mmd)):

```mmd
stateDiagram-v2
  classDef c fill: #f00;
```

### Line separators

A directive before a leading separator does not hide the separator: the line
keeps its written indentation.

[test: a state line starting with a directive before U+2028]

mermaid.js reads a comment line that starts with `#` up to the next line feed,
so a U+2028 or U+2029 does not end it. It removes the directives and a `%%`
comment that follow the character before it reads that line, so they are printed
as on a line after a line feed, with one space between them, also where they
were written touching: `# c`, U+2028, `%%{x}%%`, two spaces, and `%% c` print
`# c` and `%%{x}%% %% c` on two lines. The line stays as written where, after
the `%%` comment lines and the directives before them, the next line holds a
statement, a `#` comment, a directive, or a `;`, with no empty line between. A
statement there is a part of the `#` comment, since mermaid.js removes the `%%`
comment with its line break, so with the line split in two it would be read (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the `#` comment stands at the start of its line, after whitespace and
directives at most, the lines are printed apart all the same in two cases: where
that next line is a `#` comment that holds no `direction` in any case, no `;`,
no `%%`, and no U+2028 or U+2029, and where nothing but closed directives and
whitespace follows to the end of the text. There is nothing in those lines that
mermaid.js could read another way once the lines are apart. A `#` comment that
holds one of those could be read as a direction line or another statement on a
line of its own.

[test: state: a hash comment after a statement and a directive with a line
break, U+2028, a comment, and a hash comment line after it] [test: state: a hash
comment line after a directive with a line break, U+2028, a comment, and a hash
comment line after it] [test: state: a hash comment line, U+2028, a comment, and
a line of a `;` after it] [test: state: a hash comment line, U+2028, a
directive, two spaces, a comment, and a comment line after it] [test: state: a
hash comment line, U+2028, a directive, two spaces, a comment, and a node named
End] [test: state: a hash comment line, U+2028, a directive, two spaces, a
comment, and a statement on the next line] [test: state: a hash comment line,
U+2028, a directive, two spaces, a comment, and only a comment line after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment,
and a hash comment line after it] [test: state: a hash comment line, U+2028, a
directive, two spaces, a comment, and a directive after it] [test: state: a hash
comment line, U+2028, a directive, two spaces, a comment, and a directive and a
comment line after it] [test: state: a hash comment line, U+2028, a directive,
two spaces, a comment, and a statement after an empty line] [test: state: a hash
comment line, U+2028, a directive, two spaces, a comment, and a directive, and a
statement on the line after the directive] [test: state: a hash comment line,
U+2028, a directive, two spaces, a comment, and a directive and a statement on
one line] [test: state: a hash comment line, U+2028, a directive, two spaces, a
comment, and a hash comment line with a direction after it] [test: state: a hash
comment line, U+2028, a directive, two spaces, a comment, and a hash comment
line that ends with a direction keyword] [test: state: a hash comment line,
U+2028, a directive, two spaces, a comment, and a directive that is not closed
after it] [test: state: a hash comment line, U+2028, a directive, two spaces, a
comment, and a hash comment line after it in a composite state] [test: state: a
hash comment line, U+2028, a directive, two spaces, a comment, and a hash
comment line with a direction after it in a composite state] [test: state: a
hash comment line, U+2028, a directive, two spaces, a comment, and a hash
comment line with a direction that a directive parts] [test: state: a hash
comment line, U+2028, a directive, two spaces, a comment, and a hash comment
line with two direction keywords and no value] [test: state: a directive, a hash
comment line, U+2028, a comment, and a hash comment line after it] [test: state:
a hash comment after a statement and U+2028, a comment, and a hash comment line
after it] [test: state: a directive with a line break, a hash comment line,
U+2028, a comment, and a hash comment line after it] [test: state: a hash
comment line, U+2028, a directive, two spaces, and a comment] [test: state: a
hash comment line, U+2028, a directive touching a comment] [test: state: a hash
comment line, U+2028, a directive, a tab, and a comment] [test: state: a hash
comment line, U+2029, a directive, two spaces, and a comment] [test: state: a
hash comment line, U+2028, a comment, and a hash comment line that holds
direction in mixed case] [test: state: a hash comment line, U+2028, a comment,
and a hash comment line that holds a semicolon] [test: state: a hash comment
line, U+2028, a comment, and a hash comment line that holds a percent mark pair]
[test: state: a hash comment line, U+2028, a comment, and a directive before a
hash comment line] [test: state: a hash comment line, U+2028, a comment, and a
hash comment line that holds U+2028] [test: state: a hash comment line, U+2028,
a comment, and a hash comment line that holds U+2029] [test: state: a hash
comment line, U+2028, a comment, and a hash comment line with a direction before
a comment line] [test: state: a hash comment line, U+2028, a comment, and a hash
comment line that the line rule reads] [test: state: a hash comment line,
U+2028, a comment, and a hash comment line that a directive that is not closed
parts] [test: state: a hash comment line, U+2028, a comment, and an empty line,
a comment line, and a statement] [test: state: a hash comment line, U+2028, a
comment, and directive lines and an empty line at the end of the text] [test:
state: a hash comment line, U+2029, a comment, and a hash comment line after it]
[test: state: a statement and a hash comment, U+2028, a comment, and a hash
comment line after it]

A U+2028 or U+2029 inside a token, a comment, or a directive stays. Where it
stands before a `:`, a `:::`, a `[`, or a `"`, the other gaps of its line are
printed as on other lines: `A`, U+2028, `: b`, U+2028, and `: c` is printed
`A: b`, U+2028, and `: c`. One beside a closed directive between `direction` and
its value is printed as a space, as
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)
says. Elsewhere the line that holds it is kept as written, except that the
second description of an alias on it loses the whitespace at its start and at
the end of the line as on other lines (see [Aliases](#aliases)):
`state "d" as A : x`, two spaces, U+2028, and two spaces is printed without the
two spaces after the U+2028. The U+2028 and the two spaces before it stay:
removing the separator changes the description that the Db holds for the state,
and the drawing of the state changes with it.

[test: the state direction takes a space for a U+2028 before its directive]
[test: the state direction takes a space for a U+2028 after its directive]
[test: U+2028 before a colon of a state is a space, and one before a colon in
the text after it stays] [test: U+2028 before a word in the text of a state
keeps the U+2028 before its colon] [test: U+2028 before a colon in a comment
after the text of a state stays] [test: U+2028 before a colon in a directive in
the text of a state stays] [test: U+2028 before a word in a directive in the
text of a state keeps the U+2028 before its colon] [test: U+2028 before a
bracket in the text of a state stays] [test: U+2028 before a quote in the text
of a state stays] [test: U+2029 before a colon in the text of a state stays]

[test: a second description of an alias with spaces after a U+2028] [test: a
second description of an alias with spaces before its text on a U+2028 line]
[test: a second description of an alias that a U+2028 starts]

In a closed block of an `accDescr` that holds a text, a U+2028 or U+2029 between
`accDescr` and the `{`, or inside the braces, does not keep the line: the block
is printed as in the other diagram types (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).
`accDescr`, U+2028, and `{a}` is printed `accDescr: a`, and `accDescr {a`,
U+2028, and `b}` is printed `accDescr: a`, U+2028, and `b`. A direction line
that follows the block on its line goes to a line of its own.

[test: state: U+2028 between accDescr and its block] [test: state: U+2029
between accDescr and its block] [test: state: U+2028 at both ends inside an
accDescr block] [test: state: U+2028 inside the text of an accDescr block]
[test: state: U+2029 before the closing brace of an accDescr block] [test:
state: U+2029 inside the text of an accDescr block at the end of the text]
[test: state: U+2028 inside an accDescr block that a semicolon follows] [test:
state: U+2028 inside an accDescr block that a comment follows] [test: state:
U+2028 in an accDescr block that a direction follows on its line] [test: state:
U+2029 in an accDescr block that a direction follows on its line] [test: state:
U+2028 before the brace of an accDescr block that a direction follows] [test:
state: U+2028 inside the text of an accDescr block that a direction follows]
[test: state: U+2028 before a direction word in an accDescr block that a
direction follows]

A U+2028 or U+2029 before the `{` of a composite state is the exception too,
where nothing but whitespace and directives stands before the `{` on its line,
unless the line that opens the body stays as written (see
[Composite states](#composite-states)). The formatter writes the start of that
line anew, so the character goes, and what stands after the `{` is judged
without it. `state X`, followed by a line of U+2028 and `{ A`, is printed
`state X {` and `A` on the next line. Where the `{` stays on a line of its own,
as after a comment line, the character goes too. Where the name stands on the
line of the `{`, as in `state X`, U+2028, `{ A`, it stays.

[test: state: U+2028 at the start of the line of a `{` that moves to the name]
[test: state: U+2029 at the start of the line of a `{` that moves to the name]
[test: state: U+2028 before and after a `{` that moves to the name] [test:
state: U+2028 before a directive before a `{` that moves to the name] [test:
state: U+2028 before a `{` after a comment line] [test: U+2028 at the start of
the line of an empty state body after a comment] [test: U+2029 at the start of
the line of an empty state body after a comment] [test: state: U+2028 before a
`{` that moves to an alias definition] [test: state: U+2028 before a `{` after a
state name stays] [test: state: U+2028 between a name and a `{` on one line
stays]

A comment line that stands after a U+2028 or U+2029, with nothing after it but
`%%` comment lines, directive lines, and lines of whitespace, is the exception:
it goes to a line of its own, and the character before it is left out, as
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
says. `A --> B : x`, a U+2028, and `%% c` at the end of the text are printed
`A --> B : x` and, on the next line, `%% c`. A line that a `;` keeps stays as
written. A closed directive between the character and the comment line stands on
a line of its own too: once the directives are removed, the comment line starts
right after the character
([Comment lines](../../spec/docs/common.md#comment-lines)), so a line ends at
the character, and it is printed as a line break, as
[section 4 of the printed-form document](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
gives for a character that ends a statement. `A`, U+2028, `%%{x}%%`, a line
break, and `%% c` are printed `A`, `%%{x}%%`, and `%% c` on three lines. Where a
line break stands right after the character, with only whitespace between them,
also a no-break space, that line break ends the line and no empty line is added:
`A`, U+2028, a line break, and `%% c` are printed `A` and `%% c` on two lines. A
U+2028 or U+2029 inside the comment line is a character of the comment, so `A`,
U+2028, `%% c`, U+2028, and `%% d` are printed `A` and, on the next line, the
rest as written. A directive there that is not closed takes the line break after
it, so the line before it, the directive, and the comment line stay as written.

[test: state: U+2028 before a comment line at the end of the text] [test: state:
U+2029 before a comment line at the end of the text] [test: state: U+2028 before
a directive and a comment line at the end of the text] [test: state: U+2028
before a comment line at the end of the text after a classDef] [test: state:
U+2028 before a comment line at the end of the text after the header] [test:
state: U+2028 before a last comment line on a line that a ; keeps] [test: state:
U+2028 before a comment line that a statement follows] [test: state: U+2028
before a comment line that a directive follows] [test: state: U+2028 before a
comment line that a directive over two lines follows] [test: state: U+2028
before a comment line that two directives and a comment follow] [test: state:
U+2028 before a directive line and a comment line] [test: state: U+2028 before a
comment line that an unclosed directive follows] [test: state: U+2028 before a
comment line that a number-sign comment follows] [test: state: U+2028 before an
unclosed directive and a comment line] [test: state: U+2028 and a line break
before a last comment line] [test: state: U+2029, a carriage return, and a line
break before a last comment line] [test: state: U+2028, spaces, and a line break
before a last comment line] [test: state: U+2028, a no-break space, and a line
break before a last comment line] [test: state: U+2028 and a line break before a
directive and a last comment line] [test: state: U+2028 and an empty line before
a last comment line] [test: state: U+2028 inside a last comment line after
U+2028] [test: state: U+2028 at the end of a last comment line after U+2028]

Whitespace inside a compact empty description block is the exception: no text
there needs protecting. One such block stays as written: after a statement on a
line that holds a `;` of its own, where only a U+2028 or a U+2029 inside the
block keeps `{}` from joining the line with a direction line, as in
`A : x; accDescr {`, U+2028, and `} %% direction LR`.

[test: state Unicode and tab interiors] [test: state multiline Unicode interior]
[test: state exterior separator before a word] [test: state separator with
comment stays written] [test: state: prints {} for an empty description block
with U+2028 before a direction on a `;` line] [test: state: keeps U+2028 inside
an empty description block before a %% direction line on a `;` line] [test:
state: prints {} for an empty description block with U+2028 on a `;` line
without a direction] [test: state: prints {} for an empty description block with
U+2028 after a transition]

A U+2028 or U+2029 that stands before a `:`, a `:::`, a `[`, a `"`, or a word,
or that ends its line, with spaces, tabs, or other whitespace that ends no line
beside it, is printed as spaces and tabs are, where every such character of the
line stands so. That is for the reason that
[section 4 of the printed-form document](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
gives for a whitespace character that is no space or tab, and it does not hold
where [Line separators](./sequence.md#line-separators) keeps the gap. `A`,
U+2028, and `: a` is printed `A: a`, `A -->`, U+2028, and `[*]` is printed
`A --> [*]`, `A -->`, U+2028, and `B` is printed `A --> B`, `state`, U+2028, and
`X {` is printed `state X {`, a line that holds only U+2028 is printed as an
empty line, and `}`, followed by U+2028, is printed `}`. A `classDef` statement
stays as written, but a U+2028 or U+2029 beside a `,` between two of its styles,
where no string, comment, `url(`, or parentheses kept for an attribute hold the
`,`, is printed as spaces and tabs are, since mermaid.js takes the whitespace at
the ends of each style away (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`classDef c fill:#f00`, U+2028, and `,stroke:#00f` is printed
`classDef c fill: #f00, stroke: #00f`. The statement stays as written all the
same where its line holds one of those characters in another place, where a
pseudostate mark or a `{` follows the character on the line, or where a
direction line, as described next, could start after it. mermaid.js reads
`direction` in any case, followed by whitespace, which a line break or a comment
line may make, and then by `TB`, `BT`, `RL`, or `LR`, also as the start of a
longer word and where a directive splits `direction`, as a direction line. The
direction line takes the whole line from the last U+2028 or U+2029 before
`direction`: `state`, U+2028, and `"direction LR" as A` outside a composite
state, and `A`, U+2028, `: x direction`, a line break, and `LR`, are drawn
differently with a space in every version that counts. Two gaps that such a
`direction` follows are printed as any other, since a space reads the same
there. One stands before the text after the value of a direction line, where no
value that is tried before that value follows (`TB`, `BT`, `RL`, and `LR` are
tried in this order): `A : direction TB`, U+2028, and `: direction LR` is
printed `A : direction TB : direction LR`, while `A : direction LR`, U+2028, and
`: direction TB` stays. The gap at the start of that text also stays where the
same value follows it right before another U+2028 or U+2029, with only
whitespace that ends no line and directives between: with a space there, a
second formatting would read the text of the direction line from the later value
and print the next character as a space too, so `A : direction TB`, U+2028,
`: direction TB`, U+2028, and `: x` stays. The other stands before the quoted
name of a `state` statement that only spaces, tabs, and directives precede on
its line in the body of a composite state, where `state` is read before a
direction line. After another statement on the line, as in `B : y; state`,
U+2028, and `"x direction LR" as A`, it stays, since a space there makes the
line a direction line. A gap before a mark that no `direction` with such a value
follows on the line with no other U+2028 or U+2029 between is printed as any
other, unless [Line separators](./sequence.md#line-separators) keeps it:
`A : direction TB`, U+2028, and `: x` is printed `A : direction TB : x`, `A`,
U+2028, and `: the direction of travel` is printed `A: the direction of travel`,
and `A`, U+2028, and `: redirection` is printed `A: redirection`. In a
`classDef` statement, `classDef c fill:#f00,stroke`, U+2029, and `:#00f`, and
`classDef c fill:`, U+2029, and `#f00`, are drawn differently with a space in
every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

A gap before a word stays on every line that holds a direction line: with a
space in place of the U+2028, `A --> B`, U+2028, and `direction LR` is one
direction line, and no arrow is drawn. A gap before a mark or a word also stays
where the character ends a text that mermaid.js looks for, where versions that
count reject the space or draw another figure with it: before a pseudostate mark
later on the line (`state a`, U+2028, and `[[fork]]`, or `b <<fork>>`), and
before a `{` that two names or more stand before (`state a b`, U+2028, and
`: x {`). So do a gap before anything else, as before an arrow or a `{`
(`state a b`, U+2028, and `{`), and, at the end of a line, one before a line
that starts with `%`.

In a `style` statement, a U+2028 or U+2029 that the first style, a style after a
`,`, or the end of the line follows is printed as spaces and tabs are, and so is
one beside the `:` of a style or before the `,` between two styles, except where
[Line separators](./sequence.md#line-separators) keeps the whole line:
`style A`, U+2029, and `fill:#f00` is printed `style A fill: #f00`,
`style A fill:`, U+2029, and `#f00` too, and `style A fill:#f00`, U+2029, and
`,stroke:#00f` is printed `style A fill: #f00, stroke: #00f`. mermaid.js takes
this whitespace away (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
A statement that holds a `;` of its own or a directive keeps the ones inside its
styles, as it keeps the whitespace there. One between two words of a value
stays, as in `style A font-family:Times`, U+2029, and `New`: some of the
versions that count draw another figure with a space there. So does one before a
`,` inside a string, or before the `,` of a line with one `:` or none, and one
that stands before a word after the first `:` of the line with no `:` after it,
as in `style A fill:#f00,`, U+2029, and `direction`: some of the versions that
count read such a line as a state with a description, and draw what follows the
`:` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: U+2028 before the string of a state statement with a direction in a
composite state is a space] [test: U+2028 before the colon of a state after a
direction line that no later value changes is a space] [test: U+2028 before a
direction line that repeats the direction right before another U+2028 stays]
[test: U+2028 before a repeated direction that a no-break space and U+2028
follow stays] [test: U+2028 before a repeated direction that text follows before
the next U+2028 is a space] [test: U+2028 before the string of a state statement
after a transition on its line in a composite state stays] [test: U+2028 before
the string of a state statement after a state description on its line in a
composite state stays] [test: U+2028 before the string of a state statement
after a divider on its line in a composite state stays] [test: U+2028 before the
string of a state statement after a labeled transition on its line in a
composite state stays] [test: U+2028 before the string of a state statement
after a directive on its line in a composite state is a space] [test: U+2028
before the colon of a state that takes a direction line from an earlier one
stays] [test: U+2028 before the colon of a line of a state after its direction
line] [test: U+2029 before the colon of a line of a state after its direction
line] [test: U+2028 before the colon of a line of a state after direction and
its value] [test: U+2028 before the initial and final state mark of a state
after its direction line] [test: U+2028 before the string of a state statement
with a direction that a directive splits stays] [test: U+2029 before the colon
of a state with the direction value BT stays] [test: U+2028 before the colon of
a state with direction and a value inside words stays] [test: U+2028 before the
string of a state statement] [test: U+2028 before the bracket of a state
statement] [test: U+2028 before the colon of a state] [test: U+2029 before the
colon of a state] [test: U+2028 before the colon of a state after an arrow]
[test: U+2028 before the bracket of a state after an arrow] [test: U+2028 before
the string after the state keyword] [test: U+2029 before the string after the
state keyword] [test: U+2028 before the colon of a line of a state that holds
direction stays] [test: U+2028 before the string of a state statement that holds
direction stays] [test: U+2029 before a colon that follows a comma in a classDef
line of a state] [test: U+2029 before the bracket of a state after an arrow]
[test: spaces beside U+2028 before the colon of a state] [test: tabs beside
U+2028 before the colon of a state] [test: two U+2028 before marks on a line of
a state] [test: U+2028 at the start of a line before the bracket of a state]
[test: U+2028 before a mark and U+2028 before a word on a line of a state stays]
[test: U+2028 before the comma and a pseudostate mark of a state classDef
statement] [test: U+2028 before the comma and a `{` of a state classDef
statement] [test: tabs beside U+2028 before the bracket of a state after an
arrow] [test: no-break spaces beside U+2028 before the bracket of a state after
an arrow] [test: U+3000 beside U+2028 before the bracket of a state after an
arrow] [test: spaces beside U+2028 before the bracket of a state after an arrow]
[test: spaces beside U+2029 before the colon of a state] [test: tabs beside
U+2029 before the colon of a state] [test: no-break spaces beside U+2029 before
the string after the state keyword] [test: two U+2028 before the marks of one
line of a state] [test: U+2028 before the colon of a state with a word that ends
in direction] [test: U+2028 before the colon of a state with direction as a word
that no direction value follows] [test: U+2029 before the colon of a transition
of a state with direction at the end of the text] [test: U+2029 before the colon
of a style that follows a comma in a style statement of a state] [test: U+2028
before the colon of a state with direction in a longer word] [test: U+2028
before the string after the state keyword with a word that ends in direction]
[test: U+2028 before the bracket of a state after an arrow with direction as a
word that no direction value follows] [test: U+2028 before the colon of a state
with direction and its value on the next line] [test: U+2028 before the colon of
a state with direction and its value after a comment line] [test: U+2028 before
the colon of a state with direction in capitals] [test: U+2028 before the colon
of a state with a tab between direction and its value] [test: U+2029 before the
colon in a classDef line of a state, with a colour after a comma] [test: U+2029
after the colon in a classDef line of a state, before a colour] [test: U+2029
after the comma of a style statement of a state] [test: U+2029 after the colon
of a style statement of a state] [test: U+2029 before the colon of the second
style of a style statement of a state] [test: U+2029 before the colon of the
first style of a style statement of a state] [test: U+2029 before the comma of a
style statement of a state] [test: U+2029 before the first style of a style
statement of a state] [test: U+2029 before a word of a style statement that a
version draws as a description] [test: U+2029 at the start of a line before the
bracket of a state] [test: U+2028 before a colon that follows a comma in a
classDef line of a state] [test: state: U+2028 before a word] [test: state:
U+2028 between an arrow and an id] [test: state: U+2028 before the name of a
composite state] [test: a line that holds only U+2028] [test: U+2028 at the
start of a line before a mark after a transition] [test: U+2028 before a fork
mark in brackets stays] [test: U+2028 before a choice mark in brackets stays]
[test: U+2029 after the colon of the second style of a style statement of a
state] [test: U+2029 between two words of a value of a style statement of a
state] [test: U+2029 before a comma inside a string of a style statement of a
state] [test: U+2029 before the comma of a style statement of a state with one
colon] [test: U+2029 after the colon of a style statement of a state with a
directive] [test: U+2029 beside the colon of a style on a line with a semicolon
of a state] [test: U+2028 at the end of a style statement of a state] [test:
U+2028 before an arrow of a state] [test: U+2028 before the brace of a composite
statement] [test: a direction line after U+2028] [test: a pseudostate mark after
U+2028] [test: a second name before a brace that U+2028 separates from it]

A composite statement whose opening line keeps one keeps it, and its body is
printed as any other body: `state a b`, U+2028, and `{` keeps the character and
indents the statements of the body, which follow the ordinary indentation rule.
What stands before the composite statement on that line stays as written too:
`state a b`, U+2028, and `: x {` is read as the states `a`, `b`, and `:` and the
composite state `x`, and stays.

[corpus fixture: state/lex-state-two-names-body]

[test: U+2028 before a colon on the opening line of a composite statement]
[test: U+2029 before a class annotation on the opening line of a composite
statement] [test: U+2028 before a word of an alias definition that opens a body]
[test: U+2028 before the brace of a composite statement] [test: U+2028 on the
closing line of a composite statement] [test: U+2029 and whitespace before it on
the closing line of a composite statement] [test: U+2028 on the closing line of
a composite statement in a body] [test: U+2028 after the closing brace at the
end of the text] [test: U+2028 on the opening and on the closing line of a
composite statement]

A composite statement in the body of another is printed so too.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) applies at each
nested block, as Prettier indents `x();` inside `if (a) { ... }`, with each body
one level deeper than its opening line.

[test: U+2028 on the closing lines of a composite statement and of one in its
body] [test: U+2028 on the closing lines of three nested composite statements]

A composite statement whose closing line keeps one, as where a comment line or a
`;` that another rule keeps follows the character (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends) and
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)),
is printed as written as a whole, and its body is not indented again.

[test: U+2028 on a line of the body of a composite statement] [test: U+2028 on
the closing line of a composite statement with an empty body] [test: U+2028
after a closing brace that follows a statement on its line] [test: U+2028 after
a closing brace that follows a directive on its line] [test: a `;` after U+2029
on the closing line of a composite statement] [test: a comment line after U+2028
on the closing line of a composite statement]

In a state diagram, these characters bound the text in which mermaid.js looks
for a pseudostate mark, a direction line, and a second name before a `{`:
`state a`, U+2028, and `b <<fork>>` is the name `a` and the fork `b`.

[corpus fixture: state/lex-pseudostate-mark-after-line-separator]

The character is invisible, so the example is written as strings, in which
`\u2028` is U+2028 and `\n` is a line break:
`"stateDiagram-v2\nstate a\u2028b <<fork>>\n"` is printed as
`"stateDiagram-v2\n  state a\u2028b <<fork>>\n"`, with the character kept. With
the edges `b --> C` and `b --> D` after it, a space in its place, and a line
feed, draw another figure in every version that counts, since the fork `b` is
drawn only where the character stays (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: a pseudostate mark after U+2028] [test: a pseudostate mark after U+2029]
[test: a direction line after U+2028] [test: a direction line after U+2029]
[test: a second name before a brace that U+2028 separates from it] [test: a
second name before a brace that U+2029 separates from it] [test: a pseudostate
mark after U+2028 in a body] [test: a transition line with U+2028]

The test writes the characters as escapes too (see
[tests/line-separators.test.ts](../tests/line-separators.test.ts)). A line that
starts with U+2028 or U+2029 keeps it, with the whitespace before the first
statement, as written: it is part of what the lexer reads, and a second
formatting that read the line without it would read it as any other line.

[test: a line that starts with U+2028] [test: a line that starts with U+2029]
[test: a line that starts with whitespace and U+2028]

A line that dropping a `;` would change the end of, or the `;` that the line
rule ignores in, is printed as written: a `;` after a directive that is not
closed, an ignored `;` next to another `;`, and one before a U+2028 or U+2029
(see [A line that a `;` ends](./compatibility.md#a-line-that-a--ends)).

[test: a semicolon after a directive that is not closed] [test: an ignored
semicolon next to another semicolon] [test: an ignored semicolon and a semicolon
after whitespace] [test: an ignored semicolon before U+2028] [test: an ignored
semicolon before U+2029]

## Kept as written

Apart from description-body indentation under
[Multi-line values](#multi-line-values) and the restricted paragraph margins in
[Notes](#notes), and the terminators dropped under
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement),
the following text is kept as written because changing it would change the
diagram or the input would be rejected:

- the text of a value: a description (excluding the spaces and tabs at the ends
  of the second description of an alias definition, and the runs in the
  descriptions of a state that has two or more), a label, a note, an id after
  `as`, a pseudostate name, a style, apart from the whitespace around the colon
  of its key and its `,` and the runs between its words outside strings,
  comments, `url(`, and the escape after a backslash, and the text of
  `accTitle`;

  [fixture: whitespace-between-tokens/style-string-runs-kept] [fixture:
  descriptions-and-labels/acc-text-runs-collapsed] [fixture: aliases/id-kept]

- what follows the id of a note on one line, and the whitespace after the `:` of
  a description of only whitespace;

- the names and the `""` after `state`, on the line of `state`;

- whether whitespace is written before a `""`;

- a `%%` or an empty description block right before a `{`, up to the `{`;

- a `{` that starts its line and that a comment touches;

- the lines of a statement that holds a `{` and follows a `state` name;

- an arrow and a `:` touching an id that a space would make a keyword;

- a line that holds U+2028 or U+2029, but for the runs of spaces and tabs in the
  text of a direction line that mermaid.js does not read, the gaps that are
  printed as spaces and tabs are, the gap beside a directive between `direction`
  and its value, the inside of an empty description block that is printed `{}`,
  and, in a closed `accDescr` block that holds a text, the gap before the `{`
  and the inside of the braces (see [Line separators](#line-separators));

- a statement protected by a semicolon line or a joining comment region, apart
  from the part of a block's opening line that
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
  formats;

  [fixture:
  statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]

- the whitespace before the first line break of a gap containing trivia.

Keywords omitted from the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
keep their case: `classDef` stays as written; `style`, `click`, and `href` stay
because changing their case changes the drawing in some of the versions that
count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
`default` stays because changing its case changes the drawing in every version
that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
`left of` stays because changing its case changes the drawing (see
[Keyword case](#keyword-case)); `stateDiagram` and `stateDiagram-v2` stay
because mermaid.js rejects the changed case.

[fixture: keyword-case/keywords-kept]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.

A comment stays touching where it touches a state declared by its name alone, a
state named with `as`, a transition that ends with `;`, a transition in the
braces of a composite state that does not end at `[*]`, or a `click`: a version
that counts reads the `%%` as a part of the statement (10.9.8 and 11.7.0 draw no
state `T` for `T%% c`, and draw a state `c` for `A --> B;%% c` and a state `B%%`
for `A --> B%% c` in the braces), so a space before it would change what that
version draws (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: comments/touching-after-state-kept] [fixture:
comments/touching-after-transition-kept] [fixture:
comments/touching-in-composite-kept]

[fixture: comments/mark-run-one-space]
