---
"prettier-plugin-mmd": patch
---

Keep the spaces beside `direction` and its value inside `"` on a direction line
of an `erDiagram`, which an older mermaid.js reads as a part of a name:
`"x   direction TB   y"` was printed with one space each, which could merge two
entities there.
