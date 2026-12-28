---
"prettier-plugin-mmd": minor
---

Indent a line of only a directive that follows an empty line after a `title` or
`section` of a `timeline` that has no text: after `title` and an empty line,
`%%{init: {}}%%` is printed at the level of `title` instead of the first column.
Earlier versions put every such line at the first column, because mermaid.js
reads its indentation right after the word, which left the directive out of line
with the statements around it. A directive before the first empty line still
stands at the first column.
