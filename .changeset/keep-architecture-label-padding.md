---
"prettier-plugin-mmd": patch
---

Keep the space after `[` in an `architecture` label that starts with a quote
without a partner, so that the quote does not start a string that reads on into
later lines: `service s[ "open ]` is printed `service s[ "open]`, not
`service s["open]`.
