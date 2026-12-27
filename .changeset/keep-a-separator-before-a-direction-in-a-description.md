---
"prettier-plugin-mmd": patch
---

Fix an `accDescr { }` block that lost its description after formatting: in
`accDescr {`, U+2028 or U+2029, and `"direction LR"}`, the character is now kept
instead of printed as a space, which made the line a direction line.
