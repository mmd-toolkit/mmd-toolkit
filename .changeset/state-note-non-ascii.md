---
"prettier-plugin-mmd": minor
---

Print one space on each side of the colon of a one-line note of a `stateDiagram`
also where its text holds characters outside ASCII, a comment, or a directive,
or is empty: `note right of A:  é` becomes `note right of A : é`. Since 0.6.0
the colon had been spaced for the other notes only, so the notes of one diagram
could be spaced in different ways.
