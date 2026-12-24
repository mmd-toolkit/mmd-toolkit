---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 before a word, at the end of a line, or between the
parts of a `style` statement of a `stateDiagram` as a space or a line break:
`A -->`, U+2028, and `B` becomes `A --> B`, and `style A fill:`, U+2029, and
`#f00` becomes `style A fill: #f00`. The earlier rule kept such a line as
written, since mermaid.js stops at these characters when it looks for some
texts, so an invisible character stayed in lines that read the same without it.
A line where that changes what mermaid.js reads, such as one before a `<<fork>>`
mark, still stays as written.
