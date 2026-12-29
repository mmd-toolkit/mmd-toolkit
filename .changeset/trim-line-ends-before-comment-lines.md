---
"prettier-plugin-mmd": minor
---

Print no spaces or tabs at the end of a line inside a `classDiagram` statement,
and one space there in a `requirementDiagram`, which needs it: `direction `, a
comment line, and `LR` in a class diagram becomes `direction`, the comment, and
`LR`. Earlier versions kept the whitespace before the first line break as
written, since mermaid.js needs it there in a relation of a requirement diagram,
but a longer run of it draws nothing and stayed as stray characters at the end
of a line. Now such a relation keeps one space there, which mermaid.js still
accepts, and a class diagram keeps none.
