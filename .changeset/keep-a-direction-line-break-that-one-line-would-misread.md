---
"prettier-plugin-mmd": patch
---

Keep the line break between `direction` and its value in a `classDiagram`,
`erDiagram`, `requirementDiagram`, or `stateDiagram-v2` where one line would
give another direction: `direction`, a line break, and `LR direction TB` became
`direction LR direction TB`, which mermaid.js reads as `TB`.
