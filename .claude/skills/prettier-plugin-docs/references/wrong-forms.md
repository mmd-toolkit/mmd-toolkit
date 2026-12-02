# Wrong forms written before

Section numbers below are those of [SKILL.md](../SKILL.md).

This file lists forms that were written in the documents of the formatter, in
their reasons, and in reviews of them, and that break a rule of the skill. Each
entry gives the wrong form and what is wrong with it. Before writing a sentence,
a row of the list, or a review, search this file for the words, the marks, and
the diagram types that it is about.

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
- Every readability phrase that names no rule taken out, so that the packet
  range `0-15` lost its reason. One reader preferred `0 - 15` because it read
  `-` as a subtraction, which is not how mermaid.js reads it; the readers' check
  holds.
- "`class A, c` is read as a list of two nodes and no class", given as what
  mermaid.js reads. mermaid.js gives `A` the class `c` in both forms.
- "The Db of 12.3.0 holds it" and "the pinned mermaid.js rejects the other form"
  as the reason to keep agentflow `end;;`, a run in a mindmap class line, and a
  use case edge. A Db difference is no reason, and one version is not the
  versions that count.
- A pair counted as different because the pinned version rejects both texts. A
  version that rejects both forms, or only the written form, shows no
  difference.
- A gitGraph `"commit-x"` and a block `<---x` kept for versions outside those
  that count, and a fact about such a version given as a reason.
- A flowchart `TB` judged on the default layout of 12.x only. ELK and dagre are
  both drawn for 12.x.
- A rule 1 reason for a U+2028 or a no-break space at the end of a comment, and
  for a line break after `title`; a form feed after a keyword given to rule 1,
  where YAML keeps `%YAML`, a form feed, and `1.2`. Rule 1 gives another
  character a form only where every language that has the place prints it alike.
- A treeView reason that dropped all whitespace after an open directive as rule
  1, and the removal of a final U+2028 or U+2029 given to rule 1. At the end of
  a line, rule 1 covers spaces and tabs.
- A C4 `$key = "value"` changed to `$key="value"` because the examples of the
  documentation write it tight. The examples decide a spelling, not a gap.
- A Venn `set A:3` counted as an example of the third kind of colon; a journey
  `Make tea : 5` and a block `block:G` left without a kind.
- A count of examples that started at `classDiagram` without skipping the
  frontmatter, and that counted `Still --> Moving:::movement` as a label colon.
- A precedent of rule 2 that said "the whitespace before it" and "one level
  deeper", which is not so for architecture, eventmodeling, and the `accDescr`
  of gantt; a precedent that is itself a form without a reason
  (`state f1 <<fork>>` for the space before a class annotation).
- `rgb( 1 ,2,3 )` compared with `rgb(1,2,3 )` instead of `rgb(1, 2, 3)`; a
  comment line joined onto the line before it as the other form. The other form
  is the whole form that the rules print.
- "A text that the tree holds whole" given as the reason of a pie form.
- A table row of kept forms for `autonumber 5%% c`, which rule 2 already prints
  touching; a row for a form that no wrapping rule would print otherwise.
- A restored-Db helper taken as proof that two forms draw the same; it follows
  the printer, not the drawing.

## 2. What a sentence states

- "The user chose this form", and "the author's form" or "the written text" as a
  reason, in 47 pairs of documents across the diagram types.
- "No rule gives the form, so the form that the released version prints stays
  until it is decided", written into the rules documents.
- "The list of undecided forms (D35)", and "whoever is working on the formatter
  does not decide that alone", written into the printed-form document.
- A reason for the directives at the start of a text that left 37 of its 150
  cells unnamed.
- "A directive that anything but spaces, tabs, and directives follows belongs to
  the text", stated for every diagram type, where some read it otherwise.
- A sentence moved from an earlier text that said Prettier does not line up the
  columns of a Markdown table; it does.
- A reason for a no-break space placed between two sentences of another topic;
  three C4 rows of the table of kept forms that link to a section without the
  sentence that keeps the form.
- Thirteen Japanese rows of the table of kept forms whose form cells stayed in
  English; two sentences joined as `break.Keep` without a space.
- 「例が、もう一方の形より 2 倍以上多く書く形にする。」, which does not say
  whose examples or which form.
- A fixture citation moved after the "see" sentence when a Japanese sentence was
  split, in 82 sentences.
- `[rule 2](…)` at the start of a sentence.
- "/* through the first */" in prose, which Prettier printed as `_/ … /_`.
- 「ユーザーの指摘: …」 and "the user said that …" in a document.
- A question of colors asked with 「原則を広げる」 and no example.
- `S["style:#x;y"]` documented as the label `style:#x;y`; mermaid.js reads an
  entity and the Db holds another text.

## 3. How a sentence is backed

- A fix that copied only the inputs that a review named, without the comment
  line, the line of a directive alone, the empty line, and the `;` cases.
- A table of 1,210 kinds by 38 strings, 45,902 inputs, built as a product.
- Six fixtures of the line rule in kanban, mindmap, and gantt called fixtures
  that "distinguish nothing"; 16 directions called impossible to write, of which
  5 could be written in other units of the line.
- A gantt sentence reworded three times, each time false on an input that was
  not run; "a line feed and then a directive at the start of the next line gives
  the period", where a directive and text give the title.
- A table of 17 diagram types by 17 cases; a title with a no-break space before
  a directive that the second formatting changed in 11 Langium types, documented
  as a rule.
- The labels of `critical`, `option`, `break`, and `rect` missing from the
  tables of a clause.
- `accDescr { a }` kept for a no-break space, U+3000, or a directive inside,
  where `accDescr: a` reads the same in 26 types; a click `"u"` kept where it
  did not need to be; a state `%a b` not kept where it needed to be.
- A treeView `    ├─ b` above `  └─ c` kept as written, where mermaid.js reads
  `b` and `c` as siblings.
- "11.16.0 was the first grammar to read a label in quotes"; 11.13.0 already
  did.
- Pull requests called ready while the results lacked 12.0.0, 11.14.0, and
  11.15.0.
- `subgraph  S` with `click S href`: equal pixels, but the cluster lost its
  `clickable` class; a treemap `classDef cc fill: red` with a U+2028: no pixel
  differs, but the style rule was gone.
- "2456 differing pixels, SVG identical" for cynefin, a difference of the page;
  `.trim()` that removed a no-break space and gave "same".
- `accTitle: T`, a tab, U+0085, and `%%{x}%%` with the printed side written as
  "the tab becomes a space"; the formatter keeps the line as written.
- A timeline `{x}`, a no-break space, `P : e1` drawn differently while
  `{alpha}`, a no-break space, `P : e1` drew the same; a treemap
  `classDef aa fill:red` with a U+2028 drawn with no node that uses the class.
- A section name trimmed, which merged two sections in gantt, journey, and
  timeline.
- A block style seen on a rectangle only; the cluster drawing of Markdown titles
  taken for every subgraph title; the sets of a Venn diagram joined by key.
- `accTitle:`, a line break, and `direction LR`, which joined and was read as a
  direction; `dir%%{init: {}}%%ection LR`; the gap between `:` and `#`
  normalized on the second formatting.
- A class `direction` at the end of a line that paired with `TB` on the next
  line; a name that ends in `direction` (`my_direction`).
- A requirement `text: "a\tb"` printed `"a b"` and then `a b`; titles, events,
  aliases, and ishikawa items printed differently by two handlers.
- `%%{x`, `b`, `}` written as if the `}` closed a block; it is text of the
  directive.
- The lines of `@{ … }` moved because the Db stayed the same on seven inputs
  aligned by hand; 18 probes showed that it did not.
- `subgraph x_self` and `--` inside a label checked with the pinned lexer only.
- "0.8.0 rejects these inputs", where an input of the same form was accepted;
  `A[ user@example.com ]`, which changed in 0.4.0, not 0.1.0.
- A kanban line with a `;` that kept its indentation and trailing whitespace,
  where mindmap normalized them; the reason "the rule needs the whole line" was
  false.
- "The next line is a statement of its own, which is indented", carried into a
  list for every diagram type; flowchart, requirement, and xychart keep it in
  the same statement.
- "A hand-written click example was rejected" rewritten as "a line break inside
  a click is rejected"; the specification accepts `click A`, a line feed, `cb`.
- "No document states when the reference input is not compared"; the parser's
  `docs/testing.md` states it.

## 4. Reviewing a change of these documents

- A review of each round that read only `git diff` of the last commit.
- A review that did not list the premises `B; end; A@{` and a line that
  continues the statement before it.
- A phrase flagged in the pie document only, where the printed-form document and
  the use case document held the same phrase.
- A search for a person given as a reason that left out the words of an author,
  and missed 47 pairs.
- Ishikawa and pie precedents without reasons of their own, passed by a review.
- Reasons kept whose other form was not the form that the rules print.
- A "same" result for a difference that was a U+2028 against a comment, accepted
  without drawing it again.
- A claim that 10.9.8 has `create`, relayed without reading the grammar, which
  left a false premise in the sequence document.
- "126" for a tally of 123; "only these 5 places" from a list cut by `head`,
  where there were 81.
- 36 opening brackets without a closing one in 31 Japanese documents, which
  Prettier and the Markdown lint passed; `prettier --check` that said "All
  matched files" for files outside its folder.
- 14 more citations whose input lacks the node, in six sections, after a first
  review saw 3.
- An ER `1end` documented as a side effect, where the state document already
  defined it.
- A generator, a node type, and six fields kept for a condition that no caller
  used.
- A pull request enlarged four times, with seven rounds of review.
- The corpus formatted twice for idempotence, which its tests already check.
- Changes from 0.8.0 without a changeset; overturning changesets without the
  form that names the overturned release.

## 5. The list of forms printed without a reason

- Japanese quotes flagged as wrong against the head of a pull request, and a
  writer asked to change the quote of a row that the list holds otherwise.
- Quotes taken from a head that was not merged, and Japanese quotes without the
  space of a line break (「…、 値の終わりの」).
- Quotes with `[rule 2](…)` inside; two quotes of one cell read as one, which
  gave 52 "missing" quotes.
- Rows held back while another change rewrote their sentences, so that their
  quotes no longer matched.
- `end`, U+2028, and a line feed written as `end`; `A->>B:`, a tab, a space, and
  a line feed written as `A->>B:`; 26 rows that lost runs inside their cells.
- `Gantt, journey, timeline (title)`, `C4`, `use case`, and `XY` in the diagram
  cell.
- A Japanese file that held the treeView `"R"%% c` row twice and lacked the row
  without a sentence.
- Seven rows lost because a file was rewritten under the same name after it was
  read.
- A row added to one question that another question already held with the same
  quote and input; class rows taken for rows of a question, where they stood in
  To fix by the rule.
- Three rows counted as covered because their input stood in another section
  under another sentence.
- Eight forms reported missing that the list already held, and added again.
- Rows taken out whose rule 2 precedents had no reasons of their own.
- Rows with a comment or a `;` removed, written as reasons.
- 23 rows moved to To fix by the rule before both forms were drawn.
- `requirement.ja.md#directives` in a Japanese row; the Japanese heading is
  `ディレクティブ`, and the document check rejects the link.
- One sentence per observed form of a title or an `accDescr:` line with a
  U+2028, a directive, a comment, and a statement after an empty line.
