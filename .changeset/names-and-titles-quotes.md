---
"prettier-plugin-mmd": minor
---

Print more names, titles, and link labels with or without quotes as the examples
of mermaid.js write them: `subgraph "a-"` becomes `subgraph a-`, and `A[a/b]` in
an `agentflow` diagram becomes `A["a/b"]`. Since 0.8.0 that was done only for
texts of letters, digits, and a few marks, to leave out any that mermaid.js
could read in another way, so the texts of one diagram stood in two forms. It is
now done wherever mermaid.js draws both forms the same, and a name such as
`"end"` keeps its quotes.
