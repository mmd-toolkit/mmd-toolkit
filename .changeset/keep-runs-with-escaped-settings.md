---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a diagram whose settings write `white-space`
with an escape, such as `"themeCSS": "* { white\u002dspace: pre }"`, which draws
both spaces of `Ping  pong`: the formatter no longer prints `Ping pong`.
