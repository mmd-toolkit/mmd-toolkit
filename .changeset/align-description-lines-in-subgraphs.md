---
"prettier-plugin-mmd": minor
---

Align the lines of an `accDescr` block inside a `flowchart`, `swimlane`, or
`erDiagram` subgraph, or in an `agentflow` `flow` or `global` body, like those
of any other block: `accDescr {`, `  first line`, `    second line`, `}` in a
subgraph now has both lines at the same level. Earlier versions kept such lines
as written because mermaid.js also adds the text to what the subgraph holds,
which left every such block out of line with the diagram around it. The lines
are now aligned where that cannot change what the subgraph holds, and kept where
a name differs from the text only in spaces and line breaks.
