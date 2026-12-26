---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 at either end of a `usecase-beta` stereotype on a line
where mermaid.js ignores a `;`. In `actor A << x style:#a ; `, U+2029,
`>>, B << y; >>`, removing it changed the stereotype of `B` from `y;` to `y`.
