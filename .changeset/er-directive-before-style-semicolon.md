---
"prettier-plugin-mmd": patch
---

Fix an ER `style` or `classDef` statement that ends with a directive and a
space, with its `;` on a later line, being formatted so that the next line
became a part of the style: an entity on that line left the diagram, and the
text could stop being accepted.
