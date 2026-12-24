---
"prettier-plugin-mmd": patch
---

Fix an `accTitle` or `accDescr` value that became a direction of the diagram in
`classDiagram`, `stateDiagram`, `erDiagram`, and `requirementDiagram` where a
directive stands before its `:`, such as `accTitle%%{x}%%:` with `direction LR`
on the next line.
