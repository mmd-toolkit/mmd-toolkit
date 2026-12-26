---
"prettier-plugin-mmd": patch
---

Fix the space before a comment after an `agentflow-beta` flow or connector name
of just `end` or `global` that follows a directive: `connector %%{x}%%end %% c`
becomes `connector %%{x}%%end%% c`.
