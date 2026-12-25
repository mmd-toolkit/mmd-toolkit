---
"prettier-plugin-mmd": minor
---

Print every text of a call in a C4 diagram in quotes, and a name such as an
alias without them: `Rel(a, b, "L", "T", Described,)` becomes
`Rel(a, b, "L", "T", "Described",)`, and `Person("h#i", "G")` becomes
`Person(h#i, "G")`. Since 0.8.0 some texts, such as a label, had been printed in
quotes, and others, such as the description of a relationship, left as written
because the examples of mermaid.js do not write those, so one call could mix
texts with and without quotes. Now all texts of a call have quotes.
