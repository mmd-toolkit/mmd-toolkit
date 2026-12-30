---
"prettier-plugin-mmd": patch
---

Fix formatting that renamed a `treeView` node with box-drawing characters that
follows a one-line description block: `accDescr {d}"a├── b"` now stays on one
line, where the node was moved to a line of its own and read as `b"`.
