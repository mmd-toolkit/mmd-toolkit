# Development

Japanese version: [development.ja.md](./development.ja.md)

How the plugin is tested, and how to add and update formatting examples. The
plugin reads diagrams with [`@mmd-toolkit/parser`](../../parser), and checks its
output without running mermaid.js: it builds the Db that the tree of a text
denotes, with the helpers of [`@mmd-toolkit/tests`](../../tests), and compares
it.

## Running the tests

```sh
pnpm vitest run --project prettier-plugin-mmd
```

This runs the formatting fixtures, the corpus, and the unit tests. The run takes
about ten seconds.

The tests import the sources of `@mmd-toolkit/parser` and `@mmd-toolkit/tests`,
not their builds (see `vitest.config.ts`), so they need no build step. A script
run with Node that imports the plugin's sources gets those packages from their
builds in `lib/`, so rebuild them before running one:
`pnpm --filter @mmd-toolkit/parser run build` and
`pnpm --filter @mmd-toolkit/tests run build`.

## The tests

| File                                 | What it checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/plugin.test.ts`               | The language, parser, and printer that the plugin declares.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/dispatch.test.ts`             | Each diagram body goes to the printer of its type; the printer of the `error` pseudo-diagram prints the text as written, in files and in Markdown.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/failure.test.ts`              | Input that the parser rejects is reported as a syntax error in a file and left to Prettier in Markdown; the byte order mark limitation.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tests/markdown.test.ts`             | Which Markdown code blocks reach the plugin, with a stand-in parser.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/markdown-flowchart.test.ts`   | Flowcharts formatted inside Markdown code blocks: at the top level, in list items, in block quotes, and the whitespace at the end of lines.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/usecase.test.ts`              | Escaped usecase Unicode/CR cases, embedded source, exact outputs, tree invariants and Db agreement.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/markdown-usecase.test.ts`     | Usecase top-level, list and quote hosts, metadata, JSON, options and the host last-line limitation.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/agentflow.test.ts`            | Escaped Agentflow Unicode/control/EOL cases: exact formatting, idempotence, specified Db, embedded source and tree invariants.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/markdown-agentflow.test.ts`   | Agentflow fences at top level, in lists and quotes, including preserved values, width-zero indentation and host limitations.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/markdown-sequence.test.ts`    | Sequence diagrams formatted inside Markdown code blocks: at the top level, in list items, and the whitespace at the end of a title.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/markdown-class.test.ts`       | Class diagrams formatted inside Markdown code blocks: at the top level, in list items, and a line of one space after a comment.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/markdown-state.test.ts`       | State diagrams formatted inside Markdown code blocks: at the top level and in list items.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/markdown-er.test.ts`          | ER diagrams formatted inside Markdown code blocks: at the top level, in list items, and an `accTitle` that holds a direction.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/markdown-gantt.test.ts`       | Gantt charts formatted inside Markdown code blocks: at the top level, in list items, and a task whose data is whitespace only.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/markdown-journey.test.ts`     | User journeys formatted inside Markdown code blocks: at the top level, in list items, and a task whose data is whitespace only.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tests/markdown-mindmap.test.ts`     | Mindmaps formatted inside Markdown code blocks: at the top level, in list items, and the whitespace at the end of a node text.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `tests/markdown-sankey.test.ts`      | Sankey diagrams formatted inside Markdown code blocks: at the top level, in list items, and a value of spaces only before another record.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/markdown-timeline.test.ts`    | Timelines formatted inside Markdown code blocks: at the top level, in list items, and the whitespace at the end of an event.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/markdown-requirement.test.ts` | Requirement diagrams formatted inside Markdown code blocks: at the top level, in list items, and a statement that a comment line splits from the line before it.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tests/markdown-xychart.test.ts`     | XY charts formatted inside Markdown code blocks: at the top level, in list items, and a description block that is not closed.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/markdown-quadrant.test.ts`    | Quadrant charts formatted inside Markdown code blocks: at the top level, in list items, and the whitespace inside a text.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/markdown-kanban.test.ts`      | Kanban at top level and in a nested Markdown container, with sections and items checked after host dedentation, opaque data, and a rejected fence.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/markdown-c4.test.ts`          | C4 fences at top level and in nested containers, with boundary bodies, multiline values, attached null blocks, whitespace-only recovery lines, and a rejected fence.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/markdown-venn.test.ts`        | Venn fences at top level and in nested containers, with implicit markers, same-line declaration groups, multiline values, swallowed fragments, mode-sensitive comment gaps, and a rejected fence.                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/markdown-block.test.ts`       | Block diagrams formatted inside Markdown code blocks: at the top level, in list items, and the whitespace inside a label.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/line-separators.test.ts`      | State, sequence, ER, Gantt, journey, requirement, mindmap, timeline, XY chart, quadrant chart, kanban, C4, Venn, and block diagrams with U+2028 or U+2029 that are kept as written or end a comment, Gantt, journey, requirement, mindmap, timeline, XY chart, quadrant chart, kanban, C4, Venn, and block diagrams with U+00A0, U+3000, or U+FEFF, and sankey diagrams with such characters at the end of the text. The characters are written as escapes.                                                                                                               |
| `tests/keyword-text-ends.test.ts`    | The title and the `accTitle:`, `accDescr:`, and `accDescription` lines of the diagram types that have them, with a directive, a `%% c`, or a whitespace character that is no space or tab at their ends: what each group of diagram types prints, in the rows of the tables of [Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same). The characters are written as escapes.                                                                                                                                  |
| `tests/line-terminators.test.ts`     | Diagrams whose lines end with `\r\n` or a lone `\r`: they are formatted as with line feeds, and printed with the line ending of the options. The characters are written as escapes.                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/format.test.ts`               | Each formatting fixture: the input formats to the output, formatting the output changes nothing, the Db and written embedded data agree under the documented margin allowances (see [What the tests keep](#what-the-tests-keep)).                                                                                                                                                                                                                                                                                                                                         |
| `tests/corpus.ts`                    | Every input of the conformance corpus of `@mmd-toolkit/tests`, common, flowchart, agentflow, sequence, class, state, ER, Gantt, journey, requirement, mindmap, timeline, sankey, XY chart, quadrant chart, kanban, C4, Venn, usecase, and block diagram, that the plugin formats: formatting again changes nothing, the embedded data is as written, and the output Db agrees with the recorded input Db under the documented margin allowances (see [What the tests keep](#what-the-tests-keep)); and every input that the parser rejects is reported as a syntax error. |
| `tests/docs.test.ts`                 | The rules documents and the READMEs agree with the fixtures (see [Documents and fixtures](#documents-and-fixtures)).                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests/value-nodes.test.ts`          | For each diagram type with a printer, every node type of it without child fields, its own and the shared leaf nodes, is either a value, printed as written, or listed as an exception, so that a node type added to the tree is placed on purpose.                                                                                                                                                                                                                                                                                                                        |
| `tests/source.test.ts`               | Which tokens the printers take for tokens of a node's structure: not the directives, the `;` tokens, or the tokens of the frontmatter, whose `---` delimiters have the kind and value of a flowchart arrow.                                                                                                                                                                                                                                                                                                                                                               |
| `tests/sequence-layout.test.ts`      | Which ids the sequence printer takes for ids that a following space would make another unit: the numbers and `title`, next to which no space is put around an arrow.                                                                                                                                                                                                                                                                                                                                                                                                      |

The plugin API test also passes a bounded range to `prettier.format`, checking
the node-location callbacks used by Prettier's partial-format traversal.

[test: provides node ranges for Prettier's partial formatting]

The corpus tests run one diagram type per file so that Vitest can run them in
parallel. `tests/corpus.test.ts` loads common fixtures;
`tests/corpus/<diagram>.test.ts` loads the named diagram's fixtures. Both call
`testCorpus` in `tests/corpus.ts`, which keeps their checks shared.

### What the tests keep

Formatting must be idempotent and must keep the Db, except for the restricted
ASCII-space margins of eventmodeling block data and notes defined in
[Data blocks](./eventmodeling.md#data-blocks), and single paragraphs in state
notes defined in [Notes](./state.md#notes). The formatter tests permit only
these margin differences: raw eventmodeling block values and authored block
texts, and leading ASCII spaces in eligible state `notes[].text` values. Other
Db fields and contents remain checked. The comparison helpers leave both raw Db
readings and recorded Mermaid results intact. The Db is not read from
mermaid.js: `dbOfText` of `tests/db-reading.ts` builds it from the tree of a
text with `dbFromTree` of `@mmd-toolkit/tests`, with the values that mermaid.js
derives from the embedded data of the input (the frontmatter, the directives,
the data blocks). The corpus records them for each fixture (`embeddedValuesOf`)
and the Db of the input (`expected.json`, or `specified.json` where the
specification reads the input differently), so the corpus test compares the Db
of the formatted text with the recorded one. The other tests have no record:
they compare the Db of the formatted text with that of the input, with the
default values.

The values of the embedded data are taken from the input, so the tests check
that formatting keeps the embedded data: `writtenEmbeddedTexts` lists the texts
of the directives and of the data blocks as written, in source order, and the
list agrees before and after under the same eventmodeling margin allowance and
the uniform data-block movement and one-line padding in
[Data blocks](./flowchart.md#data-blocks), with each line terminator read as a
line feed. This includes unused native blocks and notes. The frontmatter is
another exception: the printer removes the indent of its `---` lines and formats
its YAML with Prettier's YAML formatter where that is safe, so
`describeFrontmatterChange` accepts the frontmatter as written, without that
indent, or as that formatter prints it, and relies on that formatter to keep the
value of the YAML; the tests do not read it. Where a text holds a data block and
no effects are given, `dbOfText` gives no Db: what a data block does to it is
what mermaid.js derives, and the text alone does not give it; the written text
of the block is still checked.

## How the printer is built

- Comments and directives are printed from the source between the things the
  printers print, not attached to nodes with Prettier's comment mechanism
  (`canAttachComment`, `printComment`). A directive can lie inside a name or
  touch a token without whitespace, and a comment can lie inside a statement
  written over several lines; attached to a node, they would move. Prettier
  reads `comments` on the top node and throws for every comment that its
  mechanism did not print, so the tree is wrapped in a `FormattedDocument` node
  (`src/parser.ts`).
- What every diagram type shares is printed by shared modules: `root.ts` (the
  frontmatter and what stands before the diagram), `blocks.ts` (the statements
  of a block, the comments and directives between them, the `;` that separate
  them, empty lines, and the lines that close a block), `atoms.ts` and
  `layout.ts` (a statement as atoms with the gaps between them), `gap.ts`, and
  `lines.ts`. The gap rules that an ER diagram and a requirement diagram share,
  the lists of classes and names, the direction line, and the accessibility
  statements, are in `statement-rules.ts`, and the check for an `accTitle` that
  keeps the first column in `accessibility-lines.ts`. `paths.ts` narrows the
  path of Prettier to the node type that a printer is at. Each diagram type has
  a printer (`flowchart.ts`, `agentflow.ts`, `sequence.ts`, `class.ts`,
  `state.ts`, `er.ts`, `gantt.ts`, `journey.ts`, `requirement.ts`, `mindmap.ts`,
  `timeline.ts`, `sankey.ts`, `xychart.ts`, `quadrant.ts`, `block.ts`,
  `kanban.ts`, `c4.ts`, `venn.ts`, `ishikawa.ts`, `usecase.ts`), a layout of its
  statements (`flowchart-layout.ts`, `agentflow-layout.ts`,
  `sequence-layout.ts`, `class-layout.ts`, `state-layout.ts`, `er-layout.ts`,
  `gantt-layout.ts`, `journey-layout.ts`, `requirement-layout.ts`,
  `mindmap-layout.ts`, `timeline-layout.ts`, `sankey-layout.ts`,
  `xychart-layout.ts`, `quadrant-layout.ts`, `block-layout.ts`,
  `kanban-layout.ts`, `c4-layout.ts`, `venn-layout.ts`, `ishikawa-layout.ts`,
  `usecase-layout.ts`), and its kept lines (`flowchart-kept-lines.ts`,
  `agentflow-kept-lines.ts`, `sequence-kept-lines.ts`, `class-kept-lines.ts`,
  `state-kept-lines.ts`, `er-kept-lines.ts`, `gantt-kept-lines.ts`,
  `journey-kept-lines.ts`, `requirement-kept-lines.ts`, `mindmap-kept-lines.ts`,
  `timeline-kept-lines.ts`, `sankey-kept-lines.ts`, `xychart-kept-lines.ts`,
  `quadrant-kept-lines.ts`, `block-kept-lines.ts`, `kanban-kept-lines.ts`,
  `c4-kept-lines.ts`, `venn-kept-lines.ts`, `ishikawa-kept-lines.ts`,
  `usecase-kept-lines.ts`, on top of `kept-lines.ts`), and gives `blocks.ts` its
  `BlockRules`: its kept lines, where a statement's printed text ends, which
  statements hold statements, which statements are dropped at the top level, and
  whether a line of only whitespace after a comment is kept. The block diagram
  gives it units, not statements: the nodes and `space` blocks that follow each
  other on a line are one unit, which stays on its line (`groupBlockUnits` in
  `block-layout.ts`).
- The rules come from the tree, with explicit rules for the lexical facts that
  the tree does not show, each pointing to the section of the specification. The
  printer does not parse its result again to check it at run time: such a check
  would hide a missing rule instead of being one. The tests use the fixed corpus
  and formatting fixtures. Cases are written from the distinctions in each rule
  sentence and the other rules that meet it there to look for missing rules.

## Formatting fixtures

The fixtures show the formatting itself. They live under
`tests/fixtures/<diagram>/<rule>/`, one folder per formatting rule. Each example
is a set of files:

- `<example>-input.mmd`: the text before formatting.
- `<example>-output.mmd`: the formatted text.
- `<example>-options.json`: the Prettier options, when the example needs any.

A file that belongs to no example, or an output or options file without its
input, fails the tests, so that a renamed input does not leave a stale output
behind. The root `.gitattributes` and `.editorconfig` keep the files in
`tests/fixtures/` byte for byte, trailing whitespace included.

A text with invisible characters, such as U+2028 and U+2029, is not a fixture
here: it is written with escapes in test code (`tests/line-separators.test.ts`,
`tests/keyword-text-ends.test.ts`), because an editor offers to remove such
characters each time it opens a file that holds them. Only the fixtures of the
conformance corpus, in `packages/tests/fixtures/`, hold them as they are.

To add an example, write its input, then write the outputs:

```sh
pnpm --filter prettier-plugin-mmd run test:update
```

The command builds the parser and writes every output that differs from the
formatted input. Read the changed outputs as a diff before you keep them: the
tests check stability and the documented preservation guarantees, not that the
formatting is the intended one.

## Reading the fixtures with mermaid.js

The tests run no mermaid.js, so a newly pinned mermaid.js can read the written
text and the printed text of a fixture differently with no test failing. To find
such fixtures, read both texts of every fixture with the pinned mermaid.js:

```sh
pnpm --filter prettier-plugin-mmd run test:read-with-mermaid
```

The command builds the parser and `@mmd-toolkit/tests` (their `lib/` folders),
reads the input and the output of each fixture with `runMermaid`, which keeps
its results in the store of mermaid.js runs
(`node_modules/.cache/mmd-toolkit/mermaid-runs`), draws nothing, and writes no
fixture. It prints the fixtures that mermaid.js reads differently in two tables.
The first holds the fixtures whose Db differs and is made the same by the
functions of `tests/db-comparison.ts`, one for each kind of exception that
[The check, and formatting that changes the Db](./printed-form.md#the-check-and-formatting-that-changes-the-db)
lists, and names the kinds. The second holds the fixtures that no kind makes the
same, those that mermaid.js accepts in one form and rejects in the other, those
of another diagram type, those with no Db summary, and those whose comparison
failed (a defect of the script or of `tests/db-comparison.ts`, with its
message). Texts that a test passes from its code are not read, and no text is
drawn.

## Documents and fixtures

The examples of a rules document are copies of the fixtures, and
`tests/format.test.ts` checks both that the plugin prints each output and that
it meets the documented Db and embedded-data guarantees (see
[What the tests keep](#what-the-tests-keep)). Each `###` heading of a rules
document, [docs/agentflow.md](./agentflow.md),
[docs/architecture.md](./architecture.md), [docs/block.md](./block.md),
[docs/c4.md](./c4.md), [docs/class.md](./class.md),
[docs/cynefin.md](./cynefin.md), [docs/er.md](./er.md),
[docs/eventmodeling.md](./eventmodeling.md),
[docs/flowchart.md](./flowchart.md), [docs/gantt.md](./gantt.md),
[docs/gitgraph.md](./gitgraph.md), [docs/info.md](./info.md),
[docs/ishikawa.md](./ishikawa.md), [docs/journey.md](./journey.md),
[docs/kanban.md](./kanban.md), [docs/mindmap.md](./mindmap.md),
[docs/packet.md](./packet.md), [docs/pie.md](./pie.md),
[docs/quadrant.md](./quadrant.md), [docs/radar.md](./radar.md),
[docs/railroad.md](./railroad.md), [docs/requirement.md](./requirement.md),
[docs/sankey.md](./sankey.md), [docs/sequence.md](./sequence.md),
[docs/state.md](./state.md), [docs/timeline.md](./timeline.md),
[docs/treemap.md](./treemap.md), [docs/treeview.md](./treeview.md),
[docs/usecase.md](./usecase.md), [docs/venn.md](./venn.md),
[docs/wardley.md](./wardley.md), and [docs/xychart.md](./xychart.md), is a rule,
and its fixture folder, under the folder of the diagram type, is the heading in
lower case with spaces replaced by `-`: "Arrow spacing" is `arrow-spacing`. An
example in a document is a line that ends with a link to a fixture file and `:`,
then an empty line and an `mmd` code block with the content of the file.
`tests/docs.test.ts` checks that:

- the rules of each rules document are the fixture folders of its diagram type;
- each example links to a file of its rule's folder;
- the Japanese version of each rules document has the same examples under the
  same rules, and `README.ja.md` the same examples as `README.md`;
- each example block equals the file it links to.

When a fixture changes, copy the new content into the documents that show it.

## Kanban fixture coverage

The [kanban rules](./kanban.md) cite every fixed formatting case. Unicode and
control-character cases are escaped strings in `line-separators.test.ts`;
`line-terminators.test.ts` also checks configured CR/LF output. The rejected
inputs of a board are checked by `corpus/kanban.test.ts` through the shared
corpus checks.

Kanban uses the shared block printer at body depth zero, with the indentation of
each line, one step for a section and two for an item, in `extraIndentationOf`.
`writtenIndentationOf` and `keptIndentationOf` give the indentation of an
inline-directive line and of a line that holds a `;`, whose text is printed as
written, while gap items still align at the node's column. `keptGapEnd`
preserves complete protected comment gaps, up to the indentation of the next
line, via `Line.writtenBreakBefore` and `PrintedBlock.writtenEnd`. These
optional rules leave the other diagram printers on their existing paths. The
shared `isDroppedSemicolon` already keeps kanban semicolons.

## Ishikawa fixture coverage

The [Ishikawa rules](./ishikawa.md) cite fixed cases for every rule.
`format.test.ts` checks accepted file fixtures through the shared test path;
`ishikawa-cases.ts` holds escaped Unicode, control and CR inputs exercised by
`ishikawa.test.ts`, which also checks parser tree invariants. Rejected inputs
use the shared corpus and failure test families. `corpus/ishikawa.test.ts` loads
all Ishikawa inputs, checks their specified Db, and checks parser failures.
`markdown-ishikawa.test.ts` checks fixed top-level, list and block-quote hosts
separately from their dedented payloads.

`ishikawa-layout.ts` visits the nested AST once to assign depth; it does not
infer another parent model. `indentation-lines.ts` shares kanban's leading
directive gap allocation and actual Unicode comment boundaries. The optional
`blankBeforeStatement` block hook distinguishes leading ordinary blanks from
separating diagram-comment blanks. `triviaLineBreak` retains only the break
following a comment, allowing the shared block printer to align the comment
itself and preserve terminal gaps. Kept stretches use `diagramLineEnd` for their
start as well as their end, so a semicolon in a preceding Unicode-ended comment
cannot pull that comment into the following node's stretch. Other printers keep
their existing rules and fixture outputs.

## Agentflow fixture coverage

The [Agentflow rules](./agentflow.md) have fixed file fixtures and escaped
Unicode/control/EOL cases in `agentflow-cases.ts`, checked by
`agentflow.test.ts`. `markdown-agentflow.test.ts` checks real top-level, list
and quote hosts and their dedented payloads. Dispatch and value-node tests
include Agentflow. `corpus/agentflow.test.ts` loads every Agentflow input,
including specified failures, and checks output trees and recorded specified
Dbs.

`graph-layout.ts` and `graph-kept-lines.ts` share flowchart's graph spacing,
null-style endings, textual semicolon selection and direction priority;
Agentflow's own modules state its value/grammar differences. `RootTextPlan`
measures a completed layout before applying it, using written frontmatter and
directive spans to keep the default 50000-unit comment branch. The optional
`keepsHeaderDirectivesWithPrevious` block rule retains a separated header-line
directive when the first body statement moves below it; touching directives
instead join the header group. Other printers keep their existing paths.

## Usecase fixture coverage

The [usecase rules](./usecase.md) cite sentence-led formatting fixtures;
`usecase-cases.ts` supplies escaped Unicode/control/CR cases to
`usecase.test.ts`. All usecase corpus inputs, including specified failures and
marked divergences, are loaded by `corpus/usecase.test.ts`.
`markdown-usecase.test.ts` checks fixed hosts separately from their dedented
payloads.

Data blocks use the same shared path as other diagrams. Formatting fixtures
without supplied effects compare as null Db and check the written embedded
strings; the corpus uses recorded effects where available. The printer never
imports Mermaid or parses its output again. The shared description-block helper
trims exterior value padding while aligning ordinary body lines and the closer,
so usecase's complete Literal ranges reuse the same formatting decisions.

`AtomLayout.keptBreaksBefore` preserves every exterior LF between metadata atoms
and trivia while the existing atom printer aligns properties and the closing
brace. Other layouts omit it and retain their blank-line policy.
`semicolonSegmentEnd` and `keptSemicolonPrefixEnd` share C4's existing segment
bounds; `protectSemicolonPrefixes` keeps the segments of a statement over
several lines as written only when joining its source lines with one space or
with nothing could change which `;` the line rule ignores, and keeps text that
no atom holds as written; the stretch that the line rule reads is protected by
the gap and padding rules of the atom printer. No diagram branch is added to a
shared printer.

## Pie fixture coverage

The [pie rules](./pie.md) cite fixed formatting fixtures, escaped Unicode/CR
cases in `pie-cases.ts`, and actual Markdown hosts in `markdown-pie.test.ts`.
`format.test.ts` and `pie.test.ts` check exact output, idempotence, Db agreement
and embedded source; the escaped cases also check parser tree invariants.
`corpus/pie.test.ts` loads every pie input, including marked specified readings
and parser failures. Complete fixture outputs check retained hidden source;
`describeFrontmatterChange` checks that ignored YAML does not become
frontmatter. Dispatch and value-node rows include pie.

The printer calls shared accessibility colon rules and `layoutDescriptionBlock`;
pie line forms never join a next-line value. `AtomLayout.writtenGapsBefore`
keeps the LF consumed outside a hidden node and its closing-boundary whitespace.
`BlockRules.joiningRegionsPrintedAsWritten` lets the layout print common joins
as written, in complete value atoms or in gaps it keeps, while safe suffixes
format; other printers retain their previous whole-line path. The existing
`triviaLineBreak` also receives a preceding printed boundary when no trivia
precedes it, retaining hidden LFs while standalone trivia still aligns.
`formatsEmptyTrivia` lets the shared description layout align pie comment-only
blocks. A diagram-selected `keepsPrefix` root option retains the
detection-skipped prefix before normal root cleanup, preventing ignored YAML
from becoming real frontmatter. All options are absent for existing diagrams.
