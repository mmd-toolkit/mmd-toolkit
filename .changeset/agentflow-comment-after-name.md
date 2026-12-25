---
"prettier-plugin-mmd": patch
---

Stop adding a space for a removed `;` before a comment after an `agentflow-beta`
name with a directive before `end` or `global`, so
`connector I %%{x}%% end  ;%% c` becomes `connector I %%{x}%% end  %% c`.
