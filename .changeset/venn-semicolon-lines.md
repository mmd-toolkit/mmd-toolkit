---
"prettier-plugin-mmd": minor
---

Format the lines of a `venn` diagram that hold a `;` as other lines:
`set A[a;b]` becomes `set A["a;b"]`, and statements go to lines of their own
where the `;` still reads the same.
