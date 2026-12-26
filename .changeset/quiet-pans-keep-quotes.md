---
"prettier-plugin-mmd": patch
---

Fix output that mermaid.js rejects when a quoted `subgraph` name touches an
`accDescr` block on a line that is printed as written: `subgraph "S"accDescr {`
keeps its quotes instead of becoming `subgraph SaccDescr {`.
