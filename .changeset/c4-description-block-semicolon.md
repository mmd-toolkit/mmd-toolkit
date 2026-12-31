---
"prettier-plugin-mmd": minor
---

Format a C4 `accDescr` block that holds a `;` like other blocks, unless it
stands before a body: `accDescr { a;b` with `c }` on the next line is printed as
`accDescr {`, `a;b`, `c`, and `}` on four lines. Earlier versions left such a
block as written so that no `;` changed what mermaid.js reads, which left it
unindented unlike blocks in other diagrams. It is now formatted, and a `;` stays
where it matters, such as in `style:#x ;;`.
