---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a diagram whose frontmatter or a directive
holds a `\` that is not before a quotation mark, or whose `classDef`,
`linkStyle`, or class diagram `style` spells `white-space` with a `\` or an
entity, as in `"themeCSS": "* { white\u002dspace: pre }"`: `Ping  pong` is no
longer printed `Ping pong` there.
