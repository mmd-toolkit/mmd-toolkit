---
"prettier-plugin-mmd": patch
---

Fix a style whose name holds an escaped colon, such as a CSS variable `--c\:d`,
being changed by formatting in block, state, flowchart, swimlane, agentflow, and
treemap diagrams. `classDef k --c\:d:red,fill:var(--c\:d)` was printed
`classDef k --c\: d:red, fill: var(--c\:d)`, which broke the variable and
dropped the red fill, and is now printed
`classDef k --c\:d: red, fill: var(--c\:d)`.
