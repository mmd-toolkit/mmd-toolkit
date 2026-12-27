---
"prettier-plugin-mmd": patch
---

Print `accDescr { style:#x };` before a U+2028 and a comment as
`accDescr: style:#x;` on the first formatting in a `C4` diagram, where no
directive stands between the `}` and the comment and the line after the comment
holds only the next statement. The braces of an `accDescr {` block that holds
only such a comment are also indented at once where the block stands on the line
of a boundary call that is written on one line.
