---
"prettier-plugin-mmd": minor
---

Print a run of empty lines in an `accDescr { … }` block as one empty line, and
print none at its start or its end, except in the text of a `flowchart`, `er`,
or `swimlane` `subgraph` and of an `agentflow` `flow` or `global` body, where
mermaid.js reads the lines as the name of a node or as the members of a later
flow: `accDescr {`, an empty line, `a`, two empty lines, `b`, an empty line, and
`}` become `accDescr {`, `a`, an empty line, `b`, and `}`. Earlier versions kept
every empty line as written, so the block did not look like the statements
around it, where a run of empty lines is one.
