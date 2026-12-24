---
"prettier-plugin-mmd": minor
---

In a `style` or `classDef` line, drop the `;` that mermaid.js ignores right
before a U+2028 or a U+2029: `style A fill:#f00;` U+2028 loses the `;` and keeps
the character. Earlier versions kept such a `;`, since they kept the line as
written. mermaid.js removes the `;` before it reads the line, so the figure is
the same.
