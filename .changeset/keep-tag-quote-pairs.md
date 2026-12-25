---
"prettier-plugin-mmd": patch
---

Keep quotes, and link labels that hold a `"`, as written throughout a diagram if
removing or moving a `"` would change which quotes mermaid.js pairs in an HTML
tag. In an `architecture` diagram between `title <a` and `accTitle: z">`, the
formatter now prints `service s["abc="]` where 0.11.0 printed `service s[abc=]`.
