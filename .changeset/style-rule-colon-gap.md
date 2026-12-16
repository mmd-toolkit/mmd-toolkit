---
"prettier-plugin-mmd": patch
---

Keep the whitespace around the `:` of a style that opens a rule in the
`classDef` of a block, state, treemap, or class diagram and in the `style` of a
class diagram: `classDef k a:hover {color:red}` was printed
`classDef k a: hover {color:red}`, which some versions of mermaid.js draw
without the rule, and is now kept.
