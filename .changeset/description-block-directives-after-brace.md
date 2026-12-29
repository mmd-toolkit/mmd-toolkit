---
"prettier-plugin-mmd": minor
---

Print a directive that stands alone after the `{` of an `accDescr` block on a
line of its own inside the block, and in some diagram types also a comment that
a U+2028 or U+2029 puts there: `accDescr { %%{init: {}}%%` followed by the text
on the next line becomes `accDescr {`, `%%{init: {}}%%`, and the text on lines
of their own. Earlier versions kept such a directive on the line of the `{`,
where it was written, which left it outside the indented lines of the block. It
now stands with the other lines inside the block, and stays beside the `{` where
moving it is not safe, such as on the header line of a `timeline` that has a
direction.
