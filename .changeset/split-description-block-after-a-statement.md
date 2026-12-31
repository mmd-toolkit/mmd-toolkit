---
"prettier-plugin-mmd": patch
---

Print an `accDescr` block that leaves the line of another statement in its final
form at once: a `flowchart` with `A;accDescr {style:#x; ` (a space at the end)
and `c}` on the next line now gives `A` and the block with its braces on lines
of their own, where a second formatting changed the output.
