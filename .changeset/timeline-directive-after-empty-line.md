---
"prettier-plugin-mmd": minor
---

Indent a line of only a directive that follows an empty line after a `title` or
`section` with no text: in a `timeline`, `%%{init: {}}%%` below `title` and an
empty line is printed at the level of `title`. Earlier versions put such a line
at the first column, and 0.11.1 began to do so in `requirementDiagram` and
`venn-beta` where another directive line stands before the empty line. That kept
the directives below the word at one level, but left them out of line with the
statements around them. A directive line before the empty line, which mermaid.js
would read as the text of the word, still stands at the first column.
