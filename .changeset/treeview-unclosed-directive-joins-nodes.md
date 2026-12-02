---
"prettier-plugin-mmd": patch
---

Keep a `treeView-beta` diagram as written where a directive that is not closed
takes the word on the next line, as `%%{wrap` and `Z` do, instead of redrawing
the branches around it, which could move a node to another parent.
