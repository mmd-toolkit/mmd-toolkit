---
"prettier-plugin-mmd": patch
---

Keep quotes and link labels in place when changing them would alter how
mermaid.js reads an HTML attribute. In an architecture diagram between
`title <a` and `accTitle: z">`, the formatter now prints `service s["abc="]`
where 0.11.0 printed `service s[abc=]`.
