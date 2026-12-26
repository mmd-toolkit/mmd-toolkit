---
"prettier-plugin-mmd": patch
---

Fix an ER or state diagram that lost the styles of a `classDef` or `style`
statement ending with `direction` when formatting dropped its `;` before a line
such as `LR`: `classDef c x:y,:direction;`, a line break, and `LR` now keeps the
`;`.
