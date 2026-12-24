---
"prettier-plugin-mmd": minor
---

Print a directive that stands on one line between two statements, or between the
header and a statement, on a line of its own in ten diagram types such as
`info`, `pie`, and `gitGraph`: `info %%{wrap}%%accDescr {}` is now printed as
three lines. It had been printed at the start of the line of the next statement,
where it read as a note on that statement, though a directive sets options of
the whole diagram.
