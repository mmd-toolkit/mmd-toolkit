---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs in the label of a `block` arrow as one space, as
in the labels of the other blocks: `A<["Label   x"]>(right)` becomes
`A<["Label x"]>(right)`. Earlier versions left such a run as written, although
the figure does not show it. A run that the figure shows, such as under a
declared `white-space`, still stays.
