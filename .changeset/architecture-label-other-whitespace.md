---
"prettier-plugin-mmd": minor
---

Drop whitespace such as U+3000 or U+FEFF at the ends of a label in square
brackets of an `architecture` diagram: `group g[\ufeffG\u3000]` (written with
those characters) becomes `group g[G]`.
