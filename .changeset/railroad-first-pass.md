---
"prettier-plugin-mmd": patch
---

Fix `railroad` lines that hold `style` or `classDef` and `#`:
`style::='x', 'z> #';` is printed `style = "x", 'z> #';` in one pass, and
`style::='z#';;` stays as written instead of becoming text that mermaid.js
rejects.
