---
"prettier-plugin-mmd": minor
---

Print one space after the second `:` of a `state` alias, and one on each side of
the `:` of more one-line notes: `state "d" as A :two` becomes
`state "d" as A : two`, and `note right of A:  é` becomes `note right of A : é`.
The alias spaces had been kept as a part of the description, and since 0.6.0
notes that are empty or hold a comment, a directive, or a non-ASCII character
stayed as written, so the notes of one diagram were spaced in different ways. A
diagram that declares `white-space` keeps the alias spaces.
