---
"prettier-plugin-mmd": patch
---

Keep a directive line at column one after a line that ends with `title`, as a
name or a value, in `requirementDiagram` and `venn-beta`: indented below
`a - satisfies -> title`, `%%{y}%%` made mermaid.js reject the formatted
diagram.
