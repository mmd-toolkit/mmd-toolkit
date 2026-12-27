---
"prettier-plugin-mmd": patch
---

Keep a `flowchart` line such as
`style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;` as written where
another statement names the subgraph, since spacing the style or splitting the
line would change its id.
