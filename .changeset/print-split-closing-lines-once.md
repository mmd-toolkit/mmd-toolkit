---
"prettier-plugin-mmd": patch
---

Format a line that an `end` leaves for a line of its own in one pass in two
forms: `A-->click;B["style:#x;"];C;end%%{x}%%;` (flowchart, swimlane, and
sequence diagrams) ends its line with `end %%{x}%%`, and
`A-->B["style:#x;"] ; end;` (flowchart, swimlane, and agentflow) with `];`.
