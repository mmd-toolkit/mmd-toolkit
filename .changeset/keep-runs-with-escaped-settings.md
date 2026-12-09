---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in the texts of a diagram whose settings spell
`white-space` with an escape, such as
`"themeCSS": "* { white\u002dspace: pre }"`: `Ping  pong` is no longer printed
`Ping pong`, which that setting draws with both spaces. A `\` in the
frontmatter, in a directive, or in a `style` or `classDef` line now keeps the
texts as written, as the word `white-space` itself already did.
