---
"prettier-plugin-mmd": patch
---

Fix forms of `C4` diagrams with a U+2028 or U+2029 before a comment that needed
a second formatting, as `accDescr { style:#x } %%{x}%% ;` before such a comment
becoming `accDescr: style:#x %%{x}%%;` at once.
