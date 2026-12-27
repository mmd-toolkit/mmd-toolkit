---
"prettier-plugin-mmd": patch
---

Keep the `TD` of a `direction` statement in a flowchart or `swimlane` diagram,
and the `TB` of a `flowchart` header, where a `subgraph` has a `direction` only
in a later `subgraph` with its id that does not contain it, since `TB` and `TD`
there change the figure in some versions of mermaid.js. For example, the outer
`direction TD` now stays around two `subgraph S` of which only the second has
`direction TB`.
