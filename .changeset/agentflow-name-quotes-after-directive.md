---
"prettier-plugin-mmd": patch
---

Remove the quotes of an `agentflow-beta` flow or connector name that a directive
follows, on the first formatting: `flow "x" %%{x}%% ["T"]` becomes
`flow x %%{x}%% ["T"]`.
