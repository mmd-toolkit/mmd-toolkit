---
"prettier-plugin-mmd": patch
---

Fix a second formatting changing a `state` diagram `classDef` that ends with a
`;`: `classDef c fill:red   x   y;` was printed `classDef c fill: red   x   y`
and is now printed `classDef c fill: red x y`, as the line without the `;` is.
