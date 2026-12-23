---
"prettier-plugin-mmd": minor
---

Print one space before a comment that touches what stands before it on its line
in `C4`, class, cynefin, gitGraph, ishikawa, kanban, mindmap, requirement,
state, and timeline diagrams: `A[y]%% d` in a `kanban` board becomes
`A[y] %% d`. Such a comment stayed where it was, since a comment with whitespace
before it had one space and one without had none, so the comments of one diagram
could stand in two forms. Each now has the space that Prettier prints before a
comment at the end of a line, and a `%%` that is part of a text, such as `S%% x`
in a `kanban` board, stays as written.
