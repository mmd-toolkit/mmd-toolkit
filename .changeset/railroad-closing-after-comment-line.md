---
"prettier-plugin-mmd": minor
---

Print the `)` of a `railroad` call on its own line after comments or directives
on the lines before it: a last argument followed by the line `/* c */)` now
gives `/* c */` and `)` on two lines. This also fixes an error on the second
formatting of a call whose `)` follows `%%{!:}%%`.
