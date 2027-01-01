---
"prettier-plugin-mmd": patch
---

Fix an `xychart` title line, or an `accDescr { }` line of an `xychart` or a
`sequenceDiagram`, that changed again on a second format: where U+2028 stands
before a `;`, as in `title "style:#x"` followed by U+2028 and `; %%{x}%%`, the
line now stays as written.
