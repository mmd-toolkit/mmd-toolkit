---
"prettier-plugin-mmd": minor
---

Drop a `;` that draws nothing beside a U+2028 or U+2029 at the end of a line of
a `flowchart`, `swimlane`, or `agentflow` diagram, and one after a directive at
the end of a `sequence` diagram: `autonumber %%{wrap}%%;` on the last line is
printed `autonumber %%{wrap}%%`.
