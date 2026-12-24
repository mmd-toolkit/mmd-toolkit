---
"prettier-plugin-mmd": minor
---

Print one space after the `{` of an `erDiagram` block that stays on one line
with other statements: `T {int a} subgraph S accDescr {}` now starts with
`T { int a }`. Earlier versions kept the attribute touching the `{` as written
but put a space before the `}`, so the two ends of such a block read
differently.
