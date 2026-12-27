---
"prettier-plugin-mmd": patch
---

Keep `fill:#f00,stroke:red` as written in `flowchart`, `swimlane`, and
`agentflow-beta` diagrams where printing `fill: #f00, stroke: red` would make
the last `;` of `accDescr {};` after `subgraph s;`, `flow s;`, or a nested `end`
an extra member of a subgraph or a flow, or where mermaid.js 10.9.8 would draw
it differently because a subgraph is named `;`.
