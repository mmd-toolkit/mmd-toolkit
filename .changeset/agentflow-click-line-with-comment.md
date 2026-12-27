---
"prettier-plugin-mmd": patch
---

Fix `agentflow-beta` output that mermaid.js rejects, where directives, a `;`,
and a comment follow a `click` statement: the line `%%{init: {}}%%;%%{wrap x`
below `click A href click "/u"` is no longer indented where `%%{wrap}%% %% c`
follows it.
