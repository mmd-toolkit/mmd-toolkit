---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 before a word, at the end of a line, or between the
parts of a `style` statement of a `stateDiagram` as a space or a line break
where mermaid.js reads the same: `A -->`, U+2028, and `B` becomes `A --> B`.
Earlier versions kept every such line, since mermaid.js stops at these
characters in some searches, so they stayed where they changed nothing.
