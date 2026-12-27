---
"prettier-plugin-mmd": patch
---

Fix `accDescr` formatting in `flowchart`, `swimlane`, and `agentflow` diagrams
so a top-level line such as `A-->click;style A fill:red;B:[ #z];accDescr {d};`
prints as `A --> click;style A fill: red;B:[#z];accDescr: d;` in one pass. So do
such a line of an `agentflow` `global` whose `end` moves to the next line and a
block over several lines that `;end` follows.
