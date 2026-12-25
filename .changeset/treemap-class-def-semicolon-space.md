---
"prettier-plugin-mmd": patch
---

Keep the space before a `;` in a `treemap` `classDef` where removing it changes
the drawing: with `zz` on the line after `classDef`,
`zz fill:#f00 ; classDef yy color:red` lost the space, and with it the class
`yy`.
