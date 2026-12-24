---
"prettier-plugin-mmd": patch
---

Fix an `accTitle` or `accDescr` value that was printed as a direction of the
diagram in `classDiagram`, `stateDiagram`, `erDiagram`, and `requirementDiagram`
where a directive stands before its `:`. In a `classDiagram`, `accTitle%%{x}%%:`
with `direction LR` on the next line keeps the two lines, and no longer becomes
`accTitle%%{x}%%: direction LR`.
