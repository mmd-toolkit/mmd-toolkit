---
"prettier-plugin-mmd": patch
---

Keep `fill:#f00,stroke:red` as written where printing `fill: #f00, stroke: red`
would make the last `;` of `subgraph s;accDescr {};` or of `end accDescr {};` an
extra member of a `flowchart` or `swimlane` subgraph, or that of
`flow s;accDescr {};` one of an `agentflow` flow, or where mermaid.js 10.9.8
would draw it differently because a subgraph is named `;`.
