---
"prettier-plugin-mmd": patch
---

Drop a U+2028 or U+2029 before the `;` of an ER `style` or `classDef` statement
together with the `;` also where the styles stay as written, as in
`"A;style:#x" classDef c fill:red`, U+2029, `;`. Before a comment line,
mermaid.js read the next statement into the style.
