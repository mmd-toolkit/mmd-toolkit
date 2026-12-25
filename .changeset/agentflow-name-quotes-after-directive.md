---
"prettier-plugin-mmd": patch
---

Remove the quotes of an `agentflow-beta` flow or connector name that a directive
follows: `flow "x" %%{x}%% ["T"]` becomes `flow x %%{x}%% ["T"]`.
