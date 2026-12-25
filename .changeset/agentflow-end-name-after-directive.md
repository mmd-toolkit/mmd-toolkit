---
"prettier-plugin-mmd": patch
---

Fix the spaces left after an `agentflow-beta` flow or connector name that ends
with `end` or `global` after a directive: `connector I %%{x}%% end  ;%% c`
becomes `connector I %%{x}%% end%% c`, not `connector I %%{x}%% end   %% c`.
