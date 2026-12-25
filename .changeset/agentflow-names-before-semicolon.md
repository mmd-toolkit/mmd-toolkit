---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` flow and connector names before a `;`, where formatting
could drop a `;` that mermaid.js needs or take a second run to settle:
`flow "" ;%% c` was printed `flow "" %% c`, which it rejects, and is now printed
`flow "" ; %% c`.
