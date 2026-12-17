---
"prettier-plugin-mmd": minor
---

Drop the spaces and tabs at the end of the lines of an `accDescr { … }` block,
in every diagram type including `timeline`: `accDescr {`, `a` and two spaces,
`b`, and `}` become `accDescr {`, `a`, `b`, and `}`. Earlier versions kept them
as written, which left whitespace at the end of a line that the rest of the
formatted text does not have, and the new form draws the same figure. They stay
inside a `subgraph` of a `flowchart`, `er`, or `swimlane` and in a `flow` or
`global` body of `agentflow`, where mermaid.js reads the lines as the name of a
node or as the members of a later flow, and a no-break space or an ideographic
space at the end of a line stays.
