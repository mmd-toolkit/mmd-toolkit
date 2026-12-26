---
"prettier-plugin-mmd": patch
---

Break the calls of a `railroad` rule that follows a broken call on its line in
one pass: `b=optional(terminal(": #"));` after a rule with `style` is broken
over lines at once, where 0.11.0 reached this form only on the third formatting.
