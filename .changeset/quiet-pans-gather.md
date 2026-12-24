---
"prettier-plugin-mmd": patch
---

Print one space before a directive that a U+2028 or a U+2029 cuts in a title or
an accessibility line: `title T  %%{init: {`, U+2028, and `}}%%` becomes
`title T %%{init: {`, U+2028, and `}}%%`.
