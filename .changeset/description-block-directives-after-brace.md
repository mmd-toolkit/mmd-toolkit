---
"prettier-plugin-mmd": minor
---

Print a directive that stands alone after the `{` of an `accDescr` block on a
line of its own inside the block, and in some diagram types also a comment that
a U+2028 or U+2029 puts there: `accDescr { %%{init: {}}%%` followed by the text
on the next line becomes `accDescr {`, `%%{init: {}}%%`, and the text on lines
of their own.
