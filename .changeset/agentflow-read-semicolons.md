---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` formatting around a `;`, and around whitespace or a
directive beside it, where the output was rejected or read differently by
mermaid.js, or changed again on the next run. For example, with
`A[style:#x]; accDescr {d} flow #x;` on the line before `end;C[style:#z];;`, the
flow was printed `flow #x;`, which mermaid.js rejects, and is now printed
`flow #x`.
