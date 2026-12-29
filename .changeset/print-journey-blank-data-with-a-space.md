---
"prettier-plugin-mmd": minor
---

Print the data of a `journey` task that holds only whitespace, with a no-break
space or another character that is no space or tab among it, as one space: `A:`
followed by a no-break space is printed `A: `. The first character used to be
kept as written because mermaid.js reads it, which left a character that looks
like a space but is not one in your file. One space is now printed, which draws
the same, and data of spaces and tabs still keeps its first one, as in `A:`
followed by a tab.
