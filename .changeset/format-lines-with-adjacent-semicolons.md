---
"prettier-plugin-mmd": minor
---

Format the other statements of a line that holds two adjacent `;` of which the
`style` and `classDef` rule ignores the last one: `A   -->   B   style:#f00;;`
in a `stateDiagram-v2` diagram is now printed `A --> B style:#f00;;`.
