---
"prettier-plugin-mmd": minor
---

Print a `%%{...}%%` directive that stands between two statements on one line, or
between the header and a statement, on a line of its own in most diagram types:
`C %%{init: {}}%% D` in an ER diagram becomes `C`, `%%{init: {}}%%`, and `D` on
three lines, not `C` and `%%{init: {}}%% D`. The directive used to move with the
statement after it, so that it stayed before the text it was written before, but
on the line of that statement it reads as a note on it, though a directive sets
options of the whole diagram. It now stands alone before that statement, and
stays where the statements of the line stay together, as on a `gantt` line that
holds a `;`, or on the line of a statement where a directive that is not closed
follows it in a `treemap`, `venn`, or indented `treeView` diagram.
