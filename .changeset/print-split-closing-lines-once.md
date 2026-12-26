---
"prettier-plugin-mmd": patch
---

Fix `flowchart` and `agentflow` output that changed when it was formatted again
after the `end` of a subgraph moved to a line of its own: `end%%{x}%%;` is now
printed `end %%{x}%%` at once.
