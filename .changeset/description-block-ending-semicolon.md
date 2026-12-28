---
"prettier-plugin-mmd": minor
---

Print a one-line `accDescr { ... }` block whose text ends like `style:#x;` in
the form with the colon, as other one-line blocks are:
`accDescr { a style:#x; }` becomes `accDescr: a style:#x;`, and
`accDescr: a style:#x` in flowchart, agentflow, sequence, quadrant, and XY
charts.
