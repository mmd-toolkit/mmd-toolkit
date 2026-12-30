---
"prettier-plugin-mmd": minor
---

Drop the `;` after a directive that is not closed where the diagram is drawn the
same without it, in `flowchart`, `swimlane`, `agentflow`, and `venn` diagrams: a
line that holds only `%%{wrap foo;` becomes `%%{wrap foo`. Such a `;` used to be
kept because without it the directive also takes the line break after it, which
can change how the next line is read, so it stayed even where that changes
nothing. It is now dropped there and kept where the next line would be read
otherwise, such as before an indented `text` in a `venn` diagram.
