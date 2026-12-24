---
"prettier-plugin-mmd": minor
---

Print the keyword `classDef` of a `quadrantChart` as the documentation of
mermaid.js writes it: `CLASSDEF c color: #ff0000` becomes
`classDef c color: #ff0000`. 0.6.0 did so for the other keywords but not this
one, as mermaid.js can read a line ending with `;` differently in another case,
so one chart could hold several spellings, though the figure is the same.
