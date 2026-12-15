---
"prettier-plugin-mmd": patch
---

Print a `title` the same whatever follows a `;` that mermaid.js ignores, a
directive or a comment included: in a pie chart
`title a   b style:#x  ;  %%{x}%%` is now printed `title a b style:#x; %%{x}%%`.
