---
"prettier-plugin-mmd": minor
---

Print the targets, the id, and the label of a Venn `text` statement and the
title of an XY chart `bar` in the quotes that the same parts have elsewhere:
`text "A" "t"[N]` becomes `text A t["N"]`, and `bar Costs [1]` becomes
`bar "Costs" [1]`. Earlier versions kept them as written, because the examples
of mermaid.js write none of them, so one name could stand in two forms in one
diagram. They now follow the statements beside them, such as `set` and `line`.
