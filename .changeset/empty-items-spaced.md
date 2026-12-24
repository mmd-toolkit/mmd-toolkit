---
"prettier-plugin-mmd": minor
---

Print one space between the `:` or `,` around an empty item in `journey` and
`gantt` data: `A: 3: a,,b` becomes `A: 3: a, , b`. Before, no space stood before
an empty item because it prints nothing, so the marks ran together as `,,` or
`::` and the item was easy to miss. The space now shows where the item is, while
data that ends in an empty item, such as `A: 3: a,`, still ends at its last
mark.
