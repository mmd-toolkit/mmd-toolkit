---
"prettier-plugin-mmd": patch
---

Keep the `;` after an `agentflow` flow or connector name where an earlier `;`
stays on the line and mermaid.js would reject the text without it:
`A[style:#x]; flow Front x; %%{y}%%` was printed without it.
