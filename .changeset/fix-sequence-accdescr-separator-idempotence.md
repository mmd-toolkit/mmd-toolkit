---
"prettier-plugin-mmd": patch
---

Fix a sequence diagram that is formatted differently the second time:
`accDescr {style: x}`, U+2029, and `end #;` is now printed as
`accDescr: style: x` and `end #;` the first time, and no longer keeps the U+2029
until the second time. The same holds for U+2028, and before `else #;`,
`and #;`, and `option #;`.
