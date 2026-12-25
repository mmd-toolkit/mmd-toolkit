---
"prettier-plugin-mmd": patch
---

Fix a C4 diagram that needed a second formatting: after a U+2028 or U+2029 and a
comment following a `{` or `}`, the next line is formatted at once.
