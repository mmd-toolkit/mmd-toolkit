---
"prettier-plugin-mmd": patch
---

Keep mermaid.js from rejecting an `agentflow-beta` diagram where a `flow` moves
to a line of its own with a `;` that mermaid.js ignored: in
`A[style:#x]; flow #x;  `, with `end;C[style:#z];;` on the next line, the `;`
after `#x` is now left out.
