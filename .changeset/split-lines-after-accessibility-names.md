---
"prettier-plugin-mmd": minor
---

Print the statements after an id or a subgraph name that ends with `accTitle` or
`accDescr` on lines of their own in `flowchart`, `swimlane`, and `agentflow`
diagrams: `A-->accTitle;B` becomes `A --> accTitle` and `B`. Earlier versions
kept each such line together so that a line break after the word is not read as
part of an accessibility statement, which also kept the lines where no `:`
follows and the word is only a name. These lines are now split, and the `;`
still stays before a `:`.
