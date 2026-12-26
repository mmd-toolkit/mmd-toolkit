---
"prettier-plugin-mmd": patch
---

Print a line of `%%` the same on the first and the second formatting where a
removed `;`, a no-break space, U+2028, or U+2029 stands before it: in a sequence
diagram, `; %%` with a space at the end, below `autonumber`, is printed `%%`.
