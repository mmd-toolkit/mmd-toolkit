---
"prettier-plugin-mmd": minor
---

Print a statement that follows a description block on a line of its own also
where the line holds `;`, except in `flowchart` and `agentflow` diagrams:
`accDescr {d} Person(a,"x;")` becomes `accDescr: d` and `Person(a, "x;")`. A `;`
that mermaid.js ignores on the joined line and would read after the break is
removed, so `accDescr { style:#x } A;B: 5` in a `journey` diagram becomes
`accDescr: style:#x` and `AB: 5`.
