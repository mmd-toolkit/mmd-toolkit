---
"prettier-plugin-mmd": minor
---

Indent the comment lines and the text of a `title` whose text follows them one
level deeper than `title`, as an `accTitle:` value is, in `journey`, `gantt`,
`timeline`, `sequence`, `venn`, and `c4` diagrams: under `title`, the lines
`%% c` and `T` written at the first column are now indented by four spaces.
These lines were left as written so that the comment stayed on a line of its
own, which also left them at whatever column they were typed in, out of line
with the rest of the diagram. They are now indented like other continued lines
and still stand on their own lines, except where `white-space` is declared for
the title, which draws the indentation and keeps them as written.
