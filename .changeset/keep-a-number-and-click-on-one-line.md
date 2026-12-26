---
"prettier-plugin-mmd": patch
---

Fix a `flowchart` or `agentflow-beta` line that formatting split after a number
followed by `click`, as in `1click`, which mermaid.js then rejected:
`x["style:#x"]-->1click; B;` now keeps both statements on one line.
