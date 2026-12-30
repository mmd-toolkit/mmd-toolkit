---
"prettier-plugin-mmd": minor
---

Print a `mindmap` icon that runs over lines on one line: `::icon(x`, a line
break, and `y)` is now `::icon(x y)`. Earlier versions kept every line of such
an icon as written, as they keep the lines of a text, which left an icon broken
where the line break draws as a space. A text over lines still stays as written.
