---
"prettier-plugin-mmd": patch
---

Fix an `agentflow` text being rejected by mermaid.js after formatting, where a
line of only a directive follows a `click` statement that holds an erased
`click`, such as `click A href click "/u"`: the line `%%{init: {}}%%` was
printed with two spaces before it and is now printed at the first column.
