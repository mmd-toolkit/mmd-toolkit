---
"prettier-plugin-mmd": patch
---

Fix an `agentflow` text that mermaid.js rejects after formatting:
`click A href click "/u" ;B` is now printed with the space kept at the end of
the first line and `B` on the next line.
