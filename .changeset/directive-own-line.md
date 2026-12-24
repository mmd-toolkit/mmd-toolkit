---
"prettier-plugin-mmd": minor
---

Print a directive that stands on one line between two statements, or between the
header and a statement, on a line of its own in architecture, cynefin,
eventmodeling, gitGraph, info, packet, pie, radar, railroad, and Wardley
diagrams: `info %%{wrap}%%accDescr {}` is now printed as three lines. Such a
directive moved with the statement after it when formatting split the line, so
that it was printed at the start of the line of that statement. There it read as
a note on the statement, though a directive sets options of the whole diagram.
