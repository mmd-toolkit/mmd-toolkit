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
  "in 11.7.0, 11.17.2, 12.0.0, and 12.3.0" (a kanban id), "10.9.8 draws a
  `style` that holds such a string differently, and 11.7.0 does so for a
  `classDef`, two of the versions that count" (flowchart), and the pinned
  version written as "12.3.0". The sentence says "every version that counts" or
  "some of the versions that count" and points to the row or the record that
  names them, and the pinned version is written as "the pinned mermaid.js".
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
- An ER `?` touching its type, "the form of those examples", and a class `~`
  touching its name, because the documentation writes every generic type
  touching. Both are gaps; the mark that modifies the one thing beside it and
  the opening mark of type arguments are rows of rule 1.
- A kanban class text trimmed because "a space or a tab does not belong to a
  class name in HTML" and the board is the same. A drawing that is the same
  makes both forms printable and picks neither.
- A rule 2 reason for the touching `:::` of a class, ER, kanban, quadrant,
  requirement, state, treeView, and use case diagram, taken from agentflow,
  flowchart, and swimlane, which reject every spaced form. The rejection of the
  spaced form holds only for the versions that count of the types that reject
  it, so it gives no reason for the other types.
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
- "Collapsing only a run of such a line changes the drawing in some of the
  versions that count", written for the annotation lines of a class both in a
  body and after the `:` of a class name. The runs that were drawn were those of
  a long annotation in a body and `<<inter   face>>` in a body with
  `flowchart.htmlLabels: false`. `A : <<inter   face>>` after the `:` is drawn
  as `<>` in every version that counts, since mermaid.js takes `<inter   face>`
  for an HTML tag; the run is not drawn with that setting or at a large font
  size either, so no reason covers it. `<< alpha  beta >>` in a body is drawn
  the same with no setting and differs where the annotation wraps, which a font
  size of 28px makes it do in 11.7.0, 11.17.2, 12.0.0, and 12.3.0.
- A list that gives one reason to all of its items (the class list of text kept
  as written "because changing it would change the diagram or the input would be
  rejected") and holds an item that the reason does not cover: the annotation
  after the `:` of a class name, which mermaid.js draws as `<>` with the run and
  without it. The item states its exception, and each item of such a list is
  checked against the reason of the list.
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
  without that whitespace draw the same in every version that counts. The first
  half protects nothing where the printer never drops a `;`, as in an ishikawa
  diagram and in the `accTitle:` and `accDescr:` lines of a use case: a line
  there is not printed as written for it.
- "Rule 2 gives the form of this gap: the `@` and the `{` of the data block of
  Native metadata touch, since `@ {` is rejected there" (use case), given as the
  reason for the gap between the `@` and the `{` of the head of a json table.
  The precedent is a section of the document of the same diagram type, and rule
  2 takes the form that the other diagram types print. The documents of the
  other types state the gap before an `@{` and the gap between two blocks, and
  none states the gap between the `@` and the `{`.
- "The colon belongs to none of the three kinds" (the table of the kinds of a
  colon, the colon after a gitGraph direction). Step 3 is "any other colon", so
  the sentence says that the colon fits no step where the section gives it one.
  What puts the row under rule 4 is a fact: the header is written once, so no
  other line with its name adds anything, and no text follows the colon, so
  neither case of step 3 holds.
- "The browsers read some forms of its arguments from different versions on",
  given for every color function that is not in the form of CSS Color Module
  Level 3, as the reason that a sequence `box` keeps the runs of tabs of its
  text where either reading wraps. The reason holds only for a function that
  some browser reads. `rgb(foo)`, `rgb(1, 2)`, and `rgb()` are read by no
  browser (`CSS.supports` answers false in Chromium 153, Firefox 155, and the
  WebKit 26.6 of Playwright 1.63.0), and the text is read as a whole, like
  `Group`. A form that no browser reads shows no difference between versions.
- "The text after `title` reads exactly one whitespace character, and a space on
  each side of a directive would leave two", and "a margin of a text which the
  Db holds with its blanks", given as the reason the directive stands after one
  space and touches the text after it (`title %%{x}%%T`, `accDescr`, `accTitle`,
  the text of a class, state, requirement, quadrant, sequence, pie, radar,
  Wardley, architecture, treeView, and C4 line, the weekend and weekday of a
  Gantt chart, the event of a timeline). Only the reading holds: the Db keeps
  the margin, and the text is drawn the same with a space after the directive
  and without it in every version that counts for the type (29 inputs and 26
  forms, drawn in 12.3.0, 12.0.0, 11.17.2, and 10.9.8). A form is kept as
  written only where the other form is rejected or drawn otherwise: `note for`,
  the `href` of `click A href`, the name of a quadrant `classDef`, the node
  after the label of an agentflow link, the name of a section, the
  `tickInterval` of a Gantt chart, and its `todayMarker` `off`.
- "Rule 1 gives the form: Prettier prints the inside of a comment in CSS as
  written", given as the reason for the runs in a CSS comment that is not closed
  (the `style` of a flowchart, `style A fill:red /* Alpha  Beta`). Prettier
  stops on that text with `Unclosed comment`, so it prints nothing there; only a
  comment that is closed is printed as written. The two forms of the unclosed
  comment differ only in the text of the `style` attribute, and every version
  that counts draws the same pixels.
- "Two names that differ by a run are two requirements, and are drawn as two in
  every version that counts", given for the names of a relationship line
  (requirement). It holds for two declarations. For the name in a relationship
  line, the line with the run as one space is drawn the same by 10.9.8 and is
  rejected by the others, so the sentence says "some of the versions that
  count".
- "Some versions of mermaid.js draw the other form differently", given as the
  reason to keep the whitespace around a `,` inside a comment or `url(` that is
  not closed, in the changeset of the style commas. That was drawn for the
  closed `url(a,b)` and `url(a, b)`. An open comment or `url(`
  (`fill:red /* a ,  b` and `fill:url(x ,  WHITE-SPACE:pre`, against the same
  text with one space after the `,`) draws the same in every version that counts
  and reads the statement, in flowchart, swimlane, agentflow, state, class,
  block, and treemap diagrams, and differs at most in the whitespace of the CSS.
  The reason of an open form is
  [rule 1](../../../../packages/prettier-plugin-mmd/docs/printed-form.md#1-the-whitespace-beside-a-mark):
  Prettier rejects a CSS comment or `url(` that is not closed, and prints the
  whitespace around a `,` in a closed one as written.
- "Rule 1 gives this form for spaces and tabs", placed after a clause that says
  `style A fill:url( a,b )` keeps the whitespace at the ends of its parentheses,
  where only the `,` was meant. Prettier prints `url( a,b )` of a CSS
  declaration as `url(a,b)`, so rule 1 takes that whitespace out. The sentence
  names what the rule covers: "for spaces and tabs beside a `,`".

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
- "Where `style` stands is not asked" for a test of the text without its
  comments and directives: `%% style A fill:red` and a label with a `\` print
  the runs collapsed.
- `as in "themeCSS": "* { white-space: pre }"` for a condition about a `\`: the
  example was written as `white\u002dspace` through a tool parameter, which
  turned it into a hyphen.
- "Runs of spaces and tabs inside the label of a field written with a range or a
  count are kept as written", where a range whose two ends are the same is
  printed as a single position and the second formatting then reads the label as
  the label of a single position: `0-0: "a   b"` was printed `0: "a   b"`, and a
  second formatting printed `0: "a b"`. A sentence that names a form by how it
  is written also says what the form is printed as, when the printer rewrites
  it.
- "A run of spaces and tabs in a string is printed as one space", stated for
  every string of an xychart (in the quotes section of its document and in the
  compatibility document), where the formatter prints one space only in the
  title of a chart; the title of a bar or a line, the title of an axis, a
  category, and the label of a value stay as written. A sentence about a group
  of places names the places that the printer changes, and the places it leaves.
- A sentence of a diagram document that lists the cases that a section for every
  diagram type already lists, as the quotes section of an xychart did for the
  titles that keep their runs. The copy left out a directive, a U+2028, a
  U+2029, a `<`, and a `white-space` setting at first, and later a `;` that the
  line rule ignores, which the section itself did not name. Such a sentence
  points to the section and states only what its diagram type does otherwise (a
  directive at the start or the end of the quotes, a `%%` inside them, a
  directive beside them), and a case that the section lacks is added to the
  section.
- "As in the `title` of every other diagram type", where the `title` of an
  eventmodeling diagram keeps its runs. "Every" is written only after the form
  has been run in each diagram type that it names.
- "One ignored `;` after the text keeps no run", run only with the `;` at the
  end of its line. A pie chart kept the run of `title a  style:#b; %%{x}%%` and
  of `title a  style:#b; %% c`, and a Gantt chart printed `title a  style:#b;`
  with a space after it in two ways, one for each formatting. A sentence about a
  mark after a text is run with each thing that can follow the mark on the line:
  nothing, whitespace, a directive with and without whitespace beside it, a
  directive that holds a `;`, and a comment, each formatted twice.
- "A run inside a class list is printed as one space", and "Runs between words
  of a class list become one space", stated for every class list of a
  requirement diagram, where the formatter prints one space only after the `:::`
  of a requirement and in a statement of a name and its classes; the list after
  the `:::` of an element, and the names of a `class` statement (a string, or an
  unquoted name on a line after a line break), stay as written.
- "The frontmatter counts only as the last clause says", beside the clause that
  makes the word `white-space` itself count wherever it stands, in a comment, in
  a label, and in the title of the frontmatter. A sentence that names one place
  as the only one is false where another clause counts it too.
- A keep given to every text of a diagram because one of its statements (a
  `classDef`, a `linkStyle`) spells a property. The statement reaches some texts
  only: the label of a shape of a block diagram, the title of a flow of an
  agentflow diagram, the type of an attribute of an ER diagram, and the name of
  a section or a leaf of a treemap, in the shapes, flows, entities, and nodes
  that it is written for; the statements of the other diagram types reach no
  text that formatting collapses. The sentence names, for each statement, the
  text it reaches, in a table.
- "A diagram that can set `white-space`" as the condition that keeps every text
  of a diagram, read from the word anywhere in it: a title, a label, or a
  comment that mentions the word kept the runs of every other text, though only
  a declaration in the frontmatter or a directive reaches every text, a
  `classDef` or a `style` reaches the node that it is written for, and the word
  elsewhere reaches none.
- "A `;` ends no style: `fill:red;white-space:pre` is one style, wherever
  mermaid.js accepts it", cited with a fixture of an agentflow diagram, where
  the `;` ends the statement and the text after it is a statement of its own. A
  sentence that says "wherever", "every", or "in all" is read against each
  fixture it cites and each diagram type it covers; the statement is written for
  the block diagram, and the others are named one by one.
- "A `;` ends no style in a block diagram", stated from the one input
  `fill:red;white-space:pre`, which is drawn the same. A block diagram takes the
  first `;` of each style out and keeps the others, which end a declaration, so
  `fill:red;;white-space:pre`, `fill:red;stroke:blue;white-space:pre`, and
  `;;white-space:pre` declare the property. A sentence about how a character is
  read is run with the character in each place it can stand (first, second,
  leading), not with its first form.
- "Each of these statements was also drawn with the word written plainly as a
  control", after a list that names statements (`linkStyle`, `state`,
  `requirement`, `Venn`) for which no such drawing was made. A sentence about
  the controls names the statements whose control was drawn, and the others are
  said to reach no text.
- "The formatter reads a string as mermaid.js reads it", for the escapes of a
  frontmatter, and "a block scalar is no string". The formatter reads no kind of
  scalar, so it reads the escapes of a double-quoted scalar in a plain, a
  single-quoted, and a block scalar too, which have none, and each of those
  scalars is a string. The sentence says what the formatter reads and the
  declarations that it keeps though the figure is the same.
- "The Db of the printed text is the Db of the written text" for the class texts
  that stay as written, beside the sentence that drops the padding of the text
  of a mindmap node in the same diagram: the Db of such a node differs by the
  padding, which the formatting check allows. The sentence names the Db it means
  (the classes), and the other sentence its difference.
- "Neither the SVG nor the pixels differed" for a node text whose trailing
  spaces were dropped: the SVG differed in the spaces at the end of the text,
  which the drawing ignores, and the pixels were the same.
- A sentence that prints the runs of a class list or of a blank class as one
  space, with the exception that another section states left out of the sentence
  itself (the requirement list of rules, the mindmap blank icon and class).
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
- A rule of the skill that states for every diagram type that after an unquoted
  name, value, or class the `%%` and the text after it are characters of the
  text. The tree of a state diagram holds the name `A` and the comment `%% c`
  for `A %% c`. A rule that names a case after the nodes of the tree states the
  nodes, and leaves what each diagram type holds to its own sentences and
  fixtures.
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
- A sentence for an ishikawa line, or for the `accTitle:` or `accDescr:` line of
  a use case diagram, that says the text before the last `;` is printed as the
  text of any line that ends there, whatever stands after the last `;` and
  between the two `;`. A comment after the last `;`, a U+2028 or U+2029 before
  it, and in an ishikawa line one after it too, keep the line as written. Two
  directives between the two `;` with a space or a tab between them keep their
  runs, with the gap before the first one as written, in an ishikawa line, and
  in a use case line they keep the runs of the text and print one space between
  the two directives. The runs of an `accTitle:` of a use case stay whatever
  follows.
- "The whitespace between the two `;`" for an ishikawa line, which drops spaces
  and tabs between them and keeps a no-break space there; a use case line drops
  the spaces, tabs, and no-break spaces between them, and keeps a line with a
  U+2028 or U+2029 between them as written.
- "Whitespace" for what follows the last `;` of an ishikawa line or a use case
  `accTitle:` or `accDescr:` line ("where only whitespace and directives follow
  the last `;`"): a no-break space, a U+2028, or a U+2029 after the last `;`
  keeps an ishikawa line as written, runs included. The sentence names the
  characters that the printer collapses: spaces, tabs, and directives.
- A sentence of the section "A line that a `;` ends" that gave the title or the
  description of an `accTitle` or `accDescr` line before a directive that is not
  closed for one written form only, `accTitle: t %%{wrap foo;` before a
  statement. The form with no whitespace before the directive
  (`accTitle: t%%{wrap foo;`, where the title is `tparticipant D` without the
  `;`), the form with no word after the name before two lines
  (`accTitle: t %%{wrap;`, where the title is `t D`), and the form at the end of
  the text (the title `t`) draw otherwise without the `;` in the same versions,
  and, except for the form at the end of the text in a class and a use case
  diagram, had no sentence, row, or fixture of their own.
- A paragraph that put block and Venn diagrams among the types of the forms of
  that section, and gave the Venn `title` line as one of them: block and Venn
  diagrams reject an `accTitle` line and an `accDescr` line in every version
  that counts with no directive on the line, and a Venn `title t %%{wrap foo;`
  before two `set` lines is rejected in every version that counts while the text
  without the `;` is drawn. The paragraph said that a Venn `title` is rejected
  with the `;` and without it. Neither has a form to keep, and their cases are
  records of drawings, not rows of that table.
- A change that narrowed a sentence and its table to the types of their rows,
  and left forms that fall on the narrowed side with no row, sentence, or
  record: the `accTitle:` and `accDescr:` lines that a kanban, an ishikawa, and
  a mindmap diagram read as the text of a node, a railroad
  `accTitle: t %%{wrap;` before two lines (the other form is rejected), the
  forms of an info diagram (drawn the same), a treeView name with no quotes
  (some of the versions that count reject the written form), and a Venn
  `title t %%{wrap;` before two `set` lines.
- "A mindmap diagram rejects the text at the end of the text, with the `;` and
  without it" for the `accTitle:` and `accDescr:` lines that a mindmap diagram
  reads as the text of a node. It holds only where a root already stands and the
  line stands as far left as the root or farther, where mermaid.js rejects every
  line; the first line that holds a node is the root itself, accepted; a line
  deeper than the root is a node of its own, accepted, and drawn differently
  with the `;` and without it, as the last line and before a line that holds a
  node. The sentence named no position of the line in the tree and no root
  before it.
- A row that says "draw the other form differently" for types where the other
  form is rejected for some texts of the row (a packet with two blocks, a
  cynefin `complex` over a quoted name), and a row for treeView that gives the
  form for a name in any spelling where 11.14.0 rejects the written form for a
  name with no quotes. The row says "differently, or reject it" where the other
  form is rejected for some texts, and names the form of the text (a name in
  quotes) where a version rejects the written form for another spelling.
- A sentence for a sequence `link` that says a run beside the `@` is printed as
  one space, where the `@` can stand first in the text
  (`link A: @   https://x.y` has no name before it, and the run after it is
  inside the name, which is the text without its last UTF-16 code unit): the
  sentence names the runs outside the name and the URL, such as
  `link A: Docs   @   https://x.y`, and gives the `@` of
  `link A: @   https://x.y/a   b` as a case of its own.
- A sentence for the end of a string of JSON that says "a `"` that no `\` takes"
  without saying what the `\` does: a `\` takes the one character after it, so
  the `"` of `\"` does not close the string, and the `"` of `\\"` does.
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
- A row of the table of the texts that start after a directive, that lists "the
  `title` of a block diagram" as such a text: a block diagram reads `title t` as
  two ids, so the directive after `title` stands in the gap between two ids and
  has a space on each side.
- A sentence that defines the colon of a key as "the first `:` that no backslash
  escapes and no comment holds", where the printer also skips the `:` in a
  string and in the parentheses of `url(`: a definition lists every region that
  the code reads, and `style A font-family:'a','c  :  d'` was printed
  `'a', 'c: d'`, with Prettier printing the same CSS `"c  :  d"`.
- A sentence that gives an exception as "except in the first style of a `style`"
  where the exception holds only for a first style that has whitespace after its
  `:` (`style A a  :hover {color:red}` is printed
  `style A a :hover {color:red}`, keeping the whitespace before the `:`).
- A comment of the printer that says the whitespace around the `:` of a style
  stays, where only whether whitespace stands there stays and a run becomes one
  space (`classDef k a  :  hover {color:red}` is printed
  `classDef k a : hover {color:red}`), and a comment that lists the statements
  that print the whitespace around a `,` that a string holds like any other
  without the `style` of a state diagram that mermaid.js 10.9.8 reads as a
  description, which keeps whether whitespace stands around each `,`.
- A sentence of the compatibility document that gives the printed form of a
  string or a `url(` that is not closed (`style A font-family:'a  :  b` is
  printed `style A font-family: 'a  :  b`) with the reason that CSS reads it to
  the end of the style, so that its text stays as written "as in one that is
  closed", citing rule 1. Prettier rejects that CSS as a syntax error, so rule 1
  has no print of it, and how CSS reads the text draws nothing.
- A sentence of the compatibility document and of the flowchart, agentflow,
  state, block, and treemap documents, and the rows of the list that quote it,
  that say what the versions that count draw for a string or a `url(` that is
  not closed, from the forms that have another value before it
  (`classDef k font-family:x,"a  :  b`, `style A fill:red,url(http://x  :  y`),
  as "drawn the same by every version that counts" for a `url(` in a state
  diagram, in a treemap, and in the `classDef` of a block diagram. The drawing
  depends on the diagram type, on the statement, on where the string or the
  `url(` stands, and on the quote that opens the string: a flowchart rejects
  both forms of a `classDef` or a `style` that holds a string opened with `"`
  after another value, and the records hold only the strings opened with `'`
  where a sentence says "a string opened with `'`". A string opened with `'`
  directly after the `:` of its key (`classDef k font-family:'a  :  b`) is drawn
  differently from the same text with the `:` of the string printed as the colon
  of a key by every version that counts, in the `classDef` of a flowchart, a
  swimlane diagram, an agentflow diagram, a block diagram, a state diagram, and
  a treemap. A `url(` directly after the `:` of its key
  (`classDef k fill:url(http://x  :  y`) is drawn differently by some of the
  versions that count, in the `classDef` of a block diagram, a state diagram,
  and a treemap, where the same `url(` after another value is drawn the same by
  every version that counts. The `style` that holds a string opened with `'` is
  drawn differently by some of the versions that count in a flowchart and in a
  block diagram, and the same by every version that reads it in a swimlane
  diagram, an agentflow diagram, and a state diagram (10.9.8 rejects both forms
  of the `style` of a state diagram).
- A sentence of the compatibility document that gives the CSS that Prettier
  prints as one CSS (`a{font-family:'a','c  :  d';x:url(http://x)}`), where its
  Japanese version gives it as two CSS texts (`x:url(http://x)` and
  `font-family:'a','c  :  d'`).
- A changeset of a change that reaches `flowchart`, `swimlane`, `agentflow`,
  `state`, `block`, and `treemap` that names none of them in its first sentence
  and joins the printed form and the form before with a semicolon in a second
  sentence, with an example of `state` only.
- A sentence that keeps a form where a subgraph "holds another with no
  `direction` statement and no link from inside it to outside", when a link from
  outside to inside, or one that joins the outer subgraph, draws the same: the
  condition named one direction of the link and one of the two subgraphs.
- A sentence that keeps a `direction TD` of a subgraph which holds another that
  no link joins to the outside, when a link between the id of the inner or the
  outer one and a node inside it, as `A --> I` where `subgraph I` holds `A`,
  draws the same with `TB` in every version that counts and accepts the `TD`.
- A row of the table of forms kept for versions that count, for that
  `direction TD`, without the condition of the sentence that the inner subgraph
  has a member: an empty one is drawn the same with `TD` and with `TB`.
- "Each statement stands on a line of its own" in a sequence diagram left
  `A ->> title:;A ->> B: x` out. Keeping the separator after `title:` can keep
  two statements on the same line. A reference about the `;` alone did not say
  so.
- A swimlane label converted to `|text|` described as plain text of "letters",
  when its letters and digits have to be ASCII ones: `A -- é --> B` stays.
- "The keyword and the `{` can stand apart in any whitespace, a line break
  included", of every diagram type, when a use case diagram accepts only spaces
  and tabs there.
- A use case diagram listed among the types whose `direction` line keeps the
  braces of a block, when the pinned version reads no whole line there and the
  braces stay only where a line terminator follows the keyword or precedes the
  `}`.
- The reason for keeping the space of a `%%` after an `accTitle:` or `accDescr:`
  without a value, stated also where the line takes an earlier line as its
  value, when both forms then draw the same in 10.9.8.
- "C4 keeps every semicolon and every Unicode segment boundary", when a boundary
  beside a directive or on a line of only whitespace is not kept.
- Sentences of a Gantt chart stated for every line: that the accessibility line
  statements keep the line breaks of their trivia, that a joining comment region
  keeps the layout, that a directive and a comment line stand at the level
  around them, and that a space stands for U+00A0 or U+FEFF after a keyword,
  when another sentence of the compatibility document or of the same document
  excepts a line break after a directive that ends a line, a region that no text
  follows, a line kept as written, and the separator before a list of whitespace
  only.
- An English sentence without an exception that its Japanese version states (the
  line break after a directive that ends a line).
- One space after the colon of a sequence diagram's `link`, `links`,
  `properties` or `details` statement would make `title:` and the text a title
  where the participant id is `title`. Adding no space can still leave a
  directive before an entity, as in `A ->> title:%%{x}%%#35;x`.

## 3. How a sentence is backed

- A list in the compatibility document of the kinds of text that are printed
  with one space, with no fixture for an item that it names: the groups,
  services, and icons of an architecture diagram, the class names of a block
  diagram, the flows of an agentflow diagram, Cynefin, ishikawa, the links of a
  Wardley map, the `set` statement of a Venn diagram, and a requirement class
  list with spaces. Each item of such a list has a fixture that shows the run
  collapsed in that kind of text.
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
- A block `class A c   d` and a requirement `r:::c   d` printed with the run
  collapsed, as drawn the same, where the drawing tool had collapsed the runs of
  the `class` attribute before it compared. mermaid.js writes the class text
  whole into the attribute, and a rule `[class*="c d"]` in `themeCSS` colors the
  element for one text and not for the other. The same holds for the mindmap
  `:::` class and, in 10.9.8 and 11.7.0, the mindmap `::icon(`. Kanban cards and
  the text of a node are drawn the same.
- A selector after the `}` of a block `classDef`
  (`classDef k fill:red}[class*="c d"] * {fill:blue`), a `style` statement, and
  a `fontFamily` reported as having no effect on the `class` attribute, where
  the control wrote its own `!important` after the last declaration, which
  mermaid.js adds itself, and the rule was invalid. With a control that works,
  the `classDef` acts in 11.7.0, where the other versions reject the value or do
  not read the selector, the `fontFamily` acts in every version after a `;`, and
  the `style` statement acts in none.
- A mark that a condition names, drawn only where it does what the sentence
  says. A selector after the `}` of a `classDef` was drawn where the `}` closes
  the rule, and not where it stands in a string, in a comment, or in a `url(…)`
  (`content:"}"}[class*="c d"] * {fill:blue`), and a `[` in a style sheet was
  not drawn in the value of a property (`--x: [class*="c d"]`). Draw the mark
  also where the language reads it as something else, and written as an escape
  and as an entity.
- A condition on the lines of the written text (a line that holds `style` and a
  `\`) run on inputs whose statements stand on lines of their own. Where a `;`
  joined them, formatting printed them on lines of their own, the condition
  answered otherwise for the printed text, and the second formatting collapsed
  the runs that the first kept (flowchart `style A fill:red;B["x\\y"]`).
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
- A comparison of the SVG with the runs of its text normalized, taken for "drawn
  the same" about whether runs are drawn: it hides the difference in question.
  The pixels of the figure decide it (flowchart `A["x  y"]:::c` with
  `classDef c white\-space:pre`, against `A["x y"]:::c`: the SVG is the same
  after the normalization in 12.0.0, and the pixels differ).
- A condition that keeps the runs, judged on a unit larger than what the drawing
  reads: the lines of the text, or the whole diagram, with a word `style` or
  `classDef` anywhere and a `\` anywhere. It kept the runs of a diagram with a
  label `lifestyle` or a node `Style` and a `\` in a label or in another
  statement, and of a `classDef` with `stroke\-width`, `fill:red\,x`, or `\31 `,
  which are drawn the same. The unit is the value of the statement in the tree,
  read as the style sheet reads it, after the entities and the `\` are replaced
  by the characters they write.
- A sentence that gives the range a decoder takes ("one to six hexadecimal
  digits and one whitespace") with fixtures for the examples only: the largest
  count (six digits), the first count over it (seven), a tab as the whitespace,
  and a second whitespace had none.
- A fixture of one sentence (a `\` in a label does not count) cited in the
  paragraph of citations of the next sentence (the frontmatter and the
  directives), so that the sentence it shows had no citation.
- A "no" (a statement keeps no run) backed by a pair in which the statement was
  not shown to act: the `white\-space` of a flowchart `style` was drawn the same
  with any text of a subgraph title, where the plain `white-space` changed the
  runs between its words in 11.7.0 and later. The control is the statement
  written plainly, drawn beside it, which changes the runs between the words of
  a text of the same kind (a node of a flowchart, the title of a flow, a member
  of a class, a name of a treemap, the type of an ER attribute).
- An `accDescr` or an `accTitle` used to probe whether a style or a setting
  keeps runs. The browser computes the description of the figure from the
  `<desc>` with the runs collapsed whatever CSS the figure has (`A b` for `A  b`
  and for `A b` under `* { white-space: pre !important }` in 10.9.8, 11.7.0,
  11.17.2, 12.0.0, and 12.3.0), so the probe shows nothing about a style, and
  the keeps that it seemed to support reached texts that no style reaches.
- A sentence that names the escapes `\u0041`, `\t`, and `\u0074hemeCSS` as not
  spelling the word, with no fixture for each of them.
- A condition widened one input at a time, from the diagram to the statement to
  the value, each time with a new sentence. The unit is decided first, from the
  texts that each statement reaches, and the cases are listed from that unit.
- A sentence that says a diagram type rejects a spelling (an ER diagram rejects
  a `\` in its styles, a use case diagram rejects an entity) and cites only
  formatting fixtures. The rejection of each input is a record of the corpus,
  taken from the pinned mermaid.js, and is cited as `[corpus fixture: …]`; a
  result that was only run once for the work is no record.
- A sentence that defines which characters an escape takes (one to six
  hexadecimal digits, then one whitespace) with fixtures for digits alone. The
  letters `a` to `f` (`white\2dspace`), a letter that is no code of the word
  (`whit\e-space`), and a character beside the class that is not in it (a
  no-break space after `\77`) are cases of the same sentence. A character that
  no fixture file may hold is written as an escape in a test, and the document
  cites the test as `[test: …]`.
- A sentence that says how a statement finds the node it reaches (the words
  after the ids of a block `class`, a second `classDef` of a class, an id after
  a space in `class A, B k`, a `class` statement before its `classDef`, the
  class `default`, a class written in another case), taken from the code that
  was written for it, with no drawing and no fixture. Each is drawn in every
  version that counts, with the plain word beside it, and has a fixture.
- A sentence about composite blocks that says the label of a shape inside a
  composite block is not reached, where the shape that is not reached is the
  composite block itself (`class C k` for `block:C`) and the shapes inside it
  are reached by their own ids and classes.
- A keep added to the path of the printer that prints a line of plain text,
  checked on such lines only. A mindmap class followed by a directive that ends
  the line (`:::cls   %%{init: {}}%%  `) is printed by the path of lines with a
  directive, which collapsed the runs the new sentence keeps. For each statement
  kind that a sentence names, run the line with a directive after it, with a
  comment, with a `;`, with a U+2028 and a U+2029, and with a directive inside.
- A sentence that names the statements that hold a text, with a printer that
  follows the sentence, and leaves out a statement that holds the same field in
  the tree. The class list of a requirement diagram was named for a requirement
  and for a statement of names and classes, and an element has the same
  `cssClasses`: `element e:::c   d {` kept its runs where the other two printed
  one space. The statements are listed from the node types that have the field
  in the tree, not from the sentence, and each is run.
- A claim that a text reaches the style sheet, drawn against a control that
  differs from the case by more than the claim: a rule carried by
  `themeVariables.nodeBorder` (`#333;} [class*="c d"] * {…} .z{ `) against
  `nodeBorder: "#333"`. The figures differed because the value changed the style
  sheet, and the rule was not in it. The control has the same value without the
  part in question, or the style text of the SVG is read. The `themeCSS` and the
  `fontFamily` at the top level of the settings carry a selector; no value of
  `themeVariables` did in the drawings that were made.
- A kept text drawn against a control that is the kept text itself. For the
  mindmap `:::cls   %% x`, `:::c  %%{init: {}}%%  d`, `:::cls   ;`, and the
  block and requirement classes with a directive inside, the "collapsed" text
  was the printed text, which keeps the runs, so written and "collapsed" were
  drawn the same and showed nothing. The control is the text with the runs the
  sentence keeps collapsed (`:::cls %% x`, `:::c %%{init: {}}%% d`), and it is
  drawn to differ before the keep is written.
- A selector that cannot differ for the element it is drawn on: the mindmap icon
  is the `class` of an `<i>` that has no descendants, so `[class*="c d"] * {…}`
  colors nothing in any form. The selector for the icon is `[class*="c d"] {…}`
  with a visible declaration (`display: inline-block`, a width, a height, a
  background), and the control shows a difference in 10.9.8 and 11.7.0, the
  versions that write the icon into the attribute.
- A kept form limited to the texts that the styles of a statement reach, backed
  by the statements that the document names and by the word written plainly. A
  style gets to a text in two ways, as the `style` attribute of the element and
  as a rule of the style sheet that CSS reads, and the element has classes that
  mermaid.js gives it, besides the class that the author writes (`node`,
  `label`, and `block` of a block diagram, `cluster` and `root` of an agentflow
  diagram, `treemapNode` and `treemapSection` of a treemap). A `classDef` of one
  of them reaches every text, an agentflow flow gets a class from `:::` after
  its id, and the escape, the comment, and the second `;` of a block diagram
  name the property in the rule. The ways to reach a text, the classes of each
  element read from the rendered SVG of each version, and the places a class can
  be written are listed first, and each is drawn with each spelling that
  mermaid.js accepts.
- "10.9.8 rejects the `classDef` of a class diagram", run with two styles only.
  10.9.8 accepts a `classDef` with one style and draws it the same, and rejects
  one with two or more. A sentence about the rejection of a version is run with
  one form of each size that the grammar distinguishes.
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
- A list of the forms kept for a `;` after a directive that is not closed that
  gave "before a line that holds a statement" as the condition of
  `style A fill:red %%{wrap;`, where the result depends on how many words
  follow: with no word after the directive, or one, the text without the `;`
  draws the same; with two words, or two statements, it draws otherwise. A
  condition of a text that follows a directive is run with nothing, one word,
  two words, and two statements after it.
- A closing sentence "printed as written in any other form too" after a list
  that left out forms drawn differently, or rejected, in some of the versions
  that count: `%%{wrap foo;` touching a value in every kind of statement,
  `accTitle: t %%{wrap foo;` at the end of the text, and `classDef c fill:red;`
  with U+2028 or U+2029 in a flowchart. A form that has a version reason stood
  among the forms that have none.
- A row of the table of kept forms that gave 10.9.8 alone for
  `classDef c fill:red %%{wrap;` before `class B` in a class diagram, where the
  fixture gave no node the class: with the class given before the `classDef`
  (`cssClass "A" c`), every version that counts draws the other form
  differently.
- A sentence that says "in the versions that count" about forms that some
  versions draw alike and others differently, where the sentence says "every
  version that counts" or "some of the versions that count" as the versions in
  the rows of the table of kept forms show.
- Rows of the table of records among the rows of another table. Four rows of
  requirement field values with a long text (`text: alpha  beta …`) stood after
  the last row of the table of the diagram types whose Db holds the whitespace
  at the end of a line of a description block, a table of five columns, so that
  their texts stood under the headings of that table, and the section of the
  fields that they link to had no row of the table of records. A row goes in the
  table that its cells belong to.
- A sentence that the versions draw a value "the same with and without quotes"
  with no row that compares a value in quotes with the value without them. The
  requirement fields `text`, `id`, `type`, and `docRef` hold a row each, with a
  run inside the value, and `text` and `type` hold a row for a long text too.
- Sentences that keep a text as written because some of the versions that count
  draw its runs or its end blanks (a title, an argument of a C4 statement, a
  class member, a requirement field, a Venn label, a block label, a timeline or
  journey title, a Gantt section, an agentflow flow title) with no row of the
  table of forms kept whose first column links to the section that holds the
  sentence: the section held the sentence and a fixture, and the table held no
  row. A sentence that names the versions that count is checked against the
  first columns of that table, and against the table of records where it says
  "drawn the same".
- A sentence that keeps the label of a C4 `System_Boundary(s, "S  1")` where
  `white-space` is declared, with no fixture, and a sentence that keeps the
  title of a flowchart subgraph where the settings set `flowchart.htmlLabels` to
  false, with no record of the drawing.
- A class of a requirement diagram printed with one space where it holds a run
  (`requirement r:::c   d` and the statement of a name and its classes,
  `r:::c   d`), on a drawing of the class against a figure with no `classDef` of
  that name, where the figure draws the same. mermaid.js compares a class with
  the names of the `classDef` statements by characters, so a class `c   d` takes
  the style of `classDef "c   d"` and not that of `classDef "c d"`, and with the
  run as one space it is the other way round; 11.7.0 and later draw the two
  texts differently, and 10.9.8 rejects both. The same holds for a class of an
  element, of a `class` statement, and the name of a `classDef`: a sentence that
  names where a class is printed is made from every node type that holds
  `cssClasses` in the tree, and each is drawn with a `classDef` that differs
  from the class only in the count of spaces. A class and a `classDef` named
  with the same run, compared with both printed with one space, which is the
  form that the rules print, draw the same in 11.7.0 and later and show no
  reason.
- Two cells of the table of records, the text of a swimlane subgraph with a
  markdown title (``C["`alpha beta`"]``), written between single backticks: the
  first backtick of the text ended the code span, Prettier collapsed the runs of
  the prose after it, and both cells held the same text, so that the row said
  "draw them differently" for two texts that draw the same. A cell whose text
  holds a backtick is written between double backticks, and each cell of the
  table is compared with the text that was drawn.
- Rows of the table of forms kept for a requirement value that name an unquoted
  value, and the start and the end of a value in quotes, for a sentence that
  keeps the runs of every value of `id`, `text`, `type`, and `docRef`: a value
  in quotes whose first word is a keyword (`text: "risk  high"`) and a value in
  quotes with a tab between its words were drawn differently by 10.9.8, 11.7.0,
  and 11.17.2, and by 11.7.0 and 11.17.2, and had no row.
- Rows of the table of forms kept for the title of a flow or of a subgraph (a
  markdown string, a data block, the layout `swimlane`, a swimlane diagram) that
  say that versions draw the other form differently, where only the records of a
  long title differ and the fixture that the row cites, with a short title,
  draws the same in every version. A row names the condition that its records
  show.
- Fixtures named for a comment and a `;` after a class
  (`class-name-runs-kept-comment-after` for `class A c   d %% x` of a block
  diagram, `class-comment-after-kept-where-css-reads-class` for `:::cls   %% x`
  of a mindmap node), and the sentence that called the `%% x` a comment after
  the class. The tree has the `%% x` and the `;` inside the class text
  (`BlockLiteral` `c   d %% x`, `MindmapLiteral` `cls   %% x`), and a selector
  that holds `%% x` or `d;` styles the node in every version that counts, so
  they are characters of the class, not a comment and not the end of a
  statement.
- A test named for a comment after a class
  (`continued-semicolon-class-comment-…`) whose input is `:::c;  %% c` in a
  requirement diagram, with the expected output `:::c; %% c`: the name and the
  output read the `%% c` as a comment, and the tree has the one class `c;  %% c`
  there. `classDef "c; %% c"` styles the node of `c; %% c` and not that of
  `c;  %% c`, so the output with one space draws another figure. A case is named
  after the node types that its input has in the tree.
- A sentence that keeps a class of a requirement diagram as written, with
  fixtures for the runs inside the class and none for the whitespace at the ends
  of a string. The whitespace at the ends of an unquoted class is no part of the
  class and is dropped, and at the ends of a string it is inside the quotes, so
  the ends of a string are a case of their own: `classDef " c "` styles the node
  of `r:::" c "` and not that of `r:::"  c  "`.
- A sentence of the block and the state diagram document that says that both
  forms of `classDef k content:"a ,  b"` were drawn and every version that
  counts draws them the same, with a row of the table of records for the
  attribute selector example of the same sentence and none for the `content`
  example.
- A sentence of the class and the treemap diagram document that says where a
  string ends (an escaped quote, a closing quote after two backslashes, a string
  that is not closed, a `/*` inside a string, a quote inside a comment), with
  fixtures only for the strings that close and hold nothing else.
- The same sentence, with no fixture for a run of spaces and tabs right after
  the end of a string, where the rule for the runs between words meets the
  string rule: the formatter left that run as written.
- A sentence of the flowchart and the agentflow document that says where a
  string ends and that a run after its end is one space, for the `style`,
  `classDef`, and `linkStyle` of a flowchart and a swimlane diagram, with
  fixtures of a flowchart (a tab run only after the `style` of the flowchart)
  and none of a swimlane diagram, and with the sentence worded for every
  `style`, while the formatter left that run as written in the `style` of a
  swimlane and an agentflow diagram, which mermaid.js cuts at the `,` of the
  string.
- A sentence of the agentflow, state, and flowchart documents that says that a
  run inside a string stays as written, with fixtures of strings that hold no
  `,` and none of a style that starts inside a string after a `,`: the formatter
  read that style twice, once as a style of its own up to the first quote, so
  that the run inside the string became one space and a `:` in it got a space
  after it in the `style` of a swimlane, an agentflow, and a state diagram
  (`style A content:'a ,  b   c'   x   y` was printed
  `style A content: 'a, b c' x y`).
- A fixture of the semicolon and the comment after a string with an unclosed
  string in `classDef k`, followed by `classDef k` statements: the Db lists the
  styles of all statements of a class together, and the comparison of the Db
  reads the quotes of the later statements as closing the unclosed one.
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
- Two rows of the table of records for a `classDef` of a class diagram with a
  run after a string, whose result cell says that the SVG differs only in
  whitespace inside a CSS value in 10.9.8 too, where 10.9.8 reads the line as a
  class and a member and the SVG differs in the HTML characters of the label.
- A sentence of the compatibility and the block document that lists `url(` among
  the holders of a `,` that is printed as around any other `,` and drawn the
  same by every version that counts, with a fixture and a record for the other
  holders and none for the `url(` of a `style` of a block diagram, where 10.9.8
  and 11.7.0 put the text of the `url(` into the `style` attribute as written.
- A sentence of the class and the block document about the whitespace after a
  `:` and about a string that is not closed, with fixtures that all have a space
  after the `:`, and none where the `:` touches the string (`content:'a`):
  11.7.0 writes the style into its style sheet twice and the string that is not
  closed takes in the whitespace of the second rule.
- A sentence of the state document that keeps the whitespace around the commas
  of a `style` that has no second `:`, with fixtures of a color function and of
  a description, and none of a `,` that a string holds.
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
- A sentence that narrows the condition after the last `;` of an ishikawa line
  and of the `accTitle:` and `accDescr:` lines of a use case diagram to spaces,
  tabs, and directives, and that states the cases outside it (a no-break space,
  U+2028, U+2029) for the ishikawa line only. The use case lines had a sentence
  and test cases for U+2028 and U+2029 after the two `;`, and none for a
  no-break space after them (`accTitle: a   b style:#x  ;  ;` and a no-break
  space, which is printed `accTitle: a   b style:#x  ;;`). The table of the
  cases of that sentence had no cell for the use case lines with a no-break
  space.
- A sentence that, for a directive with no word after its name, as in
  `%%{wrap;`, the argument is the next word without the `;`, run with next lines
  that begin with a word character only. It stood in the section "A line that a
  `;` ends" and, in the same words, in the rules documents of flowchart, class,
  state, ER, requirement, block, use case, and Venn. Where the next line begins
  with a character that is no word character, as the `"` that opens a string in
  a pie, a treemap, and a treeView diagram, the argument is free text with the
  `;` and without it, and the two forms draw the same.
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
- A fixture or a record that backs a claim about one statement with an input
  that holds several of them: the input of the swimlane fixture of a string that
  is not closed holds a `style`, a `classDef`, and a `linkStyle`, and only its
  `linkStyle` is drawn differently, so the whole input shows a difference that
  its `style` and its `classDef` do not have.

- The first versions of a `calc()` as an argument of a color function, taken
  from the row `css.types.calc.color_component` of browser-compat-data (Chrome
  119, Firefox 128, Safari 16.4). The row is a `calc()` in a component of a
  relative color, and a note of `css.types.calc` gives Firefox 59 for a `calc()`
  in `rgb()`, so the numbers are false for `rgb(calc(1 + 2), 2, 3)`. A row of
  that file is read for its scope, its `spec_url`, and its tags, and a version
  is stated for the scope that the row has.
- The first versions of a relative color taken as the versions of its full
  support. The rows `rgb.relative_syntax` and `hsl.relative_syntax` have full
  support from Chrome 122 and 125 and from Safari 18, and an earlier entry with
  `partial_implementation` (Chrome 119, Safari 16.4) that reads the form and
  computes the channels wrongly. A sentence that gives the first version of a
  form reads every entry of its row, and names the partial one.
- Two kinds of color function that no browser or some browser reads, given as
  all there is, where the printer also answers as for the second kind for a
  function with another function or a comment inside, or one that starts with
  `from` and whitespace, such as `rgb(foo(1), 2, 3)`, which no browser reads.
  The sentence names the third group.
- A relative color described as any function with `from` inside. The printer
  answers for `from` followed by whitespace at the start of the arguments
  (`rgb(from foo r g b)`); `rgb(from)` is no color to it.
- "The printer touches only a function that every browser reads", given with a
  definition by digits and at most one dot that takes in `rgb(5.,2,3)` (no
  browser reads it), `rgb(1.5,2,3)` (browsers read it from Chrome 66, Firefox
  52, and Safari 12.1), and `rgba(1,2,3,50%)` (the current browsers read it; no
  first version is recorded). The definition and the answer about the color
  (`answerAboutColor`) are two readings of one text; where they differ, the
  sentence names every difference, not two of three.
- A test row `RGB(1,2,3)` asserted as a color candidate: the pattern of
  mermaid.js takes the name of a function in lower case only, so the candidate
  of that text is the word `RGB`.
- "... and so is the `title` of a sequence diagram, a state diagram, and a user
  journey", where a state diagram has no `title` line. The parser reads
  `title a  style:#x;  b` as the state definitions `title`, `a`, and
  `style:#x;  b`, so the fixture of the sentence showed the gap between the
  states of a line that holds an ignored `;` and the runs after it in a
  description, not the text of a title before a `#`. A sentence that names a
  construct of a diagram type is backed by a fixture whose tree holds a
  statement of that kind; a fixture that shows something else is cited by the
  sentence that states what it shows (here, the text of a description keeps its
  runs after a `;` that the line rule ignores).
- "In these texts the run before two such `;` is printed as one space", of the
  text of a block, a box, a title, and a flow. The first version named no text
  that stays, and the fix added the two that the review had run: a text that a
  declared `white-space` reaches, and the title of a flow in a diagram that
  draws lanes. A text with a `<`, a run of tabs alone in a text that wraps, a
  markdown title, and the title of a flow with a data block stay there too. "A
  title with either is printed with one space", of a `%%` inside the quotes of
  an xychart title and a directive beside them, was wrong in the same way where
  the settings declare `white-space`. A sentence that says that one mark is no
  reason to keep a text says only that, and says that what the section and the
  document of the diagram type keep for another reason stays; it does not list
  the other reasons as if they were all of them. Such a sentence is run once
  with each reason of the section.
- A statement of what every diagram type prints for a directive at the start of
  a text, made from runs of some types: the title, `accTitle:`, and `accDescr:`
  lines of the Langium types, C4 titles, flowchart `style` values, and the
  `style` and `classDef` values of a state diagram still printed the directive
  touching the text.
- A table row that gives one printed form for statements of several diagram
  types, one of which is printed otherwise: the `accDescr:` line of a flowchart
  and an agentflow diagram stood in the row whose directive stays touching,
  while both print a space after it.
- The rule for `title` in any letter case had no sequence diagram with a
  mixed-case id. In a requirement diagram, the examples of an opening brace
  touching `title` covered names alone, leaving out the last class in
  `element e:::abc, TITLE{`. The example of a mark touching a left name covered
  `title- satisfies -> b` alone, leaving out `title<- copies - a`.
- In a requirement diagram the examples of `class` with `title` missed a first
  line break that disappears and a later one that keeps `title` off the line of
  the keyword.
- The rule for `title` in any letter case had no sequence diagram with a
  mixed-case id. In a requirement diagram, the examples of an opening brace
  touching `title` covered names alone, leaving out the last class in
  `element e:::abc, TITLE{`. The example of a mark touching a left name covered
  `title- satisfies -> b` alone, leaving out `title<- copies - a`.
- The examples of block headers on the line of `title:` in a sequence diagram
  covered only the innermost header. They missed `style` in an outer header and
  in a message before a block or section. They also missed the whitespace an
  unclosed directive takes, including a line feed or U+2029. In a requirement
  diagram the examples of `class` missed a first break that disappears and a
  later one that keeps `title` off the keyword's line.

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
- Quotes of added rows that keep the backticks of the sentence (`;` in the
  quote), in 90 English and 88 Japanese rows of one destination, and Japanese
  quotes without the space of a line break in 87 of its rows: the check that
  found the quotes in the documents removed all whitespace and backticks first.
  A check of a quote strips only the backticks and links, collapses each run of
  whitespace to one space, and compares the rest exactly.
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
