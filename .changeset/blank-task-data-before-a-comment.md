---
"prettier-plugin-mmd": minor
---

Keep one space or tab in an empty task of `gantt` and `journey` that a closed
directive or a comment follows: `B:   # d` becomes `B: # d`. Such a line was
printed as written because mermaid.js reads the spaces with what follows, which
left spacing that the diagram does not show. Now the first one stays, and a line
with another whitespace character, such as a no-break space, is still printed as
written.
