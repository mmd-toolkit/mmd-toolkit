---
"prettier-plugin-mmd": minor
---

Leave out the spaces after an `agentflow` name that ends with `end` or `global`
also where the name holds a directive or several parts:
`connector "" I end  %% c` becomes `connector "" I end%% c`.
