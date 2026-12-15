---
"prettier-plugin-mmd": patch
---

Print a title or an accessibility line the same whatever follows a `;` that
mermaid.js ignores, a directive or a comment included: in a pie chart
`title a   b style:#x  ;  %%{x}%%` is now printed `title a b style:#x; %%{x}%%`,
as `title a   b style:#x  ;` already was `title a b style:#x;`. Print the run of
spaces in a one-line `accDescr { ... }` block as one space whatever follows the
block: a gitGraph `accDescr { a   b } %% c` is now printed
`accDescr { a b } %% c`, and an architecture `accDescr { a   b style:#x  ; }` is
now printed `accDescr { a b style:#x; }`.
