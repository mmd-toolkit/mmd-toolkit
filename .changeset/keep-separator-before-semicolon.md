---
"prettier-plugin-mmd": patch
---

Fix an `xychart` or `sequenceDiagram` line that changed again on a second
format: where U+2028 or U+2029 stands before a `;`, as after `title "style:#x"`
with `; %%{x}%%` behind the character, the line now stays as written.
