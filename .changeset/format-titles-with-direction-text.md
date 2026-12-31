---
"prettier-plugin-mmd": minor
---

Format an `accTitle` or `accDescr:` line of a `flowchart`, `swimlane`, or
`agentflow` diagram that holds a direction text: `accTitle :   t;direction TB`
is printed `accTitle: t;direction TB`. Before, the whole line was kept as
written, because mermaid.js reads it indented as a direction, so the whitespace
around its `:` stayed as well. Only the indentation is kept now, which is what
mermaid.js needs.
