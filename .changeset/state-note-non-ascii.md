---
"prettier-plugin-mmd": minor
---

Print one space on each side of the colon of each one-line note of a
`stateDiagram` whose `:` has a space or a tab beside it and at most one before
it: `note right of A:  é` becomes `note right of A : é`. Version 0.6.0 began to
print them and left notes as written that are empty or hold a comment, a
directive, or a character outside ASCII, so the notes of one diagram were spaced
in different ways.
