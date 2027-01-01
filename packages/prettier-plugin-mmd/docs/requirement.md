# Requirement diagram formatting rules

Japanese version: [requirement.ja.md](./requirement.ja.md)

How prettier-plugin-mmd formats a requirement diagram. Each rule below keeps
what mermaid.js reads from the diagram; where a change would alter it, the text
is kept as written, and the rule says where. Where a rule is the same as in an
ER diagram, it says so, and the reason is in the
[rules for ER diagrams](./er.md).

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

The statements after the header stand one level deeper than the header. The
fields of a requirement or an element stand one level deeper than the line of
the statement, one on each line, and the `}` that closes the body stands on a
line of its own, at the level of that line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, and the fields of a
requirement or an element one level deeper than the statement's line and its
closing `}` at that line's level, as Prettier prints the lines inside a block.

[fixture: indentation/statements-and-bodies]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

The indentation written in the input is not kept. Whitespace at the start of a
line of a statement is nothing to mermaid.js, so the printer chooses the
indentation from the structure alone, and one rule per level prints the same
text whatever the input was indented with.

[fixture: indentation/written-indentation-dropped]

The header stands at the first column, also where whitespace was written before
it. A header at the first column is easier to find than an indented one.

[fixture: indentation/header-leading-whitespace]

The lines of an `accDescr` block and its `}` stand as
[Description block indentation](./compatibility.md#description-block-indentation)
states.

[fixture: indentation/description-block-lines-kept]

The exceptions are an `accTitle` or `accDescr` statement that holds a direction,
which keeps the first column (see
[Accessibility statements](#accessibility-statements)), and a directive line
after a name or value `title` (see [Directives](#directives)).

Input
([indentation/statements-and-bodies-input.mmd](../tests/fixtures/requirement/indentation/statements-and-bodies-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
text: t
}
element e {
type: t
}
r - satisfies -> e
style r fill:red
```

Output
([indentation/statements-and-bodies-output.mmd](../tests/fixtures/requirement/indentation/statements-and-bodies-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: t
  }
  element e {
    type: t
  }
  r - satisfies -> e
  style r fill: red
```

Input
([indentation/tab-width-4-input.mmd](../tests/fixtures/requirement/indentation/tab-width-4-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
r - satisfies -> r
```

Output
([indentation/tab-width-4-output.mmd](../tests/fixtures/requirement/indentation/tab-width-4-output.mmd)):

```mmd
requirementDiagram
    requirement r {
        id: 1
    }
    r - satisfies -> r
```

### Bodies

When a header continues across trivia, align the physical line containing its
opening brace with the initial keyword.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the body one
level deeper, as Prettier prints the lines inside a block. Do not change a value
spanning that line or protected source boundaries.

[fixture: bodies/header-completion-after-comment] [fixture:
multi-line-statements/header-directive-continuation]

A U+2028 or U+2029 before the `{` of a body is no part of the name or the class
before it, and mermaid.js reads it as a space there, so it is printed as that
space, as
[section 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives a
whitespace character between two units. It stays where a comment stands in the
gap (see [Line separators](./sequence.md#line-separators)); beside a directive
it is printed as that space too (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).

[test: U+2028 before the brace of a requirement body] [test: U+2029 between
spaces before the brace of an element body] [test: U+2028 before the brace of a
requirement body after a class list] [test: U+2028 after a directive before the
brace of a requirement body] [test: U+2028 before a comment line before the
brace of a requirement body stays] [test: U+2028 before a directive before the
brace of a requirement body] [test: U+2028 before the brace of a requirement
body after a quoted name, with no line break at the end]

The `{` of a requirement or an element stands on the line of its keyword, name,
and classes, after one space; the fields follow on lines of their own, and the
`}` closes the body on a line of its own. The opening brace follows one space
for spaces and tabs under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
CSS `a{\ncolor:red;\n}` as `a {\n  color: red;\n}`. A header containing
comments, or directives that start a line, keeps its line breaks (a line break
after a directive that ends a line is joined, see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive))
and indents other structural continuations one level inside the keyword.

[fixture: multi-line-statements/header-directive-continuation]

The space before `{` also stands after an unquoted name, except for `title`.

[fixture: bodies/opening-brace-after-one-space]

The `{` touches an unquoted `title` in any letter case, whether it is the name,
as in `element title{` and `requirement title{`, or the last class, as in
`element e:::abc, TITLE{`. With a space, mermaid.js reads `title`, the space and
the `{` as a title, which the grammar rejects (see
[The statement context](../../spec/docs/diagrams/requirement.md#the-statement-context)).

[fixture: bodies/title-as-element-name] [fixture:
bodies/title-as-requirement-name] [fixture: bodies/title-as-last-class]

The keyword of a requirement is one of six kinds, printed in the case that the
examples in the documentation of mermaid.js use (`FUNCTIONALREQUIREMENT` is
`functionalRequirement`; see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).

[fixture: bodies/kinds] [fixture: keyword-case/types-one-form]

A statement that follows the `}` on its line stands on a line of its own. A
statement after a body's closing mark moves to its own line in
[ER diagrams](./er.md#statements-one-per-line) after `}` and in
[sequence diagrams](./sequence.md#statements-one-per-line) after `end`;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the same separation after a requirement or element body's `}`.

[fixture: bodies/statement-after-closing-brace] [fixture:
statements-one-per-line/closing-brace-then-statement]

mermaid.js needs a line break after the `{`, so a body without fields is the `{`
and the `}` on two lines, and the empty lines between them are dropped. Prettier
removes blank lines at block edges under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), so an empty body has
no blank lines between its required opening and closing brace lines.

[fixture: bodies/empty-body-on-two-lines]

Empty lines at the start and the end of a body are dropped too, except the one
that keeps the line after a `title` from being read as a title (see
[Blank lines](#blank-lines)). Prettier removes blank lines at block edges under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark); the same rule
removes blank lines immediately inside a body's opening and closing braces.

[fixture: bodies/blank-lines-at-edges-dropped]

Input
([bodies/empty-body-on-two-lines-input.mmd](../tests/fixtures/requirement/bodies/empty-body-on-two-lines-input.mmd)):

```mmd
requirementDiagram
requirement r {
}
element e {


}
requirement s {

}
```

Output
([bodies/empty-body-on-two-lines-output.mmd](../tests/fixtures/requirement/bodies/empty-body-on-two-lines-output.mmd)):

```mmd
requirementDiagram
  requirement r {
  }
  element e {
  }
  requirement s {
  }
```

Input
([bodies/statement-after-closing-brace-input.mmd](../tests/fixtures/requirement/bodies/statement-after-closing-brace-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
} element e {
type: t
} r - satisfies -> e
```

Output
([bodies/statement-after-closing-brace-output.mmd](../tests/fixtures/requirement/bodies/statement-after-closing-brace-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  element e {
    type: t
  }
  r - satisfies -> e
```

### Fields

A field is printed on one line: its keyword, the `:` touching it, and its value
after one space. The colon is the colon of a key: the line gives the field its
one value (step 2 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). Comments, or
directives that start a line, keep their line breaks, and a line break after a
directive that ends a line is joined (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive));
structural continuations and intervening trivia stand one level inside the
field.

[fixture: fields/comment-and-directive-continuations] [fixture:
fields/colon-touches-keyword] [fixture: fields/spaces-around-colon-and-value]
[fixture: fields/value-after-one-space]

The field colon is a key colon, and Prettier removes trailing spaces and tabs;
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) therefore removes the
spaces and tabs outside an unquoted value. Quoted and unquoted field values keep
their runs of spaces and tabs, those at the ends of a value in quotes too: some
of the versions of mermaid.js that count draw them when a long text wraps, and
the formatter does not know the width at which it wraps (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: fields/long-text-runs-kept] [fixture:
fields/string-value-end-runs-kept] [fixture: fields/string-value-end-tabs-kept]
[fixture: fields/long-element-type-runs-kept] [fixture:
fields/value-outer-whitespace-dropped] [fixture: fields/value-inner-runs-kept]
[fixture: fields/string-values-runs-kept] [fixture:
fields/string-values-keyword-runs-kept] [fixture:
fields/long-string-values-keyword-runs-kept] [fixture:
fields/long-string-values-tabs-kept]

The value of an `id`, a `text`, a `type`, and a `docRef` in quotes is printed
without them where it is words of letters, digits, and `_` with spaces between
them and its first word is not a keyword of the diagram: `text: "the test text"`
is printed `text: the test text`, and `text: "risk high"` stays in quotes. A run
of spaces between the words counts as one space here and stays as written, since
the versions of mermaid.js that count draw the value the same with and without
quotes whatever its runs are: `type: "a  b"` is printed `type: a  b`. A value
with a tab between its words keeps its quotes, and the tab: no pair of marks
stands round the value, so without the quotes the tab would look like a gap
between two words ([rule 3](./printed-form.md#3-a-spelling)). So `text: "a b"`,
with a tab between the letters, stays as written, in a diagram whose frontmatter
or directives declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
too. A `style` or a `classDef` that names the property reaches no value, so it
changes nothing there.

[fixture: fields/plain-values-without-quotes] [fixture:
fields/string-values-tabs-kept] [fixture:
fields/string-values-tabs-kept-with-white-space] [fixture:
fields/string-value-tabs-escaped-white-space-kept] [fixture:
fields/string-values-tabs-white-space-style-quotes-kept]

A `#`, a `%`, and a `;` inside an unquoted value are characters of the value,
not the start of a comment.

[fixture: fields/special-characters-in-values]

The fields keep the order in which they are written, also a field that is
written twice, of which mermaid.js reads the first.

[fixture: fields/order-kept] [fixture: fields/same-field-twice]

The keywords of the fields, the risks, and the verification methods are printed
in the case that the examples in the documentation of mermaid.js use (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
mermaid.js reads them in any case and the Db is the same.

[fixture: fields/field-keywords-case-one-form] [fixture:
fields/keyword-values-case-one-form] [fixture:
fields/keyword-values-low-test-analysis-case-one-form]

A field written over several lines is printed on one line where the lexer reads
the line break as whitespace, which it does after whitespace (see
[Multi-line statements](#multi-line-statements)).

[fixture: fields/over-lines-joined]

Input
([fields/spaces-around-colon-and-value-input.mmd](../tests/fixtures/requirement/fields/spaces-around-colon-and-value-input.mmd)):

```mmd
requirementDiagram
requirement r {
id:1
text :   the test text.
risk :high
verifyMethod:    inspection
}
element e {
type  :t
docref:   d
}
```

Output
([fields/spaces-around-colon-and-value-output.mmd](../tests/fixtures/requirement/fields/spaces-around-colon-and-value-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: the test text.
    risk: high
    verifymethod: inspection
  }
  element e {
    type: t
    docRef: d
  }
```

Input
([fields/string-values-runs-kept-input.mmd](../tests/fixtures/requirement/fields/string-values-runs-kept-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: "1"
text: " a:  b, c "
}
element e {
type: "a  b"
docref: "http://x.test/a-b"
}
```

Output
([fields/string-values-runs-kept-output.mmd](../tests/fixtures/requirement/fields/string-values-runs-kept-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: " a:  b, c "
  }
  element e {
    type: a  b
    docRef: "http://x.test/a-b"
  }
```

### Names

The name of a requirement or an element that mermaid.js reads the same without
quotes is printed without them: mermaid.js reads `"r"` and `r` as the same name,
and the examples in its documentation write the names without quotes (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)). A name without
quotes starts with an ASCII letter, digit, or `_`, and holds no `:`, `,`, `{`,
`<`, `>`, `-`, `=`, or `"`, and whitespace at its end is no part of it, so a
name with any of these stays in quotes. So does a name whose first word is a
keyword of the diagram, which would be read as that keyword (`element.x`), and a
name that ends with `direction` or starts with `TB`, `BT`, `RL`, or `LR`, in any
case: the lexer reads `direction`, white space (a line break too), and the name
of a direction as one line, which a name without quotes would join with the line
before or after it. A name with a tab or another whitespace character than the
space, or with a `%%`, keeps its quotes too: without them the character looks
like a gap or a line break, and the `%%` like the start of a comment. The names
that a `style`, `classDef`, or `class` statement refers to are printed without
quotes only where they are one word of ASCII letters, digits, and `_`, since the
lexer reads them as such words.

[fixture: names/plain-names-without-quotes] [fixture:
names/names-that-need-quotes] [fixture: names/names-next-to-a-direction-line]
[fixture: names/name-in-quotes-before-a-direction-line-kept] [fixture:
names/quoted-name-with-directive-before-next-line] [fixture:
names/names-read-the-same-without-quotes] [test: a requirement name with a C0
control character loses its quotes] [test: a requirement name with DEL loses its
quotes] [test: a requirement name with a C1 control character loses its quotes]

A name keeps its quotes too where a line break that its statement keeps follows
it with only whitespace, directives, and comments between (see
[Multi-line statements](#multi-line-statements)): the lexer reads spaces that
follow a string, and the line breaks after them, together as whitespace, but a
name without quotes takes the spaces, and every version that counts rejects the
line break that then follows. A `class` statement is read in the style context
up to the first line break between two of its units that stays, where a name
without quotes takes no space, so no line break makes a name before that one
keep its quotes.

[test: cut element: a name before a class line keeps its quotes] [test: cut
requirement: a name before a class line keeps its quotes after U+2029] [test:
cut relationship: a name that ends the first line keeps its quotes] [test: cut
shorthand: a name that ends the first line keeps its quotes] [test: cut class
statement: a name that ends a later line keeps its quotes] [test: cut class
statement: first-line name loses its quotes]

[fixture: names/names-before-kept-line-breaks-in-quotes]

An unquoted name may hold whitespace between its words, which is part of the
name and stays as written; the whitespace at its ends is not, and is dropped.
Two names that differ by a run are two requirements, and are drawn as two in
every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, one space between a keyword and its name in requirement and element
headers, as Prettier prints `return  x` as `return x;`. For the space before the
opening brace, see [Bodies](#bodies).

[fixture: names/inner-whitespace-kept] [fixture: names/outer-whitespace-dropped]

A string holds any character, such as `-`, `:`, `,`, and `{`, and an unquoted
name holds `#`, `.`, and `}` after its first character.

[fixture: names/string-names-with-special-characters] [fixture:
names/special-characters-in-unquoted-names]

Input
([names/plain-names-without-quotes-input.mmd](../tests/fixtures/requirement/names/plain-names-without-quotes-input.mmd)):

```mmd
requirementDiagram
requirement "r" {
}
requirement s {
}
"r" - satisfies -> s
s - satisfies -> "r"
style "r" fill:red
```

Output
([names/plain-names-without-quotes-output.mmd](../tests/fixtures/requirement/names/plain-names-without-quotes-output.mmd)):

```mmd
requirementDiagram
  requirement r {
  }
  requirement s {
  }
  r - satisfies -> s
  s - satisfies -> r
  style r fill: red
```

Input
([names/string-names-with-special-characters-input.mmd](../tests/fixtures/requirement/names/string-names-with-special-characters-input.mmd)):

```mmd
requirementDiagram
requirement "a - b: c, d {" {
}
"x  y" - satisfies -> "z"
```

Output
([names/string-names-with-special-characters-output.mmd](../tests/fixtures/requirement/names/string-names-with-special-characters-output.mmd)):

```mmd
requirementDiagram
  requirement "a - b: c, d {" {
  }
  x  y - satisfies -> z
```

### Relationship spacing

A relationship has one space between its units: the left name, the `-` or `<-`,
the relation, the `->` or `-`, and the right name, except after an unquoted
`title`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one
space for spaces and tabs on each side of another mark between two things, as
Prettier prints `x = a+b` as `x = a + b;`. The documentation of mermaid.js
writes the units apart, and an unquoted name ends before the `-`, so the space
does not change the name.

[fixture: relationship-spacing/spaces-and-touching] [fixture:
relationship-spacing/one-space-between-units] [fixture:
relationship-spacing/string-names]

The first mark touches the left name when it is an unquoted `title`, as in
`title- satisfies -> b` and `title<- copies - a`. With a space there, mermaid.js
reads the relationship as a title and rejects it (see
[The statement context](../../spec/docs/diagrams/requirement.md#the-statement-context)).

[fixture: relationship-spacing/title-as-left-name] [fixture:
relationship-spacing/title-as-left-name-reverse]

The direction of the arrow is kept: `b <- copies - a` is not printed as
`a - copies -> b`, the same relationship with the two names in the other order.
What stands first can be what the author wants seen first, as
[section 4 of the printed-form document](./printed-form.md#4-where-none-of-these-rules-gives-a-form)
says of the order of statements and fields.

[fixture: relationship-spacing/spaces-and-touching] [fixture:
relationship-spacing/one-space-between-units]

The relation is printed in lower case, as the examples in the documentation of
mermaid.js write it (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).

[fixture: relationship-spacing/relation-case-one-form] [fixture:
relationship-spacing/relations-case-one-form] [fixture:
relationship-spacing/every-relation]

The whitespace inside an unquoted name is part of it, and a name that differs by
a run is another name, so it stays as written. Two declarations whose names
differ by a run are two requirements, and are drawn as two in every version that
counts. Every version that counts draws a relationship line whose name has a run
as written. Some of the versions that count reject the same line with the run as
one space, and the others draw it the same as the written line (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: relationship-spacing/multi-word-names]

A directive between the units stays where it is and is placed as under
[Directives](#directives).

[fixture: relationship-spacing/directive-between-units] [fixture:
relationship-spacing/directive-between-units-runs]

A relationship written over several lines, where the line break follows
whitespace, is printed on one line unless a comment or directive prevents
joining. In that case, later structural parts and standalone trivia stand one
level inside the relationship. The spaces and tabs at the end of each gap's
first line are printed as one space, since a whitespace run must start before LF
to continue the relationship. Retain complete multiline directives and name
interiors. The interior of a directive stays as written under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier prints the
interior of a block comment as written, except where the interior has several
lines and every line after the first, the line of the closing mark included,
starts with `*`. There the lines move as [Directives](./flowchart.md#directives)
says.

[fixture: relationship-spacing/over-lines-joined] [fixture:
relationship-spacing/comment-continuation-with-multiline-names] [fixture:
relationship-spacing/directive-continuation-four-spaces] [fixture:
relationship-spacing/multiline-directive-line-tail] [fixture:
relationship-spacing/tab-at-the-line-end-before-a-comment-line] [fixture:
requirement/relationship-spacing/directive-star-interior-moved]

A line break stays where joining it changes the drawing in some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and where a `;` ends the last line; comment regions that join physical lines
keep their original layout.

[fixture: multi-line-statements/relationship-last-line-semicolon-kept] [test:
requirement/relationship-spacing/comment-region-continuation-kept]

Input
([relationship-spacing/spaces-and-touching-input.mmd](../tests/fixtures/requirement/relationship-spacing/spaces-and-touching-input.mmd)):

```mmd
requirementDiagram
a-satisfies->b
a  -  satisfies  ->  b
b<-satisfies-a
b  <-  copies  -  a
```

Output
([relationship-spacing/spaces-and-touching-output.mmd](../tests/fixtures/requirement/relationship-spacing/spaces-and-touching-output.mmd)):

```mmd
requirementDiagram
  a - satisfies -> b
  a - satisfies -> b
  b <- satisfies - a
  b <- copies - a
```

Input
([relationship-spacing/directive-between-units-input.mmd](../tests/fixtures/requirement/relationship-spacing/directive-between-units-input.mmd)):

```mmd
requirementDiagram
a -%%{init: {}}%%satisfies  ->  b
a  %%{init: {}}%% - contains -> b
```

Output
([relationship-spacing/directive-between-units-output.mmd](../tests/fixtures/requirement/relationship-spacing/directive-between-units-output.mmd)):

```mmd
requirementDiagram
  a - %%{init: {}}%% satisfies -> b
  a %%{init: {}}%% - contains -> b
```

### Class lists

The classes after `:::`, in a requirement, in an element, and in a statement of
a name and its classes, the first class touches the `:::`, and the `,` between
them touches the class before it and has one space after it, as the `,` between
the classes of an ER diagram does: `requirement r ::: a , b {` is printed
`requirement r:::a, b {`. The `:::` touches the name before it: the classes are
a part of how the statement names one requirement or element, so the `:::` is a
colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)).

[fixture: class-lists/in-requirement-and-element] [fixture:
class-lists/shorthand]

A class is a string, or an unquoted text that may hold whitespace between its
words, which is part of the class. The whitespace at the start and at the end of
an unquoted class is no part of it, and is dropped. A run of spaces and tabs
inside a class stays as written, in a requirement, in an element, in a statement
of a name and its classes, and in a `class` statement, and so does one inside
the name of a `classDef`, whatever the settings and the styles declare.
mermaid.js gives a node the style of the `classDef` that has the same characters
as one of its classes for a name, so `c   d` and `c d` are two classes: the node
of `element e:::c   d {` takes no style from `classDef "c d" fill:red`, and
printed `element e:::c d {` it takes it; `classDef "c   d" fill:red` gives no
style to the node of the class `c d`, and printed `classDef "c d" fill:red` it
does (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: class-lists/requirement-class-runs-kept] [fixture:
class-lists/requirement-class-tabs-kept] [fixture:
class-lists/shorthand-class-runs-kept] [fixture:
class-lists/shorthand-class-tabs-kept] [fixture:
class-lists/element-class-runs-kept] [fixture:
class-lists/element-class-tabs-kept] [fixture:
class-lists/class-statement-class-runs-kept] [fixture:
class-lists/class-statement-class-tabs-kept] [fixture:
class-lists/classdef-name-runs-kept] [fixture: class-lists/string-classes]
[fixture: class-lists/quoted-names-and-classes] [fixture:
class-lists/classes-with-spaces] [fixture:
class-lists/element-classes-with-spaces] [fixture:
class-lists/element-classes-with-tabs] [fixture:
class-lists/element-string-classes-with-spaces] [fixture:
class-lists/white-space-classdef-runs-kept] [fixture:
class-lists/white-space-style-runs-kept] [fixture:
class-lists/white-space-font-family-direct-class-list-runs-kept] [fixture:
class-lists/white-space-theme-css-requirement-class-runs-kept] [fixture:
class-lists/white-space-theme-css-shorthand-class-runs-kept] [fixture:
class-lists/white-space-classdef-element-class-runs-kept] [fixture:
class-lists/white-space-style-element-class-runs-kept] [fixture:
class-lists/white-space-font-family-direct-element-class-list-runs-kept]
[fixture: class-lists/white-space-theme-css-element-class-runs-kept]

A class in quotes that is one plain word is printed without them (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)). After the
`:::` of a requirement, of an element, or of a statement of a name and its
classes, and in a `class` statement after the first line break between two of
its units that stays, a class keeps its quotes where a line break that the
statement keeps follows it with only whitespace, directives, and comments
between, as a name does (see [Names](#names)).

[fixture: class-lists/quoted-names-and-classes] [fixture:
class-lists/classes-before-kept-line-breaks-in-quotes] [test: cut class list: a
class of an element that ends its line keeps its quotes] [test: cut shorthand
list: a class that ends a line keeps its quotes] [test: cut class statement: a
class that ends a later line keeps its quotes]

A `%%` or a `;` after the first character of an unquoted class is a character of
the class, as in an unquoted name: the text after a `%%` is no comment, and the
whitespace around them is part of the class and stays as written. This holds
after the `:::` of a requirement, of an element, and of a name and its classes,
and for a class on a line of its own in a `class` statement. `r:::c;  %% c` has
the one class `c;  %% c`: `classDef "c; %% c" fill:red` gives its style to the
node of `r:::c; %% c`, and none to the node of `r:::c;  %% c` (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: class-lists/requirement-class-percent-and-semicolon-runs-kept]
[fixture: class-lists/element-class-percent-and-semicolon-runs-kept] [fixture:
class-lists/shorthand-class-percent-and-semicolon-runs-kept] [fixture:
class-lists/class-statement-class-percent-and-semicolon-runs-kept]

The spaces and tabs at the ends of a string are inside its quotes, so they are
part of the class like a run inside it, and stay as written:
`requirement r:::"  c  " {`, and the same with a tab at each end, takes no style
from `classDef " c " fill:red`, and printed `requirement r:::" c " {` it takes
it (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A selector of the settings that compares the characters of the `class`
attribute, such as `[class*="c d"]`, changes none of this.

[fixture: class-lists/requirement-string-class-ends-kept] [fixture:
class-lists/element-string-class-ends-kept] [fixture:
class-lists/shorthand-string-class-ends-kept] [fixture:
class-lists/class-statement-string-class-ends-kept] [fixture:
class-lists/classdef-name-string-ends-kept] [fixture:
class-lists/requirement-string-class-end-tabs-kept] [fixture:
class-lists/element-string-class-end-tabs-kept] [fixture:
class-lists/shorthand-string-class-end-tabs-kept] [fixture:
class-lists/class-statement-string-class-end-tabs-kept] [fixture:
class-lists/classdef-name-string-end-tabs-kept] [fixture:
class-lists/classes-with-spaces-kept-where-css-reads-class] [fixture:
class-lists/shorthand-classes-kept-where-css-reads-class] [fixture:
class-lists/element-classes-with-spaces-kept-where-css-reads-class]

The spaces and tabs between a class and a directive after it are one space, and
the runs in the class stay: `r ::: c   d  %%{init: {}}%%  ` is printed
`r:::c   d %%{init: {}}%%`. A directive inside the class
(`c  %%{init: {}}%%  d`) leaves the class as written, and so does a `;` that
ends it (`c   d;`). A U+2028 or a U+2029 after a class is whitespace to
mermaid.js, which no class holds: it is dropped with the whitespace at the end
of the line, and the runs of the class stay.

[fixture: class-lists/shorthand-class-ends-dropped-before-directive] [fixture:
class-lists/shorthand-class-directive-inside-kept] [fixture:
class-lists/shorthand-class-ends-with-semicolon-kept] [fixture:
class-lists/element-class-ends-dropped-before-directive] [fixture:
class-lists/element-class-directive-inside-kept] [test: U+2028 after the class
of a requirement] [test: U+2029 after the class of a requirement]

A directive between the parts stays where it is.

[fixture: class-lists/directive-between-parts]

Input
([class-lists/in-requirement-and-element-input.mmd](../tests/fixtures/requirement/class-lists/in-requirement-and-element-input.mmd)):

```mmd
requirementDiagram
requirement r ::: a , b {
id: 1
}
element e:::c{
}
requirement s:::a,b,c {
}
```

Output
([class-lists/in-requirement-and-element-output.mmd](../tests/fixtures/requirement/class-lists/in-requirement-and-element-output.mmd)):

```mmd
requirementDiagram
  requirement r:::a, b {
    id: 1
  }
  element e:::c {
  }
  requirement s:::a, b, c {
  }
```

Input
([class-lists/string-classes-input.mmd](../tests/fixtures/requirement/class-lists/string-classes-input.mmd)):

```mmd
requirementDiagram
requirement r:::"a b" , "c" {
}
r ::: "d"
```

Output
([class-lists/string-classes-output.mmd](../tests/fixtures/requirement/class-lists/string-classes-output.mmd)):

```mmd
requirementDiagram
  requirement r:::"a b", c {
  }
  r:::d
```

Input
([class-lists/requirement-class-runs-kept-input.mmd](../tests/fixtures/requirement/class-lists/requirement-class-runs-kept-input.mmd)):

```mmd
requirementDiagram
requirement r:::  c   d  {
id: 1
}
requirement q:::"e   f" , g    h {
id: 2
}
classDef "c d" fill:red
classDef "e f" fill:blue
classDef "g h" fill:green
```

Output
([class-lists/requirement-class-runs-kept-output.mmd](../tests/fixtures/requirement/class-lists/requirement-class-runs-kept-output.mmd)):

```mmd
requirementDiagram
  requirement r:::c   d {
    id: 1
  }
  requirement q:::"e   f", g    h {
    id: 2
  }
  classDef "c d" fill: red
  classDef "e f" fill: blue
  classDef "g h" fill: green
```

### Styles and classes

Name and class lists use a comma that touches the name before it and has one
space after it, as Prettier prints a comma where mermaid.js reads the list the
same: [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form
for spaces and tabs, as Prettier prints `f(a,b)` as `f(a, b);`. The two lists of
a `class` statement remain separated by one space. Statement-ending whitespace
is dropped where the style context ends at LF. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), spaces and tabs at
the end of a line are dropped, as Prettier prints `x();` followed by a space and
a tab as `x();`. The first style stands after one space. The gap before the
first style is one space in [ER diagrams](./er.md#styles-and-classes);
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
that gap the same form. For ordinary single-line property/value styles in
`style` or `classDef`, put no space before the first colon of each style and one
before its nonempty value; separate styles with a comma and one following space.
A style property has the colon of a key, and the comma between styles separates
items; [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these
marks their spacing for spaces and tabs: no preceding space, and one space
before a nonempty value or the next style.

[fixture: styles-and-classes/empty-style-value]

Print a run of spaces or tabs between two words of a style as one space, in a
style with a `:` and in one without: `stroke-dasharray:  5    5` becomes
`stroke-dasharray: 5 5`, and `4px    wide` becomes `4px wide`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
between the words of a style, which are values that follow one another: Prettier
prints `margin: 1px    2px;` in CSS as `margin: 1px 2px;`. Whether whitespace
stands between two words stays as written: `fill #f00` and `fill#f00` are kept
apart, since a word that touches the next stays touching, as a gap does
elsewhere (see [Directives](#directives)), and joining the words would hide
where one word ends. Mermaid concatenates the native style units whatever
whitespace separates them: `stroke-dasharray: 5 5` still means
`stroke-dasharray:55`, so the Db does not change. For example,
`fill   : navy, stroke  : black` becomes `fill: navy, stroke: black`. A style
that starts with the `:` has no whitespace before it and one space after it, as
any other (rule 1 for spaces and tabs, as above): `style r :  red   x` is
printed `style r : red x`. The gaps between words of a style that starts with
`:` become one space (rule 1, as above).

[fixture: styles-and-classes/style-colon-first-run-spaced]

Where a style starts with `::`, as in `style r ::b`, the first `:` is the colon
of the empty name and `:b` is its value, so it is printed `style r : :b`; where
nothing follows the first `:`, as in `style r :`, no space is added after it.

[fixture: styles-and-classes/style-colon-at-start-forms]

A style that starts with the `:` after a `,` is printed in the same form: the
`,` has no whitespace before it and one space after it, and the `:` has one
space after it where its value is not empty
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as above). `style r fill:red,:b` and `style r fill:red ,  :  b` are printed
`style r fill: red, : b`. In `style r fill:red,::b` the first `:` is the colon
of the empty name and `:b` is its value, so it is printed
`style r fill: red, : :b`; where nothing follows the `:`, as in
`style r fill:red,:`, no space is added after it. A directive between the `,`
and the `:`, with only spaces and tabs around it, leaves the styles of the
statement as written.

[fixture: styles-and-classes/style-colon-after-comma-touching] [fixture:
styles-and-classes/style-colon-after-comma-spaced] [fixture:
styles-and-classes/style-colon-after-comma-empty-value-and-double-colon]
[fixture: styles-and-classes/style-colon-after-comma-directive-kept]

A header or exterior line break that ordinarily joins does not delay this
spacing until another formatting. Style interiors containing line separators
outside a directive or a comment, comments, a directive between the `,` that
starts a style and its `:`, with only spaces and tabs around it, statements that
hold a directive and have a kept semicolon on their physical line, and
statements on a line that holds a kept semicolon and a `#` retain the existing
style layout. A directive inside the statement does not otherwise keep its
styles as written: the directive stays where it stands, and since mermaid.js
reads the styles without it, their gaps are printed, except that a `:` keeps the
whitespace around it where a directive ends the name before it, stands beside
it, or starts the value. A directive beside a `,` between two styles stays
there, and the gap on each side of it is printed as it is without the directive:
`style r fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is printed
`style r fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a directive
separates no two styles:
`style r fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style r fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. The keywords `style`
and `classDef` keep the case in which they are written.

[fixture: styles-and-classes/style-comma-beside-directive] [fixture:
styles-and-classes/style-unit-padding] [fixture:
styles-and-classes/class-def-names] [fixture: styles-and-classes/style-names]
[fixture: styles-and-classes/class-lists] [fixture:
styles-and-classes/styles-as-written] [fixture:
styles-and-classes/style-words-run-spaced] [fixture:
styles-and-classes/style-words-touching-kept] [fixture:
styles-and-classes/style-words-directive] [fixture:
styles-and-classes/trailing-whitespace-dropped] [fixture:
styles-and-classes/keyword-case-kept] [fixture:
styles-and-classes/keyword-case-semicolon-line-kept]

A `;` at the end of a style that the line rule does not ignore is a character of
the style; it stays because removing it changes the SVG in some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: styles-and-classes/ending-semicolon-kept]

Ignored semicolons follow
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement).

[fixture: styles-and-classes/ignored-style-terminator-dropped]

A style that holds no `:`, such as `4px`, is not a property and value pair, so
its text stays as written, except that a run of spaces between its words is
printed as one space (rule 1, as above); the other styles of the statement are
spaced as usual.

[fixture: styles-and-classes/style-without-colon]

A `class` statement may go on after a line break. The names before the break are
read in the style context, where an unquoted name is a `style-word`
(diagrams/requirement.md, The style context, rule 1), and the names after it in
the statement context, where an unquoted name may hold whitespace and other
characters. The statement is printed on one line when every name after the first
line break is a string or an unquoted name that is a `style-word`: the lexer
reads such a name the same way on one line, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between the two lists, which are values that follow one another.

[fixture: styles-and-classes/class-over-lines-joined] [fixture:
styles-and-classes/class-uppercase-digit-next-line] [fixture:
styles-and-classes/class-over-lines-quoted-joined] [fixture:
styles-and-classes/class-names-strings-runs-kept]

Otherwise the line break stays, since some of the versions that count reject
such a name on the line of the node names (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and the later lines stand one level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column.

[fixture: styles-and-classes/class-over-lines-kept]

The names after the first line break that stays are read in the statement
context, where a line feed that no whitespace precedes ends the statement. So
where spaces or tabs stand before a later line break that stays, one space stays
there, unless whitespace before a directive on that line already does. For the
same reason, no empty line is printed right after the first line break that
stays, or, where comment lines follow it, right after the last of them. The
later empty lines stay, and so does one before a comment line, which mermaid.js
removes together with that line, or after a line of directives, whose
indentation takes the line breaks after it once the directives are removed. A
comment line after that line of directives is removed together with this
indentation, so an empty line after it is left out as well.

[fixture: styles-and-classes/class-over-lines-space-before-break-kept] [fixture:
styles-and-classes/class-over-lines-space-after-comma-kept] [fixture:
styles-and-classes/class-over-lines-space-after-directive-kept] [fixture:
styles-and-classes/class-over-lines-space-before-empty-line-kept] [fixture:
styles-and-classes/class-over-lines-space-before-directive-only] [fixture:
styles-and-classes/class-over-lines-empty-line-after-first-break-left-out]
[fixture: styles-and-classes/class-over-lines-empty-line-after-comment-left-out]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-comment-in-joined-left-out]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-later-leaving-break-left-out]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-later-comment-kept]
[fixture: styles-and-classes/class-over-lines-empty-line-after-directive-joined]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-directive-line-kept]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-directive-and-comment-left-out]
[fixture: styles-and-classes/class-over-lines-empty-line-before-comment-kept]
[test: requirementDiagram: U+2028 and a line break between the names of a class
statement]

There the last name of the first list keeps its quotes, since without them it
would take the class after it into the name.

[fixture: styles-and-classes/class-over-lines-last-name-keeps-quotes]

Right after the line break that stays there, or after the comment lines that
follow it, a line of directives that touch each other holds only its indentation
once the directives are removed. With `tabWidth: 0` and without `useTabs` a
level gives none, so one space is printed before the directives there: some of
the versions that count reject the form without it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A line whose directives are apart takes that space too, so that these lines
start alike.

[fixture: styles-and-classes/class-over-lines-directive-line-zero-width]
[fixture:
styles-and-classes/class-over-lines-directive-lines-after-comment-zero-width]
[fixture: styles-and-classes/class-over-lines-directive-line-zero-width-tabs]

A name that holds a directive is no `style-word`, since the style context
rejects a directive inside a unit.

[fixture: styles-and-classes/class-name-with-directive-kept]

A line break next to a comment line stays, while the comment and structural
continuations stand one level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column.

[fixture: styles-and-classes/class-over-lines-with-comment-line-kept]

Input
([styles-and-classes/class-def-names-input.mmd](../tests/fixtures/requirement/styles-and-classes/class-def-names-input.mmd)):

```mmd
requirementDiagram
classDef a ,b ,  c fill:red
classDef default fill:#f9f,stroke-width:4px
classDef "d" fill:red
```

Output
([styles-and-classes/class-def-names-output.mmd](../tests/fixtures/requirement/styles-and-classes/class-def-names-output.mmd)):

```mmd
requirementDiagram
  classDef a, b, c fill: red
  classDef default fill: #f9f, stroke-width: 4px
  classDef d fill: red
```

Input
([styles-and-classes/styles-as-written-input.mmd](../tests/fixtures/requirement/styles-and-classes/styles-as-written-input.mmd)):

```mmd
requirementDiagram
style r fill : #f9f , stroke:#333
style r stroke-dasharray: 5 5
style r fill:red   ,   stroke:blue
style r   fill: red;
```

Output
([styles-and-classes/styles-as-written-output.mmd](../tests/fixtures/requirement/styles-and-classes/styles-as-written-output.mmd)):

```mmd
requirementDiagram
  style r fill: #f9f, stroke: #333
  style r stroke-dasharray: 5 5
  style r fill: red, stroke: blue
  style r fill: red;
```

Input
([styles-and-classes/class-over-lines-joined-input.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-joined-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
class r
c
class r c
,d
class r
c,d
class r c ,
d
```

Output
([styles-and-classes/class-over-lines-joined-output.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-joined-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  class r c
  class r c, d
  class r c, d
  class r c, d
```

Input
([styles-and-classes/class-over-lines-kept-input.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-kept-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
class r
c d
class r
c.d
class r
c#d
```

Output
([styles-and-classes/class-over-lines-kept-output.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-kept-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  class r
    c d
  class r
    c.d
  class r
    c#d
```

### Direction

A direction line is `direction` and its value, with the text that mermaid.js
does not read before and after them. Each run of spaces and tabs inside that
text is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
One space stands between it and `direction`, where they were written apart, and
between `direction` and the value, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs on each side of a keyword between two things and between a
keyword and what it takes. The values `tb`, `bt`, `rl`, and `lr` are printed in
upper case, since the examples of the documentation of mermaid.js write them
only so, and [rule 3](./printed-form.md#3-a-spelling) takes that form (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).

[fixture: direction/spacing] [fixture: direction/spaces-around] [fixture:
direction/text-collapsed] [fixture: direction/text-inner-whitespace-collapsed]
[fixture: direction/text-both-sides-inner-whitespace-collapsed] [fixture:
direction/case-one-form]

A U+2028 or U+2029 between `direction` and the value is printed as that one
space too, as
[section 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives a
whitespace character between two units, except where
[Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between direction and its value in a requirement diagram] [test:
U+2029 between direction and its value in a requirement diagram]

A U+2028 or U+2029 in a direction line whose value is taken stays where the text
after it, up to the next U+2028, U+2029, or line break, holds `direction` and
then a value that mermaid.js tries before the value of the line, also where the
whitespace between the two holds a line break, a U+2028, or a U+2029. Directives
are left out. mermaid.js tries `TB`, `BT`, `RL`, and `LR` in this order, in any
case, and the first of them that the line holds gives the direction. With a
space in place of the character, `direction LR`, U+2028, and `[direction TB]`
would give the direction `TB`.

[test: requirement: U+2028 in a direction line before a value that is tried
first, in a requirement diagram] [test: requirement: U+2029 in a direction line
before a value that is tried first, in a requirement diagram] [test:
requirement: U+2028 in a direction line before `BT`, in a requirement diagram]
[test: requirement: U+2028 in a direction line before `RL`, in a requirement
diagram] [test: requirement: U+2028 in a direction line before a value in lower
case, in a requirement diagram] [test: requirement: U+2028 in a direction line
before a `direction` whose value stands after another U+2028, in a requirement
diagram] [test: requirement: U+2028 in a direction line before a `direction`
that holds a directive, in a requirement diagram] [test: requirement: U+2028 in
a direction line before a value that is tried later, in a requirement diagram]
[test: requirement: U+2028 in a direction line before the same value, in a
requirement diagram] [test: requirement: U+2028 in a direction line before a
value past the next U+2028, in a requirement diagram] [test: requirement: U+2028
in a direction line before a `direction` whose value stands after a U+2029, in a
requirement diagram] [test: requirement: U+2028 in a direction line before a
value past the next U+2029, in a requirement diagram] [test: requirement: U+2028
in a direction line before a value past the next line break, in a requirement
diagram] [test: requirement: U+2028 in a direction line before a `direction`
whose value stands after a line break, in a requirement diagram]

The value of a direction line is taken where no other direction line follows it
in the diagram. A direction line that starts with `%%` and is printed on a line
of its own, where it is a comment (see
[Statements one per line](#statements-one-per-line)), is not counted. Where it
is printed so because the space gives the line before it its value, that line is
printed with the space. Elsewhere this does not apply.

[test: requirement: U+2028 in a direction line that another follows, in a
requirement diagram] [test: requirement: U+2028 in a direction line that follows
another, in a requirement diagram] [test: requirement: two direction lines with
a U+2028 that a third follows, in a requirement diagram] [test: requirement:
U+2028 in a direction line that another with a U+2028 follows, in a requirement
diagram] [test: requirement: U+2028 in a direction line before a `%%` line that
is printed as a comment, in a requirement diagram] [test: requirement: U+2028 in
a direction line before a `%%` line that stays on its line, in a requirement
diagram] [test: requirement: puts a direction line that starts with %% on a line
of its own where a space gives its value to the line before]

It does not apply either where the gap between `direction` and the value is not
printed on one line, as where a comment line stands there, or a directive with a
line break beside it, or where a U+2028 or U+2029 stays there: what starts at
the first `direction` cannot reach the later one across it. A line break inside
a directive does not count, since mermaid.js removes the directive before it
reads the line. A line break there that is printed as a space, with the U+2028
and U+2029 beside it, does not stop the line.

[test: requirement: U+2028 in a direction line after a kept U+2028 before its
value, in a requirement diagram] [test: requirement: U+2028 in a direction line
after a comment line before its value, in a requirement diagram] [test:
requirement: U+2028 in a direction line after a U+2028 and a line break before
its value, in a requirement diagram] [test: requirement: U+2028 in a direction
line after a line break before its value, in a requirement diagram] [test:
requirement: U+2028 in a direction line after a directive and a line break
before its value, in a requirement diagram] [test: requirement: U+2028 in a
direction line after a U+2029, a directive, and a line break before its value,
in a requirement diagram] [test: requirement: U+2028 in a direction line after a
directive before its value, in a requirement diagram] [test: requirement: U+2028
in a direction line after a directive that holds a line break before its value,
in a requirement diagram] [test: requirement: U+2029 in a direction line after a
line break that a semicolon keeps before its value, in a requirement diagram]

A value written on a later line is printed after `direction` on one line, save
where one line would give another direction, let the statement take a later
line, split its direction line, or make a direction line that the formatter
would write otherwise, as said below.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `direction` and its value, as Prettier prints
`return  x` as `return x;`. Rules 1 to 3 give a line break there no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: direction/value-on-next-line-joined]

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
`;`, in a requirement diagram] [test: U+2029 in the indentation of the value
after a directive and an ignored `;`, in a requirement diagram] [test: U+00A0 in
the indentation of the value after a directive and an ignored `;`, in a
requirement diagram] [test: U+00A0 before the line break after a directive and
an ignored `;` of a direction line, in a requirement diagram] [test: U+2028
before the line break after a directive and an ignored `;` of a direction line,
in a requirement diagram] [test: U+2029 before the line break after a directive
and an ignored `;` of a direction line, in a requirement diagram]

The line breaks between `direction` and the value stay where one line would give
another direction: where the text from the value up to the next U+2028, U+2029,
or line break holds `direction` and then a value that mermaid.js tries before
the value of the line, also where the whitespace between the two holds a line
break, a U+2028, or a U+2029. Directives and a `;` that the line rule ignores
are left out. The lines that stay take the usual continuation indentation,
without spaces or tabs at their ends. So `direction`, a line break, and
`LR direction TB` is printed on two lines, since `direction LR direction TB`
gives the direction `TB`, while `TB direction LR` on the later line is joined.

[fixture: direction/directive-before-an-earlier-value-kept] [fixture:
direction/value-before-one-tried-first-kept] [fixture:
direction/value-before-one-tried-later-joined] [fixture:
direction/value-before-one-tried-first-on-a-later-line-kept] [fixture:
direction/value-before-one-tried-first-after-an-empty-line-kept] [fixture:
direction/value-before-one-tried-first-with-a-directive-kept] [fixture:
direction/value-before-one-tried-first-with-a-semicolon-kept] [fixture:
direction/value-before-one-tried-first-after-a-description-block-kept] [test:
requirement: U+2028 after the value on a later line, before a `direction` with a
value that is tried first, in a requirement diagram] [test: requirement: U+2029
past a `direction` with a value that is tried first on the line of the value, in
a requirement diagram] [fixture:
direction/value-before-a-split-one-tried-first-kept]

They are not kept for the direction where the line does not give it: where
another direction line follows among the statements of the diagram and where the
line starts with `%%` and is printed as a comment. The last direction line gives
the direction, also one that starts with `%%`: it stays on its line where the
direction would change without it (see
[Statements one per line](#statements-one-per-line)).

[fixture: direction/value-that-a-later-direction-follows-joined] [fixture:
direction/directive-before-an-earlier-value-that-a-direction-follows-joined]
[fixture: direction/value-before-a-percent-line-with-its-value-joined] [fixture:
direction/value-before-a-percent-line-with-the-joined-value-joined] [fixture:
direction/value-before-a-percent-line-with-a-third-value-joined] [fixture:
direction/value-before-a-percent-line-on-a-semicolon-line-joined] [fixture:
direction/percent-value-before-one-tried-first-that-is-a-comment-joined]
[fixture:
direction/percent-value-before-one-tried-first-on-a-semicolon-line-kept]
[fixture:
direction/percent-value-before-one-tried-first-after-a-description-block-kept]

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
direction/percent-value-before-a-later-line-before-a-percent-line-kept]
[fixture:
direction/percent-value-before-a-later-line-with-the-same-value-that-is-a-comment-joined]
[test: requirement: U+2028 past the `direction` that ends the line of the value,
before a later line with that value, in a requirement diagram] [test:
requirement: U+2029 past the `direction` that ends the line of the value, before
a later line with that value, in a requirement diagram] [test: requirement:
U+2028 before the `direction` that ends the line of the value, before a later
line with that value, in a requirement diagram] [test: requirement: U+2029
before the `direction` that ends the line of the value, before a later line with
that value, in a requirement diagram]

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

[fixture: direction/value-before-a-lower-case-same-value-kept] [fixture:
direction/directive-before-a-lower-case-same-value-kept] [fixture:
direction/value-before-a-direction-with-a-directive-inside-kept]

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
printed as a space, so it keeps the line breaks too. `LR direction%%{x}%% LR`
keeps them as well, since a requirement diagram prints a space before that
directive, while `LR direction %%{x}%% LR` is joined.

[fixture: direction/value-before-a-direction-with-two-spaces-joined] [fixture:
direction/value-before-two-spaces-before-a-later-direction-joined] [test:
requirement: U+2028 between the later `direction` and its value keeps the line
break] [test: requirement: a no-break space between the later `direction` and
its value keeps the line break]

A direction line with a comment, or a directive that starts a line after the
line of `direction`, keeps its line breaks and indents structural continuations
one level deeper. A line break after a directive that ends a line is joined,
where nothing above keeps it (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
`direction %%{x}%%`, a line break, and `LR` is printed `direction %%{x}%% LR`.
Lines that a comment line after U+2028 or U+2029 joins stay as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A directive between two units has a space on each side where the ordinary gap
has a space, as under [flowchart](./flowchart.md#directives).

[fixture: direction/directive-and-comment-line-kept] [fixture:
direction/value-on-next-line-after-directive-before-direction-joined] [fixture:
direction/directive-at-line-end-joined] [fixture:
direction/value-on-next-line-before-directive-joined] [fixture:
direction/directive-at-the-start-of-the-value-line-kept] [test: U+2028 and a
comment line between direction and its value] [test: U+2029 and a comment line
between direction and its value]

The rule of the lexer for a direction line takes the whole line, so a
relationship that ends with `direction LR` is a direction line with the text
before it.

[fixture: direction/after-relationship]

Input
([direction/text-collapsed-input.mmd](../tests/fixtures/requirement/direction/text-collapsed-input.mmd)):

```mmd
requirementDiagram
x   direction  RL   y  z
foo direction LR %% c
direction LR;
direction LRX
```

Output
([direction/text-collapsed-output.mmd](../tests/fixtures/requirement/direction/text-collapsed-output.mmd)):

```mmd
requirementDiagram
  x direction RL y z
  foo direction LR %% c
  direction LR;
  direction LRX
```

Input
([direction/case-one-form-input.mmd](../tests/fixtures/requirement/direction/case-one-form-input.mmd)):

```mmd
requirementDiagram
DIRECTION lr
Direction Tb
direction bt
direction Rl
```

Output
([direction/case-one-form-output.mmd](../tests/fixtures/requirement/direction/case-one-form-output.mmd)):

```mmd
requirementDiagram
  direction LR
  direction TB
  direction BT
  direction RL
```

### Statements one per line

Nothing separates two statements of a requirement diagram, and mermaid.js reads
statements that follow one another on a line. A line of two statements is hard
to read, and [flowchart](./flowchart.md#statements-one-per-line),
[sequence](./sequence.md#statements-one-per-line), and
[state](./state.md#statements-one-per-line) diagrams print one statement on a
line too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. Each statement is printed on a line of its own: a statement after the
`}` of a body, an empty description block after the header or after a statement
that ends with a `}` or with a string, and the statement that a string at the
end of a `style`, `classDef`, or `class` statement starts.

[fixture: statements-one-per-line/header-then-empty-description-block] [fixture:
statements-one-per-line/after-closing-brace] [fixture:
statements-one-per-line/after-string-name] [fixture:
statements-one-per-line/empty-description-blocks]

A closed directive between two statements on one line stands on a line of its
own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements)).
A directive that is not closed after a statement keeps its layout as written.

[fixture: statements-one-per-line/directive-after-statement] [fixture:
statements-one-per-line/directive-after-statement-right-touching] [fixture:
statements-one-per-line/directive-after-statement-left-touching] [fixture:
directives/unclosed-after-statement-kept]

After a `style`, `classDef`, or `class` statement, the lexer is still in the
style context, so a string on its line starts the next statement and the line
feed after it, not a `newline` unit, lets that statement go on:
`style r fill:red "r"` and a line `:::c` give r the class c. The statement is
printed on a line of its own, with its parts on one line. Rules 1 to 3 give that
line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: statements-one-per-line/string-continued-after-styles]

A statement of that kind with a comment line, or a directive that starts a line,
in it cannot be joined, and has to stay on the line of the statement before it;
so does one that stands on a line that holds a `;`, since such a line keeps its
statements together (see below). The two stay on that line, with the whitespace
between their parts formatted as anywhere else, the second keeps its line
breaks, and its later lines stand at the indentation of the statements:
`style r fill:red "r"`, a comment line, and `:::c` are printed
`style r fill: red "r"`, the comment line, and `:::c`, one below the other.
Where a comment line after U+2028 or U+2029 joins lines to text, the line is
printed as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
A line break or a directive inside a string is a part of the string, and does
not keep the statement from being joined. Since such a statement keeps its line
breaks, a name that one of them follows keeps its quotes (see [Names](#names)),
and, as in a [`class` statement](#styles-and-classes), where spaces or tabs
stand before a line break after the first one, one space stays there.

[fixture:
statements-one-per-line/continued-with-directive-before-comment-line-quotes-kept]
[fixture: statements-one-per-line/continued-with-space-before-later-break-kept]
[fixture: statements-one-per-line/continued-with-directive-in-string-joined]
[fixture:
statements-one-per-line/continued-with-directive-after-line-break-in-string-joined]
[fixture: statements-one-per-line/continued-with-comment-line-formatted]
[fixture:
statements-one-per-line/continued-with-directive-at-line-start-formatted]
[fixture: statements-one-per-line/continued-on-semicolon-line-formatted]
[fixture: statements-one-per-line/continued-on-ignored-semicolon-line-indented]
[fixture:
statements-one-per-line/continued-after-statement-over-lines-formatted]
[fixture:
statements-one-per-line/continued-after-class-with-comment-line-formatted]

In `style r fill:#f00;"r"`, the `#` stays next to the colon. With the space that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts after the colon,
the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines) no
longer removes the `;`, and some of the versions that count reject
`style r fill: #f00;"r"` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: statements-one-per-line/continued-on-ignored-semicolon-line-indented]

A directive that ends a line of such a statement does not keep that line break
(see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).

[fixture: statements-one-per-line/continued-with-directive-joined]

A statement of that kind that ends on a line that holds a kept `;`, such as the
`;` of the class `c;` in `:::c;` or the last character of a comment, is printed
on a line of its own with its parts on one line, as it is without the `;`. Rules
1 to 3 give that line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
Where a comment line starts after a U+2028 or U+2029 on that line, the line is
printed as written, from the statement before it to the end of the comment line:
on a line of its own, the string would stand alone, which mermaid.js rejects.

[fixture: statements-one-per-line/string-continued-on-semicolon-line-joined]
[test:
requirement/statements-one-per-line/continued-semicolon-class-comment-region-ls]
[test:
requirement/statements-one-per-line/continued-semicolon-class-comment-region-ps]
[test:
requirement/statements-one-per-line/continued-comment-semicolon-region-ls]
[test:
requirement/statements-one-per-line/continued-comment-semicolon-region-ps]
[test:
requirement/statements-one-per-line/continued-classdef-semicolon-comment-region-ls]
[test:
requirement/statements-one-per-line/continued-class-semicolon-comment-region-ls]
[test:
requirement/statements-one-per-line/continued-relationship-semicolon-comment-region-ls]
[test:
requirement/statements-one-per-line/continued-semicolon-class-region-with-directive-ls]
[test:
requirement/statements-one-per-line/continued-semicolon-class-region-then-comment-line-ls]
[test:
requirement/statements-one-per-line/continued-semicolon-class-region-then-empty-line-and-statement-ls]
[test:
requirement/statements-one-per-line/continued-semicolon-class-with-percent-then-whitespace-line]
[test:
requirement/statements-one-per-line/continued-semicolon-class-region-then-whitespace-line-and-statement-ls]

A line that holds a kept `;` keeps its statements together, except where it is
split at a description block, where mermaid.js reads the lines as it reads the
one (see [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). Where
`style`, `:`, and `#` occur in that order with no whitespace between the `:` and
the `#`, the line rule of mermaid.js removes the last `;` after the `#`. Moving
a statement to a line of its own can therefore make the rule stop ignoring a `;`
or ignore another. In
`a - satisfies -> "style:#x" accDescr {} e - satisfies -> f;g`, where the block
has no form with the `:`, the target of the second relationship is `fg`, while
on a line of its own `f;g` is the target `f;g`. So the statements of such a line
stay on it, with the whitespace between them formatted as anywhere else, and the
kept `;` stays as written. A dropped style terminator lets a preceding block
closer and the style move to separate lines. For a `;` inside a closed
directive, see [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-).

[fixture: statements-one-per-line/semicolon-line-kept] [fixture:
statements-one-per-line/dropped-style-terminator-splits-line]

Input
([statements-one-per-line/header-then-empty-description-block-input.mmd](../tests/fixtures/requirement/statements-one-per-line/header-then-empty-description-block-input.mmd)):

```mmd
requirementDiagram accDescr {}
requirement r {
id: 1
}
```

Output
([statements-one-per-line/header-then-empty-description-block-output.mmd](../tests/fixtures/requirement/statements-one-per-line/header-then-empty-description-block-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  requirement r {
    id: 1
  }
```

Input
([statements-one-per-line/string-continued-after-styles-input.mmd](../tests/fixtures/requirement/statements-one-per-line/string-continued-after-styles-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
style r fill:red "r"
:::c
classDef c fill:red "r"
:::c
class r c "r"
- satisfies -> b
class r c "r"
:::d
```

Output
([statements-one-per-line/string-continued-after-styles-output.mmd](../tests/fixtures/requirement/statements-one-per-line/string-continued-after-styles-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  style r fill: red
  r:::c
  classDef c fill: red
  r:::c
  class r c
  r - satisfies -> b
  class r c
  r:::d
```

Input
([statements-one-per-line/semicolon-line-kept-input.mmd](../tests/fixtures/requirement/statements-one-per-line/semicolon-line-kept-input.mmd)):

```mmd
requirementDiagram
requirement a {
id: 1
text: t
risk: low
verifymethod: test
}
element "style:#x" {
type: t
}
element e {
type: t
}
element "f;g" {
type: t
}
element fg {
type: t
}
a - satisfies -> "style:#x" accDescr {}   e - satisfies -> f;g
```

Output
([statements-one-per-line/semicolon-line-kept-output.mmd](../tests/fixtures/requirement/statements-one-per-line/semicolon-line-kept-output.mmd)):

```mmd
requirementDiagram
  requirement a {
    id: 1
    text: t
    risk: low
    verifymethod: test
  }
  element "style:#x" {
    type: t
  }
  element e {
    type: t
  }
  element "f;g" {
    type: t
  }
  element fg {
    type: t
  }
  a - satisfies -> "style:#x" accDescr {} e - satisfies -> f;g
```

A direction statement whose text before `direction` starts with `%%`, as the
`%% direction LR` after a description block does, is a comment at the start of a
line, which mermaid.js removes. Such a statement stays on the line of the
statement before it, and that line keeps its statements together, in two cases:
where a comment line stands in it, or a line break between `direction` and the
value stays, as one does that follows a directive which stands after a `;` that
the line rule ignores, since what follows would stay behind where the first line
is a comment, and where it is the last direction statement of the diagram and
the direction would change without it. A line break inside a directive does not
count for the first case, since mermaid.js removes the directive before the
comment line. A line break between `direction` and the value that does not stay
is joined as on any direction line, with the directives there as written, also
where the statement goes to a line of its own. The direction does not change
where the direction statement before it that stays a statement gives the same
value as it is printed, or gives it once a U+2028 or U+2029 after its value is
printed as a space, where the other rules print it so; in the second case the
space is printed (see [Direction](#direction)). The line break between
`direction` and the value of that statement counts as it is printed: it stays
where another rule keeps it, as beside an ignored `;`, and where one line would
take a later line, split its direction line, or make a direction line that the
formatter would write otherwise (see [Direction](#direction)), and is joined in
the other cases. Elsewhere this rule keeps nothing, and a statement that no
other rule keeps goes to a line of its own, which draws the same. A direction
statement on a line that a comment or a directive joins to another line stays
there, and counts for that question. A direction statement that follows a
description block that is printed with the `:` goes to a line of its own
instead, and does not count for it. mermaid.js removes no comment line that
starts with `%%{`, so a text that still starts so once its directives are
removed, as `%%{ }%%` does, keeps nothing together. On a line that stays in this
way, an empty `accDescr` block that holds a U+2028 or a U+2029 is printed as
written where `{}` would join the line with a direction line (see
[Line separators](./sequence.md#line-separators)), and a name keeps its quotes,
as on every line that is kept. A block that is printed at the first column is
printed `{}` there too, since mermaid.js reads it before any direction line.

[test: requirement: keeps the second of two direction lines after blocks with a
directive] [test: requirement: keeps a direction line that a directive with a
line break splits on its line] [test: requirement: puts a direction line over
lines that starts with %% on a line of its own where it gives the direction that
the diagram has] [test: requirement: keeps a direction line where a line that a
comment joins gives another direction] [test: requirement: keeps U+2029 inside
an empty description block after a closing brace before a direction line] [test:
requirement: prints {} for an empty description block with U+2029 at the first
column before a title that holds a direction] [test: requirement: keeps U+2029
inside an indented empty description block before a title that holds a
direction] [test: requirement: keeps the quotes of a name on the line of a
direction line that stays] [test: requirement: keeps a direction line that
starts with %% on the line of a description block] [test: requirement: keeps a
direction line that starts with %% after a description block over lines] [test:
requirement: keeps a direction line that starts with %% after a relationship]
[test: requirement: keeps a direction line with a directive before %% on its
line] [test: requirement: keeps a direction line that starts with %% after a
description block with a directive] [test: requirement: puts a direction line
that starts with %%{ on a line of its own] [test: requirement: puts a direction
line with a word before it on a line of its own] [test: requirement: puts a
direction line that starts with %% on a line of its own where a later direction
follows] [test: requirement: puts a direction line that starts with %% on a line
of its own where it gives the direction that the diagram has] [test:
requirement: keeps only the last of two direction lines that start with %% on
its line] [test: requirement: keeps a direction line over lines that starts with
%%] [test: requirement: keeps the last direction line where an earlier one stays
by a `;`] [test: requirement: puts a direction line on a line of its own where
an earlier one that stays gives the same direction] [test: requirement: puts a
direction line that starts with %% on a line of its own where a space gives its
value to the line before] [test: requirement: joins a direction line that starts
with %% that a line break beside a directive splits] [test: requirement: puts a
direction line that starts with %% and holds a directive with a line break on a
line of its own] [test: requirement: keeps a direction line that starts with %%
where the line before is printed as written] [test: requirement: keeps a
direction line that starts with %% that a comment line after its value splits]
[test: requirement: keeps a direction line that starts with %% where a comment
joins the line of the value before] [fixture:
statements-one-per-line/percent-direction-directive-over-lines-split] [fixture:
statements-one-per-line/percent-direction-over-lines-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-with-an-ignored-semicolon-and-a-directive-at-a-line-break-kept]
[fixture:
statements-one-per-line/percent-direction-with-a-directive-at-a-line-break-after-a-description-block-joined]
[fixture:
statements-one-per-line/percent-direction-after-a-description-block-on-the-line-where-a-class-statement-ends]
[test: requirement: a %% direction statement joined after a directive and
U+2028] [fixture:
statements-one-per-line/percent-direction-after-a-description-block-and-a-quoted-name-split]
[fixture: direction/value-on-a-line-with-a-semicolon-before-a-percent-line-kept]
[fixture:
direction/value-on-a-line-with-a-semicolon-before-a-percent-line-with-its-value-kept]

Where a `class` statement that starts on an earlier line ends on such a line,
the lines are printed as written: joined into one line, mermaid.js rejects the
text.

[test: requirement: keeps as written a class statement over lines that a
direction line starting with %% follows]

### Blank lines

Runs of empty lines become one empty line, and empty lines at the start and the
end of the diagram and of a body are dropped, except as the next paragraphs say.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and
the end of a file or of a block. A line of spaces and tabs only is an empty line
after the header, in a body, between statements, around a comment line, and at
the end of the text. Prettier prints a line of spaces and tabs only as an empty
line, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that
form, where no other rule keeps the whitespace as written (the lines of a value
or of a block of text, and the like). A line that holds only a form feed, a
vertical tab, U+00A0, U+3000, U+2028, or U+2029 is an empty line in the same
places.

[fixture: blank-lines/collapsed] [fixture: blank-lines/between-fields-collapsed]
[fixture: blank-lines/header-and-end-of-text-dropped] [fixture:
blank-lines/body-edges-dropped] [fixture: blank-lines/whitespace-only-lines]
[fixture: blank-lines/whitespace-only-lines-in-places] [test: requirement
whitespace-only line of a space and a tab] [test: requirement whitespace-only
line of a form feed] [test: requirement whitespace-only line of a vertical tab]
[test: requirement whitespace-only line of U+00A0] [test: requirement
whitespace-only line of U+3000] [test: requirement whitespace-only line of
U+2028] [test: requirement whitespace-only line of U+2029]

A statement that a string after a style starts (see
[Statements one per line](#statements-one-per-line)) is read in the style
context up to its first line break between two of its units, as a `class`
statement is (see [Styles and classes](#styles-and-classes)). So no empty line
is printed right after that line break where it stays, or, where comment lines
follow it, right after the last of them, and the later empty lines stay.

[fixture: statements-one-per-line/continued-with-whitespace-only-line-dropped]
[fixture:
statements-one-per-line/continued-on-semicolon-line-with-whitespace-only-line-dropped]
[fixture:
statements-one-per-line/continued-with-directive-and-whitespace-only-line-joined]
[fixture:
statements-one-per-line/continued-with-empty-line-after-later-comment-kept]

There too, with `tabWidth: 0` and without `useTabs`, one space is printed before
a line of directives that follows that line break, or follows those comment
lines, since some of the versions that count reject the form without it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: statements-one-per-line/continued-with-directive-line-zero-width]
[fixture:
statements-one-per-line/continued-with-directive-lines-after-comment-zero-width]
[fixture: statements-one-per-line/continued-with-directive-line-zero-width-tabs]

An empty line is printed after a line that mermaid.js reads as ending with an
unquoted `title`, in any letter case, where it would otherwise read the next
line as a title and reject the diagram. The word can be the right name of a
relationship, the last class after `:::` or of a `class` statement after a line
break that stays, or an `id`, `text`, `type`, or `docRef` value. mermaid.js
reads `title`, one whitespace character, a line feed included, and a character
other than `#`, `;`, or a line feed as a title (see
[The statement context](../../spec/docs/diagrams/requirement.md#the-statement-context),
rule 1); with the empty line, the character after the first line feed is a line
feed. The line that follows may be a statement, a field, a `#` comment, a line
of directives, or the `}` of a body.

[fixture: comments/title-as-target-before-hash] [fixture:
accessibility-statements/title-after-class-and-space] [fixture:
directives/class-kept-on-lines-title-before-hash] [fixture:
blank-lines/title-as-id-value] [fixture: blank-lines/title-as-text-value]
[fixture: blank-lines/title-as-final-value] [fixture:
blank-lines/title-as-docref-value] [fixture: blank-lines/title-in-mixed-case]
[fixture: directives/title-before-ignored-semicolon-and-space] [fixture:
blank-lines/title-before-directive-line]

mermaid.js removes a comment line such as `%% c` together with any empty lines
and lines of directives immediately before it. When an empty line is needed, the
printer puts it after the last such comment line. A line containing only `%%`
stays in the text that mermaid.js reads, so the empty line goes before it.

[fixture: blank-lines/title-as-final-value-before-comment] [fixture:
directives/directive-after-title-before-comment] [fixture:
directives/spaced-directives-after-title-and-comment] [fixture:
blank-lines/title-before-bare-percents]

No empty line is added where mermaid.js reads no title without one: where
whitespace stays after `title` on its line, where the line that would follow
starts at the first column with a `#` comment, where that line starts at the
first column and holds only directives with no whitespace between them, and at
the end of the diagram. A quoted name or value, and a name on the line of a
`class`, `classDef`, or `style` keyword, are read in other contexts.

[fixture: directives/after-spaced-directive-after-title] [fixture:
blank-lines/title-before-hash-at-first-column-zero-width] [fixture:
directives/comment-line-after-relationship-to-title] [fixture:
blank-lines/title-at-end-of-diagram] [fixture: directives/after-quoted-title]
[fixture: comments/title-in-class-before-hash] [fixture:
directives/after-class-definition-value-title] [fixture:
directives/after-style-value-title]

The empty lines around comment lines and directive lines are handled in the same
way.

[fixture: blank-lines/around-comment-and-directive-lines]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/requirement/blank-lines/collapsed-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}



element e {
}


a - satisfies -> b
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/requirement/blank-lines/collapsed-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }

  element e {
  }

  a - satisfies -> b
```

Input
([blank-lines/between-fields-collapsed-input.mmd](../tests/fixtures/requirement/blank-lines/between-fields-collapsed-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1



text: t
}
```

Output
([blank-lines/between-fields-collapsed-output.mmd](../tests/fixtures/requirement/blank-lines/between-fields-collapsed-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1

    text: t
  }
```

### Empty description blocks

An empty block, `accDescr {}`, changes nothing. Where a statement starts it is a
statement of its own, and on a line of the body of a requirement or an element
it is an item of the body: right after the `{`, before a field, after a field
whose value is a string or a keyword, before the `}`, and alone. Each stands on
a line of its own, and the fields of a body stand one on each line.

[fixture: empty-description-blocks/as-statement] [fixture:
empty-description-blocks/after-header] [fixture:
empty-description-blocks/in-body-own-lines] [fixture:
empty-description-blocks/in-body-before-closing-brace] [fixture:
empty-description-blocks/in-body-alone]

The whitespace-only interior of a description block, including tabs, line breaks
and Unicode whitespace, prints `{}`: there is no text for interior whitespace to
surround. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that
for an interior of spaces and tabs, as Prettier prints `x = { }` as `x = {}`. An
already empty interior stays empty. The keyword and opening brace have one space
between them: `accDescr{  }` becomes `accDescr {}`. Prettier prints one space
before the `{` that opens a block (`class A{}` is printed `class A {}`), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space for
spaces and tabs.

[fixture: empty-description-blocks/empty-whitespace-interiors] [test:
requirement Unicode and tab interiors] [test: requirement body Unicode and tab
interiors] [fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/inner-whitespace-joined] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/in-body-over-lines-joined]

A block containing comments or directives keeps their contents, with its empty
lines as
[Description block indentation](./compatibility.md#description-block-indentation)
states; standalone trivia is one level inside the block and a separate `}`
stands at the level of the line that holds the `{`, including an empty block
within a requirement or element body.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level, as Prettier prints the closing line at the level of the line that opens a
block.

[fixture: empty-description-blocks/in-body-with-directive-line] [fixture:
empty-description-blocks/with-directive-or-comment-line-kept] [fixture:
empty-description-blocks/in-body-with-comment-line-kept] [fixture:
empty-description-blocks/in-body-with-directive-kept]

Input
([empty-description-blocks/in-body-own-lines-input.mmd](../tests/fixtures/requirement/empty-description-blocks/in-body-own-lines-input.mmd)):

```mmd
requirementDiagram
requirement r { accDescr {}
id: "1" accDescr {}
accDescr {} text: t
risk: low accDescr {   }
}
```

Output
([empty-description-blocks/in-body-own-lines-output.mmd](../tests/fixtures/requirement/empty-description-blocks/in-body-own-lines-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    accDescr {}
    id: 1
    accDescr {}
    accDescr {}
    text: t
    risk: low
    accDescr {}
  }
```

Input
([empty-description-blocks/inner-whitespace-joined-input.mmd](../tests/fixtures/requirement/empty-description-blocks/inner-whitespace-joined-input.mmd)):

```mmd
requirementDiagram
accDescr {     }
accDescr {


}
accDescr   {}
```

Output
([empty-description-blocks/inner-whitespace-joined-output.mmd](../tests/fixtures/requirement/empty-description-blocks/inner-whitespace-joined-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  accDescr {}
  accDescr {}
```

### Accessibility statements

The `:` of `accTitle` and `accDescr` touches the keyword and has one space after
it; the text has no whitespace at its ends. A run of spaces and tabs inside the
text of an `accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of an `accTitle` stays as written, since every version that counts
draws the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: accessibility-statements/colon-touches-keyword] [fixture:
accessibility-statements/title-and-description] [fixture:
accessibility-statements/inner-runs-collapsed] [fixture:
accessibility-statements/acctitle-runs-kept] [test: requirement accTitle runs
beside U+2028, U+2029, and U+00A0]

The text holds `;`, `#`, and `%%` as characters.

[fixture: accessibility-statements/special-characters-in-text]

A text written on a later line is printed after the `:` on one line. A comment
line before the text, between the keyword and the colon or between the colon and
the text, keeps the line breaks of the statement, and the comment and the later
lines stand one level deeper.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. A comment takes the rest of its line, as a line comment
does in Prettier, so what follows it stands on the next line: `accTitle: %% c T`
has the title `%% c T`, and `accTitle %% c : T`, `accTitle %% c` followed by a
line with `: T`, and `accTitle: %% c` followed by a line with `T` are rejected.
The colon of `accTitle` and `accDescr` is the colon of a key (the title and the
description of a diagram in
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)), so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, the form `accTitle: text`: no whitespace before the colon and one space
after it, also where the colon or the text was written on a later line, except
that a comment line before the colon or before the text keeps what follows it on
a line of its own, one level deeper.

[fixture: accessibility-statements/text-on-next-line-joined] [fixture:
accessibility-statements/text-with-comment-line-kept] [fixture:
accessibility-statements/comment-line-before-colon-kept] [fixture:
accessibility-statements/description-comment-line-before-colon-kept] [fixture:
accessibility-statements/description-text-with-comment-line-kept]

Later text lines of an `accDescr { ... }` block stand one level inside the line
that holds the `{`, replacing only ASCII spaces and tabs immediately after LF.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. mermaid.js discards the
indentation after a line feed from the description. Directive interiors stay
written. Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
empty lines among the lines of text, as it does for the statements of a block: a
run of them is one empty line, and none stands at the start or at the end of the
block, as Prettier prints the statements of a function body. The spaces, tabs,
and form feeds at the end of a line of text are dropped, since the figure of
every version that counts is the same without them (see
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
text, so they stay as written. The spaces and tabs at the end of the last line
of text are dropped where the closer stands on a line of its own and printed as
one space where the closer follows on that same line. A separate `}` stands at
the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the opening line, as Prettier prints the
closing line of a block. A directive whose lines after the first start with `*`
is the exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[test: accessibility blocks: requirement runs before an ignored semicolon that
text follows] [test: accessibility blocks: requirement runs before an ignored
semicolon in a text of two lines] [test: accessibility blocks: requirement runs
before an ignored semicolon that only a directive follows] [test: accessibility
blocks: requirement no-break space before a comment line stays] [test:
accessibility blocks: requirement no-break space before a directive line after
text stays] [test: accessibility blocks: requirement no-break space in a block
printed with the colon is left out] [test: accessibility blocks: requirement
no-break space on the line of the brace before a comment line] [fixture:
accessibility-statements/block-run-before-ignored-semicolon] [fixture:
accessibility-statements/block-lines-kept] [fixture:
accessibility-statements/block-comment-and-empty-lines-at-the-ends-dropped]
[fixture: accessibility-statements/block-trailing-whitespace] [fixture:
accessibility-statements/block-trailing-whitespace-closer-on-the-text-line]
[fixture: accessibility-statements/block-trailing-tab] [fixture:
accessibility-statements/block-trailing-before-comment-line] [fixture:
accessibility-statements/block-trailing-before-directive-line] [fixture:
accessibility-statements/block-trailing-before-closed-directive] [fixture:
accessibility-statements/block-trailing-semicolon] [fixture:
accessibility-statements/block-trailing-text-on-brace-line] [test: accessibility
blocks: requirement no-break-space-at-line-ends] [test: accessibility blocks:
requirement no-break-space-before-brace-one-space] [test: accessibility blocks:
requirement line-separator-at-the-end-of-a-block-on-one-line] [test:
accessibility blocks: requirement line-separator-after-the-opening-brace] [test:
accessibility blocks: requirement whitespace-before-line-separators-kept]
[fixture: accessibility-statements/blank-line-run-collapsed] [test:
accessibility blocks: requirement whitespace-at-the-end-of-the-text] [test:
accessibility blocks: requirement line joined by a comment line keeps its
spaces] [test: accessibility blocks: requirement line joined by a comment line
before the brace]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: accessibility-statements/block-text-on-opening-line]

The lexer reads a line as a direction line before it reads the statements that
follow it, but after `accTitle` and `accDescr`: `accTitle: direction LR` at the
first column is a title, and after an indentation it is a direction line with
the text `accTitle:` before `direction`. So an `accTitle`, `accDescr:`, or
`accDescr {` statement whose first printed line holds `direction`, one or more
whitespace characters, and one of `TB`, `BT`, `RL`, and `LR`, in any case, keeps
the first column, since indenting `accTitle: direction LR` changes the
accessible text in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The line is judged as the lexer reads it, without the directives and the comment
lines.

[fixture: accessibility-statements/first-column-kept] [fixture:
accessibility-statements/first-column-description-kept]

A text written on a later line is brought to the `:`, so `accTitle:`, a line
break, and `direction LR` are printed `accTitle: direction LR` at the first
column, also where `accTitle:` was written after an indentation: indenting
`accTitle: direction LR` changes the accessible text in some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A directive before the `:` changes none of this.

[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-from-indentation]
[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-after-directive]
[test: U+2028 between a directive and the colon of an accessibility title before
a direction in a requirement diagram] [test: U+2029 between a directive and the
colon of an accessibility title before a direction in a requirement diagram]
[fixture:
accessibility-statements/first-column-text-brought-to-the-colon-with-semicolon]

A line that holds no such direction is indented as any statement is.

[fixture: accessibility-statements/first-column-not-needed]

The line counts as a whole: where other statements follow on it
(`accDescr {x}; title direction RL`), the `direction` in them counts too, as the
lexer reads the whole line from its start.

[fixture:
accessibility-statements/semicolon-line-with-direction-text-first-column]

An `accTitle:` or `accDescr:` statement that stands after another statement on
its line takes a line of its own, as every statement does, and where its text
goes to the `:` and then holds `direction` it starts at the first column, as
above. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts each
statement of a block on a line of its own, as Prettier prints the statements of
a block.

[fixture: accessibility-statements/direction-text-statement-on-its-own-line]

Where the line that such a statement starts on, or the line of its text, holds a
`;` or a `%%`, it keeps its text on the next line. The line keeps its
indentation as written, except where a `;` keeps the statement as written: its
later lines are then indented as
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends) says. The
whitespace inside the line is formatted as usual, so `accDescr {x}    accTitle:`
is `accDescr { x } accTitle:`. A `;` is read with the whole line, and a
directive is printed on the line of its statement, where mermaid.js removes it
and reads a statement that follows it as one after an indentation. A directive
that stands before the statement on its line is printed once, whether it is a
directive that is not closed, which takes the next line, or a closed directive
on the same line.

[fixture:
accessibility-statements/direction-text-after-closed-directive-on-the-line]
[fixture: accessibility-statements/direction-text-after-unclosed-directive]
[fixture:
accessibility-statements/direction-text-with-semicolon-after-a-statement-kept]
[fixture: accessibility-statements/direction-text-of-accdescr-after-directive]
[fixture:
accessibility-statements/direction-text-whitespace-in-the-line-formatted]
[fixture: accessibility-statements/direction-style-text-line-indented-kept]

The closed directives before a `}` that starts a line, one that is not closed
before a closed one, and the text of a description block before a `}` that goes
to a line of its own are printed on the lines before it, so they are not on the
line of a statement that follows the closing: where no `;` and no other `%%`
stands from the closing to the end of the line on which the text of the
statement ends, the statement takes a line of its own at the first column.

[fixture: accessibility-statements/direction-text-after-directive-before-brace]
[fixture:
accessibility-statements/direction-text-after-unclosed-and-closed-directives-before-brace]
[fixture:
accessibility-statements/direction-text-after-block-text-of-a-semicolon-kept]
[fixture:
accessibility-statements/direction-text-after-block-with-a-semicolon-before-its-brace]
[fixture:
accessibility-statements/direction-text-with-comment-after-directive-before-brace]

The spaces and tabs between a directive and a statement that stays on the line
of the closing are printed as one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the space
before the directive.

[fixture: accessibility-statements/directive-on-the-line-of-the-closing-spaced]
[fixture:
accessibility-statements/directive-on-the-line-of-the-closing-before-a-block-spaced]

Input
([accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/requirement/accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
requirementDiagram
accTitle : My title
accDescr:My description
ACCTITLE :T
```

Output
([accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/requirement/accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
requirementDiagram
  accTitle: My title
  accDescr: My description
  ACCTITLE: T
```

Input
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/requirement/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
requirementDiagram
accDescr {
  first
    second
}
accDescr {
}
```

Output
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/requirement/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
requirementDiagram
  accDescr {
    first
    second
  }
  accDescr {}
```

Input
([accessibility-statements/first-column-kept-input.mmd](../tests/fixtures/requirement/accessibility-statements/first-column-kept-input.mmd)):

```mmd
requirementDiagram
accTitle: direction LR
accDescr: direction  TB
accDescr { direction RL }
accDescr {
 direction BT
}
```

Output
([accessibility-statements/first-column-kept-output.mmd](../tests/fixtures/requirement/accessibility-statements/first-column-kept-output.mmd)):

```mmd
requirementDiagram
accTitle: direction LR
accDescr: direction TB
accDescr: direction RL
  accDescr {
    direction BT
  }
```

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

Whitespace immediately before a dropped `;` is dropped with it. Dropping a style
terminator leaves the spaces and tabs before it at the end of the line;
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes them, as
Prettier does in JavaScript, CSS, and YAML.

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

The line then formats as a line without that `;`, including its usual style
spacing.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Blank lines and comment lines keep their usual layout around the statement: a
run of blank lines is one blank line at most, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, and a comment
line stands as under [Comments](#comments).

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]
[fixture:
semicolons-at-the-end-of-a-style-statement/blank-line-run-and-comment-line]

An empty description block follows its usual layout while the style terminator
is dropped.

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

A semicolon that the line rule does not ignore is a style character, so it stays
in `classDef c fill:red;` and `style r fill:red;`: removing it changes the SVG
in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-kept]

Where the only `;` of a line stands before a directive, it is dropped and the
directive stays: mermaid.js reads the line without that `;`. A directive that
touches the `;` then ends the line after the style, and takes one space before
it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: `fill:#f00;%%{x}%%` is printed `fill: #f00 %%{x}%%`.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]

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

- `style r fill:#f00 %%{wrap foo;` and `classDef c fill:red %%{wrap foo;`, each
  before a line that holds a statement.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]

- `style r fill:red %%{wrap;` and `classDef c fill:#f00 %%{wrap;`, each before
  the line `requirement q {`, and `classDef c fill:#f00 %%{wrap;` before that
  line after `class r c`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-block-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-class-def-before-block-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-attached-class-def-before-block-kept]

- `style r fill:red %%{wrap foo;` at the end of the text.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]

The `;` after a directive that is not closed is printed as written in this form
too, where the directive takes the same text with the `;` and without it:
`classDef c fill:#f00 %%{wrap;` at the end of the text.

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

A `;` before U+2028 and U+2029 is printed as written too; see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends).

[test: style semicolons: requirement before U+2028] [test: style semicolons:
requirement before U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/requirement/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
requirementDiagram
  classDef c fill: #f00
  style r fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style r fill: #0f0, stroke: #00f
```

### Multi-line statements

A statement that mermaid.js reads over several lines is printed on one line
where the line break is whitespace to the lexer. A line break after whitespace
is whitespace to the lexer: between the keyword of a requirement and its name,
between the units of a relationship, around the `:` of a field and of `accTitle`
and `accDescr`, and between `direction` and its value. At a line break after a
keyword before what it takes, as between the keyword of a requirement and its
name, or before the colon of a key, rules 1 to 3 give no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).
The statement that a string at the end of a `style`, `classDef`, or `class`
statement starts goes on after the line break of the style context.

[fixture: multi-line-statements/breaks-decided-one-by-one] [fixture:
multi-line-statements/line-rule-first-hash-after-colon-kept] [fixture:
multi-line-statements/kind-and-name-joined] [fixture:
multi-line-statements/relationship-joined] [fixture:
multi-line-statements/direction-value-joined] [fixture:
multi-line-statements/accessibility-joined] [fixture:
multi-line-statements/string-continued-joined]

The line breaks between `direction` and the value stay where one line would give
another direction, let the statement take a later line, split its direction
line, or make a direction line that the formatter would write otherwise (see
[Direction](#direction)).

[fixture: direction/value-before-one-tried-first-kept]

Comments, and directives that start a line, keep line breaks (a line break after
a directive that ends a line is joined, except where a direction line keeps it,
see [Direction](#direction) and
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive))
without freezing structural columns: continuations and intervening trivia stand
one level deeper, apart from a statement that a string after a style starts (see
[Statements one per line](#statements-one-per-line)). This applies to block
headers, fields, relationships and other statements. The line that holds the
name and the `{` of a block stands at the level of its statement. The whitespace
inside a value follows the rules of its text, here as on one line (see
[Fields](#fields) and [Accessibility statements](#accessibility-statements)).
The spaces and tabs before the first line break of each gap are printed as one
space, since mermaid.js reads the line break as whitespace only after
whitespace: every version that counts rejects `a -`, a line break, and
`satisfies -> b` without it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Joining regions keep their complete source. A line break stays where joining it,
with one space or with nothing, could change which `;` the line rule ignores,
and where a `;` ends the last line; any other line break is joined as usual,
also in a statement that holds a `;`.

[test: requirement/multi-line-statements/header-and-field-comment-regions-ls]
[test: requirement/multi-line-statements/header-and-field-comment-regions-ps]
[fixture: multi-line-statements/relation-dash-space-kept] [fixture:
multi-line-statements/header-directive-continuation] [fixture:
fields/comment-and-directive-continuations] [fixture:
multi-line-statements/field-value-runs-after-directive] [fixture:
multi-line-statements/quoted-field-value-runs-after-directive] [fixture:
multi-line-statements/accessibility-description-runs-after-directive] [fixture:
multi-line-statements/accessibility-title-runs-after-directive] [fixture:
multi-line-statements/comment-line-inside-kept] [fixture:
multi-line-statements/directive-inside-kept] [fixture:
multi-line-statements/semicolon-joined]

This also applies when the `;` on the last line belongs to a following
statement, since the joined line is read by the line rule as a whole:
`"style:#q" - satisfies`, a line break, and `-> "b" e - satisfies -> f;g` give
the second relationship the target `f;g`, while the joined line
`"style:#q" - satisfies -> "b" e - satisfies -> f;g` gives it `fg`. The
statements of the line stay on it.

[fixture: multi-line-statements/relationship-last-line-semicolon-kept] [fixture:
multi-line-statements/class-last-line-semicolon-kept]

A `;` on the first line of the statement, in a statement before it, changes
nothing for the rule, and the statement is joined.

[fixture: multi-line-statements/relationship-first-line-semicolon-joined]
[fixture: multi-line-statements/class-first-line-semicolon-joined] [fixture:
multi-line-statements/accessibility-first-line-semicolon-joined]

The printer puts the statements of a line without a `;` of its own on lines of
their own, so the rule reads the statement without them: `style r fill:#q "r"`,
a line break, and `- satisfies -> "b" e - satisfies -> f;g` is joined too.

[fixture: multi-line-statements/string-continued-last-line-semicolon-joined]

Input
([multi-line-statements/string-continued-joined-input.mmd](../tests/fixtures/requirement/multi-line-statements/string-continued-joined-input.mmd)):

```mmd
requirementDiagram
style r fill:red "r"
:::c
class r c "r"
- satisfies -> b
```

Output
([multi-line-statements/string-continued-joined-output.mmd](../tests/fixtures/requirement/multi-line-statements/string-continued-joined-output.mmd)):

```mmd
requirementDiagram
  style r fill: red
  r:::c
  class r c
  r - satisfies -> b
```

Input
([multi-line-statements/accessibility-joined-input.mmd](../tests/fixtures/requirement/multi-line-statements/accessibility-joined-input.mmd)):

```mmd
requirementDiagram
accTitle:
T
accDescr
: D
```

Output
([multi-line-statements/accessibility-joined-output.mmd](../tests/fixtures/requirement/multi-line-statements/accessibility-joined-output.mmd)):

```mmd
requirementDiagram
  accTitle: T
  accDescr: D
```

### Whitespace between tokens

Where no rule above applies, a run of whitespace between two tokens of a
statement becomes one space, and tokens that touch keep touching, as in a
flowchart (see
[Whitespace between tokens](./flowchart.md#whitespace-between-tokens)): the
braces of an empty description block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
for spaces and tabs after a keyword before what it takes, as Prettier prints
`return  x;` as `return x;`: `style  r` is printed `style r`. It gives one
between things that follow one another, as Prettier prints `margin: 1px    2px;`
as `margin: 1px 2px;` in CSS. The opening brace of a description block takes one
preceding space, and empty braces take no interior whitespace under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
giving `accDescr {}`.

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/touching-kept]

The whitespace at the end of a line is dropped. Prettier leaves no trailing
spaces or tabs on lines of JavaScript, CSS, or YAML, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes spaces and
tabs at the end of a line here too.

[fixture: whitespace-between-tokens/trailing-whitespace-dropped]

Input
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/requirement/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
requirementDiagram
accDescr   {   }
requirement r {
id: 1
}
style   r   fill:red
class   r   c
```

Output
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/requirement/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  requirement r {
    id: 1
  }
  style r fill: red
  class r c
```

Input
([whitespace-between-tokens/touching-kept-input.mmd](../tests/fixtures/requirement/whitespace-between-tokens/touching-kept-input.mmd)):

```mmd
requirementDiagram
accDescr{}
accDescr{ }
accDescr {}
```

Output
([whitespace-between-tokens/touching-kept-output.mmd](../tests/fixtures/requirement/whitespace-between-tokens/touching-kept-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  accDescr {}
  accDescr {}
```

### Keyword case

The keywords of the table under
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)
are printed in the case shown there. `style` and `classDef` are not in the table
and keep the case in which they are written. mermaid.js reads the keywords of
the table in any case and the Db is the same.

[fixture: keyword-case/keywords-one-form] [fixture: keyword-case/types-one-form]

The header is detected only when it starts with `requirement` in lower case
(diagrams/requirement.md, Detection).

Input
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/requirement/keyword-case/keywords-one-form-input.mmd)):

```mmd
requirementdiagram
REQUIREMENT r {
ID: 1
RISK: HIGH
}
ELEMENT e {
}
r - SATISFIES -> e
DIRECTION lr
STYLE r fill:red
```

Output
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/requirement/keyword-case/keywords-one-form-output.mmd)):

```mmd
requirementdiagram
  requirement r {
    id: 1
    risk: high
  }
  element e {
  }
  r - satisfies -> e
  direction LR
  STYLE r fill: red
```

### Comments

A comment starts with `%%`, `#`, or `%`, where a unit starts, and runs to the
end of the line. A comment on a line of its own stands at the level of the
statement after it, in a body at the level of the fields, and its text and its
mark are kept as written, with the runs of whitespace inside the text:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form, as
Prettier prints `#    spaced   text` in YAML as written.

[fixture: comments/runs-inside-kept]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block.

[fixture: comments/lines-at-statement-level] [fixture:
comments/single-mark-lines-kept]

A comment line before the header stands at the first column, and one at the end
of a body or of the text stays on a line of its own. The first column reads
better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-header] [fixture: comments/last-in-body]

A comment after the header, after the `{` or the `}` of a body, after a field
whose value is a keyword or a string, and after a name or a class that is a
string stays on the line. Where whitespace was written, it becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches what
precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.

[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/after-whitespace-run] [fixture: comments/after-opening-brace]
[fixture: comments/after-closing-brace] [fixture:
comments/after-keyword-and-string-values] [fixture: comments/after-string-name]

A `#` comment stays touching where a space before it would change which `;` the
line rule of mermaid.js ignores: `a - satisfies -> "style:x"#c;` is printed as
written. With whitespace between the `:` and the `#`, the `;` is no longer
ignored, and every version that reads the written line rejects it.

[fixture: comments/touching-comment-with-ignored-semicolon-kept]

Where an unquoted name or value stands, a `#` or a `%` is a character of the
text, and after the value of a direction line it is text that mermaid.js does
not read; they are kept with it.

[fixture: comments/in-unquoted-text-is-text] [fixture:
comments/after-direction-is-text]

Inside an accessibility text and a string, `%%` is a character of the text.

[fixture: comments/percent-in-values-kept]

mermaid.js reads a comment line that starts with `%%{` without being a directive
at any indentation in a requirement diagram, so no particular indentation is
kept for it.

[fixture: comments/percent-brace-lines]

Input
([comments/lines-at-statement-level-input.mmd](../tests/fixtures/requirement/comments/lines-at-statement-level-input.mmd)):

```mmd
requirementDiagram
%% c1
requirement r {
      %% c2
id: 1
%% c3
}
   %% c4
element e {
}
```

Output
([comments/lines-at-statement-level-output.mmd](../tests/fixtures/requirement/comments/lines-at-statement-level-output.mmd)):

```mmd
requirementDiagram
  %% c1
  requirement r {
    %% c2
    id: 1
    %% c3
  }
  %% c4
  element e {
  }
```

Input
([comments/after-keyword-and-string-values-input.mmd](../tests/fixtures/requirement/comments/after-keyword-and-string-values-input.mmd)):

```mmd
requirementDiagram
requirement r {
risk: low %c
verifyMethod: test#c
id: "1" #c
text: "t"%c
}
```

Output
([comments/after-keyword-and-string-values-output.mmd](../tests/fixtures/requirement/comments/after-keyword-and-string-values-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    risk: low %c
    verifymethod: test #c
    id: "1" #c
    text: "t" %c
  }
```

Input
([comments/in-unquoted-text-is-text-input.mmd](../tests/fixtures/requirement/comments/in-unquoted-text-is-text-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1 #c
text: a %c
}
a - satisfies -> b #c
```

Output
([comments/in-unquoted-text-is-text-output.mmd](../tests/fixtures/requirement/comments/in-unquoted-text-is-text-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1 #c
    text: a %c
  }
  a - satisfies -> b #c
```

### Directives

A directive on a line of its own stands at the level of the statements around
it, in a body at the level of the fields, except after a name or value `title`
(below). [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line inside a block one level deeper than the line that
opens it, as Prettier prints the lines inside a block. A directive on the line
of a statement is placed as in a flowchart: the gap is printed as without the
directive, and the directive has a space on each side where the gap has a space.

[fixture: directives/kept] [fixture: directives/in-body] [fixture:
directives/before-header] [fixture: directives/after-header-on-same-line]
[fixture: directives/whitespace-on-both-sides] [fixture:
directives/after-statement-at-end-of-line]

A line that holds only directives, with no whitespace between them as printed,
stands at the first column where a line before it ends with the unquoted name or
value `title`, in any letter case, with nothing after it but directives that
touch it and then spaces and tabs: the name after a relationship, a class after
`:::`, or an `id`, `text`, `type`, or `docRef` value. mermaid.js removes the
directives and the comment lines before it reads the text, and reads `title`,
the line feed, and the indentation of the directive line as a title, which it
rejects (see
[The statement context](../../spec/docs/diagrams/requirement.md#the-statement-context)).
Two directives that touch are printed with a space between them (see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)),
so a line that holds them is printed as the next paragraph says.

[fixture: directives/after-id-value-title] [fixture:
directives/after-type-value-title] [fixture:
directives/after-docref-value-title] [fixture:
directives/comment-line-after-relationship-to-title] [fixture:
directives/after-title-with-trailing-space]

Such a line is indented as any other directive line where a directive on the
line of `title` has whitespace before it in the printed text, as it has where
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
gives it one space, or where the line that mermaid.js then reads is empty, also
after a comment at the end of the text, since the indentation is not read with
`title` there. A line of directives before a comment line that mermaid.js
removes, such as `%% c`, is indented too, as it goes with the comment. Where no
whitespace stays after `title` on its line and the first line that mermaid.js
reads after it holds directives with whitespace between them, an empty line is
printed before it (see [Blank lines](#blank-lines)) and it is indented. Below a
line of directives at the first column, up to an empty line, a line that holds
only directives stands there too, also with whitespace between them, so that the
directives keep one level. After an empty line nothing before a directive is
read, and a line of directives is indented; mermaid.js removes a `%%` comment
line with the empty lines before it, so an empty line counts here only where no
`%%` comment line follows it before the directive. A line of directives is also
indented after `title` in quotes, and after a `title` on the line of a `class`,
`classDef`, or `style` keyword: mermaid.js does not read the next line with
either.

[fixture: directives/touching-after-type-value-title] [fixture:
directives/after-spaced-directive-after-title] [fixture:
directives/empty-line-after-relationship-to-title] [fixture:
directives/after-relationship-to-title-before-end-comment] [fixture:
directives/spaced-directives-after-title-before-brace] [fixture:
directives/after-title-and-empty-line] [fixture:
directives/after-title-empty-line-and-directive-comment-line] [fixture:
directives/spaced-directives-after-title-before-relationship] [fixture:
directives/directive-after-title-before-comment] [fixture:
directives/directives-after-title-around-comment] [fixture:
directives/directive-after-title-before-hash-comment] [fixture:
directives/spaced-directives-below-first-column] [fixture:
directives/spaced-directives-after-title-and-comment] [fixture:
directives/title-blank-and-directive-before-brace] [fixture:
directives/title-blank-and-directive-at-end] [fixture:
directives/title-comment-blank-and-directive-before-brace] [fixture:
directives/title-directive-comment-blank-and-directive-at-end] [fixture:
directives/after-quoted-title] [fixture:
directives/after-class-statement-with-title] [fixture:
directives/after-class-definition-value-title] [fixture:
directives/after-style-value-title] [fixture:
directives/after-relationship-to-title] [fixture:
directives/after-class-shorthand-to-title] [fixture:
directives/after-field-value-title] [fixture:
directives/after-relationship-to-title-at-end] [fixture:
directives/after-title-directive-and-trailing-space]

A directive between two units of a statement stays where it is and is placed as
under [Directives](#directives), and a directive inside a text is part of the
text.

[fixture: directives/between-units] [fixture: directives/between-units-runs]
[fixture: directives/inside-values]

An `id`, a `text`, a name, a `type`, a `docRef`, or a class in quotes that holds
closed directives is printed without its quotes where the text without them is
printed without quotes under [Fields](#fields), [Names](#names), or
[Class lists](#class-lists): mermaid.js removes a directive before it reads the
text, so both forms are read the same (see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)), and
`text: "x%%{init: {}}%%y"` is printed `text: x%%{init: {}}%%y`. A directive at
an end of the text then stands between two units, so it has a space after other
text on the line, except after `:::`, and before a unit that follows the text,
except before `,` and `:::`: `requirement "%%{x}%%r%%{y}%%" {` is printed
`requirement %%{x}%% r %%{y}%% {`, and `id: "1%%{x}%%"` at the end of its line
is printed `id: 1 %%{x}%%`. Directives that touch one another at such an end are
printed as without the quotes: with one space between them where the first of
them stands after a space in the output or starts its line.
`"a%%{x}%%%%{y}%%" - contains -> b` is printed
`a %%{x}%% %%{y}%% - contains -> b`, and `b - contains -> "a%%{x}%%%%{y}%%"` is
printed `b - contains -> a %%{x}%% %%{y}%%`.

[fixture: directives/text-in-quotes] [fixture: directives/id-in-quotes]
[fixture: directives/name-in-quotes] [fixture: directives/type-in-quotes]
[fixture: directives/docref-in-quotes] [fixture: directives/inside-values]
[fixture: directives/at-ends-of-quoted-names] [fixture:
directives/at-ends-of-classes] [fixture: directives/at-ends-of-style-names]
[fixture: directives/multiline-and-two-in-quotes] [fixture:
directives/touching-at-ends-of-quoted-names] [fixture:
directives/at-start-of-continued-line]

A `;` inside a closed directive keeps no quotes, on that line or in that text:
mermaid.js removes the directive before it reads the line, so the line holds no
such `;`. `text: "a%%{x;y}%%b"` is printed `text: a%%{x;y}%%b`.

[fixture: directives/semicolon-directive-in-quotes]

The quotes stay in these cases:

- A text that holds a directive that is not closed keeps them, as such a
  directive is kept as written: without the quotes it takes the whitespace after
  it, so what follows goes on its line, and then `text: "x%%{init y"` on the
  line above `}` is rejected, and `style "r%%{init y" fill:#f00` styles another
  name.

  [fixture: directives/unclosed-in-quotes-kept] [fixture:
  directives/unclosed-name-in-quotes-kept]

- In a `style`, `classDef`, or `class` statement, a name or a class with a
  directive inside it keeps them, since the specification rejects the form
  without them (the divergence
  [directive-as-token-boundary](../../spec/docs/known-divergences/directive-as-token-boundary.md)).

  [fixture: directives/style-names-in-quotes-kept]

- A text that has a space before the directive at its end keeps them, as a value
  in quotes keeps the spaces at its ends (see [Fields](#fields)): without the
  quotes, the space of `text: "a %%{x}%%"` is dropped.

  [fixture: directives/space-before-directive-in-quotes-kept]

An `id`, a `text`, a name, a `type`, or a `docRef` value in quotes that holds
`%%` after its first character keeps its quotes by the correction of
[rule 3](./printed-form.md#3-a-spelling) (`text: "x%%y"`, `id: "1%%2"`,
`requirement "r%%x" {`, `type: "a%%b"`, `docRef: "d%%e"`): without them, the
`%%` looks like the start of a comment, and the quotes show that it belongs to
the text. mermaid.js reads both forms as the same text, except that some of the
versions that count reject both forms of a name with such a `%%` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A value or a name with such a `%%` that is written without quotes stays without
them.

[fixture: directives/percent-signs-in-quotes-kept]

A directive that is not closed is kept as written, and so is the text that goes
on its line where that line opens no block. Only the whitespace that it takes
after a word argument at the end of a line is left out. An argument that starts
with a word character ends with that word, also on the next line, and the
directive takes the whitespace after it, line breaks included, so the text after
it goes on the line of the directive (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)):
`%%{x`, `y`, and `element e {` keep the element `e`. Any other argument, as in
`%%{init: {`, runs to the next U+2028 or U+2029, which the directive takes as
whitespace, so that the text after it goes on the line of the directive, or else
to the end of the text, and the directive then takes the rest of the text. A
directive that a U+2028 or a U+2029 cuts is an exception: the whitespace before
it and at the end of its line is printed as
[Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon)
says.

[fixture: directives/unclosed-at-end-of-text-kept] [fixture:
directives/unclosed-after-statement-kept] [fixture:
directives/unclosed-takes-the-next-word] [test: requirement: U+2028 after the
free-text argument of a directive that is not closed, before two lines] [test:
requirement: U+2029 after the free-text argument of a directive that is not
closed, before two lines]

Input
([directives/kept-input.mmd](../tests/fixtures/requirement/directives/kept-input.mmd)):

```mmd
requirementDiagram
%%{init: {'theme': 'dark'}}%%
requirement r {
id: 1
}
    %%{wrap}%%
element e {
}
```

Output
([directives/kept-output.mmd](../tests/fixtures/requirement/directives/kept-output.mmd)):

```mmd
requirementDiagram
  %%{init: {'theme': 'dark'}}%%
  requirement r {
    id: 1
  }
  %%{wrap}%%
  element e {
  }
```

Input
([directives/between-units-input.mmd](../tests/fixtures/requirement/directives/between-units-input.mmd)):

```mmd
requirementDiagram
a -%%{init: {}}%% satisfies -> b
requirement r%%{init: {}}%%{
id:%%{init: {}}%% 1
}
```

Output
([directives/between-units-output.mmd](../tests/fixtures/requirement/directives/between-units-output.mmd)):

```mmd
requirementDiagram
  a - %%{init: {}}%% satisfies -> b
  requirement r %%{init: {}}%% {
    id: %%{init: {}}%% 1
  }
```

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style r fill:#F9F,stroke:#ABCDEF` is printed
`style r fill: #f9f, stroke: #abcdef`. The colors in the styles of the `style`
and `classDef` statements of a requirement diagram are printed so. A color is a
`#` and 3, 4, 6, or 8 hexadecimal digits that stand alone in the value of a
style; it is never shortened, and a text that is no color stays as written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
Such a text is not lowercased, since its characters are characters of a text and
no spelling of a color (see [A spelling](./printed-form.md#3-a-spelling)). A
word such as `#ABCDE`, which is no color, keeps its case.

[fixture: colors/colors-in-lower-case] [fixture:
colors/words-that-are-not-colors-as-written]

A color keeps its case where a selector in the settings compares by value an
attribute that it can go into (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill]

A color that characters follow after a space stays as written:
`style r fill:#F9F ab` is printed `style r fill: #F9F ab`. mermaid.js reads the
style of a requirement diagram without its spaces, so the color is then part of
the word `#F9Fab`, which is no color.

[fixture: colors/color-words-as-read]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/requirement/colors/colors-in-lower-case-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
text: t
risk: low
verifymethod: test
}
requirement q {
id: 2
text: u
risk: low
verifymethod: test
}
r - satisfies -> q
style r fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
classDef c fill:#DEADBE,stroke:#ABCDEF
class q c
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/requirement/colors/colors-in-lower-case-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: t
    risk: low
    verifymethod: test
  }
  requirement q {
    id: 2
    text: u
    risk: low
    verifymethod: test
  }
  r - satisfies -> q
  style r fill: #f9f, stroke: #abcdef, color: #c0ffee
  classDef c fill: #deadbe, stroke: #abcdef
  class q c
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/requirement/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
style r fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:#ABC-x,stroke:x#ABC
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/requirement/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  style r fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: #ABC-x, stroke: x#ABC
```

### Frontmatter YAML

The YAML between the `---` lines is formatted with Prettier's YAML formatter, as
Prettier does for YAML anywhere
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). The `---` lines
are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS.

[fixture: frontmatter-yaml/formatted] [fixture:
frontmatter-yaml/closing-delimiter-whitespace]

The YAML is kept as written when Prettier cannot read it.

[fixture: frontmatter-yaml/malformed-kept]

A comment line between the frontmatter and the header is kept as written, as
Prettier removes no comment of a text that it formats, without the spaces and
tabs at its end, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes at the end of
every line.

[fixture: frontmatter-yaml/comment-before-header-trailing-spaces] [fixture:
frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/requirement/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    theme:   dark
---
requirementDiagram
requirement r {
id: 1
}
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/requirement/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  theme: dark
---
requirementDiagram
  requirement r {
    id: 1
  }
```

### Line separators

U+2028 and U+2029 are whitespace between the units of a requirement diagram and
characters of a name, a value, and a string. Between statements they are printed
as a line break, putting the statements on lines of their own (see
[Statements one per line](#statements-one-per-line)). Where the statements of a
line stay on it instead, as on a
[line that holds a `;`](./compatibility.md#lines-that-hold-a-), the gap between
two of them is printed as one space. It stays as written where a space would
change which `;` the line rule ignores, and where `direction` follows it on its
line, before any other U+2028 or U+2029, and a direction value follows that
`direction` after whitespace, on the same line or a later one, also inside a
string: with a space there, mermaid.js can read a direction line that takes the
statement before the gap too. That last condition does not apply between an
`accDescr { }` block and a `direction` statement in two cases. No direction line
takes a block that is printed at the first column or that runs over lines as
printed, where a line break inside a directive does not count. And where only
blocks without a text stand before the statement on its line, the direction line
takes nothing that is read. Beside a directive in a gap, between two statements
or inside one, it is printed as a space there is (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
A line that is printed as written keeps its gaps too:
`a - satisfies -> "style:#x;"` followed by U+2028 and `c - satisfies -> "d"`
stays as it is. A comment line after U+2028 or U+2029 can join its line to the
next, and those lines are kept as written (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).

[test: requirement: U+2028 between relationships on lines of their own] [test:
requirement: U+2028 between relationships of a line that holds a `;`] [test:
requirement: U+2028 between relationships where a space would change the ignored
`;`] [test: requirement: U+2028 between relationships after a directive on a
line that holds a `;`] [test: requirement: U+2028 before a direction on a line
that holds a `;`] [test: requirement: U+2028 before a string that holds a
direction] [test: requirement: U+2028 before another U+2028 and a direction]
[test: requirement: U+2028 between relationships of a line that a comment line
joins to the next] [test: requirement: U+2028 between relationships of a line
printed as written] [test: U+2028 between an accessibility description that
holds `direction` at the first column and a direction statement in a requirement
diagram] [test: U+2028 between an accessibility description over lines that
holds `direction` and a direction statement in a requirement diagram] [test:
U+2028 between an accessibility description with a U+2028 that becomes a space
and a direction statement in a requirement diagram] [test: U+2028 between an
accessibility description with a line break in a directive and a direction
statement in a requirement diagram] [test: U+2028 between an empty accessibility
description that starts its line and a direction statement in a requirement
diagram] [test: U+2028 between an empty accessibility description over lines and
a direction statement, after a relationship in a requirement diagram] [test:
U+2028 between an empty accessibility description with a directive over lines
and a direction statement, after a relationship in a requirement diagram] [test:
requirement: U+2028 before a direction whose value is on the next line] [test:
requirement: U+2029 between relationships of a line that holds a `;`]

A gap inside a statement that holds one is printed as written, except where
[Line separators](./sequence.md#line-separators) prints it as spaces and tabs
are, and so is a text: a name, a class, a value, and an accessibility text keep
them. Rule 1 names no mark for a gap that holds one, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [sequence](./sequence.md#line-separators) and
[state](./state.md#line-separators) print such a gap as written, except where
they print it as spaces and tabs are. The examples are written as strings, in
which `\u2028` is U+2028 and `\n` is a line break.

[test: U+2028 after the closing brace of a body] [test: U+2029 after the closing
brace of a body] [test: U+2028 inside a name] [test: U+2028 inside a class]
[test: U+2028 after the keyword of a requirement] [test: U+2028 inside a value]
[test: U+2029 inside a string] [test: U+2028 before the colon of a field] [test:
U+2028 before the arrow of a relationship] [test: U+2028 after the name of a
relationship] [test: U+2028 after the colon of accTitle] [test: U+2028 inside an
accessibility text]

A string that a U+2028 or U+2029 follows right away keeps its quotes where a
comment after the character removes the line feed that ends the line, so that
the line is read with the next one and printed as written: removing the quotes
is rejected in every version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: U+2028 and a comment after the target in quotes of a relationship, with a
statement after the comment] [test: U+2028 and a comment after a value in
quotes, with a statement after the comment] [test: U+2028 and a comment after
the class in quotes of a class statement, with a statement after the comment]

A statement that a comment line after U+2028 or U+2029 cuts is printed as
written, to its end, and so is a statement whose last line holds such a comment
line after a `style`, `classDef`, or `class` statement, where text follows the
comment line: the string and the line break that follow the style stay where
they are, since moving the string to a line of its own is rejected in some of
the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where nothing follows it, as at the end of the text, the statement and the
comment line are printed as any are. In a statement that is cut, a name or a
class in quotes that ends its line, with the rest of the statement on a later
line, keeps its quotes, except in a `class` statement before the first line
break between two of its units that stays (see [Class lists](#class-lists)):
without them it would go on over the line break, and mermaid.js rejects the
text. Any other name in quotes is printed as it is everywhere else: `"e" {` is
printed `e {`, `"e" :::c {` is printed `e :::c {`, and the name that ends a
relationship is printed without its quotes. A statement that follows the comment
line, and is no part of that line, is printed as any statement is.

[test: cut body: a name before the brace loses its quotes] [test: cut element: a
name before a class line keeps its quotes] [test: cut class list: a class of an
element that ends its line keeps its quotes] [test: cut class statement:
first-line name loses its quotes] [test: requirement: U+2028, a directive, a
comment, and an empty line inside the line of an element, with its name in
quotes on a later line] [test: requirement: U+2028, a directive, a comment, and
a directive line inside the line of an element, with its name in quotes on a
later line] [test: requirement: U+2028, a directive, a comment, and an empty
line after the string and the class of a style statement] [test: requirement:
U+2028, a directive, a comment, and a directive line after the string and the
class of a style statement] [test: requirement: U+2028, a directive, a comment,
and an empty line after the string and the class of a classDef statement] [test:
requirement: U+2028, a directive, a comment, and an empty line after a
relationship that goes on a later line] [test: requirement: U+2028 and a comment
at the end of the text after the string and the class of a style statement]
[test: requirement: U+2028 and a comment at the end of the text after the string
and the class of a classDef statement] [test: requirement: U+2028 and a comment
at the end of the text after the string and the class of a class statement]
[test: requirement: U+2029 and a comment at the end of the text after the string
and the class of a style statement] [test: requirement: U+2028, a comment, and a
comment line at the end of the text after the string and the class of a style
statement] [test: requirement: U+2028, a comment, and a line of whitespace at
the end of the text after the string and the class of a style statement] [test:
requirement: U+2028 and a directive that is not closed at the end of the text
after the string and the class of a style statement] [test: requirement: U+2028
and a comment before an ignored semicolon after the string of a style statement]
[test: requirement: U+2028, a directive, a comment, and an empty line after a
block, with a name in quotes after them] [test: requirement: U+2028, a
directive, a comment, and an empty line inside the line of an element, with its
name in quotes and the rest of the statement on its line] [test: requirement:
U+2028, a directive, a comment, and an empty line inside the line of an element,
with its name in quotes and a class on its line] [test: requirement: U+2029, a
directive, a comment, and an empty line inside the line of an element, with its
name in quotes on a later line] [test: requirement: U+2028, a directive, a
comment, and an empty line inside the line of a requirement, with its name in
quotes on a later line] [test: requirement: U+2028, a directive, a comment, and
an empty line inside the line of a requirement, with its name in quotes and the
rest of the statement on its line] [test: requirement: U+2028, a directive, a
comment, and an empty line inside a relationship, with the name in quotes that
ends it] [test: requirement: U+2028, a comment, and an empty line inside the
line of an element, with an ignored semicolon in its name in quotes on a later
line] [test: requirement: U+2028, a directive that is not closed, a comment, and
an empty line inside the line of an element, with its name in quotes on a later
line] [test: requirement: U+2028, two comments, and an empty line inside the
line of an element, with its name in quotes on a later line] [test: requirement:
U+2028, a comment, and a line of whitespace inside the line of an element, with
its name in quotes on a later line]

mermaid.js reads a comment line that starts with `#` or `%` up to the next line
feed, so a U+2028 or U+2029 does not end it. It removes the directives and a
`%%` comment that follow the character before it reads that line, so they are
printed as on a line after a line feed: with one space between them where the
source has whitespace there, and none where it has none. For spaces and tabs,
the one space follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as under
[Comments](#comments). A directive that is not closed keeps the line as written,
but for the whitespace at its end after a word argument.

[test: requirement: a hash comment line with an ignored semicolon, U+2028, a
directive, two spaces, and a comment] [test: requirement: a hash comment line
with two ignored semicolons, U+2028, a directive, two spaces, and a comment]
[test: requirement: a hash comment line in a body, U+2028, a directive, two
spaces, a comment, and the closing brace after an empty line] [test:
requirement: a hash comment line, U+2028, and a directive that is not closed]
[test: requirement: a hash comment line, U+2028, a directive, two spaces, and a
comment] [test: requirement: a hash comment line, U+2028, a directive, one
space, and a comment] [test: requirement: a hash comment line, U+2028, a
directive, a tab, and a comment] [test: requirement: a hash comment line,
U+2028, a directive touching a comment] [test: requirement: a hash comment line,
U+2029, a directive, two spaces, and a comment] [test: requirement: a percent
comment line, U+2028, a directive, two spaces, and a comment] [test:
requirement: a hash comment line, U+2028, two directives, and a comment]

### Whitespace characters

U+00A0 and U+FEFF are whitespace to the lexer between units, and characters of a
name or a value. Where the lexer reads whitespace between units, a space stands
for them; inside a name or a value they are characters of the text, and stay.
With a space in place of one, every version that counts draws another SVG, and
the text of the figure has another name in the accessibility tree that Chromium
computes. The pixels are the same for U+00A0 and other for U+FEFF, since
mermaid.js draws the character (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the space
before the opening brace of a body where spaces or tabs were written. The
examples are written as strings, in which `\u00a0` is U+00A0 and `\ufeff` is
U+FEFF.

[test: U+00A0 around the name of a requirement] [test: U+00A0 around the value
of a field] [test: U+00A0 around the colon of a field] [test: U+00A0 around the
units of a relationship] [test: U+00A0 around the comma of a list of classes]
[test: U+00A0 inside a name] [test: U+00A0 inside a value] [test: U+FEFF inside
a name] [test: U+FEFF inside a value] [test: U+00A0 between direction and its
value] [test: U+00A0 after the closing brace of a body] [test: U+FEFF before the
opening brace] [test: U+FEFF before a statement]
