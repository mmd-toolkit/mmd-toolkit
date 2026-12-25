---
"prettier-plugin-mmd": minor
---

Drop the empty lines after a comment at the end of a `kanban`, `ishikawa`, or C4
diagram. A run of empty lines is also printed as one after a comment that
follows a C4 `accDescr` block, and above a `---` block that stands before the
header, where an indented comment moves to the first column. Earlier versions
kept these lines so that nothing would be read otherwise, though they draw
nothing.
