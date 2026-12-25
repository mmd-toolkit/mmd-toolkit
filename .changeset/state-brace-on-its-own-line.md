---
"prettier-plugin-mmd": patch
---

Fix composite states whose `{` stands on a later line, where the printed text
could hold an empty line that mermaid.js rejects or change on a second
formatting.
