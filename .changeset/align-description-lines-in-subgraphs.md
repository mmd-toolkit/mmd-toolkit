---
"prettier-plugin-mmd": minor
---

Format an `accDescr` inside a `flowchart`, `swimlane`, or `erDiagram` subgraph,
or in an `agentflow` `flow` or `global` body, like any other: `accDescr {`,
`  first line`, `    second line`, `}` in a subgraph now has both lines at the
same level, and runs of spaces in a one-line text become one space. Earlier
versions kept the lines of such a block as written because mermaid.js also adds
the text to what the subgraph holds, which left every such block out of line
with the diagram around it. The text is now formatted unless that would change
which name of the diagram it is, such as `a   b` beside a subgraph named
`"a   b"`.
