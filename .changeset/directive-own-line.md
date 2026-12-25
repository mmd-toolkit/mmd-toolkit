---
"prettier-plugin-mmd": minor
---

Print a directive on a line of its own where it stands before a closing `}` or
`end`, or on one line with the header or the next statement in diagrams such as
`info`, `pie`, and `gitGraph`: `info %%{wrap}%%accDescr {}` is now printed as
three lines. Earlier versions left it on the line of that statement, where it
read as a note on it, though a directive sets options of the whole diagram.
