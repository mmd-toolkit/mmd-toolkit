---
"prettier-plugin-mmd": patch
---

Fix formatting that changed what a subgraph or a `flow` contains: an
`accDescr: a   b` inside one is now kept as written where a subgraph, a node, or
an entity is named `"a   b"`, in `flowchart`, `swimlane`, `erDiagram`, and
`agentflow` diagrams.
