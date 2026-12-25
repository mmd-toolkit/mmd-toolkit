---
"prettier-plugin-mmd": patch
---

Fix `flowchart` and `swimlane` `subgraph` lines with an empty `accDescr {}`
whose output changed on a second format and read otherwise in mermaid.js:
`subgraph S[t]accDescr {};%%{x}%%` now puts `accDescr {} %%{x}%%` on the next
line, and a U+2028 or U+2029 before a `;` stays where a space would change the
subgraph's id.
