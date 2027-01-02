---
"prettier-plugin-mmd": patch
---

Fix a `venn` `style` line after another `;` on the same line, such as
`set A["x;y"] style A fill:#f00;`: the space that was added after the colon made
mermaid.js reject the output, and the line is now printed as
`set A["x;y"] style A fill: #f00`.
