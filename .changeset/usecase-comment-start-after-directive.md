---
"prettier-plugin-mmd": patch
---

Fix `usecase-beta` stereotypes, `accTitle:` lines, and `accDescr:` lines that
start with U+2028 or U+2029, a directive on the same line, and a comment line:
formatting removed that character where mermaid.js needs it, so the output was
rejected or showed another title or description.
