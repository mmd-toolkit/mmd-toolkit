---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in a text that CSS gives a `white-space` that
keeps them, such as `pre`, and print them as one space in a text that only has
the word `white-space` or `swimlane` near it: `title Ping  pong` is no longer
printed `title Ping pong` in a diagram with
`"themeCSS": "* { white\u002dspace: pre }"`, and `title a white-space  b` is
printed `title a white-space b`. 0.6.0 kept the runs of every text of a diagram
that holds the word `white-space` anywhere (0.7.0 also left the spaces before
the colons of its `gantt` tasks as written), and the titles of the subgraphs and
flows of a diagram that holds `swimlane`, so a title, a comment, or a label that
only mentions the word kept them while it changes no drawing, and a setting that
spells the word `white\u002dspace` still lost the runs while the CSS applies.
Now the runs stay where a declared `white-space` reaches the text, also when it
is spelled with an escape, with the spaces at the start of a title in a
`sequenceDiagram`, `journey`, `timeline`, and C4 diagram and at both ends in a
`gantt` and a `venn-beta` diagram, and in the titles of a diagram that draws
lanes.
