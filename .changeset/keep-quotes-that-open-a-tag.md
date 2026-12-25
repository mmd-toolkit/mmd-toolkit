---
"prettier-plugin-mmd": patch
---

Keep the single quotes, or add none, where a double quote would let mermaid.js
read text after a `<` as an HTML attribute and draw it differently: after
`title <a`, the label `'x='` stays as written.
