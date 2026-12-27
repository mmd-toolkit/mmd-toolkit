---
"prettier-plugin-mmd": patch
---

Fix `flowchart`, `swimlane`, and `agentflow-beta` formatting that changed a
label where an `end` shares its line with other statements:
`B["style:"];end;C[#x;]` no longer gets a space before `end`.
