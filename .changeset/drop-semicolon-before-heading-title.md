---
"prettier-plugin-mmd": minor
---

Leave out the semicolon that mermaid.js ignores before the title or the data
block of a `flow`, `connector`, or `subgraph` heading:
`connector style:#x ; [T]` becomes `connector style:#x["T"]`.
`prettier-plugin-mmd@0.11.1` kept it because removing a semicolon can change
which one mermaid.js ignores; it now goes only where it is the only semicolon of
its line.
