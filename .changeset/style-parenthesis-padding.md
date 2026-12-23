---
"prettier-plugin-mmd": minor
---

Print a style without spaces or tabs just inside its parentheses:
`style A fill:url( a,b )` in a `block-beta` becomes `style A fill: url(a,b)`,
and `classDef k fill:rgb( 1, 2, 3 )` becomes `classDef k fill: rgb(1, 2, 3)`.
Since 0.7.0 the whitespace inside `url(` and beside a parenthesis of a style was
left as written because it was taken for a part of the value, so one style came
out in several forms although CSS reads them the same. Now it is left out,
except in a `style` of a state diagram that 10.9.8 draws as text, one with no
`:` after its first style, and the rest inside `url(`, such as the whitespace
around a `,`, stays as written.
