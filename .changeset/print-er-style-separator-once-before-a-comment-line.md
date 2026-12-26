---
"prettier-plugin-mmd": patch
---

Fix a U+2028 or U+2029 that each format repeated once more at the end of an ER
`style` or `classDef` statement before a comment line, as in
`"n;m" style n fill:red`, U+2029, a line break, and `%% c`.
