---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` output that a second formatting changed, where a `;`
follows a `click` statement: `click A href click "/go" ;%%{wrap}%% end` is now
printed at once without the `;` and the space before it.
