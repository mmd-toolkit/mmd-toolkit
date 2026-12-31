---
"prettier-plugin-mmd": minor
---

Leave out the semicolon that mermaid.js ignores before the title or the data
block of a `flow`, `connector`, or `subgraph` heading:
`connector style:#x ; [T]` becomes `connector style:#x["T"]`. Until now it was
kept, because removing a semicolon can change which one mermaid.js ignores, and
the space and semicolon made the title look cut off from its name. It now goes,
and is still kept where removing it would change what mermaid.js reads, as after
`A["style:#x"];` on the same line.
