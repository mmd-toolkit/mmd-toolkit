---
"prettier-plugin-mmd": minor
---

Print a statement that follows a description block on a line of its own also
where the line holds `;`, except in `flowchart` and `agentflow` diagrams:
`accDescr {d} Person(a,"x;")` becomes `accDescr: d` and `Person(a, "x;")`.
Formatting kept such statements on one line, since a line break can change which
`;` mermaid.js ignores, so the description block and the statement after it
stayed crowded on one line. Now a `;` that mermaid.js ignores is left out where
a new line would read it (`accDescr { style:#x } A;B: 5` becomes
`accDescr: style:#x` and `AB: 5`), and the line stays whole where the new lines
would not be read the same, as in `accDescr {style:#x} title a %;%{wrap}%% b`.
