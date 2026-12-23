---
"prettier-plugin-mmd": minor
---

Print one space after the `{` of an `erDiagram` block that stands on its line
with the statements of that line: `T {int a} subgraph S` becomes
`T { int a } subgraph S`. Since 0.9.0 the attribute kept touching the `{` as
written, so the two ends of such a block read differently. It now stands after a
space, except on a line that is printed as written after a comment line that
follows U+2028.
