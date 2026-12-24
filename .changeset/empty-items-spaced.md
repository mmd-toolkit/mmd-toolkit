---
"prettier-plugin-mmd": minor
---

Print one space between the `:` or `,` around an empty item in `journey` and
`gantt` data: `A: 3: a,,b` becomes `A: 3: a, , b`. The marks ran together, so
the item was easy to miss. Data that ends in an empty item, such as `A: 3: a,`,
still ends at its last mark.
