---
"prettier-plugin-mmd": patch
---

Print a `C4` diagram in its final form on the first formatting where a U+2028 or
U+2029 before a comment is printed as a line break after or inside a description
block: `accDescr {%%{x}%%style:#x};` before such a comment becomes
`accDescr: %%{x}%% style:#x;` at once.
