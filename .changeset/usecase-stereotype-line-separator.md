---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 between `<<` or `>>` and the text of a `usecase-beta`
stereotype in a statement that holds `style` or `classDef`. In
`actor A << x style:#a ; `, U+2029, `>>, B << y; >>`, removing it changed the
stereotype of `B` from `y;` to `y`.
