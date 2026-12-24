---
"prettier-plugin-mmd": minor
---

Print a directive between the header and a statement, or between two statements,
on one line on a line of its own in architecture, cynefin, eventmodeling,
gitGraph, info, packet, pie, radar, railroad, and Wardley diagrams:
`info %%{wrap}%%accDescr {}` is now printed as three lines. It was printed at
the start of the statement's line, where it read as a note on that statement,
though a directive sets options of the whole diagram.
