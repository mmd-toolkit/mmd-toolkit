---
"prettier-plugin-mmd": patch
---

Print a directive after the closing quote of a `treeView-beta` name written over
lines touching the quote, where the next node is given a branch:
`two" %%{wrap}%%` at the end of such a name was kept with its space, and
mermaid.js rejected the output. It is now printed `two"%%{wrap}%%`.
