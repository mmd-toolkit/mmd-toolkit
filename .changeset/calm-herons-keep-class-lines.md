---
"prettier-plugin-mmd": patch
---

Fix formatting of a `requirementDiagram` `class` statement over several lines
that made mermaid.js reject the output: a line of only spaces is no longer
printed as an empty line there, `class a`, `"b" `, and `,c.d` on three lines
keep the space after `"b"`, and `"b" c` after a comment line keeps the quotes.
