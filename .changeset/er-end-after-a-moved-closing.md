---
"prettier-plugin-mmd": patch
---

Print the closing `}` and `end` of an `erDiagram` subgraph on separate lines in
one pass: `A { string x "a;b" } end` used to print `} end` first, and to move
`end` to its own line only when formatted a second time.
