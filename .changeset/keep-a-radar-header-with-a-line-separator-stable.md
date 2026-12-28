---
"prettier-plugin-mmd": patch
---

Fix a `radar` header that a second format changed again, where a `%%{` that is
not closed holds a U+2028 or a U+2029 and the `:` after it is left out: the two
spaces of `%%{wrap}%%  %%{last}%%:axis a` are now one on the first format.
