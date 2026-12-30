---
"prettier-plugin-mmd": patch
---

Print `accDescr { a style:#x; } ; %% c` as `accDescr: a style:#x;; %% c` on the
first formatting, without the space that only a second formatting removed.
