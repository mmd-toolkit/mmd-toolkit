---
"prettier-plugin-mmd": minor
---

Print a directive that stands on one line between two statements on a line of
its own in architecture, cynefin, eventmodeling, gitGraph, info, packet, pie,
radar, railroad, and Wardley diagrams: `info %%{wrap}%%accDescr {}` is now
printed as three lines. Such a directive had been printed at the start of the
line of the next statement, where it read as a note on that statement, though a
directive sets options of the whole diagram.
