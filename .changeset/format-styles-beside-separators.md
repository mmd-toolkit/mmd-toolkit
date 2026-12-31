---
"prettier-plugin-mmd": minor
---

Format the styles of `style`, `classDef`, and `linkStyle` statements that hold
an empty style, end in a character such as a no-break space, or share a line
with a `;`: `classDef c fill:#f00 , ,stroke:#333` becomes
`classDef c fill: #f00, , stroke: #333`. Such statements were often left as
written, because the formatter could not tell what the spaces it adds would
change there.
