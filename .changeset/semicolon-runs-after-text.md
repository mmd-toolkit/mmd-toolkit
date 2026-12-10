---
"prettier-plugin-mmd": patch
---

Print a run of spaces inside a text as one space whatever follows a `;` that
mermaid.js ignores, a directive or a comment included: in a pie chart
`title a   b style:#x;  %%{x}%%` is now printed `title a b style:#x; %%{x}%%`,
as `title a   b style:#x;` already was `title a b style:#x;`. A gitGraph
`accDescr { a   b } %% c` is now printed `accDescr { a b } %% c`, and a C4
`accDescr { a   b; c } %% c` is now printed `accDescr { a b; c } %% c`.
