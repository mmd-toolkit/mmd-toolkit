---
"prettier-plugin-mmd": patch
---

Break the calls of a `railroad` rule that follows a broken call on its line in
one pass: `b=optional(terminal(": #"));` after a rule with `style` is broken
over lines at once, where it first moved to a new line on the second formatting.
