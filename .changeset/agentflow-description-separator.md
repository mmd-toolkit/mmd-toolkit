---
"prettier-plugin-mmd": patch
---

Keep an `accDescr` block a block where writing it as `accDescr:` changed the
description: after `A["style;"];` in a flowchart, `accDescr {`, U+2028, ` :#x;}`
was printed as `accDescr: :#x;`, which mermaid.js reads as `:#x`.
