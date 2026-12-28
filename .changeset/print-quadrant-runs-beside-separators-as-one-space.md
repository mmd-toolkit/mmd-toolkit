---
"prettier-plugin-mmd": minor
---

Print a run of spaces beside a U+2028 or U+2029 inside a text of a
`quadrantChart` as one space: `a`, two spaces, U+2028, `b` becomes `a`, one
space, U+2028, `b`. 0.6.0 kept every text with such a character as written,
because mermaid.js reads some lines by where it stands, which left runs that the
drawing does not show. The character itself still stays.
