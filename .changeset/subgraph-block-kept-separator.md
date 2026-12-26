---
"prettier-plugin-mmd": patch
---

Keep `subgraph "S"accDescr {` together in `flowchart` and `swimlane` when the
next line is `};B;%%x`, where the formatter used to print `subgraph S` with the
block below it. Version 0.11.0 moved a block touching the name to its own line
when that preserved the subgraph's id, but here the `;` after `}` became an
extra member and mermaid.js 10.9.8 rejected the result. The formatter now keeps
the block with the header where moving it would add that member, and still
prints `subgraph "S"accDescr {}` as `subgraph S` with the block below it.
