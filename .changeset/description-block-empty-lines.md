---
"prettier-plugin-mmd": minor
---

Print a run of empty lines in an `accDescr { … }` block as one empty line, and
print none at its start or its end: `accDescr {`, an empty line, `a`, two empty
lines, `b`, an empty line, and `}` become `accDescr {`, `a`, an empty line, `b`,
and `}`. Until now the formatter kept every empty line of such a block as
written, as part of its text, so a formatted block could open with an empty line
or hold two in a row where the statements around it hold at most one, although
the description that mermaid.js draws is the same without them. The new rule
drops them where the drawing stays the same, and keeps them in the text of a
`subgraph` of `flowchart`, `er`, or `swimlane` and of a `flow` or `global` body
of `agentflow`, where mermaid.js reads the lines as the name of a node or as the
members of a later flow.
