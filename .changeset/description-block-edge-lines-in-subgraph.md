---
"prettier-plugin-mmd": minor
---

Put the first line of text, and the comment lines and directive lines at the
start and the end, of an `accDescr { … }` block inside a `flowchart`, `er`, or
`swimlane` `subgraph` or an `agentflow` `flow` one level inside the block, and
drop the empty lines at its start and its end: `accDescr {`, a line `a` at
column 0, and `}` become `accDescr {`, an indented `a`, and `}`. Until now the
formatter kept every line of such a block as written, since mermaid.js reads its
text as the name of a node, so even a line that is no part of that name could
stand to the left of the block. The new rule moves only those lines, and keeps
the later lines of text in their columns.
