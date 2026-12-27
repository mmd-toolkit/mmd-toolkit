---
"prettier-plugin-mmd": patch
---

Print a space before the value of a `direction` that ends with a `;` mermaid.js
ignores in a `classDiagram` or `stateDiagram-v2`: `style:#a direction;`, a line
break, and `LR` became `style:#a direction;LR`, which gives no direction.
