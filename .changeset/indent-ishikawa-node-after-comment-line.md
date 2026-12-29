---
"prettier-plugin-mmd": patch
---

Fix the indentation that formatting gives an `ishikawa` node after a comment
line that follows a U+2028 or U+2029 ending a comment: in `ishikawa`, `R`, ` A`,
`%%{}%%`, U+2028, `%% c`, and `  B`, the node `B` could leave `A`.
