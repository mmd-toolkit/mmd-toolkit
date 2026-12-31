---
"prettier-plugin-mmd": patch
---

Print the space before a directive after the `}` of an `accDescr` block in
`treeView` and `treemap`: `accDescr {x} %%{init: {}}%%` becomes
`accDescr: x %%{init: {}}%%` instead of `accDescr: x%%{init: {}}%%`.
