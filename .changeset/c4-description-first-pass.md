---
"prettier-plugin-mmd": patch
---

Print a `C4` diagram in its final form on the first formatting where a U+2028 or
U+2029 starts a comment line after or inside a description block: after
`accDescr { style:#x };` such a comment now gives `accDescr: style:#x;` at once.
