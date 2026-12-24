---
"prettier-plugin-mmd": minor
---

Drop the `;` of an `erDiagram` `classDef` or `style` statement that follows a
directive touching the style, and print the style as usual:
`style A fill:blue%%{init: {}}%%;` becomes `style A fill: blue%%{init: {}}%%`.
Earlier versions kept the `;` of such a statement and did not respace it, though
its end needs neither. It is now printed like the same statement without the
`;`, except where whitespace stands before a directive, which mermaid.js would
read into the style.
