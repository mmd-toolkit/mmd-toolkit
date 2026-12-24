---
"prettier-plugin-mmd": minor
---

Print the icon marker of a `kanban` board in lower case: `::ICON(x)` becomes
`::icon(x)`. Earlier versions kept the marker as written, because mermaid.js
reads it in any case, so one board could hold several forms of it. It now has
the form that the documentation uses.
