---
"prettier-plugin-mmd": patch
---

Print an `agentflow-beta` flow or connector name that has a directive before a
removed `;` in its final form on the first formatting.
`connector "x" %%{x}%%  ;%% c` becomes `connector x %%{x}%% %% c` at once, where
it kept the quotes until the second formatting.
