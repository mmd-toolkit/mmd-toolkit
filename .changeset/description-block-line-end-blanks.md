---
"prettier-plugin-mmd": minor
---

Drop the spaces and tabs at the end of the lines of an `accDescr { … }` block,
also in `timeline`: `accDescr {`, `a` and two spaces, `b`, and `}` become
`accDescr {`, `a`, `b`, and `}`. A `subgraph` of `flowchart`, `er`, or
`swimlane` and a `flow` or `global` body of `agentflow` keep them, since
mermaid.js reads those lines as the name of a node or as the members of a later
flow.
