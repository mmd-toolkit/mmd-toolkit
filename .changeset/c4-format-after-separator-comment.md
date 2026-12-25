---
"prettier-plugin-mmd": patch
---

Fix a C4 diagram where a U+2028 or U+2029 and a comment after a `{` or `}` left
the next line unformatted or in need of a second formatting: the line is now
formatted at once.
