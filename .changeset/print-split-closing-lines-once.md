---
"prettier-plugin-mmd": patch
---

Format a line that an `end` leaves for a line of its own in one pass in two
forms: `end%%{x}%%;` ends its line with `end %%{x}%%` after
`A-->click;B["style:#x;"];C;` (flowchart and swimlane diagrams) or
`participant P@{ "style":"x:#y;" };` (sequence diagrams), and
`A-->B["style:#x;"] ; end;` (flowchart, swimlane, and agentflow) ends with `];`.
