---
"prettier-plugin-mmd": minor
---

Print a run of empty lines in an `accDescr { … }` block as one empty line, and
drop the empty lines at its start and its end: `accDescr {`, an empty line, `a`,
two empty lines, `b`, an empty line, and `}` become `accDescr {`, `a`, an empty
line, `b`, and `}`. Earlier versions kept every empty line as written, which
left the block looking different from the statements around it, where Prettier's
rule for a function body is followed. A description in a flowchart, ER, or
agentflow `subgraph` or `flow` keeps the empty lines between its lines of text,
because mermaid.js reads that text as the name of a node.
