---
"prettier-plugin-mmd": minor
---

Print every positional text of a call in a C4 diagram in quotes:
`Rel(a, b, "L", "T", Described,)` becomes `Rel(a, b, "L", "T", "Described",)`.
Since 0.8.0 the label, the technology, the type, and the description of an
element had been printed in quotes and the other texts left as written, because
the examples of mermaid.js write none of them, so one call could mix texts with
and without quotes. Now all of them have quotes, while a name such as the alias
of an element is still printed without them.
