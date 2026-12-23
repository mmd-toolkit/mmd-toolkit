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
in a `kanban` board, stays as written. So does a `%%` that a version of
mermaid.js that counts reads as a part of the statement it touches, such as the
one in `timeline LR%% c` or, in a state diagram, in `A --> B;%% c` and in a
transition such as `A --> B%% c` inside a composite state.
