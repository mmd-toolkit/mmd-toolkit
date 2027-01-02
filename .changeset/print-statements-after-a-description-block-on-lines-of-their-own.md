---
"prettier-plugin-mmd": minor
---

Print the statements of a line that holds `;` on lines of their own where
mermaid.js reads them the same: `A[x;] --> B; C` in a `flowchart` becomes
`A[x;] --> B` and `C`, and `accDescr {d} Person(a,"x;")` becomes `accDescr: d`
and `Person(a, "x;")`. Formatting kept such statements on one line, since a line
break can change which `;` mermaid.js ignores, so they stayed crowded on one
line. Now a `;` that mermaid.js ignores is left out where a new line would read
it (`accDescr { style:#x } A;B: 5` in a `journey` diagram becomes
`accDescr: style:#x` and `AB: 5`), and the line stays whole where the new lines
would not be read the same, as in `accDescr {style:#x} title a %;%{wrap}%% b`.
