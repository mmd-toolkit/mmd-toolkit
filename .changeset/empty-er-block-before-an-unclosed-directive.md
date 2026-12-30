---
"prettier-plugin-mmd": patch
---

Print an empty `erDiagram` block before a directive that is not closed as `{}`
also where more text follows on the next line: `A {`, a line break, and `} %%{x`
become `A {} %%{x`.
