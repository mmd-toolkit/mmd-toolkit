---
"prettier-plugin-mmd": minor
---

Indent a line of only a directive that follows an empty line after a `title` or
`section` with no text: in a `timeline`, `%%{init: {}}%%` after `title` and an
empty line is printed at the level of `title`, and the same holds in
`requirement` and `venn` diagrams after `title`. Earlier versions put such a
line at the first column, although nothing there is read, to keep one rule for
every directive line of the gap, which left the directive out of line with the
statements around it. A directive before the first empty line still stands at
the first column.
