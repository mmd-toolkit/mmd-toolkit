---
"prettier-plugin-mmd": patch
---

Fix an error that stopped the formatting of a `flowchart`, `agentflow`, or
`swimlane` diagram with a line such as `end;B-->click;C` or
`end;subgraph "S" accDescr {}`.
