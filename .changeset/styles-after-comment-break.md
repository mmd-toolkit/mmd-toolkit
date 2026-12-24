---
"prettier-plugin-mmd": minor
---

Format the styles of a `style` or `classDef` statement that a comment or a
directive breaks over lines, in state and block diagrams:
`fill:red,font-family:A   B` after a comment line becomes
`fill: red, font-family: A B`. 0.6.0, which began to format these styles, left
them as written there, because printing a style can change which `;` mermaid.js
ignores, and with it whether a second formatting joins the lines, but that made
a comment before the styles change how they were printed. They are now printed
as on one line, except where a line of the statement holds a `;`, so a second
formatting changes nothing.
