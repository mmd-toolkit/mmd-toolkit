---
name: prettier-plugin-docs
description: >-
  Write and review the documents of prettier-plugin-mmd: its rules documents
  (docs/<diagram>.md, docs/compatibility.md, docs/printed-form.md) and its
  README. It covers the form of each document, what makes a reason for a printed
  form, what a sentence of those documents states, how a sentence is backed by
  runs and fixtures, what a review of such a change checks, and the list of
  forms to fix by the rule. Use when a document of the formatter is written,
  changed, or reviewed, together with the prettier-plugin skill.
---

# Writing the documents of the formatter (prettier-plugin-docs)

These hold for this work too:

- sections 3, 5, and 6 of the skill
  [prettier-plugin](../prettier-plugin/SKILL.md) (deciding the formatting,
  changing a rule, and the tests);
- the document that decides the printed forms,
  [How the printed form is decided](../../../packages/prettier-plugin-mmd/docs/printed-form.md);
- the section [Documents](../conventions/SKILL.md#documents) of the skill
  `conventions`.

Read them first. A review also follows the skill [review](../review/SKILL.md).

Some rules of sections 2 to 6 end with a wrong form that was written before,
after "Wrong:", so that a writer and a reviewer recognize it. These and the
other wrong forms, each with what is wrong with it, are listed in
[references/wrong-forms.md](references/wrong-forms.md), in one section for each
of sections 2 to 6, and each of sections 2 to 6 links to its own. Before writing
a sentence, a row of the list, or a review, search that file for the words, the
marks, and the diagram types that the text is about.

Each time a wrong form of this work is found, by a review, a check, or a reader,
the change that corrects it adds the form to that file, in the section that
corresponds to the rule it breaks: the form and what is wrong with it, as facts,
with no pull request, round of review, or date. The facts are taken from the
sentences that hold the form, opened in the documents, not from the summary of a
review or the heading of a section. Where no rule of this skill would have
caught it, the same change adds the rule to the section it belongs to, or
corrects the rule that let it through.

## 1. The documents and their form

- `docs/<diagram>.md` and `.ja.md`: one `###` heading per rule (the heading in
  lower case, with spaces replaced by `-`, is the name of the fixture folder),
  an explanation of the rule (how mermaid.js reads the text, and therefore what
  is done), and examples. An example is a line that links to a fixture file, and
  an `mmd` code block with its content; `tests/docs.test.ts` checks that they
  match. An example that needs whitespace at the end of a line is not shown,
  since a code block does not keep it; point to the folder instead (a rule
  without examples goes on the list in `docs.test.ts`).
- Example blocks copied by hand drift from the fixtures. Make the document from
  a draft (the headings, the prose, and marks where examples go) by inserting
  the content of the fixtures, then run `npx prettier --write`.
- Before making a document again from its draft, check that the draft is current
  (that the document has not been edited directly).
- `docs/compatibility.md` and `.ja.md`: where the plugin differs from
  mermaid.js, and where formatting keeps text as written, with the reasons.
- `README.md` and `.ja.md`: the supported diagram types, the guarantees and
  limitations. The root README links to the heading
  `Guarantees and limitations`; when changing it, change the link in the root
  README too.
- After writing, run `pnpm run format:check`, `pnpm run lint:docs`,
  `pnpm run lint:md`, and `pnpm run lint:chars`.

## 2. What makes a reason

The wrong forms of this section are listed in
[references/wrong-forms.md, section 1](references/wrong-forms.md#1-what-makes-a-reason).

- A reason names the rule of the printed-form document that decides the form
  (rule 1, 2, or 3) and the facts that rule needs: what Prettier prints, what
  the other diagram types print with a reason of their own, or the count of the
  examples in the documentation of the pinned mermaid.js. Each "so" of the
  sentence follows from what stands before it. Wrong: "a field is read without
  the whitespace at its ends, so the comma touches the fields" (trimming makes
  every spacing draw the same; it picks no form).
- The examples are counted as
  [The examples that decide the whitespace before a colon](../../../packages/prettier-plugin-mmd/docs/compatibility.md#the-examples-that-decide-the-whitespace-before-a-colon)
  counts them: the frontmatter of a block, the comment lines, and the directive
  lines are left out. They decide a spelling, and the whitespace before a colon
  of the kind that
  [Which kind a colon is](../../../packages/prettier-plugin-mmd/docs/printed-form.md#which-kind-a-colon-is)
  names; other whitespace is not left out because the examples write a text
  without it
  ([What decides a form](../../../packages/prettier-plugin-mmd/docs/printed-form.md#what-decides-a-form)).
  Wrong: a C4 `$key = "value"` changed to `$key="value"` because the examples
  write it tight.
- Where no rule gives a form, a reason that the printed form reads better stands
  where
  [section 4 of the printed-form document](../../../packages/prettier-plugin-mmd/docs/printed-form.md#4-where-none-of-these-rules-gives-a-form)
  says, and only there. That no rule gives the form is stated only after the
  rules document of the same diagram type was searched for the same mechanism,
  then the other diagram types. Check it with two or three readers on different
  models who are not told which form is printed. Where readers differ, or pick
  the other form, no reason is written for the printed form, and the form is
  decided as that section says. The point agrees with how mermaid.js reads the
  text: a point that the other form looks like something that mermaid.js does
  not read it as can stand, and a point that states a reading that mermaid.js
  does not have fails. Wrong: "`class A, c` is read as a list of two nodes and
  no class", given as what mermaid.js reads (it gives `A` the class `c` in both
  forms).
- The Db is the check, not a reason. A form is kept as written because of what
  mermaid.js draws (the SVG, link targets, the functions a click calls and their
  arguments, tooltips, accessibility texts) or because a version that counts
  rejects the other form. A difference of the Db alone is no reason. Wrong: "the
  Db of 12.3.0 holds it", given as the reason to keep an agentflow `end;;`.
- An SVG that differs only in what item 4 of AGENTS.md leaves out of the
  comparison is drawn the same: generated ids, the whitespace that the drawing
  ignores, and CSS that is read the same. CSS is read the same where the browser
  computes the same style from both texts, although the SVG holds each text as
  written: the case of the hexadecimal digits of a color, the order of
  declarations that set no property in common, two spellings of one value
  (`#FFFFFF` and `#FFF`, `002px` and `2px`), and a declaration that both texts
  make invalid, which both drawings leave out. A shorthand sets the properties
  it stands for, so `border` and `border-color` have a property in common and
  their order is compared. An SVG whose elements stand in another order is drawn
  differently: the reading order and what stands on top change.
- An accessibility text differs only where what reaches a reader differs: the
  accessible name and description that the browser computes for the figure and
  for each of its elements, and the text of the `<title>`, which the browser
  shows as a tooltip. A description computed from the `<desc>` of the SVG drops
  the whitespace at its ends and collapses its runs; a name computed from the
  `<title>` or from the `aria-label` of an element collapses its runs and keeps
  one space at each end that has whitespace. Both forms are drawn in every
  version that counts and read from Chromium's accessibility tree. Wrong:
  "leaving out the spaces at the end of a line of an `accDescr` block draws
  another description", where both forms give the computed description `x y`.
- "Every version that counts" holds only where each version that counts for the
  diagram type rejects the other form or draws it differently. A version that
  rejects the written form, or both forms, does not need the kept form, so the
  sentence claims only some of the versions that count and points to a row of
  the table of forms kept for versions that count. Wrong: "every version that
  counts" for an info hidden YAML closer that 10.9.8 does not read.
- A sentence that gives a reason for keeping a form where the formatter would
  print another one names no version and points to the row of the table of forms
  kept for versions that count, or to the record of the drawing, so that the
  versions are written in one place; it says in its own words whether every
  version that counts or only some of them is meant. The row names every version
  that counts and needs the kept form, also where every version that counts
  needs it. The record names every version that the text was drawn in, also
  where the claim holds for every version that counts. A claim without the names
  cannot be checked again when a version begins or stops to count. Wrong: a row
  taken out because its sentence claims every version that counts; a table cell
  that says "some of the versions that count" in place of the names; a sentence
  that names the versions in its own text where a row or a record holds them.
- Where the formatter would print no other form there (no rule of the
  printed-form document and no section of the compatibility document gives one),
  a sentence that gives a reason has no row, names no version, and says neither
  every nor some: it says what the pinned version does with the other form,
  after both forms were drawn in it. Where one of them gives another form, as
  the one space of a run of spaces, the sentence says every or some and points
  to the row or the record. Wrong: "mermaid.js draws a long node text with a run
  otherwise than with one space" in a mindmap, where only some of the versions
  that count do.
- The unit of one level of indentation (`useTabs` and `tabWidth`) is no rule: a
  sentence states it as the setting that the formatter follows, not as a form
  that rule 1 gives. Wrong: "the configured indentation of rule 1".
- A reason is stated once in a section. A sentence that names a rule for a form
  is not added where a sentence of the same section already gives that rule for
  the same form. Wrong: a rule 1 sentence for the indentation of a requirement
  body added next to the paragraph that already gave it.
- A version that rejects both forms, or only the written form, shows no
  difference; a text that draws in neither form gives no reason.
- A fact about a version outside the versions that count for the diagram type is
  no reason. A form kept for such a version is kept for nothing. Wrong: a
  gitGraph `"commit-x"` kept for a version that no longer counts.
- "Draws the same in every version that counts" holds with the layout that the
  text selects, and where it selects none, with the default layout of each
  version for the diagram type (for a flowchart, ELK in 12.x and dagre before).
  A layout that only a page sets does not count
  ([What decides a form](../../../packages/prettier-plugin-mmd/docs/printed-form.md#what-decides-a-form)).
  Wrong: a text that sets `layout: dagre` judged on the default layout of 12.x.
- At the end of a line, rule 1 covers spaces and tabs. A reason says "spaces and
  tabs", not "whitespace". Rule 1 gives a form for another character only where
  every language that has that mark or place (JavaScript, CSS, HTML, YAML,
  Markdown) prints it alike, which is run for that exact place. Wrong: a rule 1
  reason for a no-break space at the end of a comment.
- Rule 2 takes the form of another diagram type only from a precedent that
  [section 2 of the printed-form document](../../../packages/prettier-plugin-mmd/docs/printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
  counts. Each precedent is opened and run, and the sentence cites it only for
  what its section prints. Wrong: a precedent that is itself a row of the list
  of section 6.
- Where the formatter would print another form, the form that a reason compares
  with is exactly that form, as the rules and the sections of the compatibility
  document print it from the kept form, and a run shows that a version that
  counts rejects it or draws it differently. A form that moves a comment, a
  directive, or a `;` past another unit, joins or hides one, or is normalized
  only in part is no comparison. Wrong: `rgb( 1 ,2,3 )` compared with
  `rgb(1,2,3 )` instead of `rgb(1, 2, 3)`.
- Where rules 1 to 3 give no form for a whitespace character that is no space or
  tab (a no-break space, U+3000, a byte order mark), the other form is the one
  that they print where the character is read as a space and, for U+2028 and
  U+2029, also the one that they print where it is read as a line break. Each
  character is compared alone, at one place. The character stays for a reason
  only where, for each of these forms, a version that counts rejects it or draws
  it differently: it is then a part of what is drawn, and the document says how
  the drawing changes. Where every version that counts draws one of them the
  same, the document states the printed form alone, and the list holds the form.
  Wrong: `state a b`, U+2028, and `{` kept because mermaid.js rejects a space
  there, where a line break is drawn the same.
- "A text that the tree holds whole", "as written", "the written text", and "the
  chosen form" are no reason. Where the tree holds a text whole, the reason is a
  fact about what the text is or what mermaid.js draws.
- Who decided a form is no reason, and a document never names a person as the
  cause ("the user chose", "the author's form"). Where a form corrects a rule,
  the sentence gives the content of the reason.
- A form is kept for the versions that count only where a rule would print
  another form there. A reason of the printer's structure ("it would leave an
  empty line") is no version reason. Wrong: a table row for `autonumber 5%% c`,
  which rule 2 already prints touching.
- A spelling that draws something else stays as written, and the document says
  how the drawing changes: `fn ()` stays, since a click on it runs
  `window["fn "]`.

## 3. What a sentence states

The wrong forms of this section are listed in
[references/wrong-forms.md, section 2](references/wrong-forms.md#2-what-a-sentence-states).

- A sentence states what the formatter prints and why, and is true whenever it
  is read (the section [Documents](../conventions/SKILL.md#documents) of the
  skill `conventions`). What prints is the formatter, not a released version of
  it: a sentence about a release is false once the next one prints otherwise.
  Wrong: "the released version keeps it as written".
- A rules document states the printed form and its reason, and does not say of a
  form that has no reason that it has none: no sentence that no rule gives the
  form, no sentence that a rule gives another form that the formatter does not
  print, and no word of how long a form is printed so. The one exception is
  `docs/printed-form.md`, which says beside a form that it decides that the
  formatter does not print it yet (the skill `conventions`).
  - A form that no rule gives, and that no reason of readability backs as
    section 4 of the printed-form document says, is written as the form that is
    printed. How such a form is decided is said once, in that section 4. Wrong:
    "no rule gives the form, so the form that the released version prints stays
    until it is decided".
  - A form that a rule gives and the formatter does not print is written as the
    form that is printed, with no reason. The form that the rule gives is held
    by a row of the list (section 6). A change that takes a sentence stating it
    out of a rules document checks that the row is there, and adds the row in
    the same change where it is not. A change that makes the formatter print it
    writes it, with the rule as its reason, into the rules document, and takes
    its row out of the list. Wrong: "is printed as written, though rule 1 gives
    the form without the spaces at the end of the line".
- A sentence names no arrangement of the work: no list outside the repository,
  no row or section names of that list, no pull request numbers, no "propose to
  the user". Wrong: "the list of undecided forms (D35)".
- A conditional reason names the cases that it does not cover, in a table or a
  list, and each named case has a reason of its own or is a form that no rule
  gives. The sentence is checked on every member of its table, not on one.
  Wrong: a reason for directives at the start of a text that left 37 of 150
  cells unnamed.
- A sentence states only what its own table shows for the places and the diagram
  types it holds; types that print the same gap differently are named group by
  group. A word that groups kinds of one type ("value", "accessibility
  statement", "style") names the kinds, and each kind is run on one line and
  across lines, with a fixture. Wrong: "a directive that anything but spaces,
  tabs, and directives follows belongs to the text", which is not so in every
  type; "a run inside the text of an accessibility statement is printed as one
  space", where an `accTitle` keeps it.
- A sentence that says the whitespace inside a text stays, is kept, or is
  printed as written names the runs of spaces and tabs that are printed as one
  space, for every text of the kinds that
  [Runs of whitespace in a text that are drawn the same](../../../packages/prettier-plugin-mmd/docs/compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)
  lists. When that list changes, or a rules document is written, every rules
  document, English and Japanese, is searched for such sentences with each kind
  named in the list, and each one is run on a text with a run of spaces, with a
  line break and without one. Wrong: "Formatting leaves the whitespace inside
  quadrant labels and titles as written", "Strings keep their authored line
  breaks and whitespace" (a string without a line break loses its runs), "Keep
  the interior of each flow as written" for a Wardley map, "The whitespace
  inside the text stays as written" for a title.
- A reason stands right after the sentence it explains, not between a rule and
  its own reason. The section that a table row of
  [Forms kept for versions of mermaid.js that count](../../../packages/prettier-plugin-mmd/docs/compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)
  links to holds both the sentence that keeps the form and its reason.
- A row of that table: the diagram label is the name that the document test
  uses; a `|` inside a cell has a backslash before it; a Japanese row translates
  every cell and links `./<type>.ja.md#…`; the cell of the versions names them,
  all of them where every version that counts needs the form, and then says
  "every version that counts" before the names, which `tests/docs.test.ts`
  checks for a missing version of each diagram type of the row; the words never
  stand in place of the names, and "some of the versions that count" is not
  written there. A row lists only diagram types for which the same versions
  count: one that lists others is split, and the test checks each name against
  every diagram type of the row. The rows of every diagram type were drawn in
  the diagram types that the section lists, and the test fails when a diagram
  type is added to the table of counted versions.
- A fixture citation stays right after the sentence that it backs, also where a
  Japanese sentence is split for the line rule: it follows the claim, not the
  "see" sentence after it.
- A sentence that starts with a link to a rule writes `[Rule 2](…)`, with a
  capital.
- A grammar symbol or a comment mark in prose stands in a code span, since
  Prettier turns a pair of asterisks in prose into emphasis. Wrong: "/* through
  the first */" printed as `_/ … /_`.
- An example is written as the formatter prints it, and a Db value that a
  document states is run through mermaid.js. `#word;` is not used in an example
  unless entities are the point, since mermaid.js reads it as an entity. Wrong:
  `S["style:#x;y"]` (flowchart) documented as the label `style:#x;y`; the line
  rule drops the `;` of a line that holds `style` and `:#`, and the label is
  `style:#xy`. The input that a sentence writes out is the input of the fixture
  that it cites, or the form that the formatter prints for it, and every version
  that counts accepts it. Wrong: a sequence `Note over A,`, a line break, and
  `%%{init: {}}%%`, which every version rejects, where the fixture holds
  `Note over A, %%{init: {}}%%`.
- A sentence that says that the place of a text in the diagram is not asked
  names the text that the test leaves out (the comments and the directives for a
  word of a statement), and has a fixture for each of them. Wrong: "where
  `style` stands is not asked" for a test that does not look in a comment, where
  `%% style A fill:red` and a label with a `\` print the runs collapsed.
- An example in a document or a changeset holds what the sentence names for it,
  and the file is read after writing for the characters of the example: an
  escape typed into a tool parameter is decoded before it is written. Wrong:
  `as in "themeCSS": "* { white-space: pre }"` for a condition about a `\`,
  where the example was written as `white\u002dspace` and the parameter turned
  it into a hyphen.
- A sentence about text that CSS reads names a mark as CSS reads it: the
  character after a backslash is part of a name or a value, and the text of a
  comment is no declaration, so neither holds a mark; one whitespace after a
  backslash and one to six hexadecimal digits is part of that escape, so it is
  no gap. Wrong: "the first `:` of a style" as the colon of a key, where
  `--c\:d:red` has an escaped colon first; the printer put a space after it
  (`--c\: d:red`), which cuts the custom property and draws another figure.
  Wrong: the same sentence where `/*a:b*/fill:red` has a colon in a comment
  first. Wrong: the whitespace after `fil\6c` taken for a gap before the colon
  and dropped, which draws another figure in 11.7.0.
- A condition on text that mermaid.js reads names the text it reads, not the
  parts that the formatter splits it into. Wrong: "a name that ends with
  `stroke` and a value of spaces and tabs only" for a blank `stroke:` of a
  `linkStyle`, where mermaid.js looks for the first `stroke:` in the joined text
  of the styles of a link, so `x\:stroke: ` and `x: stroke: ` draw no colour of
  the arrowheads either, though the text before the first `:` of either does not
  end with `stroke`.

## 4. How a sentence is backed

The wrong forms of this section are listed in
[references/wrong-forms.md, section 3](references/wrong-forms.md#3-how-a-sentence-is-backed).

- Every case that a sentence distinguishes, and every other rule that meets it
  at the place it names, has a fixture (AGENTS.md, Principles). A fixture of a
  rule that meets the sentence is needed also where that rule does not change
  the result. A claim that a case cannot be written is made only after the
  trigger was tried in the other units of the line and the value in the other
  statements.
- The case table of a sentence is written before the fix, with one input per
  case on one diagram type of each class that the sentence splits, one input per
  diagram type for membership, and one input per other rule that meets it. The
  second formatting is run; a form that the second formatting changes is a
  defect to report, never a rule to document. Every new sentence of a fix is run
  on its inputs before it is written.
- For each clause added or changed, run: each line kind that it names and one
  that it does not name with the same gap; the line last in the text and with a
  statement after it; one space, a run of spaces, a tab, a no-break space,
  U+2028, and U+2029; a directive that holds a line break and one that holds a
  `;`; two directives, and a comment touching the directive. For a clause that
  decides on a line of the written text, also the statements it names joined by
  `;` on one line, in both orders, which formatting prints on lines of their
  own, with the second formatting.
- A condition that keeps a form "because the other form cannot hold it" is
  backed by running the other form, with the neighbours inside the condition
  that should not differ and those outside it that do, each checked alone.
  Wrong: `accDescr { a }` kept for a no-break space inside, where `accDescr: a`
  is read the same in 26 types.
- A layout that carries structure (indentation, columns, prefixes) is kept as
  written only after the form that normalizes it to the structure that
  mermaid.js reads was run and compared. Wrong: a treeView `    ├─ b` above
  `  └─ c` kept, where mermaid.js reads `b` and `c` as siblings.
- A claim of a first version ("from 11.13.0") is checked by reading the grammar
  at the tags before the named version and at each boundary.
- A sentence that states a fact of every version that counts points to a record
  that names each of them: a row of the table of kept forms, or a record of the
  drawing in `docs/compatibility.md`. A drawing result that no document names is
  no record.
- A list of texts or places that a sentence gives one reason for has, for each
  member, a record and a fixture, and no record of a member says otherwise: a
  member that some version that counts draws differently is taken out of the
  list. Wrong: a list of the texts that are drawn without their runs that named
  the title of a subgraph of a flowchart, a member of a class diagram, and a
  field of a requirement diagram, whose records say that some of the versions
  that count draw a long text differently.
- A sentence that says both forms are drawn the same "wherever a version that
  counts accepts them" is written after a run of the accepted forms: each
  version is run over every context of the mark that the sentence names (a
  string, a comment, `url(`, a parenthesis, a bracket, a brace, after a string,
  between declarations), and each accepted form is drawn. A version that has no
  such statement reads the line as another statement and accepts texts that the
  others reject: 10.9.8 reads the `classDef` of a class diagram as a class and a
  member, and accepts a text with one `:` such as `fill:rgb(1 ,  2,3)`, where it
  rejects every text with a second `:`. Wrong: a `classDef` of a class diagram
  said to draw both forms of the whitespace around a `,` that no string holds
  the same, with records of the texts that 10.9.8 rejects only.
- "Drawn the same" is backed by drawing both forms in each version, with the
  layout that the point above names, with fixed ids, and comparing the SVG with
  only what item 4 of AGENTS.md leaves out and the text runs that a kind of
  exception names normalized. Equal pixels prove nothing alone. Wrong:
  `subgraph  S` with `click S href`, where the pixels were equal and the cluster
  lost its `clickable` class. A pixel count and an SVG verdict that disagree are
  resolved before either is written. A helper that builds the Db from the tree
  follows the printer, and shows nothing of the drawing.
- The runs that a comparison normalizes are those of the text that the kind of
  exception names, and no other. A value that CSS can read whole (the `class`
  attribute of an element, which a selector such as `[class*="c d"]` compares
  character by character) is compared as it is, and a form that changes it is
  drawn with a rule that reads it, which the text writes (`themeCSS`), in each
  version. Wrong: a class name `c   d` printed `c d` because the comparison
  collapsed the runs in the `class` attribute before it compared the SVG.
- A result cell of a record that says where the SVG differs holds in each
  version of its row. A version that reads the text as another statement draws
  the difference elsewhere. Wrong: the rows of `classDef k content:"a ,  b"`
  followed by a run of spaces or a tab, which say that the SVG differs only in
  whitespace inside a CSS value in all five versions, where 10.9.8 reads the
  line as a class and a member and the difference stands in the HTML characters
  of the label.
- A record of a `classDef` is drawn with a control: the same text with
  `fill:red` and with `fill:blue`, drawn in each version of the row. The control
  is read from the pixels, not from the SVG, since some diagram types write the
  value of a `classDef` that no node uses into the style sheet of their SVG. A
  control that draws the same pixels shows that the class is not on the node,
  and the row shows nothing of the `classDef`. A control that draws other pixels
  does not show the class in one case: 10.9.8 reads `classDef k fill:red` of a
  class diagram as a class with a member, so its pixels differ with no class on
  the node. The control is a step of drawing the record; the table has no column
  for it. Wrong: a row of the `classDef` of a class diagram whose control draws
  the same pixels.
- The tool that draws gives each call of `initialize()` a copy of its options
  (`structuredClone`): 10.9.8 writes `themeVariables` into the object that it is
  given, and a theme that the text sets then has no effect. A "same" between two
  configurations is written only after the same tool drew a pair that must
  differ and showed the difference. A text that mermaid.js completes before it
  reaches the drawing is written without that completion: a `classDef` gets
  `!important` after its last declaration, and one written by hand makes the
  value invalid. Wrong: two theme directives reported as drawn the same in
  10.9.8; a selector after the `}` of a `classDef` reported as having no effect,
  where the control's own `!important` had made the rule invalid (the rule acts
  in 11.7.0).
- The printed side of a drawing pair comes from running the formatter on the
  written input, never from typing it by analogy.
- A cell of the table of records holds the text that was drawn, byte for byte. A
  text that holds a backtick is written between double backticks, since the
  first backtick inside single ones ends the code span and Prettier collapses
  the runs of the prose after it; after formatting, each cell is compared with
  the text that was drawn. Wrong: ``C["`alpha beta`"]`` written between single
  backticks, which made both cells of a row the same text.
- A claim that a whitespace character draws like a space covers only what was
  drawn: short and long words on each side, and one and two events after it. A
  style is drawn on a node that uses it.
- A claim that a statement (a `style`, a `classDef`, a `linkStyle`) or a setting
  keeps no run of a text has a control: the same statement written plainly
  (`white-space`), drawn beside it, changes the runs between the words of a text
  of the same kind. Without it, a drawing that is the same may come from a
  statement that mermaid.js ignores. The kind is not an accessibility text (an
  `accDescr` or an `accTitle`): the browser computes its description with the
  runs collapsed whatever CSS the figure has, so it shows nothing about a style.
- The unit of a condition that keeps a form is decided before its first
  sentence, from what each text is reached by (the text, the statement that
  reaches it, the value in the statement, how the statement gets to the text: in
  the `style` attribute of the element or as a rule of the style sheet that CSS
  reads, the classes that mermaid.js gives to the element, and each place where
  a class is written), and every case is listed from that unit. A unit that is
  widened by each input found is a sign that it was not decided.
- A name that the renderer compares (a section name, a journey actor, a kanban
  group id, a class name) is drawn with a colliding pair (`section A` and
  `section  A`); such a name keeps its whitespace. The pair is two names that
  differ only in the count of spaces, one on each side of the comparison, as a
  class `c   d` against `classDef "c d"` and a `classDef "c   d"` against a
  class `c d`; the same name written with its run in every place, against the
  same name with one space in every place, is no pair, since the rules print
  every place alike.
- For a value that formatting changes, list the Db fields that hold it, follow
  each into every renderer that reads it (each shape, each statement order), and
  open the renderer function before naming its drawing.
- A rule is judged on the line as printed and in the form that mermaid.js reads
  it: with directives removed, a directive inside a keyword, a directive over a
  line feed, the line rule on the printed line, and the second formatting.
- When a change moves text over a line feed or removes a directive or a quote
  next to a word, the whole-line rules of the lexer (the `direction` rules,
  state `<<fork>>`) are tried with each trigger word in every diagram type whose
  lexer has them.
- A rule that trims the end of a text is tried with "text, blanks, directive,
  blanks" and "text, directive". A decision that reads a text before a later
  step rewrites it lists every later step (collapsing runs, trimming, removing a
  `;`) with each trigger.
- A case with an unclosed `%%{` writes out the span that the directive takes, as
  the specification defines it, before the rule form or a pair for the readers
  is written.
- A case that names a `%%` after a unit as a comment is parsed first, and is
  named for the node types that the tree holds for its input: where the tree
  holds the `%%` and the text after it in a text, the case is named and written
  for a text, not for a comment. Wrong: `:::c;  %% c` in a requirement diagram
  named a class followed by a comment, where the tree holds the class
  `c;  %% c`.
- A claim about what Prettier prints, and a claim about what a released version
  printed, is backed by running it; a sentence copied from earlier text is no
  evidence.
- A sentence stated for every diagram type is checked by inserting each line
  that it names into a test of the rule in every type. Wrong: "the next line is
  a statement of its own" carried to every type, where flowchart, requirement,
  and xychart keep it in the same statement.
- A claim that no document states something is made after reading the section
  where it would stand and searching every defining document.
- A sentence that names a construct of a diagram type (the `title` of a diagram,
  the text of a line that opens a block) is checked on the tree: the parser
  reads the input of each fixture that the sentence cites, and the statement
  that holds the text is of the kind that the sentence names. A fixture whose
  input only looks like the construct backs nothing. Wrong: "the `title` of a
  sequence diagram, a state diagram, and a user journey", where a state diagram
  has no `title` line.

## 5. Reviewing a change of these documents

These checks come with those of the skill [review](../review/SKILL.md). The
wrong forms of this section are listed in
[references/wrong-forms.md, section 4](references/wrong-forms.md#4-reviewing-a-change-of-these-documents).

- When a finding names a phrase as no reason, every rules document, English and
  Japanese, is searched for the phrase and its variants in the same report, with
  the lines of each paragraph joined first, since a search of each line misses a
  phrase that a line break splits. The search for a person given as a reason
  uses: user, chose, choice, decided, author, writer, written text, chosen
  form, ユーザー, 選んだ, 選択, 作者, 書き手, 書かれた文, 書いた形.
- Each added reason is read with the lines around it: it stands after the
  sentence that it explains, the linked section holds both, every cell of an
  added Japanese row is translated, and every fact of every counted version has
  a run behind it.
- Every precedent of a rule 2 reason is opened and run; a precedent that section
  2 of the printed-form document does not count is a finding.
- Where the formatter would print another form, the other form of a reason is
  compared with that form, run in every counted version of the type; a partly
  normalized or moved form is a finding.
- A reason that claims the form is forced is checked against the other documents
  of the printer and against the closest sibling printer run on the same input
  (mindmap and kanban, flowchart and block).
- The added lines are scanned for an opening `[` that nothing closes; Prettier
  and the Markdown lint pass it.
- Each member of a list of texts or places that a sentence gives one reason for
  is compared with its records and its fixtures; a member whose record says
  otherwise, or that has no record or no fixture, is a finding.

## 6. The list of forms to fix by the rule

The list `packages/prettier-plugin-mmd/claude-abandoned-format-decisions.md` and
its Japanese pair hold the printed forms that have no reason and for which a
rule gives another form, and its opening paragraphs say what a row holds. A
change that makes the formatter print the form that the rule gives, or that
writes a reason for the printed form, takes the rows of the form out of the list
in the same change; a change that finds such a form and does not make the
formatter print what the rule gives adds a row; a change that rewrites a
sentence that a row of the list quotes changes the quote of that row in the same
change. A form that has no reason and that no rule gives is not put in the list:
it is decided as
[section 4 of the printed-form document](../../../packages/prettier-plugin-mmd/docs/printed-form.md#4-where-none-of-these-rules-gives-a-form)
says. The wrong forms of this section are listed in
[references/wrong-forms.md, section 5](references/wrong-forms.md#5-the-list-of-forms-to-fix-by-the-rule).

- A row is taken out as it stands in the list, quote and input alike. A row is
  taken out whole only where every input that it holds has a reason or is
  printed as the rule gives it; otherwise it stays, and the inputs that have a
  reason or are printed as the rule gives them are taken out of it. Wrong: a
  removal that left out five of the twelve inputs of a row, so that the row no
  longer matched and stayed in the list.
- The input cell of a row is never trimmed: its whitespace at either end, and
  its final line break, are part of the form. Wrong: `A->>B:`, a tab, a space,
  and a line feed written as `A->>B:`.
- A quote is made of the visible text of the sentence in the document of the
  same change: link syntax and backticks are left out, and each run of
  whitespace, a line break too, is one space. A cell that holds several quotes
  is split, and each quote is checked. Wrong: a quote with `[rule 2](…)` inside.
- The diagram cell holds the names of the diagram types as the list spells them,
  in lower case, separated by commas and sorted; what part of the diagram the
  row concerns goes into the quote or the input, not into that cell. Wrong:
  `Gantt, journey, timeline (title)`.
- A Japanese row links to the heading of the Japanese document. Wrong:
  `requirement.ja.md#directives`, which the document check rejects since the
  Japanese heading is `ディレクティブ`.
- The English and the Japanese rows are compared pair by pair: the same diagram
  cell, the same input, the same kind of quote.
- A row is added only after the forms were drawn, and one of the other forms
  that the rules give is accepted and drawn the same by every version that
  accepts the written form.
- Before a row is added, the whole list is searched for its input and for rows
  that quote the same sentence. Wrong: a second row with the quote and the input
  of another.
- A row counts as covered by another row only where that row holds the same form
  (the same quoted sentence, or a sentence that states the same choice), not
  where it holds the same input.
- A form that seems missing is searched for by its written form before it is
  added, and the place where it already stands is named.
- A row whose reason rests on rule 2 is taken out only where section 2 of the
  printed-form document counts every precedent of that reason.
- A region of forms is entered as rows that name its boundaries, with the
  observed forms as inputs, and not as one sentence of a rules document per
  observed form.
