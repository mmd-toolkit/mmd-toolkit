---
"prettier-plugin-mmd": patch
---

Keep a line with an `accDescr` block together where splitting it would add or
remove a `;` member of a `flowchart` or `swimlane` subgraph or of an
`agentflow-beta` flow. For example, in a subgraph, `A accDescr {` followed by
`};B-->click;` is no longer printed with `accDescr` on a line of its own, which
added `;` to the members.
