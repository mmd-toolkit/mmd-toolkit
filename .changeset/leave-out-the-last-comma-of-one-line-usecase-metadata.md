---
"prettier-plugin-mmd": minor
---

Leave out the comma after the last property of a one-line `@{ ... }` in a
`usecase` diagram: `@{ icon: 'x', }` becomes `@{ icon: "x" }`. Earlier versions
kept it as a written separator, although Prettier writes no such comma in an
object on one line. Only a one-line block loses it, and a block written on
several lines keeps its commas.
