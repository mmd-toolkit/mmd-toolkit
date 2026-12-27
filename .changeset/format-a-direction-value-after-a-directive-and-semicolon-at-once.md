---
"prettier-plugin-mmd": patch
---

Print a `direction` value on the line after a directive and a `;` that
mermaid.js ignores in one run in `classDiagram`, `erDiagram`,
`requirementDiagram`, and `stateDiagram-v2`: in a `classDiagram`,
`style:#a direction %%{init: {}}%%;`, a line break, and `LR` is printed
`style:#a direction %%{init: {}}%%;LR`, without the space before `LR` that the
next run used to remove.
