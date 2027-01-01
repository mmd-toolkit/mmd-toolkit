# prettier-plugin-mmd

## 0.12.0

### Minor Changes

- [#1094](https://github.com/mmd-toolkit/mmd-toolkit/pull/1094) [`d0ba348`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d0ba34866c971aa8627d3696720a8d1b492fc17f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out a `;` that mermaid.js ignores between `accTitle` or `accDescr` and its
  `:`, where it is the only one of its line: `%%{! style:#x }%% accTitle;: Access`
  is now printed `%%{! style:#x }%% accTitle: Access`.

- [#896](https://github.com/mmd-toolkit/mmd-toolkit/pull/896) [`fe3a3b8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe3a3b8e423184300e351b4fec34b731811a16a6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of two or more spaces and tabs in the `accTitle` of an
  `architecture`, `C4`, `cynefin`, `info`, `packet`, `radar`, `railroad`,
  `timeline`, `treemap`, `treeView`, or `wardley` diagram as one space:
  `accTitle: Sales   report` becomes `accTitle: Sales report`. 0.6.0, which began
  to print other runs as one space, kept these because a browser shows an
  `accTitle` as a tooltip, so the source kept spacing that no tooltip or figure of
  these diagrams shows. The runs are now printed as one space, and a tab that
  stands alone still stays where a tooltip shows it, in every diagram type named
  here but `C4`, `info`, and `timeline`.

- [#1050](https://github.com/mmd-toolkit/mmd-toolkit/pull/1050) [`20f4230`](https://github.com/mmd-toolkit/mmd-toolkit/commit/20f4230134c747f1a96c0495ac86d106dc990a5a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an arrow of an `agentflow` or a `usecase` diagram with the length of the
  documentation examples, `A---->B` as `A --> B`. Such arrows kept their written
  length because the `dagre` layout draws a longer one apart, which left extra
  dashes in texts that do not select such a layout. Now a text keeps its dashes
  where it selects a layout that reads the length, such as `layout: dagre`, or
  where the formatter may miss a setting.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the spaces after an `agentflow` name that ends with `end` or `global`
  also where the name holds a directive or several parts:
  `connector "" I end  %% c` becomes `connector "" I end%% c`.

- [#1051](https://github.com/mmd-toolkit/mmd-toolkit/pull/1051) [`1fe9d5f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1fe9d5fa2eb24cd6a20145378d9a7f7f53aaee19) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format an `agentflow` line that ends in a `%%` comment holding a `#` and a `;`,
  with a space before the comment: `A[style:]-->B %% #x;` is now printed
  `A[style:] --> B %% #x;`. The whole line was kept as written so that no space
  came between a `:` and a `#` of the comment, which left its arrow unspaced
  although the space before the comment already parts the two. The line is now
  spaced like any other.

- [#900](https://github.com/mmd-toolkit/mmd-toolkit/pull/900) [`3732c31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3732c31c1562d8ee11a219ccaf7a7ea292f17b36) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format an `accDescr` inside a `flowchart`, `swimlane`, or `erDiagram` subgraph,
  or in an `agentflow` `flow` or `global` body, like any other: `accDescr {`,
  `  first line`, `    second line`, `}` in a subgraph now has both lines at the
  same level, and runs of spaces in a one-line text become one space. Earlier
  versions kept the lines of such a block as written because mermaid.js also adds
  the text to what the subgraph holds, which left every such block out of line
  with the diagram around it. The text is now formatted unless that would change
  which name of the diagram it is, such as `a   b` beside a subgraph named
  `"a   b"`.

- [#924](https://github.com/mmd-toolkit/mmd-toolkit/pull/924) [`e7164f2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e7164f2ebec4310c23a0f1ba9c5b8f1cc2b77a1e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Set the whitespace before the colon of a `gantt` task that has a directive
  before it on its line, or a name that ends with one, as for the other tasks of
  its section: `%%{init: {}}%% A task:a2, 2d` is now
  `%%{init: {}}%% A task : a2, 2d`. Earlier versions left such a task out of the
  column so that the whitespace beside a directive stayed as written, so its colon
  was not lined up. Only the whitespace between the name and the colon is set now,
  and a colon that touches a directive still does.

- [#966](https://github.com/mmd-toolkit/mmd-toolkit/pull/966) [`95d0f2b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/95d0f2bc07f1a35679ee8620d1f6174d787fb86c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Align the body of a `state` note whose header line holds a `;` that is not the
  start of its text: after `note right of A;`, a body line written with eight
  spaces now stands one level inside the note. A `;` on that line had kept the
  body as written since 0.3.0, since one after a space, as in `note right of A ;`,
  starts the text; but one that touches the id or that mermaid.js ignores starts
  none, so equal notes were indented differently. Now a `;` on that line keeps a
  body as written only where it starts the text there.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print no whitespace before a hidden `%%{ }%%` form that stands beside a port
  colon of an `architecture` edge: `a: %%{!x}%% R -- L:b` becomes
  `a:%%{!x}%% R -- L:b`. 0.11.1 kept the spaces around such a form as written,
  because mermaid.js rejects the text without the one after it, so the colon had a
  space on one side where a form stood beside it. The space before the form is now
  removed, as beside any port colon, and the one after it stays.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop whitespace such as U+3000 or U+FEFF at the ends of a label in square
  brackets of an `architecture` diagram: `group g[\ufeffG\u3000]` (written with
  those characters) becomes `group g[G]`.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the whitespace beside the brackets of an `architecture` title or edge label
  also where it holds a directive or a comment: `[ %%{x}%% T ]` becomes
  `[%%{x}%% T]`. 0.6.0 began to drop that whitespace but left a label with a
  directive or a comment as written, although mermaid.js trims the label after it
  has removed both. The whitespace is now dropped as for any label, and brackets
  that hold only a directive stay, since mermaid.js rejects them without it.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a quoted label of an `architecture` group or service that holds a
  directive without its quotes: `["x%%{init: {}}%%y"]` becomes
  `[x%%{init: {}}%%y]`. 0.9.0 began to drop the quotes of a label only where all
  of the text between them is part of the label, so a label with a directive kept
  quotes that other labels with the same text lose. They now go as for other
  labels, and stay where the label would be read differently without them.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the head at the left of an `architecture` edge as `<` and the one at the
  right as `>`: `a:B >--< T:b` becomes `a:B <--> T:b`. 0.11.1 kept the written
  head characters, since mermaid.js reads only that a head is there, so an arrow
  could be written as `>--<`, which points against the heads that it draws. Each
  head is now written as it points, and a line without heads stays without them.

- [#1110](https://github.com/mmd-toolkit/mmd-toolkit/pull/1110) [`eeb65c8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/eeb65c8716be18535cbd2110e6e795db39351388) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `journey` or `gantt` task whose data is only whitespace after a
  directive as one with a space after its colon: `A:%%{init: {}}%%` with a space
  at its end becomes `A: %%{init: {}}%%` in a user journey.

- [#901](https://github.com/mmd-toolkit/mmd-toolkit/pull/901) [`6c19d1b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6c19d1b6b5cf452fe1c52054d419d7150919660f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep one space or tab in an empty task of `gantt` and `journey` that a closed
  directive or a comment follows: `B:   # d` becomes `B: # d`. Such a line was
  printed as written because mermaid.js reads the spaces with what follows, which
  left spacing that the diagram does not show. Now the first one stays, and a line
  with another whitespace character, such as a no-break space, is still printed as
  written.

- [#908](https://github.com/mmd-toolkit/mmd-toolkit/pull/908) [`cad422e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cad422ed6a9737deed30b8aad0732f2f9f62d62a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a color of a `block` style or class definition in lower case where only
  whitespace that mermaid.js takes off stands between it and a `,` or the end of
  the style: in a `style` statement, `fill:#F00`, U+2028, and `,stroke:#ABC`
  become `fill:#f00`, U+2028, and `,stroke:#abc`. Such a color was printed as
  written since 0.9.0, which began to print colors in lower case, because the
  character looked like a part of its text, which left one color in capitals
  beside others in lower case although mermaid.js 11 and later read it without the
  character. It is now printed in lower case, and only a color that a `;` kept in
  its value follows, as after U+2028, stays as written.

- [#931](https://github.com/mmd-toolkit/mmd-toolkit/pull/931) [`0197183`](https://github.com/mmd-toolkit/mmd-toolkit/commit/01971834d584e65f42091aff3e8e4c834b63ddb7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the arguments of a `C4` call with a comma between every two and no comma
  after a last argument in quotes: `Person(a,"A""D",)` becomes
  `Person(a, "A", "D")`. Earlier releases added and removed no comma, so that no
  argument would change its place, but mermaid.js reads both forms the same, so
  one call was printed in several ways. A comma after a last argument without
  quotes stays, as in `Person(a,)`, since without it the `)` would be part of that
  argument.

- [#938](https://github.com/mmd-toolkit/mmd-toolkit/pull/938) [`db73086`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db730865beb47a8f9f8076ec2894dfa4e7dfe856) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a no-break space before the `{` of an `accDescr` block in a `C4` diagram
  as a space: `C4Context accDescr`, a no-break space, and `{` becomes
  `C4Context accDescr {`. Earlier versions kept such a character as written, out
  of care for Unicode whitespace around the block, which left a character that
  looks like a space and is not one. Whitespace that ends no line is now printed
  as a space, while a U+2028 on the header line stays as written.

- [#938](https://github.com/mmd-toolkit/mmd-toolkit/pull/938) [`db73086`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db730865beb47a8f9f8076ec2894dfa4e7dfe856) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `}` of an `accDescr` block that holds only directives, on the header
  line of a `C4` diagram, on a line of its own where it follows a directive on a
  later line: `%%{x}%% }` there becomes `%%{x}%%` with `}` on the next line.
  Earlier versions kept the text of a block with a directive as written, so as not
  to move a directive away from what it touches, which left this `}` behind one
  while the `}` of other blocks stands on its own line. Only the `}` moves now,
  and a block on one line stays on it.

- [#931](https://github.com/mmd-toolkit/mmd-toolkit/pull/931) [`0197183`](https://github.com/mmd-toolkit/mmd-toolkit/commit/01971834d584e65f42091aff3e8e4c834b63ddb7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces or tabs in the key of a `C4` named attribute as one space,
  and indent a line that starts inside a key like the other lines of the call:
  `$first  second="V"` becomes `$first second = "V"`. Earlier releases kept the
  spaces and columns of a key, as they keep the lines of a quoted value, but
  mermaid.js draws no key. The value in quotes is printed as before.

- [#1034](https://github.com/mmd-toolkit/mmd-toolkit/pull/1034) [`1560ec9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1560ec91ba582de403ae5857bc9c682aef5a8a2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `;` that mermaid.js ignores beside the `=` of a named attribute of a
  `C4` diagram, or between its `$` and its key, touching the key or the value:
  `$descr  ;   =   "V"` is now printed `$descr; = "V"`. The whitespace around such
  a `;` stayed as written so that it could not change which `;` mermaid.js
  ignores, which left uneven gaps around the `=`. mermaid.js reads neither the `;`
  nor that whitespace, so it is now removed, while a gap that also holds a comment
  or a directive still stays as written.

- [#1082](https://github.com/mmd-toolkit/mmd-toolkit/pull/1082) [`298dc7b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/298dc7bcf323970ef6b5228f8e7e421c94b1a495) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Space the styles of an `er` `style` or `classDef` line that holds a `;` as other
  styles where the line reads the same: `STYLE A fill:#f00;` is printed
  `STYLE A fill: #f00;`.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after the visibility mark of a `classDiagram` method that has
  only spaces before its `(`: `+   (a)` becomes `+ (a)`.

- [#1111](https://github.com/mmd-toolkit/mmd-toolkit/pull/1111) [`b4b053b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b4b053b794a8e0b6e77b307836e69b139e8fbaa8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the runs of spaces and tabs of an `agentflow` flow title as the other
  titles print them also where the diagram writes a data block for an id such as
  `subGraph0`: beside `subGraph0@{ view: "collapsed" }`, `flow F["a  b"]` becomes
  `flow F["a b"]`.

- [#943](https://github.com/mmd-toolkit/mmd-toolkit/pull/943) [`d92d5fb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d92d5fb4b623aa00c5b67a15f1d8e9e85eb12cca) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs in the label of a `block` arrow as one space, as
  in the labels of the other blocks: `A<["Label   x"]>(right)` becomes
  `A<["Label x"]>(right)`. Earlier versions left such a run as written, although
  the figure does not show it. A run that the figure shows, such as under a
  declared `white-space`, still stays.

- [#978](https://github.com/mmd-toolkit/mmd-toolkit/pull/978) [`1b8f1b1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1b8f1b1a61c2693f80ef47dc18dc7040d61e8e7e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces in the label of a `classDiagram` namespace, and between
  the class names of a state diagram `class` statement, as one space:
  `namespace N["alpha  beta"]` becomes `namespace N["alpha beta"]`.

- [#948](https://github.com/mmd-toolkit/mmd-toolkit/pull/948) [`d7cb9c3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d7cb9c340728d208b55925a982559c517a65c4c6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs in the label of a `packet` field written with a
  range or a count as one space: `0-7: "a   b"` becomes `0-7: "a b"`. Earlier
  versions left such a run as written, although the figure does not show it.

- [#1012](https://github.com/mmd-toolkit/mmd-toolkit/pull/1012) [`55de832`](https://github.com/mmd-toolkit/mmd-toolkit/commit/55de83271ae44d6ac027ffba9d65fd20668e15ae) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print runs of spaces as one space in a `usecase` `accDescr:` line and in a
  `wardley` link text after a directive written over lines, as after any other
  directive: `A -> B; %%{init: {\n}}%% A  b` ends in `A b`.

- [#992](https://github.com/mmd-toolkit/mmd-toolkit/pull/992) [`0bc8254`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0bc82543670ccb8e736434d50e2bd502dcac34f6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs in an annotation after the `:` of a
  `classDiagram` class name that mermaid.js reads as an HTML tag as one space:
  `A : <<x   y>>` becomes `A : <<x y>>`. Earlier versions kept the runs of every
  annotation, since mermaid.js draws them where it draws the annotation as text,
  so the runs of a tag, which are never drawn, stayed too. An annotation that is
  drawn as text, such as `A : << x   y >>`, still keeps them.

- [#999](https://github.com/mmd-toolkit/mmd-toolkit/pull/999) [`7d4f6f5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7d4f6f547a622c9f3eb35490fbcd3acc571fd9a2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs in the text of a `direction` line that mermaid.js
  does not read as one space: `direction LRX   y` becomes `direction LRX y`.
  Earlier versions kept that text as written because mermaid.js holds it as a
  whole, which left spaces that nothing draws. In an `erDiagram`, a run inside a
  quoted name, alias, role, or comment that an older mermaid.js reads stays as
  written.

- [#996](https://github.com/mmd-toolkit/mmd-toolkit/pull/996) [`53472f9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/53472f913b8ab05840eb386242d218b6e577dbdd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs between two parts of an `erDiagram` line that
  stays on its line because a number touches the text after it as one space:
  `1a   B` becomes `1a B`. The number keeps touching that text, which mermaid.js
  reads with it.

- [#913](https://github.com/mmd-toolkit/mmd-toolkit/pull/913) [`a5b09cc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a5b09cce1806af7a1e1e29e75d4bf3d52077de4d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a directive that a U+2028 or a U+2029 cuts, and leave out
  the spaces after it at the end of a line, in more texts, such as an `accDescr:`,
  a `gantt` `axisFormat`, a `timeline` period or event, a `sequenceDiagram`
  message, a quoted `gitGraph` tag, or an `ishikawa` node:
  `accDescr: T  %%{init: {`, U+2028, and `}}%%` becomes `accDescr: T %%{init: {`,
  U+2028, and `}}%%`. 0.11.0 kept two spaces there in the `accDescr:` of
  `quadrantChart`, `gantt`, and `journey` diagrams because some versions of
  mermaid.js put both into the description, so the source kept spacing that no
  screen reader reads out. The new form prints one space, which a screen reader
  reads as it reads two, and a run that mermaid.js shows, such as in an `accTitle`
  tooltip, stays as written.

- [#923](https://github.com/mmd-toolkit/mmd-toolkit/pull/923) [`8cd6c50`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8cd6c5067219195a55993d5c96af37a5bf353632) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the braces of an `accDescr` block with text over lines on lines of their
  own: `accDescr {first` with `second}` on the next line becomes `accDescr {`,
  `first`, `second`, and `}` on four lines. 0.11.1 left each brace beside the text
  it was written with and only tidied the spaces between them, which could hide
  where the description starts and ends. The braces now show both, and stay where
  moving them would change the diagram, such as before a text that starts with
  `%%`.

- [#938](https://github.com/mmd-toolkit/mmd-toolkit/pull/938) [`db73086`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db730865beb47a8f9f8076ec2894dfa4e7dfe856) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive that stands alone after the `{` of an `accDescr` block on a
  line of its own inside the block, and in some diagram types also a comment that
  a U+2028 or U+2029 puts there: `accDescr { %%{init: {}}%%` followed by the text
  on the next line becomes `accDescr {`, `%%{init: {}}%%`, and the text on lines
  of their own. Earlier versions kept such a directive on the line of the `{`,
  where it was written, which left it outside the indented lines of the block. It
  now stands with the other lines inside the block, and stays beside the `{` where
  moving it is not safe, such as on the header line of a `timeline` that has a
  direction.

- [#919](https://github.com/mmd-toolkit/mmd-toolkit/pull/919) [`e2d2fc4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e2d2fc4caca71dbc2635a11df20d7558813f7474) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a one-line `accDescr { ... }` block whose text ends like `style:#x;` in
  the form with the colon, as other one-line blocks are:
  `accDescr { a style:#x; }` becomes `accDescr: a style:#x`.

- [#919](https://github.com/mmd-toolkit/mmd-toolkit/pull/919) [`e2d2fc4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e2d2fc4caca71dbc2635a11df20d7558813f7474) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the spaces inside the braces of a one-line `accDescr { ... }` block also
  where its text holds a `;`: `accDescr {a;b} %% c` becomes
  `accDescr { a;b } %% c`.

- [#938](https://github.com/mmd-toolkit/mmd-toolkit/pull/938) [`db73086`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db730865beb47a8f9f8076ec2894dfa4e7dfe856) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print no U+2028 or U+2029 beside the directives of an `accDescr` block that
  holds nothing else: `accDescr {%%{x}%%`, a U+2028, and `}` becomes
  `accDescr {%%{x}%%}`. Since 0.6.0 such a character was kept as written, because
  it can end a line for mermaid.js, which left an invisible character in a block
  where it changes nothing. It is now left out like the spaces there, and stays
  where leaving it out would change how the line is read.

- [#1024](https://github.com/mmd-toolkit/mmd-toolkit/pull/1024) [`0cf445d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0cf445d89b631b2ac3c5232e8250f09690b65b21) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a form feed at the end of a line of an `accDescr { … }` block, and in
  `architecture`, `cynefin`, `info`, `packet`, `radar`, `railroad`, `treemap`,
  `treeView`, and `wardley` diagrams a no-break space and other whitespace there
  too: a line of `x` and a no-break space is printed as `x`. Earlier versions kept
  these because a no-break space changes the description that a screen reader gets
  in some other diagram types, but where it changes nothing, a character that no
  one sees stayed in the file. They are now removed there, and kept where removing
  them would change what is read or drawn, such as a no-break space in a
  `flowchart` description.

- [#912](https://github.com/mmd-toolkit/mmd-toolkit/pull/912) [`eb0a35e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/eb0a35e4ef3583ab70b7e78c47990d87dd31d328) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a `%%{...}%%` directive that ends a line in every diagram
  type, also where it touches the text before it: `classDiagram%%{wrap}%%` becomes
  `classDiagram %%{wrap}%%`. Version 0.11.0 began to print this space in some
  diagram types only, so the same line was printed with or without it depending on
  the diagram type. Now every diagram type has it, and the directive still touches
  where the space would change the diagram, as after the name of a `section` in a
  `gantt` chart.

- [#917](https://github.com/mmd-toolkit/mmd-toolkit/pull/917) [`5e3b932`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5e3b932a68b6c7e625dee3ac088d72a0a1304309) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `%%{...}%%` directive that stands between two statements on one line, or
  between the header and a statement, on a line of its own in most diagram types:
  `C %%{init: {}}%% D` in an ER diagram becomes `C`, `%%{init: {}}%%`, and `D` on
  three lines, not `C` and `%%{init: {}}%% D`. The directive used to move with the
  statement after it, so that it stayed before the text it was written before, but
  on the line of that statement it reads as a note on it, though a directive sets
  options of the whole diagram. It now stands alone before that statement, and
  stays where the statements of the line stay together, as on a `gantt` line that
  holds a `;`.

- [#946](https://github.com/mmd-toolkit/mmd-toolkit/pull/946) [`8ce672b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8ce672b7b394b20dc4048b063e18ee16bf9e6199) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between two directives that touch, where mermaid.js draws the
  same with it: `A --> B%%{wrap}%%%%{wrap}%%` becomes
  `A --> B %%{wrap}%% %%{wrap}%%`. Earlier releases kept them touching, since
  whether anything stands between two units can change what mermaid.js reads. That
  left two directives run together where two comments are a space apart, so they
  are now spaced as comments are.

- [#963](https://github.com/mmd-toolkit/mmd-toolkit/pull/963) [`69799a0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/69799a0e3f7918711316f9d881779b73cb576aa9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the spaces and tabs after the `;;` that end an `agentflow` heading
  line: `global%% style:#x ;;` with spaces after it is printed
  `global %% style:#x ;;`.

- [#1018](https://github.com/mmd-toolkit/mmd-toolkit/pull/1018) [`15badb0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/15badb00bada7fc9d02cce853222b629f8933709) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a no-break space or another blank between the braces of an empty attribute
  block of an `erDiagram` that stays over two lines, such as `B` in
  `"style:#x"; B {` followed by the line `} A["x;y"]`. The block was kept as
  written there, which left an invisible character that mermaid.js skips. A U+2028
  or a U+2029 between the braces still stays.

- [#952](https://github.com/mmd-toolkit/mmd-toolkit/pull/952) [`c1e5f1f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c1e5f1f3f98a0fdbdc932ad5b6ea84cfa5e62f77) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave the empty items out of the list of an `agentflow` `class` statement:
  `class ,A,,B, c` becomes `class A,B c`. Earlier versions kept them as written,
  so that formatting changed nothing in the list, but the extra commas name
  nothing and look like missing entries. The commas between two items stay, as in
  `class A,B c`.

- [#1020](https://github.com/mmd-toolkit/mmd-toolkit/pull/1020) [`41f9b28`](https://github.com/mmd-toolkit/mmd-toolkit/commit/41f9b280976ce87e417a6c0dcb56b0b574c08dcf) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out a U+2028 or U+2029 between the last style of an `erDiagram` `classDef`
  or `style` and a directive that touches it and ends the line: `fill:red`,
  U+2028, `%%{x}%%` becomes `fill: red%%{x}%%`. Earlier versions kept the
  character because mermaid.js reads it as a part of the style, which left one
  that an editor may not show. mermaid.js draws the same without it, and it stays
  in the `style` of an entity with attributes, where the drawing holds it.

- [#924](https://github.com/mmd-toolkit/mmd-toolkit/pull/924) [`e7164f2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e7164f2ebec4310c23a0f1ba9c5b8f1cc2b77a1e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out a U+2028 or U+2029 at the end of a `gantt` date format: `dateFormat`,
  `YYYY-MM-DD`, a space, and a U+2028 is now printed `dateFormat YYYY-MM-DD`.
  Earlier versions kept it as a character of the text, which left a character that
  draws nothing and that editors may not show. A date format of `D`, which is read
  otherwise with it, keeps it.

- [#995](https://github.com/mmd-toolkit/mmd-toolkit/pull/995) [`01d9232`](https://github.com/mmd-toolkit/mmd-toolkit/commit/01d9232094210efa4466244e741f2962f2f92d8b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out whitespace other than spaces and tabs, such as a U+2028 or a no-break
  space, that ends the name of an `agentflow` `flow` or `connector` at the end of
  its line: `flow F` with two spaces and U+2028 becomes `flow F`. It was kept as a
  character of the name, which left an invisible character at the end of the line.
  mermaid.js draws the same without it, and one inside a name stays.

- [#1077](https://github.com/mmd-toolkit/mmd-toolkit/pull/1077) [`46121be`](https://github.com/mmd-toolkit/mmd-toolkit/commit/46121be1f26643f5a668d19eecf9b0c639f41404) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a `;` that stands alone in a `subgraph` of a `flowchart` or `swimlane`
  diagram, or in a `flow` or `global` of an `agentflow-beta` diagram: in a
  subgraph, `A`, `;`, and `B` on three lines are now printed as `A` and `B`.
  Earlier versions kept such a `;` on a line of its own because mermaid.js counts
  it as a member of the subgraph, which left a stray `;` in the output although
  nothing is drawn for it. It is now removed as at the top level, except where a
  subgraph, a flow, or a connector has the id `;`, as with `subgraph ";"`.

- [#1008](https://github.com/mmd-toolkit/mmd-toolkit/pull/1008) [`3fe4d21`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3fe4d2164ac9157525ff3aefd80b7d9f1342e244) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the `;` after a directive that is not closed where the diagram is drawn the
  same without it, in `flowchart`, `swimlane`, `agentflow`, and `venn` diagrams: a
  line that holds only `%%{wrap foo;` becomes `%%{wrap foo`. Such a `;` used to be
  kept because without it the directive also takes the line break after it, which
  can change how the next line is read, so it stayed even where that changes
  nothing. It is now dropped there and kept where the diagram would be read
  otherwise, such as before an indented `text` in a `venn` diagram.

- [#991](https://github.com/mmd-toolkit/mmd-toolkit/pull/991) [`ce3a31f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ce3a31f8261725b49ceccb86e471fb3f9c6ba7e3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the semicolon that mermaid.js ignores before the title or the data
  block of a `flow`, `connector`, or `subgraph` heading:
  `connector style:#x ; [T]` becomes `connector style:#x["T"]`. Until now it was
  kept, because removing a semicolon can change which one mermaid.js ignores, and
  the space and semicolon made the title look cut off from its name. It now goes,
  and is still kept where removing it would change what mermaid.js reads, as after
  `A["style:#x"];` on the same line.

- [#1082](https://github.com/mmd-toolkit/mmd-toolkit/pull/1082) [`298dc7b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/298dc7bcf323970ef6b5228f8e7e421c94b1a495) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a `;` that draws nothing beside a U+2028 or U+2029 at the end of a line of
  a `flowchart`, `swimlane`, or `agentflow` diagram, and one after a directive at
  the end of a `sequence` diagram: `autonumber %%{wrap}%%;` on the last line is
  printed `autonumber %%{wrap}%%`.

- [#1106](https://github.com/mmd-toolkit/mmd-toolkit/pull/1106) [`dc14fb1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dc14fb18b0c9d5b821faa90676999cb57121b8aa) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the spaces and tabs that end a line after an `agentflow` `flow` or
  `connector` name that holds a `click` or an empty string: a line that reads
  `connector I click F x ;` followed by two spaces is printed
  `connector I click F x`.

- [#950](https://github.com/mmd-toolkit/mmd-toolkit/pull/950) [`5b9dccf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5b9dccfc9ff9239f4b81c6871c12c3d1ce5b3189) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `gitGraph` header without its `:` where a comment follows an unclosed
  directive: `gitGraph:%%{x y` above the lines `%% note` and `commit` is printed
  `gitGraph%%{x y`. Earlier versions kept that `:` wherever a line follows such a
  directive, as removing it can join a statement to `gitGraph`, so a header kept a
  colon that does nothing. Before a comment nothing joins, so it goes now, and it
  stays before a statement.

- [#949](https://github.com/mmd-toolkit/mmd-toolkit/pull/949) [`ebe4a77`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ebe4a77c17d5dd2cd6665d6873f20a2411997001) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a `;` that Mermaid ignores at the end of a line after a statement that a
  comment line continues, in `flowchart`, `swimlane-beta`, `classDiagram`,
  `stateDiagram-v2`, `erDiagram`, `block`, and `quadrantChart`: after such a
  comment line, `style fill:#f00;` becomes `style fill:#f00`. That line was
  printed as written, so a `;` that does nothing stayed there and nowhere else.
  Now it goes, and a `;` that ends a character entity stays.

- [#1104](https://github.com/mmd-toolkit/mmd-toolkit/pull/1104) [`bd5070b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bd5070bf5420afe87d70869ecb950912e0a30abb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the `}` of an empty `accDescr` block on a line that is otherwise kept as
  written: a `};B;%%x` that closes it in a `flowchart` subgraph now starts at the
  level of its `accDescr {` line.

- [#938](https://github.com/mmd-toolkit/mmd-toolkit/pull/938) [`db73086`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db730865beb47a8f9f8076ec2894dfa4e7dfe856) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the empty description blocks on the line of an `erDiagram` `subgraph`
  header on lines of their own: `subgraph S accDescr {}` becomes `subgraph S` with
  `accDescr {}` on the next line. Earlier versions kept them on the header line as
  written, so that one line held both the header and statements of the body. Each
  block now stands on its own line like the other statements of the body, and a
  line that holds a `;`, such as `subgraph S["a;b"] accDescr {}`, still stays
  together.

- [#1034](https://github.com/mmd-toolkit/mmd-toolkit/pull/1034) [`1560ec9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1560ec91ba582de403ae5857bc9c682aef5a8a2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the later lines of an `eventmodeling` statement whose line breaks
  comments keep: `tf 01 evt /*style:*/` with `/*#x;*/ Alpha` below it now has the
  second line one level deeper. It kept the written indentation so that joining
  the lines could not change which `;` mermaid.js ignores, although lines that
  comments keep apart are never joined.

- [#886](https://github.com/mmd-toolkit/mmd-toolkit/pull/886) [`796c73d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/796c73d5f50b32fd5d9607c48d383d591efb4eb0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a comment between two parts of an `eventmodeling` statement with one space
  on each side, and against a dot, a backquote, or a square bracket that it stands
  beside: `` `/*a*/json/*b*/`/*c*/{x} `` becomes
  `` `/*a*/ json /*b*/` /*c*/ {x} ``, and `/*d*/rf 71` at the start of a line
  becomes `/*d*/ rf 71`. Earlier releases kept the space after such a comment, and
  the comments of a type tag, as written, so the same comment was printed in two
  ways. Now it has one form, except where a space would change what mermaid.js
  reads, such as before a segment named `title`.

- [#942](https://github.com/mmd-toolkit/mmd-toolkit/pull/942) [`64a3aeb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/64a3aeb33914063bb1384d7c91d694c2b8ac22f7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the spaces after the `}` of an `eventmodeling` data block: a line `}`
  followed by two spaces becomes `}`. Earlier versions kept them because
  mermaid.js reads a line break right after the `}` as a part of the block, which
  left spaces at the end of a line, although the block is drawn the same.

- [#907](https://github.com/mmd-toolkit/mmd-toolkit/pull/907) [`299f5a3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/299f5a3e38aa5bdd82b413266588474ff1b3018c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `accDescr { }` block of an `eventmodeling` diagram with its lines
  indented and each run of spaces as one, and one space before an `accTitle` or
  `accDescr` that follows the header or a description block on its line:
  `eventmodeling   accDescr { A   B }` becomes `eventmodeling accDescr { A B }`.
  Earlier versions kept the block as written, since mermaid.js reads the keyword
  and the braces into the description, which left its runs and its indentation as
  typed. A reader of the description gets every run as one space, so a run is now
  only replaced by another, never added or removed, and a brace that touches its
  text stays against it.

- [#942](https://github.com/mmd-toolkit/mmd-toolkit/pull/942) [`64a3aeb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/64a3aeb33914063bb1384d7c91d694c2b8ac22f7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the clauses and items of an `eventmodeling` `gwt` statement on lines of
  their own also where a `%%{{...}}%%` or a YAML block ends their line:
  `gwt 01 given evt A %%{{x}}%%`, with `then evt B` on the next line, becomes five
  lines. The clause or item after such a form that ends `gwt 01`, `given`, `when`,
  or `then` is indented like the others.

- [#942](https://github.com/mmd-toolkit/mmd-toolkit/pull/942) [`64a3aeb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/64a3aeb33914063bb1384d7c91d694c2b8ac22f7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Move the first statement of an `eventmodeling` diagram to the line after the
  header also where a `%%{{...}}%%` or a YAML block follows it on that line:
  `eventmodeling tf 01 evt A %%{{x}}%%` becomes `eventmodeling` and
  `tf 01 evt A %%{{x}}%%`.

- [#942](https://github.com/mmd-toolkit/mmd-toolkit/pull/942) [`64a3aeb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/64a3aeb33914063bb1384d7c91d694c2b8ac22f7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a line break after a `%%{{...}}%%` inside an `eventmodeling` statement as
  a space, except before a clause or an item of a `gwt` statement:
  `tf 01 %%{{x}}%%` with `evt A` on the next line becomes `tf 01 %%{{x}}%% evt A`.

- [#888](https://github.com/mmd-toolkit/mmd-toolkit/pull/888) [`e9448a9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e9448a9d63d23d5809de6229906063eee6888c3b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the body of an `eventmodeling` note, and of a `data` block that no frame
  reads, one level in and drop its trailing spaces and extra blank lines: a note
  body `{`, `x`, `%% c`, `}` with `x` at column one becomes one indented by two
  spaces. Earlier releases kept such a body as written where a later line had no
  margin or the body held `<` or `&`, as they keep a body that a frame reads,
  since a change there is drawn. mermaid.js draws nothing of these bodies, so they
  are now indented like one another, a body that a frame reads is printed as
  before, and a body whose indentation would change how it is read stays as
  written.

- [#955](https://github.com/mmd-toolkit/mmd-toolkit/pull/955) [`1de0523`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1de05239e77d16d4ea08ab392e5ff2f79b048300) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the header `graph` as `flowchart` and `stateDiagram` as `stateDiagram-v2`:
  `graph LR` becomes `flowchart LR`. Earlier versions kept the name that was
  written, because a diagram that sets `defaultRenderer` can draw the two names
  differently, so the same diagram came out under two names. Now such a diagram
  still keeps its name.

- [#968](https://github.com/mmd-toolkit/mmd-toolkit/pull/968) [`1ccea1f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1ccea1f90a1bc6d26b8ec6fae30954671b6280d6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the gaps of a `class` method that holds a directive:
  `+pay( %%{wrap}%% card )   Receipt` becomes `+pay(%%{wrap}%%card) Receipt`.
  Since 0.3.0 such a method was left as written, although a directive changes
  nothing in how mermaid.js reads those gaps, so its spaces stayed uneven. The
  directive stays where it is, and a method that holds a `;` is still left as
  written.

- [#997](https://github.com/mmd-toolkit/mmd-toolkit/pull/997) [`d6b70c1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d6b70c1caf95317cc9d341e4a9197ef0f2981192) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the lines that a `requirementDiagram` statement continues after a
  `style`, `classDef`, or `class` statement, and the styles on a line that holds a
  `;`: `style r fill:red;` becomes `style r fill: red;`.

- [#962](https://github.com/mmd-toolkit/mmd-toolkit/pull/962) [`c4f54a9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c4f54a95519cba088429d4d172e379e8b2c1188d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format an `erDiagram` attribute block or subgraph whose closing line has an
  entity `1` or another whole number with a character right after it, such as
  `}1b` or `1end`. The whole block was kept as written, since a line break beside
  such a number can change how the line is read, which left its attributes without
  indentation. Now only that line stays together, and the lines inside are printed
  as in any block.

- [#956](https://github.com/mmd-toolkit/mmd-toolkit/pull/956) [`d240201`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d240201e11c044a867fa603ea908bda7b5984017) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the line up to the `{` of an empty `erDiagram` attribute block that stays
  over two lines as the opening line of any block: `A   ["x"]:::c   {` above
  `} %% direction RL` becomes `A["x"]:::c {`. 0.9.0 began to keep that line as
  written, as the two lines cannot be joined there, which left its spaces unlike
  those of the other entities. Now only the break between the braces stays.

- [#930](https://github.com/mmd-toolkit/mmd-toolkit/pull/930) [`9d9b430`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9d9b4308da72a6392dde3fa5b8b83353ebff0d3d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the `error` pseudo-diagram: in `error`, two empty lines, and `%% c  `,
  the comment is now printed on the line below `error`, indented, with no spaces
  at its end, and the frontmatter is formatted. Earlier versions kept the whole
  text as written, since mermaid.js reads nothing from it, which left stray
  whitespace and unformatted frontmatter. Only the layout changes now, and a block
  before the word `error` that is no frontmatter still is none.

- [#1009](https://github.com/mmd-toolkit/mmd-toolkit/pull/1009) [`502f911`](https://github.com/mmd-toolkit/mmd-toolkit/commit/502f9111686b7cd760fa25a9fedd5331c723ddfa) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the lines that a directive that is not closed joins in `class` and
  `state` diagrams: in a `state` diagram, `A   -->   B %%{wrap foo` before
  `C   -->   D` becomes `A --> B`, `%%{wrap foo`, and `C --> D` on lines of their
  own. Earlier releases printed such a line as written, since mermaid.js reads it
  together with the next one. The diagram is the same when the statements on those
  lines are formatted, so only what the directive takes now stays as written.

- [#1034](https://github.com/mmd-toolkit/mmd-toolkit/pull/1034) [`1560ec9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1560ec91ba582de403ae5857bc9c682aef5a8a2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a line where the `;` that mermaid.js ignores stands inside a string, next
  to another `;`: `0:"style x fill:#f00;;"` in a `packet` diagram is now printed
  `0: "style x fill:#f00;;"`. Such a line stayed as written because dropping one
  of the two `;` changes which one mermaid.js ignores, which left the whole line
  unformatted although no `;` of a string is ever dropped. Two such `;` outside a
  string, as in `classDef zz color:#f00;;` in a `treemap` diagram, still keep the
  line as written.

- [#949](https://github.com/mmd-toolkit/mmd-toolkit/pull/949) [`ebe4a77`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ebe4a77c17d5dd2cd6665d6873f20a2411997001) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the colon of a `quadrantChart` style on a line that holds a `;` like
  elsewhere: after `"style:#x;y": [0.3, 0.6]`, `radius :  10` becomes
  `radius: 10`. 0.3.0 began to format this colon, but left such a line as written,
  since a change on it can change which `;` Mermaid ignores, so its styles stayed
  unformatted. Now they are formatted, and a space stays only where removing it
  would change that.

- [#1034](https://github.com/mmd-toolkit/mmd-toolkit/pull/1034) [`1560ec9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1560ec91ba582de403ae5857bc9c682aef5a8a2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `sankey` line where the `;` that mermaid.js ignores stands next to
  another `;`: `a , style:#x , 1;;` is now printed `a,style:#x,1;;`. Such a line
  stayed as written because dropping a `;` would change what mermaid.js reads,
  which left it unformatted although a `sankey` line keeps every `;`. It is now
  formatted with both `;` kept.

- [#980](https://github.com/mmd-toolkit/mmd-toolkit/pull/980) [`df9ee55`](https://github.com/mmd-toolkit/mmd-toolkit/commit/df9ee55e17e14eaca58d06ae17ad2531bcbd5e2f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the styles of a statement that holds a directive, except in `treemap`:
  `style A fill:red ,  %%{init: {}}%% stroke :blue` becomes
  `style A fill: red, %%{init: {}}%% stroke: blue`. Since 0.6.0 one directive kept
  every style of the statement as written, because the formatter did not read a
  style without it, so the other styles were left unformatted. Styles are now read
  without their directives, as mermaid.js reads them, and in a `flowchart` a
  statement such as `style A fill:red, %%{init: {}}%% :blue` still stays as
  written.

- [#967](https://github.com/mmd-toolkit/mmd-toolkit/pull/967) [`b33c3d4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b33c3d48f36ad920a1955208204f36308a566966) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the diagram after a frontmatter that opens an HTML tag, such as
  `title: <a`, where no `=` stands from that `<` on: `A-->B` becomes `A --> B`.
  Since 0.9.0 the formatter left every such diagram as written, because mermaid.js
  can read a text with an open tag in another way once it is formatted, so a stray
  `<` in a title turned formatting off. Only a tag with a `=` after it is read in
  another way, and such a diagram is still left as written.

- [#941](https://github.com/mmd-toolkit/mmd-toolkit/pull/941) [`bb5b865`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bb5b865308999951c4eebb883586e7bae46b9389) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a `timeline` title that stands on a later line than `title` and keeps its
  line breaks, and an event text after a comment line, and print one space before
  a comment after a period: `2004   # c` becomes `2004 # c`.

- [#1037](https://github.com/mmd-toolkit/mmd-toolkit/pull/1037) [`6d04737`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6d04737d162b08e205fb7989cd391ad2083922d4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a line of a `flowchart`, `swimlane`, or `agentflow` diagram that holds a
  direction text and that an `accTitle` or `accDescr:` statement starts:
  `accTitle :   t;direction TB` is printed `accTitle: t;direction TB`. Before, the
  whole line was kept as written, because mermaid.js reads it indented as a
  direction, so the whitespace around its `:` stayed as well. Only the indentation
  is kept now, which is what mermaid.js needs.

- [#1044](https://github.com/mmd-toolkit/mmd-toolkit/pull/1044) [`a418891`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a418891b4b16927e062fbd21789854d6243cb550) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a comment line or a directive line between a `gantt` keyword and its
  value, such as between `section` and the name, at the column of the value:
  `%% c` written at the first column above `  S` is now printed above `  S` as
  `  %% c`. Earlier versions kept a `title`, `section`, setting, or task statement
  written over several lines as written, comment lines included, so that joining
  its lines could not change a value, which left a comment line at a column that
  said nothing about its level. Now only those lines move, and the values keep
  their lines and columns.

- [#898](https://github.com/mmd-toolkit/mmd-toolkit/pull/898) [`30b6a3c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/30b6a3c5bfe2265fe27d22f1878a5fccdd85eeca) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the runs of spaces inside the `after` and `until` of a `gantt` task as one
  space: `after   a1` becomes `after a1`. They were printed as written because
  mermaid.js keeps them in the task data, which left uneven spacing that the chart
  does not show. Now they are one space, and ids parted by a tab stay as written.

- [#892](https://github.com/mmd-toolkit/mmd-toolkit/pull/892) [`923af0d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/923af0d7a24291e09142f3d5582363157cb21cbe) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `weekends` and the day names of a `gantt` chart in lower case, in
  `includes`, `excludes`, `weekday`, and `weekend`: `excludes Weekends Tuesday`
  becomes `excludes weekends tuesday`. These words were printed as written because
  they are the author's text, except `monday` and `friday` after `weekday` and
  `weekend`, which left words of one set in different cases. Now all of them are
  in lower case, and every other item stays as written.

- [#891](https://github.com/mmd-toolkit/mmd-toolkit/pull/891) [`790e424`](https://github.com/mmd-toolkit/mmd-toolkit/commit/790e424ad7865c4d4c23b9a474d5e4ca0d333a9f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the value of `todayMarker` of a `gantt` chart without the spaces and tabs
  at its ends: `todayMarker stroke:#0f0` followed by two spaces loses them. The
  whole value was printed as written because `todayMarker off` with spaces after
  it draws the line of today, which also kept spaces that draw nothing after every
  other value. Now only a value such as `off` with spaces after it stays as
  written.

- [#1015](https://github.com/mmd-toolkit/mmd-toolkit/pull/1015) [`02ee1c3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/02ee1c3d25f2c07919d25d30f61a73230943a352) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a `;` that draws nothing in a `flowchart`, `swimlane`, or `agentflow`
  diagram and format its line like any other: `B --> C ; %%{init: {}}%%` is now
  printed `B --> C %%{init: {}}%%`. The formatter kept such a `;` so that
  whitespace before a directive did not become part of the statement and so that
  mermaid.js ignored the same `;`, but it also kept it where the text draws the
  same without it. It now keeps it only where dropping it could change what is
  drawn or printed, such as after a `click` statement.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a `;` between two directives after the `end` of a `flowchart`, `swimlane`,
  or `agentflow` block: `end %%{a}%%; %%{x}%%` becomes `end %%{a}%% %%{x}%%`.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop every `;` of a run that only directives follow, also where a directive
  stands before the run, on a `flowchart`, `swimlane`, or `agentflow` line that
  holds a style text: `A[style:#x] %%{a}%%;; %%{x}%%` becomes
  `A[style:#x] %%{a}%% %%{x}%%`.

- [#1094](https://github.com/mmd-toolkit/mmd-toolkit/pull/1094) [`d0ba348`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d0ba34866c971aa8627d3696720a8d1b492fc17f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the header and the comments at column one, and blank lines without spaces,
  where the text before the header holds a form that mermaid.js does not read as a
  directive: a line `   cynefin-beta` after `%%{%%{wrap}%%wrap}%%` is now printed
  `cynefin-beta`.

- [#1094](https://github.com/mmd-toolkit/mmd-toolkit/pull/1094) [`d0ba348`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d0ba34866c971aa8627d3696720a8d1b492fc17f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a form that mermaid.js does not read as a directive where
  it stands beside the arrow or the colon of a `cynefin` transition:
  `confusion%%{!x}%% : "x"` is now printed `confusion %%{!x}%% : "x"`.

- [#1094](https://github.com/mmd-toolkit/mmd-toolkit/pull/1094) [`d0ba348`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d0ba34866c971aa8627d3696720a8d1b492fc17f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements beside a form that mermaid.js does not read as a directive,
  such as `%%{!x}%%`, on lines of their own, as beside a directive, in
  `architecture`, `cynefin`, `eventmodeling`, `info`, `packet`, `radar`,
  `railroad`, and `wardley` diagrams: `cynefin-beta %%{!x}%% complex "a"` is now
  printed on four lines. Earlier versions kept such a line together, since the
  form takes the line break after it, but the statements then stayed crowded on a
  line that a directive in the same place splits. The broken lines draw the same,
  and a line that starts with such a form or holds a `;` still stays together.

- [#1092](https://github.com/mmd-toolkit/mmd-toolkit/pull/1092) [`a4d5630`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a4d5630a9d6f8b3269087a90fdffaa635aa10cdd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the comment lines that follow a comment in C4, also with empty lines
  among them: a `%% d` under `Person(a, "A") %% c` is indented with the block
  instead of staying as written.

- [#977](https://github.com/mmd-toolkit/mmd-toolkit/pull/977) [`e46a1de`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e46a1de7c0bebe3de24adfb1d0d403be07a57ee7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a data block that holds a comment line at the first column: the `%% note`
  line in `A@{ ... }` of a `flowchart`, a `kanban` board, or a participant of a
  `sequence` diagram now stands with the line after it.

- [#956](https://github.com/mmd-toolkit/mmd-toolkit/pull/956) [`d240201`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d240201e11c044a867fa603ea908bda7b5984017) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent an `erDiagram` line that stays one line, since it holds a `;` or a `%%`,
  where another statement stands before an `accTitle` or `accDescr`:
  `%%{init: {}}%% A accTitle:` above `direction LR` gets the indentation of its
  block. 0.9.0 began to keep the written indentation of such a line, since an
  indented `accTitle` can turn its text into a direction statement, which left
  these lines indented as they happened to be written. Now only a line that starts
  with `accTitle` or `accDescr` keeps its indentation.

- [#939](https://github.com/mmd-toolkit/mmd-toolkit/pull/939) [`6b28c31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6b28c31904d5f112b2617e3972951b4a9e041e92) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the lines of a `journey` title that starts on a later line and keeps its
  line breaks, and tidy the spaces in it: `title`, a comment line `%% c`, and
  `T   U` on lines of their own are now printed with `%% c` and `T U` one level
  deeper than `title`. These lines used to be printed as written because
  mermaid.js reads the spaces before the title as part of it, which left them at
  the left edge among indented lines. They are now indented, which draws the same,
  and a title that `white-space` in a style reaches still stays as written.

- [#1039](https://github.com/mmd-toolkit/mmd-toolkit/pull/1039) [`61cb653`](https://github.com/mmd-toolkit/mmd-toolkit/commit/61cb65305f35f5e79dcd30fe6559e31b66b43094) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the later lines of a statement that stays as written because of a `;`:
  `r="first" ; content; protected` followed by `"last";` in a `railroad-abnf-beta`
  diagram now prints `"last";` one level deeper than the rule and drops the spaces
  at the ends of earlier lines. Earlier versions kept the columns of such lines
  with the rest of the statement, so that formatting could not change which `;`
  mermaid.js ignores, which left them uneven. Now they are indented, since the
  indentation has no part in that, while lines inside a string keep their columns.

- [#1006](https://github.com/mmd-toolkit/mmd-toolkit/pull/1006) [`8162345`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8162345412a328119ee8c4b61ed79a1bc5802604) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a line that continues a statement after a hidden form, in `pie`,
  `packet`, and `railroad` diagrams, one level deeper than the statement: the line
  `        : 1` after `"a" %%{!h}%%` becomes `    : 1`.

- [#933](https://github.com/mmd-toolkit/mmd-toolkit/pull/933) [`4df8dbf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4df8dbfc700934175077f52abb082f1a859453fe) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent `mindmap` nodes that have no node below them, and whose siblings have
  none either, one level under their parent: a child written six characters deeper
  than its parent is printed two deeper. The earlier rule kept every written width
  because another width can change the thickness of a line, so these nodes stayed
  unevenly indented. The new rule moves only the nodes that set no thickness and
  keeps the width of every other step.

- [#915](https://github.com/mmd-toolkit/mmd-toolkit/pull/915) [`942d072`](https://github.com/mmd-toolkit/mmd-toolkit/commit/942d0727955296f7984314d97b3588cf2c70b503) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `@{ ... }` block also where spaces follow its `@{`, where it touches an
  empty `@{}`, where a line of its values holds a directive, and where a
  `sequenceDiagram` block is indented with tabs: a `label: x` written at the first
  column under `A@{ ` is now indented one level inside its statement. Since 0.5.0,
  such blocks were left as written so that moving their lines could not change
  what mermaid.js reads, although it reads these the same, so they stood out of
  line with the statements around them. A block that moving would change, such as
  one with a directive written over several lines, is still left as written.

- [#982](https://github.com/mmd-toolkit/mmd-toolkit/pull/982) [`1d504fd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1d504fdbcbb2371cec1c21c47eb3993c89f36586) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the comment lines and the text of a `title` whose text follows them one
  level deeper than `title`, as an `accTitle:` value is, in `gantt`, `sequence`,
  `venn`, and `c4` diagrams: under `title`, the lines `%% c` and `T` written at
  the first column are now indented by four spaces. These lines were left as
  written so that the comment stayed on a line of its own, which also left them at
  whatever column they were typed in, out of line with the rest of the diagram.
  They are now indented like other continued lines and still stand on their own
  lines, except where `white-space` is declared for the title, which draws the
  indentation and keeps them as written.

- [#956](https://github.com/mmd-toolkit/mmd-toolkit/pull/956) [`d240201`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d240201e11c044a867fa603ea908bda7b5984017) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the lines of a run of empty pairs of backquotes in the block of an
  `erDiagram` entity as the attributes are, drop the spaces and tabs at the end of
  those lines, and print empty lines that follow one another as one. Earlier
  versions printed such a run as written, since mermaid.js does not read it, which
  left its lines at other columns than the attributes. Now only the blanks inside
  a directive of the run and after a bare `%%` stay as written.

- [#902](https://github.com/mmd-toolkit/mmd-toolkit/pull/902) [`aa195cd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/aa195cd145b83f3003da3dad3fa54ce0e0918806) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the arguments of a `click` call written over several lines: `call f(1,`,
  a line break, and `2)` becomes `call f(1, 2)`, and a comment line between two
  arguments is indented. Since 0.6.0 such arguments were kept as written so as not
  to change what mermaid.js reads, but one call could then be printed in many
  forms. mermaid.js trims each argument, so the function gets the same ones, and a
  line break inside an argument still stays.

- [#897](https://github.com/mmd-toolkit/mmd-toolkit/pull/897) [`3888ce9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3888ce958993e03fa61e44e2b5d18161afeb51e4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `flowchart`, `swimlane`, or `agentflow` statement written over several
  lines on one line: `A -->`, a line break, and `B` becomes `A --> B`. Earlier
  versions kept its line breaks so as not to change how mermaid.js reads it, but
  one statement could then be printed in many forms. Now a line break stays only
  where one line would be read otherwise, such as beside a comment.

- [#925](https://github.com/mmd-toolkit/mmd-toolkit/pull/925) [`18732b0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/18732b019441aabcce0ecc57a540b5a55910f0e3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `kanban` icon that runs over lines on one line: `::icon(fa`, a line
  break, and `fa-star)` is now `::icon(fa fa-star)`. Earlier versions kept every
  line of such an icon since a value can depend on its line breaks, which left an
  icon broken where no line break changes the board. A label over lines still
  stays as written.

- [#933](https://github.com/mmd-toolkit/mmd-toolkit/pull/933) [`4df8dbf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4df8dbfc700934175077f52abb082f1a859453fe) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `mindmap` icon that runs over lines on one line: `::icon(x`, a line
  break, and `y)` is now `::icon(x y)`. Earlier versions kept every line of such
  an icon as written, as they keep the lines of a text, which left an icon broken
  where the line break draws as a space. A text over lines still stays as written.

- [#901](https://github.com/mmd-toolkit/mmd-toolkit/pull/901) [`6c19d1b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6c19d1b6b5cf452fe1c52054d419d7150919660f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive that ends a `journey` task name with one space before it and
  the colon touching it: `B%%{init: {}}%% : 3` becomes `B %%{init: {}}%%: 3`.
  0.9.0 and 0.11.0 left such a task as written because they set no spacing around
  a directive there, which kept spaces before the colon that the diagram does not
  show. A directive now has one form there, and a task named `title` or `section`
  still stays as written, so that it remains a task.

- [#887](https://github.com/mmd-toolkit/mmd-toolkit/pull/887) [`171b74f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/171b74fa680608314ffdcaed907fa96000b640e8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the score of a `journey` task in its shortest form: `A: 05` becomes
  `A: 5`, and `B: 3.50` becomes `B: 3.5`. The score was printed as written, which
  left one number looking different from task to task. It is now printed as the
  numbers of other diagrams are, and a score such as `0x10` still stays as
  written.

- [#979](https://github.com/mmd-toolkit/mmd-toolkit/pull/979) [`162a4ee`](https://github.com/mmd-toolkit/mmd-toolkit/commit/162a4ee75d36c13d9784ea1adf9b764827cdbce3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the spaces at the end of a `kanban` line that holds a directive and ends
  with a data block or a comment: `A[x]%%{x}%%@{a: 1}` followed by two spaces
  loses them.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces and tabs at the end of a `kanban` line that has a directive in
  or before its shape, icon, or class name: `A(%%{d}%%x)  ` becomes `A(%%{d}%%x)`.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out U+2028 and U+2029 before the `{`, the `<<`, or the generic `~` that
  follows a name in a `classDiagram`: `class A`, U+2028, and `~T~` is now printed
  `class A~T~`.

- [#934](https://github.com/mmd-toolkit/mmd-toolkit/pull/934) [`2781a3d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2781a3d7a70bdd810fc4675e574f16d11539089d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the comma after the last property of a one-line `@{ ... }` in a
  `usecase` diagram: `@{ icon: 'x', }` becomes `@{ icon: "x" }`. Earlier versions
  kept it as a written separator, although Prettier writes no such comma in an
  object on one line. Only a one-line block loses it, and a block written on
  several lines keeps its commas.

- [#925](https://github.com/mmd-toolkit/mmd-toolkit/pull/925) [`18732b0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/18732b019441aabcce0ecc57a540b5a55910f0e3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the closer of a `kanban` shape as the one that matches its opener: `S[x)`
  is now printed `S[x]`. Earlier versions kept both as written, since mermaid.js
  does not ask them to match, which left a shape that reads as a typing mistake.
  The board is drawn the same, and a closer after `(-` that follows a text without
  quotes, as in `D(-x)`, stays.

- [#1034](https://github.com/mmd-toolkit/mmd-toolkit/pull/1034) [`1560ec9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1560ec91ba582de403ae5857bc9c682aef5a8a2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `;` that mermaid.js ignores and that stays between the text of a
  `mindmap` node and its shape touching the text: `style:#a;b ;[x]` is now printed
  `style:#a;b;[x]`. 0.10.0 began to keep such a `;` again, together with the
  whitespace before it, since removing the `;` can change what mermaid.js reads,
  which left a space in the middle of the node. The `;` still stays, and only the
  whitespace, which does not show in the drawing, is removed.

- [#1089](https://github.com/mmd-toolkit/mmd-toolkit/pull/1089) [`8e36998`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8e36998542ad659244cf81331a4c07a2e8d083f9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print each whitespace character after a directive that starts a `mindmap` line
  as indentation, a space or a tab with `useTabs`: `%%{x}%%`, a no-break space,
  and `A` become `%%{x}%% A`.

- [#1011](https://github.com/mmd-toolkit/mmd-toolkit/pull/1011) [`9d344ba`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9d344baf9d6e22cb9568f783b1f6474941e82f60) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the root of an `ishikawa` diagram below the header also where a directive
  touches it: `ishikawa %%{init: {}}%%R` is printed with `%%{init: {}}%%R` on the
  next line. Earlier versions kept the header line whole so that the directive
  stayed touching the root, which left the root beside the header, hard to tell
  from it. The directive still touches the root, which it now moves with, and both
  stay on the header line where the written indentation is kept.

- [#951](https://github.com/mmd-toolkit/mmd-toolkit/pull/951) [`cabbb4c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cabbb4cf0cb4b4837e66267263c5e5ebd39508fb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after the `:` of a sequence message, note, or link statement
  with an empty text: `A->>B:%%{init: {}}%%` followed by spaces becomes
  `A ->> B: %%{init: {}}%%`. 0.9.0 began to keep the whitespace character written
  there, because mermaid.js 10.9.8 rejects a `:` with nothing after it, so a tab
  stayed a tab and some lines with a directive were left unformatted. A space now
  gives that character, except where a no-break space ends the diagram.

- [#934](https://github.com/mmd-toolkit/mmd-toolkit/pull/934) [`2781a3d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2781a3d7a70bdd810fc4675e574f16d11539089d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a one-line JSON table of a `usecase` diagram with one space inside each
  brace: `json A @{"a":1}` becomes `json A @{ "a":1 }`. Earlier versions left the
  inside of the braces as written because they belong to the JSON, but Prettier
  prints a JSON object on one line with these spaces, and they change nothing that
  is drawn. Only the space beside each outer brace changes, and the rest of the
  JSON, such as `"a":1`, stays as written.

- [#964](https://github.com/mmd-toolkit/mmd-toolkit/pull/964) [`f6f6f82`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f6f6f82fa20348aef1071302f4f3adecc4d04fd0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `agentflow` link label between two arrows also where directives
  separate it from the arrow: `A -->%%{x}%%|text| B` becomes
  `A -- %%{x}%% text --> B`.

- [#926](https://github.com/mmd-toolkit/mmd-toolkit/pull/926) [`e115470`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e115470ed8302ea5f633b54a2633ac4e0c3e18c1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a single-quoted string that holds a backslash between double quotes, as
  other strings are: `'a\n': 1` in a `pie` chart becomes `"a\n": 1`. 0.6.0 began
  to keep such a string as written on the assumption that it would need an escape,
  but mermaid.js reads a backslash the same between either quote mark. A string
  that would need an escape, such as one with a double quote, still stays as
  written.

- [#969](https://github.com/mmd-toolkit/mmd-toolkit/pull/969) [`cdb2344`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cdb2344604d0730b820e55fc89e1c0d9d086dd03) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `stroke:` value of spaces and tabs only in a `linkStyle` as one space:
  `linkStyle 0 stroke:    ,fill:none` becomes `linkStyle 0 stroke: ,fill: none`.
  0.6.0 began to keep such a value as written, since without it mermaid.js colors
  the arrowheads from the text that follows; but every length of it draws the
  same, so equal statements came out differently. One space stays, so no arrowhead
  takes a color that it did not have.

- [#945](https://github.com/mmd-toolkit/mmd-toolkit/pull/945) [`0d494c2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0d494c2983069a3725cb4b74570f21a83db5556b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a comment that follows a U+2028 or U+2029 on a `title`, `accTitle:`, or
  `accDescr:` line on a line of its own in more cases, for example in a `pie`
  chart: `title T;`, U+2028, and `%% c` on one line become the two lines
  `title T;` and `%% c`. The character used to be kept because a space in its
  place would make the comment part of the title, which left an invisible
  character in your file. A line break draws the same, and the character still
  stays where the next line holds text of the title.

- [#994](https://github.com/mmd-toolkit/mmd-toolkit/pull/994) [`e6df8fc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e6df8fc719ee5f5983e012fd8c461a217effb503) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the values `BT` and `RL` of a `direction` statement of a requirement or a
  state diagram, and `TB` of a requirement diagram, in upper case: `direction bt`
  becomes `direction BT`. `prettier-plugin-mmd@0.6.0` began to print keywords in
  the case of the documentation but left these as written, since the examples were
  counted for each diagram type on its own, so one diagram could hold `LR` beside
  `bt`. The examples of all diagram types are now counted together, and a value
  whose case changes the figure, such as `bt` in a class diagram, still stays.

- [#934](https://github.com/mmd-toolkit/mmd-toolkit/pull/934) [`2781a3d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2781a3d7a70bdd810fc4675e574f16d11539089d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive between the `@` and the `{` of a JSON table in a `usecase`
  diagram touching both: `json A @ %%{x}%% {"a":1}` becomes
  `json A @%%{x}%%{ "a":1 }`. Earlier versions left the spaces there as written,
  although they are not drawn. Only the whitespace beside the directive goes, and
  the directive itself stays as written.

- [#934](https://github.com/mmd-toolkit/mmd-toolkit/pull/934) [`2781a3d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2781a3d7a70bdd810fc4675e574f16d11539089d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive at an end of a `usecase` stereotype touching both sides of it:
  `<< %%{x}%% s>>` becomes `<<%%{x}%%s>>`. Earlier versions kept a written space
  there, although Mermaid drops it with the rest of the padding.

- [#926](https://github.com/mmd-toolkit/mmd-toolkit/pull/926) [`e115470`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e115470ed8302ea5f633b54a2633ac4e0c3e18c1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the line that opens a hidden `---` block without spaces and tabs at its
  end: `---` followed by spaces becomes `---`. Earlier versions printed the whole
  block as written because mermaid.js does not read it as YAML. Those spaces and
  tabs change nothing that it reads, so they are now left out, while the rest of
  the block still stays as written.

- [#910](https://github.com/mmd-toolkit/mmd-toolkit/pull/910) [`3629090`](https://github.com/mmd-toolkit/mmd-toolkit/commit/362909067aac2630774a09be874dd6a4c17a50ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a line break where a U+2028 or U+2029 ends a comment in an `ishikawa`
  diagram, unless a comment line follows it: `%%{}%%`, U+2028, `B` is printed on
  two lines. Earlier versions kept the character because mermaid.js counts it in
  the indentation of the next node, which left an invisible character in the text.
  The printed indentation now stands for that character, and it stays only before
  a comment line, where a line break would change the indentation.

- [#939](https://github.com/mmd-toolkit/mmd-toolkit/pull/939) [`6b28c31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6b28c31904d5f112b2617e3972951b4a9e041e92) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the data of a `journey` task that holds only whitespace, with a no-break
  space or another character that is no space or tab among it, as one space: `A:`
  followed by a no-break space is printed `A: `. The first character used to be
  kept as written because mermaid.js reads it, which left a character that looks
  like a space but is not one in your file. One space is now printed, which draws
  the same, and data of spaces and tabs still keeps its first one, as in `A:`
  followed by a tab.

- [#994](https://github.com/mmd-toolkit/mmd-toolkit/pull/994) [`e6df8fc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e6df8fc719ee5f5983e012fd8c461a217effb503) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `left` of a note in a sequence diagram in lower case: `Note LEFT of A`
  becomes `Note left of A`. `prettier-plugin-mmd@0.6.0` began to print keywords in
  the case of the documentation but left this one as written, since the examples
  of sequence diagrams do not write it, so it stayed in capitals beside `right`.
  The examples of all diagram types are now counted together, and a word whose
  case changes the figure, such as `LEFT` in a state diagram note, still stays.

- [#950](https://github.com/mmd-toolkit/mmd-toolkit/pull/950) [`5b9dccf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5b9dccfc9ff9239f4b81c6871c12c3d1ce5b3189) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `msg:` before a `gitGraph` commit message written as a bare string:
  `commit "fix login"` is printed `commit msg: "fix login"`. Earlier versions kept
  the bare string as the author's way of writing it, so one message stood in two
  forms, and a bare string beside `id:` could look like an id or a tag. Now the
  keyword says what it is, and a line keeps its bare strings where adding `msg:`
  would change which `;` Mermaid ignores.

- [#950](https://github.com/mmd-toolkit/mmd-toolkit/pull/950) [`5b9dccf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5b9dccfc9ff9239f4b81c6871c12c3d1ce5b3189) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between the colon of a `gitGraph` option and a yaml block or
  directive that Mermaid does not read: `commit id:%%{!}%%` is printed
  `commit id: %%{!}%%`. Earlier versions kept the two touching, since Mermaid
  reads nothing in such a block, so the same colon had a space before a value and
  none before a block. Now it takes the space of a value, and the block stays as
  written.

- [#926](https://github.com/mmd-toolkit/mmd-toolkit/pull/926) [`e115470`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e115470ed8302ea5f633b54a2633ac4e0c3e18c1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `showData` on the header line of a `pie` chart when a directive ends that
  line: `pie %%{}%%` with `showData` on the next line becomes
  `pie %%{}%% showData`. Earlier versions kept the line break because a form that
  mermaid.js does not read takes the line break after it. `showData` needs none,
  so the line is now joined as after other directives, while the line break after
  a hidden `---` block stays.

- [#926](https://github.com/mmd-toolkit/mmd-toolkit/pull/926) [`e115470`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e115470ed8302ea5f633b54a2633ac4e0c3e18c1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `}` of a `wardley` pipeline that follows a hidden `---` block on a
  line of its own also where two directives follow the `}`:
  `---  } %%{!one}%% %%{!two}%%` becomes `---` and `} %%{!one}%% %%{!two}%%` on
  two lines, as it does without the directives.

- [#895](https://github.com/mmd-toolkit/mmd-toolkit/pull/895) [`5f9f2db`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5f9f2db26617209df612b217acb2e9563a5683b2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces beside a U+2028 or U+2029 inside a text of a
  `quadrantChart` as one space: `a`, two spaces, U+2028, `b` becomes `a`, one
  space, U+2028, `b`. 0.6.0 kept every text with such a character as written,
  because mermaid.js reads some lines by where it stands, which left runs that the
  drawing does not show. The character itself still stays.

- [#949](https://github.com/mmd-toolkit/mmd-toolkit/pull/949) [`ebe4a77`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ebe4a77c17d5dd2cd6665d6873f20a2411997001) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive beside the colon of a `quadrantChart` style like any other
  directive between two parts: `radius %%{wrap}%%:  10` becomes
  `radius%%{wrap}%%: 10`. 0.3.0 began to format this colon, but left a style with
  a directive as written, since it formatted only spaces and tabs beside the
  colon, so such a style kept spaces that others lost. Now it is formatted too.

- [#949](https://github.com/mmd-toolkit/mmd-toolkit/pull/949) [`ebe4a77`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ebe4a77c17d5dd2cd6665d6873f20a2411997001) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print more `quadrantChart` texts without quotes, those with digits, `_`, or `-`
  such as `"a1b"`: `"a1b": [0.3, 0.6]` becomes `a1b: [0.3, 0.6]`. 0.8.0 began to
  remove quotes but kept them for a digit inside a word, as Mermaid reads what
  follows as a new word, so texts that draw the same stood with and without
  quotes. Now they go wherever Mermaid reads the same text without them, and a
  text such as `"my-title"` keeps them.

- [#895](https://github.com/mmd-toolkit/mmd-toolkit/pull/895) [`5f9f2db`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5f9f2db26617209df612b217acb2e9563a5683b2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out U+2028, U+2029, U+00A0, U+3000, and U+FEFF at the ends of a text or a
  name in a `quadrantChart`: `quadrant-1 A` followed by U+2028 becomes
  `quadrant-1 A`. Earlier versions kept them because they are letters of a word
  there, which left characters that the drawing does not show. They are still kept
  where leaving them out would change the drawing, such as before the arrow of an
  axis that has no second text.

- [#929](https://github.com/mmd-toolkit/mmd-toolkit/pull/929) [`7923ea6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7923ea638df5345c7694b12319df4fa0ca845c44) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the value of a `sankey` link without quotes also where it holds a
  character such as `&` or `+`, and with runs of spaces as one space: `a,b,"+1"`
  becomes `a,b,1`. Earlier versions kept these as written because only plain texts
  and names had been compared, although mermaid.js draws them the same.

- [#885](https://github.com/mmd-toolkit/mmd-toolkit/pull/885) [`392aa31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/392aa31001732b737434459cc63fed4dfcf9cc85) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a line or paragraph separator (U+2028, U+2029) before or after the value
  of a `direction` line, or in the body of a class `namespace`, as other
  whitespace is printed there: `direction`, U+2028, and `rl` becomes
  `direction rl`. 0.11.0 kept it on every line that holds a `direction` line, so
  that a space would not make the text before it part of that line, which left an
  invisible character where a space reads the same. The separator still stays
  where `direction` stands after it, as in `class A`, U+2028, and `direction LR`.

- [#905](https://github.com/mmd-toolkit/mmd-toolkit/pull/905) [`a5df6e1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a5df6e110d2dac77865cf94718551fe29b50b3d1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a line or paragraph separator (U+2028, U+2029) before the `{` of a
  `requirement` or `element` body as a space: `requirement r`, U+2028, and `{`
  becomes `requirement r {`. 0.11.0 kept it before every `{`, because a space
  before the `{` of an `accDescr` block can change the drawing, which left an
  invisible character before a body where a space reads the same. It is still kept
  before such a block, as in `accDescr`, U+2028, and `{ direction RL }`.

- [#1038](https://github.com/mmd-toolkit/mmd-toolkit/pull/1038) [`0c125ef`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0c125efd00f92005aaf9b8643657b95e14aec316) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print U+2028 and U+2029 as spaces also on a line where mermaid.js ignores a `;`:
  in a sequence diagram, `A->>B`, U+2028, and `: style x:#f00;` is now printed
  `A ->> B: style x:#f00;`. Earlier versions kept the character on every such line
  so that formatting could not change which `;` is ignored, which left an
  invisible character in your file even where a space changes nothing. Now it
  stays only where a space would change which `;` is ignored, or would let a
  `direction` line be read.

- [#908](https://github.com/mmd-toolkit/mmd-toolkit/pull/908) [`cad422e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cad422ed6a9737deed30b8aad0732f2f9f62d62a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out U+2028 and U+2029 beside the commas of the styles of a `classDef`
  statement in a `block` diagram: `classDef c fill:red,`, U+2029, `stroke:blue`
  becomes `classDef c fill: red, stroke: blue`. Since 0.6.0, which began to space
  the styles, such styles were kept as written, because a space in place of such a
  character inside a style can change the drawing, which left invisible characters
  beside commas, where mermaid.js drops them. They are now left out there and are
  still kept inside a style, as in `fill:`, U+2029, `red`.

- [#926](https://github.com/mmd-toolkit/mmd-toolkit/pull/926) [`e115470`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e115470ed8302ea5f633b54a2633ac4e0c3e18c1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the spaces and tabs between a hidden `---` block or a form such as
  `%%{!x}%%` and a statement or comment after it on its line as one space:
  `---   "A": 1` in a `pie` chart becomes `--- "A": 1`. Earlier versions kept them
  as written because such a form takes the line break that follows it, so spaces
  before a line break can decide whether a statement ends. A statement or comment
  on the same line leaves no such line break, so they are now one space, while
  spaces before a line break that a statement needs still stay.

- [#893](https://github.com/mmd-toolkit/mmd-toolkit/pull/893) [`bf34111`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf34111c335fd05d7a22725b191f46dca7ada69c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a state diagram `accDescr { ... }` block that has a U+2028 or U+2029
  before its `{` or in its text: `accDescr`, U+2028, `{a}` becomes `accDescr: a`.
  Earlier versions kept such lines as written because mermaid.js can read a line
  differently with a space there, which left invisible characters that draw the
  same without them.

- [#909](https://github.com/mmd-toolkit/mmd-toolkit/pull/909) [`8bf1c2b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8bf1c2b30f9321c23b6d35a43bd9700e22a7d2be) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `%%` comment that follows U+2028 or U+2029 on a `#` comment line of a
  `state` diagram on a line of its own where that cannot change what mermaid.js
  reads: `# c`, U+2028, `%% c`, with `# d` on the next line, becomes three lines.
  Earlier releases kept these lines as written so that no statement could leave
  the `#` comment, but that left an invisible character where no statement
  follows. They are now printed apart unless mermaid.js could read what follows
  another way, such as a statement on the next line.

- [#935](https://github.com/mmd-toolkit/mmd-toolkit/pull/935) [`3d6b480`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3d6b480cbe09e453f2837be766497bfb2017630e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a statement that follows a description block on a line of its own also
  where the line holds `;`, except in `flowchart` and `agentflow` diagrams:
  `accDescr {d} Person(a,"x;")` becomes `accDescr: d` and `Person(a, "x;")`.
  Formatting kept such statements on one line, since a line break can change which
  `;` mermaid.js ignores, so the description block and the statement after it
  stayed crowded on one line. Now a `;` that mermaid.js ignores is left out where
  a new line would read it (`accDescr { style:#x } A;B: 5` becomes
  `accDescr: style:#x` and `AB: 5`), and the line stays whole where the new lines
  would not be read the same, as in `accDescr {style:#x} title a %;%{wrap}%% b`.

- [#949](https://github.com/mmd-toolkit/mmd-toolkit/pull/949) [`ebe4a77`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ebe4a77c17d5dd2cd6665d6873f20a2411997001) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the first statement of a `quadrantChart` below the header also where its
  line holds a `;` that Mermaid reads: `quadrantChart x-axis style; title a:#b;c`
  is printed as `quadrantChart` and `x-axis style; title a:#b;c` on the next line.
  Earlier versions kept it beside the header, since moving a statement can change
  which `;` Mermaid ignores, so such a chart looked unlike others. Moving it off
  the header word changes nothing, so it moves now, and stays only where a `;`
  stands between the two.

- [#889](https://github.com/mmd-toolkit/mmd-toolkit/pull/889) [`d304c30`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d304c304022c89d09797775a3ec5414967ee7f84) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements of an `architecture`, `cynefin`, `eventmodeling`,
  `gitGraph`, `info`, `packet`, `pie`, `radar`, `railroad`, or `wardley` line that
  holds `;` on lines of their own, also on the line of the header and where only a
  comment on the line holds the `;`: `radar-beta axis a["x;"] curve c {1}` is
  printed as three lines. Such a line stayed whole because a line break can change
  which `;` mermaid.js ignores, which made every line with a `;` hard to read. A
  line now stays whole where the break would change that, such as
  `complex "style:""#x;"`.

- [#934](https://github.com/mmd-toolkit/mmd-toolkit/pull/934) [`2781a3d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2781a3d7a70bdd810fc4675e574f16d11539089d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `direction TD` in a `usecase` diagram as `direction TB`. Earlier versions
  kept `TD`, although the examples in the documentation of Mermaid write `TB`
  there and the two are drawn the same. Only that spelling changes, and another
  direction, such as `BT`, stays as written.

- [#928](https://github.com/mmd-toolkit/mmd-toolkit/pull/928) [`facc829`](https://github.com/mmd-toolkit/mmd-toolkit/commit/facc829cdb9edab28c3303eb2656a48f0c9cccc3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces next to the brackets of a Venn label that holds a comment or a
  directive: `set A[ %%{x}%% T ]` becomes `set A[%%{x}%% T]`. Earlier versions
  left them as written, although the diagram does not draw them.

- [#928](https://github.com/mmd-toolkit/mmd-toolkit/pull/928) [`facc829`](https://github.com/mmd-toolkit/mmd-toolkit/commit/facc829cdb9edab28c3303eb2656a48f0c9cccc3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print runs of spaces and tabs in the label of a Venn `text` statement as one
  space: `text A t[c   d]` becomes `text A t["c d"]`. Earlier versions left them
  as written, although the diagram does not draw them.

- [#928](https://github.com/mmd-toolkit/mmd-toolkit/pull/928) [`facc829`](https://github.com/mmd-toolkit/mmd-toolkit/commit/facc829cdb9edab28c3303eb2656a48f0c9cccc3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a Venn `text` name that is a number without quotes where it has no label:
  `text "007"` becomes `text 007`. Earlier versions left every number name as
  written.

- [#928](https://github.com/mmd-toolkit/mmd-toolkit/pull/928) [`facc829`](https://github.com/mmd-toolkit/mmd-toolkit/commit/facc829cdb9edab28c3303eb2656a48f0c9cccc3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Quote a Venn label that holds a `%%` that starts no comment or directive, as
  other labels are: `set B[x%%y]` becomes `set B["x%%y"]`. Earlier versions
  treated every `%%` as the start of a comment.

- [#1082](https://github.com/mmd-toolkit/mmd-toolkit/pull/1082) [`298dc7b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/298dc7bcf323970ef6b5228f8e7e421c94b1a495) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the `;` that mermaid.js ignores at the end of a line of a `class`, `state`,
  `packet`, or `radar` diagram: `mystyle --> B :#z;` of a `class` diagram is
  printed `mystyle --> B : #z`. Such a `;` was kept so that no change on the line
  could make mermaid.js ignore another one, which left a mark that does nothing
  and an uneven `:` beside it. It now goes where the line is read the same without
  it, and stays elsewhere, such as before a comment.

- [#1003](https://github.com/mmd-toolkit/mmd-toolkit/pull/1003) [`6c09c04`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6c09c0471afa8d243cf15f3a4c7ad58b1d3a89e5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a string that holds a `&` between `"`: `terminal('a&b')` becomes
  `terminal("a&b")`. 0.6.0 began to print strings between `"` but kept one with a
  `&` as written, since mermaid.js can read a `&` a second way, as in an entity,
  so one diagram held both quotes. mermaid.js reads the two quotes the same, so
  only the quote changes, and a string with a `#` or a `<` still stays.

- [#914](https://github.com/mmd-toolkit/mmd-toolkit/pull/914) [`bb42994`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bb42994b496eff600b41373b165d1391a465f52f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Join the line breaks of a `radar` curve that has comments or directives: `4,`,
  `5,`, `%% c`, and `6` on lines of their own are printed `4, 5,`, `%% c`, and
  `6`. 0.3.0 began to keep every line break of such a curve, so that a comment
  would not leave it partly joined, which also kept on separate lines the entries
  that no comment stands beside. The breaks that a comment or a directive needs
  still stay, and the rest of the curve reads like a curve without them.

- [#921](https://github.com/mmd-toolkit/mmd-toolkit/pull/921) [`537e368`](https://github.com/mmd-toolkit/mmd-toolkit/commit/537e3683e351a7032669197015905e3ed5d3872d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the colon of a `radar` or `cynefin` header before a `%%{` that is not
  closed where a comment comes next: `radar-beta:%%{x y` followed by the line
  `%% c` is printed `radar-beta%%{x y`. Earlier versions kept the colon wherever
  anything followed such a `%%{`, since a statement would otherwise join the
  header, so this header had a colon that changes nothing. A comment does not join
  the header, and the colon still stays before a statement, such as `axis North`.

- [#921](https://github.com/mmd-toolkit/mmd-toolkit/pull/921) [`537e368`](https://github.com/mmd-toolkit/mmd-toolkit/commit/537e3683e351a7032669197015905e3ed5d3872d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the colon of a `radar` header that a `;` touches: `radar-beta:;` after
  `%%{%%{wrap}%%init: {"label":"style:#keep"}}%%` is printed `radar-beta;`.
  Earlier versions kept it, since some headers are not read without the colon
  there, so this header had a colon that others are printed without. mermaid.js
  reads a `radar` header before a `;` the same without it, and the colon of a
  `cynefin` header still stays.

- [#953](https://github.com/mmd-toolkit/mmd-toolkit/pull/953) [`ba8e191`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ba8e191e0dca4d74a7212c598ccba8d52352a18a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a named entry of a `radar` curve with its colon: `curve c{ North 4 }`
  becomes `curve c { North: 4 }`. The first release kept an entry without a colon
  as written, because Mermaid reads `accTitle:` as the start of a title, but that
  left two forms of one entry, also within one curve. Now every name takes the
  colon of the Mermaid examples, and only the axes named `accTitle` and `accDescr`
  keep an entry without it.

- [#921](https://github.com/mmd-toolkit/mmd-toolkit/pull/921) [`537e368`](https://github.com/mmd-toolkit/mmd-toolkit/commit/537e3683e351a7032669197015905e3ed5d3872d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before the `{` that opens the values of a `radar` curve:
  `curve c{1, 2}` becomes `curve c {1, 2}`. Earlier versions printed the brace
  against the name, as if it opened a title; it opens a list of values, which the
  space now shows, while the `[` of a title still touches the name.

- [#1003](https://github.com/mmd-toolkit/mmd-toolkit/pull/1003) [`6c09c04`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6c09c0471afa8d243cf15f3a4c7ad58b1d3a89e5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `)` of a `railroad` call on its own line after comments or directives
  on the lines before it: a last argument followed by the line `/* c */)` now
  gives `/* c */` and `)` on two lines. This also fixes an error on the second
  formatting of a call whose `)` follows `%%{!:}%%`.

- [#944](https://github.com/mmd-toolkit/mmd-toolkit/pull/944) [`b9c76f1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b9c76f18bbc0aa7b6f68072091f7a59048dc38d7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `railroad` EBNF sequence without commas: `r = "a", "b";` becomes
  `r = "a" "b";`. The first release kept each comma as written, which left two
  forms of one sequence, also within one rule; now the form of the mermaid.js
  examples is printed, and a comma with a comment or a directive beside it stays.

- [#944](https://github.com/mmd-toolkit/mmd-toolkit/pull/944) [`b9c76f1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b9c76f18bbc0aa7b6f68072091f7a59048dc38d7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the two EBNF notations of `railroad` in one form: `x?` becomes `[x]`, and
  `{x}` becomes `x*`. The first release kept the written notation, which left two
  forms of one rule; now the form of the mermaid.js examples is printed, and a
  mark with a comment or a directive between it and what it marks stays.

- [#944](https://github.com/mmd-toolkit/mmd-toolkit/pull/944) [`b9c76f1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b9c76f18bbc0aa7b6f68072091f7a59048dc38d7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `railroad` group around one term, and a `sequence` or `choice` of one
  argument, as the term: `r = ("a");` becomes `r = "a";`. The first release kept
  them to keep the structure as written, but they read as a term that something
  was meant to be added to and draw nothing more; parentheses around two or more
  terms stay.

- [#944](https://github.com/mmd-toolkit/mmd-toolkit/pull/944) [`b9c76f1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b9c76f18bbc0aa7b6f68072091f7a59048dc38d7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a directive at the end of a line in a `railroad` diagram:
  `r = "a";%%{wrap}%%` becomes `r = "a"; %%{wrap}%%`. After the `;` of a
  `railroad-abnf` rule no space is added, since mermaid.js rejects it there.

- [#927](https://github.com/mmd-toolkit/mmd-toolkit/pull/927) [`4e97810`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4e978108902b7cd757fdf6420a7712a9b569179d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the counts of a `railroad-abnf` repeat without zeros at their start and
  without a lower bound of zero: `002*004` becomes `2*4`, and `0*"x"` becomes
  `*"x"`. The counts were printed as written, which left one number of repeats
  looking different from rule to rule. They are now printed as the examples of
  mermaid.js write them, and a lower bound of zero that a directive or a `;`
  separates from its `*` still stays.

- [#918](https://github.com/mmd-toolkit/mmd-toolkit/pull/918) [`82c7eed`](https://github.com/mmd-toolkit/mmd-toolkit/commit/82c7eed6dad3c314fd9fa60af2975077abb5cdf5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a line break in place of a line or paragraph separator (U+2028, U+2029)
  that stands before a comment line, after `%%` text in `block` diagrams, at the
  end of an `ishikawa` node, and before the last comment after a `gantt` date
  format or a `gantt` or `journey` section name: `b %% x`, U+2028, and `%% c`
  become `b %% x` and `%% c` on two lines. 0.11.0 kept the separator there because
  the comment starts right after it, which left an invisible character where a
  line break reads the same. The line break now starts the comment, and the
  separator stays where a statement follows the comment line, in a `block` diagram
  with no blank line before that statement.

- [#979](https://github.com/mmd-toolkit/mmd-toolkit/pull/979) [`162a4ee`](https://github.com/mmd-toolkit/mmd-toolkit/commit/162a4ee75d36c13d9784ea1adf9b764827cdbce3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after a directive that starts the text of an icon in a `mindmap`
  and a `kanban` diagram: `::icon(%%{init: {}}%%x)` becomes
  `::icon(%%{init: {}}%% x)`.

- [#1110](https://github.com/mmd-toolkit/mmd-toolkit/pull/1110) [`eeb65c8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/eeb65c8716be18535cbd2110e6e795db39351388) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep one space between a directive and a form such as `%%{!x}%%` that was
  written apart from it: `radar-beta %%{x}%% : %%{!x}%%` is now printed
  `radar-beta %%{x}%% %%{!x}%%`, not `radar-beta %%{x}%%%%{!x}%%`. 0.11.0 began to
  print the form against the directive where a header colon between the two is
  left out, as the next format then printed it, which lost a space that had been
  written between two separate things. The space now stays through every format,
  and a form written touching a directive still touches it.

- [#956](https://github.com/mmd-toolkit/mmd-toolkit/pull/956) [`d240201`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d240201e11c044a867fa603ea908bda7b5984017) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before the `{` of an entity in an `erDiagram` also on a line
  that a comment after U+2028 or U+2029 joins with the next one: after `A`, a
  U+2028, and `%% c`, `Bar B  {` becomes `Bar B {`. 0.9.0 began to keep such a
  line as written, since moving its text can change how it is read, which left
  this block spaced unlike the others. Now only the text before the gap stays as
  written.

- [#1092](https://github.com/mmd-toolkit/mmd-toolkit/pull/1092) [`a4d5630`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a4d5630a9d6f8b3269087a90fdffaa635aa10cdd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a `}` that stays on a line with other text in C4, such as
  a line with a `;`, as in the other diagram types: `Person(a, "s;x")}` becomes
  `Person(a, "s;x") }`.

- [#1035](https://github.com/mmd-toolkit/mmd-toolkit/pull/1035) [`ea16319`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ea163197cb2110db696967150614bd184684d51f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after a `,` of the directions of a `block` arrow also on a line
  whose texts hold `style:` and a later `#`: `a<["style:"]>(x,down)  b["#y;"]`
  becomes `a<["style:"]>(x, down) b["#y;"]`.

- [#965](https://github.com/mmd-toolkit/mmd-toolkit/pull/965) [`515d524`](https://github.com/mmd-toolkit/mmd-toolkit/commit/515d5242ad63453c0c17908d58b79dafa2341a6a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Space the arguments of a `click` call that holds a `;` alone as one argument:
  `click A call f(style:#x, ; ,b)` becomes `click A call f(style:#x, ;, b)`.

- [#915](https://github.com/mmd-toolkit/mmd-toolkit/pull/915) [`942d072`](https://github.com/mmd-toolkit/mmd-toolkit/commit/942d0727955296f7984314d97b3588cf2c70b503) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the entries of a `@{ ... }` block as `key: value`, with no space before
  the colon, one space after each comma of a one-line block, and no spaces at the
  ends of its lines: `A@{ shape : circle  , label: A }` becomes
  `A@{ shape: circle, label: A }`. The inside of a block was left as written so
  that formatting could not change its values, so the same block written with
  other spacing stayed different. Only whitespace that is no part of a key or a
  value changes now, and a block that the formatter cannot tell that for, such as
  one with a value written with `|`, is still left as written inside.

- [#911](https://github.com/mmd-toolkit/mmd-toolkit/pull/911) [`ab158fe`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ab158fed634c4aeb324cf675e806fbf6a033bf3a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a directive that stands between `accTitle` or `accDescr`
  and its `:` or `{`, in every diagram type but `eventmodeling`:
  `accDescr%%{init: {}}%%: text` is now printed `accDescr %%{init: {}}%%: text`.
  Earlier versions printed no space there in most diagram types, since none stands
  before a `:`, which stuck the directive to the keyword, and a block with braces
  came out with the space in some diagrams and without it in others. The space now
  stands before the directive only, so that the `:` still follows without one.

- [#1019](https://github.com/mmd-toolkit/mmd-toolkit/pull/1019) [`f2361e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f2361e6b0023af0f3612b9172149de0c813a2f8b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a space for a U+2028 or U+2029 beside a directive in a `flowchart` line:
  `A`, U+2028, `%%{init: {}}%% --> B` becomes `A %%{init: {}}%% --> B`. The
  character was kept in every gap so that the lines mermaid.js reads stayed apart,
  which left an invisible line break where nothing reads them; it now stays only
  where a statement, or a diagram with statements that a `;` keeps on one line,
  holds `style` or `classDef` and a `#`, or `%%}%%`.

- [#947](https://github.com/mmd-toolkit/mmd-toolkit/pull/947) [`cf8c55b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cf8c55baa595c8a33d59d677fffab612adf046b8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a class body that holds only directives on one line with one space inside
  each brace: `class F { %%{init: {}}%%}` becomes `class F { %%{init: {}}%% }`.

- [#948](https://github.com/mmd-toolkit/mmd-toolkit/pull/948) [`d7cb9c3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d7cb9c340728d208b55925a982559c517a65c4c6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a hidden directive after the `:` of a `packet` field, and
  between it and a directive that follows it: `0:%%{!owner}%%%%{wrap}%% "A"`
  becomes `0: %%{!owner}%% %%{wrap}%% "A"`. Earlier versions kept the spacing
  around a hidden directive as written, because changing it can change how
  mermaid.js reads the text, so it could touch the `:` unlike other directives
  there. These spaces change nothing in the figure, while spacing that can matter,
  as in `0%%{!a}%% :`, is still kept.

- [#1033](https://github.com/mmd-toolkit/mmd-toolkit/pull/1033) [`0f0bb56`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0f0bb5679750b717f2949fcba0deafcd14ea8841) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the styles of a `stateDiagram` `classDef` statement that holds a U+2028
  or U+2029 beside a `,`, printing that character as spaces are:
  `classDef c fill:#f00` U+2028 `,color:white` becomes
  `classDef c fill: #f00, color: white`.

- [#976](https://github.com/mmd-toolkit/mmd-toolkit/pull/976) [`9bca7a9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9bca7a9e01a771e725f22404c4d1b41628cad37f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the text of a `wardley` link label one space after its `;`, without the
  spaces at its ends: `A -> B;label` becomes `A -> B; label`.

- [#1018](https://github.com/mmd-toolkit/mmd-toolkit/pull/1018) [`15badb0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/15badb00bada7fc9d02cce853222b629f8933709) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `}` or `end` that closes a block of an `erDiagram` or a
  `stateDiagram`, and the statement after it, on lines of their own also on a line
  with a `;`: `state D { E; } F` is printed with `}` and `F` on two lines. Such a
  line was kept together because moving text can change which `;` mermaid.js
  ignores, which also held the `}` back where there is no `;` that it can ignore.
  A line where there is one, as with `style:#x;`, still keeps them together.

- [#1034](https://github.com/mmd-toolkit/mmd-toolkit/pull/1034) [`1560ec9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1560ec91ba582de403ae5857bc9c682aef5a8a2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements written on the header line of a `sequence` diagram or an
  `xychart` below the header where the line holds a `;`:
  `xychart title "style:#c;d" line [1];` is now printed `xychart` and
  `title "style:#c;d" line [1];` on two lines. They stayed on the header's line so
  that moving them could not change which `;` mermaid.js ignores, which left them
  unformatted beside the header although the header has no part in that. They now
  stay there only where moving them would change it.

- [#993](https://github.com/mmd-toolkit/mmd-toolkit/pull/993) [`abb5e91`](https://github.com/mmd-toolkit/mmd-toolkit/commit/abb5e914607d5662a263be164336cd35293cdd8d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements after an id or a subgraph name that ends with `direction`
  on lines of their own in `flowchart`, `swimlane`, and `agentflow` diagrams:
  `A-->direction;B` becomes `A --> direction` and `B`. Earlier versions kept every
  such line together so that a line break after `direction` is not read as a
  direction line, which also kept lines where no direction follows. The `;` now
  stays only before a direction, such as `TB`.

- [#915](https://github.com/mmd-toolkit/mmd-toolkit/pull/915) [`942d072`](https://github.com/mmd-toolkit/mmd-toolkit/commit/942d0727955296f7984314d97b3588cf2c70b503) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Split a one-line `@{ ... }` block that is longer than the print width into one
  entry per line also where its keys are in quotes and touch their values:
  `A@{ "shape":"rect", "label":"…" }` with a long label now takes one line for
  `"shape": "rect"` and one for the label, as a block without quoted keys does.

- [#1031](https://github.com/mmd-toolkit/mmd-toolkit/pull/1031) [`9b71f6b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9b71f6b88b41a6c85f391ce36468d19fdddabb1c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print each run of spaces and tabs as one space in the descriptions of a state
  that has two or more: `state "d" as A : a  b` becomes `state "d" as A : a b`.
  The runs stayed there because some of the versions that count draw every space
  where `flowchart.htmlLabels` is `false`, which left them as written in every
  other diagram too, where they draw as one space. Now they stay only in a few
  cases, such as with that setting.

- [#904](https://github.com/mmd-toolkit/mmd-toolkit/pull/904) [`11d9852`](https://github.com/mmd-toolkit/mmd-toolkit/commit/11d9852aa7b033b48b8272dc88e1e8eff648339e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a line of only a directive that follows an empty line after a `title` or
  `section` with no text: in a `timeline`, `%%{init: {}}%%` below `title` and an
  empty line is printed at the level of `title`. Earlier versions put such a line
  at the first column, and 0.11.1 began to do so in `requirementDiagram` and
  `venn-beta` where another directive line stands before the empty line. That kept
  the directives below the word at one level, but left them out of line with the
  statements around them. A directive line before the empty line, which mermaid.js
  would read as the text of the word, still stands at the first column.

- [#899](https://github.com/mmd-toolkit/mmd-toolkit/pull/899) [`10ed44c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/10ed44cc76c10ed635bde4b571d74bcfb8a707ee) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the runs of whitespace in `journey` task names and in `timeline` periods
  and events as one space: `alpha  beta :   e` becomes `alpha beta : e`. They were
  printed as written because mermaid.js keeps them, which left whitespace that the
  diagram does not show. Now it is one space, and colons that blanks line up into
  a column stay lined up.

- [#899](https://github.com/mmd-toolkit/mmd-toolkit/pull/899) [`10ed44c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/10ed44cc76c10ed635bde4b571d74bcfb8a707ee) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a space before the colon after the period `section` of a `timeline`:
  `section: a` becomes `section : a`. Version 0.9.0 began to keep this colon
  touching because `section` is also a keyword, but with one space it is still
  read as a period, which left it unlike every other colon. Now it is printed as
  the others are, and the colon after `title`, which a space would change, stays
  touching.

- [#974](https://github.com/mmd-toolkit/mmd-toolkit/pull/974) [`5266d23`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5266d232a157fb3e309c2ddfa6d8ad4fecb46907) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the `;` that mermaid.js ignores at the end of a `title`, `accTitle:`,
  or `accDescr:` line: `accTitle: style:#x;` is now printed `accTitle: style:#x`.
  The formatter kept it so that the line was read as written, but it is never
  drawn and looks like a part of the title. It still stays after a comment, as in
  the `title style:#x;` of a `sequenceDiagram`, where `#` starts one.

- [#970](https://github.com/mmd-toolkit/mmd-toolkit/pull/970) [`479f1d5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/479f1d55c45ebf09c9a4b1b57e148b2a8a4716a6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a `treemap` comment with a text where it touches a
  directive at the start of its line: `%%{init: {}}%%%% note` becomes
  `%%{init: {}}%% %% note`.

- [#970](https://github.com/mmd-toolkit/mmd-toolkit/pull/970) [`479f1d5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/479f1d55c45ebf09c9a4b1b57e148b2a8a4716a6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a comment line between the name of a `treemap` row and its value like the
  row: in `"Leaf"`, `%% c`, `: 7`, the `%% c` moves from the first column to the
  column of `"Leaf"`.

- [#970](https://github.com/mmd-toolkit/mmd-toolkit/pull/970) [`479f1d5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/479f1d55c45ebf09c9a4b1b57e148b2a8a4716a6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the values of `treemap` leaves without the `,` that mermaid.js takes out
  before it reads them: `"Comma": 1,234.50` becomes `"Comma": 1234.5`. The `,`
  were kept as part of the spelling of a number, so equal values were printed
  differently. They are now left out since mermaid.js does not read them, and a
  value written another way, such as `1,00`, still stays as written.

- [#970](https://github.com/mmd-toolkit/mmd-toolkit/pull/970) [`479f1d5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/479f1d55c45ebf09c9a4b1b57e148b2a8a4716a6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print each row of a `treemap` on a line of its own also where its line holds a
  `;`: `"style:#red;":2 "Following":3` becomes two lines. Such a line was left as
  written because splitting it can change which `;` mermaid.js ignores, which also
  left ordinary rows unformatted. A line is still left as written where splitting
  it would change that, such as `"style:#x;": 1 "b;": 2`.

- [#973](https://github.com/mmd-toolkit/mmd-toolkit/pull/973) [`36ed217`](https://github.com/mmd-toolkit/mmd-toolkit/commit/36ed2171ef614c6b353c26db240b40b0238bbcb6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `treeView` annotation of a later line on its node's line: `root` with
  `:::c` on the next line becomes `root :::c`. The earlier rule kept the line,
  aligned with its node, to keep the lines as written, so one node was spread over
  two lines that read as two entries. The annotation now stays on its own line
  only after a comment or a directive, or where the joined line would be read
  otherwise.

- [#973](https://github.com/mmd-toolkit/mmd-toolkit/pull/973) [`36ed217`](https://github.com/mmd-toolkit/mmd-toolkit/commit/36ed2171ef614c6b353c26db240b40b0238bbcb6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Draw the branch of a `treeView` line that ends with spaces or tabs: `├── a` and
  `b` with two spaces after it now print as `├── a` and `└── b`.

- [#973](https://github.com/mmd-toolkit/mmd-toolkit/pull/973) [`36ed217`](https://github.com/mmd-toolkit/mmd-toolkit/commit/36ed2171ef614c6b353c26db240b40b0238bbcb6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a directive line of a `treeView` that holds a comment or comes right
  before a comment line like the comments around it: `%%{x}%% %% c` between two
  nodes is no longer left at the first column.

- [#973](https://github.com/mmd-toolkit/mmd-toolkit/pull/973) [`36ed217`](https://github.com/mmd-toolkit/mmd-toolkit/commit/36ed2171ef614c6b353c26db240b40b0238bbcb6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Give each node of a `treeView` line its own line where the line holds a `;` of
  its own and splitting it keeps the `;` that mermaid.js ignores, or where that
  `;` follows a directive between two nodes and is left out: `└─ "style:" "#x;"`
  now prints as two branches, and `"a" "b";` as `"a"` and `"b";`.

- [#897](https://github.com/mmd-toolkit/mmd-toolkit/pull/897) [`3888ce9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3888ce958993e03fa61e44e2b5d18161afeb51e4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print no spaces or tabs at the end of a line inside a `classDiagram` statement,
  and one space there in a `requirementDiagram`, which needs it: `direction `, a
  comment line, and `LR` in a class diagram becomes `direction`, the comment, and
  `LR`. Earlier versions kept the whitespace before the first line break as
  written, since mermaid.js needs it there in a relation of a requirement diagram,
  but a longer run of it draws nothing and stayed as stray characters at the end
  of a line. Now such a relation keeps one space there, which mermaid.js still
  accepts, and a class diagram keeps none.

- [#981](https://github.com/mmd-toolkit/mmd-toolkit/pull/981) [`0690bbb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0690bbb95f1cd56e6fd86adc991b29d2619ce642) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces at the end of a `mindmap` class line that holds a directive, and
  print those before its first directive as one space, also where a U+3000 or a
  `%%` follows the directive: `:::c  %%{x}%%` with a U+3000 and two spaces after
  it now prints `:::c %%{x}%%` with the U+3000. A class that the CSS of the
  diagram can read is still kept.

- [#977](https://github.com/mmd-toolkit/mmd-toolkit/pull/977) [`e46a1de`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e46a1de7c0bebe3de24adfb1d0d403be07a57ee7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the spaces and tabs at the end of a line after a `:`, a `[`, or a `,` in
  a `quadrant` statement that a comment or a directive splits: `A: [0.3, ` before
  a comment line becomes `A: [0.3,`.

- [#954](https://github.com/mmd-toolkit/mmd-toolkit/pull/954) [`c240149`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c2401495b2ae5bfa7f802a11263e0e6caf75820c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `sankey` comment line without the whitespace at its end: a no-break
  space after `%% c` is now left out, as a space is. Earlier versions kept every
  character of such a line as written, which left an invisible character in your
  file. It still stays where nothing but `%%` would remain, which mermaid.js
  rejects.

- [#987](https://github.com/mmd-toolkit/mmd-toolkit/pull/987) [`ac37145`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ac37145bf6a38bd2c0308d8e132e6056f386768f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the items of a `gantt` `includes` or `excludes` list with one space
  between them: `excludes weekends, 2024-01-01` becomes
  `excludes weekends 2024-01-01`, and `includes ,a,` becomes `includes a`. Until
  now a list kept its commas, each with one space after it, since the printer only
  set the whitespace of a list, so one list was printed in different forms by how
  it was written. Commas are now left out as they are read like spaces, and stay
  where leaving one out could join two items, such as in
  `excludes classDef:a,b#t: 2024-01-05, 1d;`.

- [#998](https://github.com/mmd-toolkit/mmd-toolkit/pull/998) [`405e085`](https://github.com/mmd-toolkit/mmd-toolkit/commit/405e085ac6bedd0021f96e81d711818fc278db58) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the quotes of an `agentflow` link label between `|` that holds a `/`:
  `A -->|"a/b"| B` becomes `A -->|a/b| B`.

- [#1036](https://github.com/mmd-toolkit/mmd-toolkit/pull/1036) [`8391fae`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8391fae6eb755c5e9aaa4e2c0175638820982350) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a class name in a class diagram without backquotes also on a line with a
  comment or a directive: ``class `A` %%{init: {}}%%`` becomes
  `class A %%{init: {}}%%`. The earlier rule kept them there as a precaution,
  though mermaid.js reads the name the same, so one diagram held both spellings.
  Backquotes still stay where removing them would change the name, and on a line
  with a `;`.

- [#925](https://github.com/mmd-toolkit/mmd-toolkit/pull/925) [`18732b0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/18732b019441aabcce0ecc57a540b5a55910f0e3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `kanban` label that holds a directive without quotes where a label
  without one would lose them: `A["x%%{init: {}}%%y"]` is now
  `A[x%%{init: {}}%%y]`. Earlier versions kept the quotes of every label with a
  directive, since they took the braces of the directive for text that needs
  quotes, which left quotes that other labels do not have. The quotes stay where
  the text without the directives needs them, such as a text with a `)`.

- [#933](https://github.com/mmd-toolkit/mmd-toolkit/pull/933) [`4df8dbf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4df8dbfc700934175077f52abb082f1a859453fe) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `mindmap` text that holds a directive without quotes where a text
  without one would lose them: `a["x%%{init: {}}%%y"]` is now
  `a[x%%{init: {}}%%y]`. Earlier versions kept the quotes of every text with a
  directive, since they took the braces of the directive for text that needs
  quotes, which left quotes that other texts do not have. The quotes stay where
  the text without the directives needs them, such as a text with a `)`.

- [#1036](https://github.com/mmd-toolkit/mmd-toolkit/pull/1036) [`8391fae`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8391fae6eb755c5e9aaa4e2c0175638820982350) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a flowchart or agentflow name with letters outside ASCII, with a `-` after
  a keyword, or with a run of spaces, an `agentflow-beta` name such as `end`, and
  a label that starts with `_`, without quotes: `subgraph "組"` becomes
  `subgraph 組`, and `A["_start"]` becomes `A[_start]`. The earlier rule kept
  these quotes as a precaution, though mermaid.js draws them the same, so one
  diagram held both spellings. Quotes still stay where removing them would change
  the reading, such as `"1end"`.

- [#1007](https://github.com/mmd-toolkit/mmd-toolkit/pull/1007) [`5a8da41`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5a8da416c3b3ab1a47a7c623ff61d448ac76614b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the quotes of names and labels of `usecase` diagrams by the same rules on
  a line that holds a `;`: `"Other" -- a;b --> "Third"` becomes
  `Other -- "a;b" --> Third`. 0.8.0 began to print these quotes in one form but
  kept those on a line with a `;`, because such a line was printed as a whole, so
  one diagram could write the same name in two ways. A `;` ends no statement in
  this diagram type, so only the quotes change, and a name that needs its quotes,
  such as `"x;y"`, keeps them.

- [#906](https://github.com/mmd-toolkit/mmd-toolkit/pull/906) [`40a0756`](https://github.com/mmd-toolkit/mmd-toolkit/commit/40a075651643c8298423f363568a5fcda1e899a0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the names of the accelerators, deaccelerators, and evolution stages of a
  `wardley` map with the spaces that are drawn: `accelerator "  fast   now "`
  becomes `accelerator "fast now"`. Earlier versions kept every name of a map as
  written, because a component is found by the exact spaces of its name, which
  left spacing in these names that the map does not show. The names of components
  still stay as written.

- [#906](https://github.com/mmd-toolkit/mmd-toolkit/pull/906) [`40a0756`](https://github.com/mmd-toolkit/mmd-toolkit/commit/40a075651643c8298423f363568a5fcda1e899a0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a bare `inertia` of a `wardley` component in parentheses, as the
  documentation of mermaid.js writes it: `component A [0.5, 0.5] inertia` becomes
  `component A [0.5, 0.5] (inertia)`. Earlier versions kept the two forms apart
  because the syntax has both, so one map could mark the same thing in two ways.
  Both draw the same mark, so the map stays as it was.

- [#916](https://github.com/mmd-toolkit/mmd-toolkit/pull/916) [`3e222b3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e222b30bed887cbd9b620c9ecf849811b01a1e5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Write the direction of a `flowchart`, `swimlane`, or `agentflow-beta` header as
  a word: `flowchart` alone becomes `flowchart TD`, `agentflow-beta<` becomes
  `agentflow-beta RL`, and `graph>` becomes `graph LR`. 0.6.0 kept the direction
  of a flowchart header as written because some versions of mermaid.js draw `TB`
  and `TD` differently, so headers that draw the same figure could be written in
  several ways. Now a flowchart header gets its direction wherever every such
  version draws it the same, and `TD` stays out where it would change the figure,
  such as in a flowchart with a subgraph that no link joins to the outside.

### Patch Changes

- [#1097](https://github.com/mmd-toolkit/mmd-toolkit/pull/1097) [`d8f999d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d8f999d0e594f0f5ba74f10ac2020ff0dac5e24f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `agentflow` line that changed when formatted a second time, where a
  comment ending with `;` followed a name: `A-->B; connector style:end %%#x;` is
  now split into two lines at once.

- [#1057](https://github.com/mmd-toolkit/mmd-toolkit/pull/1057) [`b872d79`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b872d79e43e391f2ee96d9cd7d25659b8ef3304a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the ignored `;` between a directive and the title or data block of an
  `agentflow` flow or connector touching both, at the first formatting:
  `connector style:#x %%{a}%% ; [T]` is now printed
  `connector style:#x %%{a}%%;[T]`.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a label of an `architecture` diagram in single quotes with spaces around
  them, such as `[ 'x y' ]`, which the formatter changed again when run a second
  time.

- [#1017](https://github.com/mmd-toolkit/mmd-toolkit/pull/1017) [`631d7ac`](https://github.com/mmd-toolkit/mmd-toolkit/commit/631d7ac5963ed4300dd480810fd2e5cb4be5e1a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting of a `requirementDiagram` `class` statement over several lines
  that made mermaid.js reject the output: a line of only spaces is no longer
  printed as an empty line there, `class a`, `"b" `, and `,c.d` on three lines
  keep the space after `"b"`, and `"b" c` after a comment line keeps the quotes.

- [#1098](https://github.com/mmd-toolkit/mmd-toolkit/pull/1098) [`48af3e6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/48af3e68493e31593461fea97506d49de0a82f08) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the two `~` of an empty generic type in a `classDiagram` against the class
  name, like any other generic type: `class A ~~` becomes `class A~~`.

- [#968](https://github.com/mmd-toolkit/mmd-toolkit/pull/968) [`1ccea1f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1ccea1f90a1bc6d26b8ec6fae30954671b6280d6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace after the visibility mark of a `class` member where
  mermaid.js reads it: `+`, a tab, and `(a)`, a method without a name, lost the
  tab and the `(`, and a no-break space before an attribute was dropped.

- [#894](https://github.com/mmd-toolkit/mmd-toolkit/pull/894) [`4a4a27c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4a4a27c7285e454f55884f4258a3fd09093d6dcf) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting of a `cynefin-beta` or `radar-beta` header whose `:` follows a
  `%%{` that is not closed: `radar-beta%%{x y:%%{z w%%{wrap}%%axis A` is no longer
  rewritten into text that mermaid.js rejects, and
  `cynefin-beta%%{x y%%{a}%%:complex "A"` no longer changes again on a second
  formatting.

- [#919](https://github.com/mmd-toolkit/mmd-toolkit/pull/919) [`e2d2fc4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e2d2fc4caca71dbc2635a11df20d7558813f7474) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces inside a directive that ends the text of an `accDescr { ... }`
  block, such as `%%{x   y}%%`, which was printed as `%%{x y}%%`.

- [#1021](https://github.com/mmd-toolkit/mmd-toolkit/pull/1021) [`2e78420`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2e78420ca40713c4dda27301d37272b78a8b4c20) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep formatting from adding a `;` to an `accDescr` text: after
  `participant Z@{ "style": "x:#y" };` on a `sequence` line, `accDescr {a;` stays
  on that line, where it moved down and the description read `a;`.

- [#1024](https://github.com/mmd-toolkit/mmd-toolkit/pull/1024) [`0cf445d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0cf445d89b631b2ac3c5232e8250f09690b65b21) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces and tabs before a `%%{ … }%%` directive at the end of a line of
  an `accDescr { … }` block that a comment line joins to the line before it, as
  the rest of such a line is kept: `y`, two spaces, and `%%{init: {}}%%` there was
  printed with one space between them.

- [#1024](https://github.com/mmd-toolkit/mmd-toolkit/pull/1024) [`0cf445d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0cf445d89b631b2ac3c5232e8250f09690b65b21) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces and tabs at the end of a line of an `accDescr { … }` block that
  holds a U+2028 or a U+2029 too, as on other lines: a line of `x`, a U+2028, `y`,
  and two spaces is printed without the two spaces. Earlier versions kept them
  because mermaid.js reads such a line as one with the separator in it, so these
  lines still ended with spaces that no one sees. They are now dropped, and the
  separator stays.

- [#966](https://github.com/mmd-toolkit/mmd-toolkit/pull/966) [`95d0f2b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/95d0f2bc07f1a35679ee8620d1f6174d787fb86c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces after the id of a `state` note over lines whose body is kept as
  written where a directive or a comment line stands before the id, as in
  `note %%{init: {}}%%right of A`.

- [#983](https://github.com/mmd-toolkit/mmd-toolkit/pull/983) [`591aa2f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/591aa2f6eedabf37830f0854506acfbf2933a018) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `accDescr { a style:#x; } ; %%{x}%%` as `accDescr: a style:#x;; %%{x}%%`
  on the first formatting, without the space that only a second formatting
  removed.

- [#1013](https://github.com/mmd-toolkit/mmd-toolkit/pull/1013) [`db7541c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db7541c0e3ab77e0b8259a4df7dad2b4af87cbb5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an empty `erDiagram` block before a directive that is not closed as `{}`
  also where that directive joins the next line: `A {`, `} %%{x y`, and `B` on
  three lines become `A {} %%{x y` and `B` on two.

- [#1013](https://github.com/mmd-toolkit/mmd-toolkit/pull/1013) [`db7541c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/db7541c0e3ab77e0b8259a4df7dad2b4af87cbb5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `;` in an empty `erDiagram` block where removing it would change what is
  drawn: `A["style:#amp;"] { ;`, a line break, and `}` become
  `A["style:#amp;"] {;}`, not `A["style:#amp;"] {}`, which draws the alias
  `style:#amp` instead of `style:&`.

- [#1131](https://github.com/mmd-toolkit/mmd-toolkit/pull/1131) [`8b278ce`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8b278ce00df7f93ec2e521d99e812c08134c39a9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `erDiagram` that changed again on a second formatting where an `accDescr`
  block that holds a directive and a `~` follows, on one line, an attribute block
  that holds a `~` too. After `A { List~int~ a }`, `accDescr%%{x}%%` with `{ x~ }`
  on the next line is now printed `accDescr %%{x}%%: x~` the first time.

- [#1005](https://github.com/mmd-toolkit/mmd-toolkit/pull/1005) [`09e91a4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/09e91a4a45900e2bc06cd933521f868d26d96dfe) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space between a directive and a `title`, `accTitle`, or `accDescr` that
  stays on the line before it: `end %%{init: {}}%% accTitle:` and
  `gantt %%{init: {}}%% accDescr {` are no longer printed with the directive
  touching the word after it.

- [#957](https://github.com/mmd-toolkit/mmd-toolkit/pull/957) [`2c318b8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2c318b8b88ec564e736f6c9d2cf4b285b26dff48) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `erDiagram` or `requirementDiagram` `accTitle:` or `accDescr:` statement
  changing on a second formatting after a directive and the `}` or `end`:
  `%%{init: {}}%% end accTitle:` above `direction LR` is now printed at once as
  `end` and, on the next line, `accTitle: direction LR`.

- [#903](https://github.com/mmd-toolkit/mmd-toolkit/pull/903) [`93b8405`](https://github.com/mmd-toolkit/mmd-toolkit/commit/93b840507b74e774e556e1af47c000c427f4603d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a class diagram in one run where U+2028 stands before the `{` of a
  `namespace` or of a class and a `direction` follows inside the braces on the
  same line: `namespace`, U+2028, and `N {` becomes `namespace N {`.

- [#1120](https://github.com/mmd-toolkit/mmd-toolkit/pull/1120) [`4e1ea08`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4e1ea08cfb203643189f6b466f026b866f15e5a0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that took several seconds for a `flowchart` or `agentflow`
  statement written over a few thousand lines that hold a `;`, such as a long
  chain of links.

- [#1079](https://github.com/mmd-toolkit/mmd-toolkit/pull/1079) [`603bb76`](https://github.com/mmd-toolkit/mmd-toolkit/commit/603bb769f9a3283ab4df8aa86d087a409dd358bd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a line break after a directive being joined only by a second formatting
  where a U+2028 or U+2029 stands beside the break: in a `block` diagram,
  `A --> %%{init: {}}%%`, a line break, U+2028, and `B` are now printed
  `A --> %%{init: {}}%% B` at once.

- [#902](https://github.com/mmd-toolkit/mmd-toolkit/pull/902) [`aa195cd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/aa195cd145b83f3003da3dad3fa54ce0e0918806) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the function that a `click` call of a `gantt` chart runs where a comment
  line stands between its name and its `(`: in `click a call f`, `%% c`, and
  `(a , b)`, the last line is no longer indented, since mermaid.js reads spaces
  there as part of the name.

- [#1117](https://github.com/mmd-toolkit/mmd-toolkit/pull/1117) [`93e9d5a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/93e9d5a332ab631dd6cb2ef0f5052fc2559936ce) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a directive against what precedes it in a `gantt` chart where a line such
  as `%%{!y}%%` follows and a space would make mermaid.js reject the chart:
  `gantt%%{x}%%` before that line was printed `gantt %%{x}%%`, and now stays
  `gantt%%{x}%%`.

- [#910](https://github.com/mmd-toolkit/mmd-toolkit/pull/910) [`3629090`](https://github.com/mmd-toolkit/mmd-toolkit/commit/362909067aac2630774a09be874dd6a4c17a50ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the indentation that formatting gives an `ishikawa` node after a comment
  line that follows a U+2028 or U+2029 ending a comment: in `ishikawa`, `R`, ` A`,
  `%%{}%%`, U+2028, `%% c`, and `  B`, the node `B` could leave `A`.

- [#922](https://github.com/mmd-toolkit/mmd-toolkit/pull/922) [`225039d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/225039d4a18dc57fdb8eb0970bb01c2f65006be4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that changed how a `sequenceDiagram` message, note, alias, block
  label, box title, or link with `style` or `classDef` in its line is drawn:
  `style->>B:a#x;` is now printed `style ->> B:a#x;`, not `style ->> B: a #x;`.
  0.11.0 began to print one space before a comment that touches the text, so that
  comments stood in one form, but on such a line a space, after the `:` or before
  the `#`, can turn the comment into a character of the text. The spaces are now
  left out where they would do that, and a comment such as the one in
  `style:a#x-y;` still gets one.

- [#889](https://github.com/mmd-toolkit/mmd-toolkit/pull/889) [`d304c30`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d304c304022c89d09797775a3ec5414967ee7f84) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `radar` header that a second format changed again, where a `%%{` that is
  not closed holds a U+2028 or a U+2029 and the `:` after it is left out: the two
  spaces of `%%{wrap}%%  %%{last}%%:axis a` are now one on the first format.

- [#978](https://github.com/mmd-toolkit/mmd-toolkit/pull/978) [`1b8f1b1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1b8f1b1a61c2693f80ef47dc18dc7040d61e8e7e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces that another CSS rule written inside a `classDef` can show, in
  the class names and shape labels of a `block-beta` diagram and at the ends of
  the second description of a state: with
  `classDef k :is(& [#44](https://github.com/mmd-toolkit/mmd-toolkit/issues/44);[class*="c  d"]) rect {opacity:0.2!important}`,
  `class A c  d` is no longer printed `class A c d`. 0.10.0 took such a rule to
  reach no element that the class itself does not, so the run was printed as one
  space and the figure lost what the rule styles. Such a rule now counts for the
  whole diagram, and a run is still printed as one space where no rule compares
  the `class` attribute or keeps spaces, as in `classDef k fill:red`.

- [#943](https://github.com/mmd-toolkit/mmd-toolkit/pull/943) [`d92d5fb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d92d5fb4b623aa00c5b67a15f1d8e9e85eb12cca) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a run of spaces and tabs in the label of a `block` shape where a style that
  starts with `color:` or `text-align:` makes mermaid.js draw it: with
  `style A color:red;white-space:pre`, `A["Label   x"]` is no longer printed as
  `A["Label x"]`.

- [#935](https://github.com/mmd-toolkit/mmd-toolkit/pull/935) [`3d6b480`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3d6b480cbe09e453f2837be766497bfb2017630e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that renamed a `treeView` node with box-drawing characters that
  follows a one-line description block: `accDescr {d}"a├── b"` now stays on one
  line, where the node was moved to a line of its own and read as `b"`.

- [#908](https://github.com/mmd-toolkit/mmd-toolkit/pull/908) [`cad422e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cad422ed6a9737deed30b8aad0732f2f9f62d62a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the case of a hexadecimal color in a style where CSS can read it as a text:
  in a quoted string or `url(` that holds a `,`, in a string whose quotes are
  written `[#34](https://github.com/mmd-toolkit/mmd-toolkit/issues/34);` or `#quot;`, and where a selector written by a `classDef` of a
  `block` diagram compares `style`, `fill`, or `stroke`.
  `classDef c --x:"a,#ABC b"` keeps `#ABC`, which was printed `#abc` and so
  changed a text that `themeCSS` can draw from it.

- [#915](https://github.com/mmd-toolkit/mmd-toolkit/pull/915) [`942d072`](https://github.com/mmd-toolkit/mmd-toolkit/commit/942d0727955296f7984314d97b3588cf2c70b503) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting of a long one-line `@{ ... }` block with a `"` inside an unquoted
  value, such as `label: 6" rod, note: 4" bolt`: it was split into lines that
  mermaid.js rejects, and now stays on one line.

- [#900](https://github.com/mmd-toolkit/mmd-toolkit/pull/900) [`3732c31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3732c31c1562d8ee11a219ccaf7a7ea292f17b36) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that changed what a subgraph or a `flow` contains: an
  `accDescr: a   b` inside one now keeps the spaces of its text where a subgraph,
  a flow, an entity, or a connector is named `"a   b"`, in `flowchart`,
  `swimlane`, `erDiagram`, and `agentflow` diagrams.

- [#916](https://github.com/mmd-toolkit/mmd-toolkit/pull/916) [`3e222b3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e222b30bed887cbd9b620c9ecf849811b01a1e5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave a diagram as written where formatting would make it longer than the
  default `maxTextSize` of mermaid.js, 50000 characters, so that it still draws: a
  flowchart of 49999 characters is no longer indented over the limit.

- [#999](https://github.com/mmd-toolkit/mmd-toolkit/pull/999) [`7d4f6f5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7d4f6f547a622c9f3eb35490fbcd3acc571fd9a2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the direction of an `erDiagram` whose direction line has a U+2028 or a
  U+2029 between `direction` and its value: a later `%% direction` comment was
  moved to a line of its own, which changed the direction drawn.

- [#910](https://github.com/mmd-toolkit/mmd-toolkit/pull/910) [`3629090`](https://github.com/mmd-toolkit/mmd-toolkit/commit/362909067aac2630774a09be874dd6a4c17a50ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the written indentation of an `ishikawa` diagram also where only a node
  after a U+2028 or U+2029 that ends a comment needs it: with `ishikawa`, `    R`,
  `A`, `%%{}%%`, U+2028, and `B`, the lines `    R` and `A` stay as written. Since
  0.9.0 the lines were indented by depth there, because versions of mermaid.js
  count the character in front of such a node differently, but that could move a
  node under another cause. Where no node would move, the lines are still indented
  by depth.

- [#939](https://github.com/mmd-toolkit/mmd-toolkit/pull/939) [`6b28c31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6b28c31904d5f112b2617e3972951b4a9e041e92) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `journey` title on a later line losing text from a comment in it: with
  `title`, a comment line `%% c`, and `style:#x;` on lines of their own, the `#x;`
  is no longer removed.

- [#916](https://github.com/mmd-toolkit/mmd-toolkit/pull/916) [`3e222b3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e222b30bed887cbd9b620c9ecf849811b01a1e5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep an `agentflow-beta` or `eventmodeling` diagram that is at, or would grow
  to, 50,000 characters exactly as written, so that formatting no longer makes
  mermaid.js drop a comment-looking line of a text: `B -->|yy| C` was printed
  `B -- yy --> C` there, which made the text longer.

- [#964](https://github.com/mmd-toolkit/mmd-toolkit/pull/964) [`f6f6f82`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f6f6f82fa20348aef1071302f4f3adecc4d04fd0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a link label of an `agentflow` or `swimlane-beta` diagram in its written
  form where the other form would change which `;` mermaid.js reads, as in
  `A["style:"]-->|text|B["#x;"]`, where the label of `B` changed from `#x` to
  `#x;`.

- [#999](https://github.com/mmd-toolkit/mmd-toolkit/pull/999) [`7d4f6f5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7d4f6f547a622c9f3eb35490fbcd3acc571fd9a2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces beside `direction` and its value on a direction line of an
  `erDiagram` where an older mermaid.js can read them as a part of a quoted name:
  `"x   direction TB   y"` was printed with one space each, which could merge two
  entities there.

- [#1022](https://github.com/mmd-toolkit/mmd-toolkit/pull/1022) [`5ec7d64`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5ec7d64d9f6fc1e6f5f0b430d886578c0331eda5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of an `agentflow` link label that holds `%%` and stays between
  `|`: `A -->|"a%%.b"| B` was printed `A -->|a%%.b| B`, which mermaid.js rejects.

- [#961](https://github.com/mmd-toolkit/mmd-toolkit/pull/961) [`647e500`](https://github.com/mmd-toolkit/mmd-toolkit/commit/647e50062bd9091421e0e6890f69d378a8d59f50) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the runs of spaces and tabs in quoted attribute values of HTML tags in
  `block` labels, `architecture` icon texts, and, where they hold a `$$…$$`
  formula, `sequence` messages, notes, and `as` descriptions, so that a link
  target or a tooltip is not changed: `<a href='/a   b'>` stays as written there
  instead of becoming `<a href='/a b'>`.

- [#1079](https://github.com/mmd-toolkit/mmd-toolkit/pull/1079) [`603bb76`](https://github.com/mmd-toolkit/mmd-toolkit/commit/603bb769f9a3283ab4df8aa86d087a409dd358bd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a U+2028 or U+2029 inside a directive as written where the line break after
  the directive is joined: it was printed as a space in places such as a
  `flowchart` `accTitle` line.

- [#978](https://github.com/mmd-toolkit/mmd-toolkit/pull/978) [`1b8f1b1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1b8f1b1a61c2693f80ef47dc18dc7040d61e8e7e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a color as written in a state diagram whose `classDef` writes, after a `}`,
  a CSS selector that compares colors: with
  `classDef c } [style*="#ABC"] { opacity:0.2`, `classDef d fill:#ABC` keeps
  `#ABC`.

- [#928](https://github.com/mmd-toolkit/mmd-toolkit/pull/928) [`facc829`](https://github.com/mmd-toolkit/mmd-toolkit/commit/facc829cdb9edab28c3303eb2656a48f0c9cccc3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting of a Venn label such as `set A[ %%y; ]`, which lost its text: the
  space after `[` now stays, so that `%%` does not start a comment.

- [#978](https://github.com/mmd-toolkit/mmd-toolkit/pull/978) [`1b8f1b1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1b8f1b1a61c2693f80ef47dc18dc7040d61e8e7e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the runs of whitespace in the name of a section or a leaf of a `treemap`
  where a `classDef` writes another CSS rule inside its own that declares a
  `white-space` that keeps them: with
  `classDef zz :is(& \,*) {white-space:pre!important}`, `"a  b": 5` is no longer
  printed `"a b": 5`.

- [#1008](https://github.com/mmd-toolkit/mmd-toolkit/pull/1008) [`3fe4d21`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3fe4d2164ac9157525ff3aefd80b7d9f1342e244) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `venn` `style` line after another `;` on the same line, such as
  `set A["x;y"] style A fill:#f00;`: the space that was added after the colon made
  mermaid.js reject the output, so it is now left as written.

- [#918](https://github.com/mmd-toolkit/mmd-toolkit/pull/918) [`82c7eed`](https://github.com/mmd-toolkit/mmd-toolkit/commit/82c7eed6dad3c314fd9fa60af2975077abb5cdf5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the spaces and tabs at the end of an `ishikawa` node line that is
  printed as written, such as one that a comment joins to the line before it: in
  `R`, U+2028, `%% region`, and a line `A` followed by two spaces, those spaces
  are left out.

- [#1014](https://github.com/mmd-toolkit/mmd-toolkit/pull/1014) [`57c9918`](https://github.com/mmd-toolkit/mmd-toolkit/commit/57c9918c4f4894ceb71627a4884979770e096dc1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that changed the drawing of a numbered `linkStyle` with a
  directive that touches `fill`: `linkStyle 0 %%{init: {}}%%fill:red` no longer
  gets a space before `fill`, which some versions of mermaid.js draw with
  `fill:none` added to the link.

- [#1061](https://github.com/mmd-toolkit/mmd-toolkit/pull/1061) [`0708cb8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0708cb8e71de1359b5c7680229405c7374f142c3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between a `mindmap` class and a directive after a U+2028 or
  U+2029 at once, where two were printed and a second formatting left one.

- [#911](https://github.com/mmd-toolkit/mmd-toolkit/pull/911) [`ab158fe`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ab158fed634c4aeb324cf675e806fbf6a033bf3a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print no space before the `:` of `accTitle` or `accDescr` in `flowchart`,
  `swimlane-beta`, and `agentflow-beta` diagrams also where a directive follows
  the `:`: `accDescr : %%{init: {}}%% text` is now printed
  `accDescr: %%{init: {}}%% text`.

- [#1028](https://github.com/mmd-toolkit/mmd-toolkit/pull/1028) [`9410118`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9410118ed345f844c32022e61d34ccab81401306) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `accDescr {a:}` as `accDescr { a: }` on the first formatting of
  `flowchart`, `swimlane`, and `agentflow` diagrams where a later block on its
  line is printed as `accDescr:`, instead of only on the second.

- [#1071](https://github.com/mmd-toolkit/mmd-toolkit/pull/1071) [`fcae433`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fcae4333b232ed4d66c8de1fdab03a6b59ee048c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `accTitle` or `accDescr` value on a later line, after a directive and a
  U+2028 or U+2029, being joined to the keyword's line only by a second
  formatting.

- [#1032](https://github.com/mmd-toolkit/mmd-toolkit/pull/1032) [`6047bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6047bf6557af6948db3f0e4c893ea2f55ab841f3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting with `tabWidth: 0` that made mermaid.js reject a `stateDiagram`
  or a `requirementDiagram`: a line of directives before the `{` of a composite
  state, or inside a `class` statement, now keeps one space, so `%%{x}%%` between
  the lines `class a` and `c` is printed ` %%{x}%%`.

- [#1073](https://github.com/mmd-toolkit/mmd-toolkit/pull/1073) [`e41258e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e41258e90dcf73c7dc77ce4c4b3e6eedd5f9f8c5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - In `C4`, `class`, `er`, `gantt`, `journey`, `quadrant`, `requirement`,
  `sequence`, `state`, `timeline`, `treeView`, and `xychart` diagrams, remove the
  spaces and tabs at the end of the last line of an `accDescr { … }` block where a
  comment after U+2028 or U+2029 stands on the line of the `{`: a line `y  `
  before the `}` is printed `y`.

- [#1017](https://github.com/mmd-toolkit/mmd-toolkit/pull/1017) [`631d7ac`](https://github.com/mmd-toolkit/mmd-toolkit/commit/631d7ac5963ed4300dd480810fd2e5cb4be5e1a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting of a `requirementDiagram` that dropped the quotes of a name or a
  class before a line break, so that mermaid.js rejected the output: `element "e"`
  with `:::c` on the next line, then a U+2028 and a `%% c` comment, keeps `"e"`.

- [#1067](https://github.com/mmd-toolkit/mmd-toolkit/pull/1067) [`e404a45`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e404a45094276c267aa7cc936c246481d90396dc) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the space before a directive after the `}` of an `accDescr` block in
  `treeView` and `treemap`: `accDescr {x} %%{init: {}}%%` becomes
  `accDescr: x %%{init: {}}%%` instead of `accDescr: x%%{init: {}}%%`.

- [#1036](https://github.com/mmd-toolkit/mmd-toolkit/pull/1036) [`8391fae`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8391fae6eb755c5e9aaa4e2c0175638820982350) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of a `flowchart` subgraph name and of an `agentflow-beta` flow
  name where removing them breaks the diagram: `subgraph "1call"` was printed
  `subgraph 1call`, which mermaid.js rejects.

- [#921](https://github.com/mmd-toolkit/mmd-toolkit/pull/921) [`537e368`](https://github.com/mmd-toolkit/mmd-toolkit/commit/537e3683e351a7032669197015905e3ed5d3872d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the colon of a `radar` header that stands on the line after a hidden
  `%%{!…}%%` form: `radar-beta %%{!x}%%` followed by `:axis North` now prints no
  `:`, as after a directive.

- [#1054](https://github.com/mmd-toolkit/mmd-toolkit/pull/1054) [`a6dcde7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a6dcde7a2dabc277c63ecb5fafd92da87477617c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that changed again on a second run: in a `radar`, `cynefin`, or
  `gitGraph` diagram, `radar-beta%%{x y:title a }%% b` now gets its space before
  the comment on the first run, and so does `axis a["%%{x y"] axis b%% c`.

- [#1094](https://github.com/mmd-toolkit/mmd-toolkit/pull/1094) [`d0ba348`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d0ba34866c971aa8627d3696720a8d1b492fc17f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space between a directive and a form such as `%%{!x}%%`, which
  mermaid.js does not read as a directive, where the two end the line of a
  statement: `axis a %%{x}%% %%{!x}%%` is no longer printed as
  `axis a %%{x}%%%%{!x}%%`.

- [#1060](https://github.com/mmd-toolkit/mmd-toolkit/pull/1060) [`66fff29`](https://github.com/mmd-toolkit/mmd-toolkit/commit/66fff29fb5a0b0372b42b585028d27cd62016d7a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `accDescr` block that leaves the line of another statement in its final
  form at once: a `flowchart` with `A;accDescr {style:#x; ` (a space at the end)
  and `c}` on the next line now gives `A` and the block with its braces on lines
  of their own, where a second formatting changed the output.

- [#971](https://github.com/mmd-toolkit/mmd-toolkit/pull/971) [`ff09451`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ff094517f60fb18ef4e354188c2c0375921d9c04) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `direction` statement that stands on the line of an `end` on a line of
  its own, as in `end; x direction TB`, in `flowchart`, `swimlane`, and
  `agentflow` diagrams. Before, the indented line made mermaid.js reject the
  formatted diagram.

- [#1031](https://github.com/mmd-toolkit/mmd-toolkit/pull/1031) [`9b71f6b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9b71f6b88b41a6c85f391ce36468d19fdddabb1c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a space added after the `:` of a `stateDiagram` description that starts with
  `%%`, in a diagram with a `{` that some versions of mermaid.js read as a
  comment: after a line `%x state X {`, `A:%% c` was printed `A: %% c`, which
  those versions draw.

- [#1040](https://github.com/mmd-toolkit/mmd-toolkit/pull/1040) [`805bb86`](https://github.com/mmd-toolkit/mmd-toolkit/commit/805bb86961ba7752ac0b6bb584650f279c70eab0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `TB` in a `flowchart` where two subgraphs write one id in two ways, as an
  entity and its replacement or with `"` and `'` around an HTML attribute, which
  some versions of mermaid.js draw otherwise with `TD`: `flowchart TB` with an
  empty `subgraph "<b a="v">"[T]` and a `subgraph "<b a='v'>"[T]` that holds
  `direction LR` and `A --> B` was printed as `flowchart TD`.

- [#1084](https://github.com/mmd-toolkit/mmd-toolkit/pull/1084) [`2124361`](https://github.com/mmd-toolkit/mmd-toolkit/commit/212436127641dc8487795cd99b9cc525e1d9814e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the statement of a `treemap` that follows a directive with no `}%%` after
  an `accDescr {...}` block: `accDescr {d} %%{wrap x "a": 1` is no longer printed
  with `"a": 1` on a line of its own, where it became part of the description.

- [#920](https://github.com/mmd-toolkit/mmd-toolkit/pull/920) [`fe65445`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fe65445d03f57a52e873b544b2784b52309301a7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `venn` label that holds only a `;` that mermaid.js ignores, such as
  `set "style:#x"[ ; ]`, which was printed as `set "style:#x"[;]`, a text that
  mermaid.js rejects.

- [#899](https://github.com/mmd-toolkit/mmd-toolkit/pull/899) [`10ed44c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/10ed44cc76c10ed635bde4b571d74bcfb8a707ee) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that changed how a diagram is drawn where its `themeCSS` declares
  `white-space` without a selector: with `themeCSS: "white-space: pre;"`, the
  `pie` line `title A  b` was printed `title A b` and now stays `title A  b`.

## 0.11.1

### Patch Changes

- [#772](https://github.com/mmd-toolkit/mmd-toolkit/pull/772) [`8c3635c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8c3635c8547fce8e549b9ee9d0643a7df3a620da) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the text that mermaid.js 10.9.8 reads as an accessibility title or
  description in `pie` and `gitGraph` diagrams, so the row after
  `pie accDescr: %% note` and `accTitle:` stays `"a":1` instead of becoming
  `"a": 1`.

- [#864](https://github.com/mmd-toolkit/mmd-toolkit/pull/864) [`2f82cb2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2f82cb238a0e3265622515ace98cf2907dc3b3cb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `direction TD` in an `agentflow-beta` `flow` around a `flow` whose only
  member is the value of an `accTitle:` or `accDescr`, such as `accTitle: A` for a
  node `A`: 0.11.0 printed `TB`, which the dagre layout draws differently. Print
  `TB` where such a value in a `global` block, or in an earlier `flow`, takes the
  only node of the inner `flow` out of it.

- [#832](https://github.com/mmd-toolkit/mmd-toolkit/pull/832) [`6078fc9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6078fc92b6a11d9425673b5accce4d7dc31a9611) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` output that mermaid.js rejects, where directives, a `;`,
  and a comment follow a `click` statement: the line `%%{init: {}}%%;%%{wrap x`
  below `click A href click "/u"` is no longer indented where `%%{wrap}%% %% c`
  follows it.

- [#757](https://github.com/mmd-toolkit/mmd-toolkit/pull/757) [`1fad692`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1fad6920fceb4ab03a83e3bccead26ebf7b44f96) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Stop adding a space for a removed `;` before a comment after some
  `agentflow-beta` names that end with `end` or `global`:
  `connector I %%{x}%% end  ;%% c` becomes `connector I %%{x}%% end  %% c`.

- [#790](https://github.com/mmd-toolkit/mmd-toolkit/pull/790) [`4ff6f68`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4ff6f6833246c43d6c3ff7c6184bcfc146564f3b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep an `accDescr` block a block where writing it as `accDescr:` changed the
  description: after `A["style;"];` in a flowchart, `accDescr {`, U+2028, ` :#x;}`
  was printed as `accDescr: :#x;`, which mermaid.js reads as `:#x`.

- [#770](https://github.com/mmd-toolkit/mmd-toolkit/pull/770) [`41acba0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/41acba0fa777ed96fede81ed408c347cfb5a333d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` formatting of a flow or connector name that is empty or a
  click id, which mermaid.js then rejected or drew differently, or which changed
  again on the next run. For example, in
  `A-->click;style A fill: red;B:[#z];connector "" ;` the space before the last
  `;` now stays.

- [#745](https://github.com/mmd-toolkit/mmd-toolkit/pull/745) [`2d8e91e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2d8e91e8c77939f7e60079460dd5fd34c0654730) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the space before a comment after an `agentflow-beta` flow or connector name
  of just `end` or `global` that follows a directive: `connector %%{x}%%end %% c`
  becomes `connector %%{x}%%end%% c`.

- [#770](https://github.com/mmd-toolkit/mmd-toolkit/pull/770) [`41acba0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/41acba0fa777ed96fede81ed408c347cfb5a333d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` formatting of a flow or connector name such as `#x` that a
  directive, spaces, and a `;` follow, which mermaid.js then rejected. For
  example, in `A-->click;connector #x%%{y}%%  ;B` the spaces before the last `;`
  now stay.

- [#733](https://github.com/mmd-toolkit/mmd-toolkit/pull/733) [`3f5f048`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3f5f048a5d9a5ca82a3080dd2bb81d675581c5d4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow` formatting that moved `accDescr {}` off the line of a `global`
  or `flow` header and left the `;` after it behind, which mermaid.js reads as a
  new element: `flow S["t"]accDescr {};%%{init: {}}%%` was printed with
  `accDescr {};%%{init: {}}%%` under `flow S["t"]`, and is now printed with
  `accDescr {}%%{init: {}}%%` there.

- [#774](https://github.com/mmd-toolkit/mmd-toolkit/pull/774) [`81fcab8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/81fcab8275fcf86a0adff0616a13f4feceb217e0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` flow names on a line that a directive that is not closed
  joins to the next, or that ends in a no-break space after a `classDef` or
  `linkStyle` style, so that the line is printed as written: with `%%{x A` at the
  end of the line before, `flow F%%{s}%%G  ; B` was printed `flow F%%{s}%%G; B`.

- [#783](https://github.com/mmd-toolkit/mmd-toolkit/pull/783) [`b33e3f4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b33e3f42e7f9e8637b527c95b174b2753409c6a1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` lines where printing a space in place of a U+2028 or U+2029
  changed a label or made mermaid.js reject the output: in `B["style"];`, U+2028,
  `C[":#x;"]`, the label `:#x;` became `:#x`, and the character now stays.

- [#741](https://github.com/mmd-toolkit/mmd-toolkit/pull/741) [`e033b86`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e033b860973e93fa7e8e2c5d8b9984f2f8eed7a8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `agentflow-beta` flow or connector name that a removed `;` or a comment
  follows in its final form on the first formatting:
  `connector "x" %%{x}%%  ;%% c` becomes `connector x %%{x}%% %% c` at once.

- [#745](https://github.com/mmd-toolkit/mmd-toolkit/pull/745) [`2d8e91e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2d8e91e8c77939f7e60079460dd5fd34c0654730) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the quotes of an `agentflow-beta` flow or connector name that a directive
  follows: `flow "x" %%{x}%% ["T"]` becomes `flow x %%{x}%% ["T"]`.

- [#815](https://github.com/mmd-toolkit/mmd-toolkit/pull/815) [`e724fdd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e724fddac877a5fd25b51da2357cbe9dae1bbb2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format an `agentflow-beta` connector or flow name followed by `;`, a directive,
  and spaces in one run: `connector x  ;%%{y}%%  ` on a line that holds the text
  `style:#x` is now printed `connector x;%%{y}%%` at once.

- [#714](https://github.com/mmd-toolkit/mmd-toolkit/pull/714) [`0d0c915`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0d0c915d8580fdc499ee5cf27cda0eeec934a499) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` flow and connector names before a `;`, where formatting
  could drop a `;` that mermaid.js needs or take a second run to settle:
  `flow "" ;%% c` was printed `flow "" %% c`, which it rejects, and is now printed
  `flow "" ; %% c`.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` formatting around a `;`, and around whitespace or a
  directive beside it, where the output was rejected or read differently by
  mermaid.js, or changed again on the next run. For example, with
  `A[style:#x]; accDescr {d} flow #x;` on the line before `end;C[style:#z];;`, the
  flow was printed `flow #x;`, which mermaid.js rejects, and is now printed
  `flow #x`.

- [#790](https://github.com/mmd-toolkit/mmd-toolkit/pull/790) [`4ff6f68`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4ff6f6833246c43d6c3ff7c6184bcfc146564f3b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` lines that the formatter needed two runs for, or printed as
  text that mermaid.js rejects or reads differently, around a `;`, a style, an
  empty line before `end`, or a flow or connector name: `A[style:#x];connector;  `
  followed by `B` was printed with `connector;`, which mermaid.js rejects, and is
  now printed with `connector`.

- [#757](https://github.com/mmd-toolkit/mmd-toolkit/pull/757) [`1fad692`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1fad6920fceb4ab03a83e3bccead26ebf7b44f96) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace before an unclosed directive after an `agentflow-beta` flow
  or connector name, so `connector "x" %%{y` becomes `connector x %%{y`.

- [#759](https://github.com/mmd-toolkit/mmd-toolkit/pull/759) [`9229400`](https://github.com/mmd-toolkit/mmd-toolkit/commit/92294008660873e87a7ae01981e70c2c175408f2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep formatting from making mermaid.js read a name or value `title` as a diagram
  title in `sequenceDiagram`, `requirementDiagram`, and `venn-beta`:
  `A->>title:hello` is printed as `A ->> title:hello`, and an empty line follows a
  line that ends with the word, as in `A->>title:;`.

- [#800](https://github.com/mmd-toolkit/mmd-toolkit/pull/800) [`af6566a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/af6566a225cadd12b905c840a3afd6cc2edf0c3f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that some mermaid.js versions draw differently or not at all after
  two spaces before a `subgraph` name: `subgraph  constructor` stays as written
  instead of becoming `subgraph constructor`, and a `direction TD` that such a
  name makes matter stays `TD`.

- [#713](https://github.com/mmd-toolkit/mmd-toolkit/pull/713) [`952cdb6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/952cdb6c9c1cd079447783712e088c4295b3bce9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Stop printing a `C4` boundary that mermaid.js rejects where a comment follows
  its `{`: `accDescr {} { %% c` after `Boundary(b,"B")` was printed as
  `Boundary(b, "B") accDescr {} { %% c` and is now kept on its own line.

- [#764](https://github.com/mmd-toolkit/mmd-toolkit/pull/764) [`d262181`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d262181768292f7df42dbcb8276ec93b7a229032) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix forms of `C4` diagrams that needed a second formatting: a U+2028 or U+2029
  before a comment, and a directive beside the `;` after a description, as
  `accDescr { style:#x } %%{x}%% ;` becoming `accDescr: style:#x %%{x}%%;` at
  once.

- [#753](https://github.com/mmd-toolkit/mmd-toolkit/pull/753) [`f5f3144`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f5f31448a1fd343ab68ebb9e96d7a37be322281e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `accDescr { style:#x };` before a U+2028 and a comment as
  `accDescr: style:#x;` on the first formatting in a `C4` diagram, where no
  directive stands between the `}` and the comment and the line after the comment
  holds only the next statement. The braces of an `accDescr {` block that holds
  only such a comment are also indented at once where the block stands on the line
  of a boundary call that is written on one line.

- [#713](https://github.com/mmd-toolkit/mmd-toolkit/pull/713) [`952cdb6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/952cdb6c9c1cd079447783712e088c4295b3bce9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a C4 `title` or `accDescription` line with a directive right after the
  keyword and only directives and spaces after it, which was printed with part of
  the directive twice: `title%%{x}%%` with spaces became `title %%{x}%% %{x}%%`
  and is now kept as written.

- [#713](https://github.com/mmd-toolkit/mmd-toolkit/pull/713) [`952cdb6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/952cdb6c9c1cd079447783712e088c4295b3bce9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format in one pass the `C4` line after a comment that a U+2028 or U+2029
  separates from a boundary's `{` or from an `accDescr { }` block with a text,
  unless the comment's line holds `;;` or a `;` right after that `}`: after `{`,
  U+2028, and `%% c`, `System(a,"A")` becomes `System(a, "A")` at once.

- [#860](https://github.com/mmd-toolkit/mmd-toolkit/pull/860) [`e4f5460`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e4f546014f771a59617c0f66a60acab2eb03b876) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the backquotes of a `classDiagram` name that open in the middle of a word
  where the whole word is not read as a name: ``A --> c`lass` `` was printed
  `A --> class`, which mermaid.js rejects.

- [#868](https://github.com/mmd-toolkit/mmd-toolkit/pull/868) [`6977e45`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6977e4536b44bea7fc60894c80f96cec10ffd66c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the backquotes of a `classDiagram` name that an empty `accDescr` block or
  an `href` touches: ``A --> `B`accDescr{}`` was printed `A --> BaccDescr {}`,
  which mermaid.js rejects.

- [#769](https://github.com/mmd-toolkit/mmd-toolkit/pull/769) [`5558ecd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5558ecd3c86593e2c3c67543960a815ce862e383) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep touching parts of a cynefin line together when a space would make
  mermaid.js read a `;` it ignores, so `complex "style:"accDescr{# x %% y};` stays
  as written and still parses.

- [#773](https://github.com/mmd-toolkit/mmd-toolkit/pull/773) [`fa75ba5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fa75ba504486cc23fb27c91cb18026cf45198e42) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `accDescr { }` block on one line whose output changed on a second format:
  `accDescr {`, a U+2028 or U+2029, and `a b} %% c` are now printed
  `accDescr { a b } %% c` at once.

- [#762](https://github.com/mmd-toolkit/mmd-toolkit/pull/762) [`9527530`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9527530e317c6bf707b4693d4fc01a5e01812736) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep an ignored `;` out of the description, the title, and a name that ends in
  `click`, and keep the `;` members of a subgraph or a flow, when formatting an
  `accDescr` block, as in the `flowchart` line
  `A-->click;style A fill:#f00,stroke:red;accDescr {d};`, now printed as
  `A --> click;style A fill:#f00,stroke:red;accDescr: d;` with the description
  `d`.

- [#786](https://github.com/mmd-toolkit/mmd-toolkit/pull/786) [`f6a1725`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f6a172539f49abff22fadcf91f8a153427389d18) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a U+2028 or U+2029 before the `;` of an ER `style` or `classDef` statement
  together with the `;` also where the styles stay as written, as in
  `"A;style:#x" classDef c fill:red`, U+2029, `;`.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `;` of an entity that a directive parts from its name on a
  `sequenceDiagram` line with `style:#`, where a statement follows it:
  `loop style:#x%%{a}%%;;A->>B:hi;` is now printed
  `loop style:#x%%{a}%%;;A ->> B: hi;` instead of losing the `;` of `#x;`.

- [#876](https://github.com/mmd-toolkit/mmd-toolkit/pull/876) [`fac0707`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fac07072fcaa7f882be2ea31f48924df77fa554e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `erDiagram` attribute block or `subgraph` as a block also where its
  first line, such as `1A {`, or a line inside it made all of it stay as written:
  `1A subgraph s` and `B end` become `1A subgraph s`, `B`, and `end` on lines of
  their own.

- [#816](https://github.com/mmd-toolkit/mmd-toolkit/pull/816) [`5aea576`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5aea5768b0b4fe577a7bf4881f0faaa91ea9c7db) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the comment lines between an ER `style` or `classDef` statement and its `;`
  on a later line, and the directives beside them, which were removed with the
  `;`: `style A fill:red `, `%% c`, and `;` on three lines are printed as
  `style A fill: red` and `%% c`.

- [#818](https://github.com/mmd-toolkit/mmd-toolkit/pull/818) [`52edad2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/52edad23e90771e355543cef1b09710cc3192d68) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an ER `style` or `classDef` statement that ends with a directive and a
  space, with its `;` on a later line, being formatted so that the next line
  became a part of the style: an entity on that line left the diagram, and the
  text could stop being accepted.

- [#811](https://github.com/mmd-toolkit/mmd-toolkit/pull/811) [`789229a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/789229af76904ddf3ba3c105681f150367daa9be) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the closing `}` and `end` of an `erDiagram` subgraph on separate lines in
  one pass: `A { string x "a;b" } end` used to print `} end` first, and to move
  `end` to its own line only when formatted a second time.

- [#811](https://github.com/mmd-toolkit/mmd-toolkit/pull/811) [`789229a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/789229af76904ddf3ba3c105681f150367daa9be) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the formatting of an `erDiagram` subgraph `end;` followed by a no-break
  space or other whitespace than spaces and tabs: the `end` moved to a new line
  with its `;`, which mermaid.js rejects.

- [#846](https://github.com/mmd-toolkit/mmd-toolkit/pull/846) [`13239a3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/13239a3ee76f305635039e2123f11a820db808f1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a U+2028 or U+2029 after a `~` type of an `er` diagram where a space would
  let the type run on to a later `~`. `List~int~ a "x;"`, U+2028, and
  `List~str~ b` on one line were printed with a space, which mermaid.js reads as
  one attribute.

- [#854](https://github.com/mmd-toolkit/mmd-toolkit/pull/854) [`e8f1541`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e8f154146fa6a6f5a10344da865ad06cf433d94f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a line break in an `er` diagram where removing it would make a `~` type
  take in the text after it, so that mermaid.js rejects the formatted diagram:
  `List~int~` and `a "x~"` on two lines of an attribute block stay on two lines.

- [#789](https://github.com/mmd-toolkit/mmd-toolkit/pull/789) [`405b55a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/405b55ac031ab44ecd46c132f36b0f642defdad7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix flowchart, swimlane, and agentflow output that mermaid.js rejected or read
  differently, or that a second format changed, where formatting moved `end` or a
  description block to its own line, or removed a space before one. For example,
  `B["style:#x"];accDescr {x;y}end;` in a subgraph now stays on one line instead
  of becoming `accDescr: x;y`, which mermaid.js reads as `xy`.

- [#722](https://github.com/mmd-toolkit/mmd-toolkit/pull/722) [`c7f6641`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7f66410d806fb25d78f558191025d7ed0d7bff2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `flowchart` and `swimlane` lines where printing a space in place of a U+2028
  or U+2029 changed a label or a subgraph's title or id: in `B["style"];`, U+2028,
  `C[":#x;"]`, the label `:#x;` became `:#x`, and the character now stays.

- [#722](https://github.com/mmd-toolkit/mmd-toolkit/pull/722) [`c7f6641`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7f66410d806fb25d78f558191025d7ed0d7bff2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a link label next to U+2028 in one pass when a `style` statement moves to
  the next line, turning `A --`, U+2028, and `a --> B;style A fill:#f00;` into
  `A -- a --> B` in `flowchart` or `A -->|a| B` in `swimlane`, followed by
  `style A fill: #f00` on its own line.

- [#761](https://github.com/mmd-toolkit/mmd-toolkit/pull/761) [`39e471b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/39e471b4cfd649aa70c10c32afee154cdf4d0869) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an error that stopped the formatting of a `flowchart`, `agentflow`, or
  `swimlane` diagram with a line such as `end;B-->click;C` or
  `end;subgraph "S" accDescr {}`.

- [#733](https://github.com/mmd-toolkit/mmd-toolkit/pull/733) [`3f5f048`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3f5f048a5d9a5ca82a3080dd2bb81d675581c5d4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `flowchart` line that needed two runs to settle where two `end` on it have
  a tab or several spaces between them, after blocks on the line of a header:
  `subgraph "style:#x"accDescr {};accDescr {};end  end` is now split into lines at
  once.

- [#815](https://github.com/mmd-toolkit/mmd-toolkit/pull/815) [`e724fdd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e724fddac877a5fd25b51da2357cbe9dae1bbb2d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the id of a `flowchart` or `swimlane` subgraph with a name such as
  `style:#x` that `;` and spaces follow: `subgraph style:#x;` with spaces after it
  is now printed as `subgraph style:#x` followed by one space, instead of losing
  the spaces. A name of several words, as `subgraph style:#x y;  `, is now printed
  `subgraph style:#x y` at once, without a second run that drops the `;`.

- [#761](https://github.com/mmd-toolkit/mmd-toolkit/pull/761) [`39e471b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/39e471b4cfd649aa70c10c32afee154cdf4d0869) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `flowchart` subgraph line as written, such as `subgraph "S"accDescr {}`
  followed by a space or `subgraph  S` with two spaces, where removing the
  whitespace would change an id that the diagram names: with `click S href "u"`
  after `end`, the first had been printed as `subgraph S` with `accDescr {}` below
  it. 0.11.0 began to print it so because only the id of the subgraph changes, but
  a statement that names the id then finds another thing: mermaid.js 10.9.8 gave
  the frame of the formatted diagram the class `clickable`, which the written one
  does not have.

- [#850](https://github.com/mmd-toolkit/mmd-toolkit/pull/850) [`23b7ed0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/23b7ed08efa6f389de94ec9cc13ca2712121ead4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format an `accDescr { }` block, or an ER attribute block, that a direction line
  follows in one pass, also a `%% direction` line written over two lines:
  `accDescr %%{x}%%`, a line break, `{a} %% direction`, a line break, and `TB` are
  now printed as `accDescr%%{x}%%: a` and `%% direction TB` at once, instead of on
  a second format.

- [#817](https://github.com/mmd-toolkit/mmd-toolkit/pull/817) [`8dc373a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8dc373aaac6a8ce9a5771345cb01eb9ee8d39c5f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format in one pass an `accDescr` block with a line break between two directives
  before its `{`, which a second formatting used to change: `accDescr %%{x}%%`
  with `%%{y}%% { D }` on the next line, in an `architecture-beta` diagram, is now
  printed `accDescr%%{x}%%%%{y}%%: D` at once. In a `treeView-beta` diagram, the
  first formatting used to change what mermaid.js reads there.

- [#780](https://github.com/mmd-toolkit/mmd-toolkit/pull/780) [`9cb30e4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9cb30e4c9fc6b52900ebb16e050bbac0cf6ed5a0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `accDescr {`, U+2028 or U+2029, and `direction}` as `accDescr: direction`
  at once, instead of on a second format.

- [#880](https://github.com/mmd-toolkit/mmd-toolkit/pull/880) [`6bc3871`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6bc387186ae8dab3a044ff0f0bd35307df697942) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `direction` value on the line after a directive and a `;` that
  mermaid.js ignores in one run in `classDiagram`, `erDiagram`,
  `requirementDiagram`, and `stateDiagram-v2`: in a `classDiagram`,
  `style:#a direction %%{init: {}}%%;`, a line break, and `LR` is printed
  `style:#a direction %%{init: {}}%%;LR`, without the space before `LR` that the
  next run used to remove.

- [#812](https://github.com/mmd-toolkit/mmd-toolkit/pull/812) [`cf1f9c5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cf1f9c58c64479411f91afc3580f7fb7cefc18dc) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `cynefin` or `radar` header whose `:` a comment starting with `%%{`
  follows in one pass: `cynefin-beta%%{x}%%:%%{%%{y}%%z` is printed
  `cynefin-beta %%{x}%% %%{%%{y}%%z`.

- [#808](https://github.com/mmd-toolkit/mmd-toolkit/pull/808) [`f83bc3a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f83bc3a8b8c07067c8bf4552072ef8118fa0522e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format `x["style:#x"]-->direction; end; end` in a flowchart, swimlane, or
  agentflow diagram in one pass, without the `;` after `direction` that further
  formatting used to remove.

- [#735](https://github.com/mmd-toolkit/mmd-toolkit/pull/735) [`f1ffe7f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f1ffe7fd09b3578daf74437d9b86511cd48dac7d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `mindmap` or `kanban` line that ends in whitespace other than spaces
  and tabs, such as a no-break space or a U+2028, in one pass: `a (x)` followed by
  one in a `mindmap` is printed `a(x)` at once, not only when formatted again.

- [#746](https://github.com/mmd-toolkit/mmd-toolkit/pull/746) [`3c3893f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3c3893f4dce014377a35f211baeec57e85a97e73) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a whitespace-only list on a later line after `includes` or `excludes` in
  `gantt`, also after a comment, so mermaid.js can read it (previously
  `includes\n\n`, now `includes\n \n`).

- [#878](https://github.com/mmd-toolkit/mmd-toolkit/pull/878) [`ceeb3ff`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ceeb3ff7fc56bc240d57dbc3511c13cc93557ac5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements around a `gantt` `includes` or `excludes` statement with a
  blank list on lines of their own: `inclusiveEndDates excludes  %%{x}%%` becomes
  `inclusiveEndDates` and `excludes  %%{x}%%` on two lines.

- [#730](https://github.com/mmd-toolkit/mmd-toolkit/pull/730) [`b8b975d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b8b975dec8e945422ef2075e954f044572b6e2f0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `gantt` and `journey` sections whose colons were lined up past `printWidth`,
  only on a second formatting, or not where the lines fit: each line now counts as
  it is printed, such as `: a1, a2` for `:a1,a2`.

- [#769](https://github.com/mmd-toolkit/mmd-toolkit/pull/769) [`5558ecd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5558ecd3c86593e2c3c67543960a815ce862e383) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `accDescr` formatting in `flowchart`, `swimlane`, and `agentflow` diagrams
  so a top-level line such as `A-->click;style A fill:red;B:[ #z];accDescr {d};`
  prints as `A --> click;style A fill: red;B:[#z];accDescr: d;` in one pass. So do
  such a line of an `agentflow` `global` whose `end` moves to the next line and a
  block over several lines that `;end` follows.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `;` members of `flowchart` and `swimlane` subgraphs and of
  `agentflow-beta` flows where formatting splits a line at an `accDescr` block or
  before `end`, by keeping the line or its spacing as written, as where
  `A accDescr {` is followed by `};B-->click;` in a subgraph, or in
  `subgraph s;A-->click;B[style];C:[ #x];accDescr{d};end;`. This also keeps
  together a line whose split would leave a `;` that the next formatting moves to
  a line of its own, or that mermaid.js 10.9.8 would draw differently because a
  subgraph is named `;`.

  > **NOTE:**\
  > Overturned in 0.12.0: where no subgraph or flow has the id `;`,
  > such a line is formatted where only a `;` that nothing is drawn for would be
  > lost, and in `swimlane` and `agentflow-beta` also where one would be added.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `fill:#f00,stroke:red` as written in `flowchart`, `swimlane`, and
  `agentflow-beta` diagrams where printing `fill: #f00, stroke: red` would make
  the last `;` of `accDescr {};` after `subgraph s;`, `flow s;`, or a nested `end`
  an extra member of a subgraph or a flow, or where mermaid.js 10.9.8 would draw
  it differently because a subgraph is named `;`.

  > **NOTE:**\
  > Overturned in 0.12.0: in `swimlane` and `agentflow-beta` diagrams
  > where no subgraph or flow has the id `;`, it is printed
  > `fill: #f00, stroke: red` there too.

- [#772](https://github.com/mmd-toolkit/mmd-toolkit/pull/772) [`8c3635c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8c3635c8547fce8e549b9ee9d0643a7df3a620da) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the blank line after a statement on the header line, or the space at the
  end of a line, when an ignored `;` or a directive follows a hidden form.
  mermaid.js 11.7.0 and later reject `pie accTitle: %%{! style:#x}%%;` with
  neither before `"a":1`.

- [#769](https://github.com/mmd-toolkit/mmd-toolkit/pull/769) [`5558ecd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5558ecd3c86593e2c3c67543960a815ce862e383) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent a `cynefin` statement that starts on the line of the header and runs over
  several lines by one step at the first format when it moves to a line of its
  own: `complex` after `cynefin-beta:`, with `"A"` and `"B" %%{!x}%%` on the
  following lines, was indented one space too many.

- [#739](https://github.com/mmd-toolkit/mmd-toolkit/pull/739) [`d2566cc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d2566cc55950062e33ad22f7f0049747b0dcf8ce) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `kanban` label of only spaces and tabs as written where no id stands
  before it: `[   ]` was printed `[ ]`, which could give two columns the same id
  and draw their cards more than once.

- [#766](https://github.com/mmd-toolkit/mmd-toolkit/pull/766) [`72c7260`](https://github.com/mmd-toolkit/mmd-toolkit/commit/72c72603b2828a56548b82c9a037b9c461f393c2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space after a `%%` that follows U+2028 or U+2029 at the end of a
  `kanban` line that holds a `;`: without it, mermaid.js reads `a;b`, U+2028, and
  `%%` as a column named `a;b %%`, and `S[x;]` took two runs to format.

- [#869](https://github.com/mmd-toolkit/mmd-toolkit/pull/869) [`1fd11a7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1fd11a7096b42ab88c3cf11f6eac6ab5c4f15c14) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting changing what a `sequence` diagram draws, as for
  `participant A@{`, `style} as x:[#59](https://github.com/mmd-toolkit/mmd-toolkit/issues/59);`, where 0.11.0 moved the `}` to a line of
  its own and the participant `x:` was then drawn as `x:;`. Such a data block is
  now kept as written.

- [#817](https://github.com/mmd-toolkit/mmd-toolkit/pull/817) [`8dc373a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8dc373aaac6a8ce9a5771345cb01eb9ee8d39c5f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that lost a `;` of an `accDescr` text after a label holding
  `style:#` on its line, when a directive ends that line, in flowchart, swimlane,
  agentflow, `erDiagram`, `radar-beta`, and `xychart` diagrams:
  `axis a["style:#x"] accDescr %%{x}%%` with `{ D; }` on the next line is now
  printed on two lines, `axis a["style:#x"]` and `accDescr%%{x}%%: D;`.

- [#851](https://github.com/mmd-toolkit/mmd-toolkit/pull/851) [`2f20fa6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2f20fa61189d47c8f8c085dd86f390419fbcf853) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the line break between `direction` and its value in a `classDiagram`,
  `erDiagram`, `requirementDiagram`, or `stateDiagram-v2` where one line would
  give another direction, lose the statement on a later line, or fail when it is
  formatted again. `direction`, a line break, and `LR direction TB` became
  `direction LR direction TB`, which mermaid.js reads as `TB`.

- [#792](https://github.com/mmd-toolkit/mmd-toolkit/pull/792) [`be7214f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/be7214f734207daa06556a4d2c0361f01c314a06) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `block`, `erDiagram`, and `requirementDiagram` diagrams where formatting
  wrote a space for a U+2028 or U+2029 and lost a `;` or a relationship: with
  `x["style:#x"] end`, U+2028, and `y["a;b"]`, the label was drawn as `ab`, and
  the separator is now kept.

- [#789](https://github.com/mmd-toolkit/mmd-toolkit/pull/789) [`405b55a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/405b55ac031ab44ecd46c132f36b0f642defdad7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `flowchart` or `agentflow-beta` line that formatting split, or whose `;`
  it removed, after a number followed by `accTitle` or `accDescr` where the next
  statement starts with `:`, which mermaid.js then rejected: `A-->1accDescr;:` now
  keeps both statements on one line.

- [#789](https://github.com/mmd-toolkit/mmd-toolkit/pull/789) [`405b55a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/405b55ac031ab44ecd46c132f36b0f642defdad7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `flowchart` or `agentflow-beta` line that formatting split after a number
  followed by `click`, as in `1click`, which mermaid.js then rejected:
  `x["style:#x"]-->1click; B;` now keeps both statements on one line.

- [#780](https://github.com/mmd-toolkit/mmd-toolkit/pull/780) [`9cb30e4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9cb30e4c9fc6b52900ebb16e050bbac0cf6ed5a0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `accDescr { }` block that lost its description after formatting: in
  `accDescr {`, U+2028 or U+2029, and `"direction LR"}`, the character is now kept
  instead of printed as a space, which made the line a direction line.

- [#801](https://github.com/mmd-toolkit/mmd-toolkit/pull/801) [`81d7fcc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/81d7fcc3e4cf84b90efba527a6e22208cf959068) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the rest of a `pie` or `gitGraph` diagram as written where mermaid.js
  10.9.8 reads it in another way: from a directive inside a directive, from a
  hidden YAML block where formatting would change what that version reads, or
  after an empty `accTitle:` or `accDescr:` line that takes the first line of a
  statement over several lines. For example, `"a" : 1` below `%%{%%{x}%%y}%%` is
  no longer printed as `"a": 1`.

- [#786](https://github.com/mmd-toolkit/mmd-toolkit/pull/786) [`f6a1725`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f6a172539f49abff22fadcf91f8a153427389d18) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an agentflow label such as `A[x`, U+2028, `%% direction LR`, a line break,
  and `]`: print the line or its statement as written instead of printing the
  character as a space, which made mermaid.js reject the text or read a direction
  from it.

- [#754](https://github.com/mmd-toolkit/mmd-toolkit/pull/754) [`a55f495`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a55f495ef150e1da8093472dc25782fff9dfb741) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space after `[` in an `architecture` label that starts with a quote
  without a partner, so that the quote does not start a string that reads on into
  later lines: `service s[ "open ]` is printed `service s[ "open]`, not
  `service s["open]`.

- [#780](https://github.com/mmd-toolkit/mmd-toolkit/pull/780) [`9cb30e4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9cb30e4c9fc6b52900ebb16e050bbac0cf6ed5a0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a description that was lost when formatting turned it into a direction:
  `accDescr { x direction }` before a line that starts with a direction such as
  `LR` now keeps its braces, instead of being printed as `accDescr: x direction`.

- [#713](https://github.com/mmd-toolkit/mmd-toolkit/pull/713) [`952cdb6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/952cdb6c9c1cd079447783712e088c4295b3bce9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format in one pass a line that a closed directive and a no-break space or a
  similar character end, which a second formatting used to change: a
  `sequenceDiagram` `accTitle:%%{x}%%` with such a character keeps the next line
  apart, and a flowchart `accDescr:` with it joins the next line at once.

- [#723](https://github.com/mmd-toolkit/mmd-toolkit/pull/723) [`1ffad3f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1ffad3f7cbce316d2c2aef5f426a7ecaa4acb792) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a color as written where the CSS of the diagram compares by value an
  attribute that holds it, in the styles of a diagram such as `flowchart` or
  `venn-beta` and in a sequence `rect` or `box`: with `[stroke="#ABC"]`,
  `style A stroke: #ABC` no longer becomes `style A stroke: #abc`. To give each
  color one spelling, 0.9.0 began to print hexadecimal colors in lower case with a
  space after each comma of a color function, and 0.11.0 to drop the spaces inside
  its parentheses, but each change could stop such a selector from matching.
  Colors are still printed that way where no selector compares an attribute that
  holds them.

- [#769](https://github.com/mmd-toolkit/mmd-toolkit/pull/769) [`5558ecd`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5558ecd3c86593e2c3c67543960a815ce862e383) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `cynefin` or `radar` header readable when removing its colon would join
  it to the statement, or a `cynefin` header to a `;`, after directives are
  removed: `radar-beta%%{x y:%%{wrap}%%axis a["b;"]` now keeps its colon instead
  of printing `radar-beta%%{x y%%{wrap}%%axis a["b;"]`.

- [#807](https://github.com/mmd-toolkit/mmd-toolkit/pull/807) [`2343da3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2343da34e14a485b41526c1ee5cf505da80b0644) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an ER or `treeView` diagram that lost the U+2028 or U+2029 at the start of a
  name, where an `accDescr` block with a directive and a comment line stand around
  it: `accDescr {%%{init: {}}%%a}`, the character, and `%% c` are now kept as
  written instead of printed with `accDescr:`.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a U+2028 or U+2029 of a `flowchart`, `swimlane-beta`, `agentflow-beta`,
  `erDiagram`, or `requirementDiagram` line where a space would let a later
  `direction` decide how mermaid.js reads the line: `B-->click;`, U+2028,
  `direction TB` was printed as `B --> click; direction TB`, which is read without
  the link, and `direction LR`, U+2028, `[direction TB]`, in a subgraph or in an
  ER or requirement diagram, as `direction LR [direction TB]`, which is read as
  `TB`; both now keep the U+2028.

- [#751](https://github.com/mmd-toolkit/mmd-toolkit/pull/751) [`6cd2f1a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6cd2f1aea17bf3e3454efb5044f731a604898fe6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a directive line at column one after a line that ends with `title`, as a
  name or a value, in `requirementDiagram` and `venn-beta`: indented below
  `a - satisfies -> title`, `%%{y}%%` made mermaid.js reject the formatted
  diagram.

  > **NOTE:**\
  > Overturned in 0.12.0: such a line is indented again where an empty
  > line stands before it.

- [#833](https://github.com/mmd-toolkit/mmd-toolkit/pull/833) [`5489add`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5489addd99eddaaaa4285da9be325c1e78eb0a86) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `flowchart`, `swimlane`, and `agentflow-beta` formatting that changed a
  label where an `end` shares its line with other statements:
  `B["style:"];end;C[#x;]` no longer gets a space before `end`.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `flowchart`, `agentflow-beta`, or `sequenceDiagram` block where a line
  break beside `end` made mermaid.js reject the formatted diagram or give a
  `subgraph` another id: `A->>B: style:#x;;autonumber %%{b}%%; end %% c;` in a
  `loop` is now kept on one line.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `flowchart`, `swimlane`, or `agentflow-beta` block where moving `end` to
  its own line, or leaving out a `;` after it, lost a `;` that mermaid.js lists in
  a `subgraph` or a `flow`: `s["style:#y;"];; %%{init: {}}%% end;` in a `subgraph`
  is now kept on one line.

  > **NOTE:**\
  > Overturned in 0.12.0: where no subgraph or flow has the id `;`,
  > `end` moves to its own line there, since nothing is drawn for the `;` that is
  > lost.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `sequenceDiagram` block where moving `end` to its own line lost the `;` of
  a value: `accDescr {style:#x;} end;` in a `loop` is now kept on one line.

- [#786](https://github.com/mmd-toolkit/mmd-toolkit/pull/786) [`f6a1725`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f6a172539f49abff22fadcf91f8a153427389d18) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a U+2028 or U+2029 before a `:` of an ER `style` or `classDef` statement
  where a direction follows on its line, as in `style A x:y,`, U+2028, and
  `:direction LR`: keep the character, which was printed as a space and turned the
  line into a direction.

- [#797](https://github.com/mmd-toolkit/mmd-toolkit/pull/797) [`b412aa4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b412aa400650061a7e73c40695ea96ca5c165e31) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an ER or state statement over several lines that formatting turned into a
  direction, which dropped its styles or what it declared: `classDef c`, a line
  break, and `direction LR` in a state diagram now keeps the line break instead of
  being printed as `classDef c direction LR`.

- [#804](https://github.com/mmd-toolkit/mmd-toolkit/pull/804) [`7b7b2c8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7b7b2c8a583c30fec7dc573ccbe1ee7f110ae36a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix titles, accessibility text, and names of slices changed by formatting
  multiline `pie` labels and `gitGraph` strings in mermaid.js 10.9.8: a later line
  `accTitle : x":1` stays as written instead of becoming `accTitle : x": 1`.

- [#863](https://github.com/mmd-toolkit/mmd-toolkit/pull/863) [`acfe3c2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/acfe3c2ba0f7d35f17710013dfbef57ae20980ce) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Stop a `;` inside a directive from keeping a `flowchart` or `swimlane` comment
  line after a U+2028 or U+2029 on the line of the statement before it where the
  diagram ends with a `;`. `A`, U+2028, `%% c`, a line break, `%%{a;}%%`, a line
  break, and `;` now formats at once to `A`, `%% c`, and `%%{a;}%%` on lines of
  their own, which took 0.11.0 two formattings.

- [#840](https://github.com/mmd-toolkit/mmd-toolkit/pull/840) [`916c474`](https://github.com/mmd-toolkit/mmd-toolkit/commit/916c4740b794eed0e4d1c15ae8920804ac2bca77) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that added one more space on every run after a `%%{` directive
  that is not closed, where an `end`, a `}`, or, in braces without other text,
  another directive follows it: `B["style:#x"]; %%{x y end;C[#p;]` now keeps its
  one space.

- [#837](https://github.com/mmd-toolkit/mmd-toolkit/pull/837) [`be45a18`](https://github.com/mmd-toolkit/mmd-toolkit/commit/be45a1898281e701f80abc83f61a10829bc33bd3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `flowchart` and `swimlane` formatting that added one more space before an
  `end` on every run: on a line that is kept as written, `end; end;` now keeps its
  one space.

- [#786](https://github.com/mmd-toolkit/mmd-toolkit/pull/786) [`f6a1725`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f6a172539f49abff22fadcf91f8a153427389d18) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `%% direction LR` after another statement on its line in ER, requirement,
  and state diagrams, such as after the closing brace of a multi-line `accDescr`
  block or of an empty attribute block: it stays on that line instead of moving to
  a line of its own, where it is a comment, so that the direction was lost or a
  value on the next line was read as an entity or a state.

- [#747](https://github.com/mmd-toolkit/mmd-toolkit/pull/747) [`a53f9ce`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a53f9ce4e48c0efb907d4c416ade3ad18327b3e4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a line of `%%` the same on the first and the second formatting where a
  removed `;`, a no-break space, U+2028, or U+2029 stands before it: in a sequence
  diagram, `; %%` with a space at the end, below `autonumber`, is printed `%%`.

- [#747](https://github.com/mmd-toolkit/mmd-toolkit/pull/747) [`a53f9ce`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a53f9ce4e48c0efb907d4c416ade3ad18327b3e4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space after `%%` on the line below an `accTitle:;` or `accDescr:;`
  whose `;` mermaid.js ignores, in `sequenceDiagram`, `stateDiagram`,
  `xychart-beta`, `gantt`, and `journey`. Below `accDescr {style:#x} accTitle:;`,
  a line `%%` with a space after it was printed without the space, and mermaid.js
  read `%%` as the accessibility title.

- [#851](https://github.com/mmd-toolkit/mmd-toolkit/pull/851) [`2f20fa6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2f20fa61189d47c8f8c085dd86f390419fbcf853) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a node such as `%%b`, or a `%% direction` line that sets the direction of a
  `subgraph`, on the line of an `accDescr { }` block: `accDescr %%{x}%%{a} %%b`
  was split before `%%b`, which removed the node from a `flowchart`.

- [#801](https://github.com/mmd-toolkit/mmd-toolkit/pull/801) [`81d7fcc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/81d7fcc3e4cf84b90efba527a6e22208cf959068) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix accessibility text that mermaid.js 10.9.8 reads differently after `pie` and
  `gitGraph` diagrams are formatted: a later label line `accTitle: x":1` stays as
  written instead of becoming `accTitle: x": 1`.

- [#740](https://github.com/mmd-toolkit/mmd-toolkit/pull/740) [`97226a5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/97226a5f1ea5cf4d1330d8d5f6f7a41ca0d1353a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `"` written against the `=` of a thick link or of an EBNF rule where a
  space would change what mermaid.js reads in an HTML tag, in `flowchart`,
  `swimlane`, `block`, and `railroad`: in a `flowchart` after `A["<a"]`,
  `B =="y"==> C` was printed `B == "y" ==> C`, which changes the link text from
  `'y'` to `y`, and is now printed `B =="y" ==> C`.

- [#725](https://github.com/mmd-toolkit/mmd-toolkit/pull/725) [`88a69a6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/88a69a6ffd6a44dc4093171312dc448e0a5c1648) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the single quotes of a string, or add no quotes to a text, where mermaid.js
  would read the added double quote as part of an HTML attribute and draw the
  diagram differently: after `title <a` in a pie chart with the labels `'x=' : 1`
  and `'c>' : 2`, the first keeps its single quotes and the second is printed
  `"c>": 2`.

- [#744](https://github.com/mmd-toolkit/mmd-toolkit/pull/744) [`cbca313`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cbca31368af1f67a324a10dc69936bfc00f29df0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces after a comment that is only `%%` once its directive is removed,
  so that the `flowchart` line `%%%%{x}%% ` keeps its last space instead of
  becoming `%%%%{x}%%`, which mermaid.js can reject or draw differently.

- [#807](https://github.com/mmd-toolkit/mmd-toolkit/pull/807) [`2343da3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2343da34e14a485b41526c1ee5cf505da80b0644) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a state diagram line that formatting turned into a direction: in
  `A : x; accDescr {`, U+2028 or U+2029, and `} direction LR`, the character is
  now kept inside the empty block.

- [#831](https://github.com/mmd-toolkit/mmd-toolkit/pull/831) [`2efef6b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2efef6b94fa23e3e72e301cb5f1bbc661f27c43b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the rest of a `pie` or `gitGraph` diagram as written from a string with an
  escaped quote that mermaid.js 10.9.8, which reads no escape, may read past. For
  example, the lines `"A\":1`, `":2`, and `accDescr: " :3` of a `pie` chart are no
  longer changed.

- [#754](https://github.com/mmd-toolkit/mmd-toolkit/pull/754) [`a55f495`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a55f495ef150e1da8093472dc25782fff9dfb741) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep quotes and the link labels that hold them, or where that is not enough the
  whole diagram, as written if formatting would change which `"` mermaid.js reads
  as `'` in an HTML tag. In an `architecture` diagram between `title <a` and
  `accTitle: z">`, the formatter now prints `service s["abc="]` where 0.11.0
  printed `service s[abc=]`.

- [#797](https://github.com/mmd-toolkit/mmd-toolkit/pull/797) [`b412aa4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b412aa400650061a7e73c40695ea96ca5c165e31) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an ER or state diagram that lost the styles of a `classDef` or `style`
  statement ending with `direction` when formatting dropped its `;` before a line
  such as `LR`: `classDef c x:y,:direction;`, a line break, and `LR` now keeps the
  `;`.

- [#859](https://github.com/mmd-toolkit/mmd-toolkit/pull/859) [`89485d1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/89485d133d1b285bad5044ccc3a1bc1177d6d62f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `TD` of a `direction` statement in a flowchart or `swimlane` diagram,
  and the `TB` of a `flowchart` header, where the other word changes the figure in
  some versions of mermaid.js because a `subgraph` has a `direction` only in a
  later `subgraph` with its id. For example, the outer `direction TD` now stays
  around two `subgraph S` of which only the second has `direction TB`.

- [#756](https://github.com/mmd-toolkit/mmd-toolkit/pull/756) [`5eca1a5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5eca1a5724dbf4c4483f2b11b41543392121e1ef) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the line of an event unindented after the word `section` in a `timeline`
  when a `;` that mermaid.js ignores follows the word: below
  `accDescr {style:#x} section;`, the line `: e` was indented, which mermaid.js
  rejects.

- [#793](https://github.com/mmd-toolkit/mmd-toolkit/pull/793) [`0b6fe42`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0b6fe42cd9503d6a69d10eef44b5192e694cfcf1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `treemap` diagram where formatting changed which rows are children of a
  section with a `;` in its name on the header line: `treemap-beta "A;"`, a line
  break, and `"B": 1` is now printed with `"A;"` on a line of its own, and `B`
  stays beside it.

- [#718](https://github.com/mmd-toolkit/mmd-toolkit/pull/718) [`f940157`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f940157d27178ebc12206e2b3ae3fa69b1bc03f2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `flowchart` and `swimlane` output that mermaid.js rejects for a directive
  between a link label and its node: `A -->|a|%%{init: {}}%%B` was printed
  `A -->|a| %%{init: {}}%% B`, and is now `A -->|a| %%{init: {}}%%B`.

- [#718](https://github.com/mmd-toolkit/mmd-toolkit/pull/718) [`f940157`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f940157d27178ebc12206e2b3ae3fa69b1bc03f2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `swimlane` or `agentflow` link label beside a no-break space in one run:
  a `swimlane` `A -- a --> B` with one before `a` is printed `A -->|a| B` at once.

- [#720](https://github.com/mmd-toolkit/mmd-toolkit/pull/720) [`ec871b9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ec871b9bb4c69ee6d823e0dcf6eab6d78182071f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a mindmap root on the header line with a `;`, a directive, or a comment line
  after a line separator, so that formatting again no longer indents the nodes
  below it further or leaves text that mermaid.js rejects: `mindmap r;` is now
  printed as `mindmap` and `r;` on a line of its own.

- [#883](https://github.com/mmd-toolkit/mmd-toolkit/pull/883) [`3811f69`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3811f69637b6b191ab7a229c2b8f36d0fb16053c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that took seconds for a `mindmap` with thousands of comment lines
  that hold only `%%` and a space.

- [#797](https://github.com/mmd-toolkit/mmd-toolkit/pull/797) [`b412aa4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b412aa400650061a7e73c40695ea96ca5c165e31) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an ER attribute block that formatting made mermaid.js reject: in `A {`,
  U+2028, `int id "direction LR;"`, U+2028, and `}`, the attribute is now printed
  on a line of its own instead of on the line of the `{`.

- [#710](https://github.com/mmd-toolkit/mmd-toolkit/pull/710) [`9f5efc9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9f5efc983846475e701b3878f3ed0834a6eb0ed4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space of a line of `%%` and a space in more places where mermaid.js
  would read the printed `%%` as a part of the diagram, in `timeline`, `journey`,
  `gantt`, `sequence`, `class`, `state`, `requirement`, `quadrant`, `xychart`,
  `usecase`, `pie`, `gitGraph`, `treemap`, `railroad`, and Venn diagrams: for the
  lines `accTitle:`, `%% `, and `Sales` of a sequence diagram, 0.11.0 printed `%%`
  without the space, which mermaid.js rejects.

- [#735](https://github.com/mmd-toolkit/mmd-toolkit/pull/735) [`f1ffe7f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f1ffe7fd09b3578daf74437d9b86511cd48dac7d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces after a `%%` in one formatting where it took two: on a line that
  starts with a no-break space, and after a U+2028 or a U+2029 that is printed as
  a line break. In a `mindmap`, `a[x]`, a U+2028, and `%% ` are now printed as
  `a[x]` and `%%` at once.

- [#874](https://github.com/mmd-toolkit/mmd-toolkit/pull/874) [`a9f214d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a9f214d4c6989416f9f2943b70e92ce6b59d5910) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a space before the value of a `direction` that ends with a `;` mermaid.js
  ignores in a `classDiagram` or `stateDiagram-v2`: `style:#a direction;`, a line
  break, and `LR` became `style:#a direction;LR`, which gives no direction.

- [#797](https://github.com/mmd-toolkit/mmd-toolkit/pull/797) [`b412aa4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b412aa400650061a7e73c40695ea96ca5c165e31) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a U+2028 or U+2029 that each format repeated once more at the end of an ER
  `style` or `classDef` statement before a comment line, as in
  `"n;m" style n fill:red`, U+2029, a line break, and `%% c`.

- [#802](https://github.com/mmd-toolkit/mmd-toolkit/pull/802) [`e53ff72`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e53ff72e0f91ba72ed729f3223859575c9bc9476) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a line that an `end` leaves for a line of its own in one pass in two
  forms: `end%%{x}%%;` ends its line with `end %%{x}%%` after
  `A-->click;B["style:#x;"];C;` (flowchart and swimlane diagrams) or
  `participant P@{ "style":"x:#y;" };` (sequence diagrams), and
  `A-->B["style:#x;"] ; end;` (flowchart, swimlane, and agentflow) ends with `];`.

- [#859](https://github.com/mmd-toolkit/mmd-toolkit/pull/859) [`89485d1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/89485d133d1b285bad5044ccc3a1bc1177d6d62f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `direction TD` before a `direction LR` statement of the same `subgraph`
  or `flow` as `direction TB`; in some diagrams it stayed `direction TD`.

- [#798](https://github.com/mmd-toolkit/mmd-toolkit/pull/798) [`b930183`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b93018378c513f552a0ef77f6201f82f5ac92cd4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Stop adding a space at every format between a directive with no `}%%` and the
  directive after it: `A %%{wrap:x %%{wrap}%% --> B` now stays as it is, where
  each format printed one more space after `x`.

- [#820](https://github.com/mmd-toolkit/mmd-toolkit/pull/820) [`2ff12ba`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2ff12ba32a74093ac38964f9e32f6d0fe2ca1a53) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` output that a second formatting changed, where a directive
  stands on the line of `end` after a `click` statement: of the lines
  `click A href click "/go"`, `;`, and `%%{wrap}%% end`, the `;` line is now left
  out at once.

- [#826](https://github.com/mmd-toolkit/mmd-toolkit/pull/826) [`3654a1f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3654a1fb610acad27677a9437f060cd3e350143e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that a second formatting changed, where a directive that is not
  closed stands before something that is printed on another line, such as the
  `end` or `}` that closes a block: `%%{wrap x end` is printed `%%{wrap x` and
  `end` on two lines, without a space after `x`.

- [#800](https://github.com/mmd-toolkit/mmd-toolkit/pull/800) [`af6566a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/af6566a225cadd12b905c840a3afd6cc2edf0c3f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that mermaid.js rejects when a quoted `subgraph` name touches an
  `accDescr` block on a line that is printed as written: `subgraph "S"accDescr {`
  keeps its quotes instead of becoming `subgraph SaccDescr {`.

- [#853](https://github.com/mmd-toolkit/mmd-toolkit/pull/853) [`3326c3f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3326c3f12251f240a01dbffcd8850b172d09c589) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix quotes in `architecture-beta`, C4, `classDiagram`, `gitGraph`, `mindmap`,
  and `wardley-beta` diagrams, and spaces and line separators in `mindmap`
  diagrams, that took two formats to add or drop where printing moves a text to
  another line: `gitGraph %%{init: {}}%% branch "a"` is now printed with
  `branch a` at once.

- [#718](https://github.com/mmd-toolkit/mmd-toolkit/pull/718) [`f940157`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f940157d27178ebc12206e2b3ae3fa69b1bc03f2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of a `flowchart`, `swimlane`, or `agentflow` link label that
  stays between two arrows and touches one of them, where the statement is kept as
  written: `A -- "box"-->  B` in such a statement was printed `A -- box-->  B`,
  which a `flowchart` draws with the label `bo`, and now stays as written.

- [#805](https://github.com/mmd-toolkit/mmd-toolkit/pull/805) [`b5325ee`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b5325ee9b0a8025f8490edace0d8f7af8b3424e0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `railroad` comments and headers that changed on a second formatting: `style`
  followed on the next line by `=terminal(/*v*/": #");` becomes
  `style = terminal(/*v*/ ": #");` in one pass, and comments beside expanded calls
  reach their final lines at once.

- [#795](https://github.com/mmd-toolkit/mmd-toolkit/pull/795) [`01c0c37`](https://github.com/mmd-toolkit/mmd-toolkit/commit/01c0c37e70da6e319e5c7a0d0d16e5b36069e131) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `railroad` description block that made mermaid.js reject the diagram or
  lose the rules after it: with `%%{!style}%% accDescr` before it, a
  `{x} %%{!p}%% a=terminal(":#");` on the next line now stays there.

- [#749](https://github.com/mmd-toolkit/mmd-toolkit/pull/749) [`cfb5201`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cfb52015525c0566fc78db6534a39fde01a77ebf) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `railroad` lines that hold `style` or `classDef` and `#`:
  `style::='x', 'z> #';` is printed `style = "x", 'z> #';` in one pass, and
  `style::='z#';;` stays as written instead of becoming text that mermaid.js
  rejects.

- [#760](https://github.com/mmd-toolkit/mmd-toolkit/pull/760) [`1c84b57`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1c84b57bf2b4e2fbfc28b56f4c77c335e1fd733d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `railroad` formatting that could hide part of a rule or make a diagram
  invalid by changing which `;` mermaid.js ignores: in `style::="a#" (*x*;)`
  followed by the line `"z" (*end*);`, `::=` now stays, since printing `=` would
  extend the comment into the next line.

- [#809](https://github.com/mmd-toolkit/mmd-toolkit/pull/809) [`c965819`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c9658193bcaf3856c657d7f4631b6a8ae18d2b3c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Break the calls of a `railroad` rule that follows a broken call on its line in
  one pass: `b=optional(terminal(": #"));` after a rule with `style` is broken
  over lines at once, where 0.11.0 reached this form only on the third formatting.

- [#795](https://github.com/mmd-toolkit/mmd-toolkit/pull/795) [`01c0c37`](https://github.com/mmd-toolkit/mmd-toolkit/commit/01c0c37e70da6e319e5c7a0d0d16e5b36069e131) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print EBNF, ABNF and PEG sequences and choices, EBNF exceptions and IR calls in
  a `railroad` rule whose `)` stands on a line of its own in one pass where the
  line holds `style`: `(*style*)b=(":"|"#"` followed by `);` becomes
  `(*style*)b = (":" | "#");`, where 0.11.0 first left `);` on its line.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that a second formatting changed, around a `;` or a U+2028 line
  separator in `flowchart`, `erDiagram`, `agentflow`, `classDiagram`,
  `stateDiagram`, `block`, and `sequenceDiagram`: for example,
  `A->>B: [#35](https://github.com/mmd-toolkit/mmd-toolkit/issues/35);; end; end` closing two loops is now printed as `A ->> B: [#35](https://github.com/mmd-toolkit/mmd-toolkit/issues/35);;` and
  two `end` lines at once.

- [#763](https://github.com/mmd-toolkit/mmd-toolkit/pull/763) [`e06b4a2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e06b4a203cbe1775dd18f115072bb42c48f0cf3d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix more U+2028 and U+2029 line separators that only a second formatting
  changed, on a line that loses a `;` or is split into statements: in a
  `sequenceDiagram`, `A->>B`, U+2028, and `: foo; C->>D: style x:#f00;` is now
  printed `A ->> B: foo` and `C ->> D: style x:#f00;` at once.

- [#777](https://github.com/mmd-toolkit/mmd-toolkit/pull/777) [`0a7d1c2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0a7d1c2f805351476dab91ae5528021eb64e7447) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a U+2028 or U+2029 line separator that a second formatting changed on a line
  from which the first one moved an `end` or an `else` to a line of its own: in a
  `sequenceDiagram` loop, `A->>B`, U+2028, and `: [#35](https://github.com/mmd-toolkit/mmd-toolkit/issues/35);; end # style:#x;` is now
  printed with `A ->> B: [#35](https://github.com/mmd-toolkit/mmd-toolkit/issues/35);;` at once.

- [#865](https://github.com/mmd-toolkit/mmd-toolkit/pull/865) [`2d4cde2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2d4cde22ed202ed833468c9a85ea6c3fd065b8ad) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `sequence` diagram with `style` and `:#` taking two formattings to settle
  when formatting starts a new line before the `:#`, after a `;` or at the `}` of
  a data block: `participant A;participant B as style:#x` now prints
  `participant B as style: #x` at once, where 0.11.0 printed `style:#x` first.

- [#798](https://github.com/mmd-toolkit/mmd-toolkit/pull/798) [`b930183`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b93018378c513f552a0ef77f6201f82f5ac92cd4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `cynefin` header with a colon beside a directive in one pass:
  `cynefin-beta%%{wrap:x: %%{wrap}%%complex "style:#x;"` becomes
  `cynefin-beta %%{wrap:x %%{wrap}%% complex "style:#x;"` at once, where the first
  format left out the space after `cynefin-beta`.

- [#789](https://github.com/mmd-toolkit/mmd-toolkit/pull/789) [`405b55a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/405b55ac031ab44ecd46c132f36b0f642defdad7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements of a `flowchart` or `agentflow-beta` on lines of their own
  after a node id, a `subgraph` or `flow` name, or a `style`, `classDef`, or
  `linkStyle` value that only ends in a reserved word, such as `a-click`,
  `_click`, or `fill:x-click`: `A-->a-click; B;` is now printed as two lines
  instead of one. The line was kept because mermaid.js reads `click` before a line
  break as a keyword, so statements stayed joined also where the word is only part
  of a longer name or value, which needs no such care; now only a word that
  mermaid.js reads by itself keeps its line, such as the `click` of `A-->1click`.

- [#738](https://github.com/mmd-toolkit/mmd-toolkit/pull/738) [`960ed32`](https://github.com/mmd-toolkit/mmd-toolkit/commit/960ed32559bd28334e54922a509d0ec9defe0fd5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `stateDiagram` output that mermaid.js draws differently: after a line of
  only spaces, a `{` that a `%%` comment touches, as in `{%% c`, and the `{ Y };`
  of a state whose name holds `style:#x` now stay on their own line.

- [#738](https://github.com/mmd-toolkit/mmd-toolkit/pull/738) [`960ed32`](https://github.com/mmd-toolkit/mmd-toolkit/commit/960ed32559bd28334e54922a509d0ec9defe0fd5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `stateDiagram` composite state in one run where a directive ends the
  line of its name: `state X %%{x}%%`, a line that holds only U+2028, and `{ Y }`
  are now printed as `state X %%{x}%% {` at the first formatting, not the second.

- [#738](https://github.com/mmd-toolkit/mmd-toolkit/pull/738) [`960ed32`](https://github.com/mmd-toolkit/mmd-toolkit/commit/960ed32559bd28334e54922a509d0ec9defe0fd5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a U+2028 or a U+2029 at the start of the line of an empty `stateDiagram`
  body after a comment, as before a body with statements: after `state X %% c`, a
  line of U+2028 and `{}` stayed as written, and is now printed `{}`.

- [#738](https://github.com/mmd-toolkit/mmd-toolkit/pull/738) [`960ed32`](https://github.com/mmd-toolkit/mmd-toolkit/commit/960ed32559bd28334e54922a509d0ec9defe0fd5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `stateDiagram` output that mermaid.js rejects for an empty composite state
  with a comment or a directive before its `{`: `state X %% c`, a line of only
  spaces, and `{}` were printed with an empty line, and are now printed without
  it.

- [#724](https://github.com/mmd-toolkit/mmd-toolkit/pull/724) [`60dfe3f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/60dfe3fe864bcd00652211ac88ae084128b224b2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `%%` touching the `:` of a `state` description or transition label that is
  outside every `{ }` block: `A :%% c` was printed `A: %% c`, which mermaid.js
  10.9.8 and 11.7.0 draw differently, and is now printed `A:%% c`.

- [#734](https://github.com/mmd-toolkit/mmd-toolkit/pull/734) [`8840585`](https://github.com/mmd-toolkit/mmd-toolkit/commit/884058558a2c03bde17632dffa1d631e516e4dec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix spacing and line breaks that made mermaid.js reject a `flowchart`,
  `swimlane`, or `agentflow` diagram or change how it reads a `;` in a value. For
  example, `A-->click;style A fill:red;B["a:b"]-->C#35;` now formats as
  `A --> click;style A fill: red;B["a:b"]-->C#35;`.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `subgraph "S"accDescr {` together in `flowchart` and `swimlane` when the
  next line is `};B;%%x`, where the formatter used to print `subgraph S` with the
  block below it. Version 0.11.0 moved a block touching the name to its own line
  when that preserved the subgraph's id, but here the `;` after `}` became an
  extra member and mermaid.js 10.9.8 rejected the result. The formatter now keeps
  the block with the header where moving it would add that member, and still
  prints `subgraph "S"accDescr {}` as `subgraph S` with the block below it.

  > **NOTE:**\
  > Overturned in 0.12.0: in a `swimlane` diagram where no subgraph has
  > the id `;`, `subgraph S` is printed with the block below it again.

- [#877](https://github.com/mmd-toolkit/mmd-toolkit/pull/877) [`a451150`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a451150ea6cab8767af89ef2dc1178ad8c2f5716) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the spaces and tabs at the end of the last line of an `accDescr` text also
  where a directive line follows it inside a `subgraph` or an `agentflow` `flow`
  or `global` body, or a comment line inside a `subgraph`: there, `a  ` before
  `%% c` is now printed `a`.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `direction TD` as `direction TB` also where a link reaches a `flowchart`
  subgraph by its generated id: in `subGraph0-->Z`, `subGraph0` is the id of
  `subgraph "S"accDescr {} accDescr {}`, and version 0.11.0 kept the `TD` of the
  subgraph around it.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `flowchart` line such as
  `style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;` as written where
  another statement names the subgraph, since spacing the style or splitting the
  line would change its id.

- [#722](https://github.com/mmd-toolkit/mmd-toolkit/pull/722) [`c7f6641`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7f66410d806fb25d78f558191025d7ed0d7bff2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `flowchart` or `swimlane` `subgraph` line with an empty `accDescr {}`
  after a title whose output changed on a second format:
  `subgraph S[t]accDescr {};%%{x}%%`, whose first output mermaid.js 10.9.8
  rejected, now puts `accDescr {} %%{x}%%` on the next line.

- [#781](https://github.com/mmd-toolkit/mmd-toolkit/pull/781) [`bf99761`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bf9976163e2290e7f95b623f15f26812d97b4884) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the id of a `flowchart` or `swimlane` subgraph named by an accessibility
  statement in another subgraph, so that with `accDescr: subGraph0` the earlier
  `subgraph  S` keeps both spaces instead of becoming `subgraph S`.

- [#718](https://github.com/mmd-toolkit/mmd-toolkit/pull/718) [`f940157`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f940157d27178ebc12206e2b3ae3fa69b1bc03f2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `swimlane` link in its written form before a line break or a run of
  spaces that formatting preserves, as in `A -- a -->` with `B` on the next line,
  previously printed as `A -->|a|` with `B` on the next line, which mermaid.js
  rejects.

- [#826](https://github.com/mmd-toolkit/mmd-toolkit/pull/826) [`3654a1f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3654a1fb610acad27677a9437f060cd3e350143e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` output that a second formatting changed, where a `;`
  follows a `click` statement: `click A href click "/go" ;%%{wrap}%% end` is now
  printed at once without the `;` and the space before it.

- [#772](https://github.com/mmd-toolkit/mmd-toolkit/pull/772) [`8c3635c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8c3635c8547fce8e549b9ee9d0643a7df3a620da) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format `timeline` titles and sections in one pass when a directive follows an
  ignored `;`, so `accDescr {style:#x} title;%%{init: {}}%%` with `: e` on the
  next line becomes `title; %%{init: {}}%% : e` at once instead of on the second
  formatting.

- [#710](https://github.com/mmd-toolkit/mmd-toolkit/pull/710) [`9f5efc9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9f5efc983846475e701b3878f3ed0834a6eb0ed4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a timeline period that is the word `title` or `section` with events on later
  lines, which was printed with indented lines that mermaid.js reads as a title or
  a section and rejects: the lines `section` and `: e` now keep `: e` at the first
  column.

- [#856](https://github.com/mmd-toolkit/mmd-toolkit/pull/856) [`b61c97d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b61c97dc2e1933a08eca07421a706726b8210b24) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `title` that took two formattings to settle, in diagram types such as
  `pie` and `radar-beta`, where a directive follows two or more spaces or tabs:
  `title    %%{init: {}}%% ;` is now printed `title %%{init: {}}%%;` at once.

- [#858](https://github.com/mmd-toolkit/mmd-toolkit/pull/858) [`21d6639`](https://github.com/mmd-toolkit/mmd-toolkit/commit/21d6639348a142c32dfe7a360567928592f74029) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `title`, `accTitle:`, or `accDescr:` line that took two formattings to
  settle where a `%%` comment touches a directive after a no-break space or a
  similar character, in diagram types such as `pie` and `radar-beta`: the
  `%%{x}%%%%{y}%%` at the start of such a line is now printed `%%{x}%% %%{y}%%` at
  once.

- [#875](https://github.com/mmd-toolkit/mmd-toolkit/pull/875) [`1585992`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1585992db982063aba7d77f502f08b87f46ecaff) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the indentation of a `treemap` or `treeView` `accDescr` block whose `{` line
  starts with a directive: its `}` stands under that line, with the text one level
  further in. For example, under `  %%{init: {}}%% {` the `}` was printed at the
  start of the line and is now indented by two spaces.

- [#855](https://github.com/mmd-toolkit/mmd-toolkit/pull/855) [`8dfa947`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8dfa9476f95cd316cab7e6c226c931a29a179ea9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format an `accTitle:` or `accDescr:` line of a `usecase-beta` diagram whose
  directive touches the colon in one run: `accTitle:%%{x}%% T` becomes
  `accTitle: %%{x}%% T`, where the first run printed two spaces after the colon.

- [#775](https://github.com/mmd-toolkit/mmd-toolkit/pull/775) [`56acd84`](https://github.com/mmd-toolkit/mmd-toolkit/commit/56acd84fff85198a6253e133387a90f5292d14c9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `usecase-beta` stereotypes, `accTitle:` lines, and `accDescr:` lines that
  start with U+2028 or U+2029, a directive on the same line, and a comment line:
  formatting removed that character where mermaid.js needs it, so the output was
  rejected or showed another title or description.

- [#862](https://github.com/mmd-toolkit/mmd-toolkit/pull/862) [`1d359d3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1d359d3d3e8a02a36768d8f1c163fd6429a95c89) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `accTitle:` or `accDescr:` line of a use case diagram that took two
  formattings to settle where a no-break space, a U+2028, or a U+2029 stands
  before a directive that starts the text: `accTitle:%%{x}%%T` with a no-break
  space after the `:` is now printed `accTitle: %%{x}%% T` at once.

- [#768](https://github.com/mmd-toolkit/mmd-toolkit/pull/768) [`965400e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/965400e80b88ac13c073357d179c5b43e4c93dc6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space where a `usecase-beta` stereotype needs it to preserve quotes or
  a final `>`, as in `<< role key="staff" >>` becoming `<< role key="staff">>` and
  `<< role > >>` becoming `<<role > >>`.

- [#796](https://github.com/mmd-toolkit/mmd-toolkit/pull/796) [`996e570`](https://github.com/mmd-toolkit/mmd-toolkit/commit/996e570ee44779b29b8c52a544e40d21637f5602) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an error on formatting, or on formatting twice, a `usecase-beta` stereotype
  where a directive stands before the `>>` on the line after a comment line that
  follows U+2028 or U+2029: in `<<x`, U+2028, `%% c`, a line break, and
  ` %%{x}%%>>`, the space before the directive now stays.

- [#796](https://github.com/mmd-toolkit/mmd-toolkit/pull/796) [`996e570`](https://github.com/mmd-toolkit/mmd-toolkit/commit/996e570ee44779b29b8c52a544e40d21637f5602) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `usecase-beta` stereotype that starts with an ignored `;` in one pass,
  as in `A[style:#a] << ; x>>` becoming `A[style:#a] <<;x>>`.

- [#791](https://github.com/mmd-toolkit/mmd-toolkit/pull/791) [`7696e7a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7696e7a9494691f93d599f8cc1d6c0dd10d2c41a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep U+2028 or U+2029 in `usecase-beta` stereotype padding when removing it
  would change the text left after mermaid.js ignores semicolons. In
  `actor A << x style:#a`, U+2029 and `>>, B << y; >>`, formatting now preserves
  the stereotype `y;` of `B` instead of changing it to `y`.

- [#775](https://github.com/mmd-toolkit/mmd-toolkit/pull/775) [`56acd84`](https://github.com/mmd-toolkit/mmd-toolkit/commit/56acd84fff85198a6253e133387a90f5292d14c9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `usecase-beta` stereotype with a trailing `;` or `;;` in one pass, even
  next to a directive, as in `<< x style:#a  ;  %%{x}%%>>` becoming
  `<<x style:#a ;%%{x}%%>>`.

- [#723](https://github.com/mmd-toolkit/mmd-toolkit/pull/723) [`1ffad3f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1ffad3f7cbce316d2c2aef5f426a7ecaa4acb792) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a quoted hexadecimal color in a `venn-beta` `style` changing again on the
  second formatting: `style A fill: "#ABC"` is now printed `style A fill: #abc` at
  once, instead of `style A fill: #ABC` first.

- [#794](https://github.com/mmd-toolkit/mmd-toolkit/pull/794) [`4314ad2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4314ad2a2f5e9736f5cb055037aa9e911616ad28) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the property of a `venn-beta` `style` in one formatting where a statement
  after it on its line has a `;` in a directive: in
  `style A fill:#abc title T%%{x;}%%`, `fill:#abc` is now printed `fill: #abc` at
  once, not on the second formatting.

- [#794](https://github.com/mmd-toolkit/mmd-toolkit/pull/794) [`4314ad2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4314ad2a2f5e9736f5cb055037aa9e911616ad28) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `venn-beta` `style` statement that ends with `;` before a line of `%%`
  alone, which formatting turned into a diagram that mermaid.js rejects:
  `style A fill:#abc x;` is now printed there as `style A fill: #abc x`.

- [#794](https://github.com/mmd-toolkit/mmd-toolkit/pull/794) [`4314ad2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4314ad2a2f5e9736f5cb055037aa9e911616ad28) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep formatting from adding spaces beside an ignored `;` between `title` and its
  text in a `venn-beta` diagram, which changed the title that mermaid.js reads:
  after a `style` statement on its line, `title ;x` is no longer printed
  `title ; x`.

- [#783](https://github.com/mmd-toolkit/mmd-toolkit/pull/783) [`b33e3f4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b33e3f42e7f9e8637b527c95b174b2753409c6a1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces before the `}` of a `wardley-beta` pipeline as written where the
  text up to it stays as written, as in `---  } %%{!one}%% %%{!two}%%`: each
  formatting added one more space there.

## 0.11.0

### Minor Changes

- [#653](https://github.com/mmd-toolkit/mmd-toolkit/pull/653) [`adc33a7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/adc33a79ceac0783b417dd4fcb51ceda7e6a8a97) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the directives that end an `agentflow-beta` flow or connector name with
  one space before them where whitespace is written: `flow F   %%{init: {}}%% [T]`
  becomes `flow F %%{init: {}}%% ["T"]`. Earlier versions took the name to run
  through the directive, so they kept or removed that whitespace by what followed,
  though mermaid.js removes the directive before it reads the name.

- [#653](https://github.com/mmd-toolkit/mmd-toolkit/pull/653) [`adc33a7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/adc33a79ceac0783b417dd4fcb51ceda7e6a8a97) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `[` of a title and the `@{` of a data block right after an agentflow
  flow or connector name also where it holds an empty string or `click`:
  `connector I "" J [T]` becomes `connector I "" J["T"]`. Since 0.5.0 only a name
  of one part had this, as mermaid.js drops some parts of a longer one, though it
  also trims the end of the name. The space that ends a `click` id stays, as in
  `flow F click G [T]`.

- [#662](https://github.com/mmd-toolkit/mmd-toolkit/pull/662) [`8137f43`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8137f438e143ad13badfc070f6c6893a9e86b786) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space in the gaps of `agentflow` style, class, and click statements:
  `style A  fill:red` becomes `style A fill: red`. The gaps had been kept because
  the grammar takes exactly one whitespace character there, so one diagram could
  hold both forms. Only the spaces that change the drawing stay, such as in
  `linkStyle 0  stroke:red`.

- [#729](https://github.com/mmd-toolkit/mmd-toolkit/pull/729) [`27028f3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/27028f3126401cf160ae2cdf08538255b00e4314) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print every text of a call in a C4 diagram in quotes, and a name such as an
  alias without them: `Rel(a, b, "L", "T", Described,)` becomes
  `Rel(a, b, "L", "T", "Described",)`, and `Person("h#i", "G")` becomes
  `Person(h#i, "G")`. Since 0.8.0 some texts, such as a label, had been printed in
  quotes, and others, such as the description of a relationship, left as written
  because the examples of mermaid.js do not write those, so one call could mix
  texts with and without quotes. Now all texts of a call have quotes.

- [#612](https://github.com/mmd-toolkit/mmd-toolkit/pull/612) [`e8001a0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e8001a07e07235d2e90bf8e7f55811440283f4d5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - End the line after an `accDescr` block with a text in a C4 diagram also where
  empty blocks follow it: `accDescr {D}accDescr {}Person(a, "A")` becomes
  `accDescr: D` and `accDescr {}Person(a, "A")` on two lines.

- [#630](https://github.com/mmd-toolkit/mmd-toolkit/pull/630) [`4d3426b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4d3426b40f61b6011f005923a8c44013ec486779) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs as one space in more texts that mermaid.js draws
  the same, such as `gitGraph` tags, `cynefin-beta` labels, named C4 texts,
  `kanban` and `mindmap` icons and classes, `eventmodeling` titles and `accDescr:`
  lines, `box` texts after some colors, the text after a quoted string in a style
  or after a `%%{ … }%%` that is no directive, `ishikawa` lines with a directive,
  titles and `sequenceDiagram` texts with a `<`, and title and accessibility lines
  that hold a `;`, start with a directive, or have one cut by a U+2028 or U+2029:
  `commit tag: "release   one"` becomes `commit tag: "release one"`. Earlier
  versions kept them as a part of the text (since 0.6.0 for a `<`), though the
  drawing does not show them. They still stay where it does.

- [#654](https://github.com/mmd-toolkit/mmd-toolkit/pull/654) [`6b52e0b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6b52e0b9cc8825808dcd2a411f931805c302cec2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `}` of a `@{ ... }` block of several lines on its own line also where
  it follows the text, as in `label: Alpha }`, and indent each such block of a
  statement that holds several. Earlier versions left the `}` there because a line
  break can change a literal text, and left such statements as written because the
  second block starts on a line that the first one moves, so the blocks of one
  diagram looked different. They still stay after such a text, as with `|+`, and
  where blocks touch each other.

- [#654](https://github.com/mmd-toolkit/mmd-toolkit/pull/654) [`6b52e0b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6b52e0b9cc8825808dcd2a411f931805c302cec2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space inside each end of a one-line `@{ ... }` that holds a directive
  or starts as `---x`, and after the `{` of an `erDiagram` block that stays on one
  line: `A@{---x}` becomes `A@{ ---x }`. Version 0.5.0 began to print these spaces
  and left such a block without them, to keep the text of a directive and to print
  a block that starts with `---` as one over several lines. mermaid.js reads both
  the same with the spaces, and the text of a directive still stays as written.

- [#569](https://github.com/mmd-toolkit/mmd-toolkit/pull/569) [`b82e23a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b82e23a8edb489d7c2b451c9b1092d38cd74966e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of empty lines inside an `accDescr { … }` block or the `@{ … }`
  metadata of a `usecase` diagram as one, and none at its start or its end.
  Earlier versions kept them (in an `accDescr` block as a part of the text), so a
  block could open with an empty line or hold two in a row. Runs between lines of
  text stay where mermaid.js reads the lines as the name of a node, as in a
  `subgraph`.

- [#638](https://github.com/mmd-toolkit/mmd-toolkit/pull/638) [`3ad80dc`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3ad80dc602f226c1794a56c80226a3abc342bffd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent `accDescr { … }` blocks under their keyword in more places: in a
  `subgraph` or an agentflow `flow`, with an unclosed directive or no `}`, after a
  comment or a directive that stands before the `{`, and on the header line of a
  `classDiagram`. Earlier versions left such lines as written, as moving a line
  can change the text that mermaid.js reads (since 0.10.0 beside an unclosed
  directive), or printed them out of line (since 0.3.0 for a `{` on its own line,
  0.9.0 for `treemap`). A line whose move changes that text still stays, such as
  the second line of text in a `subgraph`.

- [#681](https://github.com/mmd-toolkit/mmd-toolkit/pull/681) [`8266133`](https://github.com/mmd-toolkit/mmd-toolkit/commit/82661331987a48673b187d5052ff59034706047b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `direction TD` as `direction TB` inside flowchart, swimlane, and agentflow
  diagrams. Earlier versions kept it because mermaid.js keeps the written word in
  its data, but it draws both the same. `TD` stays in a subgraph or a `flow` where
  some versions of mermaid.js draw the two differently.

- [#649](https://github.com/mmd-toolkit/mmd-toolkit/pull/649) [`bd23378`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bd23378118118e60876bbd3a59b849bb79d67880) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `accTitle:` or `accDescr:` that follows another statement on its line,
  with a text `direction …` on the next line, on a line of its own in ER and
  requirement diagrams. Since 0.9.0 the line had been kept because mermaid.js
  reads an indented `accTitle: direction LR` as a direction, so two statements
  shared a line. The title now starts at the first column, where it is read as a
  title.

- [#626](https://github.com/mmd-toolkit/mmd-toolkit/pull/626) [`9f8b217`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9f8b217ce09b6b01ae42db60ade76f72387b2301) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a directive that ends a line, in most diagram types, and
  after one between two parts of a line: `A --> B%%{wrap}%%` becomes
  `A --> B %%{wrap}%%`, and `A %%{wrap}%%--> B` becomes `A %%{wrap}%% --> B`.
  Earlier versions left the whitespace there as written because mermaid.js can
  read it as a part of the text (since 0.6.0 beside a directive that holds a `;`
  or a line break), and 0.6.0 also removed a space that you had written after one,
  to leave no second space before a word. A directive still touches where the
  space would change the diagram, as in `note %%{init: {}}%%for A "t"`.

- [#612](https://github.com/mmd-toolkit/mmd-toolkit/pull/612) [`e8001a0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e8001a07e07235d2e90bf8e7f55811440283f4d5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent directives with the statements in more places: after a trailing comment
  in `classDiagram` and C4 diagrams, and the lines of a multi-line directive that
  all start with `*`, as ` * a` under `  %%{x`. Earlier versions kept them as
  written, so they stayed behind while the statements around them moved.

- [#627](https://github.com/mmd-toolkit/mmd-toolkit/pull/627) [`bacbc2b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bacbc2bd247071f06191554d46ac0ecdba09d95f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive on a line of its own where it stands before a closing `}` or
  `end`, or on one line with the header or the next statement in diagrams such as
  `info`, `pie`, and `gitGraph`: `info %%{wrap}%%accDescr {}` is now printed as
  three lines. Earlier versions left it on the line of that statement, where it
  read as a note on it, though a directive sets options of the whole diagram.

- [#606](https://github.com/mmd-toolkit/mmd-toolkit/pull/606) [`162337c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/162337c1996a063eddb5f72569026aabfab4ea82) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print empty braces without spaces inside them, also those of an entity, a state,
  a `usecase` metadata block, or a one-line `accDescr` block that hold only
  directives: `A { }` becomes `A {}`, and `A@{ }` becomes `A@{}`. The space was
  printed to match filled braces (since 0.6.0 for `@{ }`), but it stood beside an
  empty `accDescr {}` without one. A `class` body keeps `{ }`, since some versions
  of mermaid.js reject `class A {}`.

- [#680](https://github.com/mmd-toolkit/mmd-toolkit/pull/680) [`8e971e8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8e971e83a237b58ce4bac167d5708a9c8bc6080e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between the `:` or `,` around an empty item in `journey` and
  `gantt` data and in the arguments of a `click` call: `A: 3: a,,b` becomes
  `A: 3: a, , b`, and `f(x,,y)` becomes `f(x, , y)`. Since 0.6.0 such arguments
  were left as written, so the calls of one diagram could differ, and the marks of
  such data ran together. Data that ends in an empty item still ends at its last
  mark.

- [#622](https://github.com/mmd-toolkit/mmd-toolkit/pull/622) [`ccbef26`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ccbef268317c0fc0332e2adb52a56af54cc27c8f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a color of an `erDiagram` style in lower case also where a no-break space
  or another wide space follows it. Version 0.9.0 began to print colors in lower
  case and took that character for a part of the color, so equal colors were
  printed in two ways. A color with more text after the character stays as
  written.

- [#613](https://github.com/mmd-toolkit/mmd-toolkit/pull/613) [`88f2533`](https://github.com/mmd-toolkit/mmd-toolkit/commit/88f25332ec4fc6266dc15dce5bc4a75a2400bfd1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format styles also where a comment or a directive stands before them in an
  `erDiagram`, where a directive or a U+2028 stands after them in a `treemap`, or
  where a comment line or a directive breaks them over lines in a `state` or
  `block` diagram: `style A %%{x}%% fill:red` becomes `style A %%{x}%% fill: red`.
  Earlier versions left these as written (since 0.6.0 for `state` and `block`,
  0.7.0 for `treemap`), because formatting them can change what mermaid.js reads.
  An ER style with a comment or a directive among its values, and a statement that
  keeps a `;` on a line, still stay.

- [#636](https://github.com/mmd-toolkit/mmd-toolkit/pull/636) [`7161b87`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7161b87ee5939d85ce0d568b804d8dfc1cb71210) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the nesting of the lines in an `eventmodeling` `data` or `note` body, such
  as a line that stands two spaces deeper than the line above it. Since 0.3.0
  every line was given the same indentation, which removed the nesting of JSON,
  lists, and prose. The body is now moved as a whole.

- [#665](https://github.com/mmd-toolkit/mmd-toolkit/pull/665) [`c0f22ef`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c0f22ef5f4c6a5f08e54be57d6e7119ec22da8ba) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the frame keywords and the entity types of `eventmodeling` in the short
  spellings of the documentation, and frame numbers with two digits:
  `timeframe 1 event A` becomes `tf 01 evt A`. Earlier versions kept them because
  mermaid.js keeps the written words in its data, but it draws them the same. A
  number that the text also writes with another count of zeros stays as written.

- [#592](https://github.com/mmd-toolkit/mmd-toolkit/pull/592) [`c98f6bb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c98f6bbc64165d1c5a354710fc4620f188d37e44) Thanks [@ota-meshi](https://github.com/ota-meshi)! - End the output with a line break also where the text ends right after a `%%{`
  that is not closed. Nothing had been added there because mermaid.js reads the
  line break as a part of the directive, but it draws the same with it. A text
  that ends inside a string that is not closed still gets none.

- [#645](https://github.com/mmd-toolkit/mmd-toolkit/pull/645) [`bb692ae`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bb692ae5a66247e72653f425c815b35b6082c130) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the colon after a `radar-beta` or `cynefin-beta` header where a closed
  directive stands before it too: `radar-beta%%{wrap}%%:` becomes
  `radar-beta %%{wrap}%%`. Since 0.6.0 the colon had been left out right after the
  header word only, so the same diagram came out in two forms.

  > **NOTE:**\
  > Overturned in 0.12.0: a form such as `%%{!x}%%` written apart from
  > the directive keeps one space from it where the colon is left out, as in
  > `radar-beta %%{x}%% %%{!x}%%`.

- [#633](https://github.com/mmd-toolkit/mmd-toolkit/pull/633) [`68fe153`](https://github.com/mmd-toolkit/mmd-toolkit/commit/68fe153471858936908dd3648472db9ba4ad4d95) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop a `;` that mermaid.js ignores after the `}` or the `end` of a block, and in
  a `style` or `classDef` line before a directive or a U+2028 (in an ER diagram,
  after a directive that touches the style, which is then spaced as usual):
  `classDef c fill:#f00; %%{init: {}}%%` becomes
  `classDef c fill: #f00 %%{init: {}}%%`. Earlier versions kept it with its line,
  because a change of the line can change which `;` is ignored. It still stays
  before a `%%` comment in most diagram types.

- [#669](https://github.com/mmd-toolkit/mmd-toolkit/pull/669) [`30b4852`](https://github.com/mmd-toolkit/mmd-toolkit/commit/30b4852559c3850a85117d2c7d842804704a80e8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the nodes of an `ishikawa` diagram by depth wherever every version of
  mermaid.js draws the same: `A` and `B` written below `R` at the first column
  move one level below it. Such nodes had kept their written indentation because
  11.13.0 reads some of them at another level. It now stays only where that
  version would draw another diagram.

- [#684](https://github.com/mmd-toolkit/mmd-toolkit/pull/684) [`ad25a5e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ad25a5ef8013d224117917e6f60656e68d4e0fcb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Join the next line onto a directive that ends a line inside a statement:
  `state D %%{init: {}}%%` with `{` on the next line becomes
  `state D %%{init: {}}%% {`. Earlier versions kept that line break like one after
  a `%%` comment, although a directive does not end its line.

- [#648](https://github.com/mmd-toolkit/mmd-toolkit/pull/648) [`3da3068`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3da3068ab4b29825799b6c7cf309c9913f95d749) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Join the lines of a `classDef` or `style` statement of a state, ER, or block
  diagram also where it ends with a `;`: `classDef c`, a line break, and
  `fill:red,stroke:#ABC;` becomes `classDef c fill: red, stroke: #ABC;`. Earlier
  versions left it broken, because mermaid.js ignores that `;` on a joined line
  where a `#` touches a `:`; the space now printed after the `:` keeps it.

- [#598](https://github.com/mmd-toolkit/mmd-toolkit/pull/598) [`209668b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/209668b520427983caf1b188e7061bb57bf90027) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Line up the colons of the tasks of a `journey` section where a name has padding
  before its colon, as in a `gantt` section: `Make tea        : 5: Me` over
  `Do work          : 1: Me` becomes `Make tea : 5: Me` over `Do work  : 1: Me`.
  Since 0.9.0 such a section stayed as written to keep a column of colons, but
  broken columns stayed too. In a section without padding the colons still touch
  the names.

- [#673](https://github.com/mmd-toolkit/mmd-toolkit/pull/673) [`3254a7c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3254a7cce22a75de9e0c0e3af955f47c24dea0bb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a class of a `kanban` card that holds only whitespace as one space also
  where that whitespace is a no-break space. Version 0.6.0 did so for spaces and
  tabs only, so two lines that look the same were printed in two forms.

- [#616](https://github.com/mmd-toolkit/mmd-toolkit/pull/616) [`507e3b0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/507e3b037742c238113dbd19c4e895a98ce26db9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the empty lines after a comment at the end of a `kanban`, `ishikawa`, or C4
  diagram, and print a run of them after a comment that follows a C4 `accDescr`
  block as one: `kanban`, ` S`, `%%`, and two empty lines now end right after
  `  %%`. Earlier versions kept these lines so that nothing would be read
  otherwise, though they draw nothing.

- [#643](https://github.com/mmd-toolkit/mmd-toolkit/pull/643) [`e460d27`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e460d275f05891555b20fe189492a3487ab8c38d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print more keywords in one case: `CLICK` becomes `click`, `sankey-BETA` becomes
  `sankey-beta`, `::ICON(x)` becomes `::icon(x)`, `note RIGHT OF A` becomes
  `note right of A`, and `CLASSDEF` becomes `classDef` in `erDiagram` and
  `quadrantChart`. They had been left as written (since 0.6.0 for most) because
  the documentation of mermaid.js shows no example of them or because the case can
  change the diagram, so one diagram could hold them in two cases. A keyword whose
  case does change it still stays, such as `LEFT OF` in a `state` note.

- [#567](https://github.com/mmd-toolkit/mmd-toolkit/pull/567) [`43fe39f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/43fe39fa3da613677d0593c7f2c62110daa7f087) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a U+2028 or U+2029 as a space or a line break in more places where
  mermaid.js reads the same: `flowchart`, U+2028, and `LR` becomes `flowchart LR`,
  and `A --> B : x`, U+2028, and `%% c` becomes two lines. Earlier versions kept
  the character because mermaid.js does not read it as whitespace everywhere, but
  an editor does not show it. It still stays before an arrow and where a space
  could change the drawing.

- [#660](https://github.com/mmd-toolkit/mmd-toolkit/pull/660) [`b260604`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b260604e6c417edebe4f18ff8cc1c60ebadb2b58) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print more names, titles, and labels in one form, with or without quotes:
  `subgraph "a-"` becomes `subgraph a-`, `A[a/b]` in an `agentflow` diagram
  becomes `A["a/b"]`, a `quadrantChart` text `"A_B"` becomes `A_B`, and a Wardley
  name `'a&b'` becomes `"a&b"`. Since 0.8.0 (0.6.0 for Wardley names, 0.9.0 for a
  `requirementDiagram` text with a directive) only some texts had one form, so one
  diagram held two. It is now done wherever mermaid.js draws both the same, and a
  name such as `"end"` keeps its quotes.

- [#678](https://github.com/mmd-toolkit/mmd-toolkit/pull/678) [`9d6e918`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9d6e918437a2282589dbc4357d78032412b4a26e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print frontmatter whose `---` lines are indented without that indent, and format
  its YAML: `title:   T` between two indented `---` lines becomes `title: T`
  between two at the first column. Earlier versions never formatted it, as
  formatted YAML between indented `---` lines would look broken, but mermaid.js
  removes the indent before it reads the YAML.

- [#639](https://github.com/mmd-toolkit/mmd-toolkit/pull/639) [`6cf3724`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6cf3724d4daa44455f364a6f9a286dbad03769bb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `terminal`, `nonterminal`, or `special` call of a railroad diagram on one
  line where only block comments without a line break stand inside it:
  `terminal("x" /* c */)` stays as it is. Since 0.2.0 such a call was broken over
  three lines, although the comment fits on the line. A call that holds a `%%`
  comment is still broken.

- [#667](https://github.com/mmd-toolkit/mmd-toolkit/pull/667) [`1b73739`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1b7373911fdc6125c874976453bdf0c48af21200) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format the lines before a form that mermaid.js ignores before a header, such as
  a `---` block after a comment, in the diagram types that accept one: a run of
  empty lines becomes one, and an indented `%% c` moves to column one. These lines
  had been kept so that the block could not become frontmatter, which left the
  comments beside it unlike any other. The empty line before a `---` line that
  starts the text still stays.

- [#603](https://github.com/mmd-toolkit/mmd-toolkit/pull/603) [`336b119`](https://github.com/mmd-toolkit/mmd-toolkit/commit/336b11943c57012642994f16bc06f2f03a36e2ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print more numbers in their shortest form in `pie`, `xychart`, `treemap`,
  `radar`, `sankey`, `venn`, `wardley`, and `quadrantChart` diagrams: `007`
  becomes `7`, and `radius: 0010` becomes `radius: 10`. Since 0.6.0 `1.50` had
  become `1.5` while such spellings were left as written (in a `quadrantChart`
  coordinate because mermaid.js stores it as a text), so one diagram could write a
  value as both `7` and `007`. A number of more than 15 digits still stays as
  written.

- [#607](https://github.com/mmd-toolkit/mmd-toolkit/pull/607) [`296acff`](https://github.com/mmd-toolkit/mmd-toolkit/commit/296acfffdee440fbc9fa66b663c24cad8cad64ff) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a comment that touches what stands before it on its line,
  in every diagram type: `A[y]%% d` in a `kanban` board becomes `A[y] %% d`. Such
  a comment stayed where it was, so the comments of one diagram could stand in two
  forms. A `%%` stays as written where a version of mermaid.js reads it as part of
  what is before it, or rejects a space there, such as `S%% x` in a `kanban`
  board.

  > **NOTE:**\
  > Overturned in 0.12.0: a `#` after a `:` stays touching where a
  > space would change what mermaid.js reads, as in `A->>B: style:a#x;`.

- [#647](https://github.com/mmd-toolkit/mmd-toolkit/pull/647) [`bc0d135`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bc0d13514096aba1142d50412c31a493ccf8d764) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after the second `:` of a `state` alias, and one on each side of
  the `:` of more one-line notes: `state "d" as A :two` becomes
  `state "d" as A : two`, and `note right of A:  é` becomes `note right of A : é`.
  The alias spaces had been kept as a part of the description, and since 0.6.0
  notes that are empty or hold a comment, a directive, or a non-ASCII character
  stayed as written, so the notes of one diagram were spaced in different ways. A
  diagram that declares `white-space` keeps the alias spaces.

- [#682](https://github.com/mmd-toolkit/mmd-toolkit/pull/682) [`3b13bdf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3b13bdfbad8fc1d4aaa00c9f9b63b1b2c9931a95) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Align the body of a `state` note over lines also where it holds a `;` or its
  header line holds a directive, drop the spaces at the end of its text, and keep
  a space before a directive on its header line, which 0.6.0 began to leave out.
  Earlier versions left such a body as written, so it stood out of line beside
  other notes. The spaces at the end of an earlier line of the text, such as a
  Markdown line break, stay.

- [#601](https://github.com/mmd-toolkit/mmd-toolkit/pull/601) [`e215bbb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e215bbb8a7c503662dab31bb28ea554655645cfb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a style and a color without spaces or tabs just inside their parentheses:
  `classDef k fill:rgb( 1, 2, 3 )` becomes `classDef k fill: rgb(1, 2, 3)`, and
  `rect rgb( 1 ,2,3 )` in a `sequenceDiagram` becomes `rect rgb(1, 2, 3)`. Since
  0.7.0 (0.9.0 for `rect` and `venn-beta` colors) this whitespace had been taken
  for a part of the value, so one color came out in several forms. A `style` of a
  `state` diagram with a single `:` still keeps it.
  
  > **NOTE:**\
  > Overturned in 0.11.1: where CSS compares an attribute of the
  > drawing by value, the text in parentheses that the attribute holds keeps
  > these spaces.

- [#689](https://github.com/mmd-toolkit/mmd-toolkit/pull/689) [`efaebd2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/efaebd22e15374bbe7d5f5731159f290af2a1ecf) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an empty `accDescr {}` that touches a subgraph name on its own line
  (`flowchart`, `swimlane`): `subgraph "T"accDescr {}` becomes `subgraph T` and
  `accDescr {}` below it. It had stayed on the header line because moving it can
  change the subgraph's id, which happens only where a space or tab follows the
  name or a block. There the blocks still stay, as in `subgraph "T" accDescr {}`.

  > **NOTE:**\
  > Overturned in 0.11.1: such a line stays as written where another
  > statement names such a subgraph or the diagram writes a name such as
  > `subGraph0`, and a block stays with the name where moving it would add
  > the header's `;` to the members of the subgraph.

- [#660](https://github.com/mmd-toolkit/mmd-toolkit/pull/660) [`b260604`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b260604e6c417edebe4f18ff8cc1c60ebadb2b58) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the labels of swimlane links that hold `%%` or markdown between `|`:
  `A -- a%%b --> B` becomes `A -->|a%%b| B`. Version 0.6.0 began to print swimlane
  labels so and left these as written, so the links of one diagram stood in two
  forms. A label that holds a `|` stays as written.

- [#595](https://github.com/mmd-toolkit/mmd-toolkit/pull/595) [`9458b3a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/9458b3ac20efbfdd204247ced864ff5e506c0ff0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `treeView` diagram that only decoration lines such as `─` make a box
  diagram without those lines and with indentation. They had been kept so that the
  text stayed a box diagram, which left a stray line in a tree that has no branch
  to draw. They stay where removing them would change a name or a description.

- [#584](https://github.com/mmd-toolkit/mmd-toolkit/pull/584) [`a4c2310`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a4c2310105ff51e3033d9bc0f7cfe7980a1fbdfa) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out spaces and tabs in more places where they draw nothing: at the end of
  a line after a comment, a `%%` alone, a frontmatter `---`, the last `;` of a
  style, a class line, an unclosed directive, a `%%{ … }%%` that is no directive,
  a title or accessibility line with a directive, or an `accDescr:` line in
  `eventmodeling`, at the end of the lines in an `accDescr { … }` block (except in
  `eventmodeling`), in a `treeView` description of only spaces, and after an
  `ishikawa` node, which loses other whitespace too. Earlier versions kept them as
  a part of what stands before them (since 0.3.0 in an `accDescr` block), so
  formatted files had lines that end with spaces. They stay where mermaid.js reads
  the line otherwise without them, such as after a `%%` alone in an ER diagram.

- [#573](https://github.com/mmd-toolkit/mmd-toolkit/pull/573) [`2a4dc63`](https://github.com/mmd-toolkit/mmd-toolkit/commit/2a4dc6392a6ecfa33a6639eb8ce1a4279ef0658b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `usecase` statement that holds a comment line after a U+2028 or U+2029.
  Earlier versions kept the whole statement so that no text moved into a label or
  out of it, which left its keyword and its name unformatted too. The comment line
  and the text of the label that holds it still stay as written.

- [#611](https://github.com/mmd-toolkit/mmd-toolkit/pull/611) [`cb22622`](https://github.com/mmd-toolkit/mmd-toolkit/commit/cb226221f43a9bace1a11c9b63621505e3d7fed9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a line of a Wardley map or a railroad diagram that holds a `;` and the
  word `style` or `classDef`: `A   ->   B;   my   style` becomes
  `A -> B; my style`. Earlier versions kept such a line as written because
  mermaid.js may ignore a `;` on it, so a label with the word `style` left the
  whole line unformatted. What mermaid.js reads there stays the same.

### Patch Changes

- [#653](https://github.com/mmd-toolkit/mmd-toolkit/pull/653) [`adc33a7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/adc33a79ceac0783b417dd4fcb51ceda7e6a8a97) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix `agentflow-beta` flow and connector names before a `;`, where formatting
  could drop a `;` or a space that mermaid.js needs: `connector "" ;` was printed
  `connector ""`, which it rejects. Names such as `click F` there no longer change
  again on a second formatting, and a name that ends with `click "" ""` no longer
  gets an empty line after it.

- [#547](https://github.com/mmd-toolkit/mmd-toolkit/pull/547) [`460b5a2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/460b5a21c2eb1b8531ddf0f51b6486f6b17fe8fb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace beside the commas of a `classDef` of a `class` diagram and
  of a `style` of a `state` diagram that mermaid.js 10.9.8 draws as text, such as
  `classDef k fill:rgb(1 ,  2,3)`, and the case of its colors. Version 0.6.0 began
  to print no space before a `,` and one after it, and those spaces showed in the
  drawing. A line with two or more `:`, as in `fill:red,stroke:blue`, still gets
  one space after the `,`.

- [#594](https://github.com/mmd-toolkit/mmd-toolkit/pull/594) [`b58e7ce`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b58e7cef6f2496de06db270284e7b3b8f6e1bdb1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `.` of a class name or a namespace name without the whitespace around
  it: `class A . B` is now printed `class A.B`.

- [#640](https://github.com/mmd-toolkit/mmd-toolkit/pull/640) [`6f582f8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6f582f8fc57a59ef1e6d22080390851bccc24069) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the other cardinality and the line of an ER relationship that holds the
  `u` cardinality as symbols: `A many(0)--u-B : x` becomes `A }o--u-B : x`.

- [#640](https://github.com/mmd-toolkit/mmd-toolkit/pull/640) [`6f582f8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6f582f8fc57a59ef1e6d22080390851bccc24069) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an ER diagram where a number touches a cardinality or a name:
  `1only one--only one B : x` is now printed `1only one --|| B : x`, not
  `1 ||--|| B : x`, which mermaid.js 11.7.0 rejects. A name such as `2a` also
  stays on one line, where splitting it changed the figure.

- [#709](https://github.com/mmd-toolkit/mmd-toolkit/pull/709) [`ee9cf97`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ee9cf97df7fc01b595f7428c361f75efe803fa71) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `gitGraph` or `radar-beta` header whose removed colon left the statement
  after it joined to the keyword, which mermaid.js rejects:
  `radar-beta:title x%%{!x}%%` is now printed `radar-beta title x %%{!x}%%`.

- [#685](https://github.com/mmd-toolkit/mmd-toolkit/pull/685) [`0bae26d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/0bae26d951e6e36d308aaf4fcd718db3c59083dd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `{` of a C4 boundary on its own line when a comment follows it, and
  that of a state when a comment touches it: `Boundary(b, "B")` with `{ %% c` on
  the next line was printed on one line, which mermaid.js rejects.

- [#690](https://github.com/mmd-toolkit/mmd-toolkit/pull/690) [`3b35493`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3b35493ace4b9d02f74b7e32e23f0f3bd88eca72) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces and tabs that a declared `white-space` draws: at the end of a
  `title` of a `sequenceDiagram`, `journey`, or C4 diagram, at both ends of a
  Gantt `axisFormat`, before the colon of a `journey` task, and in the margins of
  a `state` note. Removing them changed the drawing, such as `ab : 5` printed as
  `ab: 5`, which moved the name.

- [#719](https://github.com/mmd-toolkit/mmd-toolkit/pull/719) [`70f26d8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/70f26d884b93198b55f54c80b64b5e18dade779a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space in a mindmap node line such as `::icon (x)` or `- )x(`: without
  it the line is read as an icon or as another shape, which draws another diagram
  or is rejected by mermaid.js.

- [#706](https://github.com/mmd-toolkit/mmd-toolkit/pull/706) [`e09b608`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e09b6086bbeb47d91649a103873c32b6be19f19f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `pie` statement written after `showData` on the header line where a
  directive such as `%%{!x}%%` stands before `showData`: `title T` was moved to a
  line of its own, which mermaid.js 10.9.8 then draws.

- [#726](https://github.com/mmd-toolkit/mmd-toolkit/pull/726) [`dd04f10`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd04f1065e8e6798d0f8d2dfbb3514ab4609471b) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting that took a minute or more for a diagram of more than ten
  thousand lines with comments, directives, or `;` on most of them.

- [#707](https://github.com/mmd-toolkit/mmd-toolkit/pull/707) [`c1f0d25`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c1f0d252137cecf0731d7622600d21899bf18ea0) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of a `requirementDiagram` name, and of a class after `:::`,
  before a line break that stays in the statement: `requirement "a" %%{x}%%` with
  `{` after an empty line was printed as `requirement a %%{x}%%`, which mermaid.js
  rejects.

- [#693](https://github.com/mmd-toolkit/mmd-toolkit/pull/693) [`c151fed`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c151fed058bd21183a2cde1c7600f1404df46349) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the title of a `box` of a sequence diagram that changed where not every
  browser reads its color: `box rgb(5.,2,3) A` no longer becomes
  `box rgb(5., 2, 3) A`. Since 0.9.0, such a color got a space after each comma
  like any other, but where the browser does not read the color, mermaid.js draws
  the whole text of the `box` as its title, with the added spaces. Now only a
  color that every browser reads gets them in a `box`, such as
  `box rgb(1, 2, 3) A`.

- [#721](https://github.com/mmd-toolkit/mmd-toolkit/pull/721) [`bd7b497`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bd7b497c73af94de87b0eda4632eee5dc251dd20) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `state` composite whose `{` stands on its own line after U+2028 or U+2029,
  which left the first statement of the body after the `{` and changed again on a
  second formatting: `state X`, then a line of U+2028 and `{ A`, is now printed
  `state X {` with `A` on the next line. A composite that stayed as written, as
  `state X`, then a line of U+2028 and `{ A }`, is now formatted the same way.

- [#729](https://github.com/mmd-toolkit/mmd-toolkit/pull/729) [`27028f3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/27028f3126401cf160ae2cdf08538255b00e4314) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix composite states whose `{` stands on a later line, where the printed text
  could hold an empty line that mermaid.js rejects or change on a second
  formatting.

- [#614](https://github.com/mmd-toolkit/mmd-toolkit/pull/614) [`df47522`](https://github.com/mmd-toolkit/mmd-toolkit/commit/df47522ba37ed261ac6d3a0fa061c8c596b933fb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace between the id of a `state "d" as X` definition and a
  comment on its line: `state "d" as X   %% c` was printed with one space.
  mermaid.js 10.9.8 to 11.14.0 read that whitespace as a part of the id, so the
  state got another id in the SVG.

- [#614](https://github.com/mmd-toolkit/mmd-toolkit/pull/614) [`df47522`](https://github.com/mmd-toolkit/mmd-toolkit/commit/df47522ba37ed261ac6d3a0fa061c8c596b933fb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space before a comment that follows a state's name on the line before
  its `{` in a `stateDiagram`, and no space at the end of the line after `state`:
  `state   X   %%   c` becomes `state X %%   c`.

- [#618](https://github.com/mmd-toolkit/mmd-toolkit/pull/618) [`6a4fb04`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6a4fb0401d8f6d5b5db8426ff1f5b37c885179eb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a U+2028 or U+2029 on the line that opens a composite state of a
  `stateDiagram`. The line `state a b`, U+2028, and `: x {` was printed with a
  space instead, which mermaid.js rejects.

- [#547](https://github.com/mmd-toolkit/mmd-toolkit/pull/547) [`460b5a2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/460b5a21c2eb1b8531ddf0f51b6486f6b17fe8fb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `:` as written inside a string, a `url(`, or a rule of a style, and a `,`
  inside a `url(` or a comment of a style and, in most diagram types, inside a
  string: `style A fill:url(a,b)` in a `classDiagram` was printed
  `style A fill: url(a, b)`, and `style A fill:red,url(http://x)` in a
  `stateDiagram` got `url(http: //x)`. Since 0.6.0 (0.7.0 for `treemap`) the space
  after each `,` of a style also changed your addresses and strings. The `,`
  between two styles still gets its space.

- [#694](https://github.com/mmd-toolkit/mmd-toolkit/pull/694) [`ca7a86b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ca7a86b26d9f7bf2f10fdbffa30f72fc73fc67ab) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `accTitle` or `accDescr` value that was printed as a direction of the
  diagram in `classDiagram`, `stateDiagram`, `erDiagram`, and `requirementDiagram`
  where a directive stands before its `:`. In a `classDiagram`, `accTitle%%{x}%%:`
  with `direction LR` on the next line keeps the two lines, and no longer becomes
  `accTitle%%{x}%%: direction LR`.

- [#684](https://github.com/mmd-toolkit/mmd-toolkit/pull/684) [`ad25a5e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ad25a5ef8013d224117917e6f60656e68d4e0fcb) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the line breaks of a `treemap` `classDef`, and the space before its `;`,
  where changing them changes the drawing: `classDef`, a line break, and
  `zz fill:#f00;` was joined into one line, which colors the class.

- [#717](https://github.com/mmd-toolkit/mmd-toolkit/pull/717) [`af830ec`](https://github.com/mmd-toolkit/mmd-toolkit/commit/af830ecd9deff539663129b9581ac0173ce17be8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `;` at the end of a `treemap` line with a color such as `fill:#f00`
  where another `;` of the line stays:
  `classDef yy fill:#f00 ; classDef ww color:red;` followed by spaces was printed
  `classDef yy fill:#f00 ; classDef ww color:red`, which draws neither style, and
  is now printed `classDef yy fill:#f00 ; classDef ww color:red;`.

- [#628](https://github.com/mmd-toolkit/mmd-toolkit/pull/628) [`c54fb4d`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c54fb4db962858032c7bf6b5b84a03940af7457d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of a string of a Wardley map as written where another quote
  changes what the map draws: `component 'c-d' [0.4, 0.7]` after
  `note "<b =" [0.5, 0.5]` keeps its `'`, which had become `"` since 0.6.0.
  mermaid.js rewrites what it reads as an HTML tag, across statements too, so the
  map then showed another name.
- Updated dependencies:
  - [@mmd-toolkit/parser@0.4.2](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.4.2)
  - [@mmd-toolkit/ast@0.4.2](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fast%400.4.2)

## 0.10.0

### Minor Changes

- [#570](https://github.com/mmd-toolkit/mmd-toolkit/pull/570) [`f2cd452`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f2cd45288bddf94a3db8db6dc775b02c737c4bac) Thanks [@renovate](https://github.com/apps/renovate)! - Update `js-yaml` to v5 for reading Mermaid settings in YAML frontmatter.

### Patch Changes

- [#312](https://github.com/mmd-toolkit/mmd-toolkit/pull/312) [`e7063fa`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e7063faddec8121bd017aba3751add71c6c3e231) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep what mermaid.js 10.9.8 draws as text before a `%%{` that no word character
  follows, such as `%%{}%%`, in a pie chart or a gitGraph: the spaces and tabs of
  an `accTitle` line (`accTitle: Value   %%{}%%` was printed
  `accTitle: Value %%{}%%`), and a no-break space or another whitespace character
  that is no space or tab in a `title` or an `accDescr:` line. Spaces and tabs in
  a `title` or an `accDescr:` line are still printed as one space.

- [#550](https://github.com/mmd-toolkit/mmd-toolkit/pull/550) [`501cad6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/501cad6c7e48bdc743476027b06bd63dfb4d6304) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `agentflow` text that mermaid.js rejects after formatting:
  `click A href click "/u" ;B` is now printed with the space kept at the end of
  the first line and `B` on the next line.

- [#383](https://github.com/mmd-toolkit/mmd-toolkit/pull/383) [`3adc38c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3adc38ce37eff5bd81d1d3a94c862c0873c02c18) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `agentflow` `flow` or `connector` whose name holds a directive and is
  followed by a `;` as it is printed without the `;`, in one formatting:
  `flow Front fin %%{x}%% ;` at the end of a line, which kept a space at the end
  of the line, is now printed `flow Front fin%%{x}%%`, and
  `flow Front fin %%{x}%% ;  %% c`, which a second formatting changed, is now
  printed `flow Front fin %%{x}%% %% c` at once.

- [#281](https://github.com/mmd-toolkit/mmd-toolkit/pull/281) [`1c42af9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1c42af9719afe586b0d963b852bbb579d0bae3b3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the text of an `agentflow` `flow` or `connector` whose name is followed by a
  `;` and a comment changing when it is formatted a second time:
  `flow Front end ;  %% c` was printed `flow Front end %% c` and is now printed
  `flow Front end%% c`.

- [#282](https://github.com/mmd-toolkit/mmd-toolkit/pull/282) [`7082b91`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7082b9149c78215f42cd54bf3e38084bfa4b4db7) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `agentflow` `flow` or `connector` name such as `Front#fin` followed by a
  `;` and a directive being rejected by mermaid.js after formatting:
  `flow Front#fin ;  %%{x}%%` was printed `flow Front#fin; %%{x}%%` and is now
  printed `flow Front#fin ; %%{x}%%`.

- [#277](https://github.com/mmd-toolkit/mmd-toolkit/pull/277) [`05f2eb7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/05f2eb74861dffe50887ede05d226367057db84a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a comment in `c4` and `kanban` with one space before it when a U+2028
  follows it: `Person(a,"A")  %% c` is now printed `Person(a, "A") %% c`, not
  `Person(a, "A")  %% c`.

- [#520](https://github.com/mmd-toolkit/mmd-toolkit/pull/520) [`07cae63`](https://github.com/mmd-toolkit/mmd-toolkit/commit/07cae63709666325c0be49ef5682da377d4f53ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces and tabs inside a class of a `block-beta` or `mindmap` diagram,
  and around the class and the icon of a `mindmap` node, as written where the CSS
  of the diagram can tell them apart: `class A c   d` stays as it is, not printed
  `class A c d`, when the `themeCSS` or the `fontFamily` of the frontmatter or of
  a directive, or a `classDef` of a `block-beta` diagram, holds a selector such as
  `[class*="c d"]`. 0.6.0 began to print the run as one space, since a browser
  reads a `class` attribute as words, but such a selector compares the characters,
  so the written text and the printed text were drawn in different colors. A
  diagram with no such selector in its settings or in its `classDef`s is printed
  as before.

- [#499](https://github.com/mmd-toolkit/mmd-toolkit/pull/499) [`e5e993e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e5e993ef015c6c05068416d928983125628cbc8d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a use case `accTitle:` or `accDescr:` line, an ishikawa node, and a
  treeView node that end with a directive over a line separator, such as `%%{x`,
  U+2029, `y}%%`, the same in one formatting as in two. The spaces before the
  directive become one space as before `%%{x}%%`, also where another directive
  follows it: `accTitle: T`, a tab, that directive, and two spaces kept the tab
  the first time, and is now printed `accTitle: T %%{x`, U+2029, `y}%%`.

- [#258](https://github.com/mmd-toolkit/mmd-toolkit/pull/258) [`33c77a8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/33c77a89289096b3d79baf36f424e5bf6808a8ad) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the `;` after the `end` of a flowchart `subgraph` or an agentflow `flow`
  that has moved to a line of its own, so that formatting the file again changes
  nothing: `flow F[x;]; A --> B; end ;  %% c` printed `end ; %% c` and then
  `end %% c`, and now prints `end %% c`.

- [#526](https://github.com/mmd-toolkit/mmd-toolkit/pull/526) [`17cd428`](https://github.com/mmd-toolkit/mmd-toolkit/commit/17cd4281f01030e189300a30736bc40160db74ff) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a colon inside a `/* … */` comment in a style being taken as the colon of
  its key. `classDef k /*a:b*/fill:red` is now printed
  `classDef k /*a:b*/fill: red`; it was printed `classDef k /*a: b*/fill:red`.

- [#526](https://github.com/mmd-toolkit/mmd-toolkit/pull/526) [`17cd428`](https://github.com/mmd-toolkit/mmd-toolkit/commit/17cd4281f01030e189300a30736bc40160db74ff) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a style whose name holds an escaped colon, such as a CSS variable `--c\:d`,
  being changed by formatting in block, state, flowchart, swimlane, agentflow, and
  treemap diagrams. `classDef k --c\:d:red,fill:var(--c\:d)` was printed
  `classDef k --c\: d:red, fill: var(--c\:d)`, which broke the variable and
  dropped the red fill, and is now printed
  `classDef k --c\:d: red, fill: var(--c\:d)`.

- [#526](https://github.com/mmd-toolkit/mmd-toolkit/pull/526) [`17cd428`](https://github.com/mmd-toolkit/mmd-toolkit/commit/17cd4281f01030e189300a30736bc40160db74ff) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting changing the drawing of a `classDef` whose style name ends with a
  hexadecimal escape, such as `fil\6c`, in block, state, flowchart, and treemap
  diagrams. The space after the escape belongs to it, so `classDef k fil\6c :red`
  is now printed `classDef k fil\6c : red`; it was printed
  `classDef k fil\6c: red`.

- [#418](https://github.com/mmd-toolkit/mmd-toolkit/pull/418) [`6b0bb81`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6b0bb810a79102e23e19d375da4d087de24197f6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `accDescr {style: x}`, U+2029, and `end #;` in a sequence diagram as
  `accDescr: style: x` and `end #;` the first time, as the second formatting
  already did.

- [#271](https://github.com/mmd-toolkit/mmd-toolkit/pull/271) [`e293b62`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e293b62dc2270e28f476f028c4801d07baa34a11) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the colon padding of a `gantt` task that follows a task ending in U+2028 and
  a comment: `Other                     :a3, after a2, 1d` is now printed
  `Other : a3, after a2, 1d`, not `Other       : a3, after a2, 1d`.

- [#280](https://github.com/mmd-toolkit/mmd-toolkit/pull/280) [`c7d53e7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7d53e7987a6870d1b0e7041f76da164dff09099) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the text of an `ishikawa` or `treeView` node, and the `accTitle:` and
  `accDescr:` lines of a `usecase` diagram, the same the first time you format
  them when they end with a directive that spans several lines or holds a `;` and
  a space or a tab follows it, or in a `usecase` line any other whitespace
  character such as U+00A0, where the runs of spaces stayed until the second time:
  `A  b %%{init: {`, a line break, `}}%%`, and a space is now printed
  `A b %%{init: {`, a line break, and `}}%%`.

- [#506](https://github.com/mmd-toolkit/mmd-toolkit/pull/506) [`5f18bf2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5f18bf2877aa4aef4bd12d8e808e27fa07c61583) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces and tabs in the id of a `kanban` card, as `A  ` and `A [x]`: the
  `id` of the card in the drawing holds them. 0.6.0 began to print the id of a
  card without the spaces and tabs at its end and before its shape, since
  mermaid.js draws the same text, but the `id` in the drawing changed, from `A `
  to `A`. Spaces and tabs that are no part of the id, such as those after a shape,
  are still left out.

- [#392](https://github.com/mmd-toolkit/mmd-toolkit/pull/392) [`c3232f2`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c3232f2963b97fc21d5c569475c367498f96e664) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `;` that mermaid.js ignores between the text and the shape of a
  `kanban` card or column, and of a `mindmap` node whose line holds another `;`:
  `style:#a;b ;[x]` was printed `style:#a;b[x]`, which mermaid.js reads with
  another id. 0.6.0 began to leave that `;` out with the whitespace around it,
  since mermaid.js removes it and reads the same text, but without it mermaid.js
  can take an earlier `;` of the line as the one that it removes. A `kanban` board
  now keeps every such `;`, as its rules say, and a `mindmap` keeps it only where
  another `;` would take its place, so that `style:#a ;[x]` is still printed
  `style:#a[x]`.

  > **NOTE:**\
  > Overturned in 0.12.0: the whitespace before such a `;` of a
  > `mindmap` node is left out: `style:#a;b ;[x]` is printed `style:#a;b;[x]`.

- [#514](https://github.com/mmd-toolkit/mmd-toolkit/pull/514) [`869ddf5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/869ddf5f3412a9c1cf40ee8bdd9356425c77afe6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the runs of spaces and tabs between the words of `class` members (up to a
  `%%` comment), `requirement` field values, `flowchart` subgraph titles, and the
  labels of a `block` diagram whose settings set `flowchart.htmlLabels` to false,
  and at the ends of a `requirement` value in quotes: `alpha  beta` is no longer
  printed `alpha beta` there, and `text: "  alpha  "` is no longer printed
  `text: " alpha "`. 0.6.0 began to print one space in these texts to give one
  form to texts that are drawn the same, but some versions of mermaid.js draw the
  runs, for example when a long text wraps, so formatting changed the figure. The
  runs now stay at every length, also after the visibility mark of a `class`
  attribute where the settings set `flowchart.htmlLabels` to false, and a run at
  an end of a subgraph title is printed as one space.

- [#514](https://github.com/mmd-toolkit/mmd-toolkit/pull/514) [`869ddf5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/869ddf5f3412a9c1cf40ee8bdd9356425c77afe6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the runs of spaces and tabs in a text that CSS gives a `white-space` that
  keeps them, such as `pre`, and print them as one space in a text that only has
  the word `white-space` or `swimlane` near it: `title Ping  pong` is no longer
  printed `title Ping pong` in a diagram with
  `"themeCSS": "* { white\u002dspace: pre }"`, and `title a white-space  b` is
  printed `title a white-space b`. 0.6.0 kept the runs of every text of a diagram
  that holds the word `white-space` anywhere (0.7.0 also left the spaces before
  the colons of its `gantt` tasks as written), and the titles of the subgraphs and
  flows of a diagram that holds `swimlane`, so a title, a comment, or a label that
  only mentions the word kept them while it changes no drawing, and a setting that
  spells the word `white\u002dspace` still lost the runs while the CSS applies.
  Now the runs stay where a declared `white-space` reaches the text, also when it
  is spelled with an escape, with the spaces at the start of a title in a
  `sequenceDiagram`, `journey`, and C4 diagram and at both ends in a `gantt`,
  `timeline`, and `venn-beta` diagram, and in the titles of a diagram that draws
  lanes. A declared `white-space` does not reach a text that mermaid.js draws the
  same with a run, so a run there is printed as one space: the `accDescr` of an
  `architecture`, `cynefin`, `gitGraph`, `info`, `packet`, `pie`, `radar`,
  `railroad`, `treemap`, `treeView`, or `wardley` diagram, the label of an
  `architecture` group and service and of a `venn-beta` set and union, the class
  of a `block` diagram, the text of a `sequenceDiagram` block and the color of its
  `rect`, the description of a C4 relationship, and the gap after the mark of a
  `class` method.

- [#520](https://github.com/mmd-toolkit/mmd-toolkit/pull/520) [`07cae63`](https://github.com/mmd-toolkit/mmd-toolkit/commit/07cae63709666325c0be49ef5682da377d4f53ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces and tabs inside the name and the URL of a `link`, inside the
  strings of the JSON of `links` and `properties`, and inside the text of a
  `details`, in a `sequenceDiagram`: `link A: Docs @ https://x.y/?q=a   b` is no
  longer printed `link A: Docs @ https://x.y/?q=a b`. 0.6.0 began to print one
  space in the texts of a sequence diagram because mermaid.js draws SVG text
  without the runs, but a URL with a run is another link target than one with one
  space, two link names that differ only by a run are two links, and the text of a
  `details` is the `id` of an element of the page, which the browser compares as
  written, so formatting changed the figure. The runs now stay inside the name,
  the URL, the strings, and the text of a `details`, and a run outside them is
  still printed as one space.

- [#520](https://github.com/mmd-toolkit/mmd-toolkit/pull/520) [`07cae63`](https://github.com/mmd-toolkit/mmd-toolkit/commit/07cae63709666325c0be49ef5682da377d4f53ec) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a run of tabs alone between two characters of a text of a `sequenceDiagram`
  that mermaid.js wraps, such as the text of a `loop` or an `alt`, or a message
  that starts with `wrap:`: `A->>B: wrap: alpha<tab><tab>beta` is no longer
  printed with one space between the words. 0.6.0 began to print one space in the
  texts of a sequence diagram because mermaid.js draws SVG text without the runs,
  but a text that wraps breaks its lines in other places with the tabs than with
  one space, so formatting changed the figure. The tabs now stay where the text
  wraps, and every run in a text that does not wrap is still printed as one space.

- [#280](https://github.com/mmd-toolkit/mmd-toolkit/pull/280) [`c7d53e7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7d53e7987a6870d1b0e7041f76da164dff09099) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the text of an `ishikawa` node, and the `accTitle:` and `accDescr:` lines
  of a `usecase` diagram, with one space before the last directive where the text
  before it holds a `;` or a directive and spaces follow that directive, so that
  formatting the file again changes nothing: `A;  b  %%{z}%%  ` in an `ishikawa`
  node becomes `A; b %%{z}%%`.

- [#526](https://github.com/mmd-toolkit/mmd-toolkit/pull/526) [`17cd428`](https://github.com/mmd-toolkit/mmd-toolkit/commit/17cd4281f01030e189300a30736bc40160db74ff) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix formatting changing the colour of the arrowheads of a `linkStyle` in
  flowchart, swimlane, and agentflow diagrams where an empty `stroke:` follows
  another colon, as in `linkStyle 0 x: stroke: ,stroke:#f00`. The spaces after the
  empty `stroke:` are now kept, as they are in `linkStyle 0 stroke: ,stroke:#f00`.

- [#524](https://github.com/mmd-toolkit/mmd-toolkit/pull/524) [`347edd5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/347edd58755797d63048dabb02dbba1d48e91086) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces and tabs at the ends of the text of a `mindmap` node and of its
  shape, and of a `kanban` label, and around the directives that end a `mindmap`
  node without a shape: `a[  long text  ]` was printed `a[long text]`. 0.6.0 began
  to print them without those spaces and tabs, since mermaid.js draws the same
  node, but current versions of mermaid.js draw a text long enough to wrap
  differently without them, and the formatter cannot tell from the text whether it
  wraps. The spaces and tabs that are drawn the same either way, such as those
  after a shape, are still left out.

- [#259](https://github.com/mmd-toolkit/mmd-toolkit/pull/259) [`00a7d1a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/00a7d1af6ff688f23c17d5d86926049492413840) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `end` of an inner `subgraph` or `flow` on a line of its own when only
  the `end` of the block around it follows it, so that formatting the file again
  changes nothing: `flow F; flow G; A[x;] --> B; end end` printed the inner `end`
  on the line of `B;` and moved it on the second formatting.

- [#518](https://github.com/mmd-toolkit/mmd-toolkit/pull/518) [`00703c4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/00703c4c7bdc49b167ebe060149a5210543bde21) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the label of a `packet` field written with a range of one position changing
  when it is formatted a second time: `0-0: "a   b"` was printed `0: "a   b"` and
  is now printed `0: "a b"`.

- [#283](https://github.com/mmd-toolkit/mmd-toolkit/pull/283) [`f554403`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f554403c9c92bb062e1f0cabea452e22307d490e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a line of `%%` that follows a comment after U+2028 or U+2029 on a `pie`
  `title`, `accTitle:`, or `accDescr:` line, and on a `gitGraph` `accTitle:` or
  `accDescr:` line, as written, so that older versions of mermaid.js draw the text
  as it was written: `title`, a space, U+2028, `%%{x}%%%% c`, and a line `%%` were
  printed with `%%{x}%%%% c` on a line of its own, and are now printed as written.

- [#514](https://github.com/mmd-toolkit/mmd-toolkit/pull/514) [`869ddf5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/869ddf5f3412a9c1cf40ee8bdd9356425c77afe6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces or tabs at an end of a subgraph or flow title as one
  space, and drop the quotes of a subgraph name with a run between words and of a
  title in brackets with a tab between words when no space is left at an end of
  it, where the title is a Markdown string, the subgraph or flow has a data block,
  the diagram draws lanes, or its settings declare `white-space`:
  ``subgraph S["`  Alpha  `"]`` is printed ``subgraph S["` Alpha `"]``, and
  `subgraph "Alpha  Beta"` of a `swimlane-beta` diagram is printed
  `subgraph Alpha  Beta`. 0.6.0 left the whole title of such a subgraph or flow as
  written, since a run between words can change the drawing there, so a run at an
  end stayed too, though mermaid.js draws it the same as one space, and one figure
  had several spellings. Now the runs between words stay as written and a run at
  an end is printed as one space.

- [#260](https://github.com/mmd-toolkit/mmd-toolkit/pull/260) [`5d0af98`](https://github.com/mmd-toolkit/mmd-toolkit/commit/5d0af9872e25940ec411d270afa3f3fdcd5a9f96) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace after the `;` of an ABNF comment when a U+2028 or U+2029
  after it becomes a line break, so that the output is accepted again: in
  `railroad-abnf-beta`, `;`, a space, U+2028, and `%% c` were printed as `;` and
  `%% c` on two lines, which the second formatting rejected as a bare `;`, and are
  now printed as `; ` and `%% c`.

- [#514](https://github.com/mmd-toolkit/mmd-toolkit/pull/514) [`869ddf5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/869ddf5f3412a9c1cf40ee8bdd9356425c77afe6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the runs of spaces and tabs inside a class of a `requirement` diagram, and
  the spaces and tabs at the ends of a class in quotes: `requirement r:::c   d {`
  and `r:::c   d` are no longer printed `c d`, and `r:::"  c  "` is no longer
  printed `r:::" c "`. 0.6.0 began to print one space there because a class is not
  drawn, but mermaid.js compares a class with the names of the `classDef`
  statements, so the node of the class `c   d` lost the style of
  `classDef "c   d"` once formatting made it `c d`. The runs now stay in a class,
  as in the name of a `classDef`, and the spaces at the start and at the end of an
  unquoted class are still dropped.

- [#274](https://github.com/mmd-toolkit/mmd-toolkit/pull/274) [`30c6c54`](https://github.com/mmd-toolkit/mmd-toolkit/commit/30c6c542771f4de71ade43182d15d36f3ada5423) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of the name of a `requirement` element that U+2028 and a comment
  separate from its keyword, so that mermaid.js accepts the formatted text: `"e" `
  is no longer printed `e `.

- [#289](https://github.com/mmd-toolkit/mmd-toolkit/pull/289) [`dd24bdf`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd24bdfafb06eee1811a092a4315ecc5d286d49e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `requirement` diagram whose formatted text was rejected when a `style`,
  `classDef`, or `class` line ends with a string and the next line is `:::c;`, or
  a comment that ends with `;`, followed by U+2028 and a comment.
  `style r fill:red "r"` was printed as `style r fill: red` and `"r"` on a line of
  its own, and is now printed as written.

- [#530](https://github.com/mmd-toolkit/mmd-toolkit/pull/530) [`7a778c9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7a778c9281301853f65d2c7334fd1754e7d20fd3) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the runs of spaces in a title, an `accTitle:` or `accDescr:` line, or a
  one-line `accDescr { }` block as one space also where a `;` that mermaid.js
  ignores follows the text, in diagrams such as `pie`, `architecture`, `ishikawa`,
  and `usecase-beta`: `title a   b style:#x  ;  %%{x}%%` in a `pie` chart is now
  printed `title a b style:#x; %%{x}%%`.

- [#267](https://github.com/mmd-toolkit/mmd-toolkit/pull/267) [`03539d4`](https://github.com/mmd-toolkit/mmd-toolkit/commit/03539d451f0183fc5a6ff1024be82e825ea6d3c5) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the text before an `end` that goes to a line of its own in a `sequence`
  diagram as it is printed anywhere else.
  `loop style:#x;; loop x; A->>B: body; end #;  %% c` printed `A->>B` as written,
  and `A ->> B` only on the second formatting; it now prints `A ->> B` at once.

- [#531](https://github.com/mmd-toolkit/mmd-toolkit/pull/531) [`3e28c00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e28c00870dcd373e0d3a75f2022805b8e1e5e7c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a second formatting changing a `state` diagram `classDef` that ends with a
  `;`: `classDef c fill:red   x   y;` was printed `classDef c fill: red   x   y`
  and is now printed `classDef c fill: red x y`, as the line without the `;` is.

- [#531](https://github.com/mmd-toolkit/mmd-toolkit/pull/531) [`3e28c00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e28c00870dcd373e0d3a75f2022805b8e1e5e7c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a style that starts with `:` after a `,` gaining another `:` each time it is
  formatted: `classDef k fill:red,:b` was printed `classDef k fill: red,:  :b` and
  is now printed `classDef k fill: red, : b`.

- [#531](https://github.com/mmd-toolkit/mmd-toolkit/pull/531) [`3e28c00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e28c00870dcd373e0d3a75f2022805b8e1e5e7c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace around the `:` of a style that opens a rule in the
  `classDef` of a block, state, or treemap diagram and in the `style` of a class
  diagram: `classDef k a:hover {color:red}` was printed
  `classDef k a: hover {color:red}`, which some versions of mermaid.js draw
  without the rule, and is now kept.

- [#531](https://github.com/mmd-toolkit/mmd-toolkit/pull/531) [`3e28c00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/3e28c00870dcd373e0d3a75f2022805b8e1e5e7c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace around a `,` that a string holds in the `style` of a class
  diagram and in the `classDef` of a treemap diagram: `style A content:"a ,  b"`
  was printed `style A content: "a, b"`, which gives the style sheet another
  string, and is now printed `style A content: "a ,  b"`.

- [#272](https://github.com/mmd-toolkit/mmd-toolkit/pull/272) [`606f2f7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/606f2f78cb3cdad89fc442044b3c52a7bfb55d59) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the directive on the line after a `timeline` event that ends in U+2028 and
  a comment at the first column, where it is written: `%%{y}%%` is no longer
  printed as `       %%{y}%%`.

- [#290](https://github.com/mmd-toolkit/mmd-toolkit/pull/290) [`c58640e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c58640e5229947f8d307b0f4d5072c82ad5d4c00) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the whitespace, such as a U+00A0, before the last directive of a `title`,
  `accTitle:`, or `accDescr:` line as one space in `pie`, `radar`, `packet`,
  `architecture`, `gitGraph`, `cynefin`, `treemap`, `wardley`, `treeView`, `info`,
  and `railroad` diagrams, and of an `accTitle:` or `accDescr:` line in `usecase`
  diagrams: `title T`, U+00A0, `%%{x}%%`, and a space is now printed
  `title T %%{x}%%`, not with the U+00A0 kept.

- [#280](https://github.com/mmd-toolkit/mmd-toolkit/pull/280) [`c7d53e7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7d53e7987a6870d1b0e7041f76da164dff09099) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `gantt`, `journey`, `timeline`, or `sequence` title that directives
  precede with no space between the last directive and the text, so that
  formatting the file again changes nothing:
  `title %%{x}%% %%{y}%%  A b  %%{z}%%  ` becomes
  `title %%{x}%%%%{y}%%A b %%{z}%%`. A `gantt`, `journey`, or `timeline` title
  also prints the spaces between its words as one space.

- [#280](https://github.com/mmd-toolkit/mmd-toolkit/pull/280) [`c7d53e7`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7d53e7987a6870d1b0e7041f76da164dff09099) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `gantt`, `journey`, `timeline`, `sequence`, `venn`, or `c4` title, and
  the `accDescription` of a `c4` diagram, that ends with a directive and spaces
  with one space after the keyword, so that formatting the file again changes
  nothing: `title   A b  %%{z}%%  ` becomes `title A b %%{z}%%`.

- [#273](https://github.com/mmd-toolkit/mmd-toolkit/pull/273) [`55169b8`](https://github.com/mmd-toolkit/mmd-toolkit/commit/55169b86c6f951c239f4255a10ea1f884e2d1a26) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Indent the row after a `treemap` `classDef` that ends in U+2028 and a comment by
  four spaces: `"A": 1` is now printed `    "A": 1`, not at the first column.

- [#291](https://github.com/mmd-toolkit/mmd-toolkit/pull/291) [`14d9de0`](https://github.com/mmd-toolkit/mmd-toolkit/commit/14d9de036adc3cd19bfd26f6af5bd51f5790bfa9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a comment that follows a U+2028 or U+2029 as written on a line that holds
  a `;`, in a `kanban`, `treemap`, `treeView`, `pie`, `info`, `gitGraph`,
  `packet`, `architecture`, `radar`, `wardley`, `railroad`, or `cynefin` diagram:
  `title T;`, U+2028, `%% c`, and an empty line failed with
  `a line break within a kept line` and are now printed as written.

- [#278](https://github.com/mmd-toolkit/mmd-toolkit/pull/278) [`81cfa94`](https://github.com/mmd-toolkit/mmd-toolkit/commit/81cfa94f1bbaa1d72b02fcaa0ababdd2ff2d7b24) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive and a comment that follow a `treemap` `title` ended by U+2028
  without a space between them: `%%{x}%%  %% c` is now printed `%%{x}%%%% c`, not
  `%%{x}%% %% c`.

- [#404](https://github.com/mmd-toolkit/mmd-toolkit/pull/404) [`ea8d704`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ea8d704017d40a72bda1dadbab10e23b07427671) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the output for a `treeView-beta` name in quotes written over lines, or its
  class, that is followed by a directive, which mermaid.js rejected:
  `two" %%{wrap}%%` becomes `two"%%{wrap}%%`.

- [#279](https://github.com/mmd-toolkit/mmd-toolkit/pull/279) [`c377549`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c377549ec4bb9ac79e865685e1fd2272ca9474a2) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a comment or a directive that follows a quote, a class, or an icon in a
  `treeView` box diagram touching it where the next node is given a branch:
  `"a" %% c`, `─`, and `"b"` printed `"a" %% c`, `│`, and `└── "b"`, which
  mermaid.js rejects, and now print `"a"%% c`, `│`, and `└── "b"`.

- [#404](https://github.com/mmd-toolkit/mmd-toolkit/pull/404) [`ea8d704`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ea8d704017d40a72bda1dadbab10e23b07427671) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `treeView-beta` diagram as written where a directive that is not closed
  takes the word on the next line, as `%%{wrap` and `Z` do, instead of redrawing
  the branches around it, which could move a node to another parent.

- [#380](https://github.com/mmd-toolkit/mmd-toolkit/pull/380) [`86bc007`](https://github.com/mmd-toolkit/mmd-toolkit/commit/86bc0073a63df5c8302ea3b0820f8c090fba2c41) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a node with a `@{ … }` block of several lines after a `;` that starts its
  line outside a subgraph in a `flowchart` or an `agentflow` diagram with
  `useTabs`: the node stayed in the column of the `;`, which is removed, and now
  moves to the depth of the statements around it with its block, as `C` and
  `; A@{ … }` on the next line print `A@{` one tab in, under `C`.

- [#270](https://github.com/mmd-toolkit/mmd-toolkit/pull/270) [`bcfbe84`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bcfbe84b613d5a3d47cb33f6ebf791184e05585e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the one-line `accTitle:` or `accDescr:` of a `usecase` diagram as any such
  line when a U+2028 or U+2029 and a comment line follow its text, so that
  formatting again changes nothing: `accTitle  :   T`, the character, `%% c`, and
  an empty line now print `accTitle: T`, `%% c`, and an empty line on separate
  lines.

- [#284](https://github.com/mmd-toolkit/mmd-toolkit/pull/284) [`75e9663`](https://github.com/mmd-toolkit/mmd-toolkit/commit/75e9663eee593ab2e7d376e5c0923eace188a43a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a directive and a comment that follow a comment line ending at U+2028 or
  U+2029 changing when they are formatted a second time, in `sequence`, `state`,
  `requirement`, `timeline`, `journey`, `gantt`, `railroad`, `xychart`, and
  `usecase` diagrams: `# c`, U+2028, `%%{x}%%  %% c` printed two spaces between
  the directive and the comment and now prints one.

## 0.9.2

### Patch Changes

- [#251](https://github.com/mmd-toolkit/mmd-toolkit/pull/251) [`dabbf0f`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dabbf0f98f7bfc65a31d3d92c265593c752b3783) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a U+2028 or U+2029 that a comment or a directive follows on its line in an
  ER `style` or `classDef`: `style A fill:red`, a U+2028, a U+2029, and `%% d` is
  printed as written, where it came out as `style A fill: red` and `%% d` on a
  line of its own. 0.9.0 began to drop the character there, because mermaid.js
  draws the same picture without it, but the formatted text no longer drew the
  same SVG as the written text. Now the character stays, as 0.5.0 printed it, and
  it is still dropped where only whitespace follows it on its line, such as
  `style A fill:red` and a U+2028 at the end of a line.

- [#249](https://github.com/mmd-toolkit/mmd-toolkit/pull/249) [`8425c7c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8425c7c70e2063774316a4c7eac8e88a903ea591) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the data block of a `kanban` card with one space inside each end in the
  first formatting, where spaces or tabs follow a directive at the end of its
  line: `A@{ticket: 1} %%{x}%%` followed by two spaces was printed
  `A@{ticket: 1} %%{x}%%` and is now printed `A@{ ticket: 1 } %%{x}%%`.

- [#248](https://github.com/mmd-toolkit/mmd-toolkit/pull/248) [`6988037`](https://github.com/mmd-toolkit/mmd-toolkit/commit/6988037c2c650586af1e55d6bfc407f3d2d7a65d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a no-break space or another whitespace character that is no space or tab
  before a `%%` comment as written in the `title` of a pie chart and in an
  `accDescr` line of a pie chart or a gitGraph. Up to 0.9.1, `title T`, a no-break
  space, and `%% c` was printed `title T %% c`, which mermaid.js 10.9.8 draws as
  another title; it is no longer changed. The spaces and tabs beside the character
  are still printed as one space each.

- [#254](https://github.com/mmd-toolkit/mmd-toolkit/pull/254) [`58ca378`](https://github.com/mmd-toolkit/mmd-toolkit/commit/58ca378488cc6985deb6d23382516c47f9363c40) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a statement and the comment line that follows it after a U+2028 or U+2029
  on separate lines where only `;` and comment lines follow, in a `flowchart`, an
  `agentflow`, a `sequenceDiagram`, a `quadrantChart`, and an `xychart-beta`, so
  that formatting again changes nothing: `B --> C;;\u2028%% c`, an empty line, and
  a line `;` now print `B --> C` and `%% c` on separate lines.

- [#253](https://github.com/mmd-toolkit/mmd-toolkit/pull/253) [`8068da1`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8068da12d040dda5e23cc9ff71a7c2c816014903) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the body of a `treeView` as written where redrawing the branches would give
  a branch to a node that ends at a U+2028 or U+2029 before a comment or a
  directive, so that formatting again changes nothing and the drawing does not
  change: `├── a`, `b\u2028%%{x}%%`, a blank line, and `└── c` stay as they are.
- Updated dependencies:
  - [@mmd-toolkit/parser@0.4.1](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.4.1)
  - [@mmd-toolkit/ast@0.4.1](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fast%400.4.1)

## 0.9.1

### Patch Changes

- [#125](https://github.com/mmd-toolkit/mmd-toolkit/pull/125) [`bacab7e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/bacab7e409c1894295c831a139732d9e938d261f) Thanks [@renovate](https://github.com/apps/renovate)! - Accept any `marked` 18 release from 18.2.1 on instead of only 18.2.0, so that a
  project that also uses `marked` 18 can share one copy with the plugin.

## 0.9.0

### Minor Changes

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `agentflow-beta` label whose `@` stands before a `"` or a `{` without
  the spaces inside its brackets: `A[/ a@"b" /]` becomes `A[/a@"b"/]`. Before,
  since 0.4.0, every label with an `@` kept its spaces in an `agentflow-beta`,
  because mermaid.js rejects `A[x@]` there, so this label came out in two forms
  although mermaid.js draws both the same. Now only a label that needs the spaces
  keeps them, such as `A[ user@example.com ]`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `architecture-beta` group or service label without quotes when it needs
  none: `service api(server)["A.B"]` becomes `service api(server)[A.B]`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a space after the `block:` of a nested block in a `block` diagram:
  `block:group1:2` becomes `block: group1:2`. Until now, since the first release,
  the node touched the colon because the examples of mermaid.js write it so,
  although the space makes the node easier to distinguish from the keyword. Now
  the node follows one space, which mermaid.js reads the same.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the arrows of `block` diagrams and the arrow of a `quadrantChart` axis in
  their shortest form: `A ---> B` is now printed `A --> B`. Before, the length of
  the line stayed as written, because it is the author's choice, so the same arrow
  came out in two forms in one diagram although mermaid.js draws them the same.
  Now only the shortest form is printed, and an arrow that some versions of
  mermaid.js draw differently with another length, such as `---x`, stays as
  written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print spaces after commas in color functions in the `rect` and `box` of a
  `sequenceDiagram` and the `style` of a `venn-beta`: `rect rgb(191,223,255)`
  becomes `rect rgb(191, 223, 255)`. The colors were left as written, like the
  other texts of these statements, but mermaid.js draws them the same either way,
  and the examples of its documentation write the colors of a `sequenceDiagram`
  with the space, so the same color came out in two forms. Now these colors have a
  space after each comma, giving each color one form.
  
  > **NOTE:**\
  > Overturned in 0.11.0: these color functions are also printed
  > without spaces or tabs after the `(` and before a comma or the `)`, and in a
  > `box`, a color that not every browser reads stays as written.
  
  > **NOTE:**\
  > Overturned in 0.11.1: the color of a `rect` or `box` stays as
  > written where CSS compares `fill` by value, and the `stroke` and `fill` of a
  > Venn `style` where CSS compares `stroke` by value.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `TB` in the header of a `flowchart` as `TD`: `flowchart TB` becomes
  `flowchart TD`. Before, since 0.6.0, the direction stayed as written, because
  some versions of mermaid.js draw a flowchart with a subgraph that no link joins
  to the outside differently with `TB` than with `TD`, so every other flowchart
  came out in two forms that draw the same figure. Now the header is printed `TD`,
  as the documentation of mermaid.js writes it, and `TB` stays only for a
  flowchart with such a subgraph.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Separate `gantt` task names from their colons: `Short:a1, 2024-01-01, 3d`
  becomes `Short : a1, 2024-01-01, 3d`. Such names were left as written because
  the author had chosen the compact form, but mermaid.js draws the chart the same
  either way, and a chart that mixed the two forms printed the same task in two
  forms. Now such a name gets the space that the examples of the mermaid.js
  documentation write, without changing the drawing.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after the colon of a `gantt` task: `Task :a1, 2024-01-01, 30d`
  becomes `Task : a1, 2024-01-01, 30d`. The first item was printed against the
  colon, as task examples in the mermaid.js documentation are written, but
  Prettier prints a space after a colon that follows a name, so formatted tasks
  looked unlike names and values in the rest of a project. Now the first item
  stands after one space without changing the drawing.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Omit the optional colon from a `gitGraph` header with no direction: `gitGraph:`
  becomes `gitGraph`. Before, since 0.6.0, the colon stayed as written because an
  older version of mermaid.js required it, so the same diagram came out in two
  forms that draw the same figure. Now the colon is left out where it is optional,
  while a header with a directive keeps the colon that mermaid.js 10.9.8 requires.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `branch "commit-x"` as `branch commit-x` in `gitGraph`. Since 0.8.0, a
  name that started with a keyword or spelled one in another case kept its quotes
  to avoid being read as a keyword, so the same branch could come out in two forms
  that draw the same figure. Now such names lose unnecessary quotes while names
  read as keywords, such as `"Merge"`, keep them.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the direction `TD` of an `agentflow-beta` or a `swimlane-beta` header as
  `TB` also after a directive: `agentflow-beta%%{init: {}}%% TD` becomes
  `agentflow-beta %%{init: {}}%%TB`. Version 0.6.0 began to print `TD` as `TB` in
  these headers, but left it as written after a directive, so the same direction
  came out in two forms although mermaid.js draws both the same. Now it is printed
  `TB` in both places.

- [#82](https://github.com/mmd-toolkit/mmd-toolkit/pull/82) [`7c25dfb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7c25dfb066f3cb57b60753bddd9ca4cf1aaa8236) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the hexadecimal colors of styles in lower case: `style A fill:#F9F`
  becomes `style A fill: #f9f`, as Prettier prints the colors of CSS. The colors
  of a `classDef` in `classDiagram`, and of a `style` with one style in
  `stateDiagram`, keep their case, because mermaid.js 10.9.8 draws those lines as
  text.
  
  > **NOTE:**\
  > Overturned in 0.11.1: where CSS compares an attribute of the
  > drawing by value, a color of a style that the attribute holds keeps its case.

- [#82](https://github.com/mmd-toolkit/mmd-toolkit/pull/82) [`7c25dfb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7c25dfb066f3cb57b60753bddd9ca4cf1aaa8236) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a name or text with a `-` between its parts without quotes in `erDiagram`,
  `flowchart`, `swimlane-beta`, `agentflow-beta`, and `quadrantChart`:
  `"LINE-ITEM" ||--o{ ORDER : has` becomes `LINE-ITEM ||--o{ ORDER : has`. Before,
  since 0.8.0, a name with a `-` kept its quotes to avoid changing how mermaid.js
  reads the name, so `LINE-ITEM` and `ORDER` came out in two forms in one diagram.
  Now such a name is printed without quotes while a name that mermaid.js reads
  differently keeps them.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the first colon of a `journey` task touching its description:
  `Make tea : 5: Me` becomes `Make tea: 5: Me`. Before, since the first release,
  the whitespace before that colon stayed as written, because mermaid.js keeps it
  in the description, so the same task came out in different forms although all of
  them draw the same. Now the colon touches the description, as in the examples of
  the documentation of mermaid.js, and a section whose descriptions are padded to
  line the colons up stays as written.

  > **NOTE:**\
  > Overturned in 0.11.0: the colons of a section whose descriptions
  > are padded stand in one column, one space after the longest name.

- [#82](https://github.com/mmd-toolkit/mmd-toolkit/pull/82) [`7c25dfb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7c25dfb066f3cb57b60753bddd9ca4cf1aaa8236) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the labels of `flowchart` and `swimlane-beta` diagrams without quotes and
  the labels of shapes and the titles of flows of `agentflow-beta` diagrams in
  quotes, as the documentation of mermaid.js writes them: `A["Start here"]`
  becomes `A[Start here]` in a `flowchart`, and `A[Start]` becomes `A["Start"]` in
  an `agentflow-beta`. Before, since 0.8.0, a label stayed as written, because
  mermaid.js distinguishes a label in quotes from one without them, so the same
  label came out in two forms although it draws them the same. Now a label is
  printed in the form of the examples, and a label that needs its quotes, such as
  one with a bracket, keeps them.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a string after the `(-` opener of a `mindmap` or `kanban` shape without
  its quotes: `f(-"x")` becomes `f(-x)`. Before, since 0.8.0, the quotes stayed
  next to the dash of an opener as they do before a `-)` closer, so the same label
  came out in two forms although mermaid.js draws both the same after `(-`. Now
  the quotes stay only before a `-)` closer, which a text without quotes does not
  close.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after each comma of a list of names in `erDiagram`,
  `requirementDiagram`, `usecase-beta`, `stateDiagram`, `classDiagram`, and
  `sequenceDiagram`: `class A,B c,d` becomes `class A, B c, d`. These lists were
  printed with the commas touching the names, since the first version in
  `erDiagram`, `requirementDiagram`, and `usecase-beta` and since 0.5.0 in the
  others, as the mermaid.js documentation writes them, but Prettier prints a space
  after a comma in every language it formats, so a file formatted by Prettier lost
  a space that it prints elsewhere. Now a comma touches the name before it and has
  one space after it, which mermaid.js reads the same.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the colon of a `pie` section against its label: `"Dogs" : 386` is now
  printed `"Dogs": 386`. The colon was printed with a space on each side, as the
  examples in the mermaid.js documentation write it, but a label and its value are
  a key and its value, and Prettier prints no space before the colon that follows
  a key, so a formatted `pie` looked unlike the keys and values in the rest of a
  project. Now the colon touches the label and has one space after it, which
  mermaid.js reads the same.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the braces of a `radar-beta` curve with named entries with one space
  inside each end: `curve c{m: 60, s: 70}` is now printed
  `curve c{ m: 60, s: 70 }`. The braces were printed tight, like those of a curve
  of values, but a list of names and values is the kind of braces that Prettier
  prints with a space inside, so these curves looked unlike the objects in the
  rest of a project. Now a curve with named entries has the space, which
  mermaid.js reads the same, and a curve of values only, `curve c{85, 90}`, stays
  tight.

- [#82](https://github.com/mmd-toolkit/mmd-toolkit/pull/82) [`7c25dfb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7c25dfb066f3cb57b60753bddd9ca4cf1aaa8236) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove unnecessary quotes from `sankey` source and target names:
  `"R&D",Product,10` becomes `R&D,Product,10`. Before, since 0.8.0, names such as
  this kept their quotes to preserve names containing punctuation, so the same
  source or target came out in two forms depending on how its author wrote it. Now
  such names are printed without quotes while a text with a comma keeps them.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the colon of a `stateDiagram` description against the id of its state:
  `A : waiting` is now printed `A: waiting`. The colon was printed with a space on
  each side to match a transition label, so state descriptions looked unlike the
  descriptions in the mermaid.js documentation. Now a description uses the form of
  those examples while transition labels keep one space on each side of the colon.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Add a missing space before the `:` between a period and an event or between
  events of a `timeline`: `2004: Facebook: Google` becomes
  `2004 : Facebook : Google`. Before, since the first release, the whitespace
  before a `:` stayed as written, because mermaid.js keeps it in the text of the
  period and of the event, so the same timeline came out in different forms
  although all of them draw the same. Now a missing space is added, as in the
  examples of the mermaid.js documentation, and existing whitespace stays as
  written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the header of a `treemap` or `ishikawa` diagram without `-beta`, and the
  header of an `ishikawa` diagram in lower case: `ISHIKAWA-BETA` becomes
  `ishikawa`. Until now, since 0.6.0, every header stayed as written to avoid
  names that older versions of mermaid.js could not read, so these diagrams came
  out in multiple spellings that draw the same figure. Now the shorter name is
  printed unless it would change an `ishikawa` root.

- [#82](https://github.com/mmd-toolkit/mmd-toolkit/pull/82) [`7c25dfb`](https://github.com/mmd-toolkit/mmd-toolkit/commit/7c25dfb066f3cb57b60753bddd9ca4cf1aaa8236) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the colon of an `include` or `extend` link in `usecase-beta` with a space
  on each side: `Checkout ..>:include Browse` becomes
  `Checkout ..> : include Browse`. Before, the colon touched the arrow and the
  keyword as part of one operator, which is not how the documentation of
  mermaid.js writes it, so the form that its examples use came out as another one.
  Now the link is printed as the examples write it, and the keyword is still
  printed in lower case.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the colon of the size of a `venn-beta` `set` or `union` with one space on
  each side: `set A["Alpha"]:20` is now printed `set A["Alpha"] : 20`. Before, the
  colon touched the name or label before the size, as the documentation of
  mermaid.js writes it, but the size belongs to the whole declaration, and in a
  `union` a colon against the last name looked like the size of that name alone.
  Now the colon stands between the declaration and its size, the way an operator
  between two things does, and mermaid.js reads the same diagram.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the statements of a `venn-beta` diagram one step under its header: `set A`
  under the header was printed at column one, and is now printed with two spaces
  before it. The statements stood at column one so that indenting could not change
  how mermaid.js reads a `text` line, but that left every `venn-beta` diagram
  without the indentation of the mermaid.js documentation's examples. Now `set`,
  `union`, `style`, and `title` stand one step deep, and a `text` line with its
  own target stays level with the header.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the properties of a `venn-beta` `style` statement as `key: value`:
  `style A fill:#f00` was printed as written, and is now printed
  `style A fill: #f00`. Both spellings were left as written to follow the examples
  of the mermaid.js documentation, so the same property could be printed in two
  forms. Now a property is printed with the space after its colon, which
  mermaid.js reads the same.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Decide what stays as written from mermaid.js `10.9.8`, `11.7.0`, `11.17.2`,
  `12.0.0`, and `12.3.0`: a form is printed only where each of them that has the
  diagram type draws it the same. For a diagram type that was added later than the
  oldest of these versions of a major version, the first minor version that has
  it, at its latest patch, counts in its place for that diagram type alone.

### Patch Changes

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `direction` text after an empty `accTitle:` from becoming a direction
  statement in `classDiagram`, `stateDiagram`, `erDiagram`, and
  `requirementDiagram`: `  accTitle:` followed by `    direction LR` in an
  `erDiagram` was printed `  accTitle: direction LR`, which mermaid.js reads as a
  direction and not as the title, and is now printed `accTitle: direction LR` at
  the start of its line.

  > **NOTE:**\
  > Overturned in 0.11.0: in an `erDiagram` and a
  > `requirementDiagram`, such an `accTitle:` that follows another statement on
  > its line is printed on a line of its own.

  > **NOTE:**\
  > Overturned in 0.12.0: an `erDiagram` line that stays one line,
  > since it holds a `;` or a `%%`, is indented where another statement stands
  > before the `accTitle:`.

- [#100](https://github.com/mmd-toolkit/mmd-toolkit/pull/100) [`d327597`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d327597deb31d73b60dd60e90cf7ea997dcf6a8c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `agentflow-beta` heading that holds a directive and ends with a `;` that
  the line rule ignores and whitespace, which was printed in one form and, when
  formatted again, in another: `flow F%% style:#x %%{init: {}}%%;` followed by two
  spaces is now printed `flow F%% style:#x%%{init: {}}%%` at once, and
  `accDescr {style:#x} flow F #%%{init: {}}%%;` followed by two spaces is printed
  without the `;` at once. `flow F%% style:#x ;;` keeps the space before the `;;`,
  and `flow F%% style:#x %%{init: {}}%%;;` the space before the directive, where
  they were printed as `flow F%% style:#x;;` and
  `flow F%% style:#x%%{init: {}}%%;;`, which mermaid.js rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a tab between the words of an `architecture-beta` label:
  `service api(server)["A<tab>B"]` becomes `service api(server)[A<tab>B]` instead
  of replacing the tab with a space.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `classDiagram` name in backticks that lost them only at a second
  formatting: ``class `Alpha` {Word %% c}`` kept its backticks at the first
  formatting and lost them at the second, and now loses them at the first.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a class body inside a `namespace` of a `classDiagram` that was printed
  differently when it was formatted a second time:
  `namespace Alpha { class Beta { +style:#x; } }` is printed with each `}` on a
  line of its own at the first formatting.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that mermaid.js rejects in a `classDiagram`:
  `call%%{init: {}}%%()--> B` was printed with a space after `call`, as
  `call %%{init: {}}%%()--> B`, and now stays as written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a tab after the visibility mark of an attribute of a `classDiagram`:
  `+<tab>int x` was printed `+int x`, which mermaid.js 10.9.8 draws with another
  name, since it reads the tab as part of the name.

- [#98](https://github.com/mmd-toolkit/mmd-toolkit/pull/98) [`d71a9ce`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d71a9ce50546c5f06e7da5f2d37c255ccc09728d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `style` or `classDef` line that follows `accDescr {}` in a `classDiagram`:
  `accDescr {} style A fill:#f00;` was printed as
  `accDescr {} style A fill: #f00;`, which mermaid.js reads differently or
  rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the closing `}` of a `classDiagram`, `erDiagram`, or `stateDiagram` block
  on its line where a `;` that mermaid.js ignores follows it:
  `class Alpha { +style:#x };` was printed with `};` on a line of its own, which
  mermaid.js rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the lines of a `%%` comment together where a directive between them holds a
  line separator (U+2028 or U+2029): the separator inside the directive was read
  as the end of a comment line. In a `sequenceDiagram` with the four lines
  `# native`, a U+2028, `%% first`; `%% middle`; `%%{x:`, a U+2028, `}%%%% last`;
  and `remainder`, the first line came out as two lines, which mermaid.js rejects.

- [#94](https://github.com/mmd-toolkit/mmd-toolkit/pull/94) [`fbcfe50`](https://github.com/mmd-toolkit/mmd-toolkit/commit/fbcfe50b6ea07e2fea1183618eb8214e7fd77970) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a description block over several lines that starts on a line holding a `;`
  in the form with the colon at the first formatting, in every diagram type:
  `A --> B; accDescr {`, `d`, and `} B --> C` of a `stateDiagram` was printed with
  the block the first time and as `A --> B; accDescr: d` the second time, and is
  now printed as `A --> B; accDescr: d` and `B --> C` at once. A block whose text
  holds a `;` that the form with the colon would make mermaid.js read otherwise
  stays as written.

- [#100](https://github.com/mmd-toolkit/mmd-toolkit/pull/100) [`d327597`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d327597deb31d73b60dd60e90cf7ea997dcf6a8c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a description block as written where a `;` and a comment follow it on its
  line: `accDescr {D}; %% c` in an XY chart, a quadrant chart, or an agentflow
  diagram was printed `accDescr: D; %% c`, which mermaid.js reads as another
  description. A `;` that a statement after the block holds does not keep it:
  `accDescr {x} A->>B: x #a%%{init: {}}%%; %%{init: {}}%%` in a sequence diagram
  is printed `accDescr: x` and the message on a line of its own.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `accDescr` block in the form with the colon also where its only line
  break stands inside a directive: `accDescr {a %%{init:` followed by `{}}%% b}`
  on the next line becomes `accDescr: a %%{init:` and `{}}%% b`, as mermaid.js
  reads the description as one line.

- [#100](https://github.com/mmd-toolkit/mmd-toolkit/pull/100) [`d327597`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d327597deb31d73b60dd60e90cf7ea997dcf6a8c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `accDescr {style:#x} direction LR;;` at the first column in a `flowchart`,
  `swimlane-beta`, or `agentflow-beta` diagram, also inside a subgraph or a flow,
  where indenting it made mermaid.js read an empty accessibility description
  instead of `style:#x`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `flowchart` or `erDiagram` line as written, with its indentation, where
  mermaid.js reads `direction` and a direction value in it only after it removes a
  `;` or a comment line: `accTitle:style:#x,direc;tion TB` and an `accTitle:` of
  `direction` with `TB` after a comment line were indented, which turned them into
  direction statements and dropped the title.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a space put between a data block and the edge id after it in `flowchart` and
  `swimlane-beta`: `A@{ shape: circle }e1@--> B` was printed
  `A@{ shape: circle } e1@--> B` since 0.4.0, which mermaid.js 11.7.0, 11.17.2,
  and 12.0.0 reject in `flowchart`, and 11.16.1, 11.17.2, and 12.0.0 reject in
  `swimlane-beta`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the attributes of an `erDiagram` entity on one line where a later one has a
  pair of `~`: `int a PK List~int~ b` was printed as `int a PK` and `List~int~ b`
  on two lines, which mermaid.js 10.9.8 draws as two attributes in place of one.

- [#86](https://github.com/mmd-toolkit/mmd-toolkit/pull/86) [`ff4b39a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ff4b39ae943932cc050b479dd1e44af024a67cfa) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the attribute block of an `erDiagram` entity over several lines as any
  attribute block also on a line that stays as written, such as after an entity
  `1` that touches a letter: `1A {`, a line break, and `}` now becomes `1A { }`.
  Before, the whole statement stayed as written, because moving text of such a
  line can change how mermaid.js reads it, so an empty block written over several
  lines stayed over several lines, although it is ` { }` everywhere else. Now the
  `}` and the attributes below the `{` line are printed as in any other block,
  keeping the text up to the `{` of a line that a comment line joined as written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep an `erDiagram` keyword that touches a `-` as written: `class-A a` was
  printed `class -A a`, which mermaid.js 10.9.8 rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the case of `direction`, its value, `subgraph`, and `end` in an
  `erDiagram`: `SUBGRAPH S` with `END` no longer becomes `subgraph S` with `end`.
  Version 0.6.0 began to print these words in the case of the examples in the
  documentation of mermaid.js, but mermaid.js 10.9.8 and 11.7.0 read them as the
  names of entities, so the diagram that they draw changed once the text was
  formatted. Now these words stay as written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep adjacent `erDiagram` statements on one line when splitting them changes the
  drawing in mermaid.js 11.7.0: `12a` was printed as `12` and `a` on two lines,
  and now stays `12a`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep an `erDiagram` statement that starts with whitespace other than a space or
  a tab, such as a line separator (U+2028 or U+2029) or a no-break space, on its
  line where more of the statement follows it: `"Alpha"`, a no-break space, and
  `{ int x }` on one line was printed with the no-break space and the block on
  lines of their own, which mermaid.js 10.9.8 and 11.7.0 reject.

- [#108](https://github.com/mmd-toolkit/mmd-toolkit/pull/108) [`07b0513`](https://github.com/mmd-toolkit/mmd-toolkit/commit/07b0513679ac43549521f1b072cf109bb37d0279) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an ER `style` or `classDef` that ends in a U+2028 or U+2029 as
  `style A fill: red`, with or without a `;` after it and whatever follows it.
  Before, the line stayed as written (`style A fill:red` and the character), as
  0.5.0 began to print it, because mermaid.js stores the character in the text of
  the style, so the same style came out in two forms depending on a character that
  cannot be seen, although mermaid.js draws the same figure without it. Now the
  character goes, with the `;` where there is one, and stays only where dropping
  it would change what mermaid.js reads, such as before a comment line and a
  statement.
  
  > **NOTE:**\
  > Overturned in 0.9.2: a U+2028 or U+2029 that a comment or a
  > directive follows on its line stays as written, as in `style A fill:red`, a
  > U+2028, a U+2029, and `%% d`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a statement that starts with whitespace other than a space or a tab, such
  as a line separator (U+2028 or U+2029) or a no-break space, on its line where a
  comment follows it, in an `erDiagram` and a `treeView-beta`: `"Foo"`, a U+2028,
  and `%% c` on one line of an `erDiagram` came out on two lines, which lost the
  entity that mermaid.js reads from the separator.

- [#86](https://github.com/mmd-toolkit/mmd-toolkit/pull/86) [`ff4b39a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ff4b39ae943932cc050b479dd1e44af024a67cfa) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `eventmodeling` diagram that came out differently when it was formatted a
  second time: `given evt A %%{{tail}}%%` after `gwt 01` and a `%%{{one}}%%` line
  was printed with the `%%{{tail}}%%` on a line of its own, and with `evt A` below
  `given` the next time, and it now stays on one line.

- [#86](https://github.com/mmd-toolkit/mmd-toolkit/pull/86) [`ff4b39a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ff4b39ae943932cc050b479dd1e44af024a67cfa) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an `eventmodeling` description block over several lines being separated from
  what follows its `}` on its line, a statement or a `%%{{native}}%%`:
  `y;} tf 17 evt End` below `accDescr {x` was split into two lines.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Put no space after a `;` that mermaid.js ignores where a word touches it in an
  `eventmodeling` diagram: `/*style:#x*/;title` was printed with a space after the
  `;`, which mermaid.js rejects.

- [#97](https://github.com/mmd-toolkit/mmd-toolkit/pull/97) [`e78de65`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e78de659da4afed08cb7bf21f05550dabf91f1cd) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the whitespace at the start of the line after a `%%{` directive that is not
  closed in an `eventmodeling` diagram, which was dropped: ` tf 23 evt End` after
  `%%{wrap foo` was printed as `tf 23 evt End`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep whether whitespace stands before the `color` or `text-align` of a `style`
  and a `linkStyle` in `flowchart`, and of a `style` in `classDiagram`:
  `style A fill:#f00,color:white` was printed `style A fill: #f00, color: white`,
  which mermaid.js 10.9.8 draws with another text colour.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the space before the `:` of a `fill` in a `linkStyle` of a `flowchart` or a
  `swimlane-beta`: `linkStyle 0 fill :red` was printed `linkStyle 0 fill: red`,
  which draws the text of the link in another colour in mermaid.js 11.7.0, and in
  every version for a `swimlane-beta`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace after a backslash that ends a style of a `style` in
  `flowchart`: `style A stroke-width:3px\ ,stroke:#0f0` was printed with the space
  dropped, which mermaid.js 10.9.8 draws with another style.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the text after frontmatter as written when an HTML tag starts in the
  frontmatter and ends after it: an `erDiagram` with `title: <a` in its
  frontmatter and the body `"b="c">d"` now keeps that body on one line instead of
  splitting it into three lines that mermaid.js rejects.

  > **NOTE:**\
  > Overturned in 0.12.0: the text is formatted where no `=` stands
  > from the `<` of the tag on.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep one whitespace character after the `:` of a `gantt` task without data also
  where the task follows a description on its line: `accDescr {style:#x} A;:` and
  two spaces lost both, and mermaid.js rejected the output; one of them now stays.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `gantt` task named like a keyword from turning into another statement
  when aligning task colons: `title:T` now becomes `title: T`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Line up the colon of a `gantt` task on the first formatting even when another
  statement precedes it: after `Short   : 1d`, `axisFormat %m #a   : 1d` now
  prints as `axisFormat %m` and `#a    : 1d` on separate lines.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of a `gitGraph` branch named `options`: `branch "options"` was
  printed `branch options`, which mermaid.js 10.9.8 rejects.

- [#103](https://github.com/mmd-toolkit/mmd-toolkit/pull/103) [`903ba9a`](https://github.com/mmd-toolkit/mmd-toolkit/commit/903ba9ab4be6628e834b6b9c2f8a86050747375e) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a description block that lost its text in `flowchart`, `swimlane`, and
  `agentflow` when a direction followed it on its line:
  `accDescr {D;} direction TB;` was printed indented, which made mermaid.js read
  the whole line as a direction, and is now printed at the first column as
  written.

- [#104](https://github.com/mmd-toolkit/mmd-toolkit/pull/104) [`e37b563`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e37b5633c4903306bbcadf05ab3fba526e250764) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a line that ends with a `;` that mermaid.js ignores and spaces or tabs after
  it, in `timeline`, `journey`, `treeView`, `radar`, `usecase`, `cynefin`, `info`,
  `pie`, `gitGraph`, `packet`, `architecture`, `treemap`, `ishikawa`, and the
  title of `gantt`: `title style fill:#f00 ;` followed by a space was printed with
  the space before the `;` and, formatted again, without it, and is now printed
  `title style fill:#f00;` at once.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep `ishikawa` indentation needed to preserve the drawing: `ishikawa`, `R`,
  `  A`, ` B`, and `  C` on successive lines now stay as written instead of
  placing every cause one step under `R`, which mermaid.js 11.13.0 draws
  differently.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the keywords, strings, and numbers of a line whose whitespace stays as
  written in the same form as on the other lines: in a `gantt`, the line
  `EXCLUDES  %%{init: {}}%%` with a space after the directive kept its capitals,
  and is now printed with `excludes`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the spaces around a `flowchart` or `swimlane-beta` label that holds an `@`:
  `A[ user@example.com ]` no longer becomes `A[user@example.com]`. Version 0.4.0
  began to print such a label without the spaces, so that a label comes out in one
  form, but several versions of mermaid.js reject `A[user@example.com]`, so a
  diagram that drew there stopped drawing once it was formatted. Now the spaces
  stay as written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the quotes of a `mindmap` or `kanban` label that a directive separates from
  the dash of a `-)` closer: `f("x"%%{init: {}}%%-)` was printed
  `f(x%%{init: {}}%%-)`, which mermaid.js draws differently.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep lines and whitespace that mermaid.js 10.9.8 reads as `pie` or `gitGraph`
  title or description text: `"A":1` after an empty `accTitle:` now stays as
  written instead of gaining a space in the title.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave the quotes of a text as written where a line separator (U+2028 or U+2029)
  and a comment after it join its line to the next one: in a `requirementDiagram`,
  `element "b"`, a U+2028, and `%% c` above a line `{` was printed without the
  quotes, and now stays as written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `accDescr { ... }` block of a railroad diagram as a block where a
  comment of that diagram type follows it on its line: `accDescr { d } ; c` in
  `railroad-abnf-beta` was printed `accDescr: d ; c`, which made the comment part
  of the description.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that changed when it was formatted a second time in `agentflow-beta`,
  `block-beta`, `mindmap`, and `treemap`, where a `;` ends a name or a style
  beside text that mermaid.js removes: `classDef c fill:red%%{init: {}}%%;` of a
  `block-beta` is printed `classDef c fill: red%%{init: {}}%%` at the first
  formatting.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace beside the `()` of a `sequenceDiagram` message and before
  `<<->>` and `<<-->>` as written: `A ()   <<->> B: x` stays as written. Version
  0.5.0 made `()` touch the participant to print message punctuation one way, but
  mermaid.js 10.9.8 and 11.7.0 read that form with different participant names,
  and 10.9.8 also reads `<<` as part of a name. The whitespace now stays as
  written, and activation marks still touch their participant.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep one whitespace character after the `:` of a `sequenceDiagram` message or
  note whose text is only whitespace: `A->>B:   ` is now printed `A ->> B: `
  instead of `A ->> B:`. Before, the whitespace was dropped, because mermaid.js
  12.3.0 reads both forms the same, but mermaid.js 10.9.8 rejects a `:` with
  nothing after it, so a diagram that drew there stopped drawing once formatted.
  Now one whitespace character stays, the first one as written.

- [#100](https://github.com/mmd-toolkit/mmd-toolkit/pull/100) [`d327597`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d327597deb31d73b60dd60e90cf7ea997dcf6a8c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `sequenceDiagram` whose `title` or `end` has a `;` that the line rule
  ignores after it: `accDescr {style:#x} title x;` followed by two spaces and
  `A->>B: style:#x;; end;` were printed with the `;` and, formatted again, without
  it, and are now printed without it at once. Keep `end` on the line of the text
  that its comment needs: `A->>B: x;end #;` is printed `A ->> B: x; end #;`, and
  `accDescr {style:#x} end [#12](https://github.com/mmd-toolkit/mmd-toolkit/issues/12); %%{init: {}}%%` stays on one line, where splitting
  it printed text that mermaid.js rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `sequenceDiagram` note and the statement after its directive on one line:
  `Note over A:%%{init: {}}%%  ;actor B` was printed as
  `Note over A:%%{init: {}}%%` and `actor B` on two lines, which mermaid.js 10.9.8
  rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `participant` or `actor` of a `sequenceDiagram` as written where
  mermaid.js 10.9.8 and 11.7.0 read its data block as a part of the name:
  `participant A @{x}` no longer becomes `participant A@{ x }`. Version 0.5.0
  began to attach the block to the name and to print one space inside each of its
  ends, as mermaid.js 12.3.0 reads the same participant either way, but those two
  versions then draw a participant with another name. Now such a line stays as
  written, and a block that they do not read as a name, such as
  `@{ "type": "queue" }`, is printed as before.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a line together where a `;` that mermaid.js ignores stands between a
  statement and its value on the next line: in a `sequenceDiagram`,
  `participant A@{"style":"x:#y"};title;` followed by `T` was split into two lines
  that mermaid.js rejects, and is now printed
  `participant A@{"style":"x:#y"};title; T`.

- [#100](https://github.com/mmd-toolkit/mmd-toolkit/pull/100) [`d327597`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d327597deb31d73b60dd60e90cf7ea997dcf6a8c) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix a `sequenceDiagram` line that ends with a `;` after a comment:
  `accDescr {} A->>B: x #style:#x; ` was printed on one line and, formatted again,
  on two lines, and is now printed on two lines at once; so is the `end` in
  `A->>B: style:#x;; end #;`, with or without whitespace after the `;`. A line
  whose `style:#x` stands in another statement, as in
  `accDescr {style:#x} A->>B: x #a;`, stays on one line, where it was split and
  the message was read differently; so does such a line of an `else`, `and`, or
  `option`, and of an `end`, and one whose entity name a directive splits
  (`x #a%%{init: {}}%%;`).

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `stateDiagram` line starting with `%` together: `% not a comment` was
  printed as four lines, which some older versions of mermaid.js draw as states
  instead of reading the whole line as a comment.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the commas of a `style` with one style in a `stateDiagram` as written:
  `style A fill:rgb(1,2,3)` is now printed `style A fill: rgb(1,2,3)`, not
  `style A fill: rgb(1, 2, 3)`. Version 0.6.0 began to print one space after these
  commas, as mermaid.js 12.3.0 reads the same style either way, but mermaid.js
  10.9.8 draws the text of such a line, so the text in its diagram changed once
  the line was formatted. Now these commas stay as written, and a line with
  several styles, such as `style A fill:red,stroke:blue`, is printed as before.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the `;` that ends a `style` of a `stateDiagram`: `style A fill:red;` no
  longer becomes `style A fill: red`. Version 0.5.0 began to drop this `;`, as
  mermaid.js 12.3.0 reads the line the same without it, but mermaid.js 10.9.8
  reads the `;` as a state of its own, so a state disappeared from the diagram
  that it draws once the text was formatted. Now the line stays as written, and
  the `;` of a `classDef` is dropped as before.

- [#102](https://github.com/mmd-toolkit/mmd-toolkit/pull/102) [`49d0b62`](https://github.com/mmd-toolkit/mmd-toolkit/commit/49d0b6257471ec26ec2f438834f6f998ead81f95) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the case of a hex color in a `style` or `classDef` that mermaid.js reads as
  one word with the characters after it: in `erDiagram` and `requirementDiagram`,
  `style A fill:#F9F ab` was printed `fill: #f9f ab`, which changes the style that
  mermaid.js reads from `fill:#F9Fab` to `fill:#f9fab`, and is now printed
  `fill: #F9F ab`; in the other diagram types a color followed by a U+2028,
  U+2029, U+00A0, U+3000, or vertical tab and more text stays as written for the
  same reason. In `erDiagram`, a letter on the next line that a color followed by
  `;` touches is now written in the case of the color.

- [#109](https://github.com/mmd-toolkit/mmd-toolkit/pull/109) [`1b96a31`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1b96a31c794d1b56cff4fba07d6386479d7c8895) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a form feed at the end of a `treemap` `classDef` or after its directive,
  and before a same-line comment in `flowchart`, `swimlane`, `class`, `state`,
  `block`, and `treemap`, as a space or a tab is printed: `classDef aa fill:red`
  and a form feed becomes `classDef aa fill: red`. Before, the form feed stayed as
  written, because the rule left alone every whitespace character other than a
  space and a tab, so the same style came out in two forms depending on a
  character that cannot be seen, although CSS reads a form feed as whitespace and
  mermaid.js draws the same figure without it. Now it is left out, or printed as
  one space before a comment, and a character that CSS does not read as
  whitespace, such as a no-break space, stays, and so do the form feeds beside it.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep unusual trailing whitespace needed for the drawing in the styles of
  `flowchart`, `classDiagram`, `agentflow-beta`, and `erDiagram`:
  `classDef c fill:red` followed by a no-break space (U+00A0) stays as written in
  `classDiagram`.

- [#101](https://github.com/mmd-toolkit/mmd-toolkit/pull/101) [`ff9f8b5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ff9f8b5671d6d008e35e862e43f46922f5dec6a4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `style` or `classDef` statement from taking the next statement into it
  where a U+2028 or U+2029, a `;`, and a comment line follow it: `flowchart`,
  `swimlane`, and `agentflow` keep the `;`, and `erDiagram` drops it with the
  character, so `style A fill:red`, U+2028, `;`, `%% c`, and `x` is printed
  `style A fill: red`, `%% c`, and `x`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the second space in `subgraph  S` of a `flowchart` or `swimlane-beta`
  diagram when a later link names the subgraph: it was printed `subgraph S`, which
  draws that edge from the subgraph instead of a separate node `S` in mermaid.js
  10.9.8, 11.7.0, and 11.17.2 for `flowchart`, and 11.16.1 and 11.17.2 for
  `swimlane-beta`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the direction `td` of a `timeline` header in lower case: `timeline td` no
  longer becomes `timeline TD`. Version 0.6.0 began to print it as `TD`, as the
  examples in the documentation of mermaid.js write it, but mermaid.js 10.9.8 and
  11.7.0 read the word as the text of a period, so that text changed in the
  diagram that they draw once the text was formatted. Now the direction stays as
  written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the text after the direction of a `timeline`, and a description block that
  starts on that line with what follows it, on the header line:
  `timeline TD title T` was printed as `timeline TD` and `title T` on two lines,
  which mermaid.js 10.9.8 and 11.7.0 draw as a different period.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix an error that stopped the formatting where a line ends with a `;` that
  mermaid.js ignores and its statement goes on in the next line: in a `timeline`,
  `accDescr {style:#x} A:;` followed by `e` is now printed
  `accDescr {style:#x} A :; e`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `timeline` title whose text starts with `#` as written: `title  # c`,
  with two spaces, was printed `title # c`, which mermaid.js 10.9.8 reads as a
  period.

- [#101](https://github.com/mmd-toolkit/mmd-toolkit/pull/101) [`ff9f8b5`](https://github.com/mmd-toolkit/mmd-toolkit/commit/ff9f8b5671d6d008e35e862e43f46922f5dec6a4) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a no-break space, U+2028, U+2029, U+3000, a vertical tab, or a byte order
  mark at the end of a `classDef` of a `treemap`, and the `;` before a comment
  line after U+2028 or U+2029: mermaid.js draws another figure without them, and
  the statement took the next one into it. `classDef aa fill:red`, U+00A0, `;` is
  printed `classDef aa fill: red`, U+00A0.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep an unindented `title`, `accTitle`, or `accDescr` of a `treemap` at the
  start of its line: `title T` no longer becomes `  title T`, which mermaid.js
  11.8.1 rejects.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between a `title` without text and a directive or a comment
  after it on its line, in `treemap` and `treeView-beta`: `title %%{init: {}}%%`
  was printed `title%%{init: {}}%%`, and now stays as written.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the rows of a `treemap` or a `treeView-beta` as written where text that
  mermaid.js removes joins two of them: in a `treemap`, `"A" %%{x: w` followed by
  `  "B": 1` lost the space before the `%%{`, which made `B` a sibling of `A`
  instead of its child.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the whitespace after a directive that is not closed when text follows it on
  its line: `%%{x: w B` was printed `%%{x: wB`, which changes the argument of the
  directive and drops the `B` from the diagram.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave a comment line inside the parentheses of a color function of a `venn-beta`
  style as it is written: the `)` in `%% ) x  y` between the lines of
  `fill:rgb(1,` and `2,3)` ended the function early, and the runs in the comment
  were joined.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a long `wardley-beta` arrow attached to the name before it: `Alpha-->Beta`
  becomes `Alpha--> Beta`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep a `wardley-beta` name that ends with `-` touching its arrow when a
  directive stands between them: `Alpha-%%{init: {}}%%->Beta` becomes
  `Alpha-%%{init: {}}%%-> Beta`.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Read `white-space` where a `;` that mermaid.js ignores splits the word: with
  `classDef c fill:#fff,white-;space:pre`, the title `Title  text` of a
  `flowchart` subgraph was printed `Title text`, and now keeps its two spaces.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `xychart-beta` `accDescr { ... }` block as `accDescr: ...` at the first
  formatting where a comment follows the statement after the block on its line:
  `accDescr { a } title T %% c` kept the block at the first formatting and became
  `accDescr: a` at the second.

- [#84](https://github.com/mmd-toolkit/mmd-toolkit/pull/84) [`d795bf6`](https://github.com/mmd-toolkit/mmd-toolkit/commit/d795bf650d56953f3e745a4a10e7c49337263061) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the title of an `xychart-beta` in quotes also where a directive stands
  before it: `title %%{wrap x}%%abc` becomes `title %%{wrap x}%%"abc"`.
- Updated dependencies:
  - [@mmd-toolkit/parser@0.4.0](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.4.0)
  - [@mmd-toolkit/ast@0.4.0](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fast%400.4.0)

## 0.8.0

### Minor Changes

- [#76](https://github.com/mmd-toolkit/mmd-toolkit/pull/76) [`c7830a9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7830a99f39f4984c6742f2161ea227f1d94240f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print an `accDescr { ... }` block that holds one line of text as
  `accDescr: ...`, also when the text stands on a line of its own:
  `accDescr {a b}` becomes `accDescr: a b`. Before, a block stayed a block
  (`accDescr { a b }`) and `accDescr: a b` stayed as written, so one description
  was printed in two forms depending on how its author wrote it, although
  mermaid.js draws the same figure from both and its documentation never writes a
  description in a block on one line. A block stays a block where `accDescr: ...`
  would not hold or read the description the same, such as a text over several
  lines.

  > **NOTE:**\
  > Overturned in 0.12.0: a name or a label on a line of a `usecase`
  > diagram that holds a `;` takes the same quotes as on another line, as in
  > `Other -- "a;b" --> Third`.

- [#76](https://github.com/mmd-toolkit/mmd-toolkit/pull/76) [`c7830a9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7830a99f39f4984c6742f2161ea227f1d94240f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a text with or without quotes in the form that the examples in the
  documentation of mermaid.js use at least twice as often, in `sankey`, `er`,
  `requirement`, `wardley`, `gitgraph`, `quadrant`, `xychart`, `venn`, `usecase`,
  `architecture`, `mindmap`, `kanban`, and `c4`, and in `flowchart` and `swimlane`
  for the name of a subgraph, in `agentflow` for the names of a flow and a
  connector and the title of a connector, and in `class` for the names of a class
  and a namespace: `"CUSTOMER" ||--o{ "ORDER" : "places"` in `er` becomes
  `CUSTOMER ||--o{ ORDER : places`, and `Login(Log in)` in `usecase` becomes
  `Login("Log in")`. Before, the formatter kept a text with or without quotes as
  written, because a quoted text can hold what a bare one cannot, so the same text
  came out in two forms depending on how its author wrote it, although mermaid.js
  reads both the same. Now the form changes only where mermaid.js reads both the
  same, so a text stays as written where the other form would be read differently,
  such as one with a comma.

### Patch Changes

- [#76](https://github.com/mmd-toolkit/mmd-toolkit/pull/76) [`c7830a9`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c7830a99f39f4984c6742f2161ea227f1d94240f) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix the formatter changing the tags of `Enterprise_Boundary`, `System_Boundary`,
  and `Container_Boundary` in a C4 diagram: it printed a run of spaces as one
  space, so `System_Boundary(s, "S", "a  b")` came out as
  `System_Boundary(s, "S", "a b")`, which mermaid.js reads as other tags.

## 0.7.0

### Minor Changes

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `,` between the styles of a class `style` or `classDef` that are words
  without a `:` with no space before it and one space after it:
  `style A bold ,italic` becomes `style A bold, italic`.

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the whitespace after the `{` of a multi-line `accDescr` block, in
  every diagram type that has one: the line `accDescr { ` (a space after the
  brace) is printed `accDescr {`.

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Put the colons of the tasks of a Gantt `section` one space after its longest
  name when some names are padded. `Short   :a1, 2014-01-01, 3d` above
  `Another long task          :a2, after a1, 2d` becomes:
  
  ```mmd
  Short             :a1, 2014-01-01, 3d
  Another long task :a2, after a1, 2d
  ```

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `@{ ... }` block of a flowchart, agentflow or kanban node on lines of
  its own, one entry on each line, when the block is on one line that is longer
  than `printWidth`. A one-line
  `A@{ shape: rect, label: "A process step with a long label", pos: "t", h: 60, constraint: "on" }`
  becomes:
  
  ```mmd
  A@{
    shape: rect
    label: "A process step with a long label"
    pos: "t"
    h: 60
    constraint: "on"
  }
  ```

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Type `parsers` and `printers` of the plugin with the name `mermaid`, as the
  plugins of Prettier do, so that `parsers.mermaid` and `printers.mermaid` are
  known to exist. Indexing them with a string variable, as in `parsers[name]`, is
  now a type error: index `plugin.parsers?.[name]` of the default export instead.

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces or tabs between the words of a `style`, a `classDef`, or a
  `linkStyle` as one space in flowchart, agentflow, class, state, block, usecase,
  ER, requirement, treemap, and venn diagrams, except where CSS reads it as part
  of the value (inside a string, a comment, or `url(`, or the space that ends an
  escape such as `\20 `) or mermaid.js keeps it (inside `rgb(…)` of a venn
  diagram): `style A fill   #f00` becomes `style A fill #f00`, and
  `classDef c stroke-dasharray: 5    5` becomes
  `classDef c stroke-dasharray: 5 5`. A style that starts with a `:`, or whose `:`
  follows an escaped space, is printed like the others: `style A :  red   x`
  becomes `style A : red x`.
  
  > **NOTE:**\
  > Overturned in 0.11.0: the spaces and tabs just inside a
  > parenthesis of a style, those of `url(` and of a venn color function
  > included, are left out, as in `style A fill: url(a,b)`.

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Leave out the whitespace at the end of the line of a flowchart `subgraph` whose
  name has several words, and print the whitespace between the name and a
  directive after it as one space, also in a swimlane diagram: `subgraph S1 S2 `
  becomes `subgraph S1 S2`, and `subgraph S1 S2   %%{init: {}}%%` becomes
  `subgraph S1 S2 %%{init: {}}%%`. A name of one word keeps it, since that
  whitespace changes the id of the subgraph.

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the styles of a treemap `classDef` with no whitespace before the first `:`
  of a style, one space after it, and one space after each `,`, as the other
  diagram types do: `classDef zz fill : #f00   ,stroke:#00f` becomes
  `classDef zz fill: #f00, stroke: #00f`.
  
  > **NOTE:**\
  > Overturned in 0.10.0: the whitespace around a `,` inside a quoted string
  > stays as written, as in `classDef zz content: "a ,  b"`.
  
  > **NOTE:**\
  > Overturned in 0.11.0: the whitespace around a `,` inside `url(`
  > and a comment stays as written, as in `classDef zz fill: url(a,b)`.

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the styles of a usecase `classDef` and `style` with no space before the
  first `:` and one space after it, as in the other diagram types:
  `style A fill   :  red` becomes `style A fill: red`. A name that ends with
  `stroke` keeps a space before the `:` if one was written
  (`classDef c stroke :#d33` becomes `classDef c stroke : #d33`), since mermaid.js
  colours the arrowheads of a relationship from `stroke:` only.

### Patch Changes

- [#72](https://github.com/mmd-toolkit/mmd-toolkit/pull/72) [`a8d4172`](https://github.com/mmd-toolkit/mmd-toolkit/commit/a8d4172fb7f48e1d9c6eb5ff6703a4484c05c58a) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a statement with a multi-line `@{ ... }` block as written under `useTabs`,
  the indentation of its line included, instead of moving the lines of the block
  with spaces to a depth that is right for one width of a tab only. A kanban node,
  the header of an agentflow container, and a statement that is not at the depth
  of the first thing on its line (`subgraph s; A@{`, `B; end; A@{`), or on a line
  that starts with anything but a statement, a header, an `end`, or the `}` of a
  data block, still move the lines with the node.

## 0.6.0

### Minor Changes

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print `:::` without spaces in `class`, `state`, and `kanban`: `A :::c --> B`
  becomes `A:::c --> B`, and `::: hot` becomes `:::hot`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Attach a title bracket, a generic type, or a data block to the name before it in
  `class`, `agentflow`, and `usecase`: `namespace Auth ["x"]` becomes
  `namespace Auth["x"]`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a data block on one line that holds nothing but spaces and tabs, or
  nothing, as `@{ }` in `flowchart`, `agentflow`, `kanban` and `sequence`: `A@{}`
  and `A@{   }` become `A@{ }`. mermaid.js reads an empty mapping for `@{}`,
  `@{   }`, and `@{ }` alike and draws the same figure.

  > **NOTE:**\
  > Overturned in 0.11.0: a data block that holds nothing is printed
  > `@{}` in `flowchart`, `agentflow`, and `kanban`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a label of spaces and tabs only as one space in `flowchart` and
  `agentflow`: `A[   ]` becomes `A[ ]`.

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after the comma between the directions of a `block` arrow:
  `a<["L"]>(x,down)` becomes `a<["L"]>(x, down)`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the classifier of a `class` attribute against its text: `+attr string *`
  becomes `+attr string*`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the arguments of a `click` call in `flowchart`, `agentflow`, `class` and
  `gantt` without whitespace at their ends or before a `,`, and with one space
  after it: `click A call f(  "x" ,y )` becomes `click A call f("x", y)`.
  mermaid.js splits the arguments at the `,` outside quotes and trims each part,
  so the function is called with the same arguments. The whitespace inside quotes
  stays. Where the line holds `style` or `classDef`, a `:`, a `#`, and a `;` in
  this order, whether whitespace stands between that `:` and the last `#` stays as
  written: `click A call f(style:x,#b;c)` is unchanged, since mermaid.js drops the
  last `;` of such a line, and a space after the `,` would change which one.

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a `flowchart` or `agentflow` `click` statement whose only line breaks are
  inside a string or in the arguments of a call: `click   A "/u"` followed by a
  tooltip over two lines now has one space after `click`.

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space after `flow`, `connector`, and `global` in `agentflow`:
  `flow   F["T"]` becomes `flow F["T"]`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a directive in a gap as the gap prints without it, with the space of the
  gap before the directive and the directive touching the unit after it:
  `A%%{init: {}}%%-->B` and `A  %%{init: {}}%%  --> B` become
  `A %%{init: {}}%%--> B`, and `note%%{init: {}}%% for A "t"` becomes
  `note %%{init: {}}%%for A "t"`. A `;` that mermaid.js ignores in the same gap
  stays against the unit before it. A directive at the start or the end of a line,
  and one in a line that holds `style` or `classDef`, a `:`, a `#`, and a `;` in
  this order (mermaid.js drops the last `;` of such a line), keep whether the gap
  holds whitespace, a run becoming one space. A gap with a U+2028 or U+2029 keeps
  the whitespace written, and so do the gaps of `kanban`, `mindmap`, `treemap` and
  `ishikawa`, where that whitespace is indentation, apart from the directives at
  the end of a text.

  > **NOTE:**\
  > Overturned in 0.11.0: a directive between two parts of a line has a
  > space after it, as in `A %%{init: {}}%% --> B`, unless the space would make
  > mermaid.js reject the text or draw it differently, as in
  > `note %%{init: {}}%%for A "t"`.

  > **NOTE:**\
  > Overturned in 0.11.0: an `accDescr { … }` block written on one line
  > that holds only directives has no space inside its braces, as in
  > `accDescr {%%{init: {}}%%}`.

  > **NOTE:**\
  > Overturned in 0.11.0: a directive that ends the header line of a
  > `state` note over lines keeps the space before it, as in
  > `note right of A %%{init: {}}%%`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the directives that end a text in one form, whatever the whitespace at the
  end of the line: `title T  %%{init: {}}%%  %%{init: {}}%%  ` becomes
  `title T %%{init: {}}%% %%{init: {}}%%`. This holds for the `title`, the
  `accTitle:` line, and the `accDescr:` line of every diagram type, for a node of
  `ishikawa`, `mindmap`, and `treeview`, for a card of `kanban`, and for the
  `dateFormat` and `axisFormat` of `gantt`, the last event of a line of
  `timeline`, and the second description of an alias in `stateDiagram`.

  > **NOTE:**\
  > Overturned in 0.10.0: the spaces and tabs around the directives
  > that end a `mindmap` node or a `kanban` card without a shape stay, as in
  > `A  %%{init: {}}%%  `.

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print empty call parentheses without spaces in `flowchart`, `agentflow`,
  `class`, and `gantt`: `click A call f( )` becomes `click A call f()`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Format a statement that holds a `;` in `architecture`, `c4`, `cynefin`,
  `eventmodeling`, `gitgraph`, `info`, `packet`, `pie`, `radar`, `treemap`,
  `treeview`, `usecase` and `venn` like any other statement, keeping only the
  whitespace that decides which `;` mermaid.js ignores: `commit msg:"style:#x;"`
  becomes `commit msg: "style:#x;"`. A statement over several lines is joined
  unless joining would change which `;` is ignored, and the whitespace beside an
  ignored `;` follows the rule of its gap: `complex "style:#x";"A"` becomes
  `complex "style:#x"; "A"` in `cynefin`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the text of an `ishikawa` node, and the name and the description of a
  `treeview` node, without the spaces and tabs at the end of the line: `R   `
  becomes `R`, and `R ## note  ` becomes `R ## note`. mermaid.js trims these texts
  and draws the same figure. The inside of a quoted name and a description of
  spaces and tabs only stay as written.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a `title` in `gantt`, `journey`, `timeline`, `sequence`, `venn` and `c4`,
  the `accDescription` of a `c4`, and the `dateFormat` and `axisFormat` of a
  `gantt`, without the whitespace at the start and at the end of the text:
  `title   Plan  ` becomes `title Plan`. The last event of a line of a `timeline`
  and the second description of an alias in a `stateDiagram` lose the whitespace
  at their end in the same way. mermaid.js draws both the same. The name of a
  `section` keeps its whitespace, since two sections whose names differ by it are
  two sections, and so do a `tickInterval`, a `todayMarker`, and a `dateFormat` of
  `D`, which are drawn differently with whitespace around them.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Decide each line break of a statement on its own in `sequence`, `class`,
  `block`, `er`, `gantt`, `journey`, `quadrant`, `timeline` and `xychart`: a line
  break next to a comment or a directive, or one that joining would change what
  mermaid.js reads, stays, and the others become whitespace. In a `sequence`,
  `autonumber` with a space at the end of its line, and `5` on the next line,
  become `autonumber 5`. A statement that keeps a line break keeps its styles as
  written.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the text of a `mindmap` node, the text of its shape, its icon, and its
  class without the spaces and tabs at their ends: `a (x)` becomes `a(x)`,
  `b[ y ]` becomes `b[y]`, and `::icon( fa )` becomes `::icon(fa)`. The same holds
  for the cards, labels, icons and classes of a `kanban` board, but not for the id
  of a column, which mermaid.js tells apart from another by its text. mermaid.js
  draws the same node. An icon, a class, or a shape text of spaces and tabs only
  becomes one space, since the grammar rejects an empty one. A string, a text that
  would start a string without its padding, and a text over lines stay as written.

  > **NOTE:**\
  > Overturned in 0.10.0: the `;` that mermaid.js ignores between the
  > text and the shape of a `kanban` card or column stays, as in `style:#a ;[x]`,
  > and so does that of a `mindmap` node whose line holds another `;`, as in
  > `style:#a;b ;[x]`.
  >
  > **NOTE:**\
  > Overturned in 0.10.0: the spaces and tabs in the id of a `kanban`
  > card stay, as in `A  ` and `A [x]`.
  >
  > **NOTE:**\
  > Overturned in 0.10.0: the spaces and tabs at the ends of the text
  > of a `mindmap` node and of its shape, and of a `kanban` label, stay, as in
  > `a[  long text  ]`.
  >
  > **NOTE:**\
  > Overturned in 0.10.0: the spaces and tabs around the icon and the
  > class of a `mindmap` node stay, as in `::icon( fa )`, where the CSS of the
  > diagram holds a selector that compares the whole `class` value.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between a keyword and the text or string after it in `quadrant`,
  `sequence`, `state`, and `class`: `x-axisUrgent --> Not Urgent` becomes
  `x-axis Urgent --> Not Urgent`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between the header of a `flowchart` or an `agentflow` and a
  direction written as a symbol: `graph<` becomes `graph <`.

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space outside `<<...>>` and none inside it in `class` and `usecase`:
  `class S<< i >>` becomes `class S <<i>>`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the spellings that mermaid.js reads the same and draws the same in the
  form that the examples in its documentation use at least twice as often as any
  other, unless a version of mermaid.js reads or draws that form differently. A
  keyword is printed in the case of the examples (`PARTICIPANT A` becomes
  `participant A`), except `style` and `classDef`, which stay as written because
  mermaid.js reads a line with them in another case differently when a `;` ends
  it. A string between `'` is printed between `"` in the ten diagram types that
  read both (`'a'` becomes `"a"`), and a number of a pie chart, an xychart, a
  treemap, a radar chart, a sankey diagram, and a Venn diagram is printed in the
  shortest form (`1.50` becomes `1.5`). The words of an ER relationship become
  symbols (`A only one to zero or more B` becomes `A ||--o{ B`), `Rel_Up`,
  `Rel_Down`, `Rel_Left`, and `Rel_Right` of a C4 diagram become `Rel_U`, `Rel_D`,
  `Rel_L`, and `Rel_R`, `::=` of the EBNF notation of a railroad diagram becomes
  `=`, a range of a packet diagram with equal ends (`4-4`) becomes the position
  (`4`), and `switch` of a gitGraph becomes `checkout`. The colon after the header
  of a cynefin or a radar diagram is removed. The direction `TD` of an agentflow
  or swimlane header becomes `TB` (not when a directive stands between the header
  and the direction), and the label of a link is printed between the arrows in an
  agentflow diagram (`A -->|x| B` becomes `A -- x --> B`) and between `|` in a
  swimlane diagram. The names of a header, the direction of a flowchart header,
  and the colon after the header of a gitGraph stay as written, since versions of
  mermaid.js read or draw them differently. A spelling that the examples do not
  use in one form, or that changes what mermaid.js reads, stays as written, and so
  do the `direction` statements. The option `singleQuote` has no effect on these
  strings.

  > **NOTE:**\
  > Overturned in 0.11.0: in a `wardley-beta` diagram, a string stays
  > between `'` where a `"` would change what the map draws.
  
  > **NOTE:**\
  > Overturned in 0.9.0: `direction`, its value, `subgraph`, and
  > `end` of an `erDiagram` keep their case, as in `SUBGRAPH S`, and so does
  > the direction of a `timeline` header, as in `timeline td`.

  > **NOTE:**\
  > Overturned in 0.12.0: the header of a flowchart is
  > printed with its direction, as in `flowchart TD`, where that does not
  > change what is drawn.

  > **NOTE:**\
  > Overturned in 0.12.0: the value of a `direction` statement
  > of a requirement or a state diagram is printed in upper case, as in
  > `direction BT`.

  > **NOTE:**\
  > Overturned in 0.12.0: a string between `'` that holds a `&` is
  > printed between `"` too, as in `terminal("a&b")`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the `:` and the text of a one-line `note` in `stateDiagram` with one space
  before the `:` and one after it where mermaid.js drops them:
  `note right of A: x` becomes `note right of A : x`. mermaid.js reads the same
  text and draws the same note. A note whose first two characters after the id are
  not a `:` and a space or a tab stays as written.
  
  Keep the text between the quotes of a floating `note` in `stateDiagram` as
  written, whitespace included, as the inside of a quoted label in `flowchart` is:
  `note "  a  " as N` stays.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the styles of `style`, `classDef` and `linkStyle` in `flowchart`,
  `agentflow`, `class`, `state` and `block` as `ER` and `requirement` print them,
  with one space after the first `:` of a style and after each `,`, and none
  before them: `style A fill:#f9f,stroke:[#333](https://github.com/mmd-toolkit/mmd-toolkit/issues/333)` becomes
  `style A fill: #f9f, stroke: [#333](https://github.com/mmd-toolkit/mmd-toolkit/issues/333)`. The spacing stays as written where
  whitespace decides what mermaid.js reads: whether a space follows the `,` before
  a `fill` or a `stroke:` style of a `linkStyle`, and a `stroke:` with no value
  there, the whitespace between `stroke` and its `:` in a `classDef` or a
  `linkStyle` of `flowchart` and `agentflow`, a backslash in a style, and the
  `color:` and `text-align:` of a `block` `style`.
  
  > **NOTE:**\
  > Overturned in 0.9.0: in a `stateDiagram`, the commas of a `style`
  > with one style stay as written, as in `style A fill: rgb(1,2,3)`.
  
  > **NOTE:**\
  > Overturned in 0.10.0: the whitespace around a `,` inside a quoted string of
  > the `style` of a `class` diagram stays as written, as in
  > `style A content: "a ,  b"`.
  
  > **NOTE:**\
  > Overturned in 0.11.0: the whitespace around a `,` stays where it
  > was written inside `url(` and comments, inside a quoted string of a
  > `linkStyle`, of a `flowchart` or `block` `style`, and of a `flowchart`,
  > `swimlane`, `agentflow`, or `class` `classDef`, and in a `class` `classDef`
  > whose styles hold one `:`, as in `classDef k fill: rgb(1,2,3)`.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a run of spaces and tabs inside a title, an `accDescr`, and the labels
  that mermaid.js draws as SVG text (the texts of a C4 statement, the strings of a
  `railroad` diagram, and others) as one space: `title Sales   report` becomes
  `title Sales report`, and `quadrant-1 a    b` becomes `quadrant-1 a b`. These
  keep their runs: the labels that it draws as HTML (the nodes and edges of
  `flowchart` and `agentflow`, the descriptions, transitions, and notes of
  `stateDiagram`, the nodes of `mindmap`, the cards of `kanban`, the labels of a
  `class` relation, and every text of `usecase`), the title of a subgraph or a
  `flow` that wraps (a markdown title, a group with a data block, a `swimlane`
  lane), an `accTitle`, the arguments of a C4 statement that are not a label, a
  technology, a type, or a description, the names that other statements refer to,
  a text of spaces and tabs only that is not a string, a text over several lines
  or with a comment, a directive, or a U+2028 or U+2029, and a text with a `<` or
  in a diagram that holds `white-space`.

  > **NOTE:**\
  > Overturned in 0.10.0: runs of spaces and tabs between words stay in
  > `class` members, `requirement` field values and classes (with the spaces and
  > tabs at the ends of one in quotes), `flowchart` subgraph titles, and `block`
  > labels where the settings of the diagram set `flowchart.htmlLabels` to false,
  > in the texts that a declared `white-space` reaches (not in every text of a
  > diagram that holds the word), and in the classes of a `block` or `mindmap`
  > diagram where the CSS of the diagram holds a selector that compares the whole
  > `class` value, and runs of tabs alone between words stay in the texts of a
  > `sequence` diagram that mermaid.js wraps, and runs of spaces and tabs stay
  > inside the name and the URL of a `link`, inside the strings of the JSON of
  > `links` and `properties`, and inside the text of a `details` in a `sequence`
  > diagram.

- [#68](https://github.com/mmd-toolkit/mmd-toolkit/pull/68) [`626b905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/626b905d546affb973b08d129e42f7e4c8d6810d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print one space between the `##` of a `treeview` description and its text:
  `R ##   note` and `R ##note` become `R ## note`.

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Remove the spaces just inside the brackets of titles and labels, including the
  edge labels of `architecture` and the closing `|` of a quoted edge label:
  `subgraph foo[ T ]` becomes `subgraph foo[T]`, and `A["x" ]` becomes `A["x"]`.

### Patch Changes

- [#63](https://github.com/mmd-toolkit/mmd-toolkit/pull/63) [`dd2658b`](https://github.com/mmd-toolkit/mmd-toolkit/commit/dd2658b2c36a1406aeb5c49a922f724820ebb151) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Keep the arguments of a call as written in `class` and `gantt` when a comment
  line stands in them, so that formatting no longer changes what mermaid.js reads.

- [#64](https://github.com/mmd-toolkit/mmd-toolkit/pull/64) [`b817905`](https://github.com/mmd-toolkit/mmd-toolkit/commit/b8179056e2aebd764c260fbd7fee9a65fe27d00d) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Rewrite the README for users: it links to the documentation site, and one list
  leads to the formatting rules of each diagram type.
- Updated dependencies:
  - [@mmd-toolkit/ast@0.3.1](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fast%400.3.1)
  - [@mmd-toolkit/parser@0.3.1](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.3.1)

## 0.5.0

### Minor Changes

- [#58](https://github.com/mmd-toolkit/mmd-toolkit/pull/58) [`1f30d00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1f30d0065688ed391e4af58353532282b8070dda) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Align comment lines in `treemap` and `treeview` with the next row, as in
  `ishikawa`, `kanban`, and `mindmap`. They used to stay at column one. A bare
  `%%` stays at column one, because mermaid.js rejects it indented.

- [#60](https://github.com/mmd-toolkit/mmd-toolkit/pull/60) [`f41858e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f41858ef670c82de824f7a0f875b4968abdbf8b8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Attach a title to its name in `flowchart`, `agentflow`, `er`, and `usecase`:
  `subgraph S [t]` now prints as `subgraph S[t]`, `flow F [T]` as `flow F[T]`, and
  `systemBoundary S (t)` as `systemBoundary S(t)`, as a node writes `A[t]`.
  mermaid.js reads the same diagram either way.

- [#59](https://github.com/mmd-toolkit/mmd-toolkit/pull/59) [`4a6be00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4a6be00cd4dc012d5a75e17540419e6d81eaf4de) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Attach a sequence participant's `@{ ... }` data block to its id.
  `participant A @{ "type": "queue" }` now prints as
  `participant A@{ "type": "queue" }`, the form in the Mermaid documentation.
  mermaid.js reads the same diagram either way. A directive, U+2028, or U+2029
  between the id and the block keeps the whitespace as written.
  
  > **NOTE:**\
  > Overturned in 0.9.0: a block that mermaid.js 10.9.8 and 11.7.0
  > read as a part of the name stays as written, as in `participant A @{x}`.

- [#58](https://github.com/mmd-toolkit/mmd-toolkit/pull/58) [`1f30d00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1f30d0065688ed391e4af58353532282b8070dda) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the `;` at the end of `classDef` and `style` lines in `class`, `state`,
  `er`, `requirement`, `block`, `venn`, and `usecase`, as in `flowchart`, when
  mermaid.js reads the line the same without it. A `;` that is part of the value,
  as in `style A fill:red;` in `requirement`, stays.
  
  > **NOTE:**\
  > Overturned in 0.9.0: the `;` that ends a `style` of a `state`
  > diagram stays, as in `style A fill:red;`.

- [#59](https://github.com/mmd-toolkit/mmd-toolkit/pull/59) [`4a6be00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4a6be00cd4dc012d5a75e17540419e6d81eaf4de) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Drop the `;` that ends a `classDef` line in `treemap`, as in the other diagram
  types. `classDef important fill:#f96;` now prints as
  `classDef important fill:#f96`. The `;` stays where it is needed: after a
  `classDef` without a style, whose next line would become the style, before
  another statement on the same line, and where mermaid.js reads it as part of an
  entity, as in `fill: #f00;`.

- [#58](https://github.com/mmd-toolkit/mmd-toolkit/pull/58) [`1f30d00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/1f30d0065688ed391e4af58353532282b8070dda) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Move multi-line data blocks with their statements. In `flowchart`, `agentflow`,
  `kanban`, and `sequence`, the lines of a `@{ ... }` that opens at the end of a
  line now stand one step inside the statement, with a `}` on its own line at the
  level of the statement, and the same holds for `json` tables in `usecase`. They
  used to stay at the columns where they were written. mermaid.js reads the lines
  and what stands before the `}`, so the differences between the lines stay,
  spaces indent them also with `useTabs`, and a block that moving would make
  mermaid.js read differently stays as written.

- [#59](https://github.com/mmd-toolkit/mmd-toolkit/pull/59) [`4a6be00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4a6be00cd4dc012d5a75e17540419e6d81eaf4de) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a one-line `@{ ... }` with one space inside each end in `flowchart`,
  `agentflow`, `kanban`, and `sequence`. `A@{shape: rect}` now prints as
  `A@{ shape: rect }`. mermaid.js reads the same data either way. A block that
  touches another block, holds a directive, holds only whitespace, or starts with
  a YAML document marker stays as written, and so do the JSON tables of `usecase`,
  whose braces are part of the JSON.
  
  > **NOTE:**\
  > Overturned in 0.9.0: in `sequence`, a block that mermaid.js
  > 10.9.8 and 11.7.0 read as a part of the name of a participant stays as
  > written, as in `participant A@{x}`.

- [#60](https://github.com/mmd-toolkit/mmd-toolkit/pull/60) [`f41858e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f41858ef670c82de824f7a0f875b4968abdbf8b8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print a one-line `accDescr { ... }` with one space inside each end, as a
  one-line `@{ ... }` already is: `accDescr {a b}` now prints as
  `accDescr { a b }`. A block that holds a comment, a directive, or a `;` gets no
  added space, nor does a block on a line kept as written, and the blocks of
  `eventmodeling`, whose Db holds the written characters, stay as written.

- [#60](https://github.com/mmd-toolkit/mmd-toolkit/pull/60) [`f41858e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f41858ef670c82de824f7a0f875b4968abdbf8b8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the ids of a `state` `class` statement and the names of a `class` diagram
  `classDef` statement without whitespace around their commas: `class A, B c` now
  prints as `class A,B c`. In `state`, whitespace before a comma ends the ids, so
  it stays as written.
  
  > **NOTE:**\
  > Overturned in 0.9.0: these commas are printed with one space
  > after them, as in `class A, B c`.

- [#60](https://github.com/mmd-toolkit/mmd-toolkit/pull/60) [`f41858e`](https://github.com/mmd-toolkit/mmd-toolkit/commit/f41858ef670c82de824f7a0f875b4968abdbf8b8) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Print the punctuation of a `sequence` message or note one way. `+`, `-`, and
  `()` touch the participant, as in `A ->> +B` and `A() ->> ()B`, and the comma of
  a note touches both ids, as in `Note over A,B`. mermaid.js reads the same
  diagram either way. Whitespace around a directive stays as written, and so does
  the space in `A ->> - x`, where `-x` would be read as an arrow.
  
  > **NOTE:**\
  > Overturned in 0.9.0: whitespace beside `()` stays as written,
  > as in `A () ->> () B`, and the comma of a note is printed with one space
  > after it, as in `Note over A, B`.

### Patch Changes

- [#59](https://github.com/mmd-toolkit/mmd-toolkit/pull/59) [`4a6be00`](https://github.com/mmd-toolkit/mmd-toolkit/commit/4a6be00cd4dc012d5a75e17540419e6d81eaf4de) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Fix output that mermaid.js rejected in `treemap` and `treeview`. Where a `;`
  stays and whitespace follows it, as in `classDef zz a:b; %% c`, that whitespace
  indents the next row, and it was printed together with the indentation of the
  row, which mermaid.js reads as a second indentation. It now moves to the row
  once, so the comment or directive touches the `;`.

- [#62](https://github.com/mmd-toolkit/mmd-toolkit/pull/62) [`e6b2eb3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/e6b2eb3a11064a761d92fb11cd8190ece250e7e9) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Move the types of the tree to the new package `@mmd-toolkit/ast`, an optional
  peer dependency of `@mmd-toolkit/parser`, so that installing the formatter or
  the linter no longer downloads them. `@mmd-toolkit/parser` no longer exports
  these types: TypeScript code imports them from `@mmd-toolkit/ast`, installed at
  the same version or a later patch. The declarations of
  `@mmd-toolkit/eslint-plugin` and `prettier-plugin-mmd` read that package too, as
  an optional peer dependency, so a type check of their configuration without
  `skipLibCheck` needs it installed.
  
  The plugins now depend on `@mmd-toolkit/parser` with a caret range, so that the
  formatter and the linter share one parser while both ask for the same minor.
- Updated dependencies:
  - [@mmd-toolkit/ast@0.3.0](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fast%400.3.0)
  - [@mmd-toolkit/parser@0.3.0](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.3.0)

## 0.4.1

### Patch Changes

- Updated dependencies:
  - [@mmd-toolkit/parser@0.2.1](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.2.1)

## 0.4.0

### Minor Changes

- [#51](https://github.com/mmd-toolkit/mmd-toolkit/pull/51) [`73b1cf3`](https://github.com/mmd-toolkit/mmd-toolkit/commit/73b1cf3c2e92370094cd7d8c5ab72a2a4f6348d1) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Follow mermaid.js 12.3.0. In `flowchart`, `A[ user@example.com ]` is now
  formatted as `A[user@example.com]`, because `A[x@]` is accepted and reads the
  same; `agentflow` still keeps the space. An edge id that starts like an arrow,
  as in `A[x]--a@-->B`, stays attached to the shape before it, so that formatting
  no longer turns it into link text. In `agentflow`, an edge id after a data
  block, as in `A@{ shape: rect }e1@-->B`, stays attached to the block, so that
  the output is no longer rejected.
  
  > **NOTE:**\
  > Overturned in 0.9.0: `A[ user@example.com ]` keeps its spaces
  > again in `flowchart` and `swimlane-beta`.

### Patch Changes

- Updated dependencies:
  - [@mmd-toolkit/parser@0.2.0](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.2.0)

## 0.3.0

### Minor Changes

- [#44](https://github.com/mmd-toolkit/mmd-toolkit/pull/44) [`8ffabbe`](https://github.com/mmd-toolkit/mmd-toolkit/commit/8ffabbe4c14f96eed4f2a054b411b79f17933476) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Normalize indentation of safely formatted `eventmodeling` data and note bodies,
  single-paragraph bodies in `state` notes, and ordinary `accDescr` bodies while
  preserving meaningful text and rendering. Align structural continuations around
  comments and directives, and put spaces around `=` in C4 named attributes so the
  key/value boundary is easier to read.
  
  Clarify block header indentation, keep comment-bearing list and grammar
  alternatives readable, normalize method and supported style boundaries, and
  format ordinary Wardley names containing `style` instead of preserving their
  spacing.
  
  Keep wrapped GWT source-frame names inside their header, and align the trimmed
  first line of state note bodies even when they contain HTML or Markdown. Align
  all eligible paragraph lines, including inline emphasis, same-line code and
  inline `<br/>`, while preserving blank rows at their edges and margins that
  affect block rendering.

  > **NOTE:**\
  > Overturned in 0.11.0: each line of an `eventmodeling` `data` or
  > `note` body keeps its depth beside the others, and the body moves as a
  > whole.

  > **NOTE:**\
  > Overturned in 0.12.0: the line breaks of a `radar` curve with
  > comments or directives are joined, except the ones that a comment or a
  > directive needs.

### Patch Changes

- Updated dependencies:
  - [@mmd-toolkit/parser@0.1.1](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.1.1)

## 0.2.0

### Minor Changes

- [#11](https://github.com/mmd-toolkit/mmd-toolkit/pull/11) [`32a7e4c`](https://github.com/mmd-toolkit/mmd-toolkit/commit/32a7e4cb9b642a55dd6b853cdc83d62b98d4a424) Thanks [@ota-meshi](https://github.com/ota-meshi)! - Lay out composite `railroad-beta` calls on nested lines while keeping plain
  quoted leaves compact and comments readable. Improve `eventmodeling` top-level
  layouts and block-body indentation where rendering is preserved, and align
  `timeline` continuation events and description blocks.

  > **NOTE:**\
  > Overturned in 0.11.0: a `terminal`, `nonterminal`, or `special`
  > call of a `railroad` diagram stays on one line around a block comment, as in
  > `terminal("x" /* c */)`.

## 0.1.0

### Minor Changes

- [#1](https://github.com/mmd-toolkit/mmd-toolkit/pull/1) [`c05ce11`](https://github.com/mmd-toolkit/mmd-toolkit/commit/c05ce112065146b267e4735fab1cf2049c037ea6) Thanks [@ota-meshi](https://github.com/ota-meshi)! - First release.

### Patch Changes

- Updated dependencies:
  - [@mmd-toolkit/parser@0.1.0](https://github.com/mmd-toolkit/mmd-toolkit/releases/tag/%40mmd-toolkit%2Fparser%400.1.0)
