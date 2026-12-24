---
"prettier-plugin-mmd": minor
---

Print an `accTitle:` or `accDescr:` that follows another statement on its line,
with a text `direction …` on the next line, on a line of its own in ER and
requirement diagrams. Since 0.9.0 the line had been kept because mermaid.js
reads an indented `accTitle: direction LR` as a direction, so two statements
shared a line. The title now starts at the first column, where it is read as a
title.
