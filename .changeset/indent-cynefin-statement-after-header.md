---
"prettier-plugin-mmd": patch
---

Indent a `cynefin` statement that starts on the line of the header and runs over
several lines by one step at the first format when it moves to a line of its
own: `complex` after `cynefin-beta:`, with `"A"` and `"B" %%{!x}%%` on the
following lines, was indented one space too many.
