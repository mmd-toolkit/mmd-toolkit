---
"prettier-plugin-mmd": minor
---

Print one space before a directive at the end of a line in a `railroad` diagram:
`r = "a";%%{wrap}%%` becomes `r = "a"; %%{wrap}%%`. After the `;` of a
`railroad-abnf` rule no space is added, since mermaid.js rejects it there.
