---
"prettier-plugin-mmd": patch
---

Format a link label next to U+2028 in one pass when a `style` statement moves to
the next line, turning `A --`, U+2028, and `a --> B;style A fill:#f00;` into
`A -- a --> B` in `flowchart` or `A -->|a| B` in `swimlane`, followed by
`style A fill: #f00` on its own line.
