---
"prettier-plugin-mmd": minor
---

Print more keywords in one case, whatever case they are written in: `CLICK`
becomes `click`, `TODAYMARKER` becomes `todayMarker`, `note RIGHT OF A` becomes
`note right of A`, `CLASSDEF` of an `erDiagram` becomes `classDef`, and
`sankey-BETA` becomes `sankey-beta`. Since 0.6.0 these keywords had been left as
written, because the documentation of mermaid.js writes no example of some of
them and because old versions reject a header in another case, so a diagram
could hold `title` in one case and `CLICK` in another. A keyword whose case
changes the diagram, such as `STYLE` in a state diagram, still stays as written.
