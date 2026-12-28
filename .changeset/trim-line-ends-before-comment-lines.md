---
"prettier-plugin-mmd": minor
---

Print no whitespace at the end of a line inside a `classDiagram` statement, and
one space there in a `requirementDiagram`, which needs it: `direction `, a
comment line, and `LR` in a class diagram becomes `direction`, the comment, and
`LR`. Earlier versions kept the whitespace before the first line break as
written, but it draws nothing and stayed as stray characters at the end of a
line.
