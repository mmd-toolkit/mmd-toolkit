---
"prettier-plugin-mmd": patch
---

Fix output that mermaid.js 10.9.8 rejects when an `accDescr` block follows the
`end` of a nested `subgraph`: in
`A-->click;style A fill:#f00,stroke:red;end accDescr {};`, no space is added
after the `:`.
