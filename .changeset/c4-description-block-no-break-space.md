---
"prettier-plugin-mmd": minor
---

Print a no-break space before the `{` of an `accDescr` block in a `C4` diagram
as a space, as in the other diagram types: `C4Context accDescr`, a no-break
space, and `{` becomes `C4Context accDescr {`. Earlier versions kept such a
character as written, out of care for Unicode whitespace around the block, which
left a character that looks like a space and is not one. Whitespace that ends no
line is now printed as a space, while a U+2028 on the header line stays as
written.
