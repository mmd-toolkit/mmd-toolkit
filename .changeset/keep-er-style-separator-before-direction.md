---
"prettier-plugin-mmd": patch
---

Fix a U+2028 or U+2029 before a `:` of an ER `style` or `classDef` statement
where a direction follows on its line, as in `style A x:y,`, U+2028, and
`:direction LR`: keep the character, which was printed as a space and turned the
line into a direction.
