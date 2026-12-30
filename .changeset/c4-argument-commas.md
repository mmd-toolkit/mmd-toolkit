---
"prettier-plugin-mmd": minor
---

Print the arguments of a `C4` call with a comma between every two and no comma
after a last argument in quotes: `Person(a,"A""D",)` becomes
`Person(a, "A", "D")`. Earlier releases added and removed no comma, so that no
argument would change its place, but mermaid.js reads both forms the same, so
one call was printed in several ways. A comma after a last argument without
quotes stays, as in `Person(a,)`, since without it the `)` would be part of that
argument.
