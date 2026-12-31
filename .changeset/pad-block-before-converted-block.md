---
"prettier-plugin-mmd": patch
---

Print `accDescr {a:}` as `accDescr { a: }` on the first formatting of
`flowchart`, `swimlane`, and `agentflow` diagrams where a later block on its
line is printed as `accDescr:`, instead of only on the second.
