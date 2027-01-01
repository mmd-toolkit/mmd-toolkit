---
"prettier-plugin-mmd": patch
---

Keep the line breaks of an `accDescr` block after a comment or a text such as
`%%{!style}%%` on its line where the joined line could lose a `;` of the
description: `/*style*/accDescr`, a line break, and `{x :#;}` are no longer
printed as `/*style*/accDescr: x :#;`, which mermaid.js reads without that `;`.
