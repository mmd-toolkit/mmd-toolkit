---
"prettier-plugin-mmd": minor
---

Print one space on each side of the colon of a one-line note of a `stateDiagram`
also where its text holds characters outside ASCII, a comment, or a directive,
or is empty: `note right of A:  é` becomes `note right of A : é`. Version 0.6.0,
which began to space the colon, left these notes as written, for which its
documents gave no reason, so the notes of one diagram could be spaced in
different ways. They are now spaced as the other notes are.
