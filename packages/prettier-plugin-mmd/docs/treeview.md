# Treeview formatting rules

Japanese version: [treeview.ja.md](./treeview.ja.md)

How prettier-plugin-mmd formats `treeView-beta`. The
[syntax](../../spec/docs/diagrams/treeview.md) and
[source tree](../../spec/docs/ast/treeview.md) define its reading. The printer
uses shared blocks, atoms, gaps, common layouts and root handling; the nested
tree supplies the forest column plan, and the source supplies the mode. Inputs
the parser rejects are reported as syntax errors in standalone files and left to
the Markdown host in fences. See [compatibility](./compatibility.md).

## Rules

### Header

Put `treeView-beta` at column one and ordinary body items on following lines.
This gives the header its own line without repairing trailing header padding,
inline names or rejected spellings. A header at column one is easier to find
than an indented one. Ordinary body items follow on later lines, as each
statement of a [flowchart](./flowchart.md#statements-one-per-line) stands on a
line of its own;
[rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have) gives
treeView the same body layout. Empty bodies stay empty; attached directives
retain their boundary. A directive that touches the header stays touching it,
because every version that counts rejects a space before it (see
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
and
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: directives/header-touching-kept] [fixture:
directives/header-only-touching-kept]

[fixture: treeview/header/header-leading]

[corpus fixture: treeview/spec-tree-view-test-ts-f255ab70]

[corpus fixture: treeview/header-directive-newline-boundary]

[corpus fixture: treeview/header-nbsp-custom-boundary]

Input (escaped): `"\n  treeView-beta\nRoot"`.

Output
([header/header-leading-output.mmd](../tests/fixtures/treeview/header/header-leading-output.mmd)):

```mmd
treeView-beta
  Root
```

### Keyword case

The annotation `icon(` is read in lower case only: `ICON(logos:react)` stays as
written, since the form with `icon` is rejected (see
[Keywords in one case](./compatibility.md#keywords-in-one-case)).

[fixture: keyword-case/icon-kept]

Input (escaped): `"treeView-beta\n'plain'\nICON(logos:react)"`.

Output
([keyword-case/icon-kept-output.mmd](../tests/fixtures/treeview/keyword-case/icon-kept-output.mmd)):

```mmd
treeView-beta
  "plain"
  ICON(logos:react)
```

### Modes

Keep the original indentation or box-drawing mode, except where only
[decorations](#decorations) make the text a box diagram. For box-drawing input
the box characters show on each line whether a sibling follows, the node is the
last child, or the siblings of an upper level go on, which indentation shows
only in the columns of the lines below. Of the 13 tree diagrams in the
documentation of mermaid.js, 10 are written with indentation and 3 with box
characters, so [rule 3](./printed-form.md#3-a-spelling) gives the indentation
form, and an input written with indentation stays in indentation mode. Some of
these inputs have no box form: written in box mode, an indented line that goes
on without a branch prefix, such as the second line of a quoted name or an
annotation on a line of its own, is rejected, and so is an annotation at column
one. The second line of a quoted name at column one is a part of the name, and
so is a second line that starts with a `│`; a `│` put before an annotation adds
a node named `│`. The mode test still examines logical LF lines after the
header, including value interiors, excluding whitespace-only, comment-shaped,
metadata-shaped and vertical-only lines. Prefix presence alone is insufficient.
In box mode redraw ordinary outer structure from the AST forest; do not convert
indentation-mode input into a box diagram. Redrawing makes `├`, `└`, and `│` say
what mermaid.js reads; moving only the authored characters' columns would leave
a `├` on a last child or a `│` where no sibling follows. Preserve the mode and
the reading of enclosed box forms, using the body-retention conditions in Branch
prefixes. Common statement prefixes are removed and, in a box diagram, ordinary
common statements use column one, so they do not appear as children.

Box characters inside a comment line do not select box mode; in indentation mode
that comment aligns with the following statement.

[fixture: treeview/modes/comment-excluded] [fixture:
treeview/modes/box-quoted-name-column-one-continuation] [fixture:
treeview/modes/box-quoted-name-bar-continuation] [fixture:
treeview/annotation-lines/box-redraw-vertical-is-a-node] [test:
treeview/modes/box-annotation-column-one-rejected] [test:
treeview/modes/box-annotation-indented-rejected] [corpus fixture:
treeview/box-written-tree] [corpus fixture: treeview/box-entity-mixed-indent]
[corpus fixture: treeview/box-quoted-indent-error] [corpus fixture:
treeview/box-multiline-quoted] [corpus fixture:
treeview/box-decoration-annotation-gap] [corpus fixture:
treeview/box-decoration-only]

[corpus fixture: treeview/box-heavy]

[corpus fixture: treeview/box-quoted-dash]

[corpus fixture: treeview/box-mode-vertical-with-text]

[corpus fixture: treeview/box-metadata-inside-string-active]

[corpus fixture: treeview/box-entity-not-branch]

[corpus fixture: treeview/box-global-directive-inline]

[fixture: treeview/modes/box-common-line-shared]

[fixture: treeview/modes/box-common-block-zero-column]

[fixture: treeview/modes/box-common-block-empty]

[fixture: treeview/modes/box-common-bare-title-zero-column]

[fixture: treeview/modes/box-common-prefix-layout]

[fixture: treeview/modes/quoted-box-without-prefix]

[fixture: treeview/modes/metadata-excluded]

[fixture: treeview/modes/comment-excluded]

[fixture: treeview/modes/directive-excluded]

[fixture: treeview/modes/vertical-inactive]

[fixture: treeview/modes/block-interior-active]

[fixture: treeview/modes/prefixed-node-layout]

[fixture: treeview/modes/ordinary-block]

[fixture: treeview/modes/ordinary-empty-block]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[corpus fixture: treeview/box-title-bare-not-metadata]

[corpus fixture: treeview/box-comment-only]

[corpus fixture: treeview/box-metadata-only]

Input (escaped): `"treeView-beta\naccDescr {\nx\u2500\n}\n"`.

Output
([modes/block-interior-active-output.mmd](../tests/fixtures/treeview/modes/block-interior-active-output.mmd)):

```mmd
treeView-beta
accDescr {
x─
}
```

[fixture: treeview/modes/box-redraw-indent-kept-mode]

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-redraw-ancestor-guide]

[fixture: treeview/branch-prefixes/box-redraw-deep-jump]

[fixture: treeview/branch-prefixes/box-redraw-file-parent]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[fixture: treeview/branch-prefixes/box-redraw-mixed-root-redraw-all-branches]

[fixture: treeview/branch-prefixes/box-redraw-explicit-multiple-roots]

[corpus fixture: treeview/box-decoration-only]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]

[fixture:
treeview/annotation-lines/box-redraw-joining-would-expose-value-branch]

[fixture: treeview/annotation-lines/box-redraw-joining-would-drop-mode]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[fixture:
treeview/description-blocks/box-redraw-opener-prefix-with-directive-gap]

[fixture: treeview/description-blocks/box-redraw-opener-prefix-with-comment-gap]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-common]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-opener]

### Branch prefixes

Read parents from AST children, including file parents, and compress authored
depth jumps. Draw `├── ` for a node with a following sibling and `└── ` for the
last sibling. The branches follow the treeView exception to
[rule 3](./printed-form.md#3-a-spelling): they are redrawn from the tree that
mermaid.js reads, with `├` showing that a sibling follows and `└` marking the
last sibling. Each ancestor with a later sibling contributes `│   `; other
ancestor cells are four spaces. Common statements, annotations, comments and
decorations do not count as siblings. With no prefixed root, roots and
first-generation branches start at column one, and grandchildren branch at
zero-based column four. If any root originally has a prefix, give every root a
branch at column one, including mixed roots. This forest form preserves
parentage and box mode. Use light box characters, two dashes and fixed
four-column cells: they describe the read tree consistently rather than
retaining misleading authored depth, sibling marks or mixed weights. The
branches and guides are drawn anew, so the authored characters no longer stay
where they stood; keeping only their weight would mix two ways of drawing in one
diagram. Box characters inside a name stay as written.

[fixture: treeview/statements-one-per-line/review159-box-quoted-two]

[fixture: treeview/statements-one-per-line/review159-box-quoted-three]

[fixture: treeview/statements-one-per-line/review159-box-quoted-wide-gap]

[fixture: treeview/statements-one-per-line/review159-box-quoted-class]

[fixture: treeview/statements-one-per-line/review159-box-quoted-forest]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unbranched-root]

[fixture:
treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture: treeview/statements-one-per-line/review159-box-quoted-directive-line]

[fixture:
treeview/statements-one-per-line/review159-box-quoted-unselected-semicolon]

[fixture:
treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-comment-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-line]

[test: treeview/statements-one-per-line/review159-box-quoted-ls]

[test:
treeview/statements-one-per-line/review159-box-quoted-unprefixed-leading-ps]

[test: treeview/statements-one-per-line/review159-box-quoted-ps]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-block]

[test: treeview/tabs/review159-box-multiple-value-tab-retained]

[test: treeview/trailing-whitespace/review159-box-multiple-owned-tail-retained]

[fixture: treeview/branch-prefixes/box-redraw-nested-guides]

[fixture: treeview/branch-prefixes/box-redraw-nested-uneven-columns]

[fixture: treeview/branch-prefixes/box-redraw-nested-mixed-weights]

A branch whose name is a `;` alone is a node: nothing follows its prefix, and
the prefix is drawn like any other. The treeview specification reads the `;`
after a branch prefix as the node's bare name. Removing its only branch prefix
would move that node to the top level and change the drawing, so the prefix
remains.

[fixture: treeview/branch-prefixes/branch-semicolon-name]

A U+2028 or U+2029 before a comment region carries the name onto the next row:
the comment region removes the rest of its line, the line break included, that
of an LF and that of a CRLF, and the name goes on with that row, past the
comment lines that stand between
([Comments and boundaries](../../spec/docs/diagrams/treeview.md#comments-and-boundaries)).
A directive between the character and the comment does not stop it. A prefix on
that row is text of the name, not a branch, so the row holds no node of its own.
The node of the name takes `└── ` when no sibling follows it, also where it was
written with `├── `, and `├── ` when one does, as the first, a middle or the
last of its siblings and at any depth: `├── a`, the character, `%% c` and
`└── z` print as `└── a`, the character, `%% c` and `└── z`, which is one node,
while with a `├── b` row between the comment and `└── z` the node keeps `├── `,
since `└── z` follows it. The treeView exception to
[rule 3](./printed-form.md#3-a-spelling) has each branch redrawn from the tree
that mermaid.js reads, so a prefix inside a continued name does not count as a
sibling. A directive without a comment, a blank row after the comment and the
end of the text do not carry the name, so the nodes keep the branches that their
siblings give them.

[test: treeview/branch-prefixes/continued-name-line-separator-comment] [test:
treeview/branch-prefixes/continued-name-paragraph-separator-comment] [test:
treeview/branch-prefixes/continued-name-semicolon-line-separator-comment] [test:
treeview/branch-prefixes/continued-name-nested-line-separator-comment] [test:
treeview/branch-prefixes/continued-name-middle-line-separator-comment] [test:
treeview/branch-prefixes/continued-name-line-separator-comment-sibling-follows]
[test:
treeview/branch-prefixes/continued-name-line-separator-directive-without-comment]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-blank-row]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-at-end]
[test: treeview/branch-prefixes/continued-name-line-separator-directive-comment]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-crlf]
[test:
treeview/branch-prefixes/continued-name-line-separator-comment-line-follows]

Choose body retention once before drawing. Keep the complete body as written if
an outer prefix or its separator crosses arbitrary text, a directive, selected
semicolon or comment region, or a decoration line crosses shared trivia. This
keeps characters that redrawing would otherwise drop. Also retain it for fixed
source row boundaries, unsafe annotation moves, loss of box mode in a text with
no decoration that selects it, changed effective indentation of a prefix inside
a value, or a newly added/removed branch changing owned value tabs or tails. An
annotation moved after an existing `##` description would be read as description
text; an intervening comment must also keep its place. Splitting a box-mode
logical line also retains the body when it would expose leading Unicode
whitespace in a name on a new unprefixed line, and where drawing a branch would
give one to a node that ends at a U+2028 or U+2029 before a comment region or a
directive (see [Line terminators and unicode](#line-terminators-and-unicode)).
These conditions compose; one protected row can determine the first positive
branch column for every other row. Body-retained diagrams are exempt from visual
agreement. Names, values, arbitrary prefix text and shared trivia are never
discarded.

[test: treeview/branch-prefixes/uppercase-entity-and-tab-column]

[fixture: treeview/branch-prefixes/retained-unprefixed-annotation-decoration]

A directive that is not closed takes the whitespace after its name, line breaks
included, then its argument, and the whitespace after the argument (the
specification's
[Where a directive is](../../spec/docs/common.md#where-a-directive-is)). Where
the argument is a free text that stops before U+2028 or U+2029, that character
is part of that whitespace. mermaid.js then reads the text before the directive
and the text after what it takes as one line, so a node that ends before the
directive and the node that follows what it takes share a line. Its rows are
fixed, as the rows of a line with a `;` that stays are: the body stays as
written, with the branch characters that stand there, but for the whitespace at
the end of a line after a word argument. In `├── "one`, `│`, `two" %%{wrap`,
`Z`, `│`, and `└── tail`, each on a line of its own, the directive takes `wrap`
and `Z`, the nodes `one` and `│` share a line, and the text stays as it is.

[fixture:
treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines]
[fixture:
treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-touching]
[fixture:
treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-sibling]
[fixture:
treeview/branch-prefixes/retained-unclosed-directive-joins-name-on-one-line]
[test:
treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-line-separator]
[test:
treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-free-text-line-separator]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ls]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ps]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix-ps]

[test: treeview/decorations/box-redraw-decoration-comment-region-ps]

[corpus fixture: treeview/box-infer-first-column]

[corpus fixture: treeview/box-round-below]

[corpus fixture: treeview/box-round-above]

[corpus fixture: treeview/box-first-width-from-name]

[corpus fixture: treeview/box-prefix-arbitrary]

[corpus fixture: treeview/box-column-nonbmp-discriminating]

[corpus fixture: treeview/box-branch-no-dash]

[corpus fixture: treeview/box-prefix-directive-column]

[fixture: treeview/branch-prefixes/first-positive]

[fixture: treeview/branch-prefixes/rounding-below]

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/dash-content]

[corpus fixture: treeview/box-branch-directive-parts]

[corpus fixture: treeview/box-dash-directive-inside]

[corpus fixture: treeview/box-branch-selected-semicolon]

[corpus fixture: treeview/box-dash-selected-semicolon]

[corpus fixture: treeview/box-branch-unselected-semicolon]

[corpus fixture: treeview/box-dash-unselected-semicolon]

[corpus fixture: treeview/box-prefix-nonbmp-column]

[corpus fixture: treeview/box-branch-leading-ls]

[corpus fixture: treeview/box-branch-leading-ps]

[corpus fixture: treeview/box-branch-leading-nbsp]

[corpus fixture: treeview/box-skip-space-before-dash]

Input (escaped): `"treeView-beta\na\n    ├─ b\n  └─ c\n"`.

Output
([branch-prefixes/rounding-half-output.mmd](../tests/fixtures/treeview/branch-prefixes/rounding-half-output.mmd)):

```mmd
treeView-beta
a
├── b
└── c
```

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-redraw-ancestor-guide]

[fixture: treeview/branch-prefixes/box-redraw-deep-jump]

[fixture: treeview/branch-prefixes/box-redraw-file-parent]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[fixture: treeview/branch-prefixes/box-redraw-heavy-to-light]

[fixture: treeview/branch-prefixes/box-redraw-one-dash-to-two]

[corpus fixture: treeview/box-first-branch-leading-text]

[fixture: treeview/branch-prefixes/box-redraw-opening-quote-in-prefix]

[corpus fixture: treeview/box-description-branch]

[fixture: treeview/branch-prefixes/box-redraw-directive-in-prefix-keep]

[fixture: treeview/branch-prefixes/box-redraw-selected-semicolon-keep]

[fixture: treeview/branch-prefixes/box-redraw-non-init-directive-keep]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-multiline-directive-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-mixed-root-redraw-all-branches]

[fixture: treeview/branch-prefixes/box-redraw-explicit-multiple-roots]

[fixture: treeview/branch-prefixes/box-redraw-branch-no-dashes]

[fixture: treeview/branch-prefixes/box-redraw-unselected-semicolon-content]

[fixture: treeview/branch-prefixes/box-redraw-mixed-roots]

[fixture: treeview/branch-prefixes/box-redraw-siblings-after-subtree]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-name]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-common]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-opener]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-annotation]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-icon]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-description]

[fixture: treeview/annotation-lines/box-redraw-join-overwritten-in-order]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/annotation-lines/box-redraw-joining-would-drop-mode]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[test: treeview/tabs/box-redraw-combined-zero-tabs]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/annotation-lines/box-redraw-joining-would-expose-value-branch]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/semicolons/protected-row-body]

[fixture: treeview/decorations/opener-owner]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

### Decorations

Redraw each ordinary outer decoration once as the guide continuing toward the
next node, or as a blank line when no tree continues there. A vertical-only
decoration shows the branch continuing below its place; with none, there is no
guide to draw. Apply this at body, pending-name, annotation and opener-gap
owners; moved blanks join the following gap's single-blank placement, including
before its first trivia item, and edge blanks follow Final newline. When a
prefixed annotation moves inline, its decorations remain after the joined node
line, before the continuing tree, as the box-tree correction of
[rule 3](./printed-form.md#3-a-spelling) redraws each box character where the
tree that mermaid.js reads has it: the annotation adds no child node, so its
branch would show a child that the tree does not have. This replaces stale
verticals, heavy lines and dash-only shapes with the tree's continuation. Where
the printed text would have no box character outside its decorations, so that
only they would keep it a box diagram, the diagram has no branch to draw: every
one of them goes, and the text is printed with indentation, its statements one
level below the header, as [rule 3](./printed-form.md#3-a-spelling) gives the
indentation form. `─` on a line between the nodes `R` and `S` leaves the blank
line of a removed decoration between them. A box character that the printed text
loses does not count: a branch written before a `title`, an `accTitle`, or an
`accDescr` line is removed, and mermaid.js leaves a line that then starts with
one of these words out of the mode test, so that the `─` of `title a─b` selects
no box mode either. mermaid.js draws the written and the printed form the same
in every version that counts and accepts them (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
In such a text, where a quoted name or the block of an `accDescr` holds a line
of nothing but `│`, `┃`, and whitespace, one decoration stays, the first, and
the others go. A decoration that stays in the gap before an `accDescr` opener
keeps that whole gap; the rest of the block and the body are formatted as usual,
so that only that gap stays as written. mermaid.js draws such a line of a value
in indentation mode and leaves it out in box mode, so that some of the versions
that count draw another name or description where the only selector of a text
that holds such a line is deleted (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where another line of a quoted name or of the block of an `accDescr` holds a box
character, that line keeps the text a box diagram, so that no decoration is
needed for it. Keep value-owned decoration spans unchanged. Shared trivia on a
decoration line invokes body retention rather than deletion.

[fixture: treeview/decorations/sole-selectors-removed] [fixture:
treeview/decorations/value-box-line-keeps-box-mode] [fixture:
treeview/decorations/value-bar-line-one-selector-kept] [fixture:
treeview/decorations/value-heavy-bar-line-one-selector-kept] [fixture:
treeview/decorations/prefixed-title-value-bar-line-one-selector-kept] [fixture:
treeview/decorations/block-box-line-keeps-box-mode] [fixture:
treeview/decorations/prefixed-title-selectors-removed] [fixture:
treeview/decorations/prefixed-accessibility-selectors-removed] [fixture:
treeview/decorations/prefixed-annotation-selectors-removed] [fixture:
treeview/decorations/prefixed-annotation-box-character-keeps-box-mode] [fixture:
treeview/decorations/explicit-empty-description-trivia] [fixture:
treeview/decorations/pending-name-before-first-root] [fixture:
treeview/decorations/review159-sole-opener-selector-line-rule-semicolon]

[fixture: treeview/decorations/review159-sole-opener-selector]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-block]

[fixture: treeview/decorations/review159-sole-opener-selector-inline-directive]

[fixture: treeview/decorations/review159-sole-opener-selector-directive-line]

[fixture: treeview/decorations/review159-sole-opener-selector-comment]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-line]

[test: treeview/decorations/review159-sole-opener-selector-ls]

[test: treeview/decorations/review159-sole-opener-selector-ps]

[fixture: treeview/decorations/review159-sole-opener-selector-value-prefix]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/decorations/value-owner-bar-whitespace]

[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]

[fixture: treeview/decorations/acc-descr-bar-line-sole-selector-opener-gap]

[fixture:
treeview/decorations/acc-descr-bar-whitespace-sole-selector-after-block]

[test: treeview/decorations/box-redraw-decoration-comment-region-ps]

[corpus fixture: treeview/box-decoration-trailing-body]

[corpus fixture: treeview/box-decoration-pending-name-gap]

[corpus fixture: treeview/box-decoration-before-annotation]

[corpus fixture: treeview/box-decoration-before-block-open]

[corpus fixture: treeview/box-quoted-decoration]

[corpus fixture: treeview/box-block-decoration]

[corpus fixture: treeview/box-decoration-only]

[corpus fixture: treeview/box-mode-dash-only]

[fixture: treeview/decorations/body-owner]

[fixture: treeview/decorations/pending-owner]

[fixture: treeview/decorations/annotation-owner]

[fixture: treeview/decorations/opener-owner]

[fixture: treeview/decorations/value-owner]

[corpus fixture: treeview/ast-decoration-internal-and-body]

[corpus fixture: treeview/box-decoration-preamble-body]

[corpus fixture: treeview/box-decoration-annotation-gap]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[corpus fixture: treeview/box-unicode-decoration]

Input (escaped): `"treeView-beta\na\n\u2502\n\u2514\u2500 :::x\n"`.

Output
([decorations/annotation-owner-output.mmd](../tests/fixtures/treeview/decorations/annotation-owner-output.mmd)):

```mmd
treeView-beta
a
│
└─ :::x
```

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/decorations/box-redraw-decoration-end]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/decorations/value-owner]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]

[fixture: treeview/decorations/box-redraw-decoration-directive-line]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[corpus fixture: treeview/box-tail-decoration-directive-line]

[corpus fixture: treeview/box-tail-decoration-selected-semicolon]

[corpus fixture: treeview/box-tail-decoration-comment-line]

[corpus fixture: treeview/box-tail-decoration-empty-line]

[corpus fixture: treeview/box-tail-decoration-ls]

[corpus fixture: treeview/box-tail-decoration-ps]

[corpus fixture: treeview/box-tail-decoration-empty-block]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

### Indentation

In indentation mode read the forest from AST children, including file parents.
Print roots at one configured step and children one step beyond their parent.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts the roots one
configured level below the header, as Prettier prints the lines inside a block.
A child stands deeper, since indentation determines parentage.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) puts a child one
level below its parent, as Prettier prints the lines of a nested YAML mapping
one level below their key. A space step is `max(1, tabWidth)`; useTabs uses one
tab.

[fixture: treeview/indentation/indent-irregular]

[fixture: treeview/indentation/indent-file-parent]

[fixture: treeview/indentation/indent-pop]

[fixture: treeview/indentation/indent-first-deep]

[fixture: treeview/indentation/indent-multiple-roots]

[fixture: treeview/indentation/indent-duplicate-empty]

[fixture: treeview/indentation/indent-config-four]

[fixture: treeview/indentation/indent-config-zero]

[corpus fixture: treeview/nested-child-directive-line]

[corpus fixture: treeview/nested-child-directive-unindented]

[corpus fixture: treeview/nested-child-selected-semicolon]

[corpus fixture: treeview/nested-child-comment-line]

[corpus fixture: treeview/nested-child-empty-line]

[corpus fixture: treeview/nested-child-ls]

[corpus fixture: treeview/nested-child-ps]

[corpus fixture: treeview/nested-child-empty-block]

Input (escaped): `"treeView-beta\nR\n A\n  B\n"`.

Options: `{"tabWidth":4}`.

Output
([indentation/indent-config-four-output.mmd](../tests/fixtures/treeview/indentation/indent-config-four-output.mmd)):

```mmd
treeView-beta
    R
        A
            B
```

### Carried indentation

Use the AST hierarchy, which already accounts for assigned indentation, to move
a run after a quote, class, icon or whitespace-only line once to the next node's
planned position, across comments, directives, blank lines and decoration. In
box mode it becomes a branch position, while the old gap run disappears;
indentation mode still uses its configured step. Branch-line tails already
excluded by the lexical reading do not carry, but the later lines of a name in
quotes written over lines are no branch line: the run after its closing quote
carries, and a directive or a comment that follows it touches the quote where
the next node is given a branch. A blank line, a comment line, or a directive
line between the name and the next node, a second directive, a name over two
lines without a line of `│`, and a deeper node change nothing of this. A name on
one line has its branch on the line where it ends, also where the node has
children, so the run before a directive that follows it stays. This preserves
parentage without adding a second indentation run. Fixed or value-owned source
boundaries follow Branch prefixes.

A `;` that the line rule ignores and that stays after a quote or a class does
not stop the carry. The run before the `;`, after it, or before a comment or a
directive that follows it moves the same way, and comment lines, blank lines and
directive lines may lie between. Newlines are hidden to mermaid.js, so it
rejects a second run on the next line after a run that follows a quote or a
class, also when a `;` that the line rule ignores lies between
([Indentation and lines](../../spec/docs/diagrams/treeview.md#indentation-and-lines)).

[corpus fixture: treeview/gram-quoted-tail-space-next-indent] [corpus fixture:
treeview/gram-class-tail-space-next-indent] [corpus fixture:
treeview/gram-quoted-ignored-semicolon-tail-space-next-indent]

The `;`, the comment and the directive then touch each other and the node.

[fixture: treeview/carried-indentation/carry-quote-semicolon-comment] [fixture:
treeview/carried-indentation/carry-quote-semicolon-directive] [fixture:
treeview/carried-indentation/carry-quote-run-before-semicolon] [fixture:
treeview/carried-indentation/carry-class-semicolon] [fixture:
treeview/carried-indentation/carry-quote-semicolon-lines] [fixture:
treeview/carried-indentation/carry-quote-semicolon-directive-line] [fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-directive]
[fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-class-directive]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-comment]
[fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-blank-line]
[fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-comment-line]
[fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-directive-line]
[fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-two-directives]
[fixture:
treeview/carried-indentation/box-redraw-carry-name-over-lines-two-lines]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-nested]
[fixture:
treeview/carried-indentation/box-redraw-name-on-one-line-with-children-directive-run-kept]
[test:
treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-crlf]
[fixture: treeview/carried-indentation/carry-quote]

[fixture: treeview/carried-indentation/carry-class]

[fixture: treeview/carried-indentation/carry-icon]

[fixture: treeview/carried-indentation/carry-space-line]

[fixture: treeview/carried-indentation/carry-tab-line]

[fixture: treeview/carried-indentation/carry-comment]

[corpus fixture: treeview/box-tail-decoration-carry]

[corpus fixture: treeview/box-tail-branch-no-carry]

[corpus fixture: treeview/box-tail-trim-directive-inline]

[corpus fixture: treeview/box-tail-trim-directive-line]

[corpus fixture: treeview/box-tail-trim-selected-semicolon]

[corpus fixture: treeview/box-tail-trim-unselected-semicolon]

[corpus fixture: treeview/box-tail-trim-comment-line]

[corpus fixture: treeview/box-tail-trim-empty-line]

[corpus fixture: treeview/box-tail-trim-ls]

[corpus fixture: treeview/box-tail-trim-ps]

[corpus fixture: treeview/box-tail-trim-empty-block]

[corpus fixture: treeview/box-tail-decoration-directive-inline]

[corpus fixture: treeview/box-tail-decoration-directive-line]

[corpus fixture: treeview/box-tail-decoration-selected-semicolon]

[corpus fixture: treeview/box-tail-decoration-unselected-semicolon]

[corpus fixture: treeview/box-tail-decoration-comment-line]

[corpus fixture: treeview/box-tail-decoration-empty-line]

[corpus fixture: treeview/box-tail-decoration-ls]

[corpus fixture: treeview/box-tail-decoration-ps]

[corpus fixture: treeview/box-tail-decoration-empty-block]

Input (escaped): `"treeView-beta\nR :::hot   \nC\n"`.

Output
([carried-indentation/carry-class-output.mmd](../tests/fixtures/treeview/carried-indentation/carry-class-output.mmd)):

```mmd
treeView-beta
  R :::hot
    C
```

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[corpus fixture: treeview/box-tail-decoration-carry]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/modes/box-redraw-indent-kept-mode]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/tabs/box-redraw-branch-excluded-tail-trim]

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

In box mode a run that stands before a comment, or before a directive on a line
without a branch, disappears when the next node is given a branch, and the
comment or the directive touches what stands before it: adding a space before
the comment is rejected in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
`"a" %% c`, `─`, and `"b"` print `"a"%% c`, `│`, and `└── "b"`, and
`├── "a" %% c`, `│`, and `"b"` print `├── "a"%% c`, `│`, and `└── "b"`. The same
holds after a class or an icon, with a tab or two spaces before the comment,
with a directive and a comment together, and where a blank line, one comment
line or more, an indented comment line, or a directive line lies between. A
comment after the `─` line leaves the line in its place and gives the branch to
it: the `└──` stands before the `─` and not before `"b"`: `"a" %% c`, `─ %% n`,
and `"b"` print `"a"%% c`, `└── ─ %% n`, and `"b"`. The branch follows the
treeView exception to [rule 3](./printed-form.md#3-a-spelling): it is redrawn
from the tree that mermaid.js reads, on the row of the node that it marks. The
space before a directive on a line with a branch stays where no comment follows
it on the line: `├── "a" %%{x}%%`, `─`, and `"b"` print `├── "a" %%{x}%%`, `│`,
and `└── "b"`. The space before the directive follows
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) for spaces and tabs,
as Prettier prints `x = 1;  /* c */` as `x = 1; /* c */`. Where a comment
follows, the spaces before the directives and between them go too, since
mermaid.js removes the directives and those spaces join the run after the quote,
and the form that keeps them is rejected: `├── "a" %%{x}%% %% c`, `─`, and `"b"`
print `├── "a"%%{x}%%%% c`, `│`, and `└── "b"`, and two directives print
`├── "a"%%{x}%%%%{y}%%%% c`. A node that ends the text, a node named `End`, and
a node named `}` are given the branch in the same way. A line that holds a `;`
that the line rule ignores, as in `"a" ## style:#x; %% c`, stays as written:
without the whitespace after the `;`, mermaid.js draws it otherwise. Where the
line has no branch, the `─` line after it stays as written too. A line where a
directive and a comment end the text with no node after them stays as well:
`├── "a" %%{x}%%` and `%% c` print `└── "a" %%{x}%%` and `%% c`. Joining the
comment to the line, as `└── "a" %%{x}%%%% c`, is rejected by mermaid.js, so the
comment stays on a line of its own. The node is the last child, so its `├` is
redrawn as `└`, as the exception of a treeView to
[rule 3](./printed-form.md#3-a-spelling) says.

[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-and-decoration]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-on-branch-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-without-decoration]
[fixture:
treeview/carried-indentation/box-redraw-run-before-directive-and-decoration]
[fixture:
treeview/carried-indentation/box-redraw-run-before-directive-and-comment]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-after-class]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-tab]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-blank-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-comment-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-directive-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-nested-branches]
[fixture:
treeview/carried-indentation/box-redraw-run-before-directive-on-branch-line-kept]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-icon]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-two-spaces]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-indented-comment-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-decoration-node-named-comment-mark]
[fixture:
treeview/carried-indentation/box-redraw-run-before-directive-comment-comment-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-directives-comment-on-branch-line]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-two-comment-lines]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-end-of-text]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-node-named-end]
[fixture:
treeview/carried-indentation/box-redraw-run-before-comment-node-named-brace]
[fixture:
treeview/carried-indentation/box-redraw-run-before-ignored-semicolon-comment-mark-kept]
[fixture:
treeview/carried-indentation/box-redraw-run-before-two-ignored-semicolons-comment-mark-kept]
[fixture:
treeview/carried-indentation/box-redraw-run-before-directive-comment-line-at-end-kept]
[test: treeview: a quote in box mode, U+2028, and a comment before the next line
of the box] [test: treeview: a quote in box mode, U+2029, and a directive before
the next line of the box]

### Tabs

Ordinary indentation still counts each space or tab once and uses its configured
positive step. Box structure instead always uses four-column space cells,
independently of useTabs and tabWidth, including zero. Keep tabs in authored
values. Existing branch lines retain their tab-expansion reading; adding a
branch to a previously branchless value line or removing a common or annotation
prefix can change tab or trailing-whitespace reading and therefore retains the
body. This separates structural drawing from authored value spelling.

[fixture: treeview/tabs/tabs-mixed]

[fixture: treeview/tabs/tabs-output]

[fixture: treeview/tabs/tabs-equal-count]

[corpus fixture: treeview/box-tab-quoted]

[corpus fixture: treeview/box-tab-name]

[corpus fixture: treeview/box-branchless-tab-preserved]

[fixture: treeview/tabs/value-tab]

[fixture: treeview/tabs/branch-tab]

[corpus fixture: treeview/box-only-branch-content-tab]

[corpus fixture: treeview/space-indent-nbsp]

Input (escaped): `"treeView-beta\na\n\t\u2514\u2500 b\tc\n"`.

Output
([tabs/branch-tab-output.mmd](../tests/fixtures/treeview/tabs/branch-tab-output.mmd)):

```mmd
treeView-beta
a
└── b	c
```

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[corpus fixture: treeview/box-tab-quoted]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[fixture: treeview/tabs/box-redraw-branch-excluded-tail-trim]

[test: treeview/tabs/box-redraw-combined-zero-tabs]

[fixture: treeview/modes/box-redraw-indent-kept-mode]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

### Statements one per line

Split ordinary nodes into separate lines in source order in both modes, using
AST children to read their parents. Swapping two quoted root nodes in
indentation mode changes the drawing. Swapping two quoted sibling nodes on the
same physical line in box mode changes the drawing. In box mode redraw their
branches from that forest, including several quoted nodes on one physical line;
this makes the visible parentage match the reading rather than preserving a
misleading shared row. Quote-looking text inside a bare name stays name text.
Retain the body when shared source row boundaries or changed value tabs, tails
or newly exposed leading Unicode whitespace prevent safe splitting, as described
in Branch prefixes.

A line that holds a `;` of its own and only nodes is split like any other where
the line rule ignores the same `;` once each node has its own line. A `;` that
the line rule ignores after a closed directive, between two nodes, is left out
where it is the only `;` of the line, and the nodes are split: mermaid.js drops
that `;`, and the split lines that keep it after the directive are drawn
differently. A `;` that touches the last node of a line of several nodes is a
node of its own that stays on the line of that node: `"a" "b";` is split into
`"a"` and `"b";`. The line stays whole where a node that is a `;` alone stands
anywhere else, or, without its directives, a name starts with `;` and a space or
a tab, since a bare `;` would stand as a node on a line of its own, and where a
U+2028 or U+2029 follows a `;` that mermaid.js ignores. A tree without branch
characters also keeps the line of `"a" "b";` whole where a node that is not
indented follows the `;`, on that line or on a later one: mermaid.js reads the
`;` as a node that is not indented, so such a node would become its child once
printed with indentation.

[fixture:
treeview/statements-one-per-line/review159-box-quoted-line-rule-semicolon]
[fixture: treeview/semicolons/box-rows-split] [fixture:
treeview/semicolons/box-rows-split-after-a-directive-line] [fixture:
treeview/semicolons/box-rows-split-with-a-directive-in-a-name] [fixture:
treeview/semicolons/box-rows-split-before-a-name-that-starts-with-a-semicolon]
[fixture:
treeview/semicolons/rows-split-at-an-ignored-semicolon-after-a-directive]
[fixture: treeview/semicolons/rows-split-before-a-semicolon-node] [fixture:
treeview/semicolons/indented-rows-split-before-a-semicolon-node] [fixture:
treeview/semicolons/indented-rows-kept-before-an-unindented-node] [corpus
fixture: treeview/tail-class-semicolon] [fixture:
treeview/semicolons/rows-kept-with-a-semicolon-node-apart] [fixture:
treeview/semicolons/rows-split-with-a-directive-between] [fixture:
treeview/semicolons/rows-kept-before-a-semicolon-name-with-a-directive] [test:
treeview/semicolons/rows-kept-with-a-separator-after-an-ignored-semicolon]
[fixture:
treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

In a tree with branch characters, a `;` that stays on the line of the node
before it takes no branch, and the branches of the other nodes are drawn as if
it were not there: `└─ "a" "b";` is printed as `├── "a"` and `└── "b";`. A node
that mermaid.js reads as the child of that `;` stands one level under its line.

[fixture: treeview/semicolons/box-rows-split-without-a-root] [fixture:
treeview/semicolons/box-rows-split-with-children-of-a-semicolon]

A node that follows a description block written on one line, with a character of
a box drawing (`─`, `━`, `│`, `┃`, `└`, `┗`, `├`, or `┣`) after the block, stays
on that line, and the block keeps its braces. mermaid.js does not look for these
characters on the line of the block, and on a line of its own it reads them as
branches: the name `a├── b` of `accDescr {d}"a├── b"` would become `b"`.

[fixture:
treeview/statements-one-per-line/box-character-after-description-block-kept]
[fixture:
treeview/statements-one-per-line/box-character-after-description-block-in-box-drawing-kept]
[fixture:
treeview/statements-one-per-line/box-character-after-description-block-semicolon-kept]

[fixture: treeview/statements-one-per-line/review159-box-quoted-two]

[fixture: treeview/statements-one-per-line/review159-box-quoted-three]

[fixture: treeview/statements-one-per-line/review159-box-quoted-wide-gap]

[fixture: treeview/statements-one-per-line/review159-box-quoted-class]

[fixture: treeview/statements-one-per-line/review159-box-quoted-forest]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unbranched-root]

[fixture:
treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture: treeview/statements-one-per-line/review159-box-quoted-directive-line]

[fixture:
treeview/statements-one-per-line/review159-box-quoted-unselected-semicolon]

[fixture:
treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-comment-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-line]

[test: treeview/statements-one-per-line/review159-box-quoted-ls]

[test: treeview/statements-one-per-line/review159-box-quoted-ps]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-block]

[test: treeview/tabs/review159-box-multiple-value-tab-retained]

[test: treeview/trailing-whitespace/review159-box-multiple-owned-tail-retained]

[fixture: treeview/statements-one-per-line/adjacent-quoted]

[fixture: treeview/statements-one-per-line/spaced-quoted]

[fixture: treeview/statements-one-per-line/quoted-bare]

[fixture: treeview/statements-one-per-line/icon-suffix-node]

[fixture: treeview/statements-one-per-line/bare-own-quotes]

[fixture: treeview/statements-one-per-line/class-suffix-quoted-node]

[fixture: treeview/statements-one-per-line/class-suffix-punctuation-node]

[corpus fixture: treeview/gram-inline-bare]

[corpus fixture: treeview/annotation-icon-suffix]

[corpus fixture: treeview/annotation-class-punctuation]

[corpus fixture: treeview/gram-inline-quoted]

In box mode, move directives between nodes that split onto separate lines to a
directive-only line at column one, immediately before the next node. This also
applies when the next node is a bare name or an unbranched root, and at each
split of three or more nodes. Keeping directives outside branches prevents a
visible shift and keeps later passes free to redraw the tree.

[fixture:
treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture:
treeview/statements-one-per-line/review159-split-directive-quoted-bare]

[fixture:
treeview/statements-one-per-line/review159-split-directive-bare-quoted]

[fixture:
treeview/statements-one-per-line/review159-split-directive-three-nodes]

[fixture: treeview/statements-one-per-line/review159-split-directive-deep]

[fixture:
treeview/statements-one-per-line/review159-split-directive-redraw-again]

[test: treeview split directives remain redrawable]

Input (escaped): `"treeView-beta\nroot\n├── \"a\" %%{x}%% \"b\"\n└── c\n"`.

Output
([statements-one-per-line/review159-box-quoted-inline-directive-output.mmd](../tests/fixtures/treeview/statements-one-per-line/review159-box-quoted-inline-directive-output.mmd)):

```mmd
treeView-beta
root
├── "a"
%%{x}%%
└── "b"
    └── c
```

Preserve the directive order for a run of multiple directives. Swapping two
`init` directives that set the same option changes the SVG. The same placement
applies with or without spaces on either side of the run; breaks inside a
directive stay inside that directive. On a directive-only line created by such a
split, remove spaces and tabs between directives: putting a space between the
directives is rejected in some of the versions that count (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
Where the directive touches the unit on each side, mermaid.js puts the unit
after it at the top level (in `root`, `├── "a"%%{x}%%"b"`, and `└── c`, the node
`b` is a node of the top level with the child `c`), so the unit after the
directive stands with no prefix: a prefix before it would put `b` under `root`
and change the Db and the drawing.

[fixture: treeview/statements-one-per-line/review159-split-directives-touching]

[fixture:
treeview/statements-one-per-line/touching-directives-between-rows-stay-touching]

[fixture: treeview/statements-one-per-line/review159-split-directives-spaced]

[fixture: treeview/statements-one-per-line/review159-split-directives-three]

[test: treeview/statements-one-per-line/review159-split-directives-tab]

[fixture: treeview/statements-one-per-line/review159-split-directive-touching]

[fixture: treeview/statements-one-per-line/review159-split-directive-left-space]

[fixture:
treeview/statements-one-per-line/review159-split-directive-right-space]

[fixture: treeview/statements-one-per-line/review159-split-directive-multiline]

Existing directive-only lines, comment lines and blank lines retain their gap
placement around the split. An empty description block in the common preamble
does not change this directive placement.

[fixture: treeview/statements-one-per-line/review159-split-directive-own-line]

[fixture:
treeview/statements-one-per-line/review159-split-directive-comment-line]

[fixture:
treeview/statements-one-per-line/review159-split-directives-comment-line]

[fixture: treeview/statements-one-per-line/review159-split-directive-empty-line]

[fixture:
treeview/statements-one-per-line/review159-split-directives-empty-line]

[fixture:
treeview/statements-one-per-line/review159-split-directive-empty-block]

[fixture:
treeview/statements-one-per-line/review159-split-directives-empty-block]

Keep the body where a `;` keeps its line whole, as above, and where a value
leads with U+2028 or U+2029 once split. Comment regions held inside a value stay
in that value while an intervening directive before it takes the separate line.
In indentation mode keep the existing placement of a leading directive with its
node. A closed directive in the gap of units that formatting splits stands alone
on a line at column one, in both modes, as
[Directives between two statements](./compatibility.md#directives-between-two-statements)
says. It does not touch the prefix of the next unit: in box mode a prefix that
crosses a directive makes the whole body retained as written under
[Branch prefixes](#branch-prefixes), and later passes would no longer redraw the
tree. With a space between the directive and the prefix, mermaid.js draws
another figure. Where a directive that is not closed follows in that gap, it
takes what follows it: the indentation mode prints the directives at the start
of the line of the next unit, at its depth, and box mode prints them on a line
of their own with nothing between them, since the whitespace would indent the
branch of the next unit.

[fixture:
treeview/statements-one-per-line/directive-before-an-unclosed-one-moves-with-the-node]

[fixture:
treeview/statements-one-per-line/box-directive-before-an-unclosed-one-touches]

[fixture:
treeview/statements-one-per-line/box-directive-before-an-unclosed-one-and-a-carried-run]

[fixture:
treeview/statements-one-per-line/touching-directives-before-an-unclosed-one-stay-touching]

[fixture:
treeview/statements-one-per-line/box-touching-directives-before-an-unclosed-one-stay-touching]

[fixture:
treeview/statements-one-per-line/review159-split-directive-selected-semicolon]

[fixture:
treeview/statements-one-per-line/review159-split-directives-selected-semicolon]

[fixture:
treeview/statements-one-per-line/review159-split-directive-unselected-semicolon]

[fixture:
treeview/statements-one-per-line/review159-split-directives-unselected-semicolon]

[test: treeview/statements-one-per-line/review159-split-directive-ls]

[test: treeview/statements-one-per-line/review159-split-directives-ls]

[test: treeview/statements-one-per-line/review159-split-directive-ps]

[test: treeview/statements-one-per-line/review159-split-directives-ps]

[test: treeview/statements-one-per-line/review159-split-directive-region-ls]

[test: treeview/statements-one-per-line/review159-split-directives-region-ls]

[test: treeview/statements-one-per-line/review159-split-directive-region-ps]

[test: treeview/statements-one-per-line/review159-split-directives-region-ps]

[fixture:
treeview/statements-one-per-line/review159-split-directive-indent-control]
[fixture: treeview/statements-one-per-line/directive-split-indent-right-space]
[fixture: treeview/statements-one-per-line/directive-split-indent-left-space]

Input (escaped): `"treeView-beta\n\"A\"\"B\"'C'\n"`.

Output
([statements-one-per-line/adjacent-quoted-output.mmd](../tests/fixtures/treeview/statements-one-per-line/adjacent-quoted-output.mmd)):

```mmd
treeView-beta
  "A"
  "B"
  "C"
```

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[corpus fixture: treeview/box-tail-collision-unselected-semicolon]

[fixture: treeview/semicolons/protected-row-body]

Without branch characters, a node that starts with a whitespace character other
than a space or a tab (U+2028, U+2029, a no-break space, and the others that
`String.prototype.trim` removes), after another node on its line, stays on its
line, and the body is printed as written, when a comment follows that
whitespace, with only whitespace, line breaks, and directives between:
mermaid.js draws a node there, named by the whitespace, or by the whitespace and
the `%%` after it, while on a line of its own the whitespace belongs to a
comment line, which takes it with the whitespace and line breaks before its
`%%`, and no node is drawn. At the end of its line before a directive, or with
no comment after it, the node is split from the node before it like any other
node. [Rule 2](./printed-form.md#2-a-gap-of-a-kind-that-prettier-does-not-have)
gives these nodes separate lines, as
[flowchart](./flowchart.md#statements-one-per-line) prints each statement on a
line of its own.

[test: treeview/statements-one-per-line/separator-node-before-comment-ls]

[test: treeview/statements-one-per-line/separator-node-before-comment-ps]

[test: treeview/statements-one-per-line/separator-node-at-line-end]

[test:
treeview/statements-one-per-line/whitespace-node-before-comment-no-break-space]

[test:
treeview/statements-one-per-line/whitespace-node-before-comment-ideographic-space]

[test:
treeview/statements-one-per-line/whitespace-node-at-line-end-before-comment-line]

[test:
treeview/statements-one-per-line/whitespace-node-at-line-end-before-separator-comment-line]

[test:
treeview/statements-one-per-line/whitespace-node-at-line-end-before-directive-line]

### Annotation gaps

Use one ASCII space before an ordinary same-line annotation. Its required
positive leading gap distinguishes an annotation from name text. Keep authored
internal name whitespace. A directive beside an annotation is placed as under
[Directives](./flowchart.md#directives); beside a comment or a hidden form,
preserve contact or separation on each side instead of applying the plain-gap
rule there. The whitespace inside a name that is not quoted stays because some
of the versions that count draw another figure without it (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: treeview/annotation-gaps/annotation-outer] [fixture:
treeview/annotation-gaps/directive-beside-annotation]

[fixture: treeview/annotation-gaps/annotation-quoted]

[fixture: treeview/annotation-gaps/annotation-bare-owned-gap]

[corpus fixture: treeview/directive-icon-parts-parts]

[corpus fixture: treeview/directive-description-start]

[corpus fixture: treeview/directive-class-value-parts]

Input (escaped): `"treeView-beta\nR   text   :::hot\n"`.

Output
([annotation-gaps/annotation-bare-owned-gap-output.mmd](../tests/fixtures/treeview/annotation-gaps/annotation-bare-owned-gap-output.mmd)):

```mmd
treeView-beta
  R   text :::hot
```

### Repeated annotations

Keep every class, icon and description occurrence in order, including
overwritten assignments and empty resets. Moving a later class, icon or
description annotation into a description changes the drawing.

[fixture: treeview/repeated-annotations/repeat-class]

[fixture: treeview/repeated-annotations/repeat-icon]

[fixture: treeview/repeated-annotations/repeat-mixed]

[fixture: treeview/repeated-annotations/repeat-desc]

[fixture: treeview/repeated-annotations/repeat-desc-empty]

[corpus fixture: treeview/annotation-description-repeat-lines]

[corpus fixture: treeview/annotation-description-repeat-empty]

[corpus fixture: treeview/db-repeat-class]

[corpus fixture: treeview/db-repeat-icon]

Input (escaped): `"treeView-beta\nR :::first :::last\n"`.

Output
([repeated-annotations/repeat-class-output.mmd](../tests/fixtures/treeview/repeated-annotations/repeat-class-output.mmd)):

```mmd
treeView-beta
  R :::first :::last
```

### Annotation lines

In indentation mode move an annotation of a later line onto its owner's line,
with one separating space, where only whitespace stands before it on the node,
no earlier description does, and mermaid.js ignores the same `;` with the text
from the name of the node to the annotation on one line: `root` with `:::c` on
the next line prints as `root :::c`, the form that box mode prints for a node
and its annotation. Every other later-line annotation keeps its line and is
aligned with its owner, retaining positive leading whitespace; an annotation
after such a one joins its line under the same conditions, also there with the
`;` read from the name of the node, so `## x:#y;` after `:::a` stays on its line
under a node `"style"`. For a root's later-line annotation,
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this alignment
one level below the header, as Prettier prints all lines inside a block at that
level.

[fixture: treeview/annotation-lines/later-annotations-joined] [fixture:
treeview/annotation-lines/later-class-after-a-comment-kept] [fixture:
treeview/annotation-lines/later-annotation-kept-under-the-line-rule] [fixture:
treeview/annotation-lines/later-annotations-joined-after-a-kept-one] [fixture:
treeview/annotation-lines/later-annotation-after-a-kept-one-under-the-line-rule]

In box mode move a branch-prefixed annotation onto its owner's line, in source
order with one separating space, only when no earlier description and no
intervening comment, directive, selected semicolon or comment region prevents
it. Retain the whole body otherwise, including when joining exposes a branch in
a value, changes value tabs or loses box mode. An annotation moved after an
existing `##` description would be read as description text; a comment between
it and the node must keep its place. When an annotation starts a retained
physical line after a joining comment region or removed directive, align its
leading spaces with the owner's name column, with a minimum of one space. That
positive width is required for Mermaid to read class, icon and description
markers as annotations rather than name text, even when the physical LF
disappears from its logical line. A truly separate indentation-only logical line
in a box diagram is rejected. Joining removes a false child branch: an
annotation on its own line needs a branch in a box diagram, although it adds no
child node; replacing it with a vertical guide creates a vertical-bar node.
Preserve all repeated classes, icons and descriptions. Swapping two
branch-prefixed class annotations of one node changes the SVG. Swapping two
branch-prefixed description annotations of one node changes the drawing.

[test: treeview/annotation-lines/empty-description-after-unrelated-region-ls]

[test: treeview/annotation-lines/empty-description-after-unrelated-region-ps]

[test: treeview/annotation-lines/review159-region-line-rule-semicolon]

[test: treeview/annotation-lines/review159-region-class-ls-four]

[test: treeview/annotation-lines/review159-region-class-ps-four]

[test: treeview/annotation-lines/review159-region-class-ls-one]

[test: treeview/annotation-lines/review159-region-class-ps-one]

[test: treeview/annotation-lines/review159-region-class-ls-tab]

[test: treeview/annotation-lines/review159-region-class-ps-tab]

[test: treeview/annotation-lines/review159-region-icon-ls-four]

[test: treeview/annotation-lines/review159-region-icon-ps-four]

[test: treeview/annotation-lines/review159-region-icon-ls-one]

[test: treeview/annotation-lines/review159-region-icon-ps-one]

[test: treeview/annotation-lines/review159-region-icon-ls-tab]

[test: treeview/annotation-lines/review159-region-icon-ps-tab]

[test: treeview/annotation-lines/review159-region-description-ls-four]

[test: treeview/annotation-lines/review159-region-description-ps-four]

[test: treeview/annotation-lines/review159-region-description-ls-one]

[test: treeview/annotation-lines/review159-region-description-ps-one]

[test: treeview/annotation-lines/review159-region-description-ls-tab]

[test: treeview/annotation-lines/review159-region-description-ps-tab]

[test: treeview/annotation-lines/review159-region-unbranched-root-class-ls]

[test: treeview/annotation-lines/review159-region-unbranched-root-icon-ps]

[test:
treeview/annotation-lines/review159-region-unbranched-root-description-ls]

[test: treeview/annotation-lines/review159-region-forest-class-ps]

[test: treeview/annotation-lines/review159-region-forest-icon-ls]

[test: treeview/annotation-lines/review159-region-forest-description-ps]

[test: treeview/annotation-lines/review159-region-unprefixed-quoted-ls]

[test: treeview/annotation-lines/review159-region-quoted-class-ls]

[test: treeview/annotation-lines/review159-region-quoted-icon-ps]

[test: treeview/annotation-lines/review159-region-quoted-description-ls]

[test: treeview/annotation-lines/review159-region-repeated-classes-ps]

[test: treeview/annotation-lines/review159-region-directive-inline]

[test: treeview/annotation-lines/review159-region-protected-semicolon]

[test: treeview/annotation-lines/review159-region-unselected-semicolon]

[test: treeview/annotation-lines/review159-region-empty-block]

[test:
treeview/annotation-lines/review159-region-value-prefix-and-protected-row]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ls]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ps]

[fixture: treeview/annotation-lines/later-class-keep]

[fixture: treeview/annotation-lines/later-icon-keep]

[fixture: treeview/annotation-lines/later-description-keep]

[corpus fixture: treeview/ast-annotation-prefixes]

[corpus fixture: treeview/annotation-comment-gap]

[fixture: treeview/annotation-lines/later-class-align-to-owner]

[fixture: treeview/annotation-lines/later-class-after-multiline]

[fixture: treeview/annotation-lines/annotation-comment-gap-aligned]

[fixture: treeview/annotation-lines/after-multiline]

[fixture: treeview/annotation-lines/comment-boundary]

[corpus fixture: treeview/box-annotation-prefix]

Input (escaped): `"treeView-beta\n\"head\n tail\"\n    :::X\n"`.

Output
([annotation-lines/after-multiline-output.mmd](../tests/fixtures/treeview/annotation-lines/after-multiline-output.mmd)):

```mmd
treeView-beta
  "head
 tail" :::X
```

[fixture: treeview/annotation-lines/box-redraw-repeat-prefixed-annotations-kept]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[corpus fixture: treeview/box-annotation-prefix]

[corpus fixture: treeview/box-comment-indent-carry]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-icon]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-description]

[fixture: treeview/annotation-lines/box-redraw-join-overwritten-in-order]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[test: treeview/annotation-lines/box-redraw-join-description-ls]

[test: treeview/annotation-lines/box-redraw-join-description-ps]

[fixture:
treeview/annotation-lines/box-redraw-joining-would-expose-value-branch]

[fixture: treeview/annotation-lines/box-redraw-joining-would-drop-mode]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[corpus fixture: treeview/box-decoration-annotation-gap]

[fixture: treeview/annotation-lines/box-redraw-vertical-is-a-node]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

### Annotation components

Print ordinary class components as `:::Name` and icon components as
`icon(reference)`, including `icon()` and `icon(:file)`. `:::` modifies the one
name beside it, so no space stands between them, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives. Keep
class/reference spelling. Compact marker padding groups the class visually;
icon-internal whitespace is not grammar. A directive between a name and a
component, or between two components, is placed as under
[Directives](#directives).

[fixture: treeview/annotation-components/class-post-marker]

[fixture: treeview/annotation-components/class-one-char]

[fixture: treeview/annotation-components/class-hyphen-case]

[fixture: treeview/annotation-components/icon-empty]

[fixture: treeview/annotation-components/icon-leading-colon]

[corpus fixture: treeview/directive-class-value-parts]

[corpus fixture: treeview/directive-icon-parts-parts]

[fixture: treeview/annotation-components/icon-marker-directive]

[fixture: treeview/annotation-components/class-directive]

[fixture: treeview/annotation-components/icon-directive]

[fixture: treeview/annotation-components/directive-between-components]

[corpus fixture: treeview/icon-word-open-semicolon]

[corpus fixture: treeview/icon-name-close-semicolon]

[corpus fixture: treeview/icon-name-close-directive]

Input (escaped): `"treeView-beta\nentry :::%%{wrap}%%  X\n"`.

Output
([annotation-components/class-directive-output.mmd](../tests/fixtures/treeview/annotation-components/class-directive-output.mmd)):

```mmd
treeView-beta
  entry :::%%{wrap}%%X
```

### Descriptions

One space stands between `##` and the text of a description, whether the spaces
and tabs there were many, or none: `##   text` and `##text` are printed
`## text`, since mermaid.js trims them from the description and draws the same
figure, and [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one
space on each side of another mark between two things, here the node and its
description. The spaces and tabs at the end of the description go for the same
reason (see [Trailing whitespace](#trailing-whitespace)). Keep the rest of the
description literal, including LS/PS, percent text and apparent annotation
syntax. The spaces and tabs at the end of a description are trimmed by
mermaid.js without changing the figure, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) selects a line
without that tail. Percent text and annotation-looking text after `##` stay in
the description because treating them as separate comments or annotations
changes the drawing. Null stays null. Internal whitespace changes can change the
description. The gap before `##` follows Annotation gaps.

[corpus fixture: treeview/tail-description-comment] [corpus fixture:
treeview/db-description-absorbs-annotations]

[fixture: treeview/descriptions/description-padding] [fixture:
treeview/descriptions/description-touches-marker]

[fixture: treeview/descriptions/description-empty]

[fixture: treeview/descriptions/description-space-only]

[fixture: treeview/descriptions/description-marker-text]

[corpus fixture: treeview/text-description-ls]

[corpus fixture: treeview/config-security-level-other]

[corpus fixture: treeview/text-description-ps]

[corpus fixture: treeview/tail-description-comment]

[corpus fixture: treeview/directive-description-middle]

Input (escaped): `"treeView-beta\nR ##\n"`.

Output
([descriptions/description-empty-output.mmd](../tests/fixtures/treeview/descriptions/description-empty-output.mmd)):

```mmd
treeView-beta
  R ##
```

### Names

Keep complete bare-name and StringLiteral source spans: empty names,
backslashes, internal whitespace, the whitespace inside quotes, HTML/entity
spelling and directory slashes; only the spaces and tabs at the end of a bare
name at the end of a line go (see [Trailing whitespace](#trailing-whitespace)).
Empty quoted names, literal backslashes, HTML and entity spellings remain in
node names because removing or rewriting them changes the drawing, and
whitespace inside quotes remains because some of the versions that count draw
the form with a run as one space differently (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A bare name's final slash selects a directory, so dropping it selects a file.
Under [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), spaces and
tabs at the end of a bare name's line are removed, where mermaid.js already
trims them without changing the figure. For a bare name, `A   B` stays instead
of `A B`, since some of the versions that count draw the two forms differently
(see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
A string between `'` is printed between `"`, unless its text holds a `'`, a `"`,
a line break, U+2028, U+2029, a backquote, `#`, or `<` (see
[Spellings that are drawn the same](./compatibility.md#spellings-that-are-drawn-the-same)),
and `singleQuote` is not read. A string also stays between `'` where mermaid.js
would read the added `"` as part of an HTML attribute (see
[Strings between `"`](./compatibility.md#strings-between-)). Quoting a padded
bare directory can change its name and file/directory type. A name in quotes
keeps its quotes, since some versions that count read a name in quotes only (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[corpus fixture: treeview/db-empty-names] [corpus fixture:
treeview/db-quote-conversion] [corpus fixture: treeview/db-quoted-space] [corpus
fixture: treeview/html-double] [corpus fixture: treeview/entity-double] [corpus
fixture: treeview/db-directory-trailing-space]

[fixture: treeview/names/quoted-name-kept] [fixture:
treeview/names/single-quote-sensitive-kept] [fixture:
treeview/names/name-quote-tail] [fixture: treeview/names/name-bare-tail]
[fixture: treeview/names/name-bare-internal]

[fixture: treeview/names/name-quote-tail]

[fixture: treeview/names/name-single]

[fixture: treeview/names/name-escape]

[fixture: treeview/names/name-empty]

[corpus fixture: treeview/html-double]

[corpus fixture: treeview/entity-double]

[corpus fixture: treeview/entity-bare]

[corpus fixture: treeview/html-bare]

[corpus fixture: treeview/db-directory-trailing-space]

Input (escaped): `"treeView-beta\nA   B\n"`.

Output
([names/name-bare-internal-output.mmd](../tests/fixtures/treeview/names/name-bare-internal-output.mmd)):

```mmd
treeView-beta
  A   B
```

### Multiline values

Keep quoted-name continuation columns, internal blank lines, LS/PS and enclosed
box spellings as authored. Only the node's first line receives the planned head.
Determine the first positive branch column from the new outer heads and
unchanged value-owned prefixes in written order. If any enclosed prefix's
`4 * (round(column / width) + 1)` changes, retain the complete body. Changing
the outer branch width from six spaces to four changes the drawing in some of
the versions that count; a fixed source span alone cannot protect its
indentation from an external width change (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: treeview/multiline-values/multiline-keep]

[fixture: treeview/multiline-values/multiline-blank]

[test: treeview/multiline-values/ls-value]

[test: treeview/multiline-values/ps-value]

[corpus fixture: treeview/box-multiline-quoted]

[corpus fixture: treeview/box-multiline-name-tail-trim]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[corpus fixture: treeview/box-trim-string-closing-quote]

Input (escaped): `"treeView-beta\n'first\n\n last'\n"`.

Output
([multiline-values/multiline-blank-output.mmd](../tests/fixtures/treeview/multiline-values/multiline-blank-output.mmd)):

```mmd
treeView-beta
  'first

 last'
```

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

### Title

Keep common statements in their preamble and source order. Swapping two
`accTitle` lines, two `accDescr` lines, or two `accDescr` blocks in the preamble
changes the accessible text. Use shared `title value` with trimmed exterior
common whitespace, or bare `title` for null/whitespace-only values, printing a
run of spaces and tabs inside the text as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).
Where only directives follow the text of a title, they are printed with one
space before each that has spaces or tabs before it, and the spaces and tabs
after the last one are left out (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)):
`title T  %%{x}%%  ` is printed `title T %%{x}%%`, and
`title T  %%{x}%%  %%{y}%%  ` is printed `title T %%{x}%% %%{y}%%`. A comment
after the last directive stands after one space where spaces or tabs separate
them (`title T  %%{x}%%  %% c` is printed `title T %%{x}%% %% c`).
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches the
last directive has that space too: `title T  %%{x}%%%% c` is printed
`title T %%{x}%% %% c`. The whitespace between them is printed as the second
table below gives (a no-break space keeps the line as written,
`T %%{x}%%\u00a0%% c`). The other forms of a title with a directive, and the
forms of an `accTitle:` and an `accDescr:` line (see
[Accessibility lines](#accessibility-lines)), are printed as the table below
gives: `%%{x}%%` and `%%{y}%%` are directives, `\u00a0` is a no-break space, and
the other `\u` forms are the characters of that number.

| Written after the keyword | `title `                | `accTitle: `            | `accDescr: `            |
| ------------------------- | ----------------------- | ----------------------- | ----------------------- |
| `T  %%{x}%%  `            | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T  %%{x}%%  %%{y}%%  `   | `T %%{x}%% %%{y}%%`     | `T %%{x}%% %%{y}%%`     | `T %%{x}%% %%{y}%%`     |
| `T  %%{x}%%  %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T  %%{x}%%%% c`          | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T %%{x}%%  U  %%{y}%%  ` | `T %%{x}%%  U  %%{y}%%` | `T %%{x}%%  U  %%{y}%%` | `T %%{x}%%  U  %%{y}%%` |
| `T %%{x}%% U  `           | `T %%{x}%% U`           | `T %%{x}%% U`           | `T %%{x}%% U`           |
| `T %%{x}%%\u00a0`         | as written              | as written              | as written              |
| `T %%{x}%%\u3000`         | as written              | as written              | as written              |
| `T %%{x}%%\u2003`         | as written              | as written              | as written              |
| `T %%{x}%%\u0085`         | as written              | as written              | as written              |
| `T %%{x}%%\u2028`         | as written              | as written              | as written              |
| `T %%{x}%%\u2029`         | as written              | as written              | as written              |
| `T %%{x}%%;`              | as written              | as written              | as written              |
| `T %%{x}%%\t`             | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u00a0%%{x}%%`          | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2028%%{x}%%`          | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2028%%{x}%%  `        | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2029%%{x}%%  `        | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u0085%%{x}%%  `        | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       |
| `T\u3000%%{x}%%`          | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2003%%{x}%%`          | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2029%%{x}%%`          | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u0085%%{x}%%`          | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       |
| `T %%{x}%%\u00a0%% c`     | as written              | as written              | as written              |
| `T %%{x}%%\u3000%% c`     | as written              | as written              | as written              |
| `T %%{x}%%\t%% c`         | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T %%{x}%%  %% c`         | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T\t%%{x}%%`              | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\t%%{x}%%\t`            | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `%%{x}%%  T  `            | `%%{x}%% T`             | `%%{x}%% T`             | `%%{x}%% T`             |
| `%%{x}%% T`               | as written              | as written              | as written              |
| `%%{x}%%\tT`              | `%%{x}%% T`             | `%%{x}%% T`             | `%%{x}%% T`             |
| `%%{x}%%\u00a0T`          | `%%{x}%% T`             | as written              | as written              |
| `%%{x}%%\u3000T`          | `%%{x}%% T`             | as written              | as written              |
| `%%{x}%%\u2003T`          | `%%{x}%% T`             | as written              | as written              |
| `%%{x}%%  T\u00a0`        | `%%{x}%% T`             | `%%{x}%% T\u00a0`       | `%%{x}%% T\u00a0`       |
| `%%{x}%%\u2028T`          | as written              | as written              | as written              |
| `%%{x}%%\u2029T`          | as written              | as written              | as written              |
| `%%{x}%%\u0085T`          | `%%{x}%% \u0085T`       | `%%{x}%% \u0085T`       | `%%{x}%% \u0085T`       |
| `%%{x}%%  T\u2028`        | `%%{x}%% T`             | `%%{x}%% T\u2028`       | `%%{x}%% T\u2028`       |
| `%%{x}%%  T\u0085`        | `%%{x}%% T\u0085`       | `%%{x}%% T\u0085`       | `%%{x}%% T\u0085`       |
| `%%{x}%%  %%{y}%%  T  `   | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%  %%{y}%%  T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%%%{y}%%  T  `     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%  %%{y}%%T  `     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%% %%{y}%%T`        | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%%%{y}%%T`         | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%  `               | `%%{x}%%`               | `%%{x}%%`               | `%%{x}%%`               |
| `%%{x}%%\t`               | `%%{x}%%`               | `%%{x}%%`               | `%%{x}%%`               |
| `%%{x}%%  %%{y}%%  `      | `%%{x}%%  %%{y}%%`      | `%%{x}%%  %%{y}%%`      | `%%{x}%%  %%{y}%%`      |

After the text, a tab after the last directive is left out like spaces, and a
no-break space, U+3000, U+2003, U+0085, U+2028, U+2029, a `;`, and text after it
stay (`T %%{x}%%\u00a0` stays as written, and of `T %%{x}%%  U  %%{y}%%  `, with
text after a directive that follows the text, only the spaces at the end are
left out). The whitespace before the last directive is printed as the second
table below gives. A title that starts with one directive and holds text after
it is printed with one space after the directive, and loses the whitespace at
its end, but for a U+2028 and a U+2029 after the directive, which stay, and a
U+0085 at the end, which stays; a U+0085 after the directive has the one space
before it. An `accTitle:` or `accDescr:` line has one space after the directive
there too, but where a no-break space, a U+3000, or a U+2003 stands after the
directive, which stays as written. It loses the spaces and tabs at its end, and
keeps any other character there, such as a no-break space, a U+3000, a U+2028,
and a U+0085. A title or such a line that starts with two directives and holds
text after them has one space between them and one after the second, and loses
the spaces and tabs at its end, whether or not the two touch
(`title %%{x}%%%%{y}%%  T  ` is printed `title %%{x}%% %%{y}%% T`). The
directive is a block comment between the keyword and the text, and Prettier
prints one space on each side of a block comment between two things (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).
A title of directives and spaces or a tab only keeps the whitespace between its
directives as written, and loses the whitespace at its end.

[fixture: title/title-directives-end-blanks-dropped] [test:
treeview/title/directive-end-two-spaces] [test:
treeview/title/directive-end-tab] [test: treeview/title/directive-end-comment]
[test: treeview/title/directive-end-two-directives] [test:
treeview/title/directive-end-u00a0] [test: treeview/title/directive-end-u3000]
[test: treeview/title/directive-end-u2003] [test:
treeview/title/directive-end-u2028] [test: treeview/title/directive-end-u2029]
[test: treeview/title/directive-end-u0085] [test:
treeview/title/directive-end-semicolon] [test:
treeview/title/directive-end-text-touching] [test:
treeview/title/directive-end-text-after-space] [test:
treeview/title/directive-only-two-spaces-kept] [test:
treeview/title/directive-only-tab-kept] [test:
treeview/title/directives-u3000-between-kept] [test:
treeview/title/directive-u3000-trailing-spaces-kept] [test:
treeview/title/directive-then-text-gap-kept] [test:
treeview/title/directive-end-comment-touching] [test:
treeview/title/directive-leading-then-text-spaces] [test:
treeview/title/directive-leading-then-text-space] [test:
treeview/title/directive-text-between-directives-kept] [test: treeview: the
whitespace beside a directive in a title] [test: treeview: the whitespace beside
a directive in an accTitle line] [test: treeview: the whitespace beside a
directive in an accDescr line] [test: treeview: each whitespace character before
the last directive of a title and of an accessibility line]

The whitespace before the last directive of a title, an `accTitle:` line, and an
`accDescr:` line is printed alike, as the table below gives, by what follows the
directive. `{w}` is the whitespace written between the text `T` and the last
directive, and in the last row between the directive and a comment. The columns
are the characters it is: a tab; a no-break space or another whitespace
character that is no space, tab, or line separator (U+000B, U+000C, U+1680,
U+2000 to U+200A, U+202F, U+205F, U+3000, and U+FEFF); a U+2028 or a U+2029; and
a U+0085, which is no whitespace of the specification.

| Written after the keyword | A tab               | A no-break space and the like | U+2028, U+2029     | U+0085                    |
| ------------------------- | ------------------- | ----------------------------- | ------------------ | ------------------------- |
| `T{w}%%{x}%%`             | `T %%{x}%%`         | `T %%{x}%%`                   | `T %%{x}%%`        | `T\u0085 %%{x}%%`         |
| `T{w}%%{x}%%  `           | `T %%{x}%%`         | `T %%{x}%%`                   | `T %%{x}%%`        | `T\u0085 %%{x}%%`         |
| `T{w}%%{x}%%\t`           | `T %%{x}%%`         | `T %%{x}%%`                   | `T %%{x}%%`        | `T\u0085 %%{x}%%`         |
| `T{w}%%{x}%%%% c`         | `T %%{x}%% %% c`    | `T %%{x}%% %% c`              | as written         | `T\u0085%%{x}%% %% c`     |
| `T{w}%%{x}%% %% c`        | `T %%{x}%% %% c`    | as written                    | as written         | as written                |
| `T{w}%%{x}%%%%{y}%%`      | `T %%{x}%%%%{y}%%`  | `T %%{x}%%%%{y}%%`            | `T %%{x}%%%%{y}%%` | `T\u0085 %%{x}%%%%{y}%%`  |
| `T{w}%%{x}%% %%{y}%%`     | `T %%{x}%% %%{y}%%` | as written                    | as written         | `T\u0085 %%{x}%% %%{y}%%` |
| `T{w}%%{x}%%;`            | as written          | as written                    | as written         | as written                |
| `T{w}%%{x}%% U`           | as written          | as written                    | as written         | as written                |
| `T %%{x}%%{w}%% c`        | `T %%{x}%% %% c`    | as written                    | as written         | as written                |

A U+2028 or a U+2029 before the last directive, or between it and a comment,
ends the line for what follows the title where a comment follows it. Where the
line right after the comment lines holds text, as a node does, the line after
the title is not indented, as the comment takes it in, and the title stays as
written (`title T\u2028%%{x}%%%% c` and the line `R` under it, which is no node,
are printed as they are, `R` at column one). Where that line holds none — an
empty line, a line of spaces, a line of a directive, or the end of the text —
the title ends before the character, the whitespace beside it is left out, and
what follows it is printed on lines of its own (see
[A comment line after U+2028 or U+2029](./compatibility.md#a-comment-line-after-u2028-or-u2029)):
`title T\u2028%%{x}%%%% c` is printed `title T` and `%%{x}%%%% c` on the next
line, and `title T %%{x}%%\u2028%% c` as `title T %%{x}%%` and `%% c`. A second
U+2028 or U+2029 between the directive and the comment puts the comment on a
line of its own after the directive (`title T`, a U+2028, `%%{x}%%`, a U+2029,
and `%% c` are printed `title T`, `%%{x}%%`, and `%% c` on three lines). A
U+0085 before the character is no whitespace and stays at the end of the title
line. A U+0085 after the first U+2028 or U+2029, outside the directives and up
to the comment, is a character of the text, so the U+2028 or U+2029 stands
inside the text, where a whitespace character that is no space or tab stays (see
[A text that the tree holds whole](./printed-form.md#a-text-that-the-tree-holds-whole)),
and the line is printed as written but for the one space that a comment touching
the directive gets (with nothing after the line, the run between the directive
and the comment is printed as that paragraph says). A line of two directives
with whitespace between them after the comment lines keeps the title as written
where no statement follows it, and in a diagram of box lines also where one
does, since a treeView rejects it on a line of its own.

Where the last directive holds a line break or a `;` (`%%{init: {`, a line
break, and `}}%%`, or `%%{init: {a;b}}%%`), the table gives the forms with
nothing after the directive and with a comment or a second directive that
touches it, while the forms with spaces or a tab after it, and with a comment or
a second directive after a space, stay as written, whatever stands before the
directive.

A run of several whitespace characters before the last directive follows the
column of the characters in it that are no space or tab, and a run of spaces and
tabs only follows the first column, for a run whose other characters are all of
one column (`T`, a space, a no-break space, and `%%{x}%%%% c` are printed
`T %%{x}%% %% c`, and `T`, a space, a U+2028, and `%%{x}%%` are printed
`T %%{x}%%`). In the row with a second directive after a space, a tab right
before the first directive in a run with a U+2028 or a U+2029 is printed as one
space, as the spaces between the two directives are, and the U+2028 or U+2029
stays (`T`, a U+2028, a tab, and `%%{x}%% %%{y}%%` are printed `T`, the U+2028,
a space, and `%%{x}%% %%{y}%%`).

A run that holds a tab and characters of the column of the no-break space (among
them U+3000) or of U+0085 is printed in a title and in an `accDescr:` line with
each run of spaces and tabs in it as one space where a tab alone becomes one
space (`T`, a tab, a no-break space, and `%%{x}%% %% c` are printed `T`, a
space, a no-break space, and `%%{x}%% %% c`), and in an `accTitle:` line with
each run of two or more spaces and tabs, and the run just before the directive,
as one space (`T`, a tab, a no-break space, and `%%{x}%% %% c` stay as written,
and `T`, a no-break space, a tab, and `%%{x}%% %% c` are printed `T`, a no-break
space, a space, and `%%{x}%% %% c`). In all three lines the whole run becomes
one space where the column of its other characters prints one space, as the
paragraph above gives for a run of one column, and the run stays as written
before a `;` and before text. A tab before a U+0085 stays in an `accTitle:`
line, and a tab after it becomes one space. An `accDescr:` line with a tab
before a U+0085 is printed as a title is (`accDescr: T`, a tab, and U+0085 are
printed `accDescr: T`, a space, and U+0085): its Db has the tab where the
printed line has a space, which mermaid.js draws the same (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)).

Between the last directive and a comment, with no U+2028 or U+2029 before the
directive and a statement right after the line, a run of spaces and tabs is
printed as one space, and a run that holds another whitespace character stays as
written, a tab in it included (`T`, `%%{x}%%`, a tab, a no-break space, and
`%% c` are not changed). Where no line that holds text follows, the first U+2028
or U+2029 of such a run that no U+0085 follows ends the line: it is left out
with the spaces and tabs before it and the whitespace after it, and the comment
goes on a line of its own (`title T %%{x}%%`, a U+2028, two spaces, and `%% c`
are printed `title T %%{x}%%` and `%% c`). Where a U+0085 follows the character,
the run stays as written.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[test: treeview: the whitespace before the last directive, with nothing after
it] [test: treeview: the whitespace before the last directive, with spaces after
it] [test: treeview: the whitespace before the last directive, with a tab after
it] [test: treeview: the whitespace before the last directive, with a comment
that touches it] [test: treeview: the whitespace before the last directive, with
a comment after a space] [test: treeview: the whitespace before the last
directive, with a second directive that touches it] [test: treeview: the
whitespace before the last directive, with a second directive after a space]
[test: treeview: the whitespace before the last directive, with a semicolon
after it] [test: treeview: the whitespace before the last directive, with text
after a space] [test: treeview: the whitespace between the last directive and a
comment] [test: treeview: a run between the last directive and a comment] [test:
treeview: a run between the last directive and a comment where the line is the
last statement of the text] [test: treeview: a U+2028 or U+2029 before the last
directive of a title, with nothing or an empty line after it] [test: treeview: a
U+2028 or U+2029 before the last directive of a title, with a comment line after
it] [test: treeview: a U+2028 or U+2029 before the last directive of a title,
with a statement after it, directly or after a comment line] [test: treeview: a
U+2028 or U+2029 before the last directive of a title, with a line of spaces
after it, or a line of a directive alone or after a space] [test: treeview: a
U+2028 or U+2029 and a U+0085 around the last directive of a title, with the
text ending] [test: treeview: the whitespace between the last directive and a
comment, with a U+2028 or U+2029 before the directive and a statement right
after the line] [test: treeview: the whitespace before the last directive where
the line is the last statement of the text] [test: treeview: a run of whitespace
before the last directive follows the column of its characters] [test: treeview:
a run of whitespace before the last directive follows the column of its
characters where the line is the last statement of the text] [test: treeview: a
run that holds a tab and other whitespace before the last directive] [test:
treeview: a run that holds a tab and other whitespace before the last directive
where the line is the last statement of the text] [test: treeview: the
whitespace around a last directive that holds a line break or a semicolon, with
nothing or a mark that touches it after it] [test: treeview: the whitespace
around a last directive that holds a line break or a semicolon, with spaces or a
tab after it, or a mark after a space]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs between `title` and a nonempty value, as Prettier prints
`return  x` as `return x;`. Follow AST boundaries for `titlex` and
`title"node"`: mermaid.js reads them as an empty title followed by the node `x`
or `node`, and a space before the node would make it the text of the title and
take it out of the tree. Title still stays written when the summary omits it. A
`;` that the line rule ignores before the first character of the value is a gap
item whether one whitespace character or more comes before it: `title  ;T` and
`title ;T` are printed alike.

[fixture: treeview/semicolons/ignored-semicolon-title-value-second-space]
[fixture: treeview/title/title-prefix] [fixture:
treeview/title/title-quoted-next]

A `title` with no text, written with whitespace before a directive or a comment
on its line, is printed with one space before the first of them, whether the
whitespace is one character or more, a tab, or, before a directive, a space and
a U+2028 or U+2029 (a title of whitespace only is a bare `title`), and with none
where nothing is written between the keyword and the directive: `title`, a
space, and `%%{init: {}}%%` is printed as it is, and `title`, three spaces, and
`%%{init: {}}%%` as the first. A U+2028 or U+2029 before a comment that joins
the next line (`title`, two spaces, the character, and `%% c`, with a row after
it) keeps the line as written, since replacing U+2028 with an ASCII space
changes the drawing. The one whitespace character after the keyword is part of
the keyword to mermaid.js, so a title with no text ends at its keyword, and that
character is a gap of the line like the whitespace after a title with text.

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`.

[fixture: title/bare-title-directive-one-space] [fixture:
title/bare-title-directive-spaces] [fixture: title/bare-title-directive-tab]
[fixture: title/bare-title-directive-touching] [fixture:
title/bare-title-comment-spaces] [fixture:
title/bare-title-unclosed-directive-spaces] [test:
treeview/title/bare-title-directive-space-and-line-separator] [test:
treeview/title/bare-title-directive-space-and-paragraph-separator] [test:
treeview/title/bare-title-directive-spaces-and-line-separator] [test:
treeview/title/bare-title-comment-after-line-separator-kept] [fixture:
treeview/title/title-shared]

[fixture: treeview/title/title-bare]

[fixture: treeview/title/title-empty-separator]

[fixture: treeview/title/title-prefix]

[fixture: treeview/title/title-quoted-next]

[fixture: treeview/title/title-quote-owned]

[fixture: treeview/title/title-repeated]

[corpus fixture: treeview/box-common-prefix]

[fixture: treeview/title/common-order-all-four]

[fixture: treeview/title/common-bare-title-separator-tab]

[fixture: treeview/title/title-percent-boundary]

[corpus fixture: treeview/common-title-comment-gap]

[corpus fixture: treeview/common-title-directive-gap]

[corpus fixture: treeview/common-title-empty-gap]

[corpus fixture: treeview/directive-title-parts]

[corpus fixture: treeview/directive-title-space-parts]

[corpus fixture: treeview/semicolon-title-parts]

[corpus fixture: treeview/text-title-ls]

[corpus fixture: treeview/text-title-ps]

[corpus fixture: treeview/common-repeat-empty]

[corpus fixture: treeview/common-title-percent-boundary]

Input (escaped): `"treeView-beta\ntitle\t\nR\n"`.

Output
([title/common-bare-title-separator-tab-output.mmd](../tests/fixtures/treeview/title/common-bare-title-separator-tab-output.mmd)):

```mmd
treeView-beta
  title
  R
```

### Accessibility lines

Use shared `accTitle: value` and `accDescr: value`: colon touching the keyword,
one space before trimmed nonempty values, no trailing space for empty values.
The colon gives the diagram its one accessibility title or description, so it
touches the keyword and has one space before a nonempty value. An empty value
ends at the colon without line-end whitespace. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), these are the forms
of a key's colon for spaces and tabs and of a line end. Print a run of spaces
and tabs inside the value of an `accDescr` or of an `accTitle` as one space (see
[Runs of whitespace in a text that are drawn the same](./compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same)),
but keep a tab that stands alone in an `accTitle`, since the tooltip shows it.

[fixture: treeview/accessibility-lines/acc-title-single-tab-kept]

Retain brace-looking line values and trivia boundaries. The common converter
permits these equivalent outer gaps. Braces after `accDescr:` stay as
description characters because reading them as block delimiters changes the
accessible text. Never borrow text from the next line. Where only directives
follow the text of an `accTitle:` or `accDescr:` line, they are printed as after
the text of a title (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)):
`accTitle: T  %%{x}%%  ` is printed `accTitle: T %%{x}%%`,
`accDescr: T  %%{x}%%  %% c` is printed `accDescr: T %%{x}%% %% c`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives one space for
spaces and tabs before a comment that stands after something on its line, as
Prettier prints `x = 1;   // c` as `x = 1; // c`. A comment that touches the
last directive has that space too: `accDescr: T  %%{x}%%%% c` is printed
`accDescr: T %%{x}%% %% c`. In the ordinary `accTitle:` and `accDescr:` forms
that end with a directive, only line-end spaces and tabs follow it, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) selects their
removal. The table of [Title](#title) gives the other forms of these lines. They
are printed as a title is, but where an `accTitle:` or `accDescr:` value starts
with directives and holds text after them, the line keeps some whitespace
characters that a title loses, as that table gives (`accTitle: %%{x}%%  T\u00a0`
is printed `accTitle: %%{x}%% T\u00a0`).

[corpus fixture: treeview/space-acctitle-tab] [corpus fixture:
treeview/common-colon-block-priority]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped] [test:
treeview/accessibility-lines/acctitle-directive-end-two-spaces] [test:
treeview/accessibility-lines/acctitle-directive-end-comment] [test:
treeview/accessibility-lines/acctitle-directive-end-u00a0] [test:
treeview/accessibility-lines/acctitle-directive-end-text-after-space] [test:
treeview/accessibility-lines/acctitle-directive-only-two-spaces-kept] [test:
treeview/accessibility-lines/accdescr-directive-end-two-spaces] [test:
treeview/accessibility-lines/accdescr-directive-end-comment] [test:
treeview/accessibility-lines/accdescr-directive-end-u00a0] [test:
treeview/accessibility-lines/accdescr-directive-end-text-after-space] [test:
treeview/accessibility-lines/accdescr-directive-only-two-spaces-kept] [test:
treeview/accessibility-lines/acctitle-directive-u3000-kept] [test:
treeview/accessibility-lines/accdescr-directive-then-text-kept] [test:
treeview/accessibility-lines/acctitle-directive-end-tab] [test:
treeview/accessibility-lines/acctitle-directive-end-two-directives] [test:
treeview/accessibility-lines/acctitle-directive-end-u3000] [test:
treeview/accessibility-lines/acctitle-directive-end-u2003] [test:
treeview/accessibility-lines/acctitle-directive-end-u0085] [test:
treeview/accessibility-lines/acctitle-directive-end-u2028] [test:
treeview/accessibility-lines/acctitle-directive-end-u2029] [test:
treeview/accessibility-lines/acctitle-directive-end-semicolon] [test:
treeview/accessibility-lines/acctitle-directive-end-text-touching] [test:
treeview/accessibility-lines/acctitle-directive-end-comment-touching] [test:
treeview/accessibility-lines/acctitle-directive-leading-then-text-space-added]
[test:
treeview/accessibility-lines/acctitle-directive-text-between-directives-kept]
[test: treeview/accessibility-lines/accdescr-directive-end-tab] [test:
treeview/accessibility-lines/accdescr-directive-end-two-directives] [test:
treeview/accessibility-lines/accdescr-directive-end-u3000] [test:
treeview/accessibility-lines/accdescr-directive-end-u2003] [test:
treeview/accessibility-lines/accdescr-directive-end-u0085] [test:
treeview/accessibility-lines/accdescr-directive-end-u2028] [test:
treeview/accessibility-lines/accdescr-directive-end-u2029] [test:
treeview/accessibility-lines/accdescr-directive-end-semicolon] [test:
treeview/accessibility-lines/accdescr-directive-end-text-touching] [test:
treeview/accessibility-lines/accdescr-directive-end-comment-touching] [test:
treeview/accessibility-lines/accdescr-directive-leading-then-text-space-added]
[test:
treeview/accessibility-lines/accdescr-directive-text-between-directives-kept]
[fixture: treeview/accessibility-lines/acctitle-padding]

[fixture: treeview/accessibility-lines/accdescr-padding]

[fixture: treeview/accessibility-lines/acctitle-empty]

[fixture: treeview/accessibility-lines/accdescr-empty]

[fixture: treeview/accessibility-lines/accdescr-braces]

[test: treeview/accessibility-lines/acc-unicode-edge]

[fixture: treeview/accessibility-lines/acc-next-line]

[fixture: treeview/accessibility-lines/acc-inline-percent]

[fixture: treeview/accessibility-lines/acc-title-directive-value]

[fixture: treeview/accessibility-lines/acc-empty-next-directive]

[corpus fixture: treeview/common-acctitle-comment-gap]

[corpus fixture: treeview/common-acctitle-directive-gap]

[corpus fixture: treeview/common-acctitle-empty-gap]

[corpus fixture: treeview/common-accline-comment-gap]

[corpus fixture: treeview/common-accline-directive-gap]

[corpus fixture: treeview/common-accline-empty-gap]

[corpus fixture: treeview/directive-acctitle-parts]

[corpus fixture: treeview/semicolon-acctitle-parts]

[corpus fixture: treeview/text-acctitle-ls]

[corpus fixture: treeview/text-accline-ps]

Input (escaped): `"treeView-beta\naccDescr:\n%%{init: {}}%%\nR\n"`.

Output
([accessibility-lines/acc-empty-next-directive-output.mmd](../tests/fixtures/treeview/accessibility-lines/acc-empty-next-directive-output.mmd)):

```mmd
treeView-beta
  accDescr:
%%{init: {}}%%
  R
```

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

### Description blocks

Description blocks on one line follow
[A description block on one line](./compatibility.md#a-description-block-on-one-line),
also in a box, where the characters of the drawing before the keyword and
between the keyword and the `{` are redrawn, not printed. A block whose text
holds a character of the drawing, or whose opener gap the box keeps, stays a
block.

[fixture: treeview/modes/ordinary-block] [fixture:
treeview/modes/box-common-block-zero-column] [fixture:
treeview/modes/block-interior-active] [fixture:
treeview/description-blocks/box-redraw-remove-opener-prefixes] [fixture:
treeview/description-blocks/block-after-directive]

The box-character test reads the text after directives are removed, so a box
glyph inside a directive does not keep the braces.

[fixture: description-blocks/block-hidden-box-glyph]

Ordinary whitespace-only interiors become `{}`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives that for an
interior of spaces and tabs, as Prettier prints `x = { }` as `x = {}`. A `;`
that the line rule ignores is no text either; when its written source prevents
compaction, retain the `;` and use the empty block layout. A description block
before it on its line stays there: with the two blocks on lines of their own,
the `;` is description text, and every version that counts then gives the figure
another accessible description.

[fixture: description-blocks/block-empty] [fixture:
description-blocks/block-ignored-semicolon-interior]

For blocks that keep their braces, put one space between `accDescr` and `{`,
even when originally touching, to distinguish the keyword from its body.
`accDescr%%{init: {}}%%{│}` is printed `accDescr %%{init: {}}%% {│}`. Prettier
puts one space before the brace that opens a block, so spaces and tabs between
`accDescr` and `{` become one space under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark). Join plain opener
whitespace, align ordinary body lines one step inside the line that holds the
`{`, and preserve trivia contents.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this level:
mermaid.js reads these lines without their indentation, so they are lines inside
a block, one level deeper than the line that opens it. A separate `}` aligns
with the line that holds the `{`.
[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives this depth: it
puts the closing line at the level of the line that holds the `{`, as Prettier
prints the closing line of a block, and that line is the `accDescr` line or a
later line that the `{` stands on. Where a directive starts that later line, it
stands one level inside the statement, as a directive on a line of its own does;
where a comment or a directive stands on a line of its own before the `{`, the
line of the `{` stands at the level of that comment or directive (the
[forms decided under rule 4](./printed-form.md#forms-decided-under-rule-4) give
that level). Box mode is the exception to both: there the `{` and the `}` stand
at the level of the statement. Mermaid discards indentation after LF from the
description. The body uses the configured indentation, including tabs and the
positive minimum step at width zero. Where only [decorations](#decorations) made
the text a box diagram, the block stands as in indentation mode. In box mode
remove ordinary keyword/opener prefixes and place the common statement at column
one, while keeping the authored columns of every line of text of the body, the
first one included: indenting a plain physical line can make box syntax reject
it. A comment line and a directive line stand one level inside the line that
holds the `{`, as they do outside box mode. Value-owned box geometry still keeps
its complete brace span. The first effective `}` remains the closer. Unsafe
removal follows Branch prefixes, including common-value tabs. A mode selector
that stays in the opener gap keeps just that gap, as described in Decorations.
The whitespace before the `}` is no text, so the `}` stays aligned with the line
that holds the `{` in every pass, also after a comment line.

[fixture: treeview/description-blocks/brace-on-a-later-line-comment-only]
[fixture: treeview/description-blocks/brace-on-a-later-line] [fixture:
treeview/description-blocks/directive-starts-brace-line]

[fixture: treeview/description-blocks/box-body-first-line-kept] [fixture:
treeview/description-blocks/box-body-empty-line-first-dropped] [fixture:
treeview/description-blocks/box-body-comment-line-before-text] [fixture:
treeview/description-blocks/box-body-directive-line-before-text] [fixture:
treeview/description-blocks/box-body-directive-line-between-text] [fixture:
treeview/description-blocks/box-body-opener-after-comment]

[fixture: treeview/description-blocks/block-comment-line-after-the-text]

A block with one line of text on a line of its own follows
[A description block on one line](./compatibility.md#a-description-block-on-one-line)
too, also where the text has runs of spaces and tabs.

[fixture: treeview/description-blocks/block-text-on-its-own-line-runs-collapsed]
[fixture: treeview/description-blocks/geometry-with-opener-directive]

[fixture: treeview/decorations/review159-sole-opener-selector]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-block]

[fixture: treeview/decorations/review159-sole-opener-selector-inline-directive]

[fixture: treeview/decorations/review159-sole-opener-selector-directive-line]

[fixture: treeview/decorations/review159-sole-opener-selector-comment]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-line]

[test: treeview/decorations/review159-sole-opener-selector-ls]

[test: treeview/decorations/review159-sole-opener-selector-ps]

[fixture: treeview/decorations/review159-sole-opener-selector-value-prefix]

[fixture: treeview/description-blocks/block-empty]

[test: treeview/description-blocks/block-unicode-empty]

[fixture: treeview/description-blocks/block-touch]

[fixture: treeview/description-blocks/block-spaced]

[fixture: treeview/description-blocks/block-left-touch]

[fixture: treeview/description-blocks/block-right-touch]

[fixture: treeview/description-blocks/block-opener-newline]

[fixture: treeview/description-blocks/block-continuation]

[fixture: treeview/description-blocks/body-zero-width]

[fixture: treeview/description-blocks/block-directive-only]

[corpus fixture: treeview/common-block-comments]

[corpus fixture: treeview/common-block-first-close]

[corpus fixture: treeview/box-block-decoration]

[corpus fixture: treeview/box-block-tail-decoration-ascii-dash-control]

[fixture: treeview/description-blocks/block-native-percent-text]

[fixture: treeview/description-blocks/opener-directive]

[fixture: treeview/description-blocks/opener-comment]

[fixture: treeview/description-blocks/comment-only]

[fixture: treeview/description-blocks/empty-inline-directive]

[corpus fixture: treeview/block-physical-comment-line]

[corpus fixture: treeview/block-physical-empty-line]

[corpus fixture: treeview/block-physical-selected-semicolon]

[corpus fixture: treeview/block-physical-ls]

[corpus fixture: treeview/block-physical-ps]

[corpus fixture: treeview/block-physical-empty-description]

[corpus fixture: treeview/common-block-whitespace-raw]

[corpus fixture: treeview/common-block-quoted-close]

[corpus fixture: treeview/common-block-escaped-close]

[corpus fixture: treeview/common-block-directives]

[corpus fixture: treeview/semicolon-block-parts]

Input (escaped): `"treeView-beta\naccDescr {\n  first\n\n    second\n}\nR\n"`.

Output
([description-blocks/block-continuation-output.mmd](../tests/fixtures/treeview/description-blocks/block-continuation-output.mmd)):

```mmd
treeView-beta
  accDescr {
    first

    second
  }
  R
```

The spaces and tabs at the end of a comment line of the block are dropped, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) drops them after a
comment: mermaid.js removes the line before it reads the text.

[fixture: treeview/description-blocks/box-comment-line-spaces]

[fixture: treeview/description-blocks/box-directive-is-not-geometry]

[fixture: treeview/description-blocks/box-two-directives-line-aligned] [fixture:
treeview/description-blocks/box-directive-and-comment-line-aligned]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[fixture:
treeview/description-blocks/box-redraw-opener-prefix-with-directive-gap]

[fixture: treeview/description-blocks/box-redraw-opener-prefix-with-comment-gap]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-opener]

[fixture: treeview/decorations/opener-owner]

A line of text of a description block (`accDescr { … }`) may end in whitespace.
Every whitespace character at the end of a line of text is dropped but U+2028
and U+2029, since the figure of every version that counts is the same without
them (see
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
U+2029 is dropped with the whitespace beside it. Where a `;` that the line rule
ignores stands on the line that holds both `accDescr` and the `{`, the block
stays as written if a U+2028 or a U+2029 follows it on that line, or if another
`;`, with only whitespace and directives between them, stands before it. Where
only whitespace and directives follow a `;` that the line rule ignores up to a
`}` on its line, the whitespace before the `;` is not printed. The block stays
as written, though, after another `;` with only whitespace and directives
between them, and where a U+2028 or a U+2029 follows the `;`, or a whitespace
character other than a space or a tab stands between the `;` and a directive
after it. The block also stays as written where the line of the `}` holds a `;`
that the line rule ignores after another `;` with only whitespace and directives
between them. Where the block does not stay as written and no U+2028 or U+2029
stands in the whitespace before the `}`, one space stands before the `}` where
whitespace stood before it, and none where none did.

[test: accessibility blocks: treeview runs before an ignored semicolon that text
follows] [test: accessibility blocks: treeview runs before an ignored semicolon
in a text of two lines] [test: accessibility blocks: treeview runs before an
ignored semicolon that only a directive follows] [test: accessibility blocks:
treeview no-break space before a comment line is left out] [test: accessibility
blocks: treeview no-break space before a directive line after text is left out]
[test: accessibility blocks: treeview no-break space in a block printed with the
colon is left out] [test: accessibility blocks: treeview no-break space on the
line of the brace before a comment line] [fixture:
description-blocks/block-run-before-ignored-semicolon] [fixture:
description-blocks/block-trailing-whitespace] [fixture:
description-blocks/block-trailing-tab] [fixture:
description-blocks/block-trailing-before-comment-line] [fixture:
description-blocks/block-trailing-before-directive-line] [fixture:
description-blocks/block-trailing-before-closed-directive] [fixture:
description-blocks/block-trailing-semicolon] [fixture:
description-blocks/block-trailing-text-on-brace-line] [test: accessibility
blocks: treeview no-break-space-at-line-ends] [test: accessibility blocks:
treeview line-separator-at-the-end-of-a-block-on-one-line] [test: accessibility
blocks: treeview line-separator-after-the-opening-brace] [test: accessibility
blocks: treeview no-break-space-before-brace-one-space] [test: accessibility
blocks: treeview whitespace-before-line-separators-kept] [test: accessibility
blocks: treeview whitespace-at-the-end-of-the-text] [test: accessibility blocks:
treeview ignored-semicolon-on-the-brace-line-then-U+2028-kept] [test:
accessibility blocks: treeview
ignored-semicolon-after-another-on-the-brace-line-kept] [test: accessibility
blocks: treeview ignored-semicolon-after-another-with-the-brace-on-its-own-line]
[test: accessibility blocks: treeview
no-break-space-between-an-ignored-semicolon-and-a-directive-converted] [test:
accessibility blocks: treeview line joined by a comment line keeps its spaces]
[test: accessibility blocks: treeview line joined by a comment line before the
brace]

[Rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the empty lines
among the lines of text, as it does for the statements of a block: a run of them
is one empty line, and none stands at the start or at the end of the block, as
Prettier prints the statements of a function body.

[fixture: description-blocks/blank-line-run-collapsed] [fixture:
description-blocks/blank-lines-at-the-start-dropped] [fixture:
description-blocks/blank-lines-at-the-end-dropped]

### Comments

In indentation mode, align standalone comment lines with the next statement, or
the last statement at EOF, to show their association. A comment may move deeper
or shallower, including before a dedent; successive comments share the target
column even across blank lines. This follows the row Lines inside a block of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark): Prettier gives
comments and statements the same indentation inside `if (a) { … }`, including
across a blank line.

[fixture: treeview/comments/comment-standalone-aligned] [fixture:
treeview/comments/aligned-depths] [fixture: treeview/comments/aligned-final]
[fixture: treeview/comments/aligned-blank-lines]

The aligned forms include `%% text`, `%%!`, `%%!x`, `%%%`, and `%% {x}`. A line
of a `%%` followed only by spaces and tabs is printed as a `%%` with nothing
after it is, at column one.

[fixture: treeview/comments/aligned-forms] [fixture:
treeview/comments/comment-mark-spliced-directive]

Use the statement's configured indentation, including tabs and the positive
minimum step at tabWidth zero. Comments follow the statement indentation of
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier indents
`// before child` and `b();` alike inside `if (a) { … }`. The positive minimum
step keeps a child below its parent: `R` and `C` written without indentation are
two roots, drawn apart from the tree of `R` with its child `C`.

[fixture: treeview/comments/aligned-tabs] [fixture:
treeview/comments/aligned-zero]

Comments before the header or in a body without statements stand at column one.
The first column reads better than the written indentation, for the reasons that
[A comment line or a directive line before the header](./compatibility.md#a-comment-line-or-a-directive-line-before-the-header)
gives.

[fixture: treeview/comments/before-header] [fixture:
treeview/comments/only-comments]

In box mode, ordinary structural lines start at column one, before their
branches or guides. Comment lines also start there, rather than at the node's
name column: mermaid.js accepts indented comment lines, but shifting them would
misalign the starts of successive lines.

[fixture: treeview/comments/box-standalone]

Between statements, keep a line of only `%%`, a line starting with `%%{` without
being a directive, and a standalone directive at column one: mermaid.js rejects
the first two when indented in indentation mode, and with a standalone directive
indented, alone on its line and with no comment line after it, every version
that counts reads the next node as a child of the node before it, also after an
empty line, or rejects the text where no node follows (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
A comment that mermaid.js removes, on the line of the directive or on the line
after it, keeps the next node beside the node before it whether the directive is
indented or not. Such a line is indented like the comments around it, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) indents the lines
inside a block alike, also at the end of the text. A `%%` after a directive
keeps the spaces and tabs that alone follow it, since mermaid.js removes no `%%`
that a line break follows. A directive line stays at column one where the next
line that is not of directives alone holds a `%%` with nothing after it, also
where a comment line follows later: mermaid.js then keeps the indentation of the
directive line as a line of its own and rejects the text.

[fixture: treeview/comments/directive-line-before-a-bare-mark] [fixture:
treeview/comments/mark-with-spaces-after-a-directive]

mermaid.js does not remove a `%%` that, directives left out, nothing or a `{`
follows. After a directive, such a `%%` keeps touching it and the line stays at
column one: where the line is indented or a space stands before the `%%`,
mermaid.js reads the next node as a child of the node before it, or rejects the
text where no node follows.

[fixture: treeview/comments/bare-mark-after-a-directive-kept] [fixture:
treeview/comments/brace-after-a-mark-after-a-directive-kept]

A comment on the line of a node touches it as printed, also where a line of a
directive and a comment follows.

[fixture: treeview/comments/line-comment-before-a-directive-comment-line]

[fixture: treeview/comments/after-a-directive-on-its-line] [fixture:
treeview/comments/directive-lines-before-a-comment-line] [fixture:
treeview/comments/directive-comment-at-the-end-without-a-line-feed] [fixture:
treeview/comments/directive-line-before-a-directive-comment-line]

[fixture: treeview/comments/standalone-directive-empty-line-after] [fixture:
treeview/comments/standalone-directive-comment-on-its-line] [fixture:
treeview/comments/standalone-directive-comment-line-after]

[fixture: treeview/comments/comment-bare-native] [fixture:
treeview/comments/native-nonword] [fixture:
treeview/comments/unclosed-directive] [fixture:
treeview/comments/mixed-directives] [fixture: treeview/comments/native-final]
[fixture: treeview/comments/standalone-directive-column-one]

Comment lines around an empty description block or a semicolon-protected title
still align with the following statement. These comments follow the row Lines
inside a block of [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark):
Prettier indents a comment and the statement beside it alike, as with
`// before child` and `b();` inside `if (a) { … }`.

[fixture: treeview/comments/aligned-empty-description] [fixture:
treeview/comments/aligned-protected-title]

A comment that touches the text of a `title`, `accTitle:`, or `accDescr:` line
has one space before it too, as Prettier prints `x = 1;// c` as `x = 1; // c`,
and so does one that touches a description block that is
[printed as a line](./compatibility.md#a-description-block-on-one-line) with a
`:`. Elsewhere a comment that touches stays touching, since mermaid.js reads
whitespace there as indentation. So after the `}` of a description block that
keeps its braces, a comment stands against the `}`, also where the written text
has whitespace there.

[fixture: treeview/comments/kept-empty-block-comment-at-end-kept] [fixture:
treeview/comments/kept-empty-block-comment-before-node-kept] [fixture:
treeview/comments/kept-lines-block-comment-at-end-kept] [fixture:
treeview/comments/kept-lines-block-comment-before-node-kept] [fixture:
treeview/comments/kept-commented-block-comment-at-end-kept] [fixture:
treeview/comments/kept-commented-block-comment-before-node-kept] [fixture:
treeview/comments/kept-block-spaced-comment-joined] [fixture:
treeview/comments/semicolon-block-line-comment-spaced]

Keep inline comments on their line, preserving marks and contents, including
native LS/PS; spaces and tabs at the end of a comment line are dropped under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), except after a `%%`
with nothing else after it where
[A line of `%%` alone](./compatibility.md#a-line-of--alone) keeps them.

[test: treeview/comments/standalone-ls] [test: treeview/comments/standalone-ps]

A comment that touches the closing quote of a name stays touching it. Every
version of mermaid.js that counts reads whitespace between the quote and the
`%%` as the indentation of the next node, also after an empty line, so that this
node becomes a child of the name; it rejects the text where no node follows and
where the next node is indented (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).

[fixture: treeview/comments/comment-quoted-inline] [fixture:
treeview/comments/comment-quoted-inline-final] [fixture:
treeview/comments/comment-quoted-inline-blank-line] [fixture:
treeview/comments/comment-inline-carried] [corpus fixture:
treeview/tail-quoted-space-comment] [fixture:
treeview/comments/comment-quoted-inline-indented-next] [corpus fixture:
treeview/gram-quoted-tail-space-comment-end-of-text] [corpus fixture:
treeview/gram-quoted-tail-space-comment-next-indent]

Move meaningful indentation runs once to their assigned node. In a drawable box
diagram remove a native comment's structural prefix and draw that assigned
branch once on the node's name line. The comment is not a tree child. Percent
text inside names, descriptions or blocks stays value text; common joining
regions and unsafe prefix intersections follow body retention.

[fixture: treeview/comments/comment-standalone-aligned]

[fixture: treeview/comments/comment-bare-native]

[fixture: treeview/comments/comment-quoted-inline]

[fixture: treeview/comments/comment-inline-carried]

[fixture: treeview/comments/comment-native-carry]

[fixture: treeview/comments/comment-bare-is-value]

[fixture: treeview/comments/comment-description-is-value]

[corpus fixture: treeview/native-comment-ls]

[corpus fixture: treeview/comment-line-in-quotes]

[corpus fixture: treeview/box-comment-indent-carry]

[fixture: treeview/comments/comment-mark-spliced-directive]

[corpus fixture: treeview/comment-native-mark-directive]

[corpus fixture: treeview/native-comment-ps]

[corpus fixture: treeview/native-comment-closer-greedy]

[corpus fixture: treeview/comment-in-quotes]

[corpus fixture: treeview/common-title-percent-boundary]

Input (escaped): `"treeView-beta\nR %% literal\n"`.

Output
([comments/comment-bare-is-value-output.mmd](../tests/fixtures/treeview/comments/comment-bare-is-value-output.mmd)):

```mmd
treeView-beta
  R %% literal
```

[fixture: treeview/comments/box-standalone]

[fixture: treeview/comments/box-carried-padded-comment]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[corpus fixture: treeview/box-comment-indent-carry]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

### Directives

Keep directive text and order. Swapping two `init` directives that set the same
option changes the SVG. mermaid.js removes a directive and reads the text on its
two sides joined, so a directive that touches a name stays touching
(`A%%{init: {}}%%B` is the name `AB`, and `A%%{init: {}}%% B` is the name `A B`)
(see [Directives between tokens](./compatibility.md#directives-between-tokens)).
A directive that ends the line has one space before it also where it touches a
bare name, and stays touching a name in quotes, a class, and an icon, as
[Directives at the end of a line](./compatibility.md#directives-at-the-end-of-a-line)
says. Within one printed line a directive in the gap of a title, an
accessibility statement, or the class after `:::`, or between two of the name,
the classes, the icon, and the `##` of the description, is placed as under
[Directives](./flowchart.md#directives); in the other gaps it retains contact or
separation on each side, except between directives moved to a new directive-only
line as described in [Statements one per line](#statements-one-per-line).
Standalone directives use column one, except those that [Comments](#comments)
indents. For a leading indentation unit, one character of that indentation
stands after each closed directive, also where the directive touched what
follows it, as [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives
one space beside a block comment; a directive that touches whitespace other than
a space or a tab, which begins the name, keeps touching it. These characters are
shortened from the last gap backwards where the indentation does not hold them,
and the remaining indentation stands before the first directive. This preserves
the assigned indent without duplicating earlier carried runs. Multiline
interiors, value-owned forms and unfinished EOF directives remain written.

[fixture: treeview/directives/name-directive-touching-text-kept] [fixture:
treeview/directives/name-directive-then-space-text-kept] [fixture:
treeview/directives/name-space-then-directive-touching-text-kept] [fixture:
treeview/directives/directive-leading-semicolon-name]

With useTabs, the supplied indentation of a leading indentation unit is printed
as tabs, and the one whitespace character after a directive is a space, as
beside a comment. Each character of that unit counts once whatever its kind (see
[Tabs](#tabs)), so the level is the same.

[fixture: treeview/directives/directive-leading-use-tabs] [fixture:
treeview/directives/before-unprefixed-box-root]

[test: treeview/directives/unclosed-final-whitespace-ls]

[test: treeview/directives/unclosed-final-whitespace-ps]

[fixture: treeview/directives/review159-box-tail-directive-gap]

[fixture: treeview/directives/review159-box-tail-directive-repeat]

[fixture: treeview/directives/review159-box-tail-quoted]

[fixture: treeview/directives/review159-box-tail-class]

[fixture: treeview/directives/review159-box-tail-icon]

[fixture: treeview/directives/review159-box-tail-joined-class]

[test: treeview/directives/review159-box-tail-joined-icon]

[fixture: treeview/directives/review159-box-tail-joined-description]

[fixture: treeview/directives/review159-box-tail-common]

[fixture: treeview/directives/review159-box-tail-forest]

[fixture: treeview/directives/review159-box-tail-comment]

[fixture: treeview/directives/review159-box-tail-decoration]

[fixture: treeview/directives/review159-box-tail-empty-line]

[fixture: treeview/directives/review159-box-tail-child]

[fixture: treeview/directives/directive-split]

[fixture: treeview/directives/directive-split-right-space]

[fixture: treeview/directives/directive-leading]

[fixture: treeview/directives/directive-leading-wide]

[fixture: treeview/directives/directive-in-value]

[fixture: treeview/directives/directive-in-bare]

[corpus fixture: treeview/nested-child-directive-line]

[corpus fixture: treeview/tail-accline-open-directive]

[corpus fixture: treeview/box-dash-directive-inside]

[fixture: treeview/directives/directive-standalone-column-one]

[fixture: treeview/directives/directive-multiline-leading]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/directive-title-middle]

[corpus fixture: treeview/directive-icon-parts-parts]

From the second row on of a treeView drawn with box characters, no space is
added after a directive that starts a row: `%%{init: {}}%%└── "b"` stays
touching, since a space there indents the row, and mermaid.js draws another
figure. A first row without a branch prefix, as `%%{init: {}}%%root`, stays
touching too: mermaid.js rejects a space before it. Before the prefix of the
first row, one space stands, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives beside a
directive that starts a line, where the drawing is read the same with it. The
first branch column that is not zero is the width that every column is divided
by (see the specification,
[Columns and prefix indentation](../../spec/docs/diagrams/treeview.md#columns-and-prefix-indentation)),
so where no earlier line holds such a column, the space makes the column of the
first row that width. Columns that the former width rounds to one level, as 4
and 5 with a width of 4, are then two levels, so that a row can move under
another, and a line of a value that holds a branch can take another indentation.
In such a drawing the row stays as written. Directives that touch each other
stay touching (see
[Directives that touch each other](./compatibility.md#directives-that-touch-each-other)).
In a row that is kept as written, a run between two of them becomes one space
where the row takes the space; in a drawing whose branches the printer draws,
the directives before the first row touch each other, and only the space before
the prefix is added. Whitespace that rule 1 gives no form, as a no-break space,
stays as written, and so does a directive that a comment precedes on its line.

[fixture: treeview/directives/at-the-start-of-a-box-row-kept] [fixture:
treeview/directives/before-unprefixed-box-root] [fixture:
treeview/directives/at-the-start-of-the-first-box-row-spaced] [fixture:
treeview/directives/at-the-start-of-the-first-box-row-run-collapsed] [fixture:
treeview/directives/at-the-start-of-the-first-box-row-pair-touching] [fixture:
treeview/directives/at-the-start-of-the-first-box-row-pair-runs-collapsed]
[fixture:
treeview/directives/at-the-start-of-the-first-box-row-after-other-lines]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-multiline]
[fixture: treeview/directives/at-the-start-of-an-indented-first-box-row]
[fixture:
treeview/directives/at-the-start-of-the-first-box-row-uneven-columns-kept]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-uneven-run-kept]
[fixture:
treeview/directives/at-the-start-of-the-first-box-row-before-a-value-line-kept]
[fixture: treeview/directives/at-the-start-of-a-redrawn-first-box-row-spaced]
[fixture: treeview/directives/at-the-start-of-a-redrawn-first-box-row-pair]
[fixture:
treeview/directives/at-the-start-of-a-redrawn-first-box-row-before-a-value-line]
[fixture:
treeview/directives/at-the-start-of-the-first-box-row-before-a-shallower-unprefixed-row-kept]
[fixture:
treeview/directives/at-the-start-of-the-first-box-row-before-a-deeper-unprefixed-row]
[fixture:
treeview/directives/at-the-start-of-the-first-box-row-after-a-value-with-a-branch]
[test: a no-break space after a directive at the start of the first row of a box
drawing] [test: a directive after a comment on the line of the first row of a
box drawing]

Input (escaped): `"treeView-beta\nA%%{init: {}}%%B\n"`.

Output
([directives/directive-in-bare-output.mmd](../tests/fixtures/treeview/directives/directive-in-bare-output.mmd)):

```mmd
treeView-beta
  A%%{init: {}}%%B
```

[fixture: treeview/directives/directive-star-interior-moved]

### Semicolons

Keep every authored semicolon. A segment that holds a kept `;` is formatted as
anywhere else, except where formatting could change which `;` the line rule
ignores. The rule reads a segment from the first `:` after `style` or `classDef`
to the last `#` before its last kept `;`, with no whitespace between the `:` and
the `#` (see [Semicolons](./flowchart.md#semicolons)), so the gaps and the
padding inside that stretch keep whether they hold whitespace, a run becoming
one space, and the rest of the segment follows the ordinary rules of this
diagram. Text that no part of the layout holds stays as written. A statement
over several lines whose lines, joined with one space or with nothing, could
change which `;` the line rule ignores keeps the text of each segment, up to its
last kept `;`, as written; any other statement over several lines is formatted
like one on a single line.

[fixture: semicolons/stretch-kept-rest-formatted] [fixture:
semicolons/no-stretch-formatted] [fixture:
semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

Treeview has no grammatical semicolon and style/classDef words alone do not
freeze a line. Draw a safe outer box head around protected content, while
protected interiors and value columns remain written. The columns of the
continuation lines of a quoted name are part of the name: moving the column of
an enclosed branch changes the name in the Db (`one\n            style:#x` and
`one\n        style:#x` are two names) and the figure. Retain the whole body
when protected source row boundaries constrain parentage or when another Branch
prefixes condition applies. These protections compose with unchanged value-owned
prefixes on the same line or elsewhere in the diagram; they are not permission
to discard a semicolon or partially redraw an unsafe body.

[corpus fixture: treeview/semicolon-selected]

[corpus fixture: treeview/semicolon-description-inside]

[corpus fixture: treeview/semicolon-class-value-inside]

[corpus fixture: treeview/box-branch-selected-semicolon]

[corpus fixture: treeview/box-dash-unselected-semicolon]

[fixture: treeview/semicolons/semicolon-value-preserve]

[fixture: treeview/semicolons/semicolon-alone-preserve]

[fixture: treeview/semicolons/semicolon-quoted-next-root]

[fixture: treeview/semicolons/box-redraw-protected-name]

[fixture: treeview/semicolons/semicolon-word-no-trigger]

[fixture: treeview/semicolons/semicolon-selected-keep]

[fixture: treeview/semicolons/semicolon-split-same-line-indent-plan]

[fixture: treeview/semicolons/semicolon-safe-first-baseline]

[fixture: treeview/semicolons/semicolon-style-word-only-format]

[fixture: treeview/semicolons/semicolon-row-fallback]

[fixture: treeview/semicolons/protected-row-body]

[fixture: treeview/semicolons/first-line-baseline]

[corpus fixture: treeview/tail-quoted-semicolon]

[corpus fixture: treeview/tail-acctitle-double-semicolon]

[corpus fixture: treeview/tail-acctitle-space-semicolon]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/semicolon-block-parts]

Input (escaped): `"treeView-beta\n   \"style:#z;\"\n"`.

Output
([semicolons/first-line-baseline-output.mmd](../tests/fixtures/treeview/semicolons/first-line-baseline-output.mmd)):

```mmd
treeView-beta
  "style:#z;"
```

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[fixture: treeview/branch-prefixes/box-redraw-selected-semicolon-keep]

[fixture: treeview/branch-prefixes/box-redraw-unselected-semicolon-content]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[corpus fixture: treeview/box-tail-collision-unselected-semicolon]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

### Blank lines

Keep at most one ordinary ASCII blank line between items and remove edge blanks,
after relocating meaningful indentation runs and replacing outer decoration.
This gives bounded separation while preserving parentage. Prettier keeps at most
one ordinary blank line between items and removes blank lines at the edges;
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives treeView the
same form after meaningful indentation runs move. Keep value, directive and
comment-region interiors unchanged; Unicode-only names are not ordinary blank
lines. Body-retained diagrams keep their source boundaries. A directive whose
lines after the first start with `*` is the exception: the spaces at the start
of those lines change, as [Directives](./flowchart.md#directives) says.

[fixture: treeview/blank-lines/blank-collapse]

[fixture: treeview/blank-lines/blank-between-comments]

[fixture: treeview/blank-lines/blank-space-carry]

[fixture: treeview/blank-lines/blank-quote-preserve]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/space-line-nbsp]

Input (escaped): `"treeView-beta\nR\n%% note\n\n\n C\n"`.

Output
([blank-lines/blank-between-comments-output.mmd](../tests/fixtures/treeview/blank-lines/blank-between-comments-output.mmd)):

```mmd
treeView-beta
  R
    %% note

    C
```

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/decorations/box-redraw-decoration-end]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[corpus fixture: treeview/box-tail-decoration-carry]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/decorations/box-redraw-decoration-directive-line]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-multiline-directive-in-prefix]

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

### Trailing whitespace

The spaces and tabs at the end of a line are left out where the line ends with a
bare name or a description: mermaid.js trims the name and the description of a
node, so the Db and the figure are the same without them. So a description of
spaces and tabs only that ends its line is left out, and the `##` ends the line.
The whitespace inside a quoted name and every other whitespace character stay as
written; the text of a standalone comment follows [Comments](#comments). The gap
before a directive that follows a name or a description is one space in the
indented form and in the form with branch characters: mermaid.js removes the
directive before it reads the value and drops the spaces and tabs at the end of
the value, so the gap is in neither the Db nor the figure, and `R   %%{x}%%` is
printed `R %%{x}%%`, the form of a title. A description of spaces and tabs only
before a directive is such a gap: `R ##   %%{x}%%` is printed `R ## %%{x}%%`.
Several directives are printed as at the end of a title (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)):
`R   %%{x}%%   %%{y}%%  ` is printed `R %%{x}%% %%{y}%%`.

[fixture: trailing-whitespace/directives-end-blanks-dropped]

A directive that holds a line break or a `;` ends a name or a description like
any other: it may stand last, or touch the directives after it, with spaces and
tabs after the last of them. `R  %%{init: {a;b}}%%` with a space and a tab after
it is printed `R %%{init: {a;b}}%%`, as it is without them, since mermaid.js
removes a directive before it reads the value, and the form with branch
characters prints the same. The gap before the directive and the removal of
spaces and tabs after it follow
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), as Prettier prints
`x = 1;  /* c */`, followed by a space and a tab, as `x = 1; /* c */`. A space
or a tab that separates such a directive from a directive after it makes it part
of the name or the description, whose spaces and tabs stay as written:
`R  %%{init: {`, a line break, `}}%%`, a space, and `%%{x}%%` is printed with
its two spaces, without the spaces and tabs after the last directive. A no-break
space or a line separator after such a directive is a character of the text and
stays as written, and a directive that a U+2028 or U+2029 cuts holds no line
break: the line stays as written, apart from the spaces and tabs at its end. A
directive that holds a U+2028 or U+2029 and that a `}%%` closes is removed
whole, and the line is printed as with an ordinary directive (see
[Texts after a keyword that are drawn the same](./compatibility.md#texts-after-a-keyword-that-are-drawn-the-same)).

[fixture: trailing-whitespace/directive-semicolon-end-blanks-dropped] [fixture:
trailing-whitespace/directive-unclosed-end-runs-collapsed] [fixture:
trailing-whitespace/directive-lines-end-comment-mark-at-end-of-text-kept]
[fixture: trailing-whitespace/directive-lines-end-comment-line-at-end-of-text]
[fixture: trailing-whitespace/node-named-end-directive-lines-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-end-blanks-dropped] [fixture:
trailing-whitespace/directive-lines-semicolon-end-blanks-dropped] [fixture:
trailing-whitespace/directive-lines-nested-end-blanks-dropped] [fixture:
trailing-whitespace/description-directive-semicolon-end-blanks-dropped]
[fixture: trailing-whitespace/description-directive-lines-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-touching-end-blanks-dropped]
[fixture: trailing-whitespace/directives-lines-touching-end-blanks-dropped]
[fixture:
trailing-whitespace/directive-then-directive-semicolon-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-before-directive-gap-one-space]
[fixture: trailing-whitespace/box-directive-lines-end-blanks-dropped] [test:
treeview: spaces and tabs after a directive over lines with a CRLF] [test:
treeview: U+00A0 after a directive over lines stays] [test: treeview: U+00A0
after a directive with a `;` stays] [test: treeview: U+00A0 after a directive
over lines stays after a description] [test: treeview: U+2028 after a directive
over lines stays] [test: treeview: a directive that holds U+2028 is no directive
over lines] [test: treeview: a directive that holds U+2029 is no directive over
lines] [test: treeView node: two spaces before a closed directive that holds a
U+2028, two spaces after it]

At the end of a name or a description, U+2028 and U+2029 are characters of the
text and no spaces or tabs: the spaces after one are left out, and the spaces
before it stay. A name retains U+2028 and U+2029 and the spaces before them
because removing them changes the drawing. Under
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark), only the spaces and
tabs after the separator at the end of the line are removed.

[corpus fixture: treeview/boundary-bare-ls] [corpus fixture:
treeview/boundary-bare-ps] [corpus fixture: treeview/db-bare-internal-space]

[test: treeview/trailing-whitespace/spaces-after-trailing-line-separator] [test:
treeview/trailing-whitespace/description-spaces-after-trailing-line-separator]

Move structural carried runs once. Common line values use shared outer trimming;
a branch-line tail already excluded from the value is removed rather than
carried. A branch-line tail lies outside both the value and the indentation
carried to the next node, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) removes its spaces
and tabs as whitespace at the end of the line. Spaces and tabs are dropped also
where a branch is added to the line. Adding a branch that would newly trim
another whitespace character that a value owns retains the body. A no-break
space or a U+3000 at the end of a name belongs to the name, so a branch would
change the figure: in some of the versions that count, `├── a` followed by `b`
and a no-break space is drawn differently from `├── a` followed by `└── b` and a
no-break space, and likewise with a U+3000 (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
This avoids confusing value text with structural padding; significant fixture
tails are not shown in code blocks.

[fixture: treeview/trailing-whitespace/box-spaces-and-tabs-dropped] [fixture:
treeview/trailing-whitespace/box-quoted-interior-space-kept]

[fixture: treeview/trailing-whitespace/trailing-bare-dropped]

[fixture: treeview/trailing-whitespace/trailing-description-dropped]

[fixture: treeview/trailing-whitespace/trailing-description-blank-dropped]

[fixture: treeview/trailing-whitespace/trailing-directive-gap-one-space]

[fixture: treeview/trailing-whitespace/blank-description-directive-gap]

[fixture: treeview/carried-indentation/box-redraw-carried-run-directive-gap]

[fixture: treeview/comments/box-redraw-comment-prefix-directive-gap]

[fixture: treeview/trailing-whitespace/trailing-quoted-interior]

[fixture: treeview/trailing-whitespace/trailing-comment-kept]

[corpus fixture: treeview/box-trim-unicode-tail]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[corpus fixture: treeview/box-tab-quoted]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[fixture: treeview/tabs/box-redraw-branch-excluded-tail-trim]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[corpus fixture: treeview/box-tail-decoration-directive-line]

[corpus fixture: treeview/box-tail-decoration-selected-semicolon]

[corpus fixture: treeview/box-tail-decoration-comment-line]

[corpus fixture: treeview/box-tail-decoration-empty-line]

[corpus fixture: treeview/box-tail-decoration-ls]

[corpus fixture: treeview/box-tail-decoration-ps]

[corpus fixture: treeview/box-tail-decoration-empty-block]

[corpus fixture: treeview/box-common-prefix]

### Long lines

Do not wrap at printWidth. Nodes, annotations, descriptions and common values
keep authored line breaks, except the annotations that
[Annotation lines](#annotation-lines) moves. A line break inside a quoted name
stays, since some of the versions that count draw it as spaces that the name
keeps, where the name with one space in its place is drawn narrower (see
[Records of drawings by the versions that count](./compatibility.md#records-of-drawings-by-the-versions-that-count)).
Breaking a bare node name onto two lines changes the drawing.

[fixture: treeview/long-lines/long-bare-kept]

[fixture: treeview/long-lines/long-annotations-kept]

Input (escaped):
`"treeView-beta\nR :::long-class-name icon(long-pack:long-icon-name) ## long description with words\n"`.

Options: `{"printWidth":20}`.

Output
([long-lines/long-annotations-kept-output.mmd](../tests/fixtures/treeview/long-lines/long-annotations-kept-output.mmd)):

```mmd
treeView-beta
  R :::long-class-name icon(long-pack:long-icon-name) ## long description with words
```

### Frontmatter yaml

Format only safe real leading frontmatter with the shared guarded YAML
formatter. The YAML between the `---` lines is printed as Prettier prints YAML
anywhere, with `key: value` for the colon of a key
([rule 1](./printed-form.md#1-the-whitespace-beside-a-mark); see
[Which kind a colon is](./printed-form.md#which-kind-a-colon-is)), as under
[flowchart](./flowchart.md#frontmatter-yaml). The `---` lines are printed
without the spaces and tabs at their ends, as
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the end of a
line and as Prettier prints the front matter of Markdown and CSS. Retain
malformed YAML, HTML quote hazards and fence-producing bodies. Nested values and
scalars use at least one space at tabWidth zero. The reason is the one of
[Frontmatter](./compatibility.md#frontmatter): a block scalar whose text line is
not indented is rejected, as in `---`, `title: |`, `First`, `Second`, `---`, and
`treeView-beta`. Ordinary pre-header trivia uses root placement; a second-scan
Comment and its inner Root directive print once. Body `---` stays a name, and
rejected retained YAML is never promoted or repaired.

[fixture: treeview/frontmatter-yaml/frontmatter-safe] [fixture:
treeview/frontmatter-yaml/frontmatter-colon-spacing]

[fixture: treeview/frontmatter-yaml/frontmatter-zero-scalar]

[fixture: treeview/frontmatter-yaml/prefix-comment]

[fixture: treeview/frontmatter-yaml/body-yaml-is-name]

[corpus fixture: treeview/div-frontmatter-invalid]

[corpus fixture: treeview/div-html-frontmatter-value]

[corpus fixture: treeview/detect-secondscan-singleline]

[corpus fixture: treeview/bare-line-space]

[corpus fixture: treeview/detect-block-after-directive]

[fixture: treeview/frontmatter-yaml/frontmatter-indented]

[fixture: treeview/frontmatter-yaml/frontmatter-closing-padding]

[fixture: treeview/frontmatter-yaml/frontmatter-html-guard]

[fixture: treeview/frontmatter-yaml/frontmatter-delimiter-guard]

Input (escaped): `"treeView-beta\n---\nkey: value\n---\n"`.

Output
([frontmatter-yaml/body-yaml-is-name-output.mmd](../tests/fixtures/treeview/frontmatter-yaml/body-yaml-is-name-output.mmd)):

```mmd
treeView-beta
  ---
  key: value
  ---
```

### Line terminators and unicode

Use shared host EOL handling: CR and CRLF reach the printer as LF, and output
follows endOfLine, including in quotes, blocks and directives. Keep LS/PS as
value or native-comment characters and Unicode spaces as authored text rather
than ASCII indentation. Unicode spaces in a bare name stay as written because
replacing one with an ASCII space changes the drawing. At the start of a name
the ASCII space is indentation, so the name and its parent change. Inside a name
the picture changes too, except for a no-break space, which draws the same
picture and another text in the SVG. At the end of a name the text of the node
and the width of the figure change (its `viewBox` and `max-width`), and with
U+1680 the picture changes too. The host removes/restores a leading BOM with the
shared frontmatter limitation.

[corpus fixture: treeview/space-indent-nbsp]

[test: treeview/line-terminators-and-unicode/eol-cr-structure]

[test: treeview/line-terminators-and-unicode/eol-crlf-quote]

[test: treeview/line-terminators-and-unicode/eol-output-crlf]

[test: treeview/line-terminators-and-unicode/unicode-not-indent]

[test: treeview/line-terminators-and-unicode/unicode-space-start-u3000]

[test: treeview/line-terminators-and-unicode/unicode-space-inside-nbsp]

[test: treeview/line-terminators-and-unicode/unicode-space-inside-u3000]

[test: treeview/line-terminators-and-unicode/unicode-space-end-nbsp]

[test: treeview/line-terminators-and-unicode/unicode-space-end-u3000]

[corpus fixture: treeview/line-crlf]

[corpus fixture: treeview/native-comment-ps]

[test: treeview/line-terminators-and-unicode/eol-block-and-directive]

[corpus fixture: treeview/text-double-crlf]

[corpus fixture: treeview/text-single-ls]

[corpus fixture: treeview/text-double-ps]

[corpus fixture: treeview/text-block-ls]

[test: treeview/line-terminators-and-unicode/eol-output-cr]

The body stays as written where drawing a branch would give one to a node whose
text ends at a U+2028 or U+2029 that a comment or a directive follows, with only
whitespace between: the name of a node or its description, a class or an icon. A
node without a branch reads the character as the last character of its text, and
a node with one reads it as whitespace before the comment or the directive,
which the printer puts on a line of its own or leaves out at the end of the
text, so the second formatting would read the line differently from the first
and the drawing differs: `├── a`, `b`, the character, `%%{x}%%`, a blank line,
and `└── c` stay as they are. A node that has a branch already, a body where no
node gets one, a node that the character does not end, a node whose directive is
followed by a `;`, and a node whose comment is followed by a row on the next
line are formatted as before.

[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-comment]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-touching]
[test:
treeview/line-terminators-and-unicode/branch-added-name-paragraph-separator-comment]
[test:
treeview/line-terminators-and-unicode/branch-added-class-line-separator-directive-comment]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-at-end]
[test:
treeview/line-terminators-and-unicode/prefixed-name-line-separator-directive-comment-own-line]
[test:
treeview/line-terminators-and-unicode/no-branch-added-name-line-separator-comment]
[test:
treeview/line-terminators-and-unicode/branch-added-without-line-separator-redrawn]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-row-follows]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-at-end]
[test:
treeview/line-terminators-and-unicode/branch-added-name-paragraph-separator-directive]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-spaces-directive]
[test:
treeview/line-terminators-and-unicode/branch-added-name-spaces-line-separator-directive]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-two-directives]
[test:
treeview/line-terminators-and-unicode/branch-added-description-line-separator-comment]
[test:
treeview/line-terminators-and-unicode/branch-added-description-line-separator-directive]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-directive-line-follows]
[test:
treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-semicolon]

### Source order

Keep every authored node, name, annotation, common assignment and shared trivia
in source order, including duplicates, empty values and overwritten assignments,
with standalone directives at column one, except those that
[Comments](#comments) indents: for `treeView-beta`, a comment line, `%%{x}%%`,
and `R` on successive lines, every version that counts that accepts the written
text rejects the text when the directive is indented two spaces with the comment
and the node (see
[Forms kept for versions of mermaid.js that count](./compatibility.md#forms-kept-for-versions-of-mermaidjs-that-count)).
See [Comments](#comments) for the column-one rule. Repeated names stay in source
order and a duplicate stays, because swapping two sibling names changes the
drawing, and dropping a duplicate changes the drawing. The annotations written
after a name keep their order, and so do the common lines, such as `accTitle`
and `title`, although swapping them draws the same: what stands first can be
what the author wants seen first (see
[Where none of these rules gives a form](./printed-form.md#4-where-none-of-these-rules-gives-a-form)).
An empty final common assignment suppresses the earlier value, so it stays even
though its value is empty. A line containing only `│` does not select box mode:
mermaid.js reads it as a node in indentation mode, so the line stays because
dropping it changes the drawing. Redraw only structural box forms and relocate
eligible prefixed annotations and their decoration as described above. Preserve
arbitrary prefix text and value-owned box spellings. Structural weight, dash
count, sibling marks and ordinary outer decoration are deliberately reselected
to show the read forest.

[corpus fixture: treeview/db-duplicate-names] [corpus fixture:
treeview/common-repeat-empty] [fixture:
treeview/repeated-annotations/repeat-mixed] [fixture:
treeview/title/common-order-all-four]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/source-order/source-duplicate]

[fixture: treeview/source-order/comment-before-standalone-directive]

[fixture: treeview/source-order/source-unused-title]

[fixture: treeview/source-order/source-empty-common]

Input (escaped): `"treeView-beta\nR\n X\n X\nR\n"`.

Output
([source-order/source-duplicate-output.mmd](../tests/fixtures/treeview/source-order/source-duplicate-output.mmd)):

```mmd
treeView-beta
  R
    X
    X
  R
```

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-redraw-ancestor-guide]

[fixture: treeview/branch-prefixes/box-redraw-deep-jump]

[fixture: treeview/branch-prefixes/box-redraw-file-parent]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[fixture: treeview/branch-prefixes/box-redraw-heavy-to-light]

[fixture: treeview/branch-prefixes/box-redraw-one-dash-to-two]

[corpus fixture: treeview/box-first-branch-leading-text]

[fixture: treeview/branch-prefixes/box-redraw-opening-quote-in-prefix]

[corpus fixture: treeview/box-description-branch]

[fixture: treeview/branch-prefixes/box-redraw-directive-in-prefix-keep]

[fixture: treeview/branch-prefixes/box-redraw-selected-semicolon-keep]

[fixture: treeview/branch-prefixes/box-redraw-non-init-directive-keep]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-multiline-directive-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-mixed-root-redraw-all-branches]

[fixture: treeview/branch-prefixes/box-redraw-explicit-multiple-roots]

[fixture: treeview/branch-prefixes/box-redraw-branch-no-dashes]

[fixture: treeview/branch-prefixes/box-redraw-unselected-semicolon-content]

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/annotation-lines/box-redraw-repeat-prefixed-annotations-kept]

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/decorations/box-redraw-decoration-end]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[fixture: treeview/decorations/value-owner]

[corpus fixture: treeview/box-annotation-prefix]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[corpus fixture: treeview/box-comment-indent-carry]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-icon]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-description]

[fixture: treeview/annotation-lines/box-redraw-join-overwritten-in-order]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[fixture: treeview/branch-prefixes/box-redraw-siblings-after-subtree]

[test: treeview/tabs/box-redraw-combined-zero-tabs]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

### Final newline

End ordinary accepted input with one configured newline, including empty bodies,
nodes, common forms, closed blocks and comments. Preserve value tails. Protected
and source-kept endings follow shared exceptions. Prettier removes the spaces
and tabs at the end of a line in JavaScript, CSS, YAML, and Markdown, and YAML
keeps every other whitespace character there, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the removal of
the spaces and tabs after the last character of an open directive. TreeView
reads an open directive up to its last character that is no whitespace on a line
of its own, on the line after a brace description block, and on the line of a
node (a quoted name or a bare name), of a description (`## d`), of an icon, of a
title, of an `accTitle:` or `accDescr:` line, of a class after `:::`, and of a
node in box mode. After a quoted name or after a class the directive has to
touch it: written after a space it is rejected. U+2028, U+2029, U+0085, U+180E,
and U+200B are no whitespace here. The whitespace after that character is
dropped: U+0009 to U+000D (the tab, LF, the vertical tab, the form feed, and
CR), U+0020, U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000, and
U+FEFF, and with them the empty lines. One line break ends the text, also where
the text ended right after that character. Prettier ends a file with one line
break, so [rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the
final line break that follows an unfinished directive once its trailing
whitespace is removed. `%%{unfinished` and two spaces print `%%{unfinished` and
a line break, and `"R"%%{unfinished` and two spaces print `"R"%%{unfinished` and
a line break. Prettier ends a file with one line break, so
[rule 1](./printed-form.md#1-the-whitespace-beside-a-mark) gives the final line
break after an unfinished directive that touches a quoted node name. A U+2028 or
a U+2029 after the name of the directive goes with the other whitespace, since
mermaid.js removes it with the directive: `%%{unfinished` and U+2028 print
`%%{unfinished` and a line break. Rejected unused indentation runs are not
trimmed into accepted input.

[fixture: treeview/final-newline/eof-node] [fixture:
treeview/final-newline/eof-open-directive] [fixture:
treeview/final-newline/eof-open-directive-trailing-blanks] [test:
treeview/final-newline/open-directive-nothing-after] [test:
treeview/final-newline/open-directive-two-spaces] [test:
treeview/final-newline/open-directive-tab] [test:
treeview/final-newline/open-directive-no-break-space] [test:
treeview/final-newline/open-directive-u3000] [test:
treeview/final-newline/open-directive-bom] [test:
treeview/final-newline/open-directive-vertical-tab] [test:
treeview/final-newline/open-directive-form-feed] [test:
treeview/final-newline/open-directive-line-break] [test:
treeview/final-newline/open-directive-crlf] [test:
treeview/final-newline/open-directive-spaces-line-break] [test:
treeview/final-newline/open-directive-empty-lines] [test:
treeview/final-newline/open-directive-line-break-spaces] [test:
treeview/final-newline/open-directive-u2028] [test:
treeview/final-newline/open-directive-u2029] [test:
treeview/final-newline/open-directive-space-u2028] [test:
treeview/final-newline/open-directive-u2028-space] [test:
treeview/final-newline/open-directive-nel] [test:
treeview/final-newline/open-directive-zero-width-space] [test:
treeview/final-newline/open-directive-u1680] [test:
treeview/final-newline/open-directive-u2000] [test:
treeview/final-newline/open-directive-u200a] [test:
treeview/final-newline/open-directive-u202f] [test:
treeview/final-newline/open-directive-u205f] [test:
treeview/final-newline/open-directive-after-node-u2029] [test:
treeview/final-newline/open-directive-after-node-u0085] [test:
treeview/final-newline/open-directive-after-node-u180e] [test:
treeview/final-newline/open-directive-after-node-u2003] [test:
treeview/final-newline/open-directive-after-title-two-spaces] [test:
treeview/final-newline/open-directive-after-title-u2029] [test:
treeview/final-newline/open-directive-after-acctitle-two-spaces] [test:
treeview/final-newline/open-directive-after-acctitle-u2029] [test:
treeview/final-newline/open-directive-after-accdescr-two-spaces] [test:
treeview/final-newline/open-directive-after-accdescr-u2029] [test:
treeview/final-newline/open-directive-after-class-two-spaces] [test:
treeview/final-newline/open-directive-after-description-two-spaces] [test:
treeview/final-newline/open-directive-after-icon-two-spaces] [test:
treeview/final-newline/open-directive-after-description-block-two-spaces] [test:
treeview/final-newline/open-directive-after-box-node-two-spaces] [test:
treeview/final-newline/open-directive-after-class-u2029] [test:
treeview/final-newline/open-directive-after-quoted-name-space-rejected] [test:
treeview/final-newline/open-directive-after-class-space-rejected] [test:
treeview/final-newline/open-directive-after-node-no-break-space] [test:
treeview/final-newline/open-directive-after-node-u3000] [test:
treeview/final-newline/open-directive-after-node-bom] [test:
treeview/final-newline/open-directive-after-node-vertical-tab] [test:
treeview/final-newline/open-directive-after-node-form-feed] [test:
treeview/final-newline/open-directive-after-node-u1680] [test:
treeview/final-newline/open-directive-after-node-u2000] [test:
treeview/final-newline/open-directive-after-node-u200a] [test:
treeview/final-newline/open-directive-after-node-u202f] [test:
treeview/final-newline/open-directive-after-node-u205f] [test:
treeview/final-newline/open-directive-after-bare-node-two-spaces] [test:
treeview/final-newline/open-directive-u180e] [test:
treeview/final-newline/open-directive-u2003] [test:
treeview/final-newline/open-directive-after-node-nothing-after] [test:
treeview/final-newline/open-directive-after-node-two-spaces] [test:
treeview/final-newline/open-directive-after-node-tab] [test:
treeview/final-newline/open-directive-after-node-u2028] [test:
treeview/final-newline/open-directive-after-node-line-break-spaces]

[fixture: treeview/final-newline/eof-comment]

[fixture: treeview/final-newline/eof-block]

[fixture: treeview/final-newline/eof-bare-tail]

[fixture: treeview/final-newline/eof-extra-blanks]

[corpus fixture: treeview/tail-quoted-open-directive]

[fixture: treeview/final-newline/eof-native-comment-space]

[corpus fixture: treeview/header-only]

[corpus fixture: treeview/common-title-eof]

[corpus fixture: treeview/gram-quoted-tail-space-next-indent]

Input (escaped): `"treeView-beta\naccDescr {}"`.

Output
([final-newline/eof-block-output.mmd](../tests/fixtures/treeview/final-newline/eof-block-output.mmd)):

```mmd
treeView-beta
  accDescr {}
```

### Specified readings

Use the existing six divergences: directive-as-token-boundary,
ignored-semicolon-as-token-boundary, html-tag-in-frontmatter,
embedded-data-opaque, bare-percent-line-before-header and c4-keyword-anywhere.
Empty quoted names and `icon()` are accepted syntax. Do not repair rejected
grammar; compare accepted corpus inputs with their specified Db where recorded.
A raw rejection supplies no raw Db, and treeview adds no opaque acceptance
setting.

[corpus fixture: treeview/directive-header-inside]

[corpus fixture: treeview/semicolon-class-inside]

[corpus fixture: treeview/div-html-frontmatter-accept]

[corpus fixture: treeview/div-html-frontmatter-reject]

[corpus fixture: treeview/div-frontmatter-invalid]

[corpus fixture: treeview/bare-line-nbsp]

[corpus fixture: treeview/c4-container-bare]

[corpus fixture: treeview/box-mixed-reject]

[corpus fixture: treeview/box-empty-branch-after-decoration]

[corpus fixture: treeview/gram-invalid-icon]

### Markdown fences

Apply the same rules to dedented payloads; the Markdown host supplies fence,
list and quote columns. Do not add host columns to value continuations. The
columns of the continuation lines of a quoted name are part of the name in the
Db, and the figures differ with them: `"first\n last"` and `"first\n   last"`
are two names, so a host column added there would change the name. Test host
output/idempotence separately from the payload Db. The host can trim padding on
the final code line, limiting authored-byte preservation; quoted interior
padding stays inside the quotes. Rejected fences follow the host route, which
can also trim source padding.

[test: treeview Markdown: top-level]

[test: treeview Markdown: list]

[test: treeview Markdown: quote]

[test: treeview Markdown: zero]

[test: treeview Markdown: tabs]

[test: treeview Markdown: carried-indent]

[test: treeview Markdown: box]

[test: treeview Markdown: description]

[test: treeview Markdown: frontmatter]

[test: treeview Markdown: final-bare-padding]

[test: treeview Markdown: quoted-interior]

[test: treeview Markdown: rejected]
