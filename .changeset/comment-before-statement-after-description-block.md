---
"prettier-plugin-mmd": patch
---

Print an `accDescr` block with the `:` at once where a block comment and then a
statement follow it on its line in a `railroad` diagram: `accDescr {d} /* c */`
before a rule stayed a block until a second formatting, and now becomes
`accDescr: d`, with the comment and the rule on the next line.
