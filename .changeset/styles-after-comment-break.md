---
"prettier-plugin-mmd": minor
---

Format the styles of a `style` or `classDef` statement that a comment or a
directive breaks over lines, in state and block diagrams:
`fill:red,font-family:A   B` after a comment line becomes
`fill: red, font-family: A B`. They had been left as written there, so a comment
before the styles changed how they were printed; now they are printed as on one
line, except where a line of the statement holds a `;`.
