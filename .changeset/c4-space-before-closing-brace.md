---
"prettier-plugin-mmd": minor
---

Print one space before the `}` of a `C4` boundary where it stays on the line of
the statement before it: `Person(a, "x;")}` is now `Person(a, "x;") }`. The `}`
was left touching so that formatting did not join or separate neighbours, but it
then read as part of that statement. With the space it stands apart as the end
of the boundary, and other neighbours that touch stay touching, such as an empty
`accDescr {}` written right after a statement.
