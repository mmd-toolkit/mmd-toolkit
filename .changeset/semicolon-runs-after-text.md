---
"prettier-plugin-mmd": patch
---

Print the text of a `title`, an `accTitle:` or `accDescr:` line, a one-line
`accDescr { }` block, and an ishikawa item the same whatever follows a `;` that
mermaid.js ignores, a directive or a comment included: in a pie chart
`title a   b style:#x  ;  %%{x}%%` is now printed `title a b style:#x; %%{x}%%`.
