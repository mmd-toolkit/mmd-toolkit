---
"prettier-plugin-mmd": patch
---

Fix the output for a `treeView-beta` name in quotes written over lines, or its
class, that is followed by a directive, which mermaid.js rejected:
`two" %%{wrap}%%` becomes `two"%%{wrap}%%`.
