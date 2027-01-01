---
"prettier-plugin-mmd": patch
---

Fix formatting that took several seconds for a `flowchart` or `agentflow`
statement written over a few thousand lines that hold a `;`, such as a long
chain of links.
