---
"prettier-plugin-mmd": patch
---

Print the property of a `venn-beta` `style` in one formatting where a statement
after it on its line has a `;` in a directive: in
`style A fill:#abc title T%%{x;}%%`, `fill:#abc` is now printed `fill: #abc` at
once, not on the second formatting.
