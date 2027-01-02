# Sequence diagram formatting rules

Japanese version: [sequence.ja.md](./sequence.ja.md)

How prettier-plugin-mmd formats a sequence diagram. Each rule below keeps what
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

The statements after the header stand one level deeper than the header.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, the statements of a block
(`loop`, `alt`, `opt`, `par`, `par_over`, `critical`, `break`, `rect`) and the
participants of a `box` one level deeper than the line that opens it and `end`
at the level of that line, as Prettier prints the lines inside a block. `else`,
`and`, and `option` close one body of a block and open the next, and rule 1 puts
them at the level of that line too, as Prettier prints `} else {` at the level
of `if`.

[fixture: indentation/blocks] [fixture: indentation/sections] [fixture:
indentation/other-blocks-kept]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

Whitespace at the start of a statement normally has no effect on how mermaid.js
reads it. The printer therefore chooses the indentation from the structure of
the diagram, so the same statement at the same level gets the same indentation
however it was indented in the input, except in a data block that is printed as
written.

[fixture: indentation/sections]

When a line ends with the participant id `title` (in any letter case) followed
by a colon, mermaid.js can read the indentation of the next line as the start of
a title. The empty line printed in that case (see [Blank lines](#blank-lines))
lets the next line take its usual indentation. In `A ->> B: title:`, `title:` is
the message text, so the printer adds no empty line.

[fixture: statements-one-per-line/title-id-semicolon-before-message] [fixture:
statements-one-per-line/title-id-mixed-case] [fixture:
indentation/title-colon-in-message-text]

Input
([indentation/blocks-input.mmd](../tests/fixtures/sequence/indentation/blocks-input.mmd)):

```mmd
sequenceDiagram
participant A
loop every minute
A->>B: ping
alt ok
B-->>A: pong
else failed
B-->>A: error
end
end
box aqua Team
participant C
end
rect rgb(0, 0, 255)
A->>C: x
end
```

Output
([indentation/blocks-output.mmd](../tests/fixtures/sequence/indentation/blocks-output.mmd)):

```mmd
sequenceDiagram
  participant A
  loop every minute
    A ->> B: ping
    alt ok
      B -->> A: pong
    else failed
      B -->> A: error
    end
  end
  box aqua Team
    participant C
  end
  rect rgb(0, 0, 255)
    A ->> C: x
  end
```

Input
([indentation/sections-input.mmd](../tests/fixtures/sequence/indentation/sections-input.mmd)):

```mmd
sequenceDiagram
      par a
  A->>B: x
    and b
A->>C: y
end
critical c
A->>B: x
option o
A->>C: y
      end
```

Output
([indentation/sections-output.mmd](../tests/fixtures/sequence/indentation/sections-output.mmd)):

```mmd
sequenceDiagram
  par a
    A ->> B: x
  and b
    A ->> C: y
  end
  critical c
    A ->> B: x
  option o
    A ->> C: y
  end
```

### Statements one per line

Each statement stands on a line of its own. The `;` that separate statements are
dropped: mermaid.js reads a `;` as it reads a line break.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this removal, as [flowchart](./flowchart.md#semicolons) drops a statement-ending
`;`.

[fixture: statements-one-per-line/semicolons-dropped]

A statement written on the line of the header, or after `end` on its line, moves
to a line of its own.
[Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this, as a statement on the header's line or after the end of a block moves to a
line of its own in a [flowchart](./flowchart.md#statements-one-per-line) and in
an [ER diagram](./er.md#statements-one-per-line).

[fixture: statements-one-per-line/split]

A character that mermaid.js does not read, `(`, `)`, `/`, `\`, or `<`, stays on
the line of a message after it, with the text between the two as written:
`(a)->>B: x` is printed as `(a) ->> B: x`. Several such characters, as in
`((a))`, stay there together. Some of the versions that count read the
character, that text, and the name after it as one participant name, and reject
a line that holds the character alone (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A message whose arrow those versions do not have, such as `(a-|\B: x`, which
they reject in either form, is joined too, so that every message is printed in
one form.

[fixture: statements-one-per-line/ignored-characters-kept-with-message]
[fixture: statements-one-per-line/ignored-character-gap-before-message-kept]
[fixture: statements-one-per-line/ignored-character-in-blocks-kept] [fixture:
statements-one-per-line/ignored-character-kept-with-half-arrow-or-semicolon-message]
[test: a U+2028 between a character that mermaid.js does not read and a sequence
message] [test: a U+2029 between a character that mermaid.js does not read and a
sequence message]

The character also stays on its line where what follows it there is no message
of the same block, but those versions read the line from it on as one: a name,
an arrow, an activation mark or none, another name, and `:`, where the arrow
holds `->`, `-x`, or `-)`, in either letter case, no name holds `,`, `+`, `>`,
or `;`, and the directives are left out. So it is before a `title`, as in
`(title a->>B: x`, before `else`, `and`, or `option`, as in `(else a->>B: x`,
before `end`, as in `(end C->>D: y`, and before a description block, as in
`(accDescr{}a->>B: x`. Those versions read the case of a keyword, the
whitespace, the form of a block, and a comment after a block or an `end` as part
of a name or a text. So what they read as the message, from the character to the
next `;` or the end of the line, is printed as written. Only a message of the
diagram at its end whose arrow is the one that those versions read is formatted
as any message: `(end C->>D: y` is printed as `(end C ->> D: y`, and
`(accDescr{}a->>B: x` as `(accDescr{}a ->> B: x`. After their arrow, a message
is part of a name or of the text that they draw, as `c->>D: y` is in
`(accDescr{a->>B: x} c->>D: y`. Where a description block goes on over later
lines, the whole line that it ends on is printed as written too. For those
versions the message ends at the first line break, and that line holds
statements of its own from its start: `title t} c->>D: y` is the title
`t} c->>D: y`, and `accDescr: t};c->>D: y` is the description `t};c->>D: y`. On
the line of the character, what follows the `;` stays on the line, formatted,
with the `;` before it, as in `(else a->>B: x; else z`. Only an `end` that no
statement follows on its line goes on a line of its own. The line of a section
or of an `end` stands at the indentation of the statements before it, where its
first statement stands, as every line does; those versions leave the whitespace
before a name out of it. A line that they do not read so, such as `(else z` or
`(title a,b->>C: x`, is not kept for this.

[fixture:
statements-one-per-line/ignored-character-kept-with-title-holding-arrow]
[fixture: statements-one-per-line/ignored-character-before-section-keyword-kept]
[fixture:
statements-one-per-line/ignored-character-before-accessibility-block-kept]
[fixture: statements-one-per-line/ignored-character-before-end-kept] [fixture:
statements-one-per-line/ignored-character-before-end-with-title-kept] [fixture:
statements-one-per-line/statement-after-text-read-as-message-formatted]
[fixture:
statements-one-per-line/message-after-arrow-of-text-read-as-message-kept]
[fixture:
statements-one-per-line/comment-after-end-in-text-read-as-message-kept]
[fixture: statements-one-per-line/line-that-ends-a-block-read-as-message-kept]
[test: a U+2028 between a character that mermaid.js does not read and a section
keyword] [test: a U+2029 between a character that mermaid.js does not read and a
section keyword] [test: a U+2028 between a block that is read as a message and a
sequence message]

Otherwise the character stands on a line of its own, except on a line that keeps
its statements for another reason. So does `>`, and a character that a `;`, a
line break, or a `>` parts from the message: those versions read no name that
holds one of the three.

[fixture:
statements-one-per-line/ignored-character-before-title-without-arrow-split]
[fixture:
statements-one-per-line/ignored-character-before-title-ending-in-arrow-at-end-of-text-split]
[fixture:
statements-one-per-line/ignored-character-before-section-without-arrow-split]
[fixture:
statements-one-per-line/ignored-character-before-semicolon-or-greater-than-split]
[fixture: statements-one-per-line/ignored-character-on-own-line-split]

A line that holds a `;` outside closed directives that stays and separates no
statements, such as one that the line rule of mermaid.js ignores, keeps its
statements and its `;`, as in a flowchart, except where it is split at a
description block (see
[Statements one per line](./flowchart.md#statements-one-per-line) and
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). Where such a
line is the line of the header, the statements still go below the header,
together: `sequenceDiagram title: style:#c;d;` is printed as `sequenceDiagram`
and `title: style:#c;d;` on the next line. The whitespace right after the header
is not printed there, a U+2028 and a no-break space included: the statement, or
a directive before it, starts that line at its indentation.

[fixture: statements-one-per-line/semicolon-line-kept] [fixture:
statements-one-per-line/semicolon-line-after-the-header-moved] [fixture:
statements-one-per-line/semicolon-inside-a-directive-beside-a-separator-split]
[corpus fixture: sequence/tokens-ignored-semicolon-in-participant-id] [corpus
fixture: sequence/tokens-ignored-semicolon-in-message-id] [fixture:
statements-one-per-line/line-with-ignored-semicolon-kept] [test: a statement of
a kept sequence line without the U+2028 before it] [test: a statement of a kept
sequence line without the no-break space before it] [test: a directive of a kept
sequence line without the U+2028 before it] [test: a statement of a kept
sequence line with the U+2028 that follows a directive] [test: a statement of a
sequence line that an unclosed directive keeps, without the U+2028 before it]

A line also keeps its statements where a directive parts a `;` of a value from
the rest of the value and the line rule would ignore that `;` in a printed line
that held the statement of the value and ended after the `;`:
`loop style:#x%%{a}%%;;A->>B:hi;` stays one line, since on a line of its own
`loop style:#x%%{a}%%;` would lose the `;` of the entity `#x;`. A `style:#x` of
a statement before it does not count, since that statement goes to a line of its
own. The line is kept for it only where a statement, a divider, or an `end`
follows the value on its line.

[fixture:
statements-one-per-line/entity-semicolon-parted-by-a-directive-kept-in-a-header]
[fixture:
statements-one-per-line/entity-semicolon-parted-by-a-directive-kept-in-a-message]
[fixture:
statements-one-per-line/style-word-of-a-statement-before-a-parted-semicolon-split]
[fixture:
statements-one-per-line/entity-semicolon-parted-by-a-directive-kept-before-an-end]
[fixture:
statements-one-per-line/parted-entity-semicolon-with-nothing-after-it-split]

Input
([statements-one-per-line/split-input.mmd](../tests/fixtures/sequence/statements-one-per-line/split-input.mmd)):

```mmd
sequenceDiagram A->>B: x; B->>A: y
loop x
A->>B: y
end A->>B: z
```

Output
([statements-one-per-line/split-output.mmd](../tests/fixtures/sequence/statements-one-per-line/split-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x
  B ->> A: y
  loop x
    A ->> B: y
  end
  A ->> B: z
```

An empty description block, `accDescr {}`, is a statement of its own, also in a
`box`, where it may stand among the participants: a statement written after it
on its line, or the `end` of the box, moves to a line of its own, and mermaid.js
reads the same box. A statement after an empty `accDescr {}` stands on its own
line, as in [flowchart](./flowchart.md#statements-one-per-line) and
[XY chart](./xychart.md#statements-one-per-line) diagrams;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this gap between statements.

[fixture: statements-one-per-line/empty-description-block-in-box] [fixture:
statements-one-per-line/empty-description-block-moves-next-statement] [fixture:
statements-one-per-line/empty-description-block-before-semicolon-and-directive]

Input
([statements-one-per-line/empty-description-block-in-box-input.mmd](../tests/fixtures/sequence/statements-one-per-line/empty-description-block-in-box-input.mmd)):

```mmd
sequenceDiagram
box G
accDescr {} participant B
participant C
accDescr {} end
```

Output
([statements-one-per-line/empty-description-block-in-box-output.mmd](../tests/fixtures/sequence/statements-one-per-line/empty-description-block-in-box-output.mmd)):

```mmd
sequenceDiagram
  box G
    accDescr {}
    participant B
    participant C
    accDescr {}
  end
```

A `;` after the directives that follow an `autonumber`, or a `participant` or an
`actor` that ends with a data block and has no `as`, is kept where more than
directives and comments follow it: without it, mermaid.js removes the directive
and the whitespace at the end of the line hides the line break that the next
statement needs. At the end of the text it is left out: `autonumber %%{wrap}%%;`
on the last line is printed `autonumber %%{wrap}%%`.

[fixture: statements-one-per-line/autonumber-directive-kept] [fixture:
statements-one-per-line/data-block-directive-kept] [fixture:
statements-one-per-line/actor-data-block-directive-kept] [fixture:
statements-one-per-line/autonumber-two-directives-kept] [fixture:
statements-one-per-line/data-block-directive-before-end-kept] [fixture:
statements-one-per-line/data-block-directive-at-end-of-text-dropped] [fixture:
statements-one-per-line/autonumber-directive-at-end-of-text-dropped]

The statements that follow such a `;` on its line, and the `end` of a block,
stand on lines of their own: `autonumber %%{wrap}%%; A->>B: x; B->>A: y` is
printed as `autonumber %%{wrap}%%;`, `A ->> B: x`, and `B ->> A: y`. Statements
that follow the kept `;` stand on their own lines, as in
[flowchart](./flowchart.md#statements-one-per-line) and
[XY chart](./xychart.md#statements-one-per-line) diagrams;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this separation. A block's `end` takes its own line, and the directive and its
required `;` stay with their statement.

[fixture:
statements-one-per-line/autonumber-directive-semicolon-then-statements-split]

A statement written over several lines, such as `autonumber`, a line break, and
`5`, joins as usual, keeping its directive and its `;` with the statement.

[fixture:
statements-one-per-line/directive-semicolon-after-multi-line-statement-aligned]

mermaid.js removes the directive, and whitespace at the end of the line then
hides the line break from the statement, which needs one, and whose last unit
reads no whitespace: `autonumber`, a space, `%%{wrap}%%`, and `;` are accepted,
while the same without the `;` is rejected by every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The last unit of the other statements, a text, an id, or a description after
`as`, reads the whitespace with it (see the specification's
[The statement context](../../spec/docs/diagrams/sequence.md#the-statement-context),
and
[Empty description blocks before a separator](../../spec/docs/diagrams/sequence.md#empty-description-blocks-before-a-separator)
there).

[fixture: statements-one-per-line/closed-directive-semicolon-dropped]

Input
([statements-one-per-line/autonumber-directive-kept-input.mmd](../tests/fixtures/sequence/statements-one-per-line/autonumber-directive-kept-input.mmd)):

```mmd
sequenceDiagram
autonumber %%{wrap}%%;
A->>B: x
```

Output
([statements-one-per-line/autonumber-directive-kept-output.mmd](../tests/fixtures/sequence/statements-one-per-line/autonumber-directive-kept-output.mmd)):

```mmd
sequenceDiagram
  autonumber %%{wrap}%%;
  A ->> B: x
```

Input
([statements-one-per-line/data-block-directive-kept-input.mmd](../tests/fixtures/sequence/statements-one-per-line/data-block-directive-kept-input.mmd)):

```mmd
sequenceDiagram
participant A@{ "type": "actor" } %%{wrap}%%;
A->>B: x
```

Output
([statements-one-per-line/data-block-directive-kept-output.mmd](../tests/fixtures/sequence/statements-one-per-line/data-block-directive-kept-output.mmd)):

```mmd
sequenceDiagram
  participant A@{ "type": "actor" } %%{wrap}%%;
  A ->> B: x
```

### Blank lines

As in a flowchart: a run of empty lines becomes one, and empty lines at the
start and the end of a block are dropped, except as the next paragraphs say.
Prettier treats a line of whitespace only as a blank line;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore prints a
line of spaces and tabs empty and keeps at most one blank line between
statements.

[fixture: blank-lines/collapsed] [fixture:
blank-lines/around-comments-and-directives] [fixture:
blank-lines/block-edges-dropped]

An empty line is printed after a line that mermaid.js reads as ending with
`title:`, where it would otherwise read the next line as a title and reject the
diagram. Such a line ends with the participant id `title`, in any letter case,
and the colon of a message, note, or `link`, `links`, `properties`, or `details`
statement with no text. mermaid.js reads `title:`, one whitespace character, a
line feed included, and a character other than `#`, `;`, or a line feed as a
title (see
[The statement context](../../spec/docs/diagrams/sequence.md#the-statement-context),
rule 14); with the empty line, the character after the first line feed is a line
feed. The line that follows may be a statement, a `#` comment, a line of
directives, or the `end`, `else`, `and`, or `option` of a block.

[fixture: statements-one-per-line/title-id-semicolon-before-message] [fixture:
statements-one-per-line/title-id-mixed-case] [fixture:
statements-one-per-line/title-id-separators-note] [fixture:
directives/title-id-link] [fixture: directives/title-links-directive] [fixture:
directives/title-properties-directive] [fixture:
directives/title-details-directive] [fixture:
directives/title-as-message-destination] [fixture:
comments/title-as-message-destination-before-hash] [fixture:
blank-lines/title-as-message-destination-before-end] [fixture:
statements-one-per-line/title-id-semicolon-before-else] [fixture:
blank-lines/title-id-before-and] [fixture:
statements-one-per-line/title-id-semicolon-before-option]

mermaid.js removes a comment line such as `%% c` together with any empty lines
and lines of directives immediately before it. When an empty line is needed, the
printer puts it after the last such comment line. A line containing only `%%`
stays in the text that mermaid.js reads, so the empty line goes before it.

[fixture: blank-lines/title-as-message-destination-before-comment-and-end]
[fixture: statements-one-per-line/title-id-semicolon-directive-before-comment]
[fixture: blank-lines/title-id-blank-before-semicolon-and-comment] [fixture:
blank-lines/title-id-before-style-comment-and-message] [fixture:
blank-lines/title-id-before-style-comment-and-end] [fixture:
blank-lines/title-id-before-style-comment-and-blank] [fixture:
blank-lines/title-id-before-bare-percents]

No empty line is added where mermaid.js reads no title without one: where
whitespace or a `;` that mermaid.js reads stays after `title:` on its line,
where the line that would follow starts at the first column with a `#` comment
or a `;`, where that line starts at the first column and holds only directives
with no whitespace between them, and at the end of the diagram.

[fixture: statements-one-per-line/title-id-space-before-semicolon] [fixture:
blank-lines/title-before-kept-semicolon] [fixture:
blank-lines/title-id-with-two-kept-semicolons] [fixture:
blank-lines/title-before-hash-at-first-column-zero-width] [fixture:
blank-lines/title-before-semicolon-at-first-column-zero-width] [fixture:
directives/title-id-directive-before-end-zero-width] [fixture:
directives/title-id-directive-moved-from-end-zero-width] [fixture:
blank-lines/title-at-end-of-diagram] [fixture:
blank-lines/title-id-before-final-style-comment]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/sequence/blank-lines/collapsed-input.mmd)):

```mmd
sequenceDiagram


A->>B: x



B->>A: y
loop x

A->>B: z

end
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/sequence/blank-lines/collapsed-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x

  B ->> A: y
  loop x
    A ->> B: z
  end
```

### Whitespace between tokens

Within a line, a run of spaces and tabs between two tokens becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between a keyword and what it takes, as Prettier prints `return  x` as
`return x;`. Tokens that touch keep touching, as in a flowchart, except for the
text after a prefix or a keyword of a block, which stands after one space.

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/tabs-collapsed]

A wrap prefix, `wrap:` or `nowrap:`, is separated from its text by one space,
also where they touched: `A->>B:wrap:x` is printed `A ->> B: wrap: x`, and so is
the text of a note, of the alias of a participant, and of a `details`, `link`,
`links`, or `properties` statement, where the runs that stay as written stay:
`details A: wrap:x   y` is printed `details A: wrap: x   y`. Prettier puts one
space after a colon before a value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the same space
for spaces and tabs after `wrap:` and `nowrap:`. The text after the keyword of a
block or a section (`loop`, `alt`, `else`, `opt`, `par`, `and`, `critical`,
`option`, `break`, `rect`, `box`) stands after one space too: `loop$$x$$` is
printed `loop $$x$$`, and `par-:<>,;# comment` is printed `par -:<>,;# comment`.
The whitespace is not in the Db;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a block or section keyword and its text, as Prettier
prints `return  x` as `return x;`.

[fixture: whitespace-between-tokens/wrap-text-spaced] [fixture:
whitespace-between-tokens/block-text-touching-spaced] [fixture:
whitespace-between-tokens/details-wrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/details-nowrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/link-wrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/link-nowrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/links-wrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/links-nowrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/properties-wrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/properties-nowrap-prefix-touching-runs-kept] [fixture:
whitespace-between-tokens/link-prefix-mixed-run-spaced] [fixture:
whitespace-between-tokens/links-prefix-mixed-run-spaced] [fixture:
whitespace-between-tokens/properties-prefix-mixed-run-spaced] [fixture:
whitespace-between-tokens/note-nowrap-prefix-mixed-run-spaced] [fixture:
whitespace-between-tokens/alias-wrap-prefix-mixed-run-spaced] [fixture:
whitespace-between-tokens/alias-nowrap-prefix-mixed-run-spaced] [fixture:
whitespace-between-tokens/details-wrap-prefix-one-space]

A directive in the gap is placed as under [Directives](#directives). A U+2028 or
U+2029 in a gap with no directive is printed as one space, except where
[Line separators](#line-separators) keeps it.

[fixture: whitespace-between-tokens/block-text-beside-directive] [test: U+2028
between a block keyword and its text] [test: U+2029 between a wrap prefix and
its text] [test: U+2028 before the bracket that starts the text of a block of a
sequence diagram] [test: U+2029 before the string that starts the text of a box
of a sequence diagram]

The `,` between the ids of a note over two participants touches the id before it
and has one space after it, as in `Note over A, B`: `note over A , B` is printed
`Note over A, B`. Every spelling that mermaid.js accepts gives the same Db, so
nothing forces the form. The five notes over two participants in the
documentation of mermaid.js are all written `A,B`, which does not decide the
form: the whitespace that Prettier prints beside a comma, none before it and one
space after it, comes before the form of the documentation
([two](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/sequenceDiagram.md#L49-L77)
and
[three](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/sequenceDiagram.md#L445-L464)).

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/comma-touching]

What stands in the gap beside the `,` is treated as in
[Arrow spacing](#arrow-spacing). The keywords of the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
are printed in the case shown there (`PARTICIPANT A` is `participant A`, `NOTE`
is `Note`, `LOOP` is `loop`). mermaid.js reads them in any case and the Db is
the same. A keyword that the table does not list keeps the case in which it is
written (`PROPERTIES`).

[fixture: whitespace-between-tokens/keyword-case-one-form] [fixture:
keyword-case/statements-one-form] [fixture: keyword-case/blocks-one-form]

Input
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
sequenceDiagram
participant   A   as   Alice
autonumber  10   5
create   participant C
A->>C: x
note  over A ,C: n
A->>B: wrap:x
A->>B: wrap:   y
```

Output
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
sequenceDiagram
  participant A as Alice
  autonumber 10 5
  create participant C
  A ->> C: x
  Note over A, C: n
  A ->> B: wrap: x
  A ->> B: wrap: y
```

Input
([whitespace-between-tokens/keyword-case-one-form-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/keyword-case-one-form-input.mmd)):

```mmd
sequenceDiagram
PARTICIPANT A
Note LEFT OF A: x
participant B AS Bob
LOOP x
A->>B: y
END
```

Output
([whitespace-between-tokens/keyword-case-one-form-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/keyword-case-one-form-output.mmd)):

```mmd
sequenceDiagram
  participant A
  Note left of A: x
  participant B as Bob
  loop x
    A ->> B: y
  end
```

A run of spaces and tabs in the text of a message, a note, a block, a `box`, and
a description after `as` is printed as one space, but for a run of tabs alone
between two characters of a text that mermaid.js wraps, which stays as written
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
while a run inside the name and the URL of a `link`, and inside a string of the
JSON of `links`, stays as written (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and so do a run inside a string of the JSON of `properties` (see
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)) and a run inside the
text of a `details` (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A run outside the name and the URL of a `link`, such as a run beside the `@` of
`link A: Docs   @   https://x.y`, and a run outside the strings of the JSON, is
printed as one space. A run in the color of a `box` stays where a selector of
the settings compares `fill` (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
A text stays as written in a diagram whose frontmatter or directives declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
but for the text of a block and the color of a `rect`, which are printed there
as in a diagram without the declaration (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/values-runs-collapsed] [fixture:
whitespace-between-tokens/values-of-other-statements-runs-collapsed] [fixture:
whitespace-between-tokens/html-tag-runs-collapsed] [fixture:
whitespace-between-tokens/link-html-tag-runs-collapsed] [fixture:
whitespace-between-tokens/links-html-tag-runs-collapsed] [fixture:
whitespace-between-tokens/properties-html-tag-runs-collapsed] [fixture:
whitespace-between-tokens/escaped-theme-css-runs-kept] [fixture:
whitespace-between-tokens/white-space-theme-css-block-text-runs-collapsed]
[fixture:
whitespace-between-tokens/white-space-theme-css-rect-color-runs-collapsed]
[fixture: whitespace-between-tokens/block-text-html-tag-runs-collapsed]
[fixture:
whitespace-between-tokens/white-space-theme-css-block-text-html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/white-space-theme-css-message-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-link-runs-kept]
[fixture:
whitespace-between-tokens/white-space-theme-css-link-outside-runs-kept]
[fixture:
whitespace-between-tokens/white-space-theme-css-links-outside-runs-kept]
[fixture:
whitespace-between-tokens/white-space-theme-css-properties-outside-runs-kept]
[fixture: whitespace-between-tokens/details-id-runs-kept] [fixture:
whitespace-between-tokens/details-id-tab-runs-kept] [fixture:
whitespace-between-tokens/details-wrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/details-semicolon-runs-kept] [fixture:
whitespace-between-tokens/details-hash-comment-runs-kept] [fixture:
whitespace-between-tokens/details-percent-signs-runs-kept] [fixture:
whitespace-between-tokens/details-directive-in-text-runs-kept] [fixture:
whitespace-between-tokens/details-entity-runs-kept] [fixture:
whitespace-between-tokens/details-directive-after-text-runs-kept] [fixture:
whitespace-between-tokens/details-nowrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/link-nowrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/links-nowrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/properties-nowrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/details-html-tag-runs-kept] [fixture:
whitespace-between-tokens/white-space-theme-css-details-runs-kept] [fixture:
whitespace-between-tokens/link-name-and-url-runs-kept] [fixture:
whitespace-between-tokens/link-url-tab-runs-kept] [fixture:
whitespace-between-tokens/link-name-tab-runs-kept] [fixture:
whitespace-between-tokens/link-at-tab-runs-collapsed] [fixture:
whitespace-between-tokens/link-names-differing-by-runs-kept] [fixture:
whitespace-between-tokens/link-without-at-runs-kept] [fixture:
whitespace-between-tokens/link-at-first-runs-kept] [fixture:
whitespace-between-tokens/link-at-second-runs-collapsed] [fixture:
whitespace-between-tokens/link-character-before-at-dropped-runs-collapsed]
[fixture: whitespace-between-tokens/link-astral-character-before-at-runs-kept]
[fixture: whitespace-between-tokens/link-second-at-in-url-runs-kept] [fixture:
whitespace-between-tokens/link-wrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/link-semicolon-runs-kept] [fixture:
whitespace-between-tokens/link-percent-signs-in-url-runs-kept] [fixture:
whitespace-between-tokens/link-hash-comment-runs-kept] [fixture:
whitespace-between-tokens/link-entity-in-url-runs-kept] [fixture:
whitespace-between-tokens/link-directive-in-url-runs-kept] [fixture:
whitespace-between-tokens/link-directive-in-url-outside-runs-kept] [fixture:
whitespace-between-tokens/links-string-runs-kept] [fixture:
whitespace-between-tokens/links-keys-differing-by-runs-kept] [fixture:
whitespace-between-tokens/links-escaped-quote-and-backslash-runs-kept] [fixture:
whitespace-between-tokens/links-backslash-before-closing-quote-runs-collapsed]
[fixture: whitespace-between-tokens/links-unclosed-string-runs-collapsed]
[fixture:
whitespace-between-tokens/links-unclosed-string-backslash-end-runs-collapsed]
[fixture: whitespace-between-tokens/links-tab-in-string-runs-kept] [fixture:
whitespace-between-tokens/links-key-tab-in-string-runs-kept] [fixture:
whitespace-between-tokens/links-top-level-string-runs-kept] [fixture:
whitespace-between-tokens/links-array-runs-kept] [fixture:
whitespace-between-tokens/links-quoted-text-that-is-no-json-runs-kept] [fixture:
whitespace-between-tokens/links-wrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/links-semicolon-runs-kept] [fixture:
whitespace-between-tokens/links-percent-signs-runs-collapsed] [fixture:
whitespace-between-tokens/links-hash-comment-runs-kept] [fixture:
whitespace-between-tokens/links-directive-in-string-runs-kept] [fixture:
whitespace-between-tokens/links-entity-in-string-runs-kept] [fixture:
whitespace-between-tokens/properties-string-runs-kept] [fixture:
whitespace-between-tokens/properties-tab-in-string-runs-kept] [fixture:
whitespace-between-tokens/properties-escaped-quote-and-backslash-runs-kept]
[fixture:
whitespace-between-tokens/properties-backslash-before-closing-quote-runs-collapsed]
[fixture: whitespace-between-tokens/properties-unclosed-string-runs-collapsed]
[fixture:
whitespace-between-tokens/properties-unclosed-string-backslash-end-runs-collapsed]
[fixture:
whitespace-between-tokens/properties-quoted-text-that-is-no-json-runs-kept]
[fixture: whitespace-between-tokens/properties-top-level-string-runs-kept]
[fixture: whitespace-between-tokens/properties-array-runs-kept] [fixture:
whitespace-between-tokens/properties-wrap-prefix-runs-kept] [fixture:
whitespace-between-tokens/properties-hash-comment-runs-kept] [fixture:
whitespace-between-tokens/properties-percent-signs-runs-collapsed] [fixture:
whitespace-between-tokens/properties-entity-in-string-runs-kept] [fixture:
whitespace-between-tokens/properties-directive-in-string-runs-kept] [fixture:
whitespace-between-tokens/links-end-of-text-whitespace-dropped] [fixture:
whitespace-between-tokens/properties-end-of-text-whitespace-dropped] [fixture:
whitespace-between-tokens/block-text-tab-runs-kept] [fixture:
whitespace-between-tokens/message-wrap-prefix-tab-runs-kept] [fixture:
whitespace-between-tokens/note-wrap-prefix-tab-runs-kept] [fixture:
whitespace-between-tokens/alias-wrap-prefix-tab-runs-kept] [fixture:
whitespace-between-tokens/no-wrap-tab-runs-collapsed]

mermaid.js reads the text of a `box` as a whole: when its first word is no
color, it takes the whole text as the name of the box, and reads the prefix
`wrap:` or `nowrap:` from it. The runs of spaces in it are printed as one space,
as in any other text (`box aqua   Team   A` is printed `box aqua Team A`), but
not in a color that a selector of the settings reads (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)),
and a run of tabs alone stays where the text wraps, which depends on whether the
first word is a color: `box Purple nowrap: x` does not wrap where the settings
make the diagram wrap, since `Purple` is a color, and `box Group nowrap: x`
does, since `Group` is none, as defined under
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same).

[fixture: whitespace-between-tokens/values-runs-collapsed] [fixture:
whitespace-between-tokens/box-text-runs-collapsed] [fixture:
whitespace-between-tokens/box-text-tab-runs-kept-where-wrap-is-set] [fixture:
whitespace-between-tokens/box-wrap-prefix-tab-runs-kept] [fixture:
whitespace-between-tokens/box-color-nowrap-prefix-setting-tab-runs-collapsed]
[fixture:
whitespace-between-tokens/box-word-nowrap-prefix-setting-tab-runs-kept]

The data block of a participant, `@{ ... }`, touches its id, also where a
no-break space, an ideographic space or a byte order mark stood between them:
some of the versions that count reject `participant A` followed by a no-break
space and `@{ "type": "queue" }`, but accept `participant A@{ "type": "queue" }`
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: no-break space between the id of a participant and its data block] [test:
byte order mark between the id of a participant and its data block] [test:
ideographic space between the id of a participant and its data block]

The data block may stand on one line or on several, and `as` may follow it.

[fixture: whitespace-between-tokens/data-block-space-before-removed] [fixture:
whitespace-between-tokens/data-block-space-before-removed-alias] [fixture:
whitespace-between-tokens/data-block-multi-line-space-before-removed] [fixture:
whitespace-between-tokens/data-block-space-before-removed-between-statements]

A directive between the id and `@{` is placed as under
[Directives](#directives), touching both, as the gap has no space:
`participant A %%{init: {}}%% @{ "type": "queue" }` is printed
`participant A%%{init: {}}%%@{ "type": "queue" }`.

[fixture: whitespace-between-tokens/data-block-space-before-after-directive]

Its keys and values stay written. It changes as
[Data blocks](./flowchart.md#data-blocks) says in the whitespace around its
entries that YAML reads as no part of a key or a value, in the eligible margins
of [Multi-line values](#multi-line-values), and in the spaces and tabs at the
ends of a block on one line, which become one space each:
`participant A@{"type":"queue"}` becomes `participant A@{ "type": "queue" }`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
inside each end, as it gives for braces that hold names with their values:
Prettier prints `x = {a:1}` as `x = { a: 1 };`.

[fixture: whitespace-between-tokens/data-block-padded] [fixture:
whitespace-between-tokens/data-block-directive-padded] [fixture:
whitespace-between-tokens/data-block-entry-spacing]

A long block is not split over lines, since mermaid.js rejects the lines of a
block mapping there.

[fixture: whitespace-between-tokens/data-block-long-kept]

The block stays as written where that rule says so.

[fixture: whitespace-between-tokens/data-block-kept-line-kept] [test: data
blocks: sequence one line with U+2028 inside] [test: data blocks: sequence one
line with U+2029 inside] [test: data blocks: sequence one line with no-break
spaces at the ends] [fixture:
whitespace-between-tokens/data-block-padded-zero-width] [fixture:
whitespace-between-tokens/data-block-surrounding-trivia] [fixture:
whitespace-between-tokens/data-block-and-ignored-line-kept] [fixture:
whitespace-between-tokens/actor-data-block-kept]

A data block of a `participant` or an `actor`, with or without `create`, that
holds none of `:`, `,`, `;`, and `>`, and no line break, is read by a version
that counts as a part of the name of the participant, with the whitespace before
it, the whitespace inside it, and the whitespace before a `%%` comment after it,
whatever whitespace characters it holds but a line break. So the gap before the
block, the block, and that gap before the comment stay as written, and the block
is not padded: `participant A   @{ x }` and `actor B@{x}` stay, and so does the
whitespace before the `%%` in `participant C@{ y }   %% c`. This reason holds
for a `participant`: with one space before the `%%`, the older versions that
count draw another name. The same holds for an `actor` and for a participant
that `create` makes: with one space before the `%%`, the SVG of the older
versions that count holds another name, in the `name` attribute and in the
label, though the pixels are the same, so the whitespace before their `%%` stays
as written too. The gap before the block is one that
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) would
close: [flowchart](./flowchart.md#whitespace-between-tokens) diagrams write the
`@{` of `A@{ shape: rect }` touching the id, since mermaid.js rejects whitespace
before it there. After the block, a `#` comment stands after one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. mermaid.js removes the
directives before it reads the name, so the name runs over a directive in that
whitespace, one that is not closed included, and the whitespace on both sides of
it stays: `participant B@{x}   %%{init: {}}%%   %% c`. A directive that ends the
line, with no comment after it, is an ordinary gap, printed
`participant E@{z} %%{init: {}}%%`. A directive after the last unit of a line
has one space before it where whitespace was written (spaces, tabs, or another
whitespace character that is no U+2028 or U+2029), under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`x = a;   /*c*/` as `x = a; /*c*/`. Prettier prints a no-break space, a form
feed, a vertical tab, U+3000, U+FEFF, U+1680, U+202F, U+205F, and each of U+2000
to U+200A between `x = a;` and `/*c*/` as one space too, in every parser of
JavaScript (the stylesheet languages reject most of them), and every version
that counts draws the printed text the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A block with one of these characters or with a line break is printed as above
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/data-block-name-gap-before-kept] [fixture:
whitespace-between-tokens/data-block-name-comment-gap-kept] [fixture:
whitespace-between-tokens/data-block-name-directive-then-comment-gap-kept]
[fixture:
whitespace-between-tokens/data-block-name-unclosed-directive-then-comment-gap-kept]
[fixture:
whitespace-between-tokens/data-block-name-directive-at-line-end-spaced]
[fixture: whitespace-between-tokens/data-block-space-only-kept] [fixture:
whitespace-between-tokens/compat-malformed-data-block-kept] [fixture:
whitespace-between-tokens/data-block-name-end-characters-padded] [fixture:
whitespace-between-tokens/data-block-name-created-kept] [fixture:
whitespace-between-tokens/data-block-name-created-comment-gap-kept] [fixture:
whitespace-between-tokens/data-block-hash-comment-one-space] [test: data blocks:
sequence name block with a no-break space before a comment] [test: data blocks:
sequence name block with an ideographic space before a comment] [test: data
blocks: sequence name block with a form feed before a comment] [test: sequence:
the data block of a participant, a no-break space, and a directive that ends the
line] [test: sequence: the data block of a participant, U+3000, and a directive
that ends the line] [test: sequence: the data block of a participant, a form
feed, and a directive that ends the line] [test: sequence: the data block of a
participant, a vertical tab, and a directive that ends the line] [test:
sequence: the data block of a participant, U+FEFF, and a directive that ends the
line] [test: sequence: the data block of a participant, U+2002, and a directive
that ends the line] [test: sequence: the data block of a participant, two
no-break spaces, and a directive that ends the line] [test: sequence: the data
block of a participant, a space and a no-break space, and a directive that ends
the line] [test: sequence: the data block of a participant, U+2000, and a
directive that ends the line] [test: sequence: the data block of a participant,
U+2001, and a directive that ends the line] [test: sequence: the data block of a
participant, U+2003, and a directive that ends the line] [test: sequence: the
data block of a participant, U+2004, and a directive that ends the line] [test:
sequence: the data block of a participant, U+2005, and a directive that ends the
line] [test: sequence: the data block of a participant, U+2006, and a directive
that ends the line] [test: sequence: the data block of a participant, U+2007,
and a directive that ends the line] [test: sequence: the data block of a
participant, U+2008, and a directive that ends the line] [test: sequence: the
data block of a participant, U+2009, and a directive that ends the line] [test:
sequence: the data block of a participant, U+200A, and a directive that ends the
line] [test: sequence: the data block of a participant, U+1680, and a directive
that ends the line] [test: sequence: the data block of a participant, U+202F,
and a directive that ends the line] [test: sequence: the data block of a
participant, U+205F, and a directive that ends the line] [test: sequence: the
text of a message, a no-break space, and a directive that ends the line] [test:
sequence: the text of a message, U+3000, and a directive that ends the line]
[test: sequence: the text of a message, a form feed, and a directive that ends
the line] [test: sequence: the text of a message, a vertical tab, and a
directive that ends the line] [test: sequence: the text of a message, U+FEFF,
and a directive that ends the line] [test: sequence: the text of a message,
U+2002, and a directive that ends the line] [test: sequence: the text of a
message, two no-break spaces, and a directive that ends the line] [test:
sequence: the text of a message, a space and a no-break space, and a directive
that ends the line] [test: sequence: the text of a message, U+2000, and a
directive that ends the line] [test: sequence: the text of a message, U+2001,
and a directive that ends the line] [test: sequence: the text of a message,
U+2003, and a directive that ends the line] [test: sequence: the text of a
message, U+2004, and a directive that ends the line] [test: sequence: the text
of a message, U+2005, and a directive that ends the line] [test: sequence: the
text of a message, U+2006, and a directive that ends the line] [test: sequence:
the text of a message, U+2007, and a directive that ends the line] [test:
sequence: the text of a message, U+2008, and a directive that ends the line]
[test: sequence: the text of a message, U+2009, and a directive that ends the
line] [test: sequence: the text of a message, U+200A, and a directive that ends
the line] [test: sequence: the text of a message, U+1680, and a directive that
ends the line] [test: sequence: the text of a message, U+202F, and a directive
that ends the line] [test: sequence: the text of a message, U+205F, and a
directive that ends the line]

A line that mermaid.js reads as nothing, such as `)` alone, is kept and stands
at the level of the statements around it.

[fixture: whitespace-between-tokens/data-block-and-ignored-line-kept] [corpus
fixture: sequence/lex-invalid-line-parenthesis] [fixture:
whitespace-between-tokens/ignored-line-in-block-kept]

Input
([whitespace-between-tokens/values-runs-collapsed-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/values-runs-collapsed-input.mmd)):

```mmd
sequenceDiagram
A->>B: x   y
box Group   1
participant C
end
links A: {"a":  "b"}
loop   every  minute
A->>B: z
end
```

Output
([whitespace-between-tokens/values-runs-collapsed-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/values-runs-collapsed-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x y
  box Group 1
    participant C
  end
  links A: {"a": "b"}
  loop every minute
    A ->> B: z
  end
```

Input
([whitespace-between-tokens/data-block-and-ignored-line-kept-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/data-block-and-ignored-line-kept-input.mmd)):

```mmd
sequenceDiagram
participant A@{ "type":   "queue" }
A->>B: x
)
```

Output
([whitespace-between-tokens/data-block-and-ignored-line-kept-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/data-block-and-ignored-line-kept-output.mmd)):

```mmd
sequenceDiagram
  participant A@{ "type": "queue" }
  A ->> B: x
  )
```

A `;` that the line rule ignores between two tokens of a statement stands
against the token before it, with one space after it where whitespace was
written in the gap, on either side of the `;`, and none where none was written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the position
and the space for spaces and tabs, as Prettier prints
`for (let i = 0 ;i < 3 ;i++) {}` as `for (let i = 0; i < 3; i++) {}`. Where
nothing was written in the gap, the space is not added, since some of the
versions that count read the line and draw it differently with the space (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/ignored-semicolon-before-of-attached]
[fixture:
whitespace-between-tokens/ignored-semicolon-before-of-spaced-after-kept]
[fixture: whitespace-between-tokens/ignored-semicolon-tab-before-spaced-after]
[fixture: whitespace-between-tokens/ignored-semicolon-attached-kept] [fixture:
whitespace-between-tokens/ignored-semicolon-attached-after-as-kept] [fixture:
whitespace-between-tokens/ignored-semicolon-tab-after-spaced] [fixture:
whitespace-between-tokens/ignored-semicolon-run-after-spaced] [test: a `;` that
the line rule ignores after a no-break space] [test: a `;` that the line rule
ignores after a form feed]

### Keyword case

The keywords of the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
are printed in the case shown there: `ACTOR`, `AUTONUMBER`, `ACTIVATE`,
`DEACTIVATE`, `BOX`, `CREATE`, `DESTROY`, `LINK`, `LINKS`, `OVER`, `LEFT`,
`RIGHT`, `AS`, and `OF` in the statements, and `ALT`, `ELSE`, `OPT`, `PAR`,
`AND`, `CRITICAL`, `OPTION`, `BREAK`, `RECT`, `LOOP`, and `END` in the blocks
are printed in lower case, and `NOTE` is printed `Note`. A keyword that some
versions read as part of a message keeps its case (see
[Statements one per line](#statements-one-per-line)).

[fixture: keyword-case/statements-one-form] [fixture:
keyword-case/statements-one-form-2] [fixture: keyword-case/blocks-one-form]
[fixture: keyword-case/blocks-one-form-2]

Input (escaped):
`"sequenceDiagram\nACTOR A AS Alice\nparticipant B\nAUTONUMBER\nACTIVATE A\nDEACTIVATE A\nBOX Group\nparticipant C\nEND\nNote OVER A,B: together\nNote RIGHT OF A: side\nLINK A: Docs @ https://example.com\nLINKS B: {\"Docs\":\"https://example.com\"}"`.

Output
([keyword-case/statements-one-form-output.mmd](../tests/fixtures/sequence/keyword-case/statements-one-form-output.mmd)):

```mmd
sequenceDiagram
  actor A as Alice
  participant B
  autonumber
  activate A
  deactivate A
  box Group
    participant C
  end
  Note over A, B: together
  Note right of A: side
  link A: Docs @ https://example.com
  links B: {"Docs":"https://example.com"}
```

### Colors

A color function that stands alone as the text of a `rect`, or as the color of a
`box`, is printed with one space after each comma: `rect rgb(191,223,255)` is
printed `rect rgb(191, 223, 255)`, and `box hsl(10,40%,90%) Team` is printed
`box hsl(10, 40%, 90%) Team`. The documentation of mermaid.js writes the colors
of a `rect` so (all 4 examples), and those of a `box` as often with the space as
without it, so 6 of the 8 examples have it. The color of a `box` is the part of
its text that mermaid.js asks the browser about (`color-candidate`); when the
browser does not take it for a color, mermaid.js takes the whole text of the box
for its title, and the spaces would change the title. So the printer touches
only a function of the form that every browser reads: `rgb(` with three
arguments and `rgba(` with four (`rgb(10%,20,30)` is no color), `hsl(` with
three and `hsla(` with four, the first of an `hsl` a number and the second and
the third a percentage, all in lower case. The exceptions are a number that ends
in a dot (`rgb(5.,2,3)`), which no browser reads, a fraction in a numeric
channel of an `rgb` (`rgb(1.5,2,3)`), which some browsers do not read, and a
percentage as the alpha value of an `rgba` or an `hsla` (`rgba(1,2,3,50%)`), for
which browser-compat-data records no first version. In a `rect`, which has no
title, the printer touches these as well, and in a `box` they stay as written.
`box rgb(33,66,99) Team (x)` stays as written, since the pattern of mermaid.js
reads up to the last `)`, and so do `box RGB(33,66,99) Team`,
`box rgb (33,66,99) Team`, and a `rect` with more text than the function. Spaces
and tabs before a comma, immediately after the opening `(`, and immediately
before the closing `)` of a function that gets these spaces are dropped:
`rect rgb( 191 ,223,255 )` is printed `rect rgb(191, 223, 255)`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space there,
as Prettier prints `f( a , b )` as `f(a, b);`. A directive there touches both
units, and after a comma it stands between two spaces (see
[Directives between tokens](./compatibility.md#directives-between-tokens)):
`rect rgb( 1 %%{init: {}}%% ,2,3)` is printed `rect rgb(1%%{init: {}}%%, 2, 3)`,
and `rect rgb(1,%%{init: {}}%%2,3)` is printed
`rect rgb(1, %%{init: {}}%% 2, 3)`.

If a style sheet in the settings has an attribute selector that compares `fill`
by value, the formatter keeps every `rect` color and every `box` candidate that
a browser can read as a color. The selector can read the spaces in the color.
CSS applies to the whole figure. Formatting writes no selectors, so the test for
such a selector gives the same answer before and after formatting. A candidate
that no browser reads as a color starts the title, which is printed as it is
without the selector (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/rect-kept-where-css-reads-fill] [fixture:
colors/box-kept-where-css-reads-fill] [fixture:
colors/box-title-spaced-where-css-reads-fill] [fixture:
colors/rect-kept-where-css-reads-words-of-fill] [fixture:
colors/rect-spaced-where-css-asks-for-fill]

[fixture: colors/functions-spaced] [fixture: colors/function-padding-dropped]
[fixture: colors/function-padding-runs-dropped] [fixture:
directives/color-function-gaps] [fixture:
colors/function-directive-touching-comma] [fixture:
colors/function-single-tab-printed-as-one-space] [fixture:
colors/function-comma-runs-printed-as-comma-space] [fixture:
colors/function-open-paren-single-tab-dropped] [fixture:
colors/function-before-comma-single-tab-dropped] [fixture:
colors/function-close-paren-single-tab-dropped] [fixture:
colors/function-after-comma-tab-run-printed-as-one-space] [fixture:
colors/function-after-comma-space-tab-mix-printed-as-one-space] [fixture:
colors/rect-leading-and-comma-padding-dropped] [fixture:
colors/rect-open-paren-padding-dropped] [fixture:
colors/rect-close-paren-padding-dropped] [fixture:
colors/box-open-paren-padding-dropped] [fixture:
colors/box-close-paren-padding-dropped] [fixture:
colors/box-comma-padding-dropped] [fixture: colors/functions-as-written]
[fixture: colors/box-functions-that-some-or-no-browser-reads-as-written]
[fixture: colors/box-percentages-with-a-fraction-spaced] [fixture:
colors/functions-beside-comment-marks-and-directives]

A directive within a channel is removed before the function is recognized, and
stays as written while the commas take their ordinary spacing. Prettier puts one
space after each comma in a call, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the commas of a
color function the same gap for spaces and tabs when a directive stands in a
channel. See
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)
for the versions that were run and the Db.

[fixture: colors/directive-in-channel]

Input
([colors/functions-spaced-input.mmd](../tests/fixtures/sequence/colors/functions-spaced-input.mmd)):

```mmd
sequenceDiagram
participant A
participant B
rect rgb(191,223,255)
A->>B: one
end
rect rgba(0,0,255,.1)
A->>B: two
end
rect hsl(120,100%,50%)
A->>B: three
end
rect hsla(120,100%,50%,0.5)
A->>B: four
end
rect rgb(10%,20%,30%)
A->>B: five
end
rect rgb(191,223, 255)
A->>B: six
end
rect rgb(191,  223,   255)
A->>B: seven
end
box rgb(33,66,99)
participant C
end
box rgba(33,66,99,0.5) Team
participant D
end
box hsl(10,40%,90%) Team
participant E
end
box hsla(10,40%,90%,0.5)Team
participant F
end
```

Output
([colors/functions-spaced-output.mmd](../tests/fixtures/sequence/colors/functions-spaced-output.mmd)):

```mmd
sequenceDiagram
  participant A
  participant B
  rect rgb(191, 223, 255)
    A ->> B: one
  end
  rect rgba(0, 0, 255, .1)
    A ->> B: two
  end
  rect hsl(120, 100%, 50%)
    A ->> B: three
  end
  rect hsla(120, 100%, 50%, 0.5)
    A ->> B: four
  end
  rect rgb(10%, 20%, 30%)
    A ->> B: five
  end
  rect rgb(191, 223, 255)
    A ->> B: six
  end
  rect rgb(191, 223, 255)
    A ->> B: seven
  end
  box rgb(33, 66, 99)
    participant C
  end
  box rgba(33, 66, 99, 0.5) Team
    participant D
  end
  box hsl(10, 40%, 90%) Team
    participant E
  end
  box hsla(10, 40%, 90%, 0.5)Team
    participant F
  end
```

### Arrow spacing

A message has one space before and after its arrow, as a flowchart link does:
`Alice->>Bob: hi` becomes `Alice ->> Bob: hi`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs on each side of the arrow, as Prettier prints `x = a+b` as
`x = a + b;`.

[fixture: arrow-spacing/spaced]

The `+` or `-` after the arrow is a mark that modifies the target, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space
between them for spaces and tabs, as Prettier prints `x = - b;` as `x = -b;`:
`A ->> + B` is printed `A ->> +B`.

[fixture: arrow-spacing/plus-and-minus-touching] [fixture:
arrow-spacing/plus-and-minus-touching-tab]

The whitespace beside a `()` stays as written, touching, one space, or a run,
and a directive there stays between its whitespace: `A () ->> () B` is printed
as it is, `A   () ->> () B` keeps its three spaces, and `A()->>()B` is printed
`A() ->> ()B`, since some versions that count read the `()` as part of the name
next to it, with the whitespace (see
[Sequence messages with a central connection](./compatibility.md#sequence-messages-with-a-central-connection)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: arrow-spacing/parentheses-touching] [fixture:
arrow-spacing/parentheses-gap-run-kept] [fixture:
arrow-spacing/parentheses-gap-directive-kept]

mermaid.js reads the spellings of a `+` or `-` with and without the whitespace
as the same message, except for a `-` before a target that would read as an
arrow with it (below), so nothing else forces the form. A sign written touching
the arrow, `->>+ John`, is printed with the sign on the target as well, like
`A->>+B`, which is printed `A ->> +B`. The whitespace is dropped only where a
gap holds nothing but whitespace. A directive in the gap is placed as under
[Directives](#directives): `A%%{init: {}}%%->>B: v` is printed
`A %%{init: {}}%% ->> B: v`, and `A ->> +%%{init: {}}%% B: v` is printed
`A ->> +%%{init: {}}%%B: v`, since the `+` touches the target.

[fixture: arrow-spacing/directive-beside-arrow] [fixture:
arrow-spacing/directive-beside-arrow-runs] [fixture:
arrow-spacing/touching-beside-directive]

A line break in the gap is joined as in
[Multi-line statements](#multi-line-statements), and the whitespace goes with
it; a comment line keeps the lines, since mermaid.js rejects `A ->> + %% c`
followed by `B: a` on the next line.

[fixture: arrow-spacing/touching-over-line-breaks-joined] [fixture:
arrow-spacing/touching-with-comment-line-kept]

A U+2028 or U+2029 in a gap on one line before a word is printed as the gap of
spaces and tabs is (see [Line separators](#line-separators)): the `+` touches
its target, so `+`, U+2028, and `B` is printed `+B`, and `Note over A ,`,
U+2028, and ` B` is printed `Note over A, B`. One beside a `()` and one before
the `,` of a note stay where they are, with the whitespace beside them.

[test: U+2028 between a `+` and an id] [test: U+2029 between a `-` and an id]
[test: U+2028 between an id and `()`] [test: U+2029 between `()` and an id]
[test: U+2029 between an id of a note and the `,`] [test: U+2028 between the `,`
of a note and an id]

Statements separated by a `;` or by an empty line are printed the same way.

[fixture: arrow-spacing/touching-between-semicolons] [fixture:
arrow-spacing/touching-after-blank-lines]

A line with a `;` that the line rule of mermaid.js ignores follows
[Statements one per line](#statements-one-per-line): `A ->> + B: style:#x;` is
printed `A ->> +B: style:#x;`, while `A () ->> () B: style:#x;;` stays as
written.

[fixture: arrow-spacing/touching-with-ignored-semicolon]

The arrow is printed as written.

[fixture: arrow-spacing/arrows-kept]

The whitespace before `<<->>` and `<<-->>` stays as written, since a version
that counts has no such arrow and reads the `<<` as part of the name before it:
`A<<->>B` is printed `A<<->> B`, and `A <<->> B` and `A   <<->> B` are printed
as they are, and so is a message with a `()` before the arrow, `A ()   <<->> B`,
since the name runs from the id to the `<<` (see
[Sequence messages with a central connection](./compatibility.md#sequence-messages-with-a-central-connection)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: arrow-spacing/bidirectional-arrow-gap-before-kept] [fixture:
arrow-spacing/bidirectional-arrow-gap-run-kept] [fixture:
arrow-spacing/parentheses-then-bidirectional-arrow-gap-kept]

The `-` keeps its space before a target that would read as an arrow with it:
`-x` and `-X`, since the lexer ignores case, `-|\`, and `-|/` are arrows, so
`A ->> - x: b` stays and `A ->> -x: b` is rejected. Ids such as `x`, `X`,
`Xavier`, and `|\y` are the targets in question. A `+` and a `()` are never the
start of an arrow, and a target that does not start so touches the `-`.

[fixture: arrow-spacing/minus-before-arrow-like-target-spaced] [corpus fixture:
sequence/lex-minus-space-destination-x]

Input
([arrow-spacing/spaced-input.mmd](../tests/fixtures/sequence/arrow-spacing/spaced-input.mmd)):

```mmd
sequenceDiagram
Alice->>Bob: hi
Bob-->>+Alice: x
Alice-xBob: y
Alice()->>Bob: z
Alice->>()Bob: w
Alice Smith->>Bob: v
Bob  -)   Alice: u
```

Output
([arrow-spacing/spaced-output.mmd](../tests/fixtures/sequence/arrow-spacing/spaced-output.mmd)):

```mmd
sequenceDiagram
  Alice ->> Bob: hi
  Bob -->> +Alice: x
  Alice -x Bob: y
  Alice() ->> Bob: z
  Alice ->> ()Bob: w
  Alice Smith ->> Bob: v
  Bob -) Alice: u
```

A message whose source is an id that whitespace after it would make another unit
keeps its arrow touching on both sides, unless a `()` follows the id:
`1() ->> B` and `title() ->> B` are spaced, since the `()` ends the id, and the
arrow has the gaps that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives every arrow for
spaces and tabs.

[fixture: arrow-spacing/central-connection-after-number-or-title]

Two rules of the lexer need whitespace after what they read (the specification's
[The statement context](../../spec/docs/diagrams/sequence.md#the-statement-context)):
a number, one or more digits, optionally with `.` and one or two digits, or `.`
and one or two digits, which must be followed by whitespace or `%%`; and
`title`, in any case, followed by one whitespace character. So `1 ->> 2: x` is
rejected, and `title ->> B: x` is a title, while `1->>2: x` and `title->>B: x`
are messages. Ids such as `1a`, `1.234`, or `titles` are spaced as any other.
Every version that counts rejects `1 ->> 2: x` and `1 ->>2: x`, and draws
another figure for `title ->> B: x` and `title ->>B: x`, which are titles (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A space after the arrow alone, as in `1->> 2: x` and `title->> B: x`, is
accepted and drawn the same by every version that counts, and it is not printed
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The arrow cannot have the space before it, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, a mark between two things a space on each side, as Prettier prints
`x = 1+ 2` and `x = 1 +2` as `x = 1 + 2;`, and none on one side only. So where
mermaid.js rejects the space before the arrow, none is printed after it either,
as the colon of the width of a block has no space before it where mermaid.js
rejects the space after it (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
A tab or a run of spaces after the arrow is dropped in the same way, and a
directive after the arrow stays, touching it.

[fixture: arrow-spacing/touching-before-read-otherwise-kept] [corpus fixture:
sequence/lex-number-as-id] [corpus fixture: sequence/lex-number-before-space]
[fixture: arrow-spacing/number-and-title-forms-kept] [fixture:
arrow-spacing/near-misses-spaced] [fixture:
arrow-spacing/touching-before-space-after-dropped]

Input
([arrow-spacing/touching-before-read-otherwise-kept-input.mmd](../tests/fixtures/sequence/arrow-spacing/touching-before-read-otherwise-kept-input.mmd)):

```mmd
sequenceDiagram
1->>2: x
2.5-->>1: y
title->>B: z
TITLE->>+B: w
1a->>B: v
```

Output
([arrow-spacing/touching-before-read-otherwise-kept-output.mmd](../tests/fixtures/sequence/arrow-spacing/touching-before-read-otherwise-kept-output.mmd)):

```mmd
sequenceDiagram
  1->>2: x
  2.5-->>1: y
  title->>B: z
  TITLE->>+B: w
  1a ->> B: v
```

### Colons

The `:` before the text of a message, a note, and a `links`, `link`,
`properties`, or `details` statement, and the `:` after `accTitle` and
`accDescr`, touch what comes before them and normally have one space after them,
as the documentation of mermaid.js writes a sequence diagram (of its messages
with a space after the colon, 107 have no space before it and none has one, and
so do the 8 notes and the 2 `links`; counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)),
also next to a directive, which is placed as under [Directives](#directives).

[fixture: colons/spaced] [fixture: colons/other-statements-spaced] [fixture:
colons/directive-around-colon]

After the participant id `title` (in any letter case), no space is added between
the colon and the text of a message, a note, or a `link`, `links`, `properties`
or `details` statement, as in `A ->> title:hello`, `Note over title:hello` or
`link title:a @ https://x.example`. With a space, mermaid.js would read `title:`
and the text as a title where it needs an id and reject the statement (see
[The statement context](../../spec/docs/diagrams/sequence.md#the-statement-context),
rule 14).

[fixture: colons/title-id-message] [fixture: colons/title-id-note] [fixture:
colons/title-id-link] [fixture: colons/title-id-links] [fixture:
colons/title-id-properties] [fixture: colons/title-id-details] [fixture:
colons/title-id-mixed-case-note]

No space is added either before a text that starts with an
[entity](../../spec/docs/common.md#entities) such as `#35;`: mermaid.js replaces
the entity with a placeholder before it looks for a title. A directive can still
stand between the colon and the entity, as in `A ->> title:%%{x}%%#35;x`. A `#`
that starts a comment ends the text, so `A->>title:# c` is printed
`A ->> title: # c` (see [Comments](#comments)).

[fixture: colons/title-id-hash-message-entity] [fixture:
colons/title-id-hash-note-entity] [fixture: colons/title-id-hash-link-entity]
[fixture: colons/title-id-directive-before-entity] [fixture:
colons/title-id-hash-comment]

mermaid.js reads the text without the whitespace at its ends. When the text is
empty and whitespace follows the `:`, the line is printed with one space after
the `:`, then its directives, with one space between two of them, and no other
whitespace. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
one space after a colon and no spaces or tabs at the end of a line, and other
whitespace there is no part of a text. So a tab, a run of spaces, and a no-break
space after the `:` are each printed as one space, and `A->>B:%%{init: {}}%%`
followed by two spaces is printed `A ->> B: %%{init: {}}%%`. The space stays at
the end of a line: `A->>B: ` is a message with an empty text, while some
versions that count reject `A->>B:` (their text rule needs a character at least,
and that of the later versions does not), and so they reject a note and a
`links`, `link`, `properties`, or `details` statement the same way (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Parsed in Chromium, the text without that character was rejected by some of the
versions that count and read by the others (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: colons/spaced] [fixture: colons/empty-text] [fixture:
colons/whitespace-only-text] [fixture: colons/semicolon-after-whitespace-kept]
[fixture: colons/directive-then-whitespace-kept] [test: U+00A0 as the entire
text of a message] [test: U+3000 as the entire text of a note] [test: U+FEFF as
the entire text of a `links` statement] [test: U+00A0 as the entire text of a
message, with a `;` after it] [test: U+00A0 as the entire text of a message in a
block]

The line stays as written in four cases. A U+2028 or a U+2029 is part of the
whitespace after the `:`. A `;` that the line rule ignores stands directly after
the `:`, so that it and the whitespace after it stay together; a `;` that the
line rule ignores elsewhere before that whitespace is removed before the
whitespace is recognized. The id before the `:` is `title` and directives follow
the `:` with no space or tab before them: a space added before them can leave
two characters of whitespace after `title:` once they are removed, which
mermaid.js reads as a title. A whitespace character other than a space and a tab
follows the `:` directly at the end of the diagram: Prettier removes a space
there where the diagram ends a code block in Markdown, but not such a character.

[fixture: colons/ignored-semicolon-before-empty-text-whitespace] [fixture:
directives/title-id-space-between-directives] [fixture:
directives/title-id-directive-after-a-tab] [test: U+2029 as the entire text of a
`link` statement] [test: a space and U+2028 as the entire text of a message]
[test: U+00A0 as the entire text of a message that ends the diagram]

The space that stays is lost at the end of the last line of a code block in
Markdown, where Prettier removes it whatever the plugin prints (see
[Markdown code blocks](./compatibility.md#markdown-code-blocks)); `mmdfmt` keeps
it.

A line break after the `:` of `accTitle` is whitespace for mermaid.js, so the
next line is its text: an `accTitle:` with no text cannot stand before another
statement.

[fixture: colons/acc-title-colon-line-break]

Input
([colons/spaced-input.mmd](../tests/fixtures/sequence/colons/spaced-input.mmd)):

```mmd
sequenceDiagram
A->>B:x
A->>B : y
A->>B:
note over A:n
links A:{"a": "b"}
accTitle:t
A->>B::nowrap:z
A->>B:   w
note over A:   m
```

Output
([colons/spaced-output.mmd](../tests/fixtures/sequence/colons/spaced-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x
  A ->> B: y
  A ->> B:
  Note over A: n
  links A: {"a": "b"}
  accTitle: t
  A ->> B: :nowrap: z
  A ->> B: w
  Note over A: m
```

### Title

`title` and `title:` are followed by one space, and the rest of the line is kept
as written, except for the spaces and tabs at its start, which join that one
space, and at its end, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints none, both
unless a `white-space` declaration reaches the title: `title   My diagram  ` is
printed `title My diagram`, and a run of spaces and tabs inside the text is
printed as one space too, unless the frontmatter or directives of the diagram
declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
for the title, which draws the spaces and tabs at its start and at its end and
the runs inside it: they stay as written then (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and `title    My   diagram  ` is printed `title    My   diagram`. The `accDescr`
follows the form that a diagram with no such declaration gets, in every diagram,
and the runs inside the `accTitle` stay as written: the browser shows it as a
tooltip, and a run of spaces in it is part of the `accTitle` in the Db and, in
every version that counts, in the SVG (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: title/accessibility-runs-collapsed] [fixture:
title/text-padding-dropped] [fixture: title/text-padding-dropped-colon]
[fixture: title/acctitle-runs-kept] [test: sequence accTitle runs beside U+2028,
U+2029, and U+00A0] [fixture: title/title-white-space-start-blanks-kept]
[fixture: title/title-white-space-end-blanks-kept] [fixture:
title/title-white-space-runs-kept]

A title of spaces and tabs only stays as written. At the end of the text,
`title` followed by two spaces, a tab, and a space stays, since every version of
mermaid.js that counts rejects a line of `title` alone (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: title/title-blank-kept]

A directive between the keyword and the one whitespace character after it stays
against the keyword: `title%%{init: {}}%% U` and `title:%%{init: {}}%% V` are
not changed. A directive after that character is part of the text, and the
spaces and tabs at the start of the text join the one space after the keyword,
and those between the directive and the rest of the text are printed as one
space, but not where the frontmatter or directives of the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
for the title, which draws them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):
`title %%{init: {}}%%  T` is printed `title %%{init: {}}%% T`, and is not
changed there; neither is `title %%{init: {}}%%T`, where the space would add a
blank that is drawn. The directive is a block comment between the keyword and
the text, and Prettier prints one space on each side of a block comment between
two things (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: title/directive-after-keyword-kept] [fixture:
title/title-white-space-directive-start-blanks-kept] [fixture:
title/title-white-space-directive-touching-text-kept]

mermaid.js reads one whitespace character after the keyword, which may be a line
break, and keeps everything after it in the title, the whitespace at its start
and at its end included, and draws the title without the spaces and tabs at its
start and at its end unless the frontmatter or directives of the diagram declare
`white-space` for the title (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
So `title`, a line break, and `A->>B: x` is printed as `title A->>B: x`, which
shows that the next line is the title: mermaid.js reads it so.

[fixture: title/separator] [corpus fixture: sequence/lex-title-line-break]
[corpus fixture: sequence/db-title-next-line-indented] [fixture:
title/tab-and-colon-line-break] [fixture: title/line-break-indented]

Unless a declared `white-space` reaches the title, the spaces and tabs at the
end of a title are left out, also where a `;` follows it, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no whitespace
before a `;` that ends a statement and none at the end of a line. A `;` that the
line rule ignores, because a trigger stands in another statement of the line, is
no text of the title either, with the whitespace after it:
`accDescr {style:#x} title x;` followed by two spaces is printed
`accDescr: style:#x` and `title x`, as it is without the whitespace. Where a
declared `white-space` reaches the title, those spaces are drawn, so they stay,
and only the `;` goes. The `;` stays where the line holds another `;` of its
own, such as the one of an entity (`#35;`) or one before it: the statements stay
on their line, and without this `;` the line rule would ignore the other one.
`A->>B: style:#x;; title x;` followed by two spaces is printed
`A ->> B: style:#x;; title x;`. Removing spaces and tabs after the retained `;`
changes neither the title nor which `;` the line rule ignores. Prettier removes
line-end whitespace, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form.

[fixture: title/trailing-whitespace-dropped] [fixture:
title/title-white-space-blanks-before-semicolon-kept] [fixture:
title/title-white-space-blanks-around-ignored-semicolon-kept] [fixture:
title/title-white-space-blanks-before-hash-kept] [fixture:
title/semicolon-after-whitespace-dropped] [fixture:
title/ignored-semicolon-after-whitespace-dropped-trigger-in-other-statement]
[fixture:
title/colon-ignored-semicolon-after-whitespace-dropped-trigger-in-other-statement]
[fixture:
title/ignored-semicolon-after-whitespace-kept-with-an-entity-in-the-line]
[fixture:
title/ignored-semicolon-after-whitespace-kept-after-another-semicolon-of-the-line]

A `;` that the line rule ignores between the keyword and a text on the next line
stays, on the line of the trigger of the rule, which is part of the line that
stays together: `participant A@{"style":"x:#y"};title;` and `T` are printed
`participant A@{"style":"x:#y"};title; T`, the text joined to the keyword (see
[A `;` that the line rule ignores before the value of its statement](./compatibility.md#a--that-the-line-rule-ignores-before-the-value-of-its-statement)).

[fixture: title/ignored-semicolon-before-text-on-next-line-kept] [fixture:
title/ignored-semicolon-before-text-on-kept-line-kept]

It is at the end of a line, so the example is written as strings, in which `\n`
is a line break: `"sequenceDiagram\ntitle Kept   \nA->>B: x\n"` is printed as
`"sequenceDiagram\n  title Kept\n  A ->> B: x\n"`.

Input
([title/separator-input.mmd](../tests/fixtures/sequence/title/separator-input.mmd)):

```mmd
sequenceDiagram
title
A->>B: x
title  Two spaces
title:	Tab
```

Output
([title/separator-output.mmd](../tests/fixtures/sequence/title/separator-output.mmd)):

```mmd
sequenceDiagram
  title A->>B: x
  title Two spaces
  title: Tab
```

A title with a comment line between its keyword and text keeps its line breaks
(see [Multi-line statements](#multi-line-statements)). The comment line is
removed before mermaid.js reads the text, so the line after it is the title;
printed after the one space, the comment would stand on the line of the keyword,
and the next line would be read as a statement, which every version that counts
rejects (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Except for a title that
[Structural continuations around comments and directives](./compatibility.md#structural-continuations-around-comments-and-directives)
indents, whose comment lines and text stand one level deeper than `title`, the
title keeps its complete source, including the text's indentation.

[fixture: title/comment-line-indented] [fixture:
title/colon-comment-line-indented] [fixture:
title/title-comment-line-white-space-kept]

Input
([title/comment-line-indented-input.mmd](../tests/fixtures/sequence/title/comment-line-indented-input.mmd)):

```mmd
sequenceDiagram
title
%% a comment line
  The title
A->>B: x
```

Output
([title/comment-line-indented-output.mmd](../tests/fixtures/sequence/title/comment-line-indented-output.mmd)):

```mmd
sequenceDiagram
  title
    %% a comment line
    The title
  A ->> B: x
```

### Comments

A comment on a line of its own, `%%`, `#`, or `%`, stands at the level of the
statements around it, and its text is kept as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block.

[fixture: comments/kept] [corpus fixture:
sequence/lex-single-percent-comment-line] [fixture: comments/percent-line-kept]
[fixture: comments/block-edges-kept] [fixture: comments/text-whitespace-kept]
[fixture: comments/line-ending-ignored-semicolon-trailing-whitespace-removed]

A comment after a statement stays on its line. A comment that touches what
precedes it has one space before it too, except after the numbers of
`autonumber` and a `#` after a `title`, where mermaid.js reads it together with
what precedes it, after a line of one character that mermaid.js does not read,
and where the line rule that ignores a `;` needs it to (see below).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment stays touching a
line that holds only `(`, `)`, `/`, `<`, `>`, or `\`: 10.9.8 and 11.7.0 reject a
space there. The whitespace before a `%%` matters after the numbers of
`autonumber`: mermaid.js reads `autonumber 5%% c` without the number 5, and
`autonumber 5 2%% c` without the step 2 (see
[A comment right after a character](./compatibility.md#a-comment-right-after-a-character)).
Whitespace that belongs to an id and the whitespace inside an `accTitle` value
stay as written, as does whitespace before a `%%` comment after the data block
of a participant, where it is part of the name (see
[Whitespace between tokens](#whitespace-between-tokens)).

[fixture: comments/ignored-line-touching-comment-kept] [fixture:
comments/ignored-unit-after-end-touching-comment-kept] [fixture:
comments/autonumber-step-touching-comment-kept] [fixture:
comments/autonumber-step-directive-touching-comment-kept] [fixture:
comments/mark-run-one-space] [fixture:
comments/mark-touching-kept-after-each-statement] [fixture:
comments/mark-run-one-space-after-each-statement] [fixture:
comments/mark-run-kept-after-an-id-and-acctitle] [fixture:
whitespace-between-tokens/data-block-name-comment-gap-kept] [fixture:
whitespace-between-tokens/data-block-name-created-comment-gap-kept] [fixture:
comments/kept] [corpus fixture: sequence/lex-percent-comment-takes-number]
[fixture: comments/mark-whitespace-kept] [fixture:
comments/after-last-statement-without-line-break] [fixture:
comments/block-end-comment-without-line-break]

Where the line rule ignores the `;` that would turn a comment into an entity,
the gap after the `:` and the gap before the `#` stay as written (see
[Semicolons](./flowchart.md#semicolons)): `style->>B:a#59;` is printed
`style ->> B:a#59;`, since with a space mermaid.js would read the entity `#59;`
instead of the comment `#59`. A `;` that completes no entity gives no such
reading, so `A->>B: style:a#x-y;` is printed `A ->> B: style:a #x-y;`. Where
whitespace stands between each `:` after the `style` and the `#`, as in
`A->>B: style: a#x;`, the line rule ignores no `;`, and the entity `#x;` stays
as written.

[fixture: comments/colon-gap-before-entity-kept] [fixture:
comments/colon-gap-with-directive-before-entity-kept] [fixture:
comments/colon-gap-of-alias-before-entity-kept] [fixture:
comments/colon-gap-of-note-before-entity-kept] [fixture:
comments/hash-after-colon-and-text-touching-kept] [fixture:
comments/hash-after-colon-and-directive-touching-kept] [fixture:
comments/hash-after-colon-in-split-keyword-touching-kept] [fixture:
comments/hash-after-colon-and-classdef-text-touching-kept] [fixture:
comments/hash-after-colon-in-note-touching-kept] [fixture:
comments/hash-after-colon-in-block-label-touching-kept] [fixture:
comments/hash-after-colon-in-box-title-touching-kept] [fixture:
comments/hash-after-colon-in-link-touching-kept] [fixture:
comments/hash-without-colon-after-style-spaced] [fixture:
comments/hash-after-colon-without-semicolon-spaced] [fixture:
comments/hash-after-colon-before-semicolon-without-entity-spaced] [fixture:
comments/hash-after-colon-and-space-entity-kept]

A `#` right after the `:` also stays touching where the line rule ignores a `;`
after it that completes no entity: `style->>B:#x-y;` is printed
`style ->> B:#x-y;`. Where a statement, an `else`, an `and`, an `option`, or an
`end` moves to a line of its own, a `style`, a `classDef`, or a `;` that stays
on a line before it does not keep a `#` touching the `:` on the new line (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)):
`participant A;participant B as style:#x` is printed as `participant A` and
`participant B as style: #x`. A `;` inside a statement, as in the data block of
`participant style@{;} as x:#59;`, starts no line, so the `style` before it
counts and `x:#59;` is kept. A `}` of a data block that goes from its row to a
line of its own starts a line too: `participant A@{`, `style} as x:# y;` is
printed with `} as x: # y;`. Where the [data block](#multi-line-values) stays as
written, the `style` on the row of its `}` counts. A closed directive between
the `;` and the statement goes on a line of its own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)),
and the statement after it is read alone:
`participant A;%%{a;}%% participant B as style:#x;` keeps `style:#x;`, since the
rule ignores the `;` at its end. Statements that stay on one line are read
together: `A->>B: style#59;;participant C as y:#z;` keeps `y:#z;`. Where the
rule ignores no `;` after the `#`, as in
`A->>B: style#59;;participant C as y:#z` or in `A->>B: x:# y; style`, one space
is printed. A line break ends the line also inside a directive:
`participant A as x:#y %%{a:`, a line break, and `"style;"}%%` is printed with
`x: #y`.

[fixture: comments/hash-after-colon-after-separator-spaced] [fixture:
comments/hash-after-colon-after-separator-before-semicolon-kept] [fixture:
comments/hash-after-colon-after-classdef-statement-spaced] [fixture:
comments/hash-after-colon-after-description-block-spaced] [fixture:
comments/hash-after-colon-after-end-that-moves-spaced] [fixture:
comments/hash-after-colon-before-section-keyword-spaced] [fixture:
comments/hash-after-colon-after-directive-spaced] [fixture:
comments/hash-after-colon-semicolon-in-data-block-kept] [fixture:
comments/hash-after-colon-after-directive-with-semicolon-kept] [fixture:
comments/hash-after-colon-on-kept-line-kept] [fixture:
comments/hash-after-colon-without-ignored-semicolon-on-kept-line-spaced]
[fixture: comments/hash-after-colon-before-style-after-semicolon-spaced]
[fixture: comments/hash-after-colon-after-directive-before-separator-spaced]
[fixture: comments/hash-after-colon-before-directive-over-lines-spaced] [test:
sequence: a hash comment after a colon, after a separator and U+2028] [fixture:
comments/hash-after-colon-after-data-block-closing-spaced] [fixture:
comments/hash-after-colon-before-data-block-closing-with-tab-width-zero-kept]
[fixture:
comments/hash-after-colon-before-data-block-closing-with-use-tabs-kept]
[fixture: comments/hash-after-colon-after-data-block-below-directive-kept]
[test: sequence: a hash comment after a data block kept for a comment after
U+2028]

In the text of a message, a note, a `title`, an `accTitle:` or `accDescr:` line,
the label of a block (`loop`, `alt`, `else`, `opt`, `par`, `and`, `critical`,
`option`, `break`), the text of a `box`, and the description after `as`, `%%` is
a character of the text, not a comment, and is kept with it: `A->>B: x %% c` is
the message `x %% c`. A no-break space (U+00A0) before the `%%`, in the text of
a message of a sequence diagram stays as written: leaving it out changes the
drawing, and replacing it with a space changes the name of the text in the
accessibility tree, in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Two kinds of `%%` are no characters of the text: a closed directive `%%{…}%%`,
which mermaid.js removes before it reads the text (`A->>B: x%%{init: {}}%%y` is
the message `xy`; see [Directives](#directives)), and a comment line that starts
right after a U+2028 or U+2029, which mermaid.js removes, joining the text
before it to the line after it (see [Line separators](#line-separators)). The
whitespace between a character of the text and the `%%` is a run inside the
text, printed as
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
gives: `A->>B: x   %% c` is printed `A ->> B: x %% c`, and the run in an
`accTitle:` line stays. Where the text starts with `%%`, the whitespace before
it is printed as before any other text of its kind: after the `:` of a message,
a note, or an `accTitle:` or `accDescr:` line as under [Colons](#colons), and
before the text of a `title`, a block, a `box`, or the description after `as` as
under [Title](#title) and
[Whitespace between tokens](#whitespace-between-tokens): `A->>B:   %% c` is
printed `A ->> B: %% c`, and `loop   %% c` is printed `loop %% c`.

[fixture: comments/percent-in-texts-kept] [fixture: directives/touching-kept]
[fixture: title/title-between-words-directive-gap-kept] [test: a `%%` comment
line after U+2028, which joins the next line] [fixture:
colons/whitespace-only-text] [fixture: comments/percent-at-text-start-spaced]
[fixture: comments/data-block-alias-comment-mark-run-one-space] [test: a
no-break space before a comment after a message of a sequence diagram]

Input
([comments/kept-input.mmd](../tests/fixtures/sequence/comments/kept-input.mmd)):

```mmd
sequenceDiagram
%% a comment line
# a hash comment
A->>B: x # after a text
autonumber 5%% touching
loop x
    %% inside
A->>B: y
end
```

Output
([comments/kept-output.mmd](../tests/fixtures/sequence/comments/kept-output.mmd)):

```mmd
sequenceDiagram
  %% a comment line
  # a hash comment
  A ->> B: x # after a text
  autonumber 5%% touching
  loop x
    %% inside
    A ->> B: y
  end
```

A `;` that stands right after a comment on its line is kept: it is the last `;`
of a line that the line rule of mermaid.js ignores, and the comment ends before
it.

[fixture: comments/semicolon-after-comment-kept] [fixture:
comments/title-ignored-semicolon-after-hash-kept] [corpus fixture:
sequence/tokens-comment-then-ignored-semicolon] [corpus fixture:
sequence/tokens-loop-comment-then-ignored-semicolon] [fixture:
comments/semicolon-after-percent-comment-kept]

Where whitespace and then more text follow that `;` in the source, the `;` lies
inside the comment, and the comment is printed with it.

[fixture: comments/semicolon-inside-comment-kept]

Dropping it in one case and keeping it in the other would make a second
formatting differ from the first. Where only spaces and tabs follow the `;` up
to the end of the line, they are not printed, and the line is decided as it is
without them: the `;` is then the last `;` of the line, which does not keep the
statements of the line together, so `accDescr {}` and a message
`A->>B: x #style:#x;` followed by a space are printed on two lines, as they are
without the space, and not on one line at the first formatting and on two at the
second. A comment on a line of its own keeps the whitespace between its `;` and
the text after it, with the rest of its text. The spaces and tabs at the end of
its line are not printed.

[fixture:
statements-one-per-line/message-comment-ignored-semicolon-trailing-whitespace]
[fixture:
statements-one-per-line/loop-comment-ignored-semicolon-trailing-whitespace]
[fixture:
statements-one-per-line/autonumber-comment-ignored-semicolon-trailing-whitespace]
[test: an ignored `;` at a message comment end before U+2029 and a directive]
[test: an ignored `;` at an autonumber comment end before U+2029 and a
directive] [fixture:
statements-one-per-line/comment-line-semicolon-trailing-whitespace]

A `;` that the line rule does not ignore stays in the comment, and the line
stays together, except after a description block, which the statement leaves for
a line of its own with that `;`: `accDescr {} A->>B: x #a;` is printed
`accDescr {}` and `A ->> B: x #a;`.

[fixture:
statements-one-per-line/comment-nonignored-semicolon-trailing-whitespace]

Where the trigger of the line rule stands in another statement of the line and
the comment ends in an entity, mermaid.js removes the last `;` of the line and
reads a comment. Where that other statement is a description block before the
statement of the comment, as in `accDescr {style:#x} A->>B: x #a;`, the
statement goes to a line of its own without that `;`
([Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)):
`accDescr: style:#x` and `A ->> B: x #a`. With the `;`, the line of its own,
which has no `style:#` on it, would end in the entity `#a;`: `end` would then be
rejected, and a message, a `loop` header, a divider, a `links` line, and a
`participant` with a data block and `as` would be drawn otherwise, as would a
`details` line, where the page holds the element that it reads, and a
`properties` line that holds `class` or `icon`. The line stays together, with
the `;`, where the `;` of the description block would then be the one that
mermaid.js removes, as in `accDescr {style:#x;} A->>B: x #a;`, and where the
other statement is no description block, as in `B->>A: style:#x;; A->>B: x #a;`.

[fixture:
statements-one-per-line/message-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/loop-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/comment-entity-after-a-block-with-its-own-semicolon-kept]

The line is split where the comment ends in `#;`, `# a;`, or another form that
is no entity, where the `;` follows a `style:#x` of the comment itself, and
where the comment starts with `%%`, whose `#a;` is a character of the comment:
it is split with or without whitespace after the `;`, and the message is printed
as it is printed on a line of its own, so that a second formatting prints it
again.

[fixture:
statements-one-per-line/message-comment-empty-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/message-comment-space-trigger-in-other-statement]
[fixture:
statements-one-per-line/message-comment-own-trigger-trailing-whitespace]
[fixture:
statements-one-per-line/autonumber-percent-comment-entity-trigger-in-other-statement]

The name of the entity is read as mermaid.js reads it, without a directive in
it: `x #a%%{init: {}}%%;` ends in the entity `#a;`, and `x #a%%{init: {}}%%b;`
in `#ab;`, so after a description block those `;` are left out as above, while
`x #%%{init: {}}%%;` ends in `#;`, which is no entity, and keeps its `;`. When
removing a directive from a `#` comment leaves no entity, the statements take
separate lines, as in [flowchart](./flowchart.md#statements-one-per-line) and
[XY chart](./xychart.md#statements-one-per-line) diagrams;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this separation. The comment and its directive stay with the message. The line
of a divider of a block (`else`, `and`, `option`) and the line of the `end` that
closes a block are decided in the same way: where the comment is read the same
on a line of its own,
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
it the separate divider and closing lines that
[state](./state.md#composite-states) diagrams print.

[fixture:
statements-one-per-line/message-comment-entity-split-by-directive-trigger-in-other-statement]
[fixture:
statements-one-per-line/message-comment-entity-name-split-in-two-by-directive-trigger-in-other-statement]
[fixture:
statements-one-per-line/message-comment-directive-after-hash-trigger-in-other-statement]
[fixture:
statements-one-per-line/par-and-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/alt-else-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/critical-option-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/end-comment-empty-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/alt-else-comment-empty-entity-trigger-in-other-statement]

The `end` that closes a block is decided as the line of any other statement is.
Where the comment after it is read the same on a line of its own, because it
ends in `#;`, `# a;`, or another form that is no entity, or starts with `%%`,
the `end` and its comment are printed on a line of their own, with or without
whitespace after the `;`, following
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), which
takes the separate closing line from
[flowchart](./flowchart.md#statements-one-per-line) and
[state](./state.md#composite-states) diagrams: `A->>B: style:#x;; end #;` is
printed on two lines, as it is with two spaces or a tab after the `;`. Where the
comment ends in an entity, as `end #a;` does, and the trigger stands in no
description block before the `end`, the `end` stays on the line of the text
before it, also where whitespace follows the `;`, and also where a directive
splits the name (`end #a%%{init: {}}%%;`). An `accDescr {…}` block before the
`end` is printed as `accDescr: …` where the `end` goes to a line of its own,
also in a block that stands before the `else` or `and` of the block around it,
and it stays as written where the `end` stays on its line. It also stays as
written where a `;` that the line rule reads follows it on the line before the
`end`, as in `A->>B: style:#x;;accDescr {x}; %%{init: {}}%%; end %% c;`, since
the form with the `:` would take that `;` into the description. After a
description block that holds the trigger, the `end` goes to a line of its own
without the `;`, as above: `accDescr {style:#x} end #a;` is printed
`accDescr: style:#x` and `end #a`.

[fixture:
statements-one-per-line/description-block-before-a-semicolon-and-a-moved-end-takes-the-colon]
[fixture:
statements-one-per-line/description-block-before-a-directive-and-a-moved-end-takes-the-colon]
[fixture:
statements-one-per-line/description-block-before-a-semicolon-after-a-directive-takes-the-colon]
[fixture:
statements-one-per-line/description-block-before-a-read-semicolon-keeps-its-braces]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-no-gaps-in-style-rule-stretch-without-whitespace]
[fixture: statements-one-per-line/end-comment-two-spaces-after-separator]
[fixture: statements-one-per-line/end-comment-tab-after-separator] [fixture:
statements-one-per-line/end-comment-ignored-semicolon-no-gaps-in-style-rule-stretch]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-no-gaps-in-style-rule-stretch-tab]
[fixture:
statements-one-per-line/end-percent-comment-ignored-semicolon-after-gaps-before-the-stretch-ends-without-whitespace]
[fixture:
statements-one-per-line/end-percent-comment-ignored-semicolon-after-gaps-before-the-stretch-ends]
[fixture:
statements-one-per-line/end-percent-comment-ignored-semicolon-after-gaps-before-the-stretch-ends-tab]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-trailing-whitespace]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-trailing-tab]
[fixture:
statements-one-per-line/end-comment-entity-split-by-directive-trigger-in-other-statement-trailing-whitespace]
[fixture:
statements-one-per-line/end-comment-empty-entity-trigger-in-other-statement-before-a-divider]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-before-a-divider]
[fixture:
statements-one-per-line/end-comment-own-trigger-trailing-whitespace-before-a-divider]

This also holds when `%%{init: {}}%%` follows an entity-shaped end of a `#`
comment, such as `end #12;`, or U+2028 follows it before an `and` divider;
without an entity, `end #; %%{init: {}}%%` moves to its own line too, as
`end # %%{init: {}}%%`. At the end of the text,
`accDescr {style:#x} end #12; %%{init: {}}%%` is printed `accDescr: style:#x`
and `end #12 %%{init: {}}%%`.

[fixture: statements-one-per-line/end-comment-entity-before-directive] [fixture:
statements-one-per-line/end-comment-no-entity-before-directive] [test: an
ignored entity semicolon before U+2028 splits end from its description block
before and]

When a directive follows the `;`, an entity later in the comment, as in
`end # note #12; %%{init: {}}%%`, leaves `end` on a line of its own: the initial
`#` still starts the comment there.

[fixture: statements-one-per-line/end-comment-internal-entity-before-directive]

The `end` also stays on the line of the text before it, with its comment, for
another reason: that text holds whitespace in the stretch that the line rule of
mermaid.js may read, where the whitespace between a `:` and a later `#` keeps
whether it is there, but only while the `#` of the comment after the `end`
stands on the line. With the `end` and the comment on a line of their own, a
second formatting would print that whitespace as anywhere else. The line
`loop style:#x;; loop x; A->>B: body; end #;` stays on one line, with `A->>B` as
written, with or without whitespace after the `;`. This reason adds to the one
above, and neither makes the other unnecessary: an `end` whose comment ends in
an entity stays on the line also where the text before it holds no whitespace in
the stretch. Where neither reason holds, as where the comment holds no `#` that
ends the stretch (`%% a;`), the `end` and its comment are printed on a line of
their own.

[fixture:
statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch-without-whitespace]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch-tab]
[fixture:
statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch-body-line]
[fixture:
statements-one-per-line/box-end-comment-in-style-rule-stretch-trigger-in-other-statement]

The `end` stays on that line for this reason only where nothing but spaces and
tabs follow the `;` of its comment. Where a comment or a directive follows it
(`end #;  %% c`), the `end` and its comment go to a line of their own, and the
`#` of the comment is no more on the line of the text before the `end`. The
stretch of the line rule then ends earlier, so that text is printed as anywhere
else in the first formatting:
`loop style:#x;; loop x; A->>B: body; end #;  %% c` is printed
`loop style:#x;; loop x; A ->> B: body;` and `end #;  %% c`. This holds with one
space, no whitespace, or a tab between the `;` and the comment, with a directive
after the `;`, with a space or a tab after the `:` of `style`, with `classDef`
in place of `style`, with a space before the `;` after the message, with two
statements before the `end`, and in each of the other blocks (`opt`, `break`,
`rect`, `alt`, `par`, `par_over`, `critical`, and `box`). A message that is
spaced as written is printed the same.

[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-one-space]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-touching]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-tab]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-directive]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-directive-only]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-style-space-after-colon]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-style-tab-after-colon]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-classdef]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-classdef-space-after-colon]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-space-before-semicolon]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-opt]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-break]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-rect]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-par]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-par-over]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-critical]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-box]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-two-statements]
[fixture:
statements-one-per-line/end-comment-moves-text-before-as-usual-already-spaced]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-with-ignored-semicolon-in-comment]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-then-comment-line]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-then-two-comment-lines]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-then-empty-line]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-then-whitespace-line]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-at-end-of-text]
[fixture:
statements-one-per-line/end-comment-in-style-rule-stretch-entity-comment]

The `;` that the line rule ignores after an `end` that goes to a line of its own
is dropped, as it is on a line of its own, whatever the lines before it hold:
`A->>B: style:#x;; end;` is printed `A ->> B: style:#x;;` and `end`.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement-ending `;` too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. A line that stays together because of a `;` in the comment after the
`end`, where the text before the `end` holds only a `;` that separates
statements, keeps the `end`: `A->>B: x;end #;` is printed `A ->> B: x; end #;`,
since without the comment the `;` after `x` would be dropped by a second
formatting, and the statements of the line printed on lines of their own. A `;`
of a value that a directive parts from the rest of the value is no `;` that
keeps the text before the `end`: `A->>B: style:#35%%{a}%%;; end %% c; d;` stays
one line.

[fixture:
statements-one-per-line/end-semicolon-dropped-where-the-end-goes-to-its-own-line]
[fixture:
statements-one-per-line/end-space-semicolon-dropped-where-the-end-goes-to-its-own-line]
[fixture:
statements-one-per-line/end-kept-with-the-semicolon-of-its-comment-after-a-separator-semicolon]
[fixture:
statements-one-per-line/end-kept-with-the-semicolon-of-its-comment-after-two-statements]
[fixture: statements-one-per-line/end-kept-after-a-parted-value-and-a-separator]

A `;` that separates statements after such an `end`, or after a divider that
goes to a line of its own, with only whitespace, directives, and other such `;`
between the two, is dropped too, unless a comment or a directive follows the
`;`: `A->>B: #35;; end; end` is printed `A ->> B: #35;;`, `end`, and `end`,
`end%%{a}%%;` is printed `end %%{a}%%`, and `end; %%{a}%%;` is printed
`end; %%{a}%%`.

[fixture:
statements-one-per-line/separator-semicolon-after-an-end-before-an-end-dropped]
[fixture:
statements-one-per-line/separator-semicolon-before-a-directive-after-an-end-kept]
[fixture:
statements-one-per-line/separator-semicolon-after-a-directive-after-an-end-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-a-directive-with-a-semicolon-after-an-end-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-a-divider-on-its-own-line-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-a-divider-before-an-end-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-an-else-after-a-style-line-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-an-and-after-a-style-line-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-an-option-after-a-style-line-dropped]
[fixture:
statements-one-per-line/separator-semicolon-after-a-kept-semicolon-before-a-directive-dropped]
[test: a form feed after the `;` that follows an `end` and a directive] [test: a
no-break space after the `;` that follows an `end` and a directive] [test: a
form feed between two `;` after an `end` and a directive] [test: U+2028 after
the `;` that follows an `end` and a directive] [test: U+2029 after the `;` that
follows an `end` and a directive] [test: U+2028 between two `;` after an `end`
and a directive]

A divider that goes to a line of its own does not keep the `end` before it on
its line, with only `;` and whitespace between the two: `A->>B: #35;; end; else`
is printed `A ->> B: #35;;`, `end`, and `else`. A divider that stays on the
line, as one with a text does, keeps the `end`: `A->>B: #35;; end; else y;`
stays one line.

[fixture:
statements-one-per-line/end-before-a-divider-that-goes-to-its-own-line]
[fixture: statements-one-per-line/end-kept-before-a-divider-that-stays]
[fixture:
statements-one-per-line/separator-semicolon-before-an-end-and-a-divider-dropped]
[fixture:
statements-one-per-line/end-with-an-ignored-semicolon-before-a-divider]

An `end` or a divider goes to a line of its own only where the printed lines
read every `;` as the written line does: each `;` of a value is read, and the
statement before each separator still ends. A line break takes the place of a
separator that the line rule ignores only where mermaid.js reads that line
break, which it does not where the printed line keeps whitespace, as beside a
directive, after an `autonumber` statement or the data block of a participant or
an actor, or after the empty description blocks that follow one of them. So
`accDescr {style:#35%%{a}%%;} end # c; x`, where the value would lose its `;`,
and `A->>B: style:#x;;autonumber %%{b}%%; end %% c;`, where the line break after
`autonumber` would be lost, keep their `end`. After other statements the line
break is read, so `A->>B: style:#x;;accDescr {} %%{b}%%; end %% c;` does not
keep it. Where no directive or comment stands beside a `;`, the whitespace
before it is not printed, so `A->>B: style:#x;;autonumber ; end %% c;` does not
keep its `end` either.

[fixture:
statements-one-per-line/end-kept-where-a-value-would-lose-its-semicolon]
[fixture:
statements-one-per-line/end-kept-where-a-dropped-semicolon-would-lose-a-value]
[fixture:
statements-one-per-line/end-kept-where-a-block-value-would-lose-its-semicolon]
[fixture:
statements-one-per-line/end-kept-where-autonumber-would-not-read-the-line-break]
[fixture:
statements-one-per-line/end-kept-where-a-directive-after-the-semicolon-leaves-whitespace]
[fixture:
statements-one-per-line/end-moved-where-the-printed-autonumber-has-no-whitespace]
[fixture:
statements-one-per-line/end-kept-where-a-directive-leaves-whitespace-after-a-data-block-or-autonumber]
[fixture:
statements-one-per-line/end-moved-after-a-description-block-that-a-semicolon-parts]
[fixture:
statements-one-per-line/end-moved-after-a-participant-alias-ending-in-a-brace]
[fixture: statements-one-per-line/autonumber-gap-before-a-comment-kept]

A divider on the next line (`else`, `and`, `option`) is a statement of its own,
as any statement is: it holds no value of the line before it, so the `;` that
ends that line is the last of it. `end #a;` followed by whitespace and `else` on
the next line stays on the line of its trigger, as it does at the end of the
text. After `accDescr {style:#x}`, `end #a;` followed by a space, a tab, and an
`else` line goes to a line of its own without the `;`.

[fixture:
statements-one-per-line/end-comment-ignored-semicolon-trailing-whitespace-before-a-divider]

An `end` or a divider (`else`, `and`, `option`) that touches the `}` of a
description block or the `;` before it is decided in the same way as one that
whitespace parts from them: `accDescr {style:#x}end #a;` is printed
`accDescr: style:#x` and `end #a`, and `accDescr {style: x}end #;`, whose
comment is read the same on a line of its own, is printed `accDescr: style: x`
and `end #;`, following
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have):
[flowchart](./flowchart.md#statements-one-per-line) and
[state](./state.md#statements-one-per-line) diagrams print the statement after a
closed description block on a line of its own too. So is a divider:
`accDescr {style:#x}else x#a;` is printed `accDescr: style:#x` and `else x #a`.

[fixture:
statements-one-per-line/end-touching-description-block-without-trigger]
[fixture:
statements-one-per-line/end-touching-description-block-with-trigger-entity]
[fixture:
statements-one-per-line/else-touching-description-block-with-trigger-entity]
[fixture: statements-one-per-line/end-touching-semicolon-comment-not-entity]
[fixture: statements-one-per-line/end-touching-semicolon-comment-entity]

`links A: {…} #a;`, a `participant` with a data block and `as`
(`participant C@{ "type": "boundary" } as x #a%%{init: {}}%%;`),
`details A: https://example.com #a;`, and `properties A: {…} #a;` after such a
block are also printed on lines of their own without that `;`, as a message is.

[fixture:
statements-one-per-line/details-comment-entity-split-by-directive-trigger-in-other-statement]
[fixture:
statements-one-per-line/links-comment-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/properties-comment-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/properties-class-comment-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/properties-icon-comment-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/participant-data-as-comment-entity-split-by-directive-trigger-in-other-statement]

Input
([comments/semicolon-after-comment-kept-input.mmd](../tests/fixtures/sequence/comments/semicolon-after-comment-kept-input.mmd)):

```mmd
sequenceDiagram
A->>B: x #style:#x;
loop style:#x;
A->>B: y
end
```

Output
([comments/semicolon-after-comment-kept-output.mmd](../tests/fixtures/sequence/comments/semicolon-after-comment-kept-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x #style:#x;
  loop style:#x;
    A ->> B: y
  end
```

A comment line or a directive line before the header stands at the first column,
which reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: indentation/comment-before-the-header-at-the-first-column] [fixture:
indentation/directive-before-the-header-at-the-first-column]

### Line separators

U+2028 and U+2029 are whitespace, but some readings of mermaid.js depend on
them, so the formatter keeps them where they matter. The characters are
invisible, so the example is written as strings, in which `\u2028` is U+2028 and
`\n` is a line break: `"sequenceDiagram\nbox red\u2028\nparticipant A\nend\n"`
is printed as `"sequenceDiagram\n  box red\u2028\n    participant A\n  end\n"`,
with the character kept at the end of the text of the `box`. The tests write the
characters as escapes too (see
[tests/line-separators.test.ts](../tests/line-separators.test.ts)).

- At the end of the text of a `box`, after the whitespace that may stand before
  them. A box whose text holds such a character has the fill `transparent` in
  the Db, and without it `box red` has the fill `red`; the fill of the drawing
  differs. Rule 1 names no mark for the end of a text of a `box`, so
  [rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
  decides, as [journey](./journey.md#line-separators) at the end of a title, and
  [timeline](./timeline.md#line-separators) at the end of a title and of the
  last event of a line, keep U+2028 and U+2029 as characters of the text and
  leave out the spaces after one. The whitespace after the last of them is
  dropped. A block header other than a box, `loop x`, U+2028, and ` ;` for one,
  is trimmed by mermaid.js. The formatter drops the character with the
  whitespace at the end of its text.

  [test: U+2028 at the end of the text of a box] [test: whitespace around U+2028
  at the end of the text of a box] [test: U+2029 at the end of the text of a
  box] [test: whitespace around U+2029 at the end of the text of a box]

- Between a comment and the comment line that follows it on the same line, and
  between the end of a statement or of a block header and such a comment line. A
  diagram comment goes on past such a comment line to the next line, so a line
  break in place of the character would turn the text after it into a statement,
  and a space would keep the comment line in the text before it: `A->>B: x`,
  U+2028, `%% c`, a line break, and `C->>D: y` are one message, and every
  version that counts draws another figure when a space or a line break stands
  in place of the U+2028 (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

  [corpus fixture: sequence/lex-hash-comment-across-comment-line]

  mermaid.js removes the comment line, so the line after it continues the line
  before it: `A->>B:   x`, U+2028, `%% c`, and `C->>D: y` is one line, whose
  message text goes on into the next line. The statement or the header, the
  comment line, and the text after it are printed as written, without
  indentation and without formatting the whitespace between them (see
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
  The line after the comment line takes no indentation: mermaid.js reads it into
  the text of the message, which every version that counts draws with a wider
  gap (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  A `#` comment is no comment line: it joins no line. U+2028 or U+2029 before it
  is printed as one space, like the spaces and tabs before a comment after a
  statement (see [Comments](#comments)), except after the units below, where
  mermaid.js reads the character, or the character and the `#` with what
  follows, as part of the unit, and the character stays as written
  (`autonumber 5`, U+2028 or U+2029, and a `#` comment is rejected by mermaid.js
  and is not formatted; see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)):

  - The id of a `participant` or an `actor`, also after `create`, that has no
    alias and no data block, and of a `destroy`, an `activate`, and a
    `deactivate`: `A`, U+2028, and `# c` are one id.
  - `accTitle` and a line of `accDescr`: the `#` and what follows are part of
    the value.
  - A `title`, and a `box` that has a text: the text holds the character. The
    character at the end of a title stays as written; in the color text of a box
    it stays as written because replacing it with a space changes the drawing. A
    U+2028 at the end of the `title` of a sequence diagram, before a `#`
    comment, stays as written: replacing it with a space, or leaving it out,
    changes the width of the text and its name in the accessibility tree in
    every version that counts (see
    [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

  [test: a `#` comment after U+2028, which joins no lines] [test: a `%%` comment
  line after U+2028, which joins the next line] [test: a `%%` comment line after
  U+2028 after a message with one space, which joins the next line] [test: a
  `%%` comment line after U+2028 at the end of a block header] [test: a `%%`
  comment line after U+2028 at the end of a participant] [test: U+2029 after a
  comment that a comment line follows] [test: U+2028 after a `%%` comment that a
  comment line follows] [test: U+2029 after a `%` comment that a comment line
  follows] [test: a `#` comment and a comment line after U+2028 inside a message
  text] [test: a `#` comment after U+2028 after a note] [test: a `#` comment
  after U+2028 after a block header] [test: a `#` comment after U+2028 after a
  link] [test: a `#` comment after U+2028 after a participant with an alias]
  [test: a `#` comment after U+2028 after the header of the diagram] [test: a
  `#` comment after U+2028 after autonumber] [test: a `#` comment after U+2028
  after a box without a text] [test: a `#` comment after U+2028 after the id of
  a participant] [test: a `#` comment after U+2028 after the id of a create]
  [test: a `#` comment after U+2028 after the id of a destroy] [test: a `#`
  comment after U+2028 after activate and deactivate] [test: a `#` comment after
  U+2028 after accTitle] [test: a `#` comment after U+2028 after an accDescr
  line] [test: a `#` comment after U+2028 after a title] [test: a `#` comment
  after U+2028 after a box with a text] [test: a `#` comment after U+2028 after
  an actor and a data block] [test: a `#` comment after U+2028 after links,
  properties, and details] [test: a `#` comment after U+2028 after block headers
  and end] [test: a `#` comment after U+2028 after an accDescr block] [test: a
  `#` comment after U+2028 after autonumber off] [test: a `#` comment after
  U+2029 after a message and a note] [test: a `#` comment after U+2029 where the
  character stays] [test: a `#` comment after U+2029 after an actor and a data
  block] [test: a `#` comment after U+2029 after links, properties, and details]
  [test: a `#` comment after U+2029 after block headers and end] [test: a `#`
  comment after U+2029 after an accDescr block] [test: a `#` comment after
  U+2029 after autonumber off] [test: a `#` comment after U+2029 after a link,
  an alias, and the header] [test: a `#` comment after U+2028 after the id of an
  actor] [test: a `#` comment after U+2029 after the id of a create and a
  destroy] [test: a `#` comment after U+2028 after autonumber 5 and a space]
  [test: a `#` comment after U+2029 after autonumber 5 and a space] [test: a `#`
  comment after U+2028 after a create with an alias] [test: a `#` comment after
  U+2029 after the id of an actor] [test: a `#` comment after U+2029 after
  autonumber] [test: a `#` comment after U+2029 after a box without a text]
  [test: a `#` comment after U+2028 and U+2029 after a data block that is read
  as a name] [test: autonumber 5, U+2028, and a `#` comment] [test: autonumber
  5, U+2029, and a `#` comment] [test: sequence: a U+2028 at the end of the
  title before a # comment]

- Right after a directive that is not closed. The free text of such a directive,
  as in `%%{init: {}`, stops before the character: with the character printed as
  a space or a line break, the free text would reach the rest of the text. After
  a word argument, as in `%%{wrap foo`, the character is whitespace to the
  directive, as a space and a line break are, and the next line goes on the line
  of the directive; the formatter keeps the character as written where text
  follows it on its line, and leaves it out at the end of a line (see
  [A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).
  This holds in every diagram type.

  [test: U+2028 after a directive that is not closed] [test: U+2029 after a
  directive that is not closed] [test: U+2028 after a directive that is not
  closed, before two lines] [test: a `;` after U+2029 after a directive that is
  not closed] [test: a standalone open directive before U+2028 and a semicolon]
  [test: a standalone open directive before U+2029 and a semicolon]

- As the whitespace character that follows `title`: `title`, U+2028, and ` ;`
  stays as written, with the `;`. Every version that counts rejects `title ;`,
  `title`, U+2028, and `;`, and `title` that ends with U+2028.

  [test: U+2028 as the whitespace character after `title`, with a `;` after it]
  [test: U+2029 as the whitespace character after `title`]

- At the end of a title, where they are characters of the text and no spaces or
  tabs: the spaces after one are left out with the other spaces and tabs at the
  end of the title, and the spaces before it stay, since fewer of them make
  another title in the Db and another SVG.

  [test: U+2028 and spaces at the end of a title]

- After the `end` of a block, which is not kept: mermaid.js reads the character
  there as whitespace. The formatter drops it: `end`, U+2028, and a line break
  is printed as `end`.

  [test: U+2028 after the `end` of a block of a sequence diagram] [test: U+2029
  and whitespace around it after the last `end` of a sequence diagram]

- Between a statement and the `end` of its block or a divider (`else`, `and`,
  `option`), where the `end` or the divider goes to a line of its own, also
  where its comment ends in `#;`: `accDescr {style: x}`, U+2029, and `end #;` is
  printed as `accDescr: style: x` and `end #;` on lines of their own, with the
  character dropped. mermaid.js reads the character there as whitespace. The
  formatter drops it, as it does in the item After the `end` of a block and
  before an `end` that has no comment or a `%%` comment.

  [test: U+2029 between an accDescr block and an end whose comment ends in `#;`,
  which goes to a line of its own] [test: U+2028 between an accDescr block and
  an end whose comment ends in `#;`, which goes to a line of its own] [test: a
  space and U+2029 between an accDescr block and an end whose comment ends in
  `#;`] [test: U+2029 between an accDescr block over lines and an end whose
  comment ends in `#;`] [test: U+2028 between an accDescr block over lines and
  an end whose comment ends in `#;`] [test: U+2029 between an accDescr block and
  an end whose comment ends in `#;`, in a block in a block] [test: U+2029
  between an accDescr block and an end without a comment] [test: U+2029 between
  an accDescr block and an end with a `%%` comment] [test: U+2029 between an
  accDescr block and an else whose comment ends in `#;`, which goes to a line of
  its own] [test: U+2029 between an accDescr block and an and whose comment ends
  in `#;`, which goes to a line of its own] [test: U+2029 between an accDescr
  block and an option whose comment ends in `#;`, which goes to a line of its
  own] [test: U+2028 between an accDescr block and an else whose comment ends in
  `#;`, which goes to a line of its own] [test: U+2028 between an accDescr block
  and an and whose comment ends in `#;`, which goes to a line of its own] [test:
  U+2028 between an accDescr block and an option whose comment ends in `#;`,
  which goes to a line of its own]

- Between two parts of a statement, in every diagram type: a gap that holds a
  U+2028 or U+2029, with spaces, tabs, or other whitespace that ends no line
  beside it, is printed as the gap of spaces and tabs is where the part after it
  starts with a mark (`[`, `]`, `(`, `)`, `|`, `"`, or `:`) or with a word (an
  ASCII letter, an ASCII digit, `_`, or a character above U+007F that is no
  whitespace) as the printer prints it (`A["x"`, U+2028, and `]` in a flowchart
  is printed `A[x]`, `A ->> B`, U+2028, and `: x` in a sequence diagram is
  printed `A ->> B: x`, and `flowchart`, U+2028, and `LR` is printed
  `flowchart LR`). mermaid.js reads the character there as it reads a space, and
  every version that counts that accepts the written text draws the printed text
  the same, in each layout it can select, whether none, a space, a tab, a
  no-break space, U+3000, or another whitespace character stands beside the
  character (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  A flowchart `click` with a tooltip after a U+2028 or U+2029 that has spaces,
  tabs, or other whitespace beside it is rejected as written by the versions
  before 12, which draw the printed form, so those versions give no reason to
  keep the written form; with nothing beside the character they accept the
  written form and draw it the same as the printed form. The character is
  invisible in an editor, and shows as no space or as a line break, so that two
  parts look joined or a line looks broken, while the spaces read as the gap
  that they are, which is the form that reads better where no rule gives one
  (see
  [section 4 of the printed-form document](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
  Elsewhere the gap stays as written, since the character is not whitespace to
  every rule of mermaid.js (`class A`, U+2028, and ` direction LR` is one name,
  while `class A`, a line break, and ` direction LR` is a statement and a
  direction). The gap before the `{` of a requirement or element body is printed
  as any other (see [Bodies](./requirement.md#bodies)), and so, in a class
  diagram, are the gaps before the `<<` of an annotation, before the `{` of a
  class or a namespace, and before the first `~` of a generic type in any
  statement (see
  [Whitespace between tokens](./class.md#whitespace-between-tokens)). Before
  another `{`, it stays (`accDescr`, U+2028, and `{ direction RL }` is drawn
  differently with a space in every version that counts in a class diagram, and
  in some of them in a requirement diagram) and before any other character that
  is no mark and no word, where a directive stands in the gap, and where the
  line rule that ignores a `;` reads the gap between a `:` and a `#`
  (`mystyle :`, U+2028, and `x:#y;#z` in a timeline is drawn differently with a
  space in every version that counts that accepts it; see
  [Semicolons](./flowchart.md#semicolons)). A gap before a mark stays as written
  too where, in a C4, class, or state diagram, or in a `style` or a `classDef`
  statement of an ER diagram, `direction`, whitespace, and a direction value of
  the diagram type follow the gap with no other U+2028 or U+2029 between, also
  inside words and where a directive splits `direction`. The direction line
  takes the whole line from the last U+2028 or U+2029 before `direction`, so a
  space in place of the character gives it the text before the gap too: a C4
  `accTitle`, U+2028, and `: direction LR` is then rejected, and `class A`,
  U+2028, and `["x direction LR"]`, and `state`, U+2028, and
  `"direction LR" as A`, are drawn differently. An ER diagram reads the marks of
  a `style` and a `classDef` statement after the direction line, so with a space
  `style A x:y,`, U+2028, and `:direction LR` is read as a direction line. The
  gap stays as written also in a class or a C4 diagram where an earlier
  direction line wins. No line of the body of a class namespace is a direction
  line, so the gaps there are printed as any other. In the header of a class or
  of a namespace, before its `{`, only a direction line that stays on the line
  of the `{` counts, for a mark as for a word (see
  [Direction lines](./class.md#direction-lines)). In a state diagram, a
  direction line takes the whole line once no U+2028 or U+2029 divides it, and
  `TB`, `BT`, `RL`, and `LR` are tried in this order, so the gap after a
  direction line stays where a value that is tried before its value follows:
  `A : direction LR`, U+2028, and `: direction TB` stays, while
  `A : direction TB`, U+2028, and `: direction LR` is printed
  `A : direction TB : direction LR`. In the body of a composite state, the lexer
  reads `state` before a direction line, so the gap before the quoted name of a
  `state` statement on a line of its own there is printed as any other. Where
  `direction` stands before the gap or past another U+2028 or U+2029, the gap
  before a mark is printed as any other: `A : direction TB`, U+2028, and `: x`
  in a state diagram is printed `A : direction TB : x`. A U+2028 or U+2029
  before the first part of a line stands between no two parts, and this item
  does not print it. A state diagram keeps a whole line, its gaps before marks
  too, where one of its U+2028 and U+2029 does not stand after a token of the
  line and before a `"`, a `[`, a `:`, or a `:::`, those inside an empty
  description block, which is printed `{}`, and those before the `{` or inside
  the braces of a closed `accDescr` block that holds a text aside: `A`, U+2028,
  `: a`, U+2028, and ` b` stays (see
  [Line separators](./state.md#line-separators)). ER diagrams read their
  accessibility lines and attribute comments, and requirement diagrams their
  accessibility lines, before the direction line, so the gaps before a mark
  there are printed as any other. The gaps in an `accDescr` block are not among
  them: a block is printed on an indented line unless its line keeps the first
  column, and there the direction line comes first. So in a flowchart, a
  swimlane diagram, an agentflow diagram, an ER diagram, and a requirement
  diagram, and in a block of a state diagram that holds a text, a gap in the
  block, before a mark or a word, stays where a direction line follows it on the
  printed line with no other U+2028 or U+2029 between. A statement that follows
  the block moves to a line of its own, unless its line keeps its statements
  together, and its direction line then does not count. Nor does the gap stay
  for this where a line break, a U+2028, or a U+2029 stands before the `{`, past
  which the direction line does not reach. With a space, `A accDescr {`, U+2028,
  and `"direction LR"}` is drawn differently by some of the versions that count
  in an ER diagram. In a requirement diagram, `accDescr {`, U+2028, and
  `"direction LR"}` after the `}` of a block on its line is rejected with a
  space by some of the versions that count. With a space, `accDescr {`, U+2028,
  and `"D;"} direction LR` is drawn differently by every version that counts in
  a flowchart, as is `D;}` in place of `"D;"}` in an agentflow diagram. A
  flowchart keeps as a whole a line that holds such a text and is not a
  direction statement (see [Indentation](./flowchart.md#indentation)). A gap
  before a word stays as written in a C4, class, ER, flowchart, or requirement
  diagram where the `direction` of a direction line stands after it on its line.
  A direction line is `direction`, whitespace, and a direction value of the
  diagram type, also inside words and where a directive splits `direction`.
  `class A`, U+2028, and ` direction LR`, and `A[`, U+2028, and ` direction TB]`
  in a flowchart, are drawn differently with a space in every version that
  counts, and `title`, U+2028, and ` direction LR` in a C4 diagram is rejected
  with a space by every version that counts. A direction line whose `direction`
  stands before the gap reads a space there as it reads the character where no
  other `direction` follows, so `direction`, U+2028, and `LR` is printed
  `direction LR`, and `direction LR`, U+2028, and `x` is printed
  `direction LR x`. For a gap in an `accDescr` block of a class, ER, flowchart,
  or requirement diagram, or in a block of a state diagram that holds a text,
  only the line as printed counts, so in an ER, a flowchart, a requirement, or a
  state diagram `accDescr {`, U+2028, and `direction} direction LR` is printed
  `accDescr: direction`, with `direction LR` on the next line. In flowcharts and
  swimlane diagrams, the [rule for semicolons](./flowchart.md#semicolons) also
  applies to gaps before marks and words. In other diagrams, such a gap stays as
  written where reading the line as one, with a space or with nothing in place
  of each U+2028 and U+2029, would change which `;` the line rule ignores, or
  where the line read as one, without those `;`, holds `direction` and its
  value: `class style`, U+2028, and `["a:#f;b"]` loses the `;` of its label with
  a space. `A->>B`, U+2028, and `: style x:#f00;` ignores the same `;` either
  way and is printed `A ->> B: style x:#f00;`. The keyword of `title`,
  `accTitle:`, or `accDescr:` in a pie chart, a radar chart, a treemap, a
  gitGraph, or an info, packet, architecture, Cynefin, Wardley, railroad, or
  treeView diagram, and of `accTitle:` or `accDescr:` in a use case or an
  agentflow diagram, is an exception: the gap after it is printed as any other,
  so `title`, a space, U+2029, and `style:#x;` is printed `title style:#x`.

  [test: a separator after the keyword of a title or an accessibility line with
  a `;` that the line rule ignores]

  The line that is looked at is the written line without a `;` that the
  formatter drops at its end. In agentflow, sequence, quadrant, and xychart
  diagrams, where no `;` keeps the statements of the line together and the
  formatter prints them on lines of their own, it is only the statement that
  holds the gap, with what is printed after that statement on its line. So in a
  quadrant chart, `title`, U+2029, and `style:#x;` is printed `title style:#x`,
  and in a sequence diagram, `A->>B`, U+2028, and `: foo; C->>D: style x:#f00;`
  is printed `A ->> B: foo` and `C ->> D: style x:#f00;` on two lines. The line
  also ends before an `end`, or a section keyword such as `else`, that the
  formatter puts on a line of its own. So in a loop, `A->>B`, U+2028, and
  `: #35;; end # style:#x;` is printed `A ->> B: #35;;` with `end # style:#x;`
  on the next line.

  [test: quadrant drops U+2029 before the colon of a point] [test: quadrant
  drops U+2029 in a title split from the header] [test: xychart prints a space
  for U+2029 before the categories of the x-axis] [test: xychart drops U+2029
  before the title of the y-axis] [test: xychart drops U+2028 before the title
  of a plot] [test: sequence drops U+2028 before a colon when the next message
  moves with its comment] [test: sequence drops U+2029 in an accTitle split from
  a message] [test: sequence prints U+2028 as a space when a semicolon in the
  accTitle keeps the statements together] [test: sequence prints a space for
  U+2028 before an alias when the accTitle moves to another line] [test:
  sequence prints a space for U+2028 after the comma of a note when the accDescr
  moves to another line] [test: sequence prints a space for U+2028 in a loop
  header split from its body] [test: sequence prints a space for U+2029 in a
  section header split from its body] [test: sequence prints U+2029 in a box
  header with a semicolon after a comment as a space] [test: agentflow prints a
  space for U+2029 after the arrow of a link] [test: agentflow drops U+2028
  before the title of a flow] [test: agentflow prints a space for U+2029 after
  connector] [test: agentflow prints a space for U+2028 before the tooltip of a
  callback] [test: agentflow prints a space for U+2029 before the tooltip of a
  URL] [test: agentflow prints a space for U+2028 before the direction value]
  [test: class prints a space for U+2028 after style] [test: class prints a
  space for U+2029 between class names] [test: er drops U+2029 before the first
  style] [test: er prints a space for U+2028 after classDef] [test: block prints
  a space for U+2029 after style] [test: block prints a space for U+2028 before
  the first style of a classDef] [test: state prints U+2028 on a style line as a
  space] [test: xychart prints U+2029 as a space where a semicolon and directive
  follow the title] [test: quadrant keeps U+2029 when a semicolon and directive
  stay with the first point] [test: xychart prints U+2028 as a space before a
  plot title that continues after a semicolon and a line break] [test: sequence
  prints a space for U+2028 when a directive stays with the loop header] [test:
  sequence prints U+2028 before the colon of a message with a semicolon after
  its comment as a space] [test: agentflow prints a space for U+2028 in the
  diagram header split from a vertex] [test: agentflow drops U+2028 before the
  title of a flow split from its body] [test: agentflow prints a space for
  U+2029 when a connector name ends with a semicolon and spaces] [test: class
  prints a space for U+2029 when a directive holds a semicolon and the style
  loses its own] [test: class prints a space for U+2029 when only a directive
  holds a semicolon] [test: state prints U+2029 before the colon of a
  description whose semicolon stays as a space] [test: class prints U+2029 as a
  space when an empty description block keeps the line and a directive holds a
  semicolon] [test: sequence drops U+2028 before a colon when end moves with its
  comment] [test: sequence drops U+2029 before a colon when else moves with its
  comment] [test: sequence prints U+2028 before a colon as a space when the
  comment keeps end on the message line] [test: agentflow prints a space for
  U+2028 after the arrow when end moves with its comment] [test: agentflow drops
  U+2028 before the title of an empty flow when end moves]

  A gap inside the styles of a `classDef` or `style` statement of a class or a
  block diagram stays as written, except beside a `,` of the styles of a block
  diagram `classDef` (see [Styles](./block.md#styles)): inside a style, a space
  in place of the character draws another figure in some of the versions that
  count (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  The other gaps of those statements of class and block diagrams are printed as
  any other. The gaps of a statement, a member, a padding, or a line that the
  section of its form keeps as written stay too, as before the `(` of a central
  connection of a sequence diagram (see [Arrow spacing](#arrow-spacing)), before
  the `)` of the directions of a block arrow (see [Shapes](./block.md#shapes)),
  and before a `:` that follows a `,` in a `style`, `classDef`, or `linkStyle`
  statement of a flowchart, swimlane, or agentflow diagram. A `classDef` or a
  `style` statement of a state diagram is printed as
  [Line separators](./state.md#line-separators) says.

  The gaps between the words of a text stay as written: each diagram type says
  which texts it has and why their gaps stay (for example
  [Line separators of a Gantt chart](./gantt.md#line-separators)). The gap
  between the keyword of a statement and its text is a gap before a word, and is
  printed, but for the title of a sequence diagram and of a C4 diagram, where it
  stays as written. In an XY chart the title and the titles of the axes are no
  such texts: a gap before their words is printed. In a state diagram a gap
  before a word outside an `accDescr` block stays as written, where the gap
  before a mark is printed. The statements that stand on the line of the header
  of a timeline that has a direction stay as written, since a version that reads
  no direction draws their text as the text of a period (`timeline TD title`,
  U+2028, and `T` is drawn differently with a space in 10.9.8 and 11.7.0), and
  so does the word `as` that ends a participant or an actor of a sequence
  diagram (`participant A`, U+2028, and `as` is drawn differently with a space
  in 10.9.8 and 11.7.0).

  [test: U+2028 before a direction that a directive splits, in a class diagram,
  stays] [test: U+2028 before a class name with a direction that a directive
  splits stays] [test: U+2028 before a word that starts like direction in a
  class diagram] [test: U+2028 before a word that starts like direction in a
  flowchart] [test: U+2028 before a word that starts like direction in a C4
  accTitle line] [test: U+2028 before the colon of a C4 accTitle line with a
  direction past another separator] [test: U+2028 before the bracket of a class
  label with a direction that an ignored semicolon splits stays] [test: U+2028
  before the colon of a C4 accTitle line with a direction that an ignored
  semicolon splits stays] [test: U+2028 before the bracket of a class label with
  a direction that a classDef semicolon splits stays] [test: U+2028 before the
  bracket of a class label whose semicolon the line rule would then ignore
  stays] [test: U+2028 before the colon of a sequence message on a line with an
  ignored semicolon] [test: U+2028 before a mark and U+2028 before a word on a
  line of a state stays] [test: U+2028 between an id and `()`] [test: U+2028
  before the closing parenthesis of the directions of a block arrow stays]
  [test: U+2028 before a style that starts with a colon in a flowchart style
  stays] [test: U+2028 before a style that starts with a colon in a flowchart
  classDef stays] [test: U+2028 before a style that starts with a colon in a
  flowchart linkStyle stays] [test: U+2028 before a style that starts with a
  colon in a swimlane style stays] [test: U+2028 before a style that starts with
  a colon in an agentflow classDef stays] [test: state multiline Unicode
  interior] [test: U+2028 before the bracket of a class label with a direction
  in a namespace body] [test: U+2028 between direction and its value in a class
  diagram] [test: U+2028 between direction and its value in a flowchart
  subgraph] [test: U+2028 before the string of a state statement with a
  direction in a composite state is a space] [test: U+2028 before the colon of a
  state after a direction line that no later value changes is a space] [test:
  U+2028 before the string of a flowchart accTitle line with a direction is a
  space] [test: U+2028 before the colon of a C4 accTitle line with a direction
  stays] [test: U+2028 before the bracket of a class label with a direction
  stays] [test: U+2028 before the colon of a line of a state after its direction
  line] [test: U+2028 before the colon of an accTitle line of an ER diagram with
  direction and a value] [test: U+2028 before the colon of an accTitle line of a
  requirement diagram with direction and a value] [test: U+2028 before the
  comment of an ER attribute that holds direction and a value] [test: U+2028
  between an id and an arrow] [test: U+2029 between an arrow and an id] [test:
  U+2028 between an id and `as`] [test: U+2028 between the closing quote and the
  bracket of a flowchart label] [test: U+2028 before the `:::` of a class]
  [test: U+2028 before the string of a Gantt click statement] [test: U+2028
  before the second colon of a task] [test: U+2028 before the string of the
  title of a quadrant chart] [test: U+2028 before the string of an accTitle line
  of a requirement diagram] [test: U+2028 before the bracket of a plot] [test:
  U+2028 between an id and its shape] [test: U+2028 before the colon of an
  accTitle line of a C4 diagram] [test: U+2028 before the comment of an ER
  attribute] [test: U+2028 before the colon of a message of a sequence diagram]
  [test: U+2028 before the bracket of a state statement] [test: U+2028 before
  the second colon of an event of a timeline] [test: agentflow: U+2028 inside
  the brackets of a flow title] [test: flowchart: U+2029 between the callback
  and the tooltip of a click without call] [test: U+2028 after the string of a
  flowchart click statement with a string over lines] [test: U+2028 before a
  style rule of a timeline stays, since the line rule cuts the rule at it]
  [test: U+2028 before a brace of an accDescr block of a class diagram stays]
  [test: U+2029 before a brace of an accDescr block of a requirement diagram
  stays] [test: U+2028 before a word after a class name stays] [test: U+2028
  before the data block of a participant of a sequence diagram stays] [test:
  U+2028 between the flow word and the name of an agentflow] [test: a tab before
  U+2028 before the bracket of a flowchart label] [test: a no-break space before
  U+2028 before the bracket of a flowchart label] [test: U+3000 before U+2028
  before the bracket of a flowchart label] [test: a vertical tab before U+2028
  before the bracket of a flowchart label] [test: a form feed before U+2028
  before the bracket of a flowchart label] [test: U+FEFF before U+2028 before
  the bracket of a flowchart label] [test: U+2002 before U+2028 before the
  bracket of a flowchart label] [test: a tab after U+2028 before the bracket of
  a flowchart label] [test: a no-break space after U+2028 before the bracket of
  a flowchart label] [test: U+3000 after U+2028 before the bracket of a
  flowchart label] [test: a vertical tab after U+2028 before the bracket of a
  flowchart label] [test: a form feed after U+2028 before the bracket of a
  flowchart label] [test: U+FEFF after U+2028 before the bracket of a flowchart
  label] [test: U+2002 after U+2028 before the bracket of a flowchart label]
  [test: a tab before U+2028 before the colon of a message of a sequence
  diagram] [test: a no-break space before U+2028 before the colon of a message
  of a sequence diagram] [test: U+3000 before U+2028 before the colon of a
  message of a sequence diagram] [test: a vertical tab before U+2028 before the
  colon of a message of a sequence diagram] [test: a form feed before U+2028
  before the colon of a message of a sequence diagram] [test: U+FEFF before
  U+2028 before the colon of a message of a sequence diagram] [test: U+2002
  before U+2028 before the colon of a message of a sequence diagram] [test: a
  tab after U+2028 before the colon of a message of a sequence diagram] [test: a
  no-break space after U+2028 before the colon of a message of a sequence
  diagram] [test: U+3000 after U+2028 before the colon of a message of a
  sequence diagram] [test: a vertical tab after U+2028 before the colon of a
  message of a sequence diagram] [test: a form feed after U+2028 before the
  colon of a message of a sequence diagram] [test: U+FEFF after U+2028 before
  the colon of a message of a sequence diagram] [test: U+2002 after U+2028
  before the colon of a message of a sequence diagram] [test: U+2029 between an
  id and its shape of a block diagram] [test: U+2029 before the bar of the label
  of a flowchart edge] [test: U+2029 before the colon of a width of a block
  diagram] [test: U+2029 before the colon of an item of a requirement] [test:
  U+2028 before the tooltip of a click] [test: tabs beside U+2028 before the
  tooltip of a click] [test: no-break spaces beside U+2028 before the tooltip of
  a click] [test: U+2028 and a space between an id and its shape of a block
  diagram] [test: U+2028 and a space before the bar of the label of a flowchart
  edge] [test: U+2028 and spaces between the parentheses of a blank flowchart
  callback] [test: U+2029 and a space before the bracket of a flowchart label]
  [test: U+2029 and a space before the colon of a message of a sequence diagram]
  [test: a tab beside U+2029 before the tooltip of a click] [test: no-break
  spaces beside U+2029 before the tooltip of a click] [test: U+3000 beside
  U+2028 before the tooltip of a click] [test: U+2028 before a colon that
  follows a comma in a classDef line of a state] [test: U+2029 before the colon
  in a classDef line of a class diagram stays] [test: flowchart: U+2028 between
  the header and its direction] [test: sequence: U+2028 between the title word
  and its text] [test: c4: U+2028 between the title word and its text] [test:
  flowchart: U+2028 between an arrow and an id] [test: flowchart: U+2028 between
  a keyword and an id] [test: agentflow: U+2028 between the flow word and its
  id] [test: block: U+2028 between an arrow and an id] [test: c4: U+2028 between
  the colon of an accTitle line and its text] [test: class: U+2028 between the
  class word and a name] [test: er: U+2028 between the colon of an accDescr line
  and its text] [test: gantt: U+2028 between the title word and its text] [test:
  journey: U+2028 between the title word and its text] [test: quadrant: U+2028
  between the title word and its text] [test: requirement: U+2028 between the
  colon of an accTitle line and its text] [test: sequence: U+2028 between the
  actor word and an id] [test: swimlane: U+2028 between the subgraph word and
  its id] [test: timeline: U+2028 between the title word and its text] [test:
  flowchart: U+2029 between an arrow and an id] [test: flowchart: U+2028 with a
  space before it between an arrow and an id] [test: flowchart: U+2028 with a
  space after it between an arrow and an id] [test: flowchart: U+2028 with a tab
  on each side between an arrow and an id] [test: flowchart: U+2028 and a
  no-break space between an arrow and an id] [test: flowchart: two U+2028
  between an arrow and an id] [test: flowchart: U+2028 before an id that starts
  with a digit] [test: flowchart: U+2028 before an id that starts with an
  underscore] [test: flowchart: U+2028 before an id that starts with a letter
  that is no ASCII letter] [test: flowchart: U+2028 before an id that starts
  with a Japanese character] [test: sequence: U+2028 before an as that has an
  alias after it] [test: sequence: U+2028 after an as] [test: flowchart: U+2028
  before a word, with a directive in the gap] [test: flowchart: U+2028 before
  the word that follows a directive] [test: class: U+2028 before the brace of an
  accDescr block] [test: block: U+2028 in a classDef line, before a declaration]
  [test: class: U+2028 on a line that holds direction] [test: flowchart: U+2028
  before a text that holds direction] [test: er: U+2028 between direction and
  its value] [test: requirement: U+2028 before the brace of a requirement]
  [test: requirement: U+2028 between direction and its value] [test: U+2028
  between the value of direction and a text in a class diagram] [test: U+2028
  between the value of direction and a text in a flowchart subgraph] [test:
  U+2028 between the value of direction and a text in an ER diagram] [test:
  U+2028 between the value of direction and a text in a requirement diagram]
  [test: c4: U+2028 before a title that holds direction] [test: state: U+2028
  before a string that holds direction] [test: state: U+2028 before a word]
  [test: state: U+2028 between an arrow and an id] [test: gantt: U+2028 between
  two words of a title] [test: sequence: U+2028 between two words of the text of
  a message] [test: timeline: U+2028 between two words of a title] [test:
  timeline: U+2028 in a title on the line of the header] [test: timeline: U+2028
  between the direction and a title on the line of the header] [test: sequence:
  U+2028 before an as that ends a participant] [test: sequence: U+2028 before an
  as that ends an actor] [test: timeline: U+2028 before the word of a style
  line, where the line rule cuts the rule] [test: accessibility blocks:
  requirement ls-before-direction-string-kept] [test: accessibility blocks: er
  ps-before-direction-string-kept] [test: accessibility blocks: flowchart
  ls-before-a-direction-statement-on-its-line-kept] [test: accessibility blocks:
  agentflow ls-before-a-direction-statement-on-its-line-kept] [test:
  accessibility blocks: requirement ls-after-a-directive-before-direction-kept]
  [test: accessibility blocks: requirement
  ls-on-a-later-line-before-direction-kept] [test: accessibility blocks: er
  ls-before-a-direction-statement-that-moves-converted] [test: accessibility
  blocks: er ls-before-a-word-and-a-direction-statement-that-moves-converted]
  [test: accessibility blocks: flowchart
  ls-before-a-word-and-a-direction-statement-that-moves-converted] [test:
  accessibility blocks: requirement
  ls-before-a-word-and-a-direction-statement-that-moves-converted] [test:
  accessibility blocks: state
  ls-before-a-word-and-a-direction-statement-converted] [test: state: U+2028
  before the brace of an accDescr block that holds a direction line stays]
  [test: state: U+2028 after the brace of an accDescr block that holds a
  direction line stays] [test: accessibility blocks: requirement
  ls-before-a-string-on-the-line-after-the-keyword-converted] [test:
  accessibility blocks: er
  ls-between-the-keyword-and-the-brace-before-a-direction-string] [test:
  accessibility blocks: er
  line-break-between-the-keyword-and-the-brace-before-a-direction-string] [test:
  accessibility blocks: er ls-twice-before-a-direction-statement-on-its-line]
  [test: accessibility blocks: er
  ls-before-a-direction-statement-on-a-line-kept-for-a-direction-text] [test:
  accessibility blocks: flowchart ls-before-a-word-on-a-line-kept-after-a-word]
  [test: accessibility blocks: er
  ls-before-a-word-after-a-direction-statement-that-moves-converted] [test:
  accessibility blocks: er
  ls-before-a-string-before-a-direction-on-the-next-line-converted] [test: ER:
  keeps U+2028 before the colon of a style that a direction line follows] [test:
  ER: keeps U+2028 before the colon of a classDef that a direction line follows]
  [test: ER: keeps U+2029 before the colon of a first style that a direction
  line follows] [test: ER: keeps U+2028 before the colon of a style in a
  subgraph that a direction line follows] [test: ER: keeps U+2028 before the
  colon of a style that a direction with its value on the next line follows]
  [test: ER: prints U+2028 before the colon of a style as a space where the
  direction line follows U+2029] [test: ER: prints U+2028 before the colon of a
  style as a space where no direction value follows] [test: class: prints {} for
  an empty description block with U+2028 before a direction line] [test: class:
  prints {} for an empty description block with U+2029 before a direction line
  that starts with %%] [test: state: prints {} for an empty description block
  with U+2028 before a direction line] [test: U+2029 before a class label with a
  direction in a namespace body] [test: U+2029 between direction and its value
  in a class diagram] [test: U+2029 between direction and its value in an ER
  diagram] [test: U+2028 after the title word of a C4 diagram before a direction
  stays]

  [test: quadrant drops U+2028 at the start of a title before a point] [test:
  quadrant drops U+2029 at the start of a title before a point] [test: quadrant
  drops U+2029 at the start of a title] [test: quadrant drops U+2029 at the
  start of a title after a directive] [test: quadrant drops U+2029 after the
  colon of accTitle] [test: quadrant drops U+2029 after the colon of accDescr]
  [test: sequence drops U+2029 after the colon of accTitle] [test: xychart drops
  U+2029 after the colon of accDescr] [test: quadrant prints U+2029 with two
  semicolons as a space] [test: xychart drops U+2029 at the start of a title
  before a plot] [test: quadrant drops U+2029 at the start of a title after a
  form feed] [test: quadrant prints U+2029 with a semicolon in the title as a
  space] [test: quadrant prints U+2029 with a statement after the semicolon as a
  space] [test: quadrant prints U+2029 with a comment after the semicolon as a
  space] [test: quadrant keeps U+2029 before a separating semicolon that stays]
  [test: xychart prints U+2029 before a title that ends on a later line as a
  space] [test: agentflow prints U+2029 in a link before a semicolon of a string
  as a space] [test: agentflow keeps U+2029 in a link after a click word] [test:
  class prints U+2029 as a space and keeps the semicolon of accTitle]

- On a line that holds a `;` that the line rule ignores and, after it, a U+2028
  or U+2029: the line rule reads the text up to the character as the line, so
  the line is printed as written. A `;` inside a diagram comment is part of the
  comment, which is kept as written, and the rest of the line is formatted. A
  `;` on the next line, after the line break that follows the character, stays
  as written too: `participant Z@{ "style": "x:#y" };`, U+2028, a line break,
  and `;`, followed by a statement, is accepted by some of the versions that
  count, which reject the same text without the second `;` (see
  [Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

  [test: a `;` after an ignored `;` and U+2029, which the line rule reads as the
  end of its line] [test: a `;` on the next line after an ignored `;` and
  U+2028, which the line rule reads as the end of its line] [test: statements
  after an ignored `;`, with a U+2029 later on the line]

- A `;` after a U+2028 or U+2029 that the printer keeps, such as the one at the
  end of the text of a `box`, a title, or a subgraph name. mermaid.js removes a
  comment line that starts right after U+2028 or U+2029 with the line breaks
  before it, so the `;` between them keeps the line break and a comment line
  after it from joining the next line: `box red`, U+2028, `;`, and a line `%% c`
  end the text of the box at the `;`.

  [corpus fixture: sequence/line-end-semicolons-2636cb4a] [corpus fixture:
  sequence/kept-semicolon-after-separator-05ce7bd7] [test: a `;` after U+2028 at
  the end of the text of a box] [test: a `;` after U+2028 at the end of a title]

A line that dropping a `;` would change the end of, or the `;` that the line
rule ignores in, is printed as written: a `;` after a directive that is not
closed, an ignored `;` next to another `;`, and one before a U+2028 or U+2029
(see [A line that a `;` ends](./compatibility.md#a-line-that-a--ends)).

[corpus fixture: sequence/ignored-semicolon-after-directive-06349fee] [corpus
fixture: sequence/ignored-semicolon-then-separator-line-15c6520f] [fixture:
statements-one-per-line/unclosed-directive-semicolon-kept] [fixture:
statements-one-per-line/ignored-semicolon-next-to-semicolon-kept]

mermaid.js reads a comment line that starts with `#` or `%` up to the next line
feed, so a U+2028 or U+2029 does not end it. It removes the directives and a
`%%` comment that follow the character before it reads that line, so they are
printed as on a line after a line feed, with one space between them, also where
they were written touching. A line of only a `;` ends at a U+2028 or U+2029, and
what follows the character is a line of its own, printed in the same way. For
spaces and tabs, the one space follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as under
[Comments](#comments). The `;` is dropped, as on a line of its own:
[Statements one per line](#statements-one-per-line) gives this removal by
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have), as
[flowchart](./flowchart.md#semicolons) drops a statement-ending `;`.

[test: sequence: a line of a semicolon, U+2028, and a directive at the end of
the text] [test: sequence: a percent comment line, U+2028, a directive, two
spaces, and a comment] [test: sequence: a line of a semicolon, U+2028, a
directive, two spaces, and a comment] [test: sequence: a hash comment line,
U+2028, a directive, two spaces, and a comment] [test: sequence: a percent
comment line, U+2028, a directive touching a comment] [test: sequence: a percent
comment line, U+2028, a directive, a tab, and a comment] [test: sequence: a
percent comment line, U+2029, a directive, two spaces, and a comment] [test:
sequence: a line of a semicolon, U+2029, a directive, two spaces, and a comment]

### Directives

A directive on a line of its own stands at the level of the statements around
it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. A directive within a printed line is
placed as in a flowchart: the gap is printed as without the directive, and the
directive has a space on each side where the gap has a space. The gaps of the
color function of a `rect` or of a `box` are such gaps (see [Colors](#colors)).
In a function that stays as written, such as one in capitals (`RGB(`), the
directive stays as written with it.

[fixture: directives/kept] [fixture: directives/section-edges-kept] [fixture:
directives/whitespace-on-each-side] [fixture: directives/touching-kept]
[fixture: directives/block-lines-kept] [fixture: directives/color-function-gaps]
[fixture: directives/function-as-written-directive-kept]

The spaces and tabs between a directive and a `title` or a description block
that stays on its line, such as the line of an `end`, are printed as one space,
as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: directives/before-header-line-description-block-spaced] [fixture:
directives/before-header-line-title-spaced] [fixture:
directives/before-description-block-after-end-spaced]

A directive after the last unit of a printed line is printed with one space
before it, also where it touches that unit, except at the places that
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
names: `A->>B: m%%{x}%%` is printed `A ->> B: m %%{x}%%`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space, as
Prettier prints a block comment that follows something on its line with one
space before it (`x = 1;/* c */` is printed `x = 1; /* c */`).

[fixture: directives/line-end-touching-spaced] [fixture:
directives/line-end-after-a-divider-on-its-own-line-spaced] [fixture:
directives/line-end-after-a-divider-on-its-own-line-before-a-semicolon-spaced]
[test: a form feed after a directive that touches an `end`] [test: U+2028 after
a directive that touches an `end`]

A `;` that the line rule ignores after such a directive is dropped, unless the
line is printed as written, and the directive has the space all the same: after
an `end` that goes to a line of its own, `end%%{x}%%;` is printed `end %%{x}%%`.

[fixture: directives/line-end-before-ignored-semicolon-spaced] [fixture:
statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture: sequence/directives/split-directive-gap]

Input
([directives/kept-input.mmd](../tests/fixtures/sequence/directives/kept-input.mmd)):

```mmd
sequenceDiagram
%%{init: {}}%%
loop x
%%{init: {}}%%
A->>B: y %%{init: {}}%%
end
```

Output
([directives/kept-output.mmd](../tests/fixtures/sequence/directives/kept-output.mmd)):

```mmd
sequenceDiagram
  %%{init: {}}%%
  loop x
    %%{init: {}}%%
    A ->> B: y %%{init: {}}%%
  end
```

A directive line before the header stands at the first column, which reads
better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: indentation/directive-before-the-header-at-the-first-column]

### Quotes

The printer neither adds nor removes quotes: sequence diagrams have no string,
and a quote is a character of the text. `participant A as "Alice"` has the
description `"Alice"`, with its quotes, and `participant B as Bob` has `Bob`;
`A->>B: "Hello"` is a message with the text `"Hello"`, and `B-->>A: Hello` one
with `Hello`; a note takes its quotes in the same way. Taking the quotes off
would change the text that mermaid.js draws.

[fixture: quotes/texts-as-written]

Input
([quotes/texts-as-written-input.mmd](../tests/fixtures/sequence/quotes/texts-as-written-input.mmd)):

```mmd
sequenceDiagram
participant A as "Alice"
participant B as Bob
A->>B: "Hello"
B-->>A: Hello
Note over A: "Quoted"
Note over A: Plain
```

Output
([quotes/texts-as-written-output.mmd](../tests/fixtures/sequence/quotes/texts-as-written-output.mmd)):

```mmd
sequenceDiagram
  participant A as "Alice"
  participant B as Bob
  A ->> B: "Hello"
  B -->> A: Hello
  Note over A: "Quoted"
  Note over A: Plain
```

### Frontmatter YAML

The YAML between the `---` lines is formatted with Prettier's YAML formatter, as
Prettier does for YAML anywhere
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)), where that is safe
(see [Frontmatter YAML](./flowchart.md#frontmatter-yaml)).

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/indented-delimiters] [fixture:
frontmatter-yaml/delimiter-line-kept] [fixture:
frontmatter-yaml/closing-delimiter-whitespace] [fixture:
frontmatter-yaml/html-tag-kept]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/sequence/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
sequenceDiagram
A->>B: x
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/sequence/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
sequenceDiagram
  A ->> B: x
```

### Multi-line statements

A statement written over several lines is printed on one line. A line break
inside a statement comes after whitespace, since a line break alone ends the
statement, and the lexer reads the whitespace and the line breaks after it as
whitespace (the specification's
[The statement context](../../spec/docs/diagrams/sequence.md#the-statement-context),
rule 2). So `Alice ->>`, a space, a line break, and `Bob: hi` is printed as
`Alice ->> Bob: hi`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives the one space where the line broke at a mark between two things, after a
comma, and between values that follow one another, as Prettier prints `x = a +`,
a line break, and `b;` as `x = a + b;`. A line break after a keyword is printed
as one space as well, and rule 1 gives that space for spaces and tabs. Rules 1
to 3 give a line break there no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: multi-line-statements/joined] [fixture:
multi-line-statements/more-lines-joined]

Each line break of a statement is decided on its own. A line break next to a
comment or a directive stays, except a line break after a directive that ends a
line (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
while structural continuations and intervening trivia stand one level deeper,
and the other line breaks of the statement are joined: `autonumber`, a line
break, `5`, a line break, and `%%{init: {}}%% 2` is printed as `autonumber 5`, a
line break, and `%%{init: {}}%% 2`. The whitespace before the first line break
of each gap is retained: it can make mermaid.js read later lines as part of the
same statement. The whitespace inside a value follows the rules of its text,
here as on one line: a run of spaces and tabs inside the text of a note is
printed as one space (see
[Whitespace between tokens](#whitespace-between-tokens)), so
`Note over A, %%{init: {}}%%`, a line break, and `B: n   m` is printed
`Note over A, %%{init: {}}%% B: n m`.

[fixture: multi-line-statements/note-text-runs-collapsed]

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/comment-inside-kept] [fixture:
multi-line-statements/autonumber-comment-continuation] [fixture:
multi-line-statements/autonumber-directive-continuation]

A title with trivia between its keyword and text keeps its line breaks. Its
columns are those that [Title](#title) gives, and where that section indents
nothing, it keeps its complete source, since its text includes indentation.
Joining regions also stay as written: mermaid.js accepts `accDescr`, U+2028,
`%% c`, a line break, and `{ D }`, but rejects the same text with a space in
place of U+2028 (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A message that a comment line after U+2028 joins to the next line stays as
written, for the reason that [Line separators](#line-separators) gives. A line
break stays where joining it, with one space or with nothing, could change which
`;` the line rule ignores (`style ->>`, a line break, and `B: x:#y;` is drawn
with another message when joined in every version that counts; see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and where a `;` decides the end of the last line; any other line break is joined
as usual, also in a statement that holds a `;`.

[fixture: multi-line-statements/semicolon-joining-changes-kept] [test: sequence
keeps a comment region before a description opener]

A `;` alone does not prevent joining.

[fixture: multi-line-statements/semicolon-inside-joined] [fixture:
multi-line-statements/start-moves-to-own-line]

Description blocks instead follow [Multi-line values](#multi-line-values), which
align their body indentation.

The inputs have whitespace at the ends of lines, so the example is written as
strings, in which `\n` is a line break:
`"sequenceDiagram\nAlice ->> \nBob: hi\nautonumber \n  10 5\n"` is printed as
`"sequenceDiagram\n  Alice ->> Bob: hi\n  autonumber 10 5\n"` (the fixtures are
in the [folder](../tests/fixtures/sequence/multi-line-statements)).

### Multi-line values

The whitespace-only interior of a description block, including tabs, line breaks
and Unicode whitespace, prints `{}`: there is no text for interior whitespace to
surround. An already empty interior stays empty. The keyword and opening brace
have one space between them: `accDescr{  }` becomes `accDescr {}`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both for spaces
and tabs: Prettier prints braces that hold nothing with nothing inside
(`x = { }` is printed `x = {};`) and one space before the `{` that opens a block
(`class A{}` is printed `class A {}`). An interior that holds a line break or
another whitespace character, such as a no-break space, U+2028, or U+2029, is
printed `{}` too.

[fixture: multi-line-values/empty-whitespace-interiors] [test: sequence Unicode
and tab interiors]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. Under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), a
comment line inside the block aligns with the description text, as Prettier
prints a comment line at the level of the lines around it.

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
A block on one line with a comment after its `}` stays a block: with a colon,
every version that counts would read the comment as part of the description (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: multi-line-values/block-text-on-one-line-padded]

Align the lines of an `accDescr { ... }` body one step inside the line that
holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
this level: mermaid.js reads these lines without their indentation, so they are
lines inside a block, one level deeper than the line that opens it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. A block that holds no text,
only comments and directives, has no empty line at its start or at its end
either. A separate `}` stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block. mermaid.js discards the indentation after a line feed
from the description. Mermaid.js records spaces at the end of an internal
description line as part of the description in the Db, and the formatter drops
them, as
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
defines.

[fixture: multi-line-values/blank-line-run-collapsed] [fixture:
multi-line-values/no-text-blank-lines-at-the-ends-dropped]

[corpus fixture: sequence/db-acc-descr-block-blank-lines]

[fixture: multi-line-values/description-and-data-indented] [fixture:
multi-line-values/accdescr-block-closing-brace-after-text] [fixture:
multi-line-values/accdescr-block-blank-lines-at-the-ends-dropped-comment-aligned]
[fixture: multi-line-values/data-block-in-block-indented]

A block without text, whose lines are only comment lines, holds no value: its
comment lines stand one level deeper than the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these comment
lines one level deeper than the line that opens the block, as Prettier prints
comment lines inside a block. A separate `}` stands at the level of the line
that holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this depth: it puts the closing line at the level of the opening line, as
Prettier prints the closing line of a block.

[fixture: multi-line-values/accdescr-block-comment-only] [fixture:
multi-line-values/accdescr-block-without-text-kept]

A description block that the text ends, as in `accDescr {` with no `}` after it,
is accepted by mermaid.js (see
[The statement context](../../spec/docs/diagrams/sequence.md#the-statement-context)),
and its body lines stand one level inside the line that holds the `{` as in a
closed block; no `}` is added.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. An unfinished description
block receives no `}` because closing it changes the accessible text, even when
its body contains text.

[corpus fixture: sequence/db-acc-descr-block-unclosed] [corpus fixture:
sequence/db-acc-descr-block-after-message]

[fixture: multi-line-values/accdescr-block-unclosed-indented]

For participant and actor data blocks, apply
[Data blocks](./flowchart.md#data-blocks) only when exactly one body line holds
text. Move that line one level inside the statement and align a separate `}`
with the statement, and a `}` after the text of the block is printed on a line
of its own, as [Data blocks](./flowchart.md#data-blocks) says. A comment line in
the block stands with the line of text, as said there.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the depth of a
separate closing `}` when the block opens on the statement's line: the closing
line stands at the level of the opening line, as Prettier prints the closing
line of a block. This applies at the top level and inside `loop`, except with
`useTabs`, where the statement is printed as written, a form decided under
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) that
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a sequence diagram too (see [Data blocks](./flowchart.md#data-blocks)), unless
the statement is not at the depth of the first thing on its line: the header of
a `box` or a block, as in `box Aqua G; participant A@{ … }`, a section keyword,
as in `else z; participant P@{ … }`, or a statement inside the box or block
before an `end`, as in `participant B; end; participant A@{ … }`. The written
indentation is then that of that thing, and the statement is printed with the
usual indentation, the lines of its block moving with it. So is a statement on a
line that starts with anything else than the things listed under
[Data blocks](./flowchart.md#data-blocks), such as the rest of a directive that
runs over lines. A statement after an `end` that comes first is at the depth of
the line and is printed as written.

[fixture: multi-line-values/data-use-tabs-box-header-moved] [fixture:
multi-line-values/data-use-tabs-section-keyword-moved] [fixture:
multi-line-values/data-use-tabs-statement-before-end-moved] [fixture:
multi-line-values/data-use-tabs-directive-continuation-moved] [fixture:
multi-line-values/data-use-tabs-after-end-on-line] [fixture:
multi-line-values/data-zero-and-shallow] [fixture:
multi-line-values/data-comment-line-moved] [fixture:
multi-line-values/data-deep-inline-closer] [fixture:
multi-line-values/data-block-in-block-indented] [fixture:
multi-line-values/data-tab-statement-space-body] [fixture:
multi-line-values/data-closing-deeper-kept] [fixture:
multi-line-values/data-closing-equal-depth]

Mermaid trims the whole data block: the first line loses its margin, while later
lines count from column zero. Thus two keys at column zero are accepted, but
indenting them can make the YAML fail; blocks with multiple text lines keep
their columns. The shared conditions also keep inline-opening blocks, blocks
with a directive that spans lines or a line of directives alone, kept lines
after the line of the `@{`, and `tabWidth: 0` unchanged. They avoid changing the
first line's relative margin or a directive's text and preserve whole kept
lines. The tabs that indent the line with text, or stand before a `}` alone on
its line, are indentation here and become spaces, since a sequence diagram reads
the block after tabs too. A line of only spaces and tabs becomes empty where the
lines of the block are read (see [Data blocks](./flowchart.md#data-blocks)). A
block also stays as written where its `}`, moved to a line of its own, would
leave a `#` comment after it to be read as an entity: in `participant A@{`,
`style} as x:#59;`, mermaid.js drops the `;` while `style` stands on the line,
and reads `#59;` once it does not, also with more text after it, as in
`x:#59;x`. A `#59;` that does not start the comment, as in `x # a#59;`, stays a
part of that comment, and the block moves.

[fixture: multi-line-values/data-multiple-lines-kept] [fixture:
multi-line-values/data-inline-and-directive-kept] [fixture:
multi-line-values/data-kept-body-line] [fixture:
multi-line-values/data-zero-width-kept] [fixture:
multi-line-values/data-closing-before-entity-comment-kept] [fixture:
multi-line-values/data-closing-before-entity-inside-comment] [fixture:
multi-line-values/data-closing-before-entity-starting-longer-comment-kept]
[fixture: multi-line-values/data-tab-margin-moved] [fixture:
multi-line-values/data-tab-before-closer-moved] [fixture:
multi-line-values/data-tab-line-emptied]

Comments, directives, blank lines and empty description blocks around the data
keep their own rules. CRLF and CR follow `endOfLine`; Unicode separators inside
values remain characters: with a line feed in the place of the U+2028 in
`participant A@{ "type":`, U+2028, `"queue" }`, mermaid.js rejects the block.

[fixture: multi-line-values/data-surrounding-trivia] [test: data blocks:
sequence U+2028] [test: data blocks: sequence U+2028 between a key and its
value] [test: data blocks: sequence CR]

Input
([multi-line-values/description-and-data-indented-input.mmd](../tests/fixtures/sequence/multi-line-values/description-and-data-indented-input.mmd)):

```mmd
sequenceDiagram
loop x
accDescr {
  one
    two
      }
participant A@{
  "type": "queue"
}
end
```

Output
([multi-line-values/description-and-data-indented-output.mmd](../tests/fixtures/sequence/multi-line-values/description-and-data-indented-output.mmd)):

```mmd
sequenceDiagram
  loop x
    accDescr {
      one
      two
    }
    participant A@{
      "type": "queue"
    }
  end
```

Input
([multi-line-values/accdescr-block-comment-only-input.mmd](../tests/fixtures/sequence/multi-line-values/accdescr-block-comment-only-input.mmd)):

```mmd
sequenceDiagram
accDescr {
%% only a comment
      }
A->>B: x
```

Output
([multi-line-values/accdescr-block-comment-only-output.mmd](../tests/fixtures/sequence/multi-line-values/accdescr-block-comment-only-output.mmd)):

```mmd
sequenceDiagram
  accDescr {
    %% only a comment
  }
  A ->> B: x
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

[test: accessibility blocks: sequence runs before an ignored semicolon that text
follows] [test: accessibility blocks: sequence runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: sequence runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
sequence no-break space before a comment line stays] [test: accessibility
blocks: sequence no-break space before a directive line after text stays] [test:
accessibility blocks: sequence no-break space in a block printed with the colon
is left out] [test: accessibility blocks: sequence no-break space on the line of
the brace before a comment line] [fixture:
multi-line-values/block-run-before-ignored-semicolon] [fixture:
multi-line-values/block-trailing-whitespace] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: sequence no-break-space-at-line-ends] [test: accessibility blocks:
sequence no-break-space-before-brace-one-space] [test: accessibility blocks:
sequence line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: sequence line-separator-after-the-opening-brace] [test: accessibility
blocks: sequence whitespace-before-line-separators-kept] [test: accessibility
blocks: sequence whitespace-at-the-end-of-the-text] [test: accessibility blocks:
sequence line joined by a comment line keeps its spaces] [test: accessibility
blocks: sequence line joined by a comment line before the brace]

A `{` that stands on a line of its own, after the `accDescr` line, a comment, or
a directive, stands one level deeper than the statement. The lines between the
braces stand one level deeper than the `{`, and the closing `}` stands at the
level of the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this, as Prettier prints the closing line of a block at the level of the
line that opens it.

[fixture: multi-line-values/brace-on-a-later-line] [fixture:
multi-line-values/brace-on-a-later-line-unclosed] [fixture:
multi-line-values/brace-on-a-later-line-comment-only] [fixture:
multi-line-values/brace-on-the-next-line] [fixture:
multi-line-values/brace-after-a-directive]

## Kept as written

Apart from description-body and eligible data-block indentation under
[Multi-line values](#multi-line-values), the following text is kept as written
because changing it would change the diagram or the input would be rejected:

- the text of a value and the text of a `box` as a whole, up to the last U+2028
  or U+2029 that ends it, with the whitespace inside them, apart from the runs
  of spaces and tabs that are printed as one space (see
  [Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same));
- the contents of the data block of a participant;
- that an arrow touches a source spelled as a number or `title`;
- a title with trivia between its keyword and text, except where [Title](#title)
  indents its comment lines and text;
- a statement protected by a semicolon line or a joining comment region
  (statements that a `;` joins on the line of a participant with a data block
  are rejected when split; see
  [Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));

  [fixture: statements-one-per-line/ignored-semicolon-next-to-semicolon-kept]

- the whitespace before the first line break of a gap containing trivia;
- whether whitespace is written before a `%%` comment after `autonumber 5`, and
  a U+2028 or U+2029 between a comment and a comment line after it;
- the arrows.

The case of the keywords that the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
does not list stays as written; changing the case of the header keyword
`sequenceDiagram` is rejected. The space before a comment that spaces or tabs
preceded is given by [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark),
as described in [Comments](#comments), which also gives the space before a
comment that touches. After `autonumber 5`, whitespace before `%%` also decides
what mermaid.js reads.
