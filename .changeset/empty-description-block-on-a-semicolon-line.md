---
"prettier-plugin-mmd": minor
---

Print an empty `accDescr {}` block on a line of its own also where a `;` keeps
the line together: in a `sequenceDiagram`, `accDescr {} A->>B: style:#x;;`
becomes `accDescr {}` and `A ->> B: style:#x;;`.
