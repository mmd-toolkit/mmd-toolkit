---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a text that CSS gives `white-space`, and
print them as one space in a text that only has the word near it:
`title Ping  pong` is no longer printed `title Ping pong` in a diagram with
`"themeCSS": "* { white\u002dspace: pre }"`, and `title a white-space  b` is
printed `title a white-space b`. 0.6.0 kept the runs of every text of a diagram
that holds the word `white-space` anywhere, so a title, a setting such as
`title`, or a comment that mentions the word kept the runs while it changes no
drawing, and a setting that spells the word `white\u002dspace` still lost them
while the CSS applies. Now the runs stay where the `themeCSS` or the
`fontFamily` of the frontmatter or of a directive declares the property with a
value that keeps them, such as `pre` and not `normal`, also spelled with an
escape, and where the `classDef` or `style` of a `block`, `agentflow`, `er`, or
`treemap` diagram sets it on that text.
