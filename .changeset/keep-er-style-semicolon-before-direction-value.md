---
"prettier-plugin-mmd": patch
---

Fix an `erDiagram` style that formatting lost by dropping the `;` after a value
that ends in `direction`: `style A x:direction `, a line with only `;`, and `LR`
now keep the `;`, without which mermaid.js reads the lines as `direction LR`.
