---
"prettier-plugin-mmd": patch
---

Fix a `railroad` description block that made mermaid.js reject the diagram or
lose the rules after it: with `%%{!style}%% accDescr` before it, a
`{x} %%{!p}%% a=terminal(":#");` on the next line now stays there.
