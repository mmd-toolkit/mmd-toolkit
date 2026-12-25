---
"prettier-plugin-mmd": patch
---

Print a one-line `C4` description with no directive before its text, such as
`accDescr { style:#x };` before a U+2028 and a comment, as `accDescr: style:#x;`
on the first formatting. The braces of an `accDescr {` block that holds only
such a comment before a boundary body are indented at once too, where the first
statement of the body is on a later line.
