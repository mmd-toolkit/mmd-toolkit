---
"prettier-plugin-mmd": minor
---

Print a line break for a U+2028 or U+2029 inside an `accDescr { }` block of an
`info` diagram, which draws no description: `accDescr {A`, U+2028, and `B}` now
print `A` and `B` on lines of their own.
