---
"prettier-plugin-mmd": patch
---

Keep an ignored `;` out of the description, the title, and a name that ends in
`click`, and keep the `;` members of a subgraph or a flow, when formatting an
`accDescr` block, as in the `flowchart` line
`A-->click;style A fill:#f00,stroke:red;accDescr {d};`, now printed as
`A --> click;style A fill:#f00,stroke:red;accDescr: d;` with the description
`d`.
