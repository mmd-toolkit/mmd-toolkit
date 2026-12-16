---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a text that CSS gives a `white-space` that
keeps them, such as `pre`, and print them as one space in a text that only has
the word `white-space` or `swimlane` near it: `title Ping  pong` is no longer
printed `title Ping pong` in a diagram with
`"themeCSS": "* { white\u002dspace: pre }"`, and `title a white-space  b` is
printed `title a white-space b`. 0.6.0 kept the runs of every text of a diagram
that holds the word anywhere, and left the colons of a `gantt` chart as written,
so a title, a setting such as `title`, or a comment that mentions the word kept
them while it changes no drawing, and a setting that spells the word
`white\u002dspace` still lost the runs while the CSS applies. Now the runs stay
in the texts that a declared `white-space` reaches, also where the declaration
is spelled with an escape, a title there keeps the spaces at its start in a
`sequenceDiagram`, `journey`, `timeline`, and C4 diagram, and at both ends in a
`gantt` and a `venn-beta` diagram, and a `gantt` chart keeps the colons of its
tasks as written only there.
