---
"prettier-plugin-mmd": patch
---

Fix an `accDescr { }` block on one line whose output changed on a second format:
`accDescr {`, a U+2028 or U+2029, and `a b} %% c` are now printed
`accDescr { a b } %% c` at once.
