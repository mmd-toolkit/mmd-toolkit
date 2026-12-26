---
"prettier-plugin-mmd": patch
---

Fix output that a second formatting changed, where a directive that is not
closed stands on the line of an `end`, a closing `}`, or an `else`, `and`, or
`option`: `%%{wrap x end` is printed `%%{wrap x` and `end` on two lines, without
a space after `x`.
