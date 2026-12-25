---
"prettier-plugin-mmd": patch
---

Fix `railroad` lines that hold `style` or `classDef` and `#`, which formatting
could turn into text that mermaid.js rejects or reads otherwise. For example,
`style::='x', 'z> #';` is now printed `style = "x", 'z> #';` in one pass, and
`style::='z#';;` stays as written.
