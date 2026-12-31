---
"prettier-plugin-mmd": patch
---

Fix an `accTitle` or `accDescr` value on a later line, after a directive and a
U+2028 or U+2029, being joined to the keyword's line only by a second
formatting.
