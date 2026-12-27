---
"prettier-plugin-mmd": patch
---

Stop adding a space for a removed `;` before a comment after some
`agentflow-beta` names that end with `end` or `global`:
`connector I %%{x}%% end  ;%% c` becomes `connector I %%{x}%% end  %% c`.
