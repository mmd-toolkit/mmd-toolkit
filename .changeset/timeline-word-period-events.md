---
"prettier-plugin-mmd": patch
---

Fix a `timeline` period that is the word `title` or `section` with events on
later lines, which was printed with indented lines that mermaid.js reads as a
title or a section and rejects: the lines `section` and `: e` now keep `: e` at
the first column.
