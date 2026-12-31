---
"prettier-plugin-mmd": patch
---

Print an `accDescr` block that leaves the line of another statement in its final
form at once: `A;accDescr {style:#x;` and `c}` on two lines now give `A` and the
block with its braces on lines of their own, where a second formatting changed
the output.
