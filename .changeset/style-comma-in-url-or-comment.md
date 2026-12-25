---
"prettier-plugin-mmd": patch
---

Keep a `:` as written inside a string, a `url(`, or a rule of a style, and a `,`
inside a `url(` or a comment of a style and, in most diagram types, inside a
string: `style A fill:url(a,b)` in a `classDiagram` was printed
`style A fill: url(a, b)`, and `style A fill:red,url(http://x)` in a
`stateDiagram` got `url(http: //x)`. Since 0.6.0 (0.7.0 for `treemap`) the space
after each `,` of a style also changed your addresses and strings. The `,`
between two styles still gets its space.
