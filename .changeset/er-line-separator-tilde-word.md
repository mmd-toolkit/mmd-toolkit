---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 after a `~` type of an `er` diagram where a space would
let the type run on to a later `~`. `List~int~ a "x;"`, U+2028, and
`List~str~ b` on one line were printed with a space, which mermaid.js reads as
one attribute.
