---
"prettier-plugin-mmd": minor
---

Drop the `;` of an `erDiagram` `classDef` or `style` statement after a directive
that touches the style, and space the style as usual:
`style A fill:blue%%{init: {}}%%;` becomes `style A fill: blue%%{init: {}}%%`.
Earlier versions kept such a statement as written. It still stays where
whitespace stands before the directive, which mermaid.js would read into the
style.
