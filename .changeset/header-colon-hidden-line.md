---
"prettier-plugin-mmd": patch
---

Fix a `gitGraph` or `radar-beta` header whose removed colon left the statement
after it joined to the keyword, which mermaid.js rejects:
`radar-beta:title x%%{!x}%%` is now printed `radar-beta title x %%{!x}%%`.
