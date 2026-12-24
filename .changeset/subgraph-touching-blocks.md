---
"prettier-plugin-mmd": minor
---

Print an empty `accDescr {}` that touches a subgraph name on its own line
(`flowchart`, `swimlane`): `subgraph "T"accDescr {}` becomes `subgraph T` and
`accDescr {}` below it. It had stayed on the header line because moving it can
change the subgraph's id, which happens only where a space or tab follows the
name or a block. There the blocks still stay, as in `subgraph "T" accDescr {}`.
