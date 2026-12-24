---
"prettier-plugin-mmd": minor
---

Print one space after each `,` of the arguments of a `click` call also where an
argument is empty: `f(x,,y)` becomes `f(x, , y)`. Version 0.6.0 began to print
that space and left such arguments as written, so the calls of one diagram could
differ.
