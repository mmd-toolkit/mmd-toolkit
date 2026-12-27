---
"prettier-plugin-mmd": patch
---

Keep an ignored `;` out of the description and the title, and keep the `;`
members of a subgraph, when formatting an `accDescr` block, as in the
`flowchart` line `A-->click;style A fill:#f00,stroke:red;accDescr {d};`, now
printed as `A --> click;style A fill:#f00,stroke:red;accDescr: d;` with the
description `d`.
