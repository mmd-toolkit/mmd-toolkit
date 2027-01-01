# Class diagram formatting rules

Japanese version: [class.ja.md](./class.ja.md)

How prettier-plugin-mmd formats a class diagram. Each rule below keeps what
mermaid.js reads from the diagram; where a change would alter it, the text is
kept as written, and the rule says where. Except where an unclosed backquoted
name continues to the end of the text, the text ends with one line break and no
blank line. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
ending that Prettier prints. Where a rule is the same as in a flowchart, it says
so, and the reason is in the [rules for flowcharts](./flowchart.md).

Each rule below shows its formatting with examples: the text before formatting,
and the text that the plugin prints. The examples are the fixtures that the
tests check, and the link above each one is to its file. How the fixtures are
organized and checked is described in
[Documents and fixtures](./development.md#documents-and-fixtures).

## Rules

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
after the header one level deeper than the header, as Prettier prints the lines
inside a block.

[fixture: indentation/written-indentation-dropped] [fixture:
indentation/header-v2-kept]

The `{` of a namespace stands on the line of its name, after one space, as the
`{` of a member body does and as the documentation of mermaid.js writes it; the
statements of the namespace stand one level deeper than that line, and its `}`
stands on a line of its own at the level of that line, also when the namespace
was written on one line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the statements
of the namespace one level deeper than the line that opens it and its closing
`}` at that line's level, as Prettier prints the lines inside a block.

[fixture: indentation/namespaces] [fixture:
indentation/namespace-brace-after-one-space] [fixture:
indentation/namespace-closing-brace-own-line] [fixture:
member-bodies/in-namespace-indented]

A level is what Prettier's `useTabs` and `tabWidth` options say: two spaces by
default.

[fixture: indentation/namespaces] [fixture: indentation/tab-width-4] [fixture:
indentation/use-tabs]

The indentation written in the input is replaced by the indentation of the
structure. Body indentation has a minimum width of one character even with
`tabWidth: 0`: an indented member line such as `[*]` is an attribute, but at
column zero mermaid.js and the parser reject it. Thus `"class Zero {\n  [*]\n}"`
prints as `" class Zero {\n  [*]\n }"` at width zero, since every version that
counts rejects the form without the member's indentation (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
`useTabs` uses a tab per level.

[fixture: indentation/member-edge-state-zero-width] [fixture:
indentation/member-edge-state-zero-width-tabs] [corpus fixture:
class/lex-member-edge-state-indented]

The shared minimum is the same as for [flowchart](./flowchart.md#indentation),
where the column also affects the reading.

[fixture: indentation/namespaces] [fixture:
indentation/written-indentation-dropped]

A namespace or member-body opening split by a comment region after U+2028 or
U+2029 keeps its written lines and spacing: mermaid.js joins the text on either
side of the removed comment. With a line break in place of the character, every
version that counts rejects the opening (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[test: class: ls-comment-in-namespace-opening] [test: class:
ps-comment-in-member-opening]

Input
([indentation/namespaces-input.mmd](../tests/fixtures/class/indentation/namespaces-input.mmd)):

```mmd
classDiagram
namespace Shapes {
class Triangle
    namespace Inner {
class Square
}
}
namespace One { class A }
```

Output
([indentation/namespaces-output.mmd](../tests/fixtures/class/indentation/namespaces-output.mmd)):

```mmd
classDiagram
  namespace Shapes {
    class Triangle
    namespace Inner {
      class Square
    }
  }
  namespace One {
    class A
  }
```

### Member bodies

The `{` of a class's member body stays on the line of the class, after one
space, as the documentation of mermaid.js writes it; each member line stands on
a line of its own, one level deeper; and the `}` stands on a line of its own at
the level of the class. A directive that stands before the `}` on its line, as
in `%%{init: {}}%% }`, goes to a line of its own as a member line does.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the member lines
one level deeper than the line of the class and the separate closing `}` at the
level of the class, as Prettier prints the lines inside a block, and a comment
before the closing `}` on a line of its own. After a directive that is not
closed, the line breaks and the indentation that it takes are printed as written
instead (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).

[fixture: member-bodies/compat-unclosed-directive-joins-body-line] [fixture:
member-bodies/directive-before-closing-brace-own-line] [fixture:
member-bodies/comment-and-directives-before-closing-brace] [fixture:
member-bodies/directive-only-before-closing-brace] [fixture:
member-bodies/one-line-body-directive-before-closing-brace] [fixture:
member-bodies/split] [fixture: member-bodies/opening-brace-after-one-space]
[fixture: member-bodies/in-namespace-indented]

A body written on one line, as in `class Duck { +swim() }`, is split so:
mermaid.js ends a member line at a line break, a `{`, or a `}`, so it reads the
same members. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
the split, as Prettier prints `class A { x = 1 }` on three lines.

[fixture: member-bodies/split] [corpus fixture: class/lex-member-body-one-line]
[corpus fixture: class/lex-member-body-close-on-member-line]

An empty body, with nothing but whitespace between its braces, is printed as
`{ }` on the line of the class, however it is written: `{}`, `{   }`, and braces
on two lines all declare the class without members. Some of the versions of
mermaid.js that count reject `class A {}`, and every one of them accepts
`class A { }`, so the printed form is `{ }` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: member-bodies/empty-unified] [fixture:
member-bodies/empty-other-forms-unified] [fixture:
member-bodies/in-namespace-indented]

After a CSS class, the body needs a member line, and a line of only whitespace
is one, so every version of mermaid.js that counts rejects `class C:::c {}` and
accepts `class C:::c { }`: `{ }` is the form that holds everywhere (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: member-bodies/empty-unified] [corpus fixture:
class/gram-class-css-class-empty-body] [corpus fixture:
class/gram-class-css-class-blank-body]

A body after a CSS class with a line of only whitespace inside becomes `{ }`
too; the whitespace is at the end of a line, so the example is written as
strings, in which `\n` is a line break:
`"classDiagram\nclass E:::c {\n  \n\n}\n"` is printed as
`"classDiagram\n  class E:::c { }\n"` (the fixture
`empty-whitespace-line-unified` is in the
[folder](../tests/fixtures/class/member-bodies)).

[fixture: member-bodies/empty-whitespace-line-unified]

A body without members that holds a directive keeps it: on one line, the body
stays on the line of the class, with one space inside each brace, and one space
between two directives.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space inside
the braces, as Prettier prints `{/* c */}` for braces on one line that hold only
a comment. mermaid.js removes a directive before it reads the braces, so some of
the versions that count reject `class A {%%{x}%%}`, as they reject `class A {}`,
and every version that counts rejects `class C:::c {%%{x}%%}` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A space inside one brace is enough for them, and both braces get one, as
Prettier puts a space inside both braces of `x = { y }` or inside neither. A
directive that is not closed takes the text after it, so the whitespace that it
takes stays as written, and no space is added before the `}`: `class F {%%{x y}`
is printed `class F { %%{x y}`. A comment stands on a line of its own (a `%%` on
the line of the `{` is a member), so a body with only a comment is written over
several lines, and printed as a body; so is a body with a directive on a line of
its own. Line breaks that only follow directives that end their lines are joined
(see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
`class A {%%{x}%%` with `}` on the next line is printed `class A { %%{x}%% }`.

[fixture: member-bodies/empty-unified] [fixture:
member-bodies/body-with-only-directives] [fixture:
member-bodies/unclosed-directive-space-kept] [fixture:
member-bodies/unclosed-directive-no-space-added] [fixture:
member-bodies/comment-only-over-lines-kept] [fixture:
member-bodies/directive-only-over-lines-kept] [fixture:
member-bodies/empty-body-after-a-directive-at-line-end] [fixture:
member-bodies/percent-member-kept] [corpus fixture: class/lex-member-percent]

The start of the member is read after the `;` that the line rule ignores is
removed: a member written as `%;% c` still starts with `%%`, and stays on the
line of the `{`, since moving it to the next line changes the drawing in every
version that counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: member-bodies/percent-member-ignored-semicolon-kept]

A `;` that the line rule ignores right after the `}` of a body or of a namespace
is dropped, and the `}` goes to a line of its own, where no other `;` stands on
its line and nothing follows the `;` there but whitespace other than U+2028 and
U+2029: `class Alpha { +style:#x };` is printed without the `;`. Every version
that counts draws both texts the same. Where a directive, U+2028, or U+2029
follows the `;` on its line, as in `class Alpha { +style:#x }; %%{a}%%`, the `}`
and the `;` stay on the line. A `}` stays on the line of the member before it
where that line holds another `;` as well, also one of a directive:
`class Alpha { +style:#x %%{a;}%% };` is printed as one line with its `;`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives each closing
`}` a line of its own, as Prettier prints the closing lines of nested blocks.

[fixture: member-bodies/closing-brace-before-ignored-semicolon-dropped]
[fixture:
member-bodies/namespace-closing-brace-before-ignored-semicolon-dropped]
[fixture: member-bodies/nested-closing-braces-after-ignored-semicolon] [fixture:
member-bodies/closing-brace-before-ignored-semicolon-kept-beside-a-directive-with-a-semicolon]
[fixture:
member-bodies/closing-brace-before-ignored-semicolon-kept-after-a-directive-before-the-class]
[fixture:
member-bodies/closing-brace-before-ignored-semicolon-kept-before-a-directive-with-a-semicolon]
[fixture:
member-bodies/closing-brace-before-ignored-semicolon-kept-before-a-directive]
[fixture:
member-bodies/namespace-closing-brace-before-ignored-semicolon-kept-before-a-directive]
[test: a form feed after the `;` that follows the `}` of a class body] [test:
U+2028 after the `;` that follows the `}` of a class body] [test: U+2029 after
the `;` that follows the `}` of a namespace] [test: a form feed after the `;`
that follows the `}` of a namespace] [test: U+2028 after the `;` that follows
the `}` of a namespace] [test: U+2029 after the `;` that follows the `}` of a
class body]

The `;` is dropped in the same way where the `}` of the namespace around it
follows it, with only whitespace between the two, and goes to a line of its own:
`namespace N { namespace M { class A["style:#x"] }; }` is printed with each `}`
on a line of its own and without the `;`. A `;` after that outer `}` is on
another line and does not count: in `}; } %%{a;}%%` the first `;` is dropped.

[fixture:
member-bodies/namespace-closing-braces-before-a-directive-with-a-semicolon]
[fixture:
member-bodies/namespace-closing-braces-around-ignored-semicolon-dropped]
[fixture: member-bodies/namespace-closing-braces-after-a-percent-member]
[fixture:
member-bodies/namespace-closing-braces-after-an-empty-description-block]

Input
([member-bodies/split-input.mmd](../tests/fixtures/class/member-bodies/split-input.mmd)):

```mmd
classDiagram
class Animal{
+int age
        +isMammal()
}
class Duck { +swim() }
class Fish {+name
+swim()}
```

Output
([member-bodies/split-output.mmd](../tests/fixtures/class/member-bodies/split-output.mmd)):

```mmd
classDiagram
  class Animal {
    +int age
    +isMammal()
  }
  class Duck {
    +swim()
  }
  class Fish {
    +name
    +swim()
  }
```

Input
([member-bodies/empty-unified-input.mmd](../tests/fixtures/class/member-bodies/empty-unified-input.mmd)):

```mmd
classDiagram
class A {}
class B {   }
class C:::c { }
class D {
}
class E {

}
class F { %%{init: {}}%% }
```

Output
([member-bodies/empty-unified-output.mmd](../tests/fixtures/class/member-bodies/empty-unified-output.mmd)):

```mmd
classDiagram
  class A { }
  class B { }
  class C:::c { }
  class D { }
  class E { }
  class F { %%{init: {}}%% }
```

### Blank lines

A run of empty lines becomes one, and empty lines at the start and the end of a
namespace or a member body are dropped.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
prints a run of empty lines as one and drops the empty lines at the start and
the end of a file or of a block.

[fixture: blank-lines/collapsed] [fixture: blank-lines/namespace-edges-dropped]
[fixture: blank-lines/edges-around-comment-and-directive-lines-dropped]
[fixture: blank-lines/around-comment-and-directive-lines-collapsed] [fixture:
blank-lines/end-of-text-dropped] [fixture:
multi-line-statements/empty-line-inside-joined] [fixture:
empty-description-blocks/followed-by-empty-lines-collapsed]

Input
([blank-lines/collapsed-input.mmd](../tests/fixtures/class/blank-lines/collapsed-input.mmd)):

```mmd
classDiagram


class A



class B {

+x


+y

}
```

Output
([blank-lines/collapsed-output.mmd](../tests/fixtures/class/blank-lines/collapsed-output.mmd)):

```mmd
classDiagram
  class A

  class B {
    +x

    +y
  }
```

### Whitespace between tokens

Within a line, where no rule below gives the gap another form (a string, an
arrow, a colon, the name before the `(` of a callback, `:::`, and the like), a
run of spaces and tabs between two tokens becomes one space.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between a keyword and what it takes, as Prettier prints `return  x` as
`return x;`. It gives one between things that follow one another, as Prettier
prints `margin: 1px    2px;` as `margin: 1px 2px;` in CSS. Tokens that touch
keep touching, as in a flowchart.

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/tabs-collapsed] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/inner-whitespace-collapsed] [fixture:
generic-types/whitespace-before-collapsed-inside-kept]

This holds between the name parts of a class name, where no `.` stands beside
the gap: `class Foo   Bar` declares the class `FooBar` and is printed
`class Foo Bar`, and ``class A   `B C` `` is printed ``class A `B C` ``. It
holds wherever the name stands: in a member line, a relationship, an annotation,
a note, a callback, a link, and a namespace. The name parts are values that
follow one another, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between them, as Prettier prints CSS `font-family: Foo   Bar;`
as `font-family: Foo Bar;`. Every version that counts that accepts the text
draws the written and the printed form the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The parts are not joined, since joining could make a keyword, as in
`class no te`, which declares `note`, while `class note` is rejected by every
version that counts (see the same section).

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/name-parts-spaced-once] [fixture:
whitespace-between-tokens/name-parts-keyword-kept]

A `.` of a class name or a namespace name touches what stands on either side,
whatever whitespace is written there, and a directive beside it touches both:
`class A . B` is printed `class A.B`, ``class A . `b c` `` is printed
``class A.`b c` ``, and `class A . %%{init: {}}%% B` is printed
`class A.%%{init: {}}%%B`. mermaid.js reads the name without that whitespace,
and [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the dot of
a member access with no whitespace beside it, as Prettier prints `x = a . b;` as
`x = a.b;`. Every version that counts that accepts the text draws the written
and the printed form the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A U+2028 or a U+2029 beside the `.`, in a gap with no directive, is left out
too. This holds also before the `.` and before a backquote after it, although
[Line separators](./sequence.md#line-separators) keeps such a character before
one that is no mark and starts no word: both are a part of the name. It stays
only on a line where one before a word stays.

[fixture: whitespace-between-tokens/dot-touching-kept] [fixture:
whitespace-between-tokens/dot-spaced] [fixture:
whitespace-between-tokens/dot-spaced-before-backquoted-name] [fixture:
whitespace-between-tokens/dot-spaced-beside-directive] [test: class name dots: a
no-break space beside a dot] [test: U+2028 before the `.` of a class name]
[test: U+2029 after the `.` of a class name] [test: U+2028 between the `.` of a
class name and a backquoted name] [test: U+2029 before the `.` of a namespace
name] [test: U+2028 after the `.` of a class name on a line that the line rule
reads by its separators]

The `:::` of a CSS class touches the name before it and the class after it:
`class A :::c` and `class A ::: c` are printed `class A:::c`. The CSS class is a
part of how the statement names one class of the diagram, so the `:::` is a
colon inside a name
([Which kind a colon is](./printed-form.md#which-kind-a-colon-is)).

[fixture: whitespace-between-tokens/css-class-touches-separator]

A directive in the gap is placed as under [Directives](#directives). A U+2028 or
U+2029 in a gap with no directive is printed as spaces and tabs are before a
mark or a word, except where [Line separators](./sequence.md#line-separators)
keeps it.

[test: U+2028 before the `:::` of a class] [test: U+2029 after the `:::` of a
class]

The annotation of a class, `<<interface>>`, has one space before the `<<` (or
after the `>>`, where it stands before the class) and nothing inside the
delimiters: `class S<<i>>` and `class S <<  i  >>` are printed `class S <<i>>`,
and `<<interface>>Class01` and `<< interface>>Class01` are printed
`<<interface>> Class01`. The annotation is printed with one space outside its
delimiters and nothing inside them. For the spaces and tabs inside them,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form, as
Prettier prints none inside the marks that enclose a type argument
(`Array<  string  >` in TypeScript is printed `Array<string>`). mermaid.js trims
the text of an annotation outside a body, so every spelling gives the same Db.
The space reads better, as
[rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) allows: it
shows where the name ends and where the annotation begins, so that the two read
as units of their own, where `Shape<<interface>>` and `<<interface>>Shape` run
the name into the delimiters. Every version that counts that accepts the text
draws the written and the printed form the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The documentation of mermaid.js writes both placements with this spacing:
[`class Shape <<interface>>`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/classDiagram.md#L544)
and
[`<<interface>> Shape`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/classDiagram.md#L552).

[fixture: whitespace-between-tokens/annotation-spaced-once]

A directive in the gap is placed as under [Directives](#directives).

[fixture: whitespace-between-tokens/annotation-beside-directive-runs]

A U+2028 or U+2029 before the `<<` of an annotation, before the `{` of a class
or a namespace, or before the first `~` of a generic type is printed as spaces
and tabs are there, in a gap with no directive and except where
[Line separators](./sequence.md#line-separators) keeps it: every version that
counts that accepts the text draws the same figure with the character and
without it, so `class A`, U+2028, and `~T~` is printed `class A~T~`.

[test: U+2029 between a class name and its generic type] [test: U+2028 between a
class name and an empty generic type] [test: U+2028 between a class name and its
generic type in a relation] [test: U+2028 before the `<<` of a class annotation]
[test: U+2029 before the `{` of an empty class body] [test: U+2028 before the
`{` of a class body] [test: U+2028 before the `{` of a namespace] [test: U+2028
before the `<<` of a class annotation on a line that the line rule reads by its
separators] [test: U+2028 before the `{` of a class after a label that holds
direction] [test: U+2028 and a directive before a generic type]

The annotation line in a body is not an annotation of this kind: it stays as
written because every version that counts draws different text and geometry
without its inner margins (see [Member lines](#member-lines) and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

The rest of this holds for a label in brackets, and the words of `note for`,
`click`, `style`, and `cssClass` statements.

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/after-name-collapsed] [fixture:
whitespace-between-tokens/words-collapsed] [fixture:
whitespace-between-tokens/tabs-collapsed]

A line that holds only a class name, which declares nothing, is kept at the
level of the statements around it, which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives: the statements
after the header stand one level deeper than the header (see
[Indentation](#indentation)).

[fixture: whitespace-between-tokens/collapsed] [fixture:
whitespace-between-tokens/tabs-collapsed]

A string, a backquoted name, or the `call` keyword that touches what comes
before it, and a word that touches the string before it, is separated from it by
one space in a `class`, `namespace`, `note`, `link`, `click`, or `cssClass`
statement: `note"n"` is printed `note "n"`, `note for A"n"` is printed
`note for A "n"`, `` class`C D` `` and ``namespace`N M` {`` are printed with a
space after the keyword, `link A"u""t"` is printed `link A "u" "t"`,
`click B href"u""t"_self` is printed `click B href "u" "t" _self`,
`cssClass"A,B"c` is printed `cssClass "A,B" c`, `click C call f()"t"` is printed
`click C call f() "t"`, and `click C~T~call f()` is printed
`click C~T~ call f()`. mermaid.js reads every spelling as the same statement.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between a keyword and what it takes, as Prettier prints
`return  x` as `return x;`, and between values that follow one another, as
Prettier prints CSS `margin: 1px    2px;` as `margin: 1px 2px;`. The string
after `note` and the backquoted name after `class` or `namespace` are what those
keywords take, so each keyword has one space after it. The keyword `call` stands
between a click target and its callback, so it has one space on each side.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives both forms for
spaces and tabs.

[fixture: whitespace-between-tokens/note-and-name-strings-touching-spaced]
[fixture: whitespace-between-tokens/link-strings-touching-spaced] [fixture:
whitespace-between-tokens/call-after-generic-touching-spaced]

A directive in the gap is placed as under [Directives](#directives). A U+2028 or
U+2029 in a gap with no directive is printed as spaces and tabs are before a
mark or a word, except where [Line separators](./sequence.md#line-separators)
keeps it.

[fixture: whitespace-between-tokens/strings-beside-directive] [test: U+2028
between the note keyword and its string] [test: U+2029 between the class of a
note and its string] [test: U+2028 between the class keyword and a backquoted
name] [test: U+2029 between a link and its URL] [test: U+2028 between the URL
and the tooltip of a link] [test: U+2029 between the tooltip and the target of a
link] [test: U+2028 between the cssClass keyword and its string] [test: U+2029
between a callback and its tooltip] [test: U+2028 between a generic type and the
call of a callback]

The names of a `classDef` statement are separated by a `,` that touches the name
before it and has one space after it: `classDef c1 , c2 fill:#f00` is printed
`classDef c1, c2 fill: #f00`, as the lists of ER, requirement, and usecase are
(see [Styles and classes](./er.md#styles-and-classes)). mermaid.js reads every
spelling as the same statement, so nothing forces the form, and its
documentation writes the one example without the space, which does not decide
the form: Prettier prints a space after a comma
([`classDef firstClassName,secondClassName`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/classDiagram.md#L761)).

[fixture: whitespace-between-tokens/classdef-names-touching]

A directive in the gap is placed as under [Directives](#directives): the gap
before the `,` has no space, so the directive touches the name and the `,`, and
the gap after it has one, so the directive has a space on each side there.

[fixture: whitespace-between-tokens/classdef-names-beside-directive] [fixture:
whitespace-between-tokens/classdef-names-beside-directive-runs]

A `;` or a `#` that ends the statement follows
[Semicolons at the end of a style statement](#semicolons-at-the-end-of-a-style-statement).

[fixture: whitespace-between-tokens/classdef-names-touching-before-terminator]

A U+2028 or U+2029 after the `,` is printed as spaces and tabs are, one space
(see [Line separators](./sequence.md#line-separators)).

[test: U+2028 after the comma of a classDef statement] [test: U+2029 after the
comma of a classDef statement]

In a `classDef` or a `style` statement, each style has no whitespace before its
first `:` and one space after it where the value is not empty. The `,` between
styles has no whitespace before it and one space after it:
`style C fill:#f9f  ,  stroke:#333` is printed
`style C fill: #f9f, stroke: #333`. A run of spaces and tabs between the words
of a style is printed as one space: `style C border:1px   solid` is printed
`style C border: 1px solid`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs: the colon of a key has no whitespace before it and one space
after it (`color: red` in CSS), a comma has none before it and one space after
it (Prettier prints `font-family: a,b` as `font-family: a, b;` in CSS), and one
space stands between values that follow one another (Prettier prints
`margin: 1px    2px;` in CSS as `margin: 1px 2px;`); see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is). A run inside a
comment or the parentheses of `url(` stays as written, since CSS reads it as
part of the value, and so does the whitespace around a `,` that a string, a
comment, or `url(` holds. A `classDef` whose styles hold one `:` keeps whether
whitespace stands before and after each `,`. Whether whitespace stands around
the `:` that ends the selector of a rule is kept as well, a run becoming one
space, except in a first style of a `style` that has whitespace after its `:`
(see below). mermaid.js keeps the margins and the runs in the Db and, except for
the forms that the paragraphs below keep, draws the same figure (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/style-colon-spaced] [fixture:
whitespace-between-tokens/style-value-words-spaced] [fixture:
whitespace-between-tokens/style-url-runs-kept] [fixture:
whitespace-between-tokens/style-comment-runs-kept]

A run of spaces, tabs, and form feeds after the last word of a `style` and
before a `%%` that starts no directive on the same line is printed as one space,
unless the line stays as written for another reason; the `classDef` keeps a form
feed there (see
[Whitespace at the end of a style](./compatibility.md#whitespace-at-the-end-of-a-style)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between two words of a style, as Prettier prints CSS
`margin: 1px    2px;` as `margin: 1px 2px;`. Where a `:` of the statement stands
before a `%%`, the `%%` and the text after it are words of the style that holds
the first such `:`, which mermaid.js reads to the end of the line. A `%%` that
no `:` of the statement precedes is a comment, before which
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space, as
before any comment (see [Comments](#comments)).

[test: prints a form feed before a comment as one space] [test: keeps a form
feed before a comment where a version that counts reads the text as words]

As for the styles with a `:` above, for spaces and tabs, rule 1 gives a `,` no
whitespace before it and one space after it, and the words one space between
them, in styles that are words without a `:`, which mermaid.js reads as tokens
of their own: `style A bold ,italic` is printed `style A bold, italic`, and
`style A fill   #f00` is printed `style A fill #f00`. Whether whitespace stands
between two words stays as written: mermaid.js joins the words, so `fill #f00`
and `fill#f00` are the same style, and
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives what Prettier
prints for the CSS of each, which is as written (`fill: fill#f00;` and
`x: fill #f00;`); joining the words would also hide where one word ends.

[fixture: whitespace-between-tokens/style-words-comma-spaced] [fixture:
whitespace-between-tokens/style-words-as-written] [fixture:
whitespace-between-tokens/style-words-run-spaced]

A statement with a comment between its words keeps them as written. A directive
between two words does not: `style A fill   %%{init: {}}%%  #f00` is printed
`style A fill %%{init: {}}%% #f00`.

[fixture: whitespace-between-tokens/style-words-directive]

A backslash does not escape a `,` here: `fill:a\,b ,stroke:c` is printed
`fill: a\, b, stroke: c`.

[fixture: whitespace-between-tokens/style-backslash-before-comma]

A `style` keeps whether whitespace stands before a style that starts with
`color:` or `text-align:`, since a version that counts puts a style that follows
a `,` directly and starts so in the style of the label of the class. The first
style of the statement, and a style with whitespace before it, are not read so,
with a gap between the name and the `:` or without it: `style A color :red` is
printed `style A color: red`. Nor is a style that follows a `,` directly and has
such a gap: it is printed with whitespace before it,
`style A fill:#f00,color :red` as `style A fill: #f00, color: red`. The first
colon of a style gives a property its value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts no whitespace
before that colon and one space after it for spaces and tabs.
`style A fill:#f00,color:white` is printed `style A fill: #f00,color: white`
(see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/style-color-touching-kept] [fixture:
whitespace-between-tokens/style-color-touching-only-kept] [fixture:
whitespace-between-tokens/style-color-spaced] [fixture:
whitespace-between-tokens/style-text-align-touching-kept] [fixture:
whitespace-between-tokens/style-label-name-colon-gap-after-comma-spaced]
[fixture: whitespace-between-tokens/style-label-name-colon-gap-first-spaced]

A `style` whose last style ends with a backslash keeps whether whitespace stands
after it, a run of whitespace becoming its first character, also at the end of
the statement, since mermaid.js joins the styles of a class with `;` as they
are, and the backslash would escape the `;` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)):
`style A fill:abc\  ,stroke:green` is printed
`style A fill: abc\ , stroke: green`.

[fixture: whitespace-between-tokens/style-backslash-space-kept] [fixture:
whitespace-between-tokens/style-backslash-at-end-kept]

A `classDef` keeps it too: where it stands after the statement that puts the
class on the node, mermaid.js adds its styles to those of the class as they are,
and removing the space after the backslash in `fill: abc\ , stroke: green`
changes the drawing in 11.7.0, 11.17.2, 12.0.0, and 12.3.0 (10.9.8 rejects the
text). Where it stands before that statement, 11.7.0, 11.17.2, 12.0.0, and
12.3.0 add no style to the class. The printer keeps the whitespace as written in
both orders: `classDef c fill:abc\  ,stroke:green` is printed
`classDef c fill: abc\ , stroke: green` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: whitespace-between-tokens/class-def-backslash-space-kept] [fixture:
whitespace-between-tokens/class-def-backslash-at-end-kept] [fixture:
whitespace-between-tokens/class-def-before-class-backslash-space-kept]

The styles of a statement stay as written where a directive stands between the
`,` that starts a style and its `:`, with only spaces and tabs around it, where
a style is all whitespace, or where a style holds a line break outside a
directive or its line holds a kept `;`. Any other directive inside the statement
does not keep its styles as written: the directive stays where it stands, and
since mermaid.js reads the styles without it, their gaps are printed, except
that a `:` keeps the whitespace around it where a directive ends the name before
it, stands beside it, or starts the value. A directive beside a `,` between two
styles stays there, and the gap on each side of it is printed as it is without
the directive: `style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` is printed
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333`. A `,` inside a directive
separates no two styles:
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` is printed
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue`. A directive in the
gap before the first style is placed as under
[Directives](./flowchart.md#directives). A directive after the last style is no
part of the statement, which is formatted as usual. Where a `:` of the statement
stands before it, a `%%` that starts no directive and stands before any U+2028
or U+2029 is part of the style that holds the first such `:`, and the whitespace
inside that style is printed as in any other style:
`style B fill:green   %%   note` is printed `style B fill: green %% note`,
`style B fill:red %%   note,   stroke:blue` is printed
`style B fill: red %% note, stroke: blue`, and `style A a:b,  fill  %%  c  d` is
printed `style A a: b, fill %% c d` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
A `%%` that no `:` of the statement precedes is a comment, and the run before it
is printed as one space, with the text after it as written
(`style A fill  %%  c  #f00` is printed `style A fill %%  c  #f00`, and
`style A fill  %%  c:d  e`, whose `:` follows the `%%`, is printed
`style A fill %%  c:d  e`). A line that holds a kept `;` stays as written, since
`style A fill:#f00;color:white;` with the spacing of rule 1,
`style A fill: #f00; color: white;`, is rejected in every version that counts
(see [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: whitespace-between-tokens/style-comma-before-dropped] [fixture:
whitespace-between-tokens/style-directive-before-the-styles]

[fixture: whitespace-between-tokens/style-kept-semicolon-kept]

[fixture:
whitespace-between-tokens/style-comment-mark-and-directive-after-last-style-formatted]
[fixture: whitespace-between-tokens/style-percent-text-spaced] [fixture:
whitespace-between-tokens/style-percent-earlier-colon-spaced] [fixture:
whitespace-between-tokens/style-no-colon-comment-spaced] [fixture:
whitespace-between-tokens/style-no-colon-before-comment-spaced] [fixture:
whitespace-between-tokens/style-comma-beside-directive] [fixture:
whitespace-between-tokens/style-colon-and-comma-spaced]

A U+2028 or U+2029 among the styles keeps the statement as written: mermaid.js
keeps the character in the style, and CSS does not read it as whitespace.
Printing the statement with the spacing of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) and the character
kept (`style A fill: #f00`, U+2028, and `, color: white` for the written
`style A fill:#f00`, U+2028, and `,color:white`) draws another figure in some of
the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[test: class: U+2028 inside a style statement] [test: class: U+2029 inside a
style statement] [test: U+2028 before the comma of a class style statement]

A style that starts with the `:` is printed as any other: one space after the
`:`, and the runs between its words as one space, as rule 1 gives for spaces and
tabs (see above). `style A :  red   x` is printed `style A : red x`.

[fixture: whitespace-between-tokens/style-colon-first-run-spaced]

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

The styles of a `style` statement reach the style sheet of the figure in some of
the versions that count, where mermaid.js puts them one after the other, so that
CSS reads them as one text. A style whose first `:` ends the selector of a rule
is a rule, not a name with a value: `style A a:hover {color:red}` gives the rule
`a:hover` with the declaration `color:red`, and `style A :is(span) {color:red}`
the rule `:is(span)`. A space before the `:` belongs to the selector, and some
of the versions that count draw no rule where whitespace follows the `:`, so the
form that [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for
the colon of a key changes the figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The whitespace before and after the `:` of the styles after a `,` stays as
written, and a run of spaces and tabs there is printed as one space:
`style A fill:red,a   :   hover {color:red}` is printed
`style A fill: red, a : hover {color:red}`.

[fixture: whitespace-between-tokens/style-rule-colon-touching-kept] [fixture:
whitespace-between-tokens/style-rule-colon-spaced]

In the first style, mermaid.js takes the whitespace before the `:` away, so a
space there is no part of the selector: `style A a :hover {color:red}` and
`style A a:hover {color:red}` are drawn the same by every version that counts. A
first style that has whitespace after its `:` is therefore printed as any other
style, with no whitespace before the `:` and one space after it, and every
version that counts draws it the same as written:
`style A a :  hover {color:red}` is printed `style A a: hover {color:red}`.
Where no whitespace follows the `:`, the whitespace before it stays, a run
becoming one space, since some of the versions that count draw `a: hover`
differently from `a :hover`: `style A a  :hover {color:red}` is printed
`style A a :hover {color:red}`.

[fixture: whitespace-between-tokens/style-rule-first-style-spaced]

The first `:` of a style is the first one that no backslash escapes and no
string, comment, or `url(` holds. It ends a selector only where a `{` follows it
before the next `,` that ends the text, and none of these stands before it: a
`{` that no `}` has closed, an open parenthesis or bracket, and the name of a
custom property (a name that starts with `--`).
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)
has the rule in full. Any other style whose first `:` is not in parentheses or
brackets is printed as any other style: `style A fill:red,a {color  :  red}` is
printed `style A fill: red, a {color: red}`, since its `:` stands in a block,
where whitespace is no part of a selector; `style A fill:red,--x : {a:b}` is
printed `style A fill: red, --x: {a:b}`, since CSS reads the value of a custom
property as it is; `style A content   :   "{"` is printed
`style A content: "{"`, since a string holds the `{`; and
`style A a:hover,b:hover {color:red}` is printed
`style A a: hover, b:hover {color:red}`, since a `,` ends the text between the
`:` and the `{`. A string holds a `:` too:
`style A fill:red,div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}`
is printed with the string as written and `{background: yellow}`. A `,` ends a
style also inside the braces, and the style after it is printed as any other.

[fixture: whitespace-between-tokens/style-rule-colon-in-block-spaced] [fixture:
whitespace-between-tokens/style-rule-comma-in-block-spaced] [fixture:
whitespace-between-tokens/style-rule-brace-before-colon-and-custom-property-spaced]
[fixture:
whitespace-between-tokens/style-rule-brace-in-string-or-comment-spaced]
[fixture: whitespace-between-tokens/style-rule-brace-escaped-or-in-url-spaced]
[fixture: whitespace-between-tokens/style-rule-comma-before-brace-spaced]
[fixture: whitespace-between-tokens/style-rule-colon-in-string-kept]

A `,` that a string, a comment, `url(`, a parenthesis, or a bracket holds does
not end the text, so the selector goes on in the style after it:
`style A :is(div,span):hover {color:red}` is printed
`style A :is(div, span):hover {color:red}`, with one space after the `,` and the
whitespace before the `:` of `:hover` as written, and the `:` of `a:hover` in
`style A :is(div,a:hover) {color:red}` is left as written, since a parenthesis
is open at it. The whitespace around a `,` that no string, comment, or `url(`
holds, also where a parenthesis or a bracket does, is printed as around any
other `,`, with none before it and one space after it
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and
tabs): `style A :is(div ,  span) {color:red}` is printed
`style A :is(div, span) {color: red}`. A `,` that a string holds is a character
of the string, and mermaid.js puts the whitespace around it into the style sheet
as it stands (into the `style` attribute of the shape in 10.9.8), as part of the
value of an attribute selector or of `content`, so that whitespace stays as
written, before the `,` and after it:
`style A div:not([x="a,  b  c"]) {background:yellow}` is printed
`style A div:not([x="a,  b  c"]) {background: yellow}`, and
`style A content:"a ,  b"` is printed `style A content: "a ,  b"`. The other
form draws `content` differently in every version that counts, and the attribute
selector differently in 11.7.0, 11.17.2, 12.0.0, and 12.3.0 (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
10.9.8 draws both forms of the attribute selector the same, since the `style`
attribute holds no rule, and a browser drops the style in both. A directive
inside such a style does not keep the statement as written:
`style A div:not([x="a,  %%{init: {}}%% b  c"]) {background:yellow}` is printed
`style A div:not([x="a,  %%{init: {}}%% b  c"]) {background: yellow}`.

[fixture: whitespace-between-tokens/style-rule-comma-in-selector-kept] [fixture:
whitespace-between-tokens/style-string-comma-kept] [fixture:
whitespace-between-tokens/style-comma-outside-string-spaced] [fixture:
whitespace-between-tokens/style-rule-directive-kept]

A `,` that a comment or the parentheses of `url(` holds stays as written, with
the whitespace around it: `style A fill:url(a ,  b)` is printed
`style A fill: url(a ,  b)`, `style A fill:url(a,b)` is printed
`style A fill: url(a,b)`, and `style A fill:red /* a ,  b */` is printed
`style A fill: red /* a ,  b */`. A `,` after the comment or after the closing
parenthesis is printed as around any other `,`:
`style A fill:url(a ,  b:  c) ,  stroke :  blue` is printed
`style A fill: url(a ,  b:  c), stroke: blue`. The spaces and tabs at the ends
of the parentheses of `url(` are dropped, except where a selector in the
settings compares by value an attribute that holds them (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)):
`style A fill:url( a,b )` is printed `style A fill: url(a,b)` (see
[Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same)).
A `%%` after the style is part of the last style, outside the parentheses:
`style A fill:url(a ,  b) %% c` is printed `style A fill: url(a ,  b) %% c`, and
a directive inside the parentheses does not keep the statement as written:
`style A fill:url(a %%{init: {}}%% ,  b)` is printed
`style A fill: url(a %%{init: {}}%% ,  b)`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs beside a `,`: Prettier prints a `,` of a CSS declaration inside
`url(` and inside a comment as written (`url(a ,  b)` and `url(a,b)` stay), and
a `,` in `rgb(` with none before it and one space after it. The form with one
space after the `,` is no other way of writing `url(a,b)`:
`style A fill:url(a,b)` draws differently from `style A fill:url(a, b)` in every
version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `url(` or a comment that is not closed runs to the end of the style, so every
`,` after it stays as written, with the whitespace around it:
`style A fill:url(a ,  b` is printed `style A fill: url(a ,  b`, and
`style A fill:red /* a ,  b` is printed `style A fill: red /* a ,  b`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs here as well: Prettier rejects a comment or a `url(` that is not
closed (`a { fill: /*x,y }` and `a { fill: url(x,y }` are syntax errors in CSS),
so it prints no form for it, and it prints the whitespace around a `,` in the
same text closed as written (`/* x  ,  y */` and `url(a  ,  b)` stay). Closing
the comment or the `url(` therefore does not change the whitespace around the
`,` in it.

[fixture: whitespace-between-tokens/style-comma-in-url-or-comment-kept]
[fixture: whitespace-between-tokens/style-comma-in-unclosed-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a class style
statement] [test: U+2029 after the comma in the parentheses of url( of a class
style statement] [test: U+2028 before the comma in a comment of a class style
statement] [test: U+2029 after the comma in a comment of a class style
statement]

A string ends at the next quote of its kind that no backslash escapes, and one
that is not closed runs to the end of the style. A `,` that stands before the
end of the string is a character of it: `style A content:"a\",  b"` and
`style A content:"a ,  b ,  c"` are printed as written, and so is
`style A content:"a ,  b`, which is not closed, and
`style A content:"a /* ,  */ b"`, in which the `/*` starts no comment. A `,`
after the end of the string is printed as around any other `,`: in
`style A content:"a\\",  b:c` two backslashes and a quote end the string, and
the style is printed `style A content: "a\\", b: c`; a quote inside a comment
starts no string, and a `,` after the comment is printed as around any other
`,`, so `style A fill:red /* "a ,  b" */,stroke:blue` is printed
`style A fill: red /* "a ,  b" */, stroke: blue`. A run of spaces and tabs after
the end of the string stands between two words of the style, so it is printed as
one space, as any other run between words: `style A content:"a ,  b"   x   y` is
printed `style A content: "a ,  b" x y` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/style-string-end-kept] [fixture:
whitespace-between-tokens/style-string-unclosed-kept] [fixture:
whitespace-between-tokens/style-string-end-spaced] [fixture:
whitespace-between-tokens/style-string-run-after-spaced]

A `:` with no whitespace before a string that is not closed has one space after
it, as before any other value: `style A content:'a` is printed
`style A content: 'a`, and `classDef k content:'a` is printed
`classDef k content: 'a`. 11.7.0 writes such a style into its style sheet twice,
for the shape and for the text of its label, and the string that is not closed
in the first runs on to the quote of the second, so the whitespace after the `:`
of the second is a character of that string. CSS drops the declaration in both
forms, so the pixels are the same, and the other versions that count draw both
forms the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/string-unclosed-after-colon-spaced]

A `classDef` draws both forms of the whitespace around the `:` between the name
and the value of a style the same wherever a version that counts accepts them.
So does a `classDef` that holds a second `:` for the whitespace around a `,`
that no string, comment, or `url(` holds, also where a parenthesis or a bracket
does: some of the versions that count reject such a `classDef` in both forms,
and the others draw both forms the same. Those are printed as in any other style
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)):
`classDef k fill  :  red,stroke:blue` is printed
`classDef k fill: red, stroke: blue`, and
`classDef k fill:rgb(1 ,  2,3),stroke:blue` is printed
`classDef k fill: rgb(1, 2, 3), stroke: blue`.

[fixture: whitespace-between-tokens/style-colon-spaced] [fixture:
whitespace-between-tokens/style-colon-after-comma-spaced] [fixture:
whitespace-between-tokens/class-def-colon-tab-spaced] [fixture:
whitespace-between-tokens/class-def-member-comma-two-colons-spaced]

The styles of a `classDef` reach the style sheet of the figure in some of the
versions that count, where mermaid.js puts them one after the other, so that CSS
reads them as one text. A style whose first `:` ends the selector of a rule is a
rule, not a name with a value: `classDef k a:hover {color:red}` gives the rule
`a:hover` with the declaration `color:red`, and
`classDef k :is(span) {color:red}` the rule `:is(span)`. The whitespace before
and after that `:` stays as written, in the first style as in any other, and a
run of spaces and tabs there is printed as one space:
`classDef k a   :   hover {color:red}` is printed
`classDef k a : hover {color:red}`. A space before the `:` belongs to the
selector, and some of the versions that count draw no rule where whitespace
follows the `:`, so the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for the colon
of a key changes the figure (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
10.9.8 rejects such a `classDef`, which holds two `:`, in both forms.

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
block, where whitespace is no part of a selector;
`classDef k fill:red,--x : {a:b}` is printed `classDef k fill: red, --x: {a:b}`,
since CSS reads the value of a custom property as it is;
`classDef k content   :   "{"` is printed `classDef k content: "{"`, since a
string holds the `{`; and `classDef k a:hover,b:hover {color:red}` is printed
`classDef k a: hover, b:hover {color:red}`, since a `,` ends the text between
the `:` and the `{`. A string holds a `:` too:
`classDef k fill:red,div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}`
is printed with the string as written and `{background: yellow}`. A `,` ends a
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
`classDef k :is(div,span):hover {color:red}` is printed
`classDef k :is(div, span):hover {color:red}`, with one space after the `,` and
the whitespace before the `:` of `:hover` as written, and the `:` of `a:hover`
in `classDef k :is(div,a:hover) {color:red}` is left as written, since a
parenthesis is open at it. A `,` that a string holds in the value of an
attribute selector stays as written, with the whitespace around it, as in a
`style`: `classDef k div:not([x="a,  b  c"]) {background:yellow}` is printed
`classDef k div:not([x="a,  b  c"]) {background: yellow}`. The other form draws
the attribute selector differently in 11.7.0, 11.17.2, 12.0.0, and 12.3.0 (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count));
10.9.8 rejects both forms. A directive inside such a style does not keep the
statement as written:
`classDef k div:not([x="a,  %%{init: {}}%% b  c"]) {background:yellow}` is
printed
`classDef k div:not([x="a,  %%{init: {}}%% b  c"]) {background: yellow}`.

[fixture: whitespace-between-tokens/class-def-rule-comma-in-selector-kept]
[fixture: whitespace-between-tokens/class-def-rule-directive-kept]

A `,` that a string holds stays as written in a `classDef` too, with the
whitespace around it, as in a `style`: `classDef k content:"a ,  b"` is printed
`classDef k content: "a ,  b"`. From 11.7.0, mermaid.js draws such a `,` as `;`
in the `style` attribute of the shapes and as ` !important;` in the style sheet,
with the whitespace around it as written; 10.9.8 reads the line as a class and
draws the text after the `:` as its member. The other form,
`classDef k content: "a, b"`, draws the string differently in every version that
counts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where a string ends, a `,` after its end, and a run after its end are read as in
a `style`: `classDef k content:"a\",  b"` and `classDef k content:"a ,  b ,  c"`
are printed with the string as written, and so is `classDef k content: "a ,  b`,
which is not closed; `classDef k content:"a\\",  b:c` is printed
`classDef k content: "a\\", b: c`;
`classDef k opacity  :  1 ,  content:"a ,  b" ,  stroke-width  :  1` is printed
`classDef k opacity: 1, content: "a ,  b", stroke-width: 1`; and
`classDef k content:"a ,  b"   x   y` is printed
`classDef k content: "a ,  b" x y` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `%% c` after the last style is part of that style, after the string:
`classDef k content:"a ,  b" %% c` is printed
`classDef k content: "a ,  b" %% c`. A directive inside the string or between
the styles does not keep the statement as written:
`classDef k content:"a %%{init: {}}%% ,  b"` is printed
`classDef k content: "a %%{init: {}}%% ,  b"`.

[fixture: whitespace-between-tokens/class-def-string-comma-kept] [fixture:
whitespace-between-tokens/class-def-string-end-kept] [fixture:
whitespace-between-tokens/class-def-string-unclosed-kept] [fixture:
whitespace-between-tokens/class-def-string-end-spaced] [fixture:
whitespace-between-tokens/class-def-comma-outside-string-spaced] [fixture:
whitespace-between-tokens/class-def-string-run-after-spaced] [fixture:
whitespace-between-tokens/class-def-string-comma-comment-mark-kept] [fixture:
whitespace-between-tokens/class-def-string-comma-directive-kept]

A `,` that a comment or the parentheses of `url(` holds stays as written in a
`classDef` too, with the whitespace around it, as in a `style`:
`classDef k fill:url(a ,  b)` is printed `classDef k fill: url(a ,  b)`,
`classDef k fill:url(a,b)` is printed `classDef k fill: url(a,b)`, and
`classDef k fill:red /* a ,  b */` is printed
`classDef k fill: red /* a ,  b */`. A `,` after the comment or the closing
parenthesis is printed like any other `,`. As in a `style`, the formatter drops
the spaces and tabs just inside the parentheses of `url(` unless a selector in
the settings compares by value an attribute that holds them (see
[Colors](#colors)). Without such a selector, `classDef k fill:url( a,b )` is
printed `classDef k fill: url(a,b)`. A `%%` after the style, which is part of
the last style, or a directive inside the parentheses is read as in a `style`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs beside a `,`, as for a `style`. The form with one space after
the `,` is no other way of writing `url(a,b)`: `classDef k fill:url(a,b)` draws
differently from `classDef k fill:url(a, b)` in every version that counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `url(` or a comment that is not closed runs to the end of the style, so every
`,` after it stays as written, with the whitespace around it:
`classDef k fill:url(a ,  b` is printed `classDef k fill: url(a ,  b`, and
`classDef k fill:red /* a ,  b` is printed `classDef k fill: red /* a ,  b`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form for
spaces and tabs here as well: Prettier rejects a comment or a `url(` that is not
closed (`a { fill: /*x,y }` and `a { fill: url(x,y }` are syntax errors in CSS),
so it prints no form for it, and it prints the whitespace around a `,` in the
same text closed as written (`/* x  ,  y */` and `url(a  ,  b)` stay). Closing
the comment or the `url(` therefore does not change the whitespace around the
`,` in it.

[fixture: whitespace-between-tokens/class-def-comma-in-url-or-comment-kept]
[fixture:
whitespace-between-tokens/class-def-comma-in-unclosed-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a class classDef
statement] [test: U+2029 after the comma in the parentheses of url( of a class
classDef statement] [test: U+2028 before the comma in a comment of a class
classDef statement] [test: U+2029 after the comma in a comment of a class
classDef statement]

A `classDef` whose styles hold one `:` keeps whether whitespace stands before
and after each `,` that no string, comment, or `url(` holds, and a run of spaces
and tabs there is printed as one space: `classDef k fill:rgb(1 ,  2,3)` is
printed `classDef k fill: rgb(1 , 2,3)`, `classDef k fill:red,x` is printed
`classDef k fill: red,x`, and `classDef k content:"a ,  b" ,  c` is printed
`classDef k content: "a ,  b" , c`. 10.9.8 reads such a line as a class and
draws the text after the `:` as its member, with the whitespace around a `,` as
it stands and a run as one space, so the form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs, with none before the `,` and one after it, draws other text in the member:
`classDef k fill: rgb(1, 2, 3)` for `classDef k fill:rgb(1 ,  2,3)`. This holds
for a `,` that a parenthesis or a bracket holds as for any other; the other
versions that count draw both forms the same (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A `%% c` after the last style is part of that style:
`classDef k fill:rgb(1 ,  2,3) %% c` is printed
`classDef k fill: rgb(1 , 2,3) %% c`. A directive inside the styles does not
keep the statement as written: `classDef k fill:rgb(1 ,  %%{init: {}}%% 2,3)` is
printed `classDef k fill: rgb(1 , %%{init: {}}%% 2,3)`. A U+2028 or U+2029 among
the styles leaves the statement as written.

[fixture: whitespace-between-tokens/class-def-member-comma-kept] [fixture:
whitespace-between-tokens/class-def-member-comma-gaps-kept] [fixture:
whitespace-between-tokens/class-def-member-comma-runs-collapsed] [fixture:
whitespace-between-tokens/class-def-member-comma-after-string-kept] [fixture:
whitespace-between-tokens/class-def-member-comma-trailing-comment-mark-kept]
[fixture: whitespace-between-tokens/class-def-member-comma-directive-kept]
[test: U+2028 before the comma of a classDef statement with one colon] [test:
U+2029 after the comma of a classDef statement with one colon]

U+2028 and U+2029 after the `}` that closes a class body or a namespace are
whitespace to mermaid.js. The formatter drops them with the whitespace at the
end of the line.

[test: U+2029 after the `}` of a class body] [test: U+2028 after the `}` of a
namespace]

Input
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/class/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
classDiagram
class   Foo   Bar
class A  <<interface>>
class B["Label"]
class C:::highlight
note for   C   "a note"
click   C   href "https://example.com"  "tip"
style   C   fill:#f9f
cssClass  "A,B"  highlight
Foo   Bar
A - B --> C
```

Output
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/class/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
classDiagram
  class Foo Bar
  class A <<interface>>
  class B["Label"]
  class C:::highlight
  note for C "a note"
  click C href "https://example.com" "tip"
  style C fill: #f9f
  cssClass "A,B" highlight
  Foo Bar
  A - B --> C
```

The name of the function after `call` is kept as written, with the whitespace
inside it and the whitespace between it and the `(` that follows it: mermaid.js
reads the name up to the `(`, whitespace included, and a click calls the
function of that name. `click A call fn  ()` calls the function named `fn` and
two spaces, where `click A call fn()` calls `fn`, and
`click A call alpha  beta()` calls the function named `alpha`, two spaces, and
`beta`, where `click A call alpha beta()` calls the function named `alpha beta`
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A line break there is kept too, and the statement stays on two lines. The
arguments have no whitespace, and no line break, at their ends or before a `,`,
and one space after it: `click A call f(  "x" ,y )` is printed
`click A call f("x", y)`, since mermaid.js splits the arguments at the `,`
outside quotes and trims each part, and calls the function with the same
arguments (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).
An empty part keeps the space after the `,` before it, except at the end of the
arguments: `click A call f(x,,y)` is printed `click A call f(x, , y)`, and
`f(x, )` is printed `f(x,)`. The whitespace inside quotes stays. The function
gets the whitespace inside quotes as part of its argument:
`click A call f(" a , b ", c)` gives `f` an argument with a space at each end
and a space before the `,`, where `click A call f("a, b", c)` gives it an
argument without them, and `click A call f("Alpha  Beta")` gives it the argument
`Alpha`, two spaces, and `Beta`, where `click A call f("Alpha Beta")` gives it
one space between them. A run of whitespace inside an argument without quotes
stays for the same reason: `click A call f(a  b)` gives `f` the argument `a`,
two spaces, and `b`, where `click A call f(a b)` gives it one space between them
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/callback-arguments-spaced] [fixture:
whitespace-between-tokens/callback-argument-runs-kept] [fixture:
whitespace-between-tokens/callback-name-middle-run-kept] [fixture:
whitespace-between-tokens/callback-name-and-argument-tabs-kept]

The string of a `callback` statement names the function that a click calls, and
its whitespace stays as written, at its ends and inside it:
`callback A "alpha  beta"` calls the function named `alpha`, two spaces, and
`beta`, where `callback A "alpha beta"` calls the function named `alpha beta`,
and the same holds for two spaces at the start or at the end of the string (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: whitespace-between-tokens/callback-string-leading-run-kept] [fixture:
whitespace-between-tokens/callback-string-middle-run-kept] [fixture:
whitespace-between-tokens/callback-string-trailing-run-kept] [fixture:
whitespace-between-tokens/callback-string-tab-and-directive-kept]

A gap between the arguments that the line rule of mermaid.js may read keeps
whether it holds whitespace: `click A call f(style:x,#b;c)` stays as written,
since a space after the `,` would change the last `;` that the rule ignores (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).

[fixture: whitespace-between-tokens/callback-arguments-line-rule-kept]

The parentheses of a call with blank arguments touch each other:
`click A call f( )` is printed `click A call f()`, since mermaid.js reads both
as the same call with no arguments. A directive between them touches both
parentheses, as under [Directives](#directives).

[fixture: whitespace-between-tokens/callback-blank-parentheses-touch]

So do the parentheses with a line break between them, and a comment line there
stands one level deeper than the statement, with the `)` below it at the level
of the statement. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
removes the gap of spaces, tabs, and line breaks inside the parentheses, as
Prettier prints the call `f(\n);` as `f();`.

[fixture: whitespace-between-tokens/callback-blank-parentheses-lines]

A U+2028 or U+2029 between them is left out as spaces and tabs are, except where
[Line separators](./sequence.md#line-separators) keeps it.

[test: U+2028 between the parentheses of a blank class callback] [test: U+2029
between the parentheses of a blank class callback]

A line break at the start or the end of an argument is joined with the
whitespace there, and a line break inside an argument stays, since the function
gets it: [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps that
line as written, as Prettier keeps the text inside a template literal of
JavaScript. A comment line, or a directive on a line of its own, between two
arguments or beside a parenthesis stands one level deeper than the statement,
and a `)` that starts a line after it stands at the level of the statement.
Arguments with a comment or a directive inside an argument, or beside other text
on its line, are printed as written through the `)`. Arguments over lines whose
joined line would be read otherwise stay as written too: a class diagram reads a
line that holds `direction` and a value as a direction line, so
`click A call f(x,`, a line break, and `direction TB)` stays. Arguments that
stay as written in a case of the list under
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)
still have a comment or directive line between two arguments, and the line after
it, one level deeper.

[fixture: whitespace-between-tokens/callback-arguments-over-lines] [fixture:
whitespace-between-tokens/callback-args-comment-line-indented] [fixture:
whitespace-between-tokens/callback-arguments-comment-lines] [fixture:
whitespace-between-tokens/callback-arguments-over-lines-line-rule-kept]
[fixture: whitespace-between-tokens/callback-arguments-direction-line-kept]
[fixture: whitespace-between-tokens/callback-name-kept] [fixture:
whitespace-between-tokens/callback-name-tab-kept] [fixture:
whitespace-between-tokens/callback-name-directive-kept] [fixture:
whitespace-between-tokens/callback-name-comment-line-kept] [corpus fixture:
class/lex-callback-name-multi-line]

Input
([whitespace-between-tokens/callback-name-kept-input.mmd](../tests/fixtures/class/whitespace-between-tokens/callback-name-kept-input.mmd)):

```mmd
classDiagram
class A
class B
click A call fn  ( x )
click B call gn
(y)
click B call hn   ()
```

Output
([whitespace-between-tokens/callback-name-kept-output.mmd](../tests/fixtures/class/whitespace-between-tokens/callback-name-kept-output.mmd)):

```mmd
classDiagram
  class A
  class B
  click A call fn  (x)
  click B call gn
(y)
  click B call hn   ()
```

### Arrow spacing

A relation has one space before and after its arrow, and one on each side of
each cardinality, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives, for spaces and tabs, one space on each side of another mark between two
things and one space between values that follow one another:
`Customer"1"-->"*"Ticket` becomes `Customer "1" --> "*" Ticket`.

[fixture: arrow-spacing/spaced] [fixture: arrow-spacing/cardinality-on-one-side]
[fixture: arrow-spacing/whitespace-runs-collapsed]

The relation ends and the line of an arrow are tokens of their own, which may be
written with whitespace between them; where only spaces or tabs stand between
them, they are printed touching, as one arrow, because spaces inside `<| -- *`
make its ends stand apart from the line they belong to: `A <|  --  * B` becomes
`A <|--* B`.

[fixture: arrow-spacing/spaced] [fixture:
arrow-spacing/end-or-line-apart-joined] [fixture:
arrow-spacing/tabs-between-arrow-tokens] [fixture:
arrow-spacing/end-and-line-at-eof]

A directive or an ignored `;` between these tokens follows
[Directives](#directives); a U+2028 or U+2029 in the gap stays where it is,
except where [Line separators](./sequence.md#line-separators) prints it as
spaces and tabs are.

[fixture: arrow-spacing/directive-between-arrow-tokens] [fixture:
arrow-spacing/unclosed-directive-between-arrow-tokens] [fixture:
arrow-spacing/ignored-semicolon-between-arrow-tokens] [test: U+2028 between a
class relation end and its line] [test: U+2029 between a class relation line and
its end]

Input
([arrow-spacing/spaced-input.mmd](../tests/fixtures/class/arrow-spacing/spaced-input.mmd)):

```mmd
classDiagram
Animal<|--Duck
Customer "1"-->"*" Ticket
A <|  --  * B
C..>D
```

Output
([arrow-spacing/spaced-output.mmd](../tests/fixtures/class/arrow-spacing/spaced-output.mmd)):

```mmd
classDiagram
  Animal <|-- Duck
  Customer "1" --> "*" Ticket
  A <|--* B
  C ..> D
```

An arrow is printed as the tree reads it, so the printed text shows how
mermaid.js reads a relation whose arrow touches a name. `o` is a relation end
only when no word character follows it: `A --oB` is a relation without ends to
the class `oB`, printed as `A -- oB`. In `A --- B`, the third `-` is a name part
of the class `-B`, and it is printed as `A -- - B`.

[fixture: arrow-spacing/read-as-written]

Input
([arrow-spacing/read-as-written-input.mmd](../tests/fixtures/class/arrow-spacing/read-as-written-input.mmd)):

```mmd
classDiagram
A --o B
A --oB
A --- B
```

Output
([arrow-spacing/read-as-written-output.mmd](../tests/fixtures/class/arrow-spacing/read-as-written-output.mmd)):

```mmd
classDiagram
  A --o B
  A -- oB
  A -- - B
```

`call` followed by whitespace is a keyword, and the lexer reads it where a unit
starts (the specification's
[The statement context](../../spec/docs/diagrams/class.md#the-statement-context),
rule 10). So an arrow or the `:` of a label that touches a name that ends with
the word `call` stays touching: with a space before it, `A call()--> B` would be
a callback of the class A, and `call-->C` would start one.

[fixture: arrow-spacing/touching-call-kept] [fixture:
class/arrow-spacing/call-directive-in-word-kept] [fixture:
class/arrow-spacing/call-directive-before-parens-kept] [fixture:
arrow-spacing/touching-call-colon-kept] [corpus fixture: class/lex-call-prefix]

Inside an ASCII word, after a letter, digit, or `_`, `call` starts no keyword,
so the ordinary arrow spacing applies.

[fixture: arrow-spacing/call-inside-ascii-word]

Input
([arrow-spacing/touching-call-kept-input.mmd](../tests/fixtures/class/arrow-spacing/touching-call-kept-input.mmd)):

```mmd
classDiagram
A call()--> B
call-->C
D call--|>E
```

Output
([arrow-spacing/touching-call-kept-output.mmd](../tests/fixtures/class/arrow-spacing/touching-call-kept-output.mmd)):

```mmd
classDiagram
  A call()--> B
  call--> C
  D call--|> E
```

### Labels

The `:` of a label after a relation or a class name has one space on each side:
`A-->B:x` becomes `A --> B : x`, and `A:+int x` becomes `A : +int x`. The colon
can be read as a mark that stands between two things, a relation and its label,
or a class and the member that the line adds to it, so the whitespace before it
is the one that the examples in the documentation of mermaid.js write at least
twice as often as any other: 26 labels of relations have a space before the
colon and none touches it, and 16 member lines have one and 2 do not (counted as
under
[the examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)).

[fixture: labels/spaced] [fixture: labels/directive-around-colon]

A sequence diagram writes the `:` touching what comes before it (see
[Colons in the sequence rules](./sequence.md#colons)); each follows the
documentation of its diagram type. The `:` after `accTitle` and `accDescr`
touches the keyword and has one space after it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives for spaces and
tabs beside the colon of a key (Prettier prints `x = {a : 1}` as
`x = { a: 1 };`).

[fixture: labels/accessibility-text-runs-collapsed] [fixture:
multi-line-statements/joined] [fixture: multi-line-statements/acc-descr-joined]

The text of a label after a relation is kept as written: a label that wraps
draws its runs, so a run is not one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: labels/spaced] [fixture: labels/long-text-run-kept]

A run of spaces and tabs in the text of `accDescr` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and that of `accTitle` stays as written, since every version that counts draws
the run in the title that the browser shows as a tooltip (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: labels/accessibility-text-runs-collapsed] [fixture:
labels/acc-block-runs-collapsed] [fixture: labels/acctitle-runs-kept] [test:
class accTitle runs beside U+2028, U+2029, and U+00A0]

A run of spaces and tabs in the label of a namespace is printed as one space, at
its ends too, since mermaid.js draws the label the same: `namespace N["a  b"]`
is printed `namespace N["a b"]`. A tag that keeps the runs and a declared
`white-space` keep them (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: labels/namespace-label-run-collapsed] [fixture:
labels/namespace-label-ends-run-collapsed] [fixture:
labels/namespace-label-tag-runs-kept] [fixture:
labels/namespace-label-white-space-runs-kept] [fixture:
labels/namespace-label-white-space-nested-classdef-runs-kept] [fixture:
labels/namespace-label-tabs-collapsed]

The label in brackets of a class or a namespace has nothing between the name and
the `[`, and nothing between the brackets and the string: `namespace Auth ["x"]`
is printed `namespace Auth["x"]`, `namespace Auth[ "x" ]` is printed
`namespace Auth["x"]`, and `class A["x" ]` is printed `class A["x"]`. mermaid.js
reads every spelling as the same label.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives, for spaces and
tabs, a bracket that opens the label of a name no space before it, as the `[` of
an index touches what it indexes, and the padding outside the label string lies
inside square brackets, so rule 1 removes spaces and tabs from it.

[fixture: labels/bracket-touches-name]

A directive beside the string touches the bracket and the string, as the gap has
no space: `class D[ %%{x}%% "x" ]` is printed `class D[%%{x}%%"x"]`. A U+2028 or
U+2029 before the `[` or the `]` is left out as spaces and tabs are, except
where [Line separators](./sequence.md#line-separators) keeps it.

[fixture: labels/bracket-directive-at-edge] [test: U+2028 inside the brackets of
a class label] [test: U+2029 inside the brackets of a class label] [test: U+2028
between a class name and its label] [fixture: labels/bracket-padding-dropped]

Input
([labels/spaced-input.mmd](../tests/fixtures/class/labels/spaced-input.mmd)):

```mmd
classDiagram
A-->B:x
A --> B :x  y
A:+int x
A  :  -bar() int
```

Output
([labels/spaced-output.mmd](../tests/fixtures/class/labels/spaced-output.mmd)):

```mmd
classDiagram
  A --> B : x
  A --> B : x  y
  A : +int x
  A : -bar() int
```

A label of only whitespace is kept with the whitespace after its `:`, which
stands at the end of its line, where
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) would leave no spaces
or tabs: every version that counts rejects `A --> B :` and `A :` with nothing
after the colon (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`A --> B : ` gives the relation an empty title, which `A --> B` does not have,
and `A : ` adds the class A. The whitespace is at the end of a line, so the
example is written as strings, in which `\n` is a line break:
`"classDiagram\nA --> B : \nA :  \n"` is printed as
`"classDiagram\n  A --> B : \n  A :  \n"` (the fixture `blank-kept` is in the
[folder](../tests/fixtures/class/labels)).

[fixture: labels/blank-kept] [fixture: labels/blank-tab-kept]

On a line that holds a `;` that stays, whether whitespace follows the `:` of a
label is kept as written. The line rule of mermaid.js ignores the last `;` of a
line where the text `style` comes before a `:` that is followed by text without
whitespace up to a `#` (see
[Statements one per line](./flowchart.md#statements-one-per-line)).
`styleA fill:#f00;%%{x}%%` adds the member `#f00` to the class `styleAfill`, and
a space after the `:` would make the `;` part of the member. A `;` that the rule
ignores at the end of a line is left out, and the label is then spaced as any
other: `mystyle --> B :#z;` is printed `mystyle --> B : #z` (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

[fixture: labels/semicolon-line-kept] [fixture:
labels/semicolon-line-with-directive-kept] [fixture:
directives/ignored-semicolon-next-to-another-kept]

Input
([labels/semicolon-line-kept-input.mmd](../tests/fixtures/class/labels/semicolon-line-kept-input.mmd)):

```mmd
classDiagram
styleA fill:#f00;%%{x}%%
styleA fill: #f00;
```

Output
([labels/semicolon-line-kept-output.mmd](../tests/fixtures/class/labels/semicolon-line-kept-output.mmd)):

```mmd
classDiagram
  styleA fill :#f00;%%{x}%%
  styleA fill : #f00;
```

### Member lines

For an ordinary method, remove padding before and just inside its parentheses,
and put one space before a nonempty return type.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives these gaps for
spaces and tabs (see
[Class labels and member lines](./compatibility.md#class-labels-and-member-lines)).
The one space after a visibility mark stays, since it is part of the name. Where
spaces and tabs that start with a space are all that stands between the mark and
the `(` of a method, mermaid.js reads them as a name of one space, so one space
is printed: `+   (a)` is printed `+ (a)`. A directive in a method stays where it
is, and the gaps beside it are formatted as the gaps beside the parts of the
method are. A directive in a gap that starts with a tab after the visibility
mark is read as part of that gap: `+\t%%{x}%%m()` is printed `+%%{x}%%m()`, and
`+\t%%{x}%%(a)`, without a name, stays. Where spaces stand between the mark and
a directive, both are part of the name, and the gaps beside the directive stay
as written, as in `+   %%{x}%%   pay()`. Methods with ignored text, physical or
Unicode line separators, also inside a directive, or a protected semicolon line
retain their complete source, as attributes with a directive do.

[fixture: member-lines/method-padding] [fixture:
member-lines/method-without-a-name-spaces-collapsed] [test: visibility marks: a
space and a no-break space before a method without a name] [fixture:
member-lines/method-parenthesis-in-name-after-blanks] [fixture:
member-lines/method-values-and-classifiers-runs-kept] [fixture:
member-lines/method-directive-formatted] [fixture:
member-lines/method-directive-after-tab-formatted] [fixture:
member-lines/method-without-a-name-directive-after-tab-kept] [fixture:
member-lines/method-directive-after-spaces-kept] [fixture:
member-lines/method-directive-with-line-break-kept] [fixture:
member-lines/method-directive-with-semicolon-kept] [fixture:
member-lines/attribute-directive-after-tab-kept] [fixture:
member-lines/method-semicolon-kept]

The classifier of an attribute is a mark that modifies its text, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space
between them for spaces and tabs, as Prettier prints `i ++` as `i++`:
`+attr string *` is printed `+attr string*`.

[fixture: member-lines/attribute-classifier-touches] [fixture:
member-lines/attribute-classifier-tab-touches]

An attribute line, and the name, the parameters, and the return type of a
method, keep the runs of spaces and tabs between their words: some of the
versions of mermaid.js that count draw the runs when a long text wraps, and the
formatter does not know the width at which it wraps (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

[fixture: member-lines/long-attribute-runs-kept] [fixture:
member-lines/long-method-runs-kept] [fixture: member-lines/name-tabs-kept]
[fixture: member-lines/return-type-runs-kept] [fixture:
member-lines/long-return-type-runs-kept] [fixture:
member-lines/return-type-html-labels-false-runs-kept] [fixture:
member-lines/return-type-tabs-kept]

Attribute and annotation lines, in a body or after the `:` of a class name, keep
their contents as written, apart from the whitespace after a visibility mark
(see below). An annotation line keeps its runs of spaces and tabs too, apart
from one that mermaid.js reads as an HTML tag (see below):
`A : << inter   face >>` stays. In a body, `<< y  z >>` stays, since every
version that counts draws different text and geometry for `<<y z>>`. Collapsing
only a run of an annotation in a body, or of an annotation after the `:` of a
class name that mermaid.js draws as text (`A : << inter   face >>`), changes the
drawing in some of the versions that count: they draw the runs once the
annotation wraps, and the formatter does not know the width at which it wraps
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
That reason does not cover an annotation after the `:` that mermaid.js reads as
an HTML tag: one with an ASCII letter right after `<<` and without a `>` or a
quote in it. In `<inter   face>` the run stands between two parts of a tag, and
every version that counts draws the same with the run and without it. Each run
there is one space, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives between the
parts of a tag, which Prettier prints so in HTML: `A : <<inter   face>>` is
printed `A : <<inter face>>`. The text after a `>` is no part of the tag, and
the run in the quoted value of `A : <<b title='p  q'>>` is drawn in every
version that counts, so an annotation with a `>` or a quote keeps its runs like
one that is drawn as text.

[fixture: member-lines/colon-annotation-runs-collapsed] [fixture:
member-lines/colon-annotation-tabs-collapsed] [fixture:
member-lines/colon-annotation-tag-runs-collapsed] [fixture:
member-lines/colon-annotation-tag-end-or-quote-runs-kept]

[fixture: member-lines/runs-kept] [fixture:
member-lines/colon-annotation-spaced-font-size-40px-kept] [fixture:
member-lines/colon-annotation-spaced-tabs-font-size-40px-kept] [fixture:
member-lines/colon-annotation-spaced-mixed-font-size-40px-kept] [fixture:
member-lines/colon-annotation-spaced-runs-kept] [fixture:
member-lines/colon-annotation-spaced-font-size-28px-kept] [fixture:
member-lines/colon-annotation-spaced-tabs-kept] [fixture:
member-lines/colon-annotation-spaced-tabs-font-size-28px-kept] [fixture:
member-lines/colon-annotation-spaced-mixed-kept] [fixture:
member-lines/colon-annotation-spaced-mixed-font-size-28px-kept] [fixture:
member-lines/long-annotation-runs-kept] [fixture:
member-lines/annotation-runs-font-size-kept] [fixture:
member-lines/annotation-runs-html-labels-false-kept] [fixture:
member-lines/annotation-tabs-kept]

Methods preserve their name, parameter and return-type contents, including
generic spelling, classifier-related tails, and the runs between their words.

[fixture: member-lines/return-type-runs-kept]

The space before the comma in the parameters `a ,  b` stays, since every version
of mermaid.js that counts draws different parameter text and geometry for `a, b`
(see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: member-lines/runs-kept] [fixture: member-lines/percent-text-runs-kept]
[fixture: member-lines/trailing-whitespace-dropped] [fixture:
member-lines/directive-inside-kept] [corpus fixture: class/lex-member-percent]

mermaid.js divides each member into its parts by its text, and the whitespace
after a visibility mark is part of the name: `+ foo()` has the name ` foo`, with
a space, and `+foo()` the name `foo`.

[fixture: member-lines/runs-kept] [corpus fixture:
class/gram-member-visibility-whitespace-body-0184dca2]

A gap after the mark that starts with a tab depends on the kind of member. After
the mark of an attribute it stays one tab: a version that counts reads the tab
as part of the name, as it reads a space, and the others trim it, so `+\tint x`
is neither printed `+int x` nor `+ int x`, and some of the versions that count
draw it differently from `+ int x` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
After the mark of a method every version that counts ignores it, so `+\tm()` is
printed `+m()`, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
prints a mark that modifies the one thing beside it touching that thing, also in
a diagram whose settings set `flowchart.htmlLabels` to false (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A method without a name keeps one tab there, as in `+\t(a)`: mermaid.js reads
`+(a)` as a method with the name `+`, and some of the versions that count draw
it differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Another whitespace character than a space at the start of the gap, such as a
no-break space, is treated as a tab, but a gap that holds one after the mark of
an attribute with a name stays as written: a version that counts draws the
character, so that a tab in its place is drawn differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A gap that starts with a space is read as a space by all of them, and is printed
as one space whatever follows it: `+ \tint x` is printed `+ int x`, and the
figure was the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Where the frontmatter or directives of the diagram declare
[`white-space`](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
a gap that starts with a space stays as written after the mark of an attribute,
since one of the versions that count draws it differently from one space (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
and is printed as one space after the mark of a method, which every version that
counts draws the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)):
`+ \tint x` is not changed, and `+  m()` is printed `+ m()`. A diagram whose
settings
[set `flowchart.htmlLabels` to false](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
keeps the whole gap after the mark of an attribute as written, whether it starts
with a space or a tab: with `flowchart.htmlLabels: false`, some of the versions
that count draw its run (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: member-lines/visibility-tab-kept] [fixture:
member-lines/visibility-tab-method-without-a-name-kept] [test: visibility marks:
a no-break space before an attribute] [test: visibility marks: a tab and a
no-break space before an attribute] [test: visibility marks: a no-break space
before a method] [test: visibility marks: a no-break space before a method
without a name] [fixture: member-lines/html-labels-mark-run-attribute-kept]
[fixture: member-lines/html-labels-mixed-mark-gap-kept] [fixture:
member-lines/html-labels-comment-mark-gap-collapsed] [fixture:
member-lines/uppercase-html-labels-mark-gap-collapsed] [fixture:
member-lines/escaped-html-labels-mark-gap-kept] [fixture:
member-lines/html-labels-string-false-mark-gap-kept] [fixture:
member-lines/html-labels-top-level-mark-gap-collapsed] [fixture:
member-lines/white-space-theme-css-attribute-mark-gap-kept] [fixture:
member-lines/white-space-theme-css-method-mark-gap-collapsed]

An annotation line, `<< y z >>`, keeps the whitespace around its text in the Db.

[fixture: member-lines/runs-kept]

Input
([member-lines/runs-kept-input.mmd](../tests/fixtures/class/member-lines/runs-kept-input.mmd)):

```mmd
classDiagram
class A {
+ spaced  name
  +foo( a ,  b )   int$
<< y  z >>
}
A :  -  bar()
```

Output
([member-lines/runs-kept-output.mmd](../tests/fixtures/class/member-lines/runs-kept-output.mmd)):

```mmd
classDiagram
  class A {
    + spaced  name
    +foo(a ,  b) int$
    << y  z >>
  }
  A : - bar()
```

### Generic types

A generic type is kept as written, from its first `~` to its second: removing
the spaces around `T` in `List~ T ~` changes the drawing in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: generic-types/kept] [fixture: generic-types/class-with-body-kept]
[fixture: generic-types/in-member-and-note-kept] [fixture:
generic-types/directive-inside-kept] [fixture:
generic-types/whitespace-before-collapsed-inside-kept] [fixture:
generic-types/empty-kept]

The first `~` of a generic type touches the name before it, whatever whitespace
was written there, also where nothing stands between its two `~`: `class A ~T~`
is printed `class A~T~`, `A ~T~ --> B ~U~` is printed `A~T~ --> B~U~`, and
`class A ~~` is printed `class A~~`. The whitespace between the name and the `~`
is not in the Db. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives no space before the opening mark of type arguments for spaces and tabs, as
Prettier prints `Array <string>` as `Array<string>`.

[fixture: generic-types/touches-name] [fixture: generic-types/touches-name-tab]
[fixture: generic-types/whitespace-before-collapsed-inside-kept] [fixture:
generic-types/empty-touches-name] [fixture:
generic-types/tilde-in-name-touches-name] [test: U+2029 between a class name and
its generic type] [test: U+2028 between a class name and an empty generic type]

Input
([generic-types/kept-input.mmd](../tests/fixtures/class/generic-types/kept-input.mmd)):

```mmd
classDiagram
class Map~K, V~
class List~ T ~
Map~K, V~ --> List~ T ~
```

Output
([generic-types/kept-output.mmd](../tests/fixtures/class/generic-types/kept-output.mmd)):

```mmd
classDiagram
  class Map~K, V~
  class List~ T ~
  Map~K, V~ --> List~ T ~
```

### Comments

A comment on a line of its own stands at the level of the statements around it,
or of the member lines in a body, and its text is kept as written. The
whitespace at the start of the text of a comment and the runs of whitespace
inside it stay as written:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps them as
written, as Prettier prints `//    spaced   text` as written.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
comment line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block.

[fixture: comments/kept] [fixture: comments/before-header] [fixture:
comments/in-namespace] [fixture: comments/last-in-body] [fixture:
comments/text-kept] [fixture: member-bodies/comment-only-over-lines-kept]

A comment after a statement stays on its line. A comment that touches what
precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: comments/kept] [fixture: comments/whitespace-run-before-collapsed]
[fixture: comments/after-header-touching-kept] [fixture:
comments/after-last-statement-without-line-break]

A `%%` inside an attribute line is member text, so the spaces and tabs before it
keep their runs under [Member lines](#member-lines).

[fixture: comments/mark-run-one-space]

Input
([comments/kept-input.mmd](../tests/fixtures/class/comments/kept-input.mmd)):

```mmd
classDiagram
%% a comment line
class A
A --> B %% after a relation
A --> C%%touching
class B {
        %% in a body
+x
}
```

Output
([comments/kept-output.mmd](../tests/fixtures/class/comments/kept-output.mmd)):

```mmd
classDiagram
  %% a comment line
  class A
  A --> B %% after a relation
  A --> C %%touching
  class B {
    %% in a body
    +x
  }
```

mermaid.js reads the line breaks after a comment that follows a statement as
part of the comment, and the next line as part of the statement, unless a line
of only whitespace comes between them (the known divergence
`comment-takes-line-break`, see
[A line of only whitespace after a comment](./compatibility.md#a-line-of-only-whitespace-after-a-comment)).
Such a line is printed as a line of one space, where an empty line would let
mermaid.js read the next statement as part of the commented one. The space is at
the end of a line, so the example is written as strings, in which `\n` is a line
break: `"classDiagram\nA --> B %% c\n  \nA : +int age\n"` is printed as
`"classDiagram\n  A --> B %% c\n \n  A : +int age\n"` (the fixture
`whitespace-line-kept` is in the [folder](../tests/fixtures/class/comments)). It
is so also after the comment of the line that holds the header and a statement,
as in `classDiagram accDescr {} %% c`
(`comments/whitespace-line-after-header-comment-kept`). Replacing the line of
two spaces between `classDiagram accDescr {} %% c` and `class A` with an empty
line makes every version of mermaid.js that counts reject the input (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: comments/whitespace-line-kept] [fixture:
comments/whitespace-line-after-header-comment-kept] [fixture:
comments/whitespace-line-after-empty-line-kept] [fixture:
comments/whitespace-line-after-comment-line-kept] [fixture:
comments/whitespace-line-after-directive-line-kept] [fixture:
comments/whitespace-line-before-comment-line-kept] [fixture:
comments/whitespace-lines-run-kept-as-one] [fixture:
comments/whitespace-line-at-end-of-text-dropped] [fixture:
comments/empty-line-after-comment-kept]

A comment line or a directive line before the header stands at the first column,
which reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: comments/before-header] [fixture: directives/before-header]

### Directives

A directive on a line of its own stands at the level of the statements around
it. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a standalone
directive line inside a block one level deeper than the line that opens it, as
Prettier prints the lines inside a block. A directive on the line of a statement
is placed as in a flowchart: the gap is printed as without the directive, and
the directive has a space on each side where the gap has a space.

[fixture: directives/kept] [fixture: directives/before-header] [fixture:
directives/in-namespace] [fixture: directives/after-header-on-same-line]
[fixture: directives/whitespace-on-both-sides] [fixture:
directives/whitespace-before-collapsed-at-end] [fixture:
directives/touching-one-side] [fixture: directives/count-sensitive-unit]
[fixture: directives/after-braces-on-same-line] [fixture:
member-bodies/directive-only-over-lines-kept] [fixture:
arrow-spacing/directive-between-arrow-tokens]

Input
([directives/kept-input.mmd](../tests/fixtures/class/directives/kept-input.mmd)):

```mmd
classDiagram
%%{init: {}}%%
class A {
%%{init: {}}%%
+x
}
class Fo%%{init: {}}%%o
```

Output
([directives/kept-output.mmd](../tests/fixtures/class/directives/kept-output.mmd)):

```mmd
classDiagram
  %%{init: {}}%%
  class A {
    %%{init: {}}%%
    +x
  }
  class Fo%%{init: {}}%%o
```

A line of only `%%`, or one that starts with `%%{` without being a directive, is
accepted between statements, but a line of only whitespace after it is a unit of
its own, and the text is rejected (see [Comments](#comments)). A line of
directives after such a line, or after such a line and comment lines, which
mermaid.js removes, is not indented, so that it does not become one, and stays
as written. A line such as `%% %%{x}%%`, with a space after its `%%`, is a
comment line and not a line of only `%%`.

[fixture: directives/bare-marker] [fixture:
directives/bare-marker-then-comment-line] [fixture:
directives/bare-marker-then-comment-lines-and-directives] [fixture:
directives/bare-marker-several-directive-lines-unindented] [fixture:
directives/bare-marker-then-empty-line] [fixture:
directives/bare-marker-with-braces] [fixture:
directives/bare-marker-at-end-of-text] [fixture:
directives/after-comment-of-a-directive] [corpus fixture:
class/lex-bare-percent-line-between-statements]

A directive is not whitespace, so the line is no line of only whitespace for
mermaid.js as it stands; with the indentation, it would be. After a comment that
takes the line breaks after it, where a line of only whitespace ends what the
comment takes (see [Comments](#comments)), a line of directives written without
indentation stays without it, and one written with indentation takes that of the
statements, also at the end of the text: indentation added or removed would make
what the directives leave a line of only whitespace, or no longer one, and
indentation of another width keeps it one.

[fixture: directives/after-comment] [fixture:
directives/after-comment-indentation-aligned] [fixture:
directives/after-comment-at-end-of-text]

Input
([directives/bare-marker-input.mmd](../tests/fixtures/class/directives/bare-marker-input.mmd)):

```mmd
classDiagram
A
%%
%%{init: {}}%%
class C
```

Output
([directives/bare-marker-output.mmd](../tests/fixtures/class/directives/bare-marker-output.mmd)):

```mmd
classDiagram
  A
  %%
%%{init: {}}%%
  class C
```

Input
([directives/after-comment-input.mmd](../tests/fixtures/class/directives/after-comment-input.mmd)):

```mmd
classDiagram
A --> B %% c
%%{init: {}}%%
A : +int age
```

Output
([directives/after-comment-output.mmd](../tests/fixtures/class/directives/after-comment-output.mmd)):

```mmd
classDiagram
  A --> B %% c
%%{init: {}}%%
  A : +int age
```

A line that dropping a `;` would change the `;` that the line rule ignores in is
printed as written: a `;` after a directive that a word argument ends
(`%%{wrap foo;`) and an ignored `;` next to another `;` (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)).

[fixture: directives/semicolon-after-word-argument-directive-kept] [fixture:
directives/ignored-semicolon-next-to-another-kept]

A directive with a free-text argument that is not closed runs to the end of the
text, unless a U+2028 or U+2029 stops it first (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)),
and the `;` after it is part of it: the lines it joins are printed as written
where they open no block.

[fixture: directives/semicolon-after-unclosed-directive-kept] [fixture:
directives/semicolon-on-next-line-after-unclosed-directive-kept] [fixture:
directives/unclosed-free-text-takes-the-rest] [corpus fixture:
class/unclosed-directive-separator-whitespace-5cfdfca6]

A directive line before the header stands at the first column, which reads
better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: directives/before-header]

### Colors

A color in a style is printed in lower case, as the examples in the
documentation of mermaid.js write it and as the CSS formatter of Prettier prints
it: `style A fill:#F9F,stroke:#ABCDEF` is printed
`style A fill: #f9f, stroke: #abcdef`. The colors in the styles of the `style`
statement of a class diagram are printed so, and those of a `classDef` stay as
written: some of the versions that count have no `classDef` in a class diagram
and draw its words as the text of classes, so `#DEADBE` and `#deadbe` are drawn
as different texts (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
and
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
A color is a `#` and 3, 4, 6, or 8 hexadecimal digits that stand alone in the
value of a style; it is never shortened, and a text that is no color stays as
written (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).
Such a text is not lowercased, since its characters are characters of a text and
no spelling of a color (see [A spelling](./printed-form.md#3-a-spelling)). The
exception for hexadecimal colors changes only their case. A `#` that is no
color, such as the `#ABC` of `url(#ABC)`, which refers to an element, stays as
written: lowercasing its fragment changes the `fill` that the browser computes.

[corpus fixture: class/db-style-spaces]

In a `style`, a color keeps its case where a selector in the settings compares
by value an attribute that can hold it. In both a `style` and a `classDef`, the
whitespace inside parentheses stays as written where a selector compares the
value of an attribute that can hold that whitespace (see
[Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same)).

[fixture: colors/colors-kept-where-css-reads-fill] [fixture:
colors/function-padding-kept-where-css-reads-fill] [fixture:
colors/class-def-function-padding-kept-where-css-reads-style]

[fixture: colors/colors-in-lower-case] [fixture:
class/colors/class-def-capitals-kept] [fixture:
class/colors/color-directive-after-digits-kept] [fixture:
class/colors/color-directive-before-hash-kept] [fixture:
class/colors/color-directive-in-digits-kept] [fixture:
colors/words-that-are-not-colors-as-written] [fixture:
class/colors/color-directive-with-quote-kept] [fixture:
class/colors/color-directive-with-comment-closer-kept] [fixture:
class/colors/color-directive-in-comment-opener-kept] [fixture:
class/colors/color-directive-before-url-opener-kept] [fixture:
class/colors/color-directive-in-url-name-kept]

Input
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/class/colors/colors-in-lower-case-input.mmd)):

```mmd
classDiagram
class A
class B
A --> B
style A fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
classDef c fill:#DEADBE,stroke:#ABCDEF
cssClass "B" c
```

Output
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/class/colors/colors-in-lower-case-output.mmd)):

```mmd
classDiagram
  class A
  class B
  A --> B
  style A fill: #f9f, stroke: #abcdef,color: #c0ffee
  classDef c fill: #DEADBE, stroke: #ABCDEF
  cssClass "B" c
```

Input
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/class/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
classDiagram
class A
style A fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
classDef d fill:"#ABC",stroke:/* #ABC */ red
```

Output
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/class/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
classDiagram
  class A
  style A fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
  classDef d fill: "#ABC", stroke: /* #ABC */ red
```

### Quotes

The name of a class between backquotes is printed without them, as the examples
in the documentation of mermaid.js write it (178 times without backquotes and 4
times with them; the name of a namespace 11 times without; see
[The quotes of a text](./compatibility.md#the-quotes-of-a-text)):
`` class `Animal` `` is printed `class Animal`, and so is the name in a
relationship, a member, an annotation, a note, a `click` and a `link` statement,
and a namespace. mermaid.js reads both forms as the same name. A name is printed
without backquotes where it is a word of ASCII letters, digits, and `_` that is
none of `_blank`, `_parent`, `_self`, `_top`, `accDescr`, `accTitle`, `call`,
`callback`, `class`, `classDef`, `classDiagram`, `click`, `cssClass`, `href`,
`link`, `namespace`, `note`, `o`, and `style`, which the lexer reads as a unit
of its own where they stand as a name. A name of two words (`` `A B` ``) is the
two words joined without the space, so it keeps its backquotes, as does a name
with another character (`` `a-b` ``, `` `Animal Class!` ``, `` `é` ``) and a
name on a line that holds a `;`, such as ``note for `A` "a;b"``. A comment or a
directive beside a name does not keep its backquotes, since mermaid.js reads the
name the same there: `` `B` --> C %% note `` is printed `B --> C %% note`. A
comment that touches the name does not keep them either: ``A --> `B`%% note`` is
printed `A --> B %% note`. An unclosed directive that the name touches keeps
them, since without them the name would be part of its argument. Backquotes in
the text of a member are characters of that text and stay, as in ``+x(`B`)``.

[fixture: quotes/name-before-a-body-with-a-comment-mark-unquoted] [fixture:
quotes/name-in-a-body-line-with-a-comment-mark-as-written] [fixture:
quotes/name-before-a-comment-on-its-line-unquoted] [fixture:
quotes/names-beside-comments-unquoted] [fixture:
quotes/names-beside-empty-comments-unquoted] [fixture:
quotes/names-beside-directives-unquoted] [fixture:
quotes/names-touching-unclosed-directives-kept] [fixture:
quotes/names-beside-unclosed-directives-unquoted]

A line here is a written one, cut where the printer starts another line. The
printer keeps the statements of a written line together where it holds a `;` of
its own, an empty description block, or a member that starts with `%%` after its
`{`, and such a line is judged whole: ``namespace N[";"] { class `A` }`` keeps
the backquotes of `A`. On another line, a name after the `{` of a body is judged
from that `{`, and a name after directives that go on a line of their own (see
[Directives between two statements](./compatibility.md#directives-between-two-statements))
from its own line: ``namespace `A` { %%{init: {"x": ";"}}%% class `B` }`` is
printed with `%%{init: {"x": ";"}}%%` and `class B` on two lines inside the
namespace. A name before a `{` is judged up to that `{`:
``class `A` { %%{init: {"x": ";"}}%% }`` is printed
`class A { %%{init: {"x": ";"}}%% }`. The directives between a name inside a
body and the `}` of that body are printed on a line of their own, so a `;` in
them does not keep the backquotes of that name.

[fixture: quotes/name-before-a-body-with-a-member-of-a-comment-mark-unquoted]
[fixture: quotes/name-after-a-namespace-brace-and-a-directive] [fixture:
quotes/name-before-a-body-with-only-a-directive] [fixture:
quotes/name-before-a-type-argument-brace-unquoted] [fixture:
quotes/name-before-a-namespace-brace-with-a-directive] [fixture:
quotes/name-after-a-namespace-brace-with-a-semicolon-kept] [fixture:
quotes/name-after-an-empty-description-block-and-a-directive-kept] [fixture:
quotes/name-before-a-namespace-brace-on-a-kept-line-kept] [test: a no-break
space between a directive and the closing of a namespace]

A name that ends with `direction` or starts with `TB`, `BT`, `RL`, or `LR` keeps
its backquotes too, since the lexer reads `direction`, white space (a line break
too), and the name of a direction as one line, which a name without backquotes
would join with the line before or after it: ``A --> `direction` `` followed by
a line `TB --> C` keeps its backquotes.

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]
[fixture: quotes/names-next-to-a-direction-line] [fixture:
quotes/names-beside-comments-and-directives-unquoted] [test: U+2028 and a
comment after a name in backquotes] [test: U+2028, a directive, and a comment
after a name in backquotes] [test: U+2028, a directive, and a body with a
comment after a name in backquotes]

A name keeps its backquotes too where the `accDescr` of an empty description
block or the `href` of a click statement touches it, since without them the word
would be part of the name, which mermaid.js rejects. The printer adds no space
between them: ``A --> `B`accDescr{}`` is printed ``A --> `B`accDescr {}``.

[fixture: quotes/names-that-a-word-touches-kept] [test: U+2028 between a name in
backquotes and an empty description block]

A backquote may open in the middle of a word, as in ``c`lass` ``. The ASCII
letters, digits, and `_` that touch it make one word with the name, and the name
keeps its backquotes also where mermaid.js would not read that word as a name
without them:

- `_blank`, `_parent`, `_self`, `_top`, `callback`, `click`, `cssClass`, `href`,
  `link`, and `note`: everywhere.
- `class`: except right after `class` or `namespace`.
- `namespace`: except right after `class`.
- `classDef`, `classDiagram`, and `style`: except right after `class` or
  `namespace` and in the body of a namespace.
- `accTitle` and `accDescr` before a `:`, and `call` where no `~` touches the
  printed name, with the same exceptions as `style`. The printer puts no space
  before the first `~` of a generic type.
- Outside the body of a namespace, a word that ends with `direction` where the
  next text starts with `TB`, `BT`, `RL`, or `LR` as written, and a word that
  starts with one of these where the printed text before it ends with
  `direction`, since the two are then read as one direction line. A `direction`
  makes no such line where the text that it is a part of starts before it and
  the printed text holds a U+2028, a U+2029, or a line break between the two.
  That text starts at `accTitle`, at `accDescr`, at `class`, at the start of a
  direction line, at the `%%` of a comment after a statement, at the `:` of a
  label or a member, and at the last `:` before `direction` in a `style` or a
  `classDef`. Any other `direction`, such as a name in a relation or a word of a
  style with no `:` before it, starts a text of its own and makes the line.
  ``A --> direc`tion` `` followed by a line ``T`B` --> C`` is printed
  `A --> direction` and ``T`B` --> C``, and followed by ``TB`x` --> C`` it is
  printed ``A --> direc`tion` `` and `TBx --> C`.

So ``A --> c`lass` `` stays, as does ``A --> dir`ection` `` followed by a line
`TB --> C`, while ``class c`lass` `` is printed `class class` and
``A --> a`ccDescr` `` is printed `A --> accDescr`.

[fixture: quotes/names-that-complete-a-reserved-word-kept] [fixture:
quotes/names-that-complete-a-word-read-as-a-name] [test: U+2028 between a partly
backquoted class name and the `:` of its label] [test: U+2029 between
`direction` and a partly backquoted class name] [test: U+2028 before `direction`
in a label before a partly backquoted class name] [test: U+2029 before
`direction` in a title before a partly backquoted class name] [test: U+2028
before `direction` in a description before a partly backquoted class name]
[test: U+2028 between a label's `:` and `direction` before a partly backquoted
class name] [test: U+2028 before `direction` in a member before a partly
backquoted class name] [test: U+2028 and a directive before `direction` in a
label before a partly backquoted class name] [test: U+2028 and a directive after
a label's `:` before `direction` before a partly backquoted class name] [test:
U+2028 in a member on the line before `direction` before a partly backquoted
class name] [test: U+2028 in a title that a line break after a directive starts
before a partly backquoted class name] [test: U+2029 on the line of a
description that a line break after a directive starts before a partly
backquoted class name] [test: U+2028 before `direction` in a `style` value
before a partly backquoted class name] [test: U+2028 before `direction` in a
`classDef` value before a partly backquoted class name] [test: U+2028 before
`direction` in a member with a visibility before a partly backquoted class name]
[test: U+2029 before `direction` in a member after a method before a partly
backquoted class name] [test: U+2028 after a label's `:` on a line that holds
`;` before a partly backquoted class name] [test: U+2028 before `direction` on a
direction line before a partly backquoted class name] [test: U+2028 and a
directive after a title's `:` before `direction` on the next line before a
partly backquoted class name] [test: U+2028 before a `direction` that is a word
of a `style` with no `:` before a partly backquoted class name] [test: U+2028
and a line break that is joined on a direction line before a partly backquoted
class name] [test: U+2028 before a line break that stays on a direction line
before a partly backquoted class name] [test: U+2028 in a title before a `:`
that directives part from it before a partly backquoted class name] [test:
U+2028 between `accTitle` and its `:` before a partly backquoted class name]
[test: U+2028 before `direction` in a `class` statement before a partly
backquoted class name] [test: U+2028 and a directive before `direction` in a
`class` statement before a partly backquoted class name] [test: U+2028 that is
printed as a space after `class` before a partly backquoted class name] [test:
U+2028 before `direction` in a comment after a statement before a partly
backquoted class name] [test: U+2029 before `direction` in a comment after a
statement before a partly backquoted class name] [test: U+2028 before the last
`:` of a `style` value before a partly backquoted class name] [fixture:
quotes/name-after-a-direction-in-a-class-statement-kept] [fixture:
quotes/name-after-a-direction-in-a-comment-kept] [fixture:
quotes/name-after-a-direction-line-break-that-stays-unquoted] [fixture:
quotes/name-after-a-direction-line-break-that-stays-before-a-directive-unquoted]

The printer adds no quotes. Where the grammar needs a string, mermaid.js rejects
the text without quotes: `class A["Label"]` is read and `class A[Label]` is
rejected, and so are `note for B Text` and a cardinality without quotes
(`A 1 --> * B`), so a string there is no choice.

[fixture: quotes/strings-as-written]

Input
([quotes/names-without-quotes-input.mmd](../tests/fixtures/class/quotes/names-without-quotes-input.mmd)):

```mmd
classDiagram
class `Animal`
class `Duck` {
+swim()
}
class `Zebra`~T~
class `Fish`:::css
`Animal` <|-- `Duck`
`Animal` "1" --> "*" `Zebra` : eats
`Animal` : +name
<<interface>> `Animal`
note for `Animal` "text"
click `Animal` call f()
link `Animal` "https://example.com"
namespace `Zoo` {
class Cat
}
```

Output
([quotes/names-without-quotes-output.mmd](../tests/fixtures/class/quotes/names-without-quotes-output.mmd)):

```mmd
classDiagram
  class Animal
  class Duck {
    +swim()
  }
  class Zebra~T~
  class Fish:::css
  Animal <|-- Duck
  Animal "1" --> "*" Zebra : eats
  Animal : +name
  <<interface>> Animal
  note for Animal "text"
  click Animal call f()
  link Animal "https://example.com"
  namespace Zoo {
    class Cat
  }
```

Input
([quotes/strings-as-written-input.mmd](../tests/fixtures/class/quotes/strings-as-written-input.mmd)):

```mmd
classDiagram
class A["Label"]
class B
note for B "Text"
A "1" --> "*" B
```

Output
([quotes/strings-as-written-output.mmd](../tests/fixtures/class/quotes/strings-as-written-output.mmd)):

```mmd
classDiagram
  class A["Label"]
  class B
  note for B "Text"
  A "1" --> "*" B
```

### Frontmatter YAML

As in a flowchart: the YAML between the `---` lines is formatted with Prettier's
YAML formatter where that is safe (see
[Frontmatter YAML](./flowchart.md#frontmatter-yaml)).

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/indented-delimiters] [fixture:
frontmatter-yaml/delimiter-line-kept] [fixture:
frontmatter-yaml/closing-delimiter-whitespace] [fixture:
frontmatter-yaml/html-tag-kept] [fixture:
frontmatter-yaml/less-than-before-other-formatted] [fixture:
frontmatter-yaml/comment-after-frontmatter-before-header]

Input
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/class/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
classDiagram
class A
```

Output
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/class/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
classDiagram
  class A
```

### Multi-line values

As in [flowchart's top-level descriptions](./flowchart.md#multi-line-values),
align the lines of an `accDescr { ... }` body one step inside the line that
holds the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
this level: mermaid.js reads these lines without their indentation, so they are
lines inside a block, one level deeper than the line that opens it. A separate
`}` stands at the level of the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth when
the statement stands on a line of its own: it puts the closing line at the level
of the opening line, as Prettier prints the closing line of a block. A block
that holds only comments and directives can stand on the header line
(`classDiagram accDescr {`): its lines are printed one level inside that line
and its `}` at the level of the header, as rule 1 gives for any block. Mermaid
discards this indentation from the description. A string, a backquoted name, and
a generic type written over several lines are kept as written. Line feeds inside
a note string stay as written because joining the lines changes the drawing;
indentation inside a backquoted class name stays as written, since the name, its
line breaks and indentation included, identifies the class: two classes whose
names differ only there are drawn as two classes, in every version that counts
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[corpus fixture: class/lex-string-multi-line]

[corpus fixture: class/db-acc-descr-block-collapse]

[fixture: multi-line-values/kept] [fixture:
multi-line-values/block-on-header-line-directive-indented] [fixture:
multi-line-values/block-directive-line-with-closer-on-header-line] [fixture:
multi-line-values/block-on-header-line-comment-indented] [fixture:
multi-line-values/block-on-header-line-after-directive-over-lines] [fixture:
multi-line-values/block-text-on-opening-line-spaced] [fixture:
multi-line-values/block-comment-line-kept] [fixture:
multi-line-values/block-empty-line-kept] [fixture:
multi-line-values/backquoted-name-kept] [fixture:
multi-line-values/label-string-kept] [fixture:
multi-line-values/generic-in-relation-kept]

Blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).

[fixture: multi-line-values/block-text-on-one-line-padded]

Input
([multi-line-values/kept-input.mmd](../tests/fixtures/class/multi-line-values/kept-input.mmd)):

```mmd
classDiagram
accDescr {
  one
    two
      }
note "line one
  line two"
class A~T,
  U~
```

Output
([multi-line-values/kept-output.mmd](../tests/fixtures/class/multi-line-values/kept-output.mmd)):

```mmd
classDiagram
  accDescr {
    one
    two
  }
  note "line one
  line two"
  class A~T,
  U~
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

[test: accessibility blocks: class runs before an ignored semicolon that text
follows] [test: accessibility blocks: class runs before an ignored semicolon in
a text of two lines] [test: accessibility blocks: class runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: class
no-break space on the line of the brace before a directive line] [test:
accessibility blocks: class no-break space before a comment line stays] [test:
accessibility blocks: class no-break space before a directive line after text
stays] [test: accessibility blocks: class no-break space in a block printed with
the colon is left out] [test: accessibility blocks: class no-break space on the
line of the brace before a comment line] [fixture:
multi-line-values/block-run-before-ignored-semicolon] [fixture:
multi-line-values/block-trailing-whitespace] [fixture:
multi-line-values/block-trailing-tab] [fixture:
multi-line-values/block-trailing-before-comment-line] [fixture:
multi-line-values/block-trailing-before-directive-line] [fixture:
multi-line-values/block-trailing-before-closed-directive] [fixture:
multi-line-values/block-trailing-semicolon] [fixture:
multi-line-values/block-trailing-text-on-brace-line] [test: accessibility
blocks: class no-break-space-at-line-ends] [test: accessibility blocks: class
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
class line-separator-after-the-opening-brace] [test: accessibility blocks: class
whitespace-before-line-separators-kept] [test: accessibility blocks: class
whitespace-at-the-end-of-the-text] [test: accessibility blocks: class
ignored-semicolon-on-the-brace-line-then-U+2028-kept] [test: accessibility
blocks: class ignored-semicolon-after-another-on-the-brace-line-kept] [test:
accessibility blocks: class
ignored-semicolon-after-another-with-the-brace-on-its-own-line] [test:
accessibility blocks: class U+2029-after-an-ignored-semicolon-before-the-brace]
[test: accessibility blocks: class
directive-after-an-ignored-semicolon-with-no-text-on-the-brace-line-converted]
[test: accessibility blocks: class
directive-after-an-ignored-semicolon-with-text-on-the-brace-line] [test:
accessibility blocks: class line joined by a comment line keeps its spaces]
[test: accessibility blocks: class line joined by a comment line before the
brace]

A `{` that stands on a line of its own, after the `accDescr` line, a comment, or
a directive, stands one level deeper than the statement. The lines between the
braces stand one level deeper than the `{`, and the closing `}` stands at the
level of the `{`. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives this, as Prettier prints the closing line of a block at the level of the
line that opens it.

[fixture: multi-line-values/brace-on-a-later-line] [fixture:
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

A line-ending `;` of a `classDef` or `style` statement is dropped when the
[line rule of mermaid.js](../../spec/docs/common.md#style-and-classdef-lines)
ignores it: no whitespace lies between the `:` and the later `#`.
[Flowchart](./flowchart.md#semicolons) and [swimlane](./flowchart.md#semicolons)
diagrams drop this statement terminator too;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
this form. Removing this terminator leaves the Db unchanged, also with several
styles.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Whitespace immediately before a dropped `;` is dropped with it.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives no space or tab
before a statement-ending `;`, as Prettier prints `a ;` as `a;`.

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

The line then formats as a line without that `;`, including its usual style
spacing.

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

Blank lines and comment lines keep their usual layout around the statement.

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

Member semicolons stay: they are outside style statements.

[fixture: semicolons-at-the-end-of-a-style-statement/member-semicolons-kept]

A statement that follows an empty description block on its line is no exception:
mermaid.js reads no token for the block (see
[Empty description blocks](#empty-description-blocks)), so the line rule ignores
the `;` of `accDescr {} style A fill:#f00;` as it does on a line of its own, and
the `;` is dropped. Kept, it would stand after a `fill: #f00` that the line rule
no longer matches, and mermaid.js would read it as a character of the value or
reject it.

[fixture:
semicolons-at-the-end-of-a-style-statement/style-after-empty-block-terminator-dropped]
[fixture:
semicolons-at-the-end-of-a-style-statement/classdef-after-empty-block-terminator-dropped]
[fixture:
semicolons-at-the-end-of-a-style-statement/style-after-empty-block-tab-before-terminator-dropped]
[fixture:
semicolons-at-the-end-of-a-style-statement/style-after-empty-block-directive-before-terminator]
[fixture:
semicolons-at-the-end-of-a-style-statement/style-after-member-and-two-empty-blocks-terminator-dropped]

Where the only `;` of a line stands before a directive, it is dropped and the
directive stays: mermaid.js reads the line without that `;`. A directive that
touches the `;` then ends the line after the style, and takes one space before
it, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says: `fill:#f00;%%{x}%%` is printed `fill: #f00 %%{x}%%`.

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]
[fixture:
semicolons-at-the-end-of-a-style-statement/style-after-empty-block-directive-after-terminator-dropped]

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
end of the text, the value that the statement ends with (a title or a
description) ends at the directive, without the `;`. The text without the `;` is
drawn differently, in every version that counts, in these forms (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)):

- `style A fill:#f00 %%{wrap foo;` and `classDef c fill:#f00 %%{wrap foo;`, each
  before a line that holds a statement, and `classDef e fill:#f00 %%{wrap foo;`
  after `cssClass "A" e`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]

- `style A fill:red %%{wrap;` and `style A fill:#f00 %%{wrap;`, each before the
  line `class B`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-line-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-hex-before-line-kept]

- `classDef c fill:red %%{wrap;` before the lines `class B` and `class C`, and
  `classDef c fill:red %%{wrap;` before the line `class B` after
  `cssClass "A" c`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-lines-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-attached-class-def-before-line-kept]

- `accTitle: t %%{wrap foo;` and `accDescr: t %%{wrap foo;`, each at the end of
  the text: with the `;`, the title or the description is `t ;`, and without it
  `t`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-title-at-end-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-description-at-end-kept]

- `accTitle: t%%{wrap foo;` and `accDescr: t%%{wrap foo;`, with no whitespace
  before the directive, each at the end of the text: with the `;`, the title or
  the description is `t;`, and without it `t`.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-title-at-end-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-description-at-end-kept]

In some of the versions that count, the text without the `;` is drawn
differently, in this form:

- `classDef c fill:red %%{wrap;` and `classDef c fill:#f00 %%{wrap;`, each
  before the line `class B`, where no `cssClass` gave a node the class before,
  in 10.9.8.

  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-line-kept]
  [fixture:
  semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-hex-before-line-kept]

The `;` after a directive that is not closed is printed as written in these
forms too, where the directive takes the same text with the `;` and without it:
`style A fill:#f00 %%{wrap foo;` and `classDef c fill:#f00 %%{wrap;` at the end
of the text.

[fixture:
semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

A `;` that the line rule ignores and that ends the statement right before the
U+2028 or U+2029 is dropped where no comment line follows the character (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)); any other `;`
there is printed as written.

[test: style semicolons: class before U+2028] [test: style semicolons: class
before U+2029]

A closed directive between the statement and an ignored terminator is kept while
the `;` is dropped.

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

Output
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/class/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
classDiagram
  class A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### Multi-line statements

An ordinary statement written over several lines is printed on one line. In a
class diagram, a line break ends a statement except after `direction`, where the
value may be on the next line, and after the `:` of `accTitle` and `accDescr`,
where the text may be: so `direction`, a line break, and `LR` is printed as
`direction LR`. The colon after `accTitle` or `accDescr` gives a key its value,
so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space
after it for spaces, tabs, and line breaks, joining an ordinary next-line value
onto the line of the colon. The next-line value of `direction`, a keyword before
the value it takes, is joined onto the line of the keyword too, save where one
line would give another direction, let the statement take a later line, split
its direction line, or make a direction line that the formatter would write
otherwise, as said below. Rules 1 to 3 give that line break no form, and
[the statement reads better on one line](./printed-form.md#4-where-none-of-these-rules-gives-a-form).

[fixture: multi-line-statements/joined] [fixture:
multi-line-statements/acc-descr-joined] [fixture:
multi-line-statements/empty-line-inside-joined] [corpus fixture:
class/lex-direction-line-value-next-line]

A line of `direction` that ends with a `;` that the line rule ignores, as
`style:#a direction;` does, is joined with one space before the value where no
directive stands between `direction` and the value and the line rule ignores the
same `;` in the joined line: mermaid.js reads `direction;LR` without that `;` as
`directionLR`, which is no direction line.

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
multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-directive-that-starts-its-line-kept]
[fixture:
multi-line-statements/direction-value-after-an-ignored-semicolon-and-a-directive-kept]
[fixture:
multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-comment-line-kept]
[fixture:
multi-line-statements/direction-value-before-another-direction-after-a-directive-and-an-ignored-semicolon-kept]
[test: U+2028 in the indentation of the value after a directive and an ignored
`;`, in a class diagram] [test: U+2029 in the indentation of the value after a
directive and an ignored `;`, in a class diagram] [test: U+00A0 in the
indentation of the value after a directive and an ignored `;`, in a class
diagram] [test: U+00A0 before the line break after a directive and an ignored
`;` of a direction line, in a class diagram] [test: U+2028 before the line break
after a directive and an ignored `;` of a direction line, in a class diagram]
[test: U+2029 before the line break after a directive and an ignored `;` of a
direction line, in a class diagram]

The line breaks between `direction` and the value stay where one line would give
another direction: where the text from the value up to the next U+2028, U+2029,
or line break holds `direction` and then a value that mermaid.js tries before
the value of the line, also where the whitespace between the two holds a line
break, a U+2028, or a U+2029. Directives and a `;` that the line rule ignores
are left out. mermaid.js tries `TB`, `BT`, `RL`, and `LR` in this order, in
upper case only, and the last direction statement of the diagram gives the
direction, so only that statement keeps its line breaks for this. A statement
that starts with `%%` counts as any other here. The lines that stay take the
usual continuation indentation, without spaces or tabs at their ends. So
`direction`, a line break, and `LR direction TB` is printed on two lines, since
`direction LR direction TB` gives the direction `TB`, while `TB direction LR` on
the later line is joined.

[fixture: direction-lines/value-after-a-directive-before-an-earlier-value-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-later-joined]
[fixture: multi-line-statements/direction-value-before-the-same-value-joined]
[fixture:
direction-lines/value-after-a-directive-before-an-earlier-value-that-a-direction-follows-joined]
[fixture:
multi-line-statements/direction-value-before-a-lower-case-value-joined]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-on-a-later-line-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-after-an-empty-line-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-with-a-directive-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-with-a-directive-in-the-keyword-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-with-a-comment-line-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-with-a-semicolon-kept]
[fixture:
multi-line-statements/direction-value-before-one-tried-first-with-text-before-kept]
[fixture:
multi-line-statements/direction-value-before-a-later-direction-statement-joined]
[fixture:
multi-line-statements/direction-value-of-the-last-direction-statement-kept]
[fixture:
multi-line-statements/direction-value-before-a-percent-direction-statement-with-its-value-joined]
[fixture:
multi-line-statements/percent-direction-value-before-one-tried-first-kept]
[test: U+2028 past a `direction` with a value that is tried first on the line of
the value, in a class diagram] [test: U+2029 past a `direction` with a value
that is tried first on the line of the value, in a class diagram] [test: U+2028
after the value on a later line, before a `direction` with a value that is tried
first, in a class diagram] [fixture:
multi-line-statements/direction-value-before-a-split-one-tried-first-kept]

The line breaks between `direction` and the value also stay where one line would
let a `direction` on the line of the value take a later line: where only
whitespace and comment lines stand between that `direction` and a value on a
later line that is the value of the statement or one that mermaid.js tries
before it, and no U+2028 or U+2029 stands between the value of the statement and
that `direction`. Directives and a `;` that the line rule ignores are left out.
On one line, mermaid.js would read the value on the later line as the direction,
together with the rest of its line, so what that line states would be lost or
the direction would change. This holds for every direction statement, also one
that is not the last. So `direction`, a line break, `LR direction`, a line
break, and `LR --> C` keeps its line breaks, while `TB direction` in the place
of `LR direction` is joined, since mermaid.js tries `TB` first.

[fixture:
multi-line-statements/direction-value-before-a-later-line-with-the-same-value-kept]
[fixture:
multi-line-statements/direction-value-before-a-later-line-with-one-tried-first-that-a-direction-follows-kept]
[fixture:
multi-line-statements/direction-value-before-a-later-line-with-one-tried-later-joined]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-an-empty-line-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-a-comment-line-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-a-directive-line-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-an-ignored-semicolon-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-a-direction-that-an-ignored-semicolon-splits-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-a-direction-that-a-directive-splits-kept]
[fixture:
multi-line-statements/direction-value-before-a-later-line-with-a-lower-case-value-joined]
[fixture:
multi-line-statements/direction-value-before-text-and-a-later-line-with-the-same-value-joined]
[fixture:
multi-line-statements/direction-value-before-a-direction-at-the-end-of-the-text-joined]
[fixture:
multi-line-statements/direction-value-before-a-later-line-with-the-same-value-in-a-percent-statement-kept]
[test: U+2028 past the `direction` that ends the line of the value, before a
later line with that value, in a class diagram] [test: U+2029 past the
`direction` that ends the line of the value, before a later line with that
value, in a class diagram] [test: U+2028 before the `direction` that ends the
line of the value, before a later line with that value, in a class diagram]
[test: U+2029 before the `direction` that ends the line of the value, before a
later line with that value, in a class diagram]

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
`direction` or its value has a directive inside it, as in
`LR direc%%{x}%%tion LR`. The formatter reads such a word on a direction line as
a syntax error, so the formatted text could not be formatted again. This holds
for every direction statement.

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
keeps them as well, since a class diagram prints that gap as ` %%{x}%%`, with no
space before the value, while `LR direction %%{x}%%LR` is joined.

[fixture:
multi-line-statements/direction-value-before-a-direction-with-two-spaces-joined]
[fixture:
multi-line-statements/direction-value-after-a-directive-before-two-spaces-before-a-later-direction-joined]
[test: class: U+2028 between the later `direction` and its value keeps the line
break] [test: class: a no-break space between the later `direction` and its
value keeps the line break]

A line break next to a comment or a directive stays, except a line break after a
directive that ends a line, where no direction line keeps it (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)),
while structural continuations and intervening trivia stand one level deeper.
After a directive that is not closed, the line breaks and the indentation that
it takes are printed as written instead (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).

[fixture: multi-line-statements/unclosed-directive-line-break-kept] [fixture:
multi-line-statements/breaks-decided-one-by-one]

Joining lines leaves the whitespace inside a value as it is, except for a run of
spaces and tabs in the text of `accDescr`, which is printed as one space where
no directive stands in the text (see [Labels](#labels)). A run inside the text
of `accTitle` or of a note stays, including the two spaces of a note
(`note "a %%{init: {}}%% b"` has the text `a`, two spaces, and `b`). The line
that stays ends without spaces and tabs; joining regions keep the whole
statement as written, apart from the part of a block's opening line up to its
`{` where
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
formats it. No `;` separates statements in a class diagram, and the first line
of a statement other than a direction statement holds only its keyword, so
joining its lines cannot change which `;` the line rule ignores: a `;` does not
keep them from being joined. The first line of a direction statement can hold a
`;` before its end, as said above, so its line break stays where one line would
change which `;` the line rule ignores: `style:#a direction;`, a line break, and
`LR style:#b x;%%{x}%%` stays on two lines. The colon after `accTitle` or
`accDescr` gives a key its value, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) joins an ordinary
next-line value with one space after that colon. A `;` inside the value remains
part of it.

[test: class: a block opening before a comment region] [fixture:
multi-line-statements/comment-line-after-direction-trimmed] [fixture:
multi-line-statements/semicolon-value-joined] [fixture:
multi-line-statements/direction-value-where-one-line-changes-the-ignored-semicolon-kept]
[fixture: multi-line-statements/comment-inside-kept] [fixture:
multi-line-statements/directive-inside-kept] [fixture:
multi-line-statements/comment-inside-title-kept] [corpus fixture:
class/lex-directive-in-string-spaces]

A statement with a comment line after U+2028 or U+2029 inside it is a joining
region: mermaid.js removes the comment line and reads the text on both sides as
one line (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)),
so the statement is kept as written, with the spacing of its parts and the
indentation of its later lines, apart from the part of a block's opening line
that the section linked here formats. With a line break in place of the
character, every version that counts reads `class A`, U+2028, a comment line,
and `B` as the class `A` instead of `AB`, and rejects a relation whose label
stands on the next line (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
With a space in place of the U+2029 in `A --> B`, U+2029, `%% keep`, a line
break, and `: x`, every version that counts draws the same, but the comment
after the relation then takes the line break (the known divergence
`comment-takes-line-break`, see
[A line of only whitespace after a comment](./compatibility.md#a-line-of-only-whitespace-after-a-comment)),
which the parser does not read, so the formatter prints no such form.

[test: class: ls-comment-in-class-statement] [test: class:
ps-comment-in-relation-statement] [test: class: a space in place of the U+2029
before a comment after a relation, then a label line]

Input
([multi-line-statements/joined-input.mmd](../tests/fixtures/class/multi-line-statements/joined-input.mmd)):

```mmd
classDiagram
accTitle:
A title
direction
LR
```

Output
([multi-line-statements/joined-output.mmd](../tests/fixtures/class/multi-line-statements/joined-output.mmd)):

```mmd
classDiagram
  accTitle: A title
  direction LR
```

Input
([multi-line-statements/comment-inside-kept-input.mmd](../tests/fixtures/class/multi-line-statements/comment-inside-kept-input.mmd)):

```mmd
classDiagram
direction
%% c
LR
```

Output
([multi-line-statements/comment-inside-kept-output.mmd](../tests/fixtures/class/multi-line-statements/comment-inside-kept-output.mmd)):

```mmd
classDiagram
  direction
    %% c
    LR
```

Next-line `accTitle:` and `accDescr:` values keep their line break because
joining them changes the accessible text in every version that counts when it
exposes the greedy direction-line rule: lowercase `direction` followed by
whitespace and uppercase TB, BT, LR or RL, even within longer text (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Continuation values use the previous multiline layout, one level deeper than the
keyword, so the accessibility value is not consumed as a direction statement.
[Rule 4](./printed-form.md#4-where-none-of-these-rules-gives-a-form) gives the
reason for that column. A directive before the `:` changes none of this.

[fixture: multi-line-statements/title-next-direction-tb] [fixture:
class/multi-line-statements/direction-directive-in-value-kept] [fixture:
class/multi-line-statements/title-next-direction-directive-in-value] [fixture:
multi-line-statements/title-next-direction-directive-before-colon] [fixture:
multi-line-statements/description-next-direction-directive-before-colon]
[fixture: multi-line-statements/title-next-direction-bt] [fixture:
multi-line-statements/title-next-direction-lr] [fixture:
multi-line-statements/title-next-direction-rl] [fixture:
multi-line-statements/description-next-direction-tb] [fixture:
multi-line-statements/description-next-direction-bt] [fixture:
multi-line-statements/description-next-direction-lr] [fixture:
multi-line-statements/description-next-direction-rl] [fixture:
multi-line-statements/direction-value-with-prefix]

TD and other letter cases are not that direction rule, so their ordinary
next-line values still join.

[fixture: multi-line-statements/title-next-direction-td] [fixture:
multi-line-statements/description-next-direction-td] [fixture:
multi-line-statements/lower-case-direction-value]

The protected continuation uses the configured step at `tabWidth: 0` and
`useTabs`; CR normalizes before this same decision.

[fixture: multi-line-statements/direction-value-zero-width] [fixture:
multi-line-statements/direction-value-tabs] [test: accessibility revisions:
class direction-value-cr]

Input (escaped): `"classDiagram\nclass A11y\naccTitle:\n direction LR"`.

Output
([multi-line-statements/title-next-direction-lr-output.mmd](../tests/fixtures/class/multi-line-statements/title-next-direction-lr-output.mmd)):

```mmd
classDiagram
  class A11y
  accTitle:
    direction LR
```

### Direction lines

A line with `direction` and a value is a direction line wherever the statement
context reads it (the first rule of that context, tried at the start of every
line): in a body, `direction LR` is a member line, and in a namespace body it is
rejected. mermaid.js does not read the text before `direction` and after the
value. A run of spaces and tabs inside that text is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
and the whitespace between it and `direction`, and between `direction` and the
value, becomes one space, following
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)'s one space for
spaces and tabs on each side of a keyword between two things and between a
keyword and what it takes, and text that touches the value keeps touching it.

[fixture: direction-lines/text-kept] [fixture:
direction-lines/text-after-value-separated] [fixture:
direction-lines/text-before-touching-kept] [fixture:
direction-lines/text-before-collapsed] [fixture: direction-lines/in-namespace]
[fixture: direction-lines/values-and-tabs] [fixture:
direction-lines/directive-around-value] [fixture:
direction-lines/comment-mark-after-value-kept] [corpus fixture:
class/lex-direction-in-namespace] [corpus fixture:
class/lex-direction-in-member-body]

No line of the body of a namespace is a direction line, so a U+2028 or U+2029
there is printed as in any other line.

The statements of a namespace and the members of a class go to lines of their
own after the `{`. A direction line that goes to such a line does not keep a
U+2028 or U+2029 before the `{`. One that stays on the line of the `{` counts as
on any other line (see [Line separators](./sequence.md#line-separators)). The
first line of `namespace`, U+2028, and `N { class A["x direction LR"] }` is
printed `namespace N {`, and in `class`, U+2028, and `A["x direction LR"] {` the
U+2028 stays.

[test: U+2028 before the bracket of a class label with a direction in a
namespace body] [test: U+2028 before the bracket of a class label with a
direction in a namespace body on one line] [test: U+2028 before the string of a
note with a direction in a namespace body] [test: U+2028 before the label of a
namespace with a direction in a namespace body] [test: U+2028 before the name of
a namespace on a line that a semicolon keeps together with a direction] [test:
U+2028 before the name of a namespace whose line holds a direction in its body]
[test: U+2028 before the name of a labeled namespace whose line holds a
direction in its body] [test: U+2028 before the name of a class whose line holds
a direction in its members] [test: U+2028 before the name of a nested namespace
whose line holds a direction in its body] [test: U+2028 before the bracket of a
class label whose line holds a direction in its members] [test: U+2028 before
the string of a class label whose line holds a direction in its members] [test:
U+2028 before the closing bracket of a class label whose line holds a direction
in its members] [test: U+2028 before the bracket of a namespace label whose line
holds a direction in its body] [test: U+2028 before the string of a namespace
label whose line holds a direction in its body] [test: U+2028 before the class
mark of a class whose line holds a direction in its members] [test: U+2029
before the name of a namespace whose line holds a direction in its body] [test:
U+2028 before the name of a class with a direction in its label and in its
members] [test: U+2028 before the name of a namespace with a direction in its
label and in its body] [test: U+2028 before the bracket of a class label with a
direction, before members with a direction] [test: U+2028 before the name of a
class with a direction in a member after its brace on one line]

A U+2028 or U+2029 before a mark can stay as written beside a `direction` line,
as [Line separators](./sequence.md#line-separators) says.

[test: U+2028 before the bracket of a class label with a direction that an
ignored semicolon splits stays] [test: U+2028 before the bracket of a class
label with a direction that a classDef semicolon splits stays] [test: U+2028
before the bracket of a class label whose semicolon the line rule would then
ignore stays] [test: U+2028 before the label of a class namespace with a
direction stays] [test: U+2028 before the bracket of a class label with a
direction stays] [test: U+2028 before the bracket of a class label that is a
direction stays] [test: U+2028 before the bracket of a class label with a
direction that a directive splits stays] [test: U+2028 before the colon of a
class accTitle line with a direction stays] [test: U+2029 before the colon of a
class accDescr line with a direction stays] [test: U+2028 before the bracket of
a class label with a lower-case direction value]

A word that starts with `direction` and touches its value, such as
`directionLR`, is the name of a class and not a direction line, and stays as
written because inserting whitespace after `direction` changes the drawing.

[fixture: direction-lines/no-whitespace-is-a-class-kept]

Input
([direction-lines/text-kept-input.mmd](../tests/fixtures/class/direction-lines/text-kept-input.mmd)):

```mmd
classDiagram
direction    LR
class A   direction RL
direction TBX
```

Output
([direction-lines/text-kept-output.mmd](../tests/fixtures/class/direction-lines/text-kept-output.mmd)):

```mmd
classDiagram
  direction LR
  class A direction RL
  direction TBX
```

### Empty description blocks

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

[fixture: empty-description-blocks/empty-whitespace-interiors] [test: class
Unicode and tab interiors]

Print the lines of an `accDescr` block as
[Description block indentation](./compatibility.md#description-block-indentation)
defines.

An empty description block, `accDescr {}`, is a statement when it shares its
line with another statement or with the header, before it or after it:
`accDescr {} class A` declares A, and `classDiagram accDescr {}` and
`note for A "x" accDescr {}` are accepted too, while `accDescr {}` on a line of
its own is rejected, as mermaid.js rejects it. Such a line keeps its statements
together; a class with a body on that line is printed as any class, with its
members one level deeper and its `}` at the level of the line.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the members of
that class one level deeper than the line that opens its body and its closing
`}` at that line's level, as Prettier prints the lines inside a block.

[fixture: empty-description-blocks/before-class-with-body-indented] [fixture:
empty-description-blocks/kept-with-statement] [fixture:
empty-description-blocks/after-statement] [fixture:
empty-description-blocks/touching-kept] [fixture:
empty-description-blocks/two-blocks-kept] [fixture:
empty-description-blocks/directive-between-kept] [fixture:
empty-description-blocks/inner-whitespace-collapsed] [fixture:
empty-description-blocks/followed-by-empty-lines-collapsed] [corpus fixture:
class/gram-empty-description-block-alone] [corpus fixture:
class/header-empty-description-block-then-statement]

Input
([empty-description-blocks/kept-with-statement-input.mmd](../tests/fixtures/class/empty-description-blocks/kept-with-statement-input.mmd)):

```mmd
classDiagram
accDescr {}   class A
```

Output
([empty-description-blocks/kept-with-statement-output.mmd](../tests/fixtures/class/empty-description-blocks/kept-with-statement-output.mmd)):

```mmd
classDiagram
  accDescr {} class A
```

Input
([empty-description-blocks/after-statement-input.mmd](../tests/fixtures/class/empty-description-blocks/after-statement-input.mmd)):

```mmd
classDiagram accDescr {}
class A
note for A "x"   accDescr {}
```

Output
([empty-description-blocks/after-statement-output.mmd](../tests/fixtures/class/empty-description-blocks/after-statement-output.mmd)):

```mmd
classDiagram accDescr {}
  class A
  note for A "x" accDescr {}
```

A block written over several lines keeps the statement that follows it beside
its closing brace. Whitespace-only blocks join onto one line; blocks with a
comment retain their line breaks: `accDescr`, a line break, and `{} class A`
declares A, while with the `class A` on a line of its own the block would stand
alone and the input would be rejected.

[fixture: empty-description-blocks/over-lines-joined] [fixture:
empty-description-blocks/over-lines-empty-line-joined] [fixture:
empty-description-blocks/over-lines-comment-line-kept]

Input
([empty-description-blocks/over-lines-joined-input.mmd](../tests/fixtures/class/empty-description-blocks/over-lines-joined-input.mmd)):

```mmd
classDiagram
accDescr
{} class A
accDescr {
} class B
```

Output
([empty-description-blocks/over-lines-joined-output.mmd](../tests/fixtures/class/empty-description-blocks/over-lines-joined-output.mmd)):

```mmd
classDiagram
  accDescr {} class A
  accDescr {} class B
```

### Unclosed backquoted names

A backquoted name that is not closed runs to the end of the text, and mermaid.js
reads the whitespace and the line breaks at the end of the text as part of it.
The name is printed as written to the end of the text, and no line break is
added after it because adding one changes the drawing in some of the versions
that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
What it is about is at the ends of lines, so the example is written as strings,
in which `\n` is a line break: ``"classDiagram\nclass A\nclass `x y  \n\n"`` is
printed as ``"classDiagram\n  class A\n  class `x y  \n\n"``, the two spaces and
the line breaks after `y` kept (the fixture `kept` is in the
[folder](../tests/fixtures/class/unclosed-backquoted-names)).

[fixture: unclosed-backquoted-names/kept] [fixture:
unclosed-backquoted-names/at-end-of-text-kept] [fixture:
unclosed-backquoted-names/over-lines-kept] [fixture:
unclosed-backquoted-names/in-relation-kept]

## Kept as written

Apart from description-body indentation under
[Multi-line values](#multi-line-values), the following text is kept as written
because changing it would change the diagram or the input would be rejected. A
directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

- the text of a value: a string other than the label of a namespace, a
  backquoted name, the text of a label, a style, apart from the whitespace
  around its first `:` and its `,` and the runs between its words outside
  comments, `url(`, and the escape after a backslash, and the text of
  `accTitle`;

  [fixture: whitespace-between-tokens/style-colon-and-comma-spaced] [fixture:
  labels/accessibility-text-runs-collapsed]

- attribute and annotation contents and method-field contents, apart from the
  whitespace after a visibility mark that [Member lines](#member-lines) names,
  and a generic type from `~` to `~`, except the annotation after the `:` of a
  class name that mermaid.js reads as an HTML tag (`A : <<inter   face>>`; see
  [Member lines](#member-lines));

- the whitespace after the `:` of a label of only whitespace, and whether
  whitespace follows the `:` of a label on a line that holds a `;` that stays;

- a line of only whitespace after the comment of a statement, as one space;

- a statement protected by a semicolon line or a joining comment region, apart
  from the part of a block's opening line that
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
  formats;

- a backquoted name that is not closed, to the end of the text;

- the spelling of the header, `classDiagram` or `classDiagram-v2`: one of the
  versions that count writes another `aria-roledescription` and other marker ids
  for the one than for the other (see
  [Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

  [fixture: indentation/header-v2-kept]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

A comment that touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.

[fixture: comments/mark-run-one-space]
