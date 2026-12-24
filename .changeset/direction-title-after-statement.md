---
"prettier-plugin-mmd": minor
---

Print an `accTitle:` or `accDescr:` that follows another statement on its line,
with its text `direction …` on the next line, on a line of its own in ER and
requirement diagrams: `A accTitle:` followed by `direction LR` becomes `A` and
`accTitle: direction LR` on two lines. Since 0.9.0 such a line had been kept as
written, because mermaid.js reads an indented `accTitle: direction LR` as a
direction, so the two statements shared a line as no others do. The title now
starts at the first column, where it is read as a title.
