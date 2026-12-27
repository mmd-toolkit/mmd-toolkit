---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 of a `flowchart`, `swimlane-beta`, `agentflow-beta`,
`erDiagram`, or `requirementDiagram` line where a space would let a later
`direction` decide how mermaid.js reads the line: `B-->click;`, U+2028,
`direction TB` was printed as `B --> click; direction TB`, which is read without
the link, and `direction LR`, U+2028, `[direction TB]`, in a subgraph or in an
ER or requirement diagram, as `direction LR [direction TB]`, which is read as
`TB`; both now keep the U+2028.
