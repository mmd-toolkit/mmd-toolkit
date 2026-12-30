---
"prettier-plugin-mmd": patch
---

Fix formatting of a `requirementDiagram` `class` statement over several lines
that made mermaid.js reject the output: `class a`, `"b" `, and `,c.d` on three
lines keep the space after `"b"`, and `"b" c` on a later line keeps the quotes.
