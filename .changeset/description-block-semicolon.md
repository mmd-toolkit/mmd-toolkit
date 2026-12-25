---
"prettier-plugin-mmd": patch
---

Fix formatting that added a `;` to the accessible description of an `accDescr`
block on a line where `style` makes mermaid.js ignore that `;`:
`A-->click;style A fill:#f00,stroke:red;accDescr {d};` now prints as
`A --> click;style A fill:#f00,stroke:red;accDescr: d;`, and the description
stays `d`.
