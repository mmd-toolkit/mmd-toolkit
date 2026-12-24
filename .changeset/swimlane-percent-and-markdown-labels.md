---
"prettier-plugin-mmd": minor
---

Print the labels of swimlane links that hold `%%` or markdown between `|`:
`A -- a%%b --> B` becomes `A -->|a%%b| B`. Version 0.6.0, which began to print
swimlane labels between `|`, left these as written, for which its documents gave
no reason, so the links of one diagram stood in two forms. They now have the
form of the other labels, and a label that holds a `|` stays as written.
