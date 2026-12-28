---
"prettier-plugin-mmd": patch
---

Keep the written indentation of an `ishikawa` diagram also where only a node
after a U+2028 or U+2029 ending a comment needs it: `ishikawa`, `    R`, `A`,
`%%{}%%`, U+2028, and `B` stay as written rather than indented by depth. Since
0.9.0 such a node was left out of that check because mermaid.js may count the
separator differently, so formatting could move it under another cause. The
check now counts the separator, and a diagram that reads the same by depth is
still indented by depth.
