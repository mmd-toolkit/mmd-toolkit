---
"prettier-plugin-mmd": minor
---

Print more keywords in one case, whatever case they are written in: `CLICK`
becomes `click`, `sankey-BETA` becomes `sankey-beta`, `CLASSDEF` in an
`erDiagram` becomes `classDef`, `::ICON(x)` in a `kanban` board becomes
`::icon(x)`, and `note RIGHT OF A` becomes `note right of A`. They had been left
as written because the documentation of mermaid.js shows no example of some of
them, so one diagram could hold them in two cases. A keyword whose case changes
the diagram still stays, such as `STYLE` in a `state` diagram.
