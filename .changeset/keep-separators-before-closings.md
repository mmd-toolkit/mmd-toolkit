---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or a U+2029 before a directive that ends a block, and after
`accDescr:`, where leaving it out made mermaid.js ignore a `;`, as the U+2028
between `participant style;` and `%%{init: {}}%% end` in a `loop`.
