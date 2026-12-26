---
"prettier-plugin-mmd": patch
---

Format a line of a flowchart, swimlane, or agentflow diagram that ends with an
`end` in one pass, where a `;` before it kept the statements together:
`x["style:#x"]-->direction; end; end` lost the `;` after `direction` only at the
second format.
