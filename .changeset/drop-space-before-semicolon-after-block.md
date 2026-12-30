---
"prettier-plugin-mmd": patch
---

Print `accDescr { a style:#x; } ; %%{x}%%` as `accDescr: a style:#x;; %%{x}%%`
on the first formatting, without the space that only a second formatting
removed.
