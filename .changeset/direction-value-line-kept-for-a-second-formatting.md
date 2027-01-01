---
"prettier-plugin-mmd": patch
---

Keep the line break before the value of a `direction` statement where the joined
line would change, or be rejected, when formatted again. In a state diagram,
`direction`, a line break, and `LR direction lr` was printed on one line, and
the next formatting turned `lr` into `LR`; it now stays on two lines.
