---
"prettier-plugin-mmd": minor
---

Print one space after the `{` of an `erDiagram` block that stands on its line
with the statements of that line: `T {int a} subgraph S accDescr {}`, followed
by `end`, becomes `T { int a } subgraph S accDescr {}`. Earlier versions kept
the attribute touching the `{` as written, so the two ends of such a block read
differently; it now stands after a space, except on a line that is printed as
written after a comment line that follows U+2028.
