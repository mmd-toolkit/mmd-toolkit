---
"prettier-plugin-mmd": patch
---

Keep the spaces inside a directive that ends the text of an `accDescr { ... }`
block, such as `%%{x   y}%%`, which was printed as `%%{x y}%%`.
