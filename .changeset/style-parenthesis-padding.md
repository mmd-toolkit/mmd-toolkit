---
"prettier-plugin-mmd": minor
---

Print a style and a color without spaces or tabs just inside their parentheses:
`classDef k fill:rgb( 1, 2, 3 )` becomes `classDef k fill: rgb(1, 2, 3)`, and
`rect rgb( 1 ,2,3 )` in a `sequenceDiagram` becomes `rect rgb(1, 2, 3)`. Since
0.7.0 (0.9.0 for `rect` and `venn-beta` colors) this whitespace had been taken
for a part of the value, so one color came out in several forms. A `style` of a
`state` diagram with a single `:` still keeps it.
