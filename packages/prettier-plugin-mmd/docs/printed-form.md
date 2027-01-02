# How the printed form is decided

Formatting does not change what mermaid.js draws (AGENTS.md, item 4). A way of
writing that draws the same is printed in one form; a way of writing that draws
something else is kept as written. This document says which form is printed, and
why.

The rules of a diagram type are in its own document (`flowchart.md`, `gantt.md`,
and so on). The reason of each of those rules is one of the rules below.

## What decides a form

What matters most in a printed form is that it reads well. Among the ways of
writing that draw the same, in every version of mermaid.js that counts, the
formatter prints the one that reads best.

Two ways of writing draw the same where everything that AGENTS.md (item 4)
compares is the same with nothing added outside the two texts: each is drawn
with the settings that it writes itself, in its frontmatter and its directives,
and with the default configuration of the version otherwise, with a
`securityLevel` of `loose`, under which a click calls a function. A difference
that only a setting outside the text makes, one that a page passes to
`mermaid.initialize` or a style of the CSS of the page, does not count. The
formatter cannot read such a setting, and a page can set one that draws the
spaces that mermaid.js passes to the drawing (`white-space: pre`), so that
counting it would keep those spaces as written. A name by which a text finds
something of the page, such as the function of a click or the element of a
`details` of a sequence diagram, is compared as it is, since another name finds
something else.

The rules below say which form reads best. They are written down, and applied in
their order, because a judgment that is made case by case differs from one
person to the next: the same kind of mark would be printed in one way in one
diagram type and in another way in the next. A rule is there to make a text read
well. So where a rule gives a form that reads worse than another form that draws
the same, the rule is what is wrong: the form is decided again, and the rule is
corrected. Whoever is working on the formatter does not decide that alone;
AGENTS.md (item 4) says how it is decided.

1. The whitespace beside a mark is the whitespace that Prettier prints beside
   the same kind of mark, and the whitespace of a place that is no mark (between
   two words of a text, the end of a line, the end of the text, blank lines) is
   the whitespace that Prettier prints there, where it prints the same in every
   language that has the place. The formatter is a plugin of Prettier, and a
   diagram stands in a file beside code that Prettier formats, so the same kind
   of mark or place reads the same in both.
2. A gap of a kind that Prettier does not have takes the form that the other
   diagram types print for it, so that a kind of gap has one form in every
   diagram type: a reader who knows it from one diagram type reads it at once in
   the next.
3. A spelling takes the form that the examples in the documentation of
   mermaid.js use, which is the form that the author of a diagram knows, and so
   reads without stopping.

Reading well comes before writing as the documentation of mermaid.js writes.
Whitespace that makes a text easier to read is not left out because the
documentation writes the text without it: the documentation writes an argument
of a C4 diagram as `$link="x"`, and the formatter prints `$link = "x"`. A
spelling takes the form of the documentation for the same reason, that a known
spelling reads best, and not because it is the documentation that writes it:
where a spelling of the documentation reads worse than another, the rule of
spellings is the rule to correct.

## 1. The whitespace beside a mark

The whitespace beside a mark is the whitespace that Prettier prints beside the
same kind of mark in the languages it formats. So is the whitespace of a place
that is no mark, where Prettier prints the same in every language that has the
place: between two words of a text, the end of a line, the end of the text, and
blank lines. The table gives what Prettier prints for each kind, and a text that
the formatter prints in the same way. The texts of Prettier are JavaScript where
no language is named.

| Mark or place                                                                | Prettier                                                                                                                                                                                                                                     | Whitespace                                                                                                                                                                                       | Written                                                                          | Printed                                                    |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| A comma                                                                      | `f(a,b)` is printed `f(a, b);`                                                                                                                                                                                                               | none before, one space after                                                                                                                                                                     | `class A,B c` in an ER diagram                                                   | `class A, B c`                                             |
| A `=` that gives a name its value                                            | `function f(a=1) {}` is printed `function f(a = 1) {}`                                                                                                                                                                                       | one space on each side                                                                                                                                                                           | `Person(a, "A", $link="x")` in a C4 diagram                                      | `Person(a, "A", $link = "x")`                              |
| The colon of a key                                                           | `x = {a : 1}` is printed `x = { a: 1 };`                                                                                                                                                                                                     | none before, one space after                                                                                                                                                                     | `"Dogs" : 386` in a pie chart                                                    | `"Dogs": 386`                                              |
| A colon between two things                                                   | `y = c ? d:e` is printed `y = c ? d : e;`                                                                                                                                                                                                    | one space on each side                                                                                                                                                                           | `s1 --> s2: go` in a state diagram                                               | `s1 --> s2 : go`                                           |
| A colon inside a name                                                        | the selector `a:hover` of CSS stays `a:hover`                                                                                                                                                                                                | none on either side                                                                                                                                                                              | `a : R -- L : b` in an architecture diagram                                      | `a:R -- L:b`                                               |
| Another mark between two things                                              | `x = a+b` is printed `x = a + b;`                                                                                                                                                                                                            | one space on each side                                                                                                                                                                           | `A-->B` in a flowchart                                                           | `A --> B`                                                  |
| A keyword between two things                                                 | `x = a  in   b;` is printed `x = a in b;`                                                                                                                                                                                                    | one space on each side                                                                                                                                                                           | `service a(server)[A]in   g` in an architecture diagram                          | `service a(server)[A] in g`                                |
| A keyword before what it takes                                               | `return  x;` is printed `return x;`                                                                                                                                                                                                          | one space between                                                                                                                                                                                | `title    Pets` in a pie chart                                                   | `title Pets`                                               |
| Values that follow one another                                               | `margin: 1px    2px;` in CSS is printed `margin: 1px 2px;`                                                                                                                                                                                   | one space between                                                                                                                                                                                | `anchor Coord   [0.3, 0.6]` in a Wardley map                                     | `anchor Coord [0.3, 0.6]`                                  |
| Two words of a text that is drawn the same with a run of spaces between them | `A   B` in a paragraph of Markdown is printed `A B`                                                                                                                                                                                          | one space between                                                                                                                                                                                | `title Sales   report` in a pie chart                                            | `title Sales report`                                       |
| The dot of a member access                                                   | `x = a . b;` is printed `x = a.b;`                                                                                                                                                                                                           | none on either side                                                                                                                                                                              | `tf 01 evt Shop . Buy` in an event modeling diagram                              | `tf 01 evt Shop.Buy`                                       |
| Parentheses and square brackets                                              | `f( a )` is printed `f(a);`                                                                                                                                                                                                                  | none inside                                                                                                                                                                                      | `A( text )` in a flowchart                                                       | `A(text)`                                                  |
| A `;` that ends a statement                                                  | `a ;` is printed `a;`                                                                                                                                                                                                                        | none before                                                                                                                                                                                      | `r="a" ;` in a railroad diagram                                                  | `r = "a";`                                                 |
| A `;` between two parts of one thing                                         | `for (let i = 0 ;i < 3 ;i++) {}` is printed `for (let i = 0; i < 3; i++) {}`, and `{ a: string ;b: number }` in TypeScript is printed `{ a: string; b: number }`                                                                             | none before, one space after                                                                                                                                                                     | `participant A@{ "alias": "style:#x" };Note left ;of A: t` in a sequence diagram | `participant A@{ "alias": "style:#x" };Note left; of A: t` |
| A comment after something on its line                                        | `x = 1;   // c` is printed `x = 1; // c`, and `a: 1   # c` in YAML is printed `a: 1 # c`                                                                                                                                                     | one space before                                                                                                                                                                                 | `title A B   %% c` in an XY chart                                                | `title A B %% c`                                           |
| A comment between two things                                                 | `x = a/* c */+b` is printed `x = a /* c */ + b;`, and `f( /* c */ a )` is printed `f(/* c */ a);`                                                                                                                                            | one space on each side, none on a side where the mark there takes none                                                                                                                           | `title T  %%{x}%%  %% c` in a radar chart                                        | `title T %%{x}%% %% c`                                     |
| The `(` of a call                                                            | `f (a)` is printed `f(a);`                                                                                                                                                                                                                   | none before                                                                                                                                                                                      | `terminal ("x")` in a railroad diagram                                           | `terminal("x")`                                            |
| The `[` of an index                                                          | `x [ 0 ];` is printed `x[0];`                                                                                                                                                                                                                | none before                                                                                                                                                                                      | `service a (server) [A]` in an architecture diagram                              | `service a(server)[A]`                                     |
| A mark that modifies the one thing beside it                                 | `x = ! a;` is printed `x = !a;`, `i ++;` is printed `i++;`, and `f: String !` in GraphQL is printed `f: String!`                                                                                                                             | none between the mark and that thing                                                                                                                                                             | `string  ?  b` in an ER diagram                                                  | `string? b`                                                |
| The opening mark of type arguments                                           | `let a: Array <string>;` in TypeScript is printed `let a: Array<string>;`                                                                                                                                                                    | none before                                                                                                                                                                                      | `class A ~T~` in a class diagram                                                 | `class A~T~`                                               |
| The `{` that opens a block                                                   | `class A{}` is printed `class A {}`                                                                                                                                                                                                          | one space before                                                                                                                                                                                 | `A   {` in an ER diagram                                                         | `A {`                                                      |
| Lines inside a block                                                         | `if (a) {`, a line inside, and `}` is printed with the line one level deeper than `if` and the `}` at the level of `if`, in JavaScript, CSS, and HTML alike, and the lines of a nested mapping in YAML stand one level deeper than their key | the lines inside one level deeper than the line that opens the block, the closing line, where there is one, at the level of the opening line, a comment line at the level of the lines around it | `A --> B` at column zero between `subgraph S` and `end` in a flowchart           | `A --> B` one level in, `end` at the level of `subgraph`   |
| Braces that hold names with their values                                     | `x = {a:1}` is printed `x = { a: 1 };`                                                                                                                                                                                                       | one space inside                                                                                                                                                                                 | `A@{shape: rect}` in a flowchart                                                 | `A@{ shape: rect }`                                        |
| Braces that hold values alone                                                | `x = [ 1, 2 ]` is printed `x = [1, 2];`                                                                                                                                                                                                      | none inside                                                                                                                                                                                      | `x-axis [ jan, feb ]` in an XY chart                                             | `x-axis [jan, feb]`                                        |
| Braces that hold nothing                                                     | `x = { }` is printed `x = {};`                                                                                                                                                                                                               | none inside                                                                                                                                                                                      | `accDescr { }` in a Gantt chart                                                  | `accDescr {}`                                              |
| The end of a line                                                            | `a = 1;` and three spaces is printed `a = 1;`                                                                                                                                                                                                | none                                                                                                                                                                                             | `radar-beta` and three spaces in a radar chart                                   | `radar-beta`                                               |
| The end of the text                                                          | `a = 1;` and two blank lines is printed `a = 1;` and one line break                                                                                                                                                                          | one line break, no blank line                                                                                                                                                                    | `A --> B` and two blank lines at the end of a flowchart                          | `A --> B` and one line break                               |
| Blank lines                                                                  | `a();`, three blank lines, and `b();` is printed with one blank line                                                                                                                                                                         | one blank line at most between two things, none at the start or the end of a block                                                                                                               | `A --> B`, three blank lines, and `B --> C` in a flowchart                       | the same with one blank line                               |

The first two kinds of braces are the object and the array of Prettier, and the
third is either of them with nothing in it.

This rule gives the whitespace of spaces and tabs. It gives a form for any other
whitespace character (a no-break space, U+2028, U+2029, a form feed, U+3000, and
the like) only where every language that Prettier formats and that has the mark
or the place prints it alike (JavaScript, CSS, HTML, YAML, and Markdown, for
example), each of them that has it. A language in which the character is no
whitespace, because it stays a character of a value or of a text or the language
rejects it, counts as printing it otherwise. Where they differ, no rule gives a
form (see
[Where none of these rules gives a form](#4-where-none-of-these-rules-gives-a-form)).
A form feed after a keyword is one space in JavaScript (`return\u000cx` is
printed `return x`) and in CSS (`@media\u000cscreen` is printed `@media screen`)
and stays after the name of a YAML directive (`%YAML\u000c1.2` stays as
written), so no rule gives a form there. A no-break space after a block comment
is one space in JavaScript (`x = 1; /*c*/\u00a0y = 2;` is printed `x = 1;` and
`/*c*/ y = 2;` on two lines) and stays a character of the value in CSS
(`margin: 1px /*c*/\u00a02px` is printed `margin: 1px /*c*/ \u00a02px`), so this
rule gives none there. A form feed before a comment is one space in JavaScript
and in CSS and stays in YAML, and one at the end of a line is dropped in
JavaScript and in CSS and stays in YAML, so this rule gives none there either.
The comment `<!-- c -->` in Markdown is an HTML block that Prettier passes as
written, which no rule counts.

A line break is such a character. Where every language that has the place prints
a line break as it prints a space, rule 1 gives it the form of the space, so
that the form is the one for spaces, tabs, and line breaks. Prettier does so at
the `{` that opens a block (`class A`, a line break, and `{}` are printed
`class A {}` in TypeScript, and alike in CSS, GraphQL, and YAML), after the
colon of a key (`color:`, a line break, and `red;` are printed `color: red;` in
CSS, and `a:`, a line break, two spaces, and `b` are printed `a: b` in YAML),
inside parentheses and square brackets (`f(`, a line break, and `a);` are
printed `f(a);`, and `f(`, a line break, and `);` are printed `f();` in
JavaScript), after a comma (`f(a,`, a line break, and `b);` are printed
`f(a, b);`), around the dot of a member access, before the `(` of a call (`f`, a
line break, and `(a);` are printed `f(a);` in JavaScript), between two things
that a mark joins (`x = a +`, a line break, and `b;` are printed `x = a + b;`),
and between values that follow one another (`margin: 1px`, a line break, and
`2px;` are printed `margin: 1px 2px;` in CSS). Rule 1 gives a line break no form
after a keyword before what it takes (JavaScript prints `return`, a line break,
and `x;` as `return;` and `x;`, and YAML rejects a line break after `%YAML`), at
a keyword between two things (TypeScript prints `a`, a line break, `as`, a line
break, and `b` as three statements), or before the colon of a key (YAML rejects
it). A plain scalar of YAML, a paragraph of Markdown, and the text of a link in
Markdown are texts whose line breaks Prettier keeps, so they are no place of
values that follow one another or of the brackets that hold values.

The lines inside a block are the statements and the comment lines that stand
after the line that opens the block, up to its closing line where it has one
(`subgraph S` and `end`, `loop` and `end`, a `{` and its `}`). Prettier prints
them one level deeper than the line that opens the block in JavaScript
(`if (a) {`; in the body of `function f() {}`, a directive such as
`"use strict";`, a comment line, and `return 1;` stand at one level), CSS (a
rule), and HTML (an element), and so for the lines of a nested mapping in YAML,
which has no closing line. The closing line stands at the level of the opening
line, and so does a line that closes one body and opens the next (`} else {`). A
comment line (`// c` and `/* c */` in JavaScript, `/* c */` in CSS, `# c` in
YAML, `<!-- c -->` in HTML) stands at the level of the lines around it. Markdown
is not one of these languages for this row: Prettier prints the lines of an HTML
block in Markdown as written, so a comment line there is no place where Prettier
prints the whitespace by the kind of mark. The header of a diagram, a `section`
line, and the domain line of a cynefin diagram open such a block with no closing
line, as the key of a YAML mapping does: the lines after it stand one level
deeper, up to the next line at the level of the line that opens it. Every line
inside a block stands at that level, whatever it holds: a statement, a comment
line, or, in these diagrams, a directive line (`%%{x}%%` on a line of its own),
which mermaid.js removes before it reads the text, as it removes a comment. For
the same reason, a directive within a line, between two units or after the last
unit of a line, is the same kind of mark as the comment of JavaScript and CSS
that can stand between two tokens or after the last one, a block comment
(`/* c */`). Between two units, the whitespace beside it is that of the row A
comment between two things, what Prettier prints beside a block comment at the
same place, as `x = a/*c*/+b;` is printed `x = a /*c*/ + b;`, `x = [/*c*/1];` is
printed `x = [/*c*/ 1];`, and `x = {  /*c*/  };` is printed `x = {/*c*/};`. A
line break after such a directive between two units is joined as the other
whitespace there is (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)).
After the last unit of a line, it is that of the row A comment after something
on its line: one space before the directive and none after it at the end of the
line, as `x = a;/*c*/` is printed `x = a; /*c*/`, `x = a;   /*c*/   ` is printed
`x = a; /*c*/`, and `x = a /*c*/ /*d*/` is printed `x = a; /*c*/ /*d*/`. Where
that last unit opens a block whose lines stand one level deeper, as a `{` does
and as the `(` of a railroad `sequence`, `choice`, `optional`, `oneOrMore`, or
`zeroOrMore` written over lines does, the directive stands on a line of its own
inside the block, as Prettier moves a block comment after a `{` at the end of a
line into the block: `x = { /*c*/`, a line break, `a: 1,`, a line break, and
`};` is printed `x = {`, then `/*c*/` and `a: 1,` one level in on lines of their
own, and `};`, and so are `if (a) { /*c*/` and `a {   /*c*/` of CSS. Where
mermaid.js reads the whitespace on the two sides of a directive as one gap of an
exact width, where a space before a directive at the end of a line changes what
it draws or a version that counts rejects it, and where it rejects a text
without the whitespace after a hidden form at the end of a line, it decides
instead (see
[Where mermaid.js decides against the whitespace](#where-mermaidjs-decides-against-the-whitespace)).
The interior of a directive, between `%%{` and `}%%`, stays as written, as the
interior of a block comment does: Prettier prints `/*init:   {`, an empty line,
`  "a":  1  `, and `}*/` in JavaScript and in CSS as written, with its line
breaks, its empty lines, the columns of its lines, and the spaces and tabs at
the ends of its lines. Where an interior has several lines and every line after
the first, the line of the closing mark included, starts with `*`, JavaScript
aligns the lines and CSS prints them as written, so this row gives no form for
that interior. In a directive,
[rule 2](#2-a-gap-of-a-kind-that-prettier-does-not-have) gives it (see
[Directives](./flowchart.md#directives)): the lines move together and keep their
depth beside each other. They are not aligned as JavaScript aligns a comment. In
a comment of JavaScript such a `*` is a margin, and the text of the line begins
after it. In a directive nothing makes it a margin: it can be the mark of a
list, whose column says the level of the item. The alignment takes the levels
away: Prettier prints `  * a` and `      * b` in a comment of JavaScript as
` * a` and ` * b`, and keeps their columns in a comment of CSS, Markdown, and
HTML. A comment that another tool reads as configuration stays as written in
JavaScript too: `/*eslint   no-console:  ["error",{allow:[ "warn" ]}]*/` and
`/* global   a,   b */`, which ESLint reads as settings, are printed as they
stand. The text between `%%{` and `}%%` that mermaid.js leaves out without
reading it as a directive (`%%{!note}%%` in a cynefin diagram) is such an
interior too, and so is the text of a directive that is not closed, up to where
mermaid.js ends the directive, with the whitespace that the directive takes
after its last word; only where the argument is a word is the whitespace at the
end of a line left out (see
[A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).
Prettier prints a comment of Markdown that is not closed the same way:
`<!-- x:   [a,b]`, two empty lines, `   y  `, and `  z` stay as written. A
whitespace character in an interior that is no space or tab stays, as Prettier
keeps a U+2028 inside a block comment of JavaScript and CSS. The text inside a
template literal of JavaScript stays as written, and so does a line of a value
that spreads over several lines where mermaid.js draws the whitespace of that
line, as Prettier keeps the whitespace at the end of the lines inside a template
literal: a line that starts inside an argument of a `click` call, in quotes or
not, which the function gets with the argument. Where mermaid.js reads the
whitespace of a line into the Db and draws the same without it, the line is no
such line: the later lines of the body of a note of a state diagram are such
lines, and where the formatter aligns them, as the rules of
[Notes](./state.md#notes) do, the Db changes and the drawing does not, in a kind
that
[The check, and formatting that changes the Db](#the-check-and-formatting-that-changes-the-db)
allows. The alignment is not the form that this row gives. The nonblank lines of
the body of an eventmodeling `data` or `note` block are moved together, so that
the shallowest stands one level deeper than the line that opens the block and
each keeps its depth beside the others, where
[Data blocks](./eventmodeling.md#data-blocks) says that no drawing changes. The
later lines of a string of a flowchart label written over lines hold their
indentation in the Db and are printed as written. In the recorded pairs, which
change the indentation of a label string of a flowchart, every version that
counts and accepts them draws the pair the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: cynefin/hidden-forms/hidden-body-star-interior-moved] [fixture:
er/directives/unclosed-takes-the-next-word] [test: U+2028 in a directive inside
a Gantt date format with a run on each side]

A line whose indentation does not change what mermaid.js draws is a line inside
a block of this row, and it stands one level deeper than the line that opens the
block, whatever its written indentation, as every line inside a block does.
Where putting the line there changes the Db, the change is of a kind of
exception of
[The check, and formatting that changes the Db](#the-check-and-formatting-that-changes-the-db).
The lines of a string above are printed as written instead, and so are the
arguments of a `click` call that stay as written (see
[Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same)).
The lines between the `{` and the `}` of a description block stand one level
deeper too, each because mermaid.js reads it without its indentation or removes
it: its text lines; its comment lines (in an agentflow diagram, a line there
that starts with `%%` is a line of text); and its directive lines. Inside a
`subgraph`, a `flow`, or the `global` body, mermaid.js also adds the text of
such a block to the members, with the columns of its later lines, which changes
no drawing unless the text is a name of the diagram; a text that is one, as
written or as it would be printed, keeps its whitespace (see
[Description blocks inside a subgraph or a flow](./compatibility.md#description-blocks-inside-a-subgraph-or-a-flow)).
Also one level deeper stand the first line of the body of a note of a state
diagram, which mermaid.js reads without its indentation; and a comment line
between two arguments of a `click` call, or beside a parenthesis, which
mermaid.js removes with its indentation. The line breaks between the lines of
text of a description block stay, since mermaid.js keeps them in the value, and
the empty lines among its lines follow the row Blank lines: a run of them
becomes one, and none stands at the start or the end of the block, as Prettier
prints the statements of a function body. The closing `}` of a description block
stands at the level of the line of its `{`, and the lines between the braces
stand one level deeper than that line, also where the `{` stands on a line of
its own after the line of the keyword.

The statements of an eventmodeling diagram stand at column one, and not one
level deeper than its header. Every version of mermaid.js that counts rejects
the `}` that closes a `data` or a `note` block indented (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
so that `}` stands at column one; with the statements one level deeper, it would
stand to the left of the line that opens its block. At column one, each `}`
stands at the column of the line that opens its block, as the closing line does
in this row. This form corrects the form of this row, as AGENTS.md (item 4) says
of a rule whose form reads worse than another form that draws the same (see
[Indentation](./eventmodeling.md#indentation)).

A keyword stands between two things (`a in b`) or before what it takes
(`return x`, `typeof y`, `throw e`, and in CSS `@media screen` and
`@import "a.css"`). Its role decides the row, as the role of a colon decides its
kind. What a keyword takes can open with a bracket: `return  [800, 600]` is
printed `return [800, 600];`, so the `[` that opens the list of values of
`size [800, 600]` in a Wardley map and of `x-axis [jan, feb]` in an XY chart has
one space before it. Values that follow one another, as the values of a CSS
declaration do, have one space between them, so the `[` that opens the values
that a statement takes also stands one space after a name or a title that comes
before it: `anchor Coord   [0.3, 0.6]` is printed `anchor Coord [0.3, 0.6]`. The
`{` that opens the values of a curve in a radar chart (`curve c {1, 2}`) is such
a bracket too, as Prettier prints `return  {a: 1}` as `return { a: 1 };`: it has
one space before it. A bracket that opens the title or the label of a name
touches the name, as the `[` of an index touches what it indexes and has no
space before it: `subgraph S [t]` is printed `subgraph S[t]` in a flowchart, and
`service a (server) [A]` is printed `service a(server)[A]` in an architecture
diagram. A `(` that opens a call and a `{` that opens a block keep their rows.

The `-` that joins the start and the end of a range of numbers (`0-15` in a
packet diagram) is no mark between two things: it makes one range of the two
numbers, and it has no whitespace on either side. With a space on each side, as
the row of another mark between two things would print it, `0 - 15` reads as a
subtraction, while `0-15` reads as one range.

A comment stands after the last thing of its line, and Prettier prints one space
between them, whatever whitespace was written (`x = 1;// c` is printed
`x = 1; // c`). Where adding the space changes how mermaid.js reads the text,
the comment stays touching, and the document of the diagram type gives that
fact: in an XY chart, mermaid.js reads a `%%` that touches a unit of one
character together with that character, so `title A B%% c` has the title `A` and
`title A B %% c` has the title `AB`.

A comment or a directive written on a line of its own between the parts of a
statement stays on a line of its own, with the line breaks beside it. Prettier
keeps a comment line on its own line there: `x =`, `// c`, and `1;` are printed
on three lines in JavaScript, and `a:`, `# c`, and `b` in YAML. A `%%` comment
also needs both line breaks: the text after it on its line would be removed with
it, and not every diagram type reads a `%%` after other text as a comment.

[fixture: journey/multi-line-statements/comment-line-inside-title-indented]
[fixture: sequence/multi-line-statements/autonumber-directive-continuation]

The text of a comment, after its mark, is printed as written, with the
whitespace at its start and the runs of whitespace inside it: Prettier prints
`//no space` and `//    spaced   text` in JavaScript, and `#    spaced   text`
in YAML, as written, and leaves out only the whitespace at the end of the line,
as at the end of every line. A whitespace character inside the text that is no
space or tab stays too, as Prettier keeps a U+2028 inside a block comment of
JavaScript and CSS and inside a comment of YAML, and a comment mark with no text
after it stays alone, as Prettier prints a `//` with nothing after it. Where a
diagram type has more than one form of comment, as an EBNF railroad diagram has
`%% c` and `(* c *)`, each stays in the form it was written in, as Prettier
keeps `// c` and `/* c */` in JavaScript.

[test: cynefin/comments/comment-ls-native-content] [fixture:
mindmap/comments/bare-and-brace-lines] [fixture:
railroad/comments/ebnf-positions]

A comment between two marks, `/* c */` in an eventmodeling or a railroad diagram
and `(* c *)` in the EBNF of a railroad diagram, is printed with the marks that
it has. A comment that `%%` starts is another kind of comment, not another
spelling of it: it runs to the end of its line, so it cannot stand before
something on the line or go over several lines. Prettier keeps the two kinds
apart too, and prints `/* c */` on a line of its own in SCSS as written, where
`// c` is a comment as well. Of the two pairs of marks in EBNF,
[rule 3](#3-a-spelling) gives neither: the documentation of mermaid.js writes
`/* … */`, the comment of the W3C notation, as often as `(* … *)`, the comment
of ISO 14977.

[fixture: eventmodeling/comments/mixed-directive-order] [fixture:
railroad/comments/ebnf-positions]

The lines that mermaid.js leaves out without reading them as YAML, between two
`---` lines before a header or in the body of a diagram (see
[Hidden yaml](./pie.md#hidden-yaml) of a pie chart), are printed as the lines of
a comment are: each keeps its column and the runs of whitespace in it, the empty
lines among them stay, and nothing in them is formatted, also where they could
be read as YAML. The closing `---` stays in the first column too, since
mermaid.js ends these lines only at a `---` that nothing precedes on its line.
The lines between the two need not be YAML (`x: [`), and Prettier does not
format what a comment holds: `/* a:   [1,2] */` is printed as written in
JavaScript and CSS.

[fixture: pie/hidden-yaml/yaml-lines-kept] [fixture:
info/hidden-yaml/yaml-later-qualifying-closer] [fixture:
pie/hidden-yaml/yaml-closer-indent-kept] [fixture:
pie/frontmatter-yaml/preheader-columns-kept]

The frontmatter is printed as Prettier prints the front matter of Markdown and
CSS: formatted where Prettier reads it as YAML (`title:   [a,b]` is printed
`title: [a, b]`), and its YAML as written where it does not (`title:   [`). The
documents of the diagram types name the YAML that Prettier reads and that stays
as written.

[fixture: gantt/frontmatter-yaml/formatted] [fixture:
gantt/frontmatter-yaml/malformed-kept]

Two words of a text have one space between them where the text is drawn, and is
drawn the same with a run of spaces and tabs between them as with one space.
Every language that Prettier formats and that has such a text prints it so:
Markdown in a paragraph, a heading, the cell of a table, and the text of a link
(`A   B` is printed `A B`), and HTML and JSX in the text of an element
(`<p>a   b</p>` is printed `<p>a b</p>`, and `<desc>a   b</desc>`, the element
that mermaid.js writes an `accDescr` into, is printed `<desc>a b</desc>`). A
string of JavaScript, a scalar of YAML, and the text in an attribute of HTML
such as `title` are no such texts: a program reads them with the run in them,
and `x = "a   b";`, `a: b   c`, and `<p title="a   b">x</p>` are printed as
written. The alternative text of an image and the title of a link of Markdown
are such attributes, `alt` and `title` in the HTML that Markdown is turned into,
and `![a   b](u)` and `[t](u "c   d")` are printed as written. Neither is a text
that is drawn with its runs: the text of a `pre` element of HTML, and a code
span of Markdown, which shows code as it is written. The
[CommonMark specification](https://spec.commonmark.org/0.31.2/#code-spans) does
not collapse the spaces inside a code span, and recommends the CSS
`white-space: pre-wrap` for it, so that a browser draws them. Prettier prints
`<pre>a   b</pre>` and ``x `a   b` y`` as written. Which texts of a diagram are
drawn the same is said in
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same).

The rest of the whitespace of a text is printed as written too. In every text,
with or without quotes, that is a run that mermaid.js draws otherwise than one
space. In a text in quotes or backquotes, it is also the runs of a text that it
does not draw, the whitespace at the ends, and line breaks and blank lines,
except where
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
prints a run of spaces and tabs as one space: there a run at an end of a string,
and a string of spaces and tabs only, are one space too, as `["  A  "]` of a
radar chart is printed `[" A "]`. Prettier prints the content of a string as
written in JavaScript, JSON, CSS, and YAML (`x = "  a  ";`,
`content: "  a  ";`), and keeps the line breaks and the blank lines of a
template literal of JavaScript and of a block scalar of YAML. A change that the
formatter makes to such a text is defined in the document of its diagram type.

[fixture: gitgraph/authored-values/ids-differing-by-a-run-kept] [fixture:
gitgraph/blank-lines/blank-string-kept] [fixture:
pie/labels/label-inner-trim-kept]

The end of a line, the end of the text, and blank lines are the same in
JavaScript, CSS, YAML, and Markdown, and a line of spaces and tabs only is a
blank line in all four. A line that holds only another character of the list
above is not: a form feed alone on a line leaves no blank line in JavaScript and
CSS (`a = 1;`, a line break, a form feed, a line break, and `b = 2;` are printed
on two lines), and YAML rejects it. A text that ends with another character of
the list above, after its last line or with no line break after it, is not
printed alike either: JavaScript drops the character, and YAML keeps it as text
or rejects it (`a = 1;` and a no-break space are printed `a = 1;` and a line
break in JavaScript). In Markdown, two or more spaces before a line break are
the mark of a hard line break, and not whitespace at the end of a line: Prettier
prints two of them, and drops any other whitespace at the end of a line (`a `
and a line break is printed `a` and a line break). The start of a line is no
place of this rule, except for the lines inside a block, which the row of that
name gives. The row gives the indentation of a line whose leading whitespace, if
any, is spaces and tabs only. A line whose leading whitespace holds another
character of the list above is not printed alike by every language: a form feed
is replaced by the indentation in JavaScript, CSS, and HTML, stays in YAML
(`a:`, a line break, a form feed, and `b: 1` stay as written), and is dropped in
Markdown with no indentation; a vertical tab, a no-break space, U+3000, U+2003,
U+FEFF, U+2028, and U+2029 are dropped in JavaScript and stay in CSS, YAML,
Markdown, and HTML. No rule gives the indentation of such a line (see
[Where none of these rules gives a form](#4-where-none-of-these-rules-gives-a-form)).
Where a statement stands otherwise,
[rule 2](#2-a-gap-of-a-kind-that-prettier-does-not-have) decides it. Neither the
row nor rule 2 places a line that a comment line after U+2028 or U+2029 joins to
the line before it, and the sentences on indentation of a diagram type do not
apply to it:
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)
gives what is printed there, for every diagram type. What Prettier does by an
option or by itself, and not by the kind of mark or place, is no rule here: the
unit of one level of indentation (`useTabs` and `tabWidth`), the line ending
(`endOfLine`), and a byte order mark. The formatter follows them as Prettier
does, and the document of a diagram type says so as a fact.

Prettier prints the `=` of an attribute of HTML without spaces (`<a href="x">`).
An argument of a C4 diagram stands in the list of the arguments of a call, where
Prettier prints the `=` of a default value with a space on each side.

### Which kind a colon is

Prettier prints a colon in three ways, so the kind of a colon is decided before
its whitespace.

- The colon of a key touches the key and has one space after it: `{ a: 1 }` in
  JavaScript, `key: value` in YAML, `color: red` in CSS.
- The colon of a conditional expression stands between its two results and has
  one space on each side: `c ? d : e`.
- A colon inside a name has no whitespace on either side: the selector `a:hover`
  in CSS.

The whitespace shows what the text after the colon belongs to. A colon that
touches the name before it shows that text as the value of that name.
`s1 --> s2: go` would show `go` as a value of `s2`, while mermaid.js reads it as
the label of the transition from `s1` to `s2`. With a space on each side, the
colon stands between the transition and its label.

The kind is decided by these steps, in their order.

1. A colon inside a name. The text after the colon is a part of how the
   statement names one thing: in `a:R -- L:b`, an end of the edge is the side
   `R` of the service `a`. No whitespace stands on either side of it.
2. The colon of a key. The line gives a name its one value, as `id: 1` does in a
   requirement, `m: 60` in a curve of a radar chart, and `fill: #f00` in a
   style. Where it is not plain that a line does, the test is a second line with
   the same name: it adds no item, as mermaid.js reads one slice of a pie chart
   from two lines with the same label. No whitespace stands before the colon of
   a key, and one space follows it.
3. Any other colon. Either each line with the same name adds something (a member
   to a class, a task to a chart), or the text after the colon belongs to more
   than the name before it (the label of a transition). Such a colon can be read
   as a mark that stands between two things, and some of them are written as the
   colon of a key is. The kinds of Prettier do not settle which, so the examples
   in the documentation of the pinned mermaid.js do. Only the examples that
   write the line with a space after its colon are counted. Among them, those
   that write a space before the colon are compared with those that write none:
   where one form is written at least twice as often as the other, that form is
   printed. Where neither is, or no example is counted, the colon is printed as
   a mark that stands between two things, with one space on each side. One space
   follows the colon in either form.

One mark has one kind. Where the same colon stands in several kinds of lines of
a diagram type, the steps are applied to the line on which it can be read in the
fewest ways, and the result holds for all of them. The size of a Venn diagram
follows one set in `set A : 20` and two in `union A, B : 3`. In the second it is
not the value of `B`, so the colon of a size is not the colon of a key in either
line.

An example that writes a colon with no whitespace on either side, in the form
`set A:3`, as the documentation of mermaid.js writes the sizes of a Venn
diagram, is not counted in step 3. A form with no space after the colon is not
printed, so such an example shows neither of the two forms that are compared.

Where the kind of a colon is not plain from these steps, no kind is assumed for
it: its form is decided as under [4](#4-where-none-of-these-rules-gives-a-form),
and its line is added to the table below.

In the table below, the examples are those of the documentation of the pinned
mermaid.js.

| Line                                                            | Step | Printed                          | Why                                                                                                                                                        |
| --------------------------------------------------------------- | ---- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An end of an edge of an architecture diagram                    | 1    | `a:R -- L:b`                     | The side is a part of the end of the edge.                                                                                                                 |
| The class after `:::`, but for an annotation of a treeView line | 1    | `A:::c1`                         | The class is a part of how the statement names one node, as `hover` is of the selector `a:hover`.                                                          |
| The value of a slice of a pie chart                             | 2    | `"Dogs": 386`                    | A second line with the same label adds no slice.                                                                                                           |
| The title and the description of a diagram                      | 2    | `accTitle: text`                 | The line gives the diagram its one title or description.                                                                                                   |
| The description of a state                                      | 3    | `s2: a description`              | A second line adds a line of description; the examples write no space before the colon at least twice as often as one.                                     |
| The label of a transition between states                        | 3    | `s1 --> s2 : go`                 | The label belongs to the transition, not to `s2`; the examples write a space before the colon at least twice as often as none.                             |
| The label of a relationship of an ER diagram                    | 3    | `A \|\|--o{ B : has`             | As for a transition.                                                                                                                                       |
| The label of a relation between classes                         | 3    | `A --> B : label`                | As for a transition.                                                                                                                                       |
| A member that a line adds to a class                            | 3    | `Animal : +int age`              | Each line adds a member; the examples write a space before the colon at least twice as often as none.                                                      |
| The text of a message of a sequence diagram                     | 3    | `A ->> B: text`                  | The text belongs to the message; the examples write no space before the colon.                                                                             |
| The data of a task of a Gantt chart                             | 3    | `Task one : a1, 2024-01-01, 30d` | Each line is a task, also where two tasks have one name; the examples write a space before.                                                                |
| The events of a period of a timeline                            | 3    | `2004 : Facebook : Google`       | The colons separate a period and its events; the examples write a space before them.                                                                       |
| The size of a set or a union of a Venn diagram                  | 3    | `set A["Alpha"] : 20`            | Each line adds a set or a union, and no example writes a space after the colon.                                                                            |
| The colon after a gitGraph direction                            | 4    | `gitGraph LR:`                   | The header is written once and no text follows the colon, so neither case of step 3 holds; touching the direction, it reads as the end of the header word. |

How the examples are counted, and their counts for every line that step 3
decides, are in
[The examples that decide the whitespace before a colon](./compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon).

### Padding that lines a column up

Padding that puts the same mark of several lines in one column is no whitespace
beside a mark, and this rule does not decide it.

Prettier prints `const a   = 1` as `const a = 1;`, also where the next line is
`const bbb = 2`. This is not read as a rule against lining up. The lines of
JavaScript, CSS, and YAML are not the rows of a table, so Prettier has no column
to keep in them. Where a text is a table, Prettier lines its columns up: it pads
the cells of a table of Markdown to the width of their column.

So whether lines are lined up is decided for each kind of line, in the document
of its diagram type.

- The tasks of a section of a Gantt chart are rows of a name and its data. The
  printer puts the colons of a section in one column where its names were
  written with padding before their colons, a form decided under
  [rule 4](#4-where-none-of-these-rules-gives-a-form) (see
  [Forms decided under rule 4](#forms-decided-under-rule-4)).
  [Task data](./gantt.md#task-data) defines when it does, and the sections that
  it leaves as written.
- Colons of a timeline that stand in one column, with padding before one of
  them, are kept as written.
  [Periods and events](./timeline.md#periods-and-events) defines it, a form
  decided under [rule 4](#4-where-none-of-these-rules-gives-a-form) (see
  [Forms decided under rule 4](#forms-decided-under-rule-4)).
- The tasks of a section of a user journey are lined up as those of a section of
  a Gantt chart are, by
  [rule 2](#2-a-gap-of-a-kind-that-prettier-does-not-have): a task of either is
  a line of its own under its section, a name, a colon, and data. Only a form
  that its own document gives a reason counts there, and the column of a Gantt
  chart has one (see [Task data](./gantt.md#task-data)), while the padding of a
  timeline, which stays lined up, has none. So where a name of a section has
  padding before its colon, the colons of the section stand in one column, one
  space after its longest name, and sections share a column as those of a Gantt
  chart do. Elsewhere a colon touches the description, as step 3 of
  [Which kind a colon is](#which-kind-a-colon-is) gives it. Where the names that
  share a column all have one width, as the one name of a journey of one task
  does, a space after them could not be told from no padding, and a second
  formatting would close it, so the colons touch them: `Make tea    : 5: Me` as
  the only task of a journey is `Make tea: 5: Me`.
- Where the padding stands between two parts of a statement and in no text, as
  before the `in` of an architecture diagram, the `tag:` of a commit, the colon
  of a packet block, and the name of an attribute in an ER diagram, the lines
  are not lined up, and the gap is printed as the rule for its mark gives it: a
  form decided under [rule 4](#4-where-none-of-these-rules-gives-a-form). So
  `service a     in p` above `service bbbbb in p` is printed `service a in p`. A
  change of one line then changes no other line, while in a column that is kept
  or made, a longer name moves every line or leaves the column broken. The
  examples in the documentation of mermaid.js line none of these up.

In the first three, the line begins with a text of the author, and mermaid.js
reads the padding as the end of that text: the task `Make tea    : 5` is the
text `Make tea    ` in the Db. In the last, the padding is in no text.

Another way of lining lines up is decided as under
[4](#4-where-none-of-these-rules-gives-a-form).

### Where mermaid.js decides against the whitespace

The whitespace is printed wherever every version of mermaid.js that counts (see
[The versions of mermaid.js that count](#the-versions-of-mermaidjs-that-count))
reads the text the same with it. It is left out only where mermaid.js rejects it
or reads something else: in the list of ids of a flowchart `class` statement
(`class A,B c`), after the colon of the width of a block (`a:2`), and beside the
colon of a property of a shape of a flowchart (`A[|borders:lt|text]`).
[Lists separated by commas](./compatibility.md#lists-separated-by-commas) names
the lists that stay without the space.

Where mermaid.js rejects the space after a colon, none is printed before it
either, since Prettier prints no colon with a space before it alone: the width
of a block is printed `a:2`, also where `a :2` was written.

Where mermaid.js reads the whitespace on the two sides of a directive as one gap
of an exact width, a space stands on one side only: the unit `note for` of a
class diagram reads exactly one whitespace character, and mermaid.js rejects
`note %%{init: {}}%% for A "t"`, so `note%%{init: {}}%% for A "t"` is printed
`note %%{init: {}}%%for A "t"` (see [Directives](./flowchart.md#directives)).

Where mermaid.js reads the text before a directive at the end of a line as a
value up to the end of the line, a space before the directive ends the value
with it. The directive stays touching the last unit of the line where that
changes what mermaid.js draws: the name of a section of a Gantt chart, a
journey, or a timeline, or of a column of a kanban board, is another name with
the space, and the section or column is drawn apart from one of the same name
without it (`section S %%{wrap}%%` before `section S`); the value of
`tickInterval` with the space draws the default ticks
(`tickInterval 1week %%{wrap}%%`); and `todayMarker off %%{wrap}%%` draws the
line of today, which `todayMarker off%%{wrap}%%` does not. It stays touching too
where mermaid.js rejects a space there, as after `autonumber 10` of a sequence
diagram, after a statement of a gitGraph diagram in some of the versions that
count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)),
and after the `{` that opens the body of an eventmodeling `data` block that a
frame reads. Where the space is read into the value and mermaid.js draws the
same figure with it, as with `title T %%{wrap}%%` of a timeline, which gives the
title `T ` and draws the same figure as the title `T`, only the Db differs, and
[rule 1](#1-the-whitespace-beside-a-mark) gives one space before the directive
for spaces and tabs.
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
names the places where the directive stays touching.

Where a hidden form (`%%{!x}%%`) ends a statement and another statement follows
on the next line, the whitespace after the hidden form stays in the diagram
types where mermaid.js rejects the text without it, as after
`service a %%{!h}%%` of an architecture diagram before `service b` on the next
line.
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
has a row for each of them.

In a flowchart, a swimlane diagram, and an agentflow diagram, where mermaid.js
reads a label otherwise without the whitespace at its start, or rejects it (a
label that is no string in quotes and starts with `/`, `\`, `-`, or `"`, or
whose first word holds a `@`; see
[Label inner whitespace](./flowchart.md#label-inner-whitespace)), one space
stands inside each end of the label, in every shape and in the text between `|`:
`A[ /x/]` is printed `A[ /x/ ]`. Rule 1 puts no space inside brackets, so it
would leave the space that mermaid.js needs alone at the start, where it reads
as a slip; with one at the end too, the label shows that the space is meant.
This form corrects the form of rule 1, as AGENTS.md (item 4) says of a rule
whose form reads worse than another form that draws the same. No space stands
before the closing `?]` or `=]` of a slanted shape, where mermaid.js would read
the space and the `?` or `=` as text.

In an architecture diagram, the label of a line touches the two dashes that it
stands between: `a:R - [Sends] - L:b` is printed `a:R -[Sends]- L:b`, which
every version that counts draws the same (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
This form corrects the form of rule 1 too. Rule 1 puts one space on each side of
a part of a line with something between its parts, as in `A -- text --> B` of a
flowchart, where each part has at least two characters and reads as a line. The
two dashes here are the `--` of a line without a label, `a:R -- L:b`, which the
label splits. One of them alone is no line (mermaid.js rejects `a:R - L:b`), so
with a space on each side it reads as a mark of its own and not as a part of the
line; touching, the dashes and the brackets read as one line with its label on
it. A relation of a requirement diagram, `a - satisfies -> b`, keeps the form of
rule 1. It is never written without its type (mermaid.js rejects `a -> b` and
`a --> b`), so its dash and its arrow are no parts of one mark that the type
splits, and with no brackets around the type, a dash that touches it reads as a
hyphen of the word.

### A text that the tree holds whole

This rule decides the whitespace beside the marks that the syntax tree of the
parser holds as tokens, and the whitespace between two words of a text that is
drawn the same with a run of spaces and tabs between them as with one space,
also where the tree holds the text whole: `title Sales   report` is printed
`title Sales report`. It decides nothing else inside a text that the tree holds
whole, which is the text of a label and of a string. The body of a data block
(`@{ … }`) that mermaid.js reads as YAML is such a text too, and whitespace that
YAML reads there as no part of a key or a value, as beside the colon of a key,
takes the form that [rule 1](#1-the-whitespace-beside-a-mark) gives, since
Prettier prints YAML so: `A@{ shape : circle }` in a flowchart is printed
`A@{ shape: circle }`. What the formatter changes in such a text, and the blocks
whose inside stays, are defined in the document of its diagram type.

## 2. A gap of a kind that Prettier does not have

A gap of a kind that Prettier does not have takes the form that the other
diagram types print for the same kind of gap. Only a form whose own document
gives it a reason counts: a form that a document states without a reason is
followed by no other diagram type.

Where a statement stands, apart from the lines inside a block that rule 1 gives
(see [the start of a line](#1-the-whitespace-beside-a-mark)), is a gap of this
kind, and the document of each diagram type gives it in its sentences on
indentation.

## 3. A spelling

A spelling (the case of a keyword, the quotes of a string, the digits of a
number, the direction of a header) takes the form that the examples in the
documentation of the pinned mermaid.js use at least twice as often as any other:
`"CUSTOMER" ||--o{ "ORDER" : places` in an ER diagram is printed
`CUSTOMER ||--o{ ORDER : places`. Where no form is used that often, or the
examples use none, rule 3 gives no form, and the spelling is kept as written
(see [rule 4](#4-where-none-of-these-rules-gives-a-form)).

The characters of a text and of a name are no spelling in this sense. The case
of the letters, the HTML tags in a text, a character that draws a line (`└─`),
and an escape (`\n` in the label of a packet diagram) are printed as written, as
Prettier prints them in a paragraph of Markdown (`MiXeD <B x='q'>b</B> └─`) and
in a string of JavaScript (`"MiXeD └─ \n"`). So is a code that stands for a
character that shows nothing or that looks like a space: `&nbsp;`, and `&#8203;`
for a zero-width space. With the character in place of the code, a reader sees a
space or nothing there, and cannot tell that another character stands in the
text. A code for a character that an editor does show, such as `&amp;` and the
`#9829;` of mermaid.js, stays a code, and the character stays the character. A
code can tell a reader what the character does not, as `&minus;` names a sign
that looks like `-`, so the character does not read better in every text.
Prettier prints both `&hearts;` and `♥` as written in a paragraph of Markdown,
and both `\u2665` and `♥` in a string of JavaScript.

[fixture: flowchart/quotes/characters-of-a-text-kept] [fixture:
packet/label-content/label-escapes] [corpus fixture:
kanban/db-grid-entity-item-label-quoted] [test:
info/authored-values/literal-html-entity]

So is a whitespace character inside a text that is no space, tab, or line feed,
as a no-break space or a U+2028: Prettier prints it as written in a string of
JavaScript and in a paragraph of Markdown.

[test: mindmap: a no-break space inside the text of a node] [test: cynefin: a
U+2028 inside a quoted name]

The name of a header with and without `-beta` is an exception. Where every
version that counts and has the diagram type reads both names and draws them the
same, the name without `-beta` is printed: `treemap-beta` is printed `treemap`,
and `ishikawa-beta` is printed `ishikawa` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The shorter name reads better, and it is the name that stays: mermaid.js took
the suffix away from the block, sankey, xychart, and packet diagrams when they
became stable, and the examples of its documentation write these four without it
since ([The names of a header](./compatibility.md#the-names-of-a-header)).
`block-beta` stays as written, because some of the versions that count read only
that name (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

A tree of a treeView diagram written with box-drawing characters is another
exception. Of the 13 tree diagrams in the documentation of mermaid.js, 10 are
written with indentation, so rule 3 gives the indentation form. A tree written
with box-drawing characters is printed with them instead, redrawn from the tree
that mermaid.js reads, except where its body stays as written (see
[Branch prefixes](./treeview.md#branch-prefixes)). The characters themselves
show the structure on each line: `├` that a sibling follows, `└` the last child,
and `│` that the siblings of an upper level go on. With indentation, that a node
is the last child, or that the siblings of an upper level go on, shows only in
the columns of the lines below it. Each of these characters is drawn anew where
the tree has it, so that the drawing says what mermaid.js reads (see
[Modes](./treeview.md#modes)); keeping the written characters and moving only
their columns would leave a `├` on a last child or a `│` where no sibling goes
on. This form corrects the form of rule 3, as AGENTS.md (item 4) says of a rule
whose form reads worse than another form that draws the same. It does not reach
a tree written with indentation, which rule 3 prints with indentation: not every
such tree has a box form, since mermaid.js rejects, in a box diagram, an
indented line that goes on without a branch prefix, such as the second line of a
name in quotes or an annotation on a line of its own. It does not reach a
diagram that only decorations, and no branch of the tree, write with box-drawing
characters either: there is no structure for the characters to show, so rule 3
prints it with indentation (see [Decorations](./treeview.md#decorations)).

The symbols of the cardinalities of a relationship of an ER diagram are another
exception. Each cardinality is printed as the symbol of its side, so that the
two ends face each other across the line: `|o`, `||`, `}o`, and `}|` on the
left, and `o|`, `||`, `o{`, and `|{` on the right. `A o|--|o B` is printed
`A |o--o| B`, and `A o{--}o B` is printed `A }o--o{ B`. mermaid.js reads a
symbol on either side the same, and the two forms draw the same in every version
that counts (see
[The relationships of an ER diagram](./compatibility.md#the-relationships-of-an-er-diagram)
and
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The table of cardinalities in the documentation of mermaid.js lists the symbols
in this form, with `|o`, `||`, `}o`, and `}|` in the column of the left and
`o|`, `||`, `o{`, and `|{` in the column of the right, and says that the
outermost character of a marker is the maximum and the innermost the minimum. In
the printed form, the `|` or the `}` that stands next to the name of an entity
is the maximum of its cardinality at both ends, and the two markers mirror each
other. The examples write the symbols of both ends `o{` 18 times against `}o`
once, `|{` 9 times against `}|` twice, and `o|` once against `|o` never, and the
symbols of the left end `o{` twice against `}o` once, so that rule 3 gives `o{`
at the left end too, by either count, and `|{` and `o|` where both ends are
counted. In that form the markers of the two ends point the same way, and at the
left end the minimum stands next to the name of the entity. This form corrects
the form of rule 3, as AGENTS.md (item 4) says of a rule whose form reads worse
than another form that draws the same.

A string keeps its quotes where, without them, its text would look like another
construct or would hide what the quotes show, also where mermaid.js reads the
text the same without them:

- its text holds the mark that closes the call it stands in, or the marks of a
  style: an alias with a `)` in a C4 diagram (`Person("a)", "A")`), and the
  label of a kanban card with a `:` and a `;` (`A["aStyle:#x;yb"]`). Without the
  quotes, `Person(a), "A")` looks like a call that ends after `a`, and
  `A[aStyle:#x;yb]` looks like a card that holds a style.
- its text has a space at its start or its end, or is empty: an alias in a C4
  diagram (`Person(" a ", "A")`, `Person("", "A")`). The quotes show that the
  spaces belong to the alias and that the argument is empty; without them,
  `Person( a , "A")` looks like a call with padding, and `Person(, "A")` looks
  like a call from which an argument was left out.
- its text ends with a `-`, or holds two `-` together, where the name of an
  entity takes quotes in an ER diagram (`"a-" ||--o{ B : x`,
  `A ||--o{ "a-" : x`, `"a-"`, `"a-"["Al"]`, `"a-" {`, `"a-":::c`,
  `"a--b" ||--o{ B : x`). Without the quotes, a `-` at the end of the name looks
  like the start of the line of a relationship or like a mistyped one; `--`
  looks like the line itself; before a `{` a name that holds `--` looks cut off;
  before `:::` the dashes of the name and the `:::` make one string of marks in
  which the end of the name is hard to see; and on the left of a relationship
  the name runs into the line.
- its text starts with a `-` where the name of a subgraph stands in a flowchart
  or a swimlane diagram (`subgraph "-S"`). Without the quotes, the name starts
  like a link.
- its text is the word `direction` where the name of a subgraph stands in a
  flowchart or a swimlane diagram (`subgraph "direction"`). Without the quotes,
  it looks like the direction of the subgraph.
- its text holds a `.` where the name of a subgraph stands in a flowchart or a
  swimlane diagram (`subgraph "a.b"`, `subgraph ".a"`, `subgraph "a."`). Without
  the quotes, the dot looks like the separator of a path or like a stray mark,
  and the quotes show that it belongs to the name.
- its text holds `%%` after its first character where a value or the name of a
  requirement diagram stands (`text: "x%%y"`, `id: "1%%2"`,
  `requirement "r%%x" {`, `type: "a%%b"`, `docRef: "d%%e"`). Without the quotes,
  the `%%` looks like the start of a comment, and the quotes show that it
  belongs to the text.
- its text holds a tab that the printer keeps (see
  [Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
  and no pair of marks stands round the text: `text: "a b"` of a requirement
  diagram, `quadrant-2 "c d"` of a quadrant chart, and `subgraph "a b"` of a
  flowchart, with a tab between the letters. Without the quotes, the tab looks
  like a gap between two words; the quotes show where the text starts and where
  it ends, so that the tab reads as a part of the text. A text between brackets,
  such as the label of `service s(server)["a b"]` in an architecture diagram, is
  not one: the brackets show where it starts and where it ends.

This form corrects the form of rule 3, as AGENTS.md (item 4) says of a rule
whose form reads worse than another form that draws the same. The rules of each
diagram type name its cases (see [Quotes of C4](./c4.md#quotes),
[Entities of ER](./er.md#entities),
[Quotes of flowchart](./flowchart.md#quotes), which also covers swimlane
diagrams, [Directives of requirement](./requirement.md#directives), and
[The quotes of a text](./compatibility.md#the-quotes-of-a-text) for the
requirement diagram and the quadrant chart).

## 4. Where none of these rules gives a form

Where none of these rules gives a form, a reason that the printed form reads
better stands only where every disinterested reader, set the two forms side by
side, picks it on the point that the reason names, and that point agrees with
how mermaid.js reads the text. Such a reason is written in the document of the
diagram type, or here where it holds for every diagram type: it does not depend
on who judges, which is why these rules are written down, and it changes no
output. Where readers differ, or pick the other form, the output is not changed
on the judgment of whoever is working on the formatter: the form is decided as
AGENTS.md (item 4) says, added to these rules, and printed after that.

One such reason holds for every diagram type, for a whitespace character that is
no space or tab (a no-break space, U+2028, U+2029, a form feed, U+3000, and the
like). An editor shows such a character as a space, as a wider gap, as a line
break, as a mark, or as nothing, and which of these depends on the character and
on the editor. What a reader sees there may then differ from what mermaid.js
reads, which is the same as with a space or, where the character ends a
statement, as with a line break. So, beside a mark, between two units, at the
start or the end of a line, and on a line of its own, the text reads better
printed as the same text is with that space or that line break in place of the
character: `title`, a no-break space, a space, and `T` in a Venn diagram are
printed `title T`, and a U+2028 after the `end` of a subgraph of a flowchart is
left out. Where a version that counts draws another figure with either of them,
the character stays (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
The formatter does not print this form at every such place yet; the document of
the diagram type says where it still keeps the character.

[test: U+00A0 inside the brackets of a point] [test: venn: nbsp-title-separator]
[test: U+2028 after the `end` of a subgraph] [test: U+00A0 in the indentation]
[test: kanban: lex-nbsp-whitespace-first]

Another such reason holds for every diagram type, for items of one kind that are
drawn the same in another order. Two statements, or two names of a list, are of
one kind where both begin with the same keyword, or both with none. The
declarations of one style are of one kind too, whatever properties they set: the
name of a property is not a keyword of the diagram. Such items are:

- statements of one kind, as the definitions of two classes or the `click`
  statements of two nodes;
- the names of a list, also with the same keyword before each
  (`evt Alpha evt Beta`);
- the CSS declarations of a style;
- comments, and directives;
- the arguments of a call, and the texts between two lines `---`, that
  mermaid.js does not read.

An order can say something that the drawing does not. `classDef ok`,
`classDef warning`, and `classDef error` stand from good to bad, `click Start`
stands before `click Finish`, and `stroke` and `stroke-width` stand side by
side. The text does not show which orders say something, and once the items are
sorted, a reader cannot get the order back. So items of one kind read better in
the order in which they are written, and are printed in it.

[fixture: flowchart/statements-one-per-line/items-of-one-kind-order-kept]
[fixture: venn/name-lists/name-order-keep] [fixture:
c4/statements-one-per-line/excess-order-kept] [fixture:
eventmodeling/gwt-clauses-and-items/items-of-one-type-order-kept] [fixture:
flowchart/comments/tab-indented-and-consecutive] [fixture:
er/directives/before-header] [fixture: radar/hidden-forms/yaml-two-forms]

Statements and fields that begin with different keywords or marks are not items
of one kind: the `id` and the `text` of a requirement, `ticks` and `max` of a
radar chart, `clear` and `complex` of a cynefin diagram, and a `title` and the
sections of a pie chart. They keep their order too, and a directive between two
items of either sort is not moved past one of them. What stands first can be
what the author wants seen first, as the tag in `commit tag: "v1" id: "A"`, and
a comment line can speak of the statement below it, of the one above it, or of
all that follow. The text does not show which of these holds, so moving a
statement or a field can take something from what the author said, or make a
comment say something else, and nothing in the printed text shows it. This holds
also where another order may read better, as with the `title` of a pie chart
above its sections. Where the formatter drops the quotes of a name or a `;`,
what stands beside them stays where it was. Prettier draws the same line: it
prints imports, the members of a class, the keys of an object, the attributes of
an HTML element, and the declarations of CSS in the written order, and
[its documentation](https://prettier.io/docs/rationale#what-prettier-is-not-concerned-about)
names moving them as something that it is not concerned about. In JavaScript, a
linter asks for such an order, as `sort-keys` of ESLint does, so that the author
sees each place. Inside a statement, a directive is not moved past a character
that stays, also in the middle of a word or of a mark, as Prettier leaves the
comment of `f(1 /* a */, 2)` between the `1` and the `,`.

[fixture: requirement/fields/order-kept] [fixture:
radar/source-order/declaration-order-kept] [fixture:
radar/options/min-max-order-kept] [fixture:
pie/statements-one-per-line/statement-interleaving] [fixture:
gitgraph/cherry-pick-options/cherry-spacing] [fixture:
architecture/source-order/authored-order] [fixture:
sequence/colors/directive-in-channel] [fixture:
gantt/comments/directive-in-percent-brace-marker] [fixture:
xychart/quotes/title-after-directive]

A third such reason holds for every diagram type, for a part of the text that
mermaid.js accepts without a message and that changes nothing in the drawing.
Such parts are:

- a value or a statement that another one replaces or repeats: of
  `{ North: 4, North: 6 }` in a curve of a radar chart, only the `4` is drawn,
  and a second `A(Work)` in a use case diagram adds nothing;
- a text that mermaid.js does not read, such as `prefix` in
  `prefix direction LR` in a state diagram;
- a statement about something that is not there, such as `evolve Missing 0.5` in
  a Wardley map without a component `Missing`;
- a statement or a text with nothing in it, such as `accDescr {}` and `""`.

Such a part can be a mistake that only its author can correct: the second
`North` may have been meant as `South`, `Missing` may be a name written wrong,
and `accDescr {}` may wait for its text. `@mmd-toolkit/eslint-plugin` reports
many of them for that reason (`radar-no-duplicate-entry`,
`state-no-ignored-text`, `wardley-no-undef`,
`journey-no-empty-description-block`). The formatter prints no message, so a
part that it left out would be gone before its author saw the mistake, with
whatever else was written in it. So the part is printed, as Prettier prints both
properties of `{ a: 1, a: 2 }`, both of two declarations of one property in a
rule of CSS, and an empty function. The reason does not cover a mark that only
separates or encloses: a `;`, the comma of an empty item, or the brackets around
a single item.

[fixture: radar/source-order/duplicate-zero-resolution] [fixture:
usecase/multiline-values-and-order/repeated-order] [fixture:
state/whitespace-between-tokens/direction-line-text-collapsed] [fixture:
wardley/component-spacing/keyword-evolve] [fixture:
journey/empty-description-blocks/touching-kept] [fixture:
xychart/quotes/empty-strings-where-the-grammar-takes-them]

Nor are two statements about one thing joined into one: `style A fill: red` and
`style A color: white` stay two lines, as Prettier keeps two rules of CSS with
the same selector. Where one statement ends and the next begins is the choice of
the author and no layout: each line says one thing and is read by itself, and
where another statement stands between the two, joining them would move one away
from the place where it was written.

[fixture: venn/style-properties/style-order-kept]

Another such reason holds for every diagram type, for the column of the lines on
which a statement goes on, and of the comment lines and the directive lines
between them. Where they are not kept as written, these lines stand one level
deeper than the statement. A line that closes a bracket or a brace stands at the
level of the line that opens it instead, as
[rule 1](#1-the-whitespace-beside-a-mark) gives, except where the document of
its diagram type says otherwise. A part nested in another part stands deeper
still, as that document says. The languages that Prettier formats do not print a
line of a statement alike where a comment stands before it, so no rule gives the
column. At the column of the statements around it, such a line reads as a
statement of its own, while mermaid.js reads it as a part of the statement
above, as `: Zoom` under `2006` in a timeline, or `LR` under `direction` in a
class diagram. In a C4, a state, and a requirement diagram, the line that
completes the line that opens a block, with its `{`, stands at the column of the
first line of the statement, as rule 1 gives it: Prettier puts the `) {` of a
function written over lines in JavaScript, the `b {` after `a,` in CSS, and the
`>` of a start tag written over lines in HTML at the column of their first line.

[fixture: block/multi-line-statements/comment-after-classdef-keyword-kept]
[fixture: c4/directives/directive-inline] [fixture:
requirement/multi-line-statements/header-directive-continuation] [fixture:
timeline/periods-and-events/events-on-later-lines] [fixture:
class/multi-line-statements/comment-inside-kept] [fixture:
state/multi-line-statements/brace-after-comment-line-kept]

Another such reason holds for every diagram type, for a line break inside a
statement that mermaid.js reads the same without, where none of rules 1 to 3
gives the break a form, as after a keyword before what it takes, or before the
colon of a key. The statement reads better on one line: on a line of its own,
`LR` after `direction`, `: T` after `accTitle`, or `:::c` after a string reads
as a statement of its own, while mermaid.js reads it as a part of the statement
above.

[fixture: class/multi-line-statements/joined] [fixture:
journey/multi-line-statements/value-on-next-line-joined] [fixture:
requirement/statements-one-per-line/string-continued-after-styles]

### Forms decided under rule 4

These forms were decided as AGENTS.md (item 4) says, where none of rules 1 to 3
gives a form. An item that names no diagram type was decided for a flowchart and
a swimlane diagram. The document of the diagram type says where each one applies
and where it does not.

A `"` that a form here adds to a text is left out where mermaid.js would read it
as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)).

[fixture: c4/quotes/tag-partner-in-next-tag]

- Each statement stands on a line of its own: statements written on one line and
  separated by `;` are split into lines.
- A `;` that ends a statement is dropped, and so is a `;` that stands alone at
  the top level, or in a subgraph or a flow where mermaid.js draws nothing for
  it.
- A line is not wrapped, whatever Prettier's `printWidth` option says.
- In a Gantt chart, every day name of `weekday`, `weekend`, `includes`, and
  `excludes` is printed in lower case. Rule 3 gives this form for `monday` and
  `friday` only, which the examples write; by that rule alone `Monday, Tuesday`
  would be `monday, Tuesday`, two forms for words of one set.
- In a flowchart, a link label keeps the form it is written in: text between two
  arrows, or text between `|` after the arrow.
- With `useTabs`, a statement that holds a data block (`@{ … }`) of several
  lines is printed as written.
- In a flowchart, an agentflow diagram, and a kanban board, a data block
  (`@{ … }`) on one line whose line is wider than `printWidth` prints on several
  lines, one entry on each, where the lines read better than the one line.
- A `{` that opens an `accDescr` block and stands on a line of its own after a
  comment or a directive that stands on a line of its own stands at the level of
  that comment or directive, and the `}` stands at the level of that `{`; where
  only the `accDescr` line holds a directive and the line break before the `{`
  stays, the `{` stands one level inside the statement. This holds in every
  diagram type that has the block except the box reading of treeview, where the
  `{` and the `}` stand at the level of the statement, since the box syntax
  rejects an indented plain line. Rule 1 gives no form for the `{` there:
  Prettier keeps a `{` that stands after a comment line at the level of the line
  that it opens (`if (a)`, a comment line, and `{` in JavaScript) and joins it
  to the comment in CSS (`a`, `/* c */`, and `{`). The `{` at the level of the
  comment keeps the whole block, from the comment to the `}`, one level inside
  its keyword, where the form at the level of the statement puts the `{` and the
  `}` among the lines of the sibling statements.

  [fixture: class/direction-lines/block-after-a-directive-at-line-end-kept]

- In a timeline, colons that padding lines up stay lined up: `A    : x` above
  `Long : y` stays so, and `A    : x` alone is `A : x`.
- In a Gantt chart, the colons of the tasks of a section stand in one column,
  one space after its longest name, where a name of the section was written with
  padding before its colon.
- Padding between two parts of a statement lines nothing up:
  `service a     in p` above `service bbbbb in p` in an architecture diagram
  loses its padding (see
  [Padding that lines a column up](#padding-that-lines-a-column-up)).
- In a use case diagram, one space stands between a U+2028 or U+2029 inside a
  stereotype and the `%%` of a comment line that follows it with no line break
  or directive between.
- In a C4 diagram, a text written as a positional argument (the description of a
  node and of a relationship, the arguments of `RelIndex` after the index and
  the two ends, the sprite, the tags, the link, and the tags at the third place
  of `Enterprise_Boundary`, `System_Boundary`, and `Container_Boundary`) stands
  in quotes wherever the label of an element would (see
  [Quotes](./c4.md#quotes)): `Person(a, "A", "D", sprite,)` is
  `Person(a, "A", "D", "sprite",)`. Every version that counts draws the two
  forms the same (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  The label of an element stands in quotes already, so without quotes on the
  rest, whether a text of a call has quotes would depend on how it was written;
  in quotes, every text of a call reads as one kind of thing.
- In an XY chart, the title of a bar that is one word stands in quotes, as the
  title of a line does: `bar Costs [1, 2]` is `bar "Costs" [1, 2]`.
- In a Venn diagram, a text that names its sets has quotes where the same parts
  have them in the other statements: `text "A", B "item"[Note]` is
  `text A, B item["Note"]`, as `style "A" fill: red` is `style A fill: red` and
  `text "item"[Note]` is `text item["Note"]`. The names, the id, and the label
  are the same parts there, and a spelling of their own in this one statement
  would make a reader look for a difference that is not there.
- In a Gantt chart and a state diagram, the keywords `includes`,
  `inclusiveEndDates`, `scale`, `width`, and `hide empty description`, which no
  example of the documentation writes, are printed as the grammar spells them,
  in lower case, with a capital at the start of each later word of a compound
  name: `INCLUSIVEENDDATES` is `inclusiveEndDates`. Every version that counts
  draws the written and the printed form the same (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  The other keywords of these two diagram types stand in this case, so a keyword
  in another one reads as if it were a name or meant something more.

- In `includes` and `excludes` of a Gantt chart, an empty item is left out with
  its comma: `includes ,a,` is `includes a`. Such a comma separates nothing, and
  Prettier leaves it out of the arguments of GraphQL, where it means nothing
  either. A list of commas alone is one comma, since the statement needs a list,
  and a comma that ends a directive that is not closed stays.
- In the list of a `class` statement of an agentflow diagram, an empty item is
  left out with its comma: `class ,A,,B, c` is `class A,B c`. Such a comma
  separates nothing, and Prettier leaves it out of the arguments of GraphQL,
  where it means nothing either. A list of commas alone is one comma, since the
  statement needs a list, and a comma that ends a directive that is not closed
  stays.
- A commit message of a gitGraph written as a bare string is printed after
  `msg:`: `commit "fix"` is `commit msg: "fix"`. Every version that counts that
  accepts the bare string draws the two forms the same, except where the added
  `msg:` changes which `;` mermaid.js ignores on the line, which keeps the bare
  string (see [Messages](./gitgraph.md#messages)), and the oldest rejects some
  bare strings that it accepts after `msg:` (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  The keyword says what the string is, where a bare string can be read as an id
  or a tag.
- A closed description block with text over lines has its braces on lines of
  their own: the two lines `accDescr {first` and `second}` are the four lines
  `accDescr {`, `first`, `second`, and `}`, which stand as
  [rule 1](#1-the-whitespace-beside-a-mark) says for the lines of a block. Every
  version that counts draws the two forms the same (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  On lines of their own, the braces show where the description starts and where
  it ends. A block that stays as written keeps them where they are, and so do
  the blocks of five kinds, since moving a brace changes what is drawn or how
  mermaid.js reads the lines:
  - a block of an eventmodeling diagram, which every version that counts reads
    as text, the keyword and the braces included. A line break put between a
    brace and the text that touches it changes what is read (see
    [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)),
    and the formatter puts no line break beside a brace of these blocks where
    none was written, whether or not the brace touches its text;

    [fixture: eventmodeling/blank-lines/description-block-hidden-then-space]

  - a block that stands after the direction on the header line of a timeline
    diagram, whose lines some of the versions that count draw as the text of
    periods (see
    [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));

    [fixture:
    timeline/header-and-direction/description-block-braces-kept-on-the-header-line]

  - outside an agentflow diagram, a block with text that starts with `%%` on the
    line of its `{`, which mermaid.js removes as a comment once it stands on a
    line of its own with anything after the `%%` (see
    [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count));
    the braces stay also where the `%%` ends its line, so that the blanks that
    formatting leaves out after it do not change which form is printed;

    [fixture:
    flowchart/multi-line-values/accdescr-block-opener-comment-mark-trailing-dropped]

  - a block where the line rule would ignore another `;` once a brace moves: one
    whose keyword follows another statement that stays on its line, with a `;`
    that the rule ignores on the line of its `{`, and one whose `}` is followed
    on its line, before any statement that goes to a line of its own, by such a
    `;` that stays there or that comes after another `;` before the `}` (see
    [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). Where the
    statements before the keyword can leave its line, they do not count: no `;`
    keeps that line together, and the rule ignores the same `;` from the keyword
    on without them;

    [fixture: flowchart/statements-one-per-line/description-block-after-a-node]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-of-its-own-before-keyword]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-kept-semicolon-ignored-only-after-a-statement]
    [fixture:
    agentflow/multiline-statements-and-values/accdescr-block-split-after-a-statement]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-kept-semicolon-inside-the-description]
    [fixture:
    quadrant/multi-line-values/accdescr-block-braces-kept-blank-after-semicolon-in-the-description]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-before-keyword]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-after-closer]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-on-a-line-a-word-keeps]
    [fixture:
    agentflow/multiline-statements-and-values/accdescr-block-braces-kept-semicolon-on-a-line-a-word-keeps]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-on-a-line-that-does-not-split]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-in-a-later-block]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-moved-before-a-line-that-splits-after-a-word]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-moved-semicolon-in-directive]
    [fixture:
    agentflow/multiline-statements-and-values/accdescr-block-braces-moved-before-a-click-id-that-ends-with-a-word]
    [fixture:
    state/multi-line-values/accdescr-block-braces-moved-before-split-statement-with-a-semicolon]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-kept-semicolon-before-split-statement]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-moved-after-split-statement-with-a-semicolon]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-moved-after-directive]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-after-a-block-whose-line-does-not-split]
    [fixture:
    agentflow/multiline-statements-and-values/accdescr-block-braces-kept-after-a-block-whose-line-does-not-split]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-after-a-statement-a-word-keeps]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-after-an-empty-style-before-empty-blocks]

    A block stays as written too where moving a brace would take a `;` off a
    line that holds other statements and no `;` of its own that keeps them
    together (a `;` that only separates statements keeps none): formatting again
    would then split them. An `end`, or an `else`, `and`, or `option` of a
    sequence diagram, that formatting puts on a line of its own is no such
    statement, and neither is a statement before or after the block where the
    two go to lines of their own (see
    [Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)).

    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-semicolon-before-closer]
    [fixture:
    state/multi-line-values/accdescr-block-braces-kept-semicolon-after-opener]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-separator-after-closer]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-separator-before-keyword]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-moved-semicolon-in-statement-after-closer]
    [fixture:
    radar/semicolons/block-braces-moved-semicolon-in-a-string-over-lines]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-moved-before-moved-end]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-moved-before-moved-end]
    [fixture: er/multi-line-values/accdescr-block-braces-moved-before-split-end]
    [fixture:
    state/multi-line-values/accdescr-block-braces-moved-before-split-statement]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-moved-after-split-statement]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-moved-before-directive-and-moved-end]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-moved-before-moved-else]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-moved-before-moved-and]
    [fixture:
    sequence/multi-line-values/accdescr-block-braces-moved-before-moved-option]

  - a block with a directive that is not closed on the line of its `{` or of its
    `}`, since what goes on the line of such a directive stays as written (see
    [A line that a directive that is not closed joins](./compatibility.md#a-line-that-a-directive-that-is-not-closed-joins)).

    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-unclosed-directive-before-closer]
    [fixture:
    flowchart/multi-line-values/accdescr-block-braces-kept-unclosed-directive-on-opening-line]

The following forms are decided too, and the formatter does not print them yet.
Until it does, the document of the diagram type says what it prints.

- In every diagram type, a directive between two statements on one line, or
  between the header and a statement after it on its line, stands on a line of
  its own: `C %%{init: {}}%% D` in an ER diagram is the three lines `C`,
  `%%{init: {}}%%`, and `D`. In a mindmap, a kanban board, and an ishikawa
  diagram, mermaid.js rejects such a line before the first node, so the
  directive stands at the start of the line of that node:
  `mindmap %%{init: {}}%% r` is the two lines `mindmap` and `%%{init: {}}%% r`.
  In a treemap, and in a treeView diagram read by indentation, the line of the
  directive starts at the first column, since mermaid.js rejects an indented one
  there. A directive sets options of the whole diagram, and on the line of a
  statement it reads as a note on that statement. Rule 1 gives no form: Prettier
  prints a block comment between two statements before the second in JavaScript
  and after the first in CSS. The formatter prints it so in every diagram type
  but treemap, treeView, and Venn diagrams (see
  [Directives between two statements](./compatibility.md#directives-between-two-statements)).
- A direction written as `<` or `^` in the header of an agentflow diagram, whose
  word no example of an agentflow header writes, is printed as the word, as rule
  3 prints `>` and `v` as `LR` and `TB`: `agentflow-beta <` is
  `agentflow-beta RL`, and `^` is `BT`. Every version that counts draws the two
  forms the same (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  A word says the direction, where a symbol alone looks like a mark that was
  left unfinished.
- An arrow marker of an architecture diagram is written `<` on the left of the
  line and `>` on the right: `a:B >--< T:b` is `a:B <--> T:b`, and `a:R >-- L:b`
  is `a:R <-- L:b`. mermaid.js reads either character on either side as the head
  at that end, and the examples of the documentation write a head only on the
  right, as `>`, which rule 3 gives there. Every version that counts that has
  architecture diagrams draws the two forms the same (see
  [Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
  Each head then points at the service at whose end it is drawn, where `>` on
  the left points along the line toward the other one.

## The versions of mermaid.js that count

The check uses the pinned mermaid.js only, while the formatted text is also
drawn by other versions of mermaid.js. The versions that count are those
published in the 18 months before the pinned version was published: of each
major version, the smallest and the largest minor version among them, each at
its latest patch. A diagram type that was added in that time is not read by the
smallest minor version of its major version, so for that diagram type, and for
no other, the first minor version that has it counts in its place. A text of one
diagram type is thus checked against two versions of each major version at most.
[Versions of mermaid.js that count](./compatibility.md#versions-of-mermaidjs-that-count)
lists the versions, and for which diagram types each one counts.

So a form is also kept as written where the form that would be printed is not
accepted by every one of these versions that accepts the form that was written,
or is drawn differently by one of them. Three such cases are:

- the name of a header (`block-beta` and `block`), which some of these versions
  accept differently;
- the space after the `[` of a flowchart label that holds a `@`
  (`A[ user@example.com ]`), without which some of them reject the label;
- the direction of the header of a flowchart that has a subgraph (`TB` and
  `TD`), which some of them draw differently.

Every such case has a row in
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count),
and the row names the versions that the form is kept for: of the versions that
counted when the form was drawn, those that need it, the pinned version among
them where it needs it too. A form that the pinned version itself rejects or
draws differently stays whatever the other versions are. A sentence that gives
the reason names no version and points to the row, so that the versions are
written in one place; it says in its own words whether the form is needed by
every version that counts or by some of them. The row names the versions also
where every version that counts needs the form, and says "every version that
counts" before them. A sentence that says that the versions that count read and
draw two forms the same, which is why a form is printed alike, names no version
either and points in the same way to a record of the drawing, and the record
names each version that the text was drawn in. Without the names, a version that
begins to count when the pinned version is raised would join such a claim
without having drawn the text, and nothing would show which claims to check
again.

Where the formatter would print no other form, since no rule of this document
and no section of [the compatibility document](./compatibility.md) gives one, as
for the order of two statements, the form has no row. The sentence that gives
its reason then speaks of the pinned version alone, whose drawing keeps the form
whatever the other versions are: it says what mermaid.js does with the other
form, without naming a version and without saying every or some, as "Swapping
two sections changes the drawing" of a pie chart.

When the pinned version is raised, the rows are gone through for one diagram
type at a time, since a row can name several:

- A row that says "every version that counts" and does not name a version that
  counts now loses the words, and the reason in the section that the row links
  to claims some of the versions that count where it claimed every version that
  counts. Nothing is drawn for this: the row is drawn in that version only when
  it is about to be taken out, as the next point says.
- Where none of the versions that a row names for a diagram type counts any
  longer, the written form and the other form of the row are drawn in every
  version that counts for that diagram type before anything is taken out. Where
  one of them needs the form, the row names it and stays; the reason claims some
  of the versions that count or every version that counts, as the drawings show.
- Only where none of them needs it is the rule taken out for that diagram type:
  the form is the one that the rules above give, and the reason in the section
  that the row linked to is taken out, or states the form that is now printed.

A record that lacks a version that counts now is drawn again in that version
before its names change; where that version draws the two forms differently, the
form is kept as written and gets a row.

A version that reads the written form but stops with an error when it draws it,
and draws the form that would be printed, does not count for that form. The
formatted text is opened in that version too, and formatting takes nothing from
what it draws there, so it gives no reason to keep the written form. The runs of
spaces in the label of a block of a sequence diagram are such a form (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

The CHANGELOG.md of mermaid.js, or the history of its grammar, shows which
version added or changed a form.

## The check, and formatting that changes the Db

The check is that formatting does not change the Db, which is what mermaid.js
has read from a text. A formatting that changes the Db but not the drawing is an
exception. Each kind of exception has a section that defines it, with links to
the code of the pinned mermaid.js that shows why the drawing stays the same and
the result of drawing both texts, and the tests compare the Db with the
differences of that kind restored, one function for each kind, which
`packages/prettier-plugin-mmd/tests/db-comparison.ts` calls. When the pinned
mermaid.js is updated, each exception is checked again by drawing. The kinds
are:

- the limited ASCII space margin changes to eventmodeling block bodies, and the
  line break after the closing `}` of a data block, defined in
  [Data blocks](./eventmodeling.md#data-blocks);
- the whitespace inside an `accDescr { }` block of an eventmodeling diagram, and
  before an `accDescr` statement that follows something on its line, defined in
  [Description blocks](./eventmodeling.md#description-blocks) and
  [Accessibility lines](./eventmodeling.md#accessibility-lines);
- the short spellings of the entity types of eventmodeling and its frame numbers
  with two digits, defined in
  [Authored spellings](./eventmodeling.md#authored-spellings);
- the margin changes to eligible state note paragraphs, defined in
  [Notes](./state.md#notes);
- the case of the position `RIGHT OF` of a note of a state diagram, which is
  printed `right of`, defined in [Keyword case](./state.md#keyword-case);
- the length of an arrow of an agentflow and a use case diagram, defined in
  [The length of an arrow](./compatibility.md#the-length-of-an-arrow);
- the `TD` of a `direction` statement of a flowchart, a swimlane diagram, and an
  agentflow diagram, which is printed `TB`, defined in
  [The direction of a header or a `direction` statement](./compatibility.md#the-direction-of-a-header-or-a-direction-statement);
- the spelling of the coordinates of a point of a quadrant chart, which are
  printed as the shortest spelling of the same numbers, defined in
  [Numbers in the shortest form](./compatibility.md#numbers-in-the-shortest-form);
- the whitespace around the colon of a key and the `,` of styles, the runs of
  spaces and tabs between the words of a style, which become one space, and the
  whitespace at the end of a style, defined in
  [Styles that are drawn the same](./compatibility.md#styles-that-are-drawn-the-same);
- the U+2028 and U+2029 at the end of the date format of a Gantt chart, defined
  in [Line separators](./gantt.md#line-separators);
- the U+2028 and U+2029 at the end of the name of a section of a Gantt chart and
  of a user journey that a comment line at the end of the text follows, defined
  in
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029);
- the spaces and tabs at the start and at the end of a title, of the date format
  and the axis format of a Gantt chart, and of its today marker unless it is
  `off` or blank, and of a description of a C4 diagram, and at the end of a
  period and at both ends of an event of a timeline, of the second description
  of an alias of a state diagram, of the name of a task of a Gantt chart, and of
  the description of a task of a user journey, which is the spaces and tabs
  before its first colon, and the whitespace of the specification (a no-break
  space and U+3000 among it) at the end of the title of the Langium types and of
  a quadrant chart, and at its start but for a U+2028 and a U+2029 that a
  directive and then text follow in a quadrant chart, and the spaces that follow
  the directives at the start of an event of a timeline and of the description
  of an `accDescr:` line of an eventmodeling diagram, defined in
  [Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same);
- the levels of mindmap nodes that have no node below them, defined in
  [Indentation](./mindmap.md#indentation);
- the line breaks of an icon of a kanban column or card and of a mindmap node
  over lines, which become spaces, defined in
  [Multi-line values](./kanban.md#multi-line-values) and
  [Multi-line texts](./mindmap.md#multi-line-texts);
- the spaces, tabs, and form feeds at the end of the lines of a description
  block, defined in
  [Whitespace at the end of a line of a description block](./compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block);
- in a member that a subgraph or a flow takes from a description, the
  indentation of the lines, the spaces, tabs, and form feeds at their ends, the
  number of empty lines in a row, and the runs of spaces and tabs in a text of
  one line, and the member being left out where it becomes equal to another of
  its subgraph or flow, or to one of an earlier subgraph or flow or of the
  `global` body, defined in
  [Description blocks inside a subgraph or a flow](./compatibility.md#description-blocks-inside-a-subgraph-or-a-flow);
- the `;` that a subgraph or a flow of a flowchart, a swimlane diagram, or an
  agentflow diagram lists as a member, which is left out where no subgraph,
  flow, or connector has the id `;`, defined in
  [Semicolons inside a subgraph or a flow](./compatibility.md#semicolons-inside-a-subgraph-or-a-flow);
- the runs of spaces and tabs inside the texts that mermaid.js draws without
  them: titles, accessibility descriptions, and the labels of the diagram types
  that draw them as SVG text, and the descriptions of a state of a state diagram
  that has two or more, defined in
  [Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same),
  where the class names of a block diagram are not among them if the CSS of the
  diagram can read the `class` attribute, as
  [Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read)
  defines;
- the whitespace around the arguments of a `click` call in flowchart, agentflow,
  class, and Gantt diagrams, defined in
  [Call arguments that are drawn the same](./compatibility.md#call-arguments-that-are-drawn-the-same);
- the spaces and tabs between the id of a mindmap node and its shape, at the
  ends of an icon and of a class of a mindmap node and of a kanban card, and the
  one space of the text of a shape or a label of nothing but spaces and tabs,
  defined in
  [Mindmap texts that are drawn the same](./compatibility.md#mindmap-texts-that-are-drawn-the-same),
  where the icon and the class of a mindmap node are not among them if the CSS
  of the diagram can read the `class` attribute (see
  [Class texts that CSS can read](./compatibility.md#class-texts-that-css-can-read));
- the `labelType` of the labels of flowchart, swimlane, and agentflow diagrams,
  which differs between a label in quotes and a label without them, defined in
  [Labels that are drawn the same](./compatibility.md#labels-that-are-drawn-the-same);
- the case of hexadecimal colors in styles and the spacing of color functions in
  a sequence `rect` or `box` and a Venn `style`, except for colors kept for
  attribute selectors, as defined in
  [Colors that are drawn the same](./compatibility.md#colors-that-are-drawn-the-same);
- the whitespace before a directive that a U+2028 or a U+2029 cuts, defined in
  [Directives that hold a line break or a semicolon](./compatibility.md#directives-that-hold-a-line-break-or-a-semicolon);
- the space between two directives that touch each other after a setting of a
  Gantt chart, or after a period or an event of a timeline, defined in
  [Directives that touch each other](./compatibility.md#directives-that-touch-each-other);
- the space before a directive at the end of a line that touches the text before
  it, which mermaid.js reads into that text, defined in
  [Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line).
