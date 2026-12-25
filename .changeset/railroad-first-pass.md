---
"prettier-plugin-mmd": patch
---

Fix `railroad` lines that hold `style` or `classDef` and `#`, which formatting
could turn into text that mermaid.js rejects or reads otherwise, or print
differently on a second pass. For example, `style::='x', 'z> #';` is now printed
`style = "x", 'z> #';` in one pass.
