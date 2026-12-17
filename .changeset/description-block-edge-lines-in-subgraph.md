---
"prettier-plugin-mmd": minor
---

Put the first line of text, and the comment lines and directive lines at the
start and the end, of an `accDescr { … }` block inside a flowchart, ER, or
swimlane `subgraph` or an agentflow `flow` one level inside the block, and drop
the empty lines at its start and its end: `accDescr {`, a line `a` at column 0,
and `}` become `accDescr {`, an indented `a`, and `}`. The lines of text after
the first keep their columns as written, since mermaid.js reads them as the name
of a node.
