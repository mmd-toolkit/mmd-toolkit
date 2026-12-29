---
"prettier-plugin-mmd": minor
---

Print a one-line `accDescr { ... }` block whose text ends like `style:#x;` in
the form with the colon, as other one-line blocks are:
`accDescr { a style:#x; }` becomes `accDescr: a style:#x;`, or
`accDescr: a style:#x` in a diagram whose statements a `;` separates, such as a
flowchart.
