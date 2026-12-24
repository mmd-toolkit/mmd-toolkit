---
"prettier-plugin-mmd": minor
---

Print the labels of swimlane links that hold `%%` or markdown between `|`:
`A -- a%%b --> B` becomes `A -->|a%%b| B`. Version 0.6.0 began to print swimlane
labels so and left these as written, so the links of one diagram stood in two
forms. A label that holds a `|` stays as written.
