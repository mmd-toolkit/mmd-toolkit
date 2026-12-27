---
"prettier-plugin-mmd": patch
---

Keep the id of a `flowchart` or `swimlane` subgraph with a name such as
`style:#x` that `;` and spaces follow: `subgraph style:#x;` with spaces after it
is now printed as `subgraph style:#x` followed by one space, instead of losing
the spaces.
