---
"prettier-plugin-mmd": patch
---

Fix `agentflow` formatting that moved `accDescr {}` off the line of a `global`
or `flow` header and left the `;` after it behind as a new element:
`flow S["t"]accDescr {};` is now printed `flow S["t"]` and `accDescr {}`.
