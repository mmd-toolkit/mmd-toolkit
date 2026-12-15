---
"prettier-plugin-mmd": patch
---

Print the runs of spaces in a one-line `accDescr { ... }` block as one space,
and leave out the spaces before a `;` that mermaid.js ignores at its end: in an
architecture diagram `accDescr { a   b style:#x  ; }` is now printed
`accDescr { a b style:#x; }`.
