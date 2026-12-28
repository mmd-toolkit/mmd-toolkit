---
"prettier-plugin-mmd": minor
---

Print the statements of a line that holds `;` on lines of their own where
mermaid.js reads them the same: `A[x;] --> B; C` in a `flowchart` becomes
`A[x;] --> B` and `C`, and `accDescr {d} Person(a,"x;")` becomes `accDescr: d`
and `Person(a, "x;")`. A `;` that mermaid.js ignores on the joined line and
would read after the break is removed, so `accDescr { style:#x } A;B: 5` in a
`journey` diagram becomes `accDescr: style:#x` and `AB: 5`.
