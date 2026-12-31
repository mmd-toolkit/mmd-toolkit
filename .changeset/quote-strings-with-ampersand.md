---
"prettier-plugin-mmd": minor
---

Print a string that holds a `&` between `"`: `terminal('a&b')` becomes
`terminal("a&b")`. 0.6.0 began to print strings between `"` but kept one with a
`&` as written, since mermaid.js can read a `&` a second way, as in an entity,
so one diagram held both quotes. mermaid.js reads the two quotes the same, so
only the quote changes, and a string with a `#` or a `<` still stays.
