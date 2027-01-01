---
"prettier-plugin-mmd": minor
---

Print a flowchart or agentflow name with letters outside ASCII, with a `-` after
a keyword, or with a run of spaces, an `agentflow-beta` name such as `end`, and
a label that starts with `_`, without quotes: `subgraph "組"` becomes
`subgraph 組`, and `A["_start"]` becomes `A[_start]`. The earlier rule kept
these quotes as a precaution, though mermaid.js draws them the same, so one
diagram held both spellings. Quotes still stay where removing them would change
the reading, such as `"1end"`.
