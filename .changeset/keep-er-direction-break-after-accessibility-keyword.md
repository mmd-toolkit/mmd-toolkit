---
"prettier-plugin-mmd": patch
---

Keep the line break of an `erDiagram` direction line after an `accTitle:` or
`accDescr:` on that line, as in `x accTitle: a direction` and `TB` on the next
line, which an older mermaid.js read as one title when the lines were joined.
