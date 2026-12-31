---
"prettier-plugin-mmd": patch
---

Fix a second formatting changing an `accDescr { ... }` block that follows a `;`
on a line that the formatter splits, in a sequence diagram, a quadrant chart, or
an XY chart: `xychart; accDescr {style:#x;`, a line break, and `}` are now
printed with `accDescr: style:#x` at once.
