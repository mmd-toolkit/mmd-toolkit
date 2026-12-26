---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 at the edge of a `usecase-beta` stereotype where
mermaid.js would read another text without it: in `actor A << x style:#a ; `,
U+2029, `>>, B << y; >>`, removing it changed the stereotype of `B` from `y;` to
`y`.
