---
"prettier-plugin-mmd": minor
---

Print one space after each `,` of the arguments of a `click` call also where an
argument is empty: `f(x,,y)` becomes `f(x, , y)`. Version 0.6.0 began to print
that space and left arguments with an empty one as written, for which its
documents gave no reason, so the spaces after their commas could differ from
those of any other call. mermaid.js passes the same arguments to the function in
both forms.
