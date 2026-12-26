---
"prettier-plugin-mmd": patch
---

Fix a `venn-beta` `style` statement that ends with `;` before a line of `%%`
alone, which formatting turned into a diagram that mermaid.js rejects:
`style A fill:#abc x;` is now printed there as `style A fill: #abc x`.
