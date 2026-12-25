---
"prettier-plugin-mmd": minor
---

Print more names, titles, and labels in one form, with or without quotes:
`subgraph "a-"` becomes `subgraph a-`, `A[a/b]` in an `agentflow` diagram
becomes `A["a/b"]`, a `quadrantChart` text `"A_B"` becomes `A_B`, and a Wardley
name `'a&b'` becomes `"a&b"`. Since 0.8.0 (0.6.0 for Wardley names, 0.9.0 for a
`requirementDiagram` text with a directive) only some texts had one form, so one
diagram held two. It is now done wherever mermaid.js draws both the same, and a
name such as `"end"` keeps its quotes.
