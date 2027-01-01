---
"prettier-plugin-mmd": patch
---

Keep the `;` that ends a `railroad` description after a comment with `style`:
`/*style*/accDescr`, a line break, and `{x :#;}` are no longer printed as
`/*style*/accDescr: x :#;`, which mermaid.js reads without that `;`.
