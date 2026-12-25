---
"prettier-plugin-mmd": patch
---

Fix an ER diagram where a number touches a cardinality or a name:
`1only one--only one B : x` is now printed `1only one --|| B : x`, not
`1 ||--|| B : x`, which mermaid.js 11.7.0 rejects. A name such as `2a` also
stays on one line, where splitting it changed the figure.
