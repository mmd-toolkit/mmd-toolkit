---
"prettier-plugin-mmd": minor
---

Indent the lines of an agentflow `accDescr {` block that no `}` closes and end
its text with one line break, without the spaces, tabs, and empty lines written
there: `accDescr {x` followed by two spaces is printed `accDescr {x` and a line
break. Earlier versions kept such a block as written and added no line break,
because a line break adds a character to the text of the block; mermaid.js draws
no description for a block that is not closed, so the lines can be indented and
the text ended as in any other block.
