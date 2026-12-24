---
"prettier-plugin-mmd": patch
---

Keep a cardinality such as `only one` as written where a number touches it in an
ER relationship: `1only one--only one B : x` becomes `1only one --|| B : x`
instead of `1 ||--|| B : x`, which mermaid.js 11.7.0 rejects.
