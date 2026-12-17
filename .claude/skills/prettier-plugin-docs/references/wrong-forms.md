# Wrong forms written before

Section numbers below are those of [SKILL.md](../SKILL.md).

This file lists forms that were written in the documents of the formatter, in
their reasons, and in reviews of them, and that break a rule of the skill. Each
entry gives the wrong form and what is wrong with it, as facts. Before writing a
sentence, a row of the list, or a review, search this file for the words, the
marks, and the diagram types that it is about.

Contents:

1. What makes a reason (section 2)
2. What a sentence states (section 3)
3. How a sentence is backed (section 4)
4. Reviewing a change of these documents (section 5)
5. The list of forms printed without a reason (section 6)

## 1. What makes a reason

- "A field is read without the whitespace at its ends, so the comma touches the
  fields" (sankey). The "so" does not follow: trimming makes every spacing draw
  the same, so it picks no form.
- "A space after each comma would give one record two shapes" (sankey), the
  reason of the comma that touches the fields. It is a reason of readability,
  which section 4 of the printed-form document lets stand only where every
  disinterested reader picks the form. Three readers on different models, who
  were not told which form is printed, picked the form with a space after the
  comma for records without a quoted field (3 of 3) and for records with quoted
  fields (2 of 3).
- "The rows are CSV, in which the spaces beside a comma are part of the field
  (RFC 4180)" (sankey), given as the reason that rule 1 gives the comma no form.
  mermaid.js reads a field without the whitespace at its ends, so what the
  standard says of the spaces is no reading of mermaid.js. Rule 1 gives the
  comma one space after it, and none before a string, since mermaid.js rejects a
  space before a quote.
- "Rule 3 gives the form" for the whitespace beside a comma (sankey), from the
  count of the lines with a comma in the examples of the documentation. Rule 3
  is the rule of spellings (the case of a keyword, the quotes of a string, the
  digits of a number, the direction of a header); the whitespace beside a mark
  is rule 1, and a count of examples decides only the whitespace before a colon
  of the kind that the printed-form document names.
- The reason of the packet range `0-15` taken out because one reader preferred
  `0 - 15`. That reader read `-` as a subtraction, which is not how mermaid.js
  reads it.
- "`class A, c` is read as a list of two nodes and no class" (agentflow), given
  as what mermaid.js reads. mermaid.js gives `A` the class `c` in both forms.
- "The Db of 12.3.0 holds it" and "the pinned mermaid.js rejects the other form"
  as the reason to keep agentflow `end;;`, a run in a mindmap class line, and a
  use case edge. A Db difference is no reason, and one version is not the
  versions that count.
- A pair counted as different because the pinned version rejects both texts. A
  version that rejects both forms, or only the written form, shows no
  difference.
- A gitGraph `"commit-x"` and a block `<---x` kept for versions outside those
  that count.
- "Leaving out the spaces and tabs at the end of a line of a description block
  draws another description in every version that counts", in 16 places of the
  rules documents of the diagram types and in compatibility.md. The text of the
  `<desc>` differs, but the description that Chromium computes is `x y` in both
  forms in every diagram type and version, so these reasons were taken out. A
  no-break space or a U+3000 there does change the computed description, and a
  run inside an `accTitle` changes the text that the tooltip shows in the types
  that the bullet on the `accTitle` in compatibility.md lists, and in 10.9.8 in
  pie and gitGraph.
- "Every version that counts" for an info hidden YAML closer that 10.9.8 does
  not read, and the same for a timeline header form that 10.9.8 rejects. A
  version that rejects the written form, or both forms, does not need the kept
  form: the sentence claims only some of the versions that count and points to a
  row.
- A sentence that gives a version difference as the reason for a form without
  saying which versions: "those versions", "the first version with the diagram",
  "the later versions", "the versions that read it so", "depends on the version
  of mermaid.js", and a cell that counts versions ("17 versions for a
  flowchart"). Where the formatter would print another form, the sentence says
  "every version that counts" or "some of the versions that count" and points to
  the section that a row links to; where it would print no other form, it states
  what the pinned version does and names no other version.
- A sentence that says a kept form changes the drawing, with no word for the
  versions: "which changes the drawing" (railroad, a hidden YAML after a leading
  line feed) and "changes the name or the description that is drawn" (treeview,
  the only selector of a text that holds a line of nothing but `│` and
  whitespace). The sentence says "every version that counts" where each counted
  version draws the other form differently (railroad), and "some of the versions
  that count" where a counted version rejects the written form or both forms
  (11.14.0 for treeview), and points to the row that names them.
- The same version claim written in a second section that no row of the two
  tables links to (a rules document of a diagram type that repeats a claim of
  compatibility.md, or the reverse), such as "changing it changes the drawing in
  every version that counts (see Forms kept for versions of mermaid.js that
  count)". The section that a row links to holds the claim, and the other
  section points to it with no version noun.
- A sentence that names the versions in its own text where a row or a record
  holds them: "except that 10.9.8 rejects both forms where `:::` follows the
  name" (ER), "12.0.0 and 12.3.0 read the block as frontmatter" (architecture),
  "in 11.7.0, 11.17.2, 12.0.0, and 12.3.0" (a kanban id), and the pinned version
  written as "12.3.0". The sentence says "every version that counts" or "some of
  the versions that count" and points to the row or the record that names them,
  and the pinned version is written as "the pinned mermaid.js".
  `tests/docs.test.ts` finds a sentence only in a section that no row links to;
  in a section that a row links to, the numbers outside its table cells are
  searched for.
- A sentence of the compatibility document that gave the reason of a form in a
  section that no row links to, as "mermaid.js rejects a line of whitespace
  after such a statement (the row of Forms kept … names the versions)": it
  points to the row and says neither every version that counts nor some of them,
  and the section that the row links to already gives the reason. The sentence
  leaves the reason to that section and says nothing of the versions.
- "The configured indentation of rule 1" (compatibility.md). The unit of one
  level of indentation is the setting that the formatter follows, not a rule.
- Sentences that name a rule, added in ER and requirement next to sentences of
  the same section that already gave that rule for the same form: rule 1 for the
  indentation, the body of a block, the blank lines, the comment lines, the
  spacing of attributes, and, in the Japanese document of requirement, the comma
  of a list of names and classes; rule 2 for an empty description block and for
  the `;` at the end of a statement.
- A flowchart `TB` judged on the default layout of 12.x only. ELK and dagre are
  both drawn for 12.x.
- A rule 1 reason for a U+2028 or a no-break space at the end of a comment, and
  for a line break after `title`; a form feed after a keyword given to rule 1,
  where YAML keeps `%YAML`, a form feed, and `1.2`. Rule 1 gives another
  character a form only where every language that has the place prints it alike.
- All whitespace after an open directive dropped as rule 1 (treeView), and the
  removal of a final U+2028 or U+2029 given to rule 1. At the end of a line,
  rule 1 covers spaces and tabs.
- A rule 1 reason for the one space before a comment or a directive, for whether
  whitespace stands before a `;`, and for the `{}` of an empty description
  block, where the written gap or interior holds a form feed, a vertical tab, a
  no-break space, U+3000, U+2028, U+2029, or a line break; a rule 1 reason for
  the empty line of a line made of such characters, and for the one space after
  the colon of an event whose separator is one of them. The rows of rule 1 hold
  spaces and tabs. For another character the form is printed with no reason of
  rule 1, unless every language that has the mark or the place prints it alike,
  which is run for that place (the dot of an event is one).
- A rule 1 reason limited to spaces and tabs for a place where every language
  that has it prints a line break alike, so that the line break written in the
  sentence's own example has no reason: the `{` that opens a block, the value
  after the colon of a key, and values that follow one another. A line break
  before the colon of a key is no such place, since YAML rejects it.
- A rule 1 reason for a line break that becomes one space, with the example
  `x = a +`, a line break, and `b;`, written at a place that is none of those:
  after a keyword before what it takes, at a keyword between two things, and
  before the colon of a key. JavaScript prints `return`, a line break, and `x;`
  as `return;` and `x;`, TypeScript prints `a`, a line break, `as`, a line
  break, and `b` as three statements, and YAML rejects a line break before the
  colon of a key. There rule 1 gives the one space for spaces and tabs only.
- A rule 1 reason for the final line break of a text that ends with a U+2028 or
  a U+2029: JavaScript drops such a character at the end of a text and YAML
  keeps it, so the line break after it has no reason of rule 1. The same holds
  for a text that ends with any character of the list of whitespace other than a
  space, a tab, and a line feed.
- "Whitespace-only lines are empty lines" given to rule 1. Only a line of spaces
  and tabs is a blank line in JavaScript, CSS, YAML, and Markdown; a line that
  holds a form feed alone is not.
- A rule 1 reason for the indentation of a line whose leading whitespace holds a
  form feed, a vertical tab, a no-break space, U+3000, U+2003, or U+FEFF (gantt,
  journey, state, timeline). The row gives the indentation of a line whose
  leading whitespace, if any, is spaces and tabs only; for a line whose leading
  whitespace holds another character the form is printed with no reason of
  rule 1.
- A sentence "spaces, tabs, and line breaks there are joined into that space:"
  followed by the reason of rule 1 (treemap `classDef`), and a line break
  between the parts of an eventmodeling frame (`tf`, a line break, and
  `01 evt Shop.Buy`) given to rule 1 as values that follow one another. The
  reason covers spaces and tabs. `evt` is a keyword, so a line break beside it
  is after a keyword before what it takes or at a keyword between two things,
  and is printed with no reason.
- The list of the places where rule 1 prints a line break as a space lacking a
  place that another document credits to rule 1: the `(` of a call (railroad). A
  sentence and the list name the same places.
- A row of the table of forms kept for versions that count that names rule 1 for
  a form that rule 1 gives only for spaces and tabs, or for a line break at a
  place where rule 1 gives none: a `style` line that ends in a no-break space, a
  U+2028 before a `{` or before a comma, a line break after `data` or after
  `given evt`, and a line break after `click style`. The Rule column says none
  for such a form. A row that holds a form of each kind (two spaces and a
  no-break space after a directive; two spaces and a line break before a `#`
  text) is one row for each.
- A scope sentence for the row of rule 1 for the lines inside a block that says
  "a line that starts with spaces and tabs". The scope is the leading
  whitespace, spaces and tabs only if there is any: a line with none is covered,
  and so is not a line of spaces followed by a form feed.
- A drawn fact written as "once the run is gone" where the record compares the
  run with one space (pie `"A  b"` and `"A b"`). The sentence says what the
  record draws.
- "A form feed is whitespace in CSS and the figure is the same" as the reason
  for leaving a form feed out at the end of a line. A figure that is the same
  makes both forms printable and picks neither.
- A C4 `$key = "value"` changed to `$key="value"` because the examples of the
  documentation write it tight. The examples decide a spelling, not a gap.
- A Venn `set A:3` counted as an example of the third kind of colon; a journey
  `Make tea : 5` and a block `block:G` left without a kind.
- A count of examples that kept the frontmatter of a block, and that counted
  `Still --> Moving:::movement` as a label colon (state).
- A precedent of rule 2 that said "the whitespace before it" and "one level
  deeper", which is not so for architecture, eventmodeling, and the `accDescr`
  of gantt; a precedent that is itself a form without a reason
  (`state f1 <<fork>>` for the space before a class annotation).
- `rgb( 1 ,2,3 )` compared with `rgb(1,2,3 )` instead of `rgb(1, 2, 3)`; a
  comment line joined onto the line before it as the other form. The other form
  is the whole form that the rules print.
- A whitespace character that no rule gives a form for (a no-break space,
  U+3000, U+2028, U+2029) kept because one form of the text is rejected or drawn
  differently, where another form that the rules print draws the same in every
  version that counts: `state a b`, U+2028, and `{` (state), where a space is
  rejected and a line break is drawn the same; `state a`, U+2028, and
  `b <<fork>>` (state), where a space is drawn the same. The character is
  compared with both forms: read as a space, and, for U+2028 and U+2029, read as
  a line break. Where one of them is drawn the same, there is no reason, and the
  list holds the form.
- A sentence that removing a no-break space or U+3000 "changes the drawing or
  the accessible text in every version that counts", for the two ends of a title
  taken together (C4, journey, sequence), where the end alone is drawn the same
  and only the start changes the drawing. Each character is compared alone, at
  one place.
- The cell "The rules would print" of the table of kept forms, written as the
  written form with its case changed (`STYLE A fill:#f00;` against
  `style A fill:#f00;`, ER and requirement) where the formatter prints
  `style A fill: #f00`: the form of rules 1 to 3 is the whole print, and the
  rule cell names every rule that gives a part of it.
- "A text that the tree holds whole" given as the reason of a pie form, of the
  whitespace inside the quotes of a floating note of a state diagram, and of the
  whitespace at the end of a line of a flowchart data block. A pie label keeps
  its whitespace because two labels that differ by a run are two slices; the
  other two forms are printed with no reason.
- A table row of kept forms for `autonumber 5%% c` (sequence), which rule 2
  already prints touching; a row for a form that no wrapping rule would print
  otherwise.
- A restored-Db helper taken as proof that two forms draw the same; it follows
  the printer, not the drawing.
- A reason for `classDef treemapNode fill: red`, U+2028, and `%% c`, taken from
  the drawings of `classDef cc fill: red`: each text of a place is compared with
  both forms, and with the class `treemapNode` the space form draws the same in
  every version that counts, so that text has no reason.
- A timeline `title T`, U+2028, and a comment given no reason because the
  difference shows only for a title longer than the figure, as one of 109
  characters is. The formatter does not know the width, so the reason holds for
  the whole place. So does a form feed at the end of a title or an event
  described as drawn the same, where a title of 109 characters or a word of
  twenty `W` draws differently.
- "Whether a text reaches the width depends on the font and on the width
  setting, which the formatter does not know" (mindmap, kanban, and the
  compatibility document, with their Japanese pairs). A difference that shows
  only under a setting that is added from outside the text is no reason, and a
  width that the text itself writes is read by the formatter. The conclusion
  stands on the font alone: the browser chooses the font, and the formatter does
  not know it.
- "No rule gives the form" of a space and a `;` after an agentflow click
  statement that holds an erased `click` (`click A href click "/u" ;B`),
  proposed as a choice between keeping the `;` and keeping the space. The
  sentences on names and headings of the same document already keep the
  whitespace that ends a click id before a `;` that becomes a line break, and
  drop the `;`.
- "Rule 1 prints no whitespace at the end of a line", and "rule 1 removes it",
  for a form feed, a no-break space, U+2028, and U+2029 after an agentflow click
  statement. Rule 1 gives the whitespace of spaces and tabs there, and gives no
  form for the other characters, so the sentence and the row of the table of
  kept forms name spaces and tabs, and a sentence about the other characters
  states what is printed and what mermaid.js does.
- A row of the table of forms kept for versions that count that says "every
  version that counts" for the other form of an attribute selector in a style of
  a class diagram, where 10.9.8 draws both forms the same: it puts the styles
  into the `style` attribute of the shape, where a style that makes a rule is no
  declaration, and a browser drops it in both forms. The row names the four
  versions that draw it differently, and the sentences of the diagram document
  and of the compatibility document that said "another style sheet in every
  version that counts" name `content` and the attribute selector apart.
- "The SVG holds the text of a color, so `#FFFFFF` and `#FFF` are drawn
  differently", and the same for a word such as `#ABCDE` or `x#ABC` in the case
  that was written and in lower case, for `fill:#F9F ab` and `fill:#f9f ab` in
  an ER or a requirement diagram, and for `stroke-width: 002px` and
  `stroke-width: 2px` (quadrant): the SVG differs only inside a value of CSS
  that the browser reads the same, and the pixels are equal. Item 4 of AGENTS.md
  leaves out CSS that is read the same, not only the case of the hexadecimal
  digits of a color and the order of declarations. Each such pair is compared as
  the computed style of each element, in every version that counts, before it is
  called a difference.
- "The formatter does not replace a number by another", given as the reason a
  number of more than 15 digits stays as written (the Numbers section of the
  compatibility document): it says again what is printed, and no rule or fact of
  drawing follows from it.
- "Printing the line without the last `;`, or with the whitespace and the
  directives moved, makes the other `;` the ignored one" (ishikawa), given as
  the reason to print a line that holds another `;` as written. Only the first
  half holds: the line rule ignores the last `;` of the line, so dropping it
  changes which `;` is ignored. Dropping or moving the whitespace between two
  `;` does not change which one is last, and the written line and the line
  without that whitespace draw the same in every version that counts.

## 2. What a sentence states

- "The user chose this form", and "the author's form" or "the written text" as a
  reason.
- "No rule gives the form, so the form that the released version prints stays
  until it is decided", in the rules documents.
- "The list of undecided forms (D35)", and "whoever is working on the formatter
  does not decide that alone", in the printed-form document.
- "The released version keeps it as written" as the printed form of a rules
  document; it is false once a later release prints otherwise.
- "Is printed as written, though rule N gives X", and a rule of this skill that
  asked for such a sentence of two facts, in the rules documents. A rules
  document states the printed form and its reason only; the form that a rule
  gives and the formatter does not print is held by the rows of To fix by the
  rule.
- A clause that names the form that a rule gives, taken out together with the
  condition of the printed form ("unless a kind of exception covers the
  change"), so that "the layout is kept as written" stands beside a sentence
  that says a run of empty lines becomes one.
- A sentence taken out of a paragraph and the next one left to start with a
  lower-case letter after a period (". the later lines of an eligible paragraph
  stand one level deeper").
- A sentence that says a form is decided under rule 4, taken out with the links
  to section 4 of the printed-form document as if it said that no rule gives the
  form.
- A sentence that keeps the whitespace inside a text of a kind that the list of
  runs printed as one space holds, without naming the runs: "Formatting leaves
  the whitespace inside quadrant labels and titles as written", "Strings keep
  their authored line breaks and whitespace" for a string without a line break,
  "Keep the interior of each flow as written" for a Wardley map, "The whitespace
  inside the text stays as written" for a title, and "Every interior character
  stays as written" for a Venn label. The same wording in a paragraph about
  statements over several lines ("Whitespace inside values stays unchanged" for
  a sequence diagram, where the text of a note and of an `accDescr` is printed
  with its runs as one space, "Whitespace inside other values remains unchanged"
  for a state diagram, where the text of an `accDescr` is printed with its runs
  as one space and a style on one line prints a run between two words as one
  space, and "Whitespace inside values and before the first line break of each
  gap stays" for a requirement diagram, where the runs inside a field value are
  printed as one space), and in a paragraph about accessibility lines ("Keep
  internal text" for a treemap, "retain internal text" for a Cynefin diagram,
  "Internal characters and whitespace … stay" for a use case diagram, and "Keep
  interior whitespace" for an info diagram, where the `accDescr:` text is
  printed with its runs as one space and the `accTitle:` text keeps them).
- A sentence that keeps a kind of content "as written" and lists a case that is
  printed otherwise: "Whitespace-only and quoted-empty content … stay" for an
  architecture label, where a label of whitespace only is printed with one
  space, as the sentence after it says.
- A list word that names a kind of text of which a part is printed otherwise:
  "the literals of a Cynefin diagram" in the list of runs printed as one space,
  where the label of a transition keeps its runs and the items do not.
- An exception to a rule that names fewer places than the form stands in: "on
  the header line and on the line of a frame statement" for the runs inside a
  `title` and an `accDescr:` of an eventmodeling diagram, which also stand on
  the line of an entity statement and of a `gwt` statement, and inside an
  `accDescr { }` block. The list that came next ("on the header line, and on the
  line of a frame statement, of an entity statement, or of a `gwt` statement")
  left out the line of the `}` that closes a `note` statement and a `data`
  statement, where a `title`, an `accDescr:`, and an `accDescr { }` block keep
  their runs too.
- "(see Semicolon labels)" for the runs inside the label of a flow, in a section
  that points back to the section of the flow, and "(see Runs of whitespace in a
  text that are drawn the same)" for the runs inside an `accTitle:` text, in a
  section that lists the texts printed with one space and names no `accTitle:`:
  a pointer for an exception goes to the section that states it.
- A reason for the directives at the start of a text that left most of the cells
  of its table unnamed.
- "A directive that anything but spaces, tabs, and directives follows belongs to
  the text", stated for every diagram type, where some read it otherwise.
- "Collapsing name whitespace changes the drawing" (wardley), stated for every
  name of a map. The names of an accelerator, a deaccelerator, and a stage of an
  evolution are drawn the same with a run and with one space; the names of two
  components, of two anchors, or of two components of a pipeline draw
  differently where they differ by a run, and a link or an `evolve` statement
  whose name differs by a run from the id of its component is drawn without its
  line. A sentence about a kind of name names the kinds that its drawings cover.
- A sentence moved from an earlier text that said Prettier does not line up the
  columns of a Markdown table; it does.
- A reason for a no-break space placed between two sentences of another topic;
  C4 rows of the table of kept forms that link to a section without the sentence
  that keeps the form.
- Japanese rows of the table of kept forms whose form cells stayed in English;
  two sentences joined as `break.Keep` without a space.
- 「例が、もう一方の形より 2 倍以上多く書く形にする。」, which does not say
  whose examples or which form.
- A fixture citation moved after the "see" sentence when a Japanese sentence was
  split.
- `[rule 2](…)` at the start of a sentence.
- "/* through the first */" in prose, which Prettier printed as `_/ … /_`.
- 「ユーザーの指摘: …」 and "the user said that …" in a document.
- `S["style:#x;y"]` (flowchart) documented as the label `style:#x;y`; the line
  rule drops the `;`, and the label is `style:#xy`.
- "The first `:` of a style" as the colon of a key, where the name holds an
  escaped colon (`--c\:d:red`): the printer put a space after the escaped colon
  (`--c\: d:red`), which cuts the custom property and draws another figure in a
  block and a state diagram.
- "Flowchart, swimlane, agentflow, and treemap diagrams take the colon after the
  `\:` as the colon of a key": mermaid.js reads a treemap style by its first
  `:`, before CSS reads the text, and the other three were not drawn in every
  version that counts. The sentence names the formatter as the one that takes
  the colon.
- "The first `:` of a style is the first one that no backslash escapes" as the
  sentence that defines the colon of a key: where a backslash or a comment holds
  an earlier `:` (`--c\:d`, `/*a:b*/fill:red`) the first `:` of the text is not
  the colon of a key, so the sentence calls what it defines by a name that its
  own text contradicts. The sentence names the colon of a key and says which `:`
  it is.
- A paragraph of the colon of a key that names block and state diagrams, where a
  treemap `classDef treemapNode`, which reaches every leaf, goes the same way
  and was not drawn.
- "A name that ends with `stroke` and a value of spaces and tabs only" as the
  condition of a blank `stroke:`: in `linkStyle 0 x\:stroke: ,stroke:#f00` and
  `linkStyle 0 x: stroke: ,stroke:#f00` the first `:` stands after `x\` or `x`,
  so the formatter found no such name and dropped the blank, though mermaid.js
  reads the first `stroke:` of the joined text and draws no colour of the
  arrowheads.
- "The whitespace after `fil\6c` is a gap before the colon": CSS reads it as
  part of the hexadecimal escape, and without it 11.7.0 draws a block `classDef`
  differently and a state or flowchart `classDef` as another SVG, and 11.8.1
  draws a treemap `classDef` differently.
- "Class, ER, requirement, and use case diagrams reject it", beside fixtures and
  records of the types that accept the form only. A sentence about what
  mermaid.js rejects has a fixture or a record of the run, or it is left out
  where the rule needs no such statement.
- "A run of spaces and tabs after it is printed as one space", with a fixture
  whose run holds spaces only: a case that a sentence names, a tab here, has its
  own fixture.
- A sentence that keeps the reason of a row of the table of kept forms after the
  row is gone: "removing the last `;` from `style A fill:#f00;;` changes the
  drawing in every version that counts", where the row compared the written text
  with a form that no rule prints (`fill:#f00;`, which every version that draws
  both draws differently), while the form that the rules print (`fill: #f00;`)
  is drawn the same as the written text.
- A sentence about the rows of the table that says "where the rule column of the
  row says none", written after the last row with that value was taken out.
- A paragraph that gives "changes the SVG" as the reason to keep the whitespace
  before an empty description block in a subgraph header
  (`subgraph "S"accDescr {} accDescr {}`), where the two forms differ only in
  the id of a subgraph that no statement names. A `click S` after it shows a
  difference (the cluster is clickable only in the form without the whitespace),
  except with the header `flowchart-elk` of 10.9.8, where only the id of a node
  differs.
- A paragraph that gives "changes the SVG" as the reason to keep the blocks of a
  subgraph header on its line, limited to "where whitespace follows a block",
  where the id is generated also with whitespace before the first block
  (`subgraph "S" accDescr {}`), and which holds for every block, where
  `subgraph "T"accDescr {}` (no whitespace, nothing after it) draws the same SVG
  on a line of its own in every version that counts.
- A sentence that says two names of a Wardley map (a component, an anchor, a
  component of a pipeline, the name of a link, the name of an `evolve`) differ
  "only in the spaces and tabs between its words", where a run at the start or
  end of a name between quotes draws the names otherwise in the same way in
  every version that counts.
- A row of the table of kept forms whose form cell has another whitespace run
  than its fixture: `: A` with one space after the colon, and ` }` with one
  space before the closing brace, in eventmodeling rows, and
  `service a %%{!x}%%` with one space before the directive in an architecture
  row, where the fixtures have two.
- A Japanese sentence that says 「別のクラスの規則」 for "another rule of the
  class", and a Japanese paragraph that holds the first of the three cases of
  its English paragraph (a comment after `%%{}%%`) and not the other two (the
  `%%{` not closed, and the text ending right after it with no line feed).
- "Apart from X and Y, the boundary stays, since …", where the boundary also
  stays in X and Y and only its reason is missing there: the sentence says that
  the boundary stays in each of them and names the cases that the reason does
  not cover.
- A reason that moving a comment inside a line changes whether the text is
  accepted, given with an example that moves no comment (a space or a line break
  in place of the U+2028 is rejected). The place of the comment is a rule 1
  form, and the U+2028 stays because every version that counts rejects both
  other forms.
- A sentence that gives one printing for a group of kinds and holds for only
  some of them: "a run of spaces and tabs inside the text of an accessibility
  statement is printed as one space" for an ER diagram, where an `accDescr`
  prints it so and an `accTitle` keeps it; and "the whitespace inside a value
  follows the rules of its text, here as on one line … and the whitespace inside
  a style stays" for an ER and a state diagram, where a style on one line prints
  a run between two words as one space and a style after a comment or a
  directive keeps it, and "the whitespace inside other values remains unchanged"
  for a state diagram, which named neither the style nor the kinds of text that
  keep their runs on one line too (a description, a transition label, a note, an
  `accTitle`).
- "Is printed as it is on one line" for the whitespace inside a value in a
  requirement diagram, which reads as "is printed as written"; the sentences of
  the other diagram types say "follows the rules of its text, here as on one
  line".
- A sentence for the line that stays as written where a directive that holds a
  `;` is followed by spaces, worded for every node of a mindmap, where a node
  with a shape or an icon is printed without those spaces, and a class line
  draws the same with them.
- "Whitespace inside values remains unchanged" (class, multi-line statements),
  beside the sentence of the same document that prints a run in the text of
  `accDescr` as one space; "boundary title padding … remain authored" (use
  case), where the padding inside the brackets is dropped and only the padding
  inside the quotes stays.
- A sentence of one language that says "a long text" where its pair says "a text
  long enough to wrap".
- "Whitespace after the `;` is not printed", beside the example of the same
  paragraph in which the whitespace between the `;` and a directive is printed
  as one space (`a b style:#x; %%{x}%%`). A general clause that its own example
  contradicts; the sentence states what stands at each place: the whitespace up
  to the end of the line, and the whitespace before a directive or a comment.
- A comment in the code that cites a section of the rules documents for a
  behavior the section does not state ("docs/c4.md, Description blocks" for a
  block over several lines that holds a `;`, which stays as written); the
  citation names a section that holds the sentence, or the fixture that records
  the behavior.
- "A `;` that ends the value and that the line rule ignores is a part of that
  title too" for the `accTitle:` line of a pie chart and a gitGraph, where the
  oldest version that counts reads a `%%` after the `;` as a part of the title.
  mermaid.js removes that `;` from the text; what stays in the title is the
  whitespace on both sides of it, as one run, and the sentence says that.
- A sentence that lists the diagram types that print a form differently, for a
  form that the formatter prints from one shared decision:
  `accDescr { a   b style:#x  ;  ; }` "stays as written in every one of the
  eleven diagram types but a use case, which prints it
  `accDescr { a b style:#x ;; }`". The difference came from how the printer of
  that type keeps a line, not from how mermaid.js reads the text or what the
  tree holds. The formatter prints the one form in every type, and a sentence
  names a difference only where the tree or mermaid.js differs (the whitespace
  beside a directive before the first word, which the tree of a use case and of
  a treeView diagram holds in the text).
- A sentence for a block that states three conditions of a form ("with no
  directive before the first word of the text, with no other `;` before that `;`
  after only whitespace and directives, and with only spaces and tabs between
  that `;` and a directive after it") where the line of the same text has none
  of them. A block and a line of the same text are decided in one place, and the
  sentence states the forms that the decision leaves as written in a list of
  their own, each with an example.
- A Japanese sentence that defines a set of whitespace characters and uses the
  same word for U+0020 too (「この文と次の文以降の空白は、空白、タブ、…」).
  U+0020 is written スペース, and 空白 names the defined set.
- A list of the reasons of one form written with commas only, where a clause
  that starts with a preposition reads as the end of the clause before it ("`--`
  looks like the line itself, before a `{` a name that holds `--` looks cut
  off"). Clauses that are sentences of their own are separated by semicolons.
- The same point stated by two clauses of one sentence: a `-` at the end of a
  name "looks like part of the `:::` that follows", and "before `:::` the dashes
  of the name and the `:::` make one string of marks", both for `a-:::c`.
- The same English words in two documents with different Japanese: in "the name
  runs into the line", the Japanese of the ER document says 「連なって」 and the
  Japanese of the printed-form document says 「つながって」. A reason that two
  documents state is compared between their Japanese texts, not only with the
  English of each.
- A sentence that calls a `%%` a comment where the tree reads it as text. Which
  node holds a `%%` is read from the tree of that input (a `RawText` token of
  the unit, an `Identifier` in a block diagram, or a `Comment` node), never from
  the kind of the statement or the place, since one kind holds both: the `%% c`
  after the last style of a `style` statement is the text of the style in a
  flowchart, and in a class diagram where a `:` of the statement stands before
  it (`style A a:b,  fill  %%  c  d`), but a `Comment` where none does
  (`style A fill  %%  c  #f00`); in a block diagram a `%%` inside a style is
  style text, after a class name it is the class name (`class A k %% c`), in a
  string it is part of the string, and after a node id it is an id (`b %% x`);
  in an agentflow name a `%%` that touches the name is part of it
  (`flow F%% c`), and one after a space is a `Comment`. Such a sentence gives
  the reason of a comment ("is no part of the statement") for text that is part
  of the unit, and a form that it keeps as written ("a name that holds a
  comment") is printed as an ordinary one (`flow F%% c` followed by spaces loses
  them). The sentence names what the `%%` is (part of the last style, the name,
  the title, the description, the data) after the input was parsed, says comment
  only for the `Comment` node, and holds no list of the places where a `Comment`
  stands.
- A row of the table of kept forms whose cell "The rules would print" holds the
  form that the formatter prints: for the `;` that starts the line after an
  agentflow click statement, the row gave as the form that both versions reject
  a `;` on a line of its own at column one with the statement on the next line,
  which is the printed form. The cell was not compared with a run of the case.
- A sentence whose condition is wider than what the printer does: "where an
  empty line, a comment line, a line of directives, or the end of the text
  follows, no whitespace is printed" held for the empty line before the `end` of
  a flow too, where the printer drops that empty line and keeps the whitespace,
  and "a `;` line followed by an empty line is dropped" held where the closing
  of the block follows, where the printer kept the `;` line and dropped the
  empty line. Each condition of such a sentence is run with each kind of line
  that it names, also with the closing of a block after it.
- A sentence of the class diagram document that says "A `classDef` draws both
  forms the same wherever a version that counts accepts them, so its styles are
  printed as any other", set right after the paragraph about a `,` that a string
  holds. "Both forms" are the forms of the whitespace around a `:`, and the
  sentence reads as covering the whitespace around a `,` that a string holds,
  which a `classDef` draws differently where the class is attached before it.
- Two lists that stand side by side and share a member: "a `,` that a comment,
  `url(`, a parenthesis, or a bracket holds" is printed as any other `,`, and "a
  `,` that a string holds" stays as written, where the `,` of `url("a ,  b")`
  and of `[x="a ,  b"]` is held by a string and by `url(` or a bracket. The
  first list names the `,` that no string holds, but a comment, `url(`, a
  parenthesis, or a bracket does.
- A list of the places where a `%%` after the text starts a comment ("in a pie,
  …, and info diagram, and in the title of a journey diagram"), and of the
  places where it is part of the text, that names the title of a user journey
  among the first and leaves out the `accTitle:` and `accDescr:` lines of a C4
  and a user journey diagram among the second. A `%%` after the text of a
  journey title starts no comment: the `#` of `style:#x` does, and that comment
  holds the `;` and what follows it. After an ignored `;` in the `accTitle:` and
  `accDescr:` lines of C4 and of user journey, a `%%` is part of the text, as it
  is in the statements of a timeline, an ishikawa, a Venn, a use case, and a
  Gantt diagram.
- A sentence for the title of a user journey that says what follows an ignored
  `;` is "one space after it", where a directive that touches the `;` stays
  touching it (`title a   b style:#x  ;%%{x}%%%%{y}%%` is printed
  `title a b style:#x;%%{x}%%%%{y}%%`), and one that gives the condition "where
  spaces and tabs or nothing follow the `;`" above examples in which a directive
  or a comment follows.
- A changeset sentence that an ishikawa line "is no longer rewritten into a line
  that mermaid.js draws differently", where the line that the released version
  printed drew the same as the written line in every version that draws
  ishikawa. What changes for a user is that the second formatting no longer
  changes the line.
- A comment of the printer that states a condition narrower than the code
  applies: the comment gave the case of a directive that holds a line break
  after the `;` as the reason to print the runs of an `accDescr:` text as one
  space, while the code did so for the value of every `accDescr:` statement of a
  use case diagram, and found the value as the third atom of the statement, by
  its index.
- A sentence for the whitespace before the `#` of a user journey title that says
  "A space or a tab before the `#` of a title is one space": it names one
  character where a run of spaces and tabs is one space too, and it gives no
  case for a title whose text before the `#` is only spaces and tabs, where
  `title   #b c` stays as written, since every version that counts rejects
  `title #b c`.
- A comment of a function that says how it differs from the function beside it
  (it also takes a directive that a comment or a token holds) and not why it
  takes the directives that are not closed, which the other leaves out: a
  directive that is not closed stops before a U+2028 or U+2029 that it takes as
  whitespace, so a `;` can follow it, and a journey title with it between two
  `;` stays as written whatever follows the last `;`, as does an ishikawa line,
  the spaces and tabs at its end aside.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click` (`click A href click "/u"`) that says the whitespace ends the
  statement and the line of only a `;` after it is dropped, for a flow and for
  `global` as for the top level. A line of only a `;` of a flow or of `global`
  is an element of the container and stays on a line of its own at the
  indentation of the statements, where whitespace, a comment, or a directive
  after a space ends the statement; only at the top level it is dropped. A
  sentence that says "a container" lists the top level, a flow, and `global`
  apart, each with a fixture.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click` ("mermaid.js rejects it unless one whitespace character ends
  the click statement at the end of its line") without the condition that the
  statement ends its line, beside a fixture that shows the opposite: a directive
  after a space on the line of the statement leaves whitespace that ends it once
  mermaid.js removes the directive, and the next line is accepted.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click` that points with "(see above)" to an explanation that stands
  below it, and a comment of the function that decides the line that says
  "whatever the directives are" where directives with whitespace between them
  (`%%{init: {}}%% %%{init: {}}%%;B`) are printed on one line at the indentation
  of the statements. A pointer names the direction of what it points to, and a
  claim of every directive names the case that it leaves out.
- A sentence on that line that calls the written form "a line of whitespace for
  mermaid.js" where the line of whitespace is the one that results from dropping
  the `;`, and that says "such a line" for a line that starts with a `;` and
  stands at the first column, where the Japanese sentence names that line.
- A Japanese sentence on the line right after an agentflow click statement that
  holds an erased `click` that gives the condition "a line that starts with a
  `;` where it is kept as written" where the English sentence gives "a line that
  starts with a `;` once mermaid.js removes the directives and the empty
  description blocks". The Japanese sentence held a narrower set of lines than
  the English one, and no fixture of the narrower set told them apart.
- A Japanese sentence on that line that lists what follows a line starting with
  a `;` as "a line of only an empty description block" where the English
  sentence says "an empty description block": a line of only a `;` is dropped
  also where a statement, a space, a comment, a directive, or a `;` follows the
  empty description block on its line (`accDescr {}B`, `accDescr {} B`,
  `accDescr {} %% c`).
- A sentence on the lines that follow a line that starts with a `;` after an
  agentflow click statement that holds an erased `click`, which says "the `;`
  line" is dropped where one of a list of lines follows it. "The `;` line" fits
  a line of only a `;` and a line that starts with a `;` and holds two
  directives with whitespace between them, and the second is not dropped: its
  `;` stays at the first column.

## 3. How a sentence is backed

- A list of the types that draw the runs of an `accTitle` in the `title`
  element, made without drawing the types that share a document with another
  (swimlane shares the printer and the document of flowchart): swimlane draws
  them in 11.16.1, 11.17.2, 12.0.0, and 12.3.0 and was missing from the list. A
  list of the types that do something is made by drawing each type of the list
  of diagram types, and a type that rejects the line or reads it as a node
  (block, ishikawa, kanban, mindmap, sankey, venn) is not on it.
- A fix that took only the inputs that a review named, without the comment line,
  the line of a directive alone, the empty line, and the `;` cases.
- A table of inputs built as a product of kinds and strings.
- Two rows of the table of records with the same diagram, text, compared text,
  and versions (a treeView `A   B` against `A B`, once with the result "the
  others draw them differently" and once with the three versions named), which
  record one run twice.
- Two rows of the table of kept forms with the same diagram, kept form, printed
  form, rule, versions, and fixture that differ only in the section they link to
  (an agentflow `classDef c fill: white\ , stroke: red`, once linked to
  compatibility.md and once to agentflow.md). The row links to the one section
  that states the claim for that diagram type with its reason.
- Fixtures of the line rule in kanban, mindmap, and gantt called fixtures that
  "distinguish nothing"; directions called impossible to write that could be
  written in other units of the line.
- "A line feed and then a directive at the start of the next line gives the
  period" (gantt), where a directive and text give the title.
- A table of every diagram type by every case; a title with a no-break space
  before a directive that the second formatting changed in the Langium types,
  documented as a rule.
- The labels of `critical`, `option`, `break`, and `rect` missing from the table
  of a clause (sequence).
- `accDescr { a }` kept for a no-break space, U+3000, or a directive inside,
  where `accDescr: a` reads the same in 26 types; a click `"u"` kept where it
  did not need to be; a state `%a b` not kept where it needed to be.
- A treeView `    ├─ b` above `  └─ c` kept as written, where mermaid.js reads
  `b` and `c` as siblings.
- "11.16.0 was the first grammar to read a label in quotes" (flowchart); 11.13.0
  already did.
- A sentence about every version that counts with no run in 12.0.0, 11.14.0, and
  11.15.0.
- `subgraph  S` with `click S href` (flowchart): equal pixels, but the cluster
  lost its `clickable` class; a treemap `classDef cc fill: red` with a U+2028:
  no pixel differs, but the style rule was gone.
- "2456 differing pixels, SVG identical" (cynefin), a difference of the page;
  `.trim()` that removed a no-break space and gave "same".
- `accTitle: T`, a tab, U+0085, and `%%{x}%%` with the printed side written as
  "the tab becomes a space"; the formatter keeps the line as written.
- A timeline `{x}`, a no-break space, `P : e1` drawn differently while
  `{alpha}`, a no-break space, `P : e1` drew the same; a treemap
  `classDef aa fill:red` with a U+2028 drawn with no node that uses the class.
- A section name trimmed, which merged two sections in gantt, journey, and
  timeline.
- A block style seen on a rectangle only; the cluster drawing of Markdown titles
  taken for every subgraph title (flowchart); the sets of a Venn diagram joined
  by key.
- `accTitle:`, a line break, and `direction LR`, which joined and was read as a
  direction; `dir%%{init: {}}%%ection LR`; the gap between `:` and `#`
  normalized on the second formatting.
- A class `direction` at the end of a line that paired with `TB` on the next
  line; a name that ends in `direction` (`my_direction`).
- A requirement `text: "a\tb"` printed `"a b"` and then `a b`; titles, events,
  aliases, and ishikawa items printed differently by two handlers.
- `%%{x`, `b`, `}` written as if the `}` closed a block; it is text of the
  directive.
- The lines of `@{ … }` moved because the Db stayed the same on inputs aligned
  by hand; probes showed that it did not.
- `subgraph x_self` and `--` inside a label (flowchart) checked with the pinned
  lexer only.
- A claim that a released version of the formatter rejected some inputs, where
  an input of the same form was accepted; a flowchart `A[ user@example.com ]`
  said to have changed in another release than the one where it did.
- A kanban line with a `;` that kept its indentation and trailing whitespace,
  where mindmap normalized them; the reason "the rule needs the whole line" was
  false.
- "The next line is a statement of its own, which is indented", carried into a
  list for every diagram type; flowchart, requirement, and xychart keep it in
  the same statement.
- "A line break inside a click is rejected" (flowchart); the specification
  accepts `click A`, a line feed, `cb`.
- "No document states when the reference input is not compared"; the parser's
  `docs/testing.md` states it.
- A drawing pair that tests another input than the example the sentence names:
  `A\u2028B` against `A B` is drawn the same, and a pair `Alpha\u2028 Beta`
  against `Alpha  Beta` that is drawn differently stood for it.
- A drawing pair for the first place that a sentence names, taken for the whole
  sentence: the mindmap indentation of the root, where the children are the
  cause that every version that counts rejects a text with no indentation.
- A clause that says a version rejects the other form, removed with the clause
  that gives the Db as the reason. Rejection is a reason and stays when the
  other form is run.
- A difference of the SVG with equal pixels written as a difference of the
  drawing; write "the SVG", and for a difference of the `<title>` or `<desc>`,
  "the accessible text".
- A form feed said to be drawn the same at the start or at the end of a title,
  an axis format, and an `accDescription`, where it is drawn the same only at
  the end of the title of a user journey, a timeline, a sequence diagram, and a
  C4 diagram.
- A drawing of 12.0.0 and 12.3.0 taken for the layout `dagre`: the default
  layout of those versions is ELK, and `layout: dagre` is the other layout. The
  agentflow arrow `A---->B` against `A --> B` draws the same with ELK and
  differently with `dagre`; the same holds for every diagram type that has a
  choice of layout (flowchart, state, class, ER, requirement, mindmap, use case,
  agentflow).
- A sentence that names several places, characters, or kinds drawn for the first
  one only; the places that were not drawn differ (a form feed at the end of the
  title of a Gantt chart against that of a user journey).
- A drawing pair whose other form is not the form that rule 1 prints:
  `A@{%%{init: {}}%%x:1}` against `A@{%%{init: {}}%%x: 1}` in agentflow.
  Prettier's YAML formatter prints the flow mapping `{x:1}` as `{ x:1 }`, with
  the colon touching, so `x: 1` changes the characters of the key and is no form
  that a rule prints. The pair is drawn the same, since `x` is no key of a
  vertex, and shows nothing about the printed form.
- A form kept as written where the only comparison is the Db of a key that
  nothing draws, against a form that no rule prints: the Db alone is no reason,
  and the sentence is left with neither a reason nor a record.
- A drawing tool that passed one options object to `initialize()` again: 10.9.8
  had written `themeVariables` into it, so theme directives and the theme of the
  frontmatter had no effect, and texts that set different themes were reported
  as drawn the same.
- A fixture cited by a row of the table of kept forms that cannot show the
  difference the row states. A requirement relationship between names that no
  `requirement` or `element` defines is rejected by every version, the written
  text and the joined text alike, so nothing is drawn. A flowchart, swimlane, or
  agentflow `classDef c fill:a\ ,stroke:b` with no node that uses the class
  draws the same SVG in both forms. A flowchart `subgraph "U"accDescr {} ;` with
  nothing that names `U` differs only in a generated id, and a `click U` after
  it shows the difference.
- A test cited by a row for a form that its input does not hold: `class-A a` (an
  entity name) cited for a `class` statement and a `direction` line, and
  `timeline lR` cited for `timeline td` and `timeline TD title T`.
- A claim about a character before a direction line of an ER diagram drawn from
  the compared text only: the formatter drops a no-break space, a U+3000, and a
  vertical tab there and keeps the line joined, and the line drawn from that
  print is the same as the written line in every version that counts; a test
  that expected the character kept failed.
- A row of the records of drawings with the result "drawn the same" where the
  SVG differs in something that the preface of the table does not leave out: the
  `id` of a kanban column and of a kanban card, which the text of the label
  gives, and the `id` of a state fork. Such a row says "the same pixels; the SVG
  differs only in …". They were found by drawing every row that says "drawn the
  same" and comparing the SVG element by element; the pixels, and a comparison
  of the SVG that normalizes the whitespace of the texts and of the attributes,
  do not show them.
- A row of the records of drawings that names as the difference what the drawing
  ignores: the whitespace at the ends of a text (`title   Plan  ` against
  `title Plan`), the whitespace between the words of a `class` attribute
  (`c\t\td` against `c d`), and a run of whitespace in a text of the SVG. Item 4
  of AGENTS.md leaves out "whitespace that the drawing ignores", and the two
  places in its brackets are examples of it, not a closed list. Such a row says
  "drawn the same" when the pixels are the same; where a text sets `white-space`
  in its CSS, the pixels differ and the row says so.
- A preface of the records of drawings that says that the accessible names and
  descriptions of every row were compared, where they were compared in every
  version that counts for some of the rows only. Its example, an `aria-label`
  that keeps the whitespace at its ends, is an attribute, which the comparison
  of the SVG shows already. The preface says what was compared for every row,
  and for what was not, why it cannot differ where the rest is the same.
- "a space before `!important`" for a style sheet that holds a form feed there
  (class and flowchart in 11.7.0, treemap in 11.8.1): the characters of the
  drawn SVG are read, not taken from the written form.
- "No railroad diagram was drawn; those were compared by Db only." beside rows
  that record the drawing of railroad texts in every version that counts.
- "The margin of both lines of a plain-text body" for a record whose second line
  has the margin that the printed form gives (eventmodeling `sku: SHIRT` and
  `  quantity: 2`): a pair that changes both margins is drawn too.
- "Every version that counts rejects `STYLE` there" for the requirement diagram,
  taken from the texts that end the line with the `;` (`STYLE A fill:#f00;`):
  with a space before the `;` (`STYLE A fill:#f00 ;`), 11.7.0, 11.17.2, 12.0.0,
  and 12.3.0 accept both cases and draw them with another SVG. Where a form is
  ruled out from the rejection of one text, the neighbours of that text, a space
  before the `;` among them, are drawn too.
- A sentence that says splitting a statement "is rejected by some of the
  versions that count" for an ER `class` statement and a direction line
  together, where the row says that 11.7.0 rejects the `class` line and draws
  the direction line differently; and a sentence that says that moving the empty
  description blocks of a subgraph header to a line of their own "changes the
  SVG or is rejected in every version that counts", where the row compares the
  blocks on a line of their own without the `;`, whose SVG differs in every
  version that counts with a `click U` after the subgraph and which no version
  rejects, while the sentence was about the blocks moved with their `;`, a form
  that 10.9.8 stops on when it draws it.
- Two rows of the table of kept forms that cite the same two fixtures, where
  each fixture shows the difference of one row only: the requirement rows for a
  line with a kept `;` and for a statement over lines cite
  `semicolon-line-kept`, which holds no statement over lines, and
  `relationship-last-line-semicolon-kept`, whose own-lines form (the statement
  after the relationship on a line of its own, the relationship still over two
  lines) draws the same SVG.
- A row of the table of kept forms whose fixture draws the same SVG in both
  forms: the ER rows for `STYLE A fill:#f00;` and `CLASSDEF c fill:#f00;` cited
  a fixture whose last statement `STYLE A fill:red` sets the same property again
  and whose class `c` no node used; the Venn row for `STYLE A color:"#f00;"`
  cited a fixture with `color:"#a;b"`, an invalid color in both cases. Each
  fixture of a row is drawn in both forms in every version and layout that the
  row names.
- A fixture cited by rows of the table of kept forms whose statements set the
  same node, so that replacing one statement by its form changes nothing that is
  drawn: the ER fixture gave the node `A` the class `c` and a later
  `STYLE A …,fill:#f00;`, and the requirement fixture gave `A` the class `c`
  with the same fill as `STYLE A fill:#f00 ;`. The statement of each row sets a
  node of its own.
- A paragraph that states what every version that counts draws for a `click S`
  after a subgraph header (the cluster is clickable only in the form without the
  whitespace, in each layout, and with the header `flowchart-elk` of 10.9.8 only
  the id differs) with no row of the table of records, where the section that it
  cites describes layouts only.
- A sentence that keeps a treeView bare name `A   B` for "some of the versions
  that count" and links to the table of kept forms, where no row holds that
  input; the pair is drawn in the table of records (11.14.0 rejects both, the
  others draw them differently). A sentence links to the table that holds the
  row of its input.
- Six fixtures for a sentence about the names of a Wardley map that held only
  runs of spaces in bare names, and in quotes only for anchors and for the
  components of a pipeline: no tab in place of a space, no quoted component,
  link name, or `evolve` name, no first name of an evolution, and none for a
  directive, a `;`, a comment line, an empty line, U+2028, U+2029, or the last
  line without a line break at the places of the sentence.
- `[test: …]` citations in a Japanese document only, for tests that do not exist
  (U+00A0 and U+3000 in place of the separator for a line that starts with
  U+2028 and direction); `docs.test.ts` reads the test citations of the English
  documents only.
- A class `callback A "alpha  beta"` filed with the forms that draw the same
  after the SVG and the pixels of both spellings were compared: the nodes were
  not clicked, and a click calls `window["alpha  beta"]` or
  `window["alpha beta"]`, two functions.
- A data block written as `A@{shape:rect,label:"alpha  beta"}`, with no space
  after the colons: YAML reads `shape:rect` as one key, the label is never set,
  and every spelling of it draws the node `A`. A label that wraps in no version,
  such as `alpha  beta` alone, draws the same with either spelling; the runs
  show in a label long enough to wrap.
- A row of the space form of a class `style` with four versions where all five
  draw different SVG, and a flowchart row without 10.9.8 where its SVG differs
  too.
- "Is drawn with the same pixels as without it, and it stays as written" with no
  link to a row of the table of records.
- A section that names where a line stays as written after a U+2028 or U+2029
  and leaves out places that the formatter keeps: a user journey, sequence, and
  C4 `title`, `dateFormat` of a Gantt chart, and `x-axis` of a quadrant chart,
  which a line break draws the same; the `title` of a Venn diagram,
  `axisFormat`, `todayMarker`, and the names of sections of a Gantt chart, a
  user journey, and a timeline, `accDescription` of a C4 diagram, and the
  `classDef` and `linkStyle` of a flowchart and a class diagram, which it draws
  differently. Every place where the formatter keeps the line is run for U+2028
  and U+2029 with both forms.
- A sentence that says a long text is drawn otherwise (a long node text, label,
  member, or stereotype), cited with fixtures whose texts are short (`a   b`,
  `x  y`), where a fixture of a text that wraps is the case it distinguishes.
- A row of the table of records whose text and compared text are the same string
  (a use case actor stereotype with a run inside it), which compares no two
  forms.
- A row of the table of kept forms that cites a fixture whose text does not show
  the difference of the row (a short text for a row about a long one, a pie
  fixture for a treemap row, a fixture with another statement beside the
  difference), and a "Needed by" cell that names versions the two forms of the
  row do not draw differently in.
- A sentence that names eleven diagram types for one printed form (a one-line
  `accDescr { a   b style:#x; }` in a pie, gitGraph, C4, use case, architecture,
  cynefin, info, packet, radar, treemap, and treeView diagram) with fixtures for
  six of them.
- A sentence that gives the gaps around a `;` for every diagram type (one space
  before a directive, and between two directives), tried with one directive
  only: a title `a   b style:#x  ;  %%{x}%%  %%{y}%%` stayed as written in a use
  case `accTitle:` and printed `;  %%{x}%% %%{y}%%`, where the document of that
  type states the gap before the earlier directive as written. A rule stated for
  every diagram type is run with two directives, and the document of a type that
  states another form for the same gap names it.
- A sentence that gives the whitespace before a `;` that the line rule ignores
  for the text of every diagram type that trims it ("The spaces and tabs before
  the `;` are not printed"), tried on a title and on the `accDescr:` line and
  not on the `accTitle:` line of a pie chart and a gitGraph with a comment after
  the `;`: the oldest version that counts reads that `%%` as a part of the
  title, with the whitespace before the `;`, and shows another title as a
  tooltip. A rule stated for the text of every line is run for each kind of line
  of the type, with a comment after the `;`, in the oldest version that counts.
- A case table of a printed form that holds a `;` with the input written as the
  formatter prints it: `accDescr { a   b style:#x; }` for eleven diagram types,
  where the whitespace before the `;` printed differently in eight of them
  (`style:#x ;` against `style:#x;`) and no input had whitespace before it. The
  input of a case that is about a gap has the gap, on each side of the mark.
- A sentence about the whitespace beside a `;` that the line rule ignores, at
  the end of an `accTitle:` line of a pie chart and a gitGraph or of a one-line
  block, backed by the first form of each clause only: the `%%{` that no word
  character follows with `%%{}%%` alone (not `%%{ }%%`, `%%{-}%%`, nor an empty
  directive before or after another directive), a `%%` with a line feed after it
  and one at the end of the text, a directive that is not closed, two
  directives, a tab in the gitGraph and with directives only, and, in a block, a
  tab and a directive in the text. Each form that the words of the sentence name
  has a fixture and a drawing in each version that counts.
- A sentence that says a one-line block whose text ends with a `;` that the line
  rule ignores is printed as the same text written with the colon is, for the
  eleven diagram types that it lists, tried with nothing after the `;` and with
  a comment: nine of the eleven (every type but a use case and a treeView) kept
  `accDescr { a   b style:#x  ;  %%{x}%% }` as written, since the tree of those
  types ends the text before the `;` and has no node for what follows it. The
  sentence is run in every type that it lists with each thing that can stand
  between the `;` and the `}`: nothing, spaces, a directive, two directives, a
  directive that touches the `;`, and a `;` that touches the `}`.
- A case table of that block run with spaces between the `;` and the `}` and not
  with a `;` that touches the `}`: a use case kept the space before the `;`
  (`accDescr {a style:#x ;}`), and a C4 moved it behind the `;` and put a space
  before the `}` that the source did not have (`accDescr {a style:#x; }`), where
  the other nine types print `accDescr {a style:#x;}`. A case about a gap is run
  with the gap empty as well as full, on each side of the mark.
- The same block run with spaces and tabs between the text, the `;`, and the
  `}`, and not with a no-break space there: `accDescr { a style:#x  ;` followed
  by a no-break space and `}` was printed `accDescr { a style:#x ; }` at the
  first formatting and `accDescr { a style:#x; }` at the second in a pie,
  gitGraph, cynefin, architecture, info, packet, radar, and treemap diagram. The
  sentence is run with each whitespace character that it names, on each side of
  the `;`, and the second formatting is compared.
- A sentence that says a one-line block whose text ends with a `;` that the line
  rule ignores is printed as the same text written with the colon is, run with
  the text and what follows the `;` and not with the other things that can stand
  around the `;`: a directive before the first word of the text (nine of the
  eleven types print `accDescr { %%{x}%%a   b style:#x; %%{y}%% }`, where the
  colon form of eight of them keeps the space), another `;` before the ignored
  one (ten types keep `accDescr { a   b style:#x  ;  ; }` as written, where a
  use case prints `accDescr { a b style:#x ;; }`), and a no-break space between
  the `;` and a directive (the block keeps it, where a line prints one space).
  The conditions of such a sentence are written into it, and each form outside
  them is run in every type that the sentence lists.

- An example in a sentence that no version that counts accepts, and that is not
  the input of the fixture that the sentence cites: a sequence `Note over A,`, a
  line break, `%%{init: {}}%%`, a line break, and `B: n   m`, where the fixture
  has `Note over A, %%{init: {}}%%`, a line break, and `B: n   m`. An example is
  the input of its fixture, or the form that the formatter prints for it.
- A list of the texts that are drawn without their runs that named three texts
  whose records say that some of the versions that count draw a long text
  differently (the title of a subgraph of a flowchart, a member of a class
  diagram, a field of a requirement diagram), and that named the label of a
  `union` of a Venn diagram, which had no record and no fixture.
- A sentence of the block and the state diagram document that says that both
  forms of `classDef k content:"a ,  b"` were drawn and every version that
  counts draws them the same, with a row of the table of records for the
  attribute selector example of the same sentence and none for the `content`
  example.
- A sentence of the class and the treemap diagram document that says where a
  string ends (an escaped quote, a closing quote after two backslashes, a string
  that is not closed, a `/*` inside a string, a quote inside a comment), with
  fixtures only for the strings that close and hold nothing else.
- A sentence of the class diagram document that says that a `classDef` draws
  both forms of the whitespace around a `:` and around a `,` that no string
  holds the same wherever a version that counts accepts them, with records of
  texts that 10.9.8 rejects only. 10.9.8 reads the line as a class and a member
  and accepts a text that holds one `:`, so in `classDef k fill:rgb(1 ,  2,3)`,
  `classDef k fill:url(a ,  b)`, `classDef k fill:red /* a ,  b */`, and
  `classDef k fill:red [a ,  b]` the whitespace around the `,` is drawn text,
  and the printed form draws other text. The sentence covers the `,` that no
  string, comment, `url(`, parenthesis, or bracket holds, in a `classDef` that
  holds a second `:`, which 10.9.8 rejects.
- A sentence of the class diagram document that says that a `classDef` draws
  both forms of the whitespace around a `:` the same wherever a version that
  counts accepts them, with no holder named for the `:`, after the sentence was
  split from the one for a `,`. A string holds a `:` in
  `classDef k content:"a :  b"`, and `url(` does in `classDef k fill:url(a:b)`:
  10.9.8 rejects both forms of each, and 11.7.0 and later put another string
  into the style sheet for `content:"a: b"`; they draw other pixels for
  `url(a : b)` than for `url(a:b)`, since the whitespace turns the url into one
  that CSS drops.
- The rows of the table of records for the `classDef` of a class diagram that
  put the class on the node after the `classDef` (`cssClass "A" k` or
  `class A:::k`) and were drawn without a control: in 11.7.0, 11.17.2, 12.0.0,
  and 12.3.0 the class is on the node only where that statement stands before
  the `classDef`, so `fill:red` and `fill:blue` draw the same pixels after it,
  and so do `classDef k a:hover {color:red}` and
  `classDef k a: hover {color:red}`, whose SVG differs in 11.17.2, 12.0.0, and
  12.3.0 with the class put on the node first.
- A control read from the SVG: where no node uses a `classDef` of a state,
  block, flowchart, swimlane, or treemap diagram, `fill:red` and `fill:blue`
  draw another SVG and the same pixels in every version that counts, so such a
  control differs with no class on the node.
- A sentence that adds a condition to a form, "the line after the statement
  stands at the first column only where the statement ends its line: nothing
  stands after it on its line but directives that touch it and each other", with
  fixtures for a comment after the statement, a directive after a space, and one
  directive that touches it, and for none of the other cases of the condition: a
  `;` that is dropped, a `;` that a directive follows and that is printed,
  whitespace at the end of the line, two directives that touch it and each
  other, and the two places where a block ends (the end of the text and the
  `end` of a flow). The case table of the condition was not written before the
  fix, and the fix missed a `;` that is dropped after a directive that touches
  the statement, printing the next line indented, which 12.0.0 and 12.3.0
  reject.
- A sentence that extends the conditions of a rule to a place ("the same holds
  where the statement is the last of the text, and where it is the last of a
  flow before its `end`") with fixtures at the place of a flow for two of the
  conditions (nothing after the statement, a directive after a space) and
  fixtures of the end of the text for the others (a `;` that is dropped,
  whitespace at the end of the line), on the ground that both places go through
  the same code. In a flow a `;` meets the rules of a flow: a second `;` stays
  as an element of the flow and is printed on a line of its own, where at the
  end of the text both are dropped. Each condition that the sentence extends to
  a place has a fixture at that place.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click`, with fixtures for a line of only a `;` before a statement or
  an `end`, and for none of: the `;` on the line of the statement or the `end`
  (`;B`, `;end`), a directive on that line after the `;` (`;%%{init: {}}%%B`),
  and an empty line between the statement and the `end` of a flow, which the
  closing of a block drops. The case table named the line kinds of the gap and
  not what stands on the line of the next statement or of the closing, and not
  the rule of the closing that drops the empty lines before it.
- A list of the types for which a form holds ("This holds for the texts that the
  formatter trims at their end: those of a timeline, journey, treeView, …"),
  where the printer of a listed type printed another form: the title of a user
  journey left the whitespace before an ignored `;` and what stood after it, and
  nine of the listed types printed a no-break space between an ignored `;` and a
  directive as written, where five printed one space. A list of types is run on
  each type that it names, with each whitespace character and each follower of
  the `;` that its sentences name.
- A fix for the title of a user journey that is written from the followers of
  the `;` that a review listed (a space, a tab, a directive, nothing) and runs
  neither the comment that a `#` starts nor a directive that holds a `;`, which
  the same fix runs in the other types. The followers that the sentences of the
  other types name are all run in each type that the fix touches, and the second
  formatting of each.
- A sentence that a user journey title with a directive that is not closed
  between two `;` "is not changed", backed by one input with nothing after the
  last `;`, where the printer left the line only in that case: with two spaces,
  a tab, a comment, or a directive after the last `;`, it printed the runs of
  the text as one space and left out the blanks at the end. The followers of the
  last `;` that the sentences of the other types name are run with each form of
  the sentence: the `;` that ends the directive in place of the U+2028 or
  U+2029, and each follower.
- A sentence that a line of only a directive after an agentflow click statement
  that holds an erased `click` stands at the first column, backed by fixtures of
  a directive and by none of an empty description block (`accDescr {}`), which
  mermaid.js removes before it reads the lines in the same way: the block that
  the printer indented left a line of whitespace, and 12.0.0 and 12.3.0 rejected
  the printed text. The case table of the sentence names what mermaid.js removes
  before it reads the lines (a directive, a closed description block with no
  text), each spelling of it, each thing that follows, and a directive before a
  `;` and before a block (`%%{init: {}}%%;B`, `%%{init: {}}%%accDescr {}`).
- A sentence that a line of only directives after an agentflow click statement
  that holds an erased `click` stands at the first column, written and backed
  with one directive on the line, and applied to a line of two directives with a
  space between them (`%%{init: {}}%% %%{init: {}}%%`): mermaid.js removes both
  and reads the space between them as a line of whitespace, which it rejects
  after the statement unless whitespace ends the statement, so printing the line
  at the first column and dropping the space at the end of the statement made
  12.0.0 and 12.3.0 reject a text that they accept as written. The case table of
  a sentence about a line of directives names a line of two directives with
  whitespace between them, beside one of directives that touch each other.

- A sentence and the description of a function about the line of only directives
  after an agentflow click statement that holds an erased `click`, which say
  that mermaid.js is left with the whitespace between the directives, or with a
  dropped `;`, backed by a `;` at the end of a line and a line of only a `;`,
  and by none of a `;` between two directives (`%%{init: {}}%%;%%{init: {}}%%`,
  `;%%{init: {}}%% %%{init: {}}%%`, and a line of only a `;` before a line of
  two directives and an empty line). mermaid.js reads the `;` of the written
  line, which it accepts; the printed line has whitespace in its place, and
  12.0.0 and 12.3.0 rejected it. The printed line is judged, not the written
  one, and the case table of such a sentence has a `;` in each place that a
  printed line drops it.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click`, backed by the items of a line (a directive, an empty
  description block, a comment, a `;`) and by none of a comment that ends with a
  `;` after an empty description block (`accDescr {}%% c;`) or of a line that
  stays as written and starts with `;;` (`;;%% c;`): the printer indented both,
  and 12.0.0 and 12.3.0 rejected them. The case table names what the printer
  keeps as written besides the items of a gap.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click` ("a line that stays as written and starts with a `;` stands at
  the first column"), decided by the first character of the written line and
  backed by `;;%% c;` and by none of the lines that mermaid.js reads as starting
  with a `;` once it removes what stands before it (`%%{init: {}}%%;;%% c;`,
  `%%{init: {}}%%; ;%% c;`, `%%{init: {}}%%%%{init: {}}%%;;%% c;`): the printer
  indented them, and 12.0.0 and 12.3.0 rejected them. The case table of such a
  sentence has each thing that mermaid.js removes before it reads the first
  character of a line, and the lines that the sentence says are dropped.
- A sentence that a line that starts with a `;` stands at the first column,
  applied to a `;` that only a comment follows on its line (`;%% c;`). Where the
  line is not kept as written, the printer drops that `;` as a separator before
  a comment; where whitespace after the statement or a line of only a `;` keeps
  the line, it stays, so that printing the line without that whitespace or `;`
  line made the second formatting read another line and print it differently.
  The case table of such a sentence has a `;` that only a comment follows, with
  and without whitespace after the statement and a `;` line before it.
- A reason for a form ("mermaid.js rejects the line indented") given for the
  line after a line of only a `;` or after the whitespace that ends the
  statement, where mermaid.js accepts the indentation. The reason holds only for
  the line that stands right after the statement as printed, which that `;` line
  or whitespace is dropped to make it; a sentence that gives the form for such a
  line says that they are dropped.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click` about a line of two directives with whitespace between them
  (the line is printed as one line, and the `;` line stays before it), backed by
  fixtures where the next statement stands on the line after the directives, and
  by none where it stands on their line after the `;`
  (`%%{init: {}}%% %%{init: {}}%%;B`). The printer split that line as it splits
  directives that touch each other and dropped the `;` line before it, so that
  12.0.0 and 12.3.0 rejected the printed text. The case table of such a sentence
  has the next statement on the line of the directives and on the next line.
- A sentence on the line right after an agentflow click statement that holds an
  erased `click` that splits on whether whitespace ends the statement, backed by
  fixtures of one side for some of its cases: a statement after the `;` that
  follows two directives with whitespace between them
  (`%%{init: {}}%% %%{init: {}}%%;B`), a `;` that only a comment follows
  (`;%% c;`) after the whitespace and after a `;` line, a directive, a `;`, and
  a comment (`%%{init: {}}%%;%% c;`, `%%{init: {}}%%; %% c;`) on the line right
  after the statement and after whitespace, and a line that starts with a `;`
  and has two directives, followed by an empty line. U+2028 and U+2029 stood
  only as escapes in test code, with none in the cases of the sentence. The
  table of the cases of that sentence had the cells with whitespace after the
  statement, without it, and after a `;` line, and lacked the cell after
  whitespace and a `;` line and the cells of what may follow each of them: a
  statement, an empty line, and the end of the text.
- A sentence on a line that starts with a `;` and has two directives with
  whitespace between them, after an agentflow click statement that holds an
  erased `click`, that says the line is printed the same whether an empty line
  follows it or not and lists a comment line, a line of directives that touch
  each other, a line with a `;` between directives, an empty description block,
  and a line of only a `;` as what follows a `;` line, with fixtures of a
  statement, an empty line, and the end of the text after that line and none of
  the five.
- Test cases of U+2028 and U+2029 after such lines (36 of them, in the cases of
  the agentflow tests) that no document cited with `[test: …]`, where the
  document cites the 16 cases of the same kind.
- A sentence that a state `classDef` whose final `;` is dropped "formats as a
  line without that `;`, including its usual style spacing", backed by fixtures
  whose styles have one word or one run each: `classDef c fill:red   x   y;` was
  printed `classDef c fill: red   x   y`, with the runs that the line without
  the `;` prints as one space, so a second formatting changed it. Each part of
  the usual spacing that the sentence names (the runs between the words, the
  whitespace around the `,` that a string holds) has a fixture that holds a line
  with the `;` and a line with the same styles without it.

## 4. Reviewing a change of these documents

- A review that read only the diff of the last commit, not the whole change.
- A search for "until it is decided" that took 「決まるまで」 only and
  left 「決めるまで」 and 「公開済みの版」 in the Japanese documents; a search
  of each line that missed "No rule gives" split over two lines.
- A review that did not list the premises `B; end; A@{` and a line that
  continues the statement before it.
- A phrase flagged in the pie document only, where the printed-form document and
  the use case document held the same phrase.
- A search for a person given as a reason that left out the words of an author.
- Ishikawa and pie precedents without reasons of their own, passed by a review.
- Reasons kept whose other form was not the form that the rules print.
- A "same" result for a difference that was a U+2028 against a comment (C4),
  accepted without drawing it again.
- A claim that 10.9.8 has `create` (sequence), relayed without reading the
  grammar.
- A count copied wrong from a tally; "only these 5 places" from a list cut by
  `head`.
- Opening brackets without a closing one in Japanese documents, which Prettier
  and the Markdown lint passed; `prettier --check` that said "All matched files"
  for files outside its folder.
- Citations whose input lacks the node of the section they stand in.
- An ER `1end` documented as a side effect, where the state document already
  defined it.
- A review of a list of texts that a sentence gives one reason for that did not
  compare each member of the list with its records.

## 5. The list of forms printed without a reason

- Japanese quotes flagged as wrong against the head of a pull request, where the
  list holds the row as it is.
- Japanese quotes without the space of a line break (「…、 値の終わりの」).
- Quotes with `[rule 2](…)` inside; two quotes of one cell read as one.
- `end`, U+2028, and a line feed written as `end`; `A->>B:`, a tab, a space, and
  a line feed written as `A->>B:`.
- `Gantt, journey, timeline (title)`, `C4`, `use case`, and `XY` in the diagram
  cell.
- A Japanese file that held the treeView `"R"%% c` row twice and lacked the row
  without a sentence.
- A row added to one question that another question already held with the same
  quote and input; class rows taken for rows of a question, where they stood in
  To fix by the rule.
- Rows counted as covered because their input stood in another section under
  another sentence.
- Forms reported missing that the list already held, and added again.
- Rows taken out whose rule 2 precedents had no reasons of their own.
- Rows with a comment or a `;` removed, written as reasons.
- Rows moved to To fix by the rule before both forms were drawn.
- `requirement.ja.md#directives` in a Japanese row; the Japanese heading is
  `ディレクティブ`, and the document check rejects the link.
- One sentence per observed form of a title or an `accDescr:` line with a
  U+2028, a directive, a comment, and a statement after an empty line.
- A row with `(no sentence)` where a sentence that states the printed form stays
  in the document. `(no sentence)` is for a row whose form no sentence of the
  documents states.
- A row for which rule 1 or rule 3 gives another form, moved to the section of
  the forms still to be decided. A form that a rule gives and the formatter does
  not print is held by To fix by the rule.
