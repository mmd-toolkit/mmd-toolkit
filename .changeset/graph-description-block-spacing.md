---
"prettier-plugin-mmd": patch
---

Fix an `accDescr` block that took a second pass to format in flowchart,
swimlane, and agentflow diagrams, where spacing the line makes mermaid.js ignore
the `;` after it: `A-->click;style A fill:red;B:[ #z];accDescr {d};` now prints
as `A --> click;style A fill: red;B:[#z];accDescr: d;` at once.
