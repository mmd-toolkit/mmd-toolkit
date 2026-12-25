---
"prettier-plugin-mmd": patch
---

Fix `agentflow` formatting that moved `accDescr {}` off the line of a `global`
or `flow` header and left the `;` after it behind, which mermaid.js reads as a
new element: `flow S["t"]accDescr {};%%{init: {}}%%` was printed with
`accDescr {};%%{init: {}}%%` under `flow S["t"]`, and is now printed with
`accDescr {}%%{init: {}}%%` there.
