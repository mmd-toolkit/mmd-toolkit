---
"prettier-plugin-mmd": patch
---

Fix a `flowchart` or `agentflow-beta` line that formatting split after a number
followed by a reserved word, as in `1click` or `1accTitle;:`, which mermaid.js
then rejected: `x["style:#x"]-->1click; B;` now keeps both statements on one
line.
