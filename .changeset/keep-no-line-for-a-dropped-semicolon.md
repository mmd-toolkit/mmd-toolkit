---
"prettier-plugin-mmd": patch
---

Format a `flowchart` or `swimlane` comment line after a U+2028 or U+2029 in one
pass where a directive holding a `;` and a line of only `;` follow it: the
comment and the directive are now put on lines of their own at once, instead of
on a second format.
