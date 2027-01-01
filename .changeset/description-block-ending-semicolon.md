---
"prettier-plugin-mmd": minor
---

Print an `accDescr` block of one line of text that holds a `;` that mermaid.js
ignores in the form with the colon, as other such blocks are:
`accDescr {style:#x;y}` becomes `accDescr: style:#x;y`, and
`accDescr { a style:#x; }` becomes `accDescr: a style:#x`.
