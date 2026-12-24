---
"prettier-plugin-mmd": minor
---

Print one space before a comment that touches what stands before it on its line,
in every diagram type: `A[y]%% d` in a `kanban` board becomes `A[y] %% d`. Such
a comment stayed where it was, so the comments of one diagram could stand in two
forms. A `%%` stays as written where a version of mermaid.js reads it as part of
what is before it, or rejects a space there, such as `S%% x` in a `kanban`
board.
