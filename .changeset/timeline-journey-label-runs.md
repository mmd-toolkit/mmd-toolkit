---
"prettier-plugin-mmd": minor
---

Print the whitespace of the labels of `timeline` and `journey` as one space:
`alpha  beta :   e` becomes `alpha beta : e`. It was printed as written because
mermaid.js keeps it, which left whitespace that the diagram does not show. Now
it is one space, and blanks that line colons up into a column stay.
