---
"prettier-plugin-mmd": minor
---

Print the two EBNF notations of `railroad` in one form: `x?` becomes `[x]`, and
`{x}` becomes `x*`. The first release kept the written notation, which left two
forms of one rule; now the form of the mermaid.js examples is printed, and a
mark with a comment or a directive between it and what it marks stays.
