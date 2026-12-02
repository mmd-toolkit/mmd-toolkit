---
"prettier-plugin-mmd": patch
---

Fix a sequence diagram being formatted differently the second time: with
`accDescr {style: x}`, U+2029 or U+2028, and `end #;`, the character is now
dropped at the first formatting, as it is before an `end` without such a
comment.
