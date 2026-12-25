---
"prettier-plugin-mmd": patch
---

Keep quotes and the link labels that hold them, or where that is not enough the
whole diagram, as written if formatting would change which `"` mermaid.js reads
as `'` in an HTML tag. In an `architecture` diagram between `title <a` and
`accTitle: z">`, the formatter now prints `service s["abc="]` where 0.11.0
printed `service s[abc=]`.
