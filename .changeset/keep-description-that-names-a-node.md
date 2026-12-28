---
"prettier-plugin-mmd": patch
---

Fix formatting that changed what a subgraph or a `flow` contains: an
`accDescr: a   b` inside one now keeps the spaces of its text where a subgraph,
a flow, an entity, or a connector is named `"a   b"`, in `flowchart`,
`swimlane`, `erDiagram`, and `agentflow` diagrams.
