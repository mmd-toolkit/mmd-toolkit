---
"prettier-plugin-mmd": minor
---

Print a `railroad` EBNF sequence without commas: `r = "a", "b";` becomes
`r = "a" "b";`. The first release kept each comma as written, which left two
forms of one sequence, also within one rule; now the form of the mermaid.js
examples is printed, and a comma with a comment or a directive beside it stays.
