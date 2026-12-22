---
"prettier-plugin-mmd": patch
---

Print a run of spaces or tabs after a quoted string that holds a `,` in a style
as one space, as between any other words, and keep a run inside the string as
written: in a `swimlane` diagram, `style A content:'a ,  b   c'   x   y` was
printed `style A content: 'a, b c'   x   y` and is now printed
`style A content: 'a, b   c' x y`.
