---
"prettier-plugin-mmd": patch
---

Print an empty `erDiagram` block before a directive that is not closed as `{}`
also where that directive joins the next line: `A {`, `} %%{x y`, and `B` on
three lines become `A {} %%{x y` and `B` on two.
