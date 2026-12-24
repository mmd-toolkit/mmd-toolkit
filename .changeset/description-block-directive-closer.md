---
"prettier-plugin-mmd": minor
---

Indent the lines of an `accDescr {` block whose `}` stands on the line of a
directive that is not closed, as the lines of any other block: in `accDescr {`,
`a`, `%%{x`, `b`, `}`, the lines `a` and `%%{x` move one level in. Since 0.10.0
every line of such a block after the opening line was kept as written, because
the directive takes the line break after `b` and joins it to the `}`. Only what
stands on that joined line has to stay where it is, so it still does.
