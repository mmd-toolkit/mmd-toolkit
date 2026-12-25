---
"prettier-plugin-mmd": patch
---

Keep a `:` or `,` as written inside a string, a `url(`, a rule, or a comment of
a style: `style A fill:url(a,b)` in a `classDiagram` was printed
`style A fill: url(a, b)`, and `url(http://x)` in a `state` diagram became
`url(http: //x)`. Since 0.6.0 (0.7.0 for `treemap`) the space after each `,` of
a style also changed your addresses and strings. The `,` between two styles
still gets its space.
