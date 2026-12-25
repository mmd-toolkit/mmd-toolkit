---
"prettier-plugin-mmd": minor
---

Print one space between the `:` or `,` around an empty item in `journey` and
`gantt` data and in the arguments of a `click` call: `A: 3: a,,b` becomes
`A: 3: a, , b`, and `f(x,,y)` becomes `f(x, , y)`. Since 0.6.0 such arguments
were left as written, so the calls of one diagram could differ, and the marks of
such data ran together. Data that ends in an empty item still ends at its last
mark.
