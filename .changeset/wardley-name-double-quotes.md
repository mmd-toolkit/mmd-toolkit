---
"prettier-plugin-mmd": minor
---

Print a name of a Wardley map between `"` also where its text holds a character
such as `&`, `#`, `<`, a backslash, or a line break:
`component 'a&b' [0.4, 0.7]` is now printed `component "a&b" [0.4, 0.7]`. Since
0.6.0, which prints other names between `"`, such a name stayed between `'`,
because mermaid.js reads the character in a second way in some texts; it does
not in a name, so the names of one map stood in two kinds of quotes. A name
whose text holds a `"` still stays between `'`.
