---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a diagram whose settings or `style` lines
hold an escape or a character reference, such as
`"themeCSS": "* { white\u002dspace: pre }"`: `Ping  pong` is no longer printed
`Ping pong` there.
