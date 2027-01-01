---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 inside a directive as written where the line break after
the directive is joined: it was printed as a space in places such as a
`flowchart` `accTitle` line.
