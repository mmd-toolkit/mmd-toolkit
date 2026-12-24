---
"prettier-plugin-mmd": minor
---

Print one space on each side of the colon of every one-line note of a
`stateDiagram`: `note right of A:  é` becomes `note right of A : é`. Version
0.6.0 began to print them and left notes as written that are empty or hold a
comment, a directive, or a character outside ASCII, so the notes of one diagram
were spaced in different ways.
