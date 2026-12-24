---
"prettier-plugin-mmd": minor
---

Print a name of a Wardley map between `"` also where it holds a character such
as `&`, `#`, or `<`: `component 'a&b' [0.4, 0.7]` becomes
`component "a&b" [0.4, 0.7]`. Since 0.6.0 such a name stayed between `'` because
mermaid.js reads the character in a second way in some texts, so the names of
one map stood in two kinds of quotes. A name that holds a `"` still stays
between `'`.
