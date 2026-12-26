---
"prettier-plugin-mmd": patch
---

Keep `subgraph "S"accDescr {` together in `flowchart` and `swimlane` when the
next line is `};B;%%x`, which was printed as `subgraph S` with the block on the
lines below. mermaid.js 10.9.8 rejected that output.
