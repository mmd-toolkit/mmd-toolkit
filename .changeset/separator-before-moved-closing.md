---
"prettier-plugin-mmd": patch
---

Fix a U+2028 or U+2029 line separator that a second formatting changed on a line
from which the first one moved an `end` or an `else` to a line of its own: in a
`sequenceDiagram` loop, `A->>B`, U+2028, and `: #35;; end # style:#x;` is now
printed with `A ->> B: #35;;` at once.
