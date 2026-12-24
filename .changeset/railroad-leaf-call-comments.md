---
"prettier-plugin-mmd": minor
---

Keep a `terminal`, `nonterminal`, or `special` call of a railroad diagram on one
line where only block comments without a line break stand inside it:
`terminal("x" /* c */)` stays as it is. Since 0.2.0 such a call was broken over
three lines to set each comment apart, although the comment fits on the line. A
call that holds a `%%` comment is still broken.
