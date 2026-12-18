---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 before a word as a space, as it is printed before a
mark: `flowchart`, U+2028, and `LR` is now printed `flowchart LR`, and `A -->`,
U+2028, and `B` in a `block` diagram is printed `A --> B`. A word is an ASCII
letter, an ASCII digit, `_`, or a character above U+007F that is no whitespace.
Every version of mermaid.js that counts draws the same figure from the printed
form as from the written one. The character stays between the words of a text,
on a line that holds `direction`, before a `{`, in a `state` diagram, in a
statement on the line of the header of a `timeline` that has a direction, and
before the `as` that ends a `participant` or an `actor` of a `sequence` diagram.
A U+2028 or U+2029 at the start of the title or of an accessibility text of a
`quadrantChart`, and of an accessibility text of a Gantt chart and of a C4
diagram, is now printed as one space after the keyword.
