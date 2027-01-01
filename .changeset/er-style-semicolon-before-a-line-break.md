---
"prettier-plugin-mmd": patch
---

Fix an ER `style` or `classDef` statement with a `;` before a line break
changing again on a second formatting: `style A x:#y, %%{x}%%;` followed by a
line `:a` is now printed `style A x:#y, %%{x}%%;:a` at once. A `;` before a
directive that ends the line, as in `%%{x}%%;%%{y}%%`, now keeps the line break.
