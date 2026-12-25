---
"prettier-plugin-mmd": minor
---

Print more keywords in one case: `CLICK` becomes `click`, `sankey-BETA` becomes
`sankey-beta`, `::ICON(x)` becomes `::icon(x)`, `note RIGHT OF A` becomes
`note right of A`, and `CLASSDEF` becomes `classDef` in `erDiagram` and
`quadrantChart`. They had been left as written (since 0.6.0 for most) because
the documentation of mermaid.js shows no example of them or because the case can
change the diagram, so one diagram could hold them in two cases. A keyword whose
case does change it still stays, such as `LEFT OF` in a `state` note.
