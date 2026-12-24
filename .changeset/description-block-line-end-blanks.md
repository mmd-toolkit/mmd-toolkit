---
"prettier-plugin-mmd": minor
---

Drop the spaces and tabs at the end of the lines of text of an `accDescr { … }`
block in every diagram type that has one except `eventmodeling`: `accDescr {`,
`a` and two spaces, `b`, and `}` become `accDescr {`, `a`, `b`, and `}`. A run
of them before a directive that ends such a line becomes one space. Until now
the formatter kept the whole text of the block as written apart from its
indentation (documented for `timeline` since 0.2.0 and for the other types since
0.3.0), so a formatted file still ended lines with spaces that Prettier removes
in every other text, although the description that mermaid.js draws is the same
without them. The new rule drops them where the drawing stays the same, and
keeps them, but for the last line of text, in a `subgraph` of `flowchart`, `er`,
or `swimlane` and in a `flow` or `global` body of `agentflow`, where mermaid.js
reads the line as the name of a node or as the members of a later flow.
