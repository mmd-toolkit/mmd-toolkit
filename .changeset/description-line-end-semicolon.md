---
"prettier-plugin-mmd": minor
---

Drop a `;` at the end of a line of an `accDescr { … }` block that mermaid.js
removes before it reads the block: `accDescr {style:#x ;}` is printed
`accDescr: style:#x`. Earlier versions kept that `;`, and so the braces, because
removing a `;` can make mermaid.js remove another one instead, although this one
draws nothing. It is now dropped where the block reads the same without it, and
a block on one line takes the form with the colon also where a `;` stays:
`accDescr { style:#x ; ; }` becomes `accDescr: style:#x ;;`.
