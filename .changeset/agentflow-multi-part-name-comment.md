---
"prettier-plugin-mmd": patch
---

Fix an `agentflow-beta` name such as `I "" J` before `;%% c` needing two runs to
settle: `connector I "" J  ;%% c` is now printed `connector I "" J %% c` at
once.
