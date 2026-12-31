---
"prettier-plugin-mmd": patch
---

Fix the space before a directive after the `}` of an `accDescr` block in
`treeView` and `treemap`, which was removed by the first formatting:
`accDescr {x} %%{init: {}}%%` now becomes `accDescr: x %%{init: {}}%%` at once.
