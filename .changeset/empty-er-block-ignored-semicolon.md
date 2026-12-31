---
"prettier-plugin-mmd": patch
---

Keep a `;` in an empty `erDiagram` block where removing it would change what is
drawn: `A["style:#amp;"] { ;`, a line break, and `}` become
`A["style:#amp;"] {;}`, not `A["style:#amp;"] {}`, which draws the alias
`style:#amp` instead of `style:&`.
