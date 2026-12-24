---
"prettier-plugin-mmd": patch
---

Keep the `;` after an `agentflow` flow or connector name that ends with `end` or
`global` where an earlier `;` stays on the line:
`A[style:#x]; flow Front end; %% c` was printed without it, as text that
mermaid.js rejects.
