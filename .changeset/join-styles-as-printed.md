---
"prettier-plugin-mmd": minor
---

Join the lines of a `classDef` or `style` statement of a state, ER, or block
diagram also where the statement ends with a `;`: `classDef c`, a line break,
and `fill:red,stroke:#ABC;` becomes `classDef c fill: red, stroke: #ABC;`. The
lines had been kept because mermaid.js ignores the `;` of the joined line where
a `#` touches the `:`, so such a statement stayed broken while others were
joined. The space that is printed after each `:` now keeps the `;`, so the lines
join and the style stays.
