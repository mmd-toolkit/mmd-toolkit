---
"prettier-plugin-mmd": patch
---

Fix a `flowchart` or `swimlane` `subgraph` line with an empty `accDescr {}`
after a title whose output changed on a second format:
`subgraph S[t]accDescr {};%%{x}%%`, whose first output mermaid.js 10.9.8
rejected, now puts `accDescr {} %%{x}%%` on the next line.
