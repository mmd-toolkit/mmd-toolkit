---
"prettier-plugin-mmd": patch
---

Fix an `agentflow-beta` name such as `""` losing the `;` it needs:
`flow "" ;%% c` was printed `flow "" %% c`, which mermaid.js rejects, and is now
printed `flow "" ; %% c`.
