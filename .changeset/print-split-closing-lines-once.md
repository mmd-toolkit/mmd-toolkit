---
"prettier-plugin-mmd": patch
---

Format a line that an `end` leaves for a line of its own in one pass in two
forms: `end%%{x}%%;` (flowchart, swimlane, and sequence diagrams) is printed
`end %%{x}%%`, and `x["style:#x;"]-->b@{ shape: rect } ; end;` (flowchart,
swimlane, and agentflow) ends its line with `};`.
