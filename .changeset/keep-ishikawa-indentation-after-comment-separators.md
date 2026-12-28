---
"prettier-plugin-mmd": patch
---

Keep the written indentation of an `ishikawa` diagram also where only a node
after a U+2028 or U+2029 that ends a comment needs it: with `ishikawa`, `    R`,
`A`, `%%{}%%`, U+2028, and `B`, the lines `    R` and `A` stay as written. Since
0.9.0 the lines were indented by depth there, because versions of mermaid.js
count the character in front of such a node differently, but that could move a
node under another cause. Where no node would move, the lines are still indented
by depth.
