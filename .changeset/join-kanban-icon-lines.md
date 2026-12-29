---
"prettier-plugin-mmd": minor
---

Print a `kanban` icon that runs over lines on one line: `::icon(fa`, a line
break, and `fa-star)` is now `::icon(fa fa-star)`. Earlier versions kept every
line of such an icon since a value can depend on its line breaks, which left an
icon broken where no line break changes the board. A label over lines still
stays as written.
