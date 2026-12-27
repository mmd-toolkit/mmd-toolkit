---
"prettier-plugin-mmd": patch
---

Print an `erDiagram` attribute block or `subgraph` as a block also where its
first line, such as `1A {`, or a line inside it made all of it stay as written:
`1A subgraph s` and `B end` become `1A subgraph s`, `B`, and `end` on lines of
their own.
