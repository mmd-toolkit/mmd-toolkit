---
"prettier-plugin-mmd": patch
---

Fix formatting that lost a `;` of an `accDescr` text after a label holding
`style:#` on its line, when a directive ends that line, in flowchart, swimlane,
agentflow, `erDiagram`, `radar-beta`, and `xychart` diagrams:
`axis a["style:#x"] accDescr %%{x}%%` with `{ D; }` on the next line is now
printed on two lines, `axis a["style:#x"]` and `accDescr%%{x}%%: D;`.
