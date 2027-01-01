---
"prettier-plugin-mmd": patch
---

Keep the line breaks of an `accDescr` block where a comment or a text such as
`%%{!style}%%` beside it holds `style`, a `:`, a `#`, or a `;` and the joined
line could lose a `;` of the description: `/*style*/accDescr`, a line break, and
`{x :#;}` are no longer printed as `/*style*/accDescr: x :#;`, which mermaid.js
reads without that `;`.
