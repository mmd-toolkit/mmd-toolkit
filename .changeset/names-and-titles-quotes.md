---
"prettier-plugin-mmd": minor
---

Print more names, titles, and labels, and some texts of a C4 call, in one form,
with or without quotes: `subgraph "a-"` becomes `subgraph a-`, `A[a/b]` in an
`agentflow` diagram becomes `A["a/b"]`, and `"my element.x"` in a
`requirementDiagram` becomes `my element.x`. Since 0.8.0 (0.9.0 for a
`requirementDiagram` text with a directive) that was done only for texts of
letters, digits, and a few marks, so the texts of one diagram stood in two
forms. It is now done wherever mermaid.js draws both forms the same, and a name
such as `"end"` keeps its quotes.
