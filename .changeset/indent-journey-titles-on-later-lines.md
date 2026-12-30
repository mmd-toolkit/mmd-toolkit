---
"prettier-plugin-mmd": minor
---

Indent the lines of a `journey` title that starts on a later line and keeps its
line breaks, and tidy the spaces in it: `title`, a comment line `%% c`, and
`T   U` on lines of their own are now printed with `%% c` and `T U` one level
deeper than `title`. These lines used to be printed as written because
mermaid.js reads the spaces before the title as part of it, which left them at
the left edge among indented lines. They are now indented, which draws the same,
and a title that `white-space` in a style reaches still stays as written.
