---
"prettier-plugin-mmd": minor
---

Print the keyword `classDef` of a `quadrantChart` in the case of the examples in
the documentation of mermaid.js: `CLASSDEF c color: #ff0000` becomes
`classDef c color: #ff0000`. Version 0.6.0 printed the other keywords in that
case and left `classDef` as written, because mermaid.js can read a line that
ends with a `;` differently with another case of it, so one chart could hold
several spellings of it. A `quadrantChart` is drawn the same with either
spelling, so its `classDef` now has one form too.
