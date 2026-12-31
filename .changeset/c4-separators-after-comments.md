---
"prettier-plugin-mmd": patch
---

Leave no line or paragraph separator (U+2028, U+2029) on a line of whitespace,
or before a comment line, that follows a comment of a `C4` diagram: a line of
one U+2028 between `Person(a,"A") %% c` and `Person(b,"B")` is now printed as a
line of one space. Before a comment line, and on a last line after the comment,
the character is left out.
