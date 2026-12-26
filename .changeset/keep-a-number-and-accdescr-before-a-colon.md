---
"prettier-plugin-mmd": patch
---

Fix a `flowchart` or `agentflow-beta` line that formatting split after a number
followed by `accTitle` or `accDescr` where the next statement starts with `:`,
which mermaid.js then rejected: `A-->1accDescr;:` now keeps both statements on
one line.
