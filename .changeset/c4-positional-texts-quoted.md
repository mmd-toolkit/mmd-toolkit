---
"prettier-plugin-mmd": minor
---

Print every positional text of a call in a C4 diagram in quotes:
`Rel(a, b, "L", "T", Described,)` becomes `Rel(a, b, "L", "T", "Described",)`.
Since 0.8.0 some of these texts, such as a label, had been printed in quotes,
and others, such as the description of a relation, left as written, because the
examples of mermaid.js do not write those, so one call could mix texts with and
without quotes. Now all of them have quotes, while a name such as the alias of
an element is still printed without them.
