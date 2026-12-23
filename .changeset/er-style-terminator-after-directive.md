---
"prettier-plugin-mmd": minor
---

Drop the `;` of an `erDiagram` `classDef` or `style` statement that follows a
directive touching the style, and print the style as usual:
`style A fill:blue%%{init: {}}%%;` becomes `style A fill: blue%%{init: {}}%%`.
Since 0.5.0 such a statement kept its `;` and was not respaced, though its end
needs neither. It is now printed like the same statement without the `;`, except
where whitespace stands before a directive, which mermaid.js would read into the
style.
