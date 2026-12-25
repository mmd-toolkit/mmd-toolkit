---
"prettier-plugin-mmd": patch
---

Keep the space after a `%%` that follows U+2028 or U+2029 at the end of a
`kanban` line that holds a `;`: without it, mermaid.js reads `a;b`, U+2028, and
`%% ` as a column named `a;b %%`, and `S[x;]` took two runs to format.
