---
"prettier-plugin-mmd": patch
---

Keep the `;` members of `flowchart` and `swimlane` subgraphs and of
`agentflow-beta` flows where formatting splits a line at an `accDescr` block or
before `end`, by keeping the line or its spacing as written, as in
`A[style:#x];; accDescr {%%{b}%%d} B;` or
`subgraph s;A-->click;B[style];C:[ #x];accDescr{d};end;`.
