---
"prettier-plugin-mmd": minor
---

Print the closer of a `kanban` shape as the one that matches its opener: `S[x)`
is now printed `S[x]`. Earlier versions kept both as written, since mermaid.js
does not ask them to match, which left a shape that reads as a typing mistake.
The board is drawn the same, and a closer after `(-` that follows a text without
quotes, as in `D(-x)`, stays.
