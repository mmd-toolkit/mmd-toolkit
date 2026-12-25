---
"prettier-plugin-mmd": patch
---

Fix an empty line left at the end of an `agentflow-beta` text that a second
formatting removed: `connector click F` with a last line `  ;` is now printed
`connector click F` at once.
