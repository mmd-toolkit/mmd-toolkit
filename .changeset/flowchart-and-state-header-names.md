---
"prettier-plugin-mmd": minor
---

Print the header `graph` as `flowchart` and `stateDiagram` as `stateDiagram-v2`:
`graph LR` becomes `flowchart LR`. Earlier versions kept the name that was
written, because a diagram that sets `defaultRenderer` can draw the two names
differently, so the same diagram came out under two names. Now only such a
diagram keeps its name.
