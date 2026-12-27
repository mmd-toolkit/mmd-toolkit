---
"prettier-plugin-mmd": patch
---

Print an `agentflow-beta` flow or connector name that a removed `;` or a comment
follows in its final form on the first formatting:
`connector "x" %%{x}%%  ;%% c` becomes `connector x %%{x}%% %% c` at once.
