---
"prettier-plugin-mmd": minor
---

Drop a `;` that stands alone in a `subgraph` of a `flowchart` or `swimlane`
diagram, or in a `flow` or `global` of an `agentflow-beta` diagram, which
earlier versions kept on a line of its own: in a subgraph, `A`, `;`, and `B` on
three lines are now printed as `A` and `B`. The `;` stays in a diagram where a
subgraph, a flow, or a connector has the id `;`, as with `subgraph ";"` or
`connector ";"`.
