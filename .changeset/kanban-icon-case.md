---
"prettier-plugin-mmd": minor
---

Print the icon marker of a `kanban` board in lower case: `::ICON(x)` becomes
`::icon(x)`. The marker had been kept as written because mermaid.js reads it in
any case, so one board could hold several forms of it, while a `mindmap` had
one.
