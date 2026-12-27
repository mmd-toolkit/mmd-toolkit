---
"prettier-plugin-mmd": patch
---

Keep the backquotes of a `classDiagram` name that an empty `accDescr` block or
an `href` touches: ``A --> `B`accDescr{}`` was printed `A --> BaccDescr {}`,
which mermaid.js rejects.
