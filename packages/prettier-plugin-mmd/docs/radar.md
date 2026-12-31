# Radar formatting rules

Japanese version: [radar.ja.md](./radar.ja.md)

The printer follows the 29 adopted items using the authored
[radar tree](../../spec/docs/ast/radar.md) and shared flat-body layouts. Each
rule explains its choice; [compatibility.md](./compatibility.md) records
preserved text and differences from mermaid.js.

## Rules

### Header

Print `radar-beta` at column one and put an ordinary first statement on the next
line so the heading is easy to find. The line that a statement stands on is no
place of rule 1, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
the first statement its line, as [packet](./packet.md#header),
[architecture](./architecture.md#header), and [cynefin](./cynefin.md#header)
print an ordinary first statement on the next line, where no other rule keeps
the boundary as written, as the hidden forms, global trivia and protected
semicolon segments below do. A colon right after the header word is removed,
together with the whitespace before it: mermaid.js reads `radar-beta:` and
`radar-beta` as the same header, and the examples in its documentation write the
header without the colon 3 times against none (see
[The colon after a header](./compatibility.md#the-colon-after-a-header)). The
colon is removed too where a closed directive, a hidden form among them, lies
between it and the word, and the directive then ends the line, one space after
the word: for `radar-beta%%{wrap}%%:axis North`, the formatter prints
`radar-beta %%{wrap}%%` and the statement on the next line. The colon stays
where the `---` of a hidden YAML block touches it, and where a directive that is
not closed touches it before a statement or a directive line. A `;` that touches
it does not keep it, since mermaid.js reads the header the same before the `;`
without the colon. Spaces or tabs before a closed directive that stands before
the colon, before the colon, or on both sides make no difference:
`radar-beta %%{x}%%:`, `radar-beta%%{x}%% :`, and `radar-beta %%{x}%% :` are
printed `radar-beta %%{x}%%`, as are the same headers with a tab, and
`radar-beta %%{x}%% %%{y}%% :` is printed `radar-beta %%{x}%% %%{y}%%`, and so
is `radar-beta%%{x}%% %%{y}%%:`. With no colon the spaces stay:
`radar-beta %%{x}%%` is not changed, and `radar-beta%%{x}%% %%{y}%%` is printed
`radar-beta %%{x}%% %%{y}%%`. The gaps are printed as under
[Directives](./flowchart.md#directives): mermaid.js removes a directive before
it reads the text, so a gap is printed as its ordinary rule prints it without
the directive, and the directive stands after the space of that rule. For the
kind of the colon after a header, see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is). Two directives
that touch, also before a colon, have one space between them (see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)),
and a run of spaces and tabs between two becomes one space. The colon stays
before an unclosed directive too: `radar-beta:%%{x y`, a line break, and
`axis North` stay as written. So does `radar-beta%%{x y:`, a line break, and
`axis a`: the colon after a directive that is not closed stays where a statement
is what comes first after it, since without it the directive would take the line
break, and where the whitespace before it holds a character other than a space
or a tab (see
[The colon after a header](./compatibility.md#the-colon-after-a-header)). Hidden
forms, global trivia and protected semicolon segments keep their source
boundaries instead. Empty bodies remain empty.

Apart from the whitespace right before the colon, a colon that is left out
changes nothing around it where no statement follows on the line: the directives
and comments beside it are printed as on the line that never had the colon. So
`radar-beta%%{x}%%:%% c` is printed `radar-beta%%{x}%% %% c`, with no space
before the directive, which does not end the line, and one before the comment
(see [Comments](#comments)). The space before the colon of
`radar-beta%%{x}%% :%% c` is that one space, so it is printed the same, and
`radar-beta%%{x}%%:%%{y}%%` is printed `radar-beta %%{x}%% %%{y}%%`. Where
spaces or tabs stand on both sides of the colon, one space stays:
`radar-beta%%{x}%% : %% c` is printed `radar-beta%%{x}%% %% c`. A hidden form
after the colon, right after it or after whitespace, stands against the
directive before it: `radar-beta %%{x}%% :%%{!x}%%` and
`radar-beta %%{x}%% : %%{!x}%%` are printed `radar-beta %%{x}%%%%{!x}%%`. So do
directives between the colon and such a form:
`radar-beta %%{x}%% :%%{y}%% %%{!x}%%` is printed
`radar-beta %%{x}%% %%{y}%%%%{!x}%%`.

A hidden form on the line of the header reaches to the end of that line, so a
colon can follow it on the next line. Such a colon is removed with its line
break. It stays where a form on a later line comes before it, since without it
that form would be read as a line of the body, and where a comment or a hidden
form follows it, since that would then stand on the line of the header. It also
stays where a comment or a directive stands between the form and the colon,
since the line break that would go with it cannot be joined beside one, and
where a directive splits the form, as `%%{init:{}}%%` splits
`%%%{init:{}}%%%{!}%%`.

[fixture: radar/header/header-hidden-colon] [fixture:
radar/header/colon-after-two-hidden-form-lines-kept] [fixture:
radar/header/colon-before-comment-after-hidden-form-kept] [fixture:
radar/header/colon-after-a-comment-after-hidden-form-kept] [fixture:
radar/header/colon-before-comment-after-directive-of-init-kept] [fixture:
radar/header/colon-before-directive-after-hidden-form-removed] [fixture:
radar/header/colon-after-a-directive-after-hidden-form-kept] [fixture:
radar/header/colon-after-a-form-that-a-directive-splits-kept]

[fixture: radar/header/colon-after-directive-space-before-comment] [fixture:
radar/header/colon-after-two-directives-space-before-comment] [fixture:
radar/header/colon-between-touching-directives-dropped] [fixture:
radar/header/colon-before-comment-dropped] [fixture:
radar/header/colon-spaced-both-sides-before-comment] [fixture:
radar/header/colon-spaced-both-sides-before-directive] [fixture:
radar/header/colon-dropped-before-hidden-form-touching] [fixture:
radar/header/colon-before-spaced-hidden-form-after-directive-dropped] [fixture:
radar/header/colon-between-directives-before-spaced-hidden-form-dropped]
[fixture:
radar/header/colon-between-directives-before-touching-hidden-form-dropped]
[fixture: radar/header/colon-before-multiline-directive-and-hidden-form-dropped]

A comment that starts with `%%{` is printed that way too, where the line without
the colon has a space before the directive: `radar-beta%%{x}%%:%%{%%{y}%%z` is
printed `radar-beta %%{x}%% %%{%%{y}%%z`.

[fixture: radar/header/colon-before-percent-brace-comment-dropped]

[fixture: radar/header/colon-after-unclosed-directive-kept] [fixture:
radar/header/colon-removed] [fixture:
radar/header/colon-unclosed-directive-kept] [fixture:
radar/header/colon-yaml-kept] [fixture:
radar/header/colon-directive-before-hidden-yaml-kept] [fixture:
radar/header/joined-empty] [fixture:
radar/header/colon-spaced-before-directive-dropped] [fixture:
radar/header/colon-spaced-before-colon-dropped] [fixture:
radar/header/colon-tabs-around-directive-dropped] [fixture:
radar/header/colon-two-spaced-directives-dropped] [fixture:
radar/header/directive-no-colon-space-kept] [fixture:
radar/header/colon-between-directives-dropped] [fixture:
radar/header/directives-no-colon-space-between-kept]

[fixture: radar/header/join-separated-empty-alternative]

[fixture: radar/header/bare-inline]

[fixture: radar/header/joined-inline]

[fixture: radar/header/join-separated-inline-alternative]

[fixture: radar/header/inline-title]

[fixture: radar/header/inline-a11y]

[fixture: radar/header/inline-block]

[fixture: radar/header/header-hidden-colon]

[fixture: radar/header/header-global-colon]

[fixture: radar/header/header-comment]

[fixture: radar/header/hidden-yaml-before-header-colon]

[corpus fixture: radar/header-colon-inline]

[corpus fixture: radar/header-separated-colon]

[corpus fixture: radar/header-repeated]

[corpus fixture: radar/header-colon-newline]

[corpus fixture: radar/spec-radar-test-ts-f0d1a74d]

Input (escaped): `"radar-beta : curve trial{4}\n"`.

Output
([header/join-separated-inline-alternative-output.mmd](../tests/fixtures/radar/header/join-separated-inline-alternative-output.mmd)):

```mmd
radar-beta
  curve trial {4}
```

### Indentation

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts ordinary
statements, standalone comments and Root directives one configured step below
the header, as Prettier prints the lines inside a block. The default is two
spaces; tabWidth four uses four spaces, and tabWidth zero uses zero spaces
because columns have no grammatical meaning. useTabs uses one tab, even at width
zero. Prettier prints a nested block of JavaScript with no indentation at
`--tab-width 0`, and with one tab per level at `--use-tabs`, also at
`--tab-width 0`. Entry continuation lines use two steps; written value columns,
hidden interiors/closers and the hidden forms of a retained prefix keep their
own rules. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts entry
continuation lines one level deeper than the line that opens their braced list,
two levels below the header, as Prettier prints the lines inside a block.

[fixture: radar/indentation/indent-two]

[fixture: radar/indentation/indent-four]

[fixture: radar/indentation/indent-zero]

[fixture: radar/indentation/indent-tabs]

[fixture: radar/indentation/zero-tabs]

Input (escaped): `"radar-beta\naxis North\nticks 7\n"`.

Options: `{"tabWidth": 4}`.

Output
([indentation/indent-four-output.mmd](../tests/fixtures/radar/indentation/indent-four-output.mmd)):

```mmd
radar-beta
    axis North
    ticks 7
```

### Statements one per line

Print each ordinary axis, curve, options or common statement on its own line to
expose the authored statement units. The line that a statement stands on is no
place of rule 1, so
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
decides, as [er](./er.md#statements-one-per-line),
[gantt](./gantt.md#statements-one-per-line), and
[journey](./journey.md#statements-one-per-line) print each statement on a line
of its own, where no other rule keeps it as written (a line that holds a `;`
keeps its statements together where breaking it would change which `;` the line
rule ignores, and in the other cases that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) names; see also
[Semicolons](#semicolons)). A keyword's comma group remains one statement; never
duplicate its keyword. For spaces and tabs, rule 1 prints the comma of a list
with no space before it and one after it (`class A,B c` is printed
`class A, B c` in an ER diagram, one statement on one line), so a group stays on
one line, and splitting it would replace each comma by a line break and a
repeated keyword. Adjacent options without a comma are separate statements,
including `ticks 7max 8`. A common line owns apparent keywords through physical
EOL. Empty descriptions remain statements.

[fixture: radar/statements-one-per-line/all-inline-kinds] [fixture:
radar/statements-one-per-line/line-rule-semicolon-keeps-statements-together]
[fixture: radar/statements-one-per-line/semicolon-line-broken] [fixture:
radar/statements-one-per-line/dropped-ignored-semicolon-after-a-curve-splits-line]

[fixture: radar/statements-one-per-line/line-owns-keywords]

[fixture: radar/statements-one-per-line/empty-block-interleaved]

[corpus fixture: radar/gram-inline-statements]

[corpus fixture: radar/tail-axis-semicolon]

Input (escaped):
`"radar-beta axis North axis South curve one{1}curve two{2}ticks 7 max 9 min 2 showLegend false graticule polygon\n"`.

Output
([statements-one-per-line/all-inline-kinds-output.mmd](../tests/fixtures/radar/statements-one-per-line/all-inline-kinds-output.mmd)):

```mmd
radar-beta
  axis North
  axis South
  curve one {1}
  curve two {2}
  ticks 7
  max 9
  min 2
  showLegend false
  graticule polygon
```

### Groups and commas

Put one ordinary space between a group keyword and its first member.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one ordinary
space for spaces and tabs between a group keyword and its first member, as
Prettier prints `return  x` as `return x;`. A comma has no space before it and
one after it, in axis, curve, options and entry lists.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that form for
spaces and tabs, as Prettier prints `f(a ,b)` as `f(a, b);`. This makes lists
consistent with xychart and quadrant. Do not insert visible newlines into
axis/curve/options groups: those grammars reject them. A gap that holds a global
directive is printed as under [Global directives](#global-directives), and a gap
that holds a hidden form keeps its written contact, a run of spaces and tabs
after the form being printed as one space (see [Hidden forms](#hidden-forms)):
removing the space between `%%{!x}%%` and the comma in
`axis North %%{!x}%% , South` makes every version that counts draw the chart
without the `South` axis (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: radar/groups-and-commas/axis-comma]

[fixture: radar/groups-and-commas/curve-comma]

[fixture: radar/groups-and-commas/options-comma]

[fixture: radar/groups-and-commas/entry-comma]

[fixture: radar/groups-and-commas/hidden-before-comma-gap-kept]

[corpus fixture: radar/gram-axis-before-comma-visible]

[corpus fixture: radar/gram-curve-newline-comma]

[corpus fixture: radar/gram-option-comma-trailing]

[corpus fixture: radar/gram-entry-newline-before-comma]

Input (escaped): `"radar-beta\naxis North [\"N\"] ,\tSouth , East\n"`.

Output
([groups-and-commas/axis-comma-output.mmd](../tests/fixtures/radar/groups-and-commas/axis-comma-output.mmd)):

```mmd
radar-beta
  axis North["N"], South, East
```

### Labels

Print attached labels as `axis A["label"]` and `curve c['label']`: ordinary gaps
before `[`, after `[` and before `]` are empty. For spaces and tabs, rule 1
gives none inside the brackets (`f( a )` is printed `f(a)` in its table) and
none before the `[` (`x [ 0 ];` is printed `x[0];`, and its table gives
`service a (server) [A]` of an architecture diagram as the example of the `[` of
an index), and [architecture](./architecture.md#declaration-spacing) and
[er](./er.md#entities) print the brackets of a label touching their name
(`service a  [ A ]` is printed `service a[A]`, and `A  [ "x" ]` is printed
`A["x"]`). This makes the label read with its name. Keep absent labels distinct
from empty quoted labels: removing an empty label changes the ID fallback (see
[Quotes](#quotes)). Quote interiors are values, not component spacing, and
hidden/global boundaries take precedence.

[fixture: radar/labels/axis-double-brackets]

[fixture: radar/labels/curve-single-brackets]

[fixture: radar/labels/empty-and-absent-label]

Input (escaped): `"radar-beta\naxis North \t[ \t\"North label\"\t ]\n"`.

Output
([labels/axis-double-brackets-output.mmd](../tests/fixtures/radar/labels/axis-double-brackets-output.mmd)):

```mmd
radar-beta
  axis North["North label"]
```

### Curve braces

Print the braces of a curve of values only tight inside, `c {1, 2}`, and the
braces of a curve of named entries with one space inside each end,
`c["C"] { A: 1, B: 2 }`, with one space before the opening brace in both. That
brace opens the values of the curve, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts one space before
it, as Prettier prints `return  {a: 1}` as `return { a: 1 };`; the examples of
the documentation of mermaid.js write the brace against the name, but their
spelling decides only where rule 1 gives no form. The `[` that opens the title
of a curve touches the name. A curve named `radar-beta` with no title keeps its
brace against the name, since mermaid.js reads the name and a space as the
header and rejects `curve radar-beta {1}`. A list of named entries is the kind
of braces that Prettier prints as an object, `{ a: 1, b: 2 }`, and a list of
values is the kind it prints as an array, `[1, 2, 3]`. A named entry without a
colon (`{ A 1, B 2 }`) is a named entry too. The colon of a named entry is the
colon of a key: the entry gives its axis one value, so none stands before it and
one follows (step 2 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)). These are
entry braces; description-block spacing uses the shared description rule.

[fixture: radar/curve-braces/brace-tight] [fixture:
radar/curve-braces/curve-named-as-the-header]

[fixture: radar/curve-braces/label-before-brace]

[fixture: radar/curve-braces/named-entries-space-inside]

[fixture: radar/curve-braces/named-entries-padding-collapsed]

[fixture: radar/curve-braces/named-and-value-curves-in-one-statement]

[fixture: radar/curve-braces/named-entries-directive-after-brace]

Input (escaped): `"radar-beta\ncurve trial \t{ \t4, 5 \t}\n"`.

Output
([curve-braces/brace-tight-output.mmd](../tests/fixtures/radar/curve-braces/brace-tight-output.mmd)):

```mmd
radar-beta
  curve trial {4, 5}
```

### Multi-line statements

Join entry newlines where the grammar reads them as whitespace: after `{`, after
a comma and before `}`. Positional and named lists without comments or
directives then fit on one line, as in
[xychart](./xychart.md#multi-line-statements) and
[quadrant](./quadrant.md#multi-line-statements).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) prints a line break
after a comma as it prints a space there. Never add a newline before a comma or
inside a named entry, where mermaid.js rejects one. Keep newlines holding
comments, those before a line that starts with a Root directive, and the one
after a Root directive on a line of its own, and join the others of the same
list, so that the lines that no comment or directive stands beside are printed
as in a list without them: `curve t{4,`, `5,`, `%% c`, and `6}` on lines of
their own are printed `curve t {4, 5,`, `%% c`, and `6}`. A `;` outside
directives, also one in a label or in a comment, keeps every line break of its
statement. Ordinary continuation lines and comments use two indentation steps,
while a separate `}` aligns with the line that holds the `{`. A comment takes
the rest of its line, so joining the next entry onto it would put the entry into
the comment. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the
entries inside the braced list one level deeper than the statement that opens it
and the separate `}` at the level of that statement, as Prettier prints the
lines inside a block, with the closing line at the level of the opening line. A
comment or Root directive line between entries of the same depth stands at their
level, as Prettier prints a comment line at the level of the lines around it.
The line break after a Root directive that ends a line is joined, also beside
comments and other directives (see
[Line breaks after a directive](./compatibility.md#line-breaks-after-a-directive)):
`curve t{%%{x}%%` with `4}` on the next line is printed `curve t {%%{x}%%4}`.
Hidden boundaries, value lines and protected semicolon segments remain written,
including their continuation columns. No continuation indentation is added
inside a protected segment; ordinary spacing still applies after it. So a list
whose `}` shares its line with another statement's `;` stays as written where
joining its lines can change which `;` the line rule of mermaid.js ignores, as
`curve c["style:#a"]{`, `1`, and `} title tail;` on lines of their own do: rule
1 would put that last line at the level of the opening line, which the protected
line cannot take, and indenting the entries alone would leave the `}` by itself
at the left edge, where it is hard to see which line it closes
([Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form);
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)). Shared joining
checks also keep a terminal line containing another statement's semicolon:
joining a preceding style-like label could change that statement's Db, and every
version of mermaid.js that counts draws different title text (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: radar/multi-line-statements/entry-newlines-beside-comment-only]
[fixture: radar/multi-line-statements/semicolon-in-a-label-keeps-entry-lines]
[fixture: radar/multi-line-statements/semicolon-in-a-comment-keeps-entry-lines]
[fixture:
radar/multi-line-statements/entry-newlines-beside-directive-holding-semicolon]
[fixture: radar/multi-line-statements/leading-trailing-entry-lines]

[fixture: radar/multi-line-statements/entry-after-a-directive-at-line-end]

[fixture: radar/multi-line-statements/other-newlines-beside-a-directive]

[fixture: radar/multi-line-statements/positional-after-comma]

[fixture: radar/multi-line-statements/named-after-comma]

[fixture: radar/multi-line-statements/entry-comment-after-comma]

[fixture: radar/multi-line-statements/entry-inline-comment]

[fixture: radar/multi-line-statements/entry-global-lines]

[fixture: radar/multi-line-statements/trailing-entry-comment]

[fixture: radar/multi-line-statements/leading-entry-comment]

[fixture: radar/multi-line-statements/named-outer-multiline-kept]

[fixture: radar/multi-line-statements/named-comment-after-comma]

[fixture: radar/multi-line-statements/semicolon-terminal-line] [fixture:
radar/multi-line-statements/semicolon-terminal-line-beside-directive-holding-semicolon]

[fixture: radar/multi-line-statements/protected-semicolon-later-curve-label]

[fixture: radar/multi-line-statements/protected-semicolon-entry-comment]

[fixture: radar/multi-line-statements/protected-semicolon-named-entries]

[fixture: radar/multi-line-statements/protected-semicolon-after-opening-brace]

[fixture: radar/multi-line-statements/protected-semicolon-before-closing-brace]

[fixture: radar/multi-line-statements/protected-semicolon-written-indentation]

[fixture: radar/multi-line-statements/protected-semicolon-tabs]

[fixture: radar/multi-line-statements/protected-semicolon-first-line-semicolon]

[fixture: radar/multi-line-statements/protected-semicolon-zero-width]

[fixture: radar/multi-line-statements/protected-semicolon-hidden-suffix]

[fixture: radar/multi-line-statements/protected-semicolon-root-directive]

[fixture: radar/multi-line-statements/protected-semicolon-same-line-suffix-gap]

[fixture:
radar/multi-line-statements/protected-semicolon-semicolon-with-hidden-gap]

[fixture:
radar/multi-line-statements/protected-semicolon-later-semicolon-blank-lines]

[corpus fixture: radar/gram-entry-newline-before-comma]

[corpus fixture: radar/gram-named-entry-line-before-comma]

[corpus fixture: radar/gram-detailed-line-after-colon]

Input (escaped): `"radar-beta\ncurve trial{4,\n%% entry note\n5\n}\n"`.

Output
([multi-line-statements/entry-comment-after-comma-output.mmd](../tests/fixtures/radar/multi-line-statements/entry-comment-after-comma-output.mmd)):

```mmd
radar-beta
  curve trial {4,
    %% entry note
    5}
```

### Named entries

A named entry is printed as `A: 1`, with no ordinary space before the colon and
one after it, also where it was written `A 1`. The examples in the documentation
of the pinned mermaid.js write such an entry with the colon three times and
never without it, so [rule 3](./printed-form.md#3-a-spelling) gives the colon,
and the row "The colon of a key" of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives its spacing, as
Prettier prints JavaScript `x = {A :1};` as `x = { A: 1 };`. `North 4` and
`North: 4` give the same Db and figure in the versions that count (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The axes named `accTitle` and `accDescr` keep their entries as written, with one
space and no alignment where no colon was written, as the "Values that follow
one another" row of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)
gives it: with a colon, mermaid.js reads the name as the start of an
accessibility line, and every version that counts rejects
`curve c{ accTitle: 1, accDescr 2 }` (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).

[fixture: radar/named-entries/named-colon-gap]

[fixture: radar/named-entries/named-no-colon-gap]

[fixture: radar/named-entries/mixed-colon-spelling]

[fixture: radar/named-entries/accessibility-identifiers] [fixture:
radar/named-entries/colon-added-before-directive]

Input (escaped):
`"radar-beta\naxis North,South\ncurve trial{North 4,South:5}\n"`.

Output
([named-entries/mixed-colon-spelling-output.mmd](../tests/fixtures/radar/named-entries/mixed-colon-spelling-output.mmd)):

```mmd
radar-beta
  axis North, South
  curve trial { North: 4, South: 5 }
```

### Numbers

Print NumericLiteral source spans in entries and ticks/max/min. A plain decimal
is printed in the shortest form (`1.50` is `1.5`, `5.00` is `5`; see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)).
The zeros at the start of the integer part are left out (`007.0` is `7`).
Preserve rounded precision, subnormals, underflow and overflow. Reprinting
double values can produce exponents or Infinity, which radar's number grammar
rejects.

[fixture: radar/numbers/shortest-form]

[fixture: radar/numbers/leading-zeros]

[fixture: radar/numbers/raw-number-forms]

[fixture: radar/numbers/raw-option-numbers]

[corpus fixture: radar/db-number-rounded]

[corpus fixture: radar/db-number-subnormal]

[corpus fixture: radar/db-number-underflow]

[corpus fixture: radar/db-number-overflow]

[corpus fixture: radar/db-option-overflow]

Input (escaped):
`"radar-beta\ncurve trial{0004.5000,9007199254740993,0.12345678901234567890,0}\n"`.

Output
([numbers/raw-number-forms-output.mmd](../tests/fixtures/radar/numbers/raw-number-forms-output.mmd)):

```mmd
radar-beta
  curve trial {4.5, 9007199254740993, 0.12345678901234567890, 0}
```

### Options

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one ordinary
space for spaces and tabs between an option keyword and its value, as Prettier
prints `return  x` as `return x;`. Keep fixed lowercase boolean/graticule words,
numeric spellings, comma groups and every repeated assignment in source order:
the numbers are under [Numbers](#numbers), the commas under
[Groups and commas](#groups-and-commas), and the order and the repeated
assignments under [Source order](#source-order). Do not substitute effective
defaults. A `ticks` above 32 stays as written: 11.7.0 draws `ticks 40` and
`ticks 32` differently. A `min` above the `max` stays as written too: exchanging
the two draws the curve at other places in every version that counts (for both,
see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Radar drawing configuration does not supply these statement values.

[fixture: radar/options/option-gaps]

[fixture: radar/options/adjacent-numeric-option]

[fixture: radar/options/adjacent-boolean-option]

[fixture: radar/options/option-repetitions]

[fixture: radar/options/min-max-order-kept] [fixture:
radar/options/ticks-above-cap-kept]

[corpus fixture: radar/db-ticks-cap-fraction]

[corpus fixture: radar/config-drawing-only]

[corpus fixture: radar/config-frontmatter-options-cannot-reject]

Input (escaped):
`"radar-beta\nshowLegend\t false,ticks\t7,max  8,min\t2,graticule\tpolygon\n"`.

Output
([options/option-gaps-output.mmd](../tests/fixtures/radar/options/option-gaps-output.mmd)):

```mmd
radar-beta
  showLegend false, ticks 7, max 8, min 2, graticule polygon
```

### Quotes

Keep each label's complete StringLiteral source span: empty text, escapes, HTML,
entities and hidden-looking text, with a run of spaces and tabs inside the text
printed as one space, and a text of spaces and tabs only printed as one space:
`["   "]` is printed `[" "]`. Between two words of the text,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the one space
(see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
A string between `'` is printed between `"`, unless its text holds a `'`, a `"`,
a line break, U+2028, U+2029, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. [Rule 3](./printed-form.md#3-a-spelling) gives
`"`, and not the option: the examples in the documentation of mermaid.js write
408 of the 409 strings of the diagram types that read a string between `'`
between `"` (see [Strings between `"`](./compatibility.md#strings-between-)). A
string also stays between `'` where mermaid.js would read the added `"` as part
of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Removing an empty
label changes the ID fallback. The quotes around `["<b>N</b> &amp; #35;"]` stay
because the pinned mermaid.js rejects the bare label `[<b>N</b> &amp; #35;]` at
the opening `<`.

[fixture: radar/quotes/single-quote-sensitive-kept] [fixture:
radar/quotes/quotes-and-empty]

[fixture: radar/quotes/padding-label]

[fixture: radar/quotes/escape-label]

[fixture: radar/quotes/label-html-entity]

[fixture: radar/quotes/hidden-looking-label]

[fixture: radar/quotes/whitespace-only-labels]

Input (escaped):
`"radar-beta\naxis North['single \"other\"'],South[\"double 'other'\"],East[\"\"]\ncurve trial['']{1,2,3}\n"`.

Options: `{"singleQuote": true}`.

Output
([quotes/quotes-and-empty-output.mmd](../tests/fixtures/radar/quotes/quotes-and-empty-output.mmd)):

```mmd
radar-beta
  axis North['single "other"'], South["double 'other'"], East[""]
  curve trial[""] {1, 2, 3}
```

### Title

Use the shared common-line layout, except as the paragraphs below and the
[Semicolons](#semicolons) section state: trim common-whitespace edges and put
one space before a nonempty value; null/whitespace-only values print `title`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space
between a keyword and its text, as Prettier prints `return  x` as `return x;`,
and Prettier ends no line with spaces or tabs. The one-space form that
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives applies to
spaces and tabs. This removes equivalent exterior padding while retaining
internal spelling, quotes and apparent keywords, apart from a run of spaces and
tabs inside the value, which is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Never take a value from the next physical line, including across comments or
directives. A `;` after the text of a title or of an accessibility line stays
where the text holds it. Where the line rule of mermaid.js does not apply to the
line, as in `title T;` and `title T;;` alone on their lines, the text holds the
`;`, and the text with and without it differs in the Db of the pinned version
and in the drawn text. Where the rule applies to the line (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)), it ignores a
single `;`, which the text does not hold and which is left out where
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says
(`title style:#red;` is printed `title style:#red`); where two `;` follow, it
ignores the last, and removing one makes it ignore another (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)).

A title, an `accTitle:` line, and an `accDescr:` line end before a comment line
that follows a U+2028 or a U+2029 on them where the line right after the comment
lines holds no text (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)):
the rules of this section print the line that is left, and the comment line
stands on a line of its own.

Where a title has text and no directive stands before its text or inside it, and
no U+2028 or U+2029 stands inside the text, the directives that end it are
printed as follows, by what stands before them and after them, except for a line
with directives in any of these cases: it holds a `;` outside a comment and
outside the directives from its first directive on; it holds a `;` inside a
comment and a U+2028 or U+2029; a U+2028 or U+2029 stands after its first
directive outside a directive that a `}%%` closes, or inside one that is not
closed; or a line between it and the next statement holds a `;` inside a
comment. A wide space is one of U+000B, U+000C, U+00A0, U+1680, U+2000 to
U+200A, U+202F, U+205F, U+3000, and U+FEFF. Where item 6 splits a line, none of
the other items applies to it:

- Where only spaces and tabs, or nothing, stand before the directives, no
  directive that is not closed holds a U+2028 or a U+2029, and nothing but
  spaces and tabs follow the last one, one space is printed before each
  directive that has spaces or tabs before it, and the spaces and tabs after the
  last one are left out, whatever the spaces and tabs at the end of the line. A
  `;` in the text before the first directive is part of the text and changes
  nothing here: `title T;  %%{x}%%  %%{y}%%` is printed
  `title T; %%{x}%% %%{y}%%`.
  [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form:
  Prettier prints JavaScript `x = 1  /* a */  /* b */  ` with one space before
  each comment and none at the end of the line.

  [fixture: title/title-semicolon-in-the-text-then-directives]

- Where a wide space stands before the directives, they touch one another, and
  the end of the line or a comment touches the last one, the character is
  printed as one space with the rest of its run.
- Where a wide space stands before the directives and spaces or tabs and another
  directive or a comment follow the first one, the character stays, and each run
  of spaces and tabs after it before a directive or the comment is printed as
  one space.
- Where a U+2028 or U+2029 stands before the directives and no comment follows
  the last one, the character is printed as one space with the spaces and tabs
  beside it, each run of spaces and tabs before a further directive is printed
  as one space, and the spaces and tabs after the last directive are left out:
  mermaid.js removes the directives and trims the text, and the one space
  separates the text from them without a hidden line or paragraph boundary.

  [test: U+2028 before a directive that a space and another directive follow in
  a title of a radar chart] [test: a U+2028 before two directives that spaces
  separate, the text ends, in a title of a radar chart]

- Where a U+2028 or U+2029 stands before the directives, a comment follows the
  last one, and the line right after the comment lines holds text, as a
  statement does: the comment region joins that line to the title (see
  [A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)).
  The line stays as written through it, since mermaid.js reads it as a part of
  the title, and would draw what a statement there declares were a space or a
  line break in place of the character. A line of U+0085, U+180E, or a `;`
  outside a comment and a directive holds text too and declares nothing: it
  stays as written because mermaid.js rejects the text with a line break in
  place of the character.
- Where the text stands before the directives and a wide space stands between
  two of them, the line stays as written, whatever follows the last one.
- Where the text stands before the directives and a wide space stands after the
  last one, also after spaces or tabs, the line stays as written, whatever
  follows the character. A title with a directive inside its text stays as
  written too.

Where a comment follows the last directive, no U+2028 or U+2029 stands between
the text and the comment, none of the excluded cases above applies to the line,
and neither of items 7 and 8 applies, a run of spaces and tabs before each
directive and before the comment is printed as one space, also where the comment
holds a `;` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves out the spaces
at the end of the line (item 1), as Prettier ends no line with whitespace.

Where a U+2028 or U+2029 stands inside the text of a title with no directive
before or inside the text, or the value holds directives only, and none of the
excluded cases above applies to the line, the spaces and tabs at the end of the
line are left out first, and the line that is left decides how it is printed.
Item 6 splits it where that item says so. Otherwise the following lines stay as
written, apart from one space before a comment that touches a directive, and
items 3 and 5 do not apply to them:

[fixture: title/title-of-directives-only] [test: a U+2028 inside a title or
accessibility line that one directive ends]

- A line with a U+2028 or U+2029 inside the text, or a line of directives only
  that has a wide space and no U+2028 or U+2029 before the first directive, or a
  U+2028 or U+2029 before it and a comment after the last one, where spaces,
  tabs, or wide spaces stand after the first directive, outside the directives
  and the comment.

  [test: a U+2028 inside a title or accessibility line that two spaced
  directives end] [test: U+2028 before two spaced directives of a title or
  accessibility line] [test: a no-break space before two spaced directives of a
  title or accessibility line] [test: wide spaces after the first directive that
  ends a title or accessibility text with a U+2028] [test: wide spaces before
  and after a directive of a title or accessibility line of directives only]
  [test: a comment that touches the second of two spaced directives of a title
  or accessibility line]

- Any other line of directives only, where spaces or tabs stand between two
  directives, or between the last one and a comment, and no wide space stands
  after the first directive, outside the directives and the comment.

  [fixture: title/title-of-directives-only] [test: a wide space in the comment
  of a title or accessibility line of directives only]

In a line of directives only with no wide space, U+2028, or U+2029 before the
first directive and a wide space after it, outside the directives and the
comment, the line stays as written from that wide space on, apart from one space
before a comment that touches a directive. Where two or more spaces or tabs
follow `title` in such a line, one space is printed before each directive that
stands before that wide space, also where it touches the one before, and spaces
and tabs between the last of those directives and the wide space are one space.

[test: touching directives before a wide space of a title or accessibility line]
[test: spaces before a wide space after the directives of a title or
accessibility line] [test: spaces after a wide space between the directives of a
title or accessibility line] [test: a comment that touches a directive after a
wide space of a title or accessibility line] [test: one space after the keyword
before a wide space between the directives of a title or accessibility line]

In a line of directives only with a U+2028 or U+2029 before the first directive
and no comment, each run of whitespace that holds one of these characters is
printed as one space, the whitespace at the end of the line is left out, and the
other runs stay: `title`, a space, U+2028, `%%{x}%%`, two spaces, and `%%{y}%%`
is printed `title %%{x}%%`, two spaces, and `%%{y}%%`. mermaid.js draws no title
for such a line, so a space in the place of the character draws the same.

[test: U+2028 before two spaced directives of a title or accessibility line]

The other items print every other line as they print a line of any other text,
so each run of spaces and tabs before a directive, the one after the keyword
included, is one space.

[fixture: title/title-of-directives-only]

Where no U+2028 or U+2029 stands in the line, a `;` inside its comment makes no
difference to it, so a line that holds one only there is printed under the items
above, unless a line between it and the next statement holds a `;` inside a
comment.

Where the text of a title starts with a directive, or with directives that touch
one another, after the one space or tab that follows the keyword, and the rest
of the line holds no directive, comment, `;`, wide space, U+2028, or U+2029, and
none of the excluded cases above applies to the line, the spaces and tabs
between the directives and the rest of the text are printed as one space, and
the spaces and tabs at the end of the line are left out: `title %%{x}%%  T  ` is
printed `title %%{x}%% T`, and `title %%{x}%%%%{y}%%  T  ` is printed
`title %%{x}%% %%{y}%% T`. A directive is a block comment between the keyword
and the text, and Prettier prints one space on each side of a block comment
between two things: it prints `x = a/* c */+b` as `x = a /* c */ + b;`.
mermaid.js removes the directives before it reads the text, and it draws the
title without the whitespace at its start (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: title/title-directives-end-blanks-dropped] [fixture:
title/title-directives-end-tabs-dropped] [fixture:
title/title-directives-in-the-text-kept] [fixture:
title/title-directives-end-before-comment-line-and-empty-line] [fixture:
title/title-directives-then-comment] [fixture:
title/title-directives-end-at-the-end-of-the-text] [fixture:
radar/title/title-edge-trim] [fixture: radar/title/title-lone-semicolon-kept]
[fixture: radar/title/title-directive-semicolon-kept] [fixture:
radar/title/title-two-semicolons-kept] [fixture:
radar/semicolons/released-output-not-stated-semicolon-selected-kept] [fixture:
radar/semicolons/title-single-ignored-semicolon-dropped] [test: a no-break space
after the last directive of a title of a radar chart] [test: U+3000 after the
last directive of a title of a radar chart] [test: U+2028 after the last
directive of a title of a radar chart] [test: U+2029 after the last directive of
a title of a radar chart] [test: a space and a no-break space after the last
directive of a title of a radar chart] [test: a no-break space after the last of
two directives of a title of a radar chart] [test: a no-break space before the
directive that ends a title of a radar chart] [test: U+3000 before the directive
that ends a title of a radar chart] [test: a space, a no-break space, and a
space before the directive that ends a title of a radar chart] [test: a no-break
space before two directives that touch and end a title of a radar chart] [test:
a no-break space before a directive that a comment touches in a title of a radar
chart] [test: U+2028 before the directive that ends a title of a radar chart]
[test: U+2029 before the directive that ends a title of a radar chart] [test: a
no-break space before a directive that a space and another directive follow in a
title of a radar chart] [test: U+3000 before a directive that a space and a
comment follow in a title of a radar chart] [test: a tab and a no-break space
after the last directive of a title of a radar chart] [test: U+3000 before a
directive that a comment touches in a title of a radar chart] [test: U+3000
before two directives that touch and end a title of a radar chart] [test: U+3000
before a directive that a space and another directive follow in a title of a
radar chart] [test: a no-break space before a directive that a space and a
comment follow in a title of a radar chart] [test: a no-break space between two
directives that end a title of a radar chart] [test: U+3000 between two
directives that end a title of a radar chart] [test: a no-break space between
two directives, spaces after the last, in a title of a radar chart] [test:
U+3000 between two directives, spaces after the last, in a title of a radar
chart] [test: U+2028 before two directives that touch and end a title of a radar
chart] [test: U+2029 before two directives that touch and end a title of a radar
chart] [test: U+2028 before the last directive, a space and a tab after it, in a
title of a radar chart] [test: U+2029 before the last directive, a space and a
tab after it, in a title of a radar chart] [test: U+2028 before a directive that
a space and another directive follow in a title of a radar chart] [test: U+2029
before a directive that a space and another directive follow in a title of a
radar chart] [test: U+2028 between two directives that end a title of a radar
chart] [test: U+2029 between two directives that end a title of a radar chart]
[test: U+2028 between two directives, spaces after the last, in a title of a
radar chart] [test: U+2029 between two directives, spaces after the last, in a
title of a radar chart] [test: a space, a tab, and a no-break space after the
last directive of a title of a radar chart] [test: a space, a tab, and U+3000
after the last directive of a title of a radar chart] [test: a space, a tab, and
U+2028 after the last directive of a title of a radar chart] [test: a space, a
tab, and U+2029 after the last directive of a title of a radar chart] [test: a
semicolon before the directive of a title of a radar chart, spaces after it]
[test: a semicolon and spaces before the directive that ends a title of a radar
chart] [test: a semicolon after the last directive of a title of a radar chart,
spaces around it] [test: a semicolon before the directive of a title of a radar
chart, a tab after it] [test: a semicolon and a no-break space before the
directive of a title of a radar chart, spaces after it] [test: a semicolon and a
no-break space before the directive that ends a title of a radar chart] [test: a
semicolon touching the last directive of a title of a radar chart] [test: U+000B
before the directive that ends a title of a radar chart] [test: U+000C before
the directive that ends a title of a radar chart] [test: U+1680 before the
directive that ends a title of a radar chart] [test: U+2000 before the directive
that ends a title of a radar chart] [test: U+2001 before the directive that ends
a title of a radar chart] [test: U+2002 before the directive that ends a title
of a radar chart] [test: U+2003 before the directive that ends a title of a
radar chart] [test: U+2004 before the directive that ends a title of a radar
chart] [test: U+2005 before the directive that ends a title of a radar chart]
[test: U+2006 before the directive that ends a title of a radar chart] [test:
U+2007 before the directive that ends a title of a radar chart] [test: U+2008
before the directive that ends a title of a radar chart] [test: U+2009 before
the directive that ends a title of a radar chart] [test: U+200A before the
directive that ends a title of a radar chart] [test: U+202F before the directive
that ends a title of a radar chart] [test: U+205F before the directive that ends
a title of a radar chart] [test: U+FEFF before the directive that ends a title
of a radar chart] [test: U+000B before two directives that touch and end a title
of a radar chart] [test: U+000B before a directive that a comment touches in a
title of a radar chart] [test: U+000B between two directives that end a title of
a radar chart] [test: U+000B after the last directive of a title of a radar
chart] [test: a semicolon and U+000B before the directive that ends a title of a
radar chart] [test: U+000C before two directives that touch and end a title of a
radar chart] [test: U+000C before a directive that a comment touches in a title
of a radar chart] [test: U+000C between two directives that end a title of a
radar chart] [test: U+000C after the last directive of a title of a radar chart]
[test: a semicolon and U+000C before the directive that ends a title of a radar
chart] [test: U+1680 before two directives that touch and end a title of a radar
chart] [test: U+1680 before a directive that a comment touches in a title of a
radar chart] [test: U+1680 between two directives that end a title of a radar
chart] [test: U+1680 after the last directive of a title of a radar chart]
[test: a semicolon and U+1680 before the directive that ends a title of a radar
chart] [test: U+2000 before two directives that touch and end a title of a radar
chart] [test: U+2000 before a directive that a comment touches in a title of a
radar chart] [test: U+2000 between two directives that end a title of a radar
chart] [test: U+2000 after the last directive of a title of a radar chart]
[test: a semicolon and U+2000 before the directive that ends a title of a radar
chart] [test: U+2001 before two directives that touch and end a title of a radar
chart] [test: U+2001 before a directive that a comment touches in a title of a
radar chart] [test: U+2001 between two directives that end a title of a radar
chart] [test: U+2001 after the last directive of a title of a radar chart]
[test: a semicolon and U+2001 before the directive that ends a title of a radar
chart] [test: U+2002 before two directives that touch and end a title of a radar
chart] [test: U+2002 before a directive that a comment touches in a title of a
radar chart] [test: U+2002 between two directives that end a title of a radar
chart] [test: U+2002 after the last directive of a title of a radar chart]
[test: a semicolon and U+2002 before the directive that ends a title of a radar
chart] [test: U+2003 before two directives that touch and end a title of a radar
chart] [test: U+2003 before a directive that a comment touches in a title of a
radar chart] [test: U+2003 between two directives that end a title of a radar
chart] [test: U+2003 after the last directive of a title of a radar chart]
[test: a semicolon and U+2003 before the directive that ends a title of a radar
chart] [test: U+2004 before two directives that touch and end a title of a radar
chart] [test: U+2004 before a directive that a comment touches in a title of a
radar chart] [test: U+2004 between two directives that end a title of a radar
chart] [test: U+2004 after the last directive of a title of a radar chart]
[test: a semicolon and U+2004 before the directive that ends a title of a radar
chart] [test: U+2005 before two directives that touch and end a title of a radar
chart] [test: U+2005 before a directive that a comment touches in a title of a
radar chart] [test: U+2005 between two directives that end a title of a radar
chart] [test: U+2005 after the last directive of a title of a radar chart]
[test: a semicolon and U+2005 before the directive that ends a title of a radar
chart] [test: U+2006 before two directives that touch and end a title of a radar
chart] [test: U+2006 before a directive that a comment touches in a title of a
radar chart] [test: U+2006 between two directives that end a title of a radar
chart] [test: U+2006 after the last directive of a title of a radar chart]
[test: a semicolon and U+2006 before the directive that ends a title of a radar
chart] [test: U+2007 before two directives that touch and end a title of a radar
chart] [test: U+2007 before a directive that a comment touches in a title of a
radar chart] [test: U+2007 between two directives that end a title of a radar
chart] [test: U+2007 after the last directive of a title of a radar chart]
[test: a semicolon and U+2007 before the directive that ends a title of a radar
chart] [test: U+2008 before two directives that touch and end a title of a radar
chart] [test: U+2008 before a directive that a comment touches in a title of a
radar chart] [test: U+2008 between two directives that end a title of a radar
chart] [test: U+2008 after the last directive of a title of a radar chart]
[test: a semicolon and U+2008 before the directive that ends a title of a radar
chart] [test: U+2009 before two directives that touch and end a title of a radar
chart] [test: U+2009 before a directive that a comment touches in a title of a
radar chart] [test: U+2009 between two directives that end a title of a radar
chart] [test: U+2009 after the last directive of a title of a radar chart]
[test: a semicolon and U+2009 before the directive that ends a title of a radar
chart] [test: U+200A before two directives that touch and end a title of a radar
chart] [test: U+200A before a directive that a comment touches in a title of a
radar chart] [test: U+200A between two directives that end a title of a radar
chart] [test: U+200A after the last directive of a title of a radar chart]
[test: a semicolon and U+200A before the directive that ends a title of a radar
chart] [test: U+202F before two directives that touch and end a title of a radar
chart] [test: U+202F before a directive that a comment touches in a title of a
radar chart] [test: U+202F between two directives that end a title of a radar
chart] [test: U+202F after the last directive of a title of a radar chart]
[test: a semicolon and U+202F before the directive that ends a title of a radar
chart] [test: U+205F before two directives that touch and end a title of a radar
chart] [test: U+205F before a directive that a comment touches in a title of a
radar chart] [test: U+205F between two directives that end a title of a radar
chart] [test: U+205F after the last directive of a title of a radar chart]
[test: a semicolon and U+205F before the directive that ends a title of a radar
chart] [test: a semicolon and U+3000 before the directive that ends a title of a
radar chart] [test: U+FEFF before two directives that touch and end a title of a
radar chart] [test: U+FEFF before a directive that a comment touches in a title
of a radar chart] [test: U+FEFF between two directives that end a title of a
radar chart] [test: U+FEFF after the last directive of a title of a radar chart]
[test: a semicolon and U+FEFF before the directive that ends a title of a radar
chart] [test: a semicolon and U+2028 before the directive that ends a title of a
radar chart] [test: a semicolon and U+2029 before the directive that ends a
title of a radar chart] [test: a semicolon and a tab before the directive that
ends a title of a radar chart] [test: a semicolon that the line rule ignores and
spaces before the directive that ends a title of a radar chart] [test: a
semicolon that the line rule ignores before the directive of a title of a radar
chart, spaces after it] [test: a semicolon before the directive of a title of a
radar chart, a space and a comment after it] [test: a semicolon and spaces
before a directive that a comment touches in a title of a radar chart] [test: a
comment that ends with a semicolon after the last directive of a title of a
radar chart] [test: a comment that has a space before its semicolon after the
last directive of a title of a radar chart] [test: a comment that starts with a
semicolon after the last directive of a title of a radar chart] [test: a
semicolon inside the directive that ends a title, spaces after it, of a radar
chart] [test: a semicolon inside the directive that ends a title, spaces and a
comment after it, of a radar chart] [test: a semicolon inside the directive that
ends a title, a space and a comment after it, of a radar chart] [test: a
semicolon inside the last of two directives that end a title, spaces after it,
of a radar chart] [test: a semicolon inside the first of two directives that end
a title, spaces between them, of a radar chart] [test: a semicolon inside the
first of two directives that end a title, a space between them, of a radar
chart] [test: a semicolon inside the only directive that ends a title, spaces
before it, of a radar chart] [test: a semicolon inside the last of two
directives that end a title, spaces before both, of a radar chart] [test: a
semicolon inside a directive that a comment touches in a title, spaces before
the directive, of a radar chart] [test: a semicolon inside the first of two
directives that touch in a title, spaces before them, of a radar chart] [test: a
semicolon inside the directive that ends a title, a no-break space before it, of
a radar chart] [test: a semicolon inside the directive that ends a title, U+2028
before it, of a radar chart] [test: a semicolon in the text, two directives with
spaces between them, a title, of a radar chart] [test: a semicolon in the text,
two directives with a space between them, a title, of a radar chart] [test: a
semicolon and a space before two directives with spaces between them, a title,
of a radar chart] [test: a semicolon in the text, two directives with a tab
between them, a title, of a radar chart] [test: a semicolon in the text, two
directives that touch, spaces before them, a title, of a radar chart] [test: a
semicolon that touches two directives in a title, of a radar chart] [test: a
semicolon that touches the second of two directives in a title, of a radar
chart] [test: a semicolon that touches the first of two directives in a title,
of a radar chart] [test: a semicolon between two directives in a title, spaces
around it, of a radar chart] [test: a semicolon touching the last of two
directives in a title, of a radar chart] [test: a semicolon after the last of
two directives in a title, spaces around it and a comment after it, of a radar
chart] [test: a second semicolon touching the semicolon that the line rule
ignores, spaces and a directive after them, in a title of a radar chart] [test:
a second semicolon touching the semicolon that the line rule ignores, a
directive and spaces after them, in a title of a radar chart] [test: released
output that the document does not state: a second semicolon touching the
semicolon that the line rule ignores, a directive touching them, in a title of a
radar chart] [test: a second semicolon touching the semicolon that the line rule
ignores, a directive that a comment touches, in a title of a radar chart] [test:
a second semicolon touching the semicolon that the line rule ignores, a
directive and a space and a comment, in a title of a radar chart] [test: spaces
and a second semicolon after the semicolon that the line rule ignores, a
directive after them, in a title of a radar chart] [test: a space and a second
semicolon after the semicolon that the line rule ignores, a directive after
them, in a title of a radar chart] [test: a tab and a second semicolon after the
semicolon that the line rule ignores, a directive after them, in a title of a
radar chart] [test: a no-break space and a second semicolon after the semicolon
that the line rule ignores, a directive after them, in a title of a radar chart]
[test: a second semicolon touching the semicolon that the line rule ignores, a
no-break space and a directive after them, in a title of a radar chart] [test: a
second semicolon touching the semicolon that the line rule ignores, U+2028 and a
directive after them, in a title of a radar chart] [test: two semicolons after
the semicolon that the line rule ignores, a directive after them, in a title of
a radar chart] [test: U+2028 and a directive after the semicolon that the line
rule ignores, in a title of a radar chart] [test: U+2029 and a directive after
the semicolon that the line rule ignores, in a title of a radar chart] [test:
U+2028, a directive and spaces after the semicolon that the line rule ignores,
in a title of a radar chart] [test: two semicolons that the line rule does not
ignore, spaces and a directive after them, in a title of a radar chart] [test:
released output that the document does not state: text and a semicolon after the
semicolon that the line rule does not ignore, spaces and a directive after them,
in a title of a radar chart] [test: a tab and a directive after the semicolon
that the line rule ignores, in a title of a radar chart] [test: a no-break space
and a directive after the semicolon that the line rule ignores, in a title of a
radar chart] [test: released output that the document does not state: spaces and
a directive that a comment touches after the semicolon that the line rule
ignores, in a title of a radar chart] [test: spaces and two directives with
spaces between them after the semicolon that the line rule ignores, in a title
of a radar chart] [test: a semicolon at the end of a title with whitespace
around its text, of a radar chart] [test: a semicolon in the text of a title,
spaces and a directive after it, of a radar chart] [test: spaces around a
semicolon in the text of a title, a directive after it, of a radar chart] [test:
U+000B between two directives, spaces after the last, in a title of a radar
chart] [test: U+000B after the last directive and spaces of a title of a radar
chart] [test: U+000C between two directives, spaces after the last, in a title
of a radar chart] [test: U+000C after the last directive and spaces of a title
of a radar chart] [test: a no-break space after the last directive and spaces of
a title of a radar chart] [test: U+1680 between two directives, spaces after the
last, in a title of a radar chart] [test: U+1680 after the last directive and
spaces of a title of a radar chart] [test: U+2000 between two directives, spaces
after the last, in a title of a radar chart] [test: U+2000 after the last
directive and spaces of a title of a radar chart] [test: U+2001 between two
directives, spaces after the last, in a title of a radar chart] [test: U+2001
after the last directive and spaces of a title of a radar chart] [test: U+2002
between two directives, spaces after the last, in a title of a radar chart]
[test: U+2002 after the last directive and spaces of a title of a radar chart]
[test: U+2003 between two directives, spaces after the last, in a title of a
radar chart] [test: U+2003 after the last directive and spaces of a title of a
radar chart] [test: U+2004 between two directives, spaces after the last, in a
title of a radar chart] [test: U+2004 after the last directive and spaces of a
title of a radar chart] [test: U+2005 between two directives, spaces after the
last, in a title of a radar chart] [test: U+2005 after the last directive and
spaces of a title of a radar chart] [test: U+2006 between two directives, spaces
after the last, in a title of a radar chart] [test: U+2006 after the last
directive and spaces of a title of a radar chart] [test: U+2007 between two
directives, spaces after the last, in a title of a radar chart] [test: U+2007
after the last directive and spaces of a title of a radar chart] [test: U+2008
between two directives, spaces after the last, in a title of a radar chart]
[test: U+2008 after the last directive and spaces of a title of a radar chart]
[test: U+2009 between two directives, spaces after the last, in a title of a
radar chart] [test: U+2009 after the last directive and spaces of a title of a
radar chart] [test: U+200A between two directives, spaces after the last, in a
title of a radar chart] [test: U+200A after the last directive and spaces of a
title of a radar chart] [test: U+202F between two directives, spaces after the
last, in a title of a radar chart] [test: U+202F after the last directive and
spaces of a title of a radar chart] [test: U+205F between two directives, spaces
after the last, in a title of a radar chart] [test: U+205F after the last
directive and spaces of a title of a radar chart] [test: U+3000 after the last
directive and spaces of a title of a radar chart] [test: U+FEFF between two
directives, spaces after the last, in a title of a radar chart] [test: U+FEFF
after the last directive and spaces of a title of a radar chart] [test: U+2028
after the last directive and spaces of a title of a radar chart] [test: U+2029
after the last directive and spaces of a title of a radar chart] [test: a
no-break space between two directives, a comment touching the last, in a title
of a radar chart] [test: a no-break space between two directives, a space and a
comment after the last, in a title of a radar chart] [test: a no-break space
between two directives, spaces and a comment after the last, in a title of a
radar chart] [test: a no-break space after the last directive, a comment
touching it, in a title of a radar chart] [test: a no-break space after the last
directive, spaces and a comment after it, in a title of a radar chart] [test: a
no-break space after the last directive and spaces, spaces and a comment after
it, in a title of a radar chart] [test: a no-break space after the last
directive and a tab, spaces and a comment after it, in a title of a radar chart]
[test: U+2003 between two directives, a comment touching the last, in a title of
a radar chart] [test: U+2003 between two directives, a space and a comment after
the last, in a title of a radar chart] [test: U+2003 between two directives,
spaces and a comment after the last, in a title of a radar chart] [test: U+2003
after the last directive, a comment touching it, in a title of a radar chart]
[test: U+2003 after the last directive, spaces and a comment after it, in a
title of a radar chart] [test: U+2003 after the last directive and spaces,
spaces and a comment after it, in a title of a radar chart] [test: U+2003 after
the last directive and a tab, spaces and a comment after it, in a title of a
radar chart] [test: a semicolon in the text, a no-break space between two
directives, in a title of a radar chart] [test: a semicolon in the text, a
no-break space after the last directive, in a title of a radar chart] [test: a
semicolon inside the directive, a no-break space after it, in a title of a radar
chart] [test: U+000B between a semicolon that the line rule ignores and a second
semicolon, a directive after them, in a title of a radar chart] [test: U+000C
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in a title of a radar chart] [test: U+1680 between a
semicolon that the line rule ignores and a second semicolon, a directive after
them, in a title of a radar chart] [test: U+2000 between a semicolon that the
line rule ignores and a second semicolon, a directive after them, in a title of
a radar chart] [test: U+2001 between a semicolon that the line rule ignores and
a second semicolon, a directive after them, in a title of a radar chart] [test:
U+2002 between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in a title of a radar chart] [test: U+2003 between a
semicolon that the line rule ignores and a second semicolon, a directive after
them, in a title of a radar chart] [test: U+2004 between a semicolon that the
line rule ignores and a second semicolon, a directive after them, in a title of
a radar chart] [test: U+2005 between a semicolon that the line rule ignores and
a second semicolon, a directive after them, in a title of a radar chart] [test:
U+2006 between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in a title of a radar chart] [test: U+2007 between a
semicolon that the line rule ignores and a second semicolon, a directive after
them, in a title of a radar chart] [test: U+2008 between a semicolon that the
line rule ignores and a second semicolon, a directive after them, in a title of
a radar chart] [test: U+2009 between a semicolon that the line rule ignores and
a second semicolon, a directive after them, in a title of a radar chart] [test:
U+200A between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in a title of a radar chart] [test: U+202F between a
semicolon that the line rule ignores and a second semicolon, a directive after
them, in a title of a radar chart] [test: U+205F between a semicolon that the
line rule ignores and a second semicolon, a directive after them, in a title of
a radar chart] [test: U+3000 between a semicolon that the line rule ignores and
a second semicolon, a directive after them, in a title of a radar chart] [test:
U+FEFF between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in a title of a radar chart] [test: U+000B before the
first of two directives that a space separates, in a title of a radar chart]
[test: U+000B before the first of two directives that spaces separate, in a
title of a radar chart] [test: U+000B before a directive that spaces and a
comment follow in a title of a radar chart] [test: U+000C before the first of
two directives that a space separates, in a title of a radar chart] [test:
U+000C before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+000C before a directive that spaces and a comment follow
in a title of a radar chart] [test: a no-break space before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+1680
before the first of two directives that a space separates, in a title of a radar
chart] [test: U+1680 before the first of two directives that spaces separate, in
a title of a radar chart] [test: U+1680 before a directive that spaces and a
comment follow in a title of a radar chart] [test: U+2000 before the first of
two directives that a space separates, in a title of a radar chart] [test:
U+2000 before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+2000 before a directive that spaces and a comment follow
in a title of a radar chart] [test: U+2001 before the first of two directives
that a space separates, in a title of a radar chart] [test: U+2001 before the
first of two directives that spaces separate, in a title of a radar chart]
[test: U+2001 before a directive that spaces and a comment follow in a title of
a radar chart] [test: U+2002 before the first of two directives that a space
separates, in a title of a radar chart] [test: U+2002 before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+2002
before a directive that spaces and a comment follow in a title of a radar chart]
[test: U+2003 before the first of two directives that a space separates, in a
title of a radar chart] [test: U+2003 before the first of two directives that
spaces separate, in a title of a radar chart] [test: U+2003 before a directive
that spaces and a comment follow in a title of a radar chart] [test: U+2004
before the first of two directives that a space separates, in a title of a radar
chart] [test: U+2004 before the first of two directives that spaces separate, in
a title of a radar chart] [test: U+2004 before a directive that spaces and a
comment follow in a title of a radar chart] [test: U+2005 before the first of
two directives that a space separates, in a title of a radar chart] [test:
U+2005 before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+2005 before a directive that spaces and a comment follow
in a title of a radar chart] [test: U+2006 before the first of two directives
that a space separates, in a title of a radar chart] [test: U+2006 before the
first of two directives that spaces separate, in a title of a radar chart]
[test: U+2006 before a directive that spaces and a comment follow in a title of
a radar chart] [test: U+2007 before the first of two directives that a space
separates, in a title of a radar chart] [test: U+2007 before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+2007
before a directive that spaces and a comment follow in a title of a radar chart]
[test: U+2008 before the first of two directives that a space separates, in a
title of a radar chart] [test: U+2008 before the first of two directives that
spaces separate, in a title of a radar chart] [test: U+2008 before a directive
that spaces and a comment follow in a title of a radar chart] [test: U+2009
before the first of two directives that a space separates, in a title of a radar
chart] [test: U+2009 before the first of two directives that spaces separate, in
a title of a radar chart] [test: U+2009 before a directive that spaces and a
comment follow in a title of a radar chart] [test: U+200A before the first of
two directives that a space separates, in a title of a radar chart] [test:
U+200A before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+200A before a directive that spaces and a comment follow
in a title of a radar chart] [test: U+202F before the first of two directives
that a space separates, in a title of a radar chart] [test: U+202F before the
first of two directives that spaces separate, in a title of a radar chart]
[test: U+202F before a directive that spaces and a comment follow in a title of
a radar chart] [test: U+205F before the first of two directives that a space
separates, in a title of a radar chart] [test: U+205F before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+205F
before a directive that spaces and a comment follow in a title of a radar chart]
[test: U+3000 before the first of two directives that spaces separate, in a
title of a radar chart] [test: U+FEFF before the first of two directives that a
space separates, in a title of a radar chart] [test: U+FEFF before the first of
two directives that spaces separate, in a title of a radar chart] [test: U+FEFF
before a directive that spaces and a comment follow in a title of a radar chart]
[test: a run before the directive after a U+2028 inside the text of a title of a
radar chart] [test: spaces after the directive after a U+2028 inside the text of
a title of a radar chart] [test: spaces after the directive after a U+2029
inside the text of a title of a radar chart] [test: spaces between two
directives after a U+2028 inside the text of a title of a radar chart] [test: a
tab after the directive after a U+2028 inside the text of a title of a radar
chart] [test: a run before two directives that touch after a U+2028 inside the
text of a title of a radar chart] [test: U+000B and spaces before the first of
two directives that spaces separate, in a title of a radar chart] [test: U+000C
and spaces before the first of two directives that spaces separate, in a title
of a radar chart] [test: a no-break space and spaces before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+1680 and
spaces before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+2000 and spaces before the first of two directives that
spaces separate, in a title of a radar chart] [test: U+2001 and spaces before
the first of two directives that spaces separate, in a title of a radar chart]
[test: U+2002 and spaces before the first of two directives that spaces
separate, in a title of a radar chart] [test: U+2003 and spaces before the first
of two directives that spaces separate, in a title of a radar chart] [test:
U+2004 and spaces before the first of two directives that spaces separate, in a
title of a radar chart] [test: U+2005 and spaces before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+2006 and
spaces before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+2007 and spaces before the first of two directives that
spaces separate, in a title of a radar chart] [test: U+2008 and spaces before
the first of two directives that spaces separate, in a title of a radar chart]
[test: U+2009 and spaces before the first of two directives that spaces
separate, in a title of a radar chart] [test: U+200A and spaces before the first
of two directives that spaces separate, in a title of a radar chart] [test:
U+202F and spaces before the first of two directives that spaces separate, in a
title of a radar chart] [test: U+205F and spaces before the first of two
directives that spaces separate, in a title of a radar chart] [test: U+3000 and
spaces before the first of two directives that spaces separate, in a title of a
radar chart] [test: U+FEFF and spaces before the first of two directives that
spaces separate, in a title of a radar chart] [test: a no-break space and a tab
before the first of two directives that a space separates, in a title of a radar
chart] [test: a no-break space before the first of two directives that a tab
separates, in a title of a radar chart] [test: U+2003 and a tab before the first
of two directives that a space separates, in a title of a radar chart] [test:
U+2003 before the first of two directives that a tab separates, in a title of a
radar chart] [test: U+2028 before the first of two directives that a tab
separates, in a title of a radar chart] [test: U+2029 before the first of two
directives that a tab separates, in a title of a radar chart] [test: a U+2028
inside the directive that ends a title, spaces before it, of a radar chart]
[test: a U+2028 inside the directive that ends a title, spaces after it, of a
radar chart] [test: a U+2029 inside the directive that ends a title, spaces
before it, of a radar chart] [test: a U+2029 inside the directive that ends a
title, spaces after it, of a radar chart] [test: a line break inside the
directive that ends a title, spaces before it, of a radar chart] [test: a line
break inside the directive that ends a title, spaces after it, of a radar chart]
[test: a U+2028 inside the first of two directives that spaces separate, in a
title of a radar chart] [test: a U+2028 inside the last of two directives,
spaces before both, in a title of a radar chart] [test: a U+2028 inside the
first of two directives that touch, spaces before them, in a title of a radar
chart] [test: a U+2028 inside the directive that ends a title, a no-break space
before it, of a radar chart] [test: a U+2028 inside a directive that a comment
touches in a title, spaces before it, of a radar chart] [test: a U+2028 inside a
directive that spaces and a comment follow in a title, of a radar chart] [test:
a line break inside the first of two directives that spaces separate, in a title
of a radar chart] [test: a line break inside the last of two directives, spaces
before both, in a title of a radar chart] [test: a line break inside the first
of two directives that touch, spaces before them, in a title of a radar chart]
[test: a line break inside the directive that ends a title, a no-break space
before it, of a radar chart] [test: a line break inside a directive that a
comment touches in a title, spaces before it, of a radar chart] [test: a line
break inside a directive that spaces and a comment follow in a title, of a radar
chart] [test: a tab between the keyword and the directive of a title of
directives only of a radar chart] [test: spaces between the keyword and the
directive of a title of directives only of a radar chart] [test: spaces after
the directive of a title of directives only of a radar chart] [test: spaces on
both sides of the directive of a title of directives only of a radar chart]
[test: two directives that spaces separate, a title of directives only of a
radar chart] [test: two directives that touch, spaces before them, a title of
directives only of a radar chart] [test: a comment that touches the directive of
a title of directives only of a radar chart] [test: a space and a comment after
the directive of a title of directives only of a radar chart] [test: a wide
space before two directives that spaces separate, one space before the first
directive, in a title of a radar chart] [test: a wide space before two
directives that spaces separate, a run of spaces before the first directive, in
a title of a radar chart] [test: a wide space before two directives that spaces
separate, a tab before the first directive, in a title of a radar chart] [test:
a wide space before two directives that spaces separate, U+2028 before the first
directive, in a title of a radar chart] [test: a wide space before two
directives that spaces separate, U+2029 before the first directive, in a title
of a radar chart] [test: a wide space before two directives that spaces
separate, a no-break space between the two directives, in a title of a radar
chart] [test: a wide space before two directives that spaces separate, U+2028
between the two directives, in a title of a radar chart] [test: a wide space
before two directives that spaces separate, U+2029 between the two directives,
in a title of a radar chart] [test: a wide space before two directives that
spaces separate, the first directive holds a line break inside, in a title of a
radar chart] [test: a wide space before two directives that spaces separate, the
last directive holds a line break inside, in a title of a radar chart] [test: a
wide space before two directives that spaces separate, the first directive holds
a `;` inside, in a title of a radar chart] [test: a wide space before two
directives that spaces separate, the last directive holds a `;` inside, in a
title of a radar chart] [test: a wide space before two directives that spaces
separate, the first directive holds a U+2028 inside, in a title of a radar
chart] [test: a wide space before two directives that spaces separate, the last
directive holds a U+2028 inside, in a title of a radar chart] [test: a wide
space before two directives that spaces separate, a comment touching the last
directive, in a title of a radar chart] [test: a wide space before two
directives that spaces separate, a value of directives only, in a title of a
radar chart] [test: a wide space before a directive that spaces and a comment
follow, one space before the first directive, in a title of a radar chart]
[test: a wide space before a directive that spaces and a comment follow, a run
of spaces before the first directive, in a title of a radar chart] [test: a wide
space before a directive that spaces and a comment follow, a tab before the
first directive, in a title of a radar chart] [test: a wide space before a
directive that spaces and a comment follow, one space after the last directive,
in a title of a radar chart] [test: a wide space before a directive that spaces
and a comment follow, a tab after the last directive, in a title of a radar
chart] [test: a wide space before a directive that spaces and a comment follow,
a no-break space after the last directive, in a title of a radar chart] [test: a
wide space before a directive that spaces and a comment follow, the first
directive holds a line break inside, in a title of a radar chart] [test: a wide
space before a directive that spaces and a comment follow, the first directive
holds a `;` inside, in a title of a radar chart] [test: a wide space before a
directive that spaces and a comment follow, the first directive holds a U+2028
inside, in a title of a radar chart] [test: a wide space before a directive that
spaces and a comment follow, a second directive touching the first, in a title
of a radar chart] [test: a wide space before a directive that spaces and a
comment follow, a second directive after a space, in a title of a radar chart]
[test: a wide space before a directive that spaces and a comment follow, a value
of directives only, in a title of a radar chart] [test: a wide space before two
directives that touch and a comment that touches the last, in a title of a radar
chart] [test: a wide space before two directives that touch and a comment that
touches the last, one space before the first directive, in a title of a radar
chart] [test: a wide space before two directives that touch and a comment that
touches the last, a run of spaces before the first directive, in a title of a
radar chart] [test: a wide space before two directives that touch and a comment
that touches the last, a tab before the first directive, in a title of a radar
chart] [test: a wide space before two directives that touch and a comment that
touches the last, one space after the last directive, in a title of a radar
chart] [test: a wide space before two directives that touch and a comment that
touches the last, a tab after the last directive, in a title of a radar chart]
[test: a wide space before two directives that touch and a comment that touches
the last, a no-break space after the last directive, in a title of a radar
chart] [test: a wide space before two directives that touch and a comment that
touches the last, the first directive holds a line break inside, in a title of a
radar chart] [test: a wide space before two directives that touch and a comment
that touches the last, the last directive holds a line break inside, in a title
of a radar chart] [test: a wide space before two directives that touch and a
comment that touches the last, the first directive holds a `;` inside, in a
title of a radar chart] [test: a wide space before two directives that touch and
a comment that touches the last, the last directive holds a `;` inside, in a
title of a radar chart] [test: a wide space before two directives that touch and
a comment that touches the last, the first directive holds a U+2028 inside, in a
title of a radar chart] [test: a wide space before two directives that touch and
a comment that touches the last, the last directive holds a U+2028 inside, in a
title of a radar chart] [test: a wide space before two directives that touch and
a comment that touches the last, a value of directives only, in a title of a
radar chart] [test: a U+2028 before two directives that touch, one space before
the first directive, in a title of a radar chart] [test: a U+2028 before two
directives that touch, a run of spaces before the first directive, in a title of
a radar chart] [test: a U+2028 before two directives that touch, a tab before
the first directive, in a title of a radar chart] [test: a U+2028 before two
directives that touch, one space after the last directive, in a title of a radar
chart] [test: a U+2028 before two directives that touch, a run of spaces after
the last directive, in a title of a radar chart] [test: a U+2028 before two
directives that touch, a tab after the last directive, in a title of a radar
chart] [test: a U+2028 before two directives that touch, a no-break space after
the last directive, in a title of a radar chart] [test: a U+2028 before two
directives that touch, U+2028 after the last directive, in a title of a radar
chart] [test: a U+2028 before two directives that touch, U+2029 after the last
directive, in a title of a radar chart] [test: a U+2028 before two directives
that touch, the first directive holds a line break inside, in a title of a radar
chart] [test: a U+2028 before two directives that touch, the last directive
holds a line break inside, in a title of a radar chart] [test: a U+2028 before
two directives that touch, the first directive holds a `;` inside, in a title of
a radar chart] [test: a U+2028 before two directives that touch, the last
directive holds a `;` inside, in a title of a radar chart] [test: a U+2028
before two directives that touch, the first directive holds a U+2028 inside, in
a title of a radar chart] [test: a U+2028 before two directives that touch, the
last directive holds a U+2028 inside, in a title of a radar chart] [test: a
U+2028 before two directives that touch, a value of directives only, in a title
of a radar chart] [test: a U+2028 before a directive that spaces follow, in a
title of a radar chart] [test: a U+2028 before a directive that spaces follow,
one space before the first directive, in a title of a radar chart] [test: a
U+2028 before a directive that spaces follow, a run of spaces before the first
directive, in a title of a radar chart] [test: a U+2028 before a directive that
spaces follow, a tab before the first directive, in a title of a radar chart]
[test: a U+2028 before a directive that spaces follow, U+2029 before the first
directive, in a title of a radar chart] [test: a U+2028 before a directive that
spaces follow, one space after the last directive, in a title of a radar chart]
[test: a U+2028 before a directive that spaces follow, a tab after the last
directive, in a title of a radar chart] [test: a U+2028 before a directive that
spaces follow, a no-break space after the last directive, in a title of a radar
chart] [test: a U+2028 before a directive that spaces follow, U+2028 after the
last directive, in a title of a radar chart] [test: a U+2028 before a directive
that spaces follow, U+2029 after the last directive, in a title of a radar
chart] [test: a U+2028 before a directive that spaces follow, the first
directive holds a line break inside, in a title of a radar chart] [test: a
U+2028 before a directive that spaces follow, the first directive holds a `;`
inside, in a title of a radar chart] [test: a U+2028 before a directive that
spaces follow, the first directive holds a U+2028 inside, in a title of a radar
chart] [test: a U+2028 before a directive that spaces follow, a second directive
after a space, in a title of a radar chart] [test: a U+2028 before two
directives that spaces separate, a no-break space between the two directives, in
a title of a radar chart] [test: a U+2028 before two directives that spaces
separate, U+2028 between the two directives, in a title of a radar chart] [test:
a U+2028 before two directives that spaces separate, U+2029 between the two
directives, in a title of a radar chart] [test: a U+2028 before two directives
that spaces separate, the first directive holds a line break inside, in a title
of a radar chart] [test: a U+2028 before two directives that spaces separate,
the last directive holds a line break inside, in a title of a radar chart]
[test: a U+2028 before two directives that spaces separate, the first directive
holds a `;` inside, in a title of a radar chart] [test: a U+2028 before two
directives that spaces separate, the last directive holds a `;` inside, in a
title of a radar chart] [test: a U+2028 before two directives that spaces
separate, the first directive holds a U+2028 inside, in a title of a radar
chart] [test: a U+2028 before two directives that spaces separate, the last
directive holds a U+2028 inside, in a title of a radar chart] [test: a directive
that holds a line break, spaces before it, one space before the first directive,
in a title of a radar chart] [test: a directive that holds a line break, spaces
before it, a tab before the first directive, in a title of a radar chart] [test:
a directive that holds a line break, spaces before it, U+2028 before the first
directive, in a title of a radar chart] [test: a directive that holds a line
break, spaces before it, U+2029 before the first directive, in a title of a
radar chart] [test: a directive that holds a line break, spaces before it, one
space after the last directive, in a title of a radar chart] [test: a directive
that holds a line break, spaces before it, a tab after the last directive, in a
title of a radar chart] [test: a directive that holds a line break, spaces
before it, a no-break space after the last directive, in a title of a radar
chart] [test: a directive that holds a line break, spaces before it, U+2028
after the last directive, in a title of a radar chart] [test: a directive that
holds a line break, spaces before it, U+2029 after the last directive, in a
title of a radar chart] [test: a directive that holds a line break, spaces
before it, a second directive after a space, in a title of a radar chart] [test:
a directive that holds a line break, spaces before it, a value of directives
only, in a title of a radar chart] [test: a directive that holds a U+2028,
spaces before it, one space before the first directive, in a title of a radar
chart] [test: a directive that holds a U+2028, spaces before it, a tab before
the first directive, in a title of a radar chart] [test: a directive that holds
a U+2028, spaces before it, U+2028 before the first directive, in a title of a
radar chart] [test: a directive that holds a U+2028, spaces before it, U+2029
before the first directive, in a title of a radar chart] [test: a directive that
holds a U+2028, spaces before it, one space after the last directive, in a title
of a radar chart] [test: a directive that holds a U+2028, spaces before it, a
tab after the last directive, in a title of a radar chart] [test: a directive
that holds a U+2028, spaces before it, a no-break space after the last
directive, in a title of a radar chart] [test: a directive that holds a U+2028,
spaces before it, U+2028 after the last directive, in a title of a radar chart]
[test: a directive that holds a U+2028, spaces before it, U+2029 after the last
directive, in a title of a radar chart] [test: a directive that holds a U+2028,
spaces before it, a second directive after a space, in a title of a radar chart]
[test: a directive that holds a U+2028, spaces before it, a value of directives
only, in a title of a radar chart] [test: a U+2028 inside the text, spaces
before the directive, one space before the first directive, in a title of a
radar chart] [test: a U+2028 inside the text, spaces before the directive, a tab
before the first directive, in a title of a radar chart] [test: a U+2028 inside
the text, spaces before the directive, a no-break space before the first
directive, in a title of a radar chart] [test: a U+2028 inside the text, spaces
before the directive, U+2028 before the first directive, in a title of a radar
chart] [test: a U+2028 inside the text, spaces before the directive, U+2029
before the first directive, in a title of a radar chart] [test: a U+2028 inside
the text, spaces before the directive, one space after the last directive, in a
title of a radar chart] [test: a U+2028 inside the text, spaces before the
directive, a tab after the last directive, in a title of a radar chart] [test: a
U+2028 inside the text, spaces before the directive, a no-break space after the
last directive, in a title of a radar chart] [test: a U+2028 inside the text,
spaces before the directive, U+2028 after the last directive, in a title of a
radar chart] [test: a U+2028 inside the text, spaces before the directive,
U+2029 after the last directive, in a title of a radar chart] [test: a U+2028
inside the text, spaces before the directive, the first directive holds a line
break inside, in a title of a radar chart] [test: a U+2028 inside the text,
spaces before the directive, the first directive holds a `;` inside, in a title
of a radar chart] [test: a U+2028 inside the text, spaces before the directive,
the first directive holds a U+2028 inside, in a title of a radar chart] [test: a
U+2028 inside the text, spaces before the directive, a second directive touching
the first, in a title of a radar chart] [test: a U+2028 inside the text, spaces
before the directive, a second directive after a space, in a title of a radar
chart] [test: a U+2028 inside the text, spaces before the directive, a comment
touching the last directive, in a title of a radar chart] [test: a U+2028 inside
the text, spaces before the directive, a value of directives only, in a title of
a radar chart] [test: a value of directives only, spaces after the directive, a
tab before the first directive, in a title of a radar chart] [test: a value of
directives only, spaces after the directive, one space after the last directive,
in a title of a radar chart] [test: a value of directives only, spaces after the
directive, a tab after the last directive, in a title of a radar chart] [test: a
value of directives only, spaces after the directive, a no-break space after the
last directive, in a title of a radar chart] [test: a value of directives only,
spaces after the directive, U+2028 after the last directive, in a title of a
radar chart] [test: a value of directives only, spaces after the directive,
U+2029 after the last directive, in a title of a radar chart] [test: a value of
directives only, spaces after the directive, the first directive holds a line
break inside, in a title of a radar chart] [test: a value of directives only,
spaces after the directive, the first directive holds a `;` inside, in a title
of a radar chart] [test: a value of directives only, spaces after the directive,
the first directive holds a U+2028 inside, in a title of a radar chart] [test: a
value of directives only, spaces after the directive, a second directive
touching the first, in a title of a radar chart] [test: a value of directives
only, spaces after the directive, a second directive after a space, in a title
of a radar chart] [test: a directive inside the text, spaces before and after
the last directive, in a title of a radar chart] [test: a directive inside the
text, spaces before and after the last directive, one space before the first
directive, in a title of a radar chart] [test: a directive inside the text,
spaces before and after the last directive, a tab before the first directive, in
a title of a radar chart] [test: a directive inside the text, spaces before and
after the last directive, a no-break space before the first directive, in a
title of a radar chart] [test: a directive inside the text, spaces before and
after the last directive, U+2028 before the first directive, in a title of a
radar chart] [test: a directive inside the text, spaces before and after the
last directive, U+2029 before the first directive, in a title of a radar chart]
[test: a directive inside the text, spaces before and after the last directive,
one space after the last directive, in a title of a radar chart] [test: a
directive inside the text, spaces before and after the last directive, a tab
after the last directive, in a title of a radar chart] [test: a directive inside
the text, spaces before and after the last directive, a no-break space after the
last directive, in a title of a radar chart] [test: a directive inside the text,
spaces before and after the last directive, U+2028 after the last directive, in
a title of a radar chart] [test: a directive inside the text, spaces before and
after the last directive, U+2029 after the last directive, in a title of a radar
chart] [test: a directive inside the text, spaces before and after the last
directive, the first directive holds a line break inside, in a title of a radar
chart] [test: a directive inside the text, spaces before and after the last
directive, the first directive holds a `;` inside, in a title of a radar chart]
[test: a directive inside the text, spaces before and after the last directive,
the first directive holds a U+2028 inside, in a title of a radar chart] [test: a
directive inside the text, spaces before and after the last directive, a second
directive touching the first, in a title of a radar chart] [test: a directive
inside the text, spaces before and after the last directive, a second directive
after a space, in a title of a radar chart] [test: a directive inside the text,
spaces before and after the last directive, a comment touching the last
directive, in a title of a radar chart] [test: a directive inside the text,
spaces before and after the last directive, a value of directives only, in a
title of a radar chart] [test: a `;` in the text, spaces before the directive,
one space before the first directive, in a title of a radar chart] [test: a `;`
in the text, spaces before the directive, one space after the last directive, in
a title of a radar chart] [test: a `;` in the text, spaces before the directive,
U+2028 after the last directive, in a title of a radar chart] [test: a `;` in
the text, spaces before the directive, U+2029 after the last directive, in a
title of a radar chart] [test: a `;` in the text, spaces before the directive,
the first directive holds a line break inside, in a title of a radar chart]
[test: a `;` in the text, spaces before the directive, the first directive holds
a `;` inside, in a title of a radar chart] [test: a `;` in the text, spaces
before the directive, the first directive holds a U+2028 inside, in a title of a
radar chart] [test: a `;` in the text, spaces between two directives, a tab
before the first directive, in a title of a radar chart] [test: a `;` in the
text, spaces between two directives, a no-break space before the first
directive, in a title of a radar chart] [test: a `;` in the text, spaces between
two directives, U+2028 before the first directive, in a title of a radar chart]
[test: a `;` in the text, spaces between two directives, U+2029 before the first
directive, in a title of a radar chart] [test: a `;` in the text, spaces between
two directives, a tab between the two directives, in a title of a radar chart]
[test: a `;` in the text, spaces between two directives, U+2028 between the two
directives, in a title of a radar chart] [test: a `;` in the text, spaces
between two directives, U+2029 between the two directives, in a title of a radar
chart] [test: a `;` in the text, spaces between two directives, the first
directive holds a line break inside, in a title of a radar chart] [test: a `;`
in the text, spaces between two directives, the last directive holds a line
break inside, in a title of a radar chart] [test: a `;` in the text, spaces
between two directives, the first directive holds a `;` inside, in a title of a
radar chart] [test: a `;` in the text, spaces between two directives, the last
directive holds a `;` inside, in a title of a radar chart] [test: a `;` in the
text, spaces between two directives, the first directive holds a U+2028 inside,
in a title of a radar chart] [test: a `;` in the text, spaces between two
directives, the last directive holds a U+2028 inside, in a title of a radar
chart] [test: a `;` in the text, spaces between two directives, a comment
touching the last directive, in a title of a radar chart] [test: a `;` between
two directives, spaces around it, one space before the first directive, in a
title of a radar chart] [test: a `;` between two directives, spaces around it, a
tab before the first directive, in a title of a radar chart] [test: a `;`
between two directives, spaces around it, a no-break space before the first
directive, in a title of a radar chart] [test: a `;` between two directives,
spaces around it, U+2028 before the first directive, in a title of a radar
chart] [test: a `;` between two directives, spaces around it, U+2029 before the
first directive, in a title of a radar chart] [test: a `;` between two
directives, spaces around it, one space after the last directive, in a title of
a radar chart] [test: a `;` between two directives, spaces around it, a run of
spaces after the last directive, in a title of a radar chart] [test: a `;`
between two directives, spaces around it, a tab after the last directive, in a
title of a radar chart] [test: a `;` between two directives, spaces around it, a
no-break space after the last directive, in a title of a radar chart] [test: a
`;` between two directives, spaces around it, U+2028 after the last directive,
in a title of a radar chart] [test: a `;` between two directives, spaces around
it, U+2029 after the last directive, in a title of a radar chart] [test: a `;`
between two directives, spaces around it, the first directive holds a line break
inside, in a title of a radar chart] [test: a `;` between two directives, spaces
around it, the last directive holds a line break inside, in a title of a radar
chart] [test: a `;` between two directives, spaces around it, the first
directive holds a `;` inside, in a title of a radar chart] [test: a `;` between
two directives, spaces around it, the last directive holds a `;` inside, in a
title of a radar chart] [test: a `;` between two directives, spaces around it,
the first directive holds a U+2028 inside, in a title of a radar chart] [test: a
`;` between two directives, spaces around it, the last directive holds a U+2028
inside, in a title of a radar chart] [test: a `;` between two directives, spaces
around it, one directive only, in a title of a radar chart] [test: a `;` between
two directives, spaces around it, a comment touching the last directive, in a
title of a radar chart] [test: a `;` between two directives, spaces around it, a
value of directives only, in a title of a radar chart] [test: a `;` after the
last directive, one space before the first directive, in a title of a radar
chart] [test: a `;` after the last directive, a tab before the first directive,
in a title of a radar chart] [test: a `;` after the last directive, a no-break
space before the first directive, in a title of a radar chart] [test: a `;`
after the last directive, U+2028 before the first directive, in a title of a
radar chart] [test: a `;` after the last directive, U+2029 before the first
directive, in a title of a radar chart] [test: a `;` after the last directive,
the first directive holds a line break inside, in a title of a radar chart]
[test: a `;` after the last directive, the first directive holds a `;` inside,
in a title of a radar chart] [test: a `;` after the last directive, the first
directive holds a U+2028 inside, in a title of a radar chart] [test: a `;` after
the last directive, a second directive touching the first, in a title of a radar
chart] [test: a `;` after the last directive, a second directive after a space,
in a title of a radar chart] [test: a `;` after the last directive, a comment
touching the last directive, in a title of a radar chart] [test: a `;` after the
last directive, a value of directives only, in a title of a radar chart] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, one space before the first directive, in a title of a radar chart] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, a tab before the first directive, in a title of a radar chart] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a no-break space before the first directive, in a title of a radar chart] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, a value of directives only, in a title of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, one space before the
first directive, in a title of a radar chart] [test: a U+2028 before a directive
that a wide space and a comment follow, a tab before the first directive, in a
title of a radar chart] [test: a U+2028 before a directive that a wide space and
a comment follow, a value of directives only, in a title of a radar chart]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, in a title of a radar chart] [test: a `;` after the last directive, a
U+2028 before the directives, a comment after it, one space before the first
directive, in a title of a radar chart] [test: a `;` after the last directive, a
U+2028 before the directives, a comment after it, a run of spaces before the
first directive, in a title of a radar chart] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, a tab before the
first directive, in a title of a radar chart] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, a no-break space
before the first directive, in a title of a radar chart] [test: a `;` after the
last directive, a U+2028 before the directives, a comment after it, U+2029
before the first directive, in a title of a radar chart] [test: a `;` after the
last directive, a U+2028 before the directives, a comment after it, the first
directive holds a line break inside, in a title of a radar chart] [test: a `;`
after the last directive, a U+2028 before the directives, a comment after it,
the first directive holds a `;` inside, in a title of a radar chart] [test: a
`;` after the last directive, a U+2028 before the directives, a comment after
it, the first directive holds a U+2028 inside, in a title of a radar chart]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, a second directive touching the first, in a title of a radar chart]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, a second directive after a space, in a title of a radar chart] [test:
a `;` after the last directive, a U+2028 before the directives, a comment after
it, no comment, in a title of a radar chart] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, a value of
directives only, in a title of a radar chart] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, in a title of
a radar chart] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, one space before the first directive, in a
title of a radar chart] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, a run of spaces before the first directive, in
a title of a radar chart] [test: a `;` between two directives, a U+2028 before
the directives, a comment after them, a tab before the first directive, in a
title of a radar chart] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, a no-break space before the first directive,
in a title of a radar chart] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, U+2029 before the first directive,
in a title of a radar chart] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, the first directive holds a line
break inside, in a title of a radar chart] [test: a `;` between two directives,
a U+2028 before the directives, a comment after them, the last directive holds a
line break inside, in a title of a radar chart] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, the first
directive holds a `;` inside, in a title of a radar chart] [test: a `;` between
two directives, a U+2028 before the directives, a comment after them, the last
directive holds a `;` inside, in a title of a radar chart] [test: a `;` between
two directives, a U+2028 before the directives, a comment after them, the first
directive holds a U+2028 inside, in a title of a radar chart] [test: a `;`
between two directives, a U+2028 before the directives, a comment after them,
the last directive holds a U+2028 inside, in a title of a radar chart] [test: a
`;` between two directives, a U+2028 before the directives, a comment after
them, no comment, in a title of a radar chart] [test: a `;` between two
directives, a U+2028 before the directives, a comment after them, a value of
directives only, in a title of a radar chart] [test: a U+2028 after the last
directive that spaces and a comment follow, one space after the last directive,
in a title of a radar chart] [test: a U+2028 after the last directive that
spaces and a comment follow, a tab after the last directive, in a title of a
radar chart] [test: a U+2028 after the last directive that spaces and a comment
follow, no comment, in a title of a radar chart] [test: a U+2028 between two
directives, spaces and a comment after the last one, one space between the two
directives, in a title of a radar chart] [test: a U+2028 between two directives,
spaces and a comment after the last one, a run of spaces between the two
directives, in a title of a radar chart] [test: a U+2028 between two directives,
spaces and a comment after the last one, a tab between the two directives, in a
title of a radar chart] [test: a U+2028 between two directives, spaces and a
comment after the last one, a no-break space between the two directives, in a
title of a radar chart] [test: a U+2028 between two directives, spaces and a
comment after the last one, no comment, in a title of a radar chart] [test: a
directive, a `;`, two spaces, a directive, in a title of directives only of a
radar chart] [test: a directive, a space, a `;`, two spaces, a directive, in a
title of directives only of a radar chart] [test: a directive, a tab, a `;`, two
spaces, a directive, in a title of directives only of a radar chart] [test: a
directive, a no-break space, a `;`, two spaces, a directive, in a title of
directives only of a radar chart] [test: a directive, U+3000, a `;`, two spaces,
a directive, in a title of directives only of a radar chart] [test: a directive,
a vertical tab, a `;`, two spaces, a directive, in a title of directives only of
a radar chart] [test: a directive, a form feed, a `;`, two spaces, a directive,
in a title of directives only of a radar chart] [test: a directive, U+2028, a
`;`, two spaces, a directive, in a title of directives only of a radar chart]
[test: a directive, U+2029, a `;`, two spaces, a directive, in a title of
directives only of a radar chart] [test: a directive, a space, U+2028, a `;`,
two spaces, a directive, in a title of directives only of a radar chart] [test:
a directive, U+2028, a space, a `;`, two spaces, a directive, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, a
directive, in a title of directives only of a radar chart] [test: a directive,
two spaces, a `;`, a space, a directive, in a title of directives only of a
radar chart] [test: a directive, two spaces, a `;`, a tab, a directive, in a
title of directives only of a radar chart] [test: a directive, two spaces, a
`;`, a no-break space, a directive, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, U+3000, a directive, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, U+2028,
a directive, in a title of directives only of a radar chart] [test: a directive,
two spaces, a `;`, U+2029, a directive, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, a space, U+2028, a directive, in a
title of directives only of a radar chart] [test: a directive, two spaces, a
`;`, two spaces, a directive, a space, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, two spaces, a directive, two
spaces, in a title of directives only of a radar chart] [test: a directive, two
spaces, a `;`, two spaces, a directive, a tab, in a title of directives only of
a radar chart] [test: a directive, two spaces, a `;`, two spaces, a directive, a
no-break space, in a title of directives only of a radar chart] [test: a
directive, two spaces, a `;`, two spaces, a directive, U+3000, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, two
spaces, a directive, a vertical tab, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, two spaces, a directive, U+2028,
in a title of directives only of a radar chart] [test: a directive, two spaces,
a `;`, two spaces, a directive, U+2029, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, two spaces, a directive, a
comment, in a title of directives only of a radar chart] [test: a directive, two
spaces, a `;`, two spaces, a directive, a space, a comment, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, two
spaces, a directive, a tab, a comment, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, two spaces, a directive, a
no-break space, a comment, in a title of directives only of a radar chart]
[test: a directive, two spaces, a `;`, in a title of directives only of a radar
chart] [test: a directive, a `;`, two spaces, in a title of directives only of a
radar chart] [test: a directive, two spaces, a `;`, two spaces, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, a
comment, in a title of directives only of a radar chart] [test: a directive, a
`;`, a space, a comment, in a title of directives only of a radar chart] [test:
a directive, two spaces, a `;`, two spaces, a comment, in a title of directives
only of a radar chart] [test: a directive, a `;`, a comment, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, a tab,
a comment, in a title of directives only of a radar chart] [test: a directive, a
`;`, a `;`, in a title of directives only of a radar chart] [test: a directive,
two spaces, a `;`, a `;`, in a title of directives only of a radar chart] [test:
a directive, a `;`, two spaces, a `;`, in a title of directives only of a radar
chart] [test: a directive, two spaces, a `;`, two spaces, a `;`, in a title of
directives only of a radar chart] [test: a directive, two spaces, a `;`, two
spaces, a `;`, two spaces, a directive, in a title of directives only of a radar
chart] [test: a directive, a `;`, a `;`, two spaces, a directive, in a title of
directives only of a radar chart] [test: a directive, a directive, two spaces, a
`;`, two spaces, a directive, in a title of directives only of a radar chart]
[test: a directive, two spaces, a `;`, two spaces, a directive, a directive, in
a title of directives only of a radar chart] [test: a directive, a `;`, a
directive, a `;`, a directive, in a title of directives only of a radar chart]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, a
`;`, two spaces, a directive, in a title of directives only of a radar chart]
[test: a directive, two spaces, a `;`, two spaces, a directive, a `;`, in a
title of directives only of a radar chart] [test: a directive, two spaces, a
`;`, two spaces, a directive, two spaces, a `;`, in a title of directives only
of a radar chart] [test: a directive, two spaces, a directive, two spaces, a
`;`, two spaces, a directive, in a title of directives only of a radar chart]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, a
directive, in a title of directives only of a radar chart] [test: a directive, a
`;`, two spaces, a directive, two spaces, a `;`, two spaces, a directive, in a
title of directives only of a radar chart] [test: a directive, a `;`, a
directive, a `;`, in a title of directives only of a radar chart] [test: a `;`,
a directive, in a title of directives only of a radar chart] [test: a `;`, two
spaces, a directive, in a title of directives only of a radar chart] [test: a
directive, a `;`, two spaces, a `;`, two spaces, in a title of directives only
of a radar chart] [test: a `;` in the comment after the last directive, two
spaces around the `;` between two directives, in a title of directives only of a
radar chart] [test: a directive, a `;`, a no-break space, a `;`, two spaces, a
directive, in a title of directives only of a radar chart] [test: a directive, a
no-break space, a `;`, two spaces, a `;`, two spaces, a directive, in a title of
directives only of a radar chart] [test: a directive, a `;`, U+2028, a `;`, a
directive, in a title of directives only of a radar chart] [test: a directive,
two spaces, a `;`, two spaces, a no-break space, two spaces, a `;`, two spaces,
a directive, in a title of directives only of a radar chart] [test: a directive,
a `;`, a no-break space, a `;`, two spaces, a `;`, two spaces, a directive, in a
title of directives only of a radar chart] [test: a directive, U+2028, a `;`,
two spaces, a `;`, two spaces, a directive, in a title of directives only of a
radar chart] [test: two U+2028 before the directive that ends a title, of a
radar chart] [test: two U+2029 before the directive that ends a title, of a
radar chart] [test: U+2028 and U+2029 before the directive that ends a title, of
a radar chart] [test: two U+2028 before the directive that ends a title, spaces
after it, of a radar chart] [test: U+2029 and U+2028 before the directive that
ends a title, spaces after it, of a radar chart] [test: two U+2028 before two
directives that touch and end a title, of a radar chart] [test: two U+2028
before a directive that a space and another directive follow in a title, of a
radar chart] [test: a U+2028 inside the directive that ends a title, spaces
before it, a comment after two spaces, of a radar chart] [test: a U+2028 inside
the directive of a title of directives only, spaces before and after it, of a
radar chart] [test: a directive that starts the text of a title, two spaces and
a text after it, spaces at the end, of a radar chart] [test: a directive that
starts the text of a title, a space and a text after it, of a radar chart]
[test: two directives that touch and start the text of a title, two spaces and a
text after them, spaces at the end, of a radar chart] [test: two directives that
touch and start the text of a title, a tab and a text after them, of a radar
chart] [test: a directive that starts the text of a title, a text with a run of
spaces inside it, spaces at the end, of a radar chart] [test: a directive that
starts the text of a title, a text with a tab inside it, a tab at the end, of a
radar chart] [test: two spaces before the directive that starts the text of a
title, of a radar chart] [test: two directives with spaces between them that
start the text of a title, of a radar chart] [test: a directive that starts the
text of a title and a directive that ends it, of a radar chart] [test: a U+2028
inside the directive that starts the text of a title, two spaces and a text
after it, spaces at the end, of a radar chart] [test: a line break inside the
directive that starts the text of a title, two spaces and a text after it,
spaces at the end, of a radar chart] [test: a `;` inside the directive that
starts the text of a title, two spaces and a text after it, spaces at the end,
of a radar chart] [test: a `;` at the end of a title, spaces after the keyword,
of a radar chart] [test: a `;` at the end of a title, a run of spaces inside the
text, of a radar chart] [test: a `;` at the end of a title, spaces after it, of
a radar chart] [test: a `;` after spaces at the end of a title, spaces after it,
of a radar chart] [test: a text after the `;` of a title, spaces at the end, of
a radar chart] [test: released output that the document does not state: a `;`
inside the comment after the text of a title, spaces at the end, of a radar
chart] [test: a `;` at the end of a title, U+3000 after it, of a radar chart]
[test: released output that the document does not state: a U+2028 in the text of
a title that ends with a `;`, of a radar chart] [test: a comment after the text
of a title, spaces before it, of a radar chart] [test: a run of spaces inside
the text of a title, of a radar chart] [test: a run of tabs inside the text of a
title, spaces at the end, of a radar chart] [test: a run of spaces inside a
quoted string in a title, of a radar chart] [test: a run of spaces beside a
directive inside the text of a title, of a radar chart] [test: text after the
`;` that the line rule ignores in a title, runs before and after it, of a radar
chart] [test: text touching the `;` that the line rule ignores in a title, a run
before it, of a radar chart] [test: text and a run after the `;` that the line
rule ignores in a title, spaces at the end, of a radar chart] [test: two
touching `;` that the line rule reads in a title, a run before them, of a radar
chart] [test: two `;` with spaces between them that the line rule reads in a
title, a run before them, of a radar chart] [test: text after the last of two
`;` that the line rule reads in a title, runs around them, of a radar chart]
[test: text after the `;` that the line rule ignores after classDef in a title,
of a radar chart] [test: nothing after the `;` that the line rule ignores in a
title, runs before it, of a radar chart] [test: a run inside the stretch of the
line rule, nothing after the `;` in a title, spaces at the end, of a radar
chart] [test: released output that the document does not state: nothing after
the last of two `;` that the line rule reads in a title, of a radar chart]
[test: a comment after the `;` that the line rule ignores in a title, of a radar
chart] [test: released output that the document does not state: a `;` inside the
comment at the end of a title, a run and spaces at the end, of a radar chart]
[test: nothing after the `;` that the line rule ignores in a title, spaces at
the end, of a radar chart] [test: a run after the keyword of a title, nothing
after the `;` that the line rule ignores, of a radar chart] [test: the literal
style without the trigger and a `;` at the end of a title, spaces at the end, of
a radar chart] [test: the word Style with a capital and a `;` at the end of a
title, spaces at the end, of a radar chart] [test: a tab after the `;` that the
line rule ignores in a title, runs before it, of a radar chart] [test: a
classDef trigger with nothing after the `;` in a title, runs before it, of a
radar chart] [test: the literal classDef and a `;` at the end of a title, spaces
at the end, of a radar chart] [test: the literal style inside a word and a `;`
at the end of a title, spaces at the end, of a radar chart] [test: the word
classdef in lower case and a `;` at the end of a title, spaces at the end, of a
radar chart] [test: U+2028 before a directive that a comment touches, a line
follows, in a title of a radar chart] [test: U+2028 before a directive that a
comment touches, the text ends, in a title of a radar chart] [test: U+2028
before a directive that a comment touches, an empty line follows, in a title of
a radar chart] [test: U+2028 before a directive that a comment follows after
spaces, a line follows, in a title of a radar chart] [test: U+2028 before a
directive that a comment follows after spaces, the text ends, in a title of a
radar chart] [test: U+2028 before a directive that a comment follows after
spaces, an empty line follows, in a title of a radar chart] [test: U+2029 before
a directive that a comment touches, a line follows, in a title of a radar chart]
[test: U+2029 before a directive that a comment touches, the text ends, in a
title of a radar chart] [test: U+2029 before a directive that a comment touches,
an empty line follows, in a title of a radar chart] [test: U+2029 before a
directive that a comment follows after spaces, a line follows, in a title of a
radar chart] [test: U+2029 before a directive that a comment follows after
spaces, the text ends, in a title of a radar chart] [test: U+2029 before a
directive that a comment follows after spaces, an empty line follows, in a title
of a radar chart] [test: U+2028 before a directive that a comment touches, a
comment line follows, in a title of a radar chart] [test: U+2028 before a
directive that a comment touches, a line of whitespace follows, in a title of a
radar chart] [test: U+2028 before a directive that a comment touches, a
directive line follows, in a title of a radar chart] [test: U+2028 before a
directive that a comment touches, a directive line and a comment line follow, in
a title of a radar chart] [test: U+2028 before a directive that a comment
touches, an empty line and a comment line follow, in a title of a radar chart]
[test: U+2028 before a directive that a comment touches, a directive line, an
empty line, and a comment line follow, in a title of a radar chart] [test:
U+2028 before a directive that a comment touches, an empty line and a directive
line follow, in a title of a radar chart] [test: U+2028 before a directive that
a comment touches, a directive line follows and the text ends, in a title of a
radar chart] [test: U+2028 before two directives with spaces between them that a
comment touches, the text ends, in a title of a radar chart] [test: U+2028
before two directives with a tab between them that a comment follows after
spaces, the text ends, in a title of a radar chart] [test: U+2029 before a
directive that a comment touches, a directive line and a comment line follow, in
a title of a radar chart] [test: U+2028 after the last directive, spaces and a
comment after it, a comment line follows, in a title of a radar chart] [test:
U+2028 after the last directive, spaces and a comment after it, a line of
whitespace follows, in a title of a radar chart] [test: U+2028 after the last
directive, spaces and a comment after it, a directive line follows, in a title
of a radar chart] [test: U+2028 after the last directive, spaces and a comment
after it, a directive line and a comment line follow, in a title of a radar
chart] [test: U+2028 after the last directive, spaces and a comment after it, an
empty line and a comment line follow, in a title of a radar chart] [test: U+2028
after the last directive, spaces and a comment after it, a directive line, an
empty line, and a comment line follow, in a title of a radar chart] [test:
U+2028 after the last directive, spaces and a comment after it, an empty line
and a directive line follow, in a title of a radar chart] [test: U+2028 after
the last directive, spaces and a comment after it, a directive line follows and
the text ends, in a title of a radar chart] [test: U+2028 after the last
directive, spaces and a comment after it, the text ends, in a title of a radar
chart] [test: U+2028 after the last directive, spaces and a comment after it, an
empty line follows, in a title of a radar chart] [test: U+2028 after the last
directive, spaces and a comment after it, a line follows, in a title of a radar
chart] [test: U+2029 after the last directive, spaces and a comment after it,
the text ends, in a title of a radar chart] [test: U+2028 after the last
directive, a comment touching it, the text ends, in a title of a radar chart]
[test: U+2028 after the last directive, a comment touching it, a directive line
follows, in a title of a radar chart] [test: U+2028 between two directives,
spaces and a comment after it, a comment line follows, in a title of a radar
chart] [test: U+2028 between two directives, spaces and a comment after it, a
line of whitespace follows, in a title of a radar chart] [test: U+2028 between
two directives, spaces and a comment after it, a directive line follows, in a
title of a radar chart] [test: U+2028 between two directives, spaces and a
comment after it, a directive line and a comment line follow, in a title of a
radar chart] [test: U+2028 between two directives, spaces and a comment after
it, an empty line and a comment line follow, in a title of a radar chart] [test:
U+2028 between two directives, spaces and a comment after it, a directive line,
an empty line, and a comment line follow, in a title of a radar chart] [test:
U+2028 between two directives, spaces and a comment after it, an empty line and
a directive line follow, in a title of a radar chart] [test: U+2028 between two
directives, spaces and a comment after it, a directive line follows and the text
ends, in a title of a radar chart] [test: U+2028 between two directives, spaces
and a comment after it, the text ends, in a title of a radar chart] [test:
U+2028 between two directives, spaces and a comment after it, an empty line
follows, in a title of a radar chart] [test: U+2028 between two directives,
spaces and a comment after it, a line follows, in a title of a radar chart]
[test: U+2029 between two directives, spaces and a comment after it, the text
ends, in a title of a radar chart] [test: U+2028 between two directives, a
comment touching it, the text ends, in a title of a radar chart] [test: U+2028
between two directives, a comment touching it, a directive line follows, in a
title of a radar chart] [test: U+2028 after the last directive and spaces,
spaces and a comment after it, the text ends, in a title of a radar chart]
[test: a U+2028 inside the text, a directive, and a comment after spaces, in a
title of a radar chart] [test: a U+2028 inside the text, a directive that a
comment touches, in a title of a radar chart] [test: a wide space before two
directives that spaces separate, the text ends, in a title of a radar chart]
[test: a wide space before a directive that spaces and a comment follow, the
text ends, in a title of a radar chart] [test: a wide space before two
directives that touch and a comment that touches the last, the text ends, in a
title of a radar chart] [test: a U+2028 before two directives that touch, the
text ends, in a title of a radar chart] [test: a U+2028 before a directive that
spaces follow, the text ends, in a title of a radar chart] [test: a U+2028
before two directives that spaces separate, the text ends, in a title of a radar
chart] [test: a directive that holds a line break, spaces before it, the text
ends, in a title of a radar chart] [test: a directive that holds a U+2028,
spaces before it, the text ends, in a title of a radar chart] [test: a U+2028
inside the text, spaces before the directive, the text ends, in a title of a
radar chart] [test: a value of directives only, spaces after the directive, the
text ends, in a title of a radar chart] [test: a directive inside the text,
spaces before and after the last directive, the text ends, in a title of a radar
chart] [test: a `;` in the text, spaces before the directive, the text ends, in
a title of a radar chart] [test: a `;` in the text, spaces between two
directives, the text ends, in a title of a radar chart] [test: a `;` between two
directives, spaces around it, the text ends, in a title of a radar chart] [test:
a `;` after the last directive, the text ends, in a title of a radar chart]
[test: a U+2028 before a directive that spaces and a comment follow, a comment
line follows, in a title of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, an empty line follows, in a title of a radar
chart] [test: a U+2028 before a directive that spaces and a comment follow, a
line of whitespace follows, in a title of a radar chart] [test: a U+2028 before
a directive that spaces and a comment follow, a directive line follows, in a
title of a radar chart] [test: a U+2028 before a directive that spaces and a
comment follow, a comment line and a statement follow, in a title of a radar
chart] [test: a U+2028 before a directive that spaces and a comment follow, an
empty line and a statement follow, in a title of a radar chart] [test: a U+2028
before a directive that spaces and a comment follow, the text ends, in a title
of a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, a comment line follows, in a title of a radar chart] [test: a U+2028
before a directive that spaces and a comment follow, an empty line follows, in a
title of a radar chart] [test: a U+2028 before a directive that spaces and a
comment follow, a line of whitespace follows, in a title of a radar chart]
[test: a U+2028 before a directive that spaces and a comment follow, a directive
line follows, in a title of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, a comment line and a statement follow, in a
title of a radar chart] [test: a U+2028 before a directive that spaces and a
comment follow, an empty line and a statement follow, in a title of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a comment line follows, in a title of a radar chart] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, an empty line follows, in a title of a radar chart] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a line of
whitespace follows, in a title of a radar chart] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive line
follows, in a title of a radar chart] [test: a U+2028 before two directives that
a wide space separates, a comment after them, a comment line and a statement
follow, in a title of a radar chart] [test: a U+2028 before two directives that
a wide space separates, a comment after them, an empty line and a statement
follow, in a title of a radar chart] [test: a U+2028 before two directives that
a wide space separates, a comment after them, the text ends, in a title of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a comment line follows, in a title of a radar chart]
[test: a U+2028 before two directives that a wide space separates, a comment
after them, an empty line follows, in a title of a radar chart] [test: a U+2028
before two directives that a wide space separates, a comment after them, a line
of whitespace follows, in a title of a radar chart] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive line
follows, in a title of a radar chart] [test: a U+2028 before two directives that
a wide space separates, a comment after them, a comment line and a statement
follow, in a title of a radar chart] [test: a U+2028 before two directives that
a wide space separates, a comment after them, an empty line and a statement
follow, in a title of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, a comment line follows, in a title of a radar
chart] [test: a U+2028 before a directive that a wide space and a comment
follow, an empty line follows, in a title of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, a line of whitespace
follows, in a title of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, a directive line follows, in a title of a radar
chart] [test: a U+2028 before a directive that a wide space and a comment
follow, a comment line and a statement follow, in a title of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, an
empty line and a statement follow, in a title of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, the text ends, in a
title of a radar chart] [test: a U+2028 before a directive that a wide space and
a comment follow, a comment line follows, in a title of a radar chart] [test: a
U+2028 before a directive that a wide space and a comment follow, an empty line
follows, in a title of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, a line of whitespace follows, in a title of a
radar chart] [test: a U+2028 before a directive that a wide space and a comment
follow, a directive line follows, in a title of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, a comment line and a
statement follow, in a title of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, an empty line and a statement
follow, in a title of a radar chart] [test: a U+2028 before a directive that
spaces and a comment follow, an indented directive line follows, in a title of a
radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, a directive and spaces follow, in a title of a radar chart] [test: a
U+2028 before a directive that spaces and a comment follow, two directives that
touch follow, in a title of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, a directive and a comment on a line follow, in
a title of a radar chart] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a no-break space follows, in a title of a radar chart]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a
tab follows, in a title of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, an indented comment line follows, in a title
of a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, an indented directive line follows, in a title of a radar chart] [test:
a U+2028 before a directive that spaces and a comment follow, a directive and
spaces follow, in a title of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, two directives that touch follow, in a title
of a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, a directive and a comment on a line follow, in a title of a radar chart]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a
no-break space follows, in a title of a radar chart] [test: a U+2028 before a
directive that spaces and a comment follow, a line of a tab follows, in a title
of a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, an indented comment line follows, in a title of a radar chart] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
an indented directive line follows, in a title of a radar chart] [test: a U+2028
before two directives that a wide space separates, a comment after them, a
directive and spaces follow, in a title of a radar chart] [test: a U+2028 before
two directives that a wide space separates, a comment after them, two directives
that touch follow, in a title of a radar chart] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a directive and a
comment on a line follow, in a title of a radar chart] [test: a U+2028 before
two directives that a wide space separates, a comment after them, a line of a
no-break space follows, in a title of a radar chart] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of a tab
follows, in a title of a radar chart] [test: a U+2028 before two directives that
a wide space separates, a comment after them, an indented comment line follows,
in a title of a radar chart] [test: a U+2028 before two directives that a wide
space separates, a comment after them, an indented directive line follows, in a
title of a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a directive and spaces follow, in a title of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, two directives that touch follow, in a title of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a directive and a comment on a line follow, in a title of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of a no-break space follows, in a title of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a line of a tab follows, in a title of a radar chart] [test:
a U+2028 before two directives that a wide space separates, a comment after
them, an indented comment line follows, in a title of a radar chart] [test: a
U+2028 before a directive that a wide space and a comment follow, an indented
directive line follows, in a title of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, a directive and spaces follow,
in a title of a radar chart] [test: a U+2028 before a directive that a wide
space and a comment follow, two directives that touch follow, in a title of a
radar chart] [test: a U+2028 before a directive that a wide space and a comment
follow, a directive and a comment on a line follow, in a title of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, a
line of a no-break space follows, in a title of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, a line of a tab
follows, in a title of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, an indented comment line follows, in a title of
a radar chart] [test: a U+2028 before a directive that a wide space and a
comment follow, an indented directive line follows, in a title of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, a
directive and spaces follow, in a title of a radar chart] [test: a U+2028 before
a directive that a wide space and a comment follow, two directives that touch
follow, in a title of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, a directive and a comment on a line follow, in
a title of a radar chart] [test: a U+2028 before a directive that a wide space
and a comment follow, a line of a no-break space follows, in a title of a radar
chart] [test: a U+2028 before a directive that a wide space and a comment
follow, a line of a tab follows, in a title of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, an indented comment
line follows, in a title of a radar chart] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, the text ends, in
a title of a radar chart] [test: a `;` between two directives, a U+2028 before
the directives, a comment after them, the text ends, in a title of a radar
chart] [test: a U+2028 after the last directive that spaces and a comment
follow, a comment line follows, in a title of a radar chart] [test: a U+2028
after the last directive that spaces and a comment follow, an empty line
follows, in a title of a radar chart] [test: a U+2028 after the last directive
that spaces and a comment follow, a line of whitespace follows, in a title of a
radar chart] [test: a U+2028 after the last directive that spaces and a comment
follow, a directive line follows, in a title of a radar chart] [test: a U+2028
after the last directive that spaces and a comment follow, a comment line and a
statement follow, in a title of a radar chart] [test: a U+2028 after the last
directive that spaces and a comment follow, an empty line and a statement
follow, in a title of a radar chart] [test: a U+2028 after the last directive
that spaces and a comment follow, the text ends, in a title of a radar chart]
[test: a U+2028 after the last directive that spaces and a comment follow, a
comment line follows, in a title of a radar chart] [test: a U+2028 after the
last directive that spaces and a comment follow, an empty line follows, in a
title of a radar chart] [test: a U+2028 after the last directive that spaces and
a comment follow, a line of whitespace follows, in a title of a radar chart]
[test: a U+2028 after the last directive that spaces and a comment follow, a
directive line follows, in a title of a radar chart] [test: a U+2028 after the
last directive that spaces and a comment follow, a comment line and a statement
follow, in a title of a radar chart] [test: a U+2028 after the last directive
that spaces and a comment follow, an empty line and a statement follow, in a
title of a radar chart] [test: a U+2028 between two directives, spaces and a
comment after the last one, a comment line follows, in a title of a radar chart]
[test: a U+2028 between two directives, spaces and a comment after the last one,
an empty line follows, in a title of a radar chart] [test: a U+2028 between two
directives, spaces and a comment after the last one, a line of whitespace
follows, in a title of a radar chart] [test: a U+2028 between two directives,
spaces and a comment after the last one, a directive line follows, in a title of
a radar chart] [test: a U+2028 between two directives, spaces and a comment
after the last one, a comment line and a statement follow, in a title of a radar
chart] [test: a U+2028 between two directives, spaces and a comment after the
last one, an empty line and a statement follow, in a title of a radar chart]
[test: a U+2028 between two directives, spaces and a comment after the last one,
the text ends, in a title of a radar chart] [test: a U+2028 between two
directives, spaces and a comment after the last one, a comment line follows, in
a title of a radar chart] [test: a U+2028 between two directives, spaces and a
comment after the last one, an empty line follows, in a title of a radar chart]
[test: a U+2028 between two directives, spaces and a comment after the last one,
a line of whitespace follows, in a title of a radar chart] [test: a U+2028
between two directives, spaces and a comment after the last one, a directive
line follows, in a title of a radar chart] [test: a U+2028 between two
directives, spaces and a comment after the last one, a comment line and a
statement follow, in a title of a radar chart] [test: a U+2028 between two
directives, spaces and a comment after the last one, an empty line and a
statement follow, in a title of a radar chart] [test: a line of a directive, two
spaces before a comment line after a U+2028 before two directives, the text
ends, in a title of a radar chart] [test: a line of two spaces, a directive
before a comment line after a U+2028 before two directives, the text ends, in a
title of a radar chart] [test: a line of a tab, a directive before a comment
line after a U+2028 before two directives, the text ends, in a title of a radar
chart] [test: a line of a directive, a tab before a comment line after a U+2028
before two directives, the text ends, in a title of a radar chart] [test: a line
of a no-break space, a directive before a comment line after a U+2028 before two
directives, the text ends, in a title of a radar chart] [test: a line of a
directive, a no-break space before a comment line after a U+2028 before two
directives, the text ends, in a title of a radar chart] [test: a line of a
directive, two spaces, a directive before a comment line after a U+2028 before
two directives, the text ends, in a title of a radar chart] [test: a line of a
directive, U+2028 before a comment line after a U+2028 before two directives,
the text ends, in a title of a radar chart] [test: a line of a directive, a
space, a comment before a comment line after a U+2028 before two directives, the
text ends, in a title of a radar chart] [test: a line of a tab before a comment
line after a U+2028 before a directive, the text ends, in a title of a radar
chart] [test: a line of a no-break space before a comment line after a U+2028
before a directive, the text ends, in a title of a radar chart] [test: a line of
U+3000 before a comment line after a U+2028 before a directive, the text ends,
in a title of a radar chart] [test: a line of a vertical tab before a comment
line after a U+2028 before a directive, the text ends, in a title of a radar
chart] [test: a line of a form feed before a comment line after a U+2028 before
a directive, the text ends, in a title of a radar chart] [test: a line of U+2028
before a comment line after a U+2028 before a directive, the text ends, in a
title of a radar chart] [test: a line of U+2029 before a comment line after a
U+2028 before a directive, the text ends, in a title of a radar chart] [test: a
line of U+0085 before a comment line after a U+2028 before a directive, the text
ends, in a title of a radar chart] [test: a line of U+180E before a comment line
after a U+2028 before a directive, the text ends, in a title of a radar chart]
[test: U+2028 between two directives and after the last, a comment touches it,
the text ends, in a title of a radar chart] [test: U+2028 between two directives
and after the last, a comment follows after spaces, the text ends, in a title of
a radar chart] [test: U+2029 between two directives and after the last, a
comment follows after spaces, the text ends, in a title of a radar chart] [test:
U+2029 between two directives and U+2028 after the last, a comment follows after
a tab, the text ends, in a title of a radar chart] [test: U+2028 between two
directives and after the last, a comment follows after a no-break space, the
text ends, in a title of a radar chart] [test: U+2028 between two directives and
after the last, a comment follows after spaces, a statement follows, in a title
of a radar chart] [test: U+2028 between two directives and after the last, a
comment follows after spaces, an empty line and a statement follow, in a title
of a radar chart] [test: U+2028 between two directives and after the last, a
comment follows after spaces, a directive line and a statement follow, in a
title of a radar chart] [test: U+2028 between two directives and after the last,
a comment follows after spaces, a comment line and a statement follow, in a
title of a radar chart] [test: U+2028 between two directives and after the last,
a comment follows after spaces, a comment line follows and the text ends, in a
title of a radar chart] [test: U+2028 between two directives and after the last,
a comment follows after spaces, a directive line follows and the text ends, in a
title of a radar chart] [test: U+2028 between the first and the second of three
directives, between the second and the third, and after the third, a comment
touches it, the text ends, in a title of a radar chart] [test: U+2028 before the
directives, between two directives, and after the last, a comment touches it,
the text ends, in a title of a radar chart] [test: U+2028 between two directives
of a title of directives only and after the last, a comment follows after
spaces, the text ends, in a title of a radar chart] [test: U+2028 after the last
directive, a no-break space and a comment after it, the text ends, in a title of
a radar chart] [test: U+2028 between two directives, a no-break space and a
comment after the last, the text ends, in a title of a radar chart] [test:
U+2028 after the last directive, U+3000 and a comment after it, the text ends,
in a title of a radar chart] [test: U+2028 between two directives, U+3000 and a
comment after the last, the text ends, in a title of a radar chart] [test:
U+2028 after the last directive, a space and a no-break space and a comment
after it, the text ends, in a title of a radar chart] [test: U+2028 between two
directives, a space and a no-break space and a comment after the last, the text
ends, in a title of a radar chart] [test: U+2028 after the last directive, a
no-break space and a comment after it, a statement follows, in a title of a
radar chart] [test: U+2028 between two directives and after the last, two spaces
after the first, a comment touches the last U+2028, the text ends, in a title of
a radar chart] [test: U+2028 between two directives and after the last, a tab
after the first, a comment touches the last U+2028, the text ends, in a title of
a radar chart] [test: U+2028 between two directives and after the last, a
no-break space after the first, a comment touches the last U+2028, the text
ends, in a title of a radar chart] [test: U+2028 between two directives and
after the last, U+3000 after the first, a comment touches the last U+2028, the
text ends, in a title of a radar chart] [test: U+2028 between two directives and
after the last, two spaces before the first, a comment touches the last U+2028,
the text ends, in a title of a radar chart] [test: U+2028 between two directives
and after the last, a tab before the first, a comment touches the last U+2028,
the text ends, in a title of a radar chart] [test: U+2028 between two directives
and after the last, a no-break space before the first, a comment touches the
last U+2028, the text ends, in a title of a radar chart] [test: U+2029 between
two directives, two spaces after it, and U+2028 after the last, a comment
touches the last U+2028, the text ends, in a title of a radar chart] [test:
U+2028 between two directives of a title of directives only, two spaces after
it, and U+2028 after the last, a comment touches the last U+2028, the text ends,
in a title of a radar chart] [test: U+2028 between two directives, two spaces
after it, and U+2028 after the last, a comment touches the last U+2028, a
statement follows, in a title of a radar chart] [test: U+2028 between two
directives, two spaces after it, a comment touches the last directive, the text
ends, in a title of a radar chart] [test: U+2028 between two directives, two
spaces after it, a comment follows the last directive after spaces, the text
ends, in a title of a radar chart] [test: U+2028 between two directives, a
no-break space before the comment, the text ends, in a title of a radar chart]
[test: U+2028 between two directives, two spaces after it, a comment touches the
last directive, a statement follows, in a title of a radar chart] [test: U+2028
between the first and the second of three directives and between the second and
the third, a comment follows the third after a space, the text ends, in a title
of a radar chart] [test: U+2028 between the first and the second of three
directives and between the second and the third, a comment touches the third,
the text ends, in a title of a radar chart] [test: U+2029 between the first and
the second of three directives and between the second and the third, a comment
follows the third after two spaces, the text ends, in a title of a radar chart]
[test: U+2028 between the first and the second of three directives and between
the second and the third, a comment follows the third after a space, a statement
follows, in a title of a radar chart] [test: U+2028 between the first and the
second of three directives and between the second and the third of a title of
directives only, a comment follows the third after a space, the text ends, in a
title of a radar chart] [test: U+2028 between two directives and after the last,
a comment line stands between the last U+2028 and a statement, in a title of a
radar chart] [test: a `;` after the last directive, touching the directive,
U+2028 after it, the text ends, in a title of a radar chart] [test: a `;` after
the last directive, two spaces after the directive, U+2028 after it, the text
ends, in a title of a radar chart] [test: a `;` after the last directive,
touching the directive, U+2029 after it, the text ends, in a title of a radar
chart] [test: a `;` after the last directive, two spaces after the directive,
U+2029 after it, the text ends, in a title of a radar chart] [test: a `;` after
the last directive, touching the directive, a space and U+2028 after it, the
text ends, in a title of a radar chart] [test: a `;` after the last directive,
two spaces after the directive, a space and U+2028 after it, the text ends, in a
title of a radar chart] [test: a `;` after the last directive, touching the
directive, U+2028 and a space after it, the text ends, in a title of a radar
chart] [test: a `;` after the last directive, two spaces after the directive,
U+2028 and a space after it, the text ends, in a title of a radar chart] [test:
a `;` after the last directive, touching the directive, a no-break space and
U+2028 after it, the text ends, in a title of a radar chart] [test: a `;` after
the last directive, two spaces after the directive, a no-break space and U+2028
after it, the text ends, in a title of a radar chart] [test: a `;` after the
last directive, touching the directive, U+2028 and a no-break space after it,
the text ends, in a title of a radar chart] [test: a `;` after the last
directive, two spaces after the directive, U+2028 and a no-break space after it,
the text ends, in a title of a radar chart] [test: a `;` after the last
directive, touching the directive, U+2028, a space, and U+2028 after it, the
text ends, in a title of a radar chart] [test: a `;` after the last directive,
two spaces after the directive, U+2028, a space, and U+2028 after it, the text
ends, in a title of a radar chart] [test: a `;` after the last directive,
touching the directive, two spaces and U+2028 after it, the text ends, in a
title of a radar chart] [test: a `;` after the last directive, two spaces after
the directive, two spaces and U+2028 after it, the text ends, in a title of a
radar chart] [test: a `;` after the last directive, touching the directive, a
no-break space after it, the text ends, in a title of a radar chart] [test: a
`;` after the last directive, two spaces after the directive, a no-break space
after it, the text ends, in a title of a radar chart] [test: a `;` after the
last directive, touching the directive, U+3000 after it, the text ends, in a
title of a radar chart] [test: a `;` after the last directive, two spaces after
the directive, U+3000 after it, the text ends, in a title of a radar chart]
[test: a `;` after the last directive, U+2028 after it, a statement follows, in
a title of a radar chart] [test: a `;` after the last directive, two spaces and
U+2028 after it, a statement follows, in a title of a radar chart] [test: a `;`
after the last directive, a no-break space after it, a statement follows, in a
title of a radar chart] [test: a `;`, two spaces, a `;`, and U+2028 after the
last directive, the text ends, in a title of a radar chart] [test: a line of a
directive and a `;` before a comment line after a U+2028 before a directive, the
text ends, in a title of a radar chart] [test: a line of a `;` and a comment
before a comment line after a U+2028 before a directive, the text ends, in a
title of a radar chart] [test: a line of a comment that holds a `;` before a
comment line after a U+2028 before a directive, the text ends, in a title of a
radar chart] [test: a line of a directive and a comment that holds a `;` before
a comment line after a U+2028 before a directive, the text ends, in a title of a
radar chart] [test: a line of a directive that holds a `;` before a comment line
after a U+2028 before a directive, the text ends, in a title of a radar chart]
[test: a `;` before the U+2028 between two directives, a comment follows the
last directive after two spaces, the text ends, in a title of a radar chart]
[test: a `;` before the U+2028 between two directives, two spaces after the
U+2028, a comment follows the last directive after two spaces, the text ends, in
a title of a radar chart] [test: a `;` between two directives, a U+2028 after
the last directive, two spaces and a comment after it, the text ends, in a title
of a radar chart] [test: a `;` after the U+2028 between two directives, a
comment follows the last directive after two spaces, the text ends, in a title
of a radar chart] [test: a `;` before the U+2028 between two directives, two
spaces after the U+2028, a comment follows the last directive after two spaces,
a statement follows, in a title of a radar chart] [test: two U+2028 with two
spaces on each side between two directives, a comment follows the last directive
after two spaces, the text ends, in a title of a radar chart] [test: two U+2029
between two directives, a comment follows the last directive after two spaces,
the text ends, in a title of a radar chart] [test: U+2028 and U+2029 between two
directives, a comment follows the last directive after two spaces, the text
ends, in a title of a radar chart] [test: two U+2028 after the last directive, a
comment touches the second, the text ends, in a title of a radar chart] [test:
U+2028 and U+2029 with two spaces on each side after the last directive, a
comment follows the second after two spaces, the text ends, in a title of a
radar chart] [test: two U+2028 with two spaces on each side after a single
directive, a comment follows after two spaces, the text ends, in a title of a
radar chart] [test: a `;` inside the comment after the last directive, two
spaces before the comment, the text ends, in a title of a radar chart] [test: a
U+2028 between the text and a directive, a U+2028 between the directive and the
comment, an empty line and a statement follow, in a title of a radar chart]
[test: a U+2028 after the last directive of a title of directives only, two
spaces before and after it, a comment follows, the text ends, in a title of a
radar chart] [test: two U+2028 before a directive that a comment touches, an
empty line and a statement follow, in a title of a radar chart] [test: two
U+2028 before a directive that a comment follows after spaces, an empty line and
a statement follow, in a title of a radar chart] [test: U+2029 and U+2028 before
a directive that a comment touches, the text ends, in a title of a radar chart]
[test: two U+2028 before a directive that a comment touches, a comment line
follows, in a title of a radar chart] [test: two U+2028 before a directive that
a comment touches, a line of whitespace follows, in a title of a radar chart]
[test: two U+2028 before a directive that a comment touches, a directive line
follows, in a title of a radar chart] [test: a comment after the last directive
after two spaces, a comment line that holds a `;` and an empty line follow, a
statement follows, in a title of a radar chart] [test: a U+2028 before a
directive that a comment follows after two spaces, a comment line that holds a
`;` follows, a statement follows, in a title of a radar chart] [test: a comment
after the last directive after two spaces, a directive line that holds a `;` and
an empty line follow, a statement follows, in a title of a radar chart] [test: a
directive that starts the text, two spaces and a text after it, spaces at the
end, the text ends, in a title of a radar chart] [test: two directives that
touch and start the text, a text after them, spaces at the end, the text ends,
in a title of a radar chart] [test: a directive that starts the text, two spaces
and a text after it, spaces at the end, a statement follows, in a title of a
radar chart] [test: a directive that starts the text, two spaces and a text
after it, a statement whose label holds a `;` follows, in a title of a radar
chart]

[fixture: radar/title/title-empty]

[fixture: radar/title/title-null-next-comment]

[fixture: radar/title/title-null-next-global]

[fixture: radar/title/title-quote-raw]

[fixture: radar/semicolons/released-output-not-stated-semicolon-selected-kept]

A directive at the start of the text has one space after it also where
whitespace separates it from a second directive, and in an `accTitle:` or
`accDescr:` line, as a block comment between two things has. Only the gaps up to
the text change there. A title and an accessibility line leave out the spaces
and tabs at the end of the line, which mermaid.js draws the same, since
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) has no whitespace at
the end of a line: `title %%{x}%%  %%{y}%%  T  ` is printed
`title %%{x}%% %%{y}%% T`. `accTitle: %%{x}%%  T  ` is printed
`accTitle: %%{x}%% T`.

[fixture: title/title-directives-apart-then-text-space-added] [fixture:
accessibility-lines/acctitle-directive-before-text-end-blanks-dropped]

Input (escaped): `"radar-beta\ntitle\t  Topic  words\t \n"`.

Output
([title/title-edge-trim-output.mmd](../tests/fixtures/radar/title/title-edge-trim-output.mmd)):

```mmd
radar-beta
  title Topic words
```

### Accessibility lines

Print `accTitle: value` and `accDescr: value`, except as the paragraphs below
state, as the [paragraph on a directive before the text](#title) states, and as
the [Semicolons](#semicolons) section states: the colon touches its keyword, and
one space precedes a trimmed nonempty value. The colon is the colon of a key:
the line gives the diagram its one title or description, so none stands before
it and one follows (step 2 of
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is), and the row of
its table for the title and the description of a diagram). Empty values end at
the colon; where nothing follows the colon on its line,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves no spaces or
tabs after it, as it leaves none at the end of a line (`a = 1;` and three spaces
is printed `a = 1;`); never join a next-line value. Consistent outer spacing
does not rewrite internal text, except that a run of spaces and tabs inside the
value of an `accDescr` or of an `accTitle` is printed as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but for a tab that stands alone in an `accTitle`, which stays, since the tooltip
shows it.

[fixture: radar/accessibility-lines/acc-title-single-tab-kept]

Braces after a colon remain line text. A `;` after the text of a title or of an
accessibility line stays where the text holds it. Where the line rule of
mermaid.js does not apply to the line, as in `accTitle: a;` and `accTitle: a;;`
alone on their lines, the text holds the `;`, and the text with and without it
differs in the Db of the pinned version and in the drawn text. Where the rule
applies to the line (see
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-)), it ignores a
single `;`, which the text does not hold and which is left out where
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says
(`accTitle: style:#red;` is printed `accTitle: style:#red`); where two `;`
follow, it ignores the last, and removing one makes it ignore another (see
[A line that a `;` ends](./compatibility.md#a-line-that-a--ends)). Where a value
has text and no directive stands before its text or inside it, and no U+2028 or
U+2029 stands inside the text, the directives that end it are printed as
follows, by what stands before them and after them, except for the cases that
the [title list](#title) excludes. A wide space is one of U+000B, U+000C,
U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, and U+FEFF. Where a
U+2028 or U+2029 stands before the directives and a comment follows the last
one, a line outside the cases excluded from the title list is printed as under
item 6 of the title list, and where item 6 of the title list splits it, none of
the items below applies to it. The colon touches the keyword, so a gap before it
is printed as no gap even where the line stays as written:

- Where only spaces and tabs, or nothing, stand before the directives, no
  directive that is not closed holds a U+2028 or a U+2029, and nothing but
  spaces and tabs follow the last one, one space is printed before each
  directive that has spaces or tabs before it, and the spaces and tabs after the
  last one are left out, whatever the spaces and tabs at the end of the line. A
  `;` in the text before the first directive changes nothing here, as in a
  title: `accTitle: T;  %%{x}%%  %%{y}%%` is printed
  `accTitle: T; %%{x}%% %%{y}%%`.
  [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this form:
  Prettier prints JavaScript `x = 1  /* a */  /* b */  ` with one space before
  each comment and none at the end of the line.

  [fixture: accessibility-lines/acc-title-semicolon-in-the-text-then-directives]

- Where a wide space stands before the directives, they touch one another, and
  the end of the line or a comment touches the last one, the character is
  printed as one space with the rest of its run. So it does where a U+2028 or
  U+2029 stands there and the end of the line touches the last one.
- Where a wide space stands before the directives and spaces or tabs and another
  directive or a comment follow the first one, the character stays, and each run
  of spaces and tabs after it before a directive or the comment is printed as
  one space.
- Where a U+2028 or U+2029 stands before the directives, no comment follows the
  last one, and spaces or tabs and another directive follow the first one, the
  character is printed as one space with the spaces and tabs beside it, each run
  of spaces and tabs before another directive is printed as one space, and the
  spaces and tabs after the last one are left out.

  [test: a U+2028 before two directives that spaces separate, the text ends, in
  an accTitle line of a radar chart] [test: a U+2028 before two directives that
  spaces separate, the text ends, in an accDescr line of a radar chart]

- Where the text stands before the directives and a wide space stands between
  two of them, the line stays as written, whatever follows the last one.
- Where the text stands before the directives and a wide space stands after the
  last one, also after spaces or tabs, the line stays as written, whatever
  follows the character. A value with a directive inside its text stays as
  written too.

Where a comment follows the last directive, no U+2028 or U+2029 stands between
the text and the comment, none of the cases excluded from the title list applies
to the line, and neither of items 5 and 6 applies, a run of spaces and tabs
before each directive and before the comment is printed as one space, also where
the comment holds a `;` (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) leaves out the spaces
at the end of the line (item 1), as Prettier ends no line with whitespace.

Where a U+2028 or U+2029 stands inside the text of an accessibility line with no
directive before or inside the text, or the value holds directives only, and
none of the cases excluded from the title list applies to the line, the spaces
and tabs at the end of the line are left out first, and the line that is left
decides how it is printed. Item 6 of the title list splits it where that item
says so. Otherwise the following lines stay as written, apart from one space
before a comment that touches a directive, and items 3 and 4 do not apply to
them:

[fixture: accessibility-lines/acc-of-directives-only] [test: a U+2028 inside a
title or accessibility line that one directive ends]

- A line with a U+2028 or U+2029 inside the text, or a line of directives only
  with a wide space, U+2028, or U+2029 before the first directive, where spaces,
  tabs, or wide spaces stand after the first directive, outside the directives
  and the comment.

  [test: a U+2028 inside a title or accessibility line that two spaced
  directives end] [test: U+2028 before two spaced directives of a title or
  accessibility line] [test: a no-break space before two spaced directives of a
  title or accessibility line] [test: wide spaces after the first directive that
  ends a title or accessibility text with a U+2028] [test: wide spaces before
  and after a directive of a title or accessibility line of directives only]
  [test: a comment that touches the second of two spaced directives of a title
  or accessibility line]

- Any other line of directives only, where spaces or tabs stand between two
  directives, or between the last one and a comment, and no wide space stands
  after the first directive, outside the directives and the comment.

  [fixture: accessibility-lines/acc-of-directives-only] [test: a wide space in
  the comment of a title or accessibility line of directives only]

In a line of directives only with no wide space, U+2028, or U+2029 before the
first directive and a wide space after it, outside the directives and the
comment, the line stays as written from that wide space on, apart from one space
before a comment that touches a directive. Where a space or a tab follows the
colon in such a line, one space is printed before each directive that stands
before that wide space, also where it touches the one before, and spaces and
tabs between the last of those directives and the wide space are one space.

[test: touching directives before a wide space of a title or accessibility line]
[test: spaces before a wide space after the directives of a title or
accessibility line] [test: spaces after a wide space between the directives of a
title or accessibility line] [test: a comment that touches a directive after a
wide space of a title or accessibility line] [test: one space after the keyword
before a wide space between the directives of a title or accessibility line]

The other items print every other line as they print a line of any other text,
so each run of spaces and tabs before a directive, the one after the keyword
included, is one space.

[fixture: accessibility-lines/acc-of-directives-only]

Where no U+2028 or U+2029 stands in the line, a `;` inside its comment makes no
difference to it, so a line that holds one only there is printed under the items
above, unless a line between it and the next statement holds a `;` inside a
comment.

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [fixture:
accessibility-lines/acc-directives-end-tabs-dropped] [fixture:
accessibility-lines/acc-directives-in-the-text-kept] [fixture:
accessibility-lines/acc-directives-then-comment] [fixture:
accessibility-lines/acctitle-directives-end-at-the-end-of-the-text] [fixture:
accessibility-lines/accdescr-directives-end-at-the-end-of-the-text] [fixture:
accessibility-lines/acc-directives-end-before-comment-line-and-empty-line]
[fixture: radar/accessibility-lines/a11y-lines-fixed] [fixture:
radar/accessibility-lines/acctitle-lone-semicolon-kept] [fixture:
radar/accessibility-lines/acctitle-directive-semicolon-kept] [fixture:
radar/accessibility-lines/acctitle-two-semicolons-kept] [fixture:
radar/accessibility-lines/accdescr-lone-semicolon-kept] [fixture:
radar/accessibility-lines/accdescr-directive-semicolon-kept] [fixture:
radar/accessibility-lines/accdescr-two-semicolons-kept] [fixture:
radar/accessibility-lines/acctitle-selected-semicolon-dropped] [fixture:
radar/accessibility-lines/released-output-not-stated-acctitle-selected-two-semicolons-kept]
[fixture: radar/accessibility-lines/accdescr-selected-semicolon-dropped]
[fixture:
radar/accessibility-lines/released-output-not-stated-accdescr-selected-two-semicolons-kept]
[test: a no-break space after the last directive of an accTitle line of a radar
chart] [test: a no-break space before the directive that ends an accTitle line
of a radar chart] [test: a no-break space after the last directive of an
accDescr line of a radar chart] [test: a no-break space before the directive
that ends an accDescr line of a radar chart] [test: U+2028 before the directive
that ends an accTitle line of a radar chart] [test: a no-break space before a
directive that a space and a comment follow in an accDescr line of a radar
chart] [test: the gap before the colon of an accTitle line with a no-break space
after its last directive of a radar chart] [test: U+3000 after the last
directive of an accTitle line of a radar chart] [test: U+2028 after the last
directive of an accTitle line of a radar chart] [test: U+2029 after the last
directive of an accTitle line of a radar chart] [test: U+3000 before the
directive that ends an accTitle line of a radar chart] [test: U+2029 before the
directive that ends an accTitle line of a radar chart] [test: U+3000 after the
last directive of an accDescr line of a radar chart] [test: U+2028 after the
last directive of an accDescr line of a radar chart] [test: U+2029 after the
last directive of an accDescr line of a radar chart] [test: U+3000 before the
directive that ends an accDescr line of a radar chart] [test: U+2028 before the
directive that ends an accDescr line of a radar chart] [test: U+2029 before the
directive that ends an accDescr line of a radar chart] [test: a no-break space
before a directive that a space and a comment follow in an accTitle line of a
radar chart] [test: U+2028 before the last directive, a space and a tab after
it, in an accTitle line of a radar chart] [test: U+2029 before the last
directive, a space and a tab after it, in an accTitle line of a radar chart]
[test: a space, a tab, and a no-break space after the last directive of an
accTitle line of a radar chart] [test: a space, a tab, and U+3000 after the last
directive of an accTitle line of a radar chart] [test: the gap before the colon
of an accTitle line with U+3000 after its last directive of a radar chart]
[test: a space, a tab, and U+2028 after the last directive of an accTitle line
of a radar chart] [test: the gap before the colon of an accTitle line with
U+2028 after its last directive of a radar chart] [test: a space, a tab, and
U+2029 after the last directive of an accTitle line of a radar chart] [test: the
gap before the colon of an accTitle line with U+2029 after its last directive of
a radar chart] [test: a semicolon before the directive of an accTitle line of a
radar chart, spaces after it] [test: a semicolon and spaces before the directive
that ends an accTitle line of a radar chart] [test: a semicolon after the last
directive of an accTitle line of a radar chart, spaces around it] [test: U+2028
before the last directive, a space and a tab after it, in an accDescr line of a
radar chart] [test: U+2029 before the last directive, a space and a tab after
it, in an accDescr line of a radar chart] [test: a space, a tab, and a no-break
space after the last directive of an accDescr line of a radar chart] [test: the
gap before the colon of an accDescr line with a no-break space after its last
directive of a radar chart] [test: a space, a tab, and U+3000 after the last
directive of an accDescr line of a radar chart] [test: the gap before the colon
of an accDescr line with U+3000 after its last directive of a radar chart]
[test: a space, a tab, and U+2028 after the last directive of an accDescr line
of a radar chart] [test: the gap before the colon of an accDescr line with
U+2028 after its last directive of a radar chart] [test: a space, a tab, and
U+2029 after the last directive of an accDescr line of a radar chart] [test: the
gap before the colon of an accDescr line with U+2029 after its last directive of
a radar chart] [test: a semicolon before the directive of an accDescr line of a
radar chart, spaces after it] [test: a semicolon and spaces before the directive
that ends an accDescr line of a radar chart] [test: a semicolon after the last
directive of an accDescr line of a radar chart, spaces around it] [test: a
semicolon before the directive of an accTitle line of a radar chart, a space and
a comment after it] [test: a semicolon and spaces before a directive that a
comment touches in an accTitle line of a radar chart] [test: a comment that ends
with a semicolon after the last directive of an accTitle line of a radar chart]
[test: a comment that has a space before its semicolon after the last directive
of an accTitle line of a radar chart] [test: a comment that starts with a
semicolon after the last directive of an accTitle line of a radar chart] [test:
a semicolon before the directive of an accDescr line of a radar chart, a space
and a comment after it] [test: a semicolon and spaces before a directive that a
comment touches in an accDescr line of a radar chart] [test: a comment that ends
with a semicolon after the last directive of an accDescr line of a radar chart]
[test: a comment that has a space before its semicolon after the last directive
of an accDescr line of a radar chart] [test: a comment that starts with a
semicolon after the last directive of an accDescr line of a radar chart] [test:
U+3000 before a directive that a space and a comment follow in an accTitle line
of a radar chart] [test: the gap before the colon of an accTitle line with
U+2028 before the last directive, a space and a tab after it of a radar chart]
[test: the gap before the colon of an accTitle line with U+2029 before the last
directive, a space and a tab after it of a radar chart] [test: the gap before
the colon of an accTitle line with a semicolon before the directive, spaces
after it of a radar chart] [test: the gap before the colon of an accTitle line
with a semicolon and spaces before the directive that ends it of a radar chart]
[test: the gap before the colon of an accTitle line with a semicolon after the
last directive of a radar chart] [test: the gap before the colon of an accTitle
line with a space, a tab, and a no-break space after the last directive of a
radar chart] [test: the gap before the colon of an accTitle line with a space, a
tab, and U+3000 after the last directive of a radar chart] [test: the gap before
the colon of an accTitle line with a space, a tab, and U+2028 after the last
directive of a radar chart] [test: the gap before the colon of an accTitle line
with a space, a tab, and U+2029 after the last directive of a radar chart]
[test: a semicolon that the line rule ignores before the directive of an
accTitle line of a radar chart, spaces after it] [test: U+3000 before a
directive that a space and a comment follow in an accDescr line of a radar
chart] [test: the gap before the colon of an accDescr line with U+2028 before
the last directive, a space and a tab after it of a radar chart] [test: the gap
before the colon of an accDescr line with U+2029 before the last directive, a
space and a tab after it of a radar chart] [test: the gap before the colon of an
accDescr line with a semicolon before the directive, spaces after it of a radar
chart] [test: the gap before the colon of an accDescr line with a semicolon and
spaces before the directive that ends it of a radar chart] [test: the gap before
the colon of an accDescr line with a semicolon after the last directive of a
radar chart] [test: the gap before the colon of an accDescr line with a space, a
tab, and a no-break space after the last directive of a radar chart] [test: the
gap before the colon of an accDescr line with a space, a tab, and U+3000 after
the last directive of a radar chart] [test: the gap before the colon of an
accDescr line with a space, a tab, and U+2028 after the last directive of a
radar chart] [test: the gap before the colon of an accDescr line with a space, a
tab, and U+2029 after the last directive of a radar chart] [test: a semicolon
that the line rule ignores before the directive of an accDescr line of a radar
chart, spaces after it] [test: the gap before the colon of an accTitle line that
holds only `a;` of a radar chart] [test: the gap before the colon of an accDescr
line that holds only `a;` of a radar chart] [test: the gap before the colon of
an accTitle line that holds only `style:#x;` of a radar chart] [test: the gap
before the colon of an accTitle line with a semicolon inside the directive,
spaces after it, of a radar chart] [test: the gap before the colon of an
accDescr line with a semicolon inside the directive that ends it, of a radar
chart] [test: a semicolon inside the directive of an accDescr line, spaces and a
comment after it, of a radar chart] [test: a semicolon inside the directive that
ends an accTitle line, spaces before it, of a radar chart] [test: a second
semicolon touching the semicolon that the line rule ignores, a tab and a
directive after them, in an accTitle line of a radar chart] [test: spaces and a
second semicolon after the semicolon that the line rule ignores, a directive
after them, in an accTitle line of a radar chart] [test: a second semicolon
touching the semicolon that the line rule ignores, spaces and a directive after
them, in an accDescr line of a radar chart] [test: U+2029 and a directive after
the semicolon that the line rule ignores, in an accTitle line of a radar chart]
[test: U+2028 and a directive after the semicolon that the line rule ignores, in
an accDescr line of a radar chart] [test: spaces and a directive after the
semicolon that the line rule ignores, in an accDescr line of a radar chart]
[test: a no-break space and a directive after the semicolon that the line rule
ignores, in an accDescr line of a radar chart] [test: a tab before the text of a
title that ends with a semicolon, of a radar chart] [test: spaces before the
text of an accTitle line that ends with a semicolon, of a radar chart] [test: no
gap before the text of an accTitle line that ends with a semicolon, of a radar
chart] [test: a tab before the text of an accDescr line that ends with a
semicolon, of a radar chart] [test: the gap before the colon of an accTitle line
that ends with a semicolon, of a radar chart] [test: the gap before the colon of
an accDescr line with a semicolon inside the last of two directives, of a radar
chart] [test: U+000B before the directive that ends an accTitle line of a radar
chart] [test: U+000B before a directive that a space and a comment follow in an
accDescr line of a radar chart] [test: U+000B after the last directive of an
accTitle line of a radar chart] [test: U+000B after the last directive and
spaces of an accDescr line, spaces after it, of a radar chart] [test: U+000C
before the directive that ends an accTitle line of a radar chart] [test: U+000C
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+000C after the last directive of an accTitle line of a
radar chart] [test: U+000C after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: a no-break space after the last
directive and spaces of an accDescr line, spaces after it, of a radar chart]
[test: U+1680 before the directive that ends an accTitle line of a radar chart]
[test: U+1680 before a directive that a space and a comment follow in an
accDescr line of a radar chart] [test: U+1680 after the last directive of an
accTitle line of a radar chart] [test: U+1680 after the last directive and
spaces of an accDescr line, spaces after it, of a radar chart] [test: U+2000
before the directive that ends an accTitle line of a radar chart] [test: U+2000
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+2000 after the last directive of an accTitle line of a
radar chart] [test: U+2000 after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: U+2001 before the directive that
ends an accTitle line of a radar chart] [test: U+2001 before a directive that a
space and a comment follow in an accDescr line of a radar chart] [test: U+2001
after the last directive of an accTitle line of a radar chart] [test: U+2001
after the last directive and spaces of an accDescr line, spaces after it, of a
radar chart] [test: U+2002 before the directive that ends an accTitle line of a
radar chart] [test: U+2002 before a directive that a space and a comment follow
in an accDescr line of a radar chart] [test: U+2002 after the last directive of
an accTitle line of a radar chart] [test: U+2002 after the last directive and
spaces of an accDescr line, spaces after it, of a radar chart] [test: U+2003
before the directive that ends an accTitle line of a radar chart] [test: U+2003
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+2003 after the last directive of an accTitle line of a
radar chart] [test: U+2003 after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: U+2004 before the directive that
ends an accTitle line of a radar chart] [test: U+2004 before a directive that a
space and a comment follow in an accDescr line of a radar chart] [test: U+2004
after the last directive of an accTitle line of a radar chart] [test: U+2004
after the last directive and spaces of an accDescr line, spaces after it, of a
radar chart] [test: U+2005 before the directive that ends an accTitle line of a
radar chart] [test: U+2005 before a directive that a space and a comment follow
in an accDescr line of a radar chart] [test: U+2005 after the last directive of
an accTitle line of a radar chart] [test: U+2005 after the last directive and
spaces of an accDescr line, spaces after it, of a radar chart] [test: U+2006
before the directive that ends an accTitle line of a radar chart] [test: U+2006
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+2006 after the last directive of an accTitle line of a
radar chart] [test: U+2006 after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: U+2007 before the directive that
ends an accTitle line of a radar chart] [test: U+2007 before a directive that a
space and a comment follow in an accDescr line of a radar chart] [test: U+2007
after the last directive of an accTitle line of a radar chart] [test: U+2007
after the last directive and spaces of an accDescr line, spaces after it, of a
radar chart] [test: U+2008 before the directive that ends an accTitle line of a
radar chart] [test: U+2008 before a directive that a space and a comment follow
in an accDescr line of a radar chart] [test: U+2008 after the last directive of
an accTitle line of a radar chart] [test: U+2008 after the last directive and
spaces of an accDescr line, spaces after it, of a radar chart] [test: U+2009
before the directive that ends an accTitle line of a radar chart] [test: U+2009
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+2009 after the last directive of an accTitle line of a
radar chart] [test: U+2009 after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: U+200A before the directive that
ends an accTitle line of a radar chart] [test: U+200A before a directive that a
space and a comment follow in an accDescr line of a radar chart] [test: U+200A
after the last directive of an accTitle line of a radar chart] [test: U+200A
after the last directive and spaces of an accDescr line, spaces after it, of a
radar chart] [test: U+202F before the directive that ends an accTitle line of a
radar chart] [test: U+202F before a directive that a space and a comment follow
in an accDescr line of a radar chart] [test: U+202F after the last directive of
an accTitle line of a radar chart] [test: U+202F after the last directive and
spaces of an accDescr line, spaces after it, of a radar chart] [test: U+205F
before the directive that ends an accTitle line of a radar chart] [test: U+205F
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+205F after the last directive of an accTitle line of a
radar chart] [test: U+205F after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: U+3000 after the last directive
and spaces of an accDescr line, spaces after it, of a radar chart] [test: U+FEFF
before the directive that ends an accTitle line of a radar chart] [test: U+FEFF
before a directive that a space and a comment follow in an accDescr line of a
radar chart] [test: U+FEFF after the last directive of an accTitle line of a
radar chart] [test: U+FEFF after the last directive and spaces of an accDescr
line, spaces after it, of a radar chart] [test: a no-break space after the last
directive of an accTitle line, a comment touching it, of a radar chart] [test: a
no-break space after the last directive of an accDescr line, spaces and a
comment after it, of a radar chart] [test: U+2003 after the last directive of an
accTitle line, a comment touching it, of a radar chart] [test: U+2003 after the
last directive of an accDescr line, spaces and a comment after it, of a radar
chart] [test: a semicolon in the text, two directives with spaces between them,
an accTitle line, of a radar chart] [test: a semicolon in the text, two
directives that touch, spaces before them, an accTitle line, of a radar chart]
[test: a semicolon inside the first of two directives, a space between them, an
accDescr line, of a radar chart] [test: a semicolon inside the last of two
directives, spaces after it, an accDescr line, of a radar chart] [test: a
semicolon inside the last of two directives that end an accTitle line, spaces
before both, of a radar chart] [test: a semicolon that touches two directives in
an accTitle line, of a radar chart] [test: a semicolon after the last of two
directives in an accDescr line, spaces around it and a comment after it, of a
radar chart] [test: a semicolon in the text, a no-break space after the last
directive, an accTitle line, of a radar chart] [test: a semicolon inside the
directive, a no-break space after it, an accDescr line, of a radar chart] [test:
U+000B between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+000C
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: a no-break
space between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+1680
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2000
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2001
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2002
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2003
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2004
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2005
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2006
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2007
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2008
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+2009
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+200A
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+202F
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+205F
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+3000
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+FEFF
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accTitle line of a radar chart] [test: U+000B before
two directives that touch and end an accTitle line of a radar chart] [test:
U+000C before two directives that touch and end an accTitle line of a radar
chart] [test: a no-break space before two directives that touch and end an
accTitle line of a radar chart] [test: U+1680 before two directives that touch
and end an accTitle line of a radar chart] [test: U+2000 before two directives
that touch and end an accTitle line of a radar chart] [test: U+2001 before two
directives that touch and end an accTitle line of a radar chart] [test: U+2002
before two directives that touch and end an accTitle line of a radar chart]
[test: U+2003 before two directives that touch and end an accTitle line of a
radar chart] [test: U+2004 before two directives that touch and end an accTitle
line of a radar chart] [test: U+2005 before two directives that touch and end an
accTitle line of a radar chart] [test: U+2006 before two directives that touch
and end an accTitle line of a radar chart] [test: U+2007 before two directives
that touch and end an accTitle line of a radar chart] [test: U+2008 before two
directives that touch and end an accTitle line of a radar chart] [test: U+2009
before two directives that touch and end an accTitle line of a radar chart]
[test: U+200A before two directives that touch and end an accTitle line of a
radar chart] [test: U+202F before two directives that touch and end an accTitle
line of a radar chart] [test: U+205F before two directives that touch and end an
accTitle line of a radar chart] [test: U+3000 before two directives that touch
and end an accTitle line of a radar chart] [test: U+FEFF before two directives
that touch and end an accTitle line of a radar chart] [test: U+2028 before two
directives that touch and end an accTitle line of a radar chart] [test: U+2029
before two directives that touch and end an accTitle line of a radar chart]
[test: U+000B before the first of two directives that a space separates, in an
accTitle line of a radar chart] [test: U+000B before the first of two directives
that spaces separate, in an accTitle line of a radar chart] [test: U+000C before
the first of two directives that a space separates, in an accTitle line of a
radar chart] [test: U+000C before the first of two directives that spaces
separate, in an accTitle line of a radar chart] [test: a no-break space before
the first of two directives that a space separates, in an accTitle line of a
radar chart] [test: a no-break space before the first of two directives that
spaces separate, in an accTitle line of a radar chart] [test: U+1680 before the
first of two directives that a space separates, in an accTitle line of a radar
chart] [test: U+1680 before the first of two directives that spaces separate, in
an accTitle line of a radar chart] [test: U+2000 before the first of two
directives that a space separates, in an accTitle line of a radar chart] [test:
U+2000 before the first of two directives that spaces separate, in an accTitle
line of a radar chart] [test: U+2001 before the first of two directives that a
space separates, in an accTitle line of a radar chart] [test: U+2001 before the
first of two directives that spaces separate, in an accTitle line of a radar
chart] [test: U+2002 before the first of two directives that a space separates,
in an accTitle line of a radar chart] [test: U+2002 before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2003 before the first of two directives that a space separates, in an accTitle
line of a radar chart] [test: U+2003 before the first of two directives that
spaces separate, in an accTitle line of a radar chart] [test: U+2004 before the
first of two directives that a space separates, in an accTitle line of a radar
chart] [test: U+2004 before the first of two directives that spaces separate, in
an accTitle line of a radar chart] [test: U+2005 before the first of two
directives that a space separates, in an accTitle line of a radar chart] [test:
U+2005 before the first of two directives that spaces separate, in an accTitle
line of a radar chart] [test: U+2006 before the first of two directives that a
space separates, in an accTitle line of a radar chart] [test: U+2006 before the
first of two directives that spaces separate, in an accTitle line of a radar
chart] [test: U+2007 before the first of two directives that a space separates,
in an accTitle line of a radar chart] [test: U+2007 before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2008 before the first of two directives that a space separates, in an accTitle
line of a radar chart] [test: U+2008 before the first of two directives that
spaces separate, in an accTitle line of a radar chart] [test: U+2009 before the
first of two directives that a space separates, in an accTitle line of a radar
chart] [test: U+2009 before the first of two directives that spaces separate, in
an accTitle line of a radar chart] [test: U+200A before the first of two
directives that a space separates, in an accTitle line of a radar chart] [test:
U+200A before the first of two directives that spaces separate, in an accTitle
line of a radar chart] [test: U+202F before the first of two directives that a
space separates, in an accTitle line of a radar chart] [test: U+202F before the
first of two directives that spaces separate, in an accTitle line of a radar
chart] [test: U+205F before the first of two directives that a space separates,
in an accTitle line of a radar chart] [test: U+205F before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+3000 before the first of two directives that a space separates, in an accTitle
line of a radar chart] [test: U+3000 before the first of two directives that
spaces separate, in an accTitle line of a radar chart] [test: U+FEFF before the
first of two directives that a space separates, in an accTitle line of a radar
chart] [test: U+FEFF before the first of two directives that spaces separate, in
an accTitle line of a radar chart] [test: U+2028 before the first of two
directives that a space separates, in an accTitle line of a radar chart] [test:
U+2028 before the first of two directives that spaces separate, in an accTitle
line of a radar chart] [test: U+2029 before the first of two directives that a
space separates, in an accTitle line of a radar chart] [test: U+2029 before the
first of two directives that spaces separate, in an accTitle line of a radar
chart] [test: U+000B between two directives that end an accTitle line of a radar
chart] [test: U+000B between two directives, spaces after the last, in an
accDescr line of a radar chart] [test: U+000C between two directives that end an
accTitle line of a radar chart] [test: U+000C between two directives, spaces
after the last, in an accDescr line of a radar chart] [test: a no-break space
between two directives that end an accTitle line of a radar chart] [test: a
no-break space between two directives, spaces after the last, in an accDescr
line of a radar chart] [test: U+1680 between two directives that end an accTitle
line of a radar chart] [test: U+1680 between two directives, spaces after the
last, in an accDescr line of a radar chart] [test: U+2000 between two directives
that end an accTitle line of a radar chart] [test: U+2000 between two
directives, spaces after the last, in an accDescr line of a radar chart] [test:
U+2001 between two directives that end an accTitle line of a radar chart] [test:
U+2001 between two directives, spaces after the last, in an accDescr line of a
radar chart] [test: U+2002 between two directives that end an accTitle line of a
radar chart] [test: U+2002 between two directives, spaces after the last, in an
accDescr line of a radar chart] [test: U+2003 between two directives that end an
accTitle line of a radar chart] [test: U+2003 between two directives, spaces
after the last, in an accDescr line of a radar chart] [test: U+2004 between two
directives that end an accTitle line of a radar chart] [test: U+2004 between two
directives, spaces after the last, in an accDescr line of a radar chart] [test:
U+2005 between two directives that end an accTitle line of a radar chart] [test:
U+2005 between two directives, spaces after the last, in an accDescr line of a
radar chart] [test: U+2006 between two directives that end an accTitle line of a
radar chart] [test: U+2006 between two directives, spaces after the last, in an
accDescr line of a radar chart] [test: U+2007 between two directives that end an
accTitle line of a radar chart] [test: U+2007 between two directives, spaces
after the last, in an accDescr line of a radar chart] [test: U+2008 between two
directives that end an accTitle line of a radar chart] [test: U+2008 between two
directives, spaces after the last, in an accDescr line of a radar chart] [test:
U+2009 between two directives that end an accTitle line of a radar chart] [test:
U+2009 between two directives, spaces after the last, in an accDescr line of a
radar chart] [test: U+200A between two directives that end an accTitle line of a
radar chart] [test: U+200A between two directives, spaces after the last, in an
accDescr line of a radar chart] [test: U+202F between two directives that end an
accTitle line of a radar chart] [test: U+202F between two directives, spaces
after the last, in an accDescr line of a radar chart] [test: U+205F between two
directives that end an accTitle line of a radar chart] [test: U+205F between two
directives, spaces after the last, in an accDescr line of a radar chart] [test:
U+3000 between two directives that end an accTitle line of a radar chart] [test:
U+3000 between two directives, spaces after the last, in an accDescr line of a
radar chart] [test: U+FEFF between two directives that end an accTitle line of a
radar chart] [test: U+FEFF between two directives, spaces after the last, in an
accDescr line of a radar chart] [test: U+2028 between two directives that end an
accTitle line of a radar chart] [test: U+2028 between two directives, spaces
after the last, in an accDescr line of a radar chart] [test: U+2029 between two
directives that end an accTitle line of a radar chart] [test: U+2029 between two
directives, spaces after the last, in an accDescr line of a radar chart] [test:
a no-break space between two directives, a comment touching the last, in an
accTitle line of a radar chart] [test: a no-break space between two directives,
a space and a comment after the last, in an accTitle line of a radar chart]
[test: a no-break space between two directives, spaces and a comment after the
last, in an accTitle line of a radar chart] [test: U+2003 between two
directives, a comment touching the last, in an accTitle line of a radar chart]
[test: U+2003 between two directives, a space and a comment after the last, in
an accTitle line of a radar chart] [test: U+2003 between two directives, spaces
and a comment after the last, in an accTitle line of a radar chart] [test: a run
before the directive after a U+2028 inside the text of an accTitle line of a
radar chart] [test: spaces after the directive after a U+2028 inside the text of
an accTitle line of a radar chart] [test: U+000B before a directive that a
comment touches in an accTitle line of a radar chart] [test: U+000C before a
directive that a comment touches in an accTitle line of a radar chart] [test: a
no-break space before a directive that a comment touches in an accTitle line of
a radar chart] [test: U+1680 before a directive that a comment touches in an
accTitle line of a radar chart] [test: U+2000 before a directive that a comment
touches in an accTitle line of a radar chart] [test: U+2001 before a directive
that a comment touches in an accTitle line of a radar chart] [test: U+2002
before a directive that a comment touches in an accTitle line of a radar chart]
[test: U+2003 before a directive that a comment touches in an accTitle line of a
radar chart] [test: U+2004 before a directive that a comment touches in an
accTitle line of a radar chart] [test: U+2005 before a directive that a comment
touches in an accTitle line of a radar chart] [test: U+2006 before a directive
that a comment touches in an accTitle line of a radar chart] [test: U+2007
before a directive that a comment touches in an accTitle line of a radar chart]
[test: U+2008 before a directive that a comment touches in an accTitle line of a
radar chart] [test: U+2009 before a directive that a comment touches in an
accTitle line of a radar chart] [test: U+200A before a directive that a comment
touches in an accTitle line of a radar chart] [test: U+202F before a directive
that a comment touches in an accTitle line of a radar chart] [test: U+205F
before a directive that a comment touches in an accTitle line of a radar chart]
[test: U+3000 before a directive that a comment touches in an accTitle line of a
radar chart] [test: U+FEFF before a directive that a comment touches in an
accTitle line of a radar chart] [test: a no-break space and spaces before a
directive that a comment touches in an accTitle line of a radar chart] [test: a
no-break space and a tab before the directive that ends an accTitle line of a
radar chart] [test: U+000B and spaces before the first of two directives that
spaces separate, in an accTitle line of a radar chart] [test: U+000C and spaces
before the first of two directives that spaces separate, in an accTitle line of
a radar chart] [test: a no-break space and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+1680 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+2000 and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2001 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+2002 and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2003 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+2004 and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2005 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+2006 and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2007 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+2008 and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+2009 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+200A and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+202F and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+205F and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test:
U+3000 and spaces before the first of two directives that spaces separate, in an
accTitle line of a radar chart] [test: U+FEFF and spaces before the first of two
directives that spaces separate, in an accTitle line of a radar chart] [test: a
no-break space and a tab before the first of two directives that a space
separates, in an accTitle line of a radar chart] [test: a no-break space before
the first of two directives that a tab separates, in an accTitle line of a radar
chart] [test: U+2003 and a tab before the first of two directives that a space
separates, in an accTitle line of a radar chart] [test: U+2003 before the first
of two directives that a tab separates, in an accTitle line of a radar chart]
[test: U+2028 before the first of two directives that a tab separates, in an
accTitle line of a radar chart] [test: U+2029 before the first of two directives
that a tab separates, in an accTitle line of a radar chart] [test: a U+2028
inside the directive that ends an accTitle line, spaces before it, of a radar
chart] [test: a U+2028 inside the directive that ends an accTitle line, spaces
after it, of a radar chart] [test: a U+2029 inside the directive that ends an
accTitle line, spaces before it, of a radar chart] [test: a U+2029 inside the
directive that ends an accTitle line, spaces after it, of a radar chart] [test:
a line break inside the directive that ends an accTitle line, spaces before it,
of a radar chart] [test: a line break inside the directive that ends an accTitle
line, spaces after it, of a radar chart] [test: a U+2028 inside the directive
that ends an accDescr line, spaces before it, of a radar chart] [test: a U+2028
inside the directive that ends an accDescr line, spaces after it, of a radar
chart] [test: a U+2029 inside the directive that ends an accDescr line, spaces
before it, of a radar chart] [test: a U+2029 inside the directive that ends an
accDescr line, spaces after it, of a radar chart] [test: a line break inside the
directive that ends an accDescr line, spaces before it, of a radar chart] [test:
a line break inside the directive that ends an accDescr line, spaces after it,
of a radar chart] [test: U+000B between the colon and the directive of an
accTitle line of directives only of a radar chart] [test: U+000C between the
colon and the directive of an accTitle line of directives only of a radar chart]
[test: a no-break space between the colon and the directive of an accTitle line
of directives only of a radar chart] [test: U+1680 between the colon and the
directive of an accTitle line of directives only of a radar chart] [test: U+2000
between the colon and the directive of an accTitle line of directives only of a
radar chart] [test: U+2001 between the colon and the directive of an accTitle
line of directives only of a radar chart] [test: U+2002 between the colon and
the directive of an accTitle line of directives only of a radar chart] [test:
U+2003 between the colon and the directive of an accTitle line of directives
only of a radar chart] [test: U+2004 between the colon and the directive of an
accTitle line of directives only of a radar chart] [test: U+2005 between the
colon and the directive of an accTitle line of directives only of a radar chart]
[test: U+2006 between the colon and the directive of an accTitle line of
directives only of a radar chart] [test: U+2007 between the colon and the
directive of an accTitle line of directives only of a radar chart] [test: U+2008
between the colon and the directive of an accTitle line of directives only of a
radar chart] [test: U+2009 between the colon and the directive of an accTitle
line of directives only of a radar chart] [test: U+200A between the colon and
the directive of an accTitle line of directives only of a radar chart] [test:
U+202F between the colon and the directive of an accTitle line of directives
only of a radar chart] [test: U+205F between the colon and the directive of an
accTitle line of directives only of a radar chart] [test: U+3000 between the
colon and the directive of an accTitle line of directives only of a radar chart]
[test: U+FEFF between the colon and the directive of an accTitle line of
directives only of a radar chart] [test: a directive that touches the keyword of
a title of directives only of a radar chart] [test: the gap before the colon of
an accDescr line of directives only of a radar chart] [test: spaces after the
directive of an accDescr line of directives only of a radar chart] [test: U+000B
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+000C
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: a no-break
space between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+1680
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2000
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2001
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2002
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2003
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2004
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2005
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2006
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2007
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2008
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+2009
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+200A
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+202F
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+205F
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+3000
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: U+FEFF
between a semicolon that the line rule ignores and a second semicolon, a
directive after them, in an accDescr line of a radar chart] [test: spaces
between two directives after a U+2028 inside the text of an accTitle line of a
radar chart] [test: spaces after the directive after a U+2029 inside the text of
an accTitle line of a radar chart] [test: a run before the directive after a
U+2029 inside the text of an accTitle line of a radar chart] [test: a run before
two directives that touch after a U+2028 inside the text of an accTitle line of
a radar chart] [test: spaces between two directives after a U+2028 inside the
text of an accDescr line of a radar chart] [test: spaces after the directive
after a U+2029 inside the text of an accDescr line of a radar chart] [test: a
run before the directive after a U+2029 inside the text of an accDescr line of a
radar chart] [test: a run before two directives that touch after a U+2028 inside
the text of an accDescr line of a radar chart] [test: a wide space before two
directives that spaces separate, in an accDescr line of a radar chart] [test: a
wide space before two directives that touch and a comment that touches the last,
in an accTitle line of a radar chart] [test: a wide space before two directives
that touch and a comment that touches the last, in an accDescr line of a radar
chart] [test: a U+2028 before two directives that touch, in an accDescr line of
a radar chart] [test: a U+2028 before a directive that spaces follow, in an
accTitle line of a radar chart] [test: a U+2028 before a directive that spaces
follow, in an accDescr line of a radar chart] [test: a U+2028 before two
directives that spaces separate, in an accDescr line of a radar chart] [test: a
U+2028 inside the text, spaces before the directive, in an accDescr line of a
radar chart] [test: a value of directives only, spaces after the directive, in
an accTitle line of a radar chart] [test: a directive inside the text, spaces
before and after the last directive, in an accTitle line of a radar chart]
[test: a directive inside the text, spaces before and after the last directive,
in an accDescr line of a radar chart] [test: a `;` in the text, spaces between
two directives, in an accDescr line of a radar chart] [test: a `;` between two
directives, spaces around it, in an accTitle line of a radar chart] [test: a `;`
between two directives, spaces around it, in an accDescr line of a radar chart]
[test: a `;` after the last directive, in an accTitle line of a radar chart]
[test: a `;` after the last directive, in an accDescr line of a radar chart]
[test: a `;` after the last directive, a U+2028 before the directives, a comment
after it, in an accTitle line of a radar chart] [test: a `;` after the last
directive, a U+2028 before the directives, a comment after it, in an accDescr
line of a radar chart] [test: a `;` between two directives, a U+2028 before the
directives, a comment after them, in an accTitle line of a radar chart] [test: a
`;` between two directives, a U+2028 before the directives, a comment after
them, in an accDescr line of a radar chart] [test: two U+2028 before the
directive that ends an accTitle line, of a radar chart] [test: U+2029 and U+2028
before the directive that ends an accDescr line, of a radar chart] [test: two
U+2028 before the directive that ends an accTitle line, spaces after it, of a
radar chart] [test: two U+2029 before a directive that a space and another
directive follow in an accDescr line, of a radar chart] [test: a U+2028 inside
the directive that ends an accDescr line, spaces before it, a comment after two
spaces, of a radar chart] [test: a line break inside the directive that ends an
accTitle line, a comment after two spaces, of a radar chart] [test: a directive
that starts the text of a title, tabs before and after it, of a radar chart]
[test: a directive that touches the keyword of a title, a space and a text after
it, of a radar chart] [test: a directive that touches the colon of an accTitle
line, a space and a text after it, of a radar chart] [test: a directive that
starts the text of an accTitle line, two spaces and a text after it, spaces at
the end, of a radar chart] [test: a directive that starts the text of an
accDescr line, two spaces and a text after it, spaces at the end, of a radar
chart] [test: a `;` at the end of a title, a tab after the keyword, spaces after
the `;`, of a radar chart] [test: a `;` at the end of an accTitle line, a gap
before the colon, of a radar chart] [test: a `;` at the end of an accDescr line,
a run of spaces inside the text, of a radar chart] [test: a `;` at the end of an
accTitle line, a tab after the colon, spaces after the `;`, of a radar chart]
[test: a `;` at the end of an accDescr line, a gap before the colon, of a radar
chart] [test: a comment after the text of an accTitle line, spaces before it, of
a radar chart] [test: a comment after the text of an accDescr line, spaces
before it, of a radar chart] [test: a run of spaces inside the text of an
accDescr line, of a radar chart] [test: a run of spaces inside the text of an
accTitle line, of a radar chart] [test: a run of spaces inside a quoted string
in an accDescr line, of a radar chart] [test: text after the `;` that the line
rule ignores in an accDescr line, runs before and after it, of a radar chart]
[test: nothing after the `;` that the line rule ignores in an accDescr line,
runs before it, of a radar chart] [test: two touching `;` that the line rule
reads in an accDescr line, a run before them, of a radar chart] [test: text
after the `;` that the line rule ignores in an accTitle line, of a radar chart]
[test: released output that the document does not state: a `;` inside the
comment at the end of an accTitle line, a gap before the colon, spaces at the
end, of a radar chart] [test: a gap before and after the colon of an accTitle
line, nothing after the `;` that the line rule ignores, of a radar chart] [test:
U+2028 before a directive that a comment touches, a line follows, in an accTitle
line of a radar chart] [test: U+2028 before a directive that a comment touches,
the text ends, in an accTitle line of a radar chart] [test: U+2028 before a
directive that a comment follows after spaces, a line follows, in an accTitle
line of a radar chart] [test: U+2028 before a directive that a comment follows
after spaces, the text ends, in an accTitle line of a radar chart] [test: U+2029
before a directive that a comment touches, a line follows, in an accTitle line
of a radar chart] [test: U+2029 before a directive that a comment touches, the
text ends, in an accTitle line of a radar chart] [test: U+2029 before a
directive that a comment follows after spaces, a line follows, in an accTitle
line of a radar chart] [test: U+2029 before a directive that a comment follows
after spaces, the text ends, in an accTitle line of a radar chart] [test: U+2028
before a directive that a comment touches, a line follows, in an accDescr line
of a radar chart] [test: U+2028 before a directive that a comment touches, the
text ends, in an accDescr line of a radar chart] [test: U+2028 before a
directive that a comment follows after spaces, a line follows, in an accDescr
line of a radar chart] [test: U+2028 before a directive that a comment follows
after spaces, the text ends, in an accDescr line of a radar chart] [test: U+2029
before a directive that a comment touches, a line follows, in an accDescr line
of a radar chart] [test: U+2029 before a directive that a comment touches, the
text ends, in an accDescr line of a radar chart] [test: U+2029 before a
directive that a comment follows after spaces, a line follows, in an accDescr
line of a radar chart] [test: U+2029 before a directive that a comment follows
after spaces, the text ends, in an accDescr line of a radar chart] [test: a
U+2028 inside the text, a directive, and a comment after spaces, in an accTitle
line of a radar chart] [test: a U+2028 inside the text, a directive that a
comment touches, in an accTitle line of a radar chart] [test: a U+2029 inside
the text, a directive, and a comment after spaces, in an accDescr line of a
radar chart] [test: a U+2028 inside the text, two directives that touch, and a
comment after spaces, in an accDescr line of a radar chart] [test: a wide space
before two directives that spaces separate, the text ends, in an accTitle line
of a radar chart] [test: a wide space before two directives that spaces
separate, the text ends, in an accDescr line of a radar chart] [test: a wide
space before a directive that spaces and a comment follow, the text ends, in an
accTitle line of a radar chart] [test: a wide space before a directive that
spaces and a comment follow, the text ends, in an accDescr line of a radar
chart] [test: a wide space before two directives that touch and a comment that
touches the last, the text ends, in an accTitle line of a radar chart] [test: a
wide space before two directives that touch and a comment that touches the last,
the text ends, in an accDescr line of a radar chart] [test: a U+2028 before two
directives that touch, the text ends, in an accTitle line of a radar chart]
[test: a U+2028 before two directives that touch, the text ends, in an accDescr
line of a radar chart] [test: a U+2028 before a directive that spaces follow,
the text ends, in an accTitle line of a radar chart] [test: a U+2028 before a
directive that spaces follow, the text ends, in an accDescr line of a radar
chart] [test: a U+2028 before two directives that spaces separate, the text
ends, in an accTitle line of a radar chart] [test: a U+2028 before two
directives that spaces separate, the text ends, in an accDescr line of a radar
chart] [test: a directive that holds a line break, spaces before it, the text
ends, in an accTitle line of a radar chart] [test: a directive that holds a line
break, spaces before it, the text ends, in an accDescr line of a radar chart]
[test: a directive that holds a U+2028, spaces before it, the text ends, in an
accTitle line of a radar chart] [test: a directive that holds a U+2028, spaces
before it, the text ends, in an accDescr line of a radar chart] [test: a U+2028
inside the text, spaces before the directive, the text ends, in an accTitle line
of a radar chart] [test: a U+2028 inside the text, spaces before the directive,
the text ends, in an accDescr line of a radar chart] [test: a value of
directives only, spaces after the directive, the text ends, in an accTitle line
of a radar chart] [test: a value of directives only, spaces after the directive,
the text ends, in an accDescr line of a radar chart] [test: a directive inside
the text, spaces before and after the last directive, the text ends, in an
accTitle line of a radar chart] [test: a directive inside the text, spaces
before and after the last directive, the text ends, in an accDescr line of a
radar chart] [test: a `;` in the text, spaces before the directive, the text
ends, in an accTitle line of a radar chart] [test: a `;` in the text, spaces
before the directive, the text ends, in an accDescr line of a radar chart]
[test: a `;` in the text, spaces between two directives, the text ends, in an
accTitle line of a radar chart] [test: a `;` in the text, spaces between two
directives, the text ends, in an accDescr line of a radar chart] [test: a `;`
between two directives, spaces around it, the text ends, in an accTitle line of
a radar chart] [test: a `;` between two directives, spaces around it, the text
ends, in an accDescr line of a radar chart] [test: a `;` after the last
directive, the text ends, in an accTitle line of a radar chart] [test: a `;`
after the last directive, the text ends, in an accDescr line of a radar chart]
[test: a U+2028 before a directive that spaces and a comment follow, the text
ends, in an accTitle line of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, a comment line follows, in an accTitle line of
a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, an empty line follows, in an accTitle line of a radar chart] [test: a
U+2028 before a directive that spaces and a comment follow, a line of whitespace
follows, in an accTitle line of a radar chart] [test: a U+2028 before a
directive that spaces and a comment follow, a directive line follows, in an
accTitle line of a radar chart] [test: a U+2028 before a directive that spaces
and a comment follow, a comment line and a statement follow, in an accTitle line
of a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, an empty line and a statement follow, in an accTitle line of a radar
chart] [test: a U+2028 before a directive that spaces and a comment follow, the
text ends, in an accDescr line of a radar chart] [test: a U+2028 before a
directive that spaces and a comment follow, a comment line follows, in an
accDescr line of a radar chart] [test: a U+2028 before a directive that spaces
and a comment follow, an empty line follows, in an accDescr line of a radar
chart] [test: a U+2028 before a directive that spaces and a comment follow, a
line of whitespace follows, in an accDescr line of a radar chart] [test: a
U+2028 before a directive that spaces and a comment follow, a directive line
follows, in an accDescr line of a radar chart] [test: a U+2028 before a
directive that spaces and a comment follow, a comment line and a statement
follow, in an accDescr line of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, an empty line and a statement follow, in an
accDescr line of a radar chart] [test: a U+2028 before two directives that a
wide space separates, a comment after them, the text ends, in an accTitle line
of a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a comment line follows, in an accTitle line of
a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an empty line follows, in an accTitle line of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of whitespace follows, in an accTitle line of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a directive line follows, in an accTitle line of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a comment line and a statement follow, in an accTitle line
of a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an empty line and a statement follow, in an
accTitle line of a radar chart] [test: a U+2028 before two directives that a
wide space separates, a comment after them, the text ends, in an accDescr line
of a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a comment line follows, in an accDescr line of
a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an empty line follows, in an accDescr line of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of whitespace follows, in an accDescr line of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a directive line follows, in an accDescr line of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a comment line and a statement follow, in an accDescr line
of a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, an empty line and a statement follow, in an
accDescr line of a radar chart] [test: a U+2028 before a directive that a wide
space and a comment follow, the text ends, in an accTitle line of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, a
comment line follows, in an accTitle line of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, an empty line
follows, in an accTitle line of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, a line of whitespace follows,
in an accTitle line of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, a directive line follows, in an accTitle line
of a radar chart] [test: a U+2028 before a directive that a wide space and a
comment follow, a comment line and a statement follow, in an accTitle line of a
radar chart] [test: a U+2028 before a directive that a wide space and a comment
follow, an empty line and a statement follow, in an accTitle line of a radar
chart] [test: a U+2028 before a directive that a wide space and a comment
follow, the text ends, in an accDescr line of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, a comment line
follows, in an accDescr line of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, an empty line follows, in an
accDescr line of a radar chart] [test: a U+2028 before a directive that a wide
space and a comment follow, a line of whitespace follows, in an accDescr line of
a radar chart] [test: a U+2028 before a directive that a wide space and a
comment follow, a directive line follows, in an accDescr line of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, a
comment line and a statement follow, in an accDescr line of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, an
empty line and a statement follow, in an accDescr line of a radar chart] [test:
a U+2028 before a directive that spaces and a comment follow, an indented
directive line follows, in an accTitle line of a radar chart] [test: a U+2028
before a directive that spaces and a comment follow, a directive and spaces
follow, in an accTitle line of a radar chart] [test: a U+2028 before a directive
that spaces and a comment follow, two directives that touch follow, in an
accTitle line of a radar chart] [test: a U+2028 before a directive that spaces
and a comment follow, a directive and a comment on a line follow, in an accTitle
line of a radar chart] [test: a U+2028 before a directive that spaces and a
comment follow, a line of a no-break space follows, in an accTitle line of a
radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, a line of a tab follows, in an accTitle line of a radar chart] [test: a
U+2028 before a directive that spaces and a comment follow, an indented comment
line follows, in an accTitle line of a radar chart] [test: a U+2028 before a
directive that spaces and a comment follow, an indented directive line follows,
in an accDescr line of a radar chart] [test: a U+2028 before a directive that
spaces and a comment follow, a directive and spaces follow, in an accDescr line
of a radar chart] [test: a U+2028 before a directive that spaces and a comment
follow, two directives that touch follow, in an accDescr line of a radar chart]
[test: a U+2028 before a directive that spaces and a comment follow, a directive
and a comment on a line follow, in an accDescr line of a radar chart] [test: a
U+2028 before a directive that spaces and a comment follow, a line of a no-break
space follows, in an accDescr line of a radar chart] [test: a U+2028 before a
directive that spaces and a comment follow, a line of a tab follows, in an
accDescr line of a radar chart] [test: a U+2028 before a directive that spaces
and a comment follow, an indented comment line follows, in an accDescr line of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, an indented directive line follows, in an accTitle line of
a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, a directive and spaces follow, in an accTitle
line of a radar chart] [test: a U+2028 before two directives that a wide space
separates, a comment after them, two directives that touch follow, in an
accTitle line of a radar chart] [test: a U+2028 before two directives that a
wide space separates, a comment after them, a directive and a comment on a line
follow, in an accTitle line of a radar chart] [test: a U+2028 before two
directives that a wide space separates, a comment after them, a line of a
no-break space follows, in an accTitle line of a radar chart] [test: a U+2028
before two directives that a wide space separates, a comment after them, a line
of a tab follows, in an accTitle line of a radar chart] [test: a U+2028 before
two directives that a wide space separates, a comment after them, an indented
comment line follows, in an accTitle line of a radar chart] [test: a U+2028
before two directives that a wide space separates, a comment after them, an
indented directive line follows, in an accDescr line of a radar chart] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a directive and spaces follow, in an accDescr line of a radar chart] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
two directives that touch follow, in an accDescr line of a radar chart] [test: a
U+2028 before two directives that a wide space separates, a comment after them,
a directive and a comment on a line follow, in an accDescr line of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, a line of a no-break space follows, in an accDescr line of a
radar chart] [test: a U+2028 before two directives that a wide space separates,
a comment after them, a line of a tab follows, in an accDescr line of a radar
chart] [test: a U+2028 before two directives that a wide space separates, a
comment after them, an indented comment line follows, in an accDescr line of a
radar chart] [test: a U+2028 before a directive that a wide space and a comment
follow, an indented directive line follows, in an accTitle line of a radar
chart] [test: a U+2028 before a directive that a wide space and a comment
follow, a directive and spaces follow, in an accTitle line of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, two
directives that touch follow, in an accTitle line of a radar chart] [test: a
U+2028 before a directive that a wide space and a comment follow, a directive
and a comment on a line follow, in an accTitle line of a radar chart] [test: a
U+2028 before a directive that a wide space and a comment follow, a line of a
no-break space follows, in an accTitle line of a radar chart] [test: a U+2028
before a directive that a wide space and a comment follow, a line of a tab
follows, in an accTitle line of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, an indented comment line
follows, in an accTitle line of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, an indented directive line
follows, in an accDescr line of a radar chart] [test: a U+2028 before a
directive that a wide space and a comment follow, a directive and spaces follow,
in an accDescr line of a radar chart] [test: a U+2028 before a directive that a
wide space and a comment follow, two directives that touch follow, in an
accDescr line of a radar chart] [test: a U+2028 before a directive that a wide
space and a comment follow, a directive and a comment on a line follow, in an
accDescr line of a radar chart] [test: a U+2028 before a directive that a wide
space and a comment follow, a line of a no-break space follows, in an accDescr
line of a radar chart] [test: a U+2028 before a directive that a wide space and
a comment follow, a line of a tab follows, in an accDescr line of a radar chart]
[test: a U+2028 before a directive that a wide space and a comment follow, an
indented comment line follows, in an accDescr line of a radar chart] [test: a
`;` after the last directive, a U+2028 before the directives, a comment after
it, the text ends, in an accTitle line of a radar chart] [test: a `;` after the
last directive, a U+2028 before the directives, a comment after it, the text
ends, in an accDescr line of a radar chart] [test: a `;` between two directives,
a U+2028 before the directives, a comment after them, the text ends, in an
accTitle line of a radar chart] [test: a `;` between two directives, a U+2028
before the directives, a comment after them, the text ends, in an accDescr line
of a radar chart] [test: a U+2028 after the last directive that spaces and a
comment follow, the text ends, in an accTitle line of a radar chart] [test: a
U+2028 after the last directive that spaces and a comment follow, a comment line
follows, in an accTitle line of a radar chart] [test: a U+2028 after the last
directive that spaces and a comment follow, an empty line follows, in an
accTitle line of a radar chart] [test: a U+2028 after the last directive that
spaces and a comment follow, a line of whitespace follows, in an accTitle line
of a radar chart] [test: a U+2028 after the last directive that spaces and a
comment follow, a directive line follows, in an accTitle line of a radar chart]
[test: a U+2028 after the last directive that spaces and a comment follow, a
comment line and a statement follow, in an accTitle line of a radar chart]
[test: a U+2028 after the last directive that spaces and a comment follow, an
empty line and a statement follow, in an accTitle line of a radar chart] [test:
a U+2028 after the last directive that spaces and a comment follow, the text
ends, in an accDescr line of a radar chart] [test: a U+2028 after the last
directive that spaces and a comment follow, a comment line follows, in an
accDescr line of a radar chart] [test: a U+2028 after the last directive that
spaces and a comment follow, an empty line follows, in an accDescr line of a
radar chart] [test: a U+2028 after the last directive that spaces and a comment
follow, a line of whitespace follows, in an accDescr line of a radar chart]
[test: a U+2028 after the last directive that spaces and a comment follow, a
directive line follows, in an accDescr line of a radar chart] [test: a U+2028
after the last directive that spaces and a comment follow, a comment line and a
statement follow, in an accDescr line of a radar chart] [test: a U+2028 after
the last directive that spaces and a comment follow, an empty line and a
statement follow, in an accDescr line of a radar chart] [test: a U+2028 between
two directives, spaces and a comment after the last one, the text ends, in an
accTitle line of a radar chart] [test: a U+2028 between two directives, spaces
and a comment after the last one, a comment line follows, in an accTitle line of
a radar chart] [test: a U+2028 between two directives, spaces and a comment
after the last one, an empty line follows, in an accTitle line of a radar chart]
[test: a U+2028 between two directives, spaces and a comment after the last one,
a line of whitespace follows, in an accTitle line of a radar chart] [test: a
U+2028 between two directives, spaces and a comment after the last one, a
directive line follows, in an accTitle line of a radar chart] [test: a U+2028
between two directives, spaces and a comment after the last one, a comment line
and a statement follow, in an accTitle line of a radar chart] [test: a U+2028
between two directives, spaces and a comment after the last one, an empty line
and a statement follow, in an accTitle line of a radar chart] [test: a U+2028
between two directives, spaces and a comment after the last one, the text ends,
in an accDescr line of a radar chart] [test: a U+2028 between two directives,
spaces and a comment after the last one, a comment line follows, in an accDescr
line of a radar chart] [test: a U+2028 between two directives, spaces and a
comment after the last one, an empty line follows, in an accDescr line of a
radar chart] [test: a U+2028 between two directives, spaces and a comment after
the last one, a line of whitespace follows, in an accDescr line of a radar
chart] [test: a U+2028 between two directives, spaces and a comment after the
last one, a directive line follows, in an accDescr line of a radar chart] [test:
a U+2028 between two directives, spaces and a comment after the last one, a
comment line and a statement follow, in an accDescr line of a radar chart]
[test: a U+2028 between two directives, spaces and a comment after the last one,
an empty line and a statement follow, in an accDescr line of a radar chart]
[test: a directive that two spaces follow, before a comment line after a U+2028
before a directive, the text ends, in an accTitle line of a radar chart] [test:
a directive that two spaces follow, before a comment line after a U+2028 before
a directive, the text ends, in an accDescr line of a radar chart] [test: U+2028
between two directives and after the last, a comment follows after spaces, the
text ends, in an accTitle line of a radar chart] [test: U+2028 between two
directives and after the last, a comment follows after spaces, the text ends, in
an accDescr line of a radar chart] [test: U+2028 between two directives and
after the last, two spaces after the first, a comment touches the last U+2028,
the text ends, in an accTitle line of a radar chart] [test: U+2028 between two
directives and after the last, two spaces after the first, a comment touches the
last U+2028, the text ends, in an accDescr line of a radar chart] [test: U+2028
between the first and the second of three directives and between the second and
the third, a comment follows the third after a space, the text ends, in an
accTitle line of a radar chart] [test: U+2028 between the first and the second
of three directives and between the second and the third, a comment follows the
third after a space, the text ends, in an accDescr line of a radar chart] [test:
accTitle with a gap before the colon, a `;` before a U+2028, the text ends, in
an accTitle line of a radar chart] [test: accTitle with a gap before the colon,
a `;` after the U+2028, the text ends, in an accTitle line of a radar chart]
[test: accDescr with a gap before the colon, a `;` before a U+2028, the text
ends, in an accDescr line of a radar chart] [test: accDescr with a gap before
the colon, a `;` after the U+2028, the text ends, in an accDescr line of a radar
chart] [test: accTitle with a gap before the colon, a `;` inside a directive
that touches the text, the text ends, in an accTitle line of a radar chart]
[test: accTitle with a gap before the colon, a `;` inside a comment after the
text, the text ends, in an accTitle line of a radar chart] [test: accTitle with
a gap before the colon, a `;` right after the colon and a U+2028 after it, the
text ends, in an accTitle line of a radar chart] [test: a `;` before the U+2028
between two directives, a comment follows the last directive after two spaces,
the text ends, in an accTitle line of a radar chart] [test: two U+2028 with two
spaces on each side between two directives, a comment follows the last directive
after two spaces, the text ends, in an accTitle line of a radar chart] [test:
accTitle with a gap before the colon, a U+2028 before a `;`, and a second U+2028
after the `;`, the text ends, in an accTitle line of a radar chart] [test:
accDescr with a gap before the colon, a U+2028 before a `;`, and a second U+2028
after the `;`, the text ends, in an accDescr line of a radar chart] [test:
accTitle with a gap before the colon, a `;` before two U+2028, the text ends, in
an accTitle line of a radar chart] [test: accTitle with a gap before the colon,
a `;` inside a directive that a U+2028 follows, the text ends, in an accTitle
line of a radar chart] [test: accTitle with a gap before the colon, a `;` inside
a comment that a U+2028 follows, the text ends, in an accTitle line of a radar
chart] [test: accTitle with a gap before the colon, a U+2028 inside a directive
and a `;` after it inside the same directive, the text ends, in an accTitle line
of a radar chart] [test: accTitle with a gap before the colon, a U+2028 inside a
directive and no `;`, the text ends, in an accTitle line of a radar chart]
[test: accTitle with a gap before the colon, a U+2028 inside a directive and a
`;` inside a directive after it, the text ends, in an accTitle line of a radar
chart] [test: accTitle with a gap before the colon, a U+2028 inside a comment
and a `;` after it in the comment, the text ends, in an accTitle line of a radar
chart] [test: accTitle with a gap before the colon, a U+2028 inside a comment
and no `;`, the text ends, in an accTitle line of a radar chart] [test: a U+2028
between the text and a directive, a U+2028 between the directive and the
comment, an empty line and a statement follow, in an accTitle line of a radar
chart] [test: a U+2028 before a directive that a comment follows after two
spaces, an empty line and a statement follow, in an accTitle line of a radar
chart] [test: a U+2028 before a directive that a comment follows after two
spaces, a comment line follows, in an accTitle line of a radar chart] [test: a
comment after the last directive after two spaces, a comment line that holds a
`;` follows, in an accTitle line of a radar chart]

[fixture: radar/accessibility-lines/a11y-empty-next]

[fixture: radar/accessibility-lines/a11y-line-braces-fixed]

[fixture: radar/accessibility-lines/a11y-no-next-comment]

[fixture:
radar/accessibility-lines/released-output-not-stated-acc-title-semicolon-colon-gap]

Input (escaped):
`"radar-beta\naccTitle \t:   Access  words\t\naccDescr\t:   Detail  words \n"`.

Output
([accessibility-lines/a11y-lines-fixed-output.mmd](../tests/fixtures/radar/accessibility-lines/a11y-lines-fixed-output.mmd)):

```mmd
radar-beta
  accTitle: Access words
  accDescr: Detail words
```

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line).
A block whose text holds `%%` keeps its braces: every version of mermaid.js that
counts reads `accDescr {a%%literal}` as `a%%literal` and `accDescr: a%%literal`
as `a` (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
For blocks that keep their braces, separate the keyword and opening brace with
one space so the block boundary is clear. Prettier prints one space between a
keyword and the `{` of a block (`class A{}` is printed `class A {}`), as
[Description block indentation](./compatibility.md#description-block-indentation)
says, and [flowchart](./flowchart.md#multi-line-values),
[class](./class.md#multi-line-values), and [state](./state.md#multi-line-values)
print `accDescr {`. Whitespace-only interiors become `{}` because no text needs
surrounding space. Rule 1 gives it for an interior of spaces and tabs: Prettier
prints braces that hold nothing without whitespace inside (`x = { }` is printed
`x = {};`, in the table of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark)). Where the interior
holds a directive and whitespace, as in `accDescr {%%{init: {}}%% }`, the
formatter prints whitespace inside the braces. Plain opener whitespace joins;
real trivia keeps its break. Rule 1 gives the joining: a line break between a
keyword and the `{` that opens a block becomes one space, as Prettier prints
`class A`, a line break, and `{}` as `class A {}`. A block on one line is
printed in the form with the colon: the formatter, run on a flowchart, prints
`accDescr`, an empty line, and `{ Words }` as `accDescr: Words`, which
[A description block on one line](./compatibility.md#a-description-block-on-one-line)
states for every diagram type that accepts a block, and keeps the line break
after a directive that stands between them. Preserve comment/directive-only
interiors. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a
standalone directive line in a description block one level deeper than the line
that opens it, as Prettier prints the lines inside a block.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the comment
lines of a description block one level inside the block, also in a block that
holds only comment lines, as lines inside a block whose indentation the Db does
not hold. A separate `}` stands at the level of the line that holds the `{`. The
contents of a directive in a block are kept as written. Ordinary description
body and standalone comment lines align one level inside the line that holds the
`{`: the Db removes indentation after LF, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that level, as
it gives the lines inside a block whose indentation the Db does not hold. Print
the lines of an `accDescr` block as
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
its own and printed as one space where the closer follows on that same line.
Align a separate closer with the line that holds the `{`, and a separate opener
with the comment or the directive that stands on a line of its own before it. A
directive on the `accDescr` line puts the `{` one level inside the statement.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the closer that
level, as Prettier prints the closing line at the level of the line that opens a
block: the line that holds the `{` is the statement's line or, where a comment
or a directive stands on a line of its own before the `{`, the line of its own
that the `{` stands on, which stands at the level of that comment or directive
(the [forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4)
give that level). Directives and shared removed comment regions keep their
complete source. The first closing brace still ends the value. A directive whose
lines after the first start with `*` is the exception: the spaces at the start
of those lines change, as [Directives](./flowchart.md#directives) says. A block
on one line that holds only directives has no space inside its braces (see
[A description block on one line](./compatibility.md#a-description-block-on-one-line)).

[test: accessibility blocks: radar runs before an ignored semicolon that text
follows] [test: accessibility blocks: radar runs before an ignored semicolon in
a text of two lines] [test: accessibility blocks: radar runs before an ignored
semicolon that only a directive follows] [test: accessibility blocks: radar
no-break space before a comment line is left out] [test: accessibility blocks:
radar no-break space before a directive line after text is left out] [test:
accessibility blocks: radar no-break space in a block printed with the colon is
left out] [test: accessibility blocks: radar no-break space on the line of the
brace before a comment line] [fixture:
radar/description-blocks/block-run-before-ignored-semicolon] [fixture:
radar/description-blocks/empty-block-directive-braces] [fixture:
radar/description-blocks/blank-lines-at-the-ends-dropped] [fixture:
radar/description-blocks/blank-line-run-collapsed] [fixture:
radar/description-blocks/brace-on-a-later-line] [test: accessibility blocks:
radar line joined by a comment line keeps its spaces] [test: accessibility
blocks: radar line joined by a comment line before the brace]

[fixture: radar/description-blocks/block-touching-with-text-fixed] [fixture:
radar/description-blocks/block-empty-fixed] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-whitespace-closer-on-the-text-line] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: radar no-break-space-at-line-ends] [test: accessibility blocks: radar
line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility blocks:
radar line-separator-after-the-opening-brace] [test: accessibility blocks: radar
no-break-space-before-brace-one-space] [test: accessibility blocks: radar
whitespace-before-line-separators-kept] [test: accessibility blocks: radar
whitespace-at-the-end-of-the-text]

[fixture: radar/description-blocks/block-touching-fixed]

[fixture: radar/description-blocks/block-closer-fixed]

[fixture: radar/description-blocks/block-opener-plain-fixed]

[fixture: radar/description-blocks/block-comment-fixed]

[fixture: radar/description-blocks/block-global-only-fixed]

[fixture: radar/description-blocks/block-global-opener-fixed] [fixture:
radar/comments/value-percent-owned]

[fixture: radar/description-blocks/block-comment-opener-fixed]

[fixture: radar/description-blocks/block-multiline-global]

[test: radar/description-blocks/unicode-empty]

Input (escaped):
`"radar-beta\naccDescr{Word}\naccDescr { Word }\naccDescr{Left }\naccDescr { Right}\n"`.

Output
([description-blocks/block-touching-fixed-output.mmd](../tests/fixtures/radar/description-blocks/block-touching-fixed-output.mmd)):

```mmd
radar-beta
  accDescr: Word
  accDescr: Word
  accDescr: Left
  accDescr: Right
```

### Multiline values

Do not wrap at printWidth. Keep physical label continuation lines, columns and
internal blank lines. Description bodies use the shared indentation above. Long
axis groups stay unwrapped because mermaid.js rejects a line break after the
comma of an axis group; entry lists also stay unwrapped.

[fixture: radar/multiline-values/long-axis-no-wrap]

[fixture: radar/multiline-values/long-entries-no-wrap]

[fixture: radar/multiline-values/physical-value-columns]

Input (escaped):
`"radar-beta\naxis North[\"first\n   second\n\nlast\"]\ncurve trial['other\n  continuation']{4}\n"`.

Output
([multiline-values/physical-value-columns-output.mmd](../tests/fixtures/radar/multiline-values/physical-value-columns-output.mmd)):

```mmd
radar-beta
  axis North["first
   second

last"]
  curve trial['other
  continuation'] {4}
```

### Source order

Keep body, axis/curve/option groups and entry order with every occurrence: for
the named entries `North: 4` and `North: 6`, mermaid.js draws the value `4` on
each `North` axis, and deleting the earlier entry changes the drawn value to
`6`. Preserve forward references, duplicate axes/curves/entries, extra named
entries, zero-first matches, prototype-shaped names and empty common
assignments. Different curves may use different entry forms; never convert
positional and named lists. The two are no spellings of one another: a
positional value goes to the axis at its place, so it goes to another axis when
the `axis` names are reordered, and a named entry stays on its axis. Body order
stays as written; axis and curve group order stay because reordering them
changes the drawing; option group order stays as written; entry order and
forward references stay as written; duplicate axes and curves stay because
deleting them changes the drawing; duplicate named entries and extra named
entries stay as written; zero-first matches stay because changing them changes
the SVG; prototype-shaped names and empty common assignments stay because
deleting them changes the drawing. Swapping two names of an `axis` statement,
two curves of a `curve` statement, two positional entries of a curve, or two
`title` lines changes the drawing. Swapping two `accTitle` lines, two `accDescr`
lines, or two `accDescr` blocks changes the accessible text.

[fixture: radar/source-order/declaration-order-kept]

[fixture: radar/source-order/duplicate-zero-resolution]

[fixture: radar/source-order/common-resets-kept]

[fixture: radar/source-order/prototype-names-kept]

[fixture: radar/source-order/mixed-curve-forms]

Input (escaped):
`"radar-beta\ncurve trial{South:5,North:4,Extra:9,North:6}\naxis North,South,North\ncurve trial{7}\n"`.

Output
([source-order/declaration-order-kept-output.mmd](../tests/fixtures/radar/source-order/declaration-order-kept-output.mmd)):

```mmd
radar-beta
  curve trial { South: 5, North: 4, Extra: 9, North: 6 }
  axis North, South, North
  curve trial {7}
```

### Comments

Align ordinary standalone comments one body step in, or column one before the
header. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
depth of a standalone comment line inside the diagram body, as Prettier prints
the lines inside a block. A comment on a line of its own stands at the level of
the statements around it. Inline comments keep their line. A comment that
touches what precedes it has one space before it too:
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that space, as
Prettier prints `x = 1;// c` as `x = 1; // c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. Preserve marks and content;
spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them. For the
text before line-end padding,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) says "The text of a
comment, after its mark, is printed as written", including the third `%` of
`%%%`, which follows the `%%` mark as comment text. Native comments end at
physical EOL and keep LS/PS as content. Earlier strings/descriptions own
enclosed percent text; removed common regions keep their complete source and
continuation columns. These shared attachment rules prevent text from changing
owner. The first column reads better than the written indentation, for the
reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: radar/comments/standalone-comments]

[fixture: radar/comments/inline-comment-sides] [fixture:
radar/comments/inline-gap-run-before-comment]

A comment that touches the text after a directive that is not closed, on the
same printed line and with no closed directive between the two, belongs to that
directive, so it stays touching, as in `%%{x y axis d%% b`;
`%%{x y%%{a}%% axis d%% b` is printed `%%{x y%%{a}%% axis d %% b`. Where the
text goes to the next line without the directive, the comment gets its space:
`radar-beta%%{x y:title a }%% b` is printed `radar-beta%%{x y:`, then
`title a } %% b` on the next line, and `axis a["%%{x y"] axis b%% c` is printed
`axis a["%%{x y"]`, then `axis b %% c`.

[fixture: radar/comments/comment-after-unclosed-directive-of-its-line-touching]
[fixture:
radar/comments/comment-after-a-closed-directive-after-an-unclosed-one-spaced]
[fixture: radar/header/comment-after-statement-after-unclosed-directive-spaced]
[fixture: radar/comments/comment-after-a-line-with-an-unclosed-directive-spaced]

[fixture: radar/comments/common-percent-stop]

[fixture: radar/comments/value-percent-owned]

[corpus fixture: radar/comment-ls]

[corpus fixture: radar/comment-ps]

[corpus fixture: radar/common-block-comment]

[test: radar/comments/native-comment-ls-ps]

Input (escaped):
`"radar-beta\naxis North[\"N%%literal\"]\naccDescr {a%%literal}\n"`.

Output
([comments/value-percent-owned-output.mmd](../tests/fixtures/radar/comments/value-percent-owned-output.mmd)):

```mmd
radar-beta
  axis North["N%%literal"]
  accDescr { a%%literal }
```

### Global directives

Keep Root directive content, order and ownership, including
component/value-internal directives. Swapping two `init` directives that set the
same option changes the drawing. Within a printed line, place a directive as
under [Directives](./flowchart.md#directives). A closed directive that stands on
one line between the header and a statement, or between two statements, is
printed on a line of its own, as
[Forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) says:
in `radar-beta %%{wrap}%% axis a`, `%%{wrap}%%` is printed on a line between
`radar-beta` and `axis a`. A directive that is not closed, or that stands with a
comment, moves with the following unit: its right boundary stays touching or
separated, while its left contact is broken. Ordinary standalone starts use one
body step; multiline interiors and the content of unfinished directives remain
written. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
depth of a standalone directive line inside the diagram body, as Prettier prints
the lines inside a block. Never format these as JSON or gather them elsewhere:
removal joins surrounding text, so deleting a component-boundary space can
reject an accepted keyword/value pair. Native RadarIgnoredText directives are
separate authored nodes.

[fixture: radar/global-directives/header-to-body]

[fixture: radar/global-directives/two-between-statements-own-line]

[fixture: radar/global-directives/line-break-between-statements-own-line]

[fixture: radar/global-directives/global-components]

[fixture: radar/global-directives/global-named-gaps]

[fixture: radar/global-directives/global-option-space]

[fixture: radar/global-directives/global-value-source]

[fixture: radar/global-directives/global-standalone]

[fixture: radar/global-directives/global-multiline]

[fixture: radar/global-directives/global-unclosed-eof]

[fixture: radar/global-directives/both-separated]

[fixture: radar/global-directives/left-separated]

Input (escaped):
`"radar-beta\naxis North%%{wrap}%%[%%{wrap}%%\"N\"%%{wrap}%%]\ncurve trial%%{wrap}%%{4}\n"`.

Output
([global-directives/global-components-output.mmd](../tests/fixtures/radar/global-directives/global-components-output.mmd)):

```mmd
radar-beta
  axis North%%{wrap}%%[%%{wrap}%%"N"%%{wrap}%%]
  curve trial %%{wrap}%% {4}
```

### Hidden forms

Print every RadarIgnoredText source span exactly once at its AST owner:
textBeforeHeader, textBeforeColon, body, or a member/entry/option/common gap.
The node value omits shared trivia, so print its range, not its value. The
spaces and tabs at the end of the line that opens a hidden `---` block are left
out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Do not promote member gaps to body statements or format hidden YAML/JSON.
Preserve empty bodies, three fences forming one match, separate matches, later
qualifying closers and internal global/comment cuts. Ordinary body openers may
indent; interiors and closers keep their columns, as
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) keeps the lines
between two `---` lines. For the body YAML with `not: [yaml` as its only
interior line, that line and the closing `---` stay at column one, since every
version that counts rejects the form with both indented two spaces (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Never invent a newline before a hidden form. Strings/common values retain their
hidden-looking content, and failed native forms remain comments.

[fixture: radar/hidden-forms/axis-hidden-members]

[fixture: radar/hidden-forms/axis-hidden-label-gaps]

[fixture: radar/hidden-forms/curve-hidden-members]

[fixture: radar/hidden-forms/curve-hidden-label-entries-gaps]

[fixture: radar/hidden-forms/number-entry-hidden-owners]

[fixture: radar/hidden-forms/named-entry-hidden-owners]

[fixture: radar/hidden-forms/options-hidden-all-kinds]

[fixture: radar/hidden-forms/yaml-body-opaque]

[fixture: radar/hidden-forms/yaml-gap-keyword]

[fixture: radar/hidden-forms/yaml-label-gap]

[fixture: radar/hidden-forms/yaml-named-gap]

[fixture: radar/hidden-forms/yaml-three-fences]

[fixture: radar/hidden-forms/yaml-two-forms]

[fixture: radar/hidden-forms/yaml-later-closer]

[fixture: radar/hidden-forms/native-later-closer]

[fixture: radar/hidden-forms/native-fallback-comment]

[fixture: radar/hidden-forms/hidden-global-cut]

[fixture: radar/hidden-forms/hidden-comment-region]

[fixture: radar/hidden-forms/hidden-header-yaml]

[fixture: radar/hidden-forms/hidden-multiline-body]

[corpus fixture: radar/lex-common-hidden-yaml-block-owner]

[corpus fixture: radar/lex-common-hidden-percent-block-owner]

[corpus fixture: radar/lex-hidden-yaml-opener-selected-control]

[corpus fixture: radar/lex-hidden-native-opener-selected]

[corpus fixture: radar/lex-hidden-two-suffixes]

[corpus fixture: radar/hidden-yaml-adjacent-eof]

Input (escaped):
`"radar-beta\naxis North%%{!open}%%\n[%%{!value}%%\n\"N\"%%{!close}%%\n]\n"`.

Output
([hidden-forms/axis-hidden-label-gaps-output.mmd](../tests/fixtures/radar/hidden-forms/axis-hidden-label-gaps-output.mmd)):

```mmd
radar-beta
  axis North %%{!open}%%
[%%{!value}%%
"N" %%{!close}%%
]
```

### Hidden boundaries

Use shared hidden-gap protection for consumed LF outside a node range and
padding after its closer. Closing space/tab can leave EOL visible; a common
suffix without it needs a spare LF before another statement, while EOF itself
ends the statement. Some of the versions that count reject `accTitle: T%%{!s}%%`
followed by a line break and a statement when the space after the hidden form is
taken away (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Axis, curve, and options statements need no EOL, so the padding after their
hidden forms is left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
Only the header's own hidden forms use the header-edge exception; a statement
kept on its line still has a body boundary. Group-final member suffixes enter
that same shared path. Preserve multiple suffixes, forms after visible EOL and
closer padding where a statement needs it (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form));
excess exterior blanks use the shared blank-line rule.

[fixture: radar/hidden-boundaries/hidden-axis-no-spare-needed]

[fixture: radar/hidden-boundaries/hidden-title-space]

[fixture: radar/hidden-boundaries/hidden-acctitle-space]

[fixture: radar/hidden-boundaries/hidden-acctitle-tab]

[fixture: radar/hidden-boundaries/hidden-accdescr-spare]

[fixture: radar/hidden-boundaries/hidden-block-spare]

[fixture: radar/hidden-boundaries/hidden-yaml-block-space]

[fixture: radar/hidden-boundaries/hidden-header-no-spare-fixed]

[fixture: radar/hidden-boundaries/header-line-statement-spare-fixed]

[fixture: radar/hidden-boundaries/two-suffix-owners]

[fixture: radar/hidden-boundaries/body-after-visible-eol]

[fixture: radar/hidden-boundaries/hidden-yaml-close-padding-eof]

[fixture: radar/hidden-boundaries/hidden-common-title-spare]

[fixture: radar/hidden-boundaries/hidden-acctitle-spare]

[fixture: radar/hidden-boundaries/hidden-accdescr-space]

[fixture: radar/hidden-boundaries/hidden-block-space]

[fixture: radar/hidden-boundaries/header-axis-suffix]

Input (escaped): `"radar-beta%%{}%% axis A%%{}%%\n\ncurve c{1}"`.

Output
([hidden-boundaries/header-axis-suffix-output.mmd](../tests/fixtures/radar/hidden-boundaries/header-axis-suffix-output.mmd)):

```mmd
radar-beta%%{}%% axis A %%{}%%

  curve c {1}
```

### Retained prefix

When textBeforeHeader is present, keep the prefix through the header keyword,
laid out as
[Lines before a header with a hidden form](./compatibility.md#lines-before-a-header-with-a-hidden-form)
gives: the leading LF before a `---` line, passed bare-line trivia, second-scan
forms and real/hidden YAML order, since every version that counts draws the
title `Ignored title`, where the written form draws none, when the leading LF
before the hidden YAML with `title: Ignored title` is removed (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Ordinary comment-only prefixes still use root formatting.

[fixture: radar/retained-prefix/retained-leading-lf]

[fixture: radar/retained-prefix/real-then-hidden]

[fixture: radar/retained-prefix/second-scan-retained]

[fixture: radar/retained-prefix/prefix-between-forms]

[corpus fixture: radar/detect-retained-three-native]

[corpus fixture: radar/retained-directive-between-bare]

Input (escaped): `"\n---\ntitle: Ignored title\n---\nradar-beta\naxis North\n"`.

Output
([retained-prefix/retained-leading-lf-output.mmd](../tests/fixtures/radar/retained-prefix/retained-leading-lf-output.mmd)):

```mmd

---
title: Ignored title
---
radar-beta
  axis North
```

### Semicolons

Keep every authored semicolon except those that
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) drops. A segment
that holds a kept `;` is formatted as anywhere else, except where formatting
could change which `;` the line rule ignores. The rule reads a segment from the
first `:` after `style` or `classDef` to the last `#` before its last kept `;`,
with no whitespace between the `:` and the `#` (see
[Semicolons](./flowchart.md#semicolons)), so the gaps and the padding inside
that stretch keep whether they hold whitespace, a run becoming one space, and
the rest of the segment follows the ordinary rules of this diagram, apart from a
title and an accessibility line (see the paragraph after the fixtures). Text
that no part of the layout holds stays as written. A statement over several
lines whose lines, joined with one space or with nothing, could change which `;`
the line rule ignores keeps the text of each segment, up to its last kept `;`,
as written; any other statement over several lines keeps its line breaks where a
`;` stands outside directives, and is otherwise formatted like one on a single
line.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted] [fixture:
multi-line-statements/protected-semicolon-written-indentation]

A title or an accessibility line to which the line rule applies is printed by
the ordinary rules, as
[Lines that hold a `;`](./compatibility.md#lines-that-hold-a-) says
(`title a   b   style:#x;` is printed `title a b style:#x`). In
`title a   b   style:#x;  %% c`, the gap before the comment is printed as one
space, since [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
one space for spaces and tabs before a comment after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`: the line is printed
`title a b style:#x; %% c`.

[test: nothing after the `;` that the line rule ignores in a title, runs before
it, of a radar chart] [test: a run inside the stretch of the line rule, nothing
after the `;` in a title, spaces at the end, of a radar chart] [test: nothing
after the `;` that the line rule ignores in an accDescr line, runs before it, of
a radar chart] [test: nothing after the `;` that the line rule ignores in a
title, spaces at the end, of a radar chart] [test: a run after the keyword of a
title, nothing after the `;` that the line rule ignores, of a radar chart]
[test: a gap before and after the colon of an accTitle line, nothing after the
`;` that the line rule ignores, of a radar chart] [test: a tab after the `;`
that the line rule ignores in a title, runs before it, of a radar chart] [test:
a classDef trigger with nothing after the `;` in a title, runs before it, of a
radar chart] [test: a comment after the `;` that the line rule ignores in a
title, of a radar chart] [test: spaces before and after a semicolon that the
line rule ignores, a comment after them, in a title of a radar chart] [test: a
title of two words, a semicolon that the line rule ignores, spaces and a
directive after it, spaces at the end of the line, of a radar chart] [test:
spaces before a semicolon that the line rule ignores, a directive touching it,
in a title of a radar chart] [test: spaces before and after a semicolon that the
line rule ignores, a directive and spaces after them, in a title of a radar
chart] [test: spaces before and after a semicolon that the line rule ignores, a
directive and spaces after them, in an accTitle line of a radar chart] [test:
spaces before and after a semicolon that the line rule ignores, a directive and
spaces after them, in an accDescr line of a radar chart]

The header and the first statement stay on one line where a line break between
them would change which `;` the line rule ignores. Preserve style/classDef
selection, both removal passes, case/colon/hash nontriggers, Unicode segment
boundaries and directive-rejoined triggers. Removing even a selected semicolon
can select another and change a value; radar has no ordinary semicolon
separators.

[fixture: radar/semicolons/native-axis-value]

[fixture: radar/semicolons/semicolon-value-kept]

[fixture: radar/semicolons/semicolon-selected-kept]

[fixture: radar/semicolons/released-output-not-stated-semicolon-selected-kept]

[fixture: radar/semicolons/semicolon-header-moved]

[fixture: radar/semicolons/semicolon-component-protected]

[fixture: radar/semicolons/semicolon-nontrigger-cases]

[fixture: radar/semicolons/semicolon-both-passes]

[fixture: radar/semicolons/released-output-not-stated-semicolon-global-rejoin]

[fixture: radar/semicolons/semicolon-cross-value]

[fixture: radar/semicolons/semicolon-comment-crossing]

[test: radar/semicolons/semicolon-ls-segment]

Input (escaped): `"radar-beta\naxis North[\"classDef:#blue;;\"]\n"`.

Output
([semicolons/semicolon-selected-kept-output.mmd](../tests/fixtures/radar/semicolons/semicolon-selected-kept-output.mmd)):

```mmd
radar-beta
  axis North["classDef:#blue;;"]
```

### Blank lines

Keep at most one ordinary ASCII blank line between statements or trivia, and
remove ordinary document/body/header-edge blanks. Whitespace-only lines become
empty. [Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
empty lines: Prettier prints a run of empty lines as one and drops the empty
lines at the start and at the end of a file or of a block in code, and
[gantt](./gantt.md#blank-lines), [journey](./journey.md#blank-lines),
[pie](./pie.md#blank-lines), and [sankey](./sankey.md#blank-lines) print a run
of empty lines as one and drop the empty lines at the start and at the end of a
body. A line of whitespace only is printed empty, since Prettier leaves no
whitespace at the end of a line. Required hidden LFs follow shared boundary
rules first; values, descriptions, directive/hidden interiors, common-region
joins remain written. A directive whose lines after the first start with `*` is
the exception: the spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: radar/blank-lines/blanks-ordinary]

[fixture: radar/blank-lines/blanks-comment]

[fixture: radar/blank-lines/blanks-value-kept]

[fixture: radar/blank-lines/hidden-excess-blanks]

[fixture: radar/blank-lines/hidden-end-blanks]

Input (escaped): `"\n\nradar-beta\n\n\naxis North\n \t\n\ncurve trial{4}\n\n"`.

Output
([blank-lines/blanks-ordinary-output.mmd](../tests/fixtures/radar/blank-lines/blanks-ordinary-output.mmd)):

```mmd
radar-beta
  axis North

  curve trial {4}
```

### Trailing whitespace

Remove harmless exterior ASCII padding after the header, completed
axis/curve/options statements and description closers, since Prettier prints no
whitespace at the end of a line in JavaScript, CSS, or YAML. Shared common-line
trimming handles value edges. Keep physical value continuations,
directive/hidden interiors, protected segments and retained prefixes; comments
follow [Comments](#comments). Hidden closer padding remains where a statement
needs it. At the end of the text it is left out (see
[Spaces and tabs after a hidden form](./compatibility.md#spaces-and-tabs-after-a-hidden-form)).
A directive whose lines after the first start with `*` is the exception: the
spaces at the start of those lines change, as
[Directives](./flowchart.md#directives) says.

[fixture: radar/trailing-whitespace/trailing-safe]

[fixture: radar/trailing-whitespace/trailing-comment-kept]

[fixture: radar/trailing-whitespace/trailing-label-kept]

[fixture: radar/trailing-whitespace/trailing-hidden-eof-dropped]

Input (escaped):
`"radar-beta \t\naxis North \t\ncurve trial{4} \t\nticks 7 \t\naccDescr {Detail} \t\n"`.

Output
([trailing-whitespace/trailing-safe-output.mmd](../tests/fixtures/radar/trailing-whitespace/trailing-safe-output.mmd)):

```mmd
radar-beta
  axis North
  curve trial {4}
  ticks 7
  accDescr: Detail
```

### Frontmatter yaml

Use the shared guarded YAML formatter only for safe real frontmatter. The `---`
lines are printed without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Keep malformed
YAML, HTML hazards and bodies whose formatting would create a fence. At tabWidth
zero YAML nesting/block scalars use the shared positive minimum indentation.
Prettier cannot read malformed YAML, and the reasons for the fence that
formatting would create, the HTML hazards, and the minimum are under
[Frontmatter](./compatibility.md#frontmatter) and
[HTML tags that start in the frontmatter](./compatibility.md#html-tags-that-start-in-the-frontmatter).
Hidden YAML stays opaque. This keeps effective data separate from ignored text;
do not move drawing settings into statement options or remove empty body titles
that restore the frontmatter fallback.

[fixture: radar/frontmatter-yaml/frontmatter-safe]

[fixture: radar/frontmatter-yaml/frontmatter-fence-padding]

[fixture: radar/frontmatter-yaml/frontmatter-html-guard]

[fixture: radar/frontmatter-yaml/frontmatter-indented]

[fixture: radar/frontmatter-yaml/frontmatter-positive-minimum]

[fixture: radar/frontmatter-yaml/frontmatter-malformed-kept]

[fixture: radar/frontmatter-yaml/frontmatter-delimiter-guard]

[fixture: radar/frontmatter-yaml/frontmatter-empty-title-fallback]

Input (escaped):
`"---\ntitle:   Radar topic\nconfig: {theme: dark, radar: {width: 250}}\n---\nradar-beta\naxis North\n"`.

Output
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/radar/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: Radar topic
config: { theme: dark, radar: { width: 250 } }
---
radar-beta
  axis North
```

### Line terminators and unicode

Use shared Prettier host line endings: read physical CR/CRLF as LF and print the
configured LF/CRLF/CR, including inside labels, common values, hidden forms and
frontmatter. LS/PS/NBSP/BOM keep their lexical roles instead of becoming general
gaps; only common-value edge trimming and plain description-opener whitespace
normalize them. A U+2028 inside a quoted label of an axis of a radar chart stays
as written: leaving it out changes the drawing, and replacing it with a space
changes the name of the text in the accessibility tree, in every version that
counts (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
The host removes/restores a leading BOM and does not guarantee original bytes or
frontmatter status.

[corpus fixture: radar/line-ls-between] [test: radar: a U+2028 inside a quoted
label of an axis]

[corpus fixture: radar/line-ps-between]

[corpus fixture: radar/space-nbsp-body]

[corpus fixture: radar/space-bom-body]

[test: radar/line-terminators-and-unicode/cr-structural]

[test: radar/line-terminators-and-unicode/crlf-values]

[test: radar/line-terminators-and-unicode/crlf-hidden]

[test: radar/line-terminators-and-unicode/unicode-values]

[test: radar/line-terminators-and-unicode/unicode-line-edges]

[test: radar/line-terminators-and-unicode/unicode-block-opener]

[test: radar/line-terminators-and-unicode/frontmatter-cr]

[test: radar/line-terminators-and-unicode/leading-bom-header]

[test: radar/line-terminators-and-unicode/output-crlf]

[test: radar/line-terminators-and-unicode/output-cr]

[test: radar/line-terminators-and-unicode/hidden-content]

[test: radar/line-terminators-and-unicode/description-content]

Input (escaped): `"radar-beta\raxis North\rcurve trial{4}\r"`.

Output (escaped): `"radar-beta\n  axis North\n  curve trial {4}\n"`.

### Final newline

Ordinary accepted inputs end with one configured newline, including empty
bodies/common lines, completed descriptions, comments and closed hidden forms.
Drop ordinary terminal blank lines for a consistent file ending.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives it: Prettier
ends a file with one newline and no empty line before it, and
[pie](./pie.md#final-newline), [packet](./packet.md#final-newline), and
[kanban](./kanban.md#final-newline) end the text with one line break and drop
the empty lines before it. Preserve required hidden/prefix boundaries instead of
appending text inside them. A directive that is not closed gains the final line
break too.

[fixture: radar/final-newline/final-comment]

[fixture: radar/final-newline/final-hidden-closed]

[fixture: radar/final-newline/final-yaml-closed]

[corpus fixture: radar/spec-radar-test-ts-80aac02a]

[corpus fixture: radar/common-acctitle-eof]

[corpus fixture: radar/c4-container-header-eof]

Input (escaped): `"radar-beta\naccDescr {Detail}%%{!suffix}%%"`.

Output
([final-newline/final-hidden-closed-output.mmd](../tests/fixtures/radar/final-newline/final-hidden-closed-output.mmd)):

```mmd
radar-beta
  accDescr { Detail } %%{!suffix}%%
```

### Specified readings

Follow the six existing divergences: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque, bare-percent-line-before-header and c4-keyword-anywhere.
Atomic cuts reject; other marked inputs use their specified reading. Radar has
no acceptance-setting key to remove from opaque comparison. Raw rejection
supplies no raw Db. Empty labels/descriptions and whole hidden forms are
retained nodes, not new divergences. Standalone failures report syntax errors
without repaired output, and Markdown declines embedding. See
[compatibility](./compatibility.md#radar-authored-groups-and-hidden-boundaries).

[corpus fixture: radar/directive-header-middle]

[corpus fixture: radar/div-semicolon-id]

[corpus fixture: radar/div-html-frontmatter-cross]

[corpus fixture: radar/div-html-frontmatter-reverse]

[corpus fixture: radar/div-html-frontmatter-value]

[corpus fixture: radar/frontmatter-invalid-keeps-config]

[corpus fixture: radar/bare-before-header-nbsp]

[corpus fixture: radar/c4-component-axis-label]

[corpus fixture: radar/db-empty-labels]

[corpus fixture: radar/common-block-empty-interleaved]

[test: radar/specified-readings/specified-bare-unicode]

For example, `radar-beta\naxis A%%{wrap}%%B` cuts an atomic name and produces no
repaired output.

### Markdown fences

Apply the same rules to dedented payloads through the shared Markdown route. The
host supplies fence/list/quote indentation and EOL; it trims final payload-line
padding, including final hidden padding. Interior common-suffix padding remains
necessary before another statement: `accTitle: T%%{!s}%%` followed by a line
break and a statement is rejected when the space after the hidden form is taken
away (see [Hidden boundaries](#hidden-boundaries)). This is one of the places
where mermaid.js decides against the whitespace of rule 1 (see
[Where mermaid.js decides against the whitespace](./printed-form.md#where-mermaidjs-decides-against-the-whitespace)).
This keeps one payload rule while testing host output/idempotence separately
from payload Db and written text.

[test: radar Markdown: top-level]

[test: radar Markdown: list]

[test: radar Markdown: quote]

[test: radar Markdown: zero]

[test: radar Markdown: tabs]

[test: radar Markdown: hidden-gap]

[test: radar Markdown: hidden-boundary]

[test: radar Markdown: preheader]

[test: radar Markdown: frontmatter]

[test: radar Markdown: global-and-semicolons]

[test: radar Markdown: final-comment]

[test: radar Markdown: final-hidden-padding]

[test: radar Markdown: rejected]

Input:

````markdown
```mermaid
radar-beta axis fence
```
````

Output:

````markdown
```mermaid
radar-beta
  axis fence
```
````
