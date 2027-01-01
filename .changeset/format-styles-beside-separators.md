---
"prettier-plugin-mmd": minor
---

Format the styles of `style`, `classDef`, and `linkStyle` statements that hold
an empty style, end in a character such as a no-break space, or share a line
with a `;`: `classDef c fill:#f00 , ,stroke:#333` becomes
`classDef c fill: #f00, , stroke: #333`. Since 0.9.0 such statements were often
left as written, in case the spaces that the formatter adds changed how
mermaid.js reads them, so their styles stayed packed beside formatted ones. They
are now formatted wherever mermaid.js draws the same figure.
