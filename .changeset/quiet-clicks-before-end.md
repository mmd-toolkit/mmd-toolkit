---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` output that a second formatting changed, where a directive
stands on the line of `end` after a `click` statement: of the lines
`click A href click "/go"`, `;`, and `%%{wrap}%% end`, the `;` line is now left
out at once.
