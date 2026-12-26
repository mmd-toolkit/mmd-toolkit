---
"prettier-plugin-mmd": patch
---

Fix an ER or `treeView` diagram that lost the U+2028 or U+2029 at the start of a
name, where an `accDescr` block with a directive and a comment line stand around
it: `accDescr {%%{init: {}}%%a}`, the character, and `%% c` are now kept as
written instead of printed with `accDescr:`.
