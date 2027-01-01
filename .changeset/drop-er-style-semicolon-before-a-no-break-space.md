---
"prettier-plugin-mmd": minor
---

Format the styles of an `erDiagram` `classDef` or `style` whose `;` follows a
directive and a no-break space, and drop the `;`: `style A fill:red%%{x}%%`, a
no-break space, and `;` becomes `style A fill: red%%{x}%%` and the no-break
space. mermaid.js draws the same without the `;`, and the no-break space stays.
