---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` inside `url(` and inside a comment as written
in the `style` and `classDef` of class, block, and state diagrams and in the
`classDef` of treemap diagrams: `style A fill:url(a,b)` was printed
`style A fill: url(a, b)`, which some versions of mermaid.js draw differently,
and is now printed `style A fill: url(a,b)`.
