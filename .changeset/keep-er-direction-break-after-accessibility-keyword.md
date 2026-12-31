---
"prettier-plugin-mmd": patch
---

Keep the line break of an `erDiagram` direction line after an `accTitle:` or
`accDescr:` on that line, as in `x accTitle: a direction` and `TB` on the next
line. Joining the lines, as before, made an older mermaid.js read `TB` and the
text after it as part of the title or the description.
