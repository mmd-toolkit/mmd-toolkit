---
"prettier-plugin-mmd": patch
---

Keep the spaces beside `direction` and its value between the first and the last
`"` of a direction line of an `erDiagram`, where an older mermaid.js reads
names: `"x   direction TB   y"` was printed with one space each, which could
merge two entities there.
