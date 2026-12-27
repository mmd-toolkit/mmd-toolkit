---
"prettier-plugin-mmd": patch
---

Keep U+2028 or U+2029 in `usecase-beta` stereotype padding when removing it
would change the text left after mermaid.js ignores semicolons. In
`actor A << x style:#a`, U+2029 and `>>, B << y; >>`, formatting now preserves
the stereotype `y;` of `B` instead of changing it to `y`.
