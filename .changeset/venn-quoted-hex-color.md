---
"prettier-plugin-mmd": patch
---

Fix a quoted hexadecimal color in a `venn-beta` `style` changing again on the
second formatting: `style A fill: "#ABC"` is now printed `style A fill: #abc` at
once, instead of `style A fill: #ABC` first.
