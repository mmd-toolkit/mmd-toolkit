---
"prettier-plugin-mmd": minor
---

Drop a `;` that stands alone in a `subgraph` of a `flowchart` or `swimlane`
diagram, or in a `flow` or `global` of an `agentflow-beta` diagram: in a
subgraph, `A`, `;`, and `B` on three lines are now printed as `A` and `B`.
Earlier versions kept such a `;` on a line of its own because mermaid.js counts
it as a member of the subgraph, which left a stray `;` in the output although
nothing is drawn for it. It is now removed as at the top level, and stays where
it does draw something, as in a diagram with `subgraph ";"` or `connector ";"`.
