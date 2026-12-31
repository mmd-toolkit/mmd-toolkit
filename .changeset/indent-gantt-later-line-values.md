---
"prettier-plugin-mmd": minor
---

Indent the value of a `gantt` `title`, `dateFormat`, `axisFormat`, or `section`
statement that stands after a comment line: `title`, `%% c`, and `T` become
three lines, the last two indented. Earlier versions left the lines of such a
section name as written because the spaces before a name are part of it, and
tasks are grouped by the names, so the statement did not line up with the
others. The name is now indented where the spaces draw nothing and every task
stays in the same section, and is still left as written elsewhere, as beside
`section A` on one line.
