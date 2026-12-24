---
"prettier-plugin-mmd": minor
---

Print the position `RIGHT OF` of a note in a `stateDiagram` as `right of`:
`note RIGHT OF A : x` becomes `note right of A : x`. It had been kept as written
because changing its case was taken to change the diagram, which holds only for
`LEFT OF`, since mermaid.js draws every other position on the right. A `LEFT OF`
is still printed as written.
