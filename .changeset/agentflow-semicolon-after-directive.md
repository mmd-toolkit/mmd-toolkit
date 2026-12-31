---
"prettier-plugin-mmd": patch
---

Print the ignored `;` after a directive that ends an `agentflow` name in the
same place at every formatting: `connector style:#x %%{a}%% ; [T]` is now
printed `connector style:#x %%{a}%%; [T]` the first time.
