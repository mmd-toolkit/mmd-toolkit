---
"prettier-plugin-mmd": patch
---

Fix an `erDiagram` or `requirementDiagram` `accTitle:` or `accDescr:` statement
changing on a second formatting after a directive and the `}` or `end`:
`%%{init: {}}%% end accTitle:` above `direction LR` is now printed at once as
`end` and, on the next line, `accTitle: direction LR`.
