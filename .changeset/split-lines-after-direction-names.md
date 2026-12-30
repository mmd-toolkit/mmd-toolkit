---
"prettier-plugin-mmd": minor
---

Print the statements after an id or a subgraph name that ends with `direction`
on lines of their own where no direction follows: `A-->direction;B` becomes
`A --> direction` and `B`. `prettier-plugin-mmd@0.11.1` kept every such line
together so that a line break after `direction` is not read as a direction line,
which also kept lines where no direction follows; the `;` now stays only before
a direction, such as `TB`.
