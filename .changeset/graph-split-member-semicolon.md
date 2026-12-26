---
"prettier-plugin-mmd": patch
---

Keep a line with an `accDescr` block as written where splitting it would add or
remove a `;` member of a `flowchart` or `swimlane` subgraph or of an
`agentflow-beta` flow, as in `A[style:#x];; accDescr {%%{b}%%d} B;` in a
subgraph, or where mermaid.js 10.9.8 would draw it differently because a
subgraph is named `;`.
