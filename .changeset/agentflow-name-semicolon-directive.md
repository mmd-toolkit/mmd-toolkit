---
"prettier-plugin-mmd": patch
---

Format an `agentflow-beta` connector or flow name followed by `;`, a directive,
and spaces in one run: `connector x  ;%%{y}%%  ` on a line that holds the text
`style:#x` is now printed `connector x;%%{y}%%` at once.
