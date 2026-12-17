---
"prettier-plugin-mmd": patch
---

Print the runs of spaces in a title, an `accTitle:` or `accDescr:` line, or a
one-line `accDescr { }` block as one space also where a `;` that mermaid.js
ignores follows the text, in diagrams such as `pie`, `architecture`, `ishikawa`,
and `usecase-beta`: `title a   b style:#x  ;  %%{x}%%` in a `pie` chart is now
printed `title a b style:#x; %%{x}%%`.
