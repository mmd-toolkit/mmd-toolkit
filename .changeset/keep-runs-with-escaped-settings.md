---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a diagram whose frontmatter or a directive
spells `white-space` with an escape, as in
`"themeCSS": "* { white\u002dspace: pre }"`, and in the label of a `block` shape
that a `classDef` spelling it with an escape or an entity reaches: `Ping  pong`
is no longer printed `Ping pong` there.
