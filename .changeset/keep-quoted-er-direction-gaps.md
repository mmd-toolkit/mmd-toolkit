---
"prettier-plugin-mmd": patch
---

Keep the spaces beside `direction` and its value on a direction line of an
`erDiagram` where an older mermaid.js can read them as a part of a quoted name:
`"x   direction TB   y"` was printed with one space each, which could merge two
entities there.
