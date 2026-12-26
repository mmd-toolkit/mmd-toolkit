---
"prettier-plugin-mmd": patch
---

Keep `fill:#f00,stroke:red` as written where printing `fill: #f00, stroke: red`
would make the last `;` of `subgraph s;accDescr {};` an extra member of a
`flowchart` or `swimlane` subgraph, or of an `agentflow` flow.
