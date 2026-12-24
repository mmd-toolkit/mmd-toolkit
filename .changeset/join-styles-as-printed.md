---
"prettier-plugin-mmd": minor
---

Join the lines of a `classDef` or `style` statement of a state, ER, or block
diagram also where it ends with a `;`: `classDef c`, a line break, and
`fill:red,stroke:#ABC;` becomes `classDef c fill: red, stroke: #ABC;`. Earlier
versions left it broken, because mermaid.js ignores that `;` on a joined line
where a `#` touches a `:`; the space now printed after the `:` keeps it.
