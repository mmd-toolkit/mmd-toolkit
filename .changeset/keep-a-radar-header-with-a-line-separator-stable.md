---
"prettier-plugin-mmd": patch
---

Fix a `radar` header that a second format changed again, where its `:` is left
out and a `%%{` that is not closed on it holds a U+2028. The spaces before the
directives are now printed on the first format.
