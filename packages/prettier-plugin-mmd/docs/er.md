# ER diagram formatting rules

Japanese version: [er.ja.md](./er.ja.md)

How prettier-plugin-mmd formats an ER diagram. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. Where a rule is the same as in a class
diagram, it says so, and the reason is in the
[rules for class diagrams](./class.md).

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, as Prettier prints the body
of a block one level deeper than the line that opens it (the body of a function
in JavaScript, the declarations of a rule in CSS).

[fixture: indentation/written-indentation-dropped]

The statements of a subgraph stand one level deeper than the line of the
subgraph, and its `end` stands on a line of its own at the level of that line,
also when it was written after a statement.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
of a subgraph one level deeper than its opening line and `end` at that line's
level, as Prettier prints the lines inside a block. An `end` written after a
statement goes to a line of its own, as under
[Statements one per line](#statements-one-per-line).

[fixture: indentation/nested-subgraphs] [fixture:
subgraphs/end-on-the-line-of-a-statement]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the attributes
of an entity one level deeper than the line of the entity and its `}` at the
level of that line, also in a subgraph, as Prettier prints the lines inside a
block.

[fixture: indentation/attribute-blocks-in-subgraphs]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

The indentation written in the input is not kept. Whitespace at the start of a
line is nothing to mermaid.js, so the printer chooses the indentation from the
structure alone, and one rule per level prints the same text whatever the input
was indented with.

[fixture: indentation/written-indentation-dropped]

An exception is an `accTitle` or `accDescr` statement whose first printed line
holds a direction, which keeps the first column, since the lexer reads it as a
title or a description at the first column and as a direction line after an
indentation (see [Accessibility statements](#accessibility-statements)).

Input
([indentation/nested-subgraphs-input.mmd](../tests/fixtures/er/indentation/nested-subgraphs-input.mmd)):

```mmd
erDiagram
subgraph Outer
A
subgraph Inner [Title]
B ||--o{ C : x
end
D
end
E
```

Output
([indentation/nested-subgraphs-output.mmd](../tests/fixtures/er/indentation/nested-subgraphs-output.mmd)):

```mmd
erDiagram
  subgraph Outer
    A
    subgraph Inner[Title]
      B ||--o{ C : x
    end
    D
  end
  E
```

### Attribute blocks

The `{` of an attribute block stays on the line of the entity, after one space;
each attribute stands on a line of its own, one level deeper; and the `}` stands
on a line of its own at the level of the entity.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the attributes
one level deeper than the line of the entity and its closing `}` at that line's
level, as Prettier prints the lines inside a block. Rule 1 gives the `{` one
space for spaces and tabs after the entity, on its line, as Prettier prints
`function f(){}` as `function f() {}`, and `class A`, a line break, and `{}`, as
`class A {}`. Where a comment region joins two lines of an attribute, the
attribute can stay as written whole (see
[Attribute spacing](#attribute-spacing)).

[fixture: attribute-blocks/opening-brace-after-one-space] [test: a comment line
after U+2028 between the key and the comment of an attribute in a diagram whose
separators all stay] [fixture: attribute-blocks/split]

A block written on one line, or with its first attribute on the line of the `{`
or its last on the line of the `}`, is split so: mermaid.js reads the attribute
block without regard to line breaks, so it reads the same attributes.
[state](./state.md#composite-states) splits a body written on one line in the
same way (rule 2).

[fixture: attribute-blocks/split] [corpus fixture: er/gram-attributes-one-line]
[corpus fixture: er/gram-attribute-split-lines]

A statement that follows the `}` on its line stands on a line of its own, as
under [Statements one per line](#statements-one-per-line).

[fixture: attribute-blocks/entity-after-closing-brace] [corpus fixture:
er/gram-block-then-name-one-line]

The name, the alias, and the classes before the `{` are formatted as in
[Entities](#entities).

[fixture: attribute-blocks/alias-and-classes]

An empty block, with nothing but whitespace between its braces, is printed as
`{}` on the line of the entity, however it is written: `{ }`, `{   }`, and
braces on different lines all declare the entity without attributes.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space inside
braces that hold nothing, as Prettier prints `x = { }` as `x = {}`.

A `;` between the braces that the line rule of mermaid.js ignores (see
[Semicolons](#semicolons-at-the-end-of-a-style-statement)) is left out with the
whitespace, except where the rule would then ignore another `;` of the line: it
is then kept, as `{;}`, since the figure would otherwise change.
`A["style:#amp;"] { ;`, a line break, and `}` are printed
`A["style:#amp;"] {;}`: without the `;` of the block, the rule takes the `;` of
the alias, and `style:&` is drawn as `style:#amp`.

[fixture: attribute-blocks/empty-block-ignored-semicolon-kept] [fixture:
attribute-blocks/empty-block-ignored-semicolon-dropped] [fixture:
attribute-blocks/empty-block-two-ignored-semicolons-kept] [fixture:
attribute-blocks/written-line-empty-block-ignored-semicolon-kept-before-an-unclosed-directive]

[fixture: attribute-blocks/empty-unified] [corpus fixture: er/gram-block-empty]
[corpus fixture: er/gram-block-empty-space] [corpus fixture:
er/gram-block-empty-line-feed] [corpus fixture: er/gram-block-blank-lines]

On a line that stays as written (see
[Statements one per line](#statements-one-per-line) and
[Multi-line statements](#multi-line-statements)), a block on one line stays as
written with the line. A block over several lines whose `}` stands on a line
that does not stay as written is printed as a block: the statements of the line
stay together on it, with the whitespace between their units formatted as usual
(except where it decides how mermaid.js reads the line, as the touching of `1`
and the next name, a whitespace character that is no space or tab, and the gaps
after `class`; and except on a line that a comment line joins, where the text up
to the `{` stays as written, see
[Multi-line statements](#multi-line-statements)), what follows the `{` on its
line stays as written in a nonempty block, and the attributes after it and the
`}` stand as those of any entity. So they do where a line of the body stays as
written, as `int a List~int~ b` does (see
[Attribute spacing](#attribute-spacing)): only that line is kept. So they do too
where a statement that holds no block follows the `}`: `1A {`, `int x`, and
`} B[";"]` are printed `1A {`, `int x` one level deeper, and `} B[";"]` at the
level of the entity. An empty block over several lines ends the line with ` {}`
(or `{;}`, with a `;` that is kept as above), whatever stands after the `{`
(spaces, a tab, a U+2028) or between the braces, but not where the `}` and the
rest of the closing line would join the line of the `{` and be read otherwise,
so that its lines stay apart. The line rule of mermaid.js (see
[Semicolons](#semicolons-at-the-end-of-a-style-statement)) ignores the last `;`
of a line that matches it, so in the joined line it can ignore another `;` than
in the two lines: in `"style:#x"; B {`, a line break, and `} A["x;y"]`, it
ignores the `;` after the string in the first line, and the `;` inside
`A["x;y"]` in the joined line, which leaves the first one a separator that
mermaid.js rejects. The lines join where the rule ignores the same `;` in both
ways, as in `"style:#x"; B {`, a line break, and `}`. And a `~` inside an
attribute block that stands before the `{` on its line, on a line that stays as
written, keeps the lines apart too. A `~` in a name in quotes or in a directive
does not, and the lines join: `A["style:#x;~y"] B {`, a line break, and `}` are
`A["style:#x;~y"] B {}`. The lines stay apart too where a direction line after
the `}` stays on that line, as `%% direction RL` does where it gives the
direction: a direction line takes the whole line that it stands on, so the
joined line would lose the entity. An unclosed directive after the `}` also
joins the next line to the closing line, and the lines of the block join there
as elsewhere, the directive staying as written, except where an attribute block
or a subgraph opens on the joined line: the block then keeps its two lines,
since with `{}` the body that opens there would be laid out only by the next
formatting. Where a comment after a U+2028 or U+2029 on the closing line joins
the next line, and no name or text holds the character, the block keeps its two
lines too, since such lines stay as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)):
`A {`, a line break, `} B `, U+2028, `%% c`, and a line `C` keep their lines.
Without the space after `B`, the character and `C` are a part of the name, and
the block is `{}`. The joined line also holds the next line, so they stay apart
too where the line rule would ignore another `;` in it: `A["style:#x"] {`, a
line break, `} %%{x y`, a line break, and `B["a;b"]` keep their lines, since
with `{}` the rule would ignore the `;` of `a;b`. They stay apart too where `{}`
would make a `~` word of an attribute before the block run on (see
[Multi-line statements](#multi-line-statements)). Where the lines stay apart and
only whitespace other than U+2028 and U+2029 stands between the braces, which
mermaid.js skips in a block, the line up to its `{` is printed as the opening
line of any block is, then one line break and the `}` at the indentation of the
entity: whitespace after a `{` that ends its line and empty lines between the
braces draw nothing, and Prettier prints neither beside the braces of an empty
block that was written over lines (a CSS rule written as `a {`, two spaces, two
empty lines, and `}` is printed as `a {` and `}` on the next line;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)), and the `}` stands
at the level of the line that opens the block, as under
[Indentation](#indentation). Where a U+2028 or a U+2029 stands between the
braces, what follows the `{` stays as written, except that the `}` stands at the
indentation of the entity where only spaces and tabs precede it on its line. The
lines after the `{` are printed so also where the line of the `{` is printed as
written with its statements on it (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)): the `}`
stands at the indentation of the entity, and where only whitespace other than
U+2028 and U+2029 stands between the braces, what follows the `{` and the empty
lines between the braces are dropped as everywhere else, since what keeps such a
line as written is the place of the `;` that the line rule ignores and of the
U+2028 or U+2029 after it, or the place where the line is read, and the
whitespace after a `{` that ends its line, between the braces, and before a `}`
on a later line is no part of any of them. `"style:#x"; B {`, U+2029, a line
break, four spaces, and `} A["x;y"]` are printed with the `}` after the two
spaces of the entity, and `1a B {`, two spaces, two line breaks, and `}1b` are
printed `1a B {}1b`. A subgraph whose `end` line stays as written, for another
reason than a number name alone (below), is printed as written as a whole, and
its lines keep their written indentation, only the header standing at the
indentation of the block: the same holds for the empty blocks in its body, at
any depth, with the `}` at the written indentation of the line where the entity
starts.

[test: an empty ER attribute block in a subgraph whose end line stays as
written, with spaces after its opening brace, an empty line, and four spaces
before its closing brace] [test: an empty ER attribute block in a subgraph whose
end line stays as written, after two spaces of indentation] [test: an empty ER
attribute block in a subgraph whose end line stays as written, in a subgraph
after a tab] [test: an empty ER attribute block in a subgraph whose end line
stays as written, with two empty blocks after a statement] [test: an empty ER
attribute block in a subgraph whose end line stays as written, and a block with
an attribute] [test: an empty ER attribute block in a subgraph whose end line
stays as written, and U+00A0 before the closing brace] [test: an empty ER
attribute block in a subgraph whose end line stays as written, after a directive
over two lines] [test: an empty ER attribute block in a subgraph whose end line
stays as written, after a comment line that joins its line to the line before]
[fixture:
attribute-blocks/written-line-empty-block-before-an-unclosed-directive]
[fixture:
attribute-blocks/written-line-empty-block-before-an-unclosed-directive-in-a-subgraph]
[fixture:
attribute-blocks/written-line-empty-block-kept-before-a-block-on-the-joined-line]
[fixture:
attribute-blocks/written-line-empty-block-kept-before-a-subgraph-on-the-joined-line]
[test: the lines of an empty ER block before a statement and a comment after
U+2028 that joins the next line] [test: an empty ER block before a name that
goes on over a comment line after U+2028 as `{}`] [fixture:
attribute-blocks/written-line-empty-block-kept-before-an-uppercase-subgraph-on-the-joined-line]
[fixture:
attribute-blocks/written-line-empty-block-before-an-unclosed-directive-and-an-accessibility-block]
[fixture:
attribute-blocks/written-line-empty-block-before-an-unclosed-directive-and-an-accessibility-title]
[fixture:
attribute-blocks/written-line-empty-block-before-an-unclosed-directive-and-a-number-name]
[fixture:
attribute-blocks/written-line-empty-block-with-a-number-name-before-an-unclosed-directive]
[fixture:
attribute-blocks/written-line-empty-block-kept-before-a-joined-line-with-a-semicolon]
[test: U+2028 between the braces of an empty ER block before an unclosed
directive that joins a line with a `;`] [test: U+2029 between the braces of an
empty ER block before an unclosed directive that joins the next line] [test: a
name that a comment line after U+2028 cuts before `subgraph`, on the line that
an unclosed directive joins to an empty ER block] [test: U+2028 between the
braces of an empty ER block before an unclosed directive that joins the next
line] [test: U+00A0 before the closing brace of an empty ER block before an
unclosed directive that joins the next line] [test: the lines of an empty ER
block before a statement and a comment after U+2028 that joins the next line]
[fixture:
attribute-blocks/written-line-empty-block-ignored-semicolon-both-lines]
[fixture:
attribute-blocks/written-line-empty-block-ignored-semicolon-closing-line-ends]
[fixture:
attribute-blocks/written-line-empty-block-ignored-semicolon-in-subgraph]
[fixture: attribute-blocks/empty-block-joined-where-the-lines-read-the-same]
[fixture: attribute-blocks/written-line-tilde-line] [fixture:
attribute-blocks/written-line-tilde-line-closing-remainder] [fixture:
attribute-blocks/empty-block-joined-where-the-tilde-is-not-in-an-attribute-block]
[fixture:
attribute-blocks/written-line-empty-block-tilde-attribute-on-a-semicolon-line]
[fixture:
attribute-blocks/written-line-empty-block-tilde-in-a-string-of-an-attribute]
[fixture:
attribute-blocks/written-line-empty-block-closing-brace-at-the-indentation-of-the-entity]
[fixture:
attribute-blocks/written-line-empty-block-spaces-after-the-brace-dropped]
[fixture: attribute-blocks/written-line-empty-block-tab-after-the-brace-dropped]
[fixture: attribute-blocks/written-line-empty-block-empty-line-dropped]
[fixture:
attribute-blocks/written-line-empty-block-whitespace-only-line-dropped]
[fixture:
attribute-blocks/written-line-empty-block-tilde-whitespace-and-empty-line-dropped]
[fixture:
attribute-blocks/written-line-empty-block-in-subgraph-whitespace-dropped]
[fixture:
attribute-blocks/written-line-empty-block-before-a-kept-direction-line]
[fixture: attribute-blocks/empty-direction-line-header-formatted] [fixture:
attribute-blocks/written-line-empty-block-with-a-name-and-a-class-before-a-kept-direction-line]
[fixture:
attribute-blocks/empty-block-joined-before-a-direction-line-that-moves] [test:
an empty ER attribute block that stays over several lines, whose U+00A0 after
its opening brace is dropped] [test: an empty ER attribute block that stays over
several lines with U+2028 after its opening brace] [test: an empty ER attribute
block that stays over several lines, whose U+00A0 line between its braces is
dropped] [test: an empty ER attribute block that stays over several lines with
U+2029 after its opening brace, after a semicolon that the line rule ignores]
[test: an empty ER attribute block that stays over several lines with U+2028 on
a line between its braces, after a semicolon that the line rule ignores] [test:
an empty ER attribute block that stays over several lines with U+2029 after its
opening brace, after a semicolon that the line rule ignores, and four spaces
before its closing brace] [test: an empty ER attribute block that stays over
several lines with U+2029 after its opening brace, after a semicolon that the
line rule ignores, and a tab before its closing brace] [test: an empty ER
attribute block that stays over several lines with U+2028 after its opening
brace, after a semicolon that the line rule ignores, and U+00A0 before its
closing brace] [test: an empty ER attribute block that stays over several lines
with spaces after its opening brace and an empty line before its closing brace,
after a semicolon that the line rule ignores and U+2028] [test: an empty ER
attribute block that stays over several lines with U+2029 after its opening
brace, after a semicolon that the line rule ignores, in a subgraph] [test: an
empty ER attribute block that stays over several lines with U+2029 after its
opening brace, after a semicolon that the line rule ignores, before a closing
line that a semicolon ends] [test: an empty ER attribute block that stays over
several lines with U+2028 after its opening brace, after a tilde in an attribute
block] [test: an empty ER attribute block that stays over several lines with
U+2029 after its opening brace, after a tilde in an attribute block] [test: an
empty ER attribute block that stays over several lines with U+2028 after its
opening brace, after a tilde in an attribute block, in a subgraph] [fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute] [fixture:
attribute-blocks/written-line-closing-brace-after-two-attributes] [fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-before-a-statement]
[fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-before-an-ignored-semicolon]
[fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-before-an-empty-description]
[fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-before-a-replaced-percent-direction]
[fixture: attribute-blocks/written-line-closing-brace-after-a-directive]
[fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-of-the-opening-line]
[fixture:
attribute-blocks/written-line-closing-brace-after-a-comment-line-and-an-attribute]
[fixture:
attribute-blocks/written-line-closing-brace-after-empty-lines-and-attributes]
[fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-at-the-end]
[test: U+2028 between an attribute and the closing brace of a block on a
number-name line, in an ER diagram] [test: U+2029 between an attribute and the
closing brace of a block on a number-name line, in an ER diagram] [test: U+00A0
between an attribute and the closing brace of a block on a number-name line, in
an ER diagram] [test: U+2028 after the closing brace of a block on a number-name
line, in an ER diagram] [fixture:
attribute-blocks/written-line-block-with-a-kept-attribute] [fixture:
attribute-blocks/block-with-a-kept-attribute-before-a-statement] [fixture:
attribute-blocks/written-line-statement-after-the-closing-brace] [fixture:
attribute-blocks/written-line-statement-after-a-closing-brace-after-an-attribute]
[fixture:
attribute-blocks/written-line-semicolon-in-a-comment-before-the-closing-brace]
[fixture:
attribute-blocks/written-line-percent-direction-after-the-closing-brace]
[fixture: attribute-blocks/written-line-empty-block-before-a-statement]
[fixture:
attribute-blocks/written-line-block-after-a-description-block-before-a-statement]
[fixture:
attribute-blocks/written-line-block-that-opens-on-a-second-written-line]

The statements that start on a line that stays as written are printed together
with those on the later lines that they go on to. A later line inside a block or
a subgraph, or one on which a block or a subgraph opens and none closes, is
printed by it. A `{}` without attributes on one line counts as no block here, so
`} D {} 1b B {` is such a line too. Where another of these later lines stays as
written, as the line of a `}` can, all of these statements stay as written, also
a block among them whose own `}` stands on no such line. So in `1A accDescr {`,
`t`, `} X[";"] {`, `int y`, `} 1b B[";"] {`, `int x`, and `} C[";"]`, the line
of the `}` of `X` stays as written, and `B` stays as written with it.

A line without a `;` that stays as written only for an entity `1` or another
whole number with a character right after it (see
[Statements one per line](#statements-one-per-line)) keeps no block: a block
whose `}` or `end` stands on it is printed as any block, and the statements of
the line stay together on it. So `A {`, a line break, `int x`, a line break, and
`}1b` are printed with `int x` one level deeper and `}1b` at the level of the
entity, and in a subgraph `A` and `1end` are printed one level deeper than its
header.

[fixture:
attribute-blocks/written-line-empty-block-on-the-opening-line-of-the-next-block]
[fixture:
attribute-blocks/written-line-closing-brace-with-semicolon-before-next-block-kept]
[fixture:
attribute-blocks/written-line-closing-brace-on-the-opening-line-of-the-next-block]
[fixture:
attribute-blocks/written-line-block-before-a-statement-on-a-later-written-line]
[fixture:
attribute-blocks/written-line-closing-brace-before-spaced-number-names]
[fixture:
attribute-blocks/written-line-closing-brace-before-a-number-name-and-a-directive]

A block whose `}` stands on a line that stays as written for another reason
stays as written with that line when it holds attributes, also where the line
holds such an entity too: `int a List~int~ b }1c` stays for its `~`, and
`}1b %%{x y` since the directive that is not closed joins the next line to it.
An empty block is printed as above.

[fixture: attribute-blocks/written-line-closing-brace] [fixture:
attribute-blocks/written-line-empty-block-closing-brace-on-a-line-read-by-its-place]
[fixture:
attribute-blocks/written-line-empty-block-spaces-and-empty-line-dropped-on-a-line-read-by-its-place]
[fixture:
attribute-blocks/written-line-closing-brace-after-an-attribute-on-a-kept-line]
[fixture:
attribute-blocks/written-line-closing-brace-after-attributes-with-tildes-kept]
[fixture:
attribute-blocks/written-line-closing-brace-before-a-number-name-and-an-unclosed-directive-kept]
[fixture:
attribute-blocks/written-line-closing-brace-after-tildes-before-a-number-name-kept]
[fixture:
statements-one-per-line/number-name-before-end-with-unclosed-directive-kept]

Apart from the spacing between the parts of an attribute, the attributes of a
block whose `}` stands on such a line and a subgraph whose `end` stands on such
a line are kept as written.

A line that holds a `;` outside closed directives that stays, and that no other
rule keeps as written, is formatted, and so is the line of an `accTitle` or
`accDescr` whose text goes to the `:` and then holds `direction`, where that
line or the line of the text holds a `;` or a `%%`; the statements of such a
line stay together on it, except where it is split at a description block (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)) or at a closing
(see [Statements one per line](#statements-one-per-line)). A line that is split
at a closing is none of these lines, and its blocks are printed as any block. A
block on it is printed as a block. An attribute on the line of its `{` stays
there where that line is one of these lines, after one space, also where the
source has none there, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the inside of
braces on one line. The spaces and tabs after a `{` that ends its line are
dropped. A block that holds attributes and is written on one line stays on one
line, with one space before its `}` (`T {int a}` on such a line is
`T { int a }`), except on a line that holds a `;` outside closed directives that
stays, where its `}` goes to a line of its own unless a statement follows it on
the line or a `;` outside a directive stays after it (see
[Statements one per line](#statements-one-per-line)). The attributes do not stay
on the line of the `{`, though, where printing them there would make a direction
line of that line, which mermaid.js rejects: printing drops a U+2028 or a U+2029
before an attribute where no comment or directive stands in the whitespace
before it, and in the written text that character ends what a direction line can
reach. So `A {`, U+2028, `int id "direction LR;"`, U+2028, and `}` are printed
with the attribute on a line of its own. A U+2028 or a U+2029 that stays before
`direction`, as in the comment of an attribute or beside a directive, keeps the
attributes there.

[fixture: subgraphs/header-description-block-on-a-semicolon-line] [fixture:
statements-one-per-line/semicolon-line-block-kept] [fixture:
statements-one-per-line/semicolon-after-block-closing-before-a-directive-kept]
[fixture:
statements-one-per-line/dropped-style-semicolon-after-a-block-splits-line]
[test: ER: keeps an attribute on the line of its `{` where U+2028 after a
directive stays] [test: ER: keeps an attribute on the line of its `{` where
U+2028 before a directive stays] [test: ER: keeps two attributes on the line of
their `{` where U+2028 before a directive between them stays] [test: ER: puts an
attribute on a line of its own where the line of its `{` would be a direction
line] [test: ER: moves two attributes off the line of their `{` where the second
would make a direction line] [test: ER: keeps an attribute on the line of its
`{` where U+2028 in its comment stops the direction line] [fixture:
attribute-blocks/semicolon-line-spaces-after-brace] [fixture:
attribute-blocks/directive-after-opening-brace] [fixture:
attribute-blocks/block-on-one-line-space-before-the-closing-brace] [fixture:
attribute-blocks/subgraph-header-line-spaces-after-brace] [fixture:
attribute-blocks/written-line-number-name] [fixture:
attribute-blocks/written-line-tilde-line] [fixture:
attribute-blocks/written-line-unclosed-directive] [fixture:
attribute-blocks/written-line-closing-brace] [fixture:
attribute-blocks/semicolon-line] [test: an empty attribute block over several
lines after a comment line after U+2028 inside the name of an ER entity] [test:
an empty attribute block on one line after a comment line after U+2028 inside
the name of an ER entity] [test: an empty attribute block on one line after a
comment line after U+2029 inside the name of an ER entity] [test: an empty
attribute block over several lines after a name in quotes and U+2028] [test: an
empty attribute block over several lines after a name in quotes and U+2029]
[test: an empty attribute block over several lines after a name in quotes and
U+2028 in a subgraph] [test: an empty attribute block with an empty line before
its closing brace after a name in quotes and U+2028] [test: an empty attribute
block with U+2028 after its opening brace after a name in quotes and U+2028]
[test: an empty attribute block on one line after a name in quotes and U+2028]
[test: an empty attribute block over several lines after U+2028 and class]
[test: an empty attribute block over several lines after a semicolon that the
line rule ignores and U+2028] [test: an empty attribute block with U+2028 after
its opening brace after a semicolon that the line rule ignores] [test: an empty
attribute block with U+2028 after its opening brace after the ER entity 1 that
touches a letter] [test: an attribute block over several lines after a name in
quotes and U+2028] [test: U+2028 and an attribute block after a name in quotes]
[test: an attribute block over several lines after U+2028 and class] [test: an
attribute block over several lines after a semicolon that the line rule ignores
and U+2028] [test: an attribute block over several lines after the ER entity 1
that touches a letter and U+2028 after its opening brace] [test: an attribute
block of an entity after the end of an ER subgraph and U+2028, and a comment
line after U+2028 after its closing brace] [test: an empty attribute block of an
entity after the end of an ER subgraph and U+2028, and a comment line after
U+2028 after its closing brace] [test: an attribute block of an entity after the
end of an ER subgraph and U+2028, and a comment line after U+2028 at the end of
the text] [test: an attribute block of an entity after the end of an ER subgraph
and U+2029, and a comment line after U+2029 after its closing brace] [fixture:
attribute-blocks/written-line-closing-line-kinds] [fixture:
attribute-blocks/written-line-unclosed-directive-semicolon] [test: an empty
attribute block over several lines before a name that is a no-break space and a
comment line] [test: an attribute block over several lines before a name that is
a no-break space and a comment line] [test: an attribute block over several
lines of an entity after a statement, before a name that is a no-break space and
a comment line]

A block without attributes that holds only directives on the line of its braces
keeps them there, with no space inside the braces, as a description block on one
line that holds only directives has none: `A { %%{init: {}}%% }` is printed
`A {%%{init: {}}%%}`, also where the `}` stands on a later line with only empty
lines between (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)),
except where that would make a `~` word run on (see
[Multi-line statements](#multi-line-statements)). A block that holds a comment
line or a directive on a line of its own is printed as a block.

[fixture: attribute-blocks/empty-with-directive-kept] [fixture:
attribute-blocks/empty-with-comment-line-over-lines] [fixture:
attribute-blocks/empty-with-directive-line-over-lines]

The text that mermaid.js does not read, two backquotes with nothing between
them, is an item of the block where it lies between two attributes, before the
first, after the last, or alone: it stands on a line of its own, as written. A
run of such text with only whitespace between the units is one item. Each line
of such a run stands at the depth of the block, the spaces and tabs at the end
of a line are dropped, and empty lines that follow one another are one, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for the lines
inside a block. The blanks of a line that starts or ends inside a directive are
part of that and stay as written, and so do the blanks after a `%%` with nothing
else: `%%` with a space after it is a comment, and `%%` alone is not.

[fixture: attribute-blocks/ignored-text-own-line] [fixture:
attribute-blocks/ignored-text-run-kept] [fixture:
attribute-blocks/ignored-text-run-lines] [fixture:
attribute-blocks/ignored-text-run-with-comment] [fixture:
attribute-blocks/ignored-text-run-with-comment-blanks-dropped] [fixture:
attribute-blocks/ignored-text-run-with-directive] [fixture:
attribute-blocks/ignored-text-run-blank-lines] [corpus fixture:
er/gram-empty-backquotes-between-attributes] [corpus fixture:
er/gram-empty-backquotes-twice]

A directive on the line of the `}`, before it, goes to a line of its own inside
the block, and the `}` to the line after it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this, as
Prettier prints a comment before a closing `}` on a line of its own inside the
block. A directive after the `}` that ends its line has one space before it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says.

[fixture: attribute-blocks/directive-before-closing-brace-own-line] [fixture:
attribute-blocks/directive-after-closing-brace-kept]

Comment lines and empty lines in a block are handled as in any block (see
[Comments](#comments) and [Blank lines](#blank-lines)).

[fixture: attribute-blocks/comment-lines-and-blank-lines]

Input
([attribute-blocks/split-input.mmd](../tests/fixtures/er/attribute-blocks/split-input.mmd)):

```mmd
erDiagram
CAR{
string registrationNumber PK
        string make
}
PERSON { string firstName string lastName }
HOUSE {string address
int number}
```

Output
([attribute-blocks/split-output.mmd](../tests/fixtures/er/attribute-blocks/split-output.mmd)):

```mmd
erDiagram
  CAR {
    string registrationNumber PK
    string make
  }
  PERSON {
    string firstName
    string lastName
  }
  HOUSE {
    string address
    int number
  }
```

Input
([attribute-blocks/ignored-text-own-line-input.mmd](../tests/fixtures/er/attribute-blocks/ignored-text-own-line-input.mmd)):

```mmd
erDiagram
A { int a `` string b }
B {
``
}
C {
`` int c
}
D {
int d ``
}
```

Output
([attribute-blocks/ignored-text-own-line-output.mmd](../tests/fixtures/er/attribute-blocks/ignored-text-own-line-output.mmd)):

```mmd
erDiagram
  A {
    int a
    ``
    string b
  }
  B {
    ``
  }
  C {
    ``
    int c
  }
  D {
    int d
    ``
  }
```

Input
([attribute-blocks/directive-before-closing-brace-own-line-input.mmd](../tests/fixtures/er/attribute-blocks/directive-before-closing-brace-own-line-input.mmd)):

```mmd
erDiagram
A {
int a
%%{init: {}}%% }
```

Output
([attribute-blocks/directive-before-closing-brace-own-line-output.mmd](../tests/fixtures/er/attribute-blocks/directive-before-closing-brace-own-line-output.mmd)):

```mmd
erDiagram
  A {
    int a
    %%{init: {}}%%
  }
```

### Attribute spacing

An attribute is printed on one line: its type, its name, its keys, and its
comment, with one space between them, and a run of spaces or tabs between two
parts becomes one space.

[fixture: attribute-spacing/parts-collapsed]

The parts are not aligned in columns: aligning would change every line of a
block when one attribute changes, the width of a name cannot be counted in
characters, and the examples in the documentation of mermaid.js are not aligned
either. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one
space for spaces and tabs between the parts of an attribute as values that
follow one another, as Prettier prints CSS `margin: 1px    2px;` as
`margin: 1px 2px;`. The `?` of an optional type is a mark that modifies the
type, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no
space between them for spaces and tabs, as Prettier prints `i ++` as `i++`: it
touches the type, however it was written.

[fixture: attribute-spacing/optional-touching] [fixture:
attribute-spacing/optional-touching-tab]

The keys are separated by a `,` followed by one space, with no space before it,
as Prettier prints a comma where mermaid.js reads the list the same
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs), and keep the case in which they are written, because changing it changes
the drawing (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)).

[fixture: attribute-spacing/keys-comma-space] [fixture:
attribute-spacing/keys-case-kept]

A comment stands after one space, also where it was written touching its name or
its keys: the comment is a value that follows the name or the keys, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between values that follow one another, as Prettier prints the
CSS `margin: 1px    2px;` as `margin: 1px 2px;`.

[fixture: attribute-spacing/comment-one-space]

The text of a type is kept as written because trimming its inner padding changes
the drawing in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
except that a run of spaces and tabs inside a tilde word or a backquoted word of
the type is printed as one space:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between two words of a text that is drawn the same with a run between them (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A name stays as written, also in backquotes, and the text of a comment stays as
written. A name in backquotes is drawn with the run inside it, so one space in
place of the run draws another figure in the versions that count that read the
name (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: attribute-spacing/tilde-word-runs-collapsed] [fixture:
attribute-spacing/backquoted-word-runs-collapsed] [fixture:
attribute-spacing/backquoted-name-runs-kept]

An attribute written over several lines is printed on one, since the attribute
block is read without regard to line breaks.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces, tabs, and line breaks between its type, its name, its keys, and its
comment, as between values that follow one another, also where a line break was
written: Prettier prints `margin: 1px`, a line break, and `2px;` in CSS as
`margin: 1px 2px;`.

[fixture: attribute-spacing/over-lines-joined] [corpus fixture:
er/gram-attribute-split-lines] [corpus fixture: er/gram-name-then-key-next-line]

An attribute with a comment line, or a directive that starts a line, between its
parts keeps its line breaks; a line break after a directive that ends a line is
joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
except where a `~` word would run on over it (see
[Multi-line statements](#multi-line-statements)). Later structural parts and
standalone trivia stand one level inside the attribute, also in a subgraph;
type, name and quoted-comment interiors stay as written.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for the column of the later parts. The line breaks next to the comment
line or the directive stay, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a gap of a kind that Prettier does not have the form that the other diagram
types print for it: [sequence](./sequence.md#multi-line-statements) keeps such
line breaks.

[fixture: attribute-spacing/comment-line-inside-kept] [fixture:
attribute-spacing/comment-and-empty-line-kept] [fixture:
attribute-spacing/directive-inside-kept] [fixture:
attribute-spacing/comment-continuation-with-multiline-value] [fixture:
attribute-spacing/directive-continuation-tabs]

An attribute with a comment line after a U+2028 or a U+2029 that its type or its
name holds keeps its line breaks in the same way, with its later parts one level
inside it. mermaid.js reads the character as a part of the type or of the name
and removes the comment line, so no line break can stand for the character, and
the whitespace after the comment line is the space between two parts. An
attribute after such a comment line stands on a line of its own, as any
attribute does. An attribute that keeps the character outside its type and its
name stays as written whole (see below).

[test:
er/attribute-spacing/comment-region-after-a-type-that-holds-the-separator]
[test:
er/attribute-spacing/comment-region-after-a-name-that-holds-the-separator]
[test:
er/attribute-blocks/comment-region-between-attributes-after-a-name-that-holds-the-separator]
[test: a comment line after U+2029 between the type and the name of an
attribute] [test: two comment lines after U+2028 between the type and the name
of an attribute in a subgraph] [test: a comment line after U+2028 between the
type and the name of an attribute before a key and a comment on lines of their
own] [test: a comment line after a space after U+2028 between the type and the
name of an attribute] [test: a comment line after U+2028 between the name and
the comment of an attribute] [test: an empty line after a comment line after
U+2028 between the type and the name of an attribute, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 between the type and the name of an attribute, and the rest of the
statement on the next line] [test: an empty line after a comment line after
U+2028 between the name and the key of an attribute, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 between the name and the key of an attribute, and the rest of the
statement on the next line] [test: a comment line after U+2028 between the key
and the comment of an attribute in a diagram whose separators all stay]

A `;` outside closed directives that stays keeps the statements of its line
together, except where the line is split at a description block (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)) or at a closing,
but it does not keep the indentation of a continuation: the continuation of an
attribute that holds a `;` in a string is aligned as any other.

[fixture: attribute-spacing/semicolon-continuation-aligned]

Comment regions that join physical lines retain their original layout where the
U+2028 or U+2029 stays and no name or value holds it. A comment region after
U+2028 or U+2029 makes mermaid.js read the lines around it as one, and the
formatter then keeps the whitespace and the line breaks of such a line as
written, from the start of its first statement to its end, apart from the block
of an entity, the gap before its `{`, and the styles that are spaced as said
below (see [Multi-line statements](#multi-line-statements) and
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A directive on such a line stays where it is written, with its whitespace, but
for one beside a `,` between two styles, as said below. The quotes of a name and
of a label stay as written, where a plain line prints them without when the text
is one plain word, and the quotes of an alias stay, as they do on a plain line.
The cardinalities and the line of a relationship are printed as symbols, as on a
plain line, with the whitespace between them as written:
`A only one to zero or more B` is printed `A || -- o{ B`. The colors of a style
or a class definition on such a line are printed as under [Colors](#colors): a
color is in lower case where a `,` follows it, or the text of the style ends
after it, with no other characters between than those that mermaid.js trims from
a style, also where a comment line stands between them. A color stays as written
where other characters follow it, also after a comment line: where more text of
the style follows the color, the U+2028 or U+2029 that the text of the style
keeps after the color makes it a word that the character touches (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
In a `classDef` or `style` statement on such a line, what stands before the
first U+2028 or U+2029 outside comments and directives after its styles start is
spaced as on any other line: the colon, a run between two words of a style, and
the `,` between two styles are those of
[Styles and classes](#styles-and-classes), so `style A border:1px  solid`,
U+2028, and `%% c` are printed with `style A border: 1px solid` before the
character, and a directive beside such a `,` is printed as on any other line.
Where a comment line stands between two parts of the statement, as after a `,`,
the statement is otherwise printed as written, and a `,` with a directive beside
it keeps the whitespace around it. As on any other line, a statement stays as
written where the lines up to the character, joined, would make a direction
line, which mermaid.js reads instead of the statement. The whitespace after the
character stays as written. In that example the character stays, since
mermaid.js reads the line after the comment line as more of the style: where
`%% c`, a line break, and `A` follow the character, 11.7.0, 11.17.2, 12.0.0, and
12.3.0 draw another figure with a line break in its place, and reject the text
with a space, as the `%%` then starts no line (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the text reads the same with a line break, the character is printed as one
(see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)),
and the statement is printed as one written so: in `style A fill : #F00,`, a
space, U+2028, `%% c`, a line break, and `stroke:#ABC`, the spaces beside the
colon of `fill` stay. No space is added between a `:` and the character. A
statement that holds a `;` that stays, a comment between two of those styles, a
directive inside one of them, or a directive there between the `,` that starts a
style and its `:`, with only spaces and tabs around it, keeps its styles as
written. A line break after a `,` then keeps the whitespace before it, without
which mermaid.js rejects the text.

[test: the U+2028 after a style on a line that a comment line joins, with the
words of the style spaced] [test: the U+2029 after a style of a class definition
on a line that a comment line joins, with the words of the style spaced] [test:
a run of spaces before the U+2028 on such a line as one space, as the runs after
the keyword and the name] [test: a run of spaces after a comma in a style on a
line that a comment line after U+2028 joins is printed as one space] [test: a
colon that touches the U+2028 on such a line without a space] [test: one space
after a colon that spaces part from the U+2028 on such a line] [test: a
directive between two styles on such a line, with the styles spaced] [test: a
no-break space beside a comma between two styles on such a line is left out as
on any line] [test: a line break before a comma between two styles on such a
line is left out as on any line] [test: a directive before a comma between two
styles on such a line is printed as on any line] [test: a U+2028 in a directive
before a comma is none of the text of the styles] [test: a no-break space beside
a comma in a statement that a comment line cuts is left out] [test: a directive
beside a comma in a statement that a comment line cuts stays with its
whitespace] [test: a line break beside a comma stays where joining the lines
would make a direction line] [test: the same for a class definition, where
joining the lines would make a direction line] [test: a separator printed as a
line break before a comment line leaves the styles as with that line break]
[test: a style that holds a directive on such a line as written] [test: the
styles of such a line with a directive between a comma and a colon as written]
[test: a comment line after U+2028 between the key and the comment of an
attribute in a diagram whose separators all stay] [test: ER the quotes of the
names of a relationship on a line that a comment line after U+2028 joins] [test:
ER the quotes of the label of a relationship on a line that a comment line after
U+2028 joins] [test: ER the quotes of the alias of an entity on a line that a
comment line after U+2028 joins] [test: ER the quotes of an entity name on a
line that a comment line after U+2029 joins] [test: ER the words of a
relationship on a line that a comment line after U+2028 joins are printed as
symbols] [test: ER a directive on a line that a comment line after U+2028 joins
stays where it is written] [test: a color before a comma in a style on a line
that a comment line after U+2028 joins with the next line] [test: a color before
a comma in a class definition on a line that a comment line after U+2029 joins
with the next line] [test: the last color of a style that the line after a
comment line after U+2028 goes on with] [test: a color before a comma that
follows it after whitespace in a style on a line that a comment line after
U+2028 joins with the next line] [test: a color before a comment line after
U+2028 and a comma at the start of the next line in a style] [test: a color
before a comment line after U+2028 and a comma on the next line, and the last
color of that line at the end of the text, in a style] [test: the last color of
a style before a comment line after U+2028 at the end of the text, with the
U+2028 dropped] [test: a color before the semicolon that the line rule ignores
in a class definition that whitespace and a comment line break] [test: a color
before the semicolon that the line rule ignores on the line after a comment line
after U+2028 in a class definition] [test: whitespace between the statements of
a line that a comment line after U+2028 joins with the next line] [test: a color
before a semicolon that the line rule ignores on the line after a comment line
after U+2028 in a style, where a comma starts the line] [test: a color that
characters follow after whitespace after a comment line after U+2028 in a style]
[test: a color that characters follow after whitespace in a style on a line that
a comment line after U+2028 joins with the next line] [test: the last color of
the last line of a style that a comment line after U+2028 cuts, where a
statement follows it] [test: a color before a semicolon after whitespace in a
style statement that a comment line after U+2028 cuts] [test: a color before a
semicolon followed by a second semicolon in a style statement that a comment
line after U+2028 cuts] [test: a color before a semicolon followed by a space
and a second semicolon in a style statement that a comment line after U+2028
cuts] [test: a color before a semicolon that touches it in a style statement
that a comment line after U+2028 cuts] [test: no whitespace between the last
color and the semicolon that the line rule ignores, before a comment line after
U+2028, in a style: the color stays as written] [test: no whitespace between the
last color and the semicolon that the line rule ignores, before a comment line
after U+2028, in a class definition: the color stays as written] [test: a space
between the last color and the semicolon that the line rule ignores, before a
comment line after U+2028, in a style: the color stays as written] [test: a
space between the last color and the semicolon that the line rule ignores,
before a comment line after U+2028, in a class definition: the color stays as
written] [test: two spaces between the last color and the semicolon that the
line rule ignores, before a comment line after U+2028, in a style: the color
stays as written] [test: two spaces between the last color and the semicolon
that the line rule ignores, before a comment line after U+2028, in a class
definition: the color stays as written] [test: a tab between the last color and
the semicolon that the line rule ignores, before a comment line after U+2028, in
a style: the color stays as written] [test: a tab between the last color and the
semicolon that the line rule ignores, before a comment line after U+2028, in a
class definition: the color stays as written] [test: a vertical tab between the
last color and the semicolon that the line rule ignores, before a comment line
after U+2028, in a style: the color stays as written] [test: a vertical tab
between the last color and the semicolon that the line rule ignores, before a
comment line after U+2028, in a class definition: the color stays as written]
[test: a form feed between the last color and the semicolon that the line rule
ignores, before a comment line after U+2028, in a style: the color stays as
written] [test: a form feed between the last color and the semicolon that the
line rule ignores, before a comment line after U+2028, in a class definition:
the color stays as written] [test: a no-break space between the last color and
the semicolon that the line rule ignores, before a comment line after U+2028, in
a style: the color stays as written] [test: a no-break space between the last
color and the semicolon that the line rule ignores, before a comment line after
U+2028, in a class definition: the color stays as written] [test: U+2003 between
the last color and the semicolon that the line rule ignores, before a comment
line after U+2028, in a style: the color stays as written] [test: U+2003 between
the last color and the semicolon that the line rule ignores, before a comment
line after U+2028, in a class definition: the color stays as written] [test:
U+3000 between the last color and the semicolon that the line rule ignores,
before a comment line after U+2028, in a style: the color stays as written]
[test: U+3000 between the last color and the semicolon that the line rule
ignores, before a comment line after U+2028, in a class definition: the color
stays as written] [test: a color before a comma in a class definition that a
comment line after U+2028 joins is printed in lower case] [test: a color before
a comma after a space in a class definition that a comment line after U+2028
joins is printed in lower case] [test: a color before a comma after a tab in a
class definition that a comment line after U+2028 joins is printed in lower
case] [test: the last color of a class definition before a comment line after
U+2028 stays as written] [test: a semicolon that touches the last color of a
class definition before a comment line after U+2028: the color stays as written]
[test: two semicolons that touch the last color of a class definition before a
comment line after U+2028: the color stays as written] [test: a color before a
comma and a semicolon that touches the last color in a class definition before a
comment line after U+2028] [test: the last color of the last line of a class
definition that a comment line after U+2028 cuts, where a statement follows it,
is printed in lower case] [test: a color before a comma on the first line of a
class definition that a comment line after U+2028 cuts is printed in lower case]
[test: a comment beside a separator: a class definition that stays keeps the run
after its comma, of an er diagram] [test: the styles of such a line with a
comment line after a comma as written] [test: the styles of such a line of a
class definition with a comment line after a comma as written] [test: the styles
of such a line with a directive line after a comma spaced, with the whitespace
before the line break] [test: a directive line before a direction value leaves
the styles of such a line spaced]

A directive between the parts of an attribute is placed as under
[Directives](./flowchart.md#directives): mermaid.js removes a directive before
it reads the text, so the gap is printed as without the directive and the
directive has a space on each side where that rule has a space
(`int a %%{init: {}}%%PK` is printed `int a %%{init: {}}%% PK`, and
`int%%{init: {}}%% b` is printed `int %%{init: {}}%% b`). A directive on a line
of its own between two attributes stays between them. A closed directive between
two attributes written on the same line stands on a line of its own, as one
between two statements does (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture: attribute-spacing/directive-between-attributes-on-a-line] [fixture:
attribute-spacing/directive-inside-kept] [fixture:
attribute-spacing/directive-and-line-break-kept]

Input
([attribute-spacing/keys-comma-space-input.mmd](../tests/fixtures/er/attribute-spacing/keys-comma-space-input.mmd)):

```mmd
erDiagram
A {
int a PK,FK
int b PK , FK
int c UK  ,  PK  ,  FK
}
```

Output
([attribute-spacing/keys-comma-space-output.mmd](../tests/fixtures/er/attribute-spacing/keys-comma-space-output.mmd)):

```mmd
erDiagram
  A {
    int a PK, FK
    int b PK, FK
    int c UK, PK, FK
  }
```

Input
([attribute-spacing/optional-touching-input.mmd](../tests/fixtures/er/attribute-spacing/optional-touching-input.mmd)):

```mmd
erDiagram
A {
string? a
string  ?  b
`x` ? c
List~int~ ? d
}
```

Output
([attribute-spacing/optional-touching-output.mmd](../tests/fixtures/er/attribute-spacing/optional-touching-output.mmd)):

```mmd
erDiagram
  A {
    string? a
    string? b
    `x`? c
    List~int~? d
  }
```

Input
([attribute-spacing/over-lines-joined-input.mmd](../tests/fixtures/er/attribute-spacing/over-lines-joined-input.mmd)):

```mmd
erDiagram
A {
int
  a
int b
  PK
int c PK ,
 FK
int d
"comment"
}
```

Output
([attribute-spacing/over-lines-joined-output.mmd](../tests/fixtures/er/attribute-spacing/over-lines-joined-output.mmd)):

```mmd
erDiagram
  A {
    int a
    int b PK
    int c PK, FK
    int d "comment"
  }
```

### Statements one per line

Nothing separates two statements of an ER diagram, and mermaid.js reads
statements that follow one another on a line. A line of two statements is hard
to read, and [flowchart](./flowchart.md#statements-one-per-line),
[sequence](./sequence.md#statements-one-per-line), and
[state](./state.md#statements-one-per-line) diagrams print one statement on a
line too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. Each statement is printed on a line of its own: `A B` is the entities
A and B, a relationship stands on one line and the entity after its role on the
next, and a statement that follows the `}` of an attribute block, the `end` of a
subgraph, or the header stands on the line after it.

[fixture: statements-one-per-line/entities] [fixture:
statements-one-per-line/relationships] [fixture:
statements-one-per-line/role-then-entity] [fixture:
statements-one-per-line/subgraph-end-then-entity] [fixture:
statements-one-per-line/class-and-accessibility] [fixture:
statements-one-per-line/header-line] [fixture:
statements-one-per-line/header-line-spaces] [corpus fixture:
er/gram-two-relationships-one-line] [corpus fixture: er/lex-role-then-name]

An empty description block, which changes nothing, is a statement of its own
wherever a statement starts, and is printed on a line of its own.

[fixture: statements-one-per-line/empty-description-blocks] [corpus fixture:
er/gram-empty-description-block-between-names]

A closed directive between two statements on one line stands on a line of its
own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).

[fixture: statements-one-per-line/directive-after-statement]

An `end` that closes a subgraph, followed by a `;` that the line rule ignores
and that is the only `;` of its line, loses the `;` and goes to a line of its
own where only whitespace other than U+2028 and U+2029 follows the `;` on the
line, also in upper case: `"style:#x" end;` is printed `"style:#x"` and, on the
next line, `end`. Every version that counts draws both texts the same. On a line
that stays as written, the `;` and the `end` stay. Whitespace that is no space
or tab, such as a no-break space, stays after the `end`. An ignored `;` between
`class` or `subgraph` and its first name keeps the complete gap as written:
`class;-A a`, `subgraph;-x`, and `subgraph;é` keep their contacts after the `;`
is removed by the line rule. This also applies when U+2028 or U+2029 precedes
the subgraph name. mermaid.js removes the `;` before it reads the text, so the
keyword and the name touch there, and the text with a space between them is
rejected or drawn differently by some versions that count (see
[Whitespace between tokens](#whitespace-between-tokens) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: an end; on a line of its own in a subgraph of an ER diagram] [fixture:
statements-one-per-line/closing-end-ignored-semicolon-dropped] [fixture:
statements-one-per-line/closing-uppercase-end-ignored-semicolon-dropped]
[fixture: statements-one-per-line/number-name-before-end-with-semicolon-kept]
[fixture: statements-one-per-line/class-ignored-semicolon-before-dash-kept]
[fixture: statements-one-per-line/subgraph-ignored-semicolon-before-dash-kept]
[fixture:
statements-one-per-line/subgraph-ignored-semicolon-before-non-ascii-kept] [test:
er/statements-one-per-line/R44-er-subgraph-LS-c-before] [test:
er/statements-one-per-line/R44-er-subgraph-PS-c-before] [fixture:
statements-one-per-line/closing-end-ignored-semicolon-before-a-directive-kept]
[fixture:
statements-one-per-line/closing-end-ignored-semicolon-before-a-statement-kept]
[fixture:
statements-one-per-line/closing-end-ignored-semicolon-before-blanks-dropped]
[test: a dropped semicolon after the end of an ER subgraph that U+00A0 follows]
[test: a dropped semicolon after the end of an ER subgraph that U+3000 follows]
[test: a dropped semicolon after the end of an ER subgraph that U+FEFF follows]
[test: a dropped semicolon after the end of an ER subgraph that a form feed
follows] [test: a dropped semicolon after the end of an ER subgraph with U+00A0
on both sides] [test: a dropped semicolon after the end of an ER subgraph that
U+00A0 follows, after a closing brace that moves] [test: a kept semicolon after
the end of an ER subgraph that U+00A0 and U+2028 follow] [test: a kept semicolon
after the end of an ER subgraph that U+2028 follows] [test: a kept semicolon
after the end of an ER subgraph that U+2029 follows]

Some cases keep their statements on one line. The entity `1` stays as it is
where an ASCII letter or digit, `_`, or a quote follows it right after, or the
`end` of its subgraph does, with no whitespace between them or with only
directives: `1a` is the entities `1` and `a`, while `1` and a letter on two
lines, or with whitespace between them, are the cardinality `only-one` and a
name (diagrams/er.md, The cardinalities, numbers, and relationship lines, rule
11). An entity named by another whole number stays on its line with a character
that continues a name right after it (a letter, `_`, `-`, `*`, or a character
outside ASCII): `2a` is the entities `2` and `a` to the pinned version, and one
name to some versions that count, which draw the two lines differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Directives between the number and that character change nothing, since
mermaid.js removes the directives before it reads the text. Any other number
that a statement follows right after, such as the `2.5` of `2.5x`, the `12` of
`12"x"`, or the `1` of `1é`, is split from that statement. The line of such a
kept entity is printed as written, but that a run of spaces and tabs between two
of its units is one space, which draws the same, as Prettier prints one space
between two words ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)):
`1a`, three spaces, and `B` are printed `1a B`. The cardinalities and the line
of a relationship on it are printed as symbols (see
[Relationship spacing](#relationship-spacing)). A run stays as written between
two words that stand side by side in a keyword of several words, since with one
space mermaid.js reads the keyword (diagrams/er.md, Keywords and what follows
them): `1a zero  or  more` names the entities `zero`, `or`, and `more`, and
`zero or more` is a cardinality. The words are the ones that mermaid.js reads
without directives, and the second one also counts where it only starts a word,
as in `more-x`, since a keyword ends there too. A run beside a word that is
printed as a relationship symbol is one space. The runs also stay on a line that
is kept for another reason too, such as a line that holds a `;`, an attribute
block line that a `~` keeps, a line that a comment line after U+2028 or U+2029
joins, a line with a directive that is not closed, or the names of a `class`
statement whose gaps stay. They stay too in a subgraph whose `end` line is kept
for one of these reasons. A `;` that is dropped is none of them:
`"style:#x" end;` keeps no run of its subgraph. A block or a subgraph that
closes on a line that only such entities keep is printed as any other, with the
statements of that line together on it and a run of whitespace between them as
one space, so `}   1b   C` is printed `} 1b C` (see
[Attribute blocks](#attribute-blocks)). Where something else keeps the line too,
such as a `;` or a directive that is not closed, the block or the subgraph stays
as written with it, the subgraph from its header to its `end`, without the
indentation of a level for its lines.

[fixture: statements-one-per-line/number-name-spaces-kept-line] [fixture:
statements-one-per-line/number-name-spaces-kept-subgraph] [fixture:
statements-one-per-line/number-name-spaces-kept-before-keyword] [fixture:
statements-one-per-line/number-name-spaces-kept-on-a-line-kept-otherwise]
[fixture: statements-one-per-line/number-name-spaces-collapsed-before-a-symbol]
[fixture:
statements-one-per-line/number-name-spaces-kept-in-subgraph-with-semicolon]
[fixture:
statements-one-per-line/number-name-spaces-kept-in-subgraph-with-tilde-end]
[fixture:
statements-one-per-line/number-name-closing-with-unclosed-directive-kept]
[fixture:
statements-one-per-line/number-name-spaces-in-subgraph-with-dropped-semicolon-end]
[fixture:
statements-one-per-line/number-name-spaces-kept-in-subgraph-with-number-name-semicolon-end]
[test: the runs on a number-name line in a subgraph whose `end` line starts a
statement with U+00A0, in an ER diagram] [fixture:
statements-one-per-line/number-name-before-end-with-semicolon-kept] [test: the
runs on a number-name line that a comment region after U+2028 joins, in an ER
diagram] [test: the runs on a number-name line after a comment region that joins
it, in an ER diagram] [test: the runs before the names of a `class` statement
after U+00A0 on a number-name line, in an ER diagram] [test: a directive in the
gap before a name of a `class` statement after U+00A0 on a number-name line, in
an ER diagram] [test: the runs on a number-name line in a subgraph whose `end`
line stays for U+2028, in an ER diagram]

[fixture: statements-one-per-line/number-name-then-name-kept] [fixture:
statements-one-per-line/number-name-one-digit-kept] [fixture:
statements-one-per-line/number-name-two-digits-kept] [fixture:
statements-one-per-line/number-name-other-digit-then-relationship-kept]
[fixture: statements-one-per-line/number-name-before-uppercase] [fixture:
statements-one-per-line/number-name-before-non-ascii] [fixture:
statements-one-per-line/number-name-in-subgraph-kept] [fixture:
statements-one-per-line/number-name-before-end-kept] [fixture:
statements-one-per-line/number-name-closing-subgraph-spaces-collapsed] [fixture:
statements-one-per-line/number-name-before-directive-kept] [fixture:
statements-one-per-line/number-name-then-name-split] [fixture:
statements-one-per-line/number-name-one-before-non-ascii-split] [corpus fixture:
er/lex-name-number-then-letter] [corpus fixture:
er/lex-name-number2-then-letter]

A `subgraph` keyword with a character outside ASCII, or a whitespace character
that is no space or tab (a U+2028, a U+2029, a U+00A0, a U+3000, and the others;
diagrams/er.md, Whitespace), between it and its name stays as written, and so
does the statement after an `end` that such a character follows, which stays on
the line of the `end` with the gap as written: `endé` is the keyword `end` and
the entity `é` to the pinned version, and one name to some versions that count
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A whitespace character of that kind that ends the line of an `end` stays exactly
once, also before a comment or directive and before a blank line and another
statement, for the same reason (see
[ER lines that the place or the whitespace decides](./compatibility.md#er-lines-that-the-place-or-the-whitespace-decides)).

[test: er/statements-one-per-line/R63-er-ascii-after-LS-e] [test:
er/statements-one-per-line/R44-er-after-separator-LS-e] [test:
er/statements-one-per-line/R44-er-after-separator-PS-e] [test:
er/statements-one-per-line/R74-er-LS-g-comment] [test:
er/statements-one-per-line/R74-er-LS-g-directive] [test:
er/statements-one-per-line/R74-er-PS-g-comment] [test:
er/statements-one-per-line/R74-er-PS-g-directive] [test: U+00A0 in place of the
separator: er/statements-one-per-line/R63-er-ascii-after-LS-e] [test: U+3000 in
place of the separator: er/statements-one-per-line/R63-er-ascii-after-LS-e]
[test: U+00A0 in place of the separator:
er/statements-one-per-line/R44-er-after-separator-LS-e] [test: U+3000 in place
of the separator: er/statements-one-per-line/R44-er-after-separator-LS-e] [test:
U+00A0 in place of the separator:
er/statements-one-per-line/R74-er-LS-g-directive] [test: U+3000 in place of the
separator: er/statements-one-per-line/R74-er-LS-g-directive]

A statement that starts with such a character also stays with its following
statements when some versions that count read the text from the end of the
whitespace as a `class` statement or, after a U+2028 or a U+2029, as a direction
line: putting the second name of the `class` statement on a line of its own is
rejected by some of the versions that count, and putting the statement after the
value of the direction line on a line of its own is drawn differently by some of
them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`class A a` goes on over the line there, with two names after the keyword. The
whitespace before either name can continue across line feeds when it starts with
another whitespace character. In that case, both gaps stay as written, including
comment lines, directives and blank lines, through the second name: removing the
space before the line feed is rejected by some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A line feed directly after the keyword or first name does not continue the class
statement.

[test: er/statements-one-per-line/R45-er-class-LS-d] [test:
er/statements-one-per-line/R45-er-class-LS-e] [test:
er/statements-one-per-line/R45-er-class-PS-d] [test:
er/statements-one-per-line/R45-er-class-PS-e] [test:
er/statements-one-per-line/R45-er-second-name-LS-d] [test:
er/statements-one-per-line/R45-er-second-name-LS-e] [test:
er/statements-one-per-line/R45-er-nonascii-name-LS-d] [test:
er/statements-one-per-line/R45-er-nonascii-name-LS-e] [test:
er/statements-one-per-line/R45-er-second-name-PS-d] [test:
er/statements-one-per-line/R45-er-second-name-PS-e] [test:
er/statements-one-per-line/R45-er-nonascii-name-PS-d] [test:
er/statements-one-per-line/R45-er-nonascii-name-PS-e] [test:
er/statements-one-per-line/class-names-after-directive-ls] [test:
er/statements-one-per-line/class-second-name-after-directive-ps]

`A direction LR` and `A B direction LR` are a direction line there, which takes
the statements before `direction` too, and so are `direction LR B` and
`direction` with its value on the next line when a statement follows the value,
which stays on the line of the value. A statement that starts so with another
word (`classes`, `directionX`, a name), `class` with one name, and `direction`
with its value alone are split from the statement after them. A name in quotes
that follows such an `end` keeps its quotes, since some of the versions that
count draw the name without its quotes differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Directives between the keyword and what follows it change none of this, since
mermaid.js removes the directives before it reads the text, whether they stand
before the U+2028 or U+2029 or touch the character outside ASCII.

[fixture: statements-one-per-line/end-then-name-outside-ascii-kept] [fixture:
statements-one-per-line/subgraph-then-name-outside-ascii-kept] [fixture:
statements-one-per-line/end-directive-then-name-outside-ascii-kept] [fixture:
statements-one-per-line/subgraph-directive-then-name-outside-ascii-kept] [corpus
fixture: er/lex-keyword-end-then-e-acute] [corpus fixture:
er/lex-keyword-subgraph-then-e-acute] [corpus fixture:
er/db-subgraph-direction-after-nested-end-line-separator] [test: U+2028 between
the end of an ER subgraph and the next entity] [test: a directive between the
end of an ER subgraph and a U+2028] [test: a directive between the end of an ER
subgraph and a U+2029 and a name in quotes] [test: a directive between the
keyword of an ER subgraph and a U+2028] [test: a directive between an ER number
name and a U+2028] [test: a line of two ER statements that starts with U+2028]
[test: a line that starts with U+2029 and class, and two more statements] [test:
a line that starts with U+2028 and direction, and two more statements] [test: a
statement with U+2028 and class after a space, and two more statements] [test: a
line that starts with U+2028 and a name, and one more statement] [test: a line
that starts with U+2028 and a word that starts like class] [test: a line that
starts with U+2028 and a word that starts like direction] [test: a line that
starts with U+2028, a name, and a direction line] [test: a line that starts with
U+2029, two names, and a direction line] [test: a line that starts with U+2028,
a relationship, and a direction line] [test: a direction line after a name and a
name that starts with U+2028] [test: a line that starts with U+2028 and
direction, and a value on the next line that a statement follows] [test: a line
that starts with U+2028, a name, and a direction line with a directive before
its value] [test: a line that starts with U+2028, a name, and a direction line
in upper case] [test: a line that starts with U+2028, class and a character
outside ASCII, and one more statement] [test: a line that starts with U+2028 and
CLASS in upper case, and two more statements] [test: a line in an ER subgraph
that starts with U+2028, a name, and a direction line] [test: a line that starts
with U+2028 and direction, and its value alone] [test: a line that starts with
U+2028 and a name that ends with direction, and its value alone] [test: a line
that starts with U+2028 and direction, and a value glued to a letter] [test: a
line that starts with U+2028 and direction, and a relationship that starts with
its value] [test: a line that starts with U+2028, a name, and direction without
a direction] [test: a line that starts with U+2028, a name, a second U+2028, and
a direction line] [test: a line that starts with U+2028 and direction, its
value, and a statement on the next line] [test: a line that starts with U+2028
and a name, and a directive that holds a direction] [test: a line that starts
with U+2028 and class, and one more statement] [test: a line that starts with
U+2028 and class, and a name on the next line] [test: a line that starts with
U+2028 and class, and two names in quotes] [test: a line that starts with U+2028
and class, and a name with a class] [test: a line that starts with U+2028, a
space, and class] [test: a line that starts with U+2028, a space, a name, and a
direction line] [test: U+00A0 in place of the separator:
er/statements-one-per-line/class-names-after-directive-ls] [test: U+3000 in
place of the separator:
er/statements-one-per-line/class-names-after-directive-ls] [test: U+00A0 in
place of the separator:
er/statements-one-per-line/class-second-name-after-directive-ps] [test: U+00A0
in place of the separator: er/statements-one-per-line/R45-er-class-LS-d] [test:
U+3000 in place of the separator: er/statements-one-per-line/R45-er-class-LS-d]
[test: U+00A0 in place of the separator:
er/statements-one-per-line/R45-er-class-LS-e] [test: U+00A0 in place of the
separator: er/statements-one-per-line/R45-er-second-name-LS-d] [test: U+3000 in
place of the separator: er/statements-one-per-line/R45-er-second-name-LS-d]
[test: U+00A0 in place of the separator:
er/statements-one-per-line/R45-er-second-name-LS-e] [test: U+00A0 in place of
the separator: er/statements-one-per-line/R45-er-nonascii-name-LS-d] [test:
U+00A0 in place of the separator:
er/statements-one-per-line/R45-er-nonascii-name-LS-e] [test: U+00A0 in place of
the separator: a line of two ER statements that starts with U+2028] [test:
U+3000 in place of the separator: a line of two ER statements that starts with
U+2028] [test: U+00A0 in place of the separator: a line that starts with U+2029
and class, and two more statements] [test: U+3000 in place of the separator: a
line that starts with U+2029 and class, and two more statements] [test: U+00A0
in place of the separator: a statement with U+2028 and class after a space, and
two more statements] [test: U+00A0 in place of the separator: a line that starts
with U+2028, class and a character outside ASCII, and one more statement] [test:
U+00A0 in place of the separator: a line that starts with U+2028 and CLASS in
upper case, and two more statements] [test: U+00A0 in place of the separator:
U+2028 between the end of an ER subgraph and the next entity] [test: U+3000 in
place of the separator: U+2028 between the end of an ER subgraph and the next
entity] [test: U+00A0 in place of the separator: U+2029 between the end of an ER
subgraph and a relationship] [test: U+00A0 in place of the separator: U+2028
after the end of an ER subgraph that nothing follows] [test: U+3000 in place of
the separator: U+2028 after the end of an ER subgraph that nothing follows]
[test: U+00A0 in place of the separator: a name in quotes after the end of an ER
subgraph and a U+2028] [test: U+3000 in place of the separator: a name in quotes
after the end of an ER subgraph and a U+2028] [test: U+00A0 in place of the
separator: a directive between the end of an ER subgraph and a U+2028] [test:
U+00A0 in place of the separator: a directive between the end of an ER subgraph
and a U+2029 and a name in quotes]

A statement that starts with a whitespace character other than a space or a tab
(U+2028, U+2029, or a no-break space that comes before one of them), after
another statement on its line, stays on its line when a comment follows that
whitespace, with only whitespace, line breaks, and directives between:
mermaid.js reads the whitespace as the name of an entity and draws that entity,
while on a line of its own the whitespace belongs to a comment line, which takes
it with the whitespace and line breaks before its `%%`, and no entity is drawn.
At the end of its line before a directive, it is split from the statement before
it like any other statement, and at the start of its line it is whitespace
before the comment.

[test: U+2028 alone after a name in quotes, before a comment] [test: U+2029
alone after a name in quotes and a space, before a comment] [test: U+2028 alone
after the block of an accessibility description, before a comment] [test: two
U+2028 alone after a name in quotes, before a comment] [test: U+00A0 and U+2028
after a name in quotes, before a comment] [test: U+00A0 after a name in quotes
at the end of its line, and U+2028 and a comment on the next line] [test: U+2028
alone after a name in quotes, at the end of its line] [test: U+2028 alone after
a name in quotes, before a directive] [test: U+2028 alone at the start of its
line, before a comment]

A statement whose first entity is named by whitespace characters alone that are
no space or tab (a U+2028, a U+2029, a U+00A0, a U+3000, a U+FEFF, and the
others; one or several of them), after another statement on its line, and that
goes on after the name with an attribute block, an alias, a CSS class, or a
relationship, stays on its line too (`"Alpha"`, the character, and `{ int x }`):
moving the statement to a line of its own is rejected by some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A second name after the character is split from it, as is a name of the
character and other characters (`LR`), which starts a line.

[test: U+2028 and an attribute block after a name in quotes] [test: U+2028 and
an attribute block touching it after a name in quotes] [test: U+2028, a
directive, and an attribute block after a name in quotes] [test: U+2029 and a
relationship after a name in quotes] [test: U+2028 and an alias after a name in
quotes] [test: U+2028 and a CSS class after a name in quotes] [test: U+2028 and
a second name after a name in quotes] [test: U+00A0 in place of the separator:
U+2028 and an attribute block after a name in quotes] [test: U+3000 in place of
the separator: U+2028 and an attribute block after a name in quotes] [test:
U+00A0 in place of the separator: U+2028 and an attribute block touching it
after a name in quotes] [test: U+3000 in place of the separator: U+2028 and an
attribute block touching it after a name in quotes] [test: U+00A0 in place of
the separator: U+2028, a directive, and an attribute block after a name in
quotes] [test: U+3000 in place of the separator: U+2028, a directive, and an
attribute block after a name in quotes] [test: U+00A0 in place of the separator:
U+2029 and a relationship after a name in quotes] [test: U+3000 in place of the
separator: U+2029 and a relationship after a name in quotes] [test: U+00A0 in
place of the separator: U+2028 and an alias after a name in quotes] [test:
U+3000 in place of the separator: U+2028 and an alias after a name in quotes]
[test: U+00A0 in place of the separator: U+2028 and a CSS class after a name in
quotes] [test: U+3000 in place of the separator: U+2028 and a CSS class after a
name in quotes] [test: U+00A0, U+2028, and an attribute block after a name in
quotes] [test: U+3000, U+2028, and an attribute block after a name in quotes]
[test: U+FEFF and an attribute block after a name in quotes] [test: U+2003 and
an attribute block after a name in quotes] [test: U+3000 and an attribute block
after a name in quotes] [test: U+00A0 and a second name after a name in quotes]

A line of several attributes is printed as written when an attribute on it that
comes after another holds a pair of `~`, as in `int a List~int~ b`: splitting
the attributes changes the drawing in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A line whose only `~` is in a string or in a directive, which mermaid.js removes
before it reads the text, and an attribute whose own type holds the pair, are
split.

[fixture: attribute-spacing/attributes-with-tilde-on-one-line-kept] [fixture:
attribute-spacing/attributes-with-tilde-on-one-line-plain-kept] [fixture:
attribute-spacing/attributes-with-generic-type-later-on-one-line-kept] [fixture:
attribute-spacing/attributes-with-generic-type-first-on-one-line-split]
[fixture: attribute-spacing/attributes-with-tilde-in-quotes-on-one-line-split]
[fixture:
attribute-spacing/attributes-with-tilde-in-directive-on-one-line-split] [corpus
fixture: er/lex-tilde-after-quoted]

An entity with an attribute block over several lines on any of these lines that
stay as written is printed as a block, as in
[Attribute blocks](#attribute-blocks): the statements of the line stay together,
with the whitespace between their units formatted as usual where it does not
decide how mermaid.js reads the line, what follows the `{` on its line stays as
written in a nonempty block, and the attributes and the `}` stand as those of
any entity, so that `1A {`, a line break, and `}` become `1A {}`.

[fixture: attribute-blocks/written-line-number-name] [fixture:
attribute-blocks/written-line-tilde-line] [fixture:
attribute-blocks/written-line-unclosed-directive] [fixture:
attribute-blocks/written-line-closing-brace] [fixture:
attribute-blocks/semicolon-line] [test: an empty attribute block over several
lines after U+2028 and class] [test: an attribute block over several lines after
U+2028 and class] [test: an empty attribute block over several lines after a
name in quotes and U+2028] [test: an attribute block over several lines after a
name in quotes and U+2028] [test: an empty attribute block over several lines
after a name in quotes and U+2029] [test: an empty attribute block over several
lines after a semicolon that the line rule ignores and U+2028] [test: an
attribute block over several lines after a semicolon that the line rule ignores
and U+2028] [test: an attribute block over several lines of an entity after a
statement that starts with U+2028 and a comment line] [test: an empty attribute
block over several lines of an entity after a statement that starts with U+2028
and a comment line]

The entity after an `end` that stays on the line of the `end` keeps the gap
before it as written, and its block is printed as in any other line. The gap
stays because putting the entity on a line of its own under
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
changes what a version that counts draws (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: an attribute block over several lines of an entity after the end of an ER
subgraph and U+2028] [test: an empty attribute block over several lines of an
entity after the end of an ER subgraph and U+2028]

A statement that keeps the gap before it as written in this way stays on its
line with the text that follows it, and does not go to a line of its own, where
that line stays as written, whatever makes it stay: a comment line after U+2028
that joins the next line to it, a `;` in a name in quotes, an entity `1` that
touches a letter, a pair of `~` in an attribute block on one line, or a
directive that is not closed. A block on the line is printed as above. Each of
these has its reason where it is stated: the comment line in
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029),
the `;` in [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-), the
entity `1` and the pair of `~` above, and the directive that is not closed in
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins).

[test: an ER statement attached to a class name after U+00A0, and a comment line
after U+2028 and a statement] [test: an ER statement attached to a class name
after U+00A0, and a comment line after U+2028 and an attribute block on one
line] [test: an ER statement attached to a class name after U+00A0, and a
comment line after U+2028 and an empty attribute block over several lines]
[test: an ER statement attached to a class name after U+2028, and a comment line
after U+2028 and a statement] [test: an ER statement attached to a class name
after U+00A0, and a name in quotes that holds a semicolon] [test: an ER
statement attached to a class name after U+00A0, and the entity 1 that touches a
letter] [test: an ER statement attached to a class name after U+00A0, and an
attribute block with a pair of tildes on one line] [test: an ER statement
attached to a class name after U+00A0, and a directive that is not closed]
[test: an ER statement after the end of a subgraph and U+2028, and a comment
line after U+2028 and a statement] [test: an ER statement that touches the end
of a subgraph with a dash, and a comment line after U+2028 and a statement]

And a line that holds a kept `;` keeps its statements together: the line rule of
mermaid.js reads the text of a line, and moving text to another line changes
which line matches the rule and which `;` it ignores (see
[Styles and classes](#styles-and-classes)). What follows a description block is
an exception (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)), and so is a
line that is split at a closing.

[fixture: statements-one-per-line/semicolon-line-kept] [fixture:
statements-one-per-line/ignored-semicolon-line-kept]

A line is split at a closing where the `}` of an attribute block or the `end` of
a subgraph follows other text on the printed line, as the `}` of an empty block
does on the line of its `{`, and the rule can ignore no `;` of the line, however
it is broken: the line holds no `style` or `classDef` followed by a `:`, a `#`,
and a `;`. mermaid.js then reads every `;` of the new lines as it reads it on
the one line, so the line is printed as a line without a `;`, with each closing
and each statement on a line of its own, except that the `}` of an empty block
stays on the line of its `{`, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives:
`A { int a "x;y" } C` is printed as the block of `A` and, on the line after it,
`C`.

[fixture: statements-one-per-line/split-at-closing-brace-on-a-semicolon-line]
[fixture: statements-one-per-line/split-at-end-on-a-semicolon-line] [fixture:
statements-one-per-line/split-at-end-after-a-directive-on-a-semicolon-line]
[fixture: statements-one-per-line/split-at-empty-block-on-a-semicolon-line]
[fixture:
statements-one-per-line/split-at-closing-brace-at-end-of-text-on-a-semicolon-line]
[fixture: statements-one-per-line/line-rule-semicolon-line-closing-brace-kept]

A line that holds a `;` is not split at a `}` on it where the last `~` of the
line stands after that `}` and another `~` stands before that one, after the `{`
of the block or, where the `{` is on an earlier line, on this line. Some of the
versions that count read an attribute word from before the `}` through that last
`~`, so a break at the `}` changes what they read, as for
`"x;" } B { List~k~ b }` on the line after the attribute `List~int~ a` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture:
statements-one-per-line/tilde-after-closing-brace-on-a-semicolon-line-kept]
[fixture:
statements-one-per-line/tilde-after-empty-block-on-a-semicolon-line-kept]
[fixture:
statements-one-per-line/tilde-after-closing-line-of-a-block-on-a-semicolon-line-kept]

With a single `~` from the `{` on, they read no such word, and the line is
split, as `A { int a "x;y" } "b~c"` is. A `~` in a directive, which mermaid.js
removes before it reads, is not counted, and a U+2028 or a U+2029 ends a line
here as a line feed does.

[fixture:
statements-one-per-line/split-at-closing-brace-before-a-single-tilde-on-a-semicolon-line]
[fixture:
statements-one-per-line/split-at-closing-brace-after-a-tilde-before-the-block-on-a-semicolon-line]
[fixture:
statements-one-per-line/split-at-closing-brace-before-a-tilde-in-a-directive-on-a-semicolon-line]
[test: U+2028 between two `~` after a `}` on a line with a `;`] [test: U+2029
between two `~` after a `}` on a line with a `;`]

A `}` on a later line than the `;` does not keep the line of the `;`, whatever
`~` its own line holds, since no word runs from one line to the next:
`A { int a "x;y" } B {`, a line break, and `} "b~c~d"` are printed with each
statement on a line of its own.

[fixture:
statements-one-per-line/split-at-closing-brace-before-the-tildes-of-the-next-line-on-a-semicolon-line]

Nor is a line split where a number name keeps it, as above: its statements stay
together, so `A { int a "x;y" } 1a C` is printed as written.

[fixture: statements-one-per-line/semicolon-line-with-a-number-name-kept]

On a line that is not split, the `}` of an attribute block that holds
attributes, with a statement after it, would go to a line of its own and leave
the statement on a line without the `;`, so it stays on the line, which is
printed with the whitespace between its tokens as usual. It also stays where a
`;` outside a directive stays after it, as in
`"Alpha" { int x "style:#x" }; %%{a}%%`, so that the `;` does not move to
another line with it. Otherwise it goes to a line of its own, as in any block. A
`;` after the `}` that the line rule ignores is dropped where it is the only `;`
of its line, only spaces and tabs stand between the `}` and it, and no
statement, `end`, directive, U+2028, or U+2029 follows it on the line
(`"Alpha" { int x "style:#x" };`).

[fixture: statements-one-per-line/semicolon-line-block-kept] [fixture:
statements-one-per-line/semicolon-line-directive-after-closing-brace] [fixture:
statements-one-per-line/semicolon-line-directive-with-semicolon-after-closing-brace]
[fixture:
statements-one-per-line/semicolon-after-block-closing-before-a-directive-kept]
[fixture:
statements-one-per-line/semicolon-after-block-closing-before-a-statement-kept]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-and-semicolon-kept]
[fixture:
statements-one-per-line/semicolon-after-block-closing-after-a-directive-kept]
[fixture:
statements-one-per-line/semicolon-after-block-closing-second-on-line-kept]
[fixture: statements-one-per-line/semicolon-after-block-closing-dropped]
[fixture:
statements-one-per-line/semicolon-after-block-closing-beside-a-directive-kept]
[fixture:
statements-one-per-line/semicolon-after-an-end-kept-after-a-block-closing-and-a-directive]
[fixture:
statements-one-per-line/semicolon-after-block-closing-and-blanks-dropped]
[fixture:
statements-one-per-line/semicolon-after-block-closing-before-blanks-dropped]
[fixture:
statements-one-per-line/semicolon-after-block-closing-on-the-last-attribute-line-kept]
[test: a kept semicolon after the closing brace of an ER attribute block that
U+2028 follows] [test: a kept semicolon after the closing brace of an ER
attribute block that U+2029 follows] [test: a kept semicolon after the closing
brace of an ER attribute block and U+00A0]

The `end` of a subgraph on such a line stays on the line with what precedes it,
as the statements do, also where nothing follows it. It goes to a line of its
own where a `;` after it is dropped, as said above for `end;`, and where a
closing before it on the line, the `}` of an attribute block or the `end` of
another subgraph, moves to a line of its own. The line that the closing starts
holds no `;`, so the `end` goes to a line of its own too, as on any line without
a `;`, and so does a directive between the two.

[fixture: statements-one-per-line/semicolon-line-subgraph-end-kept] [fixture:
statements-one-per-line/semicolon-line-subgraph-end-last-kept] [fixture:
statements-one-per-line/closing-end-ignored-semicolon-dropped] [fixture:
statements-one-per-line/semicolon-line-subgraph-end-after-class-kept] [fixture:
statements-one-per-line/semicolon-line-subgraph-end-after-empty-block-kept]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-after-end-kept]
[fixture:
statements-one-per-line/semicolon-line-subgraph-end-after-description-block-kept]
[fixture:
statements-one-per-line/semicolon-line-subgraph-end-after-directive-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing]
[fixture:
statements-one-per-line/semicolon-line-end-after-end-after-block-closing]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-directive-between]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-directive-after]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-at-end-of-text]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-ignored-semicolon-dropped]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-and-semicolon-kept]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-before-statement-kept]
[fixture:
statements-one-per-line/semicolon-line-end-after-block-closing-and-description-block-kept]
[fixture:
statements-one-per-line/semicolon-line-end-after-closing-brace-that-starts-its-line-kept]
[fixture:
statements-one-per-line/semicolon-line-end-after-end-that-starts-its-line-kept]
[test: the end of an ER subgraph after a closing brace that moves to its own
line, that U+2028 follows] [test: the end of an ER subgraph after a closing
brace that moves to its own line, that U+2029 follows]

Input
([statements-one-per-line/entities-input.mmd](../tests/fixtures/er/statements-one-per-line/entities-input.mmd)):

```mmd
erDiagram
A B C
D:::c E[Entity] F { int f } G
```

Output
([statements-one-per-line/entities-output.mmd](../tests/fixtures/er/statements-one-per-line/entities-output.mmd)):

```mmd
erDiagram
  A
  B
  C
  D:::c
  E[Entity]
  F {
    int f
  }
  G
```

Input
([statements-one-per-line/relationships-input.mmd](../tests/fixtures/er/statements-one-per-line/relationships-input.mmd)):

```mmd
erDiagram
A ||--o{ B : x C ||--o{ D : y
E }|..|{ F : "z" G
```

Output
([statements-one-per-line/relationships-output.mmd](../tests/fixtures/er/statements-one-per-line/relationships-output.mmd)):

```mmd
erDiagram
  A ||--o{ B : x
  C ||--o{ D : y
  E }|..|{ F : z
  G
```

Input
([statements-one-per-line/number-name-then-name-kept-input.mmd](../tests/fixtures/er/statements-one-per-line/number-name-then-name-kept-input.mmd)):

```mmd
erDiagram
1a
1"x"
B
12a
```

Output
([statements-one-per-line/number-name-then-name-kept-output.mmd](../tests/fixtures/er/statements-one-per-line/number-name-then-name-kept-output.mmd)):

```mmd
erDiagram
  1a
  1"x"
  B
  12a
```

A direction statement whose text before `direction` starts with `%%`, as the
`%% direction LR` after a description block does, is a comment at the start of a
line, which mermaid.js removes. Such a statement stays on the line of the
statement before it, and that line keeps its statements together, in two cases:
where a comment line stands in it, or a line break between `direction` and the
value stays, as one that follows a directive there, directly or after spaces and
tabs, since what follows would stay behind where the first line is a comment,
and where it is the last direction statement of a diagram or a subgraph and the
direction would change without it. A line break inside a directive does not
count for the first case, since mermaid.js removes the directive before the
comment line. A line break between `direction` and the value that does not stay
is printed as a space, with the directives there as written, also where the
statement goes to a line of its own. The direction does not change where the
direction statement before it that stays a statement gives the same value as it
is printed, or gives it once a U+2028 or U+2029 after its value is printed as a
space, where the other rules print it so; in the second case the space is
printed (see [Direction](#direction)). The line break between `direction` and
the value of that statement counts as it is printed: it stays where another rule
keeps it, as in text that is printed as written, for a `~` word, or beside a
comment line (see [Multi-line statements](#multi-line-statements)), and where
one line would take a later line or split its direction line (see
[Direction](#direction)), and is joined in the other cases. Elsewhere this rule
keeps nothing, and a statement that no other rule keeps goes to a line of its
own, which draws the same. A direction statement on a line that a comment or a
directive joins to another line stays there, and counts for that question. A
direction statement that follows a description block that is printed with the
`:` goes to a line of its own instead, and does not count for it. mermaid.js
removes no comment line that starts with `%%{`, so a text that still starts so
once its directives are removed, as `%%{ }%%` does, keeps nothing together. On a
line that stays in this way, an empty `accDescr` block that holds a U+2028 or a
U+2029 is printed as written where `{}` would join the line with a direction
line (see [Line separators](./sequence.md#line-separators)). A block that is
printed at the first column is printed `{}` there too, since mermaid.js reads it
before any direction line.

[test: ER: keeps the second of two direction lines where the first block is
written with the `:`] [test: ER: puts a direction line that starts with %%{ on a
line of its own] [test: ER: keeps a direction line with TB that a comment line
splits on its line] [test: ER: puts a direction line on a line of its own where
a line that a comment joins gives the same direction] [test: ER: keeps U+2028
inside an empty description block before a direction line on its line] [test:
ER: prints {} for an empty description block with U+2028 where the direction
line leaves its line] [test: ER: prints {} for an empty description block with
U+2028 at the first column before a title that holds a direction] [test: ER:
keeps U+2028 inside an indented empty description block before a title that
holds a direction] [test: ER: keeps a direction line that starts with %% on the
line of a description block] [test: ER: keeps a direction line that starts with
%% after an attribute block] [test: ER: keeps a direction line that starts with
%% after a name with U+2028] [test: ER: keeps a direction line that starts with
%% on its line in a subgraph] [test: ER: puts a direction line that starts with
%% on a line of its own where a later direction follows] [test: ER: puts a
direction line that starts with %% on a line of its own where it gives the
direction that the diagram has] [test: ER: keeps a direction line with TB that
starts with %% on its line in a subgraph] [test: ER: keeps a direction line over
lines that starts with %% before a later direction] [test: ER: keeps the last
direction line where an earlier one stays at the first column] [test: ER: puts a
direction line that starts with %% on a line of its own where a space gives its
value to the line before] [test: ER: puts a direction line that starts with %%
on a line of its own where a space gives its value to the line before in a
subgraph] [test: ER: puts a direction line that starts with %% on a line of its
own where a space gives its value to the line before whose value stands after a
line break] [test: ER: keeps a direction line that starts with %% where a word
follows the U+2028 of the line before] [test: ER: keeps a direction line that
starts with %% where an ignored `;` keeps the U+2028 of the line before] [test:
ER: keeps a direction line that starts with %% where the value of the line
before stands on another line] [test: ER: keeps a direction line that starts
with %% where a space gives another value to the line before] [test: ER: keeps a
direction line that starts with %% that a line break beside a directive splits]
[test: ER: puts a direction line that starts with %% and holds a directive with
a line break on a line of its own] [test: ER: keeps a direction line that starts
with %% that a comment line after its value splits] [test: ER: keeps a direction
line that starts with %% where a comment in the block before keeps the line
before] [test: ER: keeps a direction line that starts with %% where the line
rule keeps the block before the line before] [test: ER: puts a direction line
that starts with %% on a line of its own where an ignored `;` stands on a line
before] [fixture:
statements-one-per-line/percent-direction-directive-over-lines-split] [fixture:
statements-one-per-line/percent-direction-over-lines-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-an-attribute-block]
[fixture:
statements-one-per-line/percent-direction-after-an-attribute-block-with-a-directive-before-a-description-block]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-an-attribute-block-with-a-directive-before-a-description-block]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-an-attribute-block-with-a-directive-before-an-empty-block]
[test: ER: finds the direction lines where a description with U+2028 follows an
empty block with a directive] [fixture:
statements-one-per-line/percent-direction-over-lines-that-gives-the-direction-after-a-description-block-kept]
[fixture:
statements-one-per-line/percent-direction-with-a-directive-at-a-line-break-after-a-description-block-kept]
[fixture:
statements-one-per-line/percent-direction-directive-between-its-words-after-a-description-block-split]
[test: ER: prints the line break after a directive and U+2028 in a %% direction
statement as a space, with the directive] [test: ER: moves a %% direction
statement with a directive and U+2028 before its line break off the line of an
empty attribute block] [fixture:
statements-one-per-line/percent-direction-after-a-description-block-and-a-quoted-name-split]
[fixture:
statements-one-per-line/percent-direction-over-lines-in-a-diagram-with-a-tilde-word]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-a-tilde-word-on-a-line-with-a-semicolon-kept]
[fixture:
direction/value-on-a-line-with-tilde-attributes-before-a-percent-line-kept]
[fixture:
direction/value-on-a-line-with-tilde-attributes-before-a-percent-line-with-its-value-kept]
[fixture: direction/value-in-text-printed-as-written-before-a-percent-line-kept]
[fixture:
direction/value-in-text-printed-as-written-before-a-percent-line-with-its-value-kept]
[fixture: direction/value-after-a-comment-line-before-a-percent-line-kept]
[fixture: direction/value-after-a-directive-before-a-percent-line-kept]
[fixture: direction/value-that-a-tilde-word-keeps-before-a-percent-line-kept]
[fixture:
direction/value-that-a-tilde-word-keeps-before-a-percent-line-with-its-value-kept]
[test: ER: keeps a direction line that starts with %% where the direction line
before stands on a line that starts with U+2028] [test: ER: puts a direction
line that starts with %% on a line of its own where it gives the value of a
direction line on a line that starts with U+2028] [test: ER: puts a direction
line that starts with %% on a line of its own after a description block, below a
direction line with a comment line] [test: ER: puts a direction line that starts
with %% on a line of its own after a description block, below a direction value
on its own line]

### Blank lines

A run of empty lines becomes one, and empty lines at the start and the end of
the diagram, of an attribute block, and of a subgraph are dropped.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and
the end of a file or of a block.

[fixture: blank-lines/collapsed] [fixture: blank-lines/block-edges-dropped]
[fixture: blank-lines/header-and-end-of-text-dropped] [fixture:
blank-lines/between-attributes-collapsed] [fixture:
blank-lines/around-comment-and-directive-lines]

Input
([blank-lines/block-edges-dropped-input.mmd](../tests/fixtures/er/blank-lines/block-edges-dropped-input.mmd)):

```mmd
erDiagram
A {


int a

int b


}
subgraph S


B

C


end
```

Output
([blank-lines/block-edges-dropped-output.mmd](../tests/fixtures/er/blank-lines/block-edges-dropped-output.mmd)):

```mmd
erDiagram
  A {
    int a

    int b
  }
  subgraph S
    B

    C
  end
```

Input
([blank-lines/between-attributes-collapsed-input.mmd](../tests/fixtures/er/blank-lines/between-attributes-collapsed-input.mmd)):

```mmd
erDiagram
A {
int a


int b
}
```

Output
([blank-lines/between-attributes-collapsed-output.mmd](../tests/fixtures/er/blank-lines/between-attributes-collapsed-output.mmd)):

```mmd
erDiagram
  A {
    int a

    int b
  }
```

### Whitespace between tokens

Within a line, a run of spaces and tabs between two tokens becomes one space,
and tokens that touch keep touching, unless a rule below says otherwise.

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/touching-kept]

`SUBGRAPH` and `END` keep their written case because lowercasing them changes
the drawing in some of the versions that count; `DIRECTION` keeps its written
case because lowercasing it changes the drawing in some of the versions that
count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
`CLASS`, `CLASSDEF`, and `STYLE` are printed `class`, `classDef`, and `style`,
as the examples in the documentation of the pinned mermaid.js write them at
least twice as often as any other way
([Rule 3](./printed-form.md#3-a-spelling)), in a text that holds a `:::`, or a
`:` in a style of a `classDef` or a `style` statement. Some of the versions that
count have none of these three statements and read their words as entities,
whose names keep their case; they reject a text with such a `:`, and draw
another figure with the other case where they read the text (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`classDef` and `style` also keep their written case where the text holds a `#`,
and all three keep it in the body of a subgraph (see [Subgraphs](#subgraphs));
the keys of an attribute keep their written case because changing it changes the
drawing (see [Keywords in one case](./compatibility.md#keywords-in-one-case)).
The words of a relationship are printed as symbols (see
[Relationship spacing](#relationship-spacing)).

[fixture: whitespace-between-tokens/keyword-case-kept] [fixture:
styles-and-classes/keyword-case-one-form] [fixture:
styles-and-classes/keyword-case-hash-kept] [fixture:
styles-and-classes/keyword-case-semicolon-one-form] [fixture:
styles-and-classes/keyword-case-class-suffix-one-form] [fixture:
styles-and-classes/keyword-case-without-colon-kept] [fixture:
relationship-spacing/cardinality-words-case-one-form]

A `class` or `subgraph` keyword that touches a unit starting with a `-`, and an
`end` that touches a statement starting with a `-`, keep touching: `class-A a`
is not printed `class -A a`, which a version that counts rejects, and
`subgraph-x` and `end-x` are not split, since some read them as entities (see
[ER lines that the place or the whitespace decides](./compatibility.md#er-lines-that-the-place-or-the-whitespace-decides)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A directive between the keyword and the `-` does not part them, since mermaid.js
removes it before it reads the text: `class%%{init: {}}%%-A a` stays. `classDef`
and `style` are not among them: `classDef-x` is printed `classDef -x`, since
each version that accepts `classDef-x` or `style-y` draws it the same with a
space (see
[ER lines that the place or the whitespace decides](./compatibility.md#er-lines-that-the-place-or-the-whitespace-decides)),
and [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
for spaces and tabs between a keyword and its text, as Prettier prints
`return  x` as `return x;` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `;` that the line rule ignores does not part the keyword and the `-` either.

[fixture: whitespace-between-tokens/class-then-dash-ignored-semicolon-kept]
[fixture: whitespace-between-tokens/class-then-dash-directive-kept] [fixture:
whitespace-between-tokens/subgraph-then-dash-directive-kept] [fixture:
whitespace-between-tokens/end-then-dash-directive-kept] [fixture:
whitespace-between-tokens/keyword-then-dash-touching-kept] [fixture:
whitespace-between-tokens/keyword-upper-then-dash-touching-kept] [fixture:
whitespace-between-tokens/subgraph-then-dash-touching-kept] [fixture:
whitespace-between-tokens/end-then-dash-touching-kept] [fixture:
whitespace-between-tokens/classdef-style-then-dash-spaced] [fixture:
whitespace-between-tokens/keyword-then-dash-apart]

Input
([whitespace-between-tokens/touching-kept-input.mmd](../tests/fixtures/er/whitespace-between-tokens/touching-kept-input.mmd)):

```mmd
erDiagram
A:::c
p[P]
accDescr{ D }
A ||--u-B : x
1one to one B : x
```

Output
([whitespace-between-tokens/touching-kept-output.mmd](../tests/fixtures/er/whitespace-between-tokens/touching-kept-output.mmd)):

```mmd
erDiagram
  A:::c
  p[P]
  accDescr: D
  A ||--u-B : x
  1 ||--|| B : x
```

Input
([whitespace-between-tokens/keyword-case-kept-input.mmd](../tests/fixtures/er/whitespace-between-tokens/keyword-case-kept-input.mmd)):

```mmd
erDiagram
SUBGRAPH S
A
END
CLASSDEF a fill:red
CLASS A a
STYLE A fill:red
DIRECTION lr
ACCTITLE: T
ACCDESCR: D
ACCDESCR { D }
A ONE OR MORE TO MANY B : x
A {
int a PK
}
```

Output
([whitespace-between-tokens/keyword-case-kept-output.mmd](../tests/fixtures/er/whitespace-between-tokens/keyword-case-kept-output.mmd)):

```mmd
erDiagram
  SUBGRAPH S
    A
  END
  classDef a fill: red
  class A a
  style A fill: red
  DIRECTION lr
  ACCTITLE: T
  ACCDESCR: D
  ACCDESCR: D
  A }|--o{ B : x
  A {
    int a PK
  }
```

### Relationship spacing

A relationship has one space between the left entity and the relationship,
between the relationship and the right entity, and on each side of the `:` of
its role, however it was written. The spaces and tabs around the relationship
follow [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier
prints `a+b;` as `a + b;`. The colon can be read as a mark that stands between
the relationship and its role, so the whitespace before it is the one that the
examples in the documentation of mermaid.js write at least twice as often as any
other: 40 relationship lines with a space after the colon have a space before
it, and none touches the entity (counted as under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).
The role may be a name, a string, or a quoted name alike.

[fixture: relationship-spacing/around-units-and-role] [fixture:
relationship-spacing/names-and-classes] [fixture:
relationship-spacing/role-forms] [corpus fixture: er/lex-relationship-no-spaces]
[corpus fixture: er/lex-colon-no-space]

The first class of an entity touches its `:::`, and each `,` between the classes
touches the class before it and has one space after it (see
[Entities](#entities)).

[fixture: relationship-spacing/names-and-classes]

The cardinalities and the line of a relationship are printed as symbols,
whatever words or symbols were written: mermaid.js reads `only one`,
`zero or more`, `many(0)`, `to`, and the other words as the symbols `||`, `}o`,
`o{`, and `--`, and the examples in its documentation write the symbols 84 times
and the words and the other forms 6 times (see
[The relationships of an ER diagram](./compatibility.md#the-relationships-of-an-er-diagram)).

[fixture: relationship-spacing/words-to-symbols] [fixture:
relationship-spacing/cardinality-words-case-one-form] [fixture:
relationship-spacing/words-spaced]

The three units of the relationship, the cardinality on each side and the line
between them, touch each other: together they are one relationship between the
two entities, which apart would read as three separate marks, so touching, the
text reads better (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
`A || -- o{ B` is printed `A ||--o{ B`, and `A ||--only one B` is printed
`A ||--|| B`.

[fixture: relationship-spacing/symbols-touch] [fixture:
relationship-spacing/symbols-and-words] [corpus fixture:
er/lex-relationship-spaces-in-spec]

`u` counts as a symbol and stays as written, and a space inside `many(0)` is
rejected in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A symbol written on the other side is printed as the symbol of its side: `o|` on
the left is `|o`, the exception to [rule 3](./printed-form.md#3-a-spelling) that
it gives for these symbols.

[fixture: relationship-spacing/symbols-on-the-other-side] [corpus fixture:
er/lex-many-space-before-parenthesis]

The other units of a relationship with `u` are printed as their symbols, as in
any other relationship: `A many(0)--u-B : x` is printed `A }o--u-B : x`.

[fixture: relationship-spacing/md-parent-other-units]

A relationship with a directive between its units keeps the words that were
written.

[fixture: relationship-spacing/directive-between-word-units-kept]

Three cases need care, since another whitespace or spelling would make
mermaid.js read other units. A right cardinality `u` touches the right entity,
since adding a space between them is rejected by some of the versions that count
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: relationship-spacing/md-parent] [corpus fixture:
er/lex-md-parent-right-glued-name]

The entity `1` touches a cardinality that is printed starting with a letter, a
digit, or `_`, since inserting whitespace between the entity and that
cardinality is rejected by some of the versions that count; a word that is
printed as a symbol has a space before it: `1one to one B` is printed
`1 ||--|| B` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: relationship-spacing/number-name-before-unit-kept] [corpus fixture:
er/lex-one-space-letter]

A cardinality written `only one`, `zero or one`, `one or many`, or
`zero or many`, in any case of its letters, that touches a number stays as
written, and the number keeps touching it: `2only one--only one B : x` is
printed `2only one --|| B : x`. Some of the versions that count read the number
and the first word as one name, the entity `2only` here, so they draw the entity
otherwise where a space or a symbol follows the number, and reject the symbol
after the number `1` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: relationship-spacing/number-touching-word-cardinality-kept]

And the entity `only` stays an entity before a cardinality that starts with
`one`. mermaid.js rejects `only one to one B`, with one space there, and the
cardinality is printed as its symbol: `only  one to one B` is printed
`only ||--|| B`.

[fixture: relationship-spacing/entity-only-before-one-kept] [fixture:
relationship-spacing/entity-only-before-cardinality] [corpus fixture:
er/lex-only-one-two-spaces]

A directive between the units of a relationship stays where it is and is placed
as under [Directives](#directives).

[fixture: relationship-spacing/directive-between-units] [fixture:
relationship-spacing/directive-between-units-runs]

Input
([relationship-spacing/symbols-and-words-input.mmd](../tests/fixtures/er/relationship-spacing/symbols-and-words-input.mmd)):

```mmd
erDiagram
A one or more--|{ B : x
A one or more -- |{ B : x
A ||--only one B : x
A ||-- only one B : x
A ||to|| B : x
A || to || B : x
A 1 to 1 B : x
A many(0) to one B : x
```

Output
([relationship-spacing/symbols-and-words-output.mmd](../tests/fixtures/er/relationship-spacing/symbols-and-words-output.mmd)):

```mmd
erDiagram
  A }|--|{ B : x
  A }|--|{ B : x
  A ||--|| B : x
  A ||--|| B : x
  A ||--|| B : x
  A ||--|| B : x
  A ||--|| B : x
  A }o--|| B : x
```

Input
([relationship-spacing/md-parent-input.mmd](../tests/fixtures/er/relationship-spacing/md-parent-input.mmd)):

```mmd
erDiagram
A u--o{ B : x
A ||--u-B : x
A ||--u.B : x
A u--u-B : x
A U..U-B : x
```

Output
([relationship-spacing/md-parent-output.mmd](../tests/fixtures/er/relationship-spacing/md-parent-output.mmd)):

```mmd
erDiagram
  A u--o{ B : x
  A ||--u-B : x
  A ||--u.B : x
  A u--u-B : x
  A U..U-B : x
```

Input
([relationship-spacing/words-spaced-input.mmd](../tests/fixtures/er/relationship-spacing/words-spaced-input.mmd)):

```mmd
erDiagram
A one or more   to   zero or more B : x
A only one to one B : x
A zero or one optionally to one or zero B : x
A ONE OR MORE TO MANY B : x
A many to one B : x
```

Output
([relationship-spacing/words-spaced-output.mmd](../tests/fixtures/er/relationship-spacing/words-spaced-output.mmd)):

```mmd
erDiagram
  A }|--o{ B : x
  A ||--|| B : x
  A |o..o| B : x
  A }|--o{ B : x
  A }o--|| B : x
```

### Entities

The alias of an entity touches its name and has nothing inside its brackets, as
Prettier prints `x [ 0 ]` as `x[0]`, with nothing before the `[` and nothing
inside ([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces
and tabs, whose table gives `A( text )` in a flowchart as `A(text)`):
`p [ Person ]` is printed `p[Person]`.

[fixture: entities/alias-tight]

The first class after `:::` touches it, and the classes are separated by a `,`
that touches the class before it and has one space after it, as Prettier prints
a comma where mermaid.js reads the list the same: `A ::: c1 , c2` is printed
`A:::c1, c2`. The `:::` touches the name before it: the classes are a part of
how the statement names one entity, so the `:::` is a colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)).

[fixture: entities/classes-tight] [fixture: entities/alias-and-classes]

The `{` of an attribute block stands after one space (see
[Attribute blocks](#attribute-blocks)). A name, a role, or the id of a subgraph
in quotes that is one plain word is printed without them, as the examples in the
documentation of mermaid.js write it (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)): `"A"[B]` is
printed `A[B]`, and `C ||--o{ D : "has"` is `C ||--o{ D : has`. A word that
starts with a letter, with a single `-` between its parts (`LINE-ITEM`, `a-1`),
is plain too, as the examples write 20 such names, `LINE-ITEM` and
`NAMED-DRIVER` among them, and none in quotes: `"LINE-ITEM"` is printed
`LINE-ITEM`. A `_` may start a name (`"_x"` is printed `_x`): the examples write
no such name, with quotes or without, so the count of the field decides (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)), and every
version that counts reads it the same in both forms (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The part before the first `-` is compared with the words that the lexer reads as
a unit of its own, since a `-` ends a keyword (`"end-x"` is `end` and `-x`). A
name with a letter outside ASCII (`"Zoë"`) keeps its quotes, since a version
that counts rejects it without them, and so does a name with a `.` (`"a.b"`),
which some versions that count reject without them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The other names are kept as written, quoted or not, numbers included, and so are
a name with a `-` at its start or its end or two together, and a name that ends
with `direction` or starts with `TB`, `BT`, `RL`, or `LR`, in any case: the
lexer reads `direction`, white space (a line break too), and the name of a
direction as one line, which a name without quotes would join with the line
before or after it. The quotes of a name that starts with `-` and of a number
have a reason: some of the versions that count reject them without the quotes.

[fixture: entities/plain-names-without-quotes] [fixture:
entities/hyphenated-names-without-quotes] [fixture:
entities/names-that-need-quotes] [fixture: entities/name-with-dot-kept]
[fixture: entities/names-next-to-a-direction-line] [fixture:
entities/names-kept]

A name that ends with a `-`, or holds two `-` together, keeps its quotes by the
correction of [rule 3](./printed-form.md#3-a-spelling) wherever the name of an
entity takes quotes: on the left of a relationship, on its right, alone on a
line, before the `[` of an alias, before the `{` of an attribute block, and
before `:::` (`"a-" ||--o{ B : x`, `A ||--o{ "a-" : x`, `"a-"`, `"a-"["Al"]`,
`"a-" {`, `"a-":::c`, `"a--b" ||--o{ B : x`): without them, a `-` at the end of
the name looks like the start of the line of a relationship or like a mistyped
one; `--` looks like the line itself; before a `{` a name that holds `--` looks
cut off; before `:::` the dashes of the name and the `:::` make one string of
marks in which the end of the name is hard to see; and on the left of a
relationship the name runs into the line. mermaid.js reads both forms as the
same name and draws them the same, except that some of the versions that count
reject both forms where `:::` follows the name (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A name with such dashes that is written without quotes stays without them.

[fixture: entities/left-name-with-a-trailing-dash] [fixture:
entities/names-with-dashes-in-quotes-kept] [fixture:
entities/names-with-dashes-in-quotes-kept-elsewhere]

A directive between the parts of an entity is placed as under
[Directives](#directives).

[fixture: entities/directive-between-parts] [fixture:
entities/directive-between-parts-runs]

Input
([entities/alias-tight-input.mmd](../tests/fixtures/er/entities/alias-tight-input.mmd)):

```mmd
erDiagram
p [ Person ]
p ["Per son"] {
int a
}
12 [ P ]
"A" [ B ]
p[Person]
```

Output
([entities/alias-tight-output.mmd](../tests/fixtures/er/entities/alias-tight-output.mmd)):

```mmd
erDiagram
  p[Person]
  p["Per son"] {
    int a
  }
  12[P]
  A[B]
  p[Person]
```

Input
([entities/classes-tight-input.mmd](../tests/fixtures/er/entities/classes-tight-input.mmd)):

```mmd
erDiagram
A ::: c1 , c2
"A B" ::: c
A:::é,b-c
B ::: d
```

Output
([entities/classes-tight-output.mmd](../tests/fixtures/er/entities/classes-tight-output.mmd)):

```mmd
erDiagram
  A:::c1, c2
  "A B":::c
  A:::é, b-c
  B:::d
```

Input
([entities/hyphenated-names-without-quotes-input.mmd](../tests/fixtures/er/entities/hyphenated-names-without-quotes-input.mmd)):

```mmd
erDiagram
"LINE-ITEM" ||--o{ "ORDER-LINE" : "has-items"
"A-B-C" {
int id
}
"p-q"[Alias]
subgraph "my-group"
"x-y"
end
"_a-b" ||--o{ "_c-d" : "_e-f"
```

Output
([entities/hyphenated-names-without-quotes-output.mmd](../tests/fixtures/er/entities/hyphenated-names-without-quotes-output.mmd)):

```mmd
erDiagram
  LINE-ITEM ||--o{ ORDER-LINE : has-items
  A-B-C {
    int id
  }
  p-q[Alias]
  subgraph my-group
    x-y
  end
  _a-b ||--o{ _c-d : _e-f
```

### Subgraphs

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `subgraph` and its name, as Prettier prints `return  x`
as `return x;`, and the `[` of its title touches the name: `subgraph S [t]` is
printed `subgraph S[t]`. Rule 1 gives that too for spaces and tabs: the `[` of
the title attaches to the name as the `[` of an index does (Prettier prints
`x [ 0 ];` as `x[0];`, and the table of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints
`service a (server) [A]` of an architecture diagram as `service a(server)[A]`),
and [a flowchart](./flowchart.md#subgraph-header) prints it so too. mermaid.js
reads both spellings as the same subgraph. Nothing stands inside the brackets,
and the names of the title are separated by one space, also where they were
written touching: mermaid.js joins them with one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no spaces or
tabs inside the brackets and puts one space for spaces and tabs between the
names as values that follow one another, as Prettier prints `x = [ a ];` as
`x = [a];` and CSS `content:"a""b"` as `content: "a" "b";`.

[fixture: subgraphs/header-spacing] [fixture: subgraphs/title-touches-name]
[fixture: subgraphs/title-names-spaced] [fixture:
subgraphs/quoted-and-number-ids]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
of the body one level deeper than the line of the subgraph and `end` at that
line's level, as Prettier prints the lines inside a block. The statements of the
body stand one level deeper, and `end` stands on a line of its own at the level
of the subgraph (see [Indentation](#indentation)), printed in the case in which
it is written; in the body, the keyword of a `class`, `classDef`, or `style`
statement stays as written: mermaid.js lists it as a node of the subgraph as
written, and an entity of that name is drawn inside the subgraph, so another
case draws another figure where an entity has the name.

[fixture: subgraphs/statement-keyword-entity-name-kept] [fixture:
subgraphs/statement-keywords-case-kept] [fixture:
subgraphs/class-keyword-case-kept]

A statement that follows the `end` on its line stands on the line after it, as
under [Statements one per line](#statements-one-per-line).

[fixture: subgraphs/end-on-the-line-of-a-statement] [fixture:
subgraphs/end-case-kept] [fixture: subgraphs/entity-after-end]

A subgraph whose header stands on a line that stays as written (see
[Statements one per line](#statements-one-per-line)), as `1A subgraph s` does,
is printed as any subgraph where its `end` stands on a line that does not stay
as written and no other later line keeps it as written (see
[Attribute blocks](#attribute-blocks)): the header stays on its line, and the
body and `end` stand as those of any subgraph. A line that holds a `;` keeps its
statements together there too, except where it is split at a description block
or at a closing.

[fixture: subgraphs/written-line-end-after-a-statement] [fixture:
subgraphs/written-line-end-after-a-block] [fixture:
subgraphs/written-line-body-with-a-kept-attribute] [fixture:
subgraphs/written-line-header-with-a-description-block] [fixture:
subgraphs/written-line-end-on-a-line-with-a-semicolon] [fixture:
subgraphs/written-line-subgraph-after-a-description-block-before-a-statement]
[fixture: subgraphs/written-line-subgraph-that-opens-on-a-second-written-line]

A subgraph without statements is printed with its `end` on the next line, the
empty lines between the header and the `end` being dropped.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
drops the empty lines at the start and the end of a block in JavaScript and CSS,
and [flowchart](./flowchart.md#blank-lines) drops the empty lines at the start
and the end of a subgraph, and [requirement](./requirement.md#bodies) drops the
empty lines between the `{` and the `}` of a body without fields.

[fixture: subgraphs/empty]

A directive between the name and the `[` is placed as under
[Directives](#directives).

[fixture: subgraphs/title-beside-directive] [fixture:
subgraphs/title-beside-directive-runs]

A U+2028 or U+2029 there stays as written: with a space in its place, some of
the versions that count draw a different figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: U+2028 between an ER subgraph name and its title] [test: U+2029 between
an ER subgraph name and its title]

Empty description blocks that follow the name or the title on the line of the
header are the first statements of the body, and each stands on a line of its
own: [rule 4](./printed-form.md#forms-decided-under-rule-4) puts each statement
on a line of its own.

[fixture: subgraphs/header-description-blocks-on-their-own-lines] [corpus
fixture: er/gram-subgraph-header-blocks]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts comments and
directives on lines of their own in a subgraph one level deeper than its
`subgraph` line, as Prettier prints the lines inside a block. A directive before
`end` on its line goes to a line of its own in the same way.

[fixture: subgraphs/directive-and-comment-lines]

Input
([subgraphs/title-names-spaced-input.mmd](../tests/fixtures/er/subgraphs/title-names-spaced-input.mmd)):

```mmd
erDiagram
subgraph S ["T 1"x]
A
end
subgraph U [a"b"]
B
end
subgraph V [12 3.5]
C
end
```

Output
([subgraphs/title-names-spaced-output.mmd](../tests/fixtures/er/subgraphs/title-names-spaced-output.mmd)):

```mmd
erDiagram
  subgraph S["T 1" x]
    A
  end
  subgraph U[a "b"]
    B
  end
  subgraph V[12 3.5]
    C
  end
```

Input
([subgraphs/header-description-blocks-on-their-own-lines-input.mmd](../tests/fixtures/er/subgraphs/header-description-blocks-on-their-own-lines-input.mmd)):

```mmd
erDiagram
subgraph S accDescr {} accDescr {}
A
end
subgraph T [Title]   accDescr { }
B
end
subgraph U
accDescr {}
C
end
```

Output
([subgraphs/header-description-blocks-on-their-own-lines-output.mmd](../tests/fixtures/er/subgraphs/header-description-blocks-on-their-own-lines-output.mmd)):

```mmd
erDiagram
  subgraph S
    accDescr {}
    accDescr {}
    A
  end
  subgraph T[Title]
    accDescr {}
    B
  end
  subgraph U
    accDescr {}
    C
  end
```

### Direction

A direction line is `direction` and its value, with the text that mermaid.js
does not read before and after them. Each run of spaces and tabs inside that
text is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
except a run inside a text that a version that counts reads in quotes, which
stays as written; beside `direction` and beside the value, it stays only in a
name. Such a version reads the line as entities, so `"x   y" direction TB` names
the entity `x   y` there, which with one space can be the name of another entity
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Outside a name, one space stands between the text and `direction`, where they
were written apart, and between `direction` and the value, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and its text (Prettier prints `return  x` as
`return x;`); the value keeps the case in which it is written (`lr` stays `lr`),
since a version that counts reads the line as entities and draws `direction tb`
and `direction TB` differently (see
[Keywords in one case](./compatibility.md#keywords-in-one-case) and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

10.9.8 pairs the `"` of an ER diagram in order from its start, except those that
it reads into something longer: the value of `accTitle:` or `accDescr:`, which
runs to the end of the line, an `accDescr {` block, which runs to its `}`, and
in an attribute block a word of two `~` or more, which runs through the last `~`
of its line, so that in `A { x~y~" }` the `"` after the word starts a comment. A
`"` in a directive or a comment is not read, and one in a tag that mermaid.js
reads as `'` pairs with none. A run between the two `"` of a pair on one line
stays: 10.9.8 reads a name, an alias, a role, or a comment there. The whitespace
beside `direction` and beside the value stays only in a name, a pair outside an
attribute block whose first `"` follows neither a `:` nor a `[`. So
`"x   direction TB   y"` is printed as written,
`A ||--|| B : "x   y   direction   TB   z"` is printed
`A ||--|| B : "x   y direction TB z"`, and
`"a   b"   direction   TB   "c" ||--|| E : r` is printed
`"a   b" direction TB "c" ||--|| E : r`. Where a `"` pairs with none, 10.9.8
rejects the text, and no run stays for a pair. A pair over a line break, as a
role in quotes can be in some of the versions that count, is no name, since no
name holds a line break, but it takes its two `"`: in `B : "x direction`, a
comment line, and `TB" "a   b"`, `a   b` is a name and its run stays.

[fixture: direction/quoted-gaps-kept] [fixture:
direction/quoted-gaps-beside-a-directive-kept] [fixture:
direction/quoted-line-break-joined] [fixture:
direction/quoted-name-after-a-quote-that-starts-none-kept] [fixture:
direction/quoted-gaps-after-quoted-lines-collapsed] [fixture:
direction/quoted-gaps-after-a-relationship-collapsed] [fixture:
direction/quoted-gaps-beside-a-tag-mark-collapsed] [fixture:
direction/quoted-gaps-beside-a-tag-in-a-comment-kept] [fixture:
direction/quoted-gaps-after-a-dropped-semicolon-collapsed] [fixture:
direction/quoted-gaps-after-an-unclosed-direction-line-collapsed] [fixture:
direction/quoted-gaps-after-a-direction-line-with-other-text-kept] [fixture:
direction/quoted-gaps-beside-a-relationship-on-the-line-collapsed] [fixture:
direction/quoted-gaps-inside-a-pair-over-a-line-break-collapsed] [fixture:
direction/quoted-gaps-after-an-attribute-with-a-tilde-and-a-quote-kept]
[fixture: direction/quote-in-a-directive-or-a-comment-not-counted] [fixture:
direction/quoted-gaps-beside-a-hyphenated-name-collapsed] [fixture:
direction/quoted-name-beside-a-letter-outside-ascii-kept] [fixture:
direction/quoted-gaps-after-a-quote-in-an-accessibility-title-kept] [fixture:
direction/quoted-gaps-after-a-quote-in-an-accessibility-description-kept]
[fixture: direction/quoted-gaps-after-a-quote-in-a-description-block-kept]
[fixture: direction/quoted-gaps-after-a-comment-with-one-tilde-kept] [fixture:
direction/quoted-gaps-after-many-cardinalities-kept] [fixture:
direction/quoted-gaps-after-a-zero-or-more-mark-kept] [fixture:
direction/quoted-gaps-after-a-zero-or-more-keyword-kept] [fixture:
direction/quoted-gaps-after-a-one-keyword-kept] [fixture:
direction/quoted-gaps-after-a-block-of-a-hyphenated-name-kept] [fixture:
direction/quoted-comment-on-a-direction-line-kept] [fixture:
direction/quoted-gaps-beside-direction-in-a-role-collapsed] [fixture:
direction/quoted-gaps-beside-direction-in-an-alias-collapsed] [fixture:
direction/quoted-gaps-beside-direction-in-an-attribute-comment-collapsed]
[fixture: direction/gaps-outside-quotes-collapsed] [test: U+2028 between quotes
before the `direction` of an ER direction line] [test: U+2028 between direction
and its value inside quotes in an ER diagram] [test: U+2028 after the value
inside quotes on an ER direction line before a later direction line] [test:
U+2028 before the value inside quotes on an ER direction line before a later
direction line] [fixture: direction/unclosed-quote-collapsed] [fixture:
direction/quoted-pair-over-a-joined-line-break] [fixture:
direction/quoted-pair-over-a-joined-line-break-in-a-subgraph] [fixture:
direction/quoted-name-after-a-role-over-a-comment-line] [fixture:
direction/quoted-name-after-a-role-over-a-directive] [fixture:
direction/quoted-name-after-a-role-over-a-line-break-kept-for-a-tilde-word]
[fixture: direction/quoted-pair-over-a-line-break-kept-by-a-comment-line]
[fixture: direction/quoted-pair-over-a-line-break-kept-by-a-directive] [fixture:
direction/quoted-pair-over-a-line-break-kept-for-a-later-direction] [fixture:
direction/quoted-pair-over-a-line-break-kept-for-a-tilde-word] [test: U+2028
before a joined line break inside quotes on an ER direction line]

[fixture: direction/spacing] [fixture: direction/text-quoted-run-kept] [fixture:
direction/text-collapsed] [fixture: direction/text-inner-whitespace-collapsed]
[fixture: direction/text-both-sides-inner-whitespace-collapsed] [fixture:
direction/case-kept] [fixture: direction/case-bt-rl-kept]

In a run that does not stay, a U+2028 or U+2029 between `direction` and the
value is printed as that one space too, as
[section 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives a
whitespace character between two units, except where
[Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between direction and its value in an ER diagram]

A U+2028 or U+2029 in a direction line whose value is taken stays where the text
after it, up to the next U+2028, U+2029, or line break, holds `direction` and
then a value that mermaid.js tries before the value of the line, also where the
whitespace between the two holds a line break, a U+2028, or a U+2029. Directives
are left out. mermaid.js tries `TB`, `BT`, `RL`, and `LR` in this order, in any
case, and the first of them that the line holds gives the direction. With a
space in place of the character, `direction LR`, U+2028, and `[direction TB]`
would give the direction `TB`.

[test: U+2028 in a direction line before a value that is tried first, in an ER
diagram] [test: U+2028 before the value of an ER direction line with a later
direction, before a later direction comment] [test: U+2029 in a direction line
before a value that is tried first, in an ER diagram] [test: U+2028 in a
direction line before `BT`, in an ER diagram] [test: U+2028 in a direction line
before `RL`, in an ER diagram] [test: U+2028 in a direction line before a value
in lower case, in an ER diagram] [test: U+2028 in a direction line before a
`direction` whose value stands after another U+2028, in an ER diagram] [test:
U+2028 in a direction line before a `direction` that holds a directive, in an ER
diagram] [test: U+2028 in a direction line before a value that is tried later,
in an ER diagram] [test: U+2028 in a direction line before the same value, in an
ER diagram] [test: U+2028 in a direction line before a value past the next
U+2028, in an ER diagram] [test: U+2028 in a direction line before a `direction`
whose value stands after a U+2029, in an ER diagram] [test: U+2028 in a
direction line before a value past the next U+2029, in an ER diagram] [test:
U+2028 in a direction line before a value past the next line break, in an ER
diagram] [test: U+2028 in a direction line of a subgraph before a value that is
tried first, in an ER diagram] [test: U+2028 in a direction line before a
`direction` whose value stands after a line break, in an ER diagram]

The value of a direction line is taken where no other direction line follows it
among the statements of the diagram, or of the subgraph that holds it, not
counting those of nested subgraphs. A direction line that starts with `%%` and
is printed on a line of its own, where it is a comment (see
[Statements one per line](#statements-one-per-line)), is not counted. Where it
is printed so because the space gives the line before it its value, that line is
printed with the space. Elsewhere this does not apply.

[test: U+2028 in a direction line that another follows, in an ER diagram] [test:
U+2028 in a direction line that follows another, in an ER diagram] [test: two
direction lines with a U+2028 that a third follows, in an ER diagram] [test:
U+2028 in a direction line that another with a U+2028 follows, in an ER diagram]
[test: U+2028 in a direction line that another follows in its subgraph, in an ER
diagram] [test: U+2028 in a direction line of a subgraph that one outside it
follows, in an ER diagram] [test: U+2028 in a direction line that only one in a
subgraph follows, in an ER diagram] [test: U+2028 in a direction line of a
subgraph that only one in a nested subgraph follows, in an ER diagram] [test:
U+2028 in a direction line of a subgraph before one with the same id, in an ER
diagram] [test: U+2028 in a direction line before a `%%` line that is printed as
a comment, in an ER diagram] [test: U+2028 in a direction line before a `%%`
line that stays on its line, in an ER diagram] [test: ER: puts a direction line
that starts with %% on a line of its own where a space gives its value to the
line before]

It does not apply either where the gap between `direction` and the value is not
printed on one line, as where a comment line stands there, or a directive with a
line break beside it, or where a U+2028 or U+2029 stays there: what starts at
the first `direction` cannot reach the later one across it. A line break inside
a directive does not count, since mermaid.js removes the directive before it
reads the line. A line break there that is printed as a space, with the U+2028
and U+2029 beside it, does not stop the line.

[test: U+2028 in a direction line after a kept U+2028 before its value, in an ER
diagram] [test: U+2028 in a direction line after a comment line before its
value, in an ER diagram] [test: U+2028 in a direction line after a U+2028 and a
line break before its value, in an ER diagram] [test: U+2028 in a direction line
after a line break before its value, in an ER diagram] [test: U+2028 in a
direction line after a directive and a line break before its value, in an ER
diagram] [test: U+2028 in a direction line after a U+2029, a directive, and a
line break before its value, in an ER diagram] [test: U+2028 in a direction line
after a directive before its value, in an ER diagram] [test: U+2028 in a
direction line after a directive that holds a line break before its value, in an
ER diagram] [test: U+2029 in a direction line after a line break that a
semicolon keeps before its value, in an ER diagram]

A value written on a later line is printed after `direction` on one line, save
where one line would give another direction, let the statement take a later
line, or split its direction line, as said below. Rules 1 to 3 give that line
break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: direction/value-on-next-line-joined] [corpus fixture:
er/lex-direction-value-next-line]

Where closed directives stand between `direction` and a `;` that the line rule
ignores, the line breaks after the `;` are joined too, as a space is:
`style:#a direction %%{x}%%;`, a line break, and `LR` is printed
`style:#a direction %%{x}%%; LR`, as the statement is when written with a space
there. A U+00A0 before the line break, and a U+2028, a U+2029, or a U+00A0 in
the indentation of the value, go with the line break, while a U+2028 or a U+2029
before it keeps the text as written. Where the `;` stands before the directives,
they end the line, and the line break stays.

[fixture: direction/value-after-a-directive-and-an-ignored-semicolon-joined]
[fixture:
direction/value-after-a-touching-directive-and-an-ignored-semicolon-joined]
[fixture: direction/value-after-two-directives-and-an-ignored-semicolon-joined]
[fixture:
direction/value-after-a-directive-an-ignored-semicolon-and-an-empty-line-joined]
[fixture:
direction/value-after-a-directive-an-ignored-semicolon-and-a-comment-line-kept]
[fixture:
direction/value-after-a-directive-an-ignored-semicolon-and-a-directive-that-starts-its-line-kept]
[fixture: direction/value-after-an-ignored-semicolon-and-a-directive-kept]
[test: U+2028 in the indentation of the value after a directive and an ignored
`;`, in an ER diagram] [test: U+2029 in the indentation of the value after a
directive and an ignored `;`, in an ER diagram] [test: U+00A0 in the indentation
of the value after a directive and an ignored `;`, in an ER diagram] [test:
U+00A0 before the line break after a directive and an ignored `;` of a direction
line, in an ER diagram] [test: U+2028 before the line break after a directive
and an ignored `;` of a direction line, in an ER diagram] [test: U+2029 before
the line break after a directive and an ignored `;` of a direction line, in an
ER diagram]

The line breaks between `direction` and the value stay where one line would give
another direction: where the text from the value up to the next U+2028, U+2029,
or line break holds `direction` and then a value that mermaid.js tries before
the value of the line, also where the whitespace between the two holds a line
break, a U+2028, or a U+2029. Directives and a `;` that the line rule ignores
are left out. The lines that stay take the usual continuation indentation,
without spaces or tabs at their ends. So `direction`, a line break, and
`LR direction TB` is printed on two lines, since `direction LR direction TB`
gives the direction `TB`, while `TB direction LR` on the later line is joined.

[fixture: direction/value-before-one-tried-first-kept] [fixture:
direction/value-before-one-tried-later-joined] [fixture:
direction/values-before-ones-tried-first-in-subgraphs-kept] [fixture:
direction/values-before-ones-tried-later-in-subgraphs-joined] [fixture:
direction/value-before-one-tried-first-on-a-later-line-kept] [fixture:
direction/value-before-one-tried-first-after-an-empty-line-kept] [fixture:
direction/value-before-one-tried-first-with-a-directive-kept] [fixture:
direction/value-before-one-tried-first-with-a-semicolon-kept] [fixture:
direction/value-before-one-tried-first-after-a-description-block-kept] [fixture:
direction/percent-value-before-one-tried-first-after-an-attribute-block-kept]
[test: U+2028 after the value on a later line, before a `direction` with a value
that is tried first, in an ER diagram] [test: U+2029 past a `direction` with a
value that is tried first on the line of the value, in an ER diagram] [fixture:
direction/value-before-a-split-one-tried-first-kept]

They are not kept for the direction where the line does not give it: where
another direction line follows among the statements of the diagram, or of the
subgraph that holds it, and where the line starts with `%%` and is printed as a
comment. The last direction line gives the direction, also one that starts with
`%%`: it stays on its line where the direction would change without it (see
[Statements one per line](#statements-one-per-line)).

[fixture: direction/value-that-a-later-direction-follows-joined] [fixture:
direction/value-before-a-percent-line-with-its-value-joined] [fixture:
direction/value-before-a-percent-line-with-the-joined-value-joined] [fixture:
direction/value-before-a-percent-line-with-a-third-value-joined] [fixture:
direction/value-before-a-percent-line-on-a-semicolon-line-joined] [fixture:
direction/percent-value-before-one-tried-first-that-is-a-comment-joined]
[fixture:
direction/percent-value-before-one-tried-first-on-a-semicolon-line-kept]

The line breaks between `direction` and the value also stay where one line would
let a `direction` on the line of the value take a later line: where only
whitespace and comment lines stand between that `direction` and a value on a
later line that is, in any case, the value of the statement or one that
mermaid.js tries before it, and no U+2028 or U+2029 stands between the value of
the statement and that `direction`. Directives and a `;` that the line rule
ignores are left out. On one line, mermaid.js would read the value on the later
line as the direction, together with the rest of its line, so what that line
states would be lost or the direction would change. This holds for every
direction statement, also one that is not the last. A line that starts with `%%`
and is printed as a comment takes no later line, so it is joined. So
`direction`, a line break, `LR direction`, a line break, and a relationship that
starts with `LR` keeps its line breaks, while `TB direction` in the place of
`LR direction` is joined, since mermaid.js tries `TB` first.

[fixture: direction/value-before-a-later-line-with-the-same-value-kept]
[fixture:
direction/value-before-a-later-line-with-the-same-value-in-lower-case-kept]
[fixture:
direction/value-before-a-later-line-with-one-tried-first-that-a-direction-follows-kept]
[fixture: direction/value-before-a-later-line-with-one-tried-later-joined]
[fixture: direction/value-before-the-same-value-after-an-empty-line-kept]
[fixture: direction/value-before-the-same-value-after-a-comment-line-kept]
[fixture: direction/value-before-the-same-value-after-a-directive-line-kept]
[fixture: direction/value-before-the-same-value-after-an-ignored-semicolon-kept]
[fixture:
direction/value-before-the-same-value-after-a-direction-that-an-ignored-semicolon-splits-kept]
[fixture:
direction/value-before-the-same-value-after-a-direction-that-a-directive-splits-kept]
[fixture:
direction/value-before-text-and-a-later-line-with-the-same-value-joined]
[fixture: direction/value-before-a-direction-at-the-end-of-the-text-joined]
[fixture: direction/percent-value-before-a-later-line-with-the-same-value-kept]
[fixture:
direction/percent-value-before-a-later-line-with-the-same-value-that-is-a-comment-joined]
[test: U+2028 past the `direction` that ends the line of the value, before a
later line with that value, in an ER diagram] [test: U+2029 past the `direction`
that ends the line of the value, before a later line with that value, in an ER
diagram] [test: U+2028 before the `direction` that ends the line of the value,
before a later line with that value, in an ER diagram] [test: U+2029 before the
`direction` that ends the line of the value, before a later line with that
value, in an ER diagram]

The line breaks between `direction` and the value also stay where one line would
split its `direction` or its value by a `;` that the line rule ignores, as
`direc;tion` is split in a line that holds `style:#a`. mermaid.js reads through
that `;`, but the formatter reads such a line as a syntax error, so the
formatted text could not be formatted again. This holds for every direction
statement. So `direction`, a line break, and `LR style:#a direc;tion LR` keeps
its line breaks, while `TB style:#a direc;tion LR` on the later line is joined,
since mermaid.js takes `TB` first, and so is
`LR style:#a direc;tion LR direction LR`, since mermaid.js takes the last
`direction` of the line.

[fixture: direction/value-before-a-split-same-one-kept] [fixture:
direction/value-before-the-same-one-with-a-split-value-kept] [fixture:
direction/value-before-a-split-one-before-a-later-direction-statement-kept]
[fixture: direction/value-before-a-split-one-tried-later-joined] [fixture:
direction/value-before-a-split-one-before-a-whole-one-joined] [fixture:
direction/percent-value-before-a-split-one-kept]

A direction line with a comment, or a directive that starts a line, keeps its
line breaks and indents structural continuations one level deeper, as
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
a gap of a kind that Prettier does not have the form that the other diagram
types print for it: [sequence](./sequence.md#multi-line-statements) keeps such
line breaks. A line break after a directive that ends a line stays too (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
Lines that a comment line after U+2028 or U+2029 joins stay as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[fixture: direction/directive-and-comment-line-kept] [fixture:
direction/comment-and-empty-line-kept] [fixture:
direction/directive-at-line-end-kept] [test: an empty line after a comment line
after U+2028 after direction, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2029 after direction, and the
rest of the statement on the next line]

Input
([direction/text-collapsed-input.mmd](../tests/fixtures/er/direction/text-collapsed-input.mmd)):

```mmd
erDiagram
x   direction  RL   y  z
A ||--o{ B : x direction LR
direction LR %% c
direction LR;
direction LRX
```

Output
([direction/text-collapsed-output.mmd](../tests/fixtures/er/direction/text-collapsed-output.mmd)):

```mmd
erDiagram
  x direction RL y z
  A ||--o{ B : x direction LR
  direction LR %% c
  direction LR;
  direction LRX
```

Input
([direction/case-kept-input.mmd](../tests/fixtures/er/direction/case-kept-input.mmd)):

```mmd
erDiagram
DIRECTION lr
Direction Tb
```

Output
([direction/case-kept-output.mmd](../tests/fixtures/er/direction/case-kept-output.mmd)):

```mmd
erDiagram
  DIRECTION lr
  Direction Tb
```

### Styles and classes

Name and class lists use a comma that touches the name before it and has one
space after it, as Prettier prints a comma where mermaid.js reads the list the
same. The first style stands after one space:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between values that follow one another, as Prettier prints CSS
`margin: 1px    2px` as `margin: 1px 2px`. For ordinary single-line
property/value styles in `style` or `classDef`, put no space before the first
colon of each style and one before its nonempty value; separate styles with a
comma and one following space: the colon of a style is the colon of a key
(`fill: #f00` in a style, see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)), and a comma
has no whitespace before it and one space after it
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs). Print a run of spaces or tabs between two words of a style as one space,
in a style with a `:` and in one without: `stroke-dasharray:  5    5` becomes
`stroke-dasharray: 5 5`, and `4px    wide` becomes `4px wide`. Rule 1 gives that
one space, the space it gives between values that follow one another (see
above). Whether whitespace stands between two words stays as written:
`fill #f00` and `fill#f00` are kept apart, since a word that touches the next
stays touching, as a gap does elsewhere (see [Directives](#directives)), and
joining the words would hide where one word ends. Mermaid concatenates the
native style units whatever whitespace separates them: `stroke-dasharray: 5 5`
still means `stroke-dasharray:55`, so the Db does not change. For example,
`fill   : navy, stroke  : black` becomes `fill: navy, stroke: black`. A header
or exterior line break that ordinarily joins does not delay this spacing until
another formatting. A comment or a directive before the first style does not
keep the styles from being printed so. Style interiors containing line
separators outside a directive or a comment from the first style on, a directive
between the `,` that starts a style and its `:`, with only spaces and tabs
around it, and statements on whose lines a `;` that the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores stays retain the existing style layout: with a space added after a `:`,
the rule could ignore it no longer. On a line that a comment line joins,
[Attribute spacing](#attribute-spacing) says how the styles are spaced. Any
other `;` that stays is read the same whatever spaces the styles get, so it
keeps no style as written: `STYLE A fill:#f00;`, where the rule does not read
the keyword and the `;` ends the entity `#f00;`, is printed
`STYLE A fill: #f00;`
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). Any other
directive inside the statement does not keep its styles as written: the
directive stays where it stands, and since mermaid.js reads the styles without
it, their gaps are printed, except that a `:` keeps the whitespace around it
where a directive ends the name before it, stands beside it, or starts the
value. A directive beside a `,` between two styles stays there, and the gap on
each side of it is printed as it is without the directive:
`style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is printed
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a directive
separates no two styles:
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. The keywords `style`
and `classDef` keep the case in which they are written (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)).

[fixture: styles-and-classes/style-comma-beside-directive] [fixture:
styles-and-classes/styles-after-directive] [fixture:
styles-and-classes/style-unit-padding] [fixture:
styles-and-classes/class-def-names] [fixture: styles-and-classes/style-names]
[fixture: styles-and-classes/class-lists] [fixture:
styles-and-classes/styles-as-written] [fixture:
styles-and-classes/style-inner-whitespace-collapsed] [fixture:
styles-and-classes/style-words-run-spaced] [fixture:
styles-and-classes/style-words-touching-kept] [fixture:
styles-and-classes/style-words-directive] [fixture:
styles-and-classes/style-beside-a-semicolon-that-stays] [fixture:
directives/style-touching-kept]

A style that starts with the `:` is printed as any other: one space after the
`:`, and the runs between its words as one space, as rule 1 gives for spaces and
tabs (see above). `style A :  red   x` is printed `style A : red x`.

[fixture: styles-and-classes/style-colon-first-run-spaced] [fixture:
styles-and-classes/keyword-case-one-form] [fixture:
styles-and-classes/keyword-case-semicolon-line-kept]

Where a style starts with `::`, as in `style A ::b`, the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `style A : :b`; where
nothing follows the first `:`, as in `style A :`, no space is added after it.

[fixture: styles-and-classes/style-colon-at-start-forms]

A style that starts with the `:` after a `,` is printed in the same form: the
`,` has no whitespace before it and one space after it, and the `:` has one
space after it where its value is not empty
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as above). `style A fill:red,:b` and `style A fill:red ,  :  b` are printed
`style A fill: red, : b`. In `style A fill:red,::b` the first `:` is the colon
of the empty name and `:b` is its value, so it is printed
`style A fill: red, : :b`; where nothing follows the `:`, as in
`style A fill:red,:`, no space is added after it. A directive between the `,`
and the `:`, with only spaces, tabs, and line breaks that the formatter joins,
with the indentation after them, around it, leaves the styles of the statement
as written.

[fixture: styles-and-classes/style-colon-after-comma-touching] [fixture:
styles-and-classes/style-colon-after-comma-spaced] [fixture:
styles-and-classes/style-colon-after-comma-empty-value-and-double-colon]
[fixture: styles-and-classes/style-colon-after-comma-directive-kept] [fixture:
styles-and-classes/style-colon-after-comma-directive-joined] [test: a directive
between a comma and a colon of an ER style, before a joined line that U+00A0
indents]

A `classDef` or `style` statement written over lines, with whitespace after a
keyword or a name that takes the line break, is printed on one line, as
[state](./state.md#multi-line-statements) prints a `classDef` or `style`
statement written over lines (rule 2).

[fixture: styles-and-classes/over-lines-joined]

Whitespace at the end of the last style takes the line feed after it, and the
next line goes on in the style: `classDef a fill:red `, a line break, and `A`
define the style `fill:redA` and no entity A. So such a statement is kept as
written, with the whitespace and the line that it takes, and the line stays at
the column written: the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, with no spaces
or tabs at the end of the line, makes `A` an entity, which some of the versions
that count draw (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Joining the two lines (`classDef a fill:red A`) would give the same Db and would
show how mermaid.js reads them, but the printer does not interpret the
statement. A directive after the last style takes the whitespace beside it in
the same way: the statement is kept as written where whitespace stands before
the directive or after it, and formatted as usual where the directive touches
the last style and no whitespace follows it on its line
(`classDef a fill:red%%{init: {}}%%`).

[fixture: styles-and-classes/trailing-whitespace-takes-next-line] [fixture:
styles-and-classes/directive-before-next-line] [fixture:
styles-and-classes/directive-touching-last-style] [fixture:
styles-and-classes/comment-line-inside-kept] [corpus fixture:
er/lex-classdef-space-before-line-feed] [corpus fixture:
er/lex-style-tab-before-line-feed]

A vertical tab and a form feed at the end of the last style take the line feed
in the same way, since the style context reads every whitespace character
between units, and the statement is kept in the same way.

[test: keeps a vertical tab and a form feed at the end of the classDef of an ER
diagram]

Line-ending semicolons follow
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement).
An ending unit after directives follows that section too.

[fixture: styles-and-classes/ending-semicolon-rules]

The line rule ignores the `;` only when no whitespace lies between the `:` and
the `#`. Where the rule does not apply, `#f00;` is an entity, so removing the
`;` would change the drawing: `style A fill: #f00;` keeps its space and
semicolon.

[fixture: styles-and-classes/space-after-colon-before-hash-kept]

Input
([styles-and-classes/class-def-names-input.mmd](../tests/fixtures/er/styles-and-classes/class-def-names-input.mmd)):

```mmd
erDiagram
classDef a ,b ,  c fill:red
classDef default fill:#f9f,stroke-width:4px
```

Output
([styles-and-classes/class-def-names-output.mmd](../tests/fixtures/er/styles-and-classes/class-def-names-output.mmd)):

```mmd
erDiagram
  classDef a, b, c fill: red
  classDef default fill: #f9f, stroke-width: 4px
```

Input
([styles-and-classes/styles-as-written-input.mmd](../tests/fixtures/er/styles-and-classes/styles-as-written-input.mmd)):

```mmd
erDiagram
classDef a fill : #f9f , stroke:#333
style id1 fill:#bbf,stroke:#f66,stroke-dasharray: 5 5
style  id2   fill:red   ,   stroke:blue
```

Output
([styles-and-classes/styles-as-written-output.mmd](../tests/fixtures/er/styles-and-classes/styles-as-written-output.mmd)):

```mmd
erDiagram
  classDef a fill: #f9f, stroke: #333
  style id1 fill: #bbf, stroke: #f66, stroke-dasharray: 5 5
  style id2 fill: red, stroke: blue
```

Input
([styles-and-classes/ending-semicolon-rules-input.mmd](../tests/fixtures/er/styles-and-classes/ending-semicolon-rules-input.mmd)):

```mmd
erDiagram
classDef a fill:red;
A
classDef b fill:red ;
B
style C fill:blue;
style D fill:blue%%{init: {}}%%;
```

Output
([styles-and-classes/ending-semicolon-rules-output.mmd](../tests/fixtures/er/styles-and-classes/ending-semicolon-rules-output.mmd)):

```mmd
erDiagram
  classDef a fill: red
  A
  classDef b fill: red
  B
  style C fill: blue
  style D fill: blue%%{init: {}}%%
```

### Accessibility statements

The [line rule](./compatibility.md#lines-that-hold-a-) ignores the `;` in
`accDescr {style:#x};` both as written and in the
[one-line colon form](./compatibility.md#a-description-block-on-one-line)
`accDescr: style:#x;`, and the formatter prints the block as
`accDescr: style:#x`, without it (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). In
`A["style:"]accDescr{# d};`, the space after `accDescr:` would separate the `:`
of `style:` from the `#` and add the `;` to the description. The whole line
stays as written.

[fixture: accessibility-statements/block-trailing-ignored-semicolon] [fixture:
accessibility-statements/block-opening-gap]

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it, as the colon of a key does (see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)); the text is
without the whitespace at its ends (for the description, see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).
A run of spaces and tabs inside the text of an `accDescr` is printed as one
space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: accessibility-statements/title-and-description] [fixture:
accessibility-statements/accdescr-runs-collapsed] [fixture:
accessibility-statements/block-runs-collapsed] [corpus fixture:
er/db-acc-title-trailing-space] [corpus fixture: er/db-acc-title-spaces]

The runs of spaces and tabs inside the value of an `accTitle` stay as written,
since every version that counts draws them in the title that the browser shows
as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: accessibility-statements/title-runs-kept] [test: er accTitle runs
beside U+2028, U+2029, and U+00A0]

A text written on a later line is printed after the `:` on one line, as rule 1
gives below, and a comment line before it keeps the line breaks of the
statement, and the comment and the text stand one level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. A comment takes the rest of its line, as a line comment
does in Prettier, so the text after it stands on the next line: mermaid.js gives
`accTitle: %% a comment line T` the SVG title `%% a comment line T`. The colon
of `accTitle` and `accDescr` is the colon of a key (the title and the
description of a diagram in
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the form
`accTitle: text`: no whitespace before the colon, for spaces and tabs, and one
space after it, for spaces, tabs, and line breaks, so a text written on a later
line follows the colon. The colon is printed after the keyword too where it was
written on a later line. Where a comment line stands before the text, the line
breaks stay and the comment and the text stand one level deeper, as said above.

[fixture: accessibility-statements/text-on-next-line-joined] [fixture:
accessibility-statements/text-with-comment-line-kept] [corpus fixture:
er/lex-acc-title-line-feed-after-colon] [fixture:
multi-line-statements/acc-colon-and-brace-joined]

Later text lines of an ordinary `accDescr { ... }` block stand one level inside
the line that holds the `{`, replacing only ASCII spaces and tabs immediately
after LF. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this
level: mermaid.js reads these lines without their indentation, so they are lines
inside a block, one level deeper than the line that opens it. The description
setter drops that indentation; directive interiors stay written (see
[Description block indentation](./compatibility.md#description-block-indentation),
which states the level and why replacing the indentation keeps the description).
Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. The spaces and tabs at the end of each line of text are dropped (the Db
of the pinned version holds them: `x`, two spaces, a line break, and `y` give
another accDescr than `x`, a line break, and `y`, which is an exception of the
kind that
[Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block)
defines). That section also says where they stay. A line of whitespace only
becomes an empty line. Rule 1 keeps the line breaks between the lines of text.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body. The spaces and tabs at the
end of the last line of text are dropped where the closer stands on a line of
its own and printed as one space where the closer follows on that same line,
since extra spaces before the closer add no information and look accidental.
Inside a subgraph the lines are printed the same way: mermaid.js also adds the
text to the members of the subgraph, which draws nothing unless it is a name of
the diagram, and a text that is a name of the diagram, as written or as it would
be printed, keeps its whitespace (see
[Description blocks inside a subgraph or a flow](./compatibility.md#description-blocks-inside-a-subgraph-or-a-flow)).
A directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

The spaces and tabs at the end of a comment line of the block are dropped, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops them after a
comment: mermaid.js removes the line before it reads the text.

[fixture: multi-line-values/accdescr-block-comment-line-spaces-in-subgraph]

[fixture: er/accessibility-statements/blank-lines-at-the-ends-dropped] [fixture:
er/accessibility-statements/blank-line-run-collapsed] [fixture:
er/accessibility-statements/blank-line-run-in-subgraph-collapsed] [fixture:
er/accessibility-statements/first-line-in-subgraph-aligned] [fixture:
er/accessibility-statements/blank-lines-at-the-ends-in-subgraph-dropped]
[fixture: er/accessibility-statements/comment-lines-in-subgraph-aligned]
[fixture: er/accessibility-statements/directive-line-in-subgraph-aligned]
[fixture:
er/accessibility-statements/directive-lines-at-the-ends-in-subgraph-aligned]
[fixture: er/accessibility-statements/whitespace-line-in-subgraph-emptied]
[fixture:
er/accessibility-statements/whitespace-lines-at-the-ends-in-subgraph-dropped]
[corpus fixture: er/db-subgraph-nodes-acc-descr-block-blank-lines] [corpus
fixture: er/db-subgraph-nodes-acc-descr-block-edge-blank-lines] [corpus fixture:
er/lex-subgraph-nodes-acc-descr-block-comment-line] [corpus fixture:
er/lex-subgraph-nodes-acc-descr-block-directive-line] [corpus fixture:
er/db-subgraph-nodes-acc-descr-block-lines] [fixture:
accessibility-statements/block-trailing-whitespace] [fixture:
accessibility-statements/block-trailing-whitespace-closer-on-the-text-line]
[fixture: accessibility-statements/block-trailing-whitespace-in-a-subgraph]
[fixture:
accessibility-statements/block-trailing-whitespace-closer-on-the-text-line-in-a-subgraph]
[fixture: accessibility-statements/block-inline-closer-end-of-text] [test:
U+2028 at the inline closing edge of a multiline ER description] [test: U+2029
at the inline closing edge of a multiline ER description]

A directive that is not closed in such a block is printed as in
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins),
which also says what the formatter keeps where the closer goes on the line of
the directive. The line of the directive itself is printed as any other
directive line of the block.

[fixture: accessibility-statements/unclosed-directive-line-at-the-start]
[fixture: accessibility-statements/unclosed-directive-line-among-the-text]
[fixture:
accessibility-statements/unclosed-directive-line-before-the-closer-aligned]
[fixture:
accessibility-statements/unclosed-directive-line-at-the-start-in-subgraph-aligned]
[fixture:
accessibility-statements/unclosed-directive-line-among-the-text-in-subgraph-aligned]
[fixture:
accessibility-statements/unclosed-directive-line-before-the-closer-in-subgraph-aligned]

A separate `}` stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block.

[fixture: accessibility-statements/block-lines-kept] [fixture:
accessibility-statements/block-comment-and-empty-lines-kept]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility-statements/block-text-on-opening-line]

An empty block is a statement of its own that keeps any prior description in the
Db. It prints `{}` internally: `accDescr { }` becomes `accDescr {}`, including
whitespace runs, line breaks and an NBSP-only interior.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that for an
interior of spaces and tabs, as Prettier prints `x = { }` as `x = {}`. An
already empty interior stays empty, and the keyword and opening brace have one
space between them: rule 1 gives one space for spaces and tabs before the `{`
that opens a block (`class A{}` is printed `class A {}`), as
[gantt](./gantt.md#empty-description-blocks) and
[journey](./journey.md#empty-description-blocks) print one space there. No text
needs surrounding whitespace, so the Db-equal choice follows
[flowchart's accessibility lines](./flowchart.md#accessibility-lines), agentflow
and usecase.

[test: accessibility revisions: er empty-description-nbsp]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. Ordinary standalone trivia aligns inside the block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts these comment
lines one level inside the block, as lines inside a block whose indentation the
Db does not hold, also in a block without text, as
[flowchart](./flowchart.md#multi-line-values) does. Its `}` stands at the level
of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level, as Prettier prints the closing line at the level of the line that opens a
block. A block that holds a directive keeps its contents. A block on one line
that holds only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[fixture: accessibility-statements/empty-blocks] [fixture:
accessibility-statements/empty-block-with-directive-or-comment-line] [corpus
fixture: er/gram-acc-descr-block-empty]

The lexer reads a line as a direction line before it reads the statements that
follow it, but after `accTitle` and `accDescr`: `accTitle: direction LR` at the
first column is a title, and after an indentation it is a direction line with
the text `accTitle:` before `direction`. So an `accTitle`, `accDescr:` or
`accDescr {` statement whose first printed line holds `direction`, one or more
whitespace characters, line feeds included, and one of `TB`, `BT`, `RL`, and
`LR`, in any case, keeps the first column, also in a subgraph, because indenting
`accTitle: direction LR` changes the accessible text in some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The line is judged as the lexer reads it, without the directives, which
mermaid.js removes before the lexer reads the text: `dir%%{init: {}}%%ection LR`
is `direction LR`, and a directive between `direction` and the value is no
whitespace, so `direction%%{init: {}}%%LR` is `directionLR` and not a direction
line. The value needs no word boundary after it, and may stand on a later line,
which the statement does not hold. The first printed line is the one that
counts: a text written on a later line is brought to the `:` (see
[Multi-line statements](#multi-line-statements)), so `accTitle:`, a line break,
and `direction LR` are printed `accTitle: direction LR` at the first column,
also where `accTitle:` was written after an indentation: indenting
`accTitle: direction LR` changes the accessible text in some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The comment lines and the directives between `direction` and the value are
skipped, as the lexer reads the text without them (diagrams/er.md, Trivia
between units), and so are empty lines. Where no direction follows, the
statement is indented as any other. The line counts as a whole: where other
statements follow on it (`accDescr {x}; accDescr {direction RL}`), the
`direction` in them counts too, as the lexer reads the whole line from its
start. A directive before the `:` changes none of this.

[fixture:
accessibility-statements/semicolon-line-with-direction-text-first-column]
[fixture: accessibility-statements/first-column-for-direction-text] [fixture:
accessibility-statements/first-column-direction-case-insensitive] [fixture:
accessibility-statements/first-column-value-touching-text] [fixture:
accessibility-statements/first-column-tab-before-value] [fixture:
accessibility-statements/first-column-value-on-next-line] [fixture:
accessibility-statements/first-column-value-after-comment-line] [fixture:
accessibility-statements/first-column-value-after-directive-line] [fixture:
accessibility-statements/first-column-value-after-blank-line] [fixture:
accessibility-statements/first-column-text-brought-to-the-colon] [fixture:
accessibility-statements/first-column-text-brought-to-the-colon-in-subgraph]
[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-from-indentation]
[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-from-indentation-directive]
[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-with-semicolon]
[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-after-directive]
[test: U+2028 between a directive and the colon of an accessibility title before
a direction in an ER diagram] [test: U+2029 between a directive and the colon of
an accessibility title before a direction in an ER diagram] [fixture:
accessibility-statements/first-column-directive-inside-direction] [fixture:
accessibility-statements/first-column-directive-over-lines-before-direction]
[fixture:
accessibility-statements/indented-when-directive-takes-the-space-before-value]
[fixture:
accessibility-statements/first-column-block-directive-inside-direction]
[fixture:
accessibility-statements/first-column-block-directive-over-lines-before-direction]
[fixture:
accessibility-statements/indented-block-when-directive-takes-the-space-before-value]
[fixture:
accessibility-statements/first-column-description-directive-over-lines-before-direction]
[fixture: accessibility-statements/indented-when-no-direction-follows] [fixture:
accessibility-statements/direction-text-on-later-line-indented] [fixture:
accessibility-statements/block-text-moved-off-the-line-indented] [corpus
fixture: er/lex-acc-title-direction] [corpus fixture:
er/lex-acc-descr-block-direction] [corpus fixture: er/lex-direction-lower-case]
[corpus fixture: er/lex-direction-value-glued] [corpus fixture:
er/lex-direction-value-tab] [corpus fixture: er/lex-direction-value-next-line]

An `accTitle:` or `accDescr:` statement that stands after another statement on
its line takes a line of its own, as every statement does, and where its text
goes to the `:` and then holds `direction` it starts at the first column, as
above. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts each
statement of a block on a line of its own, as Prettier prints the statements of
a block.

[fixture: accessibility-statements/direction-text-statement-on-its-own-line]
[fixture: accessibility-statements/direction-text-after-block-on-its-line]

Where the line that such a statement starts on, or the line of its text, holds a
`;` or a `%%`, it keeps its text on the next line, and the whitespace inside the
line is formatted as usual, so `A    accTitle:` is `A accTitle:`. A line that
starts with `accTitle` or `accDescr`, also after a directive, keeps its
indentation as written, since at the first column `accTitle: direction LR` is a
title and after an indentation it is a direction line. A line that starts with
another statement is indented as any line: an `accTitle` or `accDescr` after it
is not at the start of the line either way. A `;` is read with the whole line,
and a directive is printed on the line of its statement, where mermaid.js
removes it and reads a statement that follows it as one after an indentation. A
directive that stands before the statement on its line is printed once, whether
it is a directive that is not closed, which takes the next line, or a closed
directive on the same line.

[fixture: accessibility-statements/direction-text-after-unclosed-directive]
[fixture:
accessibility-statements/direction-text-after-directive-at-line-start-kept]
[fixture:
accessibility-statements/direction-text-with-semicolon-after-a-statement-kept]
[fixture:
accessibility-statements/direction-text-after-closed-directive-on-the-line]
[fixture: accessibility-statements/direction-text-of-accdescr-after-directive]
[fixture:
accessibility-statements/direction-text-whitespace-in-the-line-formatted]

The closed directives before a `}` or an `end` that starts a line, one that is
not closed before a closed one, and the text of a description block before a `}`
that goes to a line of its own are printed on the lines before it, so they are
not on the line of a statement that follows the closing: where no `;` and no
other `%%` stands from the closing to the end of the line on which the text of
the statement ends, the statement takes a line of its own at the first column.

[fixture: accessibility-statements/direction-text-after-directive-before-end]
[fixture: accessibility-statements/direction-text-after-directive-before-brace]
[fixture:
accessibility-statements/direction-text-after-unclosed-and-closed-directives-before-end]
[fixture:
accessibility-statements/direction-text-after-block-with-a-semicolon-before-its-brace]
[fixture:
accessibility-statements/direction-text-after-directive-before-two-ends]
[fixture:
accessibility-statements/direction-text-after-directive-with-semicolon-before-end]
[fixture:
accessibility-statements/direction-text-of-accdescr-after-directive-before-end]
[fixture: accessibility-statements/direction-text-after-directive-after-end]
[fixture:
accessibility-statements/direction-text-after-two-directives-before-end]
[fixture:
accessibility-statements/direction-text-after-multi-line-directive-before-end]
[fixture:
accessibility-statements/direction-text-after-directive-and-statement-after-end]
[fixture:
accessibility-statements/direction-text-after-directive-and-statement-after-brace]
[fixture:
accessibility-statements/direction-text-after-directive-before-attribute-type-end]
[fixture:
accessibility-statements/direction-text-after-unclosed-directive-before-end]
[fixture:
accessibility-statements/direction-text-with-comment-after-directive-before-end]
[fixture:
accessibility-statements/direction-text-with-semicolon-after-directive-and-end]

The spaces and tabs between a directive and an accessibility line or a
description block that stays on the line of the header, of another statement, or
of a closing are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: accessibility-statements/directive-on-the-line-of-the-closing-spaced]
[fixture: accessibility-statements/directive-on-the-line-of-the-header-spaced]
[fixture: accessibility-statements/directive-on-the-line-of-a-statement-spaced]
[fixture: accessibility-statements/directive-before-spaced-upper-case-colon]
[fixture: accessibility-statements/directive-before-text-that-is-no-statement]
[fixture: accessibility-statements/direction-text-after-directive-after-end]
[fixture:
accessibility-statements/directive-before-a-block-on-the-line-of-the-header-spaced]
[fixture:
accessibility-statements/directive-on-the-line-of-the-closing-before-a-block-spaced]
[fixture:
accessibility-statements/two-directives-before-a-block-on-the-line-of-the-header-spaced]
[fixture:
accessibility-statements/directive-after-an-ignored-semicolon-before-a-block-spaced]
[fixture:
accessibility-statements/directive-after-another-statement-before-a-block-spaced]

Input
([accessibility-statements/text-on-next-line-joined-input.mmd](../tests/fixtures/er/accessibility-statements/text-on-next-line-joined-input.mmd)):

```mmd
erDiagram
accTitle:
T
accDescr:

  D
```

Output
([accessibility-statements/text-on-next-line-joined-output.mmd](../tests/fixtures/er/accessibility-statements/text-on-next-line-joined-output.mmd)):

```mmd
erDiagram
  accTitle: T
  accDescr: D
```

Input
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/er/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
erDiagram
accDescr {
  one
    two
      }
subgraph S
accDescr {
  three
}
end
```

Output
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/er/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
erDiagram
  accDescr {
    one
    two
  }
  subgraph S
    accDescr: three
  end
```

Input
([accessibility-statements/first-column-for-direction-text-input.mmd](../tests/fixtures/er/accessibility-statements/first-column-for-direction-text-input.mmd)):

```mmd
erDiagram
accTitle: direction LR
accDescr: a direction TB
accDescr { direction RL }
subgraph S
accTitle: direction BT
A
end
```

Output
([accessibility-statements/first-column-for-direction-text-output.mmd](../tests/fixtures/er/accessibility-statements/first-column-for-direction-text-output.mmd)):

```mmd
erDiagram
accTitle: direction LR
accDescr: a direction TB
accDescr: direction RL
  subgraph S
accTitle: direction BT
    A
  end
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
of text that a comment line after a kept U+2028 or U+2029 joins to the line
before it keeps the spaces, tabs, and form feeds at its end, except where only
whitespace follows up to a `}` on a line of its own (see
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

[test: accessibility blocks: er runs before an ignored semicolon that text
follows] [test: accessibility blocks: er runs before an ignored semicolon in a
text of two lines] [test: accessibility blocks: er runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: er
no-break space before a comment line stays] [test: accessibility blocks: er
no-break space before a directive line after text stays] [test: accessibility
blocks: er no-break space in a block printed with the colon is left out] [test:
accessibility blocks: er no-break space on the line of the brace before a
comment line] [fixture:
accessibility-statements/block-run-before-ignored-semicolon] [fixture:
accessibility-statements/block-trailing-whitespace] [fixture:
accessibility-statements/block-trailing-tab] [fixture:
accessibility-statements/block-trailing-before-comment-line] [fixture:
accessibility-statements/block-trailing-before-directive-line] [fixture:
accessibility-statements/block-trailing-before-closed-directive] [fixture:
accessibility-statements/block-trailing-semicolon] [fixture:
accessibility-statements/block-trailing-text-on-brace-line] [test: accessibility
blocks: er no-break-space-at-line-ends] [test: accessibility blocks: er
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
er line-separator-after-the-opening-brace] [test: accessibility blocks: er
whitespace-before-line-separators-kept] [test: accessibility blocks: er
whitespace-at-the-end-of-the-text] [test: accessibility blocks: er
run-before-a-directive-in-a-subgraph] [test: accessibility blocks: er line
joined by a comment line keeps its spaces] [test: accessibility blocks: er line
joined by a comment line before the brace]

A `{` that stands on a line of its own, after the `accDescr` line, a comment, or
a directive, stands one level deeper than the statement. The lines between the
braces stand one level deeper than the `{`, and the closing `}` stands at the
level of the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this, as Prettier prints the closing line of a block at the level of the
line that opens it.

[fixture: accessibility-statements/brace-on-a-later-line] [fixture:
accessibility-statements/brace-on-a-later-line-comment-only] [fixture:
accessibility-statements/brace-on-a-later-line-directive-only] [fixture:
accessibility-statements/brace-on-a-later-line-comment-inside-only] [fixture:
accessibility-statements/brace-on-the-next-line] [fixture:
accessibility-statements/brace-after-a-directive]

### Comments

A comment line, `%%` at the start of a line, stands at the level of the
statements around it, and its text is kept as written; this diagram has no other
comment (diagrams/er.md, Comments). The whitespace at the start of the text of a
comment and the runs of whitespace inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block.

[fixture: comments/kept] [fixture: comments/in-blocks] [fixture:
comments/last-in-body] [fixture: comments/text-kept]

A comment line before the header stands at the first column. The first column
reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-header]

A comment line at the end of the text stays on a line of its own, with the line
break added. The line break added at the end is the one line break that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives at the end of
the text (Prettier ends a file with one line break).

[fixture: comments/after-last-statement-without-line-break] [fixture:
comments/after-header-without-line-break]

Input
([comments/in-blocks-input.mmd](../tests/fixtures/er/comments/in-blocks-input.mmd)):

```mmd
erDiagram
A {
%% c1
int a
      %% c2
}
subgraph S
%% c3
B
%% c4
end
```

Output
([comments/in-blocks-output.mmd](../tests/fixtures/er/comments/in-blocks-output.mmd)):

```mmd
erDiagram
  A {
    %% c1
    int a
    %% c2
  }
  subgraph S
    %% c3
    B
    %% c4
  end
```

Input
([comments/last-in-body-input.mmd](../tests/fixtures/er/comments/last-in-body-input.mmd)):

```mmd
erDiagram
A
%% c1

%% c2
```

Output
([comments/last-in-body-output.mmd](../tests/fixtures/er/comments/last-in-body-output.mmd)):

```mmd
erDiagram
  A
  %% c1

  %% c2
```

### Directives

A directive on a line of its own stands at the level of the statements around
it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. A directive within a printed line is
placed as in a flowchart: the gap is printed as without the directive, and the
directive has a space on each side where the gap has a space. This holds where
no other rule keeps the layout as written: a directive that is not closed,
below, and a line that a comment region joins, see
[Multi-line statements](#multi-line-statements). A gap that holds U+2028 or
U+2029 is printed with one space, no added space, or line breaks, or kept as
written, as described below. In a relationship, where no space or tab comes
before the character, it stays and the directive has a space on each side,
whichever other whitespace character comes before it (a no-break space, U+1680,
U+2000 to U+200A, U+202F, U+205F, U+3000, or U+FEFF; mermaid.js rejects a
vertical tab and a form feed there, which are `invalid` units of the
[statement context](../../spec/docs/diagrams/er.md#units-and-contexts)); where a
space or tab comes before it, the gap stays as written. In an attribute (`int`,
U+2029, `%%{x}%%`, a space, and `a` are printed `int`, U+2029, a space,
`%%{x}%%`, a space, and `a`), the gap stays as written where a space, a tab, a
vertical tab, a form feed, or a no-break space comes before the character, and
is printed as in a relationship where another whitespace character does. In the
label of a relationship, a directive that follows a U+2028 or U+2029 that
follows the text at once, and is followed by text, moves to a line of its own
with that text on the line after it, and the U+2028 or U+2029 ends the line
before it (`A ||--o{ B : y`, U+2028, and `%%{x}%% z` are printed with `%%{x}%%`
and `z` on two lines of their own). Where a space or a tab comes before the
U+2028 or U+2029, it starts a line of its own: `B : y`, a space, U+2028, and `z`
are printed with the U+2028 and `z` on the second line, and `B : y`, a space,
U+2028, `%%{x}%%`, and `z` with the U+2028 alone on the second line, `%%{x}%%`
on the third, and `z` on the fourth. Where nothing but directives and a comment
follow the U+2028 or U+2029, the line stays as written. At the other places of a
statement, where no whitespace comes before the U+2028 or U+2029 and spaces
follow the directive, four forms are printed; rule 2 gives the fourth. Between
an entity and the `{` of its attributes, between the name of a `style`, a
`classDef`, or a `class` statement and what follows it, between the name of a
relationship and its colon, and between the name of an attribute and its key or
its comment, the character stays and the directive has a space on each side, as
in a relationship. Between an entity and its alias, between an entity and its
CSS class, and between the name of a subgraph and its title, the character
stays, the spaces after the directive are left out, and the directive touches
the unit that follows it. Between two entities on a line, after the colons of a
CSS class, between `title` and its text, and between the colon of a relationship
and its label, the character ends the line, and the directive and the text after
it stand on the next two lines. The fourth form is after `direction`, after the
colon of `accTitle`, and after the keyword of a `style` or a `classDef`
statement, where the gap stays as written: rule 2 gives that form, since
[flowchart](./flowchart.md#directives) keeps a gap that holds U+2028 or U+2029
at these places as written. The other places are not stated here. Between the
name of a subgraph and its title, the character stays, since some of the
versions that count draw the line without it, `S%%{x}%%["t"]`, differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the rest of these forms keep the U+2028 or U+2029, or the line as written,
they do so because, in the pinned mermaid.js, a space or a line break in place
of the character draws another figure or is rejected. Between the name of a
`classDef` statement and what follows it, the character is part of the name:
with a space in its place, an entity of the class `c` draws otherwise in the
pinned mermaid.js.

[fixture: directives/kept] [fixture: directives/before-header] [fixture:
directives/after-header-on-same-line] [fixture:
directives/after-header-touching-spaced] [fixture:
directives/whitespace-on-both-sides] [fixture: directives/touching-one-side]
[fixture: directives/after-statement-at-end-of-line] [fixture:
directives/in-blocks] [test: U+2029 and a directive in the gap between the type
and the name of an ER attribute] [test: U+2029 and a directive in the gap
between the type and the name of an ER attribute, spaces before the U+2029 and
after the directive: the gap stays as written] [test: U+2029 and a directive in
the gap between the type and the name of an ER attribute, one space before the
U+2029: the gap stays as written] [test: U+2029 and a directive in the gap
between the type and the name of an ER attribute, a tab before the U+2029: the
gap stays as written] [test: U+2028 and a directive in the gap between the type
and the name of an ER attribute, spaces after the directive] [test: U+2028 and a
directive in the gap between the type and the name of an ER attribute, spaces
before the U+2028 and after the directive: the gap stays as written] [test:
U+2028 and a directive in the gap between an entity and the cardinality of an ER
relationship, spaces after the directive] [test: U+2028 and a directive in the
gap between an entity and the cardinality of an ER relationship, spaces before
the U+2028 and after the directive: the gap stays as written] [test: U+2028 and
a directive in the gap between an entity and the cardinality of an ER
relationship, one space before the U+2028: the gap stays as written] [test: a
space before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+1680 before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+2000 before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+2001 before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+2002 before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+2003 before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+2004 before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+2005 before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+2006 before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+2007 before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+2008 before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+2009 before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+200A before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+202F before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test:
U+205F before a U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship] [test: U+FEFF before a U+2028 and a directive
in the gap between an entity and the cardinality of an ER relationship] [test: a
space before a U+2029 and a directive in the gap between the type and the name
of an ER attribute] [test: a tab before a U+2029 and a directive in the gap
between the type and the name of an ER attribute] [test: a vertical tab before a
U+2029 and a directive in the gap between the type and the name of an ER
attribute] [test: a form feed before a U+2029 and a directive in the gap between
the type and the name of an ER attribute] [test: U+1680 before a U+2029 and a
directive in the gap between the type and the name of an ER attribute] [test:
U+2000 before a U+2029 and a directive in the gap between the type and the name
of an ER attribute] [test: U+2001 before a U+2029 and a directive in the gap
between the type and the name of an ER attribute] [test: U+2002 before a U+2029
and a directive in the gap between the type and the name of an ER attribute]
[test: U+2003 before a U+2029 and a directive in the gap between the type and
the name of an ER attribute] [test: U+2004 before a U+2029 and a directive in
the gap between the type and the name of an ER attribute] [test: U+2005 before a
U+2029 and a directive in the gap between the type and the name of an ER
attribute] [test: U+2006 before a U+2029 and a directive in the gap between the
type and the name of an ER attribute] [test: U+2007 before a U+2029 and a
directive in the gap between the type and the name of an ER attribute] [test:
U+2008 before a U+2029 and a directive in the gap between the type and the name
of an ER attribute] [test: U+2009 before a U+2029 and a directive in the gap
between the type and the name of an ER attribute] [test: U+200A before a U+2029
and a directive in the gap between the type and the name of an ER attribute]
[test: U+202F before a U+2029 and a directive in the gap between the type and
the name of an ER attribute] [test: U+205F before a U+2029 and a directive in
the gap between the type and the name of an ER attribute] [test: U+FEFF before a
U+2029 and a directive in the gap between the type and the name of an ER
attribute] [test: a space before a U+2028 and a directive in the label of an ER
relationship, text after the directive] [test: a tab before a U+2028 and a
directive in the label of an ER relationship, text after the directive] [test: a
space before a U+2028 and text in the label of an ER relationship] [test: U+2028
and a directive and a comment in the label of an ER relationship: the line stays
as written] [test: a vertical tab before a U+2028 and a directive in the gap
between an entity and the cardinality of an ER relationship] [test: a form feed
before a U+2028 and a directive in the gap between an entity and the cardinality
of an ER relationship] [test: U+2028 and a directive in the gap between an
entity and the cardinality of an ER relationship, a no-break space before the
U+2028] [test: U+2028 and a directive in the gap between an entity and the
cardinality of an ER relationship, U+3000 before the U+2028] [test: U+2028 and a
directive in the gap between an entity and the cardinality of an ER
relationship, a tab before the U+2028: the gap stays as written] [test: U+2029
and a directive in the gap between the type and the name of an ER attribute, a
no-break space before the U+2029: the gap stays as written] [test: U+2029 and a
directive in the gap between the type and the name of an ER attribute, U+3000
before the U+2029] [test: a flowchart keeps U+2028 and a directive in the gap
between a node and an arrow as written] [test: a class diagram keeps U+2028 and
a directive in the gap between a class and an arrow as written] [test: a state
diagram keeps U+2028 and a directive in the gap between a state and an arrow as
written] [test: a sequence diagram keeps U+2028 and a directive in the gap
between a participant and an arrow as written] [test: U+2028 and a directive in
the label of an ER relationship, after the text] [test: U+2029 and a directive
in the label of an ER relationship, after the text] [test: U+2028 and a
directive in the label of an ER relationship, before the text] [test: U+2028 and
a directive in the label of an ER relationship, with nothing after the
directive: the line stays as written] [corpus fixture: er/lex-vertical-tab]
[corpus fixture: er/lex-form-feed] [test: U+2028 and a directive in the gap
between an entity and the opening brace of its attributes of an ER diagram: the
directive has a space on each side] [test: U+2029 and a directive in the gap
between an entity and the opening brace of its attributes of an ER diagram: the
directive has a space on each side] [test: U+2028 and a directive in the gap
between the name of a style statement and its styles of an ER diagram: the
directive has a space on each side] [test: U+2029 and a directive in the gap
between the name of a style statement and its styles of an ER diagram: the
directive has a space on each side] [test: U+2028 and a directive in the gap
between the name of a class definition and its styles of an ER diagram: the
directive has a space on each side] [test: U+2029 and a directive in the gap
between the name of a class definition and its styles of an ER diagram: the
directive has a space on each side] [test: U+2028 and a directive in the gap
between the name of a class statement and its class of an ER diagram: the
directive has a space on each side] [test: U+2029 and a directive in the gap
between the name of a class statement and its class of an ER diagram: the
directive has a space on each side] [test: U+2028 and a directive in the gap
between the name of a relationship and its colon of an ER diagram: the directive
has a space on each side] [test: U+2029 and a directive in the gap between the
name of a relationship and its colon of an ER diagram: the directive has a space
on each side] [test: U+2028 and a directive in the gap between the name and the
key of an attribute of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name and the key of an
attribute of an ER diagram: the directive has a space on each side] [test:
U+2028 and a directive in the gap between the name and the comment of an
attribute of an ER diagram: the directive has a space on each side] [test:
U+2029 and a directive in the gap between the name and the comment of an
attribute of an ER diagram: the directive has a space on each side] [test:
U+2028 and a directive in the gap between an entity and its alias of an ER
diagram: the spaces after the directive are left out, and the directive touches
the unit that follows it] [test: U+2029 and a directive in the gap between an
entity and its alias of an ER diagram: the spaces after the directive are left
out, and the directive touches the unit that follows it] [test: U+2028 and a
directive in the gap between an entity and its CSS class of an ER diagram: the
spaces after the directive are left out, and the directive touches the unit that
follows it] [test: U+2029 and a directive in the gap between an entity and its
CSS class of an ER diagram: the spaces after the directive are left out, and the
directive touches the unit that follows it] [test: U+2028 and a directive in the
gap between the name of a subgraph and its title of an ER diagram: the spaces
after the directive are left out, and the directive touches the unit that
follows it] [test: U+2029 and a directive in the gap between the name of a
subgraph and its title of an ER diagram: the spaces after the directive are left
out, and the directive touches the unit that follows it] [test: U+2028 and a
directive in the gap between an entity and another entity on its line of an ER
diagram: the character ends the line, and the directive and the text that
follows stand on the next two lines] [test: U+2029 and a directive in the gap
between an entity and another entity on its line of an ER diagram: the character
ends the line, and the directive and the text that follows stand on the next two
lines] [test: U+2028 and a directive in the gap between the colons of a CSS
class and its name of an ER diagram: the character ends the line, and the
directive and the text that follows stand on the next two lines] [test: U+2029
and a directive in the gap between the colons of a CSS class and its name of an
ER diagram: the character ends the line, and the directive and the text that
follows stand on the next two lines] [test: U+2028 and a directive in the gap
between the keyword of a title and its text of an ER diagram: the character ends
the line, and the directive and the text that follows stand on the next two
lines] [test: U+2029 and a directive in the gap between the keyword of a title
and its text of an ER diagram: the character ends the line, and the directive
and the text that follows stand on the next two lines] [test: U+2028 and a
directive in the gap between the colon of a relationship and its label of an ER
diagram: the character ends the line, and the directive and the text that
follows stand on the next two lines] [test: U+2029 and a directive in the gap
between the colon of a relationship and its label of an ER diagram: the
character ends the line, and the directive and the text that follows stand on
the next two lines] [test: U+2028 and a directive in the gap between the keyword
of a direction and its value of an ER diagram: the gap stays as written] [test:
U+2029 and a directive in the gap between the keyword of a direction and its
value of an ER diagram: the gap stays as written] [test: U+2028 and a directive
in the gap between the colon of an accTitle and its text of an ER diagram: the
gap stays as written] [test: U+2029 and a directive in the gap between the colon
of an accTitle and its text of an ER diagram: the gap stays as written] [test:
U+2028 and a directive in the gap between the keyword of a style statement and
its name of an ER diagram: the gap stays as written] [test: U+2029 and a
directive in the gap between the keyword of a style statement and its name of an
ER diagram: the gap stays as written] [test: U+2028 and a directive in the gap
between the keyword of a class definition and its name of an ER diagram: the gap
stays as written] [test: U+2029 and a directive in the gap between the keyword
of a class definition and its name of an ER diagram: the gap stays as written]
[test: U+2029 and a directive with a space after it in the gap between the type
and the name of an ER attribute]

A directive that is not closed is kept as written, and so is the text that goes
on its line where that line opens no block. Only the whitespace that it takes
after a word argument at the end of a line is left out. An argument that starts
with a word character ends with that word, also on the next line, and the
directive takes the whitespace after it, line breaks included, so the text after
it goes on the line of the directive (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
`A`, `%%{x`, `B`, and `C` give the entities `A` and `C`. Any other argument, as
in `%%{init: {`, runs to the next U+2028 or U+2029, which the directive takes as
whitespace, so that the text after it goes on the line of the directive, or else
to the end of the text, and the directive then takes the rest of the text. A
directive that a U+2028 or a U+2029 cuts is an exception: the whitespace before
it and at the end of its line is printed as
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)
says.

[fixture: directives/unclosed-at-end-of-text-kept] [fixture:
directives/unclosed-after-statement-kept] [fixture:
directives/unclosed-takes-the-next-word] [test: ER: U+2028 after the free-text
argument of a directive that is not closed, before two lines] [test: ER: U+2029
after the free-text argument of a directive that is not closed, before two
lines]

When formatting splits units that were on the same line, a directive in their
gap moves with the following unit. Keep its right-side contact or separation;
break its left contact. A closed directive between the header or a statement and
the next statement on one line stands on a line of its own instead (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
A directive that is not closed after a statement keeps its layout as written.

[fixture: er/directives/whitespace-on-both-sides]

Input
([directives/kept-input.mmd](../tests/fixtures/er/directives/kept-input.mmd)):

```mmd
erDiagram
%%{init: {'theme': 'dark'}}%%
A
    %%{wrap}%%
B
```

Output
([directives/kept-output.mmd](../tests/fixtures/er/directives/kept-output.mmd)):

```mmd
erDiagram
  %%{init: {'theme': 'dark'}}%%
  A
  %%{wrap}%%
  B
```

Input
([directives/touching-one-side-input.mmd](../tests/fixtures/er/directives/touching-one-side-input.mmd)):

```mmd
erDiagram
A %%{init: {}}%%||--o{ B : x
A||--o{ %%{init: {}}%%B : y
```

Output
([directives/touching-one-side-output.mmd](../tests/fixtures/er/directives/touching-one-side-output.mmd)):

```mmd
erDiagram
  A %%{init: {}}%% ||--o{ B : x
  A ||--o{ %%{init: {}}%% B : y
```

Input
([directives/whitespace-on-both-sides-input.mmd](../tests/fixtures/er/directives/whitespace-on-both-sides-input.mmd)):

```mmd
erDiagram
A   %%{init: {}}%%    ||--o{ B : x
C  %%{init: {}}%%  D
```

Output
([directives/whitespace-on-both-sides-output.mmd](../tests/fixtures/er/directives/whitespace-on-both-sides-output.mmd)):

```mmd
erDiagram
  A %%{init: {}}%% ||--o{ B : x
  C
  %%{init: {}}%%
  D
```

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style CUSTOMER fill:#F9F,stroke:#ABCDEF` is printed
`style CUSTOMER fill: #f9f, stroke: #abcdef`. The colors in the styles of the
`style` and `classDef` statements of an ER diagram are printed so. A color is a
`#` and 3, 4, 6, or 8 hexadecimal digits that stand alone in the value of a
style; it is never shortened, and a text that is no color stays as written,
since a text is a color only where it cannot be anything else (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same),
which counts the examples for the lower case and gives the texts that Prettier
prints the same).

[fixture: colors/colors-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill]

A color that characters follow after whitespace stays as written:
`style A fill:#F9F ab` is printed `style A fill: #F9F ab`, and
`style A fill:#F9F ;`, a line break, and `ab` (the unit goes on over the `;`
that the line rule ignores) stays as written. mermaid.js reads the style of an
ER diagram without its whitespace, so the color is then part of the word
`#F9Fab`, which is no color.

[fixture: colors/color-words-as-read] [fixture:
colors/color-word-over-ignored-semicolon]

The renderer of mermaid.js trims each style of an ER diagram of the whitespace
that JavaScript trims, such as a no-break space or a U+3000, and the color takes
effect. So a color that only such characters separate from a `,` or from the end
of the style is in lower case: `style A fill:#F9F` followed by a no-break space
is printed `style A fill: #f9f` followed by that space. With more text after
such a character, the character stands inside the style and the color stays.

[test: ER the color before a no-break space at the end of a style is printed in
lower case] [test: ER the color before a U+3000 and a comma is printed in lower
case] [test: ER a color before a no-break space and more text stays as written]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/er/colors/colors-in-lower-case-input.mmd)):

```mmd
erDiagram
CUSTOMER ||--o{ ORDER : places
style CUSTOMER fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
classDef c fill:#DEADBE,stroke:#ABCDEF
class ORDER c
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/er/colors/colors-in-lower-case-output.mmd)):

```mmd
erDiagram
  CUSTOMER ||--o{ ORDER : places
  style CUSTOMER fill: #f9f, stroke: #abcdef, color: #c0ffee
  classDef c fill: #deadbe, stroke: #abcdef
  class ORDER c
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/er/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
erDiagram
CUSTOMER
style CUSTOMER fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:#ABC-x,stroke:x#ABC
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/er/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
erDiagram
  CUSTOMER
  style CUSTOMER fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: #ABC-x, stroke: x#ABC
```

### Frontmatter YAML

The YAML between the `---` lines is formatted with Prettier's YAML formatter, so
that every mark in it has the whitespace that Prettier prints beside it
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.

[fixture: frontmatter-yaml/formatted] [fixture:
frontmatter-yaml/config-formatted] [fixture:
frontmatter-yaml/closing-delimiter-whitespace]

The YAML is kept as written when Prettier cannot read it and when a line of the
formatted YAML would be a `---` line, and also when it holds a `<` followed by a
letter, a digit, or `_`, where changing the double quotes to single quotes is
rejected in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: frontmatter-yaml/malformed-kept] [fixture:
frontmatter-yaml/indented-delimiters] [fixture:
frontmatter-yaml/delimiter-line-kept] [fixture: frontmatter-yaml/html-tag-kept]
[fixture: frontmatter-yaml/less-than-before-other-formatted]

A comment line between the frontmatter and the header is kept, at the first
column, as a comment line before the header is (see [Comments](#comments)).

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/er/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
erDiagram
A
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/er/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
erDiagram
  A
```

Input
([frontmatter-yaml/delimiter-line-kept-input.mmd](../tests/fixtures/er/frontmatter-yaml/delimiter-line-kept-input.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
erDiagram
A
```

Output
([frontmatter-yaml/delimiter-line-kept-output.mmd](../tests/fixtures/er/frontmatter-yaml/delimiter-line-kept-output.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
erDiagram
  A
```

### Multi-line values

A role in quotes, the comment of an attribute, and a backquoted word written
over several lines are kept as written, with the line breaks and the whitespace
inside, since they are part of the value. A line break inside a role stays,
since in some of the versions that count a role written over two lines is drawn
on two lines, with another size of the figure and another accessible name, where
the role with one space in its place is drawn on one (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: multi-line-values/role-string-kept] [fixture:
multi-line-values/attribute-strings-kept] [corpus fixture:
er/lex-role-string-line-feed] [corpus fixture: er/lex-comment-line-feed]

A comment line inside such a string is part of the string, which is kept as
written.

[fixture: multi-line-values/comment-line-inside-string-kept] [corpus fixture:
er/tokens-comment-line-in-role-string]

The lines of an `accDescr` block follow the indentation and context guards in
[Accessibility statements](#accessibility-statements).

[fixture: multi-line-values/description-block-lines-kept]

Input
([multi-line-values/role-string-kept-input.mmd](../tests/fixtures/er/multi-line-values/role-string-kept-input.mmd)):

```mmd
erDiagram
A ||--o{ B : "line one
   line two"
C
```

Output
([multi-line-values/role-string-kept-output.mmd](../tests/fixtures/er/multi-line-values/role-string-kept-output.mmd)):

```mmd
erDiagram
  A ||--o{ B : "line one
   line two"
  C
```

Input
([multi-line-values/attribute-strings-kept-input.mmd](../tests/fixtures/er/multi-line-values/attribute-strings-kept-input.mmd)):

```mmd
erDiagram
A {
int a "line one
   line two"
`x
  y` b
}
```

Output
([multi-line-values/attribute-strings-kept-output.mmd](../tests/fixtures/er/multi-line-values/attribute-strings-kept-output.mmd)):

```mmd
erDiagram
  A {
    int a "line one
   line two"
    `x
  y` b
  }
```

### Semicolons at the end of a style statement

A line-ending `;` of a `classDef` or `style` statement is dropped when the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores it: no whitespace lies between the `:` and the later `#`.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. Removing this terminator leaves the Db unchanged, also with several
styles.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

The line then formats as a line without that `;`, including its usual style
spacing.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Blank lines and comment lines keep their usual layout around the statement (see
[Blank lines](#blank-lines) and [Comments](#comments)).

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

Where the `;` that is dropped stands on a later line than the last style, the
comment lines between them stay, after the statement.

[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/class-def-comment-line-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-lines-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/empty-lines-around-a-comment-line-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-at-end-of-text]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-in-subgraph]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-after-a-semicolon-on-the-line]
[test: ER: keeps U+2029 at the end of a comment line before the `;` that a style
statement drops]

Where a directive and a comment line both stand between the last style and that
`;`, the gap and the `;` stay as written, and the statement keeps its styles as
written.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-a-comment-line-before-semicolon-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-a-directive-before-semicolon-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/touching-directive-and-comment-line-before-semicolon-kept]

An empty description block follows its usual layout while the style terminator
is dropped.

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

Without a `#` in the statement, its terminating `;` unit is dropped, with the
whitespace before it. Other whitespace that touches the last style, such as a
no-break space, stays, as in a statement that no `;` ends.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form.

[fixture: semicolons-at-the-end-of-a-style-statement/unit-terminators] [test:
ER: keeps a no-break space that touches the last style before the dropped `;`]
[test: ER: keeps U+3000 that touches the last style before the dropped `;`]
[test: ER: drops a no-break space after a space before the dropped `;`]

Where the directives between the last style and that unit touch the style and
each other, they stay where they are, the `;` is dropped, and the styles are
printed as any others: `style A fill:blue%%{init: {}}%%;` is printed
`style A fill: blue%%{init: {}}%%`, as [flowchart](./flowchart.md#semicolons)
drops this terminator
([rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)).

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-touching-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-whitespace-before-unit]

Where whitespace that is no blank and no line break, such as a no-break space or
U+2028, touches the last of those directives before the `;`, the `;` stays, with
that whitespace. Where the whitespace is U+2028 or U+2029, the styles stay as
written too.

[test: ER: keeps a no-break space after a directive and the `;` of a style]
[test: ER: keeps U+2028 after a directive and the `;` of a style on the same
line]

The blanks and line breaks between the last of those directives and a dropped
`;` on a later line go with the `;`: left at the end of the line, they make the
next line a part of the style.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/class-def-directive-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/two-directives-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/multi-line-directive-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-empty-lines-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-holding-a-semicolon-then-empty-line-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-and-comment-line]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-and-directive-line]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-at-end-of-text]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-in-subgraph]
[test: ER: drops U+2028 after a directive with the `;` on a later line]

Where whitespace stands before one of those directives, the gap and the `;` stay
as written. Without the `;`, mermaid.js reads that whitespace as part of the
style and draws another figure in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-after-whitespace-before-unit-kept]

Where a `#` is present but the line rule does not apply, the `;` stays: `#f00;`
is an entity, so removing its terminator changes the drawing.

[fixture:
semicolons-at-the-end-of-a-style-statement/hash-outside-line-rule-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-after-a-hex-color-kept]

A directive after the semicolon on the same line keeps the `;`, also where it
touches the `;`. Where whitespace stands before the directive, the line break
after the directive goes on in the style, as it does after whitespace at the end
of the last style (see [Styles and classes](#styles-and-classes)): the next line
stays at its written column, and what it holds belongs to the last style. So the
`B` that follows `classDef c fill:#f00; %%{init: {}}%%` is the last digit of the
color `#f00B`, not an entity, and it is printed `b` like the other digits of a
color (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-kept]
[corpus fixture: er/lex-classdef-ignored-semicolon-then-text] [corpus fixture:
er/tokens-closed-directive-end-of-classdef-line]

An ignored `;` beside another `;` is kept: `classDef c fill:#f00;;` and
`style A fill:#f00;;` draw another figure than `classDef c fill: #f00` and
`style A fill: #f00`, the form without them (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]

A `;` also stays where only it keeps a `direction` and its value from being one
direction line: the text before the `;` ends with `direction`, also where empty
lines, comment lines, and directives stand between them, and `TB`, `BT`, `RL`,
or `LR` follows on a later line, all in any case. mermaid.js reads
`style A x:y,:direction;`, a line break, and `LR` as a style and then a
statement, and without the `;` as a direction, which drops the style. A U+2028
or a U+2029 before `direction` that stays in print ends what a direction line
can reach, also on an earlier line of the statement, so the `;` is dropped
there, except on a line that is printed as written. The spacing of styles drops
such a character from the whitespace right after a `,` where no comment or
directive follows it, and from the whitespace before the first style where no
comment or directive stands in it, and there it does not count, and neither does
one inside a directive or a comment, which mermaid.js removes before it reads
the line. A line break of the statement that stays in print beside a comment or
a directive ends that reach too, since the line after it goes on in the style
context, where mermaid.js reads no direction line: `style A x:y,`, a space, a
line break, a comment line, `:direction;`, a line break, and `LR` are printed
without the `;`.

[fixture:
semicolons-at-the-end-of-a-style-statement/semicolon-on-a-later-line-between-direction-and-value-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/class-def-semicolon-on-a-later-line-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/semicolon-after-empty-lines-between-direction-and-value-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/semicolon-after-a-comment-line-between-direction-and-value-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/semicolon-after-a-directive-line-between-direction-and-value-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/semicolon-on-a-later-line-without-a-direction-value-dropped]
[test: ER: keeps the `;` of a style between a direction and its value] [test:
ER: keeps the `;` of a style before a lower case direction value] [test: ER:
keeps the `;` of a style that ends with direction after U+2028 after a `,`]
[test: ER: keeps the `;` of a classDef with U+2028 between the direction and the
`;`] [test: ER: keeps the `;` of a style with a space before it between a
direction and its value] [test: ER: keeps the `;` of a style with a directive
before it between a direction and its value] [test: ER: keeps the `;` of a style
before empty lines and a direction value] [test: ER: keeps the `;` of a style
before a comment line and a direction value] [test: ER: drops the `;` of a style
where U+2028 inside a style stops the direction line] [test: ER: drops the `;`
of a style where no direction value follows] [test: ER: keeps the `;` of a style
whose directive holds U+2028] [test: ER: drops the `;` of a style where U+2028
and a directive after a `,` stay] [test: ER: drops the `;` of a style where
U+2029 and a directive after a `,` stay] [test: ER: drops the `;` of a classDef
where U+2028 and a directive after a `,` stay] [test: ER: drops the `;` of a
style where U+2028 and a directive stay on the line of the `;`] [test: ER: drops
the `;` of a style where U+2028 after a directive stays] [test: ER: keeps the
`;` of a style where the statement before it holds U+2028] [test: ER: drops the
`;` of a style where a comment line keeps the line break before the direction]
[test: ER: drops the `;` of a style where a comment line that ends with U+2028
keeps the line break] [test: ER: drops the `;` of a classDef where a comment
line keeps the line break before the direction] [test: ER: drops the `;` of a
style where a directive line keeps the line break before the direction] [test:
ER: keeps the `;` of a style after U+2028 on a line printed as written] [test:
ER: keeps the `;` of a style with U+2028 before the first style] [test: ER:
keeps the `;` of a classDef with U+2028 before the first style] [test: ER: keeps
the `;` of a style with U+2028 after style] [test: ER: keeps the `;` of a style
with U+2028 before the first style on a line that a quoted `;` keeps together]
[test: ER: drops the `;` of a style where a directive before U+2028 before the
first style stays]

A `;` after a directive that is not closed is printed as written (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Without the
`;`, what the statement before the directive takes changes in one of three ways.
After a word argument, as in `%%{wrap foo;`, the next line goes on the
statement. Where no word follows the name, as in `%%{wrap;`, and a word
character follows the whitespace, what follows the next word goes on it. At the
end of the text, the value that the statement ends with (a title, a description,
or a style) ends at the directive, without the `;`. The text without the `;` is
drawn differently, or is rejected, in some of the versions that count (10.9.8
rejects both forms), in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:red %%{wrap foo;` and `classDef c fill:red %%{wrap foo;`, each
  before a line that holds a statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-line-kept]

- `style A fill:red %%{wrap foo;` and `classDef c fill:red %%{wrap foo;`, each
  at the end of the text.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-style-at-end-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-class-def-at-end-kept]

- `style A fill:red%%{wrap foo;`, `style A fill:#f00%%{wrap foo;`,
  `classDef c fill:red%%{wrap foo;`, and `classDef c fill:#f00%%{wrap foo;`,
  with no whitespace before the directive, each before a line that holds a
  statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-argument-before-line-kept]

- `style A fill:red%%{wrap;` before the lines `B` and `C`, and before the line
  `B ||--|| A : r`, `classDef c fill:red%%{wrap;` before the line
  `B ||--|| A : r`, and `classDef c fill:red%%{wrap;` before the lines `B` and
  `C` after `class A c`, each with no whitespace before the directive.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-style-before-text-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-style-before-words-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-class-def-before-words-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-attached-class-def-before-text-kept]

The `;` after a directive that is not closed is printed as written in this form
too, where the directive takes the same text with the `;` and without it:
`classDef c fill:#f00%%{wrap;` before the line `B`.

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends).

[test: style semicolons: er before U+2028] [test: style semicolons: er before
U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/er/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
erDiagram
  A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

mermaid.js removes a comment line with a pattern whose `^` also matches after a
U+2028 or U+2029, and whose `\s*` takes the whitespace up to the line feed with
the line (the specification's
[The style context](../../spec/docs/diagrams/er.md#the-style-context)). So where
a comment line follows the line of a `;` that ends a `classDef` or `style`
statement and stands after a U+2028 or U+2029, the `;` is more than a
terminator: without it the comment line, the line feed, and the whitespace
between the character and the `;` go, and the style continues with the text
after them. So the `;` is dropped together with the character and the whitespace
after it: `style A fill:red`, U+2028, `;`, a line break, `%% c`, a line break,
and `x` is printed `style A fill: red`, a line break, `%% c`, a line break, and
`x`, as it is where whitespace stands before the U+2028 or U+2029, or where
other whitespace, a no-break space for instance, stands after it. For a
`classDef`, and for a `style` that names only entities without attributes, the
SVG is the same without them (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Directive lines between the `;` and the comment line are removed with the
comment line and change nothing. A U+2028 or U+2029 that ends a directive that
is not closed, one in a comment included, stays, and the `;` with it, since
mermaid.js removes directives before it reads anything else, and without the
character such a directive runs on.

So wherever the `;` is dropped, the U+2028 or U+2029 before it is dropped with
it, also where other whitespace stands between them, and the statement is
printed as one that has neither: `style A fill:red`, U+2028, `;` is printed
`style A fill: red` whatever follows, a statement, a comment line, or the end of
the text. This holds also where a `;` keeps the line together, as one in a
quoted name does.

The exception is a `style` that names an entity with attributes, where
whitespace other than spaces, tabs, vertical tabs, and form feeds stands between
the character and the `;`, a no-break space for instance. The SVG holds it in
the style attribute of the groups around the entity box, so the character and
the whitespace stay, and where a comment line follows, the `;` stays with them.

[test: ER: keeps U+2028 and a no-break space with the `;` of a style of an
entity with attributes] [test: ER: keeps U+2028 and a no-break space of a style
of an entity with attributes whose `;` it drops] [test: ER: a U+2028 that ends
such a directive in a comment, before a dropped terminator] [test: ER: drops
U+2028 with the `;` of a style on a line that a quoted `;` keeps together]
[test: ER: drops U+2029 with the `;` of a classDef whose style holds another
U+2028] [test: ER: drops U+2028 with the `;` of a classDef with a directive
inside its style] [test: ER: drops U+2028 with the `;` before an empty line that
follows the comment line] [test: ER: drops U+2029 with the `;` on a kept line
without a comment line] [test: ER: drops U+2029 with the `;` on a kept line
before a comment line at the end of the text] [test: ER: prints a space for
U+2028 after classDef on a kept line whose `;` it drops] [test: ER: prints a
space for U+2028 after classDef on a kept line whose `;` it drops with U+2029]
[test: ER: drops U+2029 at the end of a style without `;` on a line that a
quoted `;` keeps together] [test: ER: drops U+2029 at the end of a style before
a comment line on a kept line] [test: ER: drops U+2028 at the end of a classDef
before a comment line on a kept line] [test: ER: drops U+2029 at the end of a
style before an empty line and a comment line on a kept line] [fixture:
semicolons-at-the-end-of-a-style-statement/comment-and-directive-controls]
[test: ER direct comments] [test: ER two comment lines] [test: ER empty lines
before comments] [test: ER directives on comment lines] [test: ER directives
before comments on the same line] [test: ER indented comments] [test: ER
indented following statements] [test: ER tab and whitespace-only line before a
comment] [test: ER style comment at EOF control] [test: ER classDef comment at
EOF control] [test: ER directive lines, direct statements, NBSP controls] [test:
ER directive lines before a comment line] [test: ER directive line then a
statement after a style terminator] [test: ER an unclosed directive line before
a comment line] [test: flowchart directive line before a comment line] [test: ER
whitespace before the character goes with the terminator] [test: ER the
terminator is dropped with whitespace other than spaces and tabs after the
character] [test: ER a terminator after whitespace that is no space or tab is
dropped before a comment line at the end of the text] [test: ER a terminator
after spaces and tabs is dropped before a comment line at the end of the text]
[test: ER a vertical tab after U+2028 is no text of the style before a comment
line at the end of the text] [test: ER a form feed after U+2028 is no text of
the classDef before a comment line at the end of the text] [test: ER a vertical
tab and a form feed after U+2028 go with the terminator before a comment line
and a statement] [test: ER a style terminator after U+2028 or U+2029 is dropped
with the character before a statement and at the end of the text]

On other lines, the same holds where no `;` ends the style: the U+2028 or U+2029
that ends it is dropped, with the spaces, tabs, vertical tabs, and form feeds
after it up to the line break, and `style A fill:red`, U+2028, and a line break
are printed `style A fill: red`. Where the line holds more after the character,
or the text goes on with something other than comment lines, the output depends
on what stands after the character on its line, and on what follows the line.
The table gives it for a text that ends there or that comment lines end (E: no
statement follows, and the last line that is not blank is a comment line, with
directive lines and blank lines possibly before the comment lines), and for a
text that a statement follows or that a directive line ends (S: comment lines,
directive lines, and blank lines may stand before the statement or the directive
line that ends the text). "Dropped" means that the character, a second one, and
the whitespace after them are left out; where a character stays and whitespace
stands between it and what follows on its line, that whitespace is printed as
one space. Where a comment or a directive follows the characters on their line,
the characters and what follows them stay as written, whatever follows the line,
and so does the whitespace inside each style, except for the one directive that
the next paragraphs name and where a comment line joins the lines, as
[Attribute spacing](#attribute-spacing) says. A run of spaces and tabs between
the keyword, the name, and the styles is printed as one space, except in S where
a comment follows the characters on their line, or a comment line stands before
the statement or the directive line: then the line stays as written, runs
included, as [Multi-line statements](#multi-line-statements) says, but for the
styles that [Attribute spacing](#attribute-spacing) spaces.

The exception is a `classDef`, and a `style` that names only entities without
attributes, where one character is followed by nothing but the comment, comment
lines, and blank lines: the character is dropped and the comment goes to a line
of its own, so `style A fill:#F00`, U+2028, `%% c` is printed
`style A fill: #f00` and `%% c` on the next line, for the reason that
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
gives, and the SVG that mermaid.js draws there is the same with and without the
character.

[test: the last color of a style before a comment line after U+2028 at the end
of the text, with the U+2028 dropped] [test: ER a style that no semicolon ends
drops U+2029 before a comment and a comment line] [test: ER a style that no
semicolon ends drops the U+2028 before two spaces and a comment that ends the
text] [test: ER a style that no semicolon ends drops the U+2028 before a tab and
a comment that ends the text] [test: ER a style of an entity without attributes
beside one with attributes drops the U+2028 before a comment at the end of the
text] [test: ER a style of an entity with an empty attribute block drops the
U+2028 before a comment at the end of the text] [test: ER a style of an entity
with attributes keeps the U+2028 before a comment at the end of the text] [test:
ER a style of a quoted entity with attributes keeps the U+2028 before a comment
at the end of the text] [test: ER a style that lists an entity with attributes
keeps the U+2028 before a comment at the end of the text] [test: ER a classDef
of an entity with attributes drops the U+2028 before a comment at the end of the
text] [test: ER a style that no semicolon ends drops the U+2028 before a comment
and an empty line at the end of the text]

| After the character on its line              | E: the text ends, or comment lines end it                    | S: a statement follows, or a directive line ends the text                                                                                                          |
| -------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| nothing                                      | dropped                                                      | dropped; as written where whitespace stands after the character and a statement follows, and where a comment line comes before the statement or the directive line |
| a no-break space                             | as written where the text ends; dropped before comment lines | as written                                                                                                                                                         |
| a comment, one character                     | stays or is dropped (above)                                  | as written                                                                                                                                                         |
| a comment, two characters                    | as written                                                   | as written                                                                                                                                                         |
| a directive that touches the characters      | dropped or as written (below)                                | dropped or as written (below)                                                                                                                                      |
| a directive after whitespace, one character  | the character stays                                          | as written                                                                                                                                                         |
| a directive after whitespace, two characters | as written                                                   | as written                                                                                                                                                         |
| a directive and a comment, one character     | the character stays                                          | as written                                                                                                                                                         |
| a directive and a comment, two characters    | as written                                                   | as written                                                                                                                                                         |

A line that stays as written keeps the characters and the whitespace where they
are, and a line whose style holds a `;` stays as written. That is the line that
a U+2028 or U+2029 ends: the colors and the runs of a statement that a line
break or a comment region joins are printed as
[Attribute spacing](#attribute-spacing) and
[Multi-line statements](#multi-line-statements) say. The line stays where
dropping the character could change what mermaid.js reads, and where a comment
or a directive follows the character on its line, apart from the exceptions.
mermaid.js keeps the character in the text of the style. For a `style` on an
entity with attributes, the SVG that it draws holds it in the style attribute of
the groups around the entity box, whether a comment or a directive follows:
beside a directive the pictures are the same, and the SVG is not (the written
form has `style="fill:red\u2028"` where the form without the character has
`style="fill:red"`; see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
and formatting must not change the SVG (AGENTS.md, item 4; see
[How the printed form is decided](./printed-form.md)). So there a character that
a comment or a directive follows stays with the style, and so does a second one,
with the whitespace between them, and the comment or the directive stays on the
line. For a `style` on an entity without attributes, and for a `classDef`, the
character, or several that touch each other, is dropped where nothing else
stands between the style and one closed directive, that directive ends its line,
and no comment follows: mermaid.js removes the directive, so the style ends
right before the line break with the character and without it, and the SVG is
the same. An editor may show the character as nothing or as a line break, so
what a reader sees there may differ from what mermaid.js reads, and the form
without it is printed, as
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
says: `style A fill:red`, U+2028, and `%%{x}%%` are printed
`style A fill: red%%{x}%%`. Any other directive that follows the character stays
with it there too. A character that only comments follow up to the end of the
text is dropped there, as above, since where the text ends after the comment or
the directive, the texts with and without the character draw the same SVG there
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A comment line is removed by mermaid.js after a U+2028 or U+2029 too, together
with the whitespace in front of it, so a comment after one character is a
comment line only because the character stands before it: mermaid.js rejects a
comment on the line of the style itself, and `style A fill:red %% c` is
rejected. A directive is removed before the text is read and leaves its
whitespace behind: where whitespace stands between the character and the
directive, the text without the character is rejected where comment lines end
the text, and where a statement follows, the style takes the statement into its
text, as it does after whitespace between the character and the line break and
after a comment line. A text that ends right after such a directive is rejected,
by mermaid.js too, since the directive leaves its whitespace behind and the text
ends in the style context. A color before a dropped character is printed in
lower case at once, by the rule of [Colors](#colors): the color then stands
alone at the end of the printed text. `fill:#F9F` and U+2028 is printed
`fill: #f9f`.

[test: ER a style that no semicolon ends is printed without the U+2028 before a
directive that touches it and ends its line, before a statement] [test: ER a
style that no semicolon ends is printed without two U+2028 or U+2029 before a
directive that touches them at the end of the text] [test: ER a classDef of an
entity with attributes drops the U+2028 before a directive that touches it]
[test: ER a classDef that no semicolon ends drops the U+2029 before a directive
over two lines that touches it] [test: ER a style keeps the U+2028 before a
directive that touches it where a no-break space stands before the U+2028]
[test: ER a classDef keeps the U+2028 before two directives that a space
separates] [test: ER a style of an entity with attributes keeps the U+2028
before a directive that touches it] [test: ER a classDef keeps the U+2028 before
a directive that touches it and a comment after the directive] [test: ER a
classDef keeps the U+2028 before a directive that touches it and spaces after
the directive] [test: ER a style that no semicolon ends is printed without the
U+2028 or U+2029 that ends it, before a statement and at the end of the text]
[test: ER a style that no semicolon ends is printed without the U+2028 that ends
it before a directive line] [test: ER a style that no semicolon ends keeps the
U+2028 that ends it before a comment line and a statement] [test: ER a style
that no semicolon ends keeps the U+2028 that whitespace and a statement follow]
[test: ER a style that no semicolon ends is printed without the U+2028 or U+2029
that ends it before a comment line at the end of the text] [test: ER a style
that no semicolon ends is printed without the U+2028 that ends it before several
comment lines at the end of the text] [test: ER a classDef that no semicolon
ends is printed without the U+2029 and the space after it before a comment line
at the end of the text] [test: ER a style that no semicolon ends keeps the
U+2028 that a no-break space follows] [test: ER a style that no semicolon ends
keeps two U+2028 or U+2029 and a space before a directive that a statement
follows] [test: ER a classDef that no semicolon ends keeps two U+2028 or U+2029
and a space before a directive that a statement follows] [test: ER a style that
no semicolon ends keeps two U+2028 or U+2029 and a space before a directive that
a comment line and a statement follow] [test: ER a style, two U+2028 or U+2029,
a space, and a directive at the end of the text] [test: ER a classDef, two
U+2028 or U+2029, a space, and a directive at the end of the text] [test: ER a
style that no semicolon ends keeps the U+2028 and the no-break space after it
where the text ends] [test: ER a style that no semicolon ends is printed without
the U+2028 and the no-break space after it before a comment line at the end of
the text] [test: ER a terminator after U+2028 and whitespace of another kind is
dropped with all of them] [test: ER a style that no semicolon ends keeps the
U+2028 that a comment follows on its line] [test: ER a style on an entity with
attributes keeps the U+2028 that a comment follows at the end of the text]
[test: ER a classDef on an entity with attributes drops the U+2028 that a
directive follows at the end of the text] [test: ER a style of an entity with
attributes prints two spaces between the U+2028 and a comment on its line as one
space] [test: ER a style of an entity with attributes prints a tab between the
U+2028 and a comment on its line as one space] [test: ER a style that no
semicolon ends keeps two U+2028 or U+2029 that a comment follows on its line]
[test: ER a style that no semicolon ends keeps the two characters before a
comment on their line that a statement follows] [test: ER a style that no
semicolon ends keeps the U+2028 that whitespace and a directive follow on its
line] [test: ER a style that no semicolon ends prints two spaces between the
U+2028 and a directive that comment lines follow as one space] [test: ER a style
that no semicolon ends keeps the two characters before a directive that a
comment line and a statement follow] [test: ER a style that no semicolon ends
prints two spaces between the U+2028 and a directive and a comment on their line
as one space] [test: ER a classDef that no semicolon ends keeps U+2029 and
U+2028 before a directive and a comment at the end of the text] [test: ER a
style that no semicolon ends keeps the U+2028 that a comment line and then a
directive line follow] [test: ER a style that no semicolon ends is printed
without the U+2028 that a directive line and then a comment line follow] [test:
ER a style that no semicolon ends is printed without the U+2028 that a blank
line and then a comment line follow] [test: ER a style that no semicolon ends
keeps the U+2028 that a comment line, a blank line, and a statement follow]
[test: ER a style that no semicolon ends keeps the two characters before a
directive that a comment line and then a directive line follow] [test: ER a
style that no semicolon ends keeps the U+2028 before a directive and a comment
on its line that a statement follows] [test: ER a style that no semicolon ends
is printed without the U+2028 that a directive line and then a statement follow]
[test: ER a style that no semicolon ends keeps the two characters before a
directive and a comment that a statement follows] [test: ER a style that no
semicolon ends drops the U+2028 that a directive touches] [test: ER a style that
no semicolon ends keeps the U+2028 that a directive touches before a comment
line] [test: ER a style that no semicolon ends keeps the U+2028 that a directive
touches where a comment line and a statement follow] [test: ER a style that no
semicolon ends keeps the two characters that a directive touches before a
comment line] [test: ER a style that no semicolon ends drops the two characters
that a directive touches where a directive line follows] [test: ER a style that
no semicolon ends drops the two characters that a directive touches where the
text ends] [test: ER a style that no semicolon ends keeps a no-break space and
the U+2028 that a directive touches] [test: ER a classDef that no semicolon ends
keeps a no-break space and the U+2028 that a directive touches] [test: ER a
style that no semicolon ends keeps the whitespace inside its styles and prints a
run between its parts as one space before two U+2028 or U+2029 and a comment]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a
comment touches] [test: ER a style that no semicolon ends keeps the whitespace
between two U+2028 or U+2029 and a comment] [test: ER a style that no semicolon
ends keeps two U+2028 or U+2029 before a directive that a comment line follows]
[test: ER a classDef that no semicolon ends keeps two U+2028 or U+2029 and a
no-break space before a comment] [test: ER a style of an entity with attributes
keeps U+2029 before a comment and a comment line] [test: ER a style that no
semicolon ends drops the two characters that a directive touches where a
statement follows] [test: ER a style that no semicolon ends keeps the two
characters that a directive touches where a directive line and then a comment
line follow] [test: ER a style that no semicolon ends drops the two characters
that a directive touches where a directive line and then a statement follow]
[test: ER a classDef that no semicolon ends drops the U+2029 that a directive
touches] [test: ER a style that no semicolon ends keeps two U+2028 or U+2029
that a comment with a semicolon follows on its line] [test: ER a style that no
semicolon ends keeps two U+2028 or U+2029 that a comment with a semicolon
follows on its line before a comment line] [test: ER a style that no semicolon
ends keeps the U+2028 that a comment with a semicolon follows on its line]
[test: ER a style that no semicolon ends keeps the two characters before a
comment with a semicolon on their line that a statement follows] [test: ER a
style that no semicolon ends keeps two U+2028 or U+2029 that a directive and a
comment with a semicolon follow on their line] [test: ER a style that no
semicolon ends keeps two U+2028 or U+2029 that a comment with a semicolon
follows on its line, with a color] [test: ER a style that no semicolon ends
keeps the two characters of a style that holds a semicolon before a comment with
a semicolon] [test: ER a classDef that no semicolon ends keeps two U+2028 or
U+2029 that a comment with a semicolon follows on its line] [test: ER a style
that no semicolon ends is printed with its color in lower case once the U+2028
is dropped] [test: ER a style that no semicolon ends prints the runs between its
parts as one space where a directive follows the U+2028 on its line and a
statement follows] [test: ER a style that no semicolon ends prints the runs
between its parts as one space where a comment follows the U+2028 on its line
and a statement follows] [test: ER a style that no semicolon ends prints the
runs between its parts as one space where a comment line stands between the
directive after the U+2028 and a statement]

mermaid.js keeps a U+2028 or U+2029 that directly follows the last style in the
text of that style. The printer drops it only where nothing but whitespace
stands after it on its line, where the `;` that ends the statement goes with it,
or before the one directive named above, and the Db of the printed text then
differs from the Db of the written text by that character, and the whitespace
after it, at the end of the style. This is a difference of the kind of
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style):
the tests compare the styles of an ER diagram without those characters, and the
whitespace after them, at their end. Where a comment or a directive follows the
character on its line, the printer keeps it, except in the cases of comments and
of one directive above.

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer of its statement (the
specification's
[The statement context](../../spec/docs/diagrams/er.md#the-statement-context),
[The attribute block context](../../spec/docs/diagrams/er.md#the-attribute-block-context),
and [The style context](../../spec/docs/diagrams/er.md#the-style-context)):
around the `:` of `accTitle` and `accDescr` and the `{` of `accDescr`, between
`direction` and its value, between the units of an attribute, and in a
`classDef` or `style` statement after whitespace. Rules 1 to 3 give no form to a
line break after a keyword before what it takes, as between `direction` and its
value, or before the colon of a key, as before the `:` of `accTitle`; there,
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: multi-line-statements/acc-colon-and-brace-joined] [fixture:
multi-line-statements/acc-descr-brace-joined] [fixture:
multi-line-statements/attribute-over-lines-joined] [fixture:
multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-joined] [fixture:
multi-line-statements/accessibility-text-joined] [fixture:
multi-line-statements/direction-value-joined] [fixture:
multi-line-statements/style-over-lines-joined]

The line breaks between `direction` and the value stay where one line would give
another direction, let the statement take a later line, or split its direction
line (see [Direction](#direction)).

[fixture: direction/value-before-one-tried-first-kept]

A line break also stays where a `~` word of an attribute block would run on over
it. mermaid.js reads such a word through the last `~` before a line break,
U+2028, or U+2029, spaces included, so in
`erDiagram\nA {\nList~int~\na "x~"\n}\n`, joining `List~int~` and `a` would make
`List~int~ a "x~"` one word, and mermaid.js rejects the text. The lines are
joined from the first, and a line break stays where a word that starts before it
would take a `~` that follows it on the next line, so the word ends where it
did. That `~` is in the attribute that the word starts in, or further on in a
line that stays together (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)), as the value of
an `accTitle:` on the next line follows an attribute of that line. A line break
is joined where no `~` follows so, and where the word already ends before it: at
a line break that stays, at a U+2028 or a U+2029 (see
[Line separators](#line-separators)), or at the line break that the formatter
puts before a statement of a line that does not stay together. No such word runs
past an attribute block that is not empty and is written over several lines, or
past an `accDescr` block with a text that is written over several lines: a line
break of theirs stays, or what follows them goes to a line of its own. Where
`{}` would make a word run on, an empty `accDescr` block and an empty attribute
block keep their braces on two lines, and where the form with the `:` would, an
`accDescr` block stays a block.

[fixture: multi-line-statements/tilde-word-break-in-attribute-kept] [fixture:
multi-line-statements/tilde-word-break-before-the-tilde-line-kept] [fixture:
multi-line-statements/tilde-word-break-without-a-later-tilde-joined] [fixture:
multi-line-statements/tilde-word-break-before-the-next-attribute-joined]
[fixture:
multi-line-statements/tilde-word-break-between-attributes-on-a-semicolon-line-kept]
[fixture: multi-line-statements/tilde-word-break-after-a-directive-kept]
[fixture: multi-line-statements/tilde-word-acctitle-value-kept] [fixture:
multi-line-statements/tilde-word-accdescr-value-kept] [fixture:
multi-line-statements/tilde-word-break-before-the-colon-kept] [fixture:
multi-line-statements/tilde-word-empty-accdescr-block-kept] [fixture:
multi-line-statements/tilde-word-empty-accdescr-block-before-a-split-line-joined]
[fixture:
multi-line-statements/tilde-word-block-over-lines-before-the-tilde-line-joined]
[fixture:
multi-line-statements/tilde-word-block-on-one-line-before-the-tilde-line-kept]
[fixture:
multi-line-statements/tilde-word-block-with-its-brace-on-the-next-line-before-the-tilde-line-joined]
[fixture:
multi-line-statements/tilde-word-empty-attribute-block-over-lines-before-the-tilde-line-joined]
[fixture:
multi-line-statements/tilde-word-direction-after-a-block-before-a-tilde-joined]
[fixture: multi-line-statements/tilde-word-direction-after-an-attribute-kept]
[fixture:
multi-line-statements/tilde-word-empty-attribute-block-before-a-tilde-on-its-closing-line-kept]
[fixture:
multi-line-statements/tilde-word-attribute-block-of-a-directive-before-a-tilde-on-its-closing-line-kept]
[fixture:
multi-line-statements/tilde-word-break-before-the-braces-of-an-empty-accdescr-block-kept]
[fixture:
multi-line-statements/tilde-word-directive-in-an-empty-accdescr-block-kept]
[fixture:
multi-line-statements/tilde-word-braces-on-lines-of-their-own-before-the-description-kept]
[fixture:
multi-line-statements/tilde-word-braces-of-the-later-of-two-empty-blocks-kept]
[fixture:
multi-line-statements/tilde-word-accdescr-block-after-an-empty-block-kept]
[fixture:
multi-line-statements/tilde-word-accdescr-block-before-a-statement-on-its-closing-line-kept]
[fixture:
multi-line-statements/tilde-word-empty-block-after-braces-on-a-line-kept-as-written-joined]
[fixture:
multi-line-statements/tilde-word-empty-block-before-a-statement-on-a-new-line-joined]
[fixture:
multi-line-statements/tilde-word-empty-block-after-an-accdescr-block-with-a-directive-joined]
[test: U+2028 after a line break of an ER attribute whose comment holds `~`]
[test: U+2028 ending an ER attribute name before a line break and a `~`] [test:
U+2028 in an ER attribute before a directive that ends a line and a `~`] [test:
U+2028 before the colon of an accTitle whose value on the next line holds `~`]
[test: U+2029 inside an empty attribute block before a `~` on its closing line]
[test: U+2029 in an ER attribute before a direction line that takes `~`] [test:
U+2028 in an ER attribute before an accDescr block with braces on lines of their
own that holds `~`] [fixture:
multi-line-statements/tilde-accdescr-block-after-an-attribute-block] [test: a
tilde accDescr block after an ER attribute block, a `~` after U+2028 on a line
kept for a `;`] [test: a tilde accDescr block after an ER attribute block,
U+2028 after the directive after its keyword] [test: a tilde accDescr block
after an ER attribute block, U+2029 after the directive after its keyword]
[test: a tilde accDescr block after an ER attribute block, U+2028 before its
spaced brace] [test: a tilde accDescr block after an ER attribute block, a
directive before its text] [test: a tilde accDescr block after an ER attribute
block, a statement after it] [test: a tilde accDescr block after an ER attribute
block, a directive and a statement after it] [test: a tilde accDescr block after
an ER attribute block, a directive before it] [test: a tilde accDescr block
after an ER attribute block, two directives before it, one touching] [test: a
tilde accDescr block after an ER attribute block, a directive with a line break
before it] [test: a tilde accDescr block after an ER attribute block, a second
such block after a directive] [test: a tilde accDescr block after an ER
attribute block, a number name on its line] [test: a tilde accDescr block after
an ER attribute block, an unclosed directive before it] [test: a tilde accDescr
block after an ER attribute block, an unclosed and a closed directive before it]

A statement with a comment, or a directive that starts a line, keeps its line
breaks, and a line break after a directive that ends a line is joined, except on
a direction line and where a `~` word would run on over it, as said above (see
[Direction](#direction) and
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive));
structural continuations and intervening trivia stand one level deeper. The
whitespace before the first line break of each gap stays unchanged, and the
whitespace inside the text of an accessibility statement follows the rules of
its text, here as on one line: a run of spaces and tabs inside the text of an
`accDescr` is printed as one space, and that of an `accTitle` stays as written
(see [Accessibility statements](#accessibility-statements)). The styles of a
`classDef` or `style` statement whose text holds no `;` are printed as on one
line, where no comment or directive stands between them: the colon, a run
between two words of a style, and the colors are those of
[Styles and classes](#styles-and-classes). The whitespace inside a style of a
statement that holds a `;` stays as written, as said below, except where its
lines are joined and every `:` of it is the `:` of one of its styles. A line
break next to a comment or a directive stays, and so does the whitespace before
it, as [rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
gives: [sequence](./sequence.md#multi-line-statements) keeps the whitespace
before the first line break of each gap, which can make mermaid.js read later
lines as part of the same statement. In some places another rule also keeps the
layout as written (where moving a line changes what mermaid.js draws, where it
makes mermaid.js reject the text, and the like). Where mermaid.js draws the same
and only the Db holds the text with its whitespace, the layout is kept as
written unless a kind of exception covers the change. A joining region whose
U+2028 or U+2029 stays, and that no name or value holds, keeps the line that it
joins as written (see below), apart from the part of an entity's opening line up
to its `{` where
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
formats it. A line break stays where joining it, with one space or with nothing,
could change which `;` the line rule ignores, and where a `;` ends the last
line; any other line break is joined as usual, also in a statement that holds a
`;`, save for a `~` word as above. Where every `:` of a `classDef` or a `style`
statement is the `:` of one of its styles, the joined line is read as it is
printed, with a space after each of those `:`. The line rule ignores no `;` of
it, so lines of which the rule ignores none as written are joined, and the
figure is the same. The styles of a statement so joined are formatted as those
of a statement of one line that holds no `;`, except that a color that the `;`
touches stays as written (see [Colors](#colors)).

[fixture: multi-line-statements/semicolon-spaced-colon-joined] [fixture:
multi-line-statements/colon-in-value-kept] [fixture:
multi-line-statements/semicolon-joined-styles-formatted] [test: a comment beside
a separator: an entity block opening that stays keeps its first attribute on its
line, of an er diagram]

A statement also stays as written where joining its lines would make a direction
line of the first one. mermaid.js reads the styles of the later lines of a
`classDef` or `style` statement as styles, and reads `direction` and `TB`, `BT`,
`RL`, or `LR`, in any case, as a direction once they share the line on which the
statement starts, which drops the styles. So `classDef c x:y, `, a line break,
and `:direction LR` stay so. A U+2028 or a U+2029 inside a style before
`direction` ends what the direction line can reach, so those lines are joined.
One before a style is dropped with the joining and ends nothing, unless a
comment or a directive stands in the whitespace before the style: then it stays
in print and ends the reach too.

[test: ER: keeps a classDef over lines as written where one line would be a
direction line] [test: ER: keeps a style over lines as written where one line
would be a direction line] [test: ER: keeps a classDef over lines as written
where U+2028 stands before the style with the direction] [test: ER: keeps a
classDef over lines as written where the direction value stands on the next
line] [test: ER: keeps a classDef over lines as written in a subgraph] [test:
ER: keeps a classDef over lines as written before a lower case direction value]
[test: ER: joins a classDef where U+2028 inside a style stops the direction
line] [test: ER: joins a classDef where no direction value follows the
direction] [test: ER: joins a style where U+2028 after a directive stays before
the style with the direction] [test: ER: joins a style where U+2028 before a
directive stays before an earlier style]

A statement that keeps a line break prints a run of spaces, tabs, no-break
spaces, and U+3000 after a comma between two styles, and a run of spaces and
tabs before it, as one space, on the first line and on the lines after it. A
vertical tab, a form feed, and every other wide space (U+1680, U+2000 to U+200A,
U+202F, U+205F, and U+FEFF) after a comma are printed as one space too, and so
are a vertical tab and a form feed before it. Where such a statement holds a
`;`, it keeps a run at the end of a line, a run around the colon of a style, a
run inside the text of a style, and a wide space (a no-break space, U+1680,
U+2000 to U+200A, U+202F, U+205F, U+3000, or U+FEFF) or a U+2028 before a comma
as written; its colors are printed as said below. The run at the end of the line
of `classDef` and of `style` stays before a comment line, since some of the
versions that count reject `classDef c` and `style` followed directly by a line
break, and the others read neither text (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Its colors are printed as under [Colors](#colors): a color is in lower case
where a `,` or the end of the text of the style follows it, with no other
characters between than whitespace, also where a `;` that ends the text of the
style stands after that whitespace. A color that characters follow after
whitespace stays as written, as under Colors, and so does a color that a `;`
that stays on the line after it touches (`#ABC;`, `#ABC;;`, and `#ABC; ;`):
mermaid.js reads the two as an entity code, so that the letters of `#ABC;` are
the name of the entity and not the digits of a color, as [Colors](#colors) says
of a text that is no color. A color before a comment region is printed by what
follows the region in the text of the style, as
[Attribute spacing](#attribute-spacing) says.

[fixture: multi-line-statements/accdescr-text-runs-collapsed] [fixture:
multi-line-statements/acctitle-text-runs-kept] [fixture:
multi-line-statements/classdef-styles-after-directive] [fixture:
multi-line-statements/style-styles-after-directive] [fixture:
multi-line-statements/semicolon-spaced-colon-joined] [fixture:
multi-line-statements/color-before-two-semicolons-kept] [fixture:
multi-line-statements/color-before-spaced-semicolons-kept] [fixture:
multi-line-statements/style-comment-continuation] [fixture:
multi-line-statements/classdef-tail-before-comment-line-kept] [fixture:
multi-line-statements/comment-line-inside-kept] [fixture:
multi-line-statements/directive-inside-kept] [fixture:
multi-line-statements/style-trailing-space-before-directive-line-comma]
[fixture:
multi-line-statements/classdef-trailing-space-before-directive-line-comma]
[fixture:
multi-line-statements/style-trailing-space-before-directive-comma-same-line]
[fixture:
multi-line-statements/style-directive-at-line-end-before-directive-line-comma]
[test: a color before the semicolon that the line rule ignores in a class
definition that whitespace and a comment line break] [test: a run of spaces
after a comma in a class definition that whitespace and a comment line break is
printed as one space] [test: a tab after a comma in a class definition that
whitespace and a comment line break is printed as one space] [test: a run of
spaces after a comma on the first line of a class definition that whitespace and
a comment line break is printed as one space] [test: a run of spaces before a
comma in a class definition that whitespace and a comment line break is printed
as one space] [test: a run of spaces around the colon of a style in a class
definition that whitespace and a comment line break stays as written] [test: a
run of spaces inside the text of a style in a class definition that whitespace
and a comment line break stays as written] [test: the last color of a style that
a comment line cuts from its keyword, where the text ends after it] [test: a
color that characters follow after whitespace in a class definition that
whitespace and a comment line break] [test: a run of spaces after a comma at the
end of a line of a class definition that whitespace and a comment line break
stays as written] [test: a run of spaces at the end of a line before a comma on
the next line of a class definition that whitespace and a comment line break
stays as written] [test: a tab between a color and the semicolon that the line
rule ignores in a class definition that whitespace and a comment line break]
[test: a vertical tab between a color and the semicolon that the line rule
ignores in a class definition that whitespace and a comment line break] [test: a
form feed between a color and the semicolon that the line rule ignores in a
class definition that whitespace and a comment line break] [test: a no-break
space between a color and the semicolon that the line rule ignores in a class
definition that whitespace and a comment line break] [test: U+1680 between a
color and the semicolon that the line rule ignores in a class definition that
whitespace and a comment line break] [test: U+2000 between a color and the
semicolon that the line rule ignores in a class definition that whitespace and a
comment line break] [test: U+2001 between a color and the semicolon that the
line rule ignores in a class definition that whitespace and a comment line
break] [test: U+2002 between a color and the semicolon that the line rule
ignores in a class definition that whitespace and a comment line break] [test:
U+2003 between a color and the semicolon that the line rule ignores in a class
definition that whitespace and a comment line break] [test: U+2004 between a
color and the semicolon that the line rule ignores in a class definition that
whitespace and a comment line break] [test: U+2005 between a color and the
semicolon that the line rule ignores in a class definition that whitespace and a
comment line break] [test: U+2006 between a color and the semicolon that the
line rule ignores in a class definition that whitespace and a comment line
break] [test: U+2007 between a color and the semicolon that the line rule
ignores in a class definition that whitespace and a comment line break] [test:
U+2008 between a color and the semicolon that the line rule ignores in a class
definition that whitespace and a comment line break] [test: U+2009 between a
color and the semicolon that the line rule ignores in a class definition that
whitespace and a comment line break] [test: U+200A between a color and the
semicolon that the line rule ignores in a class definition that whitespace and a
comment line break] [test: U+202F between a color and the semicolon that the
line rule ignores in a class definition that whitespace and a comment line
break] [test: U+205F between a color and the semicolon that the line rule
ignores in a class definition that whitespace and a comment line break] [test:
U+3000 between a color and the semicolon that the line rule ignores in a class
definition that whitespace and a comment line break] [test: U+FEFF between a
color and the semicolon that the line rule ignores in a class definition that
whitespace and a comment line break] [test: U+2028 between a color and the
semicolon that the line rule ignores in a class definition that whitespace and a
line break join] [test: U+2029 between a color and the semicolon that the line
rule ignores in a class definition that whitespace and a line break join] [test:
a no-break space between a color and the semicolon that the line rule ignores in
a style statement that a comment line after U+2028 cuts] [test: a tab between a
color and the semicolon that the line rule ignores in a style statement that a
comment line after U+2028 cuts] [test: a tab before a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+2028 before a comma in a class definition that whitespace and a line
break join stays as written, and the color is in lower case] [test: a color
before a semicolon after whitespace in a style statement that a comment line
after U+2028 cuts] [test: a color before a semicolon followed by a second
semicolon in a style statement that a comment line after U+2028 cuts] [test: a
color before a semicolon followed by a space and a second semicolon in a style
statement that a comment line after U+2028 cuts] [test: a color before a
semicolon that touches it in a style statement that a comment line after U+2028
cuts] [test: a color before a semicolon after whitespace in a class definition
that whitespace and a comment line break] [test: a color before a semicolon
followed by a second semicolon in a class definition that whitespace and a
comment line break] [test: a color before a semicolon followed by a space and a
second semicolon in a class definition that whitespace and a comment line break]
[test: a color before a semicolon that touches it in a class definition that
whitespace and a comment line break] [test: two no-break spaces after a comma in
a class definition that whitespace and a comment line break is printed as one
space] [test: U+3000 after a comma in a class definition that whitespace and a
comment line break is printed as one space] [test: two tabs after a comma in a
class definition that whitespace and a comment line break is printed as one
space] [test: a no-break space before a comma in a class definition that
whitespace and a comment line break stays as written, and the color is in lower
case] [test: U+3000 before a comma in a class definition that whitespace and a
comment line break stays as written, and the color is in lower case] [test: a
color that a line break separates from a semicolon on a line of its own is
printed in lower case in a style] [test: a vertical tab before a comma in a
class definition that whitespace and a comment line break is printed as one
space] [test: a form feed before a comma in a class definition that whitespace
and a comment line break is printed as one space] [test: U+1680 before a comma
in a class definition that whitespace and a comment line break stays as written,
and the color is in lower case] [test: U+2000 before a comma in a class
definition that whitespace and a comment line break stays as written, and the
color is in lower case] [test: U+2001 before a comma in a class definition that
whitespace and a comment line break stays as written, and the color is in lower
case] [test: U+2002 before a comma in a class definition that whitespace and a
comment line break stays as written, and the color is in lower case] [test:
U+2003 before a comma in a class definition that whitespace and a comment line
break stays as written, and the color is in lower case] [test: U+2004 before a
comma in a class definition that whitespace and a comment line break stays as
written, and the color is in lower case] [test: U+2005 before a comma in a class
definition that whitespace and a comment line break stays as written, and the
color is in lower case] [test: U+2006 before a comma in a class definition that
whitespace and a comment line break stays as written, and the color is in lower
case] [test: U+2007 before a comma in a class definition that whitespace and a
comment line break stays as written, and the color is in lower case] [test:
U+2008 before a comma in a class definition that whitespace and a comment line
break stays as written, and the color is in lower case] [test: U+2009 before a
comma in a class definition that whitespace and a comment line break stays as
written, and the color is in lower case] [test: U+200A before a comma in a class
definition that whitespace and a comment line break stays as written, and the
color is in lower case] [test: U+202F before a comma in a class definition that
whitespace and a comment line break stays as written, and the color is in lower
case] [test: U+205F before a comma in a class definition that whitespace and a
comment line break stays as written, and the color is in lower case] [test:
U+FEFF before a comma in a class definition that whitespace and a comment line
break stays as written, and the color is in lower case] [test: a vertical tab
after a comma in a class definition that whitespace and a comment line break is
printed as one space] [test: a form feed after a comma in a class definition
that whitespace and a comment line break is printed as one space] [test: a
no-break space after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+1680 after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+2000 after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+2001 after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+2002 after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+2003 after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+2004 after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+2005 after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+2006 after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+2007 after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+2008 after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+2009 after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+200A after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+202F after a comma in a class
definition that whitespace and a comment line break is printed as one space]
[test: U+205F after a comma in a class definition that whitespace and a comment
line break is printed as one space] [test: U+FEFF after a comma in a class
definition that whitespace and a comment line break is printed as one space]

A name that goes on across a comment line after U+2028 or U+2029 holds the
character, so its statement is formatted as any statement is, with the name as
written: `A`, U+2028, `%% c`, and a line `Bar` are the one name `A`, U+2028,
`Bar`. It makes no difference where the name stands: in an entity, at an end of
a relationship, as the name or the type of an attribute, as the name or the
title of a subgraph, or in a `class`, `classDef`, or `style` statement.

[test: a comment line after U+2028 inside the name of an ER entity] [test: a
comment line after U+2029 inside the name of an ER entity] [test: two comment
lines after U+2028 inside the name of an ER entity] [test: a directive and a
comment line after U+2028 inside the name of an ER entity] [test: a comment line
after U+2028 inside the name of an ER entity that follows a name in quotes]
[test: an indented line after a comment line after U+2028 inside the name of an
ER entity] [test: a comment line after U+2028 inside the name of an ER entity
with an alias] [test: a comment line after U+2028 inside the name of an ER
entity with an attribute block on one line] [test: a comment line after U+2028
inside the name of an ER entity with an empty block on one line] [test: a
comment line after U+2028 inside the name of an ER entity with a CSS class]
[test: a comment line after U+2028 inside the first entity of an ER
relationship] [test: a comment line after U+2028 inside the second entity of an
ER relationship] [test: a comment line after U+2028 inside both entities of an
ER relationship] [test: a comment line after U+2028 inside the name of an ER
attribute] [test: a comment line after U+2028 inside the type of an ER
attribute] [test: a comment line after U+2028 inside the name of an ER subgraph]
[test: a comment line after U+2028 inside the title of an ER subgraph] [test: a
comment line after U+2028 inside the name of an ER class statement] [test: a
comment line after U+2028 inside the name of an ER class definition] [test: a
comment line after U+2028 inside the name of an ER style statement] [test: a
semicolon that ends an ER style statement, after a comment line after U+2028
inside its name] [test: a semicolon that ends an ER class definition, after a
comment line after U+2028 inside its name] [test: an attribute on the line of
the opening brace after a comment line after U+2028 inside the name of an ER
entity] [test: two attributes, the first on the line of the opening brace, after
a comment line after U+2028 inside the name of an ER entity] [test: an attribute
that starts on the line of the opening brace and goes on over the next line,
after a comment line after U+2028 inside the name of an ER entity] [test: an
attribute that starts on the line of the opening brace and goes on over an empty
line, after a comment line after U+2028 inside the name of an ER entity] [test:
an attribute that starts on the line of the opening brace and goes on over a
directive line, after a comment line after U+2028 inside the name of an ER
entity] [test: an attribute that starts on the line of the opening brace and
goes on over two lines, after a comment line after U+2028 inside the name of an
ER entity] [test: an attribute that goes on over a line, and an attribute after
it, after a comment line after U+2028 inside the name of an ER entity] [test: an
attribute block of an entity that follows another entity on the line, after a
comment line after U+2028] [test: an attribute block of an entity after a
statement on its line, with a comment line after U+2028 inside its name] [test:
an empty attribute block of an entity that follows another entity on the line,
after a comment line after U+2028] [test: an attribute and a closing brace with
other indentation of an entity that follows another entity on the line, after a
comment line after U+2028] [test: a statement after the closing brace of an
entity that follows another entity on the line, after a comment line after
U+2028] [test: an attribute block on one line of an entity that follows another
entity on the line, after a comment line after U+2028] [test: an attribute block
inside a subgraph, of an entity that follows another entity on the line, after a
comment line after U+2028] [test: two attribute blocks of entities that follow a
name that a comment line cuts, with a comment line after U+2028 between them]

Where the character stays and no name or value holds it, what the line holds and
where it ends follow
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029).
Where it ends, the next line is a statement of its own (an attribute of its own,
in an attribute block), which is indented. Where the statement goes on after a
line break, that is, where the lexer reads the line break as whitespace in it,
as in the places named at the start of this section, the next line is the rest
of the statement, and it is printed as written.

[test: an empty line after a comment line after U+2028 inside the name of an ER
entity] [test: a line of only whitespace after a comment line after U+2028
inside the name of an ER entity] [test: a directive line after a comment line
after U+2028 inside the name of an ER entity] [test: a comment line after U+2028
at the end of the text of an ER diagram] [test: an empty line after a comment
line after U+2028 after direction, and the rest of the statement on the next
line] [test: a directive line after a comment line after U+2028 after direction,
and the rest of the statement on the next line] [test: an empty line after a
comment line after U+2028 after a style that a comma ends, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 after a style that a comma ends, and the rest of the statement on the
next line] [test: an empty line after a comment line after U+2028 after the
keyword of classDef, and the rest of the statement on the next line] [test: a
directive line after a comment line after U+2028 after the keyword of classDef,
and the rest of the statement on the next line] [test: an empty line after a
comment line after U+2028 before the colon of a style, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 before the colon of a style, and the rest of the statement on the next
line] [test: an empty line after a comment line after U+2028 after the colon of
a style, and the rest of the statement on the next line] [test: a directive line
after a comment line after U+2028 after the colon of a style, and the rest of
the statement on the next line] [test: an empty line after a comment line after
U+2028 between the type and the name of an attribute, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 between the type and the name of an attribute, and the rest of the
statement on the next line] [test: an empty line after a comment line after
U+2028 between the name and the key of an attribute, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 between the name and the key of an attribute, and the rest of the
statement on the next line]

Where the character is written as a line break, the statement and the comment
line are printed as any are.

[test: an empty line after a comment line after U+2028 after the colon of
accTitle, and the rest of the statement on the next line] [test: a directive
line after a comment line after U+2028 after the colon of accTitle, and the rest
of the statement on the next line] [test: an empty line after a comment line
after U+2028 after the colon of accDescr, and the rest of the statement on the
next line] [test: a directive line after a comment line after U+2028 after the
colon of accDescr, and the rest of the statement on the next line] [test: an
empty line after a comment line after U+2029 after the colon of accTitle, and
the rest of the statement on the next line] [test: an empty line after a comment
line after U+2028 after the colon of accDescr, with CRLF line breaks] [test: an
empty line after a comment line after U+2028 before the colon of accTitle, and
the rest of the statement on the next line] [test: a directive line after a
comment line after U+2028 before the colon of accTitle, and the rest of the
statement on the next line] [test: an empty line after a comment line after
U+2028 before the colon of accDescr, and the rest of the statement on the next
line] [test: a directive line after a comment line after U+2028 before the colon
of accDescr, and the rest of the statement on the next line] [test: an empty
line after a comment line after U+2028 before the opening brace of accDescr, and
the rest of the statement on the next line] [test: a directive line after a
comment line after U+2028 before the opening brace of accDescr, and the rest of
the statement on the next line] [test: an empty line after a comment line after
U+2028 after the opening brace of accDescr, and the rest of the statement on the
next line] [test: a directive line after a comment line after U+2028 after the
opening brace of accDescr, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the keyword of
style, and the rest of the statement on the next line] [test: a directive line
after a comment line after U+2028 after the keyword of style, and the rest of
the statement on the next line] [test: an empty line after a comment line after
U+2028 after a name that a comma ends in a style statement, and the rest of the
statement on the next line] [test: a directive line after a comment line after
U+2028 after a name that a comma ends in a style statement, and the rest of the
statement on the next line] [test: an empty line after a comment line after
U+2028 after the name of a style statement, and the rest of the statement on the
next line] [test: a directive line after a comment line after U+2028 after the
name of a style statement, and the rest of the statement on the next line]
[test: an attribute block of an entity that follows a name that a comment line
cuts, and a comment line after U+2028 after its closing brace] [test: an empty
attribute block of an entity that follows a name that a comment line cuts, and a
comment line after U+2028 after its closing brace] [test: an empty attribute
block with an empty line before its closing brace, of an entity that follows a
name that a comment line cuts, and a comment line after U+2028 after its closing
brace] [test: an attribute block of an entity that follows a name that a comment
line cuts, and a comment line after U+2028 at the end of the text] [test: an
attribute block of an entity that follows a name that a comment line cuts, and
two comment lines after U+2028 after its closing brace] [test: an attribute
block of an entity that follows a name that a comment line cuts, and a comment
line after U+2029 after its closing brace] [test: an attribute block of an
entity that follows a name that a comment line cuts, and a statement touching
its closing brace] [test: an attribute block of an entity that follows a name
that a comment line cuts, with an indented closing brace and a comment line
after U+2028] [test: an attribute that starts on the line of the opening brace
and goes on over the next line, of an entity that follows a name that a comment
line cuts] [test: one space before the opening brace, written as three spaces,
of an entity that follows a name that a comment line cuts] [test: one space
before the opening brace, written as three spaces, of an empty attribute block
of an entity that follows a name that a comment line cuts] [test: one space
before the opening brace, written as a tab, of an entity that follows a name
that a comment line cuts] [test: an alias, with one space before the opening
brace, of an entity that follows a name that a comment line cuts] [test: CSS
classes, with one space before the opening brace, of an entity that follows a
name that a comment line cuts] [test: one space between a directive and the
opening brace of an entity that follows a name that a comment line cuts] [test:
one space before the opening brace, written as three spaces, of an attribute
block on one line of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as three spaces, of an empty
block on one line of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace of an empty block that stays over two
lines, of an entity that follows a name that a comment line cuts] [test: one
space before the opening brace, written as three spaces, of an entity that
follows a name that a comment line after U+2029 cuts]

On a line that stays as written, a `;` keeps its place where it ends a `style`
or `classDef` statement (`classDef d fill:red;`) or a character entity
(`Bar fill:#f00;`). One that the line rule ignores because the line after the
comment line has `style` and `:#` (`style fill:#f00;`) is dropped, as at the end
of any line.

[test: a character entity at the end of an ER style statement, after a comment
line after U+2028 inside its name] [test: no semicolon that the line rule
ignores, after a comment line after U+2028 inside the name of an ER style
statement] [test: no semicolon that the line rule ignores, after a comment line
after U+2028 inside the name of an ER class definition] [test: a comment beside
a separator: a semicolon of a class definition stays on a line that stays, of an
er diagram] [test: a comment beside a separator: a semicolon that the line rule
ignores is dropped on a line that stays, of an er diagram]

Of an entity on a line that stays as written, with a nonempty attribute block
over several lines, what is printed as written is the line that opens the block,
with what follows the `{` on it, and the lines that an attribute that starts
there goes on over. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
puts the later attributes one level deeper than the statement's line and the
separate `}` at that line's level, as Prettier prints the lines inside a block.
The attributes after it and the `}` are printed as usual, one level deeper and
at the level of the statement, unless the `}` stands on a line that holds the
start of a comment line after U+2028 or U+2029: the block then stays as written
with that line, as it does where the `}` stands on any other line that keeps its
block as written (see [Attribute blocks](#attribute-blocks)). Where its lines
can join, an empty block over several lines is printed `{}` (`{;}` with a `;`
that is kept, see [Attribute blocks](#attribute-blocks)) at the end of that
line, whatever stands after the `{` (spaces, a tab, a U+2028), as any other
empty block is; an empty block on one line stays as written with its line. An
empty block written on one line, on a line that a comment region after U+2028 or
U+2029 joins with the lines around it, stays as written with that line, apart
from the gap before its `{` (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: a comment beside a separator: an entity block opening that stays keeps
its first attribute on its line, of an er diagram]

Where a comment line after U+2028 or U+2029 joins a line of an entity statement
with a block to another line, the gap before its `{` is not part of what is
printed as written: it is one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives before the `{`
of every attribute block, whether the block is written on one line, is empty, or
takes several lines. Where the comment line stands in that gap, the gap stays as
written with the line that it joins. A line that also stays as written for
another reason, such as a `;` on a line where the line rule can ignore one,
stays so whole.

[test: one space before the opening brace, written as three spaces, of an entity
that starts the line, after a comment line after U+2028] [test: a comment line
after U+2028 in an ER entity header] [test: an empty attribute block of an
entity after a statement on its line, after a comment line after U+2028 and a
space] [test: one space before the opening brace of an empty block whose closing
line a comment line after U+2028 joins with the next line] [test: an attribute
block on one line, on a line that a comment line after U+2028 joins and that
holds a semicolon, stays as written]

[test: a comment line after U+2028 inside the name of an ER entity with an
attribute block over several lines] [test: an empty attribute block over several
lines after a comment line after U+2028 inside the name of an ER entity] [test:
an empty attribute block with an indented closing brace after a comment line
after U+2028 inside the name of an ER entity] [test: an empty attribute block
with an empty line before its closing brace after a comment line after U+2028
inside the name of an ER entity] [test: an empty attribute block on one line
after a comment line after U+2028 inside the name of an ER entity] [test: an
empty attribute block on one line after a comment line after U+2029 inside the
name of an ER entity] [test: an empty attribute block over several lines after a
comment line after U+2028 and a space] [test: an empty attribute block with
spaces after its opening brace after a comment line after U+2028 inside the name
of an ER entity] [test: an empty attribute block with a tab after its opening
brace after a comment line after U+2028 inside the name of an ER entity] [test:
an empty attribute block with U+2028 after its opening brace after a comment
line after U+2028 inside the name of an ER entity] [test: an attribute block of
an entity that starts the line, and a comment line after U+2028 after its
closing brace] [test: an empty attribute block of an entity that starts the
line, and a comment line after U+2028 after its closing brace] [test: an
attribute that starts on the line of the opening brace and goes on over a
comment line after U+2028, after a comment line after U+2028 inside the name of
an ER entity]

An entity that stands after another statement on such a line is printed so too:
the line up to the end of its name, alias, or classes is printed as written,
with the gap before the entity, and its attributes and its `}` stand as those of
any entity, unless its `}` stands on a line that keeps its block as written, as
for an entity that starts the line.

[test: an attribute block of an entity after a name in quotes, with a comment
line after U+2028 inside its name] [test: an empty attribute block of an entity
after a statement on its line, after a comment line after U+2028 and a space]
[test: a comment beside a separator: an entity after other statements on a line
that stays keeps the line up to its brace, of an er diagram]

Input
([multi-line-statements/accessibility-text-joined-input.mmd](../tests/fixtures/er/multi-line-statements/accessibility-text-joined-input.mmd)):

```mmd
erDiagram
accTitle:
T
accDescr:

 D
```

Output
([multi-line-statements/accessibility-text-joined-output.mmd](../tests/fixtures/er/multi-line-statements/accessibility-text-joined-output.mmd)):

```mmd
erDiagram
  accTitle: T
  accDescr: D
```

Input
([multi-line-statements/directive-inside-kept-input.mmd](../tests/fixtures/er/multi-line-statements/directive-inside-kept-input.mmd)):

```mmd
erDiagram
direction
%%{init: {}}%%
LR
accTitle:
%%{init: {}}%%
T
```

Output
([multi-line-statements/directive-inside-kept-output.mmd](../tests/fixtures/er/multi-line-statements/directive-inside-kept-output.mmd)):

```mmd
erDiagram
  direction
    %%{init: {}}%%
    LR
  accTitle:
    %%{init: {}}%%
    T
```

### Line separators

Whitespace that holds U+2028 or U+2029 is kept as written between tokens, except
where [Line separators](./sequence.md#line-separators) prints it as spaces and
tabs are, and so is a name that holds one: in an ER diagram they are characters
of a name, except where a rule reads whitespace itself. Between two statements
that go to lines of their own, with no directive or comment between them, the
spaces, tabs, and line breaks are not kept, and the U+2028 or U+2029 is: it
starts the line of the second statement, after the indentation, and where a
space, a tab, or a line break follows it, it stands on a line of its own between
the two.

[test: ER: U+2028 between two entities] [test: ER: a space and U+2028 between
two entities] [test: ER: U+2028 and a space between two entities] [test: ER:
U+2028 and a line break between two entities] [test: ER: U+2029 between two
entities] [test: ER: U+2028 and a tab between two entities] [test: ER: a tab and
U+2028 between two entities] [test: ER: a line break and U+2028 between two
entities]

A U+2028 inside the name of an entity of an ER diagram stays as written: leaving
it out changes the drawing in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Replacing it with a space changes the drawing in some of the versions that count
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The characters are invisible, so the examples are written as strings, in which
`\u2028` is U+2028 and `\n` is a line break.

[test: U+2028 before the comment of an ER attribute that has no key] [test:
U+2028 before the comment of an ER attribute] [test: U+2028 before the colon of
an accTitle line of an ER diagram with direction and a value] [test: U+2028
before the comment of an ER attribute that holds direction and a value] [test:
U+2028 inside an entity name] [test: U+2029 inside a role name] [test: U+2028
before the colon of a role] [test: U+2028 in the text after a direction] [test:
U+2028 inside an attribute name] [test: ER: a U+2028 inside the name of an
entity]

Whitespace that holds U+2028 or U+2029 is also kept where it ends a `~` word of
an attribute block that would run on where a space, or nothing, stood in its
place. mermaid.js reads such a word through the last `~` before a line break,
U+2028, or U+2029, spaces included, so in
`erDiagram\n"style:#x" A { List~int~ a "x;"\u2028List~str~ b }\n`, whose line
stays together for the `;` (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)), a space would
make one attribute of the two.

[test: U+2028 between two ER attributes whose types hold `~` on a line with a
`;`] [test: U+2029 between two ER attributes whose types hold `~` on a line with
a `;`] [test: U+2028 between two ER attributes of a block over several lines
whose types hold `~`]

It is kept where such a word starts before it and a `~` follows it on the line
that the word is printed on. That line holds the rest of the attribute that the
word starts in, up to a line break that the printer keeps in the attribute. What
follows the attribute is on it only where the line that the attribute ends on
stays together, and the line that the `~` is printed from too: an attribute or a
statement that holds the `~` is printed from the line that it starts on. After a
`{`, beside the colon of an `accTitle` statement, and in an empty `accDescr`
block, it is kept in the same case. A line break that the printer can take out
does not end the printed line here: which of them stay for such a word is
decided after the U+2028 and U+2029 (see
[Multi-line statements](#multi-line-statements)).

[test: U+2028 before an ER attribute comment that is one `~` after a type with
`~`] [test: U+2028 after the `{` of an ER block that a `~` word of an earlier
block reaches] [test: U+2028 after an ER attribute type with `~` on a line that
is not kept] [test: U+2028 before the colon of an accTitle that a `~` word of an
ER block reaches] [test: U+2028 after the colon of an accTitle that a `~` word
of an ER block reaches] [test: U+2028 in an empty accDescr block that a `~` word
of an ER block reaches] [test: U+2028 in an ER attribute over lines whose
comment holds `~`] [test: U+2028 before an empty accDescr block over lines that
a `~` word of an ER block reaches] [test: U+2028 in an ER attribute over lines
whose last line holds a `;` and a later `~`] [test: U+2028 in an ER attribute
over lines before an accTitle with `~` on its last line] [test: U+2028 in an ER
attribute before a later attribute over lines that holds `~`] [test: U+2028 in
an ER attribute before a directive that ends a line and a `~`] [test: U+2028 in
an ER attribute before a directive line and a `~`] [test: U+2028 before a line
break that the printer keeps in an ER attribute]

An `accDescr` block with a text keeps its braces where such a word would run on
into the text: the line with the `:` that the block becomes elsewhere has no
line break, U+2028, or U+2029 before the text.

[test: U+2028 around the text of an accDescr block that a `~` word of an ER
block reaches] [fixture:
er/accessibility-statements/block-after-a-tilde-type-on-its-line-kept] [fixture:
er/accessibility-statements/block-before-a-tilde-on-the-next-line-written-as-a-line]
[fixture:
er/accessibility-statements/block-before-a-tilde-label-on-its-closing-line-written-as-a-line]

It is printed as other such whitespace is where no `~` follows it, where the
printer breaks the line between the word and it or that `~`, where no word
starts at the `~` before it (one in a name outside a block, or after a space in
a comment), or where a U+2028 or U+2029 inside a name or a string already ends
the word. A `~` in a directive, which mermaid.js removes before it reads the
text, is none.

[test: U+2028 after an ER type with `~` that no `~` follows] [test: U+2028
before an ER attribute name whose next attribute holds `~`] [test: U+2028 in the
last ER attribute of a block before an accTitle that holds `~`] [test: U+2028
before an ER statement that the printer moves off the line of a `~` word] [test:
U+2028 before an ER attribute whose only later `~` is in a directive] [test:
U+2028 after an ER entity name in quotes with `~` outside a block] [test: U+2028
after an ER attribute comment with `~` after a space] [test: U+2028 after a
U+2028 in an ER attribute name that ends a `~` word] [test: U+2028 after a
U+2028 in an ER attribute comment that ends a `~` word]

An entity header, a subgraph header, or a class definition with a comment line
after U+2028 or U+2029 keeps the whitespace and the line breaks of that span as
written: mermaid.js removes the comment line and its preceding whitespace,
joining the continuation to the text before the separator, and every version
that counts rejects replacing the separator-containing gap before the comment
with one ASCII space in the U+2028 entity-header case. With a line feed in place
of the separator, the continuation stands on a line of its own, and every
version that counts rejects the text of an entity header and of a subgraph
header, and some of the versions that count reject the text of a class
definition (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The colors of a class definition on it are printed as under [Colors](#colors).

[test: a comment line after U+2028 in an ER entity header] [test: a comment line
after U+2029 in an ER entity header] [test: a comment line after U+2028 in an ER
subgraph header] [test: a comment line after U+2029 in an ER subgraph header]
[test: a comment line after U+2028 in an ER class definition] [test: a comment
line after U+2029 in an ER class definition]
