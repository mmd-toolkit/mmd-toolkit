---
"prettier-plugin-mmd": patch
---

Fix an `agentflow` line that changed when formatted a second time, where a
comment ending with `;` followed a name: `A-->B; connector style:end %%#x;` is
now split into two lines at once.
