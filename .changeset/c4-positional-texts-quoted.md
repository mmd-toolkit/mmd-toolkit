---
"prettier-plugin-mmd": minor
---

Print every positional text of a call in a C4 diagram in quotes where the label
of an element is: `Rel(a, b, "L", "T", Described,)` is now printed
`Rel(a, b, "L", "T", "Described",)`. Earlier versions kept the description of a
node and of a relationship, the arguments of `RelIndex`, the sprite, the tags,
and the link as written, because the examples of mermaid.js write none of them,
so whether a text of a call had quotes depended on how it was typed.
