---
"prettier-plugin-mmd": patch
---

Fix flowchart, swimlane, and agentflow output that mermaid.js rejected or read
differently, or that a second format changed, where formatting moved `end` or a
description block to its own line, or removed a space before one. For example,
`B["style:#x"];accDescr {x;y}end;` in a subgraph now stays on one line instead
of becoming `accDescr: x;y`, which mermaid.js reads as `xy`.
