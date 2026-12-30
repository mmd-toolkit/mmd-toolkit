---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs between two parts of an `erDiagram` line that
stays on its line because a number touches the text after it as one space:
`1a   B` becomes `1a B`. The number keeps touching that text, which mermaid.js
reads with it.
