---
"prettier-plugin-mmd": minor
---

Format the styles of a `style` or `classDef` statement of a state or block
diagram also where a comment line or a directive breaks it over lines:
`fill:red,font-family:A   B` after a comment line becomes
`fill: red, font-family: A B`. 0.6.0 left these as written, as formatting them
can change which `;` mermaid.js ignores, so a comment changed how styles were
printed. A statement with a `;` on one of its lines still stays.
