---
"prettier-plugin-mmd": minor
---

Format the styles of an `erDiagram` `classDef` or `style` whose `;` follows a
directive and a no-break space, and drop the `;`: `style A fill:red%%{x}%%`, a
no-break space, and `;` becomes `style A fill: red%%{x}%%` and the no-break
space. Such a statement was left as written to keep the no-break space, which
mermaid.js draws, so its styles were not formatted. Only the `;`, which draws
nothing, is dropped now, and the no-break space still stays.
